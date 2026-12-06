"""Version 2: computed weather and risk, the requirement pool, White Cell events, the scoring framework and its
one-page report, the Red Cell view, the first-turn guide and a visitor's own API key."""
import json
import math
import re
from pathlib import Path

import numpy as np
import pytest

from watchfloor import mapdata, redview, report, risk, scoring, tutorial, weather as wxm
from watchfloor.engine import Engine
from watchfloor.scenario import load_scenario, prepare_exercise
from watchfloor.session import Session, autoplay_turn

ROOT = Path(__file__).resolve().parents[1] / "watchfloor"
WEB = ROOT / "web"
EXT = {"lon": [107.0, 147.5], "lat": [5.0, 24.5]}


def _prepared(seed):
    return prepare_exercise(load_scenario(), seed)


def _played(seed, tmp_path=None, monkeypatch=None):
    s = Session(_prepared(seed), seed=seed, client=None, trainee="t", persist=False)
    s.mark_briefed(True)
    for _ in range(8):
        if s.engine.phase != "COMPLETE":
            autoplay_turn(s)
    assert s.engine.phase == "COMPLETE"
    return s


# ------------------------------------------------------------------ 14 · weather is a moving field, not a circle
def test_weather_field_is_seeded_continuous_and_moves():
    wx = wxm.systems(7, 30, EXT)
    lons, lats = np.meshgrid(np.arange(107, 147.5, 0.5), np.arange(24.5, 5, -0.5))
    d0, d0b, d6 = (wxm.density(wx, 7, lats, lons, t) for t in (0, 0, 6))
    assert np.array_equal(d0, d0b) and 0 <= d0.min() and d0.max() <= 1          # same seed, same sky
    assert not np.array_equal(d0, wxm.density(wxm.systems(8, 30, EXT), 8, lats, lons, 0))
    assert 0.05 < d0.mean() < 0.6
    assert 0.02 < np.abs(d6 - d0).mean() < 0.4                                  # it has moved in six hours, but it is the same sky
    assert np.abs(np.diff(d0, axis=1)).mean() < 0.08                            # neighbouring cells agree: structure, not static


def test_cloud_free_line_of_sight_is_worse_at_a_slant():
    assert wxm.cflos(0.0, 30) == 1.0 and wxm.cflos(0.4, 90) == pytest.approx(0.6)
    assert wxm.cflos(0.4, 90) > wxm.cflos(0.4, 60) > wxm.cflos(0.4, 30) > 0
    assert wxm.cflos(0.4, 30) == pytest.approx(0.6 ** (1 + 0.5 * math.tan(math.radians(60))))


def test_frames_carry_the_field_the_engine_uses():
    wx = wxm.systems(4, 30, EXT)
    f = wxm.frames(wx, 4, EXT, 0, 6)
    assert len(f["frames"]) == 13 and f["dt"] == 0.5 and all(len(x) == f["nx"] * f["ny"] for x in f["frames"])
    row, col = 10, 20
    got = int(f["frames"][6][row * f["nx"] + col], 36) / 35
    want = float(wxm.density(wx, 4, f["lat0"] - row * f["step"], f["lon0"] + col * f["step"], 3))
    assert abs(got - want) < 0.02                                               # what the map draws is what the engine rolls against


def test_a_typhoon_lasts_the_whole_exercise_and_only_in_some_seeds():
    with_ty = [s for s in range(60) if wxm.systems(s, 30, EXT)["typhoon"]]
    assert 3 <= len(with_ty) <= 18                                              # roughly one exercise in seven
    assert all(wxm.pattern_for(s) == "typhoon" for s in with_ty)
    seed = with_ty[0]
    e = Engine(_prepared(seed), seed)
    wx = e.weather()
    here = [next(x for x in wxm.describe(wx, t) if x["kind"] == "typhoon") for t in (0, 6, 12, 18, 24)]
    track = [(x["lat"], x["lon"]) for x in here]
    assert len(set(track)) == 5                                                 # alive every period, and moving
    assert 40 < risk.km(track[0], track[-1]) < 700                              # a day of travel at cyclone speed
    lat, lon = track[2]
    assert wxm.severe(wx, seed, lat + 0.6, lon, 12, 13) or wxm.cloud_fraction(wx, seed, lat + 0.6, lon, 12) > 0.9
    # and no scenario has 'typhoon bands' as a one-turn event any more
    scn = load_scenario()
    assert not any("TYPHOON" in m["key"] for m in scn.get("modifier_pool", []) + scn["event_pool"])
    assert all(m["kind"] != "weather" for m in scn["event_pool"])


def test_map_payload_has_the_cloud_field_and_cyclone_track():
    seed = next(s for s in range(60) if wxm.systems(s, 30, EXT)["typhoon"])
    s = Session(_prepared(seed), seed=seed, client=None, persist=False)
    s.begin_turn()
    w = mapdata.plan_payload(s.engine, [])["weather"]
    assert w["nx"] > 40 and w["t0"] == 0 and len(w["frames"]) == 13
    assert w["pattern"]["key"] == "typhoon" and abs(w["flow"]["u"]) + abs(w["flow"]["v"]) > 0.1   # the map is told the wind
    ty = w["features"][0]
    assert re.fullmatch(r"Typhoon \d\dW", ty["label"]) and len(ty["track"]) == 13 and len(ty["forecast"]) == 4
    assert "km/h" in ty["motion"]
    tm = (WEB / "tacmap.js").read_text()
    for must in ("function drawWeather", "function wxTexture", "function wxGlobe", "function wxSample", "ICON.cyclone", "setLayer('weather')"):
        assert must in tm, must


