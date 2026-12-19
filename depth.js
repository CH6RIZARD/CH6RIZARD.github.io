// The agents' hidden depth (Fez-style): the page stays flat and untouched; Hugo and the dove carry a lane z the page never sees.
// Three lanes, LittleBigPlanet-style: -1 behind the content, 0 on it, +1 in front. Collision stays flat 2D; z only decides
// the agents' own draw order, occlusion, scale, shadow and scroll parallax. w is the scroll phase of the section an agent
// is in, and it decides which lanes exist there right now (depth shows up while you scroll through a part of the page).
// READ-ONLY on the page: this file may read the DOM, never write a style or attribute to a page element.
// Loaded as a classic script before the agents (window.DEPTH); node requires it for its self-test (depth.test.js).
(G => {
  const DOM = typeof document !== 'undefined';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Nearest ancestor that clips its content (overflow other than visible): a phone carousel, a scroll box. memo: Map per scan.
  function clipOf(node, memo) {
    const path = []; let p = node.parentElement, c = null;
    for (; p && p.tagName !== 'BODY' && p.tagName !== 'HTML'; p = p.parentElement) {
      if (memo.has(p)) { c = memo.get(p); break; }
      path.push(p);
      const cs = getComputedStyle(p);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { c = p; break; }
    }
    for (const q of path) memo.set(q, c);
    return c;
  }

  // ---------------------------------------------------------------- lanes, scale, w
  const SCALE = { '-1': 0.85, 0: 1, 1: 1.15 };   // starting values from the report; no shipped game publishes its own
  const scaleOf = z => z < 0 ? 1 + (SCALE[-1] - 1) * -z : 1 + (SCALE[1] - 1) * z;   // z eases between lanes during a hop
  const W_RANGE = { '-1': [0.15, 0.85], 1: [0.3, 0.7] };   // a section's back lane exists through most of its pass, the front lane mid-pass only
  // w: how far the visitor has scrolled through this section, 0 (its top just entering at the bottom) .. 1 (its bottom leaving at the top)
  const phase = (sec, scrollY, vh) => clamp((scrollY + vh - sec.top) / (sec.h + vh), 0, 1);
  const lanesFor = (w, opts = {}) => [-1, 0, 1].filter(z => z === 0 || (!(z > 0 && opts.noFront) && w >= W_RANGE[z][0] && w <= W_RANGE[z][1]));
  const sectionAt = (secs, y) => { let s = null; for (const q of secs) if (y >= q.top && y < q.top + q.h) s = q; return s; };

  // ---------------------------------------------------------------- occlusion
  // Lines of text in one block merge into one slab (gaps under ~10px), so a figure behind a paragraph is hidden by the
  // paragraph, not sliced into strips between its lines.
  function merge(rects, gap = 10) {
    const out = [];
    for (const q of [...rects].sort((a, b) => a.t - b.t || a.l - b.l)) {
      const m = out.find(o => q.t <= o.b + gap && q.b >= o.t - gap && q.l < o.r + gap && q.r > o.l - gap);
      if (m) { m.l = Math.min(m.l, q.l); m.t = Math.min(m.t, q.t); m.r = Math.max(m.r, q.r); m.b = Math.max(m.b, q.b); }
      else out.push({ l: q.l, t: q.t, r: q.r, b: q.b });
    }
    return out;
  }
  // The cards in front of an agent at lane z whose box (page coords) they overlap: boxes on the content plane hide lane -1 only.
  // Text never occludes (he passes behind words unhidden); nothing hides lane +1 but the sticky nav, above the agents' layer.
  // The agents draw these as depth-only quads in their own renderers: a clip-path on a composited WebGL canvas rasterises as an
  // opaque box on WebKit and some Android GPUs (the owner's "dark box").
  const overlaps = (q, box) => q.r > box.l && q.l < box.r && q.b > box.t && q.t < box.b;
  function occluders(box, z, scene = D.scene) {
    if (z >= -0.5 || !scene) return [];
    return scene.cards.filter(q => overlaps(q, box));
  }
  // Lane-0 supports (what a reader accepts as a platform): boxes (cards, images, frames), rules of 2px or more, and the big
  // headings (h1/h2, or 28px+ type). Body text, captions, labels, list items and hairlines are never a floor (ink only).
  const support = q => !!(q.card || q.bt >= 2 || (q.text && (q.heading || q.fontSize >= 28)));

  // ---------------------------------------------------------------- the graph (walk, fall, jump, depth links) and A*
  // Nodes sit at platform ends and along wide platforms, per lane. Lane 0 walks only on supports and collides with ink;
  // lane -1 walks supports and seams (the hairlines: where a back-lane floor meets the content plane) and ignores ink, because
  // there he is behind the words. Depth links step between lanes where both exist. The graph is never more permissive than his
  // body: every walk edge is sampled with the same clear() test the body uses.
  // opts: { half, reach, vh, clear(x, y, z) -> bool, lanes(y) -> [z...], seed: [[floor, x, z]...] extra nodes, rnd() 0..1 and jitter for cost jitter }
  function buildGraph(floors, seams, o) {
    const half = o.half || 26, reach = o.reach || 330, rnd = o.rnd || Math.random, J = o.jitter ?? 0.15;
    const nodes = [], byKey = new Map(), edges = new Map();
    const jit = () => 1 + J * (rnd() - 0.5) * 2;
    const node = (f, x, z) => { x = Math.round(clamp(x, f.x1 + half, f.x2 - half)); const k = `${z}:${floors.includes(f) ? 'f' + floors.indexOf(f) : 's' + seams.indexOf(f)}:${x}`;
      let n = byKey.get(k); if (!n) { n = { id: nodes.length, f, x, y: f.y, z, seam: !floors.includes(f) }; nodes.push(n); byKey.set(k, n); edges.set(n.id, []); } return n; };
    const link = (a, b, c, kind) => { if (a !== b) edges.get(a.id).push({ to: b.id, c: c * jit(), kind }); };
    const lanesAt = y => (o.lanes ? o.lanes(y) : [0]);
    const plat = [...floors.map(f => [f, false]), ...seams.map(f => [f, true])].filter(([f]) => f.x2 - f.x1 >= 2 * half + 4);
    for (const [f, seam] of plat) for (const z of lanesAt(f.y)) {
      if (z === 1 || (seam && z === 0)) continue;   // seams are back-lane floors only; Hugo's front lane is a depth state, not a route (it would cover words)
      const n = Math.max(1, Math.ceil((f.x2 - f.x1) / 160));
      for (let i = 0; i <= n; i++) node(f, f.x1 + half + (f.x2 - f.x1 - 2 * half) * i / n, z);
    }
    for (const [f, x, z] of o.seed || []) if (f.x2 - f.x1 >= 2 * half + 4) node(f, x, z);   // where he stands and where he is going
    // the ends of a card transit (below): lane 0 and -1 nodes just before and just past each card, on the floors that pass it
    const H = o.h || 150;
    for (const c of o.cards || []) for (const [f, seam] of plat) if (!seam && f.y > c.t - reach && f.y <= c.b + H && lanesAt(f.y).includes(-1))
      for (const x of [c.l - half - 6, c.r + half + 6]) if (x - half >= f.x1 && x + half <= f.x2) { node(f, x, 0); node(f, x, -1); }
    // fall and jump links from each end and each sample point, in the same lane
    for (const a of [...nodes]) {
      for (const [f] of plat) {
        if (f === a.f || a.x < f.x1 + half || a.x > f.x2 - half) continue;
        const seam = seams.includes(f); if (seam && a.z === 0) continue;
        if (!lanesAt(f.y).includes(a.z)) continue;
        const dy = f.y - a.y;
        if (dy > 4 && dy < 1.5 * (o.vh || 900)) link(a, node(f, a.x, a.z), 20 + dy * 0.3, 'fall');
        else if (dy < -4 && -dy <= reach) link(a, node(f, a.x, a.z), 40 + -dy * 1.5, 'jump');
      }
      // stepping off an end: the first platform below just past the edge
      for (const dir of [-1, 1]) {
        if (Math.abs(a.x - (dir < 0 ? a.f.x1 + half : a.f.x2 - half)) > 1) continue;
        const x = dir < 0 ? a.f.x1 - 6 : a.f.x2 + 6; let best = null;
        for (const [f] of plat) if (f !== a.f && f.y > a.y + 2 && x - half >= f.x1 && x + half <= f.x2 && !(seams.includes(f) && a.z === 0) && (!best || f.y < best.y)) best = f;
        if (best && lanesAt(best.y).includes(a.z)) link(a, node(best, x, a.z), 25 + (best.y - a.y) * 0.3, 'fall');
      }
    }
    // walk links between neighbours on one platform, sampled against his body; along a hairline they cost more
    const groups = new Map();
    for (const n of nodes) { const k = n.z + '|' + (n.seam ? 's' : 'f') + (n.seam ? seams : floors).indexOf(n.f); (groups.get(k) || groups.set(k, []).get(k)).push(n); }
    for (const g of groups.values()) {
      g.sort((a, b) => a.x - b.x);
      for (let i = 1; i < g.length; i++) {
        const a = g[i - 1], b = g[i]; let ok = true;
        if (o.clear) for (let x = a.x; x <= b.x && ok; x += 20) ok = o.clear(x, a.y, a.z);
        if (ok) { const c = (b.x - a.x) * (a.seam ? 2.5 : 1); link(a, b, c, 'walk'); link(b, a, c, 'walk'); }
      }
    }
    // depth links: lane 0 <-> -1 at the same spot. Cheap where the way ahead is blocked by a card or words (going behind it is
    // the point), dearer in open space; never on a seam (there is no lane-0 floor there).
    for (const a of nodes) if (a.z === 0) {
      const b = byKey.get(`-1:f${floors.indexOf(a.f)}:${a.x}`); if (!b || (o.clear && !o.clear(a.x, a.y, 0))) continue;   // a hop out needs standing room on the content: no link where words are
      const blocked = o.clear && (!o.clear(a.x + 2 * half, a.y, 0) || !o.clear(a.x - 2 * half, a.y, 0));
      const c = blocked ? 12 : 45; link(a, b, c, 'depth'); link(b, a, c, 'depth');
    }
    const g = { nodes, edges, node, byKey, transits: [] };
    // Card transits (LittleBigPlanet): one authored edge from a lane-0 node just before a card's near edge to one just past its far
    // edge, carried by the back-lane route between them (e.via) that passes behind the card with his body over it. A third of the price
    // of that route, so the router takes it over any way around whenever both ends have standing room.
    const back = e => g.nodes[e.to].z === -1;
    for (const c of o.cards || []) {
      const end = (lo, hi) => nodes.filter(n => n.z === 0 && !n.seam && n.x >= lo && n.x <= hi && (!o.clear || o.clear(n.x, n.y, 0)) && byKey.has(`-1:f${floors.indexOf(n.f)}:${n.x}`))
        .sort((p, q) => Math.abs(p.y - c.b) - Math.abs(q.y - c.b)).slice(0, 3);
      for (const a of end(c.l - 3 * half, c.l - half)) for (const b of end(c.r + half, c.r + 3 * half)) {
        const a1 = byKey.get(`-1:f${floors.indexOf(a.f)}:${a.x}`), b1 = byKey.get(`-1:f${floors.indexOf(b.f)}:${b.x}`);
        const p = astar(g, a1, n => n === b1, n => Math.abs(n.x - b1.x), back); if (!p) continue;
        const behind = p.some((n, i) => i && n.y === p[i - 1].y && n.y > c.t + 20 && n.y < c.b + H && Math.min(n.x, p[i - 1].x) < c.r && Math.max(n.x, p[i - 1].x) > c.l);   // a walk across the card with his body over it
        if (!behind) continue;
        edges.get(a.id).push({ to: b.id, c: p.cost * 0.35, kind: 'transit', via: p }); edges.get(b.id).push({ to: a.id, c: p.cost * 0.35, kind: 'transit', via: [...p].reverse() });
        g.transits.push({ a, b, card: c });
      }
    }
    return g;
  }
  // A* over the graph: from a node to the first node goal(n) accepts. h = straight distance scaled under the cheapest edge rate.
  // ok(e): edges it may use (default all). path.edges: the edges walked, in order (a transit edge carries its back-lane route in .via).
  function astar(g, from, goal, h = () => 0, ok = () => true) {
    const open = [from.id], cost = new Map([[from.id, 0]]), prev = new Map(), est = new Map([[from.id, h(from)]]), done = new Set();
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (est.get(open[i]) < est.get(open[bi])) bi = i;
      const id = open.splice(bi, 1)[0]; if (done.has(id)) continue; done.add(id);
      const n = g.nodes[id];
      if (goal(n)) { const path = [n], es = []; for (let p = id; prev.has(p);) { const { n: q, e } = prev.get(p); p = q.id; path.unshift(q); es.unshift(e); }
        path.cost = cost.get(id); path.edges = es; path.kinds = es.map(e => e.kind); return path; }
      for (const e of g.edges.get(id)) {
        if (!ok(e)) continue;
        const c = cost.get(id) + e.c; if (c >= (cost.get(e.to) ?? Infinity)) continue;
        cost.set(e.to, c); prev.set(e.to, { n, e }); est.set(e.to, c + h(g.nodes[e.to])); open.push(e.to);
      }
    }
    return null;
  }

  // ---------------------------------------------------------------- ink top of a text line
  // A text line's client rect is its font's content area (ascent + descent above and below the baseline); the glyph tops sit
  // fontAscent - glyphAscent below its top. Hugo's feet and the dove's perch go there, never on the empty strip above the letters.
  // Memo per font and sample; measured again once the web fonts have landed (a fallback font's metrics are not the real ones).
  const inkMemo = new Map(); let inkCtx = null;
  function inkInset(el, sample) {
    if (!DOM || !el) return 0;
    const cs = getComputedStyle(el), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, loaded = !document.fonts || document.fonts.status === 'loaded';
    const text = (sample || 'HIkl').replace(/\s+/g, '').slice(0, 24) || 'HIkl', k = font + '|' + text, m0 = inkMemo.get(k);
    if (m0 && (m0.loaded || !loaded)) return m0.px;
    inkCtx = inkCtx || document.createElement('canvas').getContext('2d'); inkCtx.font = font;
    const m = inkCtx.measureText(text), px = Math.max(0, (m.fontBoundingBoxAscent || 0) - (m.actualBoundingBoxAscent || 0));
    inkMemo.set(k, { px, loaded }); return px;
  }
  // ---------------------------------------------------------------- per-character heightmap of a text node
  // One ink top per line is the cap line: over lowercase he floats. inkRuns walks the node character by character: each character's
  // own Range rect gives its advance (kerning, letter-spacing and the line's offset included), canvas measureText its ink top;
  // neighbours whose tops agree within 2 px merge into a run, a space is a gap. Result: per client rect of the node (same index as
  // range.getClientRects()), runs [{x1, x2, top}] relative to that rect's left and top. Memo per node + font + text + element
  // width (a rewrap); measured again once the web fonts land.
  let runMemo = new WeakMap();
  // A character's box top is not its outline: an h is ascender-high only over its stem, a C or an o falls away to both sides, and
  // whoever rests on the box top sits in the air there. So each glyph is drawn once and its ink top read per pixel column:
  // runs [{x1, x2, top}] from the glyph's origin, top measured down from the font's ascent line (as before).
  const colMemo = new Map(); let colCtx = null;
  function glyphCols(font, ch, asc) {
    const k = font + '|' + ch, m0 = colMemo.get(k); if (m0) return m0;
    const mt = inkCtx.measureText(ch), box = [{ x1: 0, x2: mt.width, top: Math.max(0, asc - (mt.actualBoundingBoxAscent || 0)) }]; let out = box;
    try {
      const pad = 12, w = Math.ceil(mt.width) + pad * 2, base = Math.ceil(asc) + 2, h = base + 2;   // down to the baseline: what starts lower holds nobody
      colCtx = colCtx || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      colCtx.canvas.width = w; colCtx.canvas.height = h; colCtx.font = font; colCtx.textBaseline = 'alphabetic'; colCtx.fillStyle = '#000'; colCtx.fillText(ch, pad, base);
      const px = colCtx.getImageData(0, 0, w, h).data, runs = []; let run = null;
      for (let x = 0; x < w; x++) { let y = 0; while (y < h && px[(y * w + x) * 4 + 3] < 110) y++;
        if (y >= h) { run = null; continue; }
        const top = Math.max(0, y - (base - asc));
        if (run && Math.abs(run.t0 - top) < 2) { run.x2 = x + 1 - pad; run.top = Math.min(run.top, top); } else runs.push(run = { x1: x - pad, x2: x + 1 - pad, top, t0: top }); }
      if (runs.length) out = runs.map(u => ({ x1: u.x1, x2: u.x2, top: u.top }));
    } catch (e) { out = box; }
    colMemo.set(k, out); return out;
  }
  // document.fonts.status reads 'loaded' before a web font is even requested, so an early scan can memo the fallback font's tops;
  // when the real fonts land, forget every measurement and make the agents rescan (their resize handlers mark the scene dirty).
  if (DOM && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { inkMemo.clear(); colMemo.clear(); runMemo = new WeakMap(); window.dispatchEvent(new Event('resize')); });
  function inkRuns(el, node) {
    if (!DOM || !el || !node || node.nodeType !== 3) return null;
    if (G.INK && G.INK.runsFor) return G.INK.runsFor(el, node);   // ink.js: the one ink mask (each glyph's own pixels); below: before it has loaded
    const cs = getComputedStyle(el), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, loaded = !document.fonts || document.fonts.status === 'loaded';
    const text = node.textContent, key = font + '|' + text + '|' + Math.round(el.getBoundingClientRect().width), m0 = runMemo.get(node);
    if (m0 && m0.key === key && (m0.loaded || !loaded)) return m0.out;
    inkCtx = inkCtx || document.createElement('canvas').getContext('2d'); inkCtx.font = font;
    const asc = inkCtx.measureText('HIkl').fontBoundingBoxAscent || 0, range = node.ownerDocument.createRange();
    range.selectNodeContents(node); const all = [...range.getClientRects()], lines = []; let L = null, run = null;
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
      if (!L || Math.abs(r.top - L.top) > 2) { lines.push(L = { top: r.top, left: r.left, runs: [] }); run = null; }
      if (/\s/.test(text[i])) { run = null; continue; }
      for (const g of glyphCols(font, text[i], asc)) { const top = g.top, x1 = r.left - L.left + g.x1, x2 = r.left - L.left + g.x2;
        if (run && Math.abs(run.top - top) < 2 && x1 <= run.x2 + 1) { run.x2 = Math.max(run.x2, x2); run.top = Math.min(run.top, top); } else L.runs.push(run = { x1, x2, top }); }
    }
    const out = [];
    for (const l of lines) { const i = all.findIndex(r => Math.abs(r.top - l.top) < 2 && r.left - 1 <= l.left && r.right + 1 >= l.left); if (i >= 0) out[i] = l.runs.map(u => ({ x1: u.x1 + l.left - all[i].left, x2: u.x2 + l.left - all[i].left, top: u.top })); }
    runMemo.set(node, { key, loaded, out }); return out;
  }

  // ---------------------------------------------------------------- the shared scene (page coords), measured, never per frame
  const D = { clipOf, SCALE, scaleOf, W_RANGE, phase, lanesFor, sectionAt, merge, occluders, support, inkInset, inkRuns, buildGraph, astar,
    sections: [], scene: { cards: [], text: [], floors: [], seams: [], at: 0 },
    // Hugo's scan publishes what it measured; the dove reads the same cards and text instead of measuring its own each frame
    publish(s) { D.scene = { cards: s.cards, text: merge(s.text), floors: s.floors, seams: s.seams, at: Date.now() }; },
    // where an agent at page y stands in depth right now: its section, the section's phase w, and the lanes that exist
    at(y, opts) { const sec = sectionAt(D.sections, y); if (!sec || !DOM) return { sec: null, w: 0.5, lanes: [0] };
      const w = phase(sec, scrollY, innerHeight); return { sec, w, lanes: lanesFor(w, opts) }; },
    // a lane change is an event (a hop, never a silent swap): anyone on the page can hear it
    hop(who, from, to, x, y) { if (DOM) dispatchEvent(new CustomEvent('agent:lane', { detail: { who, from, to, x, y } })); G.REL?.ev?.(who, 'lane', null, 0, { from, to }); },
  };
  if (DOM) {
    // sections in page coords, re-measured only when something changes size (and not on an iPhone address-bar wobble)
    let lastW = 0, lastH = 0;
    const measure = () => {
      D.sections = [...document.querySelectorAll('section[id],header[id],footer[id]')].filter(e => !e.parentElement.closest('section[id],header[id],footer[id]'))
        .map(e => { const r = e.getBoundingClientRect(); return { el: e, id: e.id, top: r.top + scrollY, h: r.height }; }).filter(s => s.h > 0).sort((a, b) => a.top - b.top);
      // a part of the page between two sections (the phone project list) belongs to the one above it: every y has a section
      D.sections.forEach((s, i) => { const nx = D.sections[i + 1]; s.h = (nx ? nx.top : document.documentElement.scrollHeight) - s.top; });
      if (D.sections[0]) { D.sections[0].h += D.sections[0].top; D.sections[0].top = 0; }
      lastW = innerWidth; lastH = innerHeight;
    };
    const touch = matchMedia('(pointer:coarse)').matches;
    const onResize = () => { if (touch && innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return; measure(); };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', measure); else measure();
    addEventListener('load', measure); addEventListener('resize', onResize);
    if (G.ResizeObserver) new ResizeObserver(() => measure()).observe(document.body);   // a section grew or shrank: everything below moved
    D.measure = measure;
  }
  G.DEPTH = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
