import {Matrix4, Quaternion, Vector3} from 'three';
import {siteDetail} from './site-detail.js';
import facade from './andersen-apron-mesh.js';
import hardware from './andersen-apron-door.js';

// Read the original rows once, immediately after maintenanceHalls.build()
// and before any camera packs the visible subset into the instance buffer.
// Both rows are in the runway frame, including each leaf's track offset.
function placements(row) {
  const matrix=new Matrix4(), p=new Vector3(), q=new Quaternion(), s=new Vector3();
  return Array.from({length:row.count}, (_,i)=>{
    row.getMatrixAt(i,matrix);
    matrix.decompose(p,q,s);
    return [p.x,p.y,p.z,2*Math.atan2(q.y,q.w),s.x,s.y,s.z];
  });
}

export function andersenApron(g,F) {
  const halls=g.getObjectByName('maintenance halls');
  const leaves=g.getObjectByName('sliding doors');
  siteDetail(g,'Andersen facade',facade,placements(halls),F);
  siteDetail(g,'Andersen door hardware',hardware,placements(leaves),F);
}
