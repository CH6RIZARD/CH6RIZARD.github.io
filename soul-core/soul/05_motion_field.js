// ---- MOTION FIELD (Dec 3 2026). Owner: "His climb animation is so hardcoded. It should take in thousands of mathematical factors for emergent
// animation, literally everything; the expressions you run through hundreds of mathematical vectors for unpredictable emergence."
// One global layer every pose of his passes through (climb, walk, sit, rope, expressions, idles, falls, held): his kernel's applyPose (trunk,
// head, legs: targets + springs) and applyArms (arm directions) are wrapped. Each frame:
//  1. STATE: a vector of ~1,900 real factors. Body (every bone's rotation and angular velocity, world position, the pose targets, the arm springs,
//     centre of mass, its velocity, support span and balance margin, fatigue per limb from the work each limb really did, breath, heart), physics
//     (floor geometry, edge distances, surface normal, hold width, climb phase, window speed and push, felt gravity, air time and fall height),
//     each of those at three time scales (now, ~1 s, ~15 s); mind, world and memory (every numeric, flag and named state in ~55 soul and host
//     globals: __affect PAD and mood, per goal frustration, personality and drift, energy, session, curiosity, boredom, bond, startle, rest,
//     __ia mode and counts, window and tab layout, time of day, recent events with decay, surface familiarity, the will's memory of this place,
//     the judge's recent history) hashed into fixed slots; and a bank of 96 seeded Perlin channels x 4 octaves (0.03 to ~10 Hz), seeded at his
//     birth (localStorage), so no two Hugos and no two moments are alike.
//  2. MAP: a fixed random projection network seeded at birth (inputs standardised online -> 24 tanh units -> 65 channels), plus hand meaningful
//     terms (fatigue slows and lowers, frustration sharpens, joy lifts, arousal quickens, low mood droops), low passed in time. Channels: per joint
//     amplitude, x/y/z offset, spring stiffness (tempo, timing lag) and damping (settle, overshoot); per arm direction offsets; global tempo,
//     Laban weight, time, space, flow, left/right asymmetry, anticipation, overshoot, settle, hold, gaze lead.
//  3. APPLY: around his kernel's own targets, never over them: amplitude and offsets bounded per joint (and never past his joint limits), contact
//     limbs masked (hands on a hold or a rope, the seat when sitting, planted feet get only a symmetric crouch), spring rates changed for the frame
//     only, the kernel's targets restored after, so his own logic never sees the field.
// API: window.__mf.modulate(channel, base, ctx) maps any scalar (or array) of an animation through the field (durations, holds, tempo, amplitude,
// angles); window.__mf.spec(id, spec) biases a judge spec's numeric ranges by the field (70_depth.js _sv does it for every soul display), so
// the global judge still picks and still refuses repeats. Budget: under 0.3 ms a frame (window.__mf.perf).
const _MF=(()=>{
const KERN=typeof applyPose==='function'&&typeof applyArms==='function'&&typeof tgt!=='undefined'&&typeof ARM!=='undefined'&&typeof B!=='undefined'&&typeof RATE!=='undefined';
// ---- birth seed and seeded randomness
let SEED=0;try{SEED=+localStorage.getItem('hugo.mf.birth.v1')||0;}catch(e){}
if(!SEED){try{const a=new Uint32Array(1);crypto.getRandomValues(a);SEED=a[0]||1;}catch(e){SEED=(Math.random()*4294967295)>>>0||1;}try{localStorage.setItem('hugo.mf.birth.v1',String(SEED));}catch(e){}}
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let r=Math.imul(s^s>>>15,1|s);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const fnv=str=>{let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const gauss=R=>{let u=0,v=0;while(!u)u=R();v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185307*v);};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,tanh=Math.tanh;
// ---- noise bank: 1D gradient (Perlin) noise, own gradient table per birth
const NG=new Float32Array(512);{const R=rng(SEED^0x9e3779b9);for(let i=0;i<512;i++)NG[i]=R()*2-1;}
const n1=x=>{const i=Math.floor(x),f=x-i,a=NG[i&511]*f,b=NG[(i+1)&511]*(f-1),u=f*f*f*(f*(f*6-15)+10);return(a+(b-a)*u)*2;};
const NCH=96,NOCT=4,NN=NCH*NOCT,NF=new Float32Array(NN),NP=new Float32Array(NN);
{const R=rng(SEED^0x51ed27);for(let c=0;c<NCH;c++){const f0=0.03*Math.pow(40,c/(NCH-1));for(let o=0;o<NOCT;o++){NF[c*NOCT+o]=f0*Math.pow(2.07,o);NP[c*NOCT+o]=R()*1000;}}}
const noiseAt=(T,out,off,k0,k1)=>{if(k0==null){k0=0;k1=NN;}for(let k=k0;k<k1;k++)out[off+k]=n1(T*NF[k]+NP[k])/(1+(k%NOCT)*0.6);};
// ---- the body: bones and what they are
const BN=['head','chest','hips','thighL','thighR','shinL','shinR','armL','armR','foreL','foreR','handL','handR'];
const TB=['head','chest','hips','thighL','thighR','shinL','shinR'];   // joints posed by targets + springs (applyPose)
const MASS={head:0.1,chest:0.22,hips:0.22,thighL:0.1,thighR:0.1,shinL:0.05,shinR:0.05,armL:0.03,armR:0.03,foreL:0.02,foreR:0.02,handL:0.01,handR:0.01};
const LIMB={armL:0,foreL:0,handL:0,armR:1,foreR:1,handR:1,thighL:2,shinL:2,thighR:3,shinR:3,head:4,chest:4,hips:4};
const MODES=['idle','walk','sit','climb','crawl','prep','hop','lane','enter','air','held','dead'];
const NBODY=BN.length*10+TB.length*3+24+12+40+16+12+12+26;   // see gatherBody
// ---- mind, world, memory: every numeric, flag and named state of these globals, hashed into SLOT slots each (fixed dimensions)
const GL=['__affect','__personality','__energy','__frustration','__sessionPhase','__sessionAge','__season','__bond','__bondLevel','__interactCount','__startle','__startleLvl',
  '__startlePhase','__shaken','__resilience','__worldly','__absent','__attention','__novelty','__dreamResidue','__dream','__favWin','__favSpot','__reach','__entrain','__restLevel',
  '__rest','__trapStress','__trapped','__ia','__versatile','__timePhase','__timeAware','__hugeMood','__lookupMood','__surfaceFamiliarity','__placeMemory','__winMemory','__emoPlaces',
  '__climbFails','__climbCdUntil','__winCount','__heartRate','__breathPhase','__socialAware','__socMod','__vpace','__grabN','__touchAt','__caught','__expr','__lookup','__deskView',
  '__inert','__domEv','__spots','__rxnLoad','__idleStage','__away','__restUntil'];
const SLOT=12,NGL=GL.length*SLOT,NEV=40,NMEM=32,NWLD=20,NMISC=NEV+NMEM+NWLD;
// layout: [body now | body ~1 s | body ~15 s | globals | events, memory, world | noise]
const O_B=0,O_F=NBODY,O_S=2*NBODY,O_G=3*NBODY,O_M=O_G+NGL,O_N=O_M+NMISC,D=O_N+NN;
const X=new Float32Array(D),MU=new Float32Array(D),VAR=new Float32Array(D).fill(1),Z=new Float32Array(D),ISD=new Float32Array(D).fill(1/Math.sqrt(1+1e-4));   // ISD: 1/std, kept with VAR (no sqrt on his frame)
// ---- the network, seeded at birth: D -> H tanh -> NO, plus hand terms
const H=24;const CH=[];for(const b of TB)for(const k of ['amp','ox','oy','oz','w','z'])CH.push(b+'.'+k);
for(const s of ['L','R'])for(const k of ['u0','u1','u2','f0','f1','f2'])CH.push('arm'+s+'.'+k);
for(const k of ['tempo','weight','time','space','flow','asym','antic','over','settle','hold','gaze'])CH.push(k);
const NO=CH.length,CI={};CH.forEach((c,i)=>{CI[c]=i;});
const BX={};for(const b of TB)BX[b]={amp:CI[b+'.amp'],o:[CI[b+'.ox'],CI[b+'.oy'],CI[b+'.oz']],w:CI[b+'.w'],z:CI[b+'.z']};   // channel indices per joint, built once (no strings on his frame)
const W=new Float32Array(D*H),BH=new Float32Array(H),V=new Float32Array(NO*H);
{const R=rng(SEED^0x2545f491);const gain=i=>i>=O_N?0.6:i>=O_G?1.7:1.0;   // the mind weighs more than any one joint; noise is texture, not the author
  for(let i=0;i<D;i++){const g=gain(i);for(let j=0;j<H;j++)W[i*H+j]=gauss(R)*g;}let s2=0;for(let i=0;i<D;i++){const g=gain(i);s2+=g*g;}const sc=1.6/Math.sqrt(s2);for(let i=0;i<D*H;i++)W[i]*=sc;
  for(let j=0;j<H;j++)BH[j]=gauss(R)*0.3;for(let k=0;k<NO*H;k++)V[k]=gauss(R)*1.1/Math.sqrt(H);}
const h=new Float32Array(H),HS=new Float32Array(H),HA=new Float32Array(H),HN=new Float32Array(H),HQ=new Float32Array(4*H),HQV=[0,1,2,3].map(q=>HQ.subarray(q*H,q*H+H)),PT=new Float64Array(8),Y=new Float32Array(NO),YT=new Float32Array(NO);
// ---- live state
const S={n:0,last:0,ema1:new Float32Array(NBODY),ema2:new Float32Array(NBODY),q:{},pos:{},com:[0,0,0],comV:[0,0,0],fat:new Float32Array(5),vyPrev:0,airT:0,airY:null,
  gi:0,ev:{},evLen:{},mem:new Float32Array(NMEM),wld:new Float32Array(NWLD),slowAt:0,slowStage:3,hand:null,perf:[],off:false,mask:null,frames:null,bad:{input:0,reset:0,out:0,clamp:0}};
const slotCache=new Map();const slotOf=(gi,path)=>{let s=slotCache.get(path);if(s==null){s=(fnv(gi+'|'+path)%SLOT)|(/(At|until|Until|t0)$/.test(path)?256:0);if(slotCache.size<20000)slotCache.set(path,s);}return s;};   // path starts with the global's name: one key; bit 8 = a time stamp
const sq=v=>v>0?Math.log1p(v):-Math.log1p(-v);
const now=()=>typeof t==='number'?t:performance.now()/1000;
// one global into its slots: numbers (times turned into ages), flags, names (one hot by hash), depth 2, at most 40 leaves
const putGlobal=gi=>{const off=O_G+gi*SLOT;for(let k=0;k<SLOT;k++)X[off+k]=0;let v;try{v=window[GL[gi]];}catch(e){return;}if(v==null)return;let n=0;
  const leaf=(path,x)=>{if(n++>40)return;const ty=typeof x;
    if(ty==='number'){if(!Number.isFinite(x))return;let y=x;const c=slotOf(gi,path);if(c&256){y=x>1e9?(Date.now()-x)/1000:x>0&&x<1e7?now()-x:x;y=Math.max(-3600,Math.min(3600,y));}X[off+(c&255)]+=sq(y);}
    else if(ty==='boolean')X[off+(slotOf(gi,path)&255)]+=x?1:0;else if(ty==='string'&&x.length<40)X[off+(slotOf(gi,path+'='+x)&255)]+=1;};
  const walk=(path,x,d)=>{if(x==null||n>40)return;const ty=typeof x;if(ty==='function')return;if(ty!=='object'){leaf(path,x);return;}
    if(Array.isArray(x)){leaf(path+'#',x.length);if(d<2)for(let i=Math.max(0,x.length-4);i<x.length;i++)walk(path+'['+(x.length-i)+']',x[i],d+1);return;}
    if(d>=2||x.nodeType)return;let c=0;for(const k in x){if(c++>24)break;let y;try{y=x[k];}catch(e){continue;}walk(path+'.'+k,y,d+1);}};
  walk(GL[gi],v,0);};
// recent events, decayed: window events by type, knocks, the will's tries/fails/wins/displays, expressions, climbs that failed, dances, his window shown again
const evCount=(name,arr,keyOf)=>{if(!Array.isArray(arr)||!arr.length)return;const seen=name in S.evLen,last=S.evLen[name];let i0=arr.length;   // new entries since the last one seen (logs that shift at a cap too)
  if(seen){const j=last===undefined?-1:arr.lastIndexOf(last);i0=j>=0?j+1:Math.max(0,arr.length-3);}for(let i=i0;i<arr.length;i++){const k=name+':'+keyOf(arr[i]);S.ev[k]=(S.ev[k]||0)+1;}S.evLen[name]=arr[arr.length-1];};
const gatherSlow=(dt,stage)=>{const T=now();const all=stage==null;if(all||stage===0){
  try{evCount('win',window.__winEvtQ,e=>e&&e.type);}catch(e){}try{evCount('inert',window.__inertLog,e=>String(e).slice(0,6));}catch(e){}
  try{const w=window.__will;if(w&&w.log)evCount('will',w.log,e=>e&&e.ev);}catch(e){}try{const x=window.__expr;if(x&&x.log)evCount('expr',x.log,e=>e&&e.emo);}catch(e){}
  try{evCount('cfail',window.__climbFail,e=>e&&e.why);}catch(e){}try{evCount('dance',window.__danceLog,()=>'d');}catch(e){}
  try{const d=window.__domEv;if(d&&d.n!==S.domN){S.domN=d.n;S.ev['dom:'+d.kind]=(S.ev['dom:'+d.kind]||0)+1;}}catch(e){}
  const dk=Math.exp(-dt/20);for(let k=0;k<NEV;k++)X[O_M+k]*=dk;for(const k in S.ev){X[O_M+fnv(k)%NEV]+=S.ev[k];delete S.ev[k];}}
  if(all||stage===1){
  // memory: the judge's recent history (what he did, in order, and how it went), the will's memory of where he stands, his climb record
  const m=S.mem;m.fill(0);try{const L=window.__hugoLang;if(L&&L.ok&&L.seq){const r=L.seq('seq')||[],n=r.length;for(let i=Math.max(0,n-12);i<n;i++){const e=r[i]||{},w=Math.pow(0.82,n-1-i);m[fnv(String(e.v!=null?e.v:e))%20]+=w;if(e.ok===true)m[20]+=w;else if(e.ok===false)m[21]+=w;}m[22]=n/32;}}catch(e){}
  try{const w=window.__will,f=st.floor;if(w&&w.mem&&f){const id=f.el&&f.el.dataset&&f.el.dataset.id||f.id;let c=0;for(const k in w.mem){if(c++>200)break;const q=w.mem[k];if(id&&k.indexOf(':'+id)<0)continue;m[23]+=q.tries||0;m[24]+=q.fails||0;m[25]+=q.wins||0;m[26]+=q.streak||0;m[27]+=q.avoidUntil>T?1:0;}for(let i=23;i<28;i++)m[i]=sq(m[i]);}}catch(e){}
  try{m[28]=sq(window.__climbFails||0);m[29]=typeof window.__climbSpotNear==='function'&&st.floor?(window.__climbSpotNear(st.floor)?1:0):0;const sf=window.__surfaceFamiliarity;m[30]=typeof sf==='number'?sf:0;m[31]=sq(T/60);}catch(e){}
  for(let k=0;k<NMEM;k++)X[O_M+NEV+k]=Number.isFinite(m[k])?m[k]:0;}
  if(all||stage===2){
  // world: time of day and week, the floors he can see (count, widths, ledges over him and within reach)
  const w=S.wld;w.fill(0);const d=new Date(),hr=d.getHours()+d.getMinutes()/60;w[0]=Math.sin(hr/24*6.2832);w[1]=Math.cos(hr/24*6.2832);w[2]=Math.sin(d.getDay()/7*6.2832);w[3]=Math.cos(d.getDay()/7*6.2832);
  try{if(typeof floors!=='undefined'&&Array.isArray(floors)){const Z0=typeof CFG!=='undefined'?CFG.size:86;let n=0,sw=0,ab=0,near=1e9,reach=0,below=0;for(const f of floors){if(!f)continue;n++;const wd=(f.x2-f.x1)||0;sw+=wd;const dy=st.y-(f.y||0),dx=Math.max(0,f.x1-st.x,st.x-f.x2);
    if(dy>4){ab++;if(dx<Z0*3)near=Math.min(near,dy);if(dy<Z0*1.6&&dx<Z0)reach++;}else if(dy<-4)below++;}w[4]=sq(n);w[5]=n?sq(sw/n/Z0):0;w[6]=sq(ab);w[7]=near<1e9?near/Z0:6;w[8]=reach;w[9]=sq(below);}}catch(e){}
  try{w[10]=sq(window.__winCount||0);const v=window.__deskView;if(v){w[11]=sq((v.ledges&&v.ledges.length)||0);w[12]=sq((v.walls&&v.walls.length)||0);}const ia=window.__ia;if(ia){w[13]=+ia.intensity||0;w[14]=ia.night?1:0;if(ia.video){w[15]=+ia.video.lum||0;w[16]=+ia.video.motion||0;}}
    w[17]=sq(T);w[18]=window.__away?1:0;w[19]=st.domain?1:0;}catch(e){}
  for(let k=0;k<NWLD;k++)X[O_M+NEV+NMEM+k]=Number.isFinite(w[k])?w[k]:0;}};
// ---- body and physics, every frame, into X[0..NBODY)
const gatherBody=dt=>{let o=0;const put=v=>{if(o<NBODY)X[o++]=Number.isFinite(v)?v:0;};const Z0=typeof CFG!=='undefined'?CFG.size:86,idt=1/Math.max(1e-3,dt);
  let hx=0,hy=0,hz=0;if(KERN&&B.hips&&B.hips.matrixWorld){const e=B.hips.matrixWorld.elements;hx=e[12];hy=e[13];hz=e[14];}
  const com=[0,0,0];let ms=0,fminX=1e9,fmaxX=-1e9;
  for(const n of BN){const b=KERN?B[n]:null;if(!b){for(let k=0;k<10;k++)put(0);continue;}const q=b.quaternion,p=S.q[n]||(S.q[n]=[q.x,q.y,q.z,q.w]);
    const wx=(q.x-p[0])*idt,wy=(q.y-p[1])*idt,wz=(q.z-p[2])*idt;p[0]=q.x;p[1]=q.y;p[2]=q.z;p[3]=q.w;put(q.x);put(q.y);put(q.z);put(q.w);put(wx*0.2);put(wy*0.2);put(wz*0.2);
    const e=b.matrixWorld.elements,px=(e[12]-hx)/Z0,py=(e[13]-hy)/Z0,pz=(e[14]-hz)/Z0;put(px);put(py);put(pz);const m=MASS[n]||0.02;com[0]+=px*m;com[1]+=py*m;com[2]+=pz*m;ms+=m;
    if(n==='shinL'||n==='shinR'){fminX=Math.min(fminX,px);fmaxX=Math.max(fmaxX,px);}
    const li=LIMB[n];if(li!=null)S.fat[li]+=(Math.abs(wx)+Math.abs(wy)+Math.abs(wz))*dt*0.004;}
  for(const n of TB){const T=KERN&&B[n]?tgt.get(B[n]):null;put(T?T[0]:0);put(T?T[1]:0);put(T?T[2]:0);}
  for(const s of ['L','R']){const C=KERN&&typeof armCur!=='undefined'?armCur[s]:null;for(const k of ['u','f','vu','vf'])for(let i=0;i<3;i++)put(C?C[k][i]*(k[0]==='v'?0.2:1):0);}
  for(const s of ['L','R']){const A=KERN?ARM[s]:null;for(const k of ['u','f'])for(let i=0;i<3;i++)put(A?A[k][i]:0);}
  if(ms>0){com[0]/=ms;com[1]/=ms;com[2]/=ms;}for(let i=0;i<3;i++){S.comV[i]=S.comV[i]*0.8+0.2*(com[i]-S.com[i])*idt;S.com[i]=com[i];}
  put(com[0]);put(com[1]);put(com[2]);put(S.comV[0]);put(S.comV[1]);put(S.comV[2]);const span=fmaxX>fminX?fmaxX-fminX:0;put(span);put(fminX<1e9?com[0]-fminX:0);put(fmaxX>-1e9?fmaxX-com[0]:0);
  put(fminX<1e9?Math.min(com[0]-fminX,fmaxX-com[0]):0);   // balance margin
  // fatigue per limb: the work each limb really did (angular speed x time), arms loaded while hanging or on a rope, recovering at rest
  const hang=st.climb||(window.__ropeLine&&window.__ropeLine.length)?1:0,still=!st.climb&&!st.air&&st.mode!=='walk';
  for(let l=0;l<5;l++){if(hang&&l<2)S.fat[l]+=dt*0.012;if(st.mode==='walk'&&(l===2||l===3))S.fat[l]+=dt*0.002*(st.amt||0);S.fat[l]*=Math.exp(-dt/(still?25:60));S.fat[l]=Math.min(1.5,S.fat[l]);put(S.fat[l]);}
  let ex=0,br=0,brR=2.1;try{ex=_exert;br=_brT;}catch(e){}put(ex);put(Math.sin(br*brR));put(Math.cos(br*brR));put(+window.__heartRate||0);put(+window.__breathPhase||0);
  // his body state
  const f=st.floor;put(st.x/1600);put(st.y/900);put((st.vx||0)/300);put((st.vy||0)/600);put(st.dir||0);put(st.squash||0);put(st.land||0);put(st.amt||0);put(st.spdK||1);put(st.hangK||0);put(st.stance||0);put(st.sitK||0);
  const dz=st.dance;put(dz?dz.yaw||0:0);put(dz?dz.shift||0:0);put(dz?dz.air||0:0);let lg=0;try{lg=lookGoal;}catch(e){}put(lg);
  const md=st.held?'held':st.air?'air':st.climb?'climb':st.enter?'enter':st.mode;const m0=o;for(let k=0;k<12;k++)put(0);const mi=MODES.indexOf(md);if(mi>=0)X[m0+mi]=1;
  let g=null;try{g=gest;}catch(e){}const g0=o;for(let k=0;k<10;k++)put(0);if(g&&g.name){X[g0+fnv(g.name)%8]=1;X[g0+8]=g.dur?clamp((now()-g.t0)/g.dur,0,1):0;X[g0+9]=+g.amp||0;}
  // physics: his floor, its edges, the surface normal, the hold, the window under him, felt gravity
  if(f){const w=(f.x2-f.x1)/Z0;put((st.x-f.x1)/Z0);put((f.x2-st.x)/Z0);put(w);put(((f.y||0)-st.y)/Z0);put(f.ground?1:0);put(Math.min(st.x-f.x1,f.x2-st.x)/Z0);}else for(let k=0;k<6;k++)put(0);
  const C=st.climb;put(C?-(st.dir||1):0);put(C?0:f?-1:0);   // normal: a wall to his side while climbing, up on a floor
  put(C?clamp(((C.f&&C.f.x2-C.f.x1)||0)/Z0,0,4):0);put(C&&C.ph==='reach'?1:0);put(C&&C.ph==='hang'?1:0);put(C&&C.ph&&C.ph!=='reach'&&C.ph!=='hang'?1:0);put(C?+C.u||0:0);put(C&&C.down?1:0);put(C&&C.rope?1:0);
  const In=window.__inert;put(In?(In.vx||0)/1000:0);put(In?(In.dv||0)/1000:0);put(In?(In.ax||0)/5000:0);
  const vy=st.vy||0,gfelt=(vy-S.vyPrev)*idt/2000;S.vyPrev=vy;put(clamp(gfelt,-3,3));if(st.air){S.airT+=dt;if(S.airY==null)S.airY=st.y;}else{S.airT=0;S.airY=null;}put(Math.min(3,S.airT));put(S.airY!=null?(st.y-S.airY)/Z0:0);
  put(window.__ropeLine&&window.__ropeLine.length?1:0);put(window.__trapped&&window.__trapped.on?1:0);put(st.goal?1:0);put(st.route?st.route.length/4:0);
  put(st.idleUntil?clamp(st.idleUntil-now(),0,10)/10:0);put(st.glance?1:0);
  while(o<NBODY)put(0);};
// interpretable state for the hand terms (and for the proof's correlations)
const interp=()=>{const A=window.__affect||{};let nrg=typeof window.__energy==='number'?window.__energy:0.8;try{if(typeof _nrg==='number')nrg=_nrg;}catch(e){}
  const lf=(S.fat[0]+S.fat[1]+S.fat[2]+S.fat[3])/4,fat=clamp(0.65*(1-nrg)+0.5*lf,0,1),fr=clamp(+window.__frustration||0,0,1),p=clamp(+A.p||0,-1,1),a=clamp(+A.a||0,-1,1),d=clamp(+A.d||0,-1,1),mood=clamp(+A.mood||0,-1,1);
  const joy=clamp(Math.max(0,p)+0.5*Math.max(0,mood),0,1),sad=clamp(Math.max(0,-mood)+0.5*Math.max(0,-p),0,1),nov=typeof window.__novelty==='number'?clamp(window.__novelty,0,1):0;
  return {fat,fr,joy,sad,ar:a,dom:d,p,mood,nov,nrg};};
// hand meaningful terms, in the network's pre tanh space
const handTerms=(I,out)=>{out.fill(0);const {fat,fr,joy,sad,ar,dom,nov}=I;const c=(n,v)=>{const i=CI[n];if(i!=null)out[i]+=v;};
  c('tempo',0.9*ar+0.7*fr-1.2*fat-0.5*sad+0.3*joy);c('weight',1.0*fr+0.5*dom-0.6*fat+0.2*joy);c('time',1.1*fr+0.6*ar-0.8*fat);c('space',0.8*fr+0.4*dom-0.6*nov);
  c('flow',0.8*fr-0.9*joy+0.4*fat);c('asym',0.4*fr+0.2*sad);c('antic',-0.7*fr+0.5*fat+0.3*joy);c('over',0.7*fr+0.6*joy-0.8*fat);c('settle',0.9*fat-0.4*joy-0.3*fr);c('hold',0.8*fat+0.5*sad-0.7*fr-0.4*ar);c('gaze',0.6*ar+0.6*nov+0.3*fr);
  c('chest.ox',1.0*fat+0.7*sad-0.9*joy-0.4*dom+0.5*fr);c('head.ox',1.0*fat+0.9*sad-0.8*joy+0.3*fr);c('hips.ox',0.3*fat);
  c('shinL.ox',0.6*fat-0.2*joy);c('shinR.ox',0.6*fat-0.2*joy);c('thighL.ox',-0.4*fat);c('thighR.ox',-0.4*fat);
  for(const b of TB){c(b+'.amp',0.6*joy+0.5*ar-0.8*fat-0.3*sad+0.3*fr);c(b+'.w',0.4*fr+0.3*ar-0.6*fat);c(b+'.z',0.5*fat-0.4*joy-0.4*fr);}
  for(const s of ['L','R']){c('arm'+s+'.u1',-0.8*fat-0.4*sad+0.4*joy);c('arm'+s+'.u0',0.4*joy-0.3*sad);c('arm'+s+'.f1',-0.5*fat+0.3*joy+0.3*fr);}};
const HT=new Float32Array(NO);
// one forward pass: X -> Z (standardised; mu/var adapt with tau ~90 s unless frozen) -> h -> YT; Y follows YT through a low pass
// the slow blocks (body at ~15 s, mind, world, memory) change slowly: their share of the hidden units is summed only on a slow tick (10 Hz)
const proj=(i0,i1,acc,a)=>{for(let i=i0;i<i1;i++){let x=X[i];if(!(x>-1e6&&x<1e6)){x=X[i]=0;S.bad.input++;}if(a){const d=x-MU[i];MU[i]+=a*d;VAR[i]+=a*(d*d-VAR[i]);ISD[i]=1/Math.sqrt(VAR[i]+1e-4);}let z=(x-MU[i])*ISD[i];z=z>4?4:z<-4?-4:z;Z[i]=z;
  if(z===0)continue;const r=i*H;for(let j=0;j<H;j++)acc[j]+=W[r+j]*z;}};
// full: every block now (the first frame, the proof's replay); else his body now, plus the cached shares of the noise (every other frame)
// and of the slower blocks (a slice a frame)
const forward=(dt,frozen,yState,I,full)=>{const a=frozen?0:Math.max(1/Math.min(S.n+1,600),dt/90);
  if(full){HS.fill(0);proj(O_F,O_N,HS,a);HN.fill(0);proj(O_N,D,HN,a);}
  for(let j=0;j<H;j++)h[j]=BH[j]+HS[j]+HN[j];proj(O_B,O_F,h,full||S.n%6===0?a*(full?1:3):0);   // his body's statistics adapt at 10 Hz (tau 90 s; forward runs every other frame)for(let j=0;j<H;j++)h[j]=tanh(h[j]);
  if(I!==HT.I){handTerms(I,HT);HT.I=I;}for(let k=0;k<NO;k++){let s=HT[k];const r=k*H;for(let j=0;j<H;j++)s+=V[r+j]*h[j];YT[k]=tanh(s);}
  let ok=true;for(let k=0;k<NO;k++){const v=YT[k];if(!(v>=-1&&v<=1)){ok=false;break;}}
  if(!ok){S.bad.reset++;if(window.__hookDebug)console.error('motion field: non finite output, state reset');MU.fill(0);VAR.fill(1);ISD.fill(1/Math.sqrt(1+1e-4));HS.fill(0);HN.fill(0);HA.fill(0);HQ.fill(0);yState.fill(0);h.fill(0);return;}
  const e1=1-Math.exp(-dt/0.3),e2=1-Math.exp(-dt/0.6);for(let k=0;k<NO;k++){yState[k]+=(YT[k]-yState[k])*(k>=NO-11?e2:e1);}};
// ---- the mapping onto his joints (pure: also used by the proof's replay)
const GAIN={head:0.18,chest:0.12,hips:0.065,thighL:0.08,thighR:0.08,shinL:0.1,shinR:0.1};
const LIM={head:[[-0.9,0.9],[-1.3,1.3],[-0.6,0.6]],chest:[[-0.7,1.0],[-0.8,0.8],[-0.5,0.5]],hips:[[-0.5,0.5],[-0.45,0.45],[-0.45,0.45]],
  thighL:[[-2.2,1.0],[-0.6,0.6],[-0.6,0.6]],thighR:[[-2.2,1.0],[-0.6,0.6],[-0.6,0.6]],shinL:[[0,2.5],[-0.3,0.3],[-0.3,0.3]],shinR:[[0,2.5],[-0.3,0.3],[-0.3,0.3]]};
// contact mask from what he touches: 1 free, 0 locked to its contact
const MK={};const maskNow=()=>{const m=MK;m.trunk=1;m.head=1;m.legs=1;m.legSym=1;m.arms=1;m.seat=1;   // one object, refilled each frame (no garbage on his frame)
  const rope=window.__ropeLine&&window.__ropeLine.length;
  if(st.held||(st.air&&!st.climb)){return m;}
  if(st.climb){m.arms=0;m.legs=st.climb.down?0.4:0.8;m.legSym=0.8;m.trunk=0.6;m.head=0.9;return m;}
  if(rope){m.arms=0.15;m.legs=0.5;m.trunk=0.7;}
  if(st.enter){m.arms=0.3;m.legs=0.3;m.legSym=0.3;m.trunk=0.6;}
  if(st.mode==='sit'||(st.sitK||0)>0.5){m.seat=0;m.legs=0.9;m.legSym=0.2;m.trunk=0.9;return m;}   // thighs on the seat; shins dangle
  if(st.floor){m.legs=0;m.legSym=st.mode==='walk'&&(st.amt||0)>0.1?0.35:1;}   // planted feet: only a crouch both knees share (his feet stay under him; the kernel keeps the lowest one on the line)
  return m;};
const LEGS={thighL:1,thighR:1,shinL:1,shinR:1};
const modTargets=(base,y,m,lg,out)=>{const g=i=>y[i];const asym=y[CI.asym]*0.5;let crouch=0;   // base: {bone:[x,y,z]}, out: same shape
  if(m.legSym>0)crouch=(0.1*g(CI['shinL.ox'])+0.1*g(CI['shinR.ox']))*0.5*m.legSym;
  for(const b of TB){const T=base[b];if(!T){out[b]=null;continue;}const legs=LEGS[b],side=b.endsWith('L')?1:b.endsWith('R')?-1:0,k=legs?m.legs:b==='head'?m.head:b==='hips'?Math.min(m.trunk,m.seat+0.3):m.trunk;
    const seatLock=legs&&b.startsWith('thigh')?m.seat:1,kk=k*seatLock,A=1+kk*clamp(0.26*g(BX[b].amp)+0.14*y[CI.weight],-0.32,0.4)*(1+side*asym);
    const G=GAIN[b]*kk*(1+side*asym),L=LIM[b],r=out[b]||[0,0,0],bx=BX[b];
    for(let i=0;i<3;i++){let v=T[i]*A+G*g(bx.o[i]);if(b==='head'&&i===1)v+=0.12*y[CI.gaze]*clamp(lg,-1,1)*m.head;   // gaze lead: the head goes first
      if(legs&&i===0&&m.legSym>0)v+=b.charCodeAt(0)===115?crouch*2:-crouch;
      const Ti=Number.isFinite(T[i])?T[i]:clamp(0,L[i][0],L[i][1]),lo=Math.min(L[i][0],Ti),hi=Math.max(L[i][1],Ti);if(!Number.isFinite(v)){v=Ti;S.bad.out++;}else if(v<lo||v>hi)S.bad.clamp++;
      r[i]=clamp(v,lo,hi);}
    out[b]=r;}
  return out;};
const AB={L:{u:[0,0,0],f:[0,0,0]},R:{u:[0,0,0],f:[0,0,0]}},AP={L:'armL.',R:'armR.'};
const modArm=(A,s,y,m,fresh)=>{if(!A)return A;const sg=s==='L'?1:-1,k=m.arms*(1+sg*y[CI.asym]*0.5),p=AP[s]||('arm'+s+'.');if(k<=0)return A;const o=fresh?{u:[0,0,0],f:[0,0,0]}:AB[s]||{u:[0,0,0],f:[0,0,0]},u=o.u,f=o.f;for(let i=0;i<3;i++){u[i]=A.u[i];f[i]=A.f[i];}
  for(let i=0;i<3;i++){const du=0.18*k*y[CI[p+'u'+i]],df=0.22*k*y[CI[p+'f'+i]];if(!Number.isFinite(du)||!Number.isFinite(df)||!Number.isFinite(u[i])||!Number.isFinite(f[i])){S.bad.out++;return A;}u[i]+=clamp(du,-0.4,0.4);f[i]+=clamp(df,-0.4,0.4);}return o;};
const RT={};const rates=(y,b,w0,z0,keep)=>{let w=w0*Math.exp(0.3*y[BX[b].w]+0.22*y[CI.time]+0.15*y[CI.tempo]),z=clamp(z0*Math.exp(0.35*y[BX[b].z]+0.25*y[CI.settle]-0.3*y[CI.over]+0.2*y[CI.flow]),0.2,0.98);if(!(w>0&&w<1e4)){w=w0>0?w0:20;S.bad.out++;}if(!(z>0)){z=Number.isFinite(z0)?clamp(z0,0.2,0.98):0.7;}w=clamp(w,w0*0.4,w0*2.5);if(!keep)return [w,z];const r=RT[b]||(RT[b]=[0,0]);r[0]=w;r[1]=z;return r;};
const armTempo=y=>{const k=Math.exp(0.22*y[CI.tempo]+0.14*y[CI.time]);return k>0.5&&k<2?k:1;};
// ---- the wrap: every frame, around his kernel's own targets
const R0=new Map();if(KERN)for(const b of TB)if(B[b])R0.set(b,(RATE.get(B[b])||[20,0.7]).slice());
const BASE={},OUT={},ORIG={};let lastT=null,yLive=Y;
// one tick a frame, the work split over two frames so no frame carries all of it (p99 under 0.3 ms): odd frames read his body, the 10 Hz slow
// factors and one global; even frames run a quarter of the noise bank, a slice of the slow blocks and the forward pass (body read one frame ago)
const tick=dt=>{const t0=performance.now();S.n++;dt=clamp(dt||0.016,1e-3,0.25);const T=now(),first=S.n===1;
  if(first||(S.n&1)){const d2=first?dt:2*dt;   // a tick every other frame
    gatherBody(dt);{const a1=1-Math.exp(-d2/1.2),a2=1-Math.exp(-d2/15),E1=S.ema1,E2=S.ema2;for(let i=0;i<NBODY;i++){const x=X[i];E1[i]+=(x-E1[i])*a1;E2[i]+=(x-E2[i])*a2;X[O_F+i]=E1[i];X[O_S+i]=E2[i];}}
    if(T-S.slowAt>0.1||T<S.slowAt){S.slowDt=T-S.slowAt>0&&T-S.slowAt<5?T-S.slowAt:0.1;S.slowAt=T;S.slowStage=0;}   // slow factors at 10 Hz, one stage a tick
    if(S.slowStage<3){gatherSlow(S.slowDt,S.slowStage);S.slowStage++;}else{putGlobal(S.gi);S.gi=(S.gi+1)%GL.length;}   // the mind's globals: one a tick (each ~2 s fresh)
    if(!S.hand||S.slowStage===1)S.hand=interp();PT[0]+=performance.now()-t0;}
  const I=S.hand;
  if(first){noiseAt(T,X,O_N);forward(dt,false,Y,I,true);for(let q=0;q<4;q++){const i0=O_N+q*(NN>>2),i1=q===3?D:i0+(NN>>2);proj(i0,i1,HQV[q],0);}}
  else if(!(S.n&1)){const t1=performance.now(),dd=2*dt;
    {const q=(S.n>>1)&3,i0=O_N+q*(NN>>2),i1=q===3?D:i0+(NN>>2),Hq=HQV[q];noiseAt(T,X,O_N,i0-O_N,i1-O_N);Hq.fill(0);proj(i0,i1,Hq,Math.max(1/Math.min(S.n+1,600),dd*4/90));
      for(let j=0;j<H;j++)HN[j]=HQ[j]+HQ[H+j]+HQ[2*H+j]+HQ[3*H+j];}   // the noise bank: a quarter a tick, each quarter fresh every 8 frames
    const t2=performance.now();PT[1]+=t2-t1;
    const sp=S.slowPos||O_F,e=Math.min(O_N,sp+SLICE);proj(sp,e,HA,Math.max(1/Math.min(S.n+1,600),dd*6/90));S.slowPos=e>=O_N?O_F:e;if(e>=O_N){HS.set(HA);HA.fill(0);}   // the slower blocks: a slice a tick, a full pass every 12 frames (5 Hz)
    const t3=performance.now();PT[2]+=t3-t2;
    forward(dd,false,Y,I,false);PT[3]+=performance.now()-t3;PT[7]++;}
  S.mask=maskNow();return performance.now()-t0;};
const SLICE=Math.ceil((O_N-O_F)/6);
const perfPush=ms=>{S.perf.push(ms);if(S.perf.length>600)S.perf.shift();};
if(KERN){
  const _ap=applyPose,_aa=applyArms;let tickAt=-1,poseMs=0;const RPREV={};
  applyPose=function(dt,stiff){if(S.off)return _ap.apply(this,arguments);const t0=performance.now();try{
      const T=now();if(T!==tickAt){tickAt=T;tick(dt);}
      let lg=0;try{lg=lookGoal;}catch(e){}for(const b of TB){const bb=B[b];const v=bb?tgt.get(bb):null;BASE[b]=v||null;ORIG[b]=v;}
      modTargets(BASE,Y,S.mask,lg,OUT);for(const b of TB){const bb=B[b];if(!bb)continue;if(OUT[b])tgt.set(bb,OUT[b]);const r=RATE.get(bb)||R0.get(bb);RPREV[b]=RATE.get(bb);if(r)RATE.set(bb,rates(Y,b,r[0],r[1],1));}
      if(S.frames)S.frames.push({t:T,dt,base:TB.map(b=>BASE[b]?BASE[b].slice():null),arm:['L','R'].map(s=>ARM[s]?{u:ARM[s].u.slice(),f:ARM[s].f.slice()}:null),mask:Object.assign({},S.mask),lg,body:Array.from(X.subarray(0,NBODY))});
    }catch(e){if(window.__hookDebug)console.error(e);}
    poseMs=performance.now()-t0;PT[4]+=poseMs;
    try{return _ap.apply(this,arguments);}finally{for(const b of TB){const bb=B[b];if(!bb)continue;if(ORIG[b])tgt.set(bb,ORIG[b]);if(RPREV[b])RATE.set(bb,RPREV[b]);else RATE.delete(bb);}}};
  applyArms=function(dt,stiff){if(S.off)return _aa.apply(this,arguments);const t0=performance.now();const keep={L:ARM.L,R:ARM.R};let k=1;
    try{const m=S.mask||maskNow();ARM.L=modArm(ARM.L,'L',Y,m);ARM.R=modArm(ARM.R,'R',Y,m);k=stiff?1:armTempo(Y);}catch(e){ARM.L=keep.L;ARM.R=keep.R;}
    const am=performance.now()-t0;PT[5]+=am;perfPush(am+poseMs);poseMs=0;
    try{return _aa.call(this,dt*k,stiff);}finally{ARM.L=keep.L;ARM.R=keep.R;}};
  // the walk: how he carries himself is re rolled at every set off (restyle); the field pulls each of those draws toward his state
  if(typeof restyle==='function'&&typeof sty!=='undefined'){const _rs=restyle;restyle=function(){_rs.apply(this,arguments);try{if(S.off)return;
    sty.cadence=api.modulate('walk.cadence',sty.cadence,{kind:'tempo',lo:0.62,hi:1.22});sty.hip=api.modulate('walk.stride',sty.hip,{kind:'amp',k:0.12,lo:0.32,hi:0.54});
    sty.arm=api.modulate('walk.arm',sty.arm,{kind:'amp',lo:0.1,hi:0.62});sty.asym=api.modulate('walk.asym',sty.asym||1,{kind:'amp',k:0.08,lo:0.8,hi:1.2});
    sty.lean=api.modulate('walk.lean',sty.lean||0,{kind:'angle',k:0.05,lo:-0.12,hi:0.14});}catch(e){}};}
}else{   // no kernel (soul_smoke's stub): the state and the API still run, on a timer
  setInterval(()=>{const T=now();if(lastT!=null)perfPush(tick(T-lastT));lastT=T;},50);}
// ---- channels for any animation parameter: each name gets its own seeded projection of the hidden state
const CV=new Map();const chVec=ch=>{let v=CV.get(ch);if(!v){const R=rng(SEED^fnv(ch));v=new Float32Array(H);for(let j=0;j<H;j++)v[j]=gauss(R)/Math.sqrt(H);if(CV.size<4000)CV.set(ch,v);}return v;};
const kindOf=ch=>/(dur|hold|wait|pause|delay|linger|rest)/i.test(ch)?'dur':/(tempo|rate|pace|speed|cadence|freq)/i.test(ch)?'tempo':/(angle|tilt|off|lean|yaw|side)/i.test(ch)?'angle':'amp';
const handK=(kind,ch,I)=>{const {fat,fr,joy,sad,ar}=I;const an=/(antic|prep|wind|crouch|before)/i.test(ch);
  if(kind==='dur')return an?(0.5*fat-0.8*fr+0.3*joy):(/(hold|pause|wait|linger)/i.test(ch)?(0.9*fat+0.5*sad-0.7*fr-0.4*ar):(0.8*fat+0.3*sad-0.6*fr-0.4*ar));
  if(kind==='tempo')return 0.8*ar+0.6*fr-1.0*fat-0.4*sad+0.2*joy;if(kind==='amp')return 0.6*joy+0.4*ar-0.7*fat+0.4*fr-0.3*sad;return 0.3*fr-0.2*fat;};
const K0={dur:0.3,tempo:0.22,amp:0.22,angle:0.15};
const LOG=[];
const api={
  get dims(){return D;},layout:{body:NBODY,timescales:3,globals:GL.length,slotsPerGlobal:SLOT,events:NEV,memory:NMEM,world:NWLD,noise:NN,hidden:H,channels:NO,weights:D*H+NO*H},
  seed:SEED,channels:CH,get y(){return Array.from(Y);},get hidden(){return Array.from(h);},get state(){return S.off||!S.hand?interp():S.hand;},get mask(){return S.mask;},kernel:KERN,
  get off(){return S.off;},set off(v){S.off=!!v;},
  ch:n=>Y[CI[n]]||0,
  laban:()=>({space:Y[CI.space],weight:Y[CI.weight],time:Y[CI.time],flow:Y[CI.flow]}),
  // modulate(channel, base, ctx): ctx {kind:'dur'|'tempo'|'amp'|'angle', k strength, lo, hi, range}; arrays map per element (channel#i)
  modulate(ch,base,ctx){if(Array.isArray(base))return base.map((b,i)=>api.modulate(ch+'#'+i,b,ctx));if(typeof base!=='number'||!Number.isFinite(base)||S.off)return base;ctx=ctx||{};
    const kind=ctx.kind||kindOf(ch),v=chVec(ch),I=S.hand||interp();let s=handK(kind,ch,I)*(ctx.hand==null?1:ctx.hand);for(let j=0;j<H;j++)s+=v[j]*h[j]*1.4;s=tanh(s);
    const k=ctx.k!=null?ctx.k:K0[kind];let r=kind==='angle'?base+k*s*(ctx.range||1):base*Math.exp(k*s);
    if(!Number.isFinite(r)){r=base;S.bad.out++;}if(ctx.lo!=null)r=Math.max(ctx.lo,r);if(ctx.hi!=null)r=Math.min(ctx.hi,r);LOG.push([+now().toFixed(2),ch,+base.toFixed(4),+r.toFixed(4)]);if(LOG.length>200)LOG.shift();return r;},
  // a judge spec biased by the field: each numeric range keeps 65 % of its width, slid toward where his state leans; choices stay as they are
  spec(id,spec){if(!spec||S.off)return spec;const o={};for(const n in spec){const r=spec[n];if(!Array.isArray(r)||r.length!==2||typeof r[0]!=='number'||typeof r[1]!=='number'||!(r[1]>r[0])){o[n]=r;continue;}
    const ch='judge.'+id+'.'+n,kind=kindOf(n),v=chVec(ch),I=S.hand||interp();let s=handK(kind,ch,I);for(let j=0;j<H;j++)s+=v[j]*h[j]*1.4;s=tanh(s);
    const w=r[1]-r[0],lo=r[0]+Math.max(0,s)*0.35*w,hi=r[1]-Math.max(0,-s)*0.35*w;o[n]=[lo,hi];}return o;},
  get health(){return Object.assign({},S.bad);},
  get parts(){const n=Math.max(1,PT[7]);return {n:PT[7],gatherUs:+(PT[0]/n*1000).toFixed(1),noiseUs:+(PT[1]/n*1000).toFixed(1),sliceUs:+(PT[2]/n*1000).toFixed(1),forwardUs:+(PT[3]/n*1000).toFixed(1),poseUs:+(PT[4]/n*1000).toFixed(1),armsUs:+(PT[5]/n*1000).toFixed(1)};},
  // the drawn pose right now (proof diagnostics): non finite bone rotations, kernel targets past his joint limits, his WebGL context
  poseCheck(){const r={nan:0,past:0,lost:0,glLost:S.glLost|0,vis:''};try{for(const k in B){const q=B[k]&&B[k].quaternion;if(q&&!(Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.z)&&Number.isFinite(q.w)))r.nan++;}
    for(const b of TB){const T=B[b]&&tgt.get(B[b]);if(T)for(let i=0;i<3;i++)if(!Number.isFinite(T[i]))r.nan++;}}catch(e){}
    try{const c=renderer.domElement;if(!S.glHook){S.glHook=1;c.addEventListener('webglcontextlost',()=>{S.glLost=(S.glLost|0)+1;});}r.lost=renderer.getContext().isContextLost()?1:0;r.vis=c.style.visibility||'';}catch(e){}return r;},
  bench(n){n=n||500;const r={},T=(k,f)=>{const t0=performance.now();for(let i=0;i<n;i++)f(i);r[k]=+((performance.now()-t0)/n*1000).toFixed(2);};   // microseconds per call (proof only)
    const keepX=X.slice(),keepMU=MU.slice(),keepVAR=VAR.slice();try{
    T('gatherBody',()=>gatherBody(0.016));T('putGlobal',i=>putGlobal(i%GL.length));T('slow0',()=>gatherSlow(0.1,0));T('slow1',()=>gatherSlow(0.1,1));T('slow2',()=>gatherSlow(0.1,2));
    T('projBody',()=>{HA.fill(0);proj(O_B,O_F,HA,0);});T('projSlice',()=>{HA.fill(0);proj(O_F,O_F+SLICE,HA,0);});T('noiseQ',()=>{noiseAt(1,X,O_N,0,NN>>2);HA.fill(0);proj(O_N,O_N+(NN>>2),HA,0);});
    T('interp',()=>interp());T('mask',()=>maskNow());const I=interp();T('forward',()=>forward(0.016,true,YT.slice(),I,false));
    const base={};for(const b of TB)base[b]=B&&B[b]?tgt.get(B[b]):null;T('modTargets',()=>modTargets(base,Y,maskNow(),0,OUT));}
    finally{X.set(keepX);MU.set(keepMU);VAR.set(keepVAR);for(let i=0;i<D;i++)ISD[i]=1/Math.sqrt(VAR[i]+1e-4);HA.fill(0);}return r;},
  get log(){return LOG.slice();},
  get perf(){const p=S.perf.slice().sort((a,b)=>a-b);if(!p.length)return null;return {n:p.length,mean:+(p.reduce((a,b)=>a+b,0)/p.length).toFixed(4),p50:+p[p.length>>1].toFixed(4),p95:+p[Math.floor(p.length*0.95)].toFixed(4),p99:+p[Math.floor(p.length*0.99)].toFixed(4),max:+p[p.length-1].toFixed(4)};},
  // ---- proof tools (scripts/mf_proof.py): record the kernel's base pose frames; snapshot the full real state; replay a recorded action
  // through the field under a snapshot (body factors from each recorded frame, everything else from the snapshot, noise advancing from t0)
  record(on){if(on){S.frames=[];return true;}const f=S.frames;S.frames=null;return f;},
  snapshot(){return {X:Array.from(X),MU:Array.from(MU),VAR:Array.from(VAR),Y:Array.from(Y),I:Object.assign({},S.hand||interp()),T:now()};},
  replay(frames,snap,t0){const keepX=X.slice(),keepMU=MU.slice(),keepVAR=VAR.slice(),keepH=h.slice(),keepHS=HS.slice(),keepHN=HN.slice(),keepHand=S.hand;const yS=Float32Array.from(snap.Y),out=[];
    try{for(let i=0;i<D;i++){X[i]=snap.X[i];MU[i]=snap.MU[i];VAR[i]=snap.VAR[i];ISD[i]=1/Math.sqrt(VAR[i]+1e-4);}let T=t0;const cur={},curA={};
      let first=true;const o={};for(const fr of frames){const dt=clamp(fr.dt||0.016,1e-3,0.1);T+=dt;for(let i=0;i<NBODY;i++)X[i]=fr.body[i];noiseAt(T,X,O_N);forward(dt,true,yS,snap.I,true);first=false;
        const base={};TB.forEach((b,i)=>{base[b]=fr.base[i];});modTargets(base,yS,fr.mask,fr.lg,o);const row=[];
        for(const b of TB){const T1=o[b]||base[b]||[0,0,0];let C=cur[b];if(!C)C=cur[b]=[...T1,0,0,0];const r=R0.get(B&&B[b])||[20,0.7],[w,z]=rates(yS,b,r[0],r[1]),K=springK(w,z,dt);
          for(let i=0;i<3;i++){const p=C[i]-T1[i],v=C[i+3];C[i]=p*K[0]+v*K[1]+T1[i];C[i+3]=p*K[2]+v*K[3];row.push(C[i]);}}
        const kt=armTempo(yS);for(const [si,s] of [[0,'L'],[1,'R']]){const A=modArm(fr.arm[si],s,yS,fr.mask);if(!A){row.push(0,0,0,0,0,0);continue;}let C=curA[s];if(!C)C=curA[s]={u:A.u.slice(),f:A.f.slice(),vu:[0,0,0],vf:[0,0,0]};
          const KU=springK(14,0.4,dt*kt),KF=springK(12,0.35,dt*kt);for(const key of ['u','f']){const K=key==='u'?KU:KF,Vv=C['v'+key];for(let i=0;i<3;i++){const p=C[key][i]-A[key][i],v=Vv[i];C[key][i]=p*K[0]+v*K[1]+A[key][i];Vv[i]=p*K[2]+v*K[3];row.push(C[key][i]);}}}
        out.push({row,y:Array.from(yS)});}}
    finally{X.set(keepX);MU.set(keepMU);VAR.set(keepVAR);for(let i=0;i<D;i++)ISD[i]=1/Math.sqrt(VAR[i]+1e-4);h.set(keepH);HS.set(keepHS);HN.set(keepHN);S.hand=keepHand;}
    return out;},
  replayBase(frames){return frames.map(fr=>{const row=[];for(const v of fr.base)row.push(...(v||[0,0,0]));for(const A of fr.arm)row.push(...(A?A.u.concat(A.f):[0,0,0,0,0,0]));return row;});}};
return api;})();
window.__mf=_MF;
