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
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},Math.max(6000,m[1].length*75));
  setTimeout(nextMsg,queueMsg.length>3?Math.min(3500,800+m[1].length*25):Math.min(5000,1200+m[1].length*35)); // plus posé, sauf si la file s'allonge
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
/* rythme des dialogues, selon l'option « Texte des scènes » : LENTE, NORMALE, RAPIDE, INSTANTANÉE */
const SC_MS=[44,27,22,0];      // délai entre deux pas de frappe
const SC_PAS=[1,1,2,999];      // lettres par pas
const SC_PAUSE=[1.5,1,0,0];    // poids des pauses de ponctuation et des transitions
const SC_VOIX={NEURON:1.15,JUGE:1.2,VIDAL:1.15,KRELL:1.1,MOM:1.1,THEO:1.15,SEPT:1.25,ECHO:1.25,GLITCH:1.3,FORET:1.3,BRUNO:.92,INES:.85,ZED:.85,SYS:.75,NEWS:.8}; // débit propre à chacun (1 = Maya)
// silence après la lettre n-1 : long en fin de phrase, court à la virgule
function scSouffle(t,n){
  if(n>=t.length)return 0;const c=t[n-1],s=t[n];
  if(c==='…')return 380;
  if(s!==' '&&s!=='\n')return 0;
  return'.!?'.includes(c)?300:',;:'.includes(c)?130:0;
}
// arrête la frappe et les fondus en cours
function scStop(){if(SC){clearTimeout(SC.tw);SC.tw=0}$('#scene').classList.remove('sc-out','sc-new','sc-same');$('#scPor').classList.remove('talk')}
// la suite du texte est déjà posée, invisible : les mots ne sautent pas de ligne pendant la frappe
function scTexte(t,n){const e=$('#scTxt'),r=document.createElement('span');r.style.visibility='hidden';r.textContent=t.slice(n);e.textContent=t.slice(0,n);if(n<t.length)e.append(r)}
function scVisage(who){
  const w=WHO[who]||WHO.SYS;
  $('#scPor').innerHTML=portrait(who);$('#scPor').style.setProperty('--c',w[1]);$('#scPor').classList.toggle('glitch',who==='GLITCH');
  $('#scName').innerHTML=`<b style="color:${w[1]}">${w[3]}</b> <small>${w[4]}</small>`;
}
function showLine(){
  const [who,txt]=SC.lines[SC.i],sc0=SC,ts=S.v9?S.v9.ts:1,p=SC_PAUSE[ts],v=SC_VOIX[who]||1,first=!SC.who,autre=SC.who!==who,cl=$('#scene').classList;
  logLine([who,txt]);scStop();SC.who=who;SC.full=txt;SC.n=0;
  const suite=(f,ms)=>{SC.tw=setTimeout(()=>{if(SC===sc0)f()},ms)};
  const tape=()=>{
    SC.n=Math.min(txt.length,SC.n+SC_PAS[ts]);scTexte(txt,SC.n);if(SC.n%(ts<2?4:6)===0)sfx('tick');
    if(SC.n>=txt.length){scStop();return}
    const s=scSouffle(txt,SC.n)*p;$('#scPor').classList.toggle('talk',s<200);suite(tape,SC_MS[ts]*v+s);
  };
  const entre=()=>{scVisage(who);scTexte(txt,0);cl.remove('sc-out');cl.add(autre?'sc-new':'sc-same');suite(tape,(autre?320:140)*p)};
  if(!p||S.lowfx){scVisage(who);if(ts>2){scTexte(txt,txt.length);return}scTexte(txt,0);suite(tape,p?(autre?320:140)*p:22);return}
  if(first){entre();return}
  if(autre){cl.add('sc-out');suite(entre,200*p)}else entre(); // l'ancien visage s'efface avant le nouveau
}
function advScene(){
  if(!SC||SC.waiting)return;
  if(SC.tw){scStop();scVisage(SC.who);scTexte(SC.full,SC.full.length);return} // finish typing first
  if(++SC.i<SC.lines.length)return SC.lines[SC.i].ask?ask11(SC.lines[SC.i]):showLine();
  if(SC.asked&&S.v9){const x=S.v9.th.find(x=>x.t===SC.title);if(x)x.l=SC.lines.filter(Array.isArray).map(x=>[x[0],x[1]])}
  const d=SC.done||{};
  if(d.choice&&!S.choice[d.choice]){SC.waiting=1;return askChoice(d.choice,()=>{SC=null;d.after&&d.after();if(!SC)nextScene()})}
  SC=null;d.after&&d.after();if(!SC)nextScene();
}
$('#scene').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;advScene()});
$('#scSkip').onclick=()=>{if(!SC||SC.waiting)return;scStop();for(SC.i++;SC.i<SC.lines.length&&!SC.lines[SC.i].ask;SC.i++)logLine(SC.lines[SC.i]);SC.i--;advScene()};

