/* histoire/scenes.js — messages et cinématiques */
'use strict';
/* ================= STORY / FEED ================= */
// Cast: feed label, color, portrait, full name, role
const WHO={
 MAYA:['● MAYA','#3dffa0','👩‍💻','Maya','Fondatrice de Forge'],
 NEURON:['▓ NEURON-0','#b48cff','▓','NEURON-0','Le prototype'],
 BRUNO:['🔧 BRUNO','#ff8c3d','🔧','Bruno','Ingénieur hardware'],
 LINA:['💼 LINA','#ffd84d','💼','Lina Vasquez','Investisseuse'],
 KRELL:['☠ KRELL','#ff4d5e','🕴','Victor Krell','PDG d\'OmniCorp'],
 NEWS:['📰 NEWS','#ffae3d','📰','TechWire','Média tech'],
 SYS:['◉ SYSTÈME','#39d6ff','◉','Système',''],
 ACH:['🏆 SUCCÈS','#ffd84d','🏆','Succès',''],
 JUGE:['⚖ LA JUGE','#e8eef0','⚖','La Juge','Cour suprême du numérique'],
 GLITCH:['▒▒▒▒▒','#b48cff','▒','???','signal inconnu'],
};
const queueMsg=[];let feeding=false;
function say(who,txt){if(S.v9&&S.v9.quiet&&(who==='SYS'||who==='NEWS')){logLine([who,txt]);return}if(who==='VIDAL')T.vidT=S.time;if(who==='SEPT'||who==='ECHO')T.sevT=S.time;queueMsg.push([who,txt]);if(!feeding)nextMsg()}
function logLine(m){S.log.push(m);if(S.log.length>200)S.log.shift();if(T.tab!=='log')dot('log',1);else renderShop(true)}
function nextMsg(){
  const m=queueMsg.shift();if(!m){feeding=false;return}feeding=true;logLine(m);
  const w=WHO[m[0]]||WHO.SYS,el=document.createElement('div');el.className='msg '+m[0];el.style.borderLeftColor=w[1];
  el.innerHTML=`<div class="who" style="color:${w[1]}"><span class="mpor">${portrait(m[0])}</span>${w[0]}</div>${m[1]}`;
  $('#feed').appendChild(el);if(m[0]!=='ACH')sfx('msg');
  while($('#feed').children.length>3)$('#feed').firstChild.remove();
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},Math.max(5000,m[1].length*60));
  setTimeout(nextMsg,Math.min(3500,800+m[1].length*25));
}

/* ---- cutscenes: portrait + typewriter, click/space to advance ---- */
const scenes=[];let SC=null;
function playScene(title,lines,done){scenes.push({title,lines,done});if(SC)return;
  const wait=(T.cineUntil||0)-performance.now(); // let the chapter title card play first
  if(wait>0){SC={lines:[],i:0,waiting:1,hold:1};setTimeout(()=>{if(SC&&SC.hold){SC=null;nextScene()}},wait)}else nextScene()}
function nextScene(){
  SC=scenes.shift();if(!SC){$('#scene').classList.remove('on');return}
  SC.i=-1;$('#scTitle').textContent=SC.title||'';$('#scene').classList.add('on');$('#scCh').innerHTML='';$('#scCh').classList.remove('t3');advScene();
}
function showLine(){
  const [who,txt]=SC.lines[SC.i],w=WHO[who]||WHO.SYS;logLine([who,txt]);
  $('#scPor').innerHTML=portrait(who);$('#scPor').style.setProperty('--c',w[1]);$('#scPor').classList.toggle('glitch',who==='GLITCH');$('#scPor').classList.add('talk');
  $('#scName').innerHTML=`<b style="color:${w[1]}">${w[3]}</b> <small>${w[4]}</small>`;
  SC.full=txt;SC.n=0;clearInterval(SC.tw);
  const sc0=SC;SC.tw=setInterval(()=>{if(SC!==sc0){clearInterval(sc0.tw);return}SC.n+=[1,2,4,999][S.v9?S.v9.ts:1];$('#scTxt').textContent=SC.full.slice(0,SC.n);if(SC.n%6===0)sfx('tick');if(SC.n>=SC.full.length){clearInterval(SC.tw);SC.tw=0;$('#scPor').classList.remove('talk')}},22);
}
function advScene(){
  if(!SC||SC.waiting)return;
  if(SC.tw){clearInterval(SC.tw);SC.tw=0;$('#scTxt').textContent=SC.full;$('#scPor').classList.remove('talk');return} // finish typing first
  if(++SC.i<SC.lines.length)return SC.lines[SC.i].ask?ask11(SC.lines[SC.i]):showLine();
  if(SC.asked&&S.v9){const x=S.v9.th.find(x=>x.t===SC.title);if(x)x.l=SC.lines.filter(Array.isArray).map(x=>[x[0],x[1]])}
  const d=SC.done||{};
  if(d.choice&&!S.choice[d.choice]){SC.waiting=1;return askChoice(d.choice,()=>{SC=null;d.after&&d.after();if(!SC)nextScene()})}
  SC=null;d.after&&d.after();if(!SC)nextScene();
}
$('#scene').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;advScene()});
$('#scSkip').onclick=()=>{if(!SC||SC.waiting)return;clearInterval(SC.tw);SC.tw=0;for(SC.i++;SC.i<SC.lines.length&&!SC.lines[SC.i].ask;SC.i++)logLine(SC.lines[SC.i]);SC.i--;advScene()};

