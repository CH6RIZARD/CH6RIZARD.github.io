// ---- WILL (Dec 2 2026). Owner, live: "he's looping, and after repeated attempts at the same thing not working, no frustration? It's not even an
// entity, just a bot right now." The live log showed why: a goal he picks himself (a window's side edge, a ledge over him) that fails is given up
// silently (his kernel counts a miss only when someone else wanted it), and the next choice is the same goal again: 300 edge goals into one wall
// (edgeGoals 164 -> 300, stuck 18, 'walked into a wall'), in/out/in/out of one window within 3 minutes, climbs at a ledge out of reach.
// Here every goal he goes for has a memory (F.E.A.R.'s working memory): what and where (its key), its tries, its failures in a row. A failure
// frustrates him and it shows in his body: the next try harder and faster, then (each display judged, never the same twice) a glare at the
// thing, a foot tapped, a huff, a fist shaken, a stomp, a slump, head in hands, arms crossed and a sulky turn away. He resists 2 to 3 times
// (Agro), then changes strategy for real: the same place another way (once), a different goal, or a rest. The obstacle is remembered for
// minutes; he avoids it, and when he comes back to it he squares up, determined. Success after a struggle shows relief or pride; a goal he got
// is digested (Trico: interest drops after acting on it), so attention moves on. Frustration decays (his calm sets how fast) and colours his
// pace, his mood globals and his personality's drift. Every display asks the global judge (_sv -> __hugoLang.soul) and the goal rings of
// hugo_rt.js (gseq) refuse a 4th identical try or an A-B-A-B alternation; a refused display does not happen, a refused goal is turned from.
const _WK={give:typeof giveUp==='function',beh:typeof behEnd==='function',avoid:typeof avoid!=='undefined',route:typeof routeTo==='function',floors:typeof floors!=='undefined'};   // his kernel's own (absent in the smoke stub)
const _wFid=f=>!f?'-':(f.el&&f.el.dataset&&f.el.dataset.id)||f.id||(f.ground?'ground':f.screen?'screen':'?');
const _wKey=(kind,f,x)=>kind+':'+_wFid(f)+(f&&st.floor&&f===st.floor?'@'+Math.round((+x||0)/180):'');
const _WL={mem:{},fr:0,att:null,log:[],shown:[],q:[],want:null,wantAt:0,pass:null,climb:null,g:null,graceAt:0,refAt:{},gave:null};
// shared affect (WASABI-style): events push pleasure, arousal, dominance (-1..1); they drift back to calm in seconds, mood follows pleasure over
// minutes. In control (dominance > 0) failure reads as annoyed then angry; out of control as sad. soul/90_expressions.js reads the same global.
const _AF=window.__affect=window.__affect||{p:0,a:0,d:0,mood:0,frustration:{}};
const _afPush=(dp,da,dd)=>{_AF.p=Math.max(-1,Math.min(1,_AF.p+dp));_AF.a=Math.max(-1,Math.min(1,_AF.a+da));_AF.d=Math.max(-1,Math.min(1,_AF.d+dd));};
const _wLog=(ev,o)=>{_WL.log.push(Object.assign({at:+t.toFixed(2),ev},o||{}));if(_WL.log.length>240)_WL.log.shift();};
const _wP=()=>window.__personality||{bold:0.5,rest:0.5,play:0.5,social:0.5};
const _wL=()=>{const L=window.__hugoLang;return L&&L.ok?L:null;};
// the no-loop gate (hugo_rt.js makeNoLoop, docs/no_loop_proof.md): every goal is a tuple in his one history; a repeated k-gram, a (goal, target)
// past its hourly cap, or a failed one in the world it failed in (_wSig: the target's id and rect) is refused, by construction
const _wSig=f=>!f?'-':_wFid(f)+':'+Math.round(f.x1/4)+','+Math.round(f.x2/4)+','+Math.round((f.y||0)/4);
// goal 'go#n': n = the misses in a row before this try. A retry with more effort (his resist of 2 to 3) is a goal of its own; the same effort
// at the same place in the same world after a miss is never chosen again (rule C), and the effort level is bounded by his quit (3 to 5)
const _wNL=(key,f,lv)=>({goal:'go#'+(lv|0),target:key,family:'goal',sig:_wSig(f)});
const _wLv=key=>{const m=_WL.mem[key];return m?m.streak|0:0;};
const _wBan=(key,f)=>{const m=_WL.mem[key];if(m&&m.avoidUntil>t)return 'remembered';const L=_wL();if(L&&L.goalVeto&&L.goalVeto(key)===0)return 'loop';
  if(L&&L.nl){const r=L.nl.check(_wNL(key,f,_wLv(key)));if(!r.ok)return r.why==='C'?'remembered':'loop';}return null;};
