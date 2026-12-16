"""An aircraft's crew searching for a subject under way: the figures the search goes by, and the crew's contact
reports in the analyst's estimate.

The flying is the watch's own and is held by frontend/tests/crew.test.js. What lives here is the source of the
figures (tracks.CREW, compiled into every exercise) and of the estimate's arithmetic with contact reports in it,
which the browser repeats and a stored reference holds to this (frontend/tests/tracks.test.js).
"""
import ast
import copy
import json
from pathlib import Path

import pytest

from watchfloor import continuous, sentry, tracks

ROOT = Path(__file__).resolve().parent.parent
FIXTURES = ROOT / "frontend" / "tests" / "fixtures"
MOTION = {"top_kn": 30, "accuracy": dict(tracks.ACCURACY), "company": 2}
REPORTS = [{"id": "LR1", "received": 0, "t": -3600, "lat": 21.0, "lon": 121.5, "course": 215, "kn": 16},
           {"id": "LR2", "received": 20_000, "t": 16_000, "lat": 20.2, "lon": 120.9, "course": 210, "kn": 15}]


def contact(n, at, lat, lon, **more):
    return {"id": f"CR-{n:03d}", "pir": "PIR-1", "asset": "MQ9-1", "t": at, "at": at, "lat": lat, "lon": lon, **more}


def fix(n, shot, at, marked, lat, lon):
    return {"id": f"FIX-{n}", "pir": "PIR-1", "shot": shot, "t": marked, "at": at, "lat": lat, "lon": lon}


def test_the_crews_figures_are_compiled_into_every_exercise():
    world = sentry.build_scenario(42)
    assert json.loads(json.dumps(world["meta"]["crew"])) == json.loads(json.dumps(tracks.CREW))
    crew = tracks.CREW
    # nothing in a search waits a set time: the look about the datum is an orbit of the station, a turret's examination
    # a pass abeam (part of an orbit round the candidate), a radar's the time its track takes to give course and speed
    assert "settle" not in crew and set(crew["examine"]) == {"pass_orbits", "track"}
    assert crew["look_orbits"] == 1.0 and 0 < crew["examine"]["pass_orbits"] <= 1 and crew["examine_km"] > 5
    assert 60 <= crew["contact_every"] <= 600 and crew["contact_km"] <= tracks.FIX_KM
    # every sensor a crew can search with has a rule for what its sweep shows and for what its examination tells
    kinds = {"turret", "maritimeRadar", "standoffRadar", "radar", "tacticalRadar"}
    assert set(crew["detect"]) == set(crew["company"]) == kinds and set(crew["examine"]["track"]) == kinds - {"turret"}
    # a radar's track: an imaging radar places a hull to some tens of metres at any range; a scanning radar by its beam
    for kind, track in crew["examine"]["track"].items():
        assert 10 <= track["fix_m"] <= 100 and 1 <= track["revisit_s"] <= 20 and 0 <= track["azimuth_deg"] < 1, kind
    assert [k for k, v in crew["examine"]["track"].items() if v["azimuth_deg"]] == ["maritimeRadar"]
    for kind in kinds:
        # a sweep shows more than an examination accepts: what is worth a look is not yet a contact
        assert crew["detect"][kind]["km"] > crew["company"][kind]["km"], kind
    # a camera tells a formation keeping station most finely, the maritime radar next, an imaging radar least
    company = crew["company"]
    assert company["turret"]["km"] < company["maritimeRadar"]["km"] < company["tacticalRadar"]["km"] == company["standoffRadar"]["km"] == company["radar"]["km"]
    assert company["turret"]["kn"] < company["maritimeRadar"]["kn"] < company["tacticalRadar"]["kn"]
    # only a sensor that tracks what it sees can ask for like movement before it examines
    assert {k for k, v in crew["detect"].items() if "deg" in v} == {"maritimeRadar"}
    assert 0 < crew["camera"]["blind"] < 1 and 0 < crew["camera"]["night"] < 1
    assert crew["release_km"] > 3 * tracks.ACCURACY["km"], "a true contact is never released by an honest report of it"
    assert crew["disagree_km"] > tracks.FIX_TRUE_KM


def test_the_report_speaks_of_the_same_number_in_company_whatever_is_there():
    assert {k: v["company"] for k, v in tracks.MOTION.items()} == {"COMBATANTS": 2, "SAG": 4}
    seen = set()
    for seed in range(1, 25):
        for pir in sentry.build_scenario(seed)["pirs"]:
            if pir["moving"]:
                assert pir["motion"]["company"] == tracks.MOTION[pir["key"]]["company"]
                seen.add((pir["key"], pir["variant"]))
    assert len({variant for _, variant in seen}) == 3, "true, benign and different all carry the one number"


