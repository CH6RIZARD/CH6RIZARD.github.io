// COPY (2026-12-18) of C:/surgents/entity-plug-in/beings/cast_body.src.js for the portfolio's hero cast (cast3d.src.js); only change: body(id) takes the being id.
// THE DESKTOP CAST (owner 12-18: "replace Hugo on the desktop with the character lab Void character and add the 3 new designs I made").
// SOURCE of beings/cast_body.js. One body module for all four; window.__beingId (render_live.py) picks the set from cast_sets.json
// (the owner's Void Character Studio sets: "the one" = the lab Void, REVAMP RICKY / ZION / KELECHI). Build (from C:/apps/void-overlay):
//   NODE_PATH=C:/apps/the-void/void-app/node_modules npx esbuild@0.25.10 C:/surgents/entity-plug-in/beings/cast_body.src.js --bundle --format=esm --minify --external:three --outfile=C:/surgents/entity-plug-in/beings/cast_body.js
// The figure is the app's own (voidFigure.ts: the locked head and face, the HL neck scribble, proportion lock P = blender/void_char.py),
// generalised to the Studio's wardrobe: TOPS jacket / hoodie / track / ringer, BOTTOMS wide / shorts / carpenter, each set's own colours.
// The adapter onto the kernel's bones is beings/void_body.src.js's, unchanged, plus: the top's upper half rides the chest (it bends
// with him), and packB (hips / head reference for backpack.js, which measures and straps the pack onto the bone named 'spine').
import * as THREE from 'three';
import { FACE, vnoise } from 'C:/apps/the-void/void-app/src/features/loading/voidFigure.ts';
import CAST from './cast_sets.json';

const HL = { hNeckH: 0.18, hNeckRx: 0.115, hNeckRy: 0.095, hLoops: 520, hLine: 0.0045, hLoose: 0.3, hSeed: 8 };
const P = { neck_h: HL.hNeckH, neck_rx: HL.hNeckRx, neck_ry: HL.hNeckRy, ct: 0.75, arm_len: 1.15, arm_r: 0.1, hand_r: 0.12, hip_z: -0.5, hip_x: 0.2, leg_len: 1.8, shoe: [0.22, 0.4, 0.13] };
// wardrobe: torso lathe (len = hem height, hem / shoulder radii, depth = front-back squash), sleeve (full | short), cuff (flare | rib)
const TOPS = {
  jacket: { len: -0.72, hem: 0.46, shoulder: 0.4, depth: 0.72, up: 1.0, sleeve: 'full', cuff: 'flare', band: 0 },
  hoodie: { len: -0.66, hem: 0.43, shoulder: 0.42, depth: 0.8, up: 1.1, sleeve: 'full', cuff: 'rib', band: 0.07, hood: 1, pocket: 1 },
  track: { len: -0.66, hem: 0.41, shoulder: 0.4, depth: 0.74, up: 1.0, sleeve: 'full', cuff: 'rib', band: 0.05, collar: 1, zip: 1, stripes: 1 },
  ringer: { len: -0.6, hem: 0.39, shoulder: 0.38, depth: 0.7, up: 1.04, sleeve: 'short', cuff: 'ring', band: 0, ring: 1 },
};
const BOTTOMS = {
  wide: { top: 0.21, knee: 0.23, bot: 0.33, end: 'ankle' },
  carpenter: { top: 0.21, knee: 0.215, bot: 0.25, end: 'ankle', pocket: 1, loop: 1 },
  shorts: { top: 0.22, knee: 0.235, bot: 0.25, end: 'knee' },
};
export const SETS = Object.fromEntries(CAST.cast.map(c => [c.id, c]));
const whoAmI = () => (typeof window !== 'undefined' && window.__beingId) || 'void';

