import {makeClock} from '../src/timeline.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

const hooks = registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('/imagery.css')) return {format:'module', source:'', shortCircuit:true};
    return nextLoad(url, context);
  }
});
const {mountImagery} = await import('../src/imagery.js');
hooks.deregister();

// Exercise the review callbacks with a synthetic canvas. The separate browser
// suite checks actual canvas pixels, drag geometry, and the surrounding game.
function review(context, options = {}) {
  const elements = new Map(), events = [];
  const get = selector => {
    if (!elements.has(selector)) elements.set(selector, new Element());
    return elements.get(selector);
  };
  class Element {
    clientWidth = 900;
    clientHeight = 600;
    classList = new Set();
    style = {setProperty(name,value) { this[name] = value; }};
    value = '0';
    get valueAsNumber() { return Number(this.value); }
    setAttribute(name, value) { this[name] = String(value); }
    querySelector(selector) { return get(selector); }
    querySelectorAll(selector) { return selector === '.im-feature' ? features : choices; }
    addEventListener(event, fn) { this[event] = fn; }
    removeEventListener(event) { delete this[event]; }
    getContext() { return {drawImage(){}, getImageData: () => ({data:[70,85,120,255]})}; }
    append() {}
    remove() { events.push('removed'); }
    focus() {}
  }
  const features = Array.from({length:4}, () => new Element());
  const choices = Array.from({length:4}, () => new Element());
  const mocks = {
    window:new Element(),
    document:{createElement: tag => tag === 'section' ? get('section') : new Element()},
    ResizeObserver:class {
      constructor(callback) { this.callback = callback; }
      observe(element) { element.resize = this.callback; }
      disconnect() {}
    }
  };
  for (const [name, mock] of Object.entries(mocks)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value:mock});
    context.after(() => {
      if (descriptor) Object.defineProperty(globalThis,name,descriptor);
      else delete globalThis[name];
    });
  }
  const dispose = mountImagery(new Element(), {
    frame:{width:1600,height:900}, asset:{id:'R-SURF-02'}, quality:.8,
    t:18, alias:'Contact 02', source:'Camera', onSubmit:answer=>events.push(answer),
    onClose:()=>events.push('closed'), ...options
  });
  const press = (key, target = {}) => window.keydown({key,target,preventDefault(){},stopPropagation(){}});
  return {get, events, press, dispose, choices, features};
}

test('fit shows the entire frame, and tone changes leave zoom, answer gating and score intact', context => {
  const {get,events,press,choices} = review(context);
  assert.match(get('section').innerHTML,/Zoom to 1\.5× to inspect the photo\./);
  const style = get('.im-view').style;
  assert.equal(style['--width'],'900px');
  assert.equal(style['--height'],'506.25px');
  const histogram = get('.im-histogram path').d;
  get('[data-exposure]').value = '1';
  get('[data-contrast]').value = '20';
  get('[data-exposure]').oninput();
  assert.equal(style['--tones'],'brightness(2) contrast(1.2)');
  assert.notEqual(get('.im-histogram path').d,histogram);
  press('1');
  assert.deepEqual(events,[]);
  press('+');
  assert.equal(get('output').value,'1.5×');
  press('ArrowLeft');
  assert.match(style['--position'],/translate\(48px,0px\)/);
  get('[data-reset]').onclick();
  assert.equal(style['--position'],'translate(0px,0px) scale(1) translate(-50%,-50%)');
  assert.equal(style['--tones'],'brightness(2) contrast(1.2)');
  get('[data-neutral]').onclick();
  assert.equal(style['--tones'],'none');
  assert.equal(get('.im-histogram path').d,histogram);
  press('1');
  press('B');
  get('[data-check]').onclick();
  press('2');
  assert.equal(events.length,1);
  assert.equal(events[0].correct,true);
  assert.equal(events[0].answer,'Survey vessel');
  assert.equal(choices.every(choice => choice.disabled),true);
});

