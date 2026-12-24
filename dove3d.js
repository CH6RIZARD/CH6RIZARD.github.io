// SCION's body: the EZER dove, rigged in Blender, rendered live with three.js over the page.
// The camera matches CSS perspective (eye at CFG.perspective px), so 1 world unit = 1 css px on the page plane
// and anything at depth z scales by d / (d - z), exactly like the agent's depth model.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { env as roomLight, PR, warm, draw as blit } from './agent-gl.js?v=20261224r2';   // the renderer it shares with Hugo and the others

const CFG = window.SCION_CONFIG = Object.assign({
  size: 82,              // px: height of the perched dove on the page
  perspective: 900,      // px: the visitor's eye distance
  footX: 0.25,           // model units: where the feet are along the body (from the Blender export)
  blendRate: 9,          // 1/s: how fast one pose flows into the next
  viewTilt: 14,          // deg: we see it a little from above, so wings never read edge-on
}, window.SCION_CONFIG || {});

const canvas = document.createElement('canvas');
canvas.id = 'scion-gl'; canvas.setAttribute('aria-hidden', 'true');
canvas.classList.add('ph-no-capture', 'rr-block');
// A small canvas in page coordinates that travels with the bird, so scrolling never leaves it a frame behind the page.
const BOX = CFG.size < 20 ? 160 : 300;   // the phone's 16 px dove: 160 px still clears its widest wingbeat 5x over, at a third of the pixels to draw and composite every frame
Object.assign(canvas.style, { position: 'absolute', left: 0, top: 0, width: BOX + 'px', height: BOX + 'px', pointerEvents: 'none', zIndex: 9999, willChange: 'transform' });
// Both agents draw inside one page-sized layer that clips them, so a canvas near the bottom never makes the page taller
// (it did: the page grew, the floor at the bottom moved down, and he kept falling).
const layer = document.getElementById('agent-layer') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'agent-layer' }));
layer.classList.add('ph-no-capture', 'rr-block');
Object.assign(layer.style, { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'clip', pointerEvents: 'none', zIndex: 9998 });
layer.append(canvas);

const scene = new THREE.Scene();
scene.environment = roomLight;
const camera = new THREE.PerspectiveCamera(30, 1, 10, 6000);
function resize() {
  { const n = Math.floor(BOX * PR); if (canvas.width !== n || canvas.height !== n) canvas.width = canvas.height = n; }
  camera.aspect = innerWidth / innerHeight;
  camera.fov = 2 * Math.atan(innerHeight / 2 / CFG.perspective) * 180 / Math.PI;
  camera.position.set(0, 0, CFG.perspective); camera.updateProjectionMatrix();
}
let pageW = document.documentElement.clientWidth;   // cached: no per-frame layout read
resize(); addEventListener('resize', () => { resize(); pageW = document.documentElement.clientWidth; });

// Light: soft key from above-left in front, warm paper bounce from below, and a rim in the portfolio's accent blue.
const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-400, 600, 700);
const rim = new THREE.DirectionalLight(0x3550ff, 3.2); rim.position.set(300, 250, -700);
const front = new THREE.DirectionalLight(0xfffaf2, 0.9); front.position.set(0, -150, 900);   // from the viewer, lifts the underside
scene.add(key, rim, front, new THREE.HemisphereLight(0xffffff, 0xf1ede4, 1.3));

const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(window.SCION_GLB || 'dove.glb');
const model = gltf.scene;
// Porcelain feathers: matte white with a soft cloth-like sheen; glossy black eyes.
const body = new THREE.MeshPhysicalMaterial({ color: 0xf7f5f0, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(0xdfe5ff),
  sheenRoughness: 0.45, clearcoat: 0.12, clearcoatRoughness: 0.6, envMapIntensity: 0.55, side: THREE.DoubleSide });   // wings are single sheets
const eye = new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: 0.04, clearcoat: 1, envMapIntensity: 1.4 });
model.traverse(o => { if (o.isMesh) { o.material = o.isSkinnedMesh ? body : eye; o.frustumCulled = false; } });

const mixer = new THREE.AnimationMixer(model), acts = {}, w = {};
for (const c of gltf.animations) { const a = acts[c.name] = mixer.clipAction(c); a.timeScale = 0; a.play(); w[c.name] = 0; }
function pose(name, t = 0) {   // snap to one pose (used for measuring)
  for (const k in acts) acts[k].setEffectiveWeight(k === name ? 1 : 0);
  acts[name].time = t; mixer.update(0); model.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(model, true);
}
// Measure the real body: perched height sets the scale; the glide pose gives the body centre for flight.
const perchBox = pose('look'), S = CFG.size / (perchBox.max.y - perchBox.min.y);
const foot = new THREE.Vector3(CFG.footX, perchBox.min.y, 0), center = pose('glide').getCenter(new THREE.Vector3());
w.look = 1;

