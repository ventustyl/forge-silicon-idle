/* interface/arbre-talents.js — arbre des talents plein écran (dessiné comme un circuit) et résumé dans l'onglet TALENTS */
'use strict';
/* ---- places : la branche est dessinée le long d'un axe (u = distance au centre, v = écart latéral), puis tournée ---- */
const ROT=[(u,v)=>[-u,-v],(u,v)=>[u,v],(u,v)=>[-v,u],(u,v)=>[v,-u]]; // Bruno à gauche, Lina à droite, NEURON en bas, Maya en haut
const SLOT=[null,[[710,0],[805,-95],[805,95],[900,0],[995,0]],[[1135,0],[1230,-95],[1230,95],[1335,-95],[1335,95],[1430,0]],[[1580,-80],[1580,80]]];
const RAY=[0,640,1065,1505]; // bord intérieur de chaque anneau
const AR_MAX=1660;
for(const t of TAL){
  if(t.br){const r=t.a===1?590:850,[p,q]=t.br.map(b=>ROT[b](1,0));t.X=(p[0]+q[0])*r;t.Y=(p[1]+q[1])*r}
  else{const [u,v]=t.a?SLOT[t.a][t.s]:[165+t.y*100,(t.x-.5)*250];[t.X,t.Y]=ROT[t.p](u,v)}
  t.k=t.br?'alliance':t.max===Infinity?'infini':t.ult?'ultime':t.non?'doctrine':'talent';
  t.R={talent:25,ultime:39,doctrine:31,infini:33,alliance:32}[t.k];
}
const poly=(n,r,rot)=>'M'+Array.from({length:n},(_,i)=>{const a=(rot+i*360/n)*Math.PI/180;return(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('L')+'Z';
const forme=(t,r)=>t.k==='talent'?`M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`:t.k==='ultime'?poly(6,r,-90):t.k==='doctrine'?poly(4,r*1.12,-90):t.k==='infini'?poly(8,r,-112.5):poly(4,r*1.25,-135);
// nom sur deux lignes s'il est long
const nomL=n=>{if(n.length<14||!n.includes(' '))return[n];const m=n.split(' ');let b=1,e=99;for(let i=1;i<m.length;i++){const d=Math.abs(m.slice(0,i).join(' ').length-m.slice(i).join(' ').length);if(d<e){e=d;b=i}}return[m.slice(0,b).join(' '),m.slice(b).join(' ')]};
// piste de circuit imprimé : droit, 45°, droit
function piste(q,t,vert){const dx=t.X-q.X,dy=t.Y-q.Y,ax=Math.abs(dx),ay=Math.abs(dy),d=Math.min(ax,ay),sx=Math.sign(dx)*d,sy=Math.sign(dy)*d,h=(Math.max(ax,ay)-d)/2;
  const v=ay>ax,mx=v?0:Math.sign(dx)*h,my=v?Math.sign(dy)*h:0;return`M${q.X} ${q.Y}l${mx} ${my}l${sx} ${sy}L${t.X} ${t.Y}`}
const AR={x:0,y:0,z:.75,sel:null,pts:new Map(),anim:0};
const etat=t=>{const l=tl(t.id);return !ringOpen(t.a)?'ferme':l>=t.max?'plein':talCan(t)?'dispo':l?'pris':talOpen(t)?'ouvert':'bloque'};
/* mini : version simplifiée pour l'onglet */
function arbreSvg(mini){
  let h='';
  // anneaux
  RAY.forEach((r,a)=>{if(!a)return;const o=ringOpen(a),R=r/Math.cos(Math.PI/8);h+=`<path class="ar-ring ${o?'on':''}" d="${poly(8,R,22.5)}"/>`;
    if(!mini)for(const s of [-1,1]){const p=s*r*Math.SQRT1_2;h+=`<g class="ar-rl ${o?'on':''}" transform="translate(${p} ${p}) rotate(-45)"><rect x="-150" y="-21" width="300" height="42" rx="8"/><text y="-2">${o?'':'🔒 '}ANNEAU ${a+1} · ${RINGS[a].n}</text><text class="s" y="14">${o?'ouvert':RINGS[a].how}</text></g>`}});
  // pistes
  const seen=[];
  for(const t of TAL)for(const r of [...(t.req||[]),...(t.any||[])]){const q=TALI[r],on=tl(r)&&tl(t.id),mi=tl(r)&&!on&&ringOpen(t.a),d=piste(q,t);
    seen.push([on?2:mi?1:0,`<path class="ar-p ${on?'on':mi?'mi':''}" style="--c:${talCol(on?t:q)}" d="${d}"/>${on&&!mini?`<path class="ar-flux" d="${d}"/>`:''}`])}
  h+=seen.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
  PATHS.forEach((P,p)=>{const on=tl(TAL.find(t=>t.p===p).id),[x,y]=ROT[p](78,0),[X,Y]=ROT[p](165,0);h+=`<path class="ar-p ${on?'on':'mi'}" style="--c:${P[3]}" d="M${x} ${y}L${X} ${Y}"/>`});
  // puce centrale
  if(!mini)for(let i=0;i<4;i++)h+=`<g transform="rotate(${i*90})">${[-42,-21,21,42].map(x=>`<rect class="ar-pin" x="${x-4}" y="-92" width="8" height="18" rx="2"/>`).join('')}</g>`;
  h+=`<rect class="ar-die" x="-76" y="-76" width="152" height="152" rx="16"/>`;
  if(!mini)h+=`<svg x="-46" y="-62" width="92" height="92" viewBox="0 0 64 64">${portrait('MAYA').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg><text class="ar-niv" y="56">NIVEAU ${S.rpg.lv}</text>`;
  // talents
  for(const t of TAL){const l=tl(t.id),e=etat(t),c=talCol(t),r=t.R,inf=t.max===Infinity,m=inf?3:t.max,k=inf?(l%3||(l?3:0)):l;
    if(mini){h+=`<path class="ar-m ${e}" style="--c:${c}" transform="translate(${t.X} ${t.Y})" d="${forme(t,r*1.5)}"/>`;continue}
    const c2=t.br?PATHS[t.br[1]][3]:c;
    h+=`<g class="ar-n ${e} ${t.k} ${l?'l':''} ${AR.sel===t.id?'sel':''} ${T.talFlash===t.id?'flash':''}" data-n="${t.id}" style="--c:${c};--c2:${c2}" transform="translate(${t.X} ${t.Y})" tabindex="0" role="button" aria-label="${esc(t.n)}, ${inf?'rang '+l:l+' sur '+t.max}">
      ${l?`<circle class="ar-h" r="${r*2.1}" fill="url(#arH${t.br?t.br[0]:t.p})"/>`:''}<path class="ar-sel" d="${forme(t,r+11)}"/><path class="ar-b" d="${forme(t,r)}"/>
      <path class="ar-r0" d="${forme(t,r)}" pathLength="${m}" ${m>1?'stroke-dasharray=".88 .12"':''}/>${k?`<path class="ar-r1" d="${forme(t,r)}" pathLength="${m}" stroke-dasharray="${m>1?'.88 .12 '.repeat(k)+'0 '+m:'none'}"/>`:''}
      <text class="ar-i" y="${r*.36}" font-size="${r*.95}">${t.ic}</text>${e==='ferme'||t.max===1?'':`<g class="ar-rk"><rect x="${r*.45}" y="${r*.55}" width="${inf?34:30}" height="16" rx="5"/><text x="${r*.45+(inf?17:15)}" y="${r*.55+12}">${inf?'∞ '+l:l+'/'+t.max}</text></g>`}
      <text class="ar-t">${nomL(t.n).map((s,i)=>`<tspan x="0" y="${r+(t.k==='doctrine'||t.k==='ultime'?21:18)+i*14}">${s}</tspan>`).join('')}</text></g>`}
  if(!mini)PATHS.forEach((P,p)=>{const [x,y]=[[-430,-190],[430,-190],[-190,470],[190,-470]][p],anc=['','','style="text-anchor:end"','style="text-anchor:start"'][p];h+=`<g class="ar-br" style="--c:${P[3]}" transform="translate(${x} ${y})"><text ${anc}>${P[1]}</text><text class="s" y="18" ${anc}>avec ${P[2]==='MAYA'?'Maya seule':WHO[P[2]][3]}</text></g>`});
  return h;
}
const arDefs=()=>`<defs>${PATHS.map((P,p)=>`<radialGradient id="arH${p}"><stop offset="0" stop-color="${P[3]}" stop-opacity=".5"/><stop offset="1" stop-color="${P[3]}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
/* ---- vue : déplacement, zoom ---- */
function arVue(){const s=$('#arS');if(!s)return;const w=s.clientWidth,h=s.clientHeight;AR.z=clamp(AR.z,.16,1.8);AR.x=clamp(AR.x,-AR_MAX,AR_MAX);AR.y=clamp(AR.y,-AR_MAX,AR_MAX);
  $('#arG').setAttribute('transform',`translate(${w/2-AR.x*AR.z} ${h/2-AR.y*AR.z}) scale(${AR.z})`);s.classList.toggle('loin',AR.z<.5);
  const g=44*AR.z*(AR.z<.4?2:1);s.style.backgroundSize=`${g}px ${g}px`;s.style.backgroundPosition=`${w/2-AR.x*AR.z}px ${h/2-AR.y*AR.z}px`}
function arAller(x,y,z){cancelAnimationFrame(AR.anim);if(S.lowfx){AR.x=x;AR.y=y;AR.z=z;arVue();return}
  const a=[AR.x,AR.y,AR.z],t0=performance.now(),f=n=>{if(!T.arbre)return;const k=clamp((n-t0)/420,0,1),e=1-(1-k)**3;AR.x=a[0]+(x-a[0])*e;AR.y=a[1]+(y-a[1])*e;AR.z=a[2]+(z-a[2])*e;arVue();if(k<1)AR.anim=requestAnimationFrame(f)};AR.anim=requestAnimationFrame(f)}
const arRayon=()=>[650,1080,1520,1680][RINGS.filter(r=>r.ok()).length-1];
const arFit=r=>{const s=$('#arS');return Math.min(s.clientWidth,s.clientHeight)/2/r};
function arCadre(){arAller(0,0,arFit(arRayon()))} // tout ce qui est ouvert
function arZoom(f,px,py){cancelAnimationFrame(AR.anim);const s=$('#arS'),w=s.clientWidth/2,h=s.clientHeight/2,dx=(px??w)-w,dy=(py??h)-h,z=clamp(AR.z*f,.16,1.8);AR.x+=dx/AR.z-dx/z;AR.y+=dy/AR.z-dy/z;AR.z=z;arVue()}
/* ---- fenêtre ---- */
function arbreOuvre(){
  if(T.arbre||T.titre)return;if(T.raid||T.sp){sfx('no');floats.push({x:W/2,y:H*.4,t:"L'ARBRE ATTENDRA LA FIN DU COMBAT",life:1.4,c:'#ff4d5e',s:13});return}
  T.arbre=1;const el=$('#arbre');el.classList.add('on');dot('tal',0);
  el.innerHTML=`<div class="ar-top"><div class="ar-titre">ARBRE DES TALENTS<small id="arNiv"></small></div><div class="ar-pts" id="arPts"></div><div class="ar-av" id="arAv"></div><span class="spacer"></span>
    <button class="hbtn" data-ar="moins" title="Dézoomer (-)" aria-label="Dézoomer">−</button><button class="hbtn" data-ar="plus" title="Zoomer (+)" aria-label="Zoomer">+</button><button class="hbtn" data-ar="cadre" title="Recentrer (0)" aria-label="Recentrer">⌖</button><button class="hbtn ar-x" data-ar="ferme" title="Fermer (Échap)">✕ FERMER</button></div>
   <div class="ar-corps"><svg id="arS">${arDefs()}<g id="arG"></g></svg><aside id="arP"></aside></div>`;
  arbreMaj();const s=$('#arS');if(!AR.vu){AR.vu=1;AR.z=Math.max(.72,arFit(arRayon()))}arVue(); // ensuite, l'arbre rouvre là où on l'a laissé
  s.addEventListener('wheel',e=>{e.preventDefault();const b=s.getBoundingClientRect();arZoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016),e.clientX-b.left,e.clientY-b.top)},{passive:false});
  s.addEventListener('pointerdown',e=>{if(e.button)return;cancelAnimationFrame(AR.anim);const n=e.target.closest('[data-n]');AR.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(AR.pts.size===1)AR.d={m:0,n:n&&n.dataset.n,x:e.clientX,y:e.clientY};else AR.d.m=1;s.setPointerCapture(e.pointerId)});
  s.addEventListener('pointermove',e=>{const p=AR.pts.get(e.pointerId);if(!p)return;const b=s.getBoundingClientRect();
    if(AR.pts.size===1){if(!AR.d.m&&Math.hypot(e.clientX-AR.d.x,e.clientY-AR.d.y)<6)return;AR.d.m=1;AR.x-=(e.clientX-p.x)/AR.z;AR.y-=(e.clientY-p.y)/AR.z;p.x=e.clientX;p.y=e.clientY;arVue();s.classList.add('tire')}
    else if(AR.pts.size===2){const q=[...AR.pts.entries()].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(p.x-q.x,p.y-q.y),mx=(p.x+q.x)/2,my=(p.y+q.y)/2;p.x=e.clientX;p.y=e.clientY;const nx=(p.x+q.x)/2,ny=(p.y+q.y)/2;AR.x-=(nx-mx)/AR.z;AR.y-=(ny-my)/AR.z;arZoom(Math.hypot(p.x-q.x,p.y-q.y)/Math.max(1,d0),nx-b.left,ny-b.top)}});
  const fin=e=>{if(!AR.pts.delete(e.pointerId))return;s.classList.remove('tire');if(AR.pts.size||e.type!=='pointerup'||!AR.d||AR.d.m)return;const id=AR.d.n;
    if(!id){AR.sel=null;arbreMaj()}else if(AR.sel===id&&talCan(TALI[id]))talBuy(id);else arSel(id)};
  s.addEventListener('pointerup',fin);s.addEventListener('pointercancel',fin);
  sfx('tick');
}
function arbreFerme(){if(!T.arbre)return;T.arbre=0;AR.pts.clear();cancelAnimationFrame(AR.anim);const el=$('#arbre');el.classList.remove('on');el.innerHTML='';lastSig='';renderShop(true)}
function arSel(id,va){AR.sel=id;sfx('tick');arbreMaj();const t=TALI[id];if(va)arAller(t.X,t.Y,Math.max(AR.z,.8))}
function arbreMaj(){
  if(!T.arbre)return;const f=ptsFree(),act=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[data-n]');
  $('#arG').innerHTML=arbreSvg();T.talFlash=null;AR.sig=arSig();
  $('#arNiv').textContent=`${lvTitle(S.rpg.lv)} · niveau ${S.rpg.lv}`;$('#arPts').innerHTML=`<b>${f}</b> point${f>1?'s':''} à dépenser`;$('#arPts').classList.toggle('on',f>0);
  $('#arAv').innerHTML=PATHS.map((P,p)=>{const [a,b]=arAvance(p);return`<button data-ar="b${p}" style="--c:${P[3]}" title="Aller à la branche ${P[1]}"><span class="sc-por" style="--c:${P[3]}">${portrait(P[2])}</span><span>${P[1]}<i><u style="width:${a/b*100}%"></u></i></span></button>`}).join('');
  arPanneau();if(act){const n=$(`#arG [data-n="${act.dataset.n}"]`);if(n)n.focus({preventScroll:true})}
}
const arSig=()=>ptsFree()+'|'+S.rpg.lv+RINGS.map(r=>+r.ok()).join('');
const arAvance=p=>{const l=TAL.filter(t=>t.p===p&&t.max!==Infinity&&!/b$/.test(t.id));return[l.reduce((a,t)=>a+(tl(t.id)||(t.non&&tl(t.non))||0),0),l.reduce((a,t)=>a+t.max,0)]};
const KN={talent:'TALENT',ultime:'✦ TALENT ULTIME',doctrine:'DOCTRINE · UNE SEULE SUR DEUX',infini:'∞ TALENT SANS FIN',alliance:'⧉ ALLIANCE ENTRE DEUX BRANCHES'};
function arPanneau(){
  const el=$('#arP'),t=TALI[AR.sel];el.classList.toggle('ouvert',!!t);
  if(!t){
    const src=ptsSrc(),bil=Object.keys(EFF).filter(k=>k!=='cost'||tmul(k)!==1).map(k=>{const plus=EFF[k][1]!=='x',v=plus?tadd(k):tmul(k);return(plus?v:v!==1)?`${EFF[k][0]}<span>${plus?effVal(k,v):'x'+(v<100?v.toFixed(2):fmt(v))}</span>`:''}).filter(Boolean);
    el.innerHTML=`<h3>TES POINTS</h3><div class="ar-src">${src.map(([n,v,d])=>`<div><b>+${v}</b><span>${n}<small>${d}</small></span></div>`).join('')}</div>
     ${bil.length?`<h3>EFFETS CUMULÉS</h3><div class="stats">${bil.join('<br>')}</div>`:''}
     <h3>MODE D'EMPLOI</h3><p class="ar-aide">Un clic sur un talent pour le lire, un deuxième pour l'apprendre. Glisse pour te déplacer, molette ou pincement pour zoomer. Tu peux reprendre tes points quand tu veux, c'est gratuit.</p>
     <button class="bigbtn n" data-ar="reset" ${ptsSpent()?'':'disabled'}>${AR.rst?'SÛR ? RECLIQUE':'REPRENDRE TOUS MES POINTS'}</button>`;return}
  const l=tl(t.id),e=etat(t),inf=t.max===Infinity,mx=l>=t.max,cost=mx?0:talCost(t),who=t.br?t.br.map(b=>PATHS[b][2]):[PATHS[t.p][2]],keep=l?talKeep(t):null,can=talCan(t);
  const ok=(v,s)=>`<li class="${v?'on':''}">${v?'✔':'○'} ${s}</li>`,noms=a=>a.map(r=>TALI[r].n);
  const cond=[!ringOpen(t.a)?ok(0,RINGS[t.a].how+` (anneau ${RINGS[t.a].n})`):'',...(t.req||[]).map(r=>ok(tl(r),TALI[r].n)),t.any?ok(t.any.some(r=>tl(r)),noms(t.any).join(' ou ')):'',t.non&&tl(t.non)?ok(0,`Incompatible avec « ${TALI[t.non].n} » : reprends-la d'abord`):''].filter(Boolean);
  const eff=t.e?Object.keys(t.e).map(k=>`<div>${EFF[k][0]}<span>${l?effVal(k,t.e[k]*l):'—'}${mx?'':` → <b>${effVal(k,t.e[k]*(l+1))}</b>`}</span></div>`).join(''):t.dyn?Object.keys(t.dyn).map(k=>`<div>${EFF[k][0]}${l?'':', si tu l\'apprends'}<span><b>x${t.dyn[k]().toFixed(2)}</b></span></div>`).join(''):'';
  el.innerHTML=`<button class="ar-ret" data-ar="retour">← Vue d'ensemble</button><div class="ar-qui">${who.map(w=>`<div class="sc-por" style="--c:${WHO[w][1]}">${portrait(w)}</div>`).join('')}<div class="ar-gros" style="--c:${talCol(t)}">${t.ic}</div></div>
   <small class="ar-k" style="color:${talCol(t)}">${KN[t.k]}</small><h2>${t.n}</h2><p>${talDesc(t)}</p>
   <div class="ar-rg">Rang <b>${l}</b>${inf?' · sans maximum':' sur '+t.max}</div>${eff?`<div class="ar-eff">${eff}</div>`:''}
   ${cond.length&&!l?`<h3>CONDITIONS</h3><ul>${cond.join('')}</ul>`:''}
   <div class="ar-act">${mx?'<div class="ar-max">✔ RANG MAXIMUM</div>':`<button class="bigbtn g" data-ar="prend" ${can?'':'disabled'}>APPRENDRE · ${cost} POINT${cost>1?'S':''}</button>${can&&t.max-l>1&&ptsFree()>=cost*2+(inf?1:0)?'<button class="bigbtn n" data-ar="max">AU MAXIMUM</button>':''}`}
   ${!mx&&!can&&talOpen(t)?`<p class="ar-aide">Il te manque ${cost-ptsFree()} point${cost-ptsFree()>1?'s':''}.</p>`:''}
   ${l?`<button class="bigbtn n" data-ar="rend" ${keep?'disabled':''}>REPRENDRE UN RANG</button>${keep?`<p class="ar-aide">« ${keep.n} » en dépend.</p>`:''}`:''}</div>`;
}
$('#arbre').addEventListener('click',e=>{const b=e.target.closest('[data-ar]');if(!b)return;const a=b.dataset.ar;if(a!=='reset')AR.rst=0;
  if(a==='ferme')arbreFerme();else if(a==='plus')arZoom(1.3);else if(a==='moins')arZoom(1/1.3);else if(a==='cadre')arCadre();
  else if(a==='retour'){AR.sel=null;arbreMaj()}else if(a==='prend')talBuy(AR.sel);else if(a==='max')talBuy(AR.sel,1e3);else if(a==='rend')talBack(AR.sel);
  else if(a==='reset'){if(AR.rst){AR.rst=0;talReset()}else{AR.rst=1;arPanneau()}}
  else if(a[0]==='b'){const p=+a[1],n=RINGS.filter(r=>r.ok()).length-1,[x,y]=ROT[p]([370,600,840,950][n],0);AR.sel=null;arbreMaj();arAller(x,y,arFit([330,560,760,840][n]))}
});
// au clavier : Tab passe d'un talent à l'autre, Entrée le choisit puis l'apprend
addEventListener('keydown',e=>{
  if(!T.arbre||T.paused||SC||$('#modal').classList.contains('on')||$('#term').classList.contains('on'))return;
  const k=e.key,n=document.activeElement&&document.activeElement.closest('[data-n]'),pas=90/AR.z,mv={ArrowLeft:[-pas,0],ArrowRight:[pas,0],ArrowUp:[0,-pas],ArrowDown:[0,pas]}[k];e.stopImmediatePropagation();
  if(k==='Tab'){const l=[...$('#arbre').querySelectorAll('button:not([disabled]),[data-n]')],i=l.indexOf(document.activeElement);e.preventDefault();const x=l[(i+(e.shiftKey?l.length-1:1)+l.length)%l.length];x.focus({preventScroll:true});if(x.dataset.n){const t=TALI[x.dataset.n];arAller(t.X,t.Y,Math.max(AR.z,.6))}return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(k==='Escape'){if(AR.sel){AR.sel=null;arbreMaj()}else arbreFerme()}
  else if(k==='t'||k==='T')arbreFerme();else if(k==='+'||k==='=')arZoom(1.25);else if(k==='-')arZoom(.8);else if(k==='0')arCadre();
  else if(mv){cancelAnimationFrame(AR.anim);AR.x+=mv[0];AR.y+=mv[1];arVue()}
  else if((k==='Enter'||k===' ')&&n){const id=n.dataset.n;if(!e.repeat){if(AR.sel===id&&talCan(TALI[id]))talBuy(id);else arSel(id)}}
  else return;
  e.preventDefault();
},true);
addEventListener('resize',()=>{if(T.arbre)arVue()});
setInterval(()=>{if(T.arbre&&AR.sig!==arSig())arbreMaj()},500); // des points peuvent arriver pendant que l'arbre est ouvert
/* ---- onglet TALENTS : aperçu, avancement, talents à prendre tout de suite ---- */
function talTab(){
  const f=ptsFree(),dispo=TAL.filter(talCan),o=RINGS.filter(r=>r.ok()).length,nx=RINGS[o],z=[670,1090,1530,1690][o-1];
  let h=`<div class="tal-head"><div><b>${f}</b> point${f>1?'s':''} de talent<small>${lvTitle(S.rpg.lv)} · niveau ${S.rpg.lv}</small></div><button class="bigbtn o" data-arbre>OUVRIR L'ARBRE (T)</button></div>
  <button class="ar-mini" data-arbre aria-label="Ouvrir l'arbre des talents"><svg viewBox="${-z} ${-z*.8} ${z*2} ${z*1.6}">${arbreSvg(true)}</svg></button>
  ${PATHS.map((P,p)=>{const [a,b]=arAvance(p);return`<div class="affr"><span style="color:${P[3]}">${P[1]}</span><div class="bar"><i style="width:${a/b*100}%;background:${P[3]}"></i></div><span>${a}/${b}</span></div>`}).join('')}
  ${nx?`<div class="ms">🔒 Anneau ${o+1} « ${nx.n} » : ${nx.how.toLowerCase()}</div>`:'<div class="ms on">✔ Les 4 anneaux sont ouverts</div>'}
  <div class="section">${dispo.length?'À APPRENDRE MAINTENANT':'RIEN À APPRENDRE POUR L\'INSTANT'}</div>`;
  h+=dispo.sort((a,b)=>b.a-a.a||(b.ult||0)-(a.ult||0)).map(t=>{const c=talCost(t);return`<div class="card" data-talc="${t.id}"><div class="ic" style="color:${talCol(t)}">${t.ic}</div><div><div class="t">${t.n} <span style="color:var(--dim)">${tl(t.id)}/${t.max===Infinity?'∞':t.max}</span></div><div class="d">${talDesc(t)}</div></div><button class="buy ok">${c} pt${c>1?'s':''}</button></div>`}).join('');
  if(Object.keys(S.rpg.car).length)h+=`<div class="section">CHOIX DE CARRIÈRE</div>`+Object.entries(S.rpg.car).map(([lv,k])=>{const c=CAREER.find(c=>c.lv==lv);return c?`<div class="ms on">✔ Niv. ${lv} — ${c[k][0]} : ${c[k][1]}</div>`:''}).join('');
  return h;
}
