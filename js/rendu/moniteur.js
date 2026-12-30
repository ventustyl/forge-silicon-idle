/* rendu/moniteur.js — à droite de la scène : moniteur de la puce (température, charge, watts, tampon, revenus) et turbines */
'use strict';
const MO={ang:0,ph:0,p:0,q:0,b:0,hit:0,a:0,tips:[]};
// Place du moniteur : à droite des puces, sinon dans la bande au-dessus. null = pas la place, on garde la barre HEAT
// et les blocs HORLOGE, TEMPÉRATURE, ALIMENTATION et MÉMOIRE TAMPON de la colonne de gauche (voir renderHUD).
function moZone(){
  if(W<600||!L.dies||!L.dies.length)return null;
  const d=L.dies[L.dies.length-1],R=W-12,y=12,s=R-(d.x+d.s+24);
  if(s>=140){const w=Math.min(280,s),sous=R-w<L.buf.x+L.buf.w+8?L.buf.y-10:H-120, // ne pas couvrir la barre du tampon
    h=Math.min(475,250+2.68*Math.min(w/2.84,84),sous-y);return h<230?null:{x:R-w,y,w,h}}
  const w=Math.min(330,W/2-120-12),h=d.y-24-y;return w<210||h<78?null:{x:R-w,y,w,h,bande:1}}
const moMix=(a,b,f)=>a.map((v,i)=>Math.round(v+(b[i]-v)*f)),MO_C=[[57,214,255],[255,174,61],[255,77,94]];
// cyan au frais, vert puis jaune en chauffant, orange en zone critique, rouge au-delà
const MO_T=[[45,MO_C[0]],[57,[61,255,160]],[66,[255,216,77]],[73,MO_C[1]],[84,MO_C[2]]];
const moCol=t=>{if(t<=45)return MO_C[0];for(let i=1;i<MO_T.length;i++)if(t<MO_T[i][0]){const [a,c]=MO_T[i-1],[b,d]=MO_T[i];return moMix(c,d,(t-a)/(b-a))}return MO_C[2]};
const moA=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,MO_F=(p,s)=>cx.font=`${p} ${s}px JetBrains Mono,monospace`;
function moState(now){const c=now%700<350;
  if(T.raid)return['ATTAQUE EN COURS','#ff4d5e'];
  if(T.temp>84)return[c?'SURCHAUFFE':'CŒURS EN DANGER','#ff4d5e'];
  if(D.thr<1)return['PUCE BRIDÉE À '+Math.round(D.thr*100)+'%','#ff4d5e'];
  if(D.brown<1)return['MANQUE DE COURANT','#ffd84d'];
  if(D.zone)return['ZONE CRITIQUE +'+Math.round((zoneF()-1)*100)+'%','#ffae3d'];
  if(T.dropping>0)return['TAMPON SATURÉ','#ffae3d'];
  if(buff('income')>1||buff('clock')>1)return['PLEIN RÉGIME','#ffd84d'];
  return['STABLE','#3dffa0']}
