/* base/cadence.js — frein aux autoclickers : plafond de clics par seconde et cadence de robot */
'use strict';
/* Ne concerne que les clics du joueur : les clics automatiques du jeu appellent doClick directement.
   Les heures viennent de e.timeStamp (moment réel de l'appui), donc un jeu qui rame ne fausse pas la mesure. */
const CAD={max:15,n:40,part:.9,tol:5,pause:2000,vus:[],src:{souris:[],espace:[]},msg:{}};
// 90 % des 40 derniers intervalles à ±5 ms du médian : une main varie bien plus que ça
function cadRobot(l){
  if(l.length<=CAD.n)return false;
  const d=l.slice(1).map((t,i)=>t-l[i]),m=[...d].sort((a,b)=>a-b)[d.length>>1];
  return d.filter(x=>Math.abs(x-m)<=CAD.tol).length>=d.length*CAD.part;
}
// sous la puce, à l'écart des gains qui s'affichent au point de clic
function cadMsg(k,t,txt){if(t-(CAD.msg[k]??-1e9)<4000)return;CAD.msg[k]=t;floats.push({x:W/2,y:H*.68,t:txt,life:2,c:'#ffae3d',s:14})}
/* Appelée à chaque clic du joueur. Renvoie 0 = ignoré, 1 = normal, 2 = compté sans combo, critique ni PARFAIT.
   La répétition d'ESPACE maintenu est régulière par nature : elle compte dans le plafond, pas dans la cadence. */
function cadence(e,src){
  if(!e.isTrusted)return 0; // clic fabriqué par un script
  const t=e.timeStamp,l=CAD.src[src];
  if(!e.repeat){if(l.length&&t-l[l.length-1]>CAD.pause)l.length=0;l.push(t);if(l.length>CAD.n+1)l.shift()}
  CAD.vus=CAD.vus.filter(v=>t-v<1000);
  if(CAD.vus.length>=CAD.max){cadMsg('max',t,CAD.max+' CLICS PAR SECONDE MAXIMUM');return 0}
  CAD.vus.push(t);
  if(e.repeat||!cadRobot(l))return 1;
  cadMsg('robot',t,'🤖 CADENCE DE ROBOT : CLICS SANS BONUS');return 2;
}
