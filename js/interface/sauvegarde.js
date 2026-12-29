/* interface/sauvegarde.js — sauvegarde et gains hors ligne */
'use strict';
/* ================= SAVE / OFFLINE ================= */
function save(){if(T.titre)return;v8Saved();S.last=Date.now();S.lastRate=D.base||0;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
setInterval(save,10000);
addEventListener('visibilitychange',()=>{if(document.hidden){save();AC&&AC.suspend()}else{AC&&AC.resume();offline()}});
addEventListener('beforeunload',save);
function offline(){
  if(T.titre)return; // compté au moment de quitter l'écran titre
  const dt=Math.min((Date.now()-S.last)/1000,(2+2*R('cache')+tadd('offh'))*3600);
  if(dt<60||!S.lastRate){S.last=Date.now();return}
  const v=S.lastRate*dt*(.4+.1*R('cache'))*(car(3)==='b'?1.3:1)*v11Mul('off')*tmul('off');earn(v);S.stat.absN++;S.stat.absT+=dt;S.stat.absG+=v;S.last=Date.now();const xo=Math.min(300,Math.floor(dt/60));if(xo>0)gainXp(xo,'');
  const h=Math.floor(dt/3600),m=Math.floor(dt%3600/60);
  modal(`<h2 style="color:var(--green)">⏾ PENDANT TON ABSENCE</h2><p>NEURON a continué de tourner pendant ${h?h+'h ':''}${m}min.</p><div class="money" style="margin-bottom:8px">+${$f(v)}</div>${xo>0?'<p>+'+xo+' XP pour Maya pendant ton absence</p>':''}<button class="bigbtn g" onclick="closeModal()">ENCAISSER</button>`);sfx('event');
}

