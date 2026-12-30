/* interface/a-faire.js — panneau « À faire » : objectifs épinglés et volets repliables */
'use strict';
const PIN_MAX=2; // en plus de la quête principale, toujours en haut
const pinB=k=>{const on=S.v12.pin.includes(k);return`<button class="pn ${on?'on':''}" data-pn="${k}" aria-pressed="${on}" title="${on?'Ne plus épingler':'Épingler en haut du panneau'}">📌</button>`};
// tout ce qu'on peut épingler. La clé reste la même tant que l'objectif existe : q quête, m mission, o objectif de chapitre, d défi du jour
function todoItems(){
  const o=[],add=(k,t,p,v,h)=>o.push({k,t,p:clamp(p||0,0,1),v:v||'',h});
  for(const x of act11())if(x[0].main===undefined){const st=x[0].steps[x[1].s];add('q:'+x[0].id,`<b style="color:${WHO[x[0].who][1]}">★ ${x[0].name}</b>`,st.talk||st.fork?.99:stPg(st,x[1]),'',qBloc(x))}
  for(const m of S.missions){const d=MI[m.k];if(!d)continue;const p=clamp(misProg(m),0,m.goal),f=d.f||Math.floor;add('m:'+m.k,d.txt(m.goal),p/m.goal,f(p)+' / '+f(m.goal))}
  const c=Math.min(S.chapter,CHO.length-1);if(c>=0)CHO[c].forEach(([t],j)=>{if(!S.rpg.cho[c+'_'+j])add('o:'+c+'_'+j,t,0,'chapitre '+(c+1))});
  const q=S.v8.dq;if(q&&S.life>=50)for(const x of q.l){const d=DQ.find(d=>d[0]===x.k);if(!d||x.done)continue;const v=clamp(d[3]()-x.base,0,x.goal);add('d:'+x.k,d[1].replace('{g}',x.goal),v/x.goal,Math.floor(v)+' / '+x.goal+' · défi du jour')}
  return o}
// les objectifs épinglés, puis les plus proches de la fin. Un choix automatique reste en place jusqu'à ce qu'il soit fini.
function todoPins(){
  const l=todoItems(),by=k=>l.find(x=>x.k===k),mine=S.v12.pin.map(by).filter(Boolean).slice(0,PIN_MAX),n=PIN_MAX-mine.length;
  const auto=(T.pinA||[]).map(by).filter(x=>x&&!mine.includes(x)).slice(0,n);
  for(const x of l.filter(x=>!mine.includes(x)&&!auto.includes(x)).sort((a,b)=>b.p-a.p)){if(auto.length>=n)break;auto.push(x)}
  T.pinA=auto.map(x=>x.k);return[...mine,...auto]}
function renderTodo(){
  const P=todoPins(),h=P.map(x=>`<div class="mi">${pinB(x.k)}${x.t}${x.v?` <small>${x.v}</small>`:''}${x.h||(x.k[0]==='o'?'':`<div class="bar"><i style="width:${x.p*100}%;background:var(--gold)"></i></div>`)}</div>`).join(''),el=$('#pinL');
  $('#gPin').style.display=P.length?'':'none';if(el._h!==h){el._h=h;el.innerHTML=h}
  for(const b of document.querySelectorAll('.rep-h')){const on=!!S.v12.open[b.dataset.rep];if(b.getAttribute('aria-expanded')!==String(on)){b.setAttribute('aria-expanded',on);b.parentElement.classList.toggle('ouvert',on)}}
}
$('#todo').addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-pn]');if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.pn,l=todoItems();
  const p=S.v12.pin.filter(x=>l.some(y=>y.k===x));S.v12.pin=p.includes(k)?p.filter(x=>x!==k):[...p,k].slice(-PIN_MAX);
  sfx('tick');renderMissions();renderCho();dqRender();renderTodo()});
$('#todo').addEventListener('click',e=>{const b=e.target.closest('.rep-h');if(!b)return;const k=b.dataset.rep;S.v12.open[k]=S.v12.open[k]?0:1;sfx('tick');renderTodo()});