def test_weather_is_drawn_for_the_theatre_map_box_and_nowhere_else():
    """2.2.3: the theatre map shows the operating area and a margin round it, the view cannot leave that box, and
    the weather is drawn for exactly that box (not for the globe). Only the drawing is wider than the operating
    area: the engine's weather is the same."""
    seed = 4
    s = Session(_prepared(seed), seed=seed, client=None, persist=False)
    s.begin_turn()
    e = s.engine
    ext, wx = e.scn["extent"], e.weather()
    pl = mapdata.plan_payload(e, [])
    box, w = pl["frame"], pl["weather"]
    # the box: the operating area plus 3 degrees east and west and the matching margin north and south
    assert pl["extent"] == ext and box == mapdata.map_frame(e.scn)
    assert box["lon"] == [ext["lon"][0] - 3.0, ext["lon"][1] + 3.0]
    m = ext["lat"][0] - box["lat"][0]
    assert 1.0 <= m <= 2.0 and box["lat"][1] - ext["lat"][1] == m
    shape = lambda b: (b["lon"][1] - b["lon"][0]) / (b["lat"][1] - b["lat"][0])
    assert abs(shape(box) / shape(ext) - 1) < 0.03                               # same proportions as the area
    # the weather grid is that box exactly, and there is no other grid
    assert "far" not in w and w["step"] == wxm.GRID_STEP and len(w["frames"]) == 13
    assert [w["lon0"], w["lon0"] + (w["nx"] - 1) * w["step"]] == box["lon"]
    assert [w["lat0"] - (w["ny"] - 1) * w["step"], w["lat0"]] == box["lat"]
    # inside the operating area it is cell for cell what the area's own grid is (so what the engine reads)
    old = wxm.frames(wx, seed, ext, 0, 6)
    ox, oy = int((ext["lon"][0] - w["lon0"]) / w["step"]), int((w["lat0"] - ext["lat"][1]) / w["step"])
    for fi in (0, 6, 12):
        for r in (0, 17, old["ny"] - 1):
            a = old["frames"][fi][r * old["nx"]:(r + 1) * old["nx"]]
            b = w["frames"][fi][(r + oy) * w["nx"] + ox:(r + oy) * w["nx"] + ox + old["nx"]]
            assert a == b
    assert wx["key"][2] == tuple(ext["lon"]) and wx["key"][3] == tuple(ext["lat"])    # the systems are still laid out for the area
    # a scenario may set its own box; a replay carries the same box
    assert mapdata.map_frame({"extent": ext, "map_frame": {"lon": [100, 150], "lat": [0, 30]}}) == {"lon": [100, 150], "lat": [0, 30]}
    tm = (WEB / "tacmap.js").read_text()
    for must in ("function boxOf", "function fitK", "t.zoom = clamp(t.zoom, 1, 10)", "S.box", "function wxEdge"):
        assert must in tm, must
    for gone in ("wxScreen", "far_frames", "wxFarOf"):
        assert gone not in tm, gone
    assert not hasattr(wxm, "far_frames") and not hasattr(wxm, "MAP_PAD")


# ------------------------------------------------------------------ 3 · computed engagement risk
SAM = {"id": "S", "name": "battery", "lat": 10.0, "lon": 110.0, "range_km": 200, "pk": 0.75, "readiness": 0.8}


def test_engagement_risk_is_the_product_of_its_stated_factors():
    r = risk.engagement([SAM], (10.0, 110.0), 0.45)
    p = r["parts"][0]
    assert p["geometry"] == 1.0 and p["range_factor"] == 1.0
    assert r["p"] == pytest.approx(0.8 * 0.45 * 1.0 * 0.75 * 1.0, abs=1e-3)
    two = risk.engagement([SAM, dict(SAM, id="F", name="patrol", pk=0.6, readiness=0.9, event=True)], (10.0, 110.0), 0.45)
    a, b = (x["p"] for x in two["parts"])
    assert two["p"] == pytest.approx(1 - (1 - a) * (1 - b), abs=1e-3)           # independent shots
    assert "1 - product(1 - p)" in risk.explain_engagement(two)


def test_risk_falls_with_distance_altitude_and_rises_with_alert():
    over = risk.engagement([SAM], (10.0, 110.0), 0.45)["p"]
    edge = risk.engagement([SAM], risk.toward((10.0, 110.0), (10.0, 120.0), 190), 0.45)["p"]
    out = risk.engagement([SAM], risk.toward((10.0, 110.0), (10.0, 120.0), 260), 0.45)
    assert over > edge > 0 and out["p"] == 0 and not out["parts"]
    assert risk.engagement([SAM], (10.0, 110.0), 0.45, susceptibility=0.85)["p"] < over
    alerted = risk.engagement([SAM], (10.0, 110.0), 0.45, alerts=1)
    assert alerted["parts"][0]["readiness"] == pytest.approx(0.88) and alerted["p"] > over


def test_notices_give_percentages_never_multipliers():
    assert risk.pct_change(0.27, 0.45) == "from 27% to 45% (increased by 67%)"
    assert risk.pct_change(0.4, 0.2) == "from 40% to 20% (reduced by 50%)"
    assert risk.pct_change(0.0, 0.08) == "from 0% to 8%"
    seen = 0
    for seed in range(40):
        s = Session(_prepared(seed), seed=seed, client=None, persist=False)
        s.mark_briefed(True)
        for _ in range(8):
            if s.engine.phase != "COMPLETE":
                autoplay_turn(s)
        for r in s.log.records:
            txt = json.dumps(r.get("data", {}))
            if "INJECT" in r["kind"] or "MODIFIER" in r["kind"] or "EVENT" in r["kind"] or "White Cell" in txt:
                assert not re.search(r"[x×]\s?\d\.\d", txt), txt[:200]            # no 'x1.6'
                assert "{" not in "".join(re.findall(r'"text": "([^"]*)"', txt)), txt[:200]   # no unfilled placeholder
                seen += "increased by" in txt
        if seen > 6 and seed > 8:
            break
    assert seen > 6                                                             # threat events state their computed change


def test_engine_shows_its_working_for_every_air_option():
    e = Engine(_prepared(11), 11)
    e.begin_turn()
    air = [o for o in e.turn_options() if o["kind"] == "air" and o["status"] != "infeasible"]
    assert air
    for o in air:
        assert 0 <= o["engagement_risk"] <= 0.97 and isinstance(o.get("risk_why"), str) and o["risk_why"]
    risky = [o for o in air if o["engagement_risk"] > 0]
    assert risky and all("pk" in o["risk_why"] for o in risky)


