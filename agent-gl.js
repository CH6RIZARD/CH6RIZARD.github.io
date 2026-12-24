// One renderer for every being on the page (owner 12-24, "they stand still for seconds on load"): five of them meant five WebGL contexts, each
// compiling the same shaders and baking the same room light, seconds of a blocked page. Each being draws into this one and copies his box out.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });   // throws without WebGL: the beings stay away, the page works
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
renderer.debug.checkShaderErrors = /[?&]glcheck\b/.test(location.search);   // reading the link log back waits for the driver
export const PR = renderer.getPixelRatio();
const pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
export const env = pm.fromScene(room, 0.04).texture; pm.dispose(); room.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });   // the bake is done: free its scratch
let size = 0;
// draws the scene as seen by camera into canvas (a 2D canvas of box css px)
// edge: a thin rim in the page's own colour round a white body that is in front of white letters (his legs were lost in them: 12-24)
export function draw(canvas, scene, camera, box, exposure, edge) {
  if (size < box) { size = box; renderer.setSize(box, box, false); }
  const n = canvas.width, g = canvas._g || (canvas._g = canvas.getContext('2d')); renderer.toneMappingExposure = exposure; renderer.setViewport(0, 0, box, box); renderer.setScissor(0, 0, box, box); renderer.render(scene, camera);
  g.clearRect(0, 0, n, n); g.shadowColor = edge || 'transparent'; g.shadowBlur = edge ? 2.4 * n / box : 0;
  for (let i = edge ? 2 : 1; i--;) g.drawImage(renderer.domElement, 0, renderer.domElement.height - n, n, n, 0, 0, n, n);
}
// The driver links shaders in the background; waiting for them on the first draw froze the whole page. Resolves once this scene can be drawn without a wait.
export const warm = (scene, camera) => (renderer.compileAsync ? renderer.compileAsync(scene, camera).catch(() => {}) : Promise.resolve());
