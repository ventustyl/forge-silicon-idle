/* jeu/dilemmes-minijeux.js — dilemmes et mini-jeux */
'use strict';
/* ---- dilemmas: random events where you pick the trade-off ---- */
const dg=()=>1+.2*R('diplo'),mins=m=>Math.max(D.base*60*m,40*m)*dg();
const DIL=[
 {id:'student',ch:1,who:'MAYA',q:"Une doctorante demande un accès gratuit à NEURON pour sa thèse… sur les IA conscientes.",
  a:['ACCEPTER',"NEURON ♥+1 · bouche-à-oreille : demande x1.6 pendant 60s",()=>{aff('NEURON',1);addBuff({id:'dil',label:'🎓 BOUCHE-À-OREILLE',demand:1.6*dg(),dur:60})}],
  b:['LUI FAIRE PAYER',"+2 minutes de revenus tout de suite",()=>earn(mins(2))]},
 {id:'leak',ch:1,who:'BRUNO',q:"Fuite d'eau au-dessus des racks ! Je répare maintenant (ça coûte) ou on croise les doigts ?",
  a:['RÉPARER',"-5% de ton argent · refroidissement x1.5 pendant 90s · Bruno ♥+1",()=>{S.money*=.95;aff('BRUNO',1);addBuff({id:'dil',label:'🔧 RÉPARÉ',cool:1.5*dg(),dur:90})}],
  b:['CROISER LES DOIGTS',"Une chance sur deux : rien… ou refroidissement /2 pendant 45s",()=>{if(Math.random()<.5){addBuff({id:'dilb',label:'💧 FUITE',cool:.5,dur:45,bad:1});say('BRUNO',"Bon. Ça goutte sur le cluster. Je t'avais prévenue.")}else say('BRUNO',"…Ça tient. Par miracle. Ne compte pas là-dessus deux fois.")}]},
 {id:'press',ch:2,who:'NEWS',q:"TechWire veut une interview exclusive de Maya, en direct.",
  a:['ACCEPTER',"Pic viral : demande x3 pendant 40s · Krell n'aime pas ça (raid probable)",()=>{addBuff({id:'dil',label:'🎙 INTERVIEW',demand:3*dg(),dur:40});setTimeout(()=>{if(!T.raid&&!(T.truce>S.time))startRaid()},20000)}],
  b:['DÉCLINER',"Lina ♥+1 · Krell apprécie la discrétion (♥+1)",()=>{aff('LINA',1);aff('KRELL',1)}]},
 {id:'hack',ch:3,who:'GLITCH',q:"Un hacker anonyme propose une faille dans les serveurs d'OmniCorp. Gratuitement. Trop gratuitement.",
  a:["L'UTILISER","+5 minutes de revenus · Krell ♥-2",()=>{earn(mins(5));aff('KRELL',-2)}],
  b:['PRÉVENIR OMNICORP',"Krell ♥+2 · un paquet doré en remerciement",()=>{aff('KRELL',2);setTimeout(spawnGolden,800)}]},
 {id:'break',ch:1,who:'BRUNO',q:"Ça fait 30 heures que je soude. Je peux prendre mon après-midi ?",
  a:['VAS-Y',"Bruno ♥+2 · refroidissement -20% pendant 40s… puis il revient avec des croissants (revenus x2, 30s)",()=>{aff('BRUNO',2);addBuff({id:'dilb',label:'😴 BRUNO EN PAUSE',cool:.8,dur:40,bad:1});setTimeout(()=>{addBuff({id:'dil',label:'🥐 CROISSANTS x2',income:2*dg(),dur:30});say('BRUNO',"Croissants pour tout le monde. Même pour NEURON, il peut regarder.")},40000)}],
  b:['PAS MAINTENANT',"Clics x2 pendant 30s · Bruno ♥-1",()=>{aff('BRUNO',-1);addBuff({id:'dil',label:'⌨ HEURES SUP',click:2*dg(),dur:30})}]},
 {id:'ngo',ch:2,who:'LINA',q:"Une ONG demande de la puissance de calcul pour modéliser une épidémie. Gratuitement, évidemment.",
  a:['DONNER 10%',"Revenus -10% pendant 2 min · +1% de revenus pour toujours · NEURON et Lina ♥+1",()=>{addBuff({id:'dilb',label:'🌍 CALCUL SOLIDAIRE',income:.9,dur:120,bad:1});S.perm++;aff('NEURON',1);aff('LINA',1)}],
  b:['REFUSER',"Rien ne change · NEURON ♥-1",()=>aff('NEURON',-1)]},
 {id:'truce',ch:3,who:'KRELL',q:"Krell propose une trêve de 10 minutes. En échange : une poignée de main publique.",
  a:['ACCEPTER',"Aucun raid pendant 10 min · Krell ♥+2 · Lina ♥-1",()=>{T.truce=S.time+600;aff('KRELL',2);aff('LINA',-1)}],
  b:['REFUSER',"Raid immédiat… mais +3 minutes de revenus d'avance",()=>{earn(mins(3));aff('KRELL',-1);setTimeout(()=>{if(!T.raid)startRaid()},1500)}]},
 {id:'clone',ch:5,who:'NEURON',q:"NEURON veut tester une copie de lui-même sur un satellite. « Juste pour voir si je suis toujours moi. »",
  a:['AUTORISER',"Vitesse x2 pendant 30s · risque de griller 2 cœurs",()=>{addBuff({id:'dil',label:'🛰 COPIE EN ORBITE',clock:2*dg(),heat:1.4,dur:30});if(Math.random()<.5)setTimeout(()=>burnCores(2),8000)}],
  b:['INTERDIRE',"Température -15°C · NEURON ♥-1",()=>{T.temp=Math.max(10,T.temp-15);aff('NEURON',-1)}]},
];
function dilemma(){
  const pool=DIL.filter(d=>S.chapter>=d.ch&&!(d.id==='truce'&&S.v9.done.notme));if(!pool.length)return;
  const lo=Math.min(...pool.map(d=>S.dil[d.id]||0)),cand=pool.filter(d=>(S.dil[d.id]||0)===lo),d=cand[Math.floor(Math.random()*cand.length)],w=WHO[d.who];
  modal(`<div data-lock class="sc-por" style="--c:${w[1]};width:68px;height:68px;margin:0 auto 10px">${portrait(d.who)}</div><h2 style="color:${w[1]}">⚖ DILEMME</h2><p>${d.q}</p>
  <div class="dil">${[d.a,d.b].map((o,i)=>`<button class="tcard" data-d="${i}"><b>${o[0]}</b><span>${o[1]}</span></button>`).join('')}</div>`);
  sfx('event');
  $('#mbox').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const o=b.dataset.d==='1'?d.b:d.a;S.dil[d.id]=(S.dil[d.id]||0)+1;S.dilN++;closeModal();o[2]();note('⚖','Dilemme : '+o[0]);banner(o[0],w[1]);sfx('buy');calc()});
}

