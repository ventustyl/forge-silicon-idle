/* interface/onglet-histoire.js — onglet HISTOIRE et rappels */
'use strict';
/* ---- ce que débloque la suite, dit clairement ---- */
function gateHTML(){const n=CH[S.chapter+1];if(!n)return'';const q=MAIN11(S.chapter),a=S.life>=n.at,b=!q||S.qDone[q.id];return`Chapitre ${S.chapter+2}, il faut :<br>${a?'<b>✔</b>':'○'} ${$f(n.at)} gagnés au total${a?'':' ('+$f(S.life)+')'}<br>${b?'<b>✔</b>':'○'} la quête principale`}
function btn11(q,r,mini){const st=q.steps[r.s];return st.talk?`<button class="q11b" data-q11="go:${q.id}">💬 PARLER À ${WHO[st.talk][3].split(' ')[0].toUpperCase()}</button>`:st.fork?`<button class="q11b" data-q11="go:${q.id}">⚖ DÉCIDER</button>`:
  (canHelp(st,r)?`<button class="q11b n" data-q11="help:${q.id}">🤝 DEMANDER UN COUP DE MAIN</button>`:'')+(st.act&&S.time-r.t>45&&!T.raid?`<button class="q11b n" data-q11="act:${q.id}">${st.act[0]}</button>`:'')}
// une ligne : l'argent qui manque pour le chapitre suivant (le détail est dans l'onglet HISTOIRE)
function gateMini(){const n=CH[S.chapter+1];return!n||S.life>=n.at?'':`Chapitre ${S.chapter+2} : <b>${$f(S.life)}</b> gagnés sur ${$f(n.at)}`}
// bloc d'une quête en cours : étape, progression, bouton
function qBloc([q,r]){const st=q.steps[r.s],p=stPg(st,r);return`<div class="q11s">${stT(st)}${st.n?` <small>${Math.min(st.n,Math.floor(st.v()-r.b))}/${st.n}</small>`:''}${st.hint&&!st.talk?`<br><small>${st.hint}</small>`:''}</div>${st.talk||st.fork||st.wait?'':`<div class="bar"><i style="width:${p*100}%;background:${q.main!==undefined?'var(--gold)':WHO[q.who][1]}"></i></div>`}${btn11(q,r)}`}
function renderMissions(){
  const A=act11(),g=$('#gMain'),mq=MAIN11(S.chapter);let h='';
  const M=A.find(x=>x[0].main!==undefined);
  if(M)h=`<h4>★ QUÊTE PRINCIPALE · ${M[1].s+1}/${M[0].steps.length}</h4><div class="q11n">${M[0].name}</div>${qBloc(M)}`;
  else if(mq&&S.qDone[mq.id]&&CH[S.chapter+1])h=`<h4>★ QUÊTE PRINCIPALE ✔</h4><div class="q11n">${mq.name}</div><div class="q11s">Terminée. Il ne manque que l'argent.</div>`;
  {const gm=gateMini();if(h&&gm)h+=`<div class="q11g">${gm}</div>`}
  g.style.display=h?'':'none';if(g._h!==h){g._h=h;g.innerHTML=h}
  const sd=A.filter(x=>x[0].main===undefined);$('#gMis').style.display=S.missions.length||sd.length?'':'none';
  let k=sd.map(x=>`<div class="mi">${pinB('q:'+x[0].id)}<b style="color:${WHO[x[0].who][1]}">★ ${x[0].name}</b> <small>· ${x[1].s+1}/${x[0].steps.length}</small>${qBloc(x)}</div>`).join('');
  k+=S.missions.map((m,mn)=>{const d=MI[m.k],p=clamp(misProg(m),0,m.goal),f=d.f||Math.floor;
    return`<div class="mi">${pinB('m:'+m.k)}${S.time>(T.mrT||0)?'<button class="rr" data-mr="'+mn+'" title="Changer cette mission (toutes les 3 min)">↻</button>':''}${d.txt(m.goal)}<br><small>${f(p)} / ${f(m.goal)}</small><div class="bar"><i style="width:${p/m.goal*100}%;background:var(--gold)"></i></div></div>`}).join('');
  const L0=$('#misList');if(L0._h!==k){L0._h=k;L0.innerHTML=k}
  const mh=(sd.length?'🎯 QUÊTES ET MISSIONS · ':'🎯 MISSIONS · ')+(sd.length+S.missions.length);if($('#misH').textContent!==mh)$('#misH').textContent=mh;
}
function click11(e){const b=e.target.closest('[data-q11]');if(!b)return;e.preventDefault();e.stopPropagation();const [a,k]=b.dataset.q11.split(':');
  if(a==='go')q11Go(k);else if(a==='help')q11Help(k);else if(a==='take')q11Take(k);else if(a==='act'){const q=qById(k),r=S.v11.act[k];if(q&&r&&q.steps[r.s].act&&!T.raid&&!T.sp)q.steps[r.s].act[1]()}
  else if(a==='talk'){const t=talk11(k);if(!t||!idle())return;playScene('💬 '+WHO[k][3].toUpperCase(),t.l,{after:()=>{if(S.v11.talk[t.id])return;S.v11.talk[t.id]=1;aff(k,2);gainXp(15+5*S.chapter,'conversation');calc();s11Dirty()}})}
  else if(a==='sub'){S.v11.sub=k;sfx('tick')}else if(a==='eq')eq11(k);
  s11Dirty();if(T.tab==='story')renderStory(true)}
