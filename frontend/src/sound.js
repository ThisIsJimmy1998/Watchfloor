// Generated locally after a user gesture. The simulation clock never depends on audio.
export function createSound(){
  let ctx, bus, noise, swell, foam, breeze, rain, rumble, score, last, lastPulse=-10;
  let enabled=false, destroyed=false, volume=1;

  function gainTo(output,value=0){
    const node=ctx.createGain();
    node.gain.value=value;
    node.connect(output);
    return node;
  }

  function filteredNoise(type,hz,output,rate=1){
    const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
    source.buffer=noise;
    source.playbackRate.value=rate;
    filter.type=type;
    filter.frequency.value=hz;
    filter.Q.value=.65;
    source.connect(filter).connect(output);
    return {source,filter};
  }

  function layer(type,hz,rate,pan){
    const level=gainTo(bus);
    let output=level;
    if(ctx.createStereoPanner){
      output=ctx.createStereoPanner();
      output.pan.value=pan;
      output.connect(level);
    }
    const {source,filter}=filteredNoise(type,hz,output,rate);
    source.loop=true;
    source.start(0,Math.random()*noise.duration);
    return (now,hz,volume)=>{
      filter.frequency.setTargetAtTime(hz,now,.45);
      level.gain.setTargetAtTime(volume,now,.55);
    };
  }

  function setup(){
    const Audio=globalThis.AudioContext || globalThis.webkitAudioContext;
    if(!Audio)throw new Error('Web Audio unavailable');
    ctx=new Audio();
    bus=gainTo(ctx.destination,.13*volume);
    // A shared noise bed at independent rates keeps the surf from repeating in sync.
    noise=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let n=0;n<samples.length;n++)samples[n]=Math.random()*2-1;
    swell=layer('lowpass',240,.831,-.22);
    foam=layer('bandpass',1200,1.013,.32);
    breeze=layer('bandpass',470,.967,-.37);
    rain=layer('bandpass',3200,1.117,.14);
    rumble=layer('lowpass',110,.728,.12);

    score=gainTo(bus);
    for(const [hz,volume] of [[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){
      const tone=ctx.createOscillator();
      tone.frequency.value=hz;
      tone.connect(gainTo(score,volume));
      tone.start();
    }
  }

  function envelope(start,peak,attack,duration){
    const env=gainTo(bus);
    env.gain.setValueAtTime(0,start);
    env.gain.linearRampToValueAtTime(peak,start+attack);
    env.gain.exponentialRampToValueAtTime(.0001,start+duration);
    return env;
  }

  function chime(hz){
    const now=ctx.currentTime;
    for(const [ratio,peak,duration] of [[1,.15,1.4],[2.002,.035,.68]]){
      const osc=ctx.createOscillator();
      osc.frequency.value=hz*ratio;
      osc.connect(envelope(now,peak,.018,duration));
      osc.start(now);
      osc.stop(now+duration);
    }
  }

  function release(){
    enabled=false;
    bus?.disconnect();
    ctx?.close().catch(()=>{});
    ctx=bus=noise=swell=foam=breeze=rain=rumble=score=null;
  }

  return {
    level(percent){
      volume=percent/100;
      if(bus)bus.gain.setTargetAtTime(.13*volume,ctx.currentTime,.02);
    },
    async enable(on){
      if(destroyed || enabled===on)return;
      enabled=on;
      if(!on){
        await ctx.suspend();
        return;
      }
      try{
        if(!ctx)setup();
        await ctx.resume();
        if(destroyed || !enabled)return;
        last=undefined;
        chime(330);
      }catch(error){
        release();
        throw error;
      }
    },
    update(t,events,sea,playing,weather){
      if(!enabled || ctx.state!=='running')return;
      const now=ctx.currentTime;
      // Use audio time so that seeking and fast-forwarding never pitch the ocean.
      const phase=now*.73+.43*Math.sin(now*.21);
      const wave=.5+.5*Math.sin(phase);
      const crest=(.5+.5*Math.sin(phase-.65))**3;
      const gust=.5+.28*Math.sin(now*.39)+.22*Math.sin(now*.93);
      // This is the optional ambient score. Only an aircraft's sensor contributes the
      // weather under its aim, and fast playback or rewind never queues up thunder.
      const wind=weather ? Math.min(1,weather.wind.speed/20) : 0;
      const shower=weather?.rain || 0;
      const live=playing && last!=null && t>last && t-last<1;
      rain(now,2400+1700*shower,.14*shower);
      rumble(now,90+70*wave,live ? .69*(weather?.thunder || 0) : 0);
      swell(now,sea ? 260+270*wave : 200,sea ? .31+.25*wave : .085+.19*wind);
      foam(now,980+650*crest,sea ? .023+.105*crest : .084*wind*crest);
      breeze(now,380+360*gust+240*wind,(sea ? .075+.115*gust : .018)+wind*(.075+.08*gust));
      score.gain.setTargetAtTime((sea ? .46 : .88)+.09*Math.sin(now*.17),now,1.2);
      if(playing&&last!=null&&t>last&&t-last<900&&now-lastPulse>1.2){
        const hit=events.find(e=>e.t>last&&e.t<=t&&['collection_result','white_inject'].includes(e.kind));
        if(hit){chime(hit.kind==='white_inject'?247:494);lastPulse=now;}
      }
      last=t;
    },
    airCue(cue){
      if(!enabled||ctx.state!=='running')return;
      const start=ctx.currentTime;
      const cut=cue==='cut';
      const env=envelope(start,cut?.57:.72,cut?.013:.16,cut?.71:.92);
      const {source,filter}=filteredNoise(cut?'lowpass':'bandpass',cut?210:230,env);
      filter.frequency.exponentialRampToValueAtTime(cut?38:1420,start+(cut?.5:.19));
      if(!cut)filter.frequency.exponentialRampToValueAtTime(115,start+.78);
      source.start(start);source.stop(start+1);
      if(cut){
        const tone=ctx.createOscillator();
        tone.frequency.setValueAtTime(100,start);
        tone.frequency.exponentialRampToValueAtTime(33,start+.8);
        tone.connect(envelope(start,.81,.008,1.4));tone.start(start);tone.stop(start+1.5);
      }
    },
    shutter(){
      if(!enabled || ctx.state!=='running')return;
      const now=ctx.currentTime;
      // Two short mechanical clicks, with a softer, lower return stroke.
      for(const [delay,hz,peak] of [[0,2800,.74],[.064,1250,.58]]){
        const start=now+delay;
        const {source}=filteredNoise('bandpass',hz,envelope(start,peak,.002,.055));
        source.start(start,Math.random()*(noise.duration-.1));
        source.stop(start+.055);
      }
    },
    destroy(){destroyed=true;release();}
  };
}
