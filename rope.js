// Hugo's rope (owner 2026-11-16): when he comes back down into view with no edge under his hands (hugo3d climbDown), he comes down a
// rope out of his backpack instead of climbing on air. The rope drops in from the top edge of the view (its anchor is above the frame),
// he lowers himself hand over hand onto the ledge, his feet take his weight, he steadies (and sits, at his birth), tugs it free, gathers
// it hand over hand into a coil in his fist and feeds the coil into the pack through its open mouth.
// Loaded by backpack.js; the pack owns the item state (holding 'rope'), this file owns the line and the chain.
// The line is an SVG path under his canvas, not a mesh: his renderer only draws a box of 2.6 body heights round him, and a rope cut
// off 0.8 of a body above his head would hang from nothing.
// Owner 12-10: no canned beats. Every duration, depth and stroke length is sampled live from a range (J) or read off the state he is in
// (how fast his feet came down, how far the rope lies from his hand), and every step resolves from where it is if he is interrupted.
import * as THREE from 'three';

const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const J = (a, b) => a + (b - a) * Math.random();
const LEAD = 0.3;   // s: the rope falls in before he follows it (its free end must lie still on the ledge before his feet get there)
const HOLD = [[0.15, -0.8, 0.4], [0.1, 0.1, 1]];   // the coil fist at his belly: the pack's own hold pose, where the coil is handed over
const UP = [[0.15, 0.78, 0.55], [0.03, 1, 0.33]];   // a hand up on the rope above him

export function makeCoil(mat) {   // the rope coiled: three loops, as it lies in the pack and in his hand
  const g = new THREE.Group(), m = mat(0x9a7b56);
  for (const y of [-0.16, 0, 0.16]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.085, 5, 12), m); r.rotation.x = Math.PI / 2 + y; r.position.y = y; g.add(r); }
  return g;
}

