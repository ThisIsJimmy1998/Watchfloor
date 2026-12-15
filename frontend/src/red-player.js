import {isCamera} from './camera-roster.js';
// A small adversarial card player for the photo game. Its entire observation
// consists of the player's game actions and the public score. No map inputs.
const games=new Map();
const cards=[
  {name:'Flyby',art:'loss',setting:'offshore',cost:3},
  {name:'Washout',art:'glare',setting:'glare',cost:2},
  {name:'Signal breakup',art:'breakup',setting:'breakup',cost:1},
  {name:'Flyby',art:'loss',setting:'coast',cost:6}
];
const kinds=['open','assign','photo','match','watch'];
const capacity=6;
function balance(moves,t) {
  // Count in seconds so an exact recharge cannot fall just below an
  // integer point after several deductions.
  const full=capacity*540;
  let left=full, at=0;
  for(const move of moves){
    if(move.start>t)break;
    left=Math.min(full,left+move.start-at)-move.cost*540;
    at=move.start;
  }
  return Math.min(full,left+t-at)/540;
}
function roll(seed,salt) {
  let x=seed|0;
  for(const c of salt)x=Math.imul(x^c.charCodeAt(0),16777619);
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0)/4294967296;
}
function sources(world){
  return [...world.assets,...(world.satellites||[])].filter(isCamera);
}
function play(game,action) {
  const {asset,kind,at}=action;
  const source=game.sources.get(asset);
  if(!source || !kinds.includes(kind) || !(Number.isFinite(at)&&at>=0&&at<game.duration))return;
  const {history,moves}=game;
  const last=history.at(-1);
  if(last && (last.at>at || last.at===at && last.kind===kind && last.asset===asset))return;
  // Clicking on a camera repeatedly while paused does not buy extra turns.
  if(history.some(row=>row.asset===asset&&row.kind===kind&&at-row.at<12))return;
  history.push(action);
  if(moves.some(m=>m.end+15>at && (m.asset===asset || m.t+5>at)))return;
  const budget=balance(moves,at);
  const air=source.kind!=='satellite';
  const recent=history.filter(h=>at-h.at<2400);
  const use=recent.filter(h=>h.asset===asset);
  const wins=use.filter(h=>h.kind==='match').length;
  const streak=use.filter(h=>h.kind==='photo').length;
  // Draw once per assignment. A long camera session cannot reroll this
  // card every time the watch ticks.
  const order=history.findLast(h=>h.asset===asset&&h.kind==='assign');
  const passInHand=roll(game.seed,'pass/'+asset+'/'+(order?.at??0))<.2;
  const diversity=new Set(recent.map(h=>h.asset)).size;
  const previous=moves.at(-1);
  const key=history.length+'/'+at+'/'+kind+'/'+asset;
  const random=tag=>roll(game.seed,key+'/'+tag);
  // Weigh playing a card against keeping the points for a later turn.
  const pressure={assign:.9,open:.32,watch:.86,photo:1.05,match:1.28}[kind]
    +Math.min(.9,use.length*.12)+Math.min(.6,wins*.3);
  let score=1.29+.25*random('hold')+Math.max(0,3-budget)*.13;
  let choice;
  for(const card of cards){
    if(card.cost>budget)continue;
    const flyby=card.art==='loss';
    if(flyby&&(!air||game.sources.size<2))continue;
    const retire=card.cost===capacity;
    // A pass now costs a whole aircraft. Reserve the regular card for
    // sustained play and the full-cost version for repeated matches.
    if(flyby && !retire && (!passInHand||kind!=='watch'||use.filter(h=>h.kind==='watch').length<2))continue;
    if(flyby && moves.some(m=>m.art==='loss'&&at-m.t<2400))continue;
    if(retire && wins<3)continue;
    const affinity=retire?1.25:flyby? .16+.15*streak
      :card.art==='glare'?(air?.05:.39):Math.min(.46,.09*diversity);
    const repeat=card.art===previous?.art ? .53 : 0;
    const value=pressure+affinity+.73*random(card.name)-repeat-.08*card.cost;
    if(value>score){score=value;choice=card;}
  }
  if(!choice)return;
  const delay=Math.round(34+random('delay')*78);
  const t=at+delay;
  if(t>=game.duration)return;
  const length=choice.art==='loss' ? game.duration : Math.round(41+choice.cost*14+random('end')*67);
  const move={...choice,asset,start:at,t,end:Math.min(game.duration,t+length)};
  moves.push(move);
  return move;
}
export function withRedPlayer(world) {
  if(!world.meta?.fictional)return world;
  const key='watchfloor.red.v1.'+JSON.stringify([world.id,world.epoch,world.seed]);
  let game=games.get(key);
  if(!game){
    game={seed:world.seed,duration:world.duration||86400,key,sources:new Map(sources(world).map(a=>[a.id,a])),moves:[],history:[]};
    let rows;
    try{ rows=JSON.parse(globalThis.localStorage?.getItem(key)); }catch{}
    if(Array.isArray(rows))for(const row of rows)if(row)play(game,row);
    games.set(key,game);
  }
  // An action may have reached storage after the last clock checkpoint.
  // Protect that action on replay without advancing to a scheduled effect.
  const latest=game.history.at(-1)?.at;
  const meta=latest>(world.meta.playback_high_water??0)
    ? {...world.meta,playback_high_water:latest} : world.meta;
  return {...world,meta,redGame:game,redMoves:game.moves};
}
export function redRespond(world,asset,kind,at){
  const game=world.redGame;
  if(!game)return;
  const before=game.history.length;
  const move=play(game,{asset,kind,at});
  if(before!==game.history.length){
    try{globalThis.localStorage?.setItem(game.key,JSON.stringify(game.history));}catch{}
  }
  return move;
}
export function redStatus(world,t) {
  const moves=(world.redMoves||[]).filter(m=>m.start<=t);
  return {moves,points:Math.floor(balance(moves,t)),capacity};
}
