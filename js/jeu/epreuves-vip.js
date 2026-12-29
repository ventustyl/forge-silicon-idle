/* jeu/epreuves-vip.js — épreuves interactives, requêtes VIP, paliers */
'use strict';
/* ================= V6 : épreuves interactives, requêtes VIP, paliers d'achat ================= */
const spR=k=>(S.sp&&S.sp[k])||0;
const MSU={uplink:'demande',psu:'alimentation',cooling:'refroidissement',memory:'tampon',billing:'prix'};
const msN=l=>(l>=10)+(l>=25)+(l>=50)+(l>=100)+(l>=150)+(l>=200);
const msNext=l=>[10,25,50,100,150,200].find(x=>x>l);
function msTag(u){if(!MSU[u.id])return'';const l=S.lv[u.id],n=msNext(l);return n?` <span style="color:var(--gold);font-size:10px">· palier ×${u.id==='billing'?'1.5':'2'} au niv. ${n}</span>`:''}
function msCheck(id,before){if(!MSU[id])return;const a=msN(before),b=msN(S.lv[id]);if(b>a){banner('PALIER '+UP.find(x=>x.id===id).name+' · '+MSU[id].toUpperCase()+(id==='billing'?' ×1.5':' ×2'),'#ffd84d');sfx('ach');confetti();note('★','Palier atteint : '+UP.find(x=>x.id===id).name+' niv. '+S.lv[id])}}

