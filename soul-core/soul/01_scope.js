// ---- CORE SCOPE (one-soul, 12-10). The shared state the core files read (50_inner_life, 85_will, 96_life): idle test, rest level,
// behaviour gap, breath drift, personality (OU around seeded means, section 4 of C:/surgents/docs/ONE_SOUL.md) and the judge _sv.
// A host that already defines these (the desktop: soul/10_touch_idle, 20_mood_session, 40_personality, 70_depth) ships its own
// soul/01_scope.js, which replaces this file (soul_load: a host file of the same name wins). Body handles (gest, B, mix) are the host's.
const _idleOk=()=>!!(st.floor&&!st.goal&&!st.held&&!st.air&&!st.climb&&!st.enter&&!st.dead&&(st.mode==='idle'||st.mode==='sit'));
let _restLvl=0,_behGap=0,_brOU=0;const _fidgets=['scratch','weight','hips','look','curious'];
setInterval(()=>{_behGap=_idleOk()?_behGap+0.1:0;},100);
const _view=()=>null;
// personality: priors from the character (window.__character.priors, null = born random), seeded once per being and life
const _pMean=(()=>{const P=(window.__character&&window.__character.priors)||{},o={};for(const k of ['bold','tempo','social','play','rest']){const v=P[k];
  o[k]=Number.isFinite(v)?v:(k==='tempo'?0.85+0.3*Math.random():0.3+0.4*Math.random());}return o;})();
let _pT=Object.assign({},_pMean);window.__personality=window.__personality||_pT;
setInterval(()=>{for(const k in _pMean){const lo=k==='tempo'?0.7:0,hi=k==='tempo'?1.3:1;_pT[k]=Math.min(hi,Math.max(lo,_pT[k]+0.002*(_pMean[k]-_pT[k])+0.015*(Math.random()-0.5)));}},2000);
// the judge: the desktop's behaviour language (lang/runtime/hugo_rt.js, window.__hugoLang.soul) when the host has it; else each range is
// drawn by the emergent wave + softargmax and a drawn tuple already seen is pushed off (never-repeat), through the motion field when present
const _svSeen=window.__emergent?window.__emergent.seenStore('sv',4000):null;
const _sv=(id,spec,on)=>{const L=window.__hugoLang;if(L&&L.ok&&L.soul)return L.soul(id,window.__mf?window.__mf.spec(id,spec):spec,{on:on||'core'});
  try{const E=window.__emergent,sp=window.__mf&&window.__mf.spec?window.__mf.spec(id,spec):spec,g={};
    for(const k in sp){const r=sp[k];if(!Array.isArray(r)||!r.length)continue;
      if(typeof r[0]==='number')g[k]=r[0]+(r[1]-r[0])*Math.min(1,Math.max(0,0.5+0.35*(E?E.wave(0.016):0)+0.45*(Math.random()-0.5)));
      else g[k]=E?E.softargmax(r.map(v=>({v,s:Math.random()})),0.6).v:r[(Math.random()*r.length)|0];}
    const key=id+':'+(E?E.placeKey(Object.values(g).map(v=>typeof v==='number'?+v.toFixed(2):v)):JSON.stringify(g));
    if(_svSeen&&_svSeen.has(key))return null;if(_svSeen)_svSeen.add(key);return g;}catch(e){return null;}};
