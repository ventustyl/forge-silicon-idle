/* interface/affichage.js — HUD, boutique, onglets */
'use strict';
/* ================= UI ================= */
let lastSig='';
// Point rouge = une action attend le joueur (HISTOIRE, R&D, TALENTS : voir pastilles ; MONDE : moteur.js).
// Dans COLLECTION, une simple marque discrète signale du nouveau.
const SOUS=['ach','codex','log','arc'];
function dot(t,on){if(T.vu[t]){if(!on)T.vu[t]=null;return}const b=document.querySelector(`.tab[data-t=${t}] .dot`);if(b)b.classList.toggle('on',!!on)}
T.vu={story:new Set(),tal:new Set(),rd:new Set()};
function pastilles(){
  const n=ptsFree(),A={
    story:[...act11().filter(([q,r])=>q.steps[r.s].talk||q.steps[r.s].fork).map(([q,r])=>q.id+r.s),...side11().filter(q=>avail11(q)&&S.v11.off[q.id]).map(q=>q.id)],
    tal:n>0&&TAL.some(talCan)?Array.from({length:Math.min(n,99)},(_,k)=>k):[],
    rd:RD.some(r=>R(r.id)<r.max&&!rdReq(r)&&S.wafers>=rdCost(r))?['w']:[]};
  for(const t in A){const vu=T.vu[t],ici=T.tab===t||!vu; // onglet ouvert, ou vu à l'instant
    T.vu[t]=new Set(ici?A[t]:A[t].filter(x=>vu.has(x)));
    document.querySelector(`.tab[data-t=${t}] .dot`).classList.toggle('on',A[t].some(x=>!T.vu[t].has(x)))}
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{let t=b.dataset.t;if(t==='col')t=S.v12.col==='arc'&&!Object.keys(S.arc).length?'ach':S.v12.col;const sous=SOUS.includes(t);if(sous)S.v12.col=t;T.tab=t;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.dataset.t===t||sous&&x.dataset.t==='col'));$('#sousTabs').style.display=sous?'':'none';dot(t,0);if(T.vu[t]!==undefined)pastilles();$('#modeBar').style.display=T.tab==='hw'?'':'none';renderShop(true);sfx('tick')});
document.querySelectorAll('.mode button').forEach(b=>b.onclick=()=>{S.mode=+b.dataset.m;document.querySelectorAll('.mode button').forEach(x=>x.classList.toggle('on',x===b));renderShop(true)});
document.querySelectorAll('.mode button').forEach(x=>x.classList.toggle('on',+x.dataset.m===S.mode));

