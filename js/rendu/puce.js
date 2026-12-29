/* rendu/puce.js — canvas principal et contrôles */
'use strict';
/* ================= CANVAS ================= */
const cv=$('#cv'),cx=cv.getContext('2d');let W=0,H=0,dpr=1;const L={};
// Glow (shadowBlur) is the main GPU cost: in reduced-effects mode every blur written on this context becomes 0.
{const sb=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');
 Object.defineProperty(cx,'shadowBlur',{get(){return sb.get.call(this)},set(v){sb.set.call(this,S.lowfx?0:v)}})}
const pcap=()=>S.lowfx?150:450;
const TOUCH=matchMedia('(pointer: coarse)').matches;
function resize(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);
const parts=[],floats=[],rings=[],sparks=[],heatP=[],foes=[],flash=[[],[],[],[]];
function P(x,y,tx,ty,c,sp,stage,extra){return{x0:x,y0:y,x,y,tx,ty,c,t:0,sp,stage,...extra}}
function layout(){
  L.bill={x:W/2,y:26};
  const showNext=S.chapter>=3&&S.cl.length<4?1:0,n=S.cl.length+showNext;
  const top=78,bot=H*.56,gap=14;
  const size=Math.max(60,Math.min((W-30-gap*(n-1))/n,bot-top,230));
  const x0=W/2-(n*size+(n-1)*gap)/2;
  L.dies=[];for(let i=0;i<n;i++)L.dies.push({x:x0+i*(size+gap),y:top+(bot-top-size)/2,s:size,ghost:i>=S.cl.length});
  L.buf={x:W/2-Math.min(W*.4,220),y:bot+14,w:Math.min(W*.8,440),h:12};
  L.tok={x:W/2,y:H*.73};L.users={x:W/2,y:H-26,w:Math.min(W*.85,420)};
}
function cell(i,k){const d=L.dies[i],pad=d.s*.08,cs=(d.s-pad*2)/4;return{x:d.x+pad+(k%4)*cs+cs/2,y:d.y+pad+Math.floor(k/4)*cs+cs/2,cs}}
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect(x,y,w,h,r)}
let visAcc=0;
function draw(dt,now){
  layout();cx.clearRect(0,0,W,H);
  drawDecor(dt,now);v8Sky();
  // grid
  cx.strokeStyle='rgba(57,214,255,.045)';cx.lineWidth=1;cx.beginPath();
  for(let x=(now/80)%40;x<W;x+=40){cx.moveTo(x,0);cx.lineTo(x,H)}for(let y=0;y<H;y+=40){cx.moveTo(0,y);cx.lineTo(W,y)}cx.stroke();
  // heat glow
  if(T.temp>55){const a=clamp((T.temp-55)/40,0,.55)*(T.temp>82&&!S.lowfx?.75+.25*Math.sin(now/90):1);const g=cx.createRadialGradient(W/2,H*.35,10,W/2,H*.35,W*.7);g.addColorStop(0,`rgba(255,60,40,${a})`);g.addColorStop(1,'rgba(255,60,40,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  if(S.chapter>=5){cx.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<60;i++){const x=(i*137.5+now/200*(1+i%3))%W,y=(i*91.3)%H;cx.fillRect(x,y,1,1)}}
  // vignette
  {const g=cx.createRadialGradient(W/2,H*.45,Math.min(W,H)*.3,W/2,H*.45,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  // heat exhaust vent (right edge)
  if(W>=560){const vx=W-34,vy=78,vh=H*.56-78,hot=clamp((T.temp-22)/70,0,1);
    rr(vx,vy,24,vh,6);cx.fillStyle='#070c0e';cx.fill();cx.strokeStyle='#1d2a30';cx.lineWidth=1;cx.stroke();
    for(let y=vy+6;y<vy+vh-4;y+=7){const w=.5+.5*Math.sin(y*.15-now/(260-hot*180));cx.fillStyle=`rgba(${Math.round(57+198*hot)},${Math.round(214-140*hot)},${Math.round(255-200*hot)},${.15+.55*hot*w})`;cx.fillRect(vx+4,y,16,3)}
    cx.save();cx.translate(vx+12,vy-8);cx.font='600 9px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#39d6ff';cx.fillText('HEAT',0,0);cx.restore()}
  // traces (static + flowing data)
  const traces=()=>{cx.beginPath();cx.moveTo(L.users.x,L.users.y-12);cx.lineTo(L.tok.x,L.tok.y+18);cx.moveTo(L.tok.x,L.tok.y-18);cx.lineTo(L.tok.x,L.buf.y+L.buf.h);
    for(const d of L.dies){if(d.ghost)continue;cx.moveTo(L.tok.x,L.buf.y);cx.lineTo(d.x+d.s/2,L.buf.y-6);cx.lineTo(d.x+d.s/2,d.y+d.s);cx.moveTo(d.x+d.s/2,d.y);cx.lineTo(d.x+d.s/2,52);cx.lineTo(L.bill.x,52)}};
  cx.strokeStyle='rgba(57,214,255,.18)';cx.lineWidth=3;traces();cx.stroke();
  cx.setLineDash([4,14]);cx.lineDashOffset=now/(40/(1+T.util*2));cx.strokeStyle=`rgba(57,214,255,${.25+.4*T.util})`;cx.lineWidth=2;traces();cx.stroke();cx.setLineDash([]);cx.lineDashOffset=0;
  // billing
  cx.font='700 12px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';
  const bt='BILLING  $'+fmt(D.price)+' /TOK',bw=cx.measureText(bt).width+30;
  cx.shadowColor='#3dffa0';cx.shadowBlur=6+18*T.billGlow;
  rr(L.bill.x-bw/2,L.bill.y-14,bw,28,14);cx.fillStyle='#071a10';cx.fill();cx.strokeStyle='#3dffa0';cx.lineWidth=1.5+T.billGlow;cx.stroke();cx.shadowBlur=0;cx.fillStyle='#3dffa0';cx.fillText(bt,L.bill.x,L.bill.y);
  // dies
  const brownFlick=D.brown<1&&Math.random()<.15;
  L.dies.forEach((d,i)=>{
    const col=CL_COL[i];
    cx.font='600 10px JetBrains Mono';cx.fillStyle=d.ghost?'#4b5d64':col;cx.textAlign='left';
    cx.fillText(d.ghost?(d.s<150?'🔒 ':'🔒 C'+(i+1)+'  ')+$f(CL_COST[i]):d.s<150?'C'+(i+1)+'·'+ty(i).n+' '+S.cl[i].cores+'c':'C'+(i+1)+' · '+ty(i).n+' · '+S.cl[i].cores+' CŒURS · '+ghz(i).toFixed(2)+'GHz',d.x,d.y-10);
    if(!d.ghost){ // gold package pins
      const np=12,ps=d.s/np;cx.fillStyle='rgba(201,162,74,.6)';
      for(let p=1;p<np-1;p++){const o=ps*p+ps*.3,w=ps*.4;cx.fillRect(d.x+o,d.y-5,w,4);cx.fillRect(d.x+o,d.y+d.s+1,w,4);cx.fillRect(d.x-5,d.y+o,4,w);cx.fillRect(d.x+d.s+1,d.y+o,4,w)}
      cx.shadowColor=col;cx.shadowBlur=8+22*T.util;
    }
    rr(d.x,d.y,d.s,d.s,10);
    if(d.ghost)cx.fillStyle='rgba(10,16,19,.4)';else{const g=cx.createLinearGradient(d.x,d.y,d.x+d.s,d.y+d.s);g.addColorStop(0,hexA(col,.13));g.addColorStop(.5,'rgba(10,18,20,.92)');g.addColorStop(1,'rgba(6,10,12,.95)');cx.fillStyle=g}
    cx.fill();cx.shadowBlur=0;
    if(!d.ghost){ // notch + engraving + inner bezel
      cx.fillStyle=hexA(col,.5);cx.beginPath();cx.moveTo(d.x+6,d.y+6);cx.lineTo(d.x+16,d.y+6);cx.lineTo(d.x+6,d.y+16);cx.fill();
      cx.strokeStyle=hexA(col,.12);cx.lineWidth=1;rr(d.x+4,d.y+4,d.s-8,d.s-8,7);cx.stroke();
      if(d.s>110){cx.font='600 8px JetBrains Mono';cx.textAlign='right';cx.fillStyle=hexA(col,.3);cx.fillText((S.chipName||'NEURON-'+S.tapeouts).toUpperCase()+' · GEN'+(i+1),d.x+d.s-8,d.y+d.s-7);cx.textAlign='left'}
      // heat shimmer
      if(T.temp>55&&Math.random()<dt*(T.temp-50)*.25)heatP.push({x:d.x+rnd(.1,.9)*d.s,y:d.y,life:1,ph:rnd(0,7)});
    }
    rr(d.x,d.y,d.s,d.s,10);cx.setLineDash(d.ghost?[5,5]:[]);cx.strokeStyle=d.ghost?'#2a3a40':(T.temp>82?`rgba(255,77,94,${.5+.5*Math.sin(now/100)})`:col+'88');cx.lineWidth=1.5;cx.stroke();cx.setLineDash([]);
    if(d.ghost)return;
    const cores=S.cl[i].cores;
    if(T.seen[i]===undefined||cores<T.seen[i])T.seen[i]=cores;
    for(;T.seen[i]<cores;T.seen[i]++){T.pop[i][T.seen[i]]=1;const c=cell(i,T.seen[i]);burst(c.x,c.y,14,col)}
    for(let k=0;k<16;k++){
      const c=cell(i,k),own=k<cores,pop=T.pop[i][k]=Math.max(0,(T.pop[i][k]||0)-dt*2.5),s=c.cs*.82*(1+pop*.5*Math.sin(pop*Math.PI));
      const bug=own&&T.bugs.find(b=>b.i===i&&b.k===k);
      if(bug){
        cx.fillStyle=`rgba(255,77,94,${.35+.25*Math.sin(now/150)})`;rr(c.x-s/2,c.y-s/2,s,s,4);cx.fill();cx.strokeStyle='#ff4d5e';cx.lineWidth=1.5;cx.stroke();
        cx.font=`${Math.floor(s*.55)}px sans-serif`;cx.textAlign='center';cx.fillText(bug.burn?'🔥':'🐞',c.x+Math.sin(now/90)*2,c.y+Math.cos(now/120)*2);
      }else if(own){
        const f=flash[i][k]=Math.max(0,(flash[i][k]||0)-dt*3);
        const base=.25+.25*T.util+f*.6;
        if(f>.05){cx.shadowColor=col;cx.shadowBlur=18*f}
        cx.fillStyle=brownFlick?'#111':pop>0?hexA('#ffffff',.5+pop*.5):hexA(col,base);rr(c.x-s/2,c.y-s/2,s,s,4);cx.fill();cx.shadowBlur=0;
        cx.fillStyle=hexA('#ffffff',.07+f*.25);cx.fillRect(c.x-s/2+2,c.y-s/2+2,s-4,s*.18); // top sheen
        cx.strokeStyle=hexA(col,.6+f*.4);cx.lineWidth=1;cx.stroke();
        // inner detail depends on architecture: CPU 2x2 blocks, GPU shader stripes, TPU systolic dot matrix
        cx.fillStyle=hexA('#000000',.35);const q=s*.18,kind=S.cl[i].t||'cpu';
        if(kind==='gpu'){for(let a=0;a<4;a++)cx.fillRect(c.x-s*.32+a*s*.17,c.y-s*.3,s*.1,s*.5)}
        else if(kind==='tpu'){for(let a=0;a<3;a++)for(let b=0;b<3;b++){cx.beginPath();cx.arc(c.x-s*.22+a*s*.22,c.y-s*.2+b*s*.17,s*.055,0,7);cx.fill()}}
        else for(let a=0;a<2;a++)for(let b=0;b<2;b++)cx.fillRect(c.x-s*.3+a*s*.32,c.y-s*.32+b*s*.3,q*1.3,q);
        cx.fillStyle=hexA(col,.9);cx.fillRect(c.x-s*.35,c.y+s*.28,s*.7*(.3+.7*T.util),2);
      }else if(k===cores){cx.strokeStyle='#2a3a40';cx.setLineDash([3,3]);rr(c.x-s/2,c.y-s/2,s,s,4);cx.stroke();cx.setLineDash([]);cx.fillStyle='#4b5d64';cx.textAlign='center';cx.font='16px JetBrains Mono';cx.fillText('+',c.x,c.y)}
    }
  });
  // overclock rhythm ring: closes on the target circle every BEAT; bright while in the PARFAIT window
  if(S.chapter>=1&&S.chal!=='noclick'&&L.dies[0]&&!L.dies[0].ghost){const d=L.dies[0],mx=d.x+d.s/2,my=d.y+d.s/2,base=d.s*.72,ph=beatPh(),hit=inBeat();
    cx.strokeStyle=hexA('#39d6ff',.2);cx.lineWidth=1.5;cx.setLineDash([4,6]);cx.beginPath();cx.arc(mx,my,base,0,7);cx.stroke();cx.setLineDash([]);
    cx.strokeStyle=hexA('#39d6ff',hit?.95:.15+.5*ph);cx.lineWidth=hit?4:2;cx.beginPath();cx.arc(mx,my,ph<.03?base:base+d.s*.55*(1-ph),0,7);cx.stroke();
    if(T.pstreak>1){cx.font='800 11px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#39d6ff';cx.fillText('♪ x'+T.pstreak,mx,d.y+d.s+22)}}
  // lightning arcs during overdrive / frenzy
  if(!S.lowfx&&(buff('clock')>1||buff('income')>1)&&Math.random()<.7){
    const i=Math.floor(Math.random()*S.cl.length),n=S.cl[i].cores;
    if(n>1){const a=cell(i,Math.floor(Math.random()*n)),b=cell(i,Math.floor(Math.random()*n));
      cx.strokeStyle=buff('clock')>1?'#ffe2a8':'#fff6c4';cx.shadowColor=CL_COL[i];cx.shadowBlur=12;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(a.x,a.y);
      for(let s=1;s<=5;s++){const t=s/5;cx.lineTo(a.x+(b.x-a.x)*t+(s<5?rnd(-8,8):0),a.y+(b.y-a.y)*t+(s<5?rnd(-8,8):0))}cx.stroke();cx.shadowBlur=0}
  }
  // buffer
  const fill=clamp(T.queue/D.buffer,0,1),segs=24,sw=L.buf.w/segs;
  for(let k=0;k<segs;k++){const on=k/segs<fill;cx.fillStyle=on?(T.dropping>0?'#ff4d5e':'#ffae3d'):'#141f24';cx.fillRect(L.buf.x+k*sw+1,L.buf.y,sw-2,L.buf.h)}
  // tokenizer
  if(S.chapter>=2||S.lv.tokenizer){cx.font='600 11px JetBrains Mono';cx.textAlign='center';const tt='TOKENIZER  1 req → '+D.tpr+' tok',tw=cx.measureText(tt).width+24;
    rr(L.tok.x-tw/2,L.tok.y-14,tw,28,6);cx.fillStyle='#1a1206';cx.fill();cx.strokeStyle='#ffae3d';cx.stroke();cx.fillStyle='#ffae3d';cx.fillText(tt,L.tok.x,L.tok.y)}
  else{cx.beginPath();cx.arc(L.tok.x,L.tok.y,8,0,7);cx.fillStyle='#ffae3d55';cx.fill()}
  // users
  rr(L.users.x-L.users.w/2,L.users.y-14,L.users.w,28,8);cx.fillStyle='#06101a';cx.fill();cx.strokeStyle='#39d6ff';cx.lineWidth=1.5;cx.stroke();
  cx.fillStyle='#39d6ff';cx.font='700 12px JetBrains Mono';cx.textAlign='left';cx.fillText('USERS',L.users.x-L.users.w/2+12,L.users.y);
  cx.textAlign='right';cx.fillText(fmt(D.req)+' REQ/S',L.users.x+L.users.w/2-12,L.users.y);
  // fans (spin faster with cooling level and temperature)
  const fs=S.lv.cooling*.6+2+T.temp/15+(T.fanBoost||0)*25;T.fanBoost=Math.max(0,(T.fanBoost||0)-dt);for(const [fx,fy] of fanPos()){cx.save();cx.translate(fx,fy);
    rr(-17,-17,34,34,5);cx.fillStyle='#071014';cx.fill();cx.strokeStyle='#39d6ff55';cx.lineWidth=1;cx.stroke();
    for(const [a,b] of [[-13,-13],[13,-13],[-13,13],[13,13]]){cx.beginPath();cx.arc(a,b,1.5,0,7);cx.fillStyle='#39d6ff88';cx.fill()}
    cx.strokeStyle='#39d6ff99';cx.beginPath();cx.arc(0,0,14,0,7);cx.stroke();cx.rotate(now/1000*fs);
    for(let b=0;b<7;b++){cx.rotate(Math.PI*2/7);cx.beginPath();cx.moveTo(2,0);cx.quadraticCurveTo(8,-6,13,-2);cx.quadraticCurveTo(8,1,2,0);cx.fillStyle=T.temp>82?'#ff4d5e99':'#39d6ffaa';cx.fill()}
    cx.beginPath();cx.arc(0,0,3,0,7);cx.fillStyle='#39d6ff';cx.fill();cx.restore()}
  // space key indicator
  if(W>=600&&!TOUCH){const kw=96,kx=12+kw/2,ky=26;cx.save();cx.translate(0,T.keyFlash*2);rr(kx-kw/2,ky-10,kw,20,5);cx.fillStyle=T.keyFlash>0?hexA('#3dffa0',.25+T.keyFlash*.4):'rgba(15,24,28,.8)';cx.fill();
    cx.strokeStyle=hexA('#3dffa0',.25+T.keyFlash*.75);cx.lineWidth=1;cx.stroke();cx.font='600 9px JetBrains Mono';cx.textAlign='center';cx.fillStyle=hexA('#cfe3e6',.45+T.keyFlash*.55);cx.fillText('␣ ESPACE',kx,ky+1);cx.restore()}
  // heat shimmer particles
  for(let k=heatP.length-1;k>=0;k--){const p=heatP[k];p.y-=dt*40;p.life-=dt*.9;if(p.life<=0){heatP.splice(k,1);continue}
    cx.fillStyle=`rgba(255,${Math.round(120+80*p.life)},60,${p.life*.5})`;cx.beginPath();cx.arc(p.x+Math.sin(p.ph+now/200)*4,p.y,1.5+2*(1-p.life),0,7);cx.fill()}
  drawOverheat(dt,now);drawVip(now);drawSP(dt,now);drawV8(dt,now);drawV9(dt,now);drawV10(dt,now);
  // status overlays
  cx.textAlign='center';cx.font='800 13px JetBrains Mono';
  if(D.thr<1){cx.fillStyle=`rgba(255,77,94,${.6+.4*Math.sin(now/120)})`;cx.fillText('⚠ BRIDAGE THERMIQUE',W/2,62)}
  else if(D.brown<1){cx.fillStyle=`rgba(255,216,77,${.6+.4*Math.sin(now/120)})`;cx.fillText('⚠ BROWNOUT',W/2,62)}

  // spawn visuals
  visAcc+=dt*Math.min(14,D.req*(D.cap>0?1:0)+.3);
  while(visAcc>=1){visAcc--;if(parts.length<pcap())parts.push(P(L.users.x+rnd(-.4,.4)*L.users.w,L.users.y,L.tok.x,L.tok.y,'#39d6ff',.9+Math.random()*.4,'req'))}
  // particles
  for(let p=parts.length-1;p>=0;p--){
    const q=parts[p];q.t+=dt*q.sp;const e=q.t<1?q.t:1;
    q.x=q.x0+(q.tx-q.x0)*e+Math.sin(e*Math.PI)*(q.wob||0);q.y=q.y0+(q.ty-q.y0)*(e*e*(3-2*e));
    cx.fillStyle=q.c;cx.shadowColor=q.c;cx.shadowBlur=8;
    if(q.stage==='bill'){cx.fillRect(q.x-2,q.y-5,4,10)}else{cx.beginPath();cx.arc(q.x,q.y,q.stage==='tok'?2.5:3.2,0,7);cx.fill()}
    cx.shadowBlur=0;
    if(q.t>=1){
      parts.splice(p,1);
      if(q.stage==='req'){
        const n=Math.min(D.tpr,6);
        for(let k=0;k<n&&parts.length<pcap();k++){
          const i=pickCluster(),kc=Math.floor(Math.random()*S.cl[i].cores),c=cell(i,kc);
          const drop=T.dropping>0&&Math.random()<.35;
          parts.push(P(L.tok.x,L.tok.y,drop?L.buf.x+Math.random()*L.buf.w:c.x,drop?L.buf.y:c.y,drop?'#ff4d5e':'#ffae3d',1.2+Math.random()*.6,drop?'drop':'tok',{wob:rnd(-30,30),i,k:kc}));
        }
      }else if(q.stage==='tok'){flash[q.i][q.k]=1;if(Math.random()<.35&&parts.length<pcap()){const d=L.dies[q.i];parts.push(P(q.x,d.y,L.bill.x+rnd(-20,20),L.bill.y+12,'#3dffa0',1.1,'bill',{wob:rnd(-10,10)}))}}
      else if(q.stage==='drop'){sparks.push({x:q.x,y:q.y,vx:rnd(-40,40),vy:rnd(20,80),life:.6,c:'#ff4d5e'})}
      else if(q.stage==='bill'){T.billGlow=Math.min(1,T.billGlow+.3);if(Math.random()<.4)floats.push({x:L.bill.x+rnd(-60,60),y:L.bill.y+18,t:'$',life:.6,c:'#3dffa0',s:12})}
    }
  }
  // raid packets
  for(const f of foes)if(f.boss){ // boss: polygon (6 sides bot, 8 swarm, 4 shield), glowing eye, HP bar
    const B=BOSS[f.kind]||BOSS.bot,r=34,sh=f.hit?rnd(-3,3):0,sides=f.kind==='swarm'?8:f.kind==='shield'?4:6;f.hit=Math.max(0,(f.hit||0)-dt*4);
    cx.save();cx.translate(f.x+sh,f.y);cx.shadowColor=B.c;cx.shadowBlur=24;
    cx.beginPath();for(let k=0;k<sides;k++){const a=k*Math.PI*2/sides+now/1500;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.fillStyle=f.hit>0?hexA(B.c,.35):'#0d0608';cx.fill();cx.strokeStyle=B.c;cx.lineWidth=3;cx.stroke();cx.shadowBlur=0;
    cx.beginPath();cx.arc(0,0,9,0,7);cx.fillStyle=hexA(B.c,.6+.4*Math.sin(now/100));cx.fill();
    if(shielded(f)){cx.strokeStyle=hexA('#39d6ff',.75);cx.lineWidth=4;cx.beginPath();cx.arc(0,0,r+12,0,7);cx.stroke();cx.fillStyle=hexA('#39d6ff',.12);cx.fill()}
    cx.fillStyle='#120608';cx.fillRect(-36,-50,72,7);cx.fillStyle=B.c;cx.fillRect(-36,-50,72*f.hp/f.hpMax,7);
    cx.font='800 10px JetBrains Mono';cx.textAlign='center';cx.fillStyle=B.c;cx.fillText(B.n+(shielded(f)?' 🛡':''),0,-58);cx.restore()}
  for(const f of foes.filter(f=>!f.boss)){const a=Math.atan2(f.vy,f.vx),r=11+Math.sin(now/120+f.ph)*1.5;
    cx.strokeStyle='rgba(255,77,94,.35)';cx.lineWidth=3;cx.beginPath();cx.moveTo(f.x,f.y);cx.lineTo(f.x-Math.cos(a)*30,f.y-Math.sin(a)*30);cx.stroke();
    cx.save();cx.translate(f.x,f.y);cx.rotate(now/400+f.ph);cx.shadowColor='#ff4d5e';cx.shadowBlur=14;
    cx.beginPath();cx.moveTo(0,-r);cx.lineTo(r,0);cx.lineTo(0,r);cx.lineTo(-r,0);cx.closePath();cx.fillStyle='#3a0a10';cx.fill();cx.strokeStyle='#ff4d5e';cx.lineWidth=2;cx.stroke();cx.restore();
    cx.font='12px sans-serif';cx.textAlign='center';cx.fillText('☠',f.x,f.y+1)}
  if(T.raid&&S.time<T.raid.until){cx.font='800 13px JetBrains Mono';cx.textAlign='center';cx.fillStyle=`rgba(255,77,94,${.7+.3*Math.sin(now/150)})`;cx.fillText(`☠ RAID · ${Math.ceil(T.raid.until-S.time)}s · ${T.raid.kill} bloqués / ${T.raid.leak} passés`,W/2,H*.62)}
  for(let k=rings.length-1;k>=0;k--){const r=rings[k];r.r+=dt*140;r.life-=dt*2;if(r.life<=0){rings.splice(k,1);continue}cx.strokeStyle=`rgba(${r.c||'61,255,160'},${r.life})`;cx.lineWidth=2;cx.beginPath();cx.arc(r.x,r.y,r.r,0,7);cx.stroke()}
  for(let k=sparks.length-1;k>=0;k--){const s=sparks[k];s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=400*dt;s.life-=dt;if(s.life<=0){sparks.splice(k,1);continue}cx.globalAlpha=clamp(s.life,0,1);cx.fillStyle=s.c;cx.fillRect(s.x,s.y,3,3);cx.globalAlpha=1}
  cx.textAlign='center';
  for(let k=floats.length-1;k>=0;k--){const f=floats[k];f.y-=dt*55;f.life-=dt;if(f.life<=0){floats.splice(k,1);continue}cx.globalAlpha=clamp(f.life*1.5,0,1);cx.font=`800 ${f.s}px JetBrains Mono`;cx.fillStyle=f.c;cx.fillText(f.t,f.x,f.y);cx.globalAlpha=1}
  drawMatrix(dt,now);
}
function pickCluster(){let tot=0;const w=S.cl.map((c,i)=>(tot+=c.cores*Math.sqrt(CL_SPEED[i]),tot));const r=Math.random()*tot;return w.findIndex(x=>r<x)}
function hexA(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${clamp(a,0,1)})`}
function confetti(){const cols=['#3dffa0','#39d6ff','#ffae3d','#b48cff','#ffd84d'];for(let i=0;i<120;i++)sparks.push({x:W/2+rnd(-60,60),y:H*.35,vx:rnd(-380,380),vy:rnd(-520,-80),life:rnd(1,2.2),c:cols[i%5]})}

$('#stage').addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(fanPos().some(([fx,fy])=>Math.hypot(fx-x,fy-y)<18)){S.fanClicks++;T.fanBoost=1;sfx('tick');floats.push({x,y:y-20,t:'🌀',life:.5,c:'#39d6ff',s:14});return}if(hitSP(x,y)||hitVip(x,y)||hitV8(x,y)||hitV9(x,y))return;if(!hitFoe(x,y)&&!hitBug(x,y))doClick(x,y)});
// ESPACE = clic sur la puce. On bloque l'activation du bouton qui aurait le focus.
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;
  if(miniKey(e))return;
  if((e.key==='²'||e.key==='`'||e.code==='Backquote')&&!e.repeat){e.preventDefault();openTerm();return}
  if($('#term').classList.contains('on'))return;
  if($('#scene').classList.contains('on')){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)advScene()}else if(e.key==='Escape'&&SC&&!SC.waiting)$('#scSkip').click();return}
  if(e.code==='Space'){e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if((e.repeat&&!(S.hold&&performance.now()-T.lastRep>100))||$('#modal').classList.contains('on'))return;if(e.repeat)T.lastRep=performance.now();
    const c=randCell();S.keys++;T.keyFlash=1;doClick(c?c.x:W/2,c?c.y:H*.35);return}
  if(e.repeat)return;if(shortcut(e))return;const s=SK.find(x=>x.key===e.key);if(s)useSkill(s)});
addEventListener('keyup',e=>{if(e.code==='Space'&&e.target.tagName!=='TEXTAREA')e.preventDefault()});
function randCell(){if(!L.dies||!L.dies[S.cl.length-1])return null;const i=pickCluster(),k=Math.floor(Math.random()*S.cl[i].cores);return{...cell(i,k),i,k}}

