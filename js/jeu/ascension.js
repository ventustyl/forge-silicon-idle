/* jeu/ascension.js — paliers d'ascension : runs à part, avec contraintes, après la fin */
'use strict';
/* S.v13.asc = {n palier en cours (0 = aucun), max record, t0 début, best temps par palier, sv run normal mis de côté}
   Pendant un palier, Synapses et wafers ne comptent pas : tout le monde part du même niveau. Quitter ne coûte rien. */
const AMOD={
 heat:['CANICULE','🔥','Chaleur',1.6],req:['FIBRE COUPÉE','⇅','Demande',.4],cost:['PÉNURIE','▦','Prix du matériel',4],
 psu:['RATIONNEMENT','⚡','Alimentation',.4],click:['MAINS LIÉES','👆','Clics',.1],inc:['CRISE','$','Revenus',.4]};
const AREC=['Une regravure laisse 4 cœurs au lieu de 1','Éveils : +25% de Synapses','Apparence de puce « Ascension »','Chaque run démarre avec 3 clusters','Regravure automatique (onglet MATÉRIEL)','Compétences : -15% de recharge','Tape-outs : +50% de wafers','Regravures : prix ÷2','Contrats : +50% de récompense','Tous les revenus x2, et le titre « Maître fondeur »'];
const asc=()=>S.v13.asc;
const ascR=n=>asc().max>=n;
const ascOuvert=()=>asc().max>0||asc().n>0||S.chapter>=8&&(!!S.ends.vraie||S.syn>0);
const ascInc=()=>(1+.1*asc().max)*(ascR(10)?2:1);
const ascBut=n=>1e18*40**(n-1);
// contraintes du palier n : 1, puis 2, 3 et 4 à la fois, de plus en plus fortes
function ascMods(n){const K=Object.keys(AMOD),nb=n<4?1:n<9?2:n<16?3:4,p=Math.floor((n-1)/6),pas=p%2?5:1,f=1+.15*p;
  return Array.from({length:nb},(_,j)=>{const k=K[(n-1+j*pas)%6];return[k,AMOD[k][3]**f]})}
function ascM(k){if(!asc().n)return 1;const m=ascMods(asc().n).find(x=>x[0]===k);return m?m[1]:1}
// Synapses et wafers : multiplicateurs de revenus (neutres pendant un palier)
const WAF_S=1e6; // au-delà, chaque wafer de plus rapporte de moins en moins
const wafDoux=w=>w<=WAF_S?w:WAF_S*(w/WAF_S)**.4;
const wafMul=()=>asc().n?1:1+.05*Math.max(S.v13.wl0||0,wafDoux(S.waferLife)); // wl0 : wafers d'avant la V13, jamais dévalués
const synMul=()=>asc().n?1:1+S.syn;
const synDoux=g=>g<=25?g:25*(1+Math.log(g/25))**1.5;
const ascTxt=n=>ascMods(n).map(([k,v])=>`<span class="asc-m">${AMOD[k][1]} ${AMOD[k][0]}<small>${AMOD[k][2]} x${v>=10?v.toFixed(0):+v.toPrecision(2)}</small></span>`).join('');
const ascPrix=n=>(AREC[n-1]?AREC[n-1]+' · t':'T')+'ous les revenus +10%';
const ASC_K=['money','run','src','chalT','chal','lv','cl','missions','rh','rs0'];
function ascRun(){T.queue=0;T.temp=22;T.bugs=[];T.cd={};T.raid=null;foes.length=0;parts.length=0;T.seen=[];T.hist=[];T.runTier=0;T.rate=0;T.earnAcc=0;T.shown=S.money;T.buffs=T.buffs.filter(b=>b.id!=='relance')}
function ascGo(){
  const a=asc();if(a.n||!ascOuvert())return;const n=a.max+1,sv={};for(const k of ASC_K)sv[k]=S[k];
  a.sv=JSON.parse(JSON.stringify(sv));a.n=n;a.t0=S.time;
  S.chal='';S.rs0=runSnap();S.money=R('seed')?100*10**R('seed'):0;S.run=0;S.src={pipe:0,click:0};S.lv=fresh().lv;S.cl=baseClusters();S.missions=[];S.rh={s:10,p:[],acc:0};ascRun();
  banner('PALIER '+n,'#7fe0ff');sfx('cine');shake();if(!S.flags.t_asc){S.flags.t_asc=1;say('NEURON',"Je mets nos souvenirs de côté, Maya. Ni Synapses, ni wafers. Seulement ce que nous savons faire.")}
  calc();renderShop(true);save()}
