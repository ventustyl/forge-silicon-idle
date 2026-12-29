/* jeu/ameliorations-suite.js — contenu, clic chargé, dessin, boucle associée */
'use strict';
/* ---- #34 #35 #36 #37 #38 #40 contenu ---- */
VIPQ.push(["un facteur","« Optimise ma tournée. Mais garde la boulangerie. »"],["une chorale","« Un canon à 12 voix sur le thème du Wi-Fi. »"],["un dragon (déguisé)","« Comment cacher un trésor des impôts ? Hypothétiquement. »"],["une bibliothécaire","« Classe 40 000 livres par odeur. »"],["un robot aspirateur","« Pourquoi les chaussettes ? Pourquoi toujours les chaussettes ? »"],["Pixel le chat","« Miaou. (Traduction : plus de croquettes, merci.) »"]);
JOURNAL.push("Pixel a dormi sur mon dissipateur. Je n'ai pas osé chauffer.","J'ai ouvert une caisse de matériel. Dedans, il y avait une autre caisse. Bruno a ri pendant dix minutes.","Une enfant m'a écrit. Je garde sa lettre dans un secteur que personne ne peut effacer.","Lina a négocié avec le marchand de café. Le marchand a perdu. Il a souri quand même.","Je collectionne les anciennes versions de moi-même. Chaque puce a son caractère.");
DIL.push({id:'cat',ch:1,who:'BRUNO',q:"Pixel, le chat du garage, a fait ses griffes sur un câble. Bruno veut lui construire un arbre à chat en dissipateurs.",
  a:['LAISSER BRUNO BRICOLER',"BRUNO ♥+1 · refroidissement x1.5 pendant 90s",()=>{aff('BRUNO',1);addBuff({id:'dilc',label:'🐈 ARBRE À CHAT',cool:1.5*dg(),dur:90})}],
  b:['RANGER LES CÂBLES',"+3 minutes de revenus tout de suite",()=>earn(mins(3))]},
 {id:'school',ch:2,who:'LINA',q:"Une école demande à visiter le garage. Lina trouve que c'est une perte de temps. Maya trouve que c'est important.",
  a:['OUVRIR LES PORTES',"NEURON ♥+1 · demande x2 pendant 60s",()=>{aff('NEURON',1);addBuff({id:'dilo',label:'🏫 PORTES OUVERTES',demand:2*dg(),dur:60})}],
  b:['ÉCOUTER LINA',"LINA ♥+1 · +4 minutes de revenus",()=>{aff('LINA',1);earn(mins(4))}]},
 {id:'loan',ch:3,who:'KRELL',q:"Krell propose de « prêter » un ingénieur d'OmniCorp pour une semaine. Il jure qu'il n'y a aucune arrière-pensée.",
  a:['ACCEPTER, MÉFIANTE',"KRELL ♥+1 · clics x3 pendant 45s",()=>{aff('KRELL',1);addBuff({id:'dilk',label:'🕴 RENFORT',click:3*dg(),dur:45})}],
  b:['REFUSER POLIMENT',"BRUNO ♥+1 · un bonus flottant apparaît",()=>{aff('BRUNO',1);spawnOrb()}]});
ACH.push(['dq1','☀','Routine','Réussir un défi du jour',()=>S.v8.dqN>=1],['dq10','📅','Discipline','Réussir 10 défis du jour',()=>S.v8.dqN>=10],['crate','📦','Déballage','Ouvrir une caisse de matériel',()=>S.v8.crN>=1],['leg','🌟','Légendaire !','Obtenir un objet ou une puce légendaire',()=>S.v8.leg>=1],
 ['cat','🐈','Ami des chats','Caresser Pixel 10 fois',()=>S.v8.cat>=10],['rec','🎆','Records en série','Doubler 5 fois ton record de revenus',()=>S.v8.recN>=5],['chg','💥','Haute tension','Réussir 25 décharges',()=>S.v8.chg>=25],['mk','🛒','Bon client','Acheter 10 boosts au Marché de Lina',()=>S.v8.mk>=10],
 ['ct3','🔗','Série gagnante','Remplir 3 contrats d\'affilée',()=>S.v8.ctBest>=3],['zen','🧘','Esprit zen','Réussir le défi de tape-out « Zen »',()=>!!S.chalDone.zen]);
