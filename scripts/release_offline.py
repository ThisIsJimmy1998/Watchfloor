"""Build and check two fresh standalone games in a temporary checkout."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SEEDS = (42, 73)


def stage(root):
    # Never reuse a previous bundle, browser profile, game save or site export.
    for name in ('frontend', 'scripts', 'watchfloor'):
        shutil.copytree(ROOT / name, root / name,
                        ignore=shutil.ignore_patterns('__pycache__', 'web'))
    web = Path('watchfloor/web')
    shutil.copytree(ROOT / web / 'assets', root / web / 'assets')
    for name in ('package.json', web / 'geo.js', web / 'logo_mark.svg'):
        shutil.copyfile(ROOT / name, root / name)
    (root / 'node_modules').symlink_to(ROOT / 'node_modules', target_is_directory=True)


def publish(source, output):
    output.parent.mkdir(parents=True, exist_ok=True)
    # Stage beside the destination so even a failed copy leaves the old file intact.
    with tempfile.TemporaryDirectory(dir=output.parent) as scratch:
        candidate = Path(scratch) / 'verified.html'
        shutil.copyfile(source, candidate)
        candidate.replace(output)
    print(f'Published seed {SEEDS[0]} to {output}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='write the verified seed 42 HTML here')
    args = parser.parse_args()
    if args.output and args.output.suffix.lower() != '.html':
        parser.error('--output must name an HTML file ending in .html')
    if not (ROOT / 'node_modules').is_dir():
        parser.error('This check requires the project dependencies in node_modules')

    with tempfile.TemporaryDirectory(prefix='watchfloor-release-') as temp:
        root = Path(temp)
        stage(root)

        env = {**os.environ, 'TMPDIR': temp, 'npm_config_offline': 'true',
               'npm_config_cache': str(root / '.npm'), 'NODE_COMPILE_CACHE': str(root / '.node-cache')}

        def run(*command):
            subprocess.run(command, cwd=root, check=True, env=env)

        run('npm', 'run', 'build')
        files = []
        for seed in SEEDS:
            filename = f'watch-{seed}.html'
            run(sys.executable, 'scripts/standalone.py', filename, '--seed', str(seed))
            run('node', 'scripts/verify-standalone.mjs', filename)
            files.append(filename)
        run('node', 'scripts/verify-photo-game.mjs', *files)
        run('node', 'scripts/verify-photo-game.mjs', '--campaign', *files)
        if args.output:
            publish(root / files[0], args.output)


if __name__ == '__main__':
    main()
