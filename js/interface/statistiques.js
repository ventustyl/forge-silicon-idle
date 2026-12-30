/* interface/statistiques.js — rubrique STATISTIQUES plein écran (compteurs : jeu/compteurs.js) */
'use strict';
/* ---- mise en forme ---- */
const ent=n=>{n=Math.floor(n||0);return Math.abs(n)<1e6?n.toLocaleString('fr-FR'):fmt(n)};
const dec=(n,d=1)=>(n||0).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(a,b,d=0)=>b>0?dec(a/b*100,d)+' %':'—';
const fx=v=>'x'+(v<1e4?dec(v,2):fmt(v));
const tps=s=>{s=Math.floor(s||0);const m=Math.floor(s/60),h=Math.floor(m/60);return s<60?s+' s':m<60?m+' min '+s%60+' s':h<48?h+' h '+m%60+' min':h<17520?Math.floor(h/24)+' j '+h%24+' h':ent(h/8766)+' ans'};
const jma=t=>new Date(t).toLocaleDateString('fr-FR');
/* ---- briques : une page est un gabarit HTML ; chaque valeur est une fonction relue une fois par seconde, donc la page n'est reconstruite que si sa structure change ---- */
let STV=[],stGab='';
const val=f=>{STV.push(f);return`data-v="${STV.length-1}"`};
const li=(n,f,o)=>`<div class="st-l"${o&&o.t?` title="${esc(o.t)}"`:''}><span>${n}</span><b ${val(f)}${o&&o.c?` style="color:${o.c}"`:''}></b></div>`;
const ba=(n,p,f,c)=>`<div class="st-l st-ba"><span>${n}</span><div class="bar"><i data-w="${val(()=>clamp(p(),0,1)).slice(8,-1)}" style="background:${c||'var(--cyan)'}"></i></div><b ${val(f)}></b></div>`;
const bl=(t,rows,o={})=>{const r=rows.filter(Boolean);return r.length?`<section class="st-b ${o.l?'large':''}"><h3>${t}${o.v4&&S.stat.anc?`<small title="Ce compteur n'existait pas dans les versions précédentes">compté depuis le ${jma(S.stat.t0)}</small>`:''}</h3>${r.join('')}</section>`:''};
const tu=(n,f,s,c)=>`<div class="st-t"${c?` style="--c:${c}"`:''}><small>${n}</small><b ${val(f)}></b><span ${val(s)}></span></div>`;
const gr=(t,id,h,tip)=>`<section class="st-b large chart"><h3>${t}</h3><canvas id="${id}"${h?` style="height:${h}px"`:''}></canvas>${tip?'<div class="tip"></div>':''}</section>`;
const vide=t=>`<p class="st-vide">${t}</p>`;
// barres verticales : [étiquette, valeur, texte]
const cols=l=>{const m=Math.max(1,...l.map(x=>x[1]));return`<div class="st-cols">${l.map(([n,v,t])=>`<div tabindex="0"><em>${t}</em><i style="height:calc((100% - 18px)*${v>0?Math.max(.02,v/m).toFixed(3):0})"></i><small>${n}</small></div>`).join('')}</div>`};
/* ---- données ---- */
// tous les facteurs de D.mult ; leur produit doit rester égal au multiplicateur réel (vérifié par tests/stats.js)
function multParts(){
  const c=S.choice;return[['Bonus actifs',buff('income'),'Bonus temporaires en cours'],['Synapses',synMul(),'Gagnées aux Éveils'],['Wafers à vie',wafMul(),'+5 % par wafer, moins au-delà du million'],['Talents',tmul('inc'),'Arbre des talents'],
    ['Finesses de gravure',gvInc(),'Clusters regravés'],['Ascension',ascInc()*ascM('inc'),"Paliers réussis, et contrainte du palier en cours"],['Le Monde',v10Inc(),'Centrale, chantiers et expéditions'],['Objets et quêtes',v11Mul('inc'),'Objets équipés, ton de Maya, quêtes'],['Histoire',v9Mult(),'Fil rouge'],
    ['Succès',(1+.02*achCount())*(achCount()>=45?1.5:1),'+2 % par succès, x1,5 à partir de 45'],['Affinités',Object.keys(S.affDone).reduce((m,k)=>m*(['BRUNO','LINA','KRELL','NEURON','ECHO'].includes(k)?1.1:1.04),1),'Affinités au maximum'],
    ['Puces de collection',v8Mult(),'Une puce par tape-out'],['R&D',1+.2*R('price'),'Recherche sur le prix'],['Carrière',(car(20)==='a'?1.25:1)*(car(25)==='a'?1.2:1),'Choix de carrière'],
    ['Tes décisions',(c.army==='a'?1.25:1)*(c.kill==='a'?1.15:1)*(S.trial==='free'?1.2:1),"Choix de l'histoire"],['Épreuves',1+.2*spR('storm'),'La tempête de pensées'],
    ['Synergies de clusters',(D.syn||[]).reduce((m,s)=>m*(s.inc||1),1),'Mélange de clusters'],['Indépendance',1+.01*S.perm,'Investisseurs refusés']];
}
function srcVie(){const a=S.stat.src,b=srcRun();return{pipe:a.pipe+b.pipe,click:a.click+b.click,bonus:a.bonus+b.bonus}}
const evNoms={gold:'Paquets dorés',viral:'Pics viraux',rush:'Heures de pointe',patch:'Mises à jour gratuites',heat:'Canicules',investor:'Investisseurs',omni:'Attaques OmniCorp',sabotage:'Sabotages',outage:'Pannes mondiales',blackfriday:'Black Fridays',hackathon:'Hackathons',solar:'Éruptions solaires',rain:'Pluies de bonus',dilemma:'Dilemmes',mini:'Interventions',sp:'Épreuves éclair',v8fan:'Courriers de fans',v8box:'Clients mystère',v8live:'Mises à jour en direct',v8leak:'Fuites de données',v9ghost:'Échos fantômes',v9cut:'Coupures de courant',v9bottle:'Bouteilles à la mer'};
const totEv=()=>Object.values(S.stat.ev).reduce((a,b)=>a+b,0);
const jours=()=>Object.keys(S.stat.jours).sort();
function serie(){let best=0,n=0,p=null;for(const k of jours()){const [y,m,d]=k.split('-').map(Number),t=Date.UTC(y,m-1,d)/864e5;n=p!==null&&t-p===1?n+1:1;best=Math.max(best,n);p=t}return best}
const collec=()=>[['Succès',achCount(),ACH.length,'#ffd84d'],['Fiches du codex',Object.keys(S.codex).length,CODEX.length,'#39d6ff'],['Archives',Object.keys(S.arc).length,ARCH.length,'#b48cff'],['Fins',Object.keys(S.ends).length,Object.keys(ENDS).length,'#ff4d9e'],
  ['Défis de run',Object.keys(S.chalDone).filter(k=>k).length,Object.keys(CHAL).length-1,'#ff4d5e'],['Mini-jeux',Object.keys(S.mini).length,3,'#3dffa0'],['Scènes',Object.keys(S.beats).length,BEATS.length,'#ffae3d'],['Épreuves',Object.keys(S.sp).length,Object.keys(SPD).length,'#39d6ff'],
  ['Objectifs de chapitre',Object.keys(S.rpg.cho).length,CHO.length*4,'#3dffa0'],['Points de talent',Math.min(ptsSpent(),PTS_FINI),PTS_FINI,'#ffd84d'],['Défis du jour',Math.min(S.v8.dqN,30),30,'#ffd84d'],['Raretés de puces',new Set(S.v8.chips.map(c=>c.r)).size,5,'#b48cff'],
  ['Quêtes',QUESTS.filter(q=>S.qDone[q.id]).length,QUESTS.length,'#ffae3d'],['Objets',Object.keys(S.v11.obj).length,OBJ11.length,'#ff4d9e'],['Caresses à Pixel',Math.min(S.v8.cat,10),10,'#ff8c3d']];
