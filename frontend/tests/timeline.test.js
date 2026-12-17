import test from 'node:test';
import assert from 'node:assert/strict';
import {adjustPlayback,makeClock,countdownText,togglePlayback,isReplaying,playbackStatus,returnToLatest,positionAt,eventsAt,clockText,RATES,MAX_RATE,DEFAULT_RATE,nearestRate} from '../src/timeline.js';
test('clock is independent of render frequency and reverses precisely', () => {
  const run = hz => {const c=makeClock();c.setRate(30);c.play();for(let i=0;i<=hz*10;i++)c.tick(i*1000/hz);return c;};
  assert.ok(Math.abs(run(30).t - run(144).t) < 1e-7);
  const c=run(60); c.setRate(-30); c.play(); c.tick(11000);c.tick(21000);assert.equal(c.t,0);assert.equal(c.playing,false);
});
test('seek clamps and ignores invalid values; endpoints pause',()=>{
  const c=makeClock();c.seek(90000);assert.equal(c.t,86400);c.play();assert.equal(c.playing,false);c.seek(NaN);assert.equal(c.t,86400);
  c.seek(86399);c.setRate(120);c.play();c.tick(0);c.tick(1000);assert.equal(c.t,86400);assert.equal(c.playing,false);
  assert.equal(clockText(86400),'24:00:00');
});
test('route interpolation crosses the antimeridian and is time-pure',()=>{
 const route=[{t:0,lat:0,lon:179,alt:1},{t:100,lat:0,lon:-179,alt:3}];
 assert.ok(Math.abs(Math.abs(positionAt(route,50).lon)-180)<1e-6);assert.equal(positionAt(route,50).alt,2);
 const p=positionAt(route,20);positionAt(route,90);assert.deepEqual(positionAt(route,20),p);
});
test('replay does not duplicate events and active effects expire',()=>{
 const events=[{id:'a',t:3,end:5},{id:'b',t:7}];
 assert.deepEqual(eventsAt(events,4,{active:true}).map(x=>x.id),['a']);assert.deepEqual(eventsAt(events,6,{active:true}),[]);
 eventsAt(events,10);assert.deepEqual(eventsAt(events,4).map(x=>x.id),['a']);assert.equal(events.length,2);
});

function requirementWorld() {
  return {duration:86400, assets:[{id:'EO-1',sensor:'EO'},{id:'RF-1',sensor:'RF'},{id:'SAR-1',sensor:'SAR'}],satellites:[],
    pirs:[{id:'PIR-A',issued:100,deadline:1000,priority:2,lat:15,lon:115,preferred_sensor:'EO'}],events:[],collections:[]};
}
function observation(asset,sensor,t,completed_at,confidence=.8) {
  return {id:`job-${asset}-${t}`,pir:'PIR-A',asset,t,completed_at,result:{sensor,confidence}};
}
test('pausing and resuming retains reverse until midnight, then Play moves forward',()=>{
  const clock=makeClock();
  clock.seek(65);
  clock.setRate(-30);
  togglePlayback(clock);
  clock.tick(0);
  assert.equal(clock.tick(1000),35);
  togglePlayback(clock);
  assert.equal(clock.tick(30000),35);
  togglePlayback(clock);
  clock.tick(31000);
  assert.equal(clock.tick(32000),5);
  assert.equal(clock.tick(33000),0);
  assert.equal(clock.playing,false);
  togglePlayback(clock);
  clock.tick(34000);
  assert.equal(clock.tick(35000),30);
  assert.equal(clock.rate,30);
});

test('camera countdowns retain the hour when an interruption is longer than an hour',()=>{
  assert.equal(countdownText(6300),'01:45:00');
  assert.equal(countdownText(3599.1),'01:00:00');
  assert.equal(countdownText(3599),'59:59');
  assert.equal(countdownText(.1),'00:01');
  assert.equal(countdownText(-.1),'00:00');
});

test('the transport distinguishes rewind, earlier playback and the live watch',()=>{
  const c=makeClock(90);
  c.seek(90);
  assert.equal(playbackStatus(c,90,90),'EXERCISE COMPLETE');
  c.setRate(-30);c.play();
  assert.equal(playbackStatus(c,90,90),'REWINDING');
  c.tick(0);c.tick(500);c.pause();
  assert.equal(playbackStatus(c,90,90),'REPLAY · PAUSED');
  c.setRate(30);c.play();
  assert.equal(playbackStatus(c,90,90),'REPLAY');
  assert.equal(playbackStatus(c,75,90),'LIVE PLAYBACK');
  assert.equal(isReplaying(75,75.009),false);
  assert.equal(isReplaying(75,75.011),true);
  c.pause();
  assert.equal(playbackStatus(c,75,90),'PAUSED');
});

test('returning to the latest time restores forward speed and holds the precise frame',()=>{
  const c=makeClock();
  c.seek(400);c.setRate(-600);c.play();
  c.tick(0);c.tick(500);
  returnToLatest(c,400.375);
  c.tick(8000);
  assert.equal(c.t,400.375);
  assert.equal(c.rate,600);
  assert.equal(c.playing,false);
  returnToLatest(c,300);
  assert.equal(c.t,400.375);
  togglePlayback(c);c.tick(9000);c.tick(10000);
  assert.equal(c.t,1000.375);
  returnToLatest(c,86400);togglePlayback(c);
  assert.equal(c.playing,false);
});

