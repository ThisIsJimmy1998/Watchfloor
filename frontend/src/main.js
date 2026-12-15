import {cameraName, cameraSources, cameraViewLabel, cameraWorld, droneClass, isCamera, isDrone, isSatellite} from './camera-roster.js';
import {withExtensions,canExtend,extensionCount,extendDeadline} from './extensions.js';
import {reportsAt} from './analyst-desk.js';
import {acceptsMode,rosterSensor} from './photo-modes.js';
import {mountStillButton} from './world-still.js';
import './world-still.css';
import {mountHangar} from './hangar.js';
import {mountHarbor} from './harbor.js';
import {playerId} from './player-id.js';
import {albumHTML} from './album.js';
import {redRespond,withRedPlayer} from './red-player.js';
import {coastalStories} from './coastal-stories.js';
import './encounters.css';
import './approach.css';
import {advanceWatch} from './watch-intervals.js';
import {shiftName} from './watch-shifts.js';
import {passDuration,passWindow} from './sky-pass.js';
import {aircraftLost,gameEvents,interruptionAt,disruptions,interruptionLog,nextCameraPause} from './interruptions.js';
import {visibilityAt} from './visibility.js';
import {mountBriefing} from './cast.js';
import {startCamera, cameraRole, modesFor} from './photography.js';
import {assignDrone,cameraFlights,flightStatus,flightWorld,isParked,stopsFor,TRIP} from './autopilot.js';
import {aircraftIcon} from './tracking-art.js';
import {redAirIcon} from './red-art.js';
import {redFlight} from './red-fleet.js';
import {rollAt} from './film-roll.js';
import {earlierExposures,photoName,captureCaption,canAnalyzeArtwork} from './photo-history.js';
import {photoRecapHTML} from './photo-recap.js';
import {photoCredit,photoEvidence} from './photo-evidence.js';
import {mountImagery} from './imagery.js';
import {publicEvents} from './public-events.js';
import {saveAssessment, displayAssessmentsAt, presentAssessment} from './assessments.js';
import {openLedger} from './ledger.js';
import {createSound} from './sound.js';
import {renderReview} from './review.js';
import {createWorld} from './world.js';
import {makeClock, clockText, countdownText, togglePlayback, isReplaying, playbackStatus, returnToLatest, positionAt, eventsAt, pirsAt, RATES, DURATION, clamp} from './timeline.js';
import './style.css';
import './immersive.css';
import './film-roll.css';

