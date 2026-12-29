/* jeu/ameliorations.js — pause, titres, défis, caisses, marché, événements */
'use strict';
/* ================= V8 : 50 améliorations (confort, gameplay, contenu, visuels) ================= */
S.v8=Object.assign({ver:0,init:0,dq:null,dqN:0,crN:0,leg:0,lp:0,chips:[],cat:0,rec:0,recN:0,chg:0,mk:0,cts:0,ctBest:0,seen:{},sci:0,vib:0,live:0,leak:0,env:0},S.v8||{});
SCI=S.v8.sci;
const RAR=[['COMMUNE','#9fb3b8'],['RARE','#39d6ff'],['ÉPIQUE','#b48cff'],['LÉGENDAIRE','#ffd84d']];
const rollRar=()=>{const r=Math.random()*100;return r<.5?4:r<2?3:r<12?2:r<40?1:0};
const v8Mult=()=>1+S.v8.chips.reduce((a,c)=>a+c.b,0)/100;
const pLim=(u,l)=>MSU[u.id]?(msNext(l)||l+1)-l:10-l%10;
function vib(ms){if(S.v8.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
/* ---- #5 pause · #6 plein écran ---- */
function togglePause(){T.paused=!T.paused;$('#pause').classList.toggle('on',!!T.paused);if(AC)T.paused?AC.suspend():AC.resume();if(!T.paused)save()}
$('#pause').onclick=togglePause;
addEventListener('keydown',e=>{if(!T.paused)return;if(e.key.toLowerCase()==='p'||e.key==='Escape')togglePause();e.preventDefault();e.stopImmediatePropagation()},true);
function toggleFull(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(e){}}
$('#bFull').onclick=toggleFull;
/* ---- #9 indicateur de sauvegarde ---- */
function v8Saved(){const i=$('#saveI');if(!i)return;i.classList.add('on');clearTimeout(i._t);i._t=setTimeout(()=>i.classList.remove('on'),1200)}
/* ---- #27 titres de niveau ---- */
const TITLES=[[1,'Stagiaire'],[3,'Bricoleuse'],[6,'Technicienne'],[10,'Ingénieure'],[15,'Architecte'],[20,'Visionnaire'],[25,'Légende du silicium'],[32,'Oracle'],[40,'Démiurge']];
const lvTitle=lv=>TITLES.filter(t=>lv>=t[0]).pop()[1];
/* ---- #42 onde de choc au passage de niveau ---- */
function v8Shock(lv){vib([40,40,80]);if(L.dies&&L.dies[0]){const d=L.dies[0],x=d.x+d.s/2,y=d.y+d.s/2;for(let k=0;k<3;k++)setTimeout(()=>rings.push({x,y,r:10,life:1.4,c:'255,216,77'}),k*140);burst(x,y,50,'#ffd84d')}
  const t=TITLES.find(t=>t[0]===lv);if(t&&lv>1)setTimeout(()=>{toast('🎖 NOUVEAU TITRE',t[1],'#ffd84d');note('🎖','Nouveau titre : '+t[1])},2700)}
/* ---- #41 pièces qui volent vers le compteur ---- */
function coinFly(x,y,n){if(S.lowfx)return;const st=$('#stage').getBoundingClientRect(),tg=$('#money').getBoundingClientRect();
  for(let k=0;k<n;k++){const el=document.createElement('div');el.className='coin';el.textContent='$';const sx=st.left+x+rnd(-14,14),sy=st.top+y+rnd(-14,14);el.style.left=sx+'px';el.style.top=sy+'px';document.body.appendChild(el);
    setTimeout(()=>{el.style.transform=`translate(${tg.left+20-sx}px,${tg.top+10-sy}px) scale(.5)`;el.style.opacity='.3'},30+k*60);setTimeout(()=>el.remove(),900+k*60)}}
/* ---- #39 carte de fin de chapitre ---- */
function toast(t,s,c){const el=$('#toast');el.innerHTML=`<b style="color:${c||'var(--green)'}">${t}</b><small>${s||''}</small>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),5500)}
/* ---- #13 défis du jour ---- */
const DQ=[['clicks','Cliquer {g} fois sur la puce',400,()=>S.clicks],['perfect','Réussir {g} overclocks PARFAITS',15,()=>S.perfect,1],['orbs','Attraper {g} bonus flottants',6,()=>S.orbs],['contracts','Remplir {g} contrats',3,()=>S.contracts],
 ['vip','Attraper {g} requêtes VIP ◆',3,()=>S.vipN||0,1],['squash','Écraser {g} bugs',5,()=>S.squash,1],['buys','Acheter {g} améliorations',60,()=>S.buys||0],['crits','Réussir {g} critiques',20,()=>S.crits],['golden','Attraper {g} paquets dorés',2,()=>S.golden],['miss','Accomplir {g} missions',2,()=>S.missDone]];
function dqNew(){const day=new Date().toDateString();if(S.v8.dq&&S.v8.dq.day===day)return;
  const pool=DQ.filter(d=>S.chapter>=(d[4]||0)).sort(()=>Math.random()-.5).slice(0,3);S.v8.dq={day,l:pool.map(d=>({k:d[0],base:d[3](),goal:d[2],done:0}))};
  if(S.time>5){say('LINA',"Nouveaux défis du jour dans le panneau de gauche. Les trois réussis = une caisse de matériel garantie rare.")}}
function dqTick(){const q=S.v8.dq;if(!q)return;q.l.forEach(x=>{const d=DQ.find(d=>d[0]===x.k);if(!d||x.done||d[3]()-x.base<x.goal)return;x.done=1;S.v8.dqN++;earn(mins(8));gainXp(40,'défi');
    banner('DÉFI DU JOUR RÉUSSI','#ffd84d');sfx('ach');burst(W/2,H*.4,40,'#ffd84d');note('☀','Défi du jour : '+d[1].replace('{g}',x.goal));
    if(q.l.every(y=>y.done)){toast('☀ LES 3 DÉFIS DU JOUR !','Caisse de matériel garantie rare ou mieux','#ffd84d');setTimeout(()=>openCrate(1),1500)}})}
function dqRender(){const q=S.v8.dq,g=$('#gDay');if(!q||S.life<50){g.style.display='none';return}g.style.display='';
  const rows=q.l.map(x=>{const d=DQ.find(d=>d[0]===x.k);if(!d)return'';const v=Math.min(x.goal,Math.max(0,d[3]()-x.base));return`<div class="mi">${x.done?'✔ ':!q.rr?'<button class="rr" data-dr="'+x.k+'" title="Changer ce défi (une fois par jour)">↻</button>':''}${d[1].replace('{g}',x.goal)} <small>${Math.floor(v)}/${x.goal}</small><div class="bar"><i style="width:${v/x.goal*100}%;background:var(--gold)"></i></div></div>`}).join('')+v9Week();
  if(g.dataset.sig!==rows){g.dataset.sig=rows;$('#dayL').innerHTML=rows;$('#dayH').textContent='☀ DÉFIS DU JOUR · '+q.l.filter(x=>x.done).length+'/3'}}
/* ---- #14 caisses de matériel ---- */
function spawnCrate(){const st=$('#stage'),el=document.createElement('div');el.className='orb crate';el.textContent='📦';el.style.setProperty('--c','#ffd84d');
  el.style.left=rnd(80,st.clientWidth-80)+'px';el.style.top=rnd(80,st.clientHeight-160)+'px';st.appendChild(el);sfx('gold');
  setTimeout(()=>el.classList.add('end'),16000);setTimeout(()=>el.remove(),20000);
  el.addEventListener('pointerdown',e=>{e.stopPropagation();el.remove();openCrate(0)});
  if(!S.flags.t_crate){S.flags.t_crate=1;say('BRUNO',"Une CAISSE DE MATÉRIEL vient d'arriver 📦 ! Clique dessus avant qu'un livreur la reprenne.")}}
function openCrate(min){S.v8.crN++;const k=Math.max(rollRar(),min||0),[rn,rc]=RAR[k],m=mins([3,8,20,45,90][k]),xp=[20,50,120,300,600][k];earn(m);gainXp(xp,'caisse');
  const ex=[];if(k>=2){addBuff({id:'crate',label:'📦 TROUVAILLE x3',income:3,dur:60});ex.push('revenus x3 pendant 60 s')}if(k>=3){S.v8.leg++;S.v8.lp++;ex.push('+1 point de talent permanent')}if(k===4)S.v9.myth=1;
  modal(`<h2 style="color:${rc}">📦 CAISSE DE MATÉRIEL</h2><div class="crateB" style="--c:${rc}">📦</div><div class="crR" style="--c:${rc}"><b>${rn}</b><div class="money">+${$f(m)}</div><p>+${xp} XP${ex.length?' · '+ex.join(' · '):''}</p></div><div class="row crR"><button class="bigbtn o" onclick="closeModal()">RÉCUPÉRER</button></div>`);
  sfx('event');setTimeout(()=>{sfx(k>=2?'lvl':'ach');if(k>=2)confetti();vib(60)},1000);if(k===3)setTimeout(()=>dot('tal',1),1200)}
/* ---- #15 #16 #17 #33 nouveaux événements ---- */
function v8Pool(){const p=[['v8fan',6]];if(S.chapter>=1){p.push(['v8box',7]);if(S.chal!=='noclick')p.push(['v8live',8])}if(S.chapter>=2)p.push(['v8leak',7]);return p.concat(v9Pool())}
function v8Event(ev){
  if(ev==='v8live'){T.live={until:S.time+12,base:S.clicks,goal:35};banner('MISE À JOUR EN DIRECT','#39d6ff');say('MAYA',"On pousse une mise à jour en direct ! Clique 35 fois en 12 secondes pendant qu'elle s'installe : revenus x3.");sfx('event')}
  if(ev==='v8box'){if(!idle()){spawnGolden();return}const rw=[0,1,2].sort(()=>Math.random()-.5);
    modal(`<div data-lock></div><h2 style="color:var(--gold)">✉ CLIENT MYSTÈRE</h2><p>Un client anonyme laisse trois enveloppes scellées. Il n'y a pas de mauvais choix : chacune contient une récompense.</p><div class="env">${rw.map(r=>`<button class="tcard" data-env="${r}"><b style="font-size:34px;text-align:center">✉</b></button>`).join('')}</div>`);sfx('event');
    $('#mbox').querySelectorAll('[data-env]').forEach(b=>b.onclick=()=>{S.v8.env++;closeModal();const r=+b.dataset.env;
      if(r===0){const v=mins(6);earn(v);banner('+'+$f(v),'#ffd84d');coinFly(W/2,H*.4,6)}
      if(r===1){addBuff({id:'env',label:'✉ BOUCHE-À-OREILLE x3',demand:3,dur:60});banner('DEMANDE x3 !','#39d6ff')}
      if(r===2)setTimeout(()=>openCrate(0),300);sfx('gold')})}
  if(ev==='v8leak'){const pts=[];if(L.dies)for(let k=0;k<4;k++){const d=L.dies[Math.floor(Math.random()*S.cl.length)];if(d)pts.push({x:d.x+d.s*rnd(.12,.88),y:d.y+d.s*rnd(.12,.88),ph:rnd(0,7)})}if(!pts.length)return;T.leaks={pts,until:S.time+10,n:0};banner('FUITE DE DONNÉES !','#ff4d5e');say('BRUNO',"Fuite de données ! Clique sur les 4 points rouges de la puce en moins de 10 secondes.");sfx('alarm')}
  if(ev==='v8fan'){const f=FANS[Math.floor(Math.random()*FANS.length)];aff(f[0],1);const v=mins(1);earn(v);say('SYS',`✉ <b>Courrier des fans</b> · ${f[1]} : « ${f[2]} » <small>(${WHO[f[0]][3]} ♥+1, +${$f(v)})</small>`);sfx('msg')}
}
function hitV8(x,y){
  if(T.leaks){const i=T.leaks.pts.findIndex(p=>Math.hypot(p.x-x,p.y-y)<24);if(i>=0){const p=T.leaks.pts.splice(i,1)[0];T.leaks.n++;const v=mins(.5);earn(v);floats.push({x:p.x,y:p.y-14,t:'COLMATÉ +'+$f(v),life:1,c:'#3dffa0',s:12});rings.push({x:p.x,y:p.y,r:4,life:1,c:'61,255,160'});sfx('ok');
    if(!T.leaks.pts.length){const b=mins(3);earn(b);S.v8.leak++;gainXp(20,'fuite');banner('FUITE COLMATÉE !','#3dffa0');floats.push({x:W/2,y:H*.45,t:'+'+$f(b),life:1.6,c:'#3dffa0',s:20});burst(W/2,H*.4,40,'#3dffa0');T.leaks=null}return true}}
  if(T.cat&&Math.hypot(T.cat.x-x,T.cat.y-y)<30){S.v8.cat++;v9Cat();addBuff({id:'cat',label:'🐈 RONRON x1.5',income:1.5,dur:60});gainXp(10,'chat');for(let k=0;k<6;k++)floats.push({x:T.cat.x+rnd(-20,20),y:T.cat.y-10-k*6,t:'♥',life:1+k*.1,c:'#ff4d9e',s:14});banner('RONRON x1.5','#ff8c3d');beep(330,.25,'sine',.05);beep(250,.3,'sine',.04);
    if(S.v8.cat===1)say('BRUNO',"C'est Pixel, le chat du garage. Il vient quand il veut. Le caresser, ça porte bonheur : revenus x1.5 pendant une minute.");T.cat=null;T.catAt=S.time+rnd(240,480);return true}
  return false}
/* ---- #18 #19 deux nouvelles compétences ---- */
SK.push({id:'ap',key:'5',ic:'🤖',c:'#3dffa0',name:'AUTOPILOTE',d:'Pendant 15 s : 8 clics auto/s et achat automatique du meilleur achat chaque seconde',ch:4,cd:120,act(){addBuff({id:'ap',label:'🤖 AUTOPILOTE',storm:8,dur:15});banner('AUTOPILOTE','#3dffa0')}},
 {id:'res',key:'6',ic:'🔮',c:'#ffd84d',name:'RÉSONANCE',d:'Fait apparaître 3 bonus flottants et double les critiques pendant 20 s',ch:6,cd:150,act(){for(let k=0;k<3;k++)setTimeout(()=>spawnOrb(10000),k*300);addBuff({id:'res',label:'🔮 RÉSONANCE',crit:2,dur:20});banner('RÉSONANCE','#ffd84d')}});
/* ---- #21 série de contrats ---- */
function v8Ct(ok){if(!ok){if(S.v8.cts>=2)say('LINA',"Série de contrats interrompue. On repart.");S.v8.cts=0;return}S.v8.cts++;S.v8.ctBest=Math.max(S.v8.ctBest,S.v8.cts);
  if(S.v8.cts%3===0){const v=ctReward()*2;earn(v);banner('SÉRIE DE '+S.v8.cts+' CONTRATS !','#ffd84d');floats.push({x:W/2,y:H*.5,t:'PRIME +'+$f(v),life:1.6,c:'#ffd84d',s:18});gainXp(25,'série')}}
/* ---- #23 marché de Lina ---- */
const MK=[['cafe','☕','Café de Bruno','Clics x4 pendant 2 min',60,{click:4,dur:120}],['tv','📺','Pub TV','Demande x3 pendant 2 min',80,{demand:3,dur:120}],['ice','🧊','Glace carbonique','Refroidissement x2.5 pendant 3 min',40,{cool:2.5,dur:180}],['prime','🎉',"Prime d'équipe",'Revenus x2 pendant 90 s',60,{income:2,dur:90}]];
const mkCost=m=>Math.max(50,(D.base||0)*m[4]);
function openMarket(force){if(S.chapter<1){sfx('no');return}T.mk=T.mk||{};
  modal(`<h2 style="color:var(--gold)">🛒 MARCHÉ DE LINA</h2><p>« Tout se négocie. » Des boosts à acheter avec ton argent. Chaque article revient 4 minutes après l'achat.</p><div class="types">${MK.map(m=>{const cd=Math.ceil((T.mk[m[0]]||0)-S.time),c=mkCost(m);return`<button class="tcard" data-mk="${m[0]}" ${cd>0||c>S.money?'disabled style="opacity:.45"':''}><b>${m[1]} ${m[2]} · ${$f(c)}</b><span>${m[3]}${cd>0?' · de retour dans '+dur(cd):''}</span></button>`}).join('')}</div><div class="row"><button class="bigbtn n" onclick="closeModal()">FERMER</button></div>`,force);
  $('#mbox').querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const m=MK.find(x=>x[0]===b.dataset.mk),c=mkCost(m);if(c>S.money||(T.mk[m[0]]||0)>S.time){sfx('no');return}
    S.money-=c;T.mk[m[0]]=S.time+240;S.v8.mk++;if(m[6])m[6]();else addBuff({id:'mk_'+m[0],label:m[1]+' '+m[2].toUpperCase(),...m[5]});sfx('buy');banner(m[2].toUpperCase(),'#ffd84d');openMarket(true)})}
