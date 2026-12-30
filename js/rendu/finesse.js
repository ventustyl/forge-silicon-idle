/* rendu/finesse.js — aspect d'un cluster selon sa finesse de gravure */
'use strict';
const FINI=['#dfeaf0','#ffd84d','#ff9ad5','#8ff0ff','#c8a2ff','#ffffff'];
const finC=f=>FINI[(f-1)%FINI.length];
// cadre du die : des liserés dedans (4 finesses au plus) et des pistes qui circulent
function finDie(i,d,now){
  const f=gvF(i);if(!f)return;const c=finC(f);
  cx.strokeStyle=hexA(c,.55);cx.lineWidth=1;for(let k=0;k<Math.min(f,4);k++){const o=k?2+k*2.5:-6.5;rr(d.x+o,d.y+o,d.s-o*2,d.s-o*2,k?8:12);cx.stroke()}
  cx.strokeStyle=hexA(c,.28);cx.beginPath();const n=Math.min(4+f*2,16);for(let k=1;k<n;k++){const p=d.s*k/n;cx.moveTo(d.x+p,d.y+4);cx.lineTo(d.x+p,d.y+d.s-4);cx.moveTo(d.x+4,d.y+p);cx.lineTo(d.x+d.s-4,d.y+p)}cx.stroke();
  if(!S.lowfx){const q=(now/4000+i*.25)%1*4,s=Math.floor(q),t=(q-s)*d.s,P=[[t,0],[d.s,t],[d.s-t,d.s],[0,d.s-t]][s];cx.fillStyle=c;cx.shadowColor=c;cx.shadowBlur=12;cx.beginPath();cx.arc(d.x+P[0],d.y+P[1],2.5,0,7);cx.fill();cx.shadowBlur=0}
  if(T.gvFx&&T.gvFx.i===i){T.gvFx.t-=.02;if(T.gvFx.t<=0)T.gvFx=null;else{cx.fillStyle=hexA(c,T.gvFx.t*.6);rr(d.x,d.y,d.s,d.s,10);cx.fill()}}
}
// intérieur d'un cœur : de plus en plus de blocs, disposés selon l'architecture
function finCoeur(f,c,s,kind){
  const n=Math.min(3+Math.floor(f/2),6),w=s*.68,g=w/n;cx.fillStyle=hexA(finC(f),.5);
  for(let a=0;a<n;a++){if(kind==='gpu'){cx.fillRect(c.x-w/2+a*g+g*.2,c.y-s*.32,g*.55,s*.54);continue}
    for(let b=0;b<n;b++){const x=c.x-w/2+a*g+g*.5,y=c.y-s*.32+b*g*.8+g*.4;if(kind==='tpu'){cx.beginPath();cx.arc(x,y,g*.27,0,7);cx.fill()}else cx.fillRect(x-g*.3,y-g*.26,g*.6,g*.52)}}
}