const d2r = THREE.MathUtils.degToRad;
const rngOf = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function lathe(profile, seg = 48, smooth = 6) {
  const pts = profile.slice().reverse().map(([r, z]) => new THREE.Vector2(Math.max(r, 0), z));
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(Math.max(8, pts.length * smooth)), seg);
  g.rotateX(Math.PI / 2); return g;
}
function deform(g, fn) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  p.needsUpdate = true; g.computeVertexNormals(); return g;
}
const sphereGeo = (sx, sy, sz, seg = 32) => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.6)).scale(sx, sy, sz);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function scribble() {
  const rnd = rngOf(HL.hSeed), pts = []; let z = 0, vz = 0, cx = 0, cy = 0; const u = (a, b) => a + (b - a) * rnd();
  for (let i = 0; i < HL.hLoops; i++) {
    const th = i * 0.42 + u(-0.25, 0.25);
    vz = Math.max(-0.03, Math.min(0.03, vz + u(-0.01, 0.01))); z = Math.min(P.neck_h, Math.max(0, z + vz + 0.0015));
    cx = Math.max(-P.neck_rx * 0.25, Math.min(P.neck_rx * 0.25, cx + u(-0.01, 0.01))); cy = Math.max(-P.neck_ry * 0.25, Math.min(P.neck_ry * 0.25, cy + u(-0.01, 0.01)));
    const rr = u(HL.hLoose, 1); pts.push(new THREE.Vector3(cx + P.neck_rx * rr * Math.cos(th), cy + P.neck_ry * rr * Math.sin(th), z + 0.06 * Math.sin(th) * P.neck_h));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, HL.hLine, 4);
}
function nubGeo(size, thumb) {
  return deform(new THREE.SphereGeometry(1, 28, 18), (co) => { co.x *= size * 0.85; co.y *= size * 0.7; co.z *= size * 1.25;
    const b = Math.exp(-(((co.x - thumb * size * 0.6) ** 2 + (co.y + size * 0.3) ** 2 + (co.z - size * 0.2) ** 2) / (size * 0.35) ** 2)); co.x += thumb * b * size * 0.35; });
}
function shoeGeo() {
  const [sx, sy, sz] = P.shoe;
  return deform(new THREE.SphereGeometry(1, 32, 20), (co) => { co.x *= sx; co.y *= sy; co.z *= sz;
    if (co.y < 0) { const t = -co.y / sy; co.x *= 1 + 0.18 * t; co.z += 0.05 * t * t; } if (co.z < -sz * 0.6) co.z = -sz * 0.6 - (co.z + sz * 0.6) * 0.3; });
}
function headGeo() {
  const F = FACE, fz = -F.height * F.flat;
  return deform(new THREE.SphereGeometry(1, 96, 64), (co) => {
    const nx = co.x, ny = co.y, nz = co.z, ls = F.lumpScale, off = F.seed * 7.31;
    const k = 1 + F.lump * (vnoise(nx * ls + off, ny * ls, nz * ls + off) * 1.6 + vnoise(nx * ls * 2.7, ny * ls * 2.7 + off, nz * ls * 2.7) * 0.5);
    co.set(nx * F.width * k, ny * F.depth * k, nz * F.height * k); if (co.z < fz) co.z = fz + (co.z - fz) * 0.22;
    const p = Math.exp(-(((nx + 0.55) ** 2 + (ny + 0.6) ** 2 + (nz + 0.55) ** 2) / 0.35)); co.x += F.pinch * p * F.width * 0.5; co.z += F.pinch * p * F.height * 0.35;
  });
}

