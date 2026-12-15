(()=>{var iv=new Map([["MQ9-1",["MQ-9A Reaper","MALE","EO"]],["MQ9-2",["MQ-9A Reaper","MALE","EO"]],["MQ9-3",["MQ-9A Reaper","MALE","EO"]],["MQ4C-1",["MQ-4C Triton","HALE","RADAR"]],["RQ4-1",["RQ-4B Global Hawk (Block 40)","HALE","SAR"]]]),Yu=new Map([["LEGION-4","EO"],["LEGION-6","EO"],["CAPELLA-14","SAR"],["CAPELLA-13","SAR"],["PNEO-4","EO"],["SKYSAT-C3","EO"],["ICEYE-X49","SAR"],["UMBRA-07","SAR"]]);function Zu(n){if(n?.side!=="blue"||n.kind!=="aircraft"&&n.kind!=="drone")return null;let{id:e,type:t}=n.roster??{},i=typeof e=="string"&&iv.get(e.replace(/-0([1-3])$/,"-$1"));return!i||i[0]!==t||n.roster.class!==void 0&&n.roster.class!==i[1]||n.roster.unmanned!==void 0&&n.roster.unmanned!==!0?null:i}function Gn(n){return Zu(n)?.[1]??null}function kt(n){return!!(Gn(n)&&n.route?.length)}function pi(n){return n?.side==="blue"&&n.kind==="satellite"&&Yu.has(n.id)&&!!n.route?.length}function ys(n){return pi(n)?Yu.get(n.id):n?.route?.length?Zu(n)?.[2]??null:null}function ju(n){let e=ys(n);return e&&n.sensor!==e?{...n,sensor:e}:n}function ht(n){return n?.displayName||n?.name}function qf(n){let e=ht(n);return"View via "+(pi(n)?e.split(" (")[0]:e)}function Fi(n){return kt(n)||pi(n)}function Mr(n){return new Map([...n.assets||[],...n.satellites||[]].filter(Fi).map(e=>[e.name,e]))}function sv(n,e){let t=new Map(e.map(i=>[i.id,ht(i)]));return n.map(i=>{let s=i.recovers||i.id;if(s!=="WHITE-02"&&s!=="WHITE-10")return i;let r=t.get(s==="WHITE-02"?"B-EO-01":"B-RF-01");if(!r)return i;let a=s==="WHITE-02"?"scheduled calibration":"a cooling break",o=r+" camera is available again.";if(i.kind==="white_recovery")return{...i,title:r+" camera restored",detail:o};if(i.kind!=="white_inject")return i;let l=r+" cannot take photos during "+a+". Choose another camera or wait for the feed to return.";return{...i,title:r+" camera temporarily unavailable",detail:l,recovery:o,effects:i.effects?.map(c=>({...c,reason:l}))}})}function Ju(n){let e=n.assets.filter(o=>o.side!=="blue"||kt(o)).map(ju),t=(n.satellites||[]).filter(pi).map(ju),i=e.filter(kt),s=new Set([...i,...t].map(o=>o.id)),r=(n.collections||[]).filter(o=>s.has(o.asset)),a={...n,assets:e,satellites:t,collections:r};return n.events&&(a.events=sv(n.events,i)),a}function zl(n){let e=ys(n);return e?[e]:[]}function bs(n){return n==="RADAR"?"SAR":n}function Xf(n){return n==="EO"?"EO (color)":bs(n)==="SAR"?n+" (monochrome)":n}function Jn(n,e){return Array.isArray(n)&&(n.includes(e)||e==="RADAR"&&n.includes("SAR"))}var Rn=86400,Sr=[1,30,120,600,3600],xt=(n,e,t)=>Math.max(e,Math.min(t,n));function Qe(n){let e=Math.floor(xt(Number(n)||0,0,Rn));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function uo(n){let e=Math.ceil(n),t=Qe(e);return e>=3600?t:t.slice(3)}function $f(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function Bl(n,e){if(e==="toggle")return $f(n);let t=Math.abs(n.rate),i=e==="faster"?Sr.find(s=>s>t):e==="slower"?Sr.filter(s=>s<t).at(-1):void 0;i!=null&&n.setRate(Math.sign(n.rate)*i)}function ui(n,e){return n<e-.01}function Ku(n,e,t=Rn){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":ui(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function Hl(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function Qu(n=Rn){let e=0,t=1,i=!1,s=null,r,a,o=()=>t>0?e>=n:e<=0;return{get t(){return e},get rate(){return t},get playing(){return i},seek(l){let c=Number(l);if(!Number.isFinite(c))return e;let f=xt(c,0,n);return e!==f&&(e=f,s=null),e},setRate(l){if(!Number.isFinite(l)||!l)return;let c=xt(l,-3600,3600);t!==c&&(t=c,s=null)},play(){i||o()||(i=!0,s=null)},pause(){i=!1,s=null},tick(l){if(!i||!Number.isFinite(l)||s!=null&&l<=s)return e;if(s==null)r=l,a=e;else{let c=a+(l-r)*t/1e3,f=Math.round(c);e=xt(Math.abs(c-f)<1e-9?f:c,0,n)}return s=l,o()&&(i=!1),e}}}function cn(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let m=t+i>>1;n[m].t<=e?t=m:i=m}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,l=m=>[Math.cos(m.lat*o)*Math.cos(m.lon*o),Math.cos(m.lat*o)*Math.sin(m.lon*o),Math.sin(m.lat*o)],c=l(s),f=l(r),d=Math.acos(xt(c.reduce((m,x,g)=>m+x*f[g],0),-1,1)),h=Math.sin(d),p=d<1e-7||Math.abs(h)<1e-7?c.map((m,x)=>m+(f[x]-m)*a):c.map((m,x)=>(m*Math.sin((1-a)*d)+f[x]*Math.sin(a*d))/h);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function Ws(n,e,{active:t=!1}={}){return(n||[]).filter(i=>i.t<=e&&(!t||i.end==null||e<i.end))}function rv(n,e){return(n||[]).filter(t=>(t.issued||0)<=e)}function ws(n,e){let t=[...n.assets||[],...n.satellites||[]];return rv(n.pirs,e).map(i=>{let s=(n.collections||[]).filter(p=>p.pir===i.id&&p.t<=e),r=s.filter(p=>p.completed_at<=e),a=s.some(p=>p.completed_at>e),o=i.evidence_requirements?.accepted_sensors||{EO:["EO"],SAR:["EO","SAR"],RF:["RF"]}[i.preferred_sensor]||["EO","SAR","RF"],l=i.evidence_requirements?.minimum_observations||1,c=i.evidence_requirements?.minimum_confidence??.6,f=r.filter(p=>Jn(o,p.result.sensor??t.find(m=>m.id===p.asset)?.sensor)&&p.result.confidence>=c).length,d=f>=l?"answered":e>=i.deadline?"expired":a?"collecting":r.length?"partial":"active",h=i.priority;for(let p of n.events||[])if(!(p.t>e))for(let m of p.effects||[]){if(m.type!=="priority"||e<(m.start??p.t)||e>=(m.end??p.end??n.duration))continue;let x=m.target||{};if(!(x.asset||x.sensor||x.pir&&x.pir!==i.id)){if(x.region){let g=x.region,u=Math.PI/180,v=Math.sin((i.lat-g.lat)*u/2)**2+Math.cos(i.lat*u)*Math.cos(g.lat*u)*Math.sin((i.lon-g.lon)*u/2)**2;if(2*6371.0088*Math.asin(Math.sqrt(xt(v,0,1)))>g.radius_km)continue}h=m.operation==="set"?m.value:m.operation==="add"?h+m.value:h*m.value}}return{...i,status:d,priority:h,confidence:Math.max(0,...r.map(p=>p.result.confidence)),evidence_count:r.length,qualifying_evidence_count:f,answer_supported:f>=l}})}var e0=3600,t0=6*e0,n0=2,jf=new Map,i0=({id:n,seed:e,epoch:t})=>"watchfloor.extensions.v1."+JSON.stringify([n,e,t]);function s0(n,e,t){let i=e?.originalDeadline??e?.deadline;return Number.isFinite(t)&&t>=0&&Number.isFinite(i)&&t>=(e.issued??0)&&i-e0<=t&&t<i&&i+t0<=(n.duration??Rn)&&!e.evidence_requirements?.windows?.length}function Vl(n){let e=i0(n);if(jf.has(e))return jf.get(e);let t;try{t=JSON.parse(globalThis.localStorage?.getItem(e))}catch{}let i=[];if(Array.isArray(t)){let s=t.filter(r=>typeof r?.pirId=="string"&&s0(n,n.pirs?.find(a=>a.id===r.pirId),r.t));for(let{pirId:r,t:a}of s.sort((o,l)=>o.t-l.t))if(i.some(o=>o.pirId===r)||i.push({pirId:r,t:a}),i.length===n0)break}return jf.set(e,i),i}function r0(n,e){return Vl(n).filter(t=>t.t<=e).length}function Yf(n,e,t){if(typeof e!="string"||!e)return!1;let i=n.pirs?.find(a=>a.id===e);if(!s0(n,i,t)||i.extendedAt!=null||i.answer_supported||i.status==="answered"||i.status==="expired")return!1;let s=Vl(n);if(s.length>=n0||s.some(a=>a.pirId===e||a.t>t))return!1;let r=Math.max(n.meta?.committed_time??0,n.meta?.playback_high_water??0);return ui(t,r)?!1:!ws({...n,pirs:[i]},t)[0]?.answer_supported}function a0(n,e,t){if(!Yf(n,e,t))return!1;let i=Vl(n);i.push({pirId:e,t});try{globalThis.localStorage?.setItem(i0(n),JSON.stringify(i))}catch{}return!0}function mo(n,e){let t=Vl(n);if(!t.length)return n;let i=!1,s=n.pirs.map(a=>{let o=t.find(h=>h.pirId===a.id);if(!o)return a;let l=o.t<=e;if(l?a.extendedAt===o.t:a.extendedAt==null)return a;i=!0;let{originalDeadline:c=a.deadline,extendedAt:f,...d}=a;return l?{...d,originalDeadline:c,extendedAt:o.t,deadline:c+t0}:{...d,deadline:c}}),r=t.at(-1).t;return r>(n.meta?.playback_high_water??0)?{...n,pirs:i?s:n.pirs,meta:{...n.meta,playback_high_water:r}}:i?{...n,pirs:s}:n}var o0=new WeakMap;function mi(n){if(!n.meta?.fictional||!n.redMoves?.length)return[];let e=o0.get(n);if(e?.length===n.redMoves.length)return e.events;let t=new Map([...n.assets,...n.satellites||[]].map(a=>[a.id,ht(a)||a.id])),i=[],s=n.duration??86400,r=new Set;for(let{asset:a,start:o,t:l,end:c,art:f,setting:d}of n.redMoves){let h=t.get(a);if(!h||r.has(a)||c<=l)continue;let p=f==="loss"&&(d==="offshore"||d==="coast");p&&r.add(a);let m=p?s:c,x="OPFOR-"+a+"-"+l,g=m>=s,u=p?"Flyby \xB7 Aircraft lost":f==="glare"?"Image washed out":f==="breakup"?"Signal interrupted":"Camera offline",v=p?"Aircraft lost for the rest of the watch. Earlier photos are safe. Choose another camera.":g?"This camera is offline for the rest of the watch. Earlier photos are safe.":"This camera is temporarily unavailable. Wait for the feed to return or switch cameras.";i.push({id:x,side:"white",kind:"camera_pause",asset:a,start:o,t:l,end:m,art:f,setting:d,untilClose:g,lost:p,title:h+" \xB7 "+u,detail:v,severity:"warning"}),g||i.push({id:x+"-back",side:"white",kind:"camera_restored",asset:a,t:m,title:h+" \xB7 Feed restored",detail:"The camera is back online.",severity:"info"})}return i.sort((a,o)=>a.t-o.t),o0.set(n,{length:n.redMoves.length,events:i}),i}var Zf=new WeakMap;function Jf(n){let e=n.redMoves?.length||0;if(Zf.get(n)?.count===e)return Zf.get(n).pauses;let t=mi(n).filter(i=>i.kind==="camera_pause");if(n.meta?.fictional){for(let i of n.events||[])if(i.kind==="white_inject")for(let s of i.effects||[]){let r=s.target?.asset;if(!r||s.type!=="availability"||s.operation!=="set"||s.value!==!1)continue;let a=s.start??i.t,o=s.end??i.end;a<o&&t.push({id:i.id,asset:r,t:a,end:o,art:"loss",title:i.title,detail:i.detail})}}return t.sort((i,s)=>i.t-s.t),Zf.set(n,{pauses:t,count:e}),t}function Kf(n,e){return e>=n.t&&(e<n.end||n.untilClose&&e===n.end)}function l0(n,e,t){return Jf(n).find(i=>i.asset===e&&(i.end>t||i.untilClose&&i.end===t))}function Ui(n,e,t){let i;for(let s of Jf(n)){if(s.t>t)break;if(!(s.asset!==e||!Kf(s,t))){if(s.lost)return s;i??(i=s)}}return i}function Wn(n,e,t){return Ui(n,e,t)?.lost===!0}function go(n,e){return[...e,...mi(n)].sort((t,i)=>t.t-i.t)}function Gl(n,e){let t=new Set;for(let i of Jf(n)){if(i.t>e)break;Kf(i,e)&&t.add(i.asset)}return t}function c0(n,e){let t=[],i=[];for(let s of mi(n))s.kind!=="camera_pause"||s.t>e||(Kf(s,e)?t:i).push(s);return{open:t.reverse(),recent:i.slice(-4).reverse()}}var d0=200,Qf=new Map,f0=({id:n,seed:e,epoch:t})=>"watchfloor.assessments.v1."+JSON.stringify([n,e,t]);function h0(n){if(!n||!Number.isFinite(n.t)||n.t<0||typeof n.correct!="boolean")return null;let{alias:e,source:t,t:i,correct:s,answer:r,expected:a,cue:o,mode:l,quality:c}=n;if(![e,t,r,a,o].every(d=>typeof d=="string"))return null;let f={alias:e,source:t,t:i,correct:s,answer:r,expected:a,cue:o};return typeof n.sourceId=="string"&&n.sourceId&&(f.sourceId=n.sourceId),n.photoRules===2&&(f.photoRules=2),typeof n.pirId=="string"&&n.pirId&&(f.pirId=n.pirId),typeof l=="string"&&(f.mode=l),Number.isFinite(c)&&c>=0&&c<=1&&(f.quality=c),f}function p0(n){if(Qf.has(n))return Qf.get(n);let e;try{e=JSON.parse(globalThis.localStorage.getItem(n))}catch{}let t=new Map;if(Array.isArray(e))for(let s of e){let r=h0(s);r&&t.set(JSON.stringify(r),r)}let i=[...t.values()].sort((s,r)=>r.t-s.t).slice(0,d0);return Qf.set(n,i),i}function u0(n,e){let t=h0(e);if(!t)return;n.pirs?.some(o=>o.originalPhotoAssets)&&(t.photoRules=2);let i=f0(n),s=p0(i),r=Object.keys(t);if(s.some(o=>r.length===Object.keys(o).length&&r.every(l=>o[l]===t[l])))return;let a=s.findIndex(o=>o.t<=t.t);if(s.splice(a<0?s.length:a,0,t),s.length>d0){let o=s.findLastIndex(l=>!l.correct||l.answer!==l.expected);o===-1?s.pop():s.splice(o,1)}try{globalThis.localStorage.setItem(i,JSON.stringify(s))}catch{}}function Wl(n,e){return p0(f0(n)).filter(t=>t.t<=e).map(t=>({...t}))}var av=/\b(?:onyx|ember|kestrel|morrow|sirocco|stratus|paint(?:ed|s|work|ing)?|emblems?|insignias?|diamonds?|ring and cross|chevrons?|badges?)\b/i;function oa(n){return[n.answer,n.expected,n.cue].some(e=>av.test(e))?{...n,earlierArtwork:!0,answer:"",expected:"Earlier artwork",cue:""}:{...n}}function gi(n,e){let t=Mr(n);return Wl(n,e).filter(i=>t.has(i.source)&&(!i.sourceId||t.get(i.source).id===i.sourceId)).map(i=>({...i,source:ht(t.get(i.source))}))}var eh=new Map,m0=({id:n,epoch:e,seed:t})=>"watchfloor.reports.v1."+JSON.stringify([n,t,e]),xo=["Send","Qualify","Withhold"],vo=["Low","Moderate","High"];function g0(n){return!n||typeof n.pir!="string"||typeof n.text!="string"||!n.text.trim()||!Number.isFinite(n.t)||n.t<0||!xo.includes(n.decision)||!vo.includes(n.confidence)?null:{pir:n.pir.slice(0,80),t:n.t,decision:n.decision,confidence:n.confidence,text:n.text.trim().slice(0,1200),limits:String(n.limits||"").trim().slice(0,600),citations:(Array.isArray(n.citations)?n.citations:[]).filter(e=>e&&Number.isFinite(e.t)&&e.t>=0&&e.t<=n.t&&typeof e.id=="string"&&typeof e.camera=="string"&&typeof e.mode=="string").slice(0,24).map(e=>({id:e.id.slice(0,512),t:e.t,camera:e.camera.slice(0,100),mode:e.mode.slice(0,20)})),sources:[...new Set((Array.isArray(n.sources)?n.sources:[]).filter(e=>typeof e=="string"&&e.length<=512))].slice(0,24)}}function x0(n){let e=m0(n);if(!eh.has(e)){let t;try{t=JSON.parse(globalThis.localStorage?.getItem(e))}catch{}eh.set(e,Array.isArray(t)?t.slice(0,512).map(g0).filter(Boolean):[])}return eh.get(e)}function Cn(n,e){return x0(n).filter(t=>t.t<=e&&(t.pir==="Whole watch"||n.pirs?.some(i=>i.id===t.pir&&(i.issued??0)<=t.t))).sort((t,i)=>i.t-t.t).map(t=>({...t,sources:[...t.sources],citations:t.citations.map(i=>({...i}))}))}function v0(n,e,t){let i=g0(e);if(!i||i.t>(n.duration??86400))return null;let s=t.find(({p:l})=>l.id===i.pir&&(l.issued??0)<=i.t);if(!s&&i.pir!=="Whole watch")return null;let r=new Set(s?.good.filter(l=>l.completed_at<=i.t).map(l=>l.id));if(i.sources=i.sources.filter(l=>r.has(l)),s&&i.decision==="Send"&&!i.sources.length)return null;let a=[...n.assets||[],...n.satellites||[]];i.citations=i.sources.map(l=>{let c=s.good.find(f=>f.id===l&&f.completed_at<=i.t);return{id:l,t:c.t??c.completed_at,camera:ht(a.find(f=>f.id===c.asset))||c.asset||"Camera",mode:c.result?.sensor||"Photo"}});let o=x0(n);o.unshift(i),o.length>512&&(o.length=512);try{if(globalThis.localStorage)return globalThis.localStorage.setItem(m0(n),JSON.stringify(o)),{row:i,persistent:!0}}catch{}return{row:i,persistent:!1}}var Er=(n,e)=>e>0?Math.min(1,n/e):0;function ql(n,e,t,i=Cn(n,e)){t=t.filter(({p:b})=>(b.issued??0)<=e).map(b=>({...b,good:b.good.filter(S=>(S.t??0)<=e&&S.completed_at<=e)}));let s=gi(n,e),r=(n.assets||[]).filter(kt),a=r.filter(b=>Wn(n,b.id,e)).length,o=s.filter(b=>b.correct&&b.answer===b.expected).length,l=Array(9).fill(0),c=i.filter(b=>b.t<=e&&b.pir!=="Whole watch").sort((b,S)=>S.t-b.t),f=t.reduce((b,{p:S})=>b+(S.priority===1?2:1),0),d=new Set,h=new Set,p=new Set,m=[];for(let{p:b,good:S,minimum:M}of t){let E=(b.priority===1?2:1)/(f||1),R=c.filter(T=>T.pir===b.id),_=R[0],A=S.length>=M,P=Er(S.length,M);if(S.length){p.add(b.id);for(let T of S)d.add(T.asset),T.result.sensor&&h.add(T.result.sensor)}if(l[5]+=E*P,_){let T=new Set(_.sources),I=S.filter(B=>T.has(B.id)&&(B.completed_at<=_.t||_.citations?.some(Q=>Q.id===B.id&&Q.t<=_.t))),N=I.length>=M,H=_.decision==="Send"?N:_.decision==="Qualify"?I.length>0:!N,k=_.confidence==="High"?N:_.confidence==="Moderate"?I.length>0:!N;l[1]+=E*(H?.5:0)+E*(k?.5:0),l[2]+=E*Er(I.length,M),l[3]+=E*+(!!_.limits&&_.limits!==_.text),l[4]+=E*Number(R.some(B=>B.t<b.deadline))}m.push({id:b.id,filled:A,report:_?.decision||"No report",versions:R.length})}l[0]=Er(o,s.length),l[6]=Er(p.size,t.length),l[7]=.5*Er(d.size,2)+.5*Er(h.size,2),l[8]=s.length?Er(r.length-a,r.length):0;let g=[["Accurate judgments",15,o+" of "+s.length+" photo answers correct"],["Uncertainty",15,"Decision and confidence fit the cited evidence"],["Sourcing",10,"Required frames cited in the latest report"],["Evidence and limits",10,"A separate statement of limitations accompanies the judgment"],["Timeliness",10,"A report filed before each deadline"],["Requirements met",15,"Required photos delivered, including separate windows"],["Camera fit",10,p.size+" of "+t.length+" requirements have a qualifying source"],["Collection mix",10,d.size+" cameras and "+h.size+" modes supplied evidence"],["Aircraft preserved",5,a+" of "+r.length+" aircraft lost"]].map(([b,S,M],E)=>({label:b,max:S,detail:M,points:Math.round(l[E]*S*10)/10})),u=b=>Math.round(b.reduce((S,M)=>S+M.points,0)*10)/10,v=Math.round(u(g)),y=v>=85?"Highly defensible":v>=70?"Defensible":v>=50?"Partly defensible":"Needs work";return{score:v,band:y,analysis:u(g.slice(0,5)),collection:u(g.slice(5)),rows:g,sections:m}}var J0=0,Bh=1,K0=2;var zr=1,Ua=2,Oa=3,Rs=0,wn=1,Ft=2,rs=0,Cs=1,Mi=2,Hh=3,Vh=4,Jc=5,Ks=100,Q0=101,em=102,tm=103,nm=104,im=200,sm=201,rm=202,am=203,bc=204,wc=205,om=206,lm=207,cm=208,dm=209,fm=210,hm=211,pm=212,Kc=213,Qc=214,ed=0,td=1,nd=2,Pr=3,id=4,sd=5,rd=6,ad=7,Gh=0,um=1,mm=2,ji=0,Wh=1,qh=2,Xh=3,Yi=4,$h=5,jh=6,Yh=7;var Zh=300,sr=301,Br=302,od=303,ld=304,cl=306,Is=1e3,vi=1001,_c=1002,vn=1003,gm=1004;var dl=1005;var Kt=1006,cd=1007;var Si=1008;var Yn=1009,Jh=1010,Kh=1011,za=1012,dd=1013,Zi=1014,Ei=1015,as=1016,fd=1017,hd=1018,Ba=1020,Qh=35902,ep=35899,tp=1021,np=1022,Ti=1023,is=1026,rr=1027,ar=1028,pd=1029,Hr=1030,ud=1031;var md=1033,fl=33776,hl=33777,pl=33778,ul=33779,gd=35840,xd=35841,vd=35842,yd=35843,bd=36196,wd=37492,_d=37496,Md=37488,Sd=37489,Ed=37490,Td=37491,Ad=37808,Rd=37809,Cd=37810,Id=37811,Pd=37812,kd=37813,Ld=37814,Dd=37815,Nd=37816,Fd=37817,Ud=37818,Od=37819,zd=37820,Bd=37821,Hd=36492,Vd=36494,Gd=36495,Wd=36283,qd=36284,Xd=36285,$d=36286;var Po=2300,Mc=2301,vc=2302,Ah=2400,Rh=2401,Ch=2402;var xm=3200;var ip=0,vm=1,ks="",kn="srgb",kr="srgb-linear",ko="linear",Nt="srgb";var Ir=7680;var Ih=519,ym=512,bm=513,wm=514,jd=515,_m=516,Mm=517,Yd=518,Sm=519,Ph=35044,ml=35048;var sp="300 es",Hi=2e3,Lo=2001;function rp(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ov(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Sa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Em(){let n=Sa("canvas");return n.style.display="block",n}var y0={},Ea=null;function ap(...n){let e="THREE."+n.shift();Ea?Ea("log",e,...n):console.log(e,...n)}function rt(...n){let e="THREE."+n.shift();Ea?Ea("warn",e,...n):console.warn(e,...n)}function lt(...n){let e="THREE."+n.shift();Ea?Ea("error",e,...n):console.error(e,...n)}function Ta(...n){let e=n.join(" ");e in y0||(y0[e]=!0,rt(...n))}function Tm(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Ps=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},In=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],b0=1234567,Ao=Math.PI/180,Aa=180/Math.PI;function Vr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(In[n&255]+In[n>>8&255]+In[n>>16&255]+In[n>>24&255]+"-"+In[e&255]+In[e>>8&255]+"-"+In[e>>16&15|64]+In[e>>24&255]+"-"+In[t&63|128]+In[t>>8&255]+"-"+In[t>>16&255]+In[t>>24&255]+In[i&255]+In[i>>8&255]+In[i>>16&255]+In[i>>24&255]).toLowerCase()}function vt(n,e,t){return Math.max(e,Math.min(t,n))}function op(n,e){return(n%e+e)%e}function lv(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function cv(n,e,t){return n!==e?(t-n)/(e-n):0}function Ro(n,e,t){return(1-t)*n+t*e}function dv(n,e,t,i){return Ro(n,e,1-Math.exp(-t*i))}function fv(n,e=1){return e-Math.abs(op(n,e*2)-e)}function hv(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function pv(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function uv(n,e){return n+Math.floor(Math.random()*(e-n+1))}function mv(n,e){return n+Math.random()*(e-n)}function gv(n){return n*(.5-Math.random())}function xv(n){n!==void 0&&(b0=n);let e=b0+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function vv(n){return n*Ao}function yv(n){return n*Aa}function bv(n){return(n&n-1)===0&&n!==0}function wv(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function _v(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Mv(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),f=a((e+i)/2),d=r((e-i)/2),h=a((e-i)/2),p=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*f,l*d,l*h,o*c);break;case"YZY":n.set(l*h,o*f,l*d,o*c);break;case"ZXZ":n.set(l*d,l*h,o*f,o*c);break;case"XZX":n.set(o*f,l*m,l*p,o*c);break;case"YXY":n.set(l*p,o*f,l*m,o*c);break;case"ZYZ":n.set(l*m,l*p,o*f,o*c);break;default:rt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function _a(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function qn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Ot={DEG2RAD:Ao,RAD2DEG:Aa,generateUUID:Vr,clamp:vt,euclideanModulo:op,mapLinear:lv,inverseLerp:cv,lerp:Ro,damp:dv,pingpong:fv,smoothstep:hv,smootherstep:pv,randInt:uv,randFloat:mv,randFloatSpread:gv,seededRandom:xv,degToRad:vv,radToDeg:yv,isPowerOfTwo:bv,ceilPowerOfTwo:wv,floorPowerOfTwo:_v,setQuaternionFromProperEuler:Mv,normalize:qn,denormalize:_a},Re=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=vt(this.x,e.x,t.x),this.y=vt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=vt(this.x,e,t),this.y=vt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(vt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(vt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ln=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],f=i[s+2],d=i[s+3],h=r[a+0],p=r[a+1],m=r[a+2],x=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=f,e[t+3]=d;return}if(o>=1){e[t+0]=h,e[t+1]=p,e[t+2]=m,e[t+3]=x;return}if(d!==x||l!==h||c!==p||f!==m){let g=l*h+c*p+f*m+d*x;g<0&&(h=-h,p=-p,m=-m,x=-x,g=-g);let u=1-o;if(g<.9995){let v=Math.acos(g),y=Math.sin(v);u=Math.sin(u*v)/y,o=Math.sin(o*v)/y,l=l*u+h*o,c=c*u+p*o,f=f*u+m*o,d=d*u+x*o}else{l=l*u+h*o,c=c*u+p*o,f=f*u+m*o,d=d*u+x*o;let v=1/Math.sqrt(l*l+c*c+f*f+d*d);l*=v,c*=v,f*=v,d*=v}}e[t]=l,e[t+1]=c,e[t+2]=f,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],f=i[s+3],d=r[a],h=r[a+1],p=r[a+2],m=r[a+3];return e[t]=o*m+f*d+l*p-c*h,e[t+1]=l*m+f*h+c*d-o*p,e[t+2]=c*m+f*p+o*h-l*d,e[t+3]=f*m-o*d-l*h-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),f=o(s/2),d=o(r/2),h=l(i/2),p=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=h*f*d+c*p*m,this._y=c*p*d-h*f*m,this._z=c*f*m+h*p*d,this._w=c*f*d-h*p*m;break;case"YXZ":this._x=h*f*d+c*p*m,this._y=c*p*d-h*f*m,this._z=c*f*m-h*p*d,this._w=c*f*d+h*p*m;break;case"ZXY":this._x=h*f*d-c*p*m,this._y=c*p*d+h*f*m,this._z=c*f*m+h*p*d,this._w=c*f*d-h*p*m;break;case"ZYX":this._x=h*f*d-c*p*m,this._y=c*p*d+h*f*m,this._z=c*f*m-h*p*d,this._w=c*f*d+h*p*m;break;case"YZX":this._x=h*f*d+c*p*m,this._y=c*p*d+h*f*m,this._z=c*f*m-h*p*d,this._w=c*f*d-h*p*m;break;case"XZY":this._x=h*f*d-c*p*m,this._y=c*p*d-h*f*m,this._z=c*f*m+h*p*d,this._w=c*f*d+h*p*m;break;default:rt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],f=t[6],d=t[10],h=i+o+d;if(h>0){let p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(f-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(f-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+f)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+f)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(vt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,f=t._w;return this._x=i*f+a*o+s*c-r*l,this._y=s*f+a*l+r*o-i*c,this._z=r*f+a*c+i*l-s*o,this._w=a*f-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),f=Math.sin(c);l=Math.sin(l*c)/f,t=Math.sin(t*c)/f,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(w0.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(w0.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),f=2*(o*t-r*s),d=2*(r*i-a*t);return this.x=t+l*c+a*d-o*f,this.y=i+l*f+o*c-r*d,this.z=s+l*d+r*f-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=vt(this.x,e.x,t.x),this.y=vt(this.y,e.y,t.y),this.z=vt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=vt(this.x,e,t),this.y=vt(this.y,e,t),this.z=vt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(vt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return th.copy(this).projectOnVector(e),this.sub(th)}reflect(e){return this.sub(th.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(vt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},th=new V,w0=new Ln,ut=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let f=this.elements;return f[0]=e,f[1]=s,f[2]=o,f[3]=t,f[4]=r,f[5]=l,f[6]=i,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],f=i[4],d=i[7],h=i[2],p=i[5],m=i[8],x=s[0],g=s[3],u=s[6],v=s[1],y=s[4],b=s[7],S=s[2],M=s[5],E=s[8];return r[0]=a*x+o*v+l*S,r[3]=a*g+o*y+l*M,r[6]=a*u+o*b+l*E,r[1]=c*x+f*v+d*S,r[4]=c*g+f*y+d*M,r[7]=c*u+f*b+d*E,r[2]=h*x+p*v+m*S,r[5]=h*g+p*y+m*M,r[8]=h*u+p*b+m*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8];return t*a*f-t*o*c-i*r*f+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],d=f*a-o*c,h=o*l-f*r,p=c*r-a*l,m=t*d+i*h+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return e[0]=d*x,e[1]=(s*c-f*i)*x,e[2]=(o*i-s*a)*x,e[3]=h*x,e[4]=(f*t-s*l)*x,e[5]=(s*r-o*t)*x,e[6]=p*x,e[7]=(i*l-c*t)*x,e[8]=(a*t-i*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(nh.makeScale(e,t)),this}rotate(e){return this.premultiply(nh.makeRotation(-e)),this}translate(e,t){return this.premultiply(nh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},nh=new ut,_0=new ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),M0=new ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Sv(){let n={enabled:!0,workingColorSpace:kr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Nt&&(s.r=As(s.r),s.g=As(s.g),s.b=As(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Nt&&(s.r=Ma(s.r),s.g=Ma(s.g),s.b=Ma(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ks?ko:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ta("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ta("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[kr]:{primaries:e,whitePoint:i,transfer:ko,toXYZ:_0,fromXYZ:M0,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:kn},outputColorSpaceConfig:{drawingBufferColorSpace:kn}},[kn]:{primaries:e,whitePoint:i,transfer:Nt,toXYZ:_0,fromXYZ:M0,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:kn}}}),n}var At=Sv();function As(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ma(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var la,Sc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{la===void 0&&(la=Sa("canvas")),la.width=e.width,la.height=e.height;let s=la.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=la}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Sa("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=As(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(As(t[i]/255)*255):t[i]=As(t[i]);return{data:t,width:e.width,height:e.height}}else return rt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ev=0,Ra=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ev++}),this.uuid=Vr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(ih(s[a].image)):r.push(ih(s[a]))}else r=ih(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function ih(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Sc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(rt("Texture: Unable to serialize Texture."),{})}var Tv=0,sh=new V,Dn=class n extends Ps{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=vi,s=vi,r=Kt,a=Si,o=Ti,l=Yn,c=n.DEFAULT_ANISOTROPY,f=ks){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tv++}),this.uuid=Vr(),this.name="",this.source=new Ra(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Re(0,0),this.repeat=new Re(1,1),this.center=new Re(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ut,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(sh).x}get height(){return this.source.getSize(sh).y}get depth(){return this.source.getSize(sh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){rt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){rt(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Is:e.x=e.x-Math.floor(e.x);break;case vi:e.x=e.x<0?0:1;break;case _c:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Is:e.y=e.y-Math.floor(e.y);break;case vi:e.y=e.y<0?0:1;break;case _c:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Dn.DEFAULT_IMAGE=null;Dn.DEFAULT_MAPPING=Zh;Dn.DEFAULT_ANISOTROPY=1;var Ht=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],f=l[4],d=l[8],h=l[1],p=l[5],m=l[9],x=l[2],g=l[6],u=l[10];if(Math.abs(f-h)<.01&&Math.abs(d-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(f+h)<.1&&Math.abs(d+x)<.1&&Math.abs(m+g)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,b=(p+1)/2,S=(u+1)/2,M=(f+h)/4,E=(d+x)/4,R=(m+g)/4;return y>b&&y>S?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=M/i,r=E/i):b>S?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=M/s,r=R/s):S<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),i=E/r,s=R/r),this.set(i,s,r,t),this}let v=Math.sqrt((g-m)*(g-m)+(d-x)*(d-x)+(h-f)*(h-f));return Math.abs(v)<.001&&(v=1),this.x=(g-m)/v,this.y=(d-x)/v,this.z=(h-f)/v,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=vt(this.x,e.x,t.x),this.y=vt(this.y,e.y,t.y),this.z=vt(this.z,e.z,t.z),this.w=vt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=vt(this.x,e,t),this.y=vt(this.y,e,t),this.z=vt(this.z,e,t),this.w=vt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(vt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ec=class extends Ps{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Ht(0,0,e,t),this.scissorTest=!1,this.viewport=new Ht(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Dn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ra(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ei=class extends Ec{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Do=class extends Dn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=vn,this.minFilter=vn,this.wrapR=vi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Tc=class extends Dn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=vn,this.minFilter=vn,this.wrapR=vi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Nn=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Oi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Oi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Oi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Oi):Oi.fromBufferAttribute(r,a),Oi.applyMatrix4(e.matrixWorld),this.expandByPoint(Oi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Xl.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Xl.copy(i.boundingBox)),Xl.applyMatrix4(e.matrixWorld),this.union(Xl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Oi),Oi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(yo),$l.subVectors(this.max,yo),ca.subVectors(e.a,yo),da.subVectors(e.b,yo),fa.subVectors(e.c,yo),qs.subVectors(da,ca),Xs.subVectors(fa,da),Tr.subVectors(ca,fa);let t=[0,-qs.z,qs.y,0,-Xs.z,Xs.y,0,-Tr.z,Tr.y,qs.z,0,-qs.x,Xs.z,0,-Xs.x,Tr.z,0,-Tr.x,-qs.y,qs.x,0,-Xs.y,Xs.x,0,-Tr.y,Tr.x,0];return!rh(t,ca,da,fa,$l)||(t=[1,0,0,0,1,0,0,0,1],!rh(t,ca,da,fa,$l))?!1:(jl.crossVectors(qs,Xs),t=[jl.x,jl.y,jl.z],rh(t,ca,da,fa,$l))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Oi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Oi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(_s[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_s[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_s[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_s[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_s[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_s[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_s[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_s[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_s),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},_s=[new V,new V,new V,new V,new V,new V,new V,new V],Oi=new V,Xl=new Nn,ca=new V,da=new V,fa=new V,qs=new V,Xs=new V,Tr=new V,yo=new V,$l=new V,jl=new V,Ar=new V;function rh(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Ar.fromArray(n,r);let o=s.x*Math.abs(Ar.x)+s.y*Math.abs(Ar.y)+s.z*Math.abs(Ar.z),l=e.dot(Ar),c=t.dot(Ar),f=i.dot(Ar);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}var Av=new Nn,bo=new V,ah=new V,bi=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Av.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;bo.subVectors(e,this.center);let t=bo.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(bo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ah.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(bo.copy(e.center).add(ah)),this.expandByPoint(bo.copy(e.center).sub(ah))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ms=new V,oh=new V,Yl=new V,$s=new V,lh=new V,Zl=new V,ch=new V,Ca=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ms)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ms.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ms.copy(this.origin).addScaledVector(this.direction,t),Ms.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){oh.copy(e).add(t).multiplyScalar(.5),Yl.copy(t).sub(e).normalize(),$s.copy(this.origin).sub(oh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Yl),o=$s.dot(this.direction),l=-$s.dot(Yl),c=$s.lengthSq(),f=Math.abs(1-a*a),d,h,p,m;if(f>0)if(d=a*l-o,h=a*o-l,m=r*f,d>=0)if(h>=-m)if(h<=m){let x=1/f;d*=x,h*=x,p=d*(d+a*h+2*o)+h*(a*d+h+2*l)+c}else h=r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*l)+c;else h<=-m?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+h*(h+2*l)+c):h<=m?(d=0,h=Math.min(Math.max(-r,-l),r),p=h*(h+2*l)+c):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+h*(h+2*l)+c);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(oh).addScaledVector(Yl,h),p}intersectSphere(e,t){Ms.subVectors(e.center,this.origin);let i=Ms.dot(this.direction),s=Ms.dot(Ms)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,f=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(i=(e.min.x-h.x)*c,s=(e.max.x-h.x)*c):(i=(e.max.x-h.x)*c,s=(e.min.x-h.x)*c),f>=0?(r=(e.min.y-h.y)*f,a=(e.max.y-h.y)*f):(r=(e.max.y-h.y)*f,a=(e.min.y-h.y)*f),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(o=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ms)!==null}intersectTriangle(e,t,i,s,r){lh.subVectors(t,e),Zl.subVectors(i,e),ch.crossVectors(lh,Zl);let a=this.direction.dot(ch),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;$s.subVectors(this.origin,e);let l=o*this.direction.dot(Zl.crossVectors($s,Zl));if(l<0)return null;let c=o*this.direction.dot(lh.cross($s));if(c<0||l+c>a)return null;let f=-o*$s.dot(ch);return f<0?null:this.at(f/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},bt=class n{constructor(e,t,i,s,r,a,o,l,c,f,d,h,p,m,x,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,f,d,h,p,m,x,g)}set(e,t,i,s,r,a,o,l,c,f,d,h,p,m,x,g){let u=this.elements;return u[0]=e,u[4]=t,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=f,u[10]=d,u[14]=h,u[3]=p,u[7]=m,u[11]=x,u[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/ha.setFromMatrixColumn(e,0).length(),r=1/ha.setFromMatrixColumn(e,1).length(),a=1/ha.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let h=a*f,p=a*d,m=o*f,x=o*d;t[0]=l*f,t[4]=-l*d,t[8]=c,t[1]=p+m*c,t[5]=h-x*c,t[9]=-o*l,t[2]=x-h*c,t[6]=m+p*c,t[10]=a*l}else if(e.order==="YXZ"){let h=l*f,p=l*d,m=c*f,x=c*d;t[0]=h+x*o,t[4]=m*o-p,t[8]=a*c,t[1]=a*d,t[5]=a*f,t[9]=-o,t[2]=p*o-m,t[6]=x+h*o,t[10]=a*l}else if(e.order==="ZXY"){let h=l*f,p=l*d,m=c*f,x=c*d;t[0]=h-x*o,t[4]=-a*d,t[8]=m+p*o,t[1]=p+m*o,t[5]=a*f,t[9]=x-h*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let h=a*f,p=a*d,m=o*f,x=o*d;t[0]=l*f,t[4]=m*c-p,t[8]=h*c+x,t[1]=l*d,t[5]=x*c+h,t[9]=p*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let h=a*l,p=a*c,m=o*l,x=o*c;t[0]=l*f,t[4]=x-h*d,t[8]=m*d+p,t[1]=d,t[5]=a*f,t[9]=-o*f,t[2]=-c*f,t[6]=p*d+m,t[10]=h-x*d}else if(e.order==="XZY"){let h=a*l,p=a*c,m=o*l,x=o*c;t[0]=l*f,t[4]=-d,t[8]=c*f,t[1]=h*d+x,t[5]=a*f,t[9]=p*d-m,t[2]=m*d-p,t[6]=o*f,t[10]=x*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Rv,e,Cv)}lookAt(e,t,i){let s=this.elements;return Kn.subVectors(e,t),Kn.lengthSq()===0&&(Kn.z=1),Kn.normalize(),js.crossVectors(i,Kn),js.lengthSq()===0&&(Math.abs(i.z)===1?Kn.x+=1e-4:Kn.z+=1e-4,Kn.normalize(),js.crossVectors(i,Kn)),js.normalize(),Jl.crossVectors(Kn,js),s[0]=js.x,s[4]=Jl.x,s[8]=Kn.x,s[1]=js.y,s[5]=Jl.y,s[9]=Kn.y,s[2]=js.z,s[6]=Jl.z,s[10]=Kn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],f=i[1],d=i[5],h=i[9],p=i[13],m=i[2],x=i[6],g=i[10],u=i[14],v=i[3],y=i[7],b=i[11],S=i[15],M=s[0],E=s[4],R=s[8],_=s[12],A=s[1],P=s[5],T=s[9],I=s[13],N=s[2],D=s[6],H=s[10],k=s[14],B=s[3],Q=s[7],W=s[11],ae=s[15];return r[0]=a*M+o*A+l*N+c*B,r[4]=a*E+o*P+l*D+c*Q,r[8]=a*R+o*T+l*H+c*W,r[12]=a*_+o*I+l*k+c*ae,r[1]=f*M+d*A+h*N+p*B,r[5]=f*E+d*P+h*D+p*Q,r[9]=f*R+d*T+h*H+p*W,r[13]=f*_+d*I+h*k+p*ae,r[2]=m*M+x*A+g*N+u*B,r[6]=m*E+x*P+g*D+u*Q,r[10]=m*R+x*T+g*H+u*W,r[14]=m*_+x*I+g*k+u*ae,r[3]=v*M+y*A+b*N+S*B,r[7]=v*E+y*P+b*D+S*Q,r[11]=v*R+y*T+b*H+S*W,r[15]=v*_+y*I+b*k+S*ae,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],f=e[2],d=e[6],h=e[10],p=e[14],m=e[3],x=e[7],g=e[11],u=e[15],v=l*p-c*h,y=o*p-c*d,b=o*h-l*d,S=a*p-c*f,M=a*h-l*f,E=a*d-o*f;return t*(x*v-g*y+u*b)-i*(m*v-g*S+u*M)+s*(m*y-x*S+u*E)-r*(m*b-x*M+g*E)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],d=e[9],h=e[10],p=e[11],m=e[12],x=e[13],g=e[14],u=e[15],v=d*g*c-x*h*c+x*l*p-o*g*p-d*l*u+o*h*u,y=m*h*c-f*g*c-m*l*p+a*g*p+f*l*u-a*h*u,b=f*x*c-m*d*c+m*o*p-a*x*p-f*o*u+a*d*u,S=m*d*l-f*x*l-m*o*h+a*x*h+f*o*g-a*d*g,M=t*v+i*y+s*b+r*S;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/M;return e[0]=v*E,e[1]=(x*h*r-d*g*r-x*s*p+i*g*p+d*s*u-i*h*u)*E,e[2]=(o*g*r-x*l*r+x*s*c-i*g*c-o*s*u+i*l*u)*E,e[3]=(d*l*r-o*h*r-d*s*c+i*h*c+o*s*p-i*l*p)*E,e[4]=y*E,e[5]=(f*g*r-m*h*r+m*s*p-t*g*p-f*s*u+t*h*u)*E,e[6]=(m*l*r-a*g*r-m*s*c+t*g*c+a*s*u-t*l*u)*E,e[7]=(a*h*r-f*l*r+f*s*c-t*h*c-a*s*p+t*l*p)*E,e[8]=b*E,e[9]=(m*d*r-f*x*r-m*i*p+t*x*p+f*i*u-t*d*u)*E,e[10]=(a*x*r-m*o*r+m*i*c-t*x*c-a*i*u+t*o*u)*E,e[11]=(f*o*r-a*d*r-f*i*c+t*d*c+a*i*p-t*o*p)*E,e[12]=S*E,e[13]=(f*x*s-m*d*s+m*i*h-t*x*h-f*i*g+t*d*g)*E,e[14]=(m*o*s-a*x*s-m*i*l+t*x*l+a*i*g-t*o*g)*E,e[15]=(a*d*s-f*o*s+f*i*l-t*d*l-a*i*h+t*o*h)*E,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,f=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,f*o+i,f*l-s*a,0,c*l-s*o,f*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,f=a+a,d=o+o,h=r*c,p=r*f,m=r*d,x=a*f,g=a*d,u=o*d,v=l*c,y=l*f,b=l*d,S=i.x,M=i.y,E=i.z;return s[0]=(1-(x+u))*S,s[1]=(p+b)*S,s[2]=(m-y)*S,s[3]=0,s[4]=(p-b)*M,s[5]=(1-(h+u))*M,s[6]=(g+v)*M,s[7]=0,s[8]=(m+y)*E,s[9]=(g-v)*E,s[10]=(1-(h+x))*E,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=ha.set(s[0],s[1],s[2]).length(),a=ha.set(s[4],s[5],s[6]).length(),o=ha.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),zi.copy(this);let c=1/r,f=1/a,d=1/o;return zi.elements[0]*=c,zi.elements[1]*=c,zi.elements[2]*=c,zi.elements[4]*=f,zi.elements[5]*=f,zi.elements[6]*=f,zi.elements[8]*=d,zi.elements[9]*=d,zi.elements[10]*=d,t.setFromRotationMatrix(zi),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=Hi,l=!1){let c=this.elements,f=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),p=(i+s)/(i-s),m,x;if(l)m=r/(a-r),x=a*r/(a-r);else if(o===Hi)m=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Lo)m=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Hi,l=!1){let c=this.elements,f=2/(t-e),d=2/(i-s),h=-(t+e)/(t-e),p=-(i+s)/(i-s),m,x;if(l)m=1/(a-r),x=a/(a-r);else if(o===Hi)m=-2/(a-r),x=-(a+r)/(a-r);else if(o===Lo)m=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ha=new V,zi=new bt,Rv=new V(0,0,0),Cv=new V(1,1,1),js=new V,Jl=new V,Kn=new V,S0=new bt,E0=new Ln,Fn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],f=s[9],d=s[2],h=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-vt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-vt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(vt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,p),this._y=0);break;default:rt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return S0.makeRotationFromQuaternion(e),this.setFromRotationMatrix(S0,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return E0.setFromEuler(this),this.setFromQuaternion(E0,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Fn.DEFAULT_ORDER="XYZ";var No=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Iv=0,T0=new V,pa=new Ln,Ss=new bt,Kl=new V,wo=new V,Pv=new V,kv=new Ln,A0=new V(1,0,0),R0=new V(0,1,0),C0=new V(0,0,1),I0={type:"added"},Lv={type:"removed"},ua={type:"childadded",child:null},dh={type:"childremoved",child:null},sn=class n extends Ps{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Iv++}),this.uuid=Vr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new V,t=new Fn,i=new Ln,s=new V(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new bt},normalMatrix:{value:new ut}}),this.matrix=new bt,this.matrixWorld=new bt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new No,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pa.setFromAxisAngle(e,t),this.quaternion.multiply(pa),this}rotateOnWorldAxis(e,t){return pa.setFromAxisAngle(e,t),this.quaternion.premultiply(pa),this}rotateX(e){return this.rotateOnAxis(A0,e)}rotateY(e){return this.rotateOnAxis(R0,e)}rotateZ(e){return this.rotateOnAxis(C0,e)}translateOnAxis(e,t){return T0.copy(e).applyQuaternion(this.quaternion),this.position.add(T0.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(A0,e)}translateY(e){return this.translateOnAxis(R0,e)}translateZ(e){return this.translateOnAxis(C0,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ss.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Kl.copy(e):Kl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),wo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ss.lookAt(wo,Kl,this.up):Ss.lookAt(Kl,wo,this.up),this.quaternion.setFromRotationMatrix(Ss),s&&(Ss.extractRotation(s.matrixWorld),pa.setFromRotationMatrix(Ss),this.quaternion.premultiply(pa.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(lt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(I0),ua.child=e,this.dispatchEvent(ua),ua.child=null):lt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Lv),dh.child=e,this.dispatchEvent(dh),dh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ss.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ss.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ss),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(I0),ua.child=e,this.dispatchEvent(ua),ua.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wo,e,Pv),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wo,kv,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),f=a(e.images),d=a(e.shapes),h=a(e.skeletons),p=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),f.length>0&&(i.images=f),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let l=[];for(let c in o){let f=o[c];delete f.metadata,l.push(f)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};sn.DEFAULT_UP=new V(0,1,0);sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Bi=new V,Es=new V,fh=new V,Ts=new V,ma=new V,ga=new V,P0=new V,hh=new V,ph=new V,uh=new V,mh=new Ht,gh=new Ht,xh=new Ht,Js=class n{constructor(e=new V,t=new V,i=new V){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Bi.subVectors(e,t),s.cross(Bi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Bi.subVectors(s,t),Es.subVectors(i,t),fh.subVectors(e,t);let a=Bi.dot(Bi),o=Bi.dot(Es),l=Bi.dot(fh),c=Es.dot(Es),f=Es.dot(fh),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let h=1/d,p=(c*l-o*f)*h,m=(a*f-o*l)*h;return r.set(1-p-m,m,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Ts)===null?!1:Ts.x>=0&&Ts.y>=0&&Ts.x+Ts.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Ts)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ts.x),l.addScaledVector(a,Ts.y),l.addScaledVector(o,Ts.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return mh.setScalar(0),gh.setScalar(0),xh.setScalar(0),mh.fromBufferAttribute(e,t),gh.fromBufferAttribute(e,i),xh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(mh,r.x),a.addScaledVector(gh,r.y),a.addScaledVector(xh,r.z),a}static isFrontFacing(e,t,i,s){return Bi.subVectors(i,t),Es.subVectors(e,t),Bi.cross(Es).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Bi.subVectors(this.c,this.b),Es.subVectors(this.a,this.b),Bi.cross(Es).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;ma.subVectors(s,i),ga.subVectors(r,i),hh.subVectors(e,i);let l=ma.dot(hh),c=ga.dot(hh);if(l<=0&&c<=0)return t.copy(i);ph.subVectors(e,s);let f=ma.dot(ph),d=ga.dot(ph);if(f>=0&&d<=f)return t.copy(s);let h=l*d-f*c;if(h<=0&&l>=0&&f<=0)return a=l/(l-f),t.copy(i).addScaledVector(ma,a);uh.subVectors(e,r);let p=ma.dot(uh),m=ga.dot(uh);if(m>=0&&p<=m)return t.copy(r);let x=p*c-l*m;if(x<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector(ga,o);let g=f*m-p*d;if(g<=0&&d-f>=0&&p-m>=0)return P0.subVectors(r,s),o=(d-f)/(d-f+(p-m)),t.copy(s).addScaledVector(P0,o);let u=1/(g+x+h);return a=x*u,o=h*u,t.copy(i).addScaledVector(ma,a).addScaledVector(ga,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Am={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ys={h:0,s:0,l:0},Ql={h:0,s:0,l:0};function vh(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ze=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=kn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,At.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=At.workingColorSpace){return this.r=e,this.g=t,this.b=i,At.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=At.workingColorSpace){if(e=op(e,1),t=vt(t,0,1),i=vt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=vh(a,r,e+1/3),this.g=vh(a,r,e),this.b=vh(a,r,e-1/3)}return At.colorSpaceToWorking(this,s),this}setStyle(e,t=kn){function i(r){r!==void 0&&parseFloat(r)<1&&rt("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:rt("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);rt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=kn){let i=Am[e.toLowerCase()];return i!==void 0?this.setHex(i,t):rt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=As(e.r),this.g=As(e.g),this.b=As(e.b),this}copyLinearToSRGB(e){return this.r=Ma(e.r),this.g=Ma(e.g),this.b=Ma(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=kn){return At.workingToColorSpace(Pn.copy(this),e),Math.round(vt(Pn.r*255,0,255))*65536+Math.round(vt(Pn.g*255,0,255))*256+Math.round(vt(Pn.b*255,0,255))}getHexString(e=kn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=At.workingColorSpace){At.workingToColorSpace(Pn.copy(this),t);let i=Pn.r,s=Pn.g,r=Pn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,f=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=f<=.5?d/(a+o):d/(2-a-o),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=f,e}getRGB(e,t=At.workingColorSpace){return At.workingToColorSpace(Pn.copy(this),t),e.r=Pn.r,e.g=Pn.g,e.b=Pn.b,e}getStyle(e=kn){At.workingToColorSpace(Pn.copy(this),e);let t=Pn.r,i=Pn.g,s=Pn.b;return e!==kn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ys),this.setHSL(Ys.h+e,Ys.s+t,Ys.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ys),e.getHSL(Ql);let i=Ro(Ys.h,Ql.h,t),s=Ro(Ys.s,Ql.s,t),r=Ro(Ys.l,Ql.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Pn=new Ze;Ze.NAMES=Am;var Dv=0,Vi=class extends Ps{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Dv++}),this.uuid=Vr(),this.name="",this.type="Material",this.blending=Cs,this.side=Rs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=bc,this.blendDst=wc,this.blendEquation=Ks,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=Pr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ih,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ir,this.stencilZFail=Ir,this.stencilZPass=Ir,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){rt(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){rt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Cs&&(i.blending=this.blending),this.side!==Rs&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==bc&&(i.blendSrc=this.blendSrc),this.blendDst!==wc&&(i.blendDst=this.blendDst),this.blendEquation!==Ks&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Pr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ih&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ir&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ir&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ir&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Un=class extends Vi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.combine=Gh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var nn=new V,ec=new Re,Nv=0,dn=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Nv++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Ph,this.updateRanges=[],this.gpuType=Ei,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ec.fromBufferAttribute(this,t),ec.applyMatrix3(e),this.setXY(t,ec.x,ec.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.applyMatrix3(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.applyMatrix4(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.applyNormalMatrix(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)nn.fromBufferAttribute(this,t),nn.transformDirection(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=_a(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=qn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=_a(t,this.array)),t}setX(e,t){return this.normalized&&(t=qn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=_a(t,this.array)),t}setY(e,t){return this.normalized&&(t=qn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=_a(t,this.array)),t}setZ(e,t){return this.normalized&&(t=qn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=_a(t,this.array)),t}setW(e,t){return this.normalized&&(t=qn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=qn(t,this.array),i=qn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=qn(t,this.array),i=qn(i,this.array),s=qn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=qn(t,this.array),i=qn(i,this.array),s=qn(s,this.array),r=qn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ph&&(e.usage=this.usage),e}};var Fo=class extends dn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Uo=class extends dn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Ge=class extends dn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Fv=0,xi=new bt,yh=new sn,xa=new V,Qn=new Nn,_o=new Nn,xn=new V,at=class n extends Ps{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Fv++}),this.uuid=Vr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(rp(e)?Uo:Fo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ut().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return xi.makeRotationFromQuaternion(e),this.applyMatrix4(xi),this}rotateX(e){return xi.makeRotationX(e),this.applyMatrix4(xi),this}rotateY(e){return xi.makeRotationY(e),this.applyMatrix4(xi),this}rotateZ(e){return xi.makeRotationZ(e),this.applyMatrix4(xi),this}translate(e,t,i){return xi.makeTranslation(e,t,i),this.applyMatrix4(xi),this}scale(e,t,i){return xi.makeScale(e,t,i),this.applyMatrix4(xi),this}lookAt(e){return yh.lookAt(e),yh.updateMatrix(),this.applyMatrix4(yh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xa).negate(),this.translate(xa.x,xa.y,xa.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ge(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&rt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Nn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){lt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Qn.setFromBufferAttribute(r),this.morphTargetsRelative?(xn.addVectors(this.boundingBox.min,Qn.min),this.boundingBox.expandByPoint(xn),xn.addVectors(this.boundingBox.max,Qn.max),this.boundingBox.expandByPoint(xn)):(this.boundingBox.expandByPoint(Qn.min),this.boundingBox.expandByPoint(Qn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&lt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new bi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){lt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(e){let i=this.boundingSphere.center;if(Qn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];_o.setFromBufferAttribute(o),this.morphTargetsRelative?(xn.addVectors(Qn.min,_o.min),Qn.expandByPoint(xn),xn.addVectors(Qn.max,_o.max),Qn.expandByPoint(xn)):(Qn.expandByPoint(_o.min),Qn.expandByPoint(_o.max))}Qn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)xn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(xn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)xn.fromBufferAttribute(o,c),l&&(xa.fromBufferAttribute(e,c),xn.add(xa)),s=Math.max(s,i.distanceToSquared(xn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&lt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){lt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new dn(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<i.count;R++)o[R]=new V,l[R]=new V;let c=new V,f=new V,d=new V,h=new Re,p=new Re,m=new Re,x=new V,g=new V;function u(R,_,A){c.fromBufferAttribute(i,R),f.fromBufferAttribute(i,_),d.fromBufferAttribute(i,A),h.fromBufferAttribute(r,R),p.fromBufferAttribute(r,_),m.fromBufferAttribute(r,A),f.sub(c),d.sub(c),p.sub(h),m.sub(h);let P=1/(p.x*m.y-m.x*p.y);isFinite(P)&&(x.copy(f).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(P),g.copy(d).multiplyScalar(p.x).addScaledVector(f,-m.x).multiplyScalar(P),o[R].add(x),o[_].add(x),o[A].add(x),l[R].add(g),l[_].add(g),l[A].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let R=0,_=v.length;R<_;++R){let A=v[R],P=A.start,T=A.count;for(let I=P,N=P+T;I<N;I+=3)u(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let y=new V,b=new V,S=new V,M=new V;function E(R){S.fromBufferAttribute(s,R),M.copy(S);let _=o[R];y.copy(_),y.sub(S.multiplyScalar(S.dot(_))).normalize(),b.crossVectors(M,_);let P=b.dot(l[R])<0?-1:1;a.setXYZW(R,y.x,y.y,y.z,P)}for(let R=0,_=v.length;R<_;++R){let A=v[R],P=A.start,T=A.count;for(let I=P,N=P+T;I<N;I+=3)E(e.getX(I+0)),E(e.getX(I+1)),E(e.getX(I+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new dn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);let s=new V,r=new V,a=new V,o=new V,l=new V,c=new V,f=new V,d=new V;if(e)for(let h=0,p=e.count;h<p;h+=3){let m=e.getX(h+0),x=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,g),f.subVectors(a,r),d.subVectors(s,r),f.cross(d),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,g),o.add(f),l.add(f),c.add(f),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,p=t.count;h<p;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),f.subVectors(a,r),d.subVectors(s,r),f.cross(d),i.setXYZ(h+0,f.x,f.y,f.z),i.setXYZ(h+1,f.x,f.y,f.z),i.setXYZ(h+2,f.x,f.y,f.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)xn.fromBufferAttribute(e,t),xn.normalize(),e.setXYZ(t,xn.x,xn.y,xn.z)}toNonIndexed(){function e(o,l){let c=o.array,f=o.itemSize,d=o.normalized,h=new c.constructor(l.length*f),p=0,m=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*f;for(let u=0;u<f;u++)h[m++]=c[p++]}return new dn(h,f,d)}if(this.index===null)return rt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let f=0,d=c.length;f<d;f++){let h=c[f],p=e(h,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let d=0,h=c.length;d<h;d++){let p=c[d];f.push(p.toJSON(e.data))}f.length>0&&(s[l]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let f=s[c];this.setAttribute(c,f.clone(t))}let r=e.morphAttributes;for(let c in r){let f=[],d=r[c];for(let h=0,p=d.length;h<p;h++)f.push(d[h].clone(t));this.morphAttributes[c]=f}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,f=a.length;c<f;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},k0=new bt,Rr=new Ca,tc=new bi,L0=new V,nc=new V,ic=new V,sc=new V,bh=new V,rc=new V,D0=new V,ac=new V,dt=class extends sn{constructor(e=new at,t=new Un){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){rc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let f=o[l],d=r[l];f!==0&&(bh.fromBufferAttribute(d,e),a?rc.addScaledVector(bh,f):rc.addScaledVector(bh.sub(t),f))}t.add(rc)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),tc.copy(i.boundingSphere),tc.applyMatrix4(r),Rr.copy(e.ray).recast(e.near),!(tc.containsPoint(Rr.origin)===!1&&(Rr.intersectSphere(tc,L0)===null||Rr.origin.distanceToSquared(L0)>(e.far-e.near)**2))&&(k0.copy(r).invert(),Rr.copy(e.ray).applyMatrix4(k0),!(i.boundingBox!==null&&Rr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Rr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,d=r.attributes.normal,h=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,x=h.length;m<x;m++){let g=h[m],u=a[g.materialIndex],v=Math.max(g.start,p.start),y=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let b=v,S=y;b<S;b+=3){let M=o.getX(b),E=o.getX(b+1),R=o.getX(b+2);s=oc(this,u,e,i,c,f,d,M,E,R),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=m,u=x;g<u;g+=3){let v=o.getX(g),y=o.getX(g+1),b=o.getX(g+2);s=oc(this,a,e,i,c,f,d,v,y,b),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,x=h.length;m<x;m++){let g=h[m],u=a[g.materialIndex],v=Math.max(g.start,p.start),y=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let b=v,S=y;b<S;b+=3){let M=b,E=b+1,R=b+2;s=oc(this,u,e,i,c,f,d,M,E,R),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let g=m,u=x;g<u;g+=3){let v=g,y=g+1,b=g+2;s=oc(this,a,e,i,c,f,d,v,y,b),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Uv(n,e,t,i,s,r,a,o){let l;if(e.side===wn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Rs,o),l===null)return null;ac.copy(o),ac.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ac);return c<t.near||c>t.far?null:{distance:c,point:ac.clone(),object:n}}function oc(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,nc),n.getVertexPosition(l,ic),n.getVertexPosition(c,sc);let f=Uv(n,e,t,i,nc,ic,sc,D0);if(f){let d=new V;Js.getBarycoord(D0,nc,ic,sc,d),s&&(f.uv=Js.getInterpolatedAttribute(s,o,l,c,d,new Re)),r&&(f.uv1=Js.getInterpolatedAttribute(r,o,l,c,d,new Re)),a&&(f.normal=Js.getInterpolatedAttribute(a,o,l,c,d,new V),f.normal.dot(i.direction)>0&&f.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new V,materialIndex:0};Js.getNormal(nc,ic,sc,h.normal),f.face=h,f.barycoord=d}return f}var wi=class n extends at{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],f=[],d=[],h=0,p=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Ge(c,3)),this.setAttribute("normal",new Ge(f,3)),this.setAttribute("uv",new Ge(d,2));function m(x,g,u,v,y,b,S,M,E,R,_){let A=b/E,P=S/R,T=b/2,I=S/2,N=M/2,D=E+1,H=R+1,k=0,B=0,Q=new V;for(let W=0;W<H;W++){let ae=W*P-I;for(let ie=0;ie<D;ie++){let re=ie*A-T;Q[x]=re*v,Q[g]=ae*y,Q[u]=N,c.push(Q.x,Q.y,Q.z),Q[x]=0,Q[g]=0,Q[u]=M>0?1:-1,f.push(Q.x,Q.y,Q.z),d.push(ie/E),d.push(1-W/R),k+=1}}for(let W=0;W<R;W++)for(let ae=0;ae<E;ae++){let ie=h+ae+D*W,re=h+ae+D*(W+1),De=h+(ae+1)+D*(W+1),Ue=h+(ae+1)+D*W;l.push(ie,re,Ue),l.push(re,De,Ue),B+=6}o.addGroup(p,B,_),p+=B,h+=k}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Gr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(rt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function zn(n){let e={};for(let t=0;t<n.length;t++){let i=Gr(n[t]);for(let s in i)e[s]=i[s]}return e}function Ov(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function lp(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:At.workingColorSpace}var Rm={clone:Gr,merge:zn},zv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Bv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ut=class extends Vi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zv,this.fragmentShader=Bv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gr(e.uniforms),this.uniformsGroups=Ov(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Oo=class extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new bt,this.projectionMatrix=new bt,this.projectionMatrixInverse=new bt,this.coordinateSystem=Hi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Zs=new V,N0=new Re,F0=new Re,$t=class extends Oo{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Aa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ao*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Aa*2*Math.atan(Math.tan(Ao*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Zs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Zs.x,Zs.y).multiplyScalar(-e/Zs.z),Zs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Zs.x,Zs.y).multiplyScalar(-e/Zs.z)}getViewSize(e,t){return this.getViewBounds(e,N0,F0),t.subVectors(F0,N0)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ao*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},va=-90,ya=1,Ac=class extends sn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new $t(va,ya,e,t);s.layers=this.layers,this.add(s);let r=new $t(va,ya,e,t);r.layers=this.layers,this.add(r);let a=new $t(va,ya,e,t);a.layers=this.layers,this.add(a);let o=new $t(va,ya,e,t);o.layers=this.layers,this.add(o);let l=new $t(va,ya,e,t);l.layers=this.layers,this.add(l);let c=new $t(va,ya,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Hi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Lo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,f]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,s),e.render(t,f),e.setRenderTarget(d,h,p),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},zo=class extends Dn{constructor(e=[],t=sr,i,s,r,a,o,l,c,f){super(e,t,i,s,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Bo=class extends ei{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new zo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new wi(5,5,5),r=new Ut({name:"CubemapFromEquirect",uniforms:Gr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:wn,blending:rs});r.uniforms.tEquirect.value=t;let a=new dt(s,r),o=t.minFilter;return t.minFilter===Si&&(t.minFilter=Kt),new Ac(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},yt=class extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Hv={type:"move"},Ia=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,i),u=this._getHandJoint(c,x);g!==null&&(u.matrix.fromArray(g.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=g.radius),u.visible=g!==null}let f=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=f.position.distanceTo(d.position),p=.02,m=.005;c.inputState.pinching&&h>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Hv)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new yt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var _i=class extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fn,this.environmentIntensity=1,this.environmentRotation=new Fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var ss=class extends Dn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=vn,f=vn,d,h){super(null,a,o,l,c,f,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ho=class extends dn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ba=new bt,U0=new bt,lc=[],O0=new Nn,Vv=new bt,Mo=new dt,So=new bi,Vo=class extends dt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ho(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Vv)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Nn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ba),O0.copy(e.boundingBox).applyMatrix4(ba),this.boundingBox.union(O0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new bi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ba),So.copy(e.boundingSphere).applyMatrix4(ba),this.boundingSphere.union(So)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Mo.geometry=this.geometry,Mo.material=this.material,Mo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),So.copy(this.boundingSphere),So.applyMatrix4(i),e.ray.intersectsSphere(So)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ba),U0.multiplyMatrices(i,ba),Mo.matrixWorld=U0,Mo.raycast(e,lc);for(let a=0,o=lc.length;a<o;a++){let l=lc[a];l.instanceId=r,l.object=this,t.push(l)}lc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ho(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ss(new Float32Array(s*this.count),s,this.count,ar,Ei));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},wh=new V,Gv=new V,Wv=new ut,ns=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=wh.subVectors(i,t).cross(Gv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(wh),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Wv.getNormalMatrix(e),s=this.coplanarPoint(wh).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Cr=new bi,qv=new Re(.5,.5),cc=new V,Pa=class{constructor(e=new ns,t=new ns,i=new ns,s=new ns,r=new ns,a=new ns){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Hi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],f=r[4],d=r[5],h=r[6],p=r[7],m=r[8],x=r[9],g=r[10],u=r[11],v=r[12],y=r[13],b=r[14],S=r[15];if(s[0].setComponents(c-a,p-f,u-m,S-v).normalize(),s[1].setComponents(c+a,p+f,u+m,S+v).normalize(),s[2].setComponents(c+o,p+d,u+x,S+y).normalize(),s[3].setComponents(c-o,p-d,u-x,S-y).normalize(),i)s[4].setComponents(l,h,g,b).normalize(),s[5].setComponents(c-l,p-h,u-g,S-b).normalize();else if(s[4].setComponents(c-l,p-h,u-g,S-b).normalize(),t===Hi)s[5].setComponents(c+l,p+h,u+g,S+b).normalize();else if(t===Lo)s[5].setComponents(l,h,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Cr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Cr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Cr)}intersectsSprite(e){Cr.center.set(0,0,0);let t=qv.distanceTo(e.center);return Cr.radius=.7071067811865476+t,Cr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Cr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(cc.x=s.normal.x>0?e.max.x:e.min.x,cc.y=s.normal.y>0?e.max.y:e.min.y,cc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(cc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Gi=class extends Vi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Rc=new V,Cc=new V,z0=new bt,Eo=new Ca,dc=new bi,_h=new V,B0=new V,Qs=class extends sn{constructor(e=new at,t=new Gi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Rc.fromBufferAttribute(t,s-1),Cc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Rc.distanceTo(Cc);e.setAttribute("lineDistance",new Ge(i,1))}else rt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),dc.copy(i.boundingSphere),dc.applyMatrix4(s),dc.radius+=r,e.ray.intersectsSphere(dc)===!1)return;z0.copy(s).invert(),Eo.copy(e.ray).applyMatrix4(z0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,f=i.index,h=i.attributes.position;if(f!==null){let p=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=c){let u=f.getX(x),v=f.getX(x+1),y=fc(this,e,Eo,l,u,v,x);y&&t.push(y)}if(this.isLineLoop){let x=f.getX(m-1),g=f.getX(p),u=fc(this,e,Eo,l,x,g,m-1);u&&t.push(u)}}else{let p=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=c){let u=fc(this,e,Eo,l,x,x+1,x);u&&t.push(u)}if(this.isLineLoop){let x=fc(this,e,Eo,l,m-1,p,m-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function fc(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Rc.fromBufferAttribute(o,s),Cc.fromBufferAttribute(o,r),t.distanceSqToSegment(Rc,Cc,_h,B0)>i)return;_h.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(_h);if(!(c<e.near||c>e.far))return{distance:c,point:B0.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var H0=new V,V0=new V,Go=class extends Qs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)H0.fromBufferAttribute(t,s),V0.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+H0.distanceTo(V0);e.setAttribute("lineDistance",new Ge(i,1))}else rt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ka=class extends Vi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},G0=new bt,kh=new Ca,hc=new bi,pc=new V,Lr=class extends sn{constructor(e=new at,t=new ka){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),hc.copy(i.boundingSphere),hc.applyMatrix4(s),hc.radius+=r,e.ray.intersectsSphere(hc)===!1)return;G0.copy(s).invert(),kh.copy(e.ray).applyMatrix4(G0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,d=i.attributes.position;if(c!==null){let h=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let m=h,x=p;m<x;m++){let g=c.getX(m);pc.fromBufferAttribute(d,g),W0(pc,g,l,s,e,t,this)}}else{let h=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let m=h,x=p;m<x;m++)pc.fromBufferAttribute(d,m),W0(pc,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function W0(n,e,t,i,s,r,a){let o=kh.distanceSqToPoint(n);if(o<t){let l=new V;kh.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Dr=class extends Dn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},er=class extends Dn{constructor(e,t,i=Zi,s,r,a,o=vn,l=vn,c,f=is,d=1){if(f!==is&&f!==rr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:d};super(h,s,r,a,o,l,f,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ra(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Ic=class extends er{constructor(e,t=Zi,i=sr,s,r,a=vn,o=vn,l,c=is){let f={width:e,height:e,depth:1},d=[f,f,f,f,f,f];super(e,e,t,i,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Wo=class extends Dn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var qo=class n extends at{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new V,f=new Re;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,h=3;d<=t;d++,h+=3){let p=i+d/t*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),f.x=(a[h]/e+1)/2,f.y=(a[h+1]/e+1)/2,l.push(f.x,f.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Ge(a,3)),this.setAttribute("normal",new Ge(o,3)),this.setAttribute("uv",new Ge(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Wi=class n extends at{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let f=[],d=[],h=[],p=[],m=0,x=[],g=i/2,u=0;v(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(f),this.setAttribute("position",new Ge(d,3)),this.setAttribute("normal",new Ge(h,3)),this.setAttribute("uv",new Ge(p,2));function v(){let b=new V,S=new V,M=0,E=(t-e)/i;for(let R=0;R<=r;R++){let _=[],A=R/r,P=A*(t-e)+e;for(let T=0;T<=s;T++){let I=T/s,N=I*l+o,D=Math.sin(N),H=Math.cos(N);S.x=P*D,S.y=-A*i+g,S.z=P*H,d.push(S.x,S.y,S.z),b.set(D,E,H).normalize(),h.push(b.x,b.y,b.z),p.push(I,1-A),_.push(m++)}x.push(_)}for(let R=0;R<s;R++)for(let _=0;_<r;_++){let A=x[_][R],P=x[_+1][R],T=x[_+1][R+1],I=x[_][R+1];(e>0||_!==0)&&(f.push(A,P,I),M+=3),(t>0||_!==r-1)&&(f.push(P,T,I),M+=3)}c.addGroup(u,M,0),u+=M}function y(b){let S=m,M=new Re,E=new V,R=0,_=b===!0?e:t,A=b===!0?1:-1;for(let T=1;T<=s;T++)d.push(0,g*A,0),h.push(0,A,0),p.push(.5,.5),m++;let P=m;for(let T=0;T<=s;T++){let N=T/s*l+o,D=Math.cos(N),H=Math.sin(N);E.x=_*H,E.y=g*A,E.z=_*D,d.push(E.x,E.y,E.z),h.push(0,A,0),M.x=D*.5+.5,M.y=H*.5*A+.5,p.push(M.x,M.y),m++}for(let T=0;T<s;T++){let I=S+T,N=P+T;b===!0?f.push(N,N+1,I):f.push(N+1,N,I),R+=3}c.addGroup(u,R,b===!0?1:2),u+=R}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Xo=class n extends Wi{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ti=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){rt("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let f=i[s],h=i[s+1]-f,p=(a-f)/h;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Re:new V);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new V,s=[],r=[],a=[],o=new V,l=new bt;for(let p=0;p<=e;p++){let m=p/e;s[p]=this.getTangentAt(m,new V)}r[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,f=Math.abs(s[0].x),d=Math.abs(s[0].y),h=Math.abs(s[0].z);f<=c&&(c=f,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),h<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(vt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(vt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],p*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},La=class extends ti{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Re){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let f=Math.cos(this.aRotation),d=Math.sin(this.aRotation),h=l-this.aX,p=c-this.aY;l=h*f-p*d+this.aX,c=h*d+p*f+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Pc=class extends La{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function cp(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,f,d){let h=(a-r)/c-(o-r)/(c+f)+(o-a)/f,p=(o-a)/f-(l-a)/(f+d)+(l-o)/d;h*=f,p*=f,s(a,o,h,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var uc=new V,Mh=new cp,Sh=new cp,Eh=new cp,kc=class extends ti{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new V){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,f;this.closed||o>0?c=s[(o-1)%r]:(uc.subVectors(s[0],s[1]).add(s[0]),c=uc);let d=s[o%r],h=s[(o+1)%r];if(this.closed||o+2<r?f=s[(o+2)%r]:(uc.subVectors(s[r-1],s[r-2]).add(s[r-1]),f=uc),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(d),p),x=Math.pow(d.distanceToSquared(h),p),g=Math.pow(h.distanceToSquared(f),p);x<1e-4&&(x=1),m<1e-4&&(m=x),g<1e-4&&(g=x),Mh.initNonuniformCatmullRom(c.x,d.x,h.x,f.x,m,x,g),Sh.initNonuniformCatmullRom(c.y,d.y,h.y,f.y,m,x,g),Eh.initNonuniformCatmullRom(c.z,d.z,h.z,f.z,m,x,g)}else this.curveType==="catmullrom"&&(Mh.initCatmullRom(c.x,d.x,h.x,f.x,this.tension),Sh.initCatmullRom(c.y,d.y,h.y,f.y,this.tension),Eh.initCatmullRom(c.z,d.z,h.z,f.z,this.tension));return i.set(Mh.calc(l),Sh.calc(l),Eh.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new V().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function q0(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function Xv(n,e){let t=1-n;return t*t*e}function $v(n,e){return 2*(1-n)*n*e}function jv(n,e){return n*n*e}function Co(n,e,t,i){return Xv(n,e)+$v(n,t)+jv(n,i)}function Yv(n,e){let t=1-n;return t*t*t*e}function Zv(n,e){let t=1-n;return 3*t*t*n*e}function Jv(n,e){return 3*(1-n)*n*n*e}function Kv(n,e){return n*n*n*e}function Io(n,e,t,i,s){return Yv(n,e)+Zv(n,t)+Jv(n,i)+Kv(n,s)}var $o=class extends ti{constructor(e=new Re,t=new Re,i=new Re,s=new Re){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Re){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Io(e,s.x,r.x,a.x,o.x),Io(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Lc=class extends ti{constructor(e=new V,t=new V,i=new V,s=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new V){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Io(e,s.x,r.x,a.x,o.x),Io(e,s.y,r.y,a.y,o.y),Io(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},jo=class extends ti{constructor(e=new Re,t=new Re){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Re){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Re){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Dc=class extends ti{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new V){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yo=class extends ti{constructor(e=new Re,t=new Re,i=new Re){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Re){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Co(e,s.x,r.x,a.x),Co(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Nc=class extends ti{constructor(e=new V,t=new V,i=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new V){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Co(e,s.x,r.x,a.x),Co(e,s.y,r.y,a.y),Co(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zo=class extends ti{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Re){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],f=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return i.set(q0(o,l.x,c.x,f.x,d.x),q0(o,l.y,c.y,f.y,d.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Re().fromArray(s))}return this}},Lh=Object.freeze({__proto__:null,ArcCurve:Pc,CatmullRomCurve3:kc,CubicBezierCurve:$o,CubicBezierCurve3:Lc,EllipseCurve:La,LineCurve:jo,LineCurve3:Dc,QuadraticBezierCurve:Yo,QuadraticBezierCurve3:Nc,SplineCurve:Zo}),Fc=class extends ti{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Lh[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let f=l[c];i&&i.equals(f)||(t.push(f),i=f)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new Lh[s.type]().fromJSON(s))}return this}},Nr=class extends Fc{constructor(e){super(),this.type="Path",this.currentPoint=new Re,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new jo(this.currentPoint.clone(),new Re(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Yo(this.currentPoint.clone(),new Re(e,t),new Re(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new $o(this.currentPoint.clone(),new Re(e,t),new Re(i,s),new Re(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Zo(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,f=this.currentPoint.y;return this.absellipse(e+c,t+f,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new La(e,t,i,s,r,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let f=c.getPoint(1);return this.currentPoint.copy(f),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},tr=class extends Nr{constructor(e){super(e),this.uuid=Vr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new Nr().fromJSON(s))}return this}};function Qv(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=Cm(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=s2(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let f=o,d=l;for(let h=t;h<s;h+=t){let p=n[h],m=n[h+1];p<o&&(o=p),m<l&&(l=m),p>f&&(f=p),m>d&&(d=m)}c=Math.max(f-o,d-l),c=c!==0?32767/c:0}return Jo(r,a,t,o,l,c,0),a}function Cm(n,e,t,i,s){let r;if(s===m2(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=X0(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=X0(a/i|0,n[a],n[a+1],r);return r&&Da(r,r.next)&&(Qo(r),r=r.next),r}function Fr(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Da(t,t.next)||Yt(t.prev,t,t.next)===0)){if(Qo(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Jo(n,e,t,i,s,r,a){if(!n)return;!a&&r&&c2(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?t2(n,i,s,r):e2(n)){e.push(l.i,n.i,c.i),Qo(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=n2(Fr(n),e),Jo(n,e,t,i,s,r,2)):a===2&&i2(n,e,t,i,s,r):Jo(Fr(n),e,t,i,s,r,1);break}}}function e2(n){let e=n.prev,t=n,i=n.next;if(Yt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,f=Math.min(s,r,a),d=Math.min(o,l,c),h=Math.max(s,r,a),p=Math.max(o,l,c),m=i.next;for(;m!==e;){if(m.x>=f&&m.x<=h&&m.y>=d&&m.y<=p&&To(s,o,r,l,a,c,m.x,m.y)&&Yt(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function t2(n,e,t,i){let s=n.prev,r=n,a=n.next;if(Yt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,f=s.y,d=r.y,h=a.y,p=Math.min(o,l,c),m=Math.min(f,d,h),x=Math.max(o,l,c),g=Math.max(f,d,h),u=Dh(p,m,e,t,i),v=Dh(x,g,e,t,i),y=n.prevZ,b=n.nextZ;for(;y&&y.z>=u&&b&&b.z<=v;){if(y.x>=p&&y.x<=x&&y.y>=m&&y.y<=g&&y!==s&&y!==a&&To(o,f,l,d,c,h,y.x,y.y)&&Yt(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=x&&b.y>=m&&b.y<=g&&b!==s&&b!==a&&To(o,f,l,d,c,h,b.x,b.y)&&Yt(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=u;){if(y.x>=p&&y.x<=x&&y.y>=m&&y.y<=g&&y!==s&&y!==a&&To(o,f,l,d,c,h,y.x,y.y)&&Yt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=x&&b.y>=m&&b.y<=g&&b!==s&&b!==a&&To(o,f,l,d,c,h,b.x,b.y)&&Yt(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function n2(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Da(i,s)&&Pm(i,t,t.next,s)&&Ko(i,s)&&Ko(s,i)&&(e.push(i.i,t.i,s.i),Qo(t),Qo(t.next),t=n=s),t=t.next}while(t!==n);return Fr(t)}function i2(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&h2(a,o)){let l=km(a,o);a=Fr(a,a.next),l=Fr(l,l.next),Jo(a,e,t,i,s,r,0),Jo(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function s2(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=Cm(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(f2(c))}s.sort(r2);for(let r=0;r<s.length;r++)t=a2(s[r],t);return t}function r2(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function a2(n,e){let t=o2(n,e);if(!t)return e;let i=km(t,n);return Fr(i,i.next),Fr(t,t.next)}function o2(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(Da(n,t))return t;do{if(Da(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let d=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=i&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,f=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Im(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let d=Math.abs(s-t.y)/(i-t.x);Ko(t,n)&&(d<f||d===f&&(t.x>a.x||t.x===a.x&&l2(a,t)))&&(a=t,f=d)}t=t.next}while(t!==o);return a}function l2(n,e){return Yt(n.prev,n,e.prev)<0&&Yt(e.next,n,n.next)<0}function c2(n,e,t,i){let s=n;do s.z===0&&(s.z=Dh(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,d2(s)}function d2(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Dh(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function f2(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Im(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function To(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&Im(n,e,t,i,s,r,a,o)}function h2(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!p2(n,e)&&(Ko(n,e)&&Ko(e,n)&&u2(n,e)&&(Yt(n.prev,n,e.prev)||Yt(n,e.prev,e))||Da(n,e)&&Yt(n.prev,n,n.next)>0&&Yt(e.prev,e,e.next)>0)}function Yt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Da(n,e){return n.x===e.x&&n.y===e.y}function Pm(n,e,t,i){let s=gc(Yt(n,e,t)),r=gc(Yt(n,e,i)),a=gc(Yt(t,i,n)),o=gc(Yt(t,i,e));return!!(s!==r&&a!==o||s===0&&mc(n,t,e)||r===0&&mc(n,i,e)||a===0&&mc(t,n,i)||o===0&&mc(t,e,i))}function mc(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function gc(n){return n>0?1:n<0?-1:0}function p2(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Pm(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Ko(n,e){return Yt(n.prev,n,n.next)<0?Yt(n,e,n.next)>=0&&Yt(n,n.prev,e)>=0:Yt(n,e,n.prev)<0||Yt(n,n.next,e)<0}function u2(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function km(n,e){let t=Nh(n.i,n.x,n.y),i=Nh(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function X0(n,e,t,i){let s=Nh(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Qo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Nh(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function m2(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Fh=class{static triangulate(e,t,i=2){return Qv(e,t,i)}},yi=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];$0(e),j0(i,e);let a=e.length;t.forEach($0);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,j0(i,t[l]);let o=Fh.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function $0(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function j0(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var el=class n extends at{constructor(e=new tr([new Re(.5,.5),new Re(-.5,.5),new Re(-.5,-.5),new Re(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new Ge(s,3)),this.setAttribute("uv",new Ge(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,f=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,h=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:p-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,u=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:g2,y,b=!1,S,M,E,R;if(u){y=u.getSpacedPoints(f),b=!0,h=!1;let q=u.isCatmullRomCurve3?u.closed:!1;S=u.computeFrenetFrames(f,q),M=new V,E=new V,R=new V}h||(g=0,p=0,m=0,x=0);let _=o.extractPoints(c),A=_.shape,P=_.holes;if(!yi.isClockWise(A)){A=A.reverse();for(let q=0,Z=P.length;q<Z;q++){let le=P[q];yi.isClockWise(le)&&(P[q]=le.reverse())}}function I(q){let le=10000000000000001e-36,pe=q[0];for(let z=1;z<=q.length;z++){let ke=z%q.length,ve=q[ke],Ee=ve.x-pe.x,$=ve.y-pe.y,L=Ee*Ee+$*$,C=Math.max(Math.abs(ve.x),Math.abs(ve.y),Math.abs(pe.x),Math.abs(pe.y)),G=le*C*C;if(L<=G){q.splice(ke,1),z--;continue}pe=ve}}I(A),P.forEach(I);let N=P.length,D=A;for(let q=0;q<N;q++){let Z=P[q];A=A.concat(Z)}function H(q,Z,le){return Z||lt("ExtrudeGeometry: vec does not exist"),q.clone().addScaledVector(Z,le)}let k=A.length;function B(q,Z,le){let pe,z,ke,ve=q.x-Z.x,Ee=q.y-Z.y,$=le.x-q.x,L=le.y-q.y,C=ve*ve+Ee*Ee,G=ve*L-Ee*$;if(Math.abs(G)>Number.EPSILON){let se=Math.sqrt(C),xe=Math.sqrt($*$+L*L),oe=Z.x-Ee/se,Oe=Z.y+ve/se,Te=le.x-L/xe,ze=le.y+$/xe,$e=((Te-oe)*L-(ze-Oe)*$)/(ve*L-Ee*$);pe=oe+ve*$e-q.x,z=Oe+Ee*$e-q.y;let Me=pe*pe+z*z;if(Me<=2)return new Re(pe,z);ke=Math.sqrt(Me/2)}else{let se=!1;ve>Number.EPSILON?$>Number.EPSILON&&(se=!0):ve<-Number.EPSILON?$<-Number.EPSILON&&(se=!0):Math.sign(Ee)===Math.sign(L)&&(se=!0),se?(pe=-Ee,z=ve,ke=Math.sqrt(C)):(pe=ve,z=Ee,ke=Math.sqrt(C/2))}return new Re(pe/ke,z/ke)}let Q=[];for(let q=0,Z=D.length,le=Z-1,pe=q+1;q<Z;q++,le++,pe++)le===Z&&(le=0),pe===Z&&(pe=0),Q[q]=B(D[q],D[le],D[pe]);let W=[],ae,ie=Q.concat();for(let q=0,Z=N;q<Z;q++){let le=P[q];ae=[];for(let pe=0,z=le.length,ke=z-1,ve=pe+1;pe<z;pe++,ke++,ve++)ke===z&&(ke=0),ve===z&&(ve=0),ae[pe]=B(le[pe],le[ke],le[ve]);W.push(ae),ie=ie.concat(ae)}let re;if(g===0)re=yi.triangulateShape(D,P);else{let q=[],Z=[];for(let le=0;le<g;le++){let pe=le/g,z=p*Math.cos(pe*Math.PI/2),ke=m*Math.sin(pe*Math.PI/2)+x;for(let ve=0,Ee=D.length;ve<Ee;ve++){let $=H(D[ve],Q[ve],ke);j($.x,$.y,-z),pe===0&&q.push($)}for(let ve=0,Ee=N;ve<Ee;ve++){let $=P[ve];ae=W[ve];let L=[];for(let C=0,G=$.length;C<G;C++){let se=H($[C],ae[C],ke);j(se.x,se.y,-z),pe===0&&L.push(se)}pe===0&&Z.push(L)}}re=yi.triangulateShape(q,Z)}let De=re.length,Ue=m+x;for(let q=0;q<k;q++){let Z=h?H(A[q],ie[q],Ue):A[q];b?(E.copy(S.normals[0]).multiplyScalar(Z.x),M.copy(S.binormals[0]).multiplyScalar(Z.y),R.copy(y[0]).add(E).add(M),j(R.x,R.y,R.z)):j(Z.x,Z.y,0)}for(let q=1;q<=f;q++)for(let Z=0;Z<k;Z++){let le=h?H(A[Z],ie[Z],Ue):A[Z];b?(E.copy(S.normals[q]).multiplyScalar(le.x),M.copy(S.binormals[q]).multiplyScalar(le.y),R.copy(y[q]).add(E).add(M),j(R.x,R.y,R.z)):j(le.x,le.y,d/f*q)}for(let q=g-1;q>=0;q--){let Z=q/g,le=p*Math.cos(Z*Math.PI/2),pe=m*Math.sin(Z*Math.PI/2)+x;for(let z=0,ke=D.length;z<ke;z++){let ve=H(D[z],Q[z],pe);j(ve.x,ve.y,d+le)}for(let z=0,ke=P.length;z<ke;z++){let ve=P[z];ae=W[z];for(let Ee=0,$=ve.length;Ee<$;Ee++){let L=H(ve[Ee],ae[Ee],pe);b?j(L.x,L.y+y[f-1].y,y[f-1].x+le):j(L.x,L.y,d+le)}}}K(),fe();function K(){let q=s.length/3;if(h){let Z=0,le=k*Z;for(let pe=0;pe<De;pe++){let z=re[pe];te(z[2]+le,z[1]+le,z[0]+le)}Z=f+g*2,le=k*Z;for(let pe=0;pe<De;pe++){let z=re[pe];te(z[0]+le,z[1]+le,z[2]+le)}}else{for(let Z=0;Z<De;Z++){let le=re[Z];te(le[2],le[1],le[0])}for(let Z=0;Z<De;Z++){let le=re[Z];te(le[0]+k*f,le[1]+k*f,le[2]+k*f)}}i.addGroup(q,s.length/3-q,0)}function fe(){let q=s.length/3,Z=0;X(D,Z),Z+=D.length;for(let le=0,pe=P.length;le<pe;le++){let z=P[le];X(z,Z),Z+=z.length}i.addGroup(q,s.length/3-q,1)}function X(q,Z){let le=q.length;for(;--le>=0;){let pe=le,z=le-1;z<0&&(z=q.length-1);for(let ke=0,ve=f+g*2;ke<ve;ke++){let Ee=k*ke,$=k*(ke+1),L=Z+pe+Ee,C=Z+z+Ee,G=Z+z+$,se=Z+pe+$;he(L,C,G,se)}}}function j(q,Z,le){l.push(q),l.push(Z),l.push(le)}function te(q,Z,le){J(q),J(Z),J(le);let pe=s.length/3,z=v.generateTopUV(i,s,pe-3,pe-2,pe-1);de(z[0]),de(z[1]),de(z[2])}function he(q,Z,le,pe){J(q),J(Z),J(pe),J(Z),J(le),J(pe);let z=s.length/3,ke=v.generateSideWallUV(i,s,z-6,z-3,z-2,z-1);de(ke[0]),de(ke[1]),de(ke[3]),de(ke[1]),de(ke[2]),de(ke[3])}function J(q){s.push(l[q*3+0]),s.push(l[q*3+1]),s.push(l[q*3+2])}function de(q){r.push(q.x),r.push(q.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return x2(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Lh[s.type]().fromJSON(s)),new n(i,e.options)}},g2={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],f=e[s*3+1];return[new Re(r,a),new Re(o,l),new Re(c,f)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],f=e[i*3+1],d=e[i*3+2],h=e[s*3],p=e[s*3+1],m=e[s*3+2],x=e[r*3],g=e[r*3+1],u=e[r*3+2];return Math.abs(o-f)<Math.abs(a-c)?[new Re(a,1-l),new Re(c,1-d),new Re(h,1-m),new Re(x,1-u)]:[new Re(o,1-l),new Re(f,1-d),new Re(p,1-m),new Re(g,1-u)]}};function x2(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var tl=class n extends at{constructor(e=[new Re(0,-.5),new Re(.5,0),new Re(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=vt(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],f=1/t,d=new V,h=new Re,p=new V,m=new V,x=new V,g=0,u=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:g=e[v+1].x-e[v].x,u=e[v+1].y-e[v].y,p.x=u*1,p.y=-g,p.z=u*0,x.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(x.x,x.y,x.z);break;default:g=e[v+1].x-e[v].x,u=e[v+1].y-e[v].y,p.x=u*1,p.y=-g,p.z=u*0,m.copy(p),p.x+=x.x,p.y+=x.y,p.z+=x.z,p.normalize(),l.push(p.x,p.y,p.z),x.copy(m)}for(let v=0;v<=t;v++){let y=i+v*f*s,b=Math.sin(y),S=Math.cos(y);for(let M=0;M<=e.length-1;M++){d.x=e[M].x*b,d.y=e[M].y,d.z=e[M].x*S,a.push(d.x,d.y,d.z),h.x=v/t,h.y=M/(e.length-1),o.push(h.x,h.y);let E=l[3*M+0]*b,R=l[3*M+1],_=l[3*M+0]*S;c.push(E,R,_)}}for(let v=0;v<t;v++)for(let y=0;y<e.length-1;y++){let b=y+v*e.length,S=b,M=b+e.length,E=b+e.length+1,R=b+1;r.push(S,M,R),r.push(E,R,M)}this.setIndex(r),this.setAttribute("position",new Ge(a,3)),this.setAttribute("uv",new Ge(o,2)),this.setAttribute("normal",new Ge(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}};var qi=class n extends at{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,f=l+1,d=e/o,h=t/l,p=[],m=[],x=[],g=[];for(let u=0;u<f;u++){let v=u*h-a;for(let y=0;y<c;y++){let b=y*d-r;m.push(b,-v,0),x.push(0,0,1),g.push(y/o),g.push(1-u/l)}}for(let u=0;u<l;u++)for(let v=0;v<o;v++){let y=v+c*u,b=v+c*(u+1),S=v+1+c*(u+1),M=v+1+c*u;p.push(y,b,M),p.push(b,S,M)}this.setIndex(p),this.setAttribute("position",new Ge(m,3)),this.setAttribute("normal",new Ge(x,3)),this.setAttribute("uv",new Ge(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Xi=class n extends at{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],f=[],d=e,h=(t-e)/s,p=new V,m=new Re;for(let x=0;x<=s;x++){for(let g=0;g<=i;g++){let u=r+g/i*a;p.x=d*Math.cos(u),p.y=d*Math.sin(u),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,f.push(m.x,m.y)}d+=h}for(let x=0;x<s;x++){let g=x*(i+1);for(let u=0;u<i;u++){let v=u+g,y=v,b=v+i+1,S=v+i+2,M=v+1;o.push(y,b,M),o.push(b,S,M)}}this.setIndex(o),this.setAttribute("position",new Ge(l,3)),this.setAttribute("normal",new Ge(c,3)),this.setAttribute("uv",new Ge(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},nl=class n extends at{constructor(e=new tr([new Re(0,.5),new Re(-.5,-.5),new Re(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let f=0;f<e.length;f++)c(e[f]),this.addGroup(o,l,f),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Ge(s,3)),this.setAttribute("normal",new Ge(r,3)),this.setAttribute("uv",new Ge(a,2));function c(f){let d=s.length/3,h=f.extractPoints(t),p=h.shape,m=h.holes;yi.isClockWise(p)===!1&&(p=p.reverse());for(let g=0,u=m.length;g<u;g++){let v=m[g];yi.isClockWise(v)===!0&&(m[g]=v.reverse())}let x=yi.triangulateShape(p,m);for(let g=0,u=m.length;g<u;g++){let v=m[g];p=p.concat(v)}for(let g=0,u=p.length;g<u;g++){let v=p[g];s.push(v.x,v.y,0),r.push(0,0,1),a.push(v.x,v.y)}for(let g=0,u=x.length;g<u;g++){let v=x[g],y=v[0]+d,b=v[1]+d,S=v[2]+d;i.push(y,b,S),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return v2(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];i.push(a)}return new n(i,e.curveSegments)}};function v2(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}var ni=class n extends at{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,f=[],d=new V,h=new V,p=[],m=[],x=[],g=[];for(let u=0;u<=i;u++){let v=[],y=u/i,b=0;u===0&&a===0?b=.5/t:u===i&&l===Math.PI&&(b=-.5/t);for(let S=0;S<=t;S++){let M=S/t;d.x=-e*Math.cos(s+M*r)*Math.sin(a+y*o),d.y=e*Math.cos(a+y*o),d.z=e*Math.sin(s+M*r)*Math.sin(a+y*o),m.push(d.x,d.y,d.z),h.copy(d).normalize(),x.push(h.x,h.y,h.z),g.push(M+b,1-y),v.push(c++)}f.push(v)}for(let u=0;u<i;u++)for(let v=0;v<t;v++){let y=f[u][v+1],b=f[u][v],S=f[u+1][v],M=f[u+1][v+1];(u!==0||a>0)&&p.push(y,b,M),(u!==i-1||l<Math.PI)&&p.push(b,S,M)}this.setIndex(p),this.setAttribute("position",new Ge(m,3)),this.setAttribute("normal",new Ge(x,3)),this.setAttribute("uv",new Ge(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ii=class n extends at{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],f=new V,d=new V,h=new V;for(let p=0;p<=i;p++)for(let m=0;m<=s;m++){let x=m/s*r,g=p/i*Math.PI*2;d.x=(e+t*Math.cos(g))*Math.cos(x),d.y=(e+t*Math.cos(g))*Math.sin(x),d.z=t*Math.sin(g),o.push(d.x,d.y,d.z),f.x=e*Math.cos(x),f.y=e*Math.sin(x),h.subVectors(d,f).normalize(),l.push(h.x,h.y,h.z),c.push(m/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=s;m++){let x=(s+1)*p+m-1,g=(s+1)*(p-1)+m-1,u=(s+1)*(p-1)+m,v=(s+1)*p+m;a.push(x,g,v),a.push(g,u,v)}this.setIndex(a),this.setAttribute("position",new Ge(o,3)),this.setAttribute("normal",new Ge(l,3)),this.setAttribute("uv",new Ge(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var il=class extends Vi{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Ze(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}},Uc=class extends Ut{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},rn=class extends Vi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ip,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Oc=class extends Vi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=xm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},zc=class extends Vi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var sl=class extends Gi{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function xc(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var Ur=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Bc=class extends Ur{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ah,endingEnd:Ah}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Rh:r=e,o=2*t-i;break;case Ch:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Rh:a=e,l=2*i-t;break;case Ch:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,f=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,f=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,p=this._weightNext,m=(i-t)/(s-t),x=m*m,g=x*m,u=-h*g+2*h*x-h*m,v=(1+h)*g+(-1.5-2*h)*x+(-.5+h)*m+1,y=(-1-p)*g+(1.5+p)*x+.5*m,b=p*g-p*x;for(let S=0;S!==o;++S)r[S]=u*a[f+S]+v*a[c+S]+y*a[l+S]+b*a[d+S];return r}},Hc=class extends Ur{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,f=(i-t)/(s-t),d=1-f;for(let h=0;h!==o;++h)r[h]=a[c+h]*d+a[l+h]*f;return r}},Vc=class extends Ur{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},si=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=xc(t,this.TimeBufferType),this.values=xc(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:xc(e.times,Array),values:xc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Vc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Hc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Bc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Po:t=this.InterpolantFactoryMethodDiscrete;break;case Mc:t=this.InterpolantFactoryMethodLinear;break;case vc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return rt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Po;case this.InterpolantFactoryMethodLinear:return Mc;case this.InterpolantFactoryMethodSmooth:return vc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(lt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(lt("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){lt("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){lt("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&ov(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){lt("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===vc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],f=e[o+1];if(c!==f&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*i,h=d-i,p=d+i;for(let m=0;m!==i;++m){let x=t[d+m];if(x!==t[h+m]||x!==t[p+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*i,h=a*i;for(let p=0;p!==i;++p)t[h+p]=t[d+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};si.prototype.ValueTypeName="";si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=Mc;var nr=class extends si{constructor(e,t,i){super(e,t,i)}};nr.prototype.ValueTypeName="bool";nr.prototype.ValueBufferType=Array;nr.prototype.DefaultInterpolation=Po;nr.prototype.InterpolantFactoryMethodLinear=void 0;nr.prototype.InterpolantFactoryMethodSmooth=void 0;var Gc=class extends si{constructor(e,t,i,s){super(e,t,i,s)}};Gc.prototype.ValueTypeName="color";var Wc=class extends si{constructor(e,t,i,s){super(e,t,i,s)}};Wc.prototype.ValueTypeName="number";var qc=class extends Ur{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let f=c+o;c!==f;c+=4)Ln.slerpFlat(r,0,a,c-o,a,c,l);return r}},rl=class extends si{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new qc(this.times,this.values,this.getValueSize(),e)}};rl.prototype.ValueTypeName="quaternion";rl.prototype.InterpolantFactoryMethodSmooth=void 0;var ir=class extends si{constructor(e,t,i){super(e,t,i)}};ir.prototype.ValueTypeName="string";ir.prototype.ValueBufferType=Array;ir.prototype.DefaultInterpolation=Po;ir.prototype.InterpolantFactoryMethodLinear=void 0;ir.prototype.InterpolantFactoryMethodSmooth=void 0;var Xc=class extends si{constructor(e,t,i,s){super(e,t,i,s)}};Xc.prototype.ValueTypeName="vector";var yc={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},$c=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,d){return c.push(f,d),this},this.removeHandler=function(f){let d=c.indexOf(f);return d!==-1&&c.splice(d,2),this},this.getHandler=function(f){for(let d=0,h=c.length;d<h;d+=2){let p=c[d],m=c[d+1];if(p.global&&(p.lastIndex=0),p.test(f))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Lm=new $c,Na=class{constructor(e){this.manager=e!==void 0?e:Lm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Na.DEFAULT_MATERIAL_NAME="__DEFAULT";var wa=new WeakMap,jc=class extends Na{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=yc.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let d=wa.get(a);d===void 0&&(d=[],wa.set(a,d)),d.push({onLoad:t,onError:s})}return a}let o=Sa("img");function l(){f(),t&&t(this);let d=wa.get(this)||[];for(let h=0;h<d.length;h++){let p=d[h];p.onLoad&&p.onLoad(this)}wa.delete(this),r.manager.itemEnd(e)}function c(d){f(),s&&s(d),yc.remove(`image:${e}`);let h=wa.get(this)||[];for(let p=0;p<h.length;p++){let m=h[p];m.onError&&m.onError(d)}wa.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function f(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),yc.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var al=class extends Na{constructor(e){super(e)}load(e,t,i,s){let r=new Dn,a=new jc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},Or=class extends sn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},$i=class extends Or{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Th=new bt,Y0=new V,Z0=new V,Yc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Re(512,512),this.mapType=Yn,this.map=null,this.mapPass=null,this.matrix=new bt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Pa,this._frameExtents=new Re(1,1),this._viewportCount=1,this._viewports=[new Ht(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Y0.setFromMatrixPosition(e.matrixWorld),t.position.copy(Y0),Z0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Z0),t.updateMatrixWorld(),Th.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Th,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Th)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Uh=class extends Yc{constructor(){super(new $t(90,1,.5,500)),this.isPointLightShadow=!0}},ol=class extends Or{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Uh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Fa=class extends Oo{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Oh=class extends Yc{constructor(){super(new Fa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},On=class extends Or{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.shadow=new Oh}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},ll=class extends Or{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Zc=class extends $t{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var dp="\\[\\]\\.:\\/",y2=new RegExp("["+dp+"]","g"),fp="[^"+dp+"]",b2="[^"+dp.replace("\\.","")+"]",w2=/((?:WC+[\/:])*)/.source.replace("WC",fp),_2=/(WCOD+)?/.source.replace("WCOD",b2),M2=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fp),S2=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fp),E2=new RegExp("^"+w2+_2+M2+S2+"$"),T2=["material","materials","bones","map"],zh=class{constructor(e,t,i){let s=i||Gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Gt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(y2,"")}static parseTrackName(e){let t=E2.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);T2.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){rt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){lt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){lt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){lt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===c){c=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){lt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){lt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){lt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){lt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;lt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){lt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){lt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Gt.Composite=zh;Gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Gt.prototype.GetterByBindingType=[Gt.prototype._getValue_direct,Gt.prototype._getValue_array,Gt.prototype._getValue_arrayElement,Gt.prototype._getValue_toArray];Gt.prototype.SetterByBindingTypeAndVersioning=[[Gt.prototype._setValue_direct,Gt.prototype._setValue_direct_setNeedsUpdate,Gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_array,Gt.prototype._setValue_array_setNeedsUpdate,Gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_arrayElement,Gt.prototype._setValue_arrayElement_setNeedsUpdate,Gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_fromArray,Gt.prototype._setValue_fromArray_setNeedsUpdate,Gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var BS=new Float32Array(1);function hp(n,e,t,i){let s=A2(i);switch(t){case tp:return n*e;case ar:return n*e/s.components*s.byteLength;case pd:return n*e/s.components*s.byteLength;case Hr:return n*e*2/s.components*s.byteLength;case ud:return n*e*2/s.components*s.byteLength;case np:return n*e*3/s.components*s.byteLength;case Ti:return n*e*4/s.components*s.byteLength;case md:return n*e*4/s.components*s.byteLength;case fl:case hl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case pl:case ul:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case xd:case yd:return Math.max(n,16)*Math.max(e,8)/4;case gd:case vd:return Math.max(n,8)*Math.max(e,8)/2;case bd:case wd:case Md:case Sd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case _d:case Ed:case Td:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ad:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Rd:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Cd:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Id:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Pd:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case kd:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ld:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Dd:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Nd:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Fd:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ud:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Od:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case zd:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Bd:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Hd:case Vd:case Gd:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Wd:case qd:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Xd:case $d:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function A2(n){switch(n){case Yn:case Jh:return{byteLength:1,components:1};case za:case Kh:case as:return{byteLength:2,components:1};case fd:case hd:return{byteLength:2,components:4};case Zi:case dd:case Ei:return{byteLength:4,components:1};case Qh:case ep:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?rt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function ng(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function C2(n){let e=new WeakMap;function t(o,l){let c=o.array,f=o.usage,d=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,f),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,c){let f=l.array,d=l.updateRanges;if(n.bindBuffer(c,o),d.length===0)n.bufferSubData(c,0,f);else{d.sort((p,m)=>p.start-m.start);let h=0;for(let p=1;p<d.length;p++){let m=d[h],x=d[p];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++h,d[h]=x)}d.length=h+1;for(let p=0,m=d.length;p<m;p++){let x=d[p];n.bufferSubData(c,x.start*f.BYTES_PER_ELEMENT,f,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=e.get(o);(!f||f.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var I2=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,P2=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,k2=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,L2=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,D2=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,N2=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,F2=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,U2=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,O2=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,z2=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,B2=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,H2=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,V2=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,G2=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,W2=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,q2=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,X2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,$2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,j2=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Y2=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Z2=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,J2=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,K2=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Q2=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ey=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ty=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,ny=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,iy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ry=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ay="gl_FragColor = linearToOutputTexel( gl_FragColor );",oy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ly=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,cy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,dy=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,fy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,py=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,uy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,my=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,gy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,xy=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,yy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,by=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,wy=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,_y=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,My=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Sy=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ey=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ty=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ay=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ry=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( vec3( 1.0 ) - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Cy=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Iy=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Py=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ky=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ly=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ny=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Uy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Oy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,zy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,By=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Hy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gy=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Wy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qy=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Xy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$y=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,jy=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Yy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Zy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ky=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Qy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,eb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,tb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,nb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ib=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,sb=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,rb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ab=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ob=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,lb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,cb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,db=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fb=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 0, 5, phi ).x + bitangent * vogelDiskSample( 0, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 1, 5, phi ).x + bitangent * vogelDiskSample( 1, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 2, 5, phi ).x + bitangent * vogelDiskSample( 2, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 3, 5, phi ).x + bitangent * vogelDiskSample( 3, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 4, 5, phi ).x + bitangent * vogelDiskSample( 4, 5, phi ).y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadow = step( depth, dp );
			#else
				shadow = step( dp, depth );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,hb=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,pb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ub=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,mb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gb=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,xb=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vb=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,yb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,bb=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,wb=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_b=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Mb=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Sb=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Eb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ab=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Rb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Cb=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ib=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kb=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Db=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Fb=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ub=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ob=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,zb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Bb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vb=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Gb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Wb=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qb=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xb=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$b=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,jb=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Zb=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Jb=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kb=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qb=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ew=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tw=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,nw=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,iw=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,sw=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,rw=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,aw=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ow=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,lw=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,mt={alphahash_fragment:I2,alphahash_pars_fragment:P2,alphamap_fragment:k2,alphamap_pars_fragment:L2,alphatest_fragment:D2,alphatest_pars_fragment:N2,aomap_fragment:F2,aomap_pars_fragment:U2,batching_pars_vertex:O2,batching_vertex:z2,begin_vertex:B2,beginnormal_vertex:H2,bsdfs:V2,iridescence_fragment:G2,bumpmap_pars_fragment:W2,clipping_planes_fragment:q2,clipping_planes_pars_fragment:X2,clipping_planes_pars_vertex:$2,clipping_planes_vertex:j2,color_fragment:Y2,color_pars_fragment:Z2,color_pars_vertex:J2,color_vertex:K2,common:Q2,cube_uv_reflection_fragment:ey,defaultnormal_vertex:ty,displacementmap_pars_vertex:ny,displacementmap_vertex:iy,emissivemap_fragment:sy,emissivemap_pars_fragment:ry,colorspace_fragment:ay,colorspace_pars_fragment:oy,envmap_fragment:ly,envmap_common_pars_fragment:cy,envmap_pars_fragment:dy,envmap_pars_vertex:fy,envmap_physical_pars_fragment:_y,envmap_vertex:hy,fog_vertex:py,fog_pars_vertex:uy,fog_fragment:my,fog_pars_fragment:gy,gradientmap_pars_fragment:xy,lightmap_pars_fragment:vy,lights_lambert_fragment:yy,lights_lambert_pars_fragment:by,lights_pars_begin:wy,lights_toon_fragment:My,lights_toon_pars_fragment:Sy,lights_phong_fragment:Ey,lights_phong_pars_fragment:Ty,lights_physical_fragment:Ay,lights_physical_pars_fragment:Ry,lights_fragment_begin:Cy,lights_fragment_maps:Iy,lights_fragment_end:Py,logdepthbuf_fragment:ky,logdepthbuf_pars_fragment:Ly,logdepthbuf_pars_vertex:Dy,logdepthbuf_vertex:Ny,map_fragment:Fy,map_pars_fragment:Uy,map_particle_fragment:Oy,map_particle_pars_fragment:zy,metalnessmap_fragment:By,metalnessmap_pars_fragment:Hy,morphinstance_vertex:Vy,morphcolor_vertex:Gy,morphnormal_vertex:Wy,morphtarget_pars_vertex:qy,morphtarget_vertex:Xy,normal_fragment_begin:$y,normal_fragment_maps:jy,normal_pars_fragment:Yy,normal_pars_vertex:Zy,normal_vertex:Jy,normalmap_pars_fragment:Ky,clearcoat_normal_fragment_begin:Qy,clearcoat_normal_fragment_maps:eb,clearcoat_pars_fragment:tb,iridescence_pars_fragment:nb,opaque_fragment:ib,packing:sb,premultiplied_alpha_fragment:rb,project_vertex:ab,dithering_fragment:ob,dithering_pars_fragment:lb,roughnessmap_fragment:cb,roughnessmap_pars_fragment:db,shadowmap_pars_fragment:fb,shadowmap_pars_vertex:hb,shadowmap_vertex:pb,shadowmask_pars_fragment:ub,skinbase_vertex:mb,skinning_pars_vertex:gb,skinning_vertex:xb,skinnormal_vertex:vb,specularmap_fragment:yb,specularmap_pars_fragment:bb,tonemapping_fragment:wb,tonemapping_pars_fragment:_b,transmission_fragment:Mb,transmission_pars_fragment:Sb,uv_pars_fragment:Eb,uv_pars_vertex:Tb,uv_vertex:Ab,worldpos_vertex:Rb,background_vert:Cb,background_frag:Ib,backgroundCube_vert:Pb,backgroundCube_frag:kb,cube_vert:Lb,cube_frag:Db,depth_vert:Nb,depth_frag:Fb,distance_vert:Ub,distance_frag:Ob,equirect_vert:zb,equirect_frag:Bb,linedashed_vert:Hb,linedashed_frag:Vb,meshbasic_vert:Gb,meshbasic_frag:Wb,meshlambert_vert:qb,meshlambert_frag:Xb,meshmatcap_vert:$b,meshmatcap_frag:jb,meshnormal_vert:Yb,meshnormal_frag:Zb,meshphong_vert:Jb,meshphong_frag:Kb,meshphysical_vert:Qb,meshphysical_frag:ew,meshtoon_vert:tw,meshtoon_frag:nw,points_vert:iw,points_frag:sw,shadow_vert:rw,shadow_frag:aw,sprite_vert:ow,sprite_frag:lw},We={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ut},alphaMap:{value:null},alphaMapTransform:{value:new ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ut}},envmap:{envMap:{value:null},envMapRotation:{value:new ut},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ut},normalScale:{value:new Re(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ut},alphaTest:{value:0},uvTransform:{value:new ut}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Re(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ut},alphaMap:{value:null},alphaMapTransform:{value:new ut},alphaTest:{value:0}}},ls={basic:{uniforms:zn([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.fog]),vertexShader:mt.meshbasic_vert,fragmentShader:mt.meshbasic_frag},lambert:{uniforms:zn([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.fog,We.lights,{emissive:{value:new Ze(0)}}]),vertexShader:mt.meshlambert_vert,fragmentShader:mt.meshlambert_frag},phong:{uniforms:zn([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.fog,We.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30}}]),vertexShader:mt.meshphong_vert,fragmentShader:mt.meshphong_frag},standard:{uniforms:zn([We.common,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.roughnessmap,We.metalnessmap,We.fog,We.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag},toon:{uniforms:zn([We.common,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.gradientmap,We.fog,We.lights,{emissive:{value:new Ze(0)}}]),vertexShader:mt.meshtoon_vert,fragmentShader:mt.meshtoon_frag},matcap:{uniforms:zn([We.common,We.bumpmap,We.normalmap,We.displacementmap,We.fog,{matcap:{value:null}}]),vertexShader:mt.meshmatcap_vert,fragmentShader:mt.meshmatcap_frag},points:{uniforms:zn([We.points,We.fog]),vertexShader:mt.points_vert,fragmentShader:mt.points_frag},dashed:{uniforms:zn([We.common,We.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:mt.linedashed_vert,fragmentShader:mt.linedashed_frag},depth:{uniforms:zn([We.common,We.displacementmap]),vertexShader:mt.depth_vert,fragmentShader:mt.depth_frag},normal:{uniforms:zn([We.common,We.bumpmap,We.normalmap,We.displacementmap,{opacity:{value:1}}]),vertexShader:mt.meshnormal_vert,fragmentShader:mt.meshnormal_frag},sprite:{uniforms:zn([We.sprite,We.fog]),vertexShader:mt.sprite_vert,fragmentShader:mt.sprite_frag},background:{uniforms:{uvTransform:{value:new ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:mt.background_vert,fragmentShader:mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ut}},vertexShader:mt.backgroundCube_vert,fragmentShader:mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:mt.cube_vert,fragmentShader:mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:mt.equirect_vert,fragmentShader:mt.equirect_frag},distance:{uniforms:zn([We.common,We.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:mt.distance_vert,fragmentShader:mt.distance_frag},shadow:{uniforms:zn([We.lights,We.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:mt.shadow_vert,fragmentShader:mt.shadow_frag}};ls.physical={uniforms:zn([ls.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ut},clearcoatNormalScale:{value:new Re(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ut},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ut},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ut},transmissionSamplerSize:{value:new Re},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ut},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ut},anisotropyVector:{value:new Re},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ut}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag};var Zd={r:0,b:0,g:0},Wr=new Fn,cw=new bt;function dw(n,e,t,i,s,r,a){let o=new Ze(0),l=r===!0?0:1,c,f,d=null,h=0,p=null;function m(y){let b=y.isScene===!0?y.background:null;return b&&b.isTexture&&(b=(y.backgroundBlurriness>0?t:e).get(b)),b}function x(y){let b=!1,S=m(y);S===null?u(o,l):S&&S.isColor&&(u(S,1),b=!0);let M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,a):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(y,b){let S=m(b);S&&(S.isCubeTexture||S.mapping===cl)?(f===void 0&&(f=new dt(new wi(1,1,1),new Ut({name:"BackgroundCubeMaterial",uniforms:Gr(ls.backgroundCube.uniforms),vertexShader:ls.backgroundCube.vertexShader,fragmentShader:ls.backgroundCube.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(M,E,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),Wr.copy(b.backgroundRotation),Wr.x*=-1,Wr.y*=-1,Wr.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Wr.y*=-1,Wr.z*=-1),f.material.uniforms.envMap.value=S,f.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(cw.makeRotationFromEuler(Wr)),f.material.toneMapped=At.getTransfer(S.colorSpace)!==Nt,(d!==S||h!==S.version||p!==n.toneMapping)&&(f.material.needsUpdate=!0,d=S,h=S.version,p=n.toneMapping),f.layers.enableAll(),y.unshift(f,f.geometry,f.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new dt(new qi(2,2),new Ut({name:"BackgroundMaterial",uniforms:Gr(ls.background.uniforms),vertexShader:ls.background.vertexShader,fragmentShader:ls.background.fragmentShader,side:Rs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=At.getTransfer(S.colorSpace)!==Nt,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(d!==S||h!==S.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,d=S,h=S.version,p=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function u(y,b){y.getRGB(Zd,lp(n)),i.buffers.color.setClear(Zd.r,Zd.g,Zd.b,b,a)}function v(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,b=1){o.set(y),l=b,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,u(o,l)},render:x,addToRenderList:g,dispose:v}}function fw(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,a=!1;function o(A,P,T,I,N){let D=!1,H=d(I,T,P);r!==H&&(r=H,c(r.object)),D=p(A,I,T,N),D&&m(A,I,T,N),N!==null&&e.update(N,n.ELEMENT_ARRAY_BUFFER),(D||a)&&(a=!1,b(A,P,T,I),N!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function l(){return n.createVertexArray()}function c(A){return n.bindVertexArray(A)}function f(A){return n.deleteVertexArray(A)}function d(A,P,T){let I=T.wireframe===!0,N=i[A.id];N===void 0&&(N={},i[A.id]=N);let D=N[P.id];D===void 0&&(D={},N[P.id]=D);let H=D[I];return H===void 0&&(H=h(l()),D[I]=H),H}function h(A){let P=[],T=[],I=[];for(let N=0;N<t;N++)P[N]=0,T[N]=0,I[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:T,attributeDivisors:I,object:A,attributes:{},index:null}}function p(A,P,T,I){let N=r.attributes,D=P.attributes,H=0,k=T.getAttributes();for(let B in k)if(k[B].location>=0){let W=N[B],ae=D[B];if(ae===void 0&&(B==="instanceMatrix"&&A.instanceMatrix&&(ae=A.instanceMatrix),B==="instanceColor"&&A.instanceColor&&(ae=A.instanceColor)),W===void 0||W.attribute!==ae||ae&&W.data!==ae.data)return!0;H++}return r.attributesNum!==H||r.index!==I}function m(A,P,T,I){let N={},D=P.attributes,H=0,k=T.getAttributes();for(let B in k)if(k[B].location>=0){let W=D[B];W===void 0&&(B==="instanceMatrix"&&A.instanceMatrix&&(W=A.instanceMatrix),B==="instanceColor"&&A.instanceColor&&(W=A.instanceColor));let ae={};ae.attribute=W,W&&W.data&&(ae.data=W.data),N[B]=ae,H++}r.attributes=N,r.attributesNum=H,r.index=I}function x(){let A=r.newAttributes;for(let P=0,T=A.length;P<T;P++)A[P]=0}function g(A){u(A,0)}function u(A,P){let T=r.newAttributes,I=r.enabledAttributes,N=r.attributeDivisors;T[A]=1,I[A]===0&&(n.enableVertexAttribArray(A),I[A]=1),N[A]!==P&&(n.vertexAttribDivisor(A,P),N[A]=P)}function v(){let A=r.newAttributes,P=r.enabledAttributes;for(let T=0,I=P.length;T<I;T++)P[T]!==A[T]&&(n.disableVertexAttribArray(T),P[T]=0)}function y(A,P,T,I,N,D,H){H===!0?n.vertexAttribIPointer(A,P,T,N,D):n.vertexAttribPointer(A,P,T,I,N,D)}function b(A,P,T,I){x();let N=I.attributes,D=T.getAttributes(),H=P.defaultAttributeValues;for(let k in D){let B=D[k];if(B.location>=0){let Q=N[k];if(Q===void 0&&(k==="instanceMatrix"&&A.instanceMatrix&&(Q=A.instanceMatrix),k==="instanceColor"&&A.instanceColor&&(Q=A.instanceColor)),Q!==void 0){let W=Q.normalized,ae=Q.itemSize,ie=e.get(Q);if(ie===void 0)continue;let re=ie.buffer,De=ie.type,Ue=ie.bytesPerElement,K=De===n.INT||De===n.UNSIGNED_INT||Q.gpuType===dd;if(Q.isInterleavedBufferAttribute){let fe=Q.data,X=fe.stride,j=Q.offset;if(fe.isInstancedInterleavedBuffer){for(let te=0;te<B.locationSize;te++)u(B.location+te,fe.meshPerAttribute);A.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let te=0;te<B.locationSize;te++)g(B.location+te);n.bindBuffer(n.ARRAY_BUFFER,re);for(let te=0;te<B.locationSize;te++)y(B.location+te,ae/B.locationSize,De,W,X*Ue,(j+ae/B.locationSize*te)*Ue,K)}else{if(Q.isInstancedBufferAttribute){for(let fe=0;fe<B.locationSize;fe++)u(B.location+fe,Q.meshPerAttribute);A.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let fe=0;fe<B.locationSize;fe++)g(B.location+fe);n.bindBuffer(n.ARRAY_BUFFER,re);for(let fe=0;fe<B.locationSize;fe++)y(B.location+fe,ae/B.locationSize,De,W,ae*Ue,ae/B.locationSize*fe*Ue,K)}}else if(H!==void 0){let W=H[k];if(W!==void 0)switch(W.length){case 2:n.vertexAttrib2fv(B.location,W);break;case 3:n.vertexAttrib3fv(B.location,W);break;case 4:n.vertexAttrib4fv(B.location,W);break;default:n.vertexAttrib1fv(B.location,W)}}}}v()}function S(){R();for(let A in i){let P=i[A];for(let T in P){let I=P[T];for(let N in I)f(I[N].object),delete I[N];delete P[T]}delete i[A]}}function M(A){if(i[A.id]===void 0)return;let P=i[A.id];for(let T in P){let I=P[T];for(let N in I)f(I[N].object),delete I[N];delete P[T]}delete i[A.id]}function E(A){for(let P in i){let T=i[P];if(T[A.id]===void 0)continue;let I=T[A.id];for(let N in I)f(I[N].object),delete I[N];delete T[A.id]}}function R(){_(),a=!0,r!==s&&(r=s,c(r.object))}function _(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:_,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfProgram:E,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function hw(n,e,t){let i;function s(c){i=c}function r(c,f){n.drawArrays(i,c,f),t.update(f,i,1)}function a(c,f,d){d!==0&&(n.drawArraysInstanced(i,c,f,d),t.update(f,i,d))}function o(c,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,f,0,d);let p=0;for(let m=0;m<d;m++)p+=f[m];t.update(p,i,1)}function l(c,f,d,h){if(d===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)a(c[m],f[m],h[m]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,f,0,h,0,d);let m=0;for(let x=0;x<d;x++)m+=f[x]*h[x];t.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function pw(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(E){return!(E!==Ti&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(E){let R=E===as&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Yn&&i.convert(E)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Ei&&!R)}function l(E){if(E==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",f=l(c);f!==c&&(rt("WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let d=t.logarithmicDepthBuffer===!0,h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),S=n.getParameter(n.MAX_SAMPLES),M=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:p,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:u,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:S,samples:M}}function uw(n){let e=this,t=null,i=0,s=!1,r=!1,a=new ns,o=new ut,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let p=d.length!==0||h||i!==0||s;return s=h,i=d.length,p},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=f(d,h,0)},this.setState=function(d,h,p){let m=d.clippingPlanes,x=d.clipIntersection,g=d.clipShadows,u=n.get(d);if(!s||m===null||m.length===0||r&&!g)r?f(null):c();else{let v=r?0:i,y=v*4,b=u.clippingState||null;l.value=b,b=f(m,h,y,p);for(let S=0;S!==y;++S)b[S]=t[S];u.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function f(d,h,p,m){let x=d!==null?d.length:0,g=null;if(x!==0){if(g=l.value,m!==!0||g===null){let u=p+x*4,v=h.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<u)&&(g=new Float32Array(u));for(let y=0,b=p;y!==x;++y,b+=4)a.copy(d[y]).applyMatrix4(v,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}function mw(n){let e=new WeakMap;function t(a,o){return o===od?a.mapping=sr:o===ld&&(a.mapping=Br),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===od||o===ld)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Bo(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var or=4,Dm=[.125,.215,.35,.446,.526,.582],Xr=20,gw=256,gl=new Fa,Nm=new Ze,pp=null,up=0,mp=0,gp=!1,xw=new V,Kd=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=xw}=r;pp=this._renderer.getRenderTarget(),up=this._renderer.getActiveCubeFace(),mp=this._renderer.getActiveMipmapLevel(),gp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Om(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Um(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(pp,up,mp),this._renderer.xr.enabled=gp,e.scissorTest=!1,Ha(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===sr||e.mapping===Br?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),pp=this._renderer.getRenderTarget(),up=this._renderer.getActiveCubeFace(),mp=this._renderer.getActiveMipmapLevel(),gp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Kt,minFilter:Kt,generateMipmaps:!1,type:as,format:Ti,colorSpace:kr,depthBuffer:!1},s=Fm(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Fm(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=vw(r)),this._blurMaterial=bw(r,e,t),this._ggxMaterial=yw(r,e,t)}return s}_compileMaterial(e){let t=new dt(new at,e);this._renderer.compile(t,gl)}_sceneToCubeUV(e,t,i,s,r){let l=new $t(90,1,t,i),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,p=d.toneMapping;d.getClearColor(Nm),d.toneMapping=ji,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new dt(new wi,new Un({name:"PMREM.Background",side:wn,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,u=!1,v=e.background;v?v.isColor&&(g.color.copy(v),e.background=null,u=!0):(g.color.copy(Nm),u=!0);for(let y=0;y<6;y++){let b=y%3;b===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[y],r.y,r.z)):b===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[y]));let S=this._cubeSize;Ha(s,b*S,y>2?S:0,S,S),d.setRenderTarget(s),u&&d.render(x,l),d.render(e,l)}d.toneMapping=p,d.autoClear=h,e.background=v}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===sr||e.mapping===Br;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Om()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Um());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Ha(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,gl)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),f=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-f*f),h=0+c*1.25,p=d*h,{_lodMax:m}=this,x=this._sizeLods[i],g=3*x*(i>m-or?i-m+or:0),u=4*(this._cubeSize-x);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=m-t,Ha(r,g,u,3*x,2*x),s.setRenderTarget(r),s.render(o,gl),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,Ha(e,g,u,3*x,2*x),s.setRenderTarget(e),s.render(o,gl)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&lt("blur direction must be either latitudinal or longitudinal!");let f=3,d=this._lodMeshes[s];d.material=c;let h=c.uniforms,p=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Xr-1),x=r/m,g=isFinite(r)?1+Math.floor(f*x):Xr;g>Xr&&rt(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Xr}`);let u=[],v=0;for(let E=0;E<Xr;++E){let R=E/x,_=Math.exp(-R*R/2);u.push(_),E===0?v+=_:E<g&&(v+=2*_)}for(let E=0;E<u.length;E++)u[E]=u[E]/v;h.envMap.value=e.texture,h.samples.value=g,h.weights.value=u,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);let{_lodMax:y}=this;h.dTheta.value=m,h.mipInt.value=y-i;let b=this._sizeLods[s],S=3*b*(s>y-or?s-y+or:0),M=4*(this._cubeSize-b);Ha(t,S,M,3*b,2*b),l.setRenderTarget(t),l.render(d,gl)}};function vw(n){let e=[],t=[],i=[],s=n,r=n-or+1+Dm.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-or?l=Dm[a-n+or-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),f=-c,d=1+c,h=[f,f,d,f,d,d,f,f,d,d,f,d],p=6,m=6,x=3,g=2,u=1,v=new Float32Array(x*m*p),y=new Float32Array(g*m*p),b=new Float32Array(u*m*p);for(let M=0;M<p;M++){let E=M%3*2/3-1,R=M>2?0:-1,_=[E,R,0,E+2/3,R,0,E+2/3,R+1,0,E,R,0,E+2/3,R+1,0,E,R+1,0];v.set(_,x*m*M),y.set(h,g*m*M);let A=[M,M,M,M,M,M];b.set(A,u*m*M)}let S=new at;S.setAttribute("position",new dn(v,x)),S.setAttribute("uv",new dn(y,g)),S.setAttribute("faceIndex",new dn(b,u)),i.push(new dt(S,null)),s>or&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Fm(n,e,t){let i=new ei(n,e,t);return i.texture.mapping=cl,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ha(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function yw(n,e,t){return new Ut({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:gw,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Qd(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:rs,depthTest:!1,depthWrite:!1})}function bw(n,e,t){let i=new Float32Array(Xr),s=new V(0,1,0);return new Ut({name:"SphericalGaussianBlur",defines:{n:Xr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Qd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:rs,depthTest:!1,depthWrite:!1})}function Um(){return new Ut({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Qd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:rs,depthTest:!1,depthWrite:!1})}function Om(){return new Ut({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Qd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:rs,depthTest:!1,depthWrite:!1})}function Qd(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ww(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===od||l===ld,f=l===sr||l===Br;if(c||f){let d=e.get(o),h=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return t===null&&(t=new Kd(n)),d=c?t.fromEquirectangular(o,d):t.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),d.texture;if(d!==void 0)return d.texture;{let p=o.image;return c&&p&&p.height>0||f&&p&&s(p)?(t===null&&(t=new Kd(n)),d=c?t.fromEquirectangular(o):t.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function s(o){let l=0,c=6;for(let f=0;f<c;f++)o[f]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function _w(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ta("WebGLRenderer: "+i+" extension not supported."),s}}}function Mw(n,e,t,i){let s={},r=new WeakMap;function a(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let m in h.attributes)e.remove(h.attributes[m]);h.removeEventListener("dispose",a),delete s[h.id];let p=r.get(h);p&&(e.remove(p),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function o(d,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,t.memory.geometries++),h}function l(d){let h=d.attributes;for(let p in h)e.update(h[p],n.ARRAY_BUFFER)}function c(d){let h=[],p=d.index,m=d.attributes.position,x=0;if(p!==null){let v=p.array;x=p.version;for(let y=0,b=v.length;y<b;y+=3){let S=v[y+0],M=v[y+1],E=v[y+2];h.push(S,M,M,E,E,S)}}else if(m!==void 0){let v=m.array;x=m.version;for(let y=0,b=v.length/3-1;y<b;y+=3){let S=y+0,M=y+1,E=y+2;h.push(S,M,M,E,E,S)}}else return;let g=new(rp(h)?Uo:Fo)(h,1);g.version=x;let u=r.get(d);u&&e.remove(u),r.set(d,g)}function f(d){let h=r.get(d);if(h){let p=d.index;p!==null&&h.version<p.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:f}}function Sw(n,e,t){let i;function s(h){i=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,p){n.drawElements(i,p,r,h*a),t.update(p,i,1)}function c(h,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,h*a,m),t.update(p,i,m))}function f(h,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,h,0,m);let g=0;for(let u=0;u<m;u++)g+=p[u];t.update(g,i,1)}function d(h,p,m,x){if(m===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let u=0;u<h.length;u++)c(h[u]/a,p[u],x[u]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,h,0,x,0,m);let u=0;for(let v=0;v<m;v++)u+=p[v]*x[v];t.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f,this.renderMultiDrawInstances=d}function Ew(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:lt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Tw(n,e,t){let i=new WeakMap,s=new Ht;function r(a,o,l){let c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=f!==void 0?f.length:0,h=i.get(o);if(h===void 0||h.count!==d){let _=function(){E.dispose(),i.delete(o),o.removeEventListener("dispose",_)};h!==void 0&&h.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],y=0;p===!0&&(y=1),m===!0&&(y=2),x===!0&&(y=3);let b=o.attributes.position.count*y,S=1;b>e.maxTextureSize&&(S=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let M=new Float32Array(b*S*4*d),E=new Do(M,b,S,d);E.type=Ei,E.needsUpdate=!0;let R=y*4;for(let A=0;A<d;A++){let P=g[A],T=u[A],I=v[A],N=b*S*4*A;for(let D=0;D<P.count;D++){let H=D*R;p===!0&&(s.fromBufferAttribute(P,D),M[N+H+0]=s.x,M[N+H+1]=s.y,M[N+H+2]=s.z,M[N+H+3]=0),m===!0&&(s.fromBufferAttribute(T,D),M[N+H+4]=s.x,M[N+H+5]=s.y,M[N+H+6]=s.z,M[N+H+7]=0),x===!0&&(s.fromBufferAttribute(I,D),M[N+H+8]=s.x,M[N+H+9]=s.y,M[N+H+10]=s.z,M[N+H+11]=I.itemSize===4?s.w:1)}}h={count:d,texture:E,size:new Re(b,S)},i.set(o,h),o.addEventListener("dispose",_)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function Aw(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,f=l.geometry,d=e.get(l,f);if(s.get(d)!==c&&(e.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let h=l.skeleton;s.get(h)!==c&&(h.update(),s.set(h,c))}return d}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Rw={[Wh]:"LINEAR_TONE_MAPPING",[qh]:"REINHARD_TONE_MAPPING",[Xh]:"CINEON_TONE_MAPPING",[Yi]:"ACES_FILMIC_TONE_MAPPING",[jh]:"AGX_TONE_MAPPING",[Yh]:"NEUTRAL_TONE_MAPPING",[$h]:"CUSTOM_TONE_MAPPING"};function Cw(n,e,t,i,s){let r=new ei(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new ei(e,t,{type:as,depthBuffer:!1,stencilBuffer:!1}),o=new at;o.setAttribute("position",new Ge([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new Ge([0,2,0,0,2,0],2));let l=new Uc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new dt(o,l),f=new Fa(-1,1,1,-1,0,1),d=null,h=null,p=!1,m,x=null,g=[],u=!1;this.setSize=function(v,y){r.setSize(v,y),a.setSize(v,y);for(let b=0;b<g.length;b++){let S=g[b];S.setSize&&S.setSize(v,y)}},this.setEffects=function(v){g=v,u=g.length>0&&g[0].isRenderPass===!0;let y=r.width,b=r.height;for(let S=0;S<g.length;S++){let M=g[S];M.setSize&&M.setSize(y,b)}},this.begin=function(v,y){if(p||v.toneMapping===ji&&g.length===0)return!1;if(x=y,y!==null){let b=y.width,S=y.height;(r.width!==b||r.height!==S)&&this.setSize(b,S)}return u===!1&&v.setRenderTarget(r),m=v.toneMapping,v.toneMapping=ji,!0},this.hasRenderPass=function(){return u},this.end=function(v,y){v.toneMapping=m,p=!0;let b=r,S=a;for(let M=0;M<g.length;M++){let E=g[M];if(E.enabled!==!1&&(E.render(v,S,b,y),E.needsSwap!==!1)){let R=b;b=S,S=R}}if(d!==v.outputColorSpace||h!==v.toneMapping){d=v.outputColorSpace,h=v.toneMapping,l.defines={},At.getTransfer(d)===Nt&&(l.defines.SRGB_TRANSFER="");let M=Rw[h];M&&(l.defines[M]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=b.texture,v.setRenderTarget(x),v.render(c,f),x=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var ig=new Dn,yp=new er(1,1),sg=new Do,rg=new Tc,ag=new zo,zm=[],Bm=[],Hm=new Float32Array(16),Vm=new Float32Array(9),Gm=new Float32Array(4);function Ga(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=zm[s];if(r===void 0&&(r=new Float32Array(s),zm[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function fn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function hn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function ef(n,e){let t=Bm[e];t===void 0&&(t=new Int32Array(e),Bm[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Iw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Pw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2fv(this.addr,e),hn(t,e)}}function kw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(fn(t,e))return;n.uniform3fv(this.addr,e),hn(t,e)}}function Lw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4fv(this.addr,e),hn(t,e)}}function Dw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),hn(t,e)}else{if(fn(t,i))return;Gm.set(i),n.uniformMatrix2fv(this.addr,!1,Gm),hn(t,i)}}function Nw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),hn(t,e)}else{if(fn(t,i))return;Vm.set(i),n.uniformMatrix3fv(this.addr,!1,Vm),hn(t,i)}}function Fw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),hn(t,e)}else{if(fn(t,i))return;Hm.set(i),n.uniformMatrix4fv(this.addr,!1,Hm),hn(t,i)}}function Uw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Ow(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2iv(this.addr,e),hn(t,e)}}function zw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;n.uniform3iv(this.addr,e),hn(t,e)}}function Bw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4iv(this.addr,e),hn(t,e)}}function Hw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Vw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2uiv(this.addr,e),hn(t,e)}}function Gw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;n.uniform3uiv(this.addr,e),hn(t,e)}}function Ww(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4uiv(this.addr,e),hn(t,e)}}function qw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(yp.compareFunction=t.isReversedDepthBuffer()?Yd:jd,r=yp):r=ig,t.setTexture2D(e||r,s)}function Xw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||rg,s)}function $w(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||ag,s)}function jw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||sg,s)}function Yw(n){switch(n){case 5126:return Iw;case 35664:return Pw;case 35665:return kw;case 35666:return Lw;case 35674:return Dw;case 35675:return Nw;case 35676:return Fw;case 5124:case 35670:return Uw;case 35667:case 35671:return Ow;case 35668:case 35672:return zw;case 35669:case 35673:return Bw;case 5125:return Hw;case 36294:return Vw;case 36295:return Gw;case 36296:return Ww;case 35678:case 36198:case 36298:case 36306:case 35682:return qw;case 35679:case 36299:case 36307:return Xw;case 35680:case 36300:case 36308:case 36293:return $w;case 36289:case 36303:case 36311:case 36292:return jw}}function Zw(n,e){n.uniform1fv(this.addr,e)}function Jw(n,e){let t=Ga(e,this.size,2);n.uniform2fv(this.addr,t)}function Kw(n,e){let t=Ga(e,this.size,3);n.uniform3fv(this.addr,t)}function Qw(n,e){let t=Ga(e,this.size,4);n.uniform4fv(this.addr,t)}function e3(n,e){let t=Ga(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function t3(n,e){let t=Ga(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function n3(n,e){let t=Ga(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function i3(n,e){n.uniform1iv(this.addr,e)}function s3(n,e){n.uniform2iv(this.addr,e)}function r3(n,e){n.uniform3iv(this.addr,e)}function a3(n,e){n.uniform4iv(this.addr,e)}function o3(n,e){n.uniform1uiv(this.addr,e)}function l3(n,e){n.uniform2uiv(this.addr,e)}function c3(n,e){n.uniform3uiv(this.addr,e)}function d3(n,e){n.uniform4uiv(this.addr,e)}function f3(n,e,t){let i=this.cache,s=e.length,r=ef(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=yp:a=ig;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function h3(n,e,t){let i=this.cache,s=e.length,r=ef(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||rg,r[a])}function p3(n,e,t){let i=this.cache,s=e.length,r=ef(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||ag,r[a])}function u3(n,e,t){let i=this.cache,s=e.length,r=ef(t,s);fn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||sg,r[a])}function m3(n){switch(n){case 5126:return Zw;case 35664:return Jw;case 35665:return Kw;case 35666:return Qw;case 35674:return e3;case 35675:return t3;case 35676:return n3;case 5124:case 35670:return i3;case 35667:case 35671:return s3;case 35668:case 35672:return r3;case 35669:case 35673:return a3;case 5125:return o3;case 36294:return l3;case 36295:return c3;case 36296:return d3;case 35678:case 36198:case 36298:case 36306:case 35682:return f3;case 35679:case 36299:case 36307:return h3;case 35680:case 36300:case 36308:case 36293:return p3;case 36289:case 36303:case 36311:case 36292:return u3}}var bp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Yw(t.type)}},wp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=m3(t.type)}},_p=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},xp=/(\w+)(\])?(\[|\.)?/g;function Wm(n,e){n.seq.push(e),n.map[e.id]=e}function g3(n,e,t){let i=n.name,s=i.length;for(xp.lastIndex=0;;){let r=xp.exec(i),a=xp.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Wm(t,c===void 0?new bp(o,n,e):new wp(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new _p(o),Wm(t,d)),t=d}}}var Va=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);g3(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function qm(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var x3=37297,v3=0;function y3(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Xm=new ut;function b3(n){At._getMatrix(Xm,At.workingColorSpace,n);let e=`mat3( ${Xm.elements.map(t=>t.toFixed(4))} )`;switch(At.getTransfer(n)){case ko:return[e,"LinearTransferOETF"];case Nt:return[e,"sRGBTransferOETF"];default:return rt("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function $m(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+y3(n.getShaderSource(e),o)}else return r}function w3(n,e){let t=b3(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var _3={[Wh]:"Linear",[qh]:"Reinhard",[Xh]:"Cineon",[Yi]:"ACESFilmic",[jh]:"AgX",[Yh]:"Neutral",[$h]:"Custom"};function M3(n,e){let t=_3[e];return t===void 0?(rt("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Jd=new V;function S3(){At.getLuminanceCoefficients(Jd);let n=Jd.x.toFixed(4),e=Jd.y.toFixed(4),t=Jd.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function E3(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vl).join(`
`)}function T3(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function A3(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function vl(n){return n!==""}function jm(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Ym(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var R3=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mp(n){return n.replace(R3,I3)}var C3=new Map;function I3(n,e){let t=mt[e];if(t===void 0){let i=C3.get(e);if(i!==void 0)t=mt[i],rt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Mp(t)}var P3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Zm(n){return n.replace(P3,k3)}function k3(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Jm(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var L3={[zr]:"SHADOWMAP_TYPE_PCF",[Oa]:"SHADOWMAP_TYPE_VSM"};function D3(n){return L3[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var N3={[sr]:"ENVMAP_TYPE_CUBE",[Br]:"ENVMAP_TYPE_CUBE",[cl]:"ENVMAP_TYPE_CUBE_UV"};function F3(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":N3[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var U3={[Br]:"ENVMAP_MODE_REFRACTION"};function O3(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":U3[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var z3={[Gh]:"ENVMAP_BLENDING_MULTIPLY",[um]:"ENVMAP_BLENDING_MIX",[mm]:"ENVMAP_BLENDING_ADD"};function B3(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":z3[n.combine]||"ENVMAP_BLENDING_NONE"}function H3(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function V3(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=D3(t),c=F3(t),f=O3(t),d=B3(t),h=H3(t),p=E3(t),m=T3(r),x=s.createProgram(),g,u,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(vl).join(`
`),g.length>0&&(g+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(vl).join(`
`),u.length>0&&(u+=`
`)):(g=[Jm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vl).join(`
`),u=[Jm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+f:"",t.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ji?"#define TONE_MAPPING":"",t.toneMapping!==ji?mt.tonemapping_pars_fragment:"",t.toneMapping!==ji?M3("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",mt.colorspace_pars_fragment,w3("linearToOutputTexel",t.outputColorSpace),S3(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(vl).join(`
`)),a=Mp(a),a=jm(a,t),a=Ym(a,t),o=Mp(o),o=jm(o,t),o=Ym(o,t),a=Zm(a),o=Zm(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,u=["#define varying in",t.glslVersion===sp?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===sp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let y=v+g+a,b=v+u+o,S=qm(s,s.VERTEX_SHADER,y),M=qm(s,s.FRAGMENT_SHADER,b);s.attachShader(x,S),s.attachShader(x,M),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(P){if(n.debug.checkShaderErrors){let T=s.getProgramInfoLog(x)||"",I=s.getShaderInfoLog(S)||"",N=s.getShaderInfoLog(M)||"",D=T.trim(),H=I.trim(),k=N.trim(),B=!0,Q=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,S,M);else{let W=$m(s,S,"vertex"),ae=$m(s,M,"fragment");lt("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+D+`
`+W+`
`+ae)}else D!==""?rt("WebGLProgram: Program Info Log:",D):(H===""||k==="")&&(Q=!1);Q&&(P.diagnostics={runnable:B,programLog:D,vertexShader:{log:H,prefix:g},fragmentShader:{log:k,prefix:u}})}s.deleteShader(S),s.deleteShader(M),R=new Va(s,x),_=A3(s,x)}let R;this.getUniforms=function(){return R===void 0&&E(this),R};let _;this.getAttributes=function(){return _===void 0&&E(this),_};let A=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=s.getProgramParameter(x,x3)),A},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=v3++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=S,this.fragmentShader=M,this}var G3=0,Sp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Ep(e),t.set(e,i)),i}},Ep=class{constructor(e){this.id=G3++,this.code=e,this.usedTimes=0}};function W3(n,e,t,i,s,r,a){let o=new No,l=new Sp,c=new Set,f=[],d=new Map,h=s.logarithmicDepthBuffer,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(_){return c.add(_),_===0?"uv":`uv${_}`}function g(_,A,P,T,I){let N=T.fog,D=I.geometry,H=_.isMeshStandardMaterial?T.environment:null,k=(_.isMeshStandardMaterial?t:e).get(_.envMap||H),B=k&&k.mapping===cl?k.image.height:null,Q=m[_.type];_.precision!==null&&(p=s.getMaxPrecision(_.precision),p!==_.precision&&rt("WebGLProgram.getParameters:",_.precision,"not supported, using",p,"instead."));let W=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,ae=W!==void 0?W.length:0,ie=0;D.morphAttributes.position!==void 0&&(ie=1),D.morphAttributes.normal!==void 0&&(ie=2),D.morphAttributes.color!==void 0&&(ie=3);let re,De,Ue,K;if(Q){let He=ls[Q];re=He.vertexShader,De=He.fragmentShader}else re=_.vertexShader,De=_.fragmentShader,l.update(_),Ue=l.getVertexShaderID(_),K=l.getFragmentShaderID(_);let fe=n.getRenderTarget(),X=n.state.buffers.depth.getReversed(),j=I.isInstancedMesh===!0,te=I.isBatchedMesh===!0,he=!!_.map,J=!!_.matcap,de=!!k,q=!!_.aoMap,Z=!!_.lightMap,le=!!_.bumpMap,pe=!!_.normalMap,z=!!_.displacementMap,ke=!!_.emissiveMap,ve=!!_.metalnessMap,Ee=!!_.roughnessMap,$=_.anisotropy>0,L=_.clearcoat>0,C=_.dispersion>0,G=_.iridescence>0,se=_.sheen>0,xe=_.transmission>0,oe=$&&!!_.anisotropyMap,Oe=L&&!!_.clearcoatMap,Te=L&&!!_.clearcoatNormalMap,ze=L&&!!_.clearcoatRoughnessMap,$e=G&&!!_.iridescenceMap,Me=G&&!!_.iridescenceThicknessMap,Pe=se&&!!_.sheenColorMap,Fe=se&&!!_.sheenRoughnessMap,je=!!_.specularMap,Ne=!!_.specularColorMap,Ke=!!_.specularIntensityMap,Y=xe&&!!_.transmissionMap,we=xe&&!!_.thicknessMap,ue=!!_.gradientMap,Ce=!!_.alphaMap,Se=_.alphaTest>0,ye=!!_.alphaHash,Ie=!!_.extensions,it=ji;_.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(it=n.toneMapping);let _e={shaderID:Q,shaderType:_.type,shaderName:_.name,vertexShader:re,fragmentShader:De,defines:_.defines,customVertexShaderID:Ue,customFragmentShaderID:K,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:p,batching:te,batchingColor:te&&I._colorsTexture!==null,instancing:j,instancingColor:j&&I.instanceColor!==null,instancingMorph:j&&I.morphTexture!==null,outputColorSpace:fe===null?n.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:kr,alphaToCoverage:!!_.alphaToCoverage,map:he,matcap:J,envMap:de,envMapMode:de&&k.mapping,envMapCubeUVHeight:B,aoMap:q,lightMap:Z,bumpMap:le,normalMap:pe,displacementMap:z,emissiveMap:ke,normalMapObjectSpace:pe&&_.normalMapType===vm,normalMapTangentSpace:pe&&_.normalMapType===ip,metalnessMap:ve,roughnessMap:Ee,anisotropy:$,anisotropyMap:oe,clearcoat:L,clearcoatMap:Oe,clearcoatNormalMap:Te,clearcoatRoughnessMap:ze,dispersion:C,iridescence:G,iridescenceMap:$e,iridescenceThicknessMap:Me,sheen:se,sheenColorMap:Pe,sheenRoughnessMap:Fe,specularMap:je,specularColorMap:Ne,specularIntensityMap:Ke,transmission:xe,transmissionMap:Y,thicknessMap:we,gradientMap:ue,opaque:_.transparent===!1&&_.blending===Cs&&_.alphaToCoverage===!1,alphaMap:Ce,alphaTest:Se,alphaHash:ye,combine:_.combine,mapUv:he&&x(_.map.channel),aoMapUv:q&&x(_.aoMap.channel),lightMapUv:Z&&x(_.lightMap.channel),bumpMapUv:le&&x(_.bumpMap.channel),normalMapUv:pe&&x(_.normalMap.channel),displacementMapUv:z&&x(_.displacementMap.channel),emissiveMapUv:ke&&x(_.emissiveMap.channel),metalnessMapUv:ve&&x(_.metalnessMap.channel),roughnessMapUv:Ee&&x(_.roughnessMap.channel),anisotropyMapUv:oe&&x(_.anisotropyMap.channel),clearcoatMapUv:Oe&&x(_.clearcoatMap.channel),clearcoatNormalMapUv:Te&&x(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ze&&x(_.clearcoatRoughnessMap.channel),iridescenceMapUv:$e&&x(_.iridescenceMap.channel),iridescenceThicknessMapUv:Me&&x(_.iridescenceThicknessMap.channel),sheenColorMapUv:Pe&&x(_.sheenColorMap.channel),sheenRoughnessMapUv:Fe&&x(_.sheenRoughnessMap.channel),specularMapUv:je&&x(_.specularMap.channel),specularColorMapUv:Ne&&x(_.specularColorMap.channel),specularIntensityMapUv:Ke&&x(_.specularIntensityMap.channel),transmissionMapUv:Y&&x(_.transmissionMap.channel),thicknessMapUv:we&&x(_.thicknessMap.channel),alphaMapUv:Ce&&x(_.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(pe||$),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!D.attributes.uv&&(he||Ce),fog:!!N,useFog:_.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:_.flatShading===!0&&_.wireframe===!1,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:X,skinning:I.isSkinnedMesh===!0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:ae,morphTextureStride:ie,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:it,decodeVideoTexture:he&&_.map.isVideoTexture===!0&&At.getTransfer(_.map.colorSpace)===Nt,decodeVideoTextureEmissive:ke&&_.emissiveMap.isVideoTexture===!0&&At.getTransfer(_.emissiveMap.colorSpace)===Nt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ft,flipSided:_.side===wn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ie&&_.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ie&&_.extensions.multiDraw===!0||te)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return _e.vertexUv1s=c.has(1),_e.vertexUv2s=c.has(2),_e.vertexUv3s=c.has(3),c.clear(),_e}function u(_){let A=[];if(_.shaderID?A.push(_.shaderID):(A.push(_.customVertexShaderID),A.push(_.customFragmentShaderID)),_.defines!==void 0)for(let P in _.defines)A.push(P),A.push(_.defines[P]);return _.isRawShaderMaterial===!1&&(v(A,_),y(A,_),A.push(n.outputColorSpace)),A.push(_.customProgramCacheKey),A.join()}function v(_,A){_.push(A.precision),_.push(A.outputColorSpace),_.push(A.envMapMode),_.push(A.envMapCubeUVHeight),_.push(A.mapUv),_.push(A.alphaMapUv),_.push(A.lightMapUv),_.push(A.aoMapUv),_.push(A.bumpMapUv),_.push(A.normalMapUv),_.push(A.displacementMapUv),_.push(A.emissiveMapUv),_.push(A.metalnessMapUv),_.push(A.roughnessMapUv),_.push(A.anisotropyMapUv),_.push(A.clearcoatMapUv),_.push(A.clearcoatNormalMapUv),_.push(A.clearcoatRoughnessMapUv),_.push(A.iridescenceMapUv),_.push(A.iridescenceThicknessMapUv),_.push(A.sheenColorMapUv),_.push(A.sheenRoughnessMapUv),_.push(A.specularMapUv),_.push(A.specularColorMapUv),_.push(A.specularIntensityMapUv),_.push(A.transmissionMapUv),_.push(A.thicknessMapUv),_.push(A.combine),_.push(A.fogExp2),_.push(A.sizeAttenuation),_.push(A.morphTargetsCount),_.push(A.morphAttributeCount),_.push(A.numDirLights),_.push(A.numPointLights),_.push(A.numSpotLights),_.push(A.numSpotLightMaps),_.push(A.numHemiLights),_.push(A.numRectAreaLights),_.push(A.numDirLightShadows),_.push(A.numPointLightShadows),_.push(A.numSpotLightShadows),_.push(A.numSpotLightShadowsWithMaps),_.push(A.numLightProbes),_.push(A.shadowMapType),_.push(A.toneMapping),_.push(A.numClippingPlanes),_.push(A.numClipIntersection),_.push(A.depthPacking)}function y(_,A){o.disableAll(),A.instancing&&o.enable(0),A.instancingColor&&o.enable(1),A.instancingMorph&&o.enable(2),A.matcap&&o.enable(3),A.envMap&&o.enable(4),A.normalMapObjectSpace&&o.enable(5),A.normalMapTangentSpace&&o.enable(6),A.clearcoat&&o.enable(7),A.iridescence&&o.enable(8),A.alphaTest&&o.enable(9),A.vertexColors&&o.enable(10),A.vertexAlphas&&o.enable(11),A.vertexUv1s&&o.enable(12),A.vertexUv2s&&o.enable(13),A.vertexUv3s&&o.enable(14),A.vertexTangents&&o.enable(15),A.anisotropy&&o.enable(16),A.alphaHash&&o.enable(17),A.batching&&o.enable(18),A.dispersion&&o.enable(19),A.batchingColor&&o.enable(20),A.gradientMap&&o.enable(21),_.push(o.mask),o.disableAll(),A.fog&&o.enable(0),A.useFog&&o.enable(1),A.flatShading&&o.enable(2),A.logarithmicDepthBuffer&&o.enable(3),A.reversedDepthBuffer&&o.enable(4),A.skinning&&o.enable(5),A.morphTargets&&o.enable(6),A.morphNormals&&o.enable(7),A.morphColors&&o.enable(8),A.premultipliedAlpha&&o.enable(9),A.shadowMapEnabled&&o.enable(10),A.doubleSided&&o.enable(11),A.flipSided&&o.enable(12),A.useDepthPacking&&o.enable(13),A.dithering&&o.enable(14),A.transmission&&o.enable(15),A.sheen&&o.enable(16),A.opaque&&o.enable(17),A.pointsUvs&&o.enable(18),A.decodeVideoTexture&&o.enable(19),A.decodeVideoTextureEmissive&&o.enable(20),A.alphaToCoverage&&o.enable(21),_.push(o.mask)}function b(_){let A=m[_.type],P;if(A){let T=ls[A];P=Rm.clone(T.uniforms)}else P=_.uniforms;return P}function S(_,A){let P=d.get(A);return P!==void 0?++P.usedTimes:(P=new V3(n,A,_,r),f.push(P),d.set(A,P)),P}function M(_){if(--_.usedTimes===0){let A=f.indexOf(_);f[A]=f[f.length-1],f.pop(),d.delete(_.cacheKey),_.destroy()}}function E(_){l.remove(_)}function R(){l.dispose()}return{getParameters:g,getProgramCacheKey:u,getUniforms:b,acquireProgram:S,releaseProgram:M,releaseShaderCache:E,programs:f,dispose:R}}function q3(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function X3(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Km(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Qm(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(d,h,p,m,x,g){let u=n[e];return u===void 0?(u={id:d.id,object:d,geometry:h,material:p,groupOrder:m,renderOrder:d.renderOrder,z:x,group:g},n[e]=u):(u.id=d.id,u.object=d,u.geometry=h,u.material=p,u.groupOrder=m,u.renderOrder=d.renderOrder,u.z=x,u.group=g),e++,u}function o(d,h,p,m,x,g){let u=a(d,h,p,m,x,g);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(d,h,p,m,x,g){let u=a(d,h,p,m,x,g);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(d,h){t.length>1&&t.sort(d||X3),i.length>1&&i.sort(h||Km),s.length>1&&s.sort(h||Km)}function f(){for(let d=e,h=n.length;d<h;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:f,sort:c}}function $3(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new Qm,n.set(i,[a])):s>=r.length?(a=new Qm,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function j3(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new V,color:new Ze};break;case"SpotLight":t={position:new V,direction:new V,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new V,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new V,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new V,halfWidth:new V,halfHeight:new V};break}return n[e.id]=t,t}}}function Y3(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Z3=0;function J3(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function K3(n){let e=new j3,t=Y3(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new V);let s=new V,r=new bt,a=new bt;function o(c){let f=0,d=0,h=0;for(let _=0;_<9;_++)i.probe[_].set(0,0,0);let p=0,m=0,x=0,g=0,u=0,v=0,y=0,b=0,S=0,M=0,E=0;c.sort(J3);for(let _=0,A=c.length;_<A;_++){let P=c[_],T=P.color,I=P.intensity,N=P.distance,D=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===Hr?D=P.shadow.map.texture:D=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)f+=T.r*I,d+=T.g*I,h+=T.b*I;else if(P.isLightProbe){for(let H=0;H<9;H++)i.probe[H].addScaledVector(P.sh.coefficients[H],I);E++}else if(P.isDirectionalLight){let H=e.get(P);if(H.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let k=P.shadow,B=t.get(P);B.shadowIntensity=k.intensity,B.shadowBias=k.bias,B.shadowNormalBias=k.normalBias,B.shadowRadius=k.radius,B.shadowMapSize=k.mapSize,i.directionalShadow[p]=B,i.directionalShadowMap[p]=D,i.directionalShadowMatrix[p]=P.shadow.matrix,v++}i.directional[p]=H,p++}else if(P.isSpotLight){let H=e.get(P);H.position.setFromMatrixPosition(P.matrixWorld),H.color.copy(T).multiplyScalar(I),H.distance=N,H.coneCos=Math.cos(P.angle),H.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),H.decay=P.decay,i.spot[x]=H;let k=P.shadow;if(P.map&&(i.spotLightMap[S]=P.map,S++,k.updateMatrices(P),P.castShadow&&M++),i.spotLightMatrix[x]=k.matrix,P.castShadow){let B=t.get(P);B.shadowIntensity=k.intensity,B.shadowBias=k.bias,B.shadowNormalBias=k.normalBias,B.shadowRadius=k.radius,B.shadowMapSize=k.mapSize,i.spotShadow[x]=B,i.spotShadowMap[x]=D,b++}x++}else if(P.isRectAreaLight){let H=e.get(P);H.color.copy(T).multiplyScalar(I),H.halfWidth.set(P.width*.5,0,0),H.halfHeight.set(0,P.height*.5,0),i.rectArea[g]=H,g++}else if(P.isPointLight){let H=e.get(P);if(H.color.copy(P.color).multiplyScalar(P.intensity),H.distance=P.distance,H.decay=P.decay,P.castShadow){let k=P.shadow,B=t.get(P);B.shadowIntensity=k.intensity,B.shadowBias=k.bias,B.shadowNormalBias=k.normalBias,B.shadowRadius=k.radius,B.shadowMapSize=k.mapSize,B.shadowCameraNear=k.camera.near,B.shadowCameraFar=k.camera.far,i.pointShadow[m]=B,i.pointShadowMap[m]=D,i.pointShadowMatrix[m]=P.shadow.matrix,y++}i.point[m]=H,m++}else if(P.isHemisphereLight){let H=e.get(P);H.skyColor.copy(P.color).multiplyScalar(I),H.groundColor.copy(P.groundColor).multiplyScalar(I),i.hemi[u]=H,u++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=We.LTC_FLOAT_1,i.rectAreaLTC2=We.LTC_FLOAT_2):(i.rectAreaLTC1=We.LTC_HALF_1,i.rectAreaLTC2=We.LTC_HALF_2)),i.ambient[0]=f,i.ambient[1]=d,i.ambient[2]=h;let R=i.hash;(R.directionalLength!==p||R.pointLength!==m||R.spotLength!==x||R.rectAreaLength!==g||R.hemiLength!==u||R.numDirectionalShadows!==v||R.numPointShadows!==y||R.numSpotShadows!==b||R.numSpotMaps!==S||R.numLightProbes!==E)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=g,i.point.length=m,i.hemi.length=u,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=b+S-M,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=E,R.directionalLength=p,R.pointLength=m,R.spotLength=x,R.rectAreaLength=g,R.hemiLength=u,R.numDirectionalShadows=v,R.numPointShadows=y,R.numSpotShadows=b,R.numSpotMaps=S,R.numLightProbes=E,i.version=Z3++)}function l(c,f){let d=0,h=0,p=0,m=0,x=0,g=f.matrixWorldInverse;for(let u=0,v=c.length;u<v;u++){let y=c[u];if(y.isDirectionalLight){let b=i.directional[d];b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(g),d++}else if(y.isSpotLight){let b=i.spot[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let b=i.rectArea[m];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),m++}else if(y.isPointLight){let b=i.point[h];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),h++}else if(y.isHemisphereLight){let b=i.hemi[x];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:i}}function eg(n){let e=new K3(n),t=[],i=[];function s(f){c.camera=f,t.length=0,i.length=0}function r(f){t.push(f)}function a(f){i.push(f)}function o(){e.setup(t)}function l(f){e.setupView(t,f)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Q3(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new eg(n),e.set(s,[o])):r>=a.length?(o=new eg(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var e_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,t_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,n_=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],i_=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],tg=new bt,xl=new V,vp=new V;function s_(n,e,t){let i=new Pa,s=new Re,r=new Re,a=new Ht,o=new Oc,l=new zc,c={},f=t.maxTextureSize,d={[Rs]:wn,[wn]:Rs,[Ft]:Ft},h=new Ut({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Re},radius:{value:4}},vertexShader:e_,fragmentShader:t_}),p=h.clone();p.defines.HORIZONTAL_PASS=1;let m=new at;m.setAttribute("position",new dn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new dt(m,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zr;let u=this.type;this.render=function(M,E,R){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;M.type===Ua&&(rt("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),M.type=zr);let _=n.getRenderTarget(),A=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),T=n.state;T.setBlending(rs),T.buffers.depth.getReversed()===!0?T.buffers.color.setClear(0,0,0,0):T.buffers.color.setClear(1,1,1,1),T.buffers.depth.setTest(!0),T.setScissorTest(!1);let I=u!==this.type;I&&E.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(D=>D.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,D=M.length;N<D;N++){let H=M[N],k=H.shadow;if(k===void 0){rt("WebGLShadowMap:",H,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let B=k.getFrameExtents();if(s.multiply(B),r.copy(k.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/B.x),s.x=r.x*B.x,k.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/B.y),s.y=r.y*B.y,k.mapSize.y=r.y)),k.map===null||I===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Oa){if(H.isPointLight){rt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new ei(s.x,s.y,{format:Hr,type:as,minFilter:Kt,magFilter:Kt,generateMipmaps:!1}),k.map.texture.name=H.name+".shadowMap",k.map.depthTexture=new er(s.x,s.y,Ei),k.map.depthTexture.name=H.name+".shadowMapDepth",k.map.depthTexture.format=is,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=vn,k.map.depthTexture.magFilter=vn}else{H.isPointLight?(k.map=new Bo(s.x),k.map.depthTexture=new Ic(s.x,Zi)):(k.map=new ei(s.x,s.y),k.map.depthTexture=new er(s.x,s.y,Zi)),k.map.depthTexture.name=H.name+".shadowMap",k.map.depthTexture.format=is;let W=n.state.buffers.depth.getReversed();this.type===zr?(k.map.depthTexture.compareFunction=W?Yd:jd,k.map.depthTexture.minFilter=Kt,k.map.depthTexture.magFilter=Kt):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=vn,k.map.depthTexture.magFilter=vn)}k.camera.updateProjectionMatrix()}let Q=k.map.isWebGLCubeRenderTarget?6:1;for(let W=0;W<Q;W++){if(k.map.isWebGLCubeRenderTarget)n.setRenderTarget(k.map,W),n.clear();else{W===0&&(n.setRenderTarget(k.map),n.clear());let ae=k.getViewport(W);a.set(r.x*ae.x,r.y*ae.y,r.x*ae.z,r.y*ae.w),T.viewport(a)}if(H.isPointLight){let ae=k.camera,ie=k.matrix,re=H.distance||ae.far;re!==ae.far&&(ae.far=re,ae.updateProjectionMatrix()),xl.setFromMatrixPosition(H.matrixWorld),ae.position.copy(xl),vp.copy(ae.position),vp.add(n_[W]),ae.up.copy(i_[W]),ae.lookAt(vp),ae.updateMatrixWorld(),ie.makeTranslation(-xl.x,-xl.y,-xl.z),tg.multiplyMatrices(ae.projectionMatrix,ae.matrixWorldInverse),k._frustum.setFromProjectionMatrix(tg,ae.coordinateSystem,ae.reversedDepth)}else k.updateMatrices(H);i=k.getFrustum(),b(E,R,k.camera,H,this.type)}k.isPointLightShadow!==!0&&this.type===Oa&&v(k,R),k.needsUpdate=!1}u=this.type,g.needsUpdate=!1,n.setRenderTarget(_,A,P)};function v(M,E){let R=e.update(x);h.defines.VSM_SAMPLES!==M.blurSamples&&(h.defines.VSM_SAMPLES=M.blurSamples,p.defines.VSM_SAMPLES=M.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new ei(s.x,s.y,{format:Hr,type:as})),h.uniforms.shadow_pass.value=M.map.depthTexture,h.uniforms.resolution.value=M.mapSize,h.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(E,null,R,h,x,null),p.uniforms.shadow_pass.value=M.mapPass.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(E,null,R,p,x,null)}function y(M,E,R,_){let A=null,P=R.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)A=P;else if(A=R.isPointLight===!0?l:o,n.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let T=A.uuid,I=E.uuid,N=c[T];N===void 0&&(N={},c[T]=N);let D=N[I];D===void 0&&(D=A.clone(),N[I]=D,E.addEventListener("dispose",S)),A=D}if(A.visible=E.visible,A.wireframe=E.wireframe,_===Oa?A.side=E.shadowSide!==null?E.shadowSide:E.side:A.side=E.shadowSide!==null?E.shadowSide:d[E.side],A.alphaMap=E.alphaMap,A.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,A.map=E.map,A.clipShadows=E.clipShadows,A.clippingPlanes=E.clippingPlanes,A.clipIntersection=E.clipIntersection,A.displacementMap=E.displacementMap,A.displacementScale=E.displacementScale,A.displacementBias=E.displacementBias,A.wireframeLinewidth=E.wireframeLinewidth,A.linewidth=E.linewidth,R.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let T=n.properties.get(A);T.light=R}return A}function b(M,E,R,_,A){if(M.visible===!1)return;if(M.layers.test(E.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&A===Oa)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,M.matrixWorld);let I=e.update(M),N=M.material;if(Array.isArray(N)){let D=I.groups;for(let H=0,k=D.length;H<k;H++){let B=D[H],Q=N[B.materialIndex];if(Q&&Q.visible){let W=y(M,Q,_,A);M.onBeforeShadow(n,M,E,R,I,W,B),n.renderBufferDirect(R,null,I,W,M,B),M.onAfterShadow(n,M,E,R,I,W,B)}}}else if(N.visible){let D=y(M,N,_,A);M.onBeforeShadow(n,M,E,R,I,D,null),n.renderBufferDirect(R,null,I,D,M,null),M.onAfterShadow(n,M,E,R,I,D,null)}}let T=M.children;for(let I=0,N=T.length;I<N;I++)b(T[I],E,R,_,A)}function S(M){M.target.removeEventListener("dispose",S);for(let R in c){let _=c[R],A=M.target.uuid;A in _&&(_[A].dispose(),delete _[A])}}}var r_={[ed]:td,[nd]:rd,[id]:ad,[Pr]:sd,[td]:ed,[rd]:nd,[ad]:id,[sd]:Pr};function a_(n,e){function t(){let Y=!1,we=new Ht,ue=null,Ce=new Ht(0,0,0,0);return{setMask:function(Se){ue!==Se&&!Y&&(n.colorMask(Se,Se,Se,Se),ue=Se)},setLocked:function(Se){Y=Se},setClear:function(Se,ye,Ie,it,_e){_e===!0&&(Se*=it,ye*=it,Ie*=it),we.set(Se,ye,Ie,it),Ce.equals(we)===!1&&(n.clearColor(Se,ye,Ie,it),Ce.copy(we))},reset:function(){Y=!1,ue=null,Ce.set(-1,0,0,0)}}}function i(){let Y=!1,we=!1,ue=null,Ce=null,Se=null;return{setReversed:function(ye){if(we!==ye){let Ie=e.get("EXT_clip_control");ye?Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.ZERO_TO_ONE_EXT):Ie.clipControlEXT(Ie.LOWER_LEFT_EXT,Ie.NEGATIVE_ONE_TO_ONE_EXT),we=ye;let it=Se;Se=null,this.setClear(it)}},getReversed:function(){return we},setTest:function(ye){ye?fe(n.DEPTH_TEST):X(n.DEPTH_TEST)},setMask:function(ye){ue!==ye&&!Y&&(n.depthMask(ye),ue=ye)},setFunc:function(ye){if(we&&(ye=r_[ye]),Ce!==ye){switch(ye){case ed:n.depthFunc(n.NEVER);break;case td:n.depthFunc(n.ALWAYS);break;case nd:n.depthFunc(n.LESS);break;case Pr:n.depthFunc(n.LEQUAL);break;case id:n.depthFunc(n.EQUAL);break;case sd:n.depthFunc(n.GEQUAL);break;case rd:n.depthFunc(n.GREATER);break;case ad:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Ce=ye}},setLocked:function(ye){Y=ye},setClear:function(ye){Se!==ye&&(we&&(ye=1-ye),n.clearDepth(ye),Se=ye)},reset:function(){Y=!1,ue=null,Ce=null,Se=null,we=!1}}}function s(){let Y=!1,we=null,ue=null,Ce=null,Se=null,ye=null,Ie=null,it=null,_e=null;return{setTest:function(He){Y||(He?fe(n.STENCIL_TEST):X(n.STENCIL_TEST))},setMask:function(He){we!==He&&!Y&&(n.stencilMask(He),we=He)},setFunc:function(He,Je,Et){(ue!==He||Ce!==Je||Se!==Et)&&(n.stencilFunc(He,Je,Et),ue=He,Ce=Je,Se=Et)},setOp:function(He,Je,Et){(ye!==He||Ie!==Je||it!==Et)&&(n.stencilOp(He,Je,Et),ye=He,Ie=Je,it=Et)},setLocked:function(He){Y=He},setClear:function(He){_e!==He&&(n.clearStencil(He),_e=He)},reset:function(){Y=!1,we=null,ue=null,Ce=null,Se=null,ye=null,Ie=null,it=null,_e=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,f={},d={},h=new WeakMap,p=[],m=null,x=!1,g=null,u=null,v=null,y=null,b=null,S=null,M=null,E=new Ze(0,0,0),R=0,_=!1,A=null,P=null,T=null,I=null,N=null,D=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,k=0,B=n.getParameter(n.VERSION);B.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(B)[1]),H=k>=1):B.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),H=k>=2);let Q=null,W={},ae=n.getParameter(n.SCISSOR_BOX),ie=n.getParameter(n.VIEWPORT),re=new Ht().fromArray(ae),De=new Ht().fromArray(ie);function Ue(Y,we,ue,Ce){let Se=new Uint8Array(4),ye=n.createTexture();n.bindTexture(Y,ye),n.texParameteri(Y,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(Y,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ie=0;Ie<ue;Ie++)Y===n.TEXTURE_3D||Y===n.TEXTURE_2D_ARRAY?n.texImage3D(we,0,n.RGBA,1,1,Ce,0,n.RGBA,n.UNSIGNED_BYTE,Se):n.texImage2D(we+Ie,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Se);return ye}let K={};K[n.TEXTURE_2D]=Ue(n.TEXTURE_2D,n.TEXTURE_2D,1),K[n.TEXTURE_CUBE_MAP]=Ue(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[n.TEXTURE_2D_ARRAY]=Ue(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),K[n.TEXTURE_3D]=Ue(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),fe(n.DEPTH_TEST),a.setFunc(Pr),le(!1),pe(Bh),fe(n.CULL_FACE),q(rs);function fe(Y){f[Y]!==!0&&(n.enable(Y),f[Y]=!0)}function X(Y){f[Y]!==!1&&(n.disable(Y),f[Y]=!1)}function j(Y,we){return d[Y]!==we?(n.bindFramebuffer(Y,we),d[Y]=we,Y===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=we),Y===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=we),!0):!1}function te(Y,we){let ue=p,Ce=!1;if(Y){ue=h.get(we),ue===void 0&&(ue=[],h.set(we,ue));let Se=Y.textures;if(ue.length!==Se.length||ue[0]!==n.COLOR_ATTACHMENT0){for(let ye=0,Ie=Se.length;ye<Ie;ye++)ue[ye]=n.COLOR_ATTACHMENT0+ye;ue.length=Se.length,Ce=!0}}else ue[0]!==n.BACK&&(ue[0]=n.BACK,Ce=!0);Ce&&n.drawBuffers(ue)}function he(Y){return m!==Y?(n.useProgram(Y),m=Y,!0):!1}let J={[Ks]:n.FUNC_ADD,[Q0]:n.FUNC_SUBTRACT,[em]:n.FUNC_REVERSE_SUBTRACT};J[tm]=n.MIN,J[nm]=n.MAX;let de={[im]:n.ZERO,[sm]:n.ONE,[rm]:n.SRC_COLOR,[bc]:n.SRC_ALPHA,[fm]:n.SRC_ALPHA_SATURATE,[cm]:n.DST_COLOR,[om]:n.DST_ALPHA,[am]:n.ONE_MINUS_SRC_COLOR,[wc]:n.ONE_MINUS_SRC_ALPHA,[dm]:n.ONE_MINUS_DST_COLOR,[lm]:n.ONE_MINUS_DST_ALPHA,[hm]:n.CONSTANT_COLOR,[pm]:n.ONE_MINUS_CONSTANT_COLOR,[Kc]:n.CONSTANT_ALPHA,[Qc]:n.ONE_MINUS_CONSTANT_ALPHA};function q(Y,we,ue,Ce,Se,ye,Ie,it,_e,He){if(Y===rs){x===!0&&(X(n.BLEND),x=!1);return}if(x===!1&&(fe(n.BLEND),x=!0),Y!==Jc){if(Y!==g||He!==_){if((u!==Ks||b!==Ks)&&(n.blendEquation(n.FUNC_ADD),u=Ks,b=Ks),He)switch(Y){case Cs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Mi:n.blendFunc(n.ONE,n.ONE);break;case Hh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Vh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:lt("WebGLState: Invalid blending: ",Y);break}else switch(Y){case Cs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Mi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Hh:lt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Vh:lt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:lt("WebGLState: Invalid blending: ",Y);break}v=null,y=null,S=null,M=null,E.set(0,0,0),R=0,g=Y,_=He}return}Se=Se||we,ye=ye||ue,Ie=Ie||Ce,(we!==u||Se!==b)&&(n.blendEquationSeparate(J[we],J[Se]),u=we,b=Se),(ue!==v||Ce!==y||ye!==S||Ie!==M)&&(n.blendFuncSeparate(de[ue],de[Ce],de[ye],de[Ie]),v=ue,y=Ce,S=ye,M=Ie),(it.equals(E)===!1||_e!==R)&&(n.blendColor(it.r,it.g,it.b,_e),E.copy(it),R=_e),g=Y,_=!1}function Z(Y,we){Y.side===Ft?X(n.CULL_FACE):fe(n.CULL_FACE);let ue=Y.side===wn;we&&(ue=!ue),le(ue),Y.blending===Cs&&Y.transparent===!1?q(rs):q(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha),a.setFunc(Y.depthFunc),a.setTest(Y.depthTest),a.setMask(Y.depthWrite),r.setMask(Y.colorWrite);let Ce=Y.stencilWrite;o.setTest(Ce),Ce&&(o.setMask(Y.stencilWriteMask),o.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask),o.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)),ke(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits),Y.alphaToCoverage===!0?fe(n.SAMPLE_ALPHA_TO_COVERAGE):X(n.SAMPLE_ALPHA_TO_COVERAGE)}function le(Y){A!==Y&&(Y?n.frontFace(n.CW):n.frontFace(n.CCW),A=Y)}function pe(Y){Y!==J0?(fe(n.CULL_FACE),Y!==P&&(Y===Bh?n.cullFace(n.BACK):Y===K0?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):X(n.CULL_FACE),P=Y}function z(Y){Y!==T&&(H&&n.lineWidth(Y),T=Y)}function ke(Y,we,ue){Y?(fe(n.POLYGON_OFFSET_FILL),(I!==we||N!==ue)&&(n.polygonOffset(we,ue),I=we,N=ue)):X(n.POLYGON_OFFSET_FILL)}function ve(Y){Y?fe(n.SCISSOR_TEST):X(n.SCISSOR_TEST)}function Ee(Y){Y===void 0&&(Y=n.TEXTURE0+D-1),Q!==Y&&(n.activeTexture(Y),Q=Y)}function $(Y,we,ue){ue===void 0&&(Q===null?ue=n.TEXTURE0+D-1:ue=Q);let Ce=W[ue];Ce===void 0&&(Ce={type:void 0,texture:void 0},W[ue]=Ce),(Ce.type!==Y||Ce.texture!==we)&&(Q!==ue&&(n.activeTexture(ue),Q=ue),n.bindTexture(Y,we||K[Y]),Ce.type=Y,Ce.texture=we)}function L(){let Y=W[Q];Y!==void 0&&Y.type!==void 0&&(n.bindTexture(Y.type,null),Y.type=void 0,Y.texture=void 0)}function C(){try{n.compressedTexImage2D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function G(){try{n.compressedTexImage3D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function se(){try{n.texSubImage2D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function xe(){try{n.texSubImage3D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function oe(){try{n.compressedTexSubImage2D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function Oe(){try{n.compressedTexSubImage3D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function Te(){try{n.texStorage2D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function ze(){try{n.texStorage3D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function $e(){try{n.texImage2D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function Me(){try{n.texImage3D(...arguments)}catch(Y){lt("WebGLState:",Y)}}function Pe(Y){re.equals(Y)===!1&&(n.scissor(Y.x,Y.y,Y.z,Y.w),re.copy(Y))}function Fe(Y){De.equals(Y)===!1&&(n.viewport(Y.x,Y.y,Y.z,Y.w),De.copy(Y))}function je(Y,we){let ue=c.get(we);ue===void 0&&(ue=new WeakMap,c.set(we,ue));let Ce=ue.get(Y);Ce===void 0&&(Ce=n.getUniformBlockIndex(we,Y.name),ue.set(Y,Ce))}function Ne(Y,we){let Ce=c.get(we).get(Y);l.get(we)!==Ce&&(n.uniformBlockBinding(we,Ce,Y.__bindingPointIndex),l.set(we,Ce))}function Ke(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),f={},Q=null,W={},d={},h=new WeakMap,p=[],m=null,x=!1,g=null,u=null,v=null,y=null,b=null,S=null,M=null,E=new Ze(0,0,0),R=0,_=!1,A=null,P=null,T=null,I=null,N=null,re.set(0,0,n.canvas.width,n.canvas.height),De.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:fe,disable:X,bindFramebuffer:j,drawBuffers:te,useProgram:he,setBlending:q,setMaterial:Z,setFlipSided:le,setCullFace:pe,setLineWidth:z,setPolygonOffset:ke,setScissorTest:ve,activeTexture:Ee,bindTexture:$,unbindTexture:L,compressedTexImage2D:C,compressedTexImage3D:G,texImage2D:$e,texImage3D:Me,updateUBOMapping:je,uniformBlockBinding:Ne,texStorage2D:Te,texStorage3D:ze,texSubImage2D:se,texSubImage3D:xe,compressedTexSubImage2D:oe,compressedTexSubImage3D:Oe,scissor:Pe,viewport:Fe,reset:Ke}}function o_(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Re,f=new WeakMap,d,h=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(L,C){return p?new OffscreenCanvas(L,C):Sa("canvas")}function x(L,C,G){let se=1,xe=$(L);if((xe.width>G||xe.height>G)&&(se=G/Math.max(xe.width,xe.height)),se<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let oe=Math.floor(se*xe.width),Oe=Math.floor(se*xe.height);d===void 0&&(d=m(oe,Oe));let Te=C?m(oe,Oe):d;return Te.width=oe,Te.height=Oe,Te.getContext("2d").drawImage(L,0,0,oe,Oe),rt("WebGLRenderer: Texture has been resized from ("+xe.width+"x"+xe.height+") to ("+oe+"x"+Oe+")."),Te}else return"data"in L&&rt("WebGLRenderer: Image in DataTexture is too big ("+xe.width+"x"+xe.height+")."),L;return L}function g(L){return L.generateMipmaps}function u(L){n.generateMipmap(L)}function v(L){return L.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?n.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(L,C,G,se,xe=!1){if(L!==null){if(n[L]!==void 0)return n[L];rt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let oe=C;if(C===n.RED&&(G===n.FLOAT&&(oe=n.R32F),G===n.HALF_FLOAT&&(oe=n.R16F),G===n.UNSIGNED_BYTE&&(oe=n.R8)),C===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(oe=n.R8UI),G===n.UNSIGNED_SHORT&&(oe=n.R16UI),G===n.UNSIGNED_INT&&(oe=n.R32UI),G===n.BYTE&&(oe=n.R8I),G===n.SHORT&&(oe=n.R16I),G===n.INT&&(oe=n.R32I)),C===n.RG&&(G===n.FLOAT&&(oe=n.RG32F),G===n.HALF_FLOAT&&(oe=n.RG16F),G===n.UNSIGNED_BYTE&&(oe=n.RG8)),C===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(oe=n.RG8UI),G===n.UNSIGNED_SHORT&&(oe=n.RG16UI),G===n.UNSIGNED_INT&&(oe=n.RG32UI),G===n.BYTE&&(oe=n.RG8I),G===n.SHORT&&(oe=n.RG16I),G===n.INT&&(oe=n.RG32I)),C===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(oe=n.RGB8UI),G===n.UNSIGNED_SHORT&&(oe=n.RGB16UI),G===n.UNSIGNED_INT&&(oe=n.RGB32UI),G===n.BYTE&&(oe=n.RGB8I),G===n.SHORT&&(oe=n.RGB16I),G===n.INT&&(oe=n.RGB32I)),C===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(oe=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(oe=n.RGBA16UI),G===n.UNSIGNED_INT&&(oe=n.RGBA32UI),G===n.BYTE&&(oe=n.RGBA8I),G===n.SHORT&&(oe=n.RGBA16I),G===n.INT&&(oe=n.RGBA32I)),C===n.RGB&&(G===n.UNSIGNED_INT_5_9_9_9_REV&&(oe=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(oe=n.R11F_G11F_B10F)),C===n.RGBA){let Oe=xe?ko:At.getTransfer(se);G===n.FLOAT&&(oe=n.RGBA32F),G===n.HALF_FLOAT&&(oe=n.RGBA16F),G===n.UNSIGNED_BYTE&&(oe=Oe===Nt?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT_4_4_4_4&&(oe=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(oe=n.RGB5_A1)}return(oe===n.R16F||oe===n.R32F||oe===n.RG16F||oe===n.RG32F||oe===n.RGBA16F||oe===n.RGBA32F)&&e.get("EXT_color_buffer_float"),oe}function b(L,C){let G;return L?C===null||C===Zi||C===Ba?G=n.DEPTH24_STENCIL8:C===Ei?G=n.DEPTH32F_STENCIL8:C===za&&(G=n.DEPTH24_STENCIL8,rt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===Zi||C===Ba?G=n.DEPTH_COMPONENT24:C===Ei?G=n.DEPTH_COMPONENT32F:C===za&&(G=n.DEPTH_COMPONENT16),G}function S(L,C){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==vn&&L.minFilter!==Kt?Math.log2(Math.max(C.width,C.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?C.mipmaps.length:1}function M(L){let C=L.target;C.removeEventListener("dispose",M),R(C),C.isVideoTexture&&f.delete(C)}function E(L){let C=L.target;C.removeEventListener("dispose",E),A(C)}function R(L){let C=i.get(L);if(C.__webglInit===void 0)return;let G=L.source,se=h.get(G);if(se){let xe=se[C.__cacheKey];xe.usedTimes--,xe.usedTimes===0&&_(L),Object.keys(se).length===0&&h.delete(G)}i.remove(L)}function _(L){let C=i.get(L);n.deleteTexture(C.__webglTexture);let G=L.source,se=h.get(G);delete se[C.__cacheKey],a.memory.textures--}function A(L){let C=i.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),i.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(C.__webglFramebuffer[se]))for(let xe=0;xe<C.__webglFramebuffer[se].length;xe++)n.deleteFramebuffer(C.__webglFramebuffer[se][xe]);else n.deleteFramebuffer(C.__webglFramebuffer[se]);C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer[se])}else{if(Array.isArray(C.__webglFramebuffer))for(let se=0;se<C.__webglFramebuffer.length;se++)n.deleteFramebuffer(C.__webglFramebuffer[se]);else n.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&n.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let se=0;se<C.__webglColorRenderbuffer.length;se++)C.__webglColorRenderbuffer[se]&&n.deleteRenderbuffer(C.__webglColorRenderbuffer[se]);C.__webglDepthRenderbuffer&&n.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let G=L.textures;for(let se=0,xe=G.length;se<xe;se++){let oe=i.get(G[se]);oe.__webglTexture&&(n.deleteTexture(oe.__webglTexture),a.memory.textures--),i.remove(G[se])}i.remove(L)}let P=0;function T(){P=0}function I(){let L=P;return L>=s.maxTextures&&rt("WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),P+=1,L}function N(L){let C=[];return C.push(L.wrapS),C.push(L.wrapT),C.push(L.wrapR||0),C.push(L.magFilter),C.push(L.minFilter),C.push(L.anisotropy),C.push(L.internalFormat),C.push(L.format),C.push(L.type),C.push(L.generateMipmaps),C.push(L.premultiplyAlpha),C.push(L.flipY),C.push(L.unpackAlignment),C.push(L.colorSpace),C.join()}function D(L,C){let G=i.get(L);if(L.isVideoTexture&&ve(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&G.__version!==L.version){let se=L.image;if(se===null)rt("WebGLRenderer: Texture marked for update but no image data found.");else if(se.complete===!1)rt("WebGLRenderer: Texture marked for update but image is incomplete");else{K(G,L,C);return}}else L.isExternalTexture&&(G.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+C)}function H(L,C){let G=i.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){K(G,L,C);return}else L.isExternalTexture&&(G.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+C)}function k(L,C){let G=i.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&G.__version!==L.version){K(G,L,C);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+C)}function B(L,C){let G=i.get(L);if(L.isCubeDepthTexture!==!0&&L.version>0&&G.__version!==L.version){fe(G,L,C);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+C)}let Q={[Is]:n.REPEAT,[vi]:n.CLAMP_TO_EDGE,[_c]:n.MIRRORED_REPEAT},W={[vn]:n.NEAREST,[gm]:n.NEAREST_MIPMAP_NEAREST,[dl]:n.NEAREST_MIPMAP_LINEAR,[Kt]:n.LINEAR,[cd]:n.LINEAR_MIPMAP_NEAREST,[Si]:n.LINEAR_MIPMAP_LINEAR},ae={[ym]:n.NEVER,[Sm]:n.ALWAYS,[bm]:n.LESS,[jd]:n.LEQUAL,[wm]:n.EQUAL,[Yd]:n.GEQUAL,[_m]:n.GREATER,[Mm]:n.NOTEQUAL};function ie(L,C){if(C.type===Ei&&e.has("OES_texture_float_linear")===!1&&(C.magFilter===Kt||C.magFilter===cd||C.magFilter===dl||C.magFilter===Si||C.minFilter===Kt||C.minFilter===cd||C.minFilter===dl||C.minFilter===Si)&&rt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(L,n.TEXTURE_WRAP_S,Q[C.wrapS]),n.texParameteri(L,n.TEXTURE_WRAP_T,Q[C.wrapT]),(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)&&n.texParameteri(L,n.TEXTURE_WRAP_R,Q[C.wrapR]),n.texParameteri(L,n.TEXTURE_MAG_FILTER,W[C.magFilter]),n.texParameteri(L,n.TEXTURE_MIN_FILTER,W[C.minFilter]),C.compareFunction&&(n.texParameteri(L,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(L,n.TEXTURE_COMPARE_FUNC,ae[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===vn||C.minFilter!==dl&&C.minFilter!==Si||C.type===Ei&&e.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||i.get(C).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(L,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,s.getMaxAnisotropy())),i.get(C).__currentAnisotropy=C.anisotropy}}}function re(L,C){let G=!1;L.__webglInit===void 0&&(L.__webglInit=!0,C.addEventListener("dispose",M));let se=C.source,xe=h.get(se);xe===void 0&&(xe={},h.set(se,xe));let oe=N(C);if(oe!==L.__cacheKey){xe[oe]===void 0&&(xe[oe]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),xe[oe].usedTimes++;let Oe=xe[L.__cacheKey];Oe!==void 0&&(xe[L.__cacheKey].usedTimes--,Oe.usedTimes===0&&_(C)),L.__cacheKey=oe,L.__webglTexture=xe[oe].texture}return G}function De(L,C,G){return Math.floor(Math.floor(L/G)/C)}function Ue(L,C,G,se){let oe=L.updateRanges;if(oe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,C.width,C.height,G,se,C.data);else{oe.sort((Me,Pe)=>Me.start-Pe.start);let Oe=0;for(let Me=1;Me<oe.length;Me++){let Pe=oe[Oe],Fe=oe[Me],je=Pe.start+Pe.count,Ne=De(Fe.start,C.width,4),Ke=De(Pe.start,C.width,4);Fe.start<=je+1&&Ne===Ke&&De(Fe.start+Fe.count-1,C.width,4)===Ne?Pe.count=Math.max(Pe.count,Fe.start+Fe.count-Pe.start):(++Oe,oe[Oe]=Fe)}oe.length=Oe+1;let Te=n.getParameter(n.UNPACK_ROW_LENGTH),ze=n.getParameter(n.UNPACK_SKIP_PIXELS),$e=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,C.width);for(let Me=0,Pe=oe.length;Me<Pe;Me++){let Fe=oe[Me],je=Math.floor(Fe.start/4),Ne=Math.ceil(Fe.count/4),Ke=je%C.width,Y=Math.floor(je/C.width),we=Ne,ue=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ke),n.pixelStorei(n.UNPACK_SKIP_ROWS,Y),t.texSubImage2D(n.TEXTURE_2D,0,Ke,Y,we,ue,G,se,C.data)}L.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,Te),n.pixelStorei(n.UNPACK_SKIP_PIXELS,ze),n.pixelStorei(n.UNPACK_SKIP_ROWS,$e)}}function K(L,C,G){let se=n.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(se=n.TEXTURE_2D_ARRAY),C.isData3DTexture&&(se=n.TEXTURE_3D);let xe=re(L,C),oe=C.source;t.bindTexture(se,L.__webglTexture,n.TEXTURE0+G);let Oe=i.get(oe);if(oe.version!==Oe.__version||xe===!0){t.activeTexture(n.TEXTURE0+G);let Te=At.getPrimaries(At.workingColorSpace),ze=C.colorSpace===ks?null:At.getPrimaries(C.colorSpace),$e=C.colorSpace===ks||Te===ze?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,$e);let Me=x(C.image,!1,s.maxTextureSize);Me=Ee(C,Me);let Pe=r.convert(C.format,C.colorSpace),Fe=r.convert(C.type),je=y(C.internalFormat,Pe,Fe,C.colorSpace,C.isVideoTexture);ie(se,C);let Ne,Ke=C.mipmaps,Y=C.isVideoTexture!==!0,we=Oe.__version===void 0||xe===!0,ue=oe.dataReady,Ce=S(C,Me);if(C.isDepthTexture)je=b(C.format===rr,C.type),we&&(Y?t.texStorage2D(n.TEXTURE_2D,1,je,Me.width,Me.height):t.texImage2D(n.TEXTURE_2D,0,je,Me.width,Me.height,0,Pe,Fe,null));else if(C.isDataTexture)if(Ke.length>0){Y&&we&&t.texStorage2D(n.TEXTURE_2D,Ce,je,Ke[0].width,Ke[0].height);for(let Se=0,ye=Ke.length;Se<ye;Se++)Ne=Ke[Se],Y?ue&&t.texSubImage2D(n.TEXTURE_2D,Se,0,0,Ne.width,Ne.height,Pe,Fe,Ne.data):t.texImage2D(n.TEXTURE_2D,Se,je,Ne.width,Ne.height,0,Pe,Fe,Ne.data);C.generateMipmaps=!1}else Y?(we&&t.texStorage2D(n.TEXTURE_2D,Ce,je,Me.width,Me.height),ue&&Ue(C,Me,Pe,Fe)):t.texImage2D(n.TEXTURE_2D,0,je,Me.width,Me.height,0,Pe,Fe,Me.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){Y&&we&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ce,je,Ke[0].width,Ke[0].height,Me.depth);for(let Se=0,ye=Ke.length;Se<ye;Se++)if(Ne=Ke[Se],C.format!==Ti)if(Pe!==null)if(Y){if(ue)if(C.layerUpdates.size>0){let Ie=hp(Ne.width,Ne.height,C.format,C.type);for(let it of C.layerUpdates){let _e=Ne.data.subarray(it*Ie/Ne.data.BYTES_PER_ELEMENT,(it+1)*Ie/Ne.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Se,0,0,it,Ne.width,Ne.height,1,Pe,_e)}C.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Se,0,0,0,Ne.width,Ne.height,Me.depth,Pe,Ne.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Se,je,Ne.width,Ne.height,Me.depth,0,Ne.data,0,0);else rt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Y?ue&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Se,0,0,0,Ne.width,Ne.height,Me.depth,Pe,Fe,Ne.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Se,je,Ne.width,Ne.height,Me.depth,0,Pe,Fe,Ne.data)}else{Y&&we&&t.texStorage2D(n.TEXTURE_2D,Ce,je,Ke[0].width,Ke[0].height);for(let Se=0,ye=Ke.length;Se<ye;Se++)Ne=Ke[Se],C.format!==Ti?Pe!==null?Y?ue&&t.compressedTexSubImage2D(n.TEXTURE_2D,Se,0,0,Ne.width,Ne.height,Pe,Ne.data):t.compressedTexImage2D(n.TEXTURE_2D,Se,je,Ne.width,Ne.height,0,Ne.data):rt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Y?ue&&t.texSubImage2D(n.TEXTURE_2D,Se,0,0,Ne.width,Ne.height,Pe,Fe,Ne.data):t.texImage2D(n.TEXTURE_2D,Se,je,Ne.width,Ne.height,0,Pe,Fe,Ne.data)}else if(C.isDataArrayTexture)if(Y){if(we&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ce,je,Me.width,Me.height,Me.depth),ue)if(C.layerUpdates.size>0){let Se=hp(Me.width,Me.height,C.format,C.type);for(let ye of C.layerUpdates){let Ie=Me.data.subarray(ye*Se/Me.data.BYTES_PER_ELEMENT,(ye+1)*Se/Me.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ye,Me.width,Me.height,1,Pe,Fe,Ie)}C.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Me.width,Me.height,Me.depth,Pe,Fe,Me.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,je,Me.width,Me.height,Me.depth,0,Pe,Fe,Me.data);else if(C.isData3DTexture)Y?(we&&t.texStorage3D(n.TEXTURE_3D,Ce,je,Me.width,Me.height,Me.depth),ue&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Me.width,Me.height,Me.depth,Pe,Fe,Me.data)):t.texImage3D(n.TEXTURE_3D,0,je,Me.width,Me.height,Me.depth,0,Pe,Fe,Me.data);else if(C.isFramebufferTexture){if(we)if(Y)t.texStorage2D(n.TEXTURE_2D,Ce,je,Me.width,Me.height);else{let Se=Me.width,ye=Me.height;for(let Ie=0;Ie<Ce;Ie++)t.texImage2D(n.TEXTURE_2D,Ie,je,Se,ye,0,Pe,Fe,null),Se>>=1,ye>>=1}}else if(Ke.length>0){if(Y&&we){let Se=$(Ke[0]);t.texStorage2D(n.TEXTURE_2D,Ce,je,Se.width,Se.height)}for(let Se=0,ye=Ke.length;Se<ye;Se++)Ne=Ke[Se],Y?ue&&t.texSubImage2D(n.TEXTURE_2D,Se,0,0,Pe,Fe,Ne):t.texImage2D(n.TEXTURE_2D,Se,je,Pe,Fe,Ne);C.generateMipmaps=!1}else if(Y){if(we){let Se=$(Me);t.texStorage2D(n.TEXTURE_2D,Ce,je,Se.width,Se.height)}ue&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Pe,Fe,Me)}else t.texImage2D(n.TEXTURE_2D,0,je,Pe,Fe,Me);g(C)&&u(se),Oe.__version=oe.version,C.onUpdate&&C.onUpdate(C)}L.__version=C.version}function fe(L,C,G){if(C.image.length!==6)return;let se=re(L,C),xe=C.source;t.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+G);let oe=i.get(xe);if(xe.version!==oe.__version||se===!0){t.activeTexture(n.TEXTURE0+G);let Oe=At.getPrimaries(At.workingColorSpace),Te=C.colorSpace===ks?null:At.getPrimaries(C.colorSpace),ze=C.colorSpace===ks||Oe===Te?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ze);let $e=C.isCompressedTexture||C.image[0].isCompressedTexture,Me=C.image[0]&&C.image[0].isDataTexture,Pe=[];for(let ye=0;ye<6;ye++)!$e&&!Me?Pe[ye]=x(C.image[ye],!0,s.maxCubemapSize):Pe[ye]=Me?C.image[ye].image:C.image[ye],Pe[ye]=Ee(C,Pe[ye]);let Fe=Pe[0],je=r.convert(C.format,C.colorSpace),Ne=r.convert(C.type),Ke=y(C.internalFormat,je,Ne,C.colorSpace),Y=C.isVideoTexture!==!0,we=oe.__version===void 0||se===!0,ue=xe.dataReady,Ce=S(C,Fe);ie(n.TEXTURE_CUBE_MAP,C);let Se;if($e){Y&&we&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ce,Ke,Fe.width,Fe.height);for(let ye=0;ye<6;ye++){Se=Pe[ye].mipmaps;for(let Ie=0;Ie<Se.length;Ie++){let it=Se[Ie];C.format!==Ti?je!==null?Y?ue&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie,0,0,it.width,it.height,je,it.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie,Ke,it.width,it.height,0,it.data):rt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Y?ue&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie,0,0,it.width,it.height,je,Ne,it.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie,Ke,it.width,it.height,0,je,Ne,it.data)}}}else{if(Se=C.mipmaps,Y&&we){Se.length>0&&Ce++;let ye=$(Pe[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ce,Ke,ye.width,ye.height)}for(let ye=0;ye<6;ye++)if(Me){Y?ue&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,Pe[ye].width,Pe[ye].height,je,Ne,Pe[ye].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Ke,Pe[ye].width,Pe[ye].height,0,je,Ne,Pe[ye].data);for(let Ie=0;Ie<Se.length;Ie++){let _e=Se[Ie].image[ye].image;Y?ue&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie+1,0,0,_e.width,_e.height,je,Ne,_e.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie+1,Ke,_e.width,_e.height,0,je,Ne,_e.data)}}else{Y?ue&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,je,Ne,Pe[ye]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Ke,je,Ne,Pe[ye]);for(let Ie=0;Ie<Se.length;Ie++){let it=Se[Ie];Y?ue&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie+1,0,0,je,Ne,it.image[ye]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ye,Ie+1,Ke,je,Ne,it.image[ye])}}}g(C)&&u(n.TEXTURE_CUBE_MAP),oe.__version=xe.version,C.onUpdate&&C.onUpdate(C)}L.__version=C.version}function X(L,C,G,se,xe,oe){let Oe=r.convert(G.format,G.colorSpace),Te=r.convert(G.type),ze=y(G.internalFormat,Oe,Te,G.colorSpace),$e=i.get(C),Me=i.get(G);if(Me.__renderTarget=C,!$e.__hasExternalTextures){let Pe=Math.max(1,C.width>>oe),Fe=Math.max(1,C.height>>oe);xe===n.TEXTURE_3D||xe===n.TEXTURE_2D_ARRAY?t.texImage3D(xe,oe,ze,Pe,Fe,C.depth,0,Oe,Te,null):t.texImage2D(xe,oe,ze,Pe,Fe,0,Oe,Te,null)}t.bindFramebuffer(n.FRAMEBUFFER,L),ke(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,se,xe,Me.__webglTexture,0,z(C)):(xe===n.TEXTURE_2D||xe>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&xe<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,se,xe,Me.__webglTexture,oe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function j(L,C,G){if(n.bindRenderbuffer(n.RENDERBUFFER,L),C.depthBuffer){let se=C.depthTexture,xe=se&&se.isDepthTexture?se.type:null,oe=b(C.stencilBuffer,xe),Oe=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;ke(C)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(C),oe,C.width,C.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(C),oe,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,oe,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Oe,n.RENDERBUFFER,L)}else{let se=C.textures;for(let xe=0;xe<se.length;xe++){let oe=se[xe],Oe=r.convert(oe.format,oe.colorSpace),Te=r.convert(oe.type),ze=y(oe.internalFormat,Oe,Te,oe.colorSpace);ke(C)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(C),ze,C.width,C.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(C),ze,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,ze,C.width,C.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function te(L,C,G){let se=C.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,L),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let xe=i.get(C.depthTexture);if(xe.__renderTarget=C,(!xe.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),se){if(xe.__webglInit===void 0&&(xe.__webglInit=!0,C.depthTexture.addEventListener("dispose",M)),xe.__webglTexture===void 0){xe.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,xe.__webglTexture),ie(n.TEXTURE_CUBE_MAP,C.depthTexture);let $e=r.convert(C.depthTexture.format),Me=r.convert(C.depthTexture.type),Pe;C.depthTexture.format===is?Pe=n.DEPTH_COMPONENT24:C.depthTexture.format===rr&&(Pe=n.DEPTH24_STENCIL8);for(let Fe=0;Fe<6;Fe++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Fe,0,Pe,C.width,C.height,0,$e,Me,null)}}else D(C.depthTexture,0);let oe=xe.__webglTexture,Oe=z(C),Te=se?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,ze=C.depthTexture.format===rr?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(C.depthTexture.format===is)ke(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ze,Te,oe,0,Oe):n.framebufferTexture2D(n.FRAMEBUFFER,ze,Te,oe,0);else if(C.depthTexture.format===rr)ke(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ze,Te,oe,0,Oe):n.framebufferTexture2D(n.FRAMEBUFFER,ze,Te,oe,0);else throw new Error("Unknown depthTexture format")}function he(L){let C=i.get(L),G=L.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==L.depthTexture){let se=L.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),se){let xe=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,se.removeEventListener("dispose",xe)};se.addEventListener("dispose",xe),C.__depthDisposeCallback=xe}C.__boundDepthTexture=se}if(L.depthTexture&&!C.__autoAllocateDepthBuffer)if(G)for(let se=0;se<6;se++)te(C.__webglFramebuffer[se],L,se);else{let se=L.texture.mipmaps;se&&se.length>0?te(C.__webglFramebuffer[0],L,0):te(C.__webglFramebuffer,L,0)}else if(G){C.__webglDepthbuffer=[];for(let se=0;se<6;se++)if(t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[se]),C.__webglDepthbuffer[se]===void 0)C.__webglDepthbuffer[se]=n.createRenderbuffer(),j(C.__webglDepthbuffer[se],L,!1);else{let xe=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=C.__webglDepthbuffer[se];n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,xe,n.RENDERBUFFER,oe)}}else{let se=L.texture.mipmaps;if(se&&se.length>0?t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=n.createRenderbuffer(),j(C.__webglDepthbuffer,L,!1);else{let xe=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=C.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,xe,n.RENDERBUFFER,oe)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function J(L,C,G){let se=i.get(L);C!==void 0&&X(se.__webglFramebuffer,L,L.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&he(L)}function de(L){let C=L.texture,G=i.get(L),se=i.get(C);L.addEventListener("dispose",E);let xe=L.textures,oe=L.isWebGLCubeRenderTarget===!0,Oe=xe.length>1;if(Oe||(se.__webglTexture===void 0&&(se.__webglTexture=n.createTexture()),se.__version=C.version,a.memory.textures++),oe){G.__webglFramebuffer=[];for(let Te=0;Te<6;Te++)if(C.mipmaps&&C.mipmaps.length>0){G.__webglFramebuffer[Te]=[];for(let ze=0;ze<C.mipmaps.length;ze++)G.__webglFramebuffer[Te][ze]=n.createFramebuffer()}else G.__webglFramebuffer[Te]=n.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){G.__webglFramebuffer=[];for(let Te=0;Te<C.mipmaps.length;Te++)G.__webglFramebuffer[Te]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(Oe)for(let Te=0,ze=xe.length;Te<ze;Te++){let $e=i.get(xe[Te]);$e.__webglTexture===void 0&&($e.__webglTexture=n.createTexture(),a.memory.textures++)}if(L.samples>0&&ke(L)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Te=0;Te<xe.length;Te++){let ze=xe[Te];G.__webglColorRenderbuffer[Te]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[Te]);let $e=r.convert(ze.format,ze.colorSpace),Me=r.convert(ze.type),Pe=y(ze.internalFormat,$e,Me,ze.colorSpace,L.isXRRenderTarget===!0),Fe=z(L);n.renderbufferStorageMultisample(n.RENDERBUFFER,Fe,Pe,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Te,n.RENDERBUFFER,G.__webglColorRenderbuffer[Te])}n.bindRenderbuffer(n.RENDERBUFFER,null),L.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),j(G.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(oe){t.bindTexture(n.TEXTURE_CUBE_MAP,se.__webglTexture),ie(n.TEXTURE_CUBE_MAP,C);for(let Te=0;Te<6;Te++)if(C.mipmaps&&C.mipmaps.length>0)for(let ze=0;ze<C.mipmaps.length;ze++)X(G.__webglFramebuffer[Te][ze],L,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,ze);else X(G.__webglFramebuffer[Te],L,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0);g(C)&&u(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Oe){for(let Te=0,ze=xe.length;Te<ze;Te++){let $e=xe[Te],Me=i.get($e),Pe=n.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(Pe=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Pe,Me.__webglTexture),ie(Pe,$e),X(G.__webglFramebuffer,L,$e,n.COLOR_ATTACHMENT0+Te,Pe,0),g($e)&&u(Pe)}t.unbindTexture()}else{let Te=n.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(Te=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Te,se.__webglTexture),ie(Te,C),C.mipmaps&&C.mipmaps.length>0)for(let ze=0;ze<C.mipmaps.length;ze++)X(G.__webglFramebuffer[ze],L,C,n.COLOR_ATTACHMENT0,Te,ze);else X(G.__webglFramebuffer,L,C,n.COLOR_ATTACHMENT0,Te,0);g(C)&&u(Te),t.unbindTexture()}L.depthBuffer&&he(L)}function q(L){let C=L.textures;for(let G=0,se=C.length;G<se;G++){let xe=C[G];if(g(xe)){let oe=v(L),Oe=i.get(xe).__webglTexture;t.bindTexture(oe,Oe),u(oe),t.unbindTexture()}}}let Z=[],le=[];function pe(L){if(L.samples>0){if(ke(L)===!1){let C=L.textures,G=L.width,se=L.height,xe=n.COLOR_BUFFER_BIT,oe=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Oe=i.get(L),Te=C.length>1;if(Te)for(let $e=0;$e<C.length;$e++)t.bindFramebuffer(n.FRAMEBUFFER,Oe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Oe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Oe.__webglMultisampledFramebuffer);let ze=L.texture.mipmaps;ze&&ze.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer);for(let $e=0;$e<C.length;$e++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(xe|=n.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(xe|=n.STENCIL_BUFFER_BIT)),Te){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Oe.__webglColorRenderbuffer[$e]);let Me=i.get(C[$e]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Me,0)}n.blitFramebuffer(0,0,G,se,0,0,G,se,xe,n.NEAREST),l===!0&&(Z.length=0,le.length=0,Z.push(n.COLOR_ATTACHMENT0+$e),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Z.push(oe),le.push(oe),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,le)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Z))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Te)for(let $e=0;$e<C.length;$e++){t.bindFramebuffer(n.FRAMEBUFFER,Oe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.RENDERBUFFER,Oe.__webglColorRenderbuffer[$e]);let Me=i.get(C[$e]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Oe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.TEXTURE_2D,Me,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Oe.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&l){let C=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[C])}}}function z(L){return Math.min(s.maxSamples,L.samples)}function ke(L){let C=i.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function ve(L){let C=a.render.frame;f.get(L)!==C&&(f.set(L,C),L.update())}function Ee(L,C){let G=L.colorSpace,se=L.format,xe=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||G!==kr&&G!==ks&&(At.getTransfer(G)===Nt?(se!==Ti||xe!==Yn)&&rt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):lt("WebGLTextures: Unsupported texture color space:",G)),C}function $(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=T,this.setTexture2D=D,this.setTexture2DArray=H,this.setTexture3D=k,this.setTextureCube=B,this.rebindTextures=J,this.setupRenderTarget=de,this.updateRenderTargetMipmap=q,this.updateMultisampleRenderTarget=pe,this.setupDepthRenderbuffer=he,this.setupFrameBufferTexture=X,this.useMultisampledRTT=ke,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function l_(n,e){function t(i,s=ks){let r,a=At.getTransfer(s);if(i===Yn)return n.UNSIGNED_BYTE;if(i===fd)return n.UNSIGNED_SHORT_4_4_4_4;if(i===hd)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Qh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ep)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Jh)return n.BYTE;if(i===Kh)return n.SHORT;if(i===za)return n.UNSIGNED_SHORT;if(i===dd)return n.INT;if(i===Zi)return n.UNSIGNED_INT;if(i===Ei)return n.FLOAT;if(i===as)return n.HALF_FLOAT;if(i===tp)return n.ALPHA;if(i===np)return n.RGB;if(i===Ti)return n.RGBA;if(i===is)return n.DEPTH_COMPONENT;if(i===rr)return n.DEPTH_STENCIL;if(i===ar)return n.RED;if(i===pd)return n.RED_INTEGER;if(i===Hr)return n.RG;if(i===ud)return n.RG_INTEGER;if(i===md)return n.RGBA_INTEGER;if(i===fl||i===hl||i===pl||i===ul)if(a===Nt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===fl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===hl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===pl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ul)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===fl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===hl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===pl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ul)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===gd||i===xd||i===vd||i===yd)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===gd)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===xd)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===vd)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===yd)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===bd||i===wd||i===_d||i===Md||i===Sd||i===Ed||i===Td)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===bd||i===wd)return a===Nt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===_d)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Md)return r.COMPRESSED_R11_EAC;if(i===Sd)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Ed)return r.COMPRESSED_RG11_EAC;if(i===Td)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ad||i===Rd||i===Cd||i===Id||i===Pd||i===kd||i===Ld||i===Dd||i===Nd||i===Fd||i===Ud||i===Od||i===zd||i===Bd)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ad)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Rd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Cd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Id)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Pd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===kd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ld)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Dd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Nd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Fd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ud)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Od)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===zd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Bd)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Hd||i===Vd||i===Gd)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Hd)return a===Nt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Vd)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Gd)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Wd||i===qd||i===Xd||i===$d)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Wd)return r.COMPRESSED_RED_RGTC1_EXT;if(i===qd)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Xd)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===$d)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ba?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var c_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,d_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Tp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Wo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Ut({vertexShader:c_,fragmentShader:d_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new dt(new qi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ap=class extends Ps{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,d=null,h=null,p=null,m=null,x=typeof XRWebGLBinding<"u",g=new Tp,u={},v=t.getContextAttributes(),y=null,b=null,S=[],M=[],E=new Re,R=null,_=new $t;_.viewport=new Ht;let A=new $t;A.viewport=new Ht;let P=[_,A],T=new Zc,I=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let fe=S[K];return fe===void 0&&(fe=new Ia,S[K]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function(K){let fe=S[K];return fe===void 0&&(fe=new Ia,S[K]=fe),fe.getGripSpace()},this.getHand=function(K){let fe=S[K];return fe===void 0&&(fe=new Ia,S[K]=fe),fe.getHandSpace()};function D(K){let fe=M.indexOf(K.inputSource);if(fe===-1)return;let X=S[fe];X!==void 0&&(X.update(K.inputSource,K.frame,c||a),X.dispatchEvent({type:K.type,data:K.inputSource}))}function H(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",k);for(let K=0;K<S.length;K++){let fe=M[K];fe!==null&&(M[K]=null,S[K].disconnect(fe))}I=null,N=null,g.reset();for(let K in u)delete u[K];e.setRenderTarget(y),p=null,h=null,d=null,s=null,b=null,Ue.stop(),i.isPresenting=!1,e.setPixelRatio(R),e.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&rt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&rt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return d===null&&x&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",H),s.addEventListener("inputsourceschange",k),v.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(E),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let X=null,j=null,te=null;v.depth&&(te=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,X=v.stencil?rr:is,j=v.stencil?Ba:Zi);let he={colorFormat:t.RGBA8,depthFormat:te,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(he),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),b=new ei(h.textureWidth,h.textureHeight,{format:Ti,type:Yn,depthTexture:new er(h.textureWidth,h.textureHeight,j,void 0,void 0,void 0,void 0,void 0,void 0,X),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{let X={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,X),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new ei(p.framebufferWidth,p.framebufferHeight,{format:Ti,type:Yn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ue.setContext(s),Ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function k(K){for(let fe=0;fe<K.removed.length;fe++){let X=K.removed[fe],j=M.indexOf(X);j>=0&&(M[j]=null,S[j].disconnect(X))}for(let fe=0;fe<K.added.length;fe++){let X=K.added[fe],j=M.indexOf(X);if(j===-1){for(let he=0;he<S.length;he++)if(he>=M.length){M.push(X),j=he;break}else if(M[he]===null){M[he]=X,j=he;break}if(j===-1)break}let te=S[j];te&&te.connect(X)}}let B=new V,Q=new V;function W(K,fe,X){B.setFromMatrixPosition(fe.matrixWorld),Q.setFromMatrixPosition(X.matrixWorld);let j=B.distanceTo(Q),te=fe.projectionMatrix.elements,he=X.projectionMatrix.elements,J=te[14]/(te[10]-1),de=te[14]/(te[10]+1),q=(te[9]+1)/te[5],Z=(te[9]-1)/te[5],le=(te[8]-1)/te[0],pe=(he[8]+1)/he[0],z=J*le,ke=J*pe,ve=j/(-le+pe),Ee=ve*-le;if(fe.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Ee),K.translateZ(ve),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),te[10]===-1)K.projectionMatrix.copy(fe.projectionMatrix),K.projectionMatrixInverse.copy(fe.projectionMatrixInverse);else{let $=J+ve,L=de+ve,C=z-Ee,G=ke+(j-Ee),se=q*de/L*$,xe=Z*de/L*$;K.projectionMatrix.makePerspective(C,G,se,xe,$,L),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function ae(K,fe){fe===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(fe.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let fe=K.near,X=K.far;g.texture!==null&&(g.depthNear>0&&(fe=g.depthNear),g.depthFar>0&&(X=g.depthFar)),T.near=A.near=_.near=fe,T.far=A.far=_.far=X,(I!==T.near||N!==T.far)&&(s.updateRenderState({depthNear:T.near,depthFar:T.far}),I=T.near,N=T.far),T.layers.mask=K.layers.mask|6,_.layers.mask=T.layers.mask&3,A.layers.mask=T.layers.mask&5;let j=K.parent,te=T.cameras;ae(T,j);for(let he=0;he<te.length;he++)ae(te[he],j);te.length===2?W(T,_,A):T.projectionMatrix.copy(_.projectionMatrix),ie(K,T,j)};function ie(K,fe,X){X===null?K.matrix.copy(fe.matrixWorld):(K.matrix.copy(X.matrixWorld),K.matrix.invert(),K.matrix.multiply(fe.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(fe.projectionMatrix),K.projectionMatrixInverse.copy(fe.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Aa*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return T},this.getFoveation=function(){if(!(h===null&&p===null))return l},this.setFoveation=function(K){l=K,h!==null&&(h.fixedFoveation=K),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(T)},this.getCameraTexture=function(K){return u[K]};let re=null;function De(K,fe){if(f=fe.getViewerPose(c||a),m=fe,f!==null){let X=f.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let j=!1;X.length!==T.cameras.length&&(T.cameras.length=0,j=!0);for(let de=0;de<X.length;de++){let q=X[de],Z=null;if(p!==null)Z=p.getViewport(q);else{let pe=d.getViewSubImage(h,q);Z=pe.viewport,de===0&&(e.setRenderTargetTextures(b,pe.colorTexture,pe.depthStencilTexture),e.setRenderTarget(b))}let le=P[de];le===void 0&&(le=new $t,le.layers.enable(de),le.viewport=new Ht,P[de]=le),le.matrix.fromArray(q.transform.matrix),le.matrix.decompose(le.position,le.quaternion,le.scale),le.projectionMatrix.fromArray(q.projectionMatrix),le.projectionMatrixInverse.copy(le.projectionMatrix).invert(),le.viewport.set(Z.x,Z.y,Z.width,Z.height),de===0&&(T.matrix.copy(le.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),j===!0&&T.cameras.push(le)}let te=s.enabledFeatures;if(te&&te.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){d=i.getBinding();let de=d.getDepthInformation(X[0]);de&&de.isValid&&de.texture&&g.init(de,s.renderState)}if(te&&te.includes("camera-access")&&x){e.state.unbindTexture(),d=i.getBinding();for(let de=0;de<X.length;de++){let q=X[de].camera;if(q){let Z=u[q];Z||(Z=new Wo,u[q]=Z);let le=d.getCameraImage(q);Z.sourceTexture=le}}}}for(let X=0;X<S.length;X++){let j=M[X],te=S[X];j!==null&&te!==void 0&&te.update(j,fe,c||a)}re&&re(K,fe),fe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:fe}),m=null}let Ue=new ng;Ue.setAnimationLoop(De),this.setAnimationLoop=function(K){re=K},this.dispose=function(){}}},qr=new Fn,f_=new bt;function h_(n,e){function t(g,u){g.matrixAutoUpdate===!0&&g.updateMatrix(),u.value.copy(g.matrix)}function i(g,u){u.color.getRGB(g.fogColor.value,lp(n)),u.isFog?(g.fogNear.value=u.near,g.fogFar.value=u.far):u.isFogExp2&&(g.fogDensity.value=u.density)}function s(g,u,v,y,b){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(g,u):u.isMeshToonMaterial?(r(g,u),d(g,u)):u.isMeshPhongMaterial?(r(g,u),f(g,u)):u.isMeshStandardMaterial?(r(g,u),h(g,u),u.isMeshPhysicalMaterial&&p(g,u,b)):u.isMeshMatcapMaterial?(r(g,u),m(g,u)):u.isMeshDepthMaterial?r(g,u):u.isMeshDistanceMaterial?(r(g,u),x(g,u)):u.isMeshNormalMaterial?r(g,u):u.isLineBasicMaterial?(a(g,u),u.isLineDashedMaterial&&o(g,u)):u.isPointsMaterial?l(g,u,v,y):u.isSpriteMaterial?c(g,u):u.isShadowMaterial?(g.color.value.copy(u.color),g.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(g,u){g.opacity.value=u.opacity,u.color&&g.diffuse.value.copy(u.color),u.emissive&&g.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.bumpMap&&(g.bumpMap.value=u.bumpMap,t(u.bumpMap,g.bumpMapTransform),g.bumpScale.value=u.bumpScale,u.side===wn&&(g.bumpScale.value*=-1)),u.normalMap&&(g.normalMap.value=u.normalMap,t(u.normalMap,g.normalMapTransform),g.normalScale.value.copy(u.normalScale),u.side===wn&&g.normalScale.value.negate()),u.displacementMap&&(g.displacementMap.value=u.displacementMap,t(u.displacementMap,g.displacementMapTransform),g.displacementScale.value=u.displacementScale,g.displacementBias.value=u.displacementBias),u.emissiveMap&&(g.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,g.emissiveMapTransform)),u.specularMap&&(g.specularMap.value=u.specularMap,t(u.specularMap,g.specularMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest);let v=e.get(u),y=v.envMap,b=v.envMapRotation;y&&(g.envMap.value=y,qr.copy(b),qr.x*=-1,qr.y*=-1,qr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(qr.y*=-1,qr.z*=-1),g.envMapRotation.value.setFromMatrix4(f_.makeRotationFromEuler(qr)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=u.reflectivity,g.ior.value=u.ior,g.refractionRatio.value=u.refractionRatio),u.lightMap&&(g.lightMap.value=u.lightMap,g.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,g.lightMapTransform)),u.aoMap&&(g.aoMap.value=u.aoMap,g.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,g.aoMapTransform))}function a(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform))}function o(g,u){g.dashSize.value=u.dashSize,g.totalSize.value=u.dashSize+u.gapSize,g.scale.value=u.scale}function l(g,u,v,y){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.size.value=u.size*v,g.scale.value=y*.5,u.map&&(g.map.value=u.map,t(u.map,g.uvTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function c(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.rotation.value=u.rotation,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function f(g,u){g.specular.value.copy(u.specular),g.shininess.value=Math.max(u.shininess,1e-4)}function d(g,u){u.gradientMap&&(g.gradientMap.value=u.gradientMap)}function h(g,u){g.metalness.value=u.metalness,u.metalnessMap&&(g.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,g.metalnessMapTransform)),g.roughness.value=u.roughness,u.roughnessMap&&(g.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,g.roughnessMapTransform)),u.envMap&&(g.envMapIntensity.value=u.envMapIntensity)}function p(g,u,v){g.ior.value=u.ior,u.sheen>0&&(g.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),g.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(g.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,g.sheenColorMapTransform)),u.sheenRoughnessMap&&(g.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,g.sheenRoughnessMapTransform))),u.clearcoat>0&&(g.clearcoat.value=u.clearcoat,g.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(g.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,g.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(g.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===wn&&g.clearcoatNormalScale.value.negate())),u.dispersion>0&&(g.dispersion.value=u.dispersion),u.iridescence>0&&(g.iridescence.value=u.iridescence,g.iridescenceIOR.value=u.iridescenceIOR,g.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(g.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,g.iridescenceMapTransform)),u.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),u.transmission>0&&(g.transmission.value=u.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),u.transmissionMap&&(g.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,g.transmissionMapTransform)),g.thickness.value=u.thickness,u.thicknessMap&&(g.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=u.attenuationDistance,g.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(g.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(g.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=u.specularIntensity,g.specularColor.value.copy(u.specularColor),u.specularColorMap&&(g.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,g.specularColorMapTransform)),u.specularIntensityMap&&(g.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,u){u.matcap&&(g.matcap.value=u.matcap)}function x(g,u){let v=e.get(u).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function p_(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){let b=y.program;i.uniformBlockBinding(v,b)}function c(v,y){let b=s[v.id];b===void 0&&(m(v),b=f(v),s[v.id]=b,v.addEventListener("dispose",g));let S=y.program;i.updateUBOMapping(v,S);let M=e.render.frame;r[v.id]!==M&&(h(v),r[v.id]=M)}function f(v){let y=d();v.__bindingPointIndex=y;let b=n.createBuffer(),S=v.__size,M=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,S,M),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,b),b}function d(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return lt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(v){let y=s[v.id],b=v.uniforms,S=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let M=0,E=b.length;M<E;M++){let R=Array.isArray(b[M])?b[M]:[b[M]];for(let _=0,A=R.length;_<A;_++){let P=R[_];if(p(P,M,_,S)===!0){let T=P.__offset,I=Array.isArray(P.value)?P.value:[P.value],N=0;for(let D=0;D<I.length;D++){let H=I[D],k=x(H);typeof H=="number"||typeof H=="boolean"?(P.__data[0]=H,n.bufferSubData(n.UNIFORM_BUFFER,T+N,P.__data)):H.isMatrix3?(P.__data[0]=H.elements[0],P.__data[1]=H.elements[1],P.__data[2]=H.elements[2],P.__data[3]=0,P.__data[4]=H.elements[3],P.__data[5]=H.elements[4],P.__data[6]=H.elements[5],P.__data[7]=0,P.__data[8]=H.elements[6],P.__data[9]=H.elements[7],P.__data[10]=H.elements[8],P.__data[11]=0):(H.toArray(P.__data,N),N+=k.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,T,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,y,b,S){let M=v.value,E=y+"_"+b;if(S[E]===void 0)return typeof M=="number"||typeof M=="boolean"?S[E]=M:S[E]=M.clone(),!0;{let R=S[E];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return S[E]=M,!0}else if(R.equals(M)===!1)return R.copy(M),!0}return!1}function m(v){let y=v.uniforms,b=0,S=16;for(let E=0,R=y.length;E<R;E++){let _=Array.isArray(y[E])?y[E]:[y[E]];for(let A=0,P=_.length;A<P;A++){let T=_[A],I=Array.isArray(T.value)?T.value:[T.value];for(let N=0,D=I.length;N<D;N++){let H=I[N],k=x(H),B=b%S,Q=B%k.boundary,W=B+Q;b+=Q,W!==0&&S-W<k.storage&&(b+=S-W),T.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),T.__offset=b,b+=k.storage}}}let M=b%S;return M>0&&(b+=S-M),v.__size=b,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?rt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):rt("WebGLRenderer: Unsupported uniform value type.",v),y}function g(v){let y=v.target;y.removeEventListener("dispose",g);let b=a.indexOf(y.__bindingPointIndex);a.splice(b,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function u(){for(let v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var u_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),os=null;function m_(){return os===null&&(os=new ss(u_,16,16,Hr,as),os.name="DFG_LUT",os.minFilter=Kt,os.magFilter=Kt,os.wrapS=vi,os.wrapT=vi,os.generateMipmaps=!1,os.needsUpdate=!0),os}var cs=class{constructor(e={}){let{canvas:t=Em(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:p=Yn}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let x=p,g=new Set([md,ud,pd]),u=new Set([Yn,Zi,za,Ba,fd,hd]),v=new Uint32Array(4),y=new Int32Array(4),b=null,S=null,M=[],E=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ji,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,A=!1;this._outputColorSpace=kn;let P=0,T=0,I=null,N=-1,D=null,H=new Ht,k=new Ht,B=null,Q=new Ze(0),W=0,ae=t.width,ie=t.height,re=1,De=null,Ue=null,K=new Ht(0,0,ae,ie),fe=new Ht(0,0,ae,ie),X=!1,j=new Pa,te=!1,he=!1,J=new bt,de=new V,q=new Ht,Z={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},le=!1;function pe(){return I===null?re:1}let z=i;function ke(F,ne){return t.getContext(F,ne)}try{let F={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",it,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",He,!1),z===null){let ne="webgl2";if(z=ke(ne,F),z===null)throw ke(ne)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(F){throw lt("WebGLRenderer: "+F.message),F}let ve,Ee,$,L,C,G,se,xe,oe,Oe,Te,ze,$e,Me,Pe,Fe,je,Ne,Ke,Y,we,ue,Ce,Se;function ye(){ve=new _w(z),ve.init(),ue=new l_(z,ve),Ee=new pw(z,ve,e,ue),$=new a_(z,ve),Ee.reversedDepthBuffer&&h&&$.buffers.depth.setReversed(!0),L=new Ew(z),C=new q3,G=new o_(z,ve,$,C,Ee,ue,L),se=new mw(_),xe=new ww(_),oe=new C2(z),Ce=new fw(z,oe),Oe=new Mw(z,oe,L,Ce),Te=new Aw(z,Oe,oe,L),Ke=new Tw(z,Ee,G),Fe=new uw(C),ze=new W3(_,se,xe,ve,Ee,Ce,Fe),$e=new h_(_,C),Me=new $3,Pe=new Q3(ve),Ne=new dw(_,se,xe,$,Te,m,l),je=new s_(_,Te,Ee),Se=new p_(z,L,Ee,$),Y=new hw(z,ve,L),we=new Sw(z,ve,L),L.programs=ze.programs,_.capabilities=Ee,_.extensions=ve,_.properties=C,_.renderLists=Me,_.shadowMap=je,_.state=$,_.info=L}ye(),x!==Yn&&(R=new Cw(x,t.width,t.height,s,r));let Ie=new Ap(_,z);this.xr=Ie,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let F=ve.get("WEBGL_lose_context");F&&F.loseContext()},this.forceContextRestore=function(){let F=ve.get("WEBGL_lose_context");F&&F.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(F){F!==void 0&&(re=F,this.setSize(ae,ie,!1))},this.getSize=function(F){return F.set(ae,ie)},this.setSize=function(F,ne,me=!0){if(Ie.isPresenting){rt("WebGLRenderer: Can't change size while VR device is presenting.");return}ae=F,ie=ne,t.width=Math.floor(F*re),t.height=Math.floor(ne*re),me===!0&&(t.style.width=F+"px",t.style.height=ne+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,F,ne)},this.getDrawingBufferSize=function(F){return F.set(ae*re,ie*re).floor()},this.setDrawingBufferSize=function(F,ne,me){ae=F,ie=ne,re=me,t.width=Math.floor(F*me),t.height=Math.floor(ne*me),this.setViewport(0,0,F,ne)},this.setEffects=function(F){if(x===Yn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(F){for(let ne=0;ne<F.length;ne++)if(F[ne].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(F||[])},this.getCurrentViewport=function(F){return F.copy(H)},this.getViewport=function(F){return F.copy(K)},this.setViewport=function(F,ne,me,U){F.isVector4?K.set(F.x,F.y,F.z,F.w):K.set(F,ne,me,U),$.viewport(H.copy(K).multiplyScalar(re).round())},this.getScissor=function(F){return F.copy(fe)},this.setScissor=function(F,ne,me,U){F.isVector4?fe.set(F.x,F.y,F.z,F.w):fe.set(F,ne,me,U),$.scissor(k.copy(fe).multiplyScalar(re).round())},this.getScissorTest=function(){return X},this.setScissorTest=function(F){$.setScissorTest(X=F)},this.setOpaqueSort=function(F){De=F},this.setTransparentSort=function(F){Ue=F},this.getClearColor=function(F){return F.copy(Ne.getClearColor())},this.setClearColor=function(){Ne.setClearColor(...arguments)},this.getClearAlpha=function(){return Ne.getClearAlpha()},this.setClearAlpha=function(){Ne.setClearAlpha(...arguments)},this.clear=function(F=!0,ne=!0,me=!0){let U=0;if(F){let O=!1;if(I!==null){let ee=I.texture.format;O=g.has(ee)}if(O){let ee=I.texture.type,ce=u.has(ee),ge=Ne.getClearColor(),Ae=Ne.getClearAlpha(),Le=ge.r,qe=ge.g,Be=ge.b;ce?(v[0]=Le,v[1]=qe,v[2]=Be,v[3]=Ae,z.clearBufferuiv(z.COLOR,0,v)):(y[0]=Le,y[1]=qe,y[2]=Be,y[3]=Ae,z.clearBufferiv(z.COLOR,0,y))}else U|=z.COLOR_BUFFER_BIT}ne&&(U|=z.DEPTH_BUFFER_BIT),me&&(U|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(U)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",it,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",He,!1),Ne.dispose(),Me.dispose(),Pe.dispose(),C.dispose(),se.dispose(),xe.dispose(),Te.dispose(),Ce.dispose(),Se.dispose(),ze.dispose(),Ie.dispose(),Ie.removeEventListener("sessionstart",En),Ie.removeEventListener("sessionend",Zn),Tn.stop()};function it(F){F.preventDefault(),ap("WebGLRenderer: Context Lost."),A=!0}function _e(){ap("WebGLRenderer: Context Restored."),A=!1;let F=L.autoReset,ne=je.enabled,me=je.autoUpdate,U=je.needsUpdate,O=je.type;ye(),L.autoReset=F,je.enabled=ne,je.autoUpdate=me,je.needsUpdate=U,je.type=O}function He(F){lt("WebGLRenderer: A WebGL context could not be created. Reason: ",F.statusMessage)}function Je(F){let ne=F.target;ne.removeEventListener("dispose",Je),Et(ne)}function Et(F){pt(F),C.remove(F)}function pt(F){let ne=C.get(F).programs;ne!==void 0&&(ne.forEach(function(me){ze.releaseProgram(me)}),F.isShaderMaterial&&ze.releaseShaderCache(F))}this.renderBufferDirect=function(F,ne,me,U,O,ee){ne===null&&(ne=Z);let ce=O.isMesh&&O.matrixWorld.determinant()<0,ge=Hf(F,ne,me,U,O);$.setMaterial(U,ce);let Ae=me.index,Le=1;if(U.wireframe===!0){if(Ae=Oe.getWireframeAttribute(me),Ae===void 0)return;Le=2}let qe=me.drawRange,Be=me.attributes.position,Ve=qe.start*Le,nt=(qe.start+qe.count)*Le;ee!==null&&(Ve=Math.max(Ve,ee.start*Le),nt=Math.min(nt,(ee.start+ee.count)*Le)),Ae!==null?(Ve=Math.max(Ve,0),nt=Math.min(nt,Ae.count)):Be!=null&&(Ve=Math.max(Ve,0),nt=Math.min(nt,Be.count));let et=nt-Ve;if(et<0||et===1/0)return;Ce.setup(O,U,ge,me,Ae);let Tt,Mt=Y;if(Ae!==null&&(Tt=oe.get(Ae),Mt=we,Mt.setIndex(Tt)),O.isMesh)U.wireframe===!0?($.setLineWidth(U.wireframeLinewidth*pe()),Mt.setMode(z.LINES)):Mt.setMode(z.TRIANGLES);else if(O.isLine){let tt=U.linewidth;tt===void 0&&(tt=1),$.setLineWidth(tt*pe()),O.isLineSegments?Mt.setMode(z.LINES):O.isLineLoop?Mt.setMode(z.LINE_LOOP):Mt.setMode(z.LINE_STRIP)}else O.isPoints?Mt.setMode(z.POINTS):O.isSprite&&Mt.setMode(z.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)Ta("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Mt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(ve.get("WEBGL_multi_draw"))Mt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let tt=O._multiDrawStarts,Pt=O._multiDrawCounts,St=O._multiDrawCount,An=Ae?oe.get(Ae).bytesPerElement:1,ms=C.get(U).currentProgram.getUniforms();for(let Hn=0;Hn<St;Hn++)ms.setValue(z,"_gl_DrawID",Hn),Mt.render(tt[Hn]/An,Pt[Hn])}else if(O.isInstancedMesh)Mt.renderInstances(Ve,et,O.count);else if(me.isInstancedBufferGeometry){let tt=me._maxInstanceCount!==void 0?me._maxInstanceCount:1/0,Pt=Math.min(me.instanceCount,tt);Mt.renderInstances(Ve,et,Pt)}else Mt.render(Ve,et)};function zt(F,ne,me){F.transparent===!0&&F.side===Ft&&F.forceSinglePass===!1?(F.side=wn,F.needsUpdate=!0,Vs(F,ne,me),F.side=Rs,F.needsUpdate=!0,Vs(F,ne,me),F.side=Ft):Vs(F,ne,me)}this.compile=function(F,ne,me=null){me===null&&(me=F),S=Pe.get(me),S.init(ne),E.push(S),me.traverseVisible(function(O){O.isLight&&O.layers.test(ne.layers)&&(S.pushLight(O),O.castShadow&&S.pushShadow(O))}),F!==me&&F.traverseVisible(function(O){O.isLight&&O.layers.test(ne.layers)&&(S.pushLight(O),O.castShadow&&S.pushShadow(O))}),S.setupLights();let U=new Set;return F.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ee=O.material;if(ee)if(Array.isArray(ee))for(let ce=0;ce<ee.length;ce++){let ge=ee[ce];zt(ge,me,O),U.add(ge)}else zt(ee,me,O),U.add(ee)}),S=E.pop(),U},this.compileAsync=function(F,ne,me=null){let U=this.compile(F,ne,me);return new Promise(O=>{function ee(){if(U.forEach(function(ce){C.get(ce).currentProgram.isReady()&&U.delete(ce)}),U.size===0){O(F);return}setTimeout(ee,10)}ve.get("KHR_parallel_shader_compile")!==null?ee():setTimeout(ee,10)})};let Xt=null;function tn(F){Xt&&Xt(F)}function En(){Tn.stop()}function Zn(){Tn.start()}let Tn=new ng;Tn.setAnimationLoop(tn),typeof self<"u"&&Tn.setContext(self),this.setAnimationLoop=function(F){Xt=F,Ie.setAnimationLoop(F),F===null?Tn.stop():Tn.start()},Ie.addEventListener("sessionstart",En),Ie.addEventListener("sessionend",Zn),this.render=function(F,ne){if(ne!==void 0&&ne.isCamera!==!0){lt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;let me=Ie.enabled===!0&&Ie.isPresenting===!0,U=R!==null&&(I===null||me)&&R.begin(_,I);if(F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),ne.parent===null&&ne.matrixWorldAutoUpdate===!0&&ne.updateMatrixWorld(),Ie.enabled===!0&&Ie.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(Ie.cameraAutoUpdate===!0&&Ie.updateCamera(ne),ne=Ie.getCamera()),F.isScene===!0&&F.onBeforeRender(_,F,ne,I),S=Pe.get(F,E.length),S.init(ne),E.push(S),J.multiplyMatrices(ne.projectionMatrix,ne.matrixWorldInverse),j.setFromProjectionMatrix(J,Hi,ne.reversedDepth),he=this.localClippingEnabled,te=Fe.init(this.clippingPlanes,he),b=Me.get(F,M.length),b.init(),M.push(b),Ie.enabled===!0&&Ie.isPresenting===!0){let ce=_.xr.getDepthSensingMesh();ce!==null&&ts(ce,ne,-1/0,_.sortObjects)}ts(F,ne,0,_.sortObjects),b.finish(),_.sortObjects===!0&&b.sort(De,Ue),le=Ie.enabled===!1||Ie.isPresenting===!1||Ie.hasDepthSensing()===!1,le&&Ne.addToRenderList(b,F),this.info.render.frame++,te===!0&&Fe.beginShadows();let O=S.state.shadowsArray;if(je.render(O,F,ne),te===!0&&Fe.endShadows(),this.info.autoReset===!0&&this.info.reset(),(U&&R.hasRenderPass())===!1){let ce=b.opaque,ge=b.transmissive;if(S.setupLights(),ne.isArrayCamera){let Ae=ne.cameras;if(ge.length>0)for(let Le=0,qe=Ae.length;Le<qe;Le++){let Be=Ae[Le];oo(ce,ge,F,Be)}le&&Ne.render(F);for(let Le=0,qe=Ae.length;Le<qe;Le++){let Be=Ae[Le];ao(b,F,Be,Be.viewport)}}else ge.length>0&&oo(ce,ge,F,ne),le&&Ne.render(F),ao(b,F,ne)}I!==null&&T===0&&(G.updateMultisampleRenderTarget(I),G.updateRenderTargetMipmap(I)),U&&R.end(_),F.isScene===!0&&F.onAfterRender(_,F,ne),Ce.resetDefaultState(),N=-1,D=null,E.pop(),E.length>0?(S=E[E.length-1],te===!0&&Fe.setGlobalState(_.clippingPlanes,S.state.camera)):S=null,M.pop(),M.length>0?b=M[M.length-1]:b=null};function ts(F,ne,me,U){if(F.visible===!1)return;if(F.layers.test(ne.layers)){if(F.isGroup)me=F.renderOrder;else if(F.isLOD)F.autoUpdate===!0&&F.update(ne);else if(F.isLight)S.pushLight(F),F.castShadow&&S.pushShadow(F);else if(F.isSprite){if(!F.frustumCulled||j.intersectsSprite(F)){U&&q.setFromMatrixPosition(F.matrixWorld).applyMatrix4(J);let ce=Te.update(F),ge=F.material;ge.visible&&b.push(F,ce,ge,me,q.z,null)}}else if((F.isMesh||F.isLine||F.isPoints)&&(!F.frustumCulled||j.intersectsObject(F))){let ce=Te.update(F),ge=F.material;if(U&&(F.boundingSphere!==void 0?(F.boundingSphere===null&&F.computeBoundingSphere(),q.copy(F.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),q.copy(ce.boundingSphere.center)),q.applyMatrix4(F.matrixWorld).applyMatrix4(J)),Array.isArray(ge)){let Ae=ce.groups;for(let Le=0,qe=Ae.length;Le<qe;Le++){let Be=Ae[Le],Ve=ge[Be.materialIndex];Ve&&Ve.visible&&b.push(F,ce,Ve,me,q.z,Be)}}else ge.visible&&b.push(F,ce,ge,me,q.z,null)}}let ee=F.children;for(let ce=0,ge=ee.length;ce<ge;ce++)ts(ee[ce],ne,me,U)}function ao(F,ne,me,U){let{opaque:O,transmissive:ee,transparent:ce}=F;S.setupLightsView(me),te===!0&&Fe.setGlobalState(_.clippingPlanes,me),U&&$.viewport(H.copy(U)),O.length>0&&vr(O,ne,me),ee.length>0&&vr(ee,ne,me),ce.length>0&&vr(ce,ne,me),$.buffers.depth.setTest(!0),$.buffers.depth.setMask(!0),$.buffers.color.setMask(!0),$.setPolygonOffset(!1)}function oo(F,ne,me,U){if((me.isScene===!0?me.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[U.id]===void 0){let Ve=ve.has("EXT_color_buffer_half_float")||ve.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[U.id]=new ei(1,1,{generateMipmaps:!0,type:Ve?as:Yn,minFilter:Si,samples:Ee.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:At.workingColorSpace})}let ee=S.state.transmissionRenderTarget[U.id],ce=U.viewport||H;ee.setSize(ce.z*_.transmissionResolutionScale,ce.w*_.transmissionResolutionScale);let ge=_.getRenderTarget(),Ae=_.getActiveCubeFace(),Le=_.getActiveMipmapLevel();_.setRenderTarget(ee),_.getClearColor(Q),W=_.getClearAlpha(),W<1&&_.setClearColor(16777215,.5),_.clear(),le&&Ne.render(me);let qe=_.toneMapping;_.toneMapping=ji;let Be=U.viewport;if(U.viewport!==void 0&&(U.viewport=void 0),S.setupLightsView(U),te===!0&&Fe.setGlobalState(_.clippingPlanes,U),vr(F,me,U),G.updateMultisampleRenderTarget(ee),G.updateRenderTargetMipmap(ee),ve.has("WEBGL_multisampled_render_to_texture")===!1){let Ve=!1;for(let nt=0,et=ne.length;nt<et;nt++){let Tt=ne[nt],{object:Mt,geometry:tt,material:Pt,group:St}=Tt;if(Pt.side===Ft&&Mt.layers.test(U.layers)){let An=Pt.side;Pt.side=wn,Pt.needsUpdate=!0,lo(Mt,me,U,tt,Pt,St),Pt.side=An,Pt.needsUpdate=!0,Ve=!0}}Ve===!0&&(G.updateMultisampleRenderTarget(ee),G.updateRenderTargetMipmap(ee))}_.setRenderTarget(ge,Ae,Le),_.setClearColor(Q,W),Be!==void 0&&(U.viewport=Be),_.toneMapping=qe}function vr(F,ne,me){let U=ne.isScene===!0?ne.overrideMaterial:null;for(let O=0,ee=F.length;O<ee;O++){let ce=F[O],{object:ge,geometry:Ae,group:Le}=ce,qe=ce.material;qe.allowOverride===!0&&U!==null&&(qe=U),ge.layers.test(me.layers)&&lo(ge,ne,me,Ae,qe,Le)}}function lo(F,ne,me,U,O,ee){F.onBeforeRender(_,ne,me,U,O,ee),F.modelViewMatrix.multiplyMatrices(me.matrixWorldInverse,F.matrixWorld),F.normalMatrix.getNormalMatrix(F.modelViewMatrix),O.onBeforeRender(_,ne,me,U,F,ee),O.transparent===!0&&O.side===Ft&&O.forceSinglePass===!1?(O.side=wn,O.needsUpdate=!0,_.renderBufferDirect(me,ne,U,O,F,ee),O.side=Rs,O.needsUpdate=!0,_.renderBufferDirect(me,ne,U,O,F,ee),O.side=Ft):_.renderBufferDirect(me,ne,U,O,F,ee),F.onAfterRender(_,ne,me,U,O,ee)}function Vs(F,ne,me){ne.isScene!==!0&&(ne=Z);let U=C.get(F),O=S.state.lights,ee=S.state.shadowsArray,ce=O.state.version,ge=ze.getParameters(F,O.state,ee,ne,me),Ae=ze.getProgramCacheKey(ge),Le=U.programs;U.environment=F.isMeshStandardMaterial?ne.environment:null,U.fog=ne.fog,U.envMap=(F.isMeshStandardMaterial?xe:se).get(F.envMap||U.environment),U.envMapRotation=U.environment!==null&&F.envMap===null?ne.environmentRotation:F.envMapRotation,Le===void 0&&(F.addEventListener("dispose",Je),Le=new Map,U.programs=Le);let qe=Le.get(Ae);if(qe!==void 0){if(U.currentProgram===qe&&U.lightsStateVersion===ce)return co(F,ge),qe}else ge.uniforms=ze.getUniforms(F),F.onBeforeCompile(ge,_),qe=ze.acquireProgram(ge,Ae),Le.set(Ae,qe),U.uniforms=ge.uniforms;let Be=U.uniforms;return(!F.isShaderMaterial&&!F.isRawShaderMaterial||F.clipping===!0)&&(Be.clippingPlanes=Fe.uniform),co(F,ge),U.needsLights=Gs(F),U.lightsStateVersion=ce,U.needsLights&&(Be.ambientLightColor.value=O.state.ambient,Be.lightProbe.value=O.state.probe,Be.directionalLights.value=O.state.directional,Be.directionalLightShadows.value=O.state.directionalShadow,Be.spotLights.value=O.state.spot,Be.spotLightShadows.value=O.state.spotShadow,Be.rectAreaLights.value=O.state.rectArea,Be.ltc_1.value=O.state.rectAreaLTC1,Be.ltc_2.value=O.state.rectAreaLTC2,Be.pointLights.value=O.state.point,Be.pointLightShadows.value=O.state.pointShadow,Be.hemisphereLights.value=O.state.hemi,Be.directionalShadowMap.value=O.state.directionalShadowMap,Be.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Be.spotShadowMap.value=O.state.spotShadowMap,Be.spotLightMatrix.value=O.state.spotLightMatrix,Be.spotLightMap.value=O.state.spotLightMap,Be.pointShadowMap.value=O.state.pointShadowMap,Be.pointShadowMatrix.value=O.state.pointShadowMatrix),U.currentProgram=qe,U.uniformsList=null,qe}function yr(F){if(F.uniformsList===null){let ne=F.currentProgram.getUniforms();F.uniformsList=Va.seqWithValue(ne.seq,F.uniforms)}return F.uniformsList}function co(F,ne){let me=C.get(F);me.outputColorSpace=ne.outputColorSpace,me.batching=ne.batching,me.batchingColor=ne.batchingColor,me.instancing=ne.instancing,me.instancingColor=ne.instancingColor,me.instancingMorph=ne.instancingMorph,me.skinning=ne.skinning,me.morphTargets=ne.morphTargets,me.morphNormals=ne.morphNormals,me.morphColors=ne.morphColors,me.morphTargetsCount=ne.morphTargetsCount,me.numClippingPlanes=ne.numClippingPlanes,me.numIntersection=ne.numClipIntersection,me.vertexAlphas=ne.vertexAlphas,me.vertexTangents=ne.vertexTangents,me.toneMapping=ne.toneMapping}function Hf(F,ne,me,U,O){ne.isScene!==!0&&(ne=Z),G.resetTextureUnits();let ee=ne.fog,ce=U.isMeshStandardMaterial?ne.environment:null,ge=I===null?_.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:kr,Ae=(U.isMeshStandardMaterial?xe:se).get(U.envMap||ce),Le=U.vertexColors===!0&&!!me.attributes.color&&me.attributes.color.itemSize===4,qe=!!me.attributes.tangent&&(!!U.normalMap||U.anisotropy>0),Be=!!me.morphAttributes.position,Ve=!!me.morphAttributes.normal,nt=!!me.morphAttributes.color,et=ji;U.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(et=_.toneMapping);let Tt=me.morphAttributes.position||me.morphAttributes.normal||me.morphAttributes.color,Mt=Tt!==void 0?Tt.length:0,tt=C.get(U),Pt=S.state.lights;if(te===!0&&(he===!0||F!==D)){let Ct=F===D&&U.id===N;Fe.setState(U,F,Ct)}let St=!1;U.version===tt.__version?(tt.needsLights&&tt.lightsStateVersion!==Pt.state.version||tt.outputColorSpace!==ge||O.isBatchedMesh&&tt.batching===!1||!O.isBatchedMesh&&tt.batching===!0||O.isBatchedMesh&&tt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&tt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&tt.instancing===!1||!O.isInstancedMesh&&tt.instancing===!0||O.isSkinnedMesh&&tt.skinning===!1||!O.isSkinnedMesh&&tt.skinning===!0||O.isInstancedMesh&&tt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&tt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&tt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&tt.instancingMorph===!1&&O.morphTexture!==null||tt.envMap!==Ae||U.fog===!0&&tt.fog!==ee||tt.numClippingPlanes!==void 0&&(tt.numClippingPlanes!==Fe.numPlanes||tt.numIntersection!==Fe.numIntersection)||tt.vertexAlphas!==Le||tt.vertexTangents!==qe||tt.morphTargets!==Be||tt.morphNormals!==Ve||tt.morphColors!==nt||tt.toneMapping!==et||tt.morphTargetsCount!==Mt)&&(St=!0):(St=!0,tt.__version=U.version);let An=tt.currentProgram;St===!0&&(An=Vs(U,ne,O));let ms=!1,Hn=!1,gs=!1,be=An.getUniforms(),ot=tt.uniforms;if($.useProgram(An.program)&&(ms=!0,Hn=!0,gs=!0),U.id!==N&&(N=U.id,Hn=!0),ms||D!==F){$.buffers.depth.getReversed()&&F.reversedDepth!==!0&&(F._reversedDepth=!0,F.updateProjectionMatrix()),be.setValue(z,"projectionMatrix",F.projectionMatrix),be.setValue(z,"viewMatrix",F.matrixWorldInverse);let Jt=be.map.cameraPosition;Jt!==void 0&&Jt.setValue(z,de.setFromMatrixPosition(F.matrixWorld)),Ee.logarithmicDepthBuffer&&be.setValue(z,"logDepthBufFC",2/(Math.log(F.far+1)/Math.LN2)),(U.isMeshPhongMaterial||U.isMeshToonMaterial||U.isMeshLambertMaterial||U.isMeshBasicMaterial||U.isMeshStandardMaterial||U.isShaderMaterial)&&be.setValue(z,"isOrthographic",F.isOrthographicCamera===!0),D!==F&&(D=F,Hn=!0,gs=!0)}if(tt.needsLights&&(Pt.state.directionalShadowMap.length>0&&be.setValue(z,"directionalShadowMap",Pt.state.directionalShadowMap,G),Pt.state.spotShadowMap.length>0&&be.setValue(z,"spotShadowMap",Pt.state.spotShadowMap,G),Pt.state.pointShadowMap.length>0&&be.setValue(z,"pointShadowMap",Pt.state.pointShadowMap,G)),O.isSkinnedMesh){be.setOptional(z,O,"bindMatrix"),be.setOptional(z,O,"bindMatrixInverse");let Ct=O.skeleton;Ct&&(Ct.boneTexture===null&&Ct.computeBoneTexture(),be.setValue(z,"boneTexture",Ct.boneTexture,G))}O.isBatchedMesh&&(be.setOptional(z,O,"batchingTexture"),be.setValue(z,"batchingTexture",O._matricesTexture,G),be.setOptional(z,O,"batchingIdTexture"),be.setValue(z,"batchingIdTexture",O._indirectTexture,G),be.setOptional(z,O,"batchingColorTexture"),O._colorsTexture!==null&&be.setValue(z,"batchingColorTexture",O._colorsTexture,G));let Bt=me.morphAttributes;if((Bt.position!==void 0||Bt.normal!==void 0||Bt.color!==void 0)&&Ke.update(O,me,An),(Hn||tt.receiveShadow!==O.receiveShadow)&&(tt.receiveShadow=O.receiveShadow,be.setValue(z,"receiveShadow",O.receiveShadow)),U.isMeshGouraudMaterial&&U.envMap!==null&&(ot.envMap.value=Ae,ot.flipEnvMap.value=Ae.isCubeTexture&&Ae.isRenderTargetTexture===!1?-1:1),U.isMeshStandardMaterial&&U.envMap===null&&ne.environment!==null&&(ot.envMapIntensity.value=ne.environmentIntensity),ot.dfgLUT!==void 0&&(ot.dfgLUT.value=m_()),Hn&&(be.setValue(z,"toneMappingExposure",_.toneMappingExposure),tt.needsLights&&br(ot,gs),ee&&U.fog===!0&&$e.refreshFogUniforms(ot,ee),$e.refreshMaterialUniforms(ot,U,re,ie,S.state.transmissionRenderTarget[F.id]),Va.upload(z,yr(tt),ot,G)),U.isShaderMaterial&&U.uniformsNeedUpdate===!0&&(Va.upload(z,yr(tt),ot,G),U.uniformsNeedUpdate=!1),U.isSpriteMaterial&&be.setValue(z,"center",O.center),be.setValue(z,"modelViewMatrix",O.modelViewMatrix),be.setValue(z,"normalMatrix",O.normalMatrix),be.setValue(z,"modelMatrix",O.matrixWorld),U.isShaderMaterial||U.isRawShaderMaterial){let Ct=U.uniformsGroups;for(let Jt=0,Ni=Ct.length;Jt<Ni;Jt++){let Vn=Ct[Jt];Se.update(Vn,An),Se.bind(Vn,An)}}return An}function br(F,ne){F.ambientLightColor.needsUpdate=ne,F.lightProbe.needsUpdate=ne,F.directionalLights.needsUpdate=ne,F.directionalLightShadows.needsUpdate=ne,F.pointLights.needsUpdate=ne,F.pointLightShadows.needsUpdate=ne,F.spotLights.needsUpdate=ne,F.spotLightShadows.needsUpdate=ne,F.rectAreaLights.needsUpdate=ne,F.hemisphereLights.needsUpdate=ne}function Gs(F){return F.isMeshLambertMaterial||F.isMeshToonMaterial||F.isMeshPhongMaterial||F.isMeshStandardMaterial||F.isShadowMaterial||F.isShaderMaterial&&F.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(F,ne,me){let U=C.get(F);U.__autoAllocateDepthBuffer=F.resolveDepthBuffer===!1,U.__autoAllocateDepthBuffer===!1&&(U.__useRenderToTexture=!1),C.get(F.texture).__webglTexture=ne,C.get(F.depthTexture).__webglTexture=U.__autoAllocateDepthBuffer?void 0:me,U.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(F,ne){let me=C.get(F);me.__webglFramebuffer=ne,me.__useDefaultFramebuffer=ne===void 0};let Vf=z.createFramebuffer();this.setRenderTarget=function(F,ne=0,me=0){I=F,P=ne,T=me;let U=null,O=!1,ee=!1;if(F){let ge=C.get(F);if(ge.__useDefaultFramebuffer!==void 0){$.bindFramebuffer(z.FRAMEBUFFER,ge.__webglFramebuffer),H.copy(F.viewport),k.copy(F.scissor),B=F.scissorTest,$.viewport(H),$.scissor(k),$.setScissorTest(B),N=-1;return}else if(ge.__webglFramebuffer===void 0)G.setupRenderTarget(F);else if(ge.__hasExternalTextures)G.rebindTextures(F,C.get(F.texture).__webglTexture,C.get(F.depthTexture).__webglTexture);else if(F.depthBuffer){let qe=F.depthTexture;if(ge.__boundDepthTexture!==qe){if(qe!==null&&C.has(qe)&&(F.width!==qe.image.width||F.height!==qe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");G.setupDepthRenderbuffer(F)}}let Ae=F.texture;(Ae.isData3DTexture||Ae.isDataArrayTexture||Ae.isCompressedArrayTexture)&&(ee=!0);let Le=C.get(F).__webglFramebuffer;F.isWebGLCubeRenderTarget?(Array.isArray(Le[ne])?U=Le[ne][me]:U=Le[ne],O=!0):F.samples>0&&G.useMultisampledRTT(F)===!1?U=C.get(F).__webglMultisampledFramebuffer:Array.isArray(Le)?U=Le[me]:U=Le,H.copy(F.viewport),k.copy(F.scissor),B=F.scissorTest}else H.copy(K).multiplyScalar(re).floor(),k.copy(fe).multiplyScalar(re).floor(),B=X;if(me!==0&&(U=Vf),$.bindFramebuffer(z.FRAMEBUFFER,U)&&$.drawBuffers(F,U),$.viewport(H),$.scissor(k),$.setScissorTest(B),O){let ge=C.get(F.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge.__webglTexture,me)}else if(ee){let ge=ne;for(let Ae=0;Ae<F.textures.length;Ae++){let Le=C.get(F.textures[Ae]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Ae,Le.__webglTexture,me,ge)}}else if(F!==null&&me!==0){let ge=C.get(F.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ge.__webglTexture,me)}N=-1},this.readRenderTargetPixels=function(F,ne,me,U,O,ee,ce,ge=0){if(!(F&&F.isWebGLRenderTarget)){lt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=C.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&ce!==void 0&&(Ae=Ae[ce]),Ae){$.bindFramebuffer(z.FRAMEBUFFER,Ae);try{let Le=F.textures[ge],qe=Le.format,Be=Le.type;if(!Ee.textureFormatReadable(qe)){lt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ee.textureTypeReadable(Be)){lt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}ne>=0&&ne<=F.width-U&&me>=0&&me<=F.height-O&&(F.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+ge),z.readPixels(ne,me,U,O,ue.convert(qe),ue.convert(Be),ee))}finally{let Le=I!==null?C.get(I).__webglFramebuffer:null;$.bindFramebuffer(z.FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(F,ne,me,U,O,ee,ce,ge=0){if(!(F&&F.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=C.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&ce!==void 0&&(Ae=Ae[ce]),Ae)if(ne>=0&&ne<=F.width-U&&me>=0&&me<=F.height-O){$.bindFramebuffer(z.FRAMEBUFFER,Ae);let Le=F.textures[ge],qe=Le.format,Be=Le.type;if(!Ee.textureFormatReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ee.textureTypeReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ve=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Ve),z.bufferData(z.PIXEL_PACK_BUFFER,ee.byteLength,z.STREAM_READ),F.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+ge),z.readPixels(ne,me,U,O,ue.convert(qe),ue.convert(Be),0);let nt=I!==null?C.get(I).__webglFramebuffer:null;$.bindFramebuffer(z.FRAMEBUFFER,nt);let et=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Tm(z,et,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Ve),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ee),z.deleteBuffer(Ve),z.deleteSync(et),ee}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(F,ne=null,me=0){let U=Math.pow(2,-me),O=Math.floor(F.image.width*U),ee=Math.floor(F.image.height*U),ce=ne!==null?ne.x:0,ge=ne!==null?ne.y:0;G.setTexture2D(F,0),z.copyTexSubImage2D(z.TEXTURE_2D,me,0,0,ce,ge,O,ee),$.unbindTexture()};let Gf=z.createFramebuffer(),Wf=z.createFramebuffer();this.copyTextureToTexture=function(F,ne,me=null,U=null,O=0,ee=null){ee===null&&(O!==0?(Ta("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ee=O,O=0):ee=0);let ce,ge,Ae,Le,qe,Be,Ve,nt,et,Tt=F.isCompressedTexture?F.mipmaps[ee]:F.image;if(me!==null)ce=me.max.x-me.min.x,ge=me.max.y-me.min.y,Ae=me.isBox3?me.max.z-me.min.z:1,Le=me.min.x,qe=me.min.y,Be=me.isBox3?me.min.z:0;else{let Bt=Math.pow(2,-O);ce=Math.floor(Tt.width*Bt),ge=Math.floor(Tt.height*Bt),F.isDataArrayTexture?Ae=Tt.depth:F.isData3DTexture?Ae=Math.floor(Tt.depth*Bt):Ae=1,Le=0,qe=0,Be=0}U!==null?(Ve=U.x,nt=U.y,et=U.z):(Ve=0,nt=0,et=0);let Mt=ue.convert(ne.format),tt=ue.convert(ne.type),Pt;ne.isData3DTexture?(G.setTexture3D(ne,0),Pt=z.TEXTURE_3D):ne.isDataArrayTexture||ne.isCompressedArrayTexture?(G.setTexture2DArray(ne,0),Pt=z.TEXTURE_2D_ARRAY):(G.setTexture2D(ne,0),Pt=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,ne.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ne.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,ne.unpackAlignment);let St=z.getParameter(z.UNPACK_ROW_LENGTH),An=z.getParameter(z.UNPACK_IMAGE_HEIGHT),ms=z.getParameter(z.UNPACK_SKIP_PIXELS),Hn=z.getParameter(z.UNPACK_SKIP_ROWS),gs=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,Tt.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Tt.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,Le),z.pixelStorei(z.UNPACK_SKIP_ROWS,qe),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Be);let be=F.isDataArrayTexture||F.isData3DTexture,ot=ne.isDataArrayTexture||ne.isData3DTexture;if(F.isDepthTexture){let Bt=C.get(F),Ct=C.get(ne),Jt=C.get(Bt.__renderTarget),Ni=C.get(Ct.__renderTarget);$.bindFramebuffer(z.READ_FRAMEBUFFER,Jt.__webglFramebuffer),$.bindFramebuffer(z.DRAW_FRAMEBUFFER,Ni.__webglFramebuffer);for(let Vn=0;Vn<Ae;Vn++)be&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,C.get(F).__webglTexture,O,Be+Vn),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,C.get(ne).__webglTexture,ee,et+Vn)),z.blitFramebuffer(Le,qe,ce,ge,Ve,nt,ce,ge,z.DEPTH_BUFFER_BIT,z.NEAREST);$.bindFramebuffer(z.READ_FRAMEBUFFER,null),$.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(O!==0||F.isRenderTargetTexture||C.has(F)){let Bt=C.get(F),Ct=C.get(ne);$.bindFramebuffer(z.READ_FRAMEBUFFER,Gf),$.bindFramebuffer(z.DRAW_FRAMEBUFFER,Wf);for(let Jt=0;Jt<Ae;Jt++)be?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Bt.__webglTexture,O,Be+Jt):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Bt.__webglTexture,O),ot?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ct.__webglTexture,ee,et+Jt):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Ct.__webglTexture,ee),O!==0?z.blitFramebuffer(Le,qe,ce,ge,Ve,nt,ce,ge,z.COLOR_BUFFER_BIT,z.NEAREST):ot?z.copyTexSubImage3D(Pt,ee,Ve,nt,et+Jt,Le,qe,ce,ge):z.copyTexSubImage2D(Pt,ee,Ve,nt,Le,qe,ce,ge);$.bindFramebuffer(z.READ_FRAMEBUFFER,null),$.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else ot?F.isDataTexture||F.isData3DTexture?z.texSubImage3D(Pt,ee,Ve,nt,et,ce,ge,Ae,Mt,tt,Tt.data):ne.isCompressedArrayTexture?z.compressedTexSubImage3D(Pt,ee,Ve,nt,et,ce,ge,Ae,Mt,Tt.data):z.texSubImage3D(Pt,ee,Ve,nt,et,ce,ge,Ae,Mt,tt,Tt):F.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ee,Ve,nt,ce,ge,Mt,tt,Tt.data):F.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ee,Ve,nt,Tt.width,Tt.height,Mt,Tt.data):z.texSubImage2D(z.TEXTURE_2D,ee,Ve,nt,ce,ge,Mt,tt,Tt);z.pixelStorei(z.UNPACK_ROW_LENGTH,St),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,An),z.pixelStorei(z.UNPACK_SKIP_PIXELS,ms),z.pixelStorei(z.UNPACK_SKIP_ROWS,Hn),z.pixelStorei(z.UNPACK_SKIP_IMAGES,gs),ee===0&&ne.generateMipmaps&&z.generateMipmap(Pt),$.unbindTexture()},this.initRenderTarget=function(F){C.get(F).__webglFramebuffer===void 0&&G.setupRenderTarget(F)},this.initTexture=function(F){F.isCubeTexture?G.setTextureCube(F,0):F.isData3DTexture?G.setTexture3D(F,0):F.isDataArrayTexture||F.isCompressedArrayTexture?G.setTexture2DArray(F,0):G.setTexture2D(F,0),$.unbindTexture()},this.resetState=function(){P=0,T=0,I=null,$.reset(),Ce.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=At._getDrawingBufferColorSpace(e),t.unpackColorSpace=At._getUnpackColorSpace()}};async function og(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Re),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let l=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),c=r.getParameter(r.MAX_VIEWPORT_DIMS),f=(g,u)=>{let v=Math.min(g/a.x,u/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*v)),Math.max(1,Math.floor(a.y*v))]},[d,h]=f(Math.min(l,c?.[0]??l),Math.min(l,c?.[1]??l)),p=document.createElement("canvas"),m=p.getContext("2d",{alpha:!1});if(!m)throw new Error("Could not create the image canvas.");let x=s.filter(g=>g?.visible);try{for(let g of x)g.visible=!1;if(n.setDrawingBufferSize(d,h,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<d||r.drawingBufferHeight<h)&&([d,h]=f(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(d,h,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==d||r.drawingBufferHeight!==h)throw new Error("Could not render the full image.");p.width=d,p.height=h,m.drawImage(n.domElement,0,0)}finally{for(let g of x)g.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await Rp(p,i),{width:d,height:h}}async function Rp(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function lg(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var cg=`varying vec3 lacquerPosition;
`,g_=`
  float lacquerHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z) - .5;
  }

  float lacquerNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 t = smoothstep(vec2(0.), vec2(1.), fract(p));
    return mix(mix(lacquerHash(cell), lacquerHash(cell + vec2(1,0)), t.x),
               mix(lacquerHash(cell + vec2(0,1)), lacquerHash(cell + 1.), t.x), t.y);
  }
`,x_=`
  {
    vec3 p = lacquerPosition;
    vec3 dx = dFdx(p), dy = dFdy(p);
    vec3 footprint = max(abs(dx) + abs(dy), vec3(.00001));
    float pixel = max(footprint.x, max(footprint.y, footprint.z));

    // Two oblique projections keep the spray pattern continuous over curves.
    float mist = lacquerNoise((p.xz + p.y * vec2(.83, -.54)) * vec2(4.8, 7.));
    float fleck = lacquerNoise((p.xy + p.z * vec2(.46, .91)) * 53.)
                  * (1. - smoothstep(.006, .026, pixel));
    float grain = lacquerHash(floor((p.xz + p.y * vec2(-.7, .6)) * 390.))
                  * (1. - smoothstep(.0009, .0035, pixel));

    // Project each face on its broadest plane. Take derivatives before
    // choosing axes so a change of plane never inflates the filter width.
    vec3 n = abs(cross(dx, dy));
    bool side = n.x > max(n.y, n.z);
    vec2 uv = side ? p.yz : (n.y > n.z ? p.xz : p.xy);
    vec2 width = side ? footprint.yz : (n.y > n.z ? footprint.xz : footprint.xy);
    vec2 pitch = side ? vec2(.153, .29) : vec2(.32, .19);
    vec2 tile = uv / pitch + vec2(.5, .37);
    vec2 dist = (fract(tile + .5) - .5) * pitch;
    float panel = lacquerHash(floor(tile)) * (1. - smoothstep(.02, .075, pixel));

    vec2 aa = .5 * width;
    vec2 fade = 1. - smoothstep(vec2(.002), vec2(.016), width);
    vec2 cut = fade * (1. - smoothstep(.001 - aa, .002 + aa, abs(dist)));
    vec2 lip = fade * (1. - smoothstep(.0006 - aa, .0016 + aa, abs(dist - .0034)));
    float seam = max(cut.x, cut.y);
    float rim = max(lip.x, lip.y);

    // Rows of pinpoints with a worn crescent on the edge of each impression.
    float along = (fract(tile.y * 8.) - .5) * pitch.y * .125;
    vec2 offset = vec2(dist.x - .009, along);
    float resolve = 1. - smoothstep(.0018, .008, pixel);
    float core = resolve * (1. - smoothstep(.0014 - .5 * pixel, .0025 + .5 * pixel, length(offset)));
    float crescent = resolve * (1. - smoothstep(.002 - .5 * pixel, .003 + .5 * pixel,
                                                length(offset - vec2(.001,.0012)))) * (1. - core);

    float chalk = smoothstep(.04, .46, mist + .46 * fleck) * (.064 + .12 * rim);
    vec3 paint = diffuseColor.rgb;
    float luma = dot(paint, vec3(.2126, .7152, .0722));
    paint = mix(paint, vec3(luma + .085), chalk);
    paint *= 1. + .105 * mist + .082 * fleck + .16 * grain + .075 * panel;
    diffuseColor.rgb = paint * (1. - .26 * seam + .13 * rim - .36 * core + .19 * crescent);
    roughnessFactor = clamp(roughnessFactor + .095 * mist + .09 * fleck + .11 * grain
                            + .075 * panel + chalk + .1 * (seam + core) - .06 * rim, .04, 1.);
  }
`;function tf(n){return n.onBeforeCompile=e=>{e.vertexShader=cg+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),e.fragmentShader=cg+g_+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+x_)},n.customProgramCacheKey=()=>"lacquer-v1",n.needsUpdate=!0,n}var Ip=2*Math.PI,dg=[-1,1],pg=Ot.lerp,v_=14804197,y_=13224650,fg=10265771,yl=6449778,hg=3160131,b_=4412774,Cp=12502730,bl=1647662,w_=2369063;function wl(){let n=[],e=[],t=[],i=[],s=new Ze;function r(d,h,p=1){return n.push(...d),s.set(h).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(d,h,p,m=!1){let x=n.length/3;d.forEach((g,u)=>{for(let v=0;v<h;v++){let[y,b,S]=p(g,Ip*v/h,u,v);if(r(y,b,S),!u)continue;let M=x+h*(u-1)+v,E=x+h*(u-1)+(v+1)%h;m?t.push(M,M+h,E,E,M+h,E+h):t.push(M,E,M+h,E,E+h,M+h)}})}function o(d,h,p,m,x){let g=n.length/3;x&&d.scale(...x),m&&d.applyQuaternion(m),d.translate(...p);let{position:u,normal:v}=d.attributes;i.push([g,v.array]);for(let y=0;y<u.count;y++)r([u.getX(y),u.getY(y),u.getZ(y)],h);for(let y of d.index.array)t.push(g+y);d.dispose()}function l(d,h,p){o(new ni(1,24,13),d,h,null,p)}function c(d,h,p,m,x=m){let g=new V(...h),u=new V(...p),v=u.clone().sub(g),y=new Ln().setFromUnitVectors(new V(0,1,0),v.clone().normalize());o(new Wi(x,m,v.length(),m>.014?32:14),d,g.lerp(u,.5).toArray(),y)}function f(d,h,p=16777215){let m=new at;m.setAttribute("position",new Ge(n,3)),m.setAttribute("color",new Ge(e,3)),m.setIndex(t),m.computeVertexNormals();for(let[v,y]of i)m.attributes.normal.array.set(y,v*3);let x=h==="trim-inlays",g=new rn({color:p,metalness:x?.18:.045,roughness:x?.48:.62,vertexColors:!0,side:Ft});tf(g);let u=new dt(m,g);return u.name=h,u.castShadow=u.receiveShadow=!0,d.add(u),u}return{lathe:a,ball:l,rod:c,render:f,add:o}}function nf(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let l=n[i+1][o],c=a-(n[i-1]?.[o]??a),f=l-a,d=(n[i+2]?.[o]??l)-l,h=(p,m)=>p*m<=0?0:2*p*m/(p+m);return pg(a,l,r*r*(3-2*r))+r*(1-r)*((1-r)*h(c,f)-r*h(f,d))}))}return t.push(n.at(-1)),t}function Pp(n,e){let t=n==="dusk",i=n==="mist"||t,s=new yt;s.name="blue-miniature";let r=wl(),a=wl(),o=wl(),l=t?12042696:i?v_:y_,c=t?7701390:i?b_:9344667;function f(p,m,x){let g=nf(p,5);r.lathe(g,64,([u,v,y,b,S],M)=>{let E=Math.sin(M),R=[v*Math.cos(M),y+E*(E<0?S:b),u],_=E<-.01?x:m;return[R,_,1-.045*Math.exp(-Math.abs(E)*7)]})}if(i)if(f(t?[[-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],[-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],[.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],[.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],[1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]]:[[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],[-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],[.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],[1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],l,c),f(t?[[-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],[-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]]:[[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],[-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],t?10201781:13883352,fg),o.ball(bl,[0,.153,-.184],[.095,.085,.014]),o.ball(hg,[0,.155,-.172],[.078,.066,.009]),t){for(let[p,m,x]of[[-.18,.153,.097],[-1.055,.155,.069]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([g,u],v,y)=>[[x*u*Math.cos(v),m+.88*x*u*Math.sin(v),p+g*Math.sign(p+.6)],y===0?yl:y===3?bl:Cp]);o.ball(bl,[0,.155,-1.056],[.063,.054,.007])}else o.ball(4674399,[0,.153,-1.012],[.067,.061,.018]),o.ball(bl,[0,.15,-1.022],[.052,.05,.011]);else f([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],l,c),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(bl,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016);let d=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function h(p,m,x,g){let u=Math.cos(x),v=Math.sin(x);a.lathe(p,d.length,([y,b,S,M,E],R,_,A)=>{let[P,T]=d[A],I=(A===5||A===21)&&_>2,N=(_<2?.9:1)*(I?.73:A<5?.94:1);return[[m*(y*u-E*T*v),b+y*v+E*T*u,pg(S,M,P)],g,N]},m<0)}for(let p of dg){h(nf(t?[[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],[1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],[2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:i?[[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],[1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:[[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],[1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]],5),p,0,l),h(nf(t?[[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],[.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:i?[[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],[.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:[[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],[.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]],4),p,t?.829:i?.91:.82,l),o.ball(i?3754324:5988964,[.121*p,i?-.043:.013,-.092],i?[.077,.058,.323]:[.053,.041,.255]);let g=p>0?5400932:7821141;if(t||o.ball(g,[p*(i?2.225:2.082),i?.06:.093,i?-.269:.015],[.014,.009,.022]),t)o.ball(g,[p*2.246,.034,-.199],[.009,.007,.015]);else if(i)for(let u of[-.96,-.83])o.rod(yl,[p*.047,.235,u],[p*.065,.253,u-.042],.007,.005)}if(!i){h(nf([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,yl);let p=wl();for(let x=0;x<3;x++){let g=Ip*x/3,u=(v,y,b)=>[Math.cos(g)*v-Math.sin(g)*y,Math.sin(g)*v+Math.cos(g)*y,b];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([v,y,b],S)=>[u(v,b+y*Math.cos(S),.38*y*Math.sin(S)),v>.26?yl:2567734])}let m=p.render(s,"spinning-art");if(m.position.set(0,.027,-1.137),m.material.transparent=!0,m.material.opacity=e==="studio"?.92:.62,m.material.depthWrite=!1,m.castShadow=!1,e==="studio"){let x=wl(),g=new Ln().setFromAxisAngle(new V(0,1,0),Math.PI/2);for(let u of[0,-1,1]){let v=u*.296,y=u?-.129:.612,b=u?-.351:-.345,S=u?.051:.042,M=[.066*u,-.054,u?-.095:.534],E=[v*.83,b+.118,y-.025];x.rod(yl,M,E,.016,.013),x.rod(Cp,E,[v,b+.031,y],.013,.009),x.rod(hg,[v,b+.031,y],[v,b,y],.012,.011),x.rod(6712172,[v,b+.122,y-.025],[u*.052,-.063,u?.039:.577],.005),x.add(new ii(S,.015,16,48),w_,[v,b,y],g),x.rod(8750468,[v-.014,b,y],[v+.014,b,y],S-.012),x.rod(3948610,[v-.015,b,y],[v+.015,b,y],S*.52),x.rod(fg,[v-.016,b,y],[v+.016,b,y],S*.28);for(let R of dg)for(let _=0;_<6;_++){let A=Ip*_/6;x.ball(Cp,[v+R*.015,b+S*.4*Math.sin(A),y+S*.4*Math.cos(A)],[.0015,.002,.002])}}x.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var __=4343892,M_=14211027,kp={graphite:{paint:__,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:M_,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function Wa(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function S_(n,e){let{sweep:t,depth:i}=kp[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function sf(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return Pp(n,e);if(!Object.hasOwn(kp,n))return Pp("cloud",e);let t=kp[n],i=new yt;i.name="blue-miniature";let s=new rn({color:t.paint,metalness:.27,roughness:.51,side:Ft}),r=new rn({color:t.edge,metalness:.43,roughness:.55}),a=new rn({color:t.crest,metalness:.27,roughness:.63}),o=[],l=[],c=[],f=(v,y,b=1)=>{let S=Math.abs(v),M=S_(n,S),E=Math.pow(Math.max(0,Math.sin(y*Math.PI)),.72),R=Math.exp(-Math.pow(v*9,2))*(1-.52*y);return[v*(2.1-.055*y),M.rise+b*M.thick*E+.085*R*E,M.front+(M.back-M.front)*y]};for(let v of[1,-1]){let y=o.length/3;for(let b=0;b<=20;b++)for(let S=0;S<=80;S++)if(o.push(...f(S/40-1,b/20,v)),S&&b){let M=y+b*81+S;v>0?l.push(M-82,M-81,M,M-82,M,M-1):l.push(M-82,M,M-81,M-82,M-1,M)}}let d=new at;d.setAttribute("position",new Ge(o,3)),d.setIndex(l),d.computeVertexNormals();let h=new dt(d,s);h.name="sculpted-wing",i.add(h);function p(v,y,b,S){let E=R=>{let _=f(v+(b-v)*R/24,y+(S-y)*R/24);return _[1]+=.006,_};for(let R=0;R<24;R++)c.push(...E(R),...E(R+1))}function m(v,y,b,S,M=[0,0,0]){let E=new dt(v,y);E.position.set(...b),E.scale.set(...S),E.rotation.set(...M),i.add(E)}let x=new ni(1,32,18),g=new wi;m(x,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),m(x,r,[0,.245,.2],[.068,.007,.14]);for(let v of[-1,1]){for(let b of[.135,.36,.75,.92])p(b*v,.07,b*v,.93);p(.14*v,.78,.99*v,.78),p(.14*v,.92,.99*v,.92),p(.39*v,.09,.95*v,.09);let y=f(v*.956,.55);m(g,r,y,[.11,.009,.11],[0,.49*v,.11*v])}let u=new at;return u.setAttribute("position",new Ge(c,3)),i.add(new Go(u,new Gi({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(v=>{v.userData.assetId=e,v.isMesh&&(v.castShadow=v.receiveShadow=!0)}),i}var E_={cloud:{outline:"M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z",trim:"M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z"},dusk:{outline:"M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z",trim:"M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function lr(n,e=24){let t=Wa(n),{outline:i,enamel:s,trim:r,prop:a=""}=E_[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function Lp(n){return Math.round(Ot.clamp(32*(42/n)**.32,22,38))}function ug(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function T_(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(l=>e(r,l[0])||e(r,l[l.length-1]));if(a<0){let l=s[0];if(t.some(c=>e(l,c[0])||e(l,c[c.length-1]))){s.reverse();continue}Math.abs(r[0]-l[0])===360&&l[1]<-60&&s.push([r[0],-90],[l[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function mg(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of T_(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new Dr(n)}var gg=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
uniform sampler2D atlas;
uniform vec3 sunDir;
uniform float spacing;
float graticule(vec2 d) {
  vec2 px = max(fwidth(d), vec2(.000001));
  vec2 dist = abs(fract(d+.5)-.5)/px;
  vec2 ink = (1.-smoothstep(vec2(.0),vec2(1.1),dist)) * (1.-smoothstep(.025,.09,px));
  return max(ink.x,ink.y);
}
void main() {
  vec3 n = normalize(vNormal);
  float sun = dot(n,sunDir);
  float light = smoothstep(-.23,.28,sun);
  float edge = 1.-clamp(dot(n,normalize(cameraPosition-vWorld)),0.,1.);
  vec3 atlasColor = texture2D(atlas,vUv).rgb;
  float mask = atlasColor.r;
  float shelf = (atlasColor.b + atlasColor.g) * .5 - mask;
  float land = smoothstep(.32,.68,mask);
  float rim = 1.-smoothstep(.04,.46,abs(mask-.5));
  vec3 sea = mix(vec3(.026,.073,.122), vec3(.044,.163,.234), light);
  vec3 shore = mix(vec3(.087,.166,.205), vec3(.12,.28,.305),light);
  vec3 ink = vec3(.50,.77,.82);
  vec3 color = mix(sea,shore,land) + rim*ink*.24 + shelf*vec3(.01,.061,.068);
  color += vec3(.09,.04,.005)*(1.-smoothstep(.0,.14,abs(sun)));
  vec2 degrees = (vUv-.5)*vec2(360.,180.);
  vec2 cell = degrees / pow(5.,floor(spacing));
  // Fade both line weights across each power of five.
  float sharedGrid = graticule(cell*.2);
  float grid = mix(graticule(cell),sharedGrid,fract(spacing));
  float major = mix(sharedGrid,graticule(cell*.04),fract(spacing));
  color += ink*(.113*grid + .056*major)*(1.-edge*edge);
  color += ink*(.068*edge*edge + .35*pow(edge,16.));
  gl_FragColor = vec4(color,1.);
}`;function A_(n){let e=new Map;for(let t of n.assets){if(!kt(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:Wa(t),level:Gn(t),ids:[],names:[]};r.ids.push(s),r.names.push(ht(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function xg(n,e){let t=A_(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),l;try{l=new cs({antialias:!0,alpha:!0})}catch{}let c=new $t(25,1,.01,70),f=new _i,d=new Map,h=new $i(14084607,9076869,1.55),p=new On(16770763,3.8);p.position.set(-3,3,-2);let m=new On(10081791,2.6);m.position.set(3,.6,1),f.add(h,p,m);let x=i.querySelector(".hangar-caption"),g=i.querySelector(".hangar-controls"),u=new Nn,v=new V,y=new bt,b,S,M,E,R,_,A,P,T,I,N=matchMedia("(prefers-reduced-motion: reduce)"),D=!1,H=-1/0;function k(){return["cloud","mist","dusk"].includes(I?.style)}function B(J){!T||!l||N.matches||(!document.hidden&&J-H>=1e3/30&&(H=J,T.rotation.z=J*.018,l.render(f,c)),P=requestAnimationFrame(B))}function Q(){cancelAnimationFrame(P),T&&!N.matches&&(P=requestAnimationFrame(B))}N.addEventListener("change",Q);function W(){if(!b||!l)return;let J=k()?8.7:5;c.position.set(0,Math.sin(E)*J,Math.cos(E)*J),c.lookAt(0,0,0),k()&&!D&&c.rotateZ(I.style==="mist"?-.18:-.092),b.rotation.y=M,c.zoom=1,c.clearViewOffset(),c.updateMatrixWorld(),b.updateMatrixWorld(),u.makeEmpty(),b.traverse($=>{let L=$.geometry?.attributes.position;if(!(!L||$===T||!$.visible)){y.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply($.matrixWorld);for(let C=0;C<L.count;C++)u.expandByPoint(v.fromBufferAttribute(L,C).applyMatrix4(y))}});let{min:de,max:q}=u,Z=_<660||c.aspect<1.6,le=Z?x.offsetTop+x.offsetHeight+8:A*.1,pe=Z?g.offsetTop-8:A*.9,z=Z?.9:Ot.clamp(1.05-.155*c.aspect,.66,.8),ke=Math.min(2*z/(q.x-de.x),2*Math.max(.25,(pe-le)/A)/(q.y-de.y));c.zoom=ke*S*(k()?1.055:1);let ve=(de.x+q.x)*c.zoom/4-(Z?0:.055),Ee=-(de.y+q.y)*c.zoom/4;c.setViewOffset(_,A,_*ve,A*Ee+(A-le-pe)/2,_,A),l.render(f,c)}function ae(){D=!1;let J=b?.userData.style==="pearl";M=J?.19:.52,E=J?1.47:.76,k()&&(M=I.style==="cloud"?.74:I.style==="dusk"?.54:.63,E=I.style==="cloud"?.57:.48),S=1,W()}function ie(J){b&&f.remove(b),I=J,De.textContent="Drag to rotate \xB7 Scroll to zoom",l&&(l.shadowMap.enabled=k(),l.shadowMap.type=Ua,p.castShadow=k(),k()?(p.position.set(2.8,4,-.8),h.intensity=1.7,p.intensity=3.45,m.intensity=1.28,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),h.intensity=1.55,p.intensity=3.8,m.intensity=2.6)),d.has(J.style)||d.set(J.style,sf(J.style)),b=d.get(J.style),b.userData.style=J.style,T=b.getObjectByName("spinning-art"),Q(),f.add(b);let de=b.getObjectByName("display-wheels");X.hidden=!de,de&&(X.setAttribute("aria-pressed",String(de.visible)),X.onclick=()=>{de.visible=!de.visible,X.setAttribute("aria-pressed",String(de.visible)),W()}),i.dataset.finish=J.style,r.textContent=J.ids.length?J.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=J.title,o.textContent=J.ids.length?J.names.join("   \xB7   "):"Unavailable for photo assignments";for(let q of s.children)q.setAttribute("aria-pressed",String(q.dataset.style===J.style));ae()}for(let J of t){let de=document.createElement("button");de.type="button",de.dataset.style=J.style;let q=document.createElement("span");q.textContent=J.title.replace(" (Block 40)","");let Z=document.createElement("small");if(Z.textContent=J.ids.length?J.level+" \xD7 "+J.ids.length:"Art only",J.ids.length||de.classList.add("hangar-concept"),J.ids.length){let le=document.createElement("i");le.innerHTML=lr({roster:{id:J.ids[0],type:J.title}},32),de.append(le)}de.append(q,Z),de.onclick=()=>ie(J),s.append(de)}let re=i.querySelector(".hangar-controls"),De=re.querySelector("span");De.setAttribute("role","status");let Ue=re.querySelector("button");Ue.onclick=ae;let K=document.createElement("button");K.type="button",K.textContent="Side view",K.onclick=()=>{D=!0,M=1.51,E=.032,S=1,W()};let fe=document.createElement("button");fe.type="button",fe.textContent="Save still \u2193",fe.setAttribute("aria-label","Save aircraft still");let X=document.createElement("button");X.type="button",X.textContent="Wheels",X.hidden=!0,re.insertBefore(X,Ue),re.insertBefore(K,Ue),re.insertBefore(fe,Ue);let j=new Image;j.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,fe.onclick=async()=>{if(!l||fe.disabled)return;fe.disabled=!0;let J=document.createElement("canvas"),de=l.domElement,q=l.getPixelRatio(),Z=I.style,le=I.title.replace(/[^a-z0-9]+/gi,"-");try{l.setPixelRatio(Math.min(3,Math.max(q,2080/_))),W(),J.width=de.width,J.height=de.height;let pe=J.getContext("2d");pe.drawImage(de,0,0),l.setPixelRatio(q),W(),await j.decode();let z=J.width,ke=J.height,ve=Math.max(z/j.width,ke/j.height),Ee=j.width*ve,$=j.height*ve;pe.globalCompositeOperation="destination-over",Z==="pearl"&&(pe.filter="sepia(.44) brightness(.83)"),pe.drawImage(j,(z-Ee)/2,(ke-$)/2,Ee,$);let L=await new Promise(se=>J.toBlob(se,"image/png"));if(!L)throw new Error("PNG unavailable");if(!i.isConnected)return;let C=document.createElement("a"),G=URL.createObjectURL(L);C.href=G,C.download="Coral-Horizon-"+le+".png",C.click(),setTimeout(()=>URL.revokeObjectURL(G),3e4),De.textContent="PNG download started"}catch{i.isConnected&&(l.setPixelRatio(q),W(),De.textContent="Could not save still")}finally{fe.disabled=!1}};function te(){l&&(_=Math.max(1,i.clientWidth),A=Math.max(1,i.clientHeight),l.setSize(_,A,!1),c.aspect=_/A,W())}if(l){l.setPixelRatio(Math.min(devicePixelRatio,2)),l.toneMapping=Yi,l.toneMappingExposure=1.02;let J=l.domElement;J.tabIndex=0,J.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(J);let de=Ot.clamp;J.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),J.onpointerdown=q=>{J.setPointerCapture(q.pointerId),R=[q.clientX,q.clientY]},J.onpointermove=q=>{if(q.pointerType==="mouse"&&!N.matches){let Z=de(.5-q.offsetX/_,-.5,.5),le=de(.5-q.offsetY/A,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${Z*24}px,${le*14}px)`)}R&&(M+=(q.clientX-R[0])*.009,E=de(E+(q.clientY-R[1])*.009,-1.54,1.54),R=[q.clientX,q.clientY],W())},J.onpointerup=J.onpointercancel=J.onlostpointercapture=()=>{R=null},J.onwheel=q=>{q.preventDefault(),S=de(S*Math.exp(-q.deltaY*.0017),.58,2.8),W()},J.onkeydown=q=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(q.key)&&(q.preventDefault(),q.stopPropagation(),q.key.startsWith("Arrow")?(M+=q.key==="ArrowLeft"?-.15:q.key==="ArrowRight"?.15:0,E=de(E+(q.key==="ArrowDown"?-.15:q.key==="ArrowUp"?.15:0),-1.54,1.54)):S=de(S*(q.key==="-"?.9:1.1),.58,2.8),W())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let he=new ResizeObserver(te);return he.observe(i),te(),ie(t[0]),()=>{he.disconnect(),cancelAnimationFrame(P),N.removeEventListener("change",Q),p.shadow.dispose();let J=new Set,de=new Set;for(let q of d.values())q.traverse(Z=>{Z.geometry&&de.add(Z.geometry),Z.material&&J.add(Z.material)});for(let q of de)q.dispose();for(let q of J)q.dispose();l?.dispose(),l?.forceContextLoss()}}var R_=-.615,vg=.008,yg=.714,C_=11186613,I_=4541520,bg=[-1,1];function wg(){let n=[],e=[],t=[],i=[],s=new Ze;function r(h,p=!1,m=!1){let x=(u,v,y)=>m?t.push(u,y,v):t.push(u,v,y),g;for(let u of h){let v=n.length/3;for(let[y,b,S,M]of u)n.push(y,b,S),i.push(p?1:0),s.set(M),e.push(s.r,s.g,s.b);if(g!==void 0){let y=Math.max(v-g,u.length);for(let b=0;b<y;b++){let S=(b+1)%y;v-g===1?x(g,v+S,v+b):u.length===1?x(g+b,g+S,v):(x(g+b,g+S,v+b),x(g+S,v+S,v+b))}}g=v}}function a(h,p=!1,m=0){r(h.map(([x,g,u,v,y])=>Array.from({length:u?48:1},(b,S)=>{let M=S*Math.PI/24;return[x,v+g*Math.cos(M),m+u*Math.sin(M),y]})),p)}let o=16251386,l=13752543,c=16777215;a([[-.995,0,0,.002,l],[-.92,.028,.065,.001,l],[-.78,.065,.149,-.002,o],[-.61,.088,.175,-.004,o],[-.31,.112,.193,.004,o],[.03,.12,.17,.005,o],[.261,.111,.124,.007,o],[.38,.096,.105,0,o],[.505,.091,.09,-.004,o],[.724,.076,.083,-.008,o],[.808,.069,.077,-.012,l],[.82,.066,.075,-.013,12502733],[1.06,.031,.032,-.025,13884385],[1.19,0,0,-.03,c]]),a([[.02,0,0,.099,l],[.25,.033,.063,.107,c],[.425,.051,.079,.092,l],[.589,.041,.075,.083,l],[.697,.022,.056,.066,l],[.74,0,0,.052,l]]),a([[.256,0,0,.132,o],[.316,.025,.044,.126,o],[.444,.053,.064,.116,o],[.535,.058,.066,.11,o],[.585,.055,.062,.104,l],[.59,.055,.061,.103,l],[.654,.041,.052,.089,o],[.724,.013,.026,.071,o],[.735,0,0,.063,o]],!0);for(let h of bg)a([[-1.068,0,0,.016,4278355],[-1.066,.059,.056,.016,1515049],[-1.063,.065,.064,.016,6450812],[-1.058,.067,.067,.016,9673119],[-.965,.074,.074,.016,5462884],[-.94,.075,.075,.016,9476250],[-.934,.076,.076,.016,3489095],[-.924,.077,.077,.016,l],[-.78,.083,.088,.008,o],[-.532,.098,.097,.006,o],[-.283,.098,.099,.006,15987700],[.038,.081,.096,-.006,l],[.194,.072,.078,-.01,15396079],[.324,0,0,-.012,l]],!1,h*.107);let f=[[0,0,l],[.027,.31,l],[.11,.53,l],[.126,.57,o],[.37,.86,o],[.68,1,o],[.89,.72,o],[.976,.37,c],[1,0,c],[.967,-.34,c],[.69,-.64,o],[.27,-.57,o],[.075,-.28,l]];for(let h of bg){let p=function(m,x){let g=Math.cos(x),u=Math.sin(x);r(m.map(([v,y,b,S,M])=>M?f.map(([E,R,_])=>[b+(S-b)*E,y+g*R*M,h*(v-u*R*M),_]):[[b,y,h*v,l]]),!1,h>0)};p([[0,.004,-.747,.43,.067],[.122,.005,-.73,.281,.06],[.211,.005,-.69,.196,.047],[.436,.005,-.625,-.094,.025],[.674,.008,-.594,-.401,.014],[.708,.008,-.606,-.445,.009],[yg,vg,R_,-.458,.004],[yg+.001,vg,-.606,-.468,.001]],0),p([[.115,.002,-.858,-.328,.035],[.166,.054,-.882,-.432,.027],[.226,.136,-.919,-.568,.022],[.317,.263,-.978,-.786,.011],[.326,.27,-.959,-.8,.002]],.96),p([[.053,.008,-.016,.568,.027],[.102,.013,-.01,.503,.021],[.313,.019,.073,.215,.012],[.344,.019,.113,.174,.002]],.02),p([[.159,-.003,-.931,-.632,.019],[.286,-.018,-.934,-.631,.013],[.374,-.025,-.902,-.705,.006],[.376,-.025,-.895,-.71,.001]],-.12)}let d=new at;return d.setAttribute("position",new Ge(n,3)),d.setAttribute("color",new Ge(e,3)),d.setAttribute("glazed",new Ge(i,1)),d.setIndex(t),d.computeVertexNormals(),d}function Dp(n,e){let t=e==="kestrel",i=new rn({color:t?I_:C_,vertexColors:!0,side:Ft,metalness:t?.18:.27,roughness:t?.59:.51});tf(i);let s=i.onBeforeCompile;i.customProgramCacheKey=()=>"sky-matte-v7",i.onBeforeCompile=a=>{s(a);let o=`varying float vGlazed;
`;a.vertexShader=o+`attribute float glazed;
`+a.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vGlazed = glazed;`),a.fragmentShader=o+a.fragmentShader.replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      vec3 eye = normalize(vViewPosition);
      vec3 skyRay = reflect(-eye,normal);
      // The portrait studio is Y-up. Over the radius-100 globe, the local
      // vertical points out from Earth's centre. Keep directions in view space.
      vec3 skyUp = dot(cameraPosition,cameraPosition)>10000.
        ? normalize(cameraPosition) : vec3(0.,1.,0.);
      vec3 zenith = mat3(viewMatrix)*skyUp;
      float rim = pow(1.-saturate(dot(eye,normal)),3.);
      float height = dot(skyRay,zenith)-.055;
      float blur = mix(.24,.045,vGlazed) + min(.25,fwidth(height));
      float horizon = 1.-smoothstep(0.,blur,abs(height));
      float sky = smoothstep(-.35,.65,height);
      vec3 light = mix(vec3(.075,.082,.09),vec3(.36,.395,.43),sky);
      // Base reflections on the current fill and the visible daylight.
      vec3 skyFill = ambientLightColor;
      #if NUM_HEMI_LIGHTS > 0
        skyFill += hemisphereLights[0].skyColor;
      #endif
      float skyEnergy = dot(skyFill,vec3(.2126,.7152,.0722));
      float sunsetGlint = 0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 sunView = directionalLights[0].direction;
        float elevation = dot(sunView,zenith);
        float sunPower = saturate(directionalLights[0].color.r*.35);
        float dayWeight = smoothstep(-.13,.22,elevation);
        skyEnergy = max(skyEnergy,1.42*sunPower)*mix(.18,1.,dayWeight);
        float dusk = smoothstep(-.07,.04,elevation)*(1.-smoothstep(.06,.36,elevation));
        sunsetGlint = sunPower*dusk*smoothstep(.87,.998,dot(skyRay,sunView));
      #endif
      float skyStrength = smoothstep(0.,1.4,skyEnergy);
      vec3 warm = vec3(.08,.039,.015)*sunsetGlint;
      if (vGlazed > .5) {
        // Smoked glass catches the brighter sky near the curved edges.
        diffuseColor.rgb = mix(vec3(.009,.017,.024),vec3(.033,.054,.071),sky);
        metalnessFactor = .12;
        roughnessFactor = .18;
        totalEmissiveRadiance += skyStrength*(light*(.038+.43*rim) + vec3(.085,.092,.10)*horizon) + warm;
      } else {
        // A soft mottled wash over the existing lacquer seams. Use signed
        // coordinates so the paint varies continuously across the surface.
        vec2 paintUV = lacquerPosition.xz + lacquerPosition.y*vec2(.48,-.74);
        float footprint = length(fwidth(paintUV));
        float coat = lacquerNoise(paintUV*vec2(2.9,3.8)+.26*lacquerNoise(paintUV*8.));
        float wear = lacquerNoise(paintUV*vec2(27.,13.))
                   * (1.-smoothstep(.01,.04,footprint));
        float wash = smoothstep(-.16,.16,coat+.14*wear)-.5;
        // The broad flat paint receives less skylight where it meets the
        // raised centre. Keep this soft contact shade fixed to the mesh.
        vec3 q = lacquerPosition;
        float centre = 1.-smoothstep(.125,.315,abs(q.z));
        float join = centre * (1.-smoothstep(.023,.106,abs(q.y)))
                     * smoothstep(-1.02,-.77,q.x) * (1.-smoothstep(-.04,.4,q.x));
        diffuseColor.rgb *= (1. - .35*join) * (1. + vec3(.22,.21,.195)*wash + .081*wear);
        roughnessFactor = clamp(roughnessFactor+.08*wash+.09*wear,.28,.94);
        totalEmissiveRadiance += skyStrength*(light*(diffuseColor.rgb*.53+.009)
                               + vec3(.081,.089,.096)*rim + vec3(.026,.029,.032)*horizon)
                               + .21*warm;
      }
    `).replace("#include <opaque_fragment>",`
      // Couple the foreground to the same air colour as the distant view.
      // Leave a little scattered blue at night even on unlit faces.
      float airDepth = smoothstep(.6,4.5,length(vViewPosition));
      float veil = mix(.025,.079,airDepth);
      vec3 haze = mix(vec3(.003,.006,.016),vec3(.28,.4,.57),skyStrength);
      outgoingLight = mix(outgoingLight,haze,veil);
      #include <opaque_fragment>
    `)};let r=new dt(n,i);return r.userData.variant=e,r}function _g(n){if(n!=="kestrel"&&n!=="morrow")throw new RangeError("Unknown artwork variant");return Dp(wg(),n)}function Mg(){let n=new yt,e=wg();return n.add(Dp(e,"morrow"),Dp(e,"kestrel")),n}function pn(n){return n?.side&&n.side!=="red"||n?.kind&&n.kind!=="aircraft"?null:/^R-AIR-\d+$/.test(n?.id)?"kestrel":/^R-PATROL-\d+$/.test(n?.id)?"morrow":null}function $r(n){return n==="onyx"||n==="ember"}function Sg(n,{box:e,finish:t}){let i=n==="onyx"?.97:.83,s=-3.31,r=.032,a=[4081742,4213328,4015950],o=[5265757,4608343,4805465,4542293],l=s-.59;for(let[c,f]of[.327,.502,.351].entries())e(a[c],l+f/2,.002,0,f,.008,i-2*r),l+=f;for(let c of[-1,1]){let f=c*(i-r)/2,d=s-.59;for(let[h,p]of[.16,.29,.22,.34,.17].entries())e(o[(h+c+1)%o.length],d+p/2,.002,f,p,.008,r),d+=p}t()}var _l=new V;function Ai(n,e,t,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;_l.copy(e),_l[i]=0,_l.normalize();let c=.5*a/(a+o),f=1-_l.angleTo(n)/l;return Math.sign(_l[t])===1?f*c:o/(a+o)+c+c*(1-f)}var Ls=class n extends wi{constructor(e=1,t=1,i=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new V,c=new V,f=new V(e,t,i).divideScalar(2).subScalar(r),d=this.attributes.position.array,h=this.attributes.normal.array,p=this.attributes.uv.array,m=d.length/6,x=new V,g=.5/a;for(let u=0,v=0;u<d.length;u+=3,v+=2)switch(l.fromArray(d,u),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),d[u+0]=f.x*Math.sign(l.x)+c.x*r,d[u+1]=f.y*Math.sign(l.y)+c.y*r,d[u+2]=f.z*Math.sign(l.z)+c.z*r,h[u+0]=c.x,h[u+1]=c.y,h[u+2]=c.z,Math.floor(u/m)){case 0:x.set(1,0,0),p[v+0]=Ai(x,c,"z","y",r,i),p[v+1]=1-Ai(x,c,"y","z",r,t);break;case 1:x.set(-1,0,0),p[v+0]=1-Ai(x,c,"z","y",r,i),p[v+1]=1-Ai(x,c,"y","z",r,t);break;case 2:x.set(0,1,0),p[v+0]=1-Ai(x,c,"x","z",r,e),p[v+1]=Ai(x,c,"z","x",r,i);break;case 3:x.set(0,-1,0),p[v+0]=1-Ai(x,c,"x","z",r,e),p[v+1]=1-Ai(x,c,"z","x",r,i);break;case 4:x.set(0,0,1),p[v+0]=1-Ai(x,c,"x","y",r,e),p[v+1]=1-Ai(x,c,"y","x",r,t);break;case 5:x.set(0,0,-1),p[v+0]=Ai(x,c,"x","y",r,e),p[v+1]=1-Ai(x,c,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}};var an=15855329,Ci=2239794,_n=6781314,Ds=16759586,Ns=16734483,Ml=11647415,cr=[-1,1],Ri=Math.PI/2;function Np(n,e,t){let{box:i,rod:s,cylinder:r,ball:a,add:o}=n;if(t){L_(n,e),P_(n,e);return}let l=1345925,c=new ii(.044,.012,6,16);o(new Ls(.85,.229,1.47,2,.041),an,0,.493,.71),o(new Ls(.9,.039,1.52,2,.017),l,0,.61,.71),o(new Ls(.716,.174,1.162,2,.026),an,0,.708,.66),i(_n,0,.8,.66,.761,.023,1.21);for(let f of cr){let d=f*.422;for(let h=0;h<10;h++)e.pane(h%4===0?.61:.15,d,.526,.058+h*.141,.017,.071,.093),s(an,.005,[d,.626,.053+h*.141],[d,.71,.053+h*.141]);for(let h of[.664,.71])s(Ml,.005,[d,h,.053],[d,h,1.323]);for(let h=0;h<7;h++)e.pane(h%3===0?.7:.24,f*.359,.717,.205+h*.147,.014,.064,.093);o(c,Ns,f*.441,.669,.455,1,1,1,0,Ri);for(let h of[-.044,.044])i(an,f*.441,.669+h,.455,.026,.026,.015);for(let[h,p]of[[.456,.19],[.668,.063]])i(an,f*.549,.233,h,.01,.242,p,-.55);for(let h=0;h<4;h++){let p=-1.628+h*.439;r(Ci,f*.558,.29,p,.043,.18,.043),r(_n,f*.558,.352,p,.046,.016,.046),s(_n,.006,[f*.558,.38,p],[f*.507,.447,p])}}for(let f=-3;f<=3;f++)e.pane(.42,f*.106,.521,1.446,.081,.078,.014),e.pane(.27,f*.089,.717,1.242,.07,.069,.012);k_(n)}function P_({add:n,box:e,ball:t,rod:i,cylinder:s},r){let a=new Ls(.315,.132,.876,2,.065),o=new ii(.129,.042,7,18,Math.PI);for(let c of cr){let f=c*.319;for(let d of[-1.102,-.585])e(_n,f,.42,d,.358,.082,.083),e(Ci,f,.469,d,.306,.021,.064),i(an,.024,[c*.115,.395,d],[c*.132,.825,d]),i(an,.021,[c*.132,.825,d],[c*.35,.799,d]),i(_n,.006,[c*.35,.799,d],[c*.35,.566,d]),s(Ds,c*.35,.764,d,.027,.035,.027);n(a,Ns,f,.534,-.872),t(Ns,f,.531,-.452,.147,.061,.129),e(Ci,f,.599,-.861,.219,.028,.714);for(let d of cr){let h=f+d*.129;s(Ns,h,.609,-.873,.043,.855,.043,Ri);for(let p of[-1.192,-.933,-.545])s(an,h,.609,p,.045,.036,.045,Ri)}n(o,Ns,f,.609,-.447,1,1,1,Ri),e(an,f,.656,-.721,.169,.095,.116),r.pane(.09,f,.735,-.696,.166,.076,.022,.29),e(_n,f,.775,-.684,.176,.009,.021);for(let d of[-1.142,-.97])e(_n,f,.648,d,.162,.063,.071);e(Ci,f,.616,-1.343,.114,.123,.118),e(Ml,f,.68,-1.343,.109,.012,.112)}e(2444119,0,.392,-1.84,.885,.022,.798);let l=new Xi(.165,.295,13,1,0,Math.PI/4);for(let c=0;c<8;c++)n(l,c%2?an:Ns,0,.405,-1.84,1,1,1,-Ri,0,c*Math.PI/4);for(let c of cr)e(an,c*.412,.405,-1.84,.014,.003,.746)}function k_({box:n,ball:e,rod:t,cylinder:i,add:s}){for(let a of cr){let o=a*.345;n(1472377,o,.652,-.296,.206,.541,.415),n(an,o,.923,-.296,.239,.037,.456),i(_n,o,.979,-.296,.103,.086,.103),e(an,o,1.117,-.296,.164,.184,.164);for(let l=0;l<6;l++)n(_n,a*.452,.693+l*.027,-.296,.012,.014,.271);for(let l=0;l<3;l++){let c=-.63-l*.19;i(_n,a*.384,.493,c,.066,.226,.066);for(let f of[.428,.587])i(Ds,a*.384,f,c,.07,.023,.07);i(Ci,a*.384,.615,c,.021,.026,.021)}}for(let a of cr){let o=a*.409;n(_n,o,.425,-1.853,.153,.09,.726);for(let c of[-2.13,-1.57])t(Ds,.035,[o,.458,c],[o,1.578,-2.17+(c+2.13)*.28]),i(Ci,o,.51,c,.054,.104,.054,0,0,Ri);let l=(c,f)=>{let d=c/5;return[o,.458+1.12*d,-2.13-d*.04+(f?.56*(1-.72*d):0)]};for(let c=0;c<5;c++)t(Ds,.018,l(c,c%2),l(c+1,(c+1)%2));for(let c of[1.439,1.595])n(Ds,a*.228,c,-2.09,.456,.047,.194);for(let c=0;c<4;c++)t(Ds,.012,[a*c*.103,1.462,-2.164],[a*(c+1)*.103,1.57,-2.164]);n(an,o,1.615,-2.09,.093,.057,.098)}i(Ci,0,.659,-.912,.217,.5,.217,0,0,Ri);for(let a=-8;a<=8;a++)i(_n,a*.028,.659,-.912,.223,.021,.223,0,0,Ri);for(let a of cr)n(_n,a*.27,.539,-.912,.034,.317,.352),i(Ds,a*.255,.659,-.912,.263,.028,.263,0,0,Ri),i(Ml,a*.286,.659,-.912,.085,.057,.085,0,0,Ri);t(Ci,.012,[0,.826,-.781],[0,1.643,-2.135]),i(Ci,0,1.55,-2.158,.091,.074,.091,0,0,Ri),t(Ci,.012,[0,1.561,-2.239],[0,1.038,-2.239]);let r=new ii(.146,.016,6,18);for(let a of[.614,.929])s(r,Ds,0,a,-2.239,1,1,1,Ri);for(let a=0;a<8;a++){let o=.146*Math.sin(a*Math.PI/4),l=-2.239+.146*Math.cos(a*Math.PI/4);i(Ds,o,.771,l,.012,.311,.012),i(Ml,o*.61,.764,-2.239+(l+2.239)*.61,.029,.248,.029),a%2===0&&t(_n,.008,[o,.929,l],[0,1.038,-2.239])}}function L_({add:n,box:e,rod:t,ball:i,cylinder:s},r){function o(d,h,p,m){return[[-.8*h,d,p],[-h,d,p+.13],[-h,d,m-.37],[-.72*h,d,m-.095],[0,d,m],[.72*h,d,m-.095],[h,d,m-.37],[h,d,p+.13],[.8*h,d,p]]}function l(d,h,p,m=!1){let x=[];for(let u=0;u<d.length;u++){let v=(u+1)%d.length;x.push(...d[u],...d[v],...h[u],...h[u],...d[v],...h[v])}for(let u=1;u<h.length-1;u++)x.push(...h[0],...h[u],...h[u+1]);let g=new at;g.setAttribute("position",new Ge(x,3)),g.computeVertexNormals(),m?r.glass(g,.27,p):n(g,p)}let c=o(.645,.389,-.158,1.293),f=o(.862,.344,-.132,1.047);l(o(.38,.459,-.29,1.455),o(.59,.402,-.182,1.365),an),l(o(.59,.413,-.193,1.368),c,1256761),l(c,f,1061960,!0);for(let d=0;d<c.length;d++){t(1256761,.014,c[d],f[d]);let h=(d+1)%c.length,p=d===1||d===6?4:d===3||d===4||d===8?2:1;for(let m=1;m<p;m++){let x=g=>g[d].map((u,v)=>u+(g[h][v]-u)*m/p);t(Ci,.008,x(c),x(f))}}l(o(.862,.402,-.207,1.115),o(.891,.413,-.212,1.139),1256761),l(o(.891,.41,-.21,1.136),o(.927,.37,-.162,1.083),an),l(o(.927,.279,.369,.992),o(.944,.265,.391,.971),Ns);for(let d of cr){i(an,d*.416,.921,.57,.021,.018,.028),t(_n,.01,[d*.39,.896,.57],[d*.416,.921,.57]);for(let h=0;h<6;h++){let p=-.012+h*.141;r.pane(h%2?.16:.48,d*.428,.499,p,.018,.073,.107,0,0,d*.265)}for(let[h,p]of[[-.247,.267],[.017,.06]])e(an,d*.548,.232,h,.014,.226,p,-.68);t(1256761,.024,[d*.548,.328,-1.925],[d*.548,.328,.597]),t(1256761,.023,[d*.548,.328,.597],[d*.508,.328,1.05]),t(1256761,.022,[d*.508,.328,1.05],[d*.449,.328,1.45]);for(let h=0;h<5;h++)e(_n,d*.22,.953,.689+h*.036,.033,.017,.021)}e(1256761,-.161,1.089,.067,.075,.364,.105,-.57),e(Ns,-.161,1.141,.034,.079,.101,.108,-.57),t(Ml,.012,[-.161,1.219,-.019],[-.161,1.347,-.097]),i(Ns,-.161,1.347,-.097,.021,.02,.021),t(_n,.012,[-.161,1.185,.004],[.162,.93,.074]),e(an,-.161,1.267,-.054,.313,.031,.059,0,.16),s(1256761,.175,.955,.152,.115,.056,.115),i(an,.175,.987,.152,.101,.107,.101);for(let d=0;d<2;d++){let h=.108+d*.115;t(Ci,.005,[h,.923,-.066],[h,1.232-d*.068,-.16])}}function Ii(n){if(!n.id?.startsWith("R-")||n.kind&&!["ship","transport","logistics"].includes(n.kind))return null;switch(n.id){case"R-SURF-01":case"R-SURF-05":return"onyx";case"R-SOUTH-01":case"R-SOUTH-04":return"ember";case"R-SURF-03":return"rescue";case"R-SURF-04":case"R-SOUTH-03":case"R-SURF-06":return"research";default:return{SURF:"survey",SOUTH:"support",LOG:"transfer",CARGO:"container"}[n.id.split("-")[1]]??null}}var Sl=[[-3.986,.683,0,-.18],[-3.91,.776,0,-.117],[-3.56,.864,0,-.06],[-2.79,.907,0,0],[-1.8,.92,0,0],[1.36,.92,0,0],[1.94,.89,0,.03],[2.42,.827,.048,.105],[2.92,.697,.144,.212],[3.38,.488,.259,.32],[3.76,.219,.36,.405],[3.987,.012,.426,.465]];function D_(){let n=Sl.map(([r,a,o,l])=>[r,a,o,r-l]),e=n.map((r,a)=>r.map((o,l)=>{let c=n[a-1],f=n[a+1];if(!c)return(f[l]-o)/(f[0]-r[0]);if(!f)return(o-c[l])/(r[0]-c[0]);let d=r[0]-c[0],h=f[0]-r[0],p=(o-c[l])/d,m=(f[l]-o)/h;return p*m<=0?0:3*(d+h)/((d+2*h)/p+(2*d+h)/m)})),t=[Sl[0]],i=[Sl[0]],s=[4,6,3,2,1,3,4,4,4,4,3];for(let r=0;r<s.length;r++){let a=n[r],o=n[r+1],l=o[0]-a[0];for(let c=1;c<s[r];c++){let f=c/s[r],d=1-f,[h,p,m,x]=a.map((u,v)=>u+(o[v]-u)*f*f*(3-2*f)+l*f*d*(d*e[r][v]-f*e[r+1][v])),g=[h,p,m,h-x];t.push(g),c*2===s[r]&&(r===1||r===8||r===9)&&i.push(g)}t.push(Sl[r+1]),i.push(Sl[r+1])}return{sections:t,stations:i}}function Eg({paint:n,floor:e=.58,deep:t,blue:i,black:s}){let{face:r}=n,{sections:a,stations:o}=D_(),l=.95;function c([b,S,M,E],R,_,A=0){let P=_<0?.892+.73*_:.892+.156*_-.048*_*_;return[_<0?(b-E)*(1+.04*_):b-E*(1-_),e*_+M*Math.max(0,_),R*(l*S*P+A)]}let f=[[-.61,-.05,5321522],[-.05,0,6569272],[0,.095,6569272],[.095,.165,s],[.165,.44,1650240],[.44,.735,1782083],[.735,.955,i],[.955,1,t]];for(let[b,S,M]of f)for(let E of[a[0],a.at(-1)])r(M,c(E,-1,b),c(E,1,b),c(E,1,S),c(E,-1,S));let d=[4541520,4278348,4212555,4475727],h=[],p=[];for(let b=1;b<a.length;b++){let S=a[b-1],M=a[b],E=0;for(let[R,_,A]of f)for(let P of[-1,1]){let T=r(A,c(S,P,R),c(M,P,R),c(M,P,_),c(S,P,_));b>1&&h.push([p[E],T]),p[E++]=T}r(s,c(S,-1,-.61),c(M,-1,-.61),c(M,1,-.61),c(S,1,-.61));for(let R=0;R<d.length;R++){let _=R*.5-1;r(d[R],c(S,_,1),c(M,_,1),c(M,_+.5,1),c(S,_+.5,1))}}let m=1.94,x=o.filter(b=>b[0]<=m),g=a.filter(b=>b[0]>=m),u=(b,S)=>{let[M,E,R]=c(b,S,1);return[M,E+.174+.062*Math.min(1,(M-m)*1.8),R*.988]};for(let b of[-1,1]){let S;for(let M=1;M<g.length;M++){let E=g[M-1],R=g[M],_=u(E,b),A=u(R,b),P=r(i,c(E,b,1),c(R,b,1),A,_);M>1&&h.push([S,P]),S=P,r(4543843,_,A,[A[0],A[1],A[2]*.952],[_[0],_[1],_[2]*.952]),M%3===1&&n.rod(t,c(E,b,1,-.028),[_[0],_[1]-.008,_[2]*.959],.018,4)}}let v=g.at(-1);r(i,c(v,-1,1),c(v,1,1),u(v,1),u(v,-1));function y(b){let S=b.attributes.normal;function M(E,R){let _=S.getX(E)+S.getX(R),A=S.getY(E)+S.getY(R),P=S.getZ(E)+S.getZ(R),T=Math.hypot(_,A,P);S.setXYZ(E,_/T,A/T,P/T),S.setXYZ(R,_/T,A/T,P/T)}for(let[E,R]of h)M(E+1,R),M(E+2,R+3)}return{stations:o,openRail:x,edge:c,breadth:l,smooth:y}}var rf=[-1,1],jr=(n,e,t)=>n+(e-n)*t,ri=14936293,Yr=13818841,Zr=9017759,qa=5597043;function Tg({paint:n,rail:e,ring:t,floor:i,ivory:s,shadow:r,blue:a,deep:o,black:l,brass:c,glass:f,rubber:d}){let{face:h,deck:p,rod:m}=n;function x(y,b,S,M,E,R){let _=b[0]-y[0],A=b[2]-y[2],P=Math.hypot(_,A);function T(I,N,D){return[jr(jr(y[0],b[0],I),jr(M[0],S[0],I),N)-A*D/P,jr(y[1],M[1],N),jr(jr(y[2],b[2],I),jr(M[2],S[2],I),N)+_*D/P]}for(let I=0;I<E;I++){let N=(Q,W,ae)=>{let ie=I/E+Q/P,re=(I+1)/E-Q/P;return[T(ie,W,ae),T(re,W,ae),T(re,1-W,ae),T(ie,1-W,ae)]},D=(Q,W,ae)=>{for(let ie=0;ie<4;ie++){let re=(ie+1)%4;h(ae[ie],Q[ie],Q[re],W[re],W[ie])}},H=N(R,.066,0),k=N(R+.007,.106,.017),B=N(R+.014,.143,.02);D(N(0,0,0),H,[Yr,ri,Zr,ri]),D(H,k,[ri,qa,l,qa]),D(k,B,[d,l,l,l]),h(f,...B)}}p(o,.768,i,0,2.414,.076,1.104,.098),p(Yr,.768,.656,0,2.336,.145,1.052,.092),h(Yr,[-.4,.801,-.434],[-.4,.801,.434],[-.4,.984,.434],[-.4,.984,-.434]),p(ri,.768,.984,0,2.336,.038,1.052,.092),p(qa,.768,1.022,0,2.39,.019,1.086,.105),p(a,.768,1.041,0,2.624,.029,1.398,.133),p(ri,.768,1.07,0,2.624,.023,1.398,.133),p(r,.768,1.093,0,2.624,.012,1.398,.133);for(let y of rf){let b=(R,_)=>[R,_,y*.526];h(ri,b(-.308,.801),b(.5,.801),b(.5,.984),b(-.308,.984)),h(Yr,b(-.308,.801),[-.4,.801,y*.434],[-.4,.984,y*.434],b(-.308,.984));let S=y<0?.5:1.844,M=y<0?1.844:.5;x(b(S,.801),b(M,.801),b(M,.984),b(S,.984),4,.038),h(Yr,b(1.844,.801),[1.936,.801,y*.434],[1.936,.984,y*.434],b(1.844,.984)),p(ri,1.17,.786,y*.533,1.344,.015,.03),p(qa,.257,.666,y*.537,.246,.346,.03),p(ri,.257,.678,y*.554,.222,.323,.014),p(Zr,.257,.868,y*.566,.158,.109,.012),p(f,.257,.878,y*.574,.137,.089,.006);for(let R of[.716,.932])p(Zr,.365,R,y*.565,.025,.037,.012);m(c,[.18,.823,y*.572],[.233,.823,y*.572],.009),p(o,-.11,.777,y*.536,.242,.186,.023);for(let R=0;R<5;R++)p(Zr,-.11,.786+.034*R,y*.552,.227,.013,.016);let E=y*.738;for(let R of[-.278,-.124])m(s,[R,i,E],[R,1.276,E],.011);for(let R=1;R<8;R++)m(r,[-.284,i+R*.073,E],[-.118,i+R*.073,E],.008);e([[-.507,1.105,y*.499],[-.447,1.105,y*.65],[-.303,1.105,y*.65]]),e([[-.103,1.105,y*.662],[1.901,1.105,y*.662],[2.048,1.105,y*.535]]),t(.475,1.231,y*.696,.106)}x([1.936,.801,-.434],[1.936,.801,.434],[1.936,.984,.434],[1.936,.984,-.434],3,.037),e(rf.map(y=>[-.507,1.105,y*.499])),e(rf.map(y=>[2.048,1.105,y*.535])),p(Zr,1.072,1.105,0,1.425,.022,1.064,.129),p(ri,1.072,1.127,0,1.402,.193,1.038,.129),p(Yr,1.072,1.32,0,1.443,.022,1.079,.137),p(qa,1.072,1.342,0,1.427,.009,1.066,.129);let g=[[.371,-.39],[.5,-.519],[1.643,-.519],[1.773,-.39],[1.773,.39],[1.643,.519],[.5,.519],[.371,.39]],u=([y,b])=>[y,1.351,b],v=([y,b])=>[y+(y-1.072)*.067+.042,1.564,b*1.066];g.forEach((y,b)=>{let S=g[(b+1)%g.length];x(u(y),u(S),v(S),v(y),[1,5,1,4,1,5,1,4][b],.015)}),p(qa,1.114,1.564,0,1.658,.024,1.202,.164),p(ri,1.114,1.588,0,1.69,.052,1.231,.164,0,-.016),p(Yr,1.114,1.64,0,1.431,.018,.986,.121),p(Zr,1.273,1.658,0,.401,.012,.317,.022),p(ri,1.273,1.67,0,.382,.023,.296,.019,0,-.009);for(let y of rf){m(ri,[.477,1.644,y*.548],[1.751,1.644,y*.548],.011,6),m(ri,[.579,1.676,y*.312],[1.641,1.676,y*.312],.008,6);for(let b of[.579,1.641])m(Zr,[b,1.658,y*.312],[b,1.676,y*.312],.009)}}function Ag({paint:n,lamps:e,floor:t,ivory:i,shadow:s,deep:r,blue:a,black:o,brass:l,rubber:c}){let{deck:f,rod:d,face:h}=n,p=[-1,1],m=13949396,x=10990773,g=5464681,u=16770226;f(r,-.048,1.105,0,.504,.091,.586,.071),f(g,-.048,1.196,0,.468,.026,.547,.057),f(3228752,-.048,1.222,0,.423,.396,.493,.062,-.105,-.026),f(2700344,-.153,1.618,0,.381,.057,.453,.064,-.015),f(c,-.168,1.675,0,.395,.022,.465,.064);for(let v of p){let y=(S,M)=>[S-(M-1.222)*.265,M,v*(.249-(M-1.222)*.066)];h(o,y(-.174,1.292),y(.073,1.292),y(.073,1.477),y(-.174,1.477));for(let S=0;S<5;S++){let M=1.315+S*.034;d(g,y(-.167,M),y(.066,M),.009,4)}let b=v*.103;d(g,[-.165,1.693,b],[-.185,1.738,b],.081,8),d(4801346,[-.185,1.732,b],[-.224,1.829,b],.063,8),d(c,[-.224,1.821,b],[-.276,1.883,b],.064,8),d(o,[-.275,1.882,b],[-.28,1.887,b],.052,8)}f(x,.8,1.658,0,.216,.032,.241,.026),d(m,[.793,1.69,0],[.655,2.461,0],.034,8),d(x,[.655,2.461,0],[.621,2.79,0],.016,6),d(g,[.621,2.756,0],[.621,2.79,0],.03,6),e.rod(u,[.621,2.79,0],[.621,2.83,0],.023,6),f(m,.72,2.075,0,.066,.05,1.286),f(m,.662,2.397,0,.051,.027,.611);for(let v of p){let y=[.518,1.668,v*.347],b=[.72,2.1,v*.612];f(x,y[0],1.658,y[2],.096,.022,.075),d(m,y,[.733,2.025,0],.017),d(m,[.759,1.878,0],[.72,2.082,v*.51],.014),d(o,[.635,2.655,0],b,.005),d(g,[.662,2.42,v*.273],[.63,v>0?2.677:2.559,v*.273],.008),d(o,b,[1.868,1.106,v*.659],.006),d(o,[.635,2.655,0],[3.403,.998,v*.406],.005),d(a,[1.434,1.64,v*.462],[1.434,1.703,v*.462],.046,7),e.rod(v>0?7909274:13526608,[1.434,1.703,v*.462],[1.434,1.747,v*.462],.033,7),f(g,.72,2.011,v*.563,.084,.066,.089),f(i,.72,1.997,v*.563,.096,.014,.103),e.deck(u,.72,1.987,v*.563,.078,.01,.085)}f(a,2.703,.64,0,.485,.124,.553,.047),f(s,2.703,.764,0,.475,.041,.535,.041);for(let v of[2.55,2.86])f(l,v,.805,0,.026,.014,.515);d(r,[3.226,.777,0],[3.226,.916,0],.116,12),d(s,[3.226,.916,0],[3.226,.952,0],.14,12),f(x,-3.65,1.8,0,.174,.022,1.586),f(m,-3.65,1.822,0,.091,.086,1.55),f(m,-3.65,1.908,0,.174,.023,1.586);for(let v of p){let y=v*.69;f(r,-3.562,t,y,.258,.077,.18,.021),f(g,-3.562,t+.077,y,.223,.024,.158),f(m,-3.562,t+.101,y,.113,1.119,.099,0,-.088);for(let b of p){let S=-3.562+b*.059;f(x,S,t+.101,y,.016,1.119,.124,0,-.088);let M=-3.65+b*.039;h(m,[M,1.8,y],[M,1.8,v*.438],[M,1.56,y])}f(g,-2.762,t,y,.164,.056,.124),d(m,[-2.762,t+.034,y],[-3.63,1.556,y],.036,6),d(x,[-3.578,.842,y],[-3.16,1.046,y],.02),f(x,-3.627,1.513,y,.157,.074,.132);for(let b of p)f(x,-3.65,1.684,v*.36+b*.068,.117,.116,.018);d(g,[-3.65,1.73,v*.36-.059],[-3.65,1.73,v*.36+.059],.049,8),d(o,[-3.65,1.73,v*.36-.087],[-3.65,1.73,v*.36+.087],.019,6),d(o,[-3.65,1.929,y],[.72,2.1,v*.612],.007),d(o,[-3.65,1.929,y],[.655,2.461,0],.005),d(g,[-3.65,1.93,y],[-3.65,1.984,y],.047,7),e.rod(u,[-3.65,1.984,y],[-3.65,2.028,y],.037,7)}}var af=14015706,of=9740192,N_=8680544,F_=11881771,lf=2440528,Fp=1386553,Xa=1186851,Rg=2237993,Cg=1586245,cf=[-1,1],Ig=Math.PI*2,U_=Ot.lerp,Pg=([n,e,t],i)=>[n,e+i,t],O_=(n,e,t)=>n.map((i,s)=>U_(i,e[s],t));function kg({finish:n,weatherHull:e}){let t=new yt,i=n(),s=n();t.name="Sable";let r=t.userData.deckHeight=.58,{face:a,deck:o,rod:l}=i;function c(v,y,b){for(let S=1;S<y.length;S++)l(v,y[S-1],y[S],b)}function f(v,y=.164){for(let b of[.47*y,y])c(af,v.map(S=>Pg(S,b)),b===y?.01:.005);v.forEach((b,S)=>{let M=v[S+1]||b,E=Math.max(1,Math.ceil(Math.hypot(...M.map((R,_)=>R-b[_]))/.317));for(let R=0;R<E;R++){let _=O_(b,M,R/E);l(af,_,Pg(_,y),.009)}})}function d(v,y,b,S,M=!1){let R=M?[[.54,-.17],[.81,-.26],[.96,-.21],[1,-.12],[1,.12],[.96,.21],[.81,.26],[.54,.17]]:[[.55,-.07],[.77,-.22],[1,-.09],[1,.09],[.77,.22],[.55,.07]],_=A=>R.map(([P,T])=>[v+S*P*Math.cos(Ig*A/20),y+S*P*Math.sin(Ig*A/20),b+S*T*(M?.7:1)]);for(let A=0;A<20;A++){let P=_(A),T=_(A+1),I=M?Rg:A%5===2?af:F_;P.forEach((N,D)=>{let H=(D+1)%P.length;a(M&&H===0?Xa:I,N,T[D],T[H],P[H])})}}let h={paint:i,lamps:s,floor:r,ivory:af,shadow:of,deep:Fp,blue:lf,black:Xa,brass:N_,rubber:Rg,glass:Cg},{stations:p,openRail:m,edge:x,breadth:g,smooth:u}=Eg(h);for(let v of cf){c(Xa,p.map(y=>x(y,v,.75,.006)),.019),c(5069667,m.map(y=>x(y,v,1)),.016),f(m.map(y=>x(y,v,1,-.025)));for(let y of[-2.12,-1.98,-1.84,.92,1.06]){let b=r*.69;l(4870480,[y,b,v*.845],[y,b,v*.869],.034,10),l(Xa,[y,b,v*.867],[y,b,v*.875],.024,10)}for(let[y,b,S,M,E]of[[-3.29,.887,.372,.129,-.027],[-2.46,.913,.322,.151,.01],[-1.22,.92,.356,.136,.044],[-.38,.92,.334,.147,-.014],[.552,.92,.314,.136,.021],[1.578,.912,.336,.141,-.036],[2.29,.838,.389,.127,-.014]]){let R=v*(b*g+.029),_=S+v*E*.45;d(y,_,R,M,!0);for(let A of cf){let P=[y+A*.092+E,r+.019,v*(b*g-.024)];c(7958108,[P,[P[0],r+.011,R],[y+A*.047,_+.77*M,R+v*.026],[y+A*.041,_+.48*M,R+v*.027],[y+A*.04,_+.46*M,R]],.007)}}for(let[y,b,S]of[[-3.08,.58,.745],[-.81,.58,.73],[2.59,.657,.553]]){o(Fp,y,b-.012,v*S,.221,.036,.094,.012);for(let M of[-.059,.059])l(lf,[y+M,b,v*S],[y+M,b+.099,v*S],.026,8),l(of,[y+M,b+.099,v*S],[y+M,b+.112,v*S],.035,8)}}Tg({...h,ring:d,rail:f}),Ag(h),o(lf,-2.213,r,0,.549,.068,1.181,.064),l(Xa,[-2.213,.854,-.585],[-2.213,.854,.585],.074,8);for(let v of cf){o(of,-2.213,.648,v*.55,.361,.247,.097,.018,0,-.036);for(let y of[.049,.445])l(lf,[-2.213,.854,v*y],[-2.213,.854,v*(y+.036)],.239,16);for(let y=0;y<10;y++){let b=.085+.036*y;l(y%2?8746586:9995619,[-2.213,.854,v*b],[-2.213,.854,v*(b+.036)],.186,12)}}for(let[v,y,b,S]of[[-1.615,.308,2,3957604],[-1.136,.308,1,8872002],[-1.615,-.307,1,4942184],[-1.136,-.307,3,3755611]]){for(let M=0;M<b;M++){let E=r+M*.161;o(S,v,E,y,.428,.132,.459,.014,0,.012),o(of,v,E+.132,y,.457,.029,.488,.014);for(let R of cf){for(let _=-2;_<=2;_++)l(S,[v+.075*_,E,y+R*.228],[v+.075*_,E+.132,y+R*.248],.009);o(Xa,v,E+.083,y+R*.242,.123,.029,.009)}}o(Fp,v,r+b*.161,y,.394,.003,.422,.015)}return u(i.mount(t,!0)),s.mount(t,!1),e(t,new Ze(Cg))}var Lg=`
  varying vec3 steelPos;
  varying vec3 steelUV;
`,z_=`
  uniform float mainDeck;
  uniform float steelFinish;
  uniform vec3 wheelhouseTint;

  float steelHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z);
  }

  float steelNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(steelHash(i), steelHash(i + vec2(1,0)), f.x),
               mix(steelHash(i + vec2(0,1)), steelHash(i + 1.0), f.x), f.y) - .5;
  }
`,B_=`
  vec3 p = steelPos;
  vec2 uv = steelUV.xy;
  float deck = steelUV.z;
  float height = p.y / (mainDeck + .335 * smoothstep(1.75, 4.65, p.x));
  float hull = (1.0 - deck) * (1.0 - smoothstep(.88, .98, height));
  float wet = 1.0 - smoothstep(.045, .38, height);
  vec2 pixel = max(fwidth(uv), vec2(.0001));
  float detail = 1.0 - smoothstep(.005, .036, max(pixel.x, pixel.y));
  vec2 samplePos = uv + vec2(7.0 * sign(p.z) * (1.0-deck), mainDeck);
  float cloud = steelNoise(samplePos * vec2(4.2, 6.5));
  float runs = steelNoise(samplePos * vec2(49.0, 5.0));
  float grit = steelNoise(samplePos * 166.0) * detail;

  // Stagger the butt joints. Fade the narrow weld and its raised lip
  // together as the projected size drops below a pixel.
  vec2 deckPitch = steelFinish == 0. ? vec2(.68,.354) : vec2(.42,.083);
  vec2 pitch = mix(vec2(.48, .48 * mainDeck), deckPitch, deck);
  vec2 tile = uv / pitch + mix(vec2(-.125, -.5625), vec2(.21, .41), deck);
  tile.x += .5 * mod(floor(tile.y), 2.0);
  vec2 joint = (fract(tile + .5) - .5) * pitch;
  vec2 aa = pixel * .55;
  vec2 groove = 1.0 - smoothstep(vec2(.001) - aa, vec2(.003) + aa, abs(joint));
  vec2 lip = 1.0 - smoothstep(vec2(.001) - aa, vec2(.003) + aa, abs(joint - .005));
  float plates = (.18 + .82 * max(hull, deck)) * detail;
  float weld = max(groove.x, groove.y) * plates;
  float edge = max(lip.x, lip.y) * plates;
  float panel = (steelHash(floor(tile)) - .5) * plates;

  // Recess shadows and occasional iron stains below the two groups of scuttles.
  float firstPort = p.x < 0.0 ? -2.12 : .92;
  float port = firstPort + .14 * clamp(floor((p.x - firstPort) / .14 + .5),
                                        0.0, p.x < 0.0 ? 2.0 : 1.0);
  vec2 delta = vec2(p.x - port, p.y - mainDeck * .69);
  float shade = 1.0 - smoothstep(.026, .052, length(delta + vec2(0,.006)));
  float stain = 1.0 - smoothstep(.002, .026, abs(delta.x + .01 + .014 * runs));
  stain *= smoothstep(.022, .036, -delta.y) * (1.0 - smoothstep(.05, .21, -delta.y));
  stain *= (.3 + .7 * steelHash(vec2(port, sign(p.z)))) * hull;
  float rust = stain * (.44 + .36 * grit) + weld * smoothstep(.14, .48, runs) * .25;

  // Darker wet enamel, chalky exposed paint and a shadow under the rail.
  vec3 enamel = diffuseColor.rgb;
  float luma = dot(enamel, vec3(.2126,.7152,.0722));
  float pane = 1.-step(.0002, distance(enamel,wheelhouseTint));
  float eave = 0.;
  float fade = smoothstep(.23, .86, height) * (.085 + .075 * cloud);
  enamel = mix(enamel, vec3(luma), fade - .28 * wet);
  enamel *= 1.0 + fade - .22 * wet + .19 * cloud + .13 * runs + .24 * grit;
  enamel *= 1.0 + .14 * panel - .36 * weld + .19 * edge;
  enamel *= 1.0 - hull * (.45 * shade + .25 * smoothstep(.76, .87, height));
  diffuseColor.rgb = mix(max(enamel, vec3(0.0)), vec3(.179,.05,.016), rust);
  roughnessFactor = clamp(roughnessFactor + .15 * panel + .19 * cloud + .22 * grit
      + .12 * weld + .2 * rust - .26 * wet - .12 * edge, .24, .93);
`,H_=`
  if (steelFinish != 0.) {
    float pale = step(0.,steelFinish);
    float steel = smoothstep(.04,.2,luma);
    vec3 pigment = mix(vec3(.84,.94,.94),vec3(.97,1.,1.045),pale);
    float wash = steelNoise(samplePos * vec2(16.,1.8));
    float mottling = .12*panel + .085*wash - .05*deck;
    diffuseColor.rgb *= mix(vec3(1.),pigment*(1.+mottling),steel);

    // A thin tide mark over darker wet paint. Break the upper edge into
    // soft patches of salt rather than a continuous stripe.
    float tide = height - .23 - .11*cloud - .035*runs;
    float damp = hull*(1.-smoothstep(-.085,.12,tide));
    float salt = hull*(1.-smoothstep(.0,.092,abs(tide)))
               * smoothstep(-.21,.32,wash+.47*runs+.26*grit);
    diffuseColor.rgb *= 1.-.16*damp;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.6,.66,.65),.14*salt*steel);
    roughnessFactor = clamp(roughnessFactor-.105*damp+.17*salt,.18,.94);

    // Low contact shade below each overhang and inside the glazing band.
    float bridgeBase = mainDeck + mix(.277,.211,pale);
    float sill = bridgeBase + mix(.235,.178,pale);
    // Cover both the gallery and photo versions of the bridge.
    float across = abs(p.x-mix(.996,.69,pale));
    float bridge = 1.-smoothstep(.54,.73,across);
    float wall = (1.-deck)*smoothstep(mainDeck,mainDeck+.026,p.y);
    float fascia = 1.-smoothstep(.0,.09,abs(bridgeBase-p.y-.016));
    eave = 1.-smoothstep(.0,.115,abs(sill+.077-p.y));
    diffuseColor.rgb *= 1.-wall*(.17*fascia+.34*bridge*eave);

    // The original panes have blue-grey vertex colours, separated by
    // brighter steel posts. Leave the independent cabin lights untouched.
    pane = wall*bridge*step(sill,p.y)*step(p.y,sill+.094)
               * smoothstep(.019,.031,luma)*(1.-smoothstep(.08,.13,luma));
  } else {
    // The workboat's cabin has recessed panes on both levels. Use the
    // original glass tint so even small rubber seals stay matte.
    eave = 1.-smoothstep(.004,.156,min(abs(p.y-1.032),abs(p.y-1.564)));
    float cabin = (1.-deck)*smoothstep(.64,.75,p.y)
                * (1.-smoothstep(1.19,1.33,abs(p.x-.77)));
    diffuseColor.rgb *= 1.-.33*cabin*eave;

    // A thin, broken salt edge along dark enamel and a dull strip of
    // nonslip paint catch the light under the side handrails.
    float tide = p.y-.124-.047*cloud-.016*runs;
    float salt = hull*(1.-smoothstep(.002,.077,abs(tide)))
               * smoothstep(-.16,.36,cloud+.55*runs+.3*grit);
    float tread = deck*(1.-smoothstep(.012,.033,abs(p.y-mainDeck)))
                * smoothstep(.48,.7,abs(p.z));
    diffuseColor.rgb += vec3(.026,.034,.037)*salt;
    diffuseColor.rgb *= 1.+tread*(.16+.24*grit);
    roughnessFactor = clamp(roughnessFactor+.16*salt+.17*tread,.22,.95);
  }

  vec3 reflection = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float skyBand = smoothstep(-.32,.34,reflection.y);
  float gleam = 1.-smoothstep(.0,.14,abs(reflection.y-.055));
  vec3 glass = mix(vec3(.009,.024,.039),vec3(.036,.092,.139),skyBand);
  diffuseColor.rgb = mix(diffuseColor.rgb,glass*(1.-.42*eave),pane);
  roughnessFactor = mix(roughnessFactor,.19,pane);
  // Both the gallery and studio dim the sky fill after sunset. The
  // gallery's night key is a separate light, not a bright horizon.
  vec3 skyFill = ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
    skyFill += hemisphereLights[0].skyColor;
  #endif
  float skyStrength = smoothstep(.1,1.1,dot(skyFill,vec3(.2126,.7152,.0722)));
  totalEmissiveRadiance += pane*skyStrength*vec3(.5,.78,1.)*(.015*skyBand+.067*gleam);
`;function Up(n,e={x:0,y:0,z:0}){let t=n.userData.deckHeight,i=n.name==="Onyx"?-1:n.name==="Ember"?1:0;return n.traverse(({material:s})=>{s?.isMeshStandardMaterial&&(s.onBeforeCompile=r=>{r.uniforms.mainDeck={value:t},r.uniforms.steelFinish={value:i},r.uniforms.wheelhouseTint={value:e},r.vertexShader=Lg+r.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        steelPos = position;
        float topFace = step(.8, abs(normal.y));
        steelUV = vec3(abs(normal.x) > .93 ? position.z : position.x,
                       mix(position.y, position.z, topFace), topFace);
      `),r.fragmentShader=Lg+z_+r.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{
`+B_+H_+`
}`)},s.needsUpdate=!0)}),n}var Pi=[-1,1],un=1252905,Lt=4411482,mn=10464177,El=13749953,V_=new Ze(.77,.395,.145),df=Ot.lerp,Tl=(n,e,t)=>n.map((i,s)=>df(i,e[s],t)),ai=([n,e,t],i)=>[n,e+i,t];function Op(){let n=[],e=[],t=[],i=new Ze;function s(f,d,h,p,m){let x=n.length/3;i.set(f);for(let g of m?[d,h,p,m]:[d,h,p])n.push(...g),e.push(i.r,i.g,i.b);return t.push(x,x+1,x+2),m&&t.push(x,x+2,x+3),x}function r(f,d,h){d.forEach((p,m)=>{let x=(m+1)%d.length;s(f,p,d[x],h[x],h[m])})}function a(f,d){for(let h=2;h<d.length;h++)s(f,d[0],d[h-1],d[h])}function o(f,d,h,p,m,x,g,u=0,v=0,y=0){function b(E,R,_){let A=d+E-m/2-_,P=d+E+m/2+_,T=g/2+_;return(u?[[A,-T+u],[A+u,-T],[P-u,-T],[P,-T+u],[P,T-u],[P-u,T],[A+u,T],[A,T-u]]:[[A,-T],[P,-T],[P,T],[A,T]]).map(([N,D])=>[N,h+R,p+D])}let S=b(0,0,0),M=b(v,x,y);r(f,S,M),a(f,S),a(f,M)}function l(f,d,h,p,m=5){let x=new V(...h).sub(new V(...d)).normalize(),g=new V(Math.abs(x.y)>.9?1:0,Math.abs(x.y)>.9?0:1,0);g.cross(x).normalize();let u=x.clone().cross(g),v=[],y=[];for(let b=0;b<m;b++){let S=b*2*Math.PI/m,M=g.clone().multiplyScalar(p*Math.cos(S)).addScaledVector(u,p*Math.sin(S)).toArray();v.push(M.map((E,R)=>d[R]+E)),y.push(M.map((E,R)=>h[R]+E))}r(f,v,y),a(f,v),a(f,y)}function c(f,d){let h=new at;h.setAttribute("position",new Ge(n,3)),h.setAttribute("color",new Ge(e,3)),h.setIndex(t);let p={vertexColors:!0,side:Ft};d&&h.computeVertexNormals();let m=new dt(h,d?new rn({...p,roughness:.62,metalness:.16}):new Un({...p,toneMapped:!1}));return m.name=d?"Painted metal":"Cabin lights",m.castShadow=m.receiveShadow=d,f.add(m),h}return{face:s,deck:o,rod:l,mount:c,join:r,cap:a}}function zp(n,e=n==="onyx"||n==="ember"){if(n==="sable")return kg({finish:Op,weatherHull:Up});let t=n==="onyx",i=new yt,s=Op(),r=Op();i.name=t?"Onyx":"Ember";let{face:a,deck:o,rod:l}=s,c=e?t?8754072:11648202:t?8556955:11845062,f=t?10989999:13882840,d=t?.814:.662,h=t?.562:.425,p=t?.102:.108;function m(X,j=p){for(let te=0;te<X.length;te++){let he=X[te],J=X[te+1];if(l(mn,he,ai(he,j),.009),!J)break;for(let q of[j*.5,j])l(q===j?mn:Lt,ai(he,q),ai(J,q),q===j?.006:.003);let de=Math.ceil(Math.hypot(...he.map((q,Z)=>J[Z]-q))/.235);for(let q=1;q<de;q++){let Z=Tl(he,J,q/de);l(mn,Z,ai(Z,j),.007)}}}let x=[[-4,.66,0,-.13],[-3.9,.83,0,-.07],[-3.6,.94,0,-.02],[-3,.99,0,0],[-2.4,1,0,0],[1.61,1,0,0],[2.04,.969,.018,.025],[2.54,.89,.061,.06],[2.97,.762,.125,.125],[3.39,.57,.2,.2],[3.7,.331,.26,.31],[4,.011,.335,t?.17:.46]];function g([X,j,te,he],J,de,q=0){let Z=de<0?.904+.68*de:.904+.127*de-.29*Math.max(0,de-.75),le=de<0?t?.68:.49:h;return[X-he*(1-de),de*(le+te),J*(j*d*Z+q)]}let u=[[-.69,-.035,4602171],[-.035,.069,7421236],[.069,.093,un],[.093,.155,t?6319736:8752535],[.155,.75,c],[.75,.935,c],[.935,.966,Lt],[.966,1,8884630]],v=[];for(let[X,j,te]of u){let he=new Map;for(let J of[x[0],x.at(-1)])a(te,g(J,1,X),g(J,-1,X),g(J,-1,j),g(J,1,j));for(let J=1;J<x.length;J++){let de=x[J-1],q=x[J];for(let Z of Pi){let le=a(te,g(de,Z,X),g(q,Z,X),g(q,Z,j),g(de,Z,j));he.has(Z)&&v.push([he.get(Z),le]),he.set(Z,le)}if(j===1||X===-.69){let Z=j===1?1:X;a(j===1?4410192:un,g(de,1,Z),g(de,-1,Z),g(q,-1,Z),g(q,1,Z))}}}m(Pi.map(X=>[-3.97,h,X*(d*.66-.035)]));for(let X of Pi){m(x.map(j=>{let te=g(j,X,1,-Math.min(.032,j[1]*d));return te[0]=Ot.clamp(te[0],-3.97,3.98),te}));for(let j of[-2.12,-1.98,-1.84,.92,1.06]){let te=h*.69,he=X*d*.992;l(Lt,[j,te,he-X*.006],[j,te,he+X*.006],.028,10),l(un,[j,te,he+X*.005],[j,te,he+X*.011],.02,10)}for(let j=0;j<9;j++){let te=[-2.34+j*.48,1,0,0],he=g(te,X,.27,.001),J=g(te,X,.75,.001);l(6583163,he,J,.003);for(let de of[.04,.86,.96]){let q=Tl(he,J,de);l(mn,q,[q[0],q[1],q[2]+X*.005],.005)}}if(!e)for(let[j,te]of[[.08,f],[.41,Lt]]){let he=(J,de)=>Tl(g(x[7],X,de,.004),g(x[8],X,de,.004),J);a(te,he(j,.49),he(j+.126,.49),he(j+.421,.75),he(j+.295,.75))}if(!e)for(let j=1;j<x.length;j++){let te=de=>[Ot.clamp(de[0],-3.968,3.974),h+de[2]+.004,X*d*de[1]*.771],he=te(x[j-1]),J=te(x[j]);if(l(12170654,he,J,.007),j===5)for(let de=0;de<15;de++){let q=Tl(he,J,de/15);l(mn,q,[q[0]+.04,q[1],q[2]+X*.042],.006)}}for(let j of[-3.64,-3.25,2.48,3.03]){let te=h+(j>3?.124:j>2?.055:0),he=X*d*(j>3?.47:.69);o(un,j,te-.01,he,.22,.029,.086);for(let J of[-.062,.062])l(Lt,[j+J,te,he],[j+J,te+.09,he],.026,8),l(mn,[j+J,te+.09,he],[j+J,te+.102,he],.034,8)}}let y=t?.944:e?.728:.552,b=t?-2.12:-1.734,S=t?1.78:1.44,M=d*1.523,E=S-b,R=(S+b)/2,_=h+(t?.277:.211),A=_+(t?.235:.178),P=A+.133;o(Lt,R,h,0,E+.031,.027,M+.05,.201),o(c,R,h+.027,0,E,_-h-.027,M,.201,-.041,-.104),o(Lt,R-.041,_,0,E-.197,.016,M-.188,.194);let T=t?1.208:e?.84:1.034,I=t?1.105:.935;o(c,y-.257,_+.014,0,T+.391,A-_-.014,I,.195,.059,-.111),o(8491158,y,A-.128,0,T-.074,.128,I-.146,.127,.052,.057),o(un,y+.052,A,0,T+.04,.094,I-.032,.127,.047,.017),o(Lt,y+.099,A+.094,0,T+.153,.018,I+.075,.159),o(9345437,y+.099,A+.112,0,T+.147,.021,I+.069,.159,0,-.016);for(let X of Pi){let j=function(ve,Ee){return[y+.052+ve+.047*Ee,A+Ee*.094,X*(I/2-.013+.017*Ee)]},z=function(ve,Ee,$,L,C,G){a(ve,pe(Ee,L,G),pe(Ee+$,L,G),pe(Ee+$,C,G),pe(Ee,C,G))};for(let ve=0;ve<4;ve++){let Ee=.062+ve*.151-(t?.201:.261);a(ve===2?3622739:2307140,j(Ee,.14),j(Ee+.136,.14),j(Ee+.136,.89),j(Ee,.89)),l(mn,j(Ee,0),j(Ee,1),.007),ve===1&&r.face(10255704,j(Ee+.012,.14),j(Ee+.126,.14),j(Ee+.126,.45),j(Ee+.012,.45))}for(let ve=0;ve<3;ve++){let Ee=X*ve*.112,$=y+.074+T/2;l(mn,[$,A,Ee],[$+.065,A+.094,Ee],.008)}let te=d+.1685,he=y-.02,J=A-.097;o(Lt,he,J-.034,X*(te-.328),.412,.034,.656,.086);let de=[he+.197,J,X*(te-.453)],q=[he+.197,J,X*(te-.095)],Z=[he+.115,J,X*te],le=[he-.117,J,X*te];a(c,de,q,ai(q,.088),ai(de,.088)),a(c,q,Z,ai(Z,.088),ai(q,.088)),a(c,Z,le,ai(le,.088),ai(Z,.088)),a(Lt,[he-.108,_,X*(M*.5-.1)],q,de),a(c,[he-.108,_,X*(M*.5-.1)],le,q),m([[he-.199,J,X*(te-.367)],[he-.199,J,X*(te-.101)],[he-.117,J,X*(te-.011)]],.08),r.rod(X>0?7060130:14178104,ai(q,.088),ai(q,.107),.014);let pe=(ve,Ee,$=.003)=>[ve,df(h+.027,_,Ee),X*(M/2-.104*Ee+$)];for(let ve of[b+.266,S-.68]){z(Lt,ve,.169,.014,.944,.003),z(9477023,ve+.013,.142,.051,.887,.006),l(un,pe(ve+.029,.46,.012),pe(ve+.074,.46,.012),.008);for(let Ee of[.26,.77])l(mn,pe(ve+.155,Ee,.012),pe(ve+.155,Ee+.117,.012),.011)}for(let ve=0;ve<(t?3:2);ve++){let Ee=b+.636+ve*.327;z(un,Ee,.274,.25,.81,.004);for(let $=0;$<5;$++){let L=.291+$*.107;z(Lt,Ee+.009,.256,L,L+.033,.01),l(8622743,pe(Ee+.009,L,.014),pe(Ee+.265,L,.014),.004)}}let ke=t?-.336:-.377;for(let ve of[-.061,.061])l(mn,pe(ke+ve,0,.024),pe(ke+ve,1.241,.024),.009);for(let ve=0;ve<6;ve++)l(El,pe(ke-.061,.123+ve*.184,.024),pe(ke+.061,.123+ve*.184,.024),.006)}let N=y-.358,D=t?.531:.348,H=P+D,k=t?.136:.239,B=N-k;o(Lt,N,P,0,.646,.043,.596,.104),o(c,N,P+.043,0,.612,D-.043,.566,.091,-k,-.153),o(un,B,H,0,.347,.048,.294,.064),o(mn,B,H+.048,0,.404,.021,.338,.076),o(c,B,H+.069,0,.309,.095,.272,.051,-.027,-.062);let Q=t?2.386:1.777,W=B-.026;l(Lt,[W,H+.164,0],[W,Q-.046,0],.019,8),l(mn,[W,Q-.046,0],[W,Q-.015,0],.012),r.rod(V_,[W,Q-.015,0],[W,Q,0],.011);for(let X of Pi){let j=de=>[N-k*de+.149-.078*de,df(P+.043,H,de),X*(.283-.153*de+.003)];l(Lt,j(.01),j(.99),.009),l(mn,[W,Q-.11,0],[B-.103,H+.069,X*.093],.005),l(Lt,[B,H+.066,0],[B-.107,H+.066,X*.269],.013);let te=[B-.107,H+.066,X*.269],he=[b+.405,_+.014,X*.407],J=ai(Tl(te,he,.475),-.085);l(un,te,J,.004),l(un,J,he,.004),l(Lt,[N,P+.104,X*.194],[y+.371,P,X*.394],.022)}function ae(X,j,te,he){let J=_+.016;o(Lt,X,J,j,.723,.078,te,.089,-.031,-.013),o(c,X-.031,J+.078,j,.697,he-.078,te-.026,.078,-.18,-.063),o(un,X-.211,J+he,j,.571,.069,te-.152,.054,-.031);for(let de=0;de<6;de++)o(7898507,X-.436+de*.078,J+he+.069,j,.019,.019,te-.213);for(let de of Pi)for(let q=0;q<4;q++){let Z=.411+.13*q,le=.078+(he-.078)*Z,pe=j+de*(te*.5-.011-.063*Z);l(Lt,[X-.193-.183*Z,J+le,pe],[X+.132-.183*Z,J+le,pe],.011)}}if(t){for(let X of Pi)ae(-1.081,X*.227,.423,.427);o(Lt,-.201,_+.016,0,.834,.124,.791,.112,-.072,-.066)}else ae(-.918,0,.562,.316);function ie(X,j,te,he){o(un,X,j,0,he,.026,te,.061),o(8161678,X,j+.026,0,he-.024,.033,te-.024,.051,0,-.018),o(Lt,X,j+.059,0,he-.128,.009,te-.107,.032);for(let J of Pi){let de=J*(te/2-.062);for(let q of[-.24,.24])l(mn,[X+q*he-.054,j+.066,de],[X+q*he+.054,j+.066,de],.012,7);o(c,X+J*.138*he,j+.068,0,.027,.013,te-.129)}}if(e||ie(-2.412,h,.532,.442),e&&t){o(5924201,-2.106,h+.003,0,1.022,.024,1.339,.076),o(c,-2.106,h+.025,0,1.01,.442,1.324,.074,.037,-.084),o(Lt,-2.069,h+.467,0,.891,.018,1.194,.069),o(7832196,-2.069,h+.485,0,.858,.022,1.149,.057);for(let X of Pi){let j=(he,J,de=0)=>[-2.615+.121*J-de,h+.025+J*.442,X*(.266+he)],te=(he,J,de,q,Z,le)=>a(le,j(he,de,Z),j(J,de,Z),j(J,q,Z),j(he,q,Z));te(-.238,.238,.01,.868,.004,un),te(-.202,.202,.02,.81,.009,6384495);for(let he=1;he<=10;he++)l(8884886,j(-.201,he*.071,.012),j(.201,he*.071,.012),.004);l(mn,j(-.224,.85,.019),j(.224,.85,.019),.013);for(let he=0;he<4;he++){let J=-2.331+he*.131;o(Lt,J,h+.507,X*.374,.079,.012,.191,.01);for(let de of[-.022,0,.022])o(mn,J+de,h+.519,X*.374,.007,.006,.14)}m([[-2.405,h+.51,X*.529],[-1.745,h+.51,X*.529]],.057)}}else if(e){o(Lt,-2.134,h+.004,0,.945,.034,.297,.026);for(let X=0;X<22;X++)o(7766663,-2.565+X*.041,h+.038,0,.025,.006,.268);for(let X of Pi){let j=X*.332;o(un,-2.164,h+.086,j,.686,.057,.225,.066),o(13456165,-2.164,h+.143,j,.706,.075,.242,.082,0,.021),o(5066831,-2.16,h+.218,j,.618,.021,.216,.078),o(El,-2.086,h+.239,j,.19,.078,.145,.026,-.012,-.014),o(2703442,-2.098,h+.317,j,.16,.044,.125,.018,-.008,-.006),o(El,-2.106,h+.361,j,.172,.011,.133,.018);for(let te of[-2.391,-1.945]){let he=[te,h+.452,X*.143];l(mn,[te,h,X*.129],he,.025,8),l(El,he,[te,h+.426,j],.021,8),l(un,[te,h+.426,j],[te,h+.239,j],.006),o(12107963,te,h+.235,j,.034,.012,.223)}}}if(e){let X=t?2.68:2.58,j=h+.102,te=t?10003622:12633802,he=t?8:24,J=(pe,z,ke,ve=0)=>Array.from({length:he},(Ee,$)=>{let L=($+.5)*Math.PI*2/he,C=G=>t?Math.sign(G)*Math.pow(Math.abs(G),.83):G;return[X+ve+z*C(Math.cos(L)),j+pe,ke*C(Math.sin(L))]}),de=t?[[-.078,.229,.268,0,Lt],[.018,.229,.268,0,un],[.039,.245,.294,-.015,Lt],[.088,.286,.318,-.031,te],[.239,.255,.285,-.048,te],[.335,.184,.202,-.074,te],[.346,.178,.196,-.074,mn]]:[[-.082,.195,.205,0,Lt],[.024,.195,.205,0,un],[.047,.196,.22,0,Lt],[.094,.225,.257,-.012,te],[.182,.218,.243,-.019,te],[.218,.197,.218,-.03,te],[.266,.141,.167,-.043,te],[.282,.11,.131,-.045,mn]],q;for(let[pe,z,ke,ve,Ee]of de){let $=J(pe,z,ke,ve);q&&s.join(Ee,q,$),q=$}s.cap(te,q);let Z=t?.204:.166,le=pe=>[X+pe,j+Z+.071*pe,0];l(te,le(.13),le(.38),.037,12),l(6845306,le(.37),le(t?.827:.722),.022,12)}else ie(2.248,h+.06,.446,.578),o(Lt,2.248,h,0,.586,.061,.453,.068);for(let X of Pi){let j=X*d*.64,te=[[-3.65,h+.073,X*d*.69],[-3.52,h+.051,j],[-3.236,h+.071,X*d*.69]];for(let he=0;he<2;he++)l(11444103,te[he],te[he+1],.012);m([[b+.218,_+.016,X*(M/2-.109)],[-.599,_+.016,X*(M/2-.109)]],.077);for(let he=0;he<3;he++){let J=-3.18+.134*he;o(Lt,J,h,j,.094,.059,.092,.019),o(un,J,h+.059,j,.089,.021,.086,.019),o(c,J,h+.08,j,.114,.016,.114,.027)}}for(let X of Pi){let j=t?-.358:-.31,te=Z=>X*(M*.5-.104*Z+.009),he=X*(M*.5+.007),J=h+(_-h)*.645;for(let Z=0;Z<5;Z++){let le=j+Z*.14,pe=(z,ke)=>[le+z,df(h+.027,_,ke),te(ke)];a(un,pe(0,.38),pe(.1,.38),pe(.1,.8),pe(0,.8)),(Z===1||Z===4)&&r.face(11371608,pe(.009,.46),pe(.091,.46),pe(.091,.69),pe(.009,.69)),l(El,pe(0,.8),pe(.1,.8),.006)}let de=Z=>[b+.499+.062*Math.cos(Z),J+.062*Math.sin(Z),he];for(let Z=0;Z<16;Z++)l(Z%4===0?16313305:13454114,de(Math.PI*Z/8),de(Math.PI*(Z+1)/8),.015,7);for(let Z of[b+.452,b+.546])l(Lt,[Z,J-.044,he],[Z,J+.041,te(.7)],.008);let q=t?-1.68:-1.34;for(let Z=0;Z<4;Z++){let le=pe=>[q+.128*Math.cos(pe),_+.028+Z*.011,X*(.214+.079*Math.sin(pe))];for(let pe=0;pe<12;pe++)l(Z===3?11969930:9338211,le(Math.PI*pe/6),le(Math.PI*(pe+1)/6),.007)}}function re(X,j,te){let he=(J,de)=>[X-te*J,j-.035*J-te*.531*de+.016*Math.sin(7*J),J*.074*Math.sin(9*J+de)];for(let J=0;J<12;J++){let de=J/12,q=(J+1)/12;for(let Z=0;Z<3;Z++){let le=Z/3,pe=(Z+1)/3;a(10898498,he(de,le),he(q,le),he(q,pe),he(de,pe))}}}re(W,Q-.059,.342);let{normal:De}=s.mount(i,!0).attributes,Ue=new V,K=new V;function fe(X,j){Ue.fromBufferAttribute(De,X),K.fromBufferAttribute(De,j),Ue.add(K).normalize(),De.setXYZ(X,Ue.x,Ue.y,Ue.z),De.setXYZ(j,Ue.x,Ue.y,Ue.z)}for(let[X,j]of v)fe(X+1,j),fe(X+2,j+3);return r.mount(i,!1),i.userData.deckHeight=h,Up(i)}var st=15197919,ft=10071219,ja=1519424,wt=2106923,Ji=15227683,Xn=14196037,Rt=[-1,1],It=Math.PI/2,Dg=new wi,Ng=new Wi(1,1,1,16),G_=new Wi(1,1,1,5,1,!0),W_=new ni(1,12,8);function Al(n,e,t={}){let i=[],s=[],r=[],a=[],o=[],l=new bt,c=new ut,f=new V,d=new Ze;function h(u,v,y=0,b=0,S=0,M=1,E=1,R=1,_=0,A=0,P=0){let T=i.length/3;l.makeRotationFromEuler(new Fn(_,A,P)),l.scale(f.set(M,E,R)).setPosition(y,b,S),c.getNormalMatrix(l),d.set(v);let I=u.attributes;for(let N=0;N<I.position.count;N++)f.fromBufferAttribute(I.position,N).applyMatrix4(l),i.push(f.x,f.y,f.z),f.fromBufferAttribute(I.normal,N).applyNormalMatrix(c),s.push(f.x,f.y,f.z),r.push(d.r,d.g,d.b);if(u.index)for(let N of u.index.array)a.push(T+N);else for(let N=0;N<I.position.count;N++)a.push(T+N)}function p(){if(!i.length)return;let u=new at;u.setAttribute("position",new Ge(i,3)),u.setAttribute("normal",new Ge(s,3)),u.setAttribute("color",new Ge(r,3)),o.length&&u.setAttribute("cabinLight",new Ge(o,1)),u.setIndex(a);let v=new rn({vertexColors:!0,roughness:.53,metalness:.21,...t}),y=new dt(u,v);return y.name=e,y.castShadow=y.receiveShadow=!0,n.add(y),y}function m(u,v,y,b){let S=new V(...b).sub(new V(...y)),M=S.length(),E=new Fn().setFromQuaternion(new Ln().setFromUnitVectors(new V(0,1,0),S.normalize()));S.multiplyScalar(M/2).add(new V(...y)),h(v<.014?G_:Ng,u,S.x,S.y,S.z,v,M,v,E.x,E.y,E.z)}function x(u,v,y,...b){h(u,y,...b);for(let S=0;S<u.attributes.position.count;S++)o.push(v)}return{add:h,finish:p,rod:m,pane:(u,...v)=>x(Dg,u,ja,...v),glass:x,box:(...u)=>h(Dg,...u),ball:(...u)=>h(W_,...u),cylinder:(...u)=>h(Ng,...u)}}function $a(n){let e=new at,t=n[0].length,i=[];e.setAttribute("position",new Ge(n.flat(2),3));for(let s=1;s<n.length;s++)for(let r=0;r<t;r++){let a=(s-1)*t+r,o=(s-1)*t+(r+1)%t;i.push(a,o,a+t,o,o+t,a+t)}return e.setIndex(i),e.computeVertexNormals(),e}function Bp(n,e){n.vertexShader=`varying vec3 skinPos, skinNormal;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 skinPos = position; skinNormal = normal;`),n.fragmentShader=`
    varying vec3 skinPos, skinNormal;
    float grain(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    float mottling(vec2 p) {
      vec2 cell = floor(p), t = smoothstep(vec2(0.),vec2(1.),fract(p));
      return mix(mix(grain(cell),grain(cell+vec2(1.,0.)),t.x),
                 mix(grain(cell+vec2(0.,1.)),grain(cell+1.),t.x),t.y);
    }
    float joint(float gap, float widthPx) {
      return (1.-smoothstep(0.,.002+widthPx,gap)) * min(1.,.004/widthPx);
    }
  `+n.fragmentShader.replace("#include <roughnessmap_fragment>",`
    #include <roughnessmap_fragment>
    vec3 p = skinPos, face = abs(skinNormal);
    float footprint = max(.0001, length(fwidth(p))*.58);
    float detail = 1. - smoothstep(.004,.028,footprint);
    vec2 uvPaint = vec2(p.z+.57*p.y, p.x+.83*p.y);
    float fleck = (grain(floor(uvPaint*440.))-.5)*detail;
    float wear = mottling(uvPaint*vec2(12.,24.))-.5;
    roughnessFactor = clamp(roughnessFactor + .24*wear + .19*fleck,.28,.88);
    ${e}
  `)}function q_(n){Bp(n,`
    diffuseColor.rgb *= 1. + .22*fleck + .24*wear;
    if (p.y < .38 && face.y < .85) {
      vec2 uvSteel = vec2(p.z + .31*p.x, p.y);
      vec2 plate = uvSteel * vec2(3.7,11.);
      plate.x += floor(plate.y)*.5;
      vec2 edge = abs(fract(plate+.5)-.5) * vec2(.27,.091);
      float seam = joint(min(edge.x,edge.y),footprint);
      float stain = mottling(uvSteel*vec2(90.,6.));
      float runoff = smoothstep(.63,.89,stain+.18*fleck)*smoothstep(.08,.36,p.y+.12*wear);
      diffuseColor.rgb *= .89+.18*grain(floor(plate))-.38*seam;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.26,.072,.024), .62*detail*runoff);
      diffuseColor.rgb *= .45+.55*smoothstep(.01,.19,p.y+.018*wear);
      // Salt bloom just above the boot stripe, with a dark, glossy splash zone.
      float waterline = p.y + .021*wear + .01*(stain-.5);
      float dry = smoothstep(.064,.138,waterline);
      roughnessFactor *= .6 + .4*dry;
      diffuseColor.rgb += vec3(.045,.04,.032) * dry * (1.-smoothstep(.125,.17,waterline)) * stain;
    } else if (p.y < .405 && face.y > .95) {
      // Steel deck plates and soft contact shadows under the bridge,
      // funnel, paired winches and bollards.
      vec2 tile = vec2(p.x+.063,p.z)*vec2(8.,3.);
      tile.y += floor(tile.x)*.5;
      vec2 edge = abs(fract(tile+.5)-.5) * vec2(.125,.333);
      diffuseColor.rgb *= .9+.19*grain(floor(tile))-.41*joint(min(edge.x,edge.y),footprint);
      vec2 q = vec2(abs(p.x),p.z);
      float bridgeZ = deckCenters.x, stackZ = deckCenters.y;
      float gap = length(max(abs(q-vec2(0.,bridgeZ))-vec2(.36,.325),0.));
      gap = min(gap,length(max(abs(q-vec2(0.,stackZ))-vec2(.23,.174),0.)));
      gap = min(gap,length(q-vec2(.18,1.91))-.052);
      gap = min(gap,length(vec2(q.x-.306,abs(q.y+.25)-1.93))-.066);
      if (transferDeck) {
        float dz = clamp(floor((p.z+.765)/.622),0.,3.)*.622-.454;
        gap = min(gap, length(q-vec2(.312,dz))-.096);
        gap = min(gap, length(max(abs(q-vec2(0.,.475))-vec2(.192,1.18),0.)));
      }
      diffuseColor.rgb *= .4+.6*smoothstep(0.,.115,gap);
      // Warm work lights over the fore and aft mooring stations.
      vec2 pool = vec2(q.x-.32, abs(q.y+.25)-1.93) * vec2(5.2,3.6);
      totalEmissiveRadiance += night * vec3(.49,.29,.12) * exp(-dot(pool,pool));
    } else if (transferDeck && p.y>.564 && p.y<.568 && face.y>.95 && abs(p.x)<.054) {
      // Slip-resistant walkway grating. Fade out before the slats alias.
      float bar = abs(fract(p.z*61.)-.5);
      diffuseColor.rgb *= 1.-.64*detail*smoothstep(.08,.26,bar);
    } else if (p.y < .92 && face.y < .15) {
      float level = mod(p.y-.428,.17);
      diffuseColor.rgb *= 1.-.37*exp(-min(level,.17-level)*46.);
      diffuseColor.rgb *= .65+.35*smoothstep(.38,.48,p.y);
    }
  `),n.fragmentShader=`uniform vec2 deckCenters; uniform float night; uniform bool transferDeck;
`+n.fragmentShader}function X_(n){Bp(n,`
    vec3 cell = mod(p-vec3(0.,.51,-.895)+vec3(.089,.089,.2235),vec3(.178,.178,.447));
    vec3 edge = min(cell,vec3(.178,.178,.447)-cell);
    float gap = face.z>.5 ? min(edge.x,edge.y) : min(edge.z,face.y>.5?edge.x:edge.y);
    float ribs = fract(cell.z*42.5);
    float ribLight = smoothstep(.08,.25,ribs)-smoothstep(.52,.78,ribs);
    float panel = smoothstep(.009,.021,gap);
    float rust = smoothstep(.59,.84,mottling(vec2(p.z*77.,p.y*11.+p.x*18.))+.21*fleck);
    diffuseColor.rgb *= (.62+.38*panel)*(1.+.34*wear+.18*fleck);
    if(face.z<.5) diffuseColor.rgb *= 1.+detail*panel*(.51*ribLight-.26);
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.24,.076,.026),(.32+.4*(1.-panel))*rust*detail);
  `)}function $_(n){Bp(n,`
    float x = abs(p.x);
    diffuseColor.rgb *= 1.+.08*wear+.085*fleck;
    if (x<.237 && p.y<.234) {
      // Circumferential joins and a slightly darker belly.
      float ring = abs(fract((p.z+.033)*4.3)-.5)/4.3;
      diffuseColor.rgb *= (.8+.2*smoothstep(-.15,.09,p.y))*(1.-.26*joint(ring,footprint));
    } else if (x>.23 && p.y>-.09 && p.y<0. && face.y>.95 && p.z>-.8) {
      // Follow the taper of each wing, including the kink in the trailing edge.
      float front = .676-.556*x, rear = -.45+.03*x-.267*max(0.,x-.84);
      float chord = front-rear;
      float v = (p.z-rear)/chord;
      float rib = abs(fract(x*3.9)-.5)/3.9;
      float cut = min(abs(v-.21),abs(v-.87))*chord;
      float panel = joint(min(cut,rib),footprint);
      diffuseColor.rgb *= 1.-.48*panel-.19*step(v,.21)+.18*step(.87,v);
      diffuseColor.rgb *= .49+.51*smoothstep(.23,.44,x);
      roughnessFactor -= .13*step(.87,v);
    } else if (p.y<-.09 && x>.65 && x<.97) {
      float band = min(abs(p.z-.105),abs(p.z-.443));
      diffuseColor.rgb *= .76+.24*smoothstep(.035,.22,p.z)-.46*joint(band,footprint);
    }
  `)}function Fg(n){n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`
    float rim = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight += vec3(.18,.31,.4)*(.05+.85*pow(rim,3.));
    #include <opaque_fragment>
  `)}function j_(n){Fg(n),n.vertexShader=`attribute float cabinLight; varying float lightLevel;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      lightLevel = cabinLight * (.8 + .2 * normal.y);
    `),n.fragmentShader=`uniform float night; varying float lightLevel;
`+n.fragmentShader.replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      totalEmissiveRadiance += night * lightLevel * vec3(1.,.54,.21);
    `)}function Y_(n,e,t){let i=[],s=[],r=[],a=[];function o(d,h,p,m,x,g,u){let v=i.length/3;for(let[y,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])i.push(d,h,p),s.push(y,b,m),r.push(x,g,u);a.push(v,v+1,v+2,v,v+2,v+3)}if(t){o(-.161,1.347,-.097,.133,1,.72,.4);for(let d of Rt)o(d*.416,.921,.57,.092,1,.84,.59)}else o(0,1.676,n,.176,1,.59,.3),o(-.483,1.06,n+.23,.124,.15,1,.62),o(.483,1.06,n+.23,.124,1,.17,.09);for(let d of Rt)for(let h of[1.68,-2.18])o(d*(t&&h>0?.364:.388),.55,h,.133,1,.79,.49);let l=new at;l.setAttribute("position",new Ge(i,3)),l.setAttribute("corner",new Ge(s,3)),l.setAttribute("tint",new Ge(r,3)),l.setIndex(a);let c=new Ut({transparent:!0,depthWrite:!1,blending:Mi,uniforms:{night:e},vertexShader:`
      attribute vec3 corner, tint;
      varying vec2 offset;
      varying vec3 hue;
      void main() {
        offset = corner.xy;
        hue = tint;
        vec4 center = modelViewMatrix * vec4(position,1.);
        center.xyz += vec3(offset,.18) * corner.z * length(modelViewMatrix[0].xyz);
        gl_Position = projectionMatrix * center;
      }`,fragmentShader:`
      uniform float night;
      varying vec2 offset;
      varying vec3 hue;
      void main() {
        float r2 = dot(offset,offset);
        float strength = .87*exp(-44.*r2) + .26*exp(-4.8*r2);
        gl_FragColor = vec4(hue, night * strength);
        #include <colorspace_fragment>
      }`}),f=new dt(l,c);return f.name="lamp-glows",f.visible=!1,f}function Z_(){let n=new Nr;n.moveTo(.307,-2.4),n.bezierCurveTo(.533,-2.4,.55,-2.099,.55,-1.6),n.lineTo(.55,.9),n.bezierCurveTo(.55,1.615,.345,2.191,.012,2.64);let e=n.getPoints(10);return[...e.map(t=>[-t.x,t.y]),...e.reverse().map(t=>[t.x,t.y])]}function J_(n,e,t,i,s,r){let{box:a,rod:o,cylinder:l,ball:c}=n,f=i.kind==="logistics",d=/ferry/i.test(i.role||i.id),h=/support|R-SOUTH/i.test(i.role||i.id),p=i.kind==="transport"||f,m=i.kind==="transport"&&i.side==="neutral",x=(Number(i.id?.split("-").at(-1))||0)%3,g=r?s:f?[3887964,1656910,4347507][x]:d?14212055:m?2444903:h?3561065:p?[2309719,2312532,6503990][x]:10043953,u=[[-2.4,.33],[-2.34,.44],[-2.13,.51],[-1.6,.55],[.9,.55],[1.39,.51],[1.75,.43],[2.1,.31],[2.41,.16],[2.64,.012]],v=r==="rescue",y=[[-2.4,.43],[-2.28,.517],[-1.91,.55],[.6,.55],[1.05,.507],[1.45,.449],[1.78,.371],[2.19,.249],[2.49,.13],[2.79,.009]],b=v?[...y.map(([T,I])=>[-I,T]),...y.reverse().map(([T,I])=>[I,T])]:p||r?Z_():[...u.map(([T,I])=>[I,T]),...u.slice().reverse().map(([T,I])=>[-I,T])].reverse(),S=(T,I,N)=>b.map(([D,H])=>[D*I,T,H*N]);n.add($a([S(-.22,.62,.89),S(-.05,.94,.965),S(.066,.98,.98)]),10500391),n.add($a([S(.066,.98,.98),S(.115,.99,.99)]),wt),n.add($a([S(.115,.99,.99),S(.31,1,1),S(.347,1,1)]),g),n.add($a([S(.347,1,1),S(.362,1.007,1.001)]),d?s:wt),n.add($a([S(.362,1.007,1.001),S(.38,1,1)]),d?s:st);let M=new tr(b.map(([T,I])=>new Re(T,-I)));n.add(new nl(M),v?3426639:f?9915190:5662052,0,.38,0,1,1,1,-It);for(let T=0;T<b.length;T++){let[I,N]=b[T],[D,H]=b[(T+1)%b.length];for(let B of[.424,.46])o(ft,.004,[I,B,N],[D,B,H]);let k=Math.ceil(Math.hypot(I-D,N-H)/.22);for(let B=0;B<k;B++)a(st,I+(D-I)*B/k,.42,N+(H-N)*B/k,.011,.08,.011)}let E=p?-1.56:r?.865:.54;a(wt,0,.389,2.063,.214,.018,.256),a(9807269,0,.407,2.063,.198,.022,.236),a(5859431,0,.42,2.063,.161,.006,.202);for(let T of Rt){a(ft,T*.057,.421,1.957,.039,.013,.058),a(st,T*.058,.429,2.126,.037,.012,.009);for(let I=0;I<4;I++)a(Xn,T*.108,.384,1.79+I*.03,.045,.007,.014,0,T*.51);for(let I=0;I<8;I++)a(st,T*(.545+7e-4*I),.14+.024*I,-1.44,.006,.008,I%2?.031:.062);for(let I of[-1.24,-.78,-.32,.14,.6])a(wt,T*.55,.313,I,.009,.022,.079);a(Xn,T*.465,.382,-.32,.014,.004,3.18),a(wt,T*.154,.393,2.225,.09,.028,.153),o(wt,.012,[T*.18,.432,1.91],[T*.154,.411,2.225]);for(let I of[1.68,-2.18]){l(ft,T*(v&&I>0?.364:.388),.46,I,.009,.16,.009),c(st,T*(v&&I>0?.364:.388),.55,I,.018,.018,.018),a(wt,T*.306,.39,I,.104,.02,.158);for(let N of[-.044,.044])l(ft,T*.306,.421,I+N,.023,.062,.023)}}if(p||r)for(let T of Rt){let I=T*.216,N=1.552+T*.046;for(let D of Rt)o(2636106,.008,[I+D*.013,.381,N+D*.01],[I+D*.006,.431,N]),o(2374992,.007,[I+D*.017,.465,N],[I+D*.024,.437,N+.013]);l(T<0?Ji:14858800,I,.449,N,.019,.045,.019),l(st,I,.444,N,.02,.007,.02),c(9855818,I,.483,N,.012,.014,.012),c(st,I,.492,N,.015,.009,.015),l(st,I,.489,N+.003,.017,.004,.017)}if(v)return Np(t,e,!0),new Re(.74,.03);function R(T,I,N,D,H,k,B){p||r?n.add(new Ls(D,H,k,2,B),T,0,I,N):a(T,0,I,N,D,H,k)}R(st,.66,E,.72,.56,.65,.032);for(let T=r?2:0;T<3;T++){let I=.49+T*.17;a(ft,0,I-.062,E,.78,.024,.71);for(let N of Rt){for(let D=-2;D<=2;D++)e.pane((D+T+N)%3?.51:0,N*.362,I,E+D*.11,.012,.052,.065);for(let D=-3;D<=3;D++)e.pane((D+T*2+N)%3?.39:0,D*.09,I,E+N*.326,.05,.05,.012)}}R(st,.951,E,.99,.08,.58,.017),e.pane(.88,0,1.043,E,.92,.11,.51),R(st,1.113,E,.985,.042,.576,.012);for(let T=-4;T<=4;T++)a(st,T*.112,1.045,E,.013,.13,.52);for(let T of Rt){if(a(st,T*.458,1.046,E,.02,.13,.018),c(T<0?3399579:16730413,T*.483,1.06,E+.23,.021,.022,.021),!r){c(Ji,T*.451,.594,E-.12,.071,.066,.212),c(Ji,T*.451,.636,E-.12,.057,.058,.154),e.pane(0,T*.502,.64,E-.1,.012,.023,.119);for(let I of[-.24,.014])o(st,.011,[T*.38,.534,E+I],[T*.458,.764,E+I]),o(wt,.004,[T*.458,.764,E+I],[T*.458,.621,E+I]),a(st,T*.515,.599,E+I,.008,.034,.02)}l(st,T*.26,1.21,E,.035,.16,.035),c(st,T*.26,1.305,E,.079,.079,.079),l(wt,T*.18,.431,1.91,.051,.102,.051),l(ft,T*.18,.49,1.91,.061,.021,.061)}l(st,0,1.386,E,.023,.524,.023),a(ft,0,1.49,E,.415,.023,.035),o(ft,.007,[-.2,1.49,E],[0,1.18,E]),o(ft,.007,[.2,1.49,E],[0,1.18,E]),c(Ji,0,1.676,E,.03,.03,.03);for(let T of Rt){o(wt,.003,[0,1.612,E],[T*.36,1.134,E-.218]),o(ft,.006,[T*.395,1.134,E+.07],[T*.395,1.389,E+.07]),a(wt,T*.197,1.137,E+.216,.258,.008,.061),a(4872286,T*.196,1.144,E-.165,.193,.02,.147),a(ft,T*.196,1.161,E-.165,.18,.019,.132);for(let I=-2;I<=2;I++)a(wt,T*.196,1.172,E-.165+I*.022,.139,.005,.01);a(ft,T*.321,1.141,E+.112,.092,.016,.069)}a(st,0,1.374,E+.044,.289,.029,.047,0,.32);let _=p?-2.09:r?-.235:-.18;if(R(st,.595,_,.46,.43,.347,.031),R(s,.89,_,.32,.21,.25,.052),R(wt,1.02,_,.33,.06,.26,.023),p){for(let T of[-.158,-.088])o(ft,.006,[T,.404,_-.191],[T,.855,_-.191]);for(let T=0;T<9;T++)a(ft,-.123,.43+T*.046,_-.191,.078,.008,.012);a(6846848,.053,.496,_-.176,.108,.191,.009),a(12962244,.053,.495,_-.182,.093,.177,.007),a(wt,.079,.491,_-.188,.024,.008,.009),a(4609116,.091,.69,_-.177,.153,.089,.012);for(let T=-2;T<=2;T++)a(ft,.091,.69+T*.016,_-.188,.145,.008,.014);for(let T of Rt){for(let I of[-.188,.188])o(st,.01,[T*.359,.785,E+I],[T*.464,.921,E+I]);for(let I of[-.25,0,.25])o(ft,.004,[T*.46,1.13,E+I],[T*.46,1.195,E+I]);o(st,.005,[T*.46,1.195,E-.25],[T*.46,1.195,E+.25]),o(st,.005,[-.46,1.195,E+T*.25],[.46,1.195,E+T*.25]);for(let I of[-.22,0,.22])o(ft,.004,[I,1.13,E+T*.25],[I,1.195,E+T*.25])}}for(let T of Rt){l(5593952,T*.088,1.06,_,.057,.106,.057),l(1053975,T*.088,1.114,_,.047,.004,.047),a(wt,T*.232,.654,_,.008,.184,.239);for(let I=0;I<6;I++)a(ft,T*.24,.577+I*.03,_,.014,.012,.222,0,0,-T*.36);a(st,T*.161,.937,_,.008,.029,.25)}if(r)return Np(t,e,!1),new Re(E,_);function A(T,I,N){if(l(Xn,T,.599,I,.073,.438,.073),l(wt,T,.806,I,.079,.044,.079),a(Xn,T,.888,I,.136,.142,.148),e.pane(0,T,.899,I+.067,.128,.072,.02),p){a(9136430,T,.965,I,.151,.014,.163);for(let H of Rt)e.pane(0,T+H*.068,.899,I+.015,.008,.068,.092),o(ft,.009,[T+H*.043,.849,I+.069],[T+H*.017,.981,I+N*.45]);l(11897397,T,.431,I,.093,.102,.093),l(ft,T,.5,I,.081,.019,.081)}let D=[T,1.044,I+N];o(Xn,.033,[T,.929,I],D),o(Xn,.019,[T,.911,I],[T,1.166,I]);for(let H of Rt)o(wt,.004,[T,1.166,I],[T+H*.021,1.044,I+N]);o(wt,.006,D,[T,.869,I+N]),a(Xn,T,.855,I+N,.039,.056,.041)}function P(T,I){a(3291969,T,.429,I,.31,.098,.26),l(wt,T,.572,I,.14,.276,.14,0,0,It);for(let N of Rt)l(Xn,T+N*.142,.572,I,.159,.019,.159,0,0,It),l(ft,T+N*.156,.572,I,.051,.017,.051,0,0,It);for(let N=-4;N<=4;N++)l(4541517,T+N*.029,.572,I,.145,.018,.145,0,0,It)}if(f){let T=new ii(.108,.015,6,20);for(let H of Rt){let k=H*.319;a(5651505,k,.4,.468,.258,.039,.26);for(let B=0;B<4;B++)n.add(T,14579493,k,.436+B*.029,.468,1,1,1,It);a(14588715,k,.485,1.102,.182,.206,.212),a(st,k,.594,1.102,.193,.013,.221);for(let B of Rt)l(wt,k+H*.098,.49,1.102+B*.046,.036,.031,.036,0,0,It),l(ft,k+H*.118,.49,1.102+B*.046,.024,.012,.024,0,0,It)}let I=new Wi(1,1,1,12),N=new ii(.031,.005,5,14),D=new ii(.06,.026,10,8,It);for(let H of Rt){P(H*.24,-.938);for(let k of[-.454,.168,.79,1.412]){l(6567469,H*.312,.41,k,.111,.06,.111),l(ft,H*.312,.446,k,.078,.022,.078),l(5070948,H*.312,.458,k,.063,.008,.063),l(10857124,H*.312,.466,k,.055,.01,.055);for(let B of Rt)a(ft,H*.312,.479,k+B*.036,.042,.016,.011);a(ft,H*.11,.427,k,.22,.09,.032),o(st,.015,[H*.2,.494,k],[H*.311,.475,k]),o(wt,.008,[H*.188,.51,k],[H*.188,.578,k]),n.add(N,Ji,H*.188,.58,k,1,1,1,It);for(let B of[0,It])a(Ji,H*.188,.58,k,.062,.007,.007,0,B);a(6181188,H*.11,.455,k-.091,.219,.025,.032);for(let B=0;B<3;B++){let Q=H*(.043+B*.072);n.add(I,4805722,Q,.49,k-.084,.033,.031,.033,It),n.add(I,ft,Q,.49,k-.083,.035,.012,.035,It)}}for(let k=0;k<3;k++){let B=H*(.043+k*.072),Q=k===2?13476172:k===1?9872294:st;o(Q,.026,[B,.49,-.656],[B,.49,1.606]);for(let W of Rt){let ae=W<0?-.716:1.666;n.add(D,Q,B,.43,ae-W*.06,1,1,1,0,-W*It),o(ft,.026,[B,.43,ae],[B,.38,ae])}}for(let k=0;k<=10;k++)a(st,H*.05,.61,-.751+k*.24,.009,.103,.01);for(let k of[.611,.661])o(ft,.005,[H*.05,k,-.751],[H*.05,k,1.649]);a(13351282,H*.05,.567,.453,.01,.012,2.438)}a(8951706,0,.548,.453,.106,.037,2.438),A(.368,-.236,.667)}else if(p){let T=m?[11093809,3367040,12747832,3700598,9979442,11776422,2574168]:[2455161,9849140,4611707,11372862,14077368,7953484],I=19;for(let H of String(i.id))I=I*31+H.charCodeAt(0)>>>0;let N=()=>(I=1664525*I+1013904223>>>0)/4294967296,D=m?2:1;m||(A(-.375,-.854,.87),A(.375,.497,.82));for(let H of Rt)for(let k=0;k<=6;k++){let B=H*(D*.178+.117),Q=-1.118+k*.447;a(6781314,B,.518,Q,.016,.25,.031),a(Xn,B,.643,Q,.026,.021,.037),a(wt,B,.398,Q,.043,.037,.065)}for(let H=0;H<6;H++){let k=-.895+H*.447;a(3555137,0,.399,k,m?.926:.611,.038,.437),a(7503997,0,.419,k,m?.897:.584,.009,.406);for(let B=-3;B<=3;B++)a(5267040,B*.072,.424,k,.009,.005,.396);for(let B of Rt){let Q=B*(D*.178+.093);for(let W of Rt)t.rod(9542042,.004,[Q,.426,k+W*.198],[Q,.765,k-W*.193]),t.box(12231012,Q,.6,k+W*.201,.011,.025,.025)}for(let B=-D;B<=D;B++){let Q=B*.178,W=m?2+Math.floor(N()*2):2;for(let ae=0;ae<W;ae++){let ie=T[Math.floor(N()*T.length)],re=.51+ae*.178;if(t.box(ie,Q,re,k,.171,.17,.428),Math.abs(B)===D){for(let De=-4;De<=4;De++)t.box(ie,Q+Math.sign(Q)*.087,re,k+De*.043,.006,.151,.013);t.box(st,Q+Math.sign(Q)*.091,re+.039,k-.121,.005,.027,.077)}if(H===5){for(let De of[-.061,-.019,.019,.061])t.box(ft,Q+De,re,k+.215,.008,.146,.005);t.box(st,Q+.04,re+.047,k+.215,.033,.021,.005);for(let De of Rt)t.box(3161152,Q+De*.039,re-.028,k+.218,.05,.009,.005)}if(ae===W-1)for(let De of Rt)t.box(ie,Q+De*.079,re+.087,k,.011,.006,.417)}}}}else if(d){a(st,0,.53,-1.13,.795,.3,1.4),a(ft,0,.69,-1.13,.861,.044,1.47),a(st,0,.782,-1.03,.659,.16,1.02),a(st,0,.47,1.24,.653,.18,.672);for(let T of Rt){for(let I=0;I<9;I++)e.pane((I+T)%4?.62:.09,T*.398,.56,-1.7+I*.144,.012,.087,.095);for(let I=0;I<6;I++)e.pane(I%3?.46:0,T*.331,.79,-1.418+I*.15,.012,.079,.1);c(Ji,T*.19,.92,-1.03,.108,.073,.347);for(let I of[-1.21,-.85])a(st,T*.19,.955,I,.192,.044,.025)}a(st,0,.536,-2.077,.44,.31,.342),a(s,0,.704,-2.077,.475,.03,.369);for(let T of Rt){a(s,T*.396,.458,-1.13,.014,.063,1.387);for(let I=0;I<4;I++)l(st,T*.388,.754,-1.63+I*.284,.038,.21,.038,It)}}else{a(st,0,.469,1.231,.619,.177,.667),a(7695968,0,.391,-1.347,.84,.022,1.804);for(let T of Rt){a(Xn,T*.372,.405,-1.347,.013,.006,1.699);for(let I=0;I<9;I++)a(st,T*.333,.406,-.621-I*.18,.062,.007,.015)}if(h){A(-.279,-.767,-.976);for(let T of[.064,.261])for(let I=0;I<5;I++){let N=-.684-I*.31;a(3488311,T,.421,N,.186,.038,.278),a(I%2?10714708:7964801,T,.524,N,.179,.172,.266);for(let D of[-.079,.079])a(4606021,T,.526,N+D,.182,.177,.014)}P(-.19,-1.959)}else{P(0,-1.373);for(let T of Rt)o(Xn,.036,[T*.34,.406,-2.086],[T*.269,1.085,-2.308]),o(ft,.021,[T*.34,.406,-1.56],[T*.289,.864,-2.234]),a(3558749,T*.204,.534,-.787,.301,.26,.407),a(st,T*.204,.674,-.787,.312,.02,.417);a(Xn,0,1.085,-2.308,.609,.089,.083),l(wt,0,1.037,-2.308,.073,.086,.073,0,0,It),o(wt,.008,[0,.706,-1.373],[0,1.074,-2.308]),o(wt,.008,[0,1.037,-2.369],[0,.609,-2.369]),c(Ji,0,.564,-2.369,.071,.091,.071)}}return new Re(E,_)}function Ug(){let n=new Ut({transparent:!0,depthWrite:!1,side:Ft,uniforms:{clock:{value:0}},vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec2 p;
      uniform float clock;
      float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711,.005837))));}
      float noise(vec2 q){
        vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float z=6.5-p.y, x=abs(p.x);
        float a=noise(vec2(p.x*9.,(z-clock)*4.));
        float b=noise(vec2(p.x*33.,(z-clock)*18.));
        float edge=.35*(1.-exp(-1.4*z))+.158*z;
        float crest=(edge-x+.17*(a-.5))/(.085+z*.021);
        float foam=exp(-crest*crest)*.8+smoothstep(4.5,5.3,z)*(1.-smoothstep(.16,.62+.065*z,x));
        float opacity=foam*(.16+a*.45+b*.51)*smoothstep(0.,1.3,z)*(1.-smoothstep(4.,13.,z));
        gl_FragColor=vec4(vec3(.72,.93,1.),opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});n.forceSinglePass=!0;let e=new dt(new qi(6,13),n);return e.position.set(0,.025,-3.85),e.rotation.x=It,e.name="wake",e}function K_(n,e,t){let{box:i,ball:s,add:r,cylinder:a}=n;r($a([[-2,.008,.13],[-1.85,.076,.109],[-1,.209,.032],[-.58,.233,0],[1.21,.233,0],[1.44,.222,0],[1.61,.187,-.019],[1.78,.12,-.055],[1.86,.05,-.067],[1.88,.001,-.068]].map(([c,f,d])=>Array.from({length:24},(h,p)=>{let m=p*Math.PI/12;return[f*Math.cos(m),d+f*Math.sin(m),c]}))),st);let l=(c,f,d,h,p,m,x,g)=>{let u=new tr(f.map(([y,b])=>new Re(y,b))),v=new el(u,{depth:d,bevelEnabled:!0,bevelSegments:1,bevelSize:.009,bevelThickness:.008});r(v,c,h,p,m,1,1,1,x,g)};l(t,[[1.03,.124],[1.59,.773],[1.84,.79],[1.74,.12]],.043,-.021,0,0,0,It);for(let c of Rt){let f=(d,h,p,m)=>l(d,h.map(([x,g])=>[c*x,g]),m,0,p,0,It,0);f(12766674,[[.11,.615],[2.24,-.57],[2.24,-.76],[.84,-.428],[.12,-.45]],-.028,.052),f(ft,[[.115,.422],[.68,.13],[.75,-.349],[.15,-.407]],-.014,.012),f(st,[[.09,-1.137],[.856,-1.736],[.88,-1.89],[.08,-1.72]],.123,.031),i(t,c*2.257,.052,-.672,.029,.244,.185,-.36,0,-c*.245),s(c<0?4390333:16725531,c*2.286,.168,-.634,.029,.024,.028),i(st,c*.814,-.129,.149,.075,.19,.504),a(t,c*.814,-.245,.261,.145,.501,.145,It),a(ft,c*.814,-.245,.522,.149,.043,.149,It),a(wt,c*.814,-.245,.547,.123,.018,.123,It),s(ft,c*.814,-.245,.56,.043,.043,.058),a(wt,c*.814,-.245,-.054,.101,.14,.101,It);for(let d=0;d<12;d++){let h=d*Math.PI/6;i(5990510,c*.814+.079*Math.cos(h),-.245+.079*Math.sin(h),.558,.079,.009,.006,0,0,h+.24)}a(ft,c*.814,-.245,.035,.146,.016,.146,It);for(let d of[.59,1.04,1.53]){let h=-.45+.03*d-.267*Math.max(0,d-.84);s(8952223,c*d,-.082,h+.038,.026,.035,.151)}i(5465710,c*.489,-.005,-.28,.49,.004,.01,0,c*.061),i(5465710,c*.722,-.005,-.104,.01,.004,.361,0,-c*.116),i(st,c*.031,.48,-1.56,.005,.06,.347,-.255),i(st,c*.031,.405,-1.56,.005,.018,.347,-.255),e.ball(ja,c*.093,.092,1.599,.102,.051,.092),i(t,c*.232,-.037,.169,.01,.044,2.046);for(let d=0;d<21;d++)e.box(ja,c*.228,.048,-.82+d*.098,.014,.059,.041);for(let d of[-.941,1.282]){let h=d<0?.216:.23;i(6846849,c*h,.031,d,.012,.155,.089),i(st,c*(h+.007),.031,d,.006,.144,.077),e.box(ja,c*(h+.011),.058,d,.005,.041,.031),i(Ji,c*(h+.011),.005,d,.005,.008,.029)}}}function Q_(n,e){let{box:t,cylinder:i,rod:s,ball:r}=n;n.add(new Wi(.516,.516,.89,8),Xn,0,0,0,.94,1,1,0,Math.PI/8);for(let o of[-.455,.455])i(ft,0,o,0,.504,.052,.504);for(let o of Rt){for(let l of Rt)t(ft,o*.309,0,l*.354,.043,.893,.045);t(st,0,0,.479*o,.37,.642,.047),s(ft,.048,[o*.359,0,0],[o*2.43,0,0]);for(let l=0;l<3;l++){let c=o*(.995+.618*l);t(ft,c,0,0,.602,.034,1.51);for(let f=-1;f<=1;f++)for(let d=0;d<8;d++)e.box((d+f+l)%2?1851749:2439520,c+f*.19,0,(d-3.5)*.183,.182,.042,.175)}i(st,o*.264,.533,0,.105,.127,.105),r(ft,o*.264,.62,0,.097,.085,.097)}i(Xn,0,.84,0,.021,.798,.021),r(st,0,1.24,0,.046,.046,.046);let a=new tl([[.002,0],[.13,-.012],[.3,-.061],[.47,-.152],[.614,-.275],[.614,-.306],[.47,-.185],[.3,-.092],[.13,-.042],[.002,-.03]].map(([o,l])=>new Re(o,l)),28);n.add(a,st,0,-.48,0);for(let o of Rt)s(ft,.012,[o*.446,-.667,0],[0,-.97,0]);i(Xn,0,-.982,0,.069,.153,.069)}function eM(n,e,t){let{box:i,cylinder:s}=n;i(wt,0,.336,0,1.23,.202,2.657),i(t,0,.84,.89,1.344,.802,.866),e.box(ja,0,.987,.929,1.362,.321,.791),i(st,0,1.245,.887,1.403,.105,.914),i(ft,0,.433,1.346,1.454,.166,.128),i(wt,0,.651,1.331,.744,.249,.042);for(let r=0;r<4;r++)i(ft,0,.57+r*.055,1.358,.703,.019,.029);i(12105383,0,.9,-.511,1.39,.923,1.762);for(let r of Rt){i(st,r*.548,.631,1.351,.219,.129,.044),i(t,r*.627,1.008,1.322,.064,.408,.047),i(wt,r*.716,1.051,1.187,.129,.164,.077);for(let a=0;a<12;a++)i(ft,r*.703,.917,-1.316+a*.145,.018,.872,.022);for(let a of[-1.031,-.372,.871])s(wt,r*.656,.279,a,.277,.251,.277,0,0,It),s(ft,r*.783,.279,a,.166,.033,.166,0,0,It),s(wt,r*.807,.279,a,.08,.028,.08,0,0,It);i(Ji,r*.56,.468,-1.401,.156,.104,.034)}}function Hp(n){let e=zp(n);if(!$r(n))return e;let t=new yt;return t.position.y=e.userData.deckHeight,e.add(t),Sg(n,Al(t,"Afterdeck",{roughness:.86,metalness:.04})),e.scale.set(.65,n==="onyx"?.51:.554,n==="onyx"?.426:.478),e}function tM(n,e){let t=n.id.startsWith("R-SOUTH-"),i=new yt,s=$r(e),r=!s&&t&&Number(n.id.split("-").at(-1))%2===0,a=s?Hp(e):zp(r?"sable":t?"ember":"onyx",!1);if(i.add(Ug(),a),!s){let o=new yt;o.position.y=a.userData.deckHeight,a.add(o),nM(o,t),a.scale.setScalar(.62)}return a.rotation.y=-It,i.traverse(o=>{o.userData.assetId=n.id}),i}function nM(n,e){let{box:t,rod:i,cylinder:s,ball:r,finish:a}=Al(n,e?"Cargo hoist":"Survey gantry"),o=15248425;t(4805721,-3.3,.014,0,1.19,.028,e?.64:.76);for(let l of Rt)t(st,-3.31,.034,l*(e?.312:.372),1.14,.008,.015);if(e){for(let c of[-.012,.188])for(let f=0;f<4;f++){let d=-3.742+f*.268;t(wt,d,.056,c,.248,.04,.178),t(f%2?11305818:9602153,d,.164,c,.243,.176,.171);for(let h of[-.071,.071])t(3750456,d+h,.165,c,.018,.184,.176)}s(o,-2.866,.326,-.194,.102,.586,.102),s(wt,-2.866,.612,-.194,.118,.07,.118),t(o,-2.866,.711,-.194,.205,.16,.191),t(ja,-2.854,.735,-.194,.121,.064,.202);let l=[-3.793,.912,-.183];i(o,.044,[-2.922,.751,-.194],l),i(o,.026,[-2.873,.751,-.194],[-2.87,1.01,-.194]),i(wt,.009,[-2.87,1.01,-.194],l),i(wt,.009,l,[-3.793,.485,-.183]),t(o,-3.793,.457,-.183,.055,.065,.054)}else{s(wt,-3.035,.26,0,.191,.425,.191,It);for(let c=-6;c<=6;c++)s(7371384,-3.035,.26,c*.03,.198,.018,.198,It);for(let c of Rt)t(9016979,-3.035,.15,c*.247,.36,.236,.061),s(o,-3.035,.26,c*.222,.222,.034,.222,It),s(ft,-3.035,.26,c*.248,.06,.085,.06,It),i(o,.044,[-3.511,.033,c*.316],[-3.845,.992,c*.32]),i(ft,.024,[-3.05,.033,c*.324],[-3.776,.809,c*.321]);t(o,-3.845,.992,0,.096,.118,.717),i(wt,.013,[-3.071,.452,0],[-3.845,.972,0]),i(wt,.013,[-3.894,.989,0],[-3.894,.422,0]),r(Ji,-3.894,.357,0,.083,.102,.083)}a()}function Og(n){let e=pn(n);if(e){let h=new yt,p=_g(e);return p.rotation.y=-It,p.scale.setScalar(2.22),p.castShadow=p.receiveShadow=!0,h.name="Red fighter",h.add(p),h.traverse(m=>{m.userData.assetId=n.id}),h}let t=n.kind==="ship"?Ii(n):null,i=t==="rescue"||t==="research"?t:null;if(!i&&n.side==="red"&&n.kind==="ship"&&/^R-(SURF|SOUTH)-/.test(n.id))return tM(n,t);if(n.side==="blue"&&(n.kind==="aircraft"||n.kind==="drone"))return sf(Wa(n),n.id);let s=new yt,r,a,o=Al(s,"paint"),l=Al(s,"glazing",{roughness:.18,metalness:.43}),c=i==="rescue"?16075538:i==="research"?617849:n.side==="red"?11483689:n.side==="blue"?2316419:1341556;switch(n.kind){case"satellite":Q_(o,l);break;case"aircraft":K_(o,l,c);break;case"ground":eM(o,l,c);break;default:{i&&(s.name=i);let h=Al(s,i==="rescue"?"Rescue launches":i?"Research gantry":"containers");r=J_(o,l,h,n,c,i),s.add(Ug());let p=h.finish();i?a=p:p&&(p.material.onBeforeCompile=X_),p&&!i&&n.status_timeline?.length&&(p.userData.timeline=n.status_timeline,Vp(s,0))}}let f=o.finish(),d=l.finish();if(r){let h={value:0};s.add(Y_(r.x,h,i==="rescue")),i==="rescue"&&(s.scale.set(.945,.95,.86),a.material.roughness=.34,a.material.metalness=.09,d.material.roughness=.095,d.material.metalness=.28),f.material.roughness=.68,f.material.onBeforeCompile=p=>{p.uniforms.deckCenters={value:r},p.uniforms.transferDeck={value:n.kind==="logistics"},p.uniforms.night=h,q_(p)},a&&(a.material.onBeforeCompile=f.material.onBeforeCompile),d.material.onBeforeCompile=p=>{p.uniforms.night=h,j_(p)}}else n.kind==="aircraft"&&(f.material.roughness=.43,f.material.onBeforeCompile=$_,d.material.onBeforeCompile=Fg);return s.traverse(h=>{h.userData.assetId=n.id}),s}function Vp(n,e,t=0){if(n.name==="blue-miniature"){let o=n.getObjectByName("spinning-art");o&&(o.rotation.z=e*22);return}let i=n.children[0];if(i?.name!=="wake")return;i.material.uniforms.clock.value=e*.78;let s=n.getObjectByName("lamp-glows");s&&(s.material.uniforms.night.value=t,s.visible=t>0);let r=n.children[1],a=r?.userData.timeline;if(a){let o=a.findLast(l=>l.t<=e);r.visible=o?.cargo_units!==0}}function iM(){let n=new Uint8Array(65536),e=91573;for(let i=0;i<n.length;++i)e=Math.imul(1664525,e)+1013904223>>>0,n[i]=e>>>24;let t=new ss(n,256,256,ar);return t.wrapS=t.wrapT=Is,t.magFilter=Kt,t.minFilter=Si,t.generateMipmaps=!0,t.needsUpdate=!0,t}var zg=`
uniform vec3 sun;
uniform sampler2D noiseMap;
uniform float t, weather;
uniform int climate;
const int CLEAR=1, OVERCAST=2;
float grain(vec2 p){ return texture2D(noiseMap,(p+.5)/256.).r; }
float smoothGrain(vec2 p){
  vec2 f=fract(p);
  return grain(floor(p)+f*f*(3.-2.*f));
}
float day(){ return smoothstep(-.17,.23,sun.y); }
float dusk(){ return smoothstep(-.21,-.025,sun.y)*(1.-smoothstep(.018,.34,sun.y)); }
vec3 directColor(){
  return mix(vec3(1.,.21,.024),vec3(1.,.94,.8),smoothstep(.01,.33,sun.y));
}
vec3 sky(vec3 ray){
  float h=max(0.,ray.y);
  float g=clamp(dot(ray,sun),0.,1.);
  if(climate==OVERCAST){
    // A low opening in the cloud deck also lights the grazing wave faces.
    vec3 light=mix(vec3(.112,.154,.212),vec3(.85,.94,1.02),exp(-h*11.));
    return light+vec3(.76,.72,.66)*pow(g,5.)*(.36+exp(-h*7.));
  }
  if(climate==CLEAR){
    vec3 light=mix(vec3(.032,.148,.376),vec3(.53,.686,.856),exp(-h*9.6));
    return light+vec3(1.,.96,.84)*(.19*pow(g,9.)+.85*pow(g,220.)+2.6*pow(g,2000.));
  }
  vec3 zenith=mix(vec3(.001,.004,.017),vec3(.014,.095,.32),day());
  vec3 haze=mix(vec3(.019,.036,.076),vec3(.52,.72,.91),day());
  // Low sunlight warms the horizon first. Keep the upper sky cool and
  // carry a narrow band of pink into the shadow opposite the sun.
  vec3 amber=mix(vec3(.26,.175,.175),vec3(1.32,.39,.098),pow(g,4.));
  vec3 light=mix(zenith,haze,exp(-h*6.8));
  vec3 sunset=mix(vec3(.042,.079,.166),amber,exp(-h*9.));
  sunset+=vec3(.105,.029,.02)*h*18.*exp(-h*9.);
  light=mix(light,sunset,dusk());
  light+=directColor()*smoothstep(-.16,.1,sun.y)
    *(.23*pow(g,10.)+.82*pow(g,180.)+2.3*pow(g,2200.));
  return light;
}
vec3 seaBody(){
  if(climate==CLEAR) return vec3(.012,.049,.094);
  if(climate==OVERCAST) return vec3(.022,.046,.067);
  return mix(vec3(.001,.009,.022),vec3(.008,.041,.072),day());
}
// Both the finite wave mesh and the background approach the same distant
// water color. The edge of the grid is never the geometric horizon.
vec3 seaHaze(vec3 ray){
  vec3 horizon=sky(normalize(vec3(ray.x,.04,ray.z)));
  float veil=climate==OVERCAST?.39:climate==CLEAR?.225:.2;
  // Long bands of wind remain just visible on a tall screen, where
  // the final few degrees of sea can occupy dozens of pixels.
  vec2 bands=ray.xz*(93.-405.*ray.y)+vec2(.003,.014)*t;
  float surface=(grain(bands)-.5)*smoothstep(.002,.048,-ray.y);
  return mix(seaBody(),horizon,veil+.19*exp(55.*min(0.,ray.y)))*(1.+.26*surface);
}
`,sM=zg+`
varying vec3 direction;
const mat2 turn=mat2(1.64,1.23,-1.23,1.64);
float cumulus(vec2 p){
  float v=.48*smoothGrain(p);
  p=turn*p; v+=.26*smoothGrain(p);
  p=turn*p; v+=.14*smoothGrain(p);
  p=turn*p; v+=.075*grain(p);
  p=turn*p; v+=.045*grain(p);
  return v;
}
vec3 stormClouds(vec3 ray,vec3 light,float g){
  vec2 wind=vec2(.019,.005)*t;
  vec2 uv=ray.xz/(ray.y+.105);
  // Thin streaks above a ragged lower deck. Slightly different speeds
  // let the brighter layer show through shifting gaps in the clouds.
  vec2 high=uv*vec2(.67,2.6)+wind*1.4;
  float veil=.64*smoothGrain(high)+.36*grain(turn*high);
  vec3 silver=vec3(1.19,1.25,1.32)+vec3(.67,.58,.46)*g*g;
  light=mix(light,silver,smoothstep(.38,.84,veil)*.65*smoothstep(.0,.046,ray.y));
  vec2 p=uv*vec2(1.47,2.3)+wind+vec2(31.,14.);
  float density=cumulus(p);
  float opening=smoothstep(.005,.14,ray.y);
  float cover=smoothstep(.435,.785,density+.275*opening);
  vec2 q=p+.32*(sun.xz-ray.xz*sun.y);
  float shade=.65*smoothGrain(q)+.35*smoothGrain(turn*q);
  vec3 base=mix(vec3(.28,.343,.41),vec3(.061,.086,.122),
                smoothstep(.28,.76,.57*density+.43*shade));
  float rim=(1.-cover)*(.36+.6*g*g)+.24*max(0.,density-shade);
  return mix(light,base+silver*rim,cover*smoothstep(.002,.035,ray.y));
}
// Stereographic projection avoids a seam through the star field. The
// footprint keeps the smallest stars visible as the camera moves.
vec3 stars(vec3 ray){
  vec2 p=ray.xz*154./(1.+max(0.,ray.y));
  vec3 seed=fract(floor(p).xyx*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  vec3 r=fract((seed.xxy+seed.yzz)*seed.zyx);
  vec2 delta=fract(p)-(.24+.52*r.xy);
  float size=clamp(length(dFdx(p))*.62,.041,.135);
  float power=smoothstep(.974,1.,r.z);
  vec3 tint=mix(vec3(.48,.7,1.),vec3(1.,.78,.55),r.x);
  return tint*power*power*exp(-dot(delta,delta)/(size*size));
}
void main(){
  vec3 ray=normalize(direction);
  float g=clamp(dot(ray,sun),0.,1.);
  vec3 rgb=sky(ray);
  float horizonWidth=max(.0008,fwidth(ray.y));
  float lit=smoothstep(-.042,.025,sun.y);
  if(climate!=OVERCAST)
    rgb+=directColor()*14.*smoothstep(.999956,.999979,g)*lit*smoothstep(-.002,.002,ray.y);
  if(sun.y<-.065){
    rgb+=stars(ray)*(1.-smoothstep(-.22,-.065,sun.y))*smoothstep(.012,.19,ray.y);
  }
  if(ray.y>.001 && weather>.0 && climate==OVERCAST){
    rgb=stormClouds(ray,rgb,g);
  }else if(ray.y>.001 && weather>.0){
    vec2 uv=ray.xz/(ray.y+.095);
    vec2 wind=vec2(.008,.002)*t;
    vec2 high=uv*vec2(1.36,4.9)+wind*1.5;
    high+=.43*vec2(grain(high*1.8),grain(high*2.3+9.));
    float veil=smoothstep(.45,.9,.52*smoothGrain(high)+.31*grain(turn*high)+.17*grain(high*4.));
    vec3 tint=mix(vec3(.039,.068,.12),vec3(1.12,1.22,1.38),day());
    vec3 bounce=vec3(1.,.24,.05)*dusk()*(.23+.85*g);
    tint=mix(tint,vec3(.12,.068,.13),dusk())+bounce;
    rgb+=tint*.115*veil*smoothstep(.012,.19,ray.y);
    // A second, lower bank has an irregular silhouette and fades into
    // the marine haze. Project it radially so it wraps all bearings.
    vec2 bank=ray.xz*(13.+33.*ray.y)+wind*.6;
    float crest=.47*smoothGrain(bank)+.28*smoothGrain(turn*bank)
      +.16*grain(bank*5.)+.09*grain(turn*bank*7.);
    float depth=crest-5.3*ray.y;
    float distant=smoothstep(.195,.392,depth)*smoothstep(.001,.021,ray.y);
    vec3 base=mix(vec3(.007,.013,.034),vec3(.12,.2,.31),day());
    base=mix(base,vec3(.078,.069,.094),dusk());
    rgb=mix(rgb,mix(tint,base,smoothstep(.24,.56,depth)),distant*(climate==CLEAR?.28:.64));
    // Offset the density sample toward the sun to light the exposed edges.
    vec2 p=uv*1.92+wind+vec2(18.4,11.);
    p+=.28*vec2(grain(p*2.1),grain(p*1.9+43.));
    float density=cumulus(p);
    vec2 q=p+.23*(sun.xz-ray.xz*sun.y);
    float shade=.62*smoothGrain(q)+.38*smoothGrain(turn*q);
    float edge=clamp(.46+3.1*(density-shade)-1.75*(density-.57),0.,1.);
    vec3 cloud=mix(base,tint,edge*.91)+bounce*.08;
    cloud+=directColor()*lit*pow(g,17.)*(.06+.92*edge);
    if(climate==CLEAR) density-=.16;
    float cover=smoothstep(.454,.665,density)*smoothstep(.023,.145,ray.y);
    rgb=mix(rgb,cloud,cover*.96);
  }
  rgb=mix(seaHaze(ray),rgb,smoothstep(-horizonWidth,horizonWidth,ray.y));
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Bg=`
uniform float t, weather;
// Analytic gradients follow the displaced swell even on the coarser grid.
vec3 wave(vec2 p,vec2 k,float speed,float amplitude){
  float phase=dot(p,k)+t*speed;
  return amplitude*vec3(sin(phase),k*cos(phase));
}
vec3 oceanSwell(vec2 p){
  float range=length(p);
  vec3 w=wave(p,vec2(1.17,1.53),.86,.032)
        +wave(p,vec2(-1.86,.94),.96,.018)
        +wave(p,vec2(2.48,2.76),1.25,.015)
        +wave(p,vec2(-1.29,4.17),1.38,.011);
  w+=(wave(p,vec2(6.8,-3.28),-1.78,.006)
     +wave(p,vec2(4.14,8.3),1.97,.004))*(1.-smoothstep(6.,13.,range));
  w*=(.79+.21*weather)*(1.-smoothstep(9.,31.,range));
  return w;
}`,rM=Bg+`
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=position.xz;
  vec3 w=oceanSwell(p);
  slope=w.yz;
  point=vec3(p.x,w.x,p.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
}`,aM=[new Ht(-3.4,-4,3.4,2.5),new Ht(-20,-21,20,-4),new Ht(-13.8,-4,-4.89,1.67),new Ht(6.18,-4,17.64,3.46)],oM=zg+`
uniform vec3 eye;
uniform float underway;
uniform vec2 sprayOffset, ridgeOffset, rippleOffset;
#ifdef PHOTO_SEA
  uniform float vessel, variation;
  uniform bool highBackdrop;
  uniform vec2 drift;
  uniform int pierCount;
  uniform vec4 quays[4];
  // Perspective on two flat layers below the subject. Projecting the view
  // ray keeps both layers steady as the close-water mesh ripples underneath.
  vec3 flightBackdrop(vec3 sea, vec3 view) {
    vec2 ray=view.xz/max(view.y,.08);
    vec2 ocean=eye.xz-ray*eye.y;
    vec2 current=ocean*vec2(.68,.95)+vec2(0.,drift.x);
    float bank=smoothGrain(current);
    float streak=grain(current*vec2(7.,23.)+bank*2.);
    float daylight=day();
    vec3 distant=mix(vec3(.003,.014,.028),vec3(.042,.112,.155),daylight);
    distant*=.78+.29*bank+.15*streak;
    // Keep a hint of glitter, without the large foreground wave facets.
    vec3 below=mix(distant,min(sea,vec3(.72)),.21);
    vec3 haze=mix(vec3(.013,.029,.056),vec3(.32,.52,.72),daylight);
    haze=mix(haze,vec3(.49,.25,.17),.47*dusk());
    below=mix(below,haze,.065+.17*(1.-view.y));

    // Broken strands of cloud pass closer and a little faster than the sea.
    vec2 uv=(eye.xz-ray*(eye.y-1.25))*vec2(.45,.73)+vec2(0.,drift.y);
    float base=smoothGrain(uv);
    vec2 curl=vec2(smoothGrain(uv*2.),smoothGrain(uv*2.+37.))-.5;
    float thread=smoothGrain(uv*vec2(3.,5.)+curl*1.5);
    float tuft=grain(uv*vec2(13.,21.)+curl*3.);
    float density=.55*base+.28*thread+.12*tuft+.05*grain(uv*55.);
    float veil=smoothstep(.58,.88,density);
    vec3 wisp=mix(vec3(.045,.07,.11),vec3(.48,.59,.68),daylight);
    wisp+=directColor()*(.11+.23*thread)*daylight;
    return mix(below,wisp,veil*.38);
  }
  // The nearest point on each slab follows the corners without extending
  // a line of foam into open water. A second close wall darkens recesses.
  void wall(vec2 p, vec4 rect, inout vec2 nearest, inout float shade){
    vec2 delta=p-clamp(p,rect.xy,rect.zw);
    float d2=dot(delta,delta);
    if(d2<dot(nearest,nearest))nearest=delta;
    shade*=1.-.48*(1.-smoothstep(.0,.28,d2));
  }
#endif
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=point.xz;
  vec3 view=normalize(eye-point);
  float dist=length(eye-point);
  vec2 flow=p+vec2(.055,.32)*t;
  #ifdef PHOTO_SEA
    // Offset the fine texture, never the displacement shared by contact shadows.
    flow+=variation*vec2(4.81,-3.65);
  #endif
  vec2 swell=vec2(smoothGrain(flow*vec2(1.7,3.6)),smoothGrain(flow*2.8+7.));
  vec2 ripple=flow+.11*swell;
  mat2 rotate=mat2(.86,.51,-.51,.86);
  float chop=.013*(swell.x-.5)+.005*(smoothGrain(rotate*ripple*vec2(6.,11.))-.5)
    +.0024*(smoothGrain((p+vec2(-.1,.21)*t)*vec2(18.,28.))-.5)
    +.0009*(grain(rotate*ripple*vec2(47.,84.))-.5);
  if(climate!=0){
    vec2 gust=rotate*(p+vec2(.14,.37)*t)+.055*swell;
    chop+=(grain(gust*vec2(7.,41.))-.5)*(.5+swell.y)*(climate==OVERCAST?.0021:.0013);
  }
  vec3 surface=vec3(p.x,chop,p.y);
  vec3 fine=cross(dFdx(surface),dFdy(surface));
  fine/=max(abs(fine.y),.000000001);
  vec2 grad=slope-clamp(fine.xz,-.32,.32)*(1.-.87*smoothstep(8.,64.,dist));
  // Once individual ripples become subpixel, keep bands of wind-driven
  // roughness across the swell instead of reflecting a flat sheet of sky.
  float offshore=smoothstep(9.,37.,dist);
  vec2 streak=p*(130./(length(p)+15.))+vec2(.06,.19)*t;
  vec2 facets=vec2(grain(streak),grain(streak*2.3+23.))-.5;
  grad+=offshore*facets*vec2(.21,.29)*(.74+.26*weather);
  // Irregular wave trains break up the reflection of the sky. Keep the
  // fine texture stable by translating in the repeating noise tile.
  vec2 wind=rotate*p;
  #ifdef PHOTO_SEA
    wind+=variation*vec2(-2.81,1.74);
  #endif
  float gusts=grain((wind+vec2(.018,.086)*t)*vec2(.93,3.7)+swell*.47);
  vec2 field=wind+vec2(.22,.13)*swell+.026*facets;
  float ridges=grain(field*vec2(13.,54.)+ridgeOffset)-.5;
  float whiskers=grain(field*vec2(35.,105.)+rippleOffset+swell)-.5;
  float windStrength=(.44+.73*gusts)*(.85+.36*weather);
  grad+=windStrength*(vec2(.12,.27)*ridges+vec2(-.14,.17)*whiskers);
  vec3 n=normalize(vec3(-grad.x,1.,-grad.y));
  vec3 reflected=reflect(-view,n);
  float nv=clamp(dot(n,view),0.,1.);
  // The visible area of each pixel grows rapidly toward the horizon.
  // Blend the mirror reflection with the average of many rough facets there.
  float haze = smoothstep(7.,32.,dist);
  float roughEye=mix(nv,clamp(view.y+.16,0.,1.),haze*.78);
  float fresnel=.024+(.74-.43*offshore)*pow(1.-roughEye,5.);
  vec3 deep=seaBody();
  float height=smoothstep(-.051,.068,point.y+chop);
  vec3 scatter=vec3(.004,.084,.084)*height*height*(.18+.82*day())*(1.-.65*dusk());
  if(climate==CLEAR){
    scatter=vec3(.005,.043,.056)*height*height;
  }else if(climate==OVERCAST){
    scatter=vec3(.022,.061,.072)*height*height;
  }
  vec3 water=mix(deep*(.65+.58*swell.y)+scatter,sky(reflected),fresnel);
  #ifdef PHOTO_SEA
    // Aerial views see less of the horizon. Keep the diffuse skylight and
    // small facet reflections visible even outside the direct sun path.
    vec3 body=mix(vec3(.012,.052,.089),vec3(.025,.099,.129),.21+.46*height+.25*swell.y);
    body*=vec3(1.-.12*variation,1.+.19*variation,1.-.084*variation);
    vec3 ambient=mix(vec3(.35,.56,.79),vec3(.58,.63,.68),weather);
    float face=dot(n,normalize(vec3(sun.x,.26,sun.z)));
    float flecks=smoothstep(.22,.59,1.-nv+.23*(ridges+whiskers));
    vec3 diffuse=body*(.66+.38*face+.21*gusts+.37*ridges+.25*whiskers);
    diffuse+=ambient*(.026+.054*flecks+.13*pow(flecks,6.));
    water=mix(water,diffuse+sky(reflected)*fresnel,.85*day());
  #endif
  // A narrow broken glitter path sits inside a softer cone of glare.
  float g=clamp(dot(reflected,sun),0.,1.);
  float glint=4.6*pow(g,1300.)+24.*pow(g,10500.);
  if(climate==OVERCAST) glint=.26*pow(g,32.);
  glint*=mix(.18,1.3,smoothstep(.25,.76,swell.x+facets.y*offshore));
  water+=directColor()*smoothstep(-.024,.063,sun.y)*glint*(.23+fresnel);
  float aft=2.52-p.y;
  float x=abs(p.x);
  vec2 washUV=p+vec2(0.,t*.76);
  float rolling=grain(washUV*vec2(5.,3.));
  float bubbles=.52*rolling+.31*grain(washUV*vec2(17.,13.))+.17*grain(flow*63.);
  float width=min(.51,max(0.,aft*.4))+max(0.,aft-2.8)*.26;
  // Fracture the wash into short crests and leave gaps behind the bow.
  float spray=grain(rotate*p*vec2(56.,85.)+sprayOffset+.68*facets);
  float edge=x-width+.21*(rolling-.5)+.071*(spray-.5)+.064*ridges;
  float bow=(1.-smoothstep(.012,.19+.019*max(aft,0.),abs(edge)))*smoothstep(-.08,.48,aft);
  float wash=(1.-smoothstep(.14,.45+.075*max(0.,aft),x))*smoothstep(4.2,5.,aft);
  float trailing=.5*(1.-smoothstep(.01,.25,abs(edge+.43)))*smoothstep(3.,6.,aft);
  float froth=(bow+.89*wash+trailing)*(1.-smoothstep(5.,23.,aft))*underway;
  if(underway>.5){
    // Break the outer lip of the bow wave into short crests. Two streams
    // of churn behind the stern spread and merge into the existing wake.
    float lip=edge-.108-.14*(bubbles-.5);
    float crest=1.-smoothstep(.016,.13,abs(lip));
    crest*=smoothstep(.02,.42,aft)*(1.-smoothstep(1.3,3.6,aft));
    float behind=max(0.,aft-4.65);
    float stream=abs(x-.195-.033*behind+.23*(rolling-.5));
    float churn=1.-smoothstep(.014,.19+.047*behind,stream);
    churn*=smoothstep(0.,.46,behind)*(1.-smoothstep(1.,8.,behind));
    froth*=1.-.24*wash*(1.-rolling);
    froth+=.64*crest*(.4+height)+.53*churn;
  }
  float foam=smoothstep(.65,1.14,.7*froth+bubbles)*min(1.,froth*2.);
  foam+=smoothstep(.64,.86,bubbles)*smoothstep(.027,.06,point.y)*.7;
  float lace=.38*rolling+.33*bubbles+.29*spray;
  float churnLight=smoothstep(.23,.65,lace+.18*ridges+.15*whiskers);
  foam*=.26+.81*churnLight;
  #ifdef PHOTO_SEA
    foam+=smoothstep(.51,.78,.43*ridges+.32*whiskers+.51*spray)
         *smoothstep(.37,.74,height)*(.34+.45*weather);
  #endif
  float keel=length(vec2(x,max(0.,abs(p.y)-1.65)));
  // Let the rippled surface break up the dark reflection near a vessel.
  // Integrate the hull and deckhouse as two broad forms in water coordinates.
  // Skip this work offshore and on the empty sea in the coastal shot.
  #ifdef PHOTO_SEA
    bool hullVisible=vessel>.5;
  #else
    bool hullVisible=underway>.5;
  #endif
  if (hullVisible && keel<6.) {
    vec2 ray=reflected.xz/max(.097,reflected.y);
    vec2 hullPoint=p+ray*.18;
    vec2 deckPoint=p+ray*.62;
    float body=length(vec2(hullPoint.x,max(0.,abs(hullPoint.y)-1.88)));
    float cabin=length(vec2(deckPoint.x,max(0.,abs(deckPoint.y-.19)-.79)));
    float chips=.045+.17*(1.-nv)+.21*abs(rolling-.5);
    float shade=1.-smoothstep(.44-chips,.55+chips,body);
    shade=max(shade,.73*(1.-smoothstep(.27-chips,.37+chips,cabin)));
    float flicker=smoothstep(.065,.52,abs(reflected.y))*.32+.55;
    vec3 steel=mix(vec3(.006,.011,.021),vec3(.043,.067,.083),day());
    water=mix(water,steel*(.64+.82*rolling),shade*flicker*(1.-smoothstep(2.,5.,keel)));
    water*=.3+.7*smoothstep(.38,1.12,keel);
  }
  #ifdef PHOTO_SEA
    if(pierCount>0 && abs(p.x)<22. && p.y<5.5 && p.y> -23.) {
      vec2 nearest=vec2(3.);
      float shade=1.;
      wall(p,quays[0],nearest,shade);
      wall(p,quays[1],nearest,shade);
      if(pierCount==4){
        wall(p,quays[2],nearest,shade);
        wall(p,quays[3],nearest,shade);
      }
      float gap=length(nearest);
      if(gap<1.65){
        // Project the reflected ray onto the coping. Let wavelets break
        // up the vertical bands of wet stone and rust below the apron.
        vec2 outward=nearest/max(.0001,gap);
        float toward=-dot(reflected.xz,outward);
        float run=max(.0,toward)*.26/max(.18,reflected.y);
        float broken=.48*rolling+.32*spray+.20*swell.y;
        float reach=.09+run*(.45+broken);
        float reflection=(1.-smoothstep(.0,reach,gap))*smoothstep(-.22,.4,toward);
        vec3 wet=mix(vec3(.025,.041,.046),vec3(.28,.23,.155),broken*broken);
        wet*=mix(.12,1.,day());
        water=mix(water,wet,(.42+.36*broken)*reflection);
        water*=shade*(.71+.29*smoothstep(.015,.17,gap));
        // Broken bands of wash on crests, with sparse bubbles in the troughs.
        float lip=.024+.096*height+.044*(broken-.5);
        float washLine=1.-smoothstep(.012,.072,abs(gap-lip));
        float scum=1.-smoothstep(.018,.205,gap);
        float cluster=smoothstep(.32,.69,.65*bubbles+.35*spray+.1*(height-.5));
        foam+=cluster*(.69*washLine+.31*scum);
      }
    }
  #endif
  water+=vec3(.018,.067,.071)*froth*(.2+.8*day());
  vec3 white=mix(vec3(.062,.12,.172),vec3(.72,.84,.95),day())+vec3(.31,.085,.014)*dusk();
  white*=.75+.25*smoothstep(.02,.6,sun.y);
  water=mix(water,white*(.39+.61*lace),min(foam,1.)*(.35+.65*churnLight));
  // The closest far clip in the gallery is just over 100 local units.
  // Dissolve the last ripple before that plane, even on a tall phone.
  float farSea=smoothstep(16.,92.,dist);
  float textureBand=grain(p*vec2(.86,3.54)+swell)-.5;
  vec3 distant=seaHaze(-view)*(1.+.18*(1.-farSea)*textureBand);
  water=mix(water,distant,farSea);
  #ifdef PHOTO_SEA
    if(highBackdrop) water=flightBackdrop(water,view);
  #endif
  gl_FragColor=vec4(water,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function ff(n,{aerial:e=!1,shadow:t}={}){let i={noiseMap:{value:iM()},t:{value:0},weather:{value:1},underway:{value:1},sprayOffset:{value:new Re},ridgeOffset:{value:new Re},rippleOffset:{value:new Re},climate:{value:0},sun:{value:new V},eye:{value:new V}};e&&Object.assign(i,{highBackdrop:{value:!1},drift:{value:new Re},quays:{value:aM},pierCount:{value:0},vessel:{value:0},variation:{value:0}});let s=new qi(2,2,192,192).rotateX(-Math.PI/2),r=s.attributes.position,a=d=>d*(10+350*d**8);for(let d=0;d<r.count;d++)r.setXYZ(d,a(r.getX(d)),0,a(r.getZ(d)));let o=new dt(s,new Ut({uniforms:i,defines:e?{PHOTO_SEA:1}:{},vertexShader:rM,fragmentShader:oM}));t&&(t.material.onBeforeCompile=d=>{d.uniforms.t=i.t,d.uniforms.weather=i.weather,d.vertexShader=Bg+`
`+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=oceanSwell(position.xz).x;`)});let l=new at;l.setAttribute("position",new Ge([-1,-1,0,3,-1,0,-1,3,0],3)),l.setIndex([0,1,2]);let c=new dt(l,new Ut({uniforms:i,depthWrite:!1,fragmentShader:sM,vertexShader:`varying vec3 direction;
      void main(){
        vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        vec2 slope=(position.xy+projectionMatrix[2].xy)/scale;
        direction=vec3(slope,-1.)*mat3(modelViewMatrix);
        gl_Position=vec4(position.xy,.999998,1.);
      }`}));c.name="Marine sky",c.frustumCulled=!1,c.renderOrder=1,c.visible=o.visible=!1,n.add(o,c);let f=new Ln;return function(h,p,m,x,g,u){if(c.visible=o.visible=!!h,!h)return;let v=h.model;o.position.copy(h.p),o.quaternion.copy(v.quaternion),o.scale.copy(v.scale),c.position.copy(p.position),c.quaternion.copy(v.quaternion),f.copy(v.quaternion).invert(),i.eye.value.copy(p.position).sub(h.p).applyQuaternion(f).divideScalar(v.scale.x),i.sun.value.copy(m).applyQuaternion(f),i.t.value=x/(e?3.8:92);let y=i.t.value;if(i.sprayOffset.value.set(-.51*.76*56*y%256,.86*.76*85*y%256),i.ridgeOffset.value.set(.018*13*y%256,.086*54*y%256),i.rippleOffset.value.set(.018*35*y%256,.086*105*y%256),i.weather.value=Number(g||0),i.climate.value=u==="clear"?1:u==="overcast"?2:0,i.underway.value=h.moving?1:0,e){let b=!h.shore&&(h.hull??h.moving);i.highBackdrop.value=!!h.highBackdrop,h.highBackdrop&&i.drift.value.set(x*.32%256,x*.56%256),i.pierCount.value=h.shore==="yard"?4:h.shore?2:0,i.vessel.value=b?1:0,i.variation.value=b&&Number.isFinite(h.variant)?Ot.clamp(h.variant,0,1)-.5:0,b||(i.underway.value=0)}}}var Ya={onyx:{name:"Onyx",label:"01   /   DESTROYER",size:1},ember:{name:"Ember",label:"02   /   FRIGATE",size:.85},sable:{name:"Sable",label:"03   /   WORKBOAT",size:.73}};function lM(n){let e=new Map;function t(c){let f=Hp(c);return e.set(f,f.scale.clone().divideScalar(f.scale.x)),n.add(f),f}let i=t("onyx"),s=t("ember"),r={onyx:i,ember:s},a={p:new V,model:new yt,moving:!0},o=(c,f,d,h,p,m)=>{c.scale.copy(e.get(c)).multiplyScalar(p),c.rotation.set(.018*Math.cos(m*1.5),h,.009*Math.sin(m*1.27),"YXZ"),c.position.set(f,.019*p*Math.sin(m*1.81),d)};function l(c){return a.p.set(c.position.x,0,c.position.z),a.model.rotation.y=c.rotation.y+Math.PI/2,a.model.scale.setScalar(1.56*c.scale.x),a}return{pass(c){return s.visible=i.visible=!0,r.sable&&(r.sable.visible=!1),o(i,-1.8+.21*c,-13.9+.062*c,-.33,1.04,c),o(s,8.52+.16*c,-21.2+.05*c,-.29,.79,c+2),l(i)},portrait(c,f){r[c]||(r[c]=t(c));let d=r[c];for(let h of Object.values(r))h.visible=h===d;return o(d,0,0,0,Ya[c].size,f),l(d)}}}function cM(n,e){let t=new Set;n.traverse(i=>{if(i.geometry&&t.add(i.geometry),i.shadow&&t.add(i.shadow),i.material)for(let s of[i.material].flat())s.map&&t.add(s.map),s.uniforms?.noiseMap&&t.add(s.uniforms.noiseMap.value),t.add(s)});for(let i of t)i.dispose();e.dispose(),e.forceContextLoss()}function dM(n){let e=n.getObjectByName("Cabin lights"),{position:t,color:i}=e.geometry.attributes,s=[];for(let c=0;c<t.count;c++){let f=new V().fromBufferAttribute(t,c),d=s.find(h=>h.origin.distanceToSquared(f)<.023);d||(d={origin:f,center:new V,tint:new Ze().fromBufferAttribute(i,c),count:0},s.push(d)),d.count++,d.center.add(f)}let r=new at,a=[],o=[];for(let{center:c,count:f,tint:d}of s)c.divideScalar(f),c.z+=.02*Math.sign(c.z),a.push(...c.toArray()),o.push(...d.toArray());r.setAttribute("position",new Ge(a,3)),r.setAttribute("tint",new Ge(o,3));let l=new Lr(r,new Ut({depthWrite:!1,transparent:!0,blending:Mi,uniforms:{strength:{value:0},height:{value:720}},vertexShader:`
      uniform float height;
      attribute vec3 tint;
      varying vec3 rgb;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_Position.z-=.00004*gl_Position.w;
        gl_PointSize=clamp(height*.184*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/max(.2,-p.z),4.,128.);
        rgb=sqrt(tint);
      }`,fragmentShader:`
      uniform float strength;
      varying vec3 rgb;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float r=dot(d,d);
        float halo=.35*exp(-19.*r)+.65*exp(-115.*r)+.9*exp(-670.*r);
        gl_FragColor=vec4(rgb,strength*halo);
      }`}));return l.renderOrder=2,n.add(l),l}var fM=[{name:"sunset",sun:[.04,.065,-1],color:16758135,key:4.2,bounce:1.1,fill:1.44,exposure:1.08,lamps:.28},{name:"day",sun:[.65,.91,.31],color:16774118,key:2.35,bounce:.7,fill:1.7,exposure:.93,lamps:0,climate:"clear"},{name:"night",sun:[-.42,-.27,-1],moon:[.7,.65,-1],color:10204671,key:1.1,bounce:.21,fill:.35,exposure:1,lamps:.97},{name:"overcast",sun:[-.24,.54,.72],color:14805503,key:.84,bounce:.68,fill:2.2,exposure:.92,lamps:.08,climate:"overcast"},{name:"sunrise",sun:[-.34,.135,1],color:16763806,key:3.25,bounce:.54,fill:1.53,sky:11982079,exposure:1,lamps:.16}];function hM(n){let e=fM[n],t=new V(...e.sun).normalize(),i=e.moon?new V(...e.moon).normalize():t;return{...e,sun:t,keyDirection:i}}function Hg(n,e){let t=document.createElement("section"),i=document.activeElement;t.className="wf-harbor",t.tabIndex=-1,t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Fleet gallery"),t.innerHTML=`
    <canvas aria-label="Drag to rotate the scene. Scroll or use plus and minus to zoom." tabindex="0"></canvas>
    <header><div>OPFOR &nbsp; / &nbsp; FLEET GALLERY</div><button data-still aria-label="Save gallery still" title="Download the current frame without controls">Save still \u2193</button><button data-close>Back to watch &nbsp; \xD7</button></header>
    <div class="harbor-card"><small></small><h2></h2></div>
    <footer>
      <div role="group" aria-label="Ships"><button data-ship="onyx">Onyx</button><button data-ship="ember">Ember</button><button data-ship="sable">Sable</button></div>
      <div role="group" aria-label="Lighting"><button data-light="4">Sunrise</button><button data-light="1">Day</button><button data-light="0">Sunset</button><button data-light="3">Overcast</button><button data-light="2">Night</button></div>
      <div role="group" aria-label="Camera"><button data-zoom="-1" aria-label="Zoom out">\u2212</button><button data-orbit>Orbit</button><button data-zoom="1" aria-label="Zoom in">+</button></div>
      <p role="status">Drag or use arrow keys to look around. Scroll to zoom.</p>
    </footer>`;let s=k=>t.querySelector(k),r=s("canvas"),a=new cs({canvas:r,antialias:!0});a.toneMapping=Yi;let o=new _i,l=new $t(39,1,.015,160),c=ff(o),f=lM(o),d=new Map,h=new ol(16757622,0,2.42,1.55);o.add(h);let p=new On,m=new $i(12901375,9141364,1.45),x=new On(13164543,1.3);x.position.set(-1,1,2),o.add(x,p,m),a.shadowMap.enabled=!0,a.shadowMap.type=Ua,p.castShadow=!0,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.4,far:25}),p.shadow.camera.updateProjectionMatrix(),p.shadow.normalBias=.009,p.shadow.bias=-18e-5;let g=window.matchMedia("(prefers-reduced-motion: reduce)").matches,u=!g,v=.31,y=.18,b=1,S="onyx",M,E=0,R;function _(k){R=hM(k),p.position.copy(R.keyDirection).multiplyScalar(14),p.color.set(R.color),p.intensity=R.key,x.intensity=R.bounce,m.color.set(R.sky??12901375),m.intensity=R.fill,a.toneMappingExposure=R.exposure;for(let B of t.querySelectorAll("[data-light]"))B.setAttribute("aria-pressed",Number(B.dataset.light)===k)}function A(k){S=k,s("h2").textContent=Ya[k].name,s("small").textContent=Ya[k].label;for(let B of t.querySelectorAll("[data-ship]"))B.setAttribute("aria-pressed",B.dataset.ship===k)}function P(k){u=k,s("[data-orbit]").setAttribute("aria-pressed",u)}function T(k){b=xt(b*Math.exp(k),.66,4)}for(let k of t.querySelectorAll("[data-light]"))k.onclick=()=>_(Number(k.dataset.light));for(let k of t.querySelectorAll("[data-ship]"))k.onclick=()=>A(k.dataset.ship);for(let k of t.querySelectorAll("[data-zoom]"))k.onclick=()=>T(.18*Number(k.dataset.zoom));s("[data-orbit]").onclick=()=>P(!u),s("[data-close]").onclick=e;let I=s("[data-still]");I.onclick=()=>{if(I.disabled)return;I.disabled=!0;let k=R.name,B=Ya[S].name,Q=new Date().toISOString().replace(/[^0-9]/g,"");H(),r.toBlob(W=>{if(!t.isConnected)return;if(I.disabled=!1,!W){s("p").textContent="Could not save this still.";return}let ae=document.createElement("a");ae.download="Coral-Horizon-"+B+"-"+k+"-"+Q+".png";let ie=URL.createObjectURL(W);ae.href=ie,ae.click(),setTimeout(()=>URL.revokeObjectURL(ie),3e4),s("p").textContent=B+" \xB7 "+k+" \xB7 PNG download started"},"image/png")};function N(k,B){P(!1),v-=k,y=xt(y+B,.02,1.39)}let D=null;r.onpointerdown=k=>{D={x:k.clientX,y:k.clientY,id:k.pointerId},r.setPointerCapture(k.pointerId)},r.onpointermove=k=>{D?.id===k.pointerId&&(N((k.clientX-D.x)*.008,(k.clientY-D.y)*.006),D.x=k.clientX,D.y=k.clientY)},r.onlostpointercapture=()=>{D=null},r.onwheel=k=>{k.preventDefault(),T(xt(-k.deltaY*.002,-.25,.25))},t.onkeydown=k=>{if(k.key==="Escape"){k.preventDefault(),e();return}if(k.key==="Tab"){let Q=[r,...t.querySelectorAll("button")];k.shiftKey&&document.activeElement===r?(k.preventDefault(),Q.at(-1).focus()):!k.shiftKey&&document.activeElement===Q.at(-1)&&(k.preventDefault(),r.focus());return}let B={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]};if(Object.hasOwn(B,k.key))N(...B[k.key]);else if(k.key==="+"||k.key==="=")T(.12);else if(k.key==="-")T(-.12);else return;k.preventDefault()};function H(){let k=t.clientWidth||1280,B=t.clientHeight||720,Q=Math.min(devicePixelRatio||1,Math.sqrt(245e4/(k*B))),W=Math.round(k*Q),ae=Math.round(B*Q);(r.width!==W||r.height!==ae)&&a.setSize(W,ae,!1);let ie=Ya[S].size,re=f.portrait(S,E),De=o.getObjectByName(Ya[S].name);l.aspect=W/ae;let Ue=ie*Math.max(7.55,14.8/l.aspect),K=Ue*Math.cos(y);l.zoom=b;let fe=(S==="sable"?1.03:.73)*De.scale.y;l.position.set(K*Math.sin(v),fe+Ue*Math.sin(y),K*Math.cos(v)),l.lookAt(0,fe,0),l.updateProjectionMatrix(),l.updateMatrixWorld(),c(re,l,R.sun,12340+E*84,!0,R.climate),d.has(S)||d.set(S,dM(De));let X=d.get(S),j=R.lamps;X.visible=j>0,X.material.uniforms.strength.value=j,X.material.uniforms.height.value=ae,h.position.set(S==="sable"?-3.5:-1.8,S==="sable"?1.76:1.19,.4).multiply(De.scale),h.intensity=j*ie*ie*.49,h.distance=2.45*ie,a.render(o,l)}return A(S),_(0),P(u),n.append(t),r.focus({preventScroll:!0}),{update(k){let B=M==null||document.hidden?0:xt((k-M)/1e3,0,.12);M=k,u&&(v+=B*.096),(u||!g)&&(E+=B),H()},dispose(){cM(o,a),t.remove(),i?.focus?.({preventScroll:!0})}}}var pM=0,uM=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),Za=()=>globalThis.crypto?.randomUUID?.()??uM+"-"+ ++pM;var Wg=new Map([["Onyx destroyer","Archived ship"],["Ember frigate","Archived ship"],["Kestrel fighter","Archived jet"],["Morrow fighter","Archived jet"]]),mM=new Set(["Survey vessel","Support vessel","Floating transfer vessel","Container ship","Twin-engine jet","Rescue vessel","Research vessel","Ship with enclosed deck","Ship carrying boats","Jet aircraft",...Wg.keys()]),Gp=new Set(["Shipyard","Solar farm","Coastal wind farm"]),Vg=85,qg=n=>n.replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function Gg(n){let e=new Map;for(let t of n){let i=Wg.get(t)||t;e.set(i,(e.get(i)||0)+1)}return[...e].map(([t,i])=>`<span>${qg(t)}${i>1?" ("+i+" types)":""}</span>`).join("")}var gM=`<style>
.wf-album{margin:12px 0;color:#d4dfe6;border-block:1px solid #43535e;font:12px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wf-album summary{cursor:pointer;padding:11px 0;color:#eef3f6;font-weight:550}
.wf-album summary:focus-visible{outline:2px solid #b3cbd8;outline-offset:2px}
.wf-album summary:hover{text-decoration:underline}
.wf-album .points{float:right;margin-left:8px;color:#c0ced7}
.wf-album ol{margin:0;padding:0;list-style:none}
.wf-album li{border-top:1px solid #2c3e49;padding:9px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}
.wf-album li>span{font-weight:550}
.wf-album li div,.wf-album .guide{grid-column:1/-1;color:#afc0ca}
.wf-album li div>span{display:block}
.wf-album .guide{border-top:1px solid #2c3e49;padding:9px 0;font-size:11px}
</style>`;function Wp(n,e){let t=!!n.coastStops?.length,i=new Set,s=new Set,r=new Map,a=null;for(let u of gi(n,e)){let{alias:v,answer:y,correct:b,expected:S,mode:M,quality:E}=u;if(!b||y!==S||!v.trim())continue;let R=y==="Boat repair yard"?"Shipyard":y;if(t&&Gp.has(R))s.add(R);else if(mM.has(y))i.add(y),r.has(v)||r.set(v,new Set),(M==="EO"||M==="SAR"||M==="RADAR")&&r.get(v).add(M==="RADAR"?"SAR":M);else continue;E!=null&&(a=Math.max(a??0,Math.round(E*100)))}let o=0,l="";for(let[u,v]of r)v.size<=o||(o=v.size,l=qg(u)+" \xB7 "+(o===2?"EO + SAR":v.has("EO")?"EO recorded, SAR pending":"SAR recorded, EO pending"));let c=i.size>=5,f=o===2,d=a>=Vg,h=s.size===Gp.size,p=Number(c)+Number(f)+Number(d)+Number(h),m=10*(i.size+s.size)+5*r.size+(f?10:0)+(d?10:0),x=t?"Each distinct type or shore site counts for 10 points.":"Each distinct type counts for 10 points.",g=(u,v,y)=>`<li>
    <span>${u}</span><span>${v}</span><div>${y}</div></li>`;return`<details class="wf-album">
    <summary><span class="points">${m} pts</span>Photo album \xB7 ${p}/${t?4:3} goals</summary>
    ${gM}
    <ol>
      ${g("Vessel and aircraft types",Math.min(5,i.size)+"/5",Gg(i)||"No confirmed matches.")}
      ${t?g("Shore sites",s.size+"/"+Gp.size,Gg(s)||"No confirmed sites."):""}
      ${g("One contact, two filters",o+"/2",l||"Match the same contact in EO and SAR.")}
      ${g("Best photo quality",a==null?"\u2014":a+"%","Only confirmed matches count toward the "+Vg+"% threshold.")}
    </ol>
    <div class="guide">${x} Each vessel or aircraft contact adds 5. The filter and quality goals add 10 each.</div>
  </details>`}var Xg=new Map,xM=[{name:"Flyby",art:"loss",setting:"offshore",cost:3},{name:"Washout",art:"glare",setting:"glare",cost:2},{name:"Signal breakup",art:"breakup",setting:"breakup",cost:1},{name:"Flyby",art:"loss",setting:"coast",cost:6}],vM=["open","assign","photo","match","watch"],jg=6;function yM(n,e){let t=jg*540,i=t,s=0;for(let r of n){if(r.start>e)break;i=Math.min(t,i+r.start-s)-r.cost*540,s=r.start}return Math.min(t,i+e-s)/540}function $g(n,e){let t=n|0;for(let i of e)t=Math.imul(t^i.charCodeAt(0),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function bM(n){return[...n.assets,...n.satellites||[]].filter(Fi)}function Yg(n,e){let{asset:t,kind:i,at:s}=e,r=n.sources.get(t);if(!r||!vM.includes(i)||!(Number.isFinite(s)&&s>=0&&s<n.duration))return;let{history:a,moves:o}=n,l=a.at(-1);if(l&&(l.at>s||l.at===s&&l.kind===i&&l.asset===t)||a.some(T=>T.asset===t&&T.kind===i&&s-T.at<12)||(a.push(e),o.some(T=>T.end+15>s&&(T.asset===t||T.t+5>s))))return;let c=yM(o,s),f=r.kind!=="satellite",d=a.filter(T=>s-T.at<2400),h=d.filter(T=>T.asset===t),p=h.filter(T=>T.kind==="match").length,m=h.filter(T=>T.kind==="photo").length,x=a.findLast(T=>T.asset===t&&T.kind==="assign"),g=$g(n.seed,"pass/"+t+"/"+(x?.at??0))<.2,u=new Set(d.map(T=>T.asset)).size,v=o.at(-1),y=a.length+"/"+s+"/"+i+"/"+t,b=T=>$g(n.seed,y+"/"+T),S={assign:.9,open:.32,watch:.86,photo:1.05,match:1.28}[i]+Math.min(.9,h.length*.12)+Math.min(.6,p*.3),M=1.29+.25*b("hold")+Math.max(0,3-c)*.13,E;for(let T of xM){if(T.cost>c)continue;let I=T.art==="loss";if(I&&(!f||n.sources.size<2))continue;let N=T.cost===jg;if(I&&!N&&(!g||i!=="watch"||h.filter(B=>B.kind==="watch").length<2)||I&&o.some(B=>B.art==="loss"&&s-B.t<2400)||N&&p<3)continue;let D=N?1.25:I?.16+.15*m:T.art==="glare"?f?.05:.39:Math.min(.46,.09*u),H=T.art===v?.art?.53:0,k=S+D+.73*b(T.name)-H-.08*T.cost;k>M&&(M=k,E=T)}if(!E)return;let R=Math.round(34+b("delay")*78),_=s+R;if(_>=n.duration)return;let A=E.art==="loss"?n.duration:Math.round(41+E.cost*14+b("end")*67),P={...E,asset:t,start:s,t:_,end:Math.min(n.duration,_+A)};return o.push(P),P}function Zg(n){if(!n.meta?.fictional)return n;let e="watchfloor.red.v1."+JSON.stringify([n.id,n.epoch,n.seed]),t=Xg.get(e);if(!t){t={seed:n.seed,duration:n.duration||86400,key:e,sources:new Map(bM(n).map(a=>[a.id,a])),moves:[],history:[]};let r;try{r=JSON.parse(globalThis.localStorage?.getItem(e))}catch{}if(Array.isArray(r))for(let a of r)a&&Yg(t,a);Xg.set(e,t)}let i=t.history.at(-1)?.at,s=i>(n.meta.playback_high_water??0)?{...n.meta,playback_high_water:i}:n.meta;return{...n,meta:s,redGame:t,redMoves:t.moves}}function Jg(n,e,t,i){let s=n.redGame;if(!s)return;let r=s.history.length,a=Yg(s,{asset:e,kind:t,at:i});if(r!==s.history.length)try{globalThis.localStorage?.setItem(s.key,JSON.stringify(s.history))}catch{}return a}var wM=new Set(["PIR-01","PIR-06","PIR-14"]),_M=["ship","transport","logistics"],MM={"PIR-01":{title:"The northern group",accepts:n=>n.id.startsWith("R-SURF-")&&$r(Ii(n)),question:"Photograph a Red ship leaving with the northern group. Include the full hull and its wake.",quality:.35},"PIR-02":{question:"Photograph a ship carrying or transferring material. What equipment is on deck?"},"PIR-03":{question:"A ferry report mentions a second vessel to the east. Photograph the service vessel with its deck equipment in view."},"PIR-04":{question:"Take a clear color photograph of a ship through a break in the central cloud cover.",subjects:["ship"],filters:["EO"],quality:.7},"PIR-05":{title:"Traffic across two shifts",question:"Photograph cargo traffic on both shifts. A satellite photo of air traffic also counts. Take one color frame before 06:00 UTC and another between 06:00 and 10:00 UTC.",accepts:n=>n.kind==="transport"||pn(n),filters:["EO"],quality:.35,split:6},"PIR-06":{title:"The southern anchorage",accepts:n=>n.id.startsWith("R-SOUTH-")&&$r(Ii(n)),question:"Photograph a Red ship at the southern anchorage. Leave enough space around the hull to show the surrounding water."},"PIR-07":{question:"Photograph the cargo traffic at the central station. What kind of handling equipment can you see?",subjects:["transport","logistics"],quality:.4},"PIR-08":{title:"Relief at sea",question:"A relief crew has arrived. Photograph a ship at the scene with the working deck in view.",subjects:["ship"],filters:["EO","SAR"],quality:.5},"PIR-09":{question:"Photograph a ship in the northern group. If you have an earlier frame, compare the light on the water.",quality:.35},"PIR-10":{question:"The southern relief crew is working after dark. Photograph a ship with its deck in view.",subjects:["ship","logistics"],filters:["EO","SAR"],quality:.35},"PIR-11":{question:"Take a night photograph of a vessel. Keep its full outline visible against the water.",subjects:_M,filters:["EO","SAR"],quality:.31},"PIR-12":{question:"Photograph a freight vessel at night. Frame the cargo area and the deck together.",subjects:["transport","logistics"],filters:["EO","SAR"],quality:.34},"PIR-13":{question:"A storm has passed the southern anchorage. Record the conditions around a vessel in a new photograph.",subjects:["ship","logistics"],quality:.39},"PIR-14":{accepts:n=>pn(n)||$r(Ii(n)),question:"Close the watch with a photograph of a Red ship or fighter. Include the whole subject and enough background to show the conditions."}};function Kg(n){if(!n.meta?.fictional||!n.pirs?.length||!n.assets?.some(s=>s.id==="R-SURF-01"))return n;let e=n.pirs.map(s=>{let r=MM[s.id];if(!r)return s;let a=s.evidence_requirements||{},o=r.filters||a.accepted_sensors||["EO"],l=r.accepts||r.subjects&&(h=>r.subjects.includes(h.kind)),c=l?n.assets.filter(h=>h.side==="red"&&l(h)).map(h=>h.id):s.assets,f=r.split*3600,d=f>s.issued&&f<s.deadline;return{...s,assets:c,question:r.question,title:r.title||s.title,...wM.has(s.id)?{originalPhotoAssets:s.originalPhotoAssets??s.assets??[]}:{},preferred_sensor:o.includes(s.preferred_sensor)?s.preferred_sensor:o[0],evidence_requirements:{...a,accepted_sensors:[...o],minimum_confidence:r.quality??a.minimum_confidence??.6,...d?{windows:[[s.issued,f],[f,s.deadline]],minimum_observations:2}:{}}}}),t=new Map(e.map(s=>[s.id,s])),i=(n.events||[]).map(s=>{let r=s.kind==="pir_issued"&&t.get(s.pir);return r?{...s,title:"New requirement \xB7 "+r.title,detail:r.question}:s});return{...n,pirs:e,events:i}}var SM=[{name:"Haikou",lat:20,lon:110.3,theme:"yard",title:"Haikou waterfront",issued:0,deadline:9,question:"Red\u2019s fictional coastal relief unit has a new compound near Haikou. What work takes place on the waterfront? Include the equipment that supports your answer."},{name:"Yangjiang",lat:21.9,lon:112,theme:"solar",title:"Yangjiang shoreline",issued:.5,deadline:13,question:"A new Red support station has opened near Yangjiang. Photograph the repeating structures and determine what this fictional site produces."},{name:"Shantou",lat:23.4,lon:116.7,theme:"wind",title:"Shantou skyline",issued:1,deadline:16,question:"What stands above the shoreline at Red\u2019s fictional Shantou relief station? Include the full group in your photograph and check your interpretation."}];function Qg(n){if(!n.meta?.fictional||n.coastStops)return n;n=Kg(n);let e=[...n.assets],t=[...n.pirs||[]],i=[...n.events||[]],s=[];function r(o){t.push(o),i.push({id:"ISSUE-"+o.id,t:o.issued,side:"white",kind:"pir_issued",pir:o.id,title:"New requirement \xB7 "+o.title,detail:o.question,severity:"info",effects:[]})}for(let[o,l]of SM.entries()){let{name:c,lat:f,lon:d,theme:h,title:p,issued:m,deadline:x,question:g}=l,u="COAST-"+(o+1),v="town-"+(o+1);s.push({id:v,name:c,lat:f,lon:d,subject:u}),e.push({id:u,side:"red",name:c,kind:"shore",theme:h,fictional:!0,route:[{lat:f,lon:d,t:0,alt:0},{lat:f,lon:d,t:n.duration,alt:0}]}),r({id:"PIR-"+(15+o),issued:m*3600,deadline:x*3600,priority:2,lat:f,lon:d,assets:[u],stopId:v,category:"shore",fictional:!0,title:p,question:g,preferred_sensor:"EO",evidence_requirements:{accepted_sensors:["EO","SAR"],minimum_confidence:.45,minimum_observations:1}})}let a=s[0];return r({id:"PIR-18",issued:3*3600,deadline:n.duration,priority:3,lat:a.lat,lon:a.lon,assets:[a.subject],stopId:a.id,category:"shore",fictional:!0,preferred_sensor:"EO",title:"Haikou after dark",question:"Compare two color photos of the waterfront. Record one between 03:00 and 09:00 UTC, then another from 12:00 UTC onward. What use can you still confirm after dark?",evidence_requirements:{accepted_sensors:["EO"],minimum_confidence:.28,minimum_observations:2,windows:[[3*3600,9*3600],[12*3600,n.duration]]}}),i.sort((o,l)=>o.t-l.t),{...n,coastStops:s,assets:e,pirs:t,events:i}}function e1(n,e,t,i,s,r){let a=Math.max(e,i??e);if(!(t>a))return n;for(;a<t||n===45;){let o=a-n,l=n===45?a:o+45,c=s(a);if(c&&(c.untilClose||c.end>a)&&c.t<=Math.min(t,l+1e-9)){if(c.t>a&&(n=l-c.t<=1e-9?45:c.t-o),c.untilClose||c.end>t)return n;a=c.end}else{if(l-t>1e-9)return t-o;a=Math.abs(l-t)<=1e-9?t:l,r(a),n=0}}return n}function qp(n){return 1+Math.min(3,Math.max(0,Math.floor((Number(n)||0)/21600)))}function hf(n){let e=qp(n)-1,t=i=>String(i*6).padStart(2,"0");return"Shift "+(e+1)+" / 4 \xB7 "+t(e)+"\u2013"+t(e+1)+" UTC"}function t1(n,e,t,i){let s=Array.from({length:qp(n)},(a,o)=>({start:o*21600,end:Math.min((o+1)*21600,n),complete:n>=(o+1)*21600,answers:0,matches:0,decisions:0,losses:0})),r=a=>Number.isFinite(a)&&a>=0&&a<=n?s[qp(a)-1]:null;for(let a of e){let o=r(a.t);o&&(o.answers++,a.correct&&a.expected===a.answer&&o.matches++)}for(let a of t){let o=r(a.t);o&&a.pir!=="Whole watch"&&o.decisions++}for(let a of i){let o=r(a.t);o&&a.kind==="camera_pause"&&a.lost&&o.losses++}return s}var n1=30,Rl=.3125;function oi(n,e,t){if(!Number.isFinite(t))return null;let i=mi(n).find(s=>s.lost&&(!e||s.asset===e)&&t>=Math.max(s.start??0,s.t-n1)&&t<s.t);return i?{event:i,secondsLeft:i.t-t}:null}function i1(n,e,t){let i=e&&oi(n,e,t);return i&&i.secondsLeft<=Rl?1-i.secondsLeft/Rl:null}function EM(){let n=[[.53,.057],[.29,.085],[-.155,.43],[-.232,.43],[-.19,.126],[-.5,.198]],e=[[.64,0],...n,[-.383,0],...n.slice().reverse().map(([r,a])=>[r,-a])],t=new at().setFromPoints(e.map(([r,a])=>new V(r,0,a))),i=e.map(([r,a])=>new Re(r,a));t.setIndex(yi.triangulateShape(i,[]).flat());let s=new yt;for(let r of[16740437,16749170])s.add(new dt(t,new Un({color:r,side:Ft,toneMapped:!1})));return s}function s1(n){let e,t=new V,i=new V,s=new V,r=new bt,a=new V,o=new V,l=new V,c=new V;return(f,d,h)=>{if(!f||!d||h<3.5)return e&&(e.visible=!1),null;e||(e=EM(),e.name="Approach on the globe",n.add(e)),e.visible=!0;let p=d.secondsLeft*(120/n1),m=.68,x=2.25*Math.sqrt(p)+.049*p;t.copy(f).normalize(),i.set(t.z,0,-t.x).normalize(),s.crossVectors(i,t),a.set(0,0,0);for(let[g,u]of e.children.entries()){let v=(g-.5)*m;u.position.copy(f).addScaledVector(i,-x-1.55*v).addScaledVector(s,.39*x+2.15*v+.77*Math.sin(x*.22)).setLength(f.length()+.44*m),o.copy(u.position).normalize(),l.copy(i).projectOnPlane(o).normalize(),c.crossVectors(l,o),u.quaternion.setFromRotationMatrix(r.makeBasis(l,o,c)),u.rotateY(.38+.15*Math.cos(x*.22)),u.scale.setScalar(m),a.add(u.position)}return a.multiplyScalar(.5)}}function r1(n){let e=new On(16774627,2.8),t=new $i(14807039,7112863,1.6),i=new Ze(16750942),s=new Ze(9285331);return n.add(e,t),(r,a)=>{t.position.copy(r.position).normalize(),e.position.copy(a).normalize();let o=e.position.dot(t.position),l=Ot.smoothstep(o,-.095,.15),c=1-Ot.smoothstep(o,.012,.32);e.color.setHex(16774627).lerp(i,.82*c),e.intensity=2.8*Ot.smoothstep(o,-.015,.16),t.color.setHex(14807039).lerp(s,1-l),t.intensity=.15+1.45*l}}function pf(n){let e;return(t,i,s)=>{if(i==null||!Number.isFinite(i)||i<0||i>=1){e&&(e.visible=!1);return}e||(e=Mg(),e.name="Silver and graphite",n.add(e)),e.visible=!0,t.getWorldPosition(e.position),t.getWorldQuaternion(e.quaternion),e.translateZ(-s);let r=Math.max(1,t.zoom),a=s*Math.tan(Ot.degToRad(t.getEffectiveFOV()/2)),o=1-1/r;e.scale.setScalar(a*(1+.64*o));for(let[l,c]of e.children.entries()){let d=i-l*.112-.452,h=Math.exp(-19*d*d),p=d*(5.9+7*d*d+140*d**4);c.position.set(p*1.47,.29-.57*l+d*.83,.27-3.05*d*d-.1*l),c.scale.setScalar(.22*(1+.19*o)),c.rotation.set(.57+(.57-.31*l)*h,Math.atan(2.6*d),.13+.14*d,"ZYX")}}}var dr=600,o1=300,uf=new Map,TM=new Set(["PIR-02","PIR-06","PIR-08","PIR-10","PIR-12"]),AM=new Set(["PIR-03","PIR-07","PIR-09","PIR-13","PIR-16"]);function $p(n,e){if(n.meta?.fictional){if(TM.has(e))return"pass";if(AM.has(e))return"eight"}}var RM=new Map([["PIR-01","Red vessels"],["PIR-02","Commercial"],["PIR-03","Service fleet"],["PIR-04","Ships in cloud"],["PIR-05","Two shifts"],["PIR-06","Red vessels"],["PIR-07","Commercial"],["PIR-08","Relief ships"],["PIR-09","Red vessels"],["PIR-10","Service fleet"],["PIR-11","Night shipping"],["PIR-12","Commercial"],["PIR-13","Shipping"],["PIR-14","Red air or sea"]]);function l1(n,e){let t=n.coastStops?.find(s=>s.id===e.stopId),i=t?"Shore close-up":n.meta?.fictional&&RM.get(e.id);return{id:e.id,...i?{topic:i}:{},name:t?.name||e.title||e.id,title:e.title,lat:e.lat,lon:e.lon,priority:e.priority,deadline:e.deadline,...t?{subject:t.subject}:{},...$p(n,e.id)==="pass"?{oneWay:!0}:{}}}var c1=n=>Number.isFinite(n?.lat)&&Math.abs(n.lat)<=90&&Number.isFinite(n.lon)&&Math.abs(n.lon)<=180;function Cl(n,e=0){return n.assets?.some(kt)?ws(n,e).filter(t=>c1(t)&&!t.answer_supported&&e<t.deadline).sort((t,i)=>t.priority-i.priority||t.deadline-i.deadline).map(t=>l1(n,t)):[]}function d1(n,e){if(!Number.isFinite(e?.t)||e.t<0||e.t>=(n.duration??Rn))return!1;let t=n.pirs?.find(i=>i.id===e.pirId);return c1(t)&&e.t>=(t.issued??0)&&e.t<t.deadline&&n.assets.some(i=>kt(i)&&i.id===e.assetId)&&!Wn(n,e.assetId,e.t)}function f1({id:n,seed:e,epoch:t}){return"watchfloor.flights.v2."+JSON.stringify([n,e,t])}function jp(n){let e=f1(n);if(!uf.has(e)){let t;try{t=JSON.parse(globalThis.localStorage?.getItem(e))}catch{}let i=new Map;if(Array.isArray(t))for(let s of t){if(!d1(n,s))continue;let{assetId:r,pirId:a,t:o}=s,l={assetId:r,pirId:a,t:o};s.pattern&&s.pattern===$p(n,a)&&(l.pattern=s.pattern),i.set(JSON.stringify([r,o]),l)}uf.set(e,[...i.values()].sort((s,r)=>s.t-r.t))}return uf.get(e)}function h1(n,e,t,i){let s={assetId:e,pirId:t,t:i};if(!d1(n,s)||!Cl(n,i).some(l=>l.id===t))return!1;let r=$p(n,t);r&&(s.pattern=r);let a=jp(n).filter(l=>l.assetId!==e||l.t<i);a.push(s),a.sort((l,c)=>l.t-c.t);let o=f1(n);uf.set(o,a);try{globalThis.localStorage?.setItem(o,JSON.stringify(a))}catch{}return!0}function Zt(n,e){return n?.launchAt===null||e<n?.launchAt||!!n?.returns?.some(t=>e>=t.returnAt&&e<t.until)}function fr(n,e){return!!n?.returns?.some(t=>e>=t.passEnd&&e<t.returnAt&&e<t.until)}function p1(n,e){let t=[];for(let i of mi(n)){if(i.asset!==e||i.art!=="hold")continue;let s=Math.max(0,i.t),r=Math.min(i.end,n.duration??Rn);if(!(s<r))continue;let a=t.at(-1);a&&s<=a.end?a.end=Math.max(a.end,r):t.push({t:s,end:r})}return t}function mf(n,e){return n-e.reduce((t,i)=>t+Math.max(0,Math.min(n,i.end)-i.t),0)}function gf(n,e){for(let t of e)n>=t.t&&(n+=t.end-t.t);return n}function u1(n,e){let t=n+o1;return{passEnd:gf(t,e),returnAt:gf(t+dr,e)}}function CM(n,e,t){if(!e.length)return n;let i=n.map(s=>({...s,t:gf(s.t,e)})).filter(s=>s.t<t);for(let s of e){let r=cn(n,mf(s.t,e));i.push({...r,t:s.t}),s.end<t&&!i.some(a=>a.t===s.end)&&i.push({...r,t:s.end})}return i.push({...cn(n,mf(t,e)),t}),i.sort((s,r)=>s.t-r.t)}function li(n,e,t){if(Wn(n,e,t)||!n.assets?.some(h=>h.id===e&&kt(h)))return null;let i=jp(n).findLast(h=>h.assetId===e&&h.t<=t);if(!i)return null;let s=n.pirs.find(h=>h.id===i.pirId);if(!s)return null;let r=l1(n,s),a=p1(n,e),o=mf(i.t,a)+dr,l=gf(o,a),c={pirId:s.id,name:r.name,arrived:t>=l,eta:l,...r.subject?{subject:r.subject}:{}};if(i.pattern!=="pass")return c;let{passEnd:f,returnAt:d}=u1(o,a);return{...c,oneWay:!0,passEnd:f,returnAt:d,arrived:t>=l&&t<f,returning:t>=f&&t<d,complete:t>=d}}function m1(n,e,t){return n.assets.filter(kt).map(i=>{let s=li(n,i.id,e),r=!!t&&s?.pirId===t&&!s.returning&&!s.complete;return{asset:i,status:s,assigned:r}}).sort((i,s)=>Number(s.assigned)-Number(i.assigned)||+!!s.status-+!!i.status)}function a1(n,e){let t={...cn(n,e),t:e};for(;n.length&&n.at(-1).t>=e;)n.pop();n.push(t)}var Xp=n=>(n+540)%360-180;function IM(n,e){let{t,lat:i,lon:s,alt:r}=n.at(-1),a=cn(n,t-1),o=Xp(s-a.lon),l=i-a.lat,c=Math.hypot(o,l),f=c>1e-9?o/c:1,d=c>1e-9?l/c:0,h=t+o1,p=(m,x,g)=>({t:m,lat:Math.max(-90,Math.min(90,i+g)),lon:Xp(s+x),alt:r});n.push(p(h,.45*f,.45*d),p(h+dr/6,.55*f-.4*d,.55*d+.4*f),{t:h+dr,lat:e.lat,lon:e.lon,alt:0})}function PM(n,e,t,i){let s=[0,i].map(r=>({t:r,lat:n.lat,lon:n.lon,alt:0}));for(let[r,a]of t.entries()){a1(s,a.t);let{lat:o,lon:l}=a.stop,c=a.t+dr;if(s.push({t:c,lat:o,lon:l,alt:e}),a.pattern==="pass"){IM(s,n);continue}let f=t[r+1]?.t??i,d=Math.min(.18,90-Math.abs(o)),h=a.pattern==="eight";for(let p=1;s.at(-1).t<f;p++){let m=p*Math.PI/(h?18:12),x=h?.7*Math.sin(2*m):Math.cos(m);s.push({t:c+p*60,lat:o+d*Math.sin(m),lon:Xp(l+d*x),alt:e})}}return s.at(-1).t!==i&&a1(s,i),s}function Yp(n){let e=jp(n),t=n.duration??Rn,i=new Map((n.pirs||[]).map(a=>[a.id,a])),s=(n.assets||[]).map(a=>{if(!kt(a))return a;let o=a.route[0],l=a.home??{id:a.id,name:"Airfield",lat:o.lat,lon:o.lon},c=a.cruiseAlt??o.alt??0,f=e.filter(x=>x.assetId===a.id&&i.has(x.pirId)),d=p1(n,a.id),h=f.map(x=>({t:mf(x.t,d),stop:i.get(x.pirId),pattern:x.pattern})),p=h.flatMap((x,g)=>x.pattern==="pass"?[{...u1(x.t+dr,d),until:f[g+1]?.t??t+1}]:[]),m=PM(l,c,h,t);return{...a,home:l,cruiseAlt:c,launchAt:f[0]?.t??null,returns:p,route:CM(m,d,t)}}),r=e.at(-1)?.t;return r>(n.meta?.playback_high_water??0)?{...n,assets:s,meta:{...n.meta,playback_high_water:r}}:{...n,assets:s}}var kM=10,xf=Math.PI/180;function vf(n){return pi(n)?500:kt(n)?180:0}function g1(n){return(n.assets||[]).filter(e=>e.side==="red")}function x1(n,e){return e?.kind==="shore"?"Coast "+e.id.split("-").at(-1).padStart(2,"0"):n<0?"Unknown contact":"Contact "+String(n+1).padStart(2,"0")}function yf(n,e){let t=g1(n),i=t.findIndex(s=>s.id===e);return x1(i,t[i])}function LM(n,e){let t=Math.sin((n.lat-e.lat)*xf/2)**2+Math.cos(n.lat*xf)*Math.cos(e.lat*xf)*Math.sin((n.lon-e.lon)*xf/2)**2;return 2*6371.0088*Math.asin(Math.sqrt(xt(t,0,1)))}function Fs(n,e,t=null){let i=xt(Number(e)||0,0,n.duration??Rn),s=[],r=Gl(n,i);for(let o of[...n.assets||[],...n.satellites||[]]){if(t&&o.id!==t||Zt(o,i)||fr(o,i))continue;let l=vf(o);l&&!r.has(o.id)&&o.route?.length&&s.push({id:o.id,drone:kt(o),radius:l,center:cn(o.route,i)})}let a=[];for(let[o,l]of g1(n).entries()){if(!l.route?.length)continue;let c=cn(l.route,i),f,d=!!pn(l);for(let{id:h,drone:p,radius:m,center:x}of s){if(p&&d)continue;let g=LM(c,x);if(!(g<=m))continue;let u=1-g/m;(!f||u>f.quality||u===f.quality&&h<f.collector)&&(f={collector:h,quality:u,distanceKm:g,alias:x1(o,l)})}f&&a.push([l.id,f])}return a.sort((o,l)=>l[1].quality-o[1].quality),new Map(a.slice(0,kM))}var v1=["watch-director.wav","flight-lead.wav","meteorologist.wav"];function y1(n){if(!Number.isInteger(n)||!v1[n])return null;let e=v1[n];return window.CA_EMBEDDED?window.CA_EMBEDDED[e]||null:new URL("./assets/"+e,document.baseURI).href}var b1=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],Ja=n=>Math.max(0,Math.min(n,1));function on(n){let e=Ja(n);return e*e*(3-2*e)}function w1(n){let e=0,t=0,i=n[0];for(let a of n)e+=a*a,t+=(a-i)**2,i=a;let s=Ja((Math.sqrt(e/n.length)-.008)*5.2),r=Ja(Math.sqrt(t/(e+1e-9))*2.5-.16);return{open:s**.76*(1-.57*r),spread:r,level:s}}function DM(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,on(a/.079)*(1-on((a-.104)/.129)))}let s=(r,a)=>on((t-r)/.082)-on((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function _1(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,l=a.data;function c(d,h,p,m=1,x=1){let g=Math.max(0,Math.min(i-1.001,h-e)),u=Math.max(0,Math.min(s-1.001,p-t)),v=Math.floor(g),y=Math.floor(u),b=(y*i+v)*4,S=g-v,M=u-y;for(let E=0;E<3;E++){let R=b+E,_=R+i*4;l[d+E]=o[d+E]*(1-x)+x*m*((1-M)*(o[R]*(1-S)+o[R+4]*S)+M*(o[_]*(1-S)+o[_+4]*S))}}let f=!1;return d=>{if(!d){f&&n.putImageData(r,e,t),f=!1;return}l.set(o),d(e,t,i,s,l,c),n.putImageData(a,e,t),f=!0}}function NM(n,[e,t,i,s,r]){let a=_1(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:l})=>a((o||l)&&((c,f,d,h,p,m)=>{for(let x=e-i;x<=e+i;x++){let g=(x-e)/i,u=1-g*g,v=t+g*r+Math.abs(g)*s*.42,y=v-u*s,b=v+u*s,S=y+u*s*(Math.sin((o-.5)*Math.PI)+1);for(let M=Math.floor(y-s*.63);M<=b;M++){let E=((M-f)*d+x-c)*4;if(o&&M<=S){let R=S-M,_=Math.exp(-((R/(s*.17))**2)),A=Math.sin(Math.PI*Ja(R/(2.36*s))),P=on((M-y+s*.63)/(s*.63))*on(u*4)*on(o*4),T=t+1.62*s+R*.44;m(E,x,T,(.56+.32*A-.38*_)*(1-.24*g*g),P)}else if(l&&M>y){let R=on((1.28-Math.hypot(x-e,M-t)/s)*2.7);m(E,x-l*s*.115*R,M+.36*R*Math.abs(l))}}}}))}function FM(n,[e,t,i]){let s=i[5],r=_1(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((l,c,f,d,h,p)=>{let m=a*.116,x=2.27*t;for(let g=l;g<l+f;g++){let u=(g-e)/t,v=Math.abs(u),y=Ja((1+u)/2)*(i.length-1),b=Math.floor(y),S=i[b]+(y-b)*((i[b+1]??i[b])-i[b]),M=Ja(1-(u/(.84+o*.14))**2),E=x*Math.sin(m)*M,R=S-E*.22,_=S+E*.78;for(let A=c;A<c+d;A++){let P=((A-c)*f+g-l)*4;if(A>R&&A<_){let B=(A-R)/t,Q=Math.abs(Math.sin(u*14.5)),W=on((.048+.027*o+.021*Q-(A-s)/t)*58)*on(B*42)*on((.69-v)*4)*on(E/(t*.13)),ae=M*(.76+.22*Q)*(1-.23*u),ie=on((A-R)/E-.47)*M;h[P]=26+ae*W*113+27*ie,h[P+1]=10+ae*W*105+11*ie,h[P+2]=12+ae*W*89+9*ie;continue}let T=(A-S)/t,I=on(1-Math.abs(T)*1.7)*on((1.25-v)*2.6),N=(g-e)*a*(.047-o*.096)*I,D=on(T/.68)*on((2-T)/.94)*on((1.9-v)/1.25),H=x*Math.sin(m*.59)+t*T*(Math.cos(m)-1),k=A<=R?-.22*E*on((T+.65)*2):E*.78*(1-on(T/.68))+H*D;(N||k)&&p(P,g+N,A-k)}}}))}function M1(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,l,c,f,d=0,h=0,p;function m(g){r=requestAnimationFrame(m);let u=g-f;if(u<23)return;f=g;let v=p?.(g),y=v?.open>d?32:24;d=v?d+(v.open-d)*(1-Math.exp(-y*u/1e3)):0,h+=((v?.spread||0)-h)*(1-Math.exp(-17*u/1e3)),e.style.setProperty("--level",(v?.level||0).toFixed(2)),l?.(DM((g-c)/1e3,a),{open:d,spread:h})}function x(){if(cancelAnimationFrame(r),i.hidden=!0,l=null,d=h=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let g=a===2,u=i.width=g?1024:512,v=i.height=g?1536:1024;s.drawImage(o,g?0:a*u,0,u,v,0,0,u,v);try{let y=b1[a].eyes.map(S=>NM(s,S)),b=FM(s,b1[a].mouth);l=(S,M)=>{for(let E of y)E(S);b(M)}}catch{return}i.hidden=!1,c=f=performance.now(),r=requestAnimationFrame(m)}return t.addEventListener("change",x),{show(g){a=g,o&&(o.onload=null),o=new Image,x();let u=g===2?"forecaster.png":"cast.png";o.onload=x,o.src=window.CA_EMBEDDED?.[u]||new URL("./assets/"+u,document.baseURI).href},listen(g){p=g},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",x),o&&(o.onload=null),i.remove(),l=o=p=null}}}function S1(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var Ka=[{name:"Mina Chen",role:"Watch director",still:"Haikou waterfront",label:"01   /   FIRST REQUIREMENT",note:"PIR-15 \xB7 DUE 09:00 UTC",line:"Welcome to the watch. We have twenty-four hours. First, the waterfront near Haikou. What kind of work is going on there? I need a clear photo before 09:00 UTC."},{name:"Eli Brooks",role:"Flight lead",still:"Launch a drone",label:"02   /   FIRST FLIGHT",note:"BLUE AIRCRAFT",line:"Blue drones start each watch parked at their airfields. Select Task aircraft, choose Blue 01, then launch for PIR-15. Select the drone again for live video. I\u2019ll handle the flying."},{name:"Anika Rao",role:"Meteorologist",still:"Record the evidence",label:"03   /   ASSESSMENT",note:"WATCH CONDITIONS",line:"Clouds are moving in from the sea. When the view clears, frame the whole site. Zoom to 1.5\xD7 and press Space. Check the photo before you commit to an answer."}],bf=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,E1=bf("M3 12h18m-7-7 7 7-7 7"),UM=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function T1(n,{onLaunch:e,onSkip:t=e}){let i=document.activeElement,s=document.createElement("section");s.className="wf-cast",s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label","Coral Horizon mission briefing"),s.setAttribute("aria-describedby","wf-fiction-notice"),s.innerHTML=`
    <div class="cast-console">
      <div class="cast-top">
        <div class="cast-mark">
          <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.6">
            <circle cx="18" cy="18" r="12"/><ellipse cx="18" cy="18" rx="19" ry="6" transform="rotate(-38 18 18)"/>
            <circle cx="29" cy="6" r="2.5" fill="currentColor"/>
          </svg>WATCHFLOOR
        </div>
        <span class="cast-mission">CORAL HORIZON <b>/</b> MISSION BRIEFING</span>
        <button type="button" data-voice></button>
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${bf("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional campaign</b><span>This video game depicts a fictional campaign. None of its content is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${bf("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${UM}</div>
        </div>
        <div class="cast-copy">
          <div aria-live="polite" aria-atomic="true">
            <div class="cast-role"><span></span><b></b></div>
            <h2></h2>
            <p></p>
          </div>
          <div class="cast-still">
            <div aria-hidden="true" class="cast-landscape"></div>
            <div class="cast-label"></div>
            <strong></strong>
            <span></span>
          </div>
        </div>
      </div>
      <div class="cast-bottom">
        <div class="cast-crew" role="group" aria-label="Briefing speakers">
          ${Ka.map((ie,re)=>`<button type="button" data-chapter="${re}" title="${ie.name} \xB7 ${ie.role}" style="--pos:${50*re}%">
            <i></i><span>${ie.name}<small>${ie.role}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${E1}</button>
        <button type="button" data-next><span></span>${E1}</button>
      </div>
    </div>`,n.append(s);let r=ie=>s.querySelector(ie),a=[...s.querySelectorAll("[data-chapter]")],o=r("[data-voice]"),l=M1(r(".cast-face"),r(".cast-wave")),c=window.speechSynthesis,f=0,d=!1,h=!1,p=!1,m,x,g,u,v=0;function y(){if(l.listen(null),x){let ie=x;x=null,ie.onended=ie.onerror=ie.onplaying=ie.onwaiting=ie.onpause=null,ie.pause(),ie.removeAttribute("src"),ie.load(),g?.disconnect(),g=null}u&&(u=null,c.cancel())}function b(ie=!1){let re=ie?"Voice unavailable":h?"Stop briefing":x?"Resume briefing":p?"Replay briefing":"Play briefing";o.disabled=ie,o.title=re,o.setAttribute("aria-label",re),o.innerHTML=bf(h?"M6 6h12v12H6z":p?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+re,s.dataset.playing=String(h)}function S(ie=!1){h=!1,y(),b(ie)}function M(){if(!(!h||d)){if(!x){S();return}h=!1,l.listen(null),x.paused||x.pause(),b()}}function E(){document.hidden&&M()}function R(){d||!h||(f<Ka.length-1?T(f+1):(p=!0,S()))}function _(){if(y(),!c||!window.SpeechSynthesisUtterance){S(!0);return}let ie=f===0?r(".cast-disclosure span").textContent+" ":"",re=u=new window.SpeechSynthesisUtterance(ie+Ka[f].line);re.lang="en-US",re.rate=.97,re.pitch=[1,.86,1.08][f];let De;re.onstart=()=>{u===re&&(De=performance.now(),l.listen(Ue=>S1((Ue-De)/1e3)))},re.onboundary=()=>{De=performance.now()},re.onend=()=>{u===re&&(u=null,R())},re.onerror=()=>{u===re&&(u=null,S(!0))};try{c.speak(re)}catch{S(!0)}}function A(ie){let re=++v,De=()=>{h&&x===ie&&re===v&&_()};try{(m?.state==="suspended"||m?.state==="interrupted")&&m.resume().catch(De),ie.play()?.catch(De)}catch{De()}}function P(){if(y(),b(),!h)return;let ie;try{ie=y1(f)}catch{}if(!ie||!window.Audio){_();return}let re=x=new window.Audio,De=()=>S1(re.currentTime),Ue=window.AudioContext||window.webkitAudioContext;if(Ue)try{m??(m=new Ue);let K=m.createAnalyser();K.fftSize=1024;let fe=new Float32Array(K.fftSize);g=m.createMediaElementSource(re),g.connect(m.destination),g.connect(K),De=()=>(K.getFloatTimeDomainData(fe),w1(fe))}catch{if(g){_();return}}re.onplaying=()=>{if(x===re){if(!h){re.paused||re.pause();return}l.listen(De)}},re.onpause=()=>{x===re&&re.paused&&!re.ended&&M()},re.onwaiting=()=>{x===re&&l.listen(null)},re.onended=()=>{x===re&&R()},re.onerror=()=>{h&&x===re&&_()},re.src=ie,A(re)}function T(ie){f=ie,p=!1,l.show(ie);let re=Ka[ie];s.style.setProperty("--pos",ie*50+"%"),s.dataset.channel=ie,r(".cast-live b").textContent="CH 0"+(ie+1),r(".cast-role span").textContent=re.role,r(".cast-role b").textContent="0"+(ie+1)+" / 03",r("h2").textContent=re.name,r("p").textContent="\u201C"+re.line+"\u201D",r(".cast-label").textContent=re.label,r(".cast-still strong").textContent=re.still,r(".cast-still span").textContent=re.note,r("[data-back]").disabled=!ie,r("[data-next] span").textContent=ie===Ka.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",a.forEach((De,Ue)=>De.setAttribute("aria-pressed",String(ie===Ue))),P()}function I(){d||(d=!0,window.removeEventListener("keydown",k,!0),document.removeEventListener("visibilitychange",E),y(),l.dispose(),m?.close().catch(()=>{}),s.remove(),i?.focus?.({preventScroll:!0}))}function N(ie){d||(I(),ie())}function D(){f<Ka.length-1?T(f+1):N(e)}function H(){f&&T(f-1)}function k(ie){if(ie.altKey||ie.ctrlKey||ie.metaKey)return;if(ie.key==="Tab"){let De=[...s.querySelectorAll("button:enabled")],Ue=De.indexOf(document.activeElement);if(Ue>=0&&Ue!==(ie.shiftKey?0:De.length-1))return;ie.preventDefault(),De[ie.shiftKey?De.length-1:0].focus();return}let re=ie.key==="Escape"?()=>N(t):ie.key==="ArrowLeft"?H:ie.key==="ArrowRight"||["Enter"," "].includes(ie.key)&&!s.contains(ie.target)?D:null;re&&(ie.preventDefault(),ie.stopPropagation(),ie.repeat||re())}a.forEach((ie,re)=>ie.onclick=()=>T(re)),r("[data-next]").onclick=D,r("[data-back]").onclick=H,r("[data-skip]").onclick=()=>N(t),o.onclick=()=>{if(h){S();return}h=!0,x?(b(),x.ended?R():A(x)):p?T(0):P()},T(0),window.addEventListener("keydown",k,!0),document.addEventListener("visibilitychange",E);let B=s.getBoundingClientRect(),Q=ie=>{if(ie.disabled||ie.hidden||window.getComputedStyle(ie).visibility!=="visible")return!1;let re=ie.getBoundingClientRect();return re.width>0&&re.height>0&&re.top>=Math.max(0,B.top)&&re.bottom<=Math.min(window.innerHeight,B.bottom)&&re.left>=Math.max(0,B.left)&&re.right<=Math.min(window.innerWidth,B.right)},W=r("[data-next]"),ae=[W,o,r("[data-skip]")].find(Q);return ae?ae.focus({preventScroll:!0}):W.focus(),I}function Qa(n=24){return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 32 32" stroke="none">
    <path d="M16 3 Q18 5 18.5 11 L29 21 29 23 19.8 22 22 28.8 16 26 10 28.8 12.2 22 3 23 3 21 13.5 11 Q14 5 16 3Z"
      fill="#ff7055" stroke="#310f1b" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke" paint-order="stroke"/>
    <path d="M16 3.5 17.6 14 27.5 21 17.4 18.2 16 25 14.6 18.2 4.5 21 14.4 14Z" fill="#ffb18c"/>
    <path d="M16 7.5 Q18.2 11.5 16 15 Q13.8 11.5 16 7.5Z M13 20 15 24 11.5 26Z M19 20 17 24 20.5 26Z" fill="#9d3540"/>
  </svg>`}function A1(n){return 26*Math.sqrt(25/(18+Math.min(382,Math.max(7,n))))}var OM=`
varying vec2 point;
varying float facing;
void main() {
  point = position.xy;
  vec3 centre = instanceMatrix[3].xyz;
  vec3 offset = mat3(instanceMatrix) * position;
  // Bend the annulus onto the globe, keeping the rim at the specified arc.
  vec3 world = centre * sqrt(1.0 - dot(offset, offset) / dot(centre, centre)) + offset;
  facing = dot(normalize(world), normalize(cameraPosition - world));
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`,zM=`
varying vec2 point;
varying float facing;
void main() {
  float r = length(point);
  float pixel = max(fwidth(r), .0001);
  float edge = abs(r - 1.0);
  float rim = 1.0 - smoothstep(.25 * pixel, 1.25 * pixel, edge);
  float haze = 1.0 - smoothstep(0.0, .1, edge);
  vec2 p = abs(point);
  float axis = min(min(p.x, p.y), abs(p.x - p.y) * .707107);
  float ticks = (1.0 - smoothstep(.2 * pixel, 1.1 * pixel, axis))
              * (1.0 - smoothstep(.018, .045, abs(r - .981)))
              * (1.0 - smoothstep(.018, .055, pixel));
  float opacity = (.36 * rim + .075 * haze + .42 * ticks)
                * smoothstep(.02, .23, facing) * (1.0 - smoothstep(.07, .16, pixel));
  gl_FragColor = vec4(.38, .84, 1.0, opacity);
}`;function R1(n,e,t){let i=e.filter(c=>c.route?.length&&vf(c)>0);if(!i.length)return()=>{};let s=new Vo(new Xi(.82,1.18,96,3),new Ut({vertexShader:OM,fragmentShader:zM,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage(ml),n.add(s);let r=new V,a=new V,o=new V,l=new bt;return function(f,d,h,p){if(s.visible=d,!d)return;let m=p?Gl(p,f):new Set;for(let x=0;x<i.length;x++){let g=h?.get(i[x].id)?.asset??i[x];if(Zt(g,f)||fr(g,f)||m.has(g.id)){s.setMatrixAt(x,l.makeScale(0,0,0));continue}let{lat:u,lon:v}=cn(g.route,f);t(u,v,2,r);let y=r.length()*Math.sin(vf(g)/6371.0088);t(0,v+90,0,a).setLength(y),o.crossVectors(r,a).setLength(y),l.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(x,l)}s.instanceMatrix.needsUpdate=!0}}var eo=[106,4,42,24],Jp=[-161,18,7,5],C1=eo[2],Zp=eo[3]+Jp[3],Jr=72;function I1(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=C1*Jr,e.height=Zp*Jr;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],l){t.save(),t.setTransform(Jr,0,0,-Jr,-s*Jr,(Zp+r-l)*Jr),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let c of n){t.moveTo(...c[0]);for(let f=1;f<c.length;f++)t.lineTo(...c[f]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(eo,0),i(Jp,eo[3]),new Dr(e)}var P1=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${Jp.join(",")}) : vec4(${eo.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${eo[3]}.;
  vec2 st = xy / vec2(${C1}., ${Zp}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${Jr}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function k1(){let n=new at;return n.setAttribute("position",new Ge([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var L1=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,Kp=`
#ifdef CAMERA_EARTH
uniform mat4 projectionMatrix;
uniform float centerU;
varying vec3 photoRay;
vec2 vUv;
vec3 vWorld, vNormal;
void surfacePoint(float radius) {
  float invLength = inversesqrt(dot(photoRay,photoRay));
  vec3 ray = photoRay * invLength;
  float along = -dot(cameraPosition,ray);
  float delta = dot(cameraPosition,cameraPosition) - radius*radius;
  float chord = along*along - delta;
  if (chord < 0. || along <= 0.) discard;
  // Use the conjugate root to retain precision just above the surface.
  float distanceToShell = delta / (along + sqrt(chord));
  vWorld = cameraPosition + distanceToShell * ray;
  vNormal = normalize(vWorld);
  float horizontal = length(vNormal.xz);
  float latitude = atan(vNormal.y,max(horizontal,1e-8));
  float longitude = horizontal > 1e-8 ? atan(-vNormal.z,vNormal.x) : (centerU-.5)*6.28318530718;
  vUv = vec2(longitude/6.28318530718, latitude/3.14159265359) + .5;
  // Keep neighbouring samples together across the date line for mip selection.
  vUv.x += floor(centerU - vUv.x + .5);
  float depth = distanceToShell * invLength;
  gl_FragDepth = .5 * (1. - projectionMatrix[2][2] + projectionMatrix[3][2]/depth);
}
#else
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void surfacePoint(float radius) {}
#endif
`;var ci=100,F1=7,wf=ci/6371.0088,Kr=Math.PI/180,BM=new V(0,1,0),D1={blue:7724287,red:16742749,neutral:15321480},ds=new V,Mn=Ot.clamp;function HM(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function Wt(n,e,t=0,i=new V){let s=n*Kr,r=e*Kr,a=ci+t*wf;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function hr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let d=t+i>>>1;n[d].t<=e?t=d:i=d}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=Wt(s.lat,s.lon).normalize(),l=Wt(r.lat,r.lon).normalize(),c=Math.acos(Mn(o.dot(l),-1,1)),f=Math.sin(c);return Math.abs(f)>1e-6?o.multiplyScalar(Math.sin((1-a)*c)/f).addScaledVector(l,Math.sin(a*c)/f):o.lerp(l,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/Kr,lon:Math.atan2(-o.z,o.x)/Kr,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function pr(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),l=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),c=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return Wt(l/Kr,180-a*15-c/4).normalize()}var Qp=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function VM(){let t=U1(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(l,c,f){let d=Math.floor(l),h=Math.floor(c),p=f-1,m=d&p,x=d+1&p,g=(h&p)*256,u=(h+1&p)*256;return l-=d,c-=h,l*=l*(3-2*l),c*=c*(3-2*c),(i[m+g]*(1-l)+i[x+g]*l)*(1-c)+(i[m+u]*(1-l)+i[x+u]*l)*c}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let f=l*256+c,d=10*a(c/32,l/32,8)+3*a(c/8,l/8,32),h=10*a(l/32+3,c/32,8)+3*a(l/8+5,c/8,32),p=0;for(let m=8;m<=128;m*=2){let x=m/256,g=1-Math.abs(a((c+d)*x,(l+h)*x,m));p+=g*g*(4/m)}s[f]=p,r[f*4+2]=128+10*d,r[f*4+3]=255*p}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let f=l*256+c;r[f*4]=128+560*(s[l*256+(c-1&255)]-s[l*256+(c+1&255)]),r[f*4+1]=128+560*(s[(l-1&255)*256+c]-s[(l+1&255)*256+c])}let o=new ss(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=Is,o.magFilter=Kt,o.minFilter=Si,o.generateMipmaps=o.needsUpdate=!0,o}var GM=`
${P1}
uniform sampler2D dayMap;
uniform sampler2D pacificMap;
uniform float pacificReady;
uniform sampler2D reliefMap;
uniform sampler2D nightMap;
uniform sampler2D cloudMap;
uniform vec3 sunDir;
uniform float time;
uniform bool transit;
uniform float cloudShadow;
uniform bool tracking;
${Kp}
void main() {
 surfacePoint(100.);
 vec3 n = normalize(vNormal);
 vec3 viewDir = normalize(cameraPosition - vWorld);
 float ndl = dot(n, sunDir);
 float sun = max(ndl, 0.);
 float daylight = smoothstep(-.095, .15, ndl);
 float mu = clamp(dot(n, viewDir), 0., 1.);
 vec3 east = normalize(vec3(n.z, 0., -n.x) + vec3(1e-6,0.,0.));
 vec2 light = vec2(dot(east, sunDir), dot(cross(n, east), sunDir));

 // Match both December mosaics in geographic coordinates. Ease from the
 // global mip chain into the finer Pacific tile before zoom reveals texels.
 vec2 p = vUv * vec2(1., .5);
 float pixel = length(fwidth(p));
 float detail = 1. - smoothstep(.5, 2.2, pixel * 5400.);
 vec2 geoUv = vec2(fract(vUv.x), vUv.y);
 vec2 ll = geoUv * vec2(360.,180.) - vec2(180.,90.);
 vec2 point = ll - vec2(100.,1.);
 vec2 inside = min(point, vec2(42.,33.)-point);
 vec2 region = point / vec2(42.,33.);
 float inset = smoothstep(0.,2.,min(inside.x,inside.y)) * detail * pacificReady;
 vec3 photo = mix(texture2D(dayMap,vUv).rgb, texture2D(pacificMap,region).rgb, inset);
 vec3 local = mix(textureLod(dayMap,vUv,1.3).rgb, textureLod(pacificMap,region,1.55).rgb, inset);
 // The open ocean in this composite is almost black. Preserve the visible
 // sediments, turquoise shallows and small islands in the original data.
 float blue = photo.b - max(photo.g, photo.r);
 float water = max(smoothstep(.001,.006,blue), 1.-smoothstep(.001,.007,max(photo.r,photo.g)));
 water *= 1.-smoothstep(.044,.14,photo.r);
 vec3 coast = regionalCoast(geoUv, pixel * 360.);
 float ocean = mix(water, 1. - coast.r, coast.g * detail * (1.-.85*inset));
 float luma = dot(photo, vec3(.213,.715,.072));
 vec3 land = mix(photo,vec3(luma),.18) + (photo-local) * .19 * detail;
 land = max(land * vec3(1.23,1.20,1.19), vec3(.005,.01,.007));
 vec4 swell = texture2D(reliefMap, p * 9.) - .5;
 vec4 ripples = texture2D(reliefMap, mat2(101.,-42.,42.,101.) * p + .1*swell.ba) - .5;
 float flow = swell.b + .45*ripples.b;
 vec3 sea = vec3(.0045,.017,.034) * (1. + .26*flow)
          + min(photo,vec3(.034,.091,.102)) * vec3(.64,.94,.84);
 // The land, shelf and sandbars stay fixed in map space. Integer tile
 // counts keep each layer continuous across the longitude seam.
 float sparkle = 0.;
 vec3 waterNormal = n;
 if (transit) {
   vec4 shoal = texture2D(reliefMap, p*147. + .36*swell.ba) - .5;
   vec4 ridge = texture2D(reliefMap, mat2(437.,-213.,213.,437.)*p + .19*shoal.ba) - .5;
   vec4 grain = texture2D(reliefMap, mat2(2507.,1081.,-1081.,2507.)*p + .14*ridge.ba) - .5;
   // Rotate the sampled slopes back to east/north before lighting them.
   // Smaller ridges soften into the lowlands near the water.
   vec2 hills = .68*shoal.rg + mat2(.9,.44,-.44,.9)*ridge.rg
              + mat2(.49,-.21,.21,.49)*grain.rg;
   float relief = 1. - .58*coast.g;
   float shade = clamp(dot(light,hills),-.73,.73) * smoothstep(-.04,.24,ndl);
   land *= 1. + relief*(.55*shade + .25*ridge.a) + .17*grain.a;
   land *= 1. + vec3(.27,.11,.06) * (ridge.b + .46*grain.b);

   // Green shallows can be brighter than the blue channel. Recover
   // their water texture only on the seaward side of the mapped shore.
   float clearWater = smoothstep(.006,.042,photo.b-photo.r);
   ocean = max(ocean,coast.g*(1.-coast.r)*clearWater);
   float banks = .55*shoal.b + .29*ridge.a + .16*grain.b;
   float shelf = coast.g * smoothstep(-.25,.55,coast.b+.36*banks);
   float jade = smoothstep(-.46,.54,flow + banks);
   sea += mix(vec3(.001,.008,.024),vec3(.004,.048,.065),jade)
        + vec3(.012,.138,.094)*shelf*(1.+.57*banks);
   vec2 drift = vec2(.0021,-.0013) * time;
   vec4 wave = texture2D(reliefMap, mat2(461.,-208.,221.,860.)*p
                  + .22*shoal.ba + drift) - .5;
   vec4 chop = texture2D(reliefMap, mat2(887.,651.,-774.,1504.)*p
                  + .13*wave.ba - drift*1.6) - .5;
   vec2 slope = wave.rg + .68*chop.gr;
   float crest = dot(slope,vec2(.48,.88));
   waterNormal = normalize(n + .14*(east*slope.x + cross(n,east)*slope.y));
   float surf = coast.g * (1.-smoothstep(.012,.092,abs(coast.b-.44+.065*banks)));
   sparkle = ocean * (.32*smoothstep(.31,.72,crest)
           + surf*smoothstep(-.24,.33,crest+.36*wave.a));
   sea *= 1. + .29*shoal.a + .19*ridge.a + .28*crest + .16*chop.a;
   sea += vec3(.092,.13,.12)*surf;
 }
 #ifdef CAMERA_EARTH
 // Beyond the finest mosaic level, soften the rectangular colour blocks
 // with smaller, map-anchored ridges. Mip filtering removes the finest
 // slopes before a high frequency can shimmer during a pan.
 float closeView = 1. - smoothstep(.000004, .000035, pixel);
 if (closeView > 0.) {
   vec4 folds = texture2D(reliefMap, mat2(857.,397.,-397.,857.) * p + .23*ripples.ba) - .5;
   vec4 scrub = texture2D(reliefMap, mat2(3403.,-2186.,2186.,3403.) * p + .14*folds.ba) - .5;
   vec4 tuft = texture2D(reliefMap, mat2(14234.,8311.,-8311.,14234.) * p + .19*scrub.ba) - .5;
   vec2 slope = mat2(.91,-.42,.42,.91)*folds.rg
              + mat2(.84,.54,-.54,.84)*scrub.rg + .76*tuft.rg;
   float exposure = clamp(dot(slope,light),-.63,.63);
   float cover = .49*scrub.b + .36*tuft.b + .25*folds.b;
   land *= 1. + closeView*(.53*exposure + .32*scrub.a + .26*tuft.a
              + vec3(.56,.28,.14)*cover);

   // Break up broad swells with short wind ripples. Restrict foam to
   // broken crests, and keep the underlying water dark out of the sun.
   vec2 breeze = vec2(.006,-.012)*time;
   vec4 wavelets = texture2D(reliefMap,mat2(2987.,1415.,-3565.,6384.)*p
                    + .18*folds.ba + breeze) - .5;
   vec4 spray = texture2D(reliefMap,mat2(17159.,-8529.,9461.,33243.)*p
                    + .1*wavelets.ba + breeze*2.3) - .5;
   float chop = wavelets.g + .74*spray.r + .36*scrub.g;
   float comb = smoothstep(.3,.72,chop+.34*folds.a);
   waterNormal = normalize(waterNormal + closeView * .083 *
                 (east*wavelets.r + cross(n,east)*chop));
   sparkle *= mix(1.,smoothstep(-.21,.5,chop+.52*spray.b),closeView);
   sea *= 1. + closeView*(.24*chop + .18*wavelets.a + .1*folds.b);
   sea += closeView*vec3(.034,.067,.084)*comb;
 }
 #endif
 vec3 day = mix(land, sea, ocean);

 // Intersect the ray toward the sun with the cloud shell (radius 1.0012
 // in Earth radii). Rotate the tangent displacement into map coordinates.
 float path = .00240144 / (sqrt(sun*sun + .00240144) + sun);
 vec2 cloudUv = vUv + vec2(time * .00000015, 0.)
              + light * path / vec2(6.283185 * max(.12, length(n.xz)), 3.141593);
 vec4 cloud = texture2D(cloudMap, cloudUv);
 float shadow = transit ? 0. : cloudShadow * smoothstep(.016, .84, pow(cloud.r * cloud.a,.69));
 vec3 lit = day * (.15 + .85 * sqrt(sun));
 vec3 halfDir = normalize(sunDir + viewDir);
 float glint = pow(max(dot(waterNormal, halfDir), 0.), 188.) * ocean * smoothstep(0., .2, sun);
 lit += vec3(.44, .42, .38) * glint * (1. + .77*flow + .39*ripples.a);
 lit *= 1. - .49 * shadow;
 // NASA Black Marble grayscale, equirectangular like the day mosaics.
 // Sample the observed footprint before wrapping longitude so that the
 // antimeridian doesn't make the sampler average an entire hemisphere.
 float intensity = texture2D(nightMap, vUv).r;
 float width = float(textureSize(nightMap, 0).x);
 float footprint = max(pixel * .7071, 1. / width);
 // Let adjacent bright districts contribute a soft halo. Match its extent
 // in degrees on both resolutions, and in screen pixels farther from Earth.
 float lod = log2(width * max(.20/360., footprint * 1.65));
 float district = textureLod(nightMap, vUv, lod).r;
 float distanceFade = smoothstep(.04, .52, footprint * 360.);
 float core = max(0., (intensity-.024)/.976);
 float density = smoothstep(.015, .44, district);
 // Suppress isolated offshore lights and stop the coarse light grid from
 // filling bays. From orbit, retain small islands inside a mixed pixel.
 float landCover = mix(1.-ocean, coast.r, coast.g);
 float shore = mix(landCover, 1., distanceFade);
 float power = mix(1.67, .85, distanceFade);
 float glow = pow(core,power) * (.26 + .74*density) * shore;
 // At close range the brightest cells saturate in the source mosaic.
 // Modulate their brightness with local daylight contrast and fixed grain
 // inside the observed footprint. This adds texture, never new sources.
 float closeLights = 1.-smoothstep(.003,.025,pixel*360.);
 float contrast = dot(photo-local,vec3(.36,.53,.11));
 float grain = texture2D(reliefMap, mat2(271.,-54.,54.,271.)*p).r - .5;
 float blocks = clamp(.61 + 3.*contrast + 1.25*grain + .78*ripples.g, .08, 1.2);
 glow *= mix(1., blocks, closeLights);
 float haze = district * density * (.14 + .86*shore);
 vec3 dark = day * vec3(.024, .052, .093) + vec3(.001,.002,.005);
 // Warm suburbs and paler, brighter cores. The camera-facing cloud shell
 // provides the occlusion. The sun-projected shadow is displaced at dusk.
 dark += glow * mix(vec3(.48,.16,.033),vec3(.87,.56,.29),core*core)
       + haze * vec3(.12,.046,.012);

 if (transit) {
   lit += vec3(.38,.46,.49) * sparkle * (.13 + .58*sun + glint);
   dark += day * vec3(.064,.12,.21) + vec3(.016,.028,.046)*sparkle;
 }
 if (tracking) {
   // Retain the coast in blue moonlight. Let the low sun warm the last
   // sliver of terrain and cast a copper reflection over the water.
   dark += day * vec3(.048,.082,.11) + vec3(.001,.003,.007);
   float low = exp(-abs(ndl-.035)*12.);
   lit *= mix(vec3(1.),vec3(1.54,.86,.56),low);
   lit += low * vec3(.08,.029,.007) * (.38 + glint);
 }
 vec3 color = mix(dark, lit, daylight);

 // A short sightline sees less air. Near the limb the longer optical
 // path attenuates the surface and replaces it with scattered skylight.
 float air = (1. - exp(-length(cameraPosition - vWorld) * 4.)) / sqrt(mu*mu + .006);
 float dusk = exp(-abs(ndl) * 13.);
 vec3 scatter = mix(vec3(.19, .36, .69), vec3(.44, .19, .09), dusk);
 scatter *= smoothstep(-.15, .08, ndl) * (.43 + .57 * sqrt(sun));
 if (tracking) {
   scatter += dusk * vec3(.23,.058,.009) * smoothstep(-.16,0.,ndl);
   air *= mix(1.25,.62,mu);
 }
 color = mix(color, scatter, 1. - exp((transit ? -.025 : -.088) * air));
 gl_FragColor = vec4(color, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,WM=`
uniform vec3 sunDir;
uniform float strength;
uniform float atmosphereFade;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vec3 n = normalize(vNormal);
 vec3 v = normalize(cameraPosition - vWorld);
 float ndl = dot(n, sunDir);
 // Fade out with altitude above the geometric horizon, across both shells.
 float altitude = max(0., length(cross(vWorld, v)) - 100.);
 float rim = exp(-4.5 * altitude);
 // Feather both shells to their silhouette, including the photo view.
 float edge = max(.001, length(vWorld) - 100.);
 rim *= atmosphereFade * (1. - smoothstep(.7 * edge, edge, altitude));
 float day = smoothstep(-.17, .29, ndl);
 float dawn = exp(-abs(ndl) * 12.);
 vec3 col = mix(vec3(.115, .31, .68), vec3(.67, .26, .095), dawn);
 gl_FragColor = vec4(col, rim * strength * (.065 + .935 * day));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,qM=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${Kp}
void main() {
 surfacePoint(100.12);
 vec2 uv = vUv + vec2(time * .00000015, 0.);
 vec4 sampleCloud = texture2D(cloudMap, uv);
 float density = sampleCloud.r * sampleCloud.a;
 vec3 n = normalize(vNormal);
 float ndl = dot(n, sunDir);
 float dist = length(cameraPosition - vWorld);
 vec3 east = normalize(vec3(n.z,0.,-n.x) + vec3(1e-6,0.,0.));
 vec2 light = vec2(dot(sunDir,east), dot(sunDir,cross(n,east)));
 // Read the sunward and shaded sides of the same cloud bank. The
 // difference lights exposed edges and leaves the lee side in skylight.
 vec2 texel = vec2(1./4096., 1./2048.);
 vec2 stepUv = light * texel * vec2(1./max(.18, length(n.xz)), 1.);
 float toward = texture2D(cloudMap, uv + stepUv).a;
 float away = texture2D(cloudMap, uv - stepUv).a;
 float relief = away - toward;
 float closeUp = 1. - smoothstep(.3, 1.4, length(fwidth(uv / texel)));
 if (closeUp > 0.) {
   vec2 p = uv * vec2(1.,.5);
   vec4 coarse = texture2D(reliefMap, p * 186.) - .5;
   vec4 fine = texture2D(reliefMap, mat2(887.,-326.,326.,887.)*p + .06*coarse.ba) - .5;
   float local = textureLod(cloudMap, uv, 1.35).a;
   density += closeUp * (.24*(density - local)
             + density * (1. - density) * (.92*coarse.b + .58*fine.b));
   relief += closeUp * dot(.32*coarse.rg + .17*fine.rg, light);
   #ifdef CAMERA_EARTH
   vec4 wisp = texture2D(reliefMap, mat2(3767.,1362.,-1362.,3767.)*p + .21*fine.ba) - .5;
   density += closeUp * density * (1.-density) * (.54*wisp.b+.25*wisp.a);
   relief += closeUp * (.13*dot(wisp.rg,light) + .12*wisp.a);
   #endif
 }
 float day = smoothstep(-.11,.32,ndl);
 float dusk = exp(-abs(ndl)*12.);
 float shade = clamp(.42 + .44*density + .48*relief, .07, 1.);
 if (!gl_FrontFacing) shade *= .38;
 vec3 direct = mix(vec3(1.32, 1.31, 1.28), vec3(1., .36, .095), dusk);
 vec3 col = mix(vec3(.015,.026,.047), vec3(.115,.17,.25)
          + direct * shade * (.36 + .64*sqrt(max(ndl, 0.))), day);
 // Fade the shell around the camera to avoid an opaque sheet on descent.
 float coverage = smoothstep(.006, .76, pow(max(0.,density),.69)) * smoothstep(.035,1.35,dist);
 gl_FragColor = vec4(col, coverage * min(1., 1.23*opacity));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function U1(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function N1(n,e,t){let i=new ss(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function XM(n,e,t=.35,i=!1){let s=new at().setFromPoints(n),r=i?new sl({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new Gi({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new Qs(s,r);return i&&a.computeLineDistances(),a}function eu(n){return{lat:13,lon:125,range:Mn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var tu=n=>382/Math.min(1,n);function $M(n,e,t){return Mn(n*e,F1,Math.max(520,tu(t)-ci,n))}function _f(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function jM(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],l=new Map,c=new Map;for(let{x:f,y:d,stand:h}of n)for(let[p,m]of h.entries()){let x=d+(p-(h.length-1)*.5)*r;for(let g of[0,1,-1,2,-2,3,-3,4,-4]){let u=Mn(x+g*r,a,t-a);if(!_f(o,f-a,f+a,u,2)){o.push({left:f-a,right:f+a,cy:u}),l.set(m,u);break}}}if(s)for(let{x:f,stand:d,tag:h}of n){if(!h)continue;let p=d.map(v=>l.get(v)).filter(Number.isFinite),m=Math.min(...p)-r/2-13,x=Math.max(...p)+r/2+13,g=Math.min(e-8,32+Math.ceil(h.textContent.length*6.7)),u=[f,f-g,f-g/2].map(v=>Mn(v,4,e-g-4));for(let v of[m,x,m-26,x+26,m-52,x+52]){if(v<11||v>t-11)continue;let y=u.find(b=>!_f(o,b,b+g,v));if(y!==void 0){o.push({left:y,right:y+g,cy:v}),c.set(h,{left:y,top:v-10});break}}}return{occupied:o,slots:l,tags:c}}function YM(n,e=!0){return e?1-Ot.smoothstep(n,12,25):1}function ZM(n,e,t,i=!1){let s=Wt(e.lat,e.lon).normalize();n.zoom=Mn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(ci+r);let a=Wt(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function JM(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Re),{width:l,height:c}=e.canvas,f=n.getPixelRatio(),d=Math.min(1,Math.floor(a*f)/l,Math.floor(o*f)/c),h=d>=.6,p=Math.floor(l*d),m=Math.floor(c*d);try{return h?n.setViewport(0,0,p/f,m/f):n.setDrawingBufferSize(l,c,1),n.render(t,i),h?e.drawImage(n.domElement,0,n.domElement.height-m,p,m,0,0,l,c):e.drawImage(n.domElement,0,0),e.canvas}finally{h?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,f),n.getContext().isContextLost()||n.render(s,r)}}function KM(n,e,t,i){let s=new Map;return function(a,o,l,c=l){let f=Array.isArray(a);if(!f&&!s.size)return!1;for(let[h,p]of s)(!f||!a.some(m=>m.id===h))&&(p.remove(),s.delete(h));if(!f)return!1;let d=[];for(let{id:h,name:p,lat:m,lon:x,suggested:g}of a){let u=s.get(h);u||(u=n.ownerDocument.createElement("button"),u.type="button",u.className="wf-map-stop"+(g?" suggested":""),u.style.position="absolute",u.style.pointerEvents="auto",u.onclick=()=>{!u.disabled&&s.get(h)===u&&i?.(h)},s.set(h,u),n.appendChild(u)),u.textContent!==p&&(u.textContent=p);let v=Wt(m,x,1),{x:y,y:b,z:S}=e(v),M=S>-1&&S<1&&y>=0&&y<=o&&b>=0&&b<=l&&t(v);if(u.disabled=!M,u.style.visibility=M?"visible":"hidden",M){let E=o<140?y:Mn(y,66,o-66),R=Math.min(l,c)-21,_=Mn(b,21,R),A=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(T=>Math.round(_+T)).find(T=>T>=21&&T<=R&&!d.some(I=>Math.abs(E-I.x)<129&&Math.abs(T-I.y)<41));if(A==null){u.disabled=!0,u.style.visibility="hidden";continue}d.push({x:E,y:A}),u.style.left=Math.round(E)+"px",u.style.top=A+"px";let P=A-b;u.style.setProperty?.("--stop-distance",Math.hypot(y-E,P)+"px"),u.style.setProperty?.("--stop-angle",Math.atan2(-P,y-E)+"rad")}}return!0}}function QM(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function O1(n,e,t={}){let i=QM(),s;try{s=new cs({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(U){let O=document.createElement("div");return O.className="world-fallback",O.setAttribute("role","status"),O.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",O.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild(O),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(U)}),destroy(){O.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Tracking map. Drag to orbit, scroll to zoom. Select a parked aircraft to assign a PIR, or an airborne camera to view its feed."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=kn,s.toneMapping=Yi,s.toneMappingExposure=1.22;let a=new _i,o=new _i,l=new $t(43,16/9,.1,500),c=pf(o),f=r1(o),d,h=new yt;a.add(h);let p=s1(h),m=new $t(43,1,.002,1800),x=document.createElement("div");x.className="world-labels",x.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(x);let g=!1,u=!1,v=0,y=null,b=null,S=performance.now(),M=60,E=Date.parse(e.epoch),R=Number.isFinite(E)?E:Date.UTC(2026,0,1),_={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},A=new Set,P=N1(8,28,47),T=N1(0,0,0);A.add(P),A.add(T);let I={dayMap:{value:P},nightMap:{value:T},cloudMap:{value:T},sunDir:{value:pr(R,0)},time:{value:0},transit:{value:!1}};I.pacificMap={value:P},I.pacificReady={value:0},I.reliefMap={value:VM()},A.add(I.reliefMap.value),I.coastMap={value:I1()||T},A.add(I.coastMap.value);let N=new al,D=new URL("./assets/",document.baseURI);function H(U,O,ee,ce=!1){N.load(window.CA_EMBEDDED?.[U]||new URL(U,D).href,ge=>{if(g){ge.dispose();return}ce&&(ge.colorSpace=kn),O==="night"&&(ge.format=ar),ge.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),ge.wrapS=O==="pacific"?vi:Is,O==="pacific"&&(I.pacificReady.value=1),A.add(ge),ee.value=ge,_[O]="ready",i.invalidate(),d&&t.onCameraEarthChange?.(),t.onStatus?.(_.day==="ready"?"Select a parked aircraft to assign a PIR \xB7 Select a flight for live video":"Loading Earth imagery")},void 0,()=>{if(!g){if(U==="earth-lights.jpg"){H("earth-lights-small.jpg",O,ee);return}_[O]="unavailable",t.onStatus?.(O==="night"?"Night lights unavailable":`${O==="day"?"Earth":O} imagery unavailable \u2014 procedural fallback`)}})}H("earth-day.jpg","day",I.dayMap,!0),H("earth-pacific.jpg","pacific",I.pacificMap,!0);let k=HM(s.capabilities.maxTextureSize,navigator.deviceMemory);H(k,"night",I.nightMap),H("earth-clouds.png","clouds",I.cloudMap);let B=k1(),Q=new ni(ci,192,128),W=new ni(ci+.12,144,96),ae=[[100.3,.4],[101.3,.13]].map(([U,O])=>({geometry:new ni(U,128,80),strength:O}));function ie(U,O,ee){O.tracking={value:ee},O.cloudShadow={value:1};let ce=new yt;ce.name=ee?"Blue Marble globe":"Earth photography",ce.renderOrder=-3;let ge=ee?{vertexShader:Qp}:{vertexShader:L1,defines:{CAMERA_EARTH:1}};O.centerU={value:.5};let Ae=new dt(ee?Q:B,new Ut({...ge,uniforms:O,fragmentShader:GM}));Ae.frustumCulled=ee,ce.add(Ae);let Le=new yt,qe={value:1};Le.renderOrder=-3;for(let{geometry:nt,strength:et}of ae)Le.add(new dt(nt,new Ut({uniforms:{sunDir:O.sunDir,strength:{value:ee?et*1.34:et},atmosphereFade:qe},vertexShader:Qp,fragmentShader:WM,transparent:!0,side:wn,depthWrite:!1,blending:Mi})));let Be={centerU:O.centerU,cloudMap:O.cloudMap,reliefMap:O.reliefMap,sunDir:O.sunDir,time:O.time,opacity:{value:.76}},Ve=new dt(ee?W:B,new Ut({...ge,uniforms:Be,fragmentShader:qM,transparent:!0,depthWrite:!1}));return Ve.frustumCulled=ee,ee||(Ve.renderOrder=1),ce.add(Le,Ve),U.add(ce),{group:ce,clouds:Ve,atmosphere:Le,atmosphereFade:qe,opacity:Be.opacity}}let{clouds:re,atmosphere:De}=ie(o,I,!1),Ue={...I,time:{value:0},sunDir:{value:pr(R,0)},transit:{value:!1}},K=ie(a,Ue,!0);function fe(U,O=v,ee=1,ce=!1,ge=null){if(g||u||!U||!Number.isFinite(O))return null;let Ae=U.route?.length?hr(U.route,O):U;if(!Number.isFinite(Ae.lat)||!Number.isFinite(Ae.lon))return null;d||(d=document.createElement("canvas"),d.width=1440,d.height=810);let Le=d.getContext("2d",{alpha:!1});return Le?(ZM(l,Ae,ee,ce),I.transit.value=ce,I.centerU.value=Ae.lon/360+.5,re.visible=De.visible=!ce,I.time.value=O,I.sunDir.value.copy(pr(R,O)),ce&&f(l,I.sunDir.value),c(l,ce?ge:null,1.4),i.invalidate(),JM(s,Le,o,l,a,m)):null}let X=mg();A.add(X);let j={atlas:{value:X},sunDir:Ue.sunDir,spacing:{value:1}},te=new dt(Q,new Ut({uniforms:j,vertexShader:Qp,fragmentShader:gg,transparent:!0,blending:Jc,blendSrc:Kc,blendDst:Qc}));te.renderOrder=-2,a.add(te);let he=new On(16773335,2.8);a.add(he,new ll(7575484,.7));let J=U1(e.seed||42),de=[],q=[];for(let U=0;U<3400;U++){let O=J()*2-1,ee=J()*Math.PI*2,ce=650+J()*300;de.push(Math.sqrt(1-O*O)*Math.cos(ee)*ce,O*ce,Math.sqrt(1-O*O)*Math.sin(ee)*ce);let ge=.2+J()*.65;q.push(ge*.75,ge*.84,ge)}let Z=new at;Z.setAttribute("position",new Ge(de,3)),Z.setAttribute("color",new Ge(q,3));let le=new Lr(Z,new ka({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(le);let pe=[],z=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[U,O,ee,ce]of z){let ge=document.createElement("div");ge.textContent=U,ge.style.cssText=`position:absolute;left:0;top:0;color:${ce?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${ce?12:10}px system-ui;letter-spacing:${ce?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,x.appendChild(ge),pe.push({el:ge,pos:Wt(O,ee,4),large:ce})}let ke=!1,ve=KM(x,Gs,br,t.onPickStop),Ee=[...e.assets||[],...e.satellites||[]].filter((U,O,ee)=>U.route?.length&&ee.findIndex(ce=>ce.id===U.id)===O),$=new yt;a.add($);let L=R1($,Ee,Wt),C=new Map,G=new Map,se=new yt;a.add(se);for(let U of Ee){let O=D1[U.side]||D1.neutral,ee=document.createElement("div");ee.textContent=U.side==="red"?yf(e,U.id):ht(U),U.side==="blue"&&(ee.className="wf-source-tag",ee.setAttribute("aria-label",ht(U)),ee.title=(U.roster?.type||ht(U))+" \xB7 Open live camera"),ee.role="button",ee.tabIndex=0;let ce=()=>{!ke&&Ke(U)&&t.onSelect?.(U.id)};ee.onclick=ce,ee.onkeydown=et=>{(et.key==="Enter"||et.key===" ")&&(et.preventDefault(),et.stopPropagation(),ce())},ee.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new Ze(O).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,x.appendChild(ee);let ge=document.createElement("span"),Ae=U.side==="blue"&&["aircraft","drone"].includes(U.kind),Le=!!pn(U);if(Ae||Le){if(Ae&&U.home&&!G.has(U.home.id)){let et=document.createElement("span");et.className="wf-airfield",et.textContent=U.home.name.split(" (")[0],et.hidden=!0,x.appendChild(et),G.set(U.home.id,et)}ge.className=Le?"wf-aircraft-pin red":"wf-aircraft-pin blue",ge.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",ge.innerHTML=Le?Qa("100%"):lr(U,"100%"),ge.firstElementChild.style.display="block"}else ge.className="wf-position "+U.side;ge.setAttribute("aria-hidden","true"),ge.style.display="none",x.appendChild(ge);let qe=new at;qe.setAttribute("position",new dn(new Float32Array(291),3));let Be=new Qs(qe,new Gi({color:O,opacity:.5,transparent:!0,depthWrite:!1}));Be.frustumCulled=!1,se.add(Be);let Ve=new at;Ve.setAttribute("position",new dn(new Float32Array(543),3));let nt=new Qs(Ve,new Gi({color:O,opacity:.16,transparent:!0,depthWrite:!1}));nt.frustumCulled=!1,nt.visible=!1,se.add(nt),C.set(U.id,{asset:U,label:ee,pin:ge,aircraft:Ae,fighter:Le,trail:Be,orbit:nt,p:new V,lastTrailTime:-1/0,screen:null})}let xe,oe=document.createElement("span");oe.className="wf-pair-tag",oe.textContent="OPFOR  \xD7 2",oe.hidden=!0,x.appendChild(oe);let Oe=new yt;a.add(Oe);let Te=(e.weather||[]).map(U=>{let O=new dt(new qo(1,64,0,Math.PI*2),new Ut({transparent:!0,depthWrite:!1,uniforms:{strength:{value:U.intensity??.6}},vertexShader:`
          varying vec2 offset;
          void main() {
            offset = position.xy;
            vec3 point = (modelMatrix * vec4(position,1.)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(normalize(point)*100.12,1.);
          }`,fragmentShader:`
          varying vec2 offset;
          uniform float strength;
          void main() {
            float d = length(offset);
            float hatch = smoothstep(.83,1.,sin((gl_FragCoord.x+gl_FragCoord.y)*.57));
            float fade = 1.-smoothstep(.72,1.,d);
            gl_FragColor = vec4(.61,.76,.81,(.115+.105*hatch)*fade*strength);
          }`}));return O.scale.setScalar((U.radius_km||300)*wf),Oe.add(O),{system:U,area:O}}),ze=new yt;a.add(ze);let $e=(e.pirs||[]).map(U=>{let O=new yt;O.position.copy(Wt(U.lat,U.lon,4)),O.quaternion.setFromUnitVectors(new V(0,0,1),O.position.clone().normalize());let ee=.65,ce=new dt(new Xi(ee,ee+.018,80),new Un({color:15848096,transparent:!0,opacity:.5,side:Ft,depthWrite:!1}));O.add(ce);let ge=new dt(new Xi(.06,.09,32),ce.material.clone());return O.add(ge),ze.add(O),{pir:U,group:O,ring:ce}}),Me=new dt(new Xi(.85,.9,80),new Un({color:16777215,transparent:!0,opacity:.7,side:Ft,depthWrite:!1}));Me.visible=!1,a.add(Me);let Pe=new yt;a.add(Pe);let Fe=[];function je(){let U=e.collections||[];if(!(Fe.length<=U.length&&Fe.every((ee,ce)=>ee.collection.id===U[ce]?.id))){for(let ee of Fe)for(let ce of[ee.mesh,ee.line])Pe.remove(ce),ce.geometry.dispose(),ce.material.dispose();Fe.length=0}for(let ee=0;ee<Fe.length;ee++)Fe[ee].collection=U[ee];if(Fe.length!==U.length)for(;Fe.length<U.length;){let ee=U[Fe.length],ce=new Un({color:9431279,transparent:!0,opacity:.075,side:Ft,depthWrite:!1,blending:Mi}),ge=new dt(new Xo(1,1,48,1,!0),ce);ge.visible=!1,Pe.add(ge);let Ae=XM([new V,new V],10809343,.5);Ae.visible=!1,Pe.add(Ae),Fe.push({collection:ee,mesh:ge,line:Ae})}}je();let Ne=Fs(e,v),Ke=U=>U&&(U.side==="red"?Ne.has(U.id):!Wn(e,U.id,v));function Y(){let U=Ee.filter(O=>O.side==="red"&&Ke(O));return U.length?U:Ee.filter(Ke)}let we=eu(m.aspect),ue={...we},Ce="theatre",Se=1,ye=1,Ie=null,it=performance.now();m.position.copy(Wt(23,118,3900)),m.lookAt(Wt(13,115));function _e(U){Ce=["theatre","orbital","surface","globe","director"].includes(U)?U:"theatre",it=performance.now(),Ie=Ce==="surface"?Ke(C.get(y)?.asset)?y:Y()[0]?.id:null,Ce==="globe"&&Object.assign(ue,{lat:18,lon:115,range:tu(m.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),Ce==="orbital"&&Object.assign(ue,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),Ce==="theatre"&&Object.assign(ue,eu(m.aspect)),Ce==="surface"&&Object.assign(ue,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function He(U,O=!0){if(U==null){y=null,Ie=null;return}if(!Ke(C.get(U)?.asset))return;if(y=U,!O){Ie!==U&&(Ie=null);return}Ie=U;let ee=C.get(U),ce=hr(ee.asset.route,v);Object.assign(ue,{lat:ce.lat,lon:ce.lon,targetAlt:ce.alt||0,origin:0,range:9,tilt:.43}),Ce="focus",it=performance.now()}_e("theatre");function Je(){i.invalidate(),Se=Math.max(1,n.clientWidth),ye=Math.max(1,n.clientHeight),s.setSize(Se,ye,!1),m.aspect=Se/ye,m.updateProjectionMatrix(),Ce==="theatre"&&ue.lon===125&&(ue.range=eu(m.aspect).range),Ce==="globe"&&ue.origin===1&&(ue.range=tu(m.aspect))}let Et=new ResizeObserver(Je);Et.observe(n),Je(),Object.assign(we,ue);let pt=null,zt=null,Xt=!1;function tn(U){Ce==="director"&&(Ce="focus"),it=performance.now();let O=Math.max(F1,ue.range-ue.origin*ci);if(ue.origin=0,ue.range=$M(O,U,m.aspect),Ie&&ue.range>O){let ee=Math.max(0,1.4-.25*Math.log(Math.max(1,ue.range)));ue.tilt=Math.min(ue.tilt,ee)}}function En(U){if(U.button!==0||zt||pt?.id===U.pointerId)return;let O={x:U.clientX,y:U.clientY,startX:U.clientX,startY:U.clientY,id:U.pointerId};Xt=!!pt,pt?zt=O:pt=O,r.setPointerCapture(U.pointerId)}function Zn(U){if(!pt)return;if(zt){let ce=U.pointerId===pt.id?pt:zt;if(ce.id!==U.pointerId)return;let ge=ce===pt?zt:pt,Ae=Math.max(12,Math.hypot(ce.x-ge.x,ce.y-ge.y));ce.x=U.clientX,ce.y=U.clientY;let Le=Math.max(12,Math.hypot(ce.x-ge.x,ce.y-ge.y));Ae!==Le&&tn(Ae/Le);return}if(pt.id!==U.pointerId)return;let O=U.clientX-pt.x,ee=U.clientY-pt.y;if(Math.hypot(U.clientX-pt.startX,U.clientY-pt.startY)>4&&(Xt=!0),Xt)if(it=performance.now(),Ce==="director"&&(Ce="focus"),U.shiftKey||Ie&&ue.range<12)ue.heading-=O*.006,ue.tilt=Mn(ue.tilt+ee*.006,0,1.4);else{Ie=null;let ce=Mn(ue.range/320,.001,.25);ue.lon-=O*ce,ue.lat=Mn(ue.lat+ee*ce,-85,85)}pt.x=U.clientX,pt.y=U.clientY}function Tn(U){if(pt?.id===U.pointerId)pt=zt;else if(zt?.id!==U.pointerId)return;if(zt=null,r.hasPointerCapture(U.pointerId)&&r.releasePointerCapture(U.pointerId),!ke&&!Xt&&U.type==="pointerup"){let O=r.getBoundingClientRect(),ee=U.clientX-O.left,ce=U.clientY-O.top,ge=null,Ae=24;for(let Le of C.values())if(Le.screen&&Ke(Le.asset)){let qe=Math.hypot(Le.screen.x-ee,Le.screen.y-ce);qe<Ae&&(ge=Le,Ae=qe)}ge&&(y=ge.asset.id,t.onSelect?.(y))}}function ts(U){U.preventDefault();let O=U.deltaMode===1?16:U.deltaMode===2?ye:1;U.deltaY&&tn(Math.exp(Mn(U.deltaY*O*(U.ctrlKey?.01:.0025),-.28,.28)))}function ao(){!ke&&y&&He(y)}function oo(U){if(U.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(U.key)&&(U.preventDefault(),it=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(U.key)&&U.stopPropagation();let O=Mn(ue.range/50,.02,4);U.key==="ArrowLeft"&&(ue.lon-=O),U.key==="ArrowRight"&&(ue.lon+=O),U.key==="ArrowUp"&&(ue.lat=Mn(ue.lat+O,-85,85)),U.key==="ArrowDown"&&(ue.lat=Mn(ue.lat-O,-85,85)),U.key==="+"&&tn(.8),U.key==="-"&&tn(1.25),U.key==="Escape"&&_e("theatre")}function vr(U){U.preventDefault(),u=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function lo(){u=!1,i.invalidate(),d&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",En),r.addEventListener("pointermove",Zn),r.addEventListener("pointerup",Tn),r.addEventListener("pointercancel",Tn),r.addEventListener("lostpointercapture",Tn),r.addEventListener("wheel",ts,{passive:!1}),r.addEventListener("dblclick",ao),r.addEventListener("keydown",oo),r.addEventListener("webglcontextlost",vr),r.addEventListener("webglcontextrestored",lo);let Vs=new V,yr=new V,co=new V;function Hf(U,O){let ee=Ce==="director"?Y():[],ce=ee.length>0;if(ce){let et=v/1800,Tt=et%1;Ie=ee[Math.floor(et)%ee.length].id,Object.assign(ue,{origin:0,range:13+4*Math.cos(Tt*Math.PI),heading:.52+1.9*Tt+Math.floor(et)*2.4,tilt:.74-.27*Math.sin(Tt*Math.PI)})}if(Ie&&C.has(Ie)){let et=hr(C.get(Ie).asset.route,v);ue.lat=et.lat,ue.lon=et.lon,ue.targetAlt=Math.max(.25,et.alt||0),(ce||we.range<12)&&(we.lat=et.lat,we.lon=et.lon,we.targetAlt=ue.targetAlt)}!ce&&O.cinematic&&!pt&&performance.now()-it>5e3&&(ue.heading+=U*.025);let ge=ce?1:1-Math.exp(-U*5.4);for(let et of["lat","range","tilt","targetAlt","origin"])we[et]+=(ue[et]-we[et])*ge;let Ae=ue.heading-we.heading;we.heading+=Math.atan2(Math.sin(Ae),Math.cos(Ae))*ge;let Le=((ue.lon-we.lon+180)%360+360)%360-180;we.lon+=Le*ge;let qe=Wt(we.lat,we.lon).normalize(),Be=new V(-Math.sin(we.lon*Kr),0,-Math.cos(we.lon*Kr)),nt=new V().crossVectors(qe,Be).normalize().clone().multiplyScalar(Math.cos(we.heading)).addScaledVector(Be,Math.sin(we.heading));Vs.copy(qe).multiplyScalar((ci+we.targetAlt*wf)*(1-we.origin)),yr.copy(Vs).addScaledVector(qe,we.range*Math.cos(we.tilt)).addScaledVector(nt,-we.range*Math.sin(we.tilt)),yr.length()<ci+.025&&yr.setLength(ci+.025),m.position.copy(yr),co.copy(qe).multiplyScalar(Math.sin(we.tilt)).addScaledVector(nt,Math.cos(we.tilt)).normalize(),m.up.copy(co),m.lookAt(Vs),m.updateMatrixWorld(),m.near=.1,m.updateProjectionMatrix()}function br(U){let O=U.clone().sub(m.position),ee=O.length();O.divideScalar(ee||1);let ce=m.position.dot(O),ge=m.position.lengthSq()-ci*ci,Ae=ce*ce-ge;if(Ae<0)return!0;let Le=-ce-Math.sqrt(Ae);return Le<0||Le>ee-.06}function Gs(U){let O=U.clone().project(m);return{x:(O.x+1)*Se/2,y:(-O.y+1)*ye/2,z:O.z}}function Vf(U,O,ee,ce){let ge=U.asset.kind==="satellite",Ae=ge&&ce&&!U.orbit.visible;if(U.trail.visible=ee,U.orbit.visible=ge&&ce,!(ee||U.orbit.visible))return;if(!Ae&&Math.abs(O-U.lastTrailTime)<(ge?3:15)){if(ge&&ee){let Be=U.trail.geometry.attributes.position,Ve=Be.count-1,{x:nt,y:et,z:Tt}=U.p;(Be.getX(Ve)!==Math.fround(nt)||Be.getY(Ve)!==Math.fround(et)||Be.getZ(Ve)!==Math.fround(Tt))&&(Be.setXYZ(Ve,nt,et,Tt),Be.needsUpdate=!0)}return}U.lastTrailTime=O;let Le=ge?1800:U.asset.kind==="aircraft"?3600:18e3,qe=U.trail.geometry.attributes.position;for(let Be=0;Be<=96;Be++){let Ve=hr(U.asset.route,Math.max(0,O-Le*(1-Be/96)));Wt(Ve.lat,Ve.lon,Math.max(1.5,Ve.alt||0),ds),qe.setXYZ(Be,ds.x,ds.y,ds.z)}if(qe.needsUpdate=!0,U.orbit.visible){let Be=U.orbit.geometry.attributes.position;for(let Ve=0;Ve<=180;Ve++){let nt=hr(U.asset.route,Mn(O-2800+Ve/180*5600,0,e.duration||86400));Wt(nt.lat,nt.lon,nt.alt||0,ds),Be.setXYZ(Ve,ds.x,ds.y,ds.z)}Be.needsUpdate=!0}}function Gf(U){je();for(let O of Fe){let ee=O.collection,ce=ee.start??ee.t??ee.requested??0,ge=C.get(ee.asset||ee.asset_id)?.asset.sensor,Ae=ee.scan_end??Math.min(ee.completed_at??ee.end??ce+40,ce+(ge==="EO"?20:ge==="SAR"?25:40)),Le=C.get(ee.asset||ee.asset_id),qe=(e.pirs||[]).find(tt=>tt.id===(ee.pir||ee.pir_id)),Be=!!Le&&!!qe&&Ke(Le.asset)&&!Zt(Le.asset,U)&&!fr(Le.asset,U)&&U>=ce&&U<=Ae;if(O.mesh.visible=O.line.visible=Be,!Be)continue;let Ve=Le.p,nt=Wt(qe.lat,qe.lon,1),et=Ve.clone().sub(nt),Tt=et.length();O.mesh.position.copy(Ve).add(nt).multiplyScalar(.5),O.mesh.quaternion.setFromUnitVectors(BM,et.normalize()),O.mesh.scale.set(.6,Tt,.6);let Mt=O.line.geometry.attributes.position;Mt.setXYZ(0,Ve.x,Ve.y,Ve.z),Mt.setXYZ(1,nt.x,nt.y,nt.z),Mt.needsUpdate=!0,O.line.geometry.computeBoundingSphere(),O.mesh.material.opacity=.045+.035*Math.sin((U-ce)*.1)**2}}function Wf(U,O={}){if(g||u)return;v=Mn(Number.isFinite(U)?U:0,0,e.duration||86400);let ee=performance.now(),ce=Math.min(.1,Math.max(.001,(ee-S)/1e3));S=ee,M+=(1/ce-M)*.035;let ge=O.quality||"high";if(b!==ge&&(b=ge,s.setPixelRatio(Math.min(window.devicePixelRatio||1,b==="low"?1:b==="medium"||b==="balanced"?1.4:1.8)),Je()),j.sunDir.value.copy(pr(R,v)),he.position.copy(j.sunDir.value).multiplyScalar(400),Ue.time.value=v,Ne=O.contacts||Fs(e,v),y&&!Ke(C.get(y)?.asset)&&(y=null),Ie&&!Ke(C.get(Ie)?.asset)&&(Ie=null,Ce!=="director"&&_e("theatre")),Hf(ce,O),!i.changed(v,we,y,O))return;let Ae=YM(we.range,_.day==="ready");te.visible=Ae>0,te.material.blendAlpha=Ae,K.group.visible=Ae<1,K.atmosphereFade.value=1-Ae,K.clouds.visible=O.weather!==!1,K.opacity.value=.54+.24*Ot.smoothstep(we.range,54,195),Ue.cloudShadow.value=K.clouds.visible?K.opacity.value/.78:0,Oe.visible=O.weather!==!1&&Ae>0;for(let{system:be,area:ot}of Te)ot.material.uniforms.strength.value=(be.intensity??.6)*Ae;ke=ve(O.stops,Se,ye,O.stopPanel?.offsetTop),j.spacing.value=Math.log(we.range*.078)/Math.log(5),se.visible=Pe.visible=!O.cinematic;let Le=!ke&&O.encounters!==!1?oi(e,null,v):null,qe=Le?.event.asset,Be=0,Ve=C.get(qe),nt=Ve?hr(Ve.asset.route,v):null,et=nt&&Wt(nt.lat,nt.lon,Math.max(.25,nt.alt||0)),Tt=p(et,Le,we.range),Mt;if(Tt&&O.labels!==!1&&!O.cinematic&&br(Tt)){let be=Gs(Tt);be.z>-1&&be.z<1&&be.x>0&&be.x<Se&&be.y>0&&be.y<ye&&(Mt=be,oe.style.left=Math.round(be.x)+"px",oe.style.top=Math.round(be.y)+"px")}oe.hidden=!Mt;let tt=({asset:be})=>be.id===qe?0:be.side==="blue"?be.kind==="satellite"?2:1:be.id===y?3:be.side==="red"?4:5,Pt=Array.from(C.values()).sort((be,ot)=>tt(be)-tt(ot)||be.asset.id.localeCompare(ot.asset.id)),St=new Map;for(let be of G.values())be.hidden=!0;for(let be of Pt)if(Zt(be.asset,v)){let ot=be.asset.home.id;St.has(ot)||St.set(ot,[]),St.get(ot).push(be)}let An=[];for(let[be,ot]of St){let{lat:Bt,lon:Ct}=ot[0].asset.home,Jt=Wt(Bt,Ct,.25),{x:Ni,y:Vn,z:xs}=Gs(Jt);xs>-1&&xs<1&&Ni>0&&Ni<Se&&Vn>0&&Vn<ye&&br(Jt)&&An.push({x:Ni,y:Vn,stand:ot,tag:G.get(be)})}let{slots:ms,tags:Hn,occupied:gs}=jM(An,Se,ye,Lp(we.range),!ke&&O.labels!==!1&&!O.cinematic);for(let[be,{left:ot,top:Bt}]of Hn)be.hidden=!1,be.style.left=Math.round(ot)+"px",be.style.top=Math.round(Bt)+"px";for(let be of Pt){if(!Ke(be.asset)){be.trail.visible=be.orbit.visible=!1,be.pin.style.display=be.label.style.display="none",be.screen=null;continue}let ot=Zt(be.asset,v);be.aircraft&&ot!==be.parked&&(be.parked=ot,be.label.classList.toggle("wf-parked",ot),be.label.title=(be.asset.roster?.type||ht(be.asset))+" \xB7 "+(ot?"Parked at "+be.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Bt=hr(be.asset.route,v);Wt(Bt.lat,Bt.lon,Math.max(.25,Bt.alt||0),be.p),Vf(be,v,!ot&&be.asset.side!=="red"&&O.trails!==!1,O.orbits!==!1);let Ct=Gs(be.p),Jt=Ct.z>-1&&Ct.z<1&&Ct.x>0&&Ct.x<Se&&Ct.y>0&&Ct.y<ye&&br(be.p);if(ot&&ms.has(be)&&(Ct.y=ms.get(be)),be.screen=Jt?Ct:null,be.pin.style.display=Jt?"block":"none",be.label.style.display="none",!Jt)continue;let Ni=Math.round(Ct.x),Vn=Math.round(Ct.y),xs=12;if(be.aircraft||be.fighter){let wr=(be.fighter?A1:Lp)(we.range),po=_r=>{let $u=hr(be.asset.route,_r);return Gs(Wt($u.lat,$u.lon,Math.max(.25,Bt.alt||0),ds))},vs=ot?-35:ug(po(v-.5),po(v+.5));be.pin.style.width=be.pin.style.height=wr+"px",be.pin.style.transform=`translate(${Ni-wr/2}px,${Vn-wr/2}px) rotate(${vs}deg)`,xs=wr/2+4}else be.pin.style.transform=`translate(${Ni-4}px,${Vn-4}px) rotate(45deg)`;if(ke||O.cinematic||O.labels===!1||Be>=20)continue;let Wu=be.asset.side==="blue",fo=(ot&&Se>550?71:20)+Math.ceil(be.label.textContent.length*7.5),ev=Wu?[0,-26,26,-52,52,-78,78]:[0,26,-26],ho;for(let wr of ev){for(let po of[1,-1]){let vs=Ni+(po===1?xs:-xs-fo),_r=Vn+wr;if(!(vs<0||vs+fo>Se||_r<12||_r>ye-12)&&!(Mt&&!Wu&&Math.abs(vs+fo/2-Mt.x)<94&&Math.abs(_r-(Mt.y-14))<75)&&!_f(gs,vs,vs+fo,_r,2)){ho={left:vs,cy:_r,right:vs+fo,side:po,dy:wr};break}}if(ho)break}if(!ho)continue;let{left:tv,cy:nv,dy:qu,side:Xu}=ho;be.label.style.display="block",be.label.style.transform="translate("+tv+"px,"+(nv-10)+"px)",be.label.style.setProperty("--pin-side",Xu===1?"0%":"100%"),be.label.style.setProperty("--pin-line",Math.hypot(xs,qu)-(be.aircraft||be.fighter?xs-4:4)+"px"),be.label.style.setProperty("--pin-angle",Math.atan2(-qu,-Xu*xs)+"rad"),gs.push(ho),Be++,be.label.style.opacity=be.asset.side==="red"||y===be.asset.id?"1":".91"}xe&&xe!==Ve&&(xe.label.classList.remove("wf-airborne"),xe.label.textContent=ht(xe.asset)),xe=Ve?.asset.side==="blue"?Ve:null,qe&&Ve?.asset.side==="blue"&&!Ve.label.classList.contains("wf-airborne")&&(Ve.label.classList.add("wf-airborne"),Ve.label.textContent=ht(Ve.asset)),L(v,O.coverage!==!1&&!O.cinematic,C,e);for(let be of pe){let ot=Gs(be.pos),Bt=!O.cinematic&&O.labels!==!1&&we.range>9&&we.range<178&&ot.z<1&&br(be.pos),Ct=be.el.textContent.length*(be.large?6:4.5);be.el.style.display=Bt&&!_f(gs,ot.x-Ct,ot.x+Ct,ot.y)?"block":"none",Bt&&(be.el.style.left=`${ot.x}px`,be.el.style.top=`${ot.y}px`)}if(Oe.visible)for(let{system:be,area:ot}of Te){let Bt=(be.lat||0)+(be.velocity_lat||0)*v/3600,Ct=(be.lon||0)+(be.velocity_lon||0)*v/3600;Wt(Bt,Ct,0,ot.position),ot.lookAt(ds.copy(ot.position).multiplyScalar(2))}for(let{pir:be,group:ot,ring:Bt}of $e)ot.visible=!O.cinematic&&v>=(be.issued||0)&&v<=(be.deadline||e.duration||86400),Bt.material.opacity=.23+.1*Math.sin(v*.04);if(Me.visible=!O.cinematic&&!!C.get(y)?.screen,Me.visible){let be=C.get(y);Me.position.copy(be.p),Me.quaternion.copy(m.quaternion),Me.scale.setScalar(be.p.distanceTo(m.position)*12/ye),Me.material.opacity=.55+.2*Math.sin(v*.4)}Gf(v),s.render(a,m)}function F(U){if(g||!U||U.id!==e.id)return!1;e=U,i.invalidate();let O=new Map([...e.assets||[],...e.satellites||[]].map(ee=>[ee.id,ee]));for(let[ee,ce]of C)O.has(ee)&&(ce.asset=O.get(ee));for(let ee of $e)ee.pir=(e.pirs||[]).find(ce=>ce.id===ee.pir.id)||ee.pir;return je(),!0}function ne(){if(g)return;g=!0,Et.disconnect(),r.removeEventListener("lostpointercapture",Tn);for(let[ee,ce]of[["pointerdown",En],["pointermove",Zn],["pointerup",Tn],["pointercancel",Tn],["wheel",ts],["dblclick",ao],["keydown",oo],["webglcontextlost",vr],["webglcontextrestored",lo]])r.removeEventListener(ee,ce);let U=new Set,O=new Set;for(let ee of[a,o])ee.traverse(ce=>{ce.geometry&&U.add(ce.geometry);for(let ge of Array.isArray(ce.material)?ce.material:[ce.material])ge&&O.add(ge)});for(let ee of U)ee.dispose();for(let ee of O)ee.dispose();for(let ee of A)ee.dispose();s.dispose(),s.forceContextLoss(),r.remove(),x.remove()}function me(){let U=[$,se,Pe,ze,Me,Oe,h],O="Coral-Horizon-"+Ce+"-"+Math.floor(v)+"s.png";return og(s,a,m,O,U)}return{update:Wf,resize:Je,setView:_e,focus:He,setPayload:F,destroy:ne,saveStill:me,renderCameraEarth:fe,diagnostics:()=>({webgl:!0,contextLost:u,textures:{..._},assets:C.size,collections:Fe.length,activeBeams:Fe.filter(U=>U.mesh.visible).length,view:Ce,selected:y,fps:Math.round(M),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((m.position.length()-ci)/wf),chartWeight:te.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var Us=n=>xt(n,0,1),Mf=n=>Us(n)**2*(3-2*Us(n));function z1(n,e){let t=Math.PI/180,i=Math.sin((n.lat-e.lat)*t/2)**2+Math.cos(n.lat*t)*Math.cos(e.lat*t)*Math.sin((n.lon-e.lon)*t/2)**2;return 12742.0176*Math.asin(Math.sqrt(Us(i)))}function e4(n,e,t){let i=1;for(let s of n.weather||[]){let r={lat:xt(s.lat+(s.velocity_lat||0)*t/3600,-89,89),lon:s.lon+(s.velocity_lon||0)*t/3600},a=z1(e,r)/Math.max(1,s.radius_km);i*=1-Us(s.intensity)*Math.exp(-2*a*a)}return Us(1-i)}var nu=new WeakMap;function t4(n){if(!nu.has(n)){let e=[];for(let t of n.events||[])if(t.kind==="white_inject")for(let i of t.effects||[])i.type==="sensor_quality"&&Number.isFinite(i.value)&&e.push({...i,start:Math.max(t.t,i.start??t.t),end:i.end??t.end??n.duration});nu.set(n,e)}return nu.get(n)}function n4(n,e,t,i,s){let r=1;for(let o of t4(n)){let{asset:l,sensor:c,region:f,pir:d}=o.target||{};s<o.start||s>=o.end||d||l&&l!==e.id||c&&c!==t&&!(e.sensor==="RF"&&c==="RF")||f&&z1(i,f)>f.radius_km||(o.operation==="set"?r=o.value:o.operation==="add"?r+=o.value:r*=o.value)}let a;for(let o of mi(n))if(!(o.asset!==e.id||o.kind!=="camera_pause")){if(s<(o.start??0))break;if(s<o.t){let l=o.art==="glare",c=o.art==="breakup",f=Math.min(o.t-(o.start??0),l?60:c?35:9),d=Mf(1-(o.t-s)/f);d>0&&(a=l?"glare":"breakup"),r*=1-(l?.82:c?.85:.24)*d;break}s>=o.end&&s<o.end+10&&(r*=1-.35*Mf(1-(s-o.end)/10))}return{interference:Us(1-r),disruption:a}}function B1(n,e,t,i,s,r=1){let a=cn((t||e).route,s),o=e4(n,a,s),l=Date.parse(n.epoch),c=Number.isFinite(l)?pr(l,s).dot(Wt(a.lat,a.lon).normalize()):1,f=1-Mf((c+.09)/.21),{interference:d,disruption:h}=n4(n,e,i,a,s),p=bs(i)==="SAR"?.94-.12*o:(1-.78*o)*(1-.41*f),m=Us((.98+.02*Us(r))*p*(1-.78*d));return{weather:o,interference:d,darkness:f,detail:m,...h?{disruption:h}:{}}}function H1(n,e,t){if(!n)return 0;let i=e.zoom*Math.max(1,4/(3*t)),s=i*t*.75,r=(h,p)=>Math.max(0,Math.min(1,p)-Math.max(0,h)),a=.5+e.x+(n.left-.5)*i,o=.5+e.y+(n.top-.5)*s,l=(n.right-n.left)*i,c=(n.bottom-n.top)*s;if(l<=0||c<=0)return 0;let f=r(a,a+l)*r(o,o+c)/(l*c),d=Math.max(l,c);return Us(f*(.64+.36*Mf(d/.45)))}var Sf=.12,iu=.16,i4=.98*(1-.78*Sf)*(1-.41*iu),s4=.98*(.94-.12*Sf);function V1({weather:n,darkness:e,interference:t,detail:i,disruption:s},r){return t||s||!(n<=Sf)?!1:bs(r)==="SAR"?i>=s4:r==="EO"&&e<=iu&&i>=i4}function G1({weather:n,interference:e,darkness:t,detail:i},s){let r=bs(s)==="SAR"?"Monochrome":t>.75?"Night":t>iu?"Twilight":"Daylight",a=n>.7?"Heavy cloud":n>.35?"Cloudy":n>Sf?"Haze":"Clear",o=e>.5?"Heavy static":e>.12?"Static":"";return[r,a,o,Math.round(i*100)+"% detail"].filter(Boolean).join(" \xB7 ")}var W1=new WeakMap,to=n=>Math.max(0,Math.min(1,n)),su=n=>n*n*(3-2*n);function Os(n){let e=n|0;return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function Il(n,e,t=!1){let i=document.createElement("canvas");return i.width=n,i.height=e,i.getContext("2d",{willReadFrequently:t})}var Ef;function r4(){if(Ef)return Ef;let n=512,e=Os(307),t=Float32Array.from({length:256*256},e);function i(c,f,d){let h=c*d,p=f*d,m=Math.floor(h),x=Math.floor(p),g=su(h-m),u=su(p-x),v=d-1,y=m&v,b=m+1&v,S=(x&v)<<8,M=(x+1&v)<<8;return(1-u)*((1-g)*t[S+y]+g*t[S+b])+u*((1-g)*t[M+y]+g*t[M+b])}let s=new Float32Array(n*n);for(let c=0;c<n;c++)for(let f=0;f<n;f++){let d=f/n,h=c/n,p=d+.135*i(d,h,4)+.025*i(d,h,16),m=h+.115*i(d+.5,h,4)+.03*i(d,h+.5,16),x=i(p,m,4)-.5,g=.52;for(let u=8;u<=256;u*=2)x+=(Math.abs(2*i(p,m,u)-1)-.38)*g,g*=.69;s[c*n+f]=x}let r=Il(n,n),a=r.createImageData(n,n),o=a.data,l=(c,f)=>s[(f&511)*n+(c&511)];for(let c=0;c<n;c++)for(let f=0;f<n;f++){let d=l(f,c),h=to(.63+.35*d+.55*(d-l(f-5,c-8))+.28*(l(f+1,c+2)-l(f-1,c-2))),p=4*(c*n+f);o[p]=102+151*h,o[p+1]=125+128*h,o[p+2]=151+101*h,o[p+3]=255*su(to((d+.21)*1.7))}return r.putImageData(a,0,0),Ef=r.canvas,Ef}function a4(n,e,t,i,s,r){let a=Os(r),o=Math.max(e,t)/1050;n.strokeStyle="#ddf0fb";for(let l=1;l<=3;l++){n.lineWidth=o*(.45+.34*l),n.globalAlpha=s*(.047+l*.024),n.beginPath();for(let c=0;c<950/l;c++){let f=o*l*(180+130*a()),d=(a()+i*f*.24/(e+45))%1*(e+45)-20,h=(a()+i*f/(t+70))%1*(t+70)-60,p=f*.045;n.moveTo(d,h),n.lineTo(d+p*.24,h+p)}n.stroke()}}function o4(n,e,t,i,s,r,a,o,l,c,f){if(r<.01)return;let d=Os(a),h=r*r;n.fillStyle="#14293c",n.globalAlpha=.43*h,n.fillRect(0,0,t,i);let p=Math.min(1,640/Math.max(t,i)),m=Math.max(1,Math.round(t*p)),x=Math.max(1,Math.round(i*p)),g=e.sky;(!g||g.canvas.width!==m||g.canvas.height!==x)&&(e.sky=g=Il(m,x),g.fillStyle=g.createPattern(r4(),"repeat")),g.clearRect(0,0,m,x);function u(y,b,S){let M=(d()+s*y)%1,E=(d()+s*y*.23)%1;g.save(),g.globalAlpha=S,g.scale(m/t,x/i),g.translate(o,l),g.scale(c/512,c*b/512),g.rotate(-.24),g.translate(512*M,512*E),g.fillRect(-1024,-1024,3072,3072),g.restore()}u(.009,.73,.8*r),u(.016,1.15,.9*h),u(.028,.41,.48*r),f&&(g.save(),g.globalCompositeOperation="source-atop",g.fillStyle="#102037",g.globalAlpha=.83*f,g.fillRect(0,0,m,x),g.restore()),n.globalAlpha=1,n.drawImage(g.canvas,0,0,t,i);let v=n.createLinearGradient(0,0,t*.23,i);v.addColorStop(0,"#e3eef0"),v.addColorStop(1,"#546d83"),n.globalAlpha=(.18*r+.13*h)*(1-.75*f),n.fillStyle=v,n.fillRect(0,0,t,i),r>.4&&a4(n,t,i,s,(r-.4)/.6,a)}var Tf;function l4(n,e,t,i,s,r,a,o,l){if(!Tf){let v=Os(101);Tf=Float32Array.from({length:65536},()=>{let y=v();return y*y*y})}let c=l?1:Math.min(1,1280/i,1024/s),f=Math.max(1,Math.round(i*c)),d=Math.max(1,Math.round(s*c)),h=e.film;(!h||h.canvas.width!==f||h.canvas.height!==d)&&(e.film=h=Il(f,d,!0),e.tones=new Uint8Array(f*d)),h.globalCompositeOperation="copy",h.drawImage(t,...r,0,0,f,d);let p=h.getImageData(0,0,f,d),m=p.data,x=e.tones,g=[],u=Math.imul(Math.floor(a*12),40503);for(let v=0;v<x.length;v++){let y=v*4;x[v]=m[y]*6+m[y+1]+m[y+2]>>3}for(let v=0;v<d;v++){let y=v*f,b=v%3?1:.91,S=o+Math.imul(v,38557);for(let M=0;M<f;M++){let E=y+M,R=E*4,_=x[E],A=Math.abs(_-x[M>1?E-2:E])+Math.abs(_-x[v>1?E-2*f:E]),P=Tf[S+M&65535],T=Tf[u+E&65535],I=Math.max(2,_*.96-24)+Math.min(164,A*1.14),N=l?Math.max(8,_*1.06-13)+Math.min(44,A*.45)+18*P+6*T:b*(I*(.51+1.45*P+.56*T)+27*P+11*T);P>.995&&T>.84&&N>295&&g.push(M,v),m[R]=m[R+1]=m[R+2]=N,m[R+3]=255}}h.putImageData(p,0,0),n.drawImage(h.canvas,0,0,i,s),n.save(),n.scale(i/f,s/d),n.fillStyle="#ffffff95";for(let v=0;v<g.length;v+=2)n.fillRect(g[v]-3,g[v+1],7,1),n.fillRect(g[v],g[v+1]-1,1,3);n.restore()}function c4(n,e,t,i,s){let r=.04+.96*s*s,a=Math.max(1,Math.round(t*r)),o=Math.max(1,Math.round(i*r)),l=n.small??(n.small=Il(a,o));return l.canvas.width!==a&&(l.canvas.width=a),l.canvas.height!==o&&(l.canvas.height=o),l.globalCompositeOperation="copy",l.imageSmoothingQuality="high",l.drawImage(e,0,0,a,o),l.canvas}function ru(n,e,t,i,s,r,a,o,l=!0){if(!a&&!o)return;let c=256;if(!e.snow){let m=Il(c,c),x=m.createImageData(c,c),g=Os(723);for(let u=0;u<x.data.length;u+=4){let v=255*g();x.data[u]=x.data[u+1]=x.data[u+2]=v,x.data[u+3]=255}m.putImageData(x,0,0),e.snow=n.createPattern(m.canvas,"repeat")}let f=Os(r^Math.imul(Math.floor(s*14),40503)),d=Math.floor(c*f()),h=Math.floor(c*f());n.save(),n.translate(-d,-h),n.fillStyle=e.snow,n.globalAlpha=.055*o+.52*a,n.fillRect(d,h,t,i);let p=Os(r);for(let m=0;l&&m<12*a;m++){let x=(p()+s*(.035+.06*p()))%1,g=1+Math.floor(i*a*.06*p()**3);n.globalAlpha=a*(.3+.65*p()),n.fillRect(d,h+Math.floor(x*(i+g))-g,t,g)}n.restore()}function d4(n,e,t,i,s,r,a){let o=Os(s),l=i*.056+o()*Math.PI*2,c=o()<.5?-1:1,f=e*(.5+c*(.365+.066*Math.sin(l))),d=t*(.26+.122*Math.cos(l*.81)),h=Math.min(e,t);n.save(),n.globalCompositeOperation="screen";function p(m,x,g,u,v){let y=n.createRadialGradient(m,x,0,m,x,g);for(let[b,S]of v)y.addColorStop(b,a?"#ffffff"+S.slice(7):S);n.fillStyle=y,n.globalAlpha=u*r,n.fillRect(m-g,x-g,2*g,2*g)}p(f,d,.64*Math.hypot(e,t),.94,[[0,"#fffffaff"],[.06,"#fff9dfee"],[.23,"#ffdfb498"],[.54,"#ffab7839"],[1,"#ef725400"]]);for(let[m,x,g]of[[1.39,.038,"#ffe2bb"],[1.86,.105,"#8bdfea"]])p(f+(.5*e-f)*m,d+(.5*t-d)*m,x*h,.18,[[0,g+"63"],[.75,g+"29"],[.88,g+"93"],[1,g+"00"]]);n.translate(f,d),n.rotate(c*.086),n.scale(1,.024),p(0,0,e*.59,.75,[[0,"#fffffaff"],[.21,"#fff3caca"],[1,"#ffc89600"]]),n.restore()}function f4(n,e,t,i,s,r,a){let o=Os(s);n.save();for(let l=0;l<5;l++){let c=i*(.54+.42*o())+o()*Math.PI*2,f=e*(.075+.38*o()),d=t*(.082+.19*l+.04*o()+.013*Math.sin(c)),h=e*(.23+.21*o()),p=Math.max(1,t*(.005+.012*o())),m=e*(.022+.044*o())*(l%2?-1:1),x=r*(.69+.23*Math.cos(c));n.globalAlpha=x,n.drawImage(n.canvas,f,d,h,p,f+m,d,h,p);let g=Math.max(1,t/600);n.fillStyle=a?"#171717":"#061526",n.fillRect(f-m,d+p,h*.83,g*2),n.fillStyle=a?"#eeeeee":"#c9f5ff",n.globalAlpha=x*.74,n.fillRect(f+m,d-g,h*.35,g),n.fillRect(f+m+h*.43,d-g,h*.12,g),n.fillRect(f+h*.62,d+p+g*3,h*.46,g)}n.restore()}function q1(n,e,{mode:t="EO",t:i=0,weather:s=0,zoom:r=1,x:a=0,y:o=0,seed:l=0,detail:c=1,interference:f=0,darkness:d=0,disruption:h,optical:p=!1}={}){t=bs(t);let{width:m,height:x}=n.canvas,g=e.videoWidth||e.width,u=e.videoHeight||e.height;if(!m||!x||!g||!u)return;let v=W1.get(n);v||W1.set(n,v={});let y=p?4:g,b=p?3:u,M=Math.max(m/y,x/b)*Math.min(6,Math.max(1,r)),E=y*M,R=b*M,_=Math.min(0,Math.max(m-E,(m-E)/2+m*a)),A=Math.min(0,Math.max(x-R,(x-R)/2+x*o));d=t==="SAR"?0:to(d);let P=!p&&c<.965?c4(v,e,g,u,to(c)):e,T=(P.videoWidth||P.width)/E,I=(P.videoHeight||P.height)/R,N=p?[0,0,g,u]:[-_*T,-A*I,m*T,x*I];n.save(),n.resetTransform(),n.globalAlpha=1,n.globalCompositeOperation="source-over",n.imageSmoothingEnabled=!0,t==="SAR"?l4(n,v,P,m,x,N,i,l,p):(n.globalCompositeOperation="copy",n.drawImage(P,...N,0,0,m,x),n.globalCompositeOperation="source-over",o4(n,v,m,x,i,to(s),l,_,A,E,d),n.globalAlpha=1);let D=to(f);D&&h==="glare"?(d4(n,m,x,i,l,D,t==="SAR"),ru(n,v,m,x,i,l,.06*D,d,!1)):D&&h==="breakup"?(f4(n,m,x,i,l,D*(2-D),t==="SAR"),ru(n,v,m,x,i,l,.58*D,d,!1)):ru(n,v,m,x,i,l,D,d),n.restore()}var h4={assign:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},fs=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${h4[n]}"/></svg>`,$n=(n,e,t=fs(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function p4(n,e){let t=s=>Qe(Math.ceil(s-e))+" left";if(n.complete)return"At base \xB7 Ready to assign";if(n.returning)return"Returning to base \xB7 "+t(n.returnAt);let i=n.pirId?n.pirId+" \xB7 ":"";return n.arrived?n.oneWay?i+"Single pass \xB7 "+n.name+" \xB7 "+t(n.passEnd):i+"Circling "+n.name:i+"To "+n.name+" \xB7 "+t(n.eta)}function X1(n,{source:e,sourceAsset:t,mode:i,shots:s=0,initialFraming:r,onExit:a,onShutter:o,onCycle:l,onTime:c,onSource:f,onEarth:d,onAssign:h}){let p=document.activeElement,m=document.createElement("section");m.className="wf-camera",m.tabIndex=-1,m.setAttribute("role","dialog"),m.setAttribute("aria-modal","true"),m.setAttribute("aria-label","Photo viewfinder"),m.innerHTML=`
    <canvas aria-label="Camera preview. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-bar">
      ${$n("exit","Back to globe (Esc)",fs("exit")+"<span>Map</span>")}
      ${$n("source","Choose another camera","<b></b><span></span>"+fs("source"))}
      ${d?$n("earth","View Earth through camera",fs("earth")+"<span>Earth</span>"):""}
      ${h?$n("assign","Assign PIR",fs("assign")+"<span>Assign</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-assignment" hidden>
      <div class="cam-flight"></div>
      <div class="cam-requirement" role="status" hidden></div>
    </div>
    <div class="cam-countdown" role="timer" aria-live="off" hidden>FLYBY IN <strong></strong></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${$n("slower","Slower playback")}
      ${$n("toggle","Play (P)",fs("play"))}
      ${$n("faster","Faster playback")}
      <span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${$n("plus","Zoom in (+)")}
      <div class="cam-scale">
        <input type="range" min="1" max="6" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical">
      </div>
      <span></span>
      ${$n("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Subjects">
      <div class="cam-glass">${$n("prev","Previous subject (\u2190)")}${$n("next","Next subject (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${$n("grid","Composition grid (G)")}
      ${$n("shutter","Take photo (Space)","<i></i>")}
      ${$n("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${fs("film")}<span></span></div>
    <div class="cam-empty" hidden>
      ${fs("iris")}
      <h2>No subjects in view</h2>
      <p></p>
      ${$n("switch","Switch cameras","Switch cameras"+fs("source"))}
    </div>
    <div class="cam-flash"></div>`;let x=$=>m.querySelector($),g=Object.fromEntries([...m.querySelectorAll("button")].map($=>[$.dataset.action,$])),u=x("canvas"),v=u.getContext("2d",{alpha:!1}),y=x("input"),b=x(".cam-grid"),S=x(".cam-empty"),M=x(".cam-hint"),E=x(".cam-scale"),R=x(".cam-countdown"),_=x(".cam-countdown strong"),A=x(".cam-assignment"),P=x(".cam-flight"),T=x(".cam-requirement"),I=($,L)=>{$.textContent!==L&&($.textContent=L)},N=x("[data-action=source] span"),D=kt(t)?Gn(t):null;D&&(N.dataset.flight=D+" \xB7 "+t.roster.type.split(" ")[0]);let H=D?[e,D,t.roster.type].join(" \xB7 "):e;g.source.title=H+" \xB7 Choose another camera",g.source.setAttribute("aria-label",g.source.title),I(x("[data-action=source] b"),i),x("[data-action=source] b").title=Xf(i),I(N,e),g.grid.setAttribute("aria-pressed","false"),n.append(m);let k=new Map,B=window.matchMedia("(pointer:coarse)").matches,Q=window.matchMedia("(prefers-reduced-motion: reduce)"),W={frame:null,t:0,weather:0,available:0,playing:!1,rate:1,shots:s},ae=1,ie=0,re=0,De=!1,Ue=null,K=()=>W.overview?W.earthZoom:ae;function fe(){Ue!==null&&(window.cancelAnimationFrame(Ue),Ue=null)}function X(){if(fe(),De||!W.frame)return;let{frame:$,t:L,conditions:C,seed:G,overview:se}=W,xe=se?{zoom:1,x:0,y:0}:{zoom:ae,x:ie,y:re},oe=se&&!W.inTransit?(C?.weather||0)*xt((W.earthZoom-1.5)/2,0,1):C?.weather,Oe=typeof $=="function",Te=Oe?$({...xe,width:u.width,height:u.height}):$;q1(v,Te,{mode:i,t:L,seed:G,...C,weather:oe,...xe,optical:Oe})}function j(){let $=m.clientWidth,L=m.clientHeight;if(!$||!L)return;let C=typeof W.frame=="function",G=C?2160*1620:1920*1080,se=Math.max(window.devicePixelRatio||1,C?1.5:1),xe=Math.min(se,Math.sqrt(G/($*L)),4096/Math.max($,L)),oe=Math.max(1,Math.round($*xe)),Oe=Math.max(1,Math.round(L*xe));u.width!==oe&&(u.width=oe),u.height!==Oe&&(u.height=Oe)}function te(){j(),X()}function he(){let $=W.overview;g.shutter.disabled=!!W.flyby||!!W.inTransit||!W.frame||!$&&(!W.available||ae<1.5);let L=$&&!W.inTransit?"Save Earth PNG (Space)":"Take photo (Space)";g.shutter.title=L,g.shutter.setAttribute("aria-label",L);let C=B?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Space to shoot";I(M,W.flight?.returning||W.flight?.complete?"Assign another PIR to fly again":W.inTransit&&W.flight?.arrived?"No subjects \xB7 Change speed or camera":W.inTransit?"Camera follows the flight":$?"Shutter saves Earth as a PNG":W.available?ae<1.5?"Zoom to 1.5\xD7 to take a photo":C:"")}function J(){he();let $=K(),L=W.overview?16:6;g.minus.disabled=$<=1,g.plus.disabled=$>=L;let C=!W.overview&&$<1.5?Math.min($,1.4):$;I(x(".cam-zoom span"),C.toFixed(1)+"\xD7"),y.max=String(L),y.value=C.toFixed(1),E.style.setProperty("--level",($-1)/(L-1)*100+"%"),u.classList.toggle("can-pan",!W.overview&&ae>1)}function de($){if(De)return;let L=W.playing,C=W.overview,G=K(),se=typeof W.frame=="function";W={...W,...$},se!==(typeof W.frame=="function")&&j();let{alias:xe,t:oe,rate:Oe,playing:Te,available:ze,frame:$e,secondsLeft:Me,interruption:Pe}=W,Fe=W.overview,je=W.inTransit,Ne=W.flight,Ke=Ne?.returning||Ne?.complete;if(A.hidden=!Ne||!$e,A.hidden||I(P,p4(Ne,oe)),T.hidden=A.hidden||!!Ke||!W.rule,!T.hidden){let{modes:we,minimum:ue}=W.rule,Ce=!we.includes(i),Se=we.map(Xf).join(" or "),ye=Ce?"Choose a camera with ":"";T.dataset.mismatch=String(Ce),I(T,Se?ye+Se+" \xB7 Min. "+Math.round(ue*100)+"% quality":"This PIR does not accept photos.")}if(g.assign&&(g.assign.hidden=!!W.interruption?.untilClose),m.classList.toggle("is-wide",!!Fe),g.earth){let we=!Fe||je?"Earth":ze?"Contact":h?"Transit":"Earth",ue=we==="Earth"?"View Earth through camera":we==="Contact"?"Frame contact":"Return to transit";g.earth.title=ue,g.earth.setAttribute("aria-label",ue),g.earth.hidden=!$e||!!Ke,g.earth.disabled=!!Fe&&!ze&&!h,I(x("[data-action=earth] span"),we)}if(I(x(".cam-condition"),$e&&W.conditions?G1(W.conditions,i):""),R.hidden=!(Me>0),R.hidden||I(_,uo(Me)),m.classList.toggle("is-waiting",!$e),m.classList.toggle("is-playing",!!Te),S.hidden=!!$e,g.switch.hidden=!!$e||!f,m.dataset.effect=Pe?.art||"",I(x(".cam-empty h2"),Pe?.title||"No subjects in view"),Pe){let we=uo(Pe.end-oe);I(x(".cam-empty p"),Pe.untilClose?Pe.detail:Pe.detail+"  \xB7  Returns "+Qe(Pe.end)+"Z  \xB7  "+we+" left")}else I(x(".cam-empty p"),"Use the time controls to change playback speed.");if(I(x(".cam-clock small"),Te?Oe<0?"Rewind":"Live":"Paused"),I(x(".cam-clock time"),Qe(oe)+" UTC"),I(x(".cam-time span"),Oe+"\xD7"),L!==Te){let we=Te?"Pause (P)":"Play (P)";g.toggle.title=we,g.toggle.setAttribute("aria-label",we),g.toggle.innerHTML=fs(Te?"pause":"play")}let Y=ze===1?"1 subject":ze+" subjects";I(x(".cam-subject small"),Ne?.complete?"At base":Ne?.returning?"Returning":je?Ne?.arrived?"On station":"Transit":Fe?"Earth view":Y),I(x(".cam-subject strong"),Fe?Y:ze?xe||"Unidentified subject":"No subject"),I(x(".cam-count span"),W.shots===1?"1 photo":W.shots+" photos"),g.prev.disabled=g.next.disabled=!$e||ze<(Fe?1:2),Fe!==C||G!==K()?J():he(),(!$e||Fe!==C)&&k.clear(),X()}function q($,L,C){if(W.overview){d($);return}let G=ae,se=ie,xe=re;ae=Number.isFinite($)?xt($,1,6):1;let oe=Math.min(.42,(ae-1)/2);ie=Number.isFinite(L)?xt(L,-oe,oe):0,re=Number.isFinite(C)?xt(C,-oe,oe):0,J(),!(ae===G&&ie===se&&re===xe)&&(typeof W.frame!="function"?X():Ue===null&&(Ue=window.requestAnimationFrame(()=>{Ue=null,X()})))}function Z($,L=0,C=0){if(W.overview){d($);return}let G=xt($,1,6)/ae;G!==1&&q($,L+(ie-L)*G,C+(re-C)*G)}function le(){g.shutter.disabled||(Ue!==null&&X(),Q.matches||x(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),o(u,{zoom:ae,x:ie,y:re}))}let pe={exit:a,assign:h,source:f,switch:f,earth:()=>d(),shutter:le,prev:()=>l(-1),next:()=>l(1),toggle:()=>c("toggle"),slower:()=>c("slower"),faster:()=>c("faster"),reset:()=>q(1,0,0),plus:()=>Z(Math.round((K()+(W.overview?1:.5))*10)/10),minus:()=>Z(Math.round((K()-(W.overview?1:.5))*10)/10),grid:()=>{b.hidden=!b.hidden,g.grid.setAttribute("aria-pressed",String(!b.hidden))}};m.addEventListener("click",$=>{let L=$.target.closest("button");!L||L.hidden||L.disabled||($.detail&&m.focus({preventScroll:!0}),pe[L.dataset.action]())}),y.addEventListener("input",()=>Z(y.valueAsNumber)),u.addEventListener("wheel",$=>{$.preventDefault();let L=u.getBoundingClientRect(),C=$.deltaY*($.deltaMode===1?16:$.deltaMode===2?L.height:1);Z(K()*Math.exp(-C*.003),($.clientX-L.left)/L.width-.5,($.clientY-L.top)/L.height-.5)},{passive:!1}),u.addEventListener("pointerdown",$=>{$.button!==0||k.size>=2||(m.focus({preventScroll:!0}),u.setPointerCapture($.pointerId),k.set($.pointerId,$))});let z=()=>{let[$,L=$]=k.values();return{cx:($.clientX+L.clientX)/2,cy:($.clientY+L.clientY)/2,distance:Math.hypot($.clientX-L.clientX,$.clientY-L.clientY)}};u.addEventListener("pointermove",$=>{if(!k.has($.pointerId))return;let L=z();k.set($.pointerId,$);let C=z(),G=u.getBoundingClientRect();if(W.overview){L.distance>1&&Z(W.earthZoom*C.distance/L.distance);return}let se=L.distance>1?xt(ae*C.distance/L.distance,1,6):ae,xe=(L.cx-G.left)/G.width-.5,oe=(L.cy-G.top)/G.height-.5;q(se,xe+(ie-xe)*se/ae+(C.cx-L.cx)/G.width,oe+(re-oe)*se/ae+(C.cy-L.cy)/G.height)});for(let $ of["pointerup","pointercancel","lostpointercapture"])u.addEventListener($,L=>k.delete(L.pointerId));function ke($){if($.target!==window&&$.target!==document.body&&$.target!==document&&!m.contains($.target)||($.stopPropagation(),$.metaKey||$.altKey||$.ctrlKey))return;if($.key==="Tab"){let G=[...m.querySelectorAll("button:enabled,input")].filter(xe=>xe.getClientRects().length),se=G.indexOf(document.activeElement);$.preventDefault(),G[se<0?$.shiftKey?G.length-1:0:(se+($.shiftKey?-1:1)+G.length)%G.length]?.focus();return}if($.key===" "&&$.target.tagName==="BUTTON"||$.target===y&&$.key.startsWith("Arrow"))return;if($.shiftKey&&!W.overview&&W.frame&&$.key.startsWith("Arrow")){$.preventDefault();let G=+($.key==="ArrowRight")-+($.key==="ArrowLeft"),se=+($.key==="ArrowDown")-+($.key==="ArrowUp");q(ae,ie+G*.025,re+se*.025);return}let L={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[$.key.toLowerCase()];if(!L)return;$.preventDefault();let C=g[L];C.disabled||!C.getClientRects().length||$.repeat&&!["plus","minus"].includes(L)||pe[L]()}let ve=new ResizeObserver(te);ve.observe(m),te(),q(r?.zoom,r?.x,r?.y),de({}),m.focus({preventScroll:!0}),window.addEventListener("keydown",ke,!0);function Ee(){if(De)return;De=!0,fe(),ve.disconnect(),window.removeEventListener("keydown",ke,!0),k.clear();let $=m.contains(document.activeElement);m.remove(),$&&p?.isConnected&&p.focus({preventScroll:!0})}return{update:de,dispose:Ee}}function au(n,e,t,i,s=.5){let r=n%96*Math.PI/48,a=r-(t?.69:1.18)+(s-.5)*Math.PI*2,o=e?76+3*Math.sin(r):(t?43:i?49:40)+5*Math.sin(r+s*5);return{azimuth:a,elevation:o*Math.PI/180}}var ou=["Top","Right","Bottom","Left"];function $1(n,e){let{azimuth:t,elevation:i}=au(n,e,!0),s=-Math.sin(t),r=-Math.sin(i)*Math.cos(t),a=[r,s,-r,-s],o=Math.max(...a),l=[0,1,2,3].filter(c=>a[c]>=.78*o);return{featureIndex:a.indexOf(o),accepted:l}}var zs=[-1,1],u4=.24,Ki=2106664,Qt=3160896,ln=6648694,ur=11449774,Qr=15656655,j1=9974085,Af=15637286,m4=13732644,lu=2179922,cu=3235188,du=11026474;function g4(n,e,t,i){let s=Math.cos(i),r=Math.sin(i),a=([p,m,x])=>[e+s*p+r*x,u4+m,t+s*x-r*p],o=p=>(m,x,g,u,v,y,b,S=0)=>p.box(m,...a([x,g,u]),v,y,b,S,i),l=o(n),c=o(n.lamps),f=(p,...m)=>n.face(p,...m.map(a)),d=(p,m,x,g,u=g,v=8)=>n.rod(p,a(m),a(x),g,u,v);function h(p,m,x,g,u){let[v,,y]=a([p,0,m]);n.shade(v,y,Math.hypot(x*s,g*r),Math.hypot(g*s,x*r),u)}return{box:l,light:c,face:f,rod:d,shade:h}}function no({rod:n,shade:e},t,i,s,r){for(let a of zs){let o=l=>[a*(i-l),s,t];n(Ki,o(r),o(.007),s,s,12),n(3620157,o(.007),o(0),s,s*.86,12),n(ur,o(0),o(-.003),s*.55,s*.49,10),n(ln,o(-.003),o(-.007),s*.26,s*.23,6),e(a*(i-r/2),t,r,s*1.4,.82)}}function fu({box:n,face:e,light:t},i,s,r,a,o,l,c){let f=i-.035,d=a-.036,h=s-.012,p=(u,v,y)=>[[-v+.025,u,y],[v-.025,u,y],[v,u,y-.03],[v,u,o],[-v,u,o],[-v,u,y-.03]],m=p(r,h,f),x=p(d,h-.012,f-l);for(let u=0;u<6;u++){let v=(u+1)%6;e([lu,c,3626341,lu,3494756,c][u],m[u],m[v],x[v],x[u])}n(c,0,r-.046,(f+o)/2,s*2,.093,f-o+.01),n(Qt,0,d+.003,(o+f-l)/2,s*2,.012,f-l-o+.02),n(c,0,a-.014,(o+f-l)/2,s*2+.004,.028,f-l-o+.024);let g=-Math.atan2(l,d-r);n(Qt,0,(r+d)/2,f-l/2+.002,.009,Math.hypot(d-r,l),.007,g),n(Ki,0,r-.048,f+.007,s*1.03,.069,.011);for(let u=-1;u<=1;u++)n(ln,0,r-.047+u*.018,f+.014,s*.98,.006,.004);n(Qt,0,r-.112,i-.023,s*2,.043,.046),n(Qr,0,r-.109,i+.001,.077,.019,.005);for(let u of zs)n(c,u*(h-.009),(r+d)/2,o+.008,.024,d-r,.022),n(Ki,u*s,r-.03,o+.047,.007,.012,.042),n(Qt,u*s,r+.039,f-.071,.066,.009,.014),n(ln,u*(s+.025),r+.052,f-.071,.021,.056,.023),t(16768160,u*s*.733,r-.051,f+.011,s*.305,.03,.016),n(Af,u*s*.942,r-.051,f+.01,.014,.031,.017)}function x4(n){let{box:e,shade:t}=n;t(0,0,.292,.657,.85),no(n,-.274,.18,.076,.051),no(n,.255,.18,.076,.051),e(Ki,0,.11,0,.246,.065,.762),e(Qr,0,.281,-.158,.354,.27,.507),e(j1,0,.307,-.158,.358,.104,.515),e(j1,0,.422,-.159,.351,.016,.51),e(Qr,-.065,.433,-.159,.043,.007,.51),e(Qr,0,.209,.093,.35,.118,.048),fu(n,.417,.176,.257,.416,.092,.092,Qr),e(Qt,0,.265,-.417,.006,.284,.007),e(Qt,0,.119,-.392,.36,.048,.055);for(let i of zs)e(Ki,i*.087,.314,-.417,.124,.099,.006),e(lu,i*.087,.314,-.422,.111,.085,.005),e(du,i*.157,.212,-.417,.025,.088,.013),e(Qr,i*.156,.226,-.425,.023,.021,.004),e(ln,i*.18,.214,-.118,.006,.009,.345),e(Qt,i*.175,.279,.066,.011,.249,.006),e(ln,i*.177,.251,.028,.01,.011,.037),e(Qt,i*.16,.122,-.009,.02,.028,.31)}function v4(n,e,t){let{box:i,shade:s,rod:r}=n,a=e?.82:.695,o=-a;s(0,0,.344,a*1.44,.81);for(let c of[.165,.381])no(n,o+c,.218,.092,.075);no(n,a-.19,.217,.092,.066),i(Qt,0,.14,0,.262,.079,a*1.93),i(ln,0,.197,0,.431,.027,a*1.91),fu(n,a,.207,.338,.522,a-.379,.039,t),i(t,0,.219,a-.211,.404,.062,.346),i(Qr,0,.537,a-.257,.228,.028,.15);for(let c=-2;c<=2;c++)i(ln,0,.553,a-.254+c*.023,.137,.006,.011);i(ln,0,.113,o+.027,.439,.039,.044);for(let c of zs)i(ln,c*.169,.127,.108,.054,.079,.266),i(ur,c*.198,.111,.108,.016,.013,.285),i(Ki,c*.168,.1,o+.061,.095,.137,.011),i(du,c*.161,.119,o+.004,.073,.028,.011),i(Af,c*.2,.119,o+.002,.015,.028,.012),i(Qt,c*.197,.263,a-.313,.036,.01,.115),i(ur,c*.205,.21,a-.313,.03,.013,.115);if(!e){i(13882052,0,.389,-.2,.44,.358,.95);for(let c=-6;c<=6;c++){let f=-.2+c*.069;i(ur,0,.57,f,.439,.006,.011);for(let d of zs)i(11252908,d*.22,.396,f,.009,.314,.011)}for(let c of zs){i(t,c*.226,.284,-.2,.007,.049,.94),i(ln,c*.223,.219,-.2,.01,.017,.953),i(ln,c*.098,.383,-.683,.012,.326,.012),i(Qt,c*.098,.301,-.69,.085,.009,.007);for(let f of[.251,.513])i(ur,c*.194,f,-.68,.06,.028,.01)}i(Qt,0,.389,-.678,.007,.356,.01);return}let l=c=>[0,.353,c];r(14080972,l(-.727),l(.318),.177,.177,20);for(let[c,f]of[[-.727,-1],[.318,1]])r(ur,l(c),l(c+f*.043),.177,.144,20),r(13028288,l(c+f*.043),l(c+f*.057),.144,.089,20);for(let c of[-.621,-.277,.079,.249])r(ln,l(c),l(c+.019),.181,.181,20);for(let c of zs)i(cu,c*.178,.355,-.201,.013,.042,1.044),i(ln,c*.191,.215,-.211,.018,.044,1.093),i(ln,c*.062,.354,-.795,.011,.392,.014);for(let c=0;c<6;c++)i(ur,0,.191+.061*c,-.801,.136,.011,.011);r(cu,[0,.504,-.448],[0,.552,-.448],.075,.075,12),i(ln,0,.542,-.659,.14,.019,.281)}function y4(n,e,t){let{box:i,rod:s,shade:r,light:a}=n,o=e?.274:.169,l=e?-.567:-.393,c=e?.44:.167,f=e?.633:.462,d=e?.224:.16;r(0,(l+c)/2,o*1.66,(c-l)*.78,.89),no(n,l+o*.72,o,e?.113:.066,o*.4),no(n,c-o*.71,o,e?.128:.083,o*.4),i(Qt,0,d*.64,(l+c)/2,1.12*o,d*.82,c-l),i(t,0,d+.026,(l+c)/2,o*1.86,.063,c-l),i(t,0,d+.082,l+o*.55,o*1.82,.087,o*1.09),i(Ki,0,d+.081,l,o*1.18,.064,.009);for(let p=-1;p<=1;p++)i(ln,0,d+.081+p*.016,l-.005,o*1.06,.006,.006);if(e){fu(n,.166,.196,.377,.572,-.19,.043,t),i(Qt,0,.275,-.016,.402,.056,.341);for(let p=0;p<6;p++)i(ln,0,.354,l+.046+p*.033,.311,.012,.016)}else{for(let p of zs){for(let m of[-.204,.079])i(Qt,p*.117,.315,m,.017,.227,.017);i(Qt,p*.117,.422,-.063,.019,.023,.314)}for(let p=0;p<6;p++)i(ln,0,.432,-.193+.052*p,.246,.014,.026);i(Ki,0,.241,-.099,.147,.041,.127),i(Ki,0,.289,-.161,.153,.117,.032,-.17),s(Qt,[0,.213,.051],[0,.298,.018],.014),s(Ki,[0,.298,.018],[0,.309,.014],.038)}let h=e?.57:.289;for(let p of zs)i(Qt,p*o*.573,(f+.038)/2,c,.026,f-.038,.04),i(ur,p*o*.573,f/2,c+.02,.011,f-.117,.009),i(Ki,p*o*.282,f*.536,c-.013,.013,f*.806,.018),a(16764808,p*o*.513,f-.023,c+.026,.028,.025,.013),e?(i(Qt,p*.245,.419,.494,.034,.133,.087),i(Af,p*.245,.479,.532,.052,.033,.074)):(i(ln,p*.087,.108,.21,.036,.146,.025),i(ln,p*.087,.047,.302,.036,.019,.196));i(Qt,0,f-.011,c,o*1.385,.023,.043),i(t,0,e?.485:.13,c+.051,h,.069,.054),i(Qt,0,e?.459:.103,c+.081,h,.015,.009),a(Af,0,e?.592:.454,e?-.125:-.157,.031,.04,.031)}function Qi(n,e,t,i,s=0){let r=g4(n,t,i,s),a=Math.abs(Math.round(29*t+19*i))%3;if(e==="van")return x4(r);if(e==="truck"||e==="tanker")return v4(r,e==="tanker",[cu,du,4290164][a]);if(e==="forklift"||e==="handler")return y4(r,e==="handler",[m4,12999973,15249721][a]);throw new RangeError("Unknown yard vehicle "+e)}var b4=[-1,1];function Y1(n,e,t){let i=(u,v,y)=>[e+u,v,t+y],s=(u,v,y,b,...S)=>n.box(u,e+v,y,t+b,...S),r=(u,v,y,b,S=b,M=6)=>n.rod(u,i(...v),i(...y),b,S,M),{face:a,smoothFace:o,bridge:l}=n,c=[[0,1],[-.7,.96],[-.93,.77],[-1,.08],[-1,-.11],[-.86,-.64],[-.5,-.92],[0,-1]];c.push(...c.slice(1,-1).reverse().map(([u,v])=>[-u,v]));let f;for(let[u,v,y,b,S,M]of[[-1.103,.473,.017,.022,16157476],[-.945,.468,.043,.056,16157476],[-.84,.461,.055,.069,1335925],[-.789,.456,.06,.071,15984845],[-.365,.431,.128,.153,15984845],[-.19,.427,.151,.171,15984845,!0],[-.167,.426,.154,.173,15984845],[.018,.418,.161,.18,15984845,!0],[.045,.418,.161,.18,15984845],[.295,.416,.161,.18,15984845,!0],[.316,.415,.161,.181,15984845],[.493,.385,.15,.091,15984845,"front"],[.525,.38,.143,.091,15984845],[.557,.38,.139,.091,1335925],[.801,.381,.116,.086,16157476],[.84,.381,.092,.065,16760387]]){let E=c.map(([R,_])=>i(y*R,v+b*_,u));f&&E.forEach((R,_)=>{let A=(_+1)%E.length,P=Math.min(_,E.length-1-_),T=M&&(P===2||M==="front"&&P<2);(T?a:o)(T?P===0?3561578:2113360:P===3?1335925:P===4?16157476:S,f[_],f[A],E[A],R)}),f=E}r(15984845,[0,.596,.316],[0,.476,.493],.009),r(2700347,[0,.381,.837],[0,.381,.89],.095,.043,12),r(16157476,[0,.381,.882],[0,.381,.958],.061,.012,12);function d(u,v){let y;for(let[b,S,M,E,R,_]of v){let A=[[.5,0],[.445,.62],[.236,1],[-.294,.51],[-.5,.09],[-.5,-.08],[-.3,-.2],[.29,-.39],[.46,-.36]].map(([P,T])=>i(u*b,S+T*R,M+P*E));y&&l(_,y,A),y=A}}for(let u of b4){d(u,[[0,.589,.117,.469,.051],[.19,.589,.117,.469,.051,15984845],[.95,.622,.114,.437,.044,15984845],[1.215,.633,.094,.388,.042,15984845],[1.283,.636,.088,.376,.04,1335925],[1.316,.637,.084,.369,.039,15984845],[1.463,.652,.073,.319,.032,16157476],[1.512,.659,.069,.249,.027,16760387],[1.544,.669,.064,.115,.016,16157476],[1.548,.676,.064,.018,.003,16157476]]),d(u,[[0,.493,-.894,.299,.024],[.322,.503,-.954,.212,.018,15984845],[.372,.505,-.97,.19,.014,1335925],[.479,.509,-1.005,.147,.012,16157476],[.516,.511,-1.014,.073,.009,16157476],[.52,.511,-1.013,.013,.002,16760387]]),r(10133140,[u*.21,.617,-.02],[u*1.21,.655,-.026],.004),r(11253943,[u*.135,.316,.211],[u*.923,.611,.224],.013,.009),r(15984845,[u*.135,.316,.211],[u*.825,.614,-.036],.012,.009),r(15984845,[u*.158,.417,.317],[u*.14,.47,.487],.011),s(11253943,u*.16,.378,.088,.013,.012,.046),s(16157476,u*.56,.649,.17,.074,.01,.08);for(let b=0;b<3;b++)s(2700347,u*(.137-b*.004),.388,.586+b*.039,.009,.053,.017);let v=u*.315,y;for(let[b,S,M,E]of[[-.765,.045,.028,.043],[-.56,.027,.064,.063],[-.01,.031,.083,.076],[.004,.016,.083,.093],[.53,.029,.081,.081],[.692,.058,.064,.066],[.795,.101,.027,.04],[.839,.13,.007,.013]]){let R=[[.75,1],[-.75,1],[-1,.66],[-1,.23],[-.86,-.47],[0,-1],[.86,-.47],[1,.23],[1,.66]].map(([_,A])=>i(v+M*_,S+E*A,b));y&&R.forEach((_,A)=>{let P=(A+1)%R.length;a(A===0?11253943:A===2||A===7?1335925:A===4||A===5?2700347:15984845,y[A],y[P],R[P],_)}),y=R}s(2700347,v,.113,.072,.095,.009,.729);for(let b=0;b<4;b++)s(11253943,v,.119,-.229+b*.18,.064,.004,.012);for(let b of[-.23,.369])r(15984845,[v,.11,b],[u*.106,.301,b*.79],.016),r(11253943,[v,.11,b],[-u*.098,.303,b*.79],.005),s(1335925,v,.122,b,.103,.025,.055);r(11253943,[v,.127,-.203],[v,.142,.303],.007),s(2700347,v,.042,-.781,.019,.142,.092,.17)}for(let u of[-.23,.369])r(11253943,[-.315,.123,u],[.315,.123,u],.013);let h;for(let[u,v,y,b]of[[.475,-1.137,-.62],[.593,-1.149,-.82,15984845],[.643,-1.152,-.852,1335925],[.665,-1.157,-.87,15984845],[.773,-1.146,-.94,16157476],[.796,-1.101,-.974,16760387]]){let S=[i(-.013,u,v),i(-.013,u,y),i(.013,u,y),i(.013,u,v)];h&&l(b,h,S),h=S}a(16760387,...h);for(let u=0;u<3;u++){let v=.22+u*2*Math.PI/3,y=Math.sin(v),b=Math.cos(v),S;for(let[M,E,R,_]of[[.042,0,.01],[.137,.011,.026,2700347],[.209,.014,.021,2700347],[.231,.011,.018,15984845],[.245,.005,.009,16157476]]){let A=(T,I)=>i(y*M+b*I,.381+b*M-y*I,T),P=[A(.87,E-R),A(.87,E+R),A(.879,E+R),A(.879,E-R)];S&&l(_,S,P),S=P}a(16157476,...S)}let p=1.68,m=1.51,x=-3.34,g=[9988164,11699809,10055248,12028513,8874069];s(2700347,p,.061,(x+m)/2,.335,.149,m-x);for(let u=0;u<49;u++)s(g[u%5],p,.139,x+(u+.5)*(m-x)/49,.388,.042,.094);s(11253943,p,.193,x+.349,.395,.043,.823,.12);for(let u=0;u<9;u++)s(2700347,p,.259-u*.011,x+.002+u*.09,.361,.009,.021,.12);for(let u of[x+.12,-1.76,-.81,.916,m-.13])r(2700347,[p+.157,-.12,u],[p+.157,.294,u],.036),r(15984845,[p+.157,.29,u],[p+.157,.314,u],.038);s(2700347,.991,.062,.988,1.01,.127,.327);for(let u=0;u<10;u++)s(g[(u+2)%5],.54+u*.1,.139,.988,.095,.042,.362);s(2700347,.594,.062,.086,.242,.127,1.452);for(let u=0;u<15;u++)s(g[u%5],.594,.139,-.591+u*.096,.281,.042,.092);for(let u of[-.512,.606]){r(11253943,[.559,.16,u],[.559,.199,u],.014),r(11253943,[.559,.2,u-.052],[.559,.2,u+.052],.011);let v=u*.814;r(11253943,[.315,.081,v],[.315,.125,v],.011),r(14072445,[.315,.111,v],[.448,.105,u*.93],.006),r(14072445,[.448,.105,u*.93],[.559,.198,u],.006)}}var Dt=[-1,1];function Pl({box:n,face:e,rod:t,shade:i,lamps:s,glow:r},a,o,l,c,f,d,h,p=!1){let m=.24+f,x=m+.21*c,g=o+c/2;i(a,o,l*.84,c*.93,.79),n(d,a,.24+f/2,o,l,f,c),n(3753290,a,.24+.05,o,l+.03,.1,c+.03);let u=Math.atan(.42);for(let v of Dt){let y=a+v*l/2;e(d,[y,m,o-c/2],[y,x,o],[y,m,o+c/2]);for(let M=0;M<12;M++)n(10003618,y,m-f*.48,o-c/2+c*M/12,.023,f*.93,.012);n(h,a,m+c*.105,o+v*c/4,l+.13,.041,c*.55+.05,v*u),p&&(n(9974085,a+l*.225,m+c*.105+.025,o+v*c/4,l*.25,.008,c*.55+.05,v*u),n(15854038,a+l*.175,m+c*.105+.031,o+v*c/4,l*.05,.006,c*.55+.05,v*u));for(let M=0;M<=20;M++){let E=a-l/2+l*M/20,R=p&&M>=12&&M<=17?9974085:h;n(R,E,m+c*.105+.024,o+v*c/4,.017,.018,c*.55+.05,v*u)}t(10003618,[a-l/2-.08,m-.02,o+v*(c/2+.04)],[a+l/2+.08,m-.02,o+v*(c/2+.04)],.024),t(10003618,[y,.24,g],[y,m,g],.024);let b=Math.min(.194,f*.209),S=m-b*.64;n(3753290,a,S,o+v*(c/2+.005),l*.94,b,.022);for(let M=0;M<10;M++){let E=a+l*(M-4.5)*.092,R=o+v*(c/2+.018);p&&(M===2||M===3||M===7)?s.box(12687459,E,S,R,l*.083,b*.72,.01):n(M%3===0?5403003:2377045,E,S,R,l*.083,b*.72,.01)}for(let M of Dt)n(10003618,y+v*.061,m+c*.105,o+M*c/4,.028,.062,c*.55+.06,M*u);n(3753290,y+v*.015,m+c*.052,o,.034,c*.116,c*.249);for(let M=0;M<4;M++)n(10003618,y+v*.036,m+M*c*.029,o,.04,c*.013,c*.232,0,0,-v*.34)}n(10003618,a,x+.034,o,l+.16,.032,.09),n(3753290,a-l*.11,.24+f*.35,g+.015,l*.53,f*.7,.03);for(let v=0;v<10;v++)n(6386809,a-l*.11,.24+f*(.035+v*.067),g+.034,l*.49,f*.058,.02);n(p?9974085:3753290,a+l*.316,.24+f*.316,g+.02,l*.155,f*.63,.04),n(2377045,a+l*.316,.24+f*.45,g+.046,l*.117,f*.19,.012),s.box(16764290,a+l*.316,.24+f*.68,g+.061,.135,.035,.047),n(3753290,a+l*.316,.24+f*.713,g+.052,.164,.026,.088),r(a+l*.316,g+.115,l*.224,.403,.23),t(3753290,[a-l*.34,m,o-c*.24],[a-l*.34,x+.18,o-c*.24],.052),t(10003618,[a-l*.34,x+.16,o-c*.24],[a-l*.34,x+.2,o-c*.24],.078)}function hu({box:n,rod:e,shade:t,lamps:i,face:s,glow:r,strip:a},o,l,c,f,d){let h=.24+f,p=l+.91,m=c/d,x=7768201,g=4743015,u=9543838;t(o,l,c*.76,1.46,.91),n(x,o,.24+f/2,l-.88,c,f,.06),n(4541257,o,.24+.009,l,c,.018,1.82),n(x,o,h-.165,p-.036,c,.33,.072);for(let v=0;v<=d;v++){let y=v===0?1:v===d?-1:0,b=o-c/2+(v+y*.054)*m,S=m*(y?.108:.216);n(x,b,.24+f*.5,p-.059,S,f,.114);for(let M of Dt)n(u,b+M*S*.25,.24+f*.5,p+.013,.018,f,.028);n(6841953,b,.24+.091,p-.067,S+.012,.182,.189)}for(let v=0;v<=d*12;v++){let y=o-c/2+c*v/(d*12);n(v%4?6649723:g,y,.24+f*.5,l-.914,.024,f,.013)}for(let v of Dt){let y=o+v*c/2;n(x,y-v*.035,.24+f*.5,l,.07,f,1.82),n(6841953,y,.24+.091,l,.05,.182,1.86),s(x,[y,h,l-.91],[y,h+.186,l],[y,h,l+.91]);for(let M=-10;M<=10;M++){let E=.185*(1-Math.abs(M)/11);n(M%4?u:g,y,.24+(f+E)/2,l+M*.085,.024,f+E,.019)}let b=v*Math.atan(.205),S=l+v*.48;n(g,o,h+.088,S,c+.112,.041,.984,b);for(let M=0;M<=d*14;M++){let E=o-c/2+c*M/(d*14);n(M%7?6584705:10003618,E,h+.114,S,.014,.022,.982,b)}for(let M=0;M<d;M++){let E=o-c/2+m*(M+.5);n(3753290,E,h+.129,S,m*.69,.042,.427,b);for(let R=-2;R<=2;R++)n(R===1?7837597:10270393,E+R*m*.131,h+.155,S,m*.115,.018,.391,b)}n(3753290,o,h-.02,l+v*.963,c+.122,.075,.063),e(10003618,[y,.24,p+.04],[y,h,p+.04],.028)}n(10003618,o,h+.208,l,c+.143,.046,.105);for(let v=0;v<d;v++){let y=o-c/2+m*(v+.5),b=f-.358,S=v===1?b*.64:.01;if(n(1846320,y,.24+(b+S)/2,p+.014,m*.79,b-S,.042),v===1){for(let E of Dt){let R=y+E*m*.316;n(3753290,R,.24+.477,l,.05,.954,1.74),a(14194738,R,.24+.02,l,.034,1.655),n(3753290,y+E*.277,.24+.161,p-.349,.044,.322,.275)}n(10845010,y,.24+.321,p-.346,.71,.048,.297),n(12877368,y+.171,.24+.417,p-.326,.224,.148,.186),n(8934707,y+.171,.24+.473,p-.326,.236,.027,.197),i.box(16766623,y,.24+.605,p-.613,.526,.022,.035),r(y,p-.137,.55,.544,.3,.24+.023)}for(let E=0;E<12;E++)n(E%3?6845561:8358539,y,.24+S+(b-S)*(E+.5)/12,p+.044,m*.734,(b-S)/13,.016);n(3753290,y,.24+S+.019,p+.056,m*.739,.04,.021),a(9867910,y,.24+.02,p+.108,m*.77,.212);for(let E of Dt)a(14194738,y+E*m*.357,.24+.022,p+.108,.028,.212);for(let E of Dt){let R=y+E*m*.4;n(g,R,.24+b/2,p+.053,.056,b,.079),n(14194738,R,.24+.125,p+.104,.079,.25,.055)}n(9980214,y,h-.342,p+.042,m*.88,.104,.15),n(3753290,y,h-.157,p+.014,m*.949,.194,.036);for(let E=0;E<6;E++)n(E%3?2377045:6520967,y+m*(E-2.5)*.155,h-.155,p+.036,m*.142,.149,.016);i.box(16765322,y,h-.359,p+.125,.242,.033,.02),r(y,p+.175,m*.545,.435,.292,.24+.024),n(3753290,y,h-.324,p+.135,.28,.032,.083);let M=y-.363*m;e(3753290,[M,h,l-.72],[M,h+.246,l-.72],.067),e(10003618,[M,h+.217,l-.72],[M,h+.301,l-.72],.108,.078,12),n(3753290,y,h+.285,l,m*.548,.136,.161);for(let E of Dt)for(let R=0;R<3;R++)n(u,y,h+.244+R*.04,l+E*.095,m*.54,.015,.057,E*.34);n(g,y,h+.363,l,m*.59,.035,.266),n(u,y,h+.389,l,m*.603,.018,.267)}}function Z1({shade:n,box:e,lamps:t,strip:i,glow:s,face:r},a,o,l,c,f){let d=o+c/2,h=f+.23;n(a,o,l*.787,c*.932,.8,.243),e(7371129,a,.23+f/2,o,l,f,c);let p=Math.max(1,Math.round(l/1.51)),m=l/p;for(let x=0;x<p;x++){let g=a-l/2+(x+.5)*m;for(let u of Dt){let v=o+u*c/2;r(9016213,[g-m/2,h,v],[g,h+.158,v],[g+m/2,h,v]),e(x%3?5464426:6516076,g+u*m*.25,h+.078,o,m*.525,.062,c+.147,0,0,-u*.204),e(8426904,g+u*.229,h+.157,o,.133,.037,c*.79,0,0,-u*.204);for(let y=-2;y<=2;y++)e(3753290,g+u*.229,h+.177,o+y*c*.158,.139,.018,.017,0,0,-u*.204)}e(10003618,g,h+.175,o,.057,.029,c+.172),e(3753290,g-m*.5,.829,d+.044,.044,1.192,.064),e(3753290,g,.68,d+.021,m*.744,.912,.048),e(x%4?5463649:2699829,g,.668,d+.055,m*.69,.876,.026),e(4409419,g,1.166,d+.163,m*.989,.082,.371),t.box(15119997,g,1.124,d+.278,.286,.021,.046),i(9801080,g,.236,d+.272,m*.829,.53),s(g,d+.339,m*.55,.514,.241,.24)}}function pu({box:n,rod:e,shade:t,lamps:i},s,r){t(s,r,1.33,.92,.8,.241);for(let c of Dt)for(let f of Dt)n(3753290,s+c*.56,.367,r+f*.394,.266,.257,.279),e(10376247,[s+c*.56,.475,r+f*.394],[s+c*.273,1.79,r+f*.248],.112,.081,5);n(10376247,s,1.794,r,1.239,.226,.934),e(3753290,[s,1.904,r],[s,2.094,r],.414,.391,16),n(8159351,s,2.281,r-.276,.866,.482,1.128),n(3753290,s,2.233,r-.782,.956,.612,.391);let l=s+.456;n(12236201,l,2.502,r+.235,.373,.495,.517),n(2377045,l,2.56,r+.245,.389,.246,.535),n(10266017,l,2.756,r+.296,.437,.058,.694),n(3753290,l,2.421,r+.251,.411,.044,.581);for(let c of Dt)for(let f of[-.015,.236,.506])n(13026745,l+c*.188,2.562,r+f,.026,.246,.022);n(13026745,l,2.562,r+.514,.018,.246,.019),n(3753290,s,2.068,r-.368,1.318,.071,1.419);for(let c of Dt){let f=s+c*.631,d=c===1?-.096:.29;for(let h=0;h<5;h++)n(12745030,f,2.215,r-1.037+h*(d+1.037)/4,.018,.244,.018);for(let h of[2.23,2.335])n(12745030,f,h,r+(d-1.037)/2,.018,.018,d+1.037);for(let h=0;h<6;h++)n(3753290,s+c*.445,2.291,r-.498+h*.067,.027,.243,.031)}for(let c=-4;c<=4;c++)n(6254956,s+c*.079,2.552,r-.783,.044,.031,.277);for(let c of Dt){let f=s+c*.186;e(12745030,[f,2.37,r-.48],[f,3.632,r-.242],.046),e(10376247,[f,3.632,r-.242],[f,2.21,r+.311],.044),e(2304814,[f,3.632,r-.242],[f,3.917,r+2.81],.012),e(2304814,[f,3.632,r-.242],[f,2.479,r-.912],.016);let d=(h,p)=>[f,2.284+h*.18+p*.123,r+.318+h*.277-p*.077];for(let h of Dt)e(12745030,d(0,h),d(9,h),.033);for(let h=0;h<9;h++){let p=h%2?1:-1;e(10376247,d(h,p),d(h+1,-p),.024,.024,5),c===1&&e(10376247,d(h,p),[s-.186,...d(h,p).slice(1)],.025)}e(2304814,[f,3.903,r+2.812],[s+c*.057,1.56,r+2.812],.01)}n(10376247,s,3.933,r+2.811,.446,.226,.209);for(let c of Dt){let f=s+c*.227,d=s+c*.268;e(3753290,[f,3.921,r+2.811],[d,3.921,r+2.811],.116,.116,16),e(14194738,[d,3.921,r+2.811],[d+c*.017,3.921,r+2.811],.053,.053,12)}i.box(16749637,s,4.083,r+2.811,.073,.085,.079),n(3753290,s,1.558,r+2.812,.194,.207,.146),e(14194738,[s,1.448,r+2.812],[s,1.299,r+2.812],.049,.033)}function w4({box:n,rod:e},t,i,s){for(let a of Dt){for(let o of Dt)e(2699830,[t+.105*a,2.985,i+.147*o],[t+.045*a,s,i+.072*o],.007,.007,5);e(3753290,[t-.052,s,i+a*.063],[t+.052,s,i+a*.063],.058,.058,12),n(14194738,t+a*.063,s-.012,i,.027,.147,.253);for(let o of Dt)e(2304814,[t+a*.074,s,i+o*.065],[t+a*.086,s,i+o*.065],.022)}n(3753290,t,s-.102,i,.142,.048,.166),e(10003618,[t,s-.122,i],[t,s-.179,i],.029);let r=[t,s-.169,i];for(let a=0;a<=12;a++){let o=Math.PI*(.38+a*.146),l=[t,s-.254+.069*Math.sin(o),i+.069*Math.cos(o)];e(3753290,r,l,.023,a>10?.009:.024),r=l}}function J1(n,e){let{box:t,rod:i,shade:s,face:r,lamps:a}=n,o=13855279,l=15967048,c=9977123;for(let d of Dt){let h=d*1.465;s(e,h,.87,.276,.89),t(3753290,e,.415,h,1.198,.133,.194),t(o,e,.496,h,1.127,.088,.21);for(let m of Dt){let x=e+m*.439,g=e+m*.148,u=m*Math.atan(.291/2.313);for(let y of Dt){let b=x+y*.087;i(2304814,[b,.378,h-.113],[b,.378,h+.113],.076,.076,12),i(10003618,[b,.378,h+d*.112],[b,.378,h+d*.124],.038)}let v=(x+g)/2;t(o,v,1.685,h,.125,2.334,.139,0,0,u);for(let y of Dt)t(y===d?l:c,v,1.685,h+y*.079,.166,2.334,.026,0,0,u);t(c,x,.567,h,.222,.095,.219),i(o,[x,.657,h],[e-m*.26,1.876,h],.026,.026,5),i(l,[e+m*.26,1.876,h],[e-m*.148,2.823,h],.023,.023,5),i(o,[e+m*.202,2.344,h],[g,2.84,h-d*.421],.047,.047,6)}t(c,e,1.883,h,.69,.105,.163),t(3753290,e,2.813,h,.646,.089,.307),t(o,e,2.892,h,.501,.119,.336);let p=e+d*.185;t(c,p,2.902,0,.124,.066,3.633),t(o,p,3.176,0,.115,.079,3.633),t(l,p,3.222,0,.138,.025,3.664);for(let m=0;m<16;m++){let x=-1.792+m*.224,g=m%2?3.157:2.921,u=m%2?2.921:3.157;i(o,[p,g,x],[p,u,x+.224],.029,.029,5),m%4===0&&t(c,p,3.04,x,.083,.253,.04)}t(3753290,e+d*.281,2.871,0,.193,.037,3.635);for(let m=-5;m<=5;m++)t(l,e+d*.374,2.983,m*.353,.016,.219,.016);for(let m of[2.987,3.088])t(l,e+d*.374,m,0,.016,.018,3.552);t(o,e,3.035,d*1.794,.511,.339,.054),t(c,e,3.035,d*1.827,.397,.224,.016);for(let m=-1;m<=1;m++){let x=d*1.839,g=e+m*.114;r(16368981,[g-.078,2.947,x],[g-.016,2.947,x],[g+.081,3.122,x],[g+.019,3.122,x])}a.box(16768409,e,2.845,d*1.753,.124,.044,.079)}let f=e+.352;t(o,f,2.557,-1.09,.343,.146,.421),t(2377045,f,2.721,-1.09,.319,.196,.402);for(let d of Dt)for(let h of Dt)t(l,f+d*.156,2.72,-1.09+h*.197,.028,.21,.028);t(15523782,f,2.831,-1.09,.397,.052,.469);for(let d of Dt)t(10003618,e+d*.076,1.715,-1.595,.024,2.61,.024);for(let d=0;d<20;d++)t(10003618,e,.51+d*.13,-1.595,.166,.012,.018);for(let[d,h]of[[.79,1.686],[-.33,2.185]]){t(3753290,e,3.266,d,.562,.092,.481),t(o,e,3.376,d-.098,.419,.149,.205),i(3753290,[e-.182,3.381,d+.118],[e+.182,3.381,d+.118],.084,.084,12);for(let p=-5;p<=5;p++){let m=e+p*.031;i(10003618,[m-.011,3.381,d+.118],[m+.011,3.381,d+.118],.088,.088,12)}for(let p=-2;p<=2;p++)t(c,e+p*.067,3.455,d-.098,.038,.014,.126);for(let p of Dt)t(c,e+p*.203,3.379,d+.118,.046,.19,.183);w4(n,e,d,h)}}function uu({box:n,rod:e,shade:t,lamps:i,strip:s},r,a,o){let l=.48*o+.114;t(r,a,l*.78,.615,.9),n(10395024,r,.285,a,l,.09,.748),n(3753290,r,.355,a,l-.048,.052,.595);for(let c=0;c<o;c++){let f=r+(c-(o-1)/2)*.48;n(5795954,f,.68,a,.465,.61,.55),n(11647668,f,.995,a,.484,.046,.582);for(let d of Dt)n(10990507,f+d*.11,.674,a+.283,.207,.558,.022),n(3753290,f+d*.027,.655,a+.305,.014,.111,.02),n(8688526,f+d*.207,.625,a-.295,.031,.475,.054);for(let d=0;d<7;d++)n(3754829,f-.11,.46+d*.034,a+.295,.158,.017,.009),n(9411993,f-.11,.47+d*.034,a+.305,.172,.016,.04,.27);n(3753290,f+.098,.812,a+.3,.162,.086,.019),i.box(9295267,f+.062,.814,a+.314,.024,.025,.012),n(14194738,f+.124,.814,a+.314,.046,.024,.012),e(6649715,[f,1.017,a],[f,1.041,a],.203,.198,20),e(1846063,[f,1.04,a],[f,1.043,a],.179,.179,20);for(let d=0;d<6;d++){let h=d*Math.PI/3;n(5860203,f+.103*Math.sin(h),1.05,a+.103*Math.cos(h),.062,.011,.131,0,h+.23)}e(10003618,[f,1.041,a],[f,1.069,a],.052,.037,10);for(let d=-4;d<=4;d++){let h=d*.039;n(9083030,f+h,1.076,a,.008,.009,2*Math.sqrt(.184**2-h*h))}for(let d of Dt)n(3753290,f,1.073,a+d*.061,.358,.011,.013);s(12822358,f,.331,a+.333,.431,.025)}for(let c of Dt){let f=r+c*(l/2-.048);e(14194738,[f,.327,a+.328],[f,.601,a+.328],.036,.033),e(3753290,[f,.491,a+.328],[f,.548,a+.328],.037)}}function K1({box:n,rod:e,shade:t,lamps:i},s,r){let c=(f,d,h)=>[s+Math.cos(f*Math.PI/8)*d,h,r+Math.sin(f*Math.PI/8)*d];t(s,r,1.367,1.24,.86,.24),e(9210494,[s,.23,r],[s,.31,r],.895,.875,28),e(5861489,[s,.31,r],[s,1.559,r],.095,.095,12);for(let f=0;f<16;f++){let d=c(f,.781,1.848);if(e(5861489,d,c(f+1,.781,1.848),.053,.053,5),e(10003618,d,c(f,.781,2.044),.014,.014,5),e(14194738,c(f,.781,2.044),c(f+1,.781,2.044),.015,.015,5),f%2)continue;let h=c(f,.619,.307),p=c(f,.518,1.849);e(5861489,h,p,.058,.045,6),e(3753290,h,c(f,.619,.396),.097,.097,6),e(10003618,h,c(f+2,.518,1.849),.019,.019,5),e(5861489,p,c(f+2,.619,.307),.017,.017,5),e(5861489,p,d,.043,.043,6)}for(let[f,d,h,p,m]of[[1.405,.466,.119,.661,12174784],[1.871,.836,.661,.661,12174784],[2.707,.036,.704,.704,4356219],[2.743,.206,.704,.094,7704716],[2.949,.069,.094,.094,5861489],[3.018,.029,.142,.123,10003618],[2.293,.161,.664,.664,4356219],[2.48,.036,.664,.664,4356219]])e(m,[s,f,r],[s,f+d,r],h,p,32);for(let f=0;f<16;f++)e(10003618,c(f,.683,2.75),c(f,.111,2.951),.014,.014,5);for(let f of Dt)n(5861489,s+f*.083,1.175,r+.839,.018,1.757,.024);for(let f=0;f<14;f++)n(10003618,s,.367+f*.123,r+.843,.183,.016,.017);i.box(16741170,s,3.084,r,.051,.077,.051)}function Rf({box:n,rod:e,shade:t,lamps:i,glow:s},r,a,o=1){let l=a+o*.38;t(r,a,.181,.177,.74),e(8947320,[r,.235,a],[r,.393,a],.087,.073),e(6781307,[r,.39,a],[r,1.892,a],.031,.02),e(10003618,[r,1.845,a],[r,1.994,l],.018),n(3753290,r,1.994,l,.226,.059,.285,-o*.168),i.box(16768920,r,1.961,l,.189,.023,.244,-o*.168),s(r,l+o*.243,.818,.742,.26,.247)}function Q1({face:n,box:e,rod:t,lamps:i,shade:s}){let p=[-1,1],m=[[-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],[-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],[.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],[1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],[2.035,.014,-.285,.218]],x=[[.48,.48,1,6959145],[.54,.72,.85,8467498],[.66,.89,.63,9911857],[.805,.967,.42,11553846],[.884,.989,.31,2503479],[.934,1,.25,5399145],[1.095,1,.12,6386041],[1.242,1,0,2503479],[1.286,1.015,0,10069410]],g=m.map(([P,T,I,N])=>x.map(([D,H,k])=>[P+I*k,D+N*(1-k),T*H])),u=([P,T,I])=>[P,T,-I],v=(P,T,I)=>P.map((N,D)=>N+(T[D]-N)*I);for(let P of p){let T=P===1?g:g.map(D=>D.map(u)),I=(D,H,k,B,Q)=>P===1?n(D,H,k,B,Q):n(D,k,H,Q,B);for(let D=1;D<T.length;D++){let H=T[D-1],k=T[D];for(let W=1;W<x.length;W++){let ie=function(re,De,Ue,K,fe,X=.002){function j(te,he){let J=v(v(H[W-1],k[W-1],te),v(H[W],k[W],te),he);return J[2]+=P*X,J}I(re,j(De,Ue),j(De+K,Ue),j(De+K,Ue+fe),j(De,Ue+fe))},ae=x[W-1][3];if(I(ae+D%3*131586,H[W-1],k[W-1],k[W],H[W]),!(W<3||W===5||W===8)&&(ie(4341048,0,0,.018,1),ie(W<5?7484201:4412508,0,0,1,.045),(D+3*W+P)%7===0&&D<11&&(ie(4538172,.13,.1,.72,.78,.005),ie(W<5?12279876:9016466,.15,.14,.68,.7,.008),ie(10858412,.15,.81,.68,.035,.01)),W===7&&D<12)){let re=.13+D*7%11*.058;ie(8671549,re,.35,.04,.65,.005),ie(9921611,re+.05,.71,.028,.29,.005),ie(2503479,.29,.67,.31,.18,.009)}}let B=H.at(-1),Q=k.at(-1);t(2503479,B,Q,.022,.022,6),(D%2||D>8)&&t(10858412,B,[B[0],B[1]+.139,B[2]],.009,.009,5);for(let W of[.075,.14])t(W>.1?14211530:10858412,[B[0],B[1]+W,B[2]],[Q[0],Q[1]+W,Q[2]],.007,.007,5);P===1&&(n(6911607,u(B),B,Q,u(Q)),n(2503479,H[0],u(H[0]),u(k[0]),k[0]))}let N=P===1?T.at(-1):T[0];for(let D=1;D<N.length;D++)n(x[D-1][3],N[D-1],u(N[D-1]),u(N[D]),N[D])}e(14211530,.32,1.475,0,1.22,.38,.802),e(5399145,.32,1.325,0,1.24,.078,.817),e(2503479,.39,1.665,0,1.24,.048,.974),e(14211530,.39,1.7,0,1.25,.041,.982);function y(P,T,I,N){return[[T,P,-I+.119],[T,P,I-.119],[T-.119,P,I],[N+.071,P,I],[N,P,I-.071],[N,P,-I+.071],[N+.071,P,-I],[T-.119,P,-I]]}let b=y(1.718,.884,.361,-.026),S=y(1.803,.884,.361,-.026),M=y(1.974,.956,.397,-.048),E=y(1.974,1.017,.449,-.094),R=y(2.014,1.017,.449,-.094),_=y(2.029,1.008,.44,-.085),A=[4,1,5,1,4,1,5,1];for(let P=0;P<8;P++){let T=(P+1)%8;for(let[N,D,H]of[[b,S,14211530],[M,E,2503479],[E,R,14211530],[R,_,10858412]])n(H,N[P],D[P],D[T],N[T]);n(7832705,[.45,2.029,0],_[T],_[P]),t(14211530,_[P],_[T],.011,.011,5);let I=(N,D)=>v(v(S[P],S[T],N),v(M[P],M[T],N),D);for(let N=0;N<A[P];N++){let D=(H,k)=>I((N+H)/A[P],k);if(n([2638672,3166300,2178377][(P+N)%3],D(0,0),D(0,1),D(1,1),D(1,0)),t(14211530,D(0,0),D(0,1),.011,.011,5),t(2503479,D(.083,0),D(.083,1),.005,.005,4),P===0){let H=(k,B)=>{let Q=D(k,B);return Q[0]+=.006,Q};t(2503479,H(.3,.98),H(.62,.42),.005,.005,4),t(2503479,H(.43,.12),H(.78,.7),.006,.006,4)}}t(5399145,S[P],S[T],.012,.012,5),t(2503479,M[P],M[T],.014,.014,5)}e(5266521,.171,2.033,0,.425,.006,.176);for(let P=0;P<6;P++)e(9145726,.012+P*.048,2.038,0,.012,.005,.16);e(2503479,.654,2.046,0,.308,.036,.256),e(11646377,.654,2.07,0,.294,.021,.239);for(let P of p){e(5399145,.654+P*.112,2.087,.114,.047,.016,.033),e(10858412,.654+P*.038,2.095,-.065,.013,.032,.016);let T=P>0?.106:.236,I=P*.35;t(5399145,[T,2.029,I],[T,2.066,I],.034,.027),t(14211530,[T,2.066,I],[T-.025,2.323+P*.058,I],.009,.003,5),t(2503479,[T,2.04,I],[.364,2.04,P*.154],.007,.007,5),t(10858412,[.364,2.04,P*.154],[.364,2.235,0],.01,.01,5);let N=P>0?.58:.73;t(2503479,[N,2.027,P*.266],[N,2.09,P*.266],.052,.049,10),t(14211530,[N,2.086,P*.266],[N,2.11,P*.266],.073,.048,10);for(let D of[.1,.53,.886])t(10858412,[D,1.72,P*.479],[D,1.854,P*.479],.008,.008,5);t(10858412,[.1,1.854,P*.479],[.886,1.854,P*.479],.009,.009,5),e(5399145,.326,2.05,P*.302,.131,.04,.112);for(let D=-2;D<=2;D++)e(10858412,.326+D*.023,2.077,P*.302,.013,.016,.105);e(5399145,-.094,1.478,P*.407,.186,.292,.019),e(10858412,-.094,1.477,P*.42,.152,.26,.014),e(2111301,-.094,1.532,P*.43,.101,.089,.01),e(15181109,-.04,1.444,P*.438,.044,.012,.019),i.box(16763526,-.092,1.613,P*.438,.083,.025,.038);for(let D of[.21,.43,.65])t(10858412,[D,1.51,P*.4],[D,1.51,P*.42],.07,.07,10),t(2111301,[D,1.51,P*.418],[D,1.51,P*.43],.052,.052,10);e(15181109,-.414,1.599,P*.257,.21,.62,.205);for(let D=0;D<5;D++)e(5399145,-.414,1.695+D*.035,P*.363,.168,.017,.012);t(2503479,[-.414,1.903,P*.257],[-.443,2.042,P*.257],.079,.072,10);for(let D of[-1.64,-.83,.74,1.38]){let H=D>1?1.366:1.29,k=P*(D>1?.324:.462);e(5399145,D,H,k,.198,.032,.125);for(let B of[-.054,.054])t(2503479,[D+B,H,k],[D+B,H+.088,k],.031),t(5399145,[D+B,H+.083,k],[D+B,H+.101,k],.044)}}t(10858412,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);for(let P of p)t(10858412,[-.137,1.721,P*.081],[-.092,2.06,P*.081],.01,.01,5);for(let P=0;P<5;P++){let T=-.129+P*.009,I=1.78+P*.064;t(5399145,[T,I,-.081],[T,I,.081],.008,.008,5)}e(2503479,1.34,1.367,0,.38,.082,.367,0,0,.133);for(let P of p){let T=P*.103;t(5399145,[1.336,1.38,T],[1.336,1.444,T],.088,.088,10);for(let I=0;I<4;I++){let N=1.444+I*.018;t(9929829,[1.336,N,T],[1.336,N+.015,T],.071,.071,10)}t(15181109,[1.336,1.513,T],[1.336,1.531,T],.087,.087,12),t(5399145,[1.336,1.531,T],[1.336,1.549,T],.033)}e(2503479,-1.467,1.307,0,.625,.06,.686),e(10858412,-1.467,1.349,0,.596,.04,.647);for(let P=-3;P<=3;P++)e(5399145,-1.467+P*.073,1.375,0,.027,.022,.598);for(let P of p)e(5399145,-.891,1.373,P*.211,.27,.167,.048),t(15181109,[-.891,1.462,P*.144],[-.891,1.462,P*.185],.161,.161,16);t(2503479,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);for(let P=-4;P<=4;P++)t(7695189,[-.891,1.462,P*.03-.01],[-.891,1.462,P*.03+.01],.121,.121,12);t(10858412,[.364,2.029,0],[.364,2.318,0],.024,.016),t(5399145,[.364,2.029,0],[.364,2.087,0],.05,.039),t(14211530,[.364,2.318,-.178],[.364,2.318,.178],.023),i.box(16755781,.364,2.367,0,.044,.061,.044);for(let P of p){let T=P>0?-1.54:-1.18,I=P*.93,N=.65;s(T+.975,I,1.36,.272,.48),e(5399145,T+.975,.752,I,2.03,.048,.289),e(15181109,T+.975,.794,I+P*.144,2.03,.062,.017);for(let D=0;D<4;D++){let H=T+N*D;for(let B of p){let Q=I+B*.132;e(2503479,H,.264,Q,.099,.048,.093),t(10858412,[H,.265,Q],[H,B===P?1.131:.804,Q],.015,.015,6)}let k=I+P*.132;if(D<3)for(let B of[.298,.727])t(10858412,[H,B,k],[H+N,1.025-B,k],.01,.01,5)}for(let D of[.96,1.113])t(15181109,[T,D,I+P*.132],[T+1.95,D,I+P*.132],.013,.013,6);for(let D of[-.078,.078])t(10858412,[T-.24,.25,I+D],[T,.82,I+D],.013);for(let D=1;D<=5;D++)t(10858412,[T-.24+D*.04,.25+D*.095,I-.078],[T-.24+D*.04,.25+D*.095,I+.078],.011);e(12210478,T+.35,.862,I,.23,.17,.162),e(2503479,T+.35,.914,I,.234,.018,.168)}}var Bs=2*Math.PI,Vt=3753290,Cf=2304814,hs=10003618,_4=14867390,tx=9858374,io=14194738,nx=10044978,mu=9974085,ix=15854038,qt=[-1,1],ki=n=>new V(...n),jt={slab:1,grass:2,road:3,lane:4,marking:5,concrete:6};function M4(){let n=new rn({vertexColors:!0,side:Ft,roughness:.74});return n.onBeforeCompile=e=>{let t=`varying vec3 shoreUV;
varying vec2 shoreFinish;
`;e.vertexShader=`attribute float shoreKind;
`+t+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      shoreUV = vec3(abs(normal.x) > .75 ? position.z : position.x,
                     abs(normal.y) > .65 ? position.z : position.y, position.y);
      shoreFinish = vec2(abs(normal.y),shoreKind);`),e.fragmentShader=t+`
      float fleck(vec2 q) {
        vec3 r=fract(q.xyx*vec3(.1131,.1217,.1061));
        r+=dot(r,r.zxy+17.73);
        return fract((r.x+r.y)*r.z);
      }
      float mottling(vec2 p) {
        vec2 i=floor(p), f=smoothstep(0.,1.,fract(p));
        return mix(mix(fleck(i),fleck(i+vec2(1,0)),f.x),
                   mix(fleck(i+vec2(0,1)),fleck(i+1.),f.x),f.y)-.5;
      }
    `+e.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      vec2 uvShore = shoreUV.xy;
      float patches=mottling(uvShore*3.7);
      float pixelSpan=length(fwidth(uvShore));
      float detail=1.-smoothstep(.004,.015,pixelSpan);
      float grit=mottling(uvShore*185.)*detail;
      float wet=1.-smoothstep(.055,.21,shoreUV.z+.065*patches+.018*grit);
      float wear;
      int kind=int(shoreFinish.y+.5);
      if(kind!=0) {
        // World-aligned layers cross the old slab edges. Fade fine aggregate
        // with pixel footprint, keeping broad patches visible at a distance.
        float broad=mottling(uvShore*1.13);
        float mid=mottling(uvShore*11.7);
        float stone=mottling(uvShore*43.)*(1.-smoothstep(.012,.044,pixelSpan));
        float field=.55*broad+.27*patches+.18*mid;
        float stain=smoothstep(.105,.31,field+.16*stone+.08*grit);
        wear=.19*mid+.22*stone-.25*stain;
        wet=.37*stain;
        if(kind==${jt.grass}) {
          // Mixed green and sun-dried grass, with bare earth alongside
          // the maintenance paths. Never draw paving seams across turf.
          vec2 path=abs(uvShore-vec2(0.,-1.139));
          float verge=min(path.x,max(path.y,path.x-1.88))-.226;
          float dirt=1.-smoothstep(-.022,.122,verge+.077*mid+.049*stone);
          float dry=smoothstep(-.23,.34,field+.15*mid+.11*stone);
          diffuseColor.rgb=mix(vec3(.078,.111,.061),vec3(.196,.184,.101),dry);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.153,.091),.68*dirt);
          wear=.24*mid+.29*stone+.09*grit;
          wet=.14*stain;
        } else if(kind==${jt.road} || kind==${jt.lane}) {
          // Paired wheel paths follow the two coastal lanes or the single
          // drive to the quay. Abrasion fades along each stretch of road.
          bool mainRoad=kind==${jt.road};
          float across=mainRoad ? abs(uvShore.y+4.85)-.293 : abs(uvShore.x)-2.945;
          float gap=abs(abs(across+.032*broad+.013*mid)-.133);
          float tracks=1.-smoothstep(.011,.082,gap+.015*stone);
          float shoulder=smoothstep(.231,.317,abs(across)+.018*stone);
          wear+=.11*broad+.19*shoulder-(.21+.32*field)*tracks;
          wet+=.08*tracks;
        } else if(kind==${jt.marking}) {
          float bare=smoothstep(.08,.38,.38*mid+.59*stone+.36*grit+.21*patches);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.093,.087),.13+.77*bare);
        } else if(kind==${jt.slab}) {
          // Chips along the joints catch moisture on the concrete apron.
          vec2 size=vec2(.85,.8125);
          vec2 cell=fract((uvShore-vec2(0.,2.5))/size);
          vec2 edge=min(cell,1.-cell)*size;
          float joint=1.-smoothstep(.001,.016,min(edge.x,edge.y)+.012*stone+.007*grit);
          wet+=.19*joint;
          wear+=.15*broad-.23*joint;
        }
        grit*=.52;
      } else {
        // Sheet weathering. Separate roof bleaching and long rust runs on
        // vertical steel. Broader oxidation survives zooming out.
        float fine=1.-smoothstep(.012,.04,pixelSpan);
        float runs=mottling(uvShore*vec2(54.,5.8)) * fine;
        float salt=4.*wet*(1.-wet)*smoothstep(-.18,.33,runs+.3*grit);
        float ox=mottling(uvShore*vec2(22.,3.1))+.38*runs+.16*grit;
        float roof=smoothstep(.67,.94,shoreFinish.x);
        float bleach=mottling(uvShore*vec2(15.,9.));
        float rust=smoothstep(.24,.59,ox+.42*patches);
        rust*=mix(.65,.23,roof)*smoothstep(.029,.219,dot(diffuseColor.rgb,vec3(.24,.59,.17)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.173,.074,.035),rust);
        diffuseColor.rgb+=vec3(.056,.054,.05)*salt;
        wear=mix(.29*runs-.12*rust,.36*bleach-.16*rust,roof);
        roughnessFactor-=roof*.13;
      }
      vec3 worn=diffuseColor.rgb*max(.15,1.+.28*patches+wear+.35*grit-.5*wet);
      diffuseColor.rgb=mix(worn,vec3(dot(worn,vec3(.24,.60,.16))),.14);
      roughnessFactor=clamp(roughnessFactor+.26*patches+.12*grit+.19*wear-.38*wet,.2,1.);
    `)},n}function kl(){let n=[],e=[],t=[],i=[],s=new Ze,r=new Map;function a(p,m,x,g,u){let v=n.length/3;s.set(p);for(let y of u?[m,x,g,u]:[m,x,g])n.push(...y),e.push(s.r,s.g,s.b);t.push(v,v+1,v+2),u&&t.push(v,v+2,v+3)}function o(p,...m){let x=n.length/3;a(p,...m),m.forEach((g,u)=>{r.has(g)||r.set(g,[]),r.get(g).push(x+u)})}function l(p,m,x){m.forEach((g,u)=>{let v=(u+1)%m.length;a(p,g,m[v],x[v],x[u])})}function c(p,m,x,g,u,v,y,b=0,S=0,M=0){let E=b||S||M?new Fn(b,S,M,"YXZ"):null;function R(P,T,I){let N=new V(P*u/2,T*v/2,I*y/2);return E&&N.applyEuler(E),[m+N.x,x+N.y,g+N.z]}let[_,A]=qt.map(P=>[R(-1,P,-1),R(-1,P,1),R(1,P,1),R(1,P,-1)]);l(p,_,A),a(p,..._.reverse()),a(p,...A)}function f(p,m,x,g,u=g,v=8){let y=ki(x).sub(ki(m)).normalize(),b=ki(Math.abs(y.y)>.9?[1,0,0]:[0,1,0]).cross(y).normalize(),S=y.clone().cross(b),M=[],E=[];for(let R=0;R<v;R++){let _=R*Bs/v,A=b.clone().multiplyScalar(Math.cos(_)).addScaledVector(S,Math.sin(_));M.push(ki(m).addScaledVector(A,g).toArray()),E.push(ki(x).addScaledVector(A,u).toArray())}l(p,M,E);for(let R=2;R<v;R++)a(p,M[0],M[R],M[R-1]),a(p,E[0],E[R-1],E[R])}function d(p,m){let x=new at;if(x.setAttribute("position",new Ge(n,3)),x.setAttribute("color",new Ge(e,3)),i.length){let b=new Uint8Array(n.length/3);for(let[S,M]of i)b.fill(M,S,S+4);x.setAttribute("shoreKind",new dn(b,1))}x.setIndex(t),x.computeVertexNormals();let g=x.attributes.normal,u=new V,v=new V;for(let b of r.values()){u.set(0,0,0);for(let S of b)u.add(v.fromBufferAttribute(g,S));u.normalize();for(let S of b)g.setXYZ(S,u.x,u.y,u.z)}let y=new dt(x,m);return y.name=p,y.castShadow=y.receiveShadow=!m.isMeshBasicMaterial,y}function h(p,m,x,g,u,v,y=0){y&&i.push([n.length/3,y]),a(p,[m-u/2,x,g-v/2],[m-u/2,x,g+v/2],[m+u/2,x,g+v/2],[m+u/2,x,g-v/2])}return{face:a,smoothFace:o,bridge:l,box:c,rod:f,mesh:d,strip:h}}function ex(n=!1){let e=[],t=[],i=[],s=n?[1,.61,.28]:[.008,.015,.021];function r(o,l,c,f,d=.5,h=.24+.004){let p=e.length/3;e.push(o,h,l),t.push(...s,d);for(let m=0;m<20;m++)e.push(o+c*Math.cos(Bs*m/20),h,l+f*Math.sin(Bs*m/20)),t.push(...s,0),i.push(p,p+1+(m+1)%20,p+1+m)}function a(){let o=new at;o.setAttribute("position",new Ge(e,3)),o.setAttribute("color",new Ge(t,4)),o.setIndex(i);let l=new dt(o,new Un({vertexColors:!0,transparent:!0,depthWrite:!1,blending:n?Mi:Cs}));return l.name=n?"Apron light":"Contact shadows",n&&(l.renderOrder=1),l}return{shade:r,mesh:a}}function gu({group:n,rod:e,shade:t},i,s,r,a){let o=.24+r;t(i,s,.143,.143),e(Vt,[i,.24,s],[i,.24+.085,s],.075,.042),e(hs,[i,.24+.07,s],[i,o,s],.019,.011),e(io,[i,o,s],[i,o+.033,s],.022,.017);let l=kl();for(let d=0;d<14;d++){let h=d/14,p=(d+1)/14;l.face(d===3||d===4?ix:mu,[h,0,0],[p,0,0],[p,1,0],[h,1,0])}let c=l.mesh("Relief pennant",new rn({side:Ft,vertexColors:!0,roughness:1}));c.position.set(i,o-.024,s),c.scale.setScalar(a);let f=c.geometry;f.setAttribute("pattern",f.attributes.position.clone()),f.attributes.position.setUsage(ml),f.boundingSphere=new bi(ki([.5,-.25,.15]),.73),n.add(c)}function S4(n,e){let{position:t,pattern:i}=n.attributes;for(let s=0;s<t.count;s++){let r=i.getX(s),a=i.getY(s),o=r*9-e*4+.55*a;t.setXYZ(s,.91*r,-a*(.52-.21*r)-.08*r+.045*r*Math.cos(o),r*(.27+.12*Math.sin(o)+.06*Math.sin(o*1.8)))}t.needsUpdate=!0,n.computeVertexNormals()}function If({box:n,shade:e},t,i){e(t,i,.42,.35,.69);for(let s of qt)n(tx,t+s*.136,.24+.029,i,.056,.055,.37);for(let s=0;s<5;s++)n(12292457,t,.24+.064,i+(s-2)*.077,.461,.021,.067);for(let s of qt)for(let r of qt)for(let a=0;a<2;a++)n(a?ix:13089171,t+s*.109,.24+.132+a*.119,i+r*.087,.211,.115,.169);for(let s of qt)n(mu,t+s*.123,.24+.192,i,.035,.249,.352);n(io,t,.24+.317,i,.105,.005,.062)}function E4(n){let{box:e,rod:t,face:i,shade:s,rand:r,strip:a}=n,o=[7880242,5465701,4413796,9327419,7764338,2969933,10525058];function l(f,d,h){s(f,d,1.12,.451,.8,.241);for(let p=0;p<h;p++){let m=.443+p*.409,x=o[Math.floor(r()*o.length)],g=new Ze(x).multiplyScalar(.61);e(x,f,m,d,1.777,.397,.37);for(let u=-7;u<=7;u++){let v=f+u*.111;p===h-1&&a(g,v,m+.202,d,.023,.325);for(let y of qt){let b=d+y*.188;i(g,[v,m-.177,b],[v+.025,m-.177,b],[v+.025,m+.177,b],[v,m+.177,b])}}for(let u of qt){let v=f+u*.889;e(g,v,m,d,.013,.41,.391);for(let y of qt)e(hs,v+u*.013,m,d+y*.054,.012,.343,.012);e(g,f,m+.194,d+u*.191,1.788,.021,.014)}e(12629659,f+.642,m+.082,d+.193,.157,.083,.007)}}function c(f,d,h,p){for(let m=0;m<h;m++)for(let x=0;x<p;x++)l(f+m*1.882,d-x*.457,1+Math.floor(r()*3))}for(let[f,d,h]of[[-13.8,-4.89,1.67],[6.18,17.64,3.46]]){let p=d-f,m=(f+d)/2;e(5593429,m,-.131,(h-4)/2,p,.714,h+4),a(8421238,m,.234,(h-4)/2,p,h+4,jt.concrete);for(let x of qt){let g=m+x*(p/2-.109);e(10065803,g,.238,(h-4)/2,.218,.109,h+4);for(let u=h-.4;u>-4;u-=.868)e(Cf,g+x*.126,.111,u,.099,.372,.171),e(Vt,g,.302,u,.172,.078,.159);a(11971205,g-x*.513,.239,(h-4)/2,.032,h+3.88,jt.marking)}for(let x=0;x<p-.2;x+=.68){let g=f+x+.305;e(10525580,g,.216,h,.671,.096,.225),e(Cf,g,.097,h+.129,.17,.314,.096),x%2<.68&&t(Vt,[g,.26,h],[g,.398,h],.052,.091)}for(let x=0;x<4;x++){let g=f+1.04+x*1.881;a(10786162,g,.238,-1.46,.024,4.41,jt.marking),s(g,-3.64,.294,.28,.68,.241)}}c(-11.83,-.074,3,3),c(-11.83,-2.023,3,3),c(8.25,1.598,4,4),c(8.25,-1.931,4,3);for(let[f,d,h,p,m]of[[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],[11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]])Z1(n,f,d,h,p,m);a(5264467,0,.233,-11.04,37,1.381,jt.concrete);for(let f=-17;f<=17;f++)a(13023634,f,.236,-11.04,.472,.024,jt.marking);for(let f=0;f<3;f++)for(let d=0;d<2;d++){let h=2.774+f*1.353,p=-7.115-d*1.499,m=d?3.276:2.799;s(h,p,1.12,.941,.79,.239),t(6974308,[h,.23,p],[h,.414,p],.658,.655,20),t(d?9672592:11710371,[h,.411,p],[h,m,p],.586,.586,24);for(let x=0;x<6;x++){let g=.468+(m-.517)*x/5;t(7436147,[h,g,p],[h,g+.034,p],.601,.601,24)}t(8554113,[h,m,p],[h,m+.231,p],.613,.126,24),t(Vt,[h,m+.227,p],[h,m+.349,p],.119,.106,12);for(let x of qt)e(Vt,h+x*.085,m/2+.218,p+.593,.019,m-.145,.026);for(let x=.401;x<m;x+=.162)e(hs,h,x,p+.599,.195,.023,.028);if(f===1){e(Vt,h,m+.389,p,3.53,.082,.259);for(let x of qt)e(11571287,h,m+.581,p+x*.124,3.54,.026,.022);for(let x=-4;x<=4;x++)for(let g of qt)e(Vt,h+x*.411,m+.489,p+g*.124,.016,.209,.019)}}pu(n,-5.921,.467),pu(n,15.855,2.379),Qi(n,"handler",-6.592,-1.32,-.29),Qi(n,"truck",8.74,-.914,-Math.PI/2),Qi(n,"tanker",3.948,-5.143,Math.PI/2),Rf(n,-5.65,-3.698,-1),Rf(n,6.688,-3.735,-1)}function T4(n,e){let{box:t,rod:i,shade:s,face:r,strip:a,bridge:o,rand:l}=n;t(7566698,0,-.15,-12.5,40,.76,17),t(7368034,0,-.15,-.75,6.8,.77,6.5);let c=e==="wind";for(let p=0;p<8;p++)for(let m=0;m<8;m++){let x=.963+l()*.074,g=c?6845522:new Ze(9473412).multiplyScalar(x);a(g,(p-3.5)*.85,.24,2.5-(m+.5)*.8125,.85,.8125,c?jt.grass:jt.slab)}for(let p of qt){for(let m=0;m<12;m++){let x=2.23-m*.54;e==="yard"&&p===1&&Math.abs(x)<.83||(t(11643543,p*3.35,.24,x,.14,.075,.532),t(Vt,p*3.403,.069,x,.044,.29,.125))}a(5856862,p*2.945,.24+.003,-1.045,.61,5.9,jt.lane);for(let m=0;m<13;m++)a(13154184,p*2.95,.24+.007,1.48-m*.42,.021,.184,jt.marking)}for(let p=0;p<16;p++){let m=(p-7.5)*.425;if(t(12037526,m,.233,2.47,.418,.091,.142),t(p%2?Vt:io,m,.282,2.506,.421,.012,.067),p%3!==0)continue;t(Vt,m,.12,2.557,.156,.31,.071),i(Vt,[m,.248,2.245],[m,.344,2.245],.049),i(io,[m,.335,2.245],[m,.374,2.245],.077),s(m,2.245,.18,.16);for(let u of qt)i(hs,[m+u*.068,.199,2.608],[m+u*.103,.265,2.537],.011,.011,5);let x=(u,v)=>Array.from({length:16},(y,b)=>[m+u*Math.cos(Bs*b/16),.123+u*Math.sin(Bs*b/16),v]),g=[x(.068,2.564),x(.117,2.564),x(.135,2.582),x(.135,2.636),x(.117,2.654),x(.068,2.654)];g.forEach((u,v)=>o(v===2?1580833:Cf,u,g[(v+1)%g.length]))}a(8881529,0,.232,-4.85,35,1.51,jt.concrete),a(5593431,0,.235,-4.85,35,1.21,jt.road);for(let p of qt)a(12433571,p*10.45,.238,-4.31,14.1,.025,jt.marking),a(5856862,p*2.945,.239,-4.12,.61,.26,jt.lane);for(let p=-17;p<=17;p++)a(_4,p,.238,-4.85,.39,.027,jt.marking);for(let p of qt)Rf(n,p*2.827,-3.939,-1);if(e==="yard"){E4(n);return}Qi(n,"truck",e==="solar"?-2.65:3.38,-4.567,-Math.PI/2);for(let p=-3;p<=3;p++){let m=p*3.99,x=-7-l(),g=2.3+l(),u=x+.8,v=.65+l()*.45;if(c&&p===-1){K1(n,m,x),Qi(n,"tanker",m,-5.987,Math.PI/2);continue}a(9013117,m-g*.11,.234,(u-5.45)/2,g*.76,-5.45-u,jt.concrete);for(let y of qt)a(12433571,m+y*1.46,.238,-5.39,.92,.025,jt.marking);Pl(n,m,x,g,1.6,v,p%2?8877930:10657415,p%3?5596009:9326916)}let f=7231,d=()=>(f=Math.imul(f,1664525)+1013904223>>>0)/4294967296,h=[3164477,4216127,3558978,5267527,4414800];for(let p=0;p<150;p++){let m=l()*32-16,x=-9-l()*6,g=.45+l()*1.67,u=g*(d()*.15-.044),v=.22+d()*.12;i(5522994,[m,.19,x],[m,.45+g*.26,x],.023+g*.012,.02,4),s(m,x,g*v*1.4,g*v,.65,.233);let y=new Ze(h[p%h.length]);for(let b=0;b<3;b++){let S=b*.239,M=g*v*(1-b*.216),E=[m+u*(S+.52),.39+g*(S+.52),x],R=[m+u*S,.39+g*(S+.065),x],_=Array.from({length:8},(P,T)=>{let I=Bs*(T/8+b*.19+p*.37),N=M*(T%2?.57:.87+d()*.31);return[R[0]+N*Math.cos(I),R[1]-g*d()*.15,x+N*Math.sin(I)]}),A=y.clone().multiplyScalar(.54);for(let P=0;P<8;P++){let T=_[P],I=_[(P+1)%8];r(y,I,T,E),r(A,T,I,R)}y.multiplyScalar(1.18)}}for(let p of qt)for(let m=0;m<130;m++){let x=p*(3.44+l()*9),g=-4.01+l()*.43,u=.08+l()*.29,v=l()*Bs,y=l()-.5,b=u*(.53+l()*.37),S=[],M=[];for(let R=0;R<5;R++){let _=v+Bs*R/5,A=u*Math.cos(_),P=u*Math.sin(_);S.push([x+A*.7,-.08,g+P*.77]),M.push([x+A*.45+u*y*.3,b*.76+A*y*.36,g+P*.54])}let E=m%2?7959912:5988445;o(E,M,S);for(let R=0;R<5;R++)r(E,M[(R+1)%5],M[R],[x,b,g])}}function sx({box:n,rod:e,shade:t},i,s){t(i,s,.65,.46,.65);for(let r=0;r<6;r++)n(tx,i-.173,.305,s+(r-2.5)*.071,.422,.13,.062);n(12094291,i-.173,.462,s,.394,.205,.357);for(let r of qt)n(Vt,i-.173+r*.13,.465,s,.021,.213,.37);for(let r=0;r<3;r++){let a=i+.142+r%2*.18,o=s+(r>1?.089:-.09);e(r===0?io:nx,[a,.24,o],[a,.492,o],.083);for(let l of[.293,.43,.491])e(Vt,[a,l,o],[a,l+.01,o],.087);e(hs,[a+.048,.493,o],[a+.048,.505,o],.015)}}function A4({box:n,rod:e,shade:t,face:i}){n(5659996,.4,.251,0,5.96,.018,1.49),t(0,0,2.54,.74,.93,.265);for(let s of qt){let r=s*1.465;n(6909545,.072,.251,r,5.46,.021,.327),n(Vt,.072,.27,r,5.46,.025,.112),n(11121070,.072,.292,r,5.46,.024,.051);for(let a=0;a<29;a++){let o=-2.51+a*.184;n(4672329,o,.268,r,.068,.019,.247),n(hs,o,.282,r+s*.084,.033,.019,.03)}for(let a of[-2.615,2.715])n(nx,a,.344,r,.092,.152,.158);for(let a=0;a<15;a++){let o=-2.355+a*.376;n(a%3?9211009:9803401,o,.336,s*1.212,.37,.19,.174),n(11645095,o,.445,s*1.212,.372,.038,.183),n(Vt,o,.332,s*1.118,.067,.087,.016);for(let l=0;l<2;l++){let c=o+l*.178-.136;i(15053892,[c,.466,s*1.13],[c+.071,.466,s*1.13],[c+.143,.466,s*1.29],[c+.072,.466,s*1.29])}}n(Vt,.425,.289,s*.457,5.816,.058,.111),n(hs,.425,.328,s*.457,5.816,.022,.055),n(7829876,3.936,.098,s*.405,1.32,.058,.796,0,0,-.207),n(Vt,3.965,.176,s*.457,1.316,.088,.099,0,0,-.207),n(hs,3.973,.225,s*.457,1.316,.022,.064,0,0,-.207);for(let a=0;a<7;a++)n(6710626,3.43+a*.178,.213-a*.037,s*.401,.053,.063,.798,0,0,-.207)}for(let s of[-1.46,-.889,-.318,.253,.824,1.395]){n(Vt,s,.381,0,.144,.082,1.405),n(11359279,s,.429,0,.167,.025,1.411),n(Cf,s,.461,0,.195,.043,.479);for(let r of qt)e(5727079,[s,.433,r*.633],[s,.69,r*(s>1?.392:.528)],.052,.036),n(io,s,.673,r*(s>1?.39:.518),.168,.121,.053,r*.42)}}function R4(n){let{box:e,rod:t,shade:i}=n;hu(n,-.581,-2.91,3.997,1.467,3),hu(n,2.09,-2.91,1.103,1.046,1),Qi(n,"van",-2.949,-2.23),Qi(n,"forklift",2.935,-2.264,-.042),gu(n,2.48,1.955,1.154,.493),A4(n),J1(n,-2.04),Q1(n);for(let[s,r]of[[-1.57,1.93],[1.942,-1.812]]){i(s,r,.803,.257,.66);for(let a of qt)e(Vt,s+a*.412,.292,r,.09,.093,.291);for(let a=0;a<5;a++){let o=s+.028*(a%3);e([4675163,10179393,7831940][a%3],o,.359+a*.039,r,1.206,.033,.257)}}for(let s=0;s<3;s++)for(let r=0;r<4-s;r++){let a=.306+s*.094,o=1.743+s*.056+r*.112;t(r%2?6976887:8671297,[-.576,a,o],[.774,a,o],.054,.054,12);for(let l of[-.577,.775])t(1844261,[l-.001,a,o],[l+.001,a,o],.041,.041,12)}for(let s of[-.432,.633])for(let r of qt)e(Vt,s,.318,1.911+r*.239,.044,.156,.028);return sx(n,1.557,1.934),new Nn(ki([-2.04,.24,-1.22]),ki([2.11,2.62,1.22]))}function C4(n){let{box:e,rod:t,shade:i,rand:s}=n;Y1(n,-5.53,-.66),Pl(n,1.3,-2.991,1.884,1.116,.657,13090461,6714741,!0),Pl(n,-1.17,-3.116,1.67,1.25,.54,12831162,4808805),Qi(n,"van",2.81,-.238),Qi(n,"forklift",-2.945,-2.015,0),uu(n,-.008,-3.024,1),gu(n,-2.508,1.927,1.176,.542),If(n,-1.196,-2.155),If(n,-.696,-2.155),sx(n,-2.024,-2.17);let r=kl(),a=.41,o=Math.sin(a),l=Math.cos(a);for(let f=-1;f<=1;f++)for(let d of qt){let h=d*1.23,p=f*1.31;i(h,p,1.669,.904,.68);for(let m of qt){let x=h+m*.84;e(11512219,x,.302,p,.253,.124,.287),t(hs,[x,.35,p],[x,.712,p],.034),t(Vt,[x,.376,p],[x,.84,p-.337],.016),e(Vt,x,.702,p,.05,.056,1.03,a),e(Vt,h,.74-m*.315*o,p+m*.315*l,2.24,.061,.058,a)}for(let m=0;m<5;m++){let x=h+(m-2)*.449;e(10924721,x,.791,p,.44,.044,.985,a);let g=new Ze(2115717).multiplyScalar(.81+s()*.41);r.box(g,x,.791+.027*l,p+.027*o,.419,.012,.964,a)}}let c=new rn({vertexColors:!0,metalness:.26,roughness:.24});return c.onBeforeCompile=f=>{f.vertexShader=`varying vec2 cell;
`+f.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      cell=vec2((abs(position.x)-.1075)/.449*6.,(position.z-.014)/1.31*18.);
    `),f.fragmentShader=`varying vec2 cell;
`+f.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 pixel=max(fwidth(cell),vec2(.001));
      vec2 lines=1.-smoothstep(.016-.5*pixel,.016+.5*pixel,abs(fract(cell+.5)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.55,.63),.47*max(lines.x,lines.y));
      diffuseColor.rgb+=vec3(.007,.014,.024)*fract(sin(dot(floor(cell),vec2(18.3,24.6)))*412.3);
    `)},n.group.add(r.mesh("Photovoltaic glass",c)),new Nn(ki([-2.36,.24,-1.79]),ki([2.36,1.033,1.79]))}function I4(n){let{box:e,rod:t,shade:i,group:s,strip:r}=n;Pl(n,1.2,-3.29,1.35,.969,.506,10395276,4412247,!0),Qi(n,"van",0,-.274),uu(n,-1.505,-3.024,3),gu(n,-1.452,1.639,1.014,.462),If(n,.719,-2.427),If(n,1.212,-2.427),r(9670269,0,.2435,-.747,.472,6.18,jt.concrete),r(9670269,0,.2445,-1.139,4.239,.457,jt.concrete);let a=14934222,o=kl();for(let f=0;f<3;f++){let d=f*Bs/3,h;for(let[p,m,x,g]of[[.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],[.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]]){let u=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([v,y])=>{let b=x+m*v;return[b*Math.cos(d)-p*Math.sin(d),b*Math.sin(d)+p*Math.cos(d),g*(y-v*.69)+p*.026]});h&&o.bridge(p>1.14?12538944:a,h,u),h=u}}o.rod(a,[0,0,-.07],[0,0,.078],.117,.105,16),o.rod(a,[0,0,.078],[0,0,.17],.105,.032,16);let l=o.mesh("Rotor",new rn({vertexColors:!0,side:Ft,roughness:.42})),c=s.userData.rotors=[];for(let[f,d]of[[-1.93,-1.139],[1.93,-1.139],[0,1.06]]){i(f,d,.65,.62,.76),t(11644313,[f,.238,d],[f,.304,d],.373,.325,18),t(Vt,[f,.303,d],[f,.356,d],.15,.14,16),t(a,[f,.35,d],[f,2.522,d],.123,.063,20),t(mu,[f,.35,d],[f,.52,d],.127,.122,20),e(Vt,f,.44,d+.122,.083,.18,.018);for(let m=0;m<3;m++)e(hs,f,.319+m*.019,d+.225-m*.028,.139,.019,.055);e(a,f,2.522,d-.043,.213,.187,.462),e(5406076,f,2.522+.03,d-.276,.183,.048,.008);for(let m=0;m<5;m++)e(Vt,f,2.522+.095,d-.211+m*.024,.137,.006,.012);let p=l.clone();p.position.set(f,2.522,d+.236),c.push(p),s.add(p)}return new Nn(ki([-3.19,.24,-1.43]),ki([3.19,3.79,1.48]))}function rx(n){let e=new yt;e.name="Shore \xB7 "+n;let t=5649,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=kl(),r=kl(),a=ex(),o=ex(!0),l={...s,shade:a.shade,glow:o.shade,lamps:r,group:e,rand:i};T4(l,n);let c=n==="wind"?I4:n==="solar"?C4:R4;e.userData.photoBounds=c(l);let f=r.mesh("Workshop lights",new Un({vertexColors:!0,toneMapped:!1}));return e.add(s.mesh("Waterfront",M4()),a.mesh(),f,o.mesh()),xu(e,0,0),e}function xu(n,e,t=0){S4(n.getObjectByName("Relief pennant").geometry,e),n.userData.rotors?.forEach((s,r)=>{s.rotation.z=.54+r*1.12-e*(.43+r*.019)}),n.getObjectByName("Workshop lights").material.color.setScalar(.29+t*.93);let i=n.getObjectByName("Apron light");i.visible=t>0,i.material.opacity=t}var ea=2160,ta=1620;function P4(n,e){if(!n?.length)return!0;let t=cn(n,e),i=cn(n,e+1);return Math.abs(t.lat-i.lat)+Math.abs(t.lon-i.lon)>1e-8}function k4(n,e,t){let i=document.createElement("canvas");i.width=ea,i.height=ta;let s=i.getContext("2d",{alpha:!1});s.drawImage(n,0,0,ea,ta);let r=s.createLinearGradient(0,0,ea*.4,ta);r.addColorStop(0,`rgba(213,226,230,${.09+.38*(1-e)})`),r.addColorStop(1,`rgba(188,214,223,${.01+.12*(1-e)})`),s.fillStyle=r,s.fillRect(0,0,ea,ta);let a=document.createElement("canvas");a.width=a.height=192;let o=a.getContext("2d"),l=o.createImageData(a.width,a.height),c=Math.floor(t);for(let f=0;f<l.data.length;f+=4)c=Math.imul(1664525,c)+1013904223>>>0,l.data[f]=l.data[f+1]=l.data[f+2]=c>>>24,l.data[f+3]=11+26*(1-e);return o.putImageData(l,0,0),s.fillStyle=s.createPattern(a,"repeat"),s.fillRect(0,0,ea,ta),i}function L4(n,e,t){if(!n?.route?.length||!Number.isFinite(Date.parse(t)))return new V(.55,.9,.14).normalize();let i=cn(n.route,e),s=cn(n.route,e+20),r=Wt(i.lat,i.lon).normalize(),a=Wt(s.lat,s.lon).projectOnPlane(r);if(a.lengthSq()<1e-10){let c=i.lon*Math.PI/180;a.set(-Math.sin(c),0,-Math.cos(c))}a.normalize();let o=new V().crossVectors(r,a),l=pr(Date.parse(t),e);return new V(l.dot(o),l.dot(r),l.dot(a))}function D4(n){let e=2166136261;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619);return e=Math.imul(e^e>>>16,2146121005),((e^e>>>15)>>>0)/4294967296}function N4(n,e,t,i,s,r){let a=e?.userData.waterPhase??.5,{azimuth:o,elevation:l}=au(t,s,i,r,a),c=r==="wind"?16.5:r==="yard"?19.6:i?12.9:12.8,f=r==="wind"?1.72:r==="yard"?1.24:r?.78:i?.15:.48;if(n.position.setFromSphericalCoords(c,Math.PI/2-l,o),n.position.y+=f,n.lookAt(0,f,0),e&&!r){let d=t+a*9;e.position.y=i?.04*Math.sin(t*.46):.014*Math.sin(d*1.17),e.rotation.z=i?.055*Math.sin(t*.29):.017*Math.sin(d*.83),e.rotation.x=i?0:.006*Math.sin(d*1.17+1.1)}}function ax(n,{live:e=!1,orbital:t=!1}={}){let i=new cs({antialias:!0,preserveDrawingBuffer:e}),s=new _i,r=new $t(30,ea/ta,.1,64),a=new On(16772304,3.1),o=new $i(13625343,6527142,1.75),l=new On(11721983),c=new dt(new qi(12,12,120,120).rotateX(-Math.PI/2),new il({color:466224,depthWrite:!1}));c.position.y=.008,c.receiveShadow=!0,s.add(a,o,l,c);let f=ff(s,{aerial:!0,shadow:c}),d=pf(s),h=new sn,p=new Map,m;i.toneMapping=Yi,i.shadowMap.enabled=!0,i.shadowMap.type=zr,Object.assign(a.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:5,far:16}),a.shadow.camera.updateProjectionMatrix(),a.shadow.mapSize.setScalar(e?1024:2048),a.shadow.radius=1.6,a.shadow.normalBias=.003,a.shadow.bias=-12e-5;let x=globalThis.innerWidth>=1100?1920:1440;function g(y,b,S,M=null,E="EO",R,_=0,A){E=bs(E);let P=xt(S,0,1),T=y?.kind==="aircraft",I=y?.kind==="shore"&&y.theme;if(e){let re=A?.width??x,De=A?.height??x*.75;(i.domElement.width!==re||i.domElement.height!==De)&&i.setSize(re,De,!1)}else{let re=.55+P*.45;i.setSize(Math.round(ea*re),Math.round(ta*re),!1)}m&&(m.visible=!1);let N=y&&p.get(y.id);if(y&&!N){N=I?rx(I):Og(y),!I&&!T&&(N.userData.waterPhase=D4(y.id)),p.set(y.id,N),s.add(N);let re=N.getObjectByName("wake");re&&(re.visible=!1)}m=N,c.visible=!!N&&!T;let D=E==="SAR"?new V(.68,.75,-.35).normalize():L4(y||R,b,n),H=Ot.smoothstep(D.y,-.09,.12),k=1-Ot.smoothstep(D.y,.015,.4);N&&(N.visible=!0,I?xu(N,b,1-H):Vp(N,b,1-H)),r.fov=e?T?34:45:T?23:28.5,r.updateProjectionMatrix(),N4(r,N,b,T,t,I);let B=I==="yard"?10:I?6:3;a.shadow.camera.right!==B&&(Object.assign(a.shadow.camera,{left:-B,right:B,top:B,bottom:-B,near:I?1:5,far:I?23:16}),a.shadow.camera.updateProjectionMatrix()),l.position.set(-r.position.x,0,-r.position.z).normalize(),l.position.y=.46,l.intensity=.22+.32*H;let Q=E==="EO"?xt(_,0,1):0;c.material.opacity=.27*Ot.smoothstep(D.y,.025,.24)*(1-.88*Q),d(r,M,4),a.position.copy(D).multiplyScalar(10),a.color.setHex(16772304).lerp(new Ze(16750421),.86*k),a.intensity=3.1*H*(1-.77*Q),a.castShadow=D.y>.025,o.intensity=.46+(1.29+.58*Q)*H,i.toneMappingExposure=1.12+.24*(1-H);let W=new V(0,T?-2:0,0),ae=!!y&&!I&&!T,ie=T&&!!pn(y);if(f({p:W,model:h,shore:I,hull:ae,highBackdrop:ie,variant:N?.userData.waterPhase,moving:ae&&P4(y.route,b)},r,D,b,_),e&&A){let{zoom:re,x:De,y:Ue,width:K,height:fe}=A,X=Math.min(4,3*K/fe),j=Math.min(3,4*fe/K);r.setViewOffset(4*re,3*re,2*re-X*(.5+De),1.5*re-j*(.5+Ue),X,j)}try{i.render(s,r)}finally{e&&A&&r.clearViewOffset()}return e?i.domElement:k4(i.domElement,P,b)}function u(){let y=new Set;s.traverse(b=>{b.shadow?.dispose(),b.geometry?.dispose();let S=b.material?.uniforms?.noiseMap?.value;S&&y.add(S),b.material?.dispose()}),y.forEach(b=>b.dispose()),i.dispose(),i.forceContextLoss()}function v(){if(!m?.visible)return null;let y=new bt().multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);if(m.userData.photoBounds){let A=m.userData.photoBounds.clone().applyMatrix4(y.multiply(m.matrixWorld));return{left:(1+A.min.x)/2,right:(1+A.max.x)/2,top:(1-A.max.y)/2,bottom:(1-A.min.y)/2}}let b=new bt,S=new V,M=1/0,E=1/0,R=-1/0,_=-1/0;return m.traverseVisible(A=>{let P=A.geometry?.attributes?.position;if(!(!A.isMesh||A.name==="wake"||!P)){b.multiplyMatrices(y,A.matrixWorld);for(let T=0;T<P.count;T++){S.fromBufferAttribute(P,T).applyMatrix4(b);let I=.5+.5*S.x,N=.5-.5*S.y;M=Math.min(M,I),R=Math.max(R,I),E=Math.min(E,N),_=Math.max(_,N)}}}),Number.isFinite(M)?{left:M,top:E,right:R,bottom:_}:null}return{render:g,dispose:u,subjectBounds:v}}var vu=1;function ox(n,e){return n.artRevision===vu?!0:e.kind==="shore"?e.theme!=="yard":pn(e)?!1:!["onyx","ember","rescue","research"].includes(Ii(e))}function lx(n,e){let t=e.shotId?n.findIndex(s=>s.shotId===e.shotId):-1,i=t>=0?n.slice(t+1):n.filter(s=>s.t<e.t||!e.archived&&!!e.shotId&&s.t===e.t);return[...i.filter(s=>s.alias===e.alias),...i.filter(s=>s.alias!==e.alias)]}function Pf(n){let e=Math.floor(n.t),t=[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(s=>String(s).padStart(2,"0")).join("")+"Z",i=String(n.shotId||"").replace(/[^a-z0-9]/gi,"").slice(-9);return["Watchfloor",n.alias,n.mode,t,i].filter(Boolean).join("-").replace(/[^a-z0-9]+/gi,"-")}var F4=["detail","framing","weather","interference","darkness"];function Ll(n){let e=F4.filter(t=>Number.isFinite(n?.[t])&&n[t]>=0&&n[t]<=1).map(t=>[t,n[t]]);return e.length?Object.fromEntries(e):void 0}function so({quality:n,conditions:e}){return Object.entries({quality:n,...Ll(e)}).filter(([,t])=>Number.isFinite(t)).map(([t,i])=>t[0].toUpperCase()+t.slice(1)+" "+Math.round(i*100)+"%").join(" \xB7 ")}var U4=10,yu=n=>n.sort((e,t)=>t.t-e.t).slice(0,U4),bu=new Map,wu="image/jpeg";function cx({id:n,seed:e,epoch:t}){let i=JSON.stringify([n,e,t]);return bu.has(i)||bu.set(i,{key:i,pending:Promise.resolve()}),bu.get(i)}function kf(n){if(!n)return null;let{alias:e,source:t,mode:i,t:s,quality:r}=n;if(![e,t,i].every(o=>typeof o=="string")||!Number.isFinite(s)||s<0||!Number.isFinite(r))return null;let a=Ll(n.conditions);return{alias:e,source:t,mode:i,t:s,quality:r,...a?{conditions:a}:{},...Number.isSafeInteger(n.artRevision)&&n.artRevision>0?{artRevision:n.artRevision}:{},...typeof n.sourceId=="string"&&n.sourceId?{sourceId:n.sourceId}:{},...typeof n.pirId=="string"&&n.pirId?{pirId:n.pirId}:{},...typeof n.shotId=="string"?{shotId:n.shotId}:{}}}function O4(n){let e=Math.min(1,320/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL(wu,.75)}function dx(n){return kf(n)&&n.image instanceof Blob&&n.image.type===wu&&n.image.size>0&&typeof n.thumbnail=="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(n.thumbnail)}function z4(){return new Promise((n,e)=>{let t=indexedDB.open("watchfloor.film-roll",1);t.onupgradeneeded=()=>t.result.createObjectStore("rolls"),t.onerror=e,t.onblocked=()=>{t.onsuccess=()=>t.result.close(),e()},t.onsuccess=()=>n(t.result)})}async function fx(n,e){let t,i=n.session?.frames??[],s=n.session?.unreadable??!1,r=!!n.session,a=!1;try{r||(t=await z4(),await new Promise((o,l)=>{let c=t.transaction("rolls",e?"readwrite":"readonly");c.oncomplete=o,c.onabort=l;let f=c.objectStore("rolls"),d=f.get(n.key);d.onerror=l,d.onsuccess=()=>{let h=d.result===void 0?[]:d.result,p=Array.isArray(h)?h.filter(dx):[];if(s=!Array.isArray(h)||p.length!==h.length,i=yu(p),a=!0,e){let m=yu([e,...i]);if(!m.includes(e))return;try{f.put(m,n.key)}catch(x){l(x)}}}}))}catch{r=!0,(!a||!e)&&(i=[],s=!0)}finally{t?.close()}return e&&(i=yu([e,...i])),e&&r&&(n.session={frames:i,unreadable:s}),{frames:i,sessionOnly:r,unreadable:s}}async function hx(n,e,t){let i=kf(t);if(!i||!e?.width||!e.height)return"failed";let s=cx(n);try{let r=O4(e),a=new Promise(o=>e.toBlob(o,wu,.9)).catch(()=>null);return s.pending=s.pending.then(async()=>{let o=await a,l={...i,artRevision:vu,image:o,thumbnail:r};if(!dx(l))return"failed";let{sessionOnly:c,frames:f}=await fx(s,l);return f.includes(l)?c?"session":"saved":"outside-roll"}),s.pending}catch{return"failed"}}function B4(n){return new Promise(e=>{let t=new FileReader;t.onload=()=>e({...kf(n),thumbnail:n.thumbnail,url:t.result}),t.onerror=t.onabort=()=>e(null),t.readAsDataURL(n.image)}).catch(()=>null)}async function H4(n,e){let t=cx(n),i=t.pending.then(()=>fx(t));t.pending=i.then(()=>{},()=>{});let{frames:s,sessionOnly:r,unreadable:a}=await i;return{frames:s.filter(o=>o.t<=e),sessionOnly:r,unreadable:a}}async function Dl(n,e){let{frames:t,sessionOnly:i,unreadable:s}=await H4(n,e);return{rows:t.map(a=>({...kf(a),thumbnail:a.thumbnail,load:()=>B4(a)})),sessionOnly:i,unreadable:s}}function px(n,e,t){if(!t?.arrived||e.size<2)return e;let i=n.pirs?.find(c=>c.id===t.pirId),s=new Set(i?.assets);t.subject&&s.add(t.subject);let r=new Map(n.assets.map(c=>[c.id,c])),a=new Set(["survey","support","research","rescue","onyx","ember","kestrel","morrow"]),o=[],l=new Map;for(let[c,f]of e){let d=r.get(c),h=d&&(pn(d)||Ii(d)),p=c===t.subject?0:(s.has(c)?1:3)+(a.has(h)?0:1),m=p+"/"+(h||d?.kind),x=l.get(m)||0;l.set(m,x+1),o.push({id:c,frame:f,rank:p,seen:x})}return o.sort((c,f)=>c.rank-f.rank||c.seen-f.seen),new Map(o.map(({id:c,frame:f})=>[c,f]))}function ux(n){if(pi(n))return"Automatic orbit";let e=Gn(n);return e?e+" drone":"No camera"}function V4(n,e){let t=n.evidence_requirements||{},i={EO:["EO"],RF:["RF"]}[n.preferred_sensor]??["EO","SAR"],s=t.accepted_sensors??i;return{modes:["EO",e==="RADAR"||!s.includes("SAR")?"RADAR":"SAR"].filter(a=>Jn(s,a)),minimum:t.minimum_confidence??.6}}function mx(n,e,t,i,{preferred:s,initialFraming:r,renderEarth:a,encounters:o=!0,onAssign:l,onExit:c,onSource:f,onShutter:d,onNotice:h,onPlayback:p}){let[m]=zl(i);if(!m)throw new TypeError("Select a rostered drone or satellite.");let x=o&&e.meta?.fictional&&i.kind==="aircraft",g=i.kind!=="satellite",u=K=>g?li(e,i.id,K):null,v=new Map(g?(e.pirs||[]).map(K=>[K.id,V4(K,m)]):[]),y,b=!1,S=1,M=1,E=!1,R=!1,_=!!s,A=null,P=(e.seed||0)+[...e.assets,...e.satellites||[]].indexOf(i)*31,T=s,I,N=-1/0,D,H=[],k=!1,B="",Q,W=!1,ae=!1;Dl(e,e.duration).then(({rows:K})=>{k||(H=K.map(fe=>fe.t))});let ie=(K,fe=u(K))=>fe?.returning||fe?.complete?new Map:px(e,Fs(e,K,i.id),fe);function re(K,fe=!1){if(k)return;let X=t.t,j=H.filter(oe=>oe<=X).length,te=Ui(e,i.id,X),he=te?0:oi(e,i.id,X)?.secondsLeft??0,J=he>0,de=x&&!te?i1(e,i.id,X):null,q=de!==null,Z=te?.id!==Q?.id||q!==W||J!==ae,le=[X,t.playing,t.rate,j,T,m,b,S].join("/"),pe=E&&!R?90:40;if(!fe&&!Z&&(!q&&K-N<pe||le===B))return;Q=te,W=q,ae=J,N=K,B=le;let z=u(X),ke=ie(X,z);!te&&!ke.has(T)&&(T=ke.keys().next().value,_=!1);let ve=z&&!z.arrived,Ee=z?.arrived&&ke.size?z.pirId:null;Ee&&A!==Ee&&!_&&(T=ke.keys().next().value),A=Ee;let $=ke.get(T),L=$?e.assets.find(oe=>oe.id===T):null,C=z?.returning||z?.complete;R=g&&!te&&(C||!b&&(!$||ve&&!_)),E=!!a&&!te&&(b||R||!$&&!q);let G=R?M:S,se=B1(e,i,E?null:L,m,X,E?1:$?.quality),xe=null;if(E)xe=a(i,X,G,R,de);else if(!te&&($||J||q)){y??(y=ax(e.epoch,{live:!0,orbital:i.kind==="satellite"}));let oe=V1(se,m),Oe=Te=>y.render(L,X,oe?1:se.detail,de,m,i,se.weather,Te);xe=oe?Oe:Oe()}D=xe&&$&&!E&&!q?{t:X,pirId:z?.pirId,alias:$.alias,source:i.name,sourceId:i.id,mode:m,conditions:se}:null,I.update({mode:m,frame:xe,flyby:q,secondsLeft:he,interruption:te,alias:$?.alias,t:X,overview:E,earthZoom:G,inTransit:R,flight:z,rule:v.get(z?.pirId),conditions:se,playing:t.playing,rate:t.rate,seed:P,available:ke.size,shots:j})}function De(){I=X1(n,{source:ht(i),sourceAsset:i,mode:m,initialFraming:r,onAssign:l,onExit:c,onSource:()=>f(T),onEarth:a?K=>{Ui(e,i.id,t.t)||(K==null?(b=!b,b||(_=!!T)):R?M=xt(K,1,16):S=xt(K,1,16),re(performance.now(),!0))}:void 0,onTime:K=>{Bl(t,K),p?.(),re(performance.now(),!0)},onCycle:K=>{let fe=[...ie(t.t).keys()];b=!1,_=!0,fe.length&&(T=fe[(Math.max(0,fe.indexOf(T))+fe.length+K)%fe.length]),re(performance.now(),!0)},onShutter:(K,fe)=>{if(W)return;if(E){if(R||Ui(e,i.id,t.t))return;Rp(K,"Watchfloor-Earth-"+m+"-"+Math.floor(t.t)+"s.png").catch(()=>h("Could not save the Earth view."));return}if(!D||!ie(t.t).has(T)){re(performance.now(),!0);return}let X=document.createElement("canvas");X.width=K.width,X.height=K.height,X.getContext("2d").drawImage(K,0,0);let j=H1(y.subjectBounds(),fe,X.width/X.height);D.conditions={...D.conditions,framing:j},D.quality=D.conditions.detail*j,D.shotId=Za();let te=hx(e,X,D);d({frame:X,framing:fe,saved:te,asset:e.assets.find(he=>he.id===T),...D})}}),re(performance.now(),!0)}function Ue(){k=!0,I?.dispose(),y?.dispose()}try{De()}catch(K){throw Ue(),K}return{update:re,dispose:Ue}}var gx=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),G4=`<style>
.wf-photo-recap{color:#bad1dc;font:13px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wf-photo-recap header,.wf-photo-recap .pr-frame,.wf-photo-recap .pr-stats{display:flex;align-items:center;gap:12px}
.wf-photo-recap header{justify-content:space-between;flex-wrap:wrap;gap:4px 12px}
.wf-photo-recap h3{margin:0;font-size:16px;font-weight:550;color:#edf7fc}
.wf-photo-recap button{display:flex;align-items:center;gap:7px;color:#9de6e2;min-height:40px;padding:0 3px;background:none;border:0;font:inherit;cursor:pointer}
.wf-photo-recap button:hover{text-decoration:underline}
.wf-photo-recap button:focus-visible{outline:2px solid #9de6e2;outline-offset:2px}
.wf-photo-recap .pr-frame{gap:16px;background:linear-gradient(110deg,#153544,#102631 75%);border-radius:5px;padding:14px 16px}
.wf-photo-recap .pr-label{display:block;color:#efcd99;text-transform:uppercase;letter-spacing:1.25px;font-size:10px;font-weight:600}
.wf-photo-recap .pr-frame strong{display:block;color:#f1f8fb;font-size:18px;line-height:1.25;font-weight:500;margin:3px 0}
.wf-photo-recap .pr-score{position:relative;flex:none;display:grid;place-content:center;text-align:center;width:74px;height:74px;color:#a2f0e4}
.wf-photo-recap .pr-score svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.wf-photo-recap .pr-score b{font-size:19px;font-weight:550;line-height:1.2}
.wf-photo-recap .pr-score span{font-size:11px;color:#cae2e8}
.wf-photo-recap .pr-stats{margin-top:8px;gap:4px 20px;flex-wrap:wrap}
.wf-photo-recap .pr-stats b{color:#edf7fc;font-weight:600}
.wf-photo-recap .pr-empty{margin:2px 0 10px;color:#bad1dc;font:inherit}
@media(max-width:520px){
  .wf-photo-recap .pr-frame{padding:11px;gap:11px}
  .wf-photo-recap .pr-frame strong{font-size:16px}
  .wf-photo-recap .pr-stats{font-size:12px;gap:4px 12px}
}
</style>`,_u=n=>n.correct&&typeof n.answer=="string"&&n.answer.trim()&&n.answer===n.expected,xx=n=>n.answer==="Boat repair yard"?"Shipyard":n.answer;function W4(n){let e=Math.round(n.quality*100),t=_u(n)?xx(n):n.alias,i=[_u(n)?n.alias:"Identification missed",n.source,n.mode,Qe(n.t)+" UTC"].filter(Boolean).map(gx).join(" \xB7 ");return`<div class="pr-frame">
    <div class="pr-score">
      <svg viewBox="0 0 80 80" fill="none" stroke-width="4" aria-hidden="true">
        <circle cx="40" cy="40" r="36" stroke="#335462"/>
        <circle cx="40" cy="40" r="36" pathLength="100" stroke="currentColor" stroke-dasharray="${e} 100"/>
      </svg>
      <b>${e}%</b><span>Clarity</span>
    </div>
    <div><span class="pr-label">Clearest frame</span><strong>${gx(t)}</strong>${i}</div>
  </div>`}function vx(n,e,t=[]){let i=Math.min(e,n.duration??1/0),s=t.filter(c=>Number.isFinite(c?.t)&&c.t>=0&&c.t<=i&&typeof c.correct=="boolean"),r=s.filter(_u),a=new Set(r.map(xx)).size,o=s.reduce((c,f)=>!Number.isFinite(f.quality)||f.quality<0||f.quality>1?c:!c||f.quality>c.quality||f.quality===c.quality&&f.t>c.t?f:c,null),l=s.length?`<div class="pr-stats">
    <span><b>${r.length} of ${s.length}</b> correct</span>
    <span><b>${a}</b> subject ${a===1?"type":"types"} identified</span>
  </div>`:'<p class="pr-empty">Check a photo match to see your highlights here.</p>';return`${G4}<section class="wf-photo-recap" aria-label="Photo highlights">
    <header><h3>Photo highlights</h3>
      <button type="button" data-open-roll="true">Open photo roll
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M1 8h13m-5-5 5 5-5 5"/></svg>
      </button>
    </header>
    ${o?W4(o):""}${l}
  </section>`}var q4={EO:["EO"],SAR:["EO","SAR"],RF:["RF"]},yx={EO:"EO (color)",SAR:"SAR or RADAR (monochrome)",RADAR:"RADAR (monochrome)"};function wx(n){let e=n.assets||[],t=new Map(e.filter(r=>r.side==="red"&&r.fictional!==!1).map(r=>[yf(n,r.id),r.id])),i=Mr(n),s=new Map((n.pirs||[]).map(r=>[r.id,r]));return{contacts:t,cameras:i,pirs:s}}function Eu(n,e,t){return!e||e.kind==="satellite"?null:t.pirId?t.pirId:e.launchAt===void 0?null:li(n,e.id,t.t)?.pirId??null}var bx=n=>Qe(n).slice(0,5),Mu=([n,e])=>bx(n)+"\u2013"+bx(e);function Tu(n,e){return n.evidence_requirements?.windows?.findIndex(([t,i])=>e>=t&&e<i)}function Au(n,e,t,i,s=!1){if(!n)return"This assignment is no longer available.";if(i.sourceId&&e?.id!==i.sourceId)return"The camera and the saved photo source do not match.";let{t:r,mode:a,quality:o}=i;if(fr(e,r))return"This photo was taken after the pass ended.";if(Zt(e,r))return"The camera was parked when this photo was taken.";if(!i.correct||!i.answer||i.answer!==i.expected)return"Match both the subject and its feature.";let l=s&&i.photoRules==null&&n.originalPhotoAssets?.includes(t);if(!t||!(n.assets?.includes(t)||l))return"This subject does not match the assignment.";if(!Number.isFinite(r)||r<(n.issued??0)||r>=n.deadline)return"This photo was taken outside the assignment period.";let c=n.evidence_requirements||{},d=(c.accepted_sensors??q4[n.preferred_sensor]??["EO","SAR"]).filter(p=>Object.hasOwn(yx,p));if(!d.length)return"This requirement cannot be answered with a photo.";if(!Jn(d,a))return"Use "+d.map(p=>yx[p]).join(" or ")+" for this assignment.";if(Tu(n,r)===-1)return"Take one photo in each window, "+c.windows.map(Mu).join(" and ")+" UTC.";let h=c.minimum_confidence??.6;return!Number.isFinite(o)||o<=0||o>1||o<h?"This assignment needs at least "+Math.round(h*100)+"% photo quality.":null}var _x=(n,e)=>`photo:${n.id}:chapter:${e}`;function Su(n,e,t){let i=Tu(n,t.t);return i==null?`photo:${n.id}:${e.id}:${t.t}:${t.alias}`:_x(n,i)}function X4(n,e,t,i,s){let{windows:r,minimum_observations:a=1}=t.evidence_requirements||{};if(!r&&a<=1)return"This photo qualifies for the assignment.";let o=Su(t,i,s),l=new Set([o]),c=!1;for(let g of Wl(n,s.t)){let u=e.cameras.get(g.source);if(!u)continue;let v=Eu(n,u,g);if((v?v!==t.id:u.launchAt!==void 0)||Au(t,u,e.contacts.get(g.alias),g,!0))continue;let y=Su(t,u,g);l.add(y),y===o&&(g.t<s.t||g.source!==s.source||g.alias!==s.alias||g.mode!==s.mode||g.quality!==s.quality)&&(c=!0)}let f=Math.min(l.size,a)+" of "+a+" photos credited.";if(!r)return f+(c?" Retakes of this frame count once.":"");let d=Tu(t,s.t),h=c?"Window "+(d+1)+" already filled. Only the clearest shot counts.":"This photo qualifies for window "+(d+1)+".";if(l.size>=a)return h+" "+f;let p=r.filter((g,u)=>!l.has(_x(t,u))),m=p.find(([g])=>g>s.t),x=m?"Next window "+Mu(m)+" UTC.":p.length?"Rewind to "+Mu(p[0])+" UTC.":"";return[h,f,x].filter(Boolean).join(" ")}function Mx(n,e){let t=wx(n),i=t.cameras.get(e.source),s=Eu(n,i,e);if(!s)return null;let r=t.pirs.get(s),a=Au(r,i,t.contacts.get(e.alias),e);return{pirId:s,eligible:!a,reason:a??X4(n,t,r,i,e)}}function Sx(n,e){let t=Wl(n,e);if(!t.length)return[];let{contacts:i,cameras:s,pirs:r}=wx(n),a=new Map;for(let o of t){let{alias:l,source:c,t:f,mode:d,quality:h}=o,p=i.get(l),m=s.get(c);if(!m)continue;let x=m.id,g=Eu(n,m,o);if(!(m.launchAt!==void 0&&!g))for(let u of g?[r.get(g)]:r.values()){if(Au(u,m,p,o,!0))continue;let v=Su(u,m,o);if(a.has(v)&&a.get(v).result.confidence>=h)continue;let{expected:y}=oa(o);a.set(v,{id:v,t:f,completed_at:f,pir:u.id,asset:x,result:{summary:`Photo of ${l} \xB7 ${y}`,sensor:d,confidence:h,explanation:`Captured via ${ht(m)} \xB7 Photo quality ${Math.round(h*100)}%.`}})}}return[...a.values()]}function Ru(n,e){return Uint8ClampedArray.from({length:256},(t,i)=>(Math.min(255,i*n)-127.5)*e+127.5)}function $4(n,e,t,i,s){if(n.drawImage(e,t,t),i===1&&s===1)return;let r=n.getImageData(t,t,e.width,e.height),a=Ru(i,s),{data:o}=r;for(let l=0;l<o.length;l+=4)o[l]=a[o[l]],o[l+1]=a[o[l+1]],o[l+2]=a[o[l+2]];n.putImageData(r,t,t)}function j4(n,{alias:e,mode:t,t:i,quality:s,conditions:r,gain:a=1,contrast:o=1}){let l=document.createElement("canvas"),c=so({quality:s,conditions:r}),f=Math.round(n.width*.035);l.width=n.width+2*f,l.height=f+n.height+Math.round(n.width*(c?.145:.11));let d=l.getContext("2d",{alpha:!1});return d.fillStyle="#f7f5ed",d.fillRect(0,0,l.width,l.height),$4(d,n,f,a,o),d.translate(f,f+n.height),d.scale(n.width/1e3,n.width/1e3),d.fillStyle="#286965",d.font='600 13px "Helvetica Neue", Arial, sans-serif',d.letterSpacing="3px",d.fillText("WATCHFLOOR",0,39),d.letterSpacing="0px",d.fillStyle="#142e38",d.font="34px Georgia, serif",d.fillText(e,0,79,680),d.textAlign="right",d.font="19px ui-monospace, monospace",d.fillText(Qe(i)+" UTC",1e3,77),d.fillStyle="#286965",d.font='600 14px "Helvetica Neue", Arial, sans-serif',d.letterSpacing="2px",d.fillText(t+" FILTER",1e3,39,280),c&&(d.textAlign="left",d.font="16px ui-monospace, monospace",d.letterSpacing="0px",d.fillText(c,0,115,1e3)),l}async function Ex(n,e){let t=j4(n,e),i=await new Promise(r=>t.toBlob(r,"image/png"));if(!i)throw new Error("Could not encode the print");let s=document.createElement("a");s.download=Pf(e)+".png",s.href=URL.createObjectURL(i);try{s.click()}finally{setTimeout(()=>URL.revokeObjectURL(s.href),3e4)}}var Y4=[["Survey vessel","A-frame and reel","The yellow frame spans the stern. A cable runs from a large reel up to the crossbar."],["Support vessel","Crane and crates","A single yellow crane reaches back over the work deck beside two rows of strapped crates."],["Floating transfer vessel","Parallel pipes","Long parallel pipes cross a rust-red deck between rows of circular fittings."],["Container ship","Two deck cranes","Two cranes stand on opposite sides of the cargo bays."],["Rescue vessel","Paired launches","Two small launches sit side by side behind the bridge."],["Research vessel","Domes and sample cage","Two white domes stand behind the bridge. A round sampling cage hangs from a tall lattice frame at the stern."],["Ship with enclosed deck","Closed boat shed","A broad roof and shutter doors enclose the space just forward of the stern."],["Ship carrying boats","Open boat deck","Two boats hang above the open deck, one on each side of a narrow walkway."]];function Z4(n,e){let{featureIndex:t,accepted:i}=$1(n,e),s=["Jet aircraft","Glider","Helicopter","Propeller aircraft"],r=i.map(o=>ou[o].toLowerCase()).join(" and "),a=i.length>1?"The main subject is a jet. Its nose points between the "+r+" edges of the photo.":"The main subject is a jet. Its nose points toward the "+r+" edge of the photo.";return{category:"description",index:0,featureIndex:t,accepted:i,prompt:"Where does the nose point?",options:s.map((o,l)=>[o,ou[l],a])}}var J4=[["Shipyard","Gantry and cradle","A travelling gantry spans the slipway. Scaffolding surrounds a steel hull on blocks beside the ribbed fabrication halls."],["Solar farm","Rows of blue panels","The blue panels form parallel rows beside the service sheds. Look for the gaps between rows."],["Coastal wind farm","Three tall rotors","Three towers rise above the shore. Look for the long blades meeting at a hub on each tower."],["Greenhouses","Glass roof ridges"]],jn=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"
  fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,K4="M2 22h36l7-3-4 9H6zm29 0V11h9l-1 9m-8-5h8m-5-4V6m-2 0h4",Q4=["M5 22V9h21v13M2 9h27M12 22a4 4 0 1 1 8 0M16 18l10-9","M3 22v-5h9v5m2 0v-5h8v5m2 0V11h4v11M26 11 8 5l-2 2 18 7M7 7v6","M3 20V11h25v9M3 14h25M3 17h25M8 11V7h4v4m8 0V7h4v4","M5 22V9h3v13M5 9l9-6M8 11l6-8m1 19V9h3v13m-3-13 9-6-6 8M20 22v-6h9v6M10 22v-6h3v6","M3 20h11l-2-4H4zm13 0h12l-3-4h-8zM4 15h8m6 0h7M7 15v-3h3v3m11 0v-3h3v3M6 25h5","M4 22V3h8v19M4 4l8 6-8 5 8 6M4 4H1v11m0 0h5v5H1zM24 22v-7h6v7M24 15a3 3 0 1 1 6 0m-8 0a3 3 0 1 0-6 0v7","M3 22V9h21l4 5v8M6 22v-9h15v9M6 16h15M6 19h15","M3 22V11h2v11M5 12h9M7 15h18l-4 5H10zM11 15l2-4h6l2 4"].map(n=>K4+n),eS=["M2 28h44M4 28 6 7h2l1 21m17 0 1-21h2l2 21M2 3h30v4H2zM16 7v5l-2 2h4M10 18h15l-3 5h-9zM14 23v5m7-5v5M33 28V12l6-2 7 2v16m-10-1v-9h7v9m-7-6h7","M2 28h44M6 12h15l-3 11H3zM10 12 7 23m10-11-3 11M5 17h14M10 23v5M29 12h15l-3 11H26zM33 12l-3 11m10-11-3 11M28 17h14m-9 6v5M20 8a4 4 0 1 1 8 0m-12 0h-2m18 0h2M18 4l-2-2m14 2 2-2","M2 28h44M8 28l1-13 1 13M9 15V8m0 7-6 4m6-4 6 4M23 28l1-17 1 17M24 11V2m0 9-8 5m8-5 8 5M38 28l1-13 1 13M39 15V8m0 7-6 4m6-4 6 4","M3 28V13l10-8 11 8 11-8 10 8v15zM3 13h42M3 20h42M8 9v19M13 5v23M18 9v19M24 13v15M30 9v19M35 5v23M40 9v19"];function tS(n,e=0,t=!1){if(n.kind==="shore")return{category:"shore site",options:J4,sketches:eS,index:{yard:0,solar:1,wind:2}[n.theme]};if(pn(n))return Z4(e,t);let i={survey:0,support:1,transfer:2,container:3,rescue:4,research:5,onyx:6,ember:7}[Ii(n)],s=Number(n.id.split("-").at(-1))%2===0,r=i>=6||i===0||i===1?[0,6,1,7]:i<4?s?[7,6,2,3]:[0,1,2,3]:s?[4,5,6,7]:[0,6,4,5];return{category:"vessel",options:r.map(a=>Y4[a]),sketches:r.map(a=>Q4[a]),index:r.indexOf(i)}}function nS(n){return`<svg viewBox="0 0 48 32" width="52" height="35" stroke="currentColor" stroke-width="1.3"
    stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">
    <path d="${n}"/></svg>`}function iS(n,e,t){let i=document.createElement("canvas");i.width=112,i.height=72;let s=i.getContext("2d");s.drawImage(n,0,0,i.width,i.height);let{data:r}=s.getImageData(0,0,i.width,i.height);return(a,o)=>{let l=new Uint16Array(64),c=Ru(a,o);for(let d=0;d<r.length;d+=4){let h=.2126*c[r[d]]+.7152*c[r[d+1]]+.0722*c[r[d+2]];l[Math.floor(h/4)]++}if(t){let d=h=>{let p=h*r.length/4;return l.findIndex(m=>(p-=m)<=0)};t(d(.1),d(.5),d(.9)),t=null}let f=Math.max(...l);e.setAttribute("d",Array.from(l,(d,h)=>`M${h} 32v-${Math.round(31*Math.sqrt(d/f))}`).join(""))}}function sS(n,{weather:e,interference:t,darkness:i,detail:s,framing:r}={},a,o,l){return r<.45?"Tight crop or off-center subject. Check the edges for missing features.":t>.5?"Interference can break up outlines. Check that lines connect across the frame.":o<14||i>.65?"Dark frame. Raise exposure to separate shapes in shadow.":o>51?"Bright frame. Lower exposure to check the highlights.":l-a<10||e>.55?"Try more contrast to separate faint outlines from the background.":s<.5||n<.6?"Fine details may be lost. Compare large shapes before deciding.":"Check the edges of the frame and the details in shadow."}function rS(n,e,t){let i=n("[data-exposure]"),s=n("[data-contrast]"),r=n("[data-neutral]"),a=n(".im-view"),o=iS(e,n(".im-histogram path"),t),l;function c(){let f=i.valueAsNumber,d=s.valueAsNumber,h=2**f,p=1+d/100;l={gain:h,contrast:p},r.disabled=!f&&!d,a.style.setProperty("--tones",r.disabled?"none":`brightness(${h}) contrast(${p})`),n("[data-ev]").textContent=(f>0?"+":"")+f.toFixed(1)+" EV",n("[data-percent]").textContent=(d>0?"+":"")+d+"%",o(h,p)}return r.onclick=()=>{i.value=s.value="0",c(),i.focus({preventScroll:!0})},i.oninput=s.oninput=c,c(),()=>l}function Tx(n,{asset:e,alias:t,source:i,mode:s,quality:r,conditions:a,t:o,orbital:l=!1,frame:c,shotId:f,storage:d,onClose:h,onSubmit:p,previousShot:m,comparisons:x=[],loadComparison:g,onRetake:u,clock:v,onPlayback:y}){a=Ll(a);let b=[2,0,3,1],S=document.activeElement,{category:M,options:E,sketches:R,index:_,accepted:A=[_],prompt:P="Which feature can you see?"}=tS(e,o,l),[T,,I]=E[_],N=document.createElement("section");N.className="wf-imagery",N.setAttribute("role","dialog"),N.setAttribute("aria-modal","true"),N.setAttribute("aria-label","Image review"),N.innerHTML=`
    <header class="im-top">
      ${v?`<div class="im-watch" role="group" aria-label="Watch playback">
        <div><b></b><time aria-label="Watch time"></time></div>
        <button type="button" data-slower aria-label="Slower playback" title="Slower playback">${jn("M11 6l-8 6 8 6zM21 6l-8 6 8 6z")}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster aria-label="Faster playback" title="Faster playback">${jn("M3 6l8 6-8 6zM13 6l8 6-8 6z")}</button>
      </div>`:'<div class="im-title im-label">Image review</div>'}
      <div class="im-meta"><strong class="im-contact"></strong><span class="im-source"></span></div>
      <div class="im-readings"><div class="im-quality"></div><time aria-label="Capture time">Photo ${Qe(o)}Z</time></div>
      <button type="button" data-print aria-label="Save print as PNG" title="Save the full current photo with your adjustments as a framed PNG">${jn("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save print</span></button>
      <button type="button" data-retake hidden aria-label="Retake photo" title="Retake photo">${jn("M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0")}<span>Retake</span></button>
      <button type="button" data-close aria-label="Close image review" title="Close (Esc)">${jn("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="im-workspace">
      <div class="im-storage" id="im-storage" role="status"></div>
      <div class="im-view">
        <div class="im-film" role="img" aria-label="Captured image of the contact"></div>
        <div class="im-comparison" hidden>
          <div class="im-mask"><img class="im-film" draggable="false" alt="Previous photograph"></div>
          <span class="im-prior"></span>
          <span class="im-current"></span>
          <select class="im-picker" aria-label="Earlier photo to compare" hidden></select>
          <div class="im-divider" role="slider" aria-label="Comparison divider" tabindex="0" aria-valuemin="0" aria-valuemax="100">
            ${jn("M9 8l-4 4 4 4m6-8 4 4-4 4")}</div>
        </div>
        <div class="im-print-status" role="status" aria-atomic="true"></div>
      </div>
      <div class="im-tools" role="group" aria-label="Image controls">
        <div class="im-zoom">
          <button type="button" data-out aria-label="Zoom out" title="Zoom out (\u2212)">${jn("M5 12h14")}</button>
          <output aria-label="Magnification" aria-live="off"></output>
          <button type="button" data-in aria-label="Zoom in" title="Zoom in (+)">${jn("M5 12h14M12 5v14")}</button>
          <button type="button" data-reset aria-label="Fit to view" title="Fit to view (0)">${jn("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button>
        </div>
        <button type="button" data-compare hidden aria-pressed="false" aria-label="Compare with previous photo">${jn("M10 5H3v14h7M14 5h7v14h-7M12 2v20")} Compare</button>
        <div class="im-tones">
          <svg class="im-histogram" aria-hidden="true" viewBox="0 0 64 32" preserveAspectRatio="none"><title>Current photo \xB7 brightness distribution</title><path/></svg>
          <label>Exposure <span data-ev></span><input type="range" aria-label="Exposure" data-exposure min="-2" max="2" step=".1" value="0"></label>
          <label>Contrast <span data-percent></span><input type="range" aria-label="Contrast" data-contrast min="-80" max="80" value="0"></label>
          <button type="button" data-neutral aria-label="Reset adjustments" title="Reset exposure and contrast">${jn("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
        </div>
      </div>
    </div>
    <div class="im-panel">
      <span class="im-step im-label">Visual identification</span>
      <div class="im-intro">
        <div class="im-mobile-heading">
          <span class="im-prompt">Zoom to 1.5\xD7 to inspect</span>
          <button type="button" class="im-details-toggle" aria-controls="im-details" aria-expanded="false">
            Image details ${jn("M6 9l6 6 6-6")}
          </button>
        </div>
        <div id="im-details">
          <h2>What\u2019s in the frame?</h2>
          <p class="im-guidance"></p>
          <div class="im-capture">${so({quality:r,conditions:a})}</div>
        </div>
      </div>
      <div role="group" aria-label="Observed feature">
        <h3>${P} <span class="im-locked">Zoom to 1.5\xD7</span></h3>
        <div class="im-features">${b.map((_e,He)=>`<button type="button" class="im-feature" aria-pressed="false" disabled><b aria-hidden="true">${"ABCD"[He]}</b>${E[_e][1]}</button>`).join("")}</div>
      </div>
      <div role="group" aria-label="Subject">
        <h3>Which ${M} fits?</h3>
        <div class="im-options">${E.map(([_e],He)=>`<button type="button" class="im-option" aria-pressed="false" disabled><b aria-hidden="true">${He+1}</b><span>${_e}</span>${R?nS(R[He]):""}</button>`).join("")}</div>
      </div>
      <div class="im-note">
        <div role="status" aria-atomic="true">
          <strong>Zoom to 1.5\xD7 to inspect the photo.</strong>
          <p>Scroll, pinch or press + to zoom. Drag to pan.</p>
          <div class="im-credit" hidden><strong></strong><p></p></div>
        </div>
        <div class="im-actions">
          <button type="button" data-skip>Leave unassessed</button>
          <button type="button" data-check disabled>Check match</button>
          <button hidden type="button" data-done>Back to globe ${jn("M3 12h18m-6-6 6 6-6 6")}</button>
        </div>
      </div>
    </div>`;let D=_e=>N.querySelector(_e);function H(){if(!v)return;let{playing:_e,rate:He,t:Je}=v,Et=_e?He<0?"Rewind":"Live":"Paused";D(".im-watch b").textContent=Et+" \xB7 "+Math.abs(He)+"\xD7",D(".im-watch time").textContent=Qe(Je)+"Z";let pt=D("[data-playback]"),zt=_e?"Pause (P)":"Play (P)";pt.title!==zt&&(pt.title=zt,pt.setAttribute("aria-label",zt),pt.innerHTML=jn(_e?"M8 5v14M16 5v14":"M7 4l12 8-12 8z")),D("[data-slower]").disabled=Math.abs(He)<=Sr[0],D("[data-faster]").disabled=Math.abs(He)>=Sr.at(-1)}function k(_e){Bl(v,_e),H(),y?.()}v&&(D("[data-playback]").onclick=()=>k("toggle"),D("[data-slower]").onclick=()=>k("slower"),D("[data-faster]").onclick=()=>k("faster"),H());let B=D(".im-view"),Q=D(".im-film"),W=D("[data-done]"),ae=D("[data-check]"),ie=D("[data-skip]"),re=D(".im-details-toggle"),De=!1;re.onclick=()=>{De=!De,re.setAttribute("aria-expanded",String(De))};let Ue=[...N.querySelectorAll(".im-feature")],K=[...N.querySelectorAll(".im-option")],fe=D("[data-in]"),X=D("[data-out]");D(".im-contact").textContent=t,D(".im-source").textContent=i?.name||(typeof i=="string"?i:"Captured image"),D(".im-quality").textContent="Quality "+Math.round(xt(r,0,1)*100)+"%";let j=D("[data-retake]");j.hidden=!u,j.onclick=()=>{G||j.hidden||!u||(ye(),u())};let te=rS(D,c,(_e,He,Je)=>{D(".im-guidance").textContent=sS(r,a,_e,He,Je)}),he=D("[data-print]"),J=D(".im-print-status"),de={failed:"Photo could not be saved. Use Save print before leaving this review.",session:"Photo saved for this session only. Use Save print to keep a copy.","outside-roll":"The roll already holds 10 later photos. You can still check this match. Use Save print to keep a copy."}[d];de&&(D(".im-storage").textContent=de,N.setAttribute("aria-describedby","im-storage"),he.setAttribute("aria-describedby","im-storage"));let q,Z=!1;he.onclick=async()=>{if(!(G||Z)){Z=!0,clearTimeout(q),he.setAttribute("aria-busy","true"),J.textContent="Preparing print\u2026";try{await Ex(c,{alias:t,mode:s,t:o,shotId:f,quality:r,conditions:a,...te()}),J.textContent="PNG download started"}catch{J.textContent="Couldn\u2019t save the print. Try again."}finally{Z=!1,he.setAttribute("aria-busy","false"),G||(q=setTimeout(()=>{J.textContent=""},3500))}}},Q.append(c),n.append(N);let le=1,pe=0,z=0,ke=0,ve=0,Ee=0,$=0,L=!1,C=!1,G=!1,se=new Map,xe=D(".im-comparison"),oe=D(".im-mask img"),Oe=D("[data-compare]"),Te=D(".im-divider"),ze=D(".im-picker"),$e=50;function Me(_e){$e=xt(Math.round(_e),0,100),xe.style.setProperty("--split",$e+"%"),Te.setAttribute("aria-valuenow",$e),Te.setAttribute("aria-valuetext",$e+"% previous photo")}if(m?.url){let He=function(Je){let Et=_e(Je);D(".im-prior").textContent="Previous \xB7 "+Qe(Je.t)+`Z
`+[Je.alias,Je.mode].filter(Boolean).join(" \xB7 "),oe.alt="Previous photograph \xB7 "+Et,Oe.title="Compare with "+Et,oe.src=Je.url};D(".im-current").textContent="Current \xB7 "+Qe(o)+`Z
`+t,oe.onload=()=>{Oe.hidden=!1};let _e=Je=>[Je.alias,Je.source,Je.mode,Qe(Je.t)+"Z"].filter(Boolean).join(" \xB7 ");if(He(m),x.length>1&&g){let Je=0,Et=0;for(let[pt,zt]of x.entries()){let Xt=document.createElement("option");Xt.value=String(pt),Xt.textContent=pt+1+"  \xB7  "+_e(zt),ze.append(Xt)}ze.hidden=!1,ze.onchange=async()=>{let pt=Number(ze.value),zt=++Et;ze.setAttribute("aria-busy","true");let Xt;try{Xt=pt===0?m:await g(x[pt])}catch{}G||zt!==Et||(ze.setAttribute("aria-busy","false"),Xt?.url?(Je=pt,He(Xt)):(ze.value=String(Je),clearTimeout(q),J.textContent="Couldn\u2019t open that photo. The previous photo is still shown.",q=setTimeout(()=>{J.textContent=""},3500)))}}Oe.onclick=()=>{xe.hidden=!xe.hidden,Oe.setAttribute("aria-pressed",String(!xe.hidden)),Me(50)},Te.onpointerdown=Je=>{Je.button||(Te.setPointerCapture(Je.pointerId),Te.focus({preventScroll:!0}))},Te.onpointermove=Je=>{if(!Te.hasPointerCapture(Je.pointerId))return;let Et=B.getBoundingClientRect();Me((Je.clientX-Et.left)/Et.width*100)}}function Pe(_e,He){D(".im-note strong").textContent=_e,D(".im-note p").textContent=He}function Fe(){let _e=Math.max(0,(ke*le-B.clientWidth)/2),He=Math.max(0,(ve*le-B.clientHeight)/2);pe=xt(pe,-_e,_e),z=xt(z,-He,He),B.style.setProperty("--position",`translate(${pe}px,${z}px) scale(${le}) translate(-50%,-50%)`),D("output").value=(Math.floor(le*10)/10).toFixed(1)+"\xD7",X.disabled=le<=1,fe.disabled=le>=6,!L&&le>=1.5&&(L=!0,D(".im-locked").hidden=!0,D(".im-prompt").textContent="Review photo",[...Ue,...K].forEach(Je=>Je.disabled=!1),Pe("Select a feature and a subject.","Use A\u2013D and 1\u20134, or select above."))}function je(){let _e=Math.min(B.clientWidth/c.width,B.clientHeight/c.height);_e&&(ke=_e*c.width,ve=_e*c.height,pe=Ee*ke,z=$*ve,B.style.setProperty("--width",ke+"px"),B.style.setProperty("--height",ve+"px"),Fe())}let Ne=new ResizeObserver(je);Ne.observe(B),je();function Ke(_e,He=0,Je=0,Et=0,pt=0){let zt=xt(le*_e,1,6);pe=He+(pe-He)*zt/le+Et,z=Je+(z-Je)*zt/le+pt;let Xt=zt!==le;le=zt,Fe(),ke&&(Xt||Et)&&(Ee=pe/ke),ve&&(Xt||pt)&&($=z/ve)}function Y(){le=1,pe=z=Ee=$=0,Fe()}fe.onclick=()=>Ke(1.5),X.onclick=()=>Ke(1/1.5),D("[data-reset]").onclick=Y,B.addEventListener("wheel",_e=>{if(_e.target===ze)return;_e.preventDefault();let He=B.getBoundingClientRect(),Je=_e.deltaY*(_e.deltaMode===1?16:_e.deltaMode===2?He.height:1);Ke(Math.exp(-xt(Je,-160,160)*.0042),_e.clientX-He.left-He.width/2,_e.clientY-He.top-He.height/2)},{passive:!1});function we(){let[_e,He=_e]=se.values();return[(_e.clientX+He.clientX)/2,(_e.clientY+He.clientY)/2,Math.max(1,Math.hypot(_e.clientX-He.clientX,_e.clientY-He.clientY))]}B.onpointerdown=_e=>{_e.button||se.size>=2||_e.target===ze||Te.contains(_e.target)||(B.setPointerCapture(_e.pointerId),se.set(_e.pointerId,_e))},B.onpointermove=_e=>{if(!se.has(_e.pointerId))return;let[He,Je,Et]=we();se.set(_e.pointerId,_e);let[pt,zt,Xt]=we(),tn=B.getBoundingClientRect();Ke(Xt/Et,He-tn.left-tn.width/2,Je-tn.top-tn.height/2,pt-He,zt-Je)},B.onpointerup=B.onpointercancel=B.onlostpointercapture=_e=>se.delete(_e.pointerId);let ue,Ce;function Se(_e,He){!L||C||G||(_e===Ue?ue=b[He]:Ce=He,_e.forEach((Je,Et)=>Je.setAttribute("aria-pressed",String(He===Et))),ae.disabled=ue==null||Ce==null,Pe(ue==null?"Select a feature.":Ce==null?"Select a subject.":"Ready to check.",[E[ue]?.[1],E[Ce]?.[0]].filter(Boolean).join(" \xB7 ")))}ae.onclick=()=>{if(!L||C||G||ue==null||Ce==null)return;C=!0,N.classList.add("im-reviewed"),D(".im-prompt").textContent="Photo reviewed",j.hidden=ie.hidden=ae.hidden=!0;let _e=A.includes(ue),He=Ce===_&&_e,Je=E[Ce][0],Et=E[ue][1];function pt(En,Zn,Tn,ts){En.disabled=!0,!(!ts&&Zn!==Tn)&&(En.classList.add(ts?"match":"miss"),En.querySelector("b").innerHTML=jn(ts?"M5 12l4 4L19 6":"M6 6l12 12M6 18 18 6"))}K.forEach((En,Zn)=>pt(En,Zn,Ce,Zn===_)),Ue.forEach((En,Zn)=>pt(En,b[Zn],ue,A.includes(b[Zn])));let zt=He?"Match":Ce===_?"Feature mismatch":_e?"Subject mismatch":"No match",Xt=(_e?"Feature confirmed":"Feature mismatch")+" (\u201C"+Et+"\u201D). "+I;Pe(zt+" \xB7 "+T,Xt),W.hidden=!1;let tn=p({correct:He,answer:Je,expected:T,cue:Xt,observed:Et,...a?{conditions:a}:{}});if(typeof tn?.pirId=="string"&&typeof tn.eligible=="boolean"&&typeof tn.reason=="string"){let En=D(".im-credit");D(".im-credit strong").textContent=tn.pirId+(tn.eligible?" \xB7 Qualifies":" \xB7 No credit"),D(".im-credit p").textContent=tn.reason,En.classList.add(tn.eligible?"qualifies":"uncredited"),En.hidden=!1,He&&!tn.eligible&&u&&(D(".im-actions").append(j),j.hidden=!1)}D(".im-panel").scrollTop=0,W.focus()};function ye(){G||(G=!0,clearTimeout(q),Ne.disconnect(),window.removeEventListener("keydown",it,!0),N.remove(),S?.focus?.({preventScroll:!0}))}function Ie(){G||(ye(),h())}function it(_e){if(_e.altKey||_e.metaKey||_e.ctrlKey)return;if(_e.stopPropagation(),_e.key==="Tab"){let Je=[...N.querySelectorAll('button:enabled,input:enabled,select:enabled,[tabindex="0"]')].filter(pt=>!pt.closest("[hidden]")&&pt.getClientRects().length),Et=Je.indexOf(document.activeElement);(Et<0||Et===(_e.shiftKey?0:Je.length-1))&&(_e.preventDefault(),Je[_e.shiftKey?Je.length-1:0].focus());return}if(_e.target===ze)return;if(v&&_e.key.toLowerCase()==="p"){_e.preventDefault(),_e.repeat||k("toggle");return}if(_e.target===Te){let Je={ArrowLeft:$e-2,ArrowRight:$e+2,Home:0,End:100}[_e.key];if(Number.isFinite(Je)){_e.preventDefault(),Me(Je);return}}if(_e.target.type==="range"&&_e.key.startsWith("Arrow"))return;let He={Escape:Ie,"+":fe.onclick,"=":fe.onclick,"-":X.onclick,0:Y,ArrowLeft:()=>Ke(1,0,0,48,0),ArrowRight:()=>Ke(1,0,0,-48,0),ArrowUp:()=>Ke(1,0,0,0,48),ArrowDown:()=>Ke(1,0,0,0,-48)};/^[1-4]$/.test(_e.key)?Se(K,Number(_e.key)-1):/^[a-d]$/i.test(_e.key)?Se(Ue,"abcd".indexOf(_e.key.toLowerCase())):He[_e.key]&&(_e.preventDefault(),He[_e.key]())}D("[data-close]").onclick=W.onclick=ie.onclick=Ie;for(let _e of[Ue,K])_e.forEach((He,Je)=>He.onclick=()=>Se(_e,Je));return window.addEventListener("keydown",it,!0),fe.focus({preventScroll:!0}),Object.assign(ye,{updateTime:H})}function aS(n,e){let{id:t,t:i,kind:s,side:r,severity:a}=n,o=e.pir??e.effects?.[0]?.target?.pir,l=o||"Requirement",c=`The temporary priority request for ${l} has ended.`,f={id:t,t:i,kind:s,side:r,severity:a,pir:o};if(s==="white_recovery")return{...f,title:`${l} \xB7 Priority restored`,detail:c,effects:[]};let d=(n.effects||[]).filter(m=>m.type==="priority").map(({type:m,operation:x,value:g,start:u,end:v})=>({type:m,operation:x,value:g,start:u,end:v,target:{pir:o}})),h=d.find(m=>m.operation==="set"),p=h?`${l} is now P${h.value}.`:"White Cell has updated the collection priority.";return{...f,end:n.end,title:`${l} \xB7 Priority update`,detail:p,recovery:c,effects:d}}function Hs(n){let e=n.events||[],t=new Set((n.assets||[]).filter(l=>l.side==="red").map(l=>l.id)),i=l=>l.side==="red"||l.kind?.startsWith("red_")||t.has(l.asset),s=new Set(e.filter(i).map(l=>l.id).filter(Boolean)),r=l=>s.has(l)||l?.startsWith("RED-"),a=new Map,o=e.filter(l=>!i(l)&&!r(l.id));for(let l of o)(l.trigger_id||l.id?.startsWith("DESK-")||l.dependencies?.some(r))&&a.set(l.id,l);return o.map(l=>{let c=l.recovers??l.dependencies?.find(u=>a.has(u)),f=a.get(c)||a.get(l.id);if(f)return aS(l,f);let{observations:d,state_change:h,public_manifest:p,decision_id:m,tool:x,...g}=l;return g.effects&&(g.effects=g.effects.filter(u=>!t.has(u.target?.asset))),g})}var oS=`
.wf-modal:has(.wf-history){width:740px}
.wf-history{color:#aec3d0;line-height:1.55;font-size:12px;overflow-wrap:anywhere}
.wf-history .lh-filter{display:flex;gap:10px}
.wf-history :is(input,select,button){background:#102735;border:1px solid #3b5869;border-radius:3px;color:#e6f4f7;padding:10px}
.wf-history input{min-width:0;flex:1}
.wf-history output{display:block;margin:14px 0;color:var(--cyan);font-variant-numeric:tabular-nums}
.wf-history .lh-list{max-height:min(480px,53vh);overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
.wf-history details{border-top:1px solid var(--line)}
.wf-history summary{display:grid;grid-template-columns:12px 75px 110px 1fr;gap:8px;cursor:pointer;padding:12px 6px;color:var(--text);align-items:baseline}
.wf-history summary::before{content:"\u25B8";color:var(--cyan)}
.wf-history [open] summary::before{content:"\u25BE"}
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
}`;function di(n,e,t){let i=document.createElement(e);return t!=null&&(i.textContent=t),n.append(i),i}var Df=n=>String(n).replaceAll("_"," ");function Lf(n,e,t){if(!t||!Object.keys(t).length)return;di(n,"h3",e);let i=di(n,"dl");function s(r,a=""){for(let[o,l]of Object.entries(r)){if(l==null)continue;let c=a+Df(o);typeof l=="object"?s(l,c+" \xB7 "):(di(i,"dt",c),di(i,"dd",typeof l=="number"&&/^(start|end|reported_at|maintenance_until|hold_until)$/.test(o)?Qe(l)+"Z":Df(l)))}}s(t)}function lS(n,e,t){di(n,"p",e.detail),Lf(n,"Event record",{id:e.id,asset:e.asset,requirement:e.pir,severity:e.severity,mode:e.agent_mode});for(let i of e.effects||[]){let{type:s,operation:r,value:a,start:o,end:l,target:c}=i;Lf(n,"Exercise effect",{type:s,operation:r,value:a,start:o,end:l,target:c})}e.dependencies?.length&&Lf(n,"Linked events",{depends_on:e.dependencies.join(", ")}),t&&Lf(n,"Delivered evidence",{sensor:t.sensor,confidence:Number((t.confidence*100).toFixed(2))+"%",qualifies:t.supports_requirement})}function Ax(n,e,t,{focus:i,seek:s,close:r}){let a=new Map((e.collections||[]).filter(x=>x.t<=t&&x.completed_at<=t).map(x=>[x.id,x.result])),o=Ws(Hs(e),t).slice().sort((x,g)=>g.t-x.t).map(x=>{let g=x.kind==="collection_result"?a.get(x.collection):null,u=x.kind?.startsWith("collection_")?"blue":x.side,v=[x.title,x.detail,x.id,x.pir,x.asset,x.agent_mode,Df(x.kind),Qe(x.t),g?.sensor,JSON.stringify(x.effects)].join(" ").toLowerCase();return{event:x,group:u,search:v,result:g}});n.innerHTML=`<div class="wf-history"><style>${oS}</style>
    <div class="lh-filter"><input type="search" aria-label="Search events" placeholder="Search title, actor, time or requirement">
    <select aria-label="Event category"><option value="">All events</option>
    <option value="white">White</option><option value="blue">Evidence &amp; tasks</option></select>
    <select aria-label="Event order"><option>Newest first</option><option>Oldest first</option></select></div>
    <output aria-live="polite"></output><div class="lh-list"></div></div>`;let l=n.firstElementChild,c=l.querySelector("input"),[f,d]=l.querySelectorAll("select"),h=l.querySelector("output"),p=l.querySelector(".lh-list");function m(){let x=c.value.toLowerCase().trim(),g=o.filter(v=>(!f.value||f.value===v.group)&&v.search.includes(x));d.selectedIndex&&g.reverse(),h.textContent=g.length+" of "+o.length+" events \xB7 Through "+Qe(t)+"Z";let u=document.createDocumentFragment();g.length||di(u,"p",o.length?"No matches. Try another search or category.":"No events yet.");for(let{event:v,group:y,result:b}of g){let S=di(u,"details"),M=di(S,"summary");di(M,"time",Qe(v.t)+"Z"),di(M,"small",Df(v.kind||y)).className=y||"",di(M,"span",v.title),S.addEventListener("toggle",()=>{if(!S.open||S.querySelector("article"))return;let E=di(S,"article");lS(E,v,b);let R=di(E,"button","\u21BA Replay at "+Qe(v.t)+"Z");R.type="button",R.onclick=()=>{r(),s(v.t),v.asset&&i?.(v.asset)}})}p.replaceChildren(u),p.scrollTop=0}c.oninput=f.onchange=d.onchange=m,m()}function Rx(){let n,e,t,i,s,r,a,o,l=-10,c=!1,f=!1;function d(v,y=0){let b=n.createGain();return b.gain.value=y,b.connect(v),b}function h(v,y,b,S=1){let M=n.createBufferSource(),E=n.createBiquadFilter();return M.buffer=t,M.playbackRate.value=S,E.type=v,E.frequency.value=y,E.Q.value=.65,M.connect(E).connect(b),{source:M,filter:E}}function p(v,y,b,S){let M=d(e),E=M;n.createStereoPanner&&(E=n.createStereoPanner(),E.pan.value=S,E.connect(M));let{source:R,filter:_}=h(v,y,E,b);return R.loop=!0,R.start(0,Math.random()*t.duration),(A,P,T)=>{_.frequency.setTargetAtTime(P,A,.45),M.gain.setTargetAtTime(T,A,.55)}}function m(){let v=globalThis.AudioContext||globalThis.webkitAudioContext;if(!v)throw new Error("Web Audio unavailable");n=new v,e=d(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let y=t.getChannelData(0);for(let b=0;b<y.length;b++)y[b]=Math.random()*2-1;i=p("lowpass",240,.831,-.22),s=p("bandpass",1200,1.013,.32),r=p("bandpass",470,.967,-.37),a=d(e);for(let[b,S]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let M=n.createOscillator();M.frequency.value=b,M.connect(d(a,S)),M.start()}}function x(v,y,b,S){let M=d(e);return M.gain.setValueAtTime(0,v),M.gain.linearRampToValueAtTime(y,v+b),M.gain.exponentialRampToValueAtTime(1e-4,v+S),M}function g(v){let y=n.currentTime;for(let[b,S,M]of[[1,.15,1.4],[2.002,.035,.68]]){let E=n.createOscillator();E.frequency.value=v*b,E.connect(x(y,S,.018,M)),E.start(y),E.stop(y+M)}}function u(){c=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=null}return{async enable(v){if(!(f||c===v)){if(!v){c=!1,await n.suspend();return}try{if(n||m(),await n.resume(),f)return;c=!0,o=void 0,g(330)}catch(y){throw u(),y}}},update(v,y,b,S){if(!c||n.state!=="running")return;let M=n.currentTime,E=M*.73+.43*Math.sin(M*.21),R=.5+.5*Math.sin(E),_=(.5+.5*Math.sin(E-.65))**3,A=.5+.28*Math.sin(M*.39)+.22*Math.sin(M*.93);if(i(M,b?260+270*R:200,b?.31+.25*R:.085),s(M,980+650*_,b?.023+.105*_:0),r(M,380+360*A,b?.075+.115*A:.018),a.gain.setTargetAtTime((b?.46:.88)+.09*Math.sin(M*.17),M,1.2),S&&o!=null&&v>o&&v-o<900&&M-l>1.2){let P=y.find(T=>T.t>o&&T.t<=v&&["collection_result","white_inject"].includes(T.kind));P&&(g(P.kind==="white_inject"?247:494),l=M)}o=v},airCue(v){if(!c||n.state!=="running")return;let y=n.currentTime,b=v==="cut",S=x(y,b?.57:.72,b?.013:.16,b?.71:.92),{source:M,filter:E}=h(b?"lowpass":"bandpass",b?210:230,S);if(E.frequency.exponentialRampToValueAtTime(b?38:1420,y+(b?.5:.19)),b||E.frequency.exponentialRampToValueAtTime(115,y+.78),M.start(y),M.stop(y+1),b){let R=n.createOscillator();R.frequency.setValueAtTime(100,y),R.frequency.exponentialRampToValueAtTime(33,y+.8),R.connect(x(y,.81,.008,1.4)),R.start(y),R.stop(y+1.5)}},shutter(){if(!c||n.state!=="running")return;let v=n.currentTime;for(let[y,b,S]of[[0,2800,.74],[.064,1250,.58]]){let M=v+y,{source:E}=h("bandpass",b,x(M,S,.002,.055));E.start(M,Math.random()*(t.duration-.1)),E.stop(M+.055)}},destroy(){f=!0,u()}}}var Nf=new Map,Cx=({id:n,seed:e,epoch:t},i)=>"watchfloor.draft.v1."+JSON.stringify([n,e,t,i]),Ix=(n,e,t)=>Number.isFinite(t)&&t>=0&&t<=(n.duration??86400)&&(e==="Whole watch"||n.pirs?.some(i=>i.id===e&&(i.issued??0)<=t));function Cu(n){if(!n||!xo.includes(n.decision)||!vo.includes(n.confidence)||typeof n.text!="string"||typeof n.limits!="string"||!Number.isFinite(n.t))return null;let e=Array.isArray(n.sources)?n.sources.filter(t=>typeof t=="string"&&t.length<=512):[];return{t:n.t,decision:n.decision,confidence:n.confidence,text:n.text.slice(0,1200),limits:n.limits.slice(0,600),sources:[...new Set(e)].slice(0,24)}}function Px(n){if(!Nf.has(n)){let e;try{e=JSON.parse(globalThis.localStorage?.getItem(n))}catch{}let t=Cu(e);t&&(t.versions=Number.isSafeInteger(e.versions)?e.versions:0),Nf.set(n,t)}return Nf.get(n)}function Iu(n,e,t){let i=Px(Cx(n,e));if(!i||i.t>t||!Ix(n,e,i.t))return null;let s=Cn(n,t).filter(r=>r.pir===e);return s[0]?.t>i.t||s.length>i.versions?null:Cu(i)}function Ff(n,e,t,i){if(!Ix(n,e,t))return!1;let s=Cx(n,e);if(Px(s)?.t>t)return!1;let r=i==null?null:Cu({...i,t});if(i!=null&&!r)return!1;r&&(r.versions=Cn(n,t).filter(a=>a.pir===e).length),Nf.set(s,r);try{return globalThis.localStorage?(r?globalThis.localStorage.setItem(s,JSON.stringify(r)):globalThis.localStorage.removeItem(s),!0):!1}catch{return!1}}var fi=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),kx=n=>Number.isFinite(n)?Qe(n).slice(0,5):"\u2014",Nl=n=>n.points/n.max,cS=`
@page{size:auto;margin:12mm}
*{box-sizing:border-box}
body{margin:0;background:#e6edee;color:#183442;font:9pt/1.35 "Helvetica Neue",Arial,sans-serif;
  font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{margin:20px auto 48px;padding:30pt 33pt;width:604pt;background:white;box-shadow:0 3px 24px #19354518}
nav{max-width:604pt;margin:18px auto;text-align:right;padding:0 8px}
button{background:#11635e;color:white;border:none;border-radius:5px;cursor:pointer;font:600 14px Arial,sans-serif;padding:10px 18px}
h1,h2,p{margin:0}
.mast,.top,.pair,.head,footer{display:flex;justify-content:space-between;align-items:baseline}
.mast{border-top:3pt solid #133f4c;padding-top:6pt;font-size:8pt;letter-spacing:1.35pt;text-transform:uppercase;color:#21645e}
.mast b{letter-spacing:1.9pt}
.top{align-items:center;padding:10pt 0 11pt}
h1{font:normal 26pt/1.12 Georgia,serif;letter-spacing:-.6pt}
.top>div:first-child{min-width:0}
.top p{margin-top:3pt;color:#46616e;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.total{text-align:right;color:#11635e;font-weight:600;flex-shrink:0;margin-left:8pt}
.total b{font-size:28pt;line-height:1}
.total span{display:block;font-size:9pt;margin-top:2pt}
.muted{color:#536974}
.pair{gap:18pt;align-items:stretch}
.pair>div{flex:1;min-width:0}
.head{border-bottom:1pt solid #396274;padding-bottom:3pt}
h2{font-size:10pt;letter-spacing:.08pt}
.head>b{font-size:10pt;color:#11635e}
.line{display:flex;align-items:center;line-height:16pt;border-bottom:.5pt solid #dae3e5}
.line b{min-width:43pt;text-align:right}
.track{margin:0 8pt 0 auto;width:26%;border-bottom:3pt solid #d9e5e6;height:3pt}
.track i{display:block;border-bottom:3pt solid #227973}
.line span:first-child{font-size:8.5pt}
.fact{color:#536974;font-size:8pt;line-height:16pt}
.findings{padding:8pt 0 9pt;margin:9pt 0 12pt;border-block:1pt solid #acbfc5}
.findings h2{color:#11635e;font-size:8pt;letter-spacing:.7pt;text-transform:uppercase}
.findings div+div h2,.miss{color:#94421e}
.findings p{margin-top:3pt;line-height:12pt}
.findings strong{font-weight:600}
.summary{font-size:8pt;color:#3d5864}
table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt}
tr{border-bottom:.5pt solid #d8e2e4;break-inside:avoid}
tbody tr:nth-child(even){background:#f4f7f7}
th,td{padding:0 2pt;line-height:16pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}
thead th{font-size:7.5pt;font-weight:600;color:#48616e;line-height:18pt}
th:nth-child(4),td:nth-child(4){text-align:center}
th:last-child,td:last-child{text-align:right}
.met{font-weight:600;color:#12675f}
.empty{padding:11pt 0;color:#536974}
.key{font-size:8pt;line-height:11pt;color:#435e6b;margin:7pt 0 9pt}
footer{padding-top:6pt;border-top:1pt solid #396274;font-size:7.5pt;color:#48616e;gap:12pt}
footer span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
footer b{flex-shrink:0}
@media screen and (max-width:810px){
  main{width:100%;padding:4vw}
  .ledger{overflow-x:auto}
  table{min-width:520pt}
}
@media screen and (max-width:580px){
  .pair,.top{display:block}
  .pair>div+div{margin-top:10pt}
  .total{margin:8pt 0 0;text-align:left}
  .total span{display:inline;margin-left:10pt}
  .summary{max-width:54%;text-align:right}
}
@media print{
  nav{display:none}
  body{background:white}
  main{margin:0;padding:0;box-shadow:none;width:100%}
  th,td{line-height:15pt}
  header,.pair,footer{break-inside:avoid}
}`;function Lx(n,e,t,i,s=""){let r=i.map(a=>`<div class="line" title="${fi(a.detail)}">
    <span>${fi(a.label)}</span>
    <span aria-hidden="true" class="track"><i style="width:${Math.round(100*Nl(a))}%"></i></span>
    <b>${a.points} / ${a.max}</b></div>`).join("");return`<div><div class="head"><h2>${n}</h2><b>${e} / ${t}</b></div>
    ${r}${s?'<p class="fact">'+fi(s)+"</p>":""}</div>`}function dS(n,e){let t=[...n].sort((s,r)=>Nl(r)-Nl(s));function i(s,r,a){let o=r.slice(0,2).map(l=>`<p><strong>${fi(l.label)}</strong> \xB7 ${l.points} of ${l.max} points</p>`);return`<div><h2>${s}</h2>${o.join("")||"<p>"+a+"</p>"}</div>`}return`<section class="pair findings">
    ${i("What went well",t.filter(s=>Nl(s)>=.8),e?"No category has reached 80% yet.":"No scored activity yet.")}
    ${i("What to review",e?t.reverse().filter(s=>Nl(s)<.6):[],e?"Every category reached at least 60%.":"No results to compare yet.")}
  </section>`}function fS(n,e,t){return n.length?`<table aria-label="Latest decisions and qualifying photos">
    <colgroup><col style="width:12%"><col><col style="width:8%"><col style="width:8%">
      <col style="width:10%"><col style="width:12%"><col style="width:11%"><col style="width:8%"></colgroup>
    <thead><tr><th>Priority</th><th>Requirement</th><th>Due</th><th>Photos</th>
      <th>Status</th><th>Decision</th><th>Confidence</th><th>Filed</th></tr></thead>
    <tbody>${n.map(({p:i,minimum:s,good:r})=>{let a=e.get(i.id),o=r.length>=s,l=t>=i.deadline,c=o?"Met":l?"Expired":r.length?"Partial":"Open",f=fi(i.title||i.question||i.id);return`<tr><th scope="row">${fi(i.id)} \xB7 P${fi(i.priority??"\u2013")}</th>
        <td title="${f}">${f}</td><td>${kx(i.deadline)}</td>
        <td>${r.length}/${s}</td><td class="${o?"met":l?"miss":"muted"}">${c}</td>
        <td>${fi(a?.decision??"No report")}</td><td>${fi(a?.confidence??"\u2014")}</td>
        <td>${kx(a?.t)}</td></tr>`}).join("")}</tbody></table>`:'<p class="empty">No requirements issued yet.</p>'}function hS(n,e,t=Cn(n,e),i={}){let s=(i.requirements??[]).filter(({p:m})=>(m.issued??0)<=e).map(({p:m,minimum:x,good:g})=>({p:m,minimum:Number.isInteger(x)&&x>0?x:1,good:(g??[]).filter(u=>(u.t??0)<=e&&u.completed_at<=e)})),r=new Map(s.map(({p:m})=>[m.id,m.issued??0])),a=t.filter(m=>r.has(m.pir)&&m.t>=r.get(m.pir)&&m.t<=e),o=new Map;for(let m of a)(!o.has(m.pir)||o.get(m.pir).t<m.t)&&o.set(m.pir,m);let l=ql(n,e,s,a),c=l.sections.filter(m=>m.filled).length,f=a.length||s.some(m=>m.good.length)||gi(n,e).length,d=Qe(e)+" UTC",h=e>=(n.duration??86400)?"End of watch":"In progress",p=fi(n.seed??"\u2014");return`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Watchfloor \xB7 Watch outbrief \xB7 ${d}</title><style>${cS}</style></head>
    <body><nav><button type="button" onclick="window.print()">Print or save PDF</button></nav>
    <main><header>
      <div class="mast"><b>Watchfloor</b><span>Fictional photo game</span></div>
      <div class="top"><div><h1>Watch outbrief</h1>
        <p>${h} \xB7 Through ${d} \xB7 Seed ${p}</p></div>
        <div class="total"><b>${l.score}</b> / 100<span>${fi(l.band)}</span></div>
      </div></header>
      <section class="pair" aria-label="Score breakdown">
        ${Lx("Analysis",l.analysis,60,l.rows.slice(0,5),l.rows[0].detail)}
        ${Lx("Collection",l.collection,40,l.rows.slice(5),l.rows[7].detail)}
      </section>
      ${dS(l.rows,f)}
      <div class="head"><h2>Latest decisions</h2>
        <span class="summary">${c} of ${s.length} met \xB7 ${o.size} reported \xB7 Times in UTC</span></div>
      <div class="ledger">${fS(s,o,e)}</div>
      <p class="key">Photos count only when they qualify. Priority 1 counts twice for coverage and reporting.
        Any version filed before the deadline earns timeliness credit. The game checks report fields and citations, leaving the wording to the reader.</p>
      <footer><span>Watch ${fi(n.id??"\u2014")} \xB7 Start ${fi(n.epoch??"\u2014")}</span>
        <b>WATCHFLOOR &nbsp; / &nbsp; 01</b></footer>
    </main></body></html>`}function Dx(n,e,t,i){let s=hS(n,e,t,i),r=document.createElement("a");r.download="Watchfloor-outbrief-"+Qe(e).replaceAll(":","")+".html";let a=URL.createObjectURL(new Blob([s],{type:"text/html;charset=utf-8"}));r.href=a;try{r.click()}finally{setTimeout(()=>URL.revokeObjectURL(a),3e4)}}var gt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Nx=n=>Number((n*100).toFixed(2))+"%",hi=n=>Qe(n)+"Z",ro=n=>'<p class="ar-empty">'+n+"</p>";function na(n,e){let t=new Map([...n.assets||[],...n.satellites||[]].filter(Fi).map(x=>[x.id,x])),i=(n.collections||[]).filter(x=>x.t<=e&&t.has(x.asset)),s=Ws(Hs(n),e).filter(x=>!x.kind?.startsWith("collection_")||t.has(x.asset)),r=ws({...n,events:s,collections:i},e),a=i.filter(x=>x.completed_at<=e).sort((x,g)=>x.completed_at-g.completed_at),o=x=>x.result.sensor??t.get(x.asset)?.sensor,l=r.map(x=>{let g=x.evidence_requirements||{},u=g.minimum_observations||1,v=g.minimum_confidence??.6,y=g.accepted_sensors||{EO:["EO"],SAR:["EO","SAR"],RF:["RF"]}[x.preferred_sensor]||["EO","SAR","RF"],b=a.filter(_=>_.pir===x.id),S=_=>Jn(y,o(_))&&_.result.confidence>=v,M=b.filter(S),E=Math.max(0,u-(x.qualifying_evidence_count??M.length)),R=i.filter(_=>_.pir===x.id&&_.completed_at>e).length;return{p:x,minimum:u,threshold:v,accepted:y,evidence:b,good:M,gap:E,pending:R,qualifies:S}}),f=[[r.filter(x=>x.answer_supported).length+" / "+r.length,"Answered"],[a.length,"Delivered"],[i.length-a.length,"Pending"],[r.filter(x=>x.status==="expired").length,"Expired"]];s.sort((x,g)=>g.t-x.t);let d=l.filter(x=>x.p.answer_supported).map(x=>({...x.good[x.minimum-1],title:x.p.title||x.p.id})).sort((x,g)=>g.completed_at-x.completed_at)[0],h=s.find(x=>x.kind==="white_inject"),p=a[0],m=[d&&{t:d.completed_at,asset:d.asset,label:"Latest answer",title:d.title},p&&p.completed_at!==d?.completed_at&&{t:p.completed_at,asset:p.asset,label:"First delivery",title:p.pir},h&&{...h,label:"Latest disruption"},!p&&s.length&&{...s.at(-1),label:"Opening event"}].filter(Boolean).slice(0,3);return{metrics:f,requirements:l,events:s,highlights:m,sensor:o}}function Uf(n,e,t){let i="<time>"+hi(n)+"</time>";return t?i:`<button type="button" data-at="${n}" data-track="${gt(e)}" title="Replay from ${hi(n)}">\u21BA ${i}</button>`}function Fx(n,e,t=!1){return n.map(({p:i,minimum:s,threshold:r,accepted:a,evidence:o,good:l,gap:c,pending:f,qualifies:d})=>{let h=c?`${c} short`:"Met at "+hi(l[s-1].completed_at);return`<details ${t?"open":""} class="ar-case">
      <summary><span class="ar-status ${i.answer_supported?"met":i.status==="expired"?"missed":""}">${gt(i.status)}</span>
      <strong>${gt(i.title||i.question)}</strong>
      <span>${l.length}/${s} qualified${f?" \xB7 "+f+" pending":""}</span></summary>
      <div class="ar-content"><b>${gt(i.id)} \xB7 Due ${hi(i.deadline)}</b><p>${gt(i.question)}</p>
      <p>${gt(a.join(" or "))} \xB7 \u2265 ${Nx(r)} confidence \xB7 ${h}</p>
      ${o.map(p=>`<article>${Uf(p.completed_at,p.asset,t)}
        <strong>${gt(p.asset)} \xB7 ${gt(e(p))} \xB7 ${Nx(p.result.confidence)}</strong>
        <span>${d(p)?"Qualifies":Jn(a,e(p))?"Below threshold":"Context only"}</span>
        <p>${gt(p.result.summary)}. ${gt(p.result.explanation)}</p></article>`).join("")||ro("No evidence delivered.")}
      </div></details>`}).join("")||ro("No requirements issued yet.")}function Ux(n,e,t,i){let s=t1(e,gi(n,e),t,i);return`<table class="ar-shifts">
    <caption>Shift activity through ${hi(e)}</caption>
    <thead><tr><th>Watch</th><th>Correct</th><th>Reports</th><th>Lost</th></tr></thead>
    <tbody>${s.map(r=>`<tr><th scope="row">${hf(r.start)}</th>
      <td>${r.matches} / ${r.answers}</td><td>${r.decisions}</td><td>${r.losses}</td></tr>`).join("")}</tbody>
  </table><p>Correct photo matches / attempts, reports filed including revisions, and aircraft lost.</p>`}function Ox(n,e=!1){return n.map(t=>`<article class="ar-event">
    ${Uf(t.t,t.asset,e)}<div><small>${gt((t.kind||t.side||"event").replaceAll("_"," "))}</small>
    <strong>${gt(t.title)}</strong><p>${gt(t.detail)}</p></div></article>`).join("")||ro("No events yet.")}function Pu(n,e=!1){return n.map(t=>`<article>${Uf(t.t,null,e)}
    <strong>${gt(t.pir)} \xB7 ${gt(t.decision??t.judgment)}${t.confidence?" \xB7 "+gt(t.confidence)+" confidence":""}</strong>
    <p>${gt(t.text)}</p>${t.limits?"<p>Limits \xB7 "+gt(t.limits)+"</p>":""}
    ${(t.citations||[]).filter(i=>i.t<=t.t).map(i=>"<small>"+hi(i.t)+" \xB7 "+gt(i.camera)+" \xB7 "+gt(i.mode)+"</small>").join("")}</article>`).join("")||ro("No reports filed at this point in the watch.")}function ku(n,e,t,i,s=!1){let r=ql(n,e,t.requirements,i);return`<details class="ar-grade" ${s?"open":""}>
    <summary><b>${r.score} / 100</b> ${r.band} \xB7 Analysis ${r.analysis}/60 \xB7 Collection ${r.collection}/40</summary>
    <p>Game score through ${hi(e)}. Priority 1 counts twice for requirement coverage and reporting. The game checks citations and report fields. It cannot judge the meaning of your prose.</p>
    ${r.rows.map(a=>`<div><b>${a.points} / ${a.max}</b><strong>${gt(a.label)}</strong><span>${gt(a.detail)}</span></div>`).join("")}
  </details>`}function pS(n){return n.length?`<p><b>${n.filter(t=>t.correct).length} / ${n.length} correct</b></p>`+n.map(oa).map(t=>{let i=t.earlierArtwork?gt(t.expected):`Your answer was ${gt(t.answer)}. Expected ${gt(t.expected)}.`;return`<article><time>${hi(t.t)}</time><strong>${gt(t.alias)} \xB7 ${gt(t.source)}</strong>
      <p>${t.correct?"Correct":"Incorrect"} \xB7 ${i}</p>${t.cue?`<p>${gt(t.cue)}</p>`:""}</article>`}).join(""):ro("No imagery assessments recorded at this time.")}function uS(n,e,t=Cn(n,e),i=na(n,e)){return t=t.filter(s=>s.t<=e),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Watchfloor \xB7 Watch review \xB7 ${hi(e)}</title>
    <style>
      body{max-width:850px;margin:4vw auto;padding:0 5%;color:#182e40;font:15px/1.5 system-ui;overflow-wrap:anywhere}
       .ar-grade div{display:grid;grid-template-columns:15% 30% 55%;padding:4px 0}.ar-grade summary{font-size:18px}h1,h2{line-height:1.2;font-weight:550}h2{margin:2em 0 .4em;border-bottom:2px solid #236467;padding-bottom:.4em}
      small,time,b{color:#21686c}small{display:block;text-transform:uppercase;letter-spacing:.1em}
      p{white-space:pre-wrap;margin:.4em 0}article,details{border-top:1px solid #ccd7da;padding:12px 0}
      article,summary{break-inside:avoid}h2,summary{break-after:avoid}summary{cursor:pointer}span,time,strong{margin-right:1em}
      section{display:flex;flex-wrap:wrap;gap:1.4em;padding:16px 0;border-block:1px solid #236467;margin:2em 0}
      section strong{font-size:22px} .ar-content{margin:1em 0 0 1em}.ar-event{display:flex;align-items:baseline}
      .ar-shifts{width:100%;border-collapse:collapse;break-inside:avoid;text-align:right}
      .ar-shifts caption,.ar-shifts th:first-child{text-align:left}
      .ar-shifts th,.ar-shifts td{padding:5px;border-bottom:1px solid #ccd7da}
      .ar-shifts+p{font-size:.84em}
      @media print{body{font-size:10pt;margin:0;padding:0}summary{display:block}}
    </style><body><small>WATCHFLOOR / FICTIONAL EXERCISE</small>
    <h1>Watch review</h1><p>Through ${hi(e)} \xB7 ${gt(n.id)} \xB7 Seed ${gt(n.seed)}</p>
    <p>Exercise start \xB7 ${gt(n.epoch)}</p>
    <section>${i.metrics.map(([s,r])=>`<div><strong>${s}</strong><small>${r}</small></div>`).join("")}</section>
    ${ku(n,e,i,t,!0)}
    <h2>Imagery assessments</h2>${pS(gi(n,e))}
    <h2>Analyst assessments</h2>${Pu(t,!0)}
    <h2>Evidence and gaps</h2><p>Only delivered observations that meet the stated rules count toward an answer. Confidence values are simulated.</p>
    ${Fx(i.requirements,i.sensor,!0)}
    <h2>Event history</h2>${Ux(n,e,t,i.events)}
    ${Ox(i.events.slice().reverse(),!0)}</body></html>`}function mS(n,e,t,i){let s=uS(n,e,i,t),r=document.createElement("a");r.download="Watchfloor-review-"+Qe(e).replaceAll(":","")+".html",r.href=URL.createObjectURL(new Blob([s],{type:"text/html;charset=utf-8"})),r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}function zx(n,e,t,{seek:i,focus:s,close:r,reportPir:a,live:o,onFiled:l}){let c=na(e,t),f=()=>o?.()??{world:e,t},d=Cn(e,t),h=[...e.assets||[],...e.satellites||[]],p=k=>k.map(B=>`<option>${gt(B)}</option>`).join("");n.innerHTML=`<div class="wf-review">
    <div data-grade>${ku(e,t,c,d)}</div>
    <div class="ar-metrics">${c.metrics.map(([k,B])=>`<div><strong>${k}</strong><small>${B}</small></div>`).join("")}</div>
    ${c.highlights.length?`<div class="ar-highlights">${c.highlights.map(k=>`<div><small>${k.label}</small>${Uf(k.t,k.asset)}<span>${gt(k.title)}</span></div>`).join("")}</div>`:""}
    <nav aria-label="Review sections">${["Evidence","Reports","Timeline"].map((k,B)=>`<button type="button" data-page="${B}" aria-pressed="${!B}">${k}</button>`).join("")}</nav>
    <section><p>Expand a requirement to see confidence, gaps and delivery times.</p>
      ${Fx(c.requirements,c.sensor)}</section>
    <section hidden>
      <div class="ar-input">
        <select aria-label="Assessment subject"><option>Whole watch</option>${c.requirements.map(({p:k})=>`<option value="${gt(k.id)}">${gt(k.id+" \xB7 "+k.title)}</option>`).join("")}</select>
        <select aria-label="Report decision" data-decision>${p(xo)}</select>
        <select aria-label="Confidence" data-confidence>${p(vo)}</select>
      </div>
      <p data-question></p>
      <fieldset class="ar-sources"><legend>Cite photographs</legend><div data-sources></div></fieldset>
      <label>Judgment<textarea maxlength="1200" rows="3" aria-label="Assessment rationale" placeholder="What does the evidence show?"></textarea></label>
      <label>Limits and assumptions<textarea data-limits maxlength="600" rows="2" placeholder="What remains uncertain?"></textarea></label>
      <div class="ar-report-actions">
        <button class="ar-action" data-save type="button" disabled>File report</button>
        <button data-discard type="button" hidden>Discard draft</button>
      </div>
      <p data-feedback role="status"></p>
      <div data-notes aria-live="polite">${Pu(d)}</div>
    </section>
    <section hidden>
      <div data-shifts></div>
      <select aria-label="Filter timeline"></select>
      <div data-events></div>
    </section>
    <footer><button class="ar-action" type="button" data-outbrief>\u2193 Download outbrief</button>
      <button class="ar-action" type="button" data-export>\u2193 Export offline report</button>
      <span>HTML \xB7 Current watch time</span></footer>
  </div>`;let m=n.firstElementChild,x=m.querySelectorAll("section"),g=m.querySelectorAll("[data-page]"),[u,v,y,b]=m.querySelectorAll("select"),S=m.querySelector("textarea"),M=m.querySelector("[data-save]");b.onchange=()=>{let k=f(),{events:B}=na(k.world,k.t);m.querySelector("[data-shifts]").innerHTML=Ux(k.world,k.t,Cn(k.world,k.t),B);let Q=[...new Set(B.map(ae=>ae.kind).filter(Boolean))],W=Q.includes(b.value)?b.value:"";b.innerHTML=`<option value="">All events \xB7 ${B.length}</option>`+Q.map(ae=>`<option value="${gt(ae)}">${gt(ae.replaceAll("_"," "))}</option>`).join(""),b.value=W,m.querySelector("[data-events]").innerHTML=Ox(B.filter(ae=>!W||ae.kind===W))},g.forEach((k,B)=>k.onclick=()=>{x.forEach((Q,W)=>Q.hidden=W!==B),g.forEach((Q,W)=>Q.setAttribute("aria-pressed",String(W===B))),B===2&&b.onchange()});let E=m.querySelector("[data-limits]"),R=m.querySelector("[data-sources]"),_=m.querySelector("[data-feedback]"),A=m.querySelector("[data-discard]"),P=k=>k.replaying||k.t<t,T="Return to the present to save changes or file a report.";function I(){return[...R.querySelectorAll("input:checked")].map(k=>k.value)}function N(){let k=v.value==="Send"&&u.value!=="Whole watch"&&!I().length;M.disabled=!S.value.trim()||k,M.textContent=k?"Cite a photo or qualify the report":"File report"}function D(){return{decision:v.value,confidence:y.value,text:S.value,limits:E.value,sources:I()}}function H(){N();let k=f();if(P(k)){_.textContent=T;return}let B=Ff(k.world,u.value,k.t,D());if(!B&&!Iu(k.world,u.value,k.t)){_.textContent="Changes not saved. A later draft is already on file.";return}A.hidden=!1;let Q=B?"Draft saved in this browser.":"Draft kept for this session only.";_.textContent!==Q&&(_.textContent=Q)}u.onchange=()=>{let k=f(),B=na(k.world,k.t).requirements.find(({p:ae})=>ae.id===u.value);m.querySelector("[data-question]").textContent=B?.p.question||"Record a general note for this watch.",R.innerHTML=B?.good.map(ae=>`<label><input type="checkbox" value="${gt(ae.id)}">
      ${hi(ae.t)} \xB7 ${gt(ht(h.find(ie=>ie.id===ae.asset))||ae.asset)} \xB7 ${gt(ae.result.summary)}</label>`).join("")||ro(B?"No qualifying pictures yet. Qualify or withhold the report if evidence is missing.":"General notes do not earn report credit.");let Q=Iu(k.world,u.value,k.t),W=Q??Cn(k.world,k.t).find(ae=>ae.pir===u.value);S.value=W?.text||"",E.value=W?.limits||"",v.value=W?.decision||(B&&!B.good.length?"Qualify":"Send"),y.value=W?.confidence||"Moderate";for(let ae of R.querySelectorAll("input"))ae.checked=!!W?.sources.includes(ae.value);A.hidden=!Q,_.textContent=P(k)?T:Q?"Draft restored from "+hi(Q.t)+".":W?"Editing the latest report. Filing a revision keeps earlier versions.":"Drafts save as you type. Only filed reports count toward the score.",N()},S.oninput=R.onchange=v.onchange=y.onchange=E.oninput=H,A.onclick=()=>{let k=f();if(P(k)){_.textContent=T;return}let B=Ff(k.world,u.value,k.t,null);u.onchange(),_.textContent=B?"Draft discarded.":"Draft cleared for this session only."},a&&c.requirements.some(({p:k})=>k.id===a)&&(u.value=a),u.onchange(),a&&(g[1].click(),S.focus()),M.onclick=()=>{let k=f();if(P(k)){_.textContent=T;return}let B=na(k.world,k.t),Q=v0(k.world,{t:k.t,pir:u.value,...D()},B.requirements);if(!Q){_.textContent="Choose a photograph and include your judgment.";return}Q.persistent&&Ff(k.world,u.value,k.t,null),A.hidden=!0;let W=Cn(k.world,k.t);m.querySelector("[data-notes]").innerHTML=Pu(W),m.querySelector("[data-grade]").innerHTML=ku(k.world,k.t,B,W),_.textContent="Filed at "+hi(k.t)+(Q.persistent?" \xB7 Saved in this browser.":" \xB7 Saved for this session. Export a copy before reloading."),l?.(),M.disabled=!0},m.querySelector("[data-outbrief]").onclick=()=>{let k=f();Dx(k.world,k.t,Cn(k.world,k.t),na(k.world,k.t))},m.querySelector("[data-export]").onclick=()=>{let k=f();mS(k.world,k.t,na(k.world,k.t),Cn(k.world,k.t))},m.addEventListener("click",k=>{let B=k.target.closest("button[data-at]");B&&(r(),i(Number(B.dataset.at)),B.dataset.track&&s?.(B.dataset.track))})}var Of=window.CA=window.CA||{};Of.views=Of.views||{};var Bx={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',ship:'<path d="M3 14h18l-4 6H7zM6 14V9h12v5M9 9V5h6v4M12 5V2M2 22l3-1 4 1 4-1 4 1 5-1"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',clouds:'<path d="M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 0 10z"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',reset:'<path d="M4 7a9 9 0 1 1-1 8M3 2v6h6"/>'};function _t(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Bx[n]||Bx.target}</svg>`}var Ye=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function Xe(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function ct(n,e,t,i=""){let s=Xe("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var w=null;function gS(n,e,t){let i=Zg(Qg(Ju(e)));if(e=Yp(mo(i,i.duration??Rn)),!w||w.root!==n||w.payload.id!==e.id)w&&Qx(),w={root:n,payload:e,api:t,sound:Rx(),clock:Qu(e.duration),selected:null,tab:"requirements",view:"theatre",options:{encounters:!window.matchMedia("(prefers-reduced-motion: reduce)").matches,coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,cinematic:!1,quality:"high"},raf:0,lastUI:0,briefing:!e.meta?.briefed,chapter:0,pending:!1,highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),modal:null,lastCheckpoint:performance.now(),lastMessage:null},w.events=go(e,Hs(e)),w.lastMessage=e.meta?.command_message,w.clock.seek(e.meta?.playback_time||0),w.clock.setRate(w.briefing?1:e.meta?.playback_rate||1),n.replaceChildren(),xS(),w.world=O1(w.stage,e,{onSelect:qx,onPickStop:Xx,onCameraEarthChange:()=>w?.camera?.update(performance.now(),!0),onStatus:s=>{w&&(w.status.textContent=s)}}),w.briefing?Kx(!0):e.meta?.playback_playing!==!1&&w.clock.play(),w.keyHandler=SS,window.addEventListener("keydown",w.keyHandler),w.saveOnExit=()=>{w?.api.local&&window.CA_EMBEDDED&&!w.firstBriefing&&en()},window.addEventListener("pagehide",w.saveOnExit),w.visibilityHandler=()=>{document.hidden&&w?.saveOnExit()},document.addEventListener("visibilitychange",w.visibilityHandler),w.briefing||Vu(performance.now());else{w.payload=e,w.events=go(e,Hs(e)),w.api=t,w.pending=!1,w.highWater=Math.max(w.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),w.world.setPayload&&w.world.setPayload(e);let s=e.meta?.command_error||e.meta?.command_message;e.meta.command_error&&(w.saved=null),s&&s!==w.lastMessage&&(Bn(s,!!e.meta.command_error),w.lastMessage=s),Ol(!0)}t.setHeight(920),Of.test={view:"continuous",state:()=>({t:w.clock.t,playing:w.clock.playing,rate:w.clock.rate,view:w.view,selected:w.selected,briefing:w.briefing,tab:w.tab,events:Ws(w.events,w.clock.t).map(s=>s.id),...w.world.diagnostics()}),seek:s=>{w.clock.seek(s),gn(!0)},play:()=>w.clock.play(),pause:()=>w.clock.pause(),setRate:s=>w.clock.setRate(s),setView:s=>us(s),select:xr,skip:Fu,tab:s=>Ou(s)}}function Wx(n,e=26){return pn(n)?Qa(e):_t("target",22)}function Ul(n,e=20){return n.side==="blue"&&(n.kind==="aircraft"||n.kind==="drone")?lr(n,e):_t(n.kind,e)}function xS(){let n=w.shell=Xe("main","wf-shell");w.root.append(n);let e=Xe("header","wf-header",`<div class="wf-brand">${_t("orbital",28)}<div><strong>WATCHFLOOR<span> / 04</span></strong><small>CORAL HORIZON</small></div></div><nav class="wf-topnav" aria-label="Experience"><span class="active"><i></i> ON WATCH</span><button type="button" data-brief>MISSION BRIEF</button><button type="button" data-about>DATA & SOURCES</button><button data-review>REVIEW</button></nav><div class="wf-header-right"><span class="wf-signal">${_t("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e),e.querySelector("[data-brief]").onclick=()=>Kx(),e.querySelector("[data-about]").onclick=Gx,e.querySelector("[data-review]").onclick=Gu,e.querySelector("nav").insertBefore(ct("OPFOR","OPFOR",Zx),e.querySelector("[data-about]"));let t=ct("Toggle ambient audio","SOUND OFF",async()=>{try{await w.sound.enable(!w.audioOn),w.audioOn=!w.audioOn,t.textContent=w.audioOn?"SOUND ON":"SOUND OFF"}catch{Bn("Audio unavailable in this browser.",!0)}});e.querySelector("nav").append(ct("Event log","LOG",()=>{en();let R=Di("Event log",Qe(w.clock.t)+" UTC"),_=Xe("div","wf-review-host");R.append(_),Ax(_,Du(),w.clock.t,{focus:xr,seek:A=>{w.clock.seek(A),gn(!0),en()},close:Li})}),t);let i=w.space=Xe("div","wf-space");n.append(i),w.stage=Xe("div","wf-stage"),i.append(w.stage),w.status=Xe("div","wf-render-status","Loading Earth imagery\u2026"),i.append(w.status);let s=Xe("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> TRACKING MAP</div><h1>South China Sea</h1>');i.append(s);let r=w.airNotice=Xe("aside","wf-air-notice");r.hidden=!0;let a=Xe("div","wf-air-count","<small>"+Qa(18)+'<span></span></small><strong role="timer"></strong>');w.airTitle=a.querySelector("small span"),w.airTime=a.querySelector("strong");let o=R=>{if(w.airLost){gr();return}let _=oi(w.payload,null,w.clock.t);!_||_.event.id!==w.airId||(R?ra(_.event.asset):xr(_.event.asset))};r.append(a,ct("Follow affected aircraft",_t("arrow",16)+" Follow",()=>o(!1)),ct("Use affected camera",_t("eye",16)+" Camera",()=>o(!0))),r.append(ct("Switch cameras",_t("eye",16)+" Switch cameras",()=>gr(),"wf-air-switch")),i.append(r);let l=Xe("div","wf-dock");i.append(l),w.next=ct("Follow a visible contact",_t("target")+"<span data-visible></span>"+_t("arrow",16),vS,"wf-contact-next");let c=ct("Open requirements",_t("list")+"<span>Requirements</span><b data-pir-count>\u2014</b>",()=>Hx("requirements"));w.pirCount=c.querySelector("[data-pir-count]"),l.append(w.next,ct("Contact list and assessments",_t("eye")+"<span>Imagery</span>",()=>Hx("red")),c),w.contactCount=w.next.querySelector("[data-visible]");let f=Xe("div","wf-view-rail");i.append(f),w.viewButtons={};for(let[R,_]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let A=ct(`${_} view`,`${_t(R,20)}<span>${_}</span>`,()=>us(R),"wf-view"+(R===w.view?" active":""));f.append(A),w.viewButtons[R]=A}let d=Xe("div","wf-world-tools");i.append(d);let h=ct("Director camera",_t("eye")+"<span>DIRECTOR</span>",()=>us("director"),"wf-tool");d.append(ct("Task aircraft",_t("arrow",17)+"<span>Task aircraft</span>",Hu,"wf-tool wf-dispatch-open")),d.append(ct("Choose camera",_t("eye")+"<span>CAMERAS</span>",()=>gr(),"wf-tool wf-camera-open")),d.append(ct("Blue hangar",lr({},22)+"<span>HANGAR</span>",yS,"wf-tool")),d.append(ct("Photo roll",_t("layers")+"<span>PHOTOS</span>",Bf,"wf-tool")),d.append(h),w.viewButtons.director=h,d.append(ct("Scene layers",`${_t("layers")}<span>LAYERS</span>`,MS,"wf-tool")),lg(d,async()=>{let R=w;try{aa(R.clock.t),R.world.update(R.clock.t,R.options);let{width:_,height:A}=await R.world.saveStill();w===R&&Bn(`PNG download started \xB7 ${_} \xD7 ${A}`)}catch(_){console.error("Cannot save this view",_),w===R&&Bn("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(ct("Hide chart controls",_t("expand"),()=>{w.options.cinematic=!w.options.cinematic,n.classList.toggle("cinematic",w.options.cinematic)},"wf-tool")),w.selection=Xe("div","wf-selected hidden"),i.append(w.selection);let p=w.panel=Xe("aside","wf-panel");i.append(p),p.inert=!0;let m=Xe("div","wf-panel-tabs");p.append(m),w.tabButtons={};for(let[R,_]of[["requirements","PIRs"],["assets","Assets"],["red","Imagery"],["white","White Cell"]]){let A=ct(_,_,()=>Ou(R),R===w.tab?"active":"");m.append(A),w.tabButtons[R]=A}w.panelBody=Xe("div","wf-panel-body"),p.append(w.panelBody);let x=Xe("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${_t("info",16)}</button>`);p.append(x),x.querySelector("[data-dismiss]").onclick=es,x.lastElementChild.onclick=Gx,w.feed=Xe("div","wf-live-feed"),i.append(w.feed);let g=Xe("div","wf-map-legend",'<span><i class="blue"></i>COLLECTION</span><span><i class="red"></i>CONTACT</span><span><i class="neutral"></i>CIVILIAN</span>');i.append(g);let u=Xe("section","wf-timeline");n.append(u);let v=Xe("div","wf-timeline-top",'<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div><div class="wf-time-mode"><b data-mode>PAUSED</b><span>24-hour continuous timeline</span></div>');u.append(v),w.clockEl=v.querySelector("[data-clock]"),w.dateEl=v.querySelector("[data-date]"),w.modeEl=v.querySelector("[data-mode]"),w.latestButton=ct("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{Hl(w.clock,w.highWater),gn(!0),en(),w.playButton.focus({preventScroll:!0})},"wf-latest"),w.clockEl.before(w.latestButton);let y=v.querySelector(".wf-transport");y.append(ct("Rewind",_t("back"),()=>{w.clock.setRate(-Math.abs(w.clock.rate)),w.clock.play(),gn(!0),en()},"wf-rewind")),w.playButton=ct("Play simulation",_t("play",23),Uu,"wf-play"),y.append(w.playButton),y.append(ct("Play forward",_t("forward"),()=>{w.clock.setRate(Math.abs(w.clock.rate)),w.clock.play(),gn(!0),en()}));let b=Xe("div","wf-rates");y.append(b),w.rateButtons=[];for(let R of Sr){let _=ct(`${R} times speed`,`${R}\xD7`,()=>{w.clock.setRate(R*(w.clock.rate<0?-1:1)),gn(!0),en()},R===Math.abs(w.clock.rate)?"active":"");b.append(_),w.rateButtons.push([R,_])}let S=Xe("div","wf-scrub-wrap");u.append(S),w.eventTicks=Xe("div","wf-event-ticks"),S.append(w.eventTicks),w.scrub=Xe("input","wf-scrub"),w.scrub.type="range",w.scrub.min=0,w.scrub.max=w.payload.duration||Rn,w.scrub.step=1,w.scrub.value=0,w.scrub.setAttribute("aria-label","Scrub exercise time"),S.append(w.scrub),w.scrub.addEventListener("change",en),w.scrub.addEventListener("input",()=>{w.clock.seek(+w.scrub.value),gn(!0)});let M=Xe("div","wf-ruler");for(let R=0;R<=24;R+=3)M.append(ct(`Seek to ${R}:00`,`${String(R).padStart(2,"0")}:00`,()=>{w.clock.seek(R*3600),w.highWater=Math.max(w.highWater,w.clock.t),gn(!0),en()}));u.append(M);let E=Xe("footer","wf-footer","<span>SCROLL TO ZOOM <i>\xB7</i> OPEN CAMERA FOR DETAIL <i>\xB7</i> SPACE TO PAUSE</span><span>FICTIONAL TRAFFIC  \xB7  PUBLIC ORBITS</span>");n.append(E),w.toast=Xe("div","wf-toast hidden"),n.append(w.toast),gn(!0)}function ps(n){let e=[w.photoRevision,n,w.payload.collections?.length].join();if(w.scoreKey!==e||w.scoreBase!==w.payload){w.scoreKey=e,w.scoreBase=w.payload;let t=mo(w.payload,n);w.scored={...t,collections:[...t.collections||[],...Sx(t,n)]}}return w.scored}function Du(){return{...ps(w.clock.t),events:w.events,assets:w.payload.assets.filter(n=>n.side!=="red")}}function bn(n){return w.payload.assets.find(e=>e.id===n)||w.payload.satellites.find(e=>e.id===n)}function es(){w.space.classList.remove("board-open"),w.panel.inert=!0}function Hx(n){w.tab===n&&w.space.classList.contains("board-open")?es():Ou(n)}function Ou(n){w.panel.inert=!1,w.space.classList.add("board-open"),w.tab=n;for(let[e,t]of Object.entries(w.tabButtons))t.classList.toggle("active",e===n);Ol(!0)}function us(n){if(w.viewButtons[n]){w.view=n,n!=="surface"&&(w.selected=null,w.world?.focus(null),zf()),w.world?.setView(n);for(let[e,t]of Object.entries(w.viewButtons))t.classList.toggle("active",e===n)}}function aa(n){if(w.contactsTime===n&&w.contactsPayload===w.payload)return;w.contactsTime=n,w.contactsPayload=w.payload;let e=w.options.contacts=Fs(w.payload,n),t=e.size+" contact"+(e.size===1?"":"s");w.contactCount.textContent!==t&&(w.contactCount.textContent=t),w.next.disabled=!e.size,w.selected&&Wn(w.payload,w.selected,n)&&(w.selected=null,us("theatre")),w.selected&&bn(w.selected)?.side==="red"&&!e.has(w.selected)&&(w.selected=null,us("theatre"),Bn("Contact lost. Recorded assessments are in Imagery."))}function vS(){aa(w.clock.t);let n=Array.from(w.options.contacts.keys());n.length&&xr(n[(n.indexOf(w.selected)+1)%n.length])}function qx(n){if(w.assignment||w.camera||w.inspect||w.modal||w.briefing)return;let e=bn(n);if(!Fi(e)){xr(n);return}if(Zt(e,w.clock.t)){ia(e);return}ra(n)}function zu(n){Wn(w.payload,n,w.clock.t)||(w.selected!==n&&(w.view==="focus"||w.view==="surface")&&us("theatre"),w.selected=n,w.world?.focus(n,!1),zf())}function xr(n){aa(w.clock.t);let e=bn(n);if(!(!e||Wn(w.payload,n,w.clock.t)||e.side==="red"&&!w.options.contacts.has(n))){es(),w.selected=n,w.world?.focus(n),w.view="focus";for(let t of Object.values(w.viewButtons))t.classList.remove("active");zf()}}function Bu(n){return n.complete?"Parked":n.returning?"Returning \xB7 "+Qe(n.returnAt)+"Z":n.arrived?n.oneWay?"Single pass until "+Qe(n.passEnd)+"Z":"On station":"ETA "+Qe(n.eta)+"Z"}function zf(){let n=bn(w.selected);if(!n){w.selection.classList.add("hidden");return}let e=w.options.contacts?.get(n.id),t=e&&bn(e.collector),i=t&&qf(t);if(n.side==="red"&&!e)return;let s=cn(n.route,w.clock.t),r=w.selection;if(r.classList.remove("hidden"),w.cardId!==n.id&&(w.cardId=n.id,r.innerHTML=`<div class="wf-selection-icon ${Ye(n.side)}">${e?Wx(n,34):Ul(n,36)}</div><div class="wf-track-name"><small></small><strong>${Ye(e?e.alias||"Contact":kt(n)?Gn(n)+" \xB7 "+n.roster.type:ht(n))}</strong><span></span></div>`,e&&r.append(ct(i,_t("expand",16)+Ye(i),()=>{let d=w.options.contacts.get(n.id);d&&ra(d.collector,n.id)},"wf-snap wf-view-contact")),Fi(n)&&(r.append(ct("Open camera",_t("expand",16)+" Camera",()=>ra(n.id),"wf-snap")),kt(n)&&r.append(ct("Assign PIR","Assign",()=>ia(bn(n.id)),"wf-snap"))),r.append(ct("Clear selection",_t("close",16),()=>us("theatre")))),e){let d=r.querySelector(".wf-view-contact");d.title!==i&&(d.title=i,d.setAttribute("aria-label",i),d.innerHTML=_t("expand",16)+Ye(i))}let a=kt(n)?li(w.payload,n.id,w.clock.t):null;if(kt(n)){let d=a&&!a.complete?ht(n)+" \xB7 "+a.pirId:Gn(n)+" \xB7 "+n.roster.type,h=r.querySelector(".wf-track-name strong");h.textContent!==d&&(h.textContent=d)}r.querySelector("small").textContent=a?(a.arrived?"OVER ":"TO ")+a.name+(a.arrived?"":" \xB7 "+Qe(a.eta)+"Z"):e?"PHOTO SUBJECT":n.roster?n.roster.id+" \xB7 "+ht(n):n.side+" / "+n.kind;let o=Fi(n)&&Ui(w.payload,n.id,w.clock.t),l=r.querySelector('[aria-label="Assign PIR"]'),c=Zt(n,w.clock.t),f=r.querySelector('[aria-label="Open camera"]');f&&(f.hidden=c),a?.oneWay&&(r.querySelector("small").textContent=Bu(a)),l&&(l.hidden=!!o?.untilClose),o?r.querySelector("small").textContent=o.untilClose?"OFFLINE FOR THIS WATCH":"FEED OFFLINE  /  RETURNS "+Qe(o.end)+"Z":oi(w.payload,n.id,w.clock.t)&&(r.querySelector("small").textContent="ON WATCH  /  "+ht(n)),r.querySelector(".wf-track-name span").textContent=c?"Parked \xB7 "+n.home.name:a?Gn(n)+" \xB7 "+n.roster.type:e?(kt(t)?"Drone view":"Satellite view")+" \xB7 "+Qe(w.clock.t)+"Z":s.lat.toFixed(2)+"\xB0  "+s.lon.toFixed(2)+"\xB0  \xB7  "+s.alt.toFixed(1)+" km"}function yS(){es();let n=Di("Blue hangar","AIRCRAFT  /  ARTWORK");w.disposeHangar=xg(n,w.payload)}function Hu(){let n=w.clock.t;es();let e=Di("Task aircraft","01  /  CHOOSE A FLIGHT");if(e.classList.add("wf-dispatch"),ui(n,w.highWater)){e.append(Xe("p","wf-explainer","You\u2019re in replay. Return to the latest point to issue a new assignment.")),e.append(ct("Return to present","Return to "+Qe(w.highWater)+"Z",()=>{Li(),Hl(w.clock,w.highWater),Hu()},"wf-primary"));return}let i=Cl(ps(n),n).length,s=i?"Choose a drone, then select a priority intelligence requirement (PIR). Select the flight on the globe to open its live camera.":"No open PIRs. Advance the watch to see any remaining requirements.";e.append(Xe("p","wf-explainer",s));let r=Xe("div","wf-flight-list"),a=[];w.refreshMenu=()=>{for(let o of a)o()};for(let o of w.payload.assets){if(!kt(o))continue;let l=o.roster.type,c=Gn(o),f=ct("Task "+ht(o),lr(o,48)+"<div><strong>"+Ye(ht(o))+"</strong> <span>"+c+"</span><small>"+Ye(l)+" \xB7 "+Ye(ys(o))+"</small></div><div><b></b><small></small></div><em><span></span>"+_t("arrow",15)+"</em>",()=>ia(o)),d=f.querySelector("b"),h=f.querySelector("em span");a.push(()=>{let p=w.clock.t,m=li(w.payload,o.id,p),x=Zt(o,p),g=Ui(w.payload,o.id,p),u=g?.untilClose;d.classList.toggle("at-base",x),d.textContent=g?.lost?"Aircraft lost":u?"Offline":x?"Parked":m?.returning?"Returning":m?.arrived?m.oneWay?"Single pass":"On station":"En route",d.nextElementSibling.textContent=u?"Rest of watch":x?o.home.name:m?m.pirId+" \xB7 "+m.name:"",h.textContent=u?"Unavailable":x?"Choose PIR":"Retask",f.disabled=!!u||!i}),r.append(f)}w.refreshMenu(),e.append(r,Xe("p","wf-flight-note",_t("orbital",18)+"Satellite cameras follow their orbits automatically."))}function gr(n,e){es();let t=n?.title||"Choose a camera",i=Di(t,Qe(w.clock.t)+" UTC  /  PHOTO DESK"),s=n&&Cl(ps(w.clock.t),w.clock.t).find(c=>c.id===n.id),r=s?.subject||e;i.classList.add("wf-camera-menu");let a=m1(w.payload,w.clock.t,n?.id),o=[],l=i.querySelector("header small");w.refreshMenu=()=>{l.textContent=Qe(w.clock.t)+" UTC  /  "+(w.clock.playing?w.clock.rate+"\xD7":"PAUSED")+"  /  PHOTO DESK";for(let c of o)c()},i.append(Xe("p","wf-explainer",Ye(n?n.id+" \xB7 "+n.question:"Assign a parked Blue drone to an open PIR, or choose a flying drone or satellite to take photos.")));for(let c of[a,w.payload.satellites.filter(pi).map(f=>({asset:f}))]){i.append(Xe("h3","wf-group-label",c===a?"MALE &amp; HALE drones  /  Autopilot":"Satellites  /  Automatic"));let f=Xe("div","wf-cams");i.append(f);for(let{asset:d}of c){let h=Xe("div","wf-camera-row"),p=`<div class="wf-cam-id">${Ul(d,c===a?34:20)}<div><b>${Ye(ht(d))}</b><small></small></div></div>
        <div class="wf-cam-meta"><span>${Ye(kt(d)?Gn(d)+" \xB7 "+d.roster.type.split(" ")[0]:d.id)} \xB7 ${zl(d).join(" + ")}</span><span></span></div>`,m=ct("Open "+ht(d)+" camera",p,()=>ra(d.id,r)),x=m.querySelector("small"),g=m.querySelector(".wf-cam-meta span:last-child"),u=Xe("span","wf-rejoin");m.append(u),h.append(m);let v=c===a?ct("Assign "+ht(d),_t("arrow",14)+" <span></span>",()=>{let y=li(w.payload,d.id,w.clock.t),b=y?.pirId===n?.id&&!y?.returning&&!y?.complete;ia(d,b?void 0:s)},"wf-route"):null;v&&h.append(v),o.push(()=>{let y=w.clock.t,b=c===a?li(w.payload,d.id,y):null,S=Zt(d,y),M=!!n&&b?.pirId===n.id&&!b.returning&&!b.complete,E=Ui(w.payload,d.id,y),R=Fs(w.payload,y,d.id),_=R.get(r);if(m.disabled=S||!!E?.lost,m.classList.toggle("wf-parked-detail",S),x.textContent=E?.lost?"Unavailable for the rest of the watch":S?d.home.name:b?b.pirId+" \xB7 "+Bu(b):ux(d),g.classList.toggle("in-range",!!R.size),g.textContent=E?.lost?"Aircraft lost":S?"Parked":E?"Offline":_?_.alias:R.size?R.size+" in view":d.kind==="satellite"?"Earth view":"Transit",h.classList.toggle("wf-assigned",M),u.hidden=!M,M&&(u.textContent=E?"Assigned \xB7 Offline":"Assigned \xB7 Open camera \u2197"),v){v.hidden=!!E?.untilClose;let A=n?.evidence_requirements?.accepted_sensors,P=A&&!Jn(A,ys(d));v.querySelector("span").textContent=P?"Requires "+A.join(" or "):s&&!M?"Assign \xB7 "+s.id:S?"Assign PIR":"Retask",v.disabled=!!P}}),f.append(h)}}w.refreshMenu(),i.append(ct("Open photo roll",_t("list")+" Photo roll",Bf,"wf-primary"))}function ia(n,e){if(Li(),es(),w.assignment||!kt(n)||Wn(w.payload,n.id,w.clock.t))return;if(ui(w.clock.t,w.highWater)){let x=Di(ht(n)+" \xB7 Autopilot","DRONE ASSIGNMENT");x.append(Xe("p","wf-notice","You\u2019re in replay. Return to the latest point to change an assignment.")),x.append(ct("Return to present","Return to "+Qe(w.highWater)+"Z",()=>{Hl(w.clock,w.highWater),ia(n,e)},"wf-primary"));return}let t=w.clock.t,i=Zt(n,t),s=!w.payload.assets.some(x=>kt(x)&&!Zt(x,t)),r=e?.id||(s?"PIR-15":null),a=Cl(ps(t),t).map(x=>({...x,suggested:x.id===r})).sort((x,g)=>Number(g.suggested)-Number(x.suggested)),o=Xe("section","wf-pick-area");o.setAttribute("aria-label","Assign an open PIR");let l=Xe("div","wf-stop-title"),c=i?"Launch":"Retask",f=i?"Parked at "+n.home.name:"Airborne \xB7 "+li(w.payload,n.id,t)?.pirId,d=Xe("div","wf-flight-caption",Ul(n,42)+"<div><strong>02 &nbsp;/&nbsp; "+c+" "+Ye(ht(n))+" \xB7 "+Gn(n)+" \xB7 "+Ye(n.roster.type)+" \xB7 "+Ye(ys(n))+"</strong><span>"+Ye(f)+" \xB7 Select a PIR to "+c.toLowerCase()+" \xB7 10 min flight</span></div>"),h=ct("Cancel assignment","Cancel",()=>sa(!0)),p=ct("Change aircraft","Change aircraft",()=>{sa(!0),Hu()},"wf-change-flight");l.append(d,p,h);let m=Xe("div","wf-stop-list");for(let x of a){let g=x.suggested?e?"Selected \xB7 ":"Briefing \xB7 ":"",u=w.payload.pirs.find(E=>E.id===x.id),v=u.evidence_requirements?.accepted_sensors,y=v&&!Jn(v,ys(n)),b=x.oneWay?"Single pass \xB7 5 min":"Repeat passes",S=t+dr>=x.deadline?"Late arrival":"Due "+Qe(x.deadline).slice(0,5)+"Z",M=ct(c+" "+ht(n)+" for "+x.id,'<span class="wf-stop-heading"><b>'+Ye(x.id)+" \xB7 P"+Ye(x.priority)+"</b>"+(x.topic?'<span class="wf-stop-topic">'+Ye(x.topic)+"</span>":"")+"</span><strong>"+g+Ye(x.title||x.name)+"</strong><small>"+b+"</small><small>"+S+"<span>"+(y?"Needs "+Ye(v.join(" or ")):c+" \u2197")+"</span></small>",()=>Xx(x.id));M.disabled=!!y,x.topic&&(M.dataset.topic=x.topic),M.setAttribute("aria-description",[x.topic,x.title||x.name,S].filter(Boolean).join(" \xB7 ")),x.suggested&&!y&&M.classList.add("suggested"),M.title=u.question,m.append(M)}a.length||m.append(Xe("p","wf-notice","No open PIRs. Return to the chart and advance the clock.")),o.append(l,m),w.options.cinematic=!1,w.shell.classList.remove("cinematic"),w.options.stops=a.map(x=>({...x,name:x.id,location:x.name})),w.options.stopPanel=o,w.assignment={sourceId:n.id,pane:o,previous:w.selected},us("theatre"),w.shell.classList.add("is-assigning"),w.space.append(o),(m.querySelector(".suggested")||h).focus({preventScroll:!0})}function sa(n=!1){if(!w.assignment)return;let{pane:e,previous:t}=w.assignment;if(e.remove(),w.assignment=null,delete w.options.stops,delete w.options.stopPanel,w.shell.classList.remove("is-assigning"),n){Fi(bn(t))&&zu(t);let i=w.selection.querySelector('[aria-label="Open camera"]:not([hidden])');(w.selected&&i||w.shell.querySelector(".wf-dispatch-open")).focus({preventScroll:!0})}}function Xx(n){let e=w.assignment?.sourceId,t=e&&bn(e),i=w.options.stops?.find(a=>a.id===n);if(!t||!i)return;let s=w.payload.pirs.find(a=>a.id===n)?.evidence_requirements?.accepted_sensors;if(s&&!Jn(s,ys(t))){Bn("Choose a camera with "+s.join(" or ")+".");return}if(ui(w.clock.t,w.highWater)||Ui(w.payload,e,w.clock.t)?.untilClose||!h1(ps(w.clock.t),e,n,w.clock.t)){Bn("That PIR is no longer available. Choose an open requirement.",!0),sa(!0);return}sa(),Fl("assign",e),w.payload=Yp(w.payload),w.events=go(w.payload,Hs(w.payload)),w.world.setPayload(w.payload),aa(w.clock.t),zu(e),w.selection.querySelector('[aria-label="Open camera"]').focus({preventScroll:!0});let r=oi(w.payload,e,w.clock.t);Bn(ht(t)+" \xB7 "+i.id+" \xB7 En route to "+i.location+(r?" \xB7 Live approach":" \xB7 Select the aircraft for live video")),en()}function Fl(n,e,t=w.clock.t){if(!e||w.briefing||ui(t,w.highWater)||Ui(w.payload,e,t))return;Jg(w.payload,e,n,t)&&(w.events=go(w.payload,Hs(w.payload)))}function $x(n){for(let e of w.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function mr(){$x(!1),w.camera?.dispose(),w.camera=null,w.cameraId=null,gn(!0)}function ra(n,e,t,i){let s=bn(n);if(!Fi(s)||w.camera||w.assignment)return;if(Wn(w.payload,n,w.clock.t)){gr();return}if(Zt(s,w.clock.t)){ia(s);return}Li(),es(),aa(w.clock.t),(!e||e!==w.selected||w.options.contacts.get(e)?.collector!==n)&&zu(n),$x(!0),w.cameraId=n,w.toast.classList.add("hidden"),w.watchSeconds=0,Fl("open",n);let r=w;try{w.camera=mx(w.shell,w.payload,w.clock,s,{preferred:e,filter:t,initialFraming:i,encounters:w.options.encounters,renderEarth:r.world?.renderCameraEarth,onExit:mr,onAssign:s.kind==="satellite"?void 0:()=>{mr(),ia(s)},onSource:a=>{mr(),gr(null,a)},onPlayback:en,onNotice:a=>Bn(a),onShutter:a=>{w===r&&(Fl("photo",n),r.sound.shutter?.(),mr(),jx(a))}}),w.airNotice.hidden=!0}catch(a){console.error("Camera unavailable",a),mr(),Bn("Camera unavailable. Enable WebGL to use the viewfinder.",!0)}}async function jx(n){let{asset:e,alias:t,source:i,quality:s,t:r,frame:a,mode:o,shotId:l,archived:c,framing:f,saved:d}=n,h=w,p=Xe("div","wf-modal-layer",'<div role="dialog" aria-label="Loading review" aria-modal="true" class="wf-modal"><p role="status">Preparing image review\u2026</p></div>'),m=()=>h===w&&h.inspect===p,x=()=>{m()&&(h.inspect=!1,p.remove(),h.disposeImagery?.(),h.disposeImagery=null,gn(!0))},g=ct("Cancel photo review","Cancel",x,"wf-primary");p.firstElementChild.append(g),p.onkeydown=u=>{u.key==="Escape"&&(u.preventDefault(),x()),u.key==="Tab"&&(u.preventDefault(),g.focus())},h.inspect=p,h.shell.append(p),g.focus();try{let u=await d;if(!m())return;let{rows:v}=await Dl(h.payload,r);if(!m())return;let y,b=Mr(h.payload),S=_=>_&&{..._,source:ht(b.get(_.source))||_.source},M=lx(v,n).filter(_=>b.has(_.source));for(let _ of M){if(!m())return;let A=await Nu(_);if(A){y=S(A.shot);break}_.unreadable=!0}if(!m())return;p.remove();let E=b.get(i),R=!c&&E?()=>{x(),h.endPending||ra(E.id,e.id,o,f)}:void 0;h.disposeImagery=Tx(h.shell,{clock:h.clock,onPlayback:en,asset:e,alias:t,t:r,mode:o,orbital:pi(E),source:"Via "+(ht(E)||i)+" \xB7 "+o,quality:s,conditions:n.conditions,frame:a,shotId:l,storage:u,onClose:x,previousShot:y,onRetake:R,comparisons:M.filter(_=>!_.unreadable).map(S),loadComparison:async _=>S((await Nu(_))?.shot),onSubmit:_=>{_.correct&&!c&&Fl("match",E?.id);let A={t:r,alias:t,source:i,sourceId:n.sourceId,mode:o,quality:s,pirId:n.pirId,..._};return u0(h.payload,A),h.photoRevision=(h.photoRevision||0)+1,Mx(mo(h.payload,A.t),A)}})}catch(u){if(!m())return;console.error("Review unavailable",u),x(),Bn("Unable to open the photograph.",!0)}}async function Nu(n){let e=await n.load();if(!e)return;let t=document.createElement("img");t.src=e.url,t.alt=e.alias;try{await t.decode()}catch{return}if(t.naturalWidth&&t.naturalHeight)return{shot:e,img:t}}async function Bf(){let n=w,e=Di("Photo roll","LATEST 10  /  THIS BROWSER"),t=Xe("p","wf-explainer","Loading photographs\u2026");t.setAttribute("role","status");let i=Xe("div","wf-roll");e.append(t,i);let s=()=>n===w&&e.isConnected,{rows:r,sessionOnly:a,unreadable:o}=await Dl(n.payload,n.clock.t);if(!s())return;let l=[];a&&l.push("Browser storage is unavailable. New photos last for this session only."),o&&l.push("Some photos could not be read from this browser."),!l.length&&!r.length&&l.push("No photos yet. Open a camera, zoom in and press the shutter."),t.textContent=l.join(" "),t.hidden=!l.length;let c;for(let[f,d]of r.entries()){let h="Photo "+(f+1)+" of "+r.length+(f===0?", newest":""),p=ct(h+" \xB7 View "+d.alias+" at "+Qe(d.t)+" "+d.mode,"",async()=>{c=d,p.setAttribute("aria-busy","true");let x=await Nu(d);p.removeAttribute("aria-busy"),!(!s()||c!==d)&&(x?bS(x.shot,x.img):(t.hidden=!1,t.textContent="This photo could not be opened. Choose another frame."))}),m=document.createElement("img");m.src=d.thumbnail,m.alt=d.alias,p.append(m,Xe("span","",f+1+" \xB7 "+Ye(d.alias)+" \xB7 "+Ye(d.mode)+"<small>"+(d.pirId?Ye(d.pirId)+" \xB7 ":"")+Qe(d.t)+"Z</small>")),i.append(p)}e.append(ct("Choose camera","Choose camera",()=>gr(),"wf-primary"))}function bS(n,e){let t=Mr(w.payload).get(n.source),i=Di(n.alias,(n.pirId?n.pirId+" \xB7 ":"")+"Via "+(ht(t)||n.source)+" \xB7 "+n.mode+" \xB7 "+Qe(n.t)+"Z");if(i.classList.add("wf-photo-view"),i.append(e),n.conditions){let l=Xe("p","wf-explainer");l.textContent=so(n),i.append(l)}let s=Xe("div","wf-photo-bar"),r=Xe("a","","Save JPEG");r.href=n.url,r.download=Pf(n)+".jpg",s.append(ct("Back to photo roll","\u2190 Photo roll",Bf),r);let a=t&&[...Fs(w.payload,n.t,t.id)].find(([,l])=>l.alias===n.alias),o=a&&bn(a[0]);if(o&&!ox(n,o))i.append(Xe("p","wf-explainer","This photo may show earlier artwork, so the current matching questions are unavailable. Previous results are unchanged."));else if(o){let l=ct("Analyze photograph","Analyze",()=>{let c=Xe("canvas");c.width=e.naturalWidth,c.height=e.naturalHeight,c.width&&(c.getContext("2d").drawImage(e,0,0),Li(),jx({...n,frame:c,archived:!0,asset:o}))});s.append(l)}i.append(s)}function Yx(n){if(!n.length)return'<p class="wf-empty">No imagery assessments recorded at this time.</p>';let e=n.filter(i=>i.correct).length,t=n.map(oa).map(i=>{let s=i.correct?"Correct":"Incorrect",r=i.earlierArtwork?s:(i.correct?s:"Your answer was "+Ye(i.answer))+". "+Ye(i.cue);return`<article class="wf-ledger-entry">
      <div><time>${Qe(i.t)}Z</time><span>${Ye(i.source)}</span></div>
      <h3>${Ye(i.alias)} \xB7 ${Ye(i.expected)}</h3><p>${r}</p>
    </article>`});return`<details class="wf-findings"><summary>Imagery assessments \xB7 ${e} / ${n.length} correct</summary>${t.join("")}</details>`}function Lu(n,e){if(Li(),es(),w.options.encounters=!0,w.highWater=Math.max(w.highWater,w.clock.t),oi(w.payload,n.asset,w.clock.t)?.event.id!==n.id){Zx();return}e==="theatre"?us("theatre"):xr(n.asset),e==="camera"&&ra(n.asset),gn(!0),en()}function Zx(){let n=Di("OPFOR","CORAL HORIZON  /  LIVE WATCH");n.classList.add("wf-opfor");let e=w.clock.t,{open:t,recent:i}=c0(w.payload,e),s=oi(w.payload,null,e)?.event,r=t.length?t.length+(t.length===1?" feed offline":" feeds offline"):s?"Approach in progress":"No current interruptions";if(n.append(Xe("div","wf-red-score","<strong>Red cell</strong><span>"+r+"</span><time>"+Qe(e)+"Z</time>")),s){let l=Xe("div","wf-live-pass");l.append(Xe("div","","<small>LIVE NOW</small><strong>"+Ye(ht(bn(s.asset)))+" \xB7 Approaching pair</strong>")),l.append(ct("Watch approach",Qa(21)+" Watch approach",()=>Lu(s,"theatre"),"wf-primary")),l.append(ct("Follow live",Ul(bn(s.asset),22)+" Follow live",()=>Lu(s,"focus"),"wf-snap")),l.append(ct("Open live camera",_t("eye",17)+" Open live camera",()=>Lu(s,"camera"),"wf-snap")),n.append(l)}if(n.append(Xe("p","wf-explainer","Red responds to your assignments and camera use. If a feed goes offline, select another camera to continue the watch.")),t.length||i.length){let l=Xe("div","wf-red-history");for(let c of[...t,...i]){let f=c.lost?"Aircraft lost":c.untilClose?"Offline for watch":e>=c.end?"Restored":"Until "+Qe(c.end)+"Z",d=c.art==="glare"?"Image washout":c.art==="breakup"?"Signal loss":c.lost?"Flyby":"Offline";l.append(Xe("div","","<time>"+Qe(c.t)+"Z</time><b>"+d+"</b><span>"+Ye(ht(bn(c.asset)))+"</span><span>"+f+"</span>"))}n.append(l)}n.append(ct("Open fleet gallery","<strong>Fleet gallery</strong><span>Onyx &nbsp; / &nbsp; Ember &nbsp; / &nbsp; Sable &nbsp; \xB7 &nbsp; View in 3D \u2197</span>",wS,"wf-gallery-link"));let a=Xe("label","wf-toggle",'<span>Show live flybys</span><input type="checkbox">'),o=a.querySelector("input");o.checked=w.options.encounters,o.onchange=()=>w.options.encounters=o.checked,n.append(a),n.append(Xe("p","wf-explainer","The countdown follows the watch clock. Select 1\xD7 to watch the full approach. A flyby costs the aircraft for the rest of the watch, even with the animation off."))}function wS(){Li();let n=w,e=()=>{w!==n||!n.harbor||(n.harbor.dispose(),n.harbor=null,gn(!0))};try{n.harbor=Hg(n.shell,e)}catch(t){console.error("Fleet gallery unavailable",t),Bn("Unable to open the gallery. WebGL 2 is required.",!0)}}function Jx(n){let e=oi(w.payload,null,n);w.crossedLoss&&(performance.now()>=w.crossedLoss.expires||n<w.crossedLoss.row.t||n<w.lastAirTime||w.clock.rate<0)&&(w.crossedLoss=null),w.lastAirTime=n;let t=!e&&(w.crossedLoss?.row||mi(w.payload).find(c=>c.lost&&c.t<=n&&n<Math.min(c.end,c.t+25))),i=w.airNotice,s=!e&&!t||!!w.camera||!!w.inspect||!!w.briefing;if(i.hidden!==s&&(i.hidden=s),s)return;let r=e?.event||t,a=bn(r.asset);w.airId=r.id,w.airLost=!!t,i.classList.toggle("is-out",!!t),i.classList.toggle("is-approach",!!e&&w.options.encounters);let o=ht(a)+"  /  "+(t?"AIRCRAFT LOST":w.options.encounters?"OPFOR APPROACH":"CAMERA ALERT"),l=t?"OUT FOR WATCH":"FLYBY IN "+uo(e.secondsLeft);w.airTitle.textContent!==o&&(w.airTitle.textContent=o),w.airTime.textContent!==l&&(w.airTime.textContent=l)}function Vu(n){if(!w)return;w.raf=requestAnimationFrame(Vu);let e=w.clock.playing,t=w.clock.t,i=w.clock.tick(n);if(w.camera&&e&&i>t){let s=bn(w.cameraId),r=s?.returns?.find(o=>o.returnAt>t&&o.returnAt<=i&&o.returnAt<o.until),a=r?r.returnAt:i;w.watchSeconds=e1(w.watchSeconds,t,a,w.highWater,o=>l0(w.payload,w.cameraId,o),o=>{Zt(s,o)||Fl("watch",w.cameraId,o)})}if(w.camera&&Zt(bn(w.cameraId),i)&&mr(),w.assignment&&Wn(w.payload,w.assignment.sourceId,i)&&sa(!0),e&&w.options.encounters&&i>t&&i-t<2){let s=oi(w.payload,w.cameraId,t);s&&(t<s.event.t-Rl&&i>=s.event.t-Rl&&w.sound.airCue("pass"),i>=s.event.t&&w.sound.airCue("cut"))}if(e&&i>t){let s=mi(w.payload).findLast(r=>r.lost&&t<r.t&&r.t<=i);s&&(w.crossedLoss={row:s,expires:performance.now()+3500})}if(Jx(i),w.highWater=Math.max(w.highWater,i),i!==(w.payload.duration??Rn)?w.endPending=!1:e&&w.clock.rate>0&&(w.camera&&mr(),w.assignment&&sa(!0),w.endPending=!0,en()),w.endPending&&!w.inspect&&!w.modal&&!w.briefing&&!w.harbor&&(w.endPending=!1,Gu()),w.harbor)try{w.harbor.update(n)}catch(s){console.error("Gallery stopped",s),w.harbor.dispose(),w.harbor=null,Bn("Unable to render the gallery.",!0)}else if(!w.briefing&&!w.inspect&&!w.disposeHangar)if(aa(i),w.camera)try{w.camera.update(n)}catch(s){mr(),console.error(s),Bn("Unable to render this view.",!0)}else w.world?.update(i,w.options);n-w.lastUI>200&&(w.sound.update(i,w.events,["director","surface","focus"].includes(w.view),w.clock.playing),gn(),w.lastUI=n),n-w.lastCheckpoint>1e4&&!w.firstBriefing&&!w.pending&&(en(),w.lastCheckpoint=n)}function en(){if(!w)return;w.highWater=Math.max(w.highWater,w.clock.t);let n=[w.clock.t,w.highWater,w.clock.rate,w.clock.playing].join();n!==w.saved&&(w.saved=n,w.api.setValue({type:"checkpoint",t:w.clock.t,high_water:w.highWater,rate:w.clock.rate,playing:w.clock.playing,nonce:Za()}))}function gn(n=!1){if(w.refreshMenu?.(),w.disposeImagery?.updateTime?.(),!w.clockEl)return;let e=w.clock.t;aa(e),w.clockEl.textContent=Qe(e);let t=new Date(Date.parse(w.payload.epoch)+e*1e3);w.dateEl.textContent=Number.isFinite(+t)?t.toISOString().slice(0,10):"";let i=w.payload.duration||Rn,s=Ku(w.clock,w.highWater,i),r=w.clock.playing?"Pause simulation":"Play simulation";w.playButton.innerHTML=_t(w.clock.playing?"pause":"play",23),w.playButton.title=r,w.playButton.setAttribute("aria-label",r),w.modeEl.textContent=s,w.modeEl.nextElementSibling.textContent=hf(e),w.latestButton.hidden=!ui(e,w.highWater),w.latestButton.hidden||(w.latestButton.title="Jump to "+Qe(w.highWater)+" UTC and pause"),w.rateButtons.forEach(([c,f])=>{let d=Math.abs(w.clock.rate)===c;f.classList.toggle("active",d),f.setAttribute("aria-pressed",String(d))}),w.scrub.value=Math.floor(e),w.scrub.setAttribute("aria-valuetext",Qe(e)+" UTC \xB7 "+s),w.scrub.style.setProperty("--progress",`${100*e/i}%`);let a=ws(ps(e),e);w.pirCount.textContent=a.filter(c=>!["answered","expired"].includes(c.status)).length;let o=Ws(w.events,e),l=o.slice(-2).reverse();w.feed.innerHTML=l.map(c=>`<div class="wf-feed-item"><span class="wf-event-dot ${Ye(c.side||"white")}"></span><time>${Qe(c.t).slice(0,5)}</time><span>${Ye(c.title)}</span></div>`).join(""),(n||w.lastEventCount!==o.length)&&(w.lastEventCount=o.length,w.eventTicks.innerHTML=(w.events||[]).filter(c=>c.t<=e&&(c.side==="white"||c.kind?.includes("collection"))).map(c=>`<i title="${Ye(c.kind==="collection_result"&&c.t>e?"Pending evidence delivery":c.title)}" class="${Ye(c.side)}" style="left:${xt(100*c.t/i,0,100)}%"></i>`).join("")),Jx(e),zf(),Ol(n)}function Ol(n=!1){if(!w.space.classList.contains("board-open"))return;let e=w.clock.t,t=Math.floor(e/60),i=`${[...w.options.contacts].map(([x,g])=>x+"@"+g.collector).sort().join()}-${w.tab}-${t}-${w.selected}-${w.events?.length}-${w.pending}`;if(!n&&i===w.panelSignature||(w.panelSignature=i,w.panelBody.contains(document.activeElement)&&!n&&w.panelBody.querySelector("select:focus")))return;let r=w.panelBody.querySelector(".wf-album")?.open,a=w.panelBody.querySelector(".wf-findings")?.open,o=w.panelBody.querySelector(".wf-expired")?.open,l=w.panelBody.scrollTop,c=w.panelBody.querySelector("[name=pir]")?.value,f=w.panelBody.querySelector("[name=asset]")?.value,d=ws(ps(e),e),h=Ws(w.events,e);if(w.tab==="requirements"){let x=d.filter(u=>!["expired","answered"].includes(u.status)).sort((u,v)=>u.deadline-v.deadline||u.priority-v.priority||u.id.localeCompare(v.id)),g=d.filter(u=>["expired","answered"].includes(u.status));w.panelBody.innerHTML=`<div class="wf-section-head"><div><small>COLLECTION PRIORITIES</small><h2>Intelligence requirements</h2></div><span class="wf-count">${x.length}</span></div><p class="wf-panel-intro">Choose a PIR for imagery, then file your judgment. You have ${2-r0(w.payload,e)} six-hour extensions left. Eligible PIRs offer an extension in their final hour.</p><div class="wf-pir-list">${x.map(u=>Vx(u,e)).join("")||'<p class="wf-empty">No open requirements at this time.</p>'}</div>${g.length?`<details class="wf-expired"><summary>${g.length} answered or expired requirements</summary>${g.map(u=>Vx(u,e)).join("")}</details>`:""}<button class="wf-primary wf-task-open">${_t("target",16)} OPEN CAMERAS ${_t("arrow",16)}</button><div class="wf-results">${_S(e)}</div>`,w.panelBody.querySelector(".wf-task-open").onclick=()=>gr(),o&&w.panelBody.querySelector(".wf-expired")?.setAttribute("open","");for(let u of w.panelBody.querySelectorAll("[data-report-pir]"))u.onclick=()=>Gu(u.dataset.reportPir);for(let u of w.panelBody.querySelectorAll("[data-extend-pir]"))u.onclick=()=>{let v=u.dataset.extendPir,y=w.clock.t;if(ui(y,w.highWater)||!a0(ps(y),v,y)){Bn("That extension is no longer available."),Ol(!0);return}w.payload=mo(w.payload,y),w.world?.setPayload(w.payload),en(),gn(!0),Bn(v+" \xB7 Deadline extended to "+Qe(w.payload.pirs.find(b=>b.id===v).deadline)+"Z")};w.panelBody.querySelectorAll("[data-pir]").forEach(u=>u.onclick=()=>gr(d.find(v=>v.id===u.dataset.pir)))}else if(w.tab==="assets"){let x=[...w.payload.satellites||[],...(w.payload.assets||[]).filter(g=>g.side!=="red"&&!Wn(w.payload,g.id,e))];w.panelBody.innerHTML=`<div class="wf-section-head"><div><small>TRACK DIRECTORY</small><h2>Known traffic</h2></div><span class="wf-count">${x.length}</span></div><p class="wf-panel-intro">Blue drones and satellites carry your cameras. Select a parked drone to assign a PIR.</p>${["blue","neutral"].map(g=>`<h3 class="wf-group-label">${g==="blue"?"Collection constellation":g==="red"?"Red force activity":"Civilian context"}</h3>${x.filter(u=>u.side===g).map(u=>`<button class="wf-asset-row ${u.id===w.selected?"selected":""}" data-asset="${Ye(u.id)}"><span class="wf-asset-glyph ${g}">${Ul(u,28)}</span><span><b>${Ye(kt(u)?Gn(u)+" \xB7 "+u.roster.type:ht(u))}</b><small>${Ye(kt(u)?ht(u)+" \xB7 "+(Zt(u,e)?"Parked \xB7 "+u.home.name:li(w.payload,u.id,e)?.pirId):u.sensor||u.kind)}${u.provenance?" \xB7 SGP4":""}</small></span>${_t("arrow",14)}</button>`).join("")}`).join("")}`,w.panelBody.querySelectorAll("[data-asset]").forEach(g=>g.onclick=()=>qx(g.dataset.asset))}else if(w.tab==="red"){let x=gi(w.payload,e),g=Array.from(w.options.contacts);w.panelBody.innerHTML=`<div class="wf-section-head"><div><small>LIVE COVERAGE</small><h2>Image analysis</h2></div><span class="wf-count">${g.length}</span></div>
      ${Wp(w.payload,e)}
      <p class="wf-panel-intro">Select a contact to see which Blue drone or satellite has it in view. Choose \u201CView via\u201D to photograph the subject.</p>
      ${g.map(([u,v],y)=>`<button class="wf-asset-row" data-contact="${y}"><span class="wf-asset-glyph red">${Wx(bn(u))}</span><span><b>${Ye(v.alias||"Contact")}</b><small>${Ye(qf(bn(v.collector)))}</small></span>${_t("arrow",15)}</button>`).join("")||'<p class="wf-empty">No contacts in view. Advance the clock for another pass.</p>'}
      ${Yx(x)}`,w.panelBody.querySelectorAll("[data-contact]").forEach(u=>u.onclick=()=>xr(g[u.dataset.contact][0]))}else{let x=h.filter(g=>g.side==="white");w.panelBody.innerHTML=`<div class="wf-section-head"><div><small>EXERCISE CONTROL</small><h2>White Cell</h2></div></div><p class="wf-panel-intro">Updates to weather, timing and collection availability.</p>${x.slice(-30).reverse().map(g=>`<article class="wf-ledger-entry white"><div><time>${Qe(g.t).slice(0,5)}Z</time><span>${Ye(g.severity||g.kind)}</span></div><h3>${Ye(g.title)}</h3><p>${Ye(g.detail)}</p>${g.end?`<small>${e<g.end?"RECOVERS":"RECOVERED"} ${Qe(g.end).slice(0,5)}Z</small>`:""}</article>`).join("")||'<p class="wf-empty">No updates yet.</p>'}`}c&&w.panelBody.querySelector("[name=pir]")&&(w.panelBody.querySelector("[name=pir]").value=c),f&&w.panelBody.querySelector("[name=asset]")&&(w.panelBody.querySelector("[name=asset]").value=f);let p=w.panelBody.querySelector(".wf-album"),m=w.panelBody.querySelector(".wf-findings");p&&r!==void 0&&(p.open=r),m&&a!==void 0&&(m.open=a),w.panelBody.scrollTop=l}function Vx(n,e){let t=w.payload.assets.filter(h=>kt(h)&&!Zt(h,e)).flatMap(h=>{let p=li(w.payload,h.id,e);return p?.pirId===n.id&&!p.returning?[ht(h)+" \xB7 "+Bu(p)]:[]}),i=n.evidence_requirements?.minimum_observations??1,s=n.evidence_requirements||{},r=s.accepted_sensors?.map(h=>h==="SAR"?"SAR / RADAR":h).join(" or ")||n.preferred_sensor,a=[...t,n.qualifying_evidence_count+" / "+i+" credited \xB7 "+Math.round((s.minimum_confidence??.6)*100)+"% minimum"],o=Cn(w.payload,e).find(h=>h.pir===n.id),l=!ui(e,w.highWater)&&Yf(ps(e),n.id,e),c=`<div class="wf-case-actions"><button data-report-pir="${Ye(n.id)}">${o?"Revise \xB7 "+Ye(o.decision):"File report"}</button>
    ${l?'<button data-extend-pir="'+Ye(n.id)+'">Extend 6 hours</button>':n.originalDeadline?"<span>Extended</span>":""}</div>`,f=e>=n.deadline,d=Math.max(0,(n.deadline-e)/3600);return`<article class="wf-case"><button class="wf-pir-card ${f?"expired":""}" data-pir="${Ye(n.id)}" ${f||n.answer_supported?"disabled":""}><div><span class="wf-priority p${n.priority}">P${n.priority}</span><small>${Ye(n.id)}</small><time>${f?"WINDOW CLOSED":d<1?`${Math.ceil(d*60)}M LEFT`:`${d.toFixed(1)}H LEFT`}</time></div><h3>${Ye(n.title||n.question)}</h3><p>${Ye(n.question)}</p><span class="wf-pir-flights">${a.map(Ye).join("<br>")}</span><footer><span>${Ye(n.status)} \xB7 ${Ye(r)}</span><span>${Qe(n.deadline).slice(0,5)}Z ${_t("arrow",13)}</span></footer></button>${c}</article>`}function _S(n){let e=(ps(n).collections||[]).filter(t=>t.t<=n).slice(-5).reverse();return e.length?'<h3 class="wf-group-label">Photographic evidence & reports</h3>'+e.map(t=>`<div class="wf-result"><span>${_t("satellite",15)} ${Ye(t.asset)} \u2192 ${Ye(t.pir)}</span><b>${t.completed_at>n?"IN PROGRESS":Ye(t.result.summary)+" \xB7 "+Math.round(t.result.confidence*100)+"%"}</b><p>${t.completed_at>n?`Due ${Qe(t.completed_at).slice(0,5)}Z`:Ye(t.result?.explanation||"Review the event ledger for the result.")}</p></div>`).join(""):""}function Di(n,e){Li(),w.modalTrigger=document.activeElement;let t=w.modal=Xe("div","wf-modal-layer"),i=Xe("section","wf-modal");i.setAttribute("role","dialog"),i.setAttribute("aria-modal","true"),i.setAttribute("aria-label",n),t.append(i),i.innerHTML=`<header><div><small>${Ye(e)}</small><h2>${Ye(n)}</h2></div><button aria-label="Close dialog">${_t("close")}</button></header>`;let s=i.querySelector("button");return s.onclick=Li,t.addEventListener("click",r=>{r.target===t&&Li()}),i.addEventListener("keydown",r=>{if(r.key!=="Tab"||r.defaultPrevented)return;let a=[...i.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,summary,[tabindex="0"]')].filter(c=>c.getClientRects().length),o=a[0],l=a.at(-1);r.shiftKey&&document.activeElement===o&&(r.preventDefault(),l.focus()),!r.shiftKey&&document.activeElement===l&&(r.preventDefault(),o.focus())}),w.shell.append(t),s.focus(),i}function Li(){w&&(w.disposeHangar?.(),w.disposeHangar=null,w.modal?.remove(),w.modal=null,w.refreshMenu=null,w.modalTrigger?.isConnected&&w.modalTrigger.focus({preventScroll:!0}),w.modalTrigger=null)}function Gu(n){typeof n!="string"&&(n=void 0),en();let e=w.clock.t,t=Di(e===86400?"End of watch":"Watch summary",Qe(e)+" UTC"),i=Xe("div","wf-review-host"),s=gi(w.payload,e),r=Xe("section","wf-analysis-review",vx(w.payload,e,s)+Wp(w.payload,e)+Yx(s));r.querySelector("[data-open-roll]")?.addEventListener("click",Bf),t.append(r,i),zx(i,Du(),e,{close:Li,reportPir:n,live:()=>({world:Du(),t:w.clock.t,replaying:ui(w.clock.t,w.highWater)}),onFiled:()=>{en(),Ol(!0)},seek:a=>{w.clock.seek(a),gn(!0),en()},focus:xr}),n&&(r.hidden=!0,i.querySelector('[aria-label="Assessment rationale"]')?.focus()),w.api.local&&t.append(ct("Start new exercise","NEW EXERCISE",()=>{let a=Di("Start a fresh watch?","NEW EXERCISE");a.append(Xe("p","wf-panel-intro","This replaces your current local exercise and collection history. Close to keep this run.")),a.append(ct("Replace this exercise","START NEW WATCH",()=>w.api.setValue({type:"reset",seed:(w.payload.seed+1)%2147483647,nonce:Za()}),"wf-primary"))},"wf-primary"))}function Gx(){let n=Di("About this exercise","DATA & SIMULATION"),e=Xe("div","wf-source-body");n.append(e),e.innerHTML=`<p>Earth uses historical NASA imagery. The Sun follows the exercise clock. Satellite paths replay public orbital elements from the date shown below. Aircraft routes, weather and camera effects are simulated.</p><h3>Orbital data</h3><p>${Ye(w.payload.epoch?.slice(0,10))} UTC \xB7 ${w.payload.satellites?.length||0} tracks \xB7 Skyfield / SGP4 \xB7 ${Ye(w.payload.meta.orbit_sample_seconds||60)} s intervals</p><div class="wf-provenance">${(w.payload.satellites||[]).map(s=>`<article><b>${Ye(s.name)}</b><span>NORAD ${Ye(s.provenance?.catnr||s.provenance?.norad_id||"\u2014")} \xB7 ${Ye(s.provenance?.status||"validated")}</span><small>${Ye(s.provenance?.provider||"Bundled")} \xB7 Retrieved ${Ye(s.provenance?.fetched_at?.slice(0,10)||"\u2014")}<br>Epoch ${Ye(s.provenance?.epoch||"\u2014")}<br>Age at exercise start ${Ye(s.provenance?.age_days??s.provenance?.tle_age_days??"\u2014")} days</small></article>`).join("")}</div><h3>How time works</h3><p>The 24-hour world uses one clock. Positions, light and weather derive from its absolute time. Recorded decisions and results replay unchanged when time reverses. Drone reassignment is disabled while viewing the past. Photo assessments and drone assignments are saved in this browser. Camera modes are fictional visual filters and do not represent real sensor functions.</p><h3>Red cell</h3><p>Red decides whether to respond to assignments, camera use and photo assessments. Open OPFOR to see ongoing and recent events. Rewinding replays recorded decisions. Background traffic and White Cell events follow the scenario. This game runs locally without a language model.</p><h3>Chart and camera</h3><p>The globe fades to a chart as you zoom in. Select Task aircraft, pick a flight and choose a PIR. Once airborne, select the flight again for detailed imagery. Clouds, light and interruptions affect the live picture and the saved photo. The shore scenes are invented near real towns. The movements, pictures and proximity rules are for gameplay.</p><p class="wf-source-links"><a href="https://celestrak.org/NORAD/documentation/gp-data-formats.php" target="_blank" rel="noopener noreferrer">CelesTrak elements \u2197</a><a href="https://rhodesmill.org/skyfield/earth-satellites.html" target="_blank" rel="noopener noreferrer">Skyfield / SGP4 \u2197</a><a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/" target="_blank" rel="noopener noreferrer">NASA Blue Marble \u2197</a></p>`;let t=w.payload.assets.filter(kt).length,i=w.payload.satellites.filter(pi).length;if(e.prepend(Xe("p","wf-panel-intro",`Build DDBF2E3F \xB7 ${t} drone${t===1?"":"s"} \xB7 ${i} satellite${i===1?"":"s"}`)),document.getElementById("credits")){let s=Xe("a","","Image credits and software licenses");s.href="#credits",e.querySelector(".wf-source-links")?.prepend(s)}}function MS(){let n=Di("Shape your perspective.","SCENE SETTINGS"),e=Xe("div","wf-layer-settings");n.append(e);for(let[i,s]of[["encounters","Show live flybys"],["coverage","Contact coverage"],["weather","Chart weather"],["orbits","Satellite trajectories"],["trails","Movement trails"],["labels","Asset labels"]]){let r=Xe("label","wf-toggle",`<span>${s}</span><input type="checkbox" ${w.options[i]?"checked":""}>`);r.querySelector("input").onchange=a=>{w.options[i]=a.target.checked},e.append(r)}let t=Xe("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High \xB7 sharp chart lines</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');e.append(t),t.querySelector("select").value=w.options.quality,t.querySelector("select").onchange=i=>w.options.quality=i.target.value}function Kx(n=!1){n||en(),w.firstBriefing=n,w.disposeBriefing?.(),w.briefing=!0,es(),w.disposeBriefing=T1(w.shell,{onLaunch:Fu,onSkip:Fu,world:w.payload})}function Fu(){w?.briefing&&(w.disposeBriefing?.(),w.disposeBriefing=null,w.briefing=!1,w.firstBriefing&&(w.firstBriefing=!1,w.raf=requestAnimationFrame(Vu),w.clock.play(),us("theatre"),w.api.setValue({type:"continuous_briefed",nonce:Za()})))}function Uu(){$f(w.clock),gn(!0),en()}function Bn(n,e=!1){w.toast.textContent=n,w.toast.className="wf-toast"+(e?" error":""),clearTimeout(w.toastTimer),w.toastTimer=setTimeout(()=>{w&&w.toast.classList.add("hidden")},e?9e3:4500)}function SS(n){if(!(!w||w.harbor||w.camera||w.inspect||w.briefing||n.defaultPrevented)){if(n.key.toLowerCase()==="p"&&!n.altKey&&!n.metaKey&&!n.ctrlKey&&!n.target.isContentEditable&&!/^(INPUT|TEXTAREA|SELECT)$/.test(n.target.tagName)){n.preventDefault(),n.repeat||Uu();return}if(w.assignment){n.key==="Escape"&&sa(!0);return}if(n.key==="Escape"){es(),Li(),w.options.cinematic=!1,w.shell.classList.remove("cinematic");return}w.modal||/^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/.test(n.target.tagName)||n.target.isContentEditable||(n.code==="Space"&&(n.preventDefault(),n.repeat||Uu()),n.key==="ArrowRight"&&(w.clock.seek(w.clock.t+300),gn(!0)),n.key==="ArrowLeft"&&(w.clock.seek(w.clock.t-300),gn(!0)))}}function Qx(){w&&(cancelAnimationFrame(w.raf),clearTimeout(w.toastTimer),w.disposeBriefing?.(),w.disposeHangar?.(),w.harbor?.dispose(),w.camera?.dispose(),w.disposeImagery?.(),window.removeEventListener("pagehide",w.saveOnExit),window.removeEventListener("keydown",w.keyHandler),document.removeEventListener("visibilitychange",w.visibilityHandler),w.sound.destroy(),w.world?.destroy(),w.root.replaceChildren(),w=null)}Of.views.continuous={render:gS,destroy:Qx};})();
/*! For license information please see continuous.js.LEGAL.txt */
