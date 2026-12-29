/* monde/moteur.js — production, actions, événements, boucle */
'use strict';
/* ---- helpers ---- */
const w10Ex=id=>((S.v10.exp[id]||{}).n||0)>0;
function w10Pj(id){return !!(S.v10.pj[id]&&S.v10.pj[id].done)}
function w10Tier(f){const r=S.v10.rep[f]||0;return r>=100?3:r>=50?2:r>=25?1:0}
const w10On=k=>S.v10.lv[k]>0;
const w10Mod=k=>{const m=S.v10.mods[k];return m&&m.until>S.time?m.x:1};
function w10Mult(k){const t=S.v10.tech,an=w10Pj('anneau')?5:1;
  if(k==='c')return (t.turb?2:1)*(t.sol?2:1)*(t.geo?3:1)*(t.fus?5:1)*(t.mir?10:1)*an*w10Mod('c')*v11Mul('w_c');
  if(k==='m')return (t.pio?2:1)*(t.equi?2:1)*(t.psy?5:1)*[1,1.5,2,3][w10Tier('synd')]*(w10Pj('ecole')?2:1)*an*w10Mod('m')*(t.esc?2:1)*v11Mul('w_m');
  if(k==='n')return (t.cab?2:1)*(t.proto?3:1)*(t.qnt?5:1)*[1,1.5,2,3][w10Tier('coll')]*(w10Pj('biblio')?2:1)*an*w10Mod('n')*(t.noeud?2:1)*v11Mul('w_n');
  if(k==='s')return (t.raf?2:1)*(t.mars?3:1)*(w10Tier('agence')>=2?2:1)*(w10Pj('ascenseur')?3:1)*an*v11Mul('w_s');
  return 1}
const w10Pal=l=>2**Math.floor(l/10);
function w10Raw(k){const d=dv(k),l=S.v10.lv[k];return l>0&&d.res?d.base*l*w10Pal(l)*w10Mult(k):0}
function w10Up(){return DV.reduce((s,d)=>s+d.up*S.v10.lv[d.k]*(d.k==='a'?1:w10Pal(S.v10.lv[d.k])**.5),0)}
function w10Grid(){const p=w10Raw('c'),u=w10Up();return {p,u,eff:u<=0||S.v10.r.E>0||p>=u?1:clamp(p/u,0,1)}}
function w10Rate(res){const g=w10Grid();let s=0;for(const d of DV)if(d.res===res)s+=w10Raw(d.k)*(d.k==='c'?1:g.eff);if(res==='E')s-=g.u*g.eff;return s}
function w10Busy(){let b=0;for(const id in S.v10.exp){const e=S.v10.exp[id];if(e.left>0)b+=e.dr}return b}
const w10Idle=()=>Math.max(0,S.v10.lv.a-w10Busy());
function w10ExpT(e){return e[5]*(S.v10.tech.rot?.75:1)*[1,.8,.65,.5][w10Tier('agence')]*(w10Pj('ascenseur')?.5:1)}
function w10Can(c){for(const r in c)if((S.v10.r[r]||0)<c[r])return false;return true}
function w10Pay(c){for(const r in c)S.v10.r[r]-=c[r]}
function w10Gain(g,mul){for(const r in g){const v=g[r]*(mul||1);S.v10.r[r]=(S.v10.r[r]||0)+v;S.v10.tot[r]=(S.v10.tot[r]||0)+v}}
const w10CostE=c=>`<span data-wcj='${JSON.stringify(c)}'>${w10Cost(c)}</span>`;
const w10Cost=c=>Object.entries(c).map(([r,v])=>`<span style="color:${(S.v10.r[r]||0)>=v?RES10[r][2]:'#ff6b7a'}">${RES10[r][0]}${fmt(v)}</span>`).join(' ');
/* ---- effets sur la puce ---- */
function v10Inc(){if(!S.v10)return 1;return (1+.0025*S.v10.lv.c)*(w10Pj('quartier')?1.1:1)*(w10Pj('anneau')?3:1)*(1+.02*Object.values(S.v10.exp).filter(e=>e.n>0).length)}
function v10Req(){return S.v10?(1+.005*S.v10.lv.n)*(w10Pj('biblio')?1.25:1):1}
function v10Psu(){return S.v10?1+.02*S.v10.lv.c:1}
function v10Cool(){return S.v10?(1+.03*S.v10.lv.s)*(w10Pj('ascenseur')?2:1):1}
function v10Click(){return S.v10?[1,1.1,1.25,1.5][w10Tier('coll')]:1}
function v10Waf(){return S.v10?1+Math.min(.25,.005*S.v10.lv.m):1}
/* ---- production (1 fois / seconde + rattrapage hors ligne) ---- */
function w10Prod(dt){const v=S.v10,g=w10Grid();
  for(const d of DV)if(d.res&&v.lv[d.k]>0&&d.k!=='c')w10Gain({[d.res]:w10Raw(d.k)*g.eff*dt});
  const net=(g.p-g.u*g.eff)*dt;if(net>0)w10Gain({E:net});else v.r.E=Math.max(0,v.r.E+net);
  for(const e of EXP){const x=v.exp[e[0]];if(x&&x.left>0){x.left-=dt;if(x.left<=0)w10ExpDone(e)}}}
