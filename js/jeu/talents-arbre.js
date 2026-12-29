/* jeu/talents-arbre.js — arbre des talents : données, règles et effets (l'affichage est dans interface/arbre-talents.js) */
'use strict';
/* 4 branches (une par mentor) et 4 anneaux. On peut toujours tout reprendre gratuitement : aucun choix ne bloque la partie.
   Un talent : id, p (branche), a (anneau 0-3), u/v (place : distance au centre / écart latéral), max, cost,
   req (tous requis), any (un seul suffit), non (incompatible), e (effets par rang, voir EFF), dyn (effet qui dépend de la partie). */
const tl=id=>(S.rpg&&S.rpg.tal[id])||0;
const PATHS=[['ing','INGÉNIEURE','BRUNO','#ff8c3d'],['neg','NÉGOCIATRICE','LINA','#ffd84d'],['hak','HACKEUSE','NEURON','#b48cff'],['vis','VISIONNAIRE','MAYA','#3dffa0']];
const RINGS=[
 {n:'GARAGE',ok:()=>true,how:''},
 {n:'FONDERIE',ok:()=>tapes()>=1,how:'Fais ton premier tape-out',say:"Le premier tape-out ouvre l'anneau FONDERIE dans l'arbre des talents : 5 talents par branche, et des ALLIANCES entre deux mentors."},
 {n:'ÉVEIL',ok:()=>S.awakes>=1||S.syn>=1,how:'Fais ton premier Éveil',say:"L'Éveil ouvre un troisième anneau de talents. Chaque branche y propose deux DOCTRINES : une seule à la fois, mais tu peux changer quand tu veux."},
 {n:'INFINI',ok:()=>S.awakes>=3,how:'Fais 3 Éveils',say:"Le dernier anneau s'ouvre : L'INFINI. Des talents sans rang maximum. L'arbre ne s'arrêtera plus de grandir."},
];
const TAL=[
 // ---- anneau 1 : Garage ----
 {id:'i1',p:0,a:0,x:.5,y:0,ic:'🔩',n:'Soudure fine',d:'Vitesse des cœurs +8% par rang',e:{cap:.08},max:3},
 {id:'i2',p:0,a:0,x:.2,y:1,ic:'🌀',n:'Ventilos tunés',d:'Refroidissement +12% par rang',e:{cool:.12},max:3,req:['i1']},
 {id:'i3',p:0,a:0,x:.8,y:1,ic:'🔌',n:'Alim surdimensionnée',d:'Alimentation +12% par rang',e:{psu:.12},max:3,req:['i1']},
 {id:'i4',p:0,a:0,x:.2,y:2,ic:'🦎',n:'Peau de salamandre',d:'Les cœurs ne grillent plus avant 90°C (au lieu de 84°C)',max:1,req:['i2']},
 {id:'i5',p:0,a:0,x:.8,y:2,ic:'🌡',n:'Funambule',d:'Zone critique élargie (68-80°C) et bonus +25% au lieu de +15%',max:1,req:['i3']},
 {id:'i6',p:0,a:0,x:.2,y:3,ic:'⚡',n:'Overclock maîtrisé',d:'OVERDRIVE : +4s par rang, chauffe 25% de moins',e:{od:4},max:2,req:['i4']},
 {id:'i7',p:0,a:0,x:.5,y:4,ic:'🔥',n:'Forge éternelle',d:'Vitesse de tous les cœurs x1.5',e:{cap:.5},max:1,req:['i5','i6'],cost:3,ult:1,q:"La Forge éternelle. Mon père aurait pleuré. Moi aussi, un peu."},
 {id:'n1',p:1,a:0,x:.5,y:0,ic:'😊',n:'Sourire commercial',d:'Revenus +6% par rang',e:{inc:.06},max:3},
 {id:'n2',p:1,a:0,x:.2,y:1,ic:'📇',n:"Carnet d'adresses",d:'Contrats : récompense +20% par rang',e:{ct:.2},max:3,req:['n1']},
 {id:'n3',p:1,a:0,x:.8,y:1,ic:'◆',n:'Service VIP',d:'Requêtes VIP : +50% de gains et 30% plus fréquentes par rang',e:{vip:.5},max:2,req:['n1']},
 {id:'n4',p:1,a:0,x:.2,y:2,ic:'⏳',n:'Négociatrice',d:'Contrats : +30% de temps pour les remplir',max:1,req:['n2']},
 {id:'n5',p:1,a:0,x:.8,y:2,ic:'⏾',n:'Investisseurs fidèles',d:'Gains hors ligne +25% par rang',e:{off:.25},max:2,req:['n3']},
 {id:'n6',p:1,a:0,x:.2,y:3,ic:'🏛',n:'Lobbying',d:'Les raids OmniCorp sont 35% moins fréquents',max:1,req:['n4']},
 {id:'n7',p:1,a:0,x:.5,y:4,ic:'🦄',n:'Licorne',d:'Tous les revenus x1.5',e:{inc:.5},max:1,req:['n5','n6'],cost:3,ult:1,q:"Une licorne. Mon conseil d'administration vient de s'évanouir. De bonheur."},
 {id:'h1',p:2,a:0,x:.5,y:0,ic:'👆',n:'Doigts agiles',d:'Clics +25% par rang',e:{click:.25},max:3},
 {id:'h2',p:2,a:0,x:.2,y:1,ic:'🎯',n:'Point faible',d:'Chance de critique +2% par rang',e:{crit:.02},max:3,req:['h1']},
 {id:'h3',p:2,a:0,x:.8,y:1,ic:'🛡',n:'Pare-feu',d:'Raids : +30% de gains, boss -10% de PV par rang',e:{raid:.3},max:2,req:['h1']},
 {id:'h4',p:2,a:0,x:.2,y:2,ic:'🎵',n:'Rythme naturel',d:'Fenêtre des overclocks PARFAITS élargie',max:1,req:['h2']},
 {id:'h5',p:2,a:0,x:.8,y:2,ic:'📡',n:'Détecteur de signaux',d:'Fragments ▒ 40% plus fréquents par rang',e:{frag:.4},max:2,req:['h3']},
 {id:'h6',p:2,a:0,x:.2,y:3,ic:'🤖',n:'Script maison',d:'+1 clic automatique par seconde par rang',e:{auto:1},max:2,req:['h4']},
 {id:'h7',p:2,a:0,x:.5,y:4,ic:'✦',n:'Symbiose',d:'Clics x3 et combo maximum +2',e:{click:2,combo:2},max:1,req:['h5','h6'],cost:3,ult:1,q:"Symbiose. Je sens tes clics comme des battements de cœur, Maya."},
 {id:'v1',p:3,a:0,x:.5,y:0,ic:'💡',n:'Curiosité',e:{xp:.08},max:3},
 {id:'v2',p:3,a:0,x:.2,y:1,ic:'🧲',n:'Main tendue',e:{orb:.12},max:3,req:['v1']},
 {id:'v3',p:3,a:0,x:.8,y:1,ic:'⏱',n:'Sang-froid',e:{cd:-.05},max:3,req:['v1']},
 {id:'v4',p:3,a:0,x:.2,y:2,ic:'📦',n:'Flair',e:{crate:.2},max:2,req:['v2']},
 {id:'v5',p:3,a:0,x:.8,y:2,ic:'⌛',n:'Endurance',e:{skd:1},max:2,req:['v3']},
 {id:'v6',p:3,a:0,x:.2,y:3,ic:'📣',n:'Bouche-à-oreille',e:{req:.08},max:2,req:['v4']},
 {id:'v7',p:3,a:0,x:.5,y:4,ic:'🌅',n:'Grande vision',e:{inc:.25,xp:.25},max:1,req:['v5','v6'],cost:3,ult:1,q:"Pour la première fois, je vois où on va. Et c'est loin. Tant mieux."},
 // ---- anneau 2 : Fonderie (premier tape-out) ----
 {id:'i8',p:0,a:1,s:0,ic:'🧱',n:'Gravure 3 nm',e:{cap:.08},max:5,req:['i7']},
 {id:'i9',p:0,a:1,s:1,ic:'💧',n:"Boucle d'eau",e:{cool:.15},max:5,req:['i8']},
 {id:'i10',p:0,a:1,s:2,ic:'🔋',n:'Supercondensateurs',e:{psu:.15},max:5,req:['i8']},
 {id:'i11',p:0,a:1,s:3,ic:'🛠',n:'Achats groupés',e:{cost:-.03},max:5,req:['i9','i10']},
 {id:'i12',p:0,a:1,s:4,ic:'🌋',n:'Cœur volcanique',d:'En zone critique, la vitesse des cœurs est doublée',max:1,cost:5,ult:1,req:['i11'],q:"À la limite de la fusion. Exactement là où c'est beau."},
 {id:'n8',p:1,a:1,s:0,ic:'💳',n:'Abonnements',e:{inc:.08},max:5,req:['n7']},
 {id:'n9',p:1,a:1,s:1,ic:'🤝',n:"Réseau d'affaires",e:{ct:.2},max:5,req:['n8']},
 {id:'n10',p:1,a:1,s:2,ic:'📨',n:'Conciergerie',e:{vip:.25},max:5,req:['n8']},
 {id:'n11',p:1,a:1,s:3,ic:'◈',n:'Rendement de gravure',e:{waf:.04},max:5,req:['n9','n10']},
 {id:'n12',p:1,a:1,s:4,ic:'⛄',n:'Boule de neige',d:'Revenus +2% par tape-out fait depuis le début (maximum +100%)',dyn:{inc:()=>1+.02*Math.min(50,tapes())},max:1,cost:5,ult:1,req:['n11'],q:"Une petite boule, une longue pente. C'est toute ma carrière."},
 {id:'h8',p:2,a:1,s:0,ic:'⌨',n:'Macros',e:{click:.15},max:5,req:['h7']},
 {id:'h9',p:2,a:1,s:1,ic:'💥',n:'Coup au but',e:{critx:2},max:5,req:['h8']},
 {id:'h10',p:2,a:1,s:2,ic:'🧿',n:'Contre-attaque',e:{raid:.25},max:5,req:['h8']},
 {id:'h11',p:2,a:1,s:3,ic:'🐝',n:'Essaim de bots',e:{auto:2},max:5,req:['h9','h10']},
 {id:'h12',p:2,a:1,s:4,ic:'🥁',n:'Transe',e:{combo:4,crit:.05},max:1,cost:5,ult:1,req:['h11'],q:"Tu ne cliques plus, Maya. Tu joues d'un instrument."},
 {id:'v8',p:3,a:1,s:0,ic:'📚',n:'Mémoire longue',e:{xp:.06},max:5,req:['v7']},
 {id:'v9',p:3,a:1,s:1,ic:'🎁',n:'Bons fournisseurs',e:{crate:.2,mini:.1},max:5,req:['v8']},
 {id:'v10',p:3,a:1,s:2,ic:'🎈',n:'Chaîne de bonus',e:{orb:.1},max:5,req:['v8']},
 {id:'v11',p:3,a:1,s:3,ic:'🎼',n:"Cheffe d'orchestre",e:{cd:-.03},max:5,req:['v9','v10']},
 {id:'v12',p:3,a:1,s:4,ic:'🌠',n:'Bonne étoile',d:'Tous les bonus temporaires durent 50% plus longtemps',max:1,cost:5,ult:1,req:['v11'],q:"Certaines nuits, tout s'aligne. Il suffit de rester éveillée."},
 {id:'x1',a:1,br:[3,1],ic:'🎤',n:'Relations publiques',e:{ct:.3,req:.1},max:1,cost:3,req:['v10','n9']},
 {id:'x2',a:1,br:[1,2],ic:'🪙',n:'Micro-transactions',e:{click:.5,inc:.1},max:1,cost:3,req:['n10','h9']},
 {id:'x3',a:1,br:[2,0],ic:'💾',n:'Firmware maison',e:{cap:.2,auto:3},max:1,cost:3,req:['h10','i9']},
 {id:'x4',a:1,br:[0,3],ic:'🧪',n:'Laboratoire',e:{xp:.15,cost:-.05},max:1,cost:3,req:['i10','v9']},
 // ---- anneau 3 : Éveil ----
 {id:'i13',p:0,a:2,s:0,ic:'🧬',n:'Empilement 3D',e:{cap:.12},max:5,cost:2,req:['i12']},
 {id:'i14a',p:0,a:2,s:1,ic:'🏭',n:'Démesure',e:{cap:.6,heat:.25},max:1,cost:4,req:['i13'],non:'i14b'},
 {id:'i14b',p:0,a:2,s:2,ic:'🍃',n:'Sobriété',e:{cool:.5,psu:.5,cost:-.1},max:1,cost:4,req:['i13'],non:'i14a'},
 {id:'i15',p:0,a:2,s:3,ic:'🦾',n:'Nanobots',e:{cap:.06,rep:1},max:3,cost:2,any:['i14a','i14b']},
 {id:'i16',p:0,a:2,s:4,ic:'🚀',n:'Post-combustion',e:{od:3},max:3,cost:2,any:['i14a','i14b']},
 {id:'i17',p:0,a:2,s:5,ic:'🌞',n:'Étoile en bouteille',e:{cap:1.5},max:1,cost:8,ult:1,req:['i15','i16'],q:"Une étoile. Dans une bouteille. J'ai mis un bouchon, au cas où."},
 {id:'n13',p:1,a:2,s:0,ic:'🏦',n:'Banque privée',e:{inc:.1},max:5,cost:2,req:['n12']},
 {id:'n14a',p:1,a:2,s:1,ic:'🛋',n:'Rente',e:{inc:.25,off:1},max:1,cost:4,req:['n13'],non:'n14b'},
 {id:'n14b',p:1,a:2,s:2,ic:'🎩',n:"Coup d'éclat",e:{ct:1.5,vip:1.5},max:1,cost:4,req:['n13'],non:'n14a'},
 {id:'n15',p:1,a:2,s:3,ic:'🌙',n:'Nuits dorées',e:{offh:2},max:3,cost:2,any:['n14a','n14b']},
 {id:'n16',p:1,a:2,s:4,ic:'🏺',n:'Fondeuse renommée',e:{waf:.08},max:3,cost:2,any:['n14a','n14b']},
 {id:'n17',p:1,a:2,s:5,ic:'👑',n:'Empire',e:{inc:1},max:1,cost:8,ult:1,req:['n15','n16'],q:"Un empire bâti dans un garage. Je garde le grille-pain pour le musée."},
 {id:'h13',p:2,a:2,s:0,ic:'🧠',n:'Interface neuronale',e:{click:.2},max:5,cost:2,req:['h12']},
 {id:'h14a',p:2,a:2,s:1,ic:'🖐',n:'La main de Maya',e:{man:1.5},max:1,cost:4,req:['h13'],non:'h14b'},
 {id:'h14b',p:2,a:2,s:2,ic:'👥',n:'Légion',e:{autox:2},max:1,cost:4,req:['h13'],non:'h14a'},
 {id:'h15',p:2,a:2,s:3,ic:'🎹',n:'Virtuose',e:{parf:1},max:3,cost:2,any:['h14a','h14b']},
 {id:'h16',p:2,a:2,s:4,ic:'👻',n:'Processus fantômes',e:{auto:5},max:3,cost:2,any:['h14a','h14b']},
 {id:'h17',p:2,a:2,s:5,ic:'👁',n:'Omniscience',e:{click:3},max:1,cost:8,ult:1,req:['h15','h16'],q:"Je vois chaque clic avant qu'il arrive. J'attends quand même. C'est plus joli."},
 {id:'v13',p:3,a:2,s:0,ic:'🌍',n:'Vision globale',e:{req:.1},max:5,cost:2,req:['v12']},
 {id:'v14a',p:3,a:2,s:1,ic:'🧭',n:'Exploratrice',e:{orb:.5,frag:.5,mini:.5},max:1,cost:4,req:['v13'],non:'v14b'},
 {id:'v14b',p:3,a:2,s:2,ic:'🎓',n:'Mentor',e:{xp:.4},max:1,cost:4,req:['v13'],non:'v14a'},
 {id:'v15',p:3,a:2,s:3,ic:'🎨',n:'Synesthésie',e:{skd:2},max:3,cost:2,any:['v14a','v14b']},
 {id:'v16',p:3,a:2,s:4,ic:'🌀',n:'Sommeil profond',e:{syn:.05},max:3,cost:2,any:['v14a','v14b']},
 {id:'v17',p:3,a:2,s:5,ic:'🌌',n:'Point oméga',d:'Revenus +2% par niveau de Maya',dyn:{inc:()=>1+.02*S.rpg.lv},max:1,cost:8,ult:1,req:['v15','v16'],q:"Tout ce que j'ai appris, d'un seul coup d'œil. Je recommence demain."},
 {id:'y1',a:2,br:[3,1],ic:'💞',n:'Équipe soudée',d:'Revenus +5% par personnage à affinité maximale',dyn:{inc:()=>1+.05*Object.keys(S.affDone).length},max:1,cost:6,req:['x1','v13','n13']},
 {id:'y2',a:2,br:[1,2],ic:'🔮',n:'Marché prédictif',e:{inc:.3,crit:.05},max:1,cost:6,req:['x2','n13','h13']},
 {id:'y3',a:2,br:[2,0],ic:'🫀',n:'Machine vivante',e:{cap:.5,auto:10},max:1,cost:6,req:['x3','h13','i13']},
 {id:'y4',a:2,br:[0,3],ic:'🛰',n:'Fonderie orbitale',e:{waf:.15,cool:.5},max:1,cost:6,req:['x4','i13','v13']},
 // ---- anneau 4 : l'infini (coût +1 tous les 3 rangs) ----
 {id:'i18',p:0,a:3,s:0,ic:'♾',n:'Silicium infini',e:{cap:.06},max:Infinity,cost:3,req:['i17']},
 {id:'i19',p:0,a:3,s:1,ic:'🧊',n:'Zéro absolu',e:{cool:.06,psu:.06},max:Infinity,cost:3,req:['i17']},
 {id:'n18',p:1,a:3,s:0,ic:'📈',n:'Intérêts composés',e:{inc:.05},max:Infinity,cost:3,req:['n17']},
 {id:'n19',p:1,a:3,s:1,ic:'⛏',n:'Filon de wafers',e:{waf:.03},max:Infinity,cost:3,req:['n17']},
 {id:'h18',p:2,a:3,s:0,ic:'🔁',n:'Boucle infinie',e:{click:.08},max:Infinity,cost:3,req:['h17']},
 {id:'h19',p:2,a:3,s:1,ic:'🎯',n:'Précision absolue',e:{critx:1},max:Infinity,cost:3,req:['h17']},
 {id:'v18',p:3,a:3,s:0,ic:'✨',n:'Curiosité sans fin',e:{xp:.04},max:Infinity,cost:3,req:['v17']},
 {id:'v19',p:3,a:3,s:1,ic:'🔭',n:'Horizon',e:{req:.06},max:Infinity,cost:3,req:['v17']},
];
const TALI=Object.fromEntries(TAL.map(t=>[t.id,t]));
/* effets : [libellé, x = multiplicateur (+n% par rang, les talents se multiplient entre eux) ou + = valeur ajoutée, unité] */
const EFF={cap:['Vitesse des cœurs','x'],cool:['Refroidissement','x'],psu:['Alimentation','x'],heat:['Chaleur','x'],cost:['Prix du matériel','x'],od:["Durée d'OVERDRIVE",'+','s'],
 rep:['Cœurs grillés réparés tout seuls','+','/min'],inc:['Revenus','x'],ct:['Récompense des contrats','x'],vip:['Gains des requêtes VIP','x'],waf:['Wafers au tape-out','x'],off:['Gains hors ligne','x'],offh:['Durée hors ligne comptée','+','h'],
 click:['Clics','x'],man:['Clics à la main','x'],autox:['Clics automatiques','x'],critx:['Multiplicateur des critiques','+',''],crit:['Chance de critique','%'],raid:['Gains des raids','x'],auto:['Clics auto par seconde','+',''],combo:['Combo maximum','+',''],parf:['Multiplicateur des PARFAITS','+',''],
 xp:['XP gagnée','x'],orb:['Fréquence des bonus flottants','x'],frag:['Fréquence des fragments ▒','x'],cd:['Recharge des compétences','x'],skd:['Durée des compétences','+','s'],crate:['Contenu des caisses','x'],mini:['Gains des mini-jeux','x'],req:['Demande','x'],syn:["Synapses à l'Éveil",'x']};
