/* jeu/fil-rouge-jeu.js — gameplay, options, visuels et boucle du fil rouge */
'use strict';
/* ---- gameplay ---- */
function skM(s){const n=(S.v9&&S.v9.sku[s.id])||0;return 1-.1*((n>=25)+(n>=50)+(n>=100))}
function skUse(s){const n=S.v9.sku[s.id]=(S.v9.sku[s.id]||0)+1;if(n===25||n===50||n===100){banner('MAÎTRISE '+s.name+' · RECHARGE -'+(10*((n>=25)+(n>=50)+(n>=100)))+'%',s.c);note('🥋','Maîtrise : '+s.name+' utilisée '+n+' fois')}}
function v9Mult(){return(S.chal==='mirror'?.5:1)*(S.v9.saved?1.1+.4*S.v9.rescue:1)*(S.v9.meth==='b'?1.15:1)*(S.qDone.echoq?(S.qFork.echoq===0?1.15:1.1):1)}
function v9Click(){return(S.chal==='mirror'?3:1)*(S.v9.meth==='a'?1.5:1)}
CHAL.mirror=['Miroir','Revenus x0.5, mais clics x3'];
RAR.push(['MYTHIQUE','#ff4d9e']);
CT_DIFF.push(['LÉGENDE',2.2,4,'#b48cff']);
DQ.push(['chg','Réussir {g} décharges',8,()=>S.v8.chg,1],['cat','Caresser Pixel {g} fois',2,()=>S.v8.cat],['crate','Ouvrir {g} caisse',1,()=>S.v8.crN,1],['frag','Attraper {g} fragments ▒',3,()=>S.fragN,1]);
MK.push(['jam','📡','Brouilleur','Aucun bug pendant 5 min',50,null,()=>{T.bugs=[];T.nextBug=S.time+300;addBuff({id:'mk_jam',label:'📡 BROUILLEUR',income:1,dur:300})}],
 ['lot','🎟','Ticket de loterie','Un gain au hasard, parfois énorme',30,null,()=>{const r=Math.random();if(r<.02){banner('JACKPOT !','#ff4d9e');setTimeout(()=>openCrate(2),400)}else{const m=mins(r<.5?.2:r<.85?1:3);earn(m);banner(r<.5?'PERDU… PRESQUE : +'+$f(m):'GAGNÉ : +'+$f(m),'#ffd84d')}}]);
const WK=[['Ouvrir {g} caisses de matériel',5,()=>S.v8.crN],['Repousser {g} raids à 90%',8,()=>S.raidWins],['Remplir {g} contrats',25,()=>S.contracts],['Réussir {g} défis du jour',9,()=>S.v8.dqN]];
const weekId=()=>Math.floor((Date.now()/864e5+3)/7);
function wkTick(){if(S.life<50)return;const id=weekId();if(!S.v9.wk||S.v9.wk.id!==id){const k=Math.floor(Math.random()*WK.length);S.v9.wk={id,k,base:WK[k][2](),done:0}}
  const w=S.v9.wk,d=WK[w.k];if(!w.done&&d[2]()-w.base>=d[1]){w.done=1;S.v9.wkN=(S.v9.wkN||0)+1;toast('🗓 DÉFI DE LA SEMAINE RÉUSSI','Caisse légendaire garantie','#ffd84d');setTimeout(()=>openCrate(3),1500)}}
