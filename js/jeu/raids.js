/* jeu/raids.js — raids OmniCorp */
'use strict';
/* ---- OmniCorp raid: malicious packets fly at the chip, click them ---- */
const TAUNT=["Vos petits cœurs vont fondre, mademoiselle.","Chaque paquet qui passe, c'est un client qui me revient.","Mon conseil d'administration adore les démonstrations.","Vous auriez dû accepter mon offre.","Rien de personnel. Enfin… si, un peu."];
// 3 bosses: KRELL-BOT (plain), ESSAIM-9 (splits into packets every 25% HP), ÉGIDE (shield open 2.5s / closed 2.5s)
const BOSS={
 bot:{n:'KRELL-BOT',c:'#ff4d5e',hp:ch=>15+5*ch,intro:"Je vous présente KRELL-BOT. Mon plus beau jouet. Essayez donc de le casser."},
 swarm:{n:'ESSAIM-9',c:'#b48cff',hp:ch=>14+5*ch,intro:"ESSAIM-9. Chaque fois que vous l'entamez, il se divise. Comme mes avocats."},
 shield:{n:'ÉGIDE',c:'#39d6ff',hp:ch=>12+4*ch,intro:"ÉGIDE. Son bouclier ne s'ouvre qu'une seconde sur deux. Frappez en rythme… si vous savez."},
};
const bossKind=()=>S.v9&&S.v9.done.vidal&&!S.v9.done.fall&&S.chapter>=5&&Math.random()<.4?'eye':S.chapter<=3?'bot':S.chapter===4?'swarm':S.chapter===5?'shield':['bot','swarm','shield'][Math.floor(Math.random()*3)];
const shielded=f=>f.kind==='shield'&&Math.floor(S.time/2.5)%2===1;
const raidMult=()=>(S.qDone.krell?2:1)*tmul('raid');
function spawnFoe(x,y,t,v){const a=Math.atan2(t.y-y,t.x-x);foes.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,tx:t.x,ty:t.y,ph:rnd(0,7)})}
function startRaid(boss){
  if(T.sp)return;
  T.raid={until:S.time+(boss?25:15),next:S.time+1,kill:0,leak:0,boss};shake();sfx('bad');
  if(boss){const kind=bossKind(),B=BOSS[kind],t=raidTarget(),x=W+40,y=H*.2,hp=Math.max(5,Math.round(B.hp(S.chapter)*(1-.1*tl('h3'))*(S.qDone.temoin?.85:1))),a=Math.atan2(t.y-y,t.x-x),v=Math.hypot(t.x-x,t.y-y)/24;
    foes.push({boss:1,kind,hp,hpMax:hp,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,tx:t.x,ty:t.y,ph:0});
    banner('BOSS : '+B.n,B.c);say(raider(),raider()==='KRELL'?B.intro:(B.intro2||B.intro))}
  else{banner('RAID OMNICORP','#ff4d5e');say(raider(),raidTaunt()+" (clique sur les paquets ☠ avant qu'ils touchent la puce)")}
}
function raidTarget(){const d=L.dies&&L.dies[0];return d?{x:W/2,y:d.y+d.s/2}:{x:W/2,y:H*.35}}
function tickRaid(dt){
  const r=T.raid;if(!r)return;
  if(S.time<r.until&&S.time>=r.next){
    r.next=S.time+rnd(.35,.7);const side=Math.floor(Math.random()*3);
    spawnFoe(side===0?-10:side===1?W+10:rnd(0,W),side===2?H+10:rnd(H*.1,H*.8),raidTarget(),rnd(70,115)*(1+.06*S.chapter)*(S.v9&&S.v9.done.c7d?.85:1));
  }
  for(let k=foes.length-1;k>=0;k--){const f=foes[k];f.x+=f.vx*dt;f.y+=f.vy*dt;
    if(Math.hypot(f.tx-f.x,f.ty-f.y)<28||(f.tx-f.x)*f.vx+(f.ty-f.y)*f.vy<=0){foes.splice(k,1); // reached or overshot (low fps)
      r.leak+=f.boss?5:1;const v=f.boss?S.money*.1:Math.min(S.money*.02,Math.max(D.base*8,5));S.money-=v;S.stat.raid.vol+=v;
      if(f.boss){note('☠',BOSS[f.kind].n+' a frappé : -10% d\'argent');banner(BOSS[f.kind].n+' A FRAPPÉ','#ff4d5e');say(raider(),raider()==='KRELL'?"Merci pour la donation. À la prochaine.":"Encaissé. Merci.")}
      floats.push({x:f.x,y:f.y-12,t:'-'+$f(v),life:1,c:'#ff4d5e',s:14});burst(f.x,f.y,14,'#ff4d5e');sfx('no');shake()}}
  if(S.time>=r.until&&!foes.length){
    T.raid=null;const tot=r.kill+r.leak,p=tot?r.kill/tot:1;S.stat.raid.n++;S.stat.raid.ok+=r.kill;S.stat.raid.ko+=r.leak;
    if(p>=.9){S.flags.raid=1;S.raidWins++;if(p>=1&&tot>0){S.v9.pr++;setTimeout(spawnCrate,1200);say('SYS','Raid parfait : une caisse de matériel tombe du ciel !')}addBuff({id:'def',label:'🛡 PARE-FEU x2',income:2,dur:20});banner('RAID REPOUSSÉ !','#3dffa0');confetti()}
    else banner('RAID TERMINÉ · '+Math.round(p*100)+'%','#ffae3d');
    say('SYS',`Raid terminé : ${r.kill} paquets détruits, ${r.leak} passés.`+(p>=.9?' Pare-feu humain : revenus x2 pendant 20s !':' Vise 90% pour un bonus.'));sfx('event');
  }
}
function hitFoe(x,y){
  for(let k=0;k<foes.length;k++){const f=foes[k];if(Math.hypot(f.x-x,f.y-y)<(f.boss?46:26)){
    if(f.boss){const B=BOSS[f.kind];
      if(shielded(f)){floats.push({x,y:y-10,t:'BOUCLIER',life:.5,c:'#39d6ff',s:12});sfx('no');return true}
      f.hp--;f.hit=1;burst(x,y,8,B.c);sfx('click');
      if(f.kind==='swarm'&&f.hp>0&&f.hp%Math.ceil(f.hpMax/4)===0){const t=raidTarget();for(let i=0;i<4;i++)spawnFoe(f.x+rnd(-25,25),f.y+rnd(-25,25),t,rnd(60,95));floats.push({x:f.x,y:f.y-40,t:'DIVISION !',life:1,c:B.c,s:16})}
      if(f.hp>0){floats.push({x,y:y-10,t:'-1',life:.6,c:B.c,s:14});return true}
      if(T.raid)T.raid.kill+=5;S.bossWins++;S.bossKinds[f.kind]=1;const v=Math.max(D.base*200,D.click*60)*raidMult();earn(v);let extra='';if(S.chapter>=4){S.wafers+=2;S.waferLife+=2;extra=' + 2 ◈'}
      note('🤖',B.n+' détruit');foes.splice(k,1);banner(B.n+' DÉTRUIT !','#3dffa0');confetti();shake();sfx('event');floats.push({x:f.x,y:f.y,t:'+'+$f(v)+extra,life:1.8,c:'#3dffa0',s:20});
      if(raider()!=='KRELL')say(raider(),raider()==='VIDAL'?"Un robot se remplace. Je vous en envoie un autre.":"[signal perdu]");else say('KRELL',["…Vous allez me le payer. Littéralement : ce robot coûtait une fortune.","Impossible. Mes ingénieurs m'avaient juré…","Bien joué. Je… je veux dire : vous aurez de mes nouvelles."][Math.floor(Math.random()*3)]);return true}
    foes.splice(k,1);if(T.raid)T.raid.kill++;const v=Math.max(D.base*4,D.click*2)*raidMult();earn(v);
    floats.push({x:f.x,y:f.y-12,t:'BLOQUÉ +'+$f(v),life:1,c:'#3dffa0',s:13});burst(f.x,f.y,22,'#ff4d5e');rings.push({x:f.x,y:f.y,r:4,life:1,c:'255,77,94'});sfx('gold');return true}}
  return false;
}
function spawnGolden(){
  const g=$('#golden'),st=$('#stage');
  g.style.left=rnd(30,st.clientWidth-76)+'px';g.style.top=rnd(60,st.clientHeight-140)+'px';g.style.display='grid';
  clearTimeout(g._t);g._t=setTimeout(()=>g.style.display='none',11000);sfx('gold');
}
$('#golden').addEventListener('pointerdown',e=>{
  e.stopPropagation();const g=$('#golden');g.style.display='none';S.golden++;
  const r=Math.random();
  if(r<.4){addBuff({id:'fren',label:'✨ FRÉNÉSIE x7',income:7,dur:30});banner('FRÉNÉSIE x7','#ffd84d')}
  else if(r<.7){const v=Math.max(D.base*120,25);earn(v);banner('JACKPOT +'+$f(v),'#ffd84d')}
  else{addBuff({id:'fire',label:'🔥 CLICS x15',click:15,dur:15});banner('DOIGTS DE FEU x15','#ffae3d')}
  sfx('event');shake();
  const st=$('#stage').getBoundingClientRect();for(let i=0;i<40;i++)sparks.push({x:e.clientX-st.left,y:e.clientY-st.top,vx:rnd(-220,220),vy:rnd(-260,120),life:1,c:Math.random()<.5?'#ffd84d':'#fff'});
});
function investor(){
  if($('#modal').classList.contains('on'))return spawnGolden();
  const v=Math.max(D.base*300,200);
  modal(`<h2 style="color:var(--gold)">💼 LINA VASQUEZ</h2><p>« J'ai un fonds ami qui veut entrer au capital. Il propose <b style="color:var(--green)">${$f(v)}</b> pour une part de Forge. Moi, je négocierais. Mais c'est vous la patronne. »</p>
  <div class="row"><button class="bigbtn g" id="iA">ACCEPTER</button><button class="bigbtn o" id="iB">NÉGOCIER (50% : x3 ou rien)</button><button class="bigbtn n" id="iC">REFUSER (+1% permanent)</button></div>`);
  $('#iA').onclick=()=>{earn(v);closeModal();sfx('buy')};
  $('#iB').onclick=()=>{closeModal();if(Math.random()<.5){earn(v*3);banner('DEAL x3 !','#3dffa0');sfx('event')}else{say('MAYA',"Il est parti en claquant la porte. Bon… on a gardé nos parts.");sfx('bad')}};
  $('#iC').onclick=()=>{S.perm++;S.flags.indep=1;closeModal();say('MAYA',"Indépendants jusqu'au bout. Les clients adorent : +1% de revenus, pour toujours.")};
}

