"""The bundled globe animation must keep its provenance and export precision."""
import json

from scripts import verify_display_orbits as check


def test_offline_display_replay(monkeypatch, capsys):
    build = check.continuous.build_world
    replay = build()
    monkeypatch.setattr(check.continuous, "build_world", lambda: replay)
    assert check.main() == 0
    summary = json.loads(capsys.readouterr().out)
    assert summary["tracks"] == 8
    assert summary["samples"] == 8 * 1441
    assert summary["errors"] == 0
    assert summary["max_angle_error_deg"] < 5.01e-7
    assert summary["max_height_error_m"] < .0501
    # the same holds for a seed that draws another day, and for the first day itself
    days = set()
    for seed in (1, 2, 3, 5, 8):
        other = build(seed=seed)
        days.add(other["epoch"])
        monkeypatch.setattr(check.continuous, "build_world", lambda other=other: other)
        assert check.main() == 0, seed
        assert json.loads(capsys.readouterr().out)["errors"] == 0
    assert len(days) >= 3
    monkeypatch.setattr(check.continuous, "build_world", lambda: replay)

    # A single corrupt interior frame must fail even with intact endpoints.
    track = replay["satellites"][-1]
    track["route"][711]["alt"] += .001
    assert check.main() == 1
    assert json.loads(capsys.readouterr().out)["errors"] == 1

    track["provenance"]["fingerprint"] = "incorrect"
    assert check.main() == 1
    assert json.loads(capsys.readouterr().out) == {"errors": 1}
