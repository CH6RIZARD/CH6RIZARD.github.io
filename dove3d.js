// SCION's body: the EZER dove, drawn with three.js over the page. dove-agent.js says where its hip, its feet, its head and its wings are (page px);
// this file moves the bones so that they are there: legs and neck are solved to their points, wings go from folded to spread bone by bone, nothing is
// played back. One unit is one css px, seen straight on, so a foot or an eye is drawn exactly where the body says (a bird near us is only larger).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as GL from './agent-gl.js?v=20261226r9';   // the renderer it shares with Hugo and the others

const { lit, PR, warm, draw: blit, pace } = GL;   // pace (who may skip a picture when the machine cannot keep up) only where agent-gl.js has it
const CFG = window.SCION_CONFIG = Object.assign({ size: 82, perspective: 900 }, window.SCION_CONFIG || {});
const HM = 6.86, U = CFG.size / HM, BOX = Math.ceil(CFG.size * 6.2 / 4) * 4;   // its standing height in the model's units; css px per unit; a canvas that clears its widest beat, near us too
const canvas = document.createElement('canvas'); canvas.id = 'scion-gl'; canvas.setAttribute('aria-hidden', 'true'); canvas.classList.add('ph-no-capture', 'rr-block');
Object.assign(canvas.style, { position: 'absolute', left: 0, top: 0, width: BOX + 'px', height: BOX + 'px', pointerEvents: 'none', zIndex: 9999, willChange: 'transform', visibility: 'hidden' });
// All the beings draw inside one page-sized layer that clips them, so a canvas near the bottom never makes the page taller.
const layer = document.getElementById('agent-layer') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'agent-layer' })); layer.classList.add('ph-no-capture', 'rr-block');
Object.assign(layer.style, { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'clip', pointerEvents: 'none', zIndex: 9998 }); layer.append(canvas);
const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-BOX / 2, BOX / 2, BOX / 2, -BOX / 2, 1, 1200); camera.position.z = 600; camera.updateMatrixWorld();
canvas.width = canvas.height = Math.floor(BOX * PR);

const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(window.SCION_GLB || 'dove.glb'), model = gltf.scene;
// Porcelain feathers: matte white with a soft cloth-like sheen; glossy black eyes.
const body = lit('dove', { color: 0xf7f5f0, side: THREE.DoubleSide }), eye = lit('doveEye', { color: 0x050507 });   // wings are single sheets
// where the beak goes into the feathers they stand up, and lie down again when it lets go: at: the beak's tip on the canvas and how far around it, up: how much
const RUF = { at: { value: new THREE.Vector4(0, 0, 0, 1) }, up: { value: 0 } }, lit0 = body.onBeforeCompile;
body.onBeforeCompile = q => { lit0(q); q.uniforms.rufAt = RUF.at; q.uniforms.rufUp = RUF.up; q.vertexShader = 'uniform vec4 rufAt; uniform float rufUp;\n' + q.vertexShader.replace('#include <project_vertex>', `if (rufUp > .001) { vec3 rp = (modelMatrix * vec4(transformed, 1.)).xyz - rufAt.xyz; float rs = length(modelMatrix[0].xyz), rg = exp(-dot(rp, rp) / (rufAt.w * rufAt.w)) * rufUp, rn = sin(dot(rp, vec3(2.9, 1.7, 2.3)) * 3.2 / rufAt.w) * .5 + .5; transformed += normalize(objectNormal) * rg * (.3 + rn) / rs; vNormal = normalize(vNormal + rg / rufAt.w * vec3(rn - .5, .9 * rn, 0.)); }
#include <project_vertex>`); };
model.traverse(o => { if (o.isMesh) { o.material = o.isSkinnedMesh ? body : eye; o.frustumCulled = false; } });