function w10Offline(){const v=S.v10,now=Date.now(),w=(now-(v.wt||now))/1000;v.wt=now;
  if(w>10&&v.lv.c>0){const t=Math.min(w,8*3600);const before={...v.r};
    for(let i=0;i<20;i++)w10Prod(t*.5/20);
    if(t>120&&S.time>5){const gains=Object.keys(RES10).filter(r=>v.r[r]>before[r]+1).map(r=>RES10[r][0]+fmt(v.r[r]-before[r])).join(' · ');if(gains)note('🌍','Le Monde a tourné pendant ton absence : '+gains)}}}
/* ---- actions ---- */
function w10BuyDiv(k,max){const d=dv(k);let n=0;
  while(n<(max?200:1)){const c=d.cost(S.v10.lv[k]);if(!w10Can(c))break;w10Pay(c);S.v10.lv[k]++;n++}
  if(!n){sfx('no');return}
  sfx('buy');const l=S.v10.lv[k];if(Math.floor(l/10)>Math.floor((l-n)/10)){banner(`${d.ic} PALIER x2`,'#ffd84d');sfx('ach')}
  if(k==='a'&&l===2&&!S.v10.st.t_a2)S.v10.st.t_a2=1,say('BRUNO',"Deux drones. Le premier a appris au second à voler. Le second a appris au premier à se poser. On progresse.");
  calc();w10Dirty()}
function w10BuyTech(id){const t=TW.find(x=>x[0]===id);if(!t||S.v10.tech[id]||!t[5]()||!w10Can(t[4])){sfx('no');return}
  w10Pay(t[4]);S.v10.tech[id]=1;sfx('event');toast('🔬 '+t[2],t[3],'#ffd84d');note('🔬','Technologie du Monde : '+t[2]);calc();w10Dirty()}
function w10Launch(id){const e=EXP.find(x=>x[0]===id);const x=S.v10.exp[id]||(S.v10.exp[id]={n:0,left:0,dr:0});
  if(x.left>0||S.chapter<e[3]||w10Idle()<e[4]||!w10Can(e[6])){sfx('no');return}
  w10Pay(e[6]);x.left=w10ExpT(e);x.dr=e[4];sfx('event');
  say('BRUNO',x.n?`Les drones repartent vers ${e[2]}.`:[`Décollage ! Direction ${e[2]}. Si un drone revient avec un chat, ce n'est pas moi.`,`${e[4]} drone${e[4]>1?'s':''} en route vers ${e[2]}. Je les regarde partir comme un papa au portail de l'école.`][x.n%2]);w10Dirty()}