function moGauge(x,y,r,now,c){
  const A0=Math.PI*.75,AW=Math.PI*1.5,at=t=>A0+AW*clamp((t-20)/80,0,1),lf=S.lowfx,crit=tl('i5')?68:72;
  // égaliseur autour de la jauge : suit la charge, sursaute à chaque clic
  const n=lf?36:60,len=r*.24;cx.lineWidth=Math.max(1.5,r*.035);cx.strokeStyle=moA(c,.55);cx.beginPath();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=lf?.5:.5+.3*Math.sin(now/310+i*1.9)+.2*Math.sin(now/170-i*2.7);
    const k=clamp(.12+w*(.15+.6*T.util)+MO.hit*(.5+.5*Math.sin(i*2.3)),.08,1.15),r0=r*1.08,r1=r0+len*k;
    cx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);cx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1)}cx.stroke();
  // piste, zone critique, danger
  cx.lineCap='butt';cx.lineWidth=r*.13;const arc=(a,b,s)=>{cx.strokeStyle=s;cx.beginPath();cx.arc(x,y,r*.88,a,b);cx.stroke()};
  arc(A0,A0+AW,'rgba(120,160,175,.13)');arc(at(crit),at(80),'rgba(255,174,61,.32)');arc(at(80),at(100),'rgba(255,77,94,.32)');
  if(!lf){cx.shadowColor=moA(c,1);cx.shadowBlur=14}arc(A0,Math.max(A0+.02,at(T.temp)),moA(c,.95));cx.shadowBlur=0;
  // repère : température vers laquelle la puce se dirige
  {const a=at(D.target);cx.strokeStyle='#eaf6f8';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78);cx.lineTo(x+Math.cos(a)*r*.98,y+Math.sin(a)*r*.98);cx.stroke()}
  // anneaux internes en rotation
  if(r>=40&&!lf){cx.lineWidth=1.5;cx.strokeStyle=moA(c,.5);for(const [rr0,v,l] of [[.7,1,1.1],[.7,1,.5],[.62,-1.6,.8]]){const a=MO.ang*.12*v+(l===.5?Math.PI:0);cx.beginPath();cx.arc(x,y,r*rr0,a,a+l);cx.stroke()}}
  cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#f2fbfd';MO_F(800,Math.round(r*.42));cx.fillText(Math.round(T.temp)+'°',x+r*.05,y);
  if(r>=40){MO_F(600,11);cx.fillStyle=moA(c,.9);const up=D.target-T.temp;cx.fillText(up>1.5?'▲ '+Math.round(D.target)+'°':up<-1.5?'▼ '+Math.round(D.target)+'°':'STABLE',x,y+r*.36);
    cx.fillStyle='#8fa6ae';cx.fillText(r>=70?`critique ${crit}-80°`:'bridage 80°',x,y+r*.82)}}
function moBar(x,y,w,name,val,f,c,now){ // barre segmentée avec un reflet qui défile
  MO_F(600,11);cx.textBaseline='middle';cx.textAlign='left';cx.fillStyle='#7f979f';cx.fillText(name,x,y);cx.textAlign='right';cx.fillStyle='#dcebee';
  const pl=w-cx.measureText(name).width-8;cx.fillText([val,val.replace(/ (tok|W)$/,''),val.replace(/ (tok|W)$/,'').replace(' / ','/')].find(v=>cx.measureText(v).width<=pl)||Math.round(f*100)+'%',x+w,y); // jamais par-dessus le nom : pourcentage si la place manque
  const n=Math.floor(w/7),on=f*n,sw=w/n,sc=(now/1100%1.6)*n;
  for(let i=0;i<n;i++){const k=clamp(on-i,0,1),g=S.lowfx?0:Math.max(0,1-Math.abs(sc-i)/3)*.45;cx.fillStyle=k>0?moA(c,(.5+g)*k+.12):'rgba(120,160,175,.12)';cx.fillRect(x+i*sw,y+7,sw-2,4)}}
function moClock(x,y,w){ // horloge : signal carré qui défile, plus serré et plus rapide quand la fréquence monte
  MO_F(600,11);cx.textBaseline='middle';cx.textAlign='left';cx.fillStyle='#7f979f';cx.fillText('HORLOGE',x,y);cx.textAlign='right';cx.fillStyle='#ffae3d';cx.fillText(D.avgGhz.toFixed(2)+' GHz',x+w,y);
  const p=clamp(30/Math.sqrt(D.avgGhz),9,34),o=(MO.ph%1)*p,a=y+8,b=y+17;cx.save();cx.beginPath();cx.rect(x,a-2,w,b-a+4);cx.clip();cx.beginPath();cx.moveTo(x-o,b);
  for(let X=x-o;X<x+w;X+=p){cx.lineTo(X,a);cx.lineTo(X+p/2,a);cx.lineTo(X+p/2,b);cx.lineTo(X+p,b)}
  const f=S.lowfx?0:(performance.now()/1400)%1.4-.2,g=cx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(255,174,61,.35)');if(f>.12&&f<.88){g.addColorStop(f-.12,'rgba(255,174,61,.4)');g.addColorStop(f,'#ffe2a8');g.addColorStop(f+.12,'rgba(255,174,61,.4)')}g.addColorStop(1,'rgba(255,174,61,.35)');
  cx.strokeStyle=D.thr<1?'#ff4d5e':g;cx.lineWidth=1.4;cx.stroke();cx.restore()}
