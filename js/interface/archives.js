/* interface/archives.js — onglet ARCHIVES : boîte de réception et fenêtre de lecture (contenu : histoire/archives.js) */
'use strict';
let avF='all',avOrdre=[],avCour=''; // filtre, archives affichées, archive ouverte
/* ---- expéditeur : un visage connu, sinon un symbole ---- */
const AV_QUI=[[/répondeur/i,0,'☎'],[/krell/i,'KRELL'],[/vidal/i,'VIDAL'],[/sofia/i,'SOFIA'],[/lina/i,'LINA'],[/^maya/i,'MAYA'],[/neuron|lumen/i,'NEURON'],[/écho/i,'ECHO'],[/techwire/i,'NEWS'],[/n°1/,'MOM'],[/omnicorp/i,0,'☠'],[/cognition/i,0,'⚗'],[/b3/i,0,'▤'],[/forge-1/i,0,'🛰']];
const avQui=a=>AV_QUI.find(q=>q[0].test(a.from))||[0,0,'▒'];
const avTete=a=>{const q=avQui(a);return`<span class="av-p"${q[1]?` style="--c:${WHO[q[1]][1]}"`:''}>${q[1]&&PORTRAITS[q[1]]?portrait(q[1]):q[2]||'✉'}</span>`};
// première vraie phrase : ni « Maya, », ni horodatage
const avExtrait=a=>{const l=a.body.split('\n').map(x=>x.replace(/^\[[^\]]*\]\s*/,'').trim()).filter(x=>x&&!/^[^.]{0,25},$/.test(x));return l[0]||a.file};
// S.arc garde l'ordre des trouvailles : la plus récente en premier
const avTrouvees=()=>Object.keys(S.arc).map(id=>ARCH.find(a=>a.id===id)).filter(Boolean).reverse();

function avCarte(a){
  const neuf=!S.arcRead[a.id];
  return`<button class="av-i ${neuf?'new':''} ${a.src==='secret'?'secret':''}" data-av="${a.id}">${avTete(a)}<span><span class="av-de"><em>${a.k==='mail'?'✉':'▤'} ${esc(a.from)}</em>${neuf?'<u>NOUVEAU</u>':''}</span><b>${esc(a.subj)}</b><span class="av-x">${esc(avExtrait(a))}</span></span></button>`;
}
function avReste(){
  const m=ARCH.filter(a=>!S.arc[a.id]);if(!m.length)return'';
  const frag=m.filter(a=>a.src==='frag'),ici=frag.filter(a=>S.chapter>=(a.ch||0)).length,ch={};
  frag.filter(a=>S.chapter<(a.ch||0)).forEach(a=>ch[a.ch+1]=(ch[a.ch+1]||0)+1);
  const nb=s=>m.filter(a=>s.includes(a.src)).length,plus=Object.values(ch).reduce((a,b)=>a+b,0);
  const l=(n,ic,t,d,ok)=>n?`<div class="${ok?'ok':''}"><i>${ic}</i><span>${t}<small>${d}</small></span><b>${n}</b></div>`:'';
  return`<div class="av-h">À retrouver · ${m.length}</div><div class="av-r">`
    +l(ici,'▒','À ta portée','Attrape les fragments ▒ qui passent sur la puce',1)
    +l(plus,'🔒','Plus tard, en fragments ▒',Object.entries(ch).map(([c,n])=>'chapitre '+c+(n>1?' (×'+n+')':'')).join(' · '))
    +l(nb(['secret']),'⌨','À déchiffrer dans le terminal','Le mot de passe se cache dans une autre archive')
    +l(nb(['world']),'🧭','À trouver en expédition','Dans l\'onglet MONDE')
    +l(nb(['auto','pixel','end']),'✧','Au fil de l\'histoire','Elles viendront à toi')+'</div>';
}
function arcList(){
  const t=avTrouvees(),neuf=t.filter(a=>!S.arcRead[a.id]).length,k=x=>t.filter(a=>a.k===x).length;
  const v=t.filter(a=>avF==='all'||a.k===avF),nv=v.filter(a=>!S.arcRead[a.id]),lu=v.filter(a=>S.arcRead[a.id]);
  const map=ARCH.map(a=>`<i class="${!S.arc[a.id]?'':!S.arcRead[a.id]?'new':a.src==='secret'?'secret':'on'}"></i>`).join('');
  return`<div class="av-top"><div class="av-n"><b>${t.length}</b>/ ${ARCH.length} archives retrouvées<span title="Fragments de mémoire attrapés sur la puce"><b>▒ ${S.fragN}</b> attrapé${S.fragN>1?'s':''}</span></div><div class="av-map" aria-hidden="true">${map}</div></div>
  <div class="av-f">${[['all','Toutes',t.length],['mail','✉ E-mails',k('mail')],['log','▤ Journaux',k('log')]].map(f=>`<button data-avf="${f[0]}" class="${avF===f[0]?'on':''}" aria-pressed="${avF===f[0]}">${f[1]} ${f[2]}</button>`).join('')}</div>`
  +(nv.length?`<div class="av-h">À lire · ${nv.length}</div>`+nv.map(avCarte).join(''):'')
  +(lu.length?`<div class="av-h">Déjà lues · ${lu.length}</div>`+lu.map(avCarte).join(''):'')
  +(v.length?'':'<div class="av-h">Rien de ce type pour l\'instant.</div>')
  +(avF==='all'?avReste():'');
}

