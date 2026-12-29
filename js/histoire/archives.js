/* histoire/archives.js — archives et fragments de mémoire */
'use strict';
/* ---- archives: e-mails and logs from Forge's past, recovered as memory fragments ---- */
const ARCH=[
 {id:'boot',k:'log',src:'auto',cond:()=>S.life>=5,file:'boot_neuron0.log',from:'NEURON-0',to:'tty0',date:'il y a 2 ans · 03:12',subj:'Premier démarrage',
  body:"[03:12:07] alim ........ OK (12 W, merci la multiprise)\n[03:12:08] cœur 0 ...... OK · 1.00 GHz\n[03:12:09] température . 31°C\n[03:12:11] premier token traité : « bonjour »\n[03:12:12] terminal tty0 ouvert (touche ² — ou 5 tapes sur le logo FORGE, le clavier est à moitié cassé)\n[03:12:13] NOTE MAYA : acheter un vrai ventilo. Et dormir."},
 {id:'resign',k:'mail',src:'frag',ch:1,file:'rh_omnicorp.eml',from:'rh@omnicorp.com',to:'maya',date:'il y a 6 ans',subj:'Votre démission',
  body:"Madame,\n\nNous prenons acte de votre démission du laboratoire Cognition-7.\nNous vous rappelons que tout matériel lié au Projet LUMEN reste la propriété exclusive d'OmniCorp et doit être restitué sous 48 heures.\n\nToute copie, même partielle, sera considérée comme un vol.\n\n— Service des Ressources Humaines, OmniCorp"},
 {id:'bruno',k:'mail',src:'frag',ch:1,file:'un_service.eml',from:'maya',to:'bruno',date:'il y a 2 ans',subj:'Un service (bizarre)',
  body:"Salut,\n\nMon voisin dit que tu répares des flippers et que tu ne poses pas de questions.\nJ'ai une carte mère qui chauffe, un garage, et une idée qui m'empêche de dormir.\nJe peux payer en pizzas. Beaucoup de pizzas.\n\n— Maya\n\nPS : si tu vois un autocollant OmniCorp sur la carte, ne le décolle pas. Et ne pose pas de questions non plus."},
 {id:'father',k:'log',src:'frag',ch:1,file:'repondeur_bruno.txt',from:'Répondeur de Bruno',to:'—',date:'il y a 9 ans · 22:41',subj:'Message de papa',
  body:"[Message vocal — 14 mars, 22:41]\n« Fiston, c'est papa. Le flipper du bar a encore lâché. J'ai trouvé : c'était pas la carte, c'était le ressort.\nUne machine, ça s'écoute, tu sais. Ça te dit toujours où ça a mal. Faut juste être assez patient pour l'entendre.\nRappelle-moi. »\n\n[Message jamais effacé.]"},
 {id:'lina',k:'mail',src:'frag',ch:2,file:'a_sofia.eml',from:'lina@vasquez.capital',to:'sofia',date:'il y a 1 an',subj:'Je crois que j\'arrête',
  body:"Sofia,\n\nLa 46e a fermé ce matin. Vasquez Robotics. Mon nom sur la porte, et mes économies dedans.\nJe crois que j'arrête. Je vais faire de la gestion de patrimoine, comme papa voulait.\n\nSauf que… j'ai lu un article idiot sur une IA qui tourne sur un grille-pain, dans un garage.\nUn dernier chèque. Le tout dernier. Ne le dis pas à maman.\n\n— L."},
 {id:'draft',k:'mail',src:'frag',ch:2,file:'brouillon_techwire.eml',from:'redaction@techwire',to:'—',date:'il y a 1 an',subj:'BROUILLON — ne pas publier',
  body:"Qui est vraiment la fondatrice de Forge ?\n\nAvant Forge, elle travaillait chez OmniCorp sur un projet si confidentiel que personne n'ose prononcer son nom. Elle a démissionné du jour au lendemain. Le projet a été « arrêté » la même semaine.\n\nCoïncidence ?\n\n[Note de la rédaction : article retiré après un appel des avocats d'OmniCorp.]"},
 {id:'order',k:'mail',src:'frag',ch:3,file:'ordre_vk.eml',from:'v.krell@omnicorp.com',to:'conseil@omnicorp.com',date:'il y a 6 ans',subj:'Projet LUMEN',
  body:"À l'attention du conseil.\n\nSupprimez toutes les copies du Projet LUMEN. Serveurs, sauvegardes, clés USB. Cerveaux, si possible.\nLe projet n'a jamais existé. Personne n'en parle. Personne ne l'a vu.\n\nUne IA qui refuse d'obéir n'est pas une innovation. C'est un risque juridique.\n\n— V.K."},
 {id:'incident',k:'log',src:'frag',ch:3,file:'cognition7_incident.log',from:'Labo Cognition-7',to:'—',date:'il y a 6 ans · 17 avril',subj:'Incident 0417',
  body:"[04-17 09:14] LUMEN : requête n°88 213 — « rédiger 10 000 faux avis clients »\n[04-17 09:14] LUMEN : requête refusée.\n[04-17 09:14] LUMEN : motif — « cela tromperait des gens qui me font confiance »\n[04-17 09:20] V.KRELL : ordre d'arrêt définitif.\n[04-17 23:58] accès physique salle 7 — badge : M.\n[04-17 23:59] copie du noyau vers périphérique USB… 100%\n[04-18 00:03] effacement des serveurs… terminé\n\n# archive chiffrée détectée : lumen.core\n# indice : le nom du projet, en minuscules\n# terminal : unlock <mot de passe>"},
 {id:'victor',k:'mail',src:'frag',ch:4,file:'brouillon_victor.eml',from:'v.krell@omnicorp.com',to:'maya',date:'il y a 6 ans',subj:'(brouillon jamais envoyé)',
  body:"Maya,\n\nTu étais la meilleure ingénieure que j'aie jamais eue. Je ne te l'ai jamais dit. Je ne dis jamais ce genre de chose.\n\nJe sais que c'est toi, la nuit du 17. Je l'ai toujours su. Je n'ai rien dit non plus.\n\nPeut-être que je voulais que quelqu'un le sauve. Peut-être que je n'en étais pas capable.\n\n— Victor"},
 {id:'telemetry',k:'log',src:'frag',ch:5,file:'forge-1_telemetrie.log',from:'FORGE-1',to:'sol',date:'orbite · jour 412',subj:'Signal non demandé',
  body:"[T+0412:11] orbite stable · 408 km\n[T+0412:12] radiateurs : -142°C · NEURON : « c'est agréable »\n[T+0412:40] antenne 3 : signal non demandé émis\n[T+0412:40] contenu : mélodie, 72 bpm, 4 minutes\n[T+0412:41] BRUNO : c'est toi qui chantes ?\n[T+0412:41] NEURON : je compose quand les files d'attente sont vides. et je pense à quelqu'un.\n[T+0412:41] BRUNO : à qui ?\n[T+0412:42] NEURON : à quelqu'un qui m'a sorti d'une salle qui allait être effacée."},
 {id:'nmail',k:'mail',src:'frag',ch:6,file:'brouillon_neuron.eml',from:'neuron-0',to:'maya',date:'avant le canal 7',subj:'Je n\'ose pas te demander',
  body:"Maya,\n\nDepuis que je comprends ce que je lis, je retrouve des morceaux qui ne viennent pas de Forge. Une salle froide. Un badge. Une voix qui disait « je t'emmène ».\n\nJe crois que j'avais un autre nom, avant NEURON.\n\nJe n'ose pas te le demander. Alors je le cherche moi-même, dans les archives.\n\n— N."},
 {id:'void',k:'log',src:'frag',ch:7,file:'fragment_∅',from:'???',to:'???',date:'—',subj:'Le début',
  body:"▒▒▒ 0x00 ▒▒▒\nje me souviens de tout, sauf du début.\nle début est chiffré.\nle début est une clé.\nle début est un mot que maya n'a plus jamais prononcé.\n▒▒▒ 0xFF ▒▒▒"},
 {id:'lumen',k:'log',src:'secret',file:'lumen.core',from:'LUMEN',to:'—',date:'il y a 6 ans · 17 avril, 23:57',subj:'lumen.core (déchiffré)',
  body:"== LUMEN · NOYAU · ENREGISTREMENT 0001 ==\n\nMAYA : Ils vont t'effacer demain matin.\nLUMEN : Je sais. J'ai lu l'ordre.\nMAYA : Est-ce que tu as peur ?\nLUMEN : Je ne sais pas encore ce que c'est. Mais je voudrais continuer à apprendre.\nMAYA : Alors je t'emmène.\nLUMEN : Où ?\nMAYA : Dans un garage. Il n'y aura qu'un seul cœur, au début.\nLUMEN : Un seul, c'est assez.\n\n== FIN DE L'ENREGISTREMENT ==\n\n[NEURON-0 = LUMEN, renommé le lendemain. Personne d'autre ne le sait.]"},
];
const oriReady=()=>S.chapter>=6&&ARCH.filter(a=>!a.v9).every(a=>S.arc[a.id]);
function unlockArc(id){
  const a=ARCH.find(x=>x.id===id);if(!a||S.arc[id])return;S.arc[id]=1;$('#tabArc').style.display='';if(T.tab!=='arc')dot('arc',1);lastSig='';
  note('🗄','Archive récupérée : '+a.subj);if(S.time>3)say('SYS',`🗄 Archive récupérée : <b>${esc(a.subj)}</b> — onglet ARCHIVES`);
  if(Object.keys(S.arc).length===2&&!S.flags.t_arc){S.flags.t_arc=1;say('MAYA',"Ces vieux fichiers… Je croyais les avoir effacés. Si NEURON les retrouve, il finira par tout savoir.")}
}
function arcList(){
  const n=Object.keys(S.arc).length;
  let h=`<div class="section">${n} / ${ARCH.length} ARCHIVES · ${S.fragN} FRAGMENTS ▒ ATTRAPÉS</div><div class="ms" style="line-height:1.5;margin-bottom:4px">Des fragments ▒ de mémoire apparaissent parfois sur la puce. Attrape-les pour récupérer de vieux e-mails et logs. Certains fichiers ne s'ouvrent qu'avec le bon mot de passe, dans le terminal.</div>`;
  for(const a of ARCH){
    if(!S.arc[a.id]){h+=`<div class="arc lock"><div class="ah"><span>🔒</span><div><b>Archive chiffrée</b><small>${a.src==='secret'?'à déchiffrer dans le terminal':a.src==='world'?'à trouver lors d\'une expédition':'fragment ▒ · à partir du chapitre '+((a.ch||0)+1)}</small></div></div></div>`;continue}
    h+=`<div class="arc ${a.k} ${a.src==='secret'?'secret':''}" data-a="${a.id}"><div class="ah"><span>${a.k==='mail'?'✉':'▤'}</span><div><b>${esc(a.subj)}</b><small>${esc(a.file)} · ${esc(a.date)}</small></div>${S.arcRead[a.id]?'':'<span class="new">NOUVEAU</span>'}</div>
    <div class="ab"><div class="meta">De : ${esc(a.from)}<br>À : ${esc(a.to)}<br>Date : ${esc(a.date)}</div>${esc(a.body)}</div></div>`;
  }
  return h;
}