// ---- the body: a display is a gesture of his kernel's own (the pose table in hugo3d.js), played where he stands; queued until he is on a floor
const _wFree=()=>!!st.floor&&!st.air&&!st.climb&&!st.held&&!st.enter&&!st.dead&&!(window.__passage&&window.__passage.st&&!window.__passage.st.end);
const _wGest=(name,dur,side,amp)=>{if(!_wFree())return false;try{if(st.beh&&_WK.beh)behEnd(false);}catch(e){}st.goal=null;st.route=null;st.mode='idle';st.amt=0;st.idleUntil=t+dur+0.4;
  try{gest={name,t0:t,dur,side:side||st.dir||1,amp:amp||1,f:1};gestAt=t+dur+1;}catch(e){}st.__wGest={name,t0:t,dur};return true;};
const _wSide=a=>a&&Number.isFinite(a.x)?(Math.sign(a.x-st.x)||st.dir||1):(st.dir||1);
const _wLook=(a,dur,up)=>{if(a&&Number.isFinite(a.x))st.glance={x:a.x,y:Number.isFinite(a.y)?a.y-(up?40:0):st.y-120,until:t+dur};};
const _wSq=(amp,dur)=>{st.squash=amp;st.sqAt=t;st.land=dur;};
// a body beat repeated through a display (a squash decays in ~0.3 s: one alone did not read at 150 px): k beats of amp, every per s
const _wBeat=(amp,n,per)=>{for(let i=0;i<n;i++)setTimeout(()=>{if(!st.held&&!st.air)_wSq(amp,per*0.8);},i*per*1000);};
const _wWalkAway=(a,px,spd)=>{const f=st.floor;if(!f||!_WK.route)return;const d=-_wSide(a),x=Math.min(f.x2-30,Math.max(f.x1+30,st.x+d*px));if(Math.abs(x-st.x)<30)return;
  setTimeout(()=>{try{if(!_wFree()||st.goal)return;routeTo(f,x,{auto:1});st.spdK=spd;}catch(e){}},Math.max(0,(st.idleUntil-t)*1000));};
