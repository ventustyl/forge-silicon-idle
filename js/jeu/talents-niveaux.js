/* jeu/talents-niveaux.js — niveaux, carrière, objectifs, expérience (talents : talents-arbre.js) */
'use strict';
/* ================= V7 : niveaux, talents, carrière, objectifs de chapitre ================= */
const car=lv=>S.rpg&&S.rpg.car[lv];
// courbe raide jusqu'au niveau 20, puis plus douce : les niveaux continuent de tomber tard dans la partie
const xpNeed=lv=>Math.floor(40*1.32**(Math.min(lv,20)-1)*1.08**Math.max(0,lv-20));
/* ---- career choices: two good options, never a wrong answer ---- */
const CAREER=[
 {lv:3,who:'MAYA',q:"Trois heures du matin, encore. Comment Maya travaille-t-elle le mieux ?",a:['NUIT BLANCHE','Clics +30%'],b:['BONNE NUIT','Gains hors ligne +30%']},
 {lv:6,who:'BRUNO',q:"Bruno veut réaménager le garage. Ouvert sur la rue, ou bunker climatisé ?",a:['GARAGE OUVERT','Demande +15%'],b:['BUNKER CLIMATISÉ','Refroidissement +20%']},
 {lv:10,who:'LINA',q:"Deux mentors se proposent pour te former. Tu en choisis un.",a:['MENTOR : BRUNO','Vitesse des cœurs +15%'],b:['MENTOR : LINA','Contrats +40%']},
 {lv:15,who:'NEWS',q:"TechWire t'invite à parler en public. Ou tu restes dans ton labo ?",a:['CONFÉRENCE','Requêtes VIP : gains x2'],b:['LABO SECRET','Fragments plus fréquents, mini-jeux +30%']},
 {lv:20,who:'NEURON',q:"NEURON propose un pacte. Avec lui seul, ou avec toute l'équipe ?",a:['PACTE AVEC NEURON','Revenus +25%'],b:["PACTE AVEC L'ÉQUIPE",'+2 points de talent']},
 {lv:25,who:'KRELL',q:"Victor Krell te demande conseil. Qu'est-ce qui compte vraiment ?",a:['LA PUISSANCE','Revenus +20%'],b:['LE GESTE','Clics x1.5']},
];
function careerAsk(c){
  const w=WHO[c.who];sfx('event');T.carNext=S.time+45;
  modal(`<div data-lock class="sc-por" style="--c:${w[1]};width:68px;height:68px;margin:0 auto 10px">${portrait(c.who)}</div><h2 style="color:var(--gold)">🎓 CHOIX DE CARRIÈRE · NIV. ${c.lv}</h2><p>${c.q}<br><small style="color:var(--dim)">Les deux voies sont bonnes. Ce choix est définitif, mais ne bloque rien.</small></p>
  <div class="dil">${['a','b'].map(k=>`<button class="tcard car" data-car="${k}"><b>${c[k][0]}</b><span>${c[k][1]}</span></button>`).join('')}</div>`);
  $('#mbox').querySelectorAll('[data-car]').forEach(b=>b.onclick=()=>{S.rpg.car[c.lv]=b.dataset.car;closeModal();banner(c[b.dataset.car][0],'#ffd84d');confetti();sfx('lvl');note('🎓',`Carrière niv. ${c.lv} : ${c[b.dataset.car][0]}`);calc();lastSig=''});
}
/* ---- chapter objectives: 4 concrete goals per chapter, always something to do ---- */
const CHO=[
 [['Cliquer 50 fois sur la puce',()=>S.clicks>=50],['Avoir 4 cœurs',()=>totCores()>=4||S.tapeouts>0],['Monter une horloge à 1.5 GHz',()=>S.flags.g15],['Attraper un bonus flottant',()=>S.orbs>=1]],
 [['Réussir 5 overclocks PARFAITS',()=>S.perfect>=5],['Écraser 3 bugs',()=>S.squash>=3],['Entrer en zone critique (72-80°C)',()=>S.flags.t_zone],['Remplir 2 contrats',()=>S.contracts>=2]],
 [['Uplink au niveau 10 (palier)',()=>S.lv.uplink>=10||S.flags.up10],['Attraper 3 requêtes VIP ◆',()=>(S.vipN||0)>=3],['Trancher un dilemme',()=>S.dilN>=1],['Déclencher un COMBO MAX',()=>S.cmax>=1]],
 [['Graver un 2e cluster',()=>!!S.ach.cl2],['Vaincre KRELL-BOT',()=>S.bossWins>=1],['Réussir une intervention à 60%',()=>Object.values(S.mini).some(r=>r>=.6)],['Activer une synergie de clusters',()=>S.flags.syn1]],
 [['Faire un tape-out',()=>S.tapeouts>=1],['Acheter 3 niveaux de R&D',()=>Object.values(S.res).reduce((a,b)=>a+b,0)>=3||S.syn>0],['Repousser un raid à 90%',()=>S.raidWins>=1],['Remplir un contrat DIFFICILE',()=>!!S.flags.hardct]],
 [['Micrométéorites : 60% ou plus',()=>spR('meteor')>=.6],['Avoir 3 clusters',()=>S.flags.cl3],['Vaincre ÉGIDE',()=>!!S.bossKinds.shield],['Récupérer 6 archives',()=>Object.keys(S.arc).length>=6]],
 [['Vivre le procès de NEURON',()=>S.trial==='free'||S.trial==='fine'],['Atteindre le combo SINGULARITÉ',()=>S.bestTier>=4],['Ouvrir le vieux terminal',()=>!!S.term.found],['Faire 5 tape-outs',()=>S.tapeouts>=5||S.syn>0]],
 [['Faire un premier Éveil',()=>S.syn>=1],['Finir les 4 quêtes de personnage',()=>['bruno','lina','krell','neuron'].every(id=>S.qDone[id])],['Attraper 20 requêtes VIP',()=>(S.vipN||0)>=20],['Fusionner 5 bonus',()=>S.fusions>=5]],
 [['Les 6 épreuves à 60% ou plus',()=>Object.keys(SPD).every(k=>spR(k)>=.6)],['Retrouver toutes les archives',()=>ARCH.every(a=>S.arc[a.id])],['Découvrir 3 fins',()=>Object.keys(S.ends).length>=3],['Atteindre le niveau 30',()=>S.rpg.lv>=30]],
];
function tickCho(){
  for(let c=0;c<=Math.min(S.chapter,CHO.length-1);c++)CHO[c].forEach(([t,ok],j)=>{const id=c+'_'+j;if(S.rpg.cho[id]||!ok())return;S.rpg.cho[id]=1;
    if(S.time>3){gainXp(20+12*c,'objectif');floats.push({x:W/2,y:H*.3,t:'✔ '+t,life:1.6,c:'#3dffa0',s:13});sfx('ok')}T.choPop=id;
    if(CHO[c].every((_,k)=>S.rpg.cho[c+'_'+k])&&!S.rpg.mast[c]){S.rpg.mast[c]=1;if(S.time>3){banner('★ CHAPITRE '+(c+1)+' MAÎTRISÉ · +1 POINT DE TALENT','#ffd84d');confetti();sfx('lvl');note('★','Chapitre '+(c+1)+' maîtrisé (+1 point de talent)');dot('tal',1)}}});
}
function renderCho(){
  const c=Math.min(S.chapter,CHO.length-1);if(c<0){$('#gObj').style.display='none';return}$('#gObj').style.display='';
  const done=CHO[c].filter((_,j)=>S.rpg.cho[c+'_'+j]).length,sig=c+':'+done+':'+(T.choPop||'')+S.v12.pin.join();if($('#gObj').dataset.sig===sig)return;$('#gObj').dataset.sig=sig;
  $('#objH').innerHTML=`📋 CHAPITRE ${c+1} · ${done}/4${S.rpg.mast[c]?' ★':''}`;
  $('#objL').innerHTML=CHO[c].map(([t],j)=>{const id=c+'_'+j,ok=S.rpg.cho[id];return`<div class="obj ${ok?'ok':''} ${T.choPop===id?'pop':''}">${ok?'✔':pinB('o:'+id)+'○'} ${t}</div>`}).join('')+(done<4?`<div class="obj-r">Récompense : XP · les 4 = ★ +1 point de talent</div>`:'');
  T.choPop=null;
}
/* ---- XP: earned from everything you do, measured once per second from your stats ---- */
const XPW={clicks:.12,contracts:14,missDone:10,vipN:8,fragN:8,bossWins:30,raidWins:14,orbs:3,squash:2,repairs:3,dilN:8,tapeouts:45,golden:6,perfect:.6,fusions:5};
function xpSnap(){const o={};for(const k in XPW)o[k]=S[k]||0;o.ach=achCount();o.ch=S.chapter;o.sp=Object.values(S.sp||{}).reduce((a,b)=>a+b,0);o.q=Object.keys(S.qDone).length;o.buys=S.buys||0;return o}
function tickXp(){
  const n=xpSnap(),o=T.xs||n;T.xs=n;let g=0;for(const k in XPW)g+=Math.max(0,n[k]-o[k])*XPW[k];
  g+=Math.max(0,n.ach-o.ach)*6+Math.max(0,n.ch-o.ch)*60+Math.max(0,n.sp-o.sp)*45+Math.max(0,n.q-o.q)*50+Math.max(0,n.buys-o.buys)*1.2;
  if(g>0)gainXp(g,g>=6?'action':'');
}
function gainXp(v,src){
  const r=S.rpg;v*=tmul('xp');r.xp+=v;if(src&&v>=6)xpFly(v);
  while(r.xp>=xpNeed(r.lv)){r.xp-=xpNeed(r.lv);r.lv++;levelUp(r.lv)}
}
function xpFly(v){
  if(S.lowfx||T.arbre||T.stats)return;const st=$('#stage').getBoundingClientRect(),tg=$('#xpBar').getBoundingClientRect(),el=document.createElement('div');el.className='xpfly';el.textContent='+'+Math.round(v)+' XP';
  el.style.left=(st.left+st.width/2+rnd(-60,60))+'px';el.style.top=(st.top+st.height*.4)+'px';document.body.appendChild(el);
  requestAnimationFrame(()=>{el.style.transform=`translate(${tg.left+tg.width/2-(st.left+st.width/2)}px,${tg.top-(st.top+st.height*.4)}px) scale(.6)`;el.style.opacity='.2'});setTimeout(()=>el.remove(),950);
}
function levelUp(lv){
  if(S.time<3)return;const el=$('#lvup');$('#lvN').textContent=lv;$('#lvS').textContent='+1 point de talent'+(lv%5===0?' · +1 bonus (palier)':'')+(CAREER.some(c=>c.lv===lv)?' · choix de carrière !':'');
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600);
  sfx('lvl');confetti();v8Shock(lv);note('⬆','Niveau '+lv+' atteint');dot('tal',1);$('#rpg').classList.remove('lvl');void $('#rpg').offsetWidth;$('#rpg').classList.add('lvl');
  if(lv===2&&!S.flags.t_tal){S.flags.t_tal=1;setTimeout(()=>say('MAYA',"Niveau 2 ! Chaque niveau donne un point de TALENT (onglet TALENTS, ou clic sur ton niveau en haut). Quatre voies : Bruno, Lina, NEURON ou la mienne. Et c'est réinitialisable gratuitement."),2700)}
}
function renderRpg(){const r=S.rpg,n=xpNeed(r.lv);$('#lvB').textContent='NV '+r.lv;$('#xpI').style.width=clamp(r.xp/n*100,0,100)+'%';$('#xpT').textContent=fmt(Math.floor(r.xp))+' / '+fmt(n)+' XP';
  const f=ptsFree();$('#ptB').textContent=f>0?f:'';$('#ptB').style.display=f>0?'':'none';$('#tabTal').classList.toggle('glow',f>0)}
$('#rpg').onclick=()=>arbreOuvre();
function tickRpg(){ // once per second
  if(!S.rpg.init){S.rpg.init=1;if(S.life>1e3){const lv=Math.min(40,Math.floor(Math.log10(S.life)*1.7));S.rpg.lv=Math.max(1,lv);S.rpg.xp=0;T.xs=xpSnap();setTimeout(()=>say('MAYA',`Mise à jour : tu as maintenant des NIVEAUX et des TALENTS. Vu ton parcours, tu démarres au niveau ${S.rpg.lv}. Tes points t'attendent dans l'onglet TALENTS.`),4000)}}
  if(totCores&&S.cl.some((c,i)=>ghz(i)>=1.5))S.flags.g15=1;if(S.lv.uplink>=10)S.flags.up10=1;if(D.syn&&D.syn.length)S.flags.syn1=1;if(S.cl.length>=3)S.flags.cl3=1;
  tickXp();tickCho();tickArbre();
  const c=CAREER.find(c=>S.rpg.lv>=c.lv&&!S.rpg.car[c.lv]);if(c&&idle()&&!T.sp&&!T.raid&&S.time>(T.carNext||0))careerAsk(c);
}

