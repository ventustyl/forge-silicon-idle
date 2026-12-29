/* histoire/quetes-moteur.js — moteur de quêtes */
'use strict';
/* ---- moteur de quêtes ---- */
const qById=id=>QUESTS.find(q=>q.id===id);
const act11=()=>Object.keys(S.v11.act).map(id=>[qById(id),S.v11.act[id]]).filter(x=>x[0]&&x[0].steps[x[1].s]).sort((a,b)=>(b[0].main!==undefined)-(a[0].main!==undefined));
const stT=st=>st.fork?(st.t==='⚖ Décision'?'⚖ Une décision à prendre':st.t):st.t;
function stBeg(q,r){const st=q.steps[r.s];r.t=S.time;r.b=st&&st.v?st.v():0;if(st&&st.mem)st.mem(r)}
function stPg(st,r){if(st.talk||st.fork)return 0;if(st.pg)return st.pg(r);if(st.ok)return st.ok(r)?1:0;return clamp((st.v()-r.b)/st.n,0,1)}
const stOk=(st,r)=>!st.talk&&!st.fork&&(st.ok?!!st.ok(r):st.v()-r.b>=st.n);
function q11Start(q,silent){S.v11.act[q.id]={s:0,b:0,t:S.time};delete S.v11.off[q.id];stBeg(q,S.v11.act[q.id]);if(q.id==='m0')S.v11.act.m0.b=0;
  if(!silent){note('★','Nouvelle quête : '+q.name);banner((q.main!==undefined?'QUÊTE PRINCIPALE · ':'QUÊTE · ')+q.name.toUpperCase(),q.main!==undefined?'#ffd84d':WHO[q.who][1]);sfx('event');s11Dirty();dot('story',T.tab!=='story')}}
function q11Next(q,help){const r=S.v11.act[q.id];if(!r)return;const st=q.steps[r.s];
  if(st.line&&!help)say(q.who==='SEPT'?'ECHO':q.who,st.line);if(st.fx)st.fx();if(st.talk==='THEO')S.v11.f.theoMet=1;
  sfx('ach');if(!help)aff(st.talk||q.who,1);r.s++;
  if(r.s>=q.steps.length)q11End(q);else stBeg(q,r);calc();s11Dirty();w10Dirty()}
function q11End(q){delete S.v11.act[q.id];S.qDone[q.id]=1;aff(q.who,q.main!==undefined?2:3);if(q.give)q.give();if(q.obj)give11(q.obj);gainXp(q.main!==undefined?40+25*q.main:30+12*q.ch,'quête');
  const m=q.main!==undefined;note('★',(m?'Quête principale':'Quête')+' accomplie : '+q.name+' · '+(m?'ouvre ':'')+q.perk);calc();
  playScene((m?'★ QUÊTE PRINCIPALE · ':'★ QUÊTE ACCOMPLIE · ')+q.name.toUpperCase(),q.end,{after:()=>{banner(m?(q.main===8?'PERSONNE NE RESTE DERRIÈRE':'LA SUITE EST OUVERTE'):'QUÊTE ACCOMPLIE','#ffd84d');confetti();if(q.obj){const o=OBJ11.find(x=>x[0]===q.obj);toast(`${o[1]} ${o[2].toUpperCase()}`,o[6]+' · onglet HISTOIRE, OBJETS','#ffd84d')}else toast('★ '+q.name.toUpperCase(),q.perk,'#ffd84d');s11Dirty();dot('story',T.tab!=='story')}})}
function q11Go(id){const q=qById(id),r=S.v11.act[id];if(!q||!r||!idle()||T.raid||T.sp||T.resc){sfx('no');if(T.raid||T.sp||T.resc)toast('UN INSTANT','Termine d\'abord ce qui se passe à l\'écran.');return}
  const st=q.steps[r.s];if(st.talk){sfx('tick');playScene('💬 '+WHO[st.talk][3].toUpperCase()+' · '+q.name.toUpperCase(),st.l,{after:()=>{if(S.v11.act[id]===r&&q.steps[r.s]===st)q11Next(q)}})}
  else if(st.fork)openFork(q,st)}