// ---- whole-body displays (12-03, owner: glare, tap and determined "still look like standing idle" at his real 150 px, docs/will_sheet.png).
// A head turn or a squash on a standing pose does not change his outline at that size; these five drive every joint of his own rig (the
// kernel's mix / armMix / lookGoal / eyes, and st.dance so dropOf keeps the longer leg's foot on the floor line: knees bend, feet never slide).
// They play themselves, never through the expression library (90_expressions.js wraps _WD after this file; _WOWN keeps these bodies).
const _ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},_wSeg=(u,a,b)=>_ss((u-a)/(b-a)),_wHump=(u,a,b)=>u<=a||u>=b?0:Math.sin(Math.PI*(u-a)/(b-a));
const _wLerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
let _WB=null;   // the display his body is playing: {n,g,s,t0,dur}
const _wBody=(n,g,s,dur,face)=>{if(face)st.dir=s;if(!_wGest('will',dur,s,1))return false;let go=null;try{go=gest;}catch(e){}_WB={n,g,s,t0:t,dur,go};return true;};
const _wLegs=(w,kL,kR,spread,fL,fR)=>{mix(B.thighL,-kL-(fL||0),0,spread,w);mix(B.shinL,2*kL+0.6*(fL||0),0,0,w);mix(B.thighR,-kR-(fR||0),0,-spread,w);mix(B.shinR,2*kR+0.6*(fR||0),0,0,w);};
const _wEyes=k=>{try{for(const ey of eyes)ey.scale.y=Math.min(ey.scale.y,1-k);}catch(e){}};
// each returns how far he turns to the viewer (0: his 3/4 stance, 1: full front, below 0: toward profile)
const _WPOSE={
  glare:(u,ph,g,s,w)=>{const sq=_wSeg(u,0,0.22),ln=_wSeg(u,0.2,0.85)*g.lean,k=g.crouch*sq+0.06*ln;   // squares up, wide and low, then leans his weight in, slow
    _wLegs(w,k,k+0.05*ln,g.wide*sq,0,0.22*ln);mix(B.chest,0.2*sq+0.4*ln+0.035*Math.sin(ph*2.6),0,0,w);if(B.hips)mix(B.hips,0.08*ln,0,0,w);
    mix(B.head,0.24*sq+0.16*ln,0,0,w);lookGoal=s*0.12;const U=[0.85,-0.5,0.12],F=[0.45,-0.8,0.3];armMix('L',U,F,w*sq);armMix('R',U,F,w*sq);_wEyes(g.squint*w);return -0.2*ln;},
  tap:(u,ph,g,s,w)=>{const on=_wSeg(u,0.1,0.22)*(1-_wSeg(u,0.88,0.98)),p=2*Math.PI*g.rate*ph,tp=Math.pow(Math.max(0,Math.sin(p)),2)*on,bob=Math.pow(Math.max(0,Math.sin(p-1)),2)*on;
    const tapL=g.leg==='L',hs=tapL?1:-1;   // weight on the other hip, the free foot out in front, tapping; the standing knee gives on every beat
    const free=[-0.36-0.4*tp,1.0*tp],stand=[-0.16*bob,0.34*bob];
    mix(B.thighL,tapL?free[0]:stand[0],0,tapL?0.16:0.04,w);mix(B.shinL,tapL?free[1]:stand[1],0,0,w);mix(B.thighR,tapL?stand[0]:free[0],0,tapL?-0.04:-0.16,w);mix(B.shinR,tapL?stand[1]:free[1],0,0,w);
    if(B.hips)mix(B.hips,0,0,-hs*g.hip,w);mix(B.chest,0.1+0.08*bob,0,hs*g.hip,w);mix(B.head,0.14*bob,0,hs*0.2,w);lookGoal=s*0.45;
    const C1=[[0.3,-0.85,0.42],[-0.95,0.12,0.3]],C2=[[0.3,-0.85,0.42],[-0.95,0.2,0.36]],H=[[0.75,-0.6,-0.2],[-0.85,-0.35,0.15]],D=[[0.14,-1,0.08],[0.06,-1,0.18]];
    const A=g.arms==='cross'?[C1,C2]:g.arms==='hips'?[H,H]:(tapL?[D,H]:[H,D]);armMix('L',A[0][0],A[0][1],w);armMix('R',A[1][0],A[1][1],w);_wEyes(0.25*w);return g.face;},
  huff:(u,ph,g,s,w)=>{const i=_wSeg(u,0,0.32),d=_wSeg(u,0.36,0.5);   // a big breath in (up, chest out, arms lift), then it all drops out of him, and he looks away
    const k=0.24*d*g.slump;_wLegs(w,k*(1-i*0.3),k,0.08,0,0);mix(B.chest,-0.24*i+0.62*d*g.slump,0,0,w);mix(B.head,-0.3*i+0.72*d*g.slump,0,0,w);
    const U=_wLerp([0.5,-0.5,0.12],[0.12,-0.85,0.5],d),F=_wLerp([0.42,-0.45,0.2],[0.04,-0.92,0.4],d);armMix('L',U,F,w*i);armMix('R',U,F,w*i);lookGoal=-s*0.6*d;_wEyes(0.35*d*w);return 0.45;},
  shake:(u,ph,g,s,w)=>{const on=_wSeg(u,0.08,0.2)*(1-_wSeg(u,0.68,0.92)),sh=Math.sin(2*Math.PI*g.rate*ph)*on*g.amp;   // "no": head and shoulders swing side to side, hands flung out low
    _wLegs(w,0.12,0.12,0.12,0,0);mix(B.chest,0.14,0.3*sh,0,w);mix(B.head,0.14,0,0,w);lookGoal=sh;const U=[0.58,-0.7,0.24],F=[0.78,-0.22,0.36];armMix('L',U,F,w*g.fling);armMix('R',U,F,w*g.fling);_wEyes(0.4*w);return 0.5;},
  determined:(u,ph,g,s,w)=>{const a=_wSeg(u,0,0.24),pump=_wSeg(u,0.3,0.4),nod=_wHump(u,0.48,0.72)*g.nod,ri=_wSeg(u,0.8,1);   // sets low, fists up, pumps them down to his hips, chest up, a hard nod
    const k=g.crouch*a*(1-0.45*ri);_wLegs(w,k,k,0.16*a,0,0.18*a);mix(B.chest,0.3*a*(1-pump)-0.12*pump,0,0,w);mix(B.head,0.14*a-0.14*pump+0.6*nod,0,0,w);lookGoal=s*0.25;
    const U=_wLerp([0.35,-0.22,0.8],[0.32,-0.78,-0.48],pump),F=_wLerp([0.1,0.85,0.45],[0.1,-0.05,0.95],pump);armMix('L',U,F,w*a);armMix('R',U,F,w*a);_wEyes(0.3*w);return 0.15;}};
const _wbCut=(X,by)=>{_wLog('cut',{name:X.n,u:+((t-X.t0)/X.dur).toFixed(2),by});_WB=null;};   // something else took his body (the hand, the bird, a fall): it ends there
const _wbApply=()=>{const X=_WB,u=(t-X.t0)/X.dur;if(u>=1){_WB=null;return;}if(gest!==X.go){if(!gest||!X.go||gest.rel||/^(throw|lift|feed|dead|breathe)$/.test(gest.name))return _wbCut(X,gest?gest.name:'none');try{if(st.beh&&_WK.beh)behEnd(false);}catch(e){}gest=X.go;st.goal=null;st.route=null;}   // a fidget or a behaviour's gesture rolled in: the display keeps his body (the bird, a daze, a fall still take it)
  const w=_ss(u/0.14)*_ss((1-u)/0.14),fc=_WPOSE[X.n](u,t-X.t0,X.g,X.s,w)||0,sg=Math.sign(st.dir||1);st.dance={air:0,shift:0,yaw:sg*(1.1208*(1-fc*w)-0.7)};};
if(typeof gesture==='function'){const _wK0=gesture;gesture=function(dt,sitting,still){_wK0.apply(this,arguments);try{if(_WB){if(still&&!sitting&&!st.held&&!st.air)_wbApply();else _wbCut(_WB,st.held?'held':st.air?'air':sitting?'sit':'moved:'+st.mode);}}catch(e){_WB=null;}};}
const _wToward=(a,px)=>{const f=st.floor;if(!f||!_WK.route)return;setTimeout(()=>{try{if(!_wFree()||st.goal)return;if(a&&a.f&&a.f!==f&&Number.isFinite(a.x)){routeTo(a.f,a.x,{auto:1});return;}   // back on his way to it
  const x=Math.min(f.x2-30,Math.max(f.x1+30,st.x+_wSide(a)*px));if(Math.abs(x-st.x)>20)routeTo(f,x,{auto:1});}catch(e){}},Math.max(0,(st.idleUntil-t-0.3)*1000));};
