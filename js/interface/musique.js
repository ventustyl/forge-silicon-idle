/* interface/musique.js — bus audio, musique, import de sauvegarde */
'use strict';
/* ---- audio buses + generative music ---- */
function bus(){if(!AC._b){const m=AC.createGain(),s=AC.createGain(),a=AC.createGain(),mu=AC.createGain();m.connect(AC.destination);s.connect(m);a.connect(m);mu.connect(m);AC._b={m,s,a,mu};applyVol()}return AC._b}
function applyVol(){if(!AC||!AC._b)return;const b=AC._b,t=AC.currentTime,v=S.vol||{};b.m.gain.setTargetAtTime(S.sound?(v.m??.8):0,t,.05);b.s.gain.setTargetAtTime(v.s??1,t,.05);b.a.gain.setTargetAtTime(v.a??.8,t,.05);b.mu.gain.setTargetAtTime(S.music?(v.mu??.5):0,t,.3)}
const SCALES=[[0,3,5,7,10],[0,2,3,7,8],[0,2,4,7,9],[0,2,4,6,9]],ROOTS=[110,98,130.81,123.47],STEP=[.42,.32,.5,.38];
const MUS={next:0,i:0,lp:null};
function musTick(){
  if(!AC||AC.state!=='running'||!S.sound||!S.music||!((S.vol||{}).mu>0))return;
  if(!MUS.lp){MUS.lp=AC.createBiquadFilter();MUS.lp.type='lowpass';MUS.lp.frequency.value=1600;MUS.lp.connect(bus().mu)}
  const t=AC.currentTime,loc=locOf(),sc=SCALES[loc],root=ROOTS[loc]*(T.raid?.94:1),step=STEP[loc]*(T.raid?.7:1);
  if(MUS.next<t)MUS.next=t+.1;
  const semi=(deg,oct=0)=>sc[((deg%5)+5)%5]+12*(Math.floor(deg/5)+oct),fq=s=>root*2**(s/12);
  const note=(f,t0,d,type,v,att=.01)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+att);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g).connect(MUS.lp);o.start(t0);o.stop(t0+d+.05)};
  while(MUS.next<t+.5){
    const i=MUS.i++,deg=[0,3,4,2][Math.floor(i/16)%4],t0=MUS.next;
    if(i%16===0)[0,2,4].forEach(k=>note(fq(semi(deg+k)),t0,step*16,'triangle',.011,1.2));
    if(i%8===0)note(fq(semi(deg,-1)),t0,step*6,'sine',.028,.05);
    const pat=[0,2,4,7,4,2,5,4];if(Math.random()<(loc===3?.8:.62))note(fq(semi(deg+pat[i%8],1)),t0,step*2.2,'sine',.016,.01);
    MUS.next+=step;
  }
}

/* ---- save import (accepts the base64 code, old or new, or raw JSON) ---- */
function parseSave(txt){
  const t=String(txt||'').trim();if(!t)return null;let o=null;
  try{o=JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))))}catch(e){try{o=JSON.parse(t)}catch(e2){}}
  if(!o||typeof o!=='object'||typeof o.money!=='number'||!isFinite(o.money)||!Array.isArray(o.cl))return null;
  o.chipName=String(o.chipName||'').replace(/[<>&"]/g,'').slice(0,16);return o;
}

