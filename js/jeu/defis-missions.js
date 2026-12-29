/* jeu/defis-missions.js — récompenses du jour et missions */
'use strict';
/* ---- daily ---- */
function daily(){
  const d=new Date().toDateString();if(S.daily.day===d)return;
  const y=new Date(Date.now()-864e5).toDateString(),first=!S.daily.day;
  S.daily.streak=S.daily.day===y?Math.min(7,S.daily.streak+1):1;S.daily.day=d;
  if(first&&S.time<5)return;
  const v=Math.max(S.lastRate*300,100)*S.daily.streak;earn(v);
  addBuff({id:'daily',label:'☀ BONUS DU JOUR x2',income:2,dur:120});
  modal(`<h2 style="color:var(--gold)">☀ BONUS QUOTIDIEN</h2><p>Jour ${S.daily.streak} de ta série. Reviens demain pour un plus gros bonus (jusqu'à x7) !</p>
  <div class="streak">${[1,2,3,4,5,6,7].map(n=>`<i class="${n<=S.daily.streak?'on':''}">J${n}</i>`).join('')}</div>
  <div class="money" style="margin-bottom:6px">+${$f(v)}</div><p>+ revenus x2 pendant 2 minutes</p><button class="bigbtn o" onclick="closeModal()">RÉCUPÉRER</button>`);
}
function scheduleEvent(){T.nextEvent=S.time+rnd(40,85)/(1+.3*R('hype'))}
function fireEvent(){
  scheduleEvent();
  const pool=[['gold',45],['viral',25],['rush',15],['patch',10]];
  if(S.chapter>=1)pool.push(['heat',15]);
  if(S.chapter>=2)pool.push(['investor',12]);
  if(S.chapter>=3)pool.push(['omni',12],['sabotage',8],['outage',5]);
  if(S.chapter>=1)pool.push(['blackfriday',4]);
  if(S.chapter>=2)pool.push(['hackathon',6]);
  if(S.chapter>=5)pool.push(['solar',8]);
  if(S.chapter>=1)pool.push(['rain',5],['dilemma',14]);
  if(S.chapter>=3)pool.push(['mini',10]);
  if(Object.keys(S.sp||{}).length)pool.push(['sp',22]);
  pool.push(...v8Pool());
  let r=Math.random()*pool.reduce((a,p)=>a+p[1],0),ev;for(const p of pool){if((r-=p[1])<0){ev=p[0];break}}
  if(ev)S.stat.ev[ev]=(S.stat.ev[ev]||0)+1;
  if(ev==='gold')spawnGolden();
  if(ev==='viral'){addBuff({id:'viral',label:'📈 VIRAL x4 demande',demand:4,dur:30});banner('PIC VIRAL !','#39d6ff');say('SYS',"Un influenceur parle de nous : demande x4 pendant 30s. Tes cœurs suivent ?");S.flags.viral=1;sfx('event')}
  if(ev==='heat'){addBuff({id:'heat',label:'🌡 CANICULE -40% refroid.',cool:.6,dur:40,bad:1});banner('CANICULE','#ff4d5e');say('MAYA',"Canicule ! Le refroidissement perd 40% pendant 40s. Baisse pas les bras.");sfx('bad')}
  if(ev==='omni'&&!T.raid&&!(T.truce>S.time)&&!(tl('n6')&&Math.random()<.35))startRaid();
  if(ev==='dilemma'){if($('#modal').classList.contains('on')||SC)spawnGolden();else dilemma()}
  if(ev==='mini'){if($('#modal').classList.contains('on')||SC)spawnGolden();else miniOffer()}
  if(ev==='sabotage'){if(T.ct){T.ct=null;T.nextCt=S.time+30;say(raider(),raider()==='KRELL'?"Votre client a reçu une offre qu'il ne pouvait pas refuser. Contrat annulé. Désolé. Pas désolé.":"Contrat annulé. Une offre anonyme a convaincu votre client.")}
    else{addBuff({id:'poach',label:'🕴 DÉBAUCHAGE -40% demande',demand:.6,dur:25,bad:1});say(raider(),raider()==='KRELL'?"J'offre un mois gratuit à vos utilisateurs. Juste pour voir.":"Un mois gratuit pour vos utilisateurs. Rien de personnel.")}
    banner('SABOTAGE OMNICORP','#ff4d5e');sfx('bad')}
  if(ev==='outage'){addBuff({id:'outage',label:'🌐 PANNE MONDIALE · demande x3',demand:3,income:1.5,dur:30});banner('PANNE CHEZ OMNICORP','#39d6ff');say('NEWS',"Les serveurs d'OmniCorp sont tombés dans le monde entier. Leurs clients débarquent chez nous : demande x3 !");sfx('event')}
  if(ev==='blackfriday'){addBuff({id:'bf',label:'🛒 BLACK FRIDAY · demande x10',demand:10,dur:15});banner('BLACK FRIDAY !','#ffd84d');say('LINA',"Black Friday ! Demande x10 pendant 15s. Si les cœurs ne suivent pas, je le saurai.");sfx('event');shake()}
  if(ev==='hackathon'){addBuff({id:'hack',label:'💻 HACKATHON · clics x3',click:3,dur:20});banner('HACKATHON','#3dffa0');say('MAYA',"Hackathon au bureau ! Tout le monde tape sur les claviers : clics x3 pendant 20s.");sfx('event')}
  if(ev==='rain')bonusRain();
  if(ev==='sp'&&!spLite())spawnGolden();
  if(ev==='solar'){addBuff({id:'solar',label:'☀ ÉRUPTION SOLAIRE',cool:.5,demand:.7,dur:20,bad:1});banner('ÉRUPTION SOLAIRE','#ffae3d');say('BRUNO',"Éruption solaire ! Les satellites encaissent : refroidissement /2 et liaisons brouillées pendant 20s.");sfx('bad');shake()}
  if(ev==='investor')investor();
  if(ev&&ev.startsWith('v8'))v8Event(ev);if(ev&&ev.startsWith('v9'))v9Event(ev);
  if(ev==='rush'){addBuff({id:'rush',label:'⏰ HEURE DE POINTE',demand:2,income:1.5,dur:25});banner('HEURE DE POINTE','#39d6ff');say('NEWS',"Tout le monde se connecte en même temps : demande x2 et revenus x1.5 pendant 25s !");sfx('event')}
  if(ev==='patch'){const b=cheapest();if(b){upInc(b[0],b[1]);calc();renderShop(true);S.flags.patch=1;banner('PATCH : '+b[0].name+' +1','#3dffa0');say('SYS',`Mise à jour firmware : <b>${b[0].name}</b> gagne un niveau gratuit.`);sfx('event')}}
}
/* ---- missions: 3 persistent objectives; abs = goal is an absolute value, else progress since `base` ---- */
const maxGhz=()=>Math.max(...S.cl.map((c,i)=>ghz(i)));
const MI={
 ghz:{abs:1,ok:()=>S.cl.some(c=>c.clock<55),mk:()=>Math.round((maxGhz()+.5)*10)/10,txt:g=>`Atteindre ${g.toFixed(1)} GHz sur un cluster`,val:maxGhz,f:v=>v.toFixed(1)},
 cores:{abs:1,ok:()=>totCores()+3<=16*S.cl.length,mk:()=>totCores()+3,txt:g=>`Avoir ${g} cœurs au total`,val:totCores},
 crit:{mk:()=>10,txt:g=>`Réussir ${g} clics critiques`,val:()=>S.crits},
 orbs:{mk:()=>3,txt:g=>`Attraper ${g} bonus flottants`,val:()=>S.orbs},
 squash:{ch:1,mk:()=>3,txt:g=>`Écraser ${g} bugs`,val:()=>S.squash},
 ct:{mk:()=>2,txt:g=>`Remplir ${g} contrats`,val:()=>S.contracts},
 keys:{mk:()=>150,txt:g=>`Frapper ${g} fois ESPACE`,val:()=>S.keys},
 earn:{mk:()=>Math.max(100,D.base*600),txt:g=>`Gagner ${$f(g)}`,val:()=>S.life,f:$f},
 gold:{mk:()=>2,txt:g=>`Attraper ${g} paquets dorés`,val:()=>S.golden},
};
const misProg=m=>{const d=MI[m.k];return d.abs?d.val():d.val()-m.base};
function newMission(){
  const used=S.missions.map(m=>m.k),pool=Object.keys(MI).filter(k=>!used.includes(k)&&S.chapter>=(MI[k].ch||0)&&(!MI[k].ok||MI[k].ok()));
  const k=pool[Math.floor(Math.random()*pool.length)],d=MI[k];return{k,goal:d.mk(),base:d.abs?0:d.val()};
}
function tickMissions(){
  if(S.life<10)return;
  S.missions=S.missions.filter(m=>m&&MI[m.k]);while(S.missions.length<(achCount()>=10?4:3))S.missions.push(newMission());
  S.missions.forEach((m,n)=>{if(misProg(m)<m.goal)return;
    const v=Math.max(D.base*90,50)*(S.choice.board==='b'?1.5:1);earn(v);S.missDone++;let extra='';
    if(S.chapter>=4){const w=1+Math.floor(S.tapeouts/2);S.wafers+=w;S.waferLife+=w;extra=' + '+w+' ◈'}
    banner('MISSION ACCOMPLIE','#ffd84d');floats.push({x:W/2,y:H*.5,t:'+'+$f(v)+extra,life:1.6,c:'#ffd84d',s:18});burst(W/2,H*.45,40,'#ffd84d');sfx('ach');
    S.missions[n]=newMission(); // excludes kinds in use (incl. this one) → variety
  });
}