// the figure's toon look: a three band matcap (key upper left, as the studio refs), unlit by the page's lights, never tone mapped,
// and the inverted-hull outline (void_body.src.js)
function looks(s) {
  const N = 64, px = new Uint8Array(N * N * 4), L = [-0.42, 0.55, 0.72], ln = Math.hypot(...L);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, r2 = x * x + y * y, z = Math.sqrt(Math.max(0, 1 - r2));
    const d = (x * L[0] + y * L[1] + z * L[2]) / ln, v = r2 > 1 ? 0.36 : d > 0.55 ? 0.92 : d > 0.08 ? 0.64 : 0.38, q = (j * N + i) * 4;
    px[q] = px[q + 1] = px[q + 2] = Math.round(v * 255); px[q + 3] = 255; }
  const matcap = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); matcap.magFilter = matcap.minFilter = THREE.NearestFilter; matcap.needsUpdate = true;
  const mc = c => new THREE.MeshMatcapMaterial({ color: c, matcap, toneMapped: false });
  // On the near-black page his dark trousers, shoes and outline were the page's own colour, and he read as a torso floating over the letters
  // (owner 12-24): dark cloth is lifted just enough to be seen there, its hue kept, and the outline is a soft edge light. The light theme keeps the set's colours.
  const dark = typeof document !== 'undefined' && document.documentElement.dataset.theme !== 'light', lift = c => { const k = new THREE.Color(c); if (!dark) return k; const h = k.getHSL({}); return h.l < 0.3 ? k.setHSL(h.h, h.s * 0.85, 0.17 + h.l * 0.55) : k; };
  const outline = new THREE.MeshBasicMaterial({ color: dark ? '#45434f' : '#17121f', side: THREE.BackSide, toneMapped: false });
  const W = { value: 0.012 };
  outline.onBeforeCompile = (sh) => { sh.uniforms.outlineW = W; sh.vertexShader = 'uniform float outlineW;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position ) + normal * outlineW;'); };
  // cap = the head (the Studio's cap colour), skin = hands / legs, under = the set's accent (hood lining, ringer bands, track stripes)
  return { outline, M: { cap: mc(s.capColor), skin: mc(s.skin), neck: new THREE.MeshBasicMaterial({ color: s.neckColor, toneMapped: false }), top: mc(s.topColor),
    under: mc(s.underColor), bottom: mc(lift(s.botColor)), shoe: mc(lift(s.shoeColor)), eye: mc(FACE.eyeColor), brow: mc(FACE.browColor) } };
}

