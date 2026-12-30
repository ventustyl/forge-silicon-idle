/* demarrage.js — boucle principale et lancement */
'use strict';
/* ================= LOOP ================= */
let lastT=performance.now(),acc1=0,accUI=0;
function updateWave(now){if($('#sys').classList.contains('mo'))return; // bloc HORLOGE masqué : le moniteur dessine son propre signal
  let d='M0 13';const f=D.avgGhz*2.2,ph=now/1000*D.avgGhz*6;for(let x=0;x<=200;x+=4)d+=` L${x} ${13+9*Math.sin(x/200*f*Math.PI*2+ph)*(D.thr<1?.5+Math.random()*.5:1)}`;$('#wavePath').setAttribute('d',d)}
function frame(now){
  requestAnimationFrame(frame); // first: an exception below must never stop the loop
  if(T.paused){lastT=now;return}
  let dt=clamp((now-lastT)/1000,.001,.1);lastT=now;S.time+=dt;
  calc();
  T.temp+=(D.target-T.temp)*Math.min(1,dt*.3);
  const prevShown=T.shown;T.shown+=(S.money-T.shown)*Math.min(1,dt*10);if(Math.abs(S.money-T.shown)<.005)T.shown=S.money;
  $('#money').textContent=$f(T.shown);
  if(T.shown-prevShown>Math.max(T.rate*2,1)){const m=$('#money');m.classList.remove('bump');void m.offsetWidth;m.classList.add('bump')}
  tickContract(dt);tickBugs();tickRaid(dt);
  T.slow=T.slow*.99+(dt>1/35?.01:0);if(T.slow>.7&&!S.lowfx&&!S.flags.t_fps){S.flags.t_fps=1;say('SYS',"Le jeu rame un peu sur cet appareil. Active « Effets réduits » dans ⚙ Options pour le rendre plus fluide.")}
  if(T.temp>82.5)S.flags.hot=1;if(D.brown<.99)S.flags.brown=1;
  // pipeline
  T.queue+=D.inRate*dt;
  const over=T.queue-D.buffer;if(over>0){S.stat.perdus+=over;T.queue=D.buffer;T.dropping=.5;S.flags.drop=S.flags.drop||S.life>20}else T.dropping=Math.max(0,T.dropping-dt);
  const pr=Math.min(T.queue,D.cap*dt);T.queue-=pr;
  T.util=T.util*.95+.05*(D.cap>0?pr/(D.cap*dt):0);
  earn(pr*D.price);S.src.pipe+=pr*D.price;S.tokens+=pr;
  if(T.combo>1&&now-T.lastClick>900)T.combo=Math.max(1,T.combo-dt*2);
  // auto clicks
  const autoRate=2*R('auto')+(S.syn>=8?10:0)+tadd('auto');
  if(autoRate){T.auto+=dt*autoRate;while(T.auto>=1){T.auto--;doClick(0,0,true)}}
  const storm=T.buffs.reduce((a,b)=>a+(b.storm||0),0);if(storm>1){T.storm=Math.min(T.storm+dt*storm,20);while(T.storm>=1){T.storm--;const c=randCell();if(!c)break;doClick(0,0,true);flash[c.i][c.k]=1;rings.push({x:c.x,y:c.y,r:2,life:.6,c:'255,174,61'});if(Math.random()<.5)floats.push({x:c.x,y:c.y,t:'+'+$f(D.click),life:.6,c:'#ffae3d',s:11})}}
  tickOrbs();tickBurn(dt);tickFrag();tickSP(dt);tickVip(dt);tickResc(dt);T.bph+=dt/TEMPO[tempo()];T.keyFlash=Math.max(0,T.keyFlash-dt*4);T.billGlow=Math.max(0,T.billGlow-dt*2);
  // buffs / events
  T.buffs=T.buffs.filter(b=>b.until>S.time);
  if(S.life>=30&&S.time>=T.nextEvent&&!T.arbre&&!T.stats&&!avOuverte())fireEvent(); // pas d'événement tant qu'une fenêtre de lecture couvre la puce
  acc1+=dt;
  if(acc1>=1){statTick(acc1);
    T.rate=T.rate?T.rate*.6+T.earnAcc/acc1*.4:T.earnAcc/acc1;T.earnAcc=0;acc1=0;
    T.hist.push(T.rate);if(T.hist.length>600)T.hist.shift();
    if(++S.rh.acc>=S.rh.s){S.rh.acc=0;S.rh.p.push(T.rate);if(S.rh.p.length>=240){S.rh.p=S.rh.p.filter((_,i)=>i%2===0);S.rh.s*=2}}
    checkStory();checkAch();pastilles();tickMissions();tickQuests();tickInter();tickTrial();tickSecrets();tickV13();
    if(R('autobuy')&&S.autoOn){const best=autoPick();
      if(best){const m=S.mode;S.mode=1;buy(best[0],best[1],true);S.mode=m}}
  }
  accUI+=dt;if(accUI>.15){accUI=0;renderHUD();renderShop()}
  updateWave(now);draw(dt,now);
}
if(TOUCH)$('#hintClick').textContent='▲ TOUCHE LA PUCE ▲';
applyA11y();applyFx();calc();
// appelé en quittant l'écran titre
function lancer(){
resize();if(!S.rs0)S.rs0=runSnap();renderBell();calc();T.temp=22;scheduleEvent();T.nextEvent=S.time+45;
addEventListener('pointerdown',()=>{if(AC&&AC.state==='suspended'&&!document.hidden)AC.resume()});
checkStory();renderShop(true);renderHUD();
if(S.last&&S.time>0)offline();
daily();
lastT=performance.now();requestAnimationFrame(frame);
}
ecranTitre(lancer);