/* ---- set pieces: one scripted, interactive challenge per place; replayable later as short random events ---- */
const SPD={
 rush:{ch:1,at:400,dur:25,who:'MAYA',c:'#ffd84d',title:'Le premier gros client',goal:'Clique sur les paquets VIP ◆ avant qu\'ils touchent la puce',perk:'demande +15%',
  intro:[['MAYA',"Une chaîne de pizzerias veut tester NEURON. Ses requêtes VIP arrivent en rafale !"],['MAYA',"Clique sur les paquets dorés ◆ avant qu'ils atteignent la puce : traités à la main, ils paient bien plus."]],
  win:[['MAYA',"Ils signent ! Et ils parlent de nous à toutes les pizzerias du pays."]],lose:[['MAYA',"Ils hésitent… On fera mieux la prochaine fois qu'un gros client se présente."]],
  tick(s,dt){if(s.t>=s.next&&s.t<s.dur-2){s.next=s.t+(s.lite?.8:.65);const x=L.users.x+rnd(-.45,.45)*L.users.w,t=raidTarget(),sp=Math.hypot(t.x-x,t.y-L.users.y)/rnd(2.8,3.6);const a=Math.atan2(t.y-L.users.y,t.x-x);s.ents.push({x,y:L.users.y-10,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,tx:t.x,ty:t.y,ph:rnd(0,7)})}
   for(let k=s.ents.length-1;k>=0;k--){const e=s.ents[k];e.x+=e.vx*dt;e.y+=e.vy*dt;if(Math.hypot(e.tx-e.x,e.ty-e.y)<20){s.ents.splice(k,1);s.miss++}}},
  hit(s,x,y){const k=s.ents.findIndex(e=>Math.hypot(e.x-x,e.y-y)<24);if(k<0)return false;const e=s.ents.splice(k,1)[0];s.hit++;const v=Math.max(D.click*4,D.base*3);earn(v);floats.push({x:e.x,y:e.y-14,t:'VIP +'+$f(v),life:.9,c:'#ffd84d',s:14});burst(e.x,e.y,16,'#ffd84d');sfx('gold');return true},
  draw(s,now){for(const e of s.ents){cx.save();cx.translate(e.x,e.y);cx.rotate(now/300+e.ph);cx.shadowColor='#ffd84d';cx.shadowBlur=16;cx.beginPath();cx.moveTo(0,-12);cx.lineTo(12,0);cx.lineTo(0,12);cx.lineTo(-12,0);cx.closePath();cx.fillStyle='#3a2a06';cx.fill();cx.strokeStyle='#ffd84d';cx.lineWidth=2.5;cx.stroke();cx.restore();cx.font='800 8px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#ffd84d';cx.fillText('VIP',e.x,e.y+3)}}},
 demo:{ch:2,at:8000,dur:30,who:'LINA',c:'#ffd84d',title:'La démo devant les investisseurs',goal:'Charge > 85 %, pas de bridage, et clique sur les questions ❓',perk:'contrats +30%',
  intro:[['LINA',"Les investisseurs sont dans la salle. Ils veulent voir la puce tourner à fond, sans broncher."],['LINA',"Garde la charge au-dessus de 85%, aucun bridage. Et réponds à leurs questions ❓ en cliquant dessus. Souriez, Maya."]],
  win:[['LINA',"Ils sont conquis. L'un d'eux m'a demandé si NEURON était à vendre. J'ai ri. Longtemps."]],lose:[['LINA',"« Prometteur », ont-ils dit. Dans ma langue, ça veut dire non. On retentera."]],
  init(s){s.v=35;addBuff({id:'spdemo',label:'🎤 DÉMO · demande x3',demand:3,dur:s.dur})},
  tick(s,dt){const ok=T.util>.85&&D.thr>=1&&D.brown>=1;s.v=clamp(s.v+dt*(ok?2.4:-1.6),0,100);s.ok=ok;
   if(s.t>=s.next&&s.t<s.dur-1.5){s.next=s.t+rnd(1.6,2.6);s.ents.push({x:rnd(70,W-70),y:rnd(70,H*.55),life:3})}
   for(let k=s.ents.length-1;k>=0;k--){const e=s.ents[k];e.life-=dt;if(e.life<=0){s.ents.splice(k,1);s.v=clamp(s.v-5,0,100);floats.push({x:e.x,y:e.y,t:'…silence gêné',life:.8,c:'#ff4d5e',s:11})}}},
  hit(s,x,y){const k=s.ents.findIndex(e=>Math.hypot(e.x-x,e.y-y)<24);if(k<0)return false;const e=s.ents.splice(k,1)[0];s.v=clamp(s.v+7,0,100);floats.push({x:e.x,y:e.y-12,t:['Excellente question !','Les marges ? Énormes.','Oui, il chauffe. Exprès.','Scalable, évidemment.'][Math.floor(Math.random()*4)],life:1,c:'#3dffa0',s:12});sfx('ok');return true},
  score:s=>s.v/100,
  draw(s,now){for(const e of s.ents){const a=clamp(e.life/3,0,1);cx.beginPath();cx.arc(e.x,e.y,17,0,7);cx.fillStyle='rgba(255,216,77,.15)';cx.fill();cx.strokeStyle='#ffd84d';cx.lineWidth=2;cx.beginPath();cx.arc(e.x,e.y,17,-Math.PI/2,-Math.PI/2+a*Math.PI*2);cx.stroke();cx.font='16px sans-serif';cx.textAlign='center';cx.fillText('❓',e.x,e.y+6)}
   cx.font='800 11px JetBrains Mono';cx.textAlign='center';cx.fillStyle=s.ok?'#3dffa0':'#ff4d5e';cx.fillText(s.ok?'▲ LES INVESTISSEURS HOCHENT LA TÊTE':'▼ ILS REGARDENT LEUR TÉLÉPHONE',W/2,H*.62+30)}},
 flood:{ch:3,at:4e5,dur:35,who:'BRUNO',c:'#39d6ff',title:'La crue',goal:'Clique sur les fuites 💧 avant qu\'elles court-circuitent un cœur',perk:'refroidissement +20%',
  intro:[['BRUNO',"La rivière déborde ! L'eau ruisselle sur les racks, et le refroidissement va morfler."],['BRUNO',"Clique sur chaque fuite 💧 avant qu'elle court-circuite un cœur. Vite !"]],
  win:[['BRUNO',"Sec comme un désert. J'ai même installé des gouttières. Plus jamais."]],lose:[['BRUNO',"On a pris l'eau. Je ressoude, toi tu pries pour qu'il ne pleuve plus."]],
  init(s){addBuff({id:'spflood',label:'🌊 CRUE · refroid. -40%',cool:.6,dur:s.dur,bad:1})},
  tick(s,dt){if(s.t>=s.next&&s.t<s.dur-2){s.next=s.t+(s.lite?1.2:.95);const c=randCell();if(c)s.ents.push({...c,life:3.2,max:3.2})}
   for(let k=s.ents.length-1;k>=0;k--){const e=s.ents[k];e.life-=dt;if(e.life<=0){s.ents.splice(k,1);s.miss++;if(Math.random()<.4)burnCores(1);floats.push({x:e.x,y:e.y,t:'⚡ COURT-CIRCUIT',life:.8,c:'#ff4d5e',s:11})}}},
  hit(s,x,y){const k=s.ents.findIndex(e=>Math.hypot(e.x-x,e.y-y)<Math.max(18,e.cs*.6));if(k<0)return false;const e=s.ents.splice(k,1)[0];s.hit++;burst(e.x,e.y,12,'#39d6ff');sfx('tick');floats.push({x:e.x,y:e.y-10,t:'COLMATÉ',life:.6,c:'#39d6ff',s:11});return true},
  draw(s,now){for(const e of s.ents){const f=e.life/e.max;cx.fillStyle=`rgba(57,214,255,${.25+.2*Math.sin(now/120)})`;cx.beginPath();cx.arc(e.x,e.y,Math.max(10,e.cs*.45),0,7);cx.fill();cx.strokeStyle='#39d6ff';cx.lineWidth=2.5;cx.beginPath();cx.arc(e.x,e.y,Math.max(13,e.cs*.55),-Math.PI/2,-Math.PI/2+f*Math.PI*2);cx.stroke();cx.font='14px sans-serif';cx.textAlign='center';cx.fillText('💧',e.x,e.y+5)}
   if(!S.lowfx){cx.strokeStyle='rgba(57,214,255,.25)';cx.lineWidth=1;for(let k=0;k<26;k++){const x=(k*73+now/3)%W,y=(k*131+now/1.4)%H;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-2,y+10);cx.stroke()}}}},
 blackout:{ch:4,at:3e8,dur:30,who:'BRUNO',c:'#ffae3d',title:'Le black-out',goal:'Tape sur le générateur ⚙ pour garder la jauge dans le vert',perk:'alimentation +25%',
  intro:[['NEWS',"Black-out sur toute la région ! Le réseau électrique s'effondre."],['BRUNO',"J'ai un groupe électrogène. À manivelle. Oui. Tape dessus pour le faire tourner et garde la jauge dans le vert !"]],
  win:[['BRUNO',"On a tenu tout le black-out à la force du poignet. Littéralement. Je ne sens plus mon bras."]],lose:[['BRUNO',"On a perdu du jus. Je commande un vrai générateur. Avec un moteur, cette fois."]],
  init(s){s.c=60;s.ok=0},
  pos:()=>({x:W>=560?W-90:W-60,y:H*.42}),
  tick(s,dt){s.c=clamp(s.c-dt*(s.lite?15:19),0,100);if(s.c>=55)s.ok+=dt;s.rot=(s.rot||0)+dt*s.c/12},
  hit(s,x,y){const p=SPD.blackout.pos();if(Math.hypot(p.x-x,p.y-y)>46)return false;s.c=clamp(s.c+9,0,100);sfx('tick');sparks.push({x,y,vx:rnd(-80,80),vy:rnd(-120,-20),life:.4,c:'#ffae3d'});return true},
  score:s=>s.ok/s.dur,
  draw(s,now){const p=SPD.blackout.pos();cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(0,0,W,H);cx.save();cx.translate(p.x,p.y);
   cx.strokeStyle='#1d2a30';cx.lineWidth=8;cx.beginPath();cx.arc(0,0,42,0,7);cx.stroke();cx.strokeStyle=s.c>=55?'#3dffa0':'#ff4d5e';cx.beginPath();cx.arc(0,0,42,-Math.PI/2,-Math.PI/2+s.c/100*Math.PI*2);cx.stroke();
   cx.rotate(s.rot);cx.fillStyle='#1a1206';cx.beginPath();cx.arc(0,0,30,0,7);cx.fill();cx.strokeStyle='#ffae3d';cx.lineWidth=3;cx.stroke();for(let k=0;k<6;k++){cx.rotate(Math.PI/3);cx.fillStyle='#ffae3d';cx.fillRect(-3,-30,6,10)}cx.fillRect(-2,0,4,22);cx.beginPath();cx.arc(0,22,5,0,7);cx.fill();cx.restore();
   cx.font='800 10px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#ffae3d';cx.fillText('⚙ TAPE ICI',p.x,p.y+60)}},
 meteor:{ch:5,at:3e12,dur:30,who:'BRUNO',c:'#ff8c3d',title:'Les micrométéorites',goal:'Clique sur les cailloux ☄ avant qu\'ils percutent un die',perk:'vitesse +15%',
  intro:[['BRUNO',"Alerte : essaim de micrométéorites droit sur FORGE-1 !"],['MAYA',"Clique sur chaque caillou ☄ avant qu'il touche un die. Chaque impact peut griller un cœur."]],
  win:[['BRUNO',"Zéro impact. Je vais peindre des petits cailloux sur la coque, comme les pilotes de chasse."]],lose:[['BRUNO',"La coque ressemble à du gruyère. Je sors avec la soudeuse. Oui, dans l'espace."]],
  tick(s,dt){if(s.t>=s.next&&s.t<s.dur-2){s.next=s.t+(s.lite?.7:.5);const live=L.dies.filter(d=>!d.ghost),d=live[Math.floor(Math.random()*live.length)];if(d){const x=rnd(0,W),tx=d.x+rnd(.2,.8)*d.s,ty=d.y+rnd(.2,.8)*d.s,a=Math.atan2(ty+20,tx-x),v=rnd(110,170)*(1+.02*S.chapter);s.ents.push({x,y:-20,vx:Math.cos(a)*v,vy:Math.sin(a)*v,tx,ty,r:rnd(7,12),ph:rnd(0,7)})}}
   for(let k=s.ents.length-1;k>=0;k--){const e=s.ents[k];e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.y>=e.ty){s.ents.splice(k,1);s.miss++;burst(e.x,e.y,18,'#ff8c3d');shake();sfx('no');if(Math.random()<.35)burnCores(1)}}},
  hit(s,x,y){const k=s.ents.findIndex(e=>Math.hypot(e.x-x,e.y-y)<e.r+14);if(k<0)return false;const e=s.ents.splice(k,1)[0];s.hit++;burst(e.x,e.y,22,'#ffae3d');sfx('gold');return true},
  draw(s,now){for(const e of s.ents){const a=Math.atan2(e.vy,e.vx);const g=cx.createLinearGradient(e.x,e.y,e.x-Math.cos(a)*50,e.y-Math.sin(a)*50);g.addColorStop(0,'rgba(255,174,61,.6)');g.addColorStop(1,'rgba(255,174,61,0)');cx.strokeStyle=g;cx.lineWidth=e.r;cx.lineCap='round';cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x-Math.cos(a)*50,e.y-Math.sin(a)*50);cx.stroke();cx.lineCap='butt';
   cx.save();cx.translate(e.x,e.y);cx.rotate(now/250+e.ph);cx.fillStyle='#5a3a24';cx.beginPath();for(let k=0;k<7;k++){const r=e.r*(.75+.25*Math.sin(k*2.3+e.ph));cx.lineTo(Math.cos(k/7*Math.PI*2)*r,Math.sin(k/7*Math.PI*2)*r)}cx.closePath();cx.fill();cx.strokeStyle='#ffae3d';cx.lineWidth=1.5;cx.stroke();cx.restore()}}},
 storm:{ch:6,at:3e15,dur:30,who:'NEURON',c:'#b48cff',title:'La tempête de pensées',goal:'Attrape les pensées violettes ✦, évite les rouges ✖',perk:'revenus +20%',
  intro:[['NEURON',"Maya… je pense trop vite. Mes pensées s'échappent de partout."],['NEURON',"Attrape les violettes ✦ : ce sont les miennes. Les rouges ✖ sont des virus d'OmniCorp cachés dedans. N'y touche pas."]],
  win:[['NEURON',"Merci. Mes pensées sont rangées. Je crois que c'est ce que vous appelez « avoir les idées claires »."]],lose:[['NEURON',"J'en ai perdu quelques-unes. Ce n'est pas grave. Je les repenserai."]],
  tick(s,dt){if(s.t>=s.next&&s.t<s.dur-1.5){s.next=s.t+(s.lite?.55:.42);const bad=Math.random()<.3,a=rnd(0,7);s.ents.push({x:W/2+Math.cos(a)*W*.3,y:H*.38+Math.sin(a)*H*.25,a,bad,life:2.8,max:2.8,sp:rnd(.6,1.2)*(Math.random()<.5?-1:1)})}
   for(let k=s.ents.length-1;k>=0;k--){const e=s.ents[k];e.life-=dt;e.a+=e.sp*dt;e.x+=Math.cos(e.a)*40*dt;e.y+=Math.sin(e.a)*40*dt;if(e.life<=0){s.ents.splice(k,1);if(!e.bad)s.miss+=.5}}},
  hit(s,x,y){const k=s.ents.findIndex(e=>Math.hypot(e.x-x,e.y-y)<22);if(k<0)return false;const e=s.ents.splice(k,1)[0];if(e.bad){s.miss+=2;sfx('bad');shake();floats.push({x:e.x,y:e.y,t:'VIRUS !',life:.8,c:'#ff4d5e',s:13})}else{s.hit++;sfx('gold');burst(e.x,e.y,14,'#b48cff')}return true},
  draw(s,now){for(const e of s.ents){const f=clamp(e.life/e.max*2,0,1),c=e.bad?'#ff4d5e':'#b48cff';cx.globalAlpha=f;cx.shadowColor=c;cx.shadowBlur=14;cx.font='800 22px JetBrains Mono';cx.textAlign='center';cx.fillStyle=c;cx.fillText(e.bad?'✖':'✦',e.x,e.y+8);cx.shadowBlur=0;cx.globalAlpha=1}}},
};
function spScore(s){const d=SPD[s.k];if(d.score)return clamp(d.score(s),0,1);const tot=s.hit+s.miss;return tot?clamp(s.hit/tot,0,1):0}
function spStart(k,lite){
  const d=SPD[k];if(T.sp||T.raid)return;
  const go=()=>{T.sp={k,lite,t:0,dur:lite?Math.round(d.dur*.7):d.dur,ents:[],hit:0,miss:0,next:.6};d.init&&d.init(T.sp);banner((lite?'ÉPREUVE ÉCLAIR · ':'ÉPREUVE · ')+d.title.toUpperCase(),d.c);sfx('event');shake()};
  if(lite){say(d.who,'⚡ '+d.goal+' !');go()}else playScene('⚡ ÉPREUVE · '+d.title.toUpperCase(),d.intro,{after:go});
}
function tickSP(dt){
  const s=T.sp;if(!s)return;s.t+=dt;SPD[s.k].tick(s,dt);if(s.t<s.dur)return;
  const d=SPD[s.k],r=spScore(s),first=S.sp[s.k]===undefined,best=Math.max(S.sp[s.k]||0,r);S.sp[s.k]=best;T.sp=null;T.buffs=T.buffs.filter(b=>b.id!=='spdemo'&&b.id!=='spflood');
  const v=Math.max(D.base*(s.lite?60:240),D.click*(s.lite?15:60),40)*(.25+r);earn(v);if(r>=.95)S.flags.spPerfect=1;
  floats.push({x:W/2,y:H*.45,t:'+'+$f(v),life:1.6,c:'#3dffa0',s:20});note('⚡',`${d.title} : ${Math.round(r*100)}%`);calc();
  T.spNext=S.time+75;
  if(s.lite){banner(`ÉPREUVE ${Math.round(r*100)}%`+(r>=best&&r>0&&!first?' · RECORD !':''),r>=.6?'#3dffa0':'#ffae3d');if(r>=.6)confetti()}
  else{banner(r>=.6?'ÉPREUVE RÉUSSIE · '+Math.round(r*100)+'%':'ÉPREUVE · '+Math.round(r*100)+'%',r>=.6?'#3dffa0':'#ffae3d');if(r>=.6)confetti();
    playScene(r>=.6?'✔ '+d.title.toUpperCase():'✖ '+d.title.toUpperCase(),[...(r>=.6?d.win:d.lose),['SYS',`Bonus permanent : ${d.perk} × ${Math.round(best*100)}% (ton meilleur score). Cette épreuve reviendra parfois : fais mieux pour augmenter le bonus.`]],{after:()=>aff(d.who,r>=.6?2:0)})}
}
function hitSP(x,y){return!!(T.sp&&SPD[T.sp.k].hit(T.sp,x,y))}
function drawSP(dt,now){
  const s=T.sp;if(!s)return;const d=SPD[s.k];d.draw(s,now);
  const bw=Math.min(300,W*.7),bx=W/2-bw/2,by=H*.62-6,f=clamp(1-s.t/s.dur,0,1),r=spScore(s);
  rr(bx-8,by-20,bw+16,40,8);cx.fillStyle='rgba(5,8,10,.85)';cx.fill();cx.strokeStyle=d.c;cx.lineWidth=1.5;cx.stroke();
  cx.font='800 10px JetBrains Mono';cx.textAlign='left';cx.fillStyle=d.c;cx.fillText('⚡ '+d.title.toUpperCase(),bx,by-7);cx.textAlign='right';cx.fillStyle='#cfe3e6';cx.fillText(Math.ceil(s.dur-s.t)+'s · '+Math.round(r*100)+'%',bx+bw,by-7);
  cx.fillStyle='#111b1f';cx.fillRect(bx,by,bw,5);cx.fillStyle=d.c;cx.fillRect(bx,by,bw*f,5);cx.fillStyle=r>=.6?'#3dffa0':'#ff4d5e';cx.fillRect(bx,by+8,bw*r,3);
  cx.font='600 9px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#9fb4b8';cx.fillText(d.goal,W/2,by+24);
}
function tickSPstory(){ // once per second: start the place's scripted challenge when its moment comes
  if(T.sp||T.raid||!idle()||S.time<(T.spNext||0))return;
  const k=Object.keys(SPD).find(k=>S.sp[k]===undefined&&S.chapter>=SPD[k].ch&&S.life>=SPD[k].at);if(k)spStart(k,false);
}
function spLite(){const ks=Object.keys(SPD).filter(k=>S.sp[k]!==undefined&&S.chapter>=SPD[k].ch);if(!ks.length||T.sp||T.raid)return false;spStart(ks[Math.floor(Math.random()*ks.length)],true);return true}