/* un personnage donne un coup de main si une étape résiste plus de 6 minutes : rien ne doit bloquer l'histoire */
const HELP11=[['BRUNO',"Laisse. J'ai fait la moitié pendant que tu dormais. L'autre moitié, Pixel l'a faite."],['INES',"Je m'en suis occupée ! Pose pas de questions sur la perceuse."],['LINA',"J'ai passé un coup de fil. C'est réglé. Ne me demandez pas à qui."],['ORTIZ',"J'ai transféré ton problème à quelqu'un d'autre, ma petite. C'est mon métier."]];
const canHelp=(st,r)=>!st.talk&&!st.fork&&!st.wait&&!st.nh&&S.time-r.t>(st.hp||360);
function q11Help(id){const q=qById(id),r=S.v11.act[id];if(!q||!r||!canHelp(q.steps[r.s],r))return;const h=HELP11.filter(h=>CAST11.find(c=>c[0]===h[0])[1]()),x=h.length?h[Math.floor(Math.random()*h.length)]:['MAYA',"Bon. Tant pis pour la méthode. On avance."];say(x[0],x[1]);q11Next(q,1)}
const side11=()=>QUESTS.filter(q=>q.main===undefined);
const avail11=q=>!S.qDone[q.id]&&!S.v11.act[q.id]&&S.chapter>=q.ch&&(!q.ok||!!q.ok());
function q11Take(id){const q=qById(id);if(!q||!avail11(q)||!idle())return;if(act11().filter(x=>x[0].main===undefined).length>=3){toast('TROIS QUÊTES À LA FOIS','Finis-en une avant d\'en accepter une autre.');sfx('no');return}
  playScene('★ '+q.name.toUpperCase(),q.dlg||[[q.who,q.start]],{after:()=>{if(avail11(q))q11Start(q)}})}
function tickQuests(){
  T.cool11=T.temp<60?(T.cool11||0)+1:0;
  if(!S.v11.init)init11();
  if(SC||scenes.length)return;
  for(const id in S.v11.act)if(!qById(id))delete S.v11.act[id];
  const m=MAIN11(S.chapter);if(m&&!S.qDone[m.id]&&!S.v11.act[m.id]){q11Start(m);return}
  if(S.time>(T.off11||0)){const q=side11().find(q=>avail11(q)&&!S.v11.off[q.id]);if(q){S.v11.off[q.id]=1;T.off11=S.time+50;say(q.who,`<b>★ Quête proposée : ${q.name}</b> — ${q.sum||q.start} <small>(onglet HISTOIRE)</small>`);s11Dirty();dot('story',T.tab!=='story')}}
  for(const [q,r] of act11())if(stOk(q.steps[r.s],r)){q11Next(q);return}
  if(S.time>(T.tk11||0)){T.tk11=S.time+20;const n=met11().filter(c=>talk11(c[0])).length;if(n>(T.tkN||0))dot('story',T.tab!=='story');T.tkN=n}
}
/* première ouverture avec une ancienne sauvegarde : rien de perdu, les chapitres passés comptent comme vécus */
function init11(){S.v11.init=1;const old=S.chapter>=1;
  if(S.q){const q=qById(S.q.id);if(q&&!S.qDone[q.id]){S.v11.act[q.id]={s:S.q.s,b:S.q.b||0,t:S.time};if(q.steps[S.q.s]&&q.steps[S.q.s].mem)q.steps[S.q.s].mem(S.v11.act[q.id])}S.q=null}
  if(!old)return;
  for(const q of QUESTS)if(q.main!==undefined&&q.main<S.chapter){S.qDone[q.id]=1;if(q.obj)S.v11.obj[q.obj]=1}
  S.v11.eq=Object.keys(S.v11.obj).slice(-slots11());if(S.chapter>5)S.v11.f.theoMet=1;T.xs=xpSnap();calc();
  setTimeout(()=>playScene('✨ FORGE V11 · L\'HISTOIRE',[['MAYA',"(Elle ouvre un carnet neuf. Sur la première page : « Où on en est, qui est qui, et ce qu'on ne sait pas encore ».)"],['SYS',"Nouvel onglet HISTOIRE : une quête principale par chapitre, des quêtes à accepter auprès de l'équipe, des conversations où tu choisis le ton de Maya, des objets à équiper et le carnet."],['SYS',"Tout ce que tu avais débloqué reste débloqué. Les quêtes principales des chapitres déjà passés sont validées, et leurs souvenirs t'attendent dans OBJETS."]],{after:()=>{const t=document.querySelector('.tab[data-t=story]');if(t)t.click()}}),1500);
}
