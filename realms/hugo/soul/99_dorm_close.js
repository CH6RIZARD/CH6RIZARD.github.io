// ---- DORM HOST, closes the one scope. The bridge between the soul and the dorm body (index.html window.__dormHost):
// 1. st mirrors the body every frame (position, place, walking or not, seated); the body is the truth, the soul never writes it back.
// 2. energy is the body's own (MuJoCo work from real torques, per clip): 50_inner_life's _nrg is set from it each second.
// 3. where to go: a place urge (the constant, section 4: watch vector -> utility with drive couplings and intersections + wave ->
//    softargmax -> never-repeat key) hands a place to the will (__will.want), which routes it (routeTo -> a recorded MuJoCo walk),
//    remembers failures, gets frustrated and gives up by itself. "stay" is a candidate too: then his kernel picks a gesture.
// 4. a will display (85_will, via window.__bodyDisplay) is shown with one of his real clips when one fits (think: a look, pride: a
//    stretch, relief: a stretch or a sit at home, a sulk at home: sitting down); the rest return false (felt, not shown; never faked).
// 4b. the mind's acts (98_mind -> window.__mindAct) go to the same body, refused without their object (window.__mindVerbs lists them).
// 5. HugoAgent: damage startles and hurts (affect), death stops him (st.dead), a reset is a new life.
(()=>{const E=window.__emergent,W=()=>window.__will;
const D=window.__dormSoul={urges:[],displays:[],errors:0,K,st,get t(){return t},get nextAt(){return nextAt},err:null};
const byId=id=>floors.find(f=>f.id===id);
setInterval(()=>{try{const b=DH.where();if(!b)return;st.x=b.X*K;st.y=b.Z*K;st.dir=b.dir||st.dir;const f=b.place?byId(b.place):null;
  st.floor=f||_room;st.mode=b.moving?'walk':b.seated?'sit':'idle';st.beh=b.moving?(st.beh&&st.beh.id==='walk'?st.beh:{id:'walk',p:{speed:1,amp:1,before:1}}):null;
  window.__mortalState=b.moving?'walk':b.seated?(b.act==='rest'?'nap':'sit'):'idle';_restLvl=b.seated?Math.min(1,_restLvl+0.02):Math.max(0,_restLvl-0.05);
  st.dead=!b.alive;}catch(e){D.errors++;}},66);
setInterval(()=>{try{const b=DH.where();if(b&&typeof _nrg!=='undefined'){_nrg=b.energy;window.__energy=b.energy;}}catch(e){}},1000);
// arrival / failure from the body: the host calls these
DH.arrived=(id,missM)=>{if(st.goal&&st.goal.f&&st.goal.f.id===id){if(missM>0.45){giveUp('arrival miss '+missM.toFixed(2)+' m');return;}st.goal=null;st.route=null;}};
DH.failed=why=>{if(st.goal)giveUp(why);};
// a goal set by a soul file without a place (50's habit: x only): the nearest place along X, or dropped
setInterval(()=>{const g=st.goal;if(!g||g.f)return;const x=+g.x;st.goal=null;if(!Number.isFinite(x))return;let best=null;for(const f of floors){const d=Math.abs((f.x1+f.x2)/2-x);if(!best||d<best.d)best={f,d};}
  if(best&&best.d<0.6*K&&best.f!==st.floor&&W())W().want(best.f.id);},500);
// the place urge
const seen=E?E.seenStore('dorm.place',4000):null,waves={},visit={};let nextAt=6;
const wv=id=>(waves[id]=waves[id]||(E?E.wave.make({}):()=>0))(1);
setInterval(()=>{try{const b=DH.where();if(!b||!E||!W()||st.dead||t<nextAt)return;
  if(b.place)visit[b.place]=t;
  if(st.goal||W().wanting||b.moving||b.busy)return;   // __will.wanting: what he already wants (want(id) asks for one)
  const w=E.watchBasics(),dr=b.drives||{},en=b.energy,fat=1-en,cur=+dr.curious||0,rl=+dr.restless||0,lo=+dr.lonely||0,fr=window.__frustration||0,P=_pT;
  const here=b.place||'room',cands=[];
  for(const f of floors){if(f.id===here)continue;const dist=Math.hypot(f.X-b.X,f.Z-b.Z),nov=visit[f.id]==null?1:1-Math.exp(-(t-visit[f.id])/90);
    const key=E.placeKey(['go',here,f.id,Math.round(en*3),Math.round(cur*3),Math.round(rl*3)]);
    let s=0.9*nov+0.6*cur*en+0.45*rl*(0.5+P.bold)-0.35*dist*fat-0.3*fr                              // own read of W + drive couplings
      +(f.id==='door'?0.5*lo*(0.5+P.social):0)+(f.id==='home'?0.7*fat*(0.5+P.rest)+0.3*(w.sad||0):0)    // intersections: lonely x door, tired x home
      +(f.id==='desk'?0.3*cur*(1-fat):0)+0.25*wv(f.id);
    if(seen.has(key))s-=0.6;cands.push({id:f.id,s,key});}
  cands.push({id:'stay',s:0.35+0.6*fat*(1-rl)+0.2*(P.rest-0.5)+0.25*wv('stay'),key:null});
  const T=0.45+0.4*(1-Math.min(1,fr+fat*0.5)),c=E.softargmax(cands,T);
  D.urges.push({t:+t.toFixed(1),from:here,pick:c&&c.id,T:+T.toFixed(2),s:Object.fromEntries(cands.map(q=>[q.id,+q.s.toFixed(2)]))});if(D.urges.length>80)D.urges.shift();
  nextAt=t+E.modulate('dorm.urge.gap',5+9*Math.random(),{kind:'dur',lo:4,hi:20});
  if(c&&c.id!=='stay'){seen.add(c.key);W().want(c.id);DH.note('want',{place:c.id,by:'urge'});}}catch(e){D.errors++;D.err=String(e);}},1000);
// will displays (85_will asks window.__bodyDisplay first): shown as one of his real clips where one honestly fits, else false
// (logged as felt, not shown: no recorded clip of a stomp or a fist exists, never faked)
const lookSide=()=>E?E.softargmax([{v:'look_left',s:E.wave(0.016)},{v:'look_right',s:-E.wave(0.016)}],0.5).v:'look_left';
const clipOf=n=>{const b=DH.where()||{},home=b.node==='H';
  if(/think/.test(n))return lookSide();
  if(/pride/.test(n))return 'stretch';
  if(/relief/.test(n))return home&&b.energy<0.5?'sit':'stretch';
  if(/sulk|slump/.test(n))return home?'sit':null;   // a sulk sits down at home only (the bed is there)
  return null;};
window.__bodyDisplay=(n,drawn,att)=>{try{const clip=clipOf(String(n)),ok=clip?DH.act(clip,'will: '+n+(att&&att.key?' ('+att.key+')':'')):false;
  D.displays.push({t:+t.toFixed(1),name:n,clip:ok?clip:null});if(D.displays.length>60)D.displays.shift();return !!ok;}catch(e){D.errors++;return false;}};
// the mind's verbs (98_mind puts them in its brief) and its acts, grounded: an act runs only with its object here, else it is refused
// with the reason (window.__grounded counts both; ungrounded stays 0 because nothing starts before its check)
const DA=window.__dormActs||{},placeIds=floors.map(f=>f.id);
window.__mindVerbs={acts:['walk_to','look','stretch','stand','sit','rest'],leans:placeIds};
const G=()=>window.__grounded,gnote=(k,id,why)=>{const g=G();if(!g)return;g[k][id]=(g[k][id]||0)+1;g.log.push({at:+t.toFixed(1),k,id,why});if(g.log.length>120)g.log.shift();};
window.__mindAct=(act,target)=>{const b=DH.where()||{},id='mind:'+act;let why=null,run=null;
  if(st.dead||!b.alive)why='dead';else if(b.busy||b.moving)why='busy';
  else if(act==='walk_to'){if(!placeIds.includes(target))why='no place '+target;else if(b.place===target)why='already there';else if(W()&&W().wanting&&W().wanting.id===target)run=()=>true;   // 98_mind already handed it to the will (target as want)
    else if(W()&&W().wanting)why='already wants '+W().wanting.id;else run=()=>W().want(target);}
  else if(act==='look')run=()=>DH.act(/right/.test(String(target))?'look_right':/left/.test(String(target))?'look_left':lookSide(),'mind: look');
  else if(act==='stretch'||act==='stand')run=()=>(act==='stretch'?DA.stretch:DA.stand)('mind: '+act);
  else if(act==='sit'){if(b.node!=='H')why='no bed here (sits only at home)';else run=()=>DA.sit('mind: sit');}
  else if(act==='rest'){if(!b.seated)why='not seated on the bed';else run=()=>DA.rest('mind: rest');}
  else why='no such act in the dorm';
  const ok=!why&&!!(run&&run());gnote(ok?'ran':'blocked',id,why||(ok?null:'body refused'));DH.note('mind act',{act,target:target||null,ok,why:why||(ok?null:'body refused')});return ok;};
// HugoAgent: damage and death
try{const HA=window.HugoAgent;if(HA&&HA.on){HA.on('damage',d=>{_startleCD=t;const A=window.__affect;if(A){A.p=Math.max(-1,A.p-0.3);A.a=Math.min(1,A.a+0.5);A.d=Math.max(-1,A.d-0.3);}
    if(st.goal)giveUp('hit while walking');DH.note('hurt',{part:d&&d.part,health:d&&d.health});});
  HA.on('death',()=>{st.dead=true;st.goal=null;DH.note('died',{});});HA.on('reset',()=>{st.dead=false;DH.note('reborn',{});});}}catch(e){}
})();
}