def test_a_contact_report_is_a_datum_beside_the_reports_and_the_fixes():
    contacts = [contact(1, 7200, 20.60, 121.20), contact(2, 7500, 20.59, 121.19), contact(3, 9000, 20.52, 121.14)]
    before = tracks.estimate(REPORTS, [], MOTION, 7000, contacts=contacts)
    assert before["datum"]["kind"] == "report" and before["by"] == "report"
    at = tracks.estimate(REPORTS, [], MOTION, 7200, contacts=contacts)
    assert at["datum"] == {"kind": "contact", "id": "CR-001", "at": 7200, "lat": 20.60, "lon": 121.20}
    assert at["radius_km"] == pytest.approx(tracks.CREW["contact_km"]) and at["by"] == "report"
    # two contact reports twenty minutes apart or more give the course and speed made good, as two fixes do
    assert tracks.estimate(REPORTS, [], MOTION, 7600, contacts=contacts)["by"] == "report"
    later = tracks.estimate(REPORTS, [], MOTION, 9100, contacts=contacts)
    assert later["datum"]["id"] == "CR-003" and later["by"] == "contacts"
    made = tracks.made_good(contacts[1], contacts[2])            # the newest, and the latest before it that is twenty minutes older
    assert later["course"] == pytest.approx(made["course"]) and later["kn"] == pytest.approx(made["kn"])
    # what was known at an earlier moment does not include a report sent since
    assert tracks.estimate(REPORTS, [], MOTION, 9100, 7300, contacts)["datum"]["id"] == "CR-001"
    # a newer locating report supersedes an old contact report, as it does an old fix
    assert tracks.estimate(REPORTS, [], MOTION, 21_000, contacts=contacts)["datum"]["id"] == "LR2"
    # and with none, the estimate is what it always was
    for t in (0, 5000, 9100, 21_000):
        assert tracks.estimate(REPORTS, [], MOTION, t, contacts=[]) == tracks.estimate(REPORTS, [], MOTION, t)


def test_a_fix_of_the_analysts_stands_before_a_contact_report_of_the_same_time_and_a_void_report_is_gone():
    contacts = [contact(1, 7200, 20.60, 121.20), contact(2, 7500, 20.59, 121.19)]
    same = [fix(1, "IMG-1", 7500, 7560, 20.58, 121.18)]
    assert tracks.estimate(REPORTS, same, MOTION, 7600, contacts=contacts)["datum"]["id"] == "FIX-1"
    older = [fix(1, "IMG-1", 7300, 7360, 20.58, 121.18)]
    assert tracks.estimate(REPORTS, older, MOTION, 7600, contacts=contacts)["datum"]["id"] == "CR-002"
    pair = tracks.estimate(REPORTS, [fix(1, "IMG-1", 5000, 5100, 20.70, 121.27)], MOTION, 7600, contacts=contacts)
    assert pair["by"] == "fixes", "made good between a fix and a contact report: one of them is the analyst's"
    # a crew that gives its contact up withdraws every report of it from that moment, and not before
    void = [dict(c, void=8000) for c in contacts]
    assert [c["id"] for c in tracks.contacts_at(void, 7999)] == ["CR-001", "CR-002"] and tracks.contacts_at(void, 8000) == []
    assert tracks.estimate(REPORTS, [], MOTION, 7900, contacts=void)["datum"]["kind"] == "contact"
    assert tracks.estimate(REPORTS, [], MOTION, 8100, contacts=void)["datum"]["kind"] == "report"
    assert tracks.estimate(REPORTS, [], MOTION, 8100, 7900, void)["datum"]["kind"] == "contact", "as it was known then"
    assert tracks.contacts_at([contact(2, 7500, 0, 0), contact(1, 7200, 0, 0)], 9000)[0]["id"] == "CR-001"


def test_the_stored_reference_holds_estimates_with_contact_reports():
    reference = json.loads((FIXTURES / "tracks-reference.json").read_text())
    assert reference["constants"]["CREW"] == json.loads(json.dumps(tracks.CREW))
    kinds = set()
    for case in reference["cases"]:
        assert len(case["contacts"]) >= 10 and any(c.get("void") for c in case["contacts"])
        for e in case["crewed"]:
            mine = tracks.estimate(case["reports"], case["fixes"], case["motion"], e["t"], e["as_of"], case["contacts"])
            assert mine["datum"]["id"] == e["datum"] and mine["by"] == e["by"]
            assert mine["lat"] == pytest.approx(e["lat"], abs=1e-12) and mine["radius_km"] == pytest.approx(e["radius_km"], abs=1e-12)
            kinds.add((e["kind"], e["by"]))
    assert {k for k, _ in kinds} == {"report", "fix", "contact"} and {b for _, b in kinds} == {"report", "fixes", "contacts"}


def test_the_estimate_with_contacts_uses_no_float_sum():
    tree = ast.parse(Path(tracks.__file__).read_text())
    funcs = {f.name: f for f in ast.walk(tree) if isinstance(f, ast.FunctionDef)}
    for name in ("estimate", "contacts_at", "fix_pair", "made_good", "dead_reckon"):
        assert not [n for n in ast.walk(funcs[name]) if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "sum"], name


def test_a_watch_stored_before_crews_searched_is_refused(tmp_path):
    from watchfloor import continuous_server as server
    assert continuous.VERSION == "sentry-8"
    world = server.new_watch(json.loads((FIXTURES / "world-42.json").read_text()))
    assert world["meta"]["crew"]["contact_every"] == tracks.CREW["contact_every"]
    old = copy.deepcopy(world)
    old["meta"].update(version="sentry-6")
    del old["meta"]["crew"]
    server.save_world(old, tmp_path / "old.json")
    with pytest.raises(ValueError, match="earlier edition"):
        server.load_world(tmp_path / "old.json")