function moWave(x,y,w,h,now){ // revenus par seconde des 60 dernières secondes, en défilement continu
  MO_F(600,11);cx.textBaseline='middle';cx.textAlign='left';cx.fillStyle='#7f979f';cx.fillText('REVENUS',x,y);cx.textAlign='right';cx.fillStyle='#3dffa0';cx.fillText('+'+$f(T.rate)+'/s',x+w,y);
  const l=T.hist.slice(-62),top=y+12,bh=h-14,st=w/60,off=clamp(acc1,0,1)*st;cx.strokeStyle='rgba(120,160,175,.12)';cx.lineWidth=1;cx.beginPath();for(const k of [0,.5,1]){cx.moveTo(x,top+bh*k);cx.lineTo(x+w,top+bh*k)}cx.stroke();
  if(l.length<2)return;
  const mx=Math.max(...l,1e-9),mn=Math.min(...l),e=Math.max(mx-mn,mx*.15),lo=Math.max(0,mx-e*1.1),P=v=>top+bh-(v-lo)/(mx-lo||1)*bh*.9;
  cx.save();cx.beginPath();cx.rect(x,top-4,w+4,bh+6);cx.clip();cx.beginPath();const n=l.length,X=i=>x+w-6-(n-1-i)*st-off+st;
  l.forEach((v,i)=>i?cx.lineTo(X(i),P(v)):cx.moveTo(X(i),P(v)));cx.strokeStyle='#3dffa0';cx.lineWidth=1.6;cx.lineJoin='round';cx.stroke();
  cx.lineTo(X(n-1),top+bh);cx.lineTo(X(0),top+bh);cx.closePath();const g=cx.createLinearGradient(0,top,0,top+bh);g.addColorStop(0,'rgba(61,255,160,.28)');g.addColorStop(1,'rgba(61,255,160,0)');cx.fillStyle=g;cx.fill();
  const px=Math.min(X(n-1),x+w-2),py=P(l[n-1]),pu=now/900%1;cx.fillStyle='#3dffa0';cx.beginPath();cx.arc(px,py,2.5,0,7);cx.fill();cx.strokeStyle=`rgba(61,255,160,${1-pu})`;cx.lineWidth=1;cx.beginPath();cx.arc(px,py,2.5+pu*7,0,7);cx.stroke();cx.restore()}