const _WD={   // name: [judge spec, how it plays]
  glare:[{dur:[1.5,2.5],crouch:[0.24,0.34],wide:[0.14,0.26],lean:[0.7,1.0],squint:[0.25,0.5],sq:[0.07,0.13]},(g,a)=>{const s=_wSide(a);if(!_wBody('glare',g,s,g.dur,1))return false;_wSq(g.sq,0.3);_wLook(a,g.dur);return true;}],
  tap:[{dur:[1.6,2.8],rate:[2.0,2.8],leg:['L','R'],arms:['cross','hip','hips'],face:[-0.2,0.05],hip:[0.2,0.32],bob:[0.06,0.1]},(g,a)=>{if(!_wBody('tap',g,_wSide(a),g.dur,1))return false;const per=1/g.rate;setTimeout(()=>_wBeat(g.bob,Math.max(2,Math.floor(g.dur*0.75/per)),per),g.dur*150+per*400);return true;}],
  huff:[{dur:[1.2,2.0],amp:[0.25,0.4],slump:[0.8,1.0]},(g,a)=>{const s=_wSide(a);if(!_wBody('huff',g,s,g.dur,1))return false;_wSq(-g.amp,g.dur*0.3);setTimeout(()=>_wSq(g.amp*0.7,0.4),g.dur*430);return true;}],
  shake:[{dur:[1.2,2.0],rate:[1.8,2.5],amp:[0.6,0.9],fling:[0.6,1.0]},(g,a)=>_wBody('shake',g,_wSide(a),g.dur,1)],
  rub:[{dur:[1.2,2.4],amp:[1.5,2.0]},(g,a)=>_wGest('rub',g.dur,_wSide(a),g.amp)],
  fist:[{dur:[0.8,1.5],amp:[1.6,2.0],sq:[0.14,0.24]},(g,a)=>{st.dir=_wSide(a);_wLook(a,g.dur,1);_wBeat(g.sq,3,0.4);return _wGest('mad',g.dur,_wSide(a),g.amp);}],
  stomp:[{dur:[1.0,2.4],amp:[0.9,1.5]},(g,a)=>{_wLook(a,g.dur*0.6);return _wGest('stomp',g.dur,_wSide(a),g.amp);}],
  mad:[{dur:[1.8,3.4],amp:[0.9,1.4]},(g,a)=>{st.dir=_wSide(a);return _wGest('mad',g.dur,_wSide(a),g.amp);}],
  slump:[{dur:[1.6,3.4],amp:[0.14,0.3]},(g,a)=>{_wSq(g.amp,g.dur);return _wGest('breathe',g.dur,_wSide(a),0.7);}],
  cover:[{dur:[1.2,2.6],amp:[0.8,1.2]},(g,a)=>_wGest('cover',g.dur,_wSide(a),g.amp)],
  sulk:[{dur:[1.4,3.0],away:[80,220],spd:[0.55,0.8]},(g,a)=>{const s=-_wSide(a);st.dir=s;const ok=_wGest('cross',g.dur,s,1);if(ok)_wWalkAway(a,g.away,g.spd);return ok;}],
  think:[{dur:[0.9,2.2],amp:[0.8,1.2]},(g,a)=>{_wLook(a,g.dur*0.5,1);return _wGest('chin',g.dur,_wSide(a),g.amp);}],
  determined:[{dur:[1.4,2.2],crouch:[0.34,0.46],nod:[0.8,1.1],sq:[0.12,0.2],spd:[1.15,1.4],step:[40,90]},(g,a)=>{const s=_wSide(a);if(!_wBody('determined',g,s,g.dur,1))return false;setTimeout(()=>_wSq(g.sq,0.3),g.dur*350);window.__pMod&&window.__pMod('will_det','speed',g.spd,15);_wToward(a,g.step);return true;}],
  relief:[{dur:[1.2,2.6],amp:[0.1,0.22]},(g,a)=>{_wSq(g.amp,g.dur);return _wGest(Math.random()<0.5?'breathe':'stretch',g.dur,_wSide(a),0.9);}],
  pride:[{dur:[1.0,2.2],amp:[1.1,1.4],bounce:[0.08,0.16]},(g,a)=>{_wSq(-g.bounce,0.3);setTimeout(()=>_wSq(g.bounce*0.7,0.35),300);st.glance={x:st.x+(st.dir||1)*40,y:st.y+140,until:t+g.dur*0.6};return _wGest(Math.random()<0.6?'hips':'dust',g.dur,st.dir||1,g.amp);}]};
