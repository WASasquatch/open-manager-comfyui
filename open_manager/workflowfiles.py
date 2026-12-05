"""A user's saved workflows as a browser shows them: folders, thumbnails and graph silhouettes.

Workflow files themselves are renamed, moved and deleted through ComfyUI's userdata API by the
page, so open tabs and bookmarks follow. What lives here is what that API cannot do: empty
folders, folder removal, and the thumbnails kept beside ``workflows/`` rather than inside it,
since the host lists every file there as a workflow.
"""

from __future__ import annotations

import json
import math
import os
import shutil
import threading
import time
from collections import OrderedDict
from io import BytesIO
from pathlib import Path

from . import assets

__all__ = ["FLOWS", "THUMBS", "THUMB_EDGE", "carry", "drop_thumb", "listing", "make_folder",
           "move_folder", "remove_folder", "set_thumb", "shape", "thumb_file", "user_base"]

FLOWS = "workflows"

THUMBS = "workflow-thumbnails"

THUMB_EDGE = 512

THUMB_QUALITY = 82

IMAGE_CAP = 40_000_000

SHAPE_GRID = 1000

SHAPE_NODES = 400

SHAPE_LINKS = 800

SHAPE_GROUPS = 60

SHAPE_KEEP = 2000

READ_CAP = 25_000_000

ORPHAN_GRACE = 120.0

JUNK = {".ds_store", "thumbs.db", "desktop.ini"}

_shapes: OrderedDict = OrderedDict()

_orphans: dict = {}

_lock = threading.Lock()


def user_base(user_id: str) -> Path | None:
    """One user's directory under ComfyUI's user root."""
    try:
        import folder_paths  # type: ignore
    except ImportError:
        return None
    name = str(user_id or "")
    if not name or name.startswith(".") or "/" in name or "\\" in name:
        return None
    return Path(folder_paths.get_user_directory()) / name


def _clean(relative: str, *, empty: bool = False) -> str | None:
    """A path under ``workflows/``, slash-separated and free of climbing parts."""
    text = str(relative or "").replace("\\", "/").strip("/")
    if not text:
        return "" if empty else None
    if len(text) > 400:
        return None
    for part in text.split("/"):
        if part in ("", ".", "..") or part != part.strip() or any(ch in part for ch in ':*?"<>|'):
            return None
    return text


def _within(root: Path, relative: str) -> Path | None:
    """``root / relative``, refused once it resolves outside ``root``."""
    target = root / relative if relative else root
    try:
        home = root.resolve()
        found = target.resolve()
    except OSError:
        return None
    if found != home and home not in found.parents:
        return None
    return target


def _flows(base: Path) -> Path:
    return base / FLOWS


def _thumbs(base: Path) -> Path:
    return base / THUMBS


def _thumb_path(base: Path, relative: str) -> Path | None:
    return _within(_thumbs(base), f"{relative}.webp")


def _is_flow(name: str) -> bool:
    return name.lower().endswith(".json") and not name.startswith(".")


def listing(base: Path) -> dict:
    """Every folder and workflow file under ``workflows/``, with thumbnail stamps.

    Thumbnails whose workflow is gone are removed on the way.
    """
    root = _flows(base)
    folders: list[str] = []
    files: list[dict] = []
    if root.is_dir():
        pending = [(root, "")]
        while pending:
            here, prefix = pending.pop()
            try:
                entries = list(os.scandir(here))
            except OSError:
                continue
            for item in entries:
                if item.name.startswith("."):
                    continue
                rel = f"{prefix}{item.name}"
                try:
                    if item.is_dir(follow_symlinks=False):
                        folders.append(rel)
                        pending.append((Path(item.path), f"{rel}/"))
                        continue
                    if not item.is_file() or not _is_flow(item.name):
                        continue
                    stat = item.stat()
                except OSError:
                    continue
                files.append({"path": rel, "size": stat.st_size, "modified": stat.st_mtime})
    stamps = _thumb_stamps(base, {one["path"] for one in files})
    for one in files:
        one["thumb"] = stamps.get(one["path"], 0)
    folders.sort(key=str.lower)
    files.sort(key=lambda one: one["path"].lower())
    return {"ok": True, "folders": folders, "files": files}


