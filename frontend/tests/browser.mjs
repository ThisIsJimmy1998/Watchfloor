// Run against a local instance. An isolated browser context owns the test save.
import { chromium, expect } from '@playwright/test';
import { flightWorld } from '../src/autopilot.js';
import { cameraWorld, isDrone } from '../src/camera-roster.js';
import { coastalStories } from '../src/coastal-stories.js';
import { interruptionAt } from '../src/interruptions.js';
import { visibilityAt } from '../src/visibility.js';

// The seed varies. Find a pass that ends before the noon save point.
function findPass(world) {
  const orbital = {...world, assets:world.assets.filter(a => a.side !== 'blue')};
  const candidates = new Map();
  for (let t = 0; t < 43200; t += 60) {
    const contacts = visibilityAt(orbital, t);
    expect(visibilityAt(world, t)).toEqual(contacts);
    for (const pass of candidates.values()) {
      if (!contacts.has(pass.id)) return {...pass, lostAt:t};
    }
    if (contacts.size) {
      const [id, contact] = contacts.entries().next().value;
      candidates.set(id, {t, id, alias:contact.alias, collector:contact.collector});
    }
  }
  throw new Error('No contact entered and left coverage before noon');
}

// Compare the actual pixels, independent of the preview's CSS size or controls.
async function frameHash(canvas) {
  return canvas.evaluate(async c => {
    const {data} = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)));
  });
}

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:1280,height:720}});
  const button = name => page.getByRole('button',{name,exact:true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type()==='error') errors.push(msg.text()); });
  const initial = page.waitForResponse(r => r.url().endsWith('/api/world'));
  await page.goto('http://127.0.0.1:8765/');
  // Use the same roster as the chart when finding its first visible contact.
  const rawWorld = await (await initial).json();
  const world = flightWorld(coastalStories(cameraWorld(rawWorld)));
  const seek = t => page.evaluate(time => window.CA.test.seek(time), t);
  const pass = findPass(world);
  const briefing = page.getByRole('dialog',{name:'Coral Horizon mission briefing'});
  await expect(briefing).toBeVisible();
  await expect(button('Play briefing')).toBeVisible();
  // Drive media events explicitly so this test never needs an output device
  // or a timer tied to the recording length. Restore sound before gameplay.
  await page.evaluate(() => {
    const {Audio,AudioContext} = window;
    const clips = [];
    window.AudioContext = undefined;
    window.Audio = class {
      currentTime = 0;
      play() { clips.push(this); this.onplaying?.(); return Promise.resolve(); }
      pause() { this.paused = true; }
      removeAttribute(name) { delete this[name]; }
      load() {}
    };
    window.briefingAudio = {
      clips,
      restore(){ Object.assign(window,{Audio,AudioContext}); delete window.briefingAudio; }
    };
  });
  await button('Play briefing').click();
  await button('Stop briefing').click();
  expect(await page.evaluate(() => window.briefingAudio.clips[0].paused)).toBe(true);
  await button('Play briefing').click();
  for (const name of ['Mina Chen','Eli Brooks','Anika Rao']) {
    await expect(briefing.getByRole('heading',{name})).toBeVisible();
    await page.evaluate(() => window.briefingAudio.clips.at(-1).onended());
  }
  await button('Replay briefing').click();
  await expect(briefing.getByRole('heading',{name:'Mina Chen'})).toBeVisible();
  await button('SKIP TO LIVE EXERCISE').click();
  await expect(briefing).toHaveCount(0);
  expect(await page.evaluate(() => {
    const {clips,restore} = window.briefingAudio;
    restore();
    return clips.every(clip => clip.paused && !clip.src && !clip.onended);
  })).toBe(true);
  await page.waitForFunction(()=>window.CA.test.state().t>0);
  await button('Pause simulation').click();
  await page.waitForFunction(()=>['day','pacific','night','clouds'].every(key=>window.CA.test.state().textures?.[key]==='ready'));
  for (const name of ['Earth','Orbit','Surface','Theatre']) {
    await button(name+' view').click();
  }

  // A parked aircraft opens the currently issued requirements, never a live feed.
  const camera = page.getByRole('dialog',{name:'Photo viewfinder'});
  const parked = world.assets.find(a => a.name === 'Blue 01');
  const now = await page.evaluate(() => window.CA.test.state().t);
  await button('Task aircraft').click();
  const dispatch = page.getByRole('dialog',{name:'Task aircraft'});
  await expect(dispatch.getByRole('button',{name:/^Task Blue /})).toHaveCount(5);
  for (const [i,mode] of ['EO','EO','EO','RADAR','SAR'].entries()) {
    const row=dispatch.getByRole('button',{name:'Task Blue 0'+(i+1),exact:true});
    await expect(row).toContainText(i<3?'MALE':'HALE');
    await expect(row.locator('small').first()).toContainText(' · '+mode);
  }
  const flight = dispatch.getByRole('button',{name:'Task Blue 01',exact:true});
  await expect(flight).toContainText('Parked');
  await flight.click();
  await expect(dispatch).toHaveCount(0);
  await expect(button('Launch Blue 01 for PIR-15')).toContainText('Haikou waterfront');
  await expect(button('Launch Blue 01 for PIR-15')).toContainText('Repeat passes');
  await button('Cancel assignment').click();
  await expect(button('Cancel assignment')).toHaveCount(0);
  await expect(button('Play simulation')).toBeVisible();
  expect(await page.evaluate(() => window.CA.test.state().t)).toBe(now);
  await button('Contact list and assessments').click();
  await button('Assets').click();
  await expect(page.getByRole('heading',{name:'Known traffic'})).toBeVisible();
  const directory = await page.locator('[data-asset]').evaluateAll(rows => rows.map(row => row.dataset.asset));
  expect(directory.length).toBeGreaterThan(0);
  expect(world.assets.filter(a => a.side==='red' && directory.includes(a.id))).toEqual([]);
  await page.locator(`[data-asset="${parked.id}"]`).click();
  await expect(button('Cancel assignment')).toBeVisible();
  await expect(camera).toHaveCount(0);
  await expect(button('Launch Blue 01 for PIR-15')).toBeVisible();
  for (const pir of world.pirs.filter(p => p.issued > now || p.deadline <= now)) {
    await expect(button('Launch Blue 01 for '+pir.id)).toHaveCount(0);
  }
  await button('Cancel assignment').click();
  await expect(button('Play simulation')).toBeVisible();

  await seek(pass.t);
  const count = visibilityAt(world, pass.t).size;
  await expect(page.locator('[data-visible]')).toHaveText(count+' contact'+(count===1?'':'s'));
  await button('Follow a visible contact').click();
  await expect(page.locator('.wf-track-name strong')).toHaveText(pass.alias);
  const watchRate = await page.evaluate(() => window.CA.test.state().rate);
  const orbit = world.satellites.find(a => a.id === pass.collector);
  const viewContact = page.getByRole('button',{name:/^View via /});
  await expect(page.locator('.wf-track-name small')).toHaveText('PHOTO SUBJECT');
  await expect(viewContact).toHaveText('View via '+orbit.name.split(' (')[0]);
  await viewContact.click();
  await expect(camera.locator('.cam-time span')).toHaveText(watchRate+'×');
  await expect(button('Play (P)')).toBeVisible();
  const source = camera.getByRole('button',{name:/Choose another camera$/});
  const fixedMode = async mode => {
    await expect(source.locator('b')).toHaveText(mode);
    await expect(camera.getByRole('button',{name:/^Switch to /})).toHaveCount(0);
  };
  await expect(source).toContainText(orbit.name);
  await fixedMode(orbit.sensor);
  const preview = camera.locator('canvas');
  const shutter = button('Take photo (Space)');
  const zoom = camera.getByRole('slider',{name:'Zoom'});
  await expect(preview).toBeVisible();
  await expect(camera.getByRole('group',{name:'Subjects'})).toContainText(pass.alias);
  await expect(shutter).toBeDisabled();
  await button('View Earth through camera').click();
  await expect(button('Save Earth PNG (Space)')).toBeEnabled();
  await button('Frame contact').click();
  await expect(shutter).toBeDisabled();
  await button('Composition grid (G)').click();
  await expect(button('Composition grid (G)')).toHaveAttribute('aria-pressed','true');
  await button('Zoom in (+)').click();
  await expect(zoom).toHaveValue('1.5');
  await expect(shutter).toBeEnabled();
  const centered = await frameHash(preview);
  await page.keyboard.press('Shift+ArrowRight');
  const framed = await frameHash(preview);
  expect(framed).not.toEqual(centered);
  await shutter.click();
  await expect(camera).toHaveCount(0);

  const review = page.getByRole('dialog',{name:'Image review'});
  const image = review.getByRole('img');
  const choices = review.locator('.im-option');
  await expect(image.locator('canvas')).toBeVisible();
  expect(await frameHash(image.locator('canvas'))).toEqual(framed);
  expect(await page.evaluate(() => window.CA.test.state().rate)).toBe(watchRate);
  await expect(choices).toHaveCount(4);
  await expect(choices.first()).toBeDisabled();
  const original = await image.boundingBox();
  await review.getByRole('button',{name:'Zoom in'}).click();
  await expect(choices.first()).toBeEnabled();
  const zoomed = await image.boundingBox();
  expect(zoomed.width).toBeGreaterThan(original.width);
  const x = zoomed.x + zoomed.width/2, y = zoomed.y + zoomed.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+60,y+30,{steps:5});
  await page.mouse.up();
  const panned = await image.boundingBox();
  expect(panned.x - zoomed.x).toBeCloseTo(60,0);
  expect(panned.y - zoomed.y).toBeCloseTo(30,0);
  // Finish this same exposure on a phone so the watch still has one assessment.
  const desktop = page.viewportSize();
  try {
    await page.setViewportSize({width:375,height:780});
    const checkWidth = () => expect.poll(() => review.evaluate(root => {
      // A magnified photo is intentionally clipped. Its controls and answers
      // must still fit, including inside the vertically scrolling panel.
      const sections = [root,...root.querySelectorAll('.im-tools,.im-panel,.im-option,.im-feature,.im-actions')];
      return sections.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className);
    })).toEqual([]);
    await review.getByRole('button',{name:'Fit to view'}).click();
    await expect(image).toBeInViewport({ratio:.98});
    await checkWidth();
    const details = review.getByRole('button',{name:'Image details'});
    await expect(details).toHaveAttribute('aria-expanded','false');
    await details.click();
    await expect(details).toHaveAttribute('aria-expanded','true');
    await checkWidth();
    await details.click();
    await expect(details).toHaveAttribute('aria-expanded','false');
    for (const name of ['Exposure','Contrast']) {
      await review.getByRole('slider',{name}).click({trial:true});
    }
    const fitted = await image.boundingBox();
    await review.getByRole('button',{name:'Zoom in'}).click();
    await expect.poll(async () => (await image.boundingBox()).width).toBeGreaterThan(fitted.width);
    await expect(button('Check match')).toBeInViewport({ratio:.98});
    await review.locator('.im-feature').first().click();
    await expect(button('Check match')).toBeDisabled();
    await choices.first().click();
    await button('Check match').click();
    await expect(review.locator('.im-option.match')).toHaveCount(1);
    await expect(choices.first()).toBeDisabled();
    await checkWidth();
    await review.getByRole('button',{name:/back to globe/i}).click();
    await expect(review).toHaveCount(0);
  } finally {
    await page.setViewportSize(desktop);
  }
  await expect(page.locator('.wf-stage canvas').first()).toBeVisible();
  await expect(button('Play simulation')).toBeVisible();

  const roll = page.getByRole('dialog',{name:'Photo roll'});
  const thumbnail = roll.getByRole('img',{name:pass.alias});
  await button('Photo roll').click();
  await expect(thumbnail).toBeVisible();
  await thumbnail.click();
  const photo = page.getByRole('dialog',{name:pass.alias});
  await expect(photo.getByRole('img',{name:pass.alias})).toBeVisible();
  await expect(photo.getByRole('link',{name:'Save JPEG'})).toHaveAttribute('href',/^data:image\/jpeg;base64,/);
  await button('Back to photo roll').click();
  await expect(thumbnail).toBeVisible();
  await button('Close dialog').click();

  // Coverage loss clears the selection and prevents reselecting by a known ID.
  await seek(pass.lostAt);
  await expect(viewContact).toBeHidden();
  await page.evaluate(id => window.CA.test.select(id), pass.id);
  await expect(viewContact).toBeHidden();
  expect(await page.evaluate(() => window.CA.test.state().selected)).toBeNull();
  await button('Contact list and assessments').click();
  await expect(page.locator('[data-contact]').filter({hasText:pass.alias})).toHaveCount(0);
  await expect(page.locator('.wf-findings summary')).toContainText('/ 1 correct');
  await button('Close panel').click();

  const slider=page.getByRole('slider',{name:'Scrub exercise time'});
  const saved=page.waitForResponse(r=>r.url().endsWith('/api/command')&&r.request().postDataJSON()?.t===43200);
  await button('Seek to 12:00').click();
  expect((await saved).ok()).toBeTruthy();
  await page.reload();
  await expect(slider).toHaveValue('43200');
  await button('Photo roll').click();
  await thumbnail.click();
  await photo.getByRole('img').evaluate(img => img.decode());
  await button('Analyze photograph').click();
  await expect(review.locator('.im-contact')).toHaveText(pass.alias);
  await expect(review.locator('.im-source')).toContainText('Via '+orbit.name);
  await button('Close image review').click();
  await button('Contact list and assessments').click();
  await page.locator('.wf-findings summary').click();
  await expect(page.locator('.wf-findings h3')).toContainText(pass.alias);
  await button('Close panel').click();
  await button('Rewind').click();
  await page.waitForFunction(()=>window.CA.test.state().t<43200);
  await button('Pause simulation').click();

  // Return to the saved present before assigning the after-dark photo.
  await button('Seek to 12:00').click();
  await page.evaluate(()=>window.CA.test.setRate(1));
  const survey = world.assets.find(a => isDrone(a) && a.sensor==='EO' &&
    !interruptionAt(world,a.id,43200) && !interruptionAt(world,a.id,43800));
  expect(survey).toBeDefined();
  await button('Open requirements').click();
  const afterDark=page.locator('[data-pir="PIR-18"]');
  await expect(afterDark).toContainText('Haikou after dark');
  await afterDark.click();
  for(const [name,mode] of [['Blue 04','RADAR'],['Blue 05','SAR']]){
    await expect(button('Open '+name+' camera')).toContainText(' · '+mode);
    await expect(button('Assign '+name)).toBeDisabled();
    await expect(button('Assign '+name)).toContainText('Requires EO');
  }
  await expect(button('Assign '+survey.name)).toBeEnabled();
  await button('Assign '+survey.name).click();
  await button('Launch '+survey.name+' for PIR-18').click();
  expect(await page.evaluate(() => window.CA.test.state().selected)).toBe(survey.id);
  await expect(button('Open camera')).toBeFocused();
  await expect(page.locator('.wf-track-name strong')).toHaveText(survey.name+' · PIR-18');
  await button('Open camera').click();
  await expect(button('Play (P)')).toBeVisible();
  await expect(camera.locator('.cam-time span')).toHaveText('1×');
  await expect(source).toContainText(survey.name);
  await expect(button('Skip interruption')).toHaveCount(0);
  await expect(button('Next scene')).toHaveCount(0);
  await expect(button('Jump to arrival')).toHaveCount(0);
  await fixedMode('EO');
  const caption=camera.locator('.cam-flight');
  await expect(caption).toContainText('PIR-18 · To Haikou');
  const requirement=camera.locator('.cam-requirement');
  await expect(requirement).toHaveText('EO (color) · Min. 28% quality');
  await expect(requirement).toHaveAttribute('data-mismatch','false');
  await expect(shutter).toBeDisabled();
  // Skip most of transit while paused. Playing ten minutes at accelerated
  // speed would draw random Red cards before the live review checks.
  await seek(43799);
  await expect(caption).toContainText('00:00:01 left');
  await button('Faster playback').click();
  await button('Faster playback').click();
  await expect(camera.locator('.cam-time span')).toHaveText('120×');
  await button('Play (P)').click();
  await expect(camera.getByRole('group',{name:'Subjects'})).toContainText('Coast 01',{timeout:30000});
  await button('Pause (P)').click();
  await expect(caption).toHaveText('PIR-18 · Circling Haikou');
  await button('Slower playback').click();
  await expect(camera.locator('.cam-time span')).toHaveText('30×');
  await button('Zoom in (+)').click();
  await expect(shutter).toBeEnabled();
  // Keep the watch running across the shutter, review, retake and camera switch.
  await button('Play (P)').click();
  await shutter.click();
  await expect(review.locator('.im-watch b')).toHaveText('Live · 30×');
  await expect(review.locator('.im-source')).toContainText('Via '+survey.name+' · EO');
  const capture=await review.locator('.im-readings time').innerText();
  const watch=() => page.evaluate(() => window.CA.test.state().t);
  const atReview=await watch();
  await expect.poll(watch).toBeGreaterThan(atReview);
  await expect(review.locator('.im-readings time')).toHaveText(capture);
  await button('Pause (P)').click();
  const stopped=await watch();
  await button('Retake photo').click();
  await expect(button('Play (P)')).toBeVisible();
  await expect(camera.locator('.cam-time span')).toHaveText('30×');
  expect(await watch()).toBe(stopped);
  await fixedMode('EO');
  await source.click();
  await button('Open '+orbit.name+' camera').click();
  await expect(source).toContainText(orbit.name);
  await fixedMode(orbit.sensor);
  await expect(camera.locator('.cam-time span')).toHaveText('30×');
  await expect(button('Play (P)')).toBeVisible();
  await button('Back to globe (Esc)').click();
  expect(await page.evaluate(() => window.CA.test.state())).toMatchObject({playing:false,rate:30});
  await expect(camera).toHaveCount(0);
  await expect(page.locator('.wf-track-name strong')).toHaveText(orbit.name);
  expect(await page.evaluate(() => window.CA.test.state().selected)).toBe(orbit.id);

  // A single pass exposes five minutes of photography, then the flight
  // returns automatically. Test both exact boundaries with a paused clock.
  await button('Seek to 15:00').click();
  await button('Task aircraft').click();
  await button('Task Blue 04').click();
  await expect(button('Launch Blue 04 for PIR-18')).toBeDisabled();
  const single=button('Launch Blue 04 for PIR-10');
  await expect(single).toContainText('Single pass · 5 min');
  await single.click();
  await button('Open camera').click();
  await fixedMode('RADAR');
  await expect(requirement).toContainText('RADAR (monochrome)');
  await expect(requirement).toHaveAttribute('data-mismatch','false');
  await seek(54600);
  await expect(caption).toContainText('PIR-10 · Single pass');
  await expect(caption).toContainText('00:05:00 left');
  await seek(54900);
  await expect(caption).toHaveText('Returning to base · 00:10:00 left');
  await expect(requirement).toBeHidden();
  await expect(shutter).toBeDisabled();
  await expect(button('View Earth through camera')).toBeHidden();
  await seek(55500);
  await expect(camera).toHaveCount(0);
  await expect(page.locator('.wf-track-name small')).toHaveText('Parked');
  await expect(button('Open camera')).toBeHidden();
  await expect(button('Assign PIR')).toBeVisible();
  await button('Seek to 24:00').click();
  await button('Rewind').click();
  await expect.poll(async()=>Number(await slider.inputValue())).toBeLessThan(86400);
  await button('Pause simulation').click();
  await expect(page.getByRole('heading',{name:'End of watch'})).toHaveCount(0);
  await expect(slider).toHaveAttribute('aria-valuetext',/REPLAY · PAUSED/);
  await page.setViewportSize({width:375,height:780});
  const latest=button('Go to latest time');
  await expect(latest).toBeInViewport();
  await latest.click();
  await expect(latest).toBeHidden();
  await expect(slider).toHaveValue('86400');
  await expect(slider).toHaveAttribute('aria-valuetext',/EXERCISE COMPLETE/);
  await expect(button('Play simulation')).toBeFocused();
  await expect(page.getByRole('heading',{name:'End of watch'})).toHaveCount(0);

  // Replay a separate, known watch. The recorded actions draw a flyby at
  // 00:12:17. Seeking across it avoids timing a sub-second animation by hand.
  // Keep these fixture checkpoints out of the local server's actual save.
  const fixture={...rawWorld,id:rawWorld.id+'-flyby',seed:153,
    meta:{...rawWorld.meta,briefed:true,playback_time:707,playback_rate:1,
      playback_playing:false,playback_high_water:737}};
  await page.setViewportSize(desktop);
  await page.route('**/api/world', route=>route.fulfill({json:fixture}));
  await page.route('**/api/command', route=>route.fulfill({json:fixture}));
  await page.evaluate(({id,seed,epoch})=>{
    const asset='B-EO-01';
    localStorage.setItem('watchfloor.flights.v2.'+JSON.stringify([id,seed,epoch]),
      JSON.stringify([{assetId:asset,pirId:'PIR-15',t:0}]));
    const actions=[['assign',0],['open',600],['watch',645],['watch',690]];
    localStorage.setItem('watchfloor.red.v1.'+JSON.stringify([id,epoch,seed]),
      JSON.stringify(actions.map(([kind,at])=>({asset,kind,at}))));
  },{id:fixture.id,seed:fixture.seed,epoch:fixture.epoch});
  await page.reload();
  const notice=page.locator('.wf-air-notice');
  await expect(notice.getByRole('timer')).toHaveText('FLYBY IN 00:30');
  await expect(camera).toHaveCount(0);
  await button('Use affected camera').click();
  await expect(camera.getByRole('timer')).toContainText('00:30');
  await expect(source).toContainText('Blue 01');
  await expect(caption).toHaveText('PIR-15 · Circling Haikou');
  await button('Zoom in (+)').click();
  await expect(shutter).toBeEnabled();
  await seek(736.9);
  await expect(camera.getByRole('timer')).toContainText('00:01');
  await expect(shutter).toBeDisabled();
  await seek(737);
  await expect(camera.getByRole('timer')).toBeHidden();
  await expect(camera.getByRole('heading')).toContainText('Aircraft lost');
  await expect(camera.getByRole('button',{name:'Assign PIR'})).toBeHidden();
  await expect(button('Switch cameras')).toBeVisible();
  expect(await page.evaluate(() => window.CA.test.state())).toMatchObject({playing:false,rate:1,t:737});
  await seek(707);
  await expect(camera.getByRole('timer')).toContainText('00:30');
  await expect(shutter).toBeEnabled();
  await seek(737);
  await expect(camera.getByRole('heading')).toContainText('Aircraft lost');
  await button('Back to globe (Esc)').click();
  await seek(43200);
  await button('Task aircraft').click();
  await expect(button('Task Blue 01')).toContainText('Aircraft lost');
  await expect(button('Task Blue 01')).toBeDisabled();
  expect(errors).toEqual([]);
} finally { await browser.close(); }
