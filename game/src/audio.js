'use strict';
const sound = (() => {
  let ctx, muted = false;
  function enable() {
    if (!window.AudioContext) return;
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
  }
  function tone(hz, length, volume, delay=0, type='sine', end=hz) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+length);
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(volume,t+.008);
    env.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(env).connect(ctx.destination);
    osc.start(t); osc.stop(t+length);
  }
  const notes = seq => seq.forEach((f,i)=>tone(f,.95,.075,i*.113));
  return {
    enable, get muted(){return muted;},
    toggle(){muted=!muted; if(!muted) notes([660,880]);},
    step(){tone(210,.09,.05,0,'triangle',66);},
    bump(){tone(128,.19,.06,0,'triangle',80);},
    bell(){[440,880,1322,1790].forEach((f,i)=>tone(f,2.1-i*.34,.09/(i+1)));},
    gear(){for(let i=0;i<9;i++)tone(280+i*16,.066,.042,i*.046,'triangle',73);},
    relic(){notes([880,1109,1319,1760]);},
    win(){notes([330,440,554,659,880,1109,1319]); tone(220,2,.09);}
  };
})();
