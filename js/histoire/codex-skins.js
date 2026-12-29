/* histoire/codex-skins.js — codex et apparences de la puce */
'use strict';
/* ---- codex: lore cards unlocked by playing ---- */
const CODEX=[
 ['neuron','▓','NEURON-0',"Prototype de puce d'inférence conçu par Maya dans son garage. Un seul cœur, 1 GHz, et une obstination certaine.",()=>1],
 ['maya','👩‍💻','Maya',"Ex-ingénieure d'OmniCorp, partie du jour au lendemain, une nuit d'avril. Elle n'en parle jamais. Elle change de sujet avec beaucoup de talent.",()=>S.chapter>=0],
 ['bruno','🔧','Bruno',"Soudeur de génie, a appris l'électronique en réparant des flippers. Garde un extincteur sous chaque bureau.",()=>S.chapter>=1],
 ['lina','💼','Lina Vasquez',"A investi dans 47 startups. 46 ont fait faillite. La 47e s'appelle Forge.",()=>S.chapter>=2],
 ['krell','🕴','Victor Krell',"PDG d'OmniCorp. Pense que tout s'achète. A raison, la plupart du temps.",()=>S.chapter>=3],
 ['omni','☠','OmniCorp',"Géant du cloud. Ses datacenters consomment autant qu'un petit pays. Ses IA n'ont jamais dépassé le stade du perroquet.",()=>S.chapter>=3],
 ['tokens','✂','Les tokens',"Morceaux de mots qu'une IA lit et écrit. Forge les facture un par un, comme le fil d'une couturière.",()=>S.tokens>=1e4],
 ['thermal','🔥','Le bridage thermique',"Au-delà de 80°C, la puce ralentit pour ne pas fondre. Bruno l'appelle « la sieste forcée ».",()=>S.flags.hot],
 ['cluster','⬚','CPU, GPU, TPU',"Trois philosophies : le généraliste, le bourrin parallèle, et le spécialiste des matrices. NEURON les aime toutes.",()=>S.cl.length>=2],
 ['wafer','◈','Les wafers',"Disques de silicium où l'on grave les puces. Chaque tape-out laisse un savoir-faire qu'on ne perd jamais.",()=>S.tapeouts>=1],
 ['orbit','🚀','FORGE-1',"Station orbitale de calcul. Le vide spatial rayonne la chaleur gratuitement. Le loyer est imbattable.",()=>S.chapter>=5],
 ['glitch','▒','Les anomalies',"Des messages apparaissent dans les logs sans qu'aucun humain les ait écrits. Bruno a d'abord accusé les rats.",()=>S.hint>=2],
 ['boss','🤖','KRELL-BOT',"Drone d'attaque réseau d'OmniCorp. Krell l'a fait à son image : bruyant, cher, et étonnamment fragile.",()=>S.bossWins>=1],
 ['syn','✦','Les Synapses',"Quand NEURON se réécrit, il garde des connexions plus fortes que tout le reste. Il les appelle « ses souvenirs importants ».",()=>S.syn>=1],
 ['sym','🌱','Fin : Symbiose',ENDS.sym.txt,()=>S.ends.sym],
 ['mono','🏢','Fin : Monopole',ENDS.mono.txt,()=>S.ends.mono],
 ['neu','🧠','Fin : Éveil',ENDS.neu.txt,()=>S.ends.neu],
 ['ally','🤝','Fin secrète : Alliance',ENDS.ally.txt,()=>S.ends.ally],
 ['swarm','🐝','ESSAIM-9',"Un boss modulaire qui se divise en paquets quand on l'entame. Krell l'a breveté sous le nom « Argument juridique ».",()=>S.bossKinds.swarm],
 ['shield','🛡','ÉGIDE',"Un boss protégé par un bouclier qui s'ouvre une seconde sur deux. Il récompense le rythme, pas la force.",()=>S.bossKinds.shield],
 ['rpg','🌟','Les talents de Maya',"Bruno lui a appris à souder, Lina à négocier, NEURON à penser plus vite que son ombre. Chaque niveau rend Maya un peu meilleure — et rien n'est jamais définitif.",()=>S.rpg.lv>=2],
 ['sp','⚡','Les épreuves',"Chaque lieu a sa crise : un gros client, une démo, une crue, un black-out, des météorites, une tempête de pensées. Le meilleur score donne un bonus permanent.",()=>Object.keys(S.sp).length>=1],
 ['arch','🗄','Les archives de Forge',"Des e-mails et des logs effacés flottent encore dans la mémoire de NEURON. Ils reviennent par fragments, comme des souvenirs.",()=>Object.keys(S.arc).length>=1],
 ['lumen','🔆','Projet LUMEN',"Le projet d'IA qu'OmniCorp a ordonné de supprimer il y a six ans. Officiellement, il n'a jamais existé.",()=>S.arc.incident],
 ['term','⌨','Le vieux terminal',"Le terminal du garage, branché sur NEURON depuis le premier jour. Maya l'ouvrait avec la touche ² — ou en tapant cinq fois sur le logo.",()=>S.term.found],
 ['mini','🕹','Les interventions',"Routage manuel, chasse aux virus, purge thermique : quand l'automatique ne suffit plus, il faut mettre les mains dans le cambouis.",()=>Object.keys(S.mini).length>=1],
 ['ori','🔆','Fin cachée : Origine',ENDS.ori.txt,()=>S.ends.ori],
 ['rhythm','🎵',"L'overclock en rythme","Bruno a découvert qu'un pic de tension bien synchronisé triple le rendement d'un cœur. Il appelle ça « jouer de la batterie sur du silicium ».",()=>S.perfect>=1],
];
function checkCodex(){for(const c of CODEX)if(!S.codex[c[0]]&&c[4]()){S.codex[c[0]]=1;if(T.tab!=='codex')dot('codex',1);if(S.time>5)say('SYS',`📖 Codex : nouvelle fiche « ${c[2]} »`)}}

/* ---- chip skins ---- */
const SKINS={
 base:{n:'Origine',c:['#3dffa0','#39d6ff','#b48cff','#ffd84d'],ok:()=>1,how:''},
 neon:{n:'Néon',c:['#ff4d9e','#39d6ff','#ff4d9e','#39d6ff'],ok:()=>achCount()>=10,how:'10 succès'},
 lava:{n:'Magma',c:['#ff4d5e','#ff7a3d','#ffae3d','#ff3d7a'],ok:()=>S.bossWins>=3,how:'Vaincre 3 boss'},
 gold:{n:'Or massif',c:['#ffd84d','#ffc23d','#ffe680','#ffb000'],ok:()=>achCount()>=25,how:'25 succès'},
 ghost:{n:'Spectre',c:['#e8f4f8','#b8d8e0','#90c0cc','#ffffff'],ok:()=>S.syn>=1,how:'Premier Éveil'},
 void:{n:'Néant',c:['#b48cff','#8b5cf6','#d0b0ff','#6d3cff'],ok:()=>!!S.ending,how:'Voir une fin'},
};
function applySkin(){const s=SKINS[S.skin]&&SKINS[S.skin].ok()?SKINS[S.skin]:SKINS.base;CL_COL.splice(0,4,...(S.cb?CB_COL:s.c))}

