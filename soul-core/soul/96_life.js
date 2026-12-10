// ---- LIFETIME MEMORY (Dec 3 2026), docs/lifetime_memory.md. Owner: "long term persistent memory that only persists in the agent
// lifetime". His real memories go into window.__life (native/memory: the sealed, chained vault, key born with him; on the device its
// secure zone) and come back after a restart, so he is the same Hugo with the same past; die() destroys the key and all of it.
// Reads the other soul files' own state (one scope) and never changes how they work; it only puts back what they had learned:
//  - personality and its drift (40: _pSeed, _pMean, _pT): the same temperament after a restart, drifted where life drifted it
//  - favourite window (70: _favId, _dwell): home is still home
//  - surface familiarity (60: _surfaceMemory) and favourite spots (50: _habitMap)
//  - obstacle memory and landing confidence (85: __will.mem, goals 'at:' and jumps 'jump:'): a ledge that beat him is still remembered,
//    its avoid time counted in real time across the restart
//  - rest spots (80: window.__rest; 89 if present: _RF.spots): where he rests, as episodes; his favourite one becomes a want after a
//    restart when he grows tired (he goes back to his spot)
//  - episodes: falls, landings, climbs, wins, failures, the owner picking him up, rests, with place, outcome and his feeling then
//  - owner patterns: counts only (mode x hour, grabs x hour), never content
//  - sleep: when he really sleeps the vault consolidates (replays the day's strongest episodes, folds them into habits, forgets the
//    faint); the replayed ones become window.__lifeDream (what he dreams of)
// Out: window.__lifeMem {restored, favRest, dream, log}.
(()=>{const LF=window.__life;if(!LF||LF.dead||typeof LF.sem!=='function'||typeof LF.count!=='function')return;   // no vault bridge (gate/dry runs: 04's stub): off
try{
const LM=window.__lifeMem={restored:{},favRest:null,dream:null,log:[],sleepAt:0};
const _lmLog=(ev,o)=>{LM.log.push(Object.assign({t:+t.toFixed(1),ev},o||{}));if(LM.log.length>80)LM.log.shift();};
const _lmFid=f=>(f&&f.el&&f.el.dataset&&f.el.dataset.id)||(f&&f.ground?'ground':(f&&f.id)||'-');
const _lmEmo=()=>{const A=window.__affect||{};return [+A.p||0,+A.a||0,+A.d||0].map(v=>Math.max(-1,Math.min(1,v)));};
const _lmHere=()=>st.floor?_lmFid(st.floor):null;
const _lmFloors=()=>{try{if(typeof floors!=='undefined'&&floors.length)return floors;}catch(e){}const v=_view();return v?(v.ledges||[]).map(l=>({x1:l.x,x2:l.x+l.w,y:l.y,id:l.id})):[];};
const _lmFix=[];   // restored obstacles whose surface was not in his world yet: tied to it when it appears
const _lmSaved={};const _lmSet=(k,v)=>{const s=JSON.stringify(v);if(_lmSaved[k]===s)return;_lmSaved[k]=s;LF.put(k,v);};
const gapS=(()=>{const a=LF.get('alive_at');return a?Math.max(0,Date.now()/1000-a):0;})();   // how long he was away (the restart gap)

// ---- restore (once, now: the other files have set up their state above)
try{const P=LF.get('personality');if(P&&typeof _pT!=='undefined'&&P.seed&&P.seed.length===5){_pSeed.set(P.seed.map(v=>v>>>0));Object.assign(_pMean,P.mean||{});_pT=Object.assign({},_pT,P.T||{});LM.restored.personality=1;}}catch(e){}
try{const F=LF.get('fav_win');if(F&&F.id&&typeof _favId!=='undefined'&&!_favId){_favId=String(F.id);for(const k in (F.dwell||{}))_dwell[k]=Math.max(_dwell[k]||0,Math.min(3600,+F.dwell[k]||0));LM.restored.favWin=_favId;}}catch(e){}
try{const S=LF.get('surfaces');if(S&&typeof _surfaceMemory!=='undefined'){for(const [k,v] of S)_surfaceMemory.set(k,Math.max(_surfaceMemory.get(k)||0,Math.min(20,+v||0)));LM.restored.surfaces=S.length;}}catch(e){}
try{const H=LF.get('habits');if(H&&typeof _habitMap!=='undefined'){for(const [k,v] of H)if(!_habitMap.has(k))_habitMap.set(k,{t:+v.t||0,mood:+v.mood||0,n:+v.n||0});LM.restored.habits=H.length;}}catch(e){}
try{const W=LF.get('will_mem'),WL=window.__will;if(W&&WL&&WL.mem){let n=0;const FS=_lmFloors();for(const q of W){if(!q||!q.key||WL.mem[q.key])continue;
    const f=q.fid?FS.find(x=>_lmFid(x)===q.fid)||null:null;
    WL.mem[q.key]={key:q.key,kind:q.kind||'goal',by:q.by||{},tries:q.tries|0,fails:q.fails|0,streak:q.streak|0,wins:q.wins|0,last:-1e9,
      avoidUntil:q.avoidIn>gapS?t+q.avoidIn-gapS:0,digestUntil:q.digestIn>gapS?t+q.digestIn-gapS:0,det:false,routed:q.routed|0,f,x:q.x,y:q.y,came:1};n++;
    if(!f&&q.fid)_lmFix.push({m:WL.mem[q.key],fid:q.fid});}
  LM.restored.will=n;}}catch(e){}
try{const R=LF.get('rest_spots');if(R&&typeof _RF!=='undefined'&&_RF.spots){for(const k in R)_RF.spots[k]=Math.max(_RF.spots[k]||0,+R[k]||0);LM.restored.restSpots=Object.keys(R).length;}}catch(e){}
// his favourite rest spot: the rest place he went back to most, from his semantic memory (habits folded in his sleeps) and this life's episodes
const _lmFavRest=()=>{const sem=LF.sem('rest@'),FS=_lmFloors();let best=null;
  for(const k in sem){const s=sem[k],place=k.slice(5),i=place.lastIndexOf('@x');if(i<0)continue;const fid=place.slice(0,i),x=+place.slice(i+2)*40;
    const f=FS.find(q=>_lmFid(q)===fid);if(!f||x<f.x1||x>f.x2)continue;const sc=s.n+2*(s.out||0)/Math.max(1,s.n);if(s.n>=3&&(!best||sc>best.sc))best={fid,x,n:s.n,sc,place};}
  return best;};
LM.favRest=_lmFavRest();LM.restored.restHabits=Object.keys(LF.sem('rest@')).length;
_lmLog('restored',{what:Object.keys(LM.restored).join(','),gapS:Math.round(gapS)});

// ---- episodes: falls, landings, climbs (50: _eventLog), the owner's hand (__grabN), rests (80: __rest), wins and failures (85)
let _lmEvN=0,_lmGrab=window.__grabN|0,_lmRest=null,_lmWill={};
setInterval(()=>{try{
  if(typeof _eventLog!=='undefined'){const L=_eventLog;if(_lmEvN>L.length)_lmEvN=0;for(;_lmEvN<L.length;_lmEvN++){const q=L[_lmEvN];if(!q||!/^(fall|land|climb|home)$/.test(q.tag))continue;
    LF.put({kind:q.tag,place:_lmHere()||undefined,outcome:q.tag==='fall'?-0.4:q.tag==='climb'?0.3:0.1,emo:_lmEmo()});}if(L.length>=30)_lmEvN=L.length;}
  const g=window.__grabN|0;if(g>_lmGrab){LF.put({kind:'grabbed',place:_lmHere()||undefined,outcome:(window.__affect&&+window.__affect.p)||0,emo:_lmEmo()});LF.count('owner:grab:h'+new Date().getHours(),g-_lmGrab);}_lmGrab=g;
  const R=window.__rest||{},on=!!R.on&&R.phase!=='wake';
  if(on&&!_lmRest&&st.floor){const fid=_lmHere(),xb=Math.round(st.x/40);_lmRest={fid,xb,at:t};LF.put({kind:'rest',place:fid+'@x'+xb,outcome:0.5,emo:_lmEmo(),val:{y:Math.round(st.y)}});}
  if(!on&&_lmRest)_lmRest=null;
  const WL=window.__will;if(WL&&WL.mem)for(const k in WL.mem){const m=WL.mem[k],p=_lmWill[k]||{fails:m.fails,wins:m.wins};
    if(m.fails>p.fails)LF.put({kind:m.kind==='jump'?'jump_miss':'obstacle',place:k,outcome:-0.6,emo:_lmEmo()});
    if(m.wins>p.wins)LF.put({kind:m.kind==='jump'?'jump_ok':'win',place:k,outcome:p.fails>0?0.9:0.5,emo:_lmEmo()});
    _lmWill[k]={fails:m.fails,wins:m.wins};}
}catch(e){}},1000);

// ---- owner patterns: counts only (how the PC is used, by hour)
setInterval(()=>{const a=window.__ia;if(a&&a.mode)LF.count('owner:mode:'+a.mode+':h'+new Date().getHours(),1);},60000);

// ---- semantic state, saved when it changed (every 2 min; the vault batches it into whole flash pages)
const _lmSave=()=>{try{
  LF.put('alive_at',Math.round(Date.now()/1000));
  if(typeof _pT!=='undefined')_lmSet('personality',{seed:Array.from(_pSeed),mean:_pMean,T:Object.fromEntries(Object.entries(_pT).map(([k,v])=>[k,+(+v).toFixed(4)]))});
  if(typeof _favId!=='undefined'&&_favId){const d={};for(const k of Object.keys(_dwell).sort((a,b)=>_dwell[b]-_dwell[a]).slice(0,12))d[k]=Math.round(_dwell[k]);_lmSet('fav_win',{id:_favId,dwell:d});}
  if(typeof _surfaceMemory!=='undefined')_lmSet('surfaces',[..._surfaceMemory.entries()].sort((a,b)=>b[1]-a[1]).slice(0,50));
  if(typeof _habitMap!=='undefined')_lmSet('habits',[..._habitMap.entries()].sort((a,b)=>b[1].t-a[1].t).slice(0,64).map(([k,v])=>[k,{t:Math.round(v.t),mood:+v.mood.toFixed(2),n:v.n}]));
  const WL=window.__will;if(WL&&WL.mem){const out=[];for(const k in WL.mem){const m=WL.mem[k];if(!(m.tries||m.fails||m.wins))continue;
    out.push({key:k,kind:m.kind,tries:m.tries,fails:m.fails,wins:m.wins,streak:m.streak,by:m.by,routed:m.routed|0,x:Number.isFinite(m.x)?Math.round(m.x):undefined,y:Number.isFinite(m.y)?Math.round(m.y):undefined,
      fid:m.f?_lmFid(m.f):undefined,avoidIn:m.avoidUntil>t?Math.round(m.avoidUntil-t):0,digestIn:m.digestUntil>t?Math.round(m.digestUntil-t):0});}
    _lmSet('will_mem',out.sort((a,b)=>(b.fails+b.wins)-(a.fails+a.wins)).slice(0,200));}
  if(typeof _RF!=='undefined'&&_RF.spots)_lmSet('rest_spots',Object.fromEntries(Object.entries(_RF.spots).sort((a,b)=>b[1]-a[1]).slice(0,80)));
}catch(e){}};
setTimeout(_lmSave,5000);setInterval(_lmSave,120000);
try{addEventListener('pagehide',_lmSave);}catch(e){}

// ---- he goes back to his favourite rest spot when he grows tired (a want, through his will's own way of getting somewhere)
let _lmWantAt=-1e9;setInterval(()=>{if(!LM.favRest)LM.favRest=_lmFavRest();   // his world (the desk view) arrives after the page starts
  if(_lmFix.length){const FS=_lmFloors();for(let i=_lmFix.length-1;i>=0;i--){const q=_lmFix[i],f=FS.find(x=>_lmFid(x)===q.fid);if(f){q.m.f=f;_lmFix.splice(i,1);}}}
  const F=LM.favRest,WL=window.__will;if(!F||!WL||!WL.want||(window.__rest&&window.__rest.on))return;
  if(!_idleOk()||t-_lmWantAt<180)return;
  const RF=window.__restful,tired=(RF&&Number.isFinite(RF.Z)?RF.Z:0)>0.45||(typeof _nrg==='number'&&_nrg<0.45)||t<240;   // tired, or just back after a restart
  if(!tired)return;if(_lmHere()===F.fid&&Math.abs(st.x-F.x)<60)return;
  if(typeof _WL!=='undefined'&&_WL.want)return;   // he already holds a want of his own
  if(Math.random()<0.5){_lmWantAt=t;WL.want(F.fid,F.x);_lmLog('to_fav_rest',{fid:F.fid,x:F.x,n:F.n});}},4000);

// ---- sleep consolidates; what was replayed is what he dreams of
setInterval(()=>{const R=window.__rest||{},RF=window.__restful,asleep=R.phase==='sleep'||(RF&&/^(sleep|rem)$/.test(RF.stage||''));
  if(!asleep||Date.now()-LM.sleepAt<20*60000)return;LM.sleepAt=Date.now();
  Promise.resolve(LF.consolidate()).then(r=>{if(r&&r.ok){LM.dream=(r.replay||[]).map(e=>({kind:e.kind,place:e.place,outcome:e.outcome,emo:e.emo}));window.__lifeDream=LM.dream;
    _lmLog('slept',{folded:r.folded,forgot:r.forgot,eps:r.eps});LM.favRest=_lmFavRest()||LM.favRest;}}).catch(()=>{});},5000);
}catch(e){window.__lifeMem={error:String(e).slice(0,160)};}   // a failure here never takes the rest of his soul down
})();
