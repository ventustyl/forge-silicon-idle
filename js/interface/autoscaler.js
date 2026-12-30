/* interface/autoscaler.js — achats automatiques : choix de l'achat et réglages */
'use strict';
// S.v12.auto : s stratégie (prix = le moins cher, gain = le plus rentable), b part maximale de l'argent par achat (%), p priorité par amélioration (1 d'abord, -1 jamais)
function autoPick(){
  const a=S.v12.auto,max=S.money*a.b/100,base=a.s==='gain'?steadyIncome():0,ok=[];
  for(const [u,i] of hwItems()){const l=upLvl(u,i),pr=a.p[u.id]||0;if(pr<0||S.chapter<u.ch||l>=(u.max??1e9)||u.id==='cluster'&&S.chal==='nocl')continue;
    const c=upCost(u,i,l);if(a.s!=='gain'){ok.push([u,i,c,pr,-c]);continue}
    if(c>max)continue;const g=gainOf(u,i,base);if(g>0||pr)ok.push([u,i,c,pr,g/c])}
  if(a.s==='gain')calc();
  const pick=l=>l.reduce((b,x)=>!b||x[4]>b[4]?x:b,null),d=pick(ok.filter(x=>x[3]>0)); // d'abord les priorités, si elles tiennent dans le budget
  if(d&&d[2]<=max)return d;const r=pick(ok.filter(x=>!x[3]));return r&&r[2]<=max?r:null}
const AU_S={prix:['LE MOINS CHER',"Monte tout petit à petit. C'est le réglage d'origine."],gain:['LE PLUS RENTABLE','Achète ce qui augmente le plus tes revenus pour son prix.']},AU_P={0:'NORMAL',1:"D'ABORD",'-1':'JAMAIS'};
function renderAuto(){
  const el=$('#autoBar'),on=R('autobuy')&&T.tab==='hw',a=S.v12.auto,h=on?`<button data-au="on" class="${S.autoOn?'on':''}" aria-pressed="${!!S.autoOn}">⚙ AUTO : ${S.autoOn?'OUI':'NON'}</button><span>${AU_S[a.s][0].toLowerCase()} · ${a.b} % max</span><button data-au="reg">RÉGLER</button>`:'';
  el.style.display=on?'':'none';if(el._h!==h){el._h=h;el.innerHTML=h}}
$('#autoBar').addEventListener('click',e=>{const b=e.target.closest('[data-au]');if(!b)return;if(b.dataset.au==='on'){S.autoOn=!S.autoOn;sfx('tick');renderAuto()}else autoReglages()});
function autoReglages(){
  const a=S.v12.auto,b=(k,v,on,t,s)=>`<button class="tcard au-b ${on?'on':''}" data-aus="${k}:${v}" aria-pressed="${on}"><b>${t}</b>${s?`<span>${s}</span>`:''}</button>`;
  modal(`<h2>⚙ AUTOSCALER</h2><p>Il achète une amélioration par seconde à ta place.</p>
  <button class="bigbtn ${S.autoOn?'g':'n'}" data-aus="on:1">${S.autoOn?'ACTIF':'EN PAUSE'}</button>
  <h5>QUE CHOISIR ?</h5><div class="au-g">${Object.entries(AU_S).map(([k,[t,s]])=>b('s',k,a.s===k,t,s)).join('')}</div>
  <h5>COMBIEN DÉPENSER PAR ACHAT, AU MAXIMUM ?</h5><div class="au-g q">${[10,25,50,100].map(n=>b('b',n,a.b===n,n+' %')).join('')}</div>
  <h5>PRIORITÉS</h5><div class="au-p">${UP.filter(u=>S.chapter>=u.ch).map(u=>{const p=a.p[u.id]||0;return`<button data-aus="p:${u.id}" class="p${p}"><span>${u.ic} ${u.name.replace('+ ','')}</span><b>${AU_P[p]}</b></button>`}).join('')}</div>
  <p>Clique sur une amélioration pour changer sa priorité. Un nouveau cluster acheté ainsi est toujours un CPU.</p>
  <div class="row"><button class="bigbtn n" onclick="closeModal()">FERMER</button></div>`,true);
  $('#mbox').querySelectorAll('[data-aus]').forEach(x=>x.onclick=()=>{const [k,v]=x.dataset.aus.split(':');
    if(k==='on')S.autoOn=!S.autoOn;else if(k==='s')a.s=v;else if(k==='b')a.b=+v;else a.p[v]={0:1,1:-1,'-1':0}[a.p[v]||0];
    sfx('tick');const y=$('#mbox').scrollTop;autoReglages();$('#mbox').scrollTop=y;renderAuto()})}
