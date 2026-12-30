/* base/economie.js — calcul des revenus, achats */
'use strict';
/* ================= ECONOMY ================= */
let D={};
function calc(){
  const d={};
  const SY=synergies(),syM=k=>SY.reduce((m,s)=>m*(s[k]||1),1);d.syn=SY;
  d.mult=wafMul()*(1+.02*achCount())*(1+.01*S.perm)*(1+.2*R('price'))*synMul()*(S.choice.army==='a'?1.25:1)*syM('inc')*(S.trial==='free'?1.2:1)*Object.keys(S.affDone).reduce((m,k)=>m*(['BRUNO','LINA','KRELL','NEURON','ECHO'].includes(k)?1.1:1.04),1)*(achCount()>=45?1.5:1)*(S.choice.kill==='a'?1.15:1)*(1+.2*spR('storm'))*(car(20)==='a'?1.25:1)*(car(25)==='a'?1.2:1)*v8Mult()*v9Mult()*tmul('inc')*buff('income');
  d.mult*=v10Inc()*v11Mul('inc')*gvInc()*ascInc()*ascM('inc');
  d.priceBase=.1*1.25**S.lv.billing*1.5**msN(S.lv.billing)*(S.choice.mom==='a'?1.1:1); d.price=d.priceBase*d.mult;
  d.tpr=2+S.lv.tokenizer;
  d.reqBase=.5*1.2**S.lv.uplink*2**msN(S.lv.uplink); d.req=d.reqBase*buff('demand')*(1+.15*spR('rush'))*(car(6)==='a'?1.15:1)*(S.choice.data==='a'?.85:S.choice.data==='b'?1.1:1)*(S.chal==='thin'?.5:1)*(S.trial==='fine'?1.2:1)*(S.qFork.lina===0?1.1:1)*(S.choice.mom==='b'?1.1:1);
  d.req*=v10Req()*v11Mul('req')*tmul('req')*ascM('req');
  d.buffer=30*1.5**S.lv.memory*2**msN(S.lv.memory);
  d.coolCap=60*1.27**S.lv.cooling*2**msN(S.lv.cooling)*(1+.2*spR('flood'))*(car(6)==='b'?1.2:1)*(1+.25*R('diamond'))*(S.chapter>=5?3:1)*(S.choice.net==='a'?1.2:1)*(S.qDone.bruno?(S.qFork.bruno===0?1.25:1.15):1)*buff('cool');
  d.psuCap=50*1.27**S.lv.psu*2**msN(S.lv.psu)*(1+.25*R('diamond'))*(1+.25*spR('blackout'))*(T.sp&&T.sp.k==='blackout'?.15+.85*T.sp.c/100:1);
  d.coolCap*=v10Cool()*v11Mul('cool')*tmul('cool');d.psuCap*=v10Psu()*v11Mul('psu')*tmul('psu')*ascM('psu');
  d.thr=T.temp>80?clamp(1-(T.temp-80)/20,.2,1):1;
  let cap=0,draw=10,heat=10,g=0;
  const od=buff('clock');
  S.cl.forEach((c,i)=>{const e=ghz(i)*d.thr,n=c.cores-T.bugs.filter(b=>b.i===i).length,k=ty(i),w=c.cores*6*e**1.5*CL_POW[i]*k.pw*gvPw(i);
    cap+=n*e*od*1.5*CL_SPEED[i]*gvSp(i)*k.sp*1.25**Math.floor(c.cores/4);draw+=w;heat+=w*k.ht;g+=e*od});
  d.avgGhz=g/S.cl.length;
  d.zone=T.temp>=(tl('i5')?68:72)&&T.temp<80;cap*=(1+.12*S.lv.memory)*(1+.15*spR('meteor'))*(car(10)==='a'?1.15:1)*(1+.3*R('litho'))*(S.choice.net==='b'?1.2:1)*syM('cap')*(d.zone?zoneF():1);
  d.brown=Math.min(1,d.psuCap/draw);
  d.cap=cap*d.brown*v11Mul('cap')*tmul('cap'); d.draw=draw;
  d.target=22+60*Math.min(draw,d.psuCap)*(heat/draw)/d.coolCap*buff('heat')*(S.chal==='hot'?2:1)*syM('heat')*tmul('heat')*ascM('heat');
  d.inRate=d.req*d.tpr;
  d.income=Math.min(d.inRate,d.cap)*d.price;d.base=Math.min(d.reqBase*d.tpr,d.cap)*d.price/buff("income");
  d.click=(d.tpr*d.price*3+.04*d.income)*2**R('finger')*buff('click')*(S.choice.kill==='b'?2:1)*(car(3)==='a'?1.3:1)*(car(25)==='b'?1.5:1)*v9Click()*v10Click()*v11Mul('click')*tmul('click')*ascM('click');
  D=d;
}
const zoneF=()=>(tl('i5')?1.25:1.15)*(tl('i12')?2:1); // bonus de la zone critique
function earn(v){S.money+=v;S.run+=v;S.life+=v;T.earnAcc+=v}