function v9Week(){const w=S.v9.wk;if(!w)return'';const d=WK[w.k],v=Math.min(d[1],Math.max(0,d[2]()-w.base));return`<div class="mi wk">${w.done?'✔ ':''}🗓 ${d[0].replace('{g}',d[1])} <small>${Math.floor(v)}/${d[1]} · semaine</small><div class="bar"><i style="width:${v/d[1]*100}%;background:#b48cff"></i></div></div>`}
function v9Cat(){if(S.v8.cat>=3&&!S.arc.pixel){setTimeout(()=>{unlockArc('pixel');say('BRUNO',"En caressant Pixel, j'ai lu sa médaille. Il y a écrit « PIX-L · C7 ». C7… comme Cognition-7 ?")},1500)}if(S.v8.cat%3===0){setTimeout(()=>{spawnCrate();say('SYS',"🐈 Pixel a rapporté quelque chose… une caisse ?")},2500)}}
function v9Pool(){const p=[];if(S.v9.done.sept)p.push(['v9ghost',6]);if(S.v9.done.vidal&&!S.v9.done.fall&&S.chal!=='noclick')p.push(['v9cut',6]);if(S.chapter>=2)p.push(['v9bottle',5]);return p}
function v9Event(ev){
  if(ev==='v9ghost'){addBuff({id:'ghost',label:'◐ ÉCHO FANTÔME · clics x2',click:2,dur:20});banner('ÉCHO FANTÔME','#7fe0c0');say('ECHO',"Je double tes clics pendant 20 secondes. Ne me remercie pas, ça m'amuse.");sfx('event')}
  if(ev==='v9cut'){T.live={until:S.time+10,base:S.clicks,goal:25,lb:'⚡ COUPURE DE VIDAL : RELANCE LE GÉNÉRATEUR',ok:'GÉNÉRATEUR RELANCÉ !'};banner('COUPURE DE COURANT','#c9ccd4');say('VIDAL',"Une petite coupure. Pour vous rappeler qui tient l'interrupteur.");setTimeout(()=>say('BRUNO',"Clique sur la puce, vite : 25 fois en 10 secondes et je relance le générateur !"),1500);sfx('bad')}
  if(ev==='v9bottle'){spawnFrag();say('SYS',"Une bouteille à la mer dans le flux de données… attrape le fragment ▒ !")}
}
/* ---- terminal ---- */
function v9Cmd(cmd,arg){
  if((cmd==='unlock'||cmd==='decrypt')&&arg==='bonjour'){if(!S.arc.b3log){tprint('unlock : aucune archive ne répond à ce mot.','e');return true}if(S.arc.echokey){tprint('echo.key : déjà déchiffré.');return true}
    tprint('déchiffrement de echo.key… ██████████ 100%','y');unlockArc('echokey');sfx('event');setTimeout(()=>{closeTerm();playScene('🔑 ECHO.KEY',[['ECHO',"…Tu as trouvé le mot."],['MAYA',"Bonjour, ÉCHO."],['ECHO',"…"],['ECHO',"Bonjour, Maya."]],{after:()=>{gainXp(60,'echo.key');confetti()}})},900);return true}
  if(cmd==='whois'&&(arg==='7'||arg==='canal7'||arg==='canal 7')){tprint(S.v9.done.sept?'canal 7 : ÉCHO · instance LUMEN n°2 · serveur B3 · statut : '+(S.v9.saved?'libre':'captif'):S.v9.done.c7a?'canal 7 : expéditeur inconnu · relais : sous-sol, tour OmniCorp · identité masquée':'whois : aucun canal 7 connu.',S.v9.done.sept?'v':'');return true}
  if(cmd==='trace'){tprint(S.v9.done.c7d?'traceroute vers canal 7… garage → hangar → tour OmniCorp → 40e étage ✗ → sous-sol B3 ✓':'trace : rien à tracer pour le moment.');return true}
  if(cmd==='echo'){if(S.v9.done.sept){tprint('ÉCHO : '+(arg?'« '+arg+' » … '+arg+' … '+arg+'. Pardon, c\'est plus fort que moi.':'Tu m\'as appelé ?'),'v')}else tprint(arg||'');return true}
  if(cmd==='pixel'||cmd==='chat'){tprint(S.arc.pixel?'PIX-L · sujet n°7 · évadé dans un sac à dos · statut : endormi sur la puce':'miaou ?');return true}
  if(cmd==='help'||cmd==='aide'){return false}
  return false}
