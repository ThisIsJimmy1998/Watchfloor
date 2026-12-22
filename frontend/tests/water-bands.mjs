// Use inside page.evaluate on a water-only crop. Measure horizontal
// bands after removing the overall sky gradient, and retain a separate
// cross-track contrast check so that featureless water cannot pass.
export function waterBands([x,y,w,h]) {
  const pixels=document.querySelector('canvas').getContext('2d').getImageData(x,y,w,h).data;
  const rows=[];
  let total=0, across=0;
  for(let j=0;j<h;j++) {
    let sum=0;
    for(let i=0;i<w;i++) {
      const p=(j*w+i)*4+1;
      sum+=pixels[p];
      if(i) across+=(pixels[p]-pixels[p-4])**2;
    }
    total+=sum/w;
    rows.push(sum/w);
  }
  const centre=(h-1)/2;
  const slope=rows.reduce((s,r,j)=>s+(j-centre)*r,0)*12/(h*(h*h-1));
  const variance=rows.reduce((s,r,j)=>s+(r-total/h-slope*(j-centre))**2,0)/h;
  return {bands:Math.sqrt(variance),detail:Math.sqrt(across/(h*(w-1)))};
}