test('new watches run at real time and manual speed steps preserve direction and pause',()=>{
  const clock=makeClock();
  clock.play();
  clock.tick(0);
  assert.equal(clock.tick(2000),2);
  clock.seek(15000);
  clock.setRate(-50);
  adjustPlayback(clock,'faster');
  assert.equal(clock.rate,-100);
  adjustPlayback(clock,'faster');
  assert.equal(clock.rate,-1000);
  clock.tick(2000);
  adjustPlayback(clock,'faster');
  assert.equal(clock.tick(3000),14000);
  adjustPlayback(clock,'toggle');
  adjustPlayback(clock,'slower');
  assert.equal(clock.rate,-100);
  assert.equal(clock.tick(5000),14000);
  clock.setRate(2);
  adjustPlayback(clock,'slower');
  assert.equal(clock.rate,1);
  clock.setRate(2);
  adjustPlayback(clock,'faster');
  assert.equal(clock.rate,10);
  assert.equal(clock.playing,false);
});

test('direct speed selection changes the running clock and ignores unsupported rates',()=>{
  const clock = makeClock();
  clock.play();
  for (const rate of [1000,1,50,10,100]) {
    adjustPlayback(clock,rate);
    assert.equal(clock.rate,rate);
    assert.equal(clock.playing,true);
  }
  for (const value of [0,30,9999]) adjustPlayback(clock,value);
  assert.equal(clock.rate,100);
});

test('the transport offers 1, 10, 50, 100 and 1000 times and nothing faster',()=>{
  assert.deepEqual(RATES,[1,10,50,100,1000]);
  assert.equal(MAX_RATE,1000);
  assert.equal(DEFAULT_RATE, 1);
  assert.equal(makeClock().rate, 1);
  assert.ok(RATES.includes(DEFAULT_RATE));
  const clock=makeClock();
  // every step up and down the list, in both directions, lands on an offered speed
  for(const direction of [1,-1]){
    clock.setRate(direction);
    const seen=[clock.rate];
    for(let i=0;i<6;i++){adjustPlayback(clock,'faster');seen.push(clock.rate);}
    assert.deepEqual(seen,[1,10,50,100,1000,1000,1000].map(r=>r*direction));
    for(let i=0;i<6;i++){adjustPlayback(clock,'slower');seen.push(clock.rate);}
    assert.deepEqual(seen.slice(7),[100,50,10,1,1,1].map(r=>r*direction));
  }
  // the clock itself goes no faster than the fastest speed, whatever it is handed
  clock.setRate(3600);assert.equal(clock.rate,1000);
  clock.setRate(-1e9);assert.equal(clock.rate,-1000);
  clock.seek(0);clock.setRate(1000);clock.play();clock.tick(0);
  assert.equal(clock.tick(1000),1000);
});

test('a speed kept by an earlier build is brought to the nearest offered, in its own direction',()=>{
  for(const [old,now] of [[1,1],[30,50],[120,100],[600,1000],[3600,1000],[-30,-50],[-120,-100],[-600,-1000],[-3600,-1000],
    [10,10],[50,50],[100,100],[1000,1000],[2,1],[5,10],[22.3,10],[22.4,50],[1e9,1000],[.2,1]])assert.equal(nearestRate(old),now,String(old));
  for(const none of [0,NaN,undefined,null,'fast',Infinity])assert.equal(nearestRate(none),DEFAULT_RATE,String(none));
  assert.equal(nearestRate('120'),100);
});

test('the exact last frame stops the watch both ways at ordinary display refresh rates',()=>{
  for(const hz of [24,30,60,120,144]){
    const clock=makeClock();
    for(const direction of [1,-1]){
      clock.setRate(direction*1000);
      clock.play();
      for(let i=0;i<=87*hz;i++)clock.tick(1500+i*1000/hz);
      assert.equal(clock.t,direction===1?86400:0,hz+' Hz');
      assert.equal(clock.playing,false);
    }
  }
});

test('repeated playback commands, invalid changes and stale frames do not alter elapsed time',()=>{
  const clock=makeClock();
  clock.setRate(600);clock.play();clock.tick(0);
  assert.equal(clock.tick(1000),600);
  clock.play();
  clock.setRate(600);
  assert.equal(clock.tick(1100),660);
  clock.setRate(0);
  clock.seek(NaN);
  assert.equal(clock.tick(1200),720);
  assert.equal(clock.tick(1150),720);
  assert.equal(clock.tick(1200),720);
  assert.equal(clock.tick(1300),780);
  clock.seek(86400);
  assert.equal(clock.tick(1400),86400);
  assert.equal(clock.playing,false);
  clock.setRate(-30);clock.play();clock.tick(1500);
  clock.seek(0);
  assert.equal(clock.tick(1600),0);
  assert.equal(clock.playing,false);
});