# ------------------------------------------------------------------ 13 · several laser sites, geometry decides
def test_a_few_lasers_and_jammers_at_real_pla_installations():
    scn = _prepared(1)
    lasers = [x for x in scn["mainland_threats"] if x["kind"] == "asat_laser"]
    jammers = [x for x in scn["mainland_threats"] if x["kind"] == "asat_jammer"]
    assert 2 <= len(lasers) <= 4 and 2 <= len(jammers) <= 4
    names = " ".join(x["name"] for x in lasers + jammers)
    for place in ("Zhanjiang", "Wenchang", "Shantou", "Fiery Cross Reef", "Mischief Reef", "Woody Island"):
        assert place in names, place
    assert all(x.get("site") for x in lasers + jammers)                         # each says why that place
    site = dict(lasers[0], risk=0.25)
    tgt = (site["lat"] - 1.0, site["lon"] + 0.5)
    near = risk.dazzle([site], tgt, sub=tgt, alt_km=520)                        # satellite overhead, laser close to the line of sight
    far_axis = risk.dazzle([site], tgt, sub=(tgt[0], tgt[1] + 9.0), alt_km=520)  # same target, satellite well off to one side
    remote = risk.dazzle([site], (site["lat"] - 20.0, site["lon"] + 12.0), sub=(site["lat"] - 20.0, site["lon"] + 12.0), alt_km=520)
    assert near["p"] > far_axis["p"] >= 0 and remote["p"] == 0                  # below the laser's horizon: no chance
    assert near["p"] <= 0.25 and "horizon mask" in risk.explain_dazzle(near)
    # jamming falls away with distance from the scene, and sites combine
    j0 = dict(jammers[0])
    here = risk.jam([j0], (j0["lat"], j0["lon"]))
    away = risk.jam([j0], (j0["lat"] + 3.0, j0["lon"]))
    gone = risk.jam([j0], (j0["lat"] + 15.0, j0["lon"]))
    assert here["p"] == pytest.approx(j0["risk"], abs=1e-3) and here["p"] > away["p"] > 0 and gone["p"] == 0
    e = Engine(scn, 1)
    a = e.asat_threat("SAR", "A")
    assert a and len(a["parts"]) == 2 and "reach" in a["why"]                   # Fiery Cross and Mischief both bear on sector A
    assert Engine(load_scenario(), 1).asat_threat("SAR", "D")["id"] == "JAM-ZZ"  # the fixed vignette is unchanged


# ------------------------------------------------------------------ 6 · ten requirements, three and three
def test_ten_requirements_three_at_the_start_three_injected():
    pool = load_scenario()["pir_pool"]
    assert len(pool) == 10 and len({p["key"] for p in pool}) == 10
    starters, injected, firsts = set(), set(), set()
    for seed in range(60):
        scn = _prepared(seed)
        st = scn["meta"]["requirement_draw"]["starters"] if isinstance(scn["meta"].get("requirement_draw"), dict) else None
        e = Engine(scn, seed)
        assert [p["id"] for p in scn["pirs"]] == ["PIR-1", "PIR-2", "PIR-3"]
        assert len({p["sector"] for p in scn["pirs"]}) == 3                     # three different places to start with
        drawn = e.s["drawn_pirs"]
        assert len(drawn) == 3 and all(2 <= p["issued"] <= 4 for p in drawn)
        qs = [p["question"] for p in scn["pirs"]] + [p["question"] for p in drawn]
        assert len(set(qs)) == 6                                                # six different questions in every exercise
        by_q = {p["question"]: p["key"] for p in pool}
        keys = [by_q[q] for q in qs]
        assert not {"AMPHIB", "SORTIE"} <= set(keys)                            # two readings of one event never meet
        starters.update(keys[:3]); injected.update(keys[3:]); firsts.add(tuple(keys[:3]))
    assert starters == injected == {p["key"] for p in pool}                     # every requirement can open or arrive later
    assert len(firsts) > 20                                                     # and the opening set changes with the seed


def test_prepare_leaves_the_canonical_scenario_alone():
    base = load_scenario()
    before = json.dumps(base, sort_keys=True)
    prepare_exercise(base, 5)
    assert json.dumps(base, sort_keys=True) == before
    assert not base["meta"].get("prepared") and [p["id"] for p in base["pirs"]] == ["PIR-1", "PIR-2", "PIR-3"]


# ------------------------------------------------------------------ 15 · events beyond fighters and rain
def test_every_event_kind_can_occur_and_says_what_it_changes():
    pool = load_scenario()["event_pool"]
    assert len(pool) >= 15 and all(m.get("rule") for m in pool)
    seen = {}
    for seed in range(80):
        s = Session(_prepared(seed), seed=seed, client=None, persist=False)
        s.mark_briefed(True)
        for _ in range(8):
            if s.engine.phase != "COMPLETE":
                autoplay_turn(s)
        for t in range(1, 6):
            for m in s.engine.modifiers_for(t):
                assert m.get("effect") and "{" not in m["text"], m
                assert (m.get("source") == "red") == bool(next(x for x in pool if x["key"] == m["key"]).get("red_only")), m
                seen.setdefault(m["key"], m)
        if len(seen) == len(pool):
            break
    assert set(seen) == {m["key"] for m in pool}, sorted({m["key"] for m in pool} - set(seen))
    assert {m["kind"] for m in seen.values()} >= {"threat", "counter_recon", "space", "comms", "friction", "support"}


# ------------------------------------------------------------------ 11 · scoring against published standards
def test_scoring_framework_weights_and_citations():
    assert sum(c["weight"] for c in scoring.FRAMEWORK) == 100
    groups = {}
    for c in scoring.FRAMEWORK:
        groups[c["group"]] = groups.get(c["group"], 0) + c["weight"]
        assert c["standard"] and c["measures"]
    assert groups == {"Analytic tradecraft": 60, "Collection management": 40}
    cited = " ".join(c["standard"] for c in scoring.FRAMEWORK) + " ".join(map(str, scoring.REFERENCES))
    for doc in ("ICD 203", "JP 2-0"):
        assert doc in cited, doc