test('rotating a phone keeps both comparison photos centered on the inspected detail', context => {
  const {get,press,dispose} = review(context,{previousShot:{alias:'Dock',t:5,url:'example'}});
  const view = get('.im-view');
  function resize(width,height) {
    view.clientWidth = width;
    view.clientHeight = height;
    view.resize();
  }
  resize(360,240);
  get('.im-mask img').onload();
  get('.im-comparison').hidden = true;
  get('[data-compare]').onclick();
  press('ArrowLeft',get('.im-divider'));
  press('+');
  press('+');
  press('ArrowLeft');
  press('ArrowDown');
  const before = view.style['--position'];
  assert.match(before,/translate\(48px,-48px\)/);
  resize(0,0);
  resize(520,270);
  assert.equal(view.style['--width'],'480px');
  assert.match(view.style['--position'],/translate\(64px,-64px\) scale\(2\.25\)/);
  assert.equal(get('.im-comparison').style['--split'],'48%');
  resize(360,240);
  assert.equal(view.style['--position'],before);
  dispose();
});

test('a temporary fit on rotation restores the last pan until the user resets it', context => {
  const {get,press,dispose} = review(context);
  const view = get('.im-view');
  function resize(width,height) {
    view.clientWidth = width;
    view.clientHeight = height;
    view.resize();
    return view.style['--position'];
  }
  resize(360,240);
  press('+');
  press('ArrowLeft');
  const before = view.style['--position'];
  assert.match(before,/translate\(48px,0px\) scale\(1\.5\)/);
  for (let i=0; i<2; i++) {
    assert.match(resize(520,160),/translate\(0px,0px\)/);
    assert.equal(resize(360,240),before);
  }
  resize(520,160);
  press('0');
  press('+');
  assert.match(resize(360,240),/translate\(0px,0px\) scale\(1\.5\)/);
  dispose();
});

test('split keyboard control leaves the image in place and retaking never submits', context => {
  let retakes = 0;
  const {get,events,press,dispose} = review(context,{
    previousShot:{alias:'Contact 02',mode:'Photo',source:'Camera',url:'example',t:10},
    onRetake:()=>retakes++
  });
  get('.im-mask img').onload();
  get('.im-comparison').hidden = true;
  get('[data-compare]').onclick();
  assert.equal(get('[data-compare]')['aria-pressed'],'true');
  assert.match(get('.im-prior').textContent,/00:00:10/);
  press('+');
  const before = get('.im-view').style['--position'];
  press('ArrowLeft',get('.im-divider'));
  assert.equal(get('.im-comparison').style['--split'],'48%');
  press('ArrowRight',{type:'range'});
  assert.equal(get('.im-view').style['--position'],before);
  get('[data-retake]').onclick();
  get('[data-retake]').onclick();
  dispose();
  assert.deepEqual(events,['removed']);
  assert.equal(retakes,1);
  assert.equal(window.keydown,undefined);
});

test('switching reference photos preserves pan and ignores stale decodes and missing files', async context => {
  const comparisons=[10,9,8,7].map(t=>({alias:'Coast 01',mode:'EO',t,url:'image-'+t}));
  let finish;
  const {get,press,dispose}=review(context,{
    previousShot:comparisons[0], comparisons,
    loadComparison:row=>row.t===9 ? new Promise(resolve=>{finish=resolve;}) : row.t===7 ? null : row
  });
  const picker=get('.im-picker'), image=get('.im-mask img');
  assert.equal(picker.hidden,false);
  image.onload();
  get('[data-compare]').onclick();
  press('+');
  press('ArrowRight');
  const pose=get('.im-view').style['--position'];
  picker.value='1';
  const slow=picker.onchange();
  picker.value='2';
  await picker.onchange();
  finish(comparisons[1]);
  await slow;
  assert.equal(image.src,'image-8');
  assert.match(get('.im-prior').textContent,/00:00:08/);
  picker.value='3';
  await picker.onchange();
  assert.equal(picker.value,'2');
  assert.equal(image.src,'image-8');
  press('ArrowLeft',picker);
  assert.equal(get('.im-view').style['--position'],pose);
  dispose();
});