/* ---- fenêtre de lecture ---- */
const avOuverte=()=>$('#modal').classList.contains('on')&&!!$('#mbox .av-l');
// espaces insécables : un guillemet ou un deux-points ne reste jamais seul en bout de ligne
const avInsec=t=>t.replace(/« /g,'«\u00a0').replace(/ ([»:;?!])/g,'\u00a0$1');
function avTexte(a){
  const body=avInsec(a.body);
  if(a.k==='mail')return body.split(/\n{2,}/).map(p=>`<p class="${/^—/.test(p)?'sig':''}">${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  return body.split('\n').map(l=>/^#/.test(l)?`<div class="c">${esc(l)}</div>`:`<div>${esc(l).replace(/^\[[^\]]*\]/,'<time>$&</time>').replace(/^(<time>.*?<\/time> )?([A-ZÉ][A-ZÉ0-9.\-]+(?: \([^)]*\))?)(?=\s?:)/,(m,t,n)=>(t||'')+`<strong>${n}</strong>`)}</div>`).join('');
}
function avLire(id){
  const a=ARCH.find(x=>x.id===id);if(!a||!S.arc[id])return;
  if(!S.arcRead[id]){S.arcRead[id]=1;lastSig=''}
  const i=avOrdre.indexOf(id),n=avOrdre.length,term=(id==='incident'&&!S.arc.lumen)||(id==='b3log'&&!S.arc.echokey);
  modal(`<div class="av-l" role="dialog" aria-label="${esc(a.subj)}"><div class="av-lh">${avTete(a)}<div><h2>${esc(a.subj)}</h2>De <b>${esc(a.from)}</b>${a.to==='—'?'':` à <b>${esc(a.to)}</b>`}<br>${a.date==='—'?'':esc(a.date)+' · '}${esc(a.file)}</div><button data-avx title="Fermer (Échap)" aria-label="Fermer">✕</button></div>
  <div class="av-t ${a.k}" tabindex="0">${avTexte(a)}</div>
  <div class="av-lb"><button data-avn="-1" ${i>0?'':'disabled'} title="Flèche gauche">◂ Précédente</button><span>${i+1} / ${n}</span>${term?'<button class="av-term" data-avterm>⌨ Ouvrir le terminal</button>':''}<button data-avn="1" ${i<n-1?'':'disabled'} title="Flèche droite">Suivante ▸</button></div></div>`,true);
  $('#mbox .av-t').focus({preventScroll:true});sfx('tick');
}
const avVa=d=>{const id=avOrdre[avOrdre.indexOf(avCour)+d];if(id){avCour=id;avLire(id)}};
$('#list').addEventListener('click',e=>{
  const f=e.target.closest('[data-avf]');if(f){avF=f.dataset.avf;renderShop(true);sfx('tick');return}
  const b=e.target.closest('[data-av]');if(!b||$('#modal').classList.contains('on'))return;
  avOrdre=[...$('#list').querySelectorAll('[data-av]')].map(x=>x.dataset.av);avCour=b.dataset.av;avLire(avCour);
});
$('#mbox').addEventListener('click',e=>{
  if(!avOuverte())return;
  if(e.target.closest('[data-avx]')){closeModal();return}
  if(e.target.closest('[data-avterm]')){openTerm();return}
  const n=e.target.closest('[data-avn]');if(n)avVa(+n.dataset.avn);
});
addEventListener('keydown',e=>{
  if(!avOuverte()||T.paused||SC||$('#term').classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;
  const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();e.stopImmediatePropagation();avVa(d);return}
  if(e.code==='Space'&&e.target.closest('.av-l'))e.stopImmediatePropagation(); // fait défiler le texte au lieu de cliquer la puce
},true);
