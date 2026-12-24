// Only Unreal rasterises the scene. The browser supplies indexed geometry,
// camera transforms and lighting, then presents the returned pixels as a bitmap.
import {Color, Frustum, Matrix4, Vector3} from 'three';

const MAX_MESH = 24 * 1024 * 1024, MAX_OBJECTS = 420, MAX_VERTICES = 1900000;
const packed = new WeakMap();
let sequence = 1 + Math.floor(Math.random() * 0x7ffffffe);
const byte = value => Math.round(255 * Math.min(1, Math.max(0, value)));
const normal = value => Math.round(127 * Math.min(1, Math.max(-1, value)));

function requireService() {
  if (typeof location !== 'undefined' &&
      (!['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) ||
       !['http:', 'https:'].includes(location.protocol))) {
    throw Error('Open Watchfloor with the local Unreal launcher.');
  }
}

// All player windows, including older WebKit builds, need both cancellation
// on close and a frame deadline. Release the handlers after every reply.
export async function withFrameDeadline(owner, ms, submit) {
  owner.throwIfAborted();
  const job = new AbortController();
  const stop = () => job.abort(owner.reason);
  owner.addEventListener('abort', stop, {once:true});
  const timer = setTimeout(() => job.abort(new DOMException('Unreal frame timed out', 'TimeoutError')), ms);
  try {
    const value = await submit(job.signal);
    job.signal.throwIfAborted();
    return value;
  } finally {
    clearTimeout(timer);
    owner.removeEventListener('abort', stop);
  }
}

export async function uploadMesh(bytes, signal) {
  requireService();
  if (!bytes || bytes.byteLength > MAX_MESH) throw Error('Mesh exceeds the Unreal upload budget');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const id = Array.from(digest, v => v.toString(16).padStart(2,'0')).join('');
  const body = bytes.byteLength > 262144 ? new Blob([bytes], {type:'application/octet-stream'}) : bytes;
  const r = await fetch('/api/unreal/mesh/'+id, {method:'POST', body, signal, redirect:'error'});
  if (!r.ok) throw Error('Unreal mesh upload failed (' + r.status + ')');
  return id;
}

export async function requestFrame(packet, signal) {
  requireService();
  const {width, height} = packet;
  if (![width,height].every(v => Number.isInteger(v) && v >= 16 && v <= 1920) ||
      width * height > 2100000) throw RangeError('Unsupported Unreal frame size');
  const seq = sequence = sequence % 0x7fffffff + 1;
  const response = await fetch('/api/unreal/frame', {method:'POST', signal, redirect:'error',
    headers:{'Content-Type':'application/json'}, body: JSON.stringify({...packet, seq, depth:true, presentation:2})});
  if (!response.ok) throw Error('Unreal did not return a frame ('+ response.status +')');
  const raw = await response.arrayBuffer();
  const pixels = width * height;
  // Reject old colour-only and partial responses. In particular, a missing
  // model must never turn into a plausible-looking but incomplete exposure.
  if (raw.byteLength !== 4 + pixels*8 || new DataView(raw).getUint32(0,true) !== seq)
    throw Error('Incomplete or mismatched Unreal frame');
  const bytes = new Uint8Array(raw,4,pixels*4);
  const distances = new Float32Array(raw,4+pixels*4,pixels);
  return {seq,width,height,bytes,distances};
}

// Decode the bitmap exactly once. Alpha is for the 2D window background only.
export function paintFrame(canvas, frame, background = null) {
  const {width,height,bytes} = frame;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer,bytes.byteOffset,width*height*4),width,height),0,0);
  if (background != null) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = typeof background === 'string' ? background : new Color(background).getStyle();
    ctx.fillRect(0,0,width,height);
    ctx.restore();
  }
  return canvas;
}