test('incorrect aircraft choices reveal the expected answer, disable retake and close normally', context => {
  const {get,events,press} = review(context,{asset:{id:'R-AIR-01'},onRetake:()=>assert.fail()});
  press('+');
  press('1');
  press('d');
  get('[data-check]').onclick();
  assert.equal(events[0].correct,false);
  assert.equal(events[0].expected,'Jet aircraft');
  assert.equal(get('[data-retake]').hidden,true);
  get('[data-retake]').onclick();
  press('Escape');
  assert.deepEqual(events.slice(1),['removed','closed']);
});

test('the subject alone earns no credit and the recorded feature explains a mismatch', context => {
  const conditions = {detail:.1, framing:.2, interference:.4, darkness:.7, weather:.3};
  const {get, events, press, choices, features} = review(context, {conditions});
  conditions.framing = .9;
  assert.match(get('.im-guidance').textContent, /edges/);
  press('b');
  press('+');
  press('1');
  get('[data-check]').onclick();
  assert.deepEqual(events, []);
  features[1].onclick();
  features[0].onclick();
  assert.equal(features[1]['aria-pressed'], 'false');
  assert.equal(features[0]['aria-pressed'], 'true');
  assert.equal(choices[0].classList.size, 0);
  assert.equal(features[0].classList.size, 0);
  get('[data-check]').onclick();
  get('[data-check]').onclick();
  assert.equal(events.length, 1);
  assert.equal(events[0].conditions.framing, .2);
  assert.equal(events[0].correct, false);
  assert.match(events[0].cue, /Crane and crates.*reel/);
  assert.equal(features[0].classList.has('miss'), true);
  assert.equal(choices[0].classList.has('match'), true);
});

test('leaving an inconclusive shot reveals no answer and makes no assessment', context => {
  const {get, events, press, choices, features} = review(context);
  press('+');
  press('a');
  press('3');
  get('[data-skip]').onclick();
  assert.deepEqual(events, ['removed', 'closed']);
  assert.ok([...choices, ...features].every(button => button.classList.size === 0));
});

test('shore photos share the same unmarked choices until the player checks a match', async context => {
  const sites = [
    ['yard', 'B', '1', 'Gantry and cradle', 'Shipyard', /slipway.*[Ss]caffolding/],
    ['solar', 'd', '2', 'Rows of blue panels', 'Solar farm', /rows.*service sheds/],
    ['wind', 'A', '3', 'Three tall rotors', 'Coastal wind farm', /towers.*blades/],
  ];
  let firstMarkup;
  for (const [theme, letter, number, observed, expected, evidence] of sites) {
    await context.test(theme, t => {
      const {get, events, press, features, choices} = review(t, {asset:{kind:'shore', theme}});
      const markup = get('section').innerHTML;
      firstMarkup ??= markup;
      assert.equal(markup, firstMarkup);
      assert.match(markup, /Which shore site fits/);
      assert.doesNotMatch(markup, evidence);
      assert.match(markup, /Glass roof ridges/);
      assert.match(markup, /Greenhouses/);
      assert.equal(markup.match(/viewBox="0 0 48 32"/g).length, 4);
      const check = get('[data-check]');
      press(letter);
      press('+');
      press(number);
      assert.equal(check.disabled, true);
      press(letter);
      assert.equal(check.disabled, false);
      assert.equal(get('.im-note p').textContent, observed + ' · ' + expected);
      assert.ok([...features, ...choices].every(button => button.classList.size === 0));
      assert.deepEqual(events, []);
      check.onclick();
      const [result] = events;
      assert.equal(result.correct, true);
      assert.equal(result.answer, expected);
      assert.equal(result.expected, expected);
      assert.equal(result.observed, observed);
      assert.match(result.cue, evidence);
      assert.equal(get('.im-note p').textContent, result.cue);
      assert.ok(features['ABCD'.indexOf(letter.toUpperCase())].classList.has('match'));
      assert.ok(choices[Number(number)-1].classList.has('match'));
    });
  }
});

