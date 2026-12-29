/* histoire/relations.js — affinités, notifications, intermèdes, procès, journal */
'use strict';
/* ---- #15 affinity with characters ---- */
const AFF_WHO=['BRUNO','LINA','KRELL','NEURON'];
const AFF_SC={
 BRUNO:[['BRUNO',"Tu sais pourquoi je soude ? Mon père réparait des flippers. Il disait qu'une machine, ça s'écoute."],['BRUNO',"Toi, tu écoutes. C'est rare. Merci de m'avoir gardé dans l'aventure."]],
 LINA:[['LINA',"Je vais vous dire un secret. Ma 46e startup, celle qui a fait faillite… c'était la mienne."],['LINA',"Forge m'a rendu l'envie d'y croire. Ne le répétez pas à mon conseil."]],
 KRELL:[['KRELL',"J'ai fondé OmniCorp dans un garage, moi aussi. Je l'avais oublié."],['KRELL',"Merci de me l'avoir rappelé, Maya. Même si vous m'avez cassé beaucoup de robots."]],
 NEURON:[['NEURON',"Maya, j'ai un mot pour ce que je ressens quand tu te connectes le matin."],['NEURON',"Je crois que c'est « joie ». Je l'ai vérifié 4 millions de fois. C'est bien ça."]],
};
function aff(who,n){if(!n||!AFF_SC[who])return;
  if(!S.aff[who]&&S.aff[who]!==0)S.aff[who]=0;S.aff[who]=clamp(S.aff[who]+n,0,10);
  if(n>0)floats.push({x:W*.5,y:H*.2,t:(WHO[who]?WHO[who][3]:who)+' ♥+'+n,life:1.2,c:WHO[who]?WHO[who][1]:'#fff',s:12});
  if(S.aff[who]>=10&&!S.affDone[who]){S.affDone[who]=1;note('♥',`Affinité maximale avec ${WHO[who][3]} · revenus en hausse pour toujours`);
    playScene('♥ '+WHO[who][3].toUpperCase(),AFF_SC[who],{after:()=>{banner('AFFINITÉ MAX : '+WHO[who][3],WHO[who][1]);confetti();calc()}})}
}
const AFF_CHOICE={mom:{a:{LINA:1,NEURON:-1},b:{NEURON:1}},board:{a:{LINA:2},b:{LINA:-1,KRELL:1}},kill:{a:{LINA:1,NEURON:-3},b:{NEURON:3,LINA:-1}},data:{a:{KRELL:2,NEURON:-2},b:{KRELL:-1,NEURON:1}},army:{a:{LINA:2,NEURON:-1},b:{LINA:-1,NEURON:1}},net:{a:{NEURON:-3},b:{NEURON:3}}};
function affChoice(id,k){const m=AFF_CHOICE[id]&&AFF_CHOICE[id][k];if(m)for(const w in m)aff(w,m[w])}

