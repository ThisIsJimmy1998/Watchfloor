import test from 'node:test';
import assert from 'node:assert/strict';
import {world,newGame} from './helpers.js';
import {simulate} from '../src/game.js';
import {outbriefHtml} from '../src/outbrief.js';
import {pictureHistory,pictureHtml} from '../src/outbrief-picture.js';

test('the live summary cannot show Red’s private picture and old logs require no reconstruction',()=>{
  const game=newGame();
  assert.ok(game.sim.redWatch);
  assert.doesNotMatch(outbriefHtml(world,game,world.duration-1),/ob-picture|ob-history|Airfield looks/);
  assert.match(outbriefHtml(world,game,world.duration),/class="ob-history"/);
  assert.equal(pictureHtml(world,null,String),'');
});

test('a report enters the chart once and never supports an assessment before it arrived',()=>{
  const reviews=[180,260,500,720].map(t=>({t,patrols:[],forecast:[{sector:'B',reports:['late'],confidence:.6}]}));
  const reports=[{t:150,noticed:300,id:'late'},{t:320,noticed:950,id:'next'}];
  const history=pictureHistory({reports,reviews},600);
  assert.deepEqual(history.map(h=>h.news.map(r=>r.id)),[[],[],['late']]);
  assert.deepEqual(history.map(h=>h.forecast.length),[0,0,1]);
  assert.deepEqual(history.at(-1).forecast[0].basis,[reports[0]]);
});

test('end-of-watch changes can be traced from delayed observations to patrol decisions',()=>{
  const id=world.pirs.find(p=>!p.issued&&!p.moving).id;
  const sim=simulate(world,{orders:[{t:240,id:'O1',asset:'MQ9-1',pir:id,profile:'close',runway:true}]});
  const before=JSON.stringify(sim.redWatch);
  const html=pictureHtml(world,sim.redWatch,String);
  assert.match(html,/moved in to investigate/);
  assert.match(html,/Report received/);
  assert.match(html,/Radar contacts/);
  assert.doesNotMatch(html,/MQ9-1|NaN|undefined|PIR-/);
  assert.equal(before,JSON.stringify(sim.redWatch));
});
