// Native coordinates in the three supplied portraits. Each lid follows its
// own tilted lash line. Lip landmarks run from corner to corner.
const portraits = [
  {eyes:[[196,347,35,12,4],[334,345,35,12,-4]], mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},
  {eyes:[[188,313,36,11,1],[335,312,36,11,-1]], mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},
  {eyes:[[415,502,62,19,7],[663,497,61,19,-7]], mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}
];
const unit = x => Math.max(0,Math.min(x,1));
function smooth(x){
  const u=unit(x);
  return u*u*(3-2*u);
}

// Derive both voicing and the amount of high frequency energy from a short
// window. Fricatives leave the jaw closer to closed than sustained vowels.
export function articulation(samples){
  let energy=0, change=0, last=samples[0];
  for(const sample of samples){
    energy+=sample*sample;
    change+=(sample-last)**2;
    last=sample;
  }
  const level=unit((Math.sqrt(energy/samples.length)-.008)*5.2);
  const spread=unit(Math.sqrt(change/(energy+1e-9))*2.5-.16);
  return {open:level**.76*(1-.57*spread),spread,level};
}

// The upper lid closes faster than it opens. Offset the rhythm for each
// speaker and allow small eye refixations between blinks.
export function eyePose(time,index){
  const t=(time+index*1.01)%17.3;
  let blink=0;
  for(const at of [1.37,5.8,8.97,9.31,14.22]){
    const phase=t-at;
    blink=Math.max(blink,smooth(phase/.079)*(1-smooth((phase-.104)/.129)));
  }
  const glance=(a,b)=>smooth((t-a)/.082)-smooth((t-b)/.089);
  return {blink,gaze:glance(2.64,3.21)-.74*glance(5.9,6.78)+.6*glance(12.17,12.62)};
}

// Render only the small affected areas. The source texture never accumulates
// changes between frames, and the head, hair, clothing and scenery stay still.
function patch(ctx,x,y,w,h){
  const original=ctx.getImageData(x,y,w,h);
  const frame=ctx.createImageData(w,h);
  const pixels=original.data, out=frame.data;
  function sample(i,u,v,light=1,blend=1){
    const a=Math.max(0,Math.min(w-1.001,u-x)), b=Math.max(0,Math.min(h-1.001,v-y));
    const left=Math.floor(a), top=Math.floor(b), j=(top*w+left)*4;
    const dx=a-left, dy=b-top;
    for(let c=0;c<3;c++){
      const k=j+c, l=k+w*4;
      out[i+c]=pixels[i+c]*(1-blend)+blend*light*((1-dy)*(pixels[k]*(1-dx)+pixels[k+4]*dx)+dy*(pixels[l]*(1-dx)+pixels[l+4]*dx));
    }
  }
  let dirty=false;
  return draw=>{
    if(!draw){
      if(dirty)ctx.putImageData(original,x,y);
      dirty=false;
      return;
    }
    out.set(pixels);
    draw(x,y,w,h,out,sample);
    ctx.putImageData(frame,x,y);
    dirty=true;
  };
}

function eye(ctx,[cx,cy,r,h,tilt]){
  const draw=patch(ctx,cx-r-2,cy-2*h-8,2*r+4,6*h+16);
  return ({blink,gaze})=>draw((blink||gaze) && ((x,y,w,height,out,sample)=>{
    for(let u=cx-r;u<=cx+r;u++){
      const t=(u-cx)/r, arch=1-t*t;
      const middle=cy+t*tilt+Math.abs(t)*h*.42;
      const top=middle-arch*h, bottom=middle+arch*h;
      // Project the lash edge over the spherical cornea.
      const edge=top+arch*h*(Math.sin((blink-.5)*Math.PI)+1);
      for(let v=Math.floor(top-h*.63);v<=bottom;v++){
        const i=((v-y)*w+u-x)*4;
        if(blink && v<=edge){
          const distance=edge-v;
          // Draw the lid as a separate surface. Sample nearby skin below
          // the eye so lashes and specular highlights never stretch over it.
          const lash=Math.exp(-((distance/(h*.17))**2));
          const curve=Math.sin(Math.PI*unit(distance/(2.36*h)));
          const mix=smooth((v-top+h*.63)/(h*.63))*smooth(arch*4)*smooth(blink*4);
          const skin=cy+1.62*h+distance*.44;
          sample(i,u,skin,(.56+.32*curve-.38*lash)*(1-.24*t*t),mix);
        } else if(gaze && v>top){
          const iris=smooth((1.28-Math.hypot(u-cx,v-cy)/h)*2.7);
          sample(i,u-gaze*h*.115*iris,v+.36*iris*Math.abs(gaze));
        }
      }
    }
  }));
}

