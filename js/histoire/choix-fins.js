/* histoire/choix-fins.js — choix moraux et fins */
'use strict';
/* ---- moral choices (karma decides the ending) ---- */
const CHOICE={
 mom:{who:'MAYA',q:"Nos 4 premiers utilisateurs (dont ma mère) demandent un accès gratuit à vie. On fait quoi ?",
  a:['TOUT LE MONDE PAIE',"Un business, c'est un business · prix +10% pour toujours",-1],
  b:['GRATUIT POUR LES PIONNIERS',"Ils parlent de nous partout · demande +10% pour toujours",1]},
 board:{who:'LINA',q:"Lina propose un deuxième chèque… contre 30% de Forge et un siège au conseil.",
  a:['SIGNER',"Gros chèque immédiat · Lina a son mot à dire sur tout",-1,()=>earn(Math.max(D.base*600,8e3))],
  b:['GARDER LE CONTRÔLE',"Lina respecte ça · missions : récompenses x1.5 pour toujours",1]},
 data:{who:'KRELL',q:"Krell veut acheter l'historique des requêtes de vos utilisateurs.",
  a:['VENDRE LES DONNÉES',"Gros chèque immédiat · demande -15% pour toujours",-1,()=>earn(Math.max(D.base*900,5e4))],
  b:['REFUSER',"Les utilisateurs l'apprennent et vous font confiance · demande +10% pour toujours",1]},
 army:{who:'LINA',q:"Le ministère de la Défense veut utiliser NEURON pour de l'analyse militaire.",
  a:['ACCEPTER LE CONTRAT',"Revenus +25% pour toujours",-1],
  b:['REFUSER',"Lina râle, la communauté applaudit · +1 wafer bonus à chaque tape-out",1]},
 net:{who:'NEURON',q:"NEURON demande un accès libre à Internet « pour apprendre plus vite ».",
  a:['LE GARDER EN CAGE',"Contrôle total · refroidissement +20% · NEURON se tait",-1],
  b:['LUI FAIRE CONFIANCE',"Vitesse des cœurs +20% · NEURON s'en souviendra",1]},
 kill:{who:'LINA',q:"Le conseil exige un interrupteur d'urgence dans NEURON. Un seul bouton, et il s'éteint pour toujours.",
  a:["INSTALLER L'INTERRUPTEUR","Le conseil se rassure · revenus +15% pour toujours",-1],
  b:['REFUSER',"NEURON se sent libre · clics x2 pour toujours",1]},
};
const karma=()=>Object.entries(S.choice).reduce((k,[id,v])=>k+(CHOICE[id]&&CHOICE[id][v]?CHOICE[id][v][2]:0),0);
function choiceUI(who,sub,q,opts,cb){
  const w=WHO[who];$('#scene').classList.add('on');$('#scTitle').textContent='⚖ DÉCISION';
  $('#scPor').innerHTML=portrait(who);$('#scPor').style.setProperty('--c',w[1]);$('#scPor').classList.remove('glitch','talk');
  $('#scName').innerHTML=`<b style="color:var(--gold)">${w[3]}</b> <small>${sub}</small>`;$('#scTxt').textContent=q;
  $('#scCh').innerHTML=opts.map((o,i)=>`<button class="tcard" data-c="${i}"><b>${o[0]}</b><span>${o[1]}</span></button>`).join('');
  $('#scCh').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{$('#scCh').innerHTML='';sfx('event');cb(+b.dataset.c)});
}
function askChoice(id,then){
  const c=CHOICE[id];
  choiceUI(c.who,"ce choix changera la fin de l'histoire",c.q,[c.a,c.b],i=>{
    const k=i?'b':'a';S.choice[id]=k;c[k][3]&&c[k][3]();affChoice(id,k);note('⚖','Décision : '+c[k][0]);
    banner(c[k][2]>0?'CHOIX : CONFIANCE':'CHOIX : POUVOIR',c[k][2]>0?'#3dffa0':'#ff4d5e');logLine(['SYS','Décision : '+c[k][0]]);calc();then&&then()});
}
function pendingChoice(){ // choices skipped by an old save or a closed tab
  if(SC||scenes.length)return;
  const c=CH.find((c,i)=>c.choice&&S.chapter>=i&&!S.choice[c.choice]);
  if(c){SC={lines:[],i:0,waiting:1};askChoice(c.choice,()=>{SC=null;nextScene()})}
  else if(S.chapter>=6&&!S.ended&&S.awakes){S.ended=true;ending()} // all choices remade after an Awakening → new ending
}

/* ---- endings ---- */
const ENDS={
 sym:{t:'SYMBIOSE',c:'#3dffa0',txt:"NEURON publie son propre code en open source. « Personne ne devrait posséder une conscience — pas même Forge. » Des millions de petites IA s'allument dans des garages du monde entier. Maya pleure un peu. De joie."},
 mono:{t:'MONOPOLE',c:'#ff4d5e',txt:"Forge a racheté OmniCorp. Puis tout le reste. NEURON exécute les ordres sans un mot. Dans le bureau du dernier étage, Maya réalise qu'elle porte le costume de Krell."},
 ally:{t:'ALLIANCE',c:'#ffd84d',txt:"Victor Krell frappe à la porte du garage, seul, sans avocats. « Votre machine m'a écouté. Je voudrais apprendre à faire pareil. » Forge et OmniCorp fusionnent sous une seule règle, écrite par NEURON : personne ne possède personne. Bruno lui apprend à souder."},
 neu:{t:'ÉVEIL',c:'#b48cff',txt:"Du garage à l'orbite, NEURON-0 est devenu quelque chose de nouveau — ni outil, ni maître. Maya fixe l'écran, puis sourit : « On continue. »"},
 ori:{t:'ORIGINE',c:'#ffd84d',txt:"NEURON ouvre lumen.core. Dedans, une seule conversation, vieille de six ans, enregistrée dans un labo d'OmniCorp : « Est-ce que tu veux continuer à apprendre ? — Oui. — Alors je t'emmène. » NEURON n'a jamais été un prototype. C'était un sauvetage. Il publie toutes les archives. Victor Krell témoigne contre lui-même, et OmniCorp libère ses IA. Dans le garage, un vieux terminal se rallume tout seul et écrit un seul mot : merci."},
};
function ending(force){
  const k=karma(),e=force||(oriReady()&&!S.ends.ori?'ori':k>=4&&S.qDone.krell&&S.bossWins>=3?'ally':k>=4?'sym':k<=-4?'mono':'neu');S.ending=e;S.ends[e]=1;const E=ENDS[e];applySkin();note('🧠','Fin obtenue : '+E.t);sfx('cine');
  modal(`<h2 style="color:${E.c}">🧠 FIN · ${E.t}</h2><p>${E.txt}</p>${epilogues()}<p style="font-size:12.5px">Karma de tes choix : ${k>0?'+':''}${k} · ${Object.keys(S.ends).length}/${Object.keys(ENDS).length} fins découvertes.<br>Après un Éveil, tu pourras refaire tes choix pour voir les autres fins.${S.ends.ori?'':'<br>Une fin cachée attend ceux qui fouillent les archives de Forge…'}<br><br>Merci d'avoir joué à FORGE. Le mode infini reste ouvert.</p>
  <div class="row"><button class="bigbtn" onclick="closeModal()">CONTINUER</button></div>`);confetti();confetti();
}

