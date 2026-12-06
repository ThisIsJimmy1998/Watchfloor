"""Guardrail and policy layer.

* Unclassified/fictional-only boundary on inputs and outputs.
* Network allow-list for the single model endpoint.
* Scenario text is wrapped as data, never as instructions.
"""
from __future__ import annotations

import re
from urllib.parse import urlparse

LABEL = "[UNCLASSIFIED // FICTIONAL TRAINING CONTENT - NOT REAL INTELLIGENCE]"

_MARKINGS = re.compile(
    r"\b(TOP\s*SECRET|TS//SCI|SECRET//|//NOFORN|NOFORN|ORCON|//REL\s+TO|SCI//|CONFIDENTIAL//)\b",
    re.I,
)
# real-world geographic coordinates (DMS or high-precision decimal pairs)
_COORDS = re.compile(
    r"(\b\d{1,2}\s?°\s?\d{1,2}\s?['′]\s?\d{0,2}(\.\d+)?\s?[\"″]?\s?[NS]\b)"
    r"|(\b-?\d{1,2}\.\d{3,}\s*,\s*-?\d{2,3}\.\d{3,}\b)",
)
_MGRS = re.compile(r"\b\d{1,2}[C-HJ-NP-X][A-HJ-NP-Z]{2}\s?\d{4,10}\b")
_REAL_TASKING = re.compile(r"\b(TLE|NORAD\s*ID|launch\s+code|task(ing)?\s+request\s+number)\b", re.I)


def scan_text(text: str) -> list[str]:
    """Return guardrail hits for real-operational content."""
    hits = []
    if not text:
        return hits
    if _MARKINGS.search(text):
        hits.append("classification marking")
    if _COORDS.search(text) or _MGRS.search(text):
        hits.append("real-world coordinates")
    if _REAL_TASKING.search(text):
        hits.append("real tasking identifier")
    return hits


class GuardrailError(ValueError):
    pass


def refuse_operational_input(text: str, field: str = "input") -> None:
    hits = scan_text(text)
    if hits:
        raise GuardrailError(
            f"Refused {field}: looks like real operational content ({', '.join(hits)}). "
            "This system accepts only fictional training content."
        )


def assert_fictional_package(scn: dict) -> None:
    tag = scn.get("meta", {}).get("classification", "")
    if "FICTIONAL" not in tag.upper() or "UNCLASSIFIED" not in tag.upper():
        raise GuardrailError("Scenario package is not tagged UNCLASSIFIED // FICTIONAL; refusing to load.")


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
