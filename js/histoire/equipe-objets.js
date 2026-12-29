/* histoire/equipe-objets.js — nouveaux personnages, objets, ton de Maya */
'use strict';
/* ================= V11 : L'HISTOIRE — quêtes principales, équipe, conversations, objets, carnet ================= */
S.v11=Object.assign({act:{},off:{},talk:{},tone:{d:0,f:0,m:0},obj:{},eq:[],f:{},unl:{},sub:'q',init:0},S.v11||{});
/* ---- nouveaux personnages ---- */
WHO.ORTIZ=['☎ MME ORTIZ','#ff9ec4','☎','Carmen Ortiz','La voisine d\'en face'];
WHO.INES=['🔩 INÈS','#ffb347','🔩','Inès Ortiz','15 ans, apprentie de Bruno'];
WHO.MOM=['💌 MAMAN','#ff7fae','💌','Jeanne','La mère de Maya'];
WHO.SOFIA=['🖋 SOFIA','#8fd3ff','🖋','Sofia Vasquez','Journaliste à TechWire'];
WHO.THEO=['🗝 THÉO','#a8b8d8','🗝','Théo Marchal','Gardien du serveur B3'];
WHO.FORET=['🤖 FORET-1','#c8b48a','🤖','FORET-1','Drone de forage, six ans dans le noir'];
PORTRAITS.ORTIZ=w10Face('#c99070','<path d="M18 31c-3-16 5-23 14-23s17 7 14 23c-1-7-4-11-7-12-5 2-10 2-14 0-3 1-6 5-7 12z" fill="#b9b4b0"/><circle cx="32" cy="8" r="6" fill="#b9b4b0"/>','#8a3a5c','<g fill="none" stroke="#ff9ec4" stroke-width="1.2"><circle cx="27" cy="28.5" r="4"/><circle cx="37" cy="28.5" r="4"/><path d="M31 28.5h2"/></g><path d="M24 48q8 7 16 0" fill="none" stroke="#f4e6d0" stroke-width="2"/>');
PORTRAITS.INES=w10Face('#c99070','<path d="M19 30c-2-14 4-20 13-20s15 6 13 20c-2-6-5-9-9-9-6 3-13 2-17 9z" fill="#2a1712"/><circle cx="17" cy="20" r="5.5" fill="#2a1712"/><circle cx="47" cy="20" r="5.5" fill="#2a1712"/>','#c86a1c','<path d="M20 14h24v4H20z" fill="#39d6ff" opacity=".75"/><path d="M24 50l3 8M40 50l-3 8" stroke="#2a1712" stroke-width="2"/><path d="M36 33l4-1" stroke="#444" stroke-width="1.4"/>');
PORTRAITS.MOM=w10Face('#e6b792','<path d="M18 36c-4-18 4-27 14-27s18 9 14 27c-2-8-4-12-6-14-5 1-11 0-16-3-3 4-5 9-6 17z" fill="#7a5a48"/><path d="M24 12c4-3 10-3 14 0" stroke="#c9b8a8" stroke-width="2" fill="none"/>','#4a6a5a','<path d="M22 47q10 10 20 0" fill="#ff7fae" opacity=".8"/>');
PORTRAITS.SOFIA=w10Face('#c68b60','<path d="M19 33c-2-16 4-23 13-23s15 7 13 23c-1-7-2-10-4-12-6 0-12-1-15-4-3 4-6 8-7 16z" fill="#141018"/>','#23485e','<path d="M43 16l6-9" stroke="#8fd3ff" stroke-width="2.5"/><path d="M26 47l6 6 6-6" fill="none" stroke="#e8e8ee" stroke-width="1.6"/>');
PORTRAITS.THEO=w10Face('#dcb595','<path d="M20 27c0-11 5-16 12-16s13 5 12 16c-2-5-4-7-6-7-4 1-9 0-12-2-3 2-5 5-6 9z" fill="#5a4030"/><path d="M22 34c1 7 5 10 10 10s9-3 10-10c-2 3-5 4-10 4s-8-1-10-4z" fill="#5a4030" opacity=".55"/>','#38445a','<path d="M24 25.6l5 .9M40 25.6l-5 .9" stroke="#5a4030" stroke-width="1.3"/><rect x="37" y="51" width="9" height="6" rx="1" fill="#e8e8ee"/><path d="M39 53h5" stroke="#ff4d5e"/>');
PORTRAITS.FORET=`<rect x="14" y="20" width="36" height="24" rx="6" fill="#4a4334" stroke="#c8b48a" stroke-width="2"/><g class="eyes"><circle cx="32" cy="31" r="7" fill="#1c170c"/><circle cx="32" cy="31" r="4" fill="#ffd84d"/><circle cx="33.4" cy="29.6" r="1.2" fill="#fff"/></g><path d="M26 46h12l-6 14z" fill="#c8b48a"/><path d="M28 50h8M30 54h4" stroke="#4a4334" stroke-width="1.5"/><path d="M6 14h16M42 14h16M14 14v8M50 14v8" stroke="#c8b48a" stroke-width="2"/><rect class="mouth" x="26" y="40" width="12" height="2" fill="#ffd84d"/>`;
Object.assign(AFF_SC,{
 ORTIZ:[['ORTIZ',"Vingt-deux ans à dire « ne quittez pas » à des gens qui auraient dû partir."],['ORTIZ',"Avec toi, ma petite, j'ai enfin transféré un appel au bon endroit."]],
 INES:[['INES',"À l'école, on m'a demandé ce que je voulais faire plus tard. J'ai répondu : « ce que je fais déjà »."],['INES',"La prof a cru que j'étais insolente. C'est juste que je suis contente."]],
 MOM:[['MOM',"Quand tu avais six ans, tu as démonté la radio pour voir où étaient les gens."],['MOM',"Je n'ai jamais osé te dire qu'il n'y avait personne dedans. Finalement, j'ai bien fait."]],
 SOFIA:[['SOFIA',"Une journaliste ne doit pas s'attacher à son sujet. C'est la première règle."],['SOFIA',"Je t'annonce donc officiellement que j'ai raté mon métier. Passe-moi le café."]],
 THEO:[['THEO',"J'ai compté les nuits, en bas, à côté de lui. Mille neuf cent douze."],['THEO',"Hier, j'ai dormi. Une nuit entière. Je crois que c'est ça, être pardonné."]],
 FORET:[['FORET',"BIP. (Il pose devant toi un petit caillou parfaitement rond.)"],['INES',"Il dit que c'est le premier qu'il a trouvé en creusant vers la lumière. Il le gardait pour quelqu'un."]],
});
/* ---- objets : souvenirs offerts par les personnages, à équiper ---- */
const OBJ11=[
 ['tasse','☕','Tasse ébréchée','MOM',"« Bois quelque chose de chaud. — Maman »",{off:1.25},'Gains hors ligne +25%'],
 ['bouchons','🎧','Bouchons d\'oreilles','ORTIZ',"Offerts avec une plainte officielle, pliée en quatre.",{cool:1.12},'Refroidissement +12%'],
 ['stylo','🖋','Stylo de la 47e','LINA',"Il a signé 46 faillites. Il méritait une victoire.",{ct:1.25},'Contrats +25%'],
 ['jeton','🪙','Jeton de flipper','BRUNO',"« Partie gratuite ». Le père de Bruno le gardait en poche.",{click:1.25},'Clics +25%'],
 ['disque','📞','Cadran du standard','ORTIZ',"Il fait encore « tac-tac-tac » quand on appelle le 40e étage.",{req:1.12},'Demande +12%'],
 ['radio','📻','Radio réglée sur 7','ECHO',"Elle ne capte qu'une fréquence. C'est la bonne.",{inc:1.12},'Revenus +12%'],
 ['dessin','🖍','Dessin de Léa, 9 ans','NEURON',"NEURON avec des bras. Il l'a mis en fond d'écran.",{xp:1.25},'XP +25%'],
 ['cle','🔑','Clé USB fendue','MAYA',"Elle a servi deux fois. Les deux fois, quelqu'un en est sorti.",{inc:1.2},'Revenus +20%'],
 ['photo','🖼','Photo de groupe','MOM',"Tout le monde est flou, sauf le chat.",{inc:1.25,click:1.25},'Revenus et clics +25%'],
 ['tarte','🥧','Moule à tarte','ORTIZ',"Il revient toujours vide. C'est le principe.",{w_c:1.4},'Centrale x1.4'],
 ['fer','🔥','Premier fer à souder','INES',"Rose, 25 watts, un autocollant de licorne. Redoutable.",{cap:1.12},'Vitesse des cœurs +12%'],
 ['vis','🔩','La vis de FORET-1','FORET',"Celle qui grinçait depuis six ans.",{dr:2},'Les drones cliquent x2'],
 ['casque','⛑','Casque de la galerie 9','NADIA',"À l'intérieur, un prénom écrit au feutre : « Samuel ».",{w_m:1.5},'Carrière x1.5'],
 ['carnet','📓','Carnet de Sofia','SOFIA',"412 pages. La première dit : « Et si c'était vrai ? »",{req:1.15},'Demande +15%'],
 ['cable','🧵','Bracelet en fibre','ZED',"Tressé avec un morceau du câble de l'Atlantique.",{w_n:1.5},'Réseau x1.5'],
 ['patch','🛰','Écusson Aurore','ILSE',"L'écusson de mission d'une sonde que tout le monde avait oubliée.",{w_s:1.5},'Spatioport x1.5'],
 ['badge','🪪','Badge « M. »','THEO',"Désactivé depuis six ans. Théo ne l'a jamais jeté.",{resc:1,inc:1.05},'Sauvetage d\'ÉCHO : +10 s · revenus +5%'],
 ['gratin','🍲','Gratin du dimanche','MOM',"Il y en a pour six. Vous êtes quatre. C'est voulu.",{off:1.5},'Gains hors ligne +50%'],
 ['rapport','📄','Le rapport 88','BRUNO',"Celui que Bruno avait refusé de signer. Lu jusqu'au bout.",{cool:1.2,psu:1.1},'Refroidissement +20%, alimentation +10%'],
];
const slots11=()=>1+['m2','m4','m6','ines'].filter(q=>S.qDone[q]).length;
function ob11(k){if(!S.v11)return 1;let m=1;for(const id of S.v11.eq){const o=OBJ11.find(x=>x[0]===id);if(o&&o[5][k])m*=o[5][k]}return m}
function give11(id){if(S.v11.obj[id])return;S.v11.obj[id]=1;const o=OBJ11.find(x=>x[0]===id);if(S.v11.eq.length<slots11())S.v11.eq.push(id);
  note(o[1],`Objet reçu : ${o[2]} (${o[6]})`);calc()}
