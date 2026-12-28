import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFileSync(join(cwd,file),'utf8');
const original=file=>execFileSync('git',['show','98f2c95:'+file],{cwd,maxBuffer:8e6});
const timing=original('frontend/src/transmission.js').toString();
const schedule=runInNewContext(timing.slice(0,timing.indexOf('export const lasts')).replaceAll('export ','')+'\nschedule');
const source=original('frontend/src/main.js').toString();
assert.match(source,/setView\('theatre'\); setTab\('requirements'\)/);
const dir=mkdtempSync(join(tmpdir(),'WatchMission.'));
try {
  const tool=join(dir,'test');
  execFileSync('clang++',['-std=c++20','-Wall','-Wextra','-Wshadow','-Werror','-ISource/Watchfloor',
    'Tests/MissionSequenceTests.cpp','-o',tool],{cwd});
  const cameraTest=join(dir,'camera');
  execFileSync('clang++',['-std=c++20','-O2','-Wall','-Wextra','-Wshadow','-Werror','-ISource/Watchfloor',
    'Tests/CallAnimationTests.cpp','-framework','ImageIO','-framework','CoreGraphics','-o',cameraTest],{cwd});
  execFileSync(cameraTest,[],{cwd,stdio:'inherit'});
  const send=lines=>execFileSync(tool,[],{input:lines.map(line=>[line.length,...line.split('').map(c=>c.charCodeAt(0)),
    ...schedule(line)].join(' ')).join('\n')+'\n'});
  const api={};
  runInNewContext(read('Content/Rules/watch.js'),api);
  const call=(op,rest={})=>JSON.parse(api.watchRequest(JSON.stringify({op,...rest})));
  const samples=[JSON.parse(original('frontend/tests/fixtures/world-42.json'))];
  for(const key of ['Standard42','Heavy14']) {
    const path=join(cwd,'Saved/QA/'+key+'.json');
    if(existsSync(path)) samples.push(JSON.parse(readFileSync(path)));
  }
  for(const world of samples) {
    assert.ok(call('open',{world}).ok);
    const before=call('save'),{briefing}=call('brief');
    assert.deepEqual(briefing,world.briefing);
    assert.equal(briefing.speakers.length,3);
    send(briefing.speakers.map(s=>s.line));
    assert.deepEqual(call('save'),before);
  }
  send(['Capt. Chen heard U.S. forces. Orders? Wait!','Maj. Brooks, 0000Z. Radar: 3.5 m; report.','Lt. Rao — check No. 3. Weather.']);
  console.log('Legacy text timing, recorded caption timing, playback controls and '+samples.length+' briefing payloads passed.');
} finally {rmSync(dir,{recursive:true,force:true});}
