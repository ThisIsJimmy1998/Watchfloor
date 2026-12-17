import * as THREE from 'three';

const tau=2*Math.PI, both=[-1,1];
const vector=p=>new THREE.Vector3(...p);

// Bake the small fittings and repeated structural elements into one indexed
// mesh per finish. Independent corners preserve crisp folds on painted sheet.
export function batch() {
  const vertices = [], colors = [], indices = [];
  const finishes = [], soft = [];
  const tint = new THREE.Color();
  const sharedNormals = new Map();
  function face(color, a,b,c,d) {
    const start=vertices.length/3;
    tint.set(color);
    for (const point of d ? [a,b,c,d] : [a,b,c]) {
      vertices.push(...point);
      colors.push(tint.r,tint.g,tint.b);
    }
    indices.push(start,start+1,start+2);
    if (d) indices.push(start,start+2,start+3);
  }
  // Smooth only explicitly shared corners. Adjacent painted planks keep
  // separate colours, while reflections follow the continuous hull curve.
  function smoothFace(color,...points) {
    const start=vertices.length/3;
    face(color,...points);
    points.forEach((point,i)=>{
      if(!sharedNormals.has(point))sharedNormals.set(point,[]);
      sharedNormals.get(point).push(start+i);
    });
  }
  function bridge(color, a,b) {
    a.forEach((p,i)=>{
      const j=(i+1)%a.length;
      face(color,p,a[j],b[j],b[i]);
    });
  }
  function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const rotate = rx || ry || rz ? new THREE.Euler(rx,ry,rz,'YXZ') : null;
    function corner(i,j,k) {
      const p = new THREE.Vector3(i*w/2,j*h/2,k*d/2);
      if (rotate) p.applyEuler(rotate);
      return [x+p.x,y+p.y,z+p.z];
    }
    const [a,b] = both.map(j=>[corner(-1,j,-1),corner(-1,j,1),corner(1,j,1),corner(1,j,-1)]);
    bridge(color,a,b);
    face(color,...a.reverse());
    face(color,...b);
  }
  function rod(color, a,b,r,top=r,n=8) {
    const axis=vector(b).sub(vector(a)).normalize();
    const u=vector(Math.abs(axis.y)>.9 ? [1,0,0] : [0,1,0]).cross(axis).normalize();
    const v=axis.clone().cross(u), base=[], end=[];
    for(let i=0;i<n;i++){
      const angle=i*tau/n;
      const ray=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
      base.push(vector(a).addScaledVector(ray,r).toArray());
      end.push(vector(b).addScaledVector(ray,top).toArray());
    }
    bridge(color,base,end);
    for(let i=2;i<n;i++){
      face(color,base[0],base[i],base[i-1]);
      face(color,end[0],end[i-1],end[i]);
    }
  }
  function mesh(name,material) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(finishes.length){
      const kinds=new Uint8Array(vertices.length/3);
      for(const [first,kind,count] of finishes)kinds.fill(kind,first,first+count);
      geo.setAttribute('shoreKind',new THREE.BufferAttribute(kinds,1));
      const edges=new Float32Array(vertices.length/3*2);
      for(const [first,values] of soft)edges.set(values,first*2);
      geo.setAttribute('shoreEdge',new THREE.BufferAttribute(edges,2));
    }
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const normal=geo.attributes.normal, mean=new THREE.Vector3(), sample=new THREE.Vector3();
    for(const corners of sharedNormals.values()){
      mean.set(0,0,0);
      for(const i of corners)mean.add(sample.fromBufferAttribute(normal,i));
      mean.normalize();
      for(const i of corners)normal.setXYZ(i,mean.x,mean.y,mean.z);
    }
    const result=new THREE.Mesh(geo,material);
    result.name=name;
    result.castShadow=result.receiveShadow=!material.isMeshBasicMaterial;
    return result;
  }
  function strip(color,x,y,z,w,d,kind=0) {
    if(kind)finishes.push([vertices.length/3,kind,4]);
    face(color,[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]);
  }
  // Everything `build` adds takes one surface finish.
  function finished(kind,build) {
    const first=vertices.length/3;
    build();
    finishes.push([first,kind,vertices.length/3-first]);
  }
  // A flat triangle or quad in one finish, turned to face up. Each corner
  // may carry [distance across a track, 1 on a soft edge and 0 inside].
  function patch(color,kind,points,edges) {
    const [a,b,c]=points;
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(up<0){
      points=[...points].reverse();
      edges=edges && [...edges].reverse();
    }
    const first=vertices.length/3;
    finishes.push([first,kind,points.length]);
    if(edges)soft.push([first,edges.flat()]);
    face(color,...points);
  }
  // Rolling ground: corners shared by reference shade as one surface.
  function sward(color,kind,...points) {
    finishes.push([vertices.length/3,kind,points.length]);
    smoothFace(color,...points);
  }
  return {face,smoothFace,bridge,box,rod,mesh,strip,finished,patch,sward};
}