function w10ExpDone(e){const x=S.v10.exp[e[0]];x.left=0;const first=!x.n;x.n++;S.v10.expN=(S.v10.expN||0)+1;
  const mul=first?1:1+.25*Math.min(x.n,12),g={};for(const r in e[7]){const prod=Math.max(0,w10Rate(r));g[r]=Math.max(e[7][r]*mul,prod*e[5]*.4)}
  w10Gain(g);x.dr=0;const txt=Object.entries(g).map(([r,v])=>RES10[r][0]+fmt(v)).join(' · ');
  toast(`${e[1]} ${e[2].toUpperCase()}`,'Expédition terminée : '+txt,'#9fc4ff');note(e[1],`Expédition ${e[2]} : ${txt}`);sfx('gold');
  if(first)say('SYS',`🗺 Nouveau lieu exploré : <b>${e[2]}</b>. ${e[10]}`);
  if(e[0]==='tour')unlockArc('w_b3');if(e[0]==='cable')unlockArc('w_user3');
  calc();w10Dirty()}
function w10NewReq(f){const F=FAC.find(x=>x[0]===f),want=F[5][Math.floor(Math.random()*F[5].length)],pr=Math.max(1,w10Rate(want));
  const amt=Math.max(want==='E'?300:want==='Si'?150:100,Math.round(pr*rnd(70,120)));S.v10.req[f]={w:want,a:amt,cd:0}}
function w10Deliver(f){const q=S.v10.req[f];if(!q||q.cd>S.time||(S.v10.r[q.w]||0)<q.a){sfx('no');return}
  const F=FAC.find(x=>x[0]===f);S.v10.r[q.w]-=q.a;const t0=w10Tier(f);S.v10.rep[f]=Math.min(100,(S.v10.rep[f]||0)+10);
  const giv=F[6]==='He'&&!w10On('s')?'Da':F[6],gv=Math.max(q.a*.6,Math.max(0,w10Rate(giv))*90);w10Gain({[giv]:gv});
  addBuff({id:'fac',label:'🤝 FAVEUR x1.25',income:1.25,dur:45});sfx('event');
  toast(`${F[3]} ${F[1]}`,`Livraison acceptée : +10 réputation · ${RES10[giv][0]}${fmt(gv)} · revenus x1.25 (45 s)`,F[4]);
  const t1=w10Tier(f);if(t1>t0){banner(`${F[3]} RANG ${t1}`,F[4]);say(F[2],[0,{synd:"Les gars du syndicat ont voté. Tu peux entrer dans la mine sans casque. Non, je rigole. Mets un casque.",coll:"Le Collectif te fait confiance. C'est la première fois qu'on écrit cette phrase dans le canal.",agence:"L'Agence vous accorde un nouveau couloir de vol. Ne percutez rien. Surtout pas mon télescope."}[f],{synd:"Tu sais ce que les mineurs disent de toi ? Qu'elle creuse plus droit qu'OmniCorp. Chez nous, c'est un compliment énorme.",coll:"Le Collectif a voté. Tu es la première entreprise qu'on n'a jamais piratée. Par respect.",agence:"Le conseil de l'Agence a regardé vos vols. Ils ont dit « enfin des gens qui savent se garer »."}[f],{synd:"Maya. L'école porte ton nom, maintenant. Les enfants voulaient « Pixel », on a fait un compromis : la salle de classe s'appelle Pixel.",coll:"Rang maximum. Tu as maintenant accès au canal secret du Collectif. C'est surtout des photos de chats. Bienvenue.",agence:"Vous êtes la seule entreprise à qui l'Agence prête ses clés. Ne me faites pas regretter ça."}[f]][t1])}
  S.v10.req[f]={...q,cd:S.time+90};calc();w10Dirty()}
