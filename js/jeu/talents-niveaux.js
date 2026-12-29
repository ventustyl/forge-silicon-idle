/* jeu/talents-niveaux.js — talents, carrière, objectifs, expérience */
'use strict';
/* ================= V7 : niveaux, talents, carrière, objectifs de chapitre ================= */
const tl=id=>(S.rpg&&S.rpg.tal[id])||0;
const car=lv=>S.rpg&&S.rpg.car[lv];
const xpNeed=lv=>Math.floor(40*1.32**(lv-1));
/* ---- talent tree: 3 paths, one per mentor. Respec is free: no choice can lock the player out ---- */
const PATHS=[['ing','INGÉNIEURE','BRUNO','#ff8c3d'],['neg','NÉGOCIATRICE','LINA','#ffd84d'],['hak','HACKEUSE','NEURON','#b48cff']];
const TAL=[
 {id:'i1',p:0,x:.5,y:0,ic:'🔩',n:'Soudure fine',d:'Vitesse des cœurs +8% par rang',max:3},
 {id:'i2',p:0,x:.2,y:1,ic:'🌀',n:'Ventilos tunés',d:'Refroidissement +12% par rang',max:3,req:['i1']},
 {id:'i3',p:0,x:.8,y:1,ic:'🔌',n:'Alim surdimensionnée',d:'Alimentation +12% par rang',max:3,req:['i1']},
 {id:'i4',p:0,x:.2,y:2,ic:'🦎',n:'Peau de salamandre',d:'Les cœurs ne grillent plus avant 90°C (au lieu de 84°C)',max:1,req:['i2']},
 {id:'i5',p:0,x:.8,y:2,ic:'🌡',n:'Funambule',d:'Zone critique élargie (68-80°C) et bonus +25% au lieu de +15%',max:1,req:['i3']},
 {id:'i6',p:0,x:.2,y:3,ic:'⚡',n:'Overclock maîtrisé',d:'OVERDRIVE : +4s par rang, chauffe 25% de moins',max:2,req:['i4']},
 {id:'i7',p:0,x:.5,y:4,ic:'🔥',n:'Forge éternelle',d:'ULTIME · vitesse de tous les cœurs x1.5',max:1,req:['i5','i6'],cost:3},
 {id:'n1',p:1,x:.5,y:0,ic:'😊',n:'Sourire commercial',d:'Revenus +6% par rang',max:3},
 {id:'n2',p:1,x:.2,y:1,ic:'📇',n:"Carnet d'adresses",d:'Contrats : récompense +20% par rang',max:3,req:['n1']},
 {id:'n3',p:1,x:.8,y:1,ic:'◆',n:'Service VIP',d:'Requêtes VIP : +50% de gains et 30% plus fréquentes par rang',max:2,req:['n1']},
 {id:'n4',p:1,x:.2,y:2,ic:'⏳',n:'Négociatrice',d:'Contrats : +30% de temps pour les remplir',max:1,req:['n2']},
 {id:'n5',p:1,x:.8,y:2,ic:'⏾',n:'Investisseurs fidèles',d:'Gains hors ligne +25% par rang',max:2,req:['n3']},
 {id:'n6',p:1,x:.2,y:3,ic:'🏛',n:'Lobbying',d:'Les raids OmniCorp sont 35% moins fréquents',max:1,req:['n4']},
 {id:'n7',p:1,x:.5,y:4,ic:'🦄',n:'Licorne',d:'ULTIME · tous les revenus x1.5',max:1,req:['n5','n6'],cost:3},
 {id:'h1',p:2,x:.5,y:0,ic:'👆',n:'Doigts agiles',d:'Clics +25% par rang',max:3},
 {id:'h2',p:2,x:.2,y:1,ic:'🎯',n:'Point faible',d:'Chance de critique +2% par rang',max:3,req:['h1']},
 {id:'h3',p:2,x:.8,y:1,ic:'🛡',n:'Pare-feu',d:'Raids : +30% de gains, boss -10% de PV par rang',max:2,req:['h1']},
 {id:'h4',p:2,x:.2,y:2,ic:'🎵',n:'Rythme naturel',d:'Fenêtre des overclocks PARFAITS élargie',max:1,req:['h2']},
 {id:'h5',p:2,x:.8,y:2,ic:'📡',n:'Détecteur de signaux',d:'Fragments ▒ 40% plus fréquents par rang',max:2,req:['h3']},
 {id:'h6',p:2,x:.2,y:3,ic:'🤖',n:'Script maison',d:'+1 clic automatique par seconde par rang',max:2,req:['h4']},
 {id:'h7',p:2,x:.5,y:4,ic:'✦',n:'Symbiose',d:'ULTIME · clics x3 et combo maximum +2',max:1,req:['h5','h6'],cost:3},
];
const talCost=t=>t.cost||1;
const ptsTotal=()=>{const r=S.rpg;return(S.v8&&S.v8.lp||0)+(r.lv-1)+Math.floor(r.lv/5)+Object.keys(r.mast||{}).length+(car(20)==='b'?2:0)};
const ptsSpent=()=>TAL.reduce((a,t)=>a+tl(t.id)*talCost(t),0);
const ptsFree=()=>ptsTotal()-ptsSpent();
const talOpen=t=>!t.req||t.req.every(r=>tl(r)>=1);
function talBuy(id){const t=TAL.find(x=>x.id===id);if(!t||tl(id)>=t.max||!talOpen(t)||ptsFree()<talCost(t)){sfx('no');return}
  S.rpg.tal[id]=tl(id)+1;T.talFlash=id;sfx('lvl');calc();lastSig='';renderShop(true);note('🌟','Talent : '+t.n+' rang '+tl(id));
  if(t.cost===3){banner('ULTIME : '+t.n.toUpperCase(),PATHS[t.p][3]);confetti();shake();say(PATHS[t.p][2],{i7:"La Forge éternelle. Mon père aurait pleuré. Moi aussi, un peu.",n7:"Une licorne. Mon conseil d'administration vient de s'évanouir. De bonheur.",h7:"Symbiose. Je sens tes clics comme des battements de cœur, Maya."}[id])}}
