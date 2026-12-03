"""The template media packages ComfyUI's requirements name, directly or through ``comfyui-workflow-templates``,
that are not installed."""

from __future__ import annotations

import re
from importlib import metadata

from . import deps

__all__ = ["MEDIA", "missing"]

MEDIA = "comfyui-workflow-templates-media-"

META = "comfyui-workflow-templates"

_LINE = re.compile(r"^\s*([A-Za-z0-9_.-]+)\s*([^;]*)$")


def _norm(name: str) -> str:
    """Fold a distribution name for comparison."""
    return re.sub(r"[-_.]+", "-", (name or "").strip().lower())


def _installed(name: str) -> bool:
    """Whether a distribution is installed."""
    try:
        metadata.version(name)
    except metadata.PackageNotFoundError:
        return False
    except Exception:  # noqa: BLE001
        return True
    return True


def _through_meta() -> dict[str, str]:
    """The media packages the installed templates package requires, as ``{name: specifier}``."""
    try:
        requires = metadata.requires(META) or []
    except Exception:  # noqa: BLE001
        return {}
    found: dict[str, str] = {}
    for line in requires:
        if ";" in line:
            continue
        match = _LINE.match(line)
        if match and _norm(match.group(1)).startswith(MEDIA):
            found[_norm(match.group(1))] = match.group(2).strip()
    return found


def missing() -> list[str]:
    """Requirement lines for the template media packages ComfyUI asks for that are not installed.

    Returns:
        Lines such as ``comfyui-workflow-templates-media-image==0.3.160``, sorted, empty when every one is there.
    """
    pins = deps.comfyui_core()
    wanted = {name: spec for name, spec in pins.items() if name.startswith(MEDIA)}
    if META in pins:
        for name, spec in _through_meta().items():
            wanted.setdefault(name, spec)
    return sorted(f"{name}{spec}" for name, spec in wanted.items() if not _installed(name))