function lips(ctx,[cx,r,profile]){
  const cy=profile[5];
  const draw=patch(ctx,cx-2*r,cy-r,4*r,3*r);
  return ({open,spread})=>draw(open>.012 && ((x,y,w,h,out,sample)=>{
    const angle=open*.116, jawDepth=2.27*r;
    for(let u=x;u<x+w;u++){
      const t=(u-cx)/r, lateral=Math.abs(t);
      const p=unit((1+t)/2)*(profile.length-1), j=Math.floor(p);
      const seam=profile[j]+(p-j)*((profile[j+1]??profile[j])-profile[j]);
      const arch=unit(1-(t/(.84+spread*.14))**2);
      const gap=jawDepth*Math.sin(angle)*arch;
      const top=seam-gap*.22, bottom=seam+gap*.78;
      for(let v=y;v<y+h;v++){
        const i=((v-y)*w+u-x)*4;
        if(v>top && v<bottom){
          // Recessed mouth, upper incisors in partial shadow and a soft
          // tongue highlight. Occlude the teeth as both lips meet.
          const depth=(v-top)/r;
          const ridge=Math.abs(Math.sin(t*14.5));
          const enamel=smooth((.048+.027*spread+.021*ridge-(v-cy)/r)*58)*smooth(depth*42)
            *smooth((.69-lateral)*4)*smooth(gap/(r*.13));
          const shade=arch*(.76+.22*ridge)*(1-.23*t);
          const tongue=smooth((v-top)/gap-.47)*arch;
          out[i]=26+shade*enamel*113+27*tongue;
          out[i+1]=10+shade*enamel*105+11*tongue;
          out[i+2]=12+shade*enamel*89+9*tongue;
          continue;
        }
        const d=(v-seam)/r;
        const lip=smooth(1-Math.abs(d)*1.7)*smooth((1.25-lateral)*2.6);
        const du=(u-cx)*open*(.047-spread*.096)*lip;
        const chin=smooth(d/.68)*smooth((2-d)/.94)*smooth((1.9-lateral)/1.25);
        const jaw=jawDepth*Math.sin(angle*.59)+r*d*(Math.cos(angle)-1);
        const dy=v<=top ? -.22*gap*smooth((d+.65)*2) : gap*.78*(1-smooth(d/.68))+jaw*chin;
        if(du || dy)sample(i,u+du,v-dy);
      }
    }
  }));
}

export function mountPortrait(host, meter){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  host.append(canvas);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let request,index,source,paint,start,last,open=0,spread=0,signal;
  function tick(now){
    request=requestAnimationFrame(tick);
    const dt=now-last;
    if(dt<23)return;
    last=now;
    const sample=signal?.(now);
    const speed=sample?.open>open?32:24;
    open=sample?open+(sample.open-open)*(1-Math.exp(-speed*dt/1000)):0;
    spread+=((sample?.spread||0)-spread)*(1-Math.exp(-17*dt/1000));
    meter.style.setProperty('--level',(sample?.level||0).toFixed(2));
    paint?.(eyePose((now-start)/1000,index),{open,spread});
  }
  function reset(){
    cancelAnimationFrame(request);
    canvas.hidden=true;
    paint=null;
    open=spread=0;
    meter.style.removeProperty('--level');
    if(reduced.matches || !ctx || !source?.naturalWidth)return;
    const single=index===2;
    const w=canvas.width=single?1024:512;
    const h=canvas.height=single?1536:1024;
    ctx.drawImage(source,single?0:index*w,0,w,h,0,0,w,h);
    try{
      const eyes=portraits[index].eyes.map(points=>eye(ctx,points));
      const mouth=lips(ctx,portraits[index].mouth);
      paint=(pose,voice)=>{for(const render of eyes)render(pose);mouth(voice);};
    }catch{return;} // A restricted canvas leaves the static CSS portrait intact.
    canvas.hidden=false;
    start=last=performance.now();
    request=requestAnimationFrame(tick);
  }
  reduced.addEventListener('change',reset);
  return {
    show(i){
      index=i;
      if(source)source.onload=null;
      source=new Image();
      reset();
      const file=i===2?'forecaster.png':'cast.png';
      source.onload=reset;
      source.src=window.CA_EMBEDDED?.[file]||new URL('./assets/'+file,document.baseURI).href;
    },
    listen(fn){signal=fn;},
    dispose(){
      cancelAnimationFrame(request);
      reduced.removeEventListener('change',reset);
      if(source)source.onload=null;
      canvas.remove();
      paint=source=signal=null;
    }
  };
}