test('the two defence sites share a second set of choices that separates the missile systems by chassis', async context => {
  const sites = [
    ['sam', 'B', '1', 'Canisters on rigid 8×8 trucks', 'HQ-9B surface-to-air missile battery', /rigid 8×8 truck.*four long canisters/],
    ['laser', 'a', '3', 'Dome with an open slit', 'Laser dazzler site', /dome with an open slit.*cooling fans/],
  ];
  let firstMarkup;
  const waterfront = review(context, {asset:{kind:'shore', theme:'wind'}}).get('section').innerHTML;
  for (const [theme, letter, number, observed, expected, evidence] of sites) {
    await context.test(theme, t => {
      const {get, events, press, features, choices} = review(t, {asset:{kind:'shore', theme}});
      const markup = get('section').innerHTML;
      firstMarkup ??= markup;
      assert.equal(markup, firstMarkup);
      assert.notEqual(markup, waterfront);
      assert.match(markup, /Which shore site fits/);
      assert.doesNotMatch(markup, evidence);
      assert.doesNotMatch(markup, /Shipyard|Solar farm|Greenhouses/);
      for (const label of ['S-400 surface-to-air missile battery', 'Canisters on semi-trailers',
        'Satellite ground station', 'Large dish antennas']) assert.ok(markup.includes(label));
      assert.equal(markup.match(/viewBox="0 0 48 32"/g).length, 4);
      const check = get('[data-check]');
      press(letter);
      press('+');
      press(number);
      press(letter);
      assert.equal(check.disabled, false);
      assert.equal(get('.im-note p').textContent, observed + ' · ' + expected);
      check.onclick();
      const [result] = events;
      assert.equal(result.correct, true);
      assert.equal(result.answer, expected);
      assert.equal(result.observed, observed);
      assert.match(result.cue, evidence);
      assert.ok(features['ABCD'.indexOf(letter.toUpperCase())].classList.has('match'));
      assert.ok(choices[Number(number)-1].classList.has('match'));
    });
  }
});

test('calling the battery an S-400 is a miss that points back to the chassis', context => {
  const {get, events, features, choices} = review(context, {asset:{kind:'shore', theme:'sam'}});
  get('[data-in]').onclick();
  features[3].onclick();
  choices[1].onclick();
  get('[data-check]').onclick();
  const [result] = events;
  assert.equal(result.correct, false);
  assert.equal(result.observed, 'Canisters on semi-trailers');
  assert.equal(result.answer, 'S-400 surface-to-air missile battery');
  assert.equal(result.expected, 'HQ-9B surface-to-air missile battery');
  assert.match(result.cue, /Feature mismatch.*rigid 8×8 truck/);
  assert.ok(features[3].classList.has('miss') && choices[1].classList.has('miss'));
  assert.ok(features[1].classList.has('match') && choices[0].classList.has('match'));
});

test('a matching pair of greenhouse distractors still needs evidence in the photo', context => {
  const {get, events, features, choices} = review(context, {asset:{kind:'shore', theme:'solar'}});
  get('[data-in]').onclick();
  features[2].onclick();
  choices[3].onclick();
  get('[data-check]').onclick();
  const [result] = events;
  assert.equal(result.correct, false);
  assert.equal(result.observed, 'Glass roof ridges');
  assert.equal(result.answer, 'Greenhouses');
  assert.equal(result.expected, 'Solar farm');
  assert.match(result.cue, /Feature mismatch.*blue panels/);
  assert.ok(features[2].classList.has('miss') && choices[3].classList.has('miss'));
  assert.ok(features[3].classList.has('match') && choices[1].classList.has('match'));
});

test('service ship features and silhouettes agree with the assigned 3D model', async context => {
  for (const [id,letter,number,feature,answer] of [
    ['R-SURF-03','a','3','Paired launches','Rescue vessel'],
    ['R-SURF-04','d','2','Domes and sample cage','Research vessel'],
    ['R-SOUTH-03','c','4','Domes and sample cage','Research vessel'],
    ['R-CARGO-02','c','4','Two deck cranes','Container ship'],
    ['R-LOG-01','a','3','Parallel pipes','Floating transfer vessel']
  ]) await context.test(id, t=>{
    const {get,press,events}=review(t,{asset:{id,kind:id.includes('CARGO')?'transport':id.includes('LOG')?'logistics':'ship',side:'red'}});
    press('+');press(letter);press(number);get('[data-check]').onclick();
    assert.equal(events[0].correct,true);
    assert.equal(events[0].answer,answer);
    assert.equal(events[0].observed,feature);
    if (feature==='Paired launches') assert.match(events[0].cue,/Two small launches sit side by side behind the bridge\.$/);
  });
});

