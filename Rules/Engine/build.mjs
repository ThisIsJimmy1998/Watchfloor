// Bundle as an ordinary script for the system JSContext. No module loader, network or browser APIs at runtime.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const local = fileURLToPath(new URL('node_modules/.bin/esbuild', import.meta.url));
const exe = process.env.ESBUILD || (existsSync(local) ? local : 'esbuild');
const result = spawnSync(exe, ['bridge.js', '--bundle', '--format=iife', '--platform=neutral',
  '--target=safari17', '--charset=utf8', '--legal-comments=none', '--outfile=../../Content/Rules/watch.js'], {cwd, stdio:'inherit'});
if (result.error) throw result.error;
process.exitCode = result.status;
