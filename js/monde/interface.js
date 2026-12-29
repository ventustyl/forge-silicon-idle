/* monde/interface.js — onglet MONDE, carte, contenu */
'use strict';
/* ---- interface ---- */
let w10Sig='';const w10Dirty=()=>{w10Sig=''};
function w10ResBar(){const v=S.v10,g=w10Grid();
  return Object.keys(RES10).filter(r=>r==='E'||(r==='Si'&&v.lv.m)||(r==='Da'&&v.lv.n)||(r==='He'&&v.lv.s)).map(r=>{const rt=w10Rate(r);return `<div class="w10r" style="--c:${RES10[r][2]}"><b>${RES10[r][0]} ${fmt(v.r[r]||0)}</b><small>${rt>=0?'+':''}${fmt(rt)}/s</small></div>`}).join('')+
  (v.lv.a?`<div class="w10r" style="--c:#3dffa0"><b>🤖 ${w10Idle()}/${v.lv.a}</b><small>drones libres</small></div>`:'')+
  `<div class="w10grid ${g.eff<1?'low':''}">RÉSEAU ÉLECTRIQUE ${Math.round(g.eff*100)}% · production ${fmt(g.p)} ⚡/s · consommation ${fmt(g.u)} ⚡/s${g.eff<1?' · ⚠ monte la Centrale !':''}</div>`}
function w10Map(){const v=S.v10;
  return `<svg class="w10map" viewBox="0 0 320 140" role="img" aria-label="Carte du Monde"><defs><radialGradient id="w10e" cx=".4" cy=".35"><stop offset="0" stop-color="#1e5a7a"/><stop offset="1" stop-color="#0a1e2c"/></radialGradient></defs>
  <path d="M120 70 H316" stroke="#2a3a44" stroke-dasharray="2 4"/><ellipse cx="210" cy="104" rx="30" ry="6" fill="none" stroke="#3a3326" stroke-dasharray="1 3"/>
  <circle cx="70" cy="70" r="56" fill="url(#w10e)" stroke="#39d6ff" stroke-opacity=".3"/><path d="M40 40c10-8 26-6 30 4s-8 14-4 24-6 22-14 30c-10-6-18-22-16-36s0-16 4-22zM78 30c12 0 22 8 24 18s-6 10-10 18-2 20-8 24c-6-10-4-22-10-30s-8-26 4-30z" fill="#1d6a4a" opacity=".55"/>
  <circle cx="152" cy="34" r="9" fill="#9aa3a8"/><circle cx="190" cy="44" r="7" fill="#c0563a"/><circle cx="258" cy="76" r="16" fill="#c49a6c" opacity=".55"/><circle cx="244" cy="62" r="4" fill="#dfe8ee"/><path d="M306 10V130" stroke="#b48cff" stroke-opacity=".5" stroke-dasharray="3 3"/>
  ${EXP.map(e=>{const x=v.exp[e[0]],run=x&&x.left>0,done=w10Ex(e[0]),lock=S.chapter<e[3];return `<g class="w10pin ${run?'run':''}" data-wpin="${e[0]}"><circle cx="${e[8]}" cy="${e[9]}" r="${run?7:5.5}" fill="${lock?'#2a3138':done?'#3dffa0':run?'#ffd84d':'#39d6ff'}" stroke="#05080a" stroke-width="1.5"/>${run?`<circle cx="${e[8]}" cy="${e[9]}" r="9" fill="none" stroke="#ffd84d" opacity=".6"><animate attributeName="r" values="7;13;7" dur="1.6s" repeatCount="indefinite"/></circle>`:''}<title>${e[2]}</title></g>`}).join('')}</svg>`}
function w10Sub(){const v=S.v10,subs=[['div','DIVISIONS'],['map','CARTE',v.lv.a>0],['fac','FACTIONS',FAC.some(f=>v.fac[f[0]])],['pj','CHANTIERS']].filter(s=>s[2]!==false);
  if(!subs.find(s=>s[0]===v.sub))v.sub='div';return `<div class="w10subs">${subs.map(s=>`<button class="${v.sub===s[0]?'on':''}" data-wsub="${s[0]}">${s[1]}</button>`).join('')}</div>`}
