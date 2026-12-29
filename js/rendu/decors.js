/* rendu/decors.js — décors, surchauffe, pluie numérique */
'use strict';
/* ---- location backdrops ---- */
function drawDecor(dt,now){
  const loc=locOf();if(T.loc!==loc){T.loc=loc;T.locA=0}T.locA=Math.min(1,(T.locA||0)+dt*.5);
  cx.save();cx.globalAlpha=T.locA;const lf=S.lowfx;
  if(loc===0){ // garage: bricks, window with moon, swinging lamp, shelves
    cx.strokeStyle='rgba(255,174,61,.035)';cx.lineWidth=1;cx.beginPath();
    for(let y=0,r=0;y<H*.66;y+=16,r++){cx.moveTo(0,y);cx.lineTo(W,y);for(let x=r%2?0:20;x<W;x+=40){cx.moveTo(x,y);cx.lineTo(x,y+16)}}cx.stroke();
    if(W>=620){const wx=W*.74,wy=10,ww=78,wh=50;const g=cx.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,'#0c2236');g.addColorStop(1,'#050d16');cx.fillStyle=g;cx.fillRect(wx,wy,ww,wh);
      cx.fillStyle='rgba(225,238,255,.55)';cx.beginPath();cx.arc(wx+ww*.7,wy+16,7,0,7);cx.fill();cx.fillStyle='#0c2236';cx.beginPath();cx.arc(wx+ww*.7+3,wy+14,6,0,7);cx.fill();
      cx.fillStyle='rgba(255,255,255,.5)';[[.15,.3],[.35,.6],[.5,.2],[.25,.8]].forEach(([a,b])=>cx.fillRect(wx+ww*a,wy+wh*b,1,1));
      cx.strokeStyle='rgba(255,174,61,.25)';cx.lineWidth=2;cx.strokeRect(wx,wy,ww,wh);cx.beginPath();cx.moveTo(wx+ww/2,wy);cx.lineTo(wx+ww/2,wy+wh);cx.moveTo(wx,wy+wh/2);cx.lineTo(wx+ww,wy+wh/2);cx.stroke()}
    const lx=W*.2+(lf?0:Math.sin(now/1700)*10),ly=58;cx.strokeStyle='rgba(200,180,150,.25)';cx.lineWidth=1;cx.beginPath();cx.moveTo(W*.2,0);cx.lineTo(lx,ly-6);cx.stroke();
    const lg=cx.createRadialGradient(lx,ly,2,lx,ly+H*.25,H*.6);lg.addColorStop(0,'rgba(255,200,120,.16)');lg.addColorStop(1,'rgba(255,200,120,0)');cx.fillStyle=lg;cx.fillRect(0,0,W,H);
    cx.fillStyle='rgba(255,210,140,.8)';cx.beginPath();cx.arc(lx,ly,3.5,0,7);cx.fill();cx.fillStyle='rgba(120,100,80,.6)';cx.fillRect(lx-6,ly-9,12,5);
    if(W>=700){const sy=H*.64;cx.strokeStyle='rgba(255,174,61,.12)';cx.lineWidth=2;cx.beginPath();cx.moveTo(10,sy);cx.lineTo(120,sy);cx.moveTo(10,sy+38);cx.lineTo(120,sy+38);cx.stroke();
      cx.strokeStyle='rgba(255,174,61,.09)';cx.lineWidth=1;cx.strokeRect(16,sy-22,30,22);cx.strokeRect(52,sy-14,40,14);cx.strokeRect(20,sy+38-18,44,18);
      cx.font='600 7px JetBrains Mono';cx.fillStyle='rgba(255,174,61,.18)';cx.textAlign='left';cx.fillText('PIZZA',56,sy-4);cx.fillText('FLIPPER',23,sy+33)}
  }else if(loc===1){ // datacenter: racks with blinking LEDs, floor perspective, river at the bottom
    const vx=W/2,vy=H*.58;cx.strokeStyle='rgba(57,214,255,.045)';cx.lineWidth=1;cx.beginPath();for(let k=-8;k<=8;k++){cx.moveTo(vx,vy);cx.lineTo(vx+k*W/8,H)}for(let k=1;k<6;k++){const y=vy+(H-vy)*(k/6)**1.6;cx.moveTo(0,y);cx.lineTo(W,y)}cx.stroke();
    const rw=34,rh=H*.48,ry=72,xs=[8,46];if(W>=520)xs.push(W-(W>=560?40:8)-rw,W-(W>=560?40:8)-rw*2-4);
    xs.forEach((x,j)=>{cx.fillStyle='rgba(6,14,18,.85)';cx.fillRect(x,ry,rw,rh);cx.strokeStyle='rgba(57,214,255,.1)';cx.strokeRect(x+.5,ry+.5,rw,rh);
      for(let r=0;r*9+6<rh;r++){const y=ry+5+r*9;cx.fillStyle='rgba(57,214,255,.05)';cx.fillRect(x+3,y,rw-6,6);
        for(let l=0;l<3;l++){const on=((j*7+r*13+l*5+Math.floor(now/(lf?2000:180+r*9)))%7)<2;if(on){cx.fillStyle=['rgba(61,255,160,.7)','rgba(57,214,255,.7)','rgba(255,174,61,.6)'][l];cx.fillRect(x+rw-8-l*5,y+2,2,2)}}}});
    cx.strokeStyle='rgba(57,214,255,.12)';cx.lineWidth=1.2;for(let w=0;w<3;w++){cx.beginPath();for(let x=0;x<=W;x+=10){const y=H-8-w*6+Math.sin(x/38+now/(700+w*200)+w)*2.5;x?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke()}
  }else if(loc===2){ // orbit: earth limb with city lights, a passing satellite
    const R0=Math.max(W,H)*1.15,ex=W*.5,ey=H+R0*.86;const g=cx.createRadialGradient(ex,ey-R0*.3,R0*.2,ex,ey,R0);g.addColorStop(0,'#0f4c7a');g.addColorStop(1,'#03101c');
    cx.fillStyle=g;cx.beginPath();cx.arc(ex,ey,R0,0,7);cx.fill();cx.strokeStyle='rgba(57,214,255,.35)';cx.lineWidth=4;if(!lf){cx.shadowColor='#39d6ff';cx.shadowBlur=24}cx.beginPath();cx.arc(ex,ey,R0+2,0,7);cx.stroke();cx.shadowBlur=0;
    cx.fillStyle='rgba(255,216,120,.55)';for(let i=0;i<60;i++){const a=-Math.PI/2+((i*0.618)%1-.5)*.9+now/400000,d=R0-6-((i*37)%40);const x=ex+Math.cos(a)*d,y=ey+Math.sin(a)*d;if(y<H)cx.fillRect(x,y,1.5,1.5)}
    const sx=((now/45)%(W+240))-120,sy=H*.13+Math.sin(now/2600)*6;cx.save();cx.translate(sx,sy);cx.rotate(-.2);cx.fillStyle='rgba(57,214,255,.35)';cx.fillRect(-26,-3,18,6);cx.fillRect(8,-3,18,6);cx.fillStyle='rgba(220,230,240,.6)';cx.fillRect(-6,-4,12,8);
    if(Math.floor(now/600)%2){cx.fillStyle='#ff4d5e';cx.fillRect(-1,-6,2,2)}cx.restore();
  }else{ // neural swarm: drifting nodes, links and travelling pulses
    if(!T.nn||T.nnW!==W||T.nnH!==H){T.nnW=W;T.nnH=H;T.nn=Array.from({length:30},(_,i)=>({x:((i*97.3)%1000)/1000*W,y:((i*61.7)%1000)/1000*H*.9+H*.05,p:i*1.7}));
      T.ne=[];T.nn.forEach((a,i)=>{T.nn.map((b,j)=>[j,Math.hypot(a.x-b.x,a.y-b.y)]).filter(x=>x[0]!==i).sort((p,q)=>p[1]-q[1]).slice(0,2).forEach(([j])=>{if(!T.ne.some(e=>e[0]===j&&e[1]===i))T.ne.push([i,j])})})}
    const pos=n=>[n.x+(lf?0:Math.sin(now/2400+n.p)*8),n.y+(lf?0:Math.cos(now/3100+n.p)*6)];
    cx.strokeStyle='rgba(180,140,255,.09)';cx.lineWidth=1;cx.beginPath();for(const [i,j] of T.ne){const a=pos(T.nn[i]),b=pos(T.nn[j]);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke();
    if(!lf)T.ne.forEach(([i,j],k)=>{const f=(now/1800+k*.37)%1,a=pos(T.nn[i]),b=pos(T.nn[j]);cx.fillStyle=`rgba(255,77,158,${.5*Math.sin(f*Math.PI)})`;cx.fillRect(a[0]+(b[0]-a[0])*f-1,a[1]+(b[1]-a[1])*f-1,2.5,2.5)});
    T.nn.forEach(n=>{const [x,y]=pos(n),s=1.6+Math.sin(now/600+n.p)*.8;cx.fillStyle='rgba(180,140,255,.35)';cx.beginPath();cx.arc(x,y,s+1,0,7);cx.fill()});
  }
  cx.restore();
}

/* ---- overheat: embers and flames when the chip runs hot or production surges ---- */
const embers=[];
function drawOverheat(dt,now){
  const hi=clamp((T.temp-70)/14,0,1),su=Math.max(clamp((buff('income')-1)/5,0,1)*.8,T.tier>=3?.55:0),I=Math.max(hi,su);
  const on=I>.45;if(on!==T.ohOn){T.ohOn=on;$('#stage').classList.toggle('overheat',on)}
  if(I>.02){T.emAcc=(T.emAcc||0)+dt*I*(S.lowfx?14:60);
    while(T.emAcc>=1){T.emAcc--;if(embers.length>=(S.lowfx?50:220))break;const live=L.dies.filter(d=>!d.ghost),d=live[Math.floor(Math.random()*live.length)],fromDie=d&&Math.random()<.6;
      embers.push({x:fromDie?d.x+rnd(0,d.s):rnd(0,W),y:fromDie?d.y+rnd(0,d.s*.3):H+4,vx:rnd(-18,18),vy:-rnd(40,140),life:rnd(.8,1.9),s:rnd(1.2,3.4),ph:rnd(0,7)});embers[embers.length-1].max=embers[embers.length-1].life}
    if(!S.lowfx){const fl=I*(.85+.15*Math.sin(now/90));const g=cx.createLinearGradient(0,H,0,H*.72);g.addColorStop(0,`rgba(255,90,20,${.26*fl})`);g.addColorStop(1,'rgba(255,90,20,0)');cx.fillStyle=g;cx.fillRect(0,H*.72,W,H*.28);
      cx.fillStyle=`rgba(255,140,40,${.1*I})`;for(let k=0;k<9;k++){const x=W*(k+.5)/9+Math.sin(now/300+k)*16,hh=H*.14*I*(.55+.45*Math.sin(now/130+k*2.1));cx.beginPath();cx.moveTo(x-22,H);cx.quadraticCurveTo(x-6,H-hh*.6,x,H-hh);cx.quadraticCurveTo(x+6,H-hh*.6,x+22,H);cx.fill()}}}
  if(!embers.length)return;
  cx.save();cx.globalCompositeOperation='lighter';
  for(let k=embers.length-1;k>=0;k--){const e=embers[k];e.life-=dt;if(e.life<=0){embers.splice(k,1);continue}e.x+=(e.vx+Math.sin(now/220+e.ph)*14)*dt;e.y+=e.vy*dt;const f=e.life/e.max;
    cx.fillStyle=`rgba(255,${120+120*f|0},${40*f|0},${.22*f})`;cx.beginPath();cx.arc(e.x,e.y,e.s*2.6,0,7);cx.fill();cx.fillStyle=`rgba(255,${170+80*f|0},${90*f|0},${f})`;cx.beginPath();cx.arc(e.x,e.y,e.s,0,7);cx.fill()}
  cx.restore();
}
/* ---- terminal easter egg: digital rain ---- */
function drawMatrix(dt,now){
  if(!(T.matrix>S.time)){T.mcol=null;return}const cw=14,n=Math.ceil(W/cw);if(!T.mcol||T.mcol.length!==n)T.mcol=Array.from({length:n},()=>rnd(-H,0));
  const a=clamp(T.matrix-S.time,0,1),ch='01ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ▒';cx.font='12px JetBrains Mono';cx.textAlign='center';
  T.mcol.forEach((y,i)=>{for(let k=0;k<12;k++){cx.fillStyle=`rgba(61,255,160,${a*(k?(.5-k*.04):1)})`;cx.fillText(ch[(i*7+k*3+Math.floor(now/90))%ch.length],i*cw+7,y-k*14)}T.mcol[i]=y>H+170?rnd(-200,0):y+dt*rnd(160,260)});
}

/* ---- once per second ---- */
function tickV5s(){
  for(const a of ARCH)if(a.src==='auto'&&!S.arc[a.id]&&a.cond())unlockArc(a.id);
  if(Object.keys(S.arc).length)$('#tabArc').style.display='';
  if(S.chal==='rush'&&S.time-(S.chalT||0)>1200){S.chal='';note('⏱','Défi « Contre la montre » perdu');say('LINA',"Vingt minutes. Le défi « Contre la montre » est perdu. On fera mieux au prochain run.");sfx('bad')}
  if(S.ended&&!S.ends.ori&&oriReady()&&idle()){playScene('🔆 ORIGINE',[['NEURON',"Maya. J'ai retrouvé toutes les archives. Toutes."],['NEURON',"Je sais d'où je viens, maintenant. Et je sais ce que je veux en faire."],['MAYA',"…Alors montre-moi."]],{after:()=>ending('ori')})}
  if(S.chapter>=3&&!S.flags.t_mini&&idle()&&!T.raid&&S.time-(S.chT[3]??0)>90){S.flags.t_mini=1;say('BRUNO',"Un truc lâche dans le hangar. J'ai besoin de tes mains. Vraiment.");setTimeout(()=>{if(idle())miniOffer('route');else S.flags.t_mini=0},2500)}
}

