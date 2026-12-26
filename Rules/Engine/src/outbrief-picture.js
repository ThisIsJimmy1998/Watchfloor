// End-of-watch only. Reconstruct what reached Red's desk from the
// reports attached to each review. Never consult the player's task log.
import {dtg} from './geo.js';

const clock=t=>dtg(t).slice(3);
const names={radar:'Radar',satellite:'Satellite',MALE:'MALE',HALE:'HALE'};
const source=r=>names[r.source]||r.source;
const percent=n=>Math.round(n*100)+'%';
const activities={
  radar:'Radar contacts',satellite:'Satellite looks',airfield:'Airfield looks'
};

export function pictureHistory(watch,end){
  if(!watch?.reviews?.length) return [];
  const reports=watch.reports.filter(r=>r.noticed<=end && r.t<=r.noticed)
    .slice().sort((a,b)=>a.noticed-b.noticed || a.t-b.t);
  const byId=new Map(reports.map(r=>[r.id,r]));
  let cursor=0;
  return watch.reviews.filter(r=>r.t<=end).map(review=>{
    const news=[];
    while(cursor<reports.length && reports[cursor].noticed<=review.t)
      news.push(reports[cursor++]);
    const forecast=review.forecast.map(p=>{
      const basis=p.reports.map(id=>byId.get(id)).filter(r=>r && r.noticed<=review.t);
      return {...p,basis};
    }).filter(p=>p.basis.length);
    return {t:review.t,forecast,news,patrols:review.patrols};
  });
}

function note(r,world) {
  const place=r.base ? world.bases[r.base]?.name || r.base : 'sector '+r.sector;
  const seen=r.count===0 ? 'no aircraft' : r.count+' aircraft';
  return source(r)+' saw '+seen+(r.base?' at ':' in ')+place+' at '+clock(r.t)+'. Report received '+clock(r.noticed)+'.';
}

function graph(world,history,esc){
  const start=113, width=640, y=31, dy=21;
  const offset=t=>start+width*t/world.duration;
  const labels=Object.keys(world.sectors).sort();
  const height=y+dy*(labels.length+3)+7;
  const guides=Array.from({length:7},(_,i)=>{
    const t=i*world.duration/6,x=offset(t);
    return `<path d="M${x} 21 V${height-5}" stroke="currentColor" opacity=".21"/>
      <text x="${x}" y="13" text-anchor="middle">${clock(t)}</text>`;
  });
  const bands=labels.map((id,i)=>{
    const row=y+dy*i;
    return `<text x="0" y="${row+4}">Sector ${esc(id)}</text>
      <rect x="${start}" y="${row-7}" width="${width}" height="14" fill="currentColor" opacity=".07"/>`+
      history.map(({t,forecast},j)=>{
        const p=forecast.find(a=>a.sector===id);
        if(!p) return '';
        const w=Math.max(1,offset(history[j+1]?.t??world.duration)-offset(t)-1);
        const title=clock(t)+' · '+percent(p.confidence)+' · '+p.basis.map(r=>note(r,world)).join(' ');
        return `<rect x="${offset(t)}" y="${row-7}" width="${w}" height="14" fill="#e47c5c" opacity="${.15+p.confidence*.85}"><title>${esc(title)}</title></rect>`;
      }).join('');
  });
  const observations=history.flatMap(h=>h.news);
  const looks=Object.entries(activities).map(([id,name],i)=>{
    const row=y+dy*(labels.length+i);
    const hits=observations.filter(r=>id==='airfield' ? r.base : r.source===id && (id!=='radar' || r.count));
    return `<text x="0" y="${row+4}">${name}</text>
      <path d="M${start} ${row} h${width}" stroke="currentColor" opacity=".18"/>`+
      hits.map(r=>`<circle cx="${offset(r.noticed)}" cy="${row}" r="3" stroke="#459fae" fill="${r.count?'#459fae':'none'}"><title>${esc(note(r,world))}</title></circle>`).join('');
  });
  return `<svg class="ob-history" viewBox="-2 0 778 ${height}" width="100%" role="img" aria-label="Red estimates by sector and incoming observations in watch time">
    <g fill="currentColor" font-family="monospace" font-size="11">${guides.join('')}${bands.join('')}${looks.join('')}</g></svg>`;
}

export function pictureHtml(world,watch,esc) {
  const history=pictureHistory(watch,world.duration);
  if(!history.length) return '';
  const entries=[];
  let before=null;
  for(const {t,forecast,patrols} of history){
    const lead=forecast[0];
    const change=lead?.sector!==before?.sector;
    if(change || patrols.length) {
      const plot=lead ? 'Sector '+lead.sector+' · '+percent(lead.confidence) : 'No current lead';
      const evidence=lead?.basis.map(r=>note(r,world)).join(' ') || 'Confidence fell below the reporting threshold.';
      const moves=patrols.map(m=>m.id+(m.reason==='investigate'?' moved in to investigate sector ':' resumed patrol in sector ')+m.sector+'.');
      entries.push(`<tr><td>${clock(t)}</td><td>${esc(plot)}</td><td>${esc(evidence)}${moves.length?`<small>${esc(moves.join(' '))}</small>`:''}</td></tr>`);
    }
    before=lead;
  }
  const reports=history.reduce((sum,r)=>sum+r.news.length,0);
  const line=entries.length ? `<details><summary>Review changes in Red’s estimate and patrol routes (${entries.length})</summary>
      <table><thead><tr><th>Review</th><th>Leading estimate</th><th>Evidence and patrol changes</th></tr></thead>
      <tbody>${entries.join('')}</tbody></table></details>` : '<p>No sector stood out as a likely destination during the watch.</p>';
  return `<div class="ob-picture"><h4>Where Red expected Blue aircraft</h4>
    <p>The commander received ${reports} reports by the last review. A drop in the aircraft count at a base could suggest a departure. Red had to infer the destination. Confidence faded as observations aged.</p>
    <div class="ob-history-scroll">${graph(world,history,esc)}</div>
    <p>Brighter orange means higher confidence. Dots mark when reports arrived. Hollow circles mark looks that found no aircraft.</p>
    ${line}</div>`;
}