export function bootRope({ st, armMix, mix, B, feet, aim, handGrip, pack, hand, moving, setHolding, size, persp, canvas }) {
  const K = size / 150, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = svg.appendChild(document.createElementNS(NS, 'path')), hook = svg.appendChild(document.createElementNS(NS, 'path'));
  svg.classList.add('ph-no-capture', 'rr-block');
  svg.setAttribute('aria-hidden', 'true');
  const clip = svg.appendChild(document.createElementNS(NS, 'clipPath')), rim = clip.appendChild(document.createElementNS(NS, 'path')), cid = 'ropeRim' + Math.random().toString(36).slice(2, 7);
  clip.id = cid; rim.setAttribute('clip-rule', 'evenodd');   // going in: inside the pack's body (below its rim) the line is unseen
  Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, width: '1px', height: '1px', overflow: 'visible', pointerEvents: 'none', zIndex: 9997, display: 'none' });   // under his canvas: his hands and body cover it
  Object.assign(path.style, { fill: 'none', stroke: '#9a7b56', strokeWidth: Math.max(1.2, 1.8 * K) + 'px', strokeLinecap: 'round', strokeLinejoin: 'round' });
  Object.assign(hook.style, { fill: 'none', stroke: '#8d8f94', strokeWidth: Math.max(1.3, 1.9 * K) + 'px', strokeLinecap: 'round' });   // the iron hook that held the line above the view: when his tug frees it, what falls is a hook on a rope, not a rope that began in empty space
  canvas.parentNode.insertBefore(svg, canvas);
  // Where the line is hooked on the top bar (hugo3d hookAt: a letter of it, the switch's edge) the hook and the line as far as the bar's lower edge are in front of the bar, he comes from behind it.
  const front = document.createElementNS(NS, 'svg'), fpath = front.appendChild(path.cloneNode()), KH = Math.max(4, 7 * K); front.classList.add('agent-ui', 'ph-no-capture', 'rr-block'); front.setAttribute('aria-hidden', 'true');
  Object.assign(front.style, { position: 'fixed', left: 0, top: 0, width: '100vw', height: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 10001, display: 'none' }); document.body.appendChild(front);
  const barH = () => { const n = document.querySelector('nav[aria-label="Sections"]'); return n ? n.getBoundingClientRect().bottom : 0; };
  const _v = new THREE.Vector3();
  const toPage = v => { const f = persp / (persp - v.z); return { x: v.x * f + innerWidth / 2 + scrollX, y: innerHeight / 2 - v.y * f + scrollY }; };   // the camera's own projection, page px
  const grip = side => { handGrip(side, _v); return toPage(_v); };   // his palm
  const other = () => (hand() === 'R' ? 'L' : 'R');
  const palmOr = () => canvas.style.visibility !== 'hidden' ? grip(hand()) : { x: st.x, y: st.y - size * 0.7 };
  const toss = q => { const top = Math.min(q.y0, R.ay) - size * 0.45, up = Math.sqrt(2 * G * (q.y0 - top)), dn = Math.sqrt(2 * (R.ay - top) / G); q.vy = -up; q.T = up / G + dn; q.vx = (R.ax - q.x0) / q.T; };   // a throw: up past the edge and down onto it
  const _s = new THREE.Vector3(), boneAt = b => toPage(b.getWorldPosition(_s));
  const shoulder = (sd = other()) => boneAt(sd === 'L' ? B.armL : B.armR);   // the reaching arm's shoulder, page px
  const _e = new THREE.Vector3(), _h = new THREE.Vector3();
  const armLen = (sd = other()) => { const L = sd === 'L'; (L ? B.armL : B.armR).getWorldPosition(_s); (L ? B.foreL : B.foreR).getWorldPosition(_e); handGrip(other(), _h); return (_s.distanceTo(_e) + _e.distanceTo(_h)) * persp / (persp - _s.z); };   // shoulder to elbow to palm, its true length in page px (bent or not)
  // The line is a verlet chain in page px (scroll is only the camera): gravity, fixed segment lengths, a tether to the anchor so it never
  // stretches, contact with the ledges' solids, friction where it lies. On the way down he is a heavy point gripped on it at the length he
  // has let out, so his weight pulls the line above him taut and the pendulum that makes is his sway (hx). Once it is free, points held in
  // his hands are pinned to his palms (pin 1: the coil fist, 2: the pulling hand, 3: through the pack's mouth) and the rest stays simulated.
  const G = 1400, SUB = 3, ITER = 24, RAD = Math.max(1, 0.9 * K), WH = 1 / 60;   // px/s2 (hugo3d's page gravity); his inverse mass vs a segment's 1
  let R = null, P = null, dbg = null, last = 0, plantW = 0;
  const end = () => { st.ropeLean = 0; R = null; P = null; dbg = null; plantW = 0; svg.style.display = front.style.display = 'none'; if (hook.parentNode !== svg) svg.appendChild(hook); };
  function finish() { const cb = R && R.cb; end(); if (cb) cb(); }
  function quiet() { const cb = R && R.cb; end(); if (pack.holding === 'rope') setHolding(null); if (cb) cb(); }   // out of sight: put away unseen, so he is free to come back
  function taken() {   // the line that has hung there since the page was drawn (index.html): this very line, node for node
    const q = R.have; if (!q) return null; const n = q.n, F = v => Float64Array.from(v), sx = scrollX, sy = scrollY; q.take();
    return { n, seg: q.rest, x: F(q.x).map(v => v + sx), y: F(q.y).map(v => v + sy), px: F(q.px).map(v => v + sx), py: F(q.py).map(v => v + sy), w: new Float64Array(n + 1).fill(1), on: new Int16Array(n + 1).fill(-1), hit: new Uint8Array(n + 1), pin: new Uint8Array(n + 1), att: new Uint8Array(n + 1), ox: new Float64Array(n + 1), oy: new Float64Array(n + 1), tx: new Float64Array(n + 1), ty: new Float64Array(n + 1), ax: q.ax + sx, ay: q.ay + sy, pinned: true, rest: q.rest, fi: 0, h: null }; }
  function build(ax, ay, fy) {   // the rope as it leaves the pack: a tight zigzag coil just under the anchor, about to fall
    const L = R.th ? Math.hypot(R.ax - ax, R.ay - ay) * 1.06 + size * 1.1 : Math.max(size, fy - ay) + size * (R.hang ? 0 : 0.45), n = Math.max(24, Math.min(R.hang ? 72 : 120, Math.ceil(L / ((R.hang ? 9 : 6) * K)))), seg = L / n, x = new Float64Array(n + 1), y = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) { x[i] = ax + (i % 2 ? 1 : -1) * (0.2 + 0.3 * Math.random()) * seg * (i ? 1 : 0); y[i] = ay + i * seg * 0.1; }   // loose loops, never the same twice: it lands as a heap, not a stack
    if (R.at) { const q = R.at, g = Math.min(n - 1, Math.ceil(Math.hypot(q.x - ax, q.y - ay) / seg)); for (let i = 1; i <= n; i++) { const u = Math.min(1, i / g); x[i] = ax + (q.x - ax) * u + (i % 2 ? 1 : -1) * 0.3; y[i] = ay + (q.y - ay) * u + Math.max(0, i - g) * seg * 0.1; } }   // caught on it in a fall: the line is taut from the hook to his hands, the rest drops from them
    return { n, seg, x, y, px: x.slice(), py: y.slice(), w: new Float64Array(n + 1).fill(1), on: new Int16Array(n + 1).fill(-1), hit: new Uint8Array(n + 1), pin: new Uint8Array(n + 1), att: new Uint8Array(n + 1), ox: new Float64Array(n + 1), oy: new Float64Array(n + 1), tx: new Float64Array(n + 1), ty: new Float64Array(n + 1), ax, ay, pinned: true, rest: seg, fi: 0, h: null };
  }
  const floorsNow = () => { const f = (window.__hugoFloors ? window.__hugoFloors() : []).filter(f => f.support !== false && !f.ground && !f.screen); if (st.climb && st.climb.f && !st.climb.f.screen && !st.climb.f.ground && !f.includes(st.climb.f)) f.push(st.climb.f); return f; };   // only what is drawn carries it: the screen's edge and the page's end are air (12-25: its end lay curled up on empty black)
  // Every ledge is a solid, not a line: a heading is its letters (each run of glyph columns a block from its own ink top down to the
  // line's bottom, so the rope drapes into the dips, hangs between words and rests against a letter's side), a box is its whole
  // rect (top and walls), anything else (the page bottom, a rule) a one-way top.
  const solids = (F, ax, ay) => { const S = [], inside = q => ax > q.l && ax < q.r && ay > q.t && ay < q.b, push = q => { if (q.one || !inside(q)) S.push(q); }; for (const f of F) {
    if (f.runs && f.runs.length) { const b = f.yb ?? f.y + 24 * K; for (const u of f.runs) push({ l: u.x1, r: u.x2, t: u.top, b }); }
    else if (f.bh > 4) push({ l: f.x1, r: f.x2, t: f.y, b: f.y + f.bh });   // a box the line starts inside (taller than the view) is no wall to it
    else S.push({ l: f.x1, r: f.x2, t: f.y, b: f.y, one: true }); } return S; };
  const CAND = [];   // per point: the solids near it in this substep
  function contact(S, i, x, y, px, py, on) {   // push point i out of every solid, through the face it came in by (its last substep position)
    const c = CAND[i]; for (let u = 0; u < c.length; u++) { const j = c[u], s = S[j], l = s.l - RAD, r = s.r + RAD, t = s.t - RAD;
      if (x[i] <= l || x[i] >= r || y[i] <= t) continue;
      if (s.one) { if (py[i] <= t + 1.5 && y[i] < t + 12 * RAD + 8) { y[i] = t; on[i] = j; } continue; }
      const b = s.b + RAD; if (y[i] >= b) continue;
      if (py[i] <= t + 0.5 || y[i] - t < Math.min(1, RAD)) { y[i] = t; on[i] = j; }   // a point within a hair of the top rests on it (a corner holds it, it does not slip down the side)
      else if (px[i] <= l + 0.5) x[i] = l;
      else if (px[i] >= r - 0.5) x[i] = r;
      else if (py[i] >= b - 0.5) y[i] = b;
      else { const m = Math.min(y[i] - t, r - x[i], x[i] - l, b - y[i]); if (m === y[i] - t) { y[i] = t; on[i] = j; } else if (m === r - x[i]) x[i] = r; else if (m === x[i] - l) x[i] = l; else y[i] = b; }
      if (x[i] === l || x[i] === r) on[i] = on[i] >= 0 && on[i] !== j ? on[i] : -2 - j; }   // -2-j: against a solid's side (a point pushed off this solid's top edge to its side no longer rests on its top)
  }
  function heap(n, x, y, w, on, F, hit) {   // rope on rope: what lands on the heap lies on top of it
    const D = 2 * RAD; for (let i = 0; i <= n; i++) for (let j = i + 2; j <= n; j++) {
      const dx = x[j] - x[i], dy = y[j] - y[i]; if (dx > D || dx < -D || dy > D || dy < -D) continue; const d = Math.sqrt(dx * dx + dy * dy) || 1e-3; if (d >= D) continue;
      const wi = w[i], wj = w[j], ws = wi + wj; if (!ws) continue; const c = (D - d) / d / ws; x[i] -= dx * c * wi; y[i] -= dy * c * wi; x[j] += dx * c * wj; y[j] += dy * c * wj; hit[i] = hit[j] = 1; }
  }
  const _c8 = Array.from({ length: 8 }, () => new THREE.Vector3());
  const packRect = () => { if (!pack.corners) return null; let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (const v of pack.corners(_c8)) { const q = toPage(v); l = Math.min(l, q.x); r = Math.max(r, q.x); t = Math.min(t, q.y); b = Math.max(b, q.y); } return { l, r, t, b }; };   // the pack's outline on the page
  const pinAt = k => (k === 1 ? R.cp : k === 2 ? R.pp : R.mp);   // where a pinned point is held this frame
  function step(h, F, hold, steer) {   // one substep: integrate, then project lengths, tether, his grip and hands, contact
    const { n, x, y, px, py, w, on, hit, pin, att } = P, H = P.h, rl_ = R.ph === 'reel' && R.rl && R.rl.v ? R.rl : null; hit.fill(0);   // rl_: what still hangs above him comes down as fast as he hauls it in, not on his head
    for (let i = 0; i <= n; i++) { on[i] = -1; if (!w[i]) continue; const wd = rl_ ? 0.95 : R.ph === 'tug' ? 0.98 : 0.998, vx = (x[i] - px[i]) * wd; let vy = (y[i] - py[i]) * (y[i] < py[i] ? wd : 0.998); if (rl_ && i < rl_.fA && R.cp && y[i] < R.cp.y) vy = Math.min(vy, rl_.v * h); if (rl_ && i > rl_.fT && R.cp && y[i] < R.cp.y + 0.15 * size) { vy = Math.max(vy, 0); } px[i] = x[i]; py[i] = y[i]; x[i] += vx; y[i] += vy + G * h * h; on[i] = -1; }
    if (H && !hold) { const vx = (H.x - H.px) * (H.calm ? 0.9 : 0.999), vy = (H.y - H.py) * 0.999; H.px = H.x; H.py = H.y; H.x += vx + steer * h * h; H.y += vy + G * h * h; }
    const ka = 1 - Math.exp(-h * 30), vcap = size * 3.2 * h;   // a hand closing on the line: the point comes into the palm at a hand's speed (~3 body heights/s at most), it does not teleport there
    for (let i = 0; i <= n; i++) if (att[i] && !pin[i]) { const q = att[i] === 3 ? R.mp : R.pp; if (q) { let dx = (q.x - x[i]) * ka, dy = (q.y - y[i]) * ka; const d = Math.sqrt(dx * dx + dy * dy); if (d > vcap) { dx *= vcap / d; dy *= vcap / d; } x[i] += dx; y[i] += dy; } }
    let free = 0; for (let i = 0; i <= n; i++) if (w[i]) free++;
    const nr = Math.max(24, 6 * P.rest); for (let i = 0; i <= n; i++) { const c = CAND[i] ||= []; c.length = 0; if (w[i]) for (let j = 0; j < F.length; j++) { const q = F[j]; if (x[i] > q.l - nr && x[i] < q.r + nr && y[i] > q.t - nr && y[i] < q.b + nr + 16) c.push(j); } }
    const its = R.ph === 'down' || R.ph === 'tug' ? ITER : free > n / 2 ? 16 : 10;   // in his hands most of the line is held: fewer passes hold the rest as well
    for (let it = 0; it < its; it++) {
      for (let i = 0; i <= n; i++) if (pin[i]) { const q = pinAt(pin[i]); if (q) { x[i] = px[i] = q.x + P.ox[i]; y[i] = py[i] = q.y + P.oy[i]; } }
      for (let i = 0; i < n; i++) {   // segment lengths
        const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.sqrt(dx * dx + dy * dy), ws = w[i] + w[i + 1]; if (d < 1e-6 || !ws) continue;
        const c = (d - P.rest) / d / ws; x[i] += dx * c * w[i]; y[i] += dy * c * w[i]; x[i + 1] -= dx * c * w[i + 1]; y[i + 1] -= dy * c * w[i + 1]; }
      if (P.pinned) for (let i = 1; i <= n; i++) { const dx = x[i] - P.ax, dy = y[i] - P.ay, d = Math.sqrt(dx * dx + dy * dy), l = i * P.rest; if (d > l) { x[i] = P.ax + dx * l / d; y[i] = P.ay + dy * l / d; } }   // never longer than the line
      if (H) {
        if (hold) { H.x = H.px = hold.x; H.y = H.py = hold.y; }   // his hand holds it, the rope does not move him
        else if (P.pinned) { const l = P.fi * P.rest, dx = H.x - P.ax, dy = H.y - P.ay, d = Math.sqrt(dx * dx + dy * dy); if (d > l) { H.x = P.ax + dx * l / d; H.y = P.ay + dy * l / d; } }   // his weight on the line he has let out
        const g = Math.min(n - 1, Math.floor(P.fi)), u = Math.min(1, P.fi - g), wh = hold ? 0 : WH, a = (1 - u) * w[g], b = u * w[g + 1], ws = wh + (1 - u) * a + u * b;
        if (ws > 0) { const kx = (H.x - (x[g] * (1 - u) + x[g + 1] * u)) / ws, ky = (H.y - (y[g] * (1 - u) + y[g + 1] * u)) / ws; H.x -= wh * kx; H.y -= wh * ky; x[g] += a * kx; y[g] += a * ky; x[g + 1] += b * kx; y[g + 1] += b * ky; }   // his grip: the point on the line at the length let out, moved by both
      }
      if (it % 3 === 2 && free && P.lies) heap(n, x, y, w, on, F, hit);   // hanging free there is no heap to lie on
      for (let i = 0; i <= n; i++) if (w[i]) contact(F, i, x, y, px, py, on);   // never inside a letter or a box: over it, beside it or under it
    }
    P.lies = false; for (let i = 0; i <= n; i++) if (on[i] >= 0) { P.lies = true; break; }
    for (let i = 0; i <= n; i++) if (w[i] && on[i] >= 0) { const t = F[on[i]].t - RAD; if (y[i] > t) y[i] = t; }   // what rests on a top is on it, not in it (a neighbouring solid's push in the same pass can leave it a hair under)
    for (let i = 0; i <= n; i++) { const j = on[i]; if (j >= 0 || (hit[i] && (on[i - 1] >= 0 || on[i + 1] >= 0))) { px[i] += (x[i] - px[i]) * 0.6; if (py[i] < y[i]) py[i] = y[i]; } else if (j < -1) py[i] += (y[i] - py[i]) * 0.3; }   // friction where it lies (on a top or on the heap): no slide, no bounce; along a side it drags
  }
  const setPin = (i, k) => { if (i == null || i < 0 || i > P.n) return; P.pin[i] = k; P.w[i] = k ? 0 : 1; if (k) P.att[i] = 0; else { P.px[i] = P.x[i]; P.py[i] = P.y[i]; } };
  function toReel(now) {   // free at the top: the fist that held it keeps the point it held; the rest falls and is gathered from there
    P.pinned = false; P.h = null; R.ph = 'reel'; R.t0 = now; const g = Math.max(0, Math.min(P.n, Math.round(P.fi)));
    P.w[0] = 1; setPin(g, 1); P.ox[g] = P.oy[g] = P.tx[g] = P.ty[g] = 0; R.rl = { fA: g, fT: g, s: null, next: now + J(0.05, 0.2), coiled: 0, strokes: [], k: 0, lr: Math.min(size * J(0.075, 0.095), Math.max(4 * K, P.n * P.rest / 2 / (2 * Math.PI * 3.2))), tilt: J(-0.25, 0.25), side: Math.random() < 0.5 ? -1 : 1 };
  }
  function loopAt(rl, j) {   // where coil ordinal j lies, relative to the fist: loops hanging from it, each a little larger and turned than the last (a real coil, never two alike)
    const per = Math.max(6, Math.round(2 * Math.PI * rl.lr / P.rest)), L = Math.floor(j / per), th = 2 * Math.PI * (j % per) / per, r = rl.lr * (1 + 0.05 * Math.min(L, 3)), a = rl.tilt + 0.18 * Math.sin(L * 2.1 + rl.tilt * 7);
    const lx = rl.side * r * Math.sin(th) * 0.8, ly = r * (1 - Math.cos(th)); return [lx * Math.cos(a) - ly * Math.sin(a), lx * Math.sin(a) + ly * Math.cos(a)];
  }
  function coil(rl, i) {   // point i joins the coil in his fist: it keeps where it is now, then lays itself onto its loop
    if (i == null || i < 0 || i > P.n || P.pin[i] === 1) return; const q = R.cp; setPin(i, 1); P.ox[i] = P.x[i] - q.x; P.oy[i] = P.y[i] - q.y; const [tx, ty] = loopAt(rl, rl.k++); P.tx[i] = tx; P.ty[i] = ty;
  }
  const coiledAll = () => { for (let i = 0; i <= P.n; i++) if (P.pin[i] !== 1 || Math.hypot(P.ox[i] - P.tx[i], P.oy[i] - P.ty[i]) > 1.5) return false; return true; };   // every point on its loop: the coil is made
  function toStow(now) {   // the coil goes to the hand on our side first (a pass between his hands at his belly), so the feed into the pack is seen, not done behind him
    if (pack.setHand && R.cp) { handGrip('L', _v); const zl = _v.z; handGrip('R', _v); const near = zl > _v.z ? 'L' : 'R';
      if (near !== hand()) { const o = R.cp; pack.setHand(near); const q = grip(hand()); for (let i = 0; i <= P.n; i++) if (P.pin[i] === 1) { P.ox[i] += o.x - q.x; P.oy[i] += o.y - q.y; } R.cp = q; } }
    R.ph = 'stow'; R.t0 = now; R.fd = { i: 0, left: Math.round(J(2.6, 3.8)), s: null, st: 'swing', t0: now, at: [], lift: J(0.04, 0.07) * size, depth: J(0.15, 0.21) * size, cx: 0, cy: 0 }; }
  function stroke(now, palm, hs) {   // one pull of hand over hand: reach out along the line, close on it, pull it back to the fist, hand it over
    const rl = R.rl, s = rl.s, n = P.n;
    { const v = Math.max(n / 1.8, 3 * size / P.rest) * sm((now - R.t0) / 0.25); rl.v = v * P.rest; rl.acc = (rl.acc || 0) + (now - (rl.al ?? now)) * v; rl.al = now; }   // a long line runs in through his fist as he hauls: all of it in under two seconds
    for (; rl.acc >= 1; rl.acc--) { const a = rl.fA, b = n - rl.fT; if (a <= 0 && b <= 0) { rl.acc = 0; rl.s = null; break; } if (a > b) coil(rl, --rl.fA); else coil(rl, ++rl.fT); }
    if (s) { if (s.onT != null) s.iT = Math.max(s.iT ?? 0, s.onT = Math.min(n, Math.max(s.onT, rl.fT + 1))); if (s.onA != null) s.iA = Math.min(s.iA ?? n, s.onA = Math.max(0, Math.min(s.onA, rl.fA - 1))); }   // his free hand is always ahead of what has run in
    if (!s) {
      if (rl.fA <= 0 && rl.fT >= n) { for (let i = 0; i <= n; i++) if (P.pin[i] !== 1) coil(rl, i); if (!rl.doneAt) rl.doneAt = now + J(0.15, 0.3); if (now >= rl.doneAt && coiledAll()) toStow(now); return; }   // the last bight in: he holds the made coil a beat before it goes in
      if (now < rl.next || (R.pz || 0) > 0.5) return;   // somebody has come close and has his eyes: his hands wait
      const TL = Math.max(2, Math.floor(0.22 * size / P.rest)), tail = (f, dir, e) => { if ((e - f) * dir > TL) return false; for (let i = f + dir; (i - e) * dir <= 0; i += dir) if (Math.hypot(P.x[i] - R.cp.x, P.y[i] - R.cp.y) > (TL + 0.5) * P.rest) return false; return true; };   // the end of a strand already dangles from the fist
      { let took = false; if (rl.fT < n && tail(rl.fT, 1, n)) { for (let i = rl.fT + 1; i <= n; i++) coil(rl, i); rl.fT = n; took = true; } if (rl.fA > 0 && tail(rl.fA, -1, 0)) { for (let i = rl.fA - 1; i >= 0; i--) coil(rl, i); rl.fA = 0; took = true; }
        if (took) { rl.next = now + J(0.08, 0.2); return; } }   // his fingers fold it into the coil, no reach for it
      // He runs his free hand out along the line: it meets the line at the fist, then slides out toward the point he means to take (the furthest
      // one his arm can get to, a loop's length at most) with the line running through his fingers. What is in his palm when it stops is what he
      // closes on, so he never takes the line where his hand is not. Out of reach, the line he has in his fingers comes up with the hand.
      const sh = shoulder(), AL = armLen(), m0 = Math.max(2, Math.round(size * J(0.95, 1.35) / P.rest)), lim = AL * J(0.8, 0.9), run = size * J(0.3, 0.38), OUT = Math.max(2, Math.floor(run / (P.rest * 0.8)));   // OUT: what runs through his fingers when he takes his hand out from the fist by run, wherever the line hangs
      const within = (f, dir, end) => { let b = null; for (let i = f + 2 * dir; dir > 0 ? i <= end : i >= end; i += dir) if (Math.hypot(P.x[i] - sh.x, P.y[i] - sh.y) <= lim) b = i; const c = Math.max(0, Math.min(n, f + dir * OUT)); return b == null || (c - b) * dir > 0 ? (dir > 0 ? Math.min(c, end) : Math.max(c, end)) : b; };
      const iT = rl.fT < n ? within(rl.fT, 1, Math.min(n, rl.fT + m0)) : null, iA = rl.fA > 0 ? within(rl.fA, -1, Math.max(0, rl.fA - m0)) : null;   // both strands from the fist together, as a doubled line is coiled
      const s1 = { ph: 'reach', t0: now, iT, iA, m: m0, meet: true, dm: J(0.05, 0.09), v: { x: (st.dir || 1) * J(0.85, 1), y: J(-0.12, 0.35) }, onT: iT != null ? rl.fT : null, onA: iA != null ? rl.fA : null };
      s1.tgt = () => { if (s1.meet) return { x: R.cp.x, y: R.cp.y }; const a = [s1.iT, s1.iA].filter(i => i != null); let x = a.reduce((s, i) => s + P.x[i], 0) / a.length - R.cp.x, y = a.reduce((s, i) => s + P.y[i], 0) / a.length - R.cp.y; const d = Math.hypot(x, y), sl = 1 - sm((d / run - 0.55) / 0.4), v = s1.v; x += (v.x * run - x) * sl; y += (v.y * run - y) * sl; return { x: R.cp.x + x, y: R.cp.y + y }; };   // the line hangs slack beside the fist: he draws his hand out to the front instead of down after it
      const q = s1.tgt(), d = Math.hypot(P.x[iT ?? iA] - R.cp.x, P.y[iT ?? iA] - R.cp.y); s1.dur = s1.dm + Math.min(0.34, J(0.1, 0.16) + Math.max(d, run) / (size * J(2.6, 3.6)));
      rl.s = s1; return;
    }
    const k = now - s.t0, CT = Math.max(3, 0.045 * size, 1.2 * P.rest), gap = i => Math.hypot(P.x[i] - palm.x, P.y[i] - palm.y);   // in his palm: within a hand's width
    const hold2 = i => { setPin(i, 2); let ox = P.x[i] - palm.x, oy = P.y[i] - palm.y; const d = Math.hypot(ox, oy), cap = 0.9 * P.rest; if (d > cap) { ox *= cap / d; oy *= cap / d; } P.ox[i] = ox; P.oy[i] = oy; };   // into his fingers: the line runs through them, so what he closes on is in his palm (within a hair), eased the rest of the way   // into his fingers from where it is (eased in, no snap)
    if (s.ph === 'reach') {
      const dm = Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y);
      if (s.meet && k > s.dm + 0.6 && dm > 0.25 * size) { rl.s = null; rl.next = now + J(0.05, 0.15); return; }   // his hand never got to the coil (pushed, turned): he lets the reach go and starts again, he takes nothing from the air
      if (s.meet && (dm < Math.max(CT * 2.5, 0.12 * size) || (k > s.dm + 0.6 && dm <= 0.25 * size))) { s.meet = false;   // the hands are together at the coil: he takes the line beside the fist
        if (s.onT != null) hold2(s.onT = rl.fT + 1); if (s.onA != null) hold2(s.onA = rl.fA - 1); }
      if (!s.meet) {   // the line slides through his loose fingers: once it is taut between his hands, the next bit of it comes into them (a loop's length at most)
        const D = Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y);
        const slide = (on, f, dir, to) => { if (on == null) return null; while ((on - f) * dir < s.m && (on - to) * dir < 0 && D > (on - f) * dir * P.rest * 0.8) { setPin(on, 0); on += dir; hold2(on); } return on; };
        s.onT = slide(s.onT, rl.fT, 1, Math.min(n, rl.fT + s.m)); s.onA = slide(s.onA, rl.fA, -1, Math.max(0, rl.fA - s.m));   // as far as his hand runs out: the line lying beyond his reach comes up off the ground with it
      }
      const far = i => i == null || Math.hypot(P.x[i] - R.cp.x, P.y[i] - R.cp.y) <= Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y) + CT;
      if (!s.meet && (k >= s.dur || ((s.onT == null || s.onT >= s.iT) && (s.onA == null || s.onA <= s.iA) && far(s.iT) && far(s.iA)))) {   // he closes his hand on what is in it
        s.iT = s.onT; s.iA = s.onA; s.g = Math.max(...[s.iT, s.iA].filter(i => i != null).map(gap));
        s.ph = 'pull'; s.t0 = now; s.dur = J(0.2, 0.28) * Math.max(0.8, Math.min(1.35, Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y) / (size * 0.3))); s.from = { ...palm }; rl.tries = 0; }
      return;
    }
    if (s.ph === 'pull') {   // the pulled bight hangs between his hands; at the fist the hand gives it over (no snap: the last 40 % of the pull carries it into the fist)
      R.pp = palm;   // the bight stays in the pulling hand, which itself comes back to the fist (the pose); at the fist it is handed over
      if (k >= s.dur) { const mT = s.iT != null ? s.iT - rl.fT : 0, mA = s.iA != null ? rl.fA - s.iA : 0; for (let t = 1; t <= Math.max(mT, mA); t++) { const k0 = rl.k; if (t <= mT) coil(rl, rl.fT + t); if (t <= mA) { const i = rl.fA - t, two = t <= mT; if (two) rl.k = k0; coil(rl, i); if (two && P.pin[i] === 1) { P.tx[i] += 1.6 * RAD; rl.k = Math.max(rl.k, k0 + 1); } } }
        const fed = ((s.iT != null ? s.iT - rl.fT : 0) + (s.iA != null ? rl.fA - s.iA : 0)) * P.rest;
        if (s.iT != null) rl.fT = Math.max(rl.fT, s.iT); if (s.iA != null) rl.fA = Math.min(rl.fA, s.iA); rl.coiled += fed; rl.strokes.push({ t: now, fed: +fed.toFixed(1), dur: +(now - s.t0).toFixed(3), gap: +(s.g || 0).toFixed(1), ct: +CT.toFixed(1), miss: s.miss || 0 });
        rl.s = null; rl.next = now + J(0, 0.05); }
    }
  }
  // The stow, hand-led (owner 12-19: the coil sat on the pack while his hand hung in the air, then the line blinked out). The coil never
  // leaves his fist: the pack comes round and opens, his fist goes to its mouth, and each dip of the fist pushes a fistful down through
  // it; what is pushed in is held by the pack (pin 3) from where it was, and sinks below the rim, where the pack's body hides it.
  // st: swing (pack coming round) -> reach (fist to the mouth) -> dip (a fistful per dip) -> out (the empty hand comes up) -> done.
  function feed(now, dt) {
    const fd = R.fd, n = P.n, k = now - fd.t0;
    if (fd.st === 'swing') { if (pack.gated || (pack.flap || 0) > 0.35) { fd.st = 'reach'; fd.t0 = now; fd.dur = J(0.26, 0.38); } return; }   // his fist sets off for the mouth as the flap lifts, not after
    if (fd.st === 'reach') { if (k >= fd.dur && fd.T && Math.hypot(R.cp.x - fd.T.x, R.cp.y - fd.T.y) < Math.max(6, 0.06 * size) || k > fd.dur + 0.5) { fd.st = 'dip'; fd.t0 = now; fd.s = null; } return; }
    if (fd.st === 'dip') {
      if (!pack.gated) return;   // the mouth is not open under his hand yet
      if (!fd.s) { const c = Math.max(1, Math.ceil((n + 1 - fd.i) / Math.max(1, fd.left))); fd.s = { t0: now, dur: J(0.26, 0.36), a: fd.i, b: Math.min(n, fd.i + c - 1), fed: false }; fd.left--; }
      const s = fd.s, p = (now - s.t0) / s.dur;
      if (!s.fed && p >= 0.45) { s.fed = true; for (let i = s.a; i <= s.b; i++) { const q = R.mp; setPin(i, 3); P.ox[i] = P.x[i] - q.x; P.oy[i] = P.y[i] - q.y;
        P.tx[i] = J(-0.3, 0.3) * (fd.hw || 0.15 * size); P.ty[i] = Math.min(fd.depth * J(0.9, 1.4), R.box ? Math.max(2, (R.box.b - R.mp.y) * J(0.45, 0.7)) : fd.depth); fd.at.push(+Math.hypot(P.ox[i], P.oy[i]).toFixed(2)); } fd.i = s.b + 1; }   // it settles inside the pack, never through its bottom
      if (p >= 1) { fd.s = null; if (fd.i > n) { fd.st = 'out'; fd.t0 = now; fd.dur = J(0.18, 0.26); } }
      return;
    }
    if (fd.st === 'out' && k >= fd.dur) { fd.st = 'done'; fd.t0 = now; }
  }
  function tick() {
    if (!R) return;
    requestAnimationFrame(tick);
    const T0 = performance.now(), now = T0 / 1000, C = st.climb, drawn = canvas.style.visibility !== 'hidden', dt = Math.min(1 / 30, Math.max(0, now - (last || now))); last = now;
    if (now - R.born > 60 && !(C && C.rope)) return quiet();   // never a rope left out
    if (R.ph === 'fall' || R.ph === 'up') { let b = -1e9; if (P) for (let i = 0; i <= P.n; i++) b = Math.max(b, P.y[i]); if (!P || now - R.t0 > 4 || (R.ph === 'up' ? b < scrollY + barH() : Math.min(P.y[0], P.y[P.n]) > scrollY + innerHeight + 20)) return quiet(); }   // let go: it falls out of the picture; pulled up after him: it goes the way he went
    const sd = scrollY - (R.sy ?? scrollY); R.sy = scrollY;
    if (R.hk && R.hk.el && (!P || P.pinned) && R.ph !== 'up') { const r = R.hk.el.getBoundingClientRect(), dx = r.left + R.hk.dx + scrollX - R.ax, dy = r.top + R.hk.dy + scrollY - R.ay;   // the hook stays on what it holds on to: the bar goes with the view, a line with its page, and the line and he with it
      const onIt = r.width && C && C.rope && !C.land;
      if (onIt && Math.abs(sd) > 1 && Math.abs(dy - sd) < 1) { R.ax += dx; R.ay += dy; if (P) { P.ax += dx; P.ay += dy; for (let i = 0; i < P.fi && i <= P.n; i++) { const w = 1 - i / P.fi; P.x[i] += dx * w; P.px[i] += dx * w; P.y[i] += dy * w; P.py[i] += dy * w; } }   // the visitor scrolls: the bar goes with them and the hook with the bar, he stays where he is on the page and lets the line run through his hands
        if (st.y - R.ay < size * 1.1 || P && (C.yTo ?? st.y) - R.ay > P.n * P.rest + size * 0.3) { R.hk = null; R.off = true; } }   // the bar is at his hands, or the line too short now (hugo3d.js finds him another hold)
      else if (onIt && Math.abs(dy) > size * 0.5) { R.hk = null; R.off = true; }
      else if ((dx || dy) && r.width) { R.ax += dx; R.ay += dy; if (P) { P.ax += dx; P.ay += dy; for (let i = 0; i <= P.n; i++) { P.x[i] += dx; P.px[i] += dx; P.y[i] += dy; P.py[i] += dy; } if (P.h) { P.h.x += dx; P.h.px += dx; P.h.y += dy; P.h.py += dy; } } if (C && C.rope && !C.land) { st.y += dy; C.y0 += dy; } } }
    if (R.ph === 'up' && P) { R.v = Math.min((R.v || 0) + size * 9 * dt, size * 4.5); P.ay -= R.v * dt; }
    if (R.ph === 'throw') { if (!P) { const q = palmOr(); P = build(q.x, q.y, 0); R.th.x0 = q.x; R.th.y0 = q.y; toss(R.th); R.th.t0 = now; } const q = R.th, u = now - q.t0; if (u >= q.T) { P.ax = R.ax; P.ay = R.ay; R.ph = 'down'; R.caught = now; } else { P.ax = q.x0 + q.vx * u; P.ay = q.y0 + q.vy * u + G * u * u / 2; } }   // the hook flies, the line runs out of his hand after it
    const fist = R.ph === 'throw' || (R.caught && !(C && (C.rope || C.tie)) && now - R.caught < 0.5);
    if (R.ph === 'down' && C && C.tie) { if (P) P.h = null; R.tied = true; }   // he has the edge in his hands: the line hangs from its hook
    else if (R.ph === 'down' && !(C && C.rope) && !fist) { if (P && R.tied && drawn) { R.tied = false; P.fi = 0; const q = grip(hand()), ox = P.x[0] - q.x, oy = P.y[0] - q.y; toReel(now); P.ox[0] = ox; P.oy[0] = oy; } else if (P && P.h && drawn) toReel(now); else return quiet(); }   // pulled off the rope mid-descent (picked up): his fist keeps its grip, the jerk frees the top; never on it yet: unseen, put away
    if (R.ph === 'rest') { if (now - R.t0 >= R.beat || st.held || st.air || !drawn) finish(); return; }
    if (R.ph !== 'down' && R.ph !== 'up' && R.ph !== 'fall' && R.ph !== 'throw' && !drawn) return quiet();   // scrolled out of sight while he works it
    if (R.ph === 'tug' && P && P.pinned && (st.held || st.air || (st.mode === 'walk' && st.amt > 0.15))) toReel(now);   // carried or sent off before the tug: the pull of going frees it, he keeps hold
    if (!P) { P = taken() || build(R.ax, R.ay, C && C.f && !R.hang ? C.f.y : scrollY + innerHeight - size * 0.3); R.ax = P.ax; R.ay = P.ay; R.have = null; }
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (let i = 0; i <= P.n; i++) { const x = P.x[i], y = P.y[i]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    if (P.h) { l = Math.min(l, P.h.x); r = Math.max(r, P.h.x); t = Math.min(t, P.h.y); b = Math.max(b, P.h.y); }
    const mg = 6 * P.rest + size * 0.5;   // only the solids near the line this frame (a page has hundreds of glyph runs: testing them all every substep cost ~25 ms a frame)
    const over = !!R.caught && !(C && C.rope);   // he has climbed up it: what still hangs down hangs in front of the page, only the ledge he stands on carries it (pushed out of the card it hung before, the tail flew over his head)
    const low = C && C.hang ? 1e9 : (C && C.rope && C.f ? C.f.y : st.y) - size * 0.45;   // the line hangs in front of whatever is written above the ledge he goes to: a rule it had to cross held its end, and he went down the last piece on nothing (from the rebuild, bbca462)
    const F = R.ph === 'fall' || R.ph === 'up' || R.ph === 'throw' ? [] : solids(floorsNow(), P.ax, P.ay).filter(q => (over ? Math.abs(q.t - st.y) < size * 0.5 : q.t > low) && q.r > l - mg && q.l < r + mg && q.b > t - mg && q.t < b + mg).map(q => over ? { ...q, b: q.t, one: true } : q), hs = drawn ? [grip('L'), grip('R')].sort((a, b) => a.y - b.y) : [];
    let hold = null, steer = 0;
    if (fist) { hold = palmOr(); if (!P.h) P.h = { x: hold.x, y: hold.y, px: hold.x, py: hold.y }; P.fi = Math.max(0.6, Math.min(P.n - 1.01, Math.hypot(P.ax - hold.x, P.ay - hold.y) * 1.03 / P.rest)); }
    else if (R.ph === 'down' && !R.tied) {   // he lets the line out through his hands: the grip is the length between the anchor and them
      const my = st.y - size * 0.78, fi = Math.min(P.n, (my - P.ay) / P.rest);
      if (fi > 1 && !P.h && (R.at || (C && C.toss))) { const x = R.at ? R.at.x : st.x + (C.face || 0) * 0.2 * size; P.h = { x, y: my, px: x, py: my }; R.at = null; }   // caught on it aside of its hook: his weight is where he is, and swings in under the hook from there
      if (fi > 1 && !P.h) P.h = { x: P.ax, y: P.ay + fi * P.rest, px: P.ax - (calm ? 0 : 0.8 * K * (Math.random() < 0.5 ? -1 : 1)), py: P.ay + fi * P.rest };   // he takes his weight on it: a small swing from stepping on
      if (P.h) { P.fi = C && C.hang ? Math.min(P.n - 1.01, Math.max(1.01, fi)) : Math.max(P.fi, Math.min(P.n - 1.01, fi));
        const u = C ? C.u || 0 : 0, near = sm((u - 0.75) / 0.25); P.h.calm = u > 0.8;   // feet nearly down: he steadies himself
        steer = (C ? (C.trip ? R.ax + (C.x0 - R.ax) * (C.hang || C.yTo == null ? 0 : sm(1 - (C.yTo - st.y) / (size * 3))) : C.x0) - P.h.x : 0) * (C && C.trip ? 6 * (1 + 64 * near) : 30 * (1 + 12 * near)) + (calm ? 0 : Math.cos(st.y / (0.16 * size)) * 160 * K * (1 - u)) + (C && C.push && !calm ? C.push : 0); }   // toward his spot (hugo3d may move it; his feet find it at the end), and his hand-over-hand pumps it
    } else if (R.ph === 'tug') {   // on his feet, the rope still hooked above: his rope hand keeps it while the line slides through it as he lowers himself
      hold = hs.length ? grip(hand()) : { x: st.x, y: st.y - size * 0.6 };
      if (!P.h) P.h = { x: hold.x, y: hold.y, px: hold.x, py: hold.y };
      if (P.pinned) P.fi = Math.min(P.n - 1, Math.max(P.fi, Math.hypot(hold.x - P.ax, hold.y - P.ay) / P.rest));
      const k = now - R.s0;
      if (R.sub === 'absorb' && k >= R.ab.ta + R.ab.tr + R.ab.ts) { R.sub = 'seat'; R.s0 = now; R.settled = true; }   // steady: hugo3d turns him and sits or stands him
      else if (R.sub === 'seat' && !C) { const sat = st.mode === 'sit' && (st.sitK || 0) > 0.97; if ((sat || (st.mode !== 'sit' && k > R.ab.wait)) && !R.ready) R.ready = now + (R.ab.quick ? 0.04 : J(0.08, 0.3)); if (R.ready && now >= R.ready) { R.sub = 'yank'; R.s0 = now; R.yk = { at: J(0.16, 0.26), dur: R.ab.quick ? J(0.36, 0.44) : J(0.45, 0.62) }; } }
      else if (R.sub === 'yank') { if (P.pinned && k >= R.yk.at + 0.07) P.pinned = false; if (k >= R.yk.dur) toReel(now); }   // the jerk frees the top end
    }
    if ((R.ph === 'reel' || R.ph === 'stow') && P) {   // coil points ease onto their loops at a hand's pace (no snap); in the stow the coil draws up tight over the open mouth
      const e = Math.min(1, dt * 10), near = R.ph === 'stow' && R.mp && R.cp ? 1 - sm(Math.hypot(R.cp.x - R.mp.x, R.cp.y - R.mp.y) / (0.4 * size)) : 0, g = 1 - 0.45 * near;   // nearing the mouth the coil draws up tight over it
      for (let i = 0; i <= P.n; i++) if (P.pin[i] === 3) { const e3 = Math.min(1, dt * 7); P.ox[i] += (P.tx[i] - P.ox[i]) * e3; P.oy[i] += (P.ty[i] - P.oy[i]) * e3; } else if (P.pin[i] === 2) { P.ox[i] *= 1 - e; P.oy[i] *= 1 - e; } else if (P.pin[i] === 1) { const tx = P.tx[i] * g, ty = P.ty[i] * g; P.ox[i] += (tx - P.ox[i]) * e; P.oy[i] += (ty - P.oy[i]) * e; }
    }
    if (R.ph === 'reel' || R.ph === 'stow') {
      const busy = st.held || st.air || !hs.length;
      R.cp = hs.length ? grip(hand()) : { x: st.x, y: st.y - size * 0.6 };
      if (R.ph === 'stow') { R.mp = toPage(pack.mouthW(_v)); R.box = packRect(); if (R.fd) R.fd.hw = R.box ? (R.box.r - R.box.l) / 2 : 0.15 * size; }   // the coil stays in his fist: his hand takes it to the mouth
      if (R.ph === 'reel') { const palm = hs.length ? grip(other()) : R.cp;
        if (busy && R.rl.s) { for (let i = 0; i <= P.n; i++) { if (P.pin[i] === 2) setPin(i, 0); P.att[i] = 0; } R.rl.s = null; R.rl.next = now + J(0.2, 0.5); }   // grabbed or airborne mid-pull: the bight slips out of the pulling hand, the fist keeps the coil
        R.pp = palm; if (!busy) stroke(now, palm, hs); }
      if (R.ph === 'stow') {
        if (!R.stowing) { if (pack.holding !== 'rope') return finish(); if (!pack.busy) { R.stowing = true; pack.stow(() => !!R && R.ph === 'stow' && R.fd.st !== 'done' && performance.now() / 1000 - R.t0 < 15).then(() => { if (R && R.ph === 'stow') { R.ph = 'rest'; R.t0 = performance.now() / 1000; R.beat = J(0.3, 0.6); svg.style.display = 'none'; } }); } }   // the flap shut, the pack back on: a beat (a small settle) before his own life goes on
        if (!busy) feed(now, dt); else if (R.fd.st === 'reach' || R.fd.st === 'dip') R.fd.t0 = now;   // grabbed or airborne: the fist keeps the coil and waits
        if (R.fd.st === 'done') { let inside = true; for (let i = 0; i <= P.n; i++) if (P.pin[i] !== 3 || P.oy[i] < P.ty[i] * 0.8) inside = false;   // the last of it sinks below the rim before the line is put away
          if (inside || now - R.fd.t0 > 0.4) { for (let i = 0; i <= P.n; i++) if (P.pin[i] !== 3) { setPin(i, 3); P.ox[i] = P.x[i] - R.mp.x; P.oy[i] = P.y[i] - R.mp.y; }
            svg.style.display = 'none'; dbg = { ...dbg, ph: R.ph, fed: R.fd.at.length, fedAt: R.fd.at, svg: false, mp: R.mp, cp: R.cp, x: Array.from(P.x), y: Array.from(P.y), pin: Array.from(P.pin), fst: 'done' }; return; } }
      }
    }
    P.w[0] = P.pinned || P.pin[0] ? 0 : 0.3; if (P.pinned) { P.x[0] = P.px[0] = P.ax; P.y[0] = P.py[0] = P.ay; }
    const h = dt / SUB; if (h > 0) for (let i = 0; i < SUB; i++) step(h, F, hold, steer);
    const i0 = 0;
    let X = P.x; if (R.ph === 'down' && hs.length && C && C.rope && !C.wait && feet && feet()[0]) {   // drawn through his fists and between his feet: the soft line gives to them, they never close on air beside it
      const k = sm((st.y - P.ay) / (0.8 * size)), F2 = feet().map(b => boneAt(b)), holds = [grip('L'), grip('R'), { x: (F2[0].x + F2[1].x) / 2 + (C.face || 1) * 0.02 * size, y: (F2[0].y + F2[1].y) / 2 }].sort((a, b) => a.y - b.y), W = 0.34 * size; X = Float64Array.from(P.x);
      const at = y => { const i = Math.max(0, Math.min(P.n - 1, P.y.findIndex((v, j) => j > 0 && v >= y) - 1)); return P.x[Math.max(0, i)]; }; for (const h of holds) h.d = h.x - at(h.y);
      for (let i = 0; i <= P.n; i++) { const y = P.y[i]; let v; if (y <= holds[0].y) v = holds[0].d * Math.exp(-(((holds[0].y - y) / (2.2 * W)) ** 2)); else if (y >= holds[2].y) v = holds[2].d * Math.exp(-(((y - holds[2].y) / (1.6 * W)) ** 2)); else { const j = y < holds[1].y ? 0 : 1, u = sm((y - holds[j].y) / Math.max(1, holds[j + 1].y - holds[j].y)); v = holds[j].d * (1 - u) + holds[j + 1].d * u; } X[i] += v * k * (P.pinned ? sm((y - P.ay) / (0.35 * size)) : 1); } }
    let d = `M${X[0].toFixed(1)} ${P.y[0].toFixed(1)}`;
    for (let i = i0 + 1; i < P.n; i++) d += `Q${X[i].toFixed(1)} ${P.y[i].toFixed(1)} ${((X[i] + X[i + 1]) / 2).toFixed(1)} ${((P.y[i] + P.y[i + 1]) / 2).toFixed(1)}`;
    d += `L${X[P.n].toFixed(1)} ${P.y[P.n].toFixed(1)}`;
    { const k = KH, a = P.pinned ? 0 : Math.atan2(P.y[0] - P.y[1], P.x[0] - P.x[1]) + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), q = (x, y) => `${(P.x[0] + (x * c - y * s) * k).toFixed(1)} ${(P.y[0] + (x * s + y * c) * k).toFixed(1)}`; hook.setAttribute('d', `M${q(0, 0)}L${q(0, -0.9)}C${q(0, -1.9)} ${q(1.5, -1.9)} ${q(1.35, -0.8)}`); hook.style.display = P.pin[0] === 3 ? 'none' : ''; }
    path.setAttribute('d', d); svg.style.display = '';
    { const fx = !!(R.hk && R.hk.fixed && (P.pinned || R.ph === 'up')); svg.style.position = fx ? 'fixed' : 'absolute'; svg.style.transform = fx ? `translate(${-scrollX}px,${-scrollY}px)` : ''; front.style.display = fx ? '' : 'none';   // hung from the bar it keeps its place in the view between two pictures too
      if (fx) { front.style.height = barH() + 'px'; const m = `translate(${-scrollX} ${-scrollY})`; fpath.setAttribute('d', d); fpath.setAttribute('transform', m); hook.setAttribute('transform', m); if (hook.parentNode !== front) front.appendChild(hook); } else if (hook.parentNode !== svg) { svg.appendChild(hook); hook.removeAttribute('transform'); } } R.over = false; if ((R.ph === 'stow' || R.ph === 'reel') && drawn) { handGrip(hand(), _v); const fz = _v.z; B.chest.getWorldPosition(_s); R.over = fz > _s.z + 0.02 * size; }
    svg.style.zIndex = R.over ? 9999 : 9997;   // the coil in his fist is in front of him and the swung pack only when that fist is on our side of his chest; else his body and the pack cover it
    if (R.ph === 'stow' && R.box && R.mp && R.fd && R.fd.st !== 'swing' && R.fd.st !== 'reach') { const b = R.box, t = Math.min(R.mp.y, b.b - 1);   // the pack's body below its rim hides what is inside it (the line goes in through the mouth, nowhere else)
      rim.setAttribute('d', `M-1e5 -1e5H1e5V1e5H-1e5Z M${b.l.toFixed(1)} ${t.toFixed(1)}H${b.r.toFixed(1)}V${b.b.toFixed(1)}H${b.l.toFixed(1)}Z`); path.setAttribute('clip-path', `url(#${cid})`); }
    else path.removeAttribute('clip-path');
    const rl = R.rl, fd = R.fd;
    dbg = { ph: R.ph, sub: R.sub, d, hands: hs, ax: P.ax, ay: P.ay, n: P.n, seg: P.seg, fi: P.fi, x: Array.from(P.x), y: Array.from(P.y), vx: Array.from(P.x, (v, i) => (v - P.px[i]) / (h || 1)), vy: Array.from(P.y, (v, i) => (v - P.py[i]) / (h || 1)), on: Array.from(P.on, (j, i) => (j >= 0 && F[j] ? F[j].t - RAD : (q => q ? q.t - RAD : null)(F.find(q => !q.one && P.x[i] > q.l - RAD && P.x[i] < q.r + RAD && q.t - RAD >= P.y[i] && q.t - RAD - P.y[i] < 14 * RAD)))), H: P.h && { x: P.h.x, y: P.h.y },
      ms: +(performance.now() - T0).toFixed(3), over: !!R.over, pin: Array.from(P.pin), gL: hs.length ? grip('L') : null, gR: hs.length ? grip('R') : null, hand: hand(), i0: 0, svg: true, fst: fd ? fd.st : null, box: R.box || null, cp: R.cp, pp: R.pp, rs: rl && rl.s ? { fT: rl.fT, fA: rl.fA, iT: rl.s.iT, iA: rl.s.iA, q: rl.s.tgt(), sh: shoulder(), AL: armLen(), tries: rl.tries || 0 } : null, mp: R.mp, coiled: rl ? rl.coiled : 0, strokes: rl ? rl.strokes : [], stroke: rl && rl.s ? rl.s.ph : null, fed: fd ? fd.at.length : 0, fedAt: fd ? fd.at : [], gated: !!pack.gated, plant: plantW, eye: R.eye ? R.eye.cur : null, gaze: R.gz ? +R.gz.v.toFixed(2) : 0, wait: +(R.pz || 0).toFixed(2) };
  }
  const mixv = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
  function bend(sd, tx, ty) {   // upper arm and forearm directions that put the palm on a page point: the elbow bends (out and down) when it is nearer than the arm is long
    const D = aim(sd, tx, ty), dl = Math.hypot(...D) || 1, d = D.map(v => v / dl), sh = shoulder(sd), L = armLen(sd), r = Math.hypot(tx - sh.x, ty - sh.y);
    const a = Math.acos(Math.max(0, Math.min(1, r / Math.max(1, L)))), E = [0.55, -1, -0.25], ed = E[0] * d[0] + E[1] * d[1] + E[2] * d[2], P = E.map((v, i) => v - ed * d[i]), pl = Math.hypot(...P) || 1;
    return [d.map((v, i) => v * Math.cos(a) + P[i] / pl * Math.sin(a)), d.map((v, i) => v * Math.cos(a) - P[i] / pl * Math.sin(a))];
  }
  // Down the line with his whole body (owner 12-24: hands, knees and feet, never a lift). Each hand closes on a point of the line and stays on
  // it while he sinks past it; when that arm is long he lets go, takes hold lower, and only then does the other hand move: one always holds.
  // His knees are drawn up round the line and his feet clamp it between them; they give and take with every change of hands.
  const STROKE = 0.42, DRIVE = 0.62;   // one push and draw of the legs lifts him 0.42 of his size; hugo3d.js riseStep has the pace of it
  function climbPose(now, C) {
    const H = R.hd || (R.hd = { L: null, R: null, mv: null, n: 0, k: J(0.8, 1.15) }), dt = Math.min(1 / 30, Math.max(0, now - (R.hl || now))); R.hl = now; if (!aim || !P) { armMix('L', UP[0], UP[1], 1); armMix('R', UP[0], UP[1], 1); return; }
    const sy = shoulder('L').y, AL = armLen('L'), v = C ? C.v || 0 : 0, on = y => { const i = Math.max(0, Math.min(P.n, (y - P.ay) / P.rest)), g = Math.min(P.n - 1, Math.floor(i)), u = i - g; return P.x[g] * (1 - u) + P.x[g + 1] * u; };
    if (!H.L) { H.L = { y: sy - AL * 0.86 }; H.R = { y: sy - AL * 0.36 }; }
    if (!H.mv) { const hi = H.L.y < H.R.y ? 'L' : 'R', lo_ = hi === 'L' ? 'R' : 'L', up = sy - H[hi].y;
      if (v < -4 && sy - H[lo_].y < AL * 0.12) H.mv = { sd: lo_, t0: now, dur: Math.max(0.12, Math.min(0.26, AL * 0.3 / Math.max(60, -v))) * H.k, y0: H[lo_].y, lo: AL * J(0.78, 0.92) };   // on the way up the lower hand goes over the other
      else if (up > AL * 0.93) H.mv = { sd: hi, t0: now, dur: Math.max(0.1, Math.min(0.24, AL * 0.3 / Math.max(60, v))) * H.k * J(0.9, 1.15), y0: H[hi].y, lo: AL * J(-0.02, 0.2) }; }
    if (H.mv) { const m = H.mv, u = Math.min(1, (now - m.t0) / m.dur), e = sm(u), to = sy - m.lo; H[m.sd] = { y: m.y0 + (to - m.y0) * e, off: Math.sin(Math.PI * u) * 0.07 * size }; if (u >= 1) { H[m.sd] = { y: to }; H.mv = null; H.n++; H.k = J(0.8, 1.15); H.pulse = now; } }
    const face = C && C.face || 1;
    for (const sd of ['L', 'R']) { const h = H[sd], tx = on(h.y) - face * (h.off || 0), p = grip(sd), o = H['c' + sd] || (H['c' + sd] = [0, 0]), g = Math.min(1, dt * 9); o[0] += (tx - p.x) * g; o[1] += (h.y - p.y) * g; const c = Math.hypot(...o), cap = size * 0.1; if (c > cap) { o[0] *= cap / c; o[1] *= cap / c; }
      const s = shoulder(sd), fx = (tx + o[0] - s.x) * face, uy = s.y - h.y - o[1], r = Math.hypot(fx, uy) || 1, L = armLen(sd), a = Math.acos(Math.max(0.2, Math.min(1, r / Math.max(1, L)))), th = Math.atan2(uy, fx), q = z => [sd === 'L' ? 0.1 : 0.06, Math.sin(z), Math.cos(z)]; armMix(sd, q(th - a), q(th + a), 1); }   // aimed at the hold, corrected by where the palm really is
    const pu = Math.exp(-Math.max(0, now - (H.pulse ?? -9)) * 5), rs = !!(C && C.rise && !C.toss0), ph = rs ? (q => q - Math.floor(q))(-st.y / (STROKE * size)) : 0, push = rs ? (ph < DRIVE ? ph / DRIVE : 1 - sm((ph - DRIVE) / (1 - DRIVE))) : 0,
      dr = rs ? (0.17 + STROKE * DRIVE * push) * size : 0.27 * size - 0.05 * size * pu + 0.02 * size * Math.sin(st.y / (0.21 * size));   // hips to feet: drawn up a little more as he changes hands; on the way up they clamp the line and push him up from there (ph < DRIVE), then he draws them up after him
    const T = legLen.t, S2 = legLen.s, f = 0.2 * size; if (!T) return;
    const one = (d, x) => { const q = Math.min((T + S2) * 0.985, Math.hypot(x, d)), a = Math.atan2(x, d), b = Math.acos(Math.max(-1, Math.min(1, (T * T + q * q - S2 * S2) / (2 * T * q)))), k = Math.PI - Math.acos(Math.max(-1, Math.min(1, (T * T + S2 * S2 - q * q) / (2 * T * S2)))); return [-(a + b), k]; };
    const [tl, sl] = one(dr, f), [tr, sr] = one(dr + 0.055 * size, f * 0.96), l = R.leg === 'L'; legs(l ? tl : tr, l ? sl : sr, l ? tr : tl, l ? sr : sl, 1);
    mix(B.chest, rs ? 0.24 - 0.3 * push : 0.1 + 0.05 * pu, 0, 0, 1); if (rs) mix(B.head, -0.3 + 0.1 * push, 0, 0, 0.8); if (!rs && !(C && C.hang && C.v < 20)) mix(B.head, C && C.yTo != null ? 0.12 + 0.2 * sm(1 - (C.yTo - st.y) / (size * 2.5)) : 0, 0, 0, 0.8);   // close to the line; his eyes go down to where he will stand as it nears
  }
  function atFist(now) {   // the pulling hand at the coil: aimed at the fist, corrected by where the palm really is, so the next reach starts with both hands on the line
    const c = R.af || (R.af = { x: 0, y: 0, l: now }), dt = Math.min(1 / 30, Math.max(0, now - c.l)); c.l = now; if (R.pp) { const g = Math.min(1, dt * 9); c.x += (R.cp.x - R.pp.x) * g; c.y += (R.cp.y - R.pp.y) * g; const d = Math.hypot(c.x, c.y), m = size * 0.2; if (d > m) { c.x *= m / d; c.y *= m / d; } }
    return bend(other(), R.cp.x + c.x, R.cp.y + c.y); }
  function under() {   // his free hand carries the pack from below while the other fills it (it stuck out into the air beside it)
    const b = R.box, w = sm(((pack.swing || 0) - 0.15) / 0.5); if (!b || !aim || w <= 0) return; const [u, f] = bend(other(), (b.l + b.r) / 2 + (st.dir || 1) * 0.12 * (b.r - b.l), b.b - 0.1 * (b.b - b.t)); armMix(other(), u, f, w); }
  function gaze(now, p, w) {   // his face goes down to what his hands do: as far as it lies below his eyes, and it follows it
    B.head.getWorldPosition(_s); const h = toPage(_s), a = Math.atan2(p.y - (h.y - 0.13 * size), Math.max(0.3 * size, Math.abs(p.x - h.x))), G_ = R.gz || (R.gz = { v: 0, l: now }), dt = Math.min(0.1, Math.max(0, now - G_.l)); G_.l = now;
    G_.v += (Math.max(-0.35, Math.min(0.7, a * 0.8)) * w - G_.v) * Math.min(1, dt * 7); if (G_.v || w) mix(B.head, G_.v, 0, 0, 0.85 * Math.max(w, Math.min(1, Math.abs(G_.v) * 4))); }
  // What the rest of him does while his hands bring the line in (owner 12-24: he need not stand still for it). The way the desktop's rope body does it (entity-climb3 soul/88c_rope_body.js
  // gather, 87_rope.js _rEyes): no list and no order. How much line is still out is the load: it says how wide he stands, how low, how far he lies back into each pull; the lighter it gets
  // the straighter he stands. When his stance no longer fits it, the foot that is off steps. Each thing there is to look at pulls at his eyes, the line because he needs to see it, a friend the
  // nearer and the faster he comes; what he looks at wears off. Somebody close who interests him stops his hands (R.pz) until that has worn off.
  function work(now, pull, reach) {
    const K_ = R.wk || (R.wk = { l: now, dep: 0, sp: 0, lean: 0, w: 0, ph: J(0, 6), foot: null, spF: 0.1, sd: R.leg, tw: 0 }), dt = Math.min(1 / 15, Math.max(0, now - K_.l)); K_.l = now;
    const ez = (k, v, r) => (K_[k] += (v - K_[k]) * Math.min(1, dt * r)), up = st.mode === 'idle' && !st.goal, sat = st.mode === 'sit', load = R.ph === 'stow' && R.fd && P ? (R.fd.st === 'done' ? 0 : 0.5 * (1 - R.fd.i / (P.n + 1))) : R.rl && P ? Math.max(0, 1 - R.rl.coiled / Math.max(1, P.n * P.rest)) : R.ph === 'tug' ? 1 : 0, go = 1 - (R.pz || 0);
    ez('w', up ? 1 : 0, 6); ez('dep', 0.05 + (0.1 + 0.14 * load) * go + (0.08 + 0.14 * load) * pull * go, 8); ez('lean', (pull * (0.05 + 0.13 * load) - reach * 0.05) * go, 9); st.ropeLean = sat ? 0 : K_.lean * K_.w; ez('tw', (reach - pull) * 0.2, 9);
    const want = 0.08 + 0.25 * load; if (!K_.foot && Math.abs(want - K_.spF) > 0.035 && up) { K_.foot = { sd: K_.sd = K_.sd === 'L' ? 'R' : 'L', t0: now, dur: J(0.24, 0.36), a: K_.spF, b: want }; }   // one foot at a time
    let lift = 0; if (K_.foot) { const u = Math.min(1, (now - K_.foot.t0) / K_.foot.dur); K_.spF = K_.foot.a + (K_.foot.b - K_.foot.a) * sm(u); lift = Math.sin(Math.PI * u); if (u >= 1) K_.foot = null; }
    if (K_.w > 0.02) { const A = K_.dep, sw = 0.03 * Math.sin(now * 1.1 + K_.ph) + 0.02 * Math.sin(now * 1.78 + K_.ph), l = R.leg === 'L', a = -A * 1.05 - K_.spF, b = -A * 0.95 + K_.spF * 0.75, L = l ? a : b, Q = l ? b : a, fl = K_.foot ? K_.foot.sd : null;
      legs(L + sw - (fl === 'L' ? 0.32 * lift : 0), 1.9 * A + (fl === 'L' ? 0.7 * lift : 0), Q - sw - (fl === 'R' ? 0.32 * lift : 0), 1.9 * A + (fl === 'R' ? 0.7 * lift : 0), K_.w); plantW = K_.w; }
    const side = other() === 'L' ? 1 : -1; mix(B.chest, 0.13 * reach * go - (0.06 + 0.1 * load) * pull * go + 0.02, side * K_.tw * go, 0.03 * Math.sin(now * 1.1 + K_.ph), sat ? 0.5 : 0.8);
  }
  function eyes(now) {   // where they are now: true while they are on the line
    const E = R.eye || (R.eye = { l: now, sat: {}, x: {}, v: {}, cur: 'line' }), dt = Math.min(0.1, Math.max(0, now - E.l)); E.l = now; const q = R.pp && R.rl && R.rl.s ? R.pp : R.cp || { x: st.x, y: st.y - size * 0.5 }, C = [{ k: 'line', x: q.x, y: q.y, v: 0.85 }], G_ = window.CONTACT;
    if (G_) for (const id of ['ricky', 'zion', 'void', 'dove']) { const o = G_.get(id); if (!o) continue; const d = Math.hypot(o.x - st.x, o.y - st.y) / size; if (d > 6) continue; const p = E.x[id] ?? d; E.x[id] = d; const a /* how fast he comes nearer, body heights a second */ = E.v[id] = (E.v[id] || 0) + ((dt > 0 ? (p - d) / dt : 0) - (E.v[id] || 0)) * Math.min(1, dt * 3); C.push({ k: id, who: id !== 'dove', d, x: o.x, y: o.y - (o.headH || 0) * 0.8, a, v: (id === 'dove' ? 0.4 : 0.52) * (1 - d / 6) + 0.6 * Math.max(0, Math.min(1, a)) }); }
    const f = st.dir || 1; C.push({ k: 'around', x: st.x + f * size * 1.6, y: st.y - size * 1.5, v: 0.42 }, { k: 'you', x: st.x, y: st.y - size * 0.8, v: 0.4 });
    for (const c of C) { const z = E.sat[c.k] || 0; E.sat[c.k] = c.k === E.cur ? Math.min(1, z + dt * (c.k === 'line' ? 0.2 : 0.7)) : Math.max(0, z - dt * (c.k === 'line' ? 0.9 : 0.16)); c.s = c.v * (1 - E.sat[c.k]); }
    let cur = C.find(c => c.k === E.cur); const best = C.reduce((a, b) => (b.s > a.s ? b : a)); if (!cur || best.s > cur.s + 0.16) { cur = best; E.cur = best.k; E.n = (E.n || 0) + 1; }
    if (cur.k !== 'line') st.ropeLook && st.ropeLook(cur.x, cur.y, 0.2, cur.k === 'you'); const w = cur.who && cur.d < 1.3 && cur.a > 0.2 && E.sat[cur.k] < 0.45 ? 1 : 0; R.pz = (R.pz || 0) + (w - (R.pz || 0)) * Math.min(1, dt * 6); return cur.k === 'line'; }
  // where most of the line still lies: he goes that way as it comes in, winding as he goes
  function follow(now) { const rl = R.rl; if (!rl || !st.ropeStep || now < (rl.stepAt || 0) || (R.pz || 0) > 0.4 || st.mode !== 'idle') return; let n = 0, x = 0; for (let i = 0; i <= P.n; i++) if (!P.pin[i] && !P.att[i]) { n++; x += P.x[i]; } if (n < 3) return; const dx = x / n - st.x, far = size * (0.22 + 0.16 * (n / P.n)); if (Math.abs(dx) < far) { rl.stepAt = now + 0.25; return; } rl.stepAt = now + (st.ropeStep(Math.sign(dx) * Math.min(size * 0.8, Math.abs(dx) - size * 0.12)) ? J(0.7, 1.4) : 0.5); }
  const legLen = (() => { const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); return { set() { const ft = feet && feet()[0]; if (!ft) return; B.thighL.getWorldPosition(a); B.shinL.getWorldPosition(b); ft.getWorldPosition(c); this.t = a.distanceTo(b); this.s = b.distanceTo(c); }, t: 0, s: 0 }; })();
  const legs = (tL, sL, tR, sR, w) => { if (w <= 0) return; mix(B.thighL, tL, 0, 0, w); mix(B.shinL, sL, 0, 0, w); mix(B.thighR, tR, 0, 0, w); mix(B.shinR, sR, 0, 0, w); };
  return {
    get lead() { return R ? R.lead : LEAD; },
    get out() { return !!R && R.ph !== 'stow' && R.ph !== 'rest'; },   // the rope is the line, not yet a coil going into the pack
    get busy() { return !!R; }, get free() { return !!R && (R.ph === 'rest' || (R.ph === 'stow' && !!R.fd && R.fd.st === 'done')); },   // free: the coil is in the pack, he may go on while it swings back   // the rope (line or loose coil) is rope.js's to put away: the pack does not snatch it
    get ph() { return R ? R.ph : null; }, get dbg() { return dbg; }, get settled() { return !!R && !!R.settled; }, get plantW() { return plantW; },
    offBar() { const o = !!(R && R.off); if (o) R.off = false; return o; },
    get caught() { return !!R && !!R.caught; },   // the hook he threw holds
    get hx() { return R && R.ph === 'down' && P && P.h ? P.h.x : null; },   // hugo3d: his x on the rope, the pendulum his weight makes of it
    drop() { if (!R) return; let on = false; if (P) for (let i = 0; i <= P.n; i++) if (P.y[i] > scrollY && P.y[i] < scrollY + innerHeight) on = true; if (!on) return quiet(); P.pinned = false; P.h = null; P.w[0] = 0.3; R.ph = 'fall'; R.t0 = performance.now() / 1000; },   // out of the picture: put away unseen; still seen: it falls
    pull() { if (!R || !P) return; P.h = null; R.v = 0; R.ph = 'up'; R.t0 = performance.now() / 1000; },   // he is up there and takes it with him
    // hugo3d climbDown: he is out of sight above the view, so the take is not seen; the rope falling in from the top edge is.
    start(hk, o = {}) {   // hk: the drawn thing the hook holds on to (page px: x, y, its element; fixed: it goes with the view). A book or the seed bag in hand goes back unseen, above the view, as the rope comes out
      if (!hk) return false; const now = performance.now() / 1000; setHolding('rope'); legLen.set(); const had = !!R, ax = hk.x - 0.72 * KH, ay = hk.y + 1.55 * KH, r = hk.el && hk.el.getBoundingClientRect(), have = o.have || null;
      R = { ph: 'down', t0: now, born: now, ax, ay, leg: Math.random() < 0.5 ? 'L' : 'R', hang: !!o.hang, have, hk: r ? { el: hk.el, fixed: !!hk.fixed, dx: ax - r.left - scrollX, dy: ay - r.top - scrollY } : null }; if (o.at) R.at = o.at; if (o.toss) { R.ph = 'throw'; R.th = { t0: now, T: 9, x0: st.x, y0: st.y - size * 0.7, vx: 0, vy: 0 }; } R.lead = o.lead != null ? o.lead : have ? 0.05 : Math.max(LEAD, 1.1 * Math.sqrt(2 * Math.max(0, scrollY + size - ay) / G)); P = null; last = 0; if (!had) requestAnimationFrame(tick); return true; },
    landed(cb, o = {}) {   // feet on the ledge: they take his weight, he steadies, (sits,) tugs it free, gathers it, stows it, then cb (his own life goes on)
      if (!R) return cb && cb(); const now = performance.now() / 1000, v = Math.max(0, Math.min(1.2, o.v ?? 0.3));
      R.ph = 'tug'; R.sub = 'absorb'; R.t0 = R.s0 = now; R.cb = cb; R.settled = false;
      R.ab = { A: (0.16 + 0.42 * v) * J(0.85, 1.15), ta: J(0.08, 0.13) + 0.05 * v, tr: J(0.26, 0.42), ts: J(0.1, 0.22), let: J(0.5, 0.9), wait: o.quick ? 0.05 : J(0.15, 0.35), sit: !!o.sit, quick: !!o.quick };   // deeper and longer the faster his feet met it
    },
    pose() {   // his arms (and legs while he lands), before the springs (called from the pack's pose hook)
      plantW = 0; if (!R) return;
      const now = performance.now() / 1000, C = st.climb;
      if (C && C.tie) return;   // over the edge his hands are on the ledge (hugo3d.js: pull), not on the line
      if (R.ph === 'down') {   // hand over hand: one high on the rope, one at his chest, changing over with the height he has come down
        climbPose(now, C); if (C && C.rope && C.yTo != null && !C.hang) { const wr = sm(1 - (C.yTo - st.y) / (size * 0.55)), l = R.leg === 'L';   // his feet let the line go and reach for the ledge: legs long, the leading one a little ahead
          legs(l ? -0.3 : 0.02, l ? 0.16 : 0.2, l ? 0.02 : -0.3, l ? 0.2 : 0.16, wr); mix(B.head, 0.3, 0, 0, wr); }
        return;
      }
      if (R.ph === 'throw') {   // he swings the hook from below and sends it up, then feeds the line and looks after it
        const k = now - R.th.t0, a = sm(k / 0.22), b = sm((k - 0.1) / 0.2); armMix(hand(), mixv([0.18, -0.85, -0.35], [0.3, 0.35, 0.8], a), mixv([0.1, -0.9, 0.2], [0.15, 0.9, 0.35], a), 1); armMix(other(), HOLD[0], HOLD[1], 0.8); mix(B.chest, 0.12 * (1 - a) - 0.1 * b, 0, 0, 1); mix(B.head, -0.3 * b, 0, 0, 1); return; }
      if (R.ph === 'tug') {
        const k = now - R.s0, ab = R.ab;
        if (R.sub === 'absorb') {   // the knees take his weight (the faster he met the ledge, the deeper), then he straightens and steadies
          const p = k < ab.ta ? sm(k / ab.ta) : 1 - sm((k - ab.ta) / ab.tr), w = 1 - sm((k - ab.ta - ab.tr) / ab.ts), A = ab.A * p, l = R.leg === 'L';
          legs(-A * (l ? 1.1 : 0.9), 1.9 * A * (l ? 1.05 : 0.95), -A * (l ? 0.9 : 1.1), 1.9 * A * (l ? 0.95 : 1.05), w); mix(B.chest, 0.55 * A, 0, 0, w); mix(B.head, 0.25 * A, 0, 0, w);
          plantW = w;   // his feet stay where they touched: the bend lowers his hips, not his soles (backpack.js plants them)
          armMix(hand(), UP[0], UP[1], 1);
          const off = sm((k - ab.ta * ab.let) / 0.14), bal = off * (1 - sm((k - ab.ta - ab.tr) / (ab.ts + 0.15)));   // the free hand lets go once his feet hold him and goes out for balance, then down
          armMix(other(), UP[0], UP[1], 1 - off); armMix(other(), [0.62, -0.28, 0.42], [0.5, -0.45, 0.5], bal);
        } else if (R.sub === 'seat') {   // he lowers himself, his free hand down on the ledge behind him while his hips go back; the rope hand keeps the line
          armMix(hand(), UP[0], UP[1], 1);
          if (st.mode === 'sit') { const s = st.sitK || 0; armMix(other(), [0.35, -0.85, -0.32], [0.3, -0.95, -0.16], Math.sin(Math.PI * Math.min(1, s * 1.1))); }
        } else if (R.sub === 'yank') {   // the yank down that frees it
          const y = sm((k - R.yk.at + 0.08) / 0.1) - sm((k - R.yk.at - 0.12) / 0.16);
          armMix(hand(), mixv(UP[0], [0.15, 0.25, 0.7], y), mixv(UP[1], [0.0, 0.7, 0.6], y), 1); work(now, y, 1 - y);   // his weight goes into it: knees, back and all
        }
        return;
      }
      if (R.ph === 'rest') { work(now, 0, 0); const k = (now - R.t0) / R.beat, b = Math.sin(Math.PI * Math.min(1, k));   // the job done: a small exhale, his head dips and comes up
        mix(B.chest, -0.06 * b, 0, 0, 1); mix(B.head, 0.12 * b, 0, 0, 1); return; }
      if (R.ph === 'stow' && R.fd) {   // his fist takes the coil to the pack's mouth and pushes it in, a fistful per dip; his eyes are on it
        const fd = R.fd, k = now - fd.t0, sd = hand(), dt = Math.min(1 / 30, Math.max(0, now - (fd.lt || now))); fd.lt = now; const dips = fd.st === 'dip' && fd.s ? Math.sin(Math.PI * Math.min(1, (now - fd.s.t0) / fd.s.dur)) : 0, onIt = eyes(now); work(now, 0, dips * 0.8);   // each push goes down through his knees; between them he looks up
        if (fd.st === 'swing' || !R.mp || !aim) { armMix(sd, HOLD[0], HOLD[1], 1); under(); gaze(now, R.mp && (pack.swing || 0) > 0.5 ? R.mp : R.cp || { x: st.x, y: st.y - size * 0.5 }, onIt ? 1 : 0); return; }   // the coil held at his belly while the pack comes round
        let y = -fd.lift, w = 1, lean = 0;
        if (fd.st === 'dip' && fd.s) { const p = (now - fd.s.t0) / fd.s.dur, b = p < 0.45 ? sm(p / 0.45) : 1 - sm((p - 0.45) / 0.55); y = -fd.lift + (fd.lift + fd.depth * 0.55) * b; lean = b; }   // down into the mouth (ease in), a beat, and up (ease out)
        else if (fd.st === 'out') y = -fd.lift * (1 + 0.8 * sm(k / fd.dur));   // the empty hand comes up out of it
        else if (fd.st === 'done') { y = -fd.lift * 1.8; w = 1 - sm(k / 0.35); }   // and hands back to the pack's own close
        const T = fd.T = { x: R.mp.x + fd.cx, y: R.mp.y + y }, palm = R.cp;
        if (palm && fd.st !== 'done') { fd.cx += 0; const ex = T.x - palm.x, ey = T.y - palm.y, g = Math.min(1, dt * 6); fd.ox = (fd.ox || 0) + ex * g; fd.oy = (fd.oy || 0) + ey * g; const c = Math.hypot(fd.ox, fd.oy), cap = size * 0.14; if (c > cap) { fd.ox *= cap / c; fd.oy *= cap / c; } }   // he watches his hand in: the aim is corrected by where the palm really is
        const [u, f] = bend(sd, T.x + (fd.ox || 0), T.y + (fd.oy || 0)), e = fd.st === 'reach' ? sm(k / fd.dur) : 1;
        armMix(sd, mixv(HOLD[0], u, e), mixv(HOLD[1], f, e), w); under(); gaze(now, R.mp, (onIt || dips > 0.3 ? 1 : 0) * w); if (st.mode === 'sit') mix(B.chest, 0.1 * lean, 0, 0, w);   // eyes on the mouth; the push goes through his chest
        return;
      }
      if (R.ph === 'reel') {   // the fist at his belly holds the coil; the other hand reaches out along the line and pulls each bight back to it
        const s = R.rl && R.rl.s, u = s ? Math.min(1, (now - s.t0) / Math.max(0.05, s.dur)) : 0; armMix(hand(), HOLD[0], HOLD[1], 1); const on = eyes(now); gaze(now, s && R.pp ? { x: (R.cp.x + R.pp.x) / 2, y: (R.cp.y + R.pp.y) / 2 } : R.cp || { x: st.x, y: st.y - size * 0.5 }, on ? 1 : 0); work(now, s && s.ph === 'pull' ? Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * u)) : 0, s && s.ph === 'reach' ? sm(u) : 0); follow(now);
        if (!s || !aim) { const [hu, hf] = aim && R.cp ? atFist(now) : HOLD; armMix(other(), hu, hf, 0.9); return; }
        const k = now - s.t0, q = s.tgt();
        if (s.ph === 'reach' && R.pp && k > s.dur * 0.5) {   // he watches his hand onto the line: the aim is corrected by where the palm actually is (his turn and the arm's bend throw a plain aim off)
          const dt = Math.min(1 / 30, Math.max(0, now - (s.lt || now))); s.cx = (s.cx || 0) + (q.x - R.pp.x) * Math.min(1, dt * 9); s.cy = (s.cy || 0) + (q.y - R.pp.y) * Math.min(1, dt * 9);
          const c = Math.hypot(s.cx, s.cy), cap = size * 0.25; if (c > cap) { s.cx *= cap / c; s.cy *= cap / c; } }
        s.lt = now; const [du, df] = bend(other(), q.x + (s.cx || 0), q.y + (s.cy || 0));   // an arm that bends: a point near him (the fist) is reached with the elbow out, not overshot by a straight arm
        if (s.ph === 'reach') { const e = sm(k / s.dur); armMix(other(), mixv(HOLD[0], du, e), mixv(HOLD[1], df, e), 1); s.dir = [du, df]; }
        else { const e = sm(k / s.dur), d0 = s.dir || [du, df], [hu, hf] = atFist(now); armMix(other(), mixv(d0[0], hu, e), mixv(d0[1], hf, e), 1); }
      }
    },
  };
}
