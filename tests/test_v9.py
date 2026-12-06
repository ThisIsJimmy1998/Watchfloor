"""v9: real places and orbits, White Cell modifiers, the decision clock, deleting saves, the new briefing."""
import json
import re
from pathlib import Path

import pytest

from watchfloor import mapdata, scoring
from watchfloor.engine import Engine
from watchfloor.orbits import CATNR, PROXIES, apply_orbits, default_start, load_cache
from watchfloor.scenario import load_scenario

ROOT = Path(__file__).resolve().parents[1] / "watchfloor"
FAKE = ["Kestrel", "Marlin", "Varan", "Halcyon", "Raven", "Osprey", "Anvil", "Priya", "Nair", "NEO-1", "NSAR-1",
        "CEO-2", "CSAR-3"]


def _eng(seed=7, orbits=True, begin=True):
    scn = load_scenario()
    if orbits:
        scn = apply_orbits(scn, "cached", default_start(load_cache()))
    e = Engine(scn, seed=seed)
    if begin:
        e.begin_turn()
    return e


# ---------------------------------------------------------------- item 2: real names
def test_no_invented_place_or_satellite_names_left():
    text = (ROOT / "data" / "scenario_scs.json").read_text()
    for w in FAKE:
        assert w not in text, w
    scn = json.loads(text)
    names = " ".join(s["name"] for s in scn["sectors"].values())
    for real in ("Fiery Cross", "Scarborough", "Yulin", "Bashi"):
        assert real in names
    bases = {b["name"] for b in scn["bases"].values()}
    assert any("Andersen" in b for b in bases) and any("Basa" in b for b in bases)


def test_kerrigan_replaces_nair():
    scn = load_scenario()
    assert scn["briefing"]["speakers"]["J6"]["name"] == "LT. DANA WHITFIELD"


# ---------------------------------------------------------------- item 6: real orbits
def test_every_satellite_flies_a_real_catalogued_orbit():
    scn = load_scenario()
    cache = load_cache()
    for s in scn["satellites"]:
        obj = PROXIES[s["id"]]                          # the asset IS this catalogued spacecraft
        tle = cache[obj]
        assert tle["line1"].startswith("1 ") and tle["line2"].startswith("2 ")
        assert int(tle["line1"][2:7]) == CATNR[obj] == tle["catnr"], s["id"]
        assert "celestrak.org" in tle["source"]
        name_bits = obj.split(" (")[0].replace("-", " ").split()
        assert all(b.lower() in s["type"].lower().replace("-", " ") for b in name_bits[:1]), (s["type"], obj)


def test_real_orbits_give_passes_in_every_turn():
    e = _eng()
    sats = [o for o in e.turn_options() if o["kind"] == "sat"]
    assert sats, "no satellite passes in turn 1"
    for t in range(1, e.scn["meta"]["max_turn"] + 1):
        assert any(w.get("turn") == t for w in e.windows.values()), f"no satellite windows in turn {t}"


# ---------------------------------------------------------------- item 5: White Cell modifiers
def test_modifiers_one_per_turn_and_reproducible():
    a, b = _eng(seed=11, orbits=False), _eng(seed=11, orbits=False)
    assert a.s["modifiers"] == b.s["modifiers"]
    turns = [m["turn"] for m in a.s["modifiers"]]
    assert sorted(turns) == list(range(1, a.scn["meta"]["max_turn"] + 1))


def test_weather_modifier_raises_cloud_risk_in_its_sector():
    for seed in range(60):
        e = _eng(seed=seed, orbits=False)
        m = next((m for m in e.modifiers_for(1) if m.get("cloud_add")), None)
        if not m:
            continue
        base = float(e.scn["cloud_forecast"]["1"][m["sector"]])
        assert e._cloud(1, m["sector"]) == pytest.approx(min(0.95, base + m["cloud_add"]), abs=0.01)
        return
    pytest.fail("no seed with a turn-1 weather event")


