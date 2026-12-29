/* jeu/synergies.js — synergies, combos, fusions, cœurs grillés */
'use strict';
/* ================= V4: synergies, fusions, affinity, interludes, trial, journal, notifications, a11y ================= */

/* ---- #1 cluster synergies (computed in calc) ---- */
function synergies(){
  const ts=S.cl.map(c=>c.t||'cpu'),has=t=>ts.includes(t),cnt=t=>ts.filter(x=>x===t).length,out=[];
  if(has('cpu')&&has('gpu'))out.push({n:'Hybride',d:'CPU + GPU : vitesse +20%',cap:1.2});
  if(cnt('tpu')>=2)out.push({n:'Matrice',d:'2 TPU : chaleur -20%',heat:.8});
  if(has('cpu')&&has('gpu')&&has('tpu'))out.push({n:'Trinité',d:'CPU + GPU + TPU : revenus +30%',inc:1.3});
  if(ts.length>=3&&new Set(ts).size===1)out.push({n:'Monoculture',d:ts.length+' clusters identiques : vitesse +25%',cap:1.25});
  return out;
}

/* ---- #5 named combo tiers ---- */
const TIERS=[[1,'',''],[2,'ÉCHAUFFÉ','#3dffa0'],[3,'EN FEU','#ffae3d'],[5,'SURCHAUFFE','#ff4d5e'],[7,'SINGULARITÉ','#b48cff']];
const tierOf=c=>{let t=0;TIERS.forEach((x,i)=>{if(c>=x[0])t=i});return t};
function comboTier(x,y){
  const t=tierOf(T.combo);
  if(t>T.tier){const [,n,c]=TIERS[t];floats.push({x,y:y-60,t:n+' !',life:1.2,c,s:20});burst(x,y,20+t*10,c);sfx(t>=3?'event':'ach');if(t>=4)shake();S.bestTier=Math.max(S.bestTier,t)}
  T.tier=t;
}

/* ---- #7 bonus fusions: two different orbs within 5s ---- */
const fk=(a,b)=>[a,b].sort().join('');
const FUSE={
 [fk('🌩','🍀')]:['TEMPÊTE CHANCEUSE',()=>addBuff({id:'fz1',label:'⚡🍀 TEMPÊTE CHANCEUSE',storm:25,income:2,dur:12})],
 [fk('💎','📈')]:['FILON',()=>earn(Math.max(D.base*240,D.click*80,50))],
 [fk('🧊','⏱')]:['ZÉRO ABSOLU',()=>{T.temp=0;T.cd={};addBuff({id:'fz3',label:'🧊 ZÉRO ABSOLU',cool:4,dur:20})}],
 any:['SYNERGIE',()=>addBuff({id:'fz0',label:'✨ SYNERGIE x3',income:3,dur:10})],
};
function fuse(o){
  const p=T.lastOrb;T.lastOrb={ic:o.ic,t:S.time};
  if(!p||S.time-p.t>5||p.ic===o.ic)return;
  T.lastOrb=null;const f=FUSE[fk(p.ic,o.ic)]||FUSE.any;f[1]();S.fusions++;
  setTimeout(()=>{banner('FUSION : '+f[0],'#ff4d9e');confetti()},700);sfx('event');
  if(!S.flags.t_fuse){S.flags.t_fuse=1;say('BRUNO',"Deux bonus d'affilée, ça fusionne ! Essaie 🌩+🍀, 💎+📈 ou 🧊+⏱ pour des combos spéciaux.")}
}
// #8 bonus rain
function bonusRain(){banner('PLUIE DE BONUS !','#ff4d9e');say('MAYA',"Les serveurs crachent des bonus partout ! Attrape-en un maximum !");sfx('event');
  for(let i=0;i<9;i++)setTimeout(()=>spawnOrb(6000),i*350)}

/* ---- #3 burnt cores (overheat) + repair robot ---- */
function burnCores(n){
  for(let j=0;j<n;j++){const free=[];S.cl.forEach((c,i)=>{for(let k=0;k<c.cores;k++)if(!T.bugs.some(b=>b.i===i&&b.k===k))free.push([i,k])});
    if(free.length<2)return;const [i,k]=free[Math.floor(Math.random()*free.length)];T.bugs.push({i,k,t:S.time,burn:1,hp:3})}
  sfx('bad');if(!S.flags.t_burn){S.flags.t_burn=1;say('BRUNO',"Un cœur a GRILLÉ 🔥 ! Trop chaud. Clique 3 fois dessus pour le ressouder. Et baisse le chauffage.")}
}
function tickBurn(dt){
  if(S.chapter>=1&&T.temp>(tl('i4')?90:84)&&T.bugs.length<5&&Math.random()<dt*.04)burnCores(1);
  const rb=R('robot')+tadd('rep')*25/60;if(rb&&T.bugs.some(b=>b.burn)){T.robot=(T.robot||0)+dt;if(T.robot>=25/rb){T.robot=0;const n=T.bugs.findIndex(b=>b.burn);T.bugs.splice(n,1);S.repairs++;floats.push({x:W/2,y:H*.5,t:'🦾 RÉPARÉ',life:1,c:'#39d6ff',s:14})}}
}