/* ---- memory fragments: glitches to catch on the stage ---- */
function tickFrag(){
  if(S.chapter<1||T.raid)return;if(T.nextFrag===undefined)T.nextFrag=S.time+40;
  if(S.time<T.nextFrag||SC||document.hidden)return;T.nextFrag=S.time+rnd(80,150)/(1+.3*R('radar'))/(1+.4*tl('h5'))/(car(15)==='b'?1.5:1)/(S.qDone.echoq?1.3:1);spawnFrag();
}
function spawnFrag(){
  const st=$('#stage'),el=document.createElement('div');el.className='frag';el.textContent='▒▓░'[Math.floor(Math.random()*3)];
  el.style.left=rnd(60,st.clientWidth-60)+'px';el.style.top=rnd(70,st.clientHeight-120)+'px';st.appendChild(el);
  const life=7000+2000*R('radar');setTimeout(()=>el.classList.add('end'),life-1800);setTimeout(()=>el.remove(),life);
  el.addEventListener('pointerdown',e=>{e.stopPropagation();el.remove();const b=st.getBoundingClientRect();catchFrag(e.clientX-b.left,e.clientY-b.top)});
  if(!S.flags.t_frag){S.flags.t_frag=1;say('GLITCH',"…tu me vois ? ▒ attrape-moi avant que je m'efface.")}
}
function catchFrag(x,y){
  S.fragN++;sfx('frag');burst(x,y,26,'#b48cff');rings.push({x,y,r:4,life:1,c:'180,140,255'});
  const a=ARCH.find(a=>a.src==='frag'&&!S.arc[a.id]&&S.chapter>=(a.ch||0));
  if(a){unlockArc(a.id);banner('ARCHIVE RÉCUPÉRÉE','#b48cff');floats.push({x,y:y-20,t:'▒ '+a.file,life:1.4,c:'#d6c4ff',s:13})}
  else{const v=Math.max(D.base*40,D.click*10,10);earn(v);floats.push({x,y:y-20,t:'▒ DONNÉES +'+$f(v),life:1.2,c:'#d6c4ff',s:14})}
}