const _WOWN={};for(const n of Object.keys(_WPOSE))_WOWN[n]=_WD[n][1];   // these play their own body (see above)
const _wTrait={glare:'social',tap:'play',huff:'play',shake:'play',fist:'bold',stomp:'bold',mad:'bold',slump:'rest',cover:'rest',sulk:'rest',rub:'rest'};
// one display from a pool: personality-weighted, never one of his last 3, and the judge's yes (its own ring of 32 keeps the parameters apart)
const _wShow=(pool,a,why)=>{const P=_wP(),last=_WL.shown.slice(-3).map(s=>s.name),c=pool.filter(n=>!last.includes(n)).map(n=>({n,w:(0.4+(P[_wTrait[n]]??0.5))*(0.6+0.8*Math.random())})).sort((x,y)=>y.w-x.w);
  for(const {n} of c){const g=_sv('will_'+n,_WD[n][0]);if(!g)continue;const job={n,g,a,why,until:t+6};_WL.q.push(job);return n;}
  _wLog('refused',{pool:pool.join(','),why});return null;};
setInterval(()=>{if(!_WL.q.length)return;_WL.q=_WL.q.filter(j=>j.until>t);const j=_WL.q[0];if(!j||!_wFree()||t<(st.__wGest?st.__wGest.t0+st.__wGest.dur:0))return;
  try{const H=window.__bodyDisplay;if((typeof H==='function'&&H(j.n,j.g,j.a))||(_WOWN[j.n]||_WD[j.n][1])(j.g,j.a)){_WL.q.shift();_WL.shown.push({at:+t.toFixed(2),name:j.n,why:j.why,key:j.a&&j.a.key});if(_WL.shown.length>60)_WL.shown.shift();_wLog('show',{name:j.n,why:j.why,key:j.a&&j.a.key});}}catch(e){_WL.q.shift();}},150);
// ---- attempts and outcomes
const _wOpen=(key,kind,f,x,y,by)=>{if(_WL.att&&_WL.att.key===key)return _WL.att;_wClose(null,'switched');
  const m=_WL.mem[key]||(_WL.mem[key]={key,kind,by:{},tries:0,fails:0,streak:0,wins:0,last:-1e9,avoidUntil:0,digestUntil:0,det:false,routed:0,f,x,y});
  m.tries++;m.last=t;if(by)m.by[by]=(m.by[by]||0)+1;m.f=f||m.f;m.x=Number.isFinite(x)?x:m.x;m.y=Number.isFinite(y)?y:m.y;const L=_wL();if(L&&L.goal)L.goal(key,'try');
  if(L&&L.nl){try{const c=_wNL(key,m.f,m.streak);if(L.nl.check(c).ok)L.nl.commit(c);}catch(e){}}
  const a=_WL.att={key,kind,by,t0:t,f,x,y,m,lv:m.streak|0};_wLog('try',{key,by,streak:m.streak});
  if(m.streak>0){const MF=window.__mf,sk=1+0.18*m.streak+0.25*_WL.fr,ak=1+0.12*m.streak;st.spdK=Math.max(st.spdK||1,Math.min(1.8,MF?MF.modulate('will.retry.tempo',sk,{kind:'tempo',lo:1,hi:1.8}):sk));window.__pMod&&window.__pMod('will_retry','amp',MF?MF.modulate('will.retry.amp',ak,{kind:'amp',lo:1,hi:1.6}):ak,12);}   // harder, faster
  if(m.fails>0&&m.avoidUntil>0&&t>=m.avoidUntil&&!m.det){m.det=true;_wShow(['determined'],a,'back at it');}
  return a;};
const _wClose=(ok,why)=>{const a=_WL.att;if(!a)return;_WL.att=null;if(ok===true)_wWin(a);else if(ok===false)_wFail(a,why);else _wLog('dropped',{key:a.key,why});};
const _wFail=(a,why)=>{const m=a.m,P=_wP(),L=_wL();if(L&&L.goal)L.goal(a.key,'fail');if(L&&L.nl)try{L.nl.outcome(false,_wSig(a.sigF||a.f||m.f),_wNL(a.key,a.sigF||a.f||m.f,a.lv));}catch(e){}m.fails++;m.streak++;
  _WL.fr=Math.min(1,_WL.fr+(0.14+0.09*m.streak)*(0.7+0.6*(1-P.rest)));_nrgHit();_wLog('fail',{key:a.key,why,streak:m.streak,fr:+_WL.fr.toFixed(2)});
  const fell=/fell|climb/.test(why||'');
  if(a.prog)m.prog=(m.prog||0)+1;const quit=3+(m.wins>0?1:0)+(a.prog?1:0),ctl=m.streak<quit&&P.bold>0.35;_afPush(-0.25,0.3,ctl?0.15:-0.3);_AF.frustration[a.key]=+Math.min(1,m.streak/quit).toFixed(2);   // a goal that paid off before earns a try more
  if(m.streak>=quit||(m.streak>=2&&(_WL.fr>0.82||(_WL.fr>0.6&&Math.random()<0.15*_WL.fr)))){_wShow(_AF.d>0?['mad','stomp','fist','sulk']:['slump','cover','sulk'],a,'gave up: '+why);_wGiveUp(a,why);}   // distress adds chance
  else if(m.streak===2||_WL.fr>0.45)_wShow(fell?['rub','fist','stomp','tap','glare','huff']:['fist','stomp','tap','glare','huff','shake'],a,why);
  else _wShow(fell?['rub','glare','huff']:['glare','huff'],a,why);};   // the first miss: a short look at the obstacle, then on