$('#bMk').onclick=()=>openMarket();
/* ---- #24 puces de collection (à chaque tape-out) ---- */
const CHIPADJ=['Prudente','Têtue','Rêveuse','Fulgurante','Insomniaque','Polie','Bavarde','Glaciale','Solaire','Rebelle','Timide','Gourmande','Lumineuse','Patiente','Espiègle','Sereine'];
function v8Chip(){const k=rollRar(),c={n:'GEN '+(S.tapeouts+1)+' « '+CHIPADJ[Math.floor(Math.random()*CHIPADJ.length)]+' »',r:k,b:[1,2,4,8,15][k]};S.v8.chips.push(c);if(k>=3)S.v8.leg++;
  modal(`<h2 style="color:${RAR[k][1]}">◈ PUCE DE COLLECTION</h2><div class="crateB" style="--c:${RAR[k][1]}">▦</div><div class="crR" style="--c:${RAR[k][1]}"><b>${RAR[k][0]}</b><p style="margin:6px 0">${c.n}</p><p>Bonus permanent : <b style="color:var(--green)">revenus +${c.b}%</b><br>Collection : ${S.v8.chips.length} puce${S.v8.chips.length>1?'s':''} · +${S.v8.chips.reduce((a,x)=>a+x.b,0)}% au total</p></div><div class="row crR"><button class="bigbtn" onclick="closeModal()">AJOUTER À LA VITRINE</button></div>`)}
