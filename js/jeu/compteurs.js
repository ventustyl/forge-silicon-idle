/* jeu/compteurs.js — compteurs à vie de la rubrique STATISTIQUES (affichage : interface/statistiques.js) */
'use strict';
/* Ils démarrent avec la V4 : sur une partie plus ancienne (anc = 1), la rubrique affiche depuis quand ils comptent.
   vie0 = argent gagné avant le run en cours au moment du démarrage ; son origine est inconnue. */
S.stat=Object.assign({t0:Date.now(),anc:S.time>0?1:0,vie0:Math.max(0,S.life-S.run),src:{pipe:0,click:0,bonus:0},dep:0,
  absN:0,absT:0,absG:0,autoN:0,clicMax:0,cps:0,bonN:0,ctKo:0,ev:{},raid:{n:0,ok:0,ko:0,vol:0},
  wh:0,perdus:0,tZone:0,tBride:0,tBrown:0,tMax:22,argMax:0,coeurs:0,ghz:0,tok:0,w:0,
  sess:0,sessMax:0,jours:{},h:Array(24).fill(0),runs:[]},S.stat||{});
const jourCle=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// d'où vient l'argent du run en cours
const srcRun=()=>{const p=Math.max(0,S.src.pipe),c=Math.max(0,S.src.click);return{pipe:p,click:c,bonus:Math.max(0,S.run-p-c)}};
// appelée une fois par seconde par la boucle principale
function statTick(dt){
  const s=S.stat,d=new Date(),k=jourCle(d);
  if(T.sess===undefined){T.sess=0;T.statC=S.clicks;s.sess++}
  T.sess+=dt;s.sessMax=Math.max(s.sessMax,T.sess);
  const c=Math.max(0,S.clicks-T.statC);T.statC=S.clicks;s.cps=Math.max(s.cps,c/dt);
  if(!s.jours[k]){s.jours[k]=[0,0];const l=Object.keys(s.jours).sort();while(l.length>120)delete s.jours[l.shift()]}
  s.jours[k][0]+=dt;s.jours[k][1]+=c;s.h[d.getHours()]+=dt;
  s.wh+=Math.min(D.draw,D.psuCap)*dt/3600;
  if(D.zone)s.tZone+=dt;if(D.thr<1)s.tBride+=dt;if(D.brown<1)s.tBrown+=dt;
  s.tMax=Math.max(s.tMax,T.temp);s.argMax=Math.max(s.argMax,S.money);s.coeurs=Math.max(s.coeurs,totCores());
  s.ghz=Math.max(s.ghz,maxGhz());s.tok=Math.max(s.tok,Math.min(D.inRate,D.cap));s.w=Math.max(s.w,Math.min(D.draw,D.psuCap));
}
// juste avant un tape-out (t) ou un Éveil (e) : le run est ajouté à l'historique
function statRun(k,g){const a=S.rs0||{t:S.time,clicks:S.clicks};
  S.stat.runs.push({k,g,n:S.tapeouts+1,t:Math.max(0,S.time-a.t),v:S.run,c:Math.max(0,S.clicks-a.clicks),x:S.chal,d:Date.now()});if(S.stat.runs.length>100)S.stat.runs.shift()}
function statSources(){const r=srcRun();for(const k in r)S.stat.src[k]+=r[k]}
