// From project root: node Tests/chart-instrument.mjs [exercise.json ...]
// Uses the bundled rules and C++ globe in memory. No engine or browser required.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const mod=key=>import(pathToFileURL(resolve('Rules/Engine/src/'+key+'.js')));
const {sunLocal,sunElevation}=await mod('geo');
const {density,cloudFraction,cflos,severe}=await mod('weather-field');
const {flightAt}=await mod('blue-flight');
const {sensorLook,isRadar,modesOf,sensorFor,standardMode}=await mod('sensors');
const git=p=>execFileSync('git',['show','98f2c95:frontend/'+p],{encoding:'utf8',maxBuffer:8e6});
for(const key of ['weather-field','geo','sensors']) assert.equal(read('Rules/Engine/src/'+key+'.js'),git('src/'+key+'.js'),key);
// Keep the original watch as the comparison for flight and weather. The
// current game's worksheet history changes source bytes outside this path.
const src=pathToFileURL(resolve('Rules/Engine/src')+'/').href;
const reference=git('src/game.js').replaceAll("from './","from '"+src);
const {openGame}=await import('data:text/javascript;base64,'+Buffer.from(reference).toString('base64'));
const wide=git('src/wide-weather.js');
const {worldDensity,WIDE}=runInNewContext(wide.slice(wide.indexOf('const INTERVAL'),wide.indexOf('// ---- the same field')).replaceAll('export ','')+'\n;({worldDensity,WIDE})',{density});
const {COLS,ROWS,INTERVAL}=WIDE;
const abs=Math.abs,f=Math.fround;
const eq=(x,y,msg,tol=1e-8)=>assert.ok(abs(x-y)<tol,[msg,x,y].join(' '));
// Original two global 8-bit maps are sampled bilinearly and then faded.
function sample(wx,lat,lon,t) {
  const x=f((lon+180)*COLS/360-.5), y=f((90-lat)*ROWS/180-.5);
  const i=Math.floor(x),j=Math.floor(y),slot=Math.floor(t/INTERVAL);
  const mix=(a,b,k)=>a+(b-a)*k;
  function chart(s) {
    const pixel=(u,v)=>Math.round(worldDensity(wx,90-(v+.5)*180/ROWS,(u+.5)*360/COLS-180,s*INTERVAL/3600)*255);
    const row=v=>mix(pixel(i,v),pixel(i+1,v),x-i);
    return mix(row(j),row(j+1),y-j)/255;
  }
  return mix(chart(slot),chart(slot+1),t/INTERVAL-slot);
}
const bundle=read('Content/Rules/watch.js'),ctx={};
runInNewContext(bundle,ctx);
function ask(op,data={}) {
  const r=JSON.parse(ctx.watchRequest(JSON.stringify({op,...data})));
  assert.ok(r.ok,r.why);return r;
}
const paths=process.argv.slice(2);
const worlds=paths.length?paths.map(p=>JSON.parse(read(p))):[JSON.parse(git('tests/fixtures/world-42.json'))];
const tests=worlds.map(w=>[w,true]);
// Additional astronomical stress tests retain physical positions and weather.
// They do not assign synthetic orbits to new dates.
for(const d of ['2028-02-29T00:00:00Z','2027-06-21T00:00:00Z','2027-12-31T00:00:00Z'])
  tests.push([{...worlds[0],epoch:d},false]);
