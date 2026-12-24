// The pictures of a watch's exposures, kept true to its record.
//
// The imagery library (library.js) keeps each exposure's picture in the browser under its image id. An exposure's
// record holds everything that made its picture, and the renderer draws the same picture from it again: the
// exploitation desk already does so to sharpen the part in view. So a save carries no pictures. When a save is
// loaded, or a watch is opened in a browser that no longer has its pictures, every exposure whose picture is
// missing, or is a picture of some other exposure that had the same id on another line of the watch, is drawn
// again from its record, one at a time, while the watch goes on.
import {createSensorView} from './sensor-view.js';
import {viewOfShot} from './sensor-aim.js';
import {saveImage, imageMark, markImage, dropImage, loadImage} from './library.js';

// What tells one exposure's picture from another's: the whole record except what the analyst adds afterwards.
const stable = v => Array.isArray(v) ? '[' + v.map(stable).join() + ']'
  : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join() + '}' : JSON.stringify(v) ?? 'null';
export function markOf(shot) {
  const {finding, ...taken} = shot;
  const text = stable(taken);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0') + '.' + text.length.toString(36);
}

// A saved exposure always requires a distinct, matched Unreal capture.
// An unavailable renderer, seek or closed session must leave the destination
// untouched. No preview or status panel can become a library image.
export async function paintExposure(lens,view,t,size,canvas,valid=()=>true) {
  const still={};
  lens.frame(view,t,size,{still});
  const frameId=lens.frameId?.();
  const sample=await still.ready;
  if (!sample) throw still.error || Error('Unreal did not return an exposure.');
  if (!valid()) throw Error('The capture session changed.');
  const image=lens.frame({...view,frameId},t,size,{still:{sample}});
  if (!image || lens.nativeSample()!==sample.seq)
    throw Error('The returned exposure does not match this sensor view.');
  canvas.width=image.width;
  canvas.height=image.height;
  canvas.getContext('2d').drawImage(image,0,0);
}

// `game` is the watch; `onDrawn(id)` is called as each picture is restored, `idle()` says whether the watch
// can spare the renderer now (not while a sensor or the desk is open).
export function createPictures(world, game, {onDrawn, idle = () => true, view = createSensorView} = {}) {
  let queue = [], lens = null, timer = 0, gone = false, working = null;
  const shotOf = id => game.log.shots.find(s => s.id === id && !s.bumped);
  async function draw(shot) {
    lens ??= view(world);
    const copy = document.createElement('canvas'), origin = lens;
    await paintExposure(lens, viewOfShot(world, game.sim, shot), shot.t,
      {width: shot.crop.width, height: shot.crop.height}, copy, () => !gone && origin === lens);
    return copy;
  }
  function rest() { try { lens?.dispose(); } catch { /* it never started */ } lens = null; }
  async function restore(shot) {
    const mark = markOf(shot);
    await saveImage(world, shot.id, await draw(shot), mark);
    return mark;
  }
  function next() {
    clearTimeout(timer);
    if (gone || working) return;
    if (!queue.length) { rest(); return; }
    if (!idle()) { timer = setTimeout(next, 1200); return; }
    const id = queue.shift(), shot = shotOf(id);
    if (!shot) { next(); return; }
    working = restore(shot).then(() => { if (!gone) onDrawn?.(id); }, error => { console.warn('The picture of ' + id + ' could not be drawn again.', error); rest(); })
      .finally(() => { working = null; if (!gone) timer = setTimeout(next, 60); });
  }
  return {
    // The exposure has just been taken and its picture stored: say which exposure the picture is of.
    taken(shot) { return markImage(world, shot.id, markOf(shot)); },
    // Put right every picture that is not the picture of the exposure the record now holds under its id.
    // `known` are the marks of the exposures the record held before it was replaced: an unmarked picture
    // (taken before saves existed) is trusted only for an exposure that has not changed.
    async reconcile(known = null) {
      const wanted = [];
      queue = [];
      await working;                                      // a picture being drawn for the record as it was is finished first
      for (const shot of game.log.shots) {
        if (shot.bumped) continue;
        const mark = markOf(shot), kept = await imageMark(world, shot.id);
        if (kept === mark) continue;
        if (kept === '' && (!known || known.get(shot.id) === mark)) { await markImage(world, shot.id, mark); continue; }
        if (kept !== null) await dropImage(world, shot.id);
        wanted.push(shot.id);
      }
      if (gone) return 0;
      queue = wanted;
      next();
      return wanted.length;
    },
    // One picture, now: the analyst has asked for an exposure whose picture is not there yet.
    async ensure(id) {
      const shot = shotOf(id);
      if (!shot) return null;
      const kept = await loadImage(world, id);
      if (kept && !queue.includes(id)) return kept;
      await working;
      queue = queue.filter(x => x !== id);
      try { await restore(shot); onDrawn?.(id); } catch (error) { console.warn('The picture of ' + id + ' could not be drawn again.', error); rest(); return null; }
      finally { if (!queue.length && !working) rest(); }
      return loadImage(world, id);
    },
    get pending() { return queue.length + (working ? 1 : 0); },
    marks() { return new Map(game.log.shots.map(s => [s.id, markOf(s)])); },
    dispose() { gone = true; clearTimeout(timer); queue = []; rest(); }
  };
}