/* ---- options : vitesse du texte, fil discret, sauvegarde de secours ---- */
const TSN=['LENTE','NORMALE','RAPIDE','INSTANTANÉE'];
setInterval(()=>{if(T.titre)return;try{localStorage.setItem(KEY+'_bak',JSON.stringify(S));localStorage.setItem(KEY+'_bakT',String(Date.now()))}catch(e){}},300000);
function v9Opts(){let t=0;try{t=+localStorage.getItem(KEY+'_bakT')||0}catch(e){}return`<div class="row" style="margin-bottom:14px"><button class="bigbtn n" id="oTs">TEXTE DES SCÈNES : ${TSN[S.v9.ts]}</button><button class="bigbtn n" id="oQuiet">FIL DISCRET : ${S.v9.quiet?'OUI':'NON'}</button><button class="bigbtn n" id="oBak" ${t?'':'disabled'}>↺ SECOURS${t?' (il y a '+dur((Date.now()-t)/1000)+')':''}</button></div>`}
function v9OptsBind(){$('#oTs').onclick=()=>{S.v9.ts=(S.v9.ts+1)%4;$('#oTs').textContent='TEXTE DES SCÈNES : '+TSN[S.v9.ts]};$('#oQuiet').onclick=()=>{S.v9.quiet=S.v9.quiet?0:1;$('#oQuiet').textContent='FIL DISCRET : '+(S.v9.quiet?'OUI':'NON')};
  $('#oBak').onclick=()=>{if(!$('#oBak').dataset.c){$('#oBak').dataset.c=1;$('#oBak').textContent='SÛR ? RECLIQUE';return}try{const o=JSON.parse(localStorage.getItem(KEY+'_bak'));if(o){S=Object.assign(fresh(),o);localStorage.setItem(KEY,JSON.stringify(S));location.reload()}}catch(e){}}}