const _wWin=a=>{const m=a.m,L=_wL();if(L&&L.nl)try{L.nl.outcome(true,_wSig(a.sigF||a.f||m.f),_wNL(a.key,a.sigF||a.f||m.f,a.lv));}catch(e){}_afPush(m.streak?0.45:0.15,m.streak?0.2:0,0.25);delete _AF.frustration[a.key];if(L&&L.goal)L.goal(a.key,'ok');m.wins++;m.digestUntil=t+40+40*Math.random();   // got it: interest digested, attention moves on
  _WL.q=_WL.q.filter(j=>!(j.a&&j.a.key===a.key));   // got it: a frustration still waiting for his body is over
  const struggled=m.streak>0||m.det;_wLog('win',{key:a.key,after:m.streak,det:m.det});
  if(struggled){const P=_wP(),proud=m.det||m.streak>=2?0.5+0.5*P.bold:0.3*P.bold;_wShow(Math.random()<proud?['pride']:['relief'],a,'got it after '+m.fails+' misses');
    _WL.fr=Math.max(0,_WL.fr-0.35);_wDrift({bold:0.03,play:0.01});}
  m.streak=0;m.det=false;if(_WL.want&&_WL.want.key===a.key)_WL.want=null;};
// strategy: the same place another way (once, a bold one), else a different goal, or a rest when he is spent; the obstacle is remembered
const _wGiveUp=(a,why)=>{const m=a.m,P=_wP();_afPush(-0.1,-0.2,-0.25);_AF.frustration[a.key]=0.3;m.avoidUntil=t+(80+160*Math.random())*(1.25-0.5*P.bold);m.streak=0;m.det=false;_WL.fr*=0.85;_wDrift({bold:-0.02*(0.5+_WL.fr),rest:0.01});
  try{if(_WK.avoid&&a.f&&a.f!==st.floor)avoid.set(a.f,m.avoidUntil);}catch(e){}
  const spent=(typeof _nrg==='number'?_nrg:0.6)<0.35||(_WL.fr>0.7&&P.rest>0.55);let how='other goal';
  if(spent){how='rest';window.__restUntil=Date.now()+(15000+30000*Math.random());}
  else if(!m.routed&&P.bold>0.45&&a.f&&a.f!==st.floor&&_WK.route){how='another way';m.routed=1;_wShow(['think'],a,'another way');
    const f=a.f,x=Math.min(f.x2-30,Math.max(f.x1+30,(a.x||st.x)+(Math.random()<0.5?-1:1)*(140+160*Math.random())));
    setTimeout(()=>{try{if(_wFree()&&!st.goal){_WL.alt={f,until:t+20};routeTo(f,x,{auto:1});}}catch(e){}},2500+Math.random()*1500);}
  if(_WL.want&&_WL.want.key===a.key){_WL.want.back=m.avoidUntil;_WL.want.give=(_WL.want.give||0)+1;if(how!=='another way'&&P.bold<0.35)_WL.want=null;}   // a timid one lets it go for good
  _wLog('strategy',{key:a.key,how,until:+m.avoidUntil.toFixed(1),why});};
const _wDrift=d=>{try{for(const k in d)if(k in _pT)_pT[k]=Math.max(0,Math.min(1,_pT[k]+d[k]));}catch(e){}};
const _nrgHit=()=>{try{_nrg=Math.max(0,_nrg-0.03);}catch(e){}};
// a goal he turned to that is remembered or looping: he does not walk it again; a look at it, a turn, and something else
const _wRefuse=(key,a,why)=>{_wLog('refuse',{key,why});if(t-(_WL.refAt[key]||-1e9)>20){_WL.refAt[key]=t;_wShow(why==='loop'?['shake','think','huff']:['glare','huff','shake','sulk'],Object.assign({key},a),'not again: '+why);}};
// the kernel's own give-up (stuck 8 s, too high, no way past, walked into a wall, never got there): a failure of the goal under way
if(_WK.give){const _g0=giveUp;giveUp=function(why){const g=st.goal;let r;try{r=_g0.apply(this,arguments);}finally{try{_WL.gave={why:String(why||''),t};if(g&&!g.rel){const alt=!!(_WL.alt&&_WL.alt.f===g.f&&t<_WL.alt.until),k0=_wKey('at',g.f,g.x)+(alt?'~alt':'');if(alt)_WL.alt=null;   // the other way, lost between two looks, is still the other way
    if(!_WL.att&&g.f&&_wBan(k0,g.f)){try{if(_WK.avoid&&g.f!==st.floor)avoid.set(g.f,t+60+60*Math.random());}catch(e){}_wRefuse(k0,{f:g.f,x:g.x,y:g.f.y},'loop');}   // a goal set and lost between two looks: refused next time, never counted as one more try at it
    else{const tg=_WL.att||_wOpen(k0,'goal',g.f,g.x,g.f&&g.f.y,st.beh&&st.beh.id);_WL.att=tg;_wClose(false,String(why||'gave up'));}}}catch(e){}}return r;};}