def test_final_assessment_groups_add_up_and_exports_one_page():
    s = _played(7)
    fa = scoring.final_assessment(s.engine)
    assert fa["groups"] and len(fa["components"]) == 9 and fa["indicators"]
    assert sum(g["points"] for g in fa["groups"]) == pytest.approx(fa["score"], abs=0.2)
    for g in fa["groups"]:
        assert sum(c["points"] for c in fa["components"] if c["group"] == g["name"]) == pytest.approx(g["points"], abs=0.11)
    assert all(0 <= c["points"] <= c["weight"] and c["detail"] for c in fa["components"])
    meta = {"operation": "Operation CORAL SENTRY", "analyst": "t", "session": s.id, "seed": 7, "agents": "scripted", "date": "04 Dec 2026"}
    pdf = report.one_page_pdf(fa, meta)
    assert pdf[:5] == b"%PDF-" and len(re.findall(rb"/Type\s*/Page[^s]", pdf)) == 1    # exactly one page
    html = report.one_page_html(fa, meta)
    assert f"{fa['score']:.0f}" in html and "ICD 203" in html and "CORAL SENTRY" in html and "<script" not in html


# ------------------------------------------------------------------ 5 · the Red Cell view
def test_red_view_shows_what_red_saw_decided_and_did():
    s = _played(7)
    turns = redview.red_turns(s.engine, s.log)
    assert turns and [t["turn"] for t in turns] == sorted(t["turn"] for t in turns)
    acted = [t for t in turns if t["actions"]]
    assert acted
    for t in turns:
        ids = {it["id"] for g in t["observations"] for it in g["items"]}
        assert t["n_observations"] == len(ids) and t["snapshot_hash"] and "Blue" in t["hidden_from_red"]
        for a in t["actions"]:
            assert a["provenance"] in ids and a["cited"] and a["label"]          # every action cites something Red really saw
        assert len(t["effects"]) == len(t["actions"])
        if not t["live"]:
            assert not t["trace"] and (redview.rules_trace(t) or not t["actions"])
    used = [it for t in acted for g in t["observations"] for it in g["items"] if it["used"]]
    assert used
    app = (ROOT / "app.py").read_text()
    assert "redview.red_turns" in app and "if instructor:" in app and "Red Cell" in app


# ------------------------------------------------------------------ 8 · first-turn guide
def test_tutorial_walks_the_first_turn_and_can_be_hidden():
    a = tutorial.current("PLANNING", False, False, "Requirements")
    b = tutorial.current("PLANNING", False, False, "1 · Plan")
    c = tutorial.current("PLANNING", True, False, "1 · Plan")
    d = tutorial.current("PLANNING", True, True, "2 · Blue & collection gate")
    assert [x["n"] for x in (a, b, c, d)] == sorted(x["n"] for x in (a, b, c, d)) and a["n"] == 1
    assert all(x["of"] == len(tutorial.STEPS) and x["do"] and x["then"] for x in (a, b, c, d))
    assert tutorial.current("COMPLETE", False, False, None) is None
    app = (ROOT / "app.py").read_text()
    assert "on_click=_hide_guide" in app and "Hide the guide" in app and "want_guide" in app
    assert "function drawTutorial" in (WEB / "tacmap.js").read_text()


# ------------------------------------------------------------------ 7 · a visitor's own API key
class _FakeClient:
    model, host, calls = "test-model", "api.example.test", 0


def test_own_key_switches_agents_live_and_is_never_stored(tmp_path, monkeypatch):
    from watchfloor import session as session_mod
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    s = Session(_prepared(3), seed=3, client=None, trainee="t", persist=True)
    assert not s.llm and s.red.policy == "rules"
    c = _FakeClient()
    c._key = "sk-secret-do-not-store"
    s.attach_client(c)
    assert s.llm and s.blue.session.client is c and s.red.session.client is c and s.white.session.client is c
    assert s.red.policy == "agent"
    cfg = s.log.find("AGENT_CONFIG")[-1]["data"]
    assert cfg["live"] is True and cfg["model"] == "test-model"
    s.save()
    for f in tmp_path.rglob("*"):
        if f.is_file():
            assert "sk-secret-do-not-store" not in f.read_text(errors="ignore"), f
    s.attach_client(None)
    assert not s.llm and s.red.policy == "rules" and s.blue.session.client is None
    app = (ROOT / "app.py").read_text()
    assert 'type="password"' in app and "Use my own API key" in app
    assert not re.search(r"sess\.meta\[[^\]]*\]\s*=\s*.*user_llm", app)          # the key never goes into the saved exercise


# ------------------------------------------------------------------ 1, 9, 10, 4 · small things that must stay true
def test_no_countdown_and_the_new_operation_name():
    scn = load_scenario()
    assert "decision_seconds" not in scn["meta"] and scn["meta"]["title"] == "Operation CORAL SENTRY"
    for f in list(ROOT.rglob("*.py")) + list(ROOT.rglob("*.js")) + list(ROOT.rglob("*.json")) + list(ROOT.parent.glob("*.md")):
        if "tle_" in f.name:
            continue
        assert "crimson shoal" not in f.read_text(errors="ignore").lower(), f
    assert not (WEB / "clock.js").exists() and "decision_clock" not in (ROOT / "app.py").read_text()


def test_red_order_of_battle_icons_exist_on_the_map_and_the_board():
    tm, pb = (WEB / "tacmap.js").read_text(), (WEB / "pirboard.js").read_text()
    for name in ("sam", "j20", "boats", "radar", "laser", "jammer", "dredger"):
        assert re.search(rf"ICON\.{name} = function", tm), name
    # warships and the submarine are scale side profiles, shared by the map and the board
    for key, length in (("ddg055", 180), ("ddg052d", 157), ("ffg054b", 147), ("lpd071", 210), ("ssn093", 110)):
        assert re.search(rf"{key}: \{{ L: {length}, ", tm), key
    ships = dict(re.findall(r"(\w+): '(\w+)'", re.search(r"CA\.shipIconKeys = \{([^}]*)\}", tm).group(1)))
    assert ships == {"cruiser": "ddg055", "warship": "ddg052d", "frigate": "ffg054b", "ship": "lpd071", "sub": "ssn093"}
    assert "function shipSvg" in pb and "CA.shipProfiles" in pb
    icons = {f["icon"] for p in load_scenario()["pir_pool"] for f in ([p["feature"]] if "feature" in p else p.get("features", []))}
    assert icons and all(i in ships or re.search(rf"\b{i}: ", pb) for i in icons), icons     # every requirement's icon is drawn on the board too


