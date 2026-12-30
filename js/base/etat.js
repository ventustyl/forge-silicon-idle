/* base/etat.js — état S (sauvegardé) et T (temporaire) */
'use strict';
/* ================= STATE ================= */
const KEY='forge_silicon_idle_v1';
function fresh(){return{money:0,run:0,life:0,wafers:0,waferLife:0,tapeouts:0,clicks:0,tokens:0,golden:0,time:0,perm:0,
  lv:{uplink:0,psu:0,cooling:0,memory:0,tokenizer:0,billing:0},cl:[{cores:1,clock:0}],res:{},ach:{},flags:{},
  chapter:-1,log:[],sound:true,mode:1,last:Date.now(),lastRate:0,autoOn:true,ended:false,
  crits:0,squash:0,contracts:0,orbs:0,cmax:0,keys:0,daily:{day:'',streak:0},
  fusions:0,repairs:0,fanClicks:0,bestTier:0,aff:{BRUNO:0,LINA:0,KRELL:0,NEURON:0},affDone:{},notes:[],unread:0,inter:{},trial:'',trialAt:0,njournal:[],qFork:{},chipName:'',cb:false,fs:1,hold:false,rs0:null,
  choice:{},ends:{},ending:'',q:null,qDone:{},perfect:0,chal:'',chalDone:{},raidWins:0,bossKinds:{},awakes:0,hint:0,bossWins:0,codex:{},skin:'base',
  syn:0,missDone:0,missions:[],rh:{s:10,p:[],acc:0},lowfx:matchMedia('(prefers-reduced-motion: reduce)').matches,
  arc:{},arcRead:{},fragN:0,term:{},mini:{},dilN:0,dil:{},beats:{},chT:{},src:{pipe:0,click:0},chalT:0,vol:{m:.8,s:1,a:.8,mu:.5},music:true,sp:{},vipN:0,buys:0,rpg:{xp:0,lv:1,tal:{},car:{},cho:{},mast:{},init:0}}}
function baseClusters(){const n=S.chal==='nocl'?1:ascR(4)?3:S.syn>=5?2:1;return Array.from({length:n},(_,i)=>i?{cores:1,clock:0,t:'cpu'}:{cores:1,clock:0})}
let S=fresh();
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(fresh(),JSON.parse(raw))}catch(e){}
const T={temp:22,queue:0,combo:1,lastClick:0,rate:0,earnAcc:0,buffs:[],nextEvent:40,dropping:0,util:0,tab:'hw',auto:0,cd:{},bugs:[],nextBug:60,ct:null,nextCt:25,shown:S.money,seen:[],pop:[[],[],[],[]],nextOrb:20,comboCd:0,storm:0,keyFlash:0,billGlow:0,raid:null,hist:[],slow:0,clType:null,nextGlitch:90,pstreak:0,tier:0,bph:0,lastOrb:null,nextInter:240,lastBuy:0,runTier:0,offers:null,forkOpen:0,lastRep:0};
// V12 : objectifs épinglés, volets ouverts, réglages de l'Autoscaler, dernier onglet de COLLECTION
S.v12=Object.assign({pin:[],open:{},col:'ach'},S.v12||{});S.v12.auto=Object.assign({s:'prix',b:50,p:{}},S.v12.auto||{});
// V13 : finesses de gravure (g), paliers d'ascension (asc), wafers d'avant la V13 (wl0)
S.v13=Object.assign({g:[],asc:{},auto:0,wl0:S.waferLife},S.v13||{});for(let i=0;i<4;i++)S.v13.g[i]=Object.assign({v:0,s:0,r:0},S.v13.g[i]||{});S.v13.asc=Object.assign({n:0,max:0,t0:0,best:{},sv:null},S.v13.asc||{});
const R=id=>S.res[id]||0;
const ghz=i=>1+.1*S.cl[i].clock;
const totCores=()=>S.cl.reduce((a,c)=>a+c.cores,0);
const achCount=()=>Object.keys(S.ach).length;
const buff=k=>T.buffs.reduce((m,b)=>m*(b[k]||1),1);

