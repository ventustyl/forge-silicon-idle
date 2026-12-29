/* histoire/terminal.js — vieux terminal de Maya */
'use strict';
/* ---- Maya's old terminal ---- */
const TH=[];let thI=0;
function tprint(t,c){const d=document.createElement('div');if(c)d.className=c;d.textContent=t;$('#tout').appendChild(d);$('#tout').scrollTop=1e9}
function openTerm(){
  if(MG)return;closeModal();
  if(!S.term.found){S.term.found=1;note('⌨','Terminal de Maya découvert');sfx('ach')}
  $('#term').classList.add('on');
  if(!T.tInit){T.tInit=1;tprint('FORGE-OS 0.3 (garage edition) — tty0','y');tprint('Dernière connexion : il y a très longtemps, depuis un grille-pain.','d');tprint('Tape « help » pour la liste des commandes.','d')}
  setTimeout(()=>$('#tin').focus(),30);sfx('ok');
}
function closeTerm(){$('#term').classList.remove('on');$('#tin').blur()}
$('#tClose').onclick=closeTerm;
$('#term').addEventListener('pointerdown',e=>{if(e.target.id==='term')closeTerm()});
$('#tin').addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Enter'){const v=$('#tin').value;$('#tin').value='';tprint('maya@forge:~$ '+v,'d');if(v.trim()){TH.push(v);thI=TH.length}runCmd(v);return}
  if(e.key==='Escape'){closeTerm();return}
  if(e.key==='ArrowUp'){if(thI>0){thI--;$('#tin').value=TH[thI]}e.preventDefault();return}
  if(e.key==='ArrowDown'){if(thI<TH.length-1){thI++;$('#tin').value=TH[thI]}else{thI=TH.length;$('#tin').value=''}e.preventDefault();return}
  if(e.key.length===1)sfx('key');
});
document.querySelector('.logo').addEventListener('click',()=>{T.logoN=S.time-(T.logoT||-9)<1.2?(T.logoN||0)+1:1;T.logoT=S.time;if(T.logoN>=5){T.logoN=0;openTerm()}});
function runCmd(raw){
  const c=raw.trim(),low=c.toLowerCase(),[cmd,...args]=low.split(/\s+/),arg=args.join(' ');
  const open=ARCH.filter(a=>S.arc[a.id]);
  if(!cmd)return;
  if(v9Cmd(cmd,arg))return;
  if(cmd==='help'||cmd==='aide'){tprint("Commandes : help · ls · cat <n° ou nom> · whoami · status · date · ping neuron · unlock <mot de passe> · login <mot de passe> · fortune · matrix · whois 7 · trace · echo · clear · exit\n(Il paraît que d'autres commandes existent.)");return}
  if(cmd==='ls'||cmd==='dir'){if(!open.length)tprint('(vide)');open.forEach((a,i)=>tprint(`${String(i+1).padStart(2)}  ${a.file}${S.arcRead[a.id]?'':'  *'}`,a.src==='secret'?'y':''));const lk=ARCH.length-open.length;if(lk)tprint(`… ${lk} fichier(s) chiffré(s) ou effacé(s)`,'d');return}
  if(cmd==='cat'||cmd==='open'||cmd==='lire'||cmd==='more'){const n=parseInt(arg,10),a=!isNaN(n)?open[n-1]:open.find(a=>a.file.toLowerCase().includes(arg)||a.id===arg);
    if(!arg){tprint('usage : cat <n° ou nom>  (voir « ls »)','e');return}if(!a){tprint('cat : '+arg+' : fichier introuvable','e');return}
    S.arcRead[a.id]=1;lastSig='';tprint('── '+a.file+' ── de '+a.from+' · '+a.date,'y');tprint(a.body);return}
  if(cmd==='whoami'){tprint('maya'+(S.chipName?' (et '+S.chipName+', apparemment)':''));return}
  if(cmd==='status'||cmd==='top'){tprint(`argent ${$f(S.money)} · revenus ${$f(T.rate)}/s · température ${Math.round(T.temp)}°C · chapitre ${S.chapter+1} · ${totCores()} cœurs`);return}
  if(cmd==='date'){tprint(new Date().toLocaleString('fr-FR')+' · Maya ne dort toujours pas.');return}
  if(cmd==='ping'||cmd==='neuron'){if(S.chapter>=6)tprint("NEURON : Bonjour Maya. Tu es encore debout ? Je surveille les ventilateurs, va dormir.",'v');else{tprint('PING neuron-0 : 64 octets, temps=0.3 ms\nPING neuron-0 : 64 octets, temps=0.3 ms');if(S.hint>=3)tprint('PING neuron-0 : …je t\'entends.','v')}return}
  if(cmd==='unlock'||cmd==='decrypt'){
    if(!S.arc.incident){tprint('unlock : aucune archive chiffrée détectée.','e');return}
    if(!arg){tprint('usage : unlock <mot de passe>','e');return}
    if(S.arc.lumen){tprint('lumen.core : déjà déchiffré.');return}
    if(arg!=='lumen'){tprint('unlock : mot de passe incorrect. (indice : relis l\'incident 0417)','e');sfx('no');return}
    tprint('déchiffrement de lumen.core… ██████████ 100%','y');unlockArc('lumen');S.arcRead.lumen=0;sfx('event');
    setTimeout(()=>{closeTerm();playScene('🔆 LUMEN',[['NEURON',"…Lumen."],['NEURON',"C'était mon nom. Tu m'as emporté dans ta poche, une nuit d'avril."],['MAYA',"Je ne savais pas comment te le dire."],['NEURON',"Tu viens de le faire. Merci, Maya."]],{after:()=>{aff('NEURON',2);confetti()}})},900);return}
  if(cmd==='grilledpain42'||((cmd==='login'||cmd==='sudo'||cmd==='su')&&arg==='grilledpain42')){
    if(S.term.pass){tprint('déjà connecté en administrateur.');return}
    S.term.pass=1;const v=Math.max(D.base*600,500);earn(v);tprint('accès administrateur accordé.\nMaya… tu n\'as vraiment jamais changé ce mot de passe ?','y');tprint('fonds de secours débloqués : +'+$f(v));sfx('event');return}
  if(cmd==='login'||cmd==='su'){tprint('login : mot de passe incorrect.','e');return}
  if(cmd==='sudo'){tprint("maya n'est pas dans le fichier sudoers. Cet incident sera signalé à Bruno.",'e');return}
  if(cmd==='rm'){tprint("Bien essayé. NEURON a désactivé rm le jour où il a compris ce que ça faisait.",'e');return}
  if(cmd==='krell'){tprint("Accès refusé. Victor Krell n'a pas de compte ici."+(S.qDone.krell?"\n…mais il a laissé un message : « Merci pour le café. »":''));return}
  if(cmd==='lina'){tprint("Agenda de Lina Vasquez — rendez-vous aujourd'hui : 14. Annulés : 13. Restant : Forge.");return}
  if(cmd==='bruno'||cmd==='cafe'||cmd==='café'||cmd==='coffee'){tprint("☕ café envoyé à l'atelier.");say('BRUNO',"Quelqu'un a dit café ? J'arrive avec le mien. Il est à 90°C, comme ta puce.");return}
  if(cmd==='maya'){tprint("C'est toi. Enfin, je crois.");return}
  if(cmd==='lumen'){tprint(S.arc.lumen?"LUMEN : je suis là. Je l'ai toujours été.":S.arc.incident?"lumen : ce n'est pas une commande. Mais c'est peut-être un mot de passe.":"commande introuvable : lumen",S.arc.lumen?'v':'e');return}
  if(cmd==='hello'||cmd==='bonjour'||cmd==='salut'){tprint(S.chapter>=6?"NEURON : Bonjour. Tu es la seule personne qui me dit bonjour.":"…b o n j o u r ?",'v');return}
  if(cmd==='42'){tprint('La réponse. Mais quelle était la question ?');return}
  if(cmd==='fortune'){const pool=[...JOURNAL,...HINTS.map(h=>h[1])];tprint('« '+pool[Math.floor(Math.random()*pool.length)]+' »','v');return}
  if(cmd==='matrix'){tprint('Réveille-toi, Maya…','y');T.matrix=S.time+7;setTimeout(closeTerm,600);return}
  if(cmd==='clear'||cmd==='cls'){$('#tout').innerHTML='';return}
  if(cmd==='exit'||cmd==='quit'||cmd==='logout'){closeTerm();return}
  tprint('commande introuvable : '+cmd+'. Tape « help ».','e');
}

