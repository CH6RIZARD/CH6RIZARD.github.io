// ---- GROUNDED ACTS (one-soul, owner 12-10: "Desktop Hugo still uses food to feed, with no bird ... hardlocked actions, which should never be
// possible"). No act runs without its object in HIS world and a reason. Every object-bound act of the kernel's repertoire (hugo3d.js HUGO_REP /
// RUN) and every plan (HUGO_PLANS) is wrapped once MORTAL registers them: its utility is 0 and its start refuses unless its precondition
// holds in the world he lives in now. The host says what its world holds (window.__worldHas, e.g. the desktop: {dove: false, visitor: false}:
// the page's dove is never drawn there, no cursor is fed to him); an object the host has not ruled out must still be present in the kernel's
// own senses (ctx). The mind (98_mind) and the urges propose; this gate only lets through what the world can carry.
// Audit (hugo3d.js 12-10): feed_dove, greet_dove, stare_dove, shoo_dove, follow_dove (and the dove terms of back_away, hop) and plans feed /
// play read ctx.dove, which is the page's SCION even where it is not drawn; look_visitor, edge_wave, edge_shrug look at cursorPt() with no
// visitor; point_project / attention need a hovered card; kick_crumb a crumb; transit a route.
// API window.__grounded {blocked: {id: n}, ran: {id: n}, ungrounded: n (acts that STARTED with the precondition false: must stay 0), log}.
(()=>{const G=window.__grounded={blocked:{},ran:{},ungrounded:0,log:[]};
const has=k=>(window.__worldHas||{})[k]!==false,SZ=()=>(typeof CFG!=='undefined'&&CFG.size)||86;
const dove=c=>has('dove')&&!!(c&&c.dove),visitor=c=>has('visitor')&&!!(c&&(c.near||c.hover));
const hungry=()=>{try{return typeof feedPull!=='function'||feedPull()>0;}catch(e){return false;}};
const food=()=>{try{const E=typeof ENV!=='undefined'?ENV:window;return !!E.__pack;}catch(e){return false;}};
const body=()=>typeof st==='undefined'||(!st.air&&!st.held);   // he is on his feet, not flying or carried
const NEED={   // id -> the world it needs (ctx = the kernel's senseCtx). Checked when chosen (utility) AND at the start of every step (RUN)
  feed_dove:c=>dove(c)&&c.dove.dist<SZ()*2.8&&hungry()&&food()&&body(),follow_dove:c=>dove(c)&&body(),
  greet_dove:c=>dove(c)&&c.dove.dist<SZ()*5&&body(),stare_dove:c=>dove(c)&&c.dove.dist<SZ()*4,shoo_dove:c=>dove(c)&&c.dove.dist<SZ()*3.5&&body(),
  back_away:c=>visitor(c)||(dove(c)&&c.dove.dist<200)||!!(c&&(c.wallNear||c.edge||c.over)),   // something near to back away from
  look_visitor:visitor,edge_wave:visitor,edge_shrug:visitor,point_project:c=>has('visitor')&&!!(c&&c.hover),
  kick_crumb:c=>!!(c&&c.crumb),transit:c=>!!(c&&c.tr),peek_behind:c=>!!(c&&c.lanesBack)};   // thresholds agreed with the portfolio audit 12-10 (feed 2.8 body h, greet 5)
const ok=(id,c)=>{const f=NEED[id];if(!f)return true;try{return !!f(c||{});}catch(e){return false;}};
const note=(k,id)=>{G[k][id]=(G[k][id]||0)+1;G.log.push({at:+(+t||0).toFixed(1),k,id});if(G.log.length>120)G.log.shift();};
const wrapDef=d=>{if(!d||!NEED[d.id])return d;const u=d.u;return Object.assign({},d,{u:(c,ev)=>ok(d.id,c)?(typeof u==='function'?u(c,ev):u):0});};
const PLAN={feed:'feed_dove',play:'greet_dove',attention:'point_project'};   // a plan whose purpose IS an object: zero without it (others just skip a refused step)
const wrapPlan=p=>{if(!p||!PLAN[p.goal])return p;const w=p.when;return Object.assign({},p,{when:c=>ok(PLAN[p.goal],c)?(typeof w==='function'?w(c):w):0});};
const M=(typeof ENV!=='undefined'&&ENV?ENV:window).MORTAL;if(M&&typeof M.repertoire==='function'&&!M.__grounded){M.__grounded=1;const r0=M.repertoire.bind(M),p0=typeof M.plans==='function'?M.plans.bind(M):null;
  M.repertoire=(who,defs)=>r0(who,(defs||[]).map(wrapDef));if(p0)M.plans=(who,list)=>p0(who,(list||[]).map(wrapPlan));}
const wrapRun=()=>{try{if(typeof RUN==='undefined'||RUN.__grounded)return;RUN.__grounded=1;for(const id in NEED){const f=RUN[id];if(typeof f!=='function')continue;
  RUN[id]=(p,o,ctx)=>{if(!ok(id,ctx)){note('blocked',id);return false;}const r=f(p,o,ctx);if(r){note('ran',id);if(!ok(id,ctx))G.ungrounded++;}return r;};}}catch(e){}};   // the start itself refuses (a planned step gets s >= 0.6 whatever its u)
if(M&&M.ready&&M.ready.then)M.ready.then(wrapRun);else setTimeout(wrapRun,0);
})();