def test_sensor_capabilities_match_the_real_aircraft():
    e = Engine(_prepared(2), 2)
    a = {x["id"]: x for x in e.scn["airborne_assets"]}
    assert a["RQ4-1"]["sensor"] == "SAR" and "close_look" not in a["RQ4-1"] and "no camera" in a["RQ4-1"]["note"]
    assert a["MQ4C-1"]["sensor"] == "RADAR" and a["MQ4C-1"]["isar"]["features"] == ["ship", "warship"]
    assert a["MQ4C-1"]["close_look"]["res"] == "high" and "AN/ZPY-3" in a["MQ4C-1"]["note"]
    assert a["MQ9-1"]["sensor"] == "EO" and "MTS-B" in a["MQ9-1"]["note"]
    from watchfloor import assetdata
    cards = {c["id"]: json.dumps(c) for c in assetdata.CARDS}
    assert "inverse synthetic aperture" in cards["MQ4C"] and "MP-RTIP" in cards["RQ4"] and "MTS-B" in cards["MQ9"]


def test_an_aircraft_camera_needs_a_gap_in_the_cloud_but_gets_several_looks():
    """A satellite has one look; an aircraft on station has several, so cloud beats it only when it stays solid."""
    worse = same = 0
    for seed in range(25):
        e = Engine(_prepared(seed), seed)
        e.begin_turn()
        for sec in e.scn["sectors"]:
            one, orbit = e._cloud(1, sec), e._cloud_air(1, sec)
            h = e.turn_hours()
            looks = [wxm.cflos(e.cloud_fraction(sec, k), e.AIR_LOOK_ELEVATION) for k in e.AIR_LOOKS if k < h]
            assert orbit == pytest.approx(min(0.97, math.prod(1 - x for x in looks)), abs=0.006)
            worse += orbit > one + 0.05
            same += 1
        for o in e.turn_options():
            if o["kind"] == "air" and o["sensor"] == "EO" and o["status"] != "infeasible":
                assert o["cloud_risk"] == e._cloud_air(1, o["sector"])           # the Reaper is no longer immune to cloud
    assert worse < same * 0.1                                                    # several looks are almost never worse than one


def test_remembered_weather_lookups_equal_fresh_ones():
    """Point lookups are remembered per field (the outbrief replays many what-ifs); the answer must not change."""
    for seed in (4, 9):
        wx = wxm.systems(seed, 30, EXT)
        plain = {k: v for k, v in wx.items() if k != "key"}
        for la, lo in ((12.0, 121.5), (18.2, 109.7), (9.5, 112.9)):
            for t0 in (0, 6, 12, 18):
                assert wxm.severe(wx, seed, la, lo, t0, t0 + 6) == wxm.severe(plain, seed, la, lo, t0, t0 + 6)
                assert wxm.cloud_fraction(wx, seed, la, lo, t0) == pytest.approx(wxm.cloud_fraction(plain, seed, la, lo, t0), abs=1e-12)
    assert wxm.systems(4, 30, EXT)["key"] != wxm.systems(5, 30, EXT)["key"]


def test_hide_the_guide_button_hides_it_and_it_stays_hidden(tmp_path, monkeypatch):
    from streamlit.testing.v1 import AppTest
    from watchfloor import session as session_mod
    monkeypatch.setattr(session_mod, "SESSIONS_DIR", tmp_path)
    s = Session(_prepared(7), seed=7, client=None, trainee="t", persist=True)
    s.meta["tutorial"] = True
    s.mark_briefed(True)
    s.begin_turn(); s.coverage(); s.save()
    at = AppTest.from_file(str(ROOT / "app.py"), default_timeout=120)
    at.query_params["s"] = s.id
    at.run()
    assert not at.exception and "FIRST-TURN GUIDE" in " ".join(m.value for m in at.markdown)
    next(b for b in at.button if b.key == "guide_off").click().run()
    assert not at.exception and "FIRST-TURN GUIDE" not in " ".join(m.value for m in at.markdown)
    assert at.session_state["sess"].meta["tutorial"] is False
    at.run()                                                              # and it does not come back on the next run
    assert "FIRST-TURN GUIDE" not in " ".join(m.value for m in at.markdown)
    at.toggle(key="guide_toggle").set_value(True).run()                   # the sidebar switch brings it back
    assert "FIRST-TURN GUIDE" in " ".join(m.value for m in at.markdown)


# ================================================================== round 3
def test_five_weather_patterns_from_fair_to_typhoon_assigned_by_seed():
    assert list(wxm.PATTERNS) == ["fair", "showers", "front", "monsoon", "typhoon"]
    assert sum(p["weight"] for p in wxm.PATTERNS.values()) == pytest.approx(1.0)
    drawn = [wxm.pattern_for(s) for s in range(300)]
    assert set(drawn) == set(wxm.PATTERNS) and all(drawn.count(k) > 15 for k in wxm.PATTERNS)
    assert wxm.pattern_for(11) == wxm.pattern_for(11)                           # the seed fixes it
    lons, lats = np.meshgrid(np.arange(107, 128, 0.5), np.arange(24.5, 5, -0.5))
    mean = {}
    for k in wxm.PATTERNS:
        vals = []
        for seed in range(6):
            wx = wxm.systems(seed, 30, EXT, pattern=k)
            assert wx["pattern"] == k and wx["pattern_name"] == wxm.PATTERNS[k]["name"]
            d = np.stack([wxm.density(wx, seed, lats, lons, t) for t in (0, 12, 24)])
            x = np.clip((d - 0.12) / 0.68, 0, 1)
            vals.append(float((x * x * (3 - 2 * x)).mean()))
        mean[k] = sum(vals) / len(vals)
    assert mean["fair"] < 0.15 < mean["showers"] < mean["monsoon"] and mean["monsoon"] > 0.35   # clear skies to heavy cloud
    e = Engine(_prepared(11), 11)
    e.begin_turn()
    b = e.metoc_brief(1)
    assert b["pattern"] in wxm.PATTERNS and wxm.PATTERNS[b["pattern"]]["text"].split(":")[0] in b["text"]