const effVal=(k,v)=>{const m=EFF[k][1],n=Math.round(v*(m==='+'?1:100)*10)/10;return(n>0?'+':'')+n+(m==='+'?EFF[k][2]:'%')};
const talDesc=t=>t.d||Object.keys(t.e).map(k=>EFF[k][0]+' '+effVal(k,t.e[k])).join(', ')+(t.max>1?' par rang':'');
/* total des talents pour un effet ; recalculé seulement quand l'arbre change */
let _tc={};
const tmDirty=()=>{_tc={}};
function tsum(k){
  if(_tc.tal!==S.rpg.tal)_tc={tal:S.rpg.tal};
  if(!_tc[k]){let m=1,s=0;const f=[];for(const t of TAL){const l=tl(t.id);if(!l)continue;if(t.e&&t.e[k]){m*=1+t.e[k]*l;s+=t.e[k]*l}if(t.dyn&&t.dyn[k])f.push(t.dyn[k])}_tc[k]={m,s,f}}
  return _tc[k];
}
const tmul=k=>{const c=tsum(k);return c.f.length?c.f.reduce((m,f)=>m*f(),c.m):c.m};
const tadd=k=>tsum(k).s;
/* ---- points : niveaux, chapitres, caisses, tape-outs et Éveils ---- */
const tapes=()=>S.rpg.tp=Math.max(S.rpg.tp||0,S.tapeouts,S.v8?S.v8.chips.length:0,S.syn?1:0); // compteur à vie : S.tapeouts repart à 0 à l'Éveil
const PAL=[1];while(PAL.length<200)PAL.push(PAL[PAL.length-1]+PAL.length); // paliers 1, 2, 4, 7, 11, 16…
const palN=n=>PAL.filter(x=>x<=n).length,palNext=n=>PAL.find(x=>x>n);
const eveils=()=>Math.max(S.awakes||0,S.syn?1:0);
function ptsSrc(){const r=S.rpg,tp=tapes(),ev=eveils();return[
  ['Niveaux',r.lv-1,'1 par niveau'],['Paliers de niveau',Math.floor(r.lv/5),`prochain au niveau ${(Math.floor(r.lv/5)+1)*5}`],
  ['Chapitres maîtrisés',Object.keys(r.mast||{}).length,'les 4 objectifs du chapitre'],
  ['Tape-outs',palN(tp),`${tp} au total, prochain point à ${palNext(tp)}`],
  ['Éveils',3*palN(ev),`${ev} au total, +3 à ${palNext(ev)}`],
  ['Cadeaux',(S.v8&&S.v8.lp||0)+(car(20)==='b'?2:0),'caisses légendaires, histoire, carrière']]}