def _thumb_stamps(base: Path, alive: set) -> dict:
    """Each kept thumbnail's modified time by workflow path.

    A thumbnail whose workflow is gone is removed once it has stayed that way for
    :data:`ORPHAN_GRACE` seconds, so one waiting on a rename or move in flight is kept.
    """
    root = _thumbs(base)
    found: dict = {}
    now = time.monotonic()
    seen: set = set()
    if not root.is_dir():
        return found
    for here, dirs, names in os.walk(root, topdown=False):
        prefix = Path(here).relative_to(root).as_posix()
        prefix = "" if prefix == "." else f"{prefix}/"
        for name in names:
            spot = Path(here) / name
            if not name.endswith(".webp"):
                continue
            rel = f"{prefix}{name[:-5]}"
            if rel in alive:
                try:
                    found[rel] = int(spot.stat().st_mtime)
                except OSError:
                    pass
                continue
            key = str(spot)
            seen.add(key)
            first = _orphans.setdefault(key, now)
            if now - first < ORPHAN_GRACE:
                continue
            _orphans.pop(key, None)
            try:
                spot.unlink()
            except OSError:
                pass
        if Path(here) != root:
            try:
                Path(here).rmdir()
            except OSError:
                pass
    for key in [one for one in _orphans if one not in seen and one.startswith(str(root))]:
        _orphans.pop(key, None)
    return found


def thumb_file(base: Path, relative: str) -> Path | None:
    """A workflow's kept thumbnail, where it has one."""
    rel = _clean(relative)
    spot = _thumb_path(base, rel) if rel else None
    return spot if spot is not None and spot.is_file() else None


def _shrink(read) -> tuple[bytes, str]:
    """A webp no longer than :data:`THUMB_EDGE` on its long side."""
    try:
        from PIL import Image
    except ImportError:
        return b"", "has no image library to shrink with"
    try:
        with read() as img:
            img.seek(0)
            img.draft("RGB", (THUMB_EDGE, THUMB_EDGE))
            shrunk = img.convert("RGBA" if "A" in img.getbands() else "RGB")
            shrunk.thumbnail((THUMB_EDGE, THUMB_EDGE), Image.LANCZOS)
            out = BytesIO()
            shrunk.save(out, format="webp", quality=THUMB_QUALITY, method=4)
    except Exception as error:  # noqa: BLE001
        return b"", f"could not be read: {str(error)[:80]}"
    return out.getvalue(), ""


def set_thumb(base: Path, relative: str, *, root: str = "", image: str = "",
              data: bytes = b"") -> dict:
    """Keep a thumbnail for one workflow, from an image ComfyUI holds or from given bytes.

    Args:
        base: The user's directory.
        relative: The workflow's path under ``workflows/``.
        root: ``output``, ``input`` or ``temp`` when the image is one ComfyUI holds.
        image: The image's path inside that root.
        data: Image bytes, used when no root is named.
    """
    rel = _clean(relative)
    if not rel or not _is_flow(rel.rsplit("/", 1)[-1]):
        return {"ok": False, "reason": "not a workflow path"}
    flow = _within(_flows(base), rel)
    if flow is None or not flow.is_file():
        return {"ok": False, "reason": "that workflow is not saved"}
    try:
        from PIL import Image
    except ImportError:
        return {"ok": False, "reason": "has no image library to shrink with"}
    if root:
        found, kind, problem = assets.locate(root, image)
        if problem or found is None:
            return {"ok": False, "reason": problem or "no such image"}
        if not kind.startswith("image/"):
            return {"ok": False, "reason": "is not a picture"}
        payload, problem = _shrink(lambda: Image.open(found))
    else:
        if not data or len(data) > IMAGE_CAP:
            return {"ok": False, "reason": "no image given"}
        payload, problem = _shrink(lambda: Image.open(BytesIO(data)))
    if problem:
        return {"ok": False, "reason": problem}
    spot = _thumb_path(base, rel)
    if spot is None:
        return {"ok": False, "reason": "not a workflow path"}
    try:
        spot.parent.mkdir(parents=True, exist_ok=True)
        part = spot.with_name(f"{spot.name}.part")
        part.write_bytes(payload)
        part.replace(spot)
        stamp = int(spot.stat().st_mtime)
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    return {"ok": True, "thumb": stamp}


def drop_thumb(base: Path, relative: str) -> dict:
    """Forget a workflow's thumbnail, or every thumbnail under a folder."""
    rel = _clean(relative)
    if not rel:
        return {"ok": False, "reason": "not a workflow path"}
    spot = _thumb_path(base, rel)
    folder = _within(_thumbs(base), rel)
    try:
        if spot is not None and spot.is_file():
            spot.unlink()
        elif folder is not None and folder.is_dir():
            shutil.rmtree(folder)
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    return {"ok": True}


