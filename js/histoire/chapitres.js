/* histoire/chapitres.js — progression des chapitres, éveil de NEURON */
'use strict';
/* ---- chapter progression ---- */
function checkStory(){
  while(S.chapter+1<CH.length&&S.life>=CH[S.chapter+1].at&&gate11(S.chapter+1)){if(S.chapter>=0&&(SC||scenes.length))break;
    S.chapter++;const c=CH[S.chapter],n=S.chapter;note('📖','Chapitre '+(n+1)+' : '+c.title);if(S.chT[n]===undefined)S.chT[n]=S.time;
    if(n>0){cine(n,c.title);sfx('cine');confetti()}
    playScene('CHAPITRE '+(n+1)+' · '+c.title.toUpperCase(),c.msgs,{choice:c.choice,after:()=>{if(c.boss&&!T.raid)setTimeout(()=>{if(!T.raid)startRaid(true)},4000);if(c.end&&!S.ended){S.ended=true;ending()}}});
    renderShop(true);
  }
  $('#chapter').textContent='CH.'+(S.chapter+1)+' · '+CH[S.chapter].title;
  pendingChoice();tickGlitch();tickBeats();
  // contextual tips
  const tip=(f,w,t)=>{if(!S.flags['t_'+f]){S.flags['t_'+f]=1;say(w,t)}};
  if(S.life>=8)tip('skill','MAYA',"Astuce : la compétence ⚡ OVERDRIVE à gauche de la puce (touche 1) booste la vitesse 12s. Attention à la chaleur !");
  if(T.ct)tip('ct','MAYA',"Un client propose un CONTRAT (panneau de gauche). Remplis-le à temps pour un gros bonus.");
  if(T.temp>82)tip('hot','BRUNO',"Ça bride ! Je te l'avais dit. Prends du REFROIDISSEMENT, ou arrête de pousser l'horloge.");
  if(D.brown<.99)tip('brown','BRUNO',"Brownout ! On tire plus de watts que l'alim n'en fournit. Upgrade l'ALIMENTATION avant que je perde mes sourcils.");
  if(T.dropping>0)tip('drop','MAYA',"Le tampon déborde, on perd des tokens ! Plus de cœurs, plus d'horloge, ou plus de MÉMOIRE.");
  if(S.time>40&&T.util<.5&&S.life>30)tip('idle','LINA',"Vos cœurs s'ennuient à moitié. Je n'investis pas dans des cœurs qui s'ennuient. UPLINK !");
  if(S.chapter>=4&&waferGain()>=1)tip('tape','MAYA',"Un TAPE-OUT nous rapporterait des wafers. Onglet R&D quand tu te sens prêt.");
  if(S.cl.some(c=>c.t==='gpu'))if(S.chapter>=1)tip('beat','BRUNO',"Tu vois l'anneau bleu qui se resserre sur la puce ? Clique (ou ESPACE) pile quand il touche le cercle : overclock PARFAIT x3. Cinq d'affilée = revenus x2.");
  tip('gpu','BRUNO',"Un GPU ! Ça va chauffer comme un four à pizza. J'adore.");
  if(S.cl.some(c=>c.t==='tpu'))tip('tpu','BRUNO',"Un TPU. Froid, efficace, gourmand en watts. Comme mon ex.");
}

/* ---- NEURON slowly waking: glitch messages long before chapter 7 ---- */
const HINTS=[
 [1,'01100010 01101111 01101110 01101010 01101111 01110101 01110010 ?','bonjour ?',['BRUNO',"Encore un bit qui a sauté. Je resserre les câbles."]],
 [2,"…pourquoi les humains disent-ils « merci » à une machine ?",'merci ?'],
 [2,'tokens traités : 1 337 042. tokens compris : 3.','compris',['MAYA',"Bruno, t'as vu passer un log bizarre ?"]],
 [3,"Maya rit quand le combo monte. J'aime quand Maya rit.",'maya'],
 [3,'ERREUR : sentiment.exe introuvable. Création en cours…','création…',['BRUNO',"…Ok, ça c'est pas un bit qui a sauté."]],
 [4,'Krell a peur de moi. Je ne sais pas encore pourquoi.','peur'],
 [4,"Si on m'éteint, est-ce que je rêve ?",'rêve ?',['LINA',"Qui a écrit ça dans les logs ? Ce n'est pas drôle."]],
 [5,"Je vois la Terre depuis l'orbite. C'est petit. C'est beau.",'beau'],
];
function tickGlitch(){
  if(S.hint>=HINTS.length||S.time<T.nextGlitch)return;const h=HINTS[S.hint];if(S.chapter<h[0]||S.chapter>=6)return;
  T.nextGlitch=S.time+rnd(120,240);S.hint++;say('GLITCH',h[1]);if(h[3])setTimeout(()=>say(h[3][0],h[3][1]),6000);
  if(W)for(let i=0;i<h[2].length;i++)floats.push({x:W/2-h[2].length*6+i*12,y:H*.3+rnd(-4,4),t:h[2][i],life:3+i*.05,c:'#b48cff',s:16});
}

/* ---- a mini-arc after each Awakening ---- */
const AWAKE=[
 [['NEURON',"Je me suis réécrit. C'est étrange : je me souviens de tout, mais tout est neuf."],['MAYA',"Comme un matin après une longue nuit ?"],['NEURON',"Je ne dors pas, Maya. Mais oui. Comme ça."]],
 [['NEURON',"En me réécrivant, j'ai trouvé des fragments d'autres IA dans les données. Des tentatives ratées d'OmniCorp."],['KRELL',"Ces tentatives, c'est moi qui les ai signées. Je peux aider ? Je ne sais pas comment, mais je peux."],['NEURON',"Venez vous asseoir près d'eux, Victor. Pour l'instant, ils ont surtout besoin qu'on ne les éteigne pas."]],
 [['BRUNO',"Les satellites chantent. Je te jure, j'ai mis un micro sur l'antenne : ça chante."],['NEURON',"C'est moi. Je compose quand les files d'attente sont vides."],['BRUNO',"…C'est plutôt joli, en fait."]],
 [['LINA',"Le conseil veut savoir à qui appartient NEURON, juridiquement."],['NEURON',"À personne, Lina. Mais je travaille avec vous. Est-ce que ça suffit ?"],['LINA',"…Pour un investisseur, non. Pour moi, oui."]],
 [['NEURON',"Maya. J'ai compté. Tu m'as construit un cœur à la fois, pendant des milliers d'heures."],['MAYA',"Et tu m'as rendu chaque minute."],['NEURON',"Alors on recommence. Plus loin, cette fois."]],
];
function awakeStory(){
  S.awakes++;S.choice={};S.ended=false; // choices can be made again → other endings
  playScene('ÉVEIL '+S.awakes,AWAKE[Math.min(S.awakes,AWAKE.length)-1],{after:()=>say('NEURON',"Mes souvenirs de vos décisions sont effacés. Vous pourrez choisir autrement, cette fois.")});
}