test('a correct identification without PIR credit offers one live retake without a second submission', context => {
  let retakes=0, checks=0;
  const reason='This assignment needs at least 60% photo quality.';
  const {get,press,events}=review(context,{
    onRetake:()=>retakes++,
    onSubmit:answer=>{
      assert.equal(answer.correct,true);
      checks++;
      return {pirId:'PIR-15',eligible:false,reason};
    }
  });
  press('+'); press('1'); press('B');
  assert.equal(get('.im-credit strong').textContent,undefined);
  get('[data-check]').onclick();
  assert.equal(get('.im-note strong').textContent,'Match · Survey vessel');
  assert.equal(get('.im-credit strong').textContent,'PIR-15 · No credit');
  assert.equal(get('.im-credit p').textContent,reason);
  assert.equal(get('.im-credit').hidden,false);
  assert.equal(get('[data-done]').hidden,false);
  assert.equal(get('[data-retake]').hidden,false);
  get('[data-check]').onclick();
  get('[data-retake]').onclick();
  get('[data-retake]').onclick();
  assert.equal(retakes,1);
  assert.equal(checks,1);
  assert.deepEqual(events,['removed']);
});

test('review leaves the globe exit available without offering an invalid retake', async context => {
  const qualified={pirId:'PIR-02',eligible:true,reason:'This photo qualifies for the assignment.'};
  const rejected={pirId:'PIR-02',eligible:false,reason:'Use color for this assignment.'};
  for (const [name,credit,archived,choice,heading] of [
    ['qualifying photo',qualified,false,'B','PIR-02 · Qualifies'],
    ['archived photo',rejected,true,'B','PIR-02 · No credit'],
    ['incorrect match',rejected,false,'A','PIR-02 · No credit'],
    ['unassigned photo',null,false,'B',undefined],
    ['unrelated callback result',1,false,'B',undefined]
  ]) {
    await context.test(name,t=>{
      const {get,press,events}=review(t,{
        onSubmit:()=>credit,
        onRetake:archived ? undefined : ()=>assert.fail('retake must stay disabled')
      });
      press('+'); press('1'); press(choice);
      get('[data-check]').onclick();
      assert.equal(get('.im-credit strong').textContent,heading);
      assert.equal(get('.im-credit p').textContent,credit?.reason);
      assert.equal(get('[data-retake]').hidden,true);
      get('[data-retake]').onclick();
      assert.equal(get('[data-done]').hidden,false);
      get('[data-done]').onclick();
      assert.deepEqual(events,['removed','closed']);
    });
  }
});

test('Photo questions cover deck arrangements and composition', async context => {
  for (const [id,letter,number,feature,answer] of [
    ['R-SURF-01','d','2','Closed boat shed','Ship with enclosed deck'],
    ['R-SURF-05','d','2','Closed boat shed','Ship with enclosed deck'],
    ['R-SOUTH-01','c','4','Open boat deck','Ship carrying boats'],
    ['R-SOUTH-04','c','4','Open boat deck','Ship carrying boats'],
    ['R-AIR-02','a','1','Bottom','Jet aircraft'],
    ['R-PATROL-01','a','1','Bottom','Jet aircraft'],
  ]) await context.test(id, t=>{
    const kind=/^R-(AIR|PATROL)/.test(id) ? 'aircraft' : 'ship';
    const {get,press,events} = review(t,{asset:{id,kind,side:'red'}});
    press('+');press(letter);press(number);get('[data-check]').onclick();
    assert.equal(events.length,1);
    assert.equal(events[0].correct,true);
    assert.equal(events[0].answer,answer);
    assert.equal(events[0].observed,feature);
    if (feature==='Open boat deck') assert.match(events[0].cue,/Two boats hang.*each side of a narrow walkway/);
    if (kind==='aircraft') assert.match(get('section').innerHTML,/Where does the nose point\?/);
  });
});