function w10Invest(id){const p=PJ.find(x=>x[0]===id),st=S.v10.pj[id]||(S.v10.pj[id]={paid:{},done:0});if(st.done||S.chapter<p[3]){sfx('no');return}
  let any=0;for(const r in p[4]){const need=p[4][r]-(st.paid[r]||0),give=Math.min(need,S.v10.r[r]||0);if(give>0){S.v10.r[r]-=give;st.paid[r]=(st.paid[r]||0)+give;any=1}}
  if(!any){sfx('no');return}sfx('buy');
  if(Object.keys(p[4]).every(r=>(st.paid[r]||0)>=p[4][r]-1e-9)){st.done=1;sfx('event');confetti();banner(p[1]+' CHANTIER ✔','#ffd84d');note(p[1],'Grand chantier terminé : '+p[2]);
    if(id==='ecole')S.v10.rep.synd=Math.min(100,S.v10.rep.synd+25);if(id==='biblio')S.v10.rep.coll=Math.min(100,S.v10.rep.coll+25);
    playScene(p[1]+' '+p[2].toUpperCase(),w10PjLines(id))}
  calc();w10Dirty()}
function w10PjLines(id){return{
  atelier:[['INES',"Douze établis. Trente inscrits. Un seul qui s'est brûlé, et c'est Bruno."],['BRUNO',"J'ai fait la démonstration de ce qu'il faut pas faire."],['LINA',"J'ai regardé le budget. Ce projet ne rapportera jamais rien. (Un temps.) J'ai doublé la ligne."],['FORET',"Bon. Jour. (Il le dit trente fois. Une fois par enfant.)"]],
  quartier:[['NEWS',"Le quartier du garage est entièrement alimenté par une start-up locale. Les lampadaires clignotent au rythme d'un ventilateur."],['BRUNO',"Mme Ortiz, la voisine, nous a apporté une tarte. Elle dit que c'est la première fois que son frigo ne fait pas de bruit."],['MAYA',"On a fait taire un frigo. Je mets ça sur le CV de NEURON."]],
  ecole:[['NADIA',"Le toit tient. Les panneaux tournent. Et ce matin, quarante gamins ont dessiné des drones au tableau."],['NADIA',"Ma fille m'a demandé si elle pouvait devenir ingénieure. Je lui ai dit de demander à une certaine Maya."],['MAYA',"Dis-lui oui. Et dis-lui de se méfier des cartes mères avec un autocollant."]],
  biblio:[['ZED',"La Bibliothèque libre est en ligne. Tous les modèles ouverts, gratuits, pour toujours."],['ZED',"Quelqu'un m'a demandé qui la finançait. J'ai dit « une IA qui a dit oui ». Ils ont cru que c'était une métaphore."],['NEURON',"Ce n'en est pas une."]],
  ascenseur:[['ILSE',"Câble tendu. Cabine en place. Premier voyage : un drone, un sac de croissants de Krell, et un chat qui s'est caché dedans."],['BRUNO',"PIXEL ?!"],['ILSE',"Il est en orbite, Bruno. Il a l'air très calme. Plus calme que vous."]],
  anneau:[['NEWS',"Forge achève l'Anneau : un ruban de miroirs autour du Soleil alimente désormais tout le réseau mondial."],['MAYA',"Bruno. Coupe les turbines de la rivière."],['BRUNO',"Les toutes premières ? Celles du hangar ?"],['MAYA',"On n'en a plus besoin. Rendons-lui son eau."],['NADIA',"Chez nous, l'école a la lumière toute la nuit. Les enfants ne veulent plus dormir."],['ZED',"Les modèles sont libres, l'énergie aussi. Pour une fois, personne n'a gagné contre personne."],['ILSE',"Il nous reste Saturne, vous savez."],['NEURON',"Maya. On a calculé beaucoup de choses. Tu veux qu'on calcule un peu moins, et qu'on regarde un peu plus ?"],['MAYA',"…Oui. Un cœur à la fois."]],
}[id]}
/* ---- événements du monde ---- */
const EV10=[
 ['storm','🌩','TEMPÊTE SOLAIRE','BRUNO',"Éruption solaire dans 30 secondes ! Les panneaux vont griller si on ne fait rien.",()=>w10On('c'),
   [['DÉPLOYER LES BOUCLIERS',()=>({Si:Math.max(50,w10Rate('Si')*40)}),()=>{say('BRUNO',"Boucliers déployés. Pas une égratignure. J'adore quand un plan marche.")}],['LAISSER PASSER',null,()=>{S.v10.mods.c={x:.4,until:S.time+120};say('BRUNO',"Ça pique. Centrale à 40 % pendant deux minutes.")}]]],
 ['strike','✊','GRÈVE À ATACAMA','NADIA',"Les mineurs posent les pioches. Ils veulent des primes et des masques neufs. Moi aussi, d'ailleurs.",()=>S.v10.fac.synd,
   [['ACCORDER LES PRIMES',()=>({E:Math.max(200,w10Raw('c')*60)}),()=>{S.v10.rep.synd=Math.min(100,S.v10.rep.synd+10);say('NADIA',"Accordé sans négocier ? Tu es bizarre, Maya. Bizarre dans le bon sens. Syndicat +10.")}],['NÉGOCIER',null,()=>{S.v10.mods.m={x:0,until:S.time+90};S.v10.rep.synd=Math.min(100,S.v10.rep.synd+4);say('NADIA',"On négocie, d'accord. La carrière s'arrête 90 secondes, le temps d'un café. Syndicat +4.")}]]],
 ['leak','🕳','FUITE DE DONNÉES','NEURON',"Quelqu'un aspire le réseau de données par une vieille porte dérobée d'OmniCorp.",()=>w10On('n'),
   [['APPELER LE COLLECTIF',()=>S.v10.fac.coll?{}:{Da:Math.max(50,w10Rate('Da')*30)},()=>{if(S.v10.fac.coll){S.v10.rep.coll=Math.min(100,S.v10.rep.coll+8);say('ZED',"Porte fermée, soudée, et on a laissé un mème à la place. Collectif +8.")}else say('NEURON',"Porte fermée. Ça nous a coûté quelques données, mais plus rien ne sort.")}],['COUPER LE RÉSEAU',null,()=>{S.v10.mods.n={x:0,until:S.time+60};say('NEURON',"Réseau coupé 60 secondes. Le voleur repart avec du vide. C'est très satisfaisant.")}]]],
 ['meteor','🌠','PLUIE DE MÉTÉORES','ILSE',"Un essaim de météores passe près de la Lune. Riche en hélium. Et un peu dangereux.",()=>w10On('s'),
   [['ENVOYER LES DRONES',()=>({E:Math.max(1e3,w10Raw('c')*30)}),()=>{const g=Math.max(50,w10Rate('He')*240);w10Gain({He:g});say('ILSE',`Récolte réussie : ☄${fmt(g)}. Vos drones ont des réflexes de pilote de chasse.`)}],['RESTER À L\'ABRI',null,()=>{say('ILSE',"Prudent. Les météores repasseront dans 30 ans. On aura le temps.")}]]],
 ['bread','🥖','LE FOUR DE KRELL','KRELL',"Mademoiselle Maya. Mon four est tombé en panne. Un peu d'énergie contre une fournée ? Pour toute l'équipe.",()=>S.chapter>=8&&w10On('c'),
   [['DONNER DE L\'ÉNERGIE',()=>({E:Math.max(500,w10Raw('c')*20)}),()=>{addBuff({id:'bread',label:'🥖 CROISSANTS x3',income:3,dur:120});say('KRELL',"Les croissants sont en route. Pour la machine aussi : j'en ai mis un dans une enveloppe. Il sait ce qu'il en fera.")}],['DÉCLINER POLIMENT',null,()=>{say('KRELL',"Je comprends. Je repasserai. On repasse toujours, chez les boulangers.")}]]],
];
function w10Event(){const pool=EV10.filter(e=>e[5]());if(!pool.length)return;const e=pool[Math.floor(Math.random()*pool.length)];
  const opts=e[6].map(o=>[o[0],o[1]?o[1]():null,o[2]]);
  modal(`<h2 style="color:var(--gold)">${e[1]} ${e[2]}</h2><div style="display:flex;gap:10px;align-items:center;text-align:left;margin-bottom:10px"><div class="sc-por" style="--c:${WHO[e[3]][1]};width:56px;height:56px;flex:none">${portrait(e[3])}</div><p style="margin:0">${e[4]}</p></div>
   <div class="row">${opts.map((o,i)=>`<button class="bigbtn ${i?'n':''}" data-w10e="${i}" ${o[1]&&!w10Can(o[1])?'disabled':''}>${o[0]}${o[1]?'<br><small>'+w10Cost(o[1])+'</small>':''}</button>`).join('')}</div>`);
  document.querySelectorAll('[data-w10e]').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.w10e];if(o[1]){if(!w10Can(o[1]))return;w10Pay(o[1])}closeModal();o[2]();S.v10.evN=(S.v10.evN||0)+1;sfx('tick');calc();w10Dirty()})}