const payload=[tests.length];
const outside=[];
let passOutside=0,dates=0;
let fields=0,radar=0,eyepieces=0,evidence=0,blocked=0;
function thresholds(epoch,{lat,lon},level) {
  const signed=t=>sunElevation(lat,lon,epoch+t*1000)-level;
  const times=[];
  for(let t=0;t<86400;t+=1800){
    let a=t,b=t+1800;
    if(signed(a)*signed(b)>0) continue;
    for(let i=0;i<40;i++) {
      let m=(a+b)/2;
      if((signed(m)>0)===(signed(a)>0)) a=m; else b=m;
    }
    times.push((a+b)/2);
  }
  assert.equal(times.length,2);
  return times;
}
for(const [w,player] of tests) {
  const wx=w.weather,epoch=Date.parse(w.epoch),obs=[];
  assert.ok(Number.isFinite(epoch));
  const output=(...args)=>payload.push(args.join(' '));
  output(wx.noise_seed,wx.flow.u,wx.flow.v,wx.base??.37,wx.gain??2.3,wx.systems.length);
  for(const m of wx.systems)
    output(({typhoon:0,front:1,cluster:2})[m.kind],...[m.lat0,m.lon0,m.dlat,m.dlon,m.t0,m.t1,m.peak,m.r_km,m.len_km,m.wid_km,m.rot,m.bend,m.spin,m.phase].map(v=>v??0));
  function observation(point,t,cloud=null,edge=false,storm=false) {
    const {lat,lon}=point,h=t/3600;
    const {x,y,z}=sunLocal(lat,lon,epoch+t*1000);
    const direct=worldDensity(wx,lat,lon,h);
    if(cloud!=null)assert.equal(direct>=(wx.severe??.86),severe(wx,lat,lon,h));
    obs.push([t,lat,lon,x,-z,y,direct,cloud??-1,cloud==null?-1:sample(wx,lat,lon,t),storm?2:+(cloud!=null),+edge]);
  }
  function checkSun(view,point,t){
    const {x,y,z}=sunLocal(point.lat,point.lon,epoch+t*1000);
    eq(view.solar.elevation,Math.asin(y)*180/Math.PI,'instrument elevation');
    eq(view.solar.azimuth,Math.atan2(x,-z)*180/Math.PI,'instrument bearing');
  }
  for(const [lat,lon] of [[42,-122],[1,0],[-10,-179.999],[10,179.999],[82,-56],[-77,161],[5,-45]]) {
    for(const t of [0,.25,300.125,599.999,600,14399,21580,32111,45678.5,72001,83700,86399.999,86400])
      observation({lat,lon},t);
  }
  const a=w.assets.find(x=>x.id==='MQ9-3'),k=w.meta.rules.eo_min_sun_degrees??10;
  const daySensor=sensorFor(a,'EO'),nightSensor=sensorFor(a,'IR'),side=sensorFor(a,'SAR');
  for(const point of Object.values(w.bases)){
    for(const level of [-6,0,k])
      for(const when of thresholds(epoch,point,level)) {
        observation(point,when,null,true);
        for(const t of [when-1,when+1]){
          const sun=sunElevation(point.lat,point.lon,epoch+1000*t);
          const angles={elevation:35,slantKm:12};
          const eo=sensorLook(w,daySensor,angles,sun);
          assert.ok(eo.ok);assert.equal(eo.dark,sun<k);
          for(const sensor of [nightSensor,side]) {
            const mode=sensorLook(w,sensor,angles,sun);
            assert.ok(mode.ok && !mode.dark);
          }
          assert.equal(standardMode(w,a.profiles.close,point,t),sun<k?'IR':'EO');
        }
      }
  }
  const angles={elevation:35,slantKm:12};
  for(const sun of [k-1e-6,k,k+1e-6,-25,65]){
    assert.equal(sensorLook(w,daySensor,angles,sun).dark,sun<k);
    assert.ok(sensorLook(w,side,{elevation:side.max_el,slantKm:side.range_km},sun).ok);
    assert.equal(sensorLook(w,side,{elevation:side.max_el+1e-6,slantKm:5},sun).reason,'steep');
    assert.equal(sensorLook(w,side,{elevation:25,slantKm:side.range_km+1e-6},sun).reason,'range');
  }
  ask('open',{world:w});
  for(const t of [0,86399.875,86400,0]) {
    const day=new Date(epoch+t*1000).toISOString().slice(0,10);
    assert.equal(ask('board',{t}).date,day+' · '+(t===0?'D1 0000Z':t===86400?'D2 0000Z':'D1 2359Z'));
    dates++;
  }
  if(player){
    for(const m of wx.systems) {
      for(const hour of [.33,6.31,12.125,18.65,23.95]){
        if(m.kind!=='typhoon'&&(hour<m.t0||hour>m.t1))continue;
        for(const offset of [0,.18,.42,.55,1.1,1.8]){
          const lat=m.lat0+m.dlat*hour+offset,lon=m.lon0+m.dlon*hour;
          if(abs(lat)<47.7&&abs(lon)<159.7)observation({lat,lon},hour*3600,cloudFraction(wx,lat,lon,hour),false,true);
        }
      }
    }
    const game=openGame(w,null);
    const before=ask('save').save;
    const lens=(asset,t,extra={})=>ask('lens',{asset,t,pir:'PIR-2',...extra}).camera;
    for(const id of ['MQ9-1','MQ9-3','RQ180-1','MQ4C-1']){
      const craft=w.assets.find(v=>v.id===id);
      if(!craft)continue;
      const modes=modesOf(craft);
      const times=[...Array.from({length:49},(_,i)=>1800*i),.125,599.999,600,600.001,86399.999];
      for(const level of [-6,0,k])
        for(const x of thresholds(epoch,craft.home,level))times.push(x-1,x+1);
      for(const t of times){
        const cam=lens(id,t);
        if(cam.state!=='airfield')continue;
        const p=flightAt(w,game.sim,craft,t);
        checkSun(cam,p,t);
        eq(cam.sun,cam.solar.elevation,'navigation sun');
        eq(cam.fieldWeather,cloudFraction(wx,p.lat,p.lon,t/3600),'field cloud');
        assert.equal(cam.mode,(cam.sun>-6&&modes.includes('EO'))||!modes.includes('IR')?'EO':'IR');
        assert.equal(cam.ok,false);
        assert.ok(cam.sensors.every(s=>s.ok===!isRadar(s.mode)));
        observation(p,t,cam.fieldWeather);fields++;
      }
      const held=lens(id,33899.875);
      assert.deepEqual(lens(id,33899.875),held);
      lens(id,84660);
      assert.deepEqual(lens(id,33899.875),held);
    }
    for(const sensor of ['EO','SAR']){
      const sat=w.satellites.find(s=>s.sensor===sensor && s.side==='blue');
      if(!sat)continue;
      for(let t=0;t<86400;t+=2250){
        const cam=lens(sat.id,t);
        if(!cam.solar || !cam.live) continue;
        checkSun(cam,cam,t);
        eq(cam.sun,cam.solar.elevation,'orbital sun');
        const radarMode=isRadar(cam.mode);
        const fraction=cloudFraction(wx,cam.lat,cam.lon,t/3600);
        eq(cam.cloud,radarMode?0:fraction,'orbital cover');
        eq(cam.cflos,radarMode?1:cflos(fraction,cam.elevation,wx.cloud_aspect),'orbital line of sight');
        assert.equal(cam.dark,!radarMode && cam.sun<k);
        radar+=radarMode;eyepieces+=!radarMode;
        const local=abs(cam.lat)<47.7&&abs(cam.lon)<159.7;
        if(!local) {
          // Global chart continuity blends alternate weather domains across
          // the antimeridian and polar caps. The legacy sensor does not.
          if(cam.ok)passOutside++;
          let cover=0;
          for(const [x,y] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){
            const d=worldDensity(wx,cam.lat+.25*y,cam.lon+.25*x,t/3600);
            const z=Math.max(0,Math.min(1,(d-.12)/.68));
            cover+=z*z*(3-2*z)/9;
          }
          outside.push(abs(cover-fraction));
        }
        observation(cam,t,local?fraction:null);
      }
    }
    assert.deepEqual(ask('save').save,before);
    if(w.seed===42){
      const args=['MQ9-3','PIR-2','close',0];
      ask('action',{action:'order',args});
      const log=ask('save').save,t=15210;
      for(const mode of ['EO','IR','SAR']){
        const cam=lens('MQ9-3',t,{mode});
        assert.ok(cam.ok && cam.live);assert.equal(cam.mode,mode);
        checkSun(cam,cam,t);
        const fraction=cloudFraction(wx,cam.lat,cam.lon,t/3600);
        eq(cam.cloud,isRadar(mode)?0:fraction,'target cover');
        eq(cam.cflos,isRadar(mode)?1:cflos(fraction,cam.elevation,wx.cloud_aspect),'target clear sight');
        observation(cam,t,fraction);evidence++;
      }
      const free=lens('MQ9-3',t,{gaze:{ahead:true}});
      checkSun(free,free.free,t);
      eq(free.sun,sunElevation(free.lat,free.lon,epoch+t*1000),'free target sun');
      observation(free,t,free.cloud);
      assert.deepEqual(ask('save').save,log);
      ask('open',{world:{...w,weather:{...wx,severe:0}}});
      ask('action',{action:'order',args});
      for(const mode of ['EO','IR','SAR']){
        const cam=lens('MQ9-3',t,{mode});
        assert.ok(!cam.live && !cam.ok && cam.reason==='weather');blocked++;
      }
    }
  }
  obs.sort((a,b)=>a[0]-b[0]);
  output(epoch/1000,wx.severe??.86,obs.length);
  for(const row of obs)output(...row.map(v=>abs(v)<1e-300?0:v));
  console.log(w.seed,w.epoch,wx.pattern,player?'bundle and C++':'calendar controls',obs.length);
}
assert.ok(fields && radar && eyepieces);
console.log({fields,radar,eyepieces,evidence,blocked,dates});
if(outside.length) console.log('Legacy seam/polar preview controls',outside.length,'capturable',passOutside,'cover max delta',Math.max(...outside));
const globe=read('Source/Watchfloor/Globe.cpp');
const start=globe.indexOf('struct FChartSun');
const end=globe.indexOf('\n}',globe.indexOf('FChartSun ChartSun('))+2;
assert.ok(start>0 && end>start);
const source=String.raw`
// The runner inserts the actual Globe.cpp sun routine.
#include "ChartLight.h"
#include <cassert>
#include <iostream>
#include <cstdio>
#include <numbers>
#define UE_DOUBLE_PI std::numbers::pi_v<double>
// CHART_SUN
using namespace WatchWeather;

struct FPeak
{
    double Value=0.;
    void Check(double Delta,double Limit)
    {
        if(!(std::abs(Delta)<Limit)) std::fprintf(stderr,"Error %.12g exceeded %.12g\n",Delta,Limit);
        assert(std::abs(Delta)<Limit);
        Value=std::max(Value,std::abs(Delta));
    }
};
static FWeather ReadWeather()
{
    FWeather W;
    std::cin>>W.Seed>>W.East>>W.North>>W.Base>>W.Gain>>W.Count;
    assert(W.Count>=0 && W.Count<=MaxSystems);
    for(int I=0;I<W.Count;++I)
    {
        int Kind;
        auto& M=W.Systems[I];
        std::cin>>Kind>>M.Lat>>M.Lon>>M.DLat>>M.DLon>>M.First>>M.Last>>M.Peak>>M.Radius
          >>M.Length>>M.Width>>M.Rotation>>M.Bend>>M.Spin>>M.Phase;
        M.Kind=EKind(Kind);
    }
    return W;
}

int main()
{
    const FRelief Relief;
    FPeak OffAxis,Solar,Light,Atmosphere,Field,Cloud,Map,DayEdge;
    std::vector<double> Area,Storm;
    int Angles=0,Count=0,Severe=0,RowsRead=0,Transitions=0;
    int Cases=0; std::cin>>Cases;
    assert(Cases>0);
    for(int Case=0;Case<Cases;++Case)
    {
        auto Weather=ReadWeather();
        double UTC=0.,Gate=0.;
        int N;
        std::cin>>UTC>>Gate>>N;
        FPair Pair;
        int Lo=-1,Hi=-1,A=0,B=0;
        for(int K=0;K<N;++K)
        {
            int Region,Boundary;
            double T,Lat,Lon,East,North,Up,Direct,Fraction,Legacy;
            std::cin>>T>>Lat>>Lon>>East>>North>>Up>>Direct>>Fraction>>Legacy>>Region>>Boundary;
            assert(std::cin && T>=0 && T<=86400.);
            ++RowsRead;
            const auto Sun=ChartSun(UTC+T,Lat,Lon);
            Solar.Check(East-Sun.East,1.e-8);
            Solar.Check(North-Sun.North,1.e-8);
            Solar.Check(Up-Sun.Up,1.e-8);
            for(int View=0;View<3;++View){
                FChartLens Lens;
                double Centre=View==0?13.:View==1?18.:15.;
                double Bearing=View==0?125.:View==1?115.:114.;
                Lens.Set(Centre,900.,View==0?65.:View==1?382.:95.,View==0?.64:View==1?0.:.32,View==2?-.12:0.,View==1,0.);
                double X,Y,Mu,Horizontal,Vertical,Z,Limb;
                if(!Lens.Plot(Lat,Lon-Bearing,0.,X,Y,Mu) || std::abs(X)>800. || std::abs(Y)>450. || Mu<.01)continue;
                assert(Lens.Surface(X,Y,Horizontal,Vertical,Z,Mu,Limb));
                const auto CentreSun=ChartSun(UTC+T,Centre,Bearing);
                OffAxis.Check(Horizontal*CentreSun.East+Vertical*CentreSun.North+Z*CentreSun.Up-Up,1.e-8);
                ++Angles;
            }
            const float Alpha=FChartLight::Blend(T,Lo,Hi,A,B,[](int Step,int){return Step+1;});
            const double Low=ChartSun(UTC+(A-1)*300.,Lat,Lon).Up;
            const double High=ChartSun(UTC+(B-1)*300.,Lat,Lon).Up;
            const double Interpolated=Mix(Low,High,double(Alpha));
            Light.Check(Interpolated-Up,6.1e-5);
            if(Boundary){
                // Seconds of equivalent timing error at each rise/set crossing.
                const double Speed=ChartSun(UTC+T+.5,Lat,Lon).Up-ChartSun(UTC+T-.5,Lat,Lon).Up;
                DayEdge.Check((Interpolated-Up)/Speed,1.2);
                ++Transitions;
            }
            const FSky Sky(Weather,Pair,Relief,UTC,T,65.f,1.f);
            const float S=std::sin(float(Lat*Radians)),C=std::cos(float(Lat*Radians));
            const float Hour=Sky.SunLon-float(Lon)*float(Radians);
            Atmosphere.Check(Sky.SunSin*S+Sky.SunCos*std::cos(Hour)*C-Up,2.e-6);
            const FInstant Now(Weather,T/3600.);
            Field.Check(Now.World(Lat,Lon)-Direct,1.e-9);
            if(!Region) continue;
            assert(std::abs(Lat)<47.7 && std::abs(Lon)<159.7);
            assert((Now.Density(Lat,Lon)>=Gate)==(Direct>=Gate));
            Severe+=Direct>=Gate;
            Pair.Select(T);
            auto Chart=[&](double Phi,double Lambda)
            {
                const float X=float((Lambda+180.)/360.*Columns-.5);
                const float Y=float((90.-Phi)/180.*Rows-.5);
                for(FDeck* Deck:{&Pair.A,&Pair.B})
                for(int J=0;J<2;++J) for(int I=0;I<2;++I)
                {
                    int Tile=FDeck::TileAt((int(X)+I)/FDeck::Side,(int(Y)+J)/FDeck::Side);
                    if(!Deck->Ready[Tile]) Deck->Bake(FInstant(Weather,Deck->Slot/6.),Tile);
                }
                return double(Pair.Sample(X,Y));
            };
            Map.Check(Chart(Lat,Lon)-Legacy,1.0e-5);
            // Flight instruments report opaque cloud cover over nine points.
            // The planning map plots instantaneous density on a sampled grid.
            double Raw=0.,Grid=0.;
            constexpr double XY[][2]={{0.,0.},{1.,0.},{-1.,0.},{0.,1.},{0.,-1.},{.7,.7},{-.7,.7},{.7,-.7},{-.7,-.7}};
            for(const auto& P:XY)
            {
                const double X=Lon+.25*P[0],Y=Lat+.25*P[1];
                Raw+=Smooth(.12,.8,Now.World(Y,X));
                Grid+=Smooth(.12,.8,Chart(Y,X));
            }
            Cloud.Check(Raw/9.-Fraction,1.e-9);
            (Region==2?Storm:Area).push_back(std::abs(Grid/9.-Fraction));
            ++Count;
        }
    }
    assert(!Area.empty());
    std::sort(Area.begin(),Area.end());
    std::printf("%d frames, %d local observations, %d severe, %d threshold crossings\n",RowsRead,Count,Severe,Transitions);
    std::printf("Max |solar vector| channel error %.4g, cloud-sun %.4g, interpolated up %.4g, threshold %.4g seconds\n",
                Solar.Value,Atmosphere.Value,Light.Value,DayEdge.Value);
    std::printf("Point density error %.4g, flight cover %.4g, original 8-bit chart interpolation %.4g\n",Field.Value,Cloud.Value,Map.Value);
    std::printf("Map-filtered vs instrument cover residual p50 %.5f p95 %.5f max %.5f\n",Area[Area.size()/2],Area[Area.size()*95/100],Area.back());
    if(!Storm.empty()){
        std::sort(Storm.begin(),Storm.end());
        std::printf("Storm stress sites %zu p50 %.5f p95 %.5f max %.5f\n",Storm.size(),Storm[Storm.size()/2],Storm[Storm.size()*95/100],Storm.back());
    }
    std::printf("%d off-axis perspective projections, max solar dot error %.4g\n",Angles,OffAxis.Value);
    assert(Angles>0 && Area[Area.size()*95/100]<.075);
}
`.replace('// CHART_SUN',globe.slice(start,end));
mkdirSync('Saved/QA',{recursive:true});
const tmp=mkdtempSync(resolve('Saved/QA/chart-check-'));
try {
  const exe=join(tmp,'probe');
  execFileSync(process.env.CXX??'clang++',['-O3','-Wall','-Wextra','-Werror','-std=c++20','-ISource/Watchfloor','-x','c++','-','-o',exe],{input:source});
  process.stdout.write(execFileSync(exe,{input:payload.join('\n')+'\n'}));
} finally {rmSync(tmp,{recursive:true,force:true});}