// WFR1 is the same interchange format as Art/export.py. Vertex attributes
// may be interleaved or normalized. Transforms stay separate across poses.
export function packGeometry(geometry, material, start, count, instanceColor) {
  const {position:p, color:c, tone} = geometry.attributes;
  if (!geometry.attributes.normal) geometry.computeVertexNormals();
  const n = geometry.attributes.normal;
  const base = new Color().copy(material.color || new Color(0xffffff));
  if (instanceColor) base.multiply(instanceColor);
  const full = !geometry.index && !start && count === p.count;
  const size = 12+24*p.count+(full ? 0 : count*4);
  if (size > MAX_MESH || count%3 || count < 3) throw Error('Invalid Unreal mesh section');
  const bytes = new ArrayBuffer(size), view = new DataView(bytes);
  view.setUint32(0,0x57465231);
  view.setUint32(4,p.count,true);
  view.setUint32(8,full ? 0 : count,true);
  const rough = byte(material.roughness ?? .76), metal = byte(material.metalness ?? .03);
  const vertexColors = c && material.vertexColors !== false;
  for (let i=0,j=12; i<p.count; ++i,j+=24) {
    view.setFloat32(j,p.getX(i),true); view.setFloat32(j+4,p.getY(i),true); view.setFloat32(j+8,p.getZ(i),true);
    view.setInt8(j+12,normal(n.getX(i))); view.setInt8(j+13,normal(n.getY(i))); view.setInt8(j+14,normal(n.getZ(i)));
    view.setUint8(j+15,byte(tone?.getX(i) ?? .47));
    view.setUint8(j+16,byte(base.r*(vertexColors ? c.getX(i) : 1)));
    view.setUint8(j+17,byte(base.g*(vertexColors ? c.getY(i) : 1)));
    view.setUint8(j+18,byte(base.b*(vertexColors ? c.getZ(i) : 1)));
    view.setUint8(j+19,byte(tone?.getY(i) ?? .5));
    view.setUint8(j+20,rough); view.setUint8(j+21,metal);
  }
  if (!full) for (let k=0,j=12+24*p.count; k<count; ++k,j+=4) {
    view.setUint32(j,geometry.index ? geometry.index.getX(start+k) : start+k,true);
  }
  return bytes;
}

function meshId(g,m,start,count,color,signal) {
  const key = [m.id,m.version,m.color?.getHex(),m.roughness,m.metalness,color?.getHex(),start,count,
    g.index?.version,...Object.values(g.attributes).map(a=>a.version ?? a.data?.version)].join('/');
  let cache = packed.get(g);
  if (!cache) packed.set(g,cache=new Map());
  if (cache.has(key)) return cache.get(key);
  const bytes = packGeometry(g,m,start,count,color);
  if (cache.size >= 32) cache.delete(cache.keys().next().value);
  const task = uploadMesh(bytes,signal).catch(error => {cache.delete(key); throw error;});
  cache.set(key,task);
  return task;
}

export async function collectObjects(scene,camera,options = {},signal) {
  const {filter, maxObjects=MAX_OBJECTS,maxVertices=MAX_VERTICES} = options;
  const entries = [];
  let vertices = 0;
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const clip = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const local = new Matrix4(), pose = new Matrix4();
  scene.traverseVisible(obj => {
    if (!obj.isMesh || !camera.layers.test(obj.layers) || (filter && !filter(obj))) return;
    const g = obj.geometry, p = g?.attributes?.position;
    if (!p || p.count<3 || (obj.frustumCulled && !clip.intersectsObject(obj))) return;
    const total = g.index?.count ?? p.count;
    const groups = Array.isArray(obj.material) ? g.groups : [{start:0,count:total}];
    for (const group of groups) {
      const m = Array.isArray(obj.material) ? obj.material[group.materialIndex] : obj.material;
      if (!m || !m.visible || m.opacity === 0 || m.isShadowMaterial) continue;
      const start = Math.max(g.drawRange.start,group.start);
      const count = Math.min(g.drawRange.start+g.drawRange.count,group.start+group.count,total)-start;
      if (count<3) continue;
      for (let i=0; i<(obj.isInstancedMesh ? obj.count : 1); ++i) {
        if (entries.length >= maxObjects || vertices+p.count > maxVertices) {
          if (options.allowBudgetCut) return;
          throw Error('Scene exceeds the native geometry budget');
        }
        let color;
        pose.copy(obj.matrixWorld);
        if (obj.isInstancedMesh) {
          obj.getMatrixAt(i,local); pose.multiply(local);
          if (obj.instanceColor) obj.getColorAt(i,color=new Color());
        }
        if (Math.abs(pose.determinant()) < 1e-20) continue;
        vertices += p.count;
        entries.push({g,material:m,start,count,color,m:pose.toArray()});
      }
    }
  });
  // Keep the transforms captured above together, even if the next input
  // arrives while immutable geometry for this pose is in flight.
  const objects = new Array(entries.length);
  let next = 0;
  async function worker() {
    while (next < entries.length) {
      signal?.throwIfAborted();
      const k = next++, {g,material,start,count,color,m} = entries[k];
      objects[k] = {id:await meshId(g,material,start,count,color,signal),m};
    }
  }
  await Promise.all(Array.from({length:Math.min(6,entries.length)},worker));
  return objects;
}

