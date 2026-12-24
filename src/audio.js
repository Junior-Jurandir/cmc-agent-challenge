// Audio sintetizado com WebAudio, sem arquivos.
let ctx=null, enabled=true;
export function setEnabled(v){ enabled=v; if(!v) return; }
export function isEnabled(){ return enabled; }
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } if(ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(freq, dur=0.12, type='sine', vol=0.08, when=0){
  if(!enabled) return; const c=ac(); if(!c) return;
  const o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.value=freq;
  const t=c.currentTime+when;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+0.02);
}
export const sfx = {
  click(){ tone(660,0.07,'sine',0.05); },
  open(){ tone(520,0.09,'sine',0.06); tone(780,0.1,'sine',0.05,0.07); },
  success(){ tone(523,0.12,'sine',0.08); tone(659,0.12,'sine',0.08,0.1); tone(784,0.18,'sine',0.08,0.2); },
  error(){ tone(220,0.15,'triangle',0.07); tone(180,0.18,'triangle',0.06,0.1); },
  celebrate(){ [523,659,784,1046].forEach((f,i)=>tone(f,0.16,'sine',0.08,i*0.11)); },
};
