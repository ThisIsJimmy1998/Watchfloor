// Compare depth returned by Unreal for a water-plane occluder with and
// without the same ship behind it. Every pose is a new, exact capture.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {fileURLToPath} from 'node:url';

const address=new URL('/__depth_probe?unreal=1',process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost','127.0.0.1'].includes(address.hostname) && address.protocol==='http:');
const {outputFiles}=await build({
  write:false,bundle:true,format:'iife',platform:'browser',target:'es2020',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import * as T from 'three';
    import {unrealCamera} from './frontend/src/unreal-camera.js';
    const width=400,height=300;
    import {paintFrame} from './frontend/src/native-view.js';
    const canvas=document.createElement('canvas');
    const scene=new T.Scene(), group=new T.Group();
    const eye=new T.PerspectiveCamera(30,4/3,1,2000);
    const sun=new T.DirectionalLight(0xffffff,3);
    sun.position.set(5,8,4);
    const sky=new T.HemisphereLight();
    const feed=unrealCamera(scene,eye,sun,sky);
    const proxy=new T.Mesh(new T.BoxGeometry(240,10,46),new T.MeshBasicMaterial({color:0x00ff00}));
    proxy.userData.unrealAsset='amphib';
    group.add(proxy);
    const surface=new T.Mesh(new T.PlaneGeometry(2000,2000),new T.MeshBasicMaterial({color:0xff00ff}));
    surface.rotation.x=-Math.PI/2;
    scene.add(group,surface);
    window.measure=async (range,angle)=>{
      const elev=angle*Math.PI/180;
      eye.position.set(0,Math.sin(elev)*range,Math.cos(elev)*range);
      eye.up.set(0,0,-1);
      eye.lookAt(0,0,0);
      eye.fov=2*Math.atan(120/range)*180/Math.PI;
      eye.near=.55*range;
      eye.far=1.6*range;
      eye.updateProjectionMatrix();
      const view={mode:'EO',orbital:angle===90};
      const shown=[{entry:{key:'pier',pir:{key:'AMPHIB'},scn:{group}}}];
      async function capture(y,ship) {
        surface.position.y=y;
        const still={}, environment={extras:new Set([surface]),fields:{seaLevel:-100}};
        const update=()=>feed.update(view,900,ship ? shown : [],'pier',width,height,still,false,environment);
        update();
        still.sample=await still.ready;
        if (still.error) throw still.error;
        const sample=update();
        if (!sample?.distances || sample.calls!==(ship?2:1)) throw Error('Missing native geometry or depth');
        if (ship && !sample.models.has(proxy.id)) throw Error('Ship model missing');
        paintFrame(canvas,sample);
        if (!feed.present(sample) || feed.current()!==sample.seq) throw Error('Native image was never displayed');
        return sample.distances;
      }
      async function read(y) {
        const plane=await capture(y,false), ship=await capture(y,true);
        return ship.reduce((count,d,i)=>count+Number(d>0 && d<plane[i]-.1),0);
      }
      return [await read(-8),await read(18),await read(70),await read(-8)];
    };
  `},
});
const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:['--disable-webgl']});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(address.href,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.goto(address.href);
  await page.addScriptTag({content:outputFiles[0].text});
  for (const view of [[900,38],[72000,90],[126000,45]]) {
    const [behind,through,front,again]=await page.evaluate(v=>window.measure(...v),view);
    console.log('Visible vessel pixels',view,{behind,through,front,again});
    assert(behind>1000 && through>0 && through<behind);
    assert.equal(front,0);
    assert.equal(again,behind);
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
