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

export function bootRope({ st, armMix, mix, B, aim, handGrip, pack, hand, moving, setHolding, size, persp, canvas }) {
  const K = size / 150, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = svg.appendChild(document.createElementNS(NS, 'path'));
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('ph-no-capture', 'rr-block');
  const clip = svg.appendChild(document.createElementNS(NS, 'clipPath')), rim = clip.appendChild(document.createElementNS(NS, 'rect')), cid = 'ropeRim' + Math.random().toString(36).slice(2, 7);
  clip.id = cid; rim.setAttribute('x', -1e5); rim.setAttribute('width', 2e5); rim.setAttribute('y', -1e5);   // going in: below the pack's rim the line is inside it, unseen
  Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, width: '1px', height: '1px', overflow: 'visible', pointerEvents: 'none', zIndex: 9997, display: 'none' });   // under his canvas: his hands and body cover it
  Object.assign(path.style, { fill: 'none', stroke: '#9a7b56', strokeWidth: Math.max(1.2, 1.8 * K) + 'px', strokeLinecap: 'round', strokeLinejoin: 'round' });
  canvas.parentNode.insertBefore(svg, canvas);
  const _v = new THREE.Vector3();
  const toPage = v => { const f = persp / (persp - v.z); return { x: v.x * f + innerWidth / 2 + scrollX, y: innerHeight / 2 - v.y * f + scrollY }; };   // the camera's own projection, page px
  const grip = side => { handGrip(side, _v); return toPage(_v); };   // his palm
  const other = () => (hand() === 'R' ? 'L' : 'R');
  const _s = new THREE.Vector3(), boneAt = b => toPage(b.getWorldPosition(_s));
  const shoulder = () => boneAt(other() === 'L' ? B.armL : B.armR);   // the reaching arm's shoulder, page px
  const _e = new THREE.Vector3(), _h = new THREE.Vector3();
  const armLen = () => { const L = other() === 'L'; (L ? B.armL : B.armR).getWorldPosition(_s); (L ? B.foreL : B.foreR).getWorldPosition(_e); handGrip(other(), _h); return (_s.distanceTo(_e) + _e.distanceTo(_h)) * persp / (persp - _s.z); };   // shoulder to elbow to palm, its true length in page px (bent or not)
  // The line is a verlet chain in page px (scroll is only the camera): gravity, fixed segment lengths, a tether to the anchor so it never
  // stretches, contact with the ledges' solids, friction where it lies. On the way down he is a heavy point gripped on it at the length he
  // has let out, so his weight pulls the line above him taut and the pendulum that makes is his sway (hx). Once it is free, points held in
  // his hands are pinned to his palms (pin 1: the coil fist, 2: the pulling hand, 3: through the pack's mouth) and the rest stays simulated.
  const G = 1400, SUB = 3, ITER = 24, RAD = Math.max(1, 0.9 * K), WH = 1 / 60;   // px/s2 (hugo3d's page gravity); his inverse mass vs a segment's 1
  let R = null, P = null, dbg = null, last = 0, plantW = 0;
  const end = () => { R = null; P = null; dbg = null; plantW = 0; svg.style.display = 'none'; };
  function finish() { const cb = R && R.cb; end(); if (cb) cb(); }
  function quiet() { const cb = R && R.cb; end(); if (pack.holding === 'rope') setHolding(null); if (cb) cb(); }   // out of sight: put away unseen, so he is free to come back
  function build(ax, ay, fy) {   // the rope as it leaves the pack: a tight zigzag coil just under the anchor, about to fall
    const L = Math.max(size, fy - ay) + size * 1.1, n = Math.max(24, Math.min(90, Math.ceil(L / (6 * K)))), seg = L / n, x = new Float64Array(n + 1), y = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) { x[i] = ax + (i % 2 ? 1 : -1) * (0.2 + 0.3 * Math.random()) * seg * (i ? 1 : 0); y[i] = ay + i * seg * 0.1; }   // loose loops, never the same twice: it lands as a heap, not a stack
    return { n, seg, x, y, px: x.slice(), py: y.slice(), w: new Float64Array(n + 1).fill(1), on: new Int16Array(n + 1).fill(-1), hit: new Uint8Array(n + 1), pin: new Uint8Array(n + 1), att: new Uint8Array(n + 1), ox: new Float64Array(n + 1), oy: new Float64Array(n + 1), tx: new Float64Array(n + 1), ty: new Float64Array(n + 1), ax, ay, pinned: true, rest: seg, fi: 0, h: null };
  }
  const floorsNow = () => { const f = (window.__hugoFloors ? window.__hugoFloors() : []).filter(f => f.support !== false); if (st.climb && st.climb.f && !f.includes(st.climb.f)) f.push(st.climb.f); return f; };
  // Every ledge is a solid, not a line: a heading is its letters (each run of glyph columns a block from its own ink top down to the
  // line's bottom, so the rope drapes into the dips, hangs between words and rests against a letter's side), a box is its whole
  // rect (top and walls), anything else (the page bottom, a rule) a one-way top.
  const solids = (F, ax, ay) => { const S = [], inside = q => ax > q.l && ax < q.r && ay > q.t && ay < q.b, push = q => { if (q.one || !inside(q)) S.push(q); }; for (const f of F) {
    if (f.runs && f.runs.length) { const b = f.yb ?? f.y + 24 * K; for (const u of f.runs) push({ l: u.x1, r: u.x2, t: u.top, b }); }
    else if (f.bh > 4) push({ l: f.x1, r: f.x2, t: f.y, b: f.y + f.bh });   // a box the line starts inside (taller than the view) is no wall to it
    else S.push({ l: f.x1, r: f.x2, t: f.y, b: f.y, one: true }); } return S; };
  function contact(S, i, x, y, px, py, on) {   // push point i out of every solid, through the face it came in by (its last substep position)
    for (let j = 0; j < S.length; j++) { const s = S[j], l = s.l - RAD, r = s.r + RAD, t = s.t - RAD;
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
      const dx = x[j] - x[i], dy = y[j] - y[i]; if (dx > D || dx < -D || dy > D || dy < -D) continue; const d = Math.hypot(dx, dy) || 1e-3; if (d >= D) continue;
      const wi = w[i], wj = w[j], ws = wi + wj; if (!ws) continue; const c = (D - d) / d / ws; x[i] -= dx * c * wi; y[i] -= dy * c * wi; x[j] += dx * c * wj; y[j] += dy * c * wj; hit[i] = hit[j] = 1; }
  }
  const pinAt = k => (k === 1 ? R.cp : k === 2 ? R.pp : R.mp);   // where a pinned point is held this frame
  function step(h, F, hold, steer) {   // one substep: integrate, then project lengths, tether, his grip and hands, contact
    const { n, x, y, px, py, w, on, hit, pin, att } = P, H = P.h; hit.fill(0);
    for (let i = 0; i <= n; i++) { on[i] = -1; if (!w[i]) continue; const vx = (x[i] - px[i]) * 0.998, vy = (y[i] - py[i]) * 0.998; px[i] = x[i]; py[i] = y[i]; x[i] += vx; y[i] += vy + G * h * h; on[i] = -1; }
    if (H && !hold) { const vx = (H.x - H.px) * (H.calm ? 0.9 : 0.999), vy = (H.y - H.py) * 0.999; H.px = H.x; H.py = H.y; H.x += vx + steer * h * h; H.y += vy + G * h * h; }
    const ka = 1 - Math.exp(-h * 30), vcap = size * 3.2 * h;   // a hand closing on the line: the point comes into the palm at a hand's speed (~3 body heights/s at most), it does not teleport there
    for (let i = 0; i <= n; i++) if (att[i] && !pin[i]) { const q = att[i] === 3 ? R.mp : R.pp; if (q) { let dx = (q.x - x[i]) * ka, dy = (q.y - y[i]) * ka; const d = Math.hypot(dx, dy); if (d > vcap) { dx *= vcap / d; dy *= vcap / d; } x[i] += dx; y[i] += dy; } }
    for (let it = 0; it < ITER; it++) {
      for (let i = 0; i <= n; i++) if (pin[i]) { const q = pinAt(pin[i]); if (q) { const c = pin[i] < 3; x[i] = px[i] = q.x + (c ? P.ox[i] : 0); y[i] = py[i] = q.y + (c ? P.oy[i] : 0); } }
      for (let i = 0; i < n; i++) {   // segment lengths
        const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.hypot(dx, dy), ws = w[i] + w[i + 1]; if (d < 1e-6 || !ws) continue;
        const c = (d - P.rest) / d / ws; x[i] += dx * c * w[i]; y[i] += dy * c * w[i]; x[i + 1] -= dx * c * w[i + 1]; y[i + 1] -= dy * c * w[i + 1]; }
      if (P.pinned) for (let i = 1; i <= n; i++) { const dx = x[i] - P.ax, dy = y[i] - P.ay, d = Math.hypot(dx, dy), l = i * P.rest; if (d > l) { x[i] = P.ax + dx * l / d; y[i] = P.ay + dy * l / d; } }   // never longer than the line
      if (H) {
        if (hold) { H.x = H.px = hold.x; H.y = H.py = hold.y; }   // his hand holds it, the rope does not move him
        else if (P.pinned) { const l = P.fi * P.rest, dx = H.x - P.ax, dy = H.y - P.ay, d = Math.hypot(dx, dy); if (d > l) { H.x = P.ax + dx * l / d; H.y = P.ay + dy * l / d; } }   // his weight on the line he has let out
        const g = Math.min(n - 1, Math.floor(P.fi)), u = Math.min(1, P.fi - g), wh = hold ? 0 : WH, a = (1 - u) * w[g], b = u * w[g + 1], ws = wh + (1 - u) * a + u * b;
        if (ws > 0) { const kx = (H.x - (x[g] * (1 - u) + x[g + 1] * u)) / ws, ky = (H.y - (y[g] * (1 - u) + y[g + 1] * u)) / ws; H.x -= wh * kx; H.y -= wh * ky; x[g] += a * kx; y[g] += a * ky; x[g + 1] += b * kx; y[g + 1] += b * ky; }   // his grip: the point on the line at the length let out, moved by both
      }
      if (it % 3 === 2) heap(n, x, y, w, on, F, hit);
      for (let i = 0; i <= n; i++) if (w[i]) contact(F, i, x, y, px, py, on);   // never inside a letter or a box: over it, beside it or under it
    }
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
  function toStow(now) { R.ph = 'stow'; R.t0 = now; R.fd = { i: 0, left: Math.round(J(3, 5.4)), s: null, next: 0, at: [] }; }
  function stroke(now, palm, hs) {   // one pull of hand over hand: reach out along the line, close on it, pull it back to the fist, hand it over
    const rl = R.rl, s = rl.s, n = P.n;
    if (!s) {
      if (rl.fA <= 0 && rl.fT >= n) { if (!rl.doneAt) rl.doneAt = now + J(0.3, 0.55); if (now >= rl.doneAt && coiledAll()) toStow(now); return; }   // the last bight in: he holds the made coil a beat before it goes in
      if (now < rl.next) return;
      const tail = (f, dir, e) => { if ((e - f) * dir > 2) return false; for (let i = f + dir; (i - e) * dir <= 0; i += dir) if (Math.hypot(P.x[i] - R.cp.x, P.y[i] - R.cp.y) > 2.5 * P.rest) return false; return true; };   // the end of a strand already dangles from the fist
      { let took = false; if (rl.fT < n && tail(rl.fT, 1, n)) { for (let i = rl.fT + 1; i <= n; i++) coil(rl, i); rl.fT = n; took = true; } if (rl.fA > 0 && tail(rl.fA, -1, 0)) { for (let i = rl.fA - 1; i >= 0; i--) coil(rl, i); rl.fA = 0; took = true; }
        if (took) { rl.next = now + J(0.08, 0.2); return; } }   // his fingers fold it into the coil, no reach for it
      // He runs his free hand out along the line: it meets the line at the fist, then slides out toward the point he means to take (the furthest
      // one his arm can get to, a loop's length at most) with the line running through his fingers. What is in his palm when it stops is what he
      // closes on, so he never takes the line where his hand is not. Out of reach, the line he has in his fingers comes up with the hand.
      const sh = shoulder(), AL = armLen(), m0 = Math.max(2, Math.round(size * J(0.45, 0.65) / P.rest)), lim = AL * J(0.8, 0.9);
      const within = (f, dir, end) => { let b = null; for (let i = f + 2 * dir; dir > 0 ? i <= end : i >= end; i += dir) if (Math.hypot(P.x[i] - sh.x, P.y[i] - sh.y) <= lim) b = i; return b ?? Math.max(0, Math.min(n, f + 2 * dir)); };
      const iT = rl.fT < n ? within(rl.fT, 1, Math.min(n, rl.fT + m0)) : null, iA = rl.fA > 0 ? within(rl.fA, -1, Math.max(0, rl.fA - m0)) : null;   // both strands from the fist together, as a doubled line is coiled
      const s1 = { ph: 'reach', t0: now, iT, iA, m: m0, meet: true, dm: J(0.1, 0.16), onT: iT != null ? rl.fT : null, onA: iA != null ? rl.fA : null };
      s1.tgt = () => { if (s1.meet) return { x: R.cp.x, y: R.cp.y }; const a = [s1.iT, s1.iA].filter(i => i != null); return { x: a.reduce((s, i) => s + P.x[i], 0) / a.length, y: a.reduce((s, i) => s + P.y[i], 0) / a.length }; };
      const q = s1.tgt(), d = Math.hypot(P.x[iT ?? iA] - R.cp.x, P.y[iT ?? iA] - R.cp.y); s1.dur = s1.dm + Math.min(0.4, J(0.12, 0.2) + d / (size * J(2.5, 3.5)));
      rl.s = s1; return;
    }
    const k = now - s.t0, CT = Math.max(3, 0.045 * size, 1.2 * P.rest), gap = i => Math.hypot(P.x[i] - palm.x, P.y[i] - palm.y);   // in his palm: within a hand's width
    const hold2 = i => { setPin(i, 2); P.ox[i] = P.x[i] - palm.x; P.oy[i] = P.y[i] - palm.y; };   // into his fingers from where it is (eased in, no snap)
    if (s.ph === 'reach') {
      if (s.meet && (k >= s.dm || Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y) < CT)) { s.meet = false;   // the hands are together at the coil: he takes the line beside the fist
        if (s.onT != null) hold2(s.onT = rl.fT + 1); if (s.onA != null) hold2(s.onA = rl.fA - 1); }
      if (!s.meet) {   // the line slides through his loose fingers: once it is taut between his hands, the next bit of it comes into them (a loop's length at most)
        const D = Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y);
        const slide = (on, f, dir, to) => { if (on == null) return null; while ((on - f) * dir < s.m && (on - to) * dir < 0 && D > (on - f) * dir * P.rest * 0.8) { setPin(on, 0); on += dir; hold2(on); } return on; };
        s.onT = slide(s.onT, rl.fT, 1, Math.min(n, (s.iT ?? n) + 2)); s.onA = slide(s.onA, rl.fA, -1, Math.max(0, (s.iA ?? 0) - 2));
      }
      const far = i => i == null || Math.hypot(P.x[i] - R.cp.x, P.y[i] - R.cp.y) <= Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y) + CT;
      if (!s.meet && (k >= s.dur || (s.onT === s.iT && s.onA === s.iA && far(s.iT) && far(s.iA)))) {   // he closes his hand on what is in it
        s.iT = s.onT; s.iA = s.onA; s.g = Math.max(...[s.iT, s.iA].filter(i => i != null).map(gap));
        s.ph = 'pull'; s.t0 = now; s.dur = J(0.2, 0.3) * Math.max(0.75, Math.min(1.35, Math.hypot(palm.x - R.cp.x, palm.y - R.cp.y) / (size * 0.3))); s.from = { ...palm }; rl.tries = 0; }
      return;
    }
    if (s.ph === 'pull') {   // the pulled bight hangs between his hands; at the fist the hand gives it over (no snap: the last 40 % of the pull carries it into the fist)
      const u = sm((k / s.dur - 0.6) / 0.4); R.pp = { x: palm.x + (R.cp.x - palm.x) * u, y: palm.y + (R.cp.y - palm.y) * u };
      if (k >= s.dur) { const mT = s.iT != null ? s.iT - rl.fT : 0, mA = s.iA != null ? rl.fA - s.iA : 0; for (let t = 1; t <= Math.max(mT, mA); t++) { const k0 = rl.k; if (t <= mT) coil(rl, rl.fT + t); if (t <= mA) { const i = rl.fA - t, two = t <= mT; if (two) rl.k = k0; coil(rl, i); if (two && P.pin[i] === 1) { P.tx[i] += 1.6 * RAD; rl.k = Math.max(rl.k, k0 + 1); } } }
        const fed = ((s.iT != null ? s.iT - rl.fT : 0) + (s.iA != null ? rl.fA - s.iA : 0)) * P.rest;
        if (s.iT != null) rl.fT = s.iT; if (s.iA != null) rl.fA = s.iA; rl.coiled += fed; rl.strokes.push({ t: now, fed: +fed.toFixed(1), dur: +(now - s.t0).toFixed(3), gap: +(s.g || 0).toFixed(1), ct: +CT.toFixed(1), miss: s.miss || 0 });
        rl.s = null; rl.next = now + J(0.02, 0.1); }
    }
  }
  function feed(now) {   // the fist is at the pack's mouth: the coil goes in through it a fistful at a time; what is still outside follows the chain in
    const fd = R.fd, n = P.n;
    if (fd.i > n) return;
    if (!fd.s) { if (now < fd.next) return; const c = Math.max(1, Math.ceil((n + 1 - fd.i) / Math.max(1, fd.left))); fd.s = { t0: now, dur: J(0.16, 0.3), a: fd.i, b: Math.min(n, fd.i + c - 1) }; fd.left--; }
    const s = fd.s, k = now - s.t0;
    for (let i = s.a; i <= s.b; i++) if (P.pin[i] !== 3) { if (P.pin[i]) setPin(i, 0); P.att[i] = 3; }
    if (k >= s.dur) { for (let i = s.a; i <= s.b; i++) { const d = Math.hypot(P.x[i] - R.mp.x, P.y[i] - R.mp.y); fd.at.push(+d.toFixed(2)); setPin(i, 3); } fd.i = s.b + 1; fd.s = null; fd.next = now + J(0.05, 0.14); }
  }
  function tick() {
    if (!R) return;
    requestAnimationFrame(tick);
    const now = performance.now() / 1000, C = st.climb, drawn = canvas.style.visibility !== 'hidden', dt = Math.min(1 / 30, Math.max(0, now - (last || now))); last = now;
    if (now - R.born > 40) return quiet();   // never a rope left out
    if (R.ph === 'down' && !(C && C.rope)) { if (P && P.h && drawn) toReel(now); else return quiet(); }   // pulled off the rope mid-descent (picked up): his fist keeps its grip, the jerk frees the top; never on it yet: unseen, put away
    if (R.ph !== 'down' && !drawn) return quiet();   // scrolled out of sight while he works it
    if (R.ph === 'tug' && P && P.pinned && (st.held || st.air || (st.mode === 'walk' && st.amt > 0.15))) toReel(now);   // carried or sent off before the tug: the pull of going frees it, he keeps hold
    if (!P) P = build(R.ax, R.ay, C && C.f ? C.f.y : R.ay + innerHeight);
    const F = solids(floorsNow(), P.ax, P.ay), hs = drawn ? [grip('L'), grip('R')].sort((a, b) => a.y - b.y) : [];
    let hold = null, steer = 0;
    if (R.ph === 'down') {   // he lets the line out through his hands: the grip is the length between the anchor and them
      const my = hs.length ? (hs[0].y + hs[1].y) / 2 : st.y - size * 0.7, fi = Math.min(P.n, (my - P.ay) / P.rest);
      if (fi > 1 && !P.h) P.h = { x: P.ax, y: P.ay + fi * P.rest, px: P.ax - (calm ? 0 : 0.8 * K * (Math.random() < 0.5 ? -1 : 1)), py: P.ay + fi * P.rest };   // he takes his weight on it: a small swing from stepping on
      if (P.h) { P.fi = Math.max(P.fi, fi);
        const u = C ? C.u || 0 : 0, near = sm((u - 0.75) / 0.25); P.h.calm = u > 0.8;   // feet nearly down: he steadies himself
        steer = (C ? C.x0 - P.h.x : 0) * 30 * (1 + 12 * near) + (calm ? 0 : Math.cos(st.y / (0.16 * size)) * 160 * K * (1 - u)); }   // toward his spot (hugo3d may move it; his feet find it at the end), and his hand-over-hand pumps it
    } else if (R.ph === 'tug') {   // on his feet, the rope still hooked above: his rope hand keeps it while the line slides through it as he lowers himself
      hold = hs.length ? grip(hand()) : { x: st.x, y: st.y - size * 0.6 };
      if (!P.h) P.h = { x: hold.x, y: hold.y, px: hold.x, py: hold.y };
      if (P.pinned) P.fi = Math.min(P.n - 1, Math.max(P.fi, Math.hypot(hold.x - P.ax, hold.y - P.ay) / P.rest));
      const k = now - R.s0;
      if (R.sub === 'absorb' && k >= R.ab.ta + R.ab.tr + R.ab.ts) { R.sub = 'seat'; R.s0 = now; R.settled = true; }   // steady: hugo3d turns him and sits or stands him
      else if (R.sub === 'seat' && !C) { const sat = st.mode === 'sit' && (st.sitK || 0) > 0.97; if ((sat || (st.mode !== 'sit' && k > R.ab.wait)) && !R.ready) R.ready = now + J(0.08, 0.3); if (R.ready && now >= R.ready) { R.sub = 'yank'; R.s0 = now; R.yk = { at: J(0.16, 0.26), dur: J(0.45, 0.62) }; } }
      else if (R.sub === 'yank') { if (P.pinned && k >= R.yk.at + 0.07) P.pinned = false; if (k >= R.yk.dur) toReel(now); }   // the jerk frees the top end
    }
    if ((R.ph === 'reel' || R.ph === 'stow') && P) {   // coil points ease onto their loops at a hand's pace (no snap); in the stow the coil draws up tight over the open mouth
      const e = Math.min(1, dt * 10), near = R.ph === 'stow' && R.mp && R.cp ? (pack.gated ? 1 : 1 - sm(Math.hypot(R.cp.x - R.mp.x, R.cp.y - R.mp.y) / (0.4 * size))) : 0, g = 1 - 0.65 * near;   // nearing the mouth the coil draws up tight over it
      for (let i = 0; i <= P.n; i++) if (P.pin[i] === 2) { P.ox[i] *= 1 - e; P.oy[i] *= 1 - e; } else if (P.pin[i] === 1) { const tx = P.tx[i] * g, ty = (P.ty[i] - near * 2.1 * (R.rl ? R.rl.lr : 0.09 * size)) * g; P.ox[i] += (tx - P.ox[i]) * e; P.oy[i] += (ty - P.oy[i]) * e; }
    }
    if (R.ph === 'reel' || R.ph === 'stow') {
      const busy = st.held || st.air || !hs.length;
      R.cp = hs.length ? grip(hand()) : { x: st.x, y: st.y - size * 0.6 };
      if (R.ph === 'stow' && pack.coilW) { R.cp = toPage(pack.coilW(_v)); R.mp = toPage(pack.mouthW(_v)); }
      if (R.ph === 'reel') { const palm = hs.length ? grip(other()) : R.cp;
        if (busy && R.rl.s) { for (let i = 0; i <= P.n; i++) { if (P.pin[i] === 2) setPin(i, 0); P.att[i] = 0; } R.rl.s = null; R.rl.next = now + J(0.2, 0.5); }   // grabbed or airborne mid-pull: the bight slips out of the pulling hand, the fist keeps the coil
        R.pp = palm; if (!busy) stroke(now, palm, hs); }
      if (R.ph === 'stow') {
        if (!R.stowing) { if (pack.holding !== 'rope') return finish(); if (!pack.busy) { R.stowing = true; pack.stow(() => !!R && R.ph === 'stow' && R.fd.i <= P.n && performance.now() / 1000 - R.t0 < 15).then(() => { if (R && R.ph === 'stow') finish(); }); } }
        if (pack.gated) feed(now);
        if (R.fd.i > P.n) { svg.style.display = 'none'; dbg = { ...dbg, ph: R.ph, fed: R.fd.at.length, fedAt: R.fd.at }; return; }
      }
    }
    P.w[0] = P.pinned || P.pin[0] ? 0 : 1; if (P.pinned) { P.x[0] = P.px[0] = P.ax; P.y[0] = P.py[0] = P.ay; }
    const h = dt / SUB; if (h > 0) for (let i = 0; i < SUB; i++) step(h, F, hold, steer);
    const i0 = R.ph === 'stow' && R.fd.i > 0 && R.mp ? R.fd.i : 0;   // what is through the mouth is inside the pack: the line ends at the opening
    let d = i0 ? `M${R.mp.x.toFixed(1)} ${R.mp.y.toFixed(1)}L${P.x[i0].toFixed(1)} ${P.y[i0].toFixed(1)}` : `M${P.x[0].toFixed(1)} ${P.y[0].toFixed(1)}`;
    for (let i = i0 + 1; i < P.n; i++) d += `Q${P.x[i].toFixed(1)} ${P.y[i].toFixed(1)} ${((P.x[i] + P.x[i + 1]) / 2).toFixed(1)} ${((P.y[i] + P.y[i + 1]) / 2).toFixed(1)}`;
    d += `L${P.x[P.n].toFixed(1)} ${P.y[P.n].toFixed(1)}`;
    path.setAttribute('d', d); svg.style.display = ''; const inBag = R.ph === 'stow' && R.mp && R.cp && (pack.gated || Math.hypot(R.cp.x - R.mp.x, R.cp.y - R.mp.y) < 0.12 * size); svg.style.zIndex = R.ph === 'stow' ? 9999 : 9997;   // the coil in his fist is in front of the swung pack if (inBag) { rim.setAttribute('height', 1e5 + R.mp.y); path.setAttribute('clip-path', `url(#${cid})`); } else path.removeAttribute('clip-path');   // going in through the mouth it is over the pack (the open pack faces him), else under his canvas: his hands and body cover it
    const rl = R.rl, fd = R.fd;
    dbg = { ph: R.ph, sub: R.sub, d, hands: hs, ax: P.ax, ay: P.ay, n: P.n, seg: P.seg, fi: P.fi, x: Array.from(P.x), y: Array.from(P.y), vx: Array.from(P.x, (v, i) => (v - P.px[i]) / (h || 1)), vy: Array.from(P.y, (v, i) => (v - P.py[i]) / (h || 1)), on: Array.from(P.on, (j, i) => (j >= 0 ? F[j].t - RAD : (q => q ? q.t - RAD : null)(F.find(q => !q.one && P.x[i] > q.l - RAD && P.x[i] < q.r + RAD && q.t - RAD >= P.y[i] && q.t - RAD - P.y[i] < 14 * RAD)))), H: P.h && { x: P.h.x, y: P.h.y },
      pin: Array.from(P.pin), cp: R.cp, pp: R.pp, rs: rl && rl.s ? { fT: rl.fT, fA: rl.fA, iT: rl.s.iT, iA: rl.s.iA, q: rl.s.tgt(), sh: shoulder(), AL: armLen(), tries: rl.tries || 0 } : null, mp: R.mp, coiled: rl ? rl.coiled : 0, strokes: rl ? rl.strokes : [], stroke: rl && rl.s ? rl.s.ph : null, fed: fd ? fd.at.length : 0, fedAt: fd ? fd.at : [], gated: !!pack.gated, plant: plantW };
  }
  const mixv = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
  const legs = (tL, sL, tR, sR, w) => { if (w <= 0) return; mix(B.thighL, tL, 0, 0, w); mix(B.shinL, sL, 0, 0, w); mix(B.thighR, tR, 0, 0, w); mix(B.shinR, sR, 0, 0, w); };
  return {
    lead: LEAD,
    get out() { return !!R && R.ph !== 'stow'; },   // the rope is the line, not yet a coil going into the pack
    get busy() { return !!R; },   // the rope (line or loose coil) is rope.js's to put away: the pack does not snatch it
    get ph() { return R ? R.ph : null; }, get dbg() { return dbg; }, get settled() { return !!R && !!R.settled; }, get plantW() { return plantW; },
    get hx() { return R && R.ph === 'down' && P && P.h ? P.h.x : null; },   // hugo3d: his x on the rope, the pendulum his weight makes of it
    // hugo3d climbDown: he is out of sight above the view, so the take is not seen; the rope falling in from the top edge is.
    start() {   // a book or the seed bag in hand goes back unseen, above the view, as the rope comes out (a coil still on its way into the pack comes out again)
      const now = performance.now() / 1000; setHolding('rope'); const had = !!R; R = { ph: 'down', t0: now, born: now, ax: st.x, ay: scrollY - 12, leg: Math.random() < 0.5 ? 'L' : 'R' }; P = null; last = 0; if (!had) requestAnimationFrame(tick); return true; },   // the anchor is a page point: scrolling after this moves the camera, not the rope
    landed(cb, o = {}) {   // feet on the ledge: they take his weight, he steadies, (sits,) tugs it free, gathers it, stows it, then cb (his own life goes on)
      if (!R) return cb && cb(); const now = performance.now() / 1000, v = Math.max(0, Math.min(1.2, o.v ?? 0.3));
      R.ph = 'tug'; R.sub = 'absorb'; R.t0 = R.s0 = now; R.cb = cb; R.settled = false;
      R.ab = { A: (0.16 + 0.42 * v) * J(0.85, 1.15), ta: J(0.08, 0.13) + 0.05 * v, tr: J(0.26, 0.42), ts: J(0.1, 0.22), let: J(0.5, 0.9), wait: J(0.15, 0.35), sit: !!o.sit };   // deeper and longer the faster his feet met it
    },
    pose() {   // his arms (and legs while he lands), before the springs (called from the pack's pose hook)
      plantW = 0; if (!R) return;
      const now = performance.now() / 1000, C = st.climb;
      if (R.ph === 'down') {   // hand over hand: one high on the rope, one at his chest, changing over with the height he has come down
        const a = 0.5 + 0.5 * Math.sin(st.y / (0.16 * size)), hi = [[0.0, 1, 0.3], [-0.08, 1, 0.2]], lo = [[0.02, 0.45, 0.75], [-0.1, 1, 0.25]];
        armMix('L', mixv(hi[0], lo[0], a), mixv(hi[1], lo[1], a), 1); armMix('R', mixv(hi[0], lo[0], 1 - a), mixv(hi[1], lo[1], 1 - a), 1);
        if (C && C.rope && C.yTo != null) { const wr = sm(1 - (C.yTo - st.y) / (size * 0.9)), l = R.leg === 'L';   // his feet reach for the ledge: legs long, the leading one a little ahead, toes down
          legs(l ? -0.2 : 0.05, l ? 0.08 : 0.14, l ? 0.05 : -0.2, l ? 0.14 : 0.08, wr); }
        return;
      }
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
          armMix(hand(), mixv(UP[0], [0.15, 0.25, 0.7], y), mixv(UP[1], [0.0, 0.7, 0.6], y), 1);
        }
        return;
      }
      if (R.ph === 'reel') {   // the fist at his belly holds the coil; the other hand reaches out along the line and pulls each bight back to it
        armMix(hand(), HOLD[0], HOLD[1], 1);
        const s = R.rl && R.rl.s; if (!s || !aim) { armMix(other(), HOLD[0], HOLD[1], 0.85); return; }
        const k = now - s.t0, q = s.tgt();
        if (s.ph === 'reach' && R.pp && k > s.dur * 0.5) {   // he watches his hand onto the line: the aim is corrected by where the palm actually is (his turn and the arm's bend throw a plain aim off)
          const dt = Math.min(1 / 30, Math.max(0, now - (s.lt || now))); s.cx = (s.cx || 0) + (q.x - R.pp.x) * Math.min(1, dt * 9); s.cy = (s.cy || 0) + (q.y - R.pp.y) * Math.min(1, dt * 9);
          const c = Math.hypot(s.cx, s.cy), cap = size * 0.25; if (c > cap) { s.cx *= cap / c; s.cy *= cap / c; } }
        s.lt = now; const dir = aim(other(), q.x + (s.cx || 0), q.y + (s.cy || 0));
        if (s.ph === 'reach') { const e = sm(k / s.dur); armMix(other(), mixv(HOLD[0], dir, e), mixv(HOLD[1], dir, e), 1); s.dir = dir; }
        else { const e = sm(k / s.dur), d0 = s.dir || dir; armMix(other(), mixv(d0, HOLD[0], e), mixv(d0, HOLD[1], e), 1); }
      }
    },
  };
}
