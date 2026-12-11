"""The largest image Pillow opens, raised to the largest image ComfyUI can save, so asset scans
and loaders open every output ComfyUI wrote. The scan process takes the server's limit from
:mod:`open_manager.assetscan`."""

from __future__ import annotations

import json
import threading

from . import log, paths

__all__ = ["configure", "install", "pixels", "state"]

logger = log.get_logger("imagelimit")

FALLBACK_SIDE = 16384

_lock = threading.Lock()
_config: dict = {"on": True}
_status: dict = {"installed": False, "ours": None, "original": None}


def _file():
    return paths.store_file("image-limit.json")


def _load() -> None:
    try:
        data = json.loads(_file().read_text("utf-8"))
    except (OSError, ValueError):
        return
    if isinstance(data, dict) and isinstance(data.get("on"), bool):
        _config["on"] = data["on"]


def _image():
    from PIL import Image

    return Image


def largest() -> int:
    """Pixels in the largest image ComfyUI can save: ``MAX_RESOLUTION`` squared."""
    try:
        import nodes

        side = int(nodes.MAX_RESOLUTION)
    except Exception:  # noqa: BLE001
        side = FALLBACK_SIDE
    return max(side, 1) ** 2


def _theirs(Image) -> bool:
    current = Image.MAX_IMAGE_PIXELS
    return current is None or (current != _status["ours"] and current >= largest())


def _reason() -> str:
    if not _status["installed"]:
        return "changed"
    try:
        Image = _image()
    except Exception:  # noqa: BLE001
        return "changed"
    if _theirs(Image):
        return "native"
    return ""


def _apply() -> None:
    Image = _image()
    current = Image.MAX_IMAGE_PIXELS
    mine = _status["ours"] is not None and current == _status["ours"]
    if _config["on"]:
        if _theirs(Image):
            return
        wanted = largest()
        if current != wanted:
            if not mine:
                _status["original"] = current
            Image.MAX_IMAGE_PIXELS = wanted
            logger.info("Pillow opens images up to %s pixels", wanted)
        _status["ours"] = wanted
    elif mine:
        Image.MAX_IMAGE_PIXELS = _status["original"]
        _status["ours"] = None


def pixels():
    """Pillow's limit in this process, after the switch is applied: an int, or None for none."""
    with _lock:
        if _status["installed"]:
            try:
                _apply()
            except Exception:  # noqa: BLE001
                pass
    try:
        return _image().MAX_IMAGE_PIXELS
    except Exception:  # noqa: BLE001
        return None


def state() -> dict:
    """``{on, available, reason, pixels, largest}``: the switch, why it cannot act if it cannot,
    Pillow's limit now and the largest image ComfyUI can save."""
    limit = pixels()
    reason = _reason()
    return {"on": _config["on"], "available": not reason, "reason": reason, "pixels": limit,
            "largest": largest()}


def configure(on: object) -> dict:
    """Turn the raised limit on or off, kept across restarts. The scan process takes the change
    from its next start.

    Args:
        on: Whether Pillow opens every image ComfyUI can save.

    Returns:
        :func:`state` after the change.
    """
    with _lock:
        _config["on"] = bool(on)
        try:
            _file().write_text(json.dumps(_config), "utf-8")
        except OSError as error:
            logger.warning("could not write image-limit.json (%s)", error)
    found = state()
    from . import assetscan

    assetscan.renew()
    return found


def install() -> bool:
    """Apply the stored choice before the startup scan. Safe to call again."""
    if _status["installed"]:
        return True
    _load()
    try:
        _image()
    except Exception:  # noqa: BLE001
        return False
    _status["installed"] = True
    pixels()
    return True
