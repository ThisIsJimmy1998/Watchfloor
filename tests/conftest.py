"""Shared test set-up. Tests run against a frozen copy of the satellite element sets, so the weekly refresh of the
live data (data/tle_cache.json) can never change a test's outcome. They also run with no model configured: a
developer's own .env or API key is ignored, so no test can call a live model or spend money."""
import os
from pathlib import Path

import pytest

os.environ["ORBIT_AUTO_UPDATE"] = "0"


@pytest.fixture(autouse=True)
def explicit_legacy_experience(request, monkeypatch):
    """Legacy UI suites explicitly exercise the retained turn trainer.

    Continuous UI tests separately verify the new default, so historical tests
    remain about their intended workflow rather than the selected landing mode.
    """
    if request.module.__name__.split(".")[-1] in {"test_ui", "test_v2", "test_v9", "test_v10"}:
        monkeypatch.setenv("WATCHFLOOR_EXPERIENCE", "trainer")


@pytest.fixture(autouse=True)
def frozen_orbit_data(monkeypatch, tmp_path_factory):
    from watchfloor import orbits
    monkeypatch.setattr(orbits, "CACHE", Path(__file__).parent / "data" / "tle_snapshot.json")
    monkeypatch.setattr(orbits, "STATUS", tmp_path_factory.getbasetemp() / "tle_status.json")


MODEL_VARS = ("LLM_API_KEY", "LLM_API_KEY_FILE", "LLM_BASE_URL", "LLM_MODEL", "LLM_MAX_CALLS_PER_SESSION",
              "CA_API_KEY", "CA_API_KEY_FILE", "CA_BASE_URL", "CA_MODEL", "CA_MAX_CALLS_PER_SESSION",
              "ANTHROPIC_API_KEY", "OPENAI_API_KEY", "OPENROUTER_API_KEY", "SPACETRACK_USER", "SPACETRACK_PASSWORD",
              "INSTRUCTOR_PASSCODE")


@pytest.fixture(autouse=True)
def no_model_configured(monkeypatch):
    from watchfloor import config
    monkeypatch.setattr(config, "_loaded", True)          # do not read the developer's .env
    for k in MODEL_VARS:
        monkeypatch.setenv(k, "")                         # registers the name, so anything a test sets is undone
        monkeypatch.delenv(k)
