import {clockText,eventsAt} from './timeline.js';
import {publicEvents} from './public-events.js';

const styles = `
.wf-modal:has(.wf-history){width:740px}
.wf-history{color:#aec3d0;line-height:1.55;font-size:12px;overflow-wrap:anywhere}
.wf-history .lh-filter{display:flex;gap:10px}
.wf-history :is(input,select,button){background:#102735;border:1px solid #3b5869;border-radius:3px;color:#e6f4f7;padding:10px}
.wf-history input{min-width:0;flex:1}
.wf-history output{display:block;margin:14px 0;color:var(--cyan);font-variant-numeric:tabular-nums}
.wf-history .lh-list{max-height:min(480px,53vh);overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
.wf-history details{border-top:1px solid var(--line)}
.wf-history summary{display:grid;grid-template-columns:12px 75px 110px 1fr;gap:8px;cursor:pointer;padding:12px 6px;color:var(--text);align-items:baseline}
.wf-history summary::before{content:"▸";color:var(--cyan)}
.wf-history [open] summary::before{content:"▾"}
.wf-history summary:hover,.wf-history [open] summary{background:#142b38}
.wf-history time{font-variant-numeric:tabular-nums;color:#a5bccb}
.wf-history small{text-transform:uppercase;letter-spacing:.65px;color:var(--cyan);font-size:9px}
.wf-history .white{color:var(--gold)}
.wf-history article{background:#08141d;padding:15px 20px}
.wf-history article button{color:var(--cyan);margin-top:16px}
.wf-history h3{margin:14px 0 4px;font-weight:500;color:var(--text);font-size:12px}
.wf-history dl{display:grid;grid-template-columns:1fr 2fr;gap:3px 12px;margin:5px 0}
.wf-history dt{color:#8faaba;text-transform:capitalize}
.wf-history dd{margin:0}
@media(max-width:620px){
  .wf-history summary{grid-template-columns:12px 76px 1fr}
  .wf-history summary span{grid-column:2/-1}
  .wf-history .lh-filter{flex-wrap:wrap}
  .wf-history input{flex-basis:100%}
}`;

function add(parent,tag,text) {
  const node=document.createElement(tag);
  if(text!=null) node.textContent=text;
  parent.append(node);
  return node;
}

const label = value => String(value).replaceAll('_',' ');
function fields(parent,title,values) {
  if(!values || !Object.keys(values).length) return;
  add(parent,'h3',title);
  const list=add(parent,'dl');
  function flatten(obj,prefix='') {
    for(const [key,value] of Object.entries(obj)) {
      if(value==null) continue;
      const name=prefix+label(key);
      if(typeof value==='object') flatten(value,name+' · ');
      else {
        add(list,'dt',name);
        add(list,'dd',typeof value==='number' && /^(start|end|reported_at|maintenance_until|hold_until)$/.test(key)
          ? clockText(value)+'Z' : label(value));
      }
    }
  }
  flatten(values);
}

function describe(article,event,result) {
  add(article,'p',event.detail);
  fields(article,'Event record',{id:event.id,asset:event.asset,requirement:event.pir,
    severity:event.severity,mode:event.agent_mode});
  for(const effect of event.effects || []) {
    const {type,operation,value,start,end,target}=effect;
    fields(article,'Exercise effect',{type,operation,value,start,end,target});
  }
  if(event.dependencies?.length) fields(article,'Linked events',{depends_on:event.dependencies.join(', ')});
  if(result) fields(article,'Delivered evidence',{sensor:result.sensor,
    confidence:Number((result.confidence*100).toFixed(2))+'%',qualifies:result.supports_requirement});
}

export function openLedger(container,world,t,{focus,seek,close}) {
  const results=new Map((world.collections || []).filter(j=>j.t<=t && j.completed_at<=t).map(j=>[j.id,j.result]));
  const entries=eventsAt(publicEvents(world),t).slice().sort((a,b)=>b.t-a.t).map(event=>{
    const result=event.kind==='collection_result' ? results.get(event.collection) : null;
    const group=event.kind?.startsWith('collection_')?'blue':event.side;
    const search=[event.title,event.detail,event.id,event.pir,event.asset,
      event.agent_mode,label(event.kind),clockText(event.t),result?.sensor,
      JSON.stringify(event.effects)].join(' ').toLowerCase();
    return {event,group,search,result};
  });
  container.innerHTML=`<div class="wf-history"><style>${styles}</style>
    <div class="lh-filter"><input type="search" aria-label="Search events" placeholder="Search title, actor, time or requirement">
    <select aria-label="Event category"><option value="">All events</option>
    <option value="white">White</option><option value="blue">Evidence &amp; tasks</option></select>
    <select aria-label="Event order"><option>Newest first</option><option>Oldest first</option></select></div>
    <output aria-live="polite"></output><div class="lh-list"></div></div>`;
  const root=container.firstElementChild;
  const input=root.querySelector('input'),[category,order]=root.querySelectorAll('select');
  const output=root.querySelector('output'),list=root.querySelector('.lh-list');
  function draw() {
    const query=input.value.toLowerCase().trim();
    const rows=entries.filter(row=>(!category.value||category.value===row.group)&&row.search.includes(query));
    if(order.selectedIndex) rows.reverse();
    output.textContent=rows.length+' of '+entries.length+' events · Through '+clockText(t)+'Z';
    const fragment=document.createDocumentFragment();
    if(!rows.length) add(fragment,'p',entries.length?'No matches. Try another search or category.':'No events yet.');
    for(const {event,group,result} of rows) {
      const row=add(fragment,'details'),summary=add(row,'summary');
      add(summary,'time',clockText(event.t)+'Z');
      add(summary,'small',label(event.kind||group)).className=group||'';
      add(summary,'span',event.title);
      row.addEventListener('toggle',()=>{
        if(!row.open || row.querySelector('article')) return;
        const article=add(row,'article');
        describe(article,event,result);
        const replay=add(article,'button','↺ Replay at '+clockText(event.t)+'Z');
        replay.type='button';
        replay.onclick=()=>{
          close();
          seek(event.t);
          if(event.asset) focus?.(event.asset);
        };
      });
    }
    list.replaceChildren(fragment);
    list.scrollTop=0;
  }
  input.oninput=category.onchange=order.onchange=draw;
  draw();
}
