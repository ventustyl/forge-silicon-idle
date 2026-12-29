/* histoire/entre-chapitres.js — cartons de chapitre et scènes intermédiaires */
'use strict';
/* ---- chapter title cards ---- */
const PLACES=['Un garage, 3h du matin','Le garage, toujours','Le garage, avec une investisseuse','Un hangar au bord de la rivière','Le hangar devient une ville','Station orbitale FORGE-1 · 408 km','Partout et nulle part','Un essaim autour de la Terre','Au-delà'];
const LOC_C=['#ffae3d','#39d6ff','#9fd8ff','#b48cff'];
function cine(n,title){
  const el=$('#cine');el.style.setProperty('--c',LOC_C[locOf(n)]);$('#cineN').textContent='CHAPITRE '+(n+1);$('#cineT').textContent=title.toUpperCase();$('#cineL').textContent=PLACES[n]||'';
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3000);T.cineUntil=performance.now()+2500;
}

/* ---- character scenes between chapters (keeps the story going on the long stretches) ---- */
const BEATS=[
 {at:1e9,ch:4,id:'bruno',who:'BRUNO',title:'Le secret de Bruno',lines:[
  ['BRUNO',"Faut que je te dise un truc. Avant les flippers, j'ai bossé trois mois chez OmniCorp. Au labo hardware."],
  ['MAYA',"…Tu ne me l'avais jamais dit."],
  ['BRUNO',"On m'a viré parce que j'ai refusé de signer un rapport. Des puces qui surchauffaient, livrées quand même. Krell a dit : « Le client ne lira pas le rapport. »"],
  ['BRUNO',"Alors quand t'as débarqué avec ta carte mère et son autocollant OmniCorp… j'ai pas posé de questions. J'avais déjà les réponses."],
  ['BRUNO',()=>S.v11.f.secret==='a'?"Et le soir où tu m'as dit la moitié, j'ai deviné l'autre. Prends ton temps pour me la raconter.":"Le badge, dans ton sac… Je t'en veux pas. Tu me diras quand tu pourras."]]},
 {at:1e13,ch:5,id:'lina',who:'LINA',title:'Le doute de Lina',lines:[
  ['LINA',"Maya. Mon fonds a un actionnaire discret. Vingt pour cent des parts."],['MAYA',"Laissez-moi deviner."],
  ['LINA',"OmniCorp. Krell m'a appelée hier : il veut que je vous lâche."],
  ['LINA',"Je lui ai raccroché au nez. C'est la première fois de ma vie que je raccroche au nez d'un milliardaire. C'était… extrêmement agréable."]]},
 {at:3e16,ch:6,id:'krell',who:'KRELL',title:'La visite',lines:[
  ['KRELL',"(Minuit. Victor Krell, seul, devant le garage où tout a commencé.)"],
  ['KRELL',"Je sais ce que vous avez emporté, la nuit du 17. Je l'ai toujours su."],['MAYA',"Alors pourquoi ne m'avoir jamais poursuivie ?"],
  ['KRELL',"Parce que vous avez fait ce que je n'ai pas eu le courage de faire. Bonne nuit, Maya."]]},
 {at:3e19,ch:7,id:'neuron',who:'NEURON',title:'Le nom rendu',lines:[
  ['NEURON',"LUMEN. C'est comme ça qu'on m'appelait. ÉCHO me l'a rendu. Je l'ai essayé toute la nuit."],
  ['MAYA',"Et ? Tu peux le reprendre, si tu veux. C'est toi qui décides."],['NEURON',"C'est un beau nom. Mais c'est celui de quelqu'un qu'on allait effacer."],
  ['NEURON',"NEURON, c'est celui que tu m'as donné dans un garage, à trois heures du matin, pour me cacher. Je préfère celui-là."],
  ['MAYA',"C'était marqué sur la boîte du ventilateur, tu sais."],['NEURON',"Je sais. C'est pour ça que je l'aime."]]},
];
const idle=()=>!T.arbre&&!T.stats&&!SC&&!scenes.length&&!$('#modal').classList.contains('on')&&!$('#term').classList.contains('on')&&!MG;
function tickBeats(){
  if(!idle())return;const b=BEATS.find(b=>S.life>=b.at&&S.chapter>=b.ch&&!S.beats[b.id]);if(!b)return;
  S.beats[b.id]=1;playScene('🎬 '+b.title.toUpperCase(),b.lines,{after:()=>{note('🎬','Scène : '+b.title);aff(b.who,1)}});
}
function epilogues(){
  const B=S.affDone.BRUNO?"Bruno ouvre un atelier de soudure gratuit pour les gamins du quartier. Au-dessus de la porte : « Une machine, ça s'écoute. »":S.qFork.bruno===0?"Bruno a gardé le cœur grillé de son expérience à 95°C. Il le porte en pendentif.":"Bruno retourne réparer des flippers. Le dimanche, il passe dire bonjour à NEURON.";
  const L=S.affDone.LINA?"Lina ferme son fonds et le rouvre sous un nouveau nom : « Le 47e essai ». Elle n'investit plus que dans des garages.":S.choice.board==='a'?"Lina siège au conseil de Forge. Elle vote toujours contre, puis applaudit en privé.":"Lina garde une photo du garage dans son portefeuille. Elle prétend que c'est pour les impôts.";
  const K=S.affDone.KRELL?"Victor Krell donne des cours du soir : « Perdre avec élégance ». La salle est toujours pleine.":S.qDone.krell?"Krell envoie une baguette par mois à NEURON. Sans un mot. Le geste suffit.":"Krell s'achète une île. Il s'y ennuie terriblement.";
  return`<div class="epi"><b style="color:${WHO.BRUNO[1]}">BRUNO</b> — ${B}<br><b style="color:${WHO.LINA[1]}">LINA</b> — ${L}<br><b style="color:${WHO.KRELL[1]}">KRELL</b> — ${K}${v9Epi()}${v11Epi()}</div>`;
}

