/* jeu/bonus.js — événements, compétences, orbes */
'use strict';
/* ================= EVENTS ================= */
function addBuff(b){if(tl('v12')&&!b.bad&&!/^sp/.test(b.id))b={...b,dur:b.dur*1.5}; // Bonne étoile (les épreuves gardent leur durée)
  if(!b.bad)S.stat.bonN++;T.buffs=T.buffs.filter(x=>x.id!==b.id);T.buffs.push({...b,until:S.time+b.dur});renderBuffs()}

/* ---- skills ---- */
const SK=[
 {id:'od',key:'1',ic:'⚡',c:'#ffae3d',name:'OVERDRIVE',d:'Vitesse x2.5 pendant 12s, mais chauffe énormément',ch:0,cd:60,act(){addBuff({id:'od',label:'⚡ OVERDRIVE',clock:2.5,heat:2.2*(tl('i6')?.75:1),dur:12+tadd('od')});banner('OVERDRIVE','#ffae3d');S.flags.od=1}},
 {id:'cryo',key:'2',ic:'❄',c:'#39d6ff',name:'PURGE CRYO',d:'Température à 10°C et refroidissement x3 pendant 15s',ch:1,cd:75,act(){T.temp=10;addBuff({id:'cryo',label:'❄ CRYO',cool:3,dur:15});banner('PURGE CRYO','#39d6ff');for(let i=0;i<60;i++)sparks.push({x:rnd(0,W),y:rnd(0,H*.6),vx:rnd(-30,30),vy:rnd(-60,20),life:rnd(.6,1.4),c:'#bff4ff'})}},
 {id:'ad',key:'3',ic:'📣',c:'#b48cff',name:'CAMPAGNE PUB',d:'Demande x3 pendant 20s',ch:2,cd:90,act(){addBuff({id:'ad',label:'📣 CAMPAGNE',demand:3,dur:20});banner('CAMPAGNE PUB','#b48cff')}},
 {id:'turbo',key:'4',ic:'👆',c:'#ff4d9e',name:'HYPERCLIC',d:'Clics x5 et critiques x3 pendant 10s',ch:3,cd:80,act(){addBuff({id:'turbo',label:'👆 HYPERCLIC',click:5,crit:3,dur:10});banner('HYPERCLIC','#ff4d9e');S.flags.turbo=1}},
];

/* ---- floating bonus orbs ---- */
const ORB=[
 {ic:'💎',c:'#39d6ff',w:30,act(){const v=Math.max(D.base*60,D.click*25,15);earn(v);return'CRISTAL +'+$f(v)}},
 {ic:'⏱',c:'#b48cff',w:14,act(){T.cd={};return'RECHARGES RÉINITIALISÉES'}},
 {ic:'🧊',c:'#bff4ff',w:14,ch:1,act(){T.temp=Math.min(T.temp,15);addBuff({id:'ice',label:'🧊 GIVRE',cool:2,dur:30});return'GIVRE · REFROID. x2'}},
 {ic:'🌩',c:'#ffae3d',w:18,act(){addBuff({id:'storm',label:'🌩 TEMPÊTE',storm:12,dur:10});S.flags.storm=1;return'TEMPÊTE DE CLICS'}},
 {ic:'🍀',c:'#3dffa0',w:14,act(){addBuff({id:'lucky',label:'🍀 CHANCE',crit:6,dur:20});return'CHANCE · CRITIQUES x6'}},
 {ic:'📈',c:'#ffd84d',w:12,act(){addBuff({id:'surge',label:'📈 SURCHARGE x2',income:2,demand:1.5,dur:20});return'SURCHARGE x2'}},
 {ic:'🎁',c:'#ff4d9e',w:8,act(){const a=pickOrb(),b=pickOrb();return'CADEAU : '+a.act()+' + '+b.act()}},
];
function pickOrb(){const pool=ORB.filter(o=>S.chapter>=(o.ch||0)&&o.ic!=='🎁');let r=Math.random()*pool.reduce((a,o)=>a+o.w,0);return pool.find(o=>(r-=o.w)<0)||pool[0]}
function spawnOrb(lifeMs){
  const st=$('#stage'),pool=ORB.filter(o=>S.chapter>=(o.ch||0));let r=Math.random()*pool.reduce((a,o)=>a+o.w,0);const o=pool.find(o=>(r-=o.w)<0)||pool[0];
  const el=document.createElement('div');el.className='orb';el.textContent=o.ic;el.style.setProperty('--c',o.c);
  el.style.left=rnd(80,st.clientWidth-60)+'px';el.style.top=rnd(70,st.clientHeight-150)+'px';st.appendChild(el);
  const life=lifeMs||8000+2000*R('magnet')+(achCount()>=20?3000:0);setTimeout(()=>el.classList.add('end'),life-2000);setTimeout(()=>el.remove(),life);
  el.addEventListener('pointerdown',e=>{e.stopPropagation();el.remove();S.orbs++;const t=o.act();banner(t,o.c);sfx('gold');fuse(o);
    const b=st.getBoundingClientRect();burst(e.clientX-b.left,e.clientY-b.top,36,o.c);rings.push({x:e.clientX-b.left,y:e.clientY-b.top,r:6,life:1,c:'255,255,255'})});
  if(!S.flags.t_orb){S.flags.t_orb=1;say('MAYA',"Un BONUS flottant ! 💎 Attrape-le avant qu'il disparaisse : argent, tempête de clics, givre, chance…")}
}
function tickOrbs(){if(S.life>=15&&S.time>=T.nextOrb){T.nextOrb=S.time+rnd(25,50)/(1+.25*R('magnet'))/(S.syn>=2?2:1)/tmul('orb');spawnOrb()}}
function cheapest(){let best=null;for(const [u,i] of hwItems()){if(S.chapter<u.ch||upLvl(u,i)>=(u.max??1e9))continue;const c=upCost(u,i,upLvl(u,i));if(!best||c<best[2])best=[u,i,c]}return best}
function useSkill(s){
  if(S.chapter<s.ch)return;
  if(S.chal==='zen'){sfx('no');floats.push({x:W/2,y:H*.4,t:'DÉFI ZEN : PAS DE COMPÉTENCES',life:1.2,c:'#ff4d5e',s:13});return}
  if((T.cd[s.id]||0)>S.time){sfx('no');return}
  T.cd[s.id]=S.time+skCd(s);skUse(s);s.act();const b=T.buffs.find(x=>x.id===s.id);if(b)b.until+=3*R('skdur')+tadd('skd');sfx('event');shake();
}
let skSig='';
function renderSkills(){
  const vis=SK.filter(s=>S.chapter>=s.ch),sig=vis.length+'';
  if(sig!==skSig){skSig=sig;$('#skills').innerHTML=vis.map(s=>`<button class="sk" data-s="${s.id}" style="--c:${s.c}" title="${s.name} — ${s.d}"><span>${s.ic}</span><small>${s.key}</small></button>`).join('')}
  for(const el of $('#skills').children){const s=SK.find(x=>x.id===el.dataset.s),left=(T.cd[s.id]||0)-S.time,tot=skCd(s);
    el.style.setProperty('--p',left>0?100-left/tot*100:100);el.classList.toggle('ready',left<=0)}
}
$('#skills').addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('.sk');if(b)useSkill(SK.find(x=>x.id===b.dataset.s))});