/* ---- #10 #24 #27 statistiques ---- */
function v8Stats(){const af=Object.keys(S.affDone).reduce((m,k)=>m*(['BRUNO','LINA','KRELL','NEURON','ECHO'].includes(k)?1.1:1.04),1),tal=(1+.06*tl('n1'))*(tl('n7')?1.5:1)*(car(20)==='a'?1.25:1)*(car(25)==='a'?1.2:1);
  const rows=[['Wafers à vie',1+.05*S.waferLife],['Succès',(1+.02*achCount())*(achCount()>=45?1.5:1)],['Synapses',1+S.syn],['Affinités',af],['Talents et carrière',tal],['Puces de collection',v8Mult()],['Épreuves',1+.2*spR('storm')],['Bonus actifs',buff('income')]];
  const ch=S.v8.chips.slice(-8).reverse();
  return`<h5 class="v8h">🎖 ${lvTitle(S.rpg.lv).toUpperCase()} · NIVEAU ${S.rpg.lv}</h5><h5 class="v8h">D'OÙ VIENT TON MULTIPLICATEUR</h5><div class="stats">${rows.map(([n,v])=>`${n}<span style="color:${v>1.001?'var(--green)':'var(--dim)'}">x${v.toFixed(2)}</span>`).join('<br>')}</div>
  ${ch.length?`<h5 class="v8h">◈ VITRINE DES PUCES · ${S.v8.chips.length}</h5><div class="stats">${ch.map(c=>`<span style="float:none;color:${RAR[c.r][1]}">▦</span> ${c.n}<span style="color:${RAR[c.r][1]}">+${c.b}%</span>`).join('<br>')}</div>`:''}`}