def test_threat_modifier_raises_engagement_risk_in_its_sector():
    for seed in range(80):
        e = _eng(seed=seed, orbits=False)
        m = next((m for m in e.modifiers_for(1) if m["kind"] == "threat"), None)
        if not m:
            continue
        air = [o for o in e.turn_options() if o["kind"] == "air" and o["sector"] == m["sector"] and not o.get("standoff")]
        if not air:
            continue
        o = air[0]
        saved = e.s["modifiers"]
        e.s["modifiers"] = [x for x in saved if x is not m]
        before = [x for x in e.turn_options() if x["key"] == o["key"]][0]["engagement_risk"]
        e.s["modifiers"] = saved
        assert o["engagement_risk"] > before
        return
    pytest.fail("no seed with a turn-1 threat over a sector an aircraft can reach")


def test_modifiers_reach_the_map_payload():
    e = _eng(seed=3, orbits=False)
    p = mapdata.plan_payload(e)
    assert len(p["modifiers"]) == 1
    m = p["modifiers"][0]
    assert m["effect"] and m["lat"] and m["lon"] and m["title"]


# ---------------------------------------------------------------- item 4: decision clock

def test_tempo_weights_sum_to_100():
    assert sum(w[2] for w in scoring.WEIGHTS) == 100
    assert sum(w[2] for w in scoring.WEIGHTS_CLOCK) == 100


# ---------------------------------------------------------------- item 3: briefing and voices
def test_briefing_opening_line_and_clips():
    scn = load_scenario()
    lines = scn["briefing"]["lines"]
    assert lines[0]["t"] == ("Watchfloor online. Good evening, Analyst. Secure link established. "
                             "Stand by for the J2.")
    from watchfloor import viz
    assert viz.briefing_audio(lines) == [None] * len(lines)   # text only: no clip is played for wording it was not recorded from
    words = " ".join(ln["t"] for ln in lines).lower()
    for must in ("commander", "image quality", "radar", "withhold", "blue"):
        assert must in words, must
    for gone in ("five minutes", "clock", "countdown", "adjutant", "typhoon"):
        assert gone not in words, gone


# ---------------------------------------------------------------- item 7: delete saved exercises
def test_delete_saved_removes_only_the_chosen_saves(tmp_path, monkeypatch):
    from watchfloor import session as S
    from watchfloor.engine import GateError
    monkeypatch.setattr(S, "SESSIONS_DIR", tmp_path)
    for sid in ("aaaa1111", "bbbb2222", "cccc3333"):
        (tmp_path / f"{sid}.json").write_text("{}")
        (tmp_path / f"{sid}.jsonl").write_text("")
    (tmp_path / "keep.txt").write_text("x")
    assert S.Session.delete_saved(["bbbb2222", "nosuch00"]) == ["bbbb2222"]
    left = sorted(f.name for f in tmp_path.iterdir())
    assert left == ["aaaa1111.json", "aaaa1111.jsonl", "cccc3333.json", "cccc3333.jsonl", "keep.txt"]
    with pytest.raises(GateError):
        S.Session.delete_saved(["../keep"])          # no path tricks
    assert (tmp_path / "keep.txt").exists()


# ---------------------------------------------------------------- app: the new tabs and texts render
def test_app_shows_asset_tab_clock_and_events(tmp_path, monkeypatch):
    from streamlit.testing.v1 import AppTest
    from watchfloor import session as S
    monkeypatch.setattr(S, "SESSIONS_DIR", tmp_path)
    monkeypatch.delenv("APP_PASSCODE", raising=False)
    s = S.Session(load_scenario(), seed=3, trainee="v9 test", persist=True)
    s.mark_briefed(skipped=True)
    s.begin_turn()
    s.save()
    sid = s.id
    at = AppTest.from_file(str(ROOT / "app.py"), default_timeout=120)
    at.query_params["s"] = sid
    at.run()
    assert not at.exception, [x.value for x in at.exception]
    labels = [re.sub(r"^:material/[a-z_]+: ", "", t.label) for t in at.tabs]
    assert "Asset info" in labels
    text = " ".join(str(m.value) for m in at.markdown) + " ".join(str(w.value) for w in at.warning)
    m1 = S.Session.load(sid).engine.modifiers_for(1)[0]
    assert "White Cell event · " + m1["title"].replace(":", "") in text.replace(":", "") or \
        ("White Cell event" in text and m1["title"].split(":")[-1].strip() in text)
    assert S.Session.load(sid).engine.decision_clock() is None         # there is no tasking countdown any more
    assert "clock.js" not in (ROOT / "web" / "index.html").read_text() and not (ROOT / "web" / "clock.js").exists()
    assert any("White Cell events" in str(h.value) for h in at.subheader)