const V = THREE.Vector3, Q = THREE.Quaternion, bone = n => model.getObjectByName(n) || model.getObjectByName(n.replace('.', '')), D2 = [new Q(), new Q()], X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
const N = { tailR: 'Bone', tail: 'Bone.001', spine: 'Bone.002', neck: 'Bone.003', head: 'Bone.004', wl0: 'Bone.005', wl1: 'Bone.007', wl2: 'Bone.009', wr0: 'Bone.006', wr1: 'Bone.008', wr2: 'Bone.010', ll0: 'Bone.013', ll1: 'Bone.015', ll2: 'Bone.017', lr0: 'Bone.014', lr1: 'Bone.016', lr2: 'Bone.018' }, B = {}, L = {}, G = {}, K = {};
// The poses the body was modelled in: standing (L), wings spread (G), and the wing's way through one beat (K, 13 stations). They are the ends between which bones move, never clips.
{ const clip = n => gltf.animations.find(c => c.name === n), key = (c, b, p) => c.tracks.find(t => t.name === b.name + '.' + p), quat = (t, i) => new Q().fromArray(t.values, i * 4).normalize(); const look = clip('look'), glide = clip('glide'), flap = clip('flap');
  for (const k in N) { const b = B[k] = bone(N[k]), t = key(look, b, 'quaternion'), g = key(glide, b, 'quaternion'), f = key(flap, b, 'quaternion'), p = key(look, b, 'position'), s = key(look, b, 'scale'); L[k] = t ? quat(t, 0) : b.quaternion.clone(); G[k] = g ? quat(g, 0) : L[k]; if (p) b.position.fromArray(p.values, 0); if (s) b.scale.fromArray(s.values, 0); b.quaternion.copy(L[k]); if (k[0] === 'w') { const n = f.times.length; K[k] = Array.from({ length: n - 1 }, (_, i) => quat(f, i)); } } }
model.updateMatrixWorld(true);
const W0 = {}, P0 = {}; for (const k in B) { W0[k] = B[k].getWorldQuaternion(new Q()); P0[k] = B[k].getWorldPosition(new V()); }
const arm = B.spine.parent, armQ = arm.getWorldQuaternion(new Q()), eyes = ['Sphere', 'Sphere.001'].map(bone), eyeS = eyes.map(e => e.scale.clone()), eyeAt = eyes.map(e => new V(0, 0, Math.sign(e.getWorldPosition(new V()).z) || 1)), eyeDir = [new V(), new V()], wingS = [B.wl0.scale.clone(), B.wr0.scale.clone()], neckS = B.neck.scale.clone(), headS = B.head.scale.clone(), SLIM = .86, neckPos = B.head.position.clone(), neckLen = P0.head.distanceTo(P0.neck), spineLen = P0.neck.clone().sub(P0.spine);
const neckDir = P0.head.clone().sub(P0.neck).normalize(), tailAxis = ['x', 'y', 'z'].map(a => [a, Math.abs(new V(a === 'x' ? 1 : 0, a === 'y' ? 1 : 0, a === 'z' ? 1 : 0).applyQuaternion(W0.tail).z)]).sort((a, b) => b[1] - a[1])[0][0];
const LEG = ['l', 'r'].map(s => { const a = P0['l' + s + '0'], b = P0['l' + s + '1'], c = P0['l' + s + '2'], d1 = b.clone().sub(a), d2 = c.clone().sub(b); return { k: 'l' + s, at: a.clone(), l1: d1.length(), l2: d2.length(), d1: d1.normalize(), d2: d2.normalize(), side: s === 'l' ? -1 : 1 }; });

const view = new THREE.Group(), group = new THREE.Group(); group.add(model); view.add(group); scene.add(view); scene.matrixWorldAutoUpdate = false; group.rotation.order = 'YZX';   // heading, then pitch, then roll about the body's own axis
// Cards and the bar at the top it is behind: a depth-only quad in front of the bird per rect, so the GPU drops it there (no clip-path, no opacity on the canvas: iOS draws those as a box).
const occMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true }), occ = [];
const v1 = new V(), v2 = new V(), v3 = new V(), v4 = new V(), q1 = new Q(), q2 = new Q(), q3 = new Q(), gq = new Q(), inv = new THREE.Matrix4(), m3 = new THREE.Matrix3(), W = {};
const setW = (k, q, parent) => { (W[k] ||= new Q()).copy(q); B[k].quaternion.copy(q1.copy(parent).invert()).multiply(q); }, along = (k, q, parent) => { (W[k] ||= new Q()).copy(parent).multiply(q); B[k].quaternion.copy(q); };
const mix = (a, b, t) => a + (b - a) * t, sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const legOff = [new V(), new V()], legWas = [null, null]; let wasMode = '', shown = false, ready = null; const DBG = /[?&]debug/.test(location.search);