def test_clouds_are_carried_by_the_wind_not_dissolved_in_place():
    """The same cloud, six hours on, is found downwind by the distance the wind covers."""
    for seed in (2, 6, 14):
        wx = wxm.systems(seed, 30, EXT, pattern="showers")
        wx["systems"] = []                                                        # the background deck alone
        f = wx["flow"]
        assert 25 <= f["speed_kmh"] <= 50
        lons, lats = np.meshgrid(np.arange(110, 126, 0.25), np.arange(22, 8, -0.25))
        d0 = wxm.density(wx, seed, lats, lons, 0.0)
        moved = wxm.density(wx, seed, lats + f["v"] * 6, lons + f["u"] * 6, 6.0)    # look six hours downwind, six hours later
        still = wxm.density(wx, seed, lats, lons, 6.0)                              # look in the same place
        assert np.corrcoef(d0.ravel(), moved.ravel())[0, 1] > 0.8
        assert np.corrcoef(d0.ravel(), still.ravel())[0, 1] < np.corrcoef(d0.ravel(), moved.ravel())[0, 1] - 0.2


def test_red_commander_reasons_from_doctrine():
    from watchfloor import doctrine
    assert {"system_destruction", "information_dominance", "counter_reconnaissance", "conceal_deceive", "war_control",
            "active_defence"} <= set(doctrine.PRINCIPLES)
    assert all(p["text"] and 0 <= p["source"] < len(doctrine.SOURCES) for p in doctrine.PRINCIPLES.values())
    assert [doctrine.stage(t)["key"] for t in (1, 2, 3, 4)] == ["shape", "blind", "deny", "deny"]
    s = _played(7)
    seen, lines = set(), set()
    for r in s.log.find("RED_SNAPSHOT"):
        snap = r["data"]["snapshot"]
        assert snap["doctrine"] and {"UAS_RECON", "FIGHTER_CAP", "SAM_REDEPLOY", "SURFACE_PICKET"} <= set(snap["menu"])
        kinds = {o["kind"] for o in snap["observations"]}
        assert {"own_activity", "known_airfield"} <= kinds
        assert not any(k in json.dumps(snap) for k in ("approved_plan", "draft_plan", "evidence", "PIR-"))   # nothing of Blue's
        picks = doctrine.decide(snap)
        assert len(picks) <= snap["budget"] and len({p["target"] for p in picks}) == len(picks)
        for p in picks:
            assert s.engine.validate_red_action(p, snap) is None, p            # the commander never asks for what the firewall forbids
            assert p["principle"] in doctrine.PRINCIPLES and p["rationale"]
            seen.add(p["type"]); lines.add(p["line"])
        est = doctrine.estimate(snap)
        assert est["stage"] == doctrine.stage(snap["turn"])["key"] and est["main_effort"]
        assert "OBJECTIVE" in doctrine.brief(snap) and est["stage_name"] in doctrine.brief(snap)
    assert lines == set(doctrine.LINES) and len(seen) >= 4
    # stage one is reversible measures only: no closure of airspace, no satellite taken off line
    first = next(r for r in s.log.find("RED_ACTIONS") if r["turn"] == 1)["data"]["accepted"]
    assert first and not {a["type"] for a in first} & {"AIRBORNE_DENIAL", "SAT_INTERRUPTION"}
    assert all(a.get("principle") in doctrine.PRINCIPLES for a in first)


def test_red_forward_moves_arrive_a_turn_later_and_are_announced():
    seen = {}
    for seed in range(40):
        s = _played(seed)
        orders = s.engine.s.get("red_orders", [])
        for o in orders:
            act = next(a for r in s.log.find("RED_ACTIONS") for a in r["data"]["accepted"]
                       if a["type"] == o["type"] and a["target"] == o["target"] and a["turn"] == o["turn"] - 1)
            mods = [m for m in s.engine.modifiers_for(o["turn"]) if m.get("source") == "red"]
            assert act and any((m.get("sector") or m.get("base")) == o["target"] for m in mods), (seed, o)
            seen.setdefault(o["type"], (s, o))
        if {"FIGHTER_CAP", "UAS_RECON"} <= set(seen):
            break
    assert {"FIGHTER_CAP", "UAS_RECON"} <= set(seen), set(seen)
    s, o = seen["FIGHTER_CAP"]
    m = next(m for m in s.engine.modifiers_for(o["turn"]) if m.get("source") == "red" and m.get("sector") == o["target"])
    assert m["system"] and m["risk_after"] > m["risk_before"] and "increased by" in m["text"]   # a real system in the calculation
    s, o = seen["UAS_RECON"]
    e = s.engine
    assert e.s["base_recon"][o["target"]] == o["turn"]
    snap = next(r["data"]["snapshot"] for r in s.log.find("RED_SNAPSHOT") if r["turn"] == o["turn"])
    rec = [x for x in snap["observations"] if x["kind"] == "base_recon" and x["base"] == o["target"]]
    assert rec and isinstance(rec[0]["ready"], list) and isinstance(rec[0]["reach"], list)     # Red now sees the flight line
    checked = 0
    for a in [x for x in e.scn["airborne_assets"] if e.base_of(x["id"]) == o["target"]]:
        for sec in [sid for sid, v in e.scn["sectors"].items() if v["red_a2ad"] and sid in e.reach(a)]:
            d = e.air_risk_detail(a, sec, o["turn"])
            plain = dict(e.s["base_recon"]); e.s["base_recon"] = {}
            d0 = e.air_risk_detail(a, sec, o["turn"])
            e.s["base_recon"] = plain
            assert d["warned"] and not d0["warned"] and d["p"] >= d0["p"]
            if d0["p"] > 0:                                                        # inside an envelope: the warning costs something
                assert d["p"] > d0["p"] and "forewarned" in d["why"]
                assert d["parts"][0]["readiness"] == pytest.approx(d0["parts"][0]["readiness"] + risk.ALERT_STEP, abs=0.011)
                checked += 1
    other = next(x for x in e.scn["airborne_assets"] if e.base_of(x["id"]) != o["target"])
    assert not e.air_risk_detail(other, "A", o["turn"])["warned"] or e.s["base_recon"].get(e.base_of(other["id"])) == o["turn"]