export function* buildCast(scene, s) {   // in steps (yield): made in one go it held a slow phone for 0.6 s a body (12-24)
  const T = TOPS[s.top] || TOPS.jacket, B = BOTTOMS[s.bottom] || BOTTOMS.wide, ct = P.ct, { M, outline } = looks(s);
  const node = (parent, pos = [0, 0, 0]) => { const e = new THREE.Object3D(); e.rotation.order = 'ZYX'; e.position.set(...pos); parent.add(e); return e; };
  const bone = (parent, pos = [0, 0, 0], name = '') => { const b = new THREE.Bone(); b.name = name; b.rotation.order = 'ZYX'; b.position.set(...pos); parent.add(b); return b; };
  const mesh = (geo, role, parent, pos, line = true) => { const m = new THREE.Mesh(geo, M[role]); if (pos) m.position.set(...pos);
    if (line) { const o = new THREE.Mesh(geo, outline); o.userData.outline = true; m.add(o); } parent.add(m); return m; };
  const binds = [];
  const skinned = (geo, role, parent, bones, weights, offset) => {
    if (offset) geo.translate(...offset);
    const pos = geo.attributes.position, n = pos.count, idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i); const list = weights(v).filter(([, w]) => w > 1e-4).slice(0, 4), sum = list.reduce((t, [, w]) => t + w, 0) || 1;
      list.forEach(([b, w], k) => { idx[i * 4 + k] = b; wt[i * 4 + k] = w / sum; }); if (!list.length) wt[i * 4] = 1; }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wt, 4));
    const m = new THREE.SkinnedMesh(geo, M[role]); m.frustumCulled = false; parent.add(m);
    const o = new THREE.SkinnedMesh(geo, outline); o.userData.outline = true; o.frustumCulled = false; parent.add(o);
    binds.push(() => { const sk = new THREE.Skeleton(bones); m.bind(sk); o.bind(sk); }); return m;
  };
  const root = node(scene, [0, 0, 2.3]), torso = node(root), upper = node(torso);   // upper: what rides the chest (collar, hood, zip)
  // top: one continuous garment; its upper half on 'spine' (rides the chest), its hem on the thighs
  const sh = T.shoulder, hem = T.hem, len = T.len, bd = T.band;
  const prof = [[0, ct + 0.04], [0.17, ct + 0.03], [0.24, ct - 0.04], [sh * 0.9, ct - 0.2], [sh, ct - 0.34], [sh * 0.97, ct - 0.7 * (len / -0.72)],
    [hem * 0.93, len + 0.25], [hem, len + 0.03 + bd], ...(bd ? [[hem * 0.9, len + bd * 0.6], [hem * 0.88, len + 0.01]] : []), [hem * (bd ? 0.86 : 0.97), len]];
  const topRoot = bone(torso, [0, 0, 0], 'spine'), hemL = bone(topRoot, [P.hip_x, 0, P.hip_z]), hemR = bone(topRoot, [-P.hip_x, 0, P.hip_z]);
  skinned(lathe(prof, 64).scale(1, T.depth, 1), 'top', torso, [topRoot, hemL, hemR], (v) => { const h = smooth(-0.12, len + 0.05, v.z), side = smooth(-0.32, 0.32, v.x); return [[0, 1 - h], [1, h * side], [2, h * (1 - side)]]; });
  yield;
  const fy = z => -T.depth * (hem + (sh - hem) * smooth(len, ct - 0.34, z)) - 0.005;   // the garment's front face at height z (for things sewn on it)
  if (T.hood) {   // a hood lying folded behind the neck: the outer shell in the top colour, its lining (the set's accent) showing at the rim
    const hood = mesh(new THREE.TorusGeometry(0.2, 0.075, 14, 36, Math.PI * 1.55).rotateZ(-Math.PI * 0.275 + Math.PI / 2).scale(1.05, 0.95, 0.75), 'top', upper, [0, 0.04, ct - 0.02]);
    hood.rotation.x = d2r(-18);
    const lin = mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 36, Math.PI * 1.4).rotateZ(-Math.PI * 0.2 + Math.PI / 2).scale(1.05, 0.95, 0.75), 'under', upper, [0, 0.02, ct + 0.03], false); lin.rotation.x = d2r(-18);
    mesh(sphereGeo(0.26, 0.17, 0.24), 'top', upper, [0, 0.27, ct - 0.18]);   // the hood's bag hanging down his back
    for (const sx of [1, -1]) mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 6).rotateX(Math.PI / 2), 'under', upper, [sx * 0.06, fy(ct - 0.16) + 0.01, ct - 0.16], false);   // drawstrings
  }
  if (T.pocket) mesh(new THREE.BoxGeometry(0.42, 0.04, 0.2).translate(0, 0, 0), 'top', torso, [0, fy(len + 0.24) - 0.005, len + 0.24]);   // kangaroo pocket
  if (T.collar) mesh(lathe([[0.2, 0.0], [0.19, 0.06], [0.17, 0.1]], 32, 3).scale(1, 0.92, 1), 'top', upper, [0, 0, ct - 0.02]);   // standing collar
  if (T.zip) mesh(new THREE.BoxGeometry(0.022, 0.02, ct - len - 0.06).translate(0, 0, (ct + len) / 2 - 0.02), 'under', upper, [0, fy(0) + 0.004, 0], false);
  if (T.ring) mesh(new THREE.TorusGeometry(0.205, 0.028, 8, 32).scale(1, 0.92, 1), 'under', upper, [0, 0, ct + 0.0]);   // ringer collar band

  yield;
  // neck + the locked head and face
  const neck = node(torso, [0, 0, ct - 0.02]);
  mesh(scribble(), 'neck', neck, null, false);
  const F = FACE, fz = -F.height * F.flat, bottomZ = fz - F.height * (1 - F.flat) * 0.22;
  const head = node(neck, [0, 0, P.neck_h - 0.02 - bottomZ]);
  const cap = mesh(headGeo(), 'cap', head); cap.rotation.y = d2r(F.roll);
  root.updateMatrixWorld(true); yield;
  const ray = new THREE.Raycaster();
  const onSkin = (x, z, lift) => {
    const o = head.localToWorld(new THREE.Vector3(x, -4, z)), d = new THREE.Vector3(0, 1, 0).transformDirection(head.matrixWorld);
    ray.set(o, d); const hit = ray.intersectObject(cap, false)[0];
    const g = new THREE.Group(); g.up.set(0, 0, 1); head.add(g);
    if (!hit || !hit.face) { g.position.set(x, -F.depth, z); g.lookAt(head.localToWorld(new THREE.Vector3(x, -5, z))); return g; }
    const n = hit.face.normal.clone().transformDirection(cap.matrixWorld);
    g.position.copy(head.worldToLocal(hit.point.clone().addScaledVector(n, lift))); head.updateMatrixWorld(true); g.lookAt(hit.point.clone().addScaledVector(n, 1)); return g;
  };
  const bw = F.browThick, bl = F.browLen, dd = (bw / 2) * Math.tan(d2r(F.browShear)), bs = new THREE.Shape();
  bs.moveTo(-dd, -bw / 2); bs.lineTo(bl - dd, -bw / 2); bs.lineTo(bl + dd, bw / 2); bs.lineTo(dd, bw / 2); bs.closePath();
  const browG = new THREE.ExtrudeGeometry(bs, { depth: F.browDepth, bevelEnabled: false });
  const eyeG = new THREE.CylinderGeometry(F.eyeR, F.eyeR, F.eyeDepth, 48).rotateX(Math.PI / 2).translate(0, 0, F.eyeDepth / 2);
  const fa = d2r(F.browAngle), reach = F.browReach * F.eyeR;
  for (const sx of [1, -1]) {
    mesh(eyeG, 'eye', onSkin(sx * F.eyeX, F.eyeZ, 0));
    const qx = sx * (F.eyeX + F.browSpread), qz = F.eyeZ + F.browBite * F.eyeR;
    const slab = mesh(browG, 'brow', onSkin(qx + sx * Math.cos(fa) * (bl / 2 - reach), qz + Math.sin(fa) * (bl / 2 - reach), F.browLift));
    slab.position.set(-sx * Math.cos(fa) * bl / 2, -Math.sin(fa) * bl / 2, 0); slab.rotation.z = sx > 0 ? fa : Math.PI - fa; yield;
  }

  const parts = {}, legBones = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const a = P.arm_r, half = P.arm_len / 2, up = T.up;
    const shoulder = node(torso, [sx * (sh + 0.02), 0, ct - 0.3]), elbow = node(shoulder, [0, 0, -half]);
    mesh(sphereGeo(a * 1.12 * up, a * 1.12 * up, a * 1.12 * up), 'top', shoulder);
    if (T.sleeve === 'short') {   // ringer tee: a short sleeve with its band, the arm bare below
      const sl = mesh(lathe([[a * 1.16 * up, 0.06], [a * 1.22 * up, -half * 0.2], [a * 1.2 * up, -half * 0.46]], 36), 'top', shoulder); sl.scale.set(1, 0.92, 1);
      mesh(new THREE.TorusGeometry(a * 1.19 * up, 0.024, 8, 28).scale(1, 0.92, 1), 'under', shoulder, [0, 0, -half * 0.46]);
      mesh(lathe([[a * 0.82, -half * 0.3], [a * 0.84, -half * 0.6], [a * 0.78, -half]], 28), 'skin', shoulder);
      mesh(sphereGeo(a * 0.78, a * 0.78, a * 0.78, 20), 'skin', elbow);
      mesh(lathe([[a * 0.78, 0.02], [a * 0.8, -half * 0.4], [a * 0.66, -half + 0.02]], 28), 'skin', elbow);
    } else {
      const upperArm = mesh(deform(lathe([[a * 1.12 * up, 0.06], [a * 1.18 * up, -half * 0.2], [a * 1.06 * up, -half * 0.5], [a * 1.12 * up, -half * 0.75], [a * 0.98 * up, -half]], 36),
        (co) => { co.y += 0.035 * Math.sin(Math.PI * Math.min(1, -co.z / half)); }), 'top', shoulder); upperArm.scale.set(1, 0.9, 1);
      mesh(sphereGeo(a * up, a * up, a * up, 20), 'top', elbow);
      const cuff = T.cuff === 'flare'
        ? [[a * 0.98, 0.04], [a * 1.08, -half * 0.18], [a * 1.0, -half * 0.36], [a * 1.18, -half * 0.52], [a * 1.12, -half * 0.68], [a * 1.42, -half * 0.88], [a * 1.55, -half], [a * 1.4, -half - 0.015]]
        : [[a * 0.98 * up, 0.04], [a * 1.06 * up, -half * 0.2], [a * 1.04 * up, -half * 0.5], [a * 1.0 * up, -half * 0.8], [a * 0.84, -half * 0.86], [a * 0.82, -half], [a * 0.78, -half - 0.01]];
      const fore = mesh(deform(lathe(cuff, 36), (co) => { co.y -= 0.03 * Math.sin(Math.PI * Math.min(1, -co.z / half)); }), 'top', elbow); fore.scale.set(1, 0.88, 1);
      if (T.stripes) for (const k of [-1, 1]) {   // track jacket: two stripes down the outside of each sleeve, the set's accent
        mesh(new THREE.BoxGeometry(0.018, 0.012, half * 0.95).translate(0, 0, -half * 0.5), 'under', shoulder, [sx * a * 1.1 * up, k * 0.022, 0], false);
        mesh(new THREE.BoxGeometry(0.018, 0.012, half * 0.8).translate(0, 0, -half * 0.42), 'under', elbow, [sx * a * 1.02 * up, k * 0.022, 0], false);
      }
    }
    const wrist = node(elbow, [0, 0, -half + 0.04]);
    mesh(nubGeo(P.hand_r, -sx), 'skin', wrist, [0, -0.01, -0.1]);

    yield;
    // legs: skinned to hip + knee bones
    const hip = node(torso, [sx * P.hip_x, 0, P.hip_z]), L = P.leg_len, K = L / 2, rk = B.knee, knee = node(hip, [0, 0, -K]);
    const hipB = bone(torso, [sx * P.hip_x, 0, P.hip_z]), kneeB = bone(hipB, [0, 0, -K]); legBones[side] = { hipB, kneeB };
    const legW = (v) => { const local = v.z - P.hip_z, w = smooth(-K + 0.16, -K - 0.16, local); return [[0, 1 - w], [1, w]]; };
    if (B.end === 'knee') {   // shorts: the hem above the knee, bare legs below
      const sp = [[B.top * 0.95, 0.05], [B.top, -0.1], [B.knee * 0.98, -K * 0.5], [B.bot, -K * 0.74], [B.bot * 0.97, -K * 0.76]];
      skinned(lathe(sp, 48, 5).scale(1, 0.85, 1), 'bottom', torso, [hipB, kneeB], legW, [sx * P.hip_x, 0, P.hip_z]);
      const lp = [[0.115, -K * 0.6], [0.1, -K * 0.95], [0.098, -K - 0.05], [0.112, -K - K * 0.3], [0.085, -K - K * 0.8], [0.075, -2 * K + 0.02]];
      skinned(lathe(lp, 32, 5).scale(1, 0.9, 1), 'skin', torso, [hipB, kneeB], legW, [sx * P.hip_x, 0, P.hip_z]);
      mesh(sphereGeo(0.098, 0.09, 0.1), 'skin', knee);
    } else {
      const shin = [[(rk + B.bot) / 2, -K * 0.55], [B.bot, -K + 0.02], [B.bot * 0.98, -K - 0.01]];
      const legProf = [[B.top * 0.95, 0.05], [B.top, -0.1], [rk, -K * 0.55], [rk, -K - 0.02], [rk, -K - 0.12]].concat(shin.map(([r, z]) => [r, z - K]));
      const hemZ = legProf[legProf.length - 1][1];
      const legG = deform(lathe(legProf, 48, 5), (co) => { const k = smooth(hemZ + 0.2, hemZ, co.z), r = Math.hypot(co.x, co.y) || 1, front = -co.y / r;
        co.z += k * 0.05 * front - k * 0.03 * (1 - front) * 0.5; co.x *= 1 + 0.06 * k; co.y *= 1 + 0.06 * k; }).scale(1, 0.85, 1);
      skinned(legG, 'bottom', torso, [hipB, kneeB], legW, [sx * P.hip_x, 0, P.hip_z]);
      mesh(sphereGeo(rk * 0.9, rk * 0.78, rk * 0.9), 'bottom', knee);
      if (B.pocket) mesh(new THREE.BoxGeometry(0.03, 0.17, 0.22), 'bottom', hip, [sx * (B.top * 1.0 + 0.012), 0.02, -K * 0.5]);   // carpenter: the side patch pocket
      if (B.loop && side === 'L') mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 14).rotateY(Math.PI / 2), 'bottom', hip, [B.top + 0.02, -0.06, -0.2]);   // the hammer loop
    }
    const ankle = node(knee, [0, 0, -K]);   // hugo3d.js plant(): the foot he stands on stays where it is, flat on its floor
    mesh(shoeGeo(), 'shoe', ankle, [0, -0.1, -0.09]);
    yield; parts[side] = { shoulder, elbow, wrist, hip, knee, ankle };
  }
  root.updateMatrixWorld(true);
  for (const f of binds) f();
  return { root, torso, upper, topRoot, head, parts, hemL, hemR, legBones, baseZ: 2.3, M, outline };
}

