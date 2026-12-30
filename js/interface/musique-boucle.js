/* interface/musique-boucle.js — composition de la boucle électro (32 mesures), calculée une fois puis rejouée */
'use strict';
/* Aucun fichier audio : boucleRendre(lieu) joue la partition dans un OfflineAudioContext et rend un AudioBuffer.
   La fin de la réverbération est repliée sur le début, donc la reprise ne s'entend pas.
   Peu de nœuds : chaque instrument est une voix permanente dont on programme la note et le volume. */
const BO={bpm:1200/11,mes:32,sr:44100,queue:5}; // un temps = 0,55 s
const BO_LIEU=[ // garage, bureaux, datacenter, orbite : tonalité, brillance des nappes, motif de l'arpège
  {tr:0,br:1,arp:[0,2,4,1,3,2,4,3]},{tr:-2,br:.85,arp:[0,1,2,4,3,1,2,4]},{tr:3,br:1.15,arp:[4,2,0,3,1,2,4,2]},{tr:2,br:1.3,arp:[0,4,2,4,1,4,3,4]}];
// accords de deux mesures : [basse, notes]
const BO_ACC={Am:[45,[57,60,64,67,71]],F:[41,[53,57,60,64,67]],C:[48,[55,60,64,67,71]],G:[43,[55,59,62,64,69]],Dm:[50,[53,57,60,62,64]],Em:[40,[55,59,62,64,71]]};
const BO_SUITE=['Am','F','Dm','Em','Am','F','C','G','Am','F','Dm','Em','Am','F','C','G'];
// mélodies : [temps, durée, note]
const BO_MEL=[[0,1.5,76],[1.5,.5,79],[2,2,76],[4.5,.5,74],[5,1,72],[6,1.5,74],[8,1.5,72],[9.5,.5,76],[10,3,69],[14,.5,72],[14.5,.5,74],[15,1,76],
  [16,1.5,79],[17.5,.5,76],[18,2.5,74],[21,1,72],[22,1.5,76],[24,1.5,74],[25.5,.5,71],[26,3,74],[30,1,71],[31,1,74]];
