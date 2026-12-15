import {galleryAircraft} from './gallery-aircraft.js';
import * as THREE from 'three';

// Original decorative miniatures. The colours and broad shapes are art direction,
// not scale models, and have no effect on flights or photo scoring.
const slate=0x424854, ice=0xd8d7d3;
const styles={
  graphite:{paint:slate,edge:0x313944,crest:0x272e38,sweep:.59,depth:.79},
  pearl:{paint:ice,edge:0xb2afa9,crest:0x919595,sweep:.54,depth:.67}
};

export function paletteFor(asset){
  // Older saves can have a display type in place of the compact roster ID.
  // Keep the same finish for the hangar, camera picker and map.
  for(const label of [asset.roster?.id,asset.roster?.type,asset.id,asset.name]){
    const tag=String(label??'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(tag.startsWith('MQ9'))return 'cloud';
    if(tag.startsWith('MQ4'))return 'mist';
    if(tag.startsWith('RQ4'))return 'dusk';
  }
  return 'cloud';
}

function curves(style,u){
  const {sweep,depth}=styles[style];
  const tip=style==='pearl' ? .21:.32;
  const shape=1-Math.min(1,u/(style==='pearl' ? .37:.49));
  const back=depth*shape+.31*(1-u)+tip;
  const front=.46+sweep*(.48-u*2.2)-.028*Math.pow(u,12);
  return {front,back:front-back,thick:.043+.105*shape+.041*(1-u),rise:.115*u*u};
}

// Smooth skins are drawn as two joined surfaces, with a second set of thin
// curves for painted seams. The preview and detailed view share the same mesh.
export function blueMiniature(style='cloud',assetId='studio'){
  if(style==='cloud'||style==='mist'||style==='dusk')return galleryAircraft(style,assetId);
  if(!Object.hasOwn(styles,style))return galleryAircraft('cloud',assetId);
  const paint=styles[style];
  const group=new THREE.Group();
  group.name='blue-miniature';
  const shell=new THREE.MeshStandardMaterial({color:paint.paint,metalness:.27,roughness:.51,side:THREE.DoubleSide});
  const inlay=new THREE.MeshStandardMaterial({color:paint.edge,metalness:.43,roughness:.55});
  const shade=new THREE.MeshStandardMaterial({color:paint.crest,metalness:.27,roughness:.63});
  const vertices=[],faces=[],lines=[];
  const point=(s,v,up=1)=>{
    const u=Math.abs(s),a=curves(style,u);
    const bell=Math.pow(Math.max(0,Math.sin(v*Math.PI)),.72);
    const dome=Math.exp(-Math.pow(s*9,2))*(1-.52*v);
    return [s*(2.1-.055*v),a.rise+up*a.thick*bell+.085*dome*bell,a.front+(a.back-a.front)*v];
  };
  for(const up of [1,-1]){
    const start=vertices.length/3;
    for(let j=0;j<=20;j++)for(let i=0;i<=80;i++){
      vertices.push(...point(i/40-1,j/20,up));
      if(i&&j){
        const k=start+j*81+i;
        if(up>0)faces.push(k-82,k-81,k,k-82,k,k-1);
        else faces.push(k-82,k,k-81,k-82,k-1,k);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  const skin=new THREE.Mesh(geometry,shell);
  skin.name='sculpted-wing';
  group.add(skin);
  function stroke(u,v,x,y){
    const n=24;
    const at=i=>{const p=point(u+(x-u)*i/n,v+(y-v)*i/n);p[1]+=.006;return p;};
    for(let i=0;i<n;i++)lines.push(...at(i),...at(i+1));
  }
  function shape(geo,mat,p,scale,rotation=[0,0,0]){
    const obj=new THREE.Mesh(geo,mat);
    obj.position.set(...p);obj.scale.set(...scale);obj.rotation.set(...rotation);group.add(obj);
  }
  const egg=new THREE.SphereGeometry(1,32,18),block=new THREE.BoxGeometry();
  shape(egg,shell,[0,.10,.17],[style==='graphite' ? .30:.19,.149,.514]);
  shape(egg,inlay,[0,.245,.2],[.068,.007,.14]);
  for(const side of [-1,1]){
    for(const u of [.135,.36,.75,.92])stroke(u*side,.07,u*side,.93);
    stroke(.14*side,.78,.99*side,.78);
    stroke(.14*side,.92,.99*side,.92);
    stroke(.39*side,.09,.95*side,.09);
    const edge=point(side*.956,.55);
    shape(block,inlay,edge,[.11,.009,.11],[0,.49*side,.11*side]);
  }
  const paths=new THREE.BufferGeometry();
  paths.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));
  group.add(new THREE.LineSegments(paths,new THREE.LineBasicMaterial({
    color:paint.crest,transparent:true,opacity:.46,depthWrite:false
  })));
  group.traverse(child=>{
    child.userData.assetId=assetId;
    if(child.isMesh)child.castShadow=child.receiveShadow=true;
  });
  return group;
}