function ascFin(ok){
  const a=asc();if(!a.n)return;const n=a.n,t=S.time-a.t0;statSources();if(ok)statRun('a',n);
  Object.assign(S,a.sv);if(S.rs0)S.rs0={...S.rs0,t:S.rs0.t+t};S.chalT+=t;a.sv=null;a.n=0;ascRun();
  if(ok){a.max=Math.max(a.max,n);a.best[n]=t;gainXp(120+30*Math.min(n,20),'ascension');applySkin();confetti();confetti();sfx('event');note('⛰',`Palier ${n} réussi en ${dur(t)}`);
    modal(`<h2 style="color:#7fe0ff">⛰ PALIER ${n} RÉUSSI</h2><p>En ${dur(t)}. Ton run normal t'attend, exactement où tu l'avais laissé.</p><p><b style="color:var(--gold)">${ascPrix(n)}</b></p><div class="row"><button class="bigbtn" onclick="closeModal()">CONTINUER</button></div>`)}
  else banner('PALIER QUITTÉ','#8299a0');
  calc();renderShop(true);save()}
function ascBloc(){
  if(!ascOuvert())return'';const a=asc(),n=a.n||a.max+1;
  return`<div class="prest asc"><h3>⛰ ASCENSION · PALIER ${n}</h3><p>${a.n?'Palier en cours. Tape-out et Éveil reviennent avec ton run normal.':'Un run à part, avec contraintes. Synapses et wafers n\'y comptent pas ; talents, R&D et finesses, si. Ton run actuel est mis de côté, et tu peux quitter sans rien perdre.'}</p>
  <div class="asc-l">${ascTxt(n)}</div><p>Objectif : gagner <b style="color:#7fe0ff">${$f(ascBut(n))}</b> dans ce run<br>Récompense : <b style="color:var(--gold)">${ascPrix(n)}</b></p>
  <button class="bigbtn ${a.n?'n':'c'}" id="bAsc">${a.n?'QUITTER LE PALIER':'TENTER LE PALIER '+n}</button>
  <p class="asc-r">${a.max?`Record : palier ${a.max}, réussi en ${dur(a.best[a.max]||0)}`:'Aucun palier réussi pour l\'instant'}</p></div>`}
// panneau « À faire »
function ascTodo(){const a=asc(),el=$('#gAsc');el.style.display=a.n?'':'none';if(!a.n)return;
  const b=ascBut(a.n);$('#ascT').textContent=`⛰ PALIER ${a.n}`;$('#ascM').textContent=ascMods(a.n).map(m=>AMOD[m[0]][0]).join(' · ');$('#bAscP').style.width=clamp(Math.log10(Math.max(1,S.run))/Math.log10(b)*100,0,100)+'%';$('#ascV').textContent=$f(S.run)+' / '+$f(b)}
// une fois par seconde
function tickAsc(){
  if(asc().n&&S.run>=ascBut(asc().n)&&!T.raid&&!SC)ascFin(true);
  if(!S.flags.t_ascO&&ascOuvert()&&idle()&&!asc().n){S.flags.t_ascO=1;say('NEURON',"L'histoire est écrite. Mais je me demande jusqu'où nous irions sans nos acquis. Onglet R&D : ASCENSION.");note('⛰','Ascension disponible : onglet R&D')}}
function tickV13(){tickGv();tickAsc()}
SKINS.asc={n:'Ascension',c:['#7fe0ff','#a9f0ff','#ffffff','#ffe08a'],ok:()=>ascR(3),how:'Palier 3'};
ACH.push(['asc1','⛰','Sans filet',"Réussir un palier d'ascension",()=>asc().max>=1],['asc5','🏔','Camp de base',"Réussir le palier 5",()=>asc().max>=5],['asc10','🌠','Maître fondeur','Réussir le palier 10',()=>asc().max>=10]);
