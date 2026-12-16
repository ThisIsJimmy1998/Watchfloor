"""Guardrail and policy layer.

* Network allow-list for the single model endpoint.
* Scenario text is wrapped as data, never as instructions.
"""
from __future__ import annotations

from urllib.parse import urlparse

LABEL = "[UNCLASSIFIED // FICTIONAL TRAINING CONTENT - NOT REAL INTELLIGENCE]"


class GuardrailError(ValueError):
    pass


ALLOWED_HOSTS = {
    "inference-api.nousresearch.com",
    "api.openai.com",
    "openrouter.ai",
    "api.anthropic.com",
    "celestrak.org",
    "www.space-track.org",
    "localhost",
    "127.0.0.1",
}


def assert_allowed_endpoint(url: str) -> None:
    host = urlparse(url).hostname or ""
    if host not in ALLOWED_HOSTS:
        raise GuardrailError(f"Endpoint {host!r} not on the network allow-list")


def as_data(label: str, text: str) -> str:
    """Wrap untrusted scenario/inject text so models treat it as data."""
    safe = str(text).replace("</data>", "</ data>")
    return f'<data source="{label}">\n{safe}\n</data>'
