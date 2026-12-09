"""A prompt's run state, read from the executor on ComfyUI before concurrent workflows and from
its ``PromptRun`` after."""

from __future__ import annotations

__all__ = ["events", "message_parts", "run_of", "succeeded"]


def run_of(executor, prompt_id: str):
    """The ``PromptRun`` of ``prompt_id`` while it is in flight, else ``None``."""
    for one in list(getattr(executor, "runs", None) or ()):
        if str(getattr(one, "prompt_id", "")) == str(prompt_id):
            return one
    return None


def message_parts(args: tuple, kwargs: dict) -> tuple:
    """``(run, event, data)`` from ``add_message``'s arguments, with or without the leading run."""
    run = kwargs.get("run")
    if run is None and args and not isinstance(args[0], str):
        run, args = args[0], args[1:]
    event = args[0] if args else kwargs.get("event")
    data = args[1] if len(args) > 1 else kwargs.get("data")
    return run, event, data


def events(source) -> list:
    """The ``(event, data)`` messages a run or an executor has sent."""
    return [one for one in getattr(source, "status_messages", None) or []
            if isinstance(one, (list, tuple)) and one]


def succeeded(source, default: bool = False) -> bool:
    value = getattr(source, "success", None)
    return default if value is None else bool(value)
