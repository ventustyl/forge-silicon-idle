/* jeu/succes-prestige.js — succès, tape-out, Éveil */
'use strict';
/* ================= ACHIEVEMENTS ================= */
function checkAch(){
  checkCodex();
  for(const a of ACH)if(!S.ach[a[0]]&&a[4]()){S.ach[a[0]]=1;note('🏆',a[2]+' — '+a[3]);say('ACH',`<b>${a[1]} ${a[2]}</b> — ${a[3]} · +2% revenus`);sfx('ach');dot('ach',1)}
}

/* ================= PRESTIGE ================= */
// run challenges: a handicap for the next run, wafers x2 at the tape-out that ends it
const CHAL={'':['Aucun','Run normal'],noclick:['Sans les mains','Clics manuels désactivés'],hot:['Canicule','Chaleur x2'],thin:['Fibre coupée','Demande x0.5'],nocl:['Monolithe','Un seul cluster, aucun nouveau die'],rush:['Contre la montre','Tape-out en moins de 20 min, sinon défi perdu']};
function tapeout(){
  const w=waferGain();if(w<1)return;const ww=Math.round((w+(S.choice.army==='b'?1:0))*(S.chal?2:1)*v10Waf()*tmul('waf')*(ascR(7)?1.5:1));let pick='';
  modal(`<h2 style="color:var(--violet)">◈ TAPE-OUT</h2><p>On grave une nouvelle génération de NEURON. Argent, matériel et clusters repartent de zéro.<br>Tu gagnes <b style="color:var(--violet)">${ww} wafers</b>${S.chal?' (x2 : défi « '+CHAL[S.chal][0]+' » réussi !)':''}.</p>
  ${runSummary()}<h5 style="font-size:12px;letter-spacing:.2em;color:var(--dim);margin-bottom:8px">DÉFI POUR LE PROCHAIN RUN · WAFERS x2 AU TAPE-OUT SUIVANT</h5>
  <div class="skins" id="chals">${Object.entries(CHAL).map(([k,c])=>`<button class="skin ${k===''?'on':''}" data-ch="${k}"><b style="display:block;font-size:12.5px">${S.chalDone[k]?'✔ ':''}${c[0]}</b>${c[1]}</button>`).join('')}</div>
  <div class="row"><button class="bigbtn" id="tY">GRAVER</button><button class="bigbtn n" onclick="closeModal()">PAS ENCORE</button></div>`);
  requestAnimationFrame(()=>drawChart('chT',S.rh.p.slice(),S.rh.s,true));
  $('#chals').querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{pick=b.dataset.ch;$('#chals').querySelectorAll('[data-ch]').forEach(x=>x.classList.toggle('on',x===b));sfx('tick')});
  $('#tY').onclick=()=>{
    if(S.chal){S.chalDone[S.chal]=1;say('LINA',`Défi « ${CHAL[S.chal][0]} » réussi. Mes actionnaires adorent les gens qui se compliquent la vie… et gagnent quand même.`)}
    statRun('t',ww);S.wafers+=ww;S.waferLife+=ww;S.rpg.tp=tapes()+1;S.tapeouts++;S.chal=pick;journalEntry();v8Chip();
    resetRun();addBuff({id:'relance',label:'🚀 RELANCE x10',income:10,dur:90});if(pick)say('BRUNO',`Défi « ${CHAL[pick][0]} » activé : ${CHAL[pick][1].toLowerCase()}. T'es complètement maso. J'adore.`);
    closeModal();banner('NEURON GEN '+(S.tapeouts+1),'#b48cff');confetti();sfx('event');shake();
    say('MAYA',`Génération ${S.tapeouts+1} gravée. Plus fine, plus rapide. On recommence — en mieux.`);calc();renderShop(true);save();
  };
}

function resetRun(){
  statSources();
  S.rs0=runSnap();T.runTier=0;S.v8.rec=0;
  S.money=R('seed')?100*10**R('seed'):0;S.run=0;S.src={pipe:0,click:0};S.chalT=S.time;S.lv=fresh().lv;S.cl=baseClusters();S.missions=[];S.rh={s:10,p:[],acc:0};
  T.queue=0;T.temp=22;T.bugs=[];T.cd={};T.raid=null;foes.length=0;parts.length=0;T.seen=[];T.hist=[];
}
function awaken(){
  const g=synGain();if(g<1)return;
  modal(`<h2 style="color:#ff4d9e">✦ ÉVEIL</h2><p>NEURON va se réécrire. Tu perds wafers, tape-outs, R&D et matériel.<br>Tu gagnes <b style="color:#ff4d9e">${g} Synapses</b> : revenus x${1+S.syn} → <b>x${1+S.syn+g}</b>, et de nouveaux paliers.</p>
  <div class="row"><button class="bigbtn p" id="aY">S'ÉVEILLER</button><button class="bigbtn n" onclick="closeModal()">PAS ENCORE</button></div>`);
  $('#aY').onclick=()=>{
    statRun('e',g);S.syn+=g;S.wafers=0;S.waferLife=0;S.v13.wl0=0;S.tapeouts=0;S.res=S.syn>=1?{autobuy:1}:{};resetRun();
    closeModal();banner('ÉVEIL · '+S.syn+' ✦','#ff4d9e');confetti();confetti();sfx('event');shake();
    awakeStory();calc();renderShop(true);save();
  };
}

