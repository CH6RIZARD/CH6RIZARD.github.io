// Hugo, small, living on the page. The page is his physics: every horizontal rule and every box top is a floor he can
// stand on, every line of text and every box is solid, and he never covers a word. He walks the rules, stops at text,
// turns around, sits when boxed in, and now and then drifts to another floor near you.
// Camera matches CSS pixels (1 unit = 1 px on the page plane), the same convention as the dove.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';   // the body is meshopt-compressed (1.43 MB -> 0.24 MB)
import { lit, PR, warm, draw as blit } from './agent-gl.js?v=20261226r9';   // one renderer for all of them
import './soul-core/passing/passing.js?v=20261226r9';   // globalThis.PASSING: how two on one ledge get by each other, the same rule as the desktop's
import { createDancer, attachPage, dropOf } from './dance.js?v=20261123m1';   // his dancing: a move grammar on the beat (dance.js)

// A second being can live in this same code: void3d.js loads it again as hugo3d.js?being=void (The Void's mascot). He brings his own body
// (ALT.body), his realm (ALT.realm(): the one element whose ledges are his, he is never outside it) and his own world (ALT.world: no
// dove, no bond, no back lane). The scan, the walk, the climbs and the kernel's repertoire are the same code. He alone loads seated.
// Hugo himself: WHO 'hugo', ALT null, ENV the window, O the page scroll, so nothing below changes for him.
const WHO = new URL(import.meta.url).searchParams.get('being') || 'hugo', ALT = WHO === 'hugo' ? null : window.__beings[WHO];
const ENV = ALT ? ALT.world : window;
const O = ALT ? { x: 0, y: 0 } : { get x() { return window.scrollX; }, get y() { return window.scrollY; } };   // page coords = client coords + O (ALT: his realm's own corner, so he scrolls with it wherever it is)
const SHEET = document.querySelector('.msheet'), PIN = () => !!ALT && !!host && !ROOF;   // ALT on the phone index row: seated where he loaded, acting in place; he roams once the project is opened
let host = null, ROOF = false;   // ALT: the realm he is in now; ROOF: its top edge is a ceiling (a section), not the ledge he lives on (a list row)
const docW = () => (ALT ? (host ? host.clientWidth : 0) : document.documentElement.clientWidth), docH = () => (ALT ? (host ? host.clientHeight : 0) : document.documentElement.scrollHeight);
const CFG = Object.assign({ size: 150, perspective: 900, glb: 'realms/hugo/hugo.glb', viewTilt: 6, speed: 34, stride: 46 }, ENV.HUGO_CONFIG || {});
let UP0 = CFG.size * 1.3, UP = UP0;   // how high he gets onto a ledge above him: what his hands reach standing, and a small spring (set where his arms are measured). It was 3.7 of his heights on phones (owner 12-26: "super jumping"); higher up he climbs over the letters on the way (wallWay), or he does not go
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
// ... and his face with it: legs below the page's bar with the head behind it are nobody you see (15 s of such legs on the live page: 12-24)
const faceY = () => st.y - (st.mode === 'crawl' ? (st.lowH || CRAWL_H) : CFG.size + (SIT_H - CFG.size) * (st.sitK || 0)) * 0.8, lowHead = () => !ALT && inView() && faceY() > O.y + innerHeight - CFG.size * 0.25;   // lowHead: he stands so far down that only his hair shows (for 37 s, 12-25)
const faceIn = () => inView() && faceY() > O.y + (barInk ? barInk.h : 0) && !lowHead();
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
// The one guard over every gesture and every mix of them, and over the springs between two of them (owner, 12-25: from the side a straight raised arm with a flat, still hand can be read as a salute that nobody here means):
// where the hand would stand between 20 degrees below the shoulder (his picture is taken from close by: what points toward the visitor looks higher than it is) and 70 degrees above it, the elbow keeps a bend of 75 degrees at
// least, soft at both ends of that stretch, and stands far enough out of the line of sight that the bend is seen. Shoulder, elbow and hand are solved for that bend, so none of the ways into it or out of it leads through a
// straight arm. The elbow goes where it already is, or hangs (hand low) or stands out (hand high); low down the hand comes to the height of the shoulder; a hand that wants to his chin and does not reach it (Void's, Zion's stood
// out in front of the face for up to 20 s) comes up to it with a bent elbow. Free of it are only hands that hold on or carry: on a climb, on the rope, at the pack, on his own knee or the ledge
const _g1 = new THREE.Vector3(), _g2 = new THREE.Vector3(), _g3 = new THREE.Vector3(), _g4 = new THREE.Vector3(), _g5 = new THREE.Vector3(), _gq = new THREE.Quaternion(), _gs = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const armFree = () => armGrip || st.held || st.ropeHeld || st.mode === 'climb' || st.mode === 'prep' || (!ALT && ENV.__pack && (ENV.__pack.busy || ENV.__pack.holding));
function bendArm(du, df, sx, on, chin, H, dt) { const U = UARM, F = FARM, d = _g1.copy(du).multiplyScalar(U).addScaledVector(df, F).normalize(), y = Math.max(-1, Math.min(1, d.dot(BODY.up))), el = Math.asin(y), W = _gs(-0.56, -0.35, el) * (1 - _gs(1.27, 1.42, el)) * on; if (W < 0.002) { H.sv = 0; return; }
  const need = (1.31 + 0.12 * chin) * W, be = du.angleTo(df), s = Math.max(0, 1 - be / need), hi = _gs(0.5, 1, el), p = _g3.copy(du).addScaledVector(d, -du.dot(d)), q = _g4.copy(BODY.left).multiplyScalar(sx * (0.35 + 0.6 * hi)).addScaledVector(BODY.up, 0.5 * hi - 1).normalize(); if (p.lengthSq() > 1e-6) p.normalize(); else p.set(0, 0, 0);
  if (s > 0) { const e2 = el - s * (1 - hi) * (1 - chin) * (Math.max(0, el) + 0.1), h = _g2.copy(d).addScaledVector(BODY.up, -y); if (h.lengthSq() < 4e-4) h.copy(BODY.fwd); h.normalize(); d.copy(h).multiplyScalar(Math.cos(e2)).addScaledVector(BODY.up, Math.sin(e2));
    p.multiplyScalar(1 - s).addScaledVector(q, s); p.addScaledVector(d, -p.dot(d)); if (p.lengthSq() < 2.5e-3) p.copy(q).addScaledVector(d, -q.dot(d)); p.normalize(); }   // p: which way the elbow goes from the line between shoulder and hand
  let turned = false; const n = _g2.copy(d).cross(_g5.set(-view.position.x, -view.position.y - CFG.size * 0.7, CFG.perspective).normalize().applyQuaternion(model.getWorldQuaternion(_gq).invert())), w = n.length();   // n: across that line in the picture. An elbow bent straight toward the visitor or away from him is not seen
  if (w > 0.3) { n.divideScalar(w); if (n.dot(q) < 0) n.negate(); const a = p.dot(n), m = 0.75 * W * Math.min(1, (w - 0.3) * 3), sg = !H.sv ? (a < -0.3 ? -1 : 1) : a > 0.2 ? 1 : a < -0.2 ? -1 : Math.sign(H.sv); H.sv = H.sv ? H.sv + (sg - H.sv) * Math.min(1, dt * 10) : sg; if (Math.abs(H.sv - sg) < 0.02) H.sv = sg;
    const A = H.sv * Math.max(Math.abs(a), m); if (Math.abs(A - a) > 1e-4) { p.addScaledVector(n, -a); if (p.lengthSq() < 1e-6) p.copy(n).cross(d); p.normalize().multiplyScalar(Math.sqrt(Math.max(0, 1 - A * A))).addScaledVector(n, A).normalize(); turned = true; } }
  if (s <= 0 && !turned) return; const b = Math.max(be, need), c = Math.cos(b), a = Math.atan2(F * Math.sin(b), U + F * c), D = Math.sqrt(U * U + F * F + 2 * U * F * c); du.copy(d).multiplyScalar(Math.cos(a)).addScaledVector(p, Math.sin(a)).normalize(); df.copy(d).multiplyScalar(D).addScaledVector(du, -U).normalize(); }
// And the other limit (12-25): no elbow bends further than an elbow does, 137 degrees, and no forearm lies flat back on the upper arm as it is seen (a hand at the strap of his pack made a stump of the far arm). There the hand goes
// to another place, lower and further forward, and the elbow stays on its side
const _u1 = new THREE.Vector3(), _u2 = new THREE.Vector3(), _u3 = new THREE.Vector3(), _u4 = new THREE.Vector3();
function unfold(du, df, H, on, dt) { const U = UARM, F = FARM, v = _u1.set(-view.position.x, -view.position.y - CFG.size * 0.7, CFG.perspective).normalize().applyQuaternion(model.getWorldQuaternion(_gq).invert()), up = _u2.copy(BODY.up).addScaledVector(v, -v.dot(BODY.up)).normalize(), r = _u3.copy(up).cross(v);
  const ex = du.dot(r) * U, ey = du.dot(up) * U, gx = df.dot(r) * F, gy = df.dot(up) * F, hx = ex + gx, hy = ey + gy, l2 = ex * ex + ey * ey || 1, le = Math.sqrt(l2), k = Math.max(0, Math.min(1, (hx * ex + hy * ey) / l2)), ox = hx - k * ex, oy = hy - k * ey, gap = Math.hypot(ox, oy) / CFG.size;
  const w = on * (1 - _gs(0.07, 0.13, gap)) * _gs(1.9, 2.4, Math.abs(Math.atan2(ex * gy - ey * gx, ex * gx + ey * gy))) * _gs(0.25, 0.45, le / U); let mx = -ey / le, my = ex / le; if (mx * (st.dir || 1) * 0.8 - my * 0.6 < 0) { mx = -mx; my = -my; }
  const sd = (ox * mx + oy * my) / CFG.size, sg = !H.s ? (sd < -0.03 ? -1 : 1) : sd > 0.02 ? 1 : sd < -0.05 ? -1 : H.s; H.s = w > 0.01 ? sg : 0; const a = H.on ? Math.min(1, dt * 9) : 1, m = w * (0.15 - Math.min(0.15, gap)) * CFG.size * sg; H.on = 1; H.x = (H.x || 0) + (mx * m - (H.x || 0)) * a; H.y = (H.y || 0) + (my * m - (H.y || 0)) * a;
  if (Math.hypot(H.x, H.y) < 0.002 * CFG.size && (on < 0.5 || du.angleTo(df) <= 2.39)) return; const T = _u4.copy(du).multiplyScalar(U).addScaledVector(df, F).addScaledVector(r, H.x).addScaledVector(up, H.y), d = T.length(); if (d > 1e-3) T.divideScalar(d); else T.copy(BODY.fwd);
  armAt(du, df, T, d); }
// the hand to a place (T: the way to it from the shoulder, d: how far), the elbow stays on its side; never stretched further than he had it or 75 degrees of bend, never bent over 137
function armAt(du, df, T, d) { const U = UARM, F = FARM, D = Math.max(Math.sqrt(U * U + F * F + 2 * U * F * Math.cos(2.39)), Math.min(0.985 * (U + F), Math.max(_u1.copy(du).multiplyScalar(U).addScaledVector(df, F).length(), Math.sqrt(U * U + F * F + 2 * U * F * 0.259)), d)), e = _u1.copy(du).addScaledVector(T, -du.dot(T)); if (e.lengthSq() < 1e-6) e.copy(BODY.up).negate().addScaledVector(T, T.dot(BODY.up)); e.normalize();
  const c = Math.max(-1, Math.min(1, (U * U + D * D - F * F) / (2 * U * D))); du.copy(T).multiplyScalar(c).addScaledVector(e, Math.sqrt(1 - c * c)).normalize(); df.copy(T).multiplyScalar(D).addScaledVector(du, -U).normalize(); }
// A hand is never inside him (Void's sank into his chest and his jaw, live as well): the middle of the palm stays outside of his trunk, from the hips to the shoulders, and of his head
const _o1 = new THREE.Vector3(), _o2 = new THREE.Vector3(), _o3 = new THREE.Vector3(), TRUNK = CFG.size * (ALT ? 0.125 : 0.095), SKULL = CFG.size * (ALT ? 0.15 : 0.135), SKULLUP = CFG.size * (ALT ? 0 : 0.1), PALMAT = CFG.size * 0.03;
function outOfBody(arm, du, df, on) { if (on < 0.05 || !B.thighL || !B.armL || !B.head) return; const inv = _gq.copy(model.getWorldQuaternion(_gq)).invert(), sh = _o1.setFromMatrixPosition(arm.matrixWorld), rel = (v, x) => v.sub(x).applyQuaternion(inv);   // from his shoulder, in his own frame
  const hp = rel(_u3.setFromMatrixPosition(B.thighL.matrixWorld).add(_u2.setFromMatrixPosition(B.thighR.matrixWorld)).multiplyScalar(0.5), sh), nk = rel(_u4.setFromMatrixPosition(B.armL.matrixWorld).add(_u2.setFromMatrixPosition(B.armR.matrixWorld)).multiplyScalar(0.5), sh), hd = rel(_o3.setFromMatrixPosition(B.head.matrixWorld), sh).addScaledVector(BODY.up, SKULLUP);
  const T = _o2.copy(du).multiplyScalar(UARM).addScaledVector(df, FARM + PALMAT); let hit = false;
  { const ax = nk.sub(hp), k = Math.max(0, Math.min(1, _u2.copy(T).sub(hp).dot(ax) / Math.max(1, ax.lengthSq()))), r = _u2.copy(T).sub(hp).addScaledVector(ax, -k), l = r.length(); if (l < TRUNK) { if (l < TRUNK * 0.15) r.addScaledVector(BODY.fwd, TRUNK * 0.3); r.setLength((TRUNK - l) * on); T.add(r); hit = true; } }
  { const r = _u2.copy(T).sub(hd), l = r.length(); if (l < SKULL) { if (l < SKULL * 0.15) r.addScaledVector(BODY.fwd, SKULL * 0.3); r.setLength((SKULL - l) * on); T.add(r); hit = true; } }
  if (!hit) return; T.addScaledVector(df, -PALMAT); const d = T.length(); if (d > 1e-3) armAt(du, df, T.divideScalar(d), d); }
let armWatch = false, armOn = 1;   // on from his first picture (his body is measured in many poses before that)
function applyArms(dt, stiff) { if (armWatch) armOn += ((armFree() ? 0 : 1) - armOn) * Math.min(1, dt * 12);   // let go of a hold, the elbow gives over a tenth of a second or two, it does not snap
  if (!BODY) return;
  const grip = armGrip, KU = springK(...(grip ? [75, 1] : stiff ? [40, 1] : [14, 0.4]), dt), KF = springK(...(grip ? [75, 1] : stiff ? [40, 1] : [12, 0.35]), dt);   // on the rope his arms carry him: they do not trail their hold
  for (const side of ['L', 'R']) {
    const T = ARM[side], sx = side === 'L' ? 1 : -1;
    let C = armCur[side]; if (!C) C = armCur[side] = { u: T.u.slice(), f: T.f.slice(), vu: [0, 0, 0], vf: [0, 0, 0] };
    for (const key of ['u', 'f']) { const [pp, pv, vp, vv] = key === 'u' ? KU : KF, V = C['v' + key]; for (let i = 0; i < 3; i++) { const p = C[key][i] - T[key][i], v = V[i]; C[key][i] = p * pp + v * pv + T[key][i]; V[i] = p * vp + v * vv; } }
    const toModel = v => new THREE.Vector3().addScaledVector(BODY.left, v[0] * sx).addScaledVector(BODY.up, v[1]).addScaledVector(BODY.fwd, v[2]).normalize();
    const up = side === 'L' ? B.armL : B.armR, fo = side === 'L' ? B.foreL : B.foreR;
    const du = toModel(C.u), df = toModel(C.f), H = HOLD[side]; H.w += (H.W - H.w) * Math.min(1, dt * 9); if (stiff || grip) H.w = 0; if (H.w > 0.02 && up && fo) armTo(up, H, sx, du, df); if (!stiff && !grip && up && fo) roundHeads(side, up, du, df, sx, dt); if (armWatch) { const P = H.P, c = P && H.W > 0 ? P.reduce((n, q) => n + (q[0] === 'chin' ? q[1] : 0), 0) / P.reduce((n, q) => n + q[1], 0) : 0; H.c = (H.c || 0) + (c - (H.c || 0)) * Math.min(1, dt * 6); bendArm(du, df, sx, armOn * (1 - H.w * (1 - H.c)), H.c, H, dt); const q = armOn * (1 - 0.2 * H.c); outOfBody(up, du, df, armOn); unfold(du, df, H.f1 ||= {}, q, dt); unfold(du, df, H.f2 ||= {}, q, dt); outOfBody(up, du, df, armOn); }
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
  const up = st.letDown ? 0 : vy < 0 ? 1 : Math.max(0, 1 - vy / 500);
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
  if (C.own) return C.own.pose(C);
  if (C.rope) return;   // rope.js poses all of him on the line: hands, knees and feet
  if (!C.ph) C.ph = C.low ? 'crouch' : 'reach';   // (its first picture was drawn before its first step: a pull at nothing)
  const u = C.u || 0;
  if (C.ph === 'wall') { const H = C.hands; for (const s of ['L', 'R']) { const h = H[s], e = h.k * h.k * (3 - 2 * h.k), a = h.from && h.k < 1 ? footY(h.from, C.hx) + (footY(h.q, C.hx) - footY(h.from, C.hx)) * e : footY(h.q, C.hx), c = Math.max(-0.95, Math.min(0.97, (st.y - a - SHOULDER_H) / ARMLEN)), s2 = Math.sqrt(1 - c * c), off = h.k < 1 ? Math.sin(Math.PI * h.k) * 0.35 : 0; arm(s, [0.14 + s2 * 0.42, c - s2 * 0.3, 0.05 + s2 * 0.6 - off], [0.08 - s2 * 0.12, c + 0.1 + s2 * 0.35, 0.1 + s2 * 0.8 - off * 0.5]); }
    const w = Math.sin(st.y / (CFG.size * 0.32) * Math.PI); rot(B.thighL, -0.55 - 0.45 * w, 0.18); rot(B.shinL, 1.0 + 0.45 * w); rot(B.thighR, -0.55 + 0.45 * w, -0.18); rot(B.shinR, 1.0 - 0.45 * w); rot(B.chest, 0.08, 0, 0); rot(B.head, C.low === 'walldown' ? 0.25 : -0.3, (C.look || 0) * 0.4); return; }   // the feet step from line to line under him
  if (C.ph === 'side') { const near = C.side > 0 ? 'R' : 'L', far = near === 'R' ? 'L' : 'R', k = Math.max(0, Math.min(1, C.k)); arm(near, [0.55, -0.35, 0.55], [0.5, 0.1, 0.7]); arm(far, [0.25 + 0.2 * k, -0.9, 0.15], [0.15, -0.8, 0.35]);   // one hand on the edge, the other free
    rot(B.thighL, -0.12 * k); rot(B.shinL, 0.25 * k); rot(B.thighR, -0.12 * k); rot(B.shinR, 0.25 * k); rot(B.chest, 0, 0, 0); return; }
  if (C.ph === 'over') {   // behind a card, face to us: his hands lie on its edge while his body rises past them
    const c = Math.max(-1, Math.min(0.97, (st.y - C.top - SHOULDER_H) / ARMLEN + 0.14)), s2 = Math.sqrt(1 - c * c), d = [0.1 + s2 * 0.42, c, 0.05 + s2 * 0.84]; arm('L', d, d); arm('R', d, d);
    const q = Math.max(0, Math.min(1, (C.top + CFG.size * 0.6 - st.y) / (CFG.size * 0.55))), k = Math.sin(q * Math.PI); rot(B.thighL, -1.3 * k); rot(B.shinL, 1.6 * k); rot(B.thighR, -0.25 * k); rot(B.shinR, 0.4 * k + 0.1); rot(B.chest, 0.25 * k); return; }
  if (C.ph === 'crouch') { posePrep(u * 0.8); arm('L', [0.2, -0.85, 0.35 * u], [0.1, -0.9, 0.4 * u]); arm('R', [0.2, -0.85, 0.35 * u], [0.1, -0.9, 0.4 * u]); return; }   // down toward the edge, hands first
  if (C.ph === 'reach') {   // arms thrown up at the ledge, legs trailing
    arm('L', [0.25, 1, 0.25], [0.15, 1, 0.2]); arm('R', [0.25, 1, 0.25], [0.15, 1, 0.2]);
    rot(B.thighL, 0.1); rot(B.thighR, -0.2); rot(B.shinL, 0.4); rot(B.shinR, 0.6); rot(B.chest, -0.05);
  } else if (C.ph === 'hang') {   // hanging by his hands, legs swinging a little
    arm('L', [0.22, 1, 0.3], [0.12, 1, 0.25]); arm('R', [0.22, 1, 0.3], [0.12, 1, 0.25]);
    if (C.low && !C.back) rot(B.head, 0.3, C.look * 0.75 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2));   // under his arm, down to where he will land
    if ((st.hangK || 1) > 1.5) rot(B.head, -0.45);   // a long hang: he looks up at where he is going
    const sw = Math.sin(t * 4) * 0.15; rot(B.thighL, sw); rot(B.thighR, -sw); rot(B.shinL, 0.25); rot(B.shinR, 0.3);
  } else {   // pulling up: hands stay on the edge while the body rises past them, one knee comes up and over
    if (C.top != null) {   // the arm aimed so the hand stays where the ledge's ink is (shoulder + arm reach = the ledge top), pressing down as the hips rise past; out of reach, the knee is on the ledge
      const c = Math.max(-1, Math.min(1, (st.y - C.top - SHOULDER_H) / ARMLEN)), s2 = Math.sqrt(1 - c * c), d = C.low ? [0.12 + s2 * 0.6, c, 0.05 + s2 * 0.75] : [0.18, c, 0.15 + s2 * 0.85];
      arm('L', d, d); arm('R', d, d);
    } else { const a = Math.min(1, u * 1.3), ua = [0.22, 1 - 1.9 * a, 0.3 + 0.35 * a], fa = [0.12, 1 - 2 * a, 0.25 + 0.5 * a]; arm('L', ua, fa); arm('R', ua, fa); }
    const R0 = SHOULDER_H - ARMLEN, cdy = C.top != null ? st.y - C.top : null;   // past the hands' reach the knee takes over: up onto the ledge's top as soon as the hands can no longer press on it
    const knee = cdy == null ? Math.sin(Math.min(1, u * 1.2) * Math.PI) : cdy > R0 + 10 ? Math.max(0, Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.4) : cdy < 3 ? cdy / 3 : Math.min(1, (R0 + 10 - cdy) / 14);
    const A = C.lead ??= (C.xTo ?? C.hx ?? st.x) - st.x > 1 ? 'R' : (C.xTo ?? C.hx ?? st.x) - st.x < -1 ? 'L' : Math.random() < 0.5 ? 'L' : 'R', Z = A === 'L' ? 'R' : 'L', p = cdy == null ? 0 : Math.max(0, Math.min(1, 1 - cdy / R0)), up = C.tie && cdy != null ? Math.max(0, Math.min(1, 1 - cdy / (0.2 * CFG.size))) : p, push = Math.sin(Math.PI * Math.min(1, up * 1.05)), bow = C.tie && cdy != null ? (1 - smo((cdy / CFG.size - 0.42) / 0.2)) * smo((cdy / CFG.size - 0.02) / 0.2) : 0;   // one leg is up first; past the reach of his arms his hand presses on that knee, the other arm balances, his chest over the foot that carries him (he rose as if hung up, both arms at his hips: judge, 12-26)
    rot(B['thigh' + A], -1.3 * knee); rot(B['shin' + A], 1.6 * knee); rot(B['thigh' + Z], -0.3 * knee); rot(B['shin' + Z], 0.5 * knee); rot(B.chest, 0.35 * Math.sin(u * Math.PI) + 0.34 * push + 0.6 * bow); if (bow) rot(B.head, -0.35 * bow);   // off a rope (seen from behind): his chest goes down over the edge so that his hands stay on it till a foot is up
    if (push > 0) { const mix3 = (q, k) => [0.18 + (q[0] - 0.18) * k, -1 + (q[1] + 1) * k, 0.15 + (q[2] - 0.15) * k]; arm(A, mix3([0.14, -0.7, 0.68], push), mix3([-0.05, -0.4, 0.9], push)); arm(Z, mix3([0.5, -0.85, 0.15], push), mix3([0.3, -0.75, 0.45], push)); }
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
const RISE = { on: false, act: null, ph: '', side: 'R', lead: 'L', nofl: false, over: false, set: false, hold: 0, gL: 0, gR: 0, roll: 0, lack: 9, behind: 9, log: [] }, sm = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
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
// On letters (and the backs of pictures) every foot has its own spot: before it comes down it is given one where there is something under the sole, and the body has gone down to it by then. (12-25: walking off
// a tall letter onto a low one the body came after the feet, and over the space between two words the foot came down on nothing: both feet in the air, up to 10 px. The owner: "empty black is empty".)
// plant() still says how far he gets and which foot carries him; here: where each foot is, how high the body may be over them, and both legs solved to it.
const lineMemo = { of: null, m: new Map() };
const lineRuns = f => { if (!f.runs) return [{ x1: f.x1, x2: f.x2, top: f.y }]; if (lineMemo.of !== floors) { lineMemo.of = floors; lineMemo.m.clear(); } let L = lineMemo.m.get(f); if (!L) { L = f.runs.slice(); for (const q of floors) if (q !== f && q.runs && nextWord(f, q)) L.push(...q.runs); lineMemo.m.set(f, L); } return L; };   // his word's letters and those of the words beside it
const smo = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const PRESS = 0.4;   // page px: what carries him is this far into the ink, so that the soft edge of a letter is never a gap
// the height a sole over [x0, x1] stands at: the highest ink under it; on a slanted top (an h, an l) a little into it, until a good part of the sole is on it and not one point of its toe
function soleTop(runs, x0, x1) { let y = null; for (const u of runs) if (u.x2 > x0 && u.x1 < x1 && (y === null || u.top < y)) y = u.top; if (y === null) return y; let b = y;
  const on = t => { let w = 0; for (const u of runs) if (Math.abs(u.top - t) < 0.9) w += Math.max(0, Math.min(u.x2, x1) - Math.max(u.x1, x0)); return w >= 0.45 * (x1 - x0); }; if (on(y)) return y; b = null;
  for (const u of runs) if (u.x2 > x0 && u.x1 < x1 && u.top <= y + 0.03 * CFG.size && (b === null || u.top < b) && on(u.top)) b = u.top; return b ?? y; }
function soleOf(s) { const sy = Math.sin(st.yaw || 0), as = Math.abs(sy), fw = (ALT ? 0.082 : 0.07) * as + (ALT ? 0.04 : 0.03) * (1 - as), bw = (ALT ? 0.048 : 0.027) * as + (ALT ? 0.04 : 0.03) * (1 - as); return [-(sy > 0 ? bw : fw) * s, (sy > 0 ? fw : bw) * s]; }   // his shoe before and behind the ankle, read off the drawn figures (12-25), a little less than it is: what only its last px would touch does not carry it
// What he stands on, how he holds his legs and which foot has him change from one picture to the next; his body does not: it goes on from where it was drawn the picture before, whatever drew it, at no more than a
// body and a half a second besides his own way (12-26: hips up or down 3 to 10 px in one picture, 38 times in 72 s with the three of them, at a change of foot, a landing, the end of a dance)
function carryOn(dt, k = 1.6) { const q = st.vp; if (!q || t - q.t > 0.1 || t <= q.t) return; const m = k * CFG.size * dt, go = (p, was, d) => was + Math.max(Math.min(0, d) - m, Math.min(Math.max(0, d) + m, p - was)), x = view.position.x + O.x, y = O.y - view.position.y, dx = go(x, q.x, st.x - q.sx) - x, dy = go(y, q.y, st.y - q.sy) - y;
  if (Math.abs(dx) + Math.abs(dy) > 0.02) { view.position.x += dx; view.position.y -= dy; view.updateMatrixWorld(true); } }
// the same for his joints: a leg or an arm that another rule takes over (the swing foot's next letter, a hand's hold, the end of a gesture) goes there at 17 rad a second at most, not in one picture; the leg that carries him keeps its foot where it stands (shins turned 40 to 89 degrees in one)
const LIMBS = ['thighL', 'thighR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR', 'chest', 'head'], _cq = new THREE.Quaternion();
function carryLimbs(dt) { let any = false; const on = st.lq && t - st.lq.t < 0.1 && t > st.lq.t && { sd: st.feetOn && st.lw && t - st.lw.t < 0.05 ? st.lw.sd : null }, Q = st.lq ||= { t: 0 }; for (const k of LIMBS) { const b = B[k]; if (!b) continue; const p = Q[k]; if (on && p) { const m = (k === 'chest' || k === 'head' ? 12 : on.sd && k.endsWith(on.sd) && k[0] !== 'a' && k[0] !== 'f' ? 45 : 17) * dt; if (p.angleTo(b.quaternion) > m) { _cq.copy(p).rotateTowards(b.quaternion, m); b.quaternion.copy(_cq); any = true; } p.copy(b.quaternion); } else Q[k] = (p || new THREE.Quaternion()).copy(b.quaternion); } Q.t = t; if (any) { view.updateMatrixWorld(true); if (ALT) alt.pose(); } }
function letters(f, dt, sd, still) {
  const z = CFG.size, runs = lineRuns(f), rise = st.rise || 0, o = sd === 'L' ? 'R' : 'L', ph = { L: frac(st.ph), R: frac(st.ph + 0.5) }, turning = !!st.turn, side = Math.abs(Math.sin(st.yaw || 0)) > 0.5;
  let W = st.lw; if (!W || t - W.t > 0.12 || Math.abs(W.yb - st.y) > 0.6 * z) W = st.lw = { t, L: null, R: null, yb: st.y + (Math.abs(rise) < 0.6 * z ? rise : 0), sd: null, x: st.x, ph: st.ph, v: cycleLen(), ty: null, off: { L: 0, R: 0 } }; const fresh = !W.L; W.t = t;
  const ref = f.elTop ?? (f.at ? f.at.T : null) ?? f.y; if (W.el === f.el && W.ref != null && Math.abs(ref - W.ref) > 0.01) { const d = ref - W.ref; W.yb += d; for (const k of ['L', 'R']) if (W[k]) { W[k].y += d; W[k].y0 += d; } if (W.ty != null) W.ty += d; } W.el = f.el; W.ref = ref;   // the page moved under him: his feet go with it
  view.updateMatrixWorld(true); flatFeet();
  const sc = view.scale.x, N = {}, [sa, sb] = soleOf(z * sc);
  for (const k of ['L', 'R']) { const a = pgOf(FOOT[k].getWorldPosition(_pv)), v = model.worldToLocal(FOOT[k].getWorldPosition(_lv)); v.y = ankle0[k].y; const s1 = pgOf(model.localToWorld(v.clone())), v0 = v; v0.y = feet.y; const s0 = pgOf(model.localToWorld(v0));
    N[k] = { x: a.x, y: a.y, F: soleLow(k, a.y, 1) ?? s1.y - s0.y, lift: Math.max(0, s1.y - a.y), a: sa, b: sb }; }   // as posed: the ankle, how far it is over its sole, how high the sole is over the floor, the sole's reach before and behind the ankle
  const topOf = (k, x) => soleTop(runs, x + N[k].a, x + N[k].b);
  const bare = (x, far) => { let b = far; for (const u of runs) { const d = x < u.x1 + 2 * K ? u.x1 + 2 * K - x : x > u.x2 - 2 * K ? x - u.x2 + 2 * K : 0; if (d < b && u.x2 - u.x1 > 0.4) b = d; } return b; };   // how far from x the nearest letter is
  const under = (k, x, y) => { let w = 0; for (const u of runs) if (Math.abs(u.top - y) < 1.2) w += Math.max(0, Math.min(u.x2, x + N[k].b) - Math.max(u.x1, x + N[k].a)); return w / (N[k].b - N[k].a); };   // how much of the sole has it under it
  const spot = (k, xn, far, y0, on) => { let best = null; for (let d = 0; d <= far; d += K < 0.6 ? 0.75 : 1.5) for (const x of d ? [xn + d, xn - d] : [xn]) { const y = topOf(k, x); if (y === null || Math.abs(y - y0) > STEPUP * 1.25) continue; const r = Math.min(1, under(k, x, y)), c = d + (1 - r) * 0.2 * z + (r < 0.3 ? z : 0) + Math.abs(y - y0) * 0.05 + (on ? bare(x + on, 0.4 * z) * 0.8 : 0) + Math.max(0, (x - xn) * Math.sign(on || 0) - 0.06 * z) * 1.5 + Math.max(0, (xn - x) * Math.sign(on || 0) - 0.12 * z) * 1.2;   // (a leg does not reach far beyond its stride: rather a shorter step)
         if (!best || c < best.c) best = { x, y, c }; } return best; };   // the nearest place for a sole with something under it, rather a good part of the sole than its tip
  const holds = (k, x, y) => runs.some(u => Math.abs(u.top - y) < 0.4 && u.x2 > x + N[k].a && u.x1 < x + N[k].b);   // the letter it stands on is still under it
  const put = (k, x, y0) => { const y = topOf(k, x); return y !== null && Math.abs(y - y0) < STEPUP * 1.4 && under(k, x, y) >= 0.33 ? { x, y } : spot(k, x, 0.32 * z, y0); };   // a sole put down about there: what it stands on
  if (fresh) for (const k of ['L', 'R']) { const q = put(k, N[k].x, st.y); W[k] = { X: q ? q.x : N[k].x, y: q ? q.y : st.y, y0: q ? q.y : st.y, c0: 0, up: false, on: !!q }; }   // X, y: where that foot stands on the page
  { const dp = st.ph - W.ph, dx = Math.abs(st.x - W.x); if (dp > 1e-4 && dp < 0.3) W.v += (Math.max(0, Math.min(1.4 * cycleLen(), dx / dp)) - W.v) * Math.min(1, dt * 8); W.ph = st.ph; W.x = st.x; }   // how far a cycle of his steps carries him now
  st.held0 = Math.abs(st.x - (W.hx ?? 1e9)) < 0.15 && Math.abs(st.ph - (W.hp ?? 1e9)) < 0.004 ? (st.held0 || 0) + dt : 0; W.hx = st.x; W.hp = st.ph;   // how long he has not come on, whatever he calls it
  const walks = !still && !turning, u = walks ? Math.max(0, Math.min(1, ph[o] >= 0.5 ? (ph[o] - 0.5) * 2 : ph[o] < 0.2 ? 1 : 0)) : 0;
  if (W.sd !== sd) { const w = W[sd]; if (w.up) { if (W.xn != null) W.off[sd] += Math.max(-0.05 * z, Math.min(0.05 * z, (N[sd].x - W.xn) * 0.5));   // (where it came down against where it was expected: learned for the next one)
      const x = w.X; if (W.ty != null && holds(sd, x, W.ty) && under(sd, x, W.ty) >= 0.3) { w.y = W.ty; w.on = true; } else { const q = put(sd, x, w.y); if (q) { w.X = q.x; w.y = q.y; } w.on = !!q; } w.up = false; } W.xn = W.ty = W.tx = null; W.sd = sd; }
  // a standing foot stays where it is; what it stood on gone from under it (he turned on it, he was set down there), it goes over to the nearest there is
  const bears = k => W[k] && !W[k].up && holds(k, W[k].X, W[k].y) && under(k, W[k].X, W[k].y) >= 0.3;
  const stand = k => { const w = W[k], ot = k === 'L' ? 'R' : 'L'; w.up = false; if (Math.abs(w.X - N[k].x) > 0.42 * z) w.X = N[k].x + Math.sign(w.X - N[k].x) * 0.42 * z; if (!(holds(k, w.X, w.y) && under(k, w.X, w.y) >= 0.3)) { const q = put(k, w.X, w.y); if (q) { const m = (bears(ot) ? 2.5 : 8) * z * dt; w.X += Math.max(-m, Math.min(m, q.x - w.X)); w.y = q.y; } } };
  let need, soon = null; stand(sd); const may = x => (here(f, x) || !here(f, st.x)) && !closer(x);   // no shift of his weight takes him to where he cannot be
  if (!side) { const m = Math.max(-1.6 * z * dt, Math.min(1.6 * z * dt, W[sd].X - N[sd].x)); if (Math.abs(m) > 0.05 && onFloor(f, st.x + m) && may(st.x + m)) { st.x += m; view.position.x += m; if (PL.A) PL.A.x += m; PL.lx = st.x; N.L.x += m; N.R.x += m; } }   // facing us a leg does not reach to the side: his whole body is over that foot
  // his weight belongs over the foot that has him (12-25: at the gap between the words he stood for a second and more on one leg stretched far out to the side, the other knee up)
  const over = (d, lim, v) => { const e = Math.abs(d) - lim; if (e <= 0.05) return; const m = Math.sign(d) * Math.min(e, v * z * dt), x = st.x + m, off = q => Math.max(f.x1 - q, q - f.x2, 0); if (!onFloor(f, x) && off(x) >= off(st.x) || !may(x)) return; st.x = x; view.position.x += m; if (PL.A) PL.A.x += m; PL.lx = st.x; N.L.x += m; N.R.x += m; };
  const stop = walks && (st.mode === 'idle' || (st.held0 || 0) > 0.12); if (turning || stop) over(W[sd].X - st.x, (turning ? 0.08 : 0.14) * z, 2.2);
  if (stop) { const w = W[o], q = spot(o, N[o].x, 0.3 * z, W[sd].y), tx = q ? q.x : N[o].x, ty = q ? q.y : W[sd].y, m = 3 * z * dt; if (!w.up) { w.up = true; w.c0 = w.X - N[o].x; w.y0 = w.y; } w.X += Math.max(-m, Math.min(m, tx - w.X)); w.y += Math.max(-m, Math.min(m, ty - w.y)); W.tx = tx - N[o].x; W.ty = ty; W.lx = tx; W.xn = N[o].x; }   // coming to a stop the foot in the air goes down where it is, it does not wait up there for a stride that is not coming
  else if (walks) { const w = W[o]; if (!w.up) { w.up = true; w.c0 = w.X - N[o].x; w.y0 = w.y; }
    if (u < 0.86 || W.ty == null) { const xn = st.x + (st.slideDir || st.dir || 1) * (W.v * (0.5 - u / 2) + LEG * sc * Math.sin(sty.hip) * Math.min(1, st.amt)) + W.off[o]; W.xn = xn; const q = spot(o, xn, 0.3 * z, W[sd].y, (st.slideDir || st.dir || 1) * Math.max(0.12 * z, W.v * 0.5)); if (q) { W.tx = q.x - xn; W.ty = q.y; W.lx = q.x; } else { W.tx = 0; W.ty = W[sd].y; W.lx = xn; } }
    w.X = N[o].x + w.c0 * (1 - smo(u / 0.5)) + W.tx * smo((u - 0.3) / 0.55); w.X += (W.lx - w.X) * smo((u - 0.55) / 0.42); const y1 = W.ty; w.y = w.y0 + (y1 - w.y0) * (y1 < w.y0 ? smo(u / 0.5) : smo((u - 0.35) / 0.6));
    if (y1 > W[sd].y) soon = y1; }
  else if (turning) { const w = W[o], y = topOf(o, N[o].x); w.up = true; w.c0 = 0; w.X += (N[o].x - w.X) * Math.min(1, dt * 8); w.y += ((y ?? W[sd].y) - w.y) * Math.min(1, dt * 12); }
  else { stand(o);
    // standing on two letters of different height, or far astride: a small step brings the feet together on one of them
    if (W.rs) { const R = W.rs, w = W[R.k], e = Math.min(1, (t - R.t0) / R.T); w.X = R.x0 + (R.x1 - R.x0) * smo(e); w.y = R.y0 + (R.y1 - R.y0) * smo(e); w.lf = Math.sin(Math.PI * e) * 0.07 * z; if (e >= 1 || !bears(R.k === 'L' ? 'R' : 'L')) { w.lf = 0; W.rs = null; W.rsT = t; } }
    else { W.stT ??= t; const a = Math.abs(W.L.X - st.x) <= Math.abs(W.R.X - st.x) ? 'L' : 'R', k = a === 'L' ? 'R' : 'L', A = W[a], M = W[k], wide = Math.abs(M.X - A.X), dy = Math.abs(M.y - A.y);
      if (t - W.stT > 0.25 && t - (W.rsT ?? -9) > 0.6 && (dy > 0.07 * z || wide > 0.34 * z) && bears(a)) { const sg = Math.sign(N[k].x - N[a].x) || Math.sign(M.X - A.X) || 1; let q = null; for (const g of [0.13, 0.2, 0.08, -0.13, -0.2, 0.27]) { const x = A.X + sg * g * z, y = topOf(k, x); if (y !== null && Math.abs(y - A.y) < 0.06 * z && under(k, x, y) >= 0.33) { q = { x, y }; break; } } if (q && Math.abs(q.x - M.X) + Math.abs(q.y - M.y) > 0.05 * z) W.rs = { k, x0: M.X, y0: M.y, x1: q.x, y1: q.y, t0: t, T: 0.24 + 0.1 * Math.random() }; else W.rsT = t; } }
    const lo = Math.min(W.L.X, W.R.X), hi = Math.max(W.L.X, W.R.X); over(st.x < lo ? lo - st.x : st.x > hi ? hi - st.x : 0, 0.05 * z, 1.6); }
  if (!still) { W.stT = null; W.rs = null; W.L.lf = W.R.lf = 0; }
  need = still ? (W.rs ? W[W.rs.k === 'L' ? 'R' : 'L'].y : Math.max(W.L.y, W.R.y)) : W[sd].y;
  // the body: never higher than the leg he stands on reaches, down to the next letter before that foot arrives, up onto a taller one once it stands there
  let yb = W.yb; if (yb < need) yb = Math.min(need, yb + 2.8 * z * dt); else if (soon == null) yb += (need - yb) * (1 - Math.exp(-dt * (walks ? 10 : 8)));
  if (soon != null) { const h = need + (soon - need) * smo((u - 0.25) / 0.6); if (h > yb) yb = Math.min(h, yb + 2.8 * z * dt); }
  W.yb = yb; st.rise = yb - st.y; st.riseV = 0;
  const S0 = N[sd]; view.position.y -= yb + S0.F - S0.y; view.updateMatrixWorld(true);   // as on a flat floor at that height: his leg as the gait has it, standing on it
  // (from the hip to the place, in his own space: near the side of a wide window the depth between them alone shifts it by 6 px on the page)
  const from = k => { const L = legOf(k), z1 = FOOT[k].matrixWorld.elements[14], p = CFG.perspective / (CFG.perspective - z1), h = _lh.setFromMatrixPosition(B['thigh' + k].matrixWorld); return { L, dx: (W[k].X - O.x - innerWidth / 2) / p - h.x, dy: h.y - (innerHeight / 2 - (W[k].y + N[k].F + PRESS - O.y)) / p, dz: z1 - h.z }; };
  { const { L, dx, dy, dz } = from(sd), V = Math.max(0.1 * z, dy - 0.15 * z), H = Math.sqrt(Math.max(0, L * L - V * V - dz * dz)), over = Math.abs(dx) - H; if (DEBUG) W.ov = over;
    if (over > 0.1) { const m = Math.min(over, 0.12 * z) * Math.sign(dx); view.position.x += m; if (onFloor(f, st.x + m) && may(st.x + m)) { st.x += m; PL.lx = st.x; } view.updateMatrixWorld(true); const left = Math.abs(from(sd).dx) - H; if (left > 1) { const q = put(sd, W[sd].X - Math.sign(dx) * (left + 0.1 * H), W[sd].y); if (q && (W[sd].X - q.x) * Math.sign(dx) > left) { W[sd].X = q.x; W[sd].y = q.y; } } } }   // no further from the foot he stands on than that leg reaches with him well down in his knees: the body waits for the next foot
  { let dip = 0; for (const k of walks && u > 0.8 ? [sd, o] : still ? ['L', 'R'] : [sd]) { const { L, dx, dy, dz } = from(k), V = Math.sqrt(Math.max(0, L * L - dx * dx - dz * dz)); dip = Math.max(dip, (dy - V) * (k === o && walks ? smo((u - 0.8) / 0.2) : 1)); }
    W.land = (W.land || 0) + ((st.land > 0 ? st.land * 20 * K : 0) + 0.24 * (st.sq || 0) * z - (W.land || 0)) * Math.min(1, dt * 30); dip = Math.min(0.2 * z, Math.max(0, dip, W.land)); W.dip = Math.max(dip, (W.dip || 0) - 1.2 * z * dt); if (W.dip > 0.05) { view.position.y -= W.dip; view.updateMatrixWorld(true); } }   // a long step: he sinks into it as far as his legs need to reach both places; a landing goes into his knees
  carryOn(dt);
  for (const k of [sd, o]) { const w = W[k], x = w.X; let y = w.y + N[k].F + PRESS - (w.lf || 0); if (k === o && (walks || turning)) { y -= N[k].lift * (turning ? 1 : 1); if (walks && u > 0.1 && u < 0.9) { const top = topOf(k, x); if (top !== null) y = Math.min(y, top + N[k].F - 1.2 * K); } }
    for (let i = 0; i < 3 && !reach(k, x, y); i++); if (DEBUG) (W.dbg = k === sd ? '' : W.dbg || '', W.dbg += `${k} X ${(x - O.x).toFixed(1)} [${N[k].a.toFixed(1)} ${N[k].b.toFixed(1)}] on ${under(k, x, w.y).toFixed(2)} ${holds(k, x, w.y) ? 1 : 0} yaw ${(st.yaw || 0).toFixed(2)} want ${(y - O.y).toFixed(1)} F ${N[k].F.toFixed(1)} got ${(pgOf(FOOT[k].getWorldPosition(_pv)).y - O.y).toFixed(1)} dx ${(pgOf(FOOT[k].getWorldPosition(_pv)).x - x).toFixed(1)}${Math.abs(pgOf(FOOT[k].getWorldPosition(_pv)).x - x) > 0.5 ? ' hip ' + [pgOf(_lh.setFromMatrixPosition(B['thigh' + k].matrixWorld)).x - x, y - pgOf(_lh).y, FOOT[k].matrixWorld.elements[14] - _lh.z, (THIGH + SHINLEN) * sc, view.scale.x, view.scale.y, st.yaw, W.ov].map(v => (+v).toFixed(2)).join(' ') : ''}; `); }
  flatFeet();
}
// Over an edge by the hands, down or up: until his palms reach the ledge his feet stay on it and he goes down into a squat; then the hands have him and the legs come down (up: the hands press, the feet are set
// on the ledge under him as soon as the arms are at their end). (12-25: for a third of a body height nothing held him, he sank past the letters with his hands at his hips.)
// the place nearest x where a third of a sole has something of ledge f under it, no more than a step from its height
function soleSpot(f, x, top, far = 0.3) { if (!f || !f.runs || !window.INK) return null; const z = CFG.size, runs = lineRuns(f), [sa, sb] = soleOf(view.scale.x * z);
  const at = x0 => { const h = soleTop(runs, x0 + sa, x0 + sb); let w = 0; if (h != null && Math.abs(h - top) < STEPUP * 1.4) for (const u of runs) if (Math.abs(u.top - h) < 1.2) w += Math.max(0, Math.min(u.x2, x0 + sb) - Math.max(u.x1, x0 + sa)); return w >= 0.33 * (sb - sa) ? { x: x0, y: h } : null; };
  for (let d = 0; d <= far * z; d += K < 0.6 ? 0.75 : 1.5) { const q = at(x + d) || at(x - d); if (q) return q; } return null; }
// one foot on to what is drawn of a ledge under it (nothing right there: the nearest letter), w: how much of the way
function footOn(k, f, top, w, X = null, Y = null) {
  const z = CFG.size, a = pgOf(FOOT[k].getWorldPosition(_pv)), v = model.worldToLocal(FOOT[k].getWorldPosition(_lv)); v.y = ankle0[k].y; const y1 = pgOf(model.localToWorld(v.clone())).y; v.y = feet.y; const F0 = y1 - pgOf(model.localToWorld(v)).y;
  let x = X ?? a.x, y = Y ?? top; if (Y == null) { const q = soleSpot(f, x, top); if (q) { x = q.x; y = q.y; } }
  const F = soleLow(k, a.y) ?? F0;
  for (let i = 0; i < 3 && !reach(k, a.x + (x - a.x) * w, a.y + (y + F + PRESS - a.y) * w); i++); }
// sitting down his feet leave the ledge as his weight goes over to the seat, not in the first picture; getting up they are on it before he stands
function sitFeet(f, e) { const w = 1 - smo(e / 0.35), W = st.lw; if (w <= 0 || !f || !FOOT.L || !FOOT.R) return; const was = W && W.L && W.el === f.el && t - W.t < 0.5; view.updateMatrixWorld(true);
  for (const k of ['L', 'R']) if (was) footOn(k, f, f.y, w, W[k].X, W[k].y); else footOn(k, f, f.y, w); }
function wallFeet(C) {
  if (!INKM || !FOOT.L || !FOOT.R || !B.thighL || !B.thighR) return; const z = CFG.size, up = C.low !== 'walldown', T = C.ft ||= {}; view.updateMatrixWorld(true); flatFeet(); const Lg = (THIGH + SHINLEN) * view.scale.x, now = performance.now();
  const Q = ['L', 'R'].map(k => { const h = pgOf(B['thigh' + k].getWorldPosition(_pv)).y, a = pgOf(FOOT[k].getWorldPosition(_pv)), q = T[k] ||= { k: 1 }; return { k, h, x: a.x, ay: a.y, q, r: q.y == null ? null : (q.y - scrollY + O.y - h) / Lg }; });
  for (const o of Q) if (o.q.k < 1) o.q.k = Math.min(1, o.q.k + dt0 / 0.24); const busy = Q.some(o => o.q.k < 1 && o.q.y != null);
  const need = Q.filter(o => o.r == null || (up ? o.r > 0.9 : o.r < 0.5) || o.r > 1.02 || o.r < 0.3).sort((a, b) => (b.r ?? 9) - (a.r ?? 9));   // the leg that is stretched (up) or folded (down) furthest goes first
  for (const o of need) { if (busy && o.r != null && o.r < 1 && o.r > 0.32) continue; let y = null, x = 0; for (const [a, b] of up ? [[0.46, 0.8], [0.8, 0.98]] : [[0.74, 0.98], [0.42, 0.74]]) for (const d of [0, 0.05, -0.05, 0.1, -0.1]) { if (y != null) break; const v = INKM.supportTop(pgx(o.x + d * z - 0.045 * z), pgx(o.x + d * z + 0.045 * z), pgy(o.h + a * Lg), pgy(o.h + b * Lg)); if (v != null) { y = v; x = o.x + d * z; } }
    if (y == null) { if (o.r == null || o.r > 1.02 || o.r < 0.3) { o.q.y = null; o.q.w = 0; } continue; }
    o.q.from = o.q.y != null ? o.q.y : pgy(o.ay + 0.05 * z); o.q.fx = o.q.y != null ? o.q.x : pgx(o.x); o.q.y = y; o.q.x = pgx(x); o.q.k = 0; if (o.q.fresh !== false) { o.q.w = 0; o.q.fresh = false; } o.r = (o.q.y - scrollY + O.y - o.h) / Lg; if (now) break; }
  for (const o of Q) { const q = o.q; if (q.y == null) { q.fresh = true; continue; } q.w = Math.min(1, (q.w || 0) + dt0 * 7); const e = q.k * q.k * (3 - 2 * q.k), y = q.from + (q.y - q.from) * e - Math.sin(Math.PI * q.k) * 0.03 * z, x = q.fx + (q.x - q.fx) * e; footOn(o.k, null, 0, q.w, x - scrollX + O.x, y - scrollY + O.y); }
  flatFeet(); }
function edgeFeet(C) { if (C.ph === 'wall') { wallFeet(C); return; }
  const top = C.top ?? (C.ph === 'crouch' ? st.y : null);   // (its first picture comes before its first step)
  if (top == null || !FOOT.L || !FOOT.R || (C.ph !== 'pull' && C.ph !== 'crouch' && !(C.ph === 'hang' && C.low))) return; const z = CFG.size, d = st.y - top, R0 = SHOULDER_H - ARMLEN, w = 1 - smo((d - R0 - 0.02 * z) / (0.16 * z)), first = C.ph !== 'pull' ? 0 : C.tie ? 1 - smo((d - 0.3 * z) / (0.16 * z)) : 1 - smo((d - 0.6 * z) / (0.26 * z)); if (Math.max(w, first) <= 0 || d < -1) return; C.lead ??= (C.xTo ?? C.hx ?? st.x) - st.x > 1 ? 'R' : (C.xTo ?? C.hx ?? st.x) - st.x < -1 ? 'L' : Math.random() < 0.5 ? 'L' : 'R'; view.updateMatrixWorld(true);
  flatFeet(); for (const k of ['L', 'R']) { const q = k === C.lead ? Math.max(w, first) : C.ph === 'pull' ? 1 - smo((d - 0.14 * z) / (0.2 * z)) : w; if (q > 0) footOn(k, C.f, top, q, k === C.lead && first > w ? pgOf(FOOT[k].getWorldPosition(_pv)).x + (k === 'R' ? 1 : -1) * (C.tie ? 0.03 : 0.12) * z * (1 - w) : null); }
  flatFeet(); }
// ... and his hands where the ledge is drawn: hooked over it while he hangs, pressing on it while he comes past. What the pose says is only the way there; the arms are solved to the place itself, and hanging
// he hangs as high as his arms are long (12-25: the hands stopped 3 px under a line, or beside a letter).
const _ew = new THREE.Vector3(), _eh = { w: 0, p: new THREE.Vector3(), q: [0.5, -0.6, -0.4] };
function edgeHands(C, dt) {
  const z = CFG.size, per = C.ph === 'wall' ? C.hands : null; if (!BODY || !B.armL || !B.foreL || (!per && (C.top == null || !['hang', 'pull', 'over'].includes(C.ph) || !C.f)) || (!per && st.y - C.top < SHOULDER_H - ARMLEN - (C.tie ? 0.2 : 0.01) * z)) { C.hw = 0; return; }
  C.hw = Math.min(1, (C.hw || 0) + dt * 9); const L = [];
  for (const side of ['L', 'R']) { const f = per ? per[side].q : C.f; if (!f || (per && per[side].k < 1)) continue; const up = B['arm' + side], h = B['hand' + side] || B['fore' + side]; view.updateMatrixWorld(true); _ew.setFromMatrixPosition(h.matrixWorld); const p = pgOf(_ew); let x = Math.max(f.x1 + 2, Math.min(f.x2 - 2, p.x)), y = f.y;
    if (f.runs && window.INK) { const q = window.INK.snap(f.runs, x, x - 0.22 * z, x + 0.22 * z, 1.5); if (q) { x = q.x; y = q.top; } }
    const sh = pgOf(_eh.p.setFromMatrixPosition(up.matrixWorld)).y, hang = Math.max(0, Math.min(1, (sh - y) / (0.2 * z) + 0.5)); y += (0.05 * hang - 0.02 * (1 - hang)) * z;   // hanging, the wrist is under the edge and the fingers over it; pressing, the palm is on it
    const k = p.k || 1, w = new THREE.Vector3((x - O.x - innerWidth / 2) / k, (innerHeight / 2 - (y - O.y)) / k, _ew.z); L.push({ side, up, fo: B['fore' + side], w, low: hang > 0.5, lack: w.distanceTo(_eh.p) - (UARM + FARM) * 0.985 }); }
  if (C.ph !== 'wall' && L.length && L.every(q => q.low)) { const lack = Math.max(...L.map(q => q.lack)); if (lack > 0) { view.position.y += Math.min(0.14 * z, lack * 1.03) * C.hw; view.updateMatrixWorld(true); } }
  for (const q of L) { const sx = q.side === 'L' ? 1 : -1, T = armCur[q.side]; if (!T) continue; const dir = v => new THREE.Vector3().addScaledVector(BODY.left, v[0] * sx).addScaledVector(BODY.up, v[1]).addScaledVector(BODY.fwd, v[2]).normalize(), du = dir(T.u), df = dir(T.f); _eh.w = C.hw; _eh.p.copy(q.w); armTo(q.up, _eh, sx, du, df); aimBone(q.up, du); q.up.updateMatrixWorld(true); aimBone(q.fo, df); q.fo.updateMatrixWorld(true); }
}
// Low on letters (on his knees, on his belly) he lies on them: down, or up, until the first of what carries him touches one
// (12-25), read off the points of the drawn figure itself, some forty to each limb that can carry him
const HULL = { own: null, of: new Map() };
function limb(b) {
  if (!HULL.own) { const own = HULL.own = new Map(); for (const q of [B.thighL, B.thighR, B.shinL, B.shinR, B.armL, B.armR, B.foreL, B.foreR, B.handL, B.handR, FOOT.L, FOOT.R, B.hips]) if (q) own.set(q, []);
    const of = q => { for (let p = q; p; p = p.parent) { if (own.has(p)) return p === B.hips && q !== p ? null : p; } return null; };
    model.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position, I = o.isSkinnedMesh ? o.geometry.attributes.skinIndex : null, W = I && o.geometry.attributes.skinWeight, rigid = I ? null : of(o.parent), byBone = I && o.skeleton.bones.map(of); if (!I && !rigid) return;
      const step = Math.max(1, Math.floor(P.count / 6000)); for (let i = 0; i < P.count; i += step) { let q = rigid; if (I) { let m = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, m)) m = c; q = byBone[I.getComponent(i, m)]; } if (q) own.get(q).push({ o, i, p: new THREE.Vector3().fromBufferAttribute(P, i), d: 1e9 }); } }); }
  let H = HULL.of.get(b); if (H) return H; HULL.of.set(b, H = []); const L = HULL.own.get(b) || [];   // its outline: the point that lies lowest for each of thirty ways it can be turned, and twelve between them, each the furthest from the rest
  const add = q => { if (!q || !(q.d > 0)) return; H.push(q); for (const v of L) v.d = Math.min(v.d, v.p.distanceToSquared(q.p)); }, best = w => { let q = null, m = -1e9; for (const v of L) { const d = w(v); if (d > m) { m = d; q = v; } } return q; };
  for (let n = 0; n < 30; n++) { const h = 1 - 2 * (n + 0.5) / 30, a = n * 2.39996, c = Math.sqrt(1 - h * h), x = c * Math.cos(a), y = c * Math.sin(a); add(best(v => v.p.x * x + v.p.y * y + v.p.z * h)); } for (let n = 0; n < 12; n++) add(best(v => v.d)); return H; }
// How far under his ankle the drawn edge of a level sole is right now: seen from in front the toe of it is nearer to us and lower on the screen, up to 3 px near the lower edge of a wide window
const SOLE = { L: null, R: null };
function soleLow(k, a, level) { let S = SOLE[k]; if (!S) { if (!level || !st.bornOnce || t - (st.soleT ??= t) < 1.5) return null; const L = limb(FOOT[k]), h = L.map(v => { drawnAt(v); return _lv.y; }), m = Math.min(...h); S = SOLE[k] = L.filter((v, i) => h[i] < m + 0.035 * CFG.size); }
  let y = -1e9; for (const v of S) y = Math.max(y, drawnAt(v).y); return a - y; }
const drawnAt = h => { _lv.copy(h.p); if (h.o.isSkinnedMesh) h.o.applyBoneTransform(h.i, _lv); return pgOf(_lv.applyMatrix4(h.o.matrixWorld)); };
function layDown() { const f = st.floor, z = CFG.size, runs = lineRuns(f), L = new Map(); let g = 1e9; if (ALT) alt.pose(); view.updateMatrixWorld(true);
  limb(B.hips); for (const b of HULL.own.keys()) L.set(b, limb(b).map(drawnAt));
  for (const P of L.values()) { P.sort((a, b) => a.x - b.x || b.y - a.y); const E = []; for (const p of P) { while (E.length > 1 && (E[E.length - 1].x - E[E.length - 2].x) * (p.y - E[E.length - 2].y) - (E[E.length - 1].y - E[E.length - 2].y) * (p.x - E[E.length - 2].x) >= 0) E.pop(); E.push(p); }   // the lower side of that limb, from point to point
    for (const u of runs) for (let k = 1; k < E.length; k++) { const a = E[k - 1], b = E[k], x0 = Math.max(a.x, u.x1), x1 = Math.min(b.x, u.x2); if (x0 > x1) continue; const y = x => (b.x > a.x ? a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x) : Math.max(a.y, b.y)); g = Math.min(g, u.top - y(x0), u.top - y(x1)); } }
  if (g < 1e8) view.position.y -= Math.max(-0.35 * z, Math.min(0.35 * z, g + PRESS)); }
// dancing: the lower foot is on a letter (over a gap: on the one beside it), a hop of the dance goes up from there
function danceOn(dz) { if (st.lw && st.lw.L && t - st.lw.t < 0.2) st.dy0 = Math.max(st.lw.L.y, st.lw.R.y); const f = st.floor, z = CFG.size; if (ALT) alt.pose(); view.updateMatrixWorld(true); const y = {}, low = () => { for (const q of ['L', 'R']) { y[q] = -1e9; for (const h of limb(FOOT[q])) y[q] = Math.max(y[q], drawnAt(h).y); } }; low();
  const k = y.L > y.R ? 'L' : 'R', o = k === 'L' ? 'R' : 'L', was = FOOT[o].quaternion.clone(); flatFeet(); FOOT[o].quaternion.copy(was); view.updateMatrixWorld(true); if (ALT) alt.pose(); low();   // the foot that carries him is flat on it
  const x = pgOf(FOOT[k].getWorldPosition(_pv)).x, at = st.dy0 != null && Math.abs(st.dy0 - f.y) < STEPUP * 1.5 ? st.dy0 : f.y, q = soleSpot(f, x, at) || soleSpot(f, x, at, 1) || { x, y: at }, d = Math.max(-2.4 * z / 60, Math.min(2.4 * z / 60, q.x - x)); st.x += d; view.position.x += d; PL.lx = st.x; st.dy0 = q.y; view.position.y -= q.y + PRESS - y[k] - dz.air * z; carryOn(Math.min(0.05, st.vp ? t - st.vp.t : 0), 3.4); }
// one leg to a point of the page (x null: only its height): thigh and shin turned about their own axes, a few damped Newton steps
const _lv = new THREE.Vector3(), _lh = new THREE.Vector3();
const _ka = new THREE.Vector3(), _kb = new THREE.Vector3(), _kn = new THREE.Vector3(), _kt = new THREE.Vector3(), _kq = new THREE.Quaternion(), _kp = new THREE.Quaternion(), _ks = new THREE.Vector3(), _kv = new THREE.Vector3();
const legOf = k => { _lh.setFromMatrixPosition(B['thigh' + k].matrixWorld); _kn.setFromMatrixPosition(B['shin' + k].matrixWorld); _ka.setFromMatrixPosition(FOOT[k].matrixWorld); return (_lh.distanceTo(_kn) + _kn.distanceTo(_ka)) * 0.99; };   // his leg stretched, as it is drawn now (a little less: never quite straight)
function spin(b, q) { b.parent.matrixWorld.decompose(_kv, _kp, _ks); b.quaternion.premultiply(_kp).premultiply(q).premultiply(_kp.invert()).normalize(); }   // turned by q, a turn in the world
function reach(k, X, Y) {   // the knee opens or closes to the distance, then the thigh swings the ankle there: two bones, worked out, not searched for
  const th = B['thigh' + k], sh = B['shin' + k], ft = FOOT[k]; if (!th || !sh || !ft) return; _lh.setFromMatrixPosition(th.matrixWorld); _kn.setFromMatrixPosition(sh.matrixWorld); _ka.setFromMatrixPosition(ft.matrixWorld);
  const f = CFG.perspective / (CFG.perspective - _ka.z); _kt.set(X == null ? _ka.x : (X - O.x - innerWidth / 2) / f, (innerHeight / 2 - (Y - O.y)) / f, _ka.z); if (_kt.distanceToSquared(_ka) < 0.0025) return true;
  const u = _kb.copy(_lh).sub(_kn), v = _ka.sub(_kn), l1 = u.length(), l2 = v.length(), d = Math.max(Math.abs(l1 - l2) + 0.05 * l1, Math.min((l1 + l2) * 0.9985, _kt.distanceTo(_lh))), a0 = Math.acos(Math.max(-1, Math.min(1, u.dot(v) / (l1 * l2)))), a1 = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  _ax.copy(u).cross(v); if (_ax.lengthSq() < 1e-6 * l1 * l1 * l2 * l2) { model.matrixWorld.decompose(_kv, _kp, _ks); _ax.copy(BODY ? BODY.left : _ax.set(1, 0, 0)).applyQuaternion(_kp); } _ax.normalize();
  _kq.setFromAxisAngle(_ax, a1 - a0); v.applyQuaternion(_kq).add(_kn).sub(_lh).normalize(); spin(sh, _kq); _kq.setFromUnitVectors(v, _kt.sub(_lh).normalize()); spin(th, _kq); th.updateMatrixWorld(true); }
// Between sitting and standing his height comes from what carries him: his seat, until a foot is up on the ledge under him, then that foot; whichever of them is lowest rests on it (its place was a mean of the two poses, and he hung 10 px over the letters for half a second)
function settleOn(f, e, dt) { view.updateMatrixWorld(true); const go = w => { const a = t - (st.gapT ?? -9) < 0.1 ? st.gapS : 0, v = st.gapS = a + Math.max(-1.5 * CFG.size * dt, Math.min(1.5 * CFG.size * dt, w - a)); st.gapT = t; if (Math.abs(v) > 0.3) { st.settled = v; view.position.y -= v; view.updateMatrixWorld(true); } }; const y = (x, r = 0.1) => { let m = null; if (f.runs) for (const u of f.runs) if (u.x2 > x - r * CFG.size && u.x1 < x + r * CFG.size && (m === null || u.top < m) && u.top < f.y + CFG.size * 0.12) m = u.top; return m ?? footY(f, x); }, H = ['L', 'R'].map(k => pgOf(B['thigh' + k].getWorldPosition(_pv))), hy = Math.max(H[0].y, H[1].y), hx = (H[0].x + H[1].x) / 2;
  if (e > 0.985) { const r = st.y - hy; if (r > 0 && r < CFG.size * 0.2) st.seatR = r; go(0); return; } let gap = y(hx) - (hy + (st.seatR ?? CFG.size * 0.03)); const seatG = gap; let on = 0, near = -1e9;
  for (const k of ['L', 'R']) { const a = pgOf(FOOT[k].getWorldPosition(_pv)), x = Math.max(f.x1, Math.min(f.x2, a.x)), g = y(x, 0.05) - (a.y - (soleLow(k, a.y, 1) ?? -CFG.size * 0.05)); near = Math.max(near, g); if (g > -CFG.size * 0.03) { gap = Math.min(gap, g); on = 1; } }
  if (!on && seatG > CFG.size * 0.05 && near > -CFG.size * 0.06) gap = near;   // a foot a hair under the edge still carries him as long as his seat is not down: without it he sank 10 px and came up again
  go(Math.max(-CFG.size * 0.12, Math.min(CFG.size * 0.3, gap))); }   // what carries him changes from his feet to his seat: he gets there at a body and a half a second, not in one picture
function plant(on, f, dt) {
  if (!FOOT.L || !FOOT.R) return;
  if (foot0.L) { FOOT.L.quaternion.copy(foot0.L); FOOT.R.quaternion.copy(foot0.R); }   // the flat-foot hold is redone every frame (never left on in the air)
  if (st.replant) { st.replant = false; PL.A = null; }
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
  const runs = f && f.runs, inkDrop = q => { if (!runs) return 0; const x = P[q].x, y = window.INK ? window.INK.topIn(runs, x - 4 * K, x + 4 * K) : null; return y == null ? 0 : Math.max(-STEPUP, Math.min(STEPUP, y - st.y)); }, off = st.rise || 0, fy0 = st.y + (st.stepSum || 0), stepping = !!runs && (t - (st.stepT ?? -9) < 0.9 || Math.abs(off) > 0.3);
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
  const cap = CFG.size * 1.3 * dt + 0.5;
  if (PL.sd && PL.A) { dx = (PL.A.x - (swap ? (pt === 't' ? PA : PT)[PL.sd] : P[PL.sd].x)) / P[PL.sd].k;   // world units: page px at his depth (owner 12-19: idle poses moved planted feet; standing, the hips move instead)
    if (going && Math.abs(dx) < CFG.size * 0.34) { dx = (Math.max(mv * 0.78, Math.min(mv * 1.35, mv + dx * md)) - mv) * md; pinned = true; }
    else if (!going && !st.turn && Math.abs(dx) > cap && Math.abs(dx) < CFG.size * 0.34) { dx = cap * Math.sign(dx); pinned = true; }
    else if (st.turn && Math.abs(dx) > cap * 2.2) dx = cap * 2.2 * Math.sign(dx);   // turning on the ball of his foot he comes over it as fast as he can step, never at once
    if (Math.abs(dx) < CFG.size * 0.2 && (!f || onFloor(f, st.x + dx)) && !closer(st.x + dx)) { st.x += dx; view.position.x += dx; } else dx = 0; }
  PL.lx = st.x; if (swap) PL.A = null;
  // the floor under each ankle: its own spot (x and depth, his model space) at the height a straight leg puts it
  const floorAt = q => { const v = model.worldToLocal(FOOT[q].getWorldPosition(_pv)); v.y = ankle0[q].y; const p = pgOf(model.localToWorld(v)); p.y -= off; return p; };
  if (sd !== PL.sd || !PL.A || !pinned && dx === 0 && PL.A && Math.abs(PL.A.x - P[PL.sd].x) > 0.01)   // a new stance foot (or a carry he could not make): planted where it is now, on the floor
    PL.A = { x: P[sd].x + dx * P[sd].k, y: sd !== PL.sd || !PL.A ? floorAt(sd).y + inkDrop(sd) : PL.A.y, fy: fy0 };
  if (DEBUG && sd !== PL.sd) PL.why = [+(floorAt(sd).y - st.y).toFixed(1), +inkDrop(sd).toFixed(1), +off.toFixed(1), +(PL.A.y - st.y).toFixed(1), +view.rotation.z.toFixed(3), Math.round(P[sd].x - st.x)];
  if (Fx != null) { const d2 = (Fx - PL.A.x) / P[sd].k;   // the landing foot goes down where it was held, not where this frame's pose put it: the body takes up the difference
    if (going) { if (Math.abs(d2) < CFG.size * 0.2) PL.A.x = Fx; }
    else if (Math.abs(d2) < CFG.size * 0.1 && (!f || onFloor(f, st.x + d2)) && !closer(st.x + d2)) { const d3 = Math.sign(d2) * Math.min(Math.abs(d2), cap); st.x += d3; view.position.x += d3; PL.lx = st.x; PL.A.x = Fx; if (d3 !== d2) pinned = true; } }
  if (oA != null && oS && sd !== oS) PL.F = { q: oS, x: oA };   // and the foot it took over from stays where it stood until it lifts
  const sw = PL.sd != null && sd !== PL.sd; PL.sd = sd;
  if (still) { PL.A.y = floorAt(sd).y + inkDrop(sd); PL.A.fy = fy0; }   // standing (an idle shuffle onto ink may move him): the ink under that foot now
  PL.A.y += fy0 - PL.A.fy; PL.A.fy = fy0;   // the floor itself moved (letters, a hop down a run): so does the foot on it
  if ((going || pinned) && PL.A && B['thigh' + sd]) { const th = B['thigh' + sd]; let tot = 0; view.updateMatrixWorld(true);   // the standing leg to its foot: the thigh turns until the ankle is over the spot it was planted on
    for (let i = 0; i < 4; i++) { const e = pgOf(FOOT[sd].getWorldPosition(_pv)).x - PL.A.x; if (Math.abs(e) < 0.05) break;
      th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), 0.02)); th.updateMatrixWorld(true); const g = (pgOf(FOOT[sd].getWorldPosition(_pv)).x - PL.A.x - e) / 0.02;
      th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), -0.02)); if (!(Math.abs(g) > K)) { th.updateMatrixWorld(true); break; }
      const d = Math.max(-0.6 - tot, Math.min(0.6 - tot, -e / g)); tot += d; th.quaternion.multiply(_pq.setFromAxisAngle(_ax.set(1, 0, 0), d)); th.updateMatrixWorld(true); }
    P[sd] = pgOf(FOOT[sd].getWorldPosition(_pv)); if (Math.abs(P[sd].x - PL.A.x) > CFG.size * 0.05) PL.A.x = P[sd].x; }   // out of a leg's reach: it stands where it can
  PL.y = 0; PL.lb = PL.lt = null; PL.F = null; PL.pen0 = -1; if (PL.clr) PL.clr.L = PL.clr.R = 0; letters(f, dt, sd, still);   // the heights, and each foot on its own spot
}
if (/[?&]debug/.test(location.search)) { ENV.__hugoPlant = PL; ENV.__hugoTilt = () => { const u = (o, x, y, z) => { const v = new THREE.Vector3(x, y, z).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())); return +(Math.atan2(v.x, v.y) * 57.3).toFixed(1); }, f = q => { const w = model.getWorldQuaternion(new THREE.Quaternion()).multiply(footRel[q]), g = FOOT[q].getWorldQuaternion(new THREE.Quaternion()); return +(g.angleTo(w) * 57.3).toFixed(1); }; return { view: [view.rotation.x, view.rotation.y, view.rotation.z, view.scale.x, view.scale.y].map(v => +v.toFixed(3)), up: u(view, 0, 1, 0), inner: u(inner, 0, 1, 0), model: u(model, 0, 1, 0), L: FOOT.L && f('L'), R: FOOT.R && f('R'), sit: st.sitK, crawl: st.crawlK, sq: st.sq, planting: st.feetOn, t }; }; ENV.__hugoFeet = () => FOOT.L && FOOT.R ? Object.fromEntries(['L', 'R'].map(q => { const w = FOOT[q].getWorldPosition(new THREE.Vector3()), p = pgOf(w); p.h = view.worldToLocal(w).y; const tb = (ENV.__toes ??= { L: bone(/^DEF-toe.?L_/), R: bone(/^DEF-toe.?R_/) })[q]; if (tb) { const tw = tb.getWorldPosition(new THREE.Vector3()), tp = pgOf(tw); p.tx = tp.x; p.th = view.worldToLocal(tw).y; } return [q, p]; })) : null; }   // debug: his ankles in page px, h their height in his untilted frame (foot_probe.py)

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
// the first words of a text block (a paragraph, a row of a list): nothing of the block stands above them
const firstMemo = new WeakMap(), firstText = n => { let v = firstMemo.get(n); if (v === undefined) { let e = n.parentElement; while (e && /^inline/.test(getComputedStyle(e).display) && getComputedStyle(e).display !== 'inline-block') e = e.parentElement; const w = e && document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let k = w && w.nextNode(); while (k && !k.textContent.trim()) k = w.nextNode(); firstMemo.set(n, v = !!e && k === n); } return v; };
const skipSel = '#scion-hud,#scion-say,#scion-ask,#scion-dove,#hugo-hit,#hugo-hud,#agent-layer,script,style,svg,canvas,nav:not(.mindex),.agent-ui,.castph' + (ALT ? '' : ',.msheet');   // .castph: the pictures of the cast, there until they are live: his own was a wall to him on the laptop, he took his seat 36 px beside it (two of him for a moment)   // .msheet: the phone sheet is invisible until opened; .mindex: the phone project list is content, not chrome (hidden on desktop)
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
const seenBox = (e, cs) => { if (window.INK) return window.INK.visibleBox(e, cs); if (/^(IMG|IFRAME|VIDEO|CANVAS)$/.test(e.tagName)) return true;   // ink.js: what one can see, by its contrast
  if (parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0 && rgba(cs.borderLeftColor)[3] > 0.2) return true;
  if (pageLuma == null) pageLuma = luma(rgba(getComputedStyle(document.body).backgroundColor));
  const b = rgba(cs.backgroundColor); return b[3] > 0.3 && Math.abs(luma(b) - pageLuma) * b[3] > 0.04; };
let scanAll = false;   // ALT: one scan of his whole realm, not only what is near the view (his load seat can be screens away)
function scan() {
  if (ALT && !host) return;
  floors = []; ink = []; textInk = []; seams = []; cards = []; scrollers.clear();
  const vh = innerHeight, hy = !ALT && st.bornOnce ? st.y - O.y : 0, near = r => scanAll || (r.bottom > -vh * 1.5 && r.top < vh * 2.5) || (r.bottom > hy - Math.max(vh * 1.6, CFG.size * 13) && r.top < hy + Math.max(vh * 1.6, CFG.size * 25)), memo = new Map();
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
      const r = e.getBoundingClientRect(); if (!near(fo ? { top: r.top + fo.top, bottom: r.bottom + fo.top } : r) || r.width < (e.tagName === 'IMG' ? 2 * HALF_W + 6 : 160) || (fr && (r.top >= view.innerHeight || r.bottom <= 0))) continue;   // in the frame: only what its window shows
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || (phone() && hidden(e))) continue;
      const bt = parseFloat(cs.borderTopWidth), bb = parseFloat(cs.borderBottomWidth);
      const boxed = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || e.tagName === 'IMG' || e.tagName === 'IFRAME';
      const card = boxed || (bt > 0 && bb > 0 && parseFloat(cs.borderLeftWidth) > 0 && parseFloat(cs.borderRightWidth) > 0);   // a box, not a rule
      const vis = card && seenBox(e, cs);   // its sides are something to hold: never a near-black fill on the near-black page
      const wrapper = od && (fr ? r.width > view.innerWidth - 4 && r.height > view.innerHeight * 0.8 : e.contains(os));   // the frame and its page-sized wrappers: not walls, and their edge-to-edge tops are traps, not ledges
      const sc = clipFor(e);
      if (e.tagName === 'IMG' && window.INK && window.INK.picTop) {   // a picture: its floor is where its own pixels begin, not the edge of its box (owner 12-25: Ricky on the empty black above a project picture)
        const T = window.INK.picTop(e); if (!T || !support({ card: true, bt: 0 })) continue; const top = Math.min(...T.map(u => u.top)), l = T[0].x1, z = T[T.length - 1].x2, L = r.left + ox, Y = r.top + oy, flat = T.every(u => u.top - top < 0.8) && T.every((u, i) => !i || u.x1 - T[i - 1].x2 < 2);
        if (z - l >= 2 * HALF_W + 4) add(floors, { y: Y + top, x1: L + l, x2: L + z, el: e, fr, support: true, box: true, vis: true, bh: r.height - top, at: { t: top, l, r: r.width - z, L, T: Y }, runs: flat ? undefined : T.map(u => ({ x1: L + u.x1, x2: L + u.x2, top: Y + u.top })) }, sc);
        if (r.height > 30) { const q = { l: L + l, t: Y + top, r: L + z, b: Y + r.height - top }; if (!ALT && r.width < pageW * 0.9) add(cards, { ...q }, sc); add(ink, q, sc); } continue; }
      const rTop = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2, r.width / 2), ins = rTop > 3 ? Math.max(0, rTop - Math.sqrt(2 * rTop)) : 0;   // a round corner is no floor: it begins where the edge is within a px of its top
      // A 1px rule with nothing behind it is a seam, not a shelf: no standing on it (support:false), food falls past it too.
      // ink.js: an edge holds only where it is drawn (a border or fill off the page colour, a picture); a box in the page's own colour is air
      // (and a line right under a picture is that picture's lower edge: nobody stands inside it)
      const pr = e.previousElementSibling, pb = pr && pr.tagName === 'IMG' ? pr.getBoundingClientRect() : null, under = !!pb && Math.abs(pb.bottom - r.top) < 3 && pb.width > 0.6 * r.width;
      if ((bt > 0 || boxed) && !wrapper && !under && !(!ALT && e.classList.contains('enter')) && (!window.INK || window.INK.topSolid(e, cs))) { const sup = support({ card, bt }); add(sup ? floors : seams, { y: r.top + oy, x1: r.left + ox + ins, x2: r.right + ox - ins, el: e, fr, support: sup, box: boxed, vis, bh: r.height, at: { t: 0, l: ins, r: ins } }, sc); }
      if (bb > 0 && !wrapper && (!window.INK || window.INK.bottomSolid(e, cs))) { const sup = support({ card, bt: bb }); add(sup ? floors : seams, { y: r.bottom - bb + oy, x1: r.left + ox, x2: r.right + ox, el: e, fr, support: sup, at: { b: bb, l: 0, r: 0 } }, sc); }   // on the line, not under it
      if (!ALT && card && (vis || (!phone() && r.height > CFG.size * 1.5 && e.classList.contains('phone') && (!window.INK || window.INK.topSolid(e, cs)))) && r.height > 30 && !wrapper && r.width < pageW * 0.9) add(cards, { l: r.left + ox, t: r.top + oy, r: r.right + ox, b: r.bottom + oy, dev: !vis }, sc);   // what hides the back lane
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
      const label = !ALT && !fr && !phone() && !!pe.closest('span.st,span.mono') && n.textContent.trim().length > 5;   // laptop: a label in capitals over a heading. Since only what one sees is a floor (12-25) there was nothing else for 8,000 px, and he hung on his rope
      const cover = !ALT && !!pe.closest('.enter');   // the words on a stage's cover go when its page has loaded: no ledge
      const ledge = !cover && (own || label || support({ text: true, heading: !!pe.closest(ALT ? 'h1,h2' : 'h1,h2,h3,.mrow .n'), fontSize: parseFloat(getComputedStyle(pe).fontSize) })) && (!window.INK || window.INK.textInk(pe));   // ink.js: faded-out or page-coloured letters hold nobody
      if (window.INK && !window.INK.textInk(pe)) continue;   // ink.js: letters faded out or in the page colour are air: no ledge, no wall
      const line1 = !ALT && !cover && !ledge && !fr && !phone() && firstText(n);
      const runsL = (ledge || line1) && !fr && ENV.DEPTH && ENV.DEPTH.inkRuns ? ENV.DEPTH.inkRuns(pe, n) : null;   // the ledge's heightmap: per character ink tops, by client rect index
      for (const [li, r] of [...range.getClientRects()].entries()) if (r.width > 0 && near(fo ? { top: r.top + fo.top, bottom: r.bottom + fo.top } : r)) {
        const runs = runsL && runsL[li] ? runsL[li].map(u => ({ x1: r.left + ox + u.x1, x2: r.left + ox + u.x2, top: r.top + oy + u.top })) : null; if (runs && name) noDots(runs, parseFloat(getComputedStyle(pe).fontSize));
        const q = add(ink, { l: r.left + ox, t: r.top + oy + cap, r: r.right + ox, b: r.bottom + oy, runs, hd: ledge, soft: (!!ALT && ledge) || ((ALT || !phone()) && (!ledge || label) && parseFloat(getComputedStyle(pe).fontSize) <= 13) }, sc); if (!q) continue;
        textInk.push(q);
        const isp = runs && window.INK ? window.INK.span(runs) : null;   // ink.js: the ledge runs from its first letter's ink to its last, never the line box's empty ends
        if ((ledge || (line1 && li === 0 && runs)) && (r.width > (ALT ? 120 : label || line1 ? CFG.size * 0.8 : 2.4 * HALF_W) || name || own) && (isp || !runsL)) add(floors, { y: r.top + oy + cap, x1: isp ? isp.x1 : r.left + ox, x2: isp ? isp.x2 : r.right + ox, el: pe, text: true, fr, name, own, support: true, runs, tol: !ALT && !phone() && parseFloat(getComputedStyle(pe).fontSize) <= 28 ? Math.max(5, parseFloat(getComputedStyle(pe).fontSize) * 0.27) : 0, yb: r.bottom + oy, elTop: pe.getBoundingClientRect().top + oy }, sc);   // elTop now: set later, a shift in between was lost and the ledge sat px off its own line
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
    const L = r.left + O.x, Y = r.top + O.y, R = r.width / 2, T = e.tagName === 'IMG' ? window.INK && window.INK.picTop && window.INK.picTop(e) : e.classList.contains('fill') ? Array.from({ length: Math.floor(r.width) }, (_, i) => ({ x1: i, x2: i + 1, top: R - Math.sqrt(Math.max(0, R * R - (i + 0.5 - R) ** 2)) })).filter(u => u.top < R * 0.6) : [{ x1: 0, x2: r.width, top: 0 }];   // where its drawing begins: the envelope's line, the round one's back
    if (!T || !T.length) continue; const top = Math.min(...T.map(u => u.top)), l = T[0].x1, z = T[T.length - 1].x2; floors.push({ y: Y + top, x1: L + l, x2: L + z, el: q, support: true, own: true, at: { t: top, l, r: r.width - z, L, T: Y }, runs: T.map(u => ({ x1: L + u.x1, x2: L + u.x2, top: Y + u.top })) }); }
  if (ALT) { const mine = f => f.el === host || f.fr || host.contains(f.el); floors = floors.filter(mine); seams = seams.filter(mine);   // only his realm's own ledges exist for him
    // the phone index row: his seat is the row's own top hairline, the divider above it, not its phone picture (owner 2026-11-16)
    if (ROOF && host.id === 'os') floors.push({ y: groundY(), x1: 0, x2: docW(), el: host, ground: true, support: true }); }   // and its bottom edge, where that has standing room
  else floors.push({ y: groundY(), x1: 0, x2: document.documentElement.scrollWidth, el: document.body, ground: true, support: true });   // the page bottom; Read less: the screen's bottom edge (a one-screen room has a solid floor)
  floors.forEach(fit); seams.forEach(fit);   // only ledges with standing room somewhere along them (no climbing into a gap and crawling there)
  floors = floors.filter(f => f.ground || f.name || f.own || f.x2 - f.x1 < 2 * HALF_W || [0, 1, 2, 3, 4, 5, 6, 7, 8].some(i => clear(f.x1 + HALF_W + (f.x2 - f.x1 - 2 * HALF_W) * i / 8, f.y, CFG.size + 4, st.z, ALT || f.y > O.y)));   // (the page's bar is over what one sees, not over the ledges above it)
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
  else for (const q of ['L', 'R']) { let x = FOOT[q] ? P(FOOT[q]) : null; if (x == null || Math.abs(x - st.x) > CFG.size * 0.8) x = st.x + (q === 'L' ? -1 : 1) * HALF_W * 0.45;   // (not drawn since he was let in here, out of sight: the bones still stand where he was)
    out.soles.push([x - sole, x + sole]); }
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
  let n = 0; for (const [a, b] of c.soles) { const x0 = pgx(a + dx), x1 = pgx(b + dx), y0 = pgy(y), s = INKM.supportTop(x0, x1, y0 - 1, y0 + CFG.size * 0.1) ?? (st.floor && st.floor.runs ? INKM.supportTop(x0, x1, y0 + CFG.size * 0.1, y0 + STEPUP) ?? INKM.supportTop(x0, x1, y0 - STEPUP, y0 - 1) : null);   // on letters each foot has its own, a step higher or lower than the other's
    if (s !== null) n++;
    if (detail) detail.push({ kind: 'sole', x0: pgx(a + dx), x1: pgx(b + dx), y: s ?? pgy(y), ok: s !== null }); }
  const moving = st.amt > 0.05 || st.mode === 'crawl' || st.mode === 'lane' || st.mode === 'prep';
  return n >= (moving ? 1 : c.soles.length);
}
// A letter taller or shorter than the one he is on is a step for his legs, not a jump (12-25: on the phone a tall letter beside a low one, 12 px, sent each of them into the air five to seven times a
// minute, a crouch and a landing every time; the owner: "keep spam jumping"). His place is on the new top at once (st.y); what is drawn comes after it on its own weight (st.rise), the feet stand
// each on its own letter (plant()).
const STEPUP = CFG.size * 0.34;
function onTop(f) { const y = footY(f, st.x), rel = y - f.y, el = f.el || f; if (f.runs && st.relF === el) { const d = st.relY - rel; if (Math.abs(d) > 0.01 && Math.abs(d) <= STEPUP) { st.rise = (st.rise || 0) + d; st.stepSum = (st.stepSum || 0) + d; if (Math.abs(d) > 3) { st.stepT = t; st.stepN = (st.stepN || 0) + 1; } } } st.relF = el; st.relY = rel; st.y = y; }
function riseGo(dt) { if (!st.floor || st.air || st.held || st.mode === 'climb') st.relF = null; const x = st.rise || 0, v = st.riseV || 0; if (!x && !v) return; const w = 12, b = v + w * x, e = Math.exp(-w * dt); st.rise = (x + b * dt) * e; st.riseV = (v - w * b * dt) * e; if (Math.abs(st.rise) < 0.05 && Math.abs(st.riseV) < 1) st.rise = st.riseV = 0; }
const inkFloorOK = (f, x) => !INKM || f.ground || f.fr || INKM.supportTop(pgx(x - HALF_W), pgx(x + HALF_W), pgy(footY(f, x)) - 1, pgy(footY(f, x)) + 1.5) !== null;   // a ledge only catches him where its ink is under him
// the nearest place on a ledge with its ink under him, room for him and nobody there, at most far px from x0
const nearInk = (q, x0, far) => { const a = q.x1 + HALF_W + 1.5, b = q.x2 - HALF_W - 1.5, c = Math.max(a, Math.min(b, x0)); if (b < a) return null; for (let d = 0; Math.abs(c - x0) + d <= far; d += 3) for (const x of d ? [c + d, c - d] : [c]) if (x >= a && x <= b && inkFloorOK(q, x) && pass(x, q.y, CFG.size + 4) && !bodyAt(x, footY(q, x))) return x; return null; };
function inkGuard(f, dt) {
  if (!INKM || (f.ground && (ALT || simple())) || f.fr || st.held || st.air || st.standIn || (st.enter && st.enter.again) || window.__inkFreeze) return false;   // f.fr: a ledge inside the Read less frame. The mask knows the frame only as one solid box; scan() took the ledge because its edge is drawn (topSolid). Judged by the mask, nothing in there could be held: he slid out of the picture (12-24)
    // __inkFreeze: tmp/cast/sprites.py only, while it paints the page out for a still
  const c = contactsNow(); if (inkOK(c, 0, st.y)) { st.inkBad = 0; if (st.mode === 'idle') st.inkSteps = 0; return false; }
  if (!st.inkBad) st.inkBadT = t; st.inkBad = (st.inkBad || 0) + 1;   // a shuffle onto ink beside him happens at once; a hop or a fall waits 0.15 s of it (a time, not frames: at 8 fps three frames were 0.4 s drawn on air), so a passing transient (his own sit-down, a reflow) never throws him off
  if (INKM.refresh && t - st.inkBadT >= 0.1) { INKM.refresh(); if (inkOK(c, 0, st.y)) { st.inkBad = 0; return false; } }   // the page measured again before he is judged on air (from 0.15 s on); not for every gap in his stride: each look stops a slow phone for 35 ms
  const R = CFG.size * (c.sit ? 1.2 : 0.5), h = (c.sit ? SIT_H : CFG.size) + 4;   // seated he scoots further along his ledge before he gives up the seat
  for (let d = 1; d <= R; d++) for (const dx of [-d, d]) { let x = st.x + dx; if (!onFloor(f, x)) continue; const y = footY(f, x); if (!inkOK(c, dx, y)) continue;
    if (d <= 6 && !c.sit && st.mode === 'idle' && !st.goal && dt && (st.inkSteps || 0) < 3 && standInk(f, x)) { if (!(t < (st.inkStepAt || 0))) { st.inkStepAt = t + 1; st.inkSteps = (st.inkSteps || 0) + 1; let s = null; const e = st.dir || 1; for (let k = 0; k <= CFG.size * 0.3 && s == null; k += 1.5) for (const q of [st.x + e * k, st.x - e * k]) if (onFloor(f, q) && !bodyAt(q) && [-3, 0, 3].every(j => standInk(f, q + j))) { s = q; break; } goTo(f, s ?? x, { auto: 1, tol: 1.2 }); } return false; }   // a foot over a gap: he steps onto the ink beside him, he is not slid there
    if (d <= 6 && !c.sit && st.mode === 'idle') { if (dt && !st.goal && (st.inkSteps || 0) >= 3 && !(t < (st.inkStepAt || 0))) { st.inkStepAt = t + 2; const s = [CFG.size * 0.22, -CFG.size * 0.22].map(q => freeSpot(f, st.x + q * (st.dir || 1), 0, CFG.size)).find(v => v != null && Math.abs(v - st.x) > 6); if (s != null) goTo(f, s, { auto: 1, tol: 1.2 }); } return false; }
    if (d <= 6 && c.sit) { st.x = x; st.y = y; return true; }
    if (d <= 6 && st.goal && st.goal.f === f && Math.abs(st.goal.x - st.x) < CFG.size * 0.25) { st.goal = null; st.route = null; st.amt = 0; st.mode = 'idle'; st.idleUntil = t + 0.3 + Math.random() * 0.4; return true; }
    if (d <= 6 && (st.mode === 'prep' || (st.amt > 0.2 && t - st.inkBadT < (st.goal ? 0.8 : 0.35)))) return false;   // in his stride over a gap between two letters: the next step lands on ink. (He used to be moved back onto ink here, his planted foot moved him out again, and he trod the same spot for minutes: owner 12-24)
   // a shuffle onto the ink right beside him; a walk whose end is over air (an i's dot, a gap) ends here on the ink, it never walks him back out over the air (he trod in place on nothing for seconds)
    if (t - st.inkBadT < 0.15) return false;
    if (c.sit) { st.x += Math.sign(dx) * Math.min(d, 90 * dt); st.y = footY(f, st.x); return false; }   // seated: he scoots along the ledge onto the ink (a bum-shuffle), never pops up off his seat
    if (!pass(x, f.y, h) || closer(x)) continue;
    if (!st.goal && dt && !(st.inkWalk && t - st.inkWalk.t < 4 && st.inkWalk.n >= 3)) { st.inkWalk = { t, n: st.inkWalk && t - st.inkWalk.t < 4 ? st.inkWalk.n + 1 : 1 }; const s = freeSpot(f, x, Math.sign(dx), CFG.size * 0.6) ?? x; goTo(f, s, { auto: 1, tol: 1.2, onInk: 1 }); return false; }   // half a body to better footing is a step or two on his feet; a hop only when those have not got him there (he hopped on one spot, up to six times: 12-25)
    if (st.inkHop && t - st.inkHop.t < 3 && st.inkHop.n >= 1) { const s = freeSpot(f, st.x, 0, NEAR); if (s != null && Math.abs(s - st.x) > 3 && !closer(s) && st.inkHop.n < 6) { x = s; } else if (st.inkHop.n >= 3) break; }   // the first hop did not do it: to a place that holds both his feet; none near: let him fall
    if (!hopTo(f, x)) continue; st.inkHop = { t, n: st.inkHop && t - st.inkHop.t < 3 ? st.inkHop.n + 1 : 1 };
    st.sitK = 0; if (!st.goal) st.dir = Math.sign(x - st.x) || st.dir; return true; }   // a hop back onto the ink does not turn him from his way
  if (t - st.inkBadT < 0.15) return false;
  if (!ALT && c.sit && nearInk(f, st.x, CFG.size * 1.6) != null) { if (st.mode === 'sit') { if (st.beh) behEnd(false); st.mode = 'walk'; st.amt = 0; } st.inkBad = 0; return false; }   // the seat does not hold: up on his feet, they find their own ink
  if (!c.sit && !(st.inkHop && t - st.inkHop.t < 3 && st.inkHop.n >= 6)) { const s = freeSpot(f, st.x, 0, NEAR); if (s != null && Math.abs(s - st.x) > 3 && !closer(s)) {   // ink further along his ledge: a longer hop to it, before gravity has him
    if (hopTo(f, s)) { st.inkHop = { t, n: st.inkHop && t - st.inkHop.t < 3 ? st.inkHop.n + 1 : 1 }; if (!st.goal) st.dir = Math.sign(s - st.x) || st.dir; return true; } } }
  (st.inkLog || (st.inkLog = [])).push({ t: +t.toFixed(2), ev: 'fell', x: Math.round(st.x), y: Math.round(st.y), sit: c.sit, mode: st.mode, seat: c.seat && c.seat.map(Math.round) }); if (st.inkLog.length > 20) st.inkLog.shift();
  if (!c.sit && catchEdge(f)) return true;
  if (!ALT) { if (leapDown(f)) return true; const q = lowSpot(f, null); if (q && Math.abs(q.x - st.x) < CFG.size * 0.12) { st.crawlK = 0; goLow(q); return true; } }
  { const g = landingBelow(st.x, st.y + 2); if ((!g || footY(g, st.x) - st.y > CFG.size * 0.85) && !c.sit && catchEdge(f, true)) return true; }   // it is deep below him: he does not let go of the last thing he had
  st.inkFell = { f, x: st.x, t }; st.floor = null; st.air = true; st.hop = false; st.vx = 0; st.vy = 0; st.mode = 'walk'; st.sitK = 0; st.amt = 0; st.route = null; return true;   // nothing to stand on within reach: gravity
}
if (DEBUG) ENV.__comeIns = () => { const L = []; for (const f of floors) if (!f.ground && !f.screen && !f.fr && f.y > O.y + 130 && f.y < O.y + innerHeight - 20) for (let x = Math.max(f.x1, O.x) + HALF_W; x <= Math.min(f.x2, O.x + innerWidth) - HALF_W; x += HALF_W) if (clear(x, f.y, CFG.size + 4, 0) && firm(f, x) && comeIn(f, x)) L.push({ f, x }); return L; };
if (/[?&]debug/.test(location.search)) ENV.__inkContacts = () => { if (!st.bornOnce || st.dead || st.air || st.held || !st.floor || st.mode === 'climb' || (ALT && !host)) return null;   // ink_audit.py: his contacts now (page px) and whether they hold
  if (ALT) { const r = host.getBoundingClientRect(); O.x = -(r.left + host.clientLeft); O.y = -(r.top + host.clientTop); }   // his realm's corner now (off screen, frame() stops updating it)
  const d = [], ok = st.floor.ground ? true : inkOK(contactsNow(), 0, st.y, d), bp = b => { if (!b) return null; const p = pgOf(b.getWorldPosition(_cv)); return { x: pgx(p.x), y: pgy(p.y) }; };
  return { ok, ground: !!st.floor.ground, mode: st.mode, x: pgx(st.x), y: pgy(st.y), d, bones: { hipL: bp(B.thighL), hipR: bp(B.thighR), kneeL: bp(B.shinL), kneeR: bp(B.shinR), footL: bp(FOOT.L), footR: bp(FOOT.R) } }; };   // bones: the drawn joints (page px)
// That line is the highest letter top across his whole width, so over a lower letter or a gap beside a tall one he rests on nothing
// (the owner, 2026-11-16: "invisible edge"). inkUnder: the share of [x + a, x + b] where the ink itself comes up to his line (2 px).
// Seated (he faces a little left: thighs and seat reach from -33 to +9 px of his x at size 150, read off his render) most of that span
// must be ink; standing, each sole needs ink under a good part of it. Where it does not hold he sits or stops somewhere else (inkSpot).
const inkUnder = (f, x, a, b) => { const y = footY(f, x); let n = 0, k = 0; for (let p = x + a * K; p <= x + b * K; p += 2, n++) if (f.runs.some(u => u.x1 <= p && u.x2 >= p && Math.abs(u.top - y) <= (f.tol || 2))) k++; return k / n; };   // tol: in small type a tall letter stands 4 to 5 px over its neighbours, nothing to a body of 150
const lineAt = (x, y) => { let f = null; for (const q of floors) if (q.runs && x >= q.x1 && x <= q.x2 && q.y <= y + 3 && y - q.y < 80 && (!f || q.y > f.y)) f = q; return f; };
const seatInk = (x, y) => { const f = lineAt(x, y); return !f || inkUnder(f, x, -33, 9) >= 0.6; };
const standInk = (f, x, k = 0.4) => !f.runs || (inkUnder(f, x, -18, -3) >= k && inkUnder(f, x, 3, 18) >= k);
const pageFoot = () => st.y - O.y + scrollY, pageX = x => x - O.x + scrollX;
const FOOTR = CFG.size * (ALT ? 0.24 : 0.2), bodyR = () => FOOTR;   // his footprint on the ledge (contact.js): half his drawn width with the pack on, the same across the ledge as along it
const CT = () => (ENV.CONTACT && ENV.CONTACT.free ? ENV.CONTACT : null);
const bodyAt = (x, y = st.y, now) => { const C = CT(); return !!C && !C.free(WHO, pageX(x), y - O.y + scrollY, CFG.size * 0.06, now); };   // someone stands there, or is on the way to
// the nearest place on this ledge where both soles have ink, he covers nothing and nobody stands (s: only that side; 0: either)
const freeSpot = (f, x0, s, far) => { for (let d = 0; d <= far; d += 1.5) for (const x of s ? [x0 + s * d] : [x0 + d, x0 - d]) if (onFloor(f, x) && standInk(f, x) && !bodyAt(x) && clear(x, f.y, CFG.size + 4) && x > O.x + HALF_W * 0.7 && x < O.x + innerWidth - HALF_W * 0.7) return x; return null; };
// Behind the page only a card hides him, and only while it covers all of him. Between open letters the back lane hides nothing: everybody sees him there, so he is there for the others, and they are for him (12-25: Hugo and Ricky inside each other on one letter for a second, each in a lane of his own).
const unseen = () => (st.zs || 0) < -0.3 && cards.some(c => c.l <= st.x - FOOTR && c.r >= st.x + FOOTR && c.t <= st.y - (st.headH || CFG.size) && c.b >= st.y);
const behind = () => { const C = CT(), a = pageX(st.x); return !!C && (st.lane || 0) < -0.5 && C.others(WHO).some(o => (o.back || 0) > -0.5 && Math.abs(o.x - a) < FOOTR + o.r); };
const closer = (x, x0 = st.x) => { const C = CT(); if (!C) return false; const a = pageX(x0), b = pageX(x); return C.others(WHO).some(o => Math.abs((o.back || 0) - (st.lane || 0)) < 0.5 && Math.abs(o.x - b) < FOOTR + o.r && Math.abs(o.x - b) < Math.abs(o.x - a) - 0.01); };
// The way past the others, asked every frame (soul-core/passing/passing.js). Only on his feet on a ledge; sitting, climbing or falling he is just somebody in the others' way.
const PASSER = globalThis.PASSING ? globalThis.PASSING.create({ id: WHO }) : null;
const canPass = (f, d) => { if (!d || (st.lane || 0) < -0.5) return true; const me = pageX(st.x), o = CT().others(WHO).filter(b => (b.x - me) * d > 0).sort((a, b) => (a.x - b.x) * d)[0]; if (!o) return true; if (o.fixed || o.low) return false; const w = FOOTR + o.r + 8; return freeSpot(f, o.x - scrollX + O.x + d * w, d, FOOTR * 2) != null; };
function passing(dt) { const C = CT(), f = st.floor; if (!PASSER || !C) return;
  { const mine = pageX(st.x), y = st.y - O.y + scrollY, by = (st.lane || 0) > -0.2 && !st.held && C.others(WHO).some(b => (b.back || 0) < -0.2 && Math.abs(b.y - y) < CFG.size * 0.5 && Math.abs(b.x - mine) < (b.r + FOOTR) * 1.6); st.airK = Math.max(0, Math.min(1, (st.airK || 0) + (by ? 5 : -4) * dt)); }   // somebody goes by behind him (whatever he does himself): agent-gl.js draws air round him
  const walker = f && !st.held && !st.air && !unseen() && (st.mode === 'walk' || st.mode === 'idle' || st.mode === 'crawl');
  if (!walker) { st.pw = null; st.passBus = null; st.lane = globalThis.PASSING.ease(st.lane || 0, !st.air && st.floor && behind() ? -1 : 0, st.air ? 0 : dt); return; }
  const L = C.others(WHO).map(b => ({ id: b.id, x: b.x, v: b.vx || 0, l: b.r, r: b.r, lane: b.back || 0, goal: b.mode === 'walk' ? b.to ?? b.x + (b.dir || 1) * 1e3 : null, rest: b.mode !== 'walk' || b.fixed, age: 0, pass: b.pass })), g = st.goal, on = st.mode === 'walk' && g;
  const h = on && g.f !== f ? gapHop(f) : null, over = h && h.f === g.f && Math.abs(h.f.y - f.y) < CFG.size * 0.3 ? pageX(h.x) + st.dir * FOOTR * 1.5 : null;   // he goes on over the gap to the next word: the way round someone at the end of this one ends over there, not before the gap (he stood in front of Zion for ten seconds: 12-24)
  const o = st.pw = PASSER.step({ x: pageX(st.x), v: st.vx, d: on ? st.dir : 0, goal: on && g.f === f ? pageX(g.x) : null, l: FOOTR, r: FOOTR, speed: walkSpeed() * (st.spdK || 1), lane: st.lane || 0, x1: Math.min(pageX(Math.max(f.x1, O.x)), over ?? 1e9), x2: Math.max(pageX(Math.min(f.x2, O.x + innerWidth)), over ?? -1e9), depth: canPass(f, on ? st.dir : 0) }, L, performance.now() / 1000); st.pwT = t;
  st.passBus = o.bus; const back = behind(); st.lane = globalThis.PASSING.ease(st.lane || 0, back ? -1 : o.lane, dt);
  if (back && st.mode === 'idle' && !st.goal && t > (st.outT || 0)) { st.outT = t + 0.6; const x = freeSpot(f, st.x, st.dir, CFG.size * 3) ?? freeSpot(f, st.x, 0, CFG.size * 3); if (x != null) { if (st.beh) behEnd(false); goTo(f, x, { auto: 1 }); } } }
const claim = () => (st._claim = (st._claim ?? Math.random()) + (Math.random() - 0.5) * 0.004) + (st.carrying ? 1 : 0) + (st.ropeHeld ? 2 : 0) + (st.spdK > 1.1 ? 0.4 : 0);   // who goes first: hands full, in a hurry, and a slow drift of his own
const inkSpot = f => { { const d = st.dir || 1, x = freeSpot(f, st.x + d * 2, d, CFG.size * 0.5); if (x != null) return x; }   // ahead first: nobody turns round for a few px of better footing behind him
  for (let k = 1; k < 300; k++) for (const x of [st.x + k * 2, st.x - k * 2]) if (onFloor(f, x) && standInk(f, x) && !bodyAt(x)) return x; return null; };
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
const seatHolds = (f, x, d = sitDir()) => { if (f.tol) return false;   // the letters of small type stand higher and lower than his seat can follow: he sat down on them, the seat did not hold, and he fell to the foot of the page (12-25)
  const T = tplOf(d); return !T || f.fr || inkOK({ sit: true, seat: [x + T.a, x + T.b], knees: T.knees.map(k => x + k) }, 0, footY(f, x)); };   // the seat test inkGuard applies every frame, asked before he chooses to sit there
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
// ALT: 7 % of him may lie under the lower edge of the letters above. One measure for landing, standing and the way there: with two, he could land under the name's last letters and had no way on from there (minutes on one word: 12-24)
const clear = (x, y, h, z = st.z, bar = true) => clear1(x, y, ALT && h > CFG.size * 0.93 ? CFG.size * 0.93 : h, z, bar);
let STAY = false;
const clear1 = (x, y, h, z, bar) => { const hw = STAY ? HALF_W * 0.8 : HALF_W; return !(ROOF && y - h < -2 - (PASS ? DUCK : 0)) && !ink.some(q => q.bar && !ALT && h >= CFG.size ? bar && q.r > x - hw && q.l < x + hw && barShort(x, y) > (DUCKS ? DUCK : 2) : !((PASS || !ALT) && q.soft) && (z === 0 || q.bar) && (bar || !q.bar) && q.r > x - hw && q.l < x + hw && q.b > y - h && (q.runs ? runTop(q.runs, x) ?? q.b : q.t) < y - 2); };   // STAY: whoever is there already is not put out by a px at his shoulder
// Can he be here? One answer for everybody who asks: coming in, standing, stepping, pulling himself up, landing: the same body, the same words counted (12-25, one fault with three faces: 68 px of height were asked
// on arrival and 72 to stay; a word at his shoulder; let in at x 99 where a step on, at 91, had no room). The bar is not the page: it rides with the view.
const here = (f, x, h = CFG.size, z = st.z) => { if (!onFloor(f, x)) return false; STAY = true; try { return pass(x, f.y - 4, h - 2, z, false); } finally { STAY = false; } };
// To come in somewhere takes more than a point: two steps' room along the ledge, ink all the way; and not where he has only just been and gone (a round is a loop, whatever its two halves are called)
const free4 = (f, k) => { const M = f.free || (f.free = new Map()); let v = M.get(k); if (v === undefined) M.set(k, v = here(f, k * 4, CFG.size, 0) && inkFloorOK(f, k * 4)); return v; };   // kept with the ledge until the next scan makes a new one: every way in asks about the same stretch
const comeIn = (f, x) => { if (!here(f, x, CFG.size, 0)) return false; let n = 0; const need = CFG.size * (ALT || phone() ? 0.9 : 0.5), k0 = Math.round(x / 4), m = Math.ceil(need / 4); for (const s of [-1, 1]) for (let i = 1; i <= m && free4(f, k0 + s * i); i++) if ((n += 4) >= need) return true; return false; };
const worn = (y, x, n = 1) => DID.filter(q => q.a === 'cl' && t - q.t < 21 && Math.abs(q.x - x) <= CFG.size * 0.7 && Math.abs(q.y - y) <= CFG.size * 0.4).length >= n;   // he has been up (or down) there a moment ago, nothing about it is new
const fresh = c0 => { const c = c0.filter(p => !worn(p.f.y, p.x, 2)), n = c.map(p => DID.filter(q => (q.a === 'in' || q.a === 'left') && t - q.t < 40 && Math.abs(q.x - p.x) <= CFG.size && Math.abs(q.y - p.f.y) <= CFG.size * 0.7).length), a = c.filter((p, i) => !n[i]), a1 = a.filter(p => !worn(p.f.y, p.x)); return a1.length ? a1 : a.length ? a : WIDE ? c : c.filter((p, i) => n[i] < 2); };
// Where he has been: coarse cells with the last time he was there. New places are more interesting than ones he just
// left, so he spreads out instead of wearing a groove into one corner.
const seenAt = new Map(), avoid = new Map(), cameFrom = f => DID.some(d => d.a === 'from' && t - d.t < 24 && d.el === f.el && Math.abs(d.y - f.y) < 8 && Math.abs(d.x1 - f.x1) < 20);   // the ledge he has just come from does not call him back at once (12-25: line, heading, line, heading, three wishes in ten seconds)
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
  for (const k of c) { if ((avoid.get(k.f) || 0) > t || cameFrom(k.f)) continue; for (const x of k.xs) if (ALT || !worn(k.f.y, x)) opts.push({ f: k.f, x, w: (0.05 + novelty(x, k.f.y) ** 2 + (Math.abs(x - st.x) + Math.abs(k.f.y - st.y)) / 900) * (Math.sign(x - st.x) === st.dir ? 1.6 : 1) * (k.f.y < st.y - UP ? 0.25 : k.f.y < st.y - 8 ? 1.7 : 1) }); }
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
const G = 1400 * K;   // px/s2, page gravity, by his size: with the same pull for 64 px as for 150 the phone's small ones shot up and down more than twice as fast as he does on the laptop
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
let t = 0, last = performance.now(), beat = 1 / 60, look = 0, lookGoal = 0;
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
  // what he looks at lies behind him: he turns to it, once it has held him for a moment, and if he stays (about to leave he only turns his head: he turned to look and set off the other way at once, the commonest of all his turns back, 12-24)
  const stays = gest ? (gest.t0 || t) + (gest.dur || 0) - t > 1.2 : (st.idleUntil || 0) - t > 1.2, back = stays && q && !q.rest && !q.you && st.mode === 'idle' && !st.goal && !st.turn && t - (st.turnT ?? -9) > 2 && st.floor && !st.air && !(gest && (OWN_GAZE.has(gest.name) || gest.rel)) && (q.x - st.x) * st.dir < -sz * 0.3; ATT.far = back ? ATT.far + dt * (0.6 + q.e) : 0; if (ATT.far > 0.8) { ATT.far = 0; st.dir = -st.dir; } }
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
const POST = { h: { knees: 0.45 }, W: { knees: 1 }, on: 'knees', el: 0, load: 0.7, side: 1, ache: 0.5, log: [] }, need = n => { const M = window.__castMinds?.[WHO]; return M ? M.b.A.press[n] : [0.3, 0.2, 0.3, 0.4, 0.3, 0.3, 0.05, 0.2][n]; }, tiredK = () => Math.min(1, need(0) * 1.2 + 0.6 * hurtK());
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
  if (A > 0) { addr(B.chest, bx, 0, bz); addr(B.head, -bx * 0.75, 0, -bz * 0.6); }
  const sore = hurtK(); if (sore > 0.08 && !st.ropeHeld && !(!ALT && ENV.__pack && ENV.__pack.busy)) { const q = st.hurt.side, H = HOLD[q], w = Math.min(1, (sore - 0.08) * 2.4), c = Math.cos(2 * Math.PI * (st.ph - (q === 'L' ? 0.25 : 0.75))) * Math.min(1, st.amt || 0); if (w > 0.25 || !H.P) { H.W = Math.max(H.W, w); H.P = [['hip', 1]]; }   // his hand goes back to the place that hurts, and he leans over the sore leg while it carries him
    addr(B.chest, 0.12 * sore, 0, (q === 'L' ? 1 : -1) * 0.17 * sore * Math.max(0, c)); addr(B.head, -0.05 * sore, 0, 0); } }
const PINS = {}, _bv = new THREE.Vector3(), _pw = new THREE.Vector3(), _pt = new THREE.Vector3(), _bl = new THREE.Vector3(), _bu = new THREE.Vector3(), _bf = new THREE.Vector3(), _bq = new THREE.Quaternion();
const ELBOW = { knee: [0.7, -0.5, -0.3], over: [1, -0.2, -0.2], shin: [0.8, -0.6, 0.1], back: [0.35, 0, -1], side: [0.6, 0, -0.9], chin: [0.9, -0.8, 0], hip: [1, 0.1, -0.5], strap: [0.45, -0.8, -0.7] };
function holdPoints() { if (!BODY || (!HOLD.L.W && !HOLD.R.W && HOLD.L.w < 0.02 && HOLD.R.w < 0.02)) return; const z = CFG.size; model.updateWorldMatrix(true, false); model.getWorldQuaternion(_bq); _bl.copy(BODY.left).applyQuaternion(_bq); _bu.copy(BODY.up).applyQuaternion(_bq); _bf.copy(BODY.fwd).applyQuaternion(_bq);
  const at = (b, l, u, f) => { b.updateWorldMatrix(true, false); return _pt.setFromMatrixPosition(b.matrixWorld).addScaledVector(_bl, l * z).addScaledVector(_bu, u * z).addScaledVector(_bf, f * z); };
  for (const q of ['L', 'R']) { const H = HOLD[q], P = H.P, s = q === 'L' ? 1 : -1; if (!P || !P.length) continue; let W = 0, top = null; _pw.set(0, 0, 0); H.q = [0, 0, 0];
    for (const [k, w] of P) { const p = k === 'knee' ? at(B['shin' + q], 0, 0.085, -0.03) : k === 'over' ? at(B['shin' + RISE.lead], 0.03 * s, q === RISE.lead ? 0.07 : 0.1, -0.02) : k === 'shin' ? at(B['shin' + q], -0.05 * s, 0.05, 0.07) : k === 'chin' ? (ALT ? at(B.head, 0.045 * s, -0.09, 0.13) : at(B.head, 0, 0.0, 0.17)) : k === 'hip' ? at(B['thigh' + q], 0.1 * s, 0.13, 0.02) : k === 'strap' ? at(B['arm' + q], -0.07 * s, -0.09, 0.14)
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
// a direction told as the visitor sees it (right, up, toward them), in his own frame for that arm: he stands half turned, and what is forward to him may point at them
const seenDir = (q, x, y, z) => { const a = st.yaw || 0, c = Math.cos(a), k = Math.sin(a); return [(x * c - z * k) * (q === 'L' ? 1 : -1), y, x * k + z * c]; };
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
    case 'nap': case 'dead': { const br = gest.name === 'dead' ? -0.1 : Math.sin(t * 1.6) * 0.03;   // dead: the same slump, deeper, no breath
      mix(B.chest, -0.22 + br, 0, 0, w); mix(B.head, 0.42, 0, sd * 0.2, w); lookGoal = 0;   // dozing where he sits
      armMix('L', [0.25, -0.75, -0.55], [0.1, -1, -0.2], w); armMix('R', [0.25, -0.75, -0.55], [0.1, -1, -0.2], w); break; }
    case 'curious': { const tg = st.interest;   // something caught his eye: he leans toward it, looks, and reaches out to it
      const dx = tg ? tg.x - st.x : sd * 60, dy = tg ? (st.y - CFG.size * 0.6) - tg.y : 0;
      lookGoal = Math.max(-1, Math.min(1, dx / 160)); mix(B.head, Math.max(-0.35, Math.min(0.45, -dy / 300)), 0, 0, w);
      addr(B.chest, 0.3 * A * w, 0, 0); if (!sitting) { const n = dx * st.dir > 0; addr(n ? B.thighL : B.thighR, -0.12 * w, 0, 0); addr(n ? B.shinL : B.shinR, 0.3 * w, 0, 0); } const reach = Math.max(0, Math.sin(Math.min(1, u * 1.4) * Math.PI)) * (st.interest && st.interest.what === 'you' ? 0 : 1);   // he leans to it out of the hips
      const X = Math.sign(dx) || 1, q = X > 0 ? 'L' : 'R', hi = _gs(-0.35, 0.35, dy / CFG.size), m = (a, b) => a + (b - a) * hi; armMix(q, seenDir(q, X * m(0.7, 0.6), m(-0.62, -0.5), 0.3), seenDir(q, X * m(0.85, 0.7), m(-0.45, 0.65), 0.3), w * reach * 0.9); break; }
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
    case 'point': { const tg = st.interest || { x: st.x + sd * 100, y: st.y - CFG.size }, dx = tg.x - st.x, up = Math.max(-0.3, Math.min(0.6, (st.y - CFG.size * 0.75 - tg.y) / 250)), k = t - gest.t0, e = _gs(0, 0.2, k) * (1 - _gs(0.55, 0.8, k)), X = Math.sign(dx) || 1, q = X > 0 ? 'L' : 'R';   // there: a short dab from the elbow, which stays bent and low, the hand in front of his body under his shoulder, over in 0.8 s; his eyes stay on it
      armMix(q, seenDir(q, 0.42 * X, -0.85, 0.3), seenDir(q, 0.95 * X, 0.15 + 0.35 * up, 0.2), e); lookGoal = Math.max(-1, Math.min(1, dx / 160)); mix(B.head, -0.25 * up, 0, 0, w); break; }
    case 'yawn': { const e = Math.sin(Math.min(1, u * 1.3) * Math.PI) * A, h = Math.max(0, w * e), q = Math.sin(st.yaw || 0) < 0 ? 'R' : 'L'; HOLD[q].W = Math.max(HOLD[q].W * (1 - h), Math.min(1, h * 1.2)); if (h > 0.25) HOLD[q].P = [['chin', 1]]; armMix(q === 'L' ? 'R' : 'L', [0.6, 0.7, -0.1], [0.3, 0.95, -0.1], w * e * 0.8); mix(B.head, -0.3 * e, 0, 0, w); mix(B.chest, -0.1 * e, 0, 0, w); break; }   // the hand in front of him to the mouth, the other arm up, head back
    case 'lie': { const e = Math.min(1, u * 2.5) * Math.min(1, (1 - u) * 2.5);   // lying back on the ledge, hands behind his head, legs out
      mix(B.chest, -0.85 * e, 0, 0, w); mix(B.head, -0.2 * e, 0, 0, w); mix(B.thighL, -0.35, 0, 0.08, w * e); mix(B.thighR, -0.3, 0, -0.08, w * e); mix(B.shinL, 0.2, 0, 0, w * e); mix(B.shinR, 0.25, 0, 0, w * e);
      armMix('L', [0.5, 0.6, -0.4], [-0.9, 0.5, -0.3], w * e); armMix('R', [0.5, 0.6, -0.4], [-0.9, 0.5, -0.3], w * e); break; }
    case 'lookup': mix(B.head, -0.45 * A, 0, sd * 0.1, w); mix(B.chest, -0.1, 0, 0, w); armMix(S1, [0.5, 0.75, 0.45], [-0.75, 0.55, 0.35], w); lookGoal = sd * 0.2; break;   // a hand over the eyes, looking up
    case 'wave': { const s = st.dir > 0 ? 'L' : 'R', o = s === 'L' ? 1 : -1; addr(B.chest, -0.06 * w, 0, o * (0.14 + 0.03 * Math.sin(ph * 9 - 0.6)) * w); addr(B.hips, 0, 0, -o * 0.08 * w); armMix(s, seenDir(s, o * 0.62, -0.38, 0.3), seenDir(s, o * (0.12 + 0.5 * Math.sin(ph * 9)), 1, 0.2), w); } mix(B.head, -0.05, 0, sd * 0.1, w); break;   // hello again: the hand nearer you, up and waving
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
if (/[?&]debug/.test(location.search)) ENV.__hugoDbg = { get inner() { return thoughts; }, offers: () => { scan(); const o = { stand: [], sit: [], peek: [], sitH: Math.round(SIT_H), size: CFG.size, half: HALF_W }, H0 = innerHeight, bar = barInk ? barInk.h : 0;
  for (const f of floors) { if (f.ground || f.screen || f.y < O.y + bar + 20 || f.y > O.y + H0 - 6) continue; let h = 0, hx = 0; for (let x = Math.max(f.x1, O.x) + HALF_W + 2; x < Math.min(f.x2, O.x + innerWidth) - HALF_W; x += 6) for (const k of [CFG.size + 4, CFG.size * 0.95, SIT_H + 4, SIT_H * 0.9]) if (k > h && onFloor(f, x) && clear(x, f.y, k) && inkFloorOK(f, x)) { h = k; hx = x; break; } if (h) (h >= CFG.size * 0.9 ? o.stand : o.sit).push([Math.round(hx - O.x), Math.round(f.y - O.y), Math.round(h)]); }
  for (const c of cards) { const y = c.t; if (y < O.y + bar + CFG.size * 0.36 || y > O.y + H0 - 40 || c.b - c.t < CFG.size * 0.8) continue; let ok = null; for (let x = c.l + HALF_W * 1.2; x < c.r - HALF_W * 1.2 && ok == null; x += 8) if (clear(x, y - 1, CFG.size * 0.34)) ok = x; if (ok != null) o.peek.push([Math.round(ok - O.x), Math.round(y - O.y), Math.round(c.r - c.l), Math.round(c.b - c.t)]); }
  return o; }, wallwhy: () => { const f = st.floor, g = floors.filter(q => q.y > f.y + DOWN)[0]; if (!g) return 'no g'; const R = [`f ${f.y} g ${g.y} DOWN ${DOWN} SH ${SHOULDER_H} arm ${ARMLEN} n ${floors.length}`]; for (let x = Math.max(f.x1, g.x1) + HALF_W; x < Math.min(f.x2, g.x2) - HALF_W; x += 24) { const o = [Math.round(x), footY(f, x) | 0, standInk(f, x), holds({ f, hx: x }), inkFloorOK(g, x), clear(x, g.y, CFG.size + 4)]; for (const q of floors) if (q.y > f.y + 4 && q.y < g.y - 4 && x > q.x1 + 5 && x < q.x2 - 5) o.push([footY(q, x) | 0, grips(q, x)]); R.push(JSON.stringify(o)); } return R; }, wall: up => { const f = st.floor; if (!f) return null; for (const q of floors) { const w = up ? wallWay(q, f) : wallWay(f, q); if (w) { goWall(w, !!up); return { x: Math.round(w.x), from: Math.round(w.f.y - O.y), to: Math.round(w.g.y - O.y), holds: w.H.map(h => Math.round(footY(h, w.x) - O.y)) }; } } return null; }, overs: () => { st.air = false; const r = overCard(); return r && { f: !!st.climb.f, x: Math.round(st.x), top: Math.round(st.climb.over.t - O.y) }; }, lowers: deep => { const q = st.floor && (deep ? floors.map(g => lowSpot(st.floor, g)).filter(Boolean).sort((a, b) => b.H - a.H)[0] : lowSpot(st.floor, null)); if (q) { st.sitK = 0; goLow(q); } return q && { x: Math.round(q.x), H: Math.round(q.H), size: CFG.size, hang: Math.round(HANG), max: Math.round(DOWN) }; }, grabs: () => st.floor && catchEdge(st.floor), get gph() { return gest && gest.ph; }, feed: () => { const no = feedWhy(); if (no) return no; if (st.air || st.held || st.mode === 'climb' || st.mode === 'sit' || (st.sitK || 0) > 0.001) return false; if (st.beh) behEnd(false); st.goal = null; st.route = null; st.amt = 0; st.mode = 'idle'; st.idleUntil = t + 9; gest = { name: 'feed', t0: t, dur: 7, side: st.dir, amp: 1, f: 1 }; return true; }, get floors() { return floors; }, get t() { return t; }, get gest() { return gest && gest.name; }, miss: why => missed(why), clear: (x, y, h) => clear(x, y, h), get ink() { return ink; }, transits: () => { const g = graph(); return g ? g.transits : null; }, route: () => transitRoute(), graph: () => graph(), go: () => { const r = transitRoute(); if (r) { st.goal = null; st.route = r; nextLeg(); } return !!r; }, get sq() { return st.sq || 0; }, bones: () => { const o = {}; for (const [k, b] of Object.entries({ head: skull, chest: B.chest, hips: B.hips })) { b.getWorldPosition(_hv); o[k] = [+(_hv.x + innerWidth / 2 + O.x).toFixed(1), +(innerHeight / 2 - _hv.y + O.y).toFixed(1)]; } return o; }, get lid() { return eyes[0] ? eyes[0].scale.y : 1; }, get shade() { return shadeCss; }, get att() { return att; }, get brace() { return st.brace || 0; }, get why() { return pokeWhy; }, get intent() { return ENV.MORTAL && ENV.MORTAL.why ? ENV.MORTAL.why(WHO) : null; }, know: () => (ENV.MORTAL && ENV.MORTAL.beliefs ? ENV.MORTAL.beliefs(WHO) : []), get beh() { return st.beh ? { id: st.beh.id, kind: st.beh.kind, b: st.beh.p.b } : null; },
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
    st.held = true; st.leap = 0; if (st.climb && st.climb.over) st.z = 0; st.climb = null; st.fallTo = null; st.dropF = null; st.hop = false; st.goal = null; st.air = false; st.floor = null; st.mode = 'walk'; st.amt = 0; st.vx = st.vy = 0;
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
// A wish he has had to drop: from this spot that way, or that ledge, is shut to him for a while, whatever the next wish is called (12-25: a word stood on his right, every new wish went to the right and was dropped, six in ten seconds)
const DROPS = [], shut = (f, x) => DROPS.some(q => t - q.t < 14 && Math.abs(q.x - st.x) < CFG.size * 0.6 && Math.abs(q.y - st.y) < 10 && (q.own ? (f === st.floor || same(f, st.floor)) && Math.sign(x - st.x) === q.s : f === q.f || same(f, q.f)));
function giveUp(why) { const g = st.goal; if (!ALT && g && !g.rel && !g.toView && st.floor) for (const w of [g, st.wish]) if (w && w.f) { const own = w.f === st.floor || same(w.f, st.floor); DROPS.push({ t, x: st.x, y: st.y, own, s: Math.sign(w.x - st.x), f: w.f }); if (DROPS.length > 24) DROPS.shift(); } if (DEBUG) (st.failLog || (st.failLog = [])).push([+t.toFixed(2), why, st.beh && st.beh.id, Math.round(st.x), g && Math.round(g.x), g && Math.round(g.f.y)]); st.goal = null; st.route = null; if (st.beh) st.beh.failed = 1; if (!g) return; if (g.rel) relEnd('fail'); else { if (g.f !== st.floor) avoid.set(g.f, t + (/past|someone|free|one spot/.test(why) ? 6 + Math.random() * 6 : 60 + Math.random() * 60)); if (!g.auto) missed(why); } }   // a ledge no way leads to is left out for a minute, one that somebody stood in the way to for some seconds only; his own ledge never (one failed step on the phone took every place on the name from him: 12-24)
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
  if (up && (wantsPast || Math.random() < 0.6)) { const dh = f.y - up.q.y; st.mode = 'prep'; st.amt = 0; st.prep = { f: up.q, dh, until: t + 0.18 + Math.random() * 0.14, climb: dh > CFG.size * 0.2, over: up.ux }; return; }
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
  if (to < 0 && bodyAt(st.x, st.y, 1)) return false;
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
  const walls2 = []; for (const f of fl) if (f === cur || f === tf) for (const q of fl) if (q !== f) { const [u, v] = f.y < q.y ? [f, q] : [q, f], w = wallWay(u, v, 1); if (w && !walls2.some(z => z[0] === u && z[2] === v)) { walls2.push([u, w, v]); seed.push([u, w.xt, 0], [v, w.xb, 0]); } }
  const g = D.buildGraph(fl, sm, { half: HALF_W, reach: UP, vh: innerHeight, h: CFG.size + 4, seed, cards: flat ? [] : cards.filter(c => c.b > O.y - innerHeight * 0.5 && c.t < O.y + innerHeight * 1.5),
    clear: (x, y, z) => pass(x, y, CFG.size + 4, z), lanes: y => (flat ? [0] : D.at(y, { noFront: true }).lanes) });
  for (const [f, dir, q] of gaps) g.edges.get(g.node(f, dir < 0 ? f.x1 + HALF_W : f.x2 - HALF_W, 0).id).push({ to: g.node(q.f, q.x, 0).id, c: 50, kind: 'jump' });
  for (const [f, w, q] of walls2) { const a = g.node(f, w.xt, 0), b = g.node(q, w.xb, 0); if (q.y - f.y > DOWN && w.x === w.xt && w.x === w.xb) g.edges.get(a.id).push({ to: b.id, c: 90, kind: 'wall' }); g.edges.get(b.id).push({ to: a.id, c: 130, kind: 'wall' }); }
  for (const [id, L] of g.edges) { const a = g.nodes[id]; if (a && L.some(e => e.kind === 'fall')) g.edges.set(id, L.filter(e => e.kind !== 'fall' || !g.nodes[e.to] || g.nodes[e.to].y - a.y <= DOWN)); }   // no way leads down further than he can let himself down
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
const downMemo = new WeakMap(), getsDown = (f, g) => { if (g.y - f.y <= STEP) return true; let m = downMemo.get(f); if (!m) downMemo.set(f, m = new Map()); const q = m.get(g); if (q && t - q.t < 6) return q.ok; const ok = !!lowSpot(f, g); m.set(g, { t, ok }); return ok; };   // a step, or a place to go down by his hands
function plan(f, x, z = 0) {   // z: the lane to arrive in
  const g = graph(f, x, z); if (!g) return null;
  const b = g.node(f, x, z);
  for (let k = 0; k < 5; k++) { const p = ENV.DEPTH.astar(g, g.me, n => n === b, toward(b)); if (!p) return null;
    const i = p.edges.findIndex((e, j) => e.kind === 'fall' && !getsDown(p[j].f, p[j + 1].f)); if (i < 0) return legsOf(p);
    const u = p[i].f, v = p[i + 1].f; for (const [id, L] of g.edges) if (g.nodes[id] && g.nodes[id].f === u) g.edges.set(id, L.filter(e => e.kind !== 'fall' || !g.nodes[e.to] || g.nodes[e.to].f !== v)); }   // no spot there to let himself down from: not that way
  return null;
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
    if (dir < 0 ? (dy > 6 && (dy < UP || !!wallWay(f, st.floor, 1))) : (dy < -10 && (-dy <= DOWN || !!wallWay(st.floor, f)) && f.y < O.y + innerHeight - 40)) {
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
const crossed = x => { const C = CT(), a = pageX(st.x), b = pageX(x); return !!C && C.others(WHO).some(o => { const x = o.x + (o.mode === 'walk' ? (o.vx || 0) * 0.5 : 0); return (x - a) * (b - x) > 0; }); };
const hopOver = f => { const q = gapHop(f); return q && crossed(q.x) ? null : q; };
const between = (f, x) => !onFloor(f, x) && !f.ground && !f.screen && floors.some(q => q !== f && !q.ground && !q.screen && Math.abs(q.y - f.y) < CFG.size * 0.4 && Math.max(q.x1 - f.x2, f.x1 - q.x2) > -2 && Math.max(q.x1 - f.x2, f.x1 - q.x2) <= CFG.size * 0.36 && x > Math.min(q.x1, f.x1) && x < Math.max(q.x2, f.x2)) && pass(x, f.y - 4, CFG.size - 2);   // over the gap between two words, one foot on each: he walks on (every crossing on the phone ended in a hop: 36 in 23 minutes)
const nextWord = (f, q) => { if (!q || q === f || q.ground || q.screen || Math.abs(q.y - f.y) > CFG.size * 0.4) return 0; const d = q.x1 >= f.x2 ? 1 : f.x1 >= q.x2 ? -1 : 0; return d && (d > 0 ? q.x1 - f.x2 : f.x1 - q.x2) <= CFG.size * 0.9 ? d : 0; };   // the next word of the same line: which side of him it is on (over the gap, not down)
function gapHop(f, dir = st.dir) { const e = dir > 0 ? f.x2 : f.x1; let best = null;
  for (const q of floors) { if (q === f || q.ground || q.y < f.y - CFG.size * 0.2 || q.y > f.y + FAR) continue;
    for (let d = HALF_W + 4; d <= FAR; d += 3) { const x = e + dir * d; if (Math.hypot(d + HALF_W * 0.7, q.y - f.y) > FAR) break; if (onFloor(q, x) && clear(x, q.y, CFG.size + 4) && !bodyAt(x, q.y)) { if (!best || d < best.d) best = { f: q, x, d }; break; } } }
  return best; }
// Stepping off a ledge: never a drop that ends a screen or more down at the page bottom (he vanished from view for good)
// Every screen: only onto a real ledge that ends inside the view (or above it, on the way back to it), and that ledge catches
// him (dropF), so he never falls past it to the page bottom.
// Down to a lower ledge the way a person gets there, never a bare fall (owner 2026-11-16; at laptop width 58 falls of more than 150 px in an hour: 12-24). A knee's height or so is a step off the edge.
// Further down he turns round, gets down on a knee with his hands on the edge, lets himself down to the length of his arms, looks under him and lets go for the last of it, one body height at most.
// What lies deeper than that he does not go down to.
const HANG = SHOULDER_H + ARMLEN * 0.93, STEP = CFG.size * 0.6, DOWN = HANG + CFG.size * 0.85; st.sz = CFG.size; UP = UP0 = HANG + CFG.size * 0.25;
// Every hop is this one (owner 12-26: nobody leaps what a body of that size could not): a third of his height up at most, as far as he is long at most, and the further it is the more of an arc it needs.
// FAR: with steps before it; NEAR: from where he stands. null: too far or too high for his legs, whoever asks has to find another way.
const FAR = CFG.size * 0.95, NEAR = CFG.size * 0.5, HIGH = CFG.size * 0.32;
function hopTo(f, x, y = footY(f, x), far = NEAR) { const dy = st.y - y, d = Math.abs(x - st.x); if (d > far || dy > HIGH - CFG.size * 0.04 || -dy > FAR) return null; const up = Math.min(HIGH, Math.max(0, dy) + CFG.size * 0.05 + d * 0.2), vy = Math.sqrt(2 * G * up), T = vy / G + Math.sqrt(2 * (up - dy) / G);
  return Object.assign(st, { mode: 'walk', amt: 0, dropF: f, air: true, hop: true, floor: null, vy: -vy, vx: (x - st.x) / T * (1 + 0.15 * T) }); }   // (the air's drag counted in)
// how long he takes to pull himself up over a height (a body length in a second and a half, slower when he is tired); C.pull: his way of it this time
const pullT = (C, h) => (C.pull || 1) * Math.abs(h) / (CFG.size * (0.72 - 0.2 * tiredK()));
// the place on ledge f, nearest to x0, from which he can let himself down (onto ledge 'to', when given): ink for his hands and both feet, footing right under him within reach, nobody down there
function lowSpot(f, to, x0 = st.x) {
  if (!f || f.ground || f.screen || f.fr) return null; const a = Math.max(f.x1 + HALF_W * 0.7, O.x + HALF_W), b = Math.min(f.x2 - HALF_W * 0.7, O.x + innerWidth - HALF_W); let best = null; if (b < a) return null;
  for (let k = 0, n = Math.min(90, Math.ceil((b - a) / 5) + 1); k < n; k++) { const x = n < 2 ? a : a + (b - a) * k / (n - 1), y = footY(f, x), w0 = Math.abs(x - x0); if (best && w0 >= best.w) continue;
    const g = landingBelow(x, y + 2); if (!g || g === f || (to && g !== to)) continue; const H = footY(g, x) - y; if (H < CFG.size * 0.2 || H > DOWN || g.y > O.y + innerHeight - 10) continue;
    if (!(f.runs ? standInk(f, x) : inkFloorOK(f, x)) || !holds({ f, hx: x }) || bodyAt(x, footY(g, x)) || !clear(x, g.y, CFG.size * 0.9)) continue; const w = w0 + (pass(x, y + Math.min(H, HANG) - 2, Math.min(H, HANG) - 8) ? 0 : CFG.size); if (!best || w < best.w) best = { f, g, x, H, w }; }
  return best; }
// On the line with nothing below to stand on (owner 12-25: 20 s in one place). What he sees decides: heights with something written beside them pull at him, where he has just been does not; he goes up or down
// to them hand over hand and looks. As soon as a line or a letter he can stand on is under him he lets himself down to it; when nothing here is new any more he goes up again, takes the rope with him and tries elsewhere.
function ropeLife(C, dt) { C.hung ??= t;
  const bar = barInk ? barInk.h : 0, lo = O.y + bar + CFG.size * 1.16, hi = O.y + innerHeight - CFG.size * 0.2, now = performance.now(), R = ENV.__pack && ENV.__pack.rope; C.push = 480 * K * ATT.dir * (0.5 + ATT.haste);
  if (C.trip && (C.go || performance.now() - scrolledAt < 200)) { C.hang = false; C.go = false; C.trip = 2; if (C.goal) { C.rise = true; C.down = false; C.f = C.goal; C.hx = C.x0; } return; }   // nothing new here: on, the way he was going
  if (C.go) { C.yTo = O.y - CFG.size * 0.1; if (st.y < O.y + bar * 0.5 + 4) { R && R.pull(); st.climb = null; st.mode = 'walk'; st.floor = null; st.air = false; st.away = 9; st.wayIn = climbDown; st.wayT = t; if (!lost()) { st.mode = 'climb'; st.climb = { f: C.f, out: true, t0: t - 9, x0: st.x, hx: st.x, vy: -CFG.size * 0.1, v: 0, ph: 'hang', u: 1 }; } } return; }
  if (now - scrolledAt > 300 && t > (C.see || 0)) { C.see = t + 0.4; let b = null; for (let d = 0; d <= CFG.size * 0.5 && !b; d += 6) for (const x of d ? [C.x0 - d, C.x0 + d] : [C.x0]) { const f = landingBelow(x, st.y - CFG.size * 0.2); if (f && !f.ground && !f.screen && !f.fr && footY(f, x) < O.y + innerHeight - 12 && footY(f, x) > lo && firm(f, x) && clear(x, f.y, CFG.size + 4, 0) && !bodyAt(x, footY(f, x))) { b = { f, x }; break; } }
    if (b) { C.f = b.f; C.x0 = b.x; C.hang = false; C.calm = false; C.hold = 0; C.yTo = footY(b.f, b.x); return; } }
  const rests = !C.trip && now - scrolledAt > 400 && t - C.hung > 0.5; if (rests || t - C.hung > 11) { C.go = true; (st.ropeLog ||= []).push([+t.toFixed(1), rests ? 'no landing below him' : 'limit']); if (st.ropeLog.length > 40) st.ropeLog.shift(); return; }
  if (C.vy == null || t > C.next || C.vy + O.y < lo || C.vy + O.y > hi) { const W = textInk.filter(q => q.r > O.x && q.l < O.x + innerWidth), was = C.been || (C.been = []); let b = null;
    for (let i = 0; i < 9; i++) { const y = lo + (hi - lo) * Math.random(), e = y - CFG.size * 0.8, near = W.reduce((m, q) => Math.min(m, Math.max(q.t - e, e - q.b, 0) + Math.max(q.l - st.x, st.x - q.r, 0) * 0.3), 400), w = 0.7 * Math.random() - near / 400 - was.reduce((m, q) => m + Math.max(0, 1 - Math.abs(q - (y - O.y)) / (CFG.size * 0.8)) * 0.6, 0) - (Math.abs(y - st.y) < CFG.size * 0.45 ? 1 : 0); if (!b || w > b.w) b = { y, w }; }
    if (C.n > 1 && b.w < -0.75 || C.n > 6) { C.go = true; return; }   // nothing new left here
    C.vy = b.y - O.y; was.push(C.vy); if (was.length > 5) was.shift(); C.n = (C.n || 0) + 1; C.next = t + Math.abs(b.y - st.y) / (C.vc || 230 * K) + 1.6 + 2.6 * Math.random(); }
  C.yTo = Math.max(lo, Math.min(hi, O.y + C.vy)); }
function goLow(q) { gest = null; st.mode = 'climb'; st.floor = null; st.amt = 0; st.x = q.x; st.edgeAt = 0; st.climb = { f: q.f, g: q.g, low: 'turn', t0: t, hx: q.x, x0: q.x, xTo: null, y0: footY(q.f, q.x), v: 0, look: Math.random() < 0.5 ? -1 : 1, rest: 0.2 + 0.35 * Math.random() }; (st.lowLog || (st.lowLog = [])).push({ t: +t.toFixed(2), ev: 'low', x: Math.round(q.x), H: Math.round(q.H) }); if (st.lowLog.length > 30) st.lowLog.shift(); }
// Two ledges too far apart for that, with lines of the page between them close enough to hold on to: hand under hand down over them, and up again the same way (12-24: without it all three stood crowded
// on the name, for up to a minute on one spot). f above, g below; H: the lines his hands use, from the top down. At one x, with ink for his hands on each.
const wallMemo = new Map(), wallJobs = { t: -1, n: 0 }, grips = (q, x) => (q.runs ? q.runs.some(u => u.x1 < x - 2 && u.x2 > x - CFG.size * 0.16) && q.runs.some(u => u.x2 > x + 2 && u.x1 < x + CFG.size * 0.16) : inkFloorOK(q, x));   // a letter for each hand
// (up: he is on g and wants to f: his arms reach less far up than he can let himself down). Where no line holds his hands, what is drawn there does: the letters' own strokes (rungs)
function rungs(f, g, x, y = footY(g, x)) { if (!INKM || !f.el) return null; const R = Math.min(SHOULDER_H * 0.98, ARMLEN * 1.94), top = footY(f, x), H = [], et = f.el.getBoundingClientRect().top + O.y;
  const ink = (a, b) => INKM.supportTop(pgx(x - HALF_W * 0.6), pgx(x + HALF_W * 0.6), pgy(a), pgy(b));
  const both = y => INKM.supportTop(pgx(x - HALF_W), pgx(x - 1), pgy(y) - 1.5, pgy(y) + 3) !== null && INKM.supportTop(pgx(x + 1), pgx(x + HALF_W), pgy(y) - 1.5, pgy(y) + 3) !== null;   // room for a foot on either side
  for (let i = 0; i < 16; i++) { if (top >= y - (i ? R : HANG)) return H.length ? H : null; let v = i ? ink(y - ARMLEN * 1.1, y - CFG.size * 0.12) ?? ink(y - R, y - ARMLEN * 1.1) : ink(y - UP, y - CFG.size * 0.55);
    if (v == null) { if (!i || !both(y)) return null; H[0].perch = 1; if (top >= y - UP) return H; v = ink(y - UP, y - R); if (v == null) return null; }   // nothing within an arm's reach of this one: up onto it with his feet, and on from there (the envelope under the name: 12-26)
    y = v - scrollY + O.y; if (y <= top + CFG.size * 0.06) return H.length ? H : null; H.unshift({ y, x1: x - HALF_W * 2, x2: x + HALF_W * 2, el: f.el, text: true, rung: 1, elTop: et }); } return null; }
// where he stands on g to reach up at x: right under it, or (up) beside it as far as his arms allow, where he covers no word
function under(g, x, up) { for (let d = 0; d <= (up ? NEAR * 0.8 : 0); d += CFG.size * 0.05) for (const q of d ? [x - d, x + d] : [Math.max(g.x1 + HALF_W, Math.min(g.x2 - HALF_W, x))]) if ((!d || onFloor(g, q)) && inkFloorOK(g, q) && clear(q, g.y, CFG.size + 4)) return q; return null; }
function wallWay(f, g, up) {   // close: within reach of his arms, but over the end of it (a label beside the name's last letter): no spot from which it is straight above him. What he found is kept by where the two lie: every look at the page makes new ledges of the same lines
  if (!f || !g || f.ground || f.screen || g.screen || f.fr || g.fr || g.y - f.y > CFG.size * 5) return null; const close = up && g.y - f.y <= UP; if (close ? g.y - f.y < CFG.size * 0.2 || Math.min(f.x2, g.x2) - Math.max(f.x1, g.x1) > 2 * HALF_W : g.y - f.y <= (up ? UP : DOWN)) return null; const key = [up ? 1 : 0, f.y, f.x1, f.x2, g.y, g.x1, g.x2].map(Math.round).join(), o = wallMemo.get(key); if (o && t - o.t < (o.w ? 6 : 30)) return o.w && Object.assign(o.w, { f, g }); if (wallJobs.t !== t) { wallJobs.t = t; wallJobs.n = 0; } if (wallJobs.n > 160) return o && o.w ? Object.assign(o.w, { f, g }) : null;
  const m1 = HALF_W * (up ? 0.7 : 1), m2 = up ? HALF_W - NEAR * 0.8 : HALF_W, on = (q, x) => Math.max(q.x1 + HALF_W, Math.min(q.x2 - HALF_W, x));   // going up his hands may be at the very end of the ledge over him, his feet half a step beside that
  const a = Math.max(f.x1 + m1, g.x1 + m2, O.x + HALF_W), b = Math.min(f.x2 - m1, g.x2 - m2, O.x + innerWidth - HALF_W), L = floors.filter(q => q !== f && q !== g && !q.ground && !q.screen && !q.fr && q.y > f.y + 4 && q.y < g.y - 4); let w = null;
  const near = Math.max(0, Math.min(24, Math.round((st.x - a) / Math.max(1, b - a) * 24)));   // from where he is outwards, the first place that will do; and only so much looking in one picture: the rest of the ledges wait for the next one
  for (let i = 0; i <= 48 && b > a && !w; i++) { const k = near + (i & 1 ? (i + 1) >> 1 : -(i >> 1)); if (k < 0 || k > 24) continue; const x = a + (b - a) * k / 24; wallJobs.n++; if (!(f.runs ? standInk(f, x) : inkFloorOK(f, x)) || (!ALT && !holds({ f, hx: x })) || !grips(f, x)) continue; const xt = on(f, x), xb = under(g, x, up); if (xb == null || !clear(xt, footY(f, xt), CFG.size + 4) || (up && f.runs && !standInk(f, xt))) continue;
    const H = []; let y = footY(f, x), ok = false; for (let i = 0; i < 9; i++) { if (footY(g, xb) - y <= (up ? UP : DOWN)) { ok = H.length > 0 || close; break; } let n = null, ny = 0; for (const q of L) { if (x < q.x1 + 5 || x > q.x2 - 5) continue; const qy = footY(q, x); if (qy > y + CFG.size * 0.1 && qy <= y + Math.min(SHOULDER_H * 0.98, ARMLEN * 1.94) && qy > ny && grips(q, x)) { n = q; ny = qy; } } if (!n) break; H.push(n); y = ny; }
    if (ok) w = { f, g, x, xb, xt, H }; else if (k % 3 === 0 && !close) { wallJobs.n += 3; const q = rungs(f, g, x, footY(g, xb)); if (q) w = { f, g, x, xb, xt, H: q }; } }
  if (wallMemo.size > 600) wallMemo.clear(); wallMemo.set(key, { t, w }); return w; }
if (DEBUG) ENV.__ways = () => floors.filter(q => st.floor && q !== st.floor && !q.ground && Math.abs(q.y - st.floor.y) > CFG.size * 0.6).map(q => { const f = st.floor, up = q.y < f.y, [u, v] = up ? [q, f] : [f, q], w = wallWay(u, v, up ? 1 : 0), W = {}; const m1 = HALF_W * (up ? 0.7 : 1), m2 = up ? HALF_W - NEAR * 0.8 : HALF_W, on = (q, x) => Math.max(q.x1 + HALF_W, Math.min(q.x2 - HALF_W, x)), a = Math.max(u.x1 + m1, v.x1 + m2, O.x + HALF_W), b = Math.min(u.x2 - m1, v.x2 - m2, O.x + innerWidth - HALF_W); if (!w && b > a) for (let k = 0; k <= 36; k += 3) { const x = a + (b - a) * k / 36, xb = under(v, x, up) ?? on(v, x), xt = on(u, x), no = !(u.runs ? standInk(u, x) : inkFloorOK(u, x)) ? 'no footing above' : !ALT && !holds({ f: u, hx: x }) ? 'no hold above' : !grips(u, x) ? 'no grip above' : !inkFloorOK(v, xb) ? 'no footing below' : !clear(xt, footY(u, xt), CFG.size + 4) ? 'no room above' : up && u.runs && !standInk(u, xt) ? 'no footing where he comes up' : !clear(xb, v.y, CFG.size + 4) ? 'no room below' : !rungs(u, v, x, footY(v, xb)) ? 'no holds' : 'ok'; W[no] = (W[no] || 0) + 1; }
  return [Math.round(q.y), Math.round(q.x1), Math.round(q.x2), 'bodies ' + ((q.y - f.y) / CFG.size).toFixed(2), w ? 'x ' + Math.round(w.x) + ' holds ' + w.H.map(h => (h.rung ? 'r' : 'l') + Math.round(h.y)).join(' ') : JSON.stringify(W)].join(' | '); }), ENV.__goThere = (f, x) => { if (st.beh) behEnd(false); gest = null; st.pendGest = null; st.idleUntil = t; const g = floors.find(q => q.el === f.el && Math.abs(q.y - f.y) < 6 && q.x2 > f.x1 && q.x1 < f.x2); return !!g && toPlace({ f: g, x, z: 0 }, { speed: 1, durK: 1, amp: 1 }); };   // debug (force.py): which ledges he has a way to over what is drawn, or why not; and off he goes to one
// somebody hangs on that stretch already, or stands where he would come out: one at a time (12-26: one climbed up through another on his way down)
const wallBusy = (w, up) => { const C = CT(), X = pageX(w.x), k = scrollY - O.y, a = footY(w.f, w.x) + k, b = footY(w.g, w.x) + k; return !!C && ['hugo', 'void', 'ricky', 'zion'].some(id => { const o = id !== WHO && C.get(id); return o && !o.held && Math.abs(o.x - X) < FOOTR + o.r + 2 && (up ? o.y > a - CFG.size * 0.4 && o.y < b - CFG.size * 0.3 : o.y > a + CFG.size * 0.3 && o.y < b + CFG.size * 0.4); }); };
function goWall(w, up) { if (wallBusy(w, up)) { giveUp('someone is there'); st.mode = 'idle'; st.amt = 0; st.idleUntil = t + jitterT(0.5, 0.4); return; } gest = null; st.mode = up ? 'prep' : 'climb'; st.amt = 0; st.x = up ? w.xb : w.x; st.edgeAt = 0; (st.lowLog || (st.lowLog = [])).push({ t: +t.toFixed(2), ev: up ? 'wall up' : 'wall down', x: Math.round(w.x), n: w.H.length }); if (st.lowLog.length > 30) st.lowLog.shift();
  if (up && !w.H.length) { st.prep = { f: w.f, dh: st.y - w.f.y, until: t + 0.2 + Math.random() * 0.14, climb: true, over: w.xt, hx: w.x }; return; }
  if (up) { const q = w.H[w.H.length - 1]; st.prep = { f: q, dh: st.y - q.y, until: t + 0.2 + Math.random() * 0.14, climb: true, over: w.x, hx: w.x, wall: w }; return; }
  st.floor = null; st.climb = { f: w.f, g: w.g, low: 'turn', wall: w.H.slice(), t0: t, hx: w.x, x0: w.x, xTo: null, y0: footY(w.f, w.x), v: 0, look: Math.random() < 0.5 ? -1 : 1, rest: 0.2 + 0.35 * Math.random() }; }
// one step of the way over the lines: his body goes at an even pace, each hand takes the next line when its arm is stretched (down) or has pulled him up to it (up), one after the other
function wallStep(C, dt) {
  const up = C.low === 'wallup', en = 1 - tiredK(), X = C.hx, L = [C.F, ...C.W], y = q => footY(q, X), H = C.hands; for (const q of L) if (!refloor(q) || (!grips(q, X) && performance.now() - scrolledAt > 400)) { letGo(); return; }
  const c = q => (st.y - y(q) - SHOULDER_H) / ARMLEN, busy = H.L.k < 1 || H.R.k < 1; for (const h of [H.L, H.R]) h.k = Math.min(1, h.k + dt / (0.26 - 0.06 * en));
  if (!busy) { const [a, b] = c(H.L.q) * (up ? -1 : 1) > c(H.R.q) * (up ? -1 : 1) ? ['L', 'R'] : ['R', 'L']; for (const s of [a, b]) { const i = L.indexOf(H[s].q), n = L[i + (up ? -1 : 1)]; if (n && (up ? c(H[s].q) < 0.3 && c(n) < 0.96 - Math.min(0, C.v) * (0.26 - 0.06 * en) * 0.6 / ARMLEN : c(H[s].q) > 0.8 && c(n) > -1.02)) { Object.assign(H[s], { from: H[s].q, q: n, k: 0 }); break; } } }
  const last = up ? C.F : L[L.length - 1], end = y(last) + HANG, vm = CFG.size * (0.75 + 0.35 * en) * (busy ? 0.55 : 1) * (up ? 0.85 : 1); let hold = up ? Math.max(...[H.L, H.R].map(h => y(h.q) + SHOULDER_H - ARMLEN)) : Math.min(...[H.L, H.R].map(h => y(h.q) + HANG));
  if (Math.abs(st.y - (C.was ?? -1e9)) > 2 || busy) { C.was = st.y; C.still = 0; } else if ((C.still = (C.still || 0) + dt) > 1.2) { (st.climbLog || (st.climbLog = [])).push({ t, why: 'no way on over the lines', up }); if (!C.turned) { C.turned = true; C.still = 0; C.v = 0; C.low = up ? 'walldown' : 'wallup'; return; }   // back the way he came
    C.f = H.L.q; C.low = 'hang'; C.wall = null; C.grip = true; C.t0 = t; C.dip = 0; C.back = C.f.rung || !(footY(C.g || C.F, X) - y(C.f) <= DOWN && !up); C.g = up || C.f.rung ? null : C.g; return; }   // never hangs there for good
  if (H.L.k >= 1 && H.R.k >= 1 && H.L.q === H.R.q) { const q = H.L.q, i = L.indexOf(q), n = L[i + 1];
    if (up && q.perch && i > 0 && c(q) < 0.35) { st.climb = { f: q, t0: t - 0.2, T1: 0, hx: X, x0: X, y0: st.y, xTo: null, hang: 0, pull: 0.9, next: { f: C.F, g: C.g, x: X, H: C.W.slice(0, i - 1) } }; return; }   // onto that line with his feet
    if (!up && n && n.perch && st.y >= y(n) - 1.5) { st.y = y(n); st.climb = { f: n, g: C.g, low: 'down', wall: C.W.slice(i + 1), t0: t, hx: X, x0: X, xTo: null, y0: y(n), v: 0, look: C.look || 1, rest: 0.2 }; return; } }   // his feet are on it: down on a knee, his hands where his feet were; the last hand's breadth down to it he lets go
  C.v += ((up ? -vm : vm) - C.v) * Math.min(1, dt * 9); st.y += C.v * dt; if (!up) { const i = L.indexOf(H.L.q), n = L[i + 1]; if (n && n.perch) { st.y = Math.min(st.y, y(n)); if (H.L.q === H.R.q && y(n) - y(H.L.q) - HANG < CFG.size * 0.27) hold = Math.max(hold, y(n)); } } if (up) st.y = Math.max(st.y, hold, end); else st.y = Math.min(st.y, hold, Math.max(hold, end)); st.x = X; C.ph = 'wall'; C.f = H.L.q === H.R.q ? H.L.q : y(H.L.q) < y(H.R.q) ? H.L.q : H.R.q; C.top = y(C.f);
  if (H.L.q === last && H.R.q === last && H.L.k >= 1 && H.R.k >= 1 && Math.abs(st.y - end) < 1.5) { if (up) st.climb = { f: C.F, t0: t, T1: 0, hx: X, x0: X, y0: end, xTo: Math.max(C.F.x1 + HALF_W, Math.min(C.F.x2 - HALF_W, X)), hang: 0.12, pull: 0.85 + 0.3 * (1 - en) }; else { C.f = last; C.low = 'hang'; C.wall = null; C.grip = true; C.t0 = t; C.dip = 0.1; } } }
// His footing gives way with ink right beside him: his hands catch the edge as he goes down past it, he hangs, and pulls himself up where there is room
// The same act on the same place, again and again, is a machine (12-25: he caught the edge, pulled himself up and slipped again, every 2 s for 40 s; the owner: "keep spam jumping and looping"): what he
// did here in the last 20 s he knows, and does something else
const DID = [], did = (a, x = st.x, y = st.y) => { DID.push({ a, t, x, y }); if (DID.length > 60) DID.shift(); }, often = (a, n = 2, s = 21) => DID.filter(q => q.a === a && t - q.t < s && Math.abs(q.x - st.x) <= 44 && Math.abs(q.y - st.y) <= 44).length >= n;
function catchEdge(f, must) { if (!f || f.ground || f.screen || f.fr || !must && (t - (st.catchT ?? -99) < 11 || often('catch', 1, 40))) return false; let hx = null;
  for (let d = 0; d <= CFG.size * (must ? 0.95 : 0.55) && hx == null; d += 2) for (const x of d ? [st.x - d, st.x + d] : [st.x]) if (x > f.x1 + HALF_W * 0.5 && x < f.x2 - HALF_W * 0.5 && onFloor(f, x) && holds({ f, hx: x })) { hx = x; break; }
  if (hx == null) return false; const y = footY(f, hx), g = landingBelow(hx, y + 2); if (g && footY(g, hx) - y < HANG) return false;   // the next ledge is nearer than his arms are long: he simply lands on it
  st.catchT = t; did('catch'); if (st.beh) behEnd(false); gest = null; st.goal = null;   // whatever he was at: his hands are needed now
  st.mode = 'climb'; st.floor = null; st.air = false; st.hop = false; st.amt = 0; st.vx = st.vy = 0; st.route = null; st.climb = { f, g: null, low: 'catch', t0: t, hx, x0: st.x, xTo: null, y0: st.y, v: 0, look: 1, rest: 0.35 + 0.4 * Math.random() }; (st.lowLog || (st.lowLog = [])).push({ t: +t.toFixed(2), ev: 'catch', x: Math.round(hx) }); return true; }
const dropTo = (x, y) => dropTo0(x, y) || (phone() ? dropTo0(x + st.dir * HALF_W * 2, y) : null);   // ALT on phones: the ledge under a box's side starts a step past its edge (his push-off carries him there)
const dropTo0 = (x, y) => { const g = st.goal && st.goal.f, f = g && g.screen && g.y > y + 4 ? g : landingBelow(x, y), ok = f && (!f.screen || f === g) && !(f.ground && f.y - y > innerHeight * 0.8) && f.y <= O.y + innerHeight - 10 && footY(f, x) - st.y <= STEP; st.dropF = ok ? f : null; return ok ? f : null; };
function landingBelow(x, y) {   // nearest floor under (x, y), however far down: gravity skips no ledge
  let best = null;
  // The bottom of the page always catches him, words or not; otherwise he fell straight through it and out of the world.
  // Phones: not behind words (Read less: the monitor and its caption sit on it); past it he falls out of the world and is born again in view.
  const fell = st.inkFell && t - st.inkFell.t < 1.5 && Math.abs(st.inkFell.x - x) < CFG.size * 0.6 ? st.inkFell.f : null;   // the ledge he just fell through (no ink under him there) does not catch him again
  // A line of letters is as high as the letter under him, not as its tallest: measured by the line's own height, whoever had passed that height without having reached the letters yet
  // was no longer caught by them, and fell through the name to the bottom of the screen (let go above it, or stepping off the ink: 12-24).
  let by = 0; for (const f of (st.z < 0 ? allFloors : floors)) { if (f === fell || f.y <= y + 2 && !f.runs || !onFloor(f, x)) continue; const fy = f.runs ? footY(f, x) : f.y; if (fy > y + 2 && (!best || fy < by) && (f.ground || f === st.dropF || here(f, x)) && inkFloorOK(f, x)) { best = f; by = fy; } }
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
// Where his hook can hold near x (owner 12-25: only drawn ink is solid, for his hook as well; it hung 12 px above the view on nothing, and in the open once one scrolled): something one sees in the top bar
// (a letter, the switch's edge: the bar goes with the view, he with it), else a line or a letter of the page above the view. Nothing there: no rope, he takes another way
let navPts = [], navAt = -9;
const hookAt = (x, tol = CFG.size * 0.3) => { if (t - navAt > 0.7) { navAt = t; navPts = window.__castPH && window.__castPH.hooks ? window.__castPH.hooks() : []; }
  let b = null, bd = tol; for (const q of navPts) { const d = Math.abs(q.x + O.x - x); if (d < bd) { bd = d; b = { x: q.x + O.x, y: q.y + O.y, el: q.el, fixed: true }; } } if (b) return b;
  const top = O.y + (barInk ? barInk.h : 0); for (const f of allFloors) if (f.el && !f.ground && !f.screen && !f.fr && !f.section && f.support !== false && f.y < top - 10 && f.y > O.y - innerHeight * 1.2 && x > f.x1 + 4 && x < f.x2 - 4 && (!b || f.y > b.y) && (!INKM || INKM.supportTop(pgx(x - 2.5), pgx(x + 2.5), pgy(footY(f, x)) - 1.5, pgy(footY(f, x)) + 2) !== null)) b = { x, y: footY(f, x), el: f.el, fixed: false };
  return b; };
// Every place in the view that holds him has a way to it (12-25: at 1320 fourteen of 124 views had a place and no way in; he stayed away for as long as one looked). WIDE: asked a second time, nothing else is left: right up
// to the bar and right down to the lower edge, and room for himself is room enough. DRY: is there one at all? Asked before he goes out over the bar.
let DRY = false, WIDE = false;
const barH = () => barInk ? barInk.h : 0, roomIn = (f, x) => WIDE ? here(f, x, CFG.size, 0) : comeIn(f, x);
function climbDown() {   // a ledge in view whose end is a card's side with a clear line down to it from the top edge
  if (ALT && O.y < 0) return false;   // the top of his realm is in view: nothing above it to come down from
  const c = [], R = !ALT && ENV.__pack && ENV.__pack.rope; let h = null; if (!ALT && !R) return false;   // Hugo: the rope is what he holds coming down; no pack yet, no climb (never hand over hand on air)
  for (const f of floors) if (!f.ground && !f.screen && f.y > O.y + (WIDE ? barH() + CFG.size * 1.08 : CFG.size * 1.6) && f.y < O.y + (WIDE ? innerHeight - 8 : innerHeight * 0.75) && f.x2 - f.x1 > 2 * HALF_W + 24)
    for (const x of [f.x1 + HALF_W, f.x2 - HALF_W]) if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && !crossesCard(x, O.y - CFG.size, f.y - CFG.size * 1.1) && firm(f, x) && roomIn(f, x) && (ALT || (h = hookAt(x)))) c.push({ f, x, h });
  if (!c.length && R) for (const free of [true, false]) {   // no ledge end with a clear line: on a rope any spot he can stand on will do (first clear of the cards, else hanging in front of one)
    for (const f of floors) if (!f.ground && !f.screen && f.y > O.y + (WIDE ? barH() + CFG.size * 1.08 : CFG.size * 1.6) && f.y < O.y + (WIDE ? innerHeight - 8 : innerHeight * 0.85) && f.x2 - f.x1 > 2 * HALF_W)
      for (let x = f.x1 + HALF_W; x <= f.x2 - HALF_W; x += WIDE ? 6 : HALF_W) if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && !(free && crossesCard(x, O.y - CFG.size, f.y - CFG.size * 1.1)) && firm(f, x) && roomIn(f, x) && (h = hookAt(x))) c.push({ f, x, h });
    if (c.length) break; }
  if (!c.length && R && simple()) { const fs = { y: O.y + innerHeight - 30, x1: 0, x2: docW(), el: document.body, screen: true, support: true };   // a view with no ledge he fits on at all: he stays on the rope, in the view for as long as the visitor is (the screen's edge is no ink: he went down to it, fell through and came down again and again)
    for (const free of [true, false]) { for (let x = O.x + HALF_W * 3; x < O.x + innerWidth - HALF_W * 3; x += HALF_W * 2) if (!(free && crossesCard(x, O.y - CFG.size, fs.y)) && (h = hookAt(x))) c.push({ f: fs, x, h }); if (c.length) break; } }
  if (R && c.length) { const top = O.y + (barInk ? barInk.h : 0) + 4, open = q => { const y = q.f.screen ? O.y + innerHeight * 0.58 - 30 : footY(q.f, q.x); return clear(q.x, y, y - top, 0) ? 2 : clear(q.x, y, CFG.size * 1.05, 0) ? 1 : 0; }, m = Math.max(...c.map(q => (q.o = open(q)))); for (let i = c.length; i--;) if (c[i].o < m) c.splice(i, 1); }   // with nothing written between him and the top edge, for the line and for him; else at least where he comes to be
  { const k1 = c.filter(q => q.f.screen || !worn(q.f.y, q.x)), k = k1.length ? k1 : c.filter(q => !worn(q.f.y, q.x, 2)); c.length = 0; c.push(...k); }
  if (!c.length) return false; if (DRY) return true;
  const p = c[(Math.random() * c.length) | 0];
  st.goal = null; st.route = null; st.floor = null; st.air = false; st.hop = false; st.vx = 0; st.vy = 0; st.dropF = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.x = p.x; st.dir = p.x < O.x + innerWidth / 2 ? 1 : -1; st.lostN = (st.lostN || 0) + 1;
  st.mode = 'climb'; st.climb = { f: p.f, t0: t, down: true, y0: O.y - CFG.size * 0.2, yTo: p.f.y - CFG.size * 0.9, x0: p.x, xTo: null, hang: !!p.f.screen, hk: p.h };   // feet first, in over the top edge
  if (R && R.start(p.h, { hang: st.climb.hang })) { st.climb.rope = true; st.climb.y0 = ropeTop(); st.climb.k = -R.lead; }   // down a rope out of his pack (rope.js), all the way onto the ledge (the old card-side variant kept the side 2 half widths off: his hands held black space)
  (st.downLog || (st.downLog = [])).push({ t, edge: false, rope: !!st.climb.rope });
  return true;
}
const openSide = (f, d) => { const e = d < 0 ? Math.max(O.x, f.x1) : Math.min(O.x + innerWidth, f.x2); for (let k = 0; k < CFG.size * 2.4; k += CFG.size * 0.2) if (bodyAt(e - d * k, footY(f, Math.max(f.x1, Math.min(f.x2, e - d * k))), 1)) return false; return true; };   // nobody in the way for the first steps
function walkInSide() {   // a ledge in view that reaches the screen's side: in from that side, as at birth
  if (ALT && (O.x < -1 || O.x + innerWidth > docW() + 1)) return false;   // his realm does not reach the screen's sides
  const c = []; for (const f of floors) if (f.y > O.y + CFG.size && f.y < O.y + innerHeight * (ALT ? 1 : 0.86) - 10 && !(f.ground && !simple()) && (f.x1 <= O.x + 40 || f.x2 >= O.x + innerWidth - 40) && f.x2 - f.x1 > 160)
    for (let i = 1; i < 12; i++) { const x = f.x1 + (f.x2 - f.x1) * i / 12; if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && roomIn(f, x)) c.push({ f, x }); }
  for (let i = c.length; i--;) if (!openSide(c[i].f, c[i].x < O.x + innerWidth / 2 ? -1 : 1)) c.splice(i, 1);
  const kk = fresh(c); if (!kk.length) return false;
  let tgt = kk[(Math.random() * kk.length) | 0];
  if (!ALT) {   // the ledge nearest the middle of the view, a few steps in, with ink all the way from the screen's side (a gap no wider than he is)
    const far = q => Math.abs(q.f.y - O.y - innerHeight * 0.5) / innerHeight + 0.7 * Math.min(q.x - O.x, O.x + innerWidth - q.x) / innerWidth, along = q => { const d = q.x < O.x + innerWidth / 2 ? -1 : 1, e = d < 0 ? O.x : O.x + innerWidth; for (let x = q.x; (e - x) * d > HALF_W * 3; x += d * HALF_W) if (!inkFloorOK(q.f, x)) return false; return firm(q.f, q.x); };
    tgt = kk.sort((a, b) => far(a) - far(b)).find(along); if (!tgt) return false; }
  if (DRY) return true;
  did('in', tgt.x, tgt.f.y);
  const side = tgt.x < O.x + innerWidth / 2 ? -1 : 1, x0 = side < 0 ? O.x - HALF_W * 1.6 : O.x + innerWidth + HALF_W * 1.6;
  st.goal = null; st.route = null; st.air = false; st.hop = false; st.vx = 0; st.vy = 0; st.dropF = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.lostN = (st.lostN || 0) + 1;
  st.enter = { f: tgt.f, x: tgt.x, x0, t0: t, dur: 1.2 + Math.random() * 0.3, sit: false, again: true };   // a return, not a birth: no ENTERED cue for the dove
  st.floor = tgt.f; st.x = x0; st.y = footY(tgt.f, tgt.x); st.dir = -side; st.mode = 'walk'; st.amt = 0;
  return true;
}
// No ledge reaches the screen's side, but there is footing within a good running jump of it (four and a half of his heights, as far as people jump): he comes in from beyond the edge with one.
function leapIn() {
  const now = performance.now(); if (now - scrolledAt < 700 && !DRY) return false; if (now - scanAt > 80 && !DRY) scan();   // the page has come to rest and is measured as it is now: he lands on what is there
  const c = []; for (const f of floors) { if (f.ground || f.screen || f.fr || f.y < O.y + CFG.size * (WIDE ? 1.02 : 1.15) + barH() || f.y > O.y + (WIDE ? innerHeight - 8 : innerHeight * 0.9) || f.x2 - f.x1 < 2 * HALF_W + 8) continue;
    for (const side of [-1, 1]) { if (!openSide(f, side)) continue; const gap = Math.max(0, side < 0 ? f.x1 - O.x : O.x + innerWidth - f.x2), far = CFG.size * 4.5 - gap; let x = null; for (let d = HALF_W + 1.5 + (gap ? 0 : CFG.size * 0.5); d < far && x == null; d += 3) { const q = side < 0 ? Math.max(f.x1, O.x) + d : Math.min(f.x2, O.x + innerWidth) - d; if (q > f.x1 + HALF_W && q < f.x2 - HALF_W && onFloor(f, q) && firm(f, q) && clear(q, f.y, CFG.size + 4, 0) && roomIn(f, q) && !bodyAt(q, footY(f, q))) x = q; }
      if (x != null) c.push({ f, x, side, w: Math.abs(x - (side < 0 ? O.x : O.x + innerWidth)) / CFG.size + Math.abs(f.y - O.y - innerHeight * 0.45) / innerHeight * 3 }); } }
  const kk = fresh(c); if (!kk.length) return false; if (DRY) return true; const p = kk.sort((a, b) => a.w - b.w)[0], x0 = p.side < 0 ? O.x - HALF_W * 1.5 : O.x + innerWidth + HALF_W * 1.5, y = footY(p.f, p.x), D = Math.abs(p.x - x0), room = y - O.y - (barInk ? barInk.h : 0) - CFG.size * 1.05, up = Math.max(CFG.size * 0.16, Math.min(room, CFG.size * 0.3 + D * 0.16)), vy = Math.sqrt(2 * G * up);
  st.goal = null; st.route = null; st.floor = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.lostN = (st.lostN || 0) + 1; st.sitK = 0; st.climb = null; st.amt = 0;
  did('in', p.x, p.f.y); Object.assign(st, { air: true, hop: true, leap: 1, dropF: p.f, x: x0, y, vy: -vy, vx: (p.x - x0) * 0.3 / (1 - Math.exp(-0.3 * 2 * vy / G)), dir: -p.side, mode: 'walk' });   // (the air's drag counted in: he came down 61 to 64 px short and was set onto the line's end)
  return true;
}
// ---------- Hugo's way through the page ----------
// (owner, 26 Dec: "Hugo keeps spawning where I am in the site when I scroll instead of traveling there from where he is ... he's literally encapsulated in the site".) He has one place on the page, seen or unseen, and only his
// own moves change it. Where the visitor has come to rest and he is not, he sets out from where he is: along his ledge at a run to where his hook holds; down his rope onto a ledge that way, the one they look at if the line
// reaches it; or up: the hook thrown over a ledge above, hand over hand up the line, over the edge. So he comes in over the edge he really is beyond, in the middle of it, as late as the way is long. They scroll on: he goes on
// from there. They scroll back: there he is. The speeds are those of a person of his size (1.75 m to a body): 7 m/s down a fast rope, 3 m/s up one, 6 m/s at a run.
const SLIDE = CFG.size * 4, HAUL = CFG.size * 1.7, RUNS = CFG.size * 3.4, LONG = CFG.size * 22, ROPEUP = CFG.size * 10;
const drawnAt_ = (f, x) => !INKM || f.fr || INKM.supportTop(pgx(x - 2.5), pgx(x + 2.5), pgy(footY(f, x)) - 1.5, pgy(footY(f, x)) + 2) !== null;
const hooks = (f, x) => !f.ground && !f.screen && !f.section && f.support !== false && x > f.x1 + 4 && x < f.x2 - 4 && drawnAt_(f, x);   // his hook holds on what one sees, nothing else
const stands = (f, x) => onFloor(f, x) && x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && firm(f, x) && here(f, x, CFG.size, 0);
const hkAt = (f, x) => ({ x, y: footY(f, x), el: f.fr ? null : f.el, fixed: false });   // on the page, never on the bar that goes with the view
const beyond = () => faceIn() ? 0 : st.y - CFG.size * 0.5 < O.y + innerHeight * 0.5 ? -1 : 1;   // -1: he is above what they see, 1: below it
const bandTop = () => O.y + barH() + CFG.size * 1.12, bandEnd = () => O.y + innerHeight - Math.max(10, CFG.size * 0.14);
// One stage: from the ledge he is on (none: he hangs below the lower edge of another page) to the next one toward the visitor. s: beyond(). Null: no line from here
function pitch(s, all, at, loose) {   // loose: seen, but nowhere on his ledge do his hands hold: he goes down the line straight from where he stands
  const f0 = st.floor, y0 = f0 ? footY(f0, st.x) : st.y, T = bandTop(), E = bandEnd(), want = O.y + innerHeight * (s < 0 ? 0.62 : 0.5), L = [], W = st.way;
  for (const f of floors) { if (f === f0 || f.ground || f.screen || f.section || f.x2 - f.x1 < 2 * HALF_W + 4 || (W && W.been.some(q => q.el === f.el && Math.abs(q.y - f.y) < 6))) continue;
    const d = (y0 - f.y) * s; if (d < CFG.size * 0.3 || d > (s < 0 ? LONG : ROPEUP) * (all ? 1.5 : 1)) continue;
    L.push({ f, d, w: f.y >= T && f.y <= E ? Math.abs(f.y - want) / innerHeight : (s < 0 ? f.y < T : f.y > E) ? 2 + (1 - d / LONG) : 4 + d / LONG }); }   // into what they look at; else as near to it as the line goes; else past it (nothing there to stand on: he stops on the line and looks round)
  L.sort((a, b) => a.w - b.w);
  for (const { f, d } of L.slice(0, 16)) { const seen = f.y >= T && f.y <= E, A = f0 ? Math.max(f0.x1, O.x) + HALF_W : O.x + HALF_W, B = f0 ? Math.min(f0.x2, O.x + innerWidth) - HALF_W : O.x + innerWidth - HALF_W, a = Math.max(f.x1, O.x) + HALF_W, b = Math.min(f.x2, O.x + innerWidth) - HALF_W;
    const bad = x => (st.wayBad || []).some(q => t - q.t < 25 && Math.abs(q.y - f0.y) < 2 && (x - q.x) * q.s > CFG.size * 0.12), here0 = x => f0 && bad(x) ? false : (at == null || Math.abs(x - at) < CFG.size * 0.3) && !f0 || (at == null || Math.abs(x - at) < CFG.size * 0.3) && (s < 0 ? hooks(f0, x) && onFloor(f0, x) && (loose || !inView() || !!holds({ f: f0, hx: x })) : f0.ground || onFloor(f0, x) && inkFloorOK(f0, x)), there = x => stands(f, x) && (s < 0 || hooks(f, x)) && !(seen && bodyAt(x, footY(f, x), 1));
    const X = []; for (let x = Math.max(a, A), n = Math.min(b, B), q = Math.max(5, (n - x) / 28); x <= n; x += q) X.push(x); X.sort((p, q) => Math.abs(p - st.x) - Math.abs(q - st.x));
    for (const x of X) if (there(x) && here0(x)) return { f, x, hx: x, x0: x, s, d, hk: s < 0 ? hkAt(f0, x) : null };
    // no place one above the other: the line swings him over, a quarter of its length and one body at most (22 bodies of line made that five and a half: he sailed across the page, 12-26)
    const X1 = []; for (let x = a; x <= b; x += Math.max(6, (b - a) / 16)) X1.push(x); X1.sort((p, q) => Math.max(0, A - p, p - B) - Math.max(0, A - q, q - B));
    for (const x of X1) { const x0 = Math.max(A, Math.min(B, x)), off = Math.abs(x - x0); if (off > Math.min(d * 0.25, CFG.size)) break; if (off < 1 || !there(x)) continue; for (let k = 0; k < 8; k++) { const h = x0 + Math.sign(x0 - x) * k * 4; if (h >= A && h <= B && Math.abs(x - h) <= Math.min(d * 0.28, CFG.size) && here0(h)) return { f, x, hx: s < 0 ? h : x, x0: h, s, d, hk: s < 0 ? hkAt(f0, h) : null }; } }
  }
  return null; }
function lay() { if (st.relOrder) relEnd('interrupted'); if (st.beh) behEnd(false); if (gest) gest = null; Object.assign(st, { pendGest: null, goal: null, route: null, toView: false, prep: null, enter: null, dropF: null, amt: 0, hopL: null, hopY: 0, peek: false, z: 0, vx: 0, vy: 0 }); }
function setOut(s) {
  const R = ENV.__pack && ENV.__pack.rope; if (!R || !st.floor || st.floor.screen) return false; const f = st.floor, W = st.way ||= { t0: t, been: [], n: 0 };
  let p = (s < 0 && f.ground) ? null : pitch(s) || pitch(s, true) || (s < 0 && inView() ? pitch(s, false, null, true) : null); if (!p && W.been.length) { W.been.length = 0; p = pitch(s); } if (!p) { p = pitch(-s); if (p) p.back = true; }   // no line that way from here: by way of another ledge
  if (!p) { if (DEBUG) (st.noWay ||= []).push([+t.toFixed(1), Math.round(O.y), Math.round(st.y), s]); return false; }
  W.been.push({ el: f.el, y: f.y }); if (W.been.length > 12) W.been.shift(); W.n++; lay(); st.trip = { p, s: 'run', t0: t }; if (DEBUG) { (st.tripLog ||= []).push([+t.toFixed(1), s, Math.round(st.x), Math.round(st.y), Math.round(p.x), Math.round(p.f.y), Math.round(O.y), p.back ? 'back' : '']); if (st.tripLog.length > 200) st.tripLog.shift(); }
  return true; }
// Every picture: does he have to set out?
function follow(now) {
  if (!st.bornOnce || st.held || st.dead || st.dazed || st.standIn || st.relay || st.trip || st.air || st.enter || !st.floor || ['prep', 'climb'].includes(st.mode)) return;
  const s = beyond(); if (!s) { st.way = null; st.viaT = null; return; }
  if (now - scrolledAt < 250 || t - (st.dogAt || 0) < 0.25) return; const off = s < 0 ? O.y + barH() - st.y : st.y - CFG.size - O.y - innerHeight;
  if (st.away < (off > innerHeight * 0.2 ? 0.2 : legsShow() ? 0.35 : 0.8)) return; st.dogAt = t;
  if (st.mode === 'sit' || (st.sitK || 0) > 0.04) { if (st.mode === 'sit') { lay(); st.mode = 'walk'; } return; }   // up first
  if (st.mode === 'crawl' || st.mode === 'lane') { lay(); st.mode = 'idle'; st.crawlK = 0; return; }
  // only just outside: with his hands and feet, by the ledges, where there is such a way
  if (off < CFG.size * 1.6) { if (st.viaT == null) { st.viaT = t; const p = pickPlace(), r = p && plan(p.f, p.x); if (r && r.length) { lay(); st.toView = true; st.route = r; if (nextLeg()) return; } st.viaT = -9; } if (t - st.viaT < 3 && (st.goal || (st.route && st.route.length))) return; }
  if (!setOut(s) && t - (st.lostTry || 0) > 1.5) { st.lostTry = t; scan(); } }
const onward = () => !simple() && performance.now() - scrolledAt > 250 && !!st.floor && !!beyond() && !inView() && setOut(beyond());
function fromEdge(C, x) {   // he hangs by his hands from C.f at x. true: he is on his way from there
  const s = beyond(), R = ENV.__pack && ENV.__pack.rope; if (!s || inView() || !R || simple() || performance.now() - scrolledAt < 250 || t < (C.edgeAt || 0)) return false; C.edgeAt = t + 0.5; const f = C.f; st.floor = f; const p = pitch(s, false, x); st.floor = null; if (!p || (s > 0 && p.d < HANG)) return false;
  (st.way ||= { t0: t, been: [], n: 0 }).been.push({ el: f.el, y: f.y }); if (DEBUG) (st.tripLog ||= []).push([+t.toFixed(1), s, Math.round(st.x), Math.round(st.y), Math.round(p.x), Math.round(p.f.y), Math.round(O.y), 'from the edge']);
  p.from = f; if (s < 0) { goDown(p); return true; } if (!R.start(hkAt(p.f, p.hx), { toss: true, hang: true })) return false; goRise(p); st.climb.base = null; return true; }
function tripStep(dt) {   // on his ledge, at the start of a stage. true: this picture's step is taken
  const T = st.trip, p = T.p, f = st.floor, R = ENV.__pack && ENV.__pack.rope, off = why => { if (T.s === 'throw' && R) R.drop(); st.trip = null; if (DEBUG) (st.offLog ||= []).push([+t.toFixed(2), why, T.s, Math.round(st.x), Math.round(p.x0)]); return false; };
  if (st.held || st.dead || st.air || !f || !R || !refloor(f) || !refloor(p.f) || t - T.t0 > 9) return off('gone');
  if (T.s === 'run' && faceIn() && st.y - CFG.size * 0.82 > O.y + barH() && st.y - CFG.size * 0.75 < O.y + innerHeight) return off('seen');   // well in, not only his brow (it came up at every step under the bar: off, still, off again, for minutes)
  if (T.s === 'run') { const d = p.x0 - st.x;
    if (Math.abs(d) > (inView() ? CFG.size * 0.08 : 1)) { if (Math.abs(d) < (T.near ?? 1e9) - 3) { T.near = Math.abs(d); T.nt = t; }
      const under = inView() && st.y - CFG.size * 0.9 < O.y + barH();   // his head behind the bar, only his legs show: to the walking code the bar is a wall he stands in, no step got past it (he stood there for minutes)
      if (inView() && !under) { if (t - (T.nt ?? T.t0) > 1.6) { (st.wayBad ||= []).push({ x: st.x, s: Math.sign(d), y: f.y, t }); if (st.wayBad.length > 6) st.wayBad.shift(); if (st.way) st.way.been.length = 0; st.viaT = null; st.goal = null; if (DEBUG) (st.tripLog ||= []).push([+t.toFixed(1), 'no way along the ledge', Math.round(st.x), Math.round(p.x0)]); return off('no way'); }
        if (!st.goal) { st.toView = false; goTo(f, p.x0, { trip: 1, tol: CFG.size * 0.06, onInk: 1 }); } st.spdK = 2; return false; }   // some of him shows: on his feet
      const v = T.v = Math.min(under ? walkSpeed() * 1.5 : RUNS, (T.v || 0) + RUNS * 3 * dt, Math.abs(d) * 6 + CFG.size * 0.4); st.goal = null; if (under) { st.amt = Math.min(1, (st.amt || 0) + dt * 5); st.mv = Math.min(Math.abs(d), v * dt); st.slideDir = Math.sign(d); } st.mode = 'walk'; st.dir = Math.sign(d); st.x += st.dir * Math.min(Math.abs(d), v * dt); st.ph += dt * sty.cadence * 1.8; onY(f, dt); return true; }
    st.goal = null; st.route = null; st.spdK = 1; st.mode = 'idle'; st.amt = 0;
    if (p.s < 0) { st.trip = null; if (inView() && holds({ f, hx: st.x })) { goLow({ f, g: null, x: st.x }); st.climb.next = p; } else goDown(p); return true; }
    if (p.d <= HANG * 1.06 && Math.abs(p.hx - st.x) < CFG.size * 0.3) { const y0 = drawnY(), x0 = st.x; lay(); st.trip = null; st.floor = null; st.mode = 'climb'; st.climb = { f: p.f, t0: t, hx: p.hx, x0, y0, xTo: null, hang: 0.1, pull: 0.7 + 0.3 * tiredK() }; return true; }   // he reaches the edge from here
    T.s = 'throw'; if (!R.start(hkAt(p.f, p.hx), { toss: true, hang: true })) return off('no throw'); }
  st.mode = 'idle'; st.idleUntil = t + 1; st.dir = Math.sign(p.hx - st.x) || st.dir; onY(f, dt); if (!R.out) return off('line lost'); if (R.caught) goRise(p); return true; }
const onY = (f, dt) => { const y = footY(f, st.x), m = CFG.size * 2.5 * dt; st.y += Math.max(-m, Math.min(m, y - st.y)); };
const drawnY = () => { st.y += st.mode === 'climb' ? 0 : st.rise || 0; st.rise = 0; return st.y; };   // a way begins where he is seen: the last px of a step onto a letter included
function goDown(p) { const R = ENV.__pack.rope, y = drawnY(); p.from ||= st.floor || (st.climb && st.climb.f); lay(); st.floor = null; st.mode = 'climb'; st.air = false; st.dir = p.hx < O.x + innerWidth / 2 ? 1 : -1;
  st.climb = { f: p.f, t0: t, down: true, rope: true, trip: 1, y0: y, yTo: footY(p.f, p.x), x0: p.x, xTo: null, hang: false, hk: p.hk, k: -0.25, sx: 1, from: p.from, fx: p.hx }; if (!R.start(p.hk, { lead: 0.25 })) { st.climb = null; st.air = true; } }
function goRise(p) { const base = st.floor, bx = st.x; drawnY(); lay(); st.trip = null; st.floor = null; st.mode = 'climb'; st.air = false; st.climb = { f: p.f, t0: t, rise: true, rope: true, trip: 1, hang: true, goal: p.f, hx: p.x, x0: p.x, y0: st.y, v: 0, ph: 'hang', u: 0.4, toss: true, base: base && !base.ground ? base : null, bx }; }
function riseStep(C, dt) {   // hand over hand up his line, his legs round it, and over the edge it hangs from
  const R = ENV.__pack && ENV.__pack.rope; if (!R || !R.out || !refloor(C.f)) { letGo(); return; } C.ph = 'hang'; C.holds = 'rope';
  if (C.toss && !R.caught) { if (t - C.t0 > 4) letGo(); return; }
  if (ropeSees(C)) return;
  const top = C.top = footY(C.f, C.hx), hangY = top + HANG, rem = st.y - hangY, ph = (q => q - Math.floor(q))(-st.y / (CFG.size * 0.42)), vt = -Math.min((inView() ? CFG.size * 1.35 : HAUL) * (ph < 0.62 ? 1.25 : 0.72), Math.max(0, rem) * 7 + CFG.size * 0.5); C.v += (vt - C.v) * Math.min(1, dt * 14); if (rem > 0) st.y = Math.max(hangY, st.y - HAUL * 1.4 * dt, st.y + C.v * dt);
  const k = Math.max(0, Math.min(1, rem / (CFG.size * 0.8))), x = (R.hx ?? C.hx) - ropeFace() * ROPE_OFF * k, m = CFG.size * 2 * dt; st.x += Math.max(-m, Math.min(m, (k < 1 ? x * k + C.hx * (1 - k) : x) - st.x));
  if (rem < -4) { Object.assign(C, { rise: false, down: true, hang: false, v: 0, x0: C.hx, yTo: footY(C.f, C.hx), k: 1, vc: C.vc || 230, bz: C.bz || CFG.size * 0.5, vmin: C.vmin || 60, sx: 1, calm: false, hold: 0, from: null }); return; }   // the ledge lies below him: down to it, never set there
  if (rem > 1 || Math.abs(st.x - C.hx) > 3) return;
  if (R.free !== undefined && fromEdge(C, C.hx)) return;
  if (bodyAt(C.hx, top, 1) && inView() && (C.waits = (C.waits || 0) + dt) < 4) return;
  st.climb = { f: C.f, t0: t, T1: 0, hx: C.hx, x0: C.hx, y0: hangY, xTo: null, hang: 0.08, pull: (inView() ? 0.9 : 0.6) + 0.3 * tiredK(), tie: true, trip: 1 }; }
// On the line, and the visitor has come to rest: a ledge they can see on his way is where he goes; nothing there to stand on: he stops in the picture and looks round, then goes on. true: another life has the line now
function ropeSees(C) {
  if (C.land || C.hang && !C.rise || performance.now() - scrolledAt < 300 || t < (C.see || 0)) return false; C.see = t + 0.25; const T = bandTop(), E = bandEnd(), fy = footY(C.f, C.rise ? C.hx : C.x0); if (fy >= T && fy <= E) return false;
  const side = beyond();
  if (C.rise ? side < 0 && C.base && C.trip !== 3 : side > 0 && C.from && refloor(C.from) && footY(C.from, C.fx) + HANG < st.y) {   // the visitor is behind him now: he turns round on the line, up again to where it is hooked, down again to where he came from
    if (C.rise) Object.assign(C, { rise: false, down: true, hang: false, v: 0, f: C.base, x0: C.bx, yTo: footY(C.base, C.bx), k: 1, vc: C.vc || 230 * (0.88 + 0.24 * Math.random()), bz: C.bz || CFG.size * 0.5, vmin: C.vmin || 60, sx: 1, wx: 0, calm: false, hold: 0, from: C.f, fx: C.hx }); else Object.assign(C, { rise: true, down: false, hang: true, v: 0, base: C.f, bx: C.x0, f: C.from, goal: C.from, hx: C.fx }); return false; }
  const s = C.rise ? 1 : -1, x = C.rise ? C.hx : C.fx ?? C.x0; let b = null;   // under his hook
  for (const f of floors) { if (f === C.f || f.ground || f.screen || f.section || f.y < T || f.y > E) continue; const d = (st.y - f.y) * s - (s > 0 ? HANG : 0); if (d < CFG.size * 0.15 || (f.y - fy) * s < 0) continue;   // never past the hook, nor past the end of the line
    if (stands(f, x) && !bodyAt(x, footY(f, x), 1) && (!b || d < b.d)) b = { f, d }; }
  if (b) { C.f = b.f; if (C.rise) C.goal = b.f; else C.x0 = x; C.calm = false; C.hold = 0; return false; }
  if (C.trip === 2 || !faceIn() || st.y < T + CFG.size * 0.3 || st.y > O.y + innerHeight * 0.72) return false;
  Object.assign(C, { goal: C.rise ? C.goal : null, rise: false, down: true, hang: true, hung: t, vy: null, go: false, x0: x, k: 1, v: Math.max(-HAUL, Math.min(SLIDE, C.v || 0)), vc: C.vc || 230 * (0.88 + 0.24 * Math.random()), bz: C.bz || CFG.size * 0.5, vmin: C.vmin || 60, sx: 1 }); return false; }
// Something he stood on or held is gone, and the next ledge is further down than one drops: his hook finds a hold above him and the line takes his weight. false: no more than a drop, or nothing to hold
function onLine(C) {   // the ledge he was going to is gone, his line is not: to another one on the way down it, or up it again
  const R = ENV.__pack && ENV.__pack.rope; if (!C || !C.rope || !C.trip || C.land || !R || !R.out) return false; let b = null;
  if (!C.rise) for (const f of floors) { if (f === C.f || f.ground || f.screen || f.section || f.y < st.y + 4 || f.y > C.yTo + CFG.size * 0.4) continue; for (let d = 0; d <= CFG.size * 0.6 && (!b || f.y < b.f.y); d += 6) for (const x of d ? [C.x0 - d, C.x0 + d] : [C.x0]) if (stands(f, x)) { b = { f, x }; break; } }
  if (b) { Object.assign(C, { f: b.f, x0: b.x, yTo: footY(b.f, b.x), calm: false, hold: 0, hang: false }); return true; }
  const g = C.rise ? C.base : C.from; if (!g || !refloor(g)) return false;
  if (C.rise) Object.assign(C, { rise: false, down: true, hang: false, v: 0, f: g, x0: C.bx, yTo: footY(g, C.bx), k: 1, vc: C.vc || 230, bz: C.bz || CFG.size * 0.5, vmin: C.vmin || 60, sx: 1, wx: 0, calm: false, hold: 0, from: null }); else if (footY(g, C.fx) + HANG < st.y) Object.assign(C, { rise: true, down: false, hang: true, v: 0, base: null, bx: C.x0, f: g, goal: g, hx: C.fx }); else return false;
  return true; }
function reHook(C, w = 1) {   // his hook on something drawn above him, the rest of the way as it was; right above him: from a hold further aside he would sail across the page
  const R = ENV.__pack && ENV.__pack.rope; let h = null; for (const f of floors) for (let d = 0; d <= CFG.size * w; d += 8) for (const x of d ? [st.x - d, st.x + d] : [st.x]) { const up = st.y - f.y; if (up < CFG.size * 0.95 || up > LONG || d > up * 0.5 / w || (h && d * 2 + up * 0.2 >= h.w) || !hooks(f, x)) continue; h = { f, x, w: d * 2 + up * 0.2 }; }
  if (!h || !R) return false; const hk = hkAt(h.f, h.x); if (!R.start(hk, { lead: 0, hang: !!C.hang, at: { x: st.x + ropeFace() * ROPE_OFF, y: st.y - CFG.size * 0.78 } })) return false;
  Object.assign(C, { hk, fx: h.x, from: C.trip ? h.f : null, wait: false, k: Math.max(C.k ?? 0, 0.01) }); if (DEBUG) (st.tripLog ||= []).push([+t.toFixed(1), 'other hold', Math.round(st.x), Math.round(st.y), Math.round(h.x), Math.round(h.f.y)]); return true; }
function catchLine(any) {
  const R = ENV.__pack && ENV.__pack.rope; if (!R) return false; const g = landingBelow(st.x, st.y + 2), far = g ? footY(g, st.x) - st.y : 1e9; if (!any && far < CFG.size * 1.4 && !(g && g.ground)) return false;
  // a line hangs straight down from its hook, and that is where it lets him down: the hold is taken with the ledge under it (12-26: a hold here, a ledge two bodies aside, and he crossed 321 px of nothing in 0.7 s)
  const H = [], under = (q, w) => { for (let d = 0; d <= CFG.size * w; d += 6) { let l = null; for (const x of d ? [q.x - d, q.x + d] : [q.x]) for (const f of floors) if (!f.ground && !f.screen && !f.section && f.y > st.y - CFG.size * 0.5 && f.y < st.y + LONG && (!l || f.y < l.f.y) && footY(f, x) > st.y + 4 && d < (f.y - q.y) * 0.3 && stands(f, x)) l = { f, x }; if (l) return l; } return null; };
  for (let d = 0; d <= CFG.size * 1.5 && H.length < 8; d += 8) for (const x of d ? [st.x - d, st.x + d] : [st.x]) { let h = null; for (const f of floors) { const y = f.y; if (y > st.y - CFG.size * 0.9 || y < st.y - ROPEUP || (h && y < h.f.y) || !hooks(f, x)) continue; h = { f, x }; } if (h && !H.some(q => q.f === h.f && Math.abs(q.x - x) < CFG.size * 0.3)) H.push(h); }
  let hk = null, l = null; for (const h of H) { const k = hkAt(h.f, h.x), q = k && under(k, 0.5); if (q) { hk = k; l = q; break; } } if (!hk && H.length) hk = hkAt(H[0].f, H[0].x); if (!hk && st.y - O.y < innerHeight && st.y > O.y) { const q = hookAt(st.x, innerWidth); if (q && Math.abs(q.x - st.x) < (st.y - q.y) * 0.5) hk = q; } if (!hk) return false;
  l ||= under(hk, 1);
  if (!l) return false; const v = st.air ? Math.max(0, st.vy) : 0; lay(); st.trip = null; st.floor = null; st.mode = 'climb'; st.air = false;
  st.climb = { f: l.f, t0: t, down: true, rope: true, trip: 1, y0: st.y, yTo: footY(l.f, l.x), x0: l.x, xTo: null, hang: false, hk, k: 0.01, v, sx: 1 }; if (!R.start(hk, { lead: 0, at: { x: st.x + ropeFace() * ROPE_OFF, y: st.y - CFG.size * 0.78 } })) { st.climb = null; return false; } if (DEBUG) (st.tripLog ||= []).push([+t.toFixed(1), 'caught', Math.round(st.x), Math.round(st.y)]); return true; }
// Scroll <-> Read less: another page under him, his ledge is gone. Beyond its lower end: he comes up over the lower edge; inside it: he hangs from his hook where he is, and goes on from there
function relaid() { if (ENV.__pack && ENV.__pack.rope) ENV.__pack.rope.drop(); lay(); Object.assign(st, { trip: null, floor: null, air: false, climb: null, mode: 'walk', sitK: 0, way: null }); st.relay = { t0: t, low: st.y > (simple() ? O.y + innerHeight : docH() - 20) }; st.jumpOK = t; relaidTry(); }
function relaidTry() { const Q = st.relay, R = ENV.__pack && ENV.__pack.rope; if (t - (Q.at ?? -9) < 0.2) return; Q.at = t; if (t - Q.t0 > 0.3) scan();
  if (simple()) { const g = floors.find(f => f.ground); if (g) { const x = Math.max(O.x + HALF_W * 2, Math.min(O.x + innerWidth - HALF_W * 2, st.x)), top = footY(g, x), bar = document.querySelector('nav[aria-label="Sections"]');
    if (Q.low || !R || !bar || !barInk || st.y - barInk.b < CFG.size) { const y0 = Math.max(st.y, top + HANG + CFG.size * 0.1); if (y0 > O.y + innerHeight + CFG.size * 1.15) st.jumpOK = t; Object.assign(st, { relay: null, x, y: Math.min(y0, O.y + innerHeight + CFG.size * 1.15), floor: null, mode: 'climb', climb: { f: g, grip: true, t0: t, hx: x, x0: x, y0: Math.min(y0, O.y + innerHeight + CFG.size * 1.15), xTo: null, hang: 0.25 + 0.25 * Math.random(), pull: 0.8 + 0.3 * tiredK() } }); return; }   // his place lay below this screen: up over its lower edge
    const hk = { x, y: barInk.b - 1, el: bar, fixed: true }; Object.assign(st, { relay: null, x, floor: null, mode: 'climb', climb: { f: g, t0: t, down: true, rope: true, trip: 1, y0: st.y, yTo: top, x0: x, xTo: null, hang: false, hk, k: 0.01, v: 0, sx: 1 } }); if (R.start(hk, { lead: 0, at: { x, y: st.y - CFG.size * 0.78 } })) return; st.climb = null; st.air = true; return; } }   // inside it: his hook has the bar's edge, and he lets himself down
  if (Q.low) { st.y = O.y + innerHeight + CFG.size * 1.15; st.x = Math.max(O.x + HALF_W * 2, Math.min(O.x + innerWidth - HALF_W * 2, st.x)); st.jumpOK = t; const p = R && pitch(1); if (p) { st.relay = null; if (R.start(hkAt(p.f, p.hx), { toss: true, hang: true })) goRise(p); return; } }
  else if ((g => g && !g.ground && footY(g, st.x) - st.y < CFG.size * 1.4)(landingBelow(st.x, st.y - 2))) { st.relay = null; st.air = true; st.vy = 0; return; }   // a ledge right under him: a drop
  else if (R && catchLine(true)) { st.relay = null; return; } else if (!inView() && reFoot()) { st.relay = null; return; }
  canvas.style.visibility = 'hidden'; if (t - Q.t0 > 5) { st.relay = null; st.bornOnce = false; bornTries = 0; st.bornNameTries = 0; } }   // nothing here his hook could hold: in like at the start
if (DEBUG && !ALT) ENV.__wayWhy = () => { const f0 = st.floor; if (!f0) return 'no floor'; const y0 = footY(f0, st.x), L = [['at', Math.round(st.x), Math.round(st.y), 'O', Math.round(O.y), f0.text ? 'text' : 'line', Math.round(f0.x1), Math.round(f0.x2), 'beyond', beyond()]]; for (const f of floors) { if (f.ground) continue; const a = Math.max(f.x1, f0.x1) + HALF_W, b = Math.min(f.x2, f0.x2) - HALF_W; let n = 0, s = 0, h = 0, k = 0, v = 0; for (let x = a; x <= b; x += 5) { n++; if (stands(f, x)) s++; if (hooks(f0, x)) h++; if (firm(f, x)) k++; if (here(f, x, CFG.size, 0)) v++; } L.push([f.text ? 'text' : 'line', Math.round(f.x1), Math.round(f.x2), Math.round(f.y), 'd', Math.round(f.y - y0), 'xs', n, 'stands', s, 'firm', k, 'room', v, 'hook', h]); } return L; };
// ?debug: his place on the page never moves faster than he does
function oneWay(dt) { const f = st.floor, G_ = st.gd ||= {}, fy = f ? f.y : null, dy = f && G_.f === f.el ? fy - G_.fy : 0, y = st.y + (st.mode === 'climb' ? 0 : st.rise || 0), d = Math.hypot(st.x - (G_.x ?? st.x), y - dy - (G_.y ?? y)), C = st.climb, v = st.air ? Math.hypot(st.vx, st.vy) + G * dt : C && C.ph === 'reach' ? Math.sqrt(2 * G * 2.6 * CFG.size) : C && C.low === 'catch' ? 900 : CFG.size * 4.7;
  if (G_.x != null && st.bornOnce && G_.born && !st.held && !G_.held && t - (st.jumpOK ?? -9) > 0.1 && d > v * dt + 3) { (st.breakLog ||= []).push([+t.toFixed(2), Math.round(d), Math.round(v * dt), st.mode, C ? (C.ph || '') + (C.rise ? ' rise' : C.rope ? ' rope' : '') + (C.low || '') : '', Math.round(G_.x), Math.round(G_.y), Math.round(st.x), Math.round(y)]); console.assert(false, 'hugo: set down elsewhere', st.breakLog[st.breakLog.length - 1]); }
  Object.assign(G_, { x: st.x, y, f: f && f.el, fy, held: st.held, born: st.bornOnce }); }
// Back into the visitor's view like a game character (the viewport is the level): by the route graph when a support in view is
// reachable (walk, climb, drop), else the lost case below. Elizabeth's rule: relocate only while unseen, and always enter the frame.
function comeBack() {
  const p = pickPlace(); st.goal = null; st.route = null; st.toView = true;
  if (ALT) { if (p) goTo(p.f, p.x, { toView: 1 }); return; }   // ALT: straight for it from where he is (the planner's waypoints sent him to a ledge end with no way down); his hops, drops and side climbs are in the walk itself
  if (p) { const r = plan(p.f, p.x); if (r && r.length) { st.route = r; if (nextLeg()) return; } }
  st.route = null; if (st.away >= 4.5) lost();   // no route: a relocation only once he has been fully off camera for 4 s
}
// A word has come to where he stands (the page changed; every other way there is shut by here()). Nobody who stands on ink is dropped for it: half a step aside, under it on all fours, a hop out from under it, down by his
// hands, behind the words; and if none of these is there he stays, in front of them, and walks out. true: this picture's step is taken
function makeRoom(f, h) {
  if (DEBUG) (st.roomLog ||= []).push({ t: +t.toFixed(2), who: WHO, m: st.mode, x: Math.round(st.x), y: +f.y.toFixed(1), top: Math.round(f.y - O.y), hw: HALF_W });
  let b = null, taken = false; for (let d = 0.5; d < f.x2 - f.x1 && b == null; d += d < HALF_W ? 0.5 : 3) for (const x of [st.x - d, st.x + d]) if (x > O.x && x < O.x + innerWidth && here(f, x, h) && inkFloorOK(f, x)) { if (bodyAt(x, footY(f, x), 1)) { taken = true; continue; } b = x; break; }
  if (taken && (b == null || crossed(b))) { if (t > (st.roomLook || 0)) { const me = pageX(st.x), o = CT().others(WHO).sort((p, q) => Math.abs(p.x - me) - Math.abs(q.x - me))[0]; st.roomLook = t + 1.6 + Math.random(); if (o) lookAt({ x: o.x - scrollX + O.x, y: st.y - CFG.size * 0.7, what: o.id }, 1.4); } return false; }
  const d = b == null ? 0 : b - st.x, s = Math.sign(d);
  if (b != null && Math.abs(d) <= HALF_W * 1.4) { if (st.goal && st.goal.f === f && Math.sign(st.goal.x - st.x) === -s) giveUp('no room that way'); st.x += s * Math.min(Math.abs(d), Math.max(40 * K, walkSpeed() * 0.6) * dt0); return false; }
  if (st.mode === 'sit') { if (t > (st.roomT || 0)) { st.roomT = t + 1; if (st.beh) behEnd(false); st.mode = 'walk'; st.amt = 0; } return false; }   // up first
  if (t < (st.roomT || 0) || (st.sitK || 0) > 0.04 || (st.crawlK || 0) > 0.05) return false; st.roomT = t + 0.6;
  if (b != null) st.dir = s;
// (he does not go flat for want of room: seen from outside he dropped onto his face for no reason, 12-25)
  if (b != null && Math.abs(d) <= NEAR && closer(b)) return false;   // he is still there, whatever way he goes: a leap cannot stop short of him
  if (b != null && !often('hop') && hopTo(f, b)) { did('hop'); if (st.beh) behEnd(false); gest = null; st.goal = null; st.route = null; st.sitK = 0; return true; }
  if (b != null && Math.abs(d) <= CFG.size * 2.4) { if (!(st.goal && st.goal.f === f && Math.sign(st.goal.x - st.x) === s)) { if (st.beh) behEnd(false); gest = null; goTo(f, b, { auto: 1, tol: 3 }); } return false; }   // too far for a hop from where he stands: he walks out of it
  if (!ALT) { const c = cards.find(q => Math.abs(q.t - f.y) < 5 && st.x > q.l + HALF_W && st.x < q.r - HALF_W && (q.b - q.t > CFG.size * 1.3 || q.b > O.y + innerHeight)); if (c) { if (st.beh) behEnd(false); gest = null; Object.assign(st, { goal: null, route: null, amt: 0, mode: 'climb', floor: null, z: -1, zs: -1 }); st.climb = { over: c, f: null, hx: st.x, x0: st.x, xTo: null, t0: t, v: 0, go: 'down', n: 0, stay: 5, look: 0, lookAt: 0 }; return true; }
    const q = lowSpot(f, null); if (q && Math.abs(q.x - st.x) < CFG.size * 0.5) { if (st.beh) behEnd(false); gest = null; st.goal = null; st.route = null; goLow(q); return true; } }
  if (laneHop(-1)) { st.backUntil = t + 3; return true; }
  return false; }
let dt0 = 1 / 60;
// The lost case: in by the edge he is beyond. Below the view: a climb in over the bottom edge onto a support within reach of it.
function climbIn() {
  if (ALT && O.y + innerHeight > docH()) return false;   // the bottom of his realm is in view: nothing below it to climb in from
  const E = O.y + innerHeight - (WIDE ? 1 : 30), c = [];
  for (const f of floors) if (!f.ground && f.y <= E - (ALT ? CFG.size * 1.2 : 0) && f.y >= E - CFG.size * (ALT ? (phone() ? 5 : 3.5) : 2.2) && f.x2 - f.x1 > 2 * HALF_W + 24) for (let i = 1, n = WIDE ? Math.ceil((f.x2 - f.x1) / 6) : 8; i < n; i++) { const x = f.x1 + (f.x2 - f.x1) * i / n; if (onFloor(f, x) && clear(x, f.y, CFG.size + 4, 0) && firm(f, x) && roomIn(f, x) && (ALT || holds({ f, hx: x }))) c.push({ f, x }); }
  const k = fresh(c); if (!k.length) return false; if (DRY) return true;
  const p = k[(Math.random() * k.length) | 0]; did('in', p.x, p.f.y);
  st.goal = null; st.route = null; st.floor = null; st.air = false; st.hop = false; st.vx = 0; st.vy = 0; st.dropF = null; st.away = 0; st.z = st.zs = 0; st.peek = false; st.x = p.x; st.dir = p.x < O.x + innerWidth / 2 ? 1 : -1; st.lostN = (st.lostN || 0) + 1;
  st.mode = 'climb'; st.climb = { f: p.f, t0: t, y0: O.y + innerHeight + CFG.size + 10, x0: p.x, xTo: null, hang: 0.3 + Math.random() * 0.3, pull: 0.75 + Math.random() * 0.35 };
  return true;
}
// From behind a card (12-24: in 37 of 40 views of the page there is a place to stand, often out of reach of every other way in; in the other three only a card's top edge). He has climbed up behind it, puts
// his hands on its edge and looks over; where he can stand up there he pulls himself onto it, else he stays looking, moves along the edge, ducks and comes up again.
// What he held is gone. If he was only just coming in there, nobody has seen him yet: he is not in at all and looks for another way (the page went on under the visitor's hand: he fell 2,800 px through the picture, 12-25)
function letGo() { const C = st.climb; if (!ALT && C && C.from && t - C.t0 < 0.6 && refloor(C.from) && Math.abs(st.y - footY(C.from, st.x)) < CFG.size * 0.2 && inkFloorOK(C.from, st.x)) { avoid.set(C.f, t + 20); Object.assign(st, { climb: null, floor: C.from, y: footY(C.from, st.x), mode: 'idle', air: false, hop: false, vx: 0, vy: 0, goal: null, route: null, idleUntil: t + 0.4 }); return; }
  if (!ALT && !simple() && (onLine(C) || catchLine())) return;
  if (!ALT && simple() && (t - (st.wayT ?? -9) < 0.4 || !inView())) { canvas.style.visibility = 'hidden'; Object.assign(st, { mode: 'climb', floor: null, air: false, hop: false, vx: 0, vy: 0, amt: 0 }); st.climb = { f: C.f, out: true, sink: true, t0: t, x0: st.x, hx: st.x, vy: innerHeight + CFG.size * 1.2, v: 0, ph: 'crouch', u: 0 }; return; }   // below the view and with it, until a way in is found (he dropped there, and the view, scrolling on, overtook him)
  st.climb = null; st.mode = 'walk'; st.hop = false; st.vx = st.vy = 0; st.air = true; }
const legsShow = () => inView() && st.y > O.y + (barInk ? barInk.h : 0) + CFG.size * 0.03;   // a few px of a shoe under the bar are not him
const cardNow = c => { let b = null, d = 1e9; for (const q of cards) { const e = Math.abs(q.l - c.l) + Math.abs(q.r - c.r) + Math.abs(q.b - q.t - c.b + c.t); if (e < 14 && Math.abs(q.t - c.t) < CFG.size && e * 20 + Math.abs(q.t - c.t) < d) { b = q; d = e * 20 + Math.abs(q.t - c.t); } } return b; };   // the very card, not the frame around it (a phone and its screen share their sides: he leaned out in the open, 12-24)
function overCard() {
  if (ALT || !ENV.DEPTH) return false; const now = performance.now(); if (now - scrolledAt < 700 && !DRY) return false; if (now - scanAt > 80 && !DRY) scan();   // the page at rest, measured as it is now
  const bar = O.y + (barInk ? barInk.h : 0), E = O.y + innerHeight, c = [];
  for (const q of cards) { if (q.t < bar + CFG.size * 0.26 || q.t > E - CFG.size * 0.5 || (q.b - q.t < CFG.size * 1.3 && q.b < E) || q.r - q.l < HALF_W * 4) continue; const m = Math.min(HALF_W * 2.5, (q.r - q.l) * 0.35), a = Math.max(q.l, O.x) + m, b = Math.min(q.r, O.x + innerWidth) - m;   // his hands stay on it
    if (b <= a) continue;
    const f = floors.find(k => !k.ground && !k.screen && Math.abs(k.y - q.t) < 5 && k.x1 < b && k.x2 > a); let up = null, see = null, hh = 0;
    for (let k = 0; k < 14; k++) { const x = a + (b - a) * Math.random(); for (const k of [0.34, 0.24]) if (k > hh && clear(x, q.t - 1, CFG.size * k)) { see = x; hh = k; break; } if (f && onFloor(f, x) && firm(f, x) && clear(x, f.y, CFG.size + 4, 0) && comeIn(f, x) && !bodyAt(x, footY(f, x))) { up = x; break; } }
    if (up != null || (see != null && !q.dev)) c.push({ q, f: up != null ? f : null, x: up ?? see, hh: up != null ? 0.34 : hh, w: (up != null ? 0 : hh > 0.3 ? 0.8 : 1.4) + Math.abs(q.t - O.y - innerHeight * 0.5) / innerHeight + 0.3 * Math.random() }); }
  // every top edge is above the view: out from behind a side of one, feet and hips behind it, head and shoulders leaning past the edge where the page is empty
  if (!c.length) for (const q of cards) for (const d of [1, -1]) { const e = d > 0 ? q.r : q.l, lo = Math.max(bar + CFG.size * 1.1, q.t + CFG.size * 1.05), hi = Math.min(E - CFG.size * 0.1, q.b - 6); if (hi < lo || q.r - q.l < HALF_W * 4 || e + d * CFG.size * 0.6 < O.x || e + d * CFG.size * 0.6 > O.x + innerWidth) continue;
    for (let k = 0; k < 8; k++) { const y = !k && q.b < E - 4 ? Math.max(lo, q.b - CFG.size * 0.22) : lo + (hi - lo) * Math.random(); if (clear(e + d * CFG.size * 0.32, y - CFG.size * 0.42, CFG.size * 0.55)) { c.push({ q, side: d, x: e - d * HALF_W * 1.1, y, w: Math.abs(y - O.y - innerHeight * 0.55) / innerHeight + 0.6 * Math.random() }); break; } } }
  if (!c.length) return false; if (DRY) return true; const p = c.sort((a, b) => a.w - b.w)[0];
  Object.assign(st, { goal: null, route: null, prep: null, enter: null, floor: null, air: false, hop: false, vx: 0, vy: 0, dropF: null, away: 0, awayT: t, z: -1, zs: -1, peek: false, amt: 0, sitK: 0, x: p.x, y: p.side ? p.y : p.q.t + CFG.size * 1.3, yaw: 0, turn: null, lostN: (st.lostN || 0) + 1, mode: 'climb' });
  st.climb = { over: p.q, f: p.f, hx: p.x, x0: p.x, xTo: null, t0: t, ph: 'pull', u: 0.3, v: 0, go: 'up', n: 0, hh: p.hh, side: p.side || 0, dy: p.side ? p.y - p.q.t : 0, k: 0, kv: 0, stay: p.f ? 0.9 + 1.8 * Math.random() : 2.5 + 3 * Math.random(), look: 0, lookAt: 0 }; return true;
}
const free0 = (x, y, h) => clear(x, y, h, 0);   // from behind a card he comes out in front: the words there count (in the back lane they do not, and he stood up before a title: 12-24)
function overStep(C, dt) {
  const c = C.over = cardNow(C.over) || C.over, top = C.top = c.t, en = 1 - tiredK(), to = (y, v) => { const d = y - st.y, vt = Math.sign(d) * Math.min(v, Math.abs(d) * 5 + CFG.size * 0.05); C.v += (vt - C.v) * Math.min(1, dt * 9); st.y += C.v * dt; return Math.abs(y - st.y) < 1.5; };
  // the card he is behind has gone, or no longer covers what it has to: out of sight behind nothing is standing in the open. Down and away, at once
  if (!cardNow(c) && performance.now() - scrolledAt > 400 || (C.side && (c.t > st.y - CFG.size * 0.9 || c.b < st.y - CFG.size * 0.15) && C.k > -1 && C.seen)) { C.gone = (C.gone || 0) + dt; if (C.gone > 0.15) { C.k = 0; if (!lost()) { st.z = 0; if (!simple()) { letGo(); return; } st.climb = null; st.mode = 'walk'; st.air = true; st.hop = false; st.vx = st.vy = 0; canvas.style.visibility = 'hidden'; st.y = Math.max(st.y, O.y + innerHeight + CFG.size * 1.5); st.away = 9; } return; } } else C.gone = 0;
  C.seen = true;
  if (C.side) {   // a lean on a spring: out, a look round, back, and out again further up or down
    st.z = -1; C.ph = 'side'; if (t > C.lookAt) { C.lookAt = t + 0.6 + 1.3 * Math.random(); C.look = Math.random() * 1.4 - 0.7; C.more = 0.86 + 0.28 * Math.random(); } lookGoal = C.look;
    const want = C.go === 'down' ? 0 : C.more || 1; C.kv += (want - C.k) * 26 * dt - C.kv * 8.5 * dt; C.k += C.kv * dt; st.x = (C.side > 0 ? c.r : c.l) - C.side * HALF_W * 1.1; st.y = c.t + C.dy;
    if (C.go === 'up') { if (C.k > 0.8) { C.go = 'look'; C.t0 = t; } } else if (C.go === 'look') { if (t - C.t0 > C.stay) C.go = 'down'; }
    else if (C.k < 0.05) { C.n++; if (lost()) return; C.go = 'up'; C.stay = 2.5 + 3 * Math.random(); const y = Math.max(O.y + (barInk ? barInk.h : 0) + CFG.size * 1.1, Math.min(O.y + innerHeight - CFG.size * 0.1, c.b - 6, c.b < O.y + innerHeight - 4 ? c.b - CFG.size * 0.22 : st.y + (Math.random() - 0.5) * CFG.size * 2)); if (free0((C.side > 0 ? c.r : c.l) + C.side * CFG.size * 0.32, y - CFG.size * 0.42, CFG.size * 0.55)) C.dy = y - c.t; }
    return; }
  st.z = -1; C.ph = 'over'; const hh = C.hh || 0.34, see = top + CFG.size * (1.02 - hh), low = top + CFG.size * 1.3;
  if (t > C.lookAt) { C.lookAt = t + 0.6 + 1.3 * Math.random(); C.look = Math.random() < 0.3 ? 0 : Math.random() * 1.7 - 0.85; }
  lookGoal = C.look;
  if (C.go === 'up') { if (to(see, CFG.size * (0.75 + 0.35 * en))) { C.go = 'look'; C.t0 = t; } }
  else if (C.go === 'look') { to(see + Math.sin(t * 1.7) * CFG.size * 0.012, CFG.size);   // breathing at the edge; now and then a hand's breadth along it
    if (C.xTo != null) { const d = C.xTo - st.x; st.x += Math.sign(d) * Math.min(Math.abs(d), CFG.size * 0.35 * dt); C.hx = st.x; if (Math.abs(d) < 1) C.xTo = null; }
    else if (!C.f && Math.random() < dt * 0.35) { const x = st.x + (Math.random() - 0.5) * CFG.size * 1.4; if (x > c.l + HALF_W * 2.4 && x < c.r - HALF_W * 2.4 && x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && free0(x, top - 1, CFG.size * hh)) C.xTo = x; }
    if (t - C.t0 > C.stay) { if (C.f && performance.now() - scanAt > 80) scan(); const f = C.f && refloor(C.f) ? C.f : null; if (f && onFloor(f, st.x) && firm(f, st.x) && free0(st.x, f.y, CFG.size + 4) && !bodyAt(st.x, footY(f, st.x))) C.go = 'over'; else { C.go = 'down'; C.f = null; } } }
  else if (C.go === 'over') { const y = footY(C.f, st.x); if (!refloor(C.f)) { C.go = 'down'; return; } if (to(y, CFG.size * (0.95 + 0.4 * en))) { st.floor = C.f; st.y = y; st.z = 0; st.mode = 'idle'; st.idleUntil = t + 0.5 + Math.random(); st.land = 0.12; st.climb = null; st.heldT = t - 2; } }
  else if (to(low, CFG.size * 1.2)) { C.go = 'up'; C.stay = 2.5 + 3 * Math.random(); C.n++; const m = Math.min(HALF_W * 2.5, (c.r - c.l) * 0.35), a = Math.max(c.l, O.x) + m, b = Math.min(c.r, O.x + innerWidth) - m; for (let k = 0; k < 12 && b > a; k++) { const x = a + (b - a) * Math.random(); if (free0(x, top - 1, CFG.size * hh)) { st.x = C.hx = x; break; } } if (lost()) return; }   // down out of sight, and up again somewhere else
}
// Under the top bar. The page has brought the line he is on so close under it that his face is behind it, and the bar is as wide as the page: nowhere on this line can he stand. This alone decides then what he
// does, once, as soon as the page rests (12-25: three rules undid each other here, all fours, up, all fours, for 40 s on 10 px): he sits down where his face shows; or down by his hands, if something is near
// below; or he takes hold of the bar and is up and away over it, and comes in somewhere else. Seated there and done with it he does not sit down on that line again.
const barOver = f => !ALT && !!barInk && !!f && !f.fr && !f.ground && !f.screen && !simple() && barShort(st.x, f.y) > DUCK && footY(f, st.x) > O.y + barInk.h + CFG.size * 0.03;   // the same measure his steps go by (pass)
function underBar(f) {
  const face = st.y - SIT_H * 0.8 > O.y + barInk.h; if (st.mode === 'sit') { if (!face) { st.mode = 'walk'; st.amt = 0; st.barF = f.el; } return; } if ((st.sitK || 0) > 0.04 || !['idle', 'walk', 'crawl'].includes(st.mode)) return;
  if (st.relOrder) relEnd('interrupted'); if (st.beh) behEnd(false); gest = null; Object.assign(st, { goal: null, route: null, toView: false, pendGest: null, hopL: null, hopY: 0 });
  if (st.barF !== f.el && face && st.mode !== 'crawl' && sitRoom(st.x, f.y) && seatHolds(f, st.x)) { st.barF = f.el; st.mode = 'sit'; st.amt = 0; st.awayT = t; st.away = 0; st.idleUntil = t + 4 + Math.random() * 4; return; }
  const q = lowSpot(f, null); if (q && Math.abs(q.x - st.x) < CFG.size * 0.12) { st.crawlK = 0; goLow(q); return; }
  if (!simple()) { if (t < (st.barT || 0)) return; st.barT = t + 0.6; if (!setOut(-1)) leapDown(f); return; }   // down his rope from this very line, into the picture
  const way = wayKnown(); if (!way && leapDown(f)) return; if (DEBUG && !way) (st.noWay ||= []).push([+t.toFixed(1), Math.round(O.y)]); goOut(f); }   // over the bar when he knows where he comes in again; else down, in the picture
const reFoot = () => { scan(); const q = floors.find(k => !k.ground && !k.screen && onFloor(k, st.x) && Math.abs(footY(k, st.x) - st.y) < 8 && inkFloorOK(k, st.x)); if (!q) return false; st.floor = q; st.y = footY(q, st.x); return true; };
function goOut(f) { did('out', st.x, f.y); Object.assign(st, { mode: 'climb', amt: 0, floor: null }); st.climb = { f, out: true, t0: t, x0: st.x, hx: st.x, vy: st.y - O.y, v: 0, ph: 'crouch', u: 1 }; (st.lowLog || (st.lowLog = [])).push({ t: +t.toFixed(2), ev: 'out', x: Math.round(st.x) }); if (st.lowLog.length > 30) st.lowLog.shift(); }
// Down below the lower edge, out of the little that shows of him, and in again where the visitor looks
function goSink(f) { Object.assign(st, { mode: 'climb', amt: 0, floor: null }); st.climb = { f, out: true, sink: true, t0: t, x0: st.x, hx: st.x, vy: st.y - O.y, v: 0, ph: 'crouch', u: 1 }; }
function outStep(C, dt) {   // from the moment he holds the bar the window carries him, not the page
  const k = t - C.t0, up = 0.32; st.x = C.x0;
  if (C.sink) { C.u = Math.max(0, C.u - dt * 3); if (C.vy - CFG.size < innerHeight + 4) { C.v += (CFG.size * 1.6 - C.v) * Math.min(1, dt * 9); C.vy += C.v * dt; } st.y = O.y + C.vy; if (C.vy - CFG.size < innerHeight + 4 || t < (C.next || 0)) return; C.tries = (C.tries || 0) + 1; C.next = t + (C.tries > 3 ? 1 : 0.35); st.climb = null; st.mode = 'walk'; st.air = false; st.away = 9; if (!lost()) { st.climb = C; st.mode = 'climb'; } return; }
  if (k < up) { C.ph = 'crouch'; C.u = 1 - k / up; st.y = footY(C.f, C.x0); C.vy = st.y - O.y; if (C.vy - CFG.size > barInk.h) { st.climb = null; st.floor = C.f; st.mode = 'walk'; } return; }   // up on his feet; the page may still give him room
  C.ph = k < up + 0.16 ? 'reach' : 'hang'; C.u = Math.min(1, (k - up) / 0.8); const vt = CFG.size * (0.85 + 1.05 * Math.sin(Math.PI * (((k - up) * 2.2) % 1))); C.v += (vt - C.v) * Math.min(1, dt * 12); C.vy = Math.max(-CFG.size * 0.1, C.vy - C.v * dt); st.y = O.y + C.vy;   // hand over hand, in two or three pulls
  if (C.vy > -CFG.size * 0.1 || t < (C.next || 0)) return; C.tries = (C.tries || 0) + 1; C.next = t + (C.tries > 3 ? 1 : 0.35); st.climb = null; st.mode = 'walk'; st.air = false; st.away = 9; if (!lost()) { st.climb = C; st.mode = 'climb'; } }
// Out at one side and in at another: that takes him as long as the way does, at a good run (12-25: up over the bar at the top right, and a tenth of a second later in from the left edge). If the visitor has moved on, nobody has seen where he went.
function onWay() { const q = st.lastSeen, C = st.climb; st.onWay = 0; if (C && !C.over && C.y0 != null) st.y = C.y0; if (!q || Math.abs(q.sy - O.y) > 40) return; const T = Math.min(2.2, Math.hypot(st.x - O.x - q.x, st.y - O.y - q.y) / (CFG.size * 5)) - (t - q.t); if (T > 0.05) st.onWay = t + T; }
const lost = () => { if (!ALT && !simple()) return false;   // Hugo in the page is never lost: he is where he is, and goes on from there (follow)
  if (ALT) return st.entering && ((st.y > O.y + innerHeight ? climbIn() : climbDown()) || walkInSide());   // ALT: only as his entrance into a realm
  if (legsShow() && !(st.climb && st.climb.over)) { if (st.floor && barOver(st.floor)) underBar(st.floor); return false; }   // his legs still show: he is not taken away before their eyes
  const below = st.y > O.y + innerHeight, L = below ? [climbIn, walkInSide, leapIn] : [walkInSide, leapIn, climbIn]; if (t - (st.wayT ?? -1e9) >= 30 && st.wayIn === L[0]) L.reverse();   // from the side he is on, with time to spare not the same way twice. The rope only when there is no other way in at all (since 12-25 only what one can see is a floor, and on a wide page there are stretches with none): it fell from above the screen with nobody there, lay in a heap on a line above him while he went on down with nothing in his hands, and each time he could have walked in (owner, and measured on the phone: 12-24)
  const z0 = st.z; st.z = 0; try { for (const [w, wide] of [...L.map(w => [w, false]), ...L.map(w => [w, true]), [climbDown, false], [climbDown, true], [overCard, false]]) { WIDE = wide; if (w()) { st.wayIn = w; st.wayT = t; onWay(); return true; } } } finally { WIDE = false; } st.z = z0; return false; };   // false: no way yet, he stays where he is
const wayKnown = () => { const z0 = st.z; st.z = 0; DRY = true; try { for (WIDE of [false, true]) for (const w of [walkInSide, leapIn, climbIn, climbDown, overCard]) if (w()) return true; return false; } finally { DRY = WIDE = false; st.z = z0; } };
// Down inside the picture: a leap of a body height at most onto the next line that holds him
function leapDown(f) {
  const y0 = footY(f, st.x); let b = null; for (const g of floors) { if (g === f || g.ground || g.screen || g.fr || g.y < y0 + CFG.size * 0.15 || g.y > y0 + CFG.size * 0.95 || g.y > O.y + innerHeight - 10) continue;
    for (let x = Math.max(g.x1, O.x, st.x - CFG.size * 2.4) + HALF_W; x <= Math.min(g.x2, O.x + innerWidth, st.x + CFG.size * 2.4) - HALF_W; x += 6) { const w = Math.abs(x - st.x) + (g.y - y0) * 0.3; if ((!b || w < b.w) && Math.hypot(x - st.x, g.y - y0) <= FAR && onFloor(g, x) && firm(g, x) && clear(x, g.y, CFG.size + 4, 0) && here(g, x, CFG.size, 0) && !bodyAt(x, footY(g, x))) b = { g, x, w }; } }
  if (!b || !hopTo(b.g, b.x, footY(b.g, b.x), FAR)) return false; did('hop'); Object.assign(st, { goal: null, route: null, sitK: 0, crawlK: 0, dir: Math.sign(b.x - st.x) || st.dir }); return true;
}
function hopUp(vy) { if (!st.floor || st.mode === 'sit' || (st.sitK || 0) > 0.04 || DID.some(q => q.a === 'hop' && t - q.t < 75)) return false; did('hop'); st.dropF = st.floor; st.air = true; st.hop = true; st.floor = null; st.vx = 0; st.vy = -Math.min(vy * K, Math.sqrt(2 * G * HIGH)); st.mode = 'walk'; return true; }   // a hop on the spot comes down on the ledge it left, never past it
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
const same = (a, b) => a !== b && a.el === b.el && !a.screen && !b.screen && !a.ground && !b.ground && Math.abs(a.y - b.y) < 6 && a.x2 > b.x1 && a.x1 < b.x2 && !!a.text === !!b.text && !!a.section === !!b.section;
const thereBy = g => g.auto && !g.onInk && (g.x - st.x) * st.dir < 0 ? Math.max(g.tol || 8, CFG.size * 0.16) : g.tol || 8;   // how near is there: a few px behind him are, he does not turn round for them. One measure for who sends him and who lets him stop (sent from 1.5 px on, let stop at 0.16 of his size: the same order again every 1.5 s)
const goTo = (f, x, extra) => { if (st.floor && same(f, st.floor)) f = st.floor; st.goal = { f, x: Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, x)), until: t + 12 + Math.abs(x - st.x) / Math.max(8, walkSpeed() * 0.45), ...extra }; if (st.mode !== 'walk') { st.mode = 'walk'; restyle(); } };
const lineOf = it => it.ledge && it.ledge.line != null ? it.ledge.line : it.y;   // food lies on the letter itself; the line it lies on is where he stands to eat it
function foodBite(id) {
  const R = ENV.REL, it = R && R.food(id), F = st.food; if (!it || !F) return;
  const reach = it.st === 'held' || (Math.abs(it.x - st.x) < HALF_W + CFG.size * 0.35 && Math.abs(lineOf(it) - st.y) < 10);
  if (reach) { R.bite(WHO, id, 0.25 + 0.1 * Math.random()); F.miss = 0; R.spend(WHO, 0.001); if (F.forced && !R.food(id)) st.food = null; }
  else if (++F.miss >= 3) { R.foodBlock(WHO, id, 20); st.food = null; }   // three misses: not that one, not now
}
function forage(f) {
  const R = ENV.REL, E = R.eat(WHO), F = st.food;
  if (F) {
    const it = R.food(F.id);
    if (!it || (!F.forced && (!E || (E.item.id !== F.id && !(gest && gest.food))))) { st.food = null; if (st.goal && st.goal.food) st.goal = null; return false; }   // full, or it is gone
    const unseen = st.y - O.y > innerHeight + 60 || st.y - O.y < -CFG.size - 40;   // off screen frame() skips his gestures: he still eats, just unanimated
    if (unseen && t > (F.at || 0)) { F.at = t + 1.4; if (it.st === 'held' || (Math.abs(it.x - st.x) < HALF_W + CFG.size * 0.35 && Math.abs(lineOf(it) - st.y) < 10)) { foodBite(F.id); return true; } }
    if (it.st === 'held') { if (!gest || !gest.food) { st.mode = 'idle'; st.idleUntil = t + 1.6; gest = { name: 'eat', t0: t, dur: 1.5, side: st.dir, amp: 1, f: 1, food: F.id }; } return true; }
    if (st.goal && st.goal.food) return true;   // on his way
    if (Math.abs(it.x - st.x) < HALF_W + CFG.size * 0.35 && Math.abs(lineOf(it) - st.y) < 10) {
      if (!gest || !gest.food) { st.dir = Math.sign(it.x - st.x) || st.dir; st.mode = 'idle'; st.idleUntil = t + 1.5; gest = { name: 'forage', t0: t, dur: 1.4, side: st.dir, amp: 1, f: 1, food: F.id }; }
      return true;
    }
    const g = floorNear(it.x, lineOf(it) - 1);
    if (!g || Math.abs(g.f.y - lineOf(it)) > 10 || ++F.tries > 3) { R.foodBlock(WHO, F.id, 20); st.food = null; return false; }   // retry up to three walks, then let it be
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
// a word stands across the ledge between here and there: round behind it, as on every other way
const walled = (f, a, b) => { const s = Math.sign(b - a) || 1; for (let x = a + s * 5; (b - x) * s > 0; x += s * 5) if (!here(f, x, CFG.size, 0)) return true; return false; };
const walkOn = (f, x, p, extra) => { if (!f || !pass(x, f.y, CFG.size + 4) || (!ALT && shut(f, x))) return false; if (!ALT && !extra && f === st.floor && st.z === 0 && walled(f, st.x, x)) return toPlace({ f, x, z: 0 }, p); st.wish = { f, x }; st.spdK = p.speed * ((extra && extra.run) || 1); goTo(f, x, { auto: 1, ...(extra || {}) }); return 'goal'; };
const toPlace = (q, p, extra) => { if (!q || (!ALT && (shut(q.f, q.x) || (q.f !== st.floor && !pass(q.x, q.f.y, CFG.size + 4))))) return false; st.wish = { f: q.f, x: q.x }; let r = plan(q.f, q.x, q.z || 0); if (r && !r.length) r = null; if (!r && leapTo(q.f, q.x)) return grab(q.f, q.x, p); st.spdK = p.speed * ((extra && extra.run) || 1); if (r) { st.route = r; nextLeg(); } else if (!routeTo(q.f, q.x, { auto: 1 }, q.z || 0)) return false; return 'goal'; };
const justTurned = () => t - (st.turnT ?? -9) < 2.2;   // what lies behind him can wait
const drawPlace = (n, pick) => { let p = null, r = null; for (let i = 0; i < n && !r; i++) { const q = pick(); if (!q) break; p = p || q; if ((r = plan(q.f, q.x, q.z || 0)) && !r.length) r = null; if (r) p = q; } return p; };   // up to n draws, the first the graph has a way to wins
const headingEl = title => title ? [...document.querySelectorAll('h1,h2,h3')].find(h => h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) === title && h.getClientRects().length) : null;
const underEl = el => { if (!el) return null; const r = el.getBoundingClientRect(); return floorNear(r.left + O.x + Math.min(r.width, 300) / 2, r.top + O.y); };
const planPick = (o, ctx) => { if (o && o.plan && o.step === 0 && o.plan.pick) st.planTarget = o.plan.pick(ctx) || null; return o && o.plan ? st.planTarget : null; };
const cursorPt = () => (pointer.in ? { x: pointer.cx + O.x, y: pointer.cy + O.y, what: 'cursor' } : st.tapAt && t - st.tapAt.t < 20 ? { x: st.tapAt.x, y: st.tapAt.y, what: 'touch' } : { x: O.x + innerWidth / 2, y: O.y + innerHeight * 0.85, what: 'visitor' });
const lookAt = (pt, dur) => { if (!pt) return; st.interest = pt; st.glance = { x: pt.x, y: pt.y, until: t + dur, what: pt.what, you: pt.you }; st.face = Math.abs(pt.x - st.x) > 6 && !st.goal ? { d: Math.sign(pt.x - st.x), at: t + 0.25 } : null; };   // his eyes and head go to it at once, his body a moment later and only if he stays: on his way it keeps to the way (waiting for somebody behind him he was turned to them and back to his goal every frame; setting off the other way he turned to the thing and back again: 12-24)
const youPt = o => { const V = window.__visitor, m = V && performance.now() / 1000 - V.at < 12 ? mine(V) : null; return m ? { ...m, what: 'touch' } : { x: st.x, y: st.y - CFG.size * 0.8, what: 'you', you: 1 }; };   // where the visitor is: at their finger, else in front of the page
const dovePt = () => { const d = ENV.__scion; return d ? { x: d.x, y: d.y - 10, what: 'dove' } : null; };
const REACH = () => UP0;   // onto a ledge over him, by his hands
const ledgesAbove = () => floors.filter(q => q !== st.floor && !q.ground && !q.screen && q.y < st.y - 8 && q.y >= st.y - REACH() && q.y > O.y + 20 && q.x2 - q.x1 > 2 * HALF_W + 16);
const onLedgeX = q => Math.max(q.x1 + HALF_W + 6, Math.min(q.x2 - HALF_W - 6, st.x));
const overMe = () => ledgesAbove().filter(q => st.x > q.x1 + HALF_W - 1 && st.x < q.x2 - HALF_W + 1 && clear(onLedgeX(q), q.y, CFG.size + 4)).sort((a, b) => b.y - a.y)[0] || null;   // the lowest ledge passing right over him
const leapTo = (f, x) => !!st.floor && f !== st.floor && !f.ground && !f.screen && st.y - f.y > 8 && st.y - f.y <= REACH() && Math.abs(x - st.x) <= NEAR && clear(x, f.y, CFG.size + 4);   // a ledge beside him he can only spring onto (walled in between words and boxes there is no way to walk)
const grab = (q, x, p) => { if (!q || !clear(x, q.y, CFG.size + 4)) return false; st.goal = null; st.route = null; st.dir = Math.sign(x - st.x) || st.dir; st.mode = 'prep'; st.amt = 0; st.prep = { f: q, dh: st.y - footY(q, x), until: t + 0.12 + 0.12 * p.durK, climb: st.y - footY(q, x) > CFG.size * 0.2, over: x }; return 'goal'; };
const mine = q => (q ? { x: q.x - scrollX + O.x, y: q.y - scrollY + O.y } : null);   // page px -> his coordinates
// a place beside someone with room for both, the nearer side first (k: how far, in footprints)
const beside = (id, k) => { const b = otherPt(id); if (!b) return null; const R = (b.r || 0) + FOOTR, s0 = Math.sign(st.x - b.x) || -st.dir;
  for (const s of [s0, -s0]) for (const q of floors) { if (q.ground || Math.abs(q.y - b.y) > CFG.size * 0.5 || b.x < q.x1 - R || b.x > q.x2 + R) continue; const x = freeSpot(q, b.x + s * R * k, s, CFG.size * 1.5); if (x == null) continue; if (q !== st.floor) { const r = plan(q, x); if (!(r && r.length)) continue; } return { f: q, x, b, s }; } return null; };   // on another ledge: only one he has a way to
const near = beside, reachMemo = {}; ENV.__reaches = id => { const m = reachMemo[id]; if (m && t - m.t < 2) return m.ok; const ok = !!st.floor && !st.air && !!beside(id, 1.3); reachMemo[id] = { t, ok }; return ok; };   // can he get to them at all (his mind asks before it wants to)
// What there is for him in view: places he can stand and really get to, each with what it is (his mind chooses among them, cast/cast_mind.src.js).
// How far he can go on foot along the ledge he is on, left and right (his mind asks before it wants to stroll or step aside: a third of all strolls failed the moment they began, on a
// ledge one letter wide, and he stood there wishing for the next one: 12-24)
const roomMemo = { at: -9, x: 0, f: null, L: 0, R: 0 }; ENV.__room = () => { const r = room0(), to = { L: r.L, R: r.R }; for (const id of ['hugo', 'ricky', 'zion']) { const o = id !== WHO && st.floor && otherPt(id); if (!o || Math.abs(o.y - st.y) > CFG.size * 0.6) continue; const k = o.x > st.x ? 'R' : 'L'; to[k] = Math.min(to[k], Math.max(0, Math.abs(o.x - st.x) - (o.r || 0) - FOOTR - 8)); } return to; };   // as far as the next one on his ledge: a stroll does not lead through somebody (12 s in every 100 were spent waiting before each other on the phone: 12-24)
const room0 = () => { const f = st.floor, z = CFG.size; if (!f || st.air) return roomMemo; if (t - roomMemo.at < 1.5 && roomMemo.f === f && Math.abs(st.x - roomMemo.x) < z * 0.3) return roomMemo;
  const far = s => { for (const k of [2.4, 1.6, 1, 0.55]) { const x = freeSpot(f, st.x + s * k * z, -s, 0.4 * z); if (x != null && (x - st.x) * s > 0.35 * z) return (x - st.x) * s; } return 0; };
  Object.assign(roomMemo, { at: t, x: st.x, f, L: far(-1), R: far(1) }); return roomMemo; };
let placeMemo = { at: -9, f: null, L: [] }; const wayMemo = new Map();
ENV.__rescan = () => { dirty = true; scanAt = 0; };
ENV.__places = () => { const M0 = window.__castMinds?.[WHO]; if (M0 && !M0.room) M0.room = ENV.__room; const cur = st.floor; if (!cur || st.air || st.held || (ALT && !host)) return placeMemo.L; if (t - placeMemo.at < 2.5 && placeMemo.f === cur) return placeMemo.L;
  const L = [], left = O.x + HALF_W * 1.2, right = O.x + innerWidth - HALF_W * 1.2, count = new Map();
  for (const f of floors) { if (f.screen || (f.ground && !simple() && f !== cur) || f.y < O.y + CFG.size * 0.9 || f.y > O.y + innerHeight - 12 || f.x2 - f.x1 < 2 * HALF_W || (avoid.get(f) || 0) > t || cameFrom(f)) continue;
    const a = Math.max(left, f.x1 + HALF_W + 1), b = Math.min(right, f.x2 - HALF_W - 1); if (b < a) continue; const n = Math.max(1, Math.min(9, Math.round((b - a) / (CFG.size * (f.text ? 0.45 : 1.1))))), S = [];
    for (let i = 0; i <= n; i++) { const x0 = a + (b - a) * i / n; let x = null; for (let d = 0; d <= (b - a) / n / 2 + 1 && x == null; d += 2) for (const q of [x0 + d, x0 - d]) if (q >= a - 0.5 && q <= b + 0.5 && standInk(f, q) && clear(q, f.y, CFG.size + 4)) { x = q; break; } if (x != null && !S.some(q => Math.abs(q - x) < CFG.size * 0.25)) S.push(x); }
    if (!S.length) continue;
    if (f !== cur) { const k = (cur.el ? count.get(cur.el) ?? (count.set(cur.el, count.size), count.get(cur.el)) : 0) + '>' + Math.round(f.y) + ':' + Math.round(f.x1) + '<' + Math.round(cur.y) + ':' + Math.round(cur.x1), m = wayMemo.get(k); let ok = m && t - m.t < 12 ? m.ok : null; if (ok === null) { const r = plan(f, S[S.length >> 1]); ok = !!(r && r.length); wayMemo.set(k, { ok, t }); if (wayMemo.size > 60) wayMemo.clear(); } if (!ok) continue; }
    const nm = (f.text ? (f.el.textContent || '') : f.el.id || f.el.className || f.el.tagName || '').toString().replace(/\s+/g, ' ').trim().slice(0, 24) || 'edge';
    S.forEach((x, i) => { const y = footY(f, x); L.push({ k: nm + '@' + Math.round(f.y / 20) + '.' + i, name: nm, x: pageX(x), y: y - O.y + scrollY, kind: f.name || !(f.text || f.own || f.box) ? 'floor' : 'thing', up: f !== cur && f.y < cur.y - 8, down: f !== cur && f.y > cur.y + 8, end: i === 0 || i === S.length - 1 }); }); }
  if (!L.some(q => q.up || q.down)) for (const f of floors) if ((avoid.get(f) || 0) - t > 5) avoid.set(f, t + 1 + 4 * Math.random());   // no other ledge left to him: what failed once he may try again in a moment (one ledge short as a word held Zion for four minutes: 12-24)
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
  make_room: (p, o) => { const b = otherPt(o.x.id), f = st.floor; if (!b || !f) return false; const s = Math.sign(b.x - st.x) || 1, x = freeSpot(f, b.x + s * ((b.r || 0) + FOOTR) * 1.5, s, CFG.size * 3) ?? freeSpot(f, st.x - s * CFG.size * 1.3, s, CFG.size * 0.7); return x != null && Math.abs(x - st.x) > CFG.size * 0.3 ? walkOn(f, x, p) : false; },   // or on ahead of them
  // no room to stroll here: off this spot by whatever his body can do from it. Down by his hands, over the lines, a leap onto a ledge beside or above him; else he asks who is in his way for room
  off_here: p => { const f = st.floor; if (!f) return false; if (st.mode === 'sit' || (st.sitK || 0) > 0.04) { st.mode = 'idle'; st.beh.until = t + 0.9; st.beh.steps = [() => RUN.off_here(p) || RUN.stroll2(p)]; return 'timer'; }   // up on his feet first (on a word too short to stroll on he had sat for 48 s: 12-24)
    const L = [], low = lowSpot(f, null); if (low && Math.abs(low.x - st.x) < CFG.size * 3) L.push([low.g, () => { if (Math.abs(low.x - st.x) < 3) { goLow(low); st.beh.until = t + 4; return 'timer'; } return walkOn(low.g, low.x, p); }]);
    for (const q of floors) { if (q === f || q.ground || q.screen || q.fr || q.y > st.y - CFG.size * 0.5 || st.y - q.y > Math.min(UP, REACH()) || q.y < O.y + CFG.size * 0.9) continue; const x = Math.max(q.x1 + HALF_W + 2, Math.min(q.x2 - HALF_W - 2, st.x)); if (q.x2 - q.x1 < 2 * HALF_W + 4 || Math.abs(x - st.x) > CFG.size * 1.6) continue; const s = nearInk(q, x, CFG.size * 0.8); if (s != null && Math.abs(s - st.x) <= NEAR) L.push([q, () => grab(q, s, p)]); }
    for (const q of floors) { const w = q.y > f.y ? wallWay(f, q) : wallWay(q, f, 1); const x = w && (q.y > f.y ? w.xb : w.xt); if (w && (ALT || !shut(q, x)) && pass(x, q.y, CFG.size + 4)) L.push([q, () => { goTo(q, x, { auto: 1 }); return 'goal'; }]); }
    for (const q of floors) { if (q === f || q.ground || q.screen || q.fr || Math.abs(q.y - f.y) > CFG.size * 0.4 || q.x2 - q.x1 < 2 * HALF_W + 4) continue; const g = q.x1 >= f.x2 ? q.x1 - f.x2 : f.x1 - q.x2; if (g < 0 || g > CFG.size * 0.9) continue; const x = freeSpot(q, q.x1 >= f.x2 ? q.x1 + CFG.size : q.x2 - CFG.size, 0, CFG.size); if (x != null) L.push([q, () => toPlace({ f: q, x, z: 0 }, p)]); }   // the next word of the line, over the gap
    const B = st.been ||= new Map(), key = q => Math.round(q.y / 6) + ':' + Math.round(q.x1 / 12), late = q => t - (B.get(key(q)) ?? -99); if (B.size > 40) B.clear();
    for (const [q, go] of L.filter(a => late(a[0]) > 10).sort((a, b) => late(b[0]) - late(a[0]))) { const k = go(); if (k) { B.set(key(q), t); B.set(key(f), t); return k; } }   // not straight back to where he has just come from
    const C = CT(); if (C) for (const id of ['hugo', 'ricky', 'zion']) { const o = id !== WHO && C.get(id); if (o && Math.abs(o.x - pageX(st.x)) < CFG.size * 2.2 && Math.abs(o.y - (st.y - O.y + scrollY)) < CFG.size * 0.5) { window.__castAsk?.(id, WHO); break; } } return false; },
  stroll: p => { const k = RUN.stroll1(p); return k || RUN.off_here(p) || RUN.stroll2(p); },
  stroll1: p => { const f = st.floor; if (!f) return false;
    { const q = ATT.on && ATT.L.find(a => a.id === ATT.on), s = q ? Math.sign(q.x - st.x) || 1 : 1, sz = CFG.size;   // something holds his eyes: he goes nearer to it and has a look (a walk to nowhere told nobody what he was after)
      if (q && ['hugo', 'ricky', 'zion', 'void', 'dove', 'touch'].includes(q.id) && Math.abs(q.x - st.x) > sz * 1.7 && !(justTurned() && s !== st.dir)) { const x = freeSpot(f, Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, q.x - s * sz * 1.2)), -s, sz * 0.8);
        if (x != null && (x - st.x) * s > sz * 0.4) { const see = k => { const b = ATT.L.find(a => a.id === q.id); if (b) lookAt({ x: b.x, y: b.y, what: b.id }, k); }; see(2); const k = walkOn(f, x, p); if (k) st.beh.steps = [() => { see(2.5); return standGest('curious', 1.1 + 0.7 * p.durK, p); }]; return k; } } }
    { const r = ENV.__room(), s = r.L && r.R ? (justTurned() && (st.dir > 0 ? r.R : r.L) > CFG.size * 0.8 ? st.dir > 0 : st.dir > 0 ? r.R > r.L * 0.6 : r.L <= r.R * 0.6) ? 1 : -1 : r.R ? 1 : r.L ? -1 : 0, x = s && freeSpot(f, st.x + s * (s > 0 ? r.R : r.L) * (0.5 + 0.5 * p.amp), -s, CFG.size); if (x != null && x !== 0 && Math.abs(x - st.x) > CFG.size * 0.25) return walkOn(f, x, p); } return false; },   // on the way he faces, unless there is hardly any of it left
  stroll2: p => { const f = st.floor; if (!f) return false; for (const s of [st.dir * (Math.random() < 0.8 ? 1 : -1), 0]) { const d = CFG.size * (0.9 + 1.8 * Math.random()), dir = s || p.side, x = freeSpot(f, st.x + dir * d, -dir, d * 0.7) ?? freeSpot(f, st.x - dir * d, dir, d * 0.7); if (x != null && Math.abs(x - st.x) > CFG.size * 0.25) return walkOn(f, x, p); }
    for (const s of [st.dir, -st.dir]) { const x = freeSpot(f, st.x + s * CFG.size * 0.28, s, CFG.size * 0.7); if (x != null) return walkOn(f, x, p); } return false; },   // the others have the rest of it: a few steps in the room that is left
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
  play_peer: (p, o) => { const b = otherPt(o.x.id); if (!b) return false; const beside = (id, k) => near(id, k) || near(id, 1.25); const hopp = () => { const c = otherPt(o.x.id); if (c) lookAt({ x: c.x, y: c.y - CFG.size * 0.7, what: o.x.id }, 2); if (st.mode === 'sit' || !st.floor) return false; if (!hopUp(130 + 120 * p.amp * Math.random())) return dance(); st.beh.until = t + 0.9; return 'timer'; }, dance = () => standGest('dance', 2.5 + 2 * p.durK, p);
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
  hop: p => { if (!st.floor || st.mode === 'sit') return false; if (!hopUp(200 + 110 * p.amp)) return false; st.beh.until = t + 1.3; return 'timer'; },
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
  kick_crumb: (p, o, ctx) => { const c = ctx.crumb; if (!c) return false; const f = st.floor; if (Math.abs(c.x - st.x) > 24) { if (!f || Math.abs(lineOf(c) - f.y) > 12 || !walkOn(f, c.x - (Math.sign(c.x - st.x) || 1) * 22, p)) return false; st.beh.steps = [() => standGest('tap', 1.4, p)]; return 'goal'; } return standGest('tap', 1.4, p); },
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
  edge_hop_ledge: (p, o, ctx) => { if (ctx.edgeFor < 2) return false; if (!st.floor || st.mode === 'sit') return false; lookAt({ x: st.x + p.side * 30, y: O.y + innerHeight * 0.25, what: 'up there' }, 1.5); if (!hopUp(220 + 90 * p.amp)) return false;   // two seconds here already: a hop, a look up, and onto whatever ledge is passing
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
  const foods = R.foods ? R.foods.filter(it => it.settled && it.st !== 'gone' && it.holder !== WHO) : [], crumb = foods.find(it => Math.abs(it.x - st.x) < 240 && Math.abs(lineOf(it) - st.y) < 14) || null;
  if (foods.length > (st.foodsN || 0) && crumb) notice('crumb', crumb); st.foodsN = foods.length;
  if (t > (st.secAt || 0) && now - scrolledAt > 300) { st.secAt = t + 1; const mid = O.y + innerHeight * 0.45; let best = null, bd = 1e9;   // the section the visitor is reading: the heading nearest the middle of the view
    for (const h of document.querySelectorAll('h1,h2')) { const r = h.getBoundingClientRect(); if (!r.height) continue; const dy = Math.abs(r.top + O.y - mid); if (dy < bd) { bd = dy; best = h; } }
    if (best && best !== st.secEl) { if (st.secEl) notice('section', { el: best }); st.secEl = best; } }
  const freshT = M.unvisitedInView(WHO)[0], freshEl = freshT ? headingEl(freshT) : null;
  const tr = st.z === 0 && !f.screen && t - (st.transitAt ?? -1e9) > 40 && !((st.transitTry || 0) > t) ? (st.transitTry = t + 5, transitRoute()) : null;   // a card to go through (dear to look for: every 5 s at most)
  const fellAgo = t - (st.fellAt ?? -1e9), recentFall = fellAgo < 30 ? Math.max(0, 1 - fellAgo / 30) : 0;
  return { f, edge: !!f.screen, edgeFor: f.screen ? t - (st.edgeSince ?? t) : 0, scrolling: now - scrolledAt < 400, sitting: st.mode === 'sit', near: pointer.near, hover: hoverCard(), dove, n, mo, env: M.env, fatigue: Math.min(1, M.fatigue(n.energy) + 0.55 * hurtK()), freshEl, crumb,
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
  if (st.trip) return;
  const M = ENV.MORTAL; if (st.welcome || !M || !M.next || !M.alive(WHO) || st.relOrder || st.food || st.held || st.dead || st.enter || (ENV.__pack && ENV.__pack.rope && ENV.__pack.rope.ph && !ENV.__pack.rope.free)) return;
  if (f && f.screen) { st.edgeSince ??= t; } else st.edgeSince = null;
  // Off camera for a moment while the visitor is not scrolling: back into view (a reflex, not a choice); AI otherwise sleeps off camera
  if (ALT && ROOF && st.away >= 0.3 && performance.now() - scrolledAt > 150 && !st.air && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode) && !(st.toView && (st.goal || (st.route && st.route.length)))) { if (st.beh) behEnd(false); gest = null; st.pendGest = null; st.idleUntil = t; comeBack(); st.spdK = 4; return; }   // (round 5: at a run, from where he is; never a relocation)   // ALT in the phone sheet: out of frame after a scroll, he drops what he was doing and climbs in over the edge onto a ledge in view (Hugo waits out his dwell and 4 s first)
  if (!ALT && simple() && (st.away >= 3 || st.aheadIn && !faceIn()) && performance.now() - scrolledAt > 750 && !st.air && !['prep', 'climb'].includes(st.mode) && t > (st.lostTry || 0)) { st.lostTry = t + 0.7; if (wayKnown()) { if (st.beh) behEnd(false); gest = null; st.pendGest = null; st.goal = null; st.route = null; if (lowHead()) { if (f) { goSink(f); return; } } else if (lost()) return; } }   // (12-25: for 44 s he strolled to and fro on a line 300 px below the view, every try to walk back counted as being on his way)
  if (st.away >= 1.5 && (ALT || simple()) && performance.now() - scrolledAt > 400 && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode) && !(st.toView && (st.goal || (st.route && st.route.length)))) { if (st.beh) behEnd(false); comeBack(); return; }
  if (st.beh && f && !ENV.__pack?.busy && (!ENV.__pack?.holding || (ENV.__pack.holding !== 'rope' && (window.__castMinds?.[WHO]?.used || 0) >= 2)) && window.__castMinds?.[WHO]?.cutIn?.() && !st.air && !['prep', 'climb', 'lane', 'crawl'].includes(st.mode)) { if (!window.__castMinds[WHO].asked) window.__castMinds[WHO].cut(); if (gest && gest.beh) gest = null; st.pendGest = null; st.goal = null; st.route = null; behEnd(true); st.idleUntil = t; st.decideAt = 0; }   // someone wants to get by and he only stands, looks or sits there: he lets that be and makes room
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
  const had = (window.__castMinds?.[WHO]?.used || 0) >= 1 && !st.pounce && !gest;   // he has had enough of this spot (cast_mind.src.js wear)
  const stands = st.relOrder ? !st.goal || Math.abs(st.goal.x - st.x) < CFG.size * 0.4 : o && (!o.goal || (d && Math.abs(d.x - st.x) < CFG.size * 1.6));
  if (o && !o.pounce && ((had && stands && !st.food && !ENV.__pack?.busy && !ENV.__pack?.holding) || (!o.goal && !st.relOrder && t - st.hereT > 5))) { if (st.relOrder) { st.goal = null; relEnd('interrupted'); } autonomy(f); return; }   // the bond would have him stand (turned away from the bird, sulking) where he has been standing for 5 s: his own life moves him on first (12 s with his back to it: 12-24)
  if (!o || (st.away >= 1.5 && !o.goal && !o.pounce) || st.away >= 4.5) { if (st.relOrder) relEnd('interrupted'); autonomy(f); return; }   // fully off camera for 4.5 s: any order yields, nobody sees it   // out of view, an order that keeps him standing (a sulk, a stare) yields to getting back where he is seen
  if (!st.relOrder && (st.relRun || 0) >= 2) { if (!(st.relHold > 0)) st.relHold = t + 6 + Math.random() * 4; if (t < st.relHold) { autonomy(f); return; } st.relHold = 0; st.relRun = 0; }   // two bond orders without a move of his own between: his own life gets a turn (6-10 s) before the bird again
  if (o.id !== (st.relOrder && st.relOrder.id)) applyOrder(o);
  else if (st.relGap != null && st.goal && st.goal.rel === o.id && d && (d.mode === 'perch' || o.ex === 'chase')) relGoal(o, { x: d.x - (Math.sign(d.x - st.x) || 1) * st.relGap, y: d.y });   // the bird moved: after it
  if (f.screen && st.relOrder && !st.pounce && st.mode !== 'prep' && st.mode !== 'climb' && (!st.goal || st.goal.x <= O.x + HALF_W * 1.5 || st.goal.x >= O.x + innerWidth - HALF_W * 1.5)) { relEnd('interrupted'); st.relAt = t + 3; return; }   // on the screen's edge an order that leaves him standing (or walking into the screen's side) yields: off the edge first, the bird in 3 s
  const ph = R.phase; st.relBusy = !!(st.relOrder && ph && ph.stage !== 'resolve');
}
// Moves of his whole body that no ledge under his feet carries (st.climb.own): the plane is the page's, he is seen from the side. C.P: the middle of his hips on the page, C.th: his back from upright, backwards
// positive, C.s: the way he faces. step(): what happens to him; pose(), late(): how he holds himself; place(): the drawing put there, hands and feet solved to what they hold.
const HIPH = (hipY - feet.y) * S, RPEL = (hipY - seat.y) * S, LEGLEN = THIGH + SHINLEN, _ho = { w: 0, p: new THREE.Vector3(), q: [0.5, -0.6, -0.4] }, _hw = new THREE.Vector3();
const inkUp = (runs, x, r = 0.6) => { let m = null; for (const u of runs) if (x >= u.x1 - r && x <= u.x2 + r && (m === null || u.top < m)) m = u.top; return m; };
function putBody(C) { view.rotation.z = C.s * C.th; view.scale.set(1, 1, 1); view.position.set(C.P.x - O.x - innerWidth / 2, innerHeight / 2 - (C.P.y - O.y), 0); view.updateMatrixWorld(true); }
function handTo(q, X, Y, w, el) { const up = B['arm' + q], fo = B['fore' + q], T = armCur[q]; if (!up || !fo || !T || w < 0.02) return; up.updateWorldMatrix(true, false); const z = _hw.setFromMatrixPosition(up.matrixWorld).z, k = CFG.perspective / (CFG.perspective - z), sx = q === 'L' ? 1 : -1;   // the hand of side q to a place on the page, in the depth of its own shoulder
  _ho.p.set((X - O.x - innerWidth / 2) / k, (innerHeight / 2 - (Y - O.y)) / k, z); _ho.w = Math.min(1, w); _ho.q = el || [0.6, -0.4, -0.5]; const dir = v => new THREE.Vector3().addScaledVector(BODY.left, v[0] * sx).addScaledVector(BODY.up, v[1]).addScaledVector(BODY.fwd, v[2]).normalize(), du = dir(T.u), df = dir(T.f);
  armTo(up, _ho, sx, du, df); aimBone(up, du); up.updateMatrixWorld(true); aimBone(fo, df); fo.updateMatrixWorld(true); }
const at = b => pgOf(b.getWorldPosition(_hw));
// From one way of placing him to another the drawing goes on where it was: what is left of the difference runs out
function giveWay(dt) { const g = st.give; if (st.mode !== 'sit' || st.held || st.air) { st.give = null; return; } if (g.P) { g.x = g.P.x - O.x - innerWidth / 2 - view.position.x; g.y = innerHeight / 2 - (g.P.y - O.y) - RPEL - view.position.y; g.P = null; } else { const k = Math.exp(-dt * 6); g.x *= k; g.y *= k; } view.position.x += g.x; view.position.y += g.y; if (Math.hypot(g.x, g.y) < 0.15) st.give = null; }
// ---------- how he comes in (owner 12-26: "make Hugo spawn different on the initial load in different ways, whether that's sitting there or by rope or falling on his back or side and hurting himself") ----------
// (one hand takes hold sooner and better than the other, the more the hastier he comes, and a sore arm holds less: odd.) index.html has decided it before the first paint (window.__castPH.way), out of what is written down here: how he was when he was last on this page, how it ended, what he did the last times.
let kept = {}; if (!ALT) try { kept = JSON.parse(localStorage.getItem('hugo.kept')) || {}; } catch {}
const hurtK = () => (st.hurt ? st.hurt.k : 0);
if (!ALT && kept.sore > 0) { const k = kept.sore * 2 ** (-Math.max(0, Date.now() - (kept.at || 0)) / 18e4); if (k > 0.04) st.hurt = { k, part: kept.part || 'hip', side: kept.side || 'R' }; }   // what hurt him the last time may still hurt a little
const keep = () => { if (ALT || !st.bornOnce || !st.came) return; const n = st._n, w = st.told ? kept.ways || [] : [...(kept.ways || []), st.came].slice(-4); st.told = true;
  kept = { ways: w, s: st.side0 || kept.s, at: Date.now(), en: +(n ? n.energy : 0.8).toFixed(2), sore: +hurtK().toFixed(2), part: st.hurt && st.hurt.part, side: st.hurt && st.hurt.side, sat: (st.sitK || 0) > 0.5 ? 1 : 0, stir: +(st.arousal || 0).toFixed(2) }; try { localStorage.setItem('hugo.kept', JSON.stringify(kept)); } catch {} };
if (!ALT) { addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); }); setInterval(keep, 4000); }
// the outline of what of him is neither arm nor leg: hips, back, the pack on it; and his head
let CORE = null;
function core() { if (CORE) return CORE; limb(B.hips); const T = [], H = [], under = (q, b) => { for (let p = q; p; p = p.parent) if (p === b) return true; return false; }, lim = q => { for (let p = q; p; p = p.parent) if (HULL.own.has(p)) return p !== B.hips; return false; };
  model.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position, I = o.isSkinnedMesh ? o.geometry.attributes.skinIndex : null, W = I && o.geometry.attributes.skinWeight, of = b => (lim(b) ? null : under(b, skull) ? H : T), by = I ? o.skeleton.bones.map(of) : null, one = I ? null : of(o.parent); if (!I && !one) return;
    const step = Math.max(1, Math.floor(P.count / 3000)); for (let i = 0; i < P.count; i += step) { let L = one; if (I) { let m = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, m)) m = c; L = by[I.getComponent(i, m)]; } if (L) L.push({ o, i, p: new THREE.Vector3().fromBufferAttribute(P, i) }); } });
  // points of different parts lie in different frames: they are compared where they are drawn now, in his own frame
  const inv = model.matrixWorld.clone().invert(), pick = (L, n) => { for (const v of L) { drawnAt(v); v.w = _lv.clone().applyMatrix4(inv); v.d = 1e9; } const out = [], add = q => { if (!q || !(q.d > 0)) return; out.push(q); for (const v of L) v.d = Math.min(v.d, v.w.distanceToSquared(q.w)); }, best = f => { let q = null, m = -1e9; for (const v of L) { const d = f(v); if (d > m) { m = d; q = v; } } return q; };
    for (let k = 0; k < n; k++) { const h = 1 - 2 * (k + 0.5) / n, a = k * 2.39996, c = Math.sqrt(1 - h * h), x = c * Math.cos(a), z = c * Math.sin(a); add(best(v => v.w.x * x + v.w.y * h + v.w.z * z)); } for (let k = 0; k < n / 3; k++) add(best(v => v.d)); return out; };
  return (CORE = { T: pick(T, 36), H: pick(H, 18) }); }
// where on his name there is room for all of him, lying: hips at x, head on the side away from s; and for his swing (hx: about where he hangs) between the edges of the view
function lyingRoom() { const z = CFG.size, bx = castBoxes(), top = O.y + barH(); let best = null;
  for (const f of floors) { if (!f.name || f.y < top + z * 0.6 || f.y > O.y + innerHeight - 8) continue; const over = floors.filter(q => q.name && q.y < f.y - z * 0.2);
    for (let x = f.x1 + 0.5 * z; x <= f.x2 - 0.5 * z; x += 3) for (const s of [1, -1]) { const l = Math.min(x - s * 0.62 * z, x + s * 0.48 * z), r = Math.max(x - s * 0.62 * z, x + s * 0.48 * z); if (l < f.x1 - 0.04 * z || r > f.x2 + 0.04 * z || over.some(q => q.x1 < r && q.x2 > l)) continue;
      let m = 0.3 * z; for (const q of bx) if (q.b > pgy(f.y) - z && q.t < pgy(f.y) + 8) m = Math.min(m, Math.max(q.l - pgx(r), pgx(l) - q.r)); if (m < 0) continue; const hx = x - s * 1.25 * z, w = m + (s === (kept.s || -1) ? 0 : 0.1 * z) + 0.05 * Math.min(x - f.x1, f.x2 - x) - Math.max(0, O.x + z - hx, hx - O.x - innerWidth + z); if (!best || w > best.w) best = { f, x, s, w }; } }
  return best; }
// hanging by his hands: a pendulum, his grip and what it has to hold
function hangs(C, dt) { const z = CFG.size, s = C.s, le = Math.max(0.6 * C.full, C.len) * 1.15, H = C.H, near = s > 0 ? 'R' : 'L', far = s > 0 ? 'L' : 'R', out = C.len >= C.full * 0.8, up = C.drop > 0.35 * z && out && Math.abs(C.al) < 0.7; C.T = (C.T || 0) + dt;
  C.vl += ((C.len < C.full ? z * (1.15 + 0.9 * C.haste) * Math.min(1, 0.25 + (C.full - C.len) / (0.3 * z)) : 0) - C.vl) * Math.min(1, dt * 12); C.len = Math.min(C.full, C.len + C.vl * dt);
  C.da += (-(GT / le) * Math.sin(C.al) - 0.9 * C.da + (up ? 0.42 * GT / le * Math.sign(C.da || 1) : 0)) * dt; C.al += C.da * dt;
  const n = (H.L.on ? 1 : 0) + (H.R.on ? 1 : 0), T = Math.max(0.2, Math.cos(C.al) + le * C.da * C.da / GT) * (C.len > 0 ? 1 : 0.4); C.tire += T / n * dt * (0.75 + 0.45 * C.haste); const cap = C.grip * Math.exp(-C.tire / 0.95), weak = st.hurt ? st.hurt.side : far;
  for (const q of [near, far]) if (H[q].on) { H[q].k = Math.max(0, H[q].k + (T / n - cap * (q === weak ? 1 - C.odd : 1)) * dt * (C.da > 0.6 && C.al > -0.25 ? (n > 1 ? 5 : 1.9) : 0)); if (H[q].k > 0.32) H[q].on = false; }   // (his fingers open on the way forward, they clench on the way back)
  if (H.L.on !== H.R.on) C.yw -= s * 20 * T * dt; C.yaw += C.yw * dt; if (C.yaw * s < 0.08) { C.yaw = 0.08 * s; C.yw *= 0.5; } }
const COM = 0.13;   // his weight lies this much of him above his hips
// Over the bar by his hands. He comes with the swing his haste gives him and hangs from its edge; far above the letters he swings to get over to them. What his fingers can hold comes from how rested and how sore he is
// and goes with every moment they carry him; what they have to hold from the swing. One hand goes first; the longer the other still holds, the further it turns him: he comes down on his back or on his side.
// FALLS off since 12-26 (judged 4 and 5 of 10: his hands are not seen before he slips, getting up he drops into a gap and is lifted back): he comes by his hands only where he can let himself down to the letters. index.html leaves that way out where it is too far; ?debug&falls puts the falls back in both.
const FALLS = /[?&]debug\b.*[?&]falls\b/.test(location.search);
function comeOver() { const q = lyingRoom(); if (!q) return false; const z = CFG.size, hy = O.y + barH() - 1, full = SPINE + ARMLEN * 0.95, haste = Math.max(0.15, Math.min(1, 0.25 + 0.9 * (kept.stir ?? 0.3))), en = kept.en ?? 0.8, drop = footY(q.f, q.x) - hy - full - HIPH; if (!FALLS && drop > 0.35 * z) return false;
  Object.assign(st, { goal: null, route: null, dropF: null, away: 0, z: 0, zs: 0, peek: false, floor: null, air: false, hop: false, vx: 0, vy: 0, amt: 0, sitK: 0, turn: null, x: q.x, dir: q.s, yaw: q.s * 1.45, mode: 'climb', bornOnce: true, wasBorn: true, side0: q.s, came: 'hands' });
  const C = st.climb = { own: TUM, f: q.f, s: q.s, hx: q.x, len: -HIPH * 0.9, vl: 0, full, drop, haste, P: { x: q.x, y: hy - HIPH * 0.9 }, V: { x: 0, y: 0 }, al: 0.12, da: -1 - 2.3 * haste, th: 0.12, odd: Math.min(0.5, Math.max(0, haste - 0.32) + 0.4 * hurtK()), w: 0, yaw: q.s * 1.45, yw: 0, ph: 'over', t0: t, tire: 0, grip: FALLS ? (0.52 + 0.55 * en - 0.4 * hurtK()) * (1.06 - 0.2 * K) : 1e9, H: { L: { on: true, k: 0 }, R: { on: true, k: 0 } }, pts: [], F: null, ik: 0, hb: 0, sev: 0, still: 0, pain: 0 };
  { const D = structuredClone({ ...C, own: null, f: null }); for (let i = 0; i < 300 && (D.H.L.on || D.H.R.on); i++) hangs(D, 1 / 60); if (!D.H.L.on && !D.H.R.on) { const v = Math.max(0, D.len) * D.da, vy = D.vl - v * Math.sin(D.al), h = footY(q.f, q.x) - hy - Math.max(0, D.len) * Math.cos(D.al) - 0.12 * z; C.hx -= q.s * (Math.max(0, D.len) * Math.sin(D.al) + v * Math.cos(D.al) * (Math.sqrt(vy * vy + 2 * GT * Math.max(0, h)) - vy) / GT); C.P.x = st.x = C.hx; } }   // where he goes over the bar comes from where the letters have room for him
  st.y = st.climb.P.y + HIPH; ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: q.x, y: footY(q.f, q.x), side: 0, dur: 1.4 }); return true; }
const GT = CFG.size * 7.5;   // a body his size falls as heavy as it is: the page's 1400 px/s2 is four times that for the phone's 64 px, and he dropped like a toy
const TUM = {
  step(C, dt) { const z = CFG.size, s = C.s, k = t - C.t0; st.turn = null; if (!refloor(C.f)) { st.climb = null; st.mode = 'walk'; st.air = true; st.hop = false; st.vx = C.V.x; st.vy = Math.max(0, C.V.y); return; }
    C.runs = lineRuns(C.f);
    if (C.ph === 'over') { const hy = O.y + barH() - 1, H = C.H; hangs(C, dt);
      C.th = C.al; C.P.x = C.hx + s * Math.max(0, C.len) * Math.sin(C.al); C.P.y = hy + (C.len > 0 ? C.len * Math.cos(C.al) : C.len); st.x = C.P.x; st.y = C.P.y + HIPH;
      if (!H.L.on && !H.R.on) { const v = (Math.max(0, C.len) - COM * z) * C.da; C.V = { x: s * v * Math.cos(C.al), y: C.vl - v * Math.sin(C.al) }; C.w = C.da * 0.8 + 0.3; C.ph = 'air'; C.t1 = t; (st.arrLog ||= []).push({ t: +t.toFixed(2), ev: 'slips', al: +C.al.toFixed(2), w: +C.w.toFixed(2), yaw: +C.yaw.toFixed(2), yw: +C.yw.toFixed(2) }); return; }
      if (C.drop <= 0.35 * z && C.len >= C.full && Math.abs(C.al) < 0.16 && Math.abs(C.da) < 0.9) { st.letDown = true; st.climb = null; st.mode = 'walk'; st.air = true; st.hop = true; st.vx = s * C.len * C.da * 0.5; st.vy = 0; st.dropF = C.f; st.x = C.P.x; st.y = C.P.y + HIPH; (st.arrLog ||= []).push({ t: +t.toFixed(2), ev: 'lets himself down' }); ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x: st.x, y: footY(C.f, st.x), sit: false }); }   // his feet are just over the letters: he lets himself down onto them
      return; }
    const down = C.ph !== 'air', drive = C.ph === 'props', I = drive ? 0 : 1 / (0.11 * z * z), hs = 1 / 240; let hit = 0, hu = 0;
    if (!down) { const y = inkUp(C.runs, C.P.x) ?? C.f.y, h = Math.max(1, y - C.P.y - 0.12 * z), T = (Math.sqrt(C.V.y * C.V.y + 2 * GT * h) - C.V.y) / GT; C.left = T; C.w += Math.max(-7, Math.min(7, ((1.42 - C.th) / Math.max(0.08, T) - C.w) * 5)) * dt; }   // on the way down he throws his arms about; that turns him a little
    C.yaw += C.yw * dt; if (C.yaw * s < 0.06) { C.yaw = 0.06 * s; C.yw = 0; }
    const u0 = -COM * z, Q = { x: C.P.x + u0 * Math.sin(C.th) * s, y: C.P.y + u0 * Math.cos(C.th) }, W = C.V;   // in the air and on the ground he turns about his weight, not about his hips
    for (let r = dt; r > 1e-6; r -= hs) { const h = Math.min(hs, r); W.y += GT * h; Q.x += W.x * h; Q.y += W.y * h; C.th += C.w * h; const c = Math.cos(C.th), q = Math.sin(C.th); let on = 0, deep = 0;
      for (let it = 0; it < 3; it++) for (const p of C.pts) { const u = p[0] - u0, v = p[1], dx = (u * q + v * c) * s, dy = u * c - v * q, y = inkUp(C.runs, Q.x + dx); if (y === null || Q.y + dy < y + p[2]) continue; on++; deep = Math.max(deep, Q.y + dy - y - p[2]);
        const ly = -u * q - v * c, lx = (u * c - v * q) * s, vy = W.y + C.w * ly; if (vy > 0) { const J = vy / (1 + ly * ly * I); W.y -= J; C.w -= J * ly * I; if (J > hit) { hit = J; hu = p[0]; } const vx = W.x + C.w * lx, m = 0.45 * J, F = Math.max(-m, Math.min(m, -vx / (1 + lx * lx * I))); W.x += F; C.w += F * lx * I; } }
      if (on) { Q.y -= Math.min(deep * 0.12, 0.5 * K + deep * 0.02); if (!drive) C.w *= Math.exp(-h * 8); W.x *= Math.exp(-h * 7); } }
    C.P.x = Q.x - u0 * Math.sin(C.th) * s; C.P.y = Q.y - u0 * Math.cos(C.th);
    if (hit > 0.6 * z && !down) { C.ph = 'down'; C.t2 = t; C.sev = Math.min(1, hit / (6.5 * z)); C.shut = t + 0.5 + 0.6 * C.sev; const on = Math.abs(C.yaw) < 0.75 ? 'side' : 'back'; C.on = on; kickDust(C.P.x, C.P.y + 0.1 * z, 6 + Math.round(5 * C.sev)); st.landY = C.P.y; const k0 = Math.min(1, 0.45 + 0.6 * C.sev); st.hurt = { k: Math.max(hurtK(), k0), part: on === 'side' || Math.abs(hu) < 0.14 * z ? 'hip' : 'back', side: s > 0 ? 'R' : 'L' }; st.fellAt = t; st.shaken = C.sev; ENV.REL?.ev(WHO, 'fell', null, Math.min(0.8, C.sev), { x: C.P.x, y: C.P.y });
      (st.arrLog ||= []).push({ t: +t.toFixed(2), ev: 'lands on his ' + on, v: Math.round(hit), th: +C.th.toFixed(2), yaw: +C.yaw.toFixed(2) }); C.yw *= 0.35; }
    const en = 1 - tiredK(); st.x = C.P.x; st.y = (inkUp(C.runs, C.P.x, 0.1 * z) ?? C.f.y); if (!down) st.y = Math.max(C.P.y + 0.2 * z, Math.min(st.y, C.P.y + HIPH));
    C.yw *= Math.exp(-dt * (down ? 7 : 0)); const still = Math.abs(C.w) < 0.5 && Math.hypot(C.V.x, C.V.y - GT * hs) < 0.35 * z; C.still = still ? C.still + dt : 0;
    if (C.ph === 'down' && ((C.still > 0.12 && t - C.t2 > 0.3) || t - C.t2 > 1.2)) { C.ph = 'lies'; C.t3 = t; C.rest = 0.7 + 1.3 * C.sev + 0.6 * (1 - en); }
    else if (C.ph === 'lies' && t - C.t3 > C.rest) { C.ph = 'rolls'; C.t4 = t; }
    else if (C.ph === 'rolls') { const a = C.yaw * s, v = 2.4 * (0.6 + 0.5 * en) * Math.min(1, (t - C.t4) * 3); C.yaw = s * Math.max(0.05, a - v * dt * Math.min(1, 0.25 + a)); if (a < 0.12 && t - C.t4 > 0.35) { C.ph = 'props'; C.t5 = t; C.w = 0; C.hand = null; } }
    else if (C.ph === 'props') { const h = hurtK(), u = Math.max(0, Math.min(1, C.th / 1.5)); C.pain = Math.max(0, C.pain + dt * (C.stop ? -1.9 : 1.15 * h * (0.5 + u))); if (C.pain > 1) C.stop = true; else if (C.pain < 0.3) C.stop = false;   // it hurts: he stops half way, breathes, and goes on
      const want = C.stop || t - C.t5 < 0.25 ? 0 : (1 + 1.05 * en) * (1 - 0.35 * h) * (0.55 + 0.75 * (1 - u)) * Math.min(1, C.th / 0.22 + 0.12); C.w += (-want - C.w) * Math.min(1, dt * 7);
      if (C.th < 0.05) { const f = C.f, x = C.P.x; st.give = { x: 0, y: 0, P: { ...C.P } }; Object.assign(st, { climb: null, floor: f, x, y: footY(f, x), mode: 'sit', sitK: 1, amt: 0, dir: s, yaw: C.yaw, sitAt: t, idleUntil: t + 1.4 + 2.6 * h, away: 0, awayT: t }); st.swing = 0.2; st.swingV = -0.6; ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x, y: st.y, sit: true }); (st.arrLog ||= []).push({ t: +t.toFixed(2), ev: 'sits up' }); } } },
  pose(C) { const s = C.s, near = s > 0 ? 'R' : 'L', far = s > 0 ? 'L' : 'R'; rot(B.hips, 0);
    if (C.ph === 'over') { const v = Math.max(-1, Math.min(1, C.da / 4)), up = 0.25 + 0.75 * Math.max(0, Math.sin(C.al)) + 0.25 * v; rot(B['thigh' + near], -0.35 - 0.8 * up, 0, 0); rot(B['shin' + near], 0.5 + 0.5 * (1 - v)); rot(B['thigh' + far], -0.1 - 0.75 * up, 0, 0); rot(B['shin' + far], 0.35 + 0.6 * (1 - v));
      arm('L', [0.2, 1, 0.2], [0.1, 1, 0.12]); arm('R', [0.2, 1, 0.2], [0.1, 1, 0.12]); return; }
    if (C.ph === 'air') { const u = t - C.t1, soon = 1 - Math.min(1, Math.max(0, ((C.left ?? 0.4) - 0.07) / 0.16)), a = 2.4 - u * 9; rot(B['thigh' + near], -1.05 - 0.25 * Math.sin(u * 13), 0, 0); rot(B['shin' + near], 0.75 + 0.4 * Math.sin(u * 13 + 1)); rot(B['thigh' + far], -0.8 + 0.3 * Math.sin(u * 13), 0, 0); rot(B['shin' + far], 0.95 - 0.4 * Math.sin(u * 13 + 1));   // his hands go after the edge, then round, then behind him for the ground
      const w = (o, q) => [q[0] + (o[0] - q[0]) * soon, q[1] + (o[1] - q[1]) * soon, q[2] + (o[2] - q[2]) * soon], bk = [0.55, -0.45, -0.75], bf = [0.35, -0.8, -0.55]; arm(near, w(bk, [0.45, Math.cos(a), Math.sin(a)]), w(bf, [0.35, Math.cos(a - 0.5), Math.sin(a - 0.5)])); arm(far, w(bk, [0.45, Math.cos(a + 1.3), Math.sin(a + 1.3)]), w(bf, [0.35, Math.cos(a + 0.8), Math.sin(a + 0.8)])); return; }
    const lie = Math.max(0, Math.min(1, Math.abs(Math.sin(C.yaw)))), dr = C.ph === 'down' ? 0 : smo((t - (C.t3 || t)) / 0.9); C.lie = lie;
    // on his back: one knee drawn up, the other leg lies; on his side: both drawn up, as he sits. Sitting up they come down over the edge
    const up = C.ph === 'props' ? smo(1 - C.th / 1.2) : 0, m = (side, sit, back) => side + (sit - side) * up + (back - side - (sit - side) * up) * lie; rot(B['thigh' + near], m(-1.15 - 0.12 * dr, -1.52, -0.95 - 0.5 * dr), 0, 0); rot(B['shin' + near], m(1.05 + 0.25 * dr, 1.4, 1.3)); rot(B['thigh' + far], m(-0.75 - 0.35 * dr, -1.52, -0.35), 0, 0); rot(B['shin' + far], m(0.85 + 0.4 * dr, 1.45, 0.45));
    arm(near, [0.3, -0.75, 0.35], [-0.2, -0.75, 0.55]); arm(far, [0.25, -0.6, 0.6], [-0.55, -0.35, 0.75]); },
  late(C) { const s = C.s, lie = C.lie || 0, k = t - C.t0;   // his back and his head: after the frame's own breath and glances
    if (C.ph === 'over') { rot(B.chest, 0.1 - 0.12 * Math.sin(C.al), 0, 0); rot(B.head, 0.45, -s * 0.55, 0); return; }
    if (C.ph === 'air') { const soon = 1 - Math.min(1, Math.max(0, ((C.left ?? 0.4) - 0.05) / 0.2)); rot(B.chest, 0.25 * soon - 0.05, 0, 0); rot(B.head, 0.65 * soon - 0.2, -s * 0.35 * Math.abs(Math.sin(C.yaw)), 0); return; }
    const br = Math.sin(k * (C.ph === 'lies' ? 5.2 : 3.6)) * 0.05, st0 = C.ph === 'down' ? 1 : 0, up = C.ph === 'props' ? 1 - Math.max(0, Math.min(1, C.th / 1.4)) : 0, roll = C.ph === 'lies' ? Math.sin((t - C.t3) * 2.3) * 0.22 : 0;
    rot(B.chest, 0.22 + br + 0.12 * st0 + 0.12 * up, 0, s * 0.1 * (1 - lie) * up); rot(B.head, (C.hb || 0) * lie + 0.16 * up, -s * (0.55 * lie + roll), (C.hz || 0) * (1 - lie)); if (t < (C.shut || 0) || C.stop) for (const e of eyes) e.scale.y = 0.12; },
  place(C, dt) { const z = CFG.size, s = C.s; putBody(C); const near = s > 0 ? 'R' : 'L', far = s > 0 ? 'L' : 'R', c = Math.cos(C.th), q = Math.sin(C.th);
    if (FOOT.L && FOOT.R) { const A = { L: { ...at(FOOT.L) }, R: { ...at(FOOT.R) } }, hipP = C.P;   // each foot falls by itself once his hips are down, and lies on what it meets
      if (!C.F || C.ph === 'over' || C.ph === 'air') { const o = C.F; C.F = {}; for (const f of ['L', 'R']) C.F[f] = { x: A[f].x, y: A[f].y, vx: o && dt > 0 ? (A[f].x - o[f].x) / dt : 0, vy: o && dt > 0 ? (A[f].y - o[f].y) / dt : 0 }; C.ik = 0; if (C.ph === 'air') for (const f of ['L', 'R']) { const y = (inkUp(C.runs, A[f].x, 0.04 * z) ?? 1e9) - 0.055 * z; if (A[f].y > y) { reach(f, A[f].x, y); C.F[f].y = y; C.F[f].vy = 0; } } }   // his feet are down before he is: the knees give
     
      else { const lies = C.ph !== 'props' || C.th > 1.12; C.ik += ((lies ? 1 : 0) - C.ik) * Math.min(1, dt * (lies ? 16 : 5));
        for (const f of ['L', 'R']) { const F = C.F[f]; F.vy = Math.min(F.vy + GT * dt, 9 * z); if (F.on) F.vx = 0; F.x += Math.max(-7 * z, Math.min(7 * z, F.vx)) * dt; F.y += F.vy * dt; if (C.ph === 'lies' || C.ph === 'rolls') { const X = hipP.x + s * (f === near ? 0.24 : 0.35) * z, d = X - F.x, l = Math.max(0, t - C.t3 - (f === near ? 0.5 : 0.9)); if (l > 0) F.x += Math.sign(d) * Math.min(Math.abs(d), 0.5 * z * dt); }
          const dx = F.x - hipP.x, dy = F.y - hipP.y, d = Math.hypot(dx, dy), M = LEGLEN * 0.96; if (d > M) { F.x = hipP.x + dx * M / d; F.y = hipP.y + dy * M / d; } const y = (inkUp(C.runs, F.x, 0.04 * z) ?? C.f.y + 0.25 * z) - 0.055 * z; F.on = F.y >= y; if (F.on) { F.y = y; F.vy = 0; }
          if (C.ik > 0.02) reach(f, A[f].x + (F.x - A[f].x) * C.ik, A[f].y + (F.y - A[f].y) * C.ik); } } }
    // hands
    if (C.ph === 'over') { const hy = O.y + barH() - 2; for (const f of ['L', 'R']) { const h = C.H[f]; h.w = (h.w ?? 1) + ((h.on ? 1 : 0) - (h.w ?? 1)) * Math.min(1, dt * 16); if (h.w > 0.03) handTo(f, C.hx + (f === near ? 0.05 : -0.05) * z * s, hy + h.k * 0.1 * z, h.w, [0.4, -0.5, 0.6]); } }
    else if (C.ph !== 'air') { const h = C.h ||= { hip: 0, low: 0 }, lies = C.ph !== 'down', sh = { ...at(B['arm' + near]) }, ink = x => inkUp(C.runs, x, 0.06 * z) ?? C.f.y + 0.1 * z, want = lies && t - C.t3 > 0.25 ? 1 : 0;
      const up = C.ph === 'props', a = C.lie || 0; h.hip += (want - h.hip) * Math.min(1, dt * 6); h.low += ((up && C.th > 0.12 ? 1 : 0) - h.low) * Math.min(1, dt * (up ? 9 : 6));
      const sore = a > (C.sore === far ? 0.7 : 0.35) ? near : far; if (C.sore !== sore) { C.sore = sore; h.hip = 0; }   // on his back the hand on our side has the place, on his side the upper one
      if (h.low > 0.02) { if (!C.hand) { C.hand = { x: sh.x - s * 0.04 * z }; C.hand.y = ink(C.hand.x) - 0.045 * z; } handTo(near, C.hand.x, C.hand.y, h.low, [0.3, -0.2, -1]); }
      if (h.hip > 0.02) handTo(sore, C.P.x - q * s * 0.06 * z, C.P.y - (0.02 + 0.09 * q) * z, h.hip, [0.8, -0.2, 0.3]);
      h.lap = (h.lap || 0) + ((sore === near && lies ? 1 : 0) - (h.lap || 0)) * Math.min(1, dt * 5); if (h.lap > 0.02) handTo(far, C.P.x + s * (-0.17 * q + 0.12 * c) * z, C.P.y - (0.17 * c + 0.12 * q) * z, h.lap, [0.9, -0.3, 0.2]);   // the other one lies on his belly
      for (const f of ['L', 'R']) if (!(f === near && h.low > 0.5)) { const p = at(B['hand' + f]), y = ink(p.x) - 0.04 * z; if (p.y > y && C.th > 0.5) handTo(f, p.x, y, 1, [0.5, 0.2, -0.8]); } }   // an arm comes down on the letters, not through them
   
    // what of him can touch, for the next step; and his head comes to rest on what is under it
    view.updateMatrixWorld(true); if (ALT) alt.pose(); const M = core(), own = g => p => { const a = drawnAt(p), dx = a.x - C.P.x, dy = a.y - C.P.y; return [dx * s * q + dy * c, dx * s * c - dy * q, g]; }; C.pts = [...M.T.map(own(-0.018 * z)), ...M.H.map(own(0.045 * z))];   // (his head: the neck gives)
   
    if (C.ph !== 'over' && C.ph !== 'air') { let g = 1e9; for (const p of M.H) { const a = drawnAt(p), y = inkUp(C.runs, a.x, 2); if (y !== null) g = Math.min(g, y - a.y); } if (g < 1e8) { const r = Math.max(-1, Math.min(1, g / (0.08 * z))) * 4 * dt, up = C.ph === 'props' && C.th < 1.2; C.hb = up ? C.hb * Math.exp(-dt * 5) : Math.max(-0.75, Math.min(0.85, (C.hb || 0) - r)); C.hz = up ? (C.hz || 0) * Math.exp(-dt * 5) : Math.max(-0.6, Math.min(0.6, (C.hz || 0) + r * s)); C.hg = g; } } }
};
// A sore leg: he is off it sooner than off the other, and leans over it while it carries him; it wears off with the minutes
const limp = () => { const h = hurtK(); if (h < 0.05) return 1; return (1 - 0.32 * h) * (1 + 0.5 * h * Math.cos(2 * Math.PI * (st.ph - (st.hurt.side === 'L' ? 0.25 : 0.75)))); };
// is the name in the view? (the page can be loaded further down: he comes in there then)
// lying he takes more room along his ledge than on his feet: the others stop beside him, not over him
const lying = () => { const C = st.climb; return C && C.own === TUM && C.ph !== 'over' && C.ph !== 'air' ? { x: st.x - O.x + scrollX - C.s * 0.14 * CFG.size * Math.sin(C.th), r: bodyR() * (1 + 1.1 * Math.sin(Math.max(0, Math.min(1.57, C.th)))), headH: CFG.size * 0.95 } : null; };
const nameHere = () => { const h = document.querySelector('#mast h1'), r = h && h.getBoundingClientRect(); return !!r && r.top > barH() && r.top < innerHeight - CFG.size * 0.2; };
// Down the rope that has hung there since the first picture: he takes that very line (rope.js)
function ropeIn() { const q = window.__castPH.rope && window.__castPH.rope(); if (!q || !packPose) return false; const hx = q.hook.x + O.x; let b = null;
  for (const f of floors) if (f.name && f.y > O.y && f.y < O.y + innerHeight) for (let x = Math.max(f.x1 + HALF_W * 0.6, hx - CFG.size); x <= Math.min(f.x2 - HALF_W * 0.6, hx + CFG.size); x += 1) { const d = Math.abs(x - hx) + (f.y - O.y) * 0.2; if (Math.abs(x - hx) < CFG.size * 0.9 && (!b || d < b.d) && onFloor(f, x) && standInk(f, x) && clear(x, f.y, CFG.size + 4, 0)) b = { f, x, d }; }
  if (!b) return false; Object.assign(st, { goal: null, route: null, dropF: null, away: 0, z: 0, zs: 0, peek: false, floor: null, air: false, hop: false, x: b.x, y: ropeTop(), vx: 0, vy: 0, dir: b.x < O.x + innerWidth / 2 ? 1 : -1, amt: 0, sitK: 0, mode: 'climb', yaw: null, bornOnce: true, wasBorn: true, came: 'rope' });
  st.climb = { f: b.f, down: true, rope: true, wait: true, born: { sit: false }, t0: t, k: -1, y0: ropeTop(), yTo: footY(b.f, b.x), x0: b.x, xTo: null, hk: { x: q.hook.x + O.x, y: q.hook.y + O.y, el: q.hook.el, fixed: true } };
  ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: b.x, y: footY(b.f, b.x), side: 0, dur: 0.7 }); return true; }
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
    const now = performance.now(), rest = SIDEWAYS ? 500 : 300; if (now - realm.at < rest) return false; if (scanAt < realm.at + rest - 50) { dirty = true; return false; }
    if (!SIDEWAYS) { const q = realm.from, way = q ? Math.hypot(q.x - innerWidth * 0.25, Math.max(0, innerHeight - q.y)) / (CFG.size * 9) * 1000 : 0; if (now - realm.at < Math.min(700, way)) return false; if (sideUp()) return true; dirty = true; if (now - realm.at < 4000) return false; }   // from where he sat down to the lower edge takes him as long as it would; then up its side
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
  // How he comes in is settled since before the first paint (index.html, out of what he wrote down the last time). Sitting there: his picture has been there from the first, and he takes that very seat over
  // (owner 12-24: "Hugo never loads"). Down his rope: it has hung there from the first. Over the bar by his hands: nothing of him is there before.
  if (!simple() && !st.wasBorn && nameHere()) { const P = window.__castPH, way = P && P.way ? P.way() : 'sit', now = performance.now(); if (way !== 'sit') {
    if (!st.warm) { if (st.warm == null) { st.warm = false; warmUp().then(() => { st.warm = true; }); } return false; } st.liveAt ??= now; if (!packPose && now - st.liveAt < 4000) return false;   // with his pack on, or it would be on his back all at once
    if (!floors.some(f => f.name) && now - st.liveAt < 4000) return false;
    if (way === 'rope') { if (ropeIn()) return true; if (now - st.liveAt < 1200) return false; } P.dropRope(); if (comeOver()) return true; if (now - st.liveAt < 1500) return false; st.came = 'side'; st.wasBorn = true; } }
  if (!simple() && !st.wasBorn) { const o = window.__castPH && window.__castPH.at('hugo'), mr = document.getElementById('mast')?.getBoundingClientRect(), nm = floors.find(f => f.name && f.y > O.y && f.y < O.y + innerHeight), want = !nm ? null : o && mr ? o.x + mr.left + O.x : sit && tgt ? solidSeat(tgt.f) : null; let q = null, bd = 1e9;
    if (want != null) for (const f of floors) if (f.name && (!o || !mr || Math.abs(f.y - (o.y + mr.top + O.y)) < CFG.size * 0.4)) for (let x = Math.max(f.x1 + HALF_W * 0.6, want - CFG.size); x <= Math.min(f.x2 - HALF_W * 0.6, want + CFG.size); x += 0.5) if (Math.abs(x - want) < bd && sitRoom(x, f.y) && seatHolds(f, x)) { bd = Math.abs(x - want); q = { f, x }; }
    if (!q && nm && o && (st.bornSeatTries = (st.bornSeatTries || 0) + 1) < 90) return false;   // his picture sits there; the letters under it are not measured yet
    st.wasBorn = true; if (q) {
    Object.assign(st, { goal: null, route: null, dropF: null, away: 0, z: 0, zs: 0, peek: false, floor: q.f, air: false, hop: false, x: q.x, y: footY(q.f, q.x), vx: 0, vy: 0, dir: 1, amt: 0, sitK: 1, mode: 'sit', yaw: null, sitAt: t, bornOnce: true, idleUntil: t + 1e6, standIn: performance.now(), came: 'sit' });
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
    st.y = O.y - 1; const now = performance.now(); st.bornAt ??= now; if (!packPose && now - st.bornAt < 2500) return false; const ok = climbDown() || walkInSide() || climbIn() || leapIn();
    if (!ok) { if (now - st.bornAt < 3000) return false; Object.assign(st, { goal: null, route: null, dropF: null, floor: null, air: false, hop: false, x: tgt.x, vx: 0, vy: 0, amt: 0, sitK: 0, mode: 'climb' }); st.climb = { f: tgt.f, out: true, t0: t - 9, x0: tgt.x, hx: tgt.x, vy: -CFG.size * 0.1, v: 0, ph: 'hang', u: 1 }; }   // no way in here now: he waits over the bar and looks for one, he is not faded in
    st.came ??= 'rope';
    st.bornOnce = true; st.bornAt = null; ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: st.x, y: ty, side: 0, dur: 1 }); if (returning) st.pendGest = { name: 'wave', dur: 2.4, side: 1, amp: 1, any: true };
    return true;
  }
  st.fallTo = { f: tgt.f, sit };
  st.floor = null; st.air = true; st.hop = false; st.x = tgt.x; st.y = Math.min(O.y - 8, ty - CFG.size * 2); st.vx = 0; st.vy = 0; st.dir = tgt.x < O.x + innerWidth / 2 ? 1 : -1; st.mode = 'walk'; st.amt = 0; st.ph = Math.random(); st.bornOnce = true;
  ENV.MORTAL?.signal?.(WHO, 'BODY_READY', { x: tgt.x, y: ty, side: 0, dur: 0.7 });   // the dove's cue: he is coming down here
  if (returning) st.pendGest = { name: 'wave', dur: 2.4, side: 1, amp: 1, any: true };
  return true;
}
// Up the side of the thing he lives on, hand over hand and foot over foot (owner 12-26: "Void character super jumped from nowhere to top of the phone"): the phone in the sheet, the pictures of the list. He holds
// on to its drawn edge from outside, facing it; each hand and each foot has its place on that edge and leaves it only for the next, never both hands nor both feet at once. The edge belongs to the page: whatever
// scrolls carries him with it. a: how far along the edge, up the side (below 0), round the corner (0 to arc), in along the top.
const edgeOf = (W, a) => { if (a <= 0) { const k = W.box ? -a - W.len : 0; if (k <= 0) return { x: W.e, y: W.y0 - a, n: 0 }; const m = Math.min(1, k / W.arc) * Math.PI / 2; return k < W.arc ? { x: W.e - W.d * W.r * (1 - Math.cos(m)), y: W.y0 + W.len + W.r * Math.sin(m), n: -m } : { x: W.e - W.d * (W.r + k - W.arc), y: W.bot, n: -m }; } const n = Math.min(1, a / W.arc) * Math.PI / 2; return a < W.arc ? { x: W.e - W.d * W.r * (1 - Math.cos(n)), y: W.y0 - W.r * Math.sin(n), n } : { x: W.e - W.d * (W.r + a - W.arc), y: W.top, n }; };   // n: which way out of it is, 0 sideways, a quarter turn: up, a quarter turn back: down (the phone's lower corner, W.len below the upper one)
const held = (W, a) => a >= -0.5 || (W.box && -a <= W.len + W.arc + 0.2 * CFG.size) || W.L.some(q => W.y0 - a >= q[0] - 0.6 && W.y0 - a <= q[1] + 0.6);   // is something drawn there
function ladder(f) { const z = CFG.size, el = f.el, r = el.getBoundingClientRect(), img = el.tagName === 'IMG', l = img ? f.x1 : r.left + O.x, w = img ? f.x2 : r.right + O.x, d = l - O.x > z * 0.42 || l - O.x > O.x + innerWidth - w ? -1 : 1, R = Math.max(2, img ? 0.04 * z : parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0), top = f.y, e = d < 0 ? l : w, y0 = top + R, L = [[y0, r.bottom + O.y - (img ? 1 : R)]];
  if (img) for (const m of (host.closest('.mindex') || host).querySelectorAll('.mrow')) { const q = m.getBoundingClientRect(), i = m.querySelector('img.th'), T = i && window.INK && window.INK.picTop && window.INK.picTop(i), b = i && i.getBoundingClientRect(); if (parseFloat(getComputedStyle(m).borderTopWidth) > 0) L.push([q.top + O.y, q.top + O.y]); if (parseFloat(getComputedStyle(m).borderBottomWidth) > 0) L.push([q.bottom + O.y - 1, q.bottom + O.y - 1]); if (i !== el && T && b.top > r.top && b.left + O.x + T[0].x1 <= e + 1) L.push([b.top + O.y + Math.min(...T.map(u => u.top)), b.bottom + O.y - 1]); }   // the lines between the rows, the pictures below his
  return { el, f, d, e, r: R, arc: R * Math.PI / 2, top, y0, L, bot: r.bottom + O.y, box: !img, len: Math.max(0, L[0][1] - y0) }; }
function sideUp() { const z = CFG.size; let f = floors.find(q => q.box && (q.el.tagName === 'IMG' ? q.el.classList.contains('th') : q.el.classList.contains('phone')));
  if (!f) { const e = host.querySelector('.phone'), r = e && e.getBoundingClientRect(); if (r && r.width > 100 && !hidden(e)) { const c = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, i = c > 3 ? c - Math.sqrt(2 * c) : 0; f = { y: r.top + O.y, x1: r.left + O.x + i, x2: r.right + O.x - i, el: e, support: true, box: true, vis: true, bh: r.height, at: { t: 0, l: i, r: i } }; floors.push(f); } }   // the look round the page is not done yet, the phone is there
  if (!f || !FOOT.L) { if (DEBUG) (st.noSide ||= []).push([Math.round(performance.now() - realm.at), Math.round(scanAt - realm.at), floors.map(q => q.el.tagName + '.' + q.el.className).join(' ')]); return false; } const W = ladder(f), vb = O.y + innerHeight, s = -W.d; let xs = null;
  for (let k = 0; k < Math.min(1.6 * z, f.x2 - f.x1) && xs == null; k += 1.5) { const x = W.d < 0 ? Math.max(f.x1, W.e) + HALF_W * 0.5 + k : Math.min(f.x2, W.e) - HALF_W * 0.5 - k; if (sitRoom(x, f.y) && seatHolds(f, x)) xs = x; } xs ??= W.e - W.d * (W.r + 0.3 * z);
  const low = Math.max(...W.L.map(q => q[1])), start = W.top > vb - 0.2 * z ? W.top + 1.3 * z : low >= vb - (W.box ? 0 : 0.33 * z) ? vb + 0.5 * z : null, Y = start ?? Math.max(W.y0 + 0.2 * z, Math.min(W.L[0][1] - (W.box ? 0.2 : 0.4) * z, vb - 0.55 * z));
  Object.assign(st, { goal: null, route: null, dropF: null, away: 0, z: 0, zs: 0, peek: false, floor: null, air: false, hop: false, vx: 0, vy: 0, amt: 0, sitK: 0, turn: null, dir: s, yaw: s * 1.2, mode: 'climb', bornOnce: true, welcome: false, awayT: t });
  const C = st.climb = { own: FLK, f, W, s, b: W.y0 - Y, end: W.arc + Math.abs(xs - (W.e - W.d * W.r)), t0: t, ph: 'side', yaw: s * 1.2, th: -0.16, P: { x: 0, y: 0 }, hide: start == null ? 1 : 0, v: 0, hurry: Math.max(1, W.box ? Math.min(1.6, (Y - W.top) / (4.4 * z)) : Math.min(1.3, (Y - W.top) / (4.4 * z))), bT: null, vb: 0, n: t % 1, rest: 0, eff: 0, pump: 0, up: 0, hand: 'L', M: {} }; for (const q of ['hL', 'hR', 'fL', 'fR']) C.M[q] = { a: null, from: null, k: 1, w: 0 };
  FLK.at(C); (st.arrLog ||= []).push({ t: +t.toFixed(2), ev: start == null ? 'round from behind it' : 'up over the lower edge', y: Math.round(Y - O.y), way: Math.round(C.end - C.b) }); return true; }
const FLK = {
  body(C, b, pm = C.pump || 0) { const z = CFG.size, W = C.W, u = smo((b + 0.3 * z) / ((C.end + 0.3 * z) * 0.95)), p = edgeOf(W, b), th = -(0.12 + 0.06 * pm) * (1 - u) - 0.55 * Math.sin(Math.PI * u), o = (0.2 - 0.05 * pm) * z * (1 - u), x = p.x + W.d * o * (p.n < 0 ? Math.cos(p.n) : 1) + C.s * (C.hide || 0) * (W.box ? 0.47 : 0.62) * z, y = p.y - HIPH * u - (p.n < 0 ? o * Math.sin(p.n) : 0); return { x, y, th, u, sx: x - C.s * Math.sin(th) * SPINE, sy: y - Math.cos(th) * SPINE }; },
  at(C) { const q = FLK.body(C, C.b); C.P.x = q.x; C.P.y = q.y; C.th = q.th; C.u = q.u; st.x = q.x; st.y = Math.min(q.y + HIPH, C.u > 0.98 ? C.f.y : 1e9); return q; },
  // the highest hold a limb can take when his body is at b
  want(C, m, b) { const z = CFG.size, W = C.W, q = FLK.body(C, b, 0), hand = m[0] === 'h', hx = hand ? q.sx : q.x, hy = hand ? q.sy : q.y, R = hand ? ARMLEN * 0.96 : LEGLEN * 0.93, hi = hand ? b + 0.75 * z : b + (0.02 - 0.03 * (1 - q.u)) * z + (m === 'fL' ? 0.04 : -0.04) * z * q.u; for (let a = Math.min(hi, C.end + 0.35 * z); a > b - 0.75 * z; a -= 1) { if (!held(W, a)) continue; const p = edgeOf(W, a), l = hand ? 0 : 0.07 * z; if (Math.hypot(p.x + W.d * l * Math.cos(p.n) - hx, p.y - l * Math.sin(p.n) - hy) <= R) return a; } return null; },
  far(C, m, b) { const z = CFG.size, W = C.W, hand = m[0] === 'h', p = edgeOf(W, C.M[m].a), l = hand ? 0 : 0.07 * z, d = pm => { const q = FLK.body(C, b, pm); return Math.hypot(p.x + W.d * l * Math.cos(p.n) - (hand ? q.sx : q.x), p.y - l * Math.sin(p.n) - (hand ? q.sy : q.y)) / ((hand ? ARMLEN : LEGLEN) * 0.985); }; return C.u < 0.1 ? Math.max(d(0), d(1)) : d(0); },
  step(C, dt) { const z = CFG.size, M = C.M, en = 1 - tiredK(), W0 = C.W; st.turn = null; if (!refloor(C.f)) { st.climb = null; st.mode = 'walk'; st.air = true; return; } { const y = C.f.y - W0.top; if (y) { W0.top += y; W0.y0 += y; W0.bot += y; for (const q of W0.L) { q[0] += y; q[1] += y; } } }
    if (C.hide > 0) { C.hide = Math.max(0, C.hide - dt / 0.7 * (0.35 + 0.65 * Math.min(1, (t - C.t0) * 2.5))); }
    const wild = Math.min(1, Math.max(0, (st.scrollS || 0) - 500) / 900), go = Math.max(0, 1 - 0.8 * wild) * (C.hide > 0.4 ? 0 : 1), T = W0.box ? (C.u < 0.1 ? 0.135 : 0.16) * (1.1 - 0.2 * en) / C.hurry : (0.125 - 0.03 * en) / C.hurry, vm = z * (W0.box ? 1.2 + 0.2 * en : (1.9 + 0.4 * en) * C.hurry) * go, lead = C.v * T * 0.5;   // the page rushes: he clings to it
    for (const m in M) { const q = M[m]; if (q.k < 1) q.k = Math.min(1, q.k + dt / T); q.w = Math.max(0, Math.min(1, q.w + (q.a == null ? -6 : 9) * dt)); }
    const beat = C.W.box && C.u < 0.1 && C.b < -0.15 * z; if (beat) FLK.beat(C, dt, go);
    const moving = Object.keys(M).filter(m => M[m].k < 1); if (!beat && moving.length < 2) { let best = null, bl = moving.length ? 0.24 : 0.2; for (const m in M) { const q = M[m]; if (m[0] === 'f' && C.hide > 0.3) continue; if (q.k < 1 || moving.some(o => o[0] === m[0]) || (moving.length && moving[0][1] === m[1])) continue; if (m[0] === 'h' && C.u > 0.8) { q.a = null; continue; }   // one hand and the other foot, never two of a kind
        const a = FLK.want(C, m, C.b + lead); if (a == null) { if (q.a != null && FLK.far(C, m, C.b) > 1.02) q.a = null; continue; } const lag = q.a == null ? 1 : (a - q.a) / z + (FLK.far(C, m, C.b) > 0.97 ? 0.5 : 0) + (C.u > 0.9 && m[0] === 'f' ? 0.09 : 0); if (lag > bl && (q.a == null || Math.abs(a - q.a) > (C.u > 0.05 ? 0.05 : 0.22) * z)) { bl = lag; best = [m, a]; } }
      if (best) { const q = M[best[0]]; q.from = q.a ?? best[1] - 0.12 * z; q.a = best[1]; q.k = q.w < 0.05 ? 0.4 : 0; } }
    const on = m => M[m].a != null && M[m].k >= 1, feet = on('fL') + on('fR'), hands = on('hL') + on('hR'), seen = C.P.y - 0.6 * z < O.y + innerHeight; C.nh = hands ? 0 : (C.nh || 0) + dt;
    let v = !seen || C.still > 0.6 ? vm : feet + hands < 1 ? vm * 0.35 : vm * (feet + hands > 2 ? 1 : 0.85) * (C.u > 0.15 && C.u < 0.9 ? 0.8 : 1); C.v += (v - C.v) * Math.min(1, dt * 10); const b0 = C.b, q0 = FLK.body(C, C.b), q1 = FLK.body(C, C.b + 1), per = Math.max(0.5, Math.hypot(q1.x - q0.x, q1.y - q0.y)); let nb = Math.min(C.end, C.b + C.v * dt / per); if (beat) { nb = C.b + C.vb * dt; C.v = Math.max(0, C.vb); }
    if (seen && !(C.still > 0.6) && (nb > C.b)) for (const m of ['fL', 'fR', 'hL', 'hR']) if (on(m) && FLK.far(C, m, nb) > 1 && FLK.far(C, m, nb) > FLK.far(C, m, C.b)) { if (m[0] === 'h' && (hands > 1 || C.u > 0.2)) M[m].a = null; else if (m[0] === 'h' || feet < 2) { nb = C.b + (nb - C.b) * 0.15; C.v *= 0.8; C.vb *= 0.6; if (beat) C.bT = Math.min(C.bT, C.b + 0.01 * z); break; } }   // he goes only as far as what holds him reaches
    C.b = nb; C.still = C.b - b0 < 0.02 && !C.hide && go > 0.5 ? (C.still || 0) + dt : C.still > 0.6 ? C.still - dt * 0.8 : 0; FLK.at(C);
    if (C.b >= C.end - 0.3 && C.u > 0.98) { const f = C.f; canvas.style.clipPath = ''; Object.assign(st, { climb: null, floor: f, x: C.P.x, y: footY(f, C.P.x), mode: 'sit', sitK: 0, amt: 0, dir: C.s, yaw: C.yaw, sitAt: t, idleUntil: t + 3 + 3 * need(0), land: 0, away: 0, awayT: t }); if (!sitRoom(st.x, f.y)) st.mode = 'idle'; realm.sat = true; (st.arrLog ||= []).push({ t: +t.toFixed(2), ev: 'up on top', s: +(t - C.t0).toFixed(2) }); } },
  beat(C, dt, go) { const z = CFG.size, M = C.M, en = 1 - tiredK(), w = 21 * C.hurry, vis = C.P.y - 0.75 * z < O.y + innerHeight; C.bT ??= C.b; C.vb += ((C.bT - C.b) * w * w - 2 * w * C.vb) * dt; C.pump += ((C.bT - C.b > 0.05 * z ? 1 : 0) - C.pump) * Math.min(1, dt * 11); C.up += ((C.rest > 0.12 || M['h' + C.hand].k < 0.6 ? 1 : 0) - C.up) * Math.min(1, dt * 8);
    const h = 'h' + C.hand, o = C.hand === 'L' ? 'R' : 'L', f = 'f' + o, frac1 = () => (C.n = (C.n + 0.6180339887) % 1), put = (m, a) => { const q = M[m]; if (a == null || (q.a != null && a < q.a + 0.04 * z)) return; q.from = q.a ?? a - 0.12 * z; q.a = a; q.k = q.w < 0.05 ? 0.4 : 0; };
    if (C.hide > 0) for (const m of ['hL', 'hR']) if (M[m].a == null && (m === 'hL' || t - C.t0 > 0.13)) put(m, FLK.want(C, m, C.b));   // from behind it: his hands first, round the edge
    if (go < 0.5) return;
    if (C.ph1 === 'reach') { if (C.fw > 0 && (C.fw -= dt) <= 0 && !(C.hide > 0.3)) put(f, FLK.want(C, f, C.b + 0.1 * z)); if (M[h].k < 0.9 || C.fw > 0) return;   // the hand has hold: he goes up after it, as far as all that holds him reaches
      let r = (0.3 + 0.04 * frac1()) * z; const on = Object.keys(M).filter(m => M[m].a != null && m !== 'h' + o); for (; r > 0; r -= 1) if (on.every(m => FLK.far(C, m, C.b + r) <= 0.985) && FLK.far(C, 'h' + o, C.b + r) <= (M['h' + o].a == null ? 9 : 1.0)) break;
      C.bT = Math.min(C.b + Math.max(r, vis ? 0 : 0.15 * z), C.end); C.eff += r; C.r = r; C.ph1 = 'pull'; C.rest = 0.015 + 0.05 * (1 - en) * frac1(); if (C.eff > z * (1.2 + 0.7 * en + 0.5 * frac1())) { C.eff = 0; C.rest = (0.2 + 0.2 * (1 - en) + 0.12 * frac1()) / C.hurry; } return; }
    if (C.ph1 === 'pull' && C.bT - C.b > (C.rest > 0.12 ? 0.04 * z : 0.5 * C.r) && Math.abs(C.vb) > 0.12 * z) return; if ((C.rest -= dt) > 0) return;   // up there he breathes, now and then longer, and looks how far it still is
    C.ph1 = 'reach'; C.hand = o; C.fw = (0.04 + 0.03 * frac1()) / C.hurry; put('h' + C.hand, FLK.want(C, 'h' + C.hand, C.bT)); },
  pose(C) { rot(B.hips, 0); const u = C.u; rot(B.thighL, -1.0 * (1 - u) - 0.1, 0, 0.22 * (1 - u)); rot(B.shinL, 1.35 * (1 - u) + 0.15); rot(B.thighR, -1.0 * (1 - u) - 0.1, 0, -0.22 * (1 - u)); rot(B.shinR, 1.35 * (1 - u) + 0.15); const up = [0.25, 0.75 - 1.6 * u, 0.6 - 0.3 * u], fo = [0.1, 0.85 - 1.7 * u, 0.5 - 0.2 * u]; arm('L', up, fo); arm('R', up, fo); },
  late(C) { const r = (C.M.hL.a ?? 0) - (C.M.hR.a ?? 0); rot(B.chest, 0.06 + 0.2 * Math.sin(Math.PI * C.u), Math.max(-0.2, Math.min(0.2, r / CFG.size * 0.5)) * (1 - C.u), 0); rot(B.head, C.u < 0.4 ? -0.18 - 0.34 * C.up : 0.1, -C.s * 0.25, 0); },   // the shoulder of the hand that is up goes with it; he looks where he is going
  place(C, dt) { const z = CFG.size, W = C.W, s = C.s; C.yaw = s * (1.2 - 0.15 * C.u); putBody(C);
    for (const f of ['L', 'R']) { const q = C.M['f' + f]; if (q.w < 0.02 || q.a == null && q.from == null) continue; const e = smo(q.k), a = q.a == null ? q.from : q.from == null ? q.a : q.from + (q.a - q.from) * e, p = edgeOf(W, a), l = (0.075 + 0.1 * Math.sin(Math.PI * q.k) * (q.k < 1 ? 1 : 0)) * z, A = at(FOOT[f]), X = p.x + W.d * l * Math.cos(p.n), Y = p.y - l * Math.sin(p.n); reach(f, A.x + (X - A.x) * q.w, A.y + (Y - A.y) * q.w); q.p = p; }
    { const was = { L: FOOT.L.quaternion.clone(), R: FOOT.R.quaternion.clone() }; flatFeet(); for (const f of ['L', 'R']) { const q = C.M['f' + f]; if (!q.p) { FOOT[f].quaternion.copy(was[f]); continue; } spin(FOOT[f], _fq4.setFromAxisAngle(_fz, s * (Math.PI / 2 - q.p.n) * 0.85)); FOOT[f].quaternion.slerp(was[f], 1 - q.w); } view.updateMatrixWorld(true); }   // his soles against the side, flat on the top
    for (const f of ['L', 'R']) { const q = C.M['h' + f]; if (q.w < 0.02 || q.a == null && q.from == null) continue; const e = smo(q.k), a = q.a == null ? q.from : q.from == null ? q.a : q.from + (q.a - q.from) * e, p = edgeOf(W, a), l = (0.02 + 0.09 * Math.sin(Math.PI * q.k) * (q.k < 1 ? 1 : 0)) * z; handTo(f, p.x + W.d * l * Math.cos(p.n), p.y - l * Math.sin(p.n), q.w, [0.9, -0.5, -0.3]); }
    if (DEBUG) { view.updateMatrixWorld(true); C.off = Object.fromEntries(Object.entries(C.M).filter(([, q]) => q.a != null && q.k >= 1 && q.w > 0.98).map(([m, q]) => { const p = edgeOf(W, q.a), l = m[0] === 'h' ? 0.02 : 0.075, v = at(m[0] === 'h' ? B['hand' + m[1]] : FOOT[m[1]]); return [m, +Math.hypot(v.x - p.x - W.d * l * z * Math.cos(p.n), v.y - p.y + l * z * Math.sin(p.n)).toFixed(1)]; })); }
    if (ALT) alt.pose(); const ox = Math.round(st.x - O.x - BOX / 2), x = Math.round(W.e - O.x - ox); canvas.style.clipPath = C.hide > 0 ? (W.d < 0 ? `inset(0 ${Math.max(0, BOX - x)}px 0 0)` : `inset(0 0 0 ${Math.max(0, x)}px)`) : ''; }   // still behind it: only what shows past its edge
};
function refloor(f) {   // the page reflows; keep the floor glued to its element
  if (f.screen) return true;   // a fixed line in the page where he stepped onto it: the view (a scroll) neither carries it nor lets go of it
  if (f.fr && (!simple() || !f.fr.getClientRects().length)) return false;   // a ledge in the Read less frame is gone once the frame is
  if (f.ground) { f.y = groundY(); f.x2 = ALT ? docW() : document.documentElement.scrollWidth; fit(f); return true; }
  if (!f.el.isConnected || !f.el.getClientRects().length) return false;   // its element was hidden (a view switch): the floor is gone, he falls
  const fo = f.fr ? f.fr.getBoundingClientRect() : null, ox = O.x + (fo ? fo.left : 0), oy = O.y + (fo ? fo.top : 0);   // fo: a floor inside the Read less frame
  if (f.text) { const r = f.el.getBoundingClientRect(); const dy = (r.top + oy) - (f.elTop ?? (f.elTop = r.top + oy)); if (dy) { f.y += dy; f.elTop += dy; if (f.yb != null) f.yb += dy; if (f.runs) for (const u of f.runs) u.top += dy; } return true; }
  const r = f.el.getBoundingClientRect(), top = r.top + oy, bottom = r.bottom + oy;
  if (f.at) { const A = f.at, L = r.left + ox; if (f.runs) { const dx = L - A.L, dy = top - A.T; if (dx || dy) { for (const u of f.runs) { u.x1 += dx; u.x2 += dx; u.top += dy; } A.L = L; A.T = top; } } f.x1 = f.u1 = L + A.l; f.x2 = f.u2 = r.right + ox - A.r; clipX(f); fit(f); f.y = A.b != null ? bottom - A.b : top + A.t; return true; }   // where in its box the edge is that one sees
  f.x1 = f.u1 = r.left + ox; f.x2 = f.u2 = r.right + ox; clipX(f); fit(f); f.y = Math.abs(f.y - bottom) < Math.abs(f.y - top) ? bottom : top; return true;
}
function settle(f, dt) {   // arriving (or stopped for a sit): the stride winds down over ~0.4 s and the body keeps its momentum through it (feet in phase with the ground), never a dead stop
  if (st.amt > 0) { const d = st.slideDir || st.dir, go = gait(st.amt), nx = st.x + d * walkSpeed() * go * dt * (st.spdK || 1);
    if (onFloor(f, nx) && Math.abs(footY(f, nx) - st.y) <= STEPUP && here(f, nx)) { st.mv = (st.mv || 0) + Math.abs(nx - st.x); st.x = nx; st.ph += dt * sty.cadence; } }
  else if (legsBusy() && !st.turn) st.ph += dt * sty.cadence;   // the legs keep stepping until they close (a turn holds them: it pivots on the stance foot) (owner 12-19: at go's pace they stood still and the feet slid together)
  st.amt = Math.max(0, st.amt - dt * 2.5);
}
// Nobody freezes, by code (owner 12-19). The rule that a wander always wins sits in autonomy() and relStep(), and both step back while an entrance, an order or the bond has him: what stalled in there (12-25: an
// entrance stopped half way, 168 s at the door) had nobody left to notice. So the last word is here, outside of all of them, and asks only what one can see: a step, a turn, a gesture, a tool, sitting down or getting
// up. Five seconds of none of it: whatever held him is off, and he goes somewhere on his ledge, or if there is nowhere to go, he looks round
const seenDo = { t: 0, x: 0, y: 0, m: '', g: null, s: 0, h: 0 };
function awake() { if (st.trip) return;
  if (ALT && st.floor && !st.air && ['idle', 'walk'].includes(st.mode) && !st.enter && !(st.sitK > 0.04) && t > (st.duckT || 0)) { st.duckT = t + 0.35; const n = document.querySelector('nav[aria-label="Sections"]'), b = n ? n.getBoundingClientRect().bottom : 0, y = st.y - O.y; if (performance.now() - scrolledAt < 200) st.duckN = 0; else if (y > b + CFG.size * 0.3 && y - CFG.size * 0.8 < b) { if ((st.duckN = (st.duckN || 0) + 1) > 1 && y - SIT_H * 0.8 > b) { const f = st.floor, ok = x => onFloor(f, x) && sitRoom(x, f.y) && seatHolds(f, x) && !bodyAt(x); if (!ok(st.x)) { for (let d = 4; d < CFG.size * 2; d += 4) { const x = [st.x + d, st.x - d].find(ok); if (x != null) { if (st.beh) behEnd(false); st.route = null; goTo(f, x, { auto: 1, tol: 1.5 }); st.duckT = t + 1.2; break; } } } else { if (st.beh) behEnd(false); if (gest && gest.beh) gest = null; Object.assign(st, { goal: null, route: null, pendGest: null, mode: 'sit', amt: 0, idleUntil: t + 4 + 4 * Math.random(), duckN: 0 }); } } } else st.duckN = 0; }
  const D = seenDo, K_ = ENV.__pack, hd = st.gaze ?? st.look ?? 0, act = Math.abs(st.x - D.x) > CFG.size * 0.05 || Math.abs(st.y - D.y) > CFG.size * 0.05 || st.mode !== D.m || (gest && gest !== D.g) || !!st.turn || Math.abs((st.sitK || 0) - D.s) > 0.1 || !!(K_ && !ALT && K_.busy) || st.air || st.held || st.dead || st.dazed || st.welcome || st.standIn || !st.bornOnce;
  // a niche: fourteen seconds of steps to and fro within half a body is a loop too (12-25: 20 px of line under a picture, for a minute). He wants to be elsewhere: another ledge, a way down by his hands
  { const N = D.n ||= { t, a: st.x, b: st.x, f: null }, f = st.floor; if (!f || f.el !== N.f || ['sit', 'climb', 'prep'].includes(st.mode) || st.air || st.held || st.enter || (K_ && !ALT && K_.busy) || st.relOrder || performance.now() - scrolledAt < 300) { N.t = t; N.a = N.b = st.x; N.f = f && f.el; } else { N.a = Math.min(N.a, st.x); N.b = Math.max(N.b, st.x); if (N.b - N.a > CFG.size * 0.55) { N.t = t; N.a = N.b = st.x; }
    else if (t - N.t > 7) { N.t = t - 3; if (DEBUG) (st.stillLog ||= []).push([+t.toFixed(1), WHO, 'niche', Math.round(st.x)]); const g = pickFloor(true) || pickToward(Math.random() < 0.5 ? 1 : -1) || pickToward(1) || pickToward(-1), q = !ALT && !g && lowSpot(f, null); if (g || q) { if (st.beh) behEnd(false); if (gest && gest.beh) gest = null; st.pendGest = null; st.idleUntil = t; } if (g) routeTo(g.f, g.x, {}); else if (q) { if (Math.abs(q.x - st.x) < Math.max(2.5, CFG.size * 0.03)) goLow(q); else goTo(f, q.x, { auto: 1, tol: 2 }); } } } }
  if (act) { D.t = t; D.x = st.x; D.y = st.y; D.m = st.mode; D.g = gest; D.s = st.sitK || 0; return; }
  if (t - D.t < (st.mode === 'sit' ? 11 : 5) || !st.floor || (st._n && st._n.sleep) || ['prep', 'climb'].includes(st.mode)) return; D.t = t;
  if (DEBUG) (st.stillLog ||= []).push([+t.toFixed(1), WHO, st.mode, st.enter ? 'enter' : st.relOrder ? 'order' : st.beh ? st.beh.id : '-', Math.round(st.x)]);
  const f = st.floor; if (st.relOrder) relEnd('interrupted'); if (st.beh) behEnd(false); if (gest && gest.beh) gest = null; Object.assign(st, { enter: null, pendGest: null, goal: null, route: null, idleUntil: t, decideAt: 0, relAt: t + 1 });
  if (st.mode === 'sit') { st.mode = 'walk'; st.amt = 0; return; }
  const c = []; for (let d = CFG.size * 0.6; d < CFG.size * 4; d += CFG.size * 0.2) for (const x of [st.x + d, st.x - d]) if (x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && here(f, x) && standInk(f, x) && !bodyAt(x)) c.push(x);
  if (c.length) goTo(f, c[(Math.random() * c.length) | 0], { auto: 1 }); else { st.mode = 'idle'; gest = gestOf('look', 1.6 + Math.random(), { side: Math.random() < 0.5 ? -1 : 1, amp: 1, speed: 1 }); }
}
function step(dt) {   // the body's own velocity and acceleration, measured from where he actually went (only on the ground: in the air and in your hand st.vx is the integrator's)
  const x0 = st.x, ground = !st.air && !st.held;
  const f0 = st.floor, y0 = st.y; passing(dt); const l0 = st.lane || 0; stepBody(dt); if (f0 && st.floor && !st.air && !st.climb && !st.held && st.x !== x0 && closer(st.x, x0) && !(st.trip && !inView())) st.x = x0; if (f0 && !st.floor && !st.held && !st.hop) did('left', x0, y0); { const f = st.floor, q = st.lastF; if (f && !f.screen) { if (q && (q.el !== f.el || Math.abs(q.y - f.y) > 8 || Math.abs(q.x1 - f.x1) > 20)) DID.push({ a: 'from', t, x: x0, y: q.y, x1: q.x1, el: q.el }); st.lastF = { el: f.el, y: f.y, x1: f.x1 }; } } awake(); st.laneV = l0 - (st.laneP ?? l0); st.laneP = l0;
  if (ground && !st.air && !st.held) { const v = (st.x - x0) / dt; st.ax += ((v - st.vx) / dt - st.ax) * Math.min(1, dt * 10); st.vx = v; } else st.ax = 0;
}
function stepBody(dt) { dt0 = dt;
  if (st.trip && tripStep(dt)) return;
  if (st.onWay) { if (t < st.onWay && !st.held && !st.dead && performance.now() - scrolledAt > 100 && (st.enter || st.climb || st.leap)) { if (st.climb) st.climb.t0 += dt; st.wayT = t; st.awayT = t; return; } st.onWay = 0; }
  if (st.mode === 'climb' && st.climb) { if (!st.clOn) { const C = st.climb; did('cl', C.hx ?? C.x0 ?? st.x, C.f ? C.f.y : st.y); } st.clOn = true; } else st.clOn = false;
  if (st.held) {   // he hangs from the hand: a stiff spring to the pointer, so the body lags and swings a little
    const ax = (st.px - st.x) * 180 - st.vx * 22, ay = (st.py - st.y) * 180 - st.vy * 22;
    st.vx += ax * dt; st.vy += ay * dt; st.x += st.vx * dt; st.y += st.vy * dt;
    if (ALT) { st.x = Math.max(HALF_W, Math.min(docW() - HALF_W, st.x)); st.y = Math.max(ROOF ? CFG.size : -1e9, Math.min(docH(), st.y)); }   // in the hand too he stays in his realm
    swingLimbs(dt, (st.vx - lastVx) / dt, (st.vy - lastVy) / dt + 1400, 1); lastVx = st.vx; lastVy = st.vy;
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
    if (!ALT && !simple() && !st.held && !st.hop && !st.dropF && (!inView() || t - ((st.inkFell || {}).t ?? -9) < 1) && t > (st.catchAt || 0)) { st.catchAt = t + 0.1; if (catchLine()) return; }   // his footing is gone and it is far down: his line catches him
    if (!ALT && simple() && !st.hop && !st.leap && !st.fallTo && st.bornOnce && st.y <= O.y + 30) { canvas.style.visibility = 'hidden'; Object.assign(st, { mode: 'climb', y: O.y + innerHeight + CFG.size * 1.2, floor: null, air: false, vx: 0, vy: 0, dropF: null, letGo: 0, amt: 0, climb: { f: null, out: true, sink: true, t0: t, x0: st.x, hx: st.x, vy: innerHeight + CFG.size * 1.2, v: 0, ph: 'crouch', u: 0 } }); return; }
    st.vy += G * dt; const py = st.y; st.y += st.vy * dt; st.x += st.vx * dt;
    st.vx *= Math.max(0, 1 - 0.3 * dt);   // a little air drag
    if (ROOF && st.y < CFG.size && st.vy < 0) { st.y = CFG.size; st.vy = 0; }   // ALT: his realm's top is a ceiling
    const W = docW();
    if (st.leap && st.x > HALF_W && st.x < W - HALF_W) st.leap = 0;   // in from beyond the edge
    if (st.leap) ; else if (st.x < HALF_W) { st.x = HALF_W; st.vx = Math.abs(st.vx) * 0.5; } else if (st.x > W - HALF_W) { st.x = W - HALF_W; st.vx = -Math.abs(st.vx) * 0.5; }
    swingLimbs(dt, (st.vx - lastVx) / dt / K, ((st.vy - lastVy) / dt + G) / K, 0.7); lastVx = st.vx; lastVy = st.vy;
    st.tilt += ((st.vx * 0.0005) - st.tilt) * Math.min(1, dt * 4);
    let f = landingBelow(st.x, py - 2);   // py - 2: whatever he has not reached yet still catches him (a ledge less than 1 px under him was skipped, and he fell past it)   // gravity is the page's: the view (scroll) never catches him nor limits where he lands
    if (st.fallTo) f = st.fallTo.f;   // his birth: nothing on the way catches him
    // Let go beside the letters (the gap between two words, a line's end): narrower than he is, so he does not drop through it like a stone. He twists toward the footing he would just miss,
    // as far as the time until he is down there lets him; what he does not reach any more, the next ledge below may still give him.
    if (st.letGo && !st.fallTo && !st.dropF && st.vy > 0) { const full = !!f && bodyAt(st.x, footY(f, st.x), 1), lim = f && !f.ground && !full ? footY(f, st.x) : 1e9; let b = null;   // full: somebody stands where he would come down
      const A = st.letGo.q ? st.letGo : null; if (A && floors.includes(A.q) && footY(A.q, A.x) > py && footY(A.q, A.x) < lim - 4) b = { x: A.x, y: footY(A.q, A.x), q: A.q };   // what he has set his eye on he keeps to
      else for (const q of floors) { if ((q === f && !full) || q.ground || q.screen || q.x2 - q.x1 < HALF_W * 2 + 4 || q.y > lim || q.y - py > innerHeight || q.y < py - CFG.size) continue; const y0 = q.y, T = (Math.sqrt(st.vy * st.vy + 2 * G * Math.max(0, y0 - st.y)) - st.vy) / G, far = Math.max(HALF_W * 1.9, Math.min(CFG.size * 1.2, T * CFG.size * 2.2)); if (q.x1 - far > st.x || q.x2 + far < st.x) continue;
        const x = nearInk(q, st.x, far); if (x == null || Math.abs(x - st.x) < 0.5) continue; const y = footY(q, x); if (y > py && y < lim - 4 && (!b || y < b.y)) b = { x, y, q }; }
      if (b) st.letGo = { q: b.q, x: b.x }; if (b && st.y >= b.y && Math.abs(b.x - st.x) < HALF_W * 1.5) { f = b.q; st.x = b.x; }   // there: one foot has it, he lands on it
      else if (b && st.y < b.y) { const T = (Math.sqrt(st.vy * st.vy + 2 * G * Math.max(0, b.y - st.y)) - st.vy) / G; st.vx += ((b.x - st.x) / Math.max(0.05, T) - st.vx) * Math.min(1, dt * 24); } }
    if (st.dropF && (!f || f.y > st.dropF.y)) f = st.dropF;   // the ledge he chose to step down to catches him
    st.landF = f;   // where his shadow falls while he is up
    const ly = f ? footY(f, st.x) : 0;   // where his feet land: the letter tops under him on a text ledge
    if (f && st.y >= ly && st.vy > 0) { const born = st.fallTo; st.fallTo = null; st.letGo = 0; st.leap = 0; if (f === st.dropF) st.x = Math.max(f.x1 + HALF_W, Math.min(f.x2 - HALF_W, st.x)); st.dropF = null; st.y = footY(f, st.x); st.floor = f; st.air = false; st.squash = Math.max(0.4, Math.min(1, st.vy / K / 600)); st.sqAt = t; if (st.vy > 420 * K) kickDust(st.x, st.y, 3 + Math.round(5 * Math.min(1, (st.vy / K - 420) / 600))); st.vy = 0; st.vx = 0; st.land = 0.23; st.hop = false; st.mode = 'walk'; st.tilt = 0;   // land: a squash (x1.3, y0.7) recovering in ~0.23 s (Celeste's 1.75/s)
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
    const C = st.climb; if (C.own) { C.own.step(C, dt); return; } if (C.over) { overStep(C, dt); return; } if (C.out) { outStep(C, dt); return; } if (C.rise) { riseStep(C, dt); return; }
    if (!refloor(C.f)) { letGo(); return; }
    if (!C.down && C.hx == null) { const a = C.f.x1 + HALF_W * 0.5, b = C.f.x2 - HALF_W * 0.5; C.hx = Math.max(a, Math.min(b, C.x0));   // his hands go to the ledge, never beside its end
      const taken = x => ['hugo', 'void', 'ricky', 'zion'].some(id => { const q = id !== WHO && window.CONTACT && window.CONTACT.get(id); return q && !q.held && Math.abs(q.y - pgy(footY(C.f, x))) < 30 && Math.abs(q.x - pgx(x)) < q.r + HALF_W + 6; });   // someone is up there: he climbs up beside them, never into them
      const grip = x => ALT ? !C.f.runs || standInk(C.f, x) : !!holds({ f: C.f, hx: x }); if (!grip(C.hx) || taken(C.hx)) for (let d = 2, hx = C.hx; d < (C.from ? NEAR : 240) && C.hx === hx; d += 2) for (const x of [hx - d, hx + d]) if (x >= a && x <= b && grip(x) && !taken(x)) { C.hx = x; break; }
      if (C.xTo != null && taken(C.xTo)) C.xTo = C.hx; if (C.from && Math.abs(C.hx - C.x0) > NEAR + 2 && refloor(C.from)) { avoid.set(C.f, t + 20); Object.assign(st, { climb: null, floor: C.from, y: footY(C.from, st.x), mode: 'idle', goal: null, route: null, idleUntil: t + 0.3 }); return; } }   // (his hands do not reach that far aside: he stays where he is)   // on a heading: onto letters, not the gap between two words
    if (C.low === 'walldown' || C.low === 'wallup') { wallStep(C, dt); return; }
    C.holds = C.grip || C.wall || (!ALT && C.land) ? 'ledge' : holds(C);   // landed: his feet hold him, whatever becomes of the rope
    if (!ALT && !C.holds && !C.down) { if (performance.now() - scrolledAt < 400 || (C.noHold = (C.noHold || 0) + dt) < 0.12) C.holds = 'ledge'; else { if (INKM && INKM.refresh) INKM.refresh(); C.holds = holds(C); } if (C.holds) C.noHold = Math.min(C.noHold || 0, 0.12); } else C.noHold = 0;   // (the ink is measured for the view as it was: he let go of a ledge that was there, 12-25)
    if (!C.holds) { (st.climbLog || (st.climbLog = [])).push({ t, why: 'nothing to hold', down: !!C.down, rope: !!C.rope }); console.assert(!DEBUG, 'hugo: climb with nothing under his hands'); letGo(); return; }
    const e = (a, b, u) => a + (b - a) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);   // ease in-out
    if (C.down) {   // hand over hand down a card's side (the hang pose, legs swinging), ~110 px/s, then let go above the ledge
      if (C.land) {   // on his feet, still at the rope: rope.js plays the touchdown (knees take it, the free hand steadies him); once he is steady he turns from the wall and sits or stands
        st.floor = C.f; st.y = footY(C.f, st.x); const R = ENV.__pack && ENV.__pack.rope;
        if (!R || R.settled || t - C.land.t0 > 3 || (C.trip && !R.busy && t - C.land.t0 > 0.35)) { const sit = !!(C.born && C.born.sit) && seatHolds(C.f, st.x); st.climb = null; st.mode = sit ? 'sit' : 'walk'; st.amt = 0; st.idleUntil = t + (sit ? 2 + Math.random() * 2.5 : 0.5); if (C.trip && onward()) return;
          const to = sit ? -0.35 : st.dir > 0 ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.45; if (st.yaw != null) st.turn = { from: st.yaw, to, t0: t, dur: 0.5 + 0.35 * Math.random() }; }   // a pivot on planted feet, not the walk's 0.2 s flip
        return;
      }
      C.yTo = C.f.y - CFG.size * 0.9;   // the ledge as it is now (refloor above): a ledge that shifted mid-climb never leaves him hanging below it, to be snapped up on the drop
      if (C.rope && ENV.__pack && ENV.__pack.rope && ENV.__pack.rope.offBar() && !reHook(C) && !reHook(C, 2) && !C.born) { if (DEBUG) (st.tripLog ||= []).push([+t.toFixed(1), 'no hold', Math.round(st.x), Math.round(st.y), Math.round(C.yTo - st.y)]); ENV.__pack.rope.drop(); if (!catchLine(true)) { st.climb = null; st.mode = 'walk'; st.air = true; st.hop = false; st.vx = st.vy = 0; } return; }   // the bar his hook held has gone past him with the visitor: another hold, on the page
      if (C.trip && ropeSees(C)) ;
      else if (C.rope && !C.hang && !C.born && !C.trip && !C.wait && !simple() && !(C.k < 0) && performance.now() - scrolledAt < 1200) { const y = footY(C.f, C.x0), b = barInk ? barInk.h : 0; if (y > O.y + innerHeight - 6 || y < O.y + b + CFG.size * 1.05) { C.hang = true; C.hung = t; C.vy = null; C.go = false; } }
      if (C.hang) { ropeLife(C, dt); if (st.climb !== C) return; }
      else if (C.rope) C.yTo = footY(C.f, C.x0);   // on a rope he lowers himself the whole way
      if (C.born && C.k <= 0 && !C.go && !castClear(C.x0, O.y - CFG.size, C.yTo) && t - (C.t1 ??= t) < 5) C.k = Math.min(C.k, -0.05);   // somebody is right under his line: he lets them go on first
      if (C.born && C.wait && !C.hk && !castClear(C.x0, O.y - CFG.size, C.yTo)) { let bx = null;   // still above the view, his rope not out: a seated being under his line, he picks a spot on the word clear of them before he throws it
        for (let d = 4; d <= 600 && bx == null; d += 4) for (const x of [C.x0 - d, C.x0 + d]) if (x >= C.f.x1 + HALF_W && x <= C.f.x2 - HALF_W && x > O.x + HALF_W && x < O.x + innerWidth - HALF_W && (!C.born.sit || (sitRoom(x, C.f.y) && onInk(x, C.f.y) && seatHolds(C.f, x))) && castClear(x, O.y - CFG.size, footY(C.f, x))) { bx = x; break; }
        if (bx != null) { (st.downLog || (st.downLog = [])).push({ t, ev: 'clear of cast', from: Math.round(C.x0), to: Math.round(bx) }); C.x0 = bx; st.x = bx; C.yTo = footY(C.f, bx); } }
      if (C.wait) { const R = ENV.__pack && ENV.__pack.rope; C.y0 = ropeTop(); C.k = -1;
        if (R && st.warm && R.start(C.hk, { have: window.__castPH && window.__castPH.rope ? window.__castPH.rope() : null })) { C.wait = false; C.k = -R.lead; }
        else if (t - C.t0 > (ENV.__pack ? 12 : 9)) { window.__castPH?.dropRope?.(); st.climb = null; st.mode = 'walk'; st.away = 9; st.y = O.y - 1; if (!(walkInSide() || leapIn() || climbIn())) { st.air = true; st.y = O.y - CFG.size; } return; } }   // pack still loading: wait up to 8 s; no pack at all after 2.5 s: the plain drop onto the chosen ledge, rather than no Hugo
      if (C.born && C.born.sit && !C.wait && C.k > 0 && (!onInk(C.x0, C.f.y) || !seatHolds(C.f, C.x0) || !castClear(C.x0, st.y - CFG.size, C.yTo))) { let bx = null; for (let d = 4; d <= 400 && bx == null; d += 4) for (const x of [C.x0 - d, C.x0 + d]) if (x >= C.f.x1 && x <= C.f.x2 && sitRoom(x, C.f.y) && onInk(x, C.f.y) && seatHolds(C.f, x) && castClear(x, st.y - CFG.size, C.yTo)) { bx = x; break; }
        if (bx != null) C.x0 += Math.max(-140 * dt, Math.min(140 * dt, bx - C.x0)); }   // his seat was picked before the letters settled: he swings over to real ink on the way down
      if (C.rope && C.ft !== t) { C.ft = t; C.fs = C.wait ? 0 : 0.05; }   // rope: 50 ms of lowering per rendered frame at most (a frame's substeps share it), so a stalled frame never jumps him
      if (C.rope) {   // (owner 12-10: no phasing onto the ledge) he lowers himself at his own pace, brakes on the rope as his feet near the ledge, and touches down at the speed he braked to
        const h = Math.max(0, Math.min(dt, C.fs)); C.fs -= h; C.k += h; C.ph = 'hang';
        if (C.vc == null) { C.vc = 230 * (0.88 + 0.24 * Math.random()); C.bz = CFG.size * (0.4 + 0.25 * Math.random()); C.vmin = C.vc * (0.22 + 0.16 * Math.random()); C.v = 0; }   // this descent's cruise, braking zone and touch speed (owner 12-18: the old 110 px/s, a body-long brake and a slow pick-up made it far too long)
        const nearX = x => { const m = CFG.size * (C.trip ? 1.3 : 3) * h; st.x = C.sx == null ? x : st.x + Math.max(-m, Math.min(m, x - st.x)); C.sx = 1; };   // his body comes to the line at a body's speed
        if (C.k <= 0 || C.wait) { st.y = C.y0; nearX(C.x0 - ropeFace() * ROPE_OFF); if (!C.trip) C.sx = null; C.u = 0; return; }   // the rope falls in first; he follows it
        const rd = ENV.__pack?.rope?.dbg, ri = rd && rd.x ? rd.x.length - 1 : -1;   // the rope's free end: how fast it still moves, from where it lies frame to frame (smoothed; a substep's velocity is contact jitter)
        if (ri >= 0 && C.tt !== t) { const df = Math.min(0.05, t - (C.tt ?? t)); if (C.tp && df > 0) C.tv = (C.tv ?? 100) + (Math.hypot(rd.x[ri] - C.tp[0], rd.y[ri] - C.tp[1]) / df - (C.tv ?? 100)) * Math.min(1, df * 5); C.tp = [rd.x[ri], rd.y[ri]]; C.tt = t; }
        const heap = !C.hang && !C.calm && !(C.trip && !inView()) && ri >= 0 && (C.tv ?? 100) > 6 && (C.hold = (C.hold || 0) + (C.yTo - st.y < C.bz ? h : 0)) < 1.2; if (!heap && C.yTo - st.y < C.bz) C.calm = true;   // the free end still falling or sliding on the ledge: above it he lets the line out slowly (1.2 s at most), so his feet never land on a moving heap
        const rem = C.yTo - st.y, vc = C.trip && !C.hang && !inView() ? SLIDE : C.vc, vt0 = C.hang ? Math.max(-C.vc * 0.62, Math.min(C.vc * 0.9, rem * 2.6)) : Math.max(C.vmin, vc * Math.min(1, rem / (C.bz * vc / C.vc))), vt = heap && rem < C.bz ? Math.min(vt0, C.vmin * 0.3) : vt0; C.v += Math.min((vt - C.v) * Math.min(1, h * (C.hang ? 7 : 12)), C.trip ? G * h : 1e9); st.y = C.hang ? st.y + C.v * h : C.trip && st.y > C.yTo ? Math.max(C.yTo, st.y - CFG.size * 1.5 * h) : Math.min(C.yTo, st.y + C.v * h);
        C.u = Math.max(0, Math.min(C.hang ? 0.74 : 1, (st.y - C.y0) / Math.max(1, C.yTo - C.y0)));
        const hx = ENV.__pack?.rope?.hx, wq = C.hang ? 0 : (q => q * q * (3 - 2 * q))(Math.max(0, Math.min(1, 1 - (C.yTo - st.y) / (CFG.size * 0.6)))), wx = C.wx = (C.wx || 0) + Math.max(-h * 3, Math.min(h * 3, wq - (C.wx || 0)));   // the last 0.6 of a body: his feet reach for his spot, the swing dies in his legs
        const bx = hx != null ? hx - ropeFace() * ROPE_OFF : C.trip ? st.x : C.x0 - ropeFace() * ROPE_OFF; nearX(bx + (C.x0 - bx) * wx);
        if (!C.hang && st.y >= C.yTo && wx > 0.97 && (!C.trip || Math.abs(st.x - C.x0) < Math.max(3, CFG.size * 0.04))) { st.floor = C.f; st.y = C.yTo; st.x = C.x0; C.land = { t0: t, v: C.v }; C.ph = 'land'; C.u = 0; ENV.__pack.rope.landed(null, { quick: !!C.trip, v: C.v / C.vc, sit: !!(C.born && C.born.sit) });   // feet on the ledge: they take his weight (rope.js absorbs it in his knees), he steadies, then turns and sits or stands
          if (C.born) ENV.MORTAL?.signal?.(WHO, 'ENTERED', { x: st.x, y: st.y, sit: !!C.born.sit }); }
        return;
      }
      const k = t - C.t0, dur = Math.max(0.6, Math.abs(C.yTo - C.y0) / (110 * K)); C.ph = 'hang'; C.u = Math.max(0, Math.min(1, k / dur));
      st.y = C.y0 + (C.yTo - C.y0) * C.u; st.x = C.x0 + Math.sin(k * 6) * 1.5;
      if (C.u >= 1) { st.climb = null; st.mode = 'walk'; st.air = true; st.hop = false; st.vx = C.up ? Math.sign((C.f.x1 + C.f.x2) / 2 - st.x) * (HALF_W * 2 + 6) / Math.sqrt(2 * CFG.size * 0.9 / G) : 0; st.vy = 0; st.dropF = C.f; }   // the last body height: a drop he lands from
      return;
    }
    if (C.low) {   // down over the edge by his hands: turn, kneel and lower, hang, let go
      const top = C.top = footY(C.f, C.hx), en = 1 - tiredK(), up = () => { st.climb = { f: C.f, t0: t, T1: 0, hx: C.hx, x0: C.hx, y0: top + HANG, xTo: null, hang: 0.12, pull: 0.85 + 0.3 * (1 - en) }; };   // back up onto it
      if (C.g && !refloor(C.g)) { if (C.low === 'turn') { st.floor = C.f; st.y = top; st.mode = 'walk'; st.climb = null; } else up(); return; }
      const foot = C.g ? footY(C.g, C.hx) : 1e9, end = Math.min(top + HANG, foot);
      if (C.low === 'turn' && C.next && !beyond()) { Object.assign(st, { climb: null, floor: C.f, y: top, mode: 'idle', way: null, idleUntil: t + 0.4 }); return; }   // they are back before he is over the edge: he stands up again
      if (C.low === 'turn') { st.y = top; st.x = C.hx; C.ph = 'crouch'; const a = st.yaw == null ? 0 : Math.abs(Math.atan2(Math.sin(st.yaw - Math.PI), Math.cos(st.yaw - Math.PI))); C.u = Math.max(0, Math.min(1, (C.u || 0) + (a < 1.2 ? dt * 3.2 : 0))); if ((C.u >= 1 && a < 0.35) || t - C.t0 > 1.6) { C.low = 'down'; C.t0 = t; } return; }
      if (C.low === 'catch') { const k = t - C.t0, y = C.y0 + G * k * k / 2; C.ph = 'reach'; C.u = 1; st.x += (C.hx - st.x) * Math.min(1, dt * 12); st.y = Math.max(st.y, Math.min(top + HANG, y)); if (y >= top + HANG) { C.low = 'hang'; C.v = G * k; C.t0 = t; C.dip = Math.min(1, C.v / 600); C.back = true; } return; }
      if (C.low === 'down') {   // his arms and one knee carry him: slow off the edge, quickest half way, slow into the hang (or onto his feet)
        const all = Math.max(1, end - top), q = Math.max(0, Math.min(1, (st.y - top) / all)), vm = CFG.size * (1.25 + 0.45 * en), vt = vm * Math.max(0.16, Math.min(1, 0.16 + q * 5, (1 - q) * 3.2 + 0.12)); C.v += (vt - C.v) * Math.min(1, dt * 10); st.y = Math.min(end, st.y + C.v * dt); st.x = C.hx;
        C.ph = 'pull'; C.u = 1 - Math.min(1, (st.y - top) / HANG); if (st.y < end - 0.5) return;
        if (foot <= top + HANG + 1) { st.floor = C.g; st.y = foot; st.mode = 'walk'; st.land = 0.12; st.squash = 0.4; st.climb = null; return; }   // his feet are down before his arms are long
        if (C.wall && C.wall.length) { C.low = 'walldown'; C.F = C.f; C.W = C.wall; C.v = 0; C.hands = { L: { q: C.f, k: 1 }, R: { q: C.f, k: 1 } }; return; }   // on over the lines below
        if (C.next) { goDown(C.next); return; }
        C.low = 'hang'; C.t0 = t; C.dip = 0.12; return; }
      if (C.low === 'hang' && !ALT && t - C.t0 > 0.3 && fromEdge(C, C.hx)) return;
      const k = t - C.t0; C.ph = 'hang'; C.u = Math.min(1, k / C.rest); st.x = C.hx; st.y = top + HANG + Math.sin(Math.min(Math.PI, k * 9)) * 6 * K * (C.dip || 0);
      if (k < C.rest) return; if (C.back) { if (here(C.f, C.hx, CFG.size, 0)) { up(); return; }
        if (C.along === undefined) { C.along = null; for (let d = 2; d < CFG.size * 2.5 && C.along == null; d += 2) for (const x of [C.hx - d, C.hx + d]) if (here(C.f, x, CFG.size, 0) && holds({ f: C.f, hx: x })) { C.along = x; break; } }
        if (C.along != null) { const d = C.along - C.hx; C.hx += Math.sign(d) * Math.min(Math.abs(d), CFG.size * 0.8 * dt); return; }   // no room right above: hand over hand along the edge to where there is
        const g = landingBelow(C.hx, top + HANG); if (!g || g.ground || footY(g, C.hx) - top - HANG > CFG.size * 0.85 || footY(g, C.hx) > O.y + innerHeight) { up(); return; } C.back = false; C.g = g; }   // down only onto something near that one can see
      if (bodyAt(C.hx, foot)) { if (k > C.rest + 1.6) up(); return; }   // somebody walked in under him: he waits, then climbs back up
      st.climb = null; st.mode = 'walk'; st.air = true; st.hop = true; st.vx = 0; st.vy = 0; st.dropF = C.g; return; }
    const top = (C.top = footY(C.f, C.hx)), hangY = top + SHOULDER_H + ARMLEN * 0.93, rise = Math.max(0, C.y0 - hangY), v0 = Math.sqrt(2 * G * (rise + 10 * K)), T1 = C.T1 ??= Math.max(0.24, (v0 - Math.sqrt(20 * K * G)) / G), T2 = T1 + C.hang, T3 = T2 + pullT(C, hangY - top), k = t - C.t0;
    if (C.y0 < hangY - 1 && !C.wall) { const a = footY(C.f, C.xTo ?? C.hx), all = Math.max(1, hangY - a); if (C.u0 == null) { let l = 0, h = 1; for (let i = 0; i < 24; i++) { const m = (l + h) / 2; if (e(hangY, a, m) > C.y0) l = m; else h = m; } C.u0 = h; }   // no arm's length under it: hands on the edge, up from here
      const D0 = 0.22, v = Math.max(0, Math.min(1, (k - D0) / Math.max(0.35, pullT(C, C.y0 - a)))); if (v > 0 && !C.pulls) { if (bodyAt(C.xTo ?? C.hx, top, 1) && (C.waits = (C.waits || 0) + dt) < 4) { C.t0 += dt; return; } C.pulls = true; }
      C.ph = 'pull'; C.u = C.u0 + (1 - C.u0) * v * v * (3 - 2 * v); st.y = Math.min(C.y0, e(hangY, a, C.u)); const q = (st.y - C.y0) / Math.min(-1, a - C.y0); st.x = C.x0 + ((C.xTo ?? C.hx) - C.x0) * Math.max(0, Math.min(1, q)); if (v >= 1 && C.next) { const w = C.next, q = w.H[w.H.length - 1]; st.climb = { f: q || w.f, wall: q ? w : null, t0: t, hx: w.x, x0: st.x, y0: st.y, xTo: null, hang: 0.15, pull: 1 }; } else if (v >= 1) { st.floor = C.f; st.x = C.xTo ?? C.hx; st.y = footY(C.f, st.x); st.mode = 'walk'; st.land = 0.12; st.climb = null; } return; }
    if (k >= T2 && !C.wall && !C.pulls) { if (bodyAt(C.xTo ?? C.hx, top, 1) && (C.waits = (C.waits || 0) + dt) < 4) { C.t0 += dt; C.ph = 'hang'; C.u = 1; st.y = hangY; st.x = C.hx; return; } C.pulls = true; }   // the hang pose's arms (up, a little out and forward) reach 0.93 of their length above his shoulders   // the ink's own top under his hands (f.y is the line's cap: over x-height letters his hands held air and he ended the pull standing above them)
    if (k < T1) { C.ph = 'reach'; C.u = k / T1; st.y = T1 > 0.24 ? C.y0 - v0 * k + G * k * k / 2 : Math.min(C.y0, e(C.y0, hangY, C.u)); st.x = C.x0 + (C.hx - C.x0) * C.u; }   // the leap carries him in under the ledge
    else if (k < T2) { C.ph = 'hang'; C.u = (k - T1) / C.hang; st.y = Math.min(C.wall ? C.y0 : 1e9, hangY + Math.sin(C.u * Math.PI) * 3 * K); st.x = C.hx; }
    else if (C.wall) { C.low = 'wallup'; C.F = C.wall.f; C.g = C.wall.g || null; C.W = C.wall.H; C.v = 0; C.look = 0; C.hands = { L: { q: C.f, k: 1 }, R: { q: C.f, k: 1 } }; }   // from the lowest line on up over the others
    else if (k < T3 && !(C.tie && C.u > 0.8 && st.y - footY(C.f, C.xTo ?? C.hx) < CFG.size * 0.012)) { C.ph = 'pull';   // (up: he does not stand there with his back to us until the last hair)
      C.u = (k - T2) / (T3 - T2); st.y = e(hangY, footY(C.f, C.xTo ?? C.hx), C.u); st.x = e(C.hx, C.xTo ?? C.hx, C.u); }   // up the face and over the top
    else { st.floor = C.f; if (C.xTo != null) st.x = C.xTo; st.y = footY(C.f, st.x); st.mode = 'walk'; st.land = 0.25; st.climb = null; }
    return;
  }
  const f = st.floor; if (!f) return;
  if (!refloor(f)) { if (!ALT && (reFoot() || leapDown(f) || catchLine())) return; poke('ledge gone'); st.floor = null; st.air = true; st.hop = false; st.vx = 0; st.vy = 0; st.mode = 'walk'; return; }   // his ledge is gone (a view switch): he drops from where he is in the page to the next one
  onTop(f);
  const early = t - (st.heldT ?? -9) < 3;   // set down ahead of the visitor (ahead()): the page is still coming to rest under him, sections fade in and frames load: nothing is judged yet
  if (!early && inkGuard(f, dt)) return;   // ink.js: no ink under his soles / seat: onto ink he can reach, or down
  // the page shifted under him (an app loaded, a block grew): if his spot now runs through words, step off and fall to a clear floor
  const low = st.mode === 'sit' ? SIT_H : st.mode === 'crawl' || (st.crawlK || 0) > 0.05 ? (st.lowH || CRAWL_H) : CFG.size, room = () => here(f, st.x, low) || (st.mode === 'walk' && between(f, st.x));
  if ((f.screen || f.ground) && st.z === 0 && st.mode !== 'lane' && !st.held && !room()) {   // the catch floor runs through words: never in front of them. Behind them (dimmed, out again where his whole body clears: backOut) while a support is found; with no back lane here, the nearest clear spot along the edge (he cannot walk out of a word he is already in: every step is a wall)
    if (ALT) { const x = nearSpot(f); if (x != null) st.x += Math.sign(x - st.x) * Math.min(Math.abs(x - st.x), 80 * dt); }
    else if (laneHop(-1)) st.backUntil = t + 3;
    else { let x = null; for (let k = 1; k < 40 && x == null; k++) for (const q of [st.x + k * 20, st.x - k * 20]) if (q > O.x + HALF_W && q < O.x + innerWidth - HALF_W && clear(q, f.y, CFG.size + 4)) { x = q; break; } if (x != null) goTo(f, x, { auto: 1, tol: 3 }); }
    st.catchTry = 0;
  }
  if (!early && !f.ground && !f.screen && !['prep', 'lane'].includes(st.mode) && !st.enter && !room() && performance.now() - scrolledAt > 250 && !(performance.now() - scanAt > 100 && (scan(), room())) && makeRoom(f, low)) return;   // a stale scan (the hero settling a few px) is no reason to move; look again first (mid-scroll: neither a move nor a rescan until it stops)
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
  if (st.mode !== 'prep' && !st.ropeHeld) { if (f.screen && !st.relOrder) autonomy(f); else if ((st.beh || (!st.dead && !st.dazed && !st.enter && st.mode !== 'crawl' && !((st.crawlK || 0) > 0.05) && window.__castMinds?.[WHO]?.pulls?.())) && !st.relOrder && t > (st.autAt || 0) && !(st.z !== 0 && st.route && st.route.length)) { st.autAt = t + 0.1; autonomy(f); } relStep(f); }   // an act under way goes on to its next part when the last one is over, not at the bond's beat (up to 0.75 s of standing between a wish and its first step: 12-24)
    // and he decides every frame there, not at REL's beat (not while the rope is in his hands)
  if (st.dazed && st.mode === 'walk') { st.mode = 'idle'; st.idleUntil = t + 0.5; }   // seeing stars: he stands where he is
  if (st.enter && st.mode === 'idle' && st.floor && !st.air) st.mode = 'walk';   // whatever stopped him on his way in: he goes on (he stood just inside the picture for 168 s: 12-25)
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
    if (faceIn() && st.toView) { st.toView = false; st.away = 0; if (st.goal?.toView) st.goal = null; }
    if (!st.goal) { st.spotX = null; st.mode = 'idle'; st.idleUntil = t + jitterT(0.4); return; }
    const d0 = st.dir; st.brake = 1;
    if (st.goal) {
      const g = st.goal; if (g.f !== f && same(g.f, f)) g.f = f;   // (a wish made before the last scan: for 60 s he began to stroll along the row he stood on and dropped it, 'no way down': 12-25)
      if (!refloor(g.f) || t > g.until) giveUp('never got there');   // could not get there: try elsewhere for a while
      else if (!g.rel && g.f !== f && !pass(g.x, g.f.y, CFG.size + 4)) giveUp('no room there now');   // the spot filled in since he chose it (the phone's bar slid over it): not a place to pace toward until the timeout
      else if (g.f === f) {
        if (Math.abs(g.x - st.x) < thereBy(g)) {   // a few px behind him: near enough, he does not turn round for them
          if (bodyAt(st.x)) { const s = freeSpot(f, st.x, 0, CFG.size * 4); if (s != null && Math.abs(s - st.x) > 3) { st.goal = { f, x: s, until: t + 8, tol: 3, mind: g.mind, auto: 1, leg: g.leg }; return; } }   // never stops inside someone: on to the nearest free ink
          if (ALT && !clear(st.x, f.y, CFG.size + 4) && clear(g.x, f.y, CFG.size + 4)) st.x = g.x;   // ALT: the last few px onto the clear spot he chose (stopping short of it left him in front of a label, and the walk on looped)
          if (f.runs && !g.leg && !g.onInk && !standInk(f, st.x)) { const s = inkSpot(f); if (s != null && Math.abs(s - st.x) > 1) { st.goal = { ...g, x: s, until: t + 3, tol: 1.2, onInk: 1 }; return; } }   // a walk never ends with a sole over a gap: he takes the nearest ink that holds both feet
          st.goal = null; if (g.auto && (g.tol || 8) <= 1.5) st.replant = true;   // a step of a few px onto ink: the foot he stands on comes along (it held its old place and drew him back off the aim, and he was sent again)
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
        const dh = f.y - g.f.y, under = st.x >= g.f.x1 + HALF_W - 1 && st.x <= g.f.x2 - HALF_W + 1 && pass(st.x, g.f.y, CFG.size + 4);   // a goal clamped to the ledge's end counts as under it (a strict test had him turning on the spot for 25 s)   // under it, and with room on top right here (else he walks to the spot he chose first)
        const side = dh > UP && (ALT ? g.f.box : g.f.vis) ? [g.f.x1 - HALF_W, g.f.x2 + HALF_W].filter(x => onFloor(f, x) && pass(x, f.y, CFG.size + 4)).sort((a, b) => Math.abs(a - st.x) - Math.abs(b - st.x))[0] : null;   // ALT on phones: a box too tall to leap (the phone mock) is climbed by its side, hand over hand, the way he comes down one
        if (side != null) { if (Math.abs(side - st.x) < 6) { st.mode = 'climb'; st.floor = null; st.amt = 0; st.climb = { f: g.f, t0: t, down: true, up: true, y0: st.y, x0: st.x, xTo: null }; return; } st.dir = Math.sign(side - st.x) || st.dir; }
        else if (wallWay(g.f, f, 1)) { const w = wallWay(g.f, f, 1), dx = w.xb - st.x; if (Math.abs(dx) < Math.max(2.5, CFG.size * 0.03)) { goWall(w, true); return; } st.dir = Math.sign(dx); st.brake = Math.abs(dx) / (walkSpeed() * 0.6); }
        else if (dh > UP) {   // too high in one go: climb the highest thing he can reach from here, a stepping stone toward it
          const reach = UP; let q = null;
          for (const c of floors) if (c !== f && !c.ground && c.y < f.y - 8 && c.y >= f.y - reach && st.x > c.x1 + HALF_W && st.x < c.x2 - HALF_W && clear(st.x, c.y, CFG.size + 4) && (!q || c.y < q.y)) q = c;
          if (q) { st.mode = 'prep'; st.prep = { f: q, dh: f.y - q.y, until: t + 0.18 + Math.random() * 0.14, climb: f.y - q.y > CFG.size * 0.2 }; st.amt = 0; return; }
          let nb = null;   // none right above him: walk to the nearest one he could climb, then climb it
          for (const c of floors) if (c !== f && !c.ground && c.y < f.y - 8 && c.y >= f.y - reach && c.x2 - c.x1 > 2 * HALF_W + 24 && clear(Math.max(c.x1 + HALF_W + 10, Math.min(c.x2 - HALF_W - 10, st.x)), c.y, CFG.size + 4) && (!nb || Math.min(Math.abs(st.x - c.x1), Math.abs(st.x - c.x2)) < Math.min(Math.abs(st.x - nb.x1), Math.abs(st.x - nb.x2)))) nb = c;
          if (nb && !g.rel) { st.goal = { f: nb, x: Math.max(nb.x1 + HALF_W + 10, Math.min(nb.x2 - HALF_W - 10, st.x)), until: t + 30, mind: 'step up' }; return; }
          giveUp('too high');   // nothing to step up on
        }
        else if (under) { st.mode = 'prep'; st.prep = { f: g.f, dh, until: t + 0.18 + Math.random() * 0.14, climb: dh > CFG.size * 0.2 }; st.amt = 0; return; }   // wind up first
        else st.dir = Math.sign(g.x - st.x) || st.dir;   // toward the spot he chose on it, then up
      } else {   // below him: head for the edge of this floor nearest to it and step off
        const ok = q => q && !(q.ground && q.y - f.y > innerHeight * 0.8) && q.y <= Math.max(g.f.y, O.y + innerHeight - 10) && q.y - f.y <= STEP, lands = (d, any) => { const x = d < 0 ? f.x1 - HALF_W : f.x2 + HALF_W; return [landingBelow(x, f.y), landingBelow(x + d * HALF_W * 2, f.y)].some(q => ok(q) && (any || q === g.f)); },   // the drop dropTo() would take
          alt = nextWord(f, g.f) || ([-1, 1].filter(d => lands(d)).length ? [-1, 1].filter(d => lands(d)) : [-1, 1].filter(d => lands(d, 1))).sort((a, b) => Math.abs((a < 0 ? f.x1 : f.x2) - st.x) - Math.abs((b < 0 ? f.x1 : f.x2) - st.x))[0];
        if (!alt) {   // no step down from an end of it: by his hands, onto the ledge he wants or one on the way there
          if (!g.low || g.low.f !== f || t > g.lowT) { g.lowT = t + 0.8; g.low = lowSpot(f, g.f, Math.max(f.x1, Math.min(f.x2, g.x))) || lowSpot(f, null); if (g.low && g.low.g !== g.f && g.low.g.y > g.f.y + 4) g.low = null; }
          const w = !g.low && wallWay(f, g.f); if (w) { const dx = w.x - st.x; if (Math.abs(dx) < Math.max(2.5, CFG.size * 0.03)) { goWall(w); return; } st.dir = Math.sign(dx); st.brake = Math.abs(dx) / (walkSpeed() * 0.6); g.low = null; g.wx = w.x; }
          else if (!g.low) { if (g.toView && st.away >= 2 && lost()) return; giveUp('no way down'); st.mode = 'idle'; st.idleUntil = t + jitterT(0.5); return; }
          if (g.low) { const dx = g.low.x - st.x; if (Math.abs(dx) < Math.max(2.5, CFG.size * 0.03)) { goLow(g.low); g.low = null; return; } st.dir = Math.sign(dx); st.brake = Math.abs(dx) / (walkSpeed() * 0.6); g.lowT = Math.max(g.lowT, t + 0.3); } }
        const tx = !alt ? (g.low ? g.low.x : g.wx) : alt ? (alt < 0 ? f.x1 - 20 : f.x2 + 20) : g.x > f.x1 && g.x < f.x2 ? (g.x - f.x1 < f.x2 - g.x ? f.x1 - 20 : f.x2 + 20) : g.x;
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
    const k = (st.spdK || 1) * (ENV.REL ? ENV.REL.body(WHO).speedK : 1) * (st.carrying ? 0.7 : 1) * (0.82 + 0.28 * (st._n ? st._n.energy : 0.65)) * (1 - 0.45 * Math.min(1, Math.abs(st.rise || 0) / (0.15 * CFG.size))) * limp();   // a run, a creep, a sore leg, a bird in hand; tired he walks slower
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
    if (toEnd < HALF_W * 1.1 && st.goal && st.goal.f !== f && f.runs && st.goal.f.runs && nextWord(f, st.goal.f) === st.dir) { const q = st.goal.f, w = st.dir > 0 ? q.x1 - f.x2 : f.x1 - q.x2;   // the space between two words is narrower than his stride: he walks over it, one foot on the last letter, the next on the first (he hopped there and back again: 12-25)
      if (w <= CFG.size * 0.36 && refloor(q)) { st.relF = q.el || q; st.relY = st.y - q.y; st.floor = q; st.edgeAt = 0; st.mv = (st.mv || 0) + Math.abs(nx - st.x); st.x = nx; st.ph += dt * sty.cadence * k; return; } }
    if (toEnd < HALF_W * 1.1 && st.goal && st.goal.f !== f) { const q = gapHop(f); if (q && q.f === st.goal.f && Math.abs(q.f.y - f.y) < CFG.size * 0.3) { if (crossed(q.x)) { st.amt = Math.max(0, st.amt - dt * 3); return; } st.edgeAt = 0; st.dropF = q.f; st.mode = 'prep'; st.prep = { f: q.f, dh: 0, until: t + 0.12 + Math.random() * 0.1, climb: false, over: q.x }; st.amt = 0; return; } }   // the gap between two words of one line: a small hop, nothing to stop and look at (on the phone he stood before it for half a minute: 12-24)
    if (past) {   // a ledge (or the side of the screen): stand at the edge a moment and look down (Shimeji, Celeste's teeter), then step off onto the ledge below or turn back
      if (!(st.edgeAt > 0) && !(ALT && (t - (st.edgeT ?? -9) < 4 || (st.goal && st.goal.toView)))) { st.edgeT = t; st.edgeAt = t + 0.3 + Math.random() * 0.3; st.mode = 'idle'; st.idleUntil = st.edgeAt; st.amt = 0; if (inView()) gest = { name: 'peer', t0: t, dur: 1, side: st.dir, amp: 1, f: 1 }; return; }
      st.edgeAt = 0;
      if (st.goal) { const q = hopOver(f); if (q && q.f === st.goal.f) { st.dropF = q.f; st.mode = 'prep'; st.prep = { f: q.f, dh: 0, until: t + 0.18 + Math.random() * 0.14, climb: false, over: q.x }; st.amt = 0; return; } }
      if (dropTo(nx, f.y)) { st.mode = 'prep'; st.prep = { f: st.dropF, until: t + 0.12, drop: true, nx }; st.amt = 0; return; }
      if (st.goal) { const q = hopOver(f); if (q) { st.dropF = q.f; st.mode = 'prep'; st.prep = { f: q.f, dh: 0, until: t + 0.18 + Math.random() * 0.14, climb: false, over: q.x }; st.amt = 0; return; } }   // ALT: no drop from this end, but the next ledge across the gap: a stepping stone on the way (the phone top's end to the Tech rule)   // a crouch, then a small forward arc onto the ledge he looked at (prep below), not past it (behind a picture in the way)
      if (st.goal && st.goal.toView && st.away >= 4 && lost()) return;   // left off camera with no ledge he can step down to: the lost case
      if (st.goal) giveUp(nextWord(f, st.goal.f) ? 'someone is there' : 'no way down');   // nothing to step down to: that place is not reachable from here (no pacing to the edge and back)
      st.dir = -st.dir; st.mode = 'idle'; st.idleUntil = t + jitterT(0.8 + Math.random() * 1.5); return;
    }
    if (toEnd > HALF_W * 1.8) st.edgeAt = 0;
    if (f.runs && Math.abs(footY(f, nx) - st.y) > STEPUP) {   // the next letter is so much taller or shorter that no step reaches it: a hop
      const go = st.dir * CFG.size * 0.12; if (!hopTo(f, nx + go) && !hopTo(f, nx)) { if (st.y > footY(f, nx)) { st.mode = 'prep'; st.prep = { f, dh: st.y - footY(f, nx), until: t + 0.15, climb: true, over: nx + go, hx: nx + go }; st.amt = 0; } else giveUp('too deep a step'); } return; }
    if (here(f, nx) || !here(f, st.x)) { if (!(st.amt > 0) && !legsBusy()) st.ph = (PL.sd === 'R' ? 0.5 : 0) + 0.01;   // from a standstill the first step is the free foot's: the loaded one starts its stance where it stands
      st.mv = (st.mv || 0) + Math.abs(nx - st.x); st.x = nx; st.ph += dt * sty.cadence * k * Math.max(0.5, pv); st.amt = Math.min(1, st.amt + dt * 2.5, Math.max(0.25, Math.min(st.brake, 0.35 + 0.65 * pv))); st.slideDir = st.dir; }   // the walk phase advances with distance (one cycle per cycleLen), so feet never slide
    // too low to walk under: a wall like any other, he turns or goes round
    else {
      st.amt = Math.max(0, st.amt - dt * 5);
      if (st.amt === 0) blocked(f);
    }
  } else if (st.mode === 'prep') {   // knees bend, arms swing back: the wind-up before a jump
    if ((st.sitK || 0) > 0.04) { st.prep.until += dt; if (st.prep.t0 != null) st.prep.t0 += dt; return; }   // on his feet first
    if (t > st.prep.until) {
      const P = st.prep;
      if (P.drop) { st.air = true; st.hop = true; st.vx = st.dir * 70 * K; st.vy = -120 * K; st.x = P.nx; st.mode = 'walk'; fallBehind(P.nx, f.y, P.f.y); return; }   // the step-down's push-off
      if (P.pounce) { const dx = P.pounce.x - st.x; st.air = true; st.hop = true; st.pounce = P.pounce; st.floor = null; st.dir = Math.sign(dx) || st.dir; st.vy = -Math.sqrt(2 * G * HIGH); st.vx = Math.sign(dx) * Math.min(FAR, Math.abs(dx)) * G / (-2 * st.vy); st.mode = 'walk'; return; }
      // P.over: the top of the thing in front of him, not a ledge overhead: the hop carries him across onto it
      if (!P.climb && P.over != null && P.f && (bodyAt(P.over, footY(P.f, P.over), 1) || closer(P.over))) { st.prep = null; giveUp('somebody stands there'); st.mode = 'idle'; st.idleUntil = t + jitterT(0.4, 0.4); return; }
      if (!P.climb) { let x = P.over ?? null;   // where on it he comes down (he jumped straight up beside it and fell past it, 610 px: 12-25)
        if (P.f && x == null) for (let d = 0; d <= NEAR && x == null; d += 3) for (const q of d ? [st.x + st.dir * d, st.x - st.dir * d] : [st.x]) if (here(P.f, q) && inkFloorOK(P.f, q) && !bodyAt(q, footY(P.f, q), 1)) { x = q; break; }
        st.prep = null; if (x == null || !hopTo(P.f, x, footY(P.f, x), FAR)) { giveUp('too far for his legs'); st.mode = 'idle'; st.idleUntil = t + jitterT(0.4, 0.4); } }
      else if (!ALT && P.f && worn(P.f.y, P.over ?? st.x)) { st.prep = null; giveUp('up there a moment ago, one spot'); st.mode = 'idle'; st.idleUntil = t + jitterT(0.4, 0.4); return; }
      else { st.mode = 'climb'; st.floor = null; st.climb = { from: f, f: P.f, wall: P.wall || null, t0: t, y0: st.y, x0: st.x, hx: P.hx, xTo: P.over, hang: (0.25 + Math.random() * 0.35) * (st.hangK || 1), pull: 0.95 + Math.random() * 0.35 }; }
    }
  } else if (st.mode === 'crawl') {   // on hands and knees under something too low to stand in, until there is room again
    if ((st.crawlK || 0) < 0.9) return;   // still getting down
    if (!st.low) lowGo('hands_knees');
    // Crawling is a way through, not a place to be: when nowhere on this ledge he can stand (it slid up under the page's bar with him on it: Read less, 12-24, 25 s on all fours), he gets
    // off it, down to the next one; when he can stand somewhere, that is where he crawls to.
    if (t - (st.crawlS ?? t) > 2.5 && !(t < (st.crawlLook || 0))) { st.crawlLook = t + 1.5; let s = null; for (let d = 8; d < f.x2 - f.x1 && s == null; d += 8) for (const x of [st.x + st.dir * d, st.x - st.dir * d]) if (onFloor(f, x) && pass(x, f.y, CFG.size + 4)) { s = x; break; }
      if (s != null) { if (t - st.crawlS > 6 && Math.sign(s - st.x) !== st.dir) { st.dir = -st.dir; st.crawlS = t; } }
      else if (!((q) => q && !q.ground && footY(q, st.x) - f.y < HANG + CFG.size * 1.2 && footY(q, st.x) < O.y + innerHeight)(landingBelow(st.x, f.y + 4))) { const q = !ALT && lowSpot(f, null); if (q && Math.abs(q.x - st.x) < CFG.size * 0.5) { goLow(q); return; } if (!ALT && catchEdge(f)) return; if (t - st.crawlS > 6) { st.dir = -st.dir; st.crawlS = t; } }
      else if (!ALT && leapDown(f)) return;
      else { st.inkFell = { f, x: st.x, t }; st.floor = null; st.air = true; st.hop = true; st.vy = -70 * K; st.vx = st.dir * 40 * K; st.mode = 'walk'; st.amt = 0; st.goal = null; st.route = null; poke('no room to stand here'); return; } }
    const L = st.low, M = LOW[L.m], k = (ENV.REL ? ENV.REL.body(WHO).speedK : 1) * (0.8 + 0.3 * (st._n ? st._n.energy : 0.65)), pu = M.pulse ? 1 + M.pulse * Math.sin(2 * Math.PI * st.ph) : 1;   // scoot and army crawl go in pushes
    if (L.b < 1) L.b = Math.min(1, L.b + dt / (0.3 + 0.2 * L.P.amp));
    if (!(t < (st.lowGapAt || 0))) { st.lowGapAt = t + 0.15; st.lowGap = Math.min(gapAt(st.x, f.y), gapAt(st.x + st.dir * 12, f.y)); }
    const G = window.__lowGait, pace = G && G.mode === L.m && G.pace > 0 ? G.pace : M.pace, W = st.pw && st.pwT === t ? st.pw : null; let nx = st.x + st.dir * walkSpeed() * 0.3 * pace * L.P.spd * pu * dt * k * Math.max(0, W ? W.k : 1);   // pace: relative to hands and knees (0.3 of his walk)
    if (W && W.back) { giveUp('no way past ' + W.who); st.dir = -st.dir; st.crawlT = t; return; }   // on all fours the same right of way as on his feet: he went right through Zion (12-24)
    if (W && W.stop != null) { const q = W.stop - scrollX + O.x; if ((nx - q) * st.dir > 0) nx = (q - st.x) * st.dir > 0 ? q : st.x; } if (W && W.k < 0.06) return;
    if (pass(st.x, f.y, CFG.size + 4) && pass(st.x + st.dir * 14, f.y, CFG.size + 4) && t - st.crawlT > 0.6) { st.mode = 'walk'; return; }   // headroom here and ahead: out the other side, he stands up
    const past = st.dir > 0 ? nx + HALF_W * 0.4 > f.x2 : nx - HALF_W * 0.4 < f.x1;
    if (past) { if (dropTo(nx, f.y)) { st.air = true; st.hop = true; st.vx = st.dir * 60 * K; st.vy = -60 * K; st.x = nx; st.mode = 'walk'; } else st.dir = -st.dir; return; }
    if (t > L.next && L.b >= 1) { L.next = t + 1 + Math.random() * 1.5; const up = pickLow(f, nx + st.dir * 10); if (up && LOW[up].H > M.H && Math.random() < 0.5) lowGo(up); }   // room overhead again: now and then he comes up into a more upright move
    if (pass(nx + st.dir * 10, f.y, st.lowH + 4)) { st.x = nx; st.ph += dt * M.rate * L.P.rate * k; }
    else if (L.b >= 1 && (st._lk = pickLow(f, nx + st.dir * 10, L.m)) && LOW[st._lk].H < M.H) lowGo(st._lk);   // lower ahead: down into a flatter move, no stop
    else { walls.push({ f, dir: st.dir, t, crawl: true }); st.dir = -st.dir; st.crawlT = t; poke('a dead end, even crawling'); missed('dead end'); }   // remembered, so he does not crawl straight back in   // too tight even on all fours: back out the way he came
  } else if (st.mode === 'idle') {
    if (!st.goal && st.route && st.route.length && !st.held && !st.relOrder && t > st.idleUntil && !legsBusy()) { if (!nextLeg()) st.route = null; if (st.goal || st.mode !== 'idle') return; }   // a way begun and left without its next step (someone stood on the waypoint, an order came between): on with it; it kept Hugo's body 'under way' and his mind waiting for a minute (12-24)
    if (!st.goal && !st.held && t > (st.roomAt || 0)) { st.roomAt = t + 0.3 + Math.random() * 0.4; const C = CT(), q = C && C.inside(WHO);   // standing in front of or inside someone (he landed there, they sat down): the one without the right of way walks out of it, by steps
      if (q && (q.mine || (st.pw && st.pw.shift != null))) { const s = freeSpot(f, st.x, Math.sign(pageX(st.x) - q.b.x) || -st.dir, CFG.size * 5); if (s != null) { gest = null; goTo(f, s, { auto: 1, tol: 3, mind: 'some room' }); return; } } }
    if (!st.goal && st.amt < 0.05 && !legsBusy() && st.ropeHeld !== 'tug' && (ALT && !clear(st.x, f.y, CFG.size + 4) || !st.held && !standInk(f, st.x, 0.22))) { const x = ALT && !clear(st.x, f.y, CFG.size + 4) ? idleSpot(f) : inkSpot(f);   // Hugo on letters: on to where both soles have ink under them
      const g = { x, auto: 1, tol: 1.5, rope: st.ropeHeld ? 1 : 0 }; if (x != null && Math.abs(x - st.x) >= thereBy(g) && t > (st.shufAt || 0)) { st.shufAt = t + 1.5; gest = null; goTo(f, x, g); return; } }   // a step onto it, never a slide (owner 12-24)   // stopped in front of a label or the title: he walks on to where he covers nothing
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
  if (!h) return false;   // nowhere on this view (Read less, another project's sheet): he is where he was when it comes back
  if (h !== host) { if (host) realm.from = { x: st.x - O.x, y: st.y - O.y }; host = h; ROOF = !!h && h.matches('section,#os'); realm.at = performance.now();
    if (h) { if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.append(layer); }
    if (st.beh) behEnd(false); gest = null; bornTries = 0; dirty = true; scanAt = 0; floors = []; seams = []; allFloors = []; ink = []; textInk = [];
    Object.assign(st, { floor: null, air: false, held: false, hop: false, goal: null, route: null, enter: null, climb: null, prep: null, mode: 'walk', amt: 0, vx: 0, vy: 0, bornOnce: false, sitK: 0, yaw: null, welcome: false, give: null }); canvas.style.clipPath = '';
    hit.style.pointerEvents = ROOF ? '' : 'none'; }   // on the list row a tap opens the project: he never takes it
  const r = h.getBoundingClientRect(); if (realm.sat && (r.bottom < -innerHeight || r.top > innerHeight * 2)) return false;   // not before he is seated in his load realm: that happens at load, far off screen or not
  const y = -(r.top + h.clientTop); if (!realm.seen) { realm.seen = 1; curSY = y; } O.x = -(r.left + h.clientLeft); O.y = y; pageW = h.clientWidth; return true;
}
// The last net (the desktop's landing, 12-24: a root of a hair below zero is no number, the springs keep it for good, and he is gone for half a minute): no missing number stays in his
// bones, his springs or his place. Whatever let it in is told loudly; he starts again from his rest pose where he last was.
const good = { x: 0, y: 0 };
function whole() {
  let n = (st.rise || 0) + st.x + st.y + (st.vx || 0) + (st.vy || 0) + (st.yaw || 0) + (st.amt || 0) + st.ph + (st.tilt || 0) + PL.y + view.position.x + view.position.y + view.position.z + view.rotation.x + view.rotation.z + view.scale.x + inner.position.x + inner.position.y; for (const b of rest.keys()) n += b.quaternion.x + b.quaternion.w; if (Number.isFinite(n)) { good.x = st.x; good.y = st.y; return; }
  const bad = [...rest.keys()].filter(b => !Number.isFinite(b.quaternion.x + b.quaternion.w)).map(b => b.name); (window.__lostNumbers ||= []).push({ t: +t.toFixed(2), who: WHO, mode: st.mode, land: st.land, gest: gest && gest.name, bad }); console.error(WHO + ': a number went missing in his body', st.mode, gest && gest.name, bad.join(' ') || 'place or view');
  for (const [b, q] of rest) b.quaternion.copy(q); cur.clear(); armCur.L = armCur.R = null; look = lookGoal = 0; ATT.dir = ATT.pitch = 0; POST.lx = 0; HOLD.L.w = HOLD.R.w = 0; Object.assign(PL, { sd: null, A: null, lx: null, res: null, lb: null, lt: null, y: 0 }); PL.o.L = PL.o.R = null; view.position.set(0, 0, 0); view.rotation.set(0, 0, 0); inner.position.set(0, 0, 0); st.turn = null; st.yaw = null;
  for (const k of ['vx', 'vy', 'amt', 'ph', 'tilt', 'sitK', 'squash', 'land', 'lean', 'lane', 'zs']) if (st[k] != null && !Number.isFinite(st[k])) st[k] = 0; if (!Number.isFinite(st.x)) st.x = good.x; if (!Number.isFinite(st.y)) st.y = good.y; gest = null; model.updateMatrixWorld(true);
}
function frame(now) {
  requestAnimationFrame(frame);
  // Real time, up to a quarter second per frame: on a slow page (a busy machine draws a few frames a second) he keeps
  // living at the right speed, and in step with REL's clock, instead of moving in slow motion. Physics runs in 50 ms slices.
  // But a stall is not played back (12-25: the page hung for 0.7 s, and in the first picture after it he had done most of a leap: he hung there out of nothing): no picture takes in much more than the ones before it did.
  const gap = Math.max(0, Math.min((now - last) / 1000, 0.25)), dt = Math.min(gap, Math.max(0.04, beat * 1.6)); beat += (gap - beat) * 0.1; last = now; t += dt;
  if (ALT && !realm()) { canvas.style.visibility = 'hidden'; hit.style.display = 'none'; hud.style.opacity = 0; if (shadeCss) { shade.style.opacity = 0; shadeCss = ''; } return; }
  // not on every scroll frame, and not mid-scroll at all (a full-page layout read then stutters the scroll), unless very stale
  if (simple() !== st.simple) { const was = st.simple; st.simple = simple(); scan(); if (!ALT && was != null && st.bornOnce && !st.held && (st.y > docH() + 40 || st.y < O.y - CFG.size || !st.floor || st.floor.ground || st.floor.screen || !refloor(st.floor))) { if (st.beh) behEnd(false); relaid(); } }
  else if (st.relay && !st.held) relaidTry();
    // Scroll / Read less flipped: his world changed under him, look now (not after the scroll settles)
  else if (now - scrolledAt > 250 && ((dirty && now - scanAt > 400) || now - scanAt > 2500)) scan();   // never mid-scroll: once it stops
  if (barInk) { barInk.t = O.y - 400; barInk.b = O.y + barInk.h; }   // the nav's wall in viewport space, every frame
  if (st.welcome && st.bornOnce && inView() && !(ALT && ALT.hold && ALT.hold())) { st.welcome = false; st.idleUntil = t + (ALT && ALT.seat ? 0.1 + Math.random() * 0.3 : 2.5 + Math.random() * 3); }   // ALT: first seen, seated at home: the welcome sit, then his life
  if (st.standIn) handover();
  if (!ALT && inView() && !st.onWay) { const q = st.lastSeen ||= {}; q.t = t; q.x = st.x - O.x; q.y = st.y - O.y; q.sy = O.y; }
  if (faceIn()) { st.away = 0; st.awayT = t; st.aheadIn = 0; } else st.away = t - (st.awayT ?? (st.awayT = t));   // the off-camera clock (seconds since any of him last showed) the come-back (1.5 s) and the lost case (4 s) wait on: time, not beats (a beat counter ran ahead whenever an order ended and the next beat came at once)
  if (!ALT && st.floor) { if (!barOver(st.floor)) st.barF = null; else if (st.bornOnce && !st.air && !st.held && !st.dead && !st.dazed && !st.enter && !st.standIn && now - scrolledAt > 250) underBar(st.floor); }
  // The visitor has come to rest somewhere and he is not there (12-24: over a third of the time somebody read a section he was out of the picture, crawling or standing where nobody was): the farther
  // he has been left behind the sooner he comes in, whatever he was at; only just outside he may finish his step
  if (!ALT && simple() && st.bornOnce && !st.air && !st.held && !st.dead && !st.enter && !st.standIn && (!['prep', 'climb'].includes(st.mode) || (st.climb && (st.climb.hang || st.climb.over || st.climb.rope))) && !(st.climb && st.climb.rope && t - st.climb.t0 < 6) && now - scrolledAt > 250 && t - (st.dogAt || 0) > (legsShow() ? 0.4 : 1) && !(legsShow() && st.toView && (st.goal || (st.route && st.route.length))) && st.away >= ((st.y < O.y ? O.y - st.y : st.y - CFG.size - O.y - innerHeight) > innerHeight * 0.2 ? 0.2 : legsShow() ? 0.35 : 1.5)) {
    st.dogAt = t; if (st.relOrder) relEnd('interrupted'); if (st.beh) behEnd(false); st.goal = null; st.route = null; if (st.mode === 'crawl' || st.mode === 'lane') { st.mode = 'idle'; st.crawlK = 0; st.hopL = null; st.hopY = 0; }
    const was = st.climb, on = was && (was.hang || was.rope); if (lost() && on && !(st.climb !== was && st.climb && st.climb.rope)) { if (st.climb === was) st.climb = null; ENV.__pack.rope.drop(); } }
  if (!ALT && !simple()) follow(now);
  if (st.climb && st.climb.low && st.mode !== 'climb' && !st.floor && !st.air && !st.held) { (st.climbLog || (st.climbLog = [])).push({ t, why: 'mode set to ' + st.mode, low: st.climb.low }); st.mode = 'climb'; }   // he hangs by his hands: a pose or an act that would have him stand (his reading, 12-24) does not take the ledge out of them
  if (!st.floor && !st.air && !st.held && st.mode !== 'climb' && !st.relay) { if (st.bornOnce) { if (ALT || !reFoot()) { st.air = true; st.hop = false; st.vy = 0; } } else if (!born()) { canvas.style.visibility = 'hidden'; return; } }   // born once; after that a lost floor is a fall from where he is (no relocation, no drop from the top), never a vanish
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
  // a sheet comes up over the list: he sees it, stops what he is doing and starts to get up; it is his own and he goes there, or another one's and he sits down again when it is gone
  const over = PIN() && SHEET && SHEET.classList.contains('on'); if (over && !st.overT) { if (st.beh) behEnd(false); gest = null; st.pendGest = null; if (st.mode === 'sit') { st.mode = 'idle'; st.idleUntil = t + 9; } } st.overT = over ? st.overT || t : 0;
  if (PIN() && !over && st.bornOnce && st.floor && !st.held && !st.air && (st.mode !== 'sit' || st.goal)) { st.goal = null; st.route = null; st.prep = null; st.amt = 0; st.mode = 'sit'; }
  if (!reduced) { for (let r = dt; r > 1e-6; r -= 0.05) step(Math.min(0.05, r)); } else st.mode = 'idle';
  if (DEBUG && !ALT) oneWay(dt);
  if (!reduced && st.floor && !st.air && !st.held && st.mode !== 'climb' && refloor(st.floor)) { onTop(st.floor); if (t - (st.heldT ?? -9) >= 3) inkGuard(st.floor, 0); }   // the pose drawn this frame is the one judged: the last substep's walk can carry a sole back out over a gap after the substep's own check
  if (!(st.lw && t - st.lw.t < 0.12)) riseGo(dt); else if (!st.floor || st.air || st.held || st.mode === 'climb') st.relF = null;   // (on letters: letters())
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
    if (!st.air) st.letDown = false;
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
  if (sy < -CFG.size - 40 - PRE || sy > innerHeight + Math.max(60, CFG.size * 1.4) + PRE) { canvas.style.visibility = 'hidden'; hit.style.display = 'none'; hud.style.opacity = 0; if (shadeCss) { shade.style.opacity = 0; shadeCss = ''; } return; }   // alive, just not in view
  hit.style.display = '';
  if (ALT && !ROOF) { const cut = st.mode === 'climb' ? -1e9 : sy - innerHeight, op = Math.round(Math.max(0, Math.min(1, 1 - (cut + CFG.size * 0.25) / (CFG.size * 0.3))) * 20) / 20; if (canvas._op !== op) { canvas._op = op; canvas.style.opacity = op; } }   // on the phone's list he sits on a row that can lie just under the fold: he comes up with the scroll as a whole, never a head cut off by the screen's edge (owner 12-24)
  { const C = st.climb && st.climb.over ? st.climb : null, tall = Math.round(CFG.size + (SIT_H - CFG.size) * Math.min(1, st.sitK || 0)), hx = C && C.side ? C.side * HALF_W * 2.1 : 0;   // behind a card only what shows of him can be touched: the rest is the card's (its app, its links)
    const hh = !C ? tall : C.side ? (C.k > 0.4 ? Math.round(CFG.size * 0.5) : 0) : Math.round(Math.max(0, Math.min(tall, C.over.t - st.y + tall))); if (hit._h !== hh) { hit._h = hh; hit.style.height = hh + 'px'; }   // seated, the grab box is his seated body only: the link or label he sits on stays clickable around him
    hit.style.transform = `translate3d(${Math.round(st.x + hx - O.x - HALF_W)}px,${Math.round(sy - tall)}px,0)`; }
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
  else if (st.mode === 'climb') { poseClimb(st.climb); inner.position.copy(st.climb.own ? hip : feet).multiplyScalar(-S); }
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
  attend(dt); if (st.overT) { ATT.dir = Math.max(-0.9, Math.min(0.9, (innerWidth / 2 - (st.x - O.x)) / (CFG.size * 1.5))); ATT.pitch = 0.32; }   // it comes from below
  // hovering: he looks at the pointer
  if (st.hover && !st.held && t >= (st.hoverAt || 0)) { const dx = (st.px || st.x) - st.x; lookGoal = Math.max(-0.9, Math.min(0.9, dx / 200)); }
  if (st.glance && t >= st.glance.until) st.glance = null;
  if ((st.watch || 0) > t && pointer.in && !st.held) { st.interest = { x: pointer.cx + O.x, y: pointer.cy + O.y, what: 'cursor' }; lookGoal = Math.max(-0.9, Math.min(0.9, (st.interest.x - st.x) / 200)); }   // his mind chose to watch it: his eyes follow it
  // Lean: into acceleration and against braking (measured ax, capped at 16 deg), plus a little forward at speed; 60 % in the chest,
  // 40 % as a whole-body tilt about the feet (Sackboy leans from the ground up).
  const lean0 = st.air || st.held ? 0 : Math.max(-0.28, Math.min(0.28, (st.ax || 0) * st.dir * 0.0012)) + 0.06 * st.amt, lean = st.lean = (st.lean || 0) + Math.max(-2 * dt, Math.min(2 * dt, lean0 - (st.lean || 0)));   // a stop is measured in one picture: his back gets there at two radians a second, his head went 28 px at once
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
  if (gest && (ARM.L !== arm0.L || ARM.R !== arm0.R || gest.name === 'yawn')) { const k = Math.max(0, 1 - (t - gest.t0) / 0.25); for (const q of ['L', 'R']) if (HOLD[q].P && HOLD[q].P.some(z => z[0] === 'strap')) HOLD[q].W *= k; }   // one hand has something to say: the other lets go of the strap and hangs, and takes it again when that is over
  { const u = gest ? (t - gest.t0) / gest.dur : 0, e = gest ? Math.max(0, Math.min(1, u * 4, (1 - u) * 4)) : 0; for (const q of ['L', 'R']) if (ARM[q] !== arm0[q]) HOLD[q].W *= 1 - e; arm0.L = ARM.L; arm0.R = ARM.R; }   // the gesture has that arm
  if (packPose) packPose(dt); for (const q of ['L', 'R']) if (ARM[q] !== arm0[q] || st.carrying) HOLD[q].W = 0;   // backpack.js: swing the pack off, reach into the pocket, hold or read the item (after gestures, before the springs)
  legFirm = !!st.floor && !st.air && !st.held && (st.mode === 'walk' || st.mode === 'idle') && crawlE < 0.01 && sitE < 0.01;
  armGrip = st.mode === 'climb' && !!st.climb && !!st.climb.rope && !st.climb.land;
  if (RISE.act) { const R = RISE, H = HOLD[R.side], z = CFG.size; R.lack = H.W > 0 ? H.lack ?? 9 : 9; R.behind = balance();   // he leans over to the hand as far as its shoulder needs, less once his hips are up
    const want = !R.nofl && H.P && H.P[0][0] === 'side' ? 1 : 0; R.roll = Math.max(0, Math.min(want ? (st.sitK < 0.5 ? 0.5 : 0.75) : R.roll, R.roll + (want && R.lack > -0.02 * z ? 3.4 : want && R.lack > -0.045 * z ? 0 : -2.2) * dt)); }
  if (st.mode === 'climb' && st.climb.own) st.climb.own.late(st.climb);
  applyPose(dt, st.held || st.air); holdPoints(dt); armWatch = true; applyArms(dt, st.held || st.air); if (ALT) alt.pose();
  const dz = st.dance; st.dance = null; st.hopA = dz ? dz.air : 0;   // set by this frame's dance pose only
  if (dz) { const c = k => cur.get(B[k]) || [0, 0, 0]; dz.drop = dropOf(c('thighL'), c('shinL'), c('thighR'), c('shinR')) - dz.air; }   // from the sprung knees: the planted foot stays put
  const yawGoal = dz && !st.air ? Math.sign(st.dir || 1) * 0.7 + dz.yaw : st.mode === 'lane' && st.hopL ? (st.hopL.to < 0 ? st.dir * (Math.PI / 2 + 0.7) : st.dir * (Math.PI / 2 - 0.9)) :   // into the page or out of it, through profile
    st.mode === 'climb' ? (st.climb && st.climb.own ? st.climb.yaw : st.climb && st.climb.over ? (st.climb.look || 0) * 0.25 : st.climb && st.climb.rope ? ropeFace() * (Math.PI / 2 - 0.2) : Math.PI) : crawlE > 0.3 ? (st.dir > 0 ? Math.PI / 2 : -Math.PI / 2) :(st.mode === 'sit' || sitE > 0.5) && !st.air ? (SIDEWAYS ? sitDir() * SITYAW : ALT && st.floor && st.floor.text && sideOf(st.x, st.y) ? sideOf(st.x, st.y) * (Math.PI / 2 - 0.15) : -0.35) : (st.dir > 0 ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.45) - (st.mode === 'walk' ? st.dir * (st.laneV ? 0.4 * Math.sign(-st.laneV) : 0) : 0);   // stepping across his ledge he turns that way
  if (st.yaw == null) st.yaw = yawGoal;
  // A reversal is never a mirror flip: he turns through profile in half a second or so (eased), head and chest first, the direction locked for the turn; small
  // changes of bearing ease in as before.
  if (!dz && Math.abs(Math.atan2(Math.sin(yawGoal - st.yaw), Math.cos(yawGoal - st.yaw))) > 0.6 && !(st.turn && st.turn.to === yawGoal)) { st.turn = { from: st.yaw, to: yawGoal, t0: t, dur: ((st.amt > 0.05 ? 0.42 : 0.5) + 0.12 * Math.random()) * (ALT ? 0.94 : 1.06) / Math.max(0.85, Math.min(1.2, st.spdK || 1)) }; st.turnT = t; if (st.mode === 'walk' && !st.air) st.amt = 0; }
  if (st.turn) { const u = Math.min(1, (t - st.turn.t0) / st.turn.dur), d = Math.atan2(Math.sin(st.turn.to - st.turn.from), Math.cos(st.turn.to - st.turn.from)), k = hipsIn(u); st.yaw = st.turn.from + d * k * k * (3 - 2 * k); if (u >= 1) st.turn = null; }
  else { let dyaw = yawGoal - st.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw)); st.yaw += dyaw * Math.min(1, dt * (dz ? 14 : 7)); }
  inner.rotation.y = st.yaw;
  const planting = !!FOOT.L && !!st.floor && !(st.trip && !inView()) && !st.air && !st.held && !dz && (st.mode === 'walk' || st.mode === 'idle') && sitE < 0.01 && crawlE < 0.01 ;   // on his feet his feet are planted: walking, turning (on the loaded foot) and standing (owner 12-19: idle poses moved them)
  const bob = !planting && !st.air && (st.mode === 'walk' || st.mode === 'idle') ? (1 - Math.cos(4 * Math.PI * st.ph)) * 0.5 * CFG.size * 0.04 * st.amt : 0;   // planted: the bob comes from his legs (plant())   // 4 % of his height: a walk you can see at 64 px
  const crouch = st.land > 0 ? -st.land * 20 * K : 0;
  view.rotation.z = st.held || st.air ? -st.tilt : -st.dir * lowN.pitch * crawlE - (lean * 0.4 - (st.ropeLean || 0)) * st.dir;   // leans into the motion; crawling, his back tips forward over his hands
  if (st.climb && st.climb.side) view.rotation.z = -st.climb.side * 0.46 * st.climb.k;
  const laneE = (q => q * q * (3 - 2 * q))(Math.max(0, Math.min(1, -(st.lane || 0))));   // 0 in front .. 1 in the back lane of his ledge: a body's depth further in, a little smaller, a hair higher, drawn behind who is in front
  const vy = sy + (st.rise || 0) - (st.hopY || 0) + st.par, lsc = (DP ? DP.scaleOf(st.zs) : 1) * (1 - 0.11 * laneE);   // vy: drawn height (lane-hop arc, parallax; the back lane is no higher: its feet stand on the same line, a lift there was standing on air: 12-25); lsc: lane scale
  const squ = st.sqAt == null || st.air ? 1 : Math.min(1, (t - st.sqAt) / 0.23), sq = squ < 1 ? (st.squash || 0) * (1 - squ) * (1 - squ) : 0;   // landing squash: a 0.23 s envelope from the landing, eased out, exactly 1,1 after (never tied to a mode's recovery branch)
  st.sq = sq;
  const str = st.air && st.vy < 0 && t - (st.airAt || -1) < 0.12 ? 1 - (t - st.airAt) / 0.12 : 0;   // takeoff: a 0.12 s stretch up from the feet
  { const q = planting ? 0 : sq; view.scale.set(lsc * (1 + 0.3 * q - 0.12 * str), lsc * (1 - 0.3 * q + 0.15 * str), lsc); }   // on his feet a landing bends his knees (letters()), it does not press him flat
  { const zi = 9998 + ((st.lane || 0) < -0.25 ? -2 : 0); if (layer._z !== zi) { layer._z = zi; layer.style.zIndex = zi; } }   // nearer than the others: drawn over them; behind: under them (the nav stays on top)
  exposure = 1 - 0.22 * Math.max(0, -st.zs) - 0.2 * laneE;   // the back lane sits in the page's haze: a little dimmer (Inside, Silksong)
  view.position.set(st.x - O.x - innerWidth / 2 + (dz ? dz.shift * CFG.size : 0), innerHeight / 2 - vy + bob + crouch + (st.lift || 0) * CFG.size - (dz ? dz.drop * CFG.size : 0) + lowN.lift * crawlE - (!ALT && st.floor && st.floor.runs ? 5 * K * sitE : 0), 0);   // on letters his seat touches the ink (his seat point sits a few px under his body: fine on a rule, a visible gap on type)
  if (st.mode === 'climb' && st.climb.own) st.climb.own.place(st.climb, dt); else if (st.give) giveWay(dt);
  st.feetOn = planting; plant(planting, st.floor, dt); if (sitE > 0.001 && sitE < 0.999 && foot0.L && !st.air && !st.held) { const a = FOOT.L.quaternion.clone(), b = FOOT.R.quaternion.clone(); view.updateMatrixWorld(true); flatFeet(); FOOT.L.quaternion.slerp(a, 1 - RISE.gL); FOOT.R.quaternion.slerp(b, 1 - RISE.gR); if (ALT) alt.pose(); }   // the foot that has come up under him stands flat on the ledge
  if (st.mode === 'climb' && st.climb && !st.climb.rope) { edgeHands(st.climb, dt); edgeFeet(st.climb); if (ALT) alt.pose(); }
  if (!planting && (sitE >= 0.01 || st.mode === 'sit') && sitE < 0.35 && !dz && !st.air && !st.held && st.mode !== 'climb') { st.feetOn = true; sitFeet(st.floor, sitE); if (ALT) alt.pose(); }
  if (st.floor && !planting && !st.air && !st.held && sitE < 0.01 && (crawlE >= 0.01 || dz || st.mode === 'crawl') && ['crawl', 'walk', 'idle'].includes(st.mode)) { st.feetOn = true; if (dz && crawlE < 0.01) { if (FOOT.L && FOOT.R) danceOn(dz); } else layDown(); if (ALT) alt.pose(); }
  if (sitE > 0.001 && !st.air && !st.held && !dz && st.mode !== 'climb' && st.floor && FOOT.L && FOOT.R && B.thighL && B.thighR) settleOn(st.floor, sitE, dt);
  if (ALT && planting) alt.pose();   // the stance foot carries the body (x) and sets its height (y)
  if (!st.held) carryLimbs(dt); else st.lq = null;
  st.vp = { t, x: view.position.x + O.x, y: O.y - view.position.y, sx: st.x, sy: st.y };   // (carryOn)
  { const d = ENV.__scion; let best = null;   // H1: his hand (the one nearer the bird) in page coords
    for (const b of [B.handL || B.foreL, B.handR || B.foreR]) { if (!b) continue; b.getWorldPosition(_hv);
      const x = _hv.x + innerWidth / 2 + O.x, y = innerHeight / 2 - _hv.y + O.y;
      if (!best || (d && Math.abs(x - d.x) < Math.abs(best.x - d.x))) best = { x, y }; }
    st.hand = best; }
  // Render only the BOX around him: same camera, cropped with a view offset, and the canvas parked there in page coords.
  const W = pageW;
  const ox = ALT ? Math.round(st.x - O.x - BOX / 2) : Math.max(0, Math.min(W - BOX, Math.round(st.x - O.x - BOX / 2))), oy = Math.round(vy - CFG.size * 0.5 - BOX / 2);
  if (st.onWay || oy > innerHeight + PRE || oy + BOX < -PRE) { if (!canvas.style.visibility) canvas.style.visibility = 'hidden'; return; }   // off screen (a scroll left him below or above the view): no draw, no compositing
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
      else { st.air = true; st.hop = !!dropTo(st.x, f.y); st.floor = null; st.vx = 0; st.vy = -160 * K; st.mode = 'walk'; }
    }
  }
}, { capture: true, passive: true });
// the agents rewrite their own transforms every frame: those mutations are not page changes and must not trigger a rescan
new MutationObserver(ms => { if (ms.some(m => m.target !== hit && m.target !== hud && !(m.target.closest && m.target.closest(skipSel)))) dirty = true; }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open', 'style'] });
new MutationObserver(() => { dirty = true; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });   // light or dark: what can be seen carries, what cannot does not
// Body contact (contact.js): his capsule on the page, pushed by and pushing the other beings. Seated or mid-climb he is anchored.
// A knock is a reflex here (squash, turn to it, stop short); what he does next is the kernel's answer to 'bump' / 'brush' / 'perched'.
const roped = () => { const R = !ALT && ENV.__pack && ENV.__pack.rope; return !!(R && R.busy && !R.free); };   // his line is out: there is a moment between his feet coming down and his hands taking it, and in that moment somebody set off behind him, through the coil (12-25)
{ const C = window.CONTACT, fixed = () => st.held || PIN() || st.mode === 'sit' || ['prep', 'climb', 'lane', 'crawl'].includes(st.mode);
  if (C) {
    C.add(WHO, () => (!st.bornOnce || st.dead || (ALT && !host) ? null : { x: st.x - O.x + scrollX, y: st.y - (st.hopY || 0) - O.y + scrollY, r: bodyR(), headH: st.headH || CFG.size, vx: st.vx, vy: st.air ? st.vy : 0,
      m: ALT ? 0.4 : 1, lane: unseen() ? st.zs : 0, z: (st.lane || 0) * FOOTR * 2.2, back: st.lane || 0, pass: st.passBus, claim: claim(), to: st.goal && st.floor && st.goal.f === st.floor && !st.air ? pageX(st.goal.x) : null, front: st.mode === 'sit' || !!st.ropeHeld,
      land: st.climb && st.climb.rope && st.climb.down && !st.climb.land && st.climb.yTo != null ? { x: st.climb.x0 - O.x + scrollX, y: st.climb.yTo - O.y + scrollY } : st.climb && !st.climb.down && !st.climb.out && !st.climb.over && !st.climb.low && st.climb.f && st.climb.hx != null ? { x: pageX(st.climb.xTo ?? st.climb.hx), y: footY(st.climb.f, st.climb.xTo ?? st.climb.hx) - O.y + scrollY } : null,   // where he will come down
      fixed: st.held || PIN() || st.mode === 'sit' || !!st.ropeHeld || roped() || ['prep', 'climb', 'lane', 'crawl'].includes(st.mode), low: (st.sitK || 0) > 0.05 || (st.crawlK || 0) > 0.05 || (st.crouch || 0) > 0.2 || (st.headH || CFG.size) < CFG.size * 0.8, held: st.held, air: st.air, mode: ['prep', 'climb'].includes(st.mode) ? 'climb' : st.mode, dir: st.dir, since: t - (st.turnT ?? -9), ...lying() }),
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
let packPose = null; if (!ALT) requestAnimationFrame(() => setTimeout(() => import('./backpack.js?v=20261226r9').then(m => m.boot({ model, B, rest, st, armMix, mix, springK, body: () => BODY, glb: CFG.glb, size: CFG.size, persp: CFG.perspective, canvas, warm: warmUp })).then(f => { packPose = f; }, e => console.warn('backpack', e)), 0));
