// Exercise the live depth handoff independently of the game's weather
// and film grain. Move a local surface through the same held Unreal ship.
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
    const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false});
    renderer.setSize(width,height);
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
      const still={};
      const update=()=>feed.update(view,900,shown,'pier',width,height,still);
      update();
      still.sample=await still.ready;
      if (!still.sample?.distances) throw Error('Missing native depth');
      update();
      const gl=renderer.getContext(), data=new Uint8Array(4*width*height);
      const read=y=>{
        surface.position.y=y;
        feed.render(()=>renderer.render(scene,eye));
        if (feed.current()!==still.sample.seq) throw Error('Native image was never displayed');
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
        let hull=0;
        for (let i=0;i<data.length;i+=4) {
          if (data[i+1]===255 && data[i]===0 && data[i+2]===0) throw Error('Block proxy leaked');
          if (data[i]!==255 || data[i+1]!==0 || data[i+2]!==255) hull++;
        }
        return hull;
      };
      return [read(-8),read(18),read(70),read(-8)];
    };
  `},
});
const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:process.env.WATCHFLOOR_GPU?['--enable-gpu','--use-angle=metal']:['--enable-unsafe-swiftshader']});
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
