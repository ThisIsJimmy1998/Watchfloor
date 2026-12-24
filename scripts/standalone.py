"""Export the 2D interface and watch data for testing. 3D views require the local Unreal service."""
import argparse
import base64
from html import escape
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from watchfloor.continuous import build_world

WEB = ROOT / 'watchfloor' / 'web'
IMAGE_TYPES = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
               '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif'}
MEDIA_TYPES = IMAGE_TYPES
GLOBE_TEXTURES = ('earth-day.jpg', 'earth-lights.jpg', 'earth-lights-small.jpg', 'earth-clouds.png')
CSS_URL = re.compile(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)""", re.I)


def as_js(value):
    return json.dumps(value, sort_keys=True, separators=(',', ':')).replace('<', '\\u003c')


def data_uri(source):
    mime = MEDIA_TYPES[source.suffix.lower()]
    return 'data:' + mime + ';base64,' + base64.b64encode(source.read_bytes()).decode('ascii')


def embedded_css(stylesheet, assets):
    """Resolve URLs from the generated stylesheet, sharing image data with JS."""
    css = stylesheet.read_text(encoding='utf-8')
    if re.search(r'@import\b', css, re.I):
        raise ValueError('Bundle all CSS imports before exporting the standalone edition')

    def variable(match):
        url = next(value for value in match.groups() if value is not None).strip()
        if url.lower().startswith(('data:', '#')):
            return match[0]
        ref = urlsplit(url)
        source = (stylesheet.parent / unquote(ref.path)).resolve()
        if (ref.scheme or ref.netloc or source.parent != (WEB / 'assets').resolve()
                or source.name not in assets):
            raise ValueError(f'Unresolved standalone CSS image: {url}')
        return 'var(--file-' + source.name.replace('.', '-') + ')'

    return CSS_URL.sub(variable, css)


def inline_script(source):
    return re.sub(r'</(?=script)', r'<\\/', source, flags=re.I)


def credits():
    license_path = ROOT / 'node_modules' / 'three' / 'LICENSE'
    if not license_path.is_file():
        raise FileNotFoundError('Three.js LICENSE is missing. Run npm ci before exporting.')
    sources = (WEB / 'continuous.js.LEGAL.txt', license_path, WEB / 'assets' / 'ATTRIBUTION.md')
    return '\n\n'.join(escape(p.read_text(encoding='utf-8'), quote=False) for p in sources)


def exercise_bank(first, load, count=32):
    """Store full engine draws, sharing unchanged fields and identical orbit tables."""
    routes, games = [first['satellites']], []
    # Keep both release seeds available for cross-seed saves in either edition.
    for seed in (42, 73, *range(1, count + 1)):
        if len(games) + 1 >= count:
            break
        if seed == first['seed']:
            continue
        other = build_world(seed, load=load)
        satellites = other['satellites']
        if satellites not in routes:
            routes.append(satellites)
        changes = {k: v for k, v in other.items() if k != 'satellites' and v != first.get(k)}
        games.append({'route': routes.index(satellites), 'changes': changes})
    return {'routes': routes[1:], 'games': games}


def bundle(path, seed=42, load='standard'):
    notices = credits()
    # The retired cargo-ship briefing backdrop is retained for the legacy
    # templates. Do not charge the current game its 2.9 MB encoded cost.
    assets = {source.name: data_uri(source) for source in sorted((WEB / 'assets').iterdir())
              if source.suffix.lower() in MEDIA_TYPES and source.is_file() and source.name != 'ship.png'}
    for name in GLOBE_TEXTURES:
        if name not in assets:
            raise FileNotFoundError(f'Missing globe texture: {name}')
    favicon = data_uri(WEB / 'logo_mark.svg')
    css = embedded_css(WEB / 'continuous.css', assets)
    script = (WEB / 'continuous.js').read_text(encoding='utf-8').replace(
        '/*! For license information please see continuous.js.LEGAL.txt */',
        '/*! See #credits for license information. */')
    geo = (WEB / 'geo.js').read_text(encoding='utf-8')
    runtime = (ROOT / 'frontend' / 'offline.js').read_text(encoding='utf-8')
    world = build_world(seed, load=load)
    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/svg+xml" href="{favicon}">
<title>Watchfloor • Operation Coral Sentry</title><style>html,body{{margin:0;background:#05121d;color:#edf4fa}}
#credits{{display:none;position:fixed;inset:0;overflow:auto;z-index:1000;background:#05121d;padding:4vw;font:16px system-ui}}
#credits:target{{display:block}}#credits pre{{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}}
#credits a{{color:#95ebdf}}
#boot{{padding:8vh;font:16px system-ui}}{css}</style></head><body>
<div id="root"><div id="boot">Loading Operation Coral Sentry…</div></div>
<section id="credits" tabindex="-1"><a href="#root">← Back to Watchfloor</a>
<h1>Image credits and software licenses</h1><pre>{notices}</pre></section>
<script>{inline_script(geo)}</script>
<script>window.CA_EMBEDDED={as_js(assets)};</script>
<script>{inline_script(script)}</script>
<script>const exercise={as_js(world)};
const exerciseBank={as_js(exercise_bank(world, load))};
{inline_script(runtime)}</script></body></html>"""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html, encoding='utf-8', newline='\n')
    print(f'{path}  {path.stat().st_size:,} bytes  seed {seed}  {len(world["pirs"])} requirements  {len(world["satellites"])} orbital tracks')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    parser.add_argument('--seed', type=int, default=42)
    parser.add_argument('--load', choices=('standard', 'heavy'), default='standard',
                        help='heavy draws eight requirements and forces triage')
    args = parser.parse_args()
    bundle(args.output, args.seed, args.load)
