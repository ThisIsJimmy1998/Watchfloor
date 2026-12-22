// Inspect the raw native image before the sensor film and weather.
// An opaque rotor or a screen-door pattern cannot pass the coverage test.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

assert(process.env.WATCHFLOOR_URL,'Set WATCHFLOOR_URL to an isolated QA launcher');
const url=new URL('/__rotor?unreal=1',process.env.WATCHFLOOR_URL);
assert(url.protocol==='http:' && ['127.0.0.1','localhost'].includes(url.hostname));
const {outputFiles}=await build({
  write:false,bundle:true,target:'es2020',format:'iife',platform:'browser',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import * as T from 'three';
    import {unrealCamera} from './frontend/src/unreal-camera.js';
    import {sortiePropeller} from './frontend/src/sortie-rig.js';
    const eye=new T.PerspectiveCamera(2*Math.atan(1.5/10)*180/Math.PI,1,.5,100);
    eye.position.set(10,0,0);
    eye.lookAt(0,0,0);
    const scene=new T.Scene(), group=new T.Group();
    const feed=unrealCamera(scene,eye,new T.DirectionalLight(),new T.HemisphereLight());
    const prop=sortiePropeller();
    const slab=new T.BoxGeometry(.2,5,5), n=slab.attributes.position.count;
    slab.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(.6),3));
    slab.setAttribute('tone',new T.Float32BufferAttribute(new Float32Array(n*2).fill(.6),2));
    const wall=new T.Mesh(slab,new T.MeshStandardMaterial());
    group.add(prop,wall);
    scene.add(group);
    const shown=[{entry:{key:'air/prop',pir:{key:'FIGHTERS'},scn:{group}}}];
    window.probe=async(mode,t,x)=>{
      wall.position.x=x;
      wall.visible=x!==0;
      prop.rotation.x=41*t;
      group.updateMatrixWorld(true);
      const still={};
      feed.update({mode,orbital:mode==='SAR'},t,shown,'probe',160,160,still);
      const sample=await still.ready;
      if(!sample?.distances||sample.partial||!sample.models.has(prop.id)) throw Error('missing native blades');
      const {width,height,bytes,distances}=sample;
      let partial=0,solid=0,blade=0,sum=0,light=0;
      const alpha=new Uint8Array(width*height);
      for(let i=0;i<alpha.length;i++) {
        const a=alpha[i]=bytes[4*i+3];
        if(a===255) solid++;
        if(a>1 && a<255) partial++;
        if(Math.abs(distances[i]-10)<.1) {
          blade++;
          sum+=a;
          light+=bytes[4*i];
        }
      }
      const changed=window.prior?alpha.reduce((n,a,i)=>n+(a!==window.prior[i]),0):0;
      window.prior??=alpha;
      return {pixels:alpha.length,partial,solid,blade,coverage:sum/blade,light:light/blade,changed};
    };
  `}
});
const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME});
try {
  const page=await browser.newPage();
  await page.route(url.href,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  async function measure(mode,t=1,x=0) {
    const s=await page.evaluate(args=>window.probe(...args),[mode,t,x]);
    console.log(mode,t,x,JSON.stringify(s));
    if(!x) {
      assert.equal(s.solid,0);
      assert.equal(s.partial,s.blade);
      assert(s.blade>.4*s.pixels && s.blade<.5*s.pixels && s.coverage>40 && s.coverage<125);
    } else assert.equal(s.solid,s.pixels);
    return s;
  }
  const initial=await measure('EO');
  assert((await measure('EO',1.018)).changed>.75*initial.blade);
  assert.equal((await measure('EO',1,1)).blade,0,'rotor bled through a nearer wall');
  assert.equal((await measure('EO',1,-1)).blade,initial.blade,'distant wall hid the blade');
  for(const mode of ['IR','SAR']) {
    const s=await measure(mode);
    assert(s.light>initial.light && s.changed===0);
  }
  assert.deepEqual(await measure('EO'),initial,'rewound blade coverage or illumination changed');
} finally {await browser.close()}
