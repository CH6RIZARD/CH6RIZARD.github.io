;{ // ---- DORM HOST, opens the one scope (C:/surgents/docs/ONE_SOUL.md section 8, "Portfolio dorm Hugo (three.js + MuJoCo clips)").
// The shared soul (soul-core, vendored at /soul-core/, see SOURCE.json) runs here over the dorm body: real MuJoCo clips of the
// Mortal Agent Frame dorm body (dorm-clips.json), sequenced by index.html. The soul never moves a bone: it reads st (a mirror of
// where the body really is) and asks for acts and places through window.__dormHost; the body plays recorded physics or refuses.
// Units: the dorm floor is three.js X, Z in metres; the soul's 2D world is px, so X, Z x K (K px per metre) and every place is a
// "floor" {id, x1, x2, y}: x1..x2 its span along X, y its Z. CFG.size: his body length in those px.
const DH=window.__dormHost,K=60;
let t=0;{const t0=performance.now();setInterval(()=>{t=(performance.now()-t0)/1000;},50);}
const CFG={size:K};
const floors=DH.places.map(p=>({id:p.id,x1:p.X*K-0.3*K,x2:p.X*K+0.3*K,y:p.Z*K,X:p.X,Z:p.Z,face:p.face}));
const _room={id:'room',x1:-1.0*K,x2:0.35*K,y:0,room:true};   // the walkable floor between places (not a place: never a goal)
const st={x:0,y:0,vx:0,vy:0,dir:1,mode:'idle',floor:_room,held:false,air:false,climb:null,enter:null,dead:false,goal:null,route:null,beh:null,
  squash:0,sqAt:0,land:0,splice:null,glance:null,lean:0,idleUntil:0,amt:0,spdK:1,domain:{id:'dorm'},bornOnce:true};
// the kernel's own entry points the soul calls (85_will wraps giveUp; routeTo asks the body for a recorded walk)
let routeTo=(f,x,o)=>{if(!f||f.room)return false;st.goal={f,x:Number.isFinite(x)?x:(f.x1+f.x2)/2,auto:o&&o.auto,at:t};st.route=[{f,x:st.goal.x}];
  const r=DH.go(f.id);if(!r.ok){setTimeout(()=>giveUp(r.why),0);return false;}return true;};
let behEnd=ok=>{if(st.beh)st.beh=null;};
let giveUp=function(why){try{DH.cancel();}catch(e){}DH.note('give up',{why:String(why||''),goal:st.goal&&st.goal.f&&st.goal.f.id});st.goal=null;st.route=null;return true;};
// behaviour offsets (as entity-plug-in soul/00_core.js): a named factor replaces itself and expires; values = base x live factors, clamped
const _PB={speed:[0.55,1.6],amp:[0.5,1.6],before:[0,1.2]},_PF=[0.6,1.6],_pOff={},_pBase=new WeakMap();
const _pMod=(key,field,v,ttl)=>{if(!Number.isFinite(v))return;(_pOff[key]=_pOff[key]||{})[field]={v,until:t+(ttl||2)};};
const _pApply=()=>{const p=st.beh&&st.beh.p;if(!p||typeof p!=='object')return;let b=_pBase.get(p);if(!b){b={};for(const k in _PB)b[k]=typeof p[k]==='number'?p[k]:null;_pBase.set(p,b);}
  const f={speed:1,amp:1,before:1};for(const key in _pOff){const o=_pOff[key];for(const k in o){if(o[k].until<t){delete o[k];continue;}if(k in f)f[k]*=o[k].v;}if(!Object.keys(o).length)delete _pOff[key];}
  for(const k in _PB){if(b[k]==null)continue;p[k]=Math.min(_PB[k][1],Math.max(_PB[k][0],b[k]*Math.min(_PF[1],Math.max(_PF[0],f[k]))));}};
window.__pOffsets={get live(){return JSON.parse(JSON.stringify(_pOff))}};window.__pMod=_pMod;setInterval(_pApply,50);
// the judge: desktop asks __hugoLang.soul (entity-plug-in lang/, not in soul-core). Here each range is drawn by the emergent wave + softargmax
// (never a bare Math.random over a list) and a drawn tuple already seen is pushed off (never-repeat), through the motion field when present
const _svSeen=[];
const _sv=(id,spec)=>{try{const E=window.__emergent,sp=window.__mf&&window.__mf.spec?window.__mf.spec(id,spec):spec,g={};
  for(const k in sp){const r=sp[k];if(!Array.isArray(r))continue;if(typeof r[0]==='number'){const w=E?E.wave(0.016):0;g[k]=r[0]+(r[1]-r[0])*Math.min(1,Math.max(0,0.5+0.5*w*Math.random()+0.5*(Math.random()-0.5)));}
    else g[k]=E?E.softargmax(r.map(v=>({v,s:Math.random()})),0.6).v:r[0];}
  const key=id+':'+JSON.stringify(g);if(_svSeen.includes(key))return null;_svSeen.push(key);if(_svSeen.length>400)_svSeen.shift();return g;}catch(e){return null;}};
const _idleOk=()=>!st.goal&&!st.held&&!st.air&&!st.dead&&st.mode!=='walk';
let _restLvl=0,_moodE=0.5,_moodC=0.5,_moodU=0,_startleCD=0,_behGap=0,_brOU=0;
// personality: seeded once per being (hugo.json priors are null = born random), OU drift around the seeded means (section 4)
const _pSeedKey='hugo.dorm.personality';let _pMean;try{_pMean=JSON.parse(localStorage.getItem(_pSeedKey)||'null');}catch(e){_pMean=null;}
if(!_pMean){_pMean={bold:0.3+0.4*Math.random(),tempo:0.3+0.4*Math.random(),social:0.3+0.4*Math.random(),play:0.3+0.4*Math.random(),rest:0.3+0.4*Math.random()};try{localStorage.setItem(_pSeedKey,JSON.stringify(_pMean));}catch(e){}}
let _pT=Object.assign({},_pMean);window.__personality=_pT;
setInterval(()=>{for(const k in _pMean)_pT[k]=Math.min(1,Math.max(0,_pT[k]+0.002*(_pMean[k]-_pT[k])+0.015*(Math.random()-0.5)));window.__personality=_pT;},2000);
// the kernel's rig handles 85_will's whole-body displays would drive: the dorm body is recorded physics, so they stay empty (a display is
// shown as one of his real clips by 99_dorm_close.js, or not at all)
let gest=null,gestAt=0,lookGoal=0;const eyes=[],B={};const mix=()=>{},armMix=()=>{};
