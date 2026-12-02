"""What the machine has decided this install may do, before anyone asks."""

from __future__ import annotations

import os

__all__ = ["APPROVED_ONLY", "DESKTOP", "DOWNLOADS", "FILES", "GITHUB", "GRANTS", "HOST", "INSTALL",
           "NAMES", "RESTART", "WRITES", "refuse", "state"]

NAMES = {
    "files": "OPEN_MANAGER_ENABLE_FILES",
    "writes": "OPEN_MANAGER_FILE_WRITES",
    "desktop": "OPEN_MANAGER_ENABLE_DESKTOP",
    "install": "OPEN_MANAGER_NO_INSTALL",
    "github": "OPEN_MANAGER_NO_GITHUB",
    "downloads": "OPEN_MANAGER_NO_DOWNLOADS",
    "restart": "OPEN_MANAGER_NO_RESTART",
    "approved": "OPEN_MANAGER_APPROVED_ONLY",
}

GRANTS = frozenset({"files", "writes", "desktop"})

_TRUE = {"1", "true", "yes", "on"}


def _set(name: str) -> bool:
    """Whether one environment variable is set to something meaning yes."""
    return str(os.environ.get(name, "")).strip().lower() in _TRUE


def _host() -> str:
    """The product this server says it is. OpenNodes UI ships an ``opennodes`` package naming itself."""
    try:
        import opennodes
    except Exception:
        return ""
    return str(getattr(opennodes, "PRODUCT", "") or "")


HOST = _host()


def _granted(name: str) -> bool:
    """Whether a grant is open: what the variable says when set, the host's default when not."""
    said = str(os.environ.get(name, "")).strip().lower()
    if said:
        return said in _TRUE
    return bool(HOST)


FILES = _granted(NAMES["files"])

WRITES = _granted(NAMES["writes"])

DESKTOP = _granted(NAMES["desktop"])


INSTALL = not _set(NAMES["install"])

GITHUB = not _set(NAMES["github"])

DOWNLOADS = not _set(NAMES["downloads"])

RESTART = not _set(NAMES["restart"])

APPROVED_ONLY = _set(NAMES["approved"])


def refuse(switch: str) -> dict:
    """The answer a closed switch gives, naming the variable that closed it."""
    name = NAMES.get(switch, switch)
    return {
        "ok": False,
        "reason": (f"not switched on for this install ({name})" if switch in GRANTS
                   else f"switched off for this install ({name})"),
        "gate": switch,
    }


def state() -> dict:
    """What the client is told, so it can hide what it must not offer."""
    return {
        "ok": True,
        "files": FILES,
        "writes": FILES and WRITES,
        "desktop": DESKTOP,
        "install": INSTALL,
        "github": GITHUB and INSTALL and not APPROVED_ONLY,
        "downloads": DOWNLOADS,
        "restart": RESTART,
        "approved": APPROVED_ONLY,
        "host": HOST,
        "names": dict(NAMES),
    }
