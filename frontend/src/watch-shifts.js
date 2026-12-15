// Four six-hour watches on the continuous clock. Each shift describes
// what was known at the cursor, without advancing or pausing playback.
const period=6*3600;
export function watchShift(t){
  return 1+Math.min(3,Math.max(0,Math.floor((Number(t)||0)/period)));
}
export function shiftName(t){
  const i=watchShift(t)-1;
  const hour=n=>String(n*6).padStart(2,'0');
  return 'Shift '+(i+1)+' / 4 · '+hour(i)+'–'+hour(i+1)+' UTC';
}
export function shiftLedger(t,photos,reports,events){
  const shifts=Array.from({length:watchShift(t)},(_,index)=>({
    start:index*period,end:Math.min((index+1)*period,t),complete:t>=(index+1)*period,
    answers:0,matches:0,decisions:0,losses:0
  }));
  const row=time=>Number.isFinite(time)&&time>=0&&time<=t ? shifts[watchShift(time)-1] : null;
  for(const p of photos){
    const r=row(p.t);
    if(!r)continue;
    r.answers++;
    if(p.correct&&p.expected===p.answer)r.matches++;
  }
  for(const n of reports){
    const r=row(n.t);
    if(r&&n.pir!=='Whole watch')r.decisions++;
  }
  for(const e of events){
    const r=row(e.t);
    if(r&&e.kind==='camera_pause'&&e.lost)r.losses++;
  }
  return shifts;
}