const ptsTotal=()=>ptsSrc().reduce((a,s)=>a+s[1],0);
const talCost=(t,l=tl(t.id))=>(t.cost||1)+(t.max===Infinity?Math.floor(l/3):0); // coût du rang l+1
const talSpent=t=>{let c=0;for(let l=tl(t.id)-1;l>=0;l--)c+=talCost(t,l);return c};
const ptsSpent=()=>TAL.reduce((a,t)=>a+(tl(t.id)?talSpent(t):0),0);
const ptsFree=()=>ptsTotal()-ptsSpent();
// points nécessaires pour tout prendre hors infini (une seule doctrine par branche)
const PTS_FINI=TAL.reduce((a,t)=>a+(t.max===Infinity||/b$/.test(t.id)?0:t.max*(t.cost||1)),0);
const ringOpen=a=>RINGS[a].ok();
const talOpen=t=>ringOpen(t.a)&&(!t.req||t.req.every(r=>tl(r)>=1))&&(!t.any||t.any.some(r=>tl(r)>=1))&&!(t.non&&tl(t.non));
const talCan=t=>tl(t.id)<t.max&&talOpen(t)&&ptsFree()>=talCost(t);
const talCol=t=>PATHS[t.br?t.br[0]:t.p][3];
function talRefresh(){tmDirty();calc();lastSig='';renderShop(true);if(T.arbre)arbreMaj()}
function talBuy(id,n=1){const t=TALI[id];if(!t||!talCan(t)){sfx('no');return false}
  let k=0;while(k<n&&talCan(t)){S.rpg.tal[id]=tl(id)+1;k++}
  T.talFlash=id;sfx('lvl');note('🌟','Talent : '+t.n+(t.max>1?' rang '+tl(id):''));talRefresh();
  if(t.ult){banner('ULTIME : '+t.n.toUpperCase(),talCol(t));confetti();shake();say(PATHS[t.p][2],t.q);if(T.arbre)toast('✦ ULTIME · '+t.n.toUpperCase(),talDesc(t),talCol(t))}
  return true}