def test_heavy_load_gives_eight_requirements():
    for seed in (0, 5):
        scn = prepare_exercise(load_scenario(), seed, load="heavy")
        assert scn["meta"]["load"] == "heavy" and len(scn["pirs"]) == 4 and len({p["sector"] for p in scn["pirs"]}) == 4
        e = Engine(scn, seed)
        assert len(e.s["drawn_pirs"]) == 4
        assert len({p["question"] for p in scn["pirs"]} | {p["question"] for p in e.s["drawn_pirs"]}) == 8
    assert _prepared(0)["meta"]["load"] == "standard" and len(_prepared(0)["pirs"]) == 3


def test_map_shows_comms_as_a_panel_on_a_plain_outline_map():
    tm = (WEB / "tacmap.js").read_text()
    assert "function drawCommsPanel" in tm and "layers: { footprints: true, comms: false, weather: true }" in tm
    assert "REPORTING PATH" in tm and "!layerOn('comms')) return [];" in tm                     # no inset map unless routes are shown
    # the land is a plain outline again: no relief picture is loaded, so colour is kept for what matters
    assert not (WEB / "relief.js").exists() and "relief" not in tm.lower() and "relief" not in (WEB / "index.html").read_text()
    assert "ctx.fillStyle = C.land; ctx.fill(); ctx.strokeStyle = C.landEdge" in tm
    app = (ROOT / "app.py").read_text()
    assert "def triage_line" in app and "GLOSSARY" in app and "exercise_load" in app


# ================================================================== round 4: the report
def test_report_is_written_as_an_imagery_interpretation_report():
    from watchfloor import reportfmt
    s = Session(_prepared(7), seed=7, client=None, trainee="t", persist=False)
    s.mark_briefed(True)
    s.begin_turn(); s.coverage()
    e = s.engine
    items = []
    for o in e.turn_options():                                   # task one of everything the engine accepts
        cand = items + [{"option_id": o["option_id"], "pir": o["pir"]}]
        if o["status"] != "infeasible" and not e.validate_plan(cand)[1]:
            items = cand
    s.approve("own", "test plan", items=items)
    s.red_move(); s.adjudicate()
    p = next(q for q in e.open_pirs() if e.blue_evidence(q["id"]))
    ev = e.blue_evidence(p["id"])
    draft = {"pir": p["id"], "decision": "QUALIFY", "confidence": "medium", "channel": "PRIMARY", "assessment": "CONSISTENT",
             "cited_evidence": [ev[0]["id"]], "gaps": "single source", "rationale": "One radar look; type not established."}
    msg = reportfmt.compose(e, p, draft, ev, version=1)
    lines = msg.splitlines()
    assert lines[0].startswith("UNCLASSIFIED") and lines[1] in ("IMMEDIATE", "PRIORITY", "ROUTINE")
    assert any(l.startswith("SUBJ: INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE) 001 // " + p["id"]) for l in lines)
    assert f"REF: {p['id']}. {p['question']}" in msg and "LTIOV" in msg and "VIA: PRIMARY" in msg
    for para in ("1. SUMMARY. PROBABLE.", "2. IMAGERY AND SOURCES.", "3. OBSERVATION", "4. ANALYST COMMENT", "5. LIMITATIONS AND GAPS. single source", "6. STATUS. Initial report"):
        assert para in msg, para
    assert ev[0]["finding"] in msg and ev[0]["id"] in msg and "moderate confidence" in msg     # the simulation's finding, the analyst's certainty
    assert msg.index("3. OBSERVATION") < msg.index(ev[0]["finding"]) < msg.index("4. ANALYST COMMENT") < msg.index("One radar look")
    # an update supplements the first report; a withheld requirement sends nothing; an escalation asks for time
    assert "SUPPLEMENTAL INTERPRETATION REPORT 002" in reportfmt.compose(e, p, draft, ev, version=2)
    assert "Supplements and supersedes report 001" in reportfmt.compose(e, p, draft, ev, version=2)
    assert reportfmt.compose(e, p, dict(draft, decision="WITHHOLD"), ev).splitlines()[1] == "NO REPORT SENT"
    assert "REQUEST TO EXTEND LTIOV" in reportfmt.compose(e, p, dict(draft, decision="ESCALATE"), ev)
    # the terms of certainty map onto the confidence the engine scores
    assert [reportfmt.CERTAINTY[c]["term"] for c in ("low", "medium", "high")] == ["POSSIBLE", "PROBABLE", "CONFIRMED"]
    assert reportfmt.CERTAINTY["medium"]["icd"] == "moderate confidence"
    assert reportfmt.coords(15.15, 117.76) == "1509N 11746E" and reportfmt.coords(-9.999, -0.5) == "1000S 00030W"
    # limits are offered from the sources themselves, never pre-selected
    opts = reportfmt.limitation_options(e, p, ev, [ev[0]["id"]])
    assert any("single source" in o for o in opts) and all(isinstance(o, str) for o in opts)
    for lim in ev[0].get("limitations", []):
        assert any(lim in o for o in opts)
    # the filed message is kept with the report
    rec = s.product(p["id"], "QUALIFY", draft["rationale"], confidence="medium", channel="PRIMARY",
                    cited_evidence=draft["cited_evidence"], gaps=draft["gaps"], assessment="CONSISTENT", text=msg)
    assert e.s["products"][p["id"]]["text"] == msg and rec["decision"] == "QUALIFY"
    app = (ROOT / "app.py").read_text()
    assert "reportfmt.compose" in app and "text=msg" in app and "Report as filed" in app
    for key in ('k + "_dec"', 'k + "_assess"', 'k + "_conf"', 'k + "_cite"', 'k + "_gaps"', 'k + "_rat"', 'k + "_lim"'):
        assert key in app, key


