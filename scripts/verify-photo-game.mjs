// node scripts/verify-photo-game.mjs [--campaign] [standalone.html ...]
// --campaign plays all chapters together and cold-reloads the watch halfway.
// Each chapter gets a fresh watch. Only exercise JSON is read from HTML.
// Test the local source against that fixture, without executing the HTML.
import {Worker, isMainThread, workerData, parentPort} from 'node:worker_threads';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {assignDrone, flightStatus, flightWorld, stopsFor} from '../frontend/src/autopilot.js';
import {coastalStories} from '../frontend/src/coastal-stories.js';
import {makeClock, pirsAt} from '../frontend/src/timeline.js';
import {visibilityAt} from '../frontend/src/visibility.js';
import {photoSubjects} from '../frontend/src/photo-subjects.js';
import {saveAssessment} from '../frontend/src/assessments.js';
import {photoCredit, photoEvidence} from '../frontend/src/photo-evidence.js';
import {frameConditions, compositionScore} from '../frontend/src/frame-conditions.js';
import {withRedPlayer, redRespond} from '../frontend/src/red-player.js';
import {interruptionAt} from '../frontend/src/interruptions.js';

// Use the real camera, poses, meshes and projection from createStudio. Skip
// only rasterization. Expose the review's answer choices as a test oracle.
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.css')) return {format:'module',source:'',shortCircuit:true};
    const result = next(url,context);
    if (url.endsWith('/src/imagery.js')) return {...result,source:result.source+'\nexport {questionFor};'};
    if (url.endsWith('/src/capture.js')) {
      const source = result.source.toString().replace('new THREE.WebGLRenderer(', 'new MatrixRenderer(');
      return {...result,source:source+`
        class MatrixRenderer {
          shadowMap = {};
          domElement = {};
          setSize(width,height) { this.domElement.width=width;this.domElement.height=height; }
          render(scene,camera) { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); }
          dispose() {}
          forceContextLoss() {}
        }`};
    }
    return result;
  }
});
const {modesFor} = await import('../frontend/src/photography.js');
const {createStudio} = await import('../frontend/src/capture.js');
const {questionFor} = await import('../frontend/src/imagery.js');
const campaignMode = !isMainThread || process.argv[2]==='--campaign';
const review = campaignMode ? await import('../frontend/src/review.js') : null;
hooks.deregister();
if (!campaignMode) Object.defineProperty(globalThis,'localStorage',{value:null});

function match(studio,world,pir,source,trip,t) {
  const subjects = photoSubjects(world,visibilityAt(world,t,source.id),trip);
  for (const [id,contact] of subjects) {
    if (!pir.assets.includes(id)) continue;
    const asset = world.assets.find(a=>a.id===id);
    const {options,index,featureIndex=index} = questionFor(asset,t,source.kind==='satellite');
    const [expected,,cue] = options[index];
    const feature = options[featureIndex][1];
    const subjectChoice = options.findIndex(([label])=>label===expected);
    const featureChoice = options.findIndex(([,description])=>description===feature);
    if (!expected || !feature || !cue || subjectChoice!==index || featureChoice!==featureIndex) continue;
    for (const mode of modesFor(source)) {
      const conditions = frameConditions(world,source,asset,mode,t,contact.quality);
      if (conditions.detail < pir.evidence_requirements.minimum_confidence) continue;
      studio.render(asset,t,conditions.detail,null,mode,source,conditions.weather);
      const bounds = studio.subjectBounds();
      // Centered 4:3 viewfinder, standard shutter zoom and half-step controls.
      for (let zoom=1.5;zoom<=6;zoom+=.5) {
        const quality = conditions.detail * compositionScore(bounds,{zoom,x:0,y:0},4/3);
        const row = {alias:contact.alias,source:source.name,pirId:trip.pirId,t,mode,quality,
          answer:options[subjectChoice][0],expected,observed:options[featureChoice][1],cue,
          correct:subjectChoice===index && featureChoice===featureIndex};
        if (photoCredit(world,row)?.eligible) return row;
      }
    }
  }
}

