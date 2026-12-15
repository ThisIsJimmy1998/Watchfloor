// Original rail and fitting anchors: longitudinal position, half width,
// deck rise and overhang. The cabin and working deck sit on the flat run.
const anchors=[
  [-3.986,.683,0,-.18],[-3.91,.776,0,-.117],[-3.56,.864,0,-.06],
  [-2.79,.907,0,0],[-1.8,.92,0,0],[1.36,.92,0,0],[1.94,.89,0,.03],
  [2.42,.827,.048,.105],[2.92,.697,.144,.212],[3.38,.488,.259,.32],
  [3.76,.219,.36,.405],[3.987,.012,.426,.465]
];

// Shape-preserving cubic interpolation. Fair the waterline independently
// so that the tight turn into the transom cannot double back on itself.
function fairSections() {
  const rows=anchors.map(([x,w,rise,rake])=>[x,w,rise,x-rake]);
  const slopes=rows.map((row,i)=>row.map((v,k)=>{
    const a=rows[i-1], b=rows[i+1];
    if(!a)return (b[k]-v)/(b[0]-row[0]);
    if(!b)return (v-a[k])/(row[0]-a[0]);
    const h=row[0]-a[0], j=b[0]-row[0];
    const before=(v-a[k])/h, after=(b[k]-v)/j;
    if(before*after<=0)return 0;
    return 3*(h+j)/((h+2*j)/before+(2*h+j)/after);
  }));
  const sections=[anchors[0]], stations=[anchors[0]];
  const steps=[4,6,3,2,1,3,4,4,4,4,3];
  for(let i=0;i<steps.length;i++){
    const a=rows[i], b=rows[i+1], h=b[0]-a[0];
    for(let j=1;j<steps[i];j++){
      const t=j/steps[i], u=1-t;
      const [x,w,rise,water]=a.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)
        +h*t*u*(u*slopes[i][k]-t*slopes[i+1][k]));
      const section=[x,w,rise,x-water];
      sections.push(section);
      // Only add a rail anchor where a straight line would cut the curve.
      if(j*2===steps[i] && (i===1 || i===8 || i===9))stations.push(section);
    }
    sections.push(anchors[i+1]);
    stations.push(anchors[i+1]);
  }
  return {sections,stations};
}

export function buildShell({paint,floor=.58,deep,blue,black}) {
  const {face}=paint;
  const {sections,stations}=fairSections();
  const breadth=.95;
  function edge([x,w,rise,rake],s,t,pad=0) {
    const flare=t<0 ? .892+.73*t : .892+.156*t-.048*t*t;
    const along=t<0 ? (x-rake)*(1+.04*t) : x-rake*(1-t);
    return [along,floor*t+rise*Math.max(0,t),s*(breadth*w*flare+pad)];
  }
  const bands=[
    [-.61,-.05,0x513332],[-.05,0,0x643d38],[0,.095,0x643d38],
    [.095,.165,black],[.165,.44,0x192e40],[.44,.735,0x1b3143],
    [.735,.955,blue],[.955,1,deep]
  ];
  for(const [lo,hi,color] of bands){
    for(const end of [sections[0],sections.at(-1)])
      face(color,edge(end,-1,lo),edge(end,1,lo),edge(end,1,hi),edge(end,-1,hi));
  }
  // Broad, matte steel plates. The marine finish supplies the small seams,
  // wear and salt; these subtle changes in value follow the walkways.
  const deck=[0x454c50,0x41484c,0x40474b,0x444b4f];
  const joins=[], previous=[];
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1], b=sections[i];
    let row=0;
    for(const [lo,hi,color] of bands){
      for(const s of [-1,1]){
        const first=face(color,edge(a,s,lo),edge(b,s,lo),edge(b,s,hi),edge(a,s,hi));
        if(i>1)joins.push([previous[row],first]);
        previous[row++]=first;
      }
    }
    face(black,edge(a,-1,-.61),edge(b,-1,-.61),edge(b,1,-.61),edge(a,1,-.61));
    for(let j=0;j<deck.length;j++){
      const s=j*.5-1;
      face(deck[j],edge(a,s,1),edge(b,s,1),edge(b,s+.5,1),edge(a,s+.5,1));
    }
  }
  // At the foredeck the open railing gives way to a solid bulwark.
  // Carry the same curves around the stem and cap the thin exposed edge.
  const start=1.94;
  const openRail=stations.filter(st=>st[0]<=start);
  const bow=sections.filter(st=>st[0]>=start);
  const cap=(st,s)=>{
    const [x,y,z]=edge(st,s,1);
    return [x,y+.174+.062*Math.min(1,(x-start)*1.8),z*.988];
  };
  for(const s of [-1,1]){
    let previousPanel;
    for(let i=1;i<bow.length;i++){
      const a=bow[i-1], b=bow[i], u=cap(a,s), v=cap(b,s);
      const first=face(blue,edge(a,s,1),edge(b,s,1),v,u);
      if(i>1)joins.push([previousPanel,first]);
      previousPanel=first;
      face(0x455563,u,v,[v[0],v[1],v[2]*.952],[u[0],u[1],u[2]*.952]);
      if(i%3===1)paint.rod(deep,edge(a,s,1,-.028),[u[0],u[1]-.008,u[2]*.959],.018,4);
    }
  }
  const tip=bow.at(-1);
  face(blue,edge(tip,-1,1),edge(tip,1,1),cap(tip,1),cap(tip,-1));

  // Blend only adjoining side panels within each band. The end caps,
  // deck edge and all fittings retain their original hard normals.
  function smooth(geometry) {
    const n=geometry.attributes.normal;
    function blend(a,b){
      const x=n.getX(a)+n.getX(b), y=n.getY(a)+n.getY(b), z=n.getZ(a)+n.getZ(b);
      const length=Math.hypot(x,y,z);
      n.setXYZ(a,x/length,y/length,z/length);
      n.setXYZ(b,x/length,y/length,z/length);
    }
    for(const [a,b] of joins){
      blend(a+1,b);
      blend(a+2,b+3);
    }
  }
  return {stations,openRail,edge,breadth,smooth};
}
