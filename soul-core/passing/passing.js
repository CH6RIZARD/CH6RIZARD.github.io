// PASSING: how bodies on one line get by each other. One rule, no host: no DOM, no three.js, no kernel names, no clock of its own. Classic script (globalThis.PASSING) and node.
//
// A body has a footprint: l and r (how far he is really drawn left and right of his own line) and a depth lane (0 = front, -1 = one body's depth further back). In the middle of a step
// from one lane to the other he takes up both. Two bodies are clear of each other when their widths do not meet along the line OR they are in different lanes. Two things never happen:
//   A. nobody walks into the width of one who is in his lane: he stops a hand's width short;
//   B. nobody steps into a lane where somebody is, or will be before the step is done.
// The rest is manners, so that the two above are hardly ever needed:
//   1. Exactly one yields. Who walks yields to who does not. Of two walkers toward each other the pair rule says who: the same answer on both sides, changing by the minute, so nobody is
//      always the one. Overtaking: the faster one behind goes round. A choice once told on the bus stands until they are clear.
//   2. He begins his step back so early that it is done before the widths meet, and does not stop for it. The other walks on as if alone.
//      Who should yield and has no place to come back to the front behind the other says so on the bus (r 'no'): then the other one yields, at once.
//   3. A stretch of the back lane belongs to one direction at a time; told on the bus, the earlier one has it.
//   4. No way (no lane here, taken, nowhere to come back to the front): he stops short, looks at him, waits as long as his patience lasts, then gives this way up: back is true once, and
//      blocked(d, x) keeps it shut for a while. He never leans on anybody and never tries the same way again at once.
//   5. Back to the front as soon as there is room. He does not end his walk behind somebody: land / shift say where he can.
// P = PASSING.create({id, rand}); out = P.step(me, others, now): every frame; all limits are distances and times, never a number of frames, so late frames change nothing.
//   me     {x, v, d: way he wants to go (-1, 0, 1), goal: x | null, l, r, speed: his cruise px/s, lane: as drawn now, x1, x2: floor ends, depth: this floor has a back lane}
//   others [{id, x, v, l, r, lane, goal: x | null, rest: he does not walk, age: s since this was true, pass: his own P's out.bus}]: only those on the same floor
//   out    {lane: 0 | -1 where he should be, stop: x he may not pass now | null, k: 0..1 on his speed, ph: free | go | yield | wait, who, face: x to look at | null, back,
//           land: his goal lies inside somebody, this place is free | null, shift: he stands behind somebody, walk there | null, bus: put this on the bus, always}
(G => {
  const STEP = 0.75, GAP = 7, SHUT = 20, NOTICE = 1.2;   // s for a step into the other lane; px of air; s a given-up way stays shut; s a walker waits for one who does not step
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
  const first = (a, b, now) => (hash((a < b ? a + '|' + b : b + '|' + a) + Math.floor(now / 60)) & 1) === (a < b ? 1 : 0);   // now: s of a clock both share
  function create({ id, rand = Math.random }) {
    let E = null, shut = [], lane = 0, bus = null, held = null; const n = { met: 0, yield: 0, go: 0, wait: 0, back: 0, step: 0 }, log = [];
    const tell = (now, ev, who) => { n[ev] = (n[ev] || 0) + 1; log.push([+now.toFixed(1), ev, who]); if (log.length > 60) log.shift(); };
    const at = (o, dt = 0) => o.x + (o.rest ? 0 : (o.v || 0) * (Math.min(o.age || 0, 0.6) + dt));                      // where he is by now, or dt later
    const width = (me, o, side) => (side > 0 ? me.r : me.l) + (side > 0 ? o.l : o.r);                                    // my half toward him and his toward me
    const way = o => o.rest || o.goal == null || Math.abs(o.goal - at(o)) < 2 ? 0 : Math.sign(o.goal - at(o));
    const inF = o => (o.lane || 0) > -0.8 || !!o.pass && o.pass.lane === 0, inB = o => (o.lane || 0) < -0.2 || !!o.pass && o.pass.lane === -1;   // lanes he takes up: now, and where he is stepping to
    const inZ = (o, z) => z ? inB(o) : inF(o);
    const blocked = (d, x, now) => shut.some(s => now < s.until && s.d === d && (x - s.x) * d > 0);
    function step(me, others, now) {
      const d = me.d, out = { lane, stop: null, k: 1, ph: 'free', who: null, face: null, back: false, land: null, shift: null, bus: null };
      shut = shut.filter(s => now < s.until && others.some(o => o.id === s.id && Math.abs(at(o) - s.ox) < 90));          // he has gone from there: the way is open again
      const free = (z, x, skip) => !others.some(o => { if (o.id === skip || !inZ(o, z)) return false; const ox = at(o); return Math.abs(ox - x) < width(me, o, ox >= x ? 1 : -1) + GAP; });
      const may = z => !others.some(o => { if (!inZ(o, z)) return false; for (let i = 0; i <= 4; i++) { const s = i * STEP / 4, ox = at(o, s), x = me.x + d * Math.min(Math.abs(me.v || 0) + 10, me.speed) * s; if (Math.abs(ox - x) < width(me, o, ox >= x ? 1 : -1) + 3) return true; } return false; });
      const near = x => { const ok = q => q - me.l >= me.x1 && q + me.r <= me.x2 && free(0, q, null); for (let i = 0; i < 90; i++) for (const s of d < 0 ? [-1, 1] : [1, -1]) { const q = x + s * i * 12; if (ok(q)) return q; } return null; };
      const stopAt = s => { if (out.stop == null || (out.stop - s) * d > 0) out.stop = s; };
      let span = null, want = lane, stuckBy = null;
      if (d) {
        // THE NEXT ONE HE HAS TO GET BY
        let hit = null, nd = 1e9;
        for (const o of others) {
          const ox = at(o), W = width(me, o, d), e = (ox - me.x) * d, w = way(o), mine = E && E.id === o.id;
          if (e < -W - GAP) continue;                                                                       // behind him already
          const coming = w === -d, claim = o.pass && o.pass.w === id && o.pass.r === 'yield', side = !(inF(o) && lane === 0 || inB(o) && lane === -1);
          if (!mine && !coming && (e < 0 || claim || side && e < W)) continue;                              // beside me, or going round me: he sees to it
          if (me.goal != null && (me.goal - ox) * d < -(W + GAP - 2) && !(coming && (o.goal - me.goal) * d < W)) continue;   // I stop before him and he does not come to me
          if (w === d && Math.abs(o.v || 0) > 0.8 * me.speed) continue;                                     // he goes my way as fast as I do: behind him, at his pace
          if (e < nd) { nd = e; hit = { o, ox, W, e, coming }; }
        }
        if (E && (!hit || hit.o.id !== E.id)) E = null;
        if (hit) {
          const { o, ox, W, e, coming } = hit, dist = e - W, his = o.pass && o.pass.w === id && o.pass.r !== 'free' ? o.pass : null, hold = ox - d * (W + GAP);
          const close = Math.max(24, me.speed + (coming ? Math.abs(o.v || 0) : -Math.max(0, (o.v || 0) * d)));
          if (!E && dist < close * (STEP + 0.8) + 50) { E = { id: o.id, at: now, role: null, dead: null, pat: 1.4 + 1.9 * rand() }; n.met++; }
          if (E) {
            let role = !coming || his && his.r === 'no' ? 'yield' : E.role || (his ? (his.r === 'go' ? 'yield' : 'go') : first(id, o.id, now) ? 'go' : 'yield');
            E.no = false; if (coming && his && his.r === role && E.role) role = his.at < E.at - 0.02 ? (his.r === 'go' ? 'yield' : 'go') : his.at > E.at + 0.02 ? role : first(id, o.id, now) ? 'go' : 'yield';   // both chose the same: the earlier word stands
            if (role !== E.role) { E.role = role; E.at = now; E.dead = null; tell(now, role, o.id); }
            out.who = o.id; out.ph = role;
            if (role === 'go') want = lane === -1 && !inB(o) ? -1 : lane === -1 ? -1 : 0;
            else {
              let land = null; const from = ox + d * (width(me, o, -d) + GAP), end = d > 0 ? me.x2 - me.r : me.x1 + me.l;   // where he can come back to the front: the first gap behind him, before the floor ends
              for (let x = from, i = 0; (end - x) * d >= 0 && i < 80; x += d * 12, i++) if (free(0, x, coming ? o.id : null)) { land = x; break; }
              const lo = Math.min(me.x, land ?? me.x) - me.l, hi = Math.max(me.x, land ?? me.x) + me.r;
              const taken = others.some(q => { if (q.id === o.id || way(q) === d && (at(q) - me.x) * d > 0) return false; const P = q.pass, has = P && P.lo != null;
                if (has ? !(P.lo < hi && P.hi > lo) : !(inB(q) && at(q) + q.r > lo && at(q) - q.l < hi)) return false; return !has || inB(q) && lane === 0 || (Math.abs(P.at - E.at) > 0.02 ? P.at < E.at : !first(id, q.id, now)); });
              const side = lane === -1 && !inB(o);
              if (side || me.depth && land != null && !taken) {
                E.dead = null; span = [lo, hi]; want = dist > close * STEP + 45 ? lane : -1;                // early enough, not earlier
                if (land != null && me.goal != null && (me.goal - land) * d < 0 && (me.goal - hold) * d > 0) out.land = land;
              } else { E.no = land == null; want = lane; stopAt(hold); if (dist < 45) { out.ph = 'wait'; out.face = ox; stuckBy = { o, ox, hold, pat: E.pat * (taken ? 2 : 1) }; } }
            }
          }
        }
      } else E = null;
      if (!E && lane === -1) want = 0;                                                                      // nobody to get by: to the front (rule B says when)
      if (want !== lane && may(want)) { lane = want; n.step++; }
      // A: into nobody who is in a lane I take up (the one I am in, the one I step to)
      if (d) for (const o of others) { const ox = at(o), W = width(me, o, d), e = (ox - me.x) * d; if (e <= 0 || e > W + GAP + me.speed * 0.6) continue;
        if (!(inF(o) && (me.lane > -0.8 || lane === 0) || inB(o) && (me.lane < -0.2 || lane === -1))) continue;
        const hold = ox - d * (W + GAP); if (me.goal != null && (me.goal - hold) * d <= 0) continue; stopAt(hold); if ((hold - me.x) * d < 12 && !stuckBy && (way(o) !== d || Math.abs(o.v || 0) < 8)) stuckBy = { o, ox, hold, pat: E && E.id === o.id && E.role === 'go' ? NOTICE : 1.4 + (E ? E.pat * 0.6 : 1) }; }
      if (stuckBy && (stuckBy.hold - me.x) * d < 14) {
        if (!held || held.id !== stuckBy.o.id || held.d !== d) { held = { id: stuckBy.o.id, d, at: now }; tell(now, 'wait', held.id); }
        out.face = stuckBy.ox; if (now - held.at > stuckBy.pat) {
          if (E && E.id === held.id && E.role === 'go') { E.role = 'yield'; E.at = now; held.at = now; tell(now, 'yield', held.id); }   // he does not step: then I do
          else { out.back = true; tell(now, 'back', held.id); shut.push({ d, x: stuckBy.hold - d * 2, ox: stuckBy.ox, id: held.id, until: now + SHUT * (0.8 + 0.5 * rand()) }); E = null; held = null; } }
      } else if (!stuckBy) held = null;
      if (me.goal != null && out.land == null && Math.abs(me.goal - me.x) < 260 && others.some(o => !way(o) && Math.abs(at(o) - me.goal) < width(me, o, at(o) >= me.goal ? 1 : -1) + GAP - 1)) out.land = near(me.goal);   // somebody has settled on the place he was going to
      if (!d && !free(0, me.x, null) && others.some(o => !way(o) && Math.abs(at(o) - me.x) < width(me, o, at(o) >= me.x ? 1 : -1) - 3 && (lane === -1 || !(first(id, o.id, 0))))) { const q = near(me.x); if (q != null && Math.abs(q - me.x) > 4) out.shift = q; }   // standing in or behind another who stands: one of the two walks off
      if (out.stop != null) out.k = Math.max(0, Math.min(1, (out.stop - me.x) * d / Math.max(12, me.speed * 0.35)));
      out.lane = lane; out.bus = bus = { w: E ? E.id : null, r: E && (E.no ? 'no' : E.role) || 'free', at: E ? E.at : 0, lane, lo: span ? Math.round(span[0]) : null, hi: span ? Math.round(span[1]) : null };
      return out;
    }
    return { step, blocked, get lane() { return lane; }, get with() { return E && E.id; }, get role() { return E && E.role; }, get bus() { return bus; }, n, log };
  }
  const ease = (from, to, dt) => { const s = dt / STEP; return Math.abs(to - from) <= s ? to : from + Math.sign(to - from) * s; };   // a lane change is a step of STEP seconds at an even pace; draw it with look(lane)
  const look = z => { const u = Math.min(1, Math.max(0, -z)), s = u * u * (3 - 2 * u); return { up: 0.105 * s, scale: 1 - 0.1 * s }; };   // feet higher by up * body height, body smaller by scale; the back one is drawn BEHIND the front one
  const API = { create, ease, look, first, STEP, GAP };
  G.PASSING = API; if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof globalThis === 'object' ? globalThis : this);