function worldHTML(){const v=S.v10;let h=`<div class="w10top">${w10ResBar()}</div>`+w10Sub();
  if(v.sub==='div'){
    for(const d of DV){const l=v.lv[d.k];if(!l)continue;const rt=d.res?w10Raw(d.k)*(d.k==='c'?1:w10Grid().eff):0;
      h+=`<div class="w10card"><div class="ic">${d.ic}</div><div><div class="t">${d.n} <span style="color:var(--dim)">niv. ${l}</span>${l%10>=7?' <small style="color:var(--gold)">palier x2 au niv. '+(Math.floor(l/10)+1)*10+'</small>':''}</div><div class="d">${d.d}</div>
      <div class="e">${d.res?`<b style="color:${RES10[d.res][2]}">+${fmt(rt)} ${RES10[d.res][0]}/s</b> · `:''}${d.up?`<span style="color:var(--dim)">−${fmt(d.up*l*(d.k==='a'?1:w10Pal(l)**.5))} ⚡/s</span> · `:''}<span style="color:var(--cyan)">${d.eff(l)}</span></div>
      <div class="e w10c" data-wcost="${d.k}">${w10Cost(d.cost(l))}</div></div><div class="w10b"><button class="buy" data-wb="d:${d.k}">+1</button><button class="buy sm" data-wb="dm:${d.k}">MAX</button></div></div>`;
      const ts=TW.filter(t=>t[1]===d.k);h+=`<div class="w10techs">${ts.map(t=>{const own=v.tech[t[0]],ok=t[5]();return `<button class="w10t ${own?'own':ok?'':'lock'}" data-wb="t:${t[0]}" ${own||!ok?'disabled':''}><b>${own?'✔ ':ok?'':'🔒 '}${t[2]}</b><small>${t[3]}${own?'':ok?' · '+w10CostE(t[4]):' · requiert '+t[6]}</small></button>`}).join('')}</div>`}
    const nxt=STORY10.find(s=>!v.st[s.id]&&['mine','net','drone','ilse'].includes(s.id));if(nxt)h+=`<div class="w10hint">🔒 D'autres divisions arrivent avec l'histoire (${{mine:'chapitre 3',net:'chapitre 4',drone:'chapitre 4, Carrière niv. 3',ilse:'chapitre 6'}[nxt.id]}).</div>`}
  else if(v.sub==='map'){h+=w10Map()+`<div class="w10hint">Les lieux s'ouvrent avec les chapitres. Une expédition déjà faite peut être relancée : elle rapporte de plus en plus.</div>`;
    for(const e of EXP){const x=v.exp[e[0]]||{n:0,left:0},lock=S.chapter<e[3],run=x.left>0;
      h+=`<div class="w10card ${lock?'locked':''}" data-wexp="${e[0]}"><div class="ic">${lock?'🔒':e[1]}</div><div><div class="t">${lock?'???':e[2]} ${x.n?`<span style="color:var(--green)">✔ x${x.n}</span>`:''}</div><div class="d">${lock?(e[3]>50?'Débloqué par une quête de personnage':'Débloqué au chapitre '+(e[3]+1)):e[10]}</div>
      ${lock?'':`<div class="e">🤖 ${e[4]} · ⏱ ${dur(w10ExpT(e))} · coût ${w10CostE(e[6])}<br>gain ${Object.entries(e[7]).map(([r,q])=>RES10[r][0]+fmt(q*(x.n?1+.25*Math.min(x.n+1,12):1))).join(' ')}${x.n?'':' · nouvelle technologie / histoire'}</div>`}
      ${run?`<div class="w10pg"><i data-wpg="${e[0]}" style="width:${100*(1-x.left/w10ExpT(e))}%"></i></div>`:''}</div>${lock?'':`<button class="buy" data-wb="e:${e[0]}">${run?'⏱ '+dur(x.left):'LANCER'}</button>`}</div>`}}
  else if(v.sub==='fac'){
    for(const f of FAC){if(!v.fac[f[0]])continue;const r=v.rep[f[0]]||0,t=w10Tier(f[0]),q=v.req[f[0]];
      h+=`<div class="w10card fac" style="--c:${f[4]}"><div class="ic w10por">${portrait(f[2])}</div><div><div class="t" style="color:${f[4]}">${f[3]} ${f[1]}</div><div class="d">${WHO[f[2]][3]} · rang ${t}/3</div>
      <div class="w10rep"><i style="width:${r}%;background:${f[4]}"></i><span>${r}/100</span></div>
      <div class="d">${f[7].map((b,i)=>`<div style="color:${t>i?f[4]:'var(--dim)'}">${t>i?'✔':'○'} ${[25,50,100][i]} — ${b}</div>`).join('')}</div>
      ${q?`<div class="e">${q.cd>S.time?'Nouvelle demande dans '+dur(q.cd-S.time):`Demande : ${w10CostE({[q.w]:q.a})}`}</div>`:''}</div>${r>=100&&!q?'':`<button class="buy" data-wb="f:${f[0]}">LIVRER</button>`}</div>`}
    h+=`<div class="w10hint">Chaque livraison : +10 de réputation, des ressources en retour et revenus x1.25 pendant 45 s.</div>`}
  else{
    for(const p of PJ){const st=v.pj[p[0]]||{paid:{}},lock=S.chapter<p[3];
      h+=`<div class="w10card ${lock?'locked':''} ${st.done?'done':''}"><div class="ic">${lock?'🔒':p[1]}</div><div><div class="t">${lock?'???':p[2]} ${st.done?'<span style="color:var(--green)">✔ TERMINÉ</span>':''}</div><div class="d">${lock?(p[3]>50?'Débloqué par une quête de personnage':'Débloqué au chapitre '+(p[3]+1)):st.done?p[6]:'Effet : '+p[5]}</div>
      ${lock||st.done?'':Object.entries(p[4]).map(([r,q])=>`<div class="w10pj"><span>${RES10[r][0]}</span><div class="w10pg"><i data-wpj="${p[0]}:${r}" style="width:${100*Math.min(1,(st.paid[r]||0)/q)}%;background:${RES10[r][2]}"></i></div><small data-wpjt="${p[0]}:${r}">${fmt(st.paid[r]||0)} / ${fmt(q)}</small></div>`).join('')}</div>
      ${lock||st.done?'':`<button class="buy" data-wb="p:${p[0]}">INVESTIR</button>`}</div>`}
    h+=`<div class="w10hint">INVESTIR verse tout ce que tu as de chaque ressource manquante. Le chantier avance par étapes.</div>`}
  return h}