def _merge(source: Path, target: Path) -> None:
    """Move ``source`` to ``target``, folding a folder into one already there."""
    if not source.exists():
        return
    if source.is_dir() and target.is_dir():
        for item in list(source.iterdir()):
            _merge(item, target / item.name)
        try:
            source.rmdir()
        except OSError:
            pass
        return
    if target.exists():
        if target.is_dir():
            shutil.rmtree(target)
        else:
            target.unlink()
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(source), str(target))


def carry(base: Path, source: str, target: str) -> dict:
    """Move the thumbnail of a workflow or of every workflow in a folder to its new path."""
    old, new = _clean(source), _clean(target)
    if not old or not new:
        return {"ok": False, "reason": "not a workflow path"}
    if old == new:
        return {"ok": True}
    pairs = [(_thumb_path(base, old), _thumb_path(base, new)),
             (_within(_thumbs(base), old), _within(_thumbs(base), new))]
    try:
        for here, there in pairs:
            if here is None or there is None or not here.exists():
                continue
            if here in there.parents:
                return {"ok": False, "reason": "a folder cannot go inside itself"}
            _merge(here, there)
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    return {"ok": True}


def make_folder(base: Path, relative: str) -> dict:
    """Make an empty folder under ``workflows/``."""
    rel = _clean(relative)
    target = _within(_flows(base), rel) if rel else None
    if target is None:
        return {"ok": False, "reason": "not a folder name"}
    if target.exists():
        return {"ok": False, "reason": "already exists", "exists": True}
    try:
        target.mkdir(parents=True)
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    return {"ok": True, "path": rel}


def _holds(folder: Path) -> tuple[int, int]:
    """How many workflows and how many other files a folder holds, at any depth."""
    flows = others = 0
    for _here, _dirs, names in os.walk(folder):
        for name in names:
            if _is_flow(name):
                flows += 1
            elif name.lower() not in JUNK:
                others += 1
    return flows, others


def remove_folder(base: Path, relative: str) -> dict:
    """Remove a folder under ``workflows/`` once nothing but empty folders is left in it."""
    rel = _clean(relative)
    target = _within(_flows(base), rel) if rel else None
    if target is None or not target.is_dir():
        return {"ok": False, "reason": "no such folder"}
    flows, others = _holds(target)
    if flows:
        return {"ok": False, "reason": "still holds workflows", "busy": True}
    if others:
        return {"ok": False, "reason": f"holds {others} other file{'' if others == 1 else 's'}, "
                                      "left in place", "busy": True}
    try:
        shutil.rmtree(target)
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    drop_thumb(base, rel)
    return {"ok": True}


def move_folder(base: Path, source: str, target: str) -> dict:
    """Fold what is left of a folder, once its workflows have moved, into its new path."""
    old, new = _clean(source), _clean(target)
    here = _within(_flows(base), old) if old else None
    there = _within(_flows(base), new) if new else None
    if here is None or there is None:
        return {"ok": False, "reason": "not a folder path"}
    if new == old or new.startswith(f"{old}/"):
        return {"ok": False, "reason": "a folder cannot go inside itself"}
    try:
        if here.is_dir():
            _merge(here, there)
        else:
            there.mkdir(parents=True, exist_ok=True)
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    moved = carry(base, old, new)
    return {"ok": True, "path": new, "thumbs": moved.get("ok", False)}


def _pair(value, default=(0.0, 0.0)) -> tuple[float, float]:
    if isinstance(value, (list, tuple)) and len(value) >= 2:
        first, second = value[0], value[1]
    elif isinstance(value, dict):
        first, second = value.get("0", value.get(0)), value.get("1", value.get(1))
    else:
        return default
    try:
        pair = float(first), float(second)
    except (TypeError, ValueError):
        return default
    return pair if all(math.isfinite(one) and abs(one) < 1e7 for one in pair) else default


def _mode(value) -> int:
    try:
        return int(value or 0)
    except (TypeError, ValueError):
        return 0


def _key(value):
    return value if isinstance(value, (int, str)) else None


def _colour(value) -> str | None:
    text = str(value or "").strip()
    if len(text) in (4, 7, 9) and text.startswith("#"):
        try:
            int(text[1:], 16)
        except ValueError:
            return None
        return text[:7] if len(text) == 9 else text
    return None


def _graph_of(document) -> dict | None:
    if not isinstance(document, dict):
        return None
    if isinstance(document.get("nodes"), list):
        return document
    inner = document.get("workflow")
    if isinstance(inner, dict) and isinstance(inner.get("nodes"), list):
        return inner
    return None


