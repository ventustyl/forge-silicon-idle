/* interface/son-options.js — son, statistiques, graphiques, options */
'use strict';
/* ================= SOUND ================= */
let AC=null;
function sfx(k){
  if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();}catch(e){return}
  const P={click:[[520+T.combo*80,.05,'square',.04]],buy:[[440,.06,'triangle',.08],[880,.08,'triangle',.06,.05]],no:[[140,.1,'sawtooth',.05]],
    event:[[523,.1,'triangle',.08],[659,.1,'triangle',.08,.08],[784,.18,'triangle',.08,.16]],gold:[[1200,.08,'sine',.06],[1600,.1,'sine',.05,.07]],
    bad:[[220,.2,'sawtooth',.06],[160,.25,'sawtooth',.06,.15]],cine:[[55,1.4,'sine',.18],[110,1.2,'triangle',.05],[220,.9,'sine',.03,.25],[330,.9,'sine',.025,.5],[440,1.1,'sine',.02,.75]],frag:[[1800,.05,'square',.02],[600,.06,'square',.02,.05],[2400,.08,'sine',.03,.1]],key:[[1400+Math.random()*400,.015,'square',.012]],
    ok:[[660,.06,'triangle',.06],[990,.1,'triangle',.06,.06]],lvl:[[523,.12,'triangle',.07],[659,.12,'triangle',.07,.09],[784,.12,'triangle',.07,.18],[1047,.35,'triangle',.08,.27],[1568,.4,'sine',.03,.3]],ach:[[988,.08,'square',.04],[1319,.15,'square',.04,.08]],msg:[[700,.03,'sine',.03]],tick:[[900,.02,'sine',.02]],alarm:[[880,.12,'sine',.025],[660,.14,'sine',.025,.18]]}[k]||[];
  const t0=AC.currentTime;
  for(const [f,d,type,v,dl=0] of P){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t0+dl);g.gain.exponentialRampToValueAtTime(.0001,t0+dl+d);o.connect(g).connect(bus().s);o.start(t0+dl);o.stop(t0+dl+d+.02)}
}
// ambient: hum follows clock & load, fan noise follows temperature, soft alarm while throttling
let AMB=null;
function ambTick(){
  if(!AC)return;
  if(!AMB){
    const hum=AC.createOscillator(),hum2=AC.createOscillator(),lp=AC.createBiquadFilter(),hg=AC.createGain();
    hum.type='sawtooth';hum2.type='sine';lp.type='lowpass';lp.frequency.value=300;hg.gain.value=0;
    hum.connect(lp).connect(hg);hum2.connect(hg);hg.connect(bus().a);
    const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),ch=nb.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
    const ns=AC.createBufferSource(),bp=AC.createBiquadFilter(),ng=AC.createGain();ns.buffer=nb;ns.loop=true;bp.type='bandpass';bp.Q.value=.7;ng.gain.value=0;
    ns.connect(bp).connect(ng).connect(bus().a);hum.start();hum2.start();ns.start();AMB={hum,hum2,lp,hg,bp,ng,alarm:0};
  }
  const t=AC.currentTime,on=S.sound?1:0,f=45+D.avgGhz*12;
  AMB.hum.frequency.setTargetAtTime(f,t,.3);AMB.hum2.frequency.setTargetAtTime(f*2,t,.3);AMB.lp.frequency.setTargetAtTime(200+600*T.util,t,.3);
  AMB.hg.gain.setTargetAtTime(on*(.006+.02*T.util),t,.3);
  AMB.bp.frequency.setTargetAtTime(800+20*T.temp,t,.5);AMB.ng.gain.setTargetAtTime(on*clamp((T.temp-35)/60,0,1)*.03,t,.5);
  if(D.thr<1&&S.sound&&S.time>AMB.alarm){AMB.alarm=S.time+1.6;sfx('alarm')}
  musTick();
}
$('#bSound').onclick=()=>{S.sound=!S.sound;$('#bSound').textContent=S.sound?'🔊':'🔇';applyVol()};$('#bSound').textContent=S.sound?'🔊':'🔇';
$('#bStats').onclick=()=>{const h=Math.floor(S.time/3600),m=Math.floor(S.time%3600/60);modal(`<h2 style="color:var(--green)">📊 STATISTIQUES</h2><div class="stats">
Gagné ce run<span>${$f(S.run)}</span><br>Gagné au total<span>${$f(S.life)}</span><br>Tokens traités<span>${fmt(S.tokens)}</span><br>Clics<span>${fmt(S.clicks)}</span><br>
Paquets dorés<span>${S.golden}</span><br>Tape-outs<span>${S.tapeouts}</span><br>Wafers à vie<span>${S.waferLife}</span><br>Multiplicateur global<span>x${(D.mult/buff('income')).toFixed(2)}</span><br>
Succès<span>${achCount()}/${ACH.length}</span><br>Missions<span>${S.missDone}</span><br>Synapses<span>${S.syn} ✦</span><br>Temps de jeu<span>${h}h ${m}m</span></div>
${v8Stats()}
<div class="chart"><h5>REVENUS $/S · 10 DERNIÈRES MINUTES</h5><canvas id="ch1"></canvas><div class="tip"></div></div>
<div class="chart"><h5>REVENUS $/S · CE RUN (ÉCHELLE LOG)</h5><canvas id="ch2"></canvas><div class="tip"></div></div>
<div class="chart"><h5>D'OÙ VIENT L'ARGENT · CE RUN</h5><canvas id="ch3" style="height:130px"></canvas></div>
<div class="chart"><h5>TON HISTOIRE · TEMPS DE JEU PAR CHAPITRE</h5><canvas id="ch4" style="height:${24+CH.length*16}px"></canvas></div>
<h5 style="font-size:10px;letter-spacing:.15em;color:var(--dim);margin:4px 0 6px;text-align:left">COLLECTION</h5>${collection()}
<div class="row" style="margin-top:12px"><button class="bigbtn n" onclick="closeModal()">FERMER</button></div>`);
 requestAnimationFrame(()=>{drawChart('ch1',T.hist.slice(),1,false);drawChart('ch2',S.rh.p.slice(),S.rh.s,true);drawDonut('ch3');drawStory('ch4')})};