const CA = window.CA = window.CA || {};
CA.views = CA.views || {};
const icons = {
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
  theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',
  surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',
  play:'<path d="m8 5 11 7-11 7z"/>', pause:'<path d="M8 5v14M16 5v14"/>',
  back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>', forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',
  satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',
  aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',
  ship:'<path d="M3 14h18l-4 6H7zM6 14V9h12v5M9 9V5h6v4M12 5V2M2 22l3-1 4 1 4-1 4 1 5-1"/>',
  target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
  clouds:'<path d="M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 0 10z"/>',
  layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
  reset:'<path d="M4 7a9 9 0 1 1-1 8M3 2v6h6"/>',
};
function icon(name, size=18) { return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.target}</svg>`; }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(tag, cls, html) { const e=document.createElement(tag); if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e; }
function button(label, html, fn, cls='') {const b=el('button',cls,html);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b;}
let S = null;

function render(root, payload, api) {
  const base=withRedPlayer(coastalStories(cameraWorld(payload)));
  payload=flightWorld(withExtensions(base,base.duration??DURATION));
  if (!S || S.root !== root || S.payload.id !== payload.id) {
    if(S) destroy();
    S={root,payload,api,sound:createSound(),clock:makeClock(payload.duration),selected:null,tab:'requirements',view:'theatre',
      options:{encounters:!window.matchMedia('(prefers-reduced-motion: reduce)').matches,coverage:true,weather:true,orbits:true,labels:true,trails:true,cinematic:false,quality:'high'},
      raf:0,lastUI:0,briefing:!payload.meta?.briefed,chapter:0,pending:false,highWater:Math.max(payload.meta?.committed_time||0,payload.meta?.playback_high_water||0),modal:null,lastCheckpoint:performance.now(),lastMessage:null};
    S.events=gameEvents(payload,publicEvents(payload));S.lastMessage=payload.meta?.command_message; S.clock.seek(payload.meta?.playback_time||0);S.clock.setRate(S.briefing?1:payload.meta?.playback_rate||1);
    root.replaceChildren(); build();
    S.world=createWorld(S.stage,payload,{onSelect:activateAsset,onPickStop:pickStop,onCameraEarthChange:()=>S?.camera?.update(performance.now(),true),onStatus:text=>{if(S)S.status.textContent=text;}});
    if(S.briefing) showBriefing(true); else if(payload.meta?.playback_playing!==false)S.clock.play();
    S.keyHandler=keyboard;window.addEventListener('keydown',S.keyHandler);
    S.saveOnExit=()=>{if(S?.api.local&&window.CA_EMBEDDED&&!S.firstBriefing)checkpoint();};
    window.addEventListener('pagehide',S.saveOnExit);
    // Background tabs can miss frames. The next tick accounts for elapsed
    // time without changing a manually paused or rewinding watch.
    S.visibilityHandler=()=>{if(document.hidden)S?.saveOnExit();};
    document.addEventListener('visibilitychange',S.visibilityHandler);
    if(!S.briefing)frame(performance.now());
  } else {
    S.payload=payload;S.events=gameEvents(payload,publicEvents(payload));S.api=api;S.pending=false;
    S.highWater=Math.max(S.highWater,payload.meta?.committed_time||0,payload.meta?.playback_high_water||0);
    // Geometry is immutable within a run. Dynamic collection effects are refreshed separately.
    if(S.world.setPayload)S.world.setPayload(payload);
    const message=payload.meta?.command_error||payload.meta?.command_message;
    if(payload.meta.command_error)S.saved=null; if(message&&message!==S.lastMessage){toast(message,!!payload.meta.command_error);S.lastMessage=message;}

    updatePanel(true);
  }
  api.setHeight(920);
  CA.test={view:'continuous',state:()=>({t:S.clock.t,playing:S.clock.playing,rate:S.clock.rate,view:S.view,selected:S.selected,briefing:S.briefing,tab:S.tab,events:eventsAt(S.events,S.clock.t).map(e=>e.id),...S.world.diagnostics()}),
    seek:t=>{S.clock.seek(t);updateUI(true);},play:()=>S.clock.play(),pause:()=>S.clock.pause(),setRate:r=>S.clock.setRate(r),setView:v=>setView(v),select:selectAsset,skip:launch,tab:t=>setTab(t)};
}

// Visible contacts get a shared silhouette. Keep individual liveries in the camera.
function contactIcon(asset,size=26){
  return redFlight(asset) ? redAirIcon(size) : icon('target',22);
}
function assetIcon(a,size=20){
  return a.side==='blue' && (a.kind==='aircraft'||a.kind==='drone') ? aircraftIcon(a,size) : icon(a.kind,size);
}
function build() {
  const shell=S.shell=el('main','wf-shell');S.root.append(shell);
  const header=el('header','wf-header',`<div class="wf-brand">${icon('orbital',28)}<div><strong>WATCHFLOOR<span> / 04</span></strong><small>CORAL HORIZON</small></div></div><nav class="wf-topnav" aria-label="Experience"><span class="active"><i></i> ON WATCH</span><button type="button" data-brief>MISSION BRIEF</button><button type="button" data-about>DATA & SOURCES</button><button data-review>REVIEW</button></nav><div class="wf-header-right"><span class="wf-signal">${icon('satellite',15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);
  shell.append(header);header.querySelector('[data-brief]').onclick=()=>showBriefing();header.querySelector('[data-about]').onclick=showSources;header.querySelector('[data-review]').onclick=review;
  header.querySelector('nav').insertBefore(button('OPFOR','OPFOR',showOpfor),header.querySelector('[data-about]'));
  const audio=button('Toggle ambient audio','SOUND OFF',async()=>{
    try{await S.sound.enable(!S.audioOn); S.audioOn=!S.audioOn; audio.textContent=S.audioOn?'SOUND ON':'SOUND OFF';}
    catch{toast('Audio unavailable in this browser.',true);}
  });
  header.querySelector('nav').append(button('Event log','LOG',()=>{
    checkpoint();
    const dialog=openModal('Event log',clockText(S.clock.t)+' UTC');
    const host=el('div','wf-review-host');dialog.append(host);
    openLedger(host,playerView(),S.clock.t,{focus:selectAsset,seek:at=>{S.clock.seek(at);updateUI(true);checkpoint();},close:closeModal});
  }),audio);
  const space=S.space=el('div','wf-space');shell.append(space);S.stage=el('div','wf-stage');space.append(S.stage);
  S.status=el('div','wf-render-status','Loading Earth imagery…');space.append(S.status);
  const overview=el('section','wf-overview','<div class="wf-eyebrow"><span class="wf-live-dot"></span> TRACKING MAP</div><h1>South China Sea</h1>');space.append(overview);
  const notice=S.airNotice=el('aside','wf-air-notice');
  notice.hidden=true;
  const info=el('div','wf-air-count','<small>'+redAirIcon(18)+'<span></span></small><strong role="timer"></strong>');
  S.airTitle=info.querySelector('small span');
  S.airTime=info.querySelector('strong');
  const chooseFlight=camera=>{
    if(S.airLost){cameraMenu();return;}
    const live=passWindow(S.payload,null,S.clock.t);
    if(!live||live.event.id!==S.airId)return;
    if(camera)openCamera(live.event.asset);
    else selectAsset(live.event.asset);
  };
  notice.append(info,button('Follow affected aircraft',icon('arrow',16)+' Follow',()=>chooseFlight(false)),
    button('Use affected camera',icon('eye',16)+' Camera',()=>chooseFlight(true)));
  notice.append(button('Switch cameras',icon('eye',16)+' Switch cameras',()=>cameraMenu(),'wf-air-switch'));
  space.append(notice);
  const dock=el('div','wf-dock');space.append(dock);
  S.next=button('Follow a visible contact',icon('target')+'<span data-visible></span>'+icon('arrow',16),followNext,'wf-contact-next');
  const board=button('Open requirements',icon('list')+'<span>Requirements</span><b data-pir-count>—</b>',()=>togglePanel('requirements'));
  S.pirCount=board.querySelector('[data-pir-count]');
  dock.append(S.next,button('Contact list and assessments',icon('eye')+'<span>Imagery</span>',()=>togglePanel('red')),board);
  S.contactCount=S.next.querySelector('[data-visible]');
  const views=el('div','wf-view-rail');space.append(views);S.viewButtons={};
  for(const [name,label] of [['theatre','Theatre'],['globe','Earth'],['orbital','Orbit'],['surface','Surface']]){
    const b=button(`${label} view`,`${icon(name,20)}<span>${label}</span>`,()=>setView(name),'wf-view'+(name===S.view?' active':''));views.append(b);S.viewButtons[name]=b;
  }
  const tools=el('div','wf-world-tools');space.append(tools);
  const tour=button('Director camera',icon('eye')+'<span>DIRECTOR</span>',()=>setView('director'),'wf-tool');
  tools.append(button('Task aircraft',icon('arrow',17)+'<span>Task aircraft</span>',dispatch,'wf-tool wf-dispatch-open'));
  tools.append(button('Choose camera',icon('eye')+'<span>CAMERAS</span>',()=>cameraMenu(),'wf-tool wf-camera-open'));
  tools.append(button('Blue hangar',aircraftIcon({},22)+'<span>HANGAR</span>',showHangar,'wf-tool'));
  tools.append(button('Photo roll',icon('layers')+'<span>PHOTOS</span>',openRoll,'wf-tool'));
  tools.append(tour);S.viewButtons.director=tour;
  tools.append(button('Scene layers',`${icon('layers')}<span>LAYERS</span>`,showLayers,'wf-tool'));
  mountStillButton(tools, async()=>{
    const run=S;
    try{
      syncContacts(run.clock.t);
      run.world.update(run.clock.t,run.options);
      const {width,height}=await run.world.saveStill();
      if(S===run)toast(`PNG download started · ${width} × ${height}`);
    }catch(error){
      console.error('Cannot save this view',error);
      if(S===run)toast('Could not save the 3D view. Check WebGL and try again.',true);
    }
  });
  tools.append(button('Hide chart controls',icon('expand'),()=>{S.options.cinematic=!S.options.cinematic;shell.classList.toggle('cinematic',S.options.cinematic);},'wf-tool'));
  S.selection=el('div','wf-selected hidden');space.append(S.selection);
  const panel=S.panel=el('aside','wf-panel');space.append(panel);panel.inert=true;
  const tabs=el('div','wf-panel-tabs');panel.append(tabs);S.tabButtons={};
  for(const [id,name] of [['requirements','PIRs'],['assets','Assets'],['red','Imagery'],['white','White Cell']]){const b=button(name,name,()=>setTab(id),id===S.tab?'active':'');tabs.append(b);S.tabButtons[id]=b;}
  S.panelBody=el('div','wf-panel-body');panel.append(S.panelBody);
  const panelFoot=el('div','wf-panel-foot',`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${icon('info',16)}</button>`);panel.append(panelFoot);panelFoot.querySelector('[data-dismiss]').onclick=hidePanel;panelFoot.lastElementChild.onclick=showSources;
  S.feed=el('div','wf-live-feed');space.append(S.feed);
  const legend=el('div','wf-map-legend','<span><i class="blue"></i>COLLECTION</span><span><i class="red"></i>CONTACT</span><span><i class="neutral"></i>CIVILIAN</span>');space.append(legend);
  const timeline=el('section','wf-timeline');shell.append(timeline);
  const tlTop=el('div','wf-timeline-top',`<div class="wf-clock-block"><span>EXERCISE TIME · UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div><div class="wf-time-mode"><b data-mode>PAUSED</b><span>24-hour continuous timeline</span></div>`);timeline.append(tlTop);S.clockEl=tlTop.querySelector('[data-clock]');S.dateEl=tlTop.querySelector('[data-date]');S.modeEl=tlTop.querySelector('[data-mode]');
  S.latestButton=button('Go to latest time','REPLAY · GO TO LATEST',()=>{
    returnToLatest(S.clock,S.highWater);
    updateUI(true);checkpoint();
    S.playButton.focus({preventScroll:true});
  },'wf-latest');
  S.clockEl.before(S.latestButton);
  const transport=tlTop.querySelector('.wf-transport');transport.append(button('Rewind',icon('back'),()=>{S.clock.setRate(-Math.abs(S.clock.rate));S.clock.play();updateUI(true);checkpoint();},'wf-rewind'));
  S.playButton=button('Play simulation',icon('play',23),toggleWatch,'wf-play');transport.append(S.playButton);
  transport.append(button('Play forward',icon('forward'),()=>{S.clock.setRate(Math.abs(S.clock.rate));S.clock.play();updateUI(true);checkpoint();}));
  const rates=el('div','wf-rates');transport.append(rates);S.rateButtons=[];
  for(const rate of RATES){const b=button(`${rate} times speed`,`${rate}×`,()=>{S.clock.setRate(rate*(S.clock.rate<0?-1:1));updateUI(true);checkpoint();},rate===Math.abs(S.clock.rate)?'active':'');rates.append(b);S.rateButtons.push([rate,b]);}
  const scrubWrap=el('div','wf-scrub-wrap');timeline.append(scrubWrap);S.eventTicks=el('div','wf-event-ticks');scrubWrap.append(S.eventTicks);
  S.scrub=el('input','wf-scrub');S.scrub.type='range';S.scrub.min=0;S.scrub.max=S.payload.duration||DURATION;S.scrub.step=1;S.scrub.value=0;S.scrub.setAttribute('aria-label','Scrub exercise time');scrubWrap.append(S.scrub);
  S.scrub.addEventListener('change',checkpoint);
  S.scrub.addEventListener('input',()=>{S.clock.seek(+S.scrub.value);updateUI(true);});
  const ruler=el('div','wf-ruler');for(let h=0;h<=24;h+=3)ruler.append(button(`Seek to ${h}:00`,`${String(h).padStart(2,'0')}:00`,()=>{S.clock.seek(h*3600);S.highWater=Math.max(S.highWater,S.clock.t);updateUI(true);checkpoint();}));timeline.append(ruler);
  const footer=el('footer','wf-footer','<span>SCROLL TO ZOOM <i>·</i> OPEN CAMERA FOR DETAIL <i>·</i> SPACE TO PAUSE</span><span>FICTIONAL TRAFFIC  ·  PUBLIC ORBITS</span>');shell.append(footer);
  S.toast=el('div','wf-toast hidden');shell.append(S.toast);
  updateUI(true);
}
function scoredWorld(t){
  const key=[S.photoRevision,t,S.payload.collections?.length].join();
  if(S.scoreKey!==key || S.scoreBase!==S.payload){
    S.scoreKey=key;S.scoreBase=S.payload;
    const view=withExtensions(S.payload,t);
    S.scored={...view,collections:[...(view.collections||[]),...photoEvidence(view,t)]};
  }
  return S.scored;
}
function playerView(){
  return {...scoredWorld(S.clock.t),events:S.events,assets:S.payload.assets.filter(a=>a.side!=='red')};
}
function findAsset(id){
  return S.payload.assets.find(a=>a.id===id)||S.payload.satellites.find(a=>a.id===id);
}
function hidePanel(){
  S.space.classList.remove('board-open');
  S.panel.inert=true;
}
function togglePanel(name){
  if(S.tab===name&&S.space.classList.contains('board-open'))hidePanel();
  else setTab(name);
}
function setTab(name){
  S.panel.inert=false;
  S.space.classList.add('board-open');
  S.tab=name;
  for(const[n,b]of Object.entries(S.tabButtons))b.classList.toggle('active',n===name);
  updatePanel(true);
}
function setView(name){
  if(!S.viewButtons[name])return;
  S.view=name;
  if(name!=='surface'){
    S.selected=null;
    S.world?.focus(null);
    showSelected();
  }
  S.world?.setView(name);
  for(const [n,b]of Object.entries(S.viewButtons))b.classList.toggle('active',n===name);
}
function syncContacts(t){
  if(S.contactsTime===t&&S.contactsPayload===S.payload)return;
  S.contactsTime=t;S.contactsPayload=S.payload;
  const contacts=S.options.contacts=visibilityAt(S.payload,t);
  const label=contacts.size+' contact'+(contacts.size===1?'':'s');
  if(S.contactCount.textContent!==label)S.contactCount.textContent=label;
  S.next.disabled=!contacts.size;
  if(S.selected&&aircraftLost(S.payload,S.selected,t)){
    S.selected=null;
    setView('theatre');
  }
  if(S.selected&&findAsset(S.selected)?.side==='red'&&!contacts.has(S.selected)){
    S.selected=null;
    setView('theatre');
    toast('Contact lost. Recorded assessments are in Imagery.');
  }
}
function followNext(){
  syncContacts(S.clock.t);
  const ids=Array.from(S.options.contacts.keys());
  if(ids.length)selectAsset(ids[(ids.indexOf(S.selected)+1)%ids.length]);
}
// Only direct selections open a live camera. Playback and explicit Follow
// commands can still centre the chart without interrupting the player.
function activateAsset(id){
  if(S.assignment || S.camera || S.inspect || S.modal || S.briefing)return;
  const source=findAsset(id);
  if(!isCamera(source)){selectAsset(id);return;}
  if(isParked(source,S.clock.t)){assignment(source);return;}
  openCamera(id);
}
function selectCamera(id){
  if(aircraftLost(S.payload,id,S.clock.t))return;
  if(S.selected!==id && (S.view==='focus'||S.view==='surface'))setView('theatre');
  S.selected=id;
  S.world?.focus(id,false);
  showSelected();
}
function selectAsset(id){
  syncContacts(S.clock.t);
  const asset=findAsset(id);
  if(!asset||aircraftLost(S.payload,id,S.clock.t)||asset.side==='red'&&!S.options.contacts.has(id))return;
  hidePanel();
  S.selected=id;S.world?.focus(id);S.view='focus';
  for(const b of Object.values(S.viewButtons))b.classList.remove('active');
  showSelected();
}
function flightLabel(trip){
  if(trip.complete)return 'Parked';
  if(trip.returning)return 'Returning · '+clockText(trip.returnAt)+'Z';
  if(!trip.arrived)return 'ETA '+clockText(trip.eta)+'Z';
  return trip.oneWay?'Single pass until '+clockText(trip.passEnd)+'Z':'On station';
}
function showSelected(){
  const a=findAsset(S.selected);
  if(!a){S.selection.classList.add('hidden');return;}
  const contact=S.options.contacts?.get(a.id);
  const viewer=contact&&findAsset(contact.collector);
  const viewLabel=viewer&&cameraViewLabel(viewer);
  if(a.side==='red'&&!contact)return;
  const p=positionAt(a.route,S.clock.t);
  const card=S.selection;
  card.classList.remove('hidden');
  if(S.cardId!==a.id){
    S.cardId=a.id;
    card.innerHTML=`<div class="wf-selection-icon ${esc(a.side)}">${contact?contactIcon(a,34):assetIcon(a,36)}</div><div class="wf-track-name"><small></small><strong>${esc(contact?(contact.alias||'Contact'):(isDrone(a)?droneClass(a)+' · '+a.roster.type:cameraName(a)))}</strong><span></span></div>`;
    if(contact)card.append(button(viewLabel,icon('expand',16)+esc(viewLabel),()=>{
      const c=S.options.contacts.get(a.id);
      if(c)openCamera(c.collector,a.id);
    },'wf-snap wf-view-contact'));
    if(isCamera(a)){
      card.append(button('Open camera',icon('expand',16)+' Camera',()=>openCamera(a.id),'wf-snap'));
      if(isDrone(a))card.append(button('Assign PIR','Assign',()=>assignment(findAsset(a.id)),'wf-snap'));
    }
    card.append(button('Clear selection',icon('close',16),()=>setView('theatre')));
  }
  // The same contact can pass from one camera to another while selected.
  if(contact){
    const action=card.querySelector('.wf-view-contact');
    if(action.title!==viewLabel){
      action.title=viewLabel;
      action.setAttribute('aria-label',viewLabel);
      action.innerHTML=icon('expand',16)+esc(viewLabel);
    }
  }
  const flight=isDrone(a)?flightStatus(S.payload,a.id,S.clock.t):null;
  if(isDrone(a)){
    const title=flight&&!flight.complete?cameraName(a)+' · '+flight.pirId:droneClass(a)+' · '+a.roster.type;
    const heading=card.querySelector('.wf-track-name strong');
    if(heading.textContent!==title)heading.textContent=title;
  }
  card.querySelector('small').textContent=flight?(flight.arrived?'OVER ':'TO ')+flight.name+(flight.arrived?'':' · '+clockText(flight.eta)+'Z'):contact?'PHOTO SUBJECT':a.roster?a.roster.id+' · '+cameraName(a):a.side+' / '+a.kind;
  const outage=isCamera(a)&&interruptionAt(S.payload,a.id,S.clock.t);
  const assign=card.querySelector('[aria-label="Assign PIR"]');
  const parked=isParked(a,S.clock.t);
  const cameraButton=card.querySelector('[aria-label="Open camera"]');
  if(cameraButton)cameraButton.hidden=parked;
  if(flight?.oneWay)card.querySelector('small').textContent=flightLabel(flight);
  if(assign)assign.hidden=!!outage?.untilClose;
  if(outage)card.querySelector('small').textContent=outage.untilClose?'OFFLINE FOR THIS WATCH':'FEED OFFLINE  /  RETURNS '+clockText(outage.end)+'Z';
  else if(passWindow(S.payload,a.id,S.clock.t))
    card.querySelector('small').textContent='ON WATCH  /  '+cameraName(a);
  card.querySelector('.wf-track-name span').textContent=parked?'Parked · '+a.home.name:flight?
    droneClass(a)+' · '+a.roster.type:contact?(isDrone(viewer)?'Drone view':'Satellite view')+' · '+clockText(S.clock.t)+'Z':p.lat.toFixed(2)+'°  '+p.lon.toFixed(2)+'°  ·  '+p.alt.toFixed(1)+' km';
}
function showHangar(){
  hidePanel();
  const m=openModal('Blue hangar','AIRCRAFT  /  ARTWORK');
  S.disposeHangar=mountHangar(m,S.payload);
}
function dispatch(){
  const t=S.clock.t;
  hidePanel();
  const dialog=openModal('Task aircraft','01  /  CHOOSE A FLIGHT');
  dialog.classList.add('wf-dispatch');
  const replay=isReplaying(t,S.highWater);
  if(replay){
    dialog.append(el('p','wf-explainer','You’re in replay. Return to the latest point to issue a new assignment.'));
    dialog.append(button('Return to present','Return to '+clockText(S.highWater)+'Z',()=>{
      closeModal();returnToLatest(S.clock,S.highWater);dispatch();
    },'wf-primary'));
    return;
  }
  const count=stopsFor(scoredWorld(t),t).length;
  const guide=count ? 'Choose a drone, then select a priority intelligence requirement (PIR). Select the flight on the globe to open its live camera.' :
    'No open PIRs. Advance the watch to see any remaining requirements.';
  dialog.append(el('p','wf-explainer',guide));
  const list=el('div','wf-flight-list');
  const rows=[];
  S.refreshMenu=()=>{for(const refresh of rows)refresh();};
  for(const a of S.payload.assets){
    if(!isDrone(a))continue;
    const type=a.roster.type;
    const level=droneClass(a);
    const row=button('Task '+cameraName(a),
      aircraftIcon(a,48)+'<div><strong>'+esc(cameraName(a))+'</strong> <span>'+level+'</span><small>'+esc(type)+' · '+esc(rosterSensor(a))+'</small></div>'+
      '<div><b></b><small></small></div><em><span></span>'+icon('arrow',15)+'</em>',
      ()=>assignment(a));
    const status=row.querySelector('b'), action=row.querySelector('em span');
    rows.push(()=>{
      const now=S.clock.t;
      const trip=flightStatus(S.payload,a.id,now);
      const parked=isParked(a,now), outage=interruptionAt(S.payload,a.id,now);
      const down=outage?.untilClose;
      status.classList.toggle('at-base',parked);
      status.textContent=outage?.lost?'Aircraft lost':down?'Offline':parked?'Parked':trip?.returning?'Returning':trip?.arrived?(trip.oneWay?'Single pass':'On station'):'En route';
      status.nextElementSibling.textContent=down?'Rest of watch':parked?a.home.name:trip?trip.pirId+' · '+trip.name:'';
      action.textContent=down?'Unavailable':parked?'Choose PIR':'Retask';
      row.disabled=!!down||!count;
    });
    list.append(row);
  }
  S.refreshMenu();
  dialog.append(list,el('p','wf-flight-note',icon('orbital',18)+'Satellite cameras follow their orbits automatically.'));
}
function cameraMenu(pir,preferred){
  hidePanel();
  const title=pir?.title||'Choose a camera';
  const m=openModal(title,clockText(S.clock.t)+' UTC  /  PHOTO DESK');
  const destination=pir&&stopsFor(scoredWorld(S.clock.t),S.clock.t).find(stop=>stop.id===pir.id);
  const requested=destination?.subject||preferred;
  m.classList.add('wf-camera-menu');
  const air=cameraFlights(S.payload,S.clock.t,pir?.id);
  const cards=[];
  const stamp=m.querySelector('header small');
  S.refreshMenu=()=>{
    stamp.textContent=clockText(S.clock.t)+' UTC  /  '+(S.clock.playing?S.clock.rate+'×':'PAUSED')+'  /  PHOTO DESK';
    for(const refresh of cards)refresh();
  };

  m.append(el('p','wf-explainer',esc(pir?pir.id+' · '+pir.question:'Assign a parked Blue drone to an open PIR, or choose a flying drone or satellite to take photos.')));
  for(const group of [air,S.payload.satellites.filter(isSatellite).map(asset=>({asset}))]){
    m.append(el('h3','wf-group-label',group===air?'MALE &amp; HALE drones  /  Autopilot':'Satellites  /  Automatic'));
    const grid=el('div','wf-cams');m.append(grid);
    for(const {asset:source} of group){
      const card=el('div','wf-camera-row');
      // Update the contents in place so the active button keeps keyboard focus.
      const detail=`<div class="wf-cam-id">${assetIcon(source,group===air?34:20)}<div><b>${esc(cameraName(source))}</b><small></small></div></div>
        <div class="wf-cam-meta"><span>${esc(isDrone(source)?droneClass(source)+' · '+source.roster.type.split(' ')[0]:source.id)} · ${modesFor(source).join(' + ')}</span><span></span></div>`;
      const open=button('Open '+cameraName(source)+' camera',detail,()=>openCamera(source.id,requested));
      const line=open.querySelector('small'), status=open.querySelector('.wf-cam-meta span:last-child');
      const badge=el('span','wf-rejoin');
      open.append(badge);
      card.append(open);
      const route=group===air?button('Assign '+cameraName(source),icon('arrow',14)+' <span></span>',()=>{
        const trip=flightStatus(S.payload,source.id,S.clock.t);
        const assigned=trip?.pirId===pir?.id&&!trip?.returning&&!trip?.complete;
        assignment(source,assigned?undefined:destination);
      },'wf-route'):null;
      if(route)card.append(route);
      cards.push(()=>{
        const t=S.clock.t;
        const trip=group===air?flightStatus(S.payload,source.id,t):null;
        const parked=isParked(source,t);
        const assigned=!!pir && trip?.pirId===pir.id && !trip.returning && !trip.complete;
        const offline=interruptionAt(S.payload,source.id,t);
        const subjects=visibilityAt(S.payload,t,source.id);
        const match=subjects.get(requested);
        open.disabled=parked||!!offline?.lost;
        open.classList.toggle('wf-parked-detail',parked);
        line.textContent=offline?.lost?'Unavailable for the rest of the watch':parked?source.home.name:trip?trip.pirId+' · '+flightLabel(trip):cameraRole(source);
        status.classList.toggle('in-range',!!subjects.size);
        status.textContent=offline?.lost?'Aircraft lost':parked?'Parked':offline?'Offline':match?match.alias:subjects.size?subjects.size+' in view':source.kind==='satellite'?'Earth view':'Transit';
        card.classList.toggle('wf-assigned',assigned);
        badge.hidden=!assigned;
        if(assigned)badge.textContent=offline?'Assigned · Offline':'Assigned · Open camera ↗';
        if(route){
          route.hidden=!!offline?.untilClose;
          const accepted=pir?.evidence_requirements?.accepted_sensors;
          const mismatch=accepted&&!acceptsMode(accepted,rosterSensor(source));
          route.querySelector('span').textContent=mismatch?'Requires '+accepted.join(' or '):
            destination&&!assigned?'Assign · '+destination.id:parked?'Assign PIR':'Retask';
          route.disabled=!!mismatch;
        }
      });
      grid.append(card);
    }
  }
  S.refreshMenu();
  m.append(button('Open photo roll',icon('list')+' Photo roll',openRoll,'wf-primary'));
}
function assignment(source,destination){
  closeModal();hidePanel();
  if(S.assignment || !isDrone(source)||aircraftLost(S.payload,source.id,S.clock.t))return;
  if(isReplaying(S.clock.t,S.highWater)){
    const m=openModal(cameraName(source)+' · Autopilot','DRONE ASSIGNMENT');
    m.append(el('p','wf-notice','You’re in replay. Return to the latest point to change an assignment.'));
    m.append(button('Return to present','Return to '+clockText(S.highWater)+'Z',()=>{returnToLatest(S.clock,S.highWater);assignment(source,destination);},'wf-primary'));
    return;
  }
  const t=S.clock.t, parked=isParked(source,t);
  const firstFlight=!S.payload.assets.some(a=>isDrone(a) && !isParked(a,t));
  const recommended=destination?.id || (firstFlight ? 'PIR-15' : null);
  const stops=stopsFor(scoredWorld(t),t).map(s=>({...s,suggested:s.id===recommended})).sort((a,b)=>Number(b.suggested)-Number(a.suggested));
  const pane=el('section','wf-pick-area');
  pane.setAttribute('aria-label','Assign an open PIR');
  const row=el('div','wf-stop-title');
  const action=parked?'Launch':'Retask';
  const location=parked?'Parked at '+source.home.name:'Airborne · '+flightStatus(S.payload,source.id,t)?.pirId;
  const caption=el('div','wf-flight-caption',assetIcon(source,42)+'<div><strong>02 &nbsp;/&nbsp; '+action+' '+esc(cameraName(source))+' · '+droneClass(source)+' · '+esc(source.roster.type)+' · '+esc(rosterSensor(source))+'</strong><span>'+esc(location)+' · Select a PIR to '+action.toLowerCase()+' · 10 min flight</span></div>');
  const cancel=button('Cancel assignment','Cancel',()=>finishAssignment(true));
  const change=button('Change aircraft','Change aircraft',()=>{
    finishAssignment(true);dispatch();
  },'wf-change-flight');
  row.append(caption,change,cancel);
  const list=el('div','wf-stop-list');
  for(const stop of stops){
    const flag=stop.suggested?(destination?'Selected · ':'Briefing · '):'';
    const pir=S.payload.pirs.find(p=>p.id===stop.id);
    const allowed=pir.evidence_requirements?.accepted_sensors;
    const mismatch=allowed&&!acceptsMode(allowed,rosterSensor(source));
    const pattern=stop.oneWay?'Single pass · 5 min':'Repeat passes';
    const due=t+TRIP>=stop.deadline?'Late arrival':'Due '+clockText(stop.deadline).slice(0,5)+'Z';
    const item=button(action+' '+cameraName(source)+' for '+stop.id,
      '<span class="wf-stop-heading"><b>'+esc(stop.id)+' · P'+esc(stop.priority)+'</b>'+
      (stop.topic?'<span class="wf-stop-topic">'+esc(stop.topic)+'</span>':'')+'</span>'+
      '<strong>'+flag+esc(stop.title||stop.name)+'</strong><small>'+pattern+'</small><small>'+due+'<span>'+(mismatch?'Needs '+esc(allowed.join(' or ')):action+' ↗')+'</span></small>',()=>pickStop(stop.id));
    item.disabled=!!mismatch;
    if(stop.topic)item.dataset.topic=stop.topic;
    item.setAttribute('aria-description',[stop.topic,stop.title||stop.name,due].filter(Boolean).join(' · '));
    if(stop.suggested&&!mismatch)item.classList.add('suggested');
    item.title=pir.question;
    list.append(item);
  }
  if(!stops.length)list.append(el('p','wf-notice','No open PIRs. Return to the chart and advance the clock.'));
  pane.append(row,list);
  S.options.cinematic=false;S.shell.classList.remove('cinematic');
  S.options.stops=stops.map(stop=>({...stop,name:stop.id,location:stop.name}));
  S.options.stopPanel=pane;
  S.assignment={sourceId:source.id,pane,previous:S.selected};
  setView('theatre');
  S.shell.classList.add('is-assigning');
  S.space.append(pane);
  (list.querySelector('.suggested') || cancel).focus({preventScroll:true});
}
function finishAssignment(cancelled=false){
  if(!S.assignment)return;
  const {pane,previous}=S.assignment;
  pane.remove();
  S.assignment=null;
  delete S.options.stops;
  delete S.options.stopPanel;
  S.shell.classList.remove('is-assigning');
  if(cancelled){
    if(isCamera(findAsset(previous)))selectCamera(previous);
    const focus=S.selection.querySelector('[aria-label="Open camera"]:not([hidden])');
    (S.selected&&focus || S.shell.querySelector('.wf-dispatch-open')).focus({preventScroll:true});
  }
}
function pickStop(id){
  const sourceId=S.assignment?.sourceId;
  const source=sourceId&&findAsset(sourceId);
  const stop=S.options.stops?.find(s=>s.id===id);
  if(!source || !stop)return;
  const allowed=S.payload.pirs.find(p=>p.id===id)?.evidence_requirements?.accepted_sensors;
  if(allowed&&!acceptsMode(allowed,rosterSensor(source))){toast('Choose a camera with '+allowed.join(' or ')+'.');return;}
  // Validate at the time of the click. The clock keeps running while choosing.
  if(isReplaying(S.clock.t,S.highWater) || interruptionAt(S.payload,sourceId,S.clock.t)?.untilClose ||
      !assignDrone(scoredWorld(S.clock.t),sourceId,id,S.clock.t)){
    toast('That PIR is no longer available. Choose an open requirement.',true);finishAssignment(true);return;
  }
  finishAssignment();
  redTurn('assign',sourceId);
  S.payload=flightWorld(S.payload);
  S.events=gameEvents(S.payload,publicEvents(S.payload));
  S.world.setPayload(S.payload);
  syncContacts(S.clock.t);
  selectCamera(sourceId);
  S.selection.querySelector('[aria-label="Open camera"]').focus({preventScroll:true});
  const livePass=passWindow(S.payload,sourceId,S.clock.t);
  toast(cameraName(source)+' · '+stop.id+' · En route to '+stop.location+(livePass?' · Live approach':' · Select the aircraft for live video'));
  checkpoint();
}
function redTurn(action,id,t=S.clock.t){
  if(!id || S.briefing || isReplaying(t,S.highWater) || interruptionAt(S.payload,id,t))return;
  const move=redRespond(S.payload,id,action,t);
  if(move)S.events=gameEvents(S.payload,publicEvents(S.payload));
}
function setCameraActive(active){
  for(const node of S.shell.querySelectorAll('.wf-header,.wf-space,.wf-timeline'))node.inert=active;
}
function endCamera(){
  setCameraActive(false);
  S.camera?.dispose();
  S.camera=null;S.cameraId=null;
  updateUI(true);
}
function openCamera(sourceId,preferred,filter,initialFraming){
  const source=findAsset(sourceId);
  if(!isCamera(source)||S.camera||S.assignment)return;
  if(aircraftLost(S.payload,sourceId,S.clock.t)){
    cameraMenu();
    return;
  }
  if(isParked(source,S.clock.t)){assignment(source);return;}
  closeModal();hidePanel();
  // Keep a directly opened contact selected, but don't leave a different
  // flight selected after opening a camera from the chooser.
  syncContacts(S.clock.t);
  if(!preferred || preferred!==S.selected || S.options.contacts.get(preferred)?.collector!==sourceId)
    selectCamera(sourceId);
  setCameraActive(true);
  S.cameraId=sourceId;
  S.toast.classList.add('hidden');
  S.watchSeconds=0;
  redTurn('open',sourceId);
  const run=S;
  try{
    S.camera=startCamera(S.shell,S.payload,S.clock,source,{
      preferred,filter,initialFraming,encounters:S.options.encounters,renderEarth:run.world?.renderCameraEarth,onExit:endCamera,
      onAssign:source.kind==='satellite'?undefined:()=>{endCamera();assignment(source);},
      onSource:subject=>{endCamera();cameraMenu(null,subject);},
      onPlayback:checkpoint,onNotice:msg=>toast(msg),onShutter:shot=>{
        if(S!==run)return;
        redTurn('photo',sourceId);
        run.sound.shutter?.();
        endCamera();
        analyze(shot);
      }
    });
    S.airNotice.hidden=true;
  }catch(error){
    console.error('Camera unavailable',error);endCamera();toast('Camera unavailable. Enable WebGL to use the viewfinder.',true);
  }
}
async function analyze(shot){
  const {asset,alias,source,quality,t,frame,mode,shotId,archived,framing,saved}=shot;
  const run=S;
  const pending=el('div','wf-modal-layer','<div role="dialog" aria-label="Loading review" aria-modal="true" class="wf-modal"><p role="status">Preparing image review…</p></div>');
  const active=()=>run===S&&run.inspect===pending;
  const close=()=>{
    if(!active())return;
    run.inspect=false;
    pending.remove();run.disposeImagery?.();run.disposeImagery=null;
    updateUI(true);
  };
  const cancel=button('Cancel photo review','Cancel',close,'wf-primary');
  pending.firstElementChild.append(cancel);
  pending.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();close();}
    if(e.key==='Tab'){e.preventDefault();cancel.focus();}
  };
  run.inspect=pending;
  run.shell.append(pending);
  cancel.focus();
  try{
    const storage=await saved;
    if(!active())return;
    const {rows}=await rollAt(run.payload,t);
    if(!active())return;
    let previousShot;
    const sources=cameraSources(run.payload);
    const labeled=row=>row && {...row,source:cameraName(sources.get(row.source)) || row.source};
    const comparisons=earlierExposures(rows,shot).filter(row=>sources.has(row.source));
    for(const prior of comparisons){
      if(!active())return;
      const result=await loadPhoto(prior);
      if(result){previousShot=labeled(result.shot);break;}
      prior.unreadable=true;
    }
    if(!active())return;
    pending.remove();
    const origin=sources.get(source);
    const onRetake=!archived&&origin?()=>{
      close();
      if(!run.endPending)openCamera(origin.id,asset.id,mode,framing);
    }:undefined;
    run.disposeImagery=mountImagery(run.shell,{clock:run.clock,onPlayback:checkpoint,asset,alias,t,mode,orbital:isSatellite(origin),source:'Via '+(cameraName(origin)||source)+' · '+mode,quality,conditions:shot.conditions,frame,shotId,storage,onClose:close,previousShot,onRetake,
      comparisons:comparisons.filter(row=>!row.unreadable).map(labeled),
      loadComparison:async row=>labeled((await loadPhoto(row))?.shot),
      onSubmit:answer=>{
        if(answer.correct&&!archived)redTurn('match',origin?.id);
        const row={t,alias,source,sourceId:shot.sourceId,mode,quality,pirId:shot.pirId,...answer};
        saveAssessment(run.payload,row);
        run.photoRevision=(run.photoRevision||0)+1;
        return photoCredit(withExtensions(run.payload,row.t),row);
      }});
  }catch(error){
    if(!active())return;
    console.error('Review unavailable',error);close();toast('Unable to open the photograph.',true);
  }
}
async function loadPhoto(row){
  const shot=await row.load();
  if(!shot)return;
  const img=document.createElement('img');
  img.src=shot.url;
  img.alt=shot.alias;
  try{await img.decode();}catch{return;}
  if(img.naturalWidth&&img.naturalHeight)return {shot,img};
}
async function openRoll(){
  const run=S;
  const m=openModal('Photo roll','LATEST 10  /  THIS BROWSER');
  const note=el('p','wf-explainer','Loading photographs…');
  note.setAttribute('role','status');
  const grid=el('div','wf-roll');m.append(note,grid);
  const active=()=>run===S && m.isConnected;
  const {rows,sessionOnly,unreadable}=await rollAt(run.payload,run.clock.t);
  if(!active())return;
  const warnings=[];
  if(sessionOnly)warnings.push('Browser storage is unavailable. New photos last for this session only.');
  if(unreadable)warnings.push('Some photos could not be read from this browser.');
  if(!warnings.length&&!rows.length)warnings.push('No photos yet. Open a camera, zoom in and press the shutter.');
  note.textContent=warnings.join(' ');
  note.hidden=!warnings.length;
  let opening;
  for(const [index,row] of rows.entries()){
    const label='Photo '+(index+1)+' of '+rows.length+(index===0?', newest':'');
    const b=button(label+' · View '+row.alias+' at '+clockText(row.t)+' '+row.mode,'',async()=>{
      opening=row;
      b.setAttribute('aria-busy','true');
      const result=await loadPhoto(row);
      b.removeAttribute('aria-busy');
      if(!active()||opening!==row)return;
      if(result)viewPhoto(result.shot,result.img);
      else{note.hidden=false;note.textContent='This photo could not be opened. Choose another frame.';}
    });
    const img=document.createElement('img');
    img.src=row.thumbnail;img.alt=row.alias;
    b.append(img,el('span','',(index+1)+' · '+esc(row.alias)+' · '+esc(row.mode)+'<small>'+(row.pirId?esc(row.pirId)+' · ':'')+clockText(row.t)+'Z</small>'));
    grid.append(b);
  }
  m.append(button('Choose camera','Choose camera',()=>cameraMenu(),'wf-primary'));
}
function viewPhoto(shot,img){
  const source=cameraSources(S.payload).get(shot.source);
  const m=openModal(shot.alias,(shot.pirId?shot.pirId+' · ':'')+'Via '+(cameraName(source)||shot.source)+' · '+shot.mode+' · '+clockText(shot.t)+'Z');
  m.classList.add('wf-photo-view');
  m.append(img);
  if(shot.conditions){
    const caption=el('p','wf-explainer');
    caption.textContent=captureCaption(shot);
    m.append(caption);
  }
  const bar=el('div','wf-photo-bar');
  const link=el('a','','Save JPEG');link.href=shot.url;link.download=photoName(shot)+'.jpg';
  bar.append(button('Back to photo roll','← Photo roll',openRoll),link);
  const subject=source&&[...visibilityAt(S.payload,shot.t,source.id)].find(([,v])=>v.alias===shot.alias);
  const asset=subject&&findAsset(subject[0]);
  if(asset && !canAnalyzeArtwork(shot,asset)){
    m.append(el('p','wf-explainer','This photo may show earlier artwork, so the current matching questions are unavailable. Previous results are unchanged.'));
  }else if(asset){
    const analyzeButton=button('Analyze photograph','Analyze',()=>{
      const frame=el('canvas');frame.width=img.naturalWidth;frame.height=img.naturalHeight;
      if(!frame.width)return;
      frame.getContext('2d').drawImage(img,0,0);closeModal();
      analyze({...shot,frame,archived:true,asset});
    });
    bar.append(analyzeButton);
  }
  m.append(bar);
}
function assessmentList(log){
  if(!log.length)return '<p class="wf-empty">No imagery assessments recorded at this time.</p>';
  const score=log.filter(a=>a.correct).length;
  const rows=log.map(presentAssessment).map(a=>{
    const outcome=a.correct ? 'Correct' : 'Incorrect';
    const detail=a.earlierArtwork ? outcome : (a.correct ? outcome : 'Your answer was '+esc(a.answer))+'. '+esc(a.cue);
    return `<article class="wf-ledger-entry">
      <div><time>${clockText(a.t)}Z</time><span>${esc(a.source)}</span></div>
      <h3>${esc(a.alias)} · ${esc(a.expected)}</h3><p>${detail}</p>
    </article>`;
  });
  return `<details class="wf-findings"><summary>Imagery assessments · ${score} / ${log.length} correct</summary>${rows.join('')}</details>`;
}
function joinPass(event, mode){
  closeModal();
  hidePanel();
  S.options.encounters=true;
  S.highWater=Math.max(S.highWater,S.clock.t);
  if(passWindow(S.payload,event.asset,S.clock.t)?.event.id!==event.id){showOpfor();return;}
  if(mode==='theatre')setView('theatre');
  else selectAsset(event.asset);
  if(mode==='camera')openCamera(event.asset);
  updateUI(true);
  checkpoint();
}
function showOpfor(){
  const m=openModal('OPFOR','CORAL HORIZON  /  LIVE WATCH');
  m.classList.add('wf-opfor');
  const t=S.clock.t;
  const {open,recent}=interruptionLog(S.payload,t);
  const current=passWindow(S.payload,null,t)?.event;
  const headline=open.length ? open.length+(open.length===1?' feed offline':' feeds offline')
    : current ? 'Approach in progress' : 'No current interruptions';
  m.append(el('div','wf-red-score','<strong>Red cell</strong><span>'+headline+'</span><time>'+clockText(t)+'Z</time>'));
  if(current){
    const live=el('div','wf-live-pass');
    live.append(el('div','','<small>LIVE NOW</small><strong>'+esc(cameraName(findAsset(current.asset)))+' · Approaching pair</strong>'));
    live.append(button('Watch approach',redAirIcon(21)+' Watch approach',()=>joinPass(current,'theatre'),'wf-primary'));
    live.append(button('Follow live',assetIcon(findAsset(current.asset),22)+' Follow live',()=>joinPass(current,'focus'),'wf-snap'));
    live.append(button('Open live camera',icon('eye',17)+' Open live camera',()=>joinPass(current,'camera'),'wf-snap'));
    m.append(live);
  }
  m.append(el('p','wf-explainer','Red responds to your assignments and camera use. If a feed goes offline, select another camera to continue the watch.'));
  if(open.length||recent.length){
    const history=el('div','wf-red-history');
    for(const row of [...open,...recent]){
      const status=row.lost ? 'Aircraft lost' : row.untilClose ? 'Offline for watch' : t>=row.end ? 'Restored' : 'Until '+clockText(row.end)+'Z';
      const name=row.art==='glare' ? 'Image washout' : row.art==='breakup' ? 'Signal loss' : row.lost ? 'Flyby' : 'Offline';
      history.append(el('div','','<time>'+clockText(row.t)+'Z</time><b>'+name+'</b><span>'+esc(cameraName(findAsset(row.asset)))+'</span><span>'+status+'</span>'));
    }
    m.append(history);
  }
  m.append(button('Open fleet gallery','<strong>Fleet gallery</strong><span>Onyx &nbsp; / &nbsp; Ember &nbsp; / &nbsp; Sable &nbsp; · &nbsp; View in 3D ↗</span>',openHarbor,'wf-gallery-link'));
  const row=el('label','wf-toggle','<span>Show live flybys</span><input type="checkbox">');
  const check=row.querySelector('input');check.checked=S.options.encounters;
  check.onchange=()=>S.options.encounters=check.checked;m.append(row);
  m.append(el('p','wf-explainer','The countdown follows the watch clock. Select 1× to watch the full approach. A flyby costs the aircraft for the rest of the watch, even with the animation off.'));
}
function openHarbor(){
  closeModal();
  const run=S;
  const finish=()=>{
    if(S!==run||!run.harbor)return;
    run.harbor.dispose();run.harbor=null;
    updateUI(true);
  };
  try{run.harbor=mountHarbor(run.shell,finish);}
  catch(error){
    console.error('Fleet gallery unavailable',error);
    toast('Unable to open the gallery. WebGL 2 is required.',true);
  }
}
function updateAirNotice(t){
  const cue=passWindow(S.payload,null,t);
  if(S.crossedLoss&&(performance.now()>=S.crossedLoss.expires ||
      t<S.crossedLoss.row.t || t<S.lastAirTime || S.clock.rate<0))S.crossedLoss=null;
  S.lastAirTime=t;
  const lost=!cue&&(S.crossedLoss?.row||disruptions(S.payload).find(e=>e.lost&&
    e.t<=t&&t<Math.min(e.end,e.t+25)));
  const notice=S.airNotice;
  const hide=(!cue&&!lost)||!!S.camera||!!S.inspect||!!S.briefing;
  if(notice.hidden!==hide)notice.hidden=hide;
  if(hide)return;
  const event=cue?.event||lost;
  const source=findAsset(event.asset);
  S.airId=event.id;
  S.airLost=!!lost;
  notice.classList.toggle('is-out',!!lost);
  notice.classList.toggle('is-approach',!!cue&&S.options.encounters);
  const title=cameraName(source)+'  /  '+(lost?'AIRCRAFT LOST':S.options.encounters?'OPFOR APPROACH':'CAMERA ALERT');
  const text=lost?'OUT FOR WATCH':
    'FLYBY IN '+countdownText(cue.secondsLeft);
  if(S.airTitle.textContent!==title)S.airTitle.textContent=title;
  if(S.airTime.textContent!==text)S.airTime.textContent=text;
}
function frame(now){
  if(!S)return;
  S.raf=requestAnimationFrame(frame);
  const wasPlaying=S.clock.playing,from=S.clock.t;
  const t=S.clock.tick(now);
  if(S.camera&&wasPlaying&&t>from){
    const source=findAsset(S.cameraId);
    const stop=source?.returns?.find(r=>r.returnAt>from&&r.returnAt<=t&&r.returnAt<r.until);
    const until=stop?stop.returnAt:t;
    S.watchSeconds=advanceWatch(S.watchSeconds,from,until,S.highWater,
      at=>nextCameraPause(S.payload,S.cameraId,at),
      at=>{if(!isParked(source,at))redTurn('watch',S.cameraId,at);});
  }
  if(S.camera && isParked(findAsset(S.cameraId),t))endCamera();
  if(S.assignment && aircraftLost(S.payload,S.assignment.sourceId,t))finishAssignment(true);
  // An in-world pass is just another animation. A cue can add sound but
  // cannot open a modal, take the camera or change the player’s clock.
  if(wasPlaying&&S.options.encounters&&t>from&&t-from<2){
    const cue=passWindow(S.payload,S.cameraId,from);
    if(cue){
      if(from<cue.event.t-passDuration&&t>=cue.event.t-passDuration)S.sound.airCue('pass');
      if(t>=cue.event.t)S.sound.airCue('cut');
    }
  }
  // Keep a crossed notice readable on accelerated playback. It never
  // moves the clock and is discarded on reverse or a manual seek.
  if(wasPlaying && t>from){
    const lost=disruptions(S.payload).findLast(row=>row.lost && from<row.t && row.t<=t);
    if(lost)S.crossedLoss={row:lost,expires:performance.now()+3500};
  }
  updateAirNotice(t);
  S.highWater=Math.max(S.highWater,t);
  // A still may still be saving or awaiting an answer at 24:00. Keep its
  // controls and focus intact, then build the summary with that answer.
  if(t!==(S.payload.duration??DURATION))S.endPending=false;
  else if(wasPlaying&&S.clock.rate>0){
    if(S.camera)endCamera();
    if(S.assignment)finishAssignment(true);
    S.endPending=true;
    checkpoint();
  }
  if(S.endPending&&!S.inspect&&!S.modal&&!S.briefing&&!S.harbor){
    S.endPending=false;
    review();
  }
  if(S.harbor){
    try{S.harbor.update(now);}catch(error){
      console.error('Gallery stopped',error);S.harbor.dispose();S.harbor=null;
      toast('Unable to render the gallery.',true);
    }
  }else if(!S.briefing&&!S.inspect&&!S.disposeHangar){
    syncContacts(t);
    if(S.camera){
      try{S.camera.update(now);}catch(error){endCamera();console.error(error);toast('Unable to render this view.',true);}
    }else S.world?.update(t,S.options);
  }
  if(now-S.lastUI>200){
    S.sound.update(t,S.events,['director','surface','focus'].includes(S.view),S.clock.playing);
    updateUI();S.lastUI=now;
  }
  if(now-S.lastCheckpoint>10000&&!S.firstBriefing&&!S.pending){
    checkpoint();S.lastCheckpoint=now;
  }
}
function checkpoint(){if(!S)return;S.highWater=Math.max(S.highWater,S.clock.t);const state=[S.clock.t,S.highWater,S.clock.rate,S.clock.playing].join();if(state===S.saved)return;S.saved=state;S.api.setValue({type:'checkpoint',t:S.clock.t,high_water:S.highWater,rate:S.clock.rate,playing:S.clock.playing,nonce:playerId()});}
function updateUI(force=false){
  S.refreshMenu?.();
  S.disposeImagery?.updateTime?.();
  if(!S.clockEl)return;const t=S.clock.t;syncContacts(t);S.clockEl.textContent=clockText(t);const date=new Date(Date.parse(S.payload.epoch)+t*1000);S.dateEl.textContent=Number.isFinite(+date)?date.toISOString().slice(0,10):'';
  const duration=S.payload.duration||DURATION;
  const status=playbackStatus(S.clock,S.highWater,duration);
  const playLabel=S.clock.playing?'Pause simulation':'Play simulation';
  S.playButton.innerHTML=icon(S.clock.playing?'pause':'play',23);
  S.playButton.title=playLabel;S.playButton.setAttribute('aria-label',playLabel);
  S.modeEl.textContent=status;
  S.modeEl.nextElementSibling.textContent=shiftName(t);
  S.latestButton.hidden=!isReplaying(t,S.highWater);
  if(!S.latestButton.hidden)S.latestButton.title='Jump to '+clockText(S.highWater)+' UTC and pause';
  S.rateButtons.forEach(([r,b])=>{
    const active=Math.abs(S.clock.rate)===r;
    b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
  });
  S.scrub.value=Math.floor(t);
  S.scrub.setAttribute('aria-valuetext',clockText(t)+' UTC · '+status);
  S.scrub.style.setProperty('--progress',`${100*t/duration}%`);
  const pirs=pirsAt(scoredWorld(t),t);S.pirCount.textContent=pirs.filter(p=>!['answered','expired'].includes(p.status)).length;
  const ev=eventsAt(S.events,t);const recent=ev.slice(-2).reverse();S.feed.innerHTML=recent.map(e=>`<div class="wf-feed-item"><span class="wf-event-dot ${esc(e.side||'white')}"></span><time>${clockText(e.t).slice(0,5)}</time><span>${esc(e.title)}</span></div>`).join('');
  if(force || S.lastEventCount!==ev.length){S.lastEventCount=ev.length;S.eventTicks.innerHTML=(S.events||[]).filter(e=>e.t<=t&&(e.side==='white'||e.kind?.includes('collection'))).map(e=>`<i title="${esc(e.kind==='collection_result'&&e.t>t?'Pending evidence delivery':e.title)}" class="${esc(e.side)}" style="left:${clamp(100*e.t/duration,0,100)}%"></i>`).join('');}
  updateAirNotice(t);showSelected();updatePanel(force);
}
function updatePanel(force=false){
  if(!S.space.classList.contains('board-open'))return;

  const t=S.clock.t, bucket=Math.floor(t/60), signature=`${[...S.options.contacts].map(([id,v])=>id+'@'+v.collector).sort().join()}-${S.tab}-${bucket}-${S.selected}-${S.events?.length}-${S.pending}`;
  if(!force&&signature===S.panelSignature)return;S.panelSignature=signature;
  // Keep active form selections and scroll across timeline refreshes.
  const active=S.panelBody.contains(document.activeElement);if(active&&!force&&S.panelBody.querySelector('select:focus'))return;
  const albumOpen=S.panelBody.querySelector('.wf-album')?.open;
  const findingsOpen=S.panelBody.querySelector('.wf-findings')?.open;
  const closedOpen=S.panelBody.querySelector('.wf-expired')?.open;
  const scroll=S.panelBody.scrollTop, selectedPir=S.panelBody.querySelector('[name=pir]')?.value, selectedCollector=S.panelBody.querySelector('[name=asset]')?.value;
  const pirs=pirsAt(scoredWorld(t),t), events=eventsAt(S.events,t);
  if(S.tab==='requirements'){
    const active=pirs.filter(p=>!['expired','answered'].includes(p.status))
      .sort((a,b)=>a.deadline-b.deadline||a.priority-b.priority||a.id.localeCompare(b.id));
    const done=pirs.filter(p=>['expired','answered'].includes(p.status));
    S.panelBody.innerHTML=`<div class="wf-section-head"><div><small>COLLECTION PRIORITIES</small><h2>Intelligence requirements</h2></div><span class="wf-count">${active.length}</span></div><p class="wf-panel-intro">Choose a PIR for imagery, then file your judgment. You have ${2-extensionCount(S.payload,t)} six-hour extensions left. Eligible PIRs offer an extension in their final hour.</p><div class="wf-pir-list">${active.map(p=>pirCard(p,t)).join('')||'<p class="wf-empty">No open requirements at this time.</p>'}</div>${done.length?`<details class="wf-expired"><summary>${done.length} answered or expired requirements</summary>${done.map(p=>pirCard(p,t)).join('')}</details>`:''}<button class="wf-primary wf-task-open">${icon('target',16)} OPEN CAMERAS ${icon('arrow',16)}</button><div class="wf-results">${collectionResults(t)}</div>`;
    S.panelBody.querySelector('.wf-task-open').onclick=()=>cameraMenu();
    if(closedOpen)S.panelBody.querySelector('.wf-expired')?.setAttribute('open','');
    for(const b of S.panelBody.querySelectorAll('[data-report-pir]'))b.onclick=()=>review(b.dataset.reportPir);
    for(const b of S.panelBody.querySelectorAll('[data-extend-pir]'))b.onclick=()=>{
      const id=b.dataset.extendPir, now=S.clock.t;
      if(isReplaying(now,S.highWater)||!extendDeadline(scoredWorld(now),id,now)){
        toast('That extension is no longer available.');updatePanel(true);return;
      }
      S.payload=withExtensions(S.payload,now);
      S.world?.setPayload(S.payload);
      checkpoint();
      updateUI(true);
      toast(id+' · Deadline extended to '+clockText(S.payload.pirs.find(p=>p.id===id).deadline)+'Z');
    };
    S.panelBody.querySelectorAll('[data-pir]').forEach(b=>b.onclick=()=>cameraMenu(pirs.find(p=>p.id===b.dataset.pir)));
  }else if(S.tab==='assets'){
    const all=[...(S.payload.satellites||[]),...(S.payload.assets||[]).filter(a=>a.side!=='red'&&!aircraftLost(S.payload,a.id,t))];
    S.panelBody.innerHTML=`<div class="wf-section-head"><div><small>TRACK DIRECTORY</small><h2>Known traffic</h2></div><span class="wf-count">${all.length}</span></div><p class="wf-panel-intro">Blue drones and satellites carry your cameras. Select a parked drone to assign a PIR.</p>${['blue','neutral'].map(side=>`<h3 class="wf-group-label">${side==='blue'?'Collection constellation':side==='red'?'Red force activity':'Civilian context'}</h3>${all.filter(a=>a.side===side).map(a=>`<button class="wf-asset-row ${a.id===S.selected?'selected':''}" data-asset="${esc(a.id)}"><span class="wf-asset-glyph ${side}">${assetIcon(a,28)}</span><span><b>${esc(isDrone(a)?droneClass(a)+' · '+a.roster.type:cameraName(a))}</b><small>${esc(isDrone(a)?cameraName(a)+' · '+(isParked(a,t)?'Parked · '+a.home.name:flightStatus(S.payload,a.id,t)?.pirId):a.sensor||a.kind)}${a.provenance?' · SGP4':''}</small></span>${icon('arrow',14)}</button>`).join('')}`).join('')}`;
    S.panelBody.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>activateAsset(b.dataset.asset));
  }else if(S.tab==='red'){
    const log=displayAssessmentsAt(S.payload,t);
    const visible=Array.from(S.options.contacts);
    S.panelBody.innerHTML=`<div class="wf-section-head"><div><small>LIVE COVERAGE</small><h2>Image analysis</h2></div><span class="wf-count">${visible.length}</span></div>
      ${albumHTML(S.payload,t)}
      <p class="wf-panel-intro">Select a contact to see which Blue drone or satellite has it in view. Choose “View via” to photograph the subject.</p>
      ${visible.map(([id,v],i)=>`<button class="wf-asset-row" data-contact="${i}"><span class="wf-asset-glyph red">${contactIcon(findAsset(id))}</span><span><b>${esc(v.alias||'Contact')}</b><small>${esc(cameraViewLabel(findAsset(v.collector)))}</small></span>${icon('arrow',15)}</button>`).join('')||'<p class="wf-empty">No contacts in view. Advance the clock for another pass.</p>'}
      ${assessmentList(log)}`;
    S.panelBody.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>selectAsset(visible[b.dataset.contact][0]));
  }else{
    const history=events.filter(e=>e.side==='white');
    S.panelBody.innerHTML=`<div class="wf-section-head"><div><small>EXERCISE CONTROL</small><h2>White Cell</h2></div></div><p class="wf-panel-intro">Updates to weather, timing and collection availability.</p>${history.slice(-30).reverse().map(e=>`<article class="wf-ledger-entry white"><div><time>${clockText(e.t).slice(0,5)}Z</time><span>${esc(e.severity||e.kind)}</span></div><h3>${esc(e.title)}</h3><p>${esc(e.detail)}</p>${e.end?`<small>${t<e.end?'RECOVERS':'RECOVERED'} ${clockText(e.end).slice(0,5)}Z</small>`:''}</article>`).join('')||'<p class="wf-empty">No updates yet.</p>'}`;
  }
  if(selectedPir&&S.panelBody.querySelector('[name=pir]'))S.panelBody.querySelector('[name=pir]').value=selectedPir;
  if(selectedCollector&&S.panelBody.querySelector('[name=asset]'))S.panelBody.querySelector('[name=asset]').value=selectedCollector;
  const album=S.panelBody.querySelector('.wf-album'),findings=S.panelBody.querySelector('.wf-findings');
  if(album&&albumOpen!==undefined)album.open=albumOpen;
  if(findings&&findingsOpen!==undefined)findings.open=findingsOpen;
  S.panelBody.scrollTop=scroll;
}
function pirCard(p,t){
  const flights=S.payload.assets.filter(a=>isDrone(a) && !isParked(a,t)).flatMap(a=>{
    const f=flightStatus(S.payload,a.id,t);
    return f?.pirId===p.id&&!f.returning?[cameraName(a)+' · '+flightLabel(f)]:[];
  });
  const required=p.evidence_requirements?.minimum_observations??1;
  const rule=p.evidence_requirements||{};
  const accept=rule.accepted_sensors?.map(m=>m==='SAR'?'SAR / RADAR':m).join(' or ') || p.preferred_sensor;
  const progress=[...flights, p.qualifying_evidence_count+' / '+required+' credited · '+Math.round((rule.minimum_confidence??.6)*100)+'% minimum'];
  const prior=reportsAt(S.payload,t).find(n=>n.pir===p.id);
  const extra=!isReplaying(t,S.highWater)&&canExtend(scoredWorld(t),p.id,t);
  const actions=`<div class="wf-case-actions"><button data-report-pir="${esc(p.id)}">${prior?'Revise · '+esc(prior.decision):'File report'}</button>
    ${extra?'<button data-extend-pir="'+esc(p.id)+'">Extend 6 hours</button>':p.originalDeadline?'<span>Extended</span>':''}</div>`;
  const expired=t>=p.deadline;const hrs=Math.max(0,(p.deadline-t)/3600);return `<article class="wf-case"><button class="wf-pir-card ${expired?'expired':''}" data-pir="${esc(p.id)}" ${expired||p.answer_supported?"disabled":""}><div><span class="wf-priority p${p.priority}">P${p.priority}</span><small>${esc(p.id)}</small><time>${expired?'WINDOW CLOSED':hrs<1?`${Math.ceil(hrs*60)}M LEFT`:`${hrs.toFixed(1)}H LEFT`}</time></div><h3>${esc(p.title||p.question)}</h3><p>${esc(p.question)}</p><span class="wf-pir-flights">${progress.map(esc).join('<br>')}</span><footer><span>${esc(p.status)} · ${esc(accept)}</span><span>${clockText(p.deadline).slice(0,5)}Z ${icon('arrow',13)}</span></footer></button>${actions}</article>`;}
