/* interface/graphiques.js — arbre R&D, donut, frise */
'use strict';
/* ---- visual R&D tree ---- */
function rdTree(){
  const cols=BR.length,Wd=360,rows=Math.max(...BR.map((_,b)=>RD.filter(r=>r.b===b).length)),Hh=34+rows*38,Cc=2*Math.PI*12;
  let g='';
  BR.forEach(([bn,bc],b)=>{const x=Wd/cols*(b+.5),nodes=RD.filter(r=>r.b===b);
    g+=`<text x="${x}" y="14" font-size="8.5" font-weight="800" fill="${bc}" text-anchor="middle" font-family="JetBrains Mono,monospace">${bn}</text>`;
    nodes.forEach((r,k)=>{const y=36+k*38,l=R(r.id),lock=rdReq(r),mx=l>=r.max;
      if(k){const pr=nodes[k-1];g+=`<line x1="${x}" y1="${y-26}" x2="${x}" y2="${y-12}" stroke="${R(pr.id)>=2?bc:'#1d2a30'}" stroke-width="2"/>`}
      g+=`<g data-rj="${r.id}" opacity="${lock?.35:1}"><title>${esc(r.name)} · ${l}/${r.max}</title><circle cx="${x}" cy="${y}" r="12" fill="${mx?hexA(bc,.25):'#0b1114'}" stroke="#1d2a30" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${bc}" stroke-width="3" stroke-dasharray="${(l/r.max)*Cc} ${Cc}" transform="rotate(-90 ${x} ${y})"/>
      <text x="${x}" y="${y+4}" font-size="11" text-anchor="middle">${lock?'🔒':r.ic}</text><text x="${x+17}" y="${y+4}" font-size="8" fill="#4b5d64" font-family="JetBrains Mono,monospace">${l}</text></g>`});
  });
  return`<svg class="rdt" viewBox="0 0 ${Wd} ${Hh}" style="aspect-ratio:${Wd}/${Hh}">${g}</svg>`;
}

/* ---- stats: collection bars, income sources donut, story timeline ---- */
function collection(){
  const rows=[['Succès',achCount(),ACH.length,'#ffd84d'],['Codex',Object.keys(S.codex).length,CODEX.length,'#39d6ff'],['Archives',Object.keys(S.arc).length,ARCH.length,'#b48cff'],['Fins',Object.keys(S.ends).length,Object.keys(ENDS).length,'#ff4d9e'],
    ['Défis',Object.keys(S.chalDone).filter(k=>k).length,Object.keys(CHAL).length-1,'#ff4d5e'],['Mini-jeux',Object.keys(S.mini).length,3,'#3dffa0'],['Scènes',Object.keys(S.beats).length,BEATS.length,'#ffae3d'],['Épreuves',Object.keys(S.sp).length,Object.keys(SPD).length,'#39d6ff'],['Objectifs',Object.keys(S.rpg.cho).length,CHO.length*4,'#3dffa0'],['Talents',ptsSpent(),TAL.reduce((a,t)=>a+t.max*talCost(t),0),'#ffd84d'],['Défis du jour',Math.min(S.v8.dqN,30),30,'#ffd84d'],['Rareté des puces',new Set(S.v8.chips.map(c=>c.r)).size,5,'#b48cff'],['Pixel ♥',Math.min(S.v8.cat,10),10,'#ff8c3d']];
  return rows.map(([n,a,b,c])=>`<div class="coll"><span>${n}</span><div class="bar"><i style="width:${b?a/b*100:0}%;background:${c}"></i></div><span>${a}/${b}</span></div>`).join('');
}
function cvPrep(id){const c=$('#'+id);if(!c)return null;const w=c.clientWidth,h=c.clientHeight,r=devicePixelRatio||1;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);g.font='10px JetBrains Mono';return{g,w,h}}
function drawDonut(id){
  const P=cvPrep(id);if(!P)return;const {g,w,h}=P,pipe=Math.max(0,S.src.pipe),click=Math.max(0,S.src.click),bonus=Math.max(0,S.run-pipe-click),tot=pipe+click+bonus;
  if(tot<=0){g.fillStyle='#4b5d64';g.textAlign='center';g.fillText('Pas encore de données',w/2,h/2);return}
  const seg=[['Production automatique',pipe,'#39d6ff'],['Clics',click,'#3dffa0'],['Bonus, contrats, événements',bonus,'#ffd84d']],cx0=h/2+6,cy0=h/2,R0=h/2-10;let a=-Math.PI/2;
  for(const [,v,c] of seg){if(v<=0)continue;const da=v/tot*Math.PI*2;g.beginPath();g.arc(cx0,cy0,R0,a,a+da);g.arc(cx0,cy0,R0*.58,a+da,a,true);g.closePath();g.fillStyle=c;g.fill();a+=da}
  g.fillStyle='#cfe3e6';g.textAlign='center';g.font='800 11px JetBrains Mono';g.fillText($f(S.run),cx0,cy0+4);
  g.textAlign='left';seg.forEach(([n,v,c],i)=>{const y=cy0-22+i*22,x=cx0+R0+18;g.fillStyle=c;g.fillRect(x,y-8,10,10);g.fillStyle='#cfe3e6';g.font='10px JetBrains Mono';g.fillText(n,x+16,y);g.fillStyle='#4b5d64';g.fillText(Math.round(v/tot*100)+'% · '+$f(v),x+16,y+11)});
}
function drawStory(id){
  const P=cvPrep(id);if(!P)return;const {g,w}=P,ds=CH.map((c,i)=>{if(S.chT[i]===undefined||i>S.chapter)return null;let e=S.time;for(let j=i+1;j<=S.chapter;j++)if(S.chT[j]!==undefined){e=S.chT[j];break}return Math.max(0,e-S.chT[i])}),mx=Math.max(1,...ds.filter(x=>x!==null));
  CH.forEach((c,i)=>{const y=14+i*16,col=LOC_C[locOf(i)];g.font='10px JetBrains Mono';g.textAlign='left';g.fillStyle=i<=S.chapter?'#cfe3e6':'#2a3a40';g.fillText((i+1)+' '+(i<=S.chapter?c.title:'???'),4,y+4);
    const x0=w*.42,bw=w*.42;g.fillStyle='#111b1f';g.fillRect(x0,y-4,bw,8);
    if(ds[i]!==null){g.fillStyle=col;g.fillRect(x0,y-4,Math.max(2,bw*ds[i]/mx),8);g.fillStyle='#4b5d64';g.textAlign='right';g.fillText(dur(ds[i]),w-4,y+4)}
    else if(i<=S.chapter){g.fillStyle='#4b5d64';g.textAlign='right';g.fillText('avant la mise à jour',w-4,y+4)}});
}