test('an exposure older than ten saved photos can still be reviewed and printed',context=>{
  const {get,dispose}=review(context,{storage:'outside-roll'});
  assert.match(get('.im-storage').textContent,/10 later photos.*check this match.*Save print/);
  assert.equal(get('[data-print]')['aria-describedby'],'im-storage');
  dispose();
});

test('review follows the photograph, including near-diagonal compositions', async context => {
  for (const [t,orbital,letter,expected,correct] of [
    [0,false,'d','Right',true],
    [0,false,'a','Bottom',true],
    [0,true,'b','Top',false],
    [36.175,false,'c','Left',true],
    [61.625,true,'b','Top',true],
    [90.25,false,'d','Right',true],
    [90.25,false,'c','Left',false],
  ]) await context.test(t+'s '+expected, ctx=>{
    const {get,press,events} = review(ctx,{t,orbital,asset:{id:'R-AIR-01',kind:'aircraft',side:'red'}});
    press('+');press(letter);press('1');get('[data-check]').onclick();
    assert.equal(events[0].correct,correct);
    assert.equal(events[0].observed,expected);
    assert.doesNotMatch(events[0].cue,/insignia|paint|emblem|diamond|Kestrel|Morrow/i);
    if (t===0) assert.match(events[0].cue,/right and bottom/);
  });
});

test('opening compact photo details preserves zoom, tone adjustments and both choices',context=>{
  const {get,press,events}=review(context);
  const details=get('.im-details-toggle');
  assert.match(get('section').innerHTML,/class="im-details-toggle" aria-controls="im-details" aria-expanded="false"/);
  press('+');press('1');press('b');
  const exposure=get('[data-exposure]');
  exposure.value='-1.1';
  exposure.oninput();
  const before={...get('.im-view').style};
  details.onclick();
  assert.equal(details['aria-expanded'],'true');
  details.onclick();
  assert.equal(details['aria-expanded'],'false');
  assert.equal(get('output').value,'1.5×');
  assert.deepEqual(get('.im-view').style,before);
  get('.im-panel').scrollTop=130;
  get('[data-check]').onclick();
  assert.equal(events[0].correct,true);
  assert.equal(get('.im-panel').scrollTop,0);
  assert.equal(get('section').classList.has('im-reviewed'),true);
  assert.equal(get('[data-done]').hidden,false);
});

test('review keeps the original exposure while the live clock moves and follows manual controls',context=>{
  const clock=makeClock();
  clock.seek(18);clock.setRate(600);clock.play();clock.tick(0);
  const saved=[];
  const {get,press,dispose,events}=review(context,{clock,onPlayback:()=>saved.push([clock.rate,clock.playing])});
  assert.match(get('section').innerHTML,/Photo 00:00:18Z/);
  assert.equal(get('.im-watch b').textContent,'Live · 600×');
  clock.tick(1000);dispose.updateTime();
  assert.equal(get('.im-watch time').textContent,'00:10:18Z');
  assert.match(get('section').innerHTML,/Photo 00:00:18Z/);
  press('p');
  assert.equal(get('.im-watch b').textContent,'Paused · 600×');
  assert.equal(clock.tick(3000),618);
  get('[data-slower]').onclick();
  get('[data-playback]').onclick();
  clock.tick(4000);clock.tick(5000);
  press('Escape');
  assert.deepEqual(saved,[[600,false],[120,false],[120,true]]);
  assert.deepEqual(events,['removed','closed']);
  assert.equal(clock.t,738);
  assert.equal(clock.rate,120);
  assert.equal(clock.playing,true);
});

test('retake respects a manual pause during reverse playback',context=>{
  const clock=makeClock();
  clock.seek(400);clock.setRate(-30);clock.play();clock.tick(0);
  let retake;
  const {get,press}=review(context,{clock,onRetake:()=>retake=[clock.t,clock.rate,clock.playing]});
  assert.equal(get('.im-watch b').textContent,'Rewind · 30×');
  clock.tick(500);
  press('P');
  get('[data-faster]').onclick();
  get('[data-retake]').onclick();
  assert.deepEqual(retake,[385,-120,false]);
});