function hwItems(){
  const out=[];
  for(const u of UP){
    if(u.per)S.cl.forEach((c,i)=>out.push([u,i]));
    else out.push([u,0]);
  }
  return out;
}
// onboarding: highlight the one card a new player should buy next (only during the first steps)
function guideTarget(){
  const r=S.v11.act.m0;if(S.tapeouts||S.syn||S.clicks<3)return null;
  return(r?r.s<2:!S.qDone.m0)&&totCores()<2?'cores:0':null; // la première quête demande un 2e cœur ; ensuite, seul MEILLEUR ACHAT conseille
}
function renderShop(force){
  if(T.tab==='world'){renderWorld(force);return}if(T.tab==='story'){renderStory(force);return}
  const L=$('#list');
  const sig=T.tab+(T.tab==='hw'?gvSig():'')+S.chapter+'|'+S.cl.length+'|'+S.mode+'|'+(T.tab==='log'?S.log.length:'')+(T.tab==='ach'?achCount():'')+(T.tab==='codex'?S.v9.th.length+'/'+Object.keys(S.codex).length+JSON.stringify(S.aff)+S.njournal.length:'')+(T.tab==='rd'?JSON.stringify(S.res)+S.wafers+S.autoOn+S.syn+synGain()+waferGain()+asc().n+'/'+asc().max+ascOuvert():'')+(T.tab==='arc'?Object.keys(S.arc).length+'/'+Object.keys(S.arcRead).length:'')+(T.tab==='tal'?JSON.stringify(S.rpg.tal)+ptsFree()+S.rpg.lv+JSON.stringify(S.rpg.car)+RINGS.map(r=>+r.ok()).join(''):'');
  if(force||sig!==lastSig){
    lastSig=sig;let h='';
    if(T.tab==='hw'){
      h+=gvCartes();
      for(const [u,i] of hwItems()){
        const lock=S.chapter<u.ch;
        if(lock&&S.chapter<u.ch-1)continue;
        const tag=u.per?`<span class="tag" style="color:${CL_COL[i]}">C${i+1}·${ty(i).n}${gvF(i)?'·'+gvNom(gvF(i)):''}</span>`:'';
        h+=`<div class="card ${lock?'locked':''}" data-k="${u.id}:${i}"><div class="ic" style="${u.per?'color:'+CL_COL[i]:''}">${lock?'🔒':u.ic}</div>
        <div><div class="t">${tag}${u.name}</div><div class="d">${lock?'Débloqué au chapitre '+(u.ch+1):u.d}</div><div class="e"></div></div>
        <button class="buy" ${lock?'disabled':''}>—</button></div>`;
      }
    }else if(T.tab==='rd'){
      const w=waferGain();h+=ascBloc();
      if(asc().n);else if(S.chapter>=6||S.syn){const sg=synGain();
        h+=`<div class="prest syn"><h3>✦ ÉVEIL</h3><p>NEURON se réécrit lui-même. Wafers, tape-outs, R&D et matériel repartent de zéro.<br>Gain : <b style="color:#ff4d9e">${sg} Synapses</b> (tes wafers à vie, de moins en moins au-delà de 25)<br>Synapses : ${S.syn} → revenus x${1+S.syn}</p>
        <div style="font-size:12px;text-align:left;margin:0 0 10px;line-height:1.7">${SYN.map(([n,t])=>`<div style="color:${S.syn>=n?'#ff4d9e':'var(--dim)'}">${S.syn>=n?'✔':'○'} ${n} ✦ — ${t}</div>`).join('')}</div>
        <button class="bigbtn p" id="bAwake" ${sg<1?'disabled':''}>S'ÉVEILLER (+${sg} ✦)</button></div>`}
      h+=(asc().n?'':`<div class="prest"><h3>◈ TAPE-OUT</h3><p>Repars de zéro avec une nouvelle génération de puce.<br>Gain actuel : <b style="color:var(--violet)">${w} wafers</b> · prochain à ${$f(((w+1)**2)*1e6)} gagnés ce run.<br>Wafers à vie : ${S.waferLife} → revenus x${fmt(wafMul())}</p><button class="bigbtn" id="bTape" ${w<1?'disabled':''}>GRAVER (+${w} ◈)</button></div>`)+`<div class="section">RECHERCHE · ${S.wafers} ◈ DISPONIBLES</div>`+rdTree();
      BR.forEach(([bn,bc],b)=>{
        h+=`<div class="section br" style="--c:${bc}">▸ ${bn}</div><div class="branch" style="--c:${bc}">`;
        for(const r of RD.filter(x=>x.b===b)){
          const l=R(r.id),mx=l>=r.max,c=rdCost(r),q=!mx&&rdReq(r);
          h+=`<div class="card wafer ${q?'req':''}" data-r="${r.id}"><div class="ic">${q?'🔒':r.ic}</div><div><div class="t">${r.name} <span style="color:var(--dim)">${l}/${r.max}</span></div><div class="d">${q?'Requiert '+q.name+' niv. 2':r.d}</div></div>
          <button class="buy ${mx?'max':q?'':S.wafers>=c?'ok':''}">${mx?(r.id==='autobuy'?'RÉGLER':'MAX'):q?'VERROUILLÉ':c+' ◈'}</button></div>`;
        }
        h+='</div>';
      });
    }else if(T.tab==='codex'){
      const n=Object.keys(S.codex).length;
      h+=`<div class="section">AFFINITÉS · ♥ MAX = REVENUS +10 % (+4 % POUR LES NOUVEAUX)</div>`+AFF_WHO.concat(met11().map(c=>c[0]).filter(w=>AFF_SC[w]&&!AFF_WHO.includes(w))).map(w=>`<div class="affr"><span style="color:${WHO[w][1]}">${WHO[w][2]} ${WHO[w][3]}</span><div class="bar"><i style="width:${(S.aff[w]||0)*10}%;background:${WHO[w][1]}"></i></div><span>${S.affDone[w]?'♥':(S.aff[w]||0)+'/10'}</span></div>`).join('');
      if(S.njournal.length)h+=`<div class="section">📓 JOURNAL DE NEURON</div>`+S.njournal.slice().reverse().map(j=>`<div class="jn">${j}</div>`).join('');
      h+=v9Codex();h+=`<div class="section">${n} / ${CODEX.length} FICHES · ${Object.keys(S.ends).length}/${Object.keys(ENDS).length} FINS</div>`;
      for(const c of CODEX){const on=S.codex[c[0]];h+=`<div class="cdx ${on?'':'lock'}"><div class="ic">${on?c[1]:'🔒'}</div><div><div class="t">${on?c[2]:'???'}</div><div class="d">${on?c[3]:'Continue de jouer pour débloquer cette fiche.'}</div></div></div>`}
    }else if(T.tab==='tal'){
      h+=talTab();
    }else if(T.tab==='arc'){
      h+=arcList();
    }else if(T.tab==='ach'){
      h+=`<div class="section">${achCount()} / ${ACH.length} · +${achCount()*2}% REVENUS</div>`+MILES.map(m=>`<div class="ms ${achCount()>=m[0]?'on':''}">${achCount()>=m[0]?'✔':'○'} ${m[0]} succès — ${m[1]}</div>`).join('');
      for(const a of ACH){const got=S.ach[a[0]],hid=a[5]&&!got;h+=`<div class="ach ${got?'got':''}"><div class="ic">${hid?'❔':a[1]}</div><div><div class="t">${got?a[2]:'???'}</div><div class="d">${hid?'Succès caché':a[3]}</div></div></div>`}
    }else{
      h=S.log.slice().reverse().map(m=>{const w=WHO[m[0]]||WHO.SYS;return`<div class="log" style="border-left-color:${w[1]}"><span class="who" style="color:${w[1]}">${w[0]}</span><br>${m[1]}</div>`}).join('')||'<div class="log">Rien encore…</div>';
    }
    L.innerHTML=h;
    if($('#bTape'))$('#bTape').onclick=tapeout;
    if($('#bAwake'))$('#bAwake').onclick=awaken;
    if($('#bAsc'))$('#bAsc').onclick=()=>{if(!asc().n)ascGo();else ascFin(false)};
  }
  if(T.tab==='hw'){
    const base=steadyIncome(),rows=[],guide=guideTarget();let best=null;
    L.querySelectorAll('.card[data-k]').forEach(el=>{
      const [id,i]=el.dataset.k.split(':');const u=UP.find(x=>x.id===id);
      if(S.chapter<u.ch)return;
      const l=upLvl(u,+i),mx=l>=(u.max??1e9),r={el,u,i:+i,l,mx};
      if(!mx){r.g=gainOf(u,+i,base);r.c=upCost(u,+i,l);if(r.g>0&&(!best||r.g/r.c>best.g/best.c))best=r}
      rows.push(r);
    });
    calc();gvMaj(L);
    for(const {el,u,i,mx,g,c} of rows){
      const b=batch(u,i),btn=el.lastElementChild,isG=el.dataset.k===guide,isBest=!guide&&best&&best.el===el;
      el.classList.toggle('best',isBest);el.classList.toggle('guide',isG);
      el.querySelector('.e').innerHTML=mx?'<b>MAX</b>'+(u.per?gvPlein(i)?' · prêt à être regravé':u.id==='cores'?` · horloge ${S.cl[i].clock}/${GV_CK} avant la regravure`:'':''):u.eff(i)+msTag(u)+`<span class="roi">${isG?'<span class="best-tag">★ À ACHETER POUR LA QUÊTE</span> ':isBest?'<span class="best-tag">★ MEILLEUR ACHAT</span> ':''}${g>0?'+'+$f(g)+'/s · rentable en '+dur(c/g):isG?'il servira dès que la demande montera':'pas utile pour l\'instant'}${!mx&&b.cost>S.money&&T.rate>0?' · ⏳ '+dur((b.cost-S.money)/T.rate):''}</span>`;
      btn.className='buy '+(mx?'max':b.cost<=S.money?'ok':'');btn.style.setProperty('--pg',mx?1:clamp(S.money/b.cost,0,1));
      btn.textContent=mx?'MAX':(b.n>1?'x'+b.n+' ':'')+$f(b.cost);
    }
  }
}
$('#list').addEventListener('click',e=>{
  const th9=e.target.closest('[data-th]');if(th9){replay(+th9.dataset.th);return}
  if(e.target.closest('[data-arbre]')){arbreOuvre();return}
  const tc=e.target.closest('[data-talc]');if(tc&&e.target.closest('.buy')){talBuy(tc.dataset.talc);return}
  const rj=e.target.closest('[data-rj]');if(rj){const el=$('#list').querySelector(`[data-r="${rj.dataset.rj}"]`);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');sfx('tick')}return}
  const c=e.target.closest('.card');if(!c||!e.target.closest('.buy'))return;
  if(c.dataset.k){const [id,i]=c.dataset.k.split(':');const u=UP.find(x=>x.id===id);
    if(u.id==='cluster'&&S.chapter>=u.ch&&upLvl(u,0)<u.max&&batch(u,0).cost<=S.money){chooseType(u);return}
    if(S.chapter>=u.ch){if(buy(u,+i)){const el=$('#list').querySelector(`[data-k="${c.dataset.k}"]`);if(el){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}else sfx('no')}}
  if(c.dataset.r){const r=RD.find(x=>x.id===c.dataset.r),c2=rdCost(r);
    if(R(r.id)>=r.max){if(r.id==='autobuy')autoReglages();return}
    if(rdReq(r)){sfx('no');return}
    if(S.wafers>=c2){S.wafers-=c2;S.res[r.id]=R(r.id)+1;sfx('buy');calc();renderShop(true)}else sfx('no')}
});
function chooseType(u){
  modal(`<h2 style="color:var(--cyan)">⬚ NOUVEAU CLUSTER C${S.cl.length+1}</h2><p>Choisis l'architecture du die. Ce choix est définitif jusqu'au prochain tape-out.</p>
  <div class="types">${Object.entries(TY).map(([k,t])=>`<button class="tcard" data-ty="${k}"><b>${t.ic} ${t.n}</b><span>${t.d}</span></button>`).join('')}</div>
  <div class="row"><button class="bigbtn n" onclick="closeModal()">ANNULER</button></div>`);
  $('#mbox').querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{T.clType=b.dataset.ty;closeModal();if(!buy(u,0))sfx('no');T.clType=null});
}
function renderBuffs(){$('#buffs').innerHTML=(S.chal&&CHAL[S.chal]?`<span class="buff bad">⚔ DÉFI : ${CHAL[S.chal][0]}${S.chal==='rush'?' · '+dur(Math.max(0,1200-(S.time-S.chalT))):''}</span>`:'')+T.buffs.map(b=>`<span class="buff ${b.bad?'bad':''}" title="${buffDesc(b)}">${b.label} ${Math.ceil(b.until-S.time)}s<i class="bt" style="width:${clamp((b.until-S.time)/(b.dur||1)*100,0,100)}%"></i></span>`).join('')}
function banner(t,c){const b=$('#banner');b.textContent=t;b.style.color=c;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
function applyFx(){document.body.classList.toggle('lowfx',!!S.lowfx)}
function shake(){if(S.lowfx)return;const s=$('#stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake')}
const mq=[];
function modal(h,force){if(!force&&$('#modal').classList.contains('on')){mq.push(h);return}$('#mbox').innerHTML=h;$('#modal').classList.add('on')}
function closeModal(){$('#modal').classList.remove('on');if(MG)MG=null;if(mq.length)setTimeout(()=>modal(mq.shift()),250)}
$('#modal').addEventListener('pointerdown',e=>{if(e.target.id==='modal'&&!$('#mbox').querySelector('[data-lock]'))closeModal()});

function renderHUD(){
  $('#rate').textContent='+'+$f(T.rate)+'/s'+(T.combo>1.2?'  · combo x'+T.combo.toFixed(1)+(TIERS[tierOf(T.combo)][1]?' '+TIERS[tierOf(T.combo)][1]:''):'');T.tier=tierOf(T.combo);
  $('#pPrice').textContent='$'+fmt(D.price);
  $('#pWafer').style.display=S.waferLife||S.chapter>=4?'':'none';$('#wafers').textContent=S.wafers;
  $('#tabRd').style.display=S.chapter>=4||S.waferLife?'':'none';
  $('#vClock').textContent=D.avgGhz.toFixed(2)+' GHz';
  $('#sClock').textContent=D.thr<1?'⚠ BRIDÉ à '+Math.round(D.thr*100)+'%':'moyenne effective';
  const mo=!!moZone();$('#sys').classList.toggle('mo',mo); // le moniteur de la scène remplace ces quatre blocs
  $('#vTemp').textContent=Math.round(T.temp)+'°C';$('#bTemp').style.width=clamp(T.temp,0,100)+'%';
  $('#gTemp').classList.toggle('hot',T.temp>82);$('#sTemp').textContent=D.zone?'🔥 ZONE CRITIQUE · vitesse x'+zoneF():T.temp>84?'⚠ RISQUE DE CŒURS GRILLÉS':'bridage à 80°C · zone critique 72-80°C';
  $('#vPow').textContent=fmt(Math.min(D.draw,D.psuCap))+' W';$('#bPow').style.width=clamp(D.draw/D.psuCap*100,0,100)+'%';
  $('#sPow').textContent=(D.brown<1?'⚠ BROWNOUT · ':'')+'sur '+fmt(D.psuCap)+' W';$('#gPow').classList.toggle('hot',D.brown<1);
  $('#vBuf').textContent=fmt(T.queue);$('#bBuf').style.width=clamp(T.queue/D.buffer*100,0,100)+'%';
  $('#sBuf').textContent=(T.dropping>0?'⚠ DÉBORDE · ':'')+'max '+fmt(D.buffer)+' tok';$('#gBuf').classList.toggle('hot',T.dropping>0);
  const bott=D.inRate>D.cap*1.02?'<span style="color:var(--orange)">CAPACITÉ</span> → cœurs/horloge':'<span style="color:var(--cyan)">DEMANDE</span> → uplink/tokenizer';
  $('#bottleneck').innerHTML=`<span class="k">Demande</span> ${fmt(D.inRate)} tok/s<br><span class="k">Capacité</span> ${fmt(D.cap)} tok/s<br>${mo?'':`<span class="k">Charge</span> ${Math.round(T.util*100)}%<br>`}<span class="k">Goulot</span> ${bott}`+(D.syn.length?'<br><span class="k">Synergies</span> '+D.syn.map(s=>`<b title="${s.d}" style="color:var(--gold)">${s.n}</b>`).join(', '):'');
  renderBuffs();renderSkills();renderMissions();renderRpg();renderCho();renderV8();renderTodo();ascTodo();renderAuto();ambTick();
  const st=$('#stage');st.classList.toggle('frenzy',buff('income')>1);st.classList.toggle('od',buff('clock')>1);
}