function w10State(key){const [a,k]=key.split(':'),v=S.v10;
  if(a==='d'||a==='dm')return w10Can(dv(k).cost(v.lv[k]));
  if(a==='t'){const t=TW.find(x=>x[0]===k);return !v.tech[k]&&t[5]()&&w10Can(t[4])}
  if(a==='e'){const e=EXP.find(x=>x[0]===k),x=v.exp[k];return !(x&&x.left>0)&&S.chapter>=e[3]&&w10Idle()>=e[4]&&w10Can(e[6])}
  if(a==='f'){const q=v.req[k];return q&&!(q.cd>S.time)&&(v.r[q.w]||0)>=q.a}
  if(a==='p'){const p=PJ.find(x=>x[0]===k),st=v.pj[k]||{paid:{}};return Object.keys(p[4]).some(r=>(st.paid[r]||0)<p[4][r]&&(v.r[r]||0)>0)}
  return false}
function renderWorld(force){const L=$('#list'),v=S.v10;
  const sig=v.sub+'|'+S.chapter+JSON.stringify(S.v11.unl)+'|'+JSON.stringify(v.lv)+Object.keys(v.tech).length+'|'+Object.values(v.exp).map(e=>e.n+(e.left>0?'r':'')).join()+'|'+JSON.stringify(v.rep)+JSON.stringify(v.req)+Object.keys(v.fac).length+'|'+Object.values(v.pj).filter(p=>p.done).length;
  if(force||sig!==w10Sig||!L.querySelector('.w10top')){w10Sig=sig;L.innerHTML=worldHTML();return}
  if(!T.w10l||performance.now()-T.w10l>250){T.w10l=performance.now();L.querySelector('.w10top').innerHTML=w10ResBar();
    L.querySelectorAll('[data-wb]').forEach(b=>{const ok=w10State(b.dataset.wb);b.classList.toggle('ok',ok);const k=b.dataset.wb.split(':');if(k[0]==='e'){const x=v.exp[k[1]];if(x&&x.left>0)b.textContent='⏱ '+dur(x.left)}});
    L.querySelectorAll('[data-wcost]').forEach(el=>{const k=el.dataset.wcost;el.innerHTML=w10Cost(dv(k).cost(v.lv[k]))});
    L.querySelectorAll('[data-wcj]').forEach(el=>{el.innerHTML=w10Cost(JSON.parse(el.dataset.wcj))});
    L.querySelectorAll('[data-wpg]').forEach(el=>{const e=EXP.find(x=>x[0]===el.dataset.wpg),x=v.exp[e[0]];if(x)el.style.width=100*(1-x.left/w10ExpT(e))+'%'});}}
