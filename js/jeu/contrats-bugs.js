/* jeu/contrats-bugs.js — contrats et bugs */
'use strict';
/* ---- contracts ---- */
const CT_DIFF=[['FACILE',.6,.6,'#3dffa0'],['NORMAL',1,1,'#ffd84d'],['DIFFICILE',1.7,2.2,'#ff4d5e']];
function ctTypes(){
  const t=[
    ()=>{const b=S.tokens;return{txt:g=>'Traiter '+fmt(g)+' tokens',goal:Math.max(40,Math.min(D.inRate,D.cap)*60*1.5),dur:60,val:()=>S.tokens-b,f:fmt}},
    ()=>{const b=S.clicks;return{txt:g=>'Faire '+Math.ceil(g)+' clics',goal:60,dur:40,val:()=>S.clicks-b,f:Math.floor}},
    ()=>{const b=S.run;return{txt:g=>'Gagner '+$f(g),goal:Math.max(20,D.base*60*1.6),dur:60,val:()=>S.run-b,f:$f}},
  ];
  if(S.chapter>=1)t.push(()=>{let k=0;return{txt:g=>'Rester sous 50°C pendant '+Math.ceil(g)+'s',goal:30,dur:75,val:()=>k,tick:dt=>{k=T.temp<50?k+dt:0},f:v=>Math.floor(v)+'s'}});
  if(S.chapter>=1)t.push(()=>{const b=S.perfect;return{txt:g=>'Réussir '+Math.ceil(g)+' overclocks PARFAITS',goal:6,dur:50,val:()=>S.perfect-b,f:Math.floor}});
  t.push(()=>{const b=S.orbs;return{txt:g=>'Attraper '+Math.ceil(g)+' bonus flottants',goal:2,dur:75,val:()=>S.orbs-b,f:Math.floor}});
  if(S.life>=30)t.push(()=>{const b=S.vipN||0;return{txt:g=>'Attraper '+Math.ceil(g)+' requêtes VIP ◆',goal:1,dur:80,val:()=>(S.vipN||0)-b,f:Math.floor}});
  if(S.chapter>=2)t.push(()=>{let k=0;return{txt:g=>'Tenir 95% de charge pendant '+Math.ceil(g)+'s',goal:20,dur:60,val:()=>k,tick:dt=>{k=T.util>.95?k+dt:0},f:v=>Math.floor(v)+'s'}});
  return t;
}
function newOffers(){
  const t=ctTypes();T.offers=CT_DIFF.filter((d,n)=>n<3||Math.random()<.25).map((d,n)=>{const ti=Math.floor(Math.random()*t.length),c=t[ti]();return{ti,d:n,txt:c.txt(c.goal*d[1])}});T.offerUntil=S.time+30;sfx('msg');
  if(!S.flags.t_offer){S.flags.t_offer=1;say('LINA',"Trois clients attendent dans le panneau de gauche. Facile, normal ou difficile : plus c'est dur, plus ça paie.")}
}
function pickOffer(n){const o=T.offers&&T.offers[n];if(!o)return;const t=ctTypes(),c=(t[o.ti]||t[0])(),d=CT_DIFF[o.d];c.goal*=d[1];c.txt=c.txt(c.goal);c.rw=d[2];c.dur*=1+.3*tl('n4');c.t=c.dur;T.ct=c;T.offers=null;sfx('buy')}
$('#ctOff').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)pickOffer(+b.dataset.o)});
function tickContract(dt){
  if(!T.ct){
    if(!T.offers&&S.life>=20&&S.time>=T.nextCt)newOffers();
    if(T.offers&&S.time>T.offerUntil){T.offers=null;T.nextCt=S.time+rnd(15,25)}
    $('#gCt').style.display=T.offers?'':'none';
    if(T.offers){$('#ctTxt').textContent='Choisis un contrat';$('#bCt').style.width=clamp((T.offerUntil-S.time)/30*100,0,100)+'%';$('#sCt').textContent='Les offres expirent dans '+Math.ceil(T.offerUntil-S.time)+'s';
      const sig=T.offers.map(o=>o.txt).join();if($('#ctOff').dataset.sig!==sig){$('#ctOff').dataset.sig=sig;$('#ctOff').innerHTML=T.offers.map((o,n)=>{const d=CT_DIFF[o.d];return`<button class="offer" data-o="${n}" style="--c:${d[3]}"><b>${d[0]}</b> · ${o.txt}<small>récompense ${$f(ctReward()*d[2])}</small></button>`}).join('')}}
    return}
  if($('#ctOff').dataset.sig){$('#ctOff').innerHTML='';$('#ctOff').dataset.sig=''}
  const c=T.ct;c.tick&&c.tick(dt);c.t-=dt;const v=c.val();
  if(v>=c.goal){
    const m=ctReward();earn(m);S.contracts++;v8Ct(1);if(c.rw>2)S.flags.hardct=1;if(c.rw>=4){S.flags.legct=1;setTimeout(spawnCrate,1000)}let extra='';
    if(S.chapter>=4&&Math.random()<.25){S.wafers++;S.waferLife++;extra=' + 1 ◈'}
    else if(Math.random()<.15){addBuff({id:'fren',label:'✨ FRÉNÉSIE x7',income:7,dur:15});extra=' + FRÉNÉSIE'}
    banner('CONTRAT REMPLI','#3dffa0');floats.push({x:W/2,y:H*.45,t:'+'+$f(m)+extra,life:1.6,c:'#3dffa0',s:20});burst(W/2,H*.4,60,'#3dffa0');sfx('event');
    T.ct=null;T.nextCt=S.time+rnd(15,30);
  }else if(c.t<=0){v8Ct(0);T.ct=null;T.nextCt=S.time+rnd(20,35);say('SYS','Contrat expiré. Le prochain arrive bientôt.')}
  if(T.ct){$('#gCt').style.display='';$('#ctTxt').textContent=c.txt;$('#bCt').style.width=clamp(v/c.goal*100,0,100)+'%';$('#sCt').textContent=c.f(v)+' / '+c.f(c.goal)+' · '+Math.ceil(c.t)+'s · récompense '+$f(ctReward())}
}