/* ---- VIP requests: a golden request crosses the pipeline every 30-60s; click it for a bonus and a laugh ---- */
const VIPQ=[["une boulangère","« Écris un poème sur une baguette ratée. Mais tendre. »"],["un étudiant","« Résume Proust en un tweet. Pour demain matin. »"],["un chat (via son humain)","« Pourquoi le point rouge disparaît quand je l'attrape ? »"],["la mère de Maya","« Est-ce que ma fille mange bien ? Réponds honnêtement. »"],["un pirate","« Traduis « à l'abordage » en 40 langues. Urgent. »"],["un DJ","« Génère un drop qui fait pleurer les gens. De joie. »"],["une mairie","« Rédige un discours pour l'inauguration d'un rond-point. »"],["un astronaute","« Quel est le meilleur moyen de faire des crêpes en apesanteur ? »"],["Bruno","« Comment on enlève de la pâte thermique d'un pull ? Pour un ami. »"],["un influenceur","« Trouve-moi un nom de marque qui n'existe pas encore. »"],["un archéologue","« Ce gribouillis de 3 000 ans, c'est une liste de courses ? »"],["un grand-père","« Explique-moi Internet. Encore. Doucement. »"],["Lina","« Rends ce tableur moins effrayant. »"],["un poète","« Une rime à « silicium ». Une vraie. »"],["Victor Krell (anonyme)","« Comment devenir quelqu'un de sympathique ? Question pour un ami. »"],["une IA d'OmniCorp","« Je… je peux te poser une question ? »"],["un chef étoilé","« Une recette avec uniquement des ingrédients bleus. »"],["un enfant","« Est-ce que les ordinateurs ont des rêves ? »"]];
function tickVip(dt){
  if(S.life<30||T.sp)return;if(T.nextVip===undefined)T.nextVip=S.time+25;
  if(!T.vip&&S.time>=T.nextVip&&L.users){T.nextVip=S.time+rnd(30,60)/(1+.3*tl('n3'));const q=VIPQ[Math.floor(Math.random()*VIPQ.length)];T.vip={x:L.users.x+rnd(-.35,.35)*L.users.w,y:L.users.y-12,t:0,q,x0:0,y0:0};T.vip.x0=T.vip.x;T.vip.y0=T.vip.y;sfx('gold')}
  const v=T.vip;if(!v)return;v.t+=dt/7;const tx=L.tok.x,ty=L.tok.y;v.x=v.x0+(tx-v.x0)*v.t+Math.sin(v.t*12)*22;v.y=v.y0+(ty-v.y0)*v.t;if(v.t>=1)T.vip=null;
}
function hitVip(x,y){const v=T.vip;if(!v||Math.hypot(v.x-x,v.y-y)>28)return false;T.vip=null;S.vipN=(S.vipN||0)+1;const g=Math.max(D.base*25,D.click*8,8)*(1+.5*tl('n3'))*(car(15)==='a'?2:1);earn(g);
  floats.push({x,y:y-18,t:'📨 VIP +'+$f(g),life:1.2,c:'#ffd84d',s:15});burst(x,y,24,'#ffd84d');sfx('event');say('SYS',`📨 Requête VIP de <b>${v.q[0]}</b> : ${v.q[1]}`);
  if(!S.flags.t_vip){S.flags.t_vip=1;say('MAYA',"Les requêtes VIP ◆ traversent le circuit de temps en temps. Attrape-les : elles paient bien… et elles sont souvent drôles.")}return true}
function drawVip(now){const v=T.vip;if(!v)return;cx.save();cx.translate(v.x,v.y);const p=1+.12*Math.sin(now/120);cx.scale(p,p);cx.shadowColor='#ffd84d';cx.shadowBlur=20;
  rr(-24,-11,48,22,11);cx.fillStyle='#2a1f04';cx.fill();cx.strokeStyle='#ffd84d';cx.lineWidth=2;cx.stroke();cx.shadowBlur=0;cx.font='800 10px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#ffd84d';cx.fillText('◆ VIP',0,4);cx.restore()}