const AX = { limb: [[1, 0, 0], [0, 0, -1], [0, 1, 0]], spine: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] };
export async function body(id = whoAmI(), pause = null) {
  const set = SETS[id] || SETS.void, s = set.s;
  const g = new THREE.Group(), steps = buildCast(g, s); let rig; for (;;) { const r = steps.next(); if (r.done) { rig = r.value; break; } if (pause) await pause(); }
  const up = new THREE.Group(), model = new THREE.Group();
  up.rotation.x = -Math.PI / 2; up.add(g); model.add(up); model.updateMatrixWorld(true);
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  const T = rig.torso, P_ = rig.parts;
  const chest = new THREE.Object3D(); chest.position.set(0, 0, -0.12); T.add(chest); model.updateMatrixWorld(true);
  for (const o of [rig.hemL.parent, rig.head.parent, P_.L.shoulder, P_.R.shoulder]) chest.attach(o);
  T.attach(rig.hemL); T.attach(rig.hemR);   // the hem follows the thighs
  chest.attach(rig.topRoot); chest.attach(rig.upper);   // the top's upper half, collar and hood bend with his chest (bind matrices stay: attach keeps world)
  const basis = a => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...a[0]), new THREE.Vector3(...a[1]), new THREE.Vector3(...a[2])));
  const LIMB = basis(AX.limb), SPINE = basis(AX.spine);
  const joint = (J, Q, tilt) => { const pre = new THREE.Object3D(), b = new THREE.Object3D(); pre.position.copy(J.position); pre.quaternion.copy(Q); J.parent.add(pre); pre.add(b); b.add(J);
    J.position.set(0, 0, 0); J.quaternion.copy(Q).invert(); if (tilt) J.quaternion.multiply(tilt); b.userData.Q = Q; return b; };
  const d2 = Math.PI / 180;
  const B = { hips: null, handL: P_.L.wrist, handR: P_.R.wrist, chest: joint(chest, SPINE),
    head: joint(rig.head, SPINE, new THREE.Quaternion().setFromEuler(new THREE.Euler(-12 * d2, 8 * d2, 4 * d2, 'ZYX'))) };
  B.footL = P_.L.ankle; B.footR = P_.R.ankle;
  for (const sd of ['L', 'R']) { B['thigh' + sd] = joint(P_[sd].hip, LIMB); B['shin' + sd] = joint(P_[sd].knee, LIMB); B['arm' + sd] = joint(P_[sd].shoulder, LIMB); B['fore' + sd] = joint(P_[sd].elbow, LIMB); }
  // backpack.js's references (only its boot sees them; the kernel's own B.hips stays null): the pelvis, and the neck base as 'head'
  // (Hugo's B.head is a neck bone, so the pack is sized off hips..neck as on him)
  const hipsRef = new THREE.Object3D(); hipsRef.position.set(0, 0, -0.6); T.add(hipsRef);
  const neckRef = new THREE.Object3D(); neckRef.position.set(0, 0, P.ct + 0.08); chest.add(neckRef);
  model.updateMatrixWorld(true);
  const _q = new THREE.Quaternion(), _i = new THREE.Quaternion(), ID = new THREE.Quaternion();
  const turn = b => _q.copy(b.userData.Q).multiply(b.quaternion).multiply(_i.copy(b.userData.Q).invert());
  const pose = () => { for (const sd of ['L', 'R']) { const lb = rig.legBones[sd]; lb.hipB.quaternion.copy(turn(B['thigh' + sd])); (sd === 'L' ? rig.hemL : rig.hemR).quaternion.copy(ID).slerp(_q, 0.8); lb.kneeB.quaternion.copy(turn(B['shin' + sd])); } };
  return { model, B, pose, legBones: rig.legBones, seatDrop: 0.19, being: id, name: set.name, set: s,
    packB: { hips: hipsRef, head: neckRef }, packRest: new Map([[hipsRef, hipsRef.quaternion.clone()], [neckRef, neckRef.quaternion.clone()]]) };
}