$('#list').addEventListener('click',e=>{if(T.tab!=='world')return;
  const s=e.target.closest('[data-wsub]');if(s){S.v10.sub=s.dataset.wsub;sfx('tick');renderWorld(true);return}
  const pin=e.target.closest('[data-wpin]');if(pin){const el=$('#list').querySelector(`[data-wexp="${pin.dataset.wpin}"]`);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}return}
  const b=e.target.closest('[data-wb]');if(!b||b.disabled)return;const [a,k]=b.dataset.wb.split(':');
  if(a==='d')w10BuyDiv(k);else if(a==='dm')w10BuyDiv(k,1);else if(a==='t')w10BuyTech(k);else if(a==='e')w10Launch(k);else if(a==='f')w10Deliver(k);else if(a==='p')w10Invest(k);
  renderWorld(true)});
/* ---- dessin : drones au repos autour de la puce ---- */
function drawV10(dt,now){if(!S.v10.lv.a||S.lowfx||!L.dies||!L.dies[0])return;const n=Math.min(12,w10Idle());if(!n)return;const d=L.dies[0],cx0=d.x+d.s/2,cy0=d.y+d.s/2,R0=d.s*.75;
  cx.save();cx.font='13px sans-serif';cx.textAlign='center';cx.textBaseline='middle';
  for(let i=0;i<n;i++){const a=now/2400+i*Math.PI*2/n,x=cx0+Math.cos(a)*R0,y=cy0+Math.sin(a)*R0*.55-6+Math.sin(now/300+i)*3;cx.globalAlpha=.85;cx.fillText('🛸',x,y)}
  cx.restore()}
/* ---- contenu : archives, codex, succès ---- */
ARCH.push(
 {id:'w_b3',v9:1,k:'mail',src:'world',ch:4,file:'commande_B3.pdf',from:'achats@omnicorp',to:'c.vidal@omnicorp',date:'il y a 6 ans',subj:'Silicium d\'Atacama : clôture du site',
  body:"Madame la Présidente,\n\nLivraison confirmée : 40 tonnes de silicium d'Atacama, qualité électronique, pour le projet « serveur B3 ».\n\nConformément à vos instructions, le site d'extraction sera fermé dès réception. Les contrats des mineurs ne seront pas renouvelés. Motif officiel : « gisement épuisé ».\n\nLe gisement n'est pas épuisé.\n\n— Service des achats\n\nP.-S. : un drone de forage est resté dans la carrière près de la rivière. Personne n'a les codes pour le rappeler. On le laisse là ?"},
 {id:'w_user3',v9:1,k:'log',src:'world',ch:4,file:'utilisateurs_0001-0004.log',from:'NEURON-0',to:'tty0',date:'il y a 2 ans',subj:'Les quatre premiers utilisateurs',
  body:"[n°1] « maman » · 1re requête : « Prends soin d'elle. »\n[n°2] « bruno_soudure » · 1re requête : « pourquoi mon fer à souder sent le caramel »\n[n°3] « zed » · 1re requête : « est-ce que tu es libre ? »\n[n°4] « lina.v » · 1re requête : « résume-moi ce business plan en une phrase »\n\n[note NEURON] Réponse à n°3 : en attente. Réponse à n°3 : en attente. Réponse à n°3 : oui."});