/* ---- bugs ---- */
function tickBugs(){
  if(S.chapter<1||S.time<T.nextBug)return;
  T.nextBug=S.time+rnd(25,60);
  if(T.bugs.length>=3)return;
  const free=[];S.cl.forEach((c,i)=>{for(let k=0;k<c.cores;k++)if(!T.bugs.some(b=>b.i===i&&b.k===k))free.push([i,k])});
  if(!free.length)return;const [i,k]=free[Math.floor(Math.random()*free.length)];
  T.bugs.push({i,k,t:S.time});sfx('bad');
  if(!S.flags.t_bug){S.flags.t_bug=1;say('MAYA',"Un BUG 🐞 a planté un cœur ! Il ne produit plus rien. Clique dessus pour l'écraser — ça rapporte.")}
}
function hitBug(x,y){
  for(let n=0;n<T.bugs.length;n++){const b=T.bugs[n];if(!L.dies||!L.dies[b.i])continue;const c=cell(b.i,b.k);
    if(Math.abs(x-c.x)<c.cs*.6&&Math.abs(y-c.y)<c.cs*.6){
      if(b.burn&&--b.hp>0){floats.push({x:c.x,y:c.y-10,t:'🔧 '+b.hp,life:.6,c:'#ffae3d',s:14});burst(c.x,c.y,10,'#ffae3d');sfx('click');return true}
      T.bugs.splice(n,1);if(b.burn)S.repairs++;else S.squash++;const v=Math.max(D.base*20,D.click*5)*(b.burn?.5:1);earn(v);
      floats.push({x:c.x,y:c.y-10,t:(b.burn?'RÉPARÉ +':'SQUASH +')+$f(v),life:1.2,c:'#3dffa0',s:15});burst(c.x,c.y,30,'#ff4d5e');sfx('gold');return true}}
  return false;
}
function burst(x,y,n,c){if(S.lowfx)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=rnd(0,7),v=rnd(80,320);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:rnd(.5,1.1),c})}}

