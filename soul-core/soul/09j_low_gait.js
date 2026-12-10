// ---- LOW GAIT CHOICE (one-soul, owner 12-10: "get rid of having only one way to crawl/move under: a bum scoot or army crawl, maybe 2 more").
// When his body has to go under something (the kernel's st.mode 'crawl': too low to stand, room on all fours), WHICH way he goes is chosen
// here, not canned: four modes, scored from the watch vector (clearance he really has, energy, mood, frustration, pain, how far it is),
// plus the emergent wave, picked by softargmax and pushed off a mode he already used at this place (never-repeat). The choice holds for the
// whole passage (no flicker); a new passage chooses again. Each mode states the height it needs and the pace it can make; the body layer
// (kernel poseCrawl / a contact solver like 09h) reads window.__lowGait to pose it with planted contacts. Physics stays truth: a mode whose
// height does not pass here is never offered.
//   hands_knees  ~0.55 body h   the default all fours
//   army         ~0.32 body h   belly down, elbows pulling: the only one under the tightest gaps, slow and tiring
//   bum_scoot    ~0.50 body h   seated, hands and heels scooting: lazy, tired or hurt legs, short gaps
//   duck_walk    ~0.70 body h   deep squat on his feet: fresh, bold, gap barely low
// API window.__lowGait {mode, need, pace, why, at, n, log}; mode null when he is not under anything.
(()=>{const E=window.__emergent;if(!E)return;
const MODES={hands_knees:{need:0.55,pace:1},army:{need:0.32,pace:0.55},bum_scoot:{need:0.5,pace:0.7},duck_walk:{need:0.7,pace:1.15}};
const G=window.__lowGait={mode:null,need:null,pace:1,why:'',at:0,n:0,log:[]},seen=E.seenStore('lowgait',2000),W=E.wave.make({om:0.21});
const H=()=>(typeof CFG!=='undefined'&&CFG.size)||86,fin=v=>Number.isFinite(+v)?+v:0;
const fits=(m,f)=>{try{return typeof pass!=='function'||pass(st.x+st.dir*10,f.y,MODES[m].need*H()+4);}catch(e){return m==='hands_knees';}};   // the kernel's own clearance test, at this mode's height
const choose=()=>{const f=st.floor;if(!f)return;const w=E.watchBasics(),A=window.__affect||{},fr=fin(window.__frustration),pain=fin(window.__pain||(window.__injury&&window.__injury.legs));
  const wv=W(0.05),here=E.placeKey(['low',f.id||'-',Math.round(st.x/120)]);
  const c=Object.keys(MODES).filter(m=>fits(m,f)).map(m=>{let s=0;
    if(m==='hands_knees')s=0.5;
    if(m==='army')s=0.2+(fits('hands_knees',f)?-0.4:1.2)+0.3*fin(w.dom);   // the tightest gaps only it passes; bold ones like it
    if(m==='bum_scoot')s=0.1+0.9*fin(w.fat)+1.2*pain+0.4*fin(w.sad)-0.3*fin(A.a);   // tired, hurt or low: he sits and scoots
    if(m==='duck_walk')s=-0.1+0.8*fin(w.en)+0.5*fin(w.joy)+0.3*fr-0.8*pain;   // fresh, keen or impatient: stays on his feet
    if(seen.has(here+':'+m))s-=0.6;   // the way he went here last time is pushed off
    return{m,s:s+0.35*Math.sin(E.TAU*wv+Object.keys(MODES).indexOf(m)*E.PHI)};});   // the wave leans each mode by its own phase
  const p=E.softargmax(c,{temp:0.45});if(!p)return;seen.add(here+':'+p.m);
  Object.assign(G,{mode:p.m,need:MODES[p.m].need,pace:E.modulate('lowgait.pace',MODES[p.m].pace,{mode:p.m}),why:c.map(q=>q.m+' '+q.s.toFixed(2)).join(', '),at:t,n:G.n+1});
  G.log.push({at:+fin(t).toFixed(1),mode:p.m,place:here});if(G.log.length>40)G.log.shift();};
setInterval(()=>{const under=typeof st!=='undefined'&&st.mode==='crawl'&&!st.held&&!st.air;if(under&&!G.mode)choose();else if(!under&&G.mode){G.mode=null;G.need=null;G.pace=1;}},100);
})();
