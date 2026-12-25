// Hugo, small, living on the page. The page is his physics: every horizontal rule and every box top is a floor he can
// stand on, every line of text and every box is solid, and he never covers a word. He walks the rules, stops at text,
// turns around, sits when boxed in, and now and then drifts to another floor near you.
// Camera matches CSS pixels (1 unit = 1 px on the page plane), the same convention as the dove.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';   // the body is meshopt-compressed (1.43 MB -> 0.24 MB)
import { lit, PR, warm, draw as blit } from './agent-gl.js?v=20261224r6';   // one renderer for all of them
import './soul-core/passing/passing.js?v=20261224r6';   // globalThis.PASSING: how two on one ledge get by each other, the same rule as the desktop's
import { createDancer, attachPage, dropOf } from './dance.js?v=20261123m1';   // his dancing: a move grammar on the beat (dance.js)

// A second being can live in this same code: void3d.js loads it again as hugo3d.js?being=void (The Void's mascot). He brings his own body
// (ALT.body), his realm (ALT.realm(): the one element whose ledges are his, he is never outside it) and his own world (ALT.world: no
// dove, no bond, no back lane). The scan, the walk, the climbs and the kernel's repertoire are the same code. He alone loads seated.
// Hugo himself: WHO 'hugo', ALT null, ENV the window, O the page scroll, so nothing below changes for him.
const WHO = new URL(import.meta.url).searchParams.get('being') || 'hugo', ALT = WHO === 'hugo' ? null : window.__beings[WHO];
const ENV = ALT ? ALT.world : window;
const O = ALT ? { x: 0, y: 0 } : { get x() { return window.scrollX; }, get y() { return window.scrollY; } };   // page coords = client coords + O (ALT: his realm's own corner, so he scrolls with it wherever it is)
const PIN = () => !!ALT && !!host && !ROOF;   // ALT on the phone index row: seated where he loaded, acting in place; he roams once the project is opened
let host = null, ROOF = false;   // ALT: the realm he is in now; ROOF: its top edge is a ceiling (a section), not the ledge he lives on (a list row)
const docW = () => (ALT ? (host ? host.clientWidth : 0) : document.documentElement.clientWidth), docH = () => (ALT ? (host ? host.clientHeight : 0) : document.documentElement.scrollHeight);
const CFG = Object.assign({ size: 150, perspective: 900, glb: 'realms/hugo/hugo.glb', viewTilt: 6, speed: 34, stride: 46 }, ENV.HUGO_CONFIG || {});
const UP0 = CFG.size * (matchMedia('(max-width:760px)').matches ? 3.7 : ALT ? 3.2 : 2.2); const UP = UP0;   // how high he leaps and climbs in one go (phones: the ledges stand further apart, for Hugo as for the Void mascot)
const K = CFG.size / 150;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;   // no bracing or glancing for visitors who asked for less motion   // px amplitudes scale with his size: the phone's 64 px reads like the desktop's 150
const reduced = /[?&]still/.test(location.search), DEBUG = /[?&]debug/.test(location.search);   // walking is gentle motion; a reduce-motion setting no longer freezes him

const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
canvas.classList.add('ph-no-capture', 'rr-block');
// A small canvas that lives IN the page (position absolute, page coordinates) and travels with him. The browser scrolls
// it with the content, so he never lags or jumps a frame behind the page the way a full-screen fixed overlay did.
const BOX = Math.round(CFG.size * 2.6);
Object.assign(canvas.style, { position: 'absolute', left: 0, top: 0, width: BOX + 'px', height: BOX + 'px', pointerEvents: 'none', zIndex: 9998, willChange: 'transform', transition: 'opacity .2s' });
// Both agents draw inside one page-sized layer that clips them, so a canvas near the bottom never makes the page taller
// (it did: the page grew, the floor at the bottom moved down, and he kept falling).
const layer = ALT ? Object.assign(document.createElement('div'), { className: 'agent-ui ph-no-capture rr-block' }) : document.getElementById('agent-layer') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'agent-layer' }));
layer.classList.add('ph-no-capture', 'rr-block');
Object.assign(layer.style, { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: ALT ? 'visible' : 'clip', pointerEvents: 'none', zIndex: 9998 });
layer.append(canvas);
if (ALT) layer.dataset.being = WHO;   // cast3d.js reveals each one's live layer on its own
// One code path for phones and desktop: the same births, floors, drop-ins, ground and lanes; only body size (CFG.size), the
// carousels and the frame scan differ. Read less is a one-screen room: its floor is the screen's bottom edge.
const phoneQ = matchMedia('(max-width:760px)');
const phone = () => phoneQ.matches;
const simple = () => document.body.classList.contains('simple');
const groundY = () => ALT ? docH() - (host && host.id === 'os' ? 24 : 1) : (simple() ? Math.min(document.documentElement.scrollHeight, innerHeight) : document.documentElement.scrollHeight) - 24;
// a ledge in a side-scrolling row ends at the screen edge, so he never walks off into the part you cannot see
const fit = f => { f.x1 = Math.max(f.x1, 0); f.x2 = Math.min(f.x2, docW()); };
const inView = () => st.y > O.y + 30 && st.y - CFG.size < O.y + innerHeight - 10;   // any of him on screen
// Until his shaders are ready he is simply not drawn (his stand-in, or nothing yet, is there): agent-gl.js
const warmUp = () => warm(scene, camera, WHO);
let exposure = 1;
function draw() {
  if (!st.warm) { if (st.warm == null) { st.warm = false; warmUp().then(() => { st.warm = true; }); } canvas.style.visibility = 'hidden'; return; }
  const back = likeStill();
  blit(canvas, scene, camera, BOX, exposure, !ALT && st.bornOnce && st.y < O.y + innerHeight * 2 && ((st.floor && st.floor.runs) || st.air || st.mode === 'climb') || (st.airK || 0) > 0.05 ? paper() : null, (ALT ? 0.6 : 2.4) + (CFG.size > 90 ? 5.5 : 1.4) * (st.airK || 0)); if (back) back(); }
let paperC = null, paperT = -9; const paper = () => { if (performance.now() - paperT > 1500) { paperT = performance.now(); paperC = getComputedStyle(document.body).backgroundColor; } return paperC; };

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 10, 6000);
function resize() {
  { const n = Math.floor(BOX * PR); if (canvas.width !== n || canvas.height !== n) canvas.width = canvas.height = n; }
  camera.aspect = innerWidth / innerHeight;
  camera.fov = 2 * Math.atan(innerHeight / 2 / CFG.perspective) * 180 / Math.PI;
  camera.position.set(0, 0, CFG.perspective); camera.updateProjectionMatrix();
}
let dirty = true, pageW = docW();   // cached: a per-frame read after style writes forces a layout
resize(); addEventListener('resize', () => { resize(); dirty = true; pageW = docW(); });

// ---------- body ----------
const alt = ALT ? await ALT.body(THREE, lit) : null;   // { model, B } on this file's bone conventions; pose(): his skinned parts follow, after the springs
const gltf = ALT ? null : await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(CFG.glb);
const model = ALT ? alt.model : gltf.scene;
{ let lamps = false; model.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => /Toon|Lambert|Phong|Standard|Physical/.test(m.type))) lamps = true; });   // the others carry their light with them (agent-gl.js lit()); a body whose material is lit by lamps (the gold Void's toon) gets them
  if (lamps) { const key = new THREE.DirectionalLight(0xffffff, 2.2), rim = new THREE.DirectionalLight(0x6a7cff, 4.0); key.position.set(-400, 600, 700); rim.position.set(200, 500, -600); scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xf1ede4, 1.2)); } }
const skin = lit('hugo', { color: 0xd8d4c8 });   // a warm off-white: the key light models him, the rim edges him
if (!ALT) model.traverse(o => { if (o.isMesh) { o.material = skin; o.frustumCulled = false; } });
// The skin deforms on the Rigify DEF chain, which sits beside the ORG bones in this export, so pose DEF directly.
const bone = re => { let b = null; model.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
const B = ALT ? alt.B : {
  thighL: bone(/^DEF-thigh.?L_/), thighR: bone(/^DEF-thigh.?R_/), shinL: bone(/^DEF-shin.?L_/), shinR: bone(/^DEF-shin.?R_/),
  armL: bone(/^DEF-upper_arm.?L_/), armR: bone(/^DEF-upper_arm.?R_/), foreL: bone(/^DEF-forearm.?L_/), foreR: bone(/^DEF-forearm.?R_/),
  head: bone(/^DEF-spine.?00[456]_/), chest: bone(/^DEF-spine.?002_/), hips: bone(/^DEF-spine_/), handL: bone(/^DEF-hand.?L_/), handR: bone(/^DEF-hand.?R_/),
};   // hips: the spine root. The DEF chain skins the torso. Legs hang from ORG-spine and arms from ORG-shoulder, which are siblings of that DEF chain, so the ORG spine has to take the same pose or the body shears off its own limbs.
// Rigify keeps the deform chain and the limb chain apart. Ricky and Zion use one skeleton, which is why Hugo folds through himself and they do not.
const ORG = ALT ? null : {
  hips: bone(/^ORG-spine_/), s1: bone(/^ORG-spine.?001_/), chest: bone(/^ORG-spine.?002_/), s3: bone(/^ORG-spine.?003_/),
};
// Spine only. Shoulder DEF and ORG rest poses differ, so those must not be copied.
const DEF_ORG = ALT ? [] : [
  [B.hips, ORG.hips], [bone(/^DEF-spine.?001_/), ORG.s1], [B.chest, ORG.chest], [bone(/^DEF-spine.?003_/), ORG.s3],
];
const rest = new Map(); for (const b of Object.values(B)) if (b) rest.set(b, b.quaternion.clone());
// The stand-in's picture was drawn from this very body, and its joints were written down with it (index.html PARTS, pose). He is first drawn in exactly those, head
// included, and only then goes over into what he is doing now (owner 12-24: at the takeover two heads were seen through each other). Drawing only: his own pose,
// springs and hands carry on underneath and get their joints back after the draw.
const JOINTS = []; if (ALT) JOINTS.push(...Object.values(B).filter(Boolean)); else model.traverse(o => { if (o.isBone) JOINTS.push(o); }); const JBIND = JOINTS.map(o => o.quaternion.clone()), r4 = v => +v.toFixed(4);
const poseNow = () => ({ yaw: r4(st.yaw), q: JOINTS.flatMap((o, i) => (Math.abs(o.quaternion.dot(JBIND[i])) > 0.999999 ? [] : [[i, ...o.quaternion.toArray().map(r4)]])) });
let likeK = 1, likeT = 0; const _lq = new THREE.Quaternion();
function likeStill() { if (likeK <= 0) return null; const P = /[?&]castCapture\b/.test(location.search) ? null : window.__castPH, S = P && P.pose && P.pose(WHO); if (!S) { likeK = 0; return null; }
  const now = performance.now(), d = Math.min(100, now - likeT); likeT = now; if (st.taken ? now - st.taken > 170 : st.bornOnce && (st.mode !== 'sit' || (!ALT && !st.standIn))) likeK -= d / (st.mode === 'sit' && !st.held && !st.air ? 750 : 350); if (likeK <= 0) return null;
  const k = likeK * likeK * (3 - 2 * likeK), was = [], y = inner.rotation.y, e = eyes.map(m => [m, m.scale.y, m.position.clone()]);
  for (const [i, ...q] of S.q) { const o = JOINTS[i]; if (!o) continue; was.push([o, o.quaternion.clone()]); o.quaternion.slerp(_lq.fromArray(q).normalize(), k); }
  inner.rotation.y = y + (S.yaw - y) * k; for (const [m] of e) { m.scale.y += (1 - m.scale.y) * k; m.position.lerp(m.userData.base, k); } if (ALT) alt.pose();
  return () => { for (const [o, q] of was) o.quaternion.copy(q); inner.rotation.y = y; for (const [m, sy, p] of e) { m.scale.y = sy; m.position.copy(p); } if (ALT) alt.pose(); }; }
// Poses write targets; applyPose eases every joint toward them, so he flows between walking, sitting and gestures.
const tgt = new Map(), cur = new Map(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const rot = (b, x, y = 0, z = 0) => { if (b) tgt.set(b, [x, y, z]); };
const mix = (b, x, y, z, w) => { if (!b || w <= 0) return; const T = tgt.get(b) || [0, 0, 0]; tgt.set(b, [T[0] + (x - T[0]) * w, T[1] + (y - T[1]) * w, T[2] + (z - T[2]) * w]); };
// Overlap: every joint is a damped spring with its own rate (Juckett's closed form: exact at any dt, so a 4 fps frame never
// explodes). The head is loose (it lags the chest and overshoots), the chest firm, the legs stiff; held or airborne he is rigid.
function springK(w, z, dt) { z = Math.min(z, 0.999); const wz = w * z, al = w * Math.sqrt(1 - z * z), ex = Math.exp(-wz * dt), c = Math.cos(al * dt), s = Math.sin(al * dt), es = ex * s / al, ezs = ex * wz * s / al;
  return [ex * c + ezs, es, -es * al * al - wz * ezs, ex * c - ezs]; }   // [pos<-pos, pos<-vel, vel<-pos, vel<-vel]
const RATE = new Map([[B.head, [18, 0.35]], [B.chest, [22, 0.7]], [B.hips, [22, 0.7]], [B.thighL, [28, 0.8]], [B.thighR, [28, 0.8]], [B.shinL, [30, 0.8]], [B.shinR, [30, 0.8]]]);
// On his feet the legs follow the gait closely (owner 12-19 "he glides"): a 28 rad/s spring put the rendered foot ~0.05 of a
// cycle behind the gait's plan, so it met the floor still swinging forward and skated in.
let legFirm = false; const LEGB = new Set([B.thighL, B.thighR, B.shinL, B.shinR]);
function applyPose(dt, stiff) {
  for (const [b, T] of tgt) {
    let C = cur.get(b); if (!C) cur.set(b, C = [...T, 0, 0, 0]);   // angle x3, angular velocity x3
    const [w, z] = stiff ? [40, 1] : legFirm && LEGB.has(b) ? [90, 1] : RATE.get(b) || [20, 0.7], [pp, pv, vp, vv] = springK(w, z, dt);
    for (let i = 0; i < 3; i++) { const p = C[i] - T[i], v = C[i + 3]; C[i] = p * pp + v * pv + T[i]; C[i + 3] = p * vp + v * vv; }
    b.quaternion.copy(rest.get(b)).multiply(_q.setFromEuler(_e.set(C[0], C[1], C[2])));
  }
  // Carry the limb chain with the torso skin. Without this the chest can lean and the arms stay on the rest spine.
  for (const [def, org] of DEF_ORG) if (def && org) org.quaternion.copy(def.quaternion);
}
// Arms are posed by DIRECTION in his body frame (out, up, forward), not by Euler angles: this rig's arm axes are not
// what they seem, and directions read the same whatever the rig. Each arm: upper-arm and forearm directions, eased.
const ARM = { L: { u: [0.12, -1, 0.05], f: [0.05, -1, 0.15] }, R: { u: [0.12, -1, 0.05], f: [0.05, -1, 0.15] } };
const armCur = { L: null, R: null };
const arm = (side, u, f) => { ARM[side] = { u, f }; };
const armMix = (side, u, f, w) => { if (w <= 0) return; const A = ARM[side], m = (a, b) => a.map((v, i) => v + (b[i] - v) * w); ARM[side] = { u: m(A.u, u), f: m(A.f, f) }; };
let BODY = null;   // his left / up / forward in model space, measured from the rest pose
const _d = new THREE.Vector3(), _ax = new THREE.Vector3(), _pq = new THREE.Quaternion(), _mq = new THREE.Quaternion(), _r = new THREE.Quaternion();
function aimBone(b, dirModel) {   // turn bone b so its +Y points along dirModel (model space)
  b.parent.updateWorldMatrix(true, false);
  model.getWorldQuaternion(_mq); b.parent.getWorldQuaternion(_pq);
  _d.copy(dirModel).applyQuaternion(_mq).applyQuaternion(_pq.invert()).normalize();   // into the parent's space
  const r = rest.get(b); _ax.set(0, 1, 0).applyQuaternion(r);
  b.quaternion.copy(_r.setFromUnitVectors(_ax, _d)).multiply(r);
}
let armGrip = false;   // hanging from his hands (set each frame)
// A hand that rests on something (his knee, the ledge beside him, his hip, a strap of the pack) is held there: shoulder, elbow and hand solved to the point itself every frame, so
// it stays while he breathes, leans and turns, and carries him while he gets up. w: how much of it, W: how much is wanted, p: the point (world), q: where the elbow goes (his own out, up, forward).
const HOLD = { L: { w: 0, W: 0, p: new THREE.Vector3(), q: [0.5, -0.6, -0.4] }, R: { w: 0, W: 0, p: new THREE.Vector3(), q: [0.5, -0.6, -0.4] } };
const _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3(), _h3 = new THREE.Vector3(), _hq = new THREE.Quaternion();
function armTo(b, H, sx, du, df) { const U = UARM, F = FARM; b.updateWorldMatrix(true, false); _h1.setFromMatrixPosition(b.matrixWorld); _h2.copy(H.p).sub(_h1); const D0 = _h2.length(); H.lack = D0 - (U + F) * 0.985; if (!(D0 > 0.01)) return; _h2.divideScalar(D0);
  const D = Math.max(Math.abs(U - F) + 1, Math.min((U + F) * 0.985, D0)), c = Math.max(-1, Math.min(1, (U * U + D * D - F * F) / (2 * U * D))), s = Math.sqrt(1 - c * c); model.getWorldQuaternion(_hq);
  _h3.set(0, 0, 0).addScaledVector(BODY.left, H.q[0] * sx).addScaledVector(BODY.up, H.q[1]).addScaledVector(BODY.fwd, H.q[2]).applyQuaternion(_hq); _h3.addScaledVector(_h2, -_h3.dot(_h2)).normalize();
  _h3.multiplyScalar(s * U).addScaledVector(_h2, c * U);   // shoulder to elbow
  _h2.multiplyScalar(D).sub(_h3).normalize(); _h3.normalize(); _hq.invert(); du.lerp(_h3.applyQuaternion(_hq), H.w).normalize(); df.lerp(_h2.applyQuaternion(_hq), H.w).normalize(); }
// Nobody's hand, nor the coil of rope in it, lies on another's face (owner's eye, 12-24: Hugo's hands hang and wave at the height of the others' heads): on its way it goes round the head, whatever the arm is doing,
// and stays beside it. Only towards somebody he is greeting may it go where it likes. Whoever is in the other lane is in front of him or behind him, not beside him: his hand does not meet them.
const HEADS = { at: -1, L: [] }, ROUND = { L: { a: null, w: 1, p: new THREE.Vector3(), q: [0.6, -0.7, -0.3] }, R: { a: null, w: 1, p: new THREE.Vector3(), q: [0.6, -0.7, -0.3] } }, _r1 = new THREE.Vector3(), _r2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), PALM = CFG.size * (ALT ? 0.035 : 0.06);
function headsNear() { if (t - HEADS.at < (HEADS.L.length ? 0.03 : 0.12)) return HEADS.L; HEADS.at = t; const C = CT(), me = pageX(st.x), gr = st.beh && st.beh.id === 'greet_peer' && st.beh.o && st.beh.o.x ? st.beh.o.x.id : null; HEADS.L.length = 0; if (!C || !st.bornOnce) return HEADS.L;
  for (const b of C.others(WHO)) if (b.id !== 'dove' && b.id !== gr && b.headH && Math.abs(b.x - me) < CFG.size * 0.8 && Math.abs((b.back || 0) - (st.lane || 0)) < 0.5) HEADS.L.push({ x: b.x - scrollX - innerWidth / 2, y: innerHeight / 2 - (b.y - scrollY - b.headH * 0.8), r: b.headH * 0.17 + CFG.size * (st.ropeHeld ? 0.15 : 0.075) });
  return HEADS.L; }
function roundHeads(side, up, du, df, sx, dt) { const G = ROUND[side], L = headsNear(); if (!L.length) { G.a = null; return; }
  if (G.a == null) { const m = up.matrixWorld.elements; G.p.copy(du).transformDirection(model.matrixWorld).multiplyScalar(UARM).add(_r2.copy(df).transformDirection(model.matrixWorld).multiplyScalar(FARM + PALM)); const X = G.p.x + m[12], Y = G.p.y + m[13]; if (!L.some(q => Math.hypot(X - q.x, Y - q.y) < q.r + CFG.size * 0.08)) return; }   // by where he was a frame ago: far from every head there is nothing to work out
  up.updateWorldMatrix(true, false); model.getWorldQuaternion(_rq); G.p.copy(du).multiplyScalar(UARM).applyQuaternion(_rq).add(_r2.copy(df).multiplyScalar(FARM + PALM).applyQuaternion(_rq)).add(_r1.setFromMatrixPosition(up.matrixWorld)); _r2.setLength(PALM);   // the middle of his palm, not his wrist
  let h = null, d = 0; for (const q of L) { const e = Math.hypot(G.p.x - q.x, G.p.y - q.y); if (e < q.r && (!h || e / q.r < d / h.r)) { h = q; d = e; } } if (!h) { G.a = null; return; }
  const a = d > 0.5 ? Math.atan2(G.p.y - h.y, G.p.x - h.x) : G.a ?? Math.PI / 2; if (G.a == null) G.a = a; const da = Math.atan2(Math.sin(a - G.a), Math.cos(a - G.a)); G.a += Math.max(-9 * dt, Math.min(9 * dt, da));   // round it at a hand's pace, never across it
  const X = h.x + Math.cos(G.a) * h.r, Y = h.y + Math.sin(G.a) * h.r, Z = G.p.z;
  for (let i = 0; i < 3; i++) { G.p.set(X, Y, Z).sub(_r2); armTo(up, G, sx, du, df); model.getWorldQuaternion(_rq); _r2.copy(df).applyQuaternion(_rq).setLength(PALM); } }   // his forearm turns as the hand goes round, and the palm with it
function applyArms(dt, stiff) {
  if (!BODY) return;
  const grip = armGrip, KU = springK(...(grip ? [75, 1] : stiff ? [40, 1] : [14, 0.4]), dt), KF = springK(...(grip ? [75, 1] : stiff ? [40, 1] : [12, 0.35]), dt);   // on the rope his arms carry him: they do not trail their hold
  for (const side of ['L', 'R']) {
    const T = ARM[side], sx = side === 'L' ? 1 : -1;
    let C = armCur[side]; if (!C) C = armCur[side] = { u: T.u.slice(), f: T.f.slice(), vu: [0, 0, 0], vf: [0, 0, 0] };
    for (const key of ['u', 'f']) { const [pp, pv, vp, vv] = key === 'u' ? KU : KF, V = C['v' + key]; for (let i = 0; i < 3; i++) { const p = C[key][i] - T[key][i], v = V[i]; C[key][i] = p * pp + v * pv + T[key][i]; V[i] = p * vp + v * vv; } }
    const toModel = v => new THREE.Vector3().addScaledVector(BODY.left, v[0] * sx).addScaledVector(BODY.up, v[1]).addScaledVector(BODY.fwd, v[2]).normalize();
    const up = side === 'L' ? B.armL : B.armR, fo = side === 'L' ? B.foreL : B.foreR;
    const du = toModel(C.u), df = toModel(C.f), H = HOLD[side]; H.w += (H.W - H.w) * Math.min(1, dt * 9); if (stiff || grip) H.w = 0; if (H.w > 0.02 && up && fo) armTo(up, H, sx, du, df); if (!stiff && !grip && up && fo) roundHeads(side, up, du, df, sx, dt);
    if (up) { aimBone(up, du); up.updateMatrixWorld(true); }
    if (fo) aimBone(fo, df);
  }
}
// How he carries himself on this walk: re-rolled every time he sets off, so no two walks look the same.
const sty = { arm: 0.35, hip: 0.38, cadence: 0.9, pockets: false, lean: 0, roll: 0 };
function restyle() { sty.asym = 0.85 + Math.random() * 0.3; sty.arm = 0.18 + Math.random() * 0.3; sty.hip = 0.4 + Math.random() * 0.1; sty.cadence = 0.78 + Math.random() * 0.3; sty.pockets = Math.random() < 0.18; sty.lean = (Math.random() - 0.4) * 0.12; }
// Gait geometry: one full cycle (two steps) covers 2 x step length, step length = 2 * leg * sin(hip swing). That is the
// walk's planned speed (goals, braking); where he actually is comes from the planted foot (plant(), owner 12-10: "he slides
// too much"): the phase drives the legs, the stance foot stays where it touched down and the body goes where it carries it.
const LEG = CFG.size * 0.47;
const cycleLen = () => 4 * LEG * Math.sin(sty.hip);
const walkSpeed = () => cycleLen() * sty.cadence;   // px/s
const frac = x => x - Math.floor(x);
const bump = (p, c, w) => { const d = frac(p - c + 0.5) - 0.5; return Math.exp(-(d * d) / (2 * w * w)); };
const gait = a => a * a * (3 - 2 * a);   // stride amount -> speed share: he pushes off from a standstill and settles over two steps, never a step change
const jitterT = (v, s) => v * (1 - (s || 0.15) + 2 * (s || 0.15) * Math.random());   // stochastic timing: every pause and transition varies +-15 % (Disney principle #9: no two beats alike)
// Each leg's stride (poseStand latch): s, the stride of its stance (fixed from heel strike to toe-off); o, the stride it left the
// floor with; w, its stride now. The legs are still settling while either has a stride left (the phase runs on until they close).
const LA = { L: { s: 0, o: 0, w: 0, q: null }, R: { s: 0, o: 0, w: 0, q: null } };
const legsBusy = () => t - (LA.f ?? -1e9) < 0.15 && ['L', 'R'].some(k => LA[k].q != null && (LA[k].s > 0.06 || LA[k].w > 0.06));   // a last sliver of stride is left as a slightly open stance: stepping it shut only scooted the foot
function legAmp(sd, q, amt) {
  if (t - (LA.f ?? -1e9) > 0.15) LA.L.q = LA.R.q = null;   // he was off his feet (air, a sit, a climb): his legs start from this stride
  LA.f = t; const A = LA[sd];
  if (A.q == null) A.s = A.o = A.w = amt;
  else if (q < 0.5 && A.q >= 0.5) A.s = A.w;   // heel strike: it keeps the stride it landed with until it lifts
  else if (q >= 0.5 && A.q < 0.5) A.o = A.s;   // toe-off: the swing starts from the stride it had
  A.q = q;
  if (q < 0.5) return (A.w = A.s);
  const u = (q - 0.5) * 2; return (A.w = A.o + (amt - A.o) * u * u * (3 - 2 * u));   // in the air it reaches for the stride he wants now
}
function poseStand(ph, amt, latch) {          // ph: walk phase 0..1, amt: 0 still .. 1 full stride
  // Per leg, phase 0 = heel strike: hip flexed forward, then extends back through stance, swings forward from ~0.6.
  // Knee: a small give as the foot takes weight (~0.12), a big bend to clear the ground mid-swing (~0.72).
  // Stance (0..0.5) sweeps the foot back at an even speed under the hip (foot offset LEG*sin(thigh) linear in phase), so the
  // body the planted foot carries (plant()) moves evenly; a cosine sweep stopped the body dead at every heel strike.
  // Swing (0.5..1) brings it forward again, slow at both ends. The swing's lift scales with sqrt(its stride) (owner 12-18: "he
  // slides"): a short first or last step still clears the ground instead of shuffling along it.
  // latch (owner 12-19 "he glides"): a leg keeps the stride it landed with for its whole stance and only a lifted, swinging leg
  // changes length, so speeding up or slowing down never spreads or closes the feet along the floor.
  // latch: the swing is a Hermite in foot offset (X, stride units ahead of the hip): it leaves the floor moving back under him at
  // the other leg's stance speed and lands moving back at its own new stance speed, so at toe-off and heel strike the foot stands
  // still on the page (a cosine swing skated in at his walking speed, and a first step from a standstill rode along with the body).
  // The knee stays bent until just before the strike; the lift goes by the longest stride involved, so a first or closing step clears the floor.
  const leg = (p, sd) => { const q = frac(p); let X, a, lift;
    if (latch) { a = legAmp(sd, q, amt); const A = LA[sd], So = LA[sd === 'L' ? 'R' : 'L'].s || 0; lift = Math.max(A.o, amt, So, amt > 0.005 || legsBusy() ? 0.45 : 0);   // a step always lifts the foot a step's height, even the first short one from a standstill
      if (q < 0.5) X = (1 - 4 * q) * A.s;
      else { const u0 = 2 * q - 1, u = So < 0.15 ? Math.max(0, (u0 - 0.15) / 0.85) : u0, u2 = u * u, u3 = u2 * u; X = -(2 * u3 - 3 * u2 + 1) * A.o - 2 * (u3 - 2 * u2 + u) * So + (3 * u2 - 2 * u3) * amt - 2 * (u3 - u2) * So; } }   // both ends move back at the speed the other (loaded) leg is carrying him, so it leaves and lands at rest on the page even while he speeds up or slows down
    else { a = lift = amt; X = (q < 0.5 ? 1 - 4 * q : -Math.cos(Math.PI * (q - 0.5) * 2)) * amt; }
    // The knee's bend carries the ankle back under him; the thigh lifts by half of it, so the foot is where X says (it came 28 px short, landed under or
    // behind him and dragged the body back: 12-24).
    const kn = (0.06 + 0.2 * bump(p, 0.12, 0.07)) * a + (1.05 * bump(p, 0.72, 0.1) + (latch ? 0.35 * bump(p, 0.91, 0.04) + 0.25 * bump(p, 0.555, 0.04) : 0)) * Math.sqrt(Math.max(0, lift)) + 0.04 + (latch && PL.clr ? PL.clr[sd] : 0), hk = Math.min(0.85, kn / 2);
    return [-(hk + Math.asin(Math.max(-1, Math.min(1, X * Math.sin(sty.hip) / Math.cos(hk))))), kn]; };
  if (!latch) LA.L.q = LA.R.q = null;
  const [hL, kL] = leg(ph, 'L'), [hR, kR] = leg(ph + 0.5, 'R');
  rot(B.thighL, hL); rot(B.shinL, kL); rot(B.thighR, hR); rot(B.shinR, kR);
  // At rest he is never a mannequin: the weight sits on one leg (contrapposto), shifts to the other every 4-8 s, and sways a little between
  const w0 = 1 - Math.min(1, Math.max(amt, latch ? LA.L.w : 0, latch ? LA.R.w : 0) * 3), sd = st.stance || 0, ws = Math.sin(t * 0.9) * 0.5;
  sty.sway = -(sd * 0.12 + ws * 0.035) * w0;   // the chest's counter-roll, written with the chest in frame()
  if (w0 > 0) { const free = sd > 0 ? 'R' : 'L', k = Math.abs(sd) * w0; mix(B['thigh' + free], -0.24, 0, free === 'L' ? 0.05 : -0.05, k); mix(B['shin' + free], 0.48, 0, 0, k); }
  const s = -Math.cos(2 * Math.PI * ph) * amt;   // >0 while the left leg is back: the left arm swings forward
  sty.roll = Math.sin(2 * Math.PI * ph) * amt;   // the pelvis drops toward the swing leg and twists with the stride; the chest counters it (frame())
  rot(B.hips, 0, sty.roll * 0.06, sty.roll * 0.08 + (sd * 0.11 + ws * 0.04) * w0);   // standing: the weight on one hip, swaying a little
  const sw = sty.pockets ? 0.05 : sty.arm, tt = performance.now() / 1000, out = sty.pockets ? 0.05 : 0.13;
  // arms swing opposite the legs; a slow drift keeps them from ever looking pinned
  const asym = sty.asym || 1, o2 = out + 0.04 * Math.abs(s);   // the elbow bends as the arm comes forward (a rod no more); the right arm swings a little more or less than the left
  arm('L', [o2 + Math.sin(tt * 0.7) * 0.03, -1, s * sw + Math.sin(tt * 0.9) * 0.04], sty.pockets ? [-0.1, -0.7, 0.45] : [0.04, -1, 0.18 + Math.max(0, s) * sw * 1.6]);
  arm('R', [o2 + Math.sin(tt * 0.6 + 2) * 0.03, -1, -s * sw * asym + Math.sin(tt * 0.8 + 1) * 0.04], sty.pockets ? [-0.1, -0.7, 0.45] : [0.04, -1, 0.18 + Math.max(0, -s) * sw * 1.6 * asym]);
}
function poseHop(vy) {   // rising: knees tucked; falling: legs reach for the floor
  const up = vy < 0 ? 1 : Math.max(0, 1 - vy / 500);
  rot(B.thighL, -0.7 * up - 0.1); rot(B.thighR, -0.5 * up - 0.1); rot(B.shinL, 1.1 * up + 0.1); rot(B.shinR, 0.9 * up + 0.1);
  arm('L', [0.8, 0.05, 0.15], [0.7, 0.45, 0.25]); arm('R', [0.8, 0.05, 0.15], [0.7, 0.45, 0.25]);   // arms out for balance
}
function posePrep(u) {   // u 0..1 through the wind-up
  const c = Math.sin(Math.min(1, u) * Math.PI * 0.5);
  rot(B.thighL, -0.55 * c); rot(B.thighR, -0.5 * c); rot(B.shinL, 1.0 * c); rot(B.shinR, 0.95 * c); rot(B.chest, 0.3 * c);
  arm('L', [0.15, -0.8, -0.55 * c], [0.05, -0.9, -0.3 * c]); arm('R', [0.15, -0.8, -0.55 * c], [0.05, -0.9, -0.3 * c]);   // arms swing back, ready to throw them up
}
const ropeFace = () => (st.climb.face ??= st.climb.x0 < O.x + innerWidth / 2 ? 1 : -1), ROPE_OFF = 0.2 * CFG.size;   // on a rope he hangs in profile, the line this far in front of his spine
function poseClimb(C) {
  if (C.rope) return;   // rope.js poses all of him on the line: hands, knees and feet
  const u = C.u || 0;
  if (C.ph === 'reach') {   // arms thrown up at the ledge, legs trailing
    arm('L', [0.25, 1, 0.25], [0.15, 1, 0.2]); arm('R', [0.25, 1, 0.25], [0.15, 1, 0.2]);
    rot(B.thighL, 0.1); rot(B.thighR, -0.2); rot(B.shinL, 0.4); rot(B.shinR, 0.6); rot(B.chest, -0.05);
  } else if (C.ph === 'hang') {   // hanging by his hands, legs swinging a little
    arm('L', [0.22, 1, 0.3], [0.12, 1, 0.25]); arm('R', [0.22, 1, 0.3], [0.12, 1, 0.25]);
    if ((st.hangK || 1) > 1.5) rot(B.head, -0.45);   // a long hang: he looks up at where he is going
    const sw = Math.sin(t * 4) * 0.15; rot(B.thighL, sw); rot(B.thighR, -sw); rot(B.shinL, 0.25); rot(B.shinR, 0.3);
  } else {   // pulling up: hands stay on the edge while the body rises past them, one knee comes up and over
    if (C.top != null) {   // the arm aimed so the hand stays where the ledge's ink is (shoulder + arm reach = the ledge top), pressing down as the hips rise past; out of reach, the knee is on the ledge
      const c = Math.max(-1, Math.min(1, (st.y - C.top - SHOULDER_H) / ARMLEN)), s2 = Math.sqrt(1 - c * c), d = [0.18, c, 0.15 + s2 * 0.85];
      arm('L', d, d); arm('R', d, d);
    } else { const a = Math.min(1, u * 1.3), ua = [0.22, 1 - 1.9 * a, 0.3 + 0.35 * a], fa = [0.12, 1 - 2 * a, 0.25 + 0.5 * a]; arm('L', ua, fa); arm('R', ua, fa); }
    const R0 = SHOULDER_H - ARMLEN, cdy = C.top != null ? st.y - C.top : null;   // past the hands' reach the knee takes over: up onto the ledge's top as soon as the hands can no longer press on it
    const knee = cdy == null ? Math.sin(Math.min(1, u * 1.2) * Math.PI) : cdy > R0 + 10 ? Math.max(0, Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.4) : cdy < 3 ? cdy / 3 : Math.min(1, (R0 + 10 - cdy) / 14);
    rot(B.thighL, -1.3 * knee); rot(B.shinL, 1.6 * knee); rot(B.thighR, -0.3 * knee); rot(B.shinR, 0.5 * knee); rot(B.chest, 0.35 * Math.sin(u * Math.PI));
  }
}
// Between standing and sitting: knees bend a little ahead of the hips, the chest comes forward over the feet and the
// arms reach out for balance through the middle of the move, then settle on the knees (and the reverse to stand up).
let poseLean = 0;
// Up from an edge and down onto it, the way of the desktop's hands (C:/surgents/entity-plug-in, 08h_hands.js: owner 12-24 "Illogical to not prop him self up w his hand"). Nothing in it
// goes by time; each part ends when what it is for is reached. Up: he LEANS until a hand carries on the ledge and his feet have come up under him; he PUSHES, his hips rising at the speed
// his strength gives; the hand stays until his weight is over his heels and his hips are off the seat (or its shoulder is out of reach), then goes to his knee. Down: he BENDS and waits
// just above the seat for the hand, then LOWERS himself on it. An arm that by his own measures does not reach the ledge without laying him on his side (Hugo's) goes another way: over one
// knee, both hands on it. The legs are solved from the height of his hips over the ledge, feet flat under him.
const RISE = { on: false, act: null, ph: '', side: 'R', lead: 'L', nofl: false, over: false, set: false, hold: 0, gL: 0, gR: 0, roll: 0, lack: 9, log: [] }, sm = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const rsay = (ev, o) => { RISE.log.push({ t: +t.toFixed(2), ev, ...o }); if (RISE.log.length > 120) RISE.log.shift(); };
// Where his weight is, across the page (shares of it and where along each part: the desktop's table), and his heels
const _m1 = new THREE.Vector3(), _m2 = new THREE.Vector3();
function balance() { const at = (a, b, k) => { a.getWorldPosition(_m1); b.getWorldPosition(_m2); return _m1.x + (_m2.x - _m1.x) * k; }, H = B.handL && B.handR; let x = 0;
  const hp = (B.thighL.getWorldPosition(_m1).x + B.thighR.getWorldPosition(_m2).x) / 2, sh = (B.armL.getWorldPosition(_m1).x + B.armR.getWorldPosition(_m2).x) / 2; x += 0.08 * (B.head.getWorldPosition(_m1).x + (sh - hp) * 0.35) + 0.5 * (hp + (sh - hp) * 0.45);
  for (const q of ['L', 'R']) x += 0.027 * at(B['arm' + q], B['fore' + q], 0.44) + 0.023 * (H ? at(B['fore' + q], B['hand' + q], 0.6) : B['fore' + q].getWorldPosition(_m1).x) + 0.1 * at(B['thigh' + q], B['shin' + q], 0.43) + 0.06 * (FOOT[q] ? at(B['shin' + q], FOOT[q], 0.55) : B['shin' + q].getWorldPosition(_m1).x);
  const yw = Math.sin(st.yaw || 0), sg = yw >= 0 ? 1 : -1, a = FOOT.L ? [FOOT.L.getWorldPosition(_m1).x, FOOT.R.getWorldPosition(_m2).x] : [hp, hp], heel = (sg > 0 ? Math.min(...a) : Math.max(...a)) - yw * 0.04 * CFG.size; return (heel - x) * sg; }   // px his weight lies behind his heels
// how far the clock st.sitK goes this frame
function risePace(dt, down) {
  const R = RISE, k = st.sitK || 0, u = 1 - k, z = CFG.size, en = 1 - tiredK(); if (down ? k >= 1 : k <= 0) { if (R.act) { rsay(R.act === 'up' ? 'stands' : 'sits', { s: +(t - R.t0).toFixed(2) }); R.act = null; R.on = false; } return 0; }
  const act = down ? 'down' : 'up'; if (R.act !== act) { if (!R.act) { R.t0 = t; R.side = (st.dir || 1) * (POST.side || 1) > 0 ? 'R' : 'L'; R.lead = R.side === 'L' ? 'R' : 'L'; R.roll = 0; R.nofl = ARMLEN < 0.9 * (SPINE + (hipY - seat.y) * S); R.over = down; R.set = false; } else rsay('changes his mind', { to: act, k: +k.toFixed(2) });
    R.act = act; R.on = true; R.hold = 0; R.ph = down ? 'bends' : 'leans'; if (!down) R.over = false; rsay(down ? 'sits down' : 'wants up', { hand: R.nofl ? 'both on a knee' : R.side }); }
  const H = HOLD[R.side], on = H.w > 0.9 && R.lack < 0.035 * z; if (on && !R.set) { R.set = true; rsay('hand carries', { hand: R.side, on: R.nofl ? 'knee' : 'ledge' }); }
  if (!down) {
    if (u < 0.12) return -Math.min(0.12 - u + 1e-3, dt / 0.9);
    if (!R.set && R.hold < 0.8 && u < 0.14) { R.hold += dt; if (R.hold >= 0.8) rsay('goes without a hand', { lack: +R.lack.toFixed(1) }); return 0; }
    if (u < 0.46) return -dt * 0.34 / (0.34 + 0.14 * (1 - en)); if (R.ph === 'leans') { R.ph = 'pushes'; rsay('pushes', { behind: +R.behind.toFixed(1) }); }
    if (!R.over && u > 0.5 && (R.behind <= 0.006 * z || (!R.nofl && R.lack > 0.05 * z))) { R.over = true; rsay('weight over his feet, the hand lets go', { behind: +R.behind.toFixed(1), lack: +R.lack.toFixed(1), u: +u.toFixed(2) }); }
    return -dt * 0.54 / ((1 - 0.32 * en) * 1.12) * (0.45 + 0.55 * sm(0, 0.3, k / 0.54)); }
  if (u > 0.5) return Math.min(u - 0.5 + 1e-3, dt * 0.5 / (0.5 + 0.2 * (1 - en)));
  if (!R.set && R.hold < 0.8 && u > 0.47) { R.hold += dt; if (R.hold >= 0.8) rsay('sits without a hand', { lack: +R.lack.toFixed(1) }); return 0; } if (R.ph === 'bends') { R.ph = 'lowers'; rsay('lowers himself', {}); }
  return dt * 0.5 / 0.75 * (0.5 + 0.5 * sm(0, 0.25, u)); }
function poseRise(u) {
  const R = RISE, sz = CFG.size, Hs = (hipY - seat.y) * S, Ht = (hipY - feet.y) * S, A0 = ankle0.L ? (ankle0.L.y - feet.y) * S : sz * 0.05, Hq = Math.max(Hs, sz * 0.17), H = Hs + (Hq - Hs) * sm(0.12, 0.48, u) + (Ht - Hq) * sm(0.46, 1, u);
  rot(B.hips, 0);
  const lead = R.lead, D = Math.max(sz * 0.07, Math.min(THIGH + SHINLEN - 0.01, H - A0)), c1 = (THIGH * THIGH + D * D - SHINLEN * SHINLEN) / (2 * THIGH * D), c2 = (THIGH * THIGH + SHINLEN * SHINLEN - D * D) / (2 * THIGH * SHINLEN),
    ph = Math.acos(Math.max(-1, Math.min(1, c1))), kn = Math.PI - Math.acos(Math.max(-1, Math.min(1, c2)));
  for (const q of ['L', 'R']) { const g = R['g' + q] = q === lead ? sm(0.08, 0.38, u) : sm(0.2, 0.5, u), out = q === 'L' ? 1 : -1, sit = q === 'L' ? Math.PI / 2 - 0.2 + st.swing * 0.5 : Math.PI / 2 - 0.1 - st.swing * 0.4;
    rot(B['thigh' + q], -(Math.PI / 2 - 0.05) * (1 - g) - ph * g, out * (0.08 + 0.1 * g * (1 - u)) * (1 - sm(0.7, 1, u))); rot(B['shin' + q], sit * (1 - g) + kn * g); }
  const mid = Math.sin(Math.PI * Math.min(1, u * 1.05)); poseLean = (R.nofl ? 0.74 : 0.55) * mid + (R.act === 'up' && R.behind > 0 && u > 0.4 ? Math.min(0.2, R.behind / sz) : 0);   // forward until his weight is over his feet
  arm('L', [0.2, -0.85, 0.3], [0.1, -0.7, 0.6]); arm('R', [0.2, -0.85, 0.3], [0.1, -0.7, 0.6]);
  return 1 - (H - Hs) / (Ht - Hs); }
function poseSitting(e) {   // e: 0 standing .. 1 seated (already eased)
  const hip = (-Math.PI / 2 + 0.05) * e, knee = (Math.PI / 2 - 0.15) * Math.min(1, e * 1.3), mid = Math.sin(Math.PI * e);
  rot(B.thighL, hip, 0.08 * e); rot(B.thighR, hip, -0.08 * e); rot(B.shinL, knee); rot(B.shinR, knee * 0.95);
  poseLean = 0.45 * mid;
  const L = (a, b) => a.map((v, i) => v + (b[i] - v) * e);
  const u = L([0.12, -1, 0.05], [0.18, -0.75, 0.55]), f = L([0.05, -1, 0.15], [0.02, -0.45, 0.9]);
  u[1] += 0.3 * mid; u[2] += 0.35 * mid; f[1] += 0.3 * mid; f[2] += 0.3 * mid;
  arm('L', u, f); arm('R', u, f);
}
function poseSit(swing) { rot(B.hips, 0);   // his pelvis as it is at rest: written every frame, or what a gesture adds to it would pile up
  rot(B.thighL, -Math.PI / 2 + 0.05, 0.08); rot(B.thighR, -Math.PI / 2 + 0.05, -0.08);
  rot(B.shinL, Math.PI / 2 - 0.2 + swing * 0.5); rot(B.shinR, Math.PI / 2 - 0.1 - swing * 0.4);
  arm('L', [0.18, -0.75, 0.55], [0.02, -0.45, 0.9]); arm('R', [0.18, -0.75, 0.55], [0.02, -0.45, 0.9]);   // hands resting on his knees
}
model.updateMatrixWorld(true);
const standBox = new THREE.Box3().setFromObject(model, true);
const S = CFG.size / (standBox.max.y - standBox.min.y);
const feet = new THREE.Vector3((standBox.min.x + standBox.max.x) / 2, standBox.min.y, 0);
// His ankles, and where each sits with the leg straight (rest pose, model space): plant() holds the stance ankle there in height.
const FOOT = { L: ALT ? B.footL || null : bone(/^DEF-foot.?L_/), R: ALT ? B.footR || null : bone(/^DEF-foot.?R_/) }, ankle0 = {};
if (FOOT.L && FOOT.R) for (const sd of ['L', 'R']) ankle0[sd] = model.worldToLocal(FOOT[sd].getWorldPosition(new THREE.Vector3()));
// The feet stay flat on the floor while they bear him (owner 12-19 "he glides"): the shin's sweep used to tip the foot about the
// pinned ankle, so the toes skated a few px every step. footRel: each foot's rest orientation in his model frame; foot0: its own local rest.
const footRel = {}, foot0 = {}; if (FOOT.L && FOOT.R) for (const sd of ['L', 'R']) { foot0[sd] = FOOT[sd].quaternion.clone(); footRel[sd] = model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(FOOT[sd].getWorldQuaternion(new THREE.Quaternion())); }
const _fq1 = new THREE.Quaternion(), _fq2 = new THREE.Quaternion(), _fq3 = new THREE.Quaternion();
const TOE = { L: ALT ? null : bone(/^DEF-toe.?L_/), R: ALT ? null : bone(/^DEF-toe.?R_/) };   // the balls of his feet: what he pivots on in a turn
const _fq4 = new THREE.Quaternion(), _fq5 = new THREE.Quaternion(), _fx = new THREE.Vector3(1, 0, 0), _fz = new THREE.Vector3(0, 0, 1);
function flatFeet() { if (!foot0.L) return; model.getWorldQuaternion(_fq1);
  if (view.parent) { view.parent.getWorldQuaternion(_fq4).multiply(_fq5.setFromAxisAngle(_fx, view.rotation.x)); _fq5.setFromAxisAngle(_fz, -view.rotation.z); _fq1.premultiply(_fq4.clone().multiply(_fq5).multiply(_fq4.invert())); }   // level with the floor, not with his lean into a step (the lean tipped the planted foot and its toes slid)
  for (const q of ['L', 'R']) { _fq2.copy(_fq1).multiply(footRel[q]); FOOT[q].parent.getWorldQuaternion(_fq3); FOOT[q].quaternion.copy(_fq3.invert().multiply(_fq2)); FOOT[q].updateMatrixWorld(true); } }
model.updateMatrixWorld(true);
{ const wl = B.armL.getWorldPosition(new THREE.Vector3()), wr = B.armR.getWorldPosition(new THREE.Vector3()), inv = model.getWorldQuaternion(new THREE.Quaternion()).invert();
  const left = wl.sub(wr).applyQuaternion(inv); left.y = 0; left.normalize(); const up = new THREE.Vector3(0, 1, 0);
  BODY = { left, up, fwd: new THREE.Vector3().crossVectors(left, up).normalize() }; }
// Eyes: two dark beads on the front of the head (the glb's head is a featureless sphere, so every look was invisible). The head is
// the sphere from the neck top to the top of the box; the beads sit on its front, a little above centre, and blink from frame().
const skull = (ALT ? null : bone(/^DEF-spine.?006_/)) || B.head, eyes = [];
if (!ALT) { const hp = skull.getWorldPosition(new THREE.Vector3()), hr = (standBox.max.y - hp.y) / 2, hc = hp.clone().addScaledVector(BODY.up, hr), ws = skull.getWorldScale(new THREE.Vector3()).x || 1;
  const mat = new THREE.MeshBasicMaterial({ color: 0x141414 }), at = p => skull.worldToLocal(p.clone());
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.16 / ws, 10, 8), mat); m.frustumCulled = false; skull.add(m);
    m.position.copy(at(hc.clone().addScaledVector(BODY.fwd, hr * 0.88).addScaledVector(BODY.left, sx * hr * 0.4).addScaledVector(BODY.up, hr * 0.1)));
    m.userData.base = m.position.clone(); m.userData.left = at(hc.clone().add(BODY.left)).sub(at(hc)).multiplyScalar(hr * 0.1); eyes.push(m); } }
let blinkAt = 2, blinkT = 0;
poseSit(0); applyPose(1, true); applyArms(1, true); model.updateMatrixWorld(true);
const seatBox = new THREE.Box3().setFromObject(model, true);
const hipY = B.thighL ? B.thighL.getWorldPosition(new THREE.Vector3()).y : seatBox.min.y + (seatBox.max.y - seatBox.min.y) * 0.45;
const seat = new THREE.Vector3((seatBox.min.x + seatBox.max.x) / 2, hipY - (ALT ? alt.seatDrop : (seatBox.max.y - seatBox.min.y) * 0.06), 0);
const SIT_H = (seatBox.max.y - seat.y) * S, HALF_W = ALT ? Math.round(CFG.size * 0.18) : Math.max(12, Math.round(26 * K));   // ALT: his own half width
// his seated contacts, read off this sit pose turned to the seated yaw (-0.35): thighs (hips to knees) as x offsets from his x, and his
// knees; a seat is planned with these (ALT.seat, ink.js) and hugo3d's inkGuard checks the live pose against the same rule every frame
// Ricky and Zion sit in profile (owner 12-24: seen from the front, thighs foreshortened, they read as standing sunk into the letters): turned
// out along the line, thighs lying on it, shins hanging past it. What must have ink under it is his seat and the near half of his thighs.
const SIDEWAYS = !!(ALT && ALT.seat), SITYAW = 1.22, sitDir = () => st.sitDir || st.dir || 1;
const SIT_AT = yaw => { const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), o = b => b ? b.getWorldPosition(new THREE.Vector3()).sub(seat).applyQuaternion(q).x * S : null;
  const h = [o(B.thighL), o(B.thighR)].filter(v => v != null), k = [o(B.shinL), o(B.shinR)].filter(v => v != null), all = h.concat(k); if (!all.length) return null;
  if (!SIDEWAYS) return { a: Math.min(...all) - CFG.size * 0.03, b: Math.max(...all) + CFG.size * 0.03, knees: k };
  const hm = h.reduce((a, v) => a + v, 0) / h.length, km = k.reduce((a, v) => a + v, 0) / k.length, d = Math.sign(km - hm), e = [hm - d * CFG.size * 0.05, hm + (km - hm) * 0.45]; return { a: Math.min(...e), b: Math.max(...e), knees: [], reach: km }; };
const SIT_TPL = SIDEWAYS ? null : SIT_AT(-0.35), SIT_SIDE = SIDEWAYS ? { 1: SIT_AT(SITYAW), [-1]: SIT_AT(-SITYAW) } : null, tplOf = d => (SIDEWAYS ? SIT_SIDE[d > 0 ? 1 : -1] : SIT_TPL);
// Crawling, measured off his own skeleton: on hands and knees his thighs and arms hang straight down, so his hips sit
// one thigh above the floor, his shoulders one arm above it, and his back pitches forward until it spans the two.
const _w1 = new THREE.Vector3(), _w2 = new THREE.Vector3();
const blen = (a, b, d) => a && b ? a.getWorldPosition(_w1).distanceTo(b.getWorldPosition(_w2)) * S : d;
const THIGH = blen(B.thighL, B.shinL, CFG.size * 0.24), ARMLEN = blen(B.armL, B.foreL, CFG.size * 0.17) + blen(B.foreL, B.handL, CFG.size * 0.17);
const SHOULDER_H = B.armL ? (B.armL.getWorldPosition(_w1).y - standBox.min.y) * S : CFG.size * 0.72;   // his shoulder over his soles, standing (the pull-up keeps his hands on the ledge with it)
const SPINE = B.thighL && B.armL ? Math.abs(B.armL.getWorldPosition(_w1).y - B.thighL.getWorldPosition(_w2).y) * S : CFG.size * 0.3;
const PITCH = Math.acos(Math.max(0.2, Math.min(0.95, (ARMLEN - THIGH) / SPINE)));   // back's tilt from upright
const hip = new THREE.Vector3(feet.x, hipY, 0);
const CRAWL_H = Math.max(ARMLEN, THIGH + SPINE * Math.cos(PITCH)) + CFG.size * 0.16;   // shoulders plus his head
// ---------- low moves (owner 12-10: "get rid of having only one way to crawl/move under") ----------
// Four ways under something too low to stand in, from the most upright to the flattest (names and paces: the shared soul-core
// crawl contract; window.__lowGait = { mode, pace } forces one). Each pose mixes over the standing pose
// by e (0 standing .. 1 down), so two blend when the gap changes under him. The whole body pitches by the move's pitch about
// his hips (view.rotation.z in frame()), and his hips ride the move's lift above the floor; both, and the clearance each move
// needs, are measured off his own posed skeleton below (measureLow), never assumed. P: this crawl's own style (amplitude, reach,
// rate, speed, pitch), drawn each time he gets down (lowStyle), so no two crawls are alike.
const SHINLEN = blen(B.shinL, FOOT.L, THIGH), UARM = blen(B.armL, B.foreL, CFG.size * 0.17), FARM = blen(B.foreL, B.handL, CFG.size * 0.17);
const wd = (p, d, o) => [o, -Math.cos(p + d), Math.sin(p + d)];   // body-frame direction that points d forward of straight down, the body pitched p
const kneeFor = (drop, phi) => phi + Math.acos(Math.max(-1, Math.min(1, (drop - THIGH * Math.cos(phi)) / SHINLEN)));   // knee bend that puts the foot 'drop' below the hip, thigh phi forward of vertical
const LOW = {
  // squat walk: deep knees, chest over them, arms forward for balance; the swing foot lifts and waddles
  duck_walk: { pitch: 0.35, pace: 1.15, frac: 0.70, rate: 0.95, effort: 0.95, pose(ph, e, P, p) { const s = Math.sin(2 * Math.PI * ph), c = Math.cos(2 * Math.PI * ph), a = 0.2 * P.amp, wt = 1.25;
    mix(B.thighL, -(wt + p) + a * s, 0, 0.12, e); mix(B.thighR, -(wt + p) - a * s, 0, -0.12, e);
    mix(B.shinL, 1.7 + 0.35 * P.lift * Math.max(0, c), 0, 0, e); mix(B.shinR, 1.7 + 0.35 * P.lift * Math.max(0, -c), 0, 0, e);
    armMix('L', [0.25, -0.65, 0.7 + 0.1 * s], [0.15, -0.35, 0.9], e); armMix('R', [0.25, -0.65, 0.7 - 0.1 * s], [0.15, -0.35, 0.9], e); } },
  // hands and knees: thighs and arms straight down, shins back along the floor; diagonal pairs together (left hand, right knee)
  hands_knees: { pitch: PITCH, pace: 1.0, frac: 0.55, rate: 0.85, effort: 0.5, pose(ph, e, P, p) { const s = Math.sin(2 * Math.PI * ph), c = Math.cos(2 * Math.PI * ph), a = 0.28 * P.amp;
    mix(B.thighL, -p + a * s, 0, 0, e); mix(B.thighR, -p - a * s, 0, 0, e);
    mix(B.shinL, Math.PI / 2 - 0.1 + 0.3 * P.lift * Math.max(0, c), 0, 0, e); mix(B.shinR, Math.PI / 2 - 0.1 + 0.3 * P.lift * Math.max(0, -c), 0, 0, e);   // the knee coming forward lifts
    armMix('L', wd(p, -a * s, 0.14), wd(p, -a * s, 0.14), e); armMix('R', wd(p, a * s, 0.14), wd(p, a * s, 0.14), e); } },
  // bum scoot: sat on the floor leaning back, heels reach out and pull him along, hands behind push
  bum_scoot: { pitch: -0.3, pace: 0.70, frac: 0.50, rate: 0.8, effort: 0.3, pulse: 0.7, pose(ph, e, P, p) { const s = Math.sin(2 * Math.PI * ph), c = Math.cos(2 * Math.PI * ph), a = 0.12 * P.amp;
    mix(B.thighL, -(1.4 + p) + a * s, 0, 0.1, e); mix(B.thighR, -(1.4 + p) - a * s, 0, -0.1, e);
    mix(B.shinL, 0.95 + 0.45 * P.lift * c, 0, 0, e); mix(B.shinR, 0.95 + 0.45 * P.lift * Math.cos(2 * Math.PI * ph + 0.6), 0, 0, e);   // knees extend to reach, bend to pull
    const d = -0.45 - 0.15 * s * P.amp; armMix('L', wd(p, d, 0.3), wd(p, d - 0.1, 0.25), e); armMix('R', wd(p, d, 0.3), wd(p, d - 0.1, 0.25), e); } },
  // army crawl: flat on his belly, chest just off the floor on his elbows; one knee draws up the side as the opposite elbow reaches
  army: { pitch: Math.PI / 2 - 0.1, pace: 0.55, frac: 0.32, rate: 0.7, effort: 0.7, pulse: 0.8, pose(ph, e, P, p) { const s = Math.sin(2 * Math.PI * ph), a = P.amp, kL = Math.max(0, s), kR = Math.max(0, -s);
    mix(B.thighL, -0.95 * a * kL, 0, 0.45 * kL, e); mix(B.thighR, -0.95 * a * kR, 0, -0.45 * kR, e);
    mix(B.shinL, 0.1 + 1.3 * P.lift * kL, 0, 0, e); mix(B.shinR, 0.1 + 1.3 * P.lift * kR, 0, 0, e);
    const ua = r => wd(p, 0.25 + 0.6 * r, 0.25), fa = r => [0.12, 0.9, 0.35 - 0.25 * r];   // upper arm down to the elbow on the floor, forearm along it ahead
    armMix('L', ua(kR * a), fa(kR), e); armMix('R', ua(kL * a), fa(kL), e); } },
};
// One instance's style: every range live-sampled when he gets down.
const lowStyle = () => ({ amp: 0.8 + Math.random() * 0.4, lift: 0.7 + Math.random() * 0.6, rate: 0.8 + Math.random() * 0.35, spd: 0.85 + Math.random() * 0.3, pj: (Math.random() - 0.5) * 0.08 });
// Pose each move at four points of its cycle, pitched about the hips in profile as frame() draws it, and read his box: the
// lift is how far his lowest point hangs below the hips, the clearance how far his highest point stands above the floor.
// a posed body's box from some 300 of its points: every one of them cost the page 2.6 s at 4x slower, a third of its frozen start (12-24)
const quickBox = (o, bx, v = new THREE.Vector3()) => { bx.makeEmpty(); o.traverse(m => { const p = m.isMesh && m.geometry.attributes.position; if (!p) return; const step = Math.max(1, Math.floor(p.count / 300)); for (let i = 0; i < p.count; i += step) { m.getVertexPosition(i, v); bx.expandByPoint(v.applyMatrix4(m.matrixWorld)); } }); return bx; };
// Measured once for each body and written down (parts of his height: lift, height with the head tucked, with it raised); measuring them at every load held a slow phone for 0.65 s
// a body (12-24). A body not in the list, or ?lowmeasure, is measured here as before.
const LOW_OF = /*LOW*/{"hugo":{"duck_walk":[0.2873,0.8351,0.8314],"hands_knees":[0.2813,0.5806,0.6787],"bum_scoot":[0.2557,0.7677,0.7918],"army":[0.1687,0.2989,0.4733]},"ricky":{"duck_walk":[0.4173,0.9075,0.9076],"hands_knees":[0.3905,0.6435,0.6435],"bum_scoot":[0.4235,0.925,0.9214],"army":[0.1858,0.4265,0.4265]},"zion":{"duck_walk":[0.4277,0.9179,0.918],"hands_knees":[0.3902,0.6091,0.6091],"bum_scoot":[0.4614,0.9628,0.9592],"army":[0.1938,0.3997,0.3997]},"void":{"duck_walk":[0.4335,0.9237,0.9237],"hands_knees":[0.3905,0.6084,0.5901],"bum_scoot":[0.4664,0.968,0.9644],"army":[0.1996,0.3706,0.3505]}}/*END*/;
(function measureLow() {
  const known = /[?&]lowmeasure\b/.test(location.search) ? null : LOW_OF[WHO]; if (known) { for (const [k, M] of Object.entries(LOW)) { const [l, h, u] = known[k]; M.lift = l * CFG.size; M.H = Math.ceil(h * CFG.size + 2); M.Hup = Math.max(M.H, Math.ceil(u * CFG.size + 2)); } return; }
  const P = { amp: 1, lift: 1, rate: 1, spd: 1, pj: 0 }, par = model.parent, G = new THREE.Group(), I = new THREE.Group(), bx = new THREE.Box3();
  G.add(I); I.add(model); I.scale.setScalar(S); I.position.set(feet.x, hipY, 0).multiplyScalar(-S); I.rotation.y = Math.PI / 2;
  try {
    for (const M of Object.values(LOW)) {
      G.rotation.z = -M.pitch;
      const meas = hd => { let lo = 0, hi = -1e9, n = 0;
      const boxes = [0, 0.25, 0.5, 0.75].map(ph => { for (const k of ['thighL', 'thighR', 'shinL', 'shinR', 'hips', 'chest', 'head']) rot(B[k], 0); arm('L', [0.12, -1, 0.05], [0.05, -1, 0.15]); arm('R', [0.12, -1, 0.05], [0.05, -1, 0.15]); M.pose(ph, 1, P, M.pitch); mix(B.head, -M.pitch * 0.8 * hd, 0, 0, 1); applyPose(1, true); applyArms(1, true); G.updateMatrixWorld(true); model.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update(); }); (/[?&]lowall\b/.test(location.search) ? bx.setFromObject(model, true) : quickBox(model, bx)); return bx.clone(); });
      for (const b of boxes) { lo += -b.min.y; n++; }
      const lift = lo / n; for (const b of boxes) hi = Math.max(hi, b.max.y + lift); return [lift, Math.ceil(hi + 2), hi / CFG.size]; };
      const [l0, h0, r0] = meas(0), [, h1, r1] = meas(1); (ENV.__lowRaw || (ENV.__lowRaw = {}))[Object.keys(LOW).find(k => LOW[k] === M)] = [l0 / CFG.size, r0, r1].map(v => +v.toFixed(4)); M.lift = l0; M.H = h0; M.Hup = Math.max(h0, h1);   // head tucked (the clearance he needs) and raised to look ahead
    }
  } catch (e) { for (const [k, M] of Object.entries(LOW)) { M.lift = THIGH; M.H = M.Hup = M.frac * CFG.size; } }
  I.remove(model); if (par) par.add(model);
  poseSit(0); applyPose(1, true); applyArms(1, true); model.updateMatrixWorld(true);   // as it was left before (the sit measurement)
})();
if (DEBUG) ENV.__low = Object.fromEntries(Object.entries(LOW).map(([k, M]) => [k, [M.lift, M.H, M.Hup].map(v => +v.toFixed(1))]));
const LOW_MIN = Math.min(...Object.values(LOW).map(M => M.H));
// The free height over a spot of this floor, px (binary search on pass(); a full standing height when there is room).
function gapAt(x, y) { const top = CFG.size + 4; if (pass(x, y, top)) return top; let lo = 0, hi = top; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (pass(x, y, m)) lo = m; else hi = m; } return lo; }
// Which way down: whatever fits this gap here and ahead, weighed by room to spare, how tired and how scared he is (energy
// favours the upright, costly moves; fear the quick ones), his curiosity for one he has not done lately, and chance.
function pickLow(f, ahead, not) {
  const G = window.__lowGait; if (G && LOW[G.mode] && G.mode !== not) return G.mode;   // the shared contract's choice, when set
  const gap = Math.min(gapAt(st.x, f.y), gapAt(ahead, f.y)) - 4, en = st._n ? st._n.energy : 0.65, cu = st._mo ? st._mo.c : 0.5, fear = st.stress || 0;
  const seen = st.lowSeen || (st.lowSeen = {});
  const c = Object.entries(LOW).filter(([k, M]) => M.H <= gap && k !== not).map(([k, M]) => {
    const fit = Math.min(1, 0.2 + (gap - M.H) / 20) * (M.H / gap) ** (1 + 2 * en), tire = Math.exp(-M.effort * (1 - en) * 2.4) * (0.6 + en * M.effort), haste = 1 + fear * M.pace;   // fit: the most upright move that fits is the natural one, the more so with energy
    const nov = k === st.lowLast ? 0.3 : 1 + cu * Math.min(1, (t - (seen[k] ?? -1e9)) / 60);
    return [k, fit * tire * haste * nov * (0.4 + Math.random())]; });
  if (!c.length) return null;
  let r = Math.random() * c.reduce((a, x) => a + x[1], 0); for (const [k, w] of c) if ((r -= w) <= 0) return k; return c[c.length - 1][0];
}
function lowGo(k) {   // down (or over) into move k
  const L = st.low; st.low = L && st.mode === 'crawl' && L.m !== k ? { m: k, P: lowStyle(), from: L.m, Pf: L.P, b: 0, next: t + 1 + Math.random() } : { m: k, P: lowStyle(), from: null, b: 1, next: t + 1 + Math.random() };
  st.lowLast = k; (st.lowSeen || (st.lowSeen = {}))[k] = t; st.lowH = LOW[k].H;
}
// This frame's blend of the move (and the one he is leaving): pitch and lift, and its pose over the standing one.
function lowNow(e) {
  const L = st.low || { m: 'hands_knees', P: lowStyle(), b: 1 }, M = LOW[L.m], F = L.from && L.b < 1 ? LOW[L.from] : null, b = F ? L.b * L.b * (3 - 2 * L.b) : 1;
  const pitch = (F ? F.pitch + (M.pitch - F.pitch) * b : M.pitch) + L.P.pj, lift = F ? F.lift + (M.lift - F.lift) * b : M.lift;
  return { pitch, lift, pose(ph) { poseStand(0, 0); if (F) { F.pose(ph, e, L.Pf, pitch); M.pose(ph, e * b, L.P, pitch); } else M.pose(ph, e, L.P, pitch); } };
}

// ---------- planted feet (owner 12-10: "when he walks he slides too much") ----------
// The walk phase drives the legs; the body goes where the stance foot carries it. Each frame, after every layer has posed him
// and the springs have moved the bones, the stance ankle is projected to page px: the body shifts by exactly what keeps it where
// it touched down, so the planted foot cannot slide whatever the springs, the accel, the turn or the hop did. The stance foot is
// the one sweeping back under him fastest (it is what pushes); it changes hands when the other overtakes it, and is planted
// where it is at that moment. In height, the stance ankle is held where his straight leg puts it, so his hips sink as the leg
// angles and rise over it (the walk's bob, from his own legs, not a curve).
const PL = { sd: null, A: null, o: { L: null, R: null }, y: 0, lx: null }, _pv = new THREE.Vector3();
const hipsIn = u => Math.max(0, (u - 0.2) / 0.8);   // the first fifth of a turn is his head's and his chest's, then the hips and the free foot come round
const turnFoot = () => st.turn ? (st.turn.foot ??= (!legsBusy() && !(st.amt > 0.005) && PL.sd ? PL.sd : frac(st.ph) < 0.5 ? 'L' : 'R')) : null;   // the foot he turns on: the one bearing him as the turn starts
const pgOf = v => { const k = CFG.perspective / (CFG.perspective - v.z); return { x: v.x * k + innerWidth / 2 + O.x, y: innerHeight / 2 - v.y * k + O.y, k }; };
function plant(on, f, dt) {
  if (!FOOT.L || !FOOT.R) return;
  if (foot0.L) { FOOT.L.quaternion.copy(foot0.L); FOOT.R.quaternion.copy(foot0.R); }   // the flat-foot hold is redone every frame (never left on in the air)
  if (!on) { PL.sd = null; PL.A = null; PL.lx = null; PL.res = null; PL.lb = null; PL.lt = null; PL.o.L = PL.o.R = null; PL.y *= Math.exp(-dt * 12); view.position.y -= PL.y; return; }
  if (PL.res && PL.res.q === PL.sd) { const R = PL.res, k = Math.exp(-dt * 10); R.v *= k; R.w *= k;   // a foot that landed with its knee up (or its thigh held) keeps that and lets it go on the floor: the body moves, the foot does not pop
    if (R.v > 0.003 && B['shin' + R.q]) B['shin' + R.q].quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), R.v)); if (Math.abs(R.w) > 0.003 && B['thigh' + R.q]) B['thigh' + R.q].quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), R.w)); if (R.v <= 0.003 && Math.abs(R.w) <= 0.003) PL.res = null; }
  view.updateMatrixWorld(true); flatFeet();
  const P = { L: pgOf(FOOT.L.getWorldPosition(_pv)), R: pgOf(FOOT.R.getWorldPosition(_pv)) }, dir = st.dir || 1;
  const PA = { L: P.L.x, R: P.R.x }, PT = TOE.L && TOE.R ? { L: pgOf(TOE.L.getWorldPosition(_pv)).x, R: pgOf(TOE.R.getWorldPosition(_pv)).x } : PA;   // ankles and balls of the feet
  if (st.turn) for (const q of ['L', 'R']) P[q].x = PT[q];   // a turn pivots on the ball of the foot: that point stays put, the heel comes round
  const pt = st.turn ? 't' : 'a', swap = PL.pt != null && PL.pt !== pt; PL.pt = pt;   // ankle or ball: on a change this frame's carry still uses the old point, then the new one is planted where it is
  // On letters each foot stands on the ink right under it (window.INK, depth.js glyph tops), not on the tallest letter under his
  // whole width (st.y): an 'o' beside an 'l' is lower, and the foot over it goes down to it. Over a gap between letters: st.y.
  const runs = f && f.runs, inkDrop = q => { if (!runs) return 0; const x = P[q].x, y = window.INK ? window.INK.topIn(runs, x - 4 * K, x + 4 * K) : null; return y == null ? 0 : Math.max(0, Math.min(CFG.size * 0.1, y - st.y)); };
  const still = !st.turn && !(st.amt > 0.005) && !legsBusy();   // standing: the foot over the lower ink takes his weight and the other knee gives over the taller letter
  let sd = PL.sd;
  if (st.turn) sd = turnFoot();   // a step-turn: the loaded foot stays put and the body turns over it (frame() lifts the other)
  else if (still && runs) { const dL = inkDrop('L'), dR = inkDrop('R'); if (!sd || Math.abs(dL - dR) > 0.5) sd = dL >= dR ? 'L' : 'R'; }
  else if (still) sd = (st.stance || 0) > 0 ? 'L' : 'R';   // standing on a flat floor: the leg his weight is on (poseStand's contrapposto bends the other)
  else if (st.mode === 'walk' || st.mode === 'idle') {   // stepping: the leg the gait has in stance; a reaching foot that touches the floor early (last frame's free-foot depth) lands there and then, instead of being kneed up out of the floor and popping forward at the strike
    const qq = { L: frac(st.ph), R: frac(st.ph + 0.5) }, ph0 = qq.L < 0.5 ? 'L' : 'R', ot = s => (s === 'L' ? 'R' : 'L');
    sd = PL.sd && (qq[PL.sd] < 0.5 || qq[PL.sd] >= 0.92) ? PL.sd : ph0;
    if (PL.sd === sd && qq[ot(sd)] >= 0.92 && (PL.pen0 ?? -1) > 0) sd = ot(sd); }   // stepping: the leg the gait has in stance (poseStand latch: q 0..0.5). Inferring it from how the feet moved lagged ~0.07 of a cycle, and the landed foot skated meanwhile
  else if (PL.o.L != null) { const bL = -(P.L.x - st.x - PL.o.L) * dir, bR = -(P.R.x - st.x - PL.o.R) * dir; if (!sd || ((bL > bR ? 'L' : 'R') !== sd && Math.abs(bL - bR) > 0.02)) sd = bL > bR ? 'L' : 'R'; }
  else sd = P.L.y > P.R.y ? 'L' : 'R';   // first frame of a walk: the lower foot
  const Fx = PL.sd != null && sd !== PL.sd && !swap && PL.F && PL.F.q === sd ? PL.F.x : null, oA = PL.A ? PL.A.x : null, oS = PL.sd;   // at a switch: where the landing foot was held, and where the old stance foot stands
  if (PL.sd != null && sd !== PL.sd) { PL.res = null; const kv = PL.lb && PL.lb.q === sd ? PL.lb.v : 0, tv = PL.lt && PL.lt.q === sd ? PL.lt.v : 0;
    if ((kv > 0.01 || Math.abs(tv) > 0.01) && B['shin' + sd] && B['thigh' + sd]) { B['shin' + sd].quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), kv)); B['thigh' + sd].quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), tv)); view.updateMatrixWorld(true); P[sd] = pgOf(FOOT[sd].getWorldPosition(_pv)); if (st.turn && TOE[sd]) P[sd].x = pgOf(TOE[sd].getWorldPosition(_pv)).x; PL.res = { q: sd, v: kv, w: tv }; } }
  PL.o.L = P.L.x - st.x; PL.o.R = P.R.x - st.x;
  // Walking, the body goes at its own pace (stepBody's, st.mv) and the standing leg is bent to the foot it stands on. The foot used to carry the
  // body alone: a leg still swinging forward when its foot touched down threw him 10-14 px back at every step, a third of his way (12-24).
  const mv = st.mv || 0, md = st.slideDir || dir, going = !still && !st.turn && mv > 0.01; st.mv = 0; let pinned = false;
  let dx = 0;
  if (still && PL.A && PL.sd && PL.lx != null) PL.A.x += (st.x - PL.lx) * P[PL.sd].k;   // standing, a move of his own (an idle shuffle onto ink) carries the foot with it; only the pose's sway is undone
  if (PL.sd && PL.A) { dx = (PL.A.x - (swap ? (pt === 't' ? PA : PT)[PL.sd] : P[PL.sd].x)) / P[PL.sd].k;   // world units: page px at his depth (owner 12-19: idle poses moved planted feet; standing, the hips move instead)
    if (going && Math.abs(dx) < CFG.size * 0.34) { dx = (Math.max(mv * 0.78, Math.min(mv * 1.35, mv + dx * md)) - mv) * md; pinned = true; }
    if (Math.abs(dx) < CFG.size * 0.2 && (!f || onFloor(f, st.x + dx))) { st.x += dx; view.position.x += dx; } else dx = 0; }
  PL.lx = st.x; if (swap) PL.A = null;
  // the floor under each ankle: its own spot (x and depth, his model space) at the height a straight leg puts it
  const floorAt = q => { const v = model.worldToLocal(FOOT[q].getWorldPosition(_pv)); v.y = ankle0[q].y; return pgOf(model.localToWorld(v)); };
  if (sd !== PL.sd || !PL.A || !pinned && dx === 0 && PL.A && Math.abs(PL.A.x - P[PL.sd].x) > 0.01)   // a new stance foot (or a carry he could not make): planted where it is now, on the floor
    PL.A = { x: P[sd].x + dx * P[sd].k, y: sd !== PL.sd || !PL.A ? floorAt(sd).y + inkDrop(sd) : PL.A.y, fy: st.y };
  if (Fx != null) { const d2 = (Fx - PL.A.x) / P[sd].k;   // the landing foot goes down where it was held, not where this frame's pose put it: the body takes up the difference
    if (going) { if (Math.abs(d2) < CFG.size * 0.2) PL.A.x = Fx; }
    else if (Math.abs(d2) < CFG.size * 0.1 && (!f || onFloor(f, st.x + d2))) { st.x += d2; view.position.x += d2; PL.lx = st.x; PL.A.x = Fx; } }
  if (oA != null && oS && sd !== oS) PL.F = { q: oS, x: oA };   // and the foot it took over from stays where it stood until it lifts
  const sw = PL.sd != null && sd !== PL.sd; PL.sd = sd;
  if (still) { PL.A.y = floorAt(sd).y + inkDrop(sd); PL.A.fy = st.y; }   // standing (an idle shuffle onto ink may move him): the ink under that foot now
  PL.A.y += st.y - PL.A.fy; PL.A.fy = st.y;   // the floor itself moved (letters, a hop down a run): so does the foot on it
  if (going && PL.A && B['thigh' + sd]) { const th = B['thigh' + sd]; let tot = 0; view.updateMatrixWorld(true);   // the standing leg to its foot: the thigh turns until the ankle is over the spot it was planted on
    for (let i = 0; i < 4; i++) { const e = pgOf(FOOT[sd].getWorldPosition(_pv)).x - PL.A.x; if (Math.abs(e) < 0.05) break;
      th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), 0.02)); th.updateMatrixWorld(true); const g = (pgOf(FOOT[sd].getWorldPosition(_pv)).x - PL.A.x - e) / 0.02;
      th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), -0.02)); if (!(Math.abs(g) > K)) { th.updateMatrixWorld(true); break; }
      const d = Math.max(-0.6 - tot, Math.min(0.6 - tot, -e / g)); tot += d; th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), d)); th.updateMatrixWorld(true); }
    P[sd] = pgOf(FOOT[sd].getWorldPosition(_pv)); if (Math.abs(P[sd].x - PL.A.x) > CFG.size * 0.05) PL.A.x = P[sd].x; }   // out of a leg's reach: it stands where it can
  const heel = 0;   // (the feet are held flat on the floor: no heel-off lift)
  const yT = PL.A.y - heel - P[sd].y, lo = -0.05 * CFG.size, hi = 0.12 * CFG.size;   // the body sinks or rises by what keeps it there
  PL.y = Math.max(lo, Math.min(hi, yT)); if (PL.y !== yT) PL.A.y = P[sd].y + PL.y + heel;
  const oo = sd === 'L' ? 'R' : 'L', fo = floorAt(oo).y + inkDrop(oo);   // the floor under the other foot (its own letter's ink), before the body moves (the floor stays)
  view.position.y -= PL.y / P[sd].k;
  // the other foot never goes through the floor: lagging a little behind its phase, the reaching leg comes down while the back
  // one still bears him; its knee takes up whatever is below the floor (a few Newton steps on his own rig, after the springs)
  const o = sd === 'L' ? 'R' : 'L', sh = B['shin' + o]; if (!sh) return;
  view.updateMatrixWorld(true); PL.pen0 = pgOf(FOOT[o].getWorldPosition(_pv)).y - fo;
  if (PL.F && PL.F.q === o && PL.pen0 < -3 * K) PL.F = null;   // it has lifted: where it stood before is no place to put it back to (short steps landed on their old spot: he trod in place, and a turn begun in mid-step jumped 9 px: 12-24)
  { const qo = frac(st.ph + (o === 'L' ? 0 : 0.5)), C = PL.clr || (PL.clr = { L: 0, R: 0 });   // toe clearance (owner 12-19): a reaching foot that comes within 4 px of the floor before its strike gets more knee next frame, so it never skims along it
    if (!still && !st.turn && qo >= 0.52 && qo < 0.97) C[o] = Math.max(0, Math.min(0.9, C[o] + (PL.pen0 + 4 * K) * 0.015 / K)); else C[o] *= Math.exp(-dt * 12);
    C[sd] *= Math.exp(-dt * 20); }   // how far the free foot would go through the floor (toe clearance below; debug read)
  let tot = 0;
  const bend = a => { sh.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), a - tot)); sh.updateMatrixWorld(true); tot = a; return pgOf(FOOT[o].getWorldPosition(_pv)).y - fo; };   // the knee bent by a: px the foot is still under the floor
  if (PL.pen0 > 0.2) {   // the smallest bend that clears it. (By slope, a straight leg hardly rises at first: a third of a px under the floor bent the knee by a whole radian, and he stood there with one foot in the air: 12-24)
    if (!(bend(0.05) < PL.pen0)) bend(0); else { let a = 0, b = 1.2; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (bend(m) > 0.2) a = m; else b = m; } bend(b); } }
  PL.lb = { q: o, v: tot };   // how far its knee was bent up to keep it out of the floor (taken over if it lands next frame)
  const qf = frac(st.ph + (o === 'L' ? 0 : 0.5)), nearF = still || (PL.pen0 > (st.turn ? -2.5 : -3.5) * K && (st.turn || (qf >= 0.93 && PL.pen0 > -1.2 * K) || qf < 0.62 || (PL.F && PL.F.q === o)));
  let tw = 0;
  if (nearF) {   // a free foot at the floor (resting, just lifting, or just landing) stays where it is on the page (its knee and the sway moved it along the floor); a few Newton steps on its thigh
    const th = B['thigh' + o]; if (th) { const fx = pgOf(FOOT[o].getWorldPosition(_pv)).x;
      if (!PL.F || PL.F.q !== o || Math.abs(PL.F.x - fx) > 8 * K) PL.F = { q: o, x: fx };
      for (let i = 0; i < 2; i++) { const e = pgOf(FOOT[o].getWorldPosition(_pv)).x - PL.F.x; if (Math.abs(e) < 0.05) break;
        th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), 0.02)); th.updateMatrixWorld(true); const g = (pgOf(FOOT[o].getWorldPosition(_pv)).x - PL.F.x - e) / 0.02;
        th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), -0.02)); if (!(Math.abs(g) > K)) break;
        const dth = Math.max(-0.15, Math.min(0.15, -e / g)); tw += dth; th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), dth)); th.updateMatrixWorld(true); } } }
  else PL.F = null;
  PL.lt = { q: o, v: tw };
  flatFeet();   // the free foot's knee may have moved: both feet level again (flat on the floor, and flat as the free one comes down)
}
if (/[?&]debug/.test(location.search)) { ENV.__hugoPlant = PL; ENV.__hugoFeet = () => FOOT.L && FOOT.R ? Object.fromEntries(['L', 'R'].map(q => { const w = FOOT[q].getWorldPosition(new THREE.Vector3()), p = pgOf(w); p.h = view.worldToLocal(w).y; const tb = (ENV.__toes ??= { L: bone(/^DEF-toe.?L_/), R: bone(/^DEF-toe.?R_/) })[q]; if (tb) { const tw = tb.getWorldPosition(new THREE.Vector3()), tp = pgOf(tw); p.tx = tp.x; p.th = view.worldToLocal(tw).y; } return [q, p]; })) : null; }   // debug: his ankles in page px, h their height in his untilted frame (foot_probe.py)

// Dust: a hard landing (above half the usual fall speed) kicks 3-8 grey motes up from his feet for ~0.4 s (Celeste's landing gate). Points on his own canvas.
const DUST_N = 8, dustPos = new Float32Array(DUST_N * 3).fill(1e5), dust = Array.from({ length: DUST_N }, () => ({ life: 0, vx: 0, vy: 0 }));
const dustPts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dustPos, 3)), new THREE.PointsMaterial({ color: 0xb4b4b4, size: Math.max(3, 4 * K), sizeAttenuation: false, transparent: true, opacity: 0.45, depthWrite: false }));
dustPts.frustumCulled = false;
function kickDust(x, y, n) { let k = 0; for (const d of dust) { if (d.life > 0 || k >= n) continue; const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = (60 + Math.random() * 80) * K; d.life = 0.3 + Math.random() * 0.2; d.vx = Math.cos(a) * v; d.vy = -Math.sin(a) * v; d.x = x + (Math.random() - 0.5) * 24 * K; d.y = y - 2; k++; } st.dustN = (st.dustN || 0) + k; }
function stepDust(dt) { let any = false; dust.forEach((d, i) => { if (d.life <= 0) { dustPos[i * 3 + 1] = 1e5; return; } any = true; d.life -= dt; d.vy += 500 * K * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= Math.max(0, 1 - 3 * dt);
  dustPos[i * 3] = d.x - O.x - innerWidth / 2; dustPos[i * 3 + 1] = innerHeight / 2 - (d.y - O.y); dustPos[i * 3 + 2] = 2; }); dustPts.geometry.attributes.position.needsUpdate = true; dustPts.visible = any; }
const view = new THREE.Group(), inner = new THREE.Group();
inner.add(model); inner.scale.setScalar(S); view.add(inner); scene.add(view, dustPts);
view.rotation.x = CFG.viewTilt * Math.PI / 180;

// ---------- the world: floors and solids, in page coordinates ----------
let floors = [], ink = [], textInk = [], seams = [], cards = [], scanAt = 0;   // textInk: lines of text; cards: boxes that hide what is behind them (depth.js)
// Overflow clips (phone carousels): every scanned rect keeps its raw x (u1, u2) and its scroller's box, and shows only the
// part inside it. A swipe shifts the raw x by the scroller's scrollLeft change at once; the next scan re-measures.
const scrollers = new Map();   // scroller element -> { l, r, t, b, sl } in page coords, sl = scrollLeft at the scan
const clipX = q => { const c = q.sc && scrollers.get(q.sc); if (!c) return q;
  const a = Math.max(q.u1, c.l), b = Math.min(q.u2, c.r);
  if ('y' in q) { q.x1 = a; q.x2 = b; } else if (b > a) { q.l = a; q.r = b; } else q.l = q.r = -1e9;   // ink scrolled out of its box is not there
  return q; };
const skipSel = '#scion-hud,#scion-say,#scion-ask,#scion-dove,#hugo-hit,#hugo-hud,#agent-layer,script,style,svg,canvas,nav:not(.mindex),.agent-ui' + (ALT ? '' : ',.msheet');   // .msheet: the phone sheet is invisible until opened; .mindex: the phone project list is content, not chrome (hidden on desktop)
// phones: faded-out layers (a view mid-switch, a panel at opacity 0) are not there for him
const hidden = e => (e.checkVisibility ? !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : false) || covered(e);
// ...and so is anything another layer sits on top of (checked at its top edge and centre; off screen it cannot be judged, so it counts)
const covered = e => { const r = e.getBoundingClientRect(), d = e.ownerDocument, cx = (r.left + r.right) / 2;
  const hits = [d.elementFromPoint(cx, r.top + Math.min(4, r.height / 2)), d.elementFromPoint(cx, (r.top + r.bottom) / 2)].filter(h => h && !h.closest(skipSel));   // the agents' own layers (the dove's grab box on the name) cover nothing: with them the name's ledges vanished while the dove perched there and he was born off screen, seconds late
  return hits.length > 0 && !hits.some(h => e.contains(h)); };
// A box's sides are only there for his hands when you can see them: a picture, a frame, a border, or a fill that stands off the page
const rgba = c => { const m = c.match(/[\d.]+/g) || [0, 0, 0, 0]; return [+m[0], +m[1], +m[2], m[3] == null ? 1 : +m[3]]; };
const luma = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
let pageLuma = null;
const seenBox = (e, cs) => { if (/^(IMG|IFRAME|VIDEO|CANVAS)$/.test(e.tagName)) return true;
  if (parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0 && rgba(cs.borderLeftColor)[3] > 0.2) return true;
  if (pageLuma == null) pageLuma = luma(rgba(getComputedStyle(document.body).backgroundColor));
  const b = rgba(cs.backgroundColor); return b[3] > 0.3 && Math.abs(luma(b) - pageLuma) * b[3] > 0.04; };
let scanAll = false;   // ALT: one scan of his whole realm, not only what is near the view (his load seat can be screens away)
function scan() {
  if (ALT && !host) return;
  floors = []; ink = []; textInk = []; seams = []; cards = []; scrollers.clear();
  const vh = innerHeight, near = r => scanAll || (r.bottom > -vh * 1.5 && r.top < vh * 2.5), memo = new Map();
  // Read less: the page is one frame (OS.dc.html), so its cards, monitor and words are his world, not a solid wall.
  const os = (!ALT || (host && host.id === 'os')) && simple() && document.querySelector('#os iframe');
  let od = null; try { od = os && os.contentDocument && os.contentDocument.body; } catch {}
  // The dots of the i: ink, but nobody stands on a ball a third of a foot wide, and going up and down over each of them was hopping, not walking.
  // Their columns count at the height of the letters beside them; he passes in front of the dot (air under it: a dot, a stem has none).
  const noDots = (runs, fs) => { if (!runs || runs.length < 3 || !window.INK || !window.INK.solidAt) return runs; const w = runs.reduce((a, u) => a + u.x2 - u.x1, 0); let k = 0, xh = null; for (const u of [...runs].sort((a, b) => a.top - b.top)) if ((k += u.x2 - u.x1) >= w * 0.6) { xh = u.top; break; }
    for (let i = 0; i < runs.length; i++) { if (runs[i].top > xh - fs * 0.1) continue; let j = i; while (j + 1 < runs.length && runs[j + 1].top <= xh - fs * 0.1 && runs[j + 1].x1 - runs[j].x2 < 1.5) j++;
      const x = (runs[i].x1 + runs[j].x2) / 2; if (runs[j].x2 - runs[i].x1 < fs * 0.24 && !window.INK.solidAt(x - O.x + scrollX, xh - fs * 0.035 - O.y + scrollY)) for (let q = i; q <= j; q++) runs[q].top = xh; i = j; }
    return runs; };
  const pass = (root, fr) => {
    const fo = fr ? fr.getBoundingClientRect() : null, ox = O.x + (fo ? fo.left : 0), oy = O.y + (fo ? fo.top : 0), view = fr && fr.contentWindow;
    const clipFor = n => { const sc = ENV.DEPTH ? ENV.DEPTH.clipOf(n, memo) : null;
      if (sc && !scrollers.has(sc)) { const r = sc.getBoundingClientRect(); scrollers.set(sc, { l: r.left + ox, r: r.right + ox, t: r.top + oy, b: r.bottom + oy, sl: sc.scrollLeft }); }
      return sc; };
    const add = (arr, q, sc) => {   // only the part its scroller shows; vertically outside it: not there at all (ALT: his realm scrolls with him in the sheet, so its labels out of the frame are still there: no standing under one that scrolls in)
      if (sc && !(ALT && !('y' in q) && sc.contains(host))) { const c = scrollers.get(sc), fl = 'y' in q; if ((fl ? q.y : q.b) < c.t - 1 || (fl ? q.y : q.t) > c.b + 1) return null; q.sc = sc; q.u1 = fl ? q.x1 : q.l; q.u2 = fl ? q.x2 : q.r; clipX(q); }
      arr.push(q); return q; };
    for (const e of root.querySelectorAll('*')) {
      if (e.closest(skipSel)) continue;
      const r = e.getBoundingClientRect(); if (!near(fo ? { top: r.top + fo.top, bottom: r.bottom + fo.top } : r) || r.width < 160 || (fr && (r.top >= view.innerHeight || r.bottom <= 0))) continue;   // in the frame: only what its window shows
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || (phone() && hidden(e))) continue;
      const bt = parseFloat(cs.borderTopWidth), bb = parseFloat(cs.borderBottomWidth);
      const boxed = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || e.tagName === 'IMG' || e.tagName === 'IFRAME';
      const card = boxed || (bt > 0 && bb > 0 && parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0);   // a box, not a rule
      const vis = card && seenBox(e, cs);   // its sides are something to hold: never a near-black fill on the near-black page
      const wrapper = od && (fr ? r.width > view.innerWidth - 4 && r.height > view.innerHeight * 0.8 : e.contains(os));   // the frame and its page-sized wrappers: not walls, and their edge-to-edge tops are traps, not ledges
      const sc = clipFor(e);
      // A 1px rule with nothing behind it is a seam, not a shelf: no standing on it (support:false), food falls past it too.
      // ink.js: an edge holds only where it is drawn (a border or fill off the page colour, a picture); a box in the page's own colour is air
      if ((bt > 0 || boxed) && !wrapper && (!window.INK || window.INK.topSolid(e, cs))) { const sup = support({ card, bt }); add(sup ? floors : seams, { y: r.top + oy, x1: r.left + ox, x2: r.right + ox, el: e, fr, support: sup, box: boxed, vis, bh: r.height }, sc); }
      if (bb > 0 && !wrapper && (!window.INK || window.INK.bottomSolid(e, cs))) { const sup = support({ card, bt: bb }); add(sup ? floors : seams, { y: r.bottom + oy, x1: r.left + ox, x2: r.right + ox, el: e, fr, support: sup }, sc); }
      if (!ALT && card && r.height > 30 && !wrapper && r.width < pageW * 0.9) add(cards, { l: r.left + ox, t: r.top + oy, r: r.right + ox, b: r.bottom + oy }, sc);   // what hides the back lane
      if (boxed && r.height > 30 && !wrapper && (!window.INK || window.INK.visibleBox(e, cs))) add(ink, { l: r.left + ox, t: r.top + oy, r: r.right + ox, b: (fr ? Math.min(r.bottom, view.innerHeight) : r.bottom) + oy }, sc);   // boxes are solid
    }
    const walk = (fr ? fr.contentDocument : document).createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n =>
      n.textContent.trim() && !n.parentElement.closest(skipSel) && !(phone() && hidden(n.parentElement)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    for (let n; (n = walk.nextNode());) {
      const range = n.ownerDocument.createRange(); range.selectNodeContents(n);
      const pe = n.parentElement, cap = !fr && ENV.DEPTH ? ENV.DEPTH.inkInset(pe, n.textContent) : 0, name = !fr && !!pe.closest('#mast h1');   // a text ledge is the tops of its letters, not the line box (depth.js inkInset)
      const sc = clipFor(n);
      // Only the big headings (h1/h2, 28px+ type) are ledges; body text, labels and captions are ink he walks in front of, never on
      const own = !fr && !!(ALT ? ALT.ledge && ALT.ledge(pe) : !phone() && pe.closest('#mast .ctas .lbl,#mast .where .loc'));   // ALT.ledge: a label the being names as its own ledge (cast3d.js: Zion's CH6RIZARD seat on desktop)
      const ledge = (own || support({ text: true, heading: !!pe.closest('h1,h2'), fontSize: parseFloat(getComputedStyle(pe).fontSize) })) && (!window.INK || window.INK.textInk(pe));   // ink.js: faded-out or page-coloured letters hold nobody
      if (window.INK && !window.INK.textInk(pe)) continue;   // ink.js: letters faded out or in the page colour are air: no ledge, no wall
      const runsL = ledge && !fr && ENV.DEPTH && ENV.DEPTH.inkRuns ? ENV.DEPTH.inkRuns(pe, n) : null;   // the ledge's heightmap: per character ink tops, by client rect index
      for (const [li, r] of [...range.getClientRects()].entries()) if (r.width > 0 && near(fo ? { top: r.top + fo.top, bottom: r.bottom + fo.top } : r)) {
        const runs = runsL && runsL[li] ? runsL[li].map(u => ({ x1: r.left + ox + u.x1, x2: r.left + ox + u.x2, top: r.top + oy + u.top })) : null; if (runs && name) noDots(runs, parseFloat(getComputedStyle(pe).fontSize));
        const q = add(ink, { l: r.left + ox, t: r.top + oy + cap, r: r.right + ox, b: r.bottom + oy, runs, hd: ledge, soft: !!ALT && (ledge || parseFloat(getComputedStyle(pe).fontSize) <= 13) }, sc); if (!q) continue;
        textInk.push(q);
        const isp = runs && window.INK ? window.INK.span(runs) : null;   // ink.js: the ledge runs from its first letter's ink to its last, never the line box's empty ends
        if (ledge && (r.width > 120 || name || own) && (isp || !runsL)) add(floors, { y: r.top + oy + cap, x1: isp ? isp.x1 : r.left + ox, x2: isp ? isp.x2 : r.right + ox, el: pe, text: true, fr, name, own, support: true, runs, yb: r.bottom + oy, elTop: pe.getBoundingClientRect().top + oy }, sc);   // elTop now: set later, a shift in between was lost and the ledge sat px off its own line
      }
    }
  };
  pass(ALT ? ALT.root(host) : document.body, null);
  // The nav sits over the page on both renders (sticky/fixed at the top, above the agents' layer): a ceiling nothing stands under.
  // Its wall is kept in viewport space (frame() moves it with every scroll), never a stale page-coordinate snapshot.
  const bar = document.querySelector('nav[aria-label="Sections"]'); barInk = null;
  if (bar && !ALT) { const r = bar.getBoundingClientRect(); if (r.height) ink.push(barInk = { l: 0, t: O.y - 400, r: pageW, b: O.y + r.bottom, h: r.bottom, bar: true }); }
  if (od) pass(od, os);
  if (!os && phone()) for (const e of document.querySelectorAll('#mast .ibtn img.glyph,#mast .ibtn svg')) {   // the contact icons of a phone's hero: drawn, so solid (ink.js)
    const q = e.tagName === 'IMG' ? e : e.firstElementChild, r = q && e.checkVisibility && e.checkVisibility() ? q.getBoundingClientRect() : null; if (!r || r.width < 2 * HALF_W || !near(r)) continue;
    floors.push({ y: r.top + O.y, x1: r.left + O.x, x2: r.right + O.x, el: e, support: true, own: true }); }
  if (ALT) { const mine = f => f.el === host || f.fr || host.contains(f.el); floors = floors.filter(mine); seams = seams.filter(mine);   // only his realm's own ledges exist for him
    // the phone index row: his seat is the row's own top hairline, the divider above it, not its phone picture (owner 2026-11-16)
    if (ROOF) floors.push({ y: groundY(), x1: 0, x2: docW(), el: host, ground: true, support: true }); }   // and its bottom edge, where that has standing room
  else floors.push({ y: groundY(), x1: 0, x2: document.documentElement.scrollWidth, el: document.body, ground: true, support: true });   // the page bottom; Read less: the screen's bottom edge (a one-screen room has a solid floor)
  floors.forEach(fit); seams.forEach(fit);   // only ledges with standing room somewhere along them (no climbing into a gap and crawling there)
  floors = floors.filter(f => f.ground || f.name || f.own || f.x2 - f.x1 < 2 * HALF_W || [0, 1, 2, 3, 4, 5, 6, 7, 8].some(i => clear(f.x1 + HALF_W + (f.x2 - f.x1 - 2 * HALF_W) * i / 8, f.y, CFG.size + 4)));
  // The back lane's own floor: each section's bottom edge (support:false, so food never settles there)
  const secs = ENV.DEPTH ? ENV.DEPTH.sections : [];
  secs.forEach((sec, i) => { if (sec.top + sec.h < O.y - vh * 1.5 || sec.top + sec.h > O.y + vh * 2.5) return;
    if (window.INK && !((secs[i + 1] && window.INK.topSolid(secs[i + 1].el)) || window.INK.bottomSolid(sec.el))) return;   // ink.js: an undrawn section edge is air, not a floor
    const q = { y: sec.top + sec.h, x1: 0, x2: pageW, el: secs[i + 1] ? secs[i + 1].el : sec.el, support: false, section: true }; fit(q); seams.push(q); });   // el: the edge it is glued to (the next section's top)
  allFloors = floors.concat(seams);
  // A rescan makes new floor objects; he, his goal and his route stay on the ones they were on (same element, same edge), or a goal on
  // his own floor reads as a twin "below him" and he steps off it, and the route graph has no node for where he stands.
  const twin = f => (f && !f.screen && !f.ground && allFloors.find(q => q.el === f.el && Math.abs(q.y - f.y) < 6 && q.x2 > f.x1 && q.x1 < f.x2 && !!q.text === !!f.text && !!q.section === !!f.section)) || f;
  if (st.floor) st.floor = twin(st.floor); if (st.goal) st.goal.f = twin(st.goal.f); if (st.route) for (const n of st.route) n.f = twin(n.f);
  ENV.DEPTH?.publish({ cards, text: textInk, floors, seams });   // one measured scene for both agents (page coords)
  dirty = false; scanAt = performance.now();
}
let allFloors = [], barInk = null;
const support = q => ALT ? (q.text ? q.heading && q.fontSize >= 18 : true) : !q.text || (ENV.DEPTH ? ENV.DEPTH.support(q) : false);   // the Void mascot's edges for Hugo too (owner 11-20): every rule and box top holds him; text: depth.js big headings only   // ALT: his realm's furniture is hairlines (the Tech rows), so every rule and box top holds him   // depth.js: boxes, 2px+ rules and big headings only
// Can he occupy this spot? Body box must be clear of every word and box above the floor (standing or sitting height).
// Lane-filtered (Fez rule: collision stays flat 2D, per lane): behind or in front of the content, words and boxes are scenery,
// not walls (only the phone's locked bar still is). z defaults to the lane he is in.
// A text ledge is a heightmap (depth.js inkRuns): under his body the floor is the highest letter top across his width (never one
// serif, never floating over the lowercase); a stretch with no ink under him (a space) has no top, the line's cap top stands in.
const runTop = (runs, x) => { let y = null; for (const u of runs) if (u.x2 > x - HALF_W && u.x1 < x + HALF_W && (y === null || u.top < y)) y = u.top; return y; };
const footY = (f, x) => (f.runs && runTop(f.runs, x)) ?? f.y;
// ---- ink.js HARD invariant (owner 2026-12-19): every resting contact (each sole standing, the seat and thighs sitting) has the page's
// own ink (window.INK's mask: glyph pixels, drawn rules, visibly painted UI) under it, checked every frame on the ground (inkGuard, the
// one choke point after his support height is set). No ink there: he shifts onto ink he can reach, or falls. The page bottom is exempt.
const INKM = window.INK && window.INK.contact ? window.INK : null, _cv = new THREE.Vector3();
const pgx = x => x - O.x + scrollX, pgy = y => y - O.y + scrollY;
function contactsNow() {   // his contacts as drawn last frame (his coords): { sit, soles: [[a, b]...], seat: [a, b], knees: [x...] }
  const sole = CFG.size * 0.045, out = { sit: st.mode === 'sit' || (st.sitK || 0) > 0.5, soles: [], seat: null, knees: [] };
  const P = b => (b ? pgOf(b.getWorldPosition(_cv)).x : null);
  const TP = out.sit ? tplOf(sitDir()) : null;
  if (TP && (SIDEWAYS || !(Math.abs(st.yaw ?? 0) > 1))) { out.seat = [st.x + TP.a, st.x + TP.b]; out.knees = TP.knees.map(k => st.x + k); }   // his sit pose's own thighs and knees (the seat planner uses the same), while he faces out; turned side-on: the live bones below
  else if (out.sit) { const hx = [P(B.thighL), P(B.thighR)].filter(v => v != null), kx = [P(B.shinL), P(B.shinR)].filter(v => v != null);
    const all = hx.concat(kx); out.seat = all.length ? [Math.min(...all) - CFG.size * 0.03, Math.max(...all) + CFG.size * 0.03] : [st.x - HALF_W, st.x + HALF_W * 0.35]; out.knees = kx; }
  else for (const q of ['L', 'R']) { const x = FOOT[q] ? P(FOOT[q]) : st.x + (q === 'L' ? -1 : 1) * HALF_W * 0.45; out.soles.push([x - sole, x + sole]); }
  return out;
}
// does this set of contacts, moved by dx and resting at y (his coords), hold on ink? (soles: ink within a straight leg's reach under
// each one, 1 px up; seat: ink within 1.5 px of y under both ends of the thighs, at most a fifth of them out over air; knees: a letter
// face or a box under each, not air past a word's end)
function inkOK(c, dx, y, detail) {
  if (!INKM) return true;
  if (c.sit) { const a = c.seat[0] + dx, b = c.seat[1] + dx, w = b - a, k = INKM.contact(pgx(a), pgx(b), pgy(y), SIDEWAYS ? Math.min(2.6, CFG.size * 0.05) : 1.5);
    const ok = k.n > 0 && k.l - pgx(a) <= w * 0.2 && pgx(b) - k.r <= w * 0.2 && c.knees.every(x => INKM.supportTop(pgx(x + dx) - 1, pgx(x + dx) + 1, pgy(y) - 1, pgy(y) + CFG.size * 0.5) !== null);
    if (detail) detail.push({ kind: 'seat', x0: pgx(a), x1: pgx(b), y: pgy(y), ok, n: k.n });
    return ok; }
  let n = 0; for (const [a, b] of c.soles) { const s = INKM.supportTop(pgx(a + dx), pgx(b + dx), pgy(y) - 1, pgy(y) + CFG.size * 0.1); if (s !== null) n++;
    if (detail) detail.push({ kind: 'sole', x0: pgx(a + dx), x1: pgx(b + dx), y: s ?? pgy(y), ok: s !== null }); }
  const moving = st.amt > 0.05 || st.mode === 'crawl' || st.mode === 'lane' || st.mode === 'prep';
  return n >= (moving ? 1 : c.soles.length);
}
const inkFloorOK = (f, x) => !INKM || f.ground || f.fr || INKM.supportTop(pgx(x - HALF_W), pgx(x + HALF_W), pgy(footY(f, x)) - 1, pgy(footY(f, x)) + 1.5) !== null;   // a ledge only catches him where its ink is under him
// the nearest place on a ledge with its ink under him, room for him and nobody there, at most far px from x0
const nearInk = (q, x0, far) => { const a = q.x1 + HALF_W + 1.5, b = q.x2 - HALF_W - 1.5, c = Math.max(a, Math.min(b, x0)); if (b < a) return null; for (let d = 0; Math.abs(c - x0) + d <= far; d += 3) for (const x of d ? [c + d, c - d] : [c]) if (x >= a && x <= b && inkFloorOK(q, x) && pass(x, q.y, CFG.size + 4) && !bodyAt(x, footY(q, x))) return x; return null; };
function inkGuard(f, dt) {
  if (!INKM || f.ground || f.fr || st.held || st.air || st.standIn || (st.enter && st.enter.again) || window.__inkFreeze) return false;   // f.fr: a ledge inside the Read less frame. The mask knows the frame only as one solid box; scan() took the ledge because its edge is drawn (topSolid). Judged by the mask, nothing in there could be held: he slid out of the picture (12-24)
    // __inkFreeze: tmp/cast/sprites.py only, while it paints the page out for a still
  const c = contactsNow(); if (inkOK(c, 0, st.y)) { st.inkBad = 0; if (st.mode === 'idle') st.inkSteps = 0; return false; }
  if (!st.inkBad) st.inkBadT = t; st.inkBad = (st.inkBad || 0) + 1;   // a shuffle onto ink beside him happens at once; a hop or a fall waits 0.15 s of it (a time, not frames: at 8 fps three frames were 0.4 s drawn on air), so a passing transient (his own sit-down, a reflow) never throws him off
  if (INKM.refresh && t - st.inkBadT >= 0.1) { INKM.refresh(); if (inkOK(c, 0, st.y)) { st.inkBad = 0; return false; } }   // the page measured again before he is judged on air (from 0.15 s on); not for every gap in his stride: each look stops a slow phone for 35 ms
  const R = CFG.size * (c.sit ? 1.2 : 0.5), h = (c.sit ? SIT_H : CFG.size) + 4;   // seated he scoots further along his ledge before he gives up the seat
  for (let d = 1; d <= R; d++) for (const dx of [-d, d]) { let x = st.x + dx; if (!onFloor(f, x)) continue; const y = footY(f, x); if (!inkOK(c, dx, y)) continue;
    if (d <= 6 && !c.sit && st.mode === 'idle' && !st.goal && dt && (st.inkSteps || 0) < 3 && standInk(f, x)) { if (!(t < (st.inkStepAt || 0))) { st.inkStepAt = t + 1; st.inkSteps = (st.inkSteps || 0) + 1; goTo(f, x, { auto: 1, tol: 1.2 }); } return false; }   // a foot over a gap: he steps onto the ink beside him, he is not slid there
    if (d <= 6 && !c.sit && st.mode === 'idle') { if (dt && !st.goal && (st.inkSteps || 0) >= 3 && !(t < (st.inkStepAt || 0))) { st.inkStepAt = t + 2; const s = [CFG.size * 0.22, -CFG.size * 0.22].map(q => freeSpot(f, st.x + q * (st.dir || 1), 0, CFG.size)).find(v => v != null && Math.abs(v - st.x) > 6); if (s != null) goTo(f, s, { auto: 1, tol: 1.2 }); } return false; }
    if (d <= 6 && c.sit) { st.x = x; st.y = y; return true; }
    if (d <= 6 && st.goal && st.goal.f === f && Math.abs(st.goal.x - st.x) < CFG.size * 0.25) { st.goal = null; st.route = null; st.amt = 0; st.mode = 'idle'; st.idleUntil = t + 0.3 + Math.random() * 0.4; return true; }
    if (d <= 6 && (st.mode === 'prep' || (st.amt > 0.2 && t - st.inkBadT < 0.35))) return false;   // in his stride over a gap between two letters: the next step lands on ink. (He used to be moved back onto ink here, his planted foot moved him out again, and he trod the same spot for minutes: owner 12-24)
   // a shuffle onto the ink right beside him; a walk whose end is over air (an i's dot, a gap) ends here on the ink, it never walks him back out over the air (he trod in place on nothing for seconds)
    if (t - st.inkBadT < 0.15) return false;
    if (c.sit) { st.x += Math.sign(dx) * Math.min(d, 90 * dt); st.y = footY(f, st.x); return false; }   // seated: he scoots along the ledge onto the ink (a bum-shuffle), never pops up off his seat
    if (!pass(x, f.y, h)) continue;
    if (st.inkHop && t - st.inkHop.t < 3 && st.inkHop.n >= 1) { const s = freeSpot(f, st.x, 0, CFG.size * 1.6); if (s != null && Math.abs(s - st.x) > 3 && st.inkHop.n < 6) { x = s; } else if (st.inkHop.n >= 3) break; }   // the first hop did not do it: to a place that holds both his feet; none near: let him fall
    (st.inkLog || (st.inkLog = [])).push({ t: +t.toFixed(2), ev: 'hop', dx, mode: st.mode }); if (st.inkLog.length > 20) st.inkLog.shift();
    st.inkHop = { t, n: st.inkHop && t - st.inkHop.t < 3 ? st.inkHop.n + 1 : 1 };
    const vy = Math.sqrt(2 * G * (Math.max(0, st.y - y) + 14 * K)), T = vy / G + Math.sqrt(2 * Math.max(0, vy * vy / (2 * G) + y - st.y) / G);   // up to the apex, down to the ink's height
    st.mode = 'walk'; st.sitK = 0; st.amt = 0; st.dropF = f; st.air = true; st.hop = true; st.floor = null; st.vy = -vy; st.vx = (x - st.x) / Math.max(0.15, T); if (!st.goal) st.dir = Math.sign(x - st.x) || st.dir; return true; }   // a hop back onto the ink does not turn him from his way
  if (t - st.inkBadT < 0.15) return false;
  if (!c.sit && !(st.inkHop && t - st.inkHop.t < 3 && st.inkHop.n >= 6)) { const s = freeSpot(f, st.x, 0, CFG.size * 1.6); if (s != null && Math.abs(s - st.x) > 3) {   // ink further along his ledge: a longer hop to it, before gravity has him
    const y = footY(f, s), vy = Math.sqrt(2 * G * (Math.max(0, st.y - y) + 26 * K)), T = vy / G + Math.sqrt(2 * Math.max(0, vy * vy / (2 * G) + y - st.y) / G); st.inkHop = { t, n: st.inkHop && t - st.inkHop.t < 3 ? st.inkHop.n + 1 : 1 };
    st.mode = 'walk'; st.amt = 0; st.dropF = f; st.air = true; st.hop = true; st.floor = null; st.vy = -vy; st.vx = (s - st.x) / Math.max(0.15, T); if (!st.goal) st.dir = Math.sign(s - st.x) || st.dir; return true; } }
  (st.inkLog || (st.inkLog = [])).push({ t: +t.toFixed(2), ev: 'fell', x: Math.round(st.x), y: Math.round(st.y), sit: c.sit, mode: st.mode, seat: c.seat && c.seat.map(Math.round) }); if (st.inkLog.length > 20) st.inkLog.shift();
  st.inkFell = { f, x: st.x, t }; st.floor = null; st.air = true; st.hop = false; st.vx = 0; st.vy = 0; st.mode = 'walk'; st.sitK = 0; st.amt = 0; st.route = null; return true;   // nothing to stand on within reach: gravity
}
if (/[?&]debug/.test(location.search)) ENV.__inkContacts = () => { if (!st.bornOnce || st.dead || st.air || st.held || !st.floor || st.mode === 'climb' || (ALT && !host)) return null;   // ink_audit.py: his contacts now (page px) and whether they hold
  if (ALT) { const r = host.getBoundingClientRect(); O.x = -(r.left + host.clientLeft); O.y = -(r.top + host.clientTop); }   // his realm's corner now (off screen, frame() stops updating it)
  const d = [], ok = st.floor.ground ? true : inkOK(contactsNow(), 0, st.y, d), bp = b => { if (!b) return null; const p = pgOf(b.getWorldPosition(_cv)); return { x: pgx(p.x), y: pgy(p.y) }; };
  return { ok, ground: !!st.floor.ground, mode: st.mode, x: pgx(st.x), y: pgy(st.y), d, bones: { hipL: bp(B.thighL), hipR: bp(B.thighR), kneeL: bp(B.shinL), kneeR: bp(B.shinR), footL: bp(FOOT.L), footR: bp(FOOT.R) } }; };   // bones: the drawn joints (page px)
// That line is the highest letter top across his whole width, so over a lower letter or a gap beside a tall one he rests on nothing
// (the owner, 2026-11-16: "invisible edge"). inkUnder: the share of [x + a, x + b] where the ink itself comes up to his line (2 px).
// Seated (he faces a little left: thighs and seat reach from -33 to +9 px of his x at size 150, read off his render) most of that span
// must be ink; standing, each sole needs ink under a good part of it. Where it does not hold he sits or stops somewhere else (inkSpot).
const inkUnder = (f, x, a, b) => { const y = footY(f, x); let n = 0, k = 0; for (let p = x + a * K; p <= x + b * K; p += 2, n++) if (f.runs.some(u => u.x1 <= p && u.x2 >= p && Math.abs(u.top - y) <= 2)) k++; return k / n; };
const lineAt = (x, y) => { let f = null; for (const q of floors) if (q.runs && x >= q.x1 && x <= q.x2 && q.y <= y + 3 && y - q.y < 80 && (!f || q.y > f.y)) f = q; return f; };
const seatInk = (x, y) => { const f = lineAt(x, y); return !f || inkUnder(f, x, -33, 9) >= 0.6; };
const standInk = (f, x) => !f.runs || (inkUnder(f, x, -18, -3) >= 0.4 && inkUnder(f, x, 3, 18) >= 0.4);
const pageFoot = () => st.y - O.y + scrollY, pageX = x => x - O.x + scrollX;
const FOOTR = CFG.size * (ALT ? 0.24 : 0.2), bodyR = () => FOOTR;   // his footprint on the ledge (contact.js): half his drawn width with the pack on, the same across the ledge as along it
const CT = () => (ENV.CONTACT && ENV.CONTACT.free ? ENV.CONTACT : null);
const bodyAt = (x, y = st.y, pad = CFG.size * 0.06) => { const C = CT(); return !!C && !C.free(WHO, pageX(x), y - O.y + scrollY, pad); };   // someone stands there, or is on the way to
// the nearest place on this ledge where both soles have ink, he covers nothing and nobody stands (s: only that side; 0: either)
const freeSpot = (f, x0, s, far) => { for (let d = 0; d <= far; d += 1.5) for (const x of s ? [x0 + s * d] : [x0 + d, x0 - d]) if (onFloor(f, x) && standInk(f, x) && !bodyAt(x) && clear(x, f.y, CFG.size + 4) && x > O.x + HALF_W * 0.7 && x < O.x + innerWidth - HALF_W * 0.7) return x; return null; };
// The way past the others, asked every frame (soul-core/passing/passing.js). Only on his feet on a ledge; sitting, climbing or falling he is just somebody in the others' way.
const PASSER = globalThis.PASSING ? globalThis.PASSING.create({ id: WHO }) : null;
function passing(dt) { const C = CT(), f = st.floor; if (!PASSER || !C) return;
  { const mine = pageX(st.x), y = st.y - O.y + scrollY, by = (st.lane || 0) > -0.2 && !st.held && C.others(WHO).some(b => (b.back || 0) < -0.2 && Math.abs(b.y - y) < CFG.size * 0.5 && Math.abs(b.x - mine) < (b.r + FOOTR) * 1.6); st.airK = Math.max(0, Math.min(1, (st.airK || 0) + (by ? 5 : -4) * dt)); }   // somebody goes by behind him (whatever he does himself): agent-gl.js draws air round him
  const walker = f && !st.held && !st.air && st.z === 0 && (st.mode === 'walk' || st.mode === 'idle' || st.mode === 'crawl');
  if (!walker) { st.pw = null; st.passBus = null; st.lane = globalThis.PASSING.ease(st.lane || 0, 0, st.air ? 0 : dt); return; }
  const L = C.others(WHO).map(b => ({ id: b.id, x: b.x, v: b.vx || 0, l: b.r, r: b.r, lane: b.back || 0, goal: b.mode === 'walk' ? b.to ?? b.x + (b.dir || 1) * 1e3 : null, rest: b.mode !== 'walk' || b.fixed, age: 0, pass: b.pass })), g = st.goal, on = st.mode === 'walk' && g;
  const h = on && g.f !== f ? gapHop(f) : null, over = h && h.f === g.f && Math.abs(h.f.y - f.y) < CFG.size * 0.3 ? pageX(h.x) + st.dir * FOOTR * 1.5 : null;   // he goes on over the gap to the next word: the way round someone at the end of this one ends over there, not before the gap (he stood in front of Zion for ten seconds: 12-24)
  const o = st.pw = PASSER.step({ x: pageX(st.x), v: st.vx, d: on ? st.dir : 0, goal: on && g.f === f ? pageX(g.x) : null, l: FOOTR, r: FOOTR, speed: walkSpeed() * (st.spdK || 1), lane: st.lane || 0, x1: Math.min(pageX(Math.max(f.x1, O.x)), over ?? 1e9), x2: Math.max(pageX(Math.min(f.x2, O.x + innerWidth)), over ?? -1e9), depth: true }, L, performance.now() / 1000); st.pwT = t;
  st.passBus = o.bus; st.lane = globalThis.PASSING.ease(st.lane || 0, o.lane, dt); }
const claim = () => (st._claim = (st._claim ?? Math.random()) + (Math.random() - 0.5) * 0.004) + (st.carrying ? 1 : 0) + (st.ropeHeld ? 2 : 0) + (st.spdK > 1.1 ? 0.4 : 0);   // who goes first: hands full, in a hurry, and a slow drift of his own
const inkSpot = f => { for (let k = 1; k < 300; k++) for (const x of [st.x + k * 2, st.x - k * 2]) if (onFloor(f, x) && standInk(f, x) && !bodyAt(x)) return x; return null; };
// ALT sits with his shins over the edge: never over body text (a heading's own letters and a box's face are fine), never out of his realm's bottom
// On a heading's letters he sits only at the END of the line, turned outward, so his shins hang beside the ink, not over it (sideOf: 1 / -1 the end he
// is on, null on letters but not at an end, 0 not on letters). Anywhere else on the letters he stands.
const sideOf = (x, y) => { const q = textInk.find(q => q.hd && x > q.l && x < q.r && y >= q.t - 3 && y <= q.b); return !q ? 0 : Math.abs(x - (q.r - HALF_W)) <= 6 ? 1 : Math.abs(x - (q.l + HALF_W)) <= 6 ? -1 : null; };
const legRoom = (x, y) => { const s = sideOf(x, y); if (s === null || (ROOF && y + CFG.size * 0.3 > docH())) return false; const lx = s ? x + s * (HALF_W + CFG.size * 0.14) : x, hw = s ? 8 : HALF_W * 0.8;
  return !textInk.some(q => (s || !q.hd) && q.r > lx - hw && q.l < lx + hw && q.b > y + 3 && q.t < y + CFG.size * 0.3); };
const onInk = (x, y) => { const f = lineAt(x, y); return !!f && inkUnder(f, x, -33, 9) >= 0.6; };   // strict: past the end of a line of letters is empty space, not a seat (seatInk passes it)
const sitRoom = (x, y) => clear(x, y, SIT_H + 4) && (ALT ? legRoom(x, y) : seatInk(x, y));
// Hugo and the seated cast (owner 12-19: he dropped onto their heads): their bodies as drawn (contact.js capsules widened to the seated
// legs over the letters' face, and the seated stills while they show), page px. His rope line and his landing keep his whole width
// and height clear of every one of them; Ricky and Zion are never under his feet or in his way down.
const castBoxes = () => { const out = []; if (ALT) return out; const C = window.CONTACT;
  for (const id of ['ricky', 'zion']) { const b = C && C.get(id); if (b && !b.held) { const hw = Math.max(b.r, (b.headH || 0) * 0.45); out.push({ l: b.x - hw, r: b.x + hw, t: b.y - Math.max(b.headH || 0, 2 * b.r), b: b.y + 2 }); } }
  for (const im of document.querySelectorAll('.castph:not(.out):not([data-id=hugo])')) { const r = im.getBoundingClientRect(); if (r.width) out.push({ l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY }); }
  return out; };
const seatHolds = (f, x, d = sitDir()) => { const T = tplOf(d); return !T || f.fr || inkOK({ sit: true, seat: [x + T.a, x + T.b], knees: T.knees.map(k => x + k) }, 0, footY(f, x)); };   // the seat test inkGuard applies every frame, asked before he chooses to sit there
const castClear = (x, y0, y1, pad = 10) => { const bx = castBoxes(); if (!bx.length) return true; const l = pgx(x - HALF_W) - pad, r = pgx(x + HALF_W) + pad, t0 = pgy(y0), t1 = pgy(y1);
  return bx.every(q => r < q.l || l > q.r || t1 < q.t || t0 > q.b); };
// ALT: a heading or a small label over a ledge (the title over the phone's top, the kicker over the title) is no wall to WALK past: pass()
// lets him through, clear() still decides where he may stop, sit, land for good or be born, and an idle there walks on (stepBody).
let PASS = false;
const pass = (x, y, h, z, bar) => { if (!ALT) { DUCKS = true; try { return clear(x, y, h, z, bar); } finally { DUCKS = false; } } PASS = true; try { return clear(x, y, h, z, bar); } finally { PASS = false; } };
const idleSpot = f => { for (let k = 1; k < 200; k++) for (const x of [st.x + k * 6, st.x - k * 6]) if (onFloor(f, x) && clear(x, f.y, CFG.size + 4)) return x; return null; };
// Room under the nav is measured from where his feet are, on the letter under him: from the line of the tallest letter he was 3 px short at 1320 px and crawled the whole name on all
// fours (12-24). A small shortage on his way is a head ducked (st.duck); only what is really too low is crawled.
const DUCK = CFG.size * 0.16; let DUCKS = false;
const footAt = (x, y) => { for (const f of floors) if (f.runs && Math.abs(f.y - y) < 0.5 && x > f.x1 - HALF_W && x < f.x2 + HALF_W) return footY(f, x); return y; }, barShort = (x, y) => (barInk ? barInk.b - (footAt(x, y) - CFG.size) : 0);
const clear = (x, y, h, z = st.z, bar = true) => !(ROOF && y - h < -2 - (PASS ? DUCK : 0)) && !ink.some(q => q.bar && !ALT && h >= CFG.size ? bar && q.r > x - HALF_W && q.l < x + HALF_W && barShort(x, y) > (DUCKS ? DUCK : 2) : !(PASS && q.soft) && (z === 0 || q.bar) && (bar || !q.bar) && q.r > x - HALF_W && q.l < x + HALF_W && q.b > y - h && (q.runs ? runTop(q.runs, x) ?? q.b : q.t) < y - 2);
// Where he has been: coarse cells with the last time he was there. New places are more interesting than ones he just
// left, so he spreads out instead of wearing a groove into one corner.
const seenAt = new Map(), avoid = new Map();
const cell = (x, y) => `${Math.round(x / 140)}:${Math.round(y / 90)}`;
const novelty = (x, y) => { const l = seenAt.get(cell(x, y)); return l === undefined ? 1 : 1 - Math.exp(-(t - l) / 75); };
function pickFloor(furniture, z = st.z) {   // furniture: anywhere he can stand on purpose (box tops and big headings), never the page bottom; z: the lane it must be clear in
  const top = O.y + 40, bot = O.y + innerHeight - 40, c = [];
  for (const f of floors) {
    if (f.y < top || f.y > bot || f.x2 - f.x1 < 120 || (furniture && f.ground)) continue;
    // sample a few x along the rule; keep the floors that have standing room
    const xs = []; for (let i = 0; i < 9; i++) { const x = f.x1 + HALF_W + 8 + (f.x2 - f.x1 - 2 * HALF_W - 16) * i / 8; if (clear(x, f.y, CFG.size + 4, z)) xs.push(x); }
    if (xs.length) c.push({ f, xs });
  }
  if (!c.length) return null;
  // weighted by novelty: somewhere he has not been for a while is far more likely than where he just was
  const opts = [];
  for (const k of c) { if ((avoid.get(k.f) || 0) > t) continue; for (const x of k.xs) opts.push({ f: k.f, x, w: (0.05 + novelty(x, k.f.y) ** 2 + (Math.abs(x - st.x) + Math.abs(k.f.y - st.y)) / 900) * (Math.sign(x - st.x) === st.dir ? 1.6 : 1) * (k.f.y < st.y - UP ? 0.25 : k.f.y < st.y - 8 ? 1.7 : 1) }); }
  if (!opts.length) return null;
  let r = Math.random() * opts.reduce((a, o) => a + o.w, 0);
  for (const o of opts) if ((r -= o.w) <= 0) return o;
  return opts[opts.length - 1];
}

// Somewhere to stand on purpose: a support with room on the content (lane 0, his home). The back lane is never a place to stand:
// only a transit behind a card (a route's depth link, a wall of words) or a short peek, each with its exit planned.
const pickPlace = () => pickFloor(true, 0);
// ---------- the agent ----------
// He is his own being: he walks the floors, steps off ledges and falls to the next floor, turns at text, sits when boxed in.
// He never teleports and never follows the visitor. Off screen he keeps living; we just do not draw him.
const G = 1400;   // px/s2, page gravity
const st = { z: 0, zs: 0, w: 0.5, lanes: [0], par: 0, hopY: 0, floor: null, x: 0, y: 0, vx: 0, vy: 0, air: false, dir: 1, mode: 'walk', ph: 0, amt: 0, swing: 0, swingV: 0, idleUntil: 0, land: 0,
  ax: 0, held: false, hover: false, px: 0, py: 0, tilt: 0, spdK: 1, crouch: 0, headH: CFG.size, look: 0, gestName: null, vxw: 0, hand: null, hitsSeen: 0, relOrder: null };
// Limbs as damped pendulums: each has an angle and angular velocity and is driven by the body's acceleration.
const limbs = { thighL: [0, 0], thighR: [0, 0], shinL: [0, 0], shinR: [0, 0], armL: [0, 0], armR: [0, 0], foreL: [0, 0], foreR: [0, 0] };
let lastVx = 0, lastVy = 0;
function swingLimbs(dt, ax, ay, k) {   // ax, ay: body acceleration (px/s²); k: how much the limbs feel it
  for (const [name, L] of Object.entries(limbs)) {
    const hang = /thigh|shin/.test(name) ? 0 : 0.15;            // arms hang a little forward, legs straight down
    const drive = (-ax * 0.0009 + (name.endsWith('R') ? 1 : -1) * ay * 0.0002) * k;
    const acc = (hang + drive - L[0]) * 60 - L[1] * 7;           // spring 60, damping 7
    L[1] += acc * dt; L[0] += L[1] * dt; L[0] = Math.max(-1.6, Math.min(1.6, L[0]));
  }
}
function poseRag() {
  rot(B.thighL, limbs.thighL[0], 0, 0.06); rot(B.thighR, limbs.thighR[0], 0, -0.06);
  rot(B.shinL, Math.max(0, limbs.shinL[0]) + 0.1); rot(B.shinR, Math.max(0, limbs.shinR[0]) + 0.1);
  arm('L', [0.45, -0.85 + limbs.armL[0] * 0.5, limbs.armL[0]], [0.3, -0.8 + limbs.foreL[0] * 0.4, limbs.foreL[0] + 0.2]);
  arm('R', [0.45, -0.85 + limbs.armR[0] * 0.5, limbs.armR[0]], [0.3, -0.8 + limbs.foreR[0] * 0.4, limbs.foreR[0] + 0.2]);
}
let t = 0, last = performance.now(), look = 0, lookGoal = 0;
const FACE = ALT ? 1.3 : 0.98;   // rad off the viewer at which his face still shows (Hugo's two beads sit close together, so sooner than the others' eyes)
const _hv = new THREE.Vector3();

// ---------- body language ----------
// When he is not walking he does something: each gesture has its own timing, side and size, drawn fresh every time.
// ?pose=name forces one (for checking the poses).
const STAND = ['look', 'hips', 'scratch', 'cross', 'weight', 'tap', 'look', 'weight', 'curious', 'curious'];   // small texture only: the bigger acts are the kernel's repertoire (autonomy)
const SIT = ['lean', 'chin', 'kick', 'look', 'kick', 'hands', 'curious'];
const forced = new URLSearchParams(location.search).get('pose');
const pickOf = a => a[(Math.random() * a.length) | 0];
const dancer = createDancer(); attachPage(window); ENV.__dance = dancer;   // ENV.__dance: the probe reads his move log
let gest = null, gestAt = 0, lastGest = null;
// ---------- one attention: sitting, standing or walking (owner 12-24) ----------
// Everything around him that could be looked at pulls at him with a strength that comes from the thing itself (how it moves, how near, whether it is about him) and from his own
// brain (whom he is busy with, the place he is thinking of, how much he misses company). What he looks at wears off while he looks and comes back while he does not; when it starts to
// move, or a finger comes down, it is new again. The strongest wins, after a human beat. There is no dice and no list of looks in it: where nothing happens his eyes go from one to the
// other by themselves, and where something happens they are there.
const ATT = { h: new Map(), v: new Map(), L: [], el: 0, on: null, cand: null, wait: 0, dir: 0, pitch: 0, haste: 0, far: 0, n: null, log: [] };
const OWN_GAZE = new Set(['dead', 'nap', 'dance', 'feed', 'greet', 'pat', 'swat', 'scoop', 'throw', 'lift', 'shoo', 'turnaway', 'stare', 'forage', 'fist', 'mad', 'stomp']);
let twist = 0;   // his shoulders' share of the turn of his head
function attend(dt) { ATT.el += dt; if (ATT.el >= 0.1) { const e = Math.min(0.3, ATT.el); ATT.el = 0; weigh(e); }
  if (!st.own) { ATT.dir = ((st.yaw || 0) - 0.2 * (st.dir || 1)) / FACE; ATT.pitch = 0; return; }
  const q = ATT.on && ATT.L.find(a => a.id === ATT.on), sz = CFG.size; ATT.haste = Math.max(0, ATT.haste - dt * 0.8);
  if (!q || q.rest) { ATT.dir = (st.dir || 1) * 0.6; ATT.pitch = q ? 0.1 : 0; } else if (q.you) { ATT.dir = 0; ATT.pitch = 0; }
  else { const dx = q.x - st.x, dy = q.y - (st.y - (st.headH || sz) * 0.85), g = sz * 1.1; ATT.dir = Math.max(-1, Math.min(1, Math.atan2(dx, g) / FACE)); ATT.pitch = Math.max(-0.45, Math.min(0.4, 0.75 * Math.atan2(dy, Math.hypot(dx, g)))); }
  // what he looks at lies behind him: he turns to it, once it has held him for a moment
  const back = q && !q.rest && !q.you && st.mode === 'idle' && !st.goal && !st.turn && t - (st.turnT ?? -9) > 2 && st.floor && !st.air && !(gest && (OWN_GAZE.has(gest.name) || gest.rel)) && (q.x - st.x) * st.dir < -sz * 0.3; ATT.far = back ? ATT.far + dt * (0.6 + q.e) : 0; if (ATT.far > 0.8) { ATT.far = 0; st.dir = -st.dir; } }
function weigh(e) {
  const sz = CFG.size, hx = st.x, hy = st.y - (st.headH || sz) * 0.8, V = window.__visitor, T = performance.now() / 1000, M = window.__castMinds?.[WHO], who = M && M.act && M.act.peer, need = M ? M.b.A.press[2] : 0.3, na = M ? M.b.s.na : 0.5, L = ATT.L = [];
  const add = (id, x, y, w, v = 0, k = 6, o) => { w /= 1 + Math.hypot(x - hx, y - hy) / (k * sz); if (v > 25 && (ATT.v.get(id) || 0) < 10) ATT.h.set(id, (ATT.h.get(id) || 0) * 0.3); ATT.v.set(id, v); L.push({ id, x, y, w, v, ...o }); };
  for (const id of ['hugo', 'ricky', 'zion', 'void']) { if (id === WHO) continue; const b = otherPt(id); if (!b) continue; const v = Math.hypot(b.vx || 0, b.vy || 0), a = window.__castMinds?.[id]?.act;
    add(id, b.x, b.y - (b.headH || sz) * 0.75, 0.45 + Math.min(1.5, v / 55) + (b.mode === 'climb' ? 1 : 0) + (b.air ? 0.6 : 0) + (who === id ? 1 : 0) + (a && a.peer === WHO ? 0.7 : 0) + 0.3 * need, v); }
  const d = ENV.__scion; if (d && !d.dead) { const v = Math.hypot(d.vx || 0, d.vy || 0); add('dove', d.x, d.y - 10, 0.5 + Math.min(1.9, v / 70), v); }
  if (pointer.in && !phone()) add('cursor', pointer.cx + O.x, pointer.cy + O.y, 0.3 + Math.min(2.2, (pointer.sp || 0) / 300), pointer.sp || 0);
  if (V) { const m = mine(V), age = T - V.at; if (ATT.n === null) ATT.n = V.n; if (V.n !== ATT.n) { ATT.n = V.n; ATT.h.set('touch', (ATT.h.get('touch') || 0) * 0.5); ATT.fresh = 1; }
    if (age < 7) add('touch', m.x, m.y, 3.4 * Math.exp(-age / 2) + (V.down ? Math.min(1.5, V.v / 400) : 0), 0, 8);
    if (T - V.sAt < 0.2 && Math.abs(V.sv) > 100) add('page', st.x + st.dir * sz * 0.8, hy + Math.sign(V.sv) * sz * 2.5, 0.9 + Math.min(1.6, Math.abs(V.sv) / 900), 0);
    L.push({ id: 'you', x: hx, y: hy, w: 0.3 + 0.5 * need + (T - V.stop < 8 ? 1.1 * Math.exp(-(T - V.stop) / 2.5) : 0), v: 0, you: 1 }); }
  const P = M && M.thinks && M.thinks(); if (P && P.a > 0.2) { const m = mine(P); add('place', m.x, m.y - 4, 1.1 * P.a, 0, 9); }   // the place his brain is weighing: he looks at it before he goes
  if (st.goal && st.mode === 'walk') add('way', st.goal.x, st.goal.f.y - sz * 0.4, 0.95, 0, 12);
  if (st.glance && t < st.glance.until) { const g = st.glance, c = g.you ? L.find(a => a.you) : L.find(a => a.id === g.what); const w = st.ropeHeld ? 4 : 0; if (c) c.w += 1.2 + w; else add('act', g.x, g.y, 1.7 + w, 0, 12); }   // (with the rope in his hands rope.js says where his eyes go)
    // what his act is about
  L.push({ id: 'ahead', x: hx, y: hy, w: 0.34, v: 0, rest: 1 });   // nothing in particular
  const hold = 1.15 + 0.95 * Math.exp(-(ATT.for = (ATT.for || 0) + e) / 2.2);   // he has only just turned to it: he takes it in before he lets it go. (Without this the two others, both on the move, took his eyes from each other every 0.9 s, and nobody could tell what held him)
  let best = null; for (const a of L) { const h = ATT.h.get(a.id) || 0; a.e = a.w * (1 - h) * (a.id === ATT.on ? hold : 1); if (!best || a.e > best.e) best = a; }
  for (const [id, h] of ATT.h) if (id !== ATT.on) ATT.h.set(id, h * Math.exp(-e / 9));
  const c = ATT.on && L.find(a => a.id === ATT.on); if (c) { const h = ATT.h.get(c.id) || 0; ATT.h.set(c.id, h + (1 - h) * e / ((c.rest ? 1.6 : ATT.scan ? 0.8 : 4) * (1 + Math.min(1.5, c.v / 50)))); }
  ATT.scan = 0; st.arousal = (st.arousal || 0) + (Math.min(1, L.reduce((a, q) => a + Math.max(0, q.w - 0.6), 0) / 3) - (st.arousal || 0)) * Math.min(1, e * 1.5);
  if (!best || best.id === ATT.on) { ATT.cand = null; return; }
  const hot = best.id === 'touch' && ATT.fresh; if (ATT.cand !== best.id) { ATT.cand = best.id; ATT.wait = hot ? 0.1 : 0.32 - 0.2 * na; } ATT.wait -= e; if (ATT.wait > 0) return;   // a human beat before the eyes go
  ATT.on = best.id; ATT.for = 0; ATT.cand = null; ATT.haste = Math.min(1, best.e / 2); if (M) M.gaze = best.id; ATT.log.push([+t.toFixed(1), best.id]); if (ATT.log.length > 200) ATT.log.shift();
  if (hot) { ATT.fresh = 0; const k = 1 / (1 + Math.hypot(best.x - hx, best.y - hy) / (4 * sz)) * (1 - (ATT.h.get('touch') || 0)); if (k > 0.5 && st.floor && !st.air && st.mode !== 'climb') { st.squash = 0.3 * k; st.sqAt = t; } }   // right beside him, and he did not expect it: he starts
}
ENV.__att = ATT;
// ---------- how he carries himself (owner 12-24: at 50 px a pose reads by the hips and shoulders, not the fingers) ----------
// The leg (or the side of his seat) his weight is on gets tired, the stiffer and the more tired he is the sooner, and he goes over to the other. The same with what his hands and back
// do: each way of sitting or standing suits a state (leaning on his knees the tired, back on his hands the rested, a hand on his hip the bored, turned and propped on one side who
// talks to somebody), wears off while he keeps it, and gives way to the next that suits him better. Nothing is drawn by lot, nothing runs by the clock.
const POST = { h: { knees: 0.45 }, W: { knees: 1 }, on: 'knees', el: 0, load: 0.7, side: 1, ache: 0.5, log: [] }, need = n => { const M = window.__castMinds?.[WHO]; return M ? M.b.A.press[n] : [0.3, 0.2, 0.3, 0.4, 0.3, 0.3, 0.05, 0.2][n]; }, tiredK = () => Math.min(1, need(0) * 1.2);
const WAYS = {   // comfort (his state now), back [bend, turn, roll with the weight], what each hand is on
  sit: { knees: { c: () => 0.5, b: [0.1, 0, 0], L: 'knee', R: 'knee' },
    prop: { c: q => 0.36 + 0.34 * (1 - q.tired) + 0.9 * Math.max(0, -ATT.pitch), b: [-0.32, 0, 0.05], L: 'back', R: 'back' },
    elbows: { c: q => 0.2 + 0.7 * q.tired + 0.9 * Math.max(0, ATT.pitch) + 0.2 * q.aro, b: [0.56, 0, 0], L: 'shin', R: 'shin' },
    side: { c: q => 0.36 + 0.4 * Math.abs(q.turn) + 0.25 * q.comp, b: [0.06, 0, 0.16], load: 'side', other: 'knee' },
    chin: { c: q => 0.1 + 0.6 * q.tired + 0.4 * q.play - 0.5 * q.aro, b: [0.5, 0, 0], load: 'chin', other: 'knee' } },
  stand: { loose: { c: () => 0.5, b: [0, 0, 0] },
    hip: { c: q => 0.3 + 0.4 * q.play + 0.2 * q.stiff, b: [-0.04, 0, 0.05], load: 'hip' },
    hips: { c: q => 0.22 + 0.35 * q.play + 0.25 * q.aro, b: [-0.08, 0, 0], L: 'hip', R: 'hip' },
    straps: { c: q => 0.36 + 0.25 * (1 - q.aro) + 0.2 * q.tired, b: [0.05, 0, 0], L: 'strap', R: 'strap' },
    strap: { c: q => 0.38 + 0.2 * need(3), b: [0, 0, 0.03], other: 'strap' } } };
function carry(dt) { POST.el += dt; const stiff = need(7), tired = tiredK(), still = !(st.amt > 0.05) && !st.air && !st.held;
  if (still) POST.ache += dt * (0.09 + 0.3 * stiff + 0.14 * tired) * Math.abs(POST.load);
  const g = ATT.on; if (g !== POST.g) { POST.g = g; if (st.mode === 'sit' && !st.dead) st.swingV += (0.8 + 1.8 * need(4) + 1.2 * ATT.haste) * (st.swing > 0 ? -1 : 1); /* something else has caught his eye: it goes through his legs too */ const q = ATT.L.find(a => a.id === g); if (q && !q.rest && !q.you && Math.sign(q.x - st.x) !== Math.sign(POST.load * (st.dir || 1))) POST.ache += 0.3; }   // he leans toward what caught his eye
  if (POST.ache > 1) { POST.ache = 0; POST.side = -POST.side; } POST.load += (POST.side * (0.75 + 0.25 * tired) - POST.load) * Math.min(1, dt * 2.4);
  if (POST.el < 0.1) return; const e = Math.min(0.3, POST.el); POST.el = 0; const q = { tired, stiff, play: need(4), comp: need(2), aro: st.arousal || 0, turn: ATT.dir - Math.sin(st.yaw || 0) }, set = st.mode === 'sit' ? WAYS.sit : WAYS.stand;
  if (!still && st.mode !== 'sit') { POST.on = 'loose'; } else { let best = null, bs = -1; for (const k in set) { const s = set[k].c(q) * (1 - (POST.h[k] || 0)) * (k === POST.on ? 1.35 : 1); if (s > bs) { bs = s; best = k; } } if (best !== POST.on) { POST.on = best; POST.log.push([+t.toFixed(1), best]); if (POST.log.length > 100) POST.log.shift(); } }
  for (const m of [WAYS.sit, WAYS.stand]) for (const k in m) { const on = k === POST.on, h = POST.h[k] || 0; POST.h[k] = on ? h + (1 - h) * e * (1 + stiff + 0.6 * (st.arousal || 0)) / (m === WAYS.sit ? 5 : 9) : h * Math.exp(-e / 22); POST.W[k] = (POST.W[k] || 0) + ((on ? 1 : 0) - (POST.W[k] || 0)) * Math.min(1, e * 4); } }
const addr = (b, x, y, z) => { const T = b && tgt.get(b); if (T) { T[0] += x; T[1] += y; T[2] += z; } };
function posture(sitE, dt) { const sit = sitE > 0.97, stand = sitE < 0.02, A = st.ropeHeld || (!ALT && ENV.__pack && ENV.__pack.busy) ? 0 : sit ? st.own : stand ? 1 - Math.min(1, (st.amt || 0) * 3) : 0, set = sit ? WAYS.sit : WAYS.stand, ld = POST.load; HOLD.L.W = HOLD.R.W = 0; HOLD.L.P = HOLD.R.P = null;
  if (!sit && !stand) { const R = RISE, h = R.side, o = h === 'L' ? 'R' : 'L', u = 1 - (st.sitK || 0), low = R.act === 'down' ? u < 0.74 : true, up = 1 - sm(0.8, 0.96, u);   // on his way up or down: what carries him has his hands
    if (R.nofl) for (const q of ['L', 'R']) { HOLD[q].W = low ? up : 0; HOLD[q].P = [['over', 1]]; }
    else { HOLD[h].W = low ? up : 0; HOLD[h].P = [[R.over && R.act === 'up' ? 'knee' : 'side', 1]]; HOLD[o].W = 0.8 * up * (low ? 1 : 0); HOLD[o].P = [['knee', 1]]; }
    return; }
  let bx = 0, bz = 0; for (const k in set) { const w = (POST.W[k] || 0) * A; if (w < 0.02) continue; const m = set[k]; bx += m.b[0] * w; bz += m.b[2] * w * ld;
    for (const q of ['L', 'R']) { const on = (ld > 0) === (q === 'L'), p = m[q] || (on ? m.load : m.other); if (!p) continue; HOLD[q].W = Math.min(1, HOLD[q].W + w); (HOLD[q].P ||= []).push([p, w]); } }
  if (sit) { bx += 0.05 * Math.sin(t * (1.5 + 0.5 * tiredK())); }   // breath: his whole back, not the chest alone
  // What holds him shows in his back, not only in his eyes (at 50 px the eyes are a pixel): he leans toward it, forward or to its side, the more it holds him; and he sits or stands up straight for
  // a moment when something new has caught him
  { const g = ATT.on && ATT.L.find(a => a.id === ATT.on), k = g && !g.rest ? Math.min(1, (g.e || 0) / 1.2) : 0, ps = ATT.dir * FACE - (st.yaw || 0), K0 = A; POST.lx = (POST.lx || 0) + ((g && g.you ? 0.1 : 0.24 * Math.cos(ps)) * k - (POST.lx || 0)) * (1 - Math.exp(-dt * 5)); POST.lz = (POST.lz || 0) + (0.26 * Math.sin(ps) * k - (POST.lz || 0)) * (1 - Math.exp(-dt * 5));
    bx += K0 * (POST.lx - 0.22 * Math.max(0, ATT.haste - 0.2)); bz += K0 * POST.lz; }
  if (A > 0) { addr(B.chest, bx, 0, bz); addr(B.head, -bx * 0.75, 0, -bz * 0.6); } }
const PINS = {}, _bv = new THREE.Vector3(), _pw = new THREE.Vector3(), _pt = new THREE.Vector3(), _bl = new THREE.Vector3(), _bu = new THREE.Vector3(), _bf = new THREE.Vector3(), _bq = new THREE.Quaternion();
const ELBOW = { knee: [0.7, -0.5, -0.3], over: [1, -0.2, -0.2], shin: [0.8, -0.6, 0.1], back: [0.35, 0, -1], side: [0.6, 0, -0.9], chin: [0.4, -1, 0], hip: [1, 0.1, -0.5], strap: [0.75, -0.9, -0.1] };
function holdPoints() { if (!BODY || (!HOLD.L.W && !HOLD.R.W && HOLD.L.w < 0.02 && HOLD.R.w < 0.02)) return; const z = CFG.size; model.updateWorldMatrix(true, false); model.getWorldQuaternion(_bq); _bl.copy(BODY.left).applyQuaternion(_bq); _bu.copy(BODY.up).applyQuaternion(_bq); _bf.copy(BODY.fwd).applyQuaternion(_bq);
  const at = (b, l, u, f) => { b.updateWorldMatrix(true, false); return _pt.setFromMatrixPosition(b.matrixWorld).addScaledVector(_bl, l * z).addScaledVector(_bu, u * z).addScaledVector(_bf, f * z); };
  for (const q of ['L', 'R']) { const H = HOLD[q], P = H.P, s = q === 'L' ? 1 : -1; if (!P || !P.length) continue; let W = 0, top = null; _pw.set(0, 0, 0); H.q = [0, 0, 0];
    for (const [k, w] of P) { const p = k === 'knee' ? at(B['shin' + q], 0, 0.085, -0.03) : k === 'over' ? at(B['shin' + RISE.lead], 0.03 * s, q === RISE.lead ? 0.07 : 0.1, -0.02) : k === 'shin' ? at(B['shin' + q], -0.05 * s, 0.05, 0.07) : k === 'chin' ? at(B.head, 0, 0.0, 0.17) : k === 'hip' ? at(B['thigh' + q], 0.1 * s, 0.13, 0.02) : k === 'strap' ? at(B['arm' + q], -0.07 * s, -0.09, 0.14)
        : (() => { const v = view.position, id = q + k; if (!PINS[id] || H.w < 0.5 || (RISE.act && !RISE.set)) { const b = B['arm' + q]; b.updateWorldMatrix(true, false); _bv.setFromMatrixPosition(b.matrixWorld).sub(v); PINS[id] = [_bv.dot(_bl) + 0.04 * s * z, k === 'side' ? Math.max(-0.08 * z, Math.min(0.06 * z, _bv.dot(_bf) * 0.5)) : _bv.dot(_bf) - 0.07 * z]; }
          const on = _pt.set(0, 0, 0).addScaledVector(_bl, PINS[id][0]).addScaledVector(_bf, PINS[id][1]); on.y = (0.05 - (st.lift || 0)) * z; return on.add(v); })();   // on the ledge itself, under the shoulder it carries (his arms are short), beside him or behind him; once it bears him it stays where it was set
      _pw.addScaledVector(p, w); W += w; for (let i = 0; i < 3; i++) H.q[i] += ELBOW[k][i] * w; if (!top || w > top) top = w; }
    H.p.copy(_pw.divideScalar(W)); if (P.length > 1) H.p.addScaledVector(_bu, z * 0.16 * (1 - top / W)); } }   // from one place to the next the hand comes off it, it does not slide across
ENV.__post = POST; ENV.__rise = RISE; RISE.m = [CFG.size, ARMLEN, SPINE, (hipY - seat.y) * S, SHOULDER_H, (hipY - feet.y) * S, THIGH, SHINLEN].map(v => +v.toFixed(1));
// Things worth a look: the dove, pictures, buttons and links within reach of his eyes.
function interestNear() {
  const d = ENV.__scion, R = CFG.size * 3, here = { x: st.x, y: st.y - CFG.size * 0.6 };
  if (d && Math.hypot(d.x - here.x, d.y - here.y) < R * 1.5 && Math.random() < 0.7) return { x: d.x, y: d.y - 10, what: 'dove' };
  const c = [];
  for (const el of document.querySelectorAll('img, a.ibtn, button, .phone, .monitor, .mrow .th')) {
    const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
    const x = r.left + r.width / 2 + O.x, y = r.top + r.height / 2 + O.y;
    if (Math.hypot(x - here.x, y - here.y) < R) c.push({ x, y, what: el.tagName.toLowerCase() });
  }
  return c.length ? pickOf(c) : null;
}
function gesture(dt, sitting, still) {
  if (!still) { gest = null; return; }
  if (forced && (!gest || t - gest.t0 > gest.dur)) gest = { name: forced, t0: t, dur: 6, side: 1, amp: 1 };
  const dv = ENV.__scion;
  // Knocked dizzy: hands on his knees until his head clears.
  if (st.dead) gest = { name: 'dead', t0: Math.max(st.deadAt, t - 2), dur: 4, side: 1, amp: 1, f: 1 };   // held at the middle of the pose: slumped until the next BIRTH
  else if (st.dazed) { if (!gest || gest.name !== 'breathe') gest = { name: 'breathe', t0: t, dur: 2, side: 1, amp: 1, f: 1 }; }
  else {   // what passes between him and the dove is REL's call: its order's gesture replaces whatever he was doing
    const o = st.relOrder;
    if (o && o.gesture && !o.gDone && (!gest || gest.rel !== o.id) && !(gest && (gest.name === 'throw' || gest.name === 'lift' || gest.name === 'mad'))) {   // a tantrum plays out first
      const g = o.gesture, live = Math.sign((dv ? dv.x : st.x + st.dir) - st.x) || 1;
      gest = { ...g, t0: t, f: 1, amp: g.amp || 1, rel: o.id, side: o.ex === 'protect' || o.ex === 'keepaway' ? g.side || live : live };
      if (g.name === 'curious' && dv) st.interest = { x: dv.x, y: dv.y - 10, what: 'dove' };
    }
  }
  if (!gest && st.pendGest && (sitting || st.pendGest.any)) { gest = { side: 1, amp: 1, f: 1, ...st.pendGest, t0: t }; st.pendGest = null; }   // the nap his mind wanted, once he is down
  if (!gest && t > gestAt && !window.__castMinds?.[WHO] && !(st.goal && st.goal.rel) && !st.crouch && !(ALT && !sitting && st.floor && !clear(st.x, st.floor.y, CFG.size + 4))) {   // ALT: no fidget in front of a label (the idle rule walks him on)
    // small texture, but from his needs, not a dice table (owner 2026-12-10): the bored fidget more and impatiently, the tired shift
    // their weight and prop their chin, and a curious look needs something there to be curious about
    const Rn = ENV.REL, Sx = Rn && Rn._state && Rn._state(), bored = Sx && Sx.drv ? Sx.drv.hugo.boredom : 0.3, tired = 1 - (Rn && Rn.needs ? Rn.needs(WHO).energy : 1);
    if (!inView() || Math.random() > 0.2 + 0.35 * bored) { gestAt = t + 0.8; return; }   // off camera nobody sees it (and nothing stale plays on re-entry); on camera the roll rises with boredom
    st.interest = interestNear();
    const GW = { look: 0.5, curious: st.interest ? 1.2 : 0, hips: 0.2 + bored, cross: 0.15 + 0.8 * bored, tap: 0.1 + 1.2 * bored, weight: 0.2 + tired, scratch: 0.35, lean: 0.2 + tired, chin: 0.2 + tired, kick: 0.2 + bored, hands: 0.25 + 0.5 * tired };
    const list = [...new Set(sitting ? SIT : STAND)].filter(n => n !== lastGest && (GW[n] ?? 0.3) > 0);   // never the same act twice running
    let gr = Math.random() * list.reduce((a, n) => a + (GW[n] ?? 0.3), 0), gn = list[list.length - 1]; for (const n of list) { gr -= GW[n] ?? 0.3; if (gr <= 0) { gn = n; break; } }
    gest = { name: gn, t0: t, dur: 2.5 + Math.random() * 4.5, side: Math.random() < 0.5 ? -1 : 1, amp: 0.7 + Math.random() * 0.5, f: 0.8 + Math.random() * 0.6 }; lastGest = gest.name;
    ENV.REL?.ev(WHO, 'gesture', null, 0, { name: gest.name });   // the dove may copy what he just did
    logAct('idle', gest.name, `fidget (bored ${bored.toFixed(2)}, tired ${tired.toFixed(2)})${gest.name === 'curious' && st.interest ? ': ' + st.interest.what : ''}`);
  }
  if (!gest) return;
  const u = (t - gest.t0) / gest.dur;
  if (u >= 1) {
    if (gest.rel && st.relOrder && st.relOrder.id === gest.rel) { st.relOrder.gDone = true; relEnd('ok', { stayed: !!dv && Math.hypot(dv.x - st.x, dv.y - st.y) < CFG.size * 2 }); }
    gest = null; gestAt = t + 1; return;   // a second of plain standing (breathing, weight shifting) before the next variant may roll
  }
  const w = Math.min(1, u * 4, (1 - u) * 4), A = gest.amp, sd = gest.side, ph = (t - gest.t0) * (gest.f || 1);
  const S1 = sd > 0 ? 'R' : 'L';   // the arm on the gesture's side
  const T1 = (sd > 0) === (st.dir > 0) ? 'R' : 'L';   // the arm toward that side, whichever way he faces
  if (gest.food && !gest.bit && u > (gest.name === 'eat' ? 0.4 : 0.6)) { gest.bit = 1; foodBite(gest.food); }   // the bite lands on the apex of the move
  // Feeding is one causal chain (owner 2026-11-15): the seed bag out of the backpack, face the bird, shake it (backpack.js drops the real
  // food into REL from the bag's mouth), watch, the bag back in. The chain sets the pace, not a timer. No bag, no feeding: never an empty hand.
  if (gest.name === 'feed') { const P = ENV.__pack, g = gest; if (dv && !st.goal) st.dir = Math.sign(dv.x - st.x) || st.dir;
    if (!g.ph || g.ph === 'take' || g.ph === 'shake') { const no = feedWhy(!!g.ph); if (no) { logAct('body', 'feed', 'stopped: ' + no); if (P && P.holding === 'food') P.stow(); g.ph = 'fail'; } }   // no bird in reach (or not hungry before the bag is out): no feeding
    if (!g.ph && !(P && P.busy) && !st.air && !st.held && st.mode !== 'climb' && st.mode !== 'lane' && (st.amt || 0) < 0.05) {   // a full stop on the ground first (the pack refuses a take while he walks or is in the air)
      g.ph = 'take'; g.start ??= t; if (!P) g.ph = 'fail'; else P.take('food').then(r => { if (g.ph !== 'take') return; if ((r === true || (r && r.ok)) && P.holding === 'food') g.ph = 'shake'; else if (!g.retried) { g.retried = true; g.why = r && r.why; g.ph = ''; } else g.ph = 'fail'; }, () => { g.ph = 'fail'; }); }   // refused (true without the bag, or {ok:false, why}): one retry once the pack is free again, then the feeding is off
    if (g.ph === 'shake' && !P.busy && P.shake()) { g.ph = 'watch'; g.dropAt = t; }
    else if (g.ph === 'watch' && t - g.dropAt > 2.2) { g.ph = 'stow'; Promise.resolve(P.stow()).then(() => { g.ph = 'done'; }); }
    if (g.ph === 'fail' || t - (g.start ??= t) > 14) { gest = null; gestAt = t + 1; if (st.relOrder && st.relOrder.id === g.rel) relEnd('interrupted'); return; }
    g.t0 = g.ph === 'done' ? t - g.dur : t - g.dur * 0.5; }
  switch (gest.name) {
    case 'look': ATT.scan = 1; mix(B.chest, 0.08, twist * 1.5, 0, w); break;   // looking about: his attention goes on sooner from one thing to the next (weigh()), shoulders with it
    case 'feed': { const d = ENV.__scion; lookGoal = d ? Math.max(-1, Math.min(1, (d.x - st.x) / 120)) : st.dir * 0.4; mix(B.head, gest.ph === 'watch' ? 0.25 : 0.12, 0, 0, w); break; }   // eyes on the bird; the bag arm is backpack.js's
    case 'hips': armMix('L', [0.75, -0.6, -0.2], [-0.85, -0.35, 0.15], w); armMix('R', [0.75, -0.6, -0.2], [-0.85, -0.35, 0.15], w); break;
    case 'scratch': armMix(S1, [0.55, 0.55, 0.35], [-0.55, 0.75 + Math.sin(ph * 14) * 0.08, -0.15], w); lookGoal = -sd * 0.3; mix(B.head, 0.12, 0, sd * 0.15, w); break;
    case 'cross': armMix('L', [0.3, -0.85, 0.42], [-0.95, 0.12, 0.3], w); armMix('R', [0.3, -0.85, 0.42], [-0.95, 0.2, 0.36], w); break;
    case 'stretch': { const e = Math.sin(Math.min(1, u * 1.6) * Math.PI) * A; armMix('L', [0.3, 1, 0.05], [0.12, 1, 0], w * e); armMix('R', [0.3, 1, 0.05], [0.12, 1, 0], w * e); addr(B.chest, -0.24 * w * e, 0, sd * 0.1 * Math.sin(u * 5) * w); addr(B.head, -0.2 * w * e, 0, 0); break; }
    case 'weight': if (sitting) { const b = Math.sin(Math.min(1, u * 1.2) * Math.PI) * w; st.lift = 0.06 * b; for (const q of ['L', 'R']) { HOLD[q].W = Math.max(HOLD[q].W * (1 - b), b); if (b > 0.3) HOLD[q].P = [['side', 1]]; } addr(B.chest, 0.26 * b, 0, sd * 0.1 * b); addr(B.head, -0.16 * b, 0, 0); addr(B.shinL, 0.18 * b, 0, 0); addr(B.shinR, 0.18 * b, 0, 0); break; }   // seated: up off the seat on both hands and down again a little to one side
      { const b = Math.sin(Math.min(1, u * 1.15) * Math.PI) * A; addr(B.hips, 0, 0, sd * 0.1 * b); addr(B.chest, 0.05 * b, 0, -sd * 0.14 * b); addr(sd > 0 ? B.thighR : B.thighL, -0.2 * b, 0, -sd * 0.05 * b); addr(sd > 0 ? B.shinR : B.shinL, 0.42 * b, 0, 0); break; }   // over onto the other leg, from the hips
    case 'tap': mix(sd > 0 ? B.thighR : B.thighL, -0.18, 0, 0, w); mix(sd > 0 ? B.shinR : B.shinL, 0.25 + Math.max(0, Math.sin(ph * 9)) * 0.3 * A, 0, 0, w); break;
    case 'behind': armMix('L', [0.18, -0.9, -0.38], [-0.8, -0.15, -0.45], w); armMix('R', [0.18, -0.9, -0.38], [-0.8, -0.1, -0.5], w); mix(B.chest, -0.05, 0, 0, w); break;
    case 'lean': armMix('L', [0.3, -0.6, -0.75], [0.12, -1, -0.25], w); armMix('R', [0.3, -0.6, -0.75], [0.12, -1, -0.25], w); mix(B.chest, -0.15, 0, 0, w); break;
    case 'eat': armMix(T1, [0.15, -0.55, 0.8], [-0.25, 1, 0.12], w); mix(B.head, 0.12 + Math.max(0, Math.sin(ph * 9)) * 0.08, 0, 0, w); break;   // hand to mouth, chewing
    case 'forage': {   // a beat of anticipation (a lean back), then down to it and one hand to the food; the apex is the bite
      const pre = u < 0.22, k = pre ? 0 : Math.min(1, (u - 0.22) * 3);
      if (pre) mix(B.chest, -0.08, 0, 0, w);
      mix(B.thighL, -0.85 * k, 0, 0, w); mix(B.thighR, -0.6 * k, 0, 0, w); mix(B.shinL, 1.35 * k, 0, 0, w); mix(B.shinR, 1.0 * k, 0, 0, w); mix(B.chest, 0.35 * k, 0, 0, w); mix(B.head, 0.4 * k, 0, 0, w);
      armMix(T1, [0.25, -0.75, 0.6 * k], [0.1, -0.85, 0.5 * k], w * k); lookGoal = sd * 0.6; break; }
    case 'chin': armMix(S1, [0.15, -0.55, 0.8], [-0.25, 1, 0.12], w); mix(B.head, 0.18, 0, 0, w); mix(B.chest, 0.1, 0, 0, w); break;
    case 'kick': mix(B.shinL, Math.PI / 2 - 0.2 + Math.sin(ph * 4) * 0.5 * A, 0, 0, w); mix(B.shinR, Math.PI / 2 - 0.2 + Math.sin(ph * 4 + 2.4) * 0.5 * A, 0, 0, w); break;
    case 'breathe': { const b = Math.sin(t * (6 + A * 3)) * 0.06; mix(B.chest, 0.4 + b, 0, 0, w); armMix('L', [0.12, -0.75, 0.62], [0.02, -0.95, 0.25], w); armMix('R', [0.12, -0.75, 0.62], [0.02, -0.95, 0.25], w);
      mix(B.thighL, -0.35, 0, 0, w); mix(B.thighR, -0.35, 0, 0, w); mix(B.shinL, 0.55, 0, 0, w); mix(B.shinR, 0.55, 0, 0, w); break; }   // hands on knees, catching his breath
    case 'dust': armMix(S1, [0.2, -0.7, 0.55], [-0.6 + Math.sin(ph * 16) * 0.35, -0.6, 0.4], w); mix(B.chest, 0.2, 0, 0, w); lookGoal = -sd * 0.2; break;   // brushing himself off
    case 'dance': { const R = ENV.REL, n = R && R.needs ? R.needs(WHO) : null, Mo = ENV.MORTAL;   // a live sequence of moves on the beat, his mood setting the energy (dance.js)
      const P = dancer.pose(t, { energy: n ? n.energy : 0.6, mood: n && Mo && Mo.mood ? Mo.mood(WHO, n) : '' });
      for (const k in P.j) mix(B[k], P.j[k][0], P.j[k][1], P.j[k][2], w);
      armMix('L', P.armL.u, P.armL.f, w); armMix('R', P.armR.u, P.armR.f, w);
      st.dance = { air: P.air * w, shift: P.shift * w, yaw: P.yaw * w }; lookGoal = P.look; break; }
    case 'nap': case 'dead': { const br = gest.name === 'dead' ? -0.1 : Math.sin(t * 1.6) * 0.03;   // dead: the same slump, deeper, no breath mix(B.chest, -0.22 + br, 0, 0, w); mix(B.head, 0.42, 0, sd * 0.2, w); lookGoal = 0;   // dozing where he sits
      armMix('L', [0.25, -0.75, -0.55], [0.1, -1, -0.2], w); armMix('R', [0.25, -0.75, -0.55], [0.1, -1, -0.2], w); break; }
    case 'curious': { const tg = st.interest;   // something caught his eye: he leans toward it, looks, and reaches out to it
      const dx = tg ? tg.x - st.x : sd * 60, dy = tg ? (st.y - CFG.size * 0.6) - tg.y : 0;
      lookGoal = Math.max(-1, Math.min(1, dx / 160)); mix(B.head, Math.max(-0.35, Math.min(0.45, -dy / 300)), 0, 0, w);
      addr(B.chest, 0.3 * A * w, 0, 0); if (!sitting) { const n = dx * st.dir > 0; addr(n ? B.thighL : B.thighR, -0.12 * w, 0, 0); addr(n ? B.shinL : B.shinR, 0.3 * w, 0, 0); } const reach = Math.max(0, Math.sin(Math.min(1, u * 1.4) * Math.PI)) * (st.interest && st.interest.what === 'you' ? 0 : 1);   // he leans to it out of the hips
      armMix(dx > 0 ? (st.dir > 0 ? 'R' : 'L') : (st.dir > 0 ? 'L' : 'R'), [0.3, -0.2 + (dy > 0 ? -0.3 : 0.3), 0.9], [0.2, -0.1 + (dy > 0 ? -0.4 : 0.4), 1], w * reach * 0.9); break; }
    case 'greet': { const d = ENV.__scion; const dx = d ? d.x - st.x : sd * 60;   // the dove is right here: he crouches to its level and tilts his head at it (no hand held out: an empty hand reads as food that is not there)
      lookGoal = Math.max(-1, Math.min(1, dx / 90)); mix(B.head, 0.3, 0, sd * 0.28 * A, w); mix(B.chest, 0.3, 0, 0, w);
      mix(B.thighL, -0.85, 0, 0, w); mix(B.thighR, -0.6, 0, 0, w); mix(B.shinL, 1.35, 0, 0, w); mix(B.shinR, 1.0, 0, 0, w); break; }
    case 'pat': { const d = ENV.__scion; const dx = d ? d.x - st.x : sd * 60;   // greet's crouch, the hand patting the bird
      lookGoal = Math.max(-1, Math.min(1, dx / 90)); mix(B.head, 0.3, 0, 0, w); mix(B.chest, 0.3, 0, 0, w);
      mix(B.thighL, -0.85, 0, 0, w); mix(B.thighR, -0.6, 0, 0, w); mix(B.shinL, 1.35, 0, 0, w); mix(B.shinR, 1.0, 0, 0, w);
      armMix(sd > 0 ? 'R' : 'L', [0.25, -0.45, 0.85], [0.15, -0.35 + Math.sin(ph * 4) * 0.15, 0.95], w * A); break; }
    case 'swat': { const wu = Math.min(0.8, (gest.windup || 0.4) / gest.dur), soft = gest.soft ? 0.5 : 1;   // cocked high, then down and across at the bird
      lookGoal = sd * 0.8;
      mix(B.thighL, -0.85, 0, 0, w); mix(B.thighR, -0.6, 0, 0, w); mix(B.shinL, 1.35, 0, 0, w); mix(B.shinR, 1.0, 0, 0, w); mix(B.head, 0.3, 0, 0, w);   // down to its level, like greet
      if (u < wu) armMix(T1, [0.6, 0.5, -0.5], [0.4, 0.7, -0.4], w);
      else { armMix(T1, [0.4, -0.8, 0.7], [0.3, -0.9, 0.6], w * soft); mix(B.chest, 0.45 * soft, 0, 0, w); }
      if (!gest.fired && u > wu + 0.15 && st.hand) { gest.fired = 1; ENV.REL.ev(WHO, 'strikeApex', 'dove', 0, { x: st.hand.x, y: st.hand.y }); }
      break; }
    case 'scoop': {   // crouch to it and bring both hands in under it; the apex is the moment he tries to lift it
      const d = ENV.__scion, dx = d ? d.x - st.x : sd * 40; lookGoal = Math.max(-1, Math.min(1, dx / 80));
      mix(B.thighL, -0.95, 0, 0, w); mix(B.thighR, -0.75, 0, 0, w); mix(B.shinL, 1.45, 0, 0, w); mix(B.shinR, 1.15, 0, 0, w); mix(B.chest, 0.45, 0, 0, w); mix(B.head, 0.35, 0, 0, w);
      const r = Math.min(1, u * 1.8); armMix('L', [0.25, -0.55, 0.8 * r], [-0.35, -0.45, 0.85], w); armMix('R', [0.25, -0.55, 0.8 * r], [-0.35, -0.45, 0.85], w);
      if (!gest.fired && u > 0.55 && st.hand) { gest.fired = 1; ENV.REL?.ev(WHO, 'pickApex', 'dove', 0, { x: st.hand.x, y: st.hand.y }); }
      break; }
    case 'throw': {   // the bird drawn back over his shoulder, a step into it, and flung
      const wu = Math.min(0.75, (gest.windup || 0.5) / gest.dur), back = u < wu, k = back ? u / wu : 1;
      lookGoal = sd * 0.9;
      if (back) { armMix(T1, [0.35, 0.55 * k, -0.75 * k], [0.25, 0.85, -0.5 * k], w); mix(B.chest, -0.25 * k, 0, 0, w); mix(sd > 0 ? B.thighL : B.thighR, -0.25 * k, 0, 0, w); }
      else { armMix(T1, [0.3, 0.25, 0.95], [0.25, 0.1, 1], w); mix(B.chest, 0.4 * A, 0, 0, w); mix(sd > 0 ? B.thighR : B.thighL, -0.45, 0, 0, w); mix(sd > 0 ? B.shinR : B.shinL, 0.5, 0, 0, w); }
      if (!gest.fired && u > wu + 0.05) { gest.fired = 1; ENV.REL?.ev(WHO, 'throwApex', 'dove', 0); }
      break; }
    case 'lift': {   // the bird raised up out of his hands, arms all the way up, then they come down
      const k = Math.min(1, u / 0.6); armMix('L', [0.2, -0.3 + 1.3 * k, 0.6 - 0.35 * k], [-0.3 + 0.4 * k, 0.2 + 0.8 * k, 0.5 - 0.3 * k], w); armMix('R', [0.2, -0.3 + 1.3 * k, 0.6 - 0.35 * k], [-0.3 + 0.4 * k, 0.2 + 0.8 * k, 0.5 - 0.3 * k], w);
      mix(B.head, -0.3 * k, 0, 0, w); mix(B.chest, -0.1 * k, 0, 0, w); lookGoal = 0;
      if (!gest.fired && u > 0.6) { gest.fired = 1; ENV.REL?.ev(WHO, 'liftApex', 'dove', 0); }
      break; }
    case 'bow': mix(B.chest, 0.6 * A, 0, 0, w); mix(B.head, 0.3, 0, 0, w); armMix('L', [0.2, -0.6, 0.7], [0.1, -0.7, 0.8], w); armMix('R', [0.2, -0.6, 0.7], [0.1, -0.7, 0.8], w);
      mix(B.thighL, -0.4, 0, 0, w); mix(B.thighR, -0.4, 0, 0, w); mix(B.shinL, 0.6, 0, 0, w); mix(B.shinR, 0.6, 0, 0, w); break;
    case 'fist': armMix(T1, [0.4, 0.1, 0.5], [0.2, 0.9 + Math.sin(ph * 14) * 0.1, 0.3], w); lookGoal = sd * 0.8;
      if (st.relOrder && st.relOrder.ex === 'protect') mix(B.head, -0.35, 0, 0, w); break;   // shaken up at the hand that has the bird
    case 'cover': armMix('L', [0.3, 1, 0.2], [-0.6, 0.4, 0.4], w); armMix('R', [0.3, 1, 0.2], [-0.6, 0.4, 0.4], w); mix(B.chest, 0.3, 0, 0, w);   // ducks, hands over his head
      mix(B.thighL, -0.3, 0, 0, w); mix(B.thighR, -0.3, 0, 0, w); mix(B.shinL, 0.5, 0, 0, w); mix(B.shinR, 0.5, 0, 0, w); break;
    case 'rub': armMix(S1, [0.55, 0.55, 0.35], [-0.55, 0.75 + Math.sin(ph * 10) * 0.2, -0.15], w); mix(B.head, 0.15, 0, sd * 0.15, w); lookGoal = -sd * 0.3; break;   // rubbing the sore spot
    case 'mimicBob': { const b = Math.max(0, Math.sin(ph * 6)); addr(B.chest, (0.05 + 0.2 * b) * w, 0, 0); addr(B.head, 0.28 * b * w, 0, 0); lookGoal = sd * 0.7; break; }   // nodding like the bird
    case 'mad': { const b = Math.sin(ph * 9), s = Math.max(0, Math.sin(ph * 6)), s2 = Math.max(0, -Math.sin(ph * 6));   // stomping in place, fists up and shaking, head down and shaking
      mix(B.thighL, -0.4 * s, 0, 0, w); mix(B.shinL, 0.6 * s, 0, 0, w); mix(B.thighR, -0.4 * s2, 0, 0, w); mix(B.shinR, 0.6 * s2, 0, 0, w);
      armMix('L', [0.35, 0.2, 0.55], [0.15, 0.95 + b * 0.18, 0.35], w); armMix('R', [0.35, 0.2, 0.55], [0.15, 0.95 - b * 0.18, 0.35], w);
      mix(B.chest, 0.22, 0, 0, w); mix(B.head, 0.2, Math.sin(ph * 11) * 0.25, 0, w); lookGoal = sd * 0.5; break; }
    case 'stomp': { const s = Math.max(0, Math.sin(ph * 5)); mix(sd > 0 ? B.thighR : B.thighL, -0.35 * s, 0, 0, w); mix(sd > 0 ? B.shinR : B.shinL, 0.5 * s, 0, 0, w);
      armMix('L', [0.75, -0.6, -0.2], [-0.85, -0.35, 0.15], w); armMix('R', [0.75, -0.6, -0.2], [-0.85, -0.35, 0.15], w); lookGoal = sd * 0.8; break; }
    case 'stare': mix(B.head, -0.4, 0, 0, w); lookGoal = dv ? Math.max(-1, Math.min(1, (dv.x - st.x) / 120)) : sd * 0.8;   // up at the bird he cannot reach, and a jump or two at it
      if ((u > 0.35 && !gest.fired) || (u > 0.7 && gest.fired === 1)) { gest.fired = (gest.fired || 0) + 1; hopUp(300); } break;
    case 'hop': if (!gest.fired) { gest.fired = 1; hopUp(240); } break;
    case 'shoo': { const d = ENV.__scion, dx = d ? d.x - st.x : sd * 60; lookGoal = Math.max(-1, Math.min(1, dx / 90));   // go on, get
      armMix(dx > 0 ? (st.dir > 0 ? 'R' : 'L') : (st.dir > 0 ? 'L' : 'R'), [0.55, -0.1, 0.7], [0.6 + Math.sin(ph * 7) * 0.6, 0.1, 0.6], w); mix(B.chest, -0.08, 0, 0, w); break; }
    case 'turnaway': { const d = ENV.__scion, dx = d ? d.x - st.x : sd * 60; lookGoal = -Math.sign(dx) * 0.9;   // pointedly looking elsewhere
      armMix('L', [0.3, -0.85, 0.42], [-0.95, 0.12, 0.3], w); armMix('R', [0.3, -0.85, 0.42], [-0.95, 0.2, 0.36], w); mix(B.head, -0.1, 0, 0, w); break; }
    case 'peer': mix(B.chest, 0.35, 0, 0, w); mix(B.head, 0.5, 0, 0, w); armMix('L', [0.3, -0.8, 0.35], [0.1, -0.9, 0.3], w); armMix('R', [0.3, -0.8, 0.35], [0.1, -0.9, 0.3], w); break;   // looking down over the edge
    case 'hands': armMix('L', [0.15, -0.8, 0.5], [-0.6, -0.2, 0.75], w); armMix('R', [0.15, -0.8, 0.5], [-0.6, -0.25, 0.7], w); break;
    case 'point': { const tg = st.interest || { x: st.x + sd * 100, y: st.y - CFG.size }, dx = tg.x - st.x, up = Math.max(-0.3, Math.min(0.6, (st.y - CFG.size * 0.75 - tg.y) / 250)), e = Math.sin(Math.min(1, u * 1.4) * Math.PI);   // there: the arm straight at it, eyes with it
      armMix(dx > 0 ? (st.dir > 0 ? 'R' : 'L') : (st.dir > 0 ? 'L' : 'R'), [0.2, 0.25 + up, 0.9], [0.1, 0.3 + up, 0.95], w * Math.min(1, e * 1.5)); lookGoal = Math.max(-1, Math.min(1, dx / 160)); mix(B.head, -0.25 * up, 0, 0, w); break; }
    case 'yawn': { const e = Math.sin(Math.min(1, u * 1.3) * Math.PI) * A; armMix(S1, [0.45, 0.35, 0.6], [-0.7, 0.75, 0.55], w * e); armMix(S1 === 'L' ? 'R' : 'L', [0.6, 0.7, -0.1], [0.3, 0.95, -0.1], w * e * 0.8); mix(B.head, -0.3 * e, 0, 0, w); mix(B.chest, -0.1 * e, 0, 0, w); break; }   // a hand to the mouth, the other arm up, head back
    case 'lie': { const e = Math.min(1, u * 2.5) * Math.min(1, (1 - u) * 2.5);   // lying back on the ledge, hands behind his head, legs out
      mix(B.chest, -0.85 * e, 0, 0, w); mix(B.head, -0.2 * e, 0, 0, w); mix(B.thighL, -0.35, 0, 0.08, w * e); mix(B.thighR, -0.3, 0, -0.08, w * e); mix(B.shinL, 0.2, 0, 0, w * e); mix(B.shinR, 0.25, 0, 0, w * e);
      armMix('L', [0.5, 0.6, -0.4], [-0.9, 0.5, -0.3], w * e); armMix('R', [0.5, 0.6, -0.4], [-0.9, 0.5, -0.3], w * e); break; }
    case 'lookup': mix(B.head, -0.45 * A, 0, sd * 0.1, w); mix(B.chest, -0.1, 0, 0, w); armMix(S1, [0.5, 0.75, 0.45], [-0.75, 0.55, 0.35], w); lookGoal = sd * 0.2; break;   // a hand over the eyes, looking up
    case 'wave': { const s = st.dir > 0 ? 'R' : 'L', o = s === 'R' ? 1 : -1; addr(B.chest, -0.06 * w, 0, o * (0.14 + 0.03 * Math.sin(ph * 9 - 0.6)) * w); addr(B.hips, 0, 0, -o * 0.08 * w); armMix(s, [0.72, 0.8, 0.2], [0.2 + Math.sin(ph * 9) * 0.45, 0.95, 0.15], w); } mix(B.head, -0.05, 0, sd * 0.1, w); break;   // hello again: the hand nearer you, up and waving
  }
}

ENV.__hugo = st;   // read-only peek for debugging
if (!ALT) ENV.__hugoHead = () => { if (!skull || canvas.style.visibility === 'hidden') return null; skull.getWorldPosition(_hv); return { x: _hv.x + innerWidth / 2, y: innerHeight / 2 - _hv.y, r: CFG.size * 0.1 }; };   // his head in viewport px, for readtag.js
if (/[?&]debug/.test(location.search)) ENV.__hugoPose = () => { const o = { vis: canvas.style.visibility !== 'hidden', q: {}, p: {} };   // debug (tmp/proof/rec.py): his bones' local rotations and his hands' / feet's drawn page px, per frame
  for (const k of ['head', 'chest', 'hips', 'thighL', 'thighR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR']) if (B[k]) { const q = B[k].quaternion; o.q[k] = [q.x, q.y, q.z, q.w].map(v => +v.toFixed(5)); }
  for (const [k, b] of [['handL', B.handL || B.foreL], ['handR', B.handR || B.foreR], ['footL', FOOT.L], ['footR', FOOT.R], ['kneeL', B.shinL], ['kneeR', B.shinR]]) if (b) { const p = pgOf(b.getWorldPosition(_cv)); o.p[k] = [+(p.x - O.x + scrollX).toFixed(1), +(p.y - O.y + scrollY).toFixed(1)]; }
  return o; };
if (/[?&]debug/.test(location.search)) ENV.__hugoJoint = k => (cur.get(B[k]) || []).slice(0, 3);   // debug: a joint's sprung angles (dance_probe.py)
ENV.__hugoFloors = () => allFloors;   // the ledges he scans are the food's colliders too (bond.js skips support:false seams)
if (/[?&]debug/.test(location.search)) ENV.__hugoDbg = { get inner() { return thoughts; }, get gph() { return gest && gest.ph; }, feed: () => { const no = feedWhy(); if (no) return no; if (st.air || st.held || st.mode === 'climb' || st.mode === 'sit' || (st.sitK || 0) > 0.001) return false; if (st.beh) behEnd(false); st.goal = null; st.route = null; st.amt = 0; st.mode = 'idle'; st.idleUntil = t + 9; gest = { name: 'feed', t0: t, dur: 7, side: st.dir, amp: 1, f: 1 }; return true; }, get floors() { return floors; }, get t() { return t; }, get gest() { return gest && gest.name; }, miss: why => missed(why), clear: (x, y, h) => clear(x, y, h), get ink() { return ink; }, transits: () => { const g = graph(); return g ? g.transits : null; }, route: () => transitRoute(), graph: () => graph(), go: () => { const r = transitRoute(); if (r) { st.goal = null; st.route = r; nextLeg(); } return !!r; }, get sq() { return st.sq || 0; }, bones: () => { const o = {}; for (const [k, b] of Object.entries({ head: skull, chest: B.chest, hips: B.hips })) { b.getWorldPosition(_hv); o[k] = [+(_hv.x + innerWidth / 2 + O.x).toFixed(1), +(innerHeight / 2 - _hv.y + O.y).toFixed(1)]; } return o; }, get lid() { return eyes[0] ? eyes[0].scale.y : 1; }, get shade() { return shadeCss; }, get att() { return att; }, get brace() { return st.brace || 0; }, get why() { return pokeWhy; }, get intent() { return ENV.MORTAL && ENV.MORTAL.why ? ENV.MORTAL.why(WHO) : null; }, know: () => (ENV.MORTAL && ENV.MORTAL.beliefs ? ENV.MORTAL.beliefs(WHO) : []), get beh() { return st.beh ? { id: st.beh.id, kind: st.beh.kind, b: st.beh.p.b } : null; },
  walk: dx => { const f = st.floor; if (!f) return false; st.goal = { f, x: Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, st.x + dx)), until: t + 20 }; st.route = null; if (st.mode !== 'walk') { st.mode = 'walk'; restyle(); } return true; }, park: s => { st.goal = null; st.route = null; if (st.mode === 'walk') st.mode = 'idle'; st.idleUntil = t + s; }, hop: v => hopUp(v), down: () => climbDown(), edgeWay: () => !!(st.floor && st.floor.screen && edgeWay()), holds: () => st.climb && holds(st.climb) };   // scripted beats for the harness
st.dims = { THIGH, ARMLEN, SPINE, PITCH, CRAWL_H, size: CFG.size };
// Hit area follows him; the canvas itself never takes the pointer.
const hit = document.createElement('div'); hit.id = WHO + '-hit'; hit.setAttribute('aria-label', ALT ? ALT.label : 'Hugo. Press to pick him up, let go to drop him.');
hit.classList.add('ph-no-capture', 'rr-block');
Object.assign(hit.style, { position: 'fixed', left: 0, top: 0, width: HALF_W * 2 + 'px', height: CFG.size + 'px', zIndex: 9999, cursor: 'grab', touchAction: 'none' });
const hud = document.createElement('div'); hud.id = WHO + '-hud';
hud.classList.add('ph-no-capture', 'rr-block');
Object.assign(hud.style, { position: 'fixed', left: 0, top: 0, zIndex: 9999, pointerEvents: 'none', font: '10px/1.5 "IBM Plex Mono", ui-monospace, monospace', letterSpacing: '.04em',
  color: 'var(--muted, #777)', whiteSpace: 'pre', opacity: 0, transition: 'opacity .2s' });
document.body.append(hit, hud);
if (ALT) { hit.classList.add('agent-ui'); hud.classList.add('agent-ui'); hit.style.zIndex = hud.style.zIndex = 10060; hit.style.display = 'none'; }   // over the phone sheet too; nothing to grab until he is there
let lastDown = 0, pointerId = null, pvx = 0, pvy = 0, ppx = 0, ppy = 0, ptime = 0, grabAt = 0, grabX = 0, grabY = 0, dragged = false;
hit.addEventListener('pointerenter', () => { st.hover = true; st.hoverAt = t + 0.15 + Math.random() * 0.15; ENV.MORTAL?.heard(WHO); });   // he notices you after a human beat, not on the same frame
hit.addEventListener('pointerleave', () => { if (!st.held) st.hover = false; });
// A tap is a poke: he starts and looks who that was, and what he makes of it is his own affair (cast_mind.src.js visitor()). Only a finger that stays or pulls picks him up
// (12-24: every tap lifted him and let him go below his own ledge, and he fell through the name to the bottom of the screen).
let press = null; const unpress = () => { if (press) clearTimeout(press.timer); press = null; };
hit.addEventListener('pointerdown', e => {
  if (st.held || press) return; e.preventDefault(); const p = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId };
  try { hit.setPointerCapture(e.pointerId); } catch {} press = { ...p, timer: setTimeout(() => { if (press) { unpress(); take(p); } }, 230) }; ENV.MORTAL?.heard(WHO); if (!window.__castMinds?.[WHO]) notice('tap', { x: e.clientX + O.x, y: e.clientY + O.y, what: 'touch' });
});
const take = e => {
  const now = performance.now();
  if (st.held) return;
  {                                                // he is picked up (release lets go)
    st.held = true; st.leap = 0; st.climb = null; st.fallTo = null; st.dropF = null; st.hop = false; st.goal = null; st.air = false; st.floor = null; st.mode = 'walk'; st.amt = 0; st.vx = st.vy = 0;
    pointerId = e.pointerId; try { hit.setPointerCapture(e.pointerId); } catch {} noFrames.disabled = false; hit.style.cursor = 'grabbing'; document.body.style.cursor = 'grabbing';   // the embeds (iframes) go deaf while he is held: over one, the let-go went to it and he hung in the air for good
    // He is held where you took him: by the head, the chest, or the legs (then he hangs upside down from your hand).
    st.grip = Math.max(0.3, Math.min(1, (st.y - (e.clientY + O.y)) / CFG.size)); st.flip = false;   // held where you took him, always the right way up
    st.temper = 0.5 + Math.random() * 0.9; st.fearHigh = Math.random() * 0.35 - 0.1; st.fearFlip = Math.random() * 0.45;
    st.stress = (st.stress || 0) + (st.mode === 'walk' && st.amt > 0.3 ? 0.12 : st.mode === 'sit' ? 0 : 0.04) * Math.random(); st.react = null; st.reactUntil = 0;   // a surprise if you snatch him mid-stride
    relClear(); gest = null; st.pounce = null; st.food = null; ENV.REL?.ev('visitor', 'grabbed', WHO, st.stress); poke('the cursor picked me up'); ENV.MORTAL?.heard(WHO);
    st.px = e.clientX + O.x; st.py = e.clientY + O.y + (st.flip ? 0 : CFG.size * st.grip);
    ppx = st.px; ppy = st.py; ptime = now; pvx = pvy = 0; grabAt = now; grabX = e.clientX; grabY = e.clientY; dragged = false;
  }
  lastDown = now;
};
addEventListener('pointermove', e => {
  if (st.hover && !st.held) { st.px = e.clientX + O.x; }
  if (press && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 8) { const p = press; unpress(); take(p); }
  if (!st.held) return;
  if (Math.hypot(e.clientX - grabX, e.clientY - grabY) > 24) dragged = true;
  const now = performance.now(), dtp = Math.max(1, now - ptime) / 1000;
  st.px = e.clientX + O.x; st.py = e.clientY + O.y + (st.flip ? 0 : CFG.size * (st.grip ?? 0.55));
  pvx = pvx * 0.6 + ((st.px - ppx) / dtp) * 0.4; pvy = pvy * 0.6 + ((st.py - ppy) / dtp) * 0.4;   // smoothed hand velocity
  ppx = st.px; ppy = st.py; ptime = now;
});
const noFrames = document.head.appendChild(document.createElement('style')); noFrames.textContent = 'iframe{pointer-events:none!important}'; noFrames.disabled = true;
const release = e => {
  if (press && !st.held) { unpress(); return; }
  if (!st.held) return;
  st.held = false; noFrames.disabled = true; hit.style.cursor = 'grab'; document.body.style.cursor = ''; st.hover = false; st.flip = false; st.shaken = st.stress || 0;
  st.air = true; st.letGo = 1; st.vx = Math.max(-1600, Math.min(1600, pvx)); st.vy = Math.max(-1800, Math.min(1800, pvy));   // a toss keeps the hand's speed
  st.dir = st.vx < 0 ? -1 : 1;
  // Let go with his legs in the letters (their tops at his shins or his hips): he pulls his feet up onto them, he does not sink through what is solid.
  if (Math.hypot(pvx, pvy) < 600) { let b = null; for (const q of floors) { if (!q.runs || Math.abs(q.y - st.y) > CFG.size) continue; const x = nearInk(q, st.x, HALF_W * 3); if (x == null) continue; const d = st.y - footY(q, x); if (d < -CFG.size * 0.3 || d > CFG.size * 0.55) continue; if (!b || Math.abs(d) < Math.abs(b.d)) b = { q, x, d }; }
    if (b && b.d >= 0) { st.vy = -Math.sqrt(2 * G * (b.d + 10 * K)); st.vx = (b.x - st.x) / 0.2; st.dropF = b.q; } }
  const sp = Math.hypot(pvx, pvy); ENV.REL?.ev('visitor', sp > 600 ? 'tossed' : 'released', WHO, Math.min(1, sp / 1800), { stress: st.stress || 0 }); poke(sp > 600 ? 'the cursor threw me' : 'the cursor let me go');
};
addEventListener('pointerup', release); addEventListener('pointercancel', release); hit.addEventListener('lostpointercapture', release); addEventListener('blur', release);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = performance.now(); return; }
  if (!hiddenAt || performance.now() - hiddenAt < 30000 || st.held || st.air || st.dead) return;   // asleep while the tab was away (no frames run): a stretch on waking
  gest = { name: 'stretch', t0: t, dur: 2.4, side: 1, amp: 1, f: 1 }; if (st.mode === 'walk') { st.mode = 'idle'; st.idleUntil = t + 2.6; st.amt = 0; }
});
// Reactions to the visitor: a human delay (N(220, 40) ms, 150-300), one deliberate reaction per 8-12 s, at most 3 of a kind per visit and
// each kind on its own 4-12 s cooldown (oneko's restraint): a glance and release, never a stare.
const att = { nextAt: 0, kinds: {}, log: [] };
function react(kind, fn) {
  const Kd = att.kinds[kind] || (att.kinds[kind] = { n: 0, at: 0 });
  if (calm || t < att.nextAt || t < Kd.at || Kd.n >= 3) return false;
  Kd.n++; Kd.at = t + 4 + Math.random() * 8; att.nextAt = t + 8 + Math.random() * 4;
  const delay = Math.max(150, Math.min(300, 220 + (Math.random() + Math.random() + Math.random() - 1.5) * 80)), trig = t;
  setTimeout(() => { fn(); att.log.push({ kind, trig, at: t, ms: Math.round(delay) }); }, delay); return true;
}
const glanceAt = (x, y) => { st.glance = { x, y, until: t + 0.8 + Math.random() * 1.2 }; };
addEventListener('pointerdown', e => { if (!st.held && e.target !== hit && !e.target.closest?.('#' + hit.id)) react('tap', () => glanceAt(e.clientX + O.x, e.clientY + O.y)); }, { passive: true });

// ---------- what his mind perceives, and what it can ask of his body ----------
// The cursor, seen from his size: a huge thing that roams the page, sometimes still, sometimes near, sometimes the hand
// that grabs him. Client coords are kept so a scroll moves the page under it, not the cursor.
const pointer = { cx: 0, cy: 0, in: false, movedAt: 0, at: 0, sp: 0, near: false };
addEventListener('pointermove', e => {
  const now = performance.now(), d = Math.hypot(e.clientX - pointer.cx, e.clientY - pointer.cy);
  pointer.sp = pointer.sp * 0.7 + (d / (Math.max(16, now - pointer.at) / 1000)) * 0.3; pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.at = now; pointer.in = true;
  if (d > 2) pointer.movedAt = now;
  const near = Math.hypot(pointer.cx + O.x - st.x, pointer.cy + O.y - (st.y - CFG.size / 2)) < 160;
  if (near && !pointer.near && !st.held) { poke('the cursor came close'); notice('cursor_near', { x: pointer.cx + O.x, y: pointer.cy + O.y, what: 'cursor' }); }
  const close = Math.hypot(pointer.cx + O.x - st.x, pointer.cy + O.y - (st.y - CFG.size / 2)) < CFG.size * 3;   // within three of him: a glance (budgeted, delayed)
  if (close && !pointer.close && !st.held && !st.hover) react('glance', () => glanceAt(pointer.cx + O.x, pointer.cy + O.y)); pointer.close = close;
  if (near) ENV.MORTAL?.heard(WHO);   // the visitor's attention: no isolation while the cursor keeps him company
  pointer.near = near;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { pointer.in = false; });
const words = (s, n) => (s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const labelOf = (el, n = 50) => el ? words(el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title')) || el.textContent, n) : '';
function sectionOf(el) { const s = el && el.closest && el.closest('section,article,header,footer'); return s ? labelOf(s.querySelector('h1,h2,h3') || s, 40) : ''; }
function underFoot() {   // the very words under his feet, when he is on screen
  const f = st.floor; if (!f) return null;
  if (f.ground) return 'the very bottom of the page';
  const cx = st.x - O.x, cy = f.y - O.y + 5;
  if (f.text && cx > 0 && cy > 0 && cx < innerWidth && cy < innerHeight && document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(cx, cy), n = r && r.startContainer;
    if (n && n.nodeType === 3) return `the words "${words(n.textContent.slice(Math.max(0, r.startOffset - 24), r.startOffset + 24), 60)}"`;
  }
  const tag = f.el.tagName ? f.el.tagName.toLowerCase() : '';
  return f.text ? `the line "${labelOf(f.el, 60)}"` : `${tag === 'img' ? 'a picture' : tag === 'iframe' ? 'an app window' : 'the edge of a box'}${labelOf(f.el, 40) ? ` ("${labelOf(f.el, 40)}")` : ''}`;
}
let places = [];
const rel = (x, y) => ({ dx: Math.round(x - st.x), dy: Math.round((st.y - CFG.size / 2) - y) });   // +dx right of him, +dy above him
ENV.__hugoSense = () => {
  places = [];
  for (const el of document.querySelectorAll('h1,h2,h3,img,a.ibtn,button,.phone,.monitor,iframe')) {
    if (el.closest(skipSel) || el === hit) continue;
    const r = el.getBoundingClientRect(); if (r.width < 8 || r.bottom < 0 || r.top > innerHeight) continue;
    const x = r.left + r.width / 2 + O.x, y = r.top + r.height / 2 + O.y;
    const tag = el.tagName.toLowerCase(), kind = /^h[1-3]$/.test(tag) ? 'heading' : tag === 'img' ? 'picture' : tag === 'iframe' || el.matches('.phone,.monitor') ? 'app screen' : 'button';
    places.push({ el, x, y, d: Math.hypot(x - st.x, y - st.y), kind, label: labelOf(el, 45) });
  }
  places.sort((a, b) => a.d - b.d); places = places.slice(0, 8);
  const now = performance.now(), cp = { x: pointer.cx + O.x, y: pointer.cy + O.y }, still = (now - pointer.movedAt) / 1000;
  const over = pointer.in ? document.elementFromPoint(pointer.cx, pointer.cy) : null;
  const inView = st.y > O.y + 30 && st.y - CFG.size < O.y + innerHeight - 10;
  return {
    me: { doing: st.held ? 'being held by the cursor' : st.air ? 'in the air' : st.mode === 'crawl' ? 'crawling through a low gap' : st.mode === 'climb' ? 'climbing' : st.mode === 'idle' ? 'standing' : st.mode,
      gesture: st.gestName, on: underFoot(), section: st.floor ? sectionOf(st.floor.el) : '', seen_by_visitor: inView, stress: +(st.stress || 0).toFixed(2), dazed: !!st.dazed,
      walls: walls.filter(w => t - w.t < 40).map(w => `${Math.round(t - w.t)}s ago, on my ${w.dir > 0 ? 'right' : 'left'}`) },
    around: places.map((p, i) => ({ id: 'p' + (i + 1), kind: p.kind, label: p.label, ...rel(p.x, p.y) })),
    cursor: pointer.in ? { ...rel(cp.x, cp.y), dist: Math.round(Math.hypot(cp.x - st.x, cp.y - (st.y - CFG.size / 2))), moving: still > 1.5 ? 'still' : pointer.sp > 900 ? 'fast' : 'slowly',
      still_s: Math.round(still), over: over && over !== hit ? labelOf(over, 40) : over === hit ? 'me' : '', touching_me: !!st.hover, holding_me: !!st.held } : 'off the page',
    poke: pokes, poke_why: pokeWhy,
    contacts: ENV.CONTACT ? ENV.CONTACT.told(WHO) : [],   // bumps, perches, startles and with whom (contact.js)
    dancing: ENV.__hugoDance(),
    dove: (d => d && !d.off ? { ...rel(d.x, d.y), doing: d.held ? 'held by the cursor' : d.beh || d.act || d.mode, mode: d.mode, on: d.spotKey === 'hugo' ? 'a head' : d.onText ? 'a line of text' : d.mode === 'perch' ? 'a ledge' : 'the air',
      mood: d.mood || '', stress: +(d.stress || 0).toFixed(2) } : 'not around')(ENV.__scion),
    mascot: (v => v ? { ...rel(v.x, v.y), doing: v.held ? 'held' : v.air ? 'in the air' : v.mode || 'standing' } : 'not in sight')(otherPt(WHO === 'hugo' ? 'void' : 'hugo')),
  };
};
// another being's body (contact.js, page px) in his coordinates, for the mind; null when it is absent
const otherPt = id => { const b = ENV.CONTACT && ENV.CONTACT.get(id); return b ? { ...b, x: b.x + O.x - scrollX, y: b.y + O.y - scrollY } : null; };
ENV.__hugoDance = () => gest && gest.name === 'dance' && dancer.cur ? { style: dancer.style, move: dancer.cur.name, energy: +dancer.E.toFixed(2), bpm: Math.round(dancer.bpm), to_music: !!dancer.heard } : null;
function floorNear(x, y) {   // somewhere he can stand at or just under (x, y), and the standing spot nearest x
  let best = null;
  for (const q of floors) {
    if (q.y < y - 30 || q.y > y + CFG.size * 1.5 || q.x2 - q.x1 < 2 * HALF_W + 8) continue;
    const cand = [Math.max(q.x1 + HALF_W + 4, Math.min(q.x2 - HALF_W - 4, x))];
    for (let i = 0; i < 17; i++) cand.push(q.x1 + HALF_W + 4 + (q.x2 - q.x1 - 2 * HALF_W - 8) * i / 16);
    const xs = cand.filter(sx => clear(sx, q.y, CFG.size + 4) && !bodyAt(sx));   // the asked spot itself, and never a spot another being already occupies (9 samples used to snap an approach onto him)
    if (!xs.length) continue;
    const sx = xs.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), score = Math.abs(q.y - y) + Math.abs(sx - x) * 0.5;
    if (!best || score < best.score) best = { f: q, x: sx, score };
  }
  return best;
}
// The mind's wish, carried out with his own body. Never while he is held, airborne, climbing, crawling, mid-jump, on the screen's bottom edge (its own rule gets him off it) or busy
// with the dove (REL leads there); a wish he cannot carry out is just dropped.
const hugoAct0 = (act, target, o = {}) => {   // o: the mind's extras (dance: {style, energy})
  if (!act || st.dead || !st.bornOnce || st.enter || st.held || st.air || st.relOrder || (st.floor && st.floor.screen) || (gest && gest.name === 'mad') || ['climb', 'prep', 'crawl', 'lane'].includes(st.mode) || (st.crawlK || 0) > 0.05) return 'busy';
  const p = target && target !== 'cursor' ? places.find((q, i) => 'p' + (i + 1) === target) : null;
  const cp = { x: pointer.cx + O.x, y: pointer.cy + O.y };
  const who = id => id === 'dove' ? dovePt() : /^(void|hugo|ricky|zion)$/.test(id) ? otherPt(id) : null;
  const stand = (name, dur) => { if (st.mode === 'sit') return; if (st.beh) behEnd(false); st.goal = null; st.route = null; st.mode = 'idle'; st.amt = 0; st.idleUntil = t + dur; gest = { name, t0: t, dur, side: Math.random() < 0.5 ? -1 : 1, amp: 0.8 + Math.random() * 0.3, f: 0.8 + Math.random() * 0.5 }; };   // the wish replaces what he was on his way to
  const goTo = (x, y, why) => { const g = floorNear(x, y); if (!g) return 'no way there'; st.goal = { f: g.f, x: g.x, until: t + 30, mind: why }; if (st.mode !== 'walk') { st.mode = 'walk'; restyle(); } return 'ok'; };
  switch (act) {
    case 'go': return p ? goTo(p.x, p.el.getBoundingClientRect().top + O.y, p.label) : 'no such place';
    case 'approach_cursor': return pointer.in ? goTo(cp.x, cp.y, 'cursor') : 'no cursor';
    case 'back_away': { const f = st.floor; if (!f) return 'no floor'; const away = pointer.in ? -(Math.sign(cp.x - st.x) || 1) : -st.dir;
      const x = Math.max(f.x1 + HALF_W + 4, Math.min(f.x2 - HALF_W - 4, st.x + away * 220));
      if (Math.abs(x - st.x) > 40) { st.goal = { f, x, until: t + 15, mind: 'away' }; st.mode = 'walk'; return 'ok'; }
      const g = pickFloor(true); if (g) { st.goal = { f: g.f, x: g.x, until: t + 30, mind: 'away' }; st.mode = 'walk'; return 'ok'; } return 'nowhere to go'; }
    case 'look': { const oth = who(target); const tg = target === 'cursor' ? (pointer.in ? { x: cp.x, y: cp.y, what: 'cursor' } : null) : oth ? { x: oth.x, y: oth.y, what: target } : p ? { x: p.x, y: p.y, what: p.kind } : null;
      if (!tg) return 'nothing there'; st.interest = tg; st.watch = target === 'cursor' ? t + 5 : 0; st.dir = Math.sign(tg.x - st.x) || st.dir;
      if (st.mode === 'sit') { st.glance = { x: tg.x, y: tg.y, until: t + 1.4 + Math.random() * 1.6 }; st.idleUntil = t + 1.2; return 'ok'; }
      stand('curious', 2.2 + Math.random() * 2.2); return 'ok'; }
    case 'sit': if (!st.floor || !sitRoom(st.x, st.floor.y)) return 'no room to sit'; st.goal = null; st.mode = 'sit'; st.idleUntil = t + 12 + Math.random() * 15; return 'ok';
    case 'nap': if (!st.floor || !sitRoom(st.x, st.floor.y)) return 'no room to sit'; st.goal = null; st.mode = 'sit'; st.idleUntil = t + 20 + Math.random() * 15;
      st.pendGest = { name: 'nap', dur: 15 + Math.random() * 10 }; return 'ok';
    case 'dance': if (o.style || o.energy != null) { dancer.want = { style: o.style || '', energy: o.energy, until: t + 30 }; dancer.lastT = null; }   // a fresh dance in the asked style
      if (st.mode === 'sit') { if (st.floor && !clear(st.x, st.floor.y, CFG.size + 4)) return 'no room to stand'; st.mode = 'idle'; }   // he gets up to dance
      stand('dance', 10 + Math.random() * 10); return 'ok';
    case 'stretch': stand(act, 3 + Math.random() * 2); return 'ok';
    case 'approach': { const q = who(target); if (!q) return `no ${target || 'one'} in sight`; const gap = Math.max(CFG.size * 1.35, ((q.r || bodyR()) + bodyR()) * 1.35); if (Math.hypot(q.x - st.x, q.y - st.y) < gap) { lookAt(q, 2); return 'already there'; }
      return goTo(q.x - (Math.sign(q.x - st.x) || 1) * gap, q.y, target); }
    case 'greet': { const q = target === 'cursor' ? (pointer.in ? { x: cp.x, y: cp.y } : null) : who(target); if (!q) return 'nobody there';
      const now = performance.now(), G = window.__greetGate || (window.__greetGate = { t: 0, who: null, form: null });
      if (G.who && G.who !== WHO && now - G.t < 2000 && Math.random() < 0.72) return 'busy';   // two beings never play the same hello inside 2 s
      const sit = st.mode === 'sit', dove = target === 'dove';
      const forms = dove ? (sit ? ['look', 'curious', 'mimicBob'] : ['greet', 'look', 'curious']) : sit ? ['look', 'curious', 'mimicBob', 'weight'] : ['look', 'curious', 'mimicBob', 'lookup', 'stretch', 'wave'];
      let name = forms[(Math.random() * forms.length) | 0];
      if (name === st.lastGreet || (G.form && name === G.form && now - G.t < 2500)) name = forms[(forms.indexOf(name) + 1 + ((Math.random() * (forms.length - 1)) | 0)) % forms.length];
      if (name === 'wave' && G.form === 'wave' && now - G.t < 4000) name = 'look';
      const dur = 1.05 + Math.random() * 1.7; lookAt(q, dur); st.lastGreet = name; G.t = now; G.who = WHO; G.form = name;
      if (sit) { st.pendGest = { name, dur, side: Math.random() < 0.5 ? -1 : 1, amp: 0.55 + Math.random() * 0.4, f: 0.75 + Math.random() * 0.45, any: true }; st.idleUntil = t + dur; return 'ok'; }
      stand(name, dur); return 'ok'; }
    case 'offer_perch': { const d = who('dove'); if (!d) return 'no dove'; if (Math.hypot(d.x - st.x, d.y - st.y) > CFG.size * 6) return 'the dove is too far to see the invite'; if (st.mode === 'sit') return 'sitting'; lookAt(d, 4); stand('look', 6);
      return ENV.__scionAct ? 'offered, the dove ' + ENV.__scionAct({ do: 'perch_hugo_head', target: WHO, why: 'invited' }) : 'offered'; }
    case 'shoo': { const d = who('dove'); if (!d || Math.hypot(d.x - st.x, d.y - st.y) > CFG.size * 3.5) return 'the dove is not close'; lookAt(d, 1.5);
      if (st.mode === 'sit') return 'sitting'; stand('shoo', 2); if (ENV.__scionAct) ENV.__scionAct({ do: 'startle', x: { x: st.x, y: st.y } }); return 'ok'; }
    case 'look_around': stand('look', 3 + Math.random() * 3); return 'ok';
    case 'wander': { const g = pickFloor(true) || pickToward(Math.random() < 0.5 ? 1 : -1); if (!g) return 'nowhere new'; routeTo(g.f, g.x, {}); return 'ok'; }
    case 'behind': return laneHop(-1) ? 'ok' : 'no back lane here';
    case 'eat': { const R = ENV.REL, fs = R ? R.foods.filter(it => it.st !== 'gone' && (it.holder === WHO || (it.settled && it.ledge))) : [];   // the frame's food moves
      if (!fs.length) return 'no food'; const it = fs.reduce((a, b) => Math.hypot(b.x - st.x, b.y - st.y) < Math.hypot(a.x - st.x, a.y - st.y) ? b : a);
      st.food = { id: it.id, tries: 0, miss: 0, forced: true }; return 'ok'; }
    case 'feed': { const R = ENV.REL; if (!R || !R.foods.some(it => it.st === 'held')) return 'nothing in hand'; { const no = feedWhy(true); if (no) return no; }
      R.ev(WHO, 'drop', 'dove', 0, { x: st.hand ? st.hand.x : st.x, y: st.y, hy: st.hand ? st.hand.y : st.y - CFG.size * 0.4, vx: st.dir * 30 }); return 'ok'; }
    default: return 'carry on';
  }
};
ENV.__hugoAct = (act, target, o) => { const r = hugoAct0(act, target, o); if (r !== 'busy' && r !== 'sitting') logAct('mind', act, `the mind's wish${target ? ' (' + target + ')' : ''}`, { result: r }); return r; };
// The Mortal Agent Frame's life (bond.js): ENDED = the body goes limp where it is, the next BIRTH stands it up again.
ENV.__hugoLife = alive => { if (!alive === !!st.dead) return; st.dead = !alive; st.deadAt = t; gest = null; if (st.dead) { relEnd('interrupted'); st.prep = null; } else st.idleUntil = t + 0.6; };
// Contact shadow (depth cue): his own element in the agents' layer, never the page. Touching his feet it reads as standing;
// during a lane hop it stays on the floor and shrinks (lifted), and behind the content it slides up and back (receding).
const shade = layer.appendChild(document.createElement('div')); shade.classList.add('ph-no-capture', 'rr-block'); let shadeCss = '';
Object.assign(shade.style, { position: 'absolute', left: 0, top: 0, width: Math.round(CFG.size * 0.6) + 'px', height: Math.round(CFG.size * 0.1) + 'px', margin: `${-Math.round(CFG.size * 0.05)}px 0 0 ${-Math.round(CFG.size * 0.3)}px`, borderRadius: '50%', pointerEvents: 'none',
  background: 'radial-gradient(closest-side, rgba(0,0,0,.34), rgba(0,0,0,0))', opacity: 0 });
// Occluders in the renderer: a depth-only quad (no colour) just in front of the figure per card he is behind, so the GPU drops his
// fragments there. 1 unit = 1 css px at z 0; a quad at z ZP is scaled by (P - ZP) / P to cover the same screen rect. No clip-path on
// the canvas: a clipped composited WebGL layer rasterises as an opaque box on WebKit and some Android GPUs.
const ZP = CFG.size * 0.6, occMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true }), occPool = [];
function occlude(rects) {
  const k = (CFG.perspective - ZP) / CFG.perspective;
  for (let i = occPool.length; i < Math.min(rects.length, 6); i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), occMat); m.renderOrder = -1; scene.add(m); occPool.push(m); }
  occPool.forEach((m, i) => { const q = rects[i]; m.visible = !!q; if (!q) return;
    m.position.set(((q.l + q.r) / 2 - O.x - innerWidth / 2) * k, (innerHeight / 2 - ((q.t + q.b) / 2 - O.y)) * k, ZP); m.scale.set((q.r - q.l) * k, (q.b - q.t) * k, 1); });
}
// His life on the public page is the Mortal Agent kernel's being (mortal-kernel.js): a hidden lifespan of years and one
// energy pool. ENDED: he goes limp where he is; a while later a new being stands up in this body, nothing carried over.
// On localhost the frame (bond.js frameTick) owns his life instead, and the kernel stands aside.
if (ENV.MORTAL) {
  const M = ENV.MORTAL;
  M.ready.then(() => ENV.REL?.newBody(WHO, M.id(WHO)));
  M.on(WHO, type => {
    if (type !== 'ENDED') return;
    ENV.__hugoLife(false);
    setTimeout(async () => { const id = await M.newBeing(WHO); ENV.REL?.newBody(WHO, id); ENV.__hugoLife(true); }, 12000);
  });
}
const lifeLine = () => { const M = ENV.MORTAL, R = ENV.REL; if (!M || !R || !M.alive(WHO)) return '';   // desktop hover readout; never the lifespan
  const n = R.needs(WHO), p = M.pressure(WHO); return `\nδt ${M.being(WHO).dt.toFixed(0)}s · energy ${n.energy.toFixed(2)} · hunger ${n.hunger.toFixed(2)}\npressure ${p.toFixed(2)}${p >= M.ACT ? ' (acting)' : ''} · ${M.mood(WHO, { ...n, stress: st.stress || 0 })}`; };
ENV.__hugoSay = text => { text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 220); if (text) thoughts.push({ t: +t.toFixed(1), text }); if (thoughts.length > 40) thoughts.shift(); };   // what he would say stays inside him (owner 2026-11-15: no bubble on the page); __hugoDbg.thoughts reads it
// Environmental startle: a window suddenly appeared, closed or resized near him (the desktop overlay calls this via ENV.__hugoWinEvent)
ENV.__hugoWinEvent = (type, rect) => {
  if (st.held || st.air || st.dead || st.mode === 'climb' || st.mode === 'prep' || t - (st.startleAt || -1e9) < 1.5 + Math.random()) return;   // already startled, or busy: ignore (cooldown varies so double-events never look twinned)
  const cx = rect ? rect.x + (rect.w || 0) / 2 : st.x, cy = rect ? rect.y + (rect.h || 0) / 2 : st.y;
  const dist = rect ? Math.hypot(cx - st.x, cy - st.y) : 250;
  if (dist > 550) return;   // too far: he does not notice
  const sev = Math.max(0.2, Math.min(1, 1 - dist / 550)) * (0.65 + 0.35 * Math.random());
  st.startleAt = t; st.squash = 0.3 * sev + 0.12 * Math.random(); st.sqAt = t; st.land = jitterT(0.12);
  st.glance = { x: cx, y: cy, until: t + 0.6 + 0.5 * Math.random() }; st.dir = Math.sign(cx - st.x) || st.dir;
  if (st.mode === 'walk' && sev > 0.45) { st.mode = 'idle'; st.amt = Math.max(0, st.amt - 0.3); st.idleUntil = t + jitterT(0.35); }
  notice('startle', { type, severity: sev, x: cx, y: cy });
};
const thoughts = [];
// Something happened to him: his mind (the frame, or hugo-mind, via bond.js) thinks again right away instead of at its next beat.
let pokes = 0, pokeWhy = '';
function poke(why) { pokes++; pokeWhy = why; }
// Failing at the same thing again and again gets to him: three misses in 25 s and he loses his temper for a moment, stomping
// and shaking his fists at it, then lets it go. Desktop and phones alike.
const misses = []; let madAt = -1e9;
function missed(why) {
  misses.push(t); while (misses.length && t - misses[0] > 25) misses.shift();
  if (misses.length < 3 || st.air || st.held || st.dead || st.mode === 'sit' || (gest && gest.rel) || !inView() || t - madAt < 60) return false;   // off camera: no tantrum nobody sees; and not twice a minute
  misses.length = 0; madAt = t; poke('fed up: ' + why); ENV.REL?.ev(WHO, 'gesture', null, 0, { name: 'mad' });
  st.goal = null; st.mode = 'idle'; st.amt = 0; st.idleUntil = t + 3.2;
  gest = { name: 'mad', t0: t, dur: 3, side: st.dir, amp: 1, f: 1 }; gestAt = t + 6; return true;
}
// A goal he cannot reach from here: struck off for a while; a miss only when someone (the bird, the visitor) wanted it, never a place
// he picked himself (a blocked point is rejected and another chosen, Animal Crossing's wander)
function giveUp(why) { const g = st.goal; if (DEBUG) (st.failLog || (st.failLog = [])).push([+t.toFixed(2), why, st.beh && st.beh.id, Math.round(st.x), g && Math.round(g.x), g && Math.round(g.f.y)]); st.goal = null; st.route = null; if (st.beh) st.beh.failed = 1; if (!g) return; if (g.rel) relEnd('fail'); else { avoid.set(g.f, t + 60 + Math.random() * 60); if (!g.auto) missed(why); } }
// A wall ahead (words or a box he cannot walk or crawl under). A person does not walk into it over and over: he gets on
// top of it if he can, lets go of a goal that lies past it, and remembers it; boxed in on both sides, he climbs out or
// sits it out instead of pacing.
const walls = [];
function blocked(f) {
  walls.push({ f, dir: st.dir, t }); if (walls.length > 12) walls.shift();
  poke('walked into a wall');
  const x0 = st.x + st.dir * (HALF_W + 14);   // where the thing in his way stands
  let up = null;
  for (const q of floors) {
    if (q === f || q.y > f.y - 8 || q.y < f.y - UP || x0 < q.x1 || x0 > q.x2) continue;
    const ux = Math.max(q.x1 + HALF_W + 10, Math.min(q.x2 - HALF_W - 10, x0 + st.dir * (HALF_W + 24)));   // well onto the top, not on its lip
    if (onFloor(q, ux) && clear(ux, q.y, CFG.size + 4) && (!up || q.y > up.q.y)) up = { q, ux };   // the lowest top he can stand on
  }
  const wantsPast = st.goal && Math.sign(st.goal.x - st.x) === st.dir;
  if (st.z === 0 && !st.relBusy && wantsPast && !st.goal.rel) { const r = plan(st.goal.f, st.goal.x, 0); if (r && r.length) { st.route = r; if (nextLeg()) return; } }   // words in the way: a route past them (behind, with the way back out planned), when the graph has one
  if (st.z === 0 && !st.relBusy && !wantsPast && !f.screen && !f.ground && t > (st.peekAt || 0) && Math.random() < 0.4 && laneHop(-1)) { st.peek = true; return; }   // or a peek behind the page, back out where he stands
  if (up && (wantsPast || Math.random() < 0.6)) { const dh = f.y - up.q.y; st.mode = 'prep'; st.amt = 0; st.prep = { f: up.q, dh, until: t + 0.18 + Math.random() * 0.14, climb: dh > CFG.size * 1.2, over: up.ux }; return; }
  if (wantsPast) giveUp('no way past');   // no way past: not there, not now
  if (walls.some(w => w.f === f && w.dir === -st.dir && t - w.t < 30)) {   // walls both ways lately: hemmed in
    const g = pickToward(-1);
    if (g) { st.goal = { f: g.f, x: g.x, until: t + 20 }; return; }
    if (missed('hemmed in')) return;   // boxed in with no way out: it builds up like any other failure
    if (!ALT && sitRoom(st.x, f.y)) { st.mode = 'sit'; st.idleUntil = t + 15 + Math.random() * 20; }
    else { st.mode = 'idle'; st.idleUntil = t + 4 + Math.random() * 4; gest = { name: 'look', t0: t, dur: 3.5, side: -st.dir, amp: 1, f: 1 }; }
    return;
  }
  st.dir = -st.dir; st.mode = 'idle'; st.idleUntil = t + 0.8 + Math.random() * 1.8;   // turns away from it, after a moment
}
// A lane change is an event, never a silent swap (DKC barrel, Fez rotation): a short hop with the scale easing over ~0.4 s,
// his other decisions paused, and he turns through profile on the way. Out to the content only where he fits on it.
function laneHop(to) {
  const f = st.floor;
  if (to === st.z || !f || st.air || st.held || st.dead || st.mode === 'climb' || st.mode === 'lane' || (st.sitK || 0) > 0.04 || (st.crawlK || 0) > 0.05) return false;
  if (to !== 0 && !st.lanes.includes(to)) return false;   // w: this section has no such lane right now
  if (to === 0 && (f.support === false || !clear(st.x, f.y, CFG.size + 4, 0))) return false;
  st.hopL = { from: st.zs, to, t0: t, dur: 0.38 + Math.random() * 0.12 }; st.mode = 'lane'; st.amt = 0; gest = null;
  ENV.DEPTH?.hop(WHO, st.z, to, st.x, st.y); poke(to < 0 ? 'stepped behind the page' : 'stepped back out onto the page');
  return true;
}
function backOut(f) {   // in the back lane with the lane closing (or time to come out): walk to the nearest spot he fits on the content
  if (f.support !== false) for (let k = 0; k < 40; k++) for (const s of [1, -1]) { const x = st.x + s * k * 16;
    if (x - HALF_W >= f.x1 && x + HALF_W <= f.x2 && clear(x, f.y, CFG.size + 4, 0)) { if (k) goTo(f, x, { exit: 1 }); return k === 0; } }
  const p = pickFloor(true, 0); if (p) goTo(p.f, p.x, { exit: 1, auto: 1 }); return false;   // somewhere with lane-0 room; none in view: he stays behind until the view moves on
}
// ---------- routes: a small graph (walk, fall, jump and depth links) and A* over it (depth.js) ----------
// Cheap to step behind a card, dear to walk a hairline, a little cost jitter per plan so the routes vary. Targets are floors
// (elements), not coordinates, so a reflow re-snaps the route instead of breaking it.
function graph(tf, tx, tz) {   // the route graph around him (floors, seams and cards within half a screen), him and an optional target seeded in
  const D = ENV.DEPTH, cur = st.floor; if (!D || !cur || st.air) return null;
  // From one ledge of the hero to another: only its own ledges, on the content. Nothing there to walk behind, and the cards of the sections below, out of sight, drew
  // him off the long line and along the screen's bottom edge for a minute (12-24)
  const mb = !ALT && tf ? O.y + (document.getElementById('mast')?.getBoundingClientRect().bottom ?? -1e9) - 4 : -1e9, flat = cur.y < mb && !!tf && tf.y < mb;
  const near = q => q.y > O.y - innerHeight * 0.5 && q.y < (flat ? mb : O.y + innerHeight * 1.5), fl = floors.filter(near), sm = seams.filter(near);
  // the screen's bottom edge: a route can start there, and when a card in view is cut by it, it is the floor of a card transit (on this
  // page the only lane-0 floor that passes a card with room on both sides); a step-off toward it is caught by it (dropTo)
  const sy = O.y + innerHeight - 30;
  if (cur.screen) fl.push(cur);
  else if (!tf && cards.some(c => c.t < sy - 20 && c.b > sy - CFG.size && c.l - 3 * HALF_W > O.x && c.r + 3 * HALF_W < O.x + innerWidth)) fl.push({ y: sy, x1: O.x, x2: O.x + innerWidth, el: document.body, screen: true, support: true });
  if (!(fl.includes(cur) || sm.includes(cur)) || (tf && !fl.includes(tf))) return null;
  const seed = [[cur, st.x, st.z]]; if (tf) seed.push([tf, tx, tz]); if (cur.support !== false && !(flat && !st.z)) seed.push([cur, st.x, st.z ? 0 : -1]);
  if (flat) for (const f of fl) for (const q of fl) if (q !== f && f.y < q.y - 4 && q.y - f.y <= UP) { const x = Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, f === tf ? tx : (f.x1 + f.x2) / 2)); if (x >= q.x1 + HALF_W && x <= q.x2 - HALF_W) seed.push([q, x, 0]); }   // the spot under a narrow ledge is where the spring up to it starts
  const gaps = []; for (const f of fl) for (const dir of [-1, 1]) { const q = gapHop(f, dir); if (q && fl.includes(q.f)) { gaps.push([f, dir, q]); seed.push([q.f, q.x, 0]); } }   // ALT: his gap hops are routes too
  const g = D.buildGraph(fl, sm, { half: HALF_W, reach: UP, vh: innerHeight, h: CFG.size + 4, seed, cards: flat ? [] : cards.filter(c => c.b > O.y - innerHeight * 0.5 && c.t < O.y + innerHeight * 1.5),
    clear: (x, y, z) => pass(x, y, CFG.size + 4, z), lanes: y => (flat ? [0] : D.at(y, { noFront: true }).lanes) });
  for (const [f, dir, q] of gaps) g.edges.get(g.node(f, dir < 0 ? f.x1 + HALF_W : f.x2 - HALF_W, 0).id).push({ to: g.node(q.f, q.x, 0).id, c: 50, kind: 'jump' });
  g.me = g.node(cur, st.x, st.z); return g;
}
const toward = b => n => Math.abs(n.x - b.x) * 0.5 + Math.abs(n.y - b.y) * 0.3;
function legsOf(p) {   // a path to legs: a card transit unfolds into its back-lane route (in behind the card, across, out); straight runs on one floor are one leg
  const raw = [p[0]]; p.edges.forEach((e, i) => { if (e.via) raw.push(...e.via); raw.push(p[i + 1]); });
  const full = raw.filter((n, i) => !(i && raw[i + 1] && n.z === 0 && raw[i - 1].z === -1 && raw[i + 1].z === -1 && raw[i - 1].f === n.f && raw[i + 1].f === n.f));   // no hop out and straight back in at a transit's end
  const legs = full.filter((n, j) => j && !(full[j + 1] && full[j + 1].f === n.f && full[j + 1].z === n.z && full[j - 1].f === n.f && full[j - 1].z === n.z));   // a landing or a lane change stays a leg of its own
  st.routeKinds = p.kinds;
  return legs;
}
function plan(f, x, z = 0) {   // z: the lane to arrive in
  const g = graph(f, x, z); if (!g) return null;
  const b = g.node(f, x, z), p = ENV.DEPTH.astar(g, g.me, n => n === b, toward(b));
  return p ? legsOf(p) : null;
}
// A card transit in view as a move of its own (LittleBigPlanet): the route to the far end of the cheapest one whose ends are both on
// screen, through it. Null when no card here has room on both sides.
function transitRoute() {
  const g = graph(); if (!g || !g.transits.length) return null;
  const inV = n => n.y > O.y + 40 && n.y <= O.y + innerHeight - 30; let best = null;   // down to the screen's bottom edge
  for (const tr of g.transits) { if (!inV(tr.a) || !inV(tr.b)) continue; const far = Math.abs(tr.a.x - st.x) > Math.abs(tr.b.x - st.x) ? tr.a : tr.b;
    const p = ENV.DEPTH.astar(g, g.me, n => n === far, toward(far)); if (p && p.edges.some(e => e.via) && (!best || p.cost < best.cost)) best = p; }
  return best ? legsOf(best) : null;
}
function routeTo(f, x, extra, z = 0) {   // by the graph when it has a way (lanes included), else straight there the old way (a lane change first, when needed)
  const r = plan(f, x, z); if (r && r.length) { st.route = r; if (nextLeg()) return true; }
  st.route = null; goTo(f, x, extra);
  if (z !== st.z && !laneHop(z)) { st.goal = null; return false; }   // no such lane here right now
  return true;
}
function nextLeg() {
  const r = st.route; if (!r || !r.length) { st.route = null; return false; }
  const n = r.shift();
  if (n.z !== st.z) { if (laneHop(n.z)) { if (n.z < 0) st.transitAt = t; return true; } st.route = null; return false; }   // a route's hop behind: his last transit
  goTo(n.f, n.x, { auto: 1, leg: 1 }); return true;
}
// One step toward the visitor's view: dir 1 = the view is below him (any floor lower down, he will step off a ledge
// to reach it), dir -1 = above (the highest floor he can hop up to from here).
function pickToward(dir) {
  const c = [];
  for (const f of floors) {
    if (f === st.floor || f.x2 - f.x1 < 2 * HALF_W + 8) continue;
    const dy = st.y - f.y;
    if (dir < 0 ? (dy > 6 && dy < UP) : (dy < -10 && f.y < O.y + innerHeight - 40)) {
      const x = Math.max(f.x1 + HALF_W + 6, Math.min(f.x2 - HALF_W - 6, st.x));
      if (clear(x, f.y, CFG.size + 4)) c.push({ f, x, score: dir < 0 ? -f.y : -Math.abs(f.y - (O.y + innerHeight * 0.6)) });
    }
  }
  c.sort((a, b) => b.score - a.score);
  return c[0] || null;
}
const onFloor = (f, x) => x - HALF_W >= f.x1 && x + HALF_W <= f.x2;
const nearSpot = f => { for (let k = 0; k < 200; k++) for (const x of [st.x + k * 6, st.x - k * 6]) if (onFloor(f, x) && pass(x, f.y - 4, CFG.size + 4)) return x; return null; };   // the test room() uses
// ALT: past the bottom of his realm (a missed landing, a ledge gone in a reflow) he does not leave and come back: he catches the nearest ledge and climbs onto it
function grabUp() { let best = null; for (const q of allFloors) { if (q.support === false) continue; const x = Math.max(q.x1 + HALF_W, Math.min(q.x2 - HALF_W, st.x)), d = Math.abs(x - st.x) + Math.abs(q.y - st.y); if (!best || d < best.d) best = { q, x, d }; }
  st.vx = st.vy = 0; st.hop = false; st.dropF = null; st.fallTo = null; if (!best) { st.y = docH(); return; }
  st.air = false; st.floor = null; st.mode = 'climb'; st.climb = { f: best.q, t0: t, y0: st.y, x0: st.x, xTo: best.x, hang: 0.3, pull: 0.8 }; }
// ALT: his realm's ledges are short and stand apart (the phone's top, the Tech rule beside it). At a ledge's end he hops the gap onto
// the next one at his height or a little below, within a body and a half, where he fits (the wind-up and hop are the ones above).
// a hop across a gap with someone sitting or standing in his own depth on the way: he goes round behind them first (passing), he never jumps into them
const crossed = x => { const C = CT(), a = pageX(st.x), b = pageX(x); return !!C && C.others(WHO).some(o => o.mode !== 'walk' && (o.x - a) * (b - o.x) > 0); };
const hopOver = f => { const q = gapHop(f); return q && crossed(q.x) ? null : q; };
function gapHop(f, dir = st.dir) { const e = dir > 0 ? f.x2 : f.x1; let best = null;
  for (const q of floors) { if (q === f || q.ground || q.y < f.y - 8 || q.y > f.y + CFG.size * 1.2) continue;
    for (let d = HALF_W + 4; d <= CFG.size * 1.5; d += 6) { const x = e + dir * d; if (onFloor(q, x) && clear(x, q.y, CFG.size + 4) && !bodyAt(x, q.y)) { if (!best || d < best.d) best = { f: q, x, d }; break; } } }
  return best; }
// Stepping off a ledge: never a drop that ends a screen or more down at the page bottom (he vanished from view for good)
// Every screen: only onto a real ledge that ends inside the view (or above it, on the way back to it), and that ledge catches
// him (dropF), so he never falls past it to the page bottom.
const dropTo = (x, y) => dropTo0(x, y) || (phone() ? dropTo0(x + st.dir * HALF_W * 2, y) : null);   // ALT on phones: the ledge under a box's side starts a step past its edge (his push-off carries him there)
const dropTo0 = (x, y) => { const g = st.goal && st.goal.f, f = g && g.screen && g.y > y + 4 ? g : landingBelow(x, y), ok = f && (!f.screen || f === g) && !(f.ground && f.y - y > innerHeight * 0.8) && f.y <= O.y + innerHeight - 10; st.dropF = ok ? f : null; return ok ? f : null; };
function landingBelow(x, y) {   // nearest floor under (x, y), however far down: gravity skips no ledge
  let best = null;
  // The bottom of the page always catches him, words or not; otherwise he fell straight through it and out of the world.
  // Phones: not behind words (Read less: the monitor and its caption sit on it); past it he falls out of the world and is born again in view.
  const fell = st.inkFell && t - st.inkFell.t < 1.5 && Math.abs(st.inkFell.x - x) < CFG.size * 0.6 ? st.inkFell.f : null;   // the ledge he just fell through (no ink under him there) does not catch him again
  // A line of letters is as high as the letter under him, not as its tallest: measured by the line's own height, whoever had passed that height without having reached the letters yet
  // was no longer caught by them, and fell through the name to the bottom of the screen (let go above it, or stepping off the ink: 12-24).
  let by = 0; for (const f of (st.z < 0 ? allFloors : floors)) { if (f === fell || f.y <= y + 2 && !f.runs || !onFloor(f, x)) continue; const fy = f.runs ? footY(f, x) : f.y; if (fy > y + 2 && (!best || fy < by) && (f.ground || pass(x, f.y, CFG.size + 4)) && inkFloorOK(f, x)) { best = f; by = fy; } }
  return best;
}
// ---------- him and the dove ----------
// REL (bond.js) holds what they feel about each other and what passed between them, and every ~0.75 s says what, if
// anything, he does about the bird. His body carries it out with the same walking, hopping and gestures as his own life;
// when REL has nothing for him, his own life runs.
const onMine = p => st.floor && Math.abs(st.floor.y - p.y) < 6 && p.x > st.floor.x1 && p.x < st.floor.x2;   // the floor he is on wins over a twin at the same height
const floorFor = p => (onMine(p) ? st.floor : null) || floors.find(q => Math.abs(q.y - p.y) < 6 && p.x > q.x1 && p.x < q.x2) || landingBelow(p.x, p.y - 1);
const TRACK = new Set(['approach', 'follow', 'chase', 'stalk', 'groom', 'comfort', 'reconcile', 'swat', 'displace', 'offer', 'sit_with', 'threat', 'display']);   // goals that move with the bird
const relLeft = o => Math.max(1, o.until - ENV.REL.t);   // seconds left on an order (engine clock)
const faceDove = () => { const d = ENV.__scion; if (d) st.dir = Math.sign(d.x - st.x) || st.dir; };
function relGoal(o, p) {
  const f = p && floorFor(p); if (!f || f.y < st.y - UP || f.y > O.y + innerHeight - 10) return false;   // no floor there, one too high to climb to, or one below the screen (the page bottom under a flying bird): he stays and faces it instead
  st.goal = { f, x: Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, p.x)), until: t + relLeft(o), rel: o.id };
  return true;
}
function relClear() { if (st.goal && st.goal.rel) st.goal = null; st.relOrder = null; st.spdK = 1; st.crouch = 0; st.relBusy = false; st.relGap = null; }
function relEnd(result, data) { const o = st.relOrder; if (!o) return; relClear(); st.relAt = result === 'fail' ? t + 0.75 : 0; ENV.REL.done(WHO, o.id, result, data || {}); }
// Never a fall from the sky (owner, 2026-11-15): out of frame above the view he comes down a card's side hand over hand, in over the
// top edge as a climber you see, and lets go only for the last body height onto a ledge in view; out of frame below it he climbs up
// over the bottom edge (climbIn); with neither, he walks in from a side edge along a ledge in view; with no way at all he stays
// where he is, off-screen, until the visitor scrolls back or a way opens. Never a teleport into view, never a respawn.
const crossesCard = (x, y0, y1) => cards.some(q => q.r > x - HALF_W * 1.7 && q.l < x + HALF_W * 1.7 && q.b > y0 && q.t < y1 - 2);
function fallBehind(x, y0, y1) { if (st.z === 0 && crossesCard(x, y0, y1)) { st.z = -1; st.backUntil = t + 1.5 + Math.random() * 2; } }
// What his hands are on while he climbs (owner 11-20: he climbed on black space). null: nothing there, so he lets go instead of playing the climb.
const holds = C => { if (C.wait) return 'pack';   // born: waiting above the view, out of sight, for the pack (the rope) to load
  if (C.rope) { const R = ENV.__pack && ENV.__pack.rope; return R && R.out ? 'rope' : null; }
  if (C.down) return ALT || (C.up && C.f.vis && Math.min(Math.abs(C.x0 - C.f.x1), Math.abs(C.x0 - C.f.x2)) <= HALF_W + 8) ? 'side' : null;   // a box's own side, one you can see
  return C.hx >= C.f.x1 && C.hx <= C.f.x2 && (!C.f.runs || standInk(C.f, C.hx)) && (!INKM || C.f.fr || INKM.supportTop(pgx(C.hx - HALF_W * 0.6), pgx(C.hx + HALF_W * 0.6), pgy(footY(C.f, C.hx)) - 1, pgy(footY(C.f, C.hx)) + 1.5) !== null) ? 'ledge' : null; };   // up: his hands on the ledge's top, inside its ends, on its ink (ink.js)
// Off the screen's bottom edge: the nearest ledge in view above him he can get onto, a leap up (UP) or a visible box's side (the walk climbs it).
function edgeWay() {
  let best = null;
  for (const q of floors) { if (q.ground || q.screen || (avoid.get(q) || 0) > t || q.y > st.y - 8 || q.y < O.y + CFG.size * 0.6 || q.x2 - q.x1 < 2 * HALF_W + 8) continue;
    const reach = st.y - q.y <= UP, side = !reach && q.vis && q.y + (q.bh || 0) >= st.y - CFG.size * 1.2; if (!reach && !side) continue;
    const x = Math.max(q.x1 + HALF_W + 6, Math.min(q.x2 - HALF_W - 6, st.x)); if (x < O.x + HALF_W || x > O.x + innerWidth - HALF_W || !clear(x, q.y, CFG.size + 4)) continue;
    const d = Math.abs(x - st.x) + (reach ? 0 : 400); if (!best || d < best.d) best = { q, x, d }; }
  return best; }
function offEdge() { const w = edgeWay(); if (!w) return false; goTo(w.q, w.x, { auto: 1, mind: 'off the edge' }); return true; }
const firm = (f, x) => standInk(f, x) && inkFloorOK(f, x);   // a way in ends on ink that holds him: a ledge picked by its box let him walk or climb in and drop straight out of the picture again
function climbDown() {   // a ledge in view whose end is a card's side with a clear line down to it from the top edge
  if (ALT && O.y < 0) return false;   // the top of his realm is in view: nothing above it to come down from
  const c = [];
  for (const f of floors) if (!f.ground && !f.screen && f.y > O.y + CFG.size * 1.6 && f.y < O.y + innerHeight * 0.75 && f.x2 - f.x1 > 2 * HALF_W + 24)
    for (const x of [f.x1 + HALF_W, f.x2 - HALF_W]) if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && !crossesCard(x, O.y - CFG.size, f.y - CFG.size * 1.1) && firm(f, x)) c.push({ f, x });
  const R = !ALT && ENV.__pack && ENV.__pack.rope;
  if (!c.length && R) for (const free of [true, false]) {   // no ledge end with a clear line: on a rope any spot he can stand on will do (first clear of the cards, else hanging in front of one)
    for (const f of floors) if (!f.ground && !f.screen && f.y > O.y + CFG.size * 1.6 && f.y < O.y + innerHeight * 0.85 && f.x2 - f.x1 > 2 * HALF_W)
      for (let x = f.x1 + HALF_W; x <= f.x2 - HALF_W; x += HALF_W) if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && !(free && crossesCard(x, O.y - CFG.size, f.y - CFG.size * 1.1)) && firm(f, x)) c.push({ f, x });
    if (c.length) break; }
  if (!c.length && R) { const fs = { y: O.y + innerHeight - 30, x1: 0, x2: docW(), el: document.body, screen: true, support: true };   // a view with no ledge he fits on at all: he stays on the rope, in the view for as long as the visitor is (the screen's edge is no ink: he went down to it, fell through and came down again and again)
    for (const free of [true, false]) { for (let x = O.x + HALF_W * 3; x < O.x + innerWidth - HALF_W * 3; x += HALF_W * 2) if (!(free && crossesCard(x, O.y - CFG.size, fs.y))) c.push({ f: fs, x }); if (c.length) break; } }
  if (!c.length || (!ALT && !R)) return false;   // Hugo: the rope is what he holds coming down; no pack yet, no climb (never hand over hand on air)
  const p = c[(Math.random() * c.length) | 0];
  st.goal = null; st.route = null; st.floor = null; st.air = false; st.hop = false; st.vx = 0; st.vy = 0; st.dropF = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.x = p.x; st.dir = p.x < O.x + innerWidth / 2 ? 1 : -1; st.lostN = (st.lostN || 0) + 1;
  st.mode = 'climb'; st.climb = { f: p.f, t0: t, down: true, y0: O.y - CFG.size * 0.2, yTo: p.f.y - CFG.size * 0.9, x0: p.x, xTo: null, hang: !!p.f.screen };   // feet first, in over the top edge
  if (R && R.start()) { st.climb.rope = true; st.climb.k = -R.lead; }   // down a rope out of his pack (rope.js), all the way onto the ledge (the old card-side variant kept the side 2 half widths off: his hands held black space)
  (st.downLog || (st.downLog = [])).push({ t, edge: false, rope: !!st.climb.rope });
  return true;
}
function walkInSide() {   // a ledge in view that reaches the screen's side: in from that side, as at birth
  if (ALT && (O.x < -1 || O.x + innerWidth > docW() + 1)) return false;   // his realm does not reach the screen's sides
  const c = []; for (const f of floors) if (f.y > O.y + CFG.size && f.y < O.y + innerHeight * (ALT ? 1 : 0.86) - 10 && !(f.ground && !simple()) && (f.x1 <= O.x + 40 || f.x2 >= O.x + innerWidth - 40) && f.x2 - f.x1 > 160)
    for (let i = 1; i < 12; i++) { const x = f.x1 + (f.x2 - f.x1) * i / 12; if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && onFloor(f, x) && clear(x, f.y, CFG.size + 4)) c.push({ f, x }); }
  if (!c.length) return false;
  let tgt = c[(Math.random() * c.length) | 0];
  if (!ALT) {   // the ledge nearest the middle of the view, a few steps in, with ink all the way from the screen's side (a gap no wider than he is)
    const far = q => Math.abs(q.f.y - O.y - innerHeight * 0.5) / innerHeight + 0.7 * Math.min(q.x - O.x, O.x + innerWidth - q.x) / innerWidth, along = q => { const d = q.x < O.x + innerWidth / 2 ? -1 : 1, e = d < 0 ? O.x : O.x + innerWidth; for (let x = q.x; (e - x) * d > HALF_W * 3; x += d * HALF_W) if (!inkFloorOK(q.f, x)) return false; return firm(q.f, q.x); };
    tgt = c.sort((a, b) => far(a) - far(b)).find(along); if (!tgt) return false; }
  const side = tgt.x < O.x + innerWidth / 2 ? -1 : 1, x0 = side < 0 ? O.x - HALF_W * 1.6 : O.x + innerWidth + HALF_W * 1.6;
  st.goal = null; st.route = null; st.air = false; st.hop = false; st.vx = 0; st.vy = 0; st.dropF = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.lostN = (st.lostN || 0) + 1;
  st.enter = { f: tgt.f, x: tgt.x, x0, t0: t, dur: 1.2 + Math.random() * 0.3, sit: false, again: true };   // a return, not a birth: no ENTERED cue for the dove
  st.floor = tgt.f; st.x = x0; st.y = footY(tgt.f, tgt.x); st.dir = -side; st.mode = 'walk'; st.amt = 0;
  return true;
}
// No ledge reaches the screen's side, but there is footing within a good running jump of it (four and a half of his heights, as far as people jump): he comes in from beyond the edge with one.
function leapIn() {
  const now = performance.now(); if (now - scrolledAt < 700) return false; if (now - scanAt > 80) scan();   // the page has come to rest and is measured as it is now: he lands on what is there
  const c = []; for (const f of floors) { if (f.ground || f.screen || f.fr || f.y < O.y + CFG.size * 1.15 + (barInk ? barInk.h : 0) || f.y > O.y + innerHeight * 0.9 || f.x2 - f.x1 < 2 * HALF_W + 8) continue;
    for (const side of [-1, 1]) { const gap = Math.max(0, side < 0 ? f.x1 - O.x : O.x + innerWidth - f.x2), far = CFG.size * 4.5 - gap; let x = null; for (let d = HALF_W + 1.5 + (gap ? 0 : CFG.size * 0.5); d < far && x == null; d += 3) { const q = side < 0 ? Math.max(f.x1, O.x) + d : Math.min(f.x2, O.x + innerWidth) - d; if (q > f.x1 + HALF_W && q < f.x2 - HALF_W && onFloor(f, q) && firm(f, q) && clear(q, f.y, CFG.size + 4) && !bodyAt(q, footY(f, q))) x = q; }
      if (x != null) c.push({ f, x, side, w: Math.abs(x - (side < 0 ? O.x : O.x + innerWidth)) / CFG.size + Math.abs(f.y - O.y - innerHeight * 0.45) / innerHeight * 3 }); } }
  if (!c.length) return false; const p = c.sort((a, b) => a.w - b.w)[0], x0 = p.side < 0 ? O.x - HALF_W * 1.5 : O.x + innerWidth + HALF_W * 1.5, y = footY(p.f, p.x), D = Math.abs(p.x - x0), room = y - O.y - (barInk ? barInk.h : 0) - CFG.size * 1.05, up = Math.max(CFG.size * 0.16, Math.min(room, CFG.size * 0.3 + D * 0.16)), vy = Math.sqrt(2 * G * up);
  st.goal = null; st.route = null; st.floor = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.lostN = (st.lostN || 0) + 1; st.sitK = 0; st.climb = null; st.amt = 0;
  Object.assign(st, { air: true, hop: true, leap: 1, dropF: p.f, x: x0, y, vy: -vy, vx: (p.x - x0) / (2 * vy / G), dir: -p.side, mode: 'walk' });
  return true;
}
// While the visitor scrolls and he is out of the picture anyway: he is there already where they are going, on a ledge that has not come into view yet. Nobody sees him get there.
function ahead(d) {
  const c = [];
  for (const f of floors) { if (f.ground || f.screen || f.fr || f.x2 - f.x1 < 2 * HALF_W + 8 || (d > 0 ? f.y - CFG.size * 1.3 < O.y + innerHeight || f.y > O.y + innerHeight * 1.7 : f.y > O.y - 6 || f.y < O.y - innerHeight * 0.7)) continue;
    const a = Math.max(f.x1 + HALF_W + 2, O.x + HALF_W), b = Math.min(f.x2 - HALF_W - 2, O.x + innerWidth - HALF_W); for (let k = 0; k < 5 && b > a; k++) { const x = a + (b - a) * Math.random(); if (onFloor(f, x) && firm(f, x) && clear(x, f.y, CFG.size + 4) && !bodyAt(x, footY(f, x))) { c.push({ f, x }); break; } } }
  if (!c.length) return false; c.sort((a, b) => (a.f.y - b.f.y) * d); const p = c[0];   // the first that comes into view: who knows how far they go on
  if (st.relOrder) relEnd('interrupted'); if (st.beh) behEnd(false);
  Object.assign(st, { goal: null, route: null, climb: null, prep: null, enter: null, dropF: null, floor: p.f, air: false, hop: false, x: p.x, y: footY(p.f, p.x), vx: 0, vy: 0, z: 0, zs: 0, peek: false, amt: 0, sitK: 0, mode: 'idle', dir: p.x < O.x + innerWidth / 2 ? 1 : -1, yaw: null, idleUntil: t + 0.5, lostN: (st.lostN || 0) + 1, heldT: t });
  return true;
}
// Back into the visitor's view like a game character (the viewport is the level): by the route graph when a support in view is
// reachable (walk, climb, drop), else the lost case below. Elizabeth's rule: relocate only while unseen, and always enter the frame.
function comeBack() {
  const p = pickPlace(); st.goal = null; st.route = null; st.toView = true;
  if (ALT) { if (p) goTo(p.f, p.x, { toView: 1 }); return; }   // ALT: straight for it from where he is (the planner's waypoints sent him to a ledge end with no way down); his hops, drops and side climbs are in the walk itself
  if (p) { const r = plan(p.f, p.x); if (r && r.length) { st.route = r; if (nextLeg()) return; } }
  st.route = null; if (st.away >= 4.5) lost();   // no route: a relocation only once he has been fully off camera for 4 s
}
// The lost case: in by the edge he is beyond. Below the view: a climb in over the bottom edge onto a support within reach of it.
function climbIn() {
  if (ALT && O.y + innerHeight > docH()) return false;   // the bottom of his realm is in view: nothing below it to climb in from
  const E = O.y + innerHeight - 30, c = [];
  for (const f of floors) if (!f.ground && f.y <= E - CFG.size * 1.2 && f.y >= E - CFG.size * (ALT ? (phone() ? 5 : 3.5) : 2.2) && f.x2 - f.x1 > 2 * HALF_W + 24) for (let i = 1; i < 8; i++) { const x = f.x1 + (f.x2 - f.x1) * i / 8; if (onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && firm(f, x)) c.push({ f, x }); }
  if (!c.length) return false;
  const p = c[(Math.random() * c.length) | 0];
  st.goal = null; st.route = null; st.floor = null; st.air = false; st.hop = false; st.vx = 0; st.vy = 0; st.dropF = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.x = p.x; st.dir = p.x < O.x + innerWidth / 2 ? 1 : -1; st.lostN = (st.lostN || 0) + 1;
  st.mode = 'climb'; st.climb = { f: p.f, t0: t, y0: O.y + innerHeight + CFG.size + 10, x0: p.x, xTo: null, hang: 0.3 + Math.random() * 0.3, pull: 0.75 + Math.random() * 0.35 };
  return true;
}
const lost = () => { if (ALT) return st.entering && ((st.y > O.y + innerHeight ? climbIn() : climbDown()) || walkInSide());   // ALT: only as his entrance into a realm
  const below = st.y > O.y + innerHeight, L = below ? [climbIn, walkInSide, leapIn] : [walkInSide, leapIn, climbIn]; if (t - (st.wayT ?? -1e9) >= 30 && st.wayIn === L[0]) L.reverse();   // from the side he is on, with time to spare not the same way twice. No rope: it fell from above the screen with nobody there, lay in a heap on a line above him while he went on down with nothing in his hands, and each time he could have walked in (owner, and measured on the phone: 12-24)
  for (const w of L) if (w()) { st.wayIn = w; st.wayT = t; return true; } return false; };   // false: no way yet, he stays where he is
function hopUp(vy) { if (!st.floor || st.mode === 'sit' || (st.sitK || 0) > 0.04) return; st.dropF = st.floor; st.air = true; st.hop = true; st.floor = null; st.vx = 0; st.vy = -vy; st.mode = 'walk'; }   // a hop on the spot comes down on the ledge it left, never past it
function applyOrder(o) {
  logAct('rel', o.ex, o.why, { u: o.u, gesture: o.gesture ? o.gesture.name : null });
  if (st.beh) behEnd(false); ENV.MORTAL?.mark?.(WHO, 'rel:' + o.ex, 'bond'); st.relRun = (st.relRun || 0) + 1;   // the bond takes his body: the kernel's move stops, and the order goes on the record
  relClear(); st.relOrder = o; st.spdK = o.spdK || 1; st.crouch = o.crouch || 0;
  const d = ENV.__scion;
  st.relGap = o.goal && d && TRACK.has(o.ex) ? Math.abs(o.goal.x - d.x) : null;
  if (o.pounce) {   // crouch, wiggle, spring: the prep pose is the telegraph
    st.goal = null; st.dir = Math.sign(o.pounce.x - st.x) || st.dir; st.mode = 'prep'; st.amt = 0;
    st.prep = { pounce: o.pounce, t0: t, until: t + ((o.gesture && o.gesture.windup) || 0.3) }; return;
  }
  if (o.goal && relGoal(o, o.goal)) { if (st.mode !== 'walk') { st.mode = 'walk'; restyle(); } return; }
  st.goal = null;   // nowhere he can stand near it (or too high up): he stays put and faces it, with the gesture if there is one, until the order runs out
  if (o.ex === 'protect' && o.gesture) st.dir = o.gesture.side || st.dir;
  else if (!['flee', 'keepaway', 'ignore', 'sulk'].includes(o.ex)) faceDove();
  st.mode = (o.sit || (st.mode === 'sit' && !o.gesture)) && sitRoom(st.x, st.y) ? 'sit' : 'idle';
  st.idleUntil = st.relIdle = t + (o.sit ? relLeft(o) : o.gesture ? (o.gesture.windup || 0) + o.gesture.dur + 0.3 : Math.min(relLeft(o), o.goal ? 8 : 4));   // cannot get there: he watches it a while
}
function relArrive(f) {   // got where the order wanted him
  const o = st.relOrder, d = ENV.__scion; if (!o) return;
  if (o.ex !== 'flee' && o.ex !== 'keepaway') faceDove();
  st.mode = o.sit && sitRoom(st.x, f.y) ? 'sit' : 'idle';
  st.idleUntil = st.relIdle = t + (o.sit ? relLeft(o) : o.gesture ? (o.gesture.windup || 0) + o.gesture.dur + 0.3 : 0.6 + Math.random());
  const dd = d ? Math.hypot(d.x - st.x, d.y - st.y) : 1e9;
  if (!o.gesture && !o.sit) relEnd('ok', { won: o.ex === 'displace' && dd > 50, stayed: dd < CFG.size * 2 });
}
// Eating: the food's pull (REL.eat: hunger curve x advert x possession) against whatever REL has him doing, with a 1.3x
// commitment to the current one. He walks to food on a floor, leans in and takes 25-35% bites; food in his own hand he eats there.
const goTo = (f, x, extra) => { st.goal = { f, x: Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, x)), until: t + 12 + Math.abs(x - st.x) / Math.max(8, walkSpeed() * 0.45), ...extra }; if (st.mode !== 'walk') { st.mode = 'walk'; restyle(); } };
function foodBite(id) {
  const R = ENV.REL, it = R && R.food(id), F = st.food; if (!it || !F) return;
  const reach = it.st === 'held' || (Math.abs(it.x - st.x) < HALF_W + CFG.size * 0.35 && Math.abs(it.y - st.y) < 10);
  if (reach) { R.bite(WHO, id, 0.25 + 0.1 * Math.random()); F.miss = 0; R.spend(WHO, 0.001); if (F.forced && !R.food(id)) st.food = null; }
  else if (++F.miss >= 3) { R.foodBlock(WHO, id, 20); st.food = null; }   // three misses: not that one, not now
}
function forage(f) {
  const R = ENV.REL, E = R.eat(WHO), F = st.food;
  if (F) {
    const it = R.food(F.id);
    if (!it || (!F.forced && (!E || (E.item.id !== F.id && !(gest && gest.food))))) { st.food = null; if (st.goal && st.goal.food) st.goal = null; return false; }   // full, or it is gone
    const unseen = st.y - O.y > innerHeight + 60 || st.y - O.y < -CFG.size - 40;   // off screen frame() skips his gestures: he still eats, just unanimated
    if (unseen && t > (F.at || 0)) { F.at = t + 1.4; if (it.st === 'held' || (Math.abs(it.x - st.x) < HALF_W + CFG.size * 0.35 && Math.abs(it.y - st.y) < 10)) { foodBite(F.id); return true; } }
    if (it.st === 'held') { if (!gest || !gest.food) { st.mode = 'idle'; st.idleUntil = t + 1.6; gest = { name: 'eat', t0: t, dur: 1.5, side: st.dir, amp: 1, f: 1, food: F.id }; } return true; }
    if (st.goal && st.goal.food) return true;   // on his way
    if (Math.abs(it.x - st.x) < HALF_W + CFG.size * 0.35 && Math.abs(it.y - st.y) < 10) {
      if (!gest || !gest.food) { st.dir = Math.sign(it.x - st.x) || st.dir; st.mode = 'idle'; st.idleUntil = t + 1.5; gest = { name: 'forage', t0: t, dur: 1.4, side: st.dir, amp: 1, f: 1, food: F.id }; }
      return true;
    }
    const g = floorNear(it.x, it.y - 1);
    if (!g || Math.abs(g.f.y - it.y) > 10 || ++F.tries > 3) { R.foodBlock(WHO, F.id, 20); st.food = null; return false; }   // retry up to three walks, then let it be
    goTo(g.f, it.x - (Math.sign(it.x - st.x) || 1) * HALF_W * 0.6, { food: F.id }); return true;
  }
  if (!E || st.held || st.air || st.relBusy || st.dead) return false;
  if (E.u < Math.max(0.12, 1.3 * (st.relOrder ? st.relOrder.u || 0 : 0))) return false;
  if (st.relOrder) relEnd('interrupted');
  st.food = { id: E.item.id, tries: 0, miss: 0 }; ENV.MORTAL?.done(WHO);
  return forage(f);
}
// ---------- his own life between orders (patch 5): a repertoire, chosen with memory by the Mortal Agent kernel ----------
// What he can do is registered once (id, category, utility, duration); the kernel picks with cooldowns, novelty, this visitor's
// persona, commitment and plans (2-4 steps with a purpose), and every execution gets its own speed, size, side and pauses (p).
// RUN[id](p, o, ctx) starts the move and says how it ends: 'goal' (his route/goal resolves), 'gest' (that gesture plays out),
// 'timer' (st.beh.until), or false (cannot, here and now). steps: more RUN-like functions to run in order after the first ends.
const RUN = {};
const gestOf = (name, dur, p, extra) => ({ name, t0: t, dur, side: p.side, amp: p.amp, f: 0.75 + 0.6 * (p.speed - 0.8) / 0.45, beh: 1, ...(extra || {}) });
// World preconditions (owner 2026-12-10: "not thinking about feeding the bird, just doing hardlocked actions, which should never be
// possible"): every act needs its world and a reason. feedWhy: null when feeding can happen now, else why not. The bird here and
// perched within reach, hungry (or on its way to him for food), nothing to eat out already, and the seed bag on him.
function feedWhy(mid) {
  const d = ENV.__scion, R = ENV.REL, P = ENV.__pack;
  if (!d) return 'no dove';
  if (d.mode !== 'perch' || d.held) return 'the dove is not perched';
  if (Math.hypot(d.x - st.x, d.y - st.y) > CFG.size * 2.8 || Math.abs(d.y - st.y) > UP) return 'the dove is out of reach';
  if (mid) return null;   // once the bag is out only the bird leaving stops it (the food it shook out is the point)
  const S = R && R._state && R._state(), asking = !!(S && S.cur && S.cur.dove && ['scrounge', 'approach', 'follow'].includes(S.cur.dove.ex));
  if (!R || !R.needs || !(R.needs('dove').hunger > 0.3 || asking)) return 'the dove is not hungry';
  if ((R.foods || []).some(it => it.st !== 'gone' && (it.main || it.st === 'held'))) return 'food is already out';
  if (!P || (P.rope && P.rope.out)) return 'no seed bag on him';
  return null;
}
// Something solid right beside him to lean on (a letter or a box side at his hip): the side it is on, or 0.
const leanSide = () => { const f = st.floor; if (!f || st.mode === 'sit') return 0; for (const s of [-st.dir, st.dir]) if (clear(st.x, f.y, CFG.size + 4) && !clear(st.x + s * 2 * HALF_W, f.y, CFG.size * 0.8)) return s; return 0; };
// Every act he starts, with its reason and the world it was chosen in (window.__hugo.actLog; REL keeps its own as REL.actLog).
st.actLog = st.actLog || [];
function logAct(src, id, why, extra) {
  const d = ENV.__scion, R = ENV.REL, P = ENV.__pack, L = st.actLog || (st.actLog = []);
  L.push({ t: +t.toFixed(2), src, id, why: why || null, pre: { dove: d ? { mode: d.mode, dist: Math.round(Math.hypot(d.x - st.x, d.y - st.y)), dy: Math.round(d.y - st.y) } : null,
    hunger: R && R.needs ? +R.needs('dove').hunger.toFixed(2) : null, seed: !!(P && !(P.rope && P.rope.out)), holding: P ? P.holding || null : null,
    food: R && R.foods ? R.foods.filter(it => it.st !== 'gone').length : 0, mode: st.mode }, ...(extra || {}) });
  if (L.length > 400) L.shift();
}
const feedPull = () => { const R = ENV.REL, h = R && R.needs ? R.needs('dove').hunger : 0; return h > 0.3 && !(R.foods || []).some(it => it.main && it.st !== 'gone') ? 0.3 + 0.9 * h : 0; };   // the bird's hunger, with no meal on the page (REL takes one fresh item at a time)
const standGest = (name, dur, p, extra) => { if (PIN() && st.mode === 'sit') extra = { ...extra, sit: 1 }; if (ALT && !(extra && extra.sit) && st.floor && !clear(st.x, st.floor.y, CFG.size + 4)) return false; if (st.mode === 'sit' && !(extra && extra.sit) && st.floor && !clear(st.x, st.floor.y, CFG.size + 4)) return false; if (st.mode === 'sit' && !(extra && extra.sit)) st.mode = 'idle'; if (st.mode !== 'sit') st.mode = 'idle'; st.amt = 0; st.goal = null; st.idleUntil = t + dur + 0.2; const g0 = gestOf(name, dur, p, extra); if ((st.sitK || 0) > 0.04 && !(extra && extra.sit)) { gest = null; st.pendGest = { ...g0, any: true }; st.idleUntil += 0.8; } else gest = g0; return 'gest'; };   // from a seat: up first, then the act
const sitGest = (name, dur, p) => { if (!st.floor || !sitRoom(st.x, st.floor.y) || (ALT && !PIN() && t - (st.sitAt ?? -1e9) < 60)) return false; if (ALT) st.sitAt = t; st.goal = null; st.mode = 'sit'; st.idleUntil = t + dur + 0.5; st.pendGest = { ...gestOf(name, dur, p), any: false }; return 'gest'; };
const endX = (f, side) => (side > 0 ? f.x2 - HALF_W - 3 : f.x1 + HALF_W + 3);   // the end of his ledge on that side
const walkOn = (f, x, p, extra) => { if (!f || !pass(x, f.y, CFG.size + 4)) return false; st.spdK = p.speed * ((extra && extra.run) || 1); goTo(f, x, { auto: 1, ...(extra || {}) }); return 'goal'; };
const toPlace = (q, p, extra) => { if (!q) return false; let r = plan(q.f, q.x, q.z || 0); if (r && !r.length) r = null; if (!r && leapTo(q.f, q.x)) return grab(q.f, q.x, p); st.spdK = p.speed * ((extra && extra.run) || 1); if (r) { st.route = r; nextLeg(); } else if (!routeTo(q.f, q.x, { auto: 1 }, q.z || 0)) return false; return 'goal'; };
const drawPlace = (n, pick) => { let p = null, r = null; for (let i = 0; i < n && !r; i++) { const q = pick(); if (!q) break; p = p || q; if ((r = plan(q.f, q.x, q.z || 0)) && !r.length) r = null; if (r) p = q; } return p; };   // up to n draws, the first the graph has a way to wins
const headingEl = title => title ? [...document.querySelectorAll('h1,h2,h3')].find(h => h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) === title && h.getClientRects().length) : null;
const underEl = el => { if (!el) return null; const r = el.getBoundingClientRect(); return floorNear(r.left + O.x + Math.min(r.width, 300) / 2, r.top + O.y); };
const planPick = (o, ctx) => { if (o && o.plan && o.step === 0 && o.plan.pick) st.planTarget = o.plan.pick(ctx) || null; return o && o.plan ? st.planTarget : null; };
const cursorPt = () => (pointer.in ? { x: pointer.cx + O.x, y: pointer.cy + O.y, what: 'cursor' } : st.tapAt && t - st.tapAt.t < 20 ? { x: st.tapAt.x, y: st.tapAt.y, what: 'touch' } : { x: O.x + innerWidth / 2, y: O.y + innerHeight * 0.85, what: 'visitor' });
const lookAt = (pt, dur) => { if (!pt) return; st.interest = pt; st.glance = { x: pt.x, y: pt.y, until: t + dur, what: pt.what, you: pt.you }; st.face = Math.abs(pt.x - st.x) > 6 && !st.goal ? { d: Math.sign(pt.x - st.x), at: t + 0.25 } : null; };   // his eyes and head go to it at once, his body a moment later and only if he stays: on his way it keeps to the way (waiting for somebody behind him he was turned to them and back to his goal every frame; setting off the other way he turned to the thing and back again: 12-24)
const youPt = o => { const V = window.__visitor, m = V && performance.now() / 1000 - V.at < 12 ? mine(V) : null; return m ? { ...m, what: 'touch' } : { x: st.x, y: st.y - CFG.size * 0.8, what: 'you', you: 1 }; };   // where the visitor is: at their finger, else in front of the page
const dovePt = () => { const d = ENV.__scion; return d ? { x: d.x, y: d.y - 10, what: 'dove' } : null; };
const REACH = () => CFG.size * 3.5;   // a leap from the screen's edge: up to 3.5 bodies (the climb tween carries him; the hang and pull-up sell it)
const ledgesAbove = () => floors.filter(q => q !== st.floor && !q.ground && !q.screen && q.y < st.y - 8 && q.y >= st.y - REACH() && q.y > O.y + 20 && q.x2 - q.x1 > 2 * HALF_W + 16);
const onLedgeX = q => Math.max(q.x1 + HALF_W + 6, Math.min(q.x2 - HALF_W - 6, st.x));
const overMe = () => ledgesAbove().filter(q => st.x > q.x1 + HALF_W - 1 && st.x < q.x2 - HALF_W + 1 && clear(onLedgeX(q), q.y, CFG.size + 4)).sort((a, b) => b.y - a.y)[0] || null;   // the lowest ledge passing right over him
const leapTo = (f, x) => !!st.floor && f !== st.floor && !f.ground && !f.screen && st.y - f.y > 8 && st.y - f.y <= REACH() && Math.abs(x - st.x) <= CFG.size * 2 && clear(x, f.y, CFG.size + 4);   // a ledge beside him he can only spring onto (walled in between words and boxes there is no way to walk)
const grab = (q, x, p) => { if (!q || !clear(x, q.y, CFG.size + 4)) return false; st.goal = null; st.route = null; st.dir = Math.sign(x - st.x) || st.dir; st.mode = 'prep'; st.amt = 0; st.prep = { f: q, dh: st.y - q.y, until: t + 0.12 + 0.12 * p.durK, climb: true, over: x }; return 'goal'; };
const mine = q => (q ? { x: q.x - scrollX + O.x, y: q.y - scrollY + O.y } : null);   // page px -> his coordinates
// a place beside someone with room for both, the nearer side first (k: how far, in footprints)
const beside = (id, k) => { const b = otherPt(id); if (!b) return null; const R = (b.r || 0) + FOOTR, s0 = Math.sign(st.x - b.x) || -st.dir;
  for (const s of [s0, -s0]) for (const q of floors) { if (q.ground || Math.abs(q.y - b.y) > CFG.size * 0.5 || b.x < q.x1 - R || b.x > q.x2 + R) continue; const x = freeSpot(q, b.x + s * R * k, s, CFG.size * 1.5); if (x == null) continue; if (q !== st.floor) { const r = plan(q, x); if (!(r && r.length)) continue; } return { f: q, x, b, s }; } return null; };   // on another ledge: only one he has a way to
const near = beside, reachMemo = {}; ENV.__reaches = id => { const m = reachMemo[id]; if (m && t - m.t < 2) return m.ok; const ok = !!st.floor && !st.air && !!beside(id, 1.3); reachMemo[id] = { t, ok }; return ok; };   // can he get to them at all (his mind asks before it wants to)
// What there is for him in view: places he can stand and really get to, each with what it is (his mind chooses among them, cast/cast_mind.src.js).
// How far he can go on foot along the ledge he is on, left and right (his mind asks before it wants to stroll or step aside: a third of all strolls failed the moment they began, on a
// ledge one letter wide, and he stood there wishing for the next one: 12-24)
const roomMemo = { at: -9, x: 0, f: null, L: 0, R: 0 }; ENV.__room = () => { const f = st.floor, z = CFG.size; if (!f || st.air) return roomMemo; if (t - roomMemo.at < 1.5 && roomMemo.f === f && Math.abs(st.x - roomMemo.x) < z * 0.3) return roomMemo;
  const far = s => { for (const k of [2.4, 1.6, 1, 0.55]) { const x = freeSpot(f, st.x + s * k * z, -s, 0.4 * z); if (x != null && (x - st.x) * s > 0.35 * z) return (x - st.x) * s; } return 0; };
  Object.assign(roomMemo, { at: t, x: st.x, f, L: far(-1), R: far(1) }); return roomMemo; };
let placeMemo = { at: -9, f: null, L: [] }; const wayMemo = new Map();
ENV.__rescan = () => { dirty = true; scanAt = 0; };
ENV.__places = () => { const M0 = window.__castMinds?.[WHO]; if (M0 && !M0.room) M0.room = ENV.__room; const cur = st.floor; if (!cur || st.air || st.held || (ALT && !host)) return placeMemo.L; if (t - placeMemo.at < 2.5 && placeMemo.f === cur) return placeMemo.L;
  const lone = ALT && cur.ground && !floors.some(c => c !== cur && !c.ground && cur.y - c.y > 8 && cur.y - c.y <= UP), L = [], left = O.x + HALF_W * 1.2, right = O.x + innerWidth - HALF_W * 1.2, count = new Map();
  for (const f of floors) { if (f.screen || (f.ground && !simple() && f !== cur) || f.y < O.y + CFG.size * 0.9 || f.y > O.y + innerHeight - 12 || f.x2 - f.x1 < 2 * HALF_W || (avoid.get(f) || 0) > t) continue;
    const a = Math.max(left, f.x1 + HALF_W + 1), b = Math.min(right, f.x2 - HALF_W - 1); if (b < a) continue; const n = Math.max(1, Math.min(9, Math.round((b - a) / (CFG.size * (f.text ? 0.45 : 1.1))))), S = [];
    for (let i = 0; i <= n; i++) { const x0 = a + (b - a) * i / n; let x = null; for (let d = 0; d <= (b - a) / n / 2 + 1 && x == null; d += 2) for (const q of [x0 + d, x0 - d]) if (q >= a - 0.5 && q <= b + 0.5 && standInk(f, q) && clear(q, f.y, CFG.size + 4)) { x = q; break; } if (x != null && !S.some(q => Math.abs(q - x) < CFG.size * 0.25)) S.push(x); }
    if (!S.length) continue;
    if (f !== cur) { const k = (cur.el ? count.get(cur.el) ?? (count.set(cur.el, count.size), count.get(cur.el)) : 0) + '>' + Math.round(f.y) + ':' + Math.round(f.x1) + '<' + Math.round(cur.y) + ':' + Math.round(cur.x1), m = wayMemo.get(k); let ok = m && t - m.t < 12 ? m.ok : null; if (ok === null) { const r = lone ? [1] : plan(f, S[S.length >> 1]); ok = !!(r && r.length); wayMemo.set(k, { ok, t }); if (wayMemo.size > 60) wayMemo.clear(); } if (!ok) continue; }
    const nm = (f.text ? (f.el.textContent || '') : f.el.id || f.el.className || f.el.tagName || '').toString().replace(/\s+/g, ' ').trim().slice(0, 24) || 'edge';
    S.forEach((x, i) => { const y = footY(f, x); L.push({ k: nm + '@' + Math.round(f.y / 20) + '.' + i, name: nm, x: pageX(x), y: y - O.y + scrollY, kind: f.name || !(f.text || f.own || f.box) ? 'floor' : 'thing', up: f !== cur && f.y < cur.y - 8, down: f !== cur && f.y > cur.y + 8, end: i === 0 || i === S.length - 1 }); }); }
  if (!L.some(q => q.up || q.down)) for (const f of floors) { if (f === cur) continue;   // walled in, or a ledge no way leads off (the long line under the hero): whatever ledge he can spring onto from here
    const x = Math.max(f.x1 + HALF_W + 2, Math.min(f.x2 - HALF_W - 2, st.x)); if (f.x2 - f.x1 > 2 * HALF_W + 4 && leapTo(f, x)) L.push({ k: 'leap@' + Math.round(f.y / 20) + '.' + Math.round(f.x1 / 40), name: 'a way out', x: pageX(x), y: footY(f, x) - O.y + scrollY, kind: 'thing', up: true, end: false }); }
  placeMemo = { at: t, f: cur, L }; return L; };
// one of those places as it is now (his ledges are measured again and again): its ledge, and the free spot nearest it
const placeOf = X => { const m = mine(X), a = m && floors.filter(f => m.x >= f.x1 - 2 && m.x <= f.x2 + 2 && Math.abs(footY(f, m.x) - m.y) < 8).sort((u, v) => Math.abs(footY(u, m.x) - m.y) - Math.abs(footY(v, m.x) - m.y))[0]; if (!a) return m && floorNear(m.x, m.y); const x = freeSpot(a, m.x, 0, CFG.size * 1.2); return x == null ? null : { f: a, x }; };
Object.assign(RUN, {
  // --- acts a mind outside the kernel names, with their target in o.x (cast/cast_mind.src.js: the brain's choice) ---
  go_spot: (p, o) => { const m = mine(o.x), q = placeOf(o.x), from = { x: st.x, y: st.y - CFG.size * 0.5, what: 'where he came from' }; if (!q || (q.f === st.floor && Math.abs(q.x - st.x) < 12)) return false;
    const k = toPlace({ f: q.f, x: q.x, z: 0 }, p, o.x.run ? { run: 1.7 } : null); if (k) st.beh.steps = [() => { if (o.x.up) lookAt(from, 0.9); else lookAt({ x: m.x + st.dir * CFG.size * (o.x.end ? 0.6 : 0.3), y: m.y + (o.x.end ? CFG.size : 10), what: o.x.name || 'this' }, 1.6); return standGest(o.x.up ? 'hips' : 'peer', 0.9 + 0.6 * p.durK, p); }]; return k; },   // there: he looks at what he came for, over the end or down at it
  // a thing on the page he wants to know about: to it, then down to it with eyes and hand
  inspect_spot: (p, o) => { const m = mine(o.x), q = placeOf(o.x); if (!q) return false;
    const see = () => { lookAt({ x: m.x + st.dir * CFG.size * 0.25, y: m.y + 12, what: o.x.name || 'this' }, 2 + p.durK); return standGest(Math.random() < 0.5 ? 'curious' : 'peer', 1.4 + 1.2 * p.durK, p); }, foot = () => standGest('tap', 0.9 + 0.8 * p.durK, p);
    const S = Math.random() < 0.6 ? [see, foot] : [see]; if (q.f === st.floor && Math.abs(q.x - st.x) < 12) { const a = S.shift(); st.beh.steps = S; return a(); } const k = toPlace({ f: q.f, x: q.x, z: 0 }, p); if (k) st.beh.steps = S; return k; },
  // the end of a ledge, legs over it
  edge_sit: (p, o) => { const q = placeOf(o.x); if (!q) return false; const s = () => RUN.sit_here(p, o) || standGest('peer', 1.6, p); if (q.f === st.floor && Math.abs(q.x - st.x) < 12) return s(); const k = toPlace({ f: q.f, x: q.x, z: 0 }, p); if (k) st.beh.steps = [s]; return k; },
  // someone wants to get by and there is no room behind him: he goes round them to their other side
  make_room: (p, o) => { const b = otherPt(o.x.id), f = st.floor; if (!b || !f) return false; const s = Math.sign(b.x - st.x) || 1, x = freeSpot(f, b.x + s * ((b.r || 0) + FOOTR) * 1.5, s, CFG.size * 3); return x != null ? walkOn(f, x, p) : false; },
  stroll: p => { const f = st.floor; if (!f) return false;
    { const q = ATT.on && ATT.L.find(a => a.id === ATT.on), s = q ? Math.sign(q.x - st.x) || 1 : 1, sz = CFG.size;   // something holds his eyes: he goes nearer to it and has a look (a walk to nowhere told nobody what he was after)
      if (q && ['hugo', 'ricky', 'zion', 'void', 'dove', 'touch'].includes(q.id) && Math.abs(q.x - st.x) > sz * 1.7) { const x = freeSpot(f, Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, q.x - s * sz * 1.2)), -s, sz * 0.8);
        if (x != null && (x - st.x) * s > sz * 0.4) { const see = k => { const b = ATT.L.find(a => a.id === q.id); if (b) lookAt({ x: b.x, y: b.y, what: b.id }, k); }; see(2); const k = walkOn(f, x, p); if (k) st.beh.steps = [() => { see(2.5); return standGest('curious', 1.1 + 0.7 * p.durK, p); }]; return k; } } }
    { const r = ENV.__room(), s = r.L && r.R ? (st.dir > 0 ? r.R > r.L * 0.6 : r.L <= r.R * 0.6) ? 1 : -1 : r.R ? 1 : r.L ? -1 : 0, x = s && freeSpot(f, st.x + s * (s > 0 ? r.R : r.L) * (0.5 + 0.5 * p.amp), -s, CFG.size); if (x != null && x !== 0 && Math.abs(x - st.x) > CFG.size * 0.25) return walkOn(f, x, p); }   // on the way he faces, unless there is hardly any of it left
    for (const s of [st.dir * (Math.random() < 0.8 ? 1 : -1), 0]) { const d = CFG.size * (0.9 + 1.8 * Math.random()), dir = s || p.side, x = freeSpot(f, st.x + dir * d, -dir, d * 0.7) ?? freeSpot(f, st.x - dir * d, dir, d * 0.7); if (x != null && Math.abs(x - st.x) > CFG.size * 0.25) return walkOn(f, x, p); } return false; },
  go_peer: (p, o) => { const q = beside(o.x.id, 1.25 + 0.5 * p.amp * Math.random()) || beside(o.x.id, 1.25); if (!q) return false; const face = () => { const b = otherPt(o.x.id); if (b) lookAt({ x: b.x, y: b.y - (b.headH || CFG.size) * 0.8, what: o.x.id }, 2.5); return standGest(Math.random() < 0.5 ? 'curious' : 'weight', 1.4 + p.durK, p); };
    if (q.f === st.floor && Math.abs(q.x - st.x) < CFG.size * 0.3) return face(); const k = toPlace({ f: q.f, x: q.x, z: 0 }, p); if (k) st.beh.steps = [face]; return k; },
  // a hello and a look are his own acts from start to end (they went through the mind's old entry, which ends whatever he is doing: every one of them
  // counted as failed, his brain learned that a greeting never works, and he stood 3 to 6 s without a wish: 12-24)
  greet_peer: (p, o) => { const b = otherPt(o.x.id); if (!b) return false; const sit = st.mode === 'sit', far = Math.abs(b.x - st.x) > CFG.size * 2.5, G = window.__greetGate || (window.__greetGate = { t: -9e9, form: null }), now = performance.now();
    const L = (sit ? ['curious', 'mimicBob', 'weight'] : far ? ['wave', 'lookup', 'curious'] : p.amp > 0.75 ? ['wave', 'mimicBob', 'curious', 'bow'] : ['mimicBob', 'curious', 'weight']).filter(n => n !== st.lastGreet && !(n === G.form && now - G.t < 4000)), name = L[(Math.random() * L.length) | 0] || 'curious';
    st.lastGreet = name; G.form = name; G.t = now; const dur = 1 + 0.6 * p.durK + 0.6 * Math.random(); lookAt({ x: b.x, y: b.y - (b.headH || CFG.size) * 0.8, what: o.x.id }, dur + 0.4); return standGest(name, dur, p, sit ? { sit: 1 } : null); },
  look_peer: (p, o) => { const b = otherPt(o.x.id); if (!b) return false; const dur = 0.9 + 0.8 * p.durK; lookAt({ x: b.x, y: b.y - (b.headH || CFG.size) * 0.8, what: o.x.id }, dur + 0.3); return standGest(Math.random() < 0.6 ? 'curious' : 'weight', dur, p, st.mode === 'sit' ? { sit: 1 } : null); },
  sit_here: (p, o) => { const f = st.floor; if (!f || f.ground || f.screen) return false; const dur = o.x.dur, sd = {}, sit = () => { if (!st.floor || (st.mode !== 'sit' && !seatHolds(st.floor, st.x, sd.d)) || bodyAt(st.x, st.y, 0)) return false; if (sd.d) st.sitDir = st.dir = sd.d; st.goal = null; st.amt = 0; st.mode = 'sit'; st.sitAt = t; st.idleUntil = t + dur; st.beh.until = t + dur; return 'timer'; };
    if (st.mode === 'sit') return sit(); let x = null; for (let d = 0; d < CFG.size * 4 && x == null; d += 2) for (const q of [st.x + d, st.x - d]) if (q > f.x1 + HALF_W * 0.6 && q < f.x2 - HALF_W * 0.6 && !bodyAt(q, st.y, CFG.size * 0.15) && clear(q, f.y, SIT_H + 4) && (sd.d = SIDEWAYS ? [st.dir, -st.dir].find(e => seatHolds(f, q, e)) : seatHolds(f, q) ? st.dir : 0)) { x = q; break; }
    if (x == null) return false; if (Math.abs(x - st.x) < 2) return sit(); const k = walkOn(f, x, p, { tol: 1.5 }); if (k) st.beh.steps = [sit]; return k; },
  sit_with: (p, o) => { const q = beside(o.x.id, 1.3); if (!q) return false; const s = () => RUN.sit_here(p, o); if (q.f === st.floor && Math.abs(q.x - st.x) < CFG.size * 0.4) return s(); const k = toPlace({ f: q.f, x: q.x, z: 0 }, p); if (k) st.beh.steps = [s]; return k; },
  play_peer: (p, o) => { const b = otherPt(o.x.id); if (!b) return false; const beside = (id, k) => near(id, k) || near(id, 1.25); const hopp = () => { const c = otherPt(o.x.id); if (c) lookAt({ x: c.x, y: c.y - CFG.size * 0.7, what: o.x.id }, 2); if (st.mode === 'sit' || !st.floor) return false; hopUp(130 + 120 * p.amp * Math.random()); st.beh.until = t + 0.9; return 'timer'; }, dance = () => standGest('dance', 2.5 + 2 * p.durK, p);
    const dash = () => { const c = otherPt(o.x.id), f = st.floor; if (!c || !f || st.mode === 'sit') return false; const s = Math.sign(st.x - c.x) || -st.dir, d = CFG.size * (1.8 + 2.4 * Math.random()), room = s > 0 ? f.x2 - st.x : st.x - f.x1, e = room > CFG.size * 1.2 ? s : -s, x = freeSpot(f, st.x + e * d, -e, d * 0.8); if (x == null || Math.abs(x - st.x) < CFG.size * 0.8) return hopp(); const k = walkOn(f, x, p, { run: 1.9 }); if (k) lookAt({ x: c.x, y: c.y - CFG.size * 0.7, what: o.x.id }, 1.2); return k; };   // tagged: off he runs, the other one's own wish to play decides whether there is a chase
    const q = beside(o.x.id, 1.5); if (!q) return false; const S = Math.random() < 0.35 + 0.5 * p.amp ? [hopp, dash, hopp] : Math.random() < 0.6 ? [hopp, dance] : [dance]; if (q.f === st.floor && Math.abs(q.x - st.x) < CFG.size * 0.4) { if (st.mode === 'sit') { st.mode = 'idle'; st.idleUntil = t + 0.7; st.beh.until = t + 0.75; st.beh.steps = S; return 'timer'; } const a = S.shift(); st.beh.steps = S; return a(); } const k = toPlace({ f: q.f, x: q.x, z: 0 }, p, { run: 1.25 }); if (k) st.beh.steps = S; return k; },
  leave_peer: (p, o) => { const b = otherPt(o.x.id), f = st.floor; if (!b || !f) return false; const s = Math.sign(st.x - b.x) || st.dir, d = CFG.size * (1.6 + 1.6 * p.amp), x = freeSpot(f, st.x + s * d, -s, d * 0.8); return x != null && Math.abs(x - st.x) > CFG.size * 0.3 ? walkOn(f, x, p) : false; },
  // --- the visitor (cast/cast_mind.src.js: where they touched, or, no touch lately, whoever sits in front of the page) ---
  look_you: (p, o) => { const dur = 0.9 + 0.8 * p.durK; lookAt(youPt(o), dur + 0.3); return standGest('curious', dur, p, st.mode === 'sit' ? { sit: 1 } : null); },
  greet_you: (p, o) => { const q = youPt(o), dur = 1.3 + 0.6 * p.durK; lookAt(q, dur + 0.4); return standGest(st.mode !== 'sit' && p.amp < 0.72 ? 'mimicBob' : 'wave', dur, p, st.mode === 'sit' ? { sit: 1 } : null); },   // a weak want is a nod, a strong one a wave
  come_to_you: (p, o) => { const m = mine(o.x), f = st.floor; if (!f || !m) return false; const face = () => { const q = youPt(o); lookAt(q, 2); return standGest('curious', 1.2 + 0.8 * p.durK, p); };
    const q = placeOf(o.x), near = freeSpot(f, Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, m.x)), 0, CFG.size * 3), go = q && q.f !== f ? q : near != null ? { f, x: near } : null; if (!go) return false; if (go.f === f && Math.abs(go.x - st.x) < CFG.size * 0.35) return face();
    const k = toPlace({ f: go.f, x: go.x, z: 0 }, p); if (k) { st.beh.steps = [face]; st.glance = { ...youPt(o), until: t + 1.2 }; } return k; },
  leave_you: (p, o) => { const m = mine(o.x), f = st.floor; if (!f || !m) return false; const s = Math.sign(st.x - m.x) || st.dir, d = CFG.size * (0.9 + p.amp), x = freeSpot(f, st.x + s * d, -s, d * 0.8); if (x == null || Math.abs(x - st.x) < CFG.size * 0.3) return false; const k = walkOn(f, x, p); if (k) st.glance = { ...youPt(o), until: t + 1 }; return k; },
  // --- moves (where he goes comes from the kernel's plan or novelty; speed from p) ---
  walk_to: (p, o, ctx) => { const tg = planPick(o, ctx); if (tg) { const q = underEl(tg.el); if (q) return toPlace({ f: q.f, x: q.x + p.side * 18, z: 0 }, p); const r = tg.el.getBoundingClientRect(), k = toPlace(pickToward(Math.sign(r.top + O.y - st.y) || 1), p); if (k) return k; }   // nowhere to stand at it: a step toward it
    return toPlace(drawPlace(4, pickPlace) || pickToward(st.dir), p); },
  run_to: (p, o, ctx) => { const tg = planPick(o, ctx), q = tg ? underEl(tg.el) : null; return toPlace(q ? { f: q.f, x: q.x, z: 0 } : drawPlace(3, pickPlace), p, { run: 1.8 }); },
  sprint_across: p => { const f = st.floor; if (!f || f.x2 - f.x1 < 2 * HALF_W + 120) return false; const x = endX(f, Math.abs(f.x2 - st.x) > Math.abs(st.x - f.x1) ? 1 : -1); return Math.abs(x - st.x) > 100 ? walkOn(f, x, p, { run: 2.2 }) : false; },
  pace: p => { const f = st.floor, x0 = st.x; if (!f) return false; const x1 = Math.max(f.x1 + HALF_W + 4, Math.min(f.x2 - HALF_W - 4, x0 + p.side * (60 + 70 * p.amp))); if (Math.abs(x1 - x0) < 40 || !walkOn(f, x1, p)) return false;
    st.beh.steps = [() => walkOn(f, x0, p)]; return 'goal'; },
  back_away: (p, o, ctx) => { const f = st.floor; if (!f) return false; const from = o && o.x && o.x.x != null ? o.x : ctx.dove && ctx.dove.dist < 260 ? ctx.dove : cursorPt(), away = -(Math.sign(from.x - st.x) || st.dir);
    const x = Math.max(f.x1 + HALF_W + 4, Math.min(f.x2 - HALF_W - 4, st.x + away * (120 + 100 * p.amp))); if (Math.abs(x - st.x) < 50) return false; const k = walkOn(f, x, p, { run: 0.8 }); if (k) lookAt(from, 2.5); return k; },
  follow_dove: (p, o, ctx) => { const d = ctx.dove; if (!d) return false; const q = floorNear(d.x - p.side * (60 + 40 * p.amp), d.y); if (!q || q.f.y > O.y + innerHeight - 10) return false; return toPlace({ f: q.f, x: q.x, z: 0 }, p); },
  step_down: p => toPlace(pickToward(1), p),
  climb_up: p => toPlace(pickToward(-1), p),
  hang_edge: p => { const q = pickToward(-1); if (!q || st.y - q.f.y < CFG.size * 1.2) return false; st.hangK = 2.5 + 2 * p.amp; st.beh.lookUp = 1; return toPlace(q, p); },   // the climb, with a long hang looking up
  hop: p => { if (!st.floor || st.mode === 'sit') return false; hopUp(200 + 110 * p.amp); st.beh.until = t + 1.3; return 'timer'; },
  trip_recover: p => { const f = st.floor; if (!f) return false; const x = endX(f, p.side); if (Math.abs(x - st.x) < 160 || !walkOn(f, x, p, { run: 2 })) return false; st.beh.tripAt = t + 0.5 + 0.5 * p.durK; return 'goal'; },
  transit: (p, o, ctx) => { if (!ctx.tr) return false; st.spdK = p.speed; st.route = ctx.tr; st.transitAt = t; return nextLeg() ? 'goal' : false; },
  peek_behind: (p, o, ctx) => { if (!ctx.lanesBack || !laneHop(-1)) return false; st.peek = true; st.beh.until = t + 2.5 + 2 * p.durK; return 'timer'; },
  // --- looking ---
  look_around: p => standGest('look', 1.3 + 1.4 * p.durK, p, st.mode === 'sit' ? { sit: 1 } : null),   // seated he looks round from his seat: looking needs no legs
  read_up: p => { const M = ENV.MORTAL, P = ENV.__pack, dur = 2 + 2 * Math.min(1, Math.max(0, p.durK - 0.75) / 0.65);   // he reads it up: the book out of his backpack (backpack.js), 2-4 s, back in
    const said = b => { const s = M.line(WHO, b); if (s) ENV.__hugoSay(s); };   // what he learned is his next line (one per 45 s, never twice)
    if (P && P.take && !P.busy) { const read = M.lookup(WHO); st.mode = 'idle'; st.goal = null; st.amt = 0; st.beh.until = t + dur + 3;
      P.take('book').then(() => new Promise(r => setTimeout(r, dur * 1000))).then(() => P.stow()).catch(() => {}).then(() => read).then(said, () => {}); return 'timer'; }
    M.lookup(WHO).then(said, () => {}); return sitGest('chin', 2.5 + 1.5 * p.durK, p) || standGest('scratch', 2 + p.durK, p); },   // no backpack: chin in hand
  look_visitor: (p, o) => { const pt = (o && o.x) || cursorPt(); lookAt(pt, 3 * p.durK); st.watch = pointer.in ? t + 3 * p.durK : 0; return standGest('curious', 2.5 + 1.5 * p.durK, p); },
  glance_section: (p, o, ctx) => { const el = (o && o.x && o.x.el) || (ctx && ctx.freshEl) || st.secEl, r = el && el.getBoundingClientRect(); if (!r || !r.height) return false;   // a heading to look at, or no glance (never a look at empty air)
    lookAt({ x: r.left + O.x + r.width / 2, y: r.top + O.y, what: 'heading' }, 2); return standGest('look', 2 + p.durK, p); },
  look_scroll: (p, o) => { const up = (o && o.x && o.x.v || st.scrollV || 1) < 0; lookAt({ x: st.x + p.side * 40, y: st.y + (up ? -1 : 1) * CFG.size * 2, what: 'the page' }, 1.6); return standGest('peer', 1.2 + 0.6 * p.durK, p, up ? { name: 'look' } : {}); },
  stare_dove: (p, o, ctx) => (ctx.dove && ctx.dove.dist < CFG.size * 4 ? standGest('stare', 2 + p.durK, p) : false),
  point_project: (p, o, ctx) => { const el = (ctx.hover && ctx.hover.el) || (st.planTarget && st.planTarget.el); if (!el) return false; const r = el.getBoundingClientRect(); lookAt({ x: r.left + O.x + r.width / 2, y: r.top + O.y + Math.min(r.height, 200) / 2, what: 'project' }, 3); return standGest('point', 2.2 + p.durK, p); },
  // --- rest ---
  sit_edge: p => { const f = st.floor; if (!f || f.screen || f.ground) return false; const x = endX(f, p.side); if (!sitRoom(x, f.y)) return false;
    const sit = () => { st.dir = p.side; return sitGest('kick', 4 + 4 * p.durK, p); }; if (Math.abs(x - st.x) < 12) return sit(); if (!walkOn(f, x, p)) return false; st.beh.steps = [sit]; return 'goal'; },
  lie_down: p => sitGest('lie', 5 + 5 * p.durK, p),
  nap: p => sitGest('nap', 7 + 6 * p.durK, p),
  stand_up_slow: p => { if (st.mode !== 'sit' || PIN()) return false; st.mode = 'idle'; st.idleUntil = t + 1.2; st.pendGest = { ...gestOf('stretch', 2.5 + p.durK, p), any: true }; st.beh.until = t + 3 + p.durK; return 'timer'; },
  stretch: p => standGest('stretch', 2 + 1.5 * p.durK, p, st.mode === 'sit' ? { sit: 1 } : null),
  yawn: p => standGest('yawn', 2 + p.durK, p, st.mode === 'sit' ? { sit: 1 } : {}),
  // --- fidgets and small business ---
  scratch: p => standGest('scratch', 1.8 + 1.2 * p.durK, p),
  hips: p => standGest('hips', 2 + 1.5 * p.durK, p),
  cross_arms: p => standGest('cross', 2.5 + 2 * p.durK, p),
  dance: p => standGest('dance', 3.5 + 1.6 * p.durK, p),   // long enough to flow through several moves
  wave: (p, o) => { lookAt((o && o.x) || cursorPt(), 2.5); return standGest('wave', 1.8 + p.durK, p); },
  test_ledge: p => { const f = st.floor; if (!f || f.screen || f.ground) return false; const x = endX(f, p.side); if (Math.abs(x - st.x) > 12 && !walkOn(f, x, p)) return false;
    const peer = () => { st.dir = p.side; return standGest('peer', 1.2 + 0.6 * p.durK, p); }, tap = () => standGest('tap', 1.4 + 0.8 * p.durK, p);
    if (Math.abs(x - st.x) <= 12) { st.beh.steps = [tap]; return peer(); } st.beh.steps = [peer, tap]; return 'goal'; },
  lean_letter: p => { const s = leanSide(); if (!s) return false; st.dir = -s; return standGest('lean', 3 + 2 * p.durK, { ...p, side: -s }); },   // back to the letter or box beside him; nothing there, no lean
  balance_serif: (p, o, ctx) => (ctx.textLedge ? standGest('weight', 2.5 + p.durK, p, { amp: 1.3 * p.amp }) : false),
  kick_crumb: (p, o, ctx) => { const c = ctx.crumb; if (!c) return false; const f = st.floor; if (Math.abs(c.x - st.x) > 24) { if (!f || Math.abs(c.y - f.y) > 12 || !walkOn(f, c.x - (Math.sign(c.x - st.x) || 1) * 22, p)) return false; st.beh.steps = [() => standGest('tap', 1.4, p)]; return 'goal'; } return standGest('tap', 1.4, p); },
  // --- the dove ---
  feed_dove: (p, o, ctx) => (ctx.dove && !feedWhy() ? (lookAt(dovePt(), 2.5), standGest('feed', 7, p, { why: 'the bird is hungry and in reach' })) : false),   // the seed-bag chain (gesture 'feed'): his own choice, the bird hungry and near
  greet_dove: (p, o, ctx) => (ctx.dove && ctx.dove.dist < CFG.size * 5 ? (lookAt(dovePt(), 2.5), standGest('greet', 2.2 + p.durK, p)) : false),
  shoo_dove: (p, o, ctx) => (ctx.dove && ctx.dove.dist < CFG.size * 3.5 ? standGest('shoo', 1.8 + p.durK, p) : false),
  // --- the screen's bottom edge during a scroll: a catch, never a home. Each is a different way off it. ---
  edge_run_climb: p => { const f = st.floor, n = ledgesAbove().map(q => ({ q, x: onLedgeX(q) })).filter(o => clear(o.x, o.q.y, CFG.size + 4) && clear(o.x, f.y, CFG.size + 4)).sort((a, b) => Math.abs(a.x - st.x) - Math.abs(b.x - st.x))[0];
    if (n) { if (Math.abs(n.x - st.x) < CFG.size * 0.5) return grab(n.q, n.x, p); const k = walkOn(f, n.x, p, { run: 1.7 }); if (k) { st.beh.steps = [() => grab(n.q, onLedgeX(n.q), p)]; return k; } }   // run to under the nearest ledge in reach, leap for it
    let q = drawPlace(4, pickPlace); if (q) { const k = toPlace(q, p, { run: 1.6 }); if (k) return k; }   // else a way up by the graph (walk along the edge, climb, stepping stones)
    const L = O.x + HALF_W + 8, Rr = O.x + innerWidth - HALF_W - 8, c = cards.filter(c => c.b > O.y && c.t < O.y + innerHeight - 60).sort((a, b) => Math.abs((a.l + a.r) / 2 - st.x) - Math.abs((b.l + b.r) / 2 - st.x))[0];
    const xs = [c && (c.l + c.r) / 2 + p.side * 40, st.x < O.x + innerWidth / 2 ? Rr - 40 : L + 40, st.x < O.x + innerWidth / 2 ? L + 40 : Rr - 40].filter(x => x != null).map(x => Math.max(L, Math.min(Rr, x)));   // none: run along the edge to under the nearest card, else to the far side, looking up for a way
    for (const x of xs) if (Math.abs(x - st.x) >= 100 && clear(x, f.y, CFG.size + 4)) { lookAt({ x, y: O.y + innerHeight * 0.3, what: 'up there' }, 2); return walkOn(f, x, p, { run: 1.8 }); } return false; },
  edge_jump_grab: p => { const q = overMe(); if (!q) return false; st.hangK = 0.6; return grab(q, Math.max(q.x1 + HALF_W + 6, Math.min(q.x2 - HALF_W - 6, st.x + p.side * 10)), p); },   // a card or heading edge passing over him: a leap, a grab, up and over, quick
  edge_hang_look: p => { const q = overMe(); if (!q || st.y - q.y < CFG.size * 1.2) return false; st.hangK = 3 + 2 * p.amp; return grab(q, onLedgeX(q), p); },   // the same leap, then a long hang looking up at where he is going
  edge_hop_ledge: (p, o, ctx) => { if (ctx.edgeFor < 2) return false; if (!st.floor || st.mode === 'sit') return false; lookAt({ x: st.x + p.side * 30, y: O.y + innerHeight * 0.25, what: 'up there' }, 1.5); hopUp(220 + 90 * p.amp);   // two seconds here already: a hop, a look up, and onto whatever ledge is passing
    st.beh.until = t + 1.1; st.beh.steps = [() => { const q = overMe(); return q ? grab(q, onLedgeX(q), p) : (st.beh.until = t + 0.6, 'timer'); }]; return 'timer'; },
  edge_look_up: p => { lookAt({ x: st.x + p.side * 30, y: O.y + innerHeight * 0.2, what: 'up there' }, 2); return standGest('lookup', 1.2 + 0.8 * p.durK, p); },   // a hand over the eyes, scanning for a way up
  edge_shrug: p => { lookAt(cursorPt(), 2); return standGest('hips', 1.2 + 0.8 * p.durK, p); },   // "well?" to the visitor, hands on his hips
  edge_peer_down: p => { st.dir = p.side; lookAt({ x: st.x + p.side * 30, y: O.y + innerHeight + CFG.size, what: 'down there' }, 1.6); return standGest('peer', 1.1 + 0.7 * p.durK, p); },   // a look down over the bottom of the screen
  edge_wave: p => { lookAt(cursorPt(), 2.2); return standGest('wave', 1.4 + 0.8 * p.durK, p); },   // a wave up at the visitor from the edge
  edge_stretch: p => standGest('stretch', 1.6 + 0.9 * p.durK, p),   // waiting for the page to bring something: a stretch
  edge_tap: p => standGest('tap', 1.2 + 0.8 * p.durK, p),   // a foot tapping at the edge
});
// Utilities: needs x context (0..1); the kernel adds novelty, persona and memory. ctx comes from senseCtx() each decision.
const HUGO_REP = [
  { id: 'walk_to', cat: 'move', dur: 6, move: 1, u: c => 0.3 + 0.6 * c.mo.c },
  { id: 'run_to', cat: 'move', dur: 4, move: 1, u: c => 0.15 + 0.5 * c.mo.c + 0.3 * (c.n.energy > 0.6 ? 1 : 0) },
  { id: 'sprint_across', cat: 'move', dur: 3, move: 1, u: c => (c.longFloor && c.n.energy > 0.5 ? 0.45 : 0) },
  { id: 'pace', cat: 'move', dur: 5, move: 1, u: c => 0.2 + 0.5 * c.mo.e },
  { id: 'back_away', cat: 'move', dur: 3, move: 1, u: c => (c.near || (c.dove && c.dove.dist < 200) ? 0.5 : 0), on: ['cursor_near', 'bump'] },
  { id: 'follow_dove', cat: 'social', dur: 6, move: 1, u: c => (c.dove ? 0.3 + 0.4 * c.mo.s : 0), on: ['brush'] },
  { id: 'step_down', cat: 'move', dur: 4, move: 1, u: c => (c.below ? 0.35 : 0) },
  { id: 'climb_up', cat: 'climb', dur: 5, move: 1, u: c => (c.above ? (0.4 + 0.3 * c.mo.c) * (1 - 0.9 * (c.recentFall || 0)) : 0) },
  { id: 'hang_edge', cat: 'climb', dur: 7, move: 1, u: c => (c.above ? 0.35 * (1 - 0.9 * (c.recentFall || 0)) : 0) },
  { id: 'hop', cat: 'play', dur: 1.5, u: c => 0.15 + 0.4 * (c.n.energy > 0.6 ? 1 : 0) + 0.2 * (c.dove ? 1 : 0), on: ['dove_landed', 'perched'] },
  { id: 'trip_recover', cat: 'move', dur: 4, move: 1, u: c => (c.longFloor ? 0.2 : 0) },
  { id: 'transit', cat: 'move', dur: 8, move: 1, u: c => (c.tr ? 0.9 : 0) },
  { id: 'peek_behind', cat: 'look', dur: 4, move: 1, words: ['~rain', '~snow', '~storm', '~cold'], u: c => (c.lanesBack && !c.edge ? 0.2 + 0.6 * c.mo.c : 0) },
  { id: 'look_around', cat: 'look', dur: 3.5, u: c => 0.3 + 0.3 * c.mo.c, on: ['scroll_stop', 'tab_back'] },
  { id: 'look_visitor', cat: 'look', dur: 3, u: c => 0.15 + 0.6 * c.mo.s, on: ['tap', 'cursor_near'] },
  { id: 'glance_section', cat: 'look', dur: 2.5, u: c => (c.freshEl ? 0.4 : 0.1), on: ['section', 'scroll_stop'] },
  { id: 'look_scroll', cat: 'look', dur: 1.6, u: 0.1, on: ['scroll_start'] },
  { id: 'stare_dove', cat: 'social', dur: 3, u: c => (c.dove && c.dove.dist < CFG.size * 4 ? 0.4 : 0), on: ['dove_landed', 'perched', 'brush'] },
  { id: 'point_project', cat: 'look', dur: 3, u: c => (c.hover ? 0.8 : 0) },
  { id: 'sit_edge', cat: 'rest', dur: 7, words: ['~sunny', '~warm', '~clear'], avoid: ['~rain', '~snow', '~storm'], u: c => 0.2 + 0.6 * c.fatigue + 0.2 * c.env.sleepy },
  { id: 'lie_down', cat: 'rest', dur: 8, words: ['~night'], u: c => (c.sitting ? 0.3 + 0.6 * c.fatigue : 0.1 + 0.4 * c.fatigue) },
  { id: 'nap', cat: 'rest', dur: 10, words: ['~night', '~dusk'], u: c => 0.6 * c.fatigue + 0.5 * c.env.sleepy },
  { id: 'stand_up_slow', cat: 'rest', dur: 3, u: c => (c.sitting ? 0.5 : 0) },
  { id: 'stretch', cat: 'rest', dur: 3, words: ['limb'], u: c => 0.2 + 0.3 * c.fatigue, on: ['tab_back'] },
  { id: 'yawn', cat: 'rest', dur: 2.5, words: ['~night', '~dusk'], u: c => 0.1 + 0.5 * c.fatigue + 0.3 * c.env.sleepy },
  { id: 'scratch', cat: 'fidget', dur: 2.5, u: 0.25 },
  { id: 'read_up', cat: 'learn', dur: 3, again: 25, u: c => (c.wonder ? 1 : 0) },   // patch 6: something it does not know about, looked up (the kernel's wonder())
  { id: 'hips', cat: 'fidget', dur: 3, u: 0.2 },
  { id: 'cross_arms', cat: 'fidget', dur: 3.5, u: c => 0.15 + 0.3 * c.mo.s, on: ['bump'] },
  { id: 'dance', cat: 'play', dur: 4.5, words: ['animat', 'danc'], avoid: ['~night', '~cold'], u: c => 0.1 + 0.4 * (c.n.energy > 0.7 ? 1 : 0) },
  { id: 'wave', cat: 'social', dur: 2.5, u: c => 0.1 + 0.4 * c.mo.s, on: ['tab_back', 'tap'] },
  { id: 'test_ledge', cat: 'fidget', dur: 5, move: 1, words: ['physic', 'collision', 'contact'], u: c => (c.f && !c.f.screen && !c.f.ground ? (0.3 + 0.3 * c.mo.c) * (1 - 0.85 * (c.recentFall || 0)) : 0) },
  { id: 'lean_letter', cat: 'fidget', dur: 4, pre: () => !!leanSide(), u: c => (c.textLedge || c.wallNear ? 0.45 : 0.25) },
  { id: 'balance_serif', cat: 'fidget', dur: 3, u: c => (c.textLedge ? 0.4 : 0) },
  { id: 'kick_crumb', cat: 'fidget', dur: 4, move: 1, u: c => (c.crumb ? 0.5 : 0), on: ['crumb'] },
  { id: 'feed_dove', cat: 'social', dur: 7, pre: c => !!c.dove && !feedWhy(), u: c => (c.dove ? feedPull() : 0), on: ['dove_landed', 'perched'] },
  { id: 'greet_dove', cat: 'social', dur: 3, pre: c => !!c.dove && c.dove.dist < CFG.size * 5, u: c => (c.dove ? 0.3 + 0.3 * c.mo.s : 0), on: ['dove_landed', 'perched'] },
  { id: 'shoo_dove', cat: 'social', dur: 2.5, u: c => (c.dove && c.dove.dist < CFG.size * 3.5 ? 0.3 : 0), on: ['dove_landed', 'perched', 'brush'] },
  { id: 'edge_run_climb', cat: 'move', dur: 4, move: 1, edge: 1, u: 1 },
  { id: 'edge_jump_grab', cat: 'climb', dur: 3, move: 1, edge: 1, grab: 1, u: c => (c.over ? 1 : 0) },
  { id: 'edge_hang_look', cat: 'climb', dur: 5, move: 1, edge: 1, grab: 1, u: c => (c.over ? 0.8 : 0) },
  { id: 'edge_hop_ledge', cat: 'play', dur: 2.5, move: 1, edge: 1, u: c => (c.edgeFor >= 2 ? 0.8 : 0) },
  { id: 'edge_look_up', cat: 'look', dur: 2, edge: 1, u: 0.6 },
  { id: 'edge_shrug', cat: 'social', dur: 2, edge: 1, u: c => (c.edgeFor >= 1.5 ? 0.5 : 0) },
  { id: 'edge_peer_down', cat: 'look', dur: 1.8, edge: 1, u: 0.5 },
  { id: 'edge_wave', cat: 'social', dur: 2.2, edge: 1, u: c => (c.edgeFor >= 1.5 ? 0.45 : 0) },
  { id: 'edge_stretch', cat: 'rest', dur: 2.5, edge: 1, u: c => (c.edgeFor >= 2 ? 0.4 : 0) },
  { id: 'edge_tap', cat: 'fidget', dur: 2, edge: 1, u: c => (c.edgeFor >= 1 ? 0.4 : 0) },
];
const REST = new Set(['sit_edge', 'lie_down', 'nap']);   // ALT: seated is his load pose; after it a sit is a rare choice (0.4x, 90 s apart, in no plan)
const NOT = ALT ? new Set(['read_up', 'peek_behind', 'transit', 'follow_dove', 'stare_dove', 'feed_dove', 'greet_dove', 'shoo_dove', 'kick_crumb']) : null;   // ALT: no dove, no back lane, no lookups (the fetch budget is Hugo's and the dove's); and he is the restless one (moves weigh 1.8x): his realm is one section
const HUGO_PLANS = [   // purpose first: a trip has a payoff at its end (the research notes: "walk with no payoff does not exist in the table")
  { goal: 'explore', purpose: 'see what is new here', when: c => (c.freshEl ? 0.5 + 0.5 * c.mo.c : 0), pick: c => c.freshEl && { el: c.freshEl }, steps: ['walk_to', 'look_around', 'sit_edge', 'look_visitor'] },
  { goal: 'attention', purpose: 'show the visitor what they are looking at', when: c => (c.hover ? 0.9 : 0), pick: c => c.hover, steps: ['walk_to', 'point_project', 'look_visitor', 'back_away'] },
  { goal: 'rest', purpose: 'a rest on an edge', when: c => 0.4 * c.fatigue + 0.3 * c.env.sleepy, steps: ['walk_to', 'sit_edge', 'yawn', 'nap'] },
  { goal: 'feed', purpose: 'feed the hungry bird', when: c => (c.dove && ENV.__pack ? feedPull() : 0), keep: c => !!c.dove && feedPull() > 0, steps: ['follow_dove', 'feed_dove'] },
  { goal: 'play', purpose: 'play with the dove', when: c => (c.dove ? 0.3 + 0.4 * (c.n.energy > 0.6 ? 1 : 0) : 0), keep: c => !!c.dove, steps: ['follow_dove', 'greet_dove', 'hop'] },
  { goal: 'inspect', purpose: 'inspect this ledge', when: c => (c.f && !c.f.screen && !c.f.ground ? (0.2 + 0.4 * c.mo.c) * (1 - 0.9 * (c.recentFall || 0)) : 0), steps: ['test_ledge', 'peek_behind', 'back_away'] },
  { goal: 'study', purpose: 'go and see the card he read about', when: c => (c.know && c.know.card && headingEl(c.know.card.title) ? 0.9 : 0), pick: c => c.know.card && { el: headingEl(c.know.card.title) }, cite: c => c.know.card && c.know.card.b, steps: ['walk_to', 'point_project', 'look_around'] },
  { goal: 'traverse', purpose: 'up, across and down again', when: c => (c.above && c.n.energy > 0.5 ? 0.35 * (1 - 0.9 * (c.recentFall || 0)) : 0), steps: ['climb_up', 'sprint_across', 'step_down'] },
];
if (ENV.MORTAL && ENV.MORTAL.repertoire) ENV.MORTAL.ready.then(() => { ENV.MORTAL.repertoire(WHO, NOT ? HUGO_REP.filter(r => !NOT.has(r.id)).map(r => { const u0 = c => (typeof r.u === 'function' ? r.u(c) : r.u), jit = () => 0.6 + 0.8 * Math.random();   // ALT: his own dice on every choice (the shared visitor persona made his order repeat), moves twice as often (40 s apart)
    return r.move && r.id !== 'test_ledge' ? { ...r, again: 30, u: c => (PIN() ? 0 : 2.5) * u0(c) * jit() } : REST.has(r.id) ? { ...r, again: 90, u: c => (PIN() ? 1 : t - (st.sitAt ?? -1e9) < 60 ? 0 : 0.4) * u0(c) } : { ...r, u: c => (PIN() ? 1 : 0.5) * u0(c) * jit() }; }) : HUGO_REP); ENV.MORTAL.plans(WHO, NOT ? HUGO_PLANS.filter(p => p.goal !== 'rest' && !p.steps.some(s => NOT.has(s))).map(p => ({ ...p, steps: p.steps.filter(s => !REST.has(s)) })) : HUGO_PLANS); });   // ALT: standing acts weigh 0.5x (he is the restless one)
// What the world did: noticed by the kernel (150-300 ms), budgeted, answered by the behaviours above that list the event.
const notice = (type, x) => ENV.MORTAL && ENV.MORTAL.notice && ENV.MORTAL.notice(WHO, type, x);
let scrollStopT = 0;
addEventListener('scroll', () => { const now = performance.now(); if (now - scrolledAt > 400) notice('scroll_start', { v: O.y - curSY }); clearTimeout(scrollStopT); scrollStopT = setTimeout(() => notice('scroll_stop'), 250); }, { passive: true });
addEventListener('pointerdown', e => { if (st.held || e.target === hit || e.target.closest?.('#' + hit.id)) return; st.tapAt = { x: e.clientX + O.x, y: e.clientY + O.y, t, el: e.target.closest && e.target.closest('.realm, .poster, .stage, .phone-wrap, .mrow') }; if (!window.__castMinds?.[WHO]) notice('tap', { x: st.tapAt.x, y: st.tapAt.y, what: 'touch' }); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { notice('tab_back'); if (!st.held && !st.air && !st.dead && st.mode !== 'climb' && t - (st.startleAt || -1e9) > 2) { st.startleAt = t; st.squash = 0.12 + 0.1 * Math.random(); st.sqAt = t; } } });   // coming back: a mild flinch (he was not expecting it)
function hoverCard() {   // the project the visitor is on: the card under the cursor (desktop), or the one tapped in the last 8 s (phone)
  let el = null;
  if (pointer.in && performance.now() - pointer.movedAt < 8000) { const o = document.elementFromPoint(pointer.cx, pointer.cy); el = o && o.closest && o.closest('.realm, .poster, .stage, .phone-wrap, .mrow'); }
  if (!el && st.tapAt && t - st.tapAt.t < 8) el = st.tapAt.el;
  if (!el || el.closest(skipSel)) return null;
  return { el: el.querySelector('h2, h3') || el, card: el };
}
function senseCtx(f) {
  const M = ENV.MORTAL, R = ENV.REL, n = R.needs(WHO), mo = M.mot(WHO), d = ENV.__scion, now = performance.now();
  st._n = n; st._mo = mo;
  const dove = d && d.mode === 'perch' && !d.held && Math.abs(d.y - (O.y + innerHeight / 2)) < innerHeight ? { x: d.x, y: d.y, dist: Math.hypot(d.x - st.x, d.y - st.y) } : null;
  if (d) { if (d.mode === 'perch' && st.doveMode === 'fly' && dove && dove.dist < 360) notice('dove_landed', dovePt()); st.doveMode = d.mode; }
  const foods = R.foods ? R.foods.filter(it => it.settled && it.st !== 'gone' && it.holder !== WHO) : [], crumb = foods.find(it => Math.abs(it.x - st.x) < 240 && Math.abs(it.y - st.y) < 14) || null;
  if (foods.length > (st.foodsN || 0) && crumb) notice('crumb', crumb); st.foodsN = foods.length;
  if (t > (st.secAt || 0) && now - scrolledAt > 300) { st.secAt = t + 1; const mid = O.y + innerHeight * 0.45; let best = null, bd = 1e9;   // the section the visitor is reading: the heading nearest the middle of the view
    for (const h of document.querySelectorAll('h1,h2')) { const r = h.getBoundingClientRect(); if (!r.height) continue; const dy = Math.abs(r.top + O.y - mid); if (dy < bd) { bd = dy; best = h; } }
    if (best && best !== st.secEl) { if (st.secEl) notice('section', { el: best }); st.secEl = best; } }
  const freshT = M.unvisitedInView(WHO)[0], freshEl = freshT ? headingEl(freshT) : null;
  const tr = st.z === 0 && !f.screen && t - (st.transitAt ?? -1e9) > 40 && !((st.transitTry || 0) > t) ? (st.transitTry = t + 5, transitRoute()) : null;   // a card to go through (dear to look for: every 5 s at most)
  const fellAgo = t - (st.fellAt ?? -1e9), recentFall = fellAgo < 30 ? Math.max(0, 1 - fellAgo / 30) : 0;
  return { f, edge: !!f.screen, edgeFor: f.screen ? t - (st.edgeSince ?? t) : 0, scrolling: now - scrolledAt < 400, sitting: st.mode === 'sit', near: pointer.near, hover: hoverCard(), dove, n, mo, env: M.env, fatigue: M.fatigue(n.energy), freshEl, crumb,
    textLedge: !!f.text, wallNear: walls.some(w => w.f === f && t - w.t < 8), lanesBack: st.z === 0 && st.lanes.includes(-1), above: !!pickToward(-1), over: !!(f.screen && overMe()), below: !f.screen && !!pickToward(1), longFloor: f.x2 - f.x1 > 2 * HALF_W + 220, tr, recentFall };
}
function behEnd(ok) { const B = st.beh; if (!B) return; st.beh = null; st.spdK = 1; st.hangK = null; ENV.MORTAL.ended(WHO, ok); st.idleUntil = t + jitterT(ok ? B.p.after : 0.4); }   // the act is over, so is its waiting time (an act cut short left him doing nothing for the rest of it)
    // jitterT: no two pauses are the same length (Disney #9: timing variation)
const tryRun = fn => { try { return fn(); } catch (e) { if (!tryRun.warned) { tryRun.warned = 1; console.warn('hugo behaviour failed', st.beh && st.beh.id, e); } return false; } };   // one bad move never stalls the frame
// for rope.js: a step or two along his ledge with the line in his hands; and where his eyes go meanwhile
st.ropeStep = dx => { const f = st.floor; if (!f || st.goal || st.air || st.held || st.mode !== 'idle') return false; const x = freeSpot(f, st.x + dx, -Math.sign(dx), Math.abs(dx) * 0.7); if (x == null || Math.abs(x - st.x) < CFG.size * 0.14 || !pass((x + st.x) / 2, f.y, CFG.size + 4)) return false; st.spdK = 0.75; goTo(f, x, { auto: 1, tol: 3, rope: 1 }); return true; };
st.ropeLook = (x, y, s, you) => { st.glance = { x, y, until: t + s, you }; };
function behFree() { return !st.goal && !(st.route && st.route.length) && !st.air && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode) && !(st.mode === 'walk' && st.amt >= 0.05); }
function autonomy(f) {
  const M = ENV.MORTAL; if (st.welcome || !M || !M.next || !M.alive(WHO) || st.relOrder || st.food || st.held || st.dead || st.enter || (ENV.__pack && ENV.__pack.rope && ENV.__pack.rope.ph && !ENV.__pack.rope.free)) return;
  if (f && f.screen) { st.edgeSince ??= t; } else st.edgeSince = null;
  // Off camera for a moment while the visitor is not scrolling: back into view (a reflex, not a choice); AI otherwise sleeps off camera
  if (ALT && ROOF && st.away >= 0.3 && performance.now() - scrolledAt > 150 && !st.air && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode) && !(st.toView && (st.goal || (st.route && st.route.length)))) { if (st.beh) behEnd(false); gest = null; st.pendGest = null; st.idleUntil = t; comeBack(); st.spdK = 4; return; }   // (round 5: at a run, from where he is; never a relocation)   // ALT in the phone sheet: out of frame after a scroll, he drops what he was doing and climbs in over the edge onto a ledge in view (Hugo waits out his dwell and 4 s first)
  if (st.away >= 1.5 && performance.now() - scrolledAt > 400 && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode) && !(st.toView && (st.goal || (st.route && st.route.length)))) { if (st.beh) behEnd(false); comeBack(); return; }
  if (st.beh && f && !ENV.__pack?.busy && !ENV.__pack?.holding && window.__castMinds?.[WHO]?.cutIn?.() && !st.air && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode)) { if (!window.__castMinds[WHO].asked) window.__castMinds[WHO].cut(); if (gest && gest.beh) gest = null; st.pendGest = null; st.goal = null; st.route = null; behEnd(true); st.idleUntil = t; st.decideAt = 0; }   // someone wants to get by and he only stands, looks or sits there: he lets that be and makes room
  const B = st.beh;
  if (B) {   // something under way
    if (DEBUG && B.failed) (st.failLog || (st.failLog = [])).push([+t.toFixed(2), 'failed', B.id, Math.round(st.x)]);
    if (B.failed) return behEnd(false);
    if (!B.kind) { if (t < B.startAt) return; const k = tryRun(() => RUN[B.id](B.p, B.o, B.ctx)); if (!k) { if (DEBUG) (st.failLog || (st.failLog = [])).push([+t.toFixed(2), 'no way to do it', B.id, Math.round(st.x)]); return behEnd(false); } B.kind = k; return; }   // the pause before, then the move itself
    if (B.tripAt && t > B.tripAt && st.mode === 'walk' && !st.air && !(ALT && f && !clear(st.x, f.y, CFG.size + 4))) { B.tripAt = 0; st.goal = null; st.amt = 0; st.mode = 'idle'; st.squash = 0.55; st.sqAt = t; kickDust(st.x, st.y, 4); st.idleUntil = t + 2; gest = gestOf('dust', 1.8, B.p); B.kind = 'gest'; return; }   // a toe caught: a stumble, dust, brushing himself off
    if (B.lookUp && st.mode === 'climb' && st.climb) { lookGoal = st.dir * 0.3; st.glance = { x: st.x + st.dir * 60, y: st.climb.f.y - CFG.size, until: t + 0.3 }; }
    if (Math.abs(st.x - (B.lastX ?? st.x)) > 3 || st.air || st.mode === 'climb' || st.mode === 'prep') { B.lastX = st.x; B.movedAt = t; } else B.lastX ??= st.x;
    if (B.kind === 'goal' && t - (B.movedAt ?? B.startAt) > (f && f.screen ? 1.5 : ALT ? 3 : 4.5)) { st.goal = null; st.route = null; return behEnd(false); }   // on the edge a move that goes nowhere for 1.5 s is over: the next one takes it (ALT: anywhere after 3 s; a crawl ending under a low ceiling held him 20 s)
    const over = B.kind === 'goal' ? behFree() : B.kind === 'gest' ? !(gest && gest.beh) && !(st.pendGest && st.pendGest.beh) : t > (B.until || 0);
    if (!over) { if (!(f && f.screen)) return; } else if (B.steps && B.steps.length) { const k = tryRun(B.steps.shift()); if (!k) return behEnd(false); B.kind = k; return; } else return behEnd(true);
  }
  if (!inView()) return;   // off camera he waits for the come-back
  // the screen's bottom edge is a catch, not a home (owner 11-20: he sat there for good): after 3 s on it, up onto a real ledge
  if (f && f.screen && behFree() && t - st.edgeSince > 3 && t > (st.upTry || 0)) { st.upTry = t + 2.5; if (offEdge()) { if (st.beh) behEnd(false); gest = null; st.pendGest = null; return; } }
  if (st.relIdle != null && st.relIdle === st.idleUntil && !gest && st.mode !== 'sit') { st.idleUntil = t; st.relIdle = null; }   // the bond's order is over and so is its gesture: no waiting out the rest of its time (2.5 s of nothing after feeding the dove: 12-24)
  if (st.goal && st.goal.mind === 'off the edge') return;   // on his way up: the edge's quick decisions wait
  if (st.standIn) st.handedAt = t;   // his picture gives way to him: he stays as it shows him until it is gone
  const pulls = !!window.__castMinds?.[WHO]?.pulls?.() && t - (st.handedAt ?? -9) > 1 && !(st.land > 0) && !st.dazed && !(gest && gest.rel);   // he wants something: no waiting time holds him (after an arrival, a dead end, the first sit), only what his body really has to finish
  if (f && f.screen ? t < (st.decideAt || 0) : (t < (st.decideAt || 0) || (t < st.idleUntil && !pulls) || !behFree())) return;
  st.decideAt = t + (f && f.screen ? 0.25 : pulls ? 0.1 : 0.4);
  const ctx = senseCtx(f), o = M.next(WHO, ctx); if (!o) return;
  if (st.beh) { st.goal = null; st.route = null; if (gest && gest.beh) gest = null; st.pendGest = null; st.spdK = 1; st.hangK = null; }   // the kernel cut in (an interrupt, the edge): what he was doing stops here
  st.beh = { id: o.id, p: o.p, o, ctx, kind: null, startAt: t + (o.ev || ctx.edge ? 0 : o.p.before) }; logAct('kernel', o.id, o.reason, o.ev ? { ev: o.ev } : null); if (!ctx.edge) st.relRun = 0;
  if (o.belief && (!o.plan || o.id === 'point_project')) { const s = M.line(WHO, o.belief); if (s) ENV.__hugoSay(s); }   // a choice a belief made: he says the fact (one line per 45 s, never twice)
}
function relStep(f) {
  const R = ENV.REL; if (!R || t < (st.relAt || 0) || st.dead || st.dazed || st.mode === 'crawl' || (st.crawlK || 0) > 0.05) return;   // no standing up under a low ceiling for the bird
  if (st.enter) return;   // the entrance plays out first
  st.relAt = t + 0.75;
  if (forage(f)) return;
  if (st.z !== 0 && st.route && st.route.length) { if (!st.goal && st.mode !== 'lane') nextLeg(); return; }   // mid-transit behind the page: the bird's orders wait, he finishes the crossing (an order that stopped him here would leave him hidden)
  const d = ENV.__scion;
  const reach = !!d && d.mode === 'perch' && !d.held && d.y >= st.y - UP && floors.some(q => Math.abs(q.y - d.y) < 6 && d.x > q.x1 && d.x < q.x2);
  const o = R.want(WHO, { reach, floorY: f.y });
  if (st.hereX == null || Math.hypot(st.x - st.hereX, st.y - st.hereY) > CFG.size * 0.6) { st.hereX = st.x; st.hereY = st.y; st.hereT = t; }
  if (o && !st.relOrder && !o.goal && !o.pounce && t - st.hereT > 5) { autonomy(f); return; }   // the bond would have him stand (turned away from the bird, sulking) where he has been standing for 5 s: his own life moves him on first (12 s with his back to it: 12-24)
  if (!o || (st.away >= 1.5 && !o.goal && !o.pounce) || st.away >= 4.5) { if (st.relOrder) relEnd('interrupted'); autonomy(f); return; }   // fully off camera for 4.5 s: any order yields, nobody sees it   // out of view, an order that keeps him standing (a sulk, a stare) yields to getting back where he is seen
  if (!st.relOrder && (st.relRun || 0) >= 2) { if (!(st.relHold > 0)) st.relHold = t + 6 + Math.random() * 4; if (t < st.relHold) { autonomy(f); return; } st.relHold = 0; st.relRun = 0; }   // two bond orders without a move of his own between: his own life gets a turn (6-10 s) before the bird again
  if (o.id !== (st.relOrder && st.relOrder.id)) applyOrder(o);
  else if (st.relGap != null && st.goal && st.goal.rel === o.id && d && (d.mode === 'perch' || o.ex === 'chase')) relGoal(o, { x: d.x - (Math.sign(d.x - st.x) || 1) * st.relGap, y: d.y });   // the bird moved: after it
  if (f.screen && st.relOrder && !st.pounce && st.mode !== 'prep' && st.mode !== 'climb' && (!st.goal || st.goal.x <= O.x + HALF_W * 1.5 || st.goal.x >= O.x + innerWidth - HALF_W * 1.5)) { relEnd('interrupted'); st.relAt = t + 3; return; }   // on the screen's edge an order that leaves him standing (or walking into the screen's side) yields: off the edge first, the bird in 3 s
  const ph = R.phase; st.relBusy = !!(st.relOrder && ph && ph.stage !== 'resolve');
}
let returning = false; try { const ls = +localStorage.getItem(WHO + '.lastSeen') || 0; returning = ls > 0 && Date.now() - ls > 3600e3; localStorage.setItem(WHO + '.lastSeen', Date.now()); } catch {}   // he remembers you were here
let bornTries = 0, curSY = 0;
const ropeTop = () => O.y - (barInk ? 0 : CFG.size * 0.2);   // where his feet wait for the rope: at the view's top edge, hidden behind the nav bar (none: a little above the view). Not higher: every px up there is a wait nobody sees
// the middle of the longest stretch of his name where his seat holds on the ink: the still is painted there (tmp/cast/hugo_still.py), and he takes it over there
function solidSeat(nm) { let run = [], best = []; for (const f of floors) if (f.name && Math.abs(f.y - nm.y) < CFG.size * 0.4) { run = []; for (let x = f.x1 + HALF_W * 0.6; x <= Math.min(f.x2, nm.x1 + 200) - HALF_W * 0.6; x += 0.5) { if (sitRoom(x, f.y) && seatHolds(f, x)) { run.push(x); if (run.length > best.length) best = run.slice(); } else run = []; } } if (DEBUG) console.info('solid seat', best.length / 2, best[0]); return best.length ? best[best.length >> 1] : nm.x1 + (nm.x2 - nm.x1) * 0.22; }
function born() {   // first appearance (patch 5, item 0): an entrance, never a pop-in. He walks in from the nearer side of the screen along his
  // target ledge's line and arrives within ~1.5 s: onto the hero name when it is in view (somewhere new along it each load), else onto a
  // ledge in view that reaches the screen's side; with none, a climb in over the bottom edge (never from the top).
  const spots = inView => { const c = [];
    for (const f of floors) if ((!inView || (f.y > O.y && f.y < O.y + innerHeight)) && f.x2 - f.x1 > 160 && (inView || !f.ground)) {
      const n = Math.ceil((f.x2 - f.x1) / 6);   // small clear gaps are often all there is, so look along the whole ledge
      for (let i = 1; i < n; i++) { const x = f.x1 + (f.x2 - f.x1) * i / n; if (onFloor(f, x) && clear(x, f.y, CFG.size + 4)) c.push({ f, x }); }
    }
    return c; };
  if (ALT && realm.sat) {   // seated was his load: into a later realm (the sheet opening, closing) he walks or climbs in
    const now = performance.now(); if (now - realm.at < 500) return false; if (scanAt < realm.at + 450) { dirty = true; return false; }
    st.entering = true; st.y = O.y - 1; const ok = walkInSide() || climbDown() || (st.y = O.y + innerHeight + 1, climbIn()); st.entering = false;
    if (ok) { st.bornOnce = true; return true; } if (now - realm.at < (host && host.id === 'os' ? 4000 : 700)) return false;   // back on the hero there is nothing to come in from: seated there at once, not four empty seconds. In the frame, no way in for 4 s: seated after all, rather than absent
  }
  if (ALT) {   // he loads seated (the one thing he does not share with Hugo): on a ledge of the scan, in view, with room to sit and for his legs to hang
    const now = performance.now(), first = !realm.sat;   // first: his load realm. He is seated at home there at once, wherever it is on the page, so the visitor scrolling to him finds him already sitting
    if (!first && now - realm.at < 500) return false; if (!first && scanAt < realm.at + 450) { dirty = true; return false; }
    if (first) { if (now - (realm.full || 0) < 400) return false; realm.full = now; scanAll = true; try { scan(); } finally { scanAll = false; } }   // his whole realm measured (at most every 0.4 s until he is seated)   // a sheet slides in for a moment: he is seated once it has settled and been measured
    if (first && ALT.seat) { const q = ALT.seat(floors, footY, (f, x, d) => seatHolds(f, x, d)); if (!q) return false; Object.assign(st, { floor: q.f, x: q.x, y: q.y ?? footY(q.f, q.x), dir: q.dir || 1, sitDir: q.dir || 1, mode: 'sit', sitK: 1, amt: 0, bornOnce: true, yaw: null, sitAt: t, welcome: true, idleUntil: Infinity }); realm.sat = true; return true; }   // cast3d.js: the being names its own load seat (Ricky and Zion on the hero's "Oliver")
    const c = []; for (const f of floors) if (!f.ground && (first ? !ROOF || f.y > SIT_H + 8 : f.y > O.y + SIT_H + 8 && f.y < O.y + innerHeight - CFG.size * 0.4)) for (let x = f.x1 + HALF_W; x <= f.x2 - HALF_W; x += 6) if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && sitRoom(x, f.y)) c.push({ f, x });
    if (!c.length) return false;
    const by = new Map(); for (const q of c) (by.get(q.f) || by.set(q.f, []).get(q.f)).push(q);   // a ledge first (the title's letters before a box top, a box top before a hairline), then a seat on it
    const fs = [...by.keys()], wt = f => (f.text ? 3 : f.box ? 2 : 1e-4); let r = Math.random() * fs.reduce((a, f) => a + wt(f), 0), pf = fs[0]; for (const f of fs) if ((r -= wt(f)) <= 0) { pf = f; break; }
    if (first) pf = fs.reduce((a, f) => (wt(f) > wt(a) || (wt(f) === wt(a) && f.y < a.y) ? f : a));   // home: the top ledge of the best kind (the title's letters), the middle of its seats; the same every load
    let p = first ? by.get(pf)[by.get(pf).length >> 1] : by.get(pf)[(Math.random() * by.get(pf).length) | 0];
    if (phone() && first) { const vis = by.get(pf).filter(q => { const y = footY(q.f, q.x); return y - CFG.size > O.y + 8 && y < O.y + innerHeight - 8; }); if (vis.length) p = vis[vis.length >> 1]; }   // seated in view when his ledge has such a seat
    st.floor = p.f; st.x = p.x; st.y = footY(p.f, p.x); st.dir = p.x < O.x + innerWidth / 2 ? 1 : -1; st.mode = 'sit'; st.sitK = 1; st.amt = 0; st.idleUntil = t + 2.5 + Math.random() * 3; st.bornOnce = true; st.yaw = null; realm.sat = true; st.sitAt = t;
    if (first) { st.welcome = true; st.idleUntil = Infinity; }   // seated, still, until he is first seen; his welcome sit and his own life start then (frame())
    return true;
  }
  let tgt = null, sit = false;
  if (!st.bornOnce) {
    const nameIn = floors.some(nm => nm.name && nm.y > O.y && nm.y < O.y + innerHeight);
    const xs = []; for (const nm of floors) if (nm.name && nm.y > O.y && nm.y < O.y + innerHeight) for (let x = nm.x1 + HALF_W * 0.6; x <= nm.x2 - HALF_W * 0.6; x += 6) if (sitRoom(x, nm.y) && castClear(x, O.y - CFG.size, nm.y)) xs.push({ f: nm, x, ok: seatHolds(nm, x) });   // both words, end to end: he sits on his name (standing there would put his head in the nav)
    const stn = []; for (const nm of floors) if (nm.name && nm.y > O.y && nm.y < O.y + innerHeight) for (let x = nm.x1 + HALF_W; x <= nm.x2 - HALF_W; x += 4) if (onFloor(nm, x) && standInk(nm, x) && clear(x, nm.y, CFG.size + 4) && castClear(x, O.y - CFG.size, nm.y)) stn.push({ f: nm, x });   // where he can stand
    const good = xs.filter(q => q.ok), pool = good.length ? good : xs;   // a spot whose seat holds on the ink first; none measured yet (fonts still loading): any clear spot on his name, and he sits only if it holds when he lands
    if (pool.length) { tgt = pool[(Math.random() * pool.length) | 0]; sit = true; }
    else {   // seated cast can fill the sit spots on a phone "Oliver": he still comes down onto the name, standing in a gap, never past it to the page bottom
      if (stn.length) { tgt = stn[(Math.random() * stn.length) | 0]; sit = false; }
      else if (nameIn && (st.bornNameTries = (st.bornNameTries || 0) + 1) < 90) return false;   // name in view but no ink yet: wait, do not rope down onto a lower ledge
    }
  }
  // He is there from the first picture, seated on his name, on the phone and the laptop alike (index.html's stand-in, window.__castPH), and takes that very seat over: no rope, which left
  // him out of sight above the view until the pack had come (owner 12-24: "Hugo never loads").
  if (!simple() && !st.wasBorn) { const o = window.__castPH && window.__castPH.at('hugo'), mr = document.getElementById('mast')?.getBoundingClientRect(), nm = floors.find(f => f.name && f.y > O.y && f.y < O.y + innerHeight), want = !nm ? null : o && mr ? o.x + mr.left + O.x : sit && tgt ? solidSeat(tgt.f) : null; let q = null, bd = 1e9;
    if (want != null) for (const f of floors) if (f.name && (!o || !mr || Math.abs(f.y - (o.y + mr.top + O.y)) < CFG.size * 0.4)) for (let x = Math.max(f.x1 + HALF_W * 0.6, want - CFG.size); x <= Math.min(f.x2 - HALF_W * 0.6, want + CFG.size); x += 0.5) if (Math.abs(x - want) < bd && sitRoom(x, f.y) && seatHolds(f, x)) { bd = Math.abs(x - want); q = { f, x }; }
    if (!q && nm && o && (st.bornSeatTries = (st.bornSeatTries || 0) + 1) < 90) return false;   // his picture sits there; the letters under it are not measured yet
    st.wasBorn = true; if (q) {
    Object.assign(st, { goal: null, route: null, dropF: null, away: 0, z: 0, zs: 0, peek: false, floor: q.f, air: false, hop: false, x: q.x, y: footY(q.f, q.x), vx: 0, vy: 0, dir: 1, amt: 0, sitK: 1, mode: 'sit', yaw: null, sitAt: t, bornOnce: true, idleUntil: t + 1e6, standIn: performance.now() });
    ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: q.x, y: st.y, side: 0, dur: 0.4 }); ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x: q.x, y: st.y, sit: true }); return true; }
    if (o) window.__castPH.fade('hugo'); }   // no seat for him there after all: his picture goes, he comes in like anybody else
  if (!tgt) {
    let c = spots(true).filter(p => p.f.x1 <= O.x + 40 || p.f.x2 >= O.x + innerWidth - 40);   // a ledge that reaches the screen's side: a walk-in
    if (!c.length && (bornTries = (bornTries || 0) + 1) > 90) c = spots(false);   // nothing for ~1.5 s: start anywhere he fits
    if (!c.length) { if (bornTries > 6 && climbIn()) { st.bornOnce = true; st.lostN = 0; ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: st.x, y: st.y, side: 0, dur: 1.2 }); return true; } return false; }   // no ledge to walk in on: in over the bottom edge (enters the frame; not a loss); else he tries again next frame
    tgt = c[(Math.random() * c.length) | 0];
  }
  // He drops in from above the view onto his spot and lands with his own squash (the owner: no running in from empty space).
  const ty = footY(tgt.f, tgt.x);
  if (!ALT) {   // born again (Scroll and Read less changed under him) or born where his name is not in view: he walks in from the side or climbs in over the lower edge. No way in for 3 s: he is there, faded in where he fits
    st.y = O.y - 1; const now = performance.now(), ok = walkInSide() || leapIn() || climbIn();
    if (!ok) { if (now - (st.bornAt ??= now) < 3000) return false; Object.assign(st, { goal: null, route: null, dropF: null, away: 0, z: 0, zs: 0, peek: false, floor: tgt.f, air: false, hop: false, x: tgt.x, y: ty, vx: 0, vy: 0, dir: tgt.x < O.x + innerWidth / 2 ? 1 : -1, amt: 0, sitK: sit ? 1 : 0, mode: sit ? 'sit' : 'idle', yaw: null, sitAt: t, idleUntil: t + 0.6 }); canvas.style.transition = 'none'; canvas.style.opacity = 0; requestAnimationFrame(() => { canvas.style.transition = 'opacity .2s'; canvas.style.opacity = 1; }); }
    st.bornOnce = true; st.bornAt = null; ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: st.x, y: ty, side: 0, dur: 1 }); if (returning) st.pendGest = { name: 'wave', dur: 2.4, side: 1, amp: 1, any: true };
    return true;
  }
  st.fallTo = { f: tgt.f, sit };
  st.floor = null; st.air = true; st.hop = false; st.x = tgt.x; st.y = Math.min(O.y - 8, ty - CFG.size * 2); st.vx = 0; st.vy = 0; st.dir = tgt.x < O.x + innerWidth / 2 ? 1 : -1; st.mode = 'walk'; st.amt = 0; st.ph = Math.random(); st.bornOnce = true;
  ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: tgt.x, y: ty, side: 0, dur: 0.7 });   // the dove's cue: he is coming down here
  if (returning) st.pendGest = { name: 'wave', dur: 2.4, side: 1, amp: 1, any: true };
  return true;
}
function refloor(f) {   // the page reflows; keep the floor glued to its element
  if (f.screen) return true;   // a fixed line in the page where he stepped onto it: the view (a scroll) neither carries it nor lets go of it
  if (f.fr && (!simple() || !f.fr.getClientRects().length)) return false;   // a ledge in the Read less frame is gone once the frame is
  if (f.ground) { f.y = groundY(); f.x2 = ALT ? docW() : document.documentElement.scrollWidth; fit(f); return true; }
  if (!f.el.isConnected || !f.el.getClientRects().length) return false;   // its element was hidden (a view switch): the floor is gone, he falls
  const fo = f.fr ? f.fr.getBoundingClientRect() : null, ox = O.x + (fo ? fo.left : 0), oy = O.y + (fo ? fo.top : 0);   // fo: a floor inside the Read less frame
  if (f.text) { const r = f.el.getBoundingClientRect(); const dy = (r.top + oy) - (f.elTop ?? (f.elTop = r.top + oy)); if (dy) { f.y += dy; f.elTop += dy; if (f.yb != null) f.yb += dy; if (f.runs) for (const u of f.runs) u.top += dy; } return true; }
  const r = f.el.getBoundingClientRect(), top = r.top + oy, bottom = r.bottom + oy;
  f.x1 = f.u1 = r.left + ox; f.x2 = f.u2 = r.right + ox; clipX(f); fit(f); f.y = Math.abs(f.y - bottom) < Math.abs(f.y - top) ? bottom : top; return true;
}
function settle(f, dt) {   // arriving (or stopped for a sit): the stride winds down over ~0.4 s and the body keeps its momentum through it (feet in phase with the ground), never a dead stop
  if (st.amt > 0) { const d = st.slideDir || st.dir, go = gait(st.amt), nx = st.x + d * walkSpeed() * go * dt * (st.spdK || 1);
    if (onFloor(f, nx) && Math.abs(footY(f, nx) - st.y) <= 6 && pass(nx + d * 10, f.y, CFG.size + 4)) { st.mv = (st.mv || 0) + Math.abs(nx - st.x); st.x = nx; st.ph += dt * sty.cadence; } }
  else if (legsBusy() && !st.turn) st.ph += dt * sty.cadence;   // the legs keep stepping until they close (a turn holds them: it pivots on the stance foot) (owner 12-19: at go's pace they stood still and the feet slid together)
  st.amt = Math.max(0, st.amt - dt * 2.5);
}
function step(dt) {   // the body's own velocity and acceleration, measured from where he actually went (only on the ground: in the air and in your hand st.vx is the integrator's)
  const x0 = st.x, ground = !st.air && !st.held;
  passing(dt); const l0 = st.lane || 0; stepBody(dt); st.laneV = l0 - (st.laneP ?? l0); st.laneP = l0;
  if (ground && !st.air && !st.held) { const v = (st.x - x0) / dt; st.ax += ((v - st.vx) / dt - st.ax) * Math.min(1, dt * 10); st.vx = v; } else st.ax = 0;
}
function stepBody(dt) {
  if (st.held) {   // he hangs from the hand: a stiff spring to the pointer, so the body lags and swings a little
    const ax = (st.px - st.x) * 180 - st.vx * 22, ay = (st.py - st.y) * 180 - st.vy * 22;
    st.vx += ax * dt; st.vy += ay * dt; st.x += st.vx * dt; st.y += st.vy * dt;
    if (ALT) { st.x = Math.max(HALF_W, Math.min(docW() - HALF_W, st.x)); st.y = Math.max(ROOF ? CFG.size : -1e9, Math.min(docH(), st.y)); }   // in the hand too he stays in his realm
    swingLimbs(dt, (st.vx - lastVx) / dt, (st.vy - lastVy) / dt + G, 1); lastVx = st.vx; lastVy = st.vy;
    st.tilt += ((st.flip ? Math.PI : 0) + (st.vx * 0.0006) - st.tilt) * Math.min(1, dt * 6);
    // How it feels: a fast hand, being high above any floor, hanging upside down and being shaken all frighten him;
    // a still, low, gentle hold lets him calm down. Each grab has its own temper, so the same hold lands differently.
    const sp = Math.hypot(pvx, pvy), below = landingBelow(st.x, st.y), high = below ? Math.min(1, (below.y - st.y) / 700) : 1;
    const jerk = Math.abs(sp - (st.lastSp || 0)) / Math.max(dt, 1e-3); st.lastSp = sp;
    const rise = (sp / 2600 + high * st.fearHigh + (st.flip ? st.fearFlip : 0) + Math.min(1, jerk / 40000) * 0.6) * st.temper;   // nothing is scary by rule; it depends on him this time
    st.stress = Math.max(0, Math.min(1, st.stress + (rise - (sp < 150 ? 0.3 : 0.08)) * dt * 0.8));
    pvx *= Math.max(0, 1 - dt * 4); pvy *= Math.max(0, 1 - dt * 4);   // a hand that stops moving reads as still
    return;
  }
  if (st.air) {
    st.vy += G * dt; const py = st.y; st.y += st.vy * dt; st.x += st.vx * dt;
    st.vx *= Math.max(0, 1 - 0.3 * dt);   // a little air drag
    if (ROOF && st.y < CFG.size && st.vy < 0) { st.y = CFG.size; st.vy = 0; }   // ALT: his realm's top is a ceiling
    const W = docW();
    if (st.leap && st.x > HALF_W && st.x < W - HALF_W) st.leap = 0;   // in from beyond the edge
    if (st.leap) ; else if (st.x < HALF_W) { st.x = HALF_W; st.vx = Math.abs(st.vx) * 0.5; } else if (st.x > W - HALF_W) { st.x = W - HALF_W; st.vx = -Math.abs(st.vx) * 0.5; }
    swingLimbs(dt, (st.vx - lastVx) / dt, (st.vy - lastVy) / dt + G, 0.7); lastVx = st.vx; lastVy = st.vy;
    st.tilt += ((st.vx * 0.0005) - st.tilt) * Math.min(1, dt * 4);
    let f = landingBelow(st.x, py - 2);   // py - 2: whatever he has not reached yet still catches him (a ledge less than 1 px under him was skipped, and he fell past it)   // gravity is the page's: the view (scroll) never catches him nor limits where he lands
    if (st.fallTo) f = st.fallTo.f;   // his birth: nothing on the way catches him
    // Let go beside the letters (the gap between two words, a line's end): narrower than he is, so he does not drop through it like a stone. He twists toward the footing he would just miss,
    // as far as the time until he is down there lets him; what he does not reach any more, the next ledge below may still give him.
    if (st.letGo && !st.fallTo && !st.dropF && st.vy > 0) { const full = !!f && bodyAt(st.x, footY(f, st.x)), lim = f && !f.ground && !full ? footY(f, st.x) : 1e9; let b = null;   // full: somebody stands where he would come down
      const A = st.letGo.q ? st.letGo : null; if (A && floors.includes(A.q) && footY(A.q, A.x) > py && footY(A.q, A.x) < lim - 4) b = { x: A.x, y: footY(A.q, A.x), q: A.q };   // what he has set his eye on he keeps to
      else for (const q of floors) { if ((q === f && !full) || q.ground || q.screen || q.x2 - q.x1 < HALF_W * 2 + 4 || q.y > lim || q.y - py > innerHeight || q.y < py - CFG.size) continue; const y0 = q.y, T = (Math.sqrt(st.vy * st.vy + 2 * G * Math.max(0, y0 - st.y)) - st.vy) / G, far = Math.max(HALF_W * 1.9, Math.min(CFG.size * 1.2, T * CFG.size * 2.2)); if (q.x1 - far > st.x || q.x2 + far < st.x) continue;
        const x = nearInk(q, st.x, far); if (x == null || Math.abs(x - st.x) < 0.5) continue; const y = footY(q, x); if (y > py && y < lim - 4 && (!b || y < b.y)) b = { x, y, q }; }
      if (b) st.letGo = { q: b.q, x: b.x }; if (b && st.y >= b.y && Math.abs(b.x - st.x) < HALF_W * 1.5) { f = b.q; st.x = b.x; }   // there: one foot has it, he lands on it
      else if (b && st.y < b.y) { const T = (Math.sqrt(st.vy * st.vy + 2 * G * Math.max(0, b.y - st.y)) - st.vy) / G; st.vx += ((b.x - st.x) / Math.max(0.05, T) - st.vx) * Math.min(1, dt * 24); } }
    if (st.dropF && (!f || f.y > st.dropF.y)) f = st.dropF;   // the ledge he chose to step down to catches him
    st.landF = f;   // where his shadow falls while he is up
    const ly = f ? footY(f, st.x) : 0;   // where his feet land: the letter tops under him on a text ledge
    if (f && st.y >= ly && st.vy > 0) { const born = st.fallTo; st.fallTo = null; st.letGo = 0; st.leap = 0; if (f === st.dropF) st.x = Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, st.x)); st.dropF = null; st.y = footY(f, st.x); st.floor = f; st.air = false; st.squash = Math.max(0.4, Math.min(1, st.vy / 600)); st.sqAt = t; if (st.vy > 420) kickDust(st.x, st.y, 3 + Math.round(5 * Math.min(1, (st.vy - 420) / 600))); st.vy = 0; st.vx = 0; st.land = 0.23; st.hop = false; st.mode = 'walk'; st.tilt = 0;   // land: a squash (x1.3, y0.7) recovering in ~0.23 s (Celeste's 1.75/s)
      if (st.pounce) { ENV.REL?.ev(WHO, 'pounceLand', 'dove', 0, { x: st.x, y: st.y }); st.pounce = null; relEnd('ok'); st.mode = 'idle'; st.idleUntil = t + 0.8; }
      else if (gest && gest.rel) st.mode = 'idle';
      if ((st.shaken || 0) > 0.35) { ENV.REL?.ev(WHO, 'fell', null, Math.min(0.8, st.shaken), { x: st.x, y: st.y }); poke('landed hard'); st.fellAt = t; }
      if ((st.shaken || 0) > 0.35) { st.mode = 'idle'; st.idleUntil = t + 2.5 + st.shaken * 5; gest = { name: st.shaken > 0.65 ? 'breathe' : pickOf(['dust', 'breathe', 'look']), t0: t, dur: 2.5 + st.shaken * 5, side: Math.random() < 0.5 ? -1 : 1, amp: 0.7 + st.shaken * 0.5, f: 1 }; }
      st.shaken = 0; st.stress = (st.stress || 0) * 0.5; for (const L of Object.values(limbs)) { L[0] = 0; L[1] = 0; }
      if (born) { const sit = born.sit && sitRoom(st.x, f.y); st.mode = sit ? 'sit' : 'idle'; st.idleUntil = t + (sit ? 2 + Math.random() * 2.5 : 0.8 + Math.random() * 0.8); ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x: st.x, y: st.y, sit }); } }
    else if (ALT && st.y > docH() + CFG.size * 0.4) { st.grabN = t - (st.grabAt ?? -9) < 3 ? (st.grabN || 0) + 1 : 1; st.grabAt = t;   // caught and lost again and again: in once more like anyone who arrives, never sinking out of sight for good
      if (st.grabN > 3) { st.grabN = 0; if (st.beh) behEnd(false); Object.assign(st, { floor: null, air: false, hop: false, goal: null, route: null, climb: null, prep: null, mode: 'walk', amt: 0, vx: 0, vy: 0, sitK: 0, bornOnce: false }); realm.at = performance.now(); return; } grabUp(); }
    else if (st.y > docH() + 400) { st.air = false; st.floor = null; st.pounce = null; relEnd('interrupted'); if (!ALT) { st.bornOnce = false; bornTries = 0; st.bornNameTries = 0; } }   // fell off the world (Read less: the page under him became one screen high): in again, down his rope. He used to go on falling below the page for good
    return;
  }
  st.tilt += (0 - st.tilt) * Math.min(1, dt * 6);
  if (st.mode === 'climb') {   // jump, catch the edge, hang a moment, pull himself up and get a knee over
    const C = st.climb; if (!refloor(C.f)) { st.mode = 'walk'; st.air = true; st.climb = null; return; }
    if (!C.down && C.hx == null) { const a = C.f.x1 + HALF_W * 0.5, b = C.f.x2 - HALF_W * 0.5; C.hx = Math.max(a, Math.min(b, C.x0));   // his hands go to the ledge, never beside its end
      const taken = x => ['hugo', 'void', 'ricky', 'zion'].some(id => { const q = id !== WHO && window.CONTACT && window.CONTACT.get(id); return q && !q.held && Math.abs(q.y - pgy(footY(C.f, x))) < 30 && Math.abs(q.x - pgx(x)) < q.r + HALF_W + 6; });   // someone is up there: he climbs up beside them, never into them
      if ((C.f.runs && !standInk(C.f, C.hx)) || taken(C.hx)) for (let d = 2, hx = C.hx; d < 240 && C.hx === hx; d += 2) for (const x of [hx - d, hx + d]) if (x >= a && x <= b && (!C.f.runs || standInk(C.f, x)) && !taken(x)) { C.hx = x; break; }
      if (C.xTo != null && taken(C.xTo)) C.xTo = C.hx; }   // on a heading: onto letters, not the gap between two words
    C.holds = holds(C); if (!C.holds) { (st.climbLog || (st.climbLog = [])).push({ t, why: 'nothing to hold', down: !!C.down, rope: !!C.rope }); console.assert(!DEBUG, 'hugo: climb with nothing under his hands'); st.mode = 'walk'; st.air = true; st.hop = false; st.vx = st.vy = 0; st.climb = null; return; }
    const e = (a, b, u) => a + (b - a) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);   // ease in-out
    if (C.down) {   // hand over hand down a card's side (the hang pose, legs swinging), ~110 px/s, then let go above the ledge
      if (C.land) {   // on his feet, still at the rope: rope.js plays the touchdown (knees take it, the free hand steadies him); once he is steady he turns from the wall and sits or stands
        st.floor = C.f; st.y = footY(C.f, st.x); const R = ENV.__pack && ENV.__pack.rope;
        if (!R || R.settled || t - C.land.t0 > 3) { const sit = !!(C.born && C.born.sit) && seatHolds(C.f, st.x); st.climb = null; st.mode = sit ? 'sit' : 'walk'; st.amt = 0; st.idleUntil = t + (sit ? 2 + Math.random() * 2.5 : 0.5);
          const to = sit ? -0.35 : st.dir > 0 ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.45; if (st.yaw != null) st.turn = { from: st.yaw, to, t0: t, dur: 0.5 + 0.35 * Math.random() }; }   // a pivot on planted feet, not the walk's 0.2 s flip
        return;
      }
      C.yTo = C.f.y - CFG.size * 0.9;   // the ledge as it is now (refloor above): a ledge that shifted mid-climb never leaves him hanging below it, to be snapped up on the drop
      if (C.hang) { C.low ||= 0; C.yTo = C.f.y - innerHeight * 0.42 + C.low; if (C.yTo - st.y < CFG.size) C.low = Math.min(innerHeight * 0.42, C.low + dt * (5 + 9 * tiredK())); C.push = 480 * K * ATT.dir * (0.5 + ATT.haste); }   // no ledge down there: from the middle of the view on he only gives way hand by hand as his arms tire, and his weight goes over to what he looks at (the rope swings with it)
      else if (C.rope) C.yTo = footY(C.f, C.x0);   // on a rope he lowers himself the whole way
      if (C.born && (C.wait || C.k <= 0) && !castClear(C.x0, O.y - CFG.size, C.yTo)) { let bx = null;   // still above the view, his rope not out: a seated being under his line, he picks a spot on the word clear of them before he throws it
        for (let d = 4; d <= 600 && bx == null; d += 4) for (const x of [C.x0 - d, C.x0 + d]) if (x >= C.f.x1 + HALF_W && x <= C.f.x2 - HALF_W && x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && (!C.born.sit || (sitRoom(x, C.f.y) && onInk(x, C.f.y) && seatHolds(C.f, x))) && castClear(x, O.y - CFG.size, footY(C.f, x))) { bx = x; break; }
        if (bx != null) { (st.downLog || (st.downLog = [])).push({ t, ev: 'clear of cast', from: Math.round(C.x0), to: Math.round(bx) }); C.x0 = bx; st.x = bx; C.yTo = footY(C.f, bx); } }
      if (C.wait) { const R = ENV.__pack && ENV.__pack.rope; C.y0 = ropeTop(); C.k = -1;
        if (R && st.warm && R.start()) { C.wait = false; C.k = -R.lead; }
        else if (t - C.t0 > (ENV.__pack ? 8 : 2.5)) { st.fallTo = { f: C.f, sit: C.born.sit }; st.floor = null; st.air = true; st.hop = false; st.y = Math.min(O.y - 8, C.yTo - CFG.size * 2); st.vx = st.vy = 0; st.mode = 'walk'; st.climb = null; return; } }   // pack still loading: wait up to 8 s; no pack at all after 2.5 s: the plain drop onto the chosen ledge, rather than no Hugo
      if (C.born && C.born.sit && !C.wait && C.k > 0 && (!onInk(C.x0, C.f.y) || !seatHolds(C.f, C.x0) || !castClear(C.x0, st.y - CFG.size, C.yTo))) { let bx = null; for (let d = 4; d <= 400 && bx == null; d += 4) for (const x of [C.x0 - d, C.x0 + d]) if (x >= C.f.x1 && x <= C.f.x2 && sitRoom(x, C.f.y) && onInk(x, C.f.y) && seatHolds(C.f, x) && castClear(x, st.y - CFG.size, C.yTo)) { bx = x; break; }
        if (bx != null) C.x0 += Math.max(-140 * dt, Math.min(140 * dt, bx - C.x0)); }   // his seat was picked before the letters settled: he swings over to real ink on the way down
      if (C.rope && C.ft !== t) { C.ft = t; C.fs = C.wait ? 0 : 0.05; }   // rope: 50 ms of lowering per rendered frame at most (a frame's substeps share it), so a stalled frame never jumps him
      if (C.rope) {   // (owner 12-10: no phasing onto the ledge) he lowers himself at his own pace, brakes on the rope as his feet near the ledge, and touches down at the speed he braked to
        const h = Math.max(0, Math.min(dt, C.fs)); C.fs -= h; C.k += h; C.ph = 'hang';
        if (C.vc == null) { C.vc = 230 * (0.88 + 0.24 * Math.random()); C.bz = CFG.size * (0.4 + 0.25 * Math.random()); C.vmin = C.vc * (0.22 + 0.16 * Math.random()); C.v = 0; }   // this descent's cruise, braking zone and touch speed (owner 12-18: the old 110 px/s, a body-long brake and a slow pick-up made it far too long)
        if (C.k <= 0 || C.wait) { st.y = C.y0; st.x = C.x0 - ropeFace() * ROPE_OFF; C.u = 0; return; }   // the rope falls in first; he follows it
        const rd = ENV.__pack?.rope?.dbg, ri = rd && rd.x ? rd.x.length - 1 : -1;   // the rope's free end: how fast it still moves, from where it lies frame to frame (smoothed; a substep's velocity is contact jitter)
        if (ri >= 0 && C.tt !== t) { const df = Math.min(0.05, t - (C.tt ?? t)); if (C.tp && df > 0) C.tv = (C.tv ?? 100) + (Math.hypot(rd.x[ri] - C.tp[0], rd.y[ri] - C.tp[1]) / df - (C.tv ?? 100)) * Math.min(1, df * 5); C.tp = [rd.x[ri], rd.y[ri]]; C.tt = t; }
        const heap = !C.hang && !C.calm && ri >= 0 && (C.tv ?? 100) > 6 && (C.hold = (C.hold || 0) + (C.yTo - st.y < C.bz ? h : 0)) < 1.2; if (!heap && C.yTo - st.y < C.bz) C.calm = true;   // the free end still falling or sliding on the ledge: above it he lets the line out slowly (1.2 s at most), so his feet never land on a moving heap
        const rem = C.yTo - st.y, vt0 = Math.max(C.hang ? 0 : C.vmin, C.vc * Math.min(1, rem / C.bz)), vt = heap && rem < C.bz ? Math.min(vt0, C.vmin * 0.3) : vt0; C.v += (vt - C.v) * Math.min(1, h * 12); st.y = Math.min(C.yTo, st.y + C.v * h);
        C.u = Math.max(0, Math.min(C.hang ? 0.74 : 1, (st.y - C.y0) / Math.max(1, C.yTo - C.y0)));
        const hx = ENV.__pack?.rope?.hx, wx = C.hang ? 0 : (q => q * q * (3 - 2 * q))(Math.max(0, Math.min(1, 1 - (C.yTo - st.y) / (CFG.size * 0.6))));   // the last 0.6 of a body: his feet reach for his spot, the swing dies in his legs
        const bx = (hx == null ? C.x0 : hx) - ropeFace() * ROPE_OFF; st.x = bx + (C.x0 - bx) * wx;
        if (!C.hang && st.y >= C.yTo) { st.floor = C.f; st.y = C.yTo; st.x = C.x0; C.land = { t0: t, v: C.v }; C.ph = 'land'; C.u = 0; ENV.__pack.rope.landed(null, { v: C.v / C.vc, sit: !!(C.born && C.born.sit) });   // feet on the ledge: they take his weight (rope.js absorbs it in his knees), he steadies, then turns and sits or stands
          if (C.born) ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x: st.x, y: st.y, sit: !!C.born.sit }); }
        return;
      }
      const k = t - C.t0, dur = Math.max(0.6, Math.abs(C.yTo - C.y0) / 110); C.ph = 'hang'; C.u = Math.max(0, Math.min(1, k / dur));
      st.y = C.y0 + (C.yTo - C.y0) * C.u; st.x = C.x0 + Math.sin(k * 6) * 1.5;
      if (C.u >= 1) { st.climb = null; st.mode = 'walk'; st.air = true; st.hop = false; st.vx = C.up ? Math.sign((C.f.x1 + C.f.x2) / 2 - st.x) * (HALF_W * 2 + 6) / Math.sqrt(2 * CFG.size * 0.9 / G) : 0; st.vy = 0; st.dropF = C.f; }   // the last body height: a drop he lands from
      return;
    }
    const top = (C.top = footY(C.f, C.hx)), hangY = top + SHOULDER_H + ARMLEN * 0.93, rise = Math.max(0, C.y0 - hangY), v0 = Math.sqrt(2 * G * (rise + 10 * K)), T1 = C.T1 ??= Math.max(0.24, (v0 - Math.sqrt(20 * K * G)) / G), T2 = T1 + C.hang, T3 = T2 + C.pull, k = t - C.t0;   // the hang pose's arms (up, a little out and forward) reach 0.93 of their length above his shoulders   // the ink's own top under his hands (f.y is the line's cap: over x-height letters his hands held air and he ended the pull standing above them)
    if (k < T1) { C.ph = 'reach'; C.u = k / T1; st.y = T1 > 0.24 ? C.y0 - v0 * k + G * k * k / 2 : e(C.y0, hangY, C.u); st.x = C.x0 + (C.hx - C.x0) * C.u; }   // the leap carries him in under the ledge
    else if (k < T2) { C.ph = 'hang'; C.u = (k - T1) / C.hang; st.y = hangY + Math.sin(C.u * Math.PI) * 3; st.x = C.hx; }
    else if (k < T3) { C.ph = 'pull'; C.u = (k - T2) / C.pull; st.y = e(hangY, footY(C.f, C.xTo ?? C.hx), C.u); st.x = e(C.hx, C.xTo ?? C.hx, C.u); }   // up the face and over the top
    else { st.floor = C.f; if (C.xTo != null) st.x = C.xTo; st.y = footY(C.f, st.x); st.mode = 'walk'; st.land = 0.25; st.climb = null; }
    return;
  }
  const f = st.floor; if (!f) return;
  if (!refloor(f)) { poke('ledge gone'); st.floor = null; st.air = true; st.hop = false; st.vx = 0; st.vy = 0; st.mode = 'walk'; return; }   // his ledge is gone (a view switch): he drops from where he is in the page to the next one
  st.y = footY(f, st.x);
  const early = t - (st.heldT ?? -9) < 3;   // set down ahead of the visitor (ahead()): the page is still coming to rest under him, sections fade in and frames load: nothing is judged yet
  if (!early && inkGuard(f, dt)) return;   // ink.js: no ink under his soles / seat: onto ink he can reach, or down
  // the page shifted under him (an app loaded, a block grew): if his spot now runs through words, step off and fall to a clear floor
  const room = () => pass(st.x, f.y - 4, (st.mode === 'sit' ? SIT_H : st.mode === 'crawl' || (st.crawlK || 0) > 0.05 ? (st.lowH || CRAWL_H) : CFG.size) + 4, undefined, false);   // staying needs less than arriving: his own line settling a few px (fonts, the hero) is no reason to fall; nor is the nav, which rides with the view (a scroll), not the world
  if ((f.screen || f.ground) && st.z === 0 && st.mode !== 'lane' && !st.held && !room()) {   // the catch floor runs through words: never in front of them. Behind them (dimmed, out again where his whole body clears: backOut) while a support is found; with no back lane here, the nearest clear spot along the edge (he cannot walk out of a word he is already in: every step is a wall)
    if (ALT) { const x = nearSpot(f); if (x != null) st.x += Math.sign(x - st.x) * Math.min(Math.abs(x - st.x), 80 * dt); }
    else if (laneHop(-1)) st.backUntil = t + 3;
    else { let x = null; for (let k = 1; k < 40 && x == null; k++) for (const q of [st.x + k * 20, st.x - k * 20]) if (q > O.x + HALF_W && q < O.x + innerWidth - HALF_W && clear(q, f.y, CFG.size + 4)) { x = q; break; } if (x != null) st.x = x; }
    st.catchTry = 0;
  }
  if (!early && !f.ground && !f.screen && st.mode !== 'prep' && !st.enter && !room() && performance.now() - scrolledAt > 250 && !(performance.now() - scanAt > 100 && (scan(), room()))) { if (ALT) { const x = nearSpot(f); if (x != null && Math.abs(x - st.x) > 0.5) { st.x += Math.sign(x - st.x) * Math.min(Math.abs(x - st.x), 80 * dt); return; } if (st.mode !== 'crawl' && pass(st.x, f.y - 4, CRAWL_H + 4)) { if (x != null) st.dir = Math.sign(x - st.x) || st.dir; st.mode = 'crawl'; st.crawlT = t; st.amt = 0; return; } }   // no room to stand right here (a low ceiling): on all fours toward room, never frozen in place   // ALT: the page moved text onto his spot: he shuffles to the nearest free one on his ledge, he does not fall off it
    poke('no room: ' + st.mode); st.air = true; st.vx = 0; st.vy = 0; st.floor = null; st.mode = 'walk'; return; }   // a stale scan (the hero settling a few px) is no reason to fall; look again first (mid-scroll: neither a fall nor a rescan until it stops)
  if ((st.markAt || 0) < t) { seenAt.set(cell(st.x, st.y), t); st.markAt = t + 1; }
  if (!st.anchor || Math.hypot(st.x - st.anchor.x, st.y - st.anchor.y) > 160) st.anchor = { x: st.x, y: st.y, t };
  if (st.mode === 'lane') {   // mid-hop between lanes: nothing else happens until he lands in the new one
    const H = st.hopL, u = Math.min(1, (t - H.t0) / H.dur), e = u * u * (3 - 2 * u);
    st.zs = H.from + (H.to - H.from) * e; st.hopY = Math.sin(Math.PI * u) * CFG.size * 0.16;
    if (u >= 1) { st.z = H.to; st.zs = H.to; st.hopY = 0; st.hopL = null; st.mode = 'walk'; st.land = 0.12; st.backUntil = t + (st.peek ? 2 + Math.random() * 2 : 4 + Math.random() * 2);   // behind: a transit (<= 6 s) or a peek (<= 4 s)
      if (H.to === 0 && st.peek) { st.peek = false; st.peekAt = t + 20 + Math.random() * 10; }
      if (!(st.route && st.route.length && nextLeg()) && !st.goal) { st.mode = 'idle'; st.idleUntil = t + 0.6; } }
    return;
  }
  // in the back lane: out again once its time is up or the section's w closes the lane (where he fits on the content). Only an exit
  // goal may hold this off: a goal he cannot finish kept him behind the words for half a minute
  if (st.z !== 0 && !(st.route && st.route.length && (st.goal || st.mode === 'lane')) && (t > (st.backUntil || 0) || !st.lanes.includes(st.z)) && st.mode !== 'prep' && st.mode !== 'crawl' && (st.sitK || 0) < 0.04 && (!st.relBusy || t > (st.backUntil || 0) + 3)) {   // a bird order holds the way out for 3 s at most
    if (!laneHop(0) && !(st.goal && st.goal.exit) && (st.backTry || 0) < t) { st.backTry = t + 3; if (!backOut(f) && !st.goal && t > (st.backUntil || 0) + 3) { st.z = 0; st.peek = false; st.floor = null; st.air = true; st.vx = 0; st.vy = 0; st.mode = 'walk'; poke('dropped back out onto the page'); return; } }
  }
  if (f.screen && st.idleUntil > t + 1.2) st.idleUntil = t + 1.2;   // the screen's edge is no home: no dwell there (a sit, a sulk, a hemmed-in wait) outlives a second
  { const R = ENV.__pack && ENV.__pack.rope; if (R && R.busy && R.ph !== 'down' && !R.free) { if (!st.air && !st.held && (st.mode === 'walk' || st.mode === 'sit' || st.mode === 'idle')) { if (!(st.goal && st.goal.rope)) { if (st.mode === 'walk') { st.mode = 'idle'; st.amt = 0; } st.goal = null; st.route = null; st.idleUntil = Math.max(st.idleUntil, t + 0.6); } }   // but for the steps the line itself asks for (rope.js) he stays where he is (sitting or standing) while his hands work the rope
    if (st.ropeHeld !== R.ph) { st.ropeHeld = R.ph; (st.actLog || (st.actLog = [])).push({ t, act: 'stay', why: 'the rope is in his hands (' + R.ph + ')' }); } } else st.ropeHeld = null; }   // (rope.js) coiling or stowing: no new act until the rope is in the pack
  if (st.mode !== 'prep' && !st.ropeHeld) { if (f.screen && !st.relOrder) autonomy(f); else if (st.beh && !st.relOrder && t > (st.autAt || 0) && !(st.z !== 0 && st.route && st.route.length)) { st.autAt = t + 0.1; autonomy(f); } relStep(f); }   // an act under way goes on to its next part when the last one is over, not at the bond's beat (up to 0.75 s of standing between a wish and its first step: 12-24)
    // and he decides every frame there, not at REL's beat (not while the rope is in his hands)
  if (st.dazed && st.mode === 'walk') { st.mode = 'idle'; st.idleUntil = t + 0.5; }   // seeing stars: he stands where he is
  if (st.mode === 'walk') {
    if (st.enter) {   // the entrance: in from the screen's side along the ledge's line, feet in step with the ground, slowing into the spot
      const E = st.enter, u = E.u = Math.min(1, (E.u || 0) + Math.min(dt, 0.05) / E.dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, nx = E.x0 + (E.x - E.x0) * e;   // in-out: a first step in from the edge, slowing into the spot   // progress per rendered frame (50 ms at most): the heavy first second renders few frames, and the walk must be seen
      st.ph += Math.abs(nx - st.x) / cycleLen(); st.x = nx; st.amt = u < 0.8 ? Math.min(1, st.amt + dt * 3) : Math.max(0.2, st.amt - dt * 3); st.brake = 1;
      (st.enterLog || (st.enterLog = [])).length < 400 && st.enterLog.push([Math.round(nx - O.x), Math.round(st.y - O.y)]);   // every rendered frame of the walk-in, viewport px (the harness's entrance check)
      if (u >= 1) {
        if (E.sit && !E.moved && !sitRoom(st.x, f.y)) {   // the letters moved under him since he set out (the web font landed): the nearest spot along the name with sitting room, a few more steps
          let nx = null; for (let k = 1; k < 25 && nx == null; k++) for (const q of [st.x + k * 6, st.x - k * 6]) if (q > f.x1 + HALF_W * 0.6 && q < f.x2 - HALF_W * 0.6 && sitRoom(q, f.y)) { nx = q; break; }
          if (nx != null) { E.moved = 1; E.x0 = st.x; E.x = nx; E.u = 0; E.dur = 0.3 + Math.abs(nx - st.x) / 160; return; }
        }
        st.enter = null; st.amt = 0; const sit = E.sit && sitRoom(st.x, f.y); if (E.sit && !sit) poke('no sitting room at arrival'); st.mode = sit ? 'sit' : 'idle'; st.idleUntil = t + (sit ? 5 + Math.random() * 6 : 0.8 + Math.random() * 0.8); if (!E.again) ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x: st.x, y: st.y, sit }); }   // on the name he sits a while first; the dove hears he is in
      return; }
    if (st.land > 0) return;   // the landing's beat (st.land decays in frame())
    if ((st.antic || 0) > 0) { st.antic -= dt; return; }   // anticipation wind-up: a subtle crouch before the first step (Disney #2)
    if (st.goal && !(st.relOrder && st.relOrder.ex === 'stalk')) { if (st.pw && st.pw.ph === 'wait') { st.stuckG = null; } if (st.spotX == null || t - (st.spotSeen || 0) > 0.5 || Math.abs(st.x - st.spotX) > CFG.size * 0.12 || st.spotF !== f.el) { st.spotX = st.x; st.spotF = f.el; st.spotT = st.spotSeen = t; } else if (st.spotSeen = t, 0) ; else if (t - st.spotT > 3.5) { st.spotT = t; giveUp('seconds on one spot'); st.amt = 0; st.mode = 'idle'; st.idleUntil = t + 0.3; return; }   // whatever holds him: he wants something else
      if (st.stuckG !== st.goal || Math.abs(st.x - st.stuckX) > (ALT ? 2 : 12)) { st.stuckG = st.goal; st.stuckX = st.x; st.stuckAt = t; } else if (t - st.stuckAt > (ALT ? 2 : 3)) { st.stuckAt = t; if (!ALT) { st.amt = 0; giveUp('walked into someone'); st.dir = -st.dir; st.mode = 'idle'; st.idleUntil = t + 0.6; return; } st.goal = null; st.route = null; if (st.beh) st.beh.failed = 1; st.mode = 'idle'; st.idleUntil = t + 0.3; return; } }   // Hugo too (3 s): pinned by a seated body (contact.js pushes him back a few px a frame) he walked in place for the goal's 25 s, again and again. ALT: 2 s in a walk that goes nowhere (timed per goal: a new goal after a standstill is no stall) the goal is dropped (the idle rule then takes him to a free spot)
    if ((st.sitK || 0) > 0.04 || (st.crawlK || 0) > 0.05) { st.amt = 0; return; }   // still getting up
    if (st.throwing) { st.amt = Math.max(0, st.amt - dt * 6); return; }   // he plants his feet to throw or lift the bird
    // Purpose: where he walks comes from his drives (autonomy(), via the Mortal Agent kernel) or from REL; with no goal he
    // does not wander off on a whim, he stands and the next beat decides. Being seen: back in view, he stops working his way there.
    if (inView() && st.toView) { st.toView = false; st.away = 0; if (st.goal?.toView) st.goal = null; }
    if (!st.goal) { st.spotX = null; st.mode = 'idle'; st.idleUntil = t + jitterT(0.4); return; }
    const d0 = st.dir; st.brake = 1;
    if (st.goal) {
      const g = st.goal;
      if (!refloor(g.f) || t > g.until) giveUp('never got there');   // could not get there: try elsewhere for a while
      else if (!g.rel && g.f !== f && !pass(g.x, g.f.y, CFG.size + 4)) giveUp('no room there now');   // the spot filled in since he chose it (the phone's bar slid over it): not a place to pace toward until the timeout
      else if (g.f === f) {
        if (Math.abs(g.x - st.x) < (g.auto && !g.onInk && (g.x - st.x) * st.dir < 0 ? Math.max(g.tol || 8, CFG.size * 0.16) : g.tol || 8)) {   // a few px behind him: near enough, he does not turn round for them
          if (bodyAt(st.x)) { const s = freeSpot(f, st.x, 0, CFG.size * 4); if (s != null && Math.abs(s - st.x) > 3) { st.goal = { f, x: s, until: t + 8, tol: 3, mind: g.mind, auto: 1, leg: g.leg }; return; } }   // never stops inside someone: on to the nearest free ink
          if (ALT && !clear(st.x, f.y, CFG.size + 4) && clear(g.x, f.y, CFG.size + 4)) st.x = g.x;   // ALT: the last few px onto the clear spot he chose (stopping short of it left him in front of a label, and the walk on looped)
          if (f.runs && !g.leg && !g.onInk && !standInk(f, st.x)) { const s = inkSpot(f); if (s != null && Math.abs(s - st.x) > 1) { st.goal = { ...g, x: s, until: t + 3, tol: 1.2, onInk: 1 }; return; } }   // a walk never ends with a sole over a gap: he takes the nearest ink that holds both feet
          st.goal = null;
          if (g.leg && nextLeg()) return;   // a waypoint: on to the next leg
          if (g.rel) { relArrive(f); return; }
          if (ALT && !clear(st.x, f.y, CFG.size + 4)) { const x = idleSpot(f); if (x != null) { goTo(f, x, { auto: 1 }); return; } }   // ALT: an arrival in front of a label walks on to where he covers nothing
          if (g.food) { st.mode = 'idle'; st.idleUntil = t + 0.4; return; }   // the next beat leans in for the bite
          const M = ENV.MORTAL; if (M) { if (g.goalId) M.goalDone(WHO, g.goalId); if (g.auto || g.toView) M.done(WHO); }
          if (st.z !== 0) { if (!laneHop(0)) { st.mode = 'idle'; st.idleUntil = t + 0.5; } return; }   // behind the page is no place to dwell: out where he fits
          const n = ENV.REL ? ENV.REL.needs(WHO) : { energy: 1 };   // there he sits if he is tired (or it is night), else stands a while and looks (a trip ends in a dwell)
          if (g.auto || (ALT && g.toView)) { st.mode = 'idle'; st.idleUntil = t + 0.6; }   // ALT: back in view is no 8-20 s dwell, his repertoire goes on   // a move of his own: the repertoire (autonomy) decides what the arrival is for
          else if (!ALT && inView() && sitRoom(st.x, f.y) && (n.energy < 0.6 || (M && M.env.night))) { st.mode = 'sit'; st.idleUntil = t + 2 + Math.random() * 3; }   // a breather; how long he stays is his own brain's to say (it was 10 to 30 s: 12-24)
          else { st.mode = 'idle'; st.idleUntil = t + (ALT || WHO === 'hugo' ? 0.4 + Math.random() * 0.8 : 8 + Math.random() * 12); }   // (his own brain says what is next: no dwell of 8 to 20 s, that was him standing about)
          return;
        }
        st.dir = Math.sign(g.x - st.x) || st.dir; st.brake = Math.abs(g.x - st.x) / (walkSpeed() * 0.6);   // the last 0.6 s of the way: shorter, slower steps into the stop
      } else if (g.f.y < f.y - 4) {   // above him
        const UP = ALT && f.ground && !floors.some(c => c !== f && !c.ground && c.y < f.y - 8 && f.y - c.y <= UP0) ? 1e4 : UP0;   // at the bottom of his realm with nothing in reach: one great leap, not a life down there
        const dh = f.y - g.f.y, under = st.x >= g.f.x1 + HALF_W - 1 && st.x <= g.f.x2 - HALF_W + 1 && pass(st.x, g.f.y, CFG.size + 4);   // a goal clamped to the ledge's end counts as under it (a strict test had him turning on the spot for 25 s)   // under it, and with room on top right here (else he walks to the spot he chose first)
        const side = dh > UP && (ALT ? g.f.box : g.f.vis) ? [g.f.x1 - HALF_W, g.f.x2 + HALF_W].filter(x => onFloor(f, x) && pass(x, f.y, CFG.size + 4)).sort((a, b) => Math.abs(a - st.x) - Math.abs(b - st.x))[0] : null;   // ALT on phones: a box too tall to leap (the phone mock) is climbed by its side, hand over hand, the way he comes down one
        if (side != null) { if (Math.abs(side - st.x) < 6) { st.mode = 'climb'; st.floor = null; st.amt = 0; st.climb = { f: g.f, t0: t, down: true, up: true, y0: st.y, x0: st.x, xTo: null }; return; } st.dir = Math.sign(side - st.x) || st.dir; }
        else if (dh > UP) {   // too high in one go: climb the highest thing he can reach from here, a stepping stone toward it
          const reach = UP; let q = null;
          for (const c of floors) if (c !== f && !c.ground && c.y < f.y - 8 && c.y >= f.y - reach && st.x > c.x1 + HALF_W && st.x < c.x2 - HALF_W && clear(st.x, c.y, CFG.size + 4) && (!q || c.y < q.y)) q = c;
          if (q) { st.mode = 'prep'; st.prep = { f: q, dh: f.y - q.y, until: t + 0.18 + Math.random() * 0.14, climb: f.y - q.y > CFG.size * 1.2 }; st.amt = 0; return; }
          let nb = null;   // none right above him: walk to the nearest one he could climb, then climb it
          for (const c of floors) if (c !== f && !c.ground && c.y < f.y - 8 && c.y >= f.y - reach && c.x2 - c.x1 > 2 * HALF_W + 24 && clear(Math.max(c.x1 + HALF_W + 10, Math.min(c.x2 - HALF_W - 10, st.x)), c.y, CFG.size + 4) && (!nb || Math.min(Math.abs(st.x - c.x1), Math.abs(st.x - c.x2)) < Math.min(Math.abs(st.x - nb.x1), Math.abs(st.x - nb.x2)))) nb = c;
          if (nb && !g.rel) { st.goal = { f: nb, x: Math.max(nb.x1 + HALF_W + 10, Math.min(nb.x2 - HALF_W - 10, st.x)), until: t + 30, mind: 'step up' }; return; }
          giveUp('too high');   // nothing to step up on
        }
        else if (under) { st.mode = 'prep'; st.prep = { f: g.f, dh, until: t + 0.18 + Math.random() * 0.14, climb: dh > CFG.size * 1.2 }; st.amt = 0; return; }   // wind up first
        else st.dir = Math.sign(g.x - st.x) || st.dir;   // toward the spot he chose on it, then up
      } else {   // below him: head for the edge of this floor nearest to it and step off
        const ok = q => q && !(q.ground && q.y - f.y > innerHeight * 0.8) && q.y <= Math.max(g.f.y, O.y + innerHeight - 10), lands = (d, any) => { const x = d < 0 ? f.x1 - HALF_W : f.x2 + HALF_W; return [landingBelow(x, f.y), landingBelow(x + d * HALF_W * 2, f.y)].some(q => ok(q) && (any || q === g.f)); },   // the drop dropTo() would take
          alt = ([-1, 1].filter(d => lands(d)).length ? [-1, 1].filter(d => lands(d)) : [-1, 1].filter(d => lands(d, 1))).sort((a, b) => Math.abs((a < 0 ? f.x1 : f.x2) - st.x) - Math.abs((b < 0 ? f.x1 : f.x2) - st.x))[0];
        const tx = alt ? (alt < 0 ? f.x1 - 20 : f.x2 + 20) : g.x > f.x1 && g.x < f.x2 ? (g.x - f.x1 < f.x2 - g.x ? f.x1 - 20 : f.x2 + 20) : g.x;
        st.dir = Math.sign(tx - st.x) || st.dir;
      }
    }
    if (st.relOrder && st.relOrder.ex === 'stalk') { const d = ENV.__scion; if (d && d.face === Math.sign(st.x - d.x)) { st.amt = Math.max(0, st.amt - dt * 8); return; } }   // it is looking: freeze
    if (st.dir !== d0 && st.amt > 0.5) { st.lean = (st.lean || 0) + d0 * 0.03; }   // a turn keeps the stride (owner 12-04: a skid zeroed amt and slid st.x with no phase — he ice-skated instead of walking)
    if (st.skid > t) { st.skid = 0; }   // leftover slide from before this fix: drop it, the step below is the walk
    if (st.turn) return;   // a turn: planted on one foot, the legs do not cycle
    { const lim = st.dir > 0 ? Math.min(f.x2, O.x + innerWidth - HALF_W * 0.7) - HALF_W * 0.4 - st.x : st.x - Math.max(f.x1, O.x + HALF_W * 0.7) - HALF_W * 0.4;   // a ledge end or the screen's edge ahead: shorter steps into it, as into a goal
      if (lim < walkSpeed() * 0.6) st.brake = Math.min(st.brake, Math.max(0, lim) / (walkSpeed() * 0.6)); }
    const go = gait(st.amt);   // from a standstill: 0.4 s to full stride, leaning into it (frame()); the stop settles in idle below
    const k = (st.spdK || 1) * (ENV.REL ? ENV.REL.body(WHO).speedK : 1) * (st.carrying ? 0.7 : 1) * (0.82 + 0.28 * (st._n ? st._n.energy : 0.65));   // a run, a creep, a sore leg, a bird in hand; tired he walks slower
    // Someone on the way (passing(), above): one of the two has the right of way, the other goes round in the back lane, waits, or turns back.
    const g0 = st.goal, W = st.pw && st.pwT === t ? st.pw : null, pgo = x => x - scrollX + O.x;
    if (W && W.land != null && g0 && g0.f === f) { const x = freeSpot(f, pgo(W.land), 0, CFG.size); if (x == null) { giveUp('someone is there'); st.mode = 'idle'; st.idleUntil = t + jitterT(0.7, 0.4); return; } if (Math.abs(x - g0.x) > 2) { g0.x = x; g0.tol = 3; } const s = Math.sign(x - st.x); if (s && s !== st.dir) { if (t < (st.landAt || 0) || t - (st.turnT ?? -9) < 1.2) { giveUp('no free place there'); st.mode = 'idle'; st.idleUntil = t + jitterT(0.4, 0.4); } else st.landAt = t + 1.2; return; } }   // somebody stands where he was going: the nearest place that is free
    if (W && W.back) { giveUp('no way past ' + W.who); if (W.face != null) lookAt({ x: pgo(W.face), y: st.y - CFG.size * 0.7, what: W.who }, 1.4); st.mode = 'idle'; st.idleUntil = t + jitterT(0.8, 0.4); return; }   // he gives this way up; passing.js keeps it shut for a while
    if (!W || W.k >= 0.06) st.askT = null;
    const pv = W ? W.k : 1; let nx = st.x + st.dir * walkSpeed() * go * dt * k * Math.max(pv, 0);
    if (W && W.stop != null && (nx - pgo(W.stop)) * st.dir > 0) nx = (pgo(W.stop) - st.x) * st.dir > 0 ? pgo(W.stop) : st.x;
    if (W && W.k < 0.06) { if (st.askT !== W.who) { st.askT = W.who; st.askAt = t + jitterT(0.7, 0.3); } else if (t > st.askAt) { st.askAt = t + 3; window.__castAsk?.(W.who, WHO); } if (W.face != null) lookAt({ x: pgo(W.face), y: st.y - CFG.size * 0.7, what: W.who }, 0.6); st.amt = Math.max(0, st.amt - dt * 3); return; }   // no room yet: he stops short of them, looks at them and waits
    const toEnd = st.dir > 0 ? Math.min(f.x2, O.x + innerWidth - HALF_W * 0.7) - st.x : st.x - Math.max(f.x1, O.x + HALF_W * 0.7);
    const past = (st.dir > 0 ? nx + HALF_W * 0.4 > Math.min(f.x2, O.x + innerWidth - HALF_W * 0.7) : nx - HALF_W * 0.4 < Math.max(f.x1, O.x + HALF_W * 0.7)) || (st.edgeAt > 0 && t >= st.edgeAt && toEnd < HALF_W * 1.2);   // he has looked over the edge already: on he goes, though he swayed back a px since
    if (toEnd < HALF_W * 1.1 && st.goal && st.goal.f !== f) { const q = gapHop(f); if (q && q.f === st.goal.f && Math.abs(q.f.y - f.y) < CFG.size * 0.3) { if (crossed(q.x)) { st.amt = Math.max(0, st.amt - dt * 3); return; } st.edgeAt = 0; st.dropF = q.f; st.mode = 'prep'; st.prep = { f: q.f, dh: q.d > CFG.size * 0.9 ? CFG.size * 0.2 : 0, until: t + 0.12 + Math.random() * 0.1, climb: false, over: q.x }; st.amt = 0; return; } }   // the gap between two words of one line: a small hop, nothing to stop and look at (on the phone he stood before it for half a minute: 12-24)
    if (past) {   // a ledge (or the side of the screen): stand at the edge a moment and look down (Shimeji, Celeste's teeter), then step off onto the ledge below or turn back
      if (!(st.edgeAt > 0) && !(ALT && (t - (st.edgeT ?? -9) < 4 || (st.goal && st.goal.toView)))) { st.edgeT = t; st.edgeAt = t + 0.3 + Math.random() * 0.3; st.mode = 'idle'; st.idleUntil = st.edgeAt; st.amt = 0; if (inView()) gest = { name: 'peer', t0: t, dur: 1, side: st.dir, amp: 1, f: 1 }; return; }
      st.edgeAt = 0;
      if (st.goal) { const q = hopOver(f); if (q && q.f === st.goal.f) { st.dropF = q.f; st.mode = 'prep'; st.prep = { f: q.f, dh: 0, until: t + 0.18 + Math.random() * 0.14, climb: false, over: q.x }; st.amt = 0; return; } }
      if (dropTo(nx, f.y)) { st.mode = 'prep'; st.prep = { f: st.dropF, until: t + 0.12, drop: true, nx }; st.amt = 0; return; }
      if (st.goal) { const q = hopOver(f); if (q) { st.dropF = q.f; st.mode = 'prep'; st.prep = { f: q.f, dh: 0, until: t + 0.18 + Math.random() * 0.14, climb: false, over: q.x }; st.amt = 0; return; } }   // ALT: no drop from this end, but the next ledge across the gap: a stepping stone on the way (the phone top's end to the Tech rule)   // a crouch, then a small forward arc onto the ledge he looked at (prep below), not past it (behind a picture in the way)
      if (st.goal && st.goal.toView && st.away >= 4 && lost()) return;   // left off camera with no ledge he can step down to: the lost case
      if (st.goal) giveUp('no way down');   // nothing to step down to: that place is not reachable from here (no pacing to the edge and back)
      st.dir = -st.dir; st.mode = 'idle'; st.idleUntil = t + jitterT(0.8 + Math.random() * 1.5); return;
    }
    if (toEnd > HALF_W * 1.8) st.edgeAt = 0;
    if (f.runs && Math.abs(footY(f, nx) - st.y) > 6) {   // the next letter is taller or shorter than the one he is on: a small hop up / step down onto it (the walk itself takes the smaller steps)
      const ny = footY(f, nx); st.dropF = f; st.air = true; st.hop = true; st.floor = null; st.vy = -Math.sqrt(2 * G * (Math.max(0, st.y - ny) + 12)); st.vx = st.dir * Math.max(40, walkSpeed() * 0.8); st.amt = 0; return; }
    if (pass(nx + st.dir * 10, f.y, CFG.size + 4)) { if (!(st.amt > 0) && !legsBusy()) st.ph = (PL.sd === 'R' ? 0.5 : 0) + 0.01;   // from a standstill the first step is the free foot's: the loaded one starts its stance where it stands
      st.mv = (st.mv || 0) + Math.abs(nx - st.x); st.x = nx; st.ph += dt * sty.cadence * k * Math.max(0.5, pv); st.amt = Math.min(1, st.amt + dt * 2.5, Math.max(0.25, Math.min(st.brake, 0.35 + 0.65 * pv))); st.slideDir = st.dir; }   // the walk phase advances with distance (one cycle per cycleLen), so feet never slide
    else if (!st.relBusy && inView() && pass(nx + st.dir * 10, f.y, LOW_MIN + 4) && pass(st.x, f.y, LOW_MIN + 4) && !walls.some(w => w.crawl && w.f === f && w.dir === st.dir && t - w.t < 30) && (st._lk = pickLow(f, nx + st.dir * 10))) { lowGo(st._lk); st.mode = 'crawl'; st.crawlT = st.crawlS = t; st.amt = 0; }   // too low to walk under, room to crawl (a gap you can see): down on his hands and knees
    else {
      st.amt = Math.max(0, st.amt - dt * 5);
      if (st.amt === 0) blocked(f);
    }
  } else if (st.mode === 'prep') {   // knees bend, arms swing back: the wind-up before a jump
    if ((st.sitK || 0) > 0.04) { st.prep.until += dt; if (st.prep.t0 != null) st.prep.t0 += dt; return; }   // on his feet first
    if (t > st.prep.until) {
      const P = st.prep;
      if (P.drop) { st.air = true; st.hop = true; st.vx = st.dir * 70 * K; st.vy = -120; st.x = P.nx; st.mode = 'walk'; fallBehind(P.nx, f.y, P.f.y); return; }   // the step-down's push-off
      if (P.pounce) { const dx = P.pounce.x - st.x; st.air = true; st.hop = true; st.pounce = P.pounce; st.floor = null; st.dir = Math.sign(dx) || st.dir; st.vx = Math.sign(dx) * Math.min(260, Math.abs(dx) * 1.9); st.vy = -380; st.mode = 'walk'; return; }
      // P.over: the top of the thing in front of him, not a ledge overhead: the hop carries him across onto it
      if (!P.climb) { st.air = true; st.hop = true; st.floor = null; st.vy = -Math.sqrt(2 * G * (P.dh + 26)); st.mode = 'walk';
        st.vx = P.over != null ? (P.over - st.x) / (Math.sqrt(2 * (P.dh + 26) / G) + Math.sqrt(52 / G)) : st.dir * 40; }
      else { st.mode = 'climb'; st.floor = null; st.climb = { f: P.f, t0: t, y0: st.y, x0: st.x, xTo: P.over, hang: (0.25 + Math.random() * 0.35) * (st.hangK || 1), pull: 0.75 + Math.random() * 0.35 }; }
    }
  } else if (st.mode === 'crawl') {   // on hands and knees under something too low to stand in, until there is room again
    if ((st.crawlK || 0) < 0.9) return;   // still getting down
    if (!st.low) lowGo('hands_knees');
    // Crawling is a way through, not a place to be: when nowhere on this ledge he can stand (it slid up under the page's bar with him on it: Read less, 12-24, 25 s on all fours), he gets
    // off it, down to the next one; when he can stand somewhere, that is where he crawls to.
    if (t - (st.crawlS ?? t) > 2.5 && !(t < (st.crawlLook || 0))) { st.crawlLook = t + 1.5; let s = null; for (let d = 8; d < f.x2 - f.x1 && s == null; d += 8) for (const x of [st.x + st.dir * d, st.x - st.dir * d]) if (onFloor(f, x) && pass(x, f.y, CFG.size + 4)) { s = x; break; }
      if (s != null) { if (t - st.crawlS > 6 && Math.sign(s - st.x) !== st.dir) { st.dir = -st.dir; st.crawlS = t; } }
      else if (landingBelow(st.x, f.y + 4)) { st.inkFell = { f, x: st.x, t }; st.floor = null; st.air = true; st.hop = true; st.vy = -70; st.vx = st.dir * 40; st.mode = 'walk'; st.amt = 0; st.goal = null; st.route = null; poke('no room to stand here'); return; } }
    const L = st.low, M = LOW[L.m], k = (ENV.REL ? ENV.REL.body(WHO).speedK : 1) * (0.8 + 0.3 * (st._n ? st._n.energy : 0.65)), pu = M.pulse ? 1 + M.pulse * Math.sin(2 * Math.PI * st.ph) : 1;   // scoot and army crawl go in pushes
    if (L.b < 1) L.b = Math.min(1, L.b + dt / (0.3 + 0.2 * L.P.amp));
    if (!(t < (st.lowGapAt || 0))) { st.lowGapAt = t + 0.15; st.lowGap = Math.min(gapAt(st.x, f.y), gapAt(st.x + st.dir * 12, f.y)); }
    const G = window.__lowGait, pace = G && G.mode === L.m && G.pace > 0 ? G.pace : M.pace, W = st.pw && st.pwT === t ? st.pw : null; let nx = st.x + st.dir * walkSpeed() * 0.3 * pace * L.P.spd * pu * dt * k * Math.max(0, W ? W.k : 1);   // pace: relative to hands and knees (0.3 of his walk)
    if (W && W.back) { giveUp('no way past ' + W.who); st.dir = -st.dir; st.crawlT = t; return; }   // on all fours the same right of way as on his feet: he went right through Zion (12-24)
    if (W && W.stop != null) { const q = W.stop - scrollX + O.x; if ((nx - q) * st.dir > 0) nx = (q - st.x) * st.dir > 0 ? q : st.x; } if (W && W.k < 0.06) return;
    if (pass(st.x, f.y, CFG.size + 4) && pass(st.x + st.dir * 14, f.y, CFG.size + 4) && t - st.crawlT > 0.6) { st.mode = 'walk'; return; }   // headroom here and ahead: out the other side, he stands up
    const past = st.dir > 0 ? nx + HALF_W * 0.4 > f.x2 : nx - HALF_W * 0.4 < f.x1;
    if (past) { if (dropTo(nx, f.y)) { st.air = true; st.hop = true; st.vx = st.dir * 60; st.vy = -60; st.x = nx; st.mode = 'walk'; } else st.dir = -st.dir; return; }
    if (t > L.next && L.b >= 1) { L.next = t + 1 + Math.random() * 1.5; const up = pickLow(f, nx + st.dir * 10); if (up && LOW[up].H > M.H && Math.random() < 0.5) lowGo(up); }   // room overhead again: now and then he comes up into a more upright move
    if (pass(nx + st.dir * 10, f.y, st.lowH + 4)) { st.x = nx; st.ph += dt * M.rate * L.P.rate * k; }
    else if (L.b >= 1 && (st._lk = pickLow(f, nx + st.dir * 10, L.m)) && LOW[st._lk].H < M.H) lowGo(st._lk);   // lower ahead: down into a flatter move, no stop
    else { walls.push({ f, dir: st.dir, t, crawl: true }); st.dir = -st.dir; st.crawlT = t; poke('a dead end, even crawling'); missed('dead end'); }   // remembered, so he does not crawl straight back in   // too tight even on all fours: back out the way he came
  } else if (st.mode === 'idle') {
    if (!st.goal && st.route && st.route.length && !st.held && !st.relOrder && t > st.idleUntil && !legsBusy()) { if (!nextLeg()) st.route = null; if (st.goal || st.mode !== 'idle') return; }   // a way begun and left without its next step (someone stood on the waypoint, an order came between): on with it; it kept Hugo's body 'under way' and his mind waiting for a minute (12-24)
    if (!st.goal && !st.held && t > (st.roomAt || 0)) { st.roomAt = t + 0.3 + Math.random() * 0.4; const C = CT(), q = C && C.inside(WHO);   // standing in front of or inside someone (he landed there, they sat down): the one without the right of way walks out of it, by steps
      if (q && (q.mine || (st.pw && st.pw.shift != null))) { const s = freeSpot(f, st.x, Math.sign(pageX(st.x) - q.b.x) || -st.dir, CFG.size * 5); if (s != null) { gest = null; goTo(f, s, { auto: 1, tol: 3, mind: 'some room' }); return; } } }
    if (!st.goal && st.amt < 0.05 && !legsBusy() && st.ropeHeld !== 'tug' && (ALT ? !clear(st.x, f.y, CFG.size + 4) : !st.held && !standInk(f, st.x))) { const x = ALT ? idleSpot(f) : inkSpot(f);   // Hugo on letters: on to where both soles have ink under them
      if (x != null && Math.abs(x - st.x) > 1.5 && t > (st.shufAt || 0)) { st.shufAt = t + 1.5; gest = null; goTo(f, x, { auto: 1, tol: 1.5, rope: st.ropeHeld ? 1 : 0 }); return; } }   // a step onto it, never a slide (owner 12-24)   // stopped in front of a label or the title: he walks on to where he covers nothing
    settle(f, dt); if (t > st.idleUntil && st.goal) { st.antic = 0.06 + Math.random() * 0.06; st.anticDur = st.antic; st.anticLean = 0.05 + 0.04 * Math.random(); st.anticCrouch = 0.1 + 0.08 * Math.random(); st.mode = 'walk'; restyle(); } }
  else if (st.mode === 'sit') { settle(f, dt); if (!ALT && f.runs && !onInk(st.x, f.y)) { let bx = null; for (let d = 4; d <= 400 && bx == null; d += 4) for (const x of [st.x - d, st.x + d]) if (x >= f.x1 && x <= f.x2 && sitRoom(x, f.y) && onInk(x, f.y)) { bx = x; break; }
      if (bx != null) st.x += Math.max(-90 * dt, Math.min(90 * dt, bx - st.x)); else { st.mode = 'idle'; st.idleUntil = t + 1; } }   // he scoots along to the nearest ink still seated (standing up under the nav he stepped off and dropped); none near: up   // the letters moved under his seat (the web font landed): up, and on to honest ink
    st.swingV += (-st.swing * 9 - st.swingV * 1.6) * dt; st.swing += st.swingV * dt;
    if (!st.dead && Math.random() < dt * (0.35 + 1.2 * (st.arousal || 0)) * (WHO === 'ricky' ? 1.5 : WHO === 'zion' ? 0.6 : 1)) st.swingV += (Math.random() - 0.4) * (0.6 + 1.6 * Math.random()) * (1 + (st.arousal || 0));   // seated (owner 12-19: never frozen): his legs swing over the letters' face on their own spring, kicked by what holds his attention, never a loop
    if (!st.dead && Math.sin(t * 1.3) * Math.sin(t * 0.37) > 0.995) st.swingV += 2;   // now and then a kick of the legs (a slow beat, not dice)
    if (t > st.idleUntil && st.goal) { st.antic = 0.06 + Math.random() * 0.06; st.anticDur = st.antic; st.anticLean = 0.05 + 0.04 * Math.random(); st.anticCrouch = 0.1 + 0.08 * Math.random(); st.mode = 'walk'; }   // he gets up when there is somewhere to go
    if (!ALT && st.away >= 1.5 && !st.held && !st.dead) { st.mode = 'idle'; st.idleUntil = t; }   // seated and scrolled out of sight: up unseen, so the come-back can run (seated he stayed behind for good)
  }
}
// ALT: his realm can change (a phone opens the project in a sheet, Read less hides it) and it moves with every scroll: his layer
// goes into it, O becomes its corner, and in a new realm he is born (seated) again. false: no realm on this view, or far off screen.
function realm() {
  const h = ALT.realm();
  if (h !== host) { host = h; ROOF = !!h && h.matches('section,#os'); realm.at = performance.now();
    if (h) { if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.append(layer); }
    if (st.beh) behEnd(false); gest = null; bornTries = 0; dirty = true; scanAt = 0; floors = []; seams = []; allFloors = []; ink = []; textInk = [];
    Object.assign(st, { floor: null, air: false, held: false, hop: false, goal: null, route: null, enter: null, climb: null, prep: null, mode: 'walk', amt: 0, vx: 0, vy: 0, bornOnce: false, sitK: 0, yaw: null, welcome: false });
    hit.style.pointerEvents = ROOF ? '' : 'none'; }   // on the list row a tap opens the project: he never takes it
  if (!h) return false;
  const r = h.getBoundingClientRect(); if (realm.sat && (r.bottom < -innerHeight || r.top > innerHeight * 2)) return false;   // not before he is seated in his load realm: that happens at load, far off screen or not
  const y = -(r.top + h.clientTop); if (!realm.seen) { realm.seen = 1; curSY = y; } O.x = -(r.left + h.clientLeft); O.y = y; pageW = h.clientWidth; return true;
}
// The last net (the desktop's landing, 12-24: a root of a hair below zero is no number, the springs keep it for good, and he is gone for half a minute): no missing number stays in his
// bones, his springs or his place. Whatever let it in is told loudly; he starts again from his rest pose where he last was.
const good = { x: 0, y: 0 };
function whole() {
  let n = st.x + st.y + (st.vx || 0) + (st.vy || 0) + (st.yaw || 0) + (st.amt || 0) + st.ph + (st.tilt || 0) + PL.y + view.position.x + view.position.y + view.position.z + view.rotation.x + view.rotation.z + view.scale.x + inner.position.x + inner.position.y; for (const b of rest.keys()) n += b.quaternion.x + b.quaternion.w; if (Number.isFinite(n)) { good.x = st.x; good.y = st.y; return; }
  const bad = [...rest.keys()].filter(b => !Number.isFinite(b.quaternion.x + b.quaternion.w)).map(b => b.name); (window.__lostNumbers ||= []).push({ t: +t.toFixed(2), who: WHO, mode: st.mode, land: st.land, gest: gest && gest.name, bad }); console.error(WHO + ': a number went missing in his body', st.mode, gest && gest.name, bad.join(' ') || 'place or view');
  for (const [b, q] of rest) b.quaternion.copy(q); cur.clear(); armCur.L = armCur.R = null; look = lookGoal = 0; ATT.dir = ATT.pitch = 0; POST.lx = 0; HOLD.L.w = HOLD.R.w = 0; Object.assign(PL, { sd: null, A: null, lx: null, res: null, lb: null, lt: null, y: 0 }); PL.o.L = PL.o.R = null; view.position.set(0, 0, 0); view.rotation.set(0, 0, 0); inner.position.set(0, 0, 0); st.turn = null; st.yaw = null;
  for (const k of ['vx', 'vy', 'amt', 'ph', 'tilt', 'sitK', 'squash', 'land', 'lean', 'lane', 'zs']) if (st[k] != null && !Number.isFinite(st[k])) st[k] = 0; if (!Number.isFinite(st.x)) st.x = good.x; if (!Number.isFinite(st.y)) st.y = good.y; gest = null; model.updateMatrixWorld(true);
}
function frame(now) {
  requestAnimationFrame(frame);
  // Real time, up to a quarter second per frame: on a slow page (a busy machine draws a few frames a second) he keeps
  // living at the right speed, and in step with REL's clock, instead of moving in slow motion. Physics runs in 50 ms slices.
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.25)); last = now; t += dt;
  if (ALT && !realm()) { canvas.style.visibility = 'hidden'; hit.style.display = 'none'; hud.style.opacity = 0; if (shadeCss) { shade.style.opacity = 0; shadeCss = ''; } return; }
  // not on every scroll frame, and not mid-scroll at all (a full-page layout read then stutters the scroll), unless very stale
  if (simple() !== st.simple) { const was = st.simple; st.simple = simple(); scan(); if (!ALT && was != null && st.bornOnce && !st.held && (st.y > docH() + 40 || st.y < O.y - CFG.size || (!st.simple && (!st.floor || st.floor.ground || st.floor.screen || st.floor.fr)))) { if (st.beh) behEnd(false); Object.assign(st, { floor: null, air: false, goal: null, route: null, climb: null, prep: null, mode: 'walk', bornOnce: false, sitK: 0 }); bornTries = 0; st.bornNameTries = 0; } }   // Scroll / Read less flipped: his world changed under him, look now (not after the scroll settles)
  else if (now - scrolledAt > 250 && ((dirty && now - scanAt > 400) || now - scanAt > 2500)) scan();   // never mid-scroll: once it stops
  if (barInk) { barInk.t = O.y - 400; barInk.b = O.y + barInk.h; }   // the nav's wall in viewport space, every frame
  if (st.welcome && st.bornOnce && inView() && !(ALT && ALT.hold && ALT.hold())) { st.welcome = false; st.idleUntil = t + (ALT && ALT.seat ? 0.1 + Math.random() * 0.3 : 2.5 + Math.random() * 3); }   // ALT: first seen, seated at home: the welcome sit, then his life
  if (st.standIn) handover();
  if (inView()) { st.away = 0; st.awayT = t; } else st.away = t - (st.awayT ?? (st.awayT = t));   // the off-camera clock (seconds since any of him last showed) the come-back (1.5 s) and the lost case (4 s) wait on: time, not beats (a beat counter ran ahead whenever an order ended and the next beat came at once)
  // The visitor has come to rest somewhere and he is not there (12-24: over a third of the time somebody read a section he was out of the picture, crawling or standing where nobody was): the farther
  // he has been left behind the sooner he comes in, whatever he was at; only just outside he may finish his step
  if (!ALT && st.bornOnce && !st.air && !st.held && !st.dead && !st.enter && !st.standIn && (!['prep', 'climb'].includes(st.mode) || (st.climb && st.climb.hang)) && now - scrolledAt > 250 && t - (st.dogAt || 0) > 1 && st.away >= ((st.y < O.y ? O.y - st.y : st.y - CFG.size - O.y - innerHeight) > innerHeight * 0.2 ? 0.2 : 1.5)) {
    st.dogAt = t; if (st.relOrder) relEnd('interrupted'); if (st.beh) behEnd(false); st.goal = null; st.route = null; if (st.mode === 'crawl' || st.mode === 'lane') { st.mode = 'idle'; st.crawlK = 0; st.hopL = null; st.hopY = 0; }
    const on = st.climb && st.climb.hang; if (lost() && on && st.mode !== 'climb') { st.climb = null; ENV.__pack.rope.drop(); } }
  if (!ALT && st.bornOnce && !st.air && !st.held && !st.dead && !st.standIn && !simple() && st.away > 0.15 && now - scrolledAt < 100 && Math.abs(st.scrollV || 0) > 30 && t - (st.aheadT ?? -9) > 0.2) { if (ahead(Math.sign(st.scrollV))) st.aheadT = t; }
  if (!st.floor && !st.air && !st.held && st.mode !== 'climb') { if (st.bornOnce) { st.air = true; st.hop = false; st.vy = 0; } else if (!born()) { canvas.style.visibility = 'hidden'; return; } }   // born once; after that a lost floor is a fall from where he is (no relocation, no drop from the top), never a vanish
  if (ENV.REL) {   // H10: what REL's contact did to him; he animates it himself
    const hb = ENV.REL.body(WHO); st.dazed = hb.dazed > 0; st.carrying = ENV.REL.body('dove').heldBy === WHO;
    if (hb.hits !== st.hitsSeen) {
      st.hitsSeen = hb.hits; const s = hb.lastHit ? hb.lastHit.sev : 0.3, d = ENV.__scion;
      st.shaken = Math.max(st.shaken || 0, s); st.stress = Math.min(1, (st.stress || 0) + 0.3 * s);
      // A hit (a peck, a dive) is a flinch where he stands, never a fall off his ledge; whatever he was winding up for is off.
      // (The bird never pounces him: pounce is his move, so no hit here is one that should launch him.)
      if (st.floor && !st.held && st.mode !== 'climb') {
        relEnd('interrupted'); st.prep = null; st.goal = null; st.mode = 'idle'; st.amt = 0; st.land = 0.25; st.idleUntil = t + 1 + s * 2;
        gest = { name: s > 0.5 ? 'cover' : 'rub', t0: t, dur: 1 + s * 2, side: Math.sign((d ? d.x : st.x + st.dir) - st.x) || 1, amp: 1, f: 1 };
      }
    }
  }
  if (st.dead && st.floor && !st.held && !st.air && st.mode !== 'climb') { st.goal = null; st.amt = 0; st.idleUntil = t + 1; st.mode = sitRoom(st.x, st.floor.y) ? 'sit' : 'idle'; }   // he can still fall or be carried
  if (PIN() && st.bornOnce && st.floor && !st.held && !st.air && (st.mode !== 'sit' || st.goal)) { st.goal = null; st.route = null; st.prep = null; st.amt = 0; st.mode = 'sit'; }
  if (!reduced) { for (let r = dt; r > 1e-6; r -= 0.05) step(Math.min(0.05, r)); } else st.mode = 'idle';
  if (!reduced && st.floor && !st.air && !st.held && st.mode !== 'climb' && refloor(st.floor)) { st.y = footY(st.floor, st.x); if (t - (st.heldT ?? -9) >= 3) inkGuard(st.floor, 0); }   // the pose drawn this frame is the one judged: the last substep's walk can carry a sole back out over a gap after the substep's own check
  st.land = Math.max(0, (st.land || 0) - dt);
  if (st.air && !st.wasAir) st.airAt = t; if (!st.air && st.wasAir && st.floor) st.landT = 0.35; st.wasAir = st.air;   // takeoff and touchdown moments: the stretch and the follow-through hang off them
  // Overshoot-and-settle: when a walk stops, momentum carries the chest forward and a critically-damped spring pulls it back (Disney #8: follow-through)
  if (st.mode !== 'walk' && st._prevMode === 'walk' && (st.mode === 'idle' || st.mode === 'sit') && !st.held && !st.air) { st.over = { v: (st.vx || 0) * (0.0025 + 0.001 * Math.random()), x: 0, w: 11 + 4 * Math.random() }; }
  st._prevMode = st.mode;
  if (st.over) { const w = st.over.w; st.over.v += (-w * w * st.over.x - 2 * w * st.over.v) * dt; st.over.x += st.over.v * dt; if (Math.abs(st.over.x) < 0.0004 && Math.abs(st.over.v) < 0.004) st.over = null; }
  // While his picture gives way to him (cast3d.src.js showOne, handover()) he sits as it shows him; then his own bearing comes in
  if (st.standIn) st.handedAt = t; { const q = st.standIn || t - (st.handedAt ?? -9) < 0.5 || (ALT && st.welcome); st.own = q ? 0 : Math.min(1, (st.own ?? 1) + dt / 0.7); }
  carry(dt); st.stance = POST.load * st.own;   // which leg (which side of his seat) his weight is on
  { const goal = st.mode === 'sit' && !st.held && !st.air && st.amt < 0.05 ? 1 : 0;   // he sits once his stride has settled
    if (st.held || st.air || st.mode === 'climb') st.sitK = 0;
    else st.sitK = Math.max(0, Math.min(1, (st.sitK || 0) + risePace(dt, !!goal))); }
  const sitE = (st.sitK || 0) * (st.sitK || 0) * (3 - 2 * (st.sitK || 0));
  { const goal = st.mode === 'crawl' && !st.held && !st.air ? 1 : 0;   // down onto his hands and knees, or back up
    if (st.held || st.air || st.mode === 'climb') st.crawlK = 0;
    else { const k0 = st.crawlK || 0, rate = dt / 0.45; st.crawlK = goal > k0 ? Math.min(goal, k0 + rate) : Math.max(goal, k0 - rate); } }
  const crawlE = (st.crawlK || 0) * (st.crawlK || 0) * (3 - 2 * (st.crawlK || 0));
  if (st.low && st.low.from && st.mode !== 'crawl' && crawlE < 0.001) st.low.from = null;
  const lowN = lowNow(crawlE);   // the low move's pitch, lift and pose this frame
  st.look = look; st.gestName = gest ? gest.name : null; st.headH = Math.min(CFG.size + (SIT_H - CFG.size) * sitE, CFG.size + ((st.lowH || CRAWL_H) - CFG.size) * crawlE);   // H1: what the dove and REL read off him
  st.vxw = st.mode === 'walk' && !st.air ? st.dir * walkSpeed() * gait(st.amt) * (st.spdK || 1) : st.vx;
  const sy = st.y - O.y;
  const DP = ENV.DEPTH, here = DP ? DP.at(st.y, { noFront: true }) : { w: 0.5, lanes: [0] };   // his section's phase w and the lanes it has now (no front lane: he would cover words)
  st.w = here.w; st.lanes = here.lanes;
  if (st.mode !== 'lane') st.zs += (st.z - st.zs) * Math.min(1, dt * 8);   // displayed depth eases to his lane (a hop drives it itself)
  st.par *= Math.exp(-dt * (free() ? 2.5 : 14));   // scroll parallax fades; standing on something he is glued to it
  const PRE = ALT ? innerHeight * 0.75 : 0;   // ALT: drawn while within 3/4 of a screen of the view, so he is there on the first frame a scroll shows him
  if (sy < -CFG.size - 40 - PRE || sy > innerHeight + 60 + PRE) { canvas.style.visibility = 'hidden'; hit.style.display = 'none'; hud.style.opacity = 0; if (shadeCss) { shade.style.opacity = 0; shadeCss = ''; } return; }   // alive, just not in view
  hit.style.display = '';
  if (ALT && !ROOF) { const cut = sy - innerHeight, op = Math.round(Math.max(0, Math.min(1, 1 - (cut + CFG.size * 0.25) / (CFG.size * 0.3))) * 20) / 20; if (canvas._op !== op) { canvas._op = op; canvas.style.opacity = op; } }   // on the phone's list he sits on a row that can lie just under the fold: he comes up with the scroll as a whole, never a head cut off by the screen's edge (owner 12-24)
  { const hh = Math.round(CFG.size + (SIT_H - CFG.size) * Math.min(1, st.sitK || 0)); if (hit._h !== hh) { hit._h = hh; hit.style.height = hh + 'px'; }   // seated, the grab box is his seated body only: the link or label he sits on stays clickable around him
    hit.style.transform = `translate3d(${Math.round(st.x - O.x - HALF_W)}px,${Math.round(sy - hh)}px,0)`; }
  if ((st.hover || st.held) && !phone()) {   // phones: the readout covered the page and ran off the edge
    hud.style.opacity = 1; hud.style.transform = `translate(${Math.round(st.x - O.x + HALF_W + 10)}px,${Math.round(sy - CFG.size)}px)`;
    const spd = Math.hypot(st.vx, st.vy);
    hud.textContent = `${WHO} · ${st.held ? `held by the ${st.flip ? 'legs' : st.grip > 0.7 ? 'head' : 'body'} · ${(st.stress || 0) < 0.2 ? 'calm' : (st.stress || 0) < 0.45 ? 'uneasy' : (st.stress || 0) < 0.72 ? 'scared' : 'panicking'}` : st.air ? 'falling' : st.mode}\nv ${(spd / 100).toFixed(2)} m/s   tilt ${(st.tilt * 57.3).toFixed(0)}°\narm ${(limbs.armL[0] * 57.3).toFixed(0)}°/${(limbs.armR[0] * 57.3).toFixed(0)}°   leg ${(limbs.thighL[0] * 57.3).toFixed(0)}°/${(limbs.thighR[0] * 57.3).toFixed(0)}°${ENV.REL && !ALT ? '\nwith the dove: ' + ENV.REL.describe(WHO) : ''}${lifeLine()}\n${st.held ? 'let go to drop · flick to toss' : 'press to pick up'}`;
  } else hud.style.opacity = 0;
  if (st.relOrder && st.relOrder.look != null && !gest) lookGoal = st.relOrder.look;
  look += (lookGoal - look) * Math.min(1, dt * (3 + 4 * ATT.haste));   // look, lookGoal: where on the screen he looks, -1 left, 0 at the visitor, 1 right
  if (st.held || (st.air && !st.hop)) { poseRag(); inner.position.copy(feet).multiplyScalar(-S); }   // in your hand: physics only, limbs swing with how you move him
  else if (st.air) { poseHop(st.vy); inner.position.copy(feet).multiplyScalar(-S); }   // his own jump: tucked, arms out for balance
  else if (st.mode === 'lane') { poseHop(st.hopL && t - st.hopL.t0 < st.hopL.dur / 2 ? -1 : 260); inner.position.copy(feet).multiplyScalar(-S); }   // a little hop into the other lane
  else if (st.mode === 'prep') { posePrep(st.prep.t0 != null ? (t - st.prep.t0) / (st.prep.until - st.prep.t0) : (t - (st.prep.until - 0.25)) / 0.25); inner.position.copy(feet).multiplyScalar(-S); }
  else if (st.mode === 'climb') { poseClimb(st.climb); inner.position.copy(feet).multiplyScalar(-S); }
  else if (st.skid > t) { poseStand(st.ph, Math.max(0.35, st.amt)); inner.position.copy(feet).multiplyScalar(-S); }   // no frozen crouch-slide; a turn is still a walk
  else if (sitE > 0.999) { poseLean = 0; poseSit(st.swing); inner.position.copy(seat).multiplyScalar(-S); }
  else if (sitE > 0.001) { const k = poseRise(1 - (st.sitK || 0)); inner.position.lerpVectors(feet, seat, k).multiplyScalar(-S); }   // on his way down or up
  else if (crawlE > 0.001) { poseLean = 0; lowN.pose(st.ph); inner.position.lerpVectors(feet, hip, crawlE).multiplyScalar(-S); }   // low (one of five moves), pivoting at the hips
  else { poseLean = 0; poseStand(st.ph, st.land > 0 ? 0 : st.amt, !(st.land > 0) && !!st.floor);
    if (st.land > 0) { const kn = 0.5 + (st.squash || 0.5); rot(B.thighL, -0.45 * kn); rot(B.thighR, -0.45 * kn); rot(B.shinL, 0.8 * kn); rot(B.shinR, 0.8 * kn); }   // knees give with the impact
    if ((st.landT || 0) > 0) { const u = 1 - st.landT / 0.35, e = (1 - u) * (1 - u); mix(B.head, 0.3 * e * (st.squash || 0.5) * 2, 0, 0, 1); st.landT -= dt; }   // follow-through: the head keeps going down, then comes back (the arms overshoot on their own springs)
    if (st.turn && (st.mode === 'walk' || st.mode === 'idle')) { const u = hipsIn(Math.min(1, (t - st.turn.t0) / st.turn.dur)), e = Math.sin(u * Math.PI);   // the pivot: weight on one bent leg, arms counter-swing
      const ld = turnFoot(), fr = ld === 'L' ? 'R' : 'L', lf = Math.min(1, 3 * e);   // a step-turn (owner 12-19): he turns on the loaded foot (plant() holds it) and the free one is up while it comes round
      mix(B['thigh' + fr], -0.45, 0, 0, lf); mix(B['shin' + fr], 0.9, 0, 0, lf); mix(B['thigh' + ld], 0.1, 0, 0, e); armMix('L', [0.2, -0.9, -0.35], [0.1, -0.9, -0.2], e); armMix('R', [0.2, -0.9, 0.35], [0.1, -0.9, 0.3], e); }
    st.duck = (st.duck || 0) + ((!st.floor ? 0 : ALT ? (ROOF ? Math.max(0, Math.min(1, (CFG.size + 2 - st.floor.y) / DUCK)) : 0) : barInk ? Math.max(0, Math.min(1, barShort(st.x, st.floor.y) / DUCK)) : 0) - (st.duck || 0)) * Math.min(1, dt * 7);
    { const cr = Math.max(st.crouch || 0, st.duck > 0.02 ? st.duck : 0); if (cr > 0) { mix(B.thighL, -0.45, 0, 0, cr); mix(B.thighR, -0.45, 0, 0, cr); mix(B.shinL, 0.8, 0, 0, cr); mix(B.shinR, 0.8, 0, 0, cr); mix(B.chest, 0.35, 0, 0, cr); } }   // low, creeping
    if ((st.antic || 0) > 0) { const aw = Math.sin((1 - st.antic / (st.anticDur || 0.08)) * Math.PI);   // anticipation: a subtle crouch and lean into the walk direction, peaking mid-wind-up (Disney #2: tell the audience what is coming)
      mix(B.thighL, -(st.anticCrouch || 0.12) * aw, 0, 0, 1); mix(B.thighR, -(st.anticCrouch || 0.12) * aw, 0, 0, 1); mix(B.shinL, (st.anticCrouch || 0.12) * 1.7 * aw, 0, 0, 1); mix(B.shinR, (st.anticCrouch || 0.12) * 1.7 * aw, 0, 0, 1); mix(B.chest, (st.anticLean || 0.06) * st.dir * aw, 0, 0, 1); }
    if (st.over) mix(B.chest, st.over.x, 0, 0, 1);   // overshoot-and-settle: the momentum carries past centre and springs back (Disney #8)
    inner.position.copy(feet).multiplyScalar(-S); }
  if (st.face && (st.goal || st.air || st.held || !['idle', 'sit'].includes(st.mode))) st.face = null; else if (st.face && t >= st.face.at) { st.dir = st.face.d; st.face = null; }
  attend(dt);
  // hovering: he looks at the pointer
  if (st.hover && !st.held && t >= (st.hoverAt || 0)) { const dx = (st.px || st.x) - st.x; lookGoal = Math.max(-0.9, Math.min(0.9, dx / 200)); }
  if (st.glance && t >= st.glance.until) st.glance = null;
  if ((st.watch || 0) > t && pointer.in && !st.held) { st.interest = { x: pointer.cx + O.x, y: pointer.cy + O.y, what: 'cursor' }; lookGoal = Math.max(-0.9, Math.min(0.9, (st.interest.x - st.x) / 200)); }   // his mind chose to watch it: his eyes follow it
  // Lean: into acceleration and against braking (measured ax, capped at 16 deg), plus a little forward at speed; 60 % in the chest,
  // 40 % as a whole-body tilt about the feet (Sackboy leans from the ground up).
  const lean = st.air || st.held ? 0 : Math.max(-0.28, Math.min(0.28, (st.ax || 0) * st.dir * 0.0012)) + 0.06 * st.amt; st.lean = lean;
  const turnRem = st.turn ? Math.atan2(Math.sin(st.turn.to - st.yaw), Math.cos(st.turn.to - st.yaw)) : 0;   // through a turn the head leads the body
  { const y0 = st.yaw ?? 0, still = 1 - Math.min(1, st.amt * 2), all = Math.abs(y0) < 1.5 && !st.air && !st.held ? Math.max(-1.35, Math.min(1.35, look * FACE - y0)) : look * 0.8; twist = all * (sitE > 0.9 ? 0.45 : 0.32) * still + Math.max(-0.45, Math.min(0.45, turnRem * 0.3)); const lk = all - twist, hw = 0.6 + 0.8 * (st._mo ? st._mo.c : 0.5);   // lk: he turns his head as far as his face still shows; past that it was a bare ball (owner 12-24)
  rot(B.head, -0.05 + ATT.pitch + Math.sin(t * 0.7) * 0.04 * hw + Math.sin(t * 1.9) * 0.02 * hw - (lean - 0.06 * st.amt) * 0.8, lk + Math.sin(t * 0.53) * 0.04 * hw + Math.max(-0.6, Math.min(0.6, turnRem * 0.4)), -lk * 0.12); }
  { const br = 1 + 0.6 * (1 - (st._n ? st._n.energy : 0.65));
  rot(B.chest, Math.sin(t * (1.6 - 0.3 * (1 - (st._n ? st._n.energy : 0.65)))) * 0.045 * br + (st.mode === 'walk' ? sty.lean * st.amt : 0) + (sitE > 0.001 && sitE < 0.999 ? poseLean : 0) + lean * 0.6, -sty.roll * 0.05 + twist, -sty.roll * 0.04 + (sty.sway || 0) + (sitE > 0.97 ? (st.stance || 0) * 0.1 : sitE > 0.001 ? (RISE.side === 'L' ? 1 : -1) * RISE.roll : 0)); }
  // The page moving under his feet: a slow scroll he leans against and watches, a fast one (> 600 px/s) he crouches and grabs through,
  // a violent one (> 2000 px/s) he hangs on to and looks up. Eases in over ~0.15 s, lets go over ~0.5 s.
  st.scrollV = (st.scrollV || 0) * Math.exp(-dt * 4); st.scrollS = (st.scrollS || 0) * Math.exp(-dt * 4);
  { const sv = st.scrollS, want = calm || st.air || st.held || sitE > 0.02 || crawlE > 0.02 || st.mode === 'climb' ? 0 : sv > 2000 ? 1 : sv > 600 ? 0.66 : sv > 120 ? 0.33 : 0, b0 = st.brace || 0;
    if (want > b0) st.braceSign = Math.sign(st.scrollV) || 1;
    const b = st.brace = b0 + (want - b0) * Math.min(1, dt * (want > b0 ? 9 : 2.5));
    if (b > 0.01) { const grab = Math.max(0, (b - 0.33) / 0.67), up = Math.max(0, (b - 0.66) / 0.34);
      mix(B.thighL, -0.5, 0, 0, b); mix(B.thighR, -0.4, 0, 0, b); mix(B.shinL, 0.85, 0, 0, b); mix(B.shinR, 0.7, 0, 0, b); mix(B.chest, 0.25, 0, 0, b);
      mix(B.head, -0.35 * st.braceSign - 0.3 * up, 0, 0, b);
      if (grab > 0) { const u = [0.8 - 0.5 * up, 0.05 + 0.85 * up, 0.15], f = [0.7 - 0.4 * up, 0.45 + 0.5 * up, 0.25]; armMix('L', u, f, grab); armMix('R', u, f, grab); } } }
  // Eyes: they lead the head (a saccade toward where he is about to look), and blink for 120 ms every 3-6 s.
  if (t > blinkAt) { blinkAt = t + 3 + Math.random() * 3; blinkT = 0.12; }
  { const lid = blinkT > 0 ? Math.max(0.08, Math.abs(blinkT - 0.06) / 0.06) : 1, sac = Math.max(-1, Math.min(1, lookGoal - look)); blinkT -= dt;
    for (const e of eyes) { e.scale.y = lid; e.position.copy(e.userData.base).addScaledVector(e.userData.left, sac); } }
  if (crawlE > 0.001) { const M = LOW[st.low ? st.low.m : 'hands_knees'], hk = M.Hup > M.H ? Math.max(0, Math.min(1, ((st.lowGap ?? CFG.size) - 4 - M.H) / (M.Hup - M.H))) : 1;
    st.lowHead = (st.lowHead ?? hk) + (hk - (st.lowHead ?? hk)) * Math.min(1, dt * 6); mix(B.head, -lowN.pitch * 0.8 * st.lowHead, 0, 0, crawlE); mix(B.chest, 0, 0, 0, crawlE); }   // on all fours he still looks where he is going   // he looks ahead as far as the gap lets his head come up
  const midSit = sitE > 0.02 && sitE < 0.97;   // no gestures while he is getting down or up
  // The hold is ending (REL decided lift or throw): that takes his arms at once, whatever he was doing with them.
  if (st.carrying && !st.held && !st.air && ENV.REL) { const rk = ENV.REL.body('dove').releasing;
    if (rk && (!gest || gest.name !== rk)) { const d = ENV.__scion; gest = { name: rk, t0: t, dur: 1.1, windup: rk === 'throw' ? 0.5 : 0, side: Math.sign((d ? d.x : st.x + st.dir) - st.x) || st.dir, amp: 1, f: 1 }; if (st.mode === 'walk') { st.mode = 'idle'; st.idleUntil = t + 1.2; } } }
  st.throwing = !!(gest && (gest.name === 'throw' || gest.name === 'lift'));   // letting the bird go: plays to the end, and he stands for it
  if (!st.held && !st.air && st.mode !== 'climb' && st.mode !== 'prep' && crawlE < 0.01) posture(sitE, dt); else HOLD.L.W = HOLD.R.W = 0;
  const arm0 = { L: ARM.L, R: ARM.R }; st.lift = 0;
  if (!st.held && !st.air) gesture(dt, st.mode === 'sit' && sitE > 0.97, st.throwing || (!midSit && (st.mode === 'idle' || st.mode === 'sit' || (st.mode === 'walk' && st.amt < 0.05))));
  if (!(gest && OWN_GAZE.has(gest.name)) && !st.held && !(st.relOrder && st.relOrder.look != null && !gest)) lookGoal = ATT.dir;   // whatever his hands are at, his eyes are his attention's; only an act that is itself about somebody (the bird in his hands, a dance) leads them
  if (st.carrying && !st.held && !st.air && !(gest && (gest.name === 'throw' || gest.name === 'lift'))) {   // H9: the bird in his hands
    const d = ENV.__scion, sd = Math.sign((d ? d.x : st.x + st.dir) - st.x) || st.dir, kind = ENV.REL ? ENV.REL.body('dove').holdKind : null;
    if (kind === 'cradle') { const b = Math.sin(t * 2.2) * 0.04; armMix('L', [0.15, -0.55, 0.7], [-0.75, 0.25 + b, 0.55], 1); armMix('R', [0.15, -0.55, 0.7], [-0.75, 0.25 - b, 0.55], 1); lookGoal = sd * 0.3; mix(B.head, 0.3, 0, 0, 1); }   // cradled, looking down at it
    else armMix((sd > 0) === (st.dir > 0) ? 'R' : 'L', [0.3, -0.1, 0.9], [0.2, 0.2, 1], 1);   // held out at arm's length
  }
  { const u = gest ? (t - gest.t0) / gest.dur : 0, e = gest ? Math.max(0, Math.min(1, u * 4, (1 - u) * 4)) : 0; for (const q of ['L', 'R']) if (ARM[q] !== arm0[q]) HOLD[q].W *= 1 - e; arm0.L = ARM.L; arm0.R = ARM.R; }   // the gesture has that arm
  if (packPose) packPose(dt); for (const q of ['L', 'R']) if (ARM[q] !== arm0[q] || st.carrying) HOLD[q].W = 0;   // backpack.js: swing the pack off, reach into the pocket, hold or read the item (after gestures, before the springs)
  legFirm = !!st.floor && !st.air && !st.held && (st.mode === 'walk' || st.mode === 'idle') && crawlE < 0.01 && sitE < 0.01;
  armGrip = st.mode === 'climb' && !!st.climb && !!st.climb.rope && !st.climb.land;
  if (RISE.act) { const R = RISE, H = HOLD[R.side], z = CFG.size; R.lack = H.W > 0 ? H.lack ?? 9 : 9; R.behind = balance();   // he leans over to the hand as far as its shoulder needs, less once his hips are up
    const want = !R.nofl && H.P && H.P[0][0] === 'side' ? 1 : 0; R.roll = Math.max(0, Math.min(want ? (st.sitK < 0.5 ? 0.5 : 0.75) : R.roll, R.roll + (want && R.lack > -0.02 * z ? 3.4 : want && R.lack > -0.045 * z ? 0 : -2.2) * dt)); }
  applyPose(dt, st.held || st.air); holdPoints(dt); applyArms(dt, st.held || st.air); if (ALT) alt.pose();
  const dz = st.dance; st.dance = null;   // set by this frame's dance pose only
  if (dz) { const c = k => cur.get(B[k]) || [0, 0, 0]; dz.drop = dropOf(c('thighL'), c('shinL'), c('thighR'), c('shinR')) - dz.air; }   // from the sprung knees: the planted foot stays put
  const yawGoal = dz && !st.air ? Math.sign(st.dir || 1) * 0.7 + dz.yaw : st.mode === 'lane' && st.hopL ? (st.hopL.to < 0 ? st.dir * (Math.PI / 2 + 0.7) : st.dir * (Math.PI / 2 - 0.9)) :   // into the page or out of it, through profile
    st.mode === 'climb' ? (st.climb && st.climb.rope ? ropeFace() * (Math.PI / 2 - 0.2) : Math.PI) : crawlE > 0.3 ? (st.dir > 0 ? Math.PI / 2 : -Math.PI / 2) :(st.mode === 'sit' || sitE > 0.5) && !st.air ? (SIDEWAYS ? sitDir() * SITYAW : ALT && st.floor && st.floor.text && sideOf(st.x, st.y) ? sideOf(st.x, st.y) * (Math.PI / 2 - 0.15) : -0.35) : (st.dir > 0 ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.45) - (st.mode === 'walk' ? st.dir * (st.laneV ? 0.4 * Math.sign(-st.laneV) : 0) : 0);   // stepping across his ledge he turns that way
  if (st.yaw == null) st.yaw = yawGoal;
  // A reversal is never a mirror flip: he turns through profile in half a second or so (eased), head and chest first, the direction locked for the turn; small
  // changes of bearing ease in as before.
  if (!dz && Math.abs(Math.atan2(Math.sin(yawGoal - st.yaw), Math.cos(yawGoal - st.yaw))) > 0.6 && !(st.turn && st.turn.to === yawGoal)) { st.turn = { from: st.yaw, to: yawGoal, t0: t, dur: ((st.amt > 0.05 ? 0.42 : 0.5) + 0.12 * Math.random()) * (ALT ? 0.94 : 1.06) / Math.max(0.85, Math.min(1.2, st.spdK || 1)) }; st.turnT = t; if (st.mode === 'walk' && !st.air) st.amt = 0; }
  if (st.turn) { const u = Math.min(1, (t - st.turn.t0) / st.turn.dur), d = Math.atan2(Math.sin(st.turn.to - st.turn.from), Math.cos(st.turn.to - st.turn.from)), k = hipsIn(u); st.yaw = st.turn.from + d * k * k * (3 - 2 * k); if (u >= 1) st.turn = null; }
  else { let dyaw = yawGoal - st.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw)); st.yaw += dyaw * Math.min(1, dt * (dz ? 14 : 7)); }
  inner.rotation.y = st.yaw;
  const planting = !!FOOT.L && !!st.floor && !st.air && !st.held && !dz && (st.mode === 'walk' || st.mode === 'idle') && sitE < 0.01 && crawlE < 0.01 && !(st.land > 0);   // on his feet his feet are planted: walking, turning (on the loaded foot) and standing (owner 12-19: idle poses moved them)
  const bob = !planting && !st.air && (st.mode === 'walk' || st.mode === 'idle') ? (1 - Math.cos(4 * Math.PI * st.ph)) * 0.5 * CFG.size * 0.04 * st.amt : 0;   // planted: the bob comes from his legs (plant())   // 4 % of his height: a walk you can see at 64 px
  const crouch = st.land > 0 ? -st.land * 20 * K : 0;
  view.rotation.z = st.held || st.air ? -st.tilt : -st.dir * lowN.pitch * crawlE - (lean * 0.4 - (st.ropeLean || 0)) * st.dir;   // leans into the motion; crawling, his back tips forward over his hands
  const laneE = (q => q * q * (3 - 2 * q))(Math.max(0, Math.min(1, -(st.lane || 0))));   // 0 in front .. 1 in the back lane of his ledge: a body's depth further in, a little smaller, a hair higher, drawn behind who is in front
  const vy = sy - (st.hopY || 0) + st.par - 0.05 * CFG.size * laneE, lsc = (DP ? DP.scaleOf(st.zs) : 1) * (1 - 0.11 * laneE);   // vy: drawn height (lane-hop arc, parallax); lsc: lane scale
  const squ = st.sqAt == null || st.air ? 1 : Math.min(1, (t - st.sqAt) / 0.23), sq = squ < 1 ? (st.squash || 0) * (1 - squ) * (1 - squ) : 0;   // landing squash: a 0.23 s envelope from the landing, eased out, exactly 1,1 after (never tied to a mode's recovery branch)
  st.sq = sq;
  const str = st.air && st.vy < 0 && t - (st.airAt || -1) < 0.12 ? 1 - (t - st.airAt) / 0.12 : 0;   // takeoff: a 0.12 s stretch up from the feet
  view.scale.set(lsc * (1 + 0.3 * sq - 0.12 * str), lsc * (1 - 0.3 * sq + 0.15 * str), lsc);
  { const zi = 9998 + ((st.lane || 0) < -0.25 ? -2 : 0); if (layer._z !== zi) { layer._z = zi; layer.style.zIndex = zi; } }   // nearer than the others: drawn over them; behind: under them (the nav stays on top)
  exposure = 1 - 0.22 * Math.max(0, -st.zs) - 0.2 * laneE;   // the back lane sits in the page's haze: a little dimmer (Inside, Silksong)
  view.position.set(st.x - O.x - innerWidth / 2 + (dz ? dz.shift * CFG.size : 0), innerHeight / 2 - vy + bob + crouch + (st.lift || 0) * CFG.size - (dz ? dz.drop * CFG.size : 0) + lowN.lift * crawlE - (!ALT && st.floor && st.floor.runs ? 5 * K * sitE : 0), 0);   // on letters his seat touches the ink (his seat point sits a few px under his body: fine on a rule, a visible gap on type)
  plant(planting, st.floor, dt); if (sitE > 0.001 && sitE < 0.999 && foot0.L && !st.air && !st.held) { const a = FOOT.L.quaternion.clone(), b = FOOT.R.quaternion.clone(); view.updateMatrixWorld(true); flatFeet(); FOOT.L.quaternion.slerp(a, 1 - RISE.gL); FOOT.R.quaternion.slerp(b, 1 - RISE.gR); if (ALT) alt.pose(); }   // the foot that has come up under him stands flat on the ledge
  if (ALT && planting) alt.pose();   // the stance foot carries the body (x) and sets its height (y)
  { const d = ENV.__scion; let best = null;   // H1: his hand (the one nearer the bird) in page coords
    for (const b of [B.handL || B.foreL, B.handR || B.foreR]) { if (!b) continue; b.getWorldPosition(_hv);
      const x = _hv.x + innerWidth / 2 + O.x, y = innerHeight / 2 - _hv.y + O.y;
      if (!best || (d && Math.abs(x - d.x) < Math.abs(best.x - d.x))) best = { x, y }; }
    st.hand = best; }
  // Render only the BOX around him: same camera, cropped with a view offset, and the canvas parked there in page coords.
  const W = pageW;
  const ox = ALT ? Math.round(st.x - O.x - BOX / 2) : Math.max(0, Math.min(W - BOX, Math.round(st.x - O.x - BOX / 2))), oy = Math.round(vy - CFG.size * 0.5 - BOX / 2);
  if (oy > innerHeight + PRE || oy + BOX < -PRE) { if (!canvas.style.visibility) canvas.style.visibility = 'hidden'; return; }   // off screen (a scroll left him below or above the view): no draw, no compositing
  const cy = ALT ? Math.max(-BOX / 2, Math.min(innerHeight - BOX / 2, oy)) : oy; if (cy !== oy) view.position.y += oy - cy;   // pre-roll: drawn as he looks entering the view's edge (not skewed by a viewpoint a screen away), parked at his real place
  camera.setViewOffset(innerWidth, innerHeight, ox, cy, BOX, BOX);
  canvas.style.transform = `translate3d(${ox + O.x}px,${oy + O.y}px,0)`; if (canvas.style.visibility) canvas.style.visibility = '';
  // Occlusion: behind the content (lane -1) the cards in front of him hide him, drawn as depth-only quads in his own renderer.
  // The page is not touched; only cards that overlap him count, and never text.
  { const behind = st.zs < -0.3, hh = (st.headH || CFG.size) * lsc, py = st.y - (st.hopY || 0) + st.par;
    const box = { l: st.x - HALF_W * 1.7 * lsc, r: st.x + HALF_W * 1.7 * lsc, t: py - hh - 18, b: py + 8 };
    const occ = behind && DP ? DP.occluders(box, -1) : [];
    occlude(occ);
    // contact shadow: on the floor under his feet, shrinking with his height above it (a hop, a fall)
    const lf = st.air ? st.landF : st.floor, fy = lf ? lf.y : st.y, lift = (st.hopY || 0) + (st.air ? Math.max(0, fy - st.y) : 0), k = Math.max(0.45, 1 - lift / (1.5 * CFG.size));   // the blob shrinks and fades with height: the cue that a fall has weight
    const sx = st.x - st.zs * 6, sy2 = fy + st.zs * 4 + st.par, hidden = st.held || (st.air && !lf) || (st.zs < -0.3 && occ.length > 0) || st.mode === 'climb';
    const css = hidden ? '' : `translate(${Math.round(sx)}px,${Math.round(sy2)}px) scale(${(lsc * k * (1 + 0.5 * sq)).toFixed(2)},${(lsc * k).toFixed(2)})|${Math.min(1, 0.85 * k * k + 0.35 * sq).toFixed(2)}`;   // impact: wider and darker for the squash's 0.23 s
    if (css !== shadeCss) { shadeCss = css; if (css) { const [tr, op] = css.split('|'); shade.style.transform = tr; shade.style.opacity = op; } else shade.style.opacity = 0; } }
  stepDust(dt);
  whole();
  draw();
}
let scrolledAt = 0;
// Scroll parallax (depth through motion): only while he is free (mid-hop, airborne, or on a back-lane section floor) does he
// lag the page by his lane; standing on something visible he stays glued to it. The lag fades out over time (dt-based, frame()).
const free = () => st.air || st.mode === 'lane' || (st.z < 0 && st.floor && st.floor.section);
addEventListener('scroll', () => { if (free() && st.zs) st.par += (O.y - curSY) * 0.12 * -st.zs; }, { passive: true });
addEventListener('scroll', () => { const now = performance.now(), gap = Math.max(16, Math.min(100, now - scrolledAt)); const v = (O.y - curSY) / gap * 1000, a = 1 - Math.exp(-gap / 150); st.scrollV = (st.scrollV || 0) + (v - (st.scrollV || 0)) * a; st.scrollS = (st.scrollS || 0) + (Math.abs(v) - (st.scrollS || 0)) * a;   // page speed under his feet, px/s (150 ms averages: signed for where he looks, unsigned for how hard he braces)
  curSY = O.y; dirty = true; scrolledAt = now; }, { passive: true });
// Phone carousels scroll an element, not the window (element scroll events do not bubble: listen in the capture phase).
// The swiped cards' ledges and ink shift at once, he rides the card under him, and a full re-measure follows once it settles.
document.addEventListener('scroll', e => {
  const sc = e.target; if (sc === document || !sc.getBoundingClientRect) return;
  dirty = true; scrolledAt = performance.now();
  const c = scrollers.get(sc); if (!c) return;
  const d = sc.scrollLeft - c.sl; if (!d) return; c.sl += d;
  const f = st.floor, items = new Set([...floors, ...seams, ...ink, ...cards]); if (f) items.add(f);
  for (const q of items) if (q.sc === sc) { q.u1 -= d; q.u2 -= d; clipX(q); if ('y' in q) fit(q); }
  ENV.DEPTH?.publish({ cards, text: textInk, floors, seams });
  if (f && f.sc === sc && !st.air && !st.held && st.mode !== 'climb') {
    st.x -= d;
    if (!onFloor(f, st.x)) {   // his card is sliding out of view: onto the next card at the same height, else to its last visible stretch, else he hops off
      const tw = floors.find(q => q !== f && Math.abs(q.y - f.y) < 6 && onFloor(q, st.x));
      if (tw) st.floor = tw;
      else if (f.x2 - f.x1 >= 2 * HALF_W) st.x = Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, st.x));
      else { st.air = true; st.hop = !!dropTo(st.x, f.y); st.floor = null; st.vx = 0; st.vy = -160; st.mode = 'walk'; }
    }
  }
}, { capture: true, passive: true });
// the agents rewrite their own transforms every frame: those mutations are not page changes and must not trigger a rescan
new MutationObserver(ms => { if (ms.some(m => m.target !== hit && m.target !== hud && !(m.target.closest && m.target.closest(skipSel)))) dirty = true; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open', 'style'] });
// Body contact (contact.js): his capsule on the page, pushed by and pushing the other beings. Seated or mid-climb he is anchored.
// A knock is a reflex here (squash, turn to it, stop short); what he does next is the kernel's answer to 'bump' / 'brush' / 'perched'.
{ const C = window.CONTACT, fixed = () => st.held || PIN() || st.mode === 'sit' || ['prep', 'climb', 'lane', 'crawl'].includes(st.mode);
  if (C) {
    C.add(WHO, () => (!st.bornOnce || st.dead || (ALT && !host) ? null : { x: st.x - O.x + scrollX, y: st.y - (st.hopY || 0) - O.y + scrollY, r: bodyR(), headH: st.headH || CFG.size, vx: st.vx, vy: st.air ? st.vy : 0,
      m: ALT ? 0.4 : 1, lane: st.zs || 0, z: (st.lane || 0) * FOOTR * 2.2, back: st.lane || 0, pass: st.passBus, claim: claim(), to: st.goal && st.floor && st.goal.f === st.floor && !st.air ? pageX(st.goal.x) : null, front: st.mode === 'sit' || !!st.ropeHeld,
      land: st.climb && st.climb.rope && st.climb.down && !st.climb.land && st.climb.yTo != null ? { x: st.climb.x0 - O.x + scrollX, y: st.climb.yTo - O.y + scrollY } : null,   // where he will come down
      fixed: st.held || PIN() || st.mode === 'sit' || !!st.ropeHeld || ['prep', 'climb', 'lane', 'crawl'].includes(st.mode), held: st.held, air: st.air, mode: ['prep', 'climb'].includes(st.mode) ? 'climb' : st.mode, dir: st.dir, since: t - (st.turnT ?? -9) }),
      (dx, dy, dvx) => { if (fixed()) return 0; if (st.air) { if (st.letGo) return 0;   // let go above somebody: he finds his own way down beside them; pushed out of them he was 40 px further in one frame, over the name's edge
         st.x += dx; st.vx += dvx; return 1; }
        return 0; });   // on his feet nobody shoves him: he goes round (passing.js)
    C.on(WHO, (type, o) => { if (st.held || st.dead || !o) return;
      const pt = o.x != null ? { x: o.x + O.x - scrollX, y: o.y + O.y - scrollY, what: o.with } : { ...(dovePt() || { x: st.x, y: st.y - CFG.size }), what: o.with };
      if (type === 'bump' && o.with !== 'dove') {
        if (!fixed() && !st.air && o.speed > 20) { st.squash = 0.7; st.sqAt = t; st.land = 0.25; lookAt(pt, 1.5); if (o.speed > 45) { st.goal = null; st.route = null; st.mode = 'idle'; st.amt = 0; st.idleUntil = t + 0.5; } }
        notice('bump', pt);
      } else if (type === 'bump' || type === 'perched') { lookAt(pt, 1.8); notice(type === 'bump' ? 'brush' : 'perched', pt); }
    });
  } }
if (SIDEWAYS && /[?&]castCapture\b/.test(location.search)) ENV.__parts = () => {   // tmp/cast/parts.py only: his seated body in parts (far leg, body, near leg, head) with their joints, for the first paint's moving stand-in
  const under = (o, b) => { for (let p = o; p; p = p.parent) if (p === b) return true; return false; }, leg = o => ['L', 'R'].find(k => under(o, B['thigh' + k]) || (o.isSkinnedMesh && o.skeleton.bones.includes(alt.legBones[k].hipB))), M = [];
  model.traverse(o => { if (o.isMesh) M.push([o, under(o, B.head) ? 'head' : leg(o) || 'body', o.visible]); });
  const cv = canvas.style.transform.match(/-?[\d.]+/g).slice(1).map(Number), rel = b => { const p = pgOf(b.getWorldPosition(new THREE.Vector3())); return [p.x - cv[0], p.y - cv[1]]; }, out = { size: CFG.size, pr: PR, seat: [st.x - cv[0], st.y - cv[1]], neck: rel(B.head), hip: rel(B.thighL), kneeL: rel(B.shinL), kneeR: rel(B.shinR), near: sitDir() > 0 ? 'R' : 'L', pose: poseNow(), img: {} };
  for (const k of ['body', 'head', 'L', 'R']) { for (const [o, g] of M) o.visible = g === k; draw(); out.img[k] = canvas.toDataURL('image/png'); } for (const [o, , v] of M) o.visible = v; draw(); return out; };
if (!ALT && /[?&]castCapture\b/.test(location.search)) ENV.__shot = () => { draw(); const c = canvas.style.transform.match(/-?[\d.]+/g).slice(1).map(Number); return { mode: st.mode, x: st.x, y: st.y, pr: PR, seat: [st.x - c[0], st.y - c[1]], pose: poseNow(), img: canvas.toDataURL('image/png') }; };   // tmp/cast/hugo_still.py only
// The stand-in's handover: his live body is drawn unseen until its springs lie still and his pack is on (5 s for it at most: without it the pack was gone and back at the swap), then the picture gives way on the same seat.
function handover() { if (!st.standIn) return; const P = /[?&]castCapture\b/.test(location.search) ? null : window.__castPH; canvas.style.opacity = P ? 0 : 1; if (!st.warm) return; const now = performance.now(); st.warmAt ??= now; st.standN = (st.standN || 0) + 1;
  if (st.standN < 6 || now - st.warmAt < 250 || (!packPose && now - st.warmAt < 5000)) return; if (P && P.rest) { st.restAt ??= now + P.rest('hugo'); if (now < st.restAt) return; } const mr = document.getElementById('mast').getBoundingClientRect(); if (P) { const o = P.at('hugo'), x = st.x - O.x - mr.left, y = st.y - O.y - mr.top; if (o && Math.hypot(o.x - x, o.y - y) < CFG.size * 0.2) P.snap('hugo', x, y); P.fade('hugo', true); }
  (window.__castLog || []).push({ t: Math.round(now), ev: 'shown hugo' }); canvas.style.transition = 'none'; canvas.style.opacity = 1; setTimeout(() => { canvas.style.transition = 'opacity .2s'; }, 200); st.standIn = 0; st.taken = now; st.idleUntil = P ? t + 1 + Math.random() * 0.6 : t + 1e6; }
requestAnimationFrame(frame);
// The backpack (backpack.js, realms/hugo/pack): loaded after his first frame so it never delays him; it owns ENV.__pack.
let packPose = null; if (!ALT) requestAnimationFrame(() => setTimeout(() => import('./backpack.js?v=20261224r6').then(m => m.boot({ model, B, rest, st, armMix, mix, springK, body: () => BODY, glb: CFG.glb, size: CFG.size, persp: CFG.perspective, canvas, warm: warmUp })).then(f => { packPose = f; }, e => console.warn('backpack', e)), 0));