function collectionResults(t){const jobs=(scoredWorld(t).collections||[]).filter(c=>c.t<=t).slice(-5).reverse();if(!jobs.length)return '';return '<h3 class="wf-group-label">Photographic evidence & reports</h3>'+jobs.map(c=>`<div class="wf-result"><span>${icon('satellite',15)} ${esc(c.asset)} → ${esc(c.pir)}</span><b>${c.completed_at>t?'IN PROGRESS':esc(c.result.summary)+' · '+Math.round(c.result.confidence*100)+'%'}</b><p>${c.completed_at>t?`Due ${clockText(c.completed_at).slice(0,5)}Z`:esc(c.result?.explanation||'Review the event ledger for the result.')}</p></div>`).join('');}
function openModal(title,subtitle){
  closeModal();
  S.modalTrigger=document.activeElement;
  const layer=S.modal=el('div','wf-modal-layer');
  const dialog=el('section','wf-modal');
  dialog.setAttribute('role','dialog');
  dialog.setAttribute('aria-modal','true');
  dialog.setAttribute('aria-label',title);
  layer.append(dialog);
  dialog.innerHTML=`<header><div><small>${esc(subtitle)}</small><h2>${esc(title)}</h2></div><button aria-label="Close dialog">${icon('close')}</button></header>`;
  const close=dialog.querySelector('button');
  close.onclick=closeModal;
  layer.addEventListener('click',e=>{if(e.target===layer)closeModal();});
  dialog.addEventListener('keydown',e=>{
    if(e.key!=='Tab'||e.defaultPrevented)return;
    const focusable=[...dialog.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,summary,[tabindex="0"]')]
      .filter(node=>node.getClientRects().length);
    const first=focusable[0],last=focusable.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  S.shell.append(layer);
  close.focus();
  return dialog;
}
function closeModal(){
  if(!S)return;
  S.disposeHangar?.();S.disposeHangar=null;
  S.modal?.remove();S.modal=null;S.refreshMenu=null;
  if(S.modalTrigger?.isConnected)S.modalTrigger.focus({preventScroll:true});
  S.modalTrigger=null;
}
function review(reportPir){
  if(typeof reportPir!=='string')reportPir=undefined;
  checkpoint();
  const t=S.clock.t;
  const dialog=openModal(t===86400?'End of watch':'Watch summary',clockText(t)+' UTC');
  const body=el('div','wf-review-host');
  const entries=displayAssessmentsAt(S.payload,t);
  const reports=el('section','wf-analysis-review',photoRecapHTML(S.payload,t,entries)+albumHTML(S.payload,t)+assessmentList(entries));
  reports.querySelector('[data-open-roll]')?.addEventListener('click',openRoll);
  dialog.append(reports,body);
  renderReview(body,playerView(),t,{close:closeModal,reportPir,
    live:()=>({world:playerView(),t:S.clock.t,replaying:isReplaying(S.clock.t,S.highWater)}),
    onFiled:()=>{checkpoint();updatePanel(true);},seek:at=>{S.clock.seek(at);updateUI(true);checkpoint();},focus:selectAsset});
  if(reportPir){
    reports.hidden=true;
    body.querySelector('[aria-label="Assessment rationale"]')?.focus();
  }
  if(S.api.local){
    dialog.append(button('Start new exercise','NEW EXERCISE',()=>{
      const confirm=openModal('Start a fresh watch?','NEW EXERCISE');
      confirm.append(el('p','wf-panel-intro','This replaces your current local exercise and collection history. Close to keep this run.'));
      confirm.append(button('Replace this exercise','START NEW WATCH',()=>S.api.setValue({type:'reset',seed:(S.payload.seed+1)%2147483647,nonce:playerId()}),'wf-primary'));
    },'wf-primary'));
  }
}
function showSources(){
  const m=openModal('About this exercise','DATA & SIMULATION');const body=el('div','wf-source-body');m.append(body);
  body.innerHTML=`<p>Earth uses historical NASA imagery. The Sun follows the exercise clock. Satellite paths replay public orbital elements from the date shown below. Aircraft routes, weather and camera effects are simulated.</p><h3>Orbital data</h3><p>${esc(S.payload.epoch?.slice(0,10))} UTC · ${S.payload.satellites?.length || 0} tracks · Skyfield / SGP4 · ${esc(S.payload.meta.orbit_sample_seconds || 60)} s intervals</p><div class="wf-provenance">${(S.payload.satellites||[]).map(s=>`<article><b>${esc(s.name)}</b><span>NORAD ${esc(s.provenance?.catnr||s.provenance?.norad_id||'—')} · ${esc(s.provenance?.status||'validated')}</span><small>${esc(s.provenance?.provider||'Bundled')} · Retrieved ${esc(s.provenance?.fetched_at?.slice(0,10)||'—')}<br>Epoch ${esc(s.provenance?.epoch||'—')}<br>Age at exercise start ${esc(s.provenance?.age_days??s.provenance?.tle_age_days??'—')} days</small></article>`).join('')}</div><h3>How time works</h3><p>The 24-hour world uses one clock. Positions, light and weather derive from its absolute time. Recorded decisions and results replay unchanged when time reverses. Drone reassignment is disabled while viewing the past. Photo assessments and drone assignments are saved in this browser. Camera modes are fictional visual filters and do not represent real sensor functions.</p><h3>Red cell</h3><p>Red decides whether to respond to assignments, camera use and photo assessments. Open OPFOR to see ongoing and recent events. Rewinding replays recorded decisions. Background traffic and White Cell events follow the scenario. This game runs locally without a language model.</p><h3>Chart and camera</h3><p>The globe fades to a chart as you zoom in. Select Task aircraft, pick a flight and choose a PIR. Once airborne, select the flight again for detailed imagery. Clouds, light and interruptions affect the live picture and the saved photo. The shore scenes are invented near real towns. The movements, pictures and proximity rules are for gameplay.</p><p class="wf-source-links"><a href="https://celestrak.org/NORAD/documentation/gp-data-formats.php" target="_blank" rel="noopener noreferrer">CelesTrak elements ↗</a><a href="https://rhodesmill.org/skyfield/earth-satellites.html" target="_blank" rel="noopener noreferrer">Skyfield / SGP4 ↗</a><a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/" target="_blank" rel="noopener noreferrer">NASA Blue Marble ↗</a></p>`;
  const drones=S.payload.assets.filter(isDrone).length;
  const satellites=S.payload.satellites.filter(isSatellite).length;
  body.prepend(el('p','wf-panel-intro',`Build ${__WATCHFLOOR_BUILD__} · ${drones} drone${drones===1?'':'s'} · ${satellites} satellite${satellites===1?'':'s'}`));
  if(document.getElementById('credits')){
    const link=el('a','','Image credits and software licenses');
    link.href='#credits';
    body.querySelector('.wf-source-links')?.prepend(link);
  }
}
function showLayers(){const m=openModal('Shape your perspective.','SCENE SETTINGS');const body=el('div','wf-layer-settings');m.append(body);for(const[name,label]of [['encounters','Show live flybys'],['coverage','Contact coverage'],['weather','Chart weather'],['orbits','Satellite trajectories'],['trails','Movement trails'],['labels','Asset labels']]){const row=el('label','wf-toggle',`<span>${label}</span><input type="checkbox" ${S.options[name]?'checked':''}>`);row.querySelector('input').onchange=e=>{S.options[name]=e.target.checked;};body.append(row);}const quality=el('label','wf-quality','<span>RENDER QUALITY</span><select><option value="high">High · sharp chart lines</option><option value="balanced">Balanced · lower resolution</option></select>');body.append(quality);quality.querySelector('select').value=S.options.quality;quality.querySelector('select').onchange=e=>S.options.quality=e.target.value;}
function showBriefing(firstRun=false){
  // Only the initial briefing precedes the start of the watch.
  if(!firstRun)checkpoint();
  S.firstBriefing=firstRun;
  S.disposeBriefing?.();S.briefing=true;hidePanel();
  S.disposeBriefing=mountBriefing(S.shell,{onLaunch:launch,onSkip:launch,world:S.payload});
}
function launch(){
  if(!S?.briefing)return;
  S.disposeBriefing?.();S.disposeBriefing=null;S.briefing=false;
  if(!S.firstBriefing)return;
  S.firstBriefing=false;
  S.raf=requestAnimationFrame(frame);
  S.clock.play();setView('theatre');
  S.api.setValue({type:'continuous_briefed',nonce:playerId()});
}
function toggleWatch(){
  togglePlayback(S.clock);
  updateUI(true);
  checkpoint();
}
function toast(text,error=false){S.toast.textContent=text;S.toast.className='wf-toast'+(error?' error':'');clearTimeout(S.toastTimer);S.toastTimer=setTimeout(()=>{if(S)S.toast.classList.add('hidden');},error?9000:4500);}
function keyboard(e){if(!S||S.harbor||S.camera||S.inspect||S.briefing||e.defaultPrevented)return;
  if(e.key.toLowerCase()==='p'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.target.isContentEditable&&
     !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){
    e.preventDefault();
    if(!e.repeat)toggleWatch();
    return;
  }
  if(S.assignment){if(e.key==='Escape')finishAssignment(true);return;}
  if(e.key==='Escape'){
    hidePanel();closeModal();S.options.cinematic=false;S.shell.classList.remove('cinematic');return;
  }
  if(S.modal || /^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/.test(e.target.tagName) || e.target.isContentEditable)return;
  if(e.code==='Space'){
    e.preventDefault();
    if(!e.repeat)toggleWatch();
  }
  if(e.key==='ArrowRight'){S.clock.seek(S.clock.t+300);updateUI(true);}
  if(e.key==='ArrowLeft'){S.clock.seek(S.clock.t-300);updateUI(true);}
}
function destroy(){if(!S)return;cancelAnimationFrame(S.raf);clearTimeout(S.toastTimer);S.disposeBriefing?.();S.disposeHangar?.();S.harbor?.dispose();S.camera?.dispose();S.disposeImagery?.();window.removeEventListener('pagehide',S.saveOnExit);window.removeEventListener('keydown',S.keyHandler);document.removeEventListener('visibilitychange',S.visibilityHandler);S.sound.destroy();S.world?.destroy();S.root.replaceChildren();S=null;}
CA.views.continuous={render,destroy};
