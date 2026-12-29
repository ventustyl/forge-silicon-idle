/* rendu/code-tape.js — faux éditeur en haut à gauche : du code du jeu, tapé lettre par lettre */
'use strict';
// D'autres extraits sont ajoutés dans code-extraits.js.
// Hasard à part : le décor ne doit pas consommer les tirages du jeu.
let ctG=Date.now()>>>0;
const ctR=()=>{ctG=(ctG*1664525+1013904223)>>>0;return ctG/4294967296},ctN=(a,b)=>Math.floor(a+ctR()*(b-a+1)),ctP=l=>l[ctN(0,l.length-1)];
const ctHex=n=>Array.from({length:n},()=>ctN(0,15).toString(16)).join('');
const ctFn=()=>ctP(['route','flush','dispatch','warmup','rebalance','prefetch'])+ctP(['Tokens','Batch','Cores','Queue','Cache']);
/* Un extrait = [fichier, lignes tapées, réponses affichées d'un coup]. 46 caractères par ligne au plus. */
const CODE_SRC=[
 ()=>{const f=ctFn(),n=2**ctN(3,7);return['scheduler.js',`// répartit la charge sur ${S.cl[0].cores} cœurs
function ${f}(queue, cores) {
  const batch = queue.splice(0, ${n});
  for (const tok of batch) {
    const c = cores.find(c => !c.busy);
    if (!c) return queue.unshift(tok);
    c.run(tok);
  }
  return batch.length;
}`,`✓ ${ctN(12,96)} tests réussis en ${ctN(18,240)} ms`]},
 ()=>['thermal.c',`#include "forge.h"
#define T_MAX ${ctN(80,84)}

void regulate(chip_t *chip) {
  float t = read_temp(chip); // ${T.temp.toFixed(1)}
  if (t > T_MAX) {
    chip->clock *= 0.${ctN(80,95)};
    fan_speed(FAN_ALL, ${ctN(70,100)});
  }
}`,`✓ thermal.o · ${ctN(2,9)}.${ctN(0,9)} Ko`],
 ()=>{const w=ctP([8,16,32,64]);return['alu.v',`module alu #(parameter W = ${w}) (
  input  wire clk,
  input  wire [W-1:0] a, b,
  output reg  [W-1:0] out
);
  always @(posedge clk) begin
    out <= a ${ctP(['+','^','&','|'])} b;
  end
endmodule`,`✓ synthèse : ${ctN(180,4200)} portes, slack +0.${ctN(10,48)} ns`]},
 ()=>['neuron.py',`# couche d'attention du modèle
def attention(q, k, v, dim=${2**ctN(6,10)}):
    score = q @ k.T / dim ** 0.5
    w = softmax(score, axis=-1)
    return w @ v

for step in range(${ctN(2,90)*100}):
    loss = model.train(next(data))
    print(step, loss)`,`step ${ctN(100,900)}  loss 0.${ctN(1000,4800)}`,`step ${ctN(901,1900)}  loss 0.0${ctN(100,900)}`],
 ()=>['tokenizer.js',`const vocab = new Map(); let id = 0;

export function encode(text) {
  const out = [];
  for (const w of text.split(" ")) {
    if (!vocab.has(w)) vocab.set(w, id++);
    out.push(vocab.get(w));
  }
  return out; // ${D.tpr} tok / requête
}`,`✓ ${ctN(20,900)}k tokens/s`],
 ()=>['boot.asm',`; amorçage du cœur ${ctN(0,15)}
start:
  mov  r0, 0x${ctHex(4)}
  mov  r1, ${ctN(16,255)}
loop:
  add  r0, r1
  cmp  r0, 0x${ctHex(4)}
  jne  loop
  call wake_core`,`0x${ctHex(8)}  cœur réveillé`],
 ()=>['billing.sql',`SELECT client, SUM(tokens) AS total
FROM requests
WHERE day >= NOW() - ${ctN(2,30)}
GROUP BY client
ORDER BY total DESC
LIMIT ${ctN(3,20)};`,`${ctN(3,20)} lignes · ${ctN(1,48)} ms`],
 ()=>['garage.sh',`# déploiement depuis le garage
export NODE_ID="forge-${ctHex(4)}"
make clean && make chip -j${ctN(4,16)}
./flash --target gen${S.cl.length} --verify
ping -c 1 neuron.local`,`[##########] 100 %`,`✓ puce flashée en ${ctN(3,29)} s`],
 ()=>['firewall.rs',`fn filter(pkt: &Packet) -> bool {
    let score = pkt.entropy() * ${ctN(2,9)};
    match pkt.kind {
        Kind::Raid => false,
        Kind::User => score < ${ctN(40,99)},
        _ => pkt.signed,
    }
}`,`✓ ${ctN(100,999)} paquets bloqués`],
 ()=>['cache.cpp',`template <int N = ${2**ctN(6,12)}>
struct Cache {
  uint64_t tag[N];
  bool hit(uint64_t addr) {
    return tag[addr % N] == addr / N;
  }
};
static Cache<> L2; // hit ${ctN(88,99)}.${ctN(0,9)} %`,`✓ 0 erreur, ${ctN(2,5)} avertissements`],
 ()=>['chip.json',`{
  "name": "neuron-${S.tapeouts}",
  "cores": ${S.cl[0].cores},
  "clock_ghz": ${ghz(0).toFixed(2)},
  "node_nm": ${ctP([3,5,7,14,28])},
  "overclock": ${ctP(['true','false'])},
  "seed": "0x${ctHex(8)}"
}`,`✓ configuration valide`],
 ()=>['overclock.ts',`async function boost(chip: Chip) {
  const base = chip.clock;
  await chip.setClock(base * 1.${ctN(1,6)}5);
  while (chip.temp < ${ctN(72,80)}) {
    await sleep(${ctN(10,90)});
  }
  chip.setClock(base);
}`,`stable à ${(ghz(0)*1.2).toFixed(2)} GHz`]
];
const CT_KW=/^(?:function|const|let|return|for|of|in|if|while|export|async|await|new|void|float|bool|struct|static|template|int|uint64_t|module|endmodule|input|output|wire|reg|parameter|always|posedge|begin|end|def|import|from|fn|match|true|false|SELECT|SUM|AS|FROM|WHERE|GROUP|ORDER|BY|DESC|LIMIT|NOW|mov|add|cmp|jne|call|make|ping|public|private|sealed|class|var|Task|double|foreach|func|range|chan|go|process|then|elsif|elseif|end|else|not|do|impl|pub|mut|let|self|defer|error|data|val|fun|mutating|implements|volatile|extends|git|name|steps|run|COPY|ENV|EXPOSE|CMD|WORKDIR|HAVING|COUNT|lw|li|jal|bne|csrr|mret)$/;
const CT_RE=/(\/\/.*|#(?=\s).*|^\s*;.*|^\*\s.*|--\s.*)|("[^"]*"?)|(#?[A-Za-z_]\w*)(?=(\()?)|(0x[0-9a-f]+|\d[\d.]*)|(\s+)|([^\w\s"]+?)/g;
function ctColors(s){ // découpe une ligne en [texte, couleur]
  const o=[];for(const m of s.matchAll(CT_RE))o.push([m[0],m[1]?'#7f979f':m[2]?'#ffc46b':m[3]?(CT_KW.test(m[3])||m[3][0]==='#'?'#c3a3ff':m[4]?'#5fdcff':'#dcebee'):m[5]?'#ff9f7a':'#93aab2']);return o}
const CT={file:'',src:[],rep:[],lines:[],cur:'',wait:.8,first:1,a:0,typo:0,end:0,last:-1,bag:[],sk:0,skAt:0};
function ctNext(){// tirage sans remise : tous les extraits passent avant qu'un seul ne revienne
  if(!CT.bag.length){CT.bag=CODE_SRC.map((_,i)=>i);for(let i=CT.bag.length-1;i>0;i--){const j=ctN(0,i);[CT.bag[i],CT.bag[j]]=[CT.bag[j],CT.bag[i]]}
    if(CT.bag[CT.bag.length-1]===CT.last)CT.bag.reverse()}
  const k=CT.last=CT.bag.pop();const [f,s,...rep]=CODE_SRC[k]();
  Object.assign(CT,{file:f,src:s.split('\n'),rep,lines:[],cur:'',first:ctP([1,1,ctN(12,420)]),typo:0,end:0,wait:.5})}
function ctStep(){ // une frappe ; renvoie le délai avant la suivante
  if(CT.typo){CT.typo=0;CT.cur=CT.cur.slice(0,-1);return .12}
  if(!CT.src.length){if(CT.rep.length){CT.lines.push({t:CT.rep.shift(),r:1});return .45}CT.end=1;return 2.6}
  const s=CT.src[0],n=CT.cur.length;
  if(n>=s.length){CT.lines.push({c:ctColors(s)});CT.src.shift();CT.cur='';return CT.src.length?.12+ctR()*.35:.7}
  if(!n){const ind=s.match(/^\s*/)[0];if(ind){CT.cur=ind;return .05}}
  const ch=s[n];
  if(/[a-z]/.test(ch)&&ctR()<.018){CT.cur+=ctP([...'aeiorstn'].filter(x=>x!==ch));CT.typo=1;return .22}
  CT.cur+=ch;return /[\s,;(){}]/.test(ch)?.05+ctR()*.1:.022+ctR()*.055}
function drawCode(dt,now){
  if(W<600||!L.dies||!L.dies[0])return;
  if(now>CT.skAt){CT.skAt=now+1000;CT.sk=$('#skills').offsetHeight} // hauteur des compétences, juste en dessous
  // à gauche de la puce s'il y a la place, sinon dans la bande au-dessus des puces
  const d=L.dies[0],x=12,y=12,side=d.x-24-x>=140,w=Math.min(350,(side?d.x-24:W/2-120)-x),sk=H/2-CT.sk/2-14,bot=side?sk:Math.min(sk,d.y-24),lh=15,hd=24;
  const rows=Math.min(13,Math.floor((bot-y-hd-10)/lh));if(w<140||rows<3)return;const nar=w<230; // étroit : sans numéros de ligne
  if(!CT.file)ctNext();
  // chaque clic ou frappe du joueur accélère la saisie
  const sp=now-T.lastClick<350||T.keyFlash>0?3.5:1;
  CT.wait-=dt*(CT.end?1:sp);for(let g=0;g<12&&CT.wait<=0;g++){if(CT.end){ctNext();CT.a=0;break}CT.wait+=ctStep()}
  CT.a=CT.end&&CT.wait<.4?Math.max(0,CT.wait/.4):Math.min(1,CT.a+dt*3);
  const h=hd+rows*lh+10;
  cx.save();cx.textAlign='left';cx.textBaseline='middle';
  cx.globalAlpha=.8;rr(x,y,w,h,9);cx.fillStyle='#060c0f';cx.fill();cx.globalAlpha=.5;cx.strokeStyle='#2a3f47';cx.lineWidth=1;cx.stroke();
  cx.beginPath();cx.moveTo(x,y+hd);cx.lineTo(x+w,y+hd);cx.stroke();
  ['#ff4d5e','#ffae3d','#3dffa0'].forEach((c,i)=>{cx.fillStyle=c;cx.beginPath();cx.arc(x+13+i*11,y+hd/2,3,0,7);cx.fill()});
  cx.rect(x,y,w,h);cx.clip();
  cx.globalAlpha=.8*CT.a;cx.font='600 10px JetBrains Mono,monospace';cx.fillStyle='#a9c0c7';cx.fillText(CT.file,x+50,y+hd/2+.5);
  cx.font='400 11px JetBrains Mono,monospace';const cw=cx.measureText('0').width,tx=x+(nar?10:38),max=Math.floor((x+w-8-tx)/cw);
  const typing=CT.src.length>0,all=CT.lines.length+(typing?1:0),from=Math.max(0,all-rows),ox=Math.max(0,CT.cur.length+1-max)*cw; // la vue suit le curseur
  for(let i=from;i<all;i++){const l=CT.lines[i],ly=y+hd+8+(i-from)*lh+lh/2-2;
    cx.globalAlpha=CT.a*(from&&i===from?.4:.85);
    if(l&&l.r){cx.fillStyle='#3dffa0';cx.fillText('› '+l.t,x+(nar?10:12),ly);continue}
    if(!nar){cx.textAlign='right';cx.fillStyle=l?'#4b626b':'#a9c0c7';cx.fillText(CT.first+i,x+28,ly);cx.textAlign='left'}
    cx.save();cx.beginPath();cx.rect(tx-1,y+hd,x+w-tx-5,h);cx.clip();cx.translate(-ox,0);
    let n=0;for(const [t,c] of l?l.c:ctColors(CT.cur)){cx.fillStyle=c;cx.fillText(t,tx+n*cw,ly);n+=t.length}
    if(!l&&(CT.wait<.12||now%1000<560)){cx.fillStyle='#3dffa0';cx.fillRect(tx+n*cw+1,ly-6.5,cw-1,12)}
    cx.restore()}
  cx.restore();
}