// goals and climbs seen as they happen
setInterval(()=>{
  if(st.held||st.dead)return;const Pst=window.__passage&&window.__passage.state?window.__passage.state():null;
  if(_WL.pass){if(!Pst||Pst.end||Pst.phase==='wedged'){const ok=!!Pst&&Pst.end==='done';_wClose(ok?true:(Pst?false:null),Pst&&Pst.phase==='wedged'?'wedged at the edge':'the passage went wrong');_WL.pass=null;}return;}
  if(_WL.climb&&st.climb)_WL.climb.min=Math.min(_WL.climb.min,st.y);
  if(st.climb&&!_WL.climb){_WL.climb={y:st.y,min:st.y,f:st.climb.f};if(!_WL.att&&st.bornOnce!==false&&_wFid(st.climb.f)!=='?'&&!st.enter){const f=st.climb.f;_wOpen(_wKey('at',f,st.x),'climb',f,st.x,f&&f.y,st.beh&&st.beh.id);}}
  if(!st.climb&&_WL.climb){const c=_WL.climb;if(st.air||st.y>c.y+20){const a=_WL.att;if(a){const m=a.m;a.prog=m.bestY!=null&&c.min<m.bestY-15;m.bestY=Math.min(m.bestY??1e9,c.min);_wClose(false,'fell off the climb');}}else if(st.y<c.y-20&&_WL.att&&_WL.att.kind==='climb')_wClose(true);_WL.climb=null;}
  const g=st.goal&&!st.goal.rel?st.goal:null;
  if(g&&g!==_WL.g){_WL.g=g;const R=st.route&&st.route.length?st.route[st.route.length-1]:null,f=(R&&R.f)||g.f,x=R?R.x:g.x;if(!f)return;let key=_wKey('at',f,x);if(_WL.alt&&_WL.alt.f===f&&t<_WL.alt.until){key+='~alt';_WL.alt=null;}   // the other way to the same place is a strategy of its own
    if(!_WL.att||_WL.att.key!==key){const ban=_wBan(key,f);if(ban){st.goal=null;st.route=null;try{if(st.beh)st.beh.failed=1;}catch(e){}_wRefuse(key,{f,x,y:f.y},ban);_WL.g=null;return;}
      _wOpen(key,'goal',f,x,f.y,st.beh&&st.beh.id);}
    _WL.graceAt=0;return;}
  if(!g&&_WL.att&&_WL.att.kind!=='climb'&&!st.climb&&!(st.route&&st.route.length)){const a=_WL.att;_WL.g=null;
    if(Math.abs(st.x-a.x)<45&&Math.abs(st.y-a.y)<25&&!st.air)_wClose(true);
    else{if(!_WL.graceAt)_WL.graceAt=t;else if(t-_WL.graceAt>1.5){_WL.graceAt=0;_wClose(null,'let go');}}}
},100);
// break-ins and break-outs (passages.js): the window's edge and the way through are a goal too; in/out/in/out of one window is a loop
setInterval(()=>{const P=window.__passage;if(!P||!P.begin||P.begin.__will)return;const b0=P.begin;
  P.begin=function(c){const key='pass:'+(c&&c.h)+':'+(c&&c.kind),pf=c?{id:'pass',x1:+c.e||0,x2:+c.e||0,y:+c.fy||0}:null,ban=_wBan(key,pf);if(ban){_wRefuse(key,{x:c&&c.e,y:c&&c.fy},ban);return null;}
    const r=b0.apply(this,arguments);if(r){const pa=_wOpen(key,'passage',null,c.e,c.fy,'passage:'+r.cand);if(pa)pa.sigF=pf;_WL.pass={key};}return r;};P.begin.__will=1;},500);
// frustration: decays (his calm sets how fast), shows in his pace and posture, and goes out as a mood
setInterval(()=>{const ke=Math.exp(-0.5/5),km=Math.exp(-0.5/180);_AF.p*=ke;_AF.a*=ke;_AF.d*=ke;_AF.mood=_AF.mood*km+(1-km)*(_AF.p-0.6*_WL.fr);for(const k in _AF.frustration){_AF.frustration[k]*=Math.exp(-0.5/120);if(_AF.frustration[k]<0.02)delete _AF.frustration[k];}
  const P=_wP(),tau=140-90*(P.rest??0.5);_WL.fr*=Math.exp(-0.5/tau);if(_WL.fr<0.01)_WL.fr=0;const f=_WL.fr;window.__frustration=f;
  if(f>0.02&&window.__pMod){window.__pMod('will_fr','speed',1+0.35*f,1);window.__pMod('will_fr','amp',1+0.25*f,1);window.__pMod('will_fr','before',Math.max(0.4,1-0.6*f),1);}},500);
