/* base/outils.js — raccourcis DOM, hasard, format des nombres */
'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
var SCI=0;
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){
  if(!isFinite(n))return'∞';
  const a=Math.abs(n);
  if(a<1000)return a<10?n.toFixed(2):a<100?n.toFixed(1):Math.floor(n)+'';
  const e=Math.floor(Math.log10(a)/3);
  if(SCI&&a>=1e6)return n.toExponential(2).replace('e+','e');
  return e<SUF.length?(n/1000**e).toFixed(2)+SUF[e]:n.toExponential(2);
}
const $f=n=>'$'+fmt(n);
const dur=s=>s<60?Math.ceil(s)+'s':s<3600?Math.ceil(s/60)+'min':s<864e3?(s/3600).toFixed(1)+'h':'∞';