// reprendre un rang : possible tant qu'aucun talent appris n'en dépend
function talKeep(t){if(tl(t.id)>1)return null;return TAL.find(x=>tl(x.id)&&((x.req||[]).includes(t.id)||(x.any&&x.any.includes(t.id)&&!x.any.some(r=>r!==t.id&&tl(r)))))||null}
function talBack(id){const t=TALI[id];if(!t||!tl(id)||talKeep(t)){sfx('no');return false}
  if(tl(id)>1)S.rpg.tal[id]--;else delete S.rpg.tal[id];sfx('tick');talRefresh();return true}
function talReset(){S.rpg.tal={};talRefresh();sfx('event');if(T.arbre)toast('TALENTS RÉINITIALISÉS','Tous tes points sont rendus','#39d6ff');else banner('TALENTS RÉINITIALISÉS','#39d6ff')}
/* appelé chaque seconde : annonce les anneaux et les points gagnés */
function tickArbre(){
  const p=ptsTotal(),lv=S.rpg.lv,vus=S.rpg.an||0;
  if(T.ptsVu!==undefined&&p>T.ptsVu&&lv===T.ptsLv){note('🌟',`+${p-T.ptsVu} point${p-T.ptsVu>1?'s':''} de talent`);dot('tal',1)}T.ptsVu=p;T.ptsLv=lv;
  if(vus<3&&ringOpen(vus+1)&&idle()){const r=RINGS[S.rpg.an=vus+1];say('MAYA',r.say);note('🌟','Arbre des talents : anneau '+r.n+' ouvert');dot('tal',1);lastSig=''}
}
