import * as THREE from 'three';
import {land,rect,finishGround,random} from './target-ground.js';
import {draft} from './target-works.js';
import {lightsOf,lightMesh,bulk,fast} from './scenes-hainan.js';
import {townLife} from './town-life.js';
import {woodland} from './airfield-foliage.js';
import {fieldLeaves} from './scenes-blue.js';
import {paintMaterial} from './target-core.js';
import {streetGlow} from './street-light.js';
import {weatheredWorks} from './surface-finish.js';
import {palmsOf} from './suburb-detail.js';
import {sunElevation} from './geo.js';
import {streetPlan,cityFloor,bounds} from './quezon-plan.js';
import {roads,waterways,circle,metroRoutes} from './quezon-streets.js';
import {gardens} from './quezon-campus.js';
import {skyline} from './quezon-skyline.js';
import {apartments} from './quezon-housing.js';

// Three uplights set into the roof of the memorial graze the flutes.
// The radius is in local metres, before the tangent frame is shifted.
function monumentFinish() {
  const base=weatheredWorks(),m=base.clone();
  m.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      if (wfPaneNight>.001 && wfSitePos.y>8.2 && dot(wfSitePos.xz,wfSitePos.xz)<246.) {
        float foot=smoothstep(8.2,10.,wfSitePos.y);
        vec2 dir=normalize(wfSitePos.xz + vec2(.0001));
        float side=.34+.66*max(dot(wfSiteNormal.xz,dir),0.);
        float light=side*foot*(1.-.73*smoothstep(8.,65.,wfSitePos.y));
        totalEmissiveRadiance+=wfPaneNight*light*vec3(.53,.39,.213)*diffuseColor.rgb;
      }
    `);
  };
  m.customProgramCacheKey=()=>'wf-monument';
  return m;
}

export function buildMetro(place,world) {
  const group=new THREE.Group(),night={value:0};
  group.name=place.key;
  const elevation=3.02;
  const d=draft(),batch=bulk(1<<17),plan=streetPlan();
  const floor=cityFloor(plan,night);
  const ctx={group,d,b:fast(d,batch),elevation,night,plan,lights:lightsOf(),
    rnd:random(place.key),trees:[],palms:[],walks:[]};
  land(group,rect(...bounds),{h:elevation,kind:'scrub',color:0x4b6834,mainland:true,edge:'none',
    chartPoints:rect(-50000,-50000,50000,50000),finish:floor.finish});
  finishGround(group,place.extent_m);
  const ground=group.userData.ground;
  ground.cutSides=[true,true,true,true];
  ground.coastReach=128;
  ground.continuousCity=true;
  const campus=gardens(ctx);
  const banks=waterways(ctx);
  circle(ctx);
  roads(ctx);
  banks();
  const centre=skyline(ctx);
  campus();
  const buildings=apartments(ctx);
  const finish=monumentFinish();
  d.build(group,elevation,finish);
  const city=batch.mesh('park and avenues');
  city.material=finish;
  city.userData.blockMetres = 250;
  city.position.y=elevation;
  group.add(city);
  const leaves=fieldLeaves(paintMaterial({side:THREE.DoubleSide,roughness:.9}));
  woodland(group,[ctx.trees],leaves,true,true,3730);
  palmsOf(group,ctx.palms,leaves);
  const routes=metroRoutes(elevation);
  routes.walks.push(...ctx.walks);
  const activity=townLife(group,routes);
  const spill=streetGlow(group,ctx.lights,night,elevation,{scale:1.42,extra:[
    [0,0,124,116,0,.63,.31], [2,-23,72,82,.12,.36,.93]
  ]});
  const lighting=lightMesh(ctx.lights,night);
  lighting.position.y=elevation;
  group.add(lighting);
  const epoch=world?.epoch && Date.parse(world.epoch);
  function animate(t,observed) {
    group.userData.animate(t,observed);
    activity.update(t,observed);
    const angle=epoch?sunElevation(place.lat,place.lon,epoch+1000*t):45;
    night.value=1-THREE.MathUtils.smoothstep(angle,-6,3);
    spill.prepare();
  }
  animate(0);
  return {group,extent:place.extent_m,evidence:[],hulls:[],animate,dispose() {
    activity.dispose();
    spill.dispose();
    buildings.dispose();
    centre.dispose();
    finish.dispose();
    floor.dispose();
    group.traverse(o=>{
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material?.isShaderMaterial) o.material.dispose();
    });
  }};
}
