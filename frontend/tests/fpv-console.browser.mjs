// Run against a local Watchfloor instance with node frontend/tests/fpv-console.browser.mjs.
// The server supplies static assets and Unreal imagery. The seed and all commands stay in this isolated page.
import {readFileSync} from 'node:fs';
import {groundPoint, screenPoint} from '../src/sensor-view.js';
import {chromium, webkit, expect as check} from '@playwright/test';

const fixture = readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8');
const expect = check.configure({timeout: 60_000});
const engine = process.env.WATCHFLOOR_WEBKIT;
const browser = engine ? await webkit.launch({executablePath: engine}) :
  await chromium.launch({executablePath: process.env.WATCHFLOOR_CHROME, args: ['--disable-webgl']});
try {
  const page = await browser.newPage({viewport: {width: 1280, height: 720}, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(60_000);
  await page.route(/\/api\/(world|command)(?:\?|$)/, route => route.fulfill({body: fixture, contentType: 'application/json'}));
  await page.goto(process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
  await page.waitForFunction(() => window.CA?.test?.skip);
  await page.evaluate(() => {
    const a = window.CA.test;
    a.skip(); a.pause(); a.hold({passes: 'off', events: false});
    window.emptyWatch = a.saves.now();
  });
  const feed = page.locator('.wf-camera');
  const button = action => feed.locator('[data-action="' + action + '"]');
  const seek = t => page.evaluate(t => {
    const a = window.CA.test;
    a.pause(); a.seek(t); a.sensor()?.update(performance.now(), true);
  }, t);
  const open = async (id, pir) => {
    await page.evaluate(([id, pir]) => window.CA.test.openCamera(id, pir), [id, pir]);
    await expect(feed).toBeVisible();
  };
  const verifyRuler = async () => {
    await expect(feed.locator('.cam-ruler')).toBeVisible();
    await expect.poll(() => feed.evaluate(root => {
      const bar = root.querySelector('.cam-ruler i').getBoundingClientRect().width;
      const label = root.querySelector('.cam-ruler span').textContent;
      const width = root.querySelector('canvas').getBoundingClientRect().width;
      const metres = parseFloat(label) * (label.endsWith('km') ? 1000 : 1);
      return Math.abs(bar - metres / window.CA.test.sensor().sight().field * width);
    })).toBeLessThan(1);
  };
  // A previously open access must give way when the requested one opens.
  await seek(3539);
  await open('LEGION-4', 'PIR-1');
  await expect(feed.locator('.cam-flight')).toContainText('PIR-1');
  await seek(3607);
  await expect(feed.locator('.cam-subject strong')).toContainText('PIR-1');
  await expect(button('shutter')).toBeEnabled();
  await verifyRuler();
  await button('plus').click();
  await verifyRuler();
  await seek(3606);
  await expect(feed.locator('.cam-clock small')).toHaveText('Replay');
  await expect(button('shutter')).toBeDisabled();
  await button('exit').click();

  await seek(5850);
  await open('UMBRA-07');
  await expect(feed.locator('.cam-empty')).toContainText('No downlink');
  await expect(feed.locator('.cam-frame')).toBeHidden();
  await button('exit').click();
  await seek(41630);
  await open('SKYSAT-C3', 'PIR-3');
  await expect(feed.locator('.cam-requirement')).toContainText('Too dark');
  await expect(feed.locator('.cam-requirement')).toContainText('Commercial preview');
  await expect(feed.locator('.cam-data')).toContainText('PREVIEW');
  await button('exit').click();

  // Load the empty watch, fly a camera and compare the climb and HUD heights.
  await page.evaluate(() => {
    const a = window.CA.test;
    a.saves.load(window.emptyWatch); a.pause();
    a.game().order('MQ9-1', 'PIR-3', 'close', 0);
  });
  await seek(210);
  await open('MQ9-1');
  // A reused renderer must not retain targets from the previous watch.
  const climbScenes = await page.evaluate(() => window.CA.test.sensor().stats().scenes);
  expect(climbScenes).toContain('BASE-BASA');
  expect(climbScenes).not.toContain('PIR-3');
  const altitude = await page.evaluate(() => window.CA.test.sensor().sight().flight.alt.toFixed(1) + ' km');
  await expect(feed.locator('.cam-flight')).toContainText(altitude);
  await expect(feed.locator('.cam-data')).toContainText('ALT ' + altitude);
  await page.keyboard.press('l');
  expect(await page.evaluate(() => window.CA.test.sensor().locked())).toBe(true);
  await seek(355);
  const metrics = () => page.evaluate(() => {
    const camera = window.CA.test.sensor();
    const {feed, renderer, frames} = camera.stats();
    return {feed, renderer, frames, locked: camera.locked(), sight: !!camera.sight(), gaze: !!camera.gaze()};
  });
  const transit = await metrics();
  expect(transit).toMatchObject({feed: 'transit', renderer: false, locked: false, sight: false, gaze: false});
  await expect(feed.locator('canvas')).toBeHidden();
  await expect(feed.locator('[data-feed-heading]')).toHaveText('In transit');
  await expect(feed.locator('[data-feed-status]')).toHaveText('Sensor offline');
  await expect(feed.locator('[data-feed-route]')).toContainText('Station ETA');
  for (const action of ['task','source','speed','exit']) await expect(button(action)).toBeEnabled();
  await expect(button('shutter')).toBeHidden();
  await expect(button('shutter')).toBeDisabled();
  await page.keyboard.press('h');
  await page.keyboard.press('l');
  await seek(1000);
  expect(await metrics()).toEqual(transit);
  await button('exit').click();
  await open('MQ9-1');
  expect(await metrics()).toEqual({...transit, frames: 0});
  await seek(10820);
  expect(await metrics()).toMatchObject({feed: 'range', renderer: true, sight: true, gaze: false});
  await expect(feed.locator('.cam-subject')).toContainText('PIR-3');
  await expect(feed).toHaveAttribute('data-mode','SAR');
  await expect(button('shutter')).toBeEnabled();
  await seek(11100);
  await expect(feed).toHaveAttribute('data-mode','EO');
  await feed.locator('[data-mode="SAR"]').click();
  await seek(11110);
  await expect(feed).toHaveAttribute('data-mode','SAR');
  await button('exit').click();

  await page.evaluate(() => {
    const a = window.CA.test;
    a.saves.load(window.emptyWatch); a.pause();
    a.game().order('MQ4C-1', 'PIR-3', 'close', 0);
  });
  await seek(9630);
  await open('MQ4C-1', 'PIR-3');
  await expect(button('shutter')).toBeEnabled();
  await page.setViewportSize({width: 390, height: 844});
  await button('readouts').tap();
  await expect(feed.locator('.cam-data')).toBeVisible();
  await expect(feed.locator('.cam-condition')).toContainText('PIR-3');
  await button('readouts').tap();
  await expect(feed.locator('.cam-data')).toBeHidden();
  await page.setViewportSize({width: 844, height: 390});
  await feed.locator('[data-mode="ISAR"]').tap();
  await expect(feed.locator('[data-mode="ISAR"]')).toHaveAttribute('aria-pressed','true');
  await verifyRuler();
  await page.setViewportSize({width: 1280, height: 720});
  const modeChange = await feed.evaluate(root => {
    root.querySelector('[data-mode="EO"]').click();
    return [...root.querySelectorAll('.cam-modes button')].map(button =>
      [button.dataset.mode, button.getAttribute('aria-pressed'), button.getAnimations().length]);
  });
  for (const [name, pressed, animations] of modeChange) {
    expect(pressed).toBe(String(name === 'EO'));
    expect(animations).toBe(0);
  }
  await expect(button('shutter')).toBeEnabled();

  // Rapid zoom events can arrive before another frame. The ground under
  // the pointer should stay put even for an oblique EO view.
  const projection = () => feed.evaluate(root => {
    const {width, height} = root.querySelector('canvas');
    const {view, steer, field} = window.CA.test.sensor().sight();
    const {extent, zoom, azimuth, elevation, mode, orbital} = view;
    return {steer, field, meta: {extent, azimuth, elevation, mode, orbital, crop: {width,height,zoom,x:0,y:0}}};
  });
  // Both projections must use the same lens. In WebKit, changing the
  // viewport can resolve before the canvas has received its resize.
  await expect.poll(() => feed.locator('canvas').evaluate(c =>
    [c.width, c.height, c.clientWidth, c.clientHeight])).toEqual([1280, 720, 1280, 720]);
  const before = await projection();
  const u = .3125, v = .55, anchor = groundPoint(before.meta, u, v);
  await feed.locator('canvas').evaluate((canvas, {u,v}) => {
    const clientX = u * canvas.clientWidth, clientY = v * canvas.clientHeight;
    for (let i=0; i<14; i++) canvas.dispatchEvent(new WheelEvent('wheel', {clientX,clientY,deltaY:-28}));
    window.CA.test.sensor().update(performance.now(), true);
  }, {u,v});
  const after = await projection();
  expect(after.meta.crop).toMatchObject({width: 1280, height: 720});
  expect(after.field).toBeLessThan(before.field / 2);
  const point = screenPoint(after.meta, before.steer.x + anchor.x - after.steer.x, before.steer.z + anchor.z - after.steer.z);
  expect(Math.hypot((point.u-u)*1280, (point.v-v)*720)).toBeLessThan(2);
  await button('reset').click();
  await expect(button('shutter')).toBeEnabled();

  // Hold encoding until the feed has closed. Reading the shot should await the JPEG.
  await page.evaluate(() => {
    const real = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
      HTMLCanvasElement.prototype.toBlob = real;
      window.finishShot = () => real.call(this, callback, ...args);
    };
    const press = action => document.querySelector('.wf-camera [data-action=' + action + ']').click();
    press('shutter'); press('exit');
  });
  await expect(feed).toBeHidden();
  expect(await page.evaluate(() => window.CA.test.state().shots)).toBe(1);
  const saved = await page.evaluate(async () => {
    const a = window.CA.test, shot = a.game().log.shots[0];
    const stored = a.saves.pictures().ensure(shot.id);
    window.finishShot();
    const image = await stored;
    window.withImage = a.saves.now();
    return [shot.t, shot.pir, shot.mode, image?.thumb.startsWith('data:image/jpeg')];
  });
  expect(saved).toEqual([9630, 'PIR-3', 'EO', true]);
  for (const [name, count] of [['emptyWatch', 0], ['withImage', 1], ['emptyWatch', 0]]) {
    const result = await page.evaluate(name => {
      const a = window.CA.test, ok = a.saves.load(window[name]), s = a.state();
      a.pause();
      return [ok, s.playing, s.rate, s.shots, s.t === window[name].high_water];
    }, name);
    expect(result).toEqual([true, true, 1, count, true]);
  }
  // A new estimate at 11100 s moves this cue tens of kilometres.
  // At 50× even the last few metres of a slew can otherwise lag the
  // subject for hours of watch time, leaving the shutter unreachable.
  await page.evaluate(() => {
    const a = window.CA.test;
    a.hold({passes: 'off', events: false});
    a.game().order('MQ9-1', 'PIR-1', 'close', 0);
  });
  await seek(11095);
  await open('MQ9-1', 'PIR-1');
  await expect(button('shutter')).toBeEnabled();
  await page.evaluate(() => { const a = window.CA.test; a.setRate(50); a.play(); });
  await page.waitForFunction(() => window.CA.test.state().t > 11200);
  await expect(button('shutter')).toBeEnabled({timeout: 10000});
  await expect(feed.locator('.cam-subject strong')).toContainText('PIR-1');
  await page.evaluate(() => window.CA.test.pause());
  await button('exit').click();
  // A commercial pass provides a preview only. The full-fidelity thumbnail
  // must stay hidden until the same instant the image can be opened.
  await page.evaluate(() => {
    const a = window.CA.test;
    a.saves.load(window.emptyWatch); a.pause(); a.hold({passes:'off',events:false});
  });
  await seek(8552);
  await open('ICEYE-X49','PIR-2');
  await expect(button('shutter')).toBeEnabled();
  await button('shutter').click();
  const arrival = await page.evaluate(() => window.CA.test.game().log.shots[0].availableAt);
  expect(arrival).toBe(30152);
  await button('exit').click();
  await page.locator('[data-step="imagery"]').click();
  const order = page.locator('.wf-shot').first();
  await expect(order).toBeDisabled();
  await expect(order).toContainText('Delivery after deadline');
  await expect(order.locator('img')).toHaveCount(0);
  await seek(arrival-1);
  await expect(order.locator('img')).toHaveCount(0);
  await seek(arrival);
  await expect(order).toBeEnabled();
  await expect.poll(() => order.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await seek(arrival-60);
  await expect(order).toBeDisabled();
  await expect(order.locator('img')).toHaveCount(0);
  // Reading expired cards must not freeze the watch. At the next
  // deadline, keep the history open and preserve keyboard focus.
  await seek(32990);
  await page.evaluate(() => window.CA.test.tab('requirements'));
  const history = page.locator('details[data-key="done"]');
  await expect(history.locator('summary')).toContainText('1 past');
  await history.locator('summary').focus();
  await page.keyboard.press('Enter');
  await page.evaluate(() => { const a=window.CA.test; a.setRate(50); a.play(); });
  await page.waitForFunction(() => window.CA.test.state().t >= 33000);
  await page.evaluate(() => window.CA.test.pause());
  await expect(history.locator('summary')).toContainText('2 past');
  await expect(history.locator('summary')).toBeFocused();
  await expect(history).toHaveJSProperty('open',true);
  // Keep the quick chooser open through takeoff and recovery. The
  // aircraft's actual status should change without replacing the row.
  await page.evaluate(() => {
    const a = window.CA.test;
    a.saves.load(window.emptyWatch); a.pause();
    a.game().order('MQ9-1','PIR-2','close',0);
    a.game().order('RQ170-1','PIR-3','close',0);
    a.seek(1);
  });
  await page.locator('.wf-dispatch-open').click();
  const reaper = page.locator('.wf-flight-list [data-aircraft="MQ9-1"]');
  const sentinel = page.locator('.wf-flight-list [data-aircraft="RQ170-1"]');
  await expect(reaper).toContainText('PIR-2 · Queued');
  await expect(reaper.locator('em')).toHaveText('Retask');
  await reaper.focus();
  await seek(120);
  await expect(reaper).toContainText('Takeoff roll');
  await expect(sentinel).toContainText('PIR-3 · Queued');
  await seek(300);
  await expect(reaper).toBeFocused();
  await expect(reaper).toContainText('Climbing');
  await seek(15600);
  await expect(reaper).toBeDisabled();
  await expect(sentinel.locator('em')).toHaveText('Review');
  await seek(22000);
  await expect(sentinel).toContainText('Refueling and maintenance');
  await seek(300);
  await sentinel.click();
  await expect(page.locator('.wf-modal .wf-notice')).toContainText('Reviewing the past');
  await seek(22000);
  await expect(page.locator('.wf-modal .wf-notice')).toHaveCount(0);
  await expect(page.locator('.wf-modal header small')).toContainText('D1 0606Z');
  // The time control can expire another requirement between pointerdown
  // and pointerup. Keep a valid click, but never reinterpret a stale cancel
  // as an airborne recall.
  const pressAcross = async (control,t) => {
    await control.scrollIntoViewIfNeeded();
    const rect = await control.boundingBox();
    await page.mouse.move(rect.x + rect.width/2, rect.y + rect.height/2);
    await page.mouse.down();
    await seek(t);
    await page.mouse.up();
  };
  await page.evaluate(() => {
    const a=window.CA.test;
    a.saves.load(window.emptyWatch); a.pause(); a.seek(26600);
  });
  await page.locator('.wf-dispatch-open').click();
  await reaper.click();
  await pressAcross(page.locator('.wf-modal section[data-pir="PIR-3"] [data-task]:enabled').first(),27000);
  expect(await page.evaluate(()=>window.CA.test.game().log.orders.map(o=>o.pir))).toEqual(['PIR-3']);
  await expect(page.locator('.wf-modal section[data-pir="PIR-2"]')).toHaveCount(0);
  await page.evaluate(() => {
    const a=window.CA.test;
    a.saves.load(window.emptyWatch); a.pause();
    a.game().order('MQ9-1','PIR-2','close',0); a.seek(55);
  });
  await page.locator('.wf-dispatch-open').click();
  await reaper.click();
  await pressAcross(page.locator('.wf-modal [data-cancel-launch]').first(),80);
  await expect(page.locator('.wf-toast')).toContainText('aircraft status changed');
  expect(await page.evaluate(()=>window.CA.test.game().log.orders.length)).toBe(1);
  // A revision arriving with a modal open updates both parts of the
  // question and the report draft without losing the analyst's selection.
  await page.evaluate(() => {
    const a=window.CA.test;
    a.saves.load(window.emptyWatch); a.pause();
    if (!a.game().escalate('PIR-2',19800).ok) throw Error('Missing deadline revision');
    a.seek(19799); a.openRequirement('PIR-2b');
  });
  const brief = page.locator('.wf-pir-brief');
  await expect(brief.locator('.wf-pir-revision')).toBeHidden();
  await seek(19800);
  await expect(brief.locator('header small')).toContainText('LTIOV D1 1130Z');
  await expect(brief.locator('.wf-pir-revision')).toHaveText('Now due D1 1130Z · Extended from D1 0730Z');
  await seek(19799);
  await expect(brief.locator('header small')).toContainText('LTIOV D1 0730Z');
  await expect(brief.locator('.wf-pir-revision')).toBeHidden();
  await page.evaluate(() => {
    const a=window.CA.test;
    a.saves.load(window.emptyWatch); a.pause();
    a.seek(19799); a.openReport('PIR-2');
  });
  await page.locator('label:has(input[name="action"][value="WITHHOLD"])').click();
  const text = page.locator('textarea[name="comment"]');
  await text.fill('Waiting for new imagery.');
  await text.evaluate(el => el.setSelectionRange(3,7));
  await page.evaluate(() => {
    if (!window.CA.test.game().escalate('PIR-2',19800).ok) throw Error('Missing draft revision');
  });
  await seek(19800);
  await expect(page.locator('[data-due]')).toContainText('Due D1 1130Z');
  await expect(text).toBeFocused();
  await expect(text).toHaveValue('Waiting for new imagery.');
  expect(await text.evaluate(el => [el.selectionStart,el.selectionEnd])).toEqual([3,7]);
  // The aircraft can lose terrain coverage while its crew report is
  // still actionable. Keep that conversation separate from the video.
  const contact = await page.evaluate(() => {
    const a = window.CA.test;
    a.saves.load(window.emptyWatch); a.pause(); a.hold({passes:'off',events:true});
    a.game().order('MQ9-1','PIR-3','close',46560);
    const e = a.game().sim.events.find(e => e.kind === 'air_contact');
    a.seek(e.t);
    window.sighting = a.saves.now();
    return e;
  });
  await open('MQ9-1');
  const prompt = feed.getByRole('region',{name:'Optional air contact'});
  await expect(prompt).toContainText('Unidentified aircraft');
  // The surveyed departure changed the crew's bearing. air-reports.test.js
  // checks it against the aircraft positions. The console must show that fix.
  await expect(prompt).toContainText(`${String(contact.bearing).padStart(3,'0')}° · ≈9 km · above`);
  await expect(prompt.locator('time')).toHaveText('30:00 left');
  await seek(contact.reportBy-1);
  await expect(feed.locator('.cam-transit')).toBeVisible();
  await expect(prompt.locator('time')).toHaveText('00:01 left');
  await seek(contact.reportBy);
  await expect(prompt).toHaveCount(0);
  await button('exit').click();
  await page.evaluate(() => { const a=window.CA.test; a.saves.load(window.sighting); a.pause(); });
  await seek(contact.t + 216);
  await open('MQ9-1');
  await expect(feed.locator('.cam-transit')).toBeVisible();
  await prompt.getByRole('button',{name:'Report to J2'}).click();
  await expect(prompt).toHaveCount(0);
  const outcome = await page.evaluate(() => {
    const g = window.CA.test.game();
    return [g.log.airReports.length, g.log.reports.length, g.sim.events.find(e=>e.kind==='air_result').t];
  });
  expect(outcome.slice(0,2)).toEqual([1,0]);
  await seek(outcome[2]-.25);
  await page.evaluate(() => window.CA.test.play());
  await expect(page.locator('.wf-toast:not(.hidden)')).toContainText('AIR-01 · OPFOR drone down');
  await page.evaluate(() => window.CA.test.pause());
  await button('exit').click();
  await page.locator('.wf-alert').getByRole('button',{name:'Review investigation'}).click();
  const investigation = page.locator('[data-air-case="AIR-01"]');
  await expect(investigation).toContainText('OPFOR drone down');
  await expect(investigation.locator('li')).toHaveCount(3);
  await seek(outcome[2]-1);
  await expect(investigation).not.toContainText('OPFOR drone down');
  await seek(contact.t-1);
  await expect(investigation).toHaveCount(0);
  expect(errors).toEqual([]);
  console.log('PASS sensor console, overlapping passes, commercial delivery, imagery, air reports and saved watches');
} finally {
  await browser.close();
}