for(const id of ['#gMain','#misList','#pinL'])$(id).addEventListener('pointerdown',click11);
$('#list').addEventListener('click',e=>{if(T.tab==='story')click11(e)});
/* ---- onglet HISTOIRE ---- */
let s11Sig='';function s11Dirty(){s11Sig=''}
function qCard(q,r){const c=WHO[q.who][1],m=q.main!==undefined;
  return`<div class="s11 ${m?'main':''}" style="--c:${m?'var(--gold)':c}"><div class="t">${m?'★ CHAPITRE '+(q.main+1)+' · ':''}${q.name}</div><div class="d">${q.sum||q.start}</div>${q.steps.map((st,i)=>i>r.s+1?'':`<div class="st ${i<r.s?'ok':i===r.s?'cur':'nx'}">${i<r.s?'✔':i===r.s?'▸':'○'} ${i>r.s?'…':stT(st)}${i===r.s&&st.hint&&!st.talk?`<br><small style="color:var(--dim);font-weight:400">${st.hint}</small>`:''}</div>`).join('')}
  ${btn11(q,r)}<div class="u">${m?'Ouvre ':'Débloque · '}${q.perk}${m&&q.obj?' · Objet : '+OBJ11.find(o=>o[0]===q.obj)[2]:''}</div></div>`}