function drawMoniteur(dt,now){
  // valeurs lissées : les barres glissent au lieu de sauter
  const sm=Math.min(1,dt*6);MO.p+=(clamp(D.draw/D.psuCap,0,1)-MO.p)*sm;MO.q+=(clamp(T.queue/D.buffer,0,1)-MO.q)*sm;MO.b+=(clamp(T.util,0,1)-MO.b)*sm;
  MO.ph+=dt*clamp(D.avgGhz*.9,.4,5);
  MO.hit=now-T.lastClick<60?1:Math.max(0,MO.hit-dt*3.5);
  const z=moZone();if(!z)return;
  const {x,y,w,h}=z,c=moCol(T.temp),[st,sc]=moState(now),hd=24,p=12;
  cx.save();cx.globalAlpha=.8;rr(x,y,w,h,9);cx.fillStyle='#060c0f';cx.fill();cx.globalAlpha=.55;const al=T.temp>82||D.brown<1||T.dropping>0;
  if(al)cx.globalAlpha=S.lowfx?.8:.6+.35*Math.sin(now/130);cx.strokeStyle=al?sc:T.temp>72?moA(c,.8):'#2a3f47';cx.lineWidth=al?2:1;cx.stroke();cx.globalAlpha=.55;cx.lineWidth=1;
  cx.beginPath();cx.moveTo(x,y+hd);cx.lineTo(x+w,y+hd);cx.stroke();cx.globalAlpha=1;cx.beginPath();cx.rect(x,y,w,h);cx.clip();
  // ligne de balayage
  if(!S.lowfx&&!z.bande){const sy=y+hd+(now/28)%(h-hd+40)-40,g=cx.createLinearGradient(0,sy,0,sy+40);g.addColorStop(0,moA(c,0));g.addColorStop(1,moA(c,.05));cx.fillStyle=g;cx.fillRect(x,Math.max(y+hd,sy),w,40)}
  // en-tête : état de la puce
  cx.fillStyle=sc;cx.globalAlpha=.55+.45*Math.sin(now/300);cx.beginPath();cx.arc(x+13,y+hd/2,3,0,7);cx.fill();cx.globalAlpha=1;
  cx.textAlign='left';cx.textBaseline='middle';MO_F(700,12);cx.fillText(st,x+23,y+hd/2+.5);
  // horloge dans l'en-tête quand le panneau est trop bas pour lui donner une ligne
  const clk=!z.bande&&(h>=300||w<200);if(!clk){cx.textAlign='right';cx.fillStyle='#ffae3d';MO_F(700,12);cx.fillText(D.avgGhz.toFixed(2)+' GHz',x+w-p,y+hd/2+.5)}
  const pc=v=>Math.round(v*100)+'%',B=[['CHARGE',pc(MO.b),MO.b,[61,255,160]],['WATTS',fmt(D.draw)+' / '+fmt(D.psuCap)+' W',MO.p,D.brown<1?MO_C[2]:[255,216,77]],['TAMPON',fmt(T.queue)+' / '+fmt(D.buffer)+((z.bande?w>=300:w>=200)?' tok':''),MO.q,T.dropping>0?MO_C[2]:MO_C[0]]];
  if(z.bande){ // version couchée : jauge à gauche, barres à droite
    const ih=h-hd,r=Math.min(36,ih/2/1.36),gx=x+p+r*1.3,bx=x+p*2+r*2.6,s=Math.min(26,(ih-4)/3);moGauge(gx,y+hd+ih/2,r,now,c);MO.tips=[[y,y+hd,5],[y,y+h,0,gx+r*1.3],...B.map((_,i)=>[y+hd+ih/2-s*1.5+i*s,y+hd+ih/2-s*1.5+(i+1)*s,i+1])];B.forEach((b,i)=>moBar(bx,y+hd+ih/2-s*1.5+i*s+8,x+w-p-bx,...b,now))}
  else{
    const wave=h>=370,ck=clk?30:0,r=Math.min(w/2/1.42,(h-hd-84-ck-(wave?78:0)-20)/2/1.34,84),gy=y+hd+10+r*1.34;moGauge(x+w/2,gy,r,now,c);
    let yy=gy+r*1.34+14;MO.tips=[...(clk?[]:[[y,y+hd,5,1e9,x+w-70]]),[y,yy-8,0],...B.map((_,i)=>[yy-8+i*26,yy+18+i*26,i+1]),...(clk?[[yy+70,yy+100,5]]:[]),...(wave?[[yy+70+ck,y+h,4]]:[])];for(const b of B){moBar(x+p,yy,w-2*p,...b,now);yy+=26}
    if(clk){moClock(x+p,yy,w-2*p);yy+=ck}
    if(wave)moWave(x+p,yy+4,w-2*p,Math.min(76,y+h-yy-14),now)}
  cx.restore();
}
/* ---- infobulle au survol : l'explication des anciens blocs ---- */
const MO_TIP=[()=>`Au-delà de 80°C la puce se bride. Entre ${tl('i5')?68:72} et 80°C : ZONE CRITIQUE, vitesse x${zoneF()}. Au-delà de 84°C, des cœurs peuvent griller. Le trait blanc montre la température visée.`,
 ()=>"Part de la capacité des cœurs utilisée en ce moment.",
 ()=>`${fmt(D.draw)} W consommés sur ${fmt(D.psuCap)} W. `+"Si la consommation dépasse l'alimentation : brownout, tout ralentit.",
 ()=>`${fmt(T.queue)} tokens en attente sur ${fmt(D.buffer)} places. `+"Si le tampon déborde, des tokens sont perdus.",
 ()=>"Revenus par seconde sur la dernière minute.",
 ()=>'Fréquence moyenne effective des cœurs. Plus haute = plus de tokens traités, mais plus de chaleur et de watts.'+(D.thr<1?' Bridée à '+Math.round(D.thr*100)+'% par la chaleur.':'')];