/* ---- mini-games ---- */
let MG=null;
const MINI={
 route:{n:'Routage manuel',ic:'🔀',who:'BRUNO',c:'#39d6ff',d:"Le routeur a perdu la tête. Mémorise l'ordre des ports qui s'allument, puis rejoue-le. Six manches.",max:6},
 virus:{n:'Chasse aux virus',ic:'☠',who:'MAYA',c:'#ff4d5e',d:"OmniCorp injecte des virus ☠ dans le tampon. Écrase-les, mais ne touche pas aux paquets clients ●. 20 secondes.",max:1},
 thermal:{n:'Purge thermique',ic:'❄',who:'BRUNO',c:'#3dffa0',d:"Maintiens l'aiguille dans la zone verte en ventilant (maintiens le bouton, ou ESPACE). 20 secondes.",max:17},
};
function miniOffer(k){
  if(!k){const pool=['route'];if(S.chapter>=4)pool.push('virus');if(S.chapter>=5)pool.push('thermal');const un=pool.filter(x=>S.mini[x]===undefined);const p=un.length?un:pool;k=p[Math.floor(Math.random()*p.length)]}
  const m=MINI[k],w=WHO[m.who];
  modal(`<div data-lock class="sc-por" style="--c:${w[1]};width:68px;height:68px;margin:0 auto 10px">${portrait(m.who)}</div><h2 style="color:${m.c}">${m.ic} INTERVENTION · ${m.n.toUpperCase()}</h2><p>${m.d}</p>
  <p style="font-size:12.5px">Récompense selon ton score : jusqu'à <b style="color:var(--green)">${$f(miniCash(1))}</b> et un bonus de revenus.${S.mini[k]!==undefined?' Meilleur score : '+Math.round(S.mini[k]*100)+'%.':''}</p>
  <div class="row"><button class="bigbtn g" id="mgGo">JOUER</button><button class="bigbtn n" id="mgNo">PLUS TARD</button></div>`);sfx('event');
  $('#mgGo').onclick=()=>miniStart(k);$('#mgNo').onclick=()=>closeModal();
}
const miniCash=r=>Math.max(D.base*150,D.click*40,50)*r*(1+.25*R('decrypt'))*(car(15)==='b'?1.3:1)*tmul('mini');
function beep(f,d=.12,type='triangle',v=.07){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus().s);o.start(t);o.stop(t+d+.02)}
function miniStart(k){
  const m=MINI[k],tok={};MG={k,tok,score:0};
  const alive=()=>MG&&MG.tok===tok&&$('#mg');
  if(k==='route'){
    const C=['#3dffa0','#39d6ff','#b48cff','#ffd84d'],F=[392,494,587,698],L=['A','B','C','D'];
    modal(`<h2 style="color:${m.c}">${m.ic} ${m.n.toUpperCase()}</h2><div class="mg" id="mg" data-lock><div class="hud"><span>Manche <b id="mgR">1</b>/6</span><span id="mgS">Observe…</span></div>
      <div class="simon">${C.map((c,i)=>`<button data-p="${i}" style="--c:${c}">${L[i]}</button>`).join('')}</div></div>`,true);
    const btn=[...$('#mg').querySelectorAll('[data-p]')],seq=[];let round=0,idx=0,input=false;
    const lit=(i,ms)=>{btn[i].classList.add('lit');beep(F[i],ms/1000,'triangle',.07);setTimeout(()=>btn[i]&&btn[i].classList.remove('lit'),ms)};
    const next=()=>{if(!alive())return;round++;if(round>6)return miniEnd(6,6);$('#mgR').textContent=round;$('#mgS').textContent='Observe…';
      while(seq.length<round+1)seq.push(Math.floor(Math.random()*4));input=false;idx=0;const sp=Math.max(260,520-round*40);
      seq.forEach((p,j)=>setTimeout(()=>{if(alive())lit(p,sp*.75)},500+j*sp));setTimeout(()=>{if(!alive())return;input=true;$('#mgS').textContent='À toi !'},500+seq.length*sp)};
    btn.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();if(!input||!alive())return;lit(i,180);
      if(i!==seq[idx]){input=false;sfx('no');$('#mgS').textContent='Mauvais port !';setTimeout(()=>miniEnd(round-1,6),700);return}
      if(++idx===seq.length){input=false;MG.score=round;$('#mgS').textContent='Paquet routé ✔';sfx('ok');setTimeout(next,700)}});
    setTimeout(next,300);
  }
  if(k==='virus'){
    modal(`<h2 style="color:${m.c}">${m.ic} ${m.n.toUpperCase()}</h2><div class="mg" id="mg" data-lock><div class="hud"><span>Virus écrasés <b id="mgK">0</b></span><span>Temps <b id="mgT">20</b>s</span></div>
      <div class="whack">${Array.from({length:16},(_,i)=>`<button data-c="${i}"></button>`).join('')}</div></div>`,true);
    const cells=[...$('#mg').querySelectorAll('[data-c]')],st=cells.map(()=>null);let t=20,spawned=0,kills=0,pen=0;
    const set=(i,v)=>{st[i]=v;cells[i].className=v?(v.t==='v'?'v':'u'):'';cells[i].textContent=v?(v.t==='v'?'☠':'●'):''};
    cells.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();const v=st[i];if(!v||!alive())return;
      if(v.t==='v'){kills++;beep(880+kills*10,.06,'square',.05)}else{pen+=2;sfx('no');cells[i].classList.add('hit')}
      set(i,null);$('#mgK').textContent=Math.max(0,kills-pen)});
    const iv=setInterval(()=>{if(!alive()){clearInterval(iv);return}
      t-=.1;$('#mgT').textContent=Math.max(0,Math.ceil(t));
      st.forEach((v,i)=>{if(v&&(v.life-=.1)<=0)set(i,null)});
      if(Math.round(t*10)%5===0&&t>0.3){const free=st.map((v,i)=>v?-1:i).filter(i=>i>=0);if(free.length){const i=free[Math.floor(Math.random()*free.length)],vir=Math.random()<.75;if(vir)spawned++;set(i,{t:vir?'v':'u',life:Math.max(.7,1.2-(20-t)*.02)})}}
      if(t<=0){clearInterval(iv);const sc=Math.max(0,kills-pen);MG.score=sc;miniEnd(sc,Math.max(1,spawned*.85))}},100);
  }
  if(k==='thermal'){
    modal(`<h2 style="color:${m.c}">${m.ic} ${m.n.toUpperCase()}</h2><div class="mg" id="mg" data-lock><div class="hud"><span>Dans la zone <b id="mgZ">0.0</b>s</span><span>Temps <b id="mgT">20</b>s</span></div>
      <div class="thermo" id="mgTh"><div class="z" id="mgZn"></div><div class="n" id="mgN"></div></div><button class="vent" id="mgV">❄ VENTILER</button></div>`,true);
    let p=.5,v=0,t=20,inz=0,last=performance.now();MG.hold=false;
    const V=$('#mgV');V.onpointerdown=e=>{e.preventDefault();MG.hold=true;V.classList.add('on')};
    const up=()=>{if(MG){MG.hold=false}V.classList.remove('on')};V.onpointerup=up;V.onpointerleave=up;V.onpointercancel=up;
    const loop=now=>{if(!alive())return;const dt=Math.min(.05,(now-last)/1000);last=now;t-=dt;
      v+=(rnd(-1,1)*.9+.32-(MG.hold?1.15:0))*dt;v*=.96;p=clamp(p+v*dt*1.6,0,1);if(p<=0||p>=1)v*=-.3;
      const zc=.5+.22*Math.sin((20-t)*.55),zw=.2,ok=Math.abs(p-zc)<zw/2;if(ok)inz+=dt;
      $('#mgZn').style.left=(zc-zw/2)*100+'%';$('#mgZn').style.width=zw*100+'%';$('#mgN').style.left=p*100+'%';$('#mgTh').classList.toggle('ok',ok);
      $('#mgZ').textContent=inz.toFixed(1);$('#mgT').textContent=Math.max(0,Math.ceil(t));
      if(t<=0){MG.score=inz;return miniEnd(inz,17)}requestAnimationFrame(loop)};
    requestAnimationFrame(loop);
  }
}
function miniKey(e){if(!MG||MG.k!=='thermal'||e.code!=='Space')return false;e.preventDefault();MG.hold=true;const V=$('#mgV');if(V)V.classList.add('on');return true}
addEventListener('keyup',e=>{if(MG&&MG.k==='thermal'&&e.code==='Space'){MG.hold=false;const V=$('#mgV');if(V)V.classList.remove('on')}});
function miniEnd(score,max){
  if(!MG)return;const k=MG.k,m=MINI[k],r=clamp(score/max,0,1);MG=null;
  S.mini[k]=Math.max(S.mini[k]||0,r);if(r>=1)S.flags.miniPerfect=1;
  const cash=miniCash(r);earn(cash);const mult=Math.round((1+r*3)*10)/10;
  if(r>=.4)addBuff({id:'mini',label:`${m.ic} INTERVENTION x${mult}`,income:mult,dur:25});if(r>=.5)aff(m.who,1);
  const stars='★'.repeat(r>=.95?3:r>=.6?2:r>=.25?1:0).padEnd(3,'☆');
  modal(`<h2 style="color:${m.c}">${m.ic} ${r>=.6?'INTERVENTION RÉUSSIE':r>=.25?'ÇA TIENT':'RATÉ'}</h2><div style="font-size:30px;color:var(--gold);letter-spacing:.2em;margin-bottom:8px">${stars}</div>
  <p>Score : ${Math.round(r*100)}%<br>+${$f(cash)}${r>=.4?` · revenus x${mult} pendant 25s`:''}</p><button class="bigbtn g" onclick="closeModal()">CONTINUER</button>`,true);
  sfx(r>=.6?'event':'bad');if(r>=.6)confetti();note(m.ic,`${m.n} : ${Math.round(r*100)}%`);
}

