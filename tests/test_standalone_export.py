"""Offline export checks that also run in the Python-only test job."""
import base64
from html import unescape
import json
import re

import pytest
from PIL import Image, ImageStat

from scripts import standalone


@pytest.fixture
def web(tmp_path, monkeypatch):
    """Use tiny, distinct files so repeated exports don't need npm or real imagery."""
    root = tmp_path / 'project'
    web = root / 'watchfloor' / 'web'
    assets = web / 'assets'
    assets.mkdir(parents=True)
    (root / 'frontend').mkdir()
    (root / 'node_modules' / 'three').mkdir(parents=True)
    (root / 'node_modules' / 'three' / 'LICENSE').write_text('Three.js fixture license')
    (root / 'frontend' / 'offline.js').write_text('start(exercise);')
    (web / 'logo_mark.svg').write_bytes(b'<svg/>')
    (web / 'geo.js').write_text('window.CA_GEO = {};')
    (web / 'continuous.js').write_text(
        'const label = "</SCRIPT>";\n/*! For license information please see continuous.js.LEGAL.txt */')
    (web / 'continuous.js.LEGAL.txt').write_text('SPDX-License-Identifier: MIT')
    (assets / 'ATTRIBUTION.md').write_text('Artwork <https://example.org/credits> & sources')
    for name in ('watch.png', 'briefing-hero.png', 'earth-day.jpg', 'earth-lights.jpg', 'earth-lights-small.jpg', 'earth-clouds.png'):
        (assets / name).write_bytes(name.encode())
    (web / 'continuous.css').write_text("""
        .hero {background:url( "./assets/briefing-hero.png?rev=1" ) center/cover}
        .watch {background-image:url('assets/../assets/watch.png')}
        .again {background:url(assets/watch.png)}
    """)
    monkeypatch.setattr(standalone, 'WEB', web)
    monkeypatch.setattr(standalone, 'ROOT', root)
    monkeypatch.setattr(standalone, 'build_world',
                        lambda seed, load='standard': {'satellites': [], 'pirs': [], 'label': '</script>', 'seed': seed})
    return web


def test_export_is_self_contained_and_repeatable(web, tmp_path):
    first, second = tmp_path / 'one' / 'index.html', tmp_path / 'two.html'
    standalone.bundle(first, seed=19)
    standalone.bundle(second, seed=19)
    assert first.read_bytes() == second.read_bytes()
    html = first.read_text(encoding='utf-8')
    assert 'href="data:image/svg+xml;base64,PHN2Zy8+"' in html
    assert 'continuous.js.LEGAL.txt' not in html
    assert 'SPDX-License-Identifier: MIT' in html and 'Three.js fixture license' in html
    assert (web / 'assets' / 'ATTRIBUTION.md').read_text() in unescape(html)
    assert '<https://example.org/credits>' not in html
    assert not re.search(r'<script\b[^>]*\bsrc=|<link\b[^>]*href="(?!data:)|url\(', html, re.I)

    scripts = re.findall(r'<script>(.*?)</script>', html, re.S | re.I)
    assert len(scripts) == len(re.findall(r'</script>', html, re.I)) == 4
    assert r'<\/SCRIPT>' in scripts[2]
    world = json.loads(scripts[3].split(';', 1)[0].removeprefix('const exercise='))
    assert world == {'satellites': [], 'pirs': [], 'label': '</script>', 'seed': 19}
    assets = json.loads(scripts[1].removeprefix('window.CA_EMBEDDED=').removesuffix(';'))
    assert list(assets) == sorted(p.name for p in (web / 'assets').iterdir() if p.suffix != '.md')
    for name, uri in assets.items():
        mime = 'image/png' if name.endswith('.png') else 'image/jpeg'
        assert uri.startswith(f'data:{mime};base64,')
        assert base64.b64decode(uri.split(',', 1)[1]) == (web / 'assets' / name).read_bytes()
        assert html.count(uri) == 1
    assert 'var(--file-briefing-hero-png)' in html
    assert html.count('var(--file-watch-png)') == 2


def test_current_stylesheet_uses_only_bundled_backgrounds():
    web = standalone.WEB
    names = {p.name for p in (web / 'assets').iterdir() if p.suffix in standalone.IMAGE_TYPES}
    assert set(standalone.GLOBE_TEXTURES) <= names
    css = standalone.embedded_css(web / 'continuous.css', names)
    assert not re.search(r'url\(\s*["\']?(?!data:|#)assets/', css, re.I)
    assert "var(--file-ship-png)" not in css
    for image in ('earth-pacific.jpg', 'earth-clouds.png', 'earth-night.jpg', 'watch.png', 'cast.png', 'forecaster.png', 'briefing-hero.png', 'cloud-deck.png'):
        assert f"var(--file-{image.replace('.', '-')})" in css


@pytest.mark.parametrize('rule', [
    'background:url(assets/missing.png)',
    'background:url(../assets/watch.png)',
    'background:url(https://example.org/assets/watch.png)',
    '@import "https://example.org/styles.css";',
])
def test_unresolved_background_or_remote_css_fails_export(web, tmp_path, rule):
    (web / 'continuous.css').write_text(rule)
    output = tmp_path / 'index.html'
    with pytest.raises(ValueError, match='CSS'):
        standalone.bundle(output)
    assert not output.exists()


@pytest.mark.parametrize('name', standalone.GLOBE_TEXTURES)
def test_missing_globe_texture_fails_export(web, tmp_path, name):
    (web / 'assets' / name).unlink()
    with pytest.raises(FileNotFoundError, match=name):
        standalone.bundle(tmp_path / 'index.html')


@pytest.mark.parametrize('name,width', [('earth-lights.jpg', 13500), ('earth-lights-small.jpg', 3600)])
@pytest.mark.filterwarnings('ignore:Image size .91125000 pixels.:PIL.Image.DecompressionBombWarning')
def test_metro_lights_are_registered_to_the_day_globe(name, width):
    # A JPEG row runs west to east, starting with the northernmost latitude.
    # Average a neighbourhood to allow for bays bisecting a city centre.
    with Image.open(standalone.WEB / 'assets' / name) as lights:
        assert lights.mode == 'L'
        assert lights.size == (width, width // 2)

        def intensity(lat, lon):
            x = int((180 + lon) * width / 360)
            y = int((90 - lat) * width / 360)
            r = round(.20 * width / 360)
            patch = lights.crop((x-r, y-r, x+r+1, y+r+1))
            return ImageStat.Stat(patch).mean[0]

        for city, point in {
            'Manila': (14.60, 120.98), 'Hong Kong': (22.31, 114.17),
            'Guangzhou': (23.13, 113.26), 'Hanoi': (21.03, 105.85),
            'Ho Chi Minh City': (10.78, 106.70), 'Singapore': (1.29, 103.85),
            'Tokyo': (35.68, 139.69), 'Sydney': (-33.87, 151.21),
            'New York': (40.71, -74.01), 'Paris': (48.86, 2.35),
        }.items():
            assert intensity(*point) > 55, city
        for point in [(16, 116), (14.55, 119.7), (13.1, 127), (1.5, 115)]:
            assert intensity(*point) < 8, point