function play(base,pir,aircraft,studio,run) {
  const clock = makeClock(base.duration);
  let world = flightWorld(withRedPlayer({...base,id:base.id+'.offline.'+run}));
  const turn = kind => {
    if (!interruptionAt(world,aircraft.id,clock.t)) redRespond(world,aircraft.id,kind,clock.t);
  };
  clock.seek(pir.issued);
  if (!stopsFor(world,clock.t).some(p=>p.id===pir.id)) return false;
  if (!assignDrone(world,aircraft.id,pir.id,clock.t)) return false;
  turn('assign');
  world = flightWorld(world);
  const source = world.assets.find(a=>a.id===aircraft.id);
  clock.seek(flightStatus(world,source.id,clock.t).eta);
  const rule = pir.evidence_requirements;
  const required = rule.minimum_observations ?? 1;
  const windows = rule.windows ?? Array.from({length:required},()=>[pir.issued,pir.deadline]);
  for (const [start,end] of windows) {
    let credited = false;
    for (clock.seek(Math.max(clock.t,start)); clock.t<end && clock.t<world.duration; clock.seek(clock.t+20)) {
      const trip = flightStatus(world,source.id,clock.t);
      if (!trip?.arrived || trip.pirId!==pir.id) continue;
      // Seek between attempts with the watch paused. Only open a camera
      // when the player can see a scene, then honor any resulting outage.
      if (!visibilityAt(world,clock.t,source.id).size) continue;
      turn('open');
      const row = match(studio,world,pir,source,trip,clock.t);
      if (!row) continue;
      turn('photo');
      turn('match');
      saveAssessment(world,row);
      const jobs = photoEvidence(world,clock.t);
      if (!jobs.some(job=>job.pir===pir.id && job.t===row.t)) return false;
      credited = true;
      clock.seek(clock.t+1);
      break;
    }
    if (!credited) return false;
  }
  const collections = photoEvidence(world,clock.t);
  const result = pirsAt({...world,collections},clock.t).find(p=>p.id===pir.id);
  return result?.answer_supported && result.qualifying_evidence_count===required &&
    !stopsFor({...world,collections},clock.t).some(stop=>stop.id===pir.id);
}

const chapters = Array.from({length:18},(_,i)=>'PIR-'+String(i+1).padStart(2,'0'));
// A separate JS realm on each side of the checkpoint prevents in-memory
// assessment, assignment or opponent caches from masking a failed restore.
function segment(exercise, saved) {
  return new Promise((resolve,reject)=>{
    const worker = new Worker(new URL(import.meta.url), {workerData:{exercise,saved}});
    let result;
    worker.once('message',message=>{result=message;});
    worker.once('error',reject);
    worker.once('exit',code=>code || !result ? reject(Error('Campaign stopped')) : resolve(result));
  });
}

if (!isMainThread) {
  const {campaign} = await import('./photo-campaign.mjs');
  parentPort.postMessage(campaign(workerData, {match,createStudio,reviewHtml:review.reviewHtml}));
}
const files = process.argv.slice(campaignMode ? 3 : 2);
if (isMainThread && !files.length) files.push('work/live-site/index.html');
let run = 0;
for (const file of files) {
  const html = readFileSync(file,'utf8');
  const text = html.match(/<script>const exercise=(.+);\r?\n/)?.[1];
  let exercise;
  try { exercise = JSON.parse(text); }
  catch { throw Error('Missing or damaged offline exercise'); }
  if (!exercise.meta?.fictional || exercise.collections?.length) throw Error('Expected a fresh fictional watch');
  if (campaignMode) {
    const saved = await segment(exercise);
    const result = await segment(exercise,saved);
    console.log(result.summary);
    if (!result.passed) process.exitCode=1;
    continue;
  }
  const base = coastalStories(exercise);
  const cameras = base.assets.filter(a=>a.side==='blue' && ['aircraft','drone'].includes(a.kind));
  const studio = createStudio(base.epoch,{live:true});
  const failed = [];
  try {
    for (const id of chapters) {
      const pir = base.pirs.find(p=>p.id===id);
      if (!pir || !cameras.some(a=>play(base,pir,a,studio,++run))) failed.push(id);
    }
  } finally { studio.dispose(); }
  console.log(`${chapters.length-failed.length}/${chapters.length} passed` +
    (failed.length ? ' · failed '+failed.join(', ') : ''));
  if (failed.length) process.exitCode = 1;
}
