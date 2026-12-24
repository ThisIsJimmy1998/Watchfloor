"""Runtime configuration: one place that reads the environment.

Settings come from the process environment, then from a `.env` file in the working directory or the
project root (values already in the environment win). That makes `streamlit run`, the CLI, the test
battery and the deploy scripts all see the same model settings without a wrapper script.

Model settings (any OpenAI-compatible chat-completions endpoint on the allow-list):

    LLM_API_KEY        the key                         (legacy name: CA_API_KEY)
    LLM_API_KEY_FILE   a file holding the key          (legacy name: CA_API_KEY_FILE)
    LLM_BASE_URL       e.g. https://api.openai.com/v1  (legacy name: CA_BASE_URL)
    LLM_MODEL          a model with function calling   (legacy name: CA_MODEL)
    LLM_MAX_CALLS_PER_SESSION  spend cap per exercise  (legacy name: CA_MAX_CALLS_PER_SESSION)

A provider's own variable also works with nothing else set: ANTHROPIC_API_KEY, OPENAI_API_KEY or
OPENROUTER_API_KEY select that provider's endpoint and a default model.
"""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_loaded = False

PROVIDERS = {   # provider variable -> (base URL, default model)
    "ANTHROPIC_API_KEY": ("https://api.anthropic.com/v1", "claude-sonnet-5-5"),
    "OPENAI_API_KEY": ("https://api.openai.com/v1", "gpt-4o-mini"),
    "OPENROUTER_API_KEY": ("https://openrouter.ai/api/v1", "anthropic/claude-sonnet-4.5"),
}
PLACEHOLDERS = ("", "sk-...", "sk-ant-...", "change-me", "changeme", "your-key-here", "<your key>", "xxx")


def load_dotenv(path: str | Path | None = None, override: bool = False) -> list[str]:
    """Read KEY=VALUE lines from .env into os.environ. Returns the names it set. No dependency needed."""
    global _loaded
    files = [Path(path)] if path else [Path.cwd() / ".env", ROOT / ".env"]
    seen, names = set(), []
    for f in files:
        try:
            f = f.resolve()
            if f in seen or not f.is_file():
                continue
            seen.add(f)
            lines = f.read_text(encoding="utf-8").splitlines()
        except OSError:
            continue
        for ln in lines:
            ln = ln.strip()
            if not ln or ln.startswith("#") or "=" not in ln:
                continue
            if ln.startswith("export "):
                ln = ln[7:].lstrip()
            k, v = ln.split("=", 1)
            k, v = k.strip(), v.strip()
            if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                v = v[1:-1]
            elif " #" in v:
                v = v.split(" #", 1)[0].rstrip()
            if k and (override or k not in os.environ):
                os.environ[k] = v
                names.append(k)
    _loaded = True
    return names


def ensure_loaded() -> None:
    if not _loaded:
        load_dotenv()


def env(name: str, default: str | None = None) -> str | None:
    """LLM_<name>, falling back to the earlier CA_<name>."""
    ensure_loaded()
    for k in (f"LLM_{name}", f"CA_{name}"):
        v = os.environ.get(k)
        if v is not None and v.strip() != "":
            return v.strip()
    return default


def is_placeholder(key: str | None) -> bool:
    return (key or "").strip().lower() in PLACEHOLDERS or (key or "").strip().endswith("...")


def llm_settings() -> dict:
    """The model settings in force, and why there are none when there are none.

    Returns {"configured": bool, "reason": str, "api_key", "key_file", "base_url", "model", "max_calls", "source"}.
    """
    ensure_loaded()
    key, key_file = env("API_KEY"), env("API_KEY_FILE")
    base, model, source = env("BASE_URL"), env("MODEL"), "LLM_API_KEY"
    if is_placeholder(key):
        placeholder, key = key is not None, None
    else:
        placeholder = False
    if not key and not key_file:
        for var, (url, mdl) in PROVIDERS.items():
            v = (os.environ.get(var) or "").strip()
            if v and not is_placeholder(v):
                key, source = v, var
                base, model = base or url, model or mdl
                break
    mc = env("MAX_CALLS_PER_SESSION")
    out = {"configured": bool(key or key_file), "api_key": key, "key_file": key_file,
           "base_url": base or "https://api.openai.com/v1", "model": model or "gpt-4o-mini",
           "max_calls": int(mc) if mc and mc.isdigit() else None, "source": source, "reason": ""}
    if key_file and not key and not Path(key_file).is_file():
        out.update(configured=False, reason=f"LLM_API_KEY_FILE points at {key_file}, which does not exist")
    elif not out["configured"]:
        out["reason"] = ("the API key in .env is still the placeholder from .env.example" if placeholder else
                         "no API key is set (LLM_API_KEY, or ANTHROPIC_API_KEY / OPENAI_API_KEY / OPENROUTER_API_KEY)")
    return out


def passcode() -> str | None:
    ensure_loaded()
    return os.environ.get("APP_PASSCODE") or None


def instructor_passcode() -> str | None:
    """INSTRUCTOR_PASSCODE: when set, the instructor view (Red's moves, overrides, the outbrief mid-exercise)
    stays locked until it is entered. Unset, the view is an open toggle, which suits a single-user install."""
    ensure_loaded()
    return os.environ.get("INSTRUCTOR_PASSCODE") or None
