/* jeu/gravure.js — finesses de gravure : un cluster plein se regrave plus fin, sans limite (aspect : rendu/finesse.js) */
'use strict';
/* S.v13.g[i] = {v,s,r} : regravures du cluster i par orientation, o = dernière orientation choisie.
   Elles restent acquises après un tape-out et un Éveil. */
const GV_CO=16,GV_CK=60; // cœurs et horloge d'un cluster plein
const GVO={
 v:{n:'VITESSE',ic:'⚡',sp:2.4,pw:1,inc:1.1,d:'Vitesse du cluster x2.4 · tous les revenus +10%'},
 s:{n:'SOBRE',ic:'❄',sp:2,pw:1/1.5,inc:1.1,d:'Vitesse du cluster x2 · watts et chaleur du cluster ÷1.5 · tous les revenus +10%'},
 r:{n:'RENDEMENT',ic:'$',sp:1.7,pw:1,inc:1.25,d:'Vitesse du cluster x1.7 · tous les revenus +25%'}};
const GV_NM=[14,10,7,5,3,2,1.4,1];
const gvF=i=>{const g=S.v13.g[i];return g.v+g.s+g.r};
const gvTot=()=>[0,1,2,3].reduce((a,i)=>a+gvF(i),0);
const gvNom=f=>{const n=GV_NM[f]??.7**(f-GV_NM.length+1),d=x=>x<10?+x.toFixed(1):Math.round(x);return n>=1?n+' nm':n>=.1?d(n*10)+' Å':n>=1e-3?d(n*1e3)+' pm':'10^'+Math.floor(Math.log10(n))+' nm'};
const gvP=(i,k)=>Object.keys(GVO).reduce((m,o)=>m*GVO[o][k]**S.v13.g[i][o],1);
const gvSp=i=>gvP(i,'sp'),gvPw=i=>gvP(i,'pw');
const gvInc=()=>[0,1,2,3].reduce((m,i)=>m*gvP(i,'inc'),1);
// une regravure se présente à chaque fois que l'argent est multiplié par 10 environ
const gvCost=i=>1e16*10**i*1e4**gvF(i)*(ascR(8)?.5:1);
const gvPlein=i=>!!S.cl[i]&&S.cl[i].cores>=GV_CO&&S.cl[i].clock>=GV_CK;
function gvGrave(i,o,t){
  const c=gvCost(i);if(!gvPlein(i)||S.money<c)return false;
  S.money-=c;S.stat.dep+=c;S.v13.g[i][o]++;S.v13.g[i].o=o;const f=gvF(i);
  S.cl[i]={cores:ascR(1)?4:1,clock:0,t:t||S.cl[i].t||'cpu'};T.bugs=T.bugs.filter(b=>b.i!==i);T.seen[i]=S.cl[i].cores;T.gvFx={i,t:1};
  banner(`C${i+1} · ${gvNom(f)}`,CL_COL[i]);confetti();shake();sfx('event');note('◇',`C${i+1} regravé en ${gvNom(f)}, orientation ${GVO[o].n.toLowerCase()}`);gainXp(60+10*Math.min(f,20),'gravure');
  if(gvTot()===1)say('MAYA',`${gvNom(f)}. Il repart avec presque rien, mais chaque cœur vaut plus qu'avant. Et ça, même un tape-out ne l'efface pas.`);
  calc();renderShop(true);save();return true}
