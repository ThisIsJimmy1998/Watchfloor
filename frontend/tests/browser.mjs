// Play the start of a watch in a real browser against a local instance (the typed briefing, the four steps, the
// playback speeds, a watch saved, left, gone back to, exported and imported, and the rest of the watch):
//   python -m watchfloor.continuous_server &    then    npm run test:browser
// An isolated browser context owns the test save. Set WATCHFLOOR_URL to test another address and
// WATCHFLOOR_CHROME to use an installed Chrome instead of Playwright's own Chromium.
import { chromium, expect as baseExpect } from '@playwright/test';
import { accessList, isSatellite, isRadar, sensorsOf, MODE_TEXT } from '../src/sensors.js';
import { simulate, satelliteStatus, passEffects, siteState, lookAt, supportOf } from '../src/game.js';
import { assess } from '../src/scoring.js';
import { UNDETERMINED, answerKey } from '../src/target-data.js';
import { truthAt, isMoving, SEARCH, searchKind, motionOf } from '../src/tracks.js';
import { km } from '../src/geo.js';
import { sightOf } from '../src/blue-sight.js';
import { toLocal } from '../src/world-frame.js';

// Software WebGL is slow to start on a build machine: give every check time.
const expect = baseExpect.configure({timeout: 90_000});
const poll = check => expect.poll(check, {timeout: 90_000});
const url = process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8765/';
const chrome = process.env.WATCHFLOOR_CHROME;
const browser = await chromium.launch(chrome
  ? {executablePath: chrome, args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--no-sandbox']}
  : {args: ['--enable-unsafe-swiftshader']});
try {
  const context = await browser.newContext({viewport: {width: 1366, height: 820}});
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);
  const button = name => page.getByRole('button', {name, exact: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const loaded = page.waitForResponse(r => r.url().endsWith('/api/world'));
  await page.goto(url);
  const world = await (await loaded).json();
  const state = () => page.evaluate(() => window.CA.test.state());
  const log = () => page.evaluate(() => { const g = window.CA.test.game(); return {orders: g.log.orders.length, shots: g.log.shots, reports: g.log.reports.map(r => ({id: r.id, action: r.action, type: r.type, status: r.delivery?.status}))}; });

  // 1. The briefing is the exercise's own, and the clock starts when the analyst enters the watch.
  const briefing = page.getByRole('dialog', {name: 'Operation Coral Sentry mission briefing'});
  await expect(briefing).toBeVisible();
  for (const speaker of world.briefing.speakers) await expect(briefing.getByRole('button', {name: new RegExp(speaker.name)})).toBeVisible();
  // The briefers do not speak and their faces do not move: each one's words are typed into the transmission as
  // if said. The whole sentence is on the page from the first moment for a screen reader; a click shows the rest
  // of the line at once, a second press goes on, and Play briefing takes it through by itself.
  const cast = page.locator('.wf-cast'), line = cast.locator('.cast-line'), said = () => line.locator('.tx-said').textContent();
  await button('Play briefing').waitFor();
  await expect(cast.locator('canvas')).toHaveCount(0);
  expect(await page.evaluate(() => !!window.speechSynthesis?.speaking || !!window.speechSynthesis?.pending)).toBe(false);
  await expect(cast.locator('h2')).toHaveText(world.briefing.speakers[0].name);
  await expect(cast.locator('.cast-role span')).toHaveText(world.briefing.speakers[0].role);
  await expect(line.locator('.tx-whole')).toHaveText(world.briefing.speakers[0].line);
  await expect(line.locator('.tx-seen')).toHaveAttribute('aria-hidden', 'true');
  // Start the timing assertion from a fresh transmission even when loading
  // the WebGL scene took longer than the first speaker's entire line.
  await cast.locator('[data-chapter="0"]').click();
  await expect(cast).toHaveAttribute('data-typing', 'true');
  await poll(async () => (await said()).length).toBeGreaterThan(8);
  const partly = await said();
  expect(world.briefing.speakers[0].line.startsWith(partly) && partly.length < world.briefing.speakers[0].line.length).toBe(true);
  await expect(cast.locator('.cast-live span')).toHaveText('RECEIVING');
  await line.click();                                                               // a click shows the whole line; it does not move on
  await expect(cast).toHaveAttribute('data-typing', 'false');
  expect(await said()).toBe(world.briefing.speakers[0].line);
  await expect(cast.locator('h2')).toHaveText(world.briefing.speakers[0].name);
  await page.keyboard.press('Enter');                                               // the line is whole: this press goes on
  await expect(cast.locator('h2')).toHaveText(world.briefing.speakers[1].name);
  await expect(cast).toHaveAttribute('data-typing', 'true');
  await page.keyboard.press('ArrowRight');                                          // the first press shows the rest of this line
  await expect(cast).toHaveAttribute('data-typing', 'false');
  await expect(cast.locator('h2')).toHaveText(world.briefing.speakers[1].name);
  await button('Play briefing').click();                                            // and from here it runs through by itself
  await expect(button('Stop briefing')).toBeVisible();
  await expect(cast.locator('h2')).toHaveText(world.briefing.speakers[2].name);
  await button('Stop briefing').click();
  await expect(button('Play briefing')).toBeVisible();
  await page.getByRole('button', {name: /SKIP TO LIVE EXERCISE/}).click();
  await expect(briefing).toBeHidden();
  await poll(async () => (await state()).webgl).toBe(true);
  expect((await state()).rate).toBe(1);
  await page.keyboard.press('p');
  await poll(async () => (await state()).t).toBeGreaterThan(0);
  expect((await state()).playing).toBe(true);
  // Freeze only through the test harness for reproducible frames and exact saved times.
  await page.evaluate(() => window.CA.test.pause());
  // The globe's weather is the exercise's own field over the whole Earth, worked out on the graphics card: read
  // back, it is the rules' density() to the last step an 8-bit texel can hold, inside the forecast area and out.
  await poll(async () => (await page.evaluate(() => window.CA.test.weatherCheck(160)))?.points).toBe(160);
  const sky = await page.evaluate(() => window.CA.test.weatherCheck(160));
  expect(sky.worstInForecastArea).toBeLessThan(.006);
  expect(sky.worst).toBeLessThan(.006);
  expect((await state()).textures.clouds).toBe('seeded');
  await expect(page.locator('.wf-alert')).toContainText('The watch is yours');
  await expect(page.locator('.wf-alert')).toContainText('1 Requirements, 2 Tasking & Sensors, 3 Imagery, 4 Report');

  // 1b. The watch in four steps, numbered in the order the work is done. Each opens the page the game already had
  // and says what is waiting there; the one that most needs the analyst is marked; nothing else has moved.
  await expect(button('Director camera')).toHaveCount(0);
  const steps = page.locator('.wf-dock .wf-step'), step = id => page.locator(`.wf-step[data-step=${id}]`);
  await expect(steps).toHaveCount(4);
  expect(await steps.evaluateAll(list => list.map(b => b.querySelector('i').textContent + ' ' + b.querySelector('.wf-step-name').textContent)))
    .toEqual(['1 Requirements', '2 Tasking & Sensors', '3 Imagery', '4 Report']);
  const open0 = world.pirs.filter(p => p.issued === 0).length;
  await expect(step('requirements').locator('small')).toHaveText(open0 + ' open');
  await expect(step('sensors')).toHaveCount(0);
  await expect(step('tasking').locator('small')).toHaveText(/^(next \d{4}Z|.+ in reach|no access)$/);
  await expect(step('imagery').locator('small')).toHaveText('none waiting');
  await expect(step('report').locator('small')).toHaveText(/^due \d{4}Z$/);
  // the requirements are open in the panel and so have been read: with nothing tasked, tasking is next
  await expect(step('requirements')).toHaveClass(/open/);
  if (!/in reach/.test(await step('tasking').locator('small').textContent())) await expect(step('tasking')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.wf-step[aria-current=step]')).toHaveCount(1);
  await step('tasking').click();
  expect((await state()).tab).toBe('collection');
  await expect(page.locator('.wf-panel')).toContainText('Your collectors');
  await expect(page.locator('.wf-plan-targets [data-plan-pir]').first()).toBeVisible();
  await page.locator('[data-overview]').click();
  await expect(page.getByRole('dialog', {name: 'Operate a sensor'})).toBeVisible();
  await page.keyboard.press('Escape');
  await step('imagery').click();
  expect((await state()).tab).toBe('imagery');
  await step('report').click();
  const reports = page.getByRole('dialog', {name: 'File a report'});
  await expect(reports.locator('.wf-report-list button')).toHaveCount(open0);
  await reports.locator('.wf-report-list button').first().click();
  await expect(page.getByRole('dialog', {name: /^Report · PIR-/})).toBeVisible();   // the report desk the requirement's own button opens
  await page.keyboard.press('Escape');
  await step('requirements').click();
  expect((await state()).tab).toBe('requirements');
  // every way in that was there before is still there
  for (const name of ['Task an aircraft', 'Operate a sensor', 'Blue hangar', 'OPFOR sites', 'Map layers and alerts', 'Mission brief', 'Outbrief and score']) expect(await page.getByRole('button', {name, exact: true}).count()).toBeGreaterThan(0);
  for (const tab of ['PIRs', 'Collect', 'Imagery', 'Threat', 'Log']) await expect(page.locator('.wf-panel-tabs').getByRole('button', {name: tab, exact: true})).toBeVisible();

  // 1c. The playback speeds are 1, 10, 50, 100 and 1000 times, and a new watch runs at 1×.
  expect(await page.locator('.wf-rates button').allTextContents()).toEqual(['1×', '10×', '50×', '100×', '1000×']);
  expect((await state()).rate).toBe(1);
  await expect(button('1 times speed')).toHaveAttribute('aria-pressed', 'true');

  // 2. Requirements are listed; a PIR opens an information brief before moving to the collection plan.
  const first = world.pirs.filter(p => p.issued === 0).sort((a, b) => a.priority - b.priority)[0];
  await expect(page.locator('.wf-pir-card').first()).toBeVisible();
  const firstCard = page.locator(`.wf-pir-card[data-pir="${first.id}"]`);
  await expect(firstCard.locator('.wf-pir-heading b')).toHaveText(first.id);
  await expect(firstCard.locator('.wf-priority')).toHaveText('Priority ' + first.priority);
  await firstCard.click();
  const requirement = page.getByRole('dialog', {name: new RegExp('^' + first.id)});
  await expect(requirement).toContainText(first.question);
  // a requirement whose subject is under way comes with its last report and the estimate reckoned from it
  if (isMoving(world, first)) {
    await expect(requirement).toContainText('Subject under way. Last reported ');
    await expect(requirement).toContainText('Your estimate at D1 0000Z');
  }
  await expect(requirement.locator('.wf-pir-details')).toContainText('Reporting window');
  await expect(requirement.locator('.wf-pir-details')).toContainText('No report filed');
  await expect(requirement.locator('.tk-asset,[data-sensor],[data-task],.tk-passes')).toHaveCount(0);
  await requirement.locator('[data-plan-pir]').click();
  expect((await state()).tab).toBe('collection');
  await expect(page.locator('.wf-plan .wf-req-body')).toHaveAttribute('data-pir', first.id);
  if (isMoving(world, first)) await expect(requirement.locator('.tk-option').first()).toContainText('sensor reaches');
  await expect(requirement.locator('.tk-asset')).toHaveCount(7);
  const limits = requirement.locator('.tk-plan details').first();
  await limits.locator('summary').click();
  await expect(limits).toContainText('m per pixel');
  await limits.locator('summary').click();
  await requirement.locator('[data-jump="windows"]').click();
  await expect(requirement.locator('.tk-passes tbody tr').first()).toBeInViewport();
  await requirement.locator('[data-jump="aircraft"]').click();
  await expect(requirement.locator('.tk-passes tbody tr').first()).toBeVisible();
  // Keep the report as the satellite's cue until the manual hunt in 4b.
  // On a later pass an automatic crew search may already have found it.
  const manualSearch = isMoving(world, first);
  await requirement.locator(manualSearch ? '.tk-option button[data-hold]:enabled' : '.tk-option button:enabled').first().click();
  await poll(async () => (await log()).orders).toBe(1);
  await expect(page.locator('.wf-toast')).toContainText('tasked to ' + first.id);
  await page.keyboard.press('Escape');

  // 2a. Blue's own airfields. An aircraft on the ground has a picture: the view from its turret where it waits (on
  // the holding pad when it is ready, on its stand when it is not), level and ahead, with nothing to collect. One with
  // radar-only collector has a non-recordable airfield view. The aircraft just tasked, if it was on the ground, moves
  // onto the runway at the minute its order takes effect, rolls, and leaves the ground, seen through the same camera.
  {
    const console38 = page.getByRole('dialog', {name: 'Sensor console'}), status38 = console38.locator(".cam-flight");
    await button('100 times speed').click();
    const read38 = () => page.evaluate(() => { const s = window.CA.test.sensor()?.sight(); return s && {ok: s.ok, forced: !!s.forced, free: s.free && {...s.free}, phase: s.flight?.phase, ground: s.flight?.ground, agl: s.flight?.agl, chosen: !!s.chosen}; });
    await page.evaluate(() => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.pause(); window.CA.test.openCamera('MQ9-3'); });
    await expect(console38).toBeVisible();
    await expect(status38).toContainText(/Holding short of runway (09|27) · ready|Parked at Antonio Bautista Air Base|In repair/);
    const liveLabel = console38.locator('.cam-subject strong');
    await expect(liveLabel).toHaveText('Paused');
    await page.evaluate(() => window.CA.test.play());
    await expect(liveLabel).toHaveText('Live');
    await expect(liveLabel).toHaveCSS('color', 'rgb(255, 98, 94)');
    expect(await liveLabel.evaluate(node => {
      const dot = getComputedStyle(node, '::before');
      return dot.backgroundColor === getComputedStyle(node).color && parseFloat(dot.width) > 0;
    })).toBe(true);
    await page.evaluate(() => window.CA.test.pause());
    await expect(liveLabel).toHaveText('Paused');
    await expect(console38.locator('[data-action=shutter]')).toBeDisabled();
    const parked38 = await read38();
    expect((await state()).rate).toBe(1);
    await poll(() => page.evaluate(() => CA.test.sensor().stats().traffic)).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(button('Return to map')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(console38).toBeVisible();
    expect(parked38.forced && parked38.ground && ['hold', 'parked'].includes(parked38.phase)).toBe(true);
    // A passing visitor can lift the automatic gaze above its resting pitch.
    // Use this watch's frozen traffic and time even on a slow first frame.
    const parkedMoment = await page.evaluate(() => ({t:CA.test.state().t, orders:CA.test.game().log.orders}));
    const ramp = sightOf(world,simulate(world,{orders:parkedMoment.orders}),world.assets.find(a=>a.id==='MQ9-3'),
      parkedMoment.t,{airfield:true,size:{width:1366,height:820}});
    expect(parked38.free.agl).toBeLessThan(2);
    expect(Math.abs(parked38.free.pitch - ramp.free.pitch)).toBeLessThan(.01);
    expect(Math.abs(parked38.free.yaw - ramp.free.yaw)).toBeLessThan(.01);
    // A click alone must slew the turret, even before take-off.
    await console38.locator('[data-action=right]').click();
    await poll(async () => Math.abs((await read38()).free.yaw - parked38.free.yaw)).toBeGreaterThan(.5);
    await console38.locator('[data-action=left]').click();
    await poll(async () => Math.abs((await read38()).free.yaw - parked38.free.yaw)).toBeLessThan(.5);
    // the operator's hands work on the ground: the turret turns, and R lets it go again
    await page.evaluate(() => window.CA.test.sensor().steer({from: {u: .5, v: .5}, to: {u: .3, v: .5}}));
    // A drag through 20% of the frame slews 20% of the current lens angle.
    // The automatic traffic view can have zoomed in before the first click.
    await poll(async () => {
      const {yaw} = (await read38()).free;
      return Math.abs((yaw - parked38.free.yaw - .2 * parked38.free.fov + 540) % 360 - 180);
    }).toBeLessThan(.05);
    await page.keyboard.press('r');
    await poll(async () => Math.abs((await read38()).free.yaw - parked38.free.yaw) < .5).toBe(true);
    await page.locator('.wf-camera [data-action=exit]').click();
    await expect(console38).toBeHidden();
    expect((await state()).rate).toBe(1);
    await expect(button('1 times speed')).toHaveAttribute('aria-pressed', 'true');
    await button('100 times speed').click();
    await page.evaluate(() => window.CA.test.openCamera('RQ180-1'));
    await expect(console38.locator('.cam-subject strong')).toHaveText('Airfield view');
    await expect(console38.locator('[data-action=shutter]')).toBeDisabled();
    await expect(status38).toContainText(/Holding short of runway|Parked at Andersen|Queued for runway/);
    const speed = console38.locator('[data-action=speed]'), speeds = console38.locator('.cam-speeds');
    await expect(console38.locator('[data-action=slower],[data-action=faster]')).toHaveCount(0);
    await speed.click();
    expect(await speeds.locator('button').allTextContents()).toEqual(['1×','10×','50×','100×','1000×']);
    await expect(speeds.locator('[aria-pressed=true]')).toHaveText('1×');
    await page.keyboard.press('Escape');
    await expect(speeds).toBeHidden();
    await expect(button('Return to map')).toHaveCount(0);
    await speed.click();
    // WebKit can focus the console itself between pointerdown and click.
    await console38.focus();
    await expect(speeds).toBeVisible();
    await speeds.locator('[data-rate="50"]').click();
    await expect(speed).toHaveText('50×');
    await expect(speeds).toBeHidden();
    await expect(console38.locator('.cam-subject strong')).toHaveText('Airfield view');
    expect((await state()).rate).toBe(50);
    await expect(page.locator('.wf-rates button.active')).toHaveText('50×');
    // A direct switch keeps the rate. A fresh map entry resets even an airborne feed.
    await console38.locator('[data-action=source]').click();
    const airborne = world.assets.find(a => a.id === 'RQ4-1');
    await button('Open ' + airborne.name).click();
    await expect(speed).toHaveText('50×');
    expect((await state()).rate).toBe(50);
    await console38.locator('[data-action=exit]').click();
    await expect(console38).toBeHidden();
    expect((await state()).rate).toBe(50);
    await expect(button('50 times speed')).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => window.CA.test.openCamera('RQ4-1'));
    await expect(speed).toHaveText('1×');
    expect((await state()).rate).toBe(1);
    await console38.locator('[data-action=exit]').click();
    await button('100 times speed').click();
    const go38 = await page.evaluate(() => { const g = window.CA.test.game(), o = g.log.orders[0], rec = g.sim.aircraft.get(o.asset), row = rec.timeline.find(r => r.launchedAt != null);
      return {asset: o.asset, off: row?.launchedAt ?? null, camera: window.CA.test.world().assets.find(a => a.id === o.asset).sensors.some(x => x.mode === 'EO')}; });
    if (go38.off != null && go38.camera) {
      await page.evaluate(({id, t}) => { window.CA.test.seek(t); window.CA.test.openCamera(id); }, {id: go38.asset, t: go38.off + 6});
      await expect(console38).toBeVisible();
      await expect(status38).toContainText('entering runway');
      expect((await read38()).ground).toBe(true);
      await page.evaluate(t => window.CA.test.seek(t), go38.off + 48);
      await expect(status38).toContainText(/Take-off roll, runway|Airborne/);
      await page.evaluate(t => window.CA.test.seek(t), go38.off + 120);
      await expect(status38).toContainText(/Airborne|Climbing/);
      const up38 = await read38();
      expect(up38.forced && !up38.ground && up38.agl > 30 && up38.free.alt > 30 && !up38.chosen).toBe(true);
      await page.evaluate(t => CA.test.seek(t), go38.off + 295);
      await expect(console38.locator('.cam-transit')).toBeVisible();
      const offline = await page.evaluate(() => CA.test.sensor().stats());
      expect(offline).toMatchObject({feed:'transit', renderer:false});
      expect(await read38()).toBeNull();
      const beforeWait = (await log()).shots.length;
      await page.keyboard.press('Space');
      await page.keyboard.press('h');
      await page.evaluate(t => CA.test.seek(t), go38.off + 380);
      await expect(console38.locator('.cam-transit')).toBeVisible();
      expect(await page.evaluate(() => CA.test.sensor().stats().frames)).toBe(offline.frames);
      expect((await log()).shots.length).toBe(beforeWait);
      await page.locator('.wf-camera [data-action=exit]').click();
      await expect(console38).toBeHidden();
    }
    await page.evaluate(() => window.CA.test.hold({passes: 'all', events: true}));
  }

  // The OPFOR site reference has a 3D scene for each HQ-9B battery and each laser site.
  await button('OPFOR sites').click();
  const sites = page.getByRole('dialog', {name: 'OPFOR sites'});
  await expect(sites.locator('canvas')).toBeVisible();
  await expect(sites.locator('nav button')).toHaveCount(6);
  await expect(sites.locator('.sites-caption h3')).toContainText('HQ-9B');
  await expect(sites.locator('.sites-state')).toContainText('of 4 launchers erected');
  await sites.locator('nav button').nth(3).click();
  await expect(sites.locator('.sites-caption h3')).toContainText('Laser');
  await expect(sites.locator('.sites-state')).toContainText(/Beam o(n|ff)|Domes parked/);
  await page.keyboard.press('Escape');
  await expect(sites).toBeHidden();

  // The live watch keeps running while the menu is open.
  await page.evaluate(() => window.CA.test.play());
  await expect(page.locator('.wf-topnav')).not.toContainText('SAVE');
  await page.keyboard.press('Escape');
  await expect(button('Save game')).toBeVisible();
  const menuTime = (await state()).t;
  await button('Audio').click();
  await poll(async () => (await state()).t).toBeGreaterThan(menuTime);
  await button('Radio check').click();
  await expect(page.locator('.wf-mixer [role=status]')).toContainText('loud and clear');
  await page.keyboard.press('Escape');
  await button('Save game').click();
  await expect(page.getByLabel('Name of the new save')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  expect((await state()).playing).toBe(true);
  await page.evaluate(() => window.CA.test.pause());

  // 2b. Each speed button sets its speed.

  for (const rate of [1, 10, 50, 1000, 100]) { await button(rate + ' times speed').click(); expect((await state()).rate).toBe(rate); }

  // 2c. One continuous clock: the line under it says what is due next, METOC's next forecast and the time left;
  // the marks above the time bar are the issued requirements' LTIOVs and the forecasts; and nothing names a period.
  await expect(page.locator('[data-mode] + *')).toHaveText(/^Next due PIR-\d \d{4}Z, in \d+ h( \d+ min)? · METOC 0600Z · \d+ h( \d+ min)? left$/);
  expect((await page.locator('.wf-due-marks b').allTextContents()).sort()).toEqual([...world.meta.metoc_hours.filter(h => h).map(() => 'WX'), ...world.pirs.filter(p => p.issued === 0 && p.deadline <= world.duration).map(p => p.id)].sort());
  await expect(page.locator('.wf-shell')).not.toContainText(/reporting period|period \d of \d/i);
  await page.evaluate(() => window.CA.test.tab('threat'));
  await expect(page.locator('.wf-section-head small').first()).toHaveText(/^AS OF D1 \d{4}Z · FORECAST OF 0000Z · NEXT AT 0600Z$/);
  await expect(page.locator('.wf-shell')).not.toContainText(/(reporting|this|next|each|the) period|period \d/i);
  await page.evaluate(() => window.CA.test.tab('requirements'));

  // 3. Jumping ahead to a pass leaves the clock running.
  await page.evaluate(() => { window.CA.test.setRate(1); window.CA.test.play(); });
  await button('Run the clock to the next event that needs you').click();
  expect((await state()).playing).toBe(true);
  await page.evaluate(() => window.CA.test.pause());
  await expect(page.locator('.wf-alert strong')).not.toHaveText('The watch is yours');

  // Find a daylight pass of a national optical satellite that OPFOR leaves alone, and ride it.
  const orders = await page.evaluate(() => window.CA.test.game().log.orders);
  if (manualSearch) expect(orders[0].search).toBe(false);
  const quiet = simulate(world, {orders});
  let ride = null;
  // (of a fixed site: the frame, the zoom and the exposure of a site are what they always were)
  // (and of a requirement that is all in one place: one asked in two parts is played at the end, in a watch of its own)
  for (const pir of quiet.pirs.filter(p => p.issued === 0 && !isMoving(world, p) && !p.parts)) for (const pass of accessList(world, pir, 600, pir.deadline - 600)) {
    const sat = world.satellites.find(s => s.id === pass.sat);
    if (!isSatellite(sat) || !sat.national || pass.mode !== 'EO' || pass.dark || satelliteStatus(world, quiet, sat, pass.tca).down) continue;
    const fx = passEffects(world, quiet, sat, pir, pass);
    if (!fx.dazzle && (!ride || pass.tca < ride.pass.tca)) ride = {pir, pass, sat};
  }
  expect(ride, 'a usable optical pass').toBeTruthy();
  // And an access of a subject under way, later than that one, in which the subject is within the sensor's
  // steering of where dead reckoning puts it: the hunt of section 4b. (No fix is marked before it, so the
  // estimate the browser holds then is this replay's.)
  let hunt = null;
  for (const pir of quiet.pirs.filter(p => p.issued === 0 && isMoving(world, p) && !p.of)) for (const pass of accessList(world, pir, ride.pass.tca + 60, pir.deadline - 600)) {
    const sat = world.satellites.find(s => s.id === pass.sat);
    if (hunt || !isSatellite(sat) || !sat.national || pass.dark) continue;
    // An estimate can update during an access. Start at closest approach,
    // then try nearby seconds with the same 15 s margin at either end.
    const first = pass.start + 15, last = pass.end - 15;
    const centre = Math.min(last, Math.max(first, pass.tca));
    for (let dt = 0; !hunt && dt <= last - first; dt++) {
      for (const t of dt ? [centre - dt, centre + dt] : [centre]) {
        if (t < first || t > last) continue;
        const look = lookAt(world, quiet, sat, pir, t);
        if (!look.ok || look.dazzle || look.jam || look.cloud > .05 || satelliteStatus(world, quiet, sat, t).down) continue;
        const est = pir.aim(t), here = truthAt(world, pir, t), off = toLocal(est, here);
        if (km(est, here) < SEARCH[searchKind(sat)].steer - 3 && km(est, here) * 1000 > pir.extent_m) {
          hunt = {pir, pass, sat, t, off, est, here};
          break;
        }
      }
    }
  }
  expect(hunt, 'an access of a subject under way, with the subject in reach of the sensor').toBeTruthy();
  // Sit at the sensor before the access opens: it is on its way to the target across the one world, and the
  // shutter has nothing to take until the access is open.
  const aim = () => page.evaluate(() => { const s = window.CA.test.sensor()?.sight(); return s && {phase: s.aim.phase, cue: s.aim.cue?.id || null, chosen: s.chosen?.pir.id || null, field: s.field, steer: s.steer, at: s.at}; });
  // (The clock may have reached this very pass: the sensor is operated at the latest time, not in replay.)
  await page.evaluate(({t, sat}) => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.seek(t); window.CA.test.openCamera(sat); },
    {t: Math.max((await state()).high ?? (await state()).t, ride.pass.start - 40), sat: ride.sat.id});
  const sensor = page.getByRole('dialog', {name: 'Sensor console'});
  await expect(sensor).toBeVisible();
  await expect(sensor.getByRole('button', {name: /Wide view/})).toHaveCount(0);
  await expect(sensor.locator('.cam-modes')).toHaveCount(0);                          // a satellite carries one sensor: there is nothing to choose
  if ((await aim()).cue === ride.pir.id && !(await aim()).chosen) {
    await expect(sensor.locator('.cam-subject strong')).toHaveText('Cueing ' + ride.pir.id);
    await expect(sensor.locator('[data-action=shutter]')).toBeDisabled();
    expect((await aim()).phase).toBe('approach');
  }
  const picture = () => sensor.locator('canvas').evaluate(c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lo = 255, hi = 0;
    for (let i = 0; i < d.length; i += 4 * 97) { lo = Math.min(lo, d[i + 1]); hi = Math.max(hi, d[i + 1]); }
    return hi - lo;
  });
  await poll(picture).toBeGreaterThan(4);                 // sea and sky on the way in: still a picture
  // At the top of the pass it is holding the target, framed on the site.
  await page.evaluate(({t, pir}) => { window.CA.test.seek(t); }, {t: ride.pass.tca, pir: ride.pir.id});
  await poll(async () => (await aim()).chosen).toBe(ride.pir.id);
  await expect(sensor.locator('.cam-subject strong')).toContainText(ride.pir.id);
  await expect(sensor.locator('.cam-data')).toContainText('GSD');
  await expect(sensor.locator('.cam-data')).toContainText('AIM');
  await poll(async () => Math.round((await aim()).field)).toBe(Math.round(ride.pir.extent_m * Math.min(4, 3 * 1366 / 820) / 4));
  // Zoom is continuous down to the sensor's limit, the operator steers the aim, and R goes back to the target.
  const site = (await aim()).field;
  await page.keyboard.press('+');
  await poll(async () => (await aim()).field).toBeLessThan(site * .8);
  for (let i = 0; i < 30; i++) await page.keyboard.press('+');
  await expect(sensor.locator('[data-action=plus]')).toBeDisabled();
  const limit = (await aim()).field;
  expect(limit).toBeLessThan(site / 4);
  await page.keyboard.press('Shift+ArrowRight');
  await poll(async () => (await aim()).steer.x).toBeGreaterThan(limit * .03);
  await expect(sensor.locator('.cam-hint')).toContainText('R returns');
  const frame = await sensor.locator('canvas').boundingBox();
  await page.mouse.move(frame.x + frame.width * .5, frame.y + frame.height * .5);
  await page.mouse.down();
  await page.mouse.move(frame.x + frame.width * .4, frame.y + frame.height * .5, {steps: 4});
  await page.mouse.up();
  await poll(async () => (await aim()).steer.x).toBeGreaterThan(limit * .12);       // dragging the picture left looks further east
  for (let i = 0; i < 40; i++) await page.keyboard.press('-');
  await expect(sensor.locator('[data-action=minus]')).toBeDisabled();
  expect((await aim()).field).toBeGreaterThan(site * 4);
  await expect(sensor.locator('.cam-frame')).toBeVisible();                           // the frame the shutter will record
  await page.keyboard.press('r');
  await poll(async () => { const a = await aim(); return Math.round(a.field) === Math.round(site) && a.steer.x === 0 && a.steer.z === 0; }).toBe(true);
  await poll(() => page.evaluate(() => !window.CA.test.sensor().shown()?.slewing)).toBe(true);
  // The sky and the sea are functions of the watch time alone. Wind the watch back a quarter of an hour and
  // forward again while it is held: the same cloud, shadow and water are on the glass. (A few pixels of a hull's
  // wake are not the same after any seek, with or without weather: one sample in five hundred may differ.)
  const pixels = () => sensor.locator('canvas').evaluate(c => {
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, out = [];
    for (let i = 0; i < data.length; i += 4 * 113) out.push(data[i + 1]);
    return out;
  });
  const apart = (a, b) => a.length !== b.length ? 1 : a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0) / a.length;
  const still = async () => { let last = await pixels(); for (;;) { await page.waitForTimeout(700); const now = await pixels(); if (apart(now, last) === 0) return now; last = now; } };
  // When using the optional renderer, compare two completed native
  // frames. A cold lens may still be uploading the first scene when
  // the browser's placeholder has already been steady for 700 ms.
  const nativeLens = new URL(url).searchParams.get('unreal') === '1';
  const nativeStatus = () => page.evaluate(() => window.CA.test.sensor().stats());
  if (nativeLens) await poll(async () => (await nativeStatus()).nativeSettled).toBe(true);
  const held = await still(), heldAt = (await state()).t;
  const sampleId = nativeLens ? (await nativeStatus()).nativeSample : null;
  if (nativeLens) expect(sampleId).toBeGreaterThan(0);
  expect((await state()).playing).toBe(false);
  await page.evaluate(t => window.CA.test.seek(t), heldAt - 900);
  await poll(async () => apart(await pixels(), held)).toBeGreaterThan(.05);
  await page.evaluate(t => window.CA.test.seek(t), heldAt);
  await poll(async () => { const a = await aim(); return a.chosen === ride.pir.id && Math.round(a.field) === Math.round(site); }).toBe(true);
  if (nativeLens) {
    await poll(async () => (await nativeStatus()).nativeSettled).toBe(true);
    expect((await nativeStatus()).nativeSample).toBe(sampleId);
  }
  await poll(async () => apart(await pixels(), held)).toBeLessThan(.002);
  // Zoom in to look, and take the exposure from there: the sensor collects the whole site frame all the same.
  for (let i = 0; i < 6; i++) await page.keyboard.press('+');
  await poll(async () => (await aim()).field).toBeLessThan(site / 3);
  await expect(sensor.locator('.cam-hint')).toContainText('collects the whole');
  // the picture is drawn: not one flat colour
  await poll(picture).toBeGreaterThan(8);
  await page.keyboard.press(' ');
  await poll(async () => (await log()).shots.length).toBe(1);
  const shot = (await log()).shots[0];
  expect(shot.pir).toBe(ride.pir.id);
  expect(shot.asset).toBe(ride.sat.id);
  expect(shot.gsd).toBeGreaterThan(0);
  expect(shot.visible).toBeGreaterThanOrEqual(0);
  expect(shot.extent).toBe(ride.pir.extent_m);
  expect(shot.crop.zoom).toBe(1);                         // the site frame, as the rules have always known it, however closely the console was looking
  expect(shot.aim).toBeUndefined();
  expect(shot.visible).toBe(await page.evaluate(() => 1));        // a clear pass over an undefended strait: all of the evidence is in the frame collected
  await page.locator('.wf-camera [data-action=exit]').click();
  await expect(sensor).toBeHidden();

  // 4. The analyst exploits the image, then files a report that cites it.
  await page.evaluate(id => window.CA.test.openExploit(id), shot.id);
  const exploit = page.getByRole('dialog', {name: 'Image exploitation'});
  await expect(exploit).toBeVisible();
  await expect(exploit.locator('.ex-stage img')).toHaveJSProperty('complete', true);
  const sheets = exploit.locator('.ex-sheet fieldset');
  expect(await sheets.count()).toBeGreaterThanOrEqual(2);
  await exploit.getByRole('button', {name: /Record and open the report/}).click();
  await expect(exploit.locator('.ex-actions p')).toContainText('Answer every line');
  for (let i = 0; i < await sheets.count(); i++) await sheets.nth(i).getByLabel(UNDETERMINED).check();
  // Magnified, the part in view is drawn again from the exposure's record at the sensor's own sharpness,
  // down to the sensor's limit; the saved picture stays underneath.
  const box = await exploit.locator('.ex-view').boundingBox();
  await expect(exploit.locator('.ex-sharp')).toBeHidden();
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -160);
  await expect(exploit.locator('.ex-sharp')).toBeVisible();
  const drawn = await exploit.locator('.ex-sharp').evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lo = 255, hi = 0;
    for (let i = 0; i < d.length; i += 4 * 53) { lo = Math.min(lo, d[i + 1]); hi = Math.max(hi, d[i + 1]); } return {width: c.width, spread: hi - lo, share: c.getBoundingClientRect().width / c.parentElement.getBoundingClientRect().width}; });
  expect(drawn.width).toBeGreaterThan(400); expect(drawn.spread).toBeGreaterThan(8); expect(drawn.share).toBeLessThan(.5);
  for (let i = 0; i < 60; i++) await page.keyboard.press('+');
  await expect(exploit.locator('[data-in]')).toBeDisabled();                         // the sensor's limit: three screen pixels to a sample
  const most = parseFloat(await exploit.locator('.ex-zoom output').inputValue().catch(() => exploit.locator('.ex-zoom output').textContent()));
  expect(most).toBeGreaterThanOrEqual(12);
  await page.keyboard.press('0');
  await expect(exploit.locator('.ex-sharp')).toBeHidden();
  await exploit.locator('.ex-tools [data-measure]').click();
  await page.mouse.move(box.x + box.width * .4, box.y + box.height * .5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .6, box.y + box.height * .5, {steps: 4});
  await page.mouse.up();
  await expect(exploit.locator('.ex-overlay text')).toContainText(/\d\s?(m|km) · \d{3}°$/);        // a length on the ground and a true bearing
  await exploit.getByRole('button', {name: /Record and open the report/}).click();
  const desk = page.getByRole('dialog', {name: new RegExp('^Report · ' + ride.pir.id)});
  await expect(desk).toBeVisible();
  await expect(desk.locator('[data-file]')).toBeDisabled();
  await desk.locator('input[name=action][value=QUALIFY]').check({force: true});
  await expect(desk.locator(`input[name=cite][value="${shot.id}"]`)).toBeChecked();
  await desk.locator('input[name=reading][value=CONSISTENT]').check({force: true});
  await desk.locator('input[name=certainty][value=POSSIBLE]').check({force: true});
  await desk.locator('input[name=limit][value=single]').check();
  await desk.locator('input[name=channel]:not(:disabled)').first().check({force: true});
  await desk.locator('textarea[name=comment]').fill('One optical image. The worksheet could not settle what is there; a second look is needed.');
  await expect(desk.locator('.desk-delivery')).toBeVisible();
  await expect(desk.locator('.desk-message')).toContainText('INITIAL PHASE INTERPRETATION REPORT');
  await expect(desk.locator('.desk-message')).toContainText(shot.id);
  await desk.locator('[data-file]').click();
  await poll(async () => (await log()).reports.length).toBe(1);
  expect((await log()).reports[0]).toMatchObject({action: 'QUALIFY', type: 'IPIR'});

  // 4b. A subject under way. The satellite is cued to the estimate; the cue is drawn over the glass and is no
  // part of the picture; the operator steers to the subject, takes it, and marks the fix; the estimate is then
  // reckoned from the fix, and the desk asks the course and the speed.
  await expect(desk).toBeHidden();
  await page.evaluate(({t, sat, pir}) => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.seek(t); window.CA.test.openCamera(sat, pir); }, {t: hunt.t, sat: hunt.sat.id, pir: hunt.pir.id});
  await expect(sensor).toBeVisible();
  await poll(async () => (await aim())?.chosen).toBe(hunt.pir.id);
  await poll(() => page.evaluate(() => !window.CA.test.sensor().shown()?.slewing)).toBe(true);
  const cued = await aim();
  expect(km(cued.at, hunt.est)).toBeLessThan(.05);                                    // aimed at the estimate
  expect(km(cued.at, hunt.here) * 1000).toBeGreaterThan(hunt.pir.extent_m);          // which is not where the subject is
  await expect(sensor.locator('.cam-data')).toContainText(/EST report of \d{4}Z · [\d.]+ h old · within \d+ km/);
  const cue = sensor.locator('svg.cam-cue');
  await expect(cue).toBeVisible();
  await expect(cue.locator('.ring')).toHaveCount(1);
  await expect(cue.locator('text').last()).toContainText(/^EST .* · ±\d+ km$/);
  await page.keyboard.press('c');
  await expect(cue).toBeHidden();
  await page.keyboard.press('c');
  await expect(cue).toBeVisible();
  await expect(sensor.locator('[data-action=fix]')).toBeDisabled();                   // nothing to mark a fix on yet
  // Steer to the subject. A satellite's picture is north up: the metres east and south are the drag.
  const glass = await sensor.locator('canvas').boundingBox(), scale = glass.width / cued.field;
  let left = {x: hunt.off.x * scale, y: hunt.off.z * scale};
  while (Math.hypot(left.x, left.y) > 2) {
    const step = Math.min(1, .4 * glass.height / Math.hypot(left.x, left.y)), dx = left.x * step, dy = left.y * step;
    await page.mouse.move(glass.x + glass.width / 2 + dx / 2, glass.y + glass.height / 2 + dy / 2);
    await page.mouse.down();
    await page.mouse.move(glass.x + glass.width / 2 - dx / 2, glass.y + glass.height / 2 - dy / 2, {steps: 4});
    await page.mouse.up();
    left = {x: left.x - dx, y: left.y - dy};
  }
  await poll(async () => km((await aim()).at, hunt.here)).toBeLessThan(.6);
  await poll(() => page.evaluate(() => !window.CA.test.sensor().shown()?.slewing)).toBe(true);
  await page.keyboard.press(' ');
  await poll(async () => (await log()).shots.length).toBe(2);
  const found = (await log()).shots[1];
  expect(found.pir).toBe(hunt.pir.id);
  expect(found.visible).toBeGreaterThan(.9);                                         // the subject is in the frame collected
  expect(km(found.ref, hunt.est)).toBeLessThan(.05);                                 // laid out about the estimate of the moment
  expect(Math.hypot(found.aim.x - hunt.off.x, found.aim.z - hunt.off.z)).toBeLessThan(700);
  expect(found.frame).toMatch(/^(site|open):/);
  // Mark the fix on the exposure just taken: F, then a click on the subject in the picture.
  await expect(sensor.locator('[data-action=fix]')).toBeEnabled();
  await page.keyboard.press('f');
  await expect(sensor.locator('.cam-hint')).toContainText('Click the subject');
  await page.mouse.click(glass.x + glass.width / 2, glass.y + glass.height / 2);
  const fixes = () => page.evaluate(() => window.CA.test.game().log.fixes);
  await poll(async () => (await fixes()).length).toBe(1);
  const fix = (await fixes())[0];
  expect(fix).toMatchObject({pir: hunt.pir.id, shot: found.id, at: found.t});
  expect(km(fix, hunt.here)).toBeLessThan(1.5);
  await expect(sensor.locator('.cam-data')).toContainText(/EST fix of \d{4}Z/);
  expect(km(await page.evaluate(({id, t}) => { const e = window.CA.test.game().sim.pirs.find(p => p.id === id).aim(t); return {lat: e.lat, lon: e.lon}; }, {id: hunt.pir.id, t: hunt.t}), fix)).toBeLessThan(.2);
  await page.locator('.wf-camera [data-action=exit]').click();
  await expect(sensor).toBeHidden();
  // Surface must obey the same standby rule as the sensor button.
  await page.evaluate(() => window.CA.test.select('MQ4C-1'));
  await expect(page.locator('.wf-selected-feed')).toHaveText('Standby');
  await page.evaluate(() => window.CA.test.setView('surface'));
  await expect(sensor.locator('.cam-transit')).toBeVisible();
  expect(await page.evaluate(() => CA.test.sensor().stats())).toMatchObject({renderer:false, feed:'transit', frames:0});
  await sensor.locator('[data-action=exit]').click();
  await expect(sensor).toBeHidden();
  // On the desk the exposure carries its fix, and the worksheet of a subject under way asks its course and speed.
  await page.evaluate(id => window.CA.test.openExploit(id), found.id);
  await expect(exploit).toBeVisible();
  await expect(exploit.locator('.ex-track')).toContainText(`Fix marked on ${found.id}`);
  await expect(exploit.locator('.ex-overlay g text')).toHaveText('FIX');
  await expect(exploit.locator('.ex-sheet fieldset[data-observable=course] legend')).toContainText('Course');
  await expect(exploit.locator('.ex-sheet fieldset[data-observable=speed] legend')).toContainText('Speed');
  await exploit.locator('.ex-tools [data-unfix]').click();
  await poll(async () => (await fixes()).length).toBe(2);                            // a withdrawal is a record too
  await expect(exploit.locator('.ex-track')).toContainText('No fix is marked');
  await exploit.locator('.ex-tools [data-fix]').click();
  const stage = await exploit.locator('.ex-stage').boundingBox();
  await page.mouse.click(stage.x + stage.width / 2, stage.y + stage.height / 2);    // the exposure was centred on the subject
  await poll(async () => (await fixes()).length).toBe(3);
  expect(km((await fixes())[2], hunt.here)).toBeLessThan(1.5);
  await expect(exploit.locator('.ex-track')).toContainText(`Fix marked on ${found.id}`);
  await page.keyboard.press('Escape');
  await expect(exploit).toBeHidden();

  // 4c. A choice of sensor. The aircraft tasked in step 2 carries more than one. On station its console offers
  // them, M steps through them, the picture and the data follow, and an exposure is taken in the sensor chosen
  // and drawn again in it on the desk.
  const flown = await page.evaluate(() => { const g = window.CA.test.game(), o = g.log.orders[0]; return {asset: o.asset, on: g.sim.events.find(e => e.asset === o.asset && e.kind === 'on_station')?.t}; });
  const carrier = world.assets.find(a => a.id === flown.asset), carried = sensorsOf(carrier).map(x => x.mode);
  expect(carried.length, `${carrier.name} carries a choice of sensors`).toBeGreaterThan(1);
  expect(carried.some(isRadar) && carried.some(m => !isRadar(m))).toBe(true);
  expect(flown.on, 'it reaches its station').toBeGreaterThan(0);
  await page.evaluate(t => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.seek(t); }, Math.max(flown.on + 240, hunt.t + 60));
  // An aircraft's turret lifts off the ground. The globe's own first-person view of an aircraft that carries a camera
  // is that camera turned ahead to the horizon; Page Up lifts the line of sight, the arrows look round, and nothing
  // can be collected until R has put it back on the ground it was cued to. A radar has no such view.
  await page.evaluate(id => { window.CA.test.select(id); window.CA.test.setView('surface'); }, flown.asset);
  await expect(sensor).toBeVisible();
  // Looking ahead follows playback, including a test freeze or a replay.
  const aheadStatus = await sensor.locator('.cam-clock small').textContent();
  expect(['Paused', 'Live', 'Replay']).toContain(aheadStatus);
  await expect(sensor.locator('.cam-subject strong')).toHaveText(aheadStatus);
  await expect(sensor.locator('.cam-data')).toContainText('ahead');
  await expect(sensor.locator('.cam-data')).toContainText(/HORIZON \d+ km|GROUND \d+ km/);
  await expect(sensor.locator('[data-action=shutter]')).toBeDisabled();
  await expect(sensor.locator('.cam-hint')).toContainText('Shutter available on a target');
  const pitchOf = async () => Number((await sensor.locator('.cam-data').innerText()).match(/PITCH\s*([+−])([\d.]+)°/).slice(1).join('').replace('−', '-').replace('+', ''));
  await poll(pitchOf).toBeLessThan(-4);                                              // the horizon is below level from up here
  const level = await pitchOf();
  await page.keyboard.press('PageUp');
  await poll(pitchOf).toBeGreaterThan(level + 1);
  // The pitch slider beside the zoom slider is a readout and a control: level at the top of its track, straight down
  // at the bottom. It follows the keys, and moving it moves the line of sight.
  const slider = sensor.locator('.cam-pitch'), sliderAt = async () => Number((await slider.locator('span').innerText()).replace('−', '-').replace('°', ''));
  await expect(slider).toBeVisible();
  await poll(async () => Math.abs(await sliderAt() - await pitchOf())).toBeLessThan(.6);
  await slider.locator('input').focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');                  // a degree each
  await poll(pitchOf).toBeLessThan(level - .5);
  await poll(async () => Math.abs(await sliderAt() - await pitchOf())).toBeLessThan(.6);
  await slider.locator('[data-action=up]').click();
  for (let i = 0; i < 12; i++) await page.keyboard.press('PageUp');                    // the keys go above level; the track ends at it
  await poll(pitchOf).toBeGreaterThan(5);
  await expect(slider.locator('input')).toHaveValue('90');
  await expect(slider.locator('span')).toHaveText(/^\+\d+°$/);
  for (let i = 0; i < 3; i++) await page.keyboard.press('PageDown');
  for (let i = 0; i < 4; i++) await page.keyboard.press('Shift+ArrowRight');           // each a sixteenth of the lens's field
  await expect(sensor.locator('.cam-data')).toContainText('right');
  // the glass shows a sky over a sea: the top of the picture is not the colour of its foot
  const tones = await sensor.locator('canvas').evaluate(c => { const x = c.getContext('2d'), at = v => [...x.getImageData(c.width >> 1, Math.round(c.height * v), 1, 1).data].slice(0, 3); return [at(.04), at(.96)]; });
  expect(Math.abs(tones[0][2] - tones[1][2]) + Math.abs(tones[0][0] - tones[1][0])).toBeGreaterThan(12);
  // R swings the turret back onto the ground; with the camera still chosen, H turns it ahead again
  await page.keyboard.press('r');
  await expect(sensor.locator('.cam-data')).toContainText('GSD');
  await expect(sensor.locator('[data-action=ahead]')).toBeEnabled();
  await expect(slider).toBeVisible();                                                // on a target it reads the look's own depression
  await poll(sliderAt).toBeLessThan(-8);
  await page.keyboard.press('h');
  await expect(sensor.locator('.cam-subject strong')).toHaveText(aheadStatus);
  await page.locator('.wf-camera [data-action=exit]').click();
  await expect(sensor).toBeHidden();
  await page.evaluate(id => window.CA.test.openCamera(id), flown.asset);
  await expect(sensor).toBeVisible();
  const using = () => page.evaluate(() => window.CA.test.sensor()?.sight()?.look.mode || null);
  await poll(using).not.toBe(null);
  await expect(sensor.locator('.cam-modes button')).toHaveCount(carried.length);
  const opened = await using();
  expect(isRadar(opened)).toBe(false);                                               // it opens on its camera, as it always did
  await expect(sensor.locator('.cam-modes button[aria-pressed=true]')).toHaveAttribute('data-mode', opened);
  const stepped = [opened];
  for (let i = 0; i < carried.length && !isRadar(stepped.at(-1)); i++) {
    const before = stepped.at(-1);
    await page.keyboard.press('m');
    await poll(using).not.toBe(before);
    stepped.push(await using());
  }
  const radar = stepped.at(-1);
  expect(isRadar(radar), `M stepped ${stepped.join(' → ')}`).toBe(true);
  await expect(sensor.locator('.cam-modes button[aria-pressed=true]')).toHaveAttribute('data-mode', radar);
  await expect(sensor.locator('.cam-data')).toContainText(MODE_TEXT[radar]);
  await expect(sensor.locator('.cam-data')).toContainText('CLOUD n/a');
  await expect(sensor).toHaveAttribute('data-mode', radar);
  await poll(picture).toBeGreaterThan(8);                                             // a radar picture, not a blank
  // back to the camera with the control itself, then to the radar again
  await sensor.locator(`.cam-modes button[data-mode="${opened}"]`).click();
  await poll(using).toBe(opened);
  await sensor.locator(`.cam-modes button[data-mode="${radar}"]`).click();
  await poll(using).toBe(radar);
  await poll(() => page.evaluate(() => !window.CA.test.sensor().shown()?.slewing)).toBe(true);
  await expect(sensor.locator('[data-action=shutter]')).toBeEnabled();
  await page.keyboard.press(' ');
  await poll(async () => (await log()).shots.length).toBe(3);
  const chosen = (await log()).shots[2];
  expect(chosen).toMatchObject({asset: flown.asset, mode: radar, cloud: 0, dark: false});
  expect(chosen.fx.ccd).toBe(false);                                                 // a radar picture is never one of camouflage
  await page.locator('.wf-camera [data-action=exit]').click();
  await expect(sensor).toBeHidden();
  await page.evaluate(id => window.CA.test.openExploit(id), chosen.id);
  await expect(exploit).toBeVisible();
  await expect(exploit.locator('.ex-facts')).toContainText(MODE_TEXT[radar]);
  await expect(exploit.locator('.ex-facts')).toContainText('not a factor');           // cloud, to a radar
  await expect(exploit.locator('.ex-stage img')).toHaveJSProperty('complete', true);
  const desk3 = await exploit.locator('.ex-view').boundingBox();
  await page.mouse.move(desk3.x + desk3.width * .5, desk3.y + desk3.height * .5);
  for (let i = 0; i < 5; i++) await page.mouse.wheel(0, -160);
  await expect(exploit.locator('.ex-sharp')).toBeVisible();                           // drawn again from the record, in the mode it was taken in
  await page.keyboard.press('Escape');
  await expect(exploit).toBeHidden();

  // 4d. Saving the watch. A save is made at any moment with Ctrl+S or from the game menu, named, listed with the
  // autosave, exported as text and imported again; and a watch gone back to, played the same way, is the same watch.
  const tools = () => page.evaluate(() => { const s = window.CA.test.saves, now = s.now(); return {t: now.t, high: now.high_water, log: JSON.stringify(now.log), saves: s.store.list().map(x => ({id: x.id, name: x.name, high: x.high_water}))}; });
  const savesDialog = page.getByRole('dialog', {name: 'Load game'}), rows = savesDialog.locator('.wf-save:not(.auto)');
  const outbriefText = async () => { await page.evaluate(d => { window.CA.test.seek(d); window.CA.test.showOutbrief(); }, world.duration); const text = await page.locator('.wf-outbrief-body').innerText(); await page.keyboard.press('Escape'); return text; };
  const kept = await tools();
  expect(kept.saves).toEqual([]);
  await page.keyboard.press('Control+s');
  await expect(page.locator('.wf-toast')).toContainText('Saved · CORAL SENTRY · D1 ');
  expect((await tools()).saves.length).toBe(1);
  await button('Game menu').click();
  await button('Load game').click();
  await expect(savesDialog.locator('.wf-save.auto')).toContainText('Autosave');
  await expect(savesDialog.locator('.wf-save.auto')).toContainText(`seed ${world.seed}`);
  await expect(savesDialog.locator('.wf-save.auto')).toContainText(/\d of \d requirements answered · 3 exposures, 1 exploited · 1 report/);
  await expect(rows).toHaveCount(1);
  await rows.first().getByRole('button', {name: 'Rename'}).click();
  await rows.first().getByLabel('New name for this save').fill('Before the second tasking');
  await rows.first().getByRole('button', {name: 'Rename', exact: true}).last().click();
  await expect(rows.first().locator('header b')).toHaveText('Before the second tasking');
  await expect(savesDialog.locator('.wf-save-status')).toContainText('Renamed');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  // play on: a second aircraft is tasked, and the watch is run to its end
  const second = world.pirs.filter(p => p.issued === 0 && p.id !== first.id).sort((a, b) => a.priority - b.priority)[0];
  const ordersBefore = (await log()).orders;
  const taskSecond = async () => {
    await page.evaluate(id => window.CA.test.openRequirement(id), second.id);
    const dialog = page.getByRole('dialog', {name: new RegExp('^' + second.id)});
    await dialog.locator('[data-plan-pir]').click();
    await dialog.locator('.tk-option button:enabled').first().click();
    await poll(async () => (await log()).orders).toBe(ordersBefore + 1);
    await page.keyboard.press('Escape');
  };
  await taskSecond();
  const playedOn = await tools(), brief1 = await outbriefText();
  expect(playedOn.log).not.toBe(kept.log);
  // go back: the clock, the latest time and the record are the save's, the pictures are still in the library,
  // and the host has been told, so a reload would open the same moment
  await button('Game menu').click();
  await button('Load game').click();
  await rows.filter({hasText: 'Before the second tasking'}).getByRole('button', {name: 'Load', exact: true}).evaluate(el => {
    el.click();
    if (!window.CA.test.state().playing) throw Error('Loading must start the clock');
    window.CA.test.pause();
  });
  await expect(savesDialog).toBeHidden();
  await expect(page.locator('.wf-toast')).toContainText('Loaded “Before the second tasking”');
  const back = await tools();
  expect([back.t, back.high, back.log]).toEqual([kept.t, kept.high, kept.log]);
  expect(back.saves.map(x => x.id)).toContain('previous');                            // the watch that was left is kept, once
  expect((await state()).playing).toBe(false);
  await poll(() => page.evaluate(() => window.CA.test.world().meta.playback_high_water)).toBe(kept.high);
  await step('imagery').click();
  await expect(page.locator('.wf-shot')).toHaveCount(3);
  await poll(() => page.locator('.wf-shot img').evaluateAll(list => list.length === 3 && list.every(i => i.complete && i.naturalWidth > 0))).toBe(true);
  // the same order at the same moment gives the same record and the same outbrief as the watch never saved
  await taskSecond();
  expect((await tools()).log).toBe(playedOn.log);
  expect(await outbriefText()).toBe(brief1);
  // export as text, delete (asked inside the page), import the text again, and go back to it
  await button('Game menu').click();
  await button('Load game').click();
  const mine = rows.filter({hasText: 'Before the second tasking'});
  await mine.getByRole('button', {name: 'Export', exact: true}).click();
  await expect(mine.locator('.wf-save-text')).toHaveValue(/^WATCHFLOOR-SAVE-1\.[ZJ]\.[\w-]+\.[0-9a-f]{8}$/);
  const asText = await mine.locator('.wf-save-text').inputValue();
  expect(asText.length).toBeLessThan(12000);
  await expect(mine.getByRole('button', {name: 'Download the file'})).toBeVisible();
  await mine.getByRole('button', {name: 'Delete', exact: true}).click();
  await expect(mine.locator('.wf-save-ask')).toContainText('It cannot be brought back');
  await mine.getByRole('button', {name: 'Keep it'}).click();
  await expect(mine).toHaveCount(1);
  await mine.getByRole('button', {name: 'Delete', exact: true}).click();
  await mine.getByRole('button', {name: 'Delete this save'}).click();
  await expect(mine).toHaveCount(0);
  const paste = savesDialog.getByLabel('Paste the text of a save');
  await paste.fill(asText.slice(0, -30));
  await savesDialog.getByRole('button', {name: 'Import the pasted text'}).click();
  await expect(savesDialog.locator('.wf-save-status')).toContainText('not a complete Watchfloor save');
  await expect(mine).toHaveCount(0);
  // a save of this seed made before the exercise changed is refused in plain words
  const stale = await page.evaluate(() => { const now = window.CA.test.saves.now(); return JSON.stringify({...now, id: 'stale', exercise: {...now.exercise, id: 'sentry-0000000000000000'}}); });
  await paste.fill(stale);
  await savesDialog.getByRole('button', {name: 'Import the pasted text'}).click();
  await expect(savesDialog.locator('.wf-save-status')).toContainText('earlier version of this exercise');
  await paste.fill('  ' + asText.replace(/(.{80})/g, '$1\n') + '  ');                // as a mail program would leave it
  await savesDialog.getByRole('button', {name: 'Import the pasted text'}).click();
  await expect(savesDialog.locator('.wf-save-status')).toContainText('Imported “Before the second tasking”');
  await expect(mine).toHaveCount(1);
  await mine.getByRole('button', {name: 'Load', exact: true}).evaluate(el => {
    el.click();
    if (!window.CA.test.state().playing) throw Error('Loading must start the clock');
    window.CA.test.pause();
  });
  await expect(savesDialog).toBeHidden();
  const again = await tools();
  expect([again.t, again.high, again.log]).toEqual([kept.t, kept.high, kept.log]);
  // a new watch never touches a named save: the dialog that starts one says so and offers to save first
  await page.evaluate(() => window.CA.test.showOutbrief());
  await button('Start a new exercise').click();
  await expect(page.getByRole('dialog', {name: 'Start a new exercise?'})).toContainText('Named saves are kept');
  await page.keyboard.press('Escape');
  // The library's pictures are drawn again from the exposures' records when the browser no longer holds them.
  await page.evaluate(() => new Promise((resolve, reject) => { const open = indexedDB.open('watchfloor.imagery', 1);
    open.onerror = () => reject(open.error); open.onsuccess = () => { const tx = open.result.transaction('shots', 'readwrite'); tx.objectStore('shots').clear(); tx.oncomplete = () => { open.result.close(); resolve(); }; tx.onerror = () => reject(tx.error); }; }));

  // 5. The record survives a reload, and the briefing does not come back.
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.reload();
  await poll(async () => page.evaluate(() => !!window.CA?.test?.state)).toBe(true);
  await expect(page.getByRole('dialog', {name: 'Operation Coral Sentry mission briefing'})).toBeHidden();
  const after = await log();
  expect(after.orders).toBe(1);
  expect(after.shots.length).toBe(3);
  expect(after.shots[2].mode).toBe(radar);                                           // the mode is in the log
  expect(after.shots[0].finding.answers.length).toBeGreaterThanOrEqual(2);
  expect((await fixes()).length).toBe(3);
  expect(after.reports.length).toBe(1);
  expect((await state()).playing).toBe(true);
  expect((await state()).t).toBeGreaterThanOrEqual(kept.t);
  expect((await state()).t).toBeLessThan(kept.t + 30);
  await page.evaluate(() => window.CA.test.pause());
  expect((await state()).rate).toBe(1);
  await page.locator('.wf-step[data-step=imagery]').click();
  await expect(page.locator('.wf-shot')).toHaveCount(3);
  // the browser's copies were thrown away before the reload: all three pictures are back, drawn from their records,
  // the radar's in the mode it was taken in
  await expect.poll(() => page.evaluate(() => window.CA.test.saves.pictures().pending), {timeout: 180_000}).toBe(0);
  await poll(() => page.locator('.wf-shot img').evaluateAll(list => list.length === 3 && list.every(i => i.complete && i.naturalWidth > 0))).toBe(true);

  await expect(page.locator('.wf-shot em').filter({hasText: 'Exploited'})).toHaveCount(3);       // all three have been on the desk
  await page.evaluate(id => window.CA.test.openExploit(id), after.shots[0].id);
  await expect(page.getByRole('dialog', {name: 'Image exploitation'}).locator('.ex-stage img')).toHaveJSProperty('complete', true);
  expect(await page.getByRole('dialog', {name: 'Image exploitation'}).locator('.ex-stage img').evaluate(i => i.naturalWidth)).toBe(after.shots[0].crop.width);
  await page.getByRole('dialog', {name: 'Image exploitation'}).press('Escape');
  await expect(page.getByRole('dialog', {name: 'Image exploitation'})).toBeHidden();

  // The site scenes show the watch. In the first six hours nothing the analyst did has reached OPFOR
  // yet, so the rules can say what a laser is doing: find one firing, or failing that tracking.
  const untouched = simulate(world, {});
  let live = null;
  for (let t = 300; t < 6 * 3600 && !live?.state.firing; t += 60) for (const site of world.asat.filter(s => s.kind === 'asat_laser')) {
    const s = siteState(world, untouched, site, t);
    if (s.firing || !live && s.tracking) live = {site, t, state: s};
  }
  expect(live, 'a laser with a satellite overhead in the first six hours').toBeTruthy();

  await page.evaluate(({t, id}) => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.seek(t); window.CA.test.showSites(id); }, {t: live.t, id: live.site.id});
  const scene = page.getByRole('dialog', {name: 'OPFOR sites'});
  await expect(scene.locator('.sites-caption h3')).toHaveText(live.site.name);
  await expect(scene.locator('.sites-state')).toHaveText(live.state.text);
  if (live.state.firing) await expect(scene.locator('.sites-state')).toHaveClass(/alert/);
  await page.keyboard.press('Escape');
  await expect(scene).toBeHidden();
  await page.evaluate(() => window.CA.test.tab('threat'));
  await expect(page.locator('.wf-site-now')).toHaveCount(world.threats.filter(s => /HQ-9B battery/.test(s.name)).length + world.asat.length);

  // 5b. Jumping ahead delivers the next transmission without stopping the watch.
  await page.evaluate(t => { const a = window.CA.test; a.seek(t); a.hold({passes: 'all', events: true}); a.setRate(1); a.play(); }, kept.high);
  await button('Run the clock to the next event that needs you').click();
  const running = await state();
  expect(running.playing).toBe(true);
  expect(running.alert).toBeTruthy();
  await expect(page.locator('.wf-alert small')).toContainText('CLOCK RUNNING');
  await poll(async () => (await state()).t).toBeGreaterThan(running.t);
  await page.evaluate(() => window.CA.test.pause());
  await expect(page.locator('.wf-alert-from')).toHaveText(new RegExp('^(' + world.briefing.speakers.map(c => c.name.replace(/\./g, '\\.')).join('|') + ') · '));
  await expect(page.locator('.wf-alert p .tx-whole')).not.toBeEmpty();
  await expect(page.locator('.wf-alert p').first()).toHaveAttribute('data-typing', 'false');   // short, and typed quickly: it has all arrived (the second, if any, is the closed Details)
  // 5c. Crew contact is always announced, including with optional alerts off. The
  // aircraft holds a contact matching the report and where, the dock names it, and the sensor opened from the
  // notice is on the contact. The rules say when: the watch is replayed here from the browser's own record.

  const latest = (await state()).t;
  const recordNow = () => page.evaluate(() => JSON.parse(JSON.stringify(window.CA.test.game().log)));
  let ruled = simulate(world, await recordNow()), call = ruled.events.find(e => e.kind === 'contact' && e.t > latest + 180);
  if (!call) {
    // nothing is about to be found: send the Triton to a subject under way, whose crew finds it with the maritime radar
    const wanted = ruled.pirs.filter(p => p.aim && !p.of && p.issued <= latest && p.deadline > latest + 4 * 3600).sort((a, b) => b.deadline - a.deadline)[0] || ruled.pirs.filter(p => p.aim && !p.of).at(-1);
    const from = Math.max(latest, wanted.issued + 60);
    await page.evaluate(({pir, t}) => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.seek(t); const g = window.CA.test.game(); for (const id of ['MQ4C-1', 'RQ4-1']) if (g.order(id, pir, 'standoff', t).ok) break; }, {pir: wanted.id, t: from});
    ruled = simulate(world, await recordNow()); call = ruled.events.find(e => e.kind === 'contact' && e.t > from);
  }
  expect(call, 'a crew finds a subject under way').toBeTruthy();
  const announced = await page.evaluate(t => window.CA.test.game().sim.events.filter(e => e.kind === 'contact' && e.t === t).map(e => e.asset), call.t);
  expect(announced[0]).toBe(call.asset);
  const holder = world.assets.find(a => a.id === call.asset), sought = ruled.pirs.find(p => p.id === call.pir);
  await page.evaluate(t => { const a = window.CA.test; a.hold({passes: 'off', events: false}); a.setRate(1); a.seek(t - .25); a.play(); }, call.t);
  await poll(async () => (await state()).t).toBeGreaterThanOrEqual(call.t);
  expect((await state()).playing).toBe(true);
  await expect(page.locator('.wf-alert strong')).toHaveText(`${holder.name} · ${sought.id} · holding contact`, {timeout: 8000});
  await expect(page.locator('.wf-alert small')).toContainText('CLOCK RUNNING');
  await page.evaluate(() => window.CA.test.pause());
  await expect(page.locator('.wf-alert-from')).toContainText('Collection Manager');
  await expect(page.locator('.wf-alert p .tx-whole')).toContainText(/^Contact: ((two|four) vessels in company|a column of vessels), [\d.]+°N [\d.]+°E/);
  await expect(page.locator('.wf-alert p .tx-whole')).toContainText(/Matches (the last report of PIR-\d|the reckoning for PIR-\db); not identified\./);
  // the notice is a line; the long form is behind a closed disclosure, and in the watch log
  await expect(page.locator('.wf-alert details.wf-alert-more summary')).toHaveText('Details');
  expect(await page.locator('.wf-alert details.wf-alert-more').evaluate(d => d.open)).toBe(false);
  await expect(page.locator('.wf-alert details.wf-alert-more')).toContainText('examined');
  await expect(step('tasking').locator('small')).toHaveText(new RegExp(`^(${holder.name} holding contact|\\d holding contacts)$`));
  await page.locator('.wf-alert').getByRole('button', {name: 'Operate the sensor'}).click();
  await expect(sensor).toBeVisible();
  await poll(async () => (await aim())?.chosen).toBe(sought.id);
  const onContact = await aim(), subject = truthAt(world, sought, call.t);
  expect(km(onContact.at, subject)).toBeLessThan(1.5);                                     // the sensor is on the contact, which is where the subject is
  await expect(sensor.locator('.cam-data')).toContainText(/EST crew's contact of \d{4}Z · \d+ min old · within \d+ km/);
  await expect(sensor).toContainText(`${sought.id} · holding contact`);
  await page.locator('.wf-camera [data-action=exit]').click();
  await expect(sensor).toBeHidden();
  // the map marks the crew's contact as a datum of its own, and the selected aircraft's card offers the word that gives it up
  await page.evaluate(id => window.CA.test.select(id), holder.id);
  await expect(page.locator('.wf-selected')).toContainText(`${sought.id} · holding contact`);
  await expect(page.locator('.wf-selected .wf-crew button')).toHaveText(['Not the subject']);
  // The extra crew controls must leave the whole workflow reachable.
  await poll(() => page.locator('.wf-dock .wf-step').evaluateAll(steps => steps.length === 4 &&
    steps.every(step => {
      const r = step.getBoundingClientRect();
      return [.1,.5,.9].every(f => step.contains(document.elementFromPoint(r.x+f*r.width, r.y+r.height/2)));
    }))).toBe(true);
  const marks = await page.evaluate(() => [...document.querySelectorAll('.wf-site.contact b')].map(b => b.textContent));   // (one for each crew that holds it)
  expect(marks.length).toBeGreaterThan(0);
  for (const mark of marks) expect(mark).toMatch(new RegExp(`^${sought.id} CONTACT \\d{4}Z$`));

  // 6. At the end of the watch the outbrief shows the score and what was really there.
  await page.evaluate(d => { window.CA.test.seek(d); window.CA.test.showOutbrief(); }, world.duration);
  const outbrief = page.getByRole('dialog', {name: 'End of watch · outbrief'});
  await expect(outbrief).toBeVisible();
  await expect(outbrief.locator('.ob-total')).toContainText('/ 100');
  await expect(outbrief.locator('.ob-req')).toHaveCount(world.pirs.length);
  await expect(outbrief).toContainText(world.pirs[0].truth);
  await expect(outbrief.locator('.ob-red article')).toHaveCount(3);                    // one for each stage the commander passed through
  await expect(outbrief.locator('.ob-red')).not.toContainText(/period/i);
  // the true track of the subject under way, beside the fix that was held
  await expect(outbrief.locator('.ob-track').first()).toContainText('1 on the subject');

  // 7. A requirement asked in two parts, answered from two exposures, in a watch of its own. The exercise asks whether
  // the large ships at Yulin have put to sea: the harbour is a place, and what may have left it is a target of its
  // own, reckoned and not reported, searched for like any subject under way. The card says so and leads from one
  // part to the other; an exposure is taken of each; the worksheet says which part each line is about; the desk
  // compares the two; the report cites both; and the outbrief says the parts answered together.
  const two = world.pirs.find(p => p.parts && p.parts.moving.track && p.issued === 0);
  expect(two, 'the test exercise asks a requirement in two parts whose moving part is at sea').toBeTruthy();
  await outbrief.getByRole('button', {name: 'Start a new exercise'}).click();
  const again7 = page.getByRole('dialog', {name: 'Start a new exercise?'});
  await again7.locator('input[type=number]').fill(String(world.seed));               // the same exercise, from D1 0000Z
  await again7.getByRole('button', {name: 'Replace this exercise'}).click();
  await poll(async () => page.evaluate(() => !!window.CA?.test?.state && window.CA.test.game().log.shots.length === 0 && window.CA.test.state().t < 30)).toBe(true);
  await page.evaluate(() => { if (window.CA.test.state().briefing) window.CA.test.skip(); window.CA.test.pause(); window.CA.test.hold({passes: 'off', events: false}); });
  await expect(page.getByRole('dialog', {name: 'Operation Coral Sentry mission briefing'})).toBeHidden();
  const fresh = simulate(world, {}), place = fresh.pirs.find(p => p.id === two.id), part = fresh.pirs.find(p => p.of === two.id);
  // the card: one requirement, two targets
  await page.evaluate(({t, id}) => { window.CA.test.seek(t); window.CA.test.openRequirement(id); }, {t: 600, id: two.id});
  const card = page.locator('.wf-req-body');
  await expect(card).toContainText('Fixed site');
  await expect(card.locator('.wf-req-parts')).toContainText('Two parts.');
  await expect(card.locator('.wf-part-links [aria-current]')).toHaveText(`${two.id} · ${two.parts.fixed.name}`);
  await card.locator('[data-other-part]').click();
  await expect(card.locator('.wf-part-links [aria-current]')).toHaveText(`${part.id} · ${two.parts.moving.name}`);
  await expect(page.locator('.wf-req-body [data-plan-pir]')).toHaveAttribute('data-plan-pir',part.id);
  await expect(page.locator('.wf-req-body')).not.toContainText('Fixed site');
  await expect(page.locator('.wf-req-body')).toContainText('No contact held at sea. If the ships sailed when the indications began');
  await expect(page.locator('.wf-req-body')).toContainText(/DR [\d.]+ (min|h) from reckoning/);
  await expect(page.locator('.wf-req-body .wf-req-live').first()).not.toContainText(/four large|fast craft|moorings/i);
  // A long moving-target brief scrolls independently of the planning action.
  const fullSize = page.viewportSize();
  for (const [width,height] of [[1280,720],[844,390],[375,667]]) {
    await page.setViewportSize({width,height});
    const plan = card.locator('[data-plan-pir]');
    await expect(plan).toBeInViewport({ratio: 1});
    await card.locator('.wf-pir-scroll').evaluate(s => {s.scrollTop = s.scrollHeight;});
    await expect(plan).toBeInViewport({ratio: 1});
    await plan.click({trial: true});
  }
  await page.setViewportSize(fullSize);
  await page.keyboard.press('Escape');
  // Two aircraft, one for each target: the Triton to seaward, whose crew searches from the reckoning and finds the
  // column; the Global Hawk to stand off the harbour with its radar. (The exercise's first order of the day is
  // engaged as it arrives, by the seed's own draw: the orders here are the second and third.)
  await page.evaluate(({place, part, t}) => { window.CA.test.seek(t); const g = window.CA.test.game(); g.nextId('ORD'); g.order('MQ4C-1', part, 'standoff', t); g.order('RQ4-1', place, 'standoff', t); }, {place: place.id, part: part.id, t: 600});
  const flown7 = simulate(world, await recordNow()), found7 = flown7.events.find(e => e.kind === 'contact' && e.pir === part.id && e.asset === 'MQ4C-1'), there = flown7.events.find(e => e.kind === 'on_station' && e.asset === 'RQ4-1');
  expect(found7 && there && found7.t < place.deadline - 3600 && there.t < place.deadline - 3600, 'the crew finds the column and the radar reaches the harbour in time').toBeTruthy();
  // the crew's call: the same words whatever is at sea, and the sensor opened from it is on the contact
  await page.evaluate(t => { const a = window.CA.test; a.hold({passes: 'off', events: false}); a.setRate(1); a.seek(t - .25); a.play(); }, found7.t);
  await poll(async () => (await state()).t).toBeGreaterThanOrEqual(found7.t);
  expect((await state()).playing).toBe(true);
  await page.evaluate(() => window.CA.test.pause());
  await expect(page.locator('.wf-alert strong')).toHaveText(`MQ-4C 01 · ${part.id} · holding contact`);
  await expect(page.locator('.wf-alert p .tx-whole')).toContainText(new RegExp(`^Contact: a column of vessels, [\\d.]+°N [\\d.]+°E`));
  await expect(page.locator('.wf-alert p .tx-whole')).not.toContainText(/four|eight|large|fast/i);
  const taken = {};
  const expose7 = async (asset, target, t) => {
    if (t != null) await page.evaluate(({t, asset, pir}) => { window.CA.test.hold({passes: 'off', events: false}); window.CA.test.seek(t); window.CA.test.openCamera(asset, pir); }, {t, asset, pir: target.id});
    await expect(sensor).toBeVisible();
    await poll(async () => (await aim())?.chosen).toBe(target.id);
    await poll(() => page.evaluate(() => !window.CA.test.sensor().shown()?.slewing)).toBe(true);
    const on = await aim(), before = (await log()).shots.length;
    await page.keyboard.press(' ');
    await poll(async () => (await log()).shots.length).toBe(before + 1);
    taken[target.id] = (await log()).shots.at(-1);
    await page.locator('.wf-camera [data-action=exit]').click();
    await expect(sensor).toBeHidden();
    return on;
  };
  await page.locator('.wf-alert').getByRole('button', {name: 'Operate the sensor'}).click();
  const onColumn = await expose7('MQ4C-1', part, null);
  // opened on its radar, as the Triton's console is, the look ahead is not offered
  await page.evaluate(() => window.CA.test.openCamera('MQ4C-1'));
  await expect(sensor).toBeVisible();
  await expect(sensor.locator('.cam-data')).toContainText('GSD');
  await expect(sensor.locator('[data-action=ahead]')).toBeDisabled();
  await expect(sensor.locator('.cam-pitch')).toBeHidden();                           // nor the pitch slider: a radar's beam is not a line of sight to lift
  await page.locator('.wf-camera [data-action=exit]').click();
  await expect(sensor).toBeHidden();
  expect(km(onColumn.at, truthAt(world, part, found7.t))).toBeLessThan(1.5);              // on the contact, which is the column
  expect(km(onColumn.at, place) * 1000).toBeGreaterThan(20 * place.extent_m);            // and far from the harbour
  await expose7('RQ4-1', place, Math.max(found7.t, there.t) + 300);
  const harbourShot = taken[place.id], seaShot = taken[part.id];
  expect([harbourShot.pir, seaShot.pir]).toEqual([place.id, part.id]);
  expect(harbourShot.visible).toBeGreaterThan(.6); expect(harbourShot.also ?? 0).toBe(0);            // the harbour, and nothing of the column
  expect(seaShot.visible).toBeGreaterThan(.9); expect(seaShot.also ?? 0).toBe(0);                     // the column, and nothing of the harbour
  // each on the desk: the worksheet says which part each line is about, and each is answered from its own exposure
  const answer = async shot => {
    const target = shot.pir === part.id ? part : place, support = supportOf(target, shot);
    const key = answerKey(target, support, motionOf(world, [], target, shot, support, shot.t + 60));
    await page.evaluate(({t, id}) => { window.CA.test.seek(t); window.CA.test.openExploit(id); }, {t: Math.max((await state()).t, shot.availableAt + 60), id: shot.id});
    await expect(exploit).toBeVisible();
    await expect(exploit.locator('.ex-parts')).toContainText(`Two parts: ${two.parts.fixed.name} and ${two.parts.moving.name}. This exposure was aimed at ${shot.pir === part.id ? two.parts.moving.name : two.parts.fixed.name}.`);
    await expect(exploit.locator('.ex-sheet fieldset')).toHaveCount(5);
    await expect(exploit.locator('.ex-sheet .ex-part')).toHaveText([two.parts.fixed.name, two.parts.fixed.name, two.parts.moving.name, two.parts.moving.name, two.parts.moving.name]);
    for (const row of key) await exploit.locator(`fieldset[data-observable="${row.id}"]`).getByLabel(row.answer, {exact: true}).check();
    return key;
  };
  const ofHarbour = await answer(harbourShot);
  expect(ofHarbour.filter(k => k.determinable).map(k => k.part)).toEqual([two.parts.fixed.id, two.parts.fixed.id]);   // the harbour's two lines and no other
  await exploit.getByRole('button', {name: 'Record findings'}).click();
  // the desk compares the two exposures of the two parts
  const compare = exploit.locator('select[data-compare]');
  await expect(compare.locator('option')).toContainText(['Compare with', `${seaShot.id} · ${two.parts.moving.name}`]);
  await exploit.locator('[data-measure]').click();
  const comparisonBox = await exploit.locator('.ex-view').boundingBox();
  const cy = comparisonBox.y + comparisonBox.height * .5;
  await page.mouse.move(comparisonBox.x + comparisonBox.width * .44, cy);
  await page.mouse.down();
  await page.mouse.move(comparisonBox.x + comparisonBox.width * .56, cy, {steps: 3});
  await page.mouse.up();
  const ruling = exploit.locator('.ex-overlay text');
  await expect(ruling).toHaveCount(1);
  const distance = await ruling.textContent();
  await compare.selectOption(seaShot.id);
  await expect(exploit.locator('.ex-meta')).toContainText(seaShot.id);
  await expect(exploit.locator('.ex-meta')).toContainText(seaShot.pir);
  await expect(exploit.locator('.ex-for')).toContainText(harbourShot.id);
  await expect(exploit.locator('[data-aimed]')).toHaveText(two.parts.moving.name);
  await expect(exploit.locator('.ex-stage img')).toHaveJSProperty('complete', true);
  await exploit.locator('.ex-view').click();
  await page.keyboard.press('m');
  await expect(exploit.locator('[data-measure]')).toHaveAttribute('aria-pressed','false');
  await expect(ruling).toHaveCount(0);
  await exploit.locator('[data-original]').click();
  await expect(exploit.locator('.ex-meta')).toContainText(harbourShot.id);
  await expect(ruling).toHaveText(distance);
  await expect(compare).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(exploit).toBeHidden();
  const ofSea = await answer(seaShot);
  expect(ofSea.filter(k => k.determinable).map(k => k.id)).toEqual(['sea', 'course', 'speed']);          // what is at sea, and its course and speed from the picture
  await exploit.getByRole('button', {name: /Record and open the report/}).click();
  // the report is on the requirement, whichever target it was opened from, and cites both
  const desk2 = page.getByRole('dialog', {name: new RegExp('^Report · ' + two.id + '\\b')});
  await expect(desk2).toBeVisible();
  await expect(desk2.locator('.desk-sources label')).toHaveCount(2);
  await expect(desk2.locator('.desk-sources')).toContainText(`of ${two.parts.fixed.name} //`);
  await expect(desk2.locator('.desk-sources')).toContainText(`of ${two.parts.moving.name} //`);
  await desk2.locator('input[name=action][value=DISSEMINATE]').check({force: true});
  await expect(desk2.locator(`input[name=cite][value="${seaShot.id}"]`)).toBeChecked();
  const sourceCounts = desk2.locator('.desk-counts [data-count]');
  await expect(sourceCounts).toHaveText(['1 of 1 exploited · 0 cited','1 of 1 exploited · 1 cited']);
  await desk2.locator(`input[name=cite][value="${harbourShot.id}"]`).check();
  await expect(sourceCounts).toHaveText(['1 of 1 exploited · 1 cited','1 of 1 exploited · 1 cited']);
  await desk2.locator(`input[name=reading][value=${two.reading}]`).check({force: true});
  await desk2.locator('input[name=certainty][value=PROBABLE]').check({force: true});
  // A dispatch on the six-hour flight cannot reach the Commander in time.
  // Reuse the actual product, then send a reviewed supplement over a live route.
  await desk2.locator('input[name=channel][value=COURIER]').check({force:true});
  await expect(desk2.locator('.desk-delivery')).toContainText('after deadline');
  await desk2.locator('textarea[name=comment]').fill('The pier and the moorings are empty and a column of four large ships is at sea to the south.');
  await expect(desk2.locator('.desk-message')).toContainText(harbourShot.id);
  await expect(desk2.locator('.desk-message')).toContainText(seaShot.id);
  await desk2.locator('[data-file]').click();
  await poll(async () => (await log()).reports.length).toBe(1);
  const courier = (await recordNow()).reports[0];
  expect(courier.delivery.onTime).toBe(false);
  await expect(page.locator('[data-step="report"] small')).toContainText('to resend');
  await page.locator('[data-step="report"]').click();
  const resendRow = page.locator(`.wf-report-list button[data-report="${two.id}"]`);
  await expect(resendRow).toContainText('ARRIVE LATE');
  await resendRow.click();
  await desk2.getByRole('button', {name:'Reuse report'}).click();
  await expect(desk2.locator('input[name=channel]:checked')).toHaveCount(0);
  await expect(desk2.locator('[data-file]')).toBeDisabled();
  await expect(desk2.locator('textarea[name=comment]')).toHaveValue(courier.comment);
  await expect(sourceCounts).toHaveText(['1 of 1 exploited · 1 cited','1 of 1 exploited · 1 cited']);
  await desk2.locator('label:not(.down):not(.delayed) input[name=channel]').first().check({force:true});
  await desk2.locator('[data-file]').click();
  await poll(async () => (await log()).reports.length).toBe(2);
  expect((await recordNow()).reports[1].delivery.onTime).toBe(true);
  await expect(page.locator('[data-step="report"] small')).not.toContainText('to resend');
  // by the rules: one requirement, both parts identified, the report resting on the two exposures
  const record = await recordNow(), played = {world, log: record, sim: simulate(world, record)};
  const row = assess(world, played, world.duration).requirements.find(r => r.pir.id === two.id);
  expect(row.latest.cites.slice().sort()).toEqual([harbourShot.id, seaShot.id].sort());
  expect(row.state.complete).toBe(true);
  expect(row.review.accuracy).toBeGreaterThan(.99);
  expect(row.satisfied).toBeGreaterThanOrEqual(.5);
  // and the outbrief says so
  await expect(desk2).toBeHidden();
  await page.evaluate(d => { window.CA.test.seek(d); window.CA.test.showOutbrief(); }, world.duration);
  const mine2 = outbrief.locator('.ob-req').filter({hasText: two.question});
  await expect(mine2.locator('.ob-parts')).toContainText('Asked in two parts.');
  await expect(mine2.locator('.ob-parts')).toContainText('The parts you held answer the requirement together.');
  await expect(mine2.locator('.ob-shots').last()).toContainText(`of ${two.parts.moving.name}`);
  await expect(mine2.locator('.ob-track')).toContainText(part.id);                       // the column's true track beside the reckoning

  // Escape must work with the map focused. Cancelling a restart leaves
  // the current watch intact. Confirming starts at real time.
  await page.keyboard.press('Escape');
  await expect(outbrief).toBeHidden();
  await page.locator('.wf-stage canvas').first().focus();
  await page.keyboard.press('Escape');
  const restart = page.locator('[data-choice=restart]');
  await expect(restart).toBeVisible();
  await restart.click();
  await page.keyboard.press('Escape');
  await expect(restart).toBeVisible();
  expect((await log()).reports.length).toBe(2);
  await restart.click();
  await page.locator('[data-restart]').click();
  await poll(async () => (await state()).t).toBeLessThan(10);
  expect((await state()).rate).toBe(1);
  expect((await log()).reports.length).toBe(0);
  expect((await state()).playing).toBe(true);
  await expect(page.locator('.wf-play')).toHaveCount(0);
  await expect(page.locator('.wf-scrub')).toBeDisabled();
  // Deadline and event marks must leave the speed controls accessible.
  for (const [width, height] of [[1440, 880], [320, 640], [844, 390], [1024, 600]]) {
    await page.setViewportSize({width, height});
    for (const rate of [10, 1]) {
      const control = button(rate + ' times speed');
      await poll(() => control.evaluate(el => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
          [.2, .5, .8].every(x => el.contains(document.elementFromPoint(r.x + r.width * x, r.y + r.height / 2)));
      })).toBe(true);
      await control.click();
      expect((await state()).rate).toBe(rate);
    }
  }

  // Orders in the sensor console must keep the same feed, view and speed.
  await page.evaluate(() => {
    const a = window.CA.test;
    a.pause();
    a.openCamera('MQ9-1');
    window.savedSensor = a.sensor();
  });
  const fpv = page.locator('.wf-camera'), side = page.locator('.wf-camera-task');
  const taskInFeed = fpv.locator('[data-action=task]');
  await fpv.locator('[data-action=lock]').click();
  await fpv.locator('[data-action=speed]').click();
  await fpv.locator('[data-rate="10"]').click();
  await taskInFeed.click();
  await expect(side).toBeVisible();
  await expect(side.locator('[data-task]:not([data-task="MQ9-1"])')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(side).toBeHidden();
  await expect(fpv).toBeVisible();
  await taskInFeed.click();
  const launch = side.locator('button[data-task]:enabled:not([data-hold])').first();
  const assigned = await launch.evaluate(b => b.closest('[data-pir]').dataset.pir);
  await launch.click();
  await expect(side).toBeHidden();
  await taskInFeed.click();
  await expect(side.locator('.tk-current')).toContainText(assigned);
  const change = side.locator(`section:not([data-pir="${assigned}"]) button[data-task]:enabled:not([data-hold])`).first();
  const nextPir = await change.evaluate(b => b.closest('[data-pir]').dataset.pir);
  await expect(change).toHaveText('Retask');
  await change.click();
  await expect(side).toBeHidden();
  await expect(fpv).toBeVisible();
  expect(await page.evaluate(() => {
    const a = window.CA.test;
    return [a.sensor() === window.savedSensor, a.sensor().locked(), a.state().rate,
      ...a.game().log.orders.slice(-2).map(o => [o.asset,o.pir])];
  })).toEqual([true,true,10,['MQ9-1',assigned],['MQ9-1',nextPir]]);

  expect(errors, errors.join('\n')).toEqual([]);
  console.log(`Browser watch passed on seed ${world.seed}: tasked an aircraft, opened the OPFOR sites and found ${live.site.short || 'a laser'} ${live.state.firing ? 'dazzling ' + live.state.firing.name : 'tracking ' + live.state.tracking.name}, rode ${ride.sat.name} onto ${ride.pir.id}, zoomed to the sensor's limit, steered and returned, exploited ${shot.id}, filed a report, saved the watch and went back to it, rode ${hunt.sat.name} to the estimate of ${hunt.pir.id}, steered ${Math.round(km(hunt.est, hunt.here))} km to the subject, took ${found.id} and marked its fix on the console and on the desk, stepped ${carrier.name}'s sensor ${stepped.join(' → ')} and took ${chosen.id} in it, checked the transit blackout and looked ahead from an in-range aircraft, reloaded and read the outbrief; then, in a new watch, answered ${two.id} from an exposure of each of its two parts (${harbourShot.id} of ${two.parts.fixed.name}, ${seaShot.id} of ${two.parts.moving.name}).`);
} finally {
  await browser.close();
}