// b: the body (bird/src/body.js); o: { x0, y0 scroll, rects: what it is behind (page px), visible }
function pose(b, o, dt) {
  const u = b.u, near = b.mode === 'ground' ? 1 : CFG.perspective / (CFG.perspective - Math.max(-300, Math.min(400, b.z))), S = u * near, cx = o.cx, cy = o.cy;
  R.tilt = mix(R.tilt || 0, b.mode === 'air' ? .2 * (1 - (o.landing || 0)) : 0, 1 - Math.exp(-dt * 9)); view.rotation.x = R.tilt; view.position.set(b.x - cx, cy - b.y, b.mode === 'ground' ? b.z : 0); const br = b.breath, fl = b.fluff;
  group.rotation.set(b.roll, -b.yaw, b.pitch); group.scale.set(S * (1 - .02 * fl), S * (1 + .12 * fl + br * .5), S * (1 + .15 * fl - br * .6)); view.updateMatrixWorld(true); inv.copy(model.matrixWorld).invert(); gq.setFromRotationMatrix(new THREE.Matrix4().extractRotation(group.matrixWorld)); const gi = q3.copy(gq).invert();
  const toModel = (x, y, z, out) => out.set(x - cx, cy - y, z).applyMatrix4(inv), sole = (f, up, out) => toModel(f.x - .35 * Math.cos(b.yaw) * u + (f.back || 0), f.y - up - .7 * u, f.z - .35 * Math.sin(b.yaw) * u, out);
  // a foot that carries stays where it stands: if its leg is too short (or folded too far) for the way the body hangs, the body gives, not the foot
  if (b.mode === 'ground' && !b.heldBy) for (let n = 0; n < 6; n++) { let far = 0; LEG.forEach((g, i) => { const f = b.feet[i]; if (!f.on || f.sw) return; const d = sole(f, f.lift, v2).sub(g.at), l = d.length(), to = Math.min(g.l1 + g.l2 - .01, Math.max(.56, l)); if (Math.abs(l - to) < 1e-4) return; far = 1; d.multiplyScalar(1 - to / l).applyMatrix3(m3.setFromMatrix4(model.matrixWorld)); view.position.add(d); b.x += d.x; b.y -= d.y; b.z += d.z; view.updateMatrixWorld(true); inv.copy(model.matrixWorld).invert(); }); if (!far) break; }
  // tail
  q2.setFromAxisAngle(Z, -b.tailP); setW('tailR', q2.multiply(W0.tailR), armQ); along('tail', L.tail, W.tailR); B.tail.scale[tailAxis] = .5 + .5 * Math.min(1, Math.max(0, b.tailS));   // folded a tail is slim; the model's is fanned
  // back, neck, head
  B.spine.quaternion.copy(L.spine).slerp(G.spine, b.spine); (W.spine ||= new Q()).copy(armQ).multiply(B.spine.quaternion); const base = v1.copy(spineLen).applyQuaternion(q2.copy(W.spine).multiply(q1.copy(W0.spine).invert())), h = b.head;
  const J = toModel(h.x, h.y, h.z, v2), d = v3.copy(J).sub(base), len = Math.max(.5, d.length()); d.divideScalar(len); q2.setFromUnitVectors(neckDir, d); const turn = Math.atan2(Math.sin(h.yaw - b.yaw), Math.cos(h.yaw - b.yaw)); D2[0].setFromAxisAngle(d, -.45 * turn); setW('neck', D2[0].multiply(q2).multiply(W0.neck), W.spine); B.neck.scale.copy(neckS).multiplyScalar(SLIM); B.head.scale.copy(headS).multiplyScalar(1 / SLIM); B.head.position.copy(neckPos).multiplyScalar(Math.min(1.5, len / neckLen) / SLIM);
  D2[1].setFromEuler(new THREE.Euler(h.roll, -h.yaw, h.pitch, 'YZX')); q2.copy(gi).multiply(D2[1]).multiply(W0.head); setW('head', q2, W.neck); eyes.forEach((e, i) => { const away = eyeDir[i].copy(eyeAt[i]).applyQuaternion(D2[1]).z, k = Math.max(.001, sm((away + .3) / .35)); e.scale.set(eyeS[i].x * k, eyeS[i].y * (1 - .92 * b.lid[i]) * k, eyeS[i].z * k); });   // the eye on the far side of the head is not to be seen
  { const k = b.nib || 0; if (k > .05) { const cp = Math.cos(h.pitch), sp = Math.sin(h.pitch), f = 2.1 * cp + .7 * sp; RUF.at.value.set(h.x - cx + Math.cos(h.yaw) * f * u, cy - h.y + (2.1 * sp - .7 * cp) * u, h.z + Math.sin(h.yaw) * f * u, .95 * u); } RUF.up.value += (.5 * u * k - RUF.up.value) * (1 - Math.exp(-dt * (k > .05 ? 16 : 7))); }
  // wings: folded to spread, the shoulder first and the hand last (folding: the hand first); a beat is a way through 12 stations, its size the way from the still spread wing
  b.wing.forEach((g, i) => { const s = i ? 'wr' : 'wl', up = Math.max(0, Math.sin(2 * Math.PI * (g.ph - .5))) * g.a; let par = W.spine; B[s + 0].scale.copy(wingS[i]).multiplyScalar(1 + .4 * sm(g.o * 1.2 - .1));   // open, a wing is as long as the body; the model's are shorter
    for (let j = 0; j < 3; j++) { const k = s + j, ks = K[k], n = ks.length, f = (((g.ph - .055 * j) % 1) + 1) % 1 * n, a = Math.floor(f), t = sm(g.o * (1.3 - .05 * j) - .06 * j) * (j === 2 ? 1 - .34 * up : j === 1 ? 1 - .1 * up : 1); q2.copy(ks[a % n]).slerp(ks[(a + 1) % n], f - a); D2[0].copy(G[k]).slerp(q2, Math.min(1.15, g.a)); D2[1].copy(L[k]).slerp(D2[0], t); along(k, D2[1], par);
      if (j === 1 && g.up) { q2.setFromAxisAngle(X, (i ? -1 : 1) * g.up * 1.15); setW(k, q2.multiply(W[k]), par); } par = W[k]; } });
  // legs: the toe to its point on the ink, the foot flat, the heel bent backwards; in the air drawn up under the tail or stretched out to land
  const toes = []; LEG.forEach((g, i) => {
    const f = b.feet[i], a = v2; let curl = 0; if (b.mode === 'air') { const t = b.legT, c = Math.cos(b.yaw), z = g.side * .46 * u; let X = b.x + 1.0 * c * u - z * Math.sin(b.yaw), Y = b.y + 2.45 * u, Z0 = z * c; const at = b.land && b.land[i]; if (at) { const w = sm((3.7 - Math.hypot(at.x - b.x, at.y - b.y) / u) / 1.1); X = mix(X, at.x, w); Y = mix(Y, at.y, w); Z0 = mix(Z0, at.z, w); }   // stretched out they hang forward and down, however the body is held, and go for the ink they will stand on
      sole({ x: X, y: Y, z: Z0 }, 0, a); a.lerp(v4.set(-1.0, -.75, g.side * .3), t); curl = .5 * t; } else { curl = Math.min(1.1, f.lift / u * .5); sole(f, f.lift, a); }
    if (wasMode !== b.mode && legWas[i]) legOff[i].copy(legWas[i]).sub(a); legOff[i].multiplyScalar(Math.exp(-dt * (b.mode === 'air' ? 20 : 150))); a.add(legOff[i]); (legWas[i] ||= new V()).copy(a); const d = v3.copy(a).sub(g.at), r = Math.min(g.l1 + g.l2 - .004, Math.max(.55, d.length())), dn = d.normalize(), ca = (g.l1 * g.l1 + r * r - g.l2 * g.l2) / (2 * g.l1 * r), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), pole = v4.set(-1, 0, .25 * g.side).addScaledVector(dn, dn.x - .25 * g.side * dn.z).normalize();
    const k1 = v1.copy(dn).multiplyScalar(ca).addScaledVector(pole, sa), knee = k1.clone().multiplyScalar(g.l1); q2.setFromUnitVectors(g.d1, k1); setW(g.k + '0', q2.multiply(W0[g.k + '0']), armQ); const k2 = dn.clone().multiplyScalar(r).sub(knee).normalize(); q2.setFromUnitVectors(g.d2, k2); setW(g.k + '1', q2.multiply(W0[g.k + '1']), W[g.k + '0']);
    if (b.mode === 'air' && b.legT > .5) { q2.setFromAxisAngle(Z, -curl); setW(g.k + '2', q2.multiply(W0[g.k + '2']), W[g.k + '1']); } else { q2.setFromAxisAngle(Y, -b.yaw); D2[0].setFromAxisAngle(Z, -curl); setW(g.k + '2', gi.clone().multiply(q2).multiply(D2[0]).multiply(W0[g.k + '2']), W[g.k + '1']); }
  }); wasMode = b.mode;
}
const R = {
  unit: U, box: BOX, tilt: 0, canvas, pace,
  // once a picture, called by the bird itself after it has moved
  render(b, o, dt) {
    const f0 = (window.__real || performance.now.bind(performance))(); if (!o.visible) { if (shown) { canvas.style.visibility = 'hidden'; shown = false; } R.ms = 0; if (DBG) R.toes = []; return; }
    const ox = Math.round(b.x - BOX / 2), oy = Math.round(b.y - BOX / 2 - .15 * CFG.size), sy = oy - o.y0; if (sy > (o.h || innerHeight) || sy + BOX < 0 || ox + BOX < o.x0 || ox > o.x0 + (o.w || innerWidth)) { if (shown) { canvas.style.visibility = 'hidden'; shown = false; } R.ms = 0; if (DBG) R.toes = []; return; }
    o.cx = ox + BOX / 2; o.cy = oy + BOX / 2; pose(b, o, dt); const rects = (o.rects || []).filter(q => q.r > ox && q.l < ox + BOX && q.b > oy && q.t < oy + BOX); for (let i = occ.length; i < rects.length; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), occMat); m.renderOrder = -1; m.frustumCulled = false; scene.add(m); occ.push(m); } occ.forEach((m, i) => { const q = rects[i]; m.visible = !!q; if (q) { m.position.set((q.l + q.r) / 2 - o.cx, o.cy - (q.t + q.b) / 2, 300); m.scale.set(q.r - q.l, q.b - q.t, 1); } });
    scene.updateMatrixWorld(true); if (!ready) { if (ready === null) { ready = false; warm(scene, camera, 'dove').then(() => { ready = true; }); } return; }
    if (!shown) { canvas.style.visibility = ''; shown = true; } canvas.style.transform = `translate3d(${ox}px,${oy}px,0)`; blit(canvas, scene, camera, BOX, 1.05);
    if (DBG) { const pg = p => ({ x: p.x + o.cx, y: o.cy - p.y }), e = eyes.map(q => pg(q.getWorldPosition(new V()))); R.headAt = { x: (e[0].x + e[1].x) / 2, y: (e[0].y + e[1].y) / 2 }; R.toes = LEG.map((g, i) => { const p = B[g.k + '2'].getWorldPosition(new V()), c = Math.cos(b.yaw); return b.mode === 'air' ? pg(p) : { x: p.x + .35 * c * b.u + o.cx, y: o.cy - (p.y - .7 * b.u) }; }); if (b.mode === 'ground' && (o.rects || []).some(q => b.floor() < q.b)) R.toes = []; }
    R.ms = (window.__real || performance.now.bind(performance))() - f0;
  },
};
if (DBG) { window.__dove3d = R; R.hip = LEG.map(g => [...g.at.toArray(), g.l1, g.l2]); }
window.SCION_BOOT(R);
