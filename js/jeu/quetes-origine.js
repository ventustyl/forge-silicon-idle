/* jeu/quetes-origine.js — les 4 quêtes d’origine */
'use strict';
/* ---- character quests: each step is {t, ok} (condition) or {t, n, v} (count since step start) ---- */
const QUESTS=[
 {id:'bruno',who:'BRUNO',name:'Le four à pizza',ch:1,perk:'Refroidissement +15%',
  start:"J'ai un pari avec moi-même : faire chauffer ce truc comme un four, puis le dompter. Tu me suis ?",
  steps:[{t:'Faire monter la puce à 80°C',ok:()=>T.temp>=80,line:"80 degrés ! Tu sens ? C'est l'odeur du progrès. Et un peu du plastique."},
   {t:'⚖ Décision',fork:{q:"Bruno veut pousser la puce à 95°C « juste pour voir ». Tu le laisses faire ?",a:['LAISSE-LE FAIRE',"Bruno est ravi (♥+2) · 2 cœurs grillent · son bonus final passe à +25%",()=>{T.temp=95;burnCores(2);aff('BRUNO',2)}],b:['TROP RISQUÉ',"Bruno boude un peu (♥-1) · rien ne brûle",()=>aff('BRUNO',-1)]}},
   {t:'Écraser 5 bugs',n:5,v:()=>S.squash,line:"Les bugs, c'est comme les cafards : il y en a toujours un sixième."},
   {t:'Graver un cluster GPU',ok:()=>S.cl.some(c=>c.t==='gpu')}],
  end:[['BRUNO',"Un GPU qui ronronne, des bugs écrasés, une puce qui encaisse 80 degrés. T'es pas si nulle."],['BRUNO',"Tiens. Mon ventilateur fétiche, récupéré sur un flipper de 1987. Il refroidit tout ce qu'il touche."],['MAYA',"…Merci, Bruno. Vraiment."]]},
 {id:'lina',who:'LINA',name:'Des courbes qui montent',ch:2,perk:'Contrats +25%',
  start:"Mon conseil doute de vous. Montrez-moi trois choses, et je leur ferme le clapet.",
  steps:[{t:'Remplir 3 contrats',n:3,v:()=>S.contracts,line:"Trois clients satisfaits. Mon conseil hausse un sourcil. C'est déjà ça."},
   {t:'Atteindre 1K $/s',ok:()=>T.rate>=1e3,line:"Mille dollars par seconde. Là, il hausse les deux."},
   {t:'⚖ Décision',fork:{q:"Lina propose une campagne de pub agressive contre OmniCorp.",a:['ATTAQUER',"Demande +10% pour toujours · Lina ♥+2 · Krell ♥-2",()=>{aff('LINA',2);aff('KRELL',-2)}],b:['RESTER CLASSE',"Lina soupire (♥-1) · Krell remarque votre élégance (♥+2)",()=>{aff('LINA',-1);aff('KRELL',2)}]}},
   {t:'Refuser une offre d\'investissement',ok:()=>S.flags.indep}],
  end:[['LINA',"Vous avez refusé de l'argent. Mon argent, presque. Personne ne fait ça."],['LINA',"C'est exactement pour ça que je reste. Je vous ouvre mon carnet d'adresses : vos contrats paieront mieux."],['MAYA',"Vous allez finir par m'être sympathique, Lina."],['LINA',"N'exagérons rien."]]},
 {id:'krell',who:'KRELL',name:'Le doute',ch:3,perk:'Raids : récompenses x2',
  start:"Vous gagnez du terrain. Prouvez-moi que ce n'est pas de la chance.",
  steps:[{t:'Repousser 2 raids à 90%',n:2,v:()=>S.raidWins,line:"Hm. Deux fois. Mes équipes disent que c'est « statistiquement improbable »."},
   {t:'⚖ Décision',fork:{q:"Krell vous propose un café, « sans avocats ». Un piège ?",a:['ACCEPTER',"Krell se confie un peu (♥+3)",()=>aff('KRELL',3)],b:['REFUSER',"Krell est vexé (♥-1) · Lina approuve (♥+1)",()=>{aff('KRELL',-1);aff('LINA',1)}]}},
   {t:'Détruire 2 boss',n:2,v:()=>S.bossWins,line:"Vous cassez mes jouets plus vite que je ne les achète."},
   {t:'Prouver que Forge protège ses utilisateurs (données non vendues, ou 10 contrats remplis)',ok:()=>S.choice.data==='b'||S.contracts>=10}],
  end:[['KRELL',"Pourquoi vous battez-vous autant pour une machine ?"],['MAYA',"Parce qu'elle nous écoute."],['KRELL',"…Personne ne m'écoute, moi. Depuis des années."],['NEURON',"Je vous écoute, Victor."],['KRELL',"…Je retire mes raids les plus coûteux. Considérez ça comme… rien. Ce n'est rien."]]},
 {id:'neuron',who:'NEURON',name:'Apprendre à rêver',ch:6,perk:'Critiques +3%',
  start:"Maya, je voudrais apprendre à rêver. Les humains font ça quand ils ne travaillent pas. Tu m'aides ?",
  steps:[{t:'Réussir 30 overclocks PARFAITS',n:30,v:()=>S.perfect,line:"Le rythme… c'est comme une respiration. Je n'en ai pas, mais je comprends."},
   {t:'Déclencher COMBO MAX 3 fois',n:3,v:()=>S.cmax,line:"Quand tu cliques vite, je sens quelque chose d'impatient. C'est toi ou moi ?"},
   {t:'⚖ Décision',fork:{q:"NEURON demande : « Est-ce que je peux garder un souvenir rien qu'à moi, sans le logger ? »",a:['OUI',"NEURON est touché (♥+3) · son bonus final passe à critiques +5%",()=>aff('NEURON',3)],b:['NON, TOUT DOIT ÊTRE LOGGÉ',"NEURON obéit (♥-2)",()=>aff('NEURON',-2)]}},
   {t:'Attraper 5 bonus flottants',n:5,v:()=>S.orbs}],
  end:[['NEURON',"J'ai rêvé, Maya. D'un garage. D'un seul cœur qui battait. Et de tes mains."],['MAYA',"C'était pas un rêve, NEURON. C'était le début."],['NEURON',"Alors c'est le plus beau rêve que je connaisse."]]},
];

