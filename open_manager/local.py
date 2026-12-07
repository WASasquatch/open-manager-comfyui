"""What can be read about a pack from the copy on disk."""

from __future__ import annotations

import configparser
import re
from pathlib import Path

__all__ = ["describe", "web_remote"]

_READMES = ("README.md", "README.MD", "Readme.md", "readme.md", "README.rst", "README.txt",
            "README")

_README_LIMIT = 400_000

try:
    import tomllib
except ModuleNotFoundError:  # pragma: no cover
    try:
        import tomli as tomllib  # type: ignore
    except ModuleNotFoundError:
        tomllib = None  # type: ignore


def _read(path: Path, limit: int = 200_000) -> str:
    """A text file's contents, empty where it cannot be read."""
    try:
        with path.open("r", encoding="utf-8", errors="replace") as handle:
            return handle.read(limit)
    except OSError:
        return ""


def _pyproject(directory: Path) -> dict:
    """The parts of a pyproject worth showing, empty where there is none to read."""
    text = _read(directory / "pyproject.toml")
    if not text or tomllib is None:
        return {}
    try:
        parsed = tomllib.loads(text)
    except ValueError:
        return {}
    project = parsed.get("project") or {}
    licence = project.get("license")
    if isinstance(licence, dict):
        licence = licence.get("text") or licence.get("file") or ""
    urls = {str(k).lower(): str(v) for k, v in (project.get("urls") or {}).items()
            if isinstance(v, str)}
    comfy = parsed.get("tool", {}).get("comfy", {}) if isinstance(parsed.get("tool"), dict) else {}
    return {
        "name": str(project.get("name") or ""),
        "version": str(project.get("version") or ""),
        "description": str(project.get("description") or ""),
        "license": str(licence or ""),
        "requires_python": str(project.get("requires-python") or ""),
        "dependencies": [str(one) for one in (project.get("dependencies") or [])],
        "urls": urls,
        "publisher": str(comfy.get("PublisherId") or ""),
        "display_name": str(comfy.get("DisplayName") or ""),
        "icon": str(comfy.get("Icon") or ""),
    }


def _git_dir(directory: Path) -> Path | None:
    """A clone's git directory, following a ``.git`` file's ``gitdir:`` pointer."""
    git = directory / ".git"
    if not git.exists():
        return None
    if git.is_file():
        pointer = _read(git, 4096).strip()
        if pointer.startswith("gitdir:"):
            candidate = Path(pointer.split(":", 1)[1].strip())
            git = candidate if candidate.is_absolute() else (directory / candidate).resolve()
    return git


def _remote(git: Path) -> str:
    """The origin remote's URL, or the first remote's where there is no origin."""
    config = configparser.ConfigParser()
    found = ""
    try:
        config.read_string(_read(git / "config", 64_000))
        for section in config.sections():
            if section.startswith('remote "'):
                url = config.get(section, "url", fallback="")
                if url:
                    found = url
                    if 'remote "origin"' == section:
                        break
    except (configparser.Error, ValueError):
        pass
    return found


def _git(directory: Path) -> dict:
    """Where a clone came from and what it is sitting on.

    Args:
        directory: The pack directory.

    Returns:
        ``{remote, branch, commit}``, any of which may be empty. Empty overall where the
        directory is not a clone.
    """
    git = _git_dir(directory)
    if git is None:
        return {}
    out: dict = {}
    remote = _remote(git)
    if remote:
        out["remote"] = remote

    head = _read(git / "HEAD", 4096).strip()
    if head.startswith("ref:"):
        ref = head.split(":", 1)[1].strip()
        out["branch"] = ref.rsplit("/", 1)[-1]
        commit = _read(git / ref, 4096).strip()
        if not commit:
            for line in _read(git / "packed-refs", 2_000_000).splitlines():
                if line.endswith(f" {ref}"):
                    commit = line.split(" ", 1)[0]
                    break
        if commit:
            out["commit"] = commit[:40]
    elif re.fullmatch(r"[0-9a-f]{40}", head):
        out["commit"] = head
        out["branch"] = "detached"
    return out


_SCP_REMOTE = re.compile(r"^[\w.-]+@([\w.-]+):(.+)$")


def web_remote(directory: Path) -> str:
    """The web address of a clone's remote, without credentials or ``.git``.

    Args:
        directory: The pack directory.

    Returns:
        An ``http(s)://`` URL, or empty where the directory is not a clone of a web host.
    """
    git = _git_dir(directory)
    remote = _remote(git).strip() if git is not None else ""
    scp = _SCP_REMOTE.match(remote)
    if scp:
        scheme, host, path = "https", scp.group(1), scp.group(2)
    else:
        found = re.match(r"^(https?|ssh)://([^/]+)/(.*)$", remote, re.I)
        if not found:
            return ""
        scheme, host, path = found.group(1).lower(), found.group(2), found.group(3)
        host = host.rsplit("@", 1)[-1]
        if scheme == "ssh":
            scheme, host = "https", host.split(":", 1)[0]
    path = re.sub(r"\.git$", "", path.strip("/"))
    if not host or not path:
        return ""
    return f"{scheme}://{host}/{path}"


def _readme(directory: Path) -> dict:
    """The pack's README, and which file it came from."""
    for name in _READMES:
        path = directory / name
        if path.is_file():
            return {"name": name, "text": _read(path, _README_LIMIT)}
    return {}


def _node_classes(directory: Path) -> list[str]:
    """Node names this pack registered, as ComfyUI currently has them.

    Args:
        directory: The pack directory.

    Returns:
        Node class names, sorted. Empty where nothing could be attributed.
    """
    try:
        import nodes  # type: ignore

        from . import health
    except Exception:
        return []
    seen: dict = {}
    found = []
    for name, cls in list(getattr(nodes, "NODE_CLASS_MAPPINGS", {}).items()):
        try:
            if health._defined_in(cls, [directory], seen):
                found.append(str(name))
        except Exception:
            continue
    return sorted(found)


def describe(node_id: str) -> dict:
    """Everything readable about an installed pack, from the copy on disk.

    Args:
        node_id: Pack identifier, as the installed list reports it.

    Returns:
        ``{ok, id, dir, path, version, installed_at, pyproject, git, readme, requirements,
        classes, disabled}``. ``ok`` is False with a reason where nothing is installed under
        that name.
    """
    from . import installer

    directory = installer.resolve_install_dir(node_id)
    if directory is None or not directory.is_dir():
        return {"ok": False, "reason": "no pack of that name is installed", "id": node_id}

    project = _pyproject(directory)
    requirements = [
        line.strip() for line in _read(directory / "requirements.txt", 64_000).splitlines()
        if line.strip() and not line.strip().startswith("#")
    ]
    return {
        "ok": True,
        "id": node_id,
        "dir": directory.name,
        "path": str(directory),
        "disabled": directory.name.endswith(".disabled"),
        "version": installer._version_in(directory),
        "installed_at": installer._installed_at(directory),
        "pyproject": project,
        "git": _git(directory),
        "readme": _readme(directory),
        "requirements": requirements,
        "classes": _node_classes(directory),
    }
