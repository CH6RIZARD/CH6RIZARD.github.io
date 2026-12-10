/* EMERGENT VECTOR — shared constant for all Surgent choice / locomotion / reaction.
 * Law: docs/EMERGENT_VECTOR.md + docs/EMERGENT_VECTOR_CONSTANT.json
 * Loads by name order after 00_core (00_emergent), before 04+ — see soul_load.py.
 * Pattern: W watch → Ω=(1,φ,√2) wave → softargmax → never-repeat → __mf.modulate.
 * API: window.__emergent = { PHI, SQ2, OMK, AK, TAU, wave, softargmax, seenStore, placeKey, modulate, requireMfModulate, watchBasics, who }.
 */
(()=>{
const PHI=(1+Math.sqrt(5))/2,SQ2=Math.SQRT2,OMK=[1,PHI,SQ2],AK=[0.55,0.30,0.15],TAU=2*Math.PI;
const who=()=>{try{return String(window.__beingId||localStorage.getItem('being.id')||(typeof WHO!=='undefined'&&WHO)||'hugo');}catch(e){return 'hugo';}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,fin=v=>Number.isFinite(v)?v:0;
// wave factory: phases advance with ω·Ω_k (incommensurate) — never a fixed recipe clock
const wave=(opts)=>{
  const o=opts||{},ph=(o.ph&&o.ph.length===3)?o.ph.slice():[Math.random()*TAU,Math.random()*TAU,Math.random()*TAU];
  let om=fin(o.om);if(!(om>0))om=0.15+0.5*Math.random();
  let M=fin(o.M)||0.05;
  const step=(dt,bend)=>{
    const w=om+0.04*Math.tanh(M)+(fin(bend)||0);let s=0;const d=Math.max(0.001,fin(dt)||0.016);
    for(let k=0;k<3;k++){ph[k]=(ph[k]+w*OMK[k]*d)%TAU;s+=AK[k]*Math.sin(ph[k]);}
    return s;};
  step.ph=ph;step.om=()=>om;step.setOm=v=>{om=Math.max(0.05,fin(v));};step.M=()=>M;step.setM=v=>{M=fin(v);};step.reset=()=>{for(let k=0;k<3;k++)ph[k]=Math.random()*TAU;};
  return step;};
// softargmax: s_i = f_i(W)+wave; temperature/jitter; optional lift of starved (go!==false)
const softargmax=(cands,opt)=>{
  const o=typeof opt==='number'?{temp:opt}:(opt||{}),T=Math.max(1e-4,o.temp==null?0.85:+o.temp),live=(cands||[]).filter(c=>c&&c.go!==false);
  if(!live.length)return null;
  let mx=-1e9;for(const c of live){const s=fin(c.s);if(s>mx)mx=s;}
  let Z=0;const ex=live.map(c=>{const e=Math.exp(clamp((fin(c.s)-mx)/T,-20,20));Z+=e;return e;});
  let u=(o.u!=null?fin(o.u):Math.random())*Z,pick=live[live.length-1];
  for(let i=0;i<live.length;i++){u-=ex[i];if(u<=0){pick=live[i];break;}}
  return pick;};
// never-repeat store: localStorage keyed by WHO + prefix
const seenStore=(prefix,cap)=>{
  const whoK=who(),pre=String(prefix||'vec'),key='hugo.emergent.'+whoK+'.'+pre,max=Math.max(64,cap|0||10000);
  let arr=[];try{const a=JSON.parse(localStorage.getItem(key)||'[]');arr=Array.isArray(a)?a:[];}catch(e){arr=[];}
  const S=new Set(arr);
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(arr.slice(-max)));}catch(e){}};
  return{key,who:whoK,has:k=>S.has(k),
    add(k){if(!k)return false;if(S.has(k))return false;S.add(k);arr.push(k);while(arr.length>max){const d=arr.shift();S.delete(d);}save();return true;},
    touch(k){if(!k)return;if(!S.has(k)){S.add(k);arr.push(k);}while(arr.length>max){const d=arr.shift();S.delete(d);}save();},
    skipOrPush(k,push){if(!k)return false;if(S.has(k)){if(typeof push==='function')push(k);return true;}return false;},
    size:()=>S.size,clear(){arr=[];S.clear();try{localStorage.removeItem(key);}catch(e){}},_save:save};};
const placeKey=(parts,scale)=>{
  const sc=scale||1;return(Array.isArray(parts)?parts:[parts]).map(p=>{
    if(p==null||p!==p)return'_';if(typeof p==='number')return String(Math.round(fin(p)*sc));
    return String(p).slice(0,64);}).join(':');};
const modulate=(ch,base,ctx)=>{try{const m=window.__mf;if(m&&typeof m.modulate==='function')return m.modulate(ch,base,ctx);}catch(e){}return base;};
const requireMfModulate=(ch,base,ctx)=>{const m=window.__mf;if(!(m&&typeof m.modulate==='function')){if(window.__hookDebug)console.warn('__emergent: __mf.modulate missing for',ch);return base;}
  return m.modulate(ch,base,ctx);};
// continuous watch basics from world / self / mood (__mf.state)
const watchBasics=()=>{
  const I=(()=>{try{const m=window.__mf;return(m&&m.state)||{fat:0,fr:0,joy:0,sad:0,ar:0,dom:0};}catch(e){return{fat:0,fr:0,joy:0,sad:0,ar:0,dom:0};}})();
  let mood=0,en=0.6,nov=0.5,edge=9,air=0,climb=0,held=0,imp=0;
  try{const A=window.__affect;if(A)mood=fin(A.p)||fin(A.mood)||0;}catch(e){}
  try{en=typeof window.__energy==='number'?window.__energy:clamp(1-fin(I.fat),0.15,1);}catch(e){}
  try{if(typeof novelty==='function'&&typeof st!=='undefined')nov=novelty(st.x,st.y);}catch(e){}
  try{if(typeof st!=='undefined'&&st.floor){const SZ=(typeof CFG!=='undefined'&&CFG.size)||86;edge=Math.min(st.x-st.floor.x1,st.floor.x2-st.x)/SZ;air=st.air?1:0;climb=st.climb?1:0;held=st.held?1:0;imp=Math.max(0,fin(st.vy));}}catch(e){}
  return{fat:fin(I.fat),fr:fin(I.fr),joy:fin(I.joy),sad:fin(I.sad),ar:fin(I.ar),dom:fin(I.dom),mood,en,nov,edge:fin(edge),air,climb,held,imp};
};
// wave(dt) advances a shared default; wave({om,ph,M}) / wave.make(...) returns a private factory instance
const _defW=wave({om:0.28});
const waveApi=function(a){if(a!=null&&typeof a==='object'&&!Array.isArray(a))return wave(a);return _defW(typeof a==='number'?a:0.016);};
waveApi.make=wave;waveApi.ph=_defW.ph;waveApi.reset=_defW.reset;
window.__emergent={PHI,SQ2,OMK,AK,TAU,wave:waveApi,softargmax,seenStore,placeKey,modulate,requireMfModulate,watchBasics,who,VERSION:1};
})();