const view = new THREE.Group(), group = new THREE.Group(), inner = new THREE.Group();
inner.add(model); inner.scale.setScalar(S); group.add(inner); view.add(group); scene.add(view);
group.rotation.order = 'YZX';   // heading, then pitch, then roll about the body's own axis

const st = { visible: true, mode: 'perch', x: 0, y: 0, z: 0, heading: -90, pitch: 0, roll: 0, row: 'look', walkPh: 0, flapPh: 0,
  glide: false, breath: 0, clip: '', puff: 0 };
// Occluders in the renderer: a depth-only quad (no colour) in front of the bird per card it is behind, so the GPU drops its fragments
// there. 1 unit = 1 css px at z 0; a quad at z ZP is scaled by (P - ZP) / P to cover the same viewport rect. No clip-path and no
// opacity on the canvas: a clipped or faded composited WebGL layer rasterises as an opaque box on WebKit and some Android GPUs.
const ZP = CFG.size * 1.2, occMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true }), occPool = [];
function occlude(rects) {
  const k = (CFG.perspective - ZP) / CFG.perspective;
  for (let i = occPool.length; i < Math.min(rects.length, 6); i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), occMat); m.renderOrder = -1; scene.add(m); occPool.push(m); }
  occPool.forEach((m, i) => { const q = rects[i]; m.visible = !!q; if (!q) return;
    m.position.set(((q.left + q.right) / 2 - innerWidth / 2) * k, (innerHeight / 2 - (q.top + q.bottom) / 2) * k, ZP); m.scale.set((q.right - q.left) * k, (q.bottom - q.top) * k, 1); });
}   // puff 0..1: feathers fluffed (a threat, a display, ruffled after a hit)
const R = {
  bodyAbove: (center.y - foot.y) * S,   // px from the feet up to the body centre
  set(o) { Object.assign(st, o); },
};