$('#stage').addEventListener('pointermove',e=>{const z=moZone(),b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  const t=z&&e.target===cv&&x>=z.x&&x<=z.x+z.w&&MO.tips.find(t=>y>=t[0]&&y<t[1]&&(!t[3]||x<t[3])&&(!t[4]||x>t[4])),s=t?MO_TIP[t[2]]():'';if(cv.title!==s)cv.title=s});
/* ---- turbines : positions dans fanPos(), rayon commun au dessin et au clic ---- */
function drawFans(dt,now){
  const r=fanR(),c=moCol(T.temp),v=S.lv.cooling*.6+2+T.temp/15+(T.fanBoost||0)*25,f=clamp(v/22,.15,1),pos=fanPos();
  T.fanBoost=Math.max(0,(T.fanBoost||0)-dt);MO.ang+=dt*Math.min(v,30);MO.a+=dt*(60+260*f);
  if(r>17&&!S.lowfx){ // air chaud soufflé vers le haut
    const z=moZone(),top=z&&!z.bande?z.y+z.h+6:H*.6,by=pos[0][1]-r-4,hh=by-top;
    if(hh>20){cx.save();cx.lineWidth=1.5;cx.lineCap='round';for(const [k,[fx]] of pos.entries())for(let i=0;i<9;i++){const q=((MO.a*(.7+(i*37%10)/16)+i*61+k*29)%hh)/hh,X=fx+(i-4)*r*.21+Math.sin(q*5+i+now/900)*3,Y=by-q*hh,l=7+12*f;
      cx.strokeStyle=moA(c,.42*Math.sin(q*Math.PI)*(.4+.6*f));cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X,Math.max(top,Y-l));cx.stroke()}cx.restore()}}
  for(const [k,[fx,fy]] of pos.entries()){cx.save();cx.translate(fx,fy);
    rr(-r,-r,r*2,r*2,r*.3);cx.fillStyle='#071014';cx.fill();cx.strokeStyle=moA(c,.35);cx.lineWidth=1;cx.stroke();
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){cx.beginPath();cx.arc(a*r*.78,b*r*.78,r*.07,0,7);cx.fillStyle=moA(c,.5);cx.fill()}
    const g=cx.createRadialGradient(0,0,1,0,0,r*.82);g.addColorStop(0,moA(c,.3));g.addColorStop(1,moA(c,.03));cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r*.82,0,7);cx.fill();
    // anneau de régime
    cx.lineWidth=r*.07;cx.strokeStyle=moA(c,.18);cx.beginPath();cx.arc(0,0,r*.84,0,7);cx.stroke();cx.strokeStyle=moA(c,.95);if(!S.lowfx){cx.shadowColor=moA(c,1);cx.shadowBlur=8}cx.beginPath();cx.arc(0,0,r*.84,-Math.PI/2,-Math.PI/2+Math.PI*2*f);cx.stroke();cx.shadowBlur=0;
    cx.rotate(k?-MO.ang:MO.ang);if(k)cx.scale(1,-1);
    for(let b=0;b<9;b++){cx.rotate(Math.PI*2/9);cx.beginPath();cx.moveTo(r*.15,0);cx.quadraticCurveTo(r*.42,-r*.34,r*.74,-r*.2);cx.quadraticCurveTo(r*.52,r*.02,r*.15,r*.1);cx.closePath();cx.fillStyle=moA(c,b%3?.55:.8);cx.fill()}
    cx.beginPath();cx.arc(0,0,r*.2,0,7);cx.fillStyle='#071014';cx.fill();cx.strokeStyle=moA(c,1);cx.lineWidth=1.5;cx.stroke();cx.beginPath();cx.arc(0,0,r*.08,0,7);cx.fillStyle=moA(c,1);cx.fill();cx.restore()}
}