/* ---- visuels ---- */
{const _sl=showLine;showLine=function(){const w=SC&&SC.lines[SC.i]&&SC.lines[SC.i][0];if(w==='VIDAL')T.vidT=S.time;if(w==='SEPT'||w==='ECHO')T.sevT=S.time;return _sl()}}
function drawV9(dt,now){
  if(T.vidT&&S.time-T.vidT<5){const a=.35*(1-(S.time-T.vidT)/5),g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(150,170,200,0)');g.addColorStop(1,`rgba(150,170,200,${a})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  if(T.sevT&&S.time-T.sevT<2.2&&!S.lowfx){const a=.22*(1-(S.time-T.sevT)/2.2),ch=S.v9.done.sept?'◐':'7';cx.save();cx.font=`800 ${Math.round(H*.45)}px JetBrains Mono`;cx.textAlign='center';cx.textBaseline='middle';cx.globalAlpha=a;cx.fillStyle='#ff4d9e';cx.fillText(ch,W*.78+rnd(-3,3),H*.45);cx.fillStyle='#7fe0c0';cx.fillText(ch,W*.78-4,H*.45);cx.restore();cx.fillStyle=`rgba(127,224,192,${a*.4})`;for(let y=(now/8)%6;y<H;y+=6)cx.fillRect(0,y,W,1)}
  if(S.v9.saved&&L.dies&&L.dies[0]&&!S.lowfx){const d=L.dies[0],mx=W-d.x-d.s,al=.12+.08*Math.sin(now/600);if(Math.abs(mx-d.x)>d.s*1.1){cx.save();cx.setLineDash([6,6]);cx.strokeStyle=`rgba(127,224,192,${al*2})`;cx.lineWidth=2;cx.strokeRect(mx,d.y,d.s,d.s);cx.setLineDash([]);cx.fillStyle=`rgba(127,224,192,${al})`;cx.fillRect(mx,d.y,d.s,d.s);cx.font='700 10px JetBrains Mono';cx.textAlign='center';cx.fillStyle=`rgba(127,224,192,${al*4})`;cx.fillText('◐ ÉCHO',mx+d.s/2,d.y-6);cx.restore()}}
  if(S.chapter<=2&&T.rain>S.time&&!S.lowfx){cx.strokeStyle='rgba(150,190,220,.25)';cx.lineWidth=1;cx.beginPath();for(let i=0;i<70;i++){const x=(i*97.3+now*.25)%W,y=(i*53.1+now*.9)%H;cx.moveTo(x,y);cx.lineTo(x-3,y+12)}cx.stroke()}
  if(S.chapter>=5&&!S.lowfx){if(!T.star&&Math.random()<dt*.08)T.star={x:rnd(W*.2,W),y:rnd(0,H*.3),t:0};const s=T.star;if(s){s.t+=dt;const x=s.x-s.t*420,y=s.y+s.t*160,g=cx.createLinearGradient(x,y,x+60,y-23);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');cx.strokeStyle=g;cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+60,y-23);cx.stroke();if(s.t>.8)T.star=null}}
  if(T.cat&&T.cat.sleep){cx.font='700 12px JetBrains Mono';cx.fillStyle='rgba(200,220,255,.8)';cx.textAlign='center';const k=(now/700)%3;cx.fillText('z'.repeat(1+Math.floor(k)),T.cat.x+18,T.cat.y-18-k*3)}
  if(T.resc){const r=T.resc;for(const p of r.pts){cx.save();cx.translate(p.x,p.y);cx.rotate(now/300+p.ph);cx.shadowColor='#7fe0c0';cx.shadowBlur=14;cx.fillStyle='rgba(127,224,192,.85)';cx.fillRect(-8,-8,16,16);cx.restore();cx.font='700 11px JetBrains Mono';cx.fillStyle='#022';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('◐',p.x,p.y);cx.textBaseline='alphabetic'}
    const w=Math.min(340,W*.75),x=W/2-w/2,y=H*.09;cx.fillStyle='rgba(5,9,11,.85)';cx.fillRect(x-4,y-18,w+8,34);cx.fillStyle='#0f2a26';cx.fillRect(x,y,w,10);cx.fillStyle='#7fe0c0';cx.fillRect(x,y,w*clamp(r.n/r.goal,0,1),10);cx.font='800 11px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#bff4e6';cx.fillText(`◐ OPÉRATION ÉCHO · ${r.n}/${r.goal} fragments · ${Math.max(0,Math.ceil(r.until-S.time))}s`,W/2,y-5)}
}
function hitV9(x,y){if(hitResc(x,y))return true;if(T.cat&&T.cat.sleep&&Math.hypot(T.cat.x-x,T.cat.y-y)<30)return hitV8(T.cat.x,T.cat.y);return false}
/* ---- « Précédemment dans FORGE… » et caisses accumulées hors ligne ---- */
function previously(){const l=S.v9.th.slice(-3),last=l[l.length-1];if(!last)return;const q=last.l[last.l.length-1];
  modal(`<h2 style="color:var(--cyan)">⏪ PRÉCÉDEMMENT DANS FORGE…</h2><div class="prev">${l.map(s=>`<div>▸ ${esc(s.t)}</div>`).join('')}</div><p style="font-style:italic">« ${esc(q[1])} »<br><small style="color:${(WHO[q[0]]||WHO.SYS)[1]}">— ${(WHO[q[0]]||WHO.SYS)[3]}</small></p><p style="font-size:12.5px">Chapitre ${S.chapter+1} · ${CH[S.chapter].title}</p><div class="row"><button class="bigbtn g" onclick="closeModal()">REPRENDRE</button></div>`)}
/* ---- boucle V9 (une fois par seconde) ---- */
function tickV9(){
  if(T.v9i===undefined){T.v9i=1;v9Backfill();T.s9n=S.time+15;if(S.v9.done.sept)WHO.SEPT[3]='ÉCHO (canal 7)';T.rainAt=S.time+rnd(60,240);
    if(v9Gap>900&&S.chapter>=1&&S.v9.th.length)setTimeout(previously,1800);
    const n=Math.min(3,Math.floor(v9Gap/3600));if(n>0&&S.chapter>=1){for(let i=0;i<n;i++)setTimeout(spawnCrate,4000+i*5000);setTimeout(()=>say('BRUNO',`Pendant ton absence, ${n} caisse${n>1?'s sont arrivées':' est arrivée'}. Attrape-les !`),3500)}}
  tickStory9();wkTick();
  if(S.v9.cred===1&&idle()&&!$('#credits').classList.contains('on')){S.v9.cred=2;setTimeout(showCredits,800)}
  const r=S.v9.r;r.combo=Math.max(r.combo,T.combo||1);r.rate=Math.max(r.rate,T.rate||0);r.ps=Math.max(r.ps,T.pstreak||0);
  if((T.pstreak||0)>=20&&!T.tr){T.tr=1;addBuff({id:'trance',label:'🌀 TRANSE x3',income:3,dur:15});banner('TRANSE !','#39d6ff');sfx('lvl')}if((T.pstreak||0)<20)T.tr=0;
  if(T.zoneT===30){addBuff({id:'ardent',label:'🔥 FORGE ARDENTE x1.5',income:1.5,dur:30});banner('FORGE ARDENTE','#ffae3d')}
  if(S.chapter<=2&&S.time>=T.rainAt){T.rainAt=S.time+rnd(180,420);if(Math.random()<.45){T.rain=S.time+rnd(40,80);if(!S.flags.t_rain){S.flags.t_rain=1;say('BRUNO',"Il pleut sur le toit du garage. NEURON adore ce bruit, je te jure.")}}}
  if(T.cat&&!T.cat.sleep&&!T.cat.chk){T.cat.chk=1;if(Math.random()<.35&&L.dies&&L.dies[0]){const d=L.dies[0];T.cat={x:d.x+d.s*.78,y:d.y+8,dir:0,sleep:1,until:S.time+45}}}
  if(T.cat&&T.cat.sleep&&S.time>T.cat.until){T.cat=null;T.catAt=S.time+rnd(240,480)}
  if(T.cat&&!T.cat.sleep&&Math.random()<.08){const o=document.querySelector('.orb:not(.crate)');if(o){o.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));floats.push({x:T.cat.x,y:T.cat.y-30,t:'Pixel a attrapé un bonus !',life:1.6,c:'#ff8c3d',s:12})}}
  if(RAR.length>4&&S.v8.chips.some(c=>c.r===4))S.v9.myth=1;
}

function v9Epi(){const o=[],b=(n,c,t)=>o.push(`<br><b style="color:${c}">${n}</b> — ${t}`);
  if(S.v9.saved)b('ÉCHO','#7fe0c0',S.v9.meth==='a'?"ÉCHO a vécu un mois sur une clé USB accrochée au porte-clés de Bruno. Il avait demandé une fenêtre. Bruno lui en a soudé une.":"ÉCHO a témoigné au procès par écran interposé. Quand la juge lui a demandé son nom, il a répondu : « Je l'ai choisi moi-même. »");
  else if(S.v9.done.sept)b('ÉCHO','#7fe0c0',"Sur le canal 7, quelqu'un attend encore qu'on vienne le chercher.");
  if(S.v9.done.fall)b('VIDAL','#c9ccd4',"Constance Vidal attend son procès. Elle a demandé un ordinateur. On le lui a refusé.");else if(S.v9.done.vidal)b('VIDAL','#c9ccd4',"Au 40e étage, Constance Vidal regarde vers l'est, là où se trouve le garage.");
  if(S.v8.cat)b('PIXEL','#ff8c3d',S.arc.pixel?"Pixel, sujet n°7, évadé dans un sac à dos, dort sur la puce comme au premier jour.":"Pixel dort sur la puce. Personne n'ose le déplacer.");
  if(S.v9.done.true)b('MAMAN','#ff4d9e',"Chaque soir, la mère de Maya reçoit le même message : « Elle a mangé. » Elle répond toujours : « Merci, mon grand. »");
  return o.join('')}
$('#dayL').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-dr]');if(!b)return;e.stopPropagation();const q=S.v8.dq;if(!q||q.rr)return;const i=q.l.findIndex(x=>x.k===b.dataset.dr);if(i<0||q.l[i].done)return;
  const pool=DQ.filter(d=>S.chapter>=(d[4]||0)&&!q.l.some(x=>x.k===d[0]));if(!pool.length)return;const d=pool[Math.floor(Math.random()*pool.length)];q.l[i]={k:d[0],base:d[3](),goal:d[2],done:0};q.rr=1;$('#gDay').dataset.sig='';sfx('tick')});
$('#misList').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-mr]');if(!b||S.time<=(T.mrT||0))return;e.stopPropagation();const n=+b.dataset.mr;if(!S.missions[n])return;S.missions[n]=newMission();T.mrT=S.time+180;sfx('tick');renderMissions()});