function upCost(u,i,l){return(u.cost?u.cost(l):u.base*u.g**l*(u.per?CL_F[i]:1))*tmul('cost')*ascM('cost')}
function upLvl(u,i){return u.get?u.get(i):S.lv[u.id]}
function upInc(u,i){u.inc?u.inc(i):S.lv[u.id]++}
function batch(u,i){ // returns {n,cost} for current buy mode
  const l=upLvl(u,i),max=u.max??1e9,lim=S.mode<0?pLim(u,l):S.mode||1000;let n=0,c=0;
  while(n<lim&&l+n<max){const k=upCost(u,i,l+n);if(S.mode===0&&c+k>S.money)break;c+=k;n++}
  if(n===0&&l<max)return{n:1,cost:upCost(u,i,l)}; // MAX mode, unaffordable: show next level
  return{n,cost:c};
}
function buy(u,i,silent){T.lastBuy=S.time;
  if(u.id==='cluster'&&S.chal==='nocl'){if(!silent){sfx('no');floats.push({x:W/2,y:H*.4,t:'DÉFI MONOLITHE : PAS DE CLUSTER',life:1.2,c:'#ff4d5e',s:13})}return false}
  const b=batch(u,i);if(!b.n||b.cost>S.money)return false;
  const before=u.id==='cores'?S.cl[i].cores:0,lv0=MSU[u.id]?S.lv[u.id]:0;
  for(let k=0;k<b.n;k++){const c=upCost(u,i,upLvl(u,i));if(c>S.money)break;S.money-=c;S.stat.dep+=c;upInc(u,i);S.buys=(S.buys||0)+1}
  if(u.id==='cores'&&Math.floor(S.cl[i].cores/4)>Math.floor(before/4)){banner(`C${i+1} ★ PALIER x1.25`,'#ffd84d');sfx('ach');const d=L.dies&&L.dies[i];if(d)burst(d.x+d.s/2,d.y+d.s/2,50,CL_COL[i])}
  if(!silent){sfx('buy');if(u.id==='cluster'){banner('NOUVEAU CLUSTER C'+S.cl.length+' · '+ty(S.cl.length-1).n,CL_COL[S.cl.length-1]);shake();sfx('event')}}
  msCheck(u.id,lv0);calc();renderShop();return true;
}
// ROI: steady-state income (temperature settled) with and without one more level.
// ponytail: ignores clicks/buffs changing; good enough to rank purchases.
function steadyIncome(){const t=T.temp;for(let k=0;k<4;k++){calc();T.temp=D.target}calc();const v=D.income;T.temp=t;return v}
function gainOf(u,i,base){const lv={...S.lv},cl=S.cl.map(c=>({...c}));upInc(u,i);const v=steadyIncome()-base;S.lv=lv;S.cl=cl;return v}
function rdCost(r){return Math.ceil(r.c*r.g**R(r.id))}
function waferGain(){return asc().n?0:Math.floor(Math.sqrt(S.run/1e6))}