const D2R = Math.PI / 180;
// Micro-life on the real bones (dove-agent.js's overlay(), degrees): neck nod (Bone.003), head tilt and one-eye twist (Bone.004,
// the bone the eyes hang on), tail flick (Bone.001), blinks (the eye spheres). The mixer only writes a bone when its clip value
// changes, so each frame starts by putting back the clean pose (unpose) and these offsets never accumulate.
const bone = n => model.getObjectByName(n) || model.getObjectByName(n.replace('.', ''));
const neck = bone('Bone.003'), head = bone('Bone.004'), tail = bone('Bone.001'), eyes = ['Sphere', 'Sphere.001'].map(bone).filter(Boolean);
const toes = ['Bone.017_end', 'Bone.018_end'].map(bone).filter(Boolean);   // the two toe tips (the leg chains 013-015-017 / 014-016-018)
const eyeS = eyes.map(e => e.scale.clone()), posed = [neck, head, tail].filter(Boolean), clean = posed.map(b => b.quaternion.clone());
const unpose = () => posed.forEach((b, i) => b.quaternion.copy(clean[i]));
function livePose(o) {
  posed.forEach((b, i) => clean[i].copy(b.quaternion));
  if (!o) return;
  if (neck) neck.rotateX(-o.nod * D2R);   // + : head forward and down
  if (head) { head.rotateZ(o.tilt * D2R); head.rotateY(o.twist * D2R); }
  if (tail) tail.rotateX(o.tail * D2R);   // + : tail up
  eyes.forEach((e, i) => e.scale.set(eyeS[i].x, eyeS[i].y * (1 - 0.9 * o.blink), eyeS[i].z));
  st.lean = o.lean;
}
let last = performance.now(), shown = true, ready = null; const DBG = /[?&]debug/.test(location.search); if (DBG) window.__dove3d = R;
function frame(now) {
  const f0 = performance.now();
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1); last = now;   // the agent's clamp too: at 0.05 a slow machine played every ease in slow motion (the perched tilt took 0.7 s to level, lifting a toe off a hairline)
  if (!st.visible) { if (shown) { canvas.style.visibility = 'hidden'; shown = false; } return; }
  // Poses flow into each other (wings unfold on takeoff, fold on landing) instead of swapping frames.
  const want = st.mode === 'perch' ? st.row : st.glide ? 'glide' : 'flap';
  let sum = 0;
  for (const k in w) { const rate = st.mode === 'perch' && (k === 'flap' || k === 'glide') ? 8 : CFG.blendRate;   /* perched: the wings fold in ~0.12 s (at 4/s they hung open 0.25 s+) */ w[k] += Math.max(-dt * rate, Math.min(dt * rate, (k === want ? 1 : 0) - w[k])); sum += w[k]; }   // perched: the wings fold over ~0.25 s
  for (const k in w) acts[k].setEffectiveWeight(w[k] / (sum || 1));
  acts.flap.time = (st.flapPh % 1) * acts.flap.getClip().duration;
  acts.walk.time = (st.walkPh % 1) * acts.walk.getClip().duration;
  unpose(); mixer.update(0);
  livePose(st.ov);

  // Anchor: perched it stands on its feet (rotations and breathing pivot there); flying it pivots on its body.
  const anc = st.mode === 'perch' ? foot : center;
  inner.position.copy(anc).multiplyScalar(-S);
  view.position.set(st.x - scrollX - innerWidth / 2, innerHeight / 2 - (st.y - scrollY), st.z);
  // Seen a little from above in the air (the wings never read edge-on); perched the tilt eases nearly flat, since on a 1 px edge the
  // tilt lifted the far foot ~2 px off the letter on screen (depth projected into height): both feet sit on the line.
  st.tiltD = (st.tiltD ?? CFG.viewTilt) + ((st.mode === 'perch' || st.flatten ? 2 : CFG.viewTilt) - (st.tiltD ?? CFG.viewTilt)) * Math.min(1, dt * (st.mode === 'perch' ? 20 : 9));   // flatten: the final approach, so it is level by touchdown
  view.rotation.x = st.tiltD * D2R;
  st.pitchD = (st.pitchD ?? st.pitch) + (st.pitch - (st.pitchD ?? st.pitch)) * Math.min(1, dt * 12);
  // Heading on a spring, never a cut: a reversal (the agent flips its facing in one frame) turns the body through face-on (-90),
  // the way a bird swings round toward you, never through its back; a small change is a quick eased head-and-body turn.
  if (st.hD == null) { st.hD = st.heading; st.hV = 0; }
  { const h0 = st.hD; let d = ((st.heading - st.hD) % 360 + 540) % 360 - 180;
    if (Math.abs(d) > 100) { const alt = d - Math.sign(d) * 360, via = q => Math.abs(((st.hD + q / 2 + 90) % 360 + 540) % 360 - 180); if (via(alt) < via(d)) d = alt; }
    const w = st.mode === 'perch' ? 16 : 11, n = Math.max(1, Math.ceil(dt * w / 0.2)), h = dt / n; for (let i = 0; i < n; i++) { st.hV += (w * w * (d - (st.hD - h0)) - 2 * w * st.hV) * h; st.hV = Math.max(-900, Math.min(900, st.hV)); st.hD += st.hV * h; } }   // sliced: stable on a slow frame
  // Roll: a hand-off between modes (a bank held into the touchdown, a shake) decays instead of cutting to the new value.
  if (st.modeD !== st.mode) { st.rollOff = (st.rollD ?? st.roll) - st.roll; }
  st.rollOff = (st.rollOff || 0) * Math.exp(-dt * 14); st.rollD = st.roll + st.rollOff;
  group.rotation.set((st.rollD + (st.mode === 'perch' ? st.lean || 0 : 0)) * D2R, st.hD * D2R, -st.pitchD * D2R);
  const k = st.scale || 1;   // perched lane scale (depth.js): smaller on a back-lane seam, about its feet
  group.scale.set((1 - st.breath * 0.4) * (1 + 0.12 * st.puff) * k, (1 + st.breath) * k, (1 - st.breath * 0.4) * (1 + 0.12 * st.puff) * k);
  // Perched, its drawn toes are what stands (ink.js: the owner's hard invariant): whatever the pose (a wing flash, a peck, a turn) the lowest
  // toe tip is put on the perch point, and R.toes reports both tips in page px for dove-agent.js to check against the page's ink.
  view.updateMatrixWorld(true); R.toes = null;
  if (toes.length) { const P = CFG.perspective, tw = toes.map(b => b.getWorldPosition(new THREE.Vector3()));
    if (st.mode === 'perch') { const low = Math.min(...tw.map(v => v.y)); view.position.y += view.position.y - low;
      // Stance lock: standing, its feet keep their place on the letter while the body turns, leans, shifts weight and breathes
      // above them (the anchor pivot let a turn or a weight shift skate the toes ~0.1 px a frame). Held relative to st.x, so a
      // step the agent takes (walking, a correction onto ink) carries the feet; past 2.5 px of twist it re-plants with a small shuffle.
      const mx = (tw[0].x + tw[tw.length - 1].x) / 2;
      const natural = mx - view.position.x;   // the feet's mean x relative to the anchor as posed
      if (st.row === 'walk' || st.lockRel == null || st.modeD !== 'perch') st.lockRel = natural;
      else { const off = st.lockRel - natural; if (Math.abs(off) > 2.5) st.lockRel -= Math.sign(off) * Math.min(Math.abs(off) - 2.5 + dt * 30, Math.abs(off)); }
      view.position.x += st.lockRel - natural;
      view.updateMatrixWorld(true); for (let i = 0; i < toes.length; i++) toes[i].getWorldPosition(tw[i]); }
    else st.lockRel = null;
    const pg = v => { const q = P / (P - v.z); return { x: v.x * q + innerWidth / 2 + scrollX, y: innerHeight / 2 - v.y * q + scrollY }; };
    // Mode hand-off (touchdown, takeoff): the anchor swaps between the body centre and the feet, and the pose differs; whatever the
    // agent's aim left over is carried as an offset that eases out (~0.1 s), so the drawn bird never jumps. Perched, only x (the toe pin owns y).
    if (st.modeD && st.modeD !== st.mode && R.anc && now - R.anc.at < 200) {
      const fp = pg(inner.localToWorld(foot.clone())), pf = R.ancFoot;   // the feet point, before and now
      if (pf) { const dx = pf.x - fp.x, dy = st.mode === 'perch' ? 0 : pf.y - fp.y; if (Math.hypot(dx, dy) < 40) st.hand = { x: dx, y: dy }; } }
    if (st.hand) { const e = Math.exp(-dt * 22); st.hand.x *= e; st.hand.y *= e; if (Math.hypot(st.hand.x, st.hand.y) < 0.02) st.hand = null;
      else { view.position.x += st.hand.x; view.position.y -= st.hand.y; view.updateMatrixWorld(true); for (let i = 0; i < toes.length; i++) toes[i].getWorldPosition(tw[i]); } }
    R.toes = tw.map(pg); R.toesFor = { x: st.x, y: st.y, mode: st.mode, at: now };
    R.anc = { ...pg(inner.localToWorld(foot.clone())), at: now }; R.ancFoot = { x: R.anc.x, y: R.anc.y }; }
  st.modeD = st.mode;

  const W = pageW, sy = st.y - scrollY;
  const ox = Math.max(0, Math.min(W - BOX, Math.round(st.x - scrollX - BOX / 2))), oy = Math.round(sy - 20 - BOX / 2);
  if (oy > innerHeight || oy + BOX < 0) { if (shown) { canvas.style.visibility = 'hidden'; shown = false; } return; }   // off screen: no draw, no compositing
  if (!shown) { canvas.style.visibility = ''; shown = true; }
  camera.setViewOffset(innerWidth, innerHeight, ox, oy, BOX, BOX);
  canvas.style.transform = `translate3d(${ox + scrollX}px,${oy + scrollY}px,0)`;
  occlude(st.clip || []);   // behind cards: st.clip lists the cards (viewport rects) it is flying behind
  if (!ready) { if (ready === null) { ready = false; warm(scene, camera).then(() => { ready = true; }); } canvas.style.visibility = 'hidden'; shown = false; return; }
  if (DBG) { const c = new THREE.Vector3(); model.getObjectByName('Bone')?.getWorldPosition(c) ?? group.getWorldPosition(c); const g = group.getWorldPosition(new THREE.Vector3()), P = CFG.perspective, q = v => [Math.round(v.x * P / (P - v.z) + innerWidth / 2), Math.round(innerHeight / 2 - v.y * P / (P - v.z)), Math.round(v.z)]; R.dbg = { st: [Math.round(st.x), Math.round(st.y), Math.round(st.z), st.mode], g: q(g), bone: q(c), hand: st.hand && [Math.round(st.hand.x), Math.round(st.hand.y)], o: [ox, oy], w: Object.fromEntries(Object.entries(w).map(([k, v]) => [k, +v.toFixed(2)]).filter(e => e[1])), rot: [st.rollD, st.hD, st.pitchD].map(Math.round), cv: [canvas.width, canvas.height] }; }
  blit(canvas, scene, camera, BOX, 1.05);
  R.ms = performance.now() - f0;   // this frame's cost (JS + render submit), for the proof recorder
}
requestAnimationFrame(frame);
if (/[?&]debug/.test(location.search)) { window.__doveR = R; R.st = () => ({ px: +view.position.x.toFixed(2), py: +view.position.y.toFixed(2), rx: +(group.rotation.x / D2R).toFixed(2), ry: +(group.rotation.y / D2R).toFixed(2), rz: +(group.rotation.z / D2R).toFixed(2), sy: +group.scale.y.toFixed(4), sx: +group.scale.x.toFixed(4), fx: R.anc ? +R.anc.x.toFixed(2) : null, fy: R.anc ? +R.anc.y.toFixed(2) : null, want: st.mode === 'perch' ? st.row : st.glide ? 'glide' : 'flap' }); }   // read-only peek for the proof recorder
window.SCION_BOOT(R);