def _link_ends(link) -> tuple | None:
    if isinstance(link, list) and len(link) >= 5:
        return link[1], link[3]
    if isinstance(link, dict):
        return link.get("origin_id"), link.get("target_id")
    return None


def _draw(graph: dict) -> dict:
    """A workflow's layout reduced to a grid the page can draw at any size."""
    raw = [one for one in graph.get("nodes") or [] if isinstance(one, dict)]
    boxes = []
    for one in raw:
        x, y = _pair(one.get("pos"))
        w, h = _pair(one.get("size"), (140.0, 60.0))
        flags = one.get("flags") if isinstance(one.get("flags"), dict) else {}
        if flags.get("collapsed"):
            h = 0.0
        boxes.append((_key(one.get("id")), x, y - 30.0, max(w, 40.0), max(h, 0.0) + 30.0,
                      _colour(one.get("bgcolor")) or _colour(one.get("color")),
                      _mode(one.get("mode"))))
    groups = []
    for one in graph.get("groups") or []:
        if not isinstance(one, dict):
            continue
        rect = one.get("bounding")
        if isinstance(rect, list) and len(rect) >= 4:
            try:
                edges = [float(rect[n]) for n in range(4)]
            except (TypeError, ValueError):
                continue
            if all(math.isfinite(one) and abs(one) < 1e7 for one in edges):
                groups.append((*edges, _colour(one.get("color"))))
    xs = [b[1] for b in boxes] + [g[0] for g in groups]
    ys = [b[2] for b in boxes] + [g[1] for g in groups]
    xe = [b[1] + b[3] for b in boxes] + [g[0] + g[2] for g in groups]
    ye = [b[2] + b[4] for b in boxes] + [g[1] + g[3] for g in groups]
    if not xs:
        return {"count": 0, "w": 0, "h": 0, "nodes": [], "groups": [], "links": []}
    left, top = min(xs), min(ys)
    span = max(max(xe) - left, max(ye) - top, 1.0)
    scale = SHAPE_GRID / span

    def grid(value: float) -> int:
        return int(round(value * scale))

    biggest = sorted(range(len(boxes)), key=lambda i: -(boxes[i][3] * boxes[i][4]))[:SHAPE_NODES]
    kept = sorted(biggest)
    index = {boxes[i][0]: n for n, i in enumerate(kept) if boxes[i][0] is not None}
    nodes = [[grid(boxes[i][1] - left), grid(boxes[i][2] - top), max(grid(boxes[i][3]), 1),
              max(grid(boxes[i][4]), 1), boxes[i][5], boxes[i][6]] for i in kept]
    links = []
    for link in graph.get("links") or []:
        ends = _link_ends(link)
        if not ends or _key(ends[0]) not in index or _key(ends[1]) not in index:
            continue
        links.append([index[ends[0]], index[ends[1]]])
        if len(links) >= SHAPE_LINKS:
            break
    return {
        "count": len(raw),
        "w": grid(max(xe) - left), "h": grid(max(ye) - top),
        "nodes": nodes,
        "groups": [[grid(g[0] - left), grid(g[1] - top), grid(g[2]), grid(g[3]), g[4]]
                   for g in groups[:SHAPE_GROUPS]],
        "links": links,
    }


def shape(base: Path, relative: str) -> dict:
    """A workflow's silhouette, kept per file until it changes."""
    rel = _clean(relative)
    flow = _within(_flows(base), rel) if rel else None
    if flow is None or not flow.is_file():
        return {"ok": False, "reason": "no such workflow"}
    try:
        stat = flow.stat()
    except OSError as error:
        return {"ok": False, "reason": str(error)[:120]}
    key = (str(flow), stat.st_mtime_ns, stat.st_size)
    with _lock:
        held = _shapes.get(key)
        if held is not None:
            _shapes.move_to_end(key)
            return held
    if stat.st_size > READ_CAP:
        drawn = {"count": 0, "w": 0, "h": 0, "nodes": [], "groups": [], "links": []}
    else:
        try:
            document = json.loads(flow.read_text(encoding="utf-8"))
        except (OSError, ValueError, UnicodeDecodeError):
            document = None
        graph = _graph_of(document)
        drawn = {"count": 0, "w": 0, "h": 0, "nodes": [], "groups": [], "links": []}
        if graph:
            try:
                drawn = _draw(graph)
            except Exception:  # noqa: BLE001
                pass
    answer = {"ok": True, **drawn}
    with _lock:
        _shapes[key] = answer
        while len(_shapes) > SHAPE_KEEP:
            _shapes.popitem(last=False)
    return answer
