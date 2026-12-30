/* interface/confort.js — bilan, raccourcis, accessibilité, infobulles */
'use strict';
/* ---- #18 run summary ---- */
const runSnap=()=>({t:S.time,clicks:S.clicks,boss:S.bossWins,perfect:S.perfect,orbs:S.orbs,ct:S.contracts,crits:S.crits,squash:S.squash});
function runSummary(){
  const a=S.rs0||runSnap();
  return`<div class="stats" style="margin-bottom:8px">Durée du run<span>${dur(S.time-a.t)}</span><br>Gagné ce run<span>${$f(S.run)}</span><br>Clics<span>${fmt(S.clicks-a.clicks)}</span><br>Critiques<span>${S.crits-a.crits}</span><br>PARFAITS<span>${S.perfect-a.perfect}</span><br>Bonus attrapés<span>${S.orbs-a.orbs}</span><br>Contrats<span>${S.contracts-a.ct}</span><br>Boss vaincus<span>${S.bossWins-a.boss}</span><br>Meilleur combo<span>${(TIERS[T.runTier||0][1]||'—')}</span></div>
  <div class="chart"><h5>REVENUS $/S · CE RUN (ÉCHELLE LOG)</h5><canvas id="chT"></canvas><div class="tip"></div></div>`;
}

/* ---- #19 shortcuts ---- */
function bestBuy(){
  const base=steadyIncome();let best=null;
  for(const [u,i] of hwItems()){if(S.chapter<u.ch||u.id==='cluster'||upLvl(u,i)>=(u.max??1e9))continue;const c=upCost(u,i,upLvl(u,i));if(c>S.money)continue;const g=gainOf(u,i,base);const sc=g>0?g/c:-c;if(!best||sc>best[2])best=[u,i,sc]}
  calc();if(!best){sfx('no');return}const m=S.mode;S.mode=1;buy(best[0],best[1]);S.mode=m;floats.push({x:W/2,y:H*.15,t:'⌨ '+best[0].name,life:.8,c:'#3dffa0',s:12});
}
const TABS=()=>[...document.querySelectorAll('.tabs:not(.sous) .tab')].filter(t=>t.style.display!=='none');
function shortcut(e){
  const k=e.key.toLowerCase();
  if(k==='escape'){if(SC&&!SC.waiting)$('#scSkip').click();else closeModal();return true}
  if($('#modal').classList.contains('on'))return false;
  if(k==='b'){bestBuy();return true}
  if(k==='g'){const i=S.cl.findIndex((c,i)=>gvPlein(i)&&S.money>=gvCost(i));if(i>=0)gvChoix(i);else sfx('no');return true}
  if(k==='m'){const b=[...document.querySelectorAll('.mode button')],n=b.findIndex(x=>+x.dataset.m===S.mode);b[(n+1)%b.length].click();return true}
  if(e.key==='Tab'){e.preventDefault();const t=TABS(),n=t.findIndex(x=>x.classList.contains('on'));t[(n+(e.shiftKey?t.length-1:1))%t.length].click();return true}
  if(k==='s'){$('#bStats').click();return true}
  if(k==='o'){$('#bSet').click();return true}
  if(k==='n'){$('#bBell').click();return true}
  if(k==='p'){togglePause();return true}
  if(k==='f'){toggleFull();return true}
  if(k==='t'){arbreOuvre();return true}
  if(k==='j'){document.querySelector('.tab[data-t=log]').click();return true}
  if(k==='k'){openMarket();return true}
  if(k==='c'&&T.offers){pickOffer(1);return true}
  if(k==='v'){if(S.v9.th.length)replay(S.v9.th.length-1);return true}
  if(k==='h'||k==='?'){modal(`<h2>⌨ RACCOURCIS</h2><div class="stats">ESPACE<span>cliquer sur la puce</span><br>1 · 2 · 3 · 4<span>compétences</span><br>B<span>acheter le meilleur achat</span><br>G<span>regraver un cluster plein</span><br>M<span>mode d'achat x1 / x10 / MAX</span><br>TAB / MAJ+TAB<span>onglet suivant / précédent</span><br>S<span>statistiques</span><br>O<span>options</span><br>N<span>notifications</span><br>ÉCHAP<span>fermer / passer</span><br>1 à 6<span>compétences (selon le chapitre)</span><br>P<span>pause</span><br>F<span>plein écran</span><br>T · J<span>arbre des talents · journal</span><br>K<span>marché de Lina</span><br>C<span>accepter le contrat NORMAL</span><br>V<span>revoir la dernière scène</span><br>Maintenir le clic<span>décharge</span><br>H<span>cette aide</span></div><div class="row" style="margin-top:12px"><button class="bigbtn n" onclick="closeModal()">FERMER</button></div>`);return true}
  return false;
}

/* ---- #20 accessibility ---- */
const CB_COL=['#56b4e9','#e69f00','#f0e442','#cc79a7'];
function applyA11y(){document.body.classList.toggle('cb',!!S.cb);document.documentElement.style.setProperty('--z',S.fs||1);applySkin()}

/* ---- #17 tooltips for buffs ---- */
const BUFF_TXT={income:'revenus',demand:'demande',click:'clics',cool:'refroidissement',heat:'chaleur',crit:'chance de critique',clock:'vitesse',storm:'clics auto/s'};
const buffDesc=b=>Object.keys(BUFF_TXT).filter(k=>b[k]!==undefined).map(k=>BUFF_TXT[k]+(k==='storm'?' '+b[k]:' x'+b[k])).join(' · ');

const fanR=()=>W<760?17:27,fanPos=()=>W<600?[[W-24,H*.73],[W-60,H*.73]]:W<760?[[W-28,H-70],[W-66,H-70]]:[[W-41,H-62],[W-101,H-62]];
/* ---- #9 hidden-achievement trackers & #2 zone timer (called every second) ---- */
function tickSecrets(){
  const h=new Date().getHours();if(h>=2&&h<5)S.flags.night=1;
  if(S.life>1000&&S.time-T.lastBuy>600)S.flags.zen=1;
  if(D.zone){T.zoneT=(T.zoneT||0)+1;if(T.zoneT>=60)S.flags.zone=1;if(!S.flags.t_zone){S.flags.t_zone=1;say('BRUNO',"72 à 80°C : la ZONE CRITIQUE. La puce y tourne 15% plus vite. Au-delà, elle se bride. Joue sur le fil !")}}else T.zoneT=0;
  if((S.chipName||'').trim().toUpperCase()==='KRELL')S.flags.traitor=1;
  tickV5s();tickSPstory();tickRpg();tickV8();tickV9();tickV10();
}