function dimensions(w,h,ratio) {
  const scale = Math.min(ratio,1920/Math.max(w,h),Math.sqrt(2100000/(w*h)));
  return [Math.max(16, Math.floor(w*scale)),Math.max(16, Math.floor(h*scale))];
}

export function createNativeView({label='3D view',background=null}={}) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label',label);
  canvas.dataset.renderer = 'unreal';
  let w=1,h=1,ratio=1,disposed=false,busy=false,pending=null,revision=0,displayed=0,version=0;
  let controller = new AbortController(), lastFailure = null;
  const waiters = new Set();
  function settle(id,error) {
    for (const job of waiters) if (id>=job.id) {
      waiters.delete(job);
      if (error) job.reject(error); else job.resolve(canvas);
    }
  }
  function size() {
    const [width,height] = dimensions(w,h,ratio);
    if (width===canvas.width && height===canvas.height) return;
    ++version;
    canvas.width = width;
    canvas.height = height;
    displayed = 0;
    delete canvas.dataset.frame;
  }
  async function run() {
    if (busy || disposed || !pending) return;
    busy = true;
    const {scene,camera,options,id} = pending;
    pending = null;
    const generation = version;
    try {
      camera.updateMatrixWorld(true);
      const packet = {width:canvas.width,height:canvas.height,mode:'EO',
        camera:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray(),
        sun:new Vector3().fromArray(options.sun ?? [.65,.72,.24]).normalize().toArray(),
        tint:options.tint ?? [1,.97,.94],power:options.power ?? 3,ambient:options.ambient ?? .5,
        globe:options.globe};
      const frame = await withFrameDeadline(controller.signal,12000,async signal => {
        packet.objects = await collectObjects(scene,camera,options,signal);
        if (!packet.objects.length) throw Error('No visible geometry for '+label);
        return requestFrame(packet,signal);
      });
      if (disposed || generation !== version) { settle(id,Error('View resized')); return; }
      paintFrame(canvas,frame,background);
      lastFailure = null;
      displayed = id;
      canvas.dataset.frame = String(frame.seq);
      delete canvas.dataset.error;
      options.onPresented?.(frame.seq);
      settle(id);
    } catch (error) {
      if (!disposed && generation===version) {
        lastFailure = error;
        displayed = 0;
        delete canvas.dataset.frame;
        canvas.dataset.error = error.message;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.save(); ctx.fillStyle = '#ccdae4'; ctx.textAlign = 'center';
        ctx.font = Math.round(14*ratio)+'px system-ui';
        ctx.fillText('Unreal unavailable · '+label,canvas.width/2,canvas.height/2,canvas.width*.94);
        ctx.restore();
        options.onError?.(error);
      }
      settle(id,error);
    } finally {
      busy = false;
      if (pending && !disposed) void run();
    }
  }
  return {
    domElement:canvas,
    setPixelRatio(r){ratio=r; size();},getPixelRatio:()=>ratio,
    setSize(width,height,updateStyle=true){
      w=Math.max(1,width); h=Math.max(1,height);
      if (updateStyle) {canvas.style.width=w+'px'; canvas.style.height=h+'px';}
      size();
    },
    getSize:target=>target.set(w,h),
    render(scene,camera,options={}){
      if (disposed) return;
      pending = {scene,camera,options,id:++revision};
      void run();
    },
    flush(){
      if (disposed || !revision) return Promise.reject(Error('No Unreal frame requested'));
      if (displayed === revision) return Promise.resolve(canvas);
      if (!busy && !pending) return Promise.reject(lastFailure ?? Error('No matching Unreal frame'));
      return new Promise((resolve,reject)=>waiters.add({id:revision,resolve,reject}));
    },
    dispose(){
      disposed=true;
      controller.abort();
      pending=null;
      settle(Infinity,Error('Unreal view closed'));
    }
  };
}