const BO_CALME=[[0,4,76],[8,4,72],[16,3.5,69],[20,3,72],[24,3.5,71],[28,3,67]];
function boucleRendre(lieu){
  const {bpm,mes,sr,queue}=BO,V=BO_LIEU[lieu]||BO_LIEU[0],tps=60/bpm,dbl=tps/4,mesure=tps*4,L=mesure*mes,n=Math.round(L*sr);
  const X=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,n+queue*sr,sr);
  const hz=m=>440*2**((m+V.tr-69)/12);
  let gr=7;const alea=()=>(gr=(gr*16807)%2147483647)/1073741824-1; // bruit identique à chaque calcul
  const gain=(v,...vers)=>{const g=X.createGain();g.gain.value=v;vers.forEach(d=>g.connect(d));return g};
  const filtre=(type,f,q,vers)=>{const b=X.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if('automationRate' in b.frequency)b.frequency.automationRate='k-rate';b.connect(vers);return b};
  const osc=(type,det,vers)=>{const o=X.createOscillator();o.type=type;o.detune.value=det;if('automationRate' in o.detune)o.detune.automationRate='k-rate';o.connect(vers);o.start(0);return o};
  const pan=(p,vers)=>{if(!X.createStereoPanner)return vers;const s=X.createStereoPanner();s.pan.value=p;s.connect(vers);return s};
  const coup=(par,t,v,tenue,chute,att=.003)=>{par.setTargetAtTime(v,t,att);par.setTargetAtTime(0,t+tenue,chute)};

  /* ---- sortie, réverbération, écho ---- */
  const sortie=filtre('highpass',42,.7,X.destination); // rien sous 42 Hz : pas de grondement
  const ir=X.createBuffer(2,sr*3.6,sr);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<d.length;i++){const t=i/sr;y+=(alea()-y)*(.22+.7*Math.exp(-t*1.6));d[i]=y*Math.exp(-t*1.75)*Math.min(1,t/.018)}}
  const conv=X.createConvolver();conv.buffer=ir;conv.connect(gain(.85,sortie));
  const rev=filtre('highpass',260,.5,conv);
  const eG=X.createDelay(2),eD=X.createDelay(2),eIn=filtre('lowpass',5000,.4,eG);eG.delayTime.value=dbl*3;eD.delayTime.value=dbl*3;
  eG.connect(pan(-.7,sortie));eD.connect(pan(.7,sortie));eG.connect(eD);eD.connect(gain(.42,eG));eG.connect(gain(.3,rev));eD.connect(gain(.3,rev));
  const pompe=gain(1,sortie),pompeRev=gain(1,rev); // s'efface à chaque grosse caisse

  /* ---- instruments ---- */
  const napV=gain(.034,pompe,gain(.9,pompeRev)),napF=filtre('lowpass',700,.8,napV);
  const nappe=[0,1,2,3,4].map(i=>[-9,0,8].map((d,k)=>osc('sawtooth',d+i,pan((k-1)*.75,napF))));
  const basV=gain(0,sortie),basF=filtre('lowpass',300,3,basV),bas=[osc('sawtooth',-4,basF),osc('square',5,gain(.5,basF))];
  const kiV=gain(0,sortie),ki=osc('sine',0,kiV);ki.frequency.value=58;
  const bb=X.createBuffer(1,sr*2,sr),bd=bb.getChannelData(0);for(let i=0;i<bd.length;i++)bd[i]=alea();
  const br=X.createBufferSource();br.buffer=bb;br.loop=true;br.start(0);
  const chV=gain(0,pan(.2,sortie),gain(.12,rev)),clV=gain(0,sortie,gain(.55,rev)),moV=gain(0,sortie,gain(.8,rev));
  br.connect(filtre('highpass',8200,.7,chV));br.connect(filtre('bandpass',2100,.7,clV));const moF=filtre('bandpass',500,1.2,moV);br.connect(moF);
  const pinc=[-.45,.45,-.15,.15].map(p=>{const v=gain(0,pan(p,pompe),gain(.5,rev),gain(.45,eIn)),f=filtre('lowpass',900,4,v);return{v,f,o:[osc('sawtooth',-5,f),osc('triangle',5,gain(1.4,f))]}});
  const chaV=gain(0,sortie,gain(.75,rev),gain(.4,eIn)),chaF=filtre('lowpass',4200,.8,chaV),cha=[osc('triangle',0,gain(1.3,chaF)),osc('sawtooth',7,gain(.28,chaF)),osc('sawtooth',-7,gain(.28,chaF))];
  const vib=osc('sine',0,gain(6,...cha.map(o=>o.detune)));vib.frequency.value=5.2;

  /* ---- partition : A installe, B plein, C respire, D plein varié ---- */
  const accord=m=>BO_ACC[BO_SUITE[m>>1]];
  const N=760*V.br;napF.frequency.setValueAtTime(N*1.5,0);
  napF.frequency.linearRampToValueAtTime(N*3.4,mesure*8);napF.frequency.linearRampToValueAtTime(N*4.4,mesure*15.5);
  napF.frequency.linearRampToValueAtTime(N*1.7,mesure*17);napF.frequency.linearRampToValueAtTime(N*5,mesure*24);napF.frequency.linearRampToValueAtTime(N*4.4,mesure*31);napF.frequency.linearRampToValueAtTime(N*1.5,L);
  let ip=0;
  for(let m=0;m<mes;m++){
    const t=m*mesure,s=m>>3,[b,no]=accord(m),plein=s===1||s===3,grosse=plein||(s===0&&m>=4),dern=m%8===7;
    if(m%2===0)nappe.forEach((v,i)=>v.forEach(o=>o.frequency.setTargetAtTime(hz(no[i]),t,m?.03:.0001)));
    if(grosse)for(let k=0;k<4;k++){const u=t+k*tps;if(m===15&&k>1)continue;
      ki.frequency.setValueAtTime(165,u);ki.frequency.exponentialRampToValueAtTime(58,u+.08);coup(kiV.gain,u,plein?.29:.2,.04,.05,.002);
      for(const p of [pompe,pompeRev]){p.gain.setTargetAtTime(plein?.35:.6,u,.008);p.gain.setTargetAtTime(1,u+.09,.11)}}
    if(plein){for(const k of [1,3]){const u=t+k*tps;for(const d of [0,.011,.023])coup(clV.gain,u+d,.3,.004,.006,.001);coup(clV.gain,u+.032,.3,.01,.07,.001)}}
    for(let i=0;i<16;i++){const u=t+i*dbl+(i%2?dbl*.12:0); // léger swing
      if((plein||(s===0&&m>=2)||(s===2&&m>=20)))coup(chV.gain,u,(i%4===2?.27:i%2?.08:.13)*(plein?1:.6),i%4===2?.03:.006,i%4===2?.05:.02,.001);
      if(s!==2&&(m>=4)&&[2,3,6,10,11,14].includes(i)){const f=hz(b+(i===11?12:0));bas.forEach(o=>o.frequency.setValueAtTime(f,u));
        coup(basV.gain,u,plein?.135:.11,dbl*.6,.05,.005);basF.frequency.setTargetAtTime(plein?2000:1300,u,.004);basF.frequency.setTargetAtTime(380,u+.03,.08)}
      const joue=s===2?i%4===0||i%8===6:s===0?i%2===0||i%8===3:[0,2,3,5,6,8,10,11,13,14].includes(i);
      if(joue){const p=pinc[ip++%4],f=hz(no[V.arp[(i+(m%2)*3)%8]]+12+(i===14&&m%4===3?12:0)),ouv=[2600,4200,2200,5200][s]*V.br;
        p.o.forEach(o=>o.frequency.setValueAtTime(f,u));p.f.frequency.setTargetAtTime(ouv,u,.003);p.f.frequency.setTargetAtTime(800,u+.02,.1);
        coup(p.v.gain,u,(i%4?.05:.07)*(plein?.9:1.1),.03,.12)}
    }
    if(dern&&(s===0||s===2)){moF.frequency.setValueAtTime(400,t);moF.frequency.exponentialRampToValueAtTime(5000,t+mesure);moV.gain.setValueAtTime(0,t);moV.gain.linearRampToValueAtTime(.09,t+mesure*.97);moV.gain.setTargetAtTime(0,t+mesure*.97,.02)}
  }
  const chante=(mel,m0,v)=>mel.forEach(([q,d,k])=>{const u=m0*mesure+q*tps;cha.forEach(o=>o.frequency.setTargetAtTime(hz(k),u,.012));coup(chaV.gain,u,v,d*tps*.85,.09,.018)});
  cha.forEach(o=>o.frequency.setValueAtTime(hz(76),0));
  chante(BO_MEL.filter(x=>x[0]>=16),8,.09);chante(BO_CALME,16,.085);chante(BO_MEL,24,.1);

  return X.startRendering().then(r=>{
    const out=X.createBuffer(2,n,sr);let c2=0;
    const ch=[0,1].map(c=>{const a=r.getChannelData(c),o=out.getChannelData(c);o.set(a.subarray(0,n));for(let i=n;i<a.length;i++)o[i-n]+=a[i];for(let i=0;i<n;i+=7)c2+=o[i]*o[i];return o});
    const k=.13/Math.sqrt(c2/(2*n/7)); // niveau moyen constant, crêtes arrondies
    for(const o of ch)for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*k*1.1)/1.1;
    return out;
  });
}
