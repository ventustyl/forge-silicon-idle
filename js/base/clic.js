/* base/clic.js — clic sur la puce, rythme, combo */
'use strict';
/* ================= CLICK ================= */
// overclock rhythm: a ring closes on the chip every BEAT seconds; clicking as it lands = PARFAIT x3
const TEMPO=[1.1,.95,.8,.68],tempo=()=>Math.min(3,Math.floor(T.pstreak/4)),beatPh=()=>T.bph%1,inBeat=()=>S.chapter>=1&&(beatPh()>(tl('h4')?.86:.9)||beatPh()<(tl('h4')?.06:.03));
// robot = cadence d'autoclicker (voir cadence.js) : le clic compte, sans combo, critique ni PARFAIT
function doClick(x,y,auto,robot){
  const now=performance.now();
  if(!auto&&S.chal==='noclick'){floats.push({x,y,t:'DÉFI : CLICS DÉSACTIVÉS',life:.8,c:'#ff4d5e',s:12});sfx('no');return}
  const perfect=!auto&&!robot&&inBeat();
  if(!auto&&S.chapter>=1){
    if(perfect){S.perfect++;T.pstreak++;floats.push({x,y:y-40,t:'PARFAIT x'+(3+tempo()+tadd('parf'))+(tempo()?' '+'♪'.repeat(tempo()):''),life:.9,c:'#39d6ff',s:16});rings.push({x,y,r:10,life:1,c:'57,214,255'});
      if(T.pstreak%5===0){addBuff({id:'rythm',label:'🎵 EN RYTHME x2',income:2,dur:8});banner('EN RYTHME ! x'+T.pstreak,'#39d6ff')}}
    else T.pstreak=0;
  }
  if(!auto){
    T.combo=robot?1:now-T.lastClick<450?Math.min(comboCap(),T.combo+.15):Math.max(1,T.combo-.5);T.lastClick=now;comboTier(x,y);T.runTier=Math.max(T.runTier,T.tier);
    if(T.combo>=5&&!S.flags.combo){S.flags.combo=1}
    if(T.combo>=5&&S.time>=T.comboCd){T.comboCd=S.time+30;S.cmax++;addBuff({id:'cmax',label:'🔥 COMBO MAX x3',income:3,dur:6});banner('COMBO MAX x3','#ff4d5e');shake();burst(x,y,40,'#ff4d5e')}
  }
  const crit=!auto&&!robot&&Math.random()<(.04+.02*R('luck')+(S.qDone.neuron?(S.qFork.neuron===0?.05:.03):0)+tadd('crit'))*buff('crit');
  const v=D.click*(auto?1:T.combo)*(crit?10+tadd('critx'):1)*(perfect?3+tempo()+tadd('parf'):1)*tmul(auto?'autox':'man');
  earn(v);S.src.click+=v;S.clicks+=auto?0:1;if(auto)S.stat.autoN++;else S.stat.clicMax=Math.max(S.stat.clicMax,v);S.tokens+=D.tpr;
  if(!auto){
    sfx(crit?'ach':'click');
    if(crit){S.crits++;coinFly(x,y,4);vib(30);floats.push({x,y:y-22,t:'CRITIQUE !',life:1.2,c:'#ff4d5e',s:16});burst(x,y,24,'#ffd84d')}
    floats.push({x,y,t:'+'+$f(v),life:1,c:crit||T.combo>=3?'#ffd84d':'#3dffa0',s:crit?24:T.combo>=3?18:14});
    if(T.combo>1.2)floats.push({x:x+30,y:y+16,t:'x'+T.combo.toFixed(1),life:.8,c:'#ffae3d',s:11});
    rings.push({x,y,r:4,life:1,c:'61,255,160'});if(T.combo>=3)rings.push({x,y,r:0,life:.8,c:'255,174,61'});
    for(let n=0;n<3;n++){const c=randCell();if(c)flash[c.i][c.k]=1}
    for(let n=0;n<6;n++){const a=rnd(0,7),v=rnd(60,160);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:rnd(.3,.6),c:crit?'#ffd84d':'#3dffa0'})}
    parts.push(P(x,y,L.bill.x,L.bill.y+10,'#3dffa0',1.6,'bill'));
    $('#hintClick').style.display=S.clicks>15?'none':'';
  }
}

