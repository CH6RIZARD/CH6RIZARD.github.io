// ---- MIND (one-soul, Dec 10 2026; C:/surgents/docs/ONE_SOUL.md section 6). The slow layer: every 18 to 26 s (never under 8 s) a brief of what
// he perceives and feels goes to the mind server (soul-core/mind/mind.py, provider claude | local | off). Its answer only LEANS the fast layer:
// a want for 85_will (which routes, fails, gets frustrated and gives up on its own: physics stays truth), a pace factor through _pMod, a small
// affect nudge that drifts back by itself, a thought kept in his lifetime memory (window.__life, dies with him). It never moves a bone and never
// shows text. Off (SOUL_MIND_URL empty, the default): this file defines window.__mind={on:false} and does nothing else.
(()=>{const URL=__MIND_URL__;const M=window.__mind={on:!!URL,n:0,err:0,last:null,log:[]};if(!URL)return;
const LIFE=Math.random().toString(36).slice(2,10),E=window.__emergent,fin=v=>Number.isFinite(+v)?+v:0,cl=(v,a,b)=>Math.max(a,Math.min(b,fin(v)));
const who=()=>{try{return E?E.who():String(window.__beingId||'hugo');}catch(e){return 'hugo';}};
const fid=f=>{try{return _wFid(f);}catch(e){return (f&&f.id)||'-';}};
let busy=false,next=t+8+6*Math.random(),places=[];
const brief=()=>{const A=window.__affect||{},fl=(typeof floors!=='undefined'&&Array.isArray(floors))?floors:[];
  places=fl.filter(f=>f&&f!==st.floor&&Number.isFinite(f.x1)).map(f=>({id:fid(f),dx:Math.round((f.x1+f.x2)/2-st.x),dy:Math.round((f.y||0)-st.y),w:Math.round(f.x2-f.x1)}))
    .filter(p=>p.id!=='-').sort((a,b)=>Math.hypot(a.dx,a.dy)-Math.hypot(b.dx,b.dy)).slice(0,8);
  const peers=Array.isArray(window.__otherAgents)?window.__otherAgents.slice(0,4).map(p=>({id:String(p&&(p.id||p.who)||'?'),dx:Math.round(fin(p&&p.x)-st.x),dy:Math.round(fin(p&&p.y)-st.y)})):[];
  let thoughts=[];try{const L=window.__life;if(L&&typeof L.recall==='function')thoughts=L.recall({kind:'thought',recent:5}).map(e=>e.val&&e.val.text).filter(Boolean);}catch(e){}
  const recent=(typeof _WL!=='undefined'&&Array.isArray(_WL.log))?_WL.log.slice(-6).map(e=>JSON.stringify(e).slice(0,100)):[];
  return {who:who(),life:LIFE,alive_for_s:Math.round(fin(t)),doing:st.mode||'?',on:fid(st.floor),held:!!st.held,air:!!st.air,energy:+cl(window.__energy==null?0.6:window.__energy,0,1).toFixed(2),
    feel:{p:+fin(A.p).toFixed(2),a:+fin(A.a).toFixed(2),d:+fin(A.d).toFixed(2),mood:+fin(A.mood).toFixed(2)},frustration:+fin(typeof _WL!=='undefined'&&_WL.fr).toFixed(2),
    wanting:(typeof _WL!=='undefined'&&_WL.want&&_WL.want.id)||null,recent,places,peers,thoughts,last_result:M.result||null,...verbs()};};
const verbs=()=>{const V=window.__mindVerbs||{},o={};for(const k of ['acts','leans','styles'])if(Array.isArray(V[k])&&V[k].length)o[k]=V[k].slice(0,24);return o;};   // the host's own verbs (portfolio: mind-spec acts) go in the brief
const norm=o=>{if(o.want==null&&o.target&&places.some(p=>p.id===o.target))o.want=o.target;if(o.pace==null&&Number.isFinite(o.energy))o.pace=0.85+0.3*Math.max(0,Math.min(1,o.energy));return o;};   // the hosted mind's format (lean/act/target/energy) too
const apply=o=>{o=norm(o);M.n++;M.last=Object.assign({at:t},o);M.log.push(M.last);if(M.log.length>40)M.log.shift();
  if(o.want&&typeof _WL!=='undefined'&&!_WL.want&&places.some(p=>p.id===o.want)){_WL.want={id:o.want,src:'mind'};_WL.wantAt=t+1;M.result='went for '+o.want;}   // 85_will carries it out or gives it up
  else M.result=o.want?'want ignored (busy or not in view)':null;
  if(Number.isFinite(o.pace))_pMod('98.mind','speed',cl(o.pace,0.85,1.15),30);
  const A=window.__affect;if(A&&o.feel&&typeof o.feel==='object'){A.p=cl(fin(A.p)+cl(o.feel.p,-0.2,0.2),-1,1);A.a=cl(fin(A.a)+cl(o.feel.a,-0.2,0.2),-1,1);}   // drifts back to calm by itself (85_will)
  try{if(o.act&&typeof window.__mindAct==='function')window.__mindAct(o.act,o.target||null,o);}catch(e){}   // a host verb (the body still decides whether it can)
  try{const L=window.__life;if(o.remember&&L&&typeof L.put==='function')L.put({kind:'thought',place:fid(st.floor),sal:0.4,val:{text:String(o.remember).slice(0,160)}});}catch(e){}};
setInterval(()=>{if(busy||t<next||st.held)return;busy=true;
  fetch(URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(brief())}).then(r=>r.ok?r.json():null)
    .then(o=>{if(o&&!o.error){M.err=0;apply(o);}else M.err++;}).catch(()=>{M.err++;})
    .finally(()=>{busy=false;next=t+(M.err>3?120:18+8*Math.random());});},500);
})();
