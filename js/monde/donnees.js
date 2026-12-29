/* monde/donnees.js — personnages, divisions, technologies, expéditions */
'use strict';
/* ================= V10 : LE MONDE — divisions, carte, factions, chantiers ================= */
S.v10=Object.assign({lv:{c:0,m:0,n:0,a:0,s:0},r:{E:0,Si:0,Da:0,He:0},tot:{E:0,Si:0,Da:0,He:0},tech:{},exp:{},rep:{synd:0,agence:0,coll:0},fac:{},req:{},pj:{},st:{},sub:'div',wt:Date.now(),evN:0,mods:{},expN:0},S.v10||{});
/* ---- personnages ---- */
WHO.NADIA=['⛏ NADIA','#e0a060','⛏','Nadia Okafor','Syndicat des mineurs d\'Atacama'];
WHO.ZED=['⌁ ZED','#8cff5a','⌁','Zed','Le Collectif'];
WHO.ILSE=['🛰 ILSE','#9fc4ff','🛰','Ilse Brandt','Commandante, Agence orbitale européenne'];
const w10Face=(skin,hair,coat,extra)=>`<path d="M6 64c2-12 12-18 26-18s24 6 26 18z" fill="${coat}"/><rect x="28" y="37" width="8" height="10" rx="3" fill="${skin}"/><ellipse cx="32" cy="28" rx="11.5" ry="13.5" fill="${skin}"/>${hair}<g class="eyes"><ellipse cx="27" cy="28.5" rx="1.5" ry="1.6" fill="#1d1a18"/><ellipse cx="37" cy="28.5" rx="1.5" ry="1.6" fill="#1d1a18"/></g><ellipse class="mouth" cx="32" cy="35.8" rx="2.6" ry=".9" fill="#7a2a22"/>${extra||''}`;
PORTRAITS.NADIA=w10Face('#8a5a3c','<path d="M19 30c-1-13 5-20 13-20s14 7 13 20c-2-6-6-9-13-9s-11 3-13 9z" fill="#1c1410"/><circle cx="32" cy="10" r="5" fill="#1c1410"/>','#a8642c','<path d="M18 17h28l-3-6H21z" fill="#ffd84d"/><circle cx="32" cy="14" r="2.2" fill="#fff6c0"/>');
PORTRAITS.ZED=w10Face('#e8c8a8','<path d="M19 33c-3-15 3-24 13-24s16 9 13 24l-3-10-10-4-10 4z" fill="#3a3f2a"/>','#1a2414','<rect x="20" y="25" width="24" height="7" rx="3" fill="#0b120a" stroke="#8cff5a" stroke-width="1"/><path d="M22 28h20" stroke="#8cff5a" stroke-width=".8" opacity=".7"/>');
PORTRAITS.ILSE=w10Face('#f1d6c2','<path d="M20 31c-2-14 4-21 12-21s14 7 12 21c-1-8-5-12-12-12s-11 4-12 12z" fill="#d9c79a"/><path d="M42 22c5 3 6 10 3 15" stroke="#d9c79a" stroke-width="4" fill="none"/>','#22344f','<path d="M14 54l6-4M44 50l6 4" stroke="#ffd84d" stroke-width="2"/><circle cx="24" cy="56" r="2" fill="#9fc4ff"/>');
/* ---- données ---- */
const RES10={E:['⚡','ÉNERGIE','#ffd84d'],Si:['⛏','SILICIUM','#e0a060'],Da:['📡','DONNÉES','#39d6ff'],He:['☄','HÉLIUM-3','#b48cff']};
const DV=[
 {k:'c',ic:'⚡',n:'CENTRALE',res:'E',base:1,up:0,cost:l=>({E:8*1.32**(l-1)}),d:'Turbines, panneaux, et bientôt bien plus. Tout le reste en dépend.',eff:l=>`Alim. de la puce +${2*l}% · revenus +${(l/4).toFixed(1)}%`},
 {k:'m',ic:'⛏',n:'CARRIÈRE',res:'Si',base:.6,up:.5,cost:l=>({E:30*1.34**(l-1),Si:6*1.3**(l-1)}),d:'Du sable très bien élevé. Consomme de l\'énergie.',eff:l=>`Wafers au tape-out +${Math.min(25,l/2)}%`},
 {k:'n',ic:'📡',n:'RÉSEAU DE DONNÉES',res:'Da',base:.5,up:.8,cost:l=>({E:50*1.3**(l-1),Si:25*1.34**(l-1)}),d:'Ce que NEURON apprend, rangé proprement. Consomme de l\'énergie.',eff:l=>`Demande de la puce +${l/2}%`},
 {k:'a',ic:'🤖',n:'ATELIER DE DRONES',res:null,base:0,up:1,cost:l=>({Si:60*1.55**(l-1),Da:40*1.55**(l-1)}),d:'1 drone par niveau. Au repos, les drones cliquent sur la puce pour toi.',eff:l=>`${l} drone${l>1?'s':''} · ${(l*.15).toFixed(2)} clic/s au repos`},
 {k:'s',ic:'🚀',n:'SPATIOPORT',res:'He',base:.06,up:5,cost:l=>({E:2e4*1.38**(l-1),Si:5e3*1.38**(l-1),Da:2e3*1.38**(l-1)}),d:'Fusées réutilisables, hélium-3 lunaire. Gourmand en énergie.',eff:l=>`Refroidissement de la puce +${3*l}%`},
];
const dv=k=>DV.find(d=>d.k===k);
const TW=[
 ['turb','c','Turbines de la rivière','Énergie x2',{E:150},()=>1],
 ['sol','c','Fermes solaires d\'Atacama','Énergie x2',{E:1500,Si:600},()=>w10Ex('atacama'),'expédition Atacama'],
 ['geo','c','Géothermie de Reykjanes','Énergie x3',{Si:6e3,Da:3e3},()=>w10Ex('islande'),'expédition Islande'],
 ['fus','c','Tokamak « Petit Soleil »','Énergie x5',{He:300,Si:2e5},()=>w10Ex('lune'),'expédition Lune'],
 ['mir','c','Miroirs orbitaux','Énergie x10',{He:5e3,Si:5e6,Da:1e6},()=>w10Pj('ascenseur'),'chantier Ascenseur'],
 ['pio','m','Pioches de Bruno','Silicium x2',{E:400},()=>1],
 ['equi','m','Mine équitable','Silicium x2',{Si:4e3,E:2e4},()=>w10Tier('synd')>=1,'Syndicat ≥ 25'],
 ['psy','m','Métal de Psyché','Silicium x5',{He:1500,E:1e6},()=>w10Ex('psyche'),'expédition Psyché'],
 ['cab','n','Câble sous-marin','Données x2',{Si:3e3,E:5e3},()=>w10Ex('cable'),'expédition Câble'],
 ['proto','n','Protocole du Collectif','Données x3',{Da:8e3},()=>w10Tier('coll')>=1,'Collectif ≥ 25'],
 ['qnt','n','Mémoire quantique','Données x5',{He:800,Da:3e5},()=>S.chapter>=6,'chapitre 7'],
 ['rot','a','Rotors silencieux','Expéditions -25% de durée',{Si:1500,Da:800},()=>1],
 ['pil','a','Pilote ÉCHO','Les drones cliquent x2',{Da:5e4,E:1e5},()=>!!S.v9.saved,'ÉCHO libéré'],
 ['raf','s','Raffinerie lunaire','Hélium-3 x2',{He:150,Si:5e4},()=>1],
 ['mars','s','Base de Valles Marineris','Hélium-3 x3',{He:2e3,Si:5e5},()=>w10Ex('mars'),'expédition Mars'],
];
// expéditions : id, icône, nom, chapitre mini, drones, durée(s), coût, récompense, x,y (carte), texte
const EXP=[
 ['zone4','🗑','Décharge de la Zone 4',3,1,60,{E:80},{Si:400,Da:150},48,58,"De vieux serveurs sous la pluie. Bruno y venait chercher des pièces."],
 ['atacama','🏜','Désert d\'Atacama',3,1,120,{E:300},{Si:1500},42,98,"Le désert le plus sec du monde, et des collines de silicium."],
 ['islande','🌋','Reykjanes, Islande',3,2,180,{E:1200,Si:500},{E:6e3},64,30,"La Terre chauffe toute seule, ici. Il suffit de demander."],
 ['cable','🌊','Câble de l\'Atlantique',4,2,240,{Si:2500},{Da:6e3},80,70,"Un câble sous-marin, 6 000 km de fibre. Quelqu'un l'écoute déjà."],
 ['tour','🏢','Tour OmniCorp désaffectée',4,3,300,{E:2e4},{Da:2e4},98,52,"Les bureaux de Vidal, vides. Les archives, pas tout à fait."],
 ['lune','🌕','Mer de la Tranquillité',5,3,360,{E:6e4,Si:2e4},{He:400},152,34,"De l'hélium-3 piégé dans la poussière depuis quatre milliards d'années."],
 ['psyche','☄','Astéroïde 16 Psyché',6,4,480,{He:300},{Si:2e6,He:400},210,104,"Un astéroïde de métal pur. Bruno a pleuré un peu."],
 ['mars','🔴','Valles Marineris, Mars',6,4,600,{He:500,E:1e6},{He:2500},190,44,"Un canyon de 4 000 km. Assez de place pour une base, et pour réfléchir."],
 ['europe','🧊','Europe, lune de Jupiter',7,5,900,{He:3e3},{Da:2e7,He:6e3},258,76,"Un océan sous la glace. Les hydrophones sont prêts."],
 ['helio','✉','L\'héliopause',8,6,1200,{He:2e4,E:1e9},{E:1e9,Si:1e8,Da:1e8,He:2e4},306,76,"Le bord du système solaire. Au-delà, plus personne n'a jamais rien envoyé de Forge."],
];
const FAC=[
 ['synd','SYNDICAT D\'ATACAMA','NADIA','⛏','#e0a060',['E','Da'],'Si',['Carrière x1.5','Carrière x2','Carrière x3 · les mineurs t\'appellent par ton prénom']],
 ['coll','LE COLLECTIF','ZED','⌁','#8cff5a',['Da','E'],'E',['Réseau x1.5 · clics x1.1','Réseau x2 · clics x1.25','Réseau x3 · clics x1.5']],
 ['agence','AGENCE ORBITALE','ILSE','🛰','#9fc4ff',['Si','Da'],'He',['Expéditions -20%','Expéditions -35% · Spatioport x2','Expéditions -50% · Spatioport x2']],
];
const PJ=[
 ['quartier','💡','Électrifier le quartier',1,{E:2500},'Revenus de la puce +10%',"Les voisins ne se plaignent plus du bruit. Ils se plaignent qu'on ne les ait pas branchés plus tôt."],
 ['ecole','🏫','L\'école d\'Atacama',3,{E:4e4,Si:1.5e4},'Syndicat +25 · Carrière x2',"Un toit qui tient, des panneaux solaires, et quarante enfants qui dessinent des drones."],
 ['biblio','📚','La Bibliothèque libre',4,{Da:1.2e5,E:2e5},'Collectif +25 · Réseau x2 · demande x1.25',"Tous les modèles ouverts du monde, rangés au même endroit. Zed a pleuré, mais il dit que non."],
 ['ascenseur','🗼','L\'ascenseur spatial',5,{Si:1.5e6,E:3e6,He:1500},'Expéditions x0.5 · Spatioport x3 · refroidissement x2',"Un câble de 36 000 km. On monte en orbite comme on prend le métro."],
 ['anneau','◯','L\'Anneau',7,{E:2e9,Si:2e8,Da:3e7,He:1.5e5},'Tout le Monde x5 · revenus de la puce x3',"Un ruban de miroirs autour du Soleil. La fin de la course à l'énergie."],
];