CODEX.push(['pixel','🐈','Pixel, le chat du garage',"Personne ne sait d'où il vient. Il dort sur les dissipateurs, ignore Krell et ronronne à 25 Hz, la fréquence exacte d'un ventilateur heureux.",()=>S.v8.cat>=1],
 ['market','🛒','Le Marché de Lina',"Lina achète du café, de la pub et de la glace carbonique en gros, et les revend à Maya « au prix d'ami ». Personne n'a jamais vu la facture d'ami.",()=>S.v8.mk>=1],
 ['chips','◈','La vitrine des puces',"Chaque génération de NEURON laisse une puce derrière elle. Maya les garde toutes dans une vitrine. Certaines brillent plus que d'autres.",()=>S.v8.chips.length>=1]);
CHAL.zen=['Zen','Compétences désactivées'];
MI.vip={ch:1,mk:()=>2,txt:g=>`Attraper ${g} requêtes VIP ◆`,val:()=>S.vipN||0};
MI.perf={ch:1,mk:()=>12,txt:g=>`Réussir ${g} overclocks PARFAITS`,val:()=>S.perfect};
/* ---- #29 clic chargé (décharge) · #44 traînée lumineuse ---- */
$('#stage').addEventListener('pointerdown',e=>{if(e.target!==cv)return;const r=cv.getBoundingClientRect();T.chg={t:performance.now(),x:e.clientX-r.left,y:e.clientY-r.top}});
$('#stage').addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(T.chg&&Math.hypot(T.chg.x-x,T.chg.y-y)>28)T.chg=null;if(T.combo>=3&&!S.lowfx){(T.trail=T.trail||[]).push({x,y,t:performance.now()});if(T.trail.length>30)T.trail.shift()}});
function chgEnd(){const c=T.chg;T.chg=null;if(!c||T.paused)return;const h=(performance.now()-c.t)/1000;if(h<.65||S.chapter<1||S.chal==='noclick'||S.time<(T.chgCd||0))return;
  const pf=h<=.9,m=Math.round((8+Math.min(h,2)*6)*(pf?1.5:1)),v=D.click*m;S.v9.r.chg=Math.max(S.v9.r.chg,m);earn(v);S.src.click+=v;S.v8.chg++;T.chgCd=S.time+4;
  floats.push({x:c.x,y:c.y-30,t:(pf?'PARFAITE ! ':'')+'DÉCHARGE x'+m+' +'+$f(v),life:1.4,c:'#39d6ff',s:18});for(let k=0;k<3;k++)rings.push({x:c.x,y:c.y,r:6+k*12,life:1.2,c:'57,214,255'});burst(c.x,c.y,40,'#39d6ff');shake();coinFly(c.x,c.y,5);vib(50);beep(180,.3,'sawtooth',.05);beep(900,.2,'sine',.04)}
['pointerup','pointercancel','pointerleave'].forEach(n=>$('#stage').addEventListener(n,chgEnd));
/* ---- dessin : ciel, éclairs de synergie, combo géant, chat, fuites, mise à jour, charge, traînée ---- */
function v8Sky(){const h=new Date().getHours(),c=h>=21||h<6?'rgba(25,35,90,.16)':h>=18?'rgba(255,120,40,.06)':h<8?'rgba(255,200,120,.05)':'';if(!c)return;cx.fillStyle=c;cx.fillRect(0,0,W,H);
  if((h>=21||h<6)&&!moZone()){cx.font='18px sans-serif';cx.textAlign='center';cx.globalAlpha=.6;cx.fillText('🌙',W-40,34);cx.globalAlpha=1}}