// a want: a goal he holds on to and pursues himself when free (a comeback to an obstacle he left, or one given by a test); held while it lasts (no flip-flop)
const _wWantGo=()=>{const w=_WL.want;if(!w||!_WK.route||t<_WL.wantAt)return;if(!_wFree()||st.goal||(st.route&&st.route.length)||t<st.idleUntil||_WL.q.length||(st.beh&&st.beh.kind))return;
  const f=_WK.floors?floors.find(q=>_wFid(q)===w.id):null;if(!f){_WL.want=null;return;}const x=Number.isFinite(w.x)?w.x:(f.x1+f.x2)/2,key=_wKey('at',f,x);w.key=key;
  if(_wBan(key,f)){_WL.wantAt=t+3;return;}_WL.wantAt=t+1.5+2.5*Math.random()*(1.2-_wP().bold);try{if(st.beh&&_WK.beh)behEnd(false);routeTo(f,x,{auto:1});}catch(e){}};
setInterval(_wWantGo,500);
// comebacks: a remembered obstacle whose time is up, for a bold one, becomes a want again (he comes back, determined)
setInterval(()=>{if(_WL.want)return;const P=_wP();for(const k in _WL.mem){const m=_WL.mem[k];if(m.fails>0&&m.avoidUntil>0&&t>m.avoidUntil&&t<m.avoidUntil+30&&!m.came&&m.f&&_wFid(m.f)!=='-'&&k.startsWith('at:')){m.came=1;if(Math.random()<0.25+0.6*P.bold){_WL.want={id:_wFid(m.f),x:m.x,key:k,from:'comeback'};_wLog('comeback',{key:k});}break;}}},2000);
// a display played at once with the middle of its ranges, beside him at side s (scripts/will_sheet.py: every display at his real size, headless)
const _wDemo=(n,s)=>{const D=_WD[n];if(!D)return false;const g={};for(const k in D[0]){const r=D[0][k];g[k]=typeof r[0]==='number'?(r[0]+r[1])/2:r[(Math.random()*r.length)|0];}return (_WOWN[n]||D[1])(g,{x:st.x+(s||1)*220,y:st.y-60,key:'demo'});};
window.__will={demo:_wDemo,names:Object.keys(_WD),get frustration(){return _WL.fr},get attempt(){const a=_WL.att;return a&&{key:a.key,kind:a.kind,by:a.by,streak:a.m.streak}},mem:_WL.mem,log:_WL.log,shown:_WL.shown,get wanting(){return _WL.want},   // want(id, x) below asks for one (a getter of the same name was hidden by it)
  want:(id,x)=>{_WL.want=id?{id,x,from:'asked'}:null;_WL.wantAt=0;return true;},
  factor:id=>{let k=1;for(const key in _WL.mem){const m=_WL.mem[key];if(!m.by[id])continue;const sh=m.by[id]/Math.max(1,m.tries);if(m.avoidUntil>t)k*=1-0.85*sh;else if(m.digestUntil>t)k*=1-0.5*sh;}
    if(_WL.fr>0.5&&/^(climb_up|test_ledge|edge_)/.test(id))k*=1-0.5*(_WL.fr-0.5);return Math.max(0.05,k);},
  note:(key,ok,why,o)=>{o=o||{};_wOpen(key,o.kind||'goal',o.f||null,o.x,o.y,o.by||null);_wClose(ok,why||'test');return _WL.mem[key];},
  // a jump that went wrong (06_jump.js): misjudged, or he came down somewhere else. Its own memory per target (never the goal under way),
  // frustration and a display; landing it after misses there: relief or pride
  jumpMiss:o=>{o=o||{};const key='jump:'+(o.fid||'-'),P=_wP(),m=_WL.mem[key]||(_WL.mem[key]={key,kind:'jump',by:{},tries:0,fails:0,streak:0,wins:0,last:-1e9,avoidUntil:0,digestUntil:0,det:false,routed:1,f:o.f||null,x:o.x,y:o.y});
    m.tries++;m.fails++;m.streak++;m.last=t;_WL.fr=Math.min(1,_WL.fr+(0.08+0.06*m.streak)*(0.7+0.6*(1-P.rest)));_nrgHit();_afPush(-0.2,0.25,m.streak<3&&P.bold>0.35?0.1:-0.2);
    _AF.frustration[key]=+Math.min(1,m.streak/3).toFixed(2);_wLog('jump miss',{key,why:o.why,streak:m.streak,fr:+_WL.fr.toFixed(2)});
    _wShow(m.streak>=2?['rub','stomp','glare','huff','fist']:['rub','glare','huff'],{key,f:o.f,x:o.x,y:o.y},'misjudged jump: '+(o.why||''));return m;},
  jumpOk:o=>{const key='jump:'+(o&&o.fid||'-'),m=_WL.mem[key];if(!m||!m.streak)return null;m.tries++;m.wins++;const s=m.streak;m.streak=0;_afPush(0.3,0.15,0.2);delete _AF.frustration[key];
    _wLog('jump win',{key,after:s});_wShow(s>=2&&_wP().bold>0.5?['pride']:['relief'],{key,x:o.x,y:o.y},'landed it after '+s+' misses');return m;},
  stats:()=>({fr:+_WL.fr.toFixed(3),keys:Object.keys(_WL.mem).length,shown:_WL.shown.length,distinct:new Set(_WL.shown.map(s=>s.name)).size,q:_WL.q.length})};