// single-series line chart with crosshair + tooltip (hover index `hi`, -1 = none)
function drawChart(id,pts,step,log,hi=-1){
  const c=$('#'+id);if(!c)return;const tip=c.parentElement.querySelector('.tip');
  const w=c.clientWidth,h=c.clientHeight,r=devicePixelRatio||1;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);
  g.font='9px JetBrains Mono';g.fillStyle='#4b5d64';
  if(pts.length<2){g.textAlign='center';g.fillText('Pas encore assez de données',w/2,h/2);return}
  const P={l:50,r:8,t:10,b:18},tr=v=>log?Math.log10(Math.max(v,1e-3)):v,vs=pts.map(tr);
  let lo=log?Math.min(...vs):0,hi2=Math.max(...vs);if(hi2-lo<1e-9)hi2=lo+1;
  const X=i=>P.l+i/(pts.length-1)*(w-P.l-P.r),Y=v=>h-P.b-(tr(v)-lo)/(hi2-lo)*(h-P.t-P.b);
  g.strokeStyle='#1a262b';g.lineWidth=1;g.textAlign='right';g.textBaseline='middle';
  for(let k=0;k<=2;k++){const tv=lo+(hi2-lo)*k/2,y=h-P.b-k/2*(h-P.t-P.b);g.beginPath();g.moveTo(P.l,y);g.lineTo(w-P.r,y);g.stroke();g.fillText($f(log?10**tv:tv),P.l-5,y)}
  g.textBaseline='alphabetic';g.textAlign='left';g.fillText('-'+dur((pts.length-1)*step),P.l,h-4);g.textAlign='right';g.fillText('maintenant',w-P.r,h-4);
  g.beginPath();pts.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));g.lineTo(X(pts.length-1),h-P.b);g.lineTo(X(0),h-P.b);g.closePath();g.fillStyle='rgba(61,255,160,.08)';g.fill();
  g.beginPath();pts.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));g.strokeStyle='#3dffa0';g.lineWidth=2;g.lineJoin='round';g.stroke();
  if(hi>=0){const x=X(hi),y=Y(pts[hi]);g.strokeStyle='#4b5d64';g.lineWidth=1;g.beginPath();g.moveTo(x,P.t);g.lineTo(x,h-P.b);g.stroke();
    g.beginPath();g.arc(x,y,4.5,0,7);g.fillStyle='#3dffa0';g.fill();g.strokeStyle='#0b1114';g.lineWidth=2;g.stroke();
    tip.style.display='block';tip.innerHTML=`<b>${$f(pts[hi])}/s</b> · il y a ${dur((pts.length-1-hi)*step)}`;tip.style.left=clamp(x-tip.offsetWidth/2,0,w-tip.offsetWidth)+'px';tip.style.top=(c.offsetTop-26)+'px'}
  else tip.style.display='none';
  c.onpointermove=e=>{const b=c.getBoundingClientRect();drawChart(id,pts,step,log,clamp(Math.round((e.clientX-b.left-P.l)/(w-P.l-P.r)*(pts.length-1)),0,pts.length-1))};
  c.onpointerleave=()=>drawChart(id,pts,step,log);
}
$('#bSet').onclick=()=>{let ex='';try{ex=btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){}
 modal(`<h2>⚙ OPTIONS</h2><h5 style="font-size:10px;letter-spacing:.2em;color:var(--dim);margin-bottom:8px">APPARENCE DE LA PUCE</h5>
 <div class="skins">${Object.entries(SKINS).map(([k,s])=>`<button class="skin ${S.skin===k?'on':''}" data-sk="${k}" ${s.ok()?'':'disabled'}><i>${s.c.map(c=>`<b style="background:${c}"></b>`).join('')}</i>${s.ok()?s.n:'🔒 '+s.how}</button>`).join('')}</div>
 <h5 style="font-size:10px;letter-spacing:.2em;color:var(--dim);margin-bottom:8px">NOM DE LA PUCE</h5><input id="oName" maxlength="16" placeholder="NEURON-0" value="${(S.chipName||'').replace(/"/g,'')}" style="width:100%;margin-bottom:14px;background:#05090b;color:var(--txt);border:1px solid var(--line);border-radius:8px;font:12px var(--mono);padding:8px">
 <h5 style="font-size:10px;letter-spacing:.2em;color:var(--dim);margin-bottom:8px">ACCESSIBILITÉ</h5><div class="row" style="margin-bottom:10px"><button class="bigbtn n" id="oCb">DALTONIEN : ${S.cb?'OUI':'NON'}</button><button class="bigbtn n" id="oFs">TEXTE : ${Math.round((S.fs||1)*100)}%</button><button class="bigbtn n" id="oHold">MAINTENIR ESPACE : ${S.hold?'OUI':'NON'}</button></div>
 <p style="font-size:11px">Raccourcis clavier : appuie sur <b>H</b>.</p>
 <div class="row" style="margin-bottom:14px"><button class="bigbtn n" id="oFx">EFFETS RÉDUITS : ${S.lowfx?'OUI':'NON'}</button></div><p style="font-size:11px">Effets réduits : coupe tremblements, flashs, halos lumineux et réduit les particules. Plus fluide sur les petits appareils.</p><div class="row" style="margin-bottom:14px"><button class="bigbtn n" id="oSci">NOTATION : ${S.v8.sci?'SCIENTIFIQUE':'COURTE'}</button><button class="bigbtn n" id="oVib">VIBRATIONS : ${S.v8.vib?'OUI':'NON'}</button></div>${v9Opts()}<h5 style="font-size:10px;letter-spacing:.2em;color:var(--dim);margin-bottom:8px">SON</h5>
 <div class="row" style="margin-bottom:10px"><button class="bigbtn n" id="oSnd">SON : ${S.sound?'OUI':'COUPÉ'}</button><button class="bigbtn n" id="oMus">MUSIQUE : ${S.music?'OUI':'NON'}</button></div>
 ${[['m','Général'],['s','Effets'],['a','Ambiance'],['mu','Musique']].map(([k,n])=>`<label class="vol"><span>${n}</span><input type="range" min="0" max="100" value="${Math.round((S.vol[k]??1)*100)}" data-vol="${k}"><span id="vv_${k}">${Math.round((S.vol[k]??1)*100)}%</span></label>`).join('')}
 <h5 style="font-size:10px;letter-spacing:.2em;color:var(--dim);margin:14px 0 8px">SAUVEGARDE</h5>
 <p style="font-size:11px">Sauvegarde auto toutes les 10s. Copie ce code (ou télécharge-le) pour transférer ta partie ou la mettre à l'abri. Les anciens codes restent valables.</p><textarea id="sv" spellcheck="false">${ex}</textarea>
 <div class="row" style="margin-bottom:8px"><button class="bigbtn n" id="oCopy">📋 COPIER</button><button class="bigbtn n" id="oDl">💾 TÉLÉCHARGER</button><button class="bigbtn n" id="oFile">📂 OUVRIR UN FICHIER</button><input type="file" id="oFin" accept=".txt,.json,text/plain,application/json" style="display:none"></div>
 <p id="oMsg" style="font-size:11px;min-height:1.2em;margin-bottom:8px"></p>
 <div class="row"><button class="bigbtn g" id="oImp">IMPORTER</button><button class="bigbtn n" id="oRst" style="color:var(--red)">TOUT EFFACER</button><button class="bigbtn n" onclick="closeModal()">FERMER</button></div>`);
 const msg=(t,ok)=>{$('#oMsg').textContent=t;$('#oMsg').style.color=ok?'var(--green)':'var(--red)'};
 $('#oSnd').onclick=()=>{S.sound=!S.sound;$('#bSound').textContent=S.sound?'🔊':'🔇';$('#oSnd').textContent='SON : '+(S.sound?'OUI':'COUPÉ');applyVol()};
 $('#oMus').onclick=()=>{S.music=!S.music;$('#oMus').textContent='MUSIQUE : '+(S.music?'OUI':'NON');applyVol()};
 $('#mbox').querySelectorAll('[data-vol]').forEach(r=>r.oninput=()=>{S.vol[r.dataset.vol]=r.value/100;$('#vv_'+r.dataset.vol).textContent=r.value+'%';applyVol()});
 $('#oCopy').onclick=()=>{const t=$('#sv');t.select();(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>msg('Code copié dans le presse-papiers.',1)).catch(()=>{try{document.execCommand('copy');msg('Code copié.',1)}catch(e){msg('Copie impossible : sélectionne le texte à la main.')}})};
 $('#oDl').onclick=()=>{try{const b=new Blob([$('#sv').value],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='forge-sauvegarde-'+new Date().toISOString().slice(0,10)+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);msg('Fichier téléchargé.',1)}catch(e){msg('Téléchargement impossible sur ce navigateur.')}};
 $('#oFile').onclick=()=>$('#oFin').click();
 $('#oFin').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>2e6){msg('Fichier trop gros pour une sauvegarde.');return}const r=new FileReader();r.onload=()=>{$('#sv').value=String(r.result).trim();msg('Fichier chargé. Clique sur IMPORTER pour l\'appliquer.',1)};r.onerror=()=>msg('Lecture du fichier impossible.');r.readAsText(f)};
 $('#mbox').querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{S.skin=b.dataset.sk;applySkin();renderShop(true);$('#mbox').querySelectorAll('[data-sk]').forEach(x=>x.classList.toggle('on',x===b));sfx('buy')});
 $('#oName').oninput=e=>{S.chipName=e.target.value.replace(/[<>&"]/g,'').slice(0,16)};
 $('#oCb').onclick=()=>{S.cb=!S.cb;applyA11y();$('#oCb').textContent='DALTONIEN : '+(S.cb?'OUI':'NON');renderShop(true)};
 $('#oFs').onclick=()=>{S.fs=(S.fs||1)>=1.3?1:Math.round(((S.fs||1)+.15)*100)/100;applyA11y();$('#oFs').textContent='TEXTE : '+Math.round(S.fs*100)+'%'};
 $('#oHold').onclick=()=>{S.hold=!S.hold;$('#oHold').textContent='MAINTENIR ESPACE : '+(S.hold?'OUI':'NON')};
 $('#oFx').onclick=()=>{S.lowfx=!S.lowfx;applyFx();$('#oFx').textContent='EFFETS RÉDUITS : '+(S.lowfx?'OUI':'NON')};
 $('#oSci').onclick=()=>{S.v8.sci=SCI=S.v8.sci?0:1;$('#oSci').textContent='NOTATION : '+(SCI?'SCIENTIFIQUE':'COURTE');renderShop(true)};
 v9OptsBind();
 $('#oVib').onclick=()=>{S.v8.vib=S.v8.vib?0:1;$('#oVib').textContent='VIBRATIONS : '+(S.v8.vib?'OUI':'NON');vib(40)};
 $('#oImp').onclick=()=>{const o=parseSave($('#sv').value);if(!o){msg('Code invalide : ce n\'est pas une sauvegarde FORGE.');return}S=Object.assign(fresh(),o);save();location.reload()};
 $('#oRst').onclick=()=>{if($('#oRst').dataset.c){S=fresh();try{localStorage.removeItem(KEY)}catch(e){}location.reload()}else{$('#oRst').dataset.c=1;$('#oRst').textContent='SÛR ? RECLIQUE'}};
};