function eq11(id){if(!S.v11.obj[id])return;const e=S.v11.eq,i=e.indexOf(id);if(i>=0)e.splice(i,1);else{if(e.length>=slots11())e.shift();e.push(id)}sfx('tick');calc()}
/* ---- le ton de Maya : trois façons d'être, aucune mauvaise ---- */
const TONE={d:['❤ DOUCE','#ff7fae','Demande +8%','req',1.08],f:['⚡ FRANCHE','#39d6ff','Clics +15%','click',1.15],m:['🎭 MALICIEUSE','#ffd84d','Contrats +15%','ct',1.15]};
function top11(){const t=S.v11.tone,k=['d','f','m'].sort((a,b)=>t[b]-t[a])[0];return t[k]>=4?k:''}
function v11Mul(k){if(!S.v11)return 1;const t=top11();return ob11(k)*(t&&TONE[t][3]===k?TONE[t][4]:1)*(k==='inc'&&w10Pj('atelier')?1.2:1)}
/* ---- répliques à choisir au milieu d'une scène : {ask, o:[[texte, réponses, effet] ×3]} (ordre : douce, franche, malicieuse) ---- */
function ask11(l){
  SC.waiting=1;SC.asked=1;const w=WHO.MAYA;$('#scPor').innerHTML=portrait('MAYA');$('#scPor').style.setProperty('--c',w[1]);$('#scPor').classList.remove('glitch','talk');
  $('#scName').innerHTML=`<b style="color:${w[1]}">Maya</b> <small>que répond-elle ?</small>`;$('#scTxt').textContent=l.ask;const box=$('#scCh');box.classList.add('t3');
  box.innerHTML=l.o.map((o,i)=>{const t=TONE['dfm'[i]];return`<button class="tcard" style="--c:${t[1]}" data-a11="${i}"><b>${t[0]}</b><span>${o[0]}</span></button>`}).join('');
  box.querySelectorAll('[data-a11]').forEach(b=>b.onclick=()=>{const i=+b.dataset.a11,o=l.o[i];box.innerHTML='';box.classList.remove('t3');sfx('event');if(!SC.replay)S.v11.tone['dfm'[i]]++;
    SC.waiting=0;SC.lines=SC.lines.slice(0,SC.i).concat([['MAYA',o[0]]],o[1]||[],SC.lines.slice(SC.i+1));if(o[2])o[2]();showLine()});
}
/* ---- la secrétaire de l'histoire : verrou des chapitres ---- */
const MAIN11=c=>QUESTS.find(q=>q.main===c);
function gate11(next){const q=MAIN11(next-1);return !q||!!S.qDone[q.id]}
/* ---- lieux, technologies et chantier débloqués par les quêtes ---- */
const u11=(k,ch)=>()=>S.v11.unl[k]?ch:99;
function gated11(a,i,k,ch){Object.defineProperty(a,i,{get:u11(k,ch),configurable:true});return a}
EXP.push(gated11(['galerie9','⛑','La galerie 9, Atacama',99,2,300,{E:4e4},{Si:6e4},36,110,"La dernière galerie avant la fermeture. Des vestiaires, des noms sur les casiers, et le silence."],3,'galerie9',4),
 gated11(['salle7','🚪','Salle 7, labo Cognition-7',99,3,300,{E:2e5,Da:2e4},{Da:1.5e5,He:200},104,64,"Murs blancs, chaises renversées, une gamelle de chat. Personne n'est entré depuis la nuit du 17 avril."],3,'salle7',5),
 gated11(['aurore','✨','Épave de la sonde Aurore',99,4,480,{He:600},{He:4e3,Da:1e6},230,48,"La première sonde d'Ilse Brandt. Déclarée perdue il y a vingt ans. Elle émet encore."],3,'aurore',6));
TW.push(['noeud','n','Nœuds du Collectif','Données x2',{Da:3e4,E:1e5},()=>!!S.qDone.zed11,'quête « Est-ce que tu es libre ? »'],
 ['esc','m','Escadrille de FORET-1','Silicium x2',{Si:3e4,Da:1e4},()=>!!S.qDone.foret,'quête « Apprendre à dire bonjour »']);
PJ.push(gated11(['atelier','🛠','L\'atelier du quartier',99,{E:4e6,Si:1.5e6},'Revenus de la puce +20%',"Douze établis, trente gamins, et une règle peinte au mur : « Une machine, ça s'écoute. »"],3,'atelier',4));
