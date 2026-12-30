/* interface/ecran-titre.js — écran titre : commencer, continuer, nouvelle partie */
'use strict';
/* Tant que T.titre vaut 1, la partie est en attente : pas de boucle, pas de sauvegarde
   (S.last reste intact, donc les gains hors ligne sont comptés au moment de CONTINUER). */
const TI_DIRECT='forge_direct'; // posé avant un rechargement pour entrer dans le jeu sans repasser par le titre
function ecranTitre(lancer){
  let direct=null;try{direct=sessionStorage.getItem(TI_DIRECT);sessionStorage.removeItem(TI_DIRECT)}catch(e){}
  const el=$('#titre');if(direct){el.remove();lancer();return}
  T.titre=1;$('#app').inert=true;
  const partie=S.life>0||S.time>10,zone=$('#tiZone'),c=$('#tiCv'),g=c.getContext('2d');
  const t0=performance.now();let w=0,h=0,chip,voies=[];

  /* ---- décor : la puce du joueur, alimentée par des pistes ---- */
  function piste(pts,col){let len=0;const seg=pts.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]);len+=l;return l});voies.push({pts,seg,len,col,ph:Math.random(),v:rnd(90,170)})}
  function taille(){
    const r=Math.min(2,devicePixelRatio||1);w=innerWidth;h=innerHeight;c.width=w*r;c.height=h*r;g.setTransform(r,0,0,r,0,0);
    const s=Math.min(h*.27,w*.4,250),x=w/2,y=h*.29,m=s/2,pas=s*.8/6;chip={s,x,y};voies=[];
    const IN='#39d6ff',OUT='#3dffa0';
    for(let i=0;i<7;i++){const k=i-3,px=x+k*pas,py=y+k*pas;
      const dx=k*s*.16,ya=y-m-s*.25;piste([[px+dx,-10],[px+dx,ya-Math.abs(dx)],[px,ya],[px,y-m]],i%2?IN:OUT);
      const up=(6-i)*s*.04,xl=s*.18;
      for(const d of [-1,1])piste([[d<0?-10:w+10,py-up],[x+d*(m+xl+up),py-up],[x+d*(m+xl),py],[x+d*m,py]],d<0?IN:OUT);
      if(k){const yb=y+m+s*(.1+(3-Math.abs(k))*.08);piste([[k<0?-10:w+10,yb],[px,yb],[px,y+m]],k<0?IN:OUT)}
    }
    $('.ti-bas').style.top=y+m+s*.36+'px';
    if(S.lowfx)dessin(1e5);
  }
  function point(v,d){let i=0;while(i<v.seg.length-1&&d>v.seg[i]){d-=v.seg[i];i++}const a=v.pts[i],b=v.pts[i+1],k=clamp(d/v.seg[i],0,1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
  function dessin(ms){
    const t=ms/1000,{s,x,y}=chip,X=x-s/2,Y=y-s/2,col=CL_COL[0];
    const boite=(a,b,l,r)=>{g.beginPath();g.roundRect(a,b,l,l,r)};
    g.clearRect(0,0,w,h);
    const trace=clamp(t/1.1,0,1);g.lineWidth=1.5;
    for(const v of voies){
      g.strokeStyle=hexA(v.col,.2);g.setLineDash([v.len*trace,v.len]);g.beginPath();v.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
      if(t>1.1&&!S.lowfx){let d=(v.ph*v.len+(t-1.1)*v.v)%v.len;if(v.col==='#3dffa0')d=v.len-d;const [a,b]=point(v,d);
        g.fillStyle=hexA(v.col,.18);g.beginPath();g.arc(a,b,7,0,7);g.fill();g.fillStyle=v.col;g.beginPath();g.arc(a,b,2.4,0,7);g.fill()}
    }
    g.setLineDash([]);
    const feu=clamp((t-1)/.8,0,1);
    const halo=g.createRadialGradient(x,y,s*.2,x,y,s*1.3);halo.addColorStop(0,hexA(col,.2*feu));halo.addColorStop(1,hexA(col,0));g.fillStyle=halo;g.fillRect(x-s*1.3,y-s*1.3,s*2.6,s*2.6);
    g.fillStyle='rgba(201,162,74,.75)';for(let i=0;i<7;i++){const o=s*.1+i*s*.8/6-2.5;g.fillRect(X+o,Y-6,5,5);g.fillRect(X+o,Y+s+1,5,5);g.fillRect(X-6,Y+o,5,5);g.fillRect(X+s+1,Y+o,5,5)}
    boite(X,Y,s,s*.055);g.fillStyle='#091013';g.fill();g.strokeStyle=hexA(col,.35+.5*feu);g.lineWidth=2;g.stroke();
    const n=Math.max(...S.cl.map(k=>k.cores||1)),pad=s*.09,cs=(s-2*pad)/4,q=cs*.8;
    for(let k=0;k<16;k++){const a=X+pad+(k%4)*cs+cs*.1,b=Y+pad+(k>>2)*cs+cs*.1,on=k<n&&t>1+k*.05;
      boite(a,b,q,4);
      if(on){const p=S.lowfx?.6:.5+.3*Math.sin(t*2.1+k*1.7);g.fillStyle=hexA(col,p);g.fill();g.strokeStyle=col;g.lineWidth=1;g.stroke()}
      else{g.strokeStyle='#22323a';g.lineWidth=1;g.stroke()}}
  }
  function boucle(now){if(!el.isConnected||S.lowfx)return;requestAnimationFrame(boucle);dessin(now-t0);if(T.titre&&AC)musTick()}

  /* ---- menus ---- */
  function bouton(txt,fn,cls,sous){const b=document.createElement('button');b.className='ti-b '+(cls||'');b.textContent=txt;if(sous){const s=document.createElement('small');s.textContent=sous;b.append(s)}b.onclick=e=>{e.stopPropagation();fn()};return b}
  function menu(texte,...bs){
    el.classList.add('menu');const m=document.createElement('div');m.className='ti-menu';
    if(texte){const p=document.createElement('p');p.textContent=texte;m.append(p)}
    m.append(...bs);zone.replaceChildren(m);bs[0].focus();
  }
  function accueil(){
    const quand=S.last?new Date(S.last).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
    const ch=CH[Math.max(0,S.chapter)];
    menu('',bouton('CONTINUER',entrer,'',`Chapitre ${Math.max(0,S.chapter)+1}, ${ch.title} · niveau ${S.rpg&&S.rpg.lv||1} · ${$f(S.money)}`+(quand?`\nDernière partie : ${quand}`:'')),bouton('NOUVELLE PARTIE',confirmer));
  }
  function confirmer(){
    sfx('no');const oui=bouton('OUI, TOUT RECOMMENCER',nouvelle,'rouge');
    oui.disabled=true;setTimeout(()=>oui.disabled=false,800); // un double-clic sur NOUVELLE PARTIE ne doit rien effacer
    menu('Commencer une nouvelle partie efface ta progression actuelle. Continuer ?',bouton('ANNULER',()=>{sfx('msg');accueil()}),oui);
  }
  // L'ancienne partie va dans la sauvegarde de secours (⚙ Options › SECOURS) ; les réglages de confort sont gardés.
  function nouvelle(){
    try{
      const raw=localStorage.getItem(KEY);if(raw){localStorage.setItem(KEY+'_bak',raw);localStorage.setItem(KEY+'_bakT',String(Date.now()))}
      const n=fresh();for(const k of ['sound','music','vol','lowfx','cb','fs','hold'])n[k]=S[k];
      localStorage.setItem(KEY,JSON.stringify(n));sessionStorage.setItem(TI_DIRECT,'1');
    }catch(e){menu("Impossible d'écrire la sauvegarde dans ce navigateur. Ta partie n'a pas été effacée.",bouton('RETOUR',accueil));return}
    location.reload();
  }
  function entrer(){
    if(!T.titre)return;T.titre=0;removeEventListener('keydown',clavier,true);removeEventListener('resize',taille);
    $('#app').inert=false;if(document.activeElement)document.activeElement.blur();sfx('cine');
    el.classList.add('fin');setTimeout(()=>el.remove(),S.lowfx?0:650);lancer();
  }
  function commencer(){if(el.classList.contains('menu'))return;if(partie){sfx('event');accueil()}else entrer()}

  function clavier(e){
    e.stopImmediatePropagation(); // aucun raccourci du jeu pendant l'écran titre
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    const f=document.activeElement,ok=e.key==='Enter'||e.code==='Space';
    if(e.key==='Enter'&&f.id==='tiSign')return;
    if(ok&&el.contains(f)&&f.tagName==='BUTTON'){e.preventDefault();f.click();return}
    if(!el.classList.contains('menu')){if(ok){e.preventDefault();commencer()}return}
    const bs=[...zone.querySelectorAll('button:enabled')],i=bs.indexOf(f),d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
    if(d){e.preventDefault();bs[(i+d+bs.length)%bs.length].focus()}
    else if(ok){e.preventDefault();bs[0].click()}
    else if(e.key==='Escape')accueil();
  }
  const son=$('#tiSon'),icone=()=>son.textContent=S.sound?'🔊':'🔇';icone();
  son.onclick=e=>{e.stopPropagation();$('#bSound').click();icone();sfx('msg')};
  $('#tiPlein').onclick=e=>{e.stopPropagation();toggleFull()};
  $('#tiGo').textContent=(TOUCH?'TOUCHE':'CLIQUE')+' POUR '+(partie?'POURSUIVRE':'COMMENCER');
  $('#tiSign').onclick=e=>e.stopPropagation();
  el.onclick=commencer;
  addEventListener('keydown',clavier,true);addEventListener('resize',taille);
  taille();requestAnimationFrame(boucle);
  if(S.sound&&S.music&&(S.vol||{}).mu>0)musPrepare(locOf());
}