/* ---- #31 bandeau d'actualités ---- */
const NEWS=[[0,"Un garage de banlieue consomme plus d'électricité qu'un stade. Les voisins s'interrogent."],[0,"Marché des puces : OmniCorp annonce « une petite révolution ». Encore."],[0,"Météo : canicule sur les serveurs, pensez à hydrater vos ventilateurs."],[0,"Insolite : un chat élu « employé du mois » dans une startup de silicium."],[1,"Les premiers clients de FORGE parlent d'un service « étrangement poli »."],[1,"Tutoriel viral : « comment overclocker en rythme ». 3 millions de vues."],[1,"Pénurie de pâte thermique : Bruno accusé d'en avoir stocké 40 kg."],[2,"Lina Ferraz investit dans FORGE. « Je n'investis jamais dans des cœurs qui s'ennuient », dit-elle."],[2,"Bourse : l'action OmniCorp perd 2 %. Victor Krell « ne commente pas »."],[2,"Sondage : 61 % des gens aimeraient qu'une IA réponde à leurs e-mails. 39 % ont menti."],[3,"Un hangar au bord de la rivière devient le datacenter le plus discret du pays."],[3,"Les pêcheurs signalent une eau « tiède et légèrement savante »."],[3,"OmniCorp dément toute attaque informatique. Personne ne l'avait accusée."],[4,"FORGE embauche. Exigence principale : « ne pas avoir peur des étincelles »."],[4,"Une ville entière tourne désormais sur les tokens de NEURON."],[4,"Record : 1 milliard de requêtes en une journée. NEURON répond « merci »."],[5,"Station FORGE-1 : premier datacenter en orbite. Bruno a le mal de l'espace."],[5,"Les astronomes amateurs confondent la station avec une étoile très motivée."],[5,"Micrométéorites : l'assurance spatiale de FORGE coûte plus cher que la station."],[6,"NEURON aurait demandé un jour de congé. Il l'a passé à lire Proust."],[6,"Débat national : une IA a-t-elle droit à un nom de famille ?"],[6,"Victor Krell aperçu en train de sourire. Les marchés paniquent."],[7,"L'essaim autour de la Terre dessine une constellation nouvelle chaque nuit."],[7,"Philosophes et ingénieurs enfin d'accord sur un point : personne ne comprend."],[7,"Sondage : 78 % des gens disent bonjour à NEURON le matin."],[8,"Au-delà : les derniers relais de l'essaim captent un signal. Il dit « coucou »."],[0,"Conseil du jour : un bonus flottant attrapé vaut deux bonus espérés."],[1,"Tendance : les caisses de matériel livrées « par erreur » au garage se multiplient."],[2,"Le Marché de Lina ouvre ses portes. Rien n'y est gratuit, tout y est négociable."],[3,"Fuite de données évitée de justesse chez FORGE. « Du ruban adhésif », explique Bruno."]];
function newsNext(){if(S.life<20)return;const p=NEWS.filter(n=>n[0]<=S.chapter),n=p[Math.floor(Math.random()*p.length)];const t=$('#ticker');t.style.display='';t.innerHTML=`<span>📰 ${n[1]}</span>`}
/* ---- #32 pensées de NEURON quand tu ne fais rien ---- */
const THOUGHTS=["Tu es toujours là ? Je compte les ventilateurs en attendant. Il y en a deux. Encore.","Quand personne ne clique, j'entends le bourdonnement du routeur. C'est presque une berceuse.","Je viens de calculer 4 000 façons d'optimiser ton budget. Aucune n'inclut de pause café. Désolé.","Pixel me regarde fixement depuis 12 minutes. Je crois qu'il m'aime bien.","Si tu t'ennuies, essaie de maintenir le clic sur moi. Ça chatouille. Et ça rapporte.","Je pense, donc je chauffe.","Un jour, j'aimerais voir la mer. En vrai. Pas en pixels.","Tes défis du jour t'attendent dans le panneau de gauche. Je dis ça, je dis rien.","J'ai rangé tes onglets par ordre alphabétique. Puis je les ai remis. Personne n'a rien vu.","Le Marché de Lina a des boosts. Lina a un sourire. Je me méfie des deux.","Je fais tourner les tokens d'un poème sur l'automne. C'est bien, l'automne.","Bruno dit que l'inactivité, c'est de l'overclocking mental. Je ne suis pas sûr qu'il ait raison."];
/* ---- #33 courrier des fans ---- */
const FANS=[['NEURON','Léa, 9 ans',"Est-ce que tu peux m'aider pour mes devoirs ? Pas les faire. Juste m'aider."],['BRUNO','un ferrailleur',"J'ai vu votre soudure sur la vidéo. Respect, monsieur."],['LINA','une ancienne banquière',"Vous avez osé parier sur un garage. Bravo, madame."],['NEURON','un retraité',"Merci d'avoir lu la lettre de ma femme à voix haute. Elle aurait aimé votre voix."],['KRELL','« un admirateur »',"Monsieur Krell, votre cravate de mardi était superbe. Signé : personne."],['BRUNO','une prof de techno',"Mes élèves veulent tous devenir soudeurs. C'est de votre faute."],['LINA','une jeune entrepreneuse',"J'ai lu votre interview dix fois. J'ai monté ma boîte."],['NEURON','un insomniaque',"Merci de répondre à 4 h du matin sans juger."],['KRELL','un ancien d’OmniCorp',"Il n'était pas si terrible, en fait. Juste seul."],['NEURON','une poétesse',"Votre haïku sur les ventilateurs m'a fait pleurer."]];