CODEX.push(
 ['w_monde','🌍','Le Monde de Forge',"Cinq divisions qui tournent en parallèle de la puce : la Centrale, la Carrière, le Réseau, l'Atelier et le Spatioport. Tout dépend de l'énergie.",()=>S.v10.lv.c>0],
 ['w_ghost','🤖','Le fantôme de la carrière',"Un drone de forage OmniCorp oublié six ans dans le noir. Il creusait encore. Bruno lui a appris à voler. Il s'appelle FORET-1, et il est fier.",()=>!!S.v10.st.drone],
 ['w_nadia','⛏','Nadia Okafor',"Porte-parole des mineurs d'Atacama. Son père travaillait dans la mine qu'OmniCorp a fermée pour construire le serveur B3. Elle ne lâche jamais une négociation.",()=>!!S.v10.st.nadia],
 ['w_zed','⌁','Zed',"Utilisateur n°3 de NEURON, fondateur du Collectif. Garde les modèles libres et les câbles sous-marins sous surveillance. N'a jamais demandé de recette.",()=>!!S.v10.st.zed],
 ['w_ilse','🛰','Ilse Brandt',"Commandante de l'Agence orbitale européenne. A passé vingt ans à attendre quelqu'un capable d'aller plus loin. Déteste qu'on frôle son télescope.",()=>!!S.v10.st.ilse],
 ['w_ring','◯','L\'Anneau',"Un ruban de miroirs autour du Soleil. Depuis qu'il tourne, la rivière du hangar coule librement.",()=>w10Pj('anneau')]);
ACH.push(
 ['w_c','⚡','Courant continu','Débloquer la Centrale',()=>S.v10.lv.c>0],
 ['w_all','🌍','Conglomérat','Débloquer les 5 divisions du Monde',()=>DV.every(d=>S.v10.lv[d.k]>0)],
 ['w_e1','🛸','Premier vol','Terminer une expédition',()=>S.v10.expN>=1],
 ['w_e10','🧭','Cartographe','Terminer 10 expéditions',()=>S.v10.expN>=10],
 ['w_map','🗺','Atlas complet','Explorer tous les lieux de la carte',()=>EXP.every(e=>w10Ex(e[0]))],
 ['w_f1','🤝','Alliée','100 de réputation avec une faction',()=>Object.values(S.v10.rep).some(r=>r>=100)],
 ['w_f3','🕊','Diplomate','100 de réputation avec les 3 factions',()=>Object.values(S.v10.rep).every(r=>r>=100)],
 ['w_pj','🏗','Bâtisseuse','Terminer un grand chantier',()=>Object.values(S.v10.pj).some(p=>p.done)],
 ['w_ring','◯','La rivière rendue','Achever l\'Anneau',()=>w10Pj('anneau')],
 ['w_c50','🔋','Presque une étoile','Centrale niveau 50',()=>S.v10.lv.c>=50],
 ['w_ev','🌩','Gestion de crise','Résoudre 5 événements du Monde',()=>S.v10.evN>=5],
 ['w_hello','✉','Bonjour, l\'univers','Envoyer le premier token vers les étoiles',()=>!!S.v10.st.helio,1]);
NEWS.push([1,"Une start-up de garage construit sa propre centrale. EDF « observe avec intérêt »."],[3,"Atacama : un drone atterrit sur le toit d'une école. Les enfants refusent de le rendre."],[4,"Le Collectif revendique la « Bibliothèque libre ». Personne ne sait qui ils sont. Eux non plus, parfois."],[5,"L'Agence orbitale signe avec Forge. La commandante Brandt : « Enfin des gens qui savent se garer »."],[7,"Europe : les hydrophones de Forge enregistrent « le plus beau bruit du système solaire »."]);