def test_page_moves_without_jumping():
    """2.2.1: what keeps the page still when a button is pressed (see uikit.MOTION_CSS and the helper beside it)."""
    from watchfloor import uikit
    css, js = uikit.MOTION_CSS, uikit.helper_html()
    # the helper box takes no room; empty notice slots take none; a rebuilt view fades in at full width
    assert ".st-key-wf_helper" in css and "position:fixed" in css and 'st-key-wfs_' in css
    assert 'iframe[height="0"]{opacity:0' in css and "width:100%!important" in css
    # nothing dims on a quick run; a step that is being replaced hides its leftovers; motion can be switched off
    assert '[data-stale="true"]{animation:wf-wait' in css and "1.2s" in css and "body.wf-swap" in css
    assert "prefers-reduced-motion" in css
    # the helper is constant (so it is loaded once), remembers view heights and scrolls on a new token only
    assert js == uikit.helper_html() and "MutationObserver" in js and "minHeight" in js and "wf-scroll-" in js
    assert uikit.scroll_marker("ab12") == '<span class="wf-cmd wf-scroll-ab12"></span>'
    assert uikit.scroll_marker('x"><script>') == '<span class="wf-cmd wf-scroll-xscript"></span>'      # never markup
    a, b = uikit.screen_css("landing", 760), uikit.screen_css("play")
    assert "wf-scr-landing" in a and "max-width:760px" in a and "wf-scr-play" in b and "max-width" not in b
    app = (ROOT / "app.py").read_text()
    # no placeholder in the helper box (it would replay the screen fade on every run); no one-off script frames
    assert "st.empty()" not in app.split("_BOX = st.container")[1].split("def screen")[0]
    assert app.count("ui.run_script(") == 2                             # the helper and the sign-in cookie, both constant
    # buttons that only change step do it before the page is drawn, not with a second run
    for label in ('"Start planning collection"', '"Go to reports"', '"Watch the replay"', '"Replay the briefing"'):
        i = app.index("button(" + label) if "button(" + label in app else app.index(label)
        assert "on_click=" in app[i:i + 260], label
    assert "_view_value(f\"opsmap_{_slot}_{e.turn}_{e.phase}\")" in app and "frame_slot(" in app


def test_option_index_can_be_shared_between_plan_checks():
    """The map checks one candidate plan per option; with the index handed in, the answers must not change."""
    from watchfloor import scenario
    from watchfloor.session import Session
    s = Session(scenario.prepare_exercise(scenario.load_scenario(), 11), seed=11, client=None, persist=False)
    s.begin_turn()
    e = s.engine
    idx = e.option_index()
    opts = e.turn_options()
    picked = []
    for o in opts:
        cand = picked + [{"option_id": o["option_id"], "pir": o["pir"]}]
        assert e.validate_plan(cand) == e.validate_plan(cand, idx)
        if o["status"] != "infeasible" and not e.validate_plan(cand, idx)[1] and len(picked) < 3:
            picked = cand
    assert picked and e.validate_plan(picked + picked[:1], idx)[1]        # a repeat is still refused


def test_white_cell_wording_uses_terms_of_art():
    """2.2.4: the White Cell's descriptions use the terms an imagery analyst and a watch officer use."""
    e = Engine(_prepared(4), 4)                                   # seed 4 draws the typhoon pattern
    info = e.begin_turn()
    b = e.metoc_brief(1)
    # winds are given as the bearing they blow from, in knots; times as date-time groups; the figure is CFLOS at nadir
    assert b["at"] == ["D1 0030Z", "D1 0300Z", "D1 0530Z"] and e.dtg(27.5) == "D2 0330Z"
    f = b["flow"]
    assert f"{wxm.wind_from(f):03d}° at {wxm.knots(f['speed_kmh'])} kt" in b["lead"]
    assert (wxm.wind_from({"u": 1, "v": 0}), wxm.wind_from({"u": -1, "v": -1}), wxm.knots(37)) == (270, 50, 20)
    assert "Probability of cloud-free line of sight (CFLOS) at nadir (90° elevation), D1 0030Z / D1 0300Z / D1 0530Z" in b["text"]
    assert "tracking" in b["lead"] and "NM) of the centre" in b["lead"] and b["text"].startswith(b["lead"])
    for old in ("straight down", "Chance of", "look angle", "Wind at cloud level", "no aircraft"):
        assert old not in b["text"], old
    inj = next(i for i in info["injects"] if i.get("source") == "white_cell_metoc")
    assert inj["lead"] == b["lead"] and inj["metoc_at"] == b["at"] and inj["metoc"] == b["rows"]
    # the same figures as before the rewording: CFLOS at nadir from the cloud fraction at each time
    r = b["rows"][0]
    assert r["clear"] == [round(wxm.cflos(e.cloud_fraction(r["sector"], x)) * 100) for x in (0.5, 3.0, 5.5)]
    scn = load_scenario()
    pool = {x["key"]: x for x in scn["event_pool"]}
    assert "combat air patrol (CAP)" in pool["CAP"]["text"] and "surface-to-air missile (SAM)" in pool["SAM_MOVE"]["text"]
    assert "LTIOV" in pool["DEADLINE"]["text"] and "tipper" in pool["PARTNER"]["text"] and "(HALE)" in pool["UAS_RECON"]["text"]
    assert all("LTIOV: turn {deadline}." in p["inject"] for p in scn["pir_pool"])
    text = json.dumps(scn["event_pool"]) + json.dumps(scn["effect_narratives"]) + json.dumps(scn["injects"])
    for old in ("clouded out", "optical sensor", "tip-off", "gone quiet", "is thickening cloud"):
        assert old not in text, old
    from watchfloor import agents
    assert "plain language" not in agents.WHITE_SYSTEM and "precise military terminology" in agents.WHITE_SYSTEM
    app = (ROOT / "app.py").read_text()
    for term in ('("Nadir / elevation angle"', '("EMCON"', '("CCD"', '("Tipper"', "Probability of cloud-free line of sight (CFLOS) at nadir"):
        assert term in app, term