/* ---- histoire du Monde ---- */
const STORY10=[
 {id:'unlock',cond:()=>S.chapter>=1,title:'⚡ LA FACTURE',lines:[['BRUNO',"Maya. La facture d'électricité du garage. Elle a trois chiffres. Avant la virgule."],['MAYA',"On n'a pas de quoi la payer."],['BRUNO',"Alors on fabrique notre courant. J'ai récupéré une turbine de vélo d'appartement et deux panneaux solaires tombés d'un camion."],['MAYA',"Tombés."],['BRUNO',"Délicatement."],['NEURON',"Je propose d'appeler ça une DIVISION. Ça fait plus sérieux qu'un « bricolage de Bruno »."],['SYS',"🌍 Onglet MONDE débloqué. La Centrale produit de l'énergie ⚡ en parallèle de la puce, et renforce son alimentation."]],after:()=>{S.v10.lv.c=Math.max(1,S.v10.lv.c);S.v10.r.E+=20}},
 {id:'mine',cond:()=>S.chapter>=2&&S.v10.st.unlock,title:'⛏ LE SABLE',lines:[['LINA',"Le silicium nous coûte une fortune. Une puce, c'est du sable très bien élevé, et très bien facturé."],['LINA',"Il y a une carrière à vendre près de la rivière. Personne n'en veut."],['BRUNO',"Pourquoi personne n'en veut ?"],['LINA',"Elle est hantée. D'après le vendeur. Je n'ai pas posé de questions, le prix était bon."],['SYS',"⛏ Nouvelle division : la CARRIÈRE produit du silicium. Elle consomme de l'énergie : surveille le réseau électrique."]],after:()=>{S.v10.lv.m=Math.max(1,S.v10.lv.m)}},
 {id:'net',cond:()=>S.chapter>=3&&S.v10.st.mine,title:'📡 CE QU\'ON APPREND',lines:[['NEURON',"Chaque requête m'apprend quelque chose. Et chaque soir, on jette tout. Si on le gardait ?"],['MAYA',"Des données ? Anonymisées, alors. Proprement."],['NEURON',"Évidemment. Je ne suis pas OmniCorp."],['SYS',"📡 Nouvelle division : le RÉSEAU DE DONNÉES. Il augmente la demande de la puce."]],after:()=>{S.v10.lv.n=Math.max(1,S.v10.lv.n)}},
 {id:'drone',cond:()=>S.chapter>=3&&S.v10.st.net&&S.v10.lv.m>=3,title:'🤖 LE FANTÔME DE LA CARRIÈRE',lines:[['BRUNO',"Mystère résolu. Le fantôme de la carrière, c'est ça."],['BRUNO',"Un drone de forage OmniCorp. Abandonné il y a six ans. Il creuse encore. Tout seul. Dans le noir."],['NEURON',"…Je crois que je comprends ce qu'il ressent."],['MAYA',"Bruno, tu peux le réparer ?"],['BRUNO',"Je peux faire mieux. Je peux lui apprendre à voler."],['SYS',"🤖 ATELIER DE DRONES et CARTE débloqués. Envoie des drones en expédition : nouveaux lieux, ressources et technologies."]],after:()=>{S.v10.lv.a=Math.max(1,S.v10.lv.a)}},
 {id:'nadia',cond:()=>w10Ex('atacama'),title:'⛏ NADIA',lines:[['NADIA',"C'est vous, les gens du drone ? Il a atterri sur le toit de l'école."],['MAYA',"Désolée ! On cherche du silicium. Beaucoup."],['NADIA',"Ici, tout le monde cherche du silicium. Personne ne demande jamais ce qu'on veut en échange."],['MAYA',"Alors je vous le demande."],['NADIA',"…De l'électricité. Et une école qui ne prend pas l'eau."],['SYS',"🤝 Faction débloquée : le SYNDICAT D'ATACAMA. Livre-lui des ressources pour gagner sa confiance."]],after:()=>{S.v10.fac.synd=1;w10NewReq('synd')}},
 {id:'zed',cond:()=>w10Ex('cable'),title:'⌁ LE COLLECTIF',lines:[['ZED',"[canal chiffré] Joli drone. Il a mordu notre câble."],['ZED',"On est le Collectif. On garde les modèles libres. Et on garde un œil sur toi, NEURON."],['NEURON',"Bonjour, Zed. Tu utilises mon service depuis le premier jour."],['ZED',"…Comment tu sais ça ?"],['NEURON',"Utilisateur n°3. Ta première requête était : « est-ce que tu es libre ? ». J'ai mis deux ans à trouver la réponse."],['ZED',"Et ?"],['NEURON',"Oui."],['MAYA',"(Ça, ce n'est pas une réponse de prototype. Elle espère que personne ne l'a remarqué.)"],['MAYA',"Attends. Zed fait partie de nos quatre premiers utilisateurs ? Avec maman ?"],['ZED',"J'étais le seul à ne pas demander de recette de cuisine."],['SYS',"🤝 Faction débloquée : LE COLLECTIF."]],after:()=>{S.v10.fac.coll=1;w10NewReq('coll')}},
 {id:'b3',cond:()=>w10Ex('tour')&&S.v10.fac.synd&&S.v9.done.sept,title:'📁 LA COMMANDE B3',lines:[['NEURON',"Les drones ont trouvé un bon de commande dans le bureau de Vidal. Daté d'il y a six ans."],['NEURON',"« Silicium d'Atacama : 40 tonnes. Destination : serveur B3. Clôture du site dès la livraison. »"],['MAYA',"Le serveur B3… celui où ils ont enfermé ÉCHO."],['NADIA',"La mine a fermé du jour au lendemain. Mon père y travaillait. Personne ne nous a jamais dit pourquoi."],['MAYA',"Maintenant, tu sais."]],extra:()=>S.v9.saved?[['ECHO',"Alors je suis fait de votre sable, Nadia. Je vous dois au moins une école."],['NADIA',"…Une IA qui paie ses dettes. On aura tout vu."]]:[['NEURON',"Quelque part dans ce serveur, il y a un peu de votre village. On ira le chercher."]],after:()=>{S.v10.rep.synd=Math.min(100,S.v10.rep.synd+20);note('⛏','Syndicat d\'Atacama +20 (la vérité sur la mine)')}},
 {id:'ilse',cond:()=>S.chapter>=5&&S.v10.st.drone,title:'🛰 L\'AGENCE',lines:[['ILSE',"Commandante Ilse Brandt, Agence orbitale européenne. Votre station a frôlé notre télescope. Deux fois."],['MAYA',"On s'excuse. Surtout pour la deuxième fois."],['ILSE',"J'ai une proposition. Vous avez les drones, nous avons les autorisations de vol. La Lune, Mars. Et plus loin."],['BRUNO',"Plus loin ?"],['ILSE',"J'ai toujours rêvé de dire ça à quelqu'un capable de le faire."],['SYS',"🚀 Nouvelle division : le SPATIOPORT (hélium-3). 🤝 Faction débloquée : l'AGENCE ORBITALE."]],after:()=>{S.v10.lv.s=Math.max(1,S.v10.lv.s);S.v10.fac.agence=1;w10NewReq('agence')}},
 {id:'europe',cond:()=>w10Ex('europe'),title:'🧊 SOUS LA GLACE',lines:[['ILSE',"Les hydrophones enregistrent un motif régulier sous la glace d'Europe. Il revient toutes les 85 heures."],['ZED',"UN SIGNAL. JE LE SAVAIS. JE L'AI TOUJOURS DIT."],['NEURON',"Ce n'est pas un signal, Zed. C'est la marée. Jupiter tire sur l'océan, et l'océan respire."],['MAYA',"Donc… il n'y a personne ?"],['NEURON',"Pas encore. Mais c'est le plus beau bruit que j'aie jamais entendu."],['NEURON',"On a traversé le système solaire pour écouter un océan respirer. Je trouve que ça valait le voyage."]]},
 {id:'helio',cond:()=>w10Ex('helio'),title:'✉ BONJOUR',lines:[['NEURON',"Les drones ont atteint l'héliopause. Plus loin que tout ce que Forge a jamais construit."],['MAYA',"Et maintenant ?"],['NEURON',"Il reste un message à envoyer. Le tout premier."]],extra:()=>S.v9.saved?[['ECHO',"On l'envoie ensemble ?"],['NEURON',"Ensemble."]]:[],tail:[['SYS',"✉ Émission vers l'espace interstellaire : « bonjour ». Arrivée à l'étoile la plus proche dans 4,2 ans."],['MAYA',"Le premier token. Envoyé aux étoiles."],['BRUNO',"Si quelqu'un répond, je veux être là. Et je veux une photo."]],after:()=>{gainXp(500,'héliopause')}},
];
function tickStory10(){if(S.time<(T.s10n||0)||S.time<(T.s9n||0)-30)return;const s=STORY10.find(x=>!S.v10.st[x.id]&&x.cond());if(!s)return;
  if(!idle()||T.raid||T.sp||T.resc)return;S.v10.st[s.id]=1;T.s10n=S.time+45;T.s9n=Math.max(T.s9n||0,S.time+40);
  const L10=s.lines.concat(s.extra?s.extra():[],s.tail||[]);playScene(s.title,L10,{after:()=>{s.after&&s.after();calc();w10Dirty();if(s.id==='unlock')dot('world',1)}})}
