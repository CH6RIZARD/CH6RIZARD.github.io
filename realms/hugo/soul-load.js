// Loads the shared soul over the dorm body, as entity-plug-in/soul_load.py does on the desktop (C:/surgents/docs/ONE_SOUL.md section 2):
// soul-core files first (vendored at /soul-core/, SOURCE.json lists them and the commit they came from), then this host's soul/ files; a
// host file of the same name overrides the core's; everything sorted by file name and joined into ONE scope (00_dorm_open opens it,
// 99_dorm_close closes it). __MIND_URL__: ?mind=<url> or localStorage soul.mindUrl, else the soul-core mind server on this PC
// (http://127.0.0.1:8774/) when served locally; on the public site the mind is off ('' : no model is called from a visitor's page).
window.__soulLoad=async function(base){
  base=base||'../../soul-core/';
  const HOST=['00_dorm_open.js','01_world.js','99_dorm_close.js'],HOSTV='h2';   // bump HOSTV when a host file changes
  const src=await (await fetch(base+'SOURCE.json',{cache:'no-cache'})).json();
  const by={};for(const f of src.soul)by[f]=base+'soul/'+f+'?v='+src.commit.slice(0,7);for(const f of HOST)by[f]='soul/'+f+'?v='+src.commit.slice(0,7)+HOSTV;
  // the character is data (soul-core characters/hugo.json): 01_scope reads its priors (null = born random each life)
  try{const c=await (await fetch(base+'characters/hugo.json?v='+src.commit.slice(0,7))).json();window.__character=Object.assign({},window.__character,{id:c.id,priors:c.priors});}catch(e){}
  const names=Object.keys(by).sort(),texts=await Promise.all(names.map(n=>fetch(by[n],{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.text();})));
  const q=new URLSearchParams(location.search),local=/^(127\.0\.0\.[0-9]+|localhost)$/.test(location.hostname);
  let mind=q.get('mind');if(mind==null){try{mind=localStorage.getItem('soul.mindUrl');}catch(e){}}if(mind==null)mind=local?'http://127.0.0.1:8774/':'';
  let js='\n'+texts.map(s=>s.replace(/\n+$/,'')).join('\n');
  js=js.replace('__MIND_URL__',JSON.stringify(mind)).replace('__DANCE_FREE__','false');
  window.__beingId='hugo';
  window.__soul={core:src.commit,files:names,mind,loaded:false};
  const s=document.createElement('script');s.textContent=js+'\n;window.__soul.loaded=true;';document.head.appendChild(s);
  return window.__soul;};
