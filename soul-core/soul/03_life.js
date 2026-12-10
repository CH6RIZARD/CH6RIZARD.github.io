// ---- WEB LIFE VAULT (one-soul, 12-10): window.__life where no host vault exists (portfolio page / dorm, a phone without native/memory).
// Same API as entity-plug-in/native/memory/page/life_bridge.js (this is its stub half, kept in step with it): episodes, habits, counts,
// recall, die(). Kept per being in localStorage while he lives, wiped by die(): it dies with the life. window.__lifeEphemeral = true (one
// visit, one life: the portfolio) keeps it in this page's memory only. Never sealed: the sealed vault is the device's (lifetime_memory.md).
(()=>{
  if (window.__life) return;   // the host's vault (desktop life_host) or its own stub came first
  const B = window.__lifeBoot || null, STUBK = 'soul.life.web.' + (window.__beingId || 'hugo'), KEEP = !window.__lifeEphemeral, now = () => Date.now() / 1000;
  const L = {kv: {}, sem: {}, counts: {}, eps: [], birth: null, born: null, seal: null, tamper: []};
  let stub = !B || !!B.dead, dead = !!(B && B.dead), n = 0, rid = 0;
  const wait = {}, out = window.__lifeOut = [];
  if (B && !B.dead) {
    Object.assign(L.kv, B.kv || {}); Object.assign(L.sem, B.sem || {}); Object.assign(L.counts, B.counts || {});
    const seen = new Set();
    for (const e of [...(B.strong || []), ...(B.recent || [])]) { const k = e.t + e.kind; if (!seen.has(k)) { seen.add(k); L.eps.push(e); } }
    L.eps.sort((a, b) => a.t - b.t); L.birth = B.birth; L.born = B.born; L.seal = B.seal; L.tamper = B.tamper || [];
  } else if (!dead) {
    try { const s = KEEP && JSON.parse(localStorage.getItem(STUBK) || 'null'); if (s) { Object.assign(L.kv, s.kv || {}); Object.assign(L.sem, s.sem || {}); Object.assign(L.counts, s.counts || {}); L.eps = s.eps || []; L.born = s.born || now(); } else L.born = now(); } catch (e) { L.born = now(); }
  }
  let saveAt = 0;
  const stubSave = () => { if (!stub || dead || !KEEP) return; const t = Date.now(); if (t - saveAt < 2000) return; saveAt = t;
    try { localStorage.setItem(STUBK, JSON.stringify({kv: L.kv, sem: L.sem, counts: L.counts, eps: L.eps.slice(-400), born: L.born})); } catch (e) {} };
  const send = (o, want) => { if (dead) return want ? Promise.resolve({ok: false, dead: true}) : true;
    if (stub) return want ? Promise.resolve(null) : true;
    if (out.length > 4000) out.splice(0, out.length - 3000);   // a host that stopped draining: the oldest go (a crash would lose them too)
    o.n = ++n; if (!want) { out.push(o); return true; }
    o.rid = ++rid; out.push(o); return new Promise(res => { wait[o.rid] = res; setTimeout(() => { if (wait[o.rid]) { delete wait[o.rid]; res(null); } }, 8000); }); };
  const size = v => { try { return JSON.stringify(v).length; } catch (e) { return 1e9; } };
  const str = (s, m) => typeof s === 'string' && s.length > 0 && s.length <= m;
  const semAdd = e => { const k = e.kind + '@' + (e.place || '-'), s = L.sem[k] || (L.sem[k] = {n: 0, out: 0, sal: 0, first: e.t, last: e.t});
    s.n++; s.out += e.outcome || 0; s.sal = Math.max(s.sal, e.sal || 0); s.last = e.t; };
  const api = {
    get stub() { return stub; }, get dead() { return dead; }, get birth() { return L.birth; }, get born() { return L.born; }, get seal() { return stub ? 'stub (localStorage, not sealed)' : L.seal; },
    get tamper() { return L.tamper; },
    get(k) { const v = L.kv[k]; return v === undefined ? null : v; },
    put(a, b) {
      if (dead) return false;
      if (typeof a === 'string') { if (!str(a, 128) || size(b) > 65536) return false; if (b === null || b === undefined) delete L.kv[a]; else L.kv[a] = b; send({op: 'set', k: a, v: b === undefined ? null : b}); stubSave(); return true; }
      const e = a || {}; if (!str(e.kind, 48) || (e.place != null && !str(String(e.place), 160)) || size(e.val) > 2048) return false;
      const ev = {t: Number.isFinite(e.t) ? e.t : now(), kind: e.kind, place: e.place != null ? String(e.place) : undefined,
        outcome: Number.isFinite(e.outcome) ? Math.max(-1, Math.min(1, e.outcome)) : undefined, emo: Array.isArray(e.emo) && e.emo.length === 3 ? e.emo.map(x => Math.max(-1, Math.min(1, +x || 0))) : undefined,
        sal: Number.isFinite(e.sal) ? Math.max(0, Math.min(1, e.sal)) : undefined, val: e.val};
      L.eps.push(ev); if (L.eps.length > 600) L.eps.splice(0, L.eps.length - 500); semAdd(ev);
      send({op: 'put', ev}); stubSave(); return true; },
    set(k, v) { return api.put(k, v); },
    count(k, c) { if (dead || !str(k, 128)) return false; c = Math.max(1, Math.min(1e6, c | 0 || 1)); L.counts[k] = (L.counts[k] || 0) + c; send({op: 'count', k, n: c}); stubSave(); return true; },
    counts(prefix) { const o = {}; for (const k in L.counts) if (!prefix || k.startsWith(prefix)) o[k] = L.counts[k]; return o; },
    sem(prefix) { const o = {}; for (const k in L.sem) if (!prefix || k.startsWith(prefix)) o[k] = L.sem[k]; return o; },
    recall(q) { q = q || {}; let a = L.eps.filter(e => (!q.kind || e.kind === q.kind) && (!q.place || e.place === q.place)); a = a.slice().reverse(); return a.slice(0, q.recent || 32); },
    query(q) { return stub ? Promise.resolve(api.recall(q)) : send({op: 'query', q: q || {}}, true).then(r => r && r.ok ? r : null); },
    consolidate() { return stub ? Promise.resolve(null) : send({op: 'consolidate'}, true); },
    die() { const p = stub ? Promise.resolve({ok: true, dead: true}) : send({op: 'die', confirm: 'die'}, true);
      return p.then(r => { if (r && r.dead) { dead = true; L.kv = {}; L.sem = {}; L.counts = {}; L.eps = []; try { localStorage.removeItem(STUBK); } catch (e) {} } return r; }); },
    stats() { return {stub, dead, birth: L.birth, eps: L.eps.length, sem: Object.keys(L.sem).length, kv: Object.keys(L.kv).length, counts: Object.keys(L.counts).length, queued: out.length}; },
  };
  window.__lifeIn = msgs => { for (const m of msgs || []) { if (m && m.dead) dead = true; const w = m && wait[m.rid]; if (w) { delete wait[m.rid]; w(m); } } };
  window.__life = api;
})();