const avance=()=>{const c=collec();return c.reduce((a,x)=>a+Math.min(1,x[1]/x[2]),0)/c.length};
const souris=()=>Math.max(0,S.clicks-S.keys);
const runT=()=>S.time-(S.rs0||{t:0}).t;
const depuis=k=>S[{ct:'contracts',boss:'bossWins'}[k]||k]-((S.rs0||{})[k]||0);
/* ---- pages : [id, icône, nom, visible ?, contenu, dessin] ---- */
const STP=[
 ['resume','📊','RÉSUMÉ',()=>1,()=>`<div class="st-ts">${[
   tu('GAGNÉ À VIE',()=>$f(S.life),()=>$f(S.run)+' ce run','#3dffa0'),tu('REVENUS',()=>$f(T.rate)+'/s',()=>'record '+$f(S.v9.r.rate)+'/s','#3dffa0'),
   tu('TEMPS DE JEU',()=>tps(S.time),()=>'session : '+tps(T.sess),'#39d6ff'),tu('NIVEAU',()=>ent(S.rpg.lv),()=>lvTitle(S.rpg.lv),'#ffd84d'),
   tu('CLICS',()=>ent(S.clicks),()=>dec(S.clicks/Math.max(1,S.time/60))+' par minute','#39d6ff'),tu('TOKENS TRAITÉS',()=>ent(S.tokens),()=>ent(Math.min(D.inRate,D.cap))+' par seconde','#b48cff'),
   tu('CHAPITRE',()=>(Math.max(0,S.chapter)+1)+' / '+CH.length,()=>CH[Math.max(0,S.chapter)].title,'#ffae3d'),tu('COLLECTION',()=>dec(avance()*100)+' %',()=>achCount()+' succès sur '+ACH.length,'#ff4d9e')].join('')}</div>`
  +gr('REVENUS $/S · 10 DERNIÈRES MINUTES','sg1',150,1)
  +bl('🏅 RECORDS',[li('Meilleurs revenus',()=>$f(S.v9.r.rate)+'/s'),li('Meilleur combo',()=>'x'+dec(S.v9.r.combo)),li('Série de PARFAITS',()=>ent(S.v9.r.ps)),li('Plus grosse décharge',()=>'x'+ent(S.v9.r.chg)),li('Série de contrats',()=>ent(S.v8.ctBest)),li('Records de revenus doublés',()=>ent(S.v8.recN))])
  +bl('⛰ SOMMETS',[li('Plus grosse somme en poche',()=>$f(S.stat.argMax)),li('Plus gros clic',()=>$f(S.stat.clicMax)),li('Clics en une seconde',()=>dec(S.stat.cps)),li('Tokens par seconde',()=>ent(S.stat.tok)),li('Cœurs en même temps',()=>ent(S.stat.coeurs)),li('Température',()=>dec(S.stat.tMax)+' °C')],{v4:1})
  +bl('🔎 POUR SE RENDRE COMPTE',[li('Tokens lus à voix haute',()=>tps(S.tokens*.75/150*60),{t:'0,75 mot par token, 150 mots par minute'}),li('Tokens en romans',()=>S.tokens*.75/8e4<10?dec(S.tokens*.75/8e4,2):ent(S.tokens*.75/8e4),{t:'80 000 mots par roman'}),
    li('Course de ton doigt',()=>S.clicks*.004<1e3?dec(S.clicks*.004)+' m':dec(S.clicks*4e-6,2)+' km',{t:'4 mm aller-retour par clic'}),li('Bouilloires chauffées',()=>ent(S.stat.wh/100),{t:"Énergie consommée par la puce, 100 Wh par litre d'eau"})]),
  ()=>drawChart('sg1',T.hist.slice(),1,false)],
 ['argent','💰','ARGENT',()=>1,()=>{const P=multParts().filter(p=>Math.abs(p[1]-1)>1e-9),sv=(n,k,c)=>ba(n,()=>{const s=srcVie();return s[k]/Math.max(1e-9,s.pipe+s.click+s.bonus)},()=>{const s=srcVie();return pct(s[k],s.pipe+s.click+s.bonus)+' · '+$f(s[k])},c);
  return bl('💵 GAINS',[li('En poche',()=>$f(S.money)),li('Gagné ce run',()=>$f(S.run)),li('Gagné à vie',()=>$f(S.life)),li('Moyenne à vie',()=>$f(S.life/Math.max(1,S.time))+'/s'),li('Moyenne de ce run',()=>$f(S.run/Math.max(1,runT()))+'/s'),li('Prix du token',()=>'$'+fmt(D.price)),li('Tokens par requête',()=>ent(D.tpr))])
  +bl('🧾 DÉPENSES ET ABSENCES',[li('Dépensé en matériel et boosts',()=>$f(S.stat.dep)),li('Volé par OmniCorp',()=>$f(S.stat.raid.vol)),li('Gagné pendant tes absences',()=>$f(S.stat.absG)),li("Temps d'absence payé",()=>tps(S.stat.absT)),li('Retours après une absence',()=>ent(S.stat.absN))],{v4:1})
  +gr('REVENUS $/S · CE RUN (ÉCHELLE LOG)','sg2',150,1)
  +gr("D'OÙ VIENT L'ARGENT · CE RUN",'sg3',150)
  +bl("🌊 D'OÙ VIENT L'ARGENT · À VIE",[sv('Production automatique','pipe','#39d6ff'),sv('Clics','click','#3dffa0'),sv('Bonus, contrats, événements','bonus','#ffd84d'),S.stat.vie0>1?li('Avant ces compteurs, origine inconnue',()=>$f(S.stat.vie0)):''],{l:1})
  +bl("✖ D'OÙ VIENT TON MULTIPLICATEUR",[li('MULTIPLICATEUR TOTAL',()=>fx(D.mult),{c:'var(--gold)'}),...P.map(([n,,t])=>ba(n,()=>{const Q=multParts(),x=Q.find(q=>q[0]===n)[1],s=Q.reduce((a,q)=>a+Math.max(0,Math.log(q[1])),0);return s>0?Math.log(x)/s:0},()=>fx(multParts().find(q=>q[0]===n)[1]),'var(--gold)').replace('<div ',`<div title="${esc(t)}" `))],{l:1})},
  ()=>{drawChart('sg2',S.rh.p.slice(),S.rh.s,true);drawDonut('sg3')}],
 ['puce','🔲','PUCE',()=>1,()=>bl('⚙ EN CE MOMENT',[li('Cœurs',()=>ent(totCores())),li('Clusters',()=>ent(S.cl.length)),li('Horloge moyenne effective',()=>dec(D.avgGhz,2)+' GHz'),li('Demande',()=>ent(D.inRate)+' tok/s'),li('Capacité',()=>ent(D.cap)+' tok/s'),li('Charge',()=>dec(Math.min(1,T.util)*100)+' %'),li('Goulot',()=>D.inRate>D.cap*1.02?'capacité':'demande'),li('Cœurs en panne',()=>ent(T.bugs.length))])
  +bl('🌡 CHALEUR ET ÉNERGIE',[li('Température',()=>dec(T.temp)+' °C'),li('Température visée',()=>dec(D.target)+' °C'),li('Refroidissement',()=>ent(D.coolCap)+' W'),li('Consommation',()=>ent(Math.min(D.draw,D.psuCap))+' W'),li('Alimentation',()=>ent(D.psuCap)+' W'),li("Marge d'alimentation",()=>pct(Math.max(0,D.psuCap-D.draw),D.psuCap)),li('Tokens par watt-heure',()=>ent(Math.min(D.inRate,D.cap)*3600/Math.max(1,Math.min(D.draw,D.psuCap))))])
  +bl('⏱ AU FIL DU TEMPS',[li('Énergie consommée',()=>S.stat.wh<1e3?dec(S.stat.wh)+' Wh':ent(S.stat.wh/1e3)+' kWh'),li('Temps en zone critique',()=>tps(S.stat.tZone),{t:'La puce y tourne plus vite'}),li('Temps bridée par la chaleur',()=>tps(S.stat.tBride)),li('Temps en brownout',()=>tps(S.stat.tBrown),{t:'Alimentation insuffisante'}),li('Tokens perdus (tampon plein)',()=>ent(S.stat.perdus)),li('Horloge la plus rapide',()=>dec(S.stat.ghz)+' GHz'),li('Consommation maximale',()=>ent(S.stat.w)+' W')],{v4:1})
  +bl('🧱 MATÉRIEL DE CE RUN',[...UP.filter(u=>!u.per&&!u.get&&S.chapter>=u.ch).map(u=>li(u.ic+' '+u.name,()=>'niv. '+ent(S.lv[u.id]))),li('Améliorations achetées à vie',()=>ent(S.buys))])
  +`<section class="st-b large"><h3>▦ CLUSTERS</h3><table><tr><th>Cluster</th><th>Type</th><th>Cœurs</th><th>Horloge</th><th>Finesse</th></tr>${S.cl.map((c,i)=>`<tr><td><i style="background:${CL_COL[i]}"></i>C${i+1}</td><td>${ty(i).n}</td><td ${val(()=>S.cl[i]?ent(S.cl[i].cores):'')}></td><td ${val(()=>S.cl[i]?dec(ghz(i))+' GHz':'')}></td><td>${gvNom(gvF(i))}</td></tr>`).join('')}</table>${(D.syn||[]).map(s=>`<p class="st-n">✦ ${s.n} — ${s.d}</p>`).join('')}</section>`],
 ['clics','👆','CLICS',()=>1,()=>bl('👆 À LA MAIN',[li('Clics',()=>ent(S.clicks)),li('Dont barre espace',()=>ent(Math.min(S.keys,S.clicks))+' · '+pct(Math.min(S.keys,S.clicks),S.clicks)),li('Dont souris ou doigt',()=>ent(souris())+' · '+pct(souris(),S.clicks)),li('Par minute de jeu',()=>dec(S.clicks/Math.max(1,S.time/60))),li('Valeur d\'un clic',()=>$f(D.click)),li('Clics de ce run',()=>ent(depuis('clicks')))])
  +bl('🎯 PRÉCISION',[li('Critiques',()=>ent(S.crits)+' · '+pct(S.crits,S.clicks,1)),li('Overclocks PARFAITS',()=>ent(S.perfect)+' · '+pct(S.perfect,S.clicks,1)),li('Meilleure série de PARFAITS',()=>ent(S.v9.r.ps)),li('Série en cours',()=>ent(T.pstreak)),li('Décharges réussies',()=>ent(S.v8.chg)),li('Plus grosse décharge',()=>'x'+ent(S.v9.r.chg))])
  +bl('🔥 COMBO',[li('Combo actuel',()=>'x'+dec(T.combo)),li('Meilleur combo',()=>'x'+dec(S.v9.r.combo)),li('Combo maximum possible',()=>'x'+dec(comboCap())),li('Meilleur palier',()=>TIERS[S.bestTier][1]||'—'),li('COMBO MAX déclenchés',()=>ent(S.cmax))])
  +bl('🤖 EN PLUS',[li('Clics automatiques',()=>ent(S.stat.autoN)),li('Plus gros clic à la main',()=>$f(S.stat.clicMax)),li('Record de clics en une seconde',()=>dec(S.stat.cps))],{v4:1})
  +bl('⚡ COMPÉTENCES UTILISÉES',SK.filter(s=>S.chapter>=s.ch).map(s=>ba(s.ic+' '+s.name,()=>(S.v9.sku[s.id]||0)/Math.max(1,...Object.values(S.v9.sku)),()=>{const n=S.v9.sku[s.id]||0,m=(n>=25)+(n>=50)+(n>=100);return ent(n)+(m?' · maîtrise '+m+'/3':'')},s.c)),{l:1})],
 ['action','⚔','ACTION',()=>1,()=>bl('📜 CONTRATS ET MISSIONS',[li('Contrats remplis',()=>ent(S.contracts)),li('Contrats de ce run',()=>ent(depuis('ct'))),li('Contrats expirés',()=>ent(S.stat.ctKo),S.stat.anc?{t:'Compté depuis le '+jma(S.stat.t0)}:0),li('Série en cours',()=>ent(S.v8.cts)),li('Meilleure série',()=>ent(S.v8.ctBest)),li('Missions accomplies',()=>ent(S.missDone)),li('Défis du jour réussis',()=>ent(S.v8.dqN)),li('Défis de la semaine réussis',()=>ent(S.v9.wkN))])
  +bl('🎁 BONUS',[li('Bonus flottants attrapés',()=>ent(S.orbs)),li('Paquets dorés',()=>ent(S.golden)),li('Requêtes VIP ◆',()=>ent(S.vipN)),li('Fusions',()=>ent(S.fusions)),li('Fragments ▒',()=>ent(S.fragN)),li('Caisses ouvertes',()=>ent(S.v8.crN)),li('Trouvailles légendaires',()=>ent(S.v8.leg)),S.chapter>=1&&li('Achats au Marché de Lina',()=>ent(S.v8.mk)),li('Bonus reçus',()=>ent(S.stat.bonN),S.stat.anc?{t:'Compté depuis le '+jma(S.stat.t0)}:0)])
  +(S.chapter>=1?bl('🔧 ENTRETIEN',[li('Bugs écrasés',()=>ent(S.squash)),li('Cœurs réparés',()=>ent(S.repairs)),li('Fuites colmatées',()=>ent(S.v8.leak)),li('Ventilateurs poussés',()=>ent(S.fanClicks)),li('Caresses à Pixel',()=>ent(S.v8.cat))]):'')
  +(S.chapter>=3?bl('☠ BATAILLES',[li('Raids repoussés',()=>ent(S.raidWins)),li('Raids parfaits',()=>ent(S.v9.pr)),li('Boss vaincus',()=>ent(S.bossWins)),li('Types de boss vaincus',()=>ent(Object.keys(S.bossKinds).length))])
   +bl('🛡 PARE-FEU',[li('Raids subis',()=>ent(S.stat.raid.n)),li('Paquets détruits',()=>ent(S.stat.raid.ok)),li('Paquets passés',()=>ent(S.stat.raid.ko)),li('Efficacité',()=>pct(S.stat.raid.ok,S.stat.raid.ok+S.stat.raid.ko)),li('Argent volé',()=>$f(S.stat.raid.vol))],{v4:1}):'')
  +bl('🏁 ÉPREUVES ET MINI-JEUX · MEILLEURS SCORES',[...Object.keys(SPD).filter(k=>S.sp[k]!==undefined).map(k=>ba(SPD[k].title,()=>S.sp[k],()=>pct(S.sp[k],1),SPD[k].c)),...Object.keys(S.mini).map(k=>ba('Mini-jeu : '+({route:'routage',virus:'virus',thermal:'thermique'}[k]||k),()=>S.mini[k],()=>pct(S.mini[k],1),'#3dffa0'))],{l:1})
  +(totEv()?bl('🎲 ÉVÉNEMENTS',Object.keys(S.stat.ev).sort((a,b)=>S.stat.ev[b]-S.stat.ev[a]).map(k=>ba(evNoms[k]||k,()=>S.stat.ev[k]/Math.max(...Object.values(S.stat.ev)),()=>ent(S.stat.ev[k]))),{l:1,v4:1}):'')],
 ['runs','◈','RUNS',()=>S.chapter>=4||tapes()>0,()=>{const R9=S.stat.runs,t=R9.filter(r=>r.k==='t'),ch=S.v8.chips;
  return bl('🔁 CE RUN',[li('Durée',()=>tps(runT())),li('Gagné',()=>$f(S.run)),li('Clics',()=>ent(depuis('clicks'))),li('Critiques',()=>ent(depuis('crits'))),li('PARFAITS',()=>ent(depuis('perfect'))),li('Boss vaincus',()=>ent(depuis('boss'))),li('Wafers si tu graves maintenant',()=>ent(waferGain()),{t:'Avant les bonus'}),li('Défi',()=>S.chal&&CHAL[S.chal]?CHAL[S.chal][0]:'aucun')])
  +bl('◈ PRESTIGE',[li('Tape-outs à vie',()=>ent(tapes())),li('Génération actuelle',()=>ent(S.tapeouts+1)),li('Wafers disponibles',()=>ent(S.wafers)),li(S.syn?"Wafers depuis l'Éveil":'Wafers à vie',()=>ent(S.waferLife)),li('Niveaux de R&D',()=>ent(Object.values(S.res).reduce((a,b)=>a+b,0))+' / '+ent(RD.reduce((a,r)=>a+r.max,0))),(S.chapter>=6||S.syn)&&li('Éveils',()=>ent(eveils())),(S.chapter>=6||S.syn)&&li('Synapses',()=>ent(S.syn)+' ✦'),(gvTot()>0||S.chapter>=5)&&li('Regravures',()=>ent(gvTot())),ascOuvert()&&li("Record d'ascension",()=>asc().max?'palier '+asc().max:'—')])
  +bl('🏆 MEILLEURS RUNS',t.length?[li('Tape-out le plus rapide',()=>tps(Math.min(...t.map(r=>r.t)))),li('Run le plus long',()=>tps(Math.max(...t.map(r=>r.t)))),li('Run le plus riche',()=>$f(Math.max(...t.map(r=>r.v)))),li('Meilleure récolte de wafers',()=>ent(Math.max(...t.map(r=>r.g)))),li('Durée moyenne',()=>tps(t.reduce((a,r)=>a+r.t,0)/t.length))]:[vide('Ils apparaîtront à ton prochain tape-out.')],{v4:1})
  +(ch.length?bl('▦ PUCES DE COLLECTION',[li('Puces',()=>ent(ch.length)),li('Bonus total',()=>'+'+ent(ch.reduce((a,c)=>a+c.b,0))+' %'),...[...RAR,['MYTHIQUE','#ff4d9e']].map((r,k)=>ch.some(c=>c.r===k)&&li(r[0],()=>ent(ch.filter(c=>c.r===k).length),{c:r[1]}))]):'')
  +(R9.length?`<section class="st-b large"><h3>📋 DERNIERS RUNS</h3><table><tr><th>Date</th><th>Fin</th><th>Durée</th><th>Gagné</th><th>Clics</th><th>Récolte</th></tr>${R9.slice(-15).reverse().map(r=>`<tr><td>${jma(r.d)}</td><td>${r.k==='e'?'✦ Éveil':r.k==='a'?'⛰ Palier '+r.g:'◈ Tape-out'}${r.x&&CHAL[r.x]?'<br><small>'+CHAL[r.x][0]+'</small>':''}</td><td>${tps(r.t)}</td><td>${$f(r.v)}</td><td>${ent(r.c)}</td><td>${r.k==='a'?'—':ent(r.g)+' '+(r.k==='e'?'✦':'◈')}</td></tr>`).join('')}</table></section>`:'')
  +(ch.length?`<section class="st-b large"><h3>🗄 VITRINE · ${ch.length>24?'24 DERNIÈRES PUCES':'TOUTES LES PUCES'}</h3><div class="st-pu">${ch.slice(-24).reverse().map(c=>`<span style="--c:${(RAR[c.r]||['','#ff4d9e'])[1]}">▦ ${esc(c.n)} <b>+${c.b} %</b></span>`).join('')}</div></section>`:'')}],
 ['niveau','🎖','PROGRESSION',()=>1,()=>bl('🎖 NIVEAU',[li('Niveau',()=>ent(S.rpg.lv)),li('Titre',()=>lvTitle(S.rpg.lv)),ba('XP',()=>S.rpg.xp/xpNeed(S.rpg.lv),()=>ent(S.rpg.xp)+' / '+ent(xpNeed(S.rpg.lv)),'var(--gold)'),li('Prochain titre',()=>{const t=TITLES.find(t=>t[0]>S.rpg.lv);return t?'niveau '+t[0]:'tu as le dernier'}),li('Chapitres maîtrisés',()=>ent(Object.keys(S.rpg.mast).length)+' / '+CHO.length)])
  +bl('✨ POINTS DE TALENT',[li('Gagnés',()=>ent(ptsTotal())),li('Dépensés',()=>ent(ptsSpent())),li('À dépenser',()=>ent(ptsFree()),{c:'var(--gold)'}),...ptsSrc().map(([n],i)=>li('· '+n,()=>ent(ptsSrc()[i][1])))])
  +bl('🌳 BRANCHES DE TALENTS',PATHS.map((P,p)=>ba(P[1],()=>arAvance(p)[0]/arAvance(p)[1],()=>arAvance(p).join(' / '),P[3])),{l:1})
  +bl('🧩 COLLECTION',collec().map(([n,,,c],i)=>ba(n,()=>collec()[i][1]/collec()[i][2],()=>ent(collec()[i][1])+' / '+ent(collec()[i][2]),c)),{l:1})],
 ['histoire','📖','HISTOIRE',()=>1,()=>{const q=(m,d)=>QUESTS.filter(q=>(q.main!==undefined)===m&&(!d||S.qDone[q.id])).length;
  return bl('📖 RÉCIT',[li('Chapitre',()=>(Math.max(0,S.chapter)+1)+' / '+CH.length),li('Quêtes principales',()=>q(true,1)+' / '+q(true)),li('Autres quêtes',()=>q(false,1)+' / '+q(false)),li('Quêtes en cours',()=>ent(Object.keys(S.v11.act).length)),li('Conversations',()=>ent(Object.keys(S.v11.talk).length)+' / '+TALK11.length),li('Scènes entre chapitres',()=>ent(Object.keys(S.beats).length)+' / '+BEATS.length),li('Dilemmes tranchés',()=>ent(S.dilN)),li('Grandes décisions prises',()=>ent(Object.keys(S.choice).length)),li('Fins découvertes',()=>ent(Object.keys(S.ends).length)+' / '+Object.keys(ENDS).length),li('Archives retrouvées',()=>ent(Object.keys(S.arc).length)+' / '+ARCH.length)])
  +bl('🎭 LE TON DE MAYA',Object.keys(TONE).map(k=>ba(TONE[k][0],()=>S.v11.tone[k]/Math.max(1,...Object.values(S.v11.tone)),()=>ent(S.v11.tone[k]),TONE[k][1])))
  +bl('♥ AFFINITÉS',[...new Set([...AFF_WHO.filter(w=>S.aff[w]),...met11().map(c=>c[0]).filter(w=>AFF_SC[w])])].map(w=>ba(WHO[w][2]+' '+WHO[w][3],()=>(S.aff[w]||0)/10,()=>S.affDone[w]?'♥ max':ent(S.aff[w])+' / 10',WHO[w][1])),{l:1})
  +gr('TEMPS DE JEU PAR CHAPITRE','sg4',24+CH.length*16)},()=>drawStory('sg4')],
 ['monde','🌍','MONDE',()=>S.v10.lv.c>0,()=>bl('🌍 VUE D\'ENSEMBLE',[li('Technologies',()=>ent(Object.keys(S.v10.tech).length)+' / '+TW.length),li('Expéditions terminées',()=>ent(S.v10.expN)),li('Lieux explorés',()=>EXP.filter(e=>w10Ex(e[0])).length+' / '+EXP.length),li('Chantiers achevés',()=>PJ.filter(p=>w10Pj(p[0])).length+' / '+PJ.length),li('Événements du Monde',()=>ent(S.v10.evN)),li('Drones au repos',()=>ent(w10Idle())+' / '+ent(S.v10.lv.a)),li('Revenus de la puce',()=>fx(v10Inc()))])
  +bl('🏭 DIVISIONS',DV.filter(d=>w10On(d.k)).map(d=>li(d.ic+' '+d.n,()=>'niv. '+ent(S.v10.lv[d.k]))))
  +`<section class="st-b large"><h3>📦 RESSOURCES</h3><table><tr><th>Ressource</th><th>En stock</th><th>Par seconde</th><th>Produit à vie</th></tr>${Object.keys(RES10).filter(r=>S.v10.tot[r]>0||S.v10.r[r]>0).map(r=>`<tr><td><i style="background:${RES10[r][2]}"></i>${RES10[r][0]} ${RES10[r][1]}</td><td ${val(()=>ent(S.v10.r[r]))}></td><td ${val(()=>w10Rate(r)>=1e3?ent(w10Rate(r)):dec(w10Rate(r)))}></td><td ${val(()=>ent(S.v10.tot[r]))}></td></tr>`).join('')}</table></section>`
  +bl('🤝 RÉPUTATION',FAC.filter(f=>S.v10.fac[f[0]]).map(f=>ba(f[3]+' '+f[1],()=>(S.v10.rep[f[0]]||0)/100,()=>ent(S.v10.rep[f[0]])+' / 100 · rang '+w10Tier(f[0]),f[4])),{l:1})
  +bl('🚀 EXPÉDITIONS',EXP.filter(e=>w10Ex(e[0])).map(e=>ba(e[1]+' '+e[2],()=>S.v10.exp[e[0]].n/Math.max(1,...Object.values(S.v10.exp).map(x=>x.n)),()=>ent(S.v10.exp[e[0]].n),'#9fc4ff')),{l:1})],
 ['habitudes','🗓','HABITUDES',()=>1,()=>{const J=S.stat.jours,d14=[];for(let i=13;i>=0;i--){const d=new Date();d.setHours(12);d.setDate(d.getDate()-i);const v=J[jourCle(d)]||[0,0],m=Math.floor(v[0]/60);const n=d.getDate()+'/'+(d.getMonth()+1);d14.push([i%2?'':n,m,n+' : '+(m<60?m+' min':Math.floor(m/60)+' h '+m%60)])}
  const H9=S.stat.h.map((s,h)=>{const m=Math.floor(s/60);return[h%3?'':h+' h',m,h+' h : '+(m<60?m+' min':Math.floor(m/60)+' h '+m%60)]});
  return bl('🗓 PRÉSENCE',[li('Temps de jeu total',()=>tps(S.time)),li('Cette session',()=>tps(T.sess)),li('Bonus quotidien : série en cours',()=>ent(S.daily.streak)+' j',{t:'Plafonnée à 7'})])
  +bl('📈 RYTHME',[li('Sessions',()=>ent(S.stat.sess)),li('Session la plus longue',()=>tps(S.stat.sessMax)),li('Durée moyenne',()=>tps(Object.values(J).reduce((a,x)=>a+x[0],0)/Math.max(1,S.stat.sess))),li('Jours joués',()=>ent(jours().length),{t:'120 derniers jours joués au maximum'}),li('Plus longue suite de jours',()=>ent(serie())),li('Jour le plus joué',()=>{const k=jours().sort((a,b)=>J[b][0]-J[a][0])[0];return k?k.split('-').reverse().join('/')+' · '+tps(J[k][0]):'—'}),li('Jour le plus cliqué',()=>{const k=jours().sort((a,b)=>J[b][1]-J[a][1])[0];return k?k.split('-').reverse().join('/')+' · '+ent(J[k][1]):'—'}),li('Heure préférée',()=>{const m=Math.max(...S.stat.h);return m?S.stat.h.indexOf(m)+' h':'—'})],{v4:1})
  +bl('TEMPS DE JEU · 14 DERNIERS JOURS',[cols(d14)],{l:1,v4:1})+bl('TEMPS DE JEU · PAR HEURE DE LA JOURNÉE',[cols(H9)],{l:1,v4:1})}],
];
/* ---- fenêtre ---- */
let stPage='resume';
function statsOuvre(){
  if(T.stats||T.arbre||T.titre)return;if(T.raid||T.sp){sfx('no');floats.push({x:W/2,y:H*.4,t:'LES STATISTIQUES ATTENDRONT LA FIN DU COMBAT',life:1.4,c:'#ff4d5e',s:13});return}
  T.stats=1;stGab='';const el=$('#stats');el.classList.add('on');
  el.innerHTML=`<div class="st-top"><div class="st-titre">STATISTIQUES<small>${S.stat.anc?'Certains compteurs sont nouveaux et partent de zéro.':'Tout ce que la forge a retenu.'}</small></div><span class="spacer"></span><button class="hbtn st-x" data-st="x" title="Fermer (Échap)">✕ FERMER</button></div><div class="st-corps"><nav></nav><main tabindex="-1"></main></div>`;
  statsMaj();sfx('tick');
}
function statsFerme(){if(!T.stats)return;T.stats=0;const el=$('#stats');el.classList.remove('on');el.innerHTML='';STV=[];stGab='';lastSig='';renderShop(true)}
function statsVa(id){stPage=id;stGab='';$('#stats main').scrollTop=0;statsMaj();const b=$('#stats nav .on');if(b)b.scrollIntoView({block:'nearest',inline:'nearest'});sfx('tick')}
function statsMaj(){
  if(!T.stats)return;const vis=STP.filter(p=>p[3]()),p=vis.find(x=>x[0]===stPage)||vis[0],n=$('#stats nav'),m=$('#stats main');
  const nv=vis.map(x=>`<button data-st="${x[0]}" class="${x===p?'on':''}"${x===p?' aria-current="page"':''}><span>${x[1]}</span>${x[2]}</button>`).join('');
  if(n.dataset.g!==nv){const f=n.contains(document.activeElement);n.dataset.g=nv;n.innerHTML=nv;if(f)n.querySelector('.on').focus()}
  STV=[];const g=p[4](),neuf=g!==stGab;if(neuf){const y=m.scrollTop;stGab=g;m.innerHTML=g;m.scrollTop=y}
  m.querySelectorAll('[data-v]').forEach(e=>{const t=String(STV[e.dataset.v]());if(e.textContent!==t)e.textContent=t});
  m.querySelectorAll('[data-w]').forEach(e=>{const w=(STV[e.dataset.w]()*100).toFixed(1)+'%';if(e.style.width!==w)e.style.width=w});
  if(p[5]&&(neuf||!m.querySelector('canvas:hover')))p[5]();
}
$('#bStats').onclick=statsOuvre;
$('#stats').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(b)b.dataset.st==='x'?statsFerme():statsVa(b.dataset.st)});
addEventListener('keydown',e=>{
  if(!T.stats||T.paused||SC||$('#modal').classList.contains('on')||$('#term').classList.contains('on'))return;
  e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='tab'){const l=[...$('#stats').querySelectorAll('button')],i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(e.shiftKey?l.length-1:1)+l.length)%l.length].focus();return}
  if(k==='escape'||k==='s'){e.preventDefault();statsFerme();return}
  if(k==='arrowleft'||k==='arrowright'){e.preventDefault();const v=STP.filter(p=>p[3]()),i=v.findIndex(p=>p[0]===stPage);statsVa(v[(i+(k==='arrowleft'?v.length-1:1))%v.length][0]);return}
  const m=$('#stats main'),d={arrowdown:70,arrowup:-70,pagedown:m.clientHeight*.85,pageup:-m.clientHeight*.85}[k];if(d){e.preventDefault();m.scrollBy({top:d})}
},true);
addEventListener('resize',()=>{if(T.stats){const p=STP.find(x=>x[0]===stPage);if(p[5])p[5]()}});
setInterval(statsMaj,1000);