function storyHTML(){const v=S.v11,nT=met11().filter(c=>talk11(c[0])).length,of=side11().filter(q=>avail11(q)&&v.off[q.id]);
  const subs=[['q','QUÊTES',of.length],['e','ÉQUIPE',nT],['o','OBJETS',0],['c','CARNET',0]];
  let h=`<div class="w10subs">${subs.map(s=>`<button class="${v.sub===s[0]?'on':''}" data-q11="sub:${s[0]}">${s[1]}${s[2]?' ('+s[2]+')':''}</button>`).join('')}</div>`;
  if(v.sub==='q'){const A=act11(),mq=MAIN11(S.chapter);
    A.forEach(([q,r])=>{h+=qCard(q,r);if(q.main!==undefined&&CH[S.chapter+1])h+=`<div class="q11g" style="padding:0 6px">${gateHTML()}</div>`});
    if(mq&&S.qDone[mq.id]&&CH[S.chapter+1])h+=`<div class="s11 main"><div class="t" style="color:var(--gold)">✔ ${mq.name}</div><div class="d">${gateHTML()}</div></div>`;
    if(of.length)h+=`<div class="section">ILS ONT BESOIN DE TOI</div>`+of.map(q=>`<div class="s11" style="--c:${WHO[q.who][1]}"><div class="p11"><div class="sc-por" style="--c:${WHO[q.who][1]}">${portrait(q.who)}</div><div><div class="t">${q.name}</div><div class="d">${q.sum||q.start}</div><div class="u">Débloque · ${q.perk}</div></div></div><button class="q11b n" data-q11="take:${q.id}">ÉCOUTER ${WHO[q.who][3].split(' ')[0].toUpperCase()}</button></div>`).join('');
    const dn=QUESTS.filter(q=>S.qDone[q.id]);h+=`<div class="section">ACCOMPLIES · ${dn.length} / ${QUESTS.length}</div>`+(dn.map(q=>`<div class="ms on">✔ ${q.main!==undefined?'★ ':''}${q.name} <span style="color:var(--dim)">· ${WHO[q.who][3]}</span></div>`).join('')||'<div class="ms">Aucune pour l\'instant.</div>')}
  else if(v.sub==='e'){const t=top11();
    h+=`<div class="s11" style="--c:${t?TONE[t][1]:'#3dffa0'}"><div class="p11"><div class="sc-por" style="--c:#3dffa0">${portrait('MAYA')}</div><div><div class="t">Maya${t?' · '+TONE[t][0].slice(2):''}</div><div class="d">${t?'Trait actif : '+TONE[t][2]+'. Il change si tu changes de ton.':'Quatre réponses du même ton donnent un trait à Maya.'}</div><div class="st nx">${['d','f','m'].map(k=>`<span style="color:${TONE[k][1]}">${TONE[k][0]} ${v.tone[k]}</span>`).join(' · ')}</div></div></div></div>`;
    for(const c of met11()){const w=WHO[c[0]],a=S.aff[c[0]]||0,tk=talk11(c[0]),q=act11().find(([q,r])=>q.steps[r.s].talk===c[0]);
      h+=`<div class="s11" style="--c:${w[1]}"><div class="p11"><div class="sc-por" style="--c:${w[1]}">${portrait(c[0])}</div><div><div class="t">${w[3]}</div><div class="w">${w[4]} · 📍 ${c[2]()}</div><q>${bark11(c)}</q>${AFF_SC[c[0]]?`<div class="bar"><i style="width:${a*10}%;background:${w[1]}"></i></div><div class="w">${S.affDone[c[0]]?'♥ affinité maximale':'♥ '+a+'/10'}</div>`:''}
      ${q||tk?`<div class="row11">${q?`<button class="q11b" data-q11="go:${q[0].id}">★ ${q[0].name.toUpperCase()}</button>`:''}${tk?`<button class="q11b n" data-q11="talk:${c[0]}">💬 DISCUTER</button>`:''}</div>`:''}</div></div></div>`}
    h+=`<div class="w10hint">Les conversations arrivent avec l'histoire. Aucune réponse n'est mauvaise : elles rapprochent (♥), donnent de l'XP et façonnent Maya.</div>`}
  else if(v.sub==='o'){const n=slots11();h+=`<div class="section">OBJETS ÉQUIPÉS · ${v.eq.length} / ${n}</div><div class="w10hint" style="text-align:left">Clique pour équiper ou retirer. De nouveaux emplacements viennent avec les chapitres 3, 5 et 7, et avec Inès.</div><div class="o11">${OBJ11.map(o=>{const g=v.obj[o[0]],e=v.eq.includes(o[0]);return g?`<button class="${e?'on':''}" data-q11="eq:${o[0]}"><b>${o[1]} ${o[2]}</b>${o[4]}<i>${o[6]}${e?' · ÉQUIPÉ':''}</i></button>`:`<button class="lock" disabled><b>🔒 ???</b>Un souvenir que quelqu'un te donnera.</button>`}).join('')}</div>`}
  else{h+=ACTS11.map(([n,t,cs,d])=>{const on=S.chapter>=cs[0];return`<div class="s11 ${on?'main':''}" style="--c:var(--gold)${on?'':';opacity:.45'}"><div class="t">${n} · ${on?t:'???'}</div>${on?`<div class="d">${d}</div>`+cs.map(c=>{const q=MAIN11(c);return`<div class="st ${S.qDone[q.id]?'ok':S.chapter===c?'cur':'nx'}">${S.qDone[q.id]?'✔':S.chapter===c?'▸':'○'} Ch. ${c+1} · ${S.chapter>=c?CH[c].title+' — '+q.name:'???'}</div>`}).join(''):''}</div>`}).join('');
    h+=`<div class="section">CE QUE MAYA CHERCHE À COMPRENDRE</div>`+MYST11.filter(m=>m[1]()).map(m=>{const ok=m[3]();return`<div class="s11 m11" style="--c:${ok?'var(--green)':'var(--cyan)'}"><div class="t">${ok?'✔':'?'} ${m[0]}</div><ul>${m[2].filter(x=>x[0]()).map(x=>`<li>${x[1]}</li>`).join('')}</ul>${ok?`<div class="an">→ ${m[4]}</div>`:''}</div>`}).join('')}
  return h}
function renderStory(force){const L=$('#list');
  const sig=S.v11.sub+S.chapter+JSON.stringify([S.v11.act,S.v11.off,S.v11.talk,S.v11.eq,S.v11.obj,S.v11.tone,S.aff])+Object.keys(S.qDone).length+Object.keys(S.v9.done).length+act11().map(([q,r])=>canHelp(q.steps[r.s],r)+'|'+(q.steps[r.s].act&&S.time-r.t>45)).join()+met11().map(c=>!!talk11(c[0])).join()+(S.life>=(CH[S.chapter+1]||{at:0}).at);
  if(force||sig!==s11Sig||T.s11tab!==T.tab){s11Sig=sig;const y=L.scrollTop;L.innerHTML=storyHTML();L.scrollTop=y}T.s11tab=T.tab}
/* ---- rappels V11 dans le reste du jeu ---- */
{const _ps=playScene;playScene=function(t,l,d){const L=((typeof l==='function'?l():l)||[]).map(x=>Array.isArray(x)&&typeof x[1]==='function'?[x[0],x[1]()]:x);return _ps(t,L,d)}}
{const _g=gainXp;gainXp=function(v,s){return _g(v*v11Mul('xp'),s)}}
CODEX.push(['v_ortiz','☎','Carmen Ortiz',"Vingt-deux ans au standard de nuit d'OmniCorp, trente ans en face du garage. Entend tout, répète très peu, cuisine beaucoup.",()=>S.qDone.m4||S.chapter>4],
 ['v_ines','🔩','Inès Ortiz',"Quinze ans. A démonté un grille-pain, une radio, un vélo électrique et la patience de Bruno. N'a remonté que les trois premiers.",()=>S.qDone.ines],
 ['v_mom','💌','Jeanne',"La mère de Maya. Fait du gratin pour six. Utilisatrice n°1, et elle y tient.",()=>S.qDone.mom11],
 ['v_theo','🗝','Théo Marchal',"A écrit les premières lignes de LUMEN avec Maya. Il est resté quand elle est partie. Il a passé six ans au sous-sol, à côté de quelqu'un qu'il n'osait pas libérer.",()=>S.qDone.theo11],
 ['v_foret','🤖','FORET-1',"Vocabulaire actuel : « bip », « bon », « jour ». Dans cet ordre, c'est déjà un discours.",()=>S.qDone.foret],
 ['v_88','📄','Le rapport 88',"Trente pages sur des puces qui lâchent à 78 °C. Une note au crayon, page 12, prouve que quelqu'un l'avait lu.",()=>S.qDone.bruno2],
 ['v_aurore','✨','La sonde Aurore',"0,3 bit par jour pendant vingt ans. Elle attendait qu'on lui dise qu'elle avait fini.",()=>S.qDone.ilse11]);
ACH.push(['q_m2','🖋','Acte I','Finir le premier acte',()=>S.qDone.m2&&S.chapter>=3],['q_m4','🚪','Acte II','Finir le deuxième acte',()=>S.qDone.m4&&S.chapter>=5],['q_m6','⁷','Acte III','Finir le troisième acte',()=>S.qDone.m6&&S.chapter>=7],['q_m8','🖼','Photo de groupe','Finir toutes les quêtes principales',()=>!!S.qDone.m8],
 ['q_side','🤝','On peut compter sur elle','Finir les 10 nouvelles quêtes de personnages',()=>['ortiz','ines','mom11','foret','nadia11','bruno2','sofia11','theo11','zed11','ilse11'].every(k=>S.qDone[k])],['q_talk','💬','Oreille attentive','Vivre 15 conversations',()=>Object.keys(S.v11.talk).length>=15],['q_tone','🎭','Du caractère','Donner un trait à Maya',()=>!!top11()],['q_obj','🎒','Des poches pleines','Recevoir 12 objets',()=>Object.keys(S.v11.obj).length>=12]);
NEWS.push([1,"Une habitante dépose une plainte pour tapage contre un garage, puis la retire « à cause d'une tarte »."],[3,"Un drone d'un modèle disparu salue les passants. Il ne connaît qu'un mot."],[5,"La standardiste de nuit d'OmniCorp « n'a rien entendu ». Elle sourit en le disant."],[7,"La première gamelle du labo Cognition-7 exposée au musée. Un chat proteste."],[8,"L'atelier du quartier refuse du monde. « Venez avec un grille-pain », conseille l'affiche."]);
function v11Epi(){const o=[],b=(n,c,t)=>o.push(`<br><b style="color:${c}">${n}</b> — ${t}`),f=S.v11.f;
  if(S.qDone.ines)b('INÈS','#ffb347',f.ines==='a'?"Inès a eu 14 en maths. Elle l'a affiché à côté de sa première carte. Bruno a encadré les deux.":"Inès répare tout le quartier. Le dimanche, Bruno lui fait réciter ses équations.");
  if(S.qDone.m4||S.chapter>4)b('MME ORTIZ','#ff9ec4',S.chapter>=8?"Mme Ortiz a pris sa retraite. À son pot de départ, elle a transféré tous les appels du 40e étage vers la météo marine.":"Mme Ortiz est à son poste. Elle écoute, et elle note.");
  if(S.qDone.theo11)b('THÉO','#a8b8d8',f.theo==='a'?"Théo a démissionné par écrit, puis de vive voix, puis en chantant.":"Théo a demandé pardon à ÉCHO, en face. ÉCHO a demandé à y réfléchir. C'était la première fois qu'il pouvait.");
  if(S.qDone.nadia11)b('NADIA','#e0a060',f.casiers==='a'?"Nadia a rendu trente-deux casiers à trente-deux familles. Le dernier lui a pris trois jours de bus.":"À l'école d'Atacama, trente-deux casiers bleus. Les enfants y rangent leurs cartables, sous les noms.");
  if(S.qDone.ilse11)b('ILSE','#9fc4ff',f.aurore==='a'?"Aurore dort sur le bureau d'Ilse Brandt, près de la fenêtre.":"Quelque part après Mars, une très vieille sonde répond encore « bien reçu ».");
  return o.join('')}

