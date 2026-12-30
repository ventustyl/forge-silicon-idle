/* interface/graphiques.js — arbre R&D, donut, frise */
'use strict';
/* ---- visual R&D tree ---- */
function rdTree(){
  const cols=BR.length,Wd=360,rows=Math.max(...BR.map((_,b)=>RD.filter(r=>r.b===b).length)),Hh=34+rows*38,Cc=2*Math.PI*12;
  let g='';
  BR.forEach(([bn,bc],b)=>{const x=Wd/cols*(b+.5),nodes=RD.filter(r=>r.b===b);
    g+=`<text x="${x}" y="14" font-size="10.5" font-weight="800" fill="${bc}" text-anchor="middle" font-family="JetBrains Mono,monospace">${bn}</text>`;
    nodes.forEach((r,k)=>{const y=36+k*38,l=R(r.id),lock=rdReq(r),mx=l>=r.max;
      if(k){const pr=nodes[k-1];g+=`<line x1="${x}" y1="${y-26}" x2="${x}" y2="${y-12}" stroke="${R(pr.id)>=2?bc:'#1d2a30'}" stroke-width="2"/>`}
      g+=`<g data-rj="${r.id}" opacity="${lock?.35:1}"><title>${esc(r.name)} · ${l}/${r.max}</title><circle cx="${x}" cy="${y}" r="12" fill="${mx?hexA(bc,.25):'#0b1114'}" stroke="#1d2a30" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${bc}" stroke-width="3" stroke-dasharray="${(l/r.max)*Cc} ${Cc}" transform="rotate(-90 ${x} ${y})"/>
      <text x="${x}" y="${y+4}" font-size="11" text-anchor="middle">${lock?'🔒':r.ic}</text><text x="${x+17}" y="${y+4}" font-size="10.5" fill="#7f979f" font-family="JetBrains Mono,monospace">${l}</text></g>`});
  });
  return`<svg class="rdt" viewBox="0 0 ${Wd} ${Hh}" style="aspect-ratio:${Wd}/${Hh}">${g}</svg>`;
}

/* ---- stats: income sources donut, story timeline ---- */
function cvPrep(id){const c=$('#'+id);if(!c)return null;const w=c.clientWidth,h=c.clientHeight,r=devicePixelRatio||1;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);g.font='11px JetBrains Mono';return{g,w,h}}
function drawDonut(id){
  const P=cvPrep(id);if(!P)return;const {g,w,h}=P,pipe=Math.max(0,S.src.pipe),click=Math.max(0,S.src.click),bonus=Math.max(0,S.run-pipe-click),tot=pipe+click+bonus;
  if(tot<=0){g.fillStyle='#7f979f';g.textAlign='center';g.fillText('Pas encore de données',w/2,h/2);return}
  const seg=[['Production automatique',pipe,'#39d6ff'],['Clics',click,'#3dffa0'],['Bonus, contrats, événements',bonus,'#ffd84d']],cx0=h/2+6,cy0=h/2,R0=h/2-10;let a=-Math.PI/2;
  for(const [,v,c] of seg){if(v<=0)continue;const da=v/tot*Math.PI*2;g.beginPath();g.arc(cx0,cy0,R0,a,a+da);g.arc(cx0,cy0,R0*.58,a+da,a,true);g.closePath();g.fillStyle=c;g.fill();a+=da}
  g.fillStyle='#cfe3e6';g.textAlign='center';g.font='800 11px JetBrains Mono';g.fillText($f(S.run),cx0,cy0+4);
  g.textAlign='left';seg.forEach(([n,v,c],i)=>{const y=cy0-34+i*34,x=cx0+R0+18;g.fillStyle=c;g.fillRect(x,y-8,10,10);g.fillStyle='#cfe3e6';g.font='11px JetBrains Mono';g.fillText(n,x+16,y);g.fillStyle='#8ea5aa';g.fillText(Math.round(v/tot*100)+'% · '+$f(v),x+16,y+13)});
}
function drawStory(id){
  const P=cvPrep(id);if(!P)return;const {g,w}=P,ds=CH.map((c,i)=>{if(S.chT[i]===undefined||i>S.chapter)return null;let e=S.time;for(let j=i+1;j<=S.chapter;j++)if(S.chT[j]!==undefined){e=S.chT[j];break}return Math.max(0,e-S.chT[i])}),mx=Math.max(1,...ds.filter(x=>x!==null));
  CH.forEach((c,i)=>{const y=14+i*16,col=LOC_C[locOf(i)];g.font='11px JetBrains Mono';g.textAlign='left';g.fillStyle=i<=S.chapter?'#cfe3e6':'#2a3a40';g.fillText((i+1)+' '+(i<=S.chapter?c.title:'???'),4,y+4);
    const x0=w*.42,bw=w*.42;g.fillStyle='#111b1f';g.fillRect(x0,y-4,bw,8);
    if(ds[i]!==null){g.fillStyle=col;g.fillRect(x0,y-4,Math.max(2,bw*ds[i]/mx),8);g.fillStyle='#7f979f';g.textAlign='right';g.fillText(dur(ds[i]),w-4,y+4)}
    else if(i<=S.chapter){g.fillStyle='#7f979f';g.textAlign='right';g.fillText('avant la mise à jour',w-4,y+4)}});
}