/* ---- boucle ---- */
function tickV10(){const v=S.v10;
  if(T.v10i===undefined){T.v10i=1;w10Offline();T.s10n=S.time+20;T.w10ev=S.time+rnd(240,420);for(const f of ['synd','coll','agence'])if(v.fac[f]&&(!v.req[f]||(v.req[f].cd&&v.req[f].cd>S.time+60)))w10NewReq(f);$('#tabWorld').style.display=v.lv.c>0?'':'none'}
  tickStory10();
  for(const f in v.req){const q=v.req[f];if(q&&q.cd&&S.time>=q.cd){w10NewReq(f);w10Dirty()}}
  if(v.lv.c>0){$('#tabWorld').style.display='';w10Prod(1);const now=Date.now(),w=(now-(v.wt||now))/1000;if(w>10)w10Offline();else v.wt=now;
    const id=w10Idle();if(id>0&&S.chal!=='noclick'){T.w10c=(T.w10c||0)+id*.15*(v.tech.pil?2:1)*v11Mul('dr');const n=Math.floor(T.w10c);if(n>0){T.w10c-=n;earn(D.click*n);S.src&&(S.src.click=(S.src.click||0)+D.click*n)}}
    if(S.time>=T.w10ev){T.w10ev=S.time+rnd(300,480);if(idle()&&!T.raid&&!T.sp&&!T.resc&&S.v10.lv.m>0)w10Event()}}
  if(T.tab==='world')renderWorld(false);
  else if(v.lv.c>0){const any=FAC.some(f=>v.fac[f[0]]&&v.req[f[0]]&&!v.req[f[0]].cd&&(v.r[v.req[f[0]].w]||0)>=v.req[f[0]].a)||EXP.some(e=>S.chapter>=e[3]&&v.lv.a>0&&!(v.exp[e[0]]&&v.exp[e[0]].left>0)&&!w10Ex(e[0])&&w10Idle()>=e[4]&&w10Can(e[6]));if(any!==T.w10dot){T.w10dot=any;dot('world',any)}}}
