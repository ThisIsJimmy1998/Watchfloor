import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {nativeBuild} from './native-build.mjs';

// Hash only the front-end source tree. Relative paths and LF line endings keep
// the same ID across checkout directories, fresh standalone exports and CI.
export function buildFingerprint(root = 'frontend/src') {
  const names = readdirSync(root, {recursive:true})
    .filter(name => /\.(js|css|mp3)$/.test(name))
    .map(name => name.split(sep).join('/')).sort();
  const hash = createHash('sha256');
  for (const name of names) {
    const text = name.endsWith('.mp3') ? readFileSync(join(root,name)).toString('base64') : readFileSync(join(root,name),'utf8').replace(/\r\n?/g,'\n');
    hash.update(JSON.stringify([name,text]));
  }
  return hash.digest('hex').slice(0,8).toUpperCase();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fingerprint = buildFingerprint();
  const surveyed = existsSync('watchfloor/web/assets/geo/index.json');
  if (surveyed && !existsSync('watchfloor/web/assets/relief.bin')) throw Error('Run scripts/geodata/relief.py before building the survey');
  await build({plugins:[nativeBuild],entryPoints:['frontend/src/main.js'], bundle:true, loader:{'.mp3':'base64'}, minify:true, sourcemap:false,
    // (the surveyed terrain asks for its files only if they were there when the bundle was made: geo-tiles.js)
    define:{__WATCHFLOOR_BUILD__:JSON.stringify(fingerprint), __WATCHFLOOR_GEO__:String(surveyed)},
    target:['es2020'], outfile:'watchfloor/web/continuous.js', format:'iife', legalComments:'linked', external:['assets/*']});
  const player = readFileSync('watchfloor/web/continuous.js','utf8');
  if (/WebGLRenderer|WebGLRenderTarget|getContext\(["'](?:experimental-)?webgl|gl_FragColor|gl_Position/.test(player))
    throw Error('Found a browser renderer or shader program in the Unreal player');
  console.log('Watchfloor build ' + fingerprint);
}
