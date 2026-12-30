/* interface/musique.js — bus audio, musique, import de sauvegarde */
'use strict';
/* ---- bus audio et lecture de la boucle (composée dans musique-boucle.js) ---- */
function bus(){if(!AC._b){const m=AC.createGain(),s=AC.createGain(),a=AC.createGain(),mu=AC.createGain();m.connect(AC.destination);s.connect(m);a.connect(m);mu.connect(m);AC._b={m,s,a,mu};applyVol()}return AC._b}
function applyVol(){if(!AC||!AC._b)return;const b=AC._b,t=AC.currentTime,v=S.vol||{};b.m.gain.setTargetAtTime(S.sound?(v.m??.8):0,t,.05);b.s.gain.setTargetAtTime(v.s??1,t,.05);b.a.gain.setTargetAtTime(v.a??.8,t,.05);b.mu.gain.setTargetAtTime(S.music?(v.mu??.5):0,t,.3)}
const MUS_NIV=.5; // niveau de la boucle quand le curseur Musique est à 100 %
const MUS={lieu:-1,src:null,g:null,calcul:0,ko:0,pret:{}};
// Calcul hors du fil principal, quelques secondes : l'écran titre le lance d'avance pour que la musique parte dès le premier clic.
function musPrepare(lieu){if(!MUS.pret[lieu]){MUS.pret[lieu]=Promise.resolve().then(()=>boucleRendre(lieu));MUS.pret[lieu].catch(()=>{})}return MUS.pret[lieu]}
// Appelée en continu : lance la boucle, la change en fondu quand l'histoire change de lieu, l'accélère pendant un raid.
function musTick(){
  if(!AC||AC.state!=='running'||!S.sound||!S.music||!((S.vol||{}).mu>0))return;
  if(MUS.src)MUS.src.playbackRate.setTargetAtTime(T.raid?1.06:1,AC.currentTime,.4);
  const lieu=locOf();if(lieu===MUS.lieu||MUS.calcul||MUS.ko)return;
  MUS.calcul=1;
  musPrepare(lieu).then(buf=>{
    delete MUS.pret[lieu]; // 25 Mo par boucle : on ne garde que celle qui joue
    const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.loop=true;
    g.gain.value=0;g.gain.setTargetAtTime(MUS_NIV,t,MUS.src?1.2:.5);s.connect(g).connect(bus().mu);s.start();
    if(MUS.src){MUS.g.gain.setTargetAtTime(0,t,1.2);MUS.src.stop(t+8)}
    MUS.src=s;MUS.g=g;MUS.lieu=lieu;
  }).catch(e=>{MUS.ko=1;console.warn('Musique indisponible :',e)}).finally(()=>{MUS.calcul=0});
}

/* ---- save import (accepts the base64 code, old or new, or raw JSON) ---- */
function parseSave(txt){
  const t=String(txt||'').trim();if(!t)return null;let o=null;
  try{o=JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))))}catch(e){try{o=JSON.parse(t)}catch(e2){}}
  if(!o||typeof o!=='object'||typeof o.money!=='number'||!isFinite(o.money)||!Array.isArray(o.cl))return null;
  o.chipName=String(o.chipName||'').replace(/[<>&"]/g,'').slice(0,16);return o;
}