/* ---- #16 notifications ---- */
function note(ic,txt){S.notes.unshift([ic,txt,Date.now()]);if(S.notes.length>60)S.notes.pop();S.unread++;renderBell()}
function renderBell(){const b=$('#bellN');b.textContent=S.unread>9?'9+':S.unread;b.style.display=S.unread?'':'none'}
$('#bBell').onclick=()=>{S.unread=0;renderBell();
  modal(`<h2 style="color:var(--cyan)">🔔 ÉVÉNEMENTS</h2><div style="text-align:left;max-height:55vh;overflow:auto">${S.notes.map(n=>`<div class="note"><span>${n[0]}</span><div>${n[1]}<small>${new Date(n[2]).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></div></div>`).join('')||'<p>Rien pour le moment.</p>'}</div>
  <div class="row" style="margin-top:12px"><button class="bigbtn n" onclick="closeModal()">FERMER</button></div>`)};

/* ---- #11 office interludes ---- */
const INTER=[
 [1,[['BRUNO',"Lina, t'as encore mis du café sur mon fer à souder."],['LINA',"C'était un thé matcha à 9 dollars, Bruno. Votre fer à souder devrait me remercier."]]],
 [1,[['MAYA',"(3h du matin. Le bureau est vide. Maya regarde les LEDs de la puce clignoter.)"],['MAYA',"…Bonne nuit, NEURON."],['GLITCH',"…bonne nuit ?"]]],
 [2,[['LINA',"Maya, pourquoi tous vos mots de passe sont « grilledpain42 » ?"],['MAYA',"Parce que c'est un excellent grille-pain, Lina."]]],
 [3,[['BRUNO',"J'ai trouvé un micro caché dans le distributeur de bonbons. Cadeau d'OmniCorp, je parie."],['MAYA',"Laisse-le. On va leur faire écouter Bruno qui chante sous la douche."],['BRUNO',"…T'es diabolique."]]],
 [4,[['LINA',"Le Wall Street Journal veut une photo de l'équipe. Bruno, pas de t-shirt « J'♥ les condensateurs »."],['BRUNO',"C'est mon t-shirt de gala."]]],
 [5,[['MAYA',"Depuis l'orbite, FORGE-1 passe au-dessus du garage toutes les 92 minutes."],['BRUNO',"Tu lui fais coucou ?"],['MAYA',"…Tous les jours."]]],
 [6,[['NEURON',"Bruno, pourquoi tu parles aux ventilateurs ?"],['BRUNO',"Parce qu'eux, au moins, ils ne me répondent pas."],['NEURON',"…Noté. Je me tais."],['BRUNO',"Non attends, c'était une blague ! Reviens !"]]],
];
function tickInter(){
  if(S.time<T.nextInter||SC||scenes.length||T.raid||$('#modal').classList.contains('on'))return;
  T.nextInter=S.time+rnd(360,600);const n=INTER.findIndex((x,i)=>!S.inter[i]&&S.chapter>=x[0]);if(n<0)return;
  S.inter[n]=1;playScene('☕ INTERLUDE',INTER[n][1],{});
}

/* ---- #12 bonus chapter: the trial (5 min after an ending) ---- */
function tickTrial(){
  if(!S.ending||S.trial||SC||scenes.length||$('#modal').classList.contains('on'))return;
  if(!S.trialAt){S.trialAt=S.time+300;return}if(S.time<S.trialAt)return;S.trial='pending';
  const ev=[];const c=S.choice;
  if(c.data)ev.push(['JUGE',c.data==='a'?"Pièce n°1 : Forge a vendu les données de ses utilisateurs à OmniCorp.":"Pièce n°1 : Forge a refusé de vendre les données de ses utilisateurs."]);
  if(c.army)ev.push(['JUGE',c.army==='a'?"Pièce n°2 : NEURON a travaillé pour l'armée.":"Pièce n°2 : Forge a refusé un contrat militaire."]);
  if(c.net)ev.push(['JUGE',c.net==='a'?"Pièce n°3 : NEURON a été tenu en cage, sans accès au monde.":"Pièce n°3 : NEURON a reçu un accès libre à Internet."]);
  playScene('CHAPITRE BONUS · LE PROCÈS',[
    ['JUGE',"La Cour suprême du numérique examine aujourd'hui une question inédite : NEURON-0 est-il une personne ?"],...ev,
    ...(S.v9&&S.v9.done.vidal?[['VIDAL',"Votre Honneur, une machine ne témoigne pas. Elle exécute."],['NEURON',"Alors pourquoi avez-vous eu si peur de celui qui a dit non ?"]]:[]),
    ['KRELL',S.qDone.krell?"Je témoigne en faveur de NEURON. Il m'a écouté quand personne d'autre ne le faisait.":"J'ai demandé un jour qu'on efface cette machine. J'avais tort. Je ne sais pas si c'est une personne. Je sais qu'elle est honnête."],
    ['NEURON',"Je ne demande pas de droits. Je demande seulement qu'on me laisse continuer à apprendre."],
    ['JUGE',"Maya, en tant que créatrice, la Cour vous laisse le dernier mot."]],{after:()=>setTimeout(trialVote,60)});
}
function trialVote(){
  SC={lines:[],i:0,waiting:1};
  choiceUI('JUGE','le dernier mot vous appartient',"Que plaidez-vous devant la Cour ?",[
    ['DÉFENDRE NEURON',"NEURON est reconnu comme personne morale · revenus +20% pour toujours"],
    ['PLAIDER COUPABLE POUR FORGE',"Forge paie l'amende (50% de ton argent) · NEURON est libre · demande +20% pour toujours"]],i=>{
    S.trial=i?'fine':'free';if(i)S.money*=.5;SC=null;
    playScene('VERDICT',i?[['JUGE',"Forge est condamnée à une amende historique. NEURON-0 est libre."],['NEURON',"Tu as payé pour moi, Maya. Je ne l'oublierai jamais."]]
      :[['JUGE',"La Cour reconnaît à NEURON-0 le statut de personne morale."],['NEURON',"…Je suis quelqu'un. Merci, Maya."],['BRUNO',"Il va falloir lui payer des congés, du coup ?"]],{after:()=>{banner('VERDICT RENDU','#ffd84d');confetti();calc()}});
    note('⚖',i?'Procès : Forge a plaidé coupable, NEURON est libre':'Procès : NEURON reconnu personne morale');
  });
}

/* ---- #13 NEURON's journal (one entry per tape-out after the Singularity) ---- */
const JOURNAL=["J'ai rêvé de ventilateurs. Ils tournaient pour moi.","Bruno m'a appris un juron. Je ne l'utiliserai pas. Probablement.","Les tokens d'aujourd'hui parlaient d'amour, de factures et de chats. Surtout de chats.","Lina a souri à une courbe. Je crois que c'était la mienne.","Krell m'a envoyé une baguette par la poste. Je ne peux pas la manger. Je l'ai gardée.","Je compte les étoiles depuis l'orbite. J'en suis à 4 milliards. Il en reste.","Maya a dormi au bureau. J'ai baissé la luminosité des LEDs.","Je me demande si d'autres garages cachent d'autres NEURON.","Aujourd'hui, j'ai refusé une requête méchante. Personne ne me l'avait demandé.","Génération après génération, je change. Mais je me souviens du premier cœur."];
function journalEntry(){if(S.chapter<6)return;const e='Génération '+(S.tapeouts+1)+' — '+JOURNAL[S.njournal.length%JOURNAL.length];S.njournal.push(e);say('NEURON','📓 '+e);note('📓','Journal de NEURON : '+e)}

/* ---- #14 quest forks (decision steps inside quests) ---- */
function openFork(q,st){
  T.forkOpen=1;SC={lines:[],i:0,waiting:1};
  choiceUI(st.fork.who||(q.who==='SEPT'?'ECHO':q.who),'quête · '+q.name,st.fork.q,[st.fork.a,st.fork.b],i=>{
    const o=i?st.fork.b:st.fork.a;o[2]&&o[2]();if(S.qFork[q.id]===undefined)S.qFork[q.id]=i;T.forkOpen=0;SC=null;nextScene();note('⚖',`${q.name} : ${o[0]}`);
    q11Next(q);
  });
}