function talReset(){S.rpg.tal={};calc();lastSig='';renderShop(true);sfx('event');banner('TALENTS RÉINITIALISÉS','#39d6ff')}
function talTab(){
  const f=ptsFree(),Wd=360,Hh=250;let g='';
  PATHS.forEach(([pid,pn,who,pc],p)=>{const x0=p*120;g+=`<text x="${x0+60}" y="13" font-size="9" font-weight="800" fill="${pc}" text-anchor="middle" font-family="JetBrains Mono,monospace">${pn}</text>`;
    const pos=t=>[x0+10+t.x*100,38+t.y*50];
    TAL.filter(t=>t.p===p).forEach(t=>{const [x,y]=pos(t);(t.req||[]).forEach(r=>{const q=TAL.find(z=>z.id===r),[qx,qy]=pos(q);g+=`<line x1="${qx}" y1="${qy}" x2="${x}" y2="${y}" stroke="${tl(r)?pc:'#1d2a30'}" stroke-width="2" ${tl(r)?'':'stroke-dasharray="3 3"'}/>`})});
    TAL.filter(t=>t.p===p).forEach(t=>{const [x,y]=pos(t),l=tl(t.id),op=talOpen(t),can=op&&l<t.max&&f>=talCost(t),C=2*Math.PI*(t.cost?17:14),r=t.cost?17:14;
      g+=`<g data-tal="${t.id}" class="tn ${T.talFlash===t.id?'flash':''} ${can?'can':''}" opacity="${op?1:.35}" style="cursor:pointer;transform-origin:${x}px ${y}px"><title>${esc(t.n)} (${l}/${t.max}) — ${esc(t.d)}</title>
      <circle cx="${x}" cy="${y}" r="${r}" fill="${l?hexA(pc,.22):'#0b1114'}" stroke="${can?pc:'#1d2a30'}" stroke-width="${can?2:3}" ${can?'stroke-dasharray="4 3"':''}/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${pc}" stroke-width="3" stroke-dasharray="${l/t.max*C} ${C}" transform="rotate(-90 ${x} ${y})"/>
      <text x="${x}" y="${y+5}" font-size="${t.cost?15:12}" text-anchor="middle">${t.ic}</text>${t.max>1?`<text x="${x+r+3}" y="${y+r}" font-size="8" fill="${pc}" font-family="JetBrains Mono,monospace">${l}/${t.max}</text>`:''}</g>`})});
  T.talFlash=null;
  let h=`<div class="tal-head"><div><b>${f}</b> point${f>1?'s':''} de talent<small>Niveau ${S.rpg.lv} · 1 point par niveau, +1 tous les 5 niveaux, +1 par chapitre maîtrisé</small></div><button class="bigbtn n" id="talR" style="padding:6px 10px;font-size:10px">RÉINITIALISER (gratuit)</button></div>
  <svg class="rdt talt" viewBox="0 0 ${Wd} ${Hh}" style="aspect-ratio:${Wd}/${Hh}">${g}</svg>`;
  PATHS.forEach(([pid,pn,who,pc],p)=>{h+=`<div class="section br" style="--c:${pc}">▸ ${pn} · avec ${WHO[who][3]}</div>`;
    TAL.filter(t=>t.p===p).forEach(t=>{const l=tl(t.id),op=talOpen(t),mx=l>=t.max,can=op&&!mx&&f>=talCost(t);
      h+=`<div class="card ${op?'':'locked'}" data-talc="${t.id}"><div class="ic" style="color:${pc}">${op?t.ic:'🔒'}</div><div><div class="t">${t.n} <span style="color:var(--dim)">${l}/${t.max}</span></div><div class="d">${op?t.d:'Requiert : '+t.req.map(r=>TAL.find(z=>z.id===r).n).join(' + ')}</div></div>
      <button class="buy ${mx?'max':can?'ok':''}">${mx?'MAX':talCost(t)+' pt'+(talCost(t)>1?'s':'')}</button></div>`})});
  if(Object.keys(S.rpg.car).length)h+=`<div class="section">CHOIX DE CARRIÈRE</div>`+Object.entries(S.rpg.car).map(([lv,k])=>{const c=CAREER.find(c=>c.lv==lv);return c?`<div class="ms on">✔ Niv. ${lv} — ${c[k][0]} : ${c[k][1]}</div>`:''}).join('');
  return h;
}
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
  const done=CHO[c].filter((_,j)=>S.rpg.cho[c+'_'+j]).length,sig=c+':'+done+':'+(T.choPop||'');if($('#gObj').dataset.sig===sig)return;$('#gObj').dataset.sig=sig;
  $('#objH').innerHTML=`📋 CHAPITRE ${c+1} · ${done}/4${S.rpg.mast[c]?' ★':''}`;
  $('#objL').innerHTML=CHO[c].map(([t],j)=>{const id=c+'_'+j,ok=S.rpg.cho[id];return`<div class="obj ${ok?'ok':''} ${T.choPop===id?'pop':''}">${ok?'✔':'○'} ${t}</div>`}).join('')+(done<4?`<div class="obj-r">Récompense : XP · les 4 = ★ +1 point de talent</div>`:'');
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
  const r=S.rpg;r.xp+=v;if(src&&v>=6)xpFly(v);
  while(r.xp>=xpNeed(r.lv)){r.xp-=xpNeed(r.lv);r.lv++;levelUp(r.lv)}
}
function xpFly(v){
  if(S.lowfx)return;const st=$('#stage').getBoundingClientRect(),tg=$('#xpBar').getBoundingClientRect(),el=document.createElement('div');el.className='xpfly';el.textContent='+'+Math.round(v)+' XP';
  el.style.left=(st.left+st.width/2+rnd(-60,60))+'px';el.style.top=(st.top+st.height*.4)+'px';document.body.appendChild(el);
  requestAnimationFrame(()=>{el.style.transform=`translate(${tg.left+tg.width/2-(st.left+st.width/2)}px,${tg.top-(st.top+st.height*.4)}px) scale(.6)`;el.style.opacity='.2'});setTimeout(()=>el.remove(),950);
}
function levelUp(lv){
  if(S.time<3)return;const el=$('#lvup');$('#lvN').textContent=lv;$('#lvS').textContent='+1 point de talent'+(lv%5===0?' · +1 bonus (palier)':'')+(CAREER.some(c=>c.lv===lv)?' · choix de carrière !':'');
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600);
  sfx('lvl');confetti();v8Shock(lv);note('⬆','Niveau '+lv+' atteint');dot('tal',1);$('#rpg').classList.remove('lvl');void $('#rpg').offsetWidth;$('#rpg').classList.add('lvl');
  if(lv===2&&!S.flags.t_tal){S.flags.t_tal=1;setTimeout(()=>say('MAYA',"Niveau 2 ! Chaque niveau donne un point de TALENT (onglet TALENTS, ou clic sur ton niveau en haut). Trois voies : Bruno, Lina ou NEURON. Et c'est réinitialisable gratuitement."),2700)}
}
function renderRpg(){const r=S.rpg,n=xpNeed(r.lv);$('#lvB').textContent='NV '+r.lv;$('#xpI').style.width=clamp(r.xp/n*100,0,100)+'%';$('#xpT').textContent=fmt(Math.floor(r.xp))+' / '+fmt(n)+' XP';
  const f=ptsFree();$('#ptB').textContent=f>0?f:'';$('#ptB').style.display=f>0?'':'none';$('#tabTal').classList.toggle('glow',f>0)}
$('#rpg').onclick=()=>{document.querySelector('.tab[data-t=tal]').click()};
function tickRpg(){ // once per second
  if(!S.rpg.init){S.rpg.init=1;if(S.life>1e3){const lv=Math.min(40,Math.floor(Math.log10(S.life)*1.7));S.rpg.lv=Math.max(1,lv);S.rpg.xp=0;T.xs=xpSnap();setTimeout(()=>say('MAYA',`Mise à jour : tu as maintenant des NIVEAUX et des TALENTS. Vu ton parcours, tu démarres au niveau ${S.rpg.lv}. Tes points t'attendent dans l'onglet TALENTS.`),4000)}}
  if(totCores&&S.cl.some((c,i)=>ghz(i)>=1.5))S.flags.g15=1;if(S.lv.uplink>=10)S.flags.up10=1;if(D.syn&&D.syn.length)S.flags.syn1=1;if(S.cl.length>=3)S.flags.cl3=1;
  tickXp();tickCho();
  const c=CAREER.find(c=>S.rpg.lv>=c.lv&&!S.rpg.car[c.lv]);if(c&&idle()&&!T.sp&&!T.raid&&S.time>(T.carNext||0))careerAsk(c);
}