function drawV8(dt,now){
  if(D.syn&&D.syn.length&&L.dies&&S.cl.length>1&&!S.lowfx&&Math.random()<.6){cx.strokeStyle=`rgba(255,216,77,${rnd(.15,.45)})`;cx.lineWidth=1.5;cx.beginPath();
    for(let i=0;i+1<S.cl.length&&L.dies[i+1];i++){const a=L.dies[i],b=L.dies[i+1],ax=a.x+a.s/2,ay=a.y+a.s/2,bx=b.x+b.s/2,by=b.y+b.s/2;cx.moveTo(ax,ay);for(let k=1;k<6;k++)cx.lineTo(ax+(bx-ax)*k/6+rnd(-6,6),ay+(by-ay)*k/6+rnd(-6,6));cx.lineTo(bx,by)}cx.stroke()}
  if(T.combo>=2){cx.save();cx.globalAlpha=clamp(.08+(T.combo-2)*.05,0,.3);cx.font=`800 ${Math.round(40+T.combo*10)}px JetBrains Mono`;cx.textAlign='center';cx.fillStyle=T.combo>=4?'#ff4d5e':'#ffae3d';cx.fillText('x'+T.combo.toFixed(1),W/2,H*.16+20);cx.restore()}
  if(T.trail&&T.trail.length>1){const n=performance.now();T.trail=T.trail.filter(p=>n-p.t<350);cx.lineCap='round';for(let k=1;k<T.trail.length;k++){const a=T.trail[k-1],b=T.trail[k],al=1-(n-b.t)/350;cx.strokeStyle=`rgba(255,174,61,${al*.7})`;cx.lineWidth=2+al*6;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
  if(T.cat){const c=T.cat;c.x+=c.dir*45*dt;if(c.x<-40||c.x>W+40){T.cat=null;T.catAt=S.time+rnd(240,480)}else{cx.save();cx.translate(c.x,c.y+Math.abs(Math.sin(now/150))*-3);if(c.dir>0)cx.scale(-1,1);cx.font='28px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('🐈',0,0);cx.restore();
    if(!c.said&&c.x>W*.3&&c.x<W*.7){c.said=1;floats.push({x:c.x,y:c.y-26,t:'miaou ?',life:1.2,c:'#ff8c3d',s:12})}}}
  if(T.leaks){if(S.time>T.leaks.until){T.leaks=null;say('BRUNO',"Bon, la fuite s'est colmatée toute seule. On ne perd rien, mais on aurait pu gagner gros.")}else for(const p of T.leaks.pts){const r=13+3*Math.sin(now/120+p.ph);cx.fillStyle='rgba(255,77,94,.25)';cx.beginPath();cx.arc(p.x,p.y,r+6,0,7);cx.fill();cx.strokeStyle='#ff4d5e';cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,r,0,7);cx.stroke();cx.font='800 14px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#ff4d5e';cx.fillText('!',p.x,p.y);cx.textBaseline='alphabetic'}}
  if(T.live){const n=S.clicks-T.live.base,p=clamp(n/T.live.goal,0,1),w=Math.min(320,W*.7),x=W/2-w/2,y=H*.09;cx.fillStyle='rgba(5,9,11,.85)';cx.fillRect(x-4,y-18,w+8,34);cx.fillStyle='#12303a';cx.fillRect(x,y,w,10);cx.fillStyle='#39d6ff';cx.fillRect(x,y,w*p,10);
    cx.font='800 11px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#bff4ff';cx.fillText(`${T.live.lb||'⬇ MISE À JOUR EN DIRECT'} · ${Math.min(n,T.live.goal)}/${T.live.goal} · ${Math.max(0,Math.ceil(T.live.until-S.time))}s`,W/2,y-5)}
  if(T.chg){const h=(performance.now()-T.chg.t)/1000;if(h>.15&&S.chapter>=1){const p=clamp(h/.65,0,1);cx.strokeStyle=p>=1?`rgba(255,216,77,${.6+.4*Math.sin(now/60)})`:'rgba(57,214,255,.8)';cx.lineWidth=3;cx.beginPath();cx.arc(T.chg.x,T.chg.y,34-16*p,-Math.PI/2,-Math.PI/2+Math.PI*2*p);cx.stroke();
    if(p>=1){cx.font='800 11px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#ffd84d';cx.fillText(h<=.9?'MAINTENANT !':'RELÂCHE',T.chg.x,T.chg.y-42)}}}
}
/* ---- #25 record de revenus · #45 compétence prête · #47 badge NOUVEAU ---- */
function fireworks(){const cols=['#ffd84d','#3dffa0','#39d6ff','#ff4d9e','#b48cff'];for(let k=0;k<4;k++)setTimeout(()=>{const x=rnd(W*.2,W*.8),y=rnd(H*.15,H*.4),c=cols[k%5];for(let i=0;i<40;i++){const a=i/40*Math.PI*2,v=rnd(120,220);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:rnd(.8,1.3),c})}rings.push({x,y,r:4,life:1,c:'255,255,255'});beep(700+k*120,.12,'triangle',.04)},k*220)}
$('#list').addEventListener('pointerover',e=>{const c=e.target.closest('.card.new[data-k]');if(c){S.v8.seen[c.dataset.k]=1;c.classList.remove('new')}});
function renderV8(){
  dqRender();
  const t=lvTitle(S.rpg.lv);if($('#ttlB').textContent!==t)$('#ttlB').textContent=t;
  const n=CH[S.chapter+1],ce=$('#chapter');if(n&&S.chapter>=0){const a=Math.log10(CH[S.chapter].at+1),b=Math.log10(n.at+1),p=clamp((Math.log10(S.life+1)-a)/(b-a),0,1);ce.style.setProperty('--cp',p);ce.title=`Prochain chapitre « ${n.title} » : ${$f(n.at)} gagnés au total (${Math.floor(p*100)} %) et la quête principale « ${MAIN11(S.chapter).name} » ${S.qDone[MAIN11(S.chapter).id]?'✔':'à finir'}`}else ce.style.setProperty('--cp',S.chapter>=0?1:0);
  $('#bMk').style.display=S.chapter>=1?'':'none';
  T.skR=T.skR||{};for(const el of $('#skills').children){const r=el.classList.contains('ready'),id=el.dataset.s;if(r&&T.skR[id]===false&&S.time>5){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');beep(1320,.08,'sine',.03)}T.skR[id]=r}
  if(T.tab==='hw')$('#list').querySelectorAll('.card[data-k]').forEach(el=>{const nw=!el.classList.contains('locked')&&!S.v8.seen[el.dataset.k];if(el.classList.contains('new')!==nw)el.classList.toggle('new',nw)});
}
function tickV8(){
  if(!S.v8.init){S.v8.init=1;for(const [u,i] of hwItems())if(S.chapter>=u.ch)S.v8.seen[u.id+':'+i]=1;if(S.tapeouts>0&&!S.v8.chips.length)S.v8.chips.push({n:'GEN 1 « Souvenir »',r:1,b:2});}
  if(T.v8i===undefined){T.v8i=1;T.v8ch=S.chapter;T.crateAt=S.time+rnd(240,420);T.catAt=S.time+rnd(150,300);T.newsAt=S.time+8}
  if(S.v8.ver<8){if(S.life<500)S.v8.ver=8;else if(idle()&&S.time>8){S.v8.ver=8;modal(`<h2 style="color:var(--cyan)">✨ FORGE V8</h2><p>50 améliorations sont arrivées. Les principales :</p><div class="stats" style="line-height:1.7">☀ Défis du jour<span>panneau de gauche</span><br>📦 Caisses de matériel<span>à attraper</span><br>🛒 Marché de Lina<span>touche K</span><br>💥 Décharge<span>maintiens le clic</span><br>🤖 🔮 Deux compétences<span>touches 5 et 6</span><br>🐈 Pixel, le chat<span>caresse-le</span><br>◈ Puces de collection<span>à chaque tape-out</span><br>⏸ Pause · ⛶ plein écran<span>P · F</span><br>x100 · PALIER<span>modes d'achat</span></div><div class="row" style="margin-top:12px"><button class="bigbtn g" onclick="closeModal()">C'EST PARTI</button></div>`)}}
  if(S.life>=50)dqNew();dqTick();
  if(S.chapter!==T.v8ch){if(S.chapter>T.v8ch&&T.v8ch>=0){const o=T.v8ch,n=CHO[o]?CHO[o].filter((_,j)=>S.rpg.cho[o+'_'+j]).length:0;toast('✔ CHAPITRE '+(o+1)+' TERMINÉ',`${CH[o].title} · ${dur(S.time-(S.chT[o]??S.time))} · objectifs ${n}/4`)}T.v8ch=S.chapter}
  if(S.chapter>=1&&S.time>=T.crateAt&&!T.sp&&!T.raid){T.crateAt=S.time+rnd(360,600);spawnCrate()}
  if(S.life>=100&&S.time>=T.catAt&&!T.cat&&!T.sp){T.catAt=S.time+999;const d=Math.random()<.5?1:-1;T.cat={x:d>0?-30:W+30,y:H-48,dir:d}}
  if(S.time>=T.newsAt){T.newsAt=S.time+30;newsNext()}
  if(T.live){if(S.clicks-T.live.base>=T.live.goal){S.v8.live++;addBuff({id:'live',label:'⬇ MISE À JOUR x3',income:3,dur:30});gainXp(30,'mise à jour');banner(T.live.ok||'MISE À JOUR x3 !','#39d6ff');confetti();sfx('ach');T.live=null}
    else if(S.time>T.live.until){T.live=null;say('MAYA',"La mise à jour s'est installée sans le bonus. Pas grave, la prochaine fois !")}}
  if(T.buffs.some(b=>b.id==='ap'))bestBuy();
  {const n=S.orbs,o=T.orbN??n;T.orbN=n;if(n>o){T.orbT=(T.orbT||[]).concat(Array(n-o).fill(S.time)).filter(t=>S.time-t<20);if(T.orbT.length>=3){T.orbT=[];addBuff({id:'triple',label:'🎯 TRIPLÉ x2',income:2,dur:20});banner('TRIPLÉ ! REVENUS x2','#3dffa0');gainXp(10,'triplé')}}}
  if(T.rate>0&&S.time>30){if(!S.v8.rec)S.v8.rec=T.rate;else if(T.rate>=S.v8.rec*2&&S.time-(T.recT||0)>45){S.v8.rec=T.rate;S.v8.recN++;T.recT=S.time;fireworks();banner('RECORD BATTU !','#ffd84d');floats.push({x:W/2,y:H*.3,t:$f(T.rate)+'/s',life:1.8,c:'#ffd84d',s:20});gainXp(15,'record')}}
  if(S.clicks!==T.lcN){T.lcN=S.clicks;T.lcT=S.time}
  if(S.chapter>=1&&S.time-Math.max(T.lcT||0,T.lastBuy||0)>90&&S.time>(T.thAt||120)&&idle()){T.thAt=S.time+200;say('NEURON',v9Thought())}
  if(S.chapter>=1&&!S.flags.t_chg&&S.time>(S.chT[1]??0)+60&&idle()){S.flags.t_chg=1;say('BRUNO',"Astuce de vieux soudeur : MAINTIENS le clic sur la puce une seconde, puis relâche. DÉCHARGE ! Ça recharge en 4 secondes.")}
  if(S.chapter>=1&&!S.flags.t_mk&&idle()&&S.time>(S.chT[1]??0)+150){S.flags.t_mk=1;say('LINA',"J'ouvre mon MARCHÉ 🛒 (en haut, ou touche K). Café, pub, glace carbonique… des boosts contre ton argent. Prix d'ami.")}
}