function gvChoix(i){
  if(!gvPlein(i))return;let t=S.cl[i].t||'cpu',o=S.v13.g[i].o||'v';const f=gvF(i);
  modal(`<h2 style="color:${CL_COL[i]}">◇ REGRAVER C${i+1}</h2><p><b style="color:var(--txt)">${gvNom(f)} → ${gvNom(f+1)}</b><br>Le cluster repart à ${ascR(1)?'4 cœurs':'1 cœur'} et 1 GHz, mais plus puissant. La finesse est définitive : elle survit aux tape-outs et aux Éveils.</p>
  <h5>ORIENTATION</h5><div class="types">${Object.entries(GVO).map(([k,x])=>`<button class="tcard au-b" data-go="${k}"><b>${x.ic} ${x.n}${S.v13.g[i][k]?` <small>déjà ${S.v13.g[i][k]}</small>`:''}</b><span>${x.d}</span></button>`).join('')}</div>
  <h5>ARCHITECTURE</h5><div class="au-g gv3">${Object.entries(TY).map(([k,x])=>`<button class="tcard au-b" data-gt="${k}" title="${x.d}"><b>${x.ic} ${x.n}</b></button>`).join('')}</div>
  <div class="row"><button class="bigbtn g" id="gvY">REGRAVER · ${$f(gvCost(i))}</button><button class="bigbtn n" onclick="closeModal()">PAS ENCORE</button></div>`,true);
  const B=$('#mbox'),maj=()=>{B.querySelectorAll('[data-go]').forEach(b=>{b.classList.toggle('on',b.dataset.go===o);b.setAttribute('aria-pressed',b.dataset.go===o)});B.querySelectorAll('[data-gt]').forEach(b=>{b.classList.toggle('on',b.dataset.gt===t);b.setAttribute('aria-pressed',b.dataset.gt===t)})};
  B.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{o=b.dataset.go;sfx('tick');maj()});B.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{t=b.dataset.gt;sfx('tick');maj()});maj();
  $('#gvY').onclick=()=>{closeModal();if(!gvGrave(i,o,t))sfx('no')}}
/* ---- cartes de l'onglet MATÉRIEL ---- */
const gvSig=()=>S.cl.map((c,i)=>+gvPlein(i)+gvF(i)*2).join()+S.v13.auto+ascR(5);
function gvCartes(){
  const l=S.cl.map((c,i)=>i).filter(gvPlein).sort((a,b)=>gvCost(a)-gvCost(b));
  return l.map(i=>`<div class="card gv" data-g="${i}" style="--c:${CL_COL[i]}"><div class="ic">◇</div><div><div class="t"><span class="tag" style="color:${CL_COL[i]}">C${i+1}</span>REGRAVER EN ${gvNom(gvF(i)+1)}</div><div class="d">Repart à zéro, plus puissant.</div><div class="e"></div></div><button class="buy">—</button></div>`).join('')
   +(l.length&&ascR(5)?`<button class="gv-auto ${S.v13.auto?'on':''}" data-gauto aria-pressed="${!!S.v13.auto}">◇ REGRAVURE AUTOMATIQUE : ${S.v13.auto?'OUI':'NON'}</button>`:'')}
function gvMaj(L){L.querySelectorAll('.card[data-g]').forEach(el=>{const c=gvCost(+el.dataset.g),b=el.lastElementChild;b.className='buy '+(c<=S.money?'ok':'');b.style.setProperty('--pg',clamp(S.money/c,0,1));b.textContent=$f(c);el.querySelector('.e').textContent=c>S.money&&T.rate>0&&(c-S.money)/T.rate<864e3?'⏳ '+dur((c-S.money)/T.rate):''})}
$('#list').addEventListener('click',e=>{
  if(e.target.closest('[data-gauto]')){S.v13.auto=S.v13.auto?0:1;sfx('tick');renderShop(true);return}
  const c=e.target.closest('[data-g]');if(!c||!e.target.closest('.buy'))return;const i=+c.dataset.g;S.money>=gvCost(i)?gvChoix(i):sfx('no')});
// une fois par seconde
function tickGv(){
  const i=S.cl.findIndex((c,i)=>gvPlein(i));if(i<0)return;
  if(!S.flags.t_gv){S.flags.t_gv=1;say('BRUNO',`Le cluster C${i+1} est plein. Avant, je t'aurais dit « c'est fini ». Mais j'ai une nouvelle machine : on peut le REGRAVER plus fin. Onglet MATÉRIEL, tout en haut.`);note('◇','Regravure disponible : onglet MATÉRIEL')}
  if(S.v13.auto&&ascR(5)&&!$('#modal').classList.contains('on')){const k=[0,1,2,3].filter(i=>gvPlein(i)&&gvCost(i)<=S.money).sort((a,b)=>gvCost(a)-gvCost(b))[0];if(k!==undefined)gvGrave(k,S.v13.g[k].o||'v')}}
ACH.push(['gv1','◇','Plus fin','Regraver un cluster',()=>gvTot()>=1],['gv4','💠','Quatre fois plus fin','Regraver les 4 clusters',()=>[0,1,2,3].every(i=>gvF(i)>0)],['gv20','🔬','Nanomètre par nanomètre','20 regravures',()=>gvTot()>=20],['gvA','⚛','Sous le nanomètre','Graver un cluster en ångströms',()=>[0,1,2,3].some(i=>gvF(i)>=GV_NM.length)]);
