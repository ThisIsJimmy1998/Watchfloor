"""The same review cases drive the standalone watch, offline probe and frame tests."""
import json
from math import hypot
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def looks():
    """Parse the literal rows in the native review, keeping a single cue list."""
    source = (ROOT / 'Source/Watchfloor/Review.cpp').read_text()
    table = source.split('constexpr FReviewLook VariantLooks[]={', 1)[1].split('};', 1)[0]
    keys = 'step seed t asset pir key variant kind index phase x z width'.split()
    result = []
    for line in table.strip().splitlines():
        row = json.loads('[' + line.strip().removeprefix('{').removesuffix('},') + ']')
        assert len(row) == len(keys), line
        result.append(dict(zip(keys, row)))
    assert [v['step'] for v in result] == list(range(54, 98))
    variants = {(v['key'], v['variant']) for v in result}
    assert len(variants) == 30 and len({k for k, _ in variants}) == 10
    assert {a for _, a in variants} == {'true', 'benign', 'different'}
    return result


def verify_views(records):
    """Check actual projections from either the cooked rules or native metadata."""
    subjects = {}
    assert len(records) == 44
    for cue, rec in zip(looks(), records):
        step = cue['step']
        for key in ('step', 'seed', 't', 'asset', 'pir', 'key', 'variant'):
            assert rec[key] == cue[key], (step, key, rec[key], cue[key])
        subject = subjects[step] = rec['object']
        assert subject['kind'] == cue['kind'], (step, subject)
        if cue['phase']:
            assert subject['phase'] == cue['phase'], (step, subject)
        assert rec['mode'] in ('EO', 'SAR'), (step, rec['mode'])
        assert 0 < rec['width'] < 2 * cue['width'], (step, rec['width'])
        distance = hypot(subject['x'] - rec['panX'], subject['z'] - rec['panZ'])
        assert distance < .23 * rec['width'], (step, distance, rec['width'])
    # Flight phase alone cannot distinguish rotation, wheel retraction and approach.
    assert subjects[70]['pitch'] > 0 and subjects[70]['alt'] == 0
    assert subjects[71]['gear'] == 1 and .1 < subjects[72]['gear'] < .9
    assert subjects[73]['gear'] == 0 and subjects[74]['gear'] == 1
    assert 0 < subjects[71]['alt'] < subjects[72]['alt'] < subjects[73]['alt']
    assert subjects[74]['alt'] > 0 and subjects[81]['alt'] > 0
    for step in (86, 87):
        a, b = subjects[step - 1], subjects[step]
        assert a['kn'] > 0 and b['kn'] > 0 and 125 < hypot(a['x']-b['x'], a['z']-b['z']) < 185
        for key in ('width', 'panX', 'panZ'):
            assert abs(records[step-54][key] - records[step-55][key]) < .01, (step, key)
