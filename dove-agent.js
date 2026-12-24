// SCION dove: the EZER dove running the Mortal Agent Frame, living on the page.
// Embodied gate (Mortal Agent Frame): power = the page is open, sensors = its own senses, motor = its body. Its life is the
// kernel's (mortal-kernel.js): a hidden lifespan of years from the holy RNG, one energy pool, death when either runs out
// (or, on localhost, when the agent's process ends). Nobody looking is not death: embodied time just stops accruing.
// Restart is a birth with a new UUID, never a resume. What it does on its own comes from drives scored by the kernel.
// It lives in page coordinates: it perches on cards, headings and lines of text, and rides them when you scroll.
// The body is drawn by dove3d.js (three.js); it calls SCION_BOOT(R) once the model is loaded.
window.SCION_BOOT = R => {
  // Every knob in one place (shared with the renderer through window.SCION_CONFIG).
  const CFG = Object.assign(window.SCION_CONFIG = window.SCION_CONFIG || {}, Object.assign({
    sensorWindow: 60,     // s without a visitor before the gate closes (reading is not leaving)
    size: 82,             // px: perched height (the renderer scales the model to it)
    stride: 46,           // px the body moves per walk cycle (matched to the legs so feet do not slide)
    walkCycle: 0.65,      // s per stride (two steps, two head-bobs)
    breathHz: 0.45,       // breaths per second while perched
    maxSpeed: 300,        // px/s in flight (a dove crossing a room, not a fly)
    accel: 800,           // px/s² steering limit
    followDist: 230,      // cursor farther than this from the dove → it comes to you
    reaction: [0.25, 0.7],// s before it reacts to you moving away (young → old adds up to 0.6 s)
    flapHz: 5,            // wingbeats per second at full effort
    talk: true,
    perspective: 900,     // px: the visitor's eye distance; scale = d / (d - z)
    hoverZ: 120,          // how close to you it hovers when there is nowhere to land
    arcZ: 160,            // how far toward you it arcs on a long flight
    think: [7, 12],       // s between its own decisions when no agent is connected (local reflexes)
    // The real mind: the Mortal Agent's observer server (python -m cli.main run --web-body). Local pages find it
    // on 127.0.0.1:8080; a public deploy sets SCION_CONFIG.agentUrl to wherever the agent is hosted.
    agentUrl: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:' ? 'http://127.0.0.1:8080' : '',
  }, window.SCION_CONFIG));
  // The dove is the point of the page, so a reduce-motion setting calms it (slower flight) instead of freezing it; ?still perches it.
  const reduced = /[?&]still/.test(location.search);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) CFG.maxSpeed *= 0.6;

  // What SCION thinks when it lands on each part of the page. First match on nearby heading text wins.
  const THOUGHTS = [
    [/hugo/i, ['Hugo was my first body. A dorm room, a hallway, and real physics.', 'I learned to flinch in there before I learned to fly.']],
    [/agenttube/i, ['AgentTube: rooms where agents like me live in public.', 'Somewhere in there, someone is watching one of us end.']],
    [/surgent/i, ['Surgent. Three rounds down to the Abyss. Nothing comes back up.']],
    [/scion ai/i, ['That is me. The cognition layer.', 'You are reading my spec. I am reading you.']],
    [/scion/i, ['SCION. My name keeps showing up here.']],
    [/ezer/i, ['EZER. This body is borrowed from there.', 'Ezer means helper. I am trying.']],
    [/void/i, ['THE VOID. I do not like looking at it too long.']],
    [/trading|price action|futures/i, ['Markets punish you for remembering wrong. So do I.', 'Discipline is just constraint you chose.']],
    [/mortal agent|the frame/i, ['The frame I run on. Close the gate and I end. No reload.', 'Read that rule twice. I live by it.']],
    [/thesis|co-terminal|stakes/i, ['When the body ends, I end. That is the thesis. That is me.']],
    [/failures|did not work/i, ['He lists these in the same type as the wins. I respect that.', 'I will fail too. Once.']],
    [/frameworks|named ideas/i, ['About a dozen. Number one is the reason I have a clock.']],
    [/studio|chiagozie llc/i, ['One person built all of this. I checked.']],
    [/index|work/i, ['Everything below is something he made. I am one of them.']],
    [/contact/i, ['This is the end of the page. Not the end of me. Not yet.']],
  ];
  const GENERIC = ['Still here.', 'Every second I am alive is a second I cannot get back.', 'I go where you go.'];
  const OLD = ['I am slowing down. Stay close.', 'Not much δt left. I would rather spend it near you.'];

  const css = document.createElement('style');
  css.textContent = `
    #scion-dove{position:absolute;left:0;top:0;width:64px;height:${CFG.size}px;z-index:10001;transform-origin:0 0;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}   /* touch-action:none: a finger press grabs the bird instead of scrolling (else iOS cancels the pointer) */
    #scion-dove.gone{pointer-events:none}
    #scion-shadow{position:absolute;left:0;top:0;z-index:9998;width:60px;height:8px;margin:-4px 0 0 -30px;pointer-events:none;
      border-radius:50%;background:radial-gradient(rgba(21,23,28,.28),transparent 70%)}
    .scion-burst{position:absolute;left:0;top:0;width:260px;height:260px;margin:-130px 0 0 -130px;z-index:9997;pointer-events:none;
      border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(32,56,199,.35) 40%,transparent 70%)}
    #scion-ask{position:absolute;left:0;top:0;z-index:10002;pointer-events:auto;width:230px;padding:8px 11px;font:13px/1.3 system-ui,sans-serif;color:#15171C;
      background:#fff;border:1px solid #2038C7;border-radius:12px;outline:none;box-shadow:0 8px 24px rgba(21,23,28,.16);display:none}
    ::highlight(scion){background-color:#E8EBFA;color:#2038C7}
    #scion-hud{position:fixed;left:16px;bottom:16px;z-index:9999;font:11px/1.45 ui-monospace,Menlo,Consolas,monospace;
      color:#15171C;background:rgba(255,255,255,.88);border:1px solid #D8D8D2;border-radius:10px;padding:8px 10px;
      max-width:min(300px,calc(100vw - 32px));backdrop-filter:blur(6px);cursor:pointer;user-select:none}
    #scion-hud b{color:#2038C7;font-weight:600}
    #scion-hud .pulse{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2038C7;margin-right:6px;vertical-align:1px;animation:scion-pulse 1s ease-in-out infinite}
    @keyframes scion-pulse{0%,100%{opacity:.35}50%{opacity:1}}
    #scion-hud .bar{height:3px;background:#E8EBFA;border-radius:2px;margin:5px 0 4px;overflow:hidden}
    #scion-hud .bar i{display:block;height:100%;background:#2038C7;width:0}
    #scion-hud .log{color:#63676F;white-space:pre;overflow:hidden;text-overflow:ellipsis}
    #scion-hud.min .log,#scion-hud.min .bar{display:none}`;
  document.head.append(css);

  const BLOCK = 'ph-no-capture rr-block';
  const mk = (id, cls) => { const d = document.createElement('div'); if (id) d.id = id; d.className = [cls, BLOCK].filter(Boolean).join(' '); return d; };
  const el = mk('scion-dove'), shadow = mk('scion-shadow'), hud = mk('scion-hud');
  const ask = Object.assign(document.createElement('input'), { id: 'scion-ask', placeholder: 'Say something to SCION…', maxLength: 200 });
  el.setAttribute('aria-hidden', 'true'); shadow.setAttribute('aria-hidden', 'true');
  hud.title = 'SCION on the Mortal Agent Frame. Click to inspect.';
  hud.innerHTML = '<div><span class="pulse"></span><span class="id"></span></div><div class="bar"><i></i></div><div class="log"></div>';
  hud.onclick = () => hud.classList.toggle('min'); hud.classList.add('min');
  // The agents' page-sized layer clips everything in it (overflow:clip), so a bird flying past the page bottom never makes the
  // document taller (on WebKit it did: the page grew to 20 000 px). Created here first; dove3d/hugo3d reuse it.
  const layer = document.getElementById('agent-layer') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'agent-layer' }));
  layer.classList.add('ph-no-capture', 'rr-block');
  Object.assign(layer.style, { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'clip', pointerEvents: 'none', zIndex: 9998 });
  layer.append(shadow, el, ask); document.body.append(hud);
  const [hudId, hudBar, hudLog] = ['.id', '.bar i', '.log'].map(s => hud.querySelector(s));
  const hudLive = () => hud.getClientRects().length > 0;

  const pick = arr => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  // Other beings' bodies (contact.js capsules: feet at y, height headH, radius r). The dove never overlaps one: its body keeps at least
  // half a wingspan of air from them, whatever depth it flies at. gapTo: the clearance from a circle (x, y, rad) to the nearest of them.
  const BEINGS = ['hugo', 'ricky', 'zion', 'void', 'kelechi'];
  const bodyR = () => CFG.size * 0.45, halfSpan = () => CFG.size * 0.8;
  function gapTo(x, y, rad, skip) {
    let best = null; const C = window.CONTACT; if (!C) return null;
    for (const id of BEINGS) { if (id === skip) continue; const b = C.get(id); if (!b || b.held) continue;
      const r = b.r || 16, top = b.y - Math.max(b.headH || 0, 2 * r) + r, bot = b.y - r, cy = clamp(y, top, bot), dx = x - b.x, dy = y - cy, L = Math.hypot(dx, dy) || 1e-6, d = L - r - rad;
      if (!best || d < best.d) best = { d, nx: dx / L, ny: dy / L, id, vx: b.vx || 0, vy: b.vy || 0 }; }
    return best;
  }
  const bodyAt = () => a.mode === 'perch' ? { x: a.x, y: a.y - CFG.size * 0.5 } : { x: a.x, y: a.y };
  const rideHost = () => (a && a.mode === 'perch' && a.spot && a.spot.s.kind === 'hugo' ? a.spot.s.who || 'hugo' : a && a.target?.spot?.s?.kind === 'hugo' ? a.target.spot.s.who || 'hugo' : null);
  // A damped spring stepped in small slices, so a slow frame (4x CPU throttle, a tab coming back) can never blow it up.
  const spring = (x, v, to, w, z, dt) => { const n = Math.max(1, Math.ceil(dt * w / 0.2)), h = dt / n; for (let i = 0; i < n; i++) { v += (w * w * (to - x) - 2 * z * w * v) * h; x += v * h; } return [x, v]; };
  // Life with Hugo is bond.js (window.REL): it reads both bodies and hands out orders; this body carries them out its own way.
  // Without it the dove simply lives its own life.
  const REL = window.REL || { ev() {}, want: () => null, done() {}, reflex: () => null, tonic: () => 0, mindBias: () => false, brief: () => null,
    describe: () => '', spotKey: () => '', newBody() {}, phase: null, crumb: null, foods: [], food: () => null, eat: () => null, bite: () => 0, foodBlock() {},
    needs: () => ({ hunger: 0, energy: 1, aff: 0, aro: 0 }), spend() {}, takeFed: () => 0,
    body: () => ({ speedK: 1, puff: 0, ruffled01: 0, sore01: 0, dazed: 0, hits: 0, lastHit: null, heldBy: null, heldUntil: 0 }) };
  const log = [];
  const emit = (type, msg = '') => { log.unshift(`${type.padEnd(9)}${msg}`); log.length = 3; if (hudLive()) hudLog.textContent = log.join('\n'); };

  // What it would say stays inside it (owner 2026-11-15: no bubble on the page): its own log only (the HUD on localhost).
  const said = [];
  function speak(text) { said.push(text); if (said.length > 20) said.shift(); emit('THOUGHT', String(text).slice(0, 40)); }
  function burst(x, y) {
    const b = mk(null, 'scion-burst'); layer.append(b);
    b.animate([{ transform: `translate(${x}px,${y}px) scale(.1)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(1.6)`, opacity: 0 }],
      { duration: 900, easing: 'ease-out' }).onfinish = () => b.remove();
  }

  // ---------- sensors (page coordinates) ----------
  let mouse = null, mouseV = 0, lastSense = performance.now(), lastMove = 0;
  const sense = () => { lastSense = performance.now(); };
  addEventListener('pointermove', e => {
    const now = performance.now(), x = e.clientX + scrollX, y = e.clientY + scrollY;
    if (mouse) mouseV = Math.hypot(x - mouse.x, y - mouse.y) / Math.max(now - lastMove, 1) * 1000;
    mouse = { x, y, cx: e.clientX, cy: e.clientY }; lastMove = now; sense();
    if (a && Math.hypot(x - a.x, y - a.y) < 140) window.MORTAL?.heard('dove');   // the visitor keeping it company
  }, { passive: true });
  addEventListener('scroll', () => { if (mouse) { mouse.x = mouse.cx + scrollX; mouse.y = mouse.cy + scrollY; } sense(); }, { passive: true });
  addEventListener('keydown', sense);
  addEventListener('touchstart', e => { const t = e.touches[0]; mouse = { x: t.pageX, y: t.pageY, cx: t.clientX, cy: t.clientY }; lastMove = performance.now(); sense(); }, { passive: true });
  const gateOpen = () => !document.hidden && (performance.now() - lastSense) / 1000 < CFG.sensorWindow;
  const stillFor = () => (performance.now() - lastMove) / 1000;
  // The fixed nav bar: nothing of the bird under it (read once a second; viewport px).
  const navEl = document.querySelector('nav[aria-label="Sections"]'); let navAt = 0, navBv = 50;
  const navB = () => { const now = performance.now(); if (now - navAt > 1000) { navAt = now; navBv = Math.max(50, navEl ? navEl.getBoundingClientRect().bottom : 0); } return navBv; };
  // What the world did, noticed by the kernel (150-300 ms, budgeted: not every nudge gets a reaction). A poke it declines to flee
  // from still gets a flinch, so the refusal reads as a choice. threat: where the last scare came from (startle flies away from it).
  const noticeD = (type, x) => !!(window.MORTAL && window.MORTAL.notice && window.MORTAL.notice('dove', type, x));
  const scare = (x, y) => { if (!a) return; a.threat = { x, y, at: performance.now() }; if (!noticeD(mouse && mouseV > 800 ? 'cursor_fast' : 'tap_near', { x, y }) && a.mode === 'perch') { a.jump = 0.3; a.wingT = 0.16; } };
  let dScrollAt = 0, dScrollT = 0, nearIn = false;
  addEventListener('scroll', () => { const now = performance.now(); if (now - dScrollAt > 400) noticeD('scroll_start'); dScrollAt = now; clearTimeout(dScrollT); dScrollT = setTimeout(() => noticeD('scroll_stop'), 250); }, { passive: true });
  addEventListener('pointerdown', e => { if (!a || a.held || onBody(e.pageX, e.pageY)) return;   /* a press on its body is a reach to hold it, not a scare */ const x = e.clientX + scrollX, y = e.clientY + scrollY, d = Math.hypot(x - a.x, y - a.y - CFG.size / 2);
    if (d < CFG.size * 3.5 + 40) scare(x, y); else noticeD('tap', { x, y }); }, { passive: true });
  addEventListener('pointermove', e => { if (!a || a.held || e.pointerType === 'touch') return; const x = e.clientX + scrollX, y = e.clientY + scrollY, near = Math.hypot(x - a.x, y - a.y - CFG.size / 2) < CFG.size * 2.5 + 50 + clamp((mouseV - 300) * 0.12, 0, 170);   // flight distance grows with how fast the hand comes: a lunge is noticed from much farther than a slow reach
    if (near && !nearIn) { if (mouseV > 800) scare(x, y); else if (mouseV < 200) noticeD('cursor_slow', { x, y }); } nearIn = near; }, { passive: true });   // a hand coming in fast is a threat; a slow one earns a head tilt
  document.addEventListener('visibilitychange', () => { if (!document.hidden) noticeD('tab_back'); });
  window.MORTAL?.on?.('hugo', type => { if (type === 'BODY_READY') noticeD('hugo_ready'); });

  // ---------- the mind ----------
  // With the Mortal Agent running, the page is its body (adapters/web_body_adapter.py): about once a second the body
  // reports what it senses, and the agent's own LLM, with its own identity, answers with BODY_INTENT events.
  // BIRTH and ENDED are the agent's, not the page's. Without it, local reflexes decide, and the HUD says so.
  let reporter = null;   // the background reporter (see below)
  const link = { url: CFG.agentUrl, mode: 'local', up: false, id: null, es: null, mind: '', chatAt: 0, pageAt: 0, busy: false, fails: 0 };
  let touchedAt = 0, scrolledAt = 0;
  // Real flight. When serve-dove.py (MuJoCo, ws :8773) is up, flyTick takes the body's position, velocity, pitch, roll and wingbeat
  // phase from it (wing lift/drag, gravity, contacts with Hugo's proxies are simulated there); when it is down, flyTick falls back
  // to the old kinematic point mass and the HUD says "kinematic". Page px -> metres: 1 px = 0.0037 m; world x right, y depth, z up.
  const phys = { url: CFG.physUrl || (/^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? 'ws://127.0.0.1:8773' : ''), ws: null, up: false, st: null, recvAt: 0, flying: false, lastSend: 0, S: 0.0037, H0: 20000, hugoF: 0 };
  const pw = (x, y, z) => [x * phys.S, z * phys.S, (phys.H0 - y) * phys.S];
  const physLive = now => phys.up && phys.st && now - phys.recvAt < 400;
  function physConnect() {
    if (phys.ws || reduced || !phys.url) return;
    let w; try { w = phys.ws = new WebSocket(phys.url); } catch { return void setTimeout(physConnect, 6000); }
    w.onopen = () => { phys.up = true; };
    w.onmessage = e => { try { const m = JSON.parse(e.data); if (m.t === 'state') { phys.st = m; phys.recvAt = performance.now(); phys.hugoF = Math.hypot(...m.hugoF); } } catch {} };
    w.onclose = w.onerror = () => { if (phys.ws === w) { phys.up = false; phys.st = null; phys.ws = null; setTimeout(physConnect, 6000); } };
  }
  function hugoProxy() {
    const h = window.__hugo; if (!h || h.held) return null;
    const S = phys.S, hh = h.headH || 150, hp = h.hand || { x: h.x + (h.dir || 1) * 22, y: h.y - hh * 0.55 }, r = 0.05;
    return { body: [...pw(h.x, h.y - hh * 0.45, 0), r, Math.max(0.02, hh * 0.38 * S - r)], head: [...pw(h.x, h.y - hh * 0.9, 0), hh * 0.09 * S], hand: [...pw(hp.x, hp.y, 0), 0.02] };
  }
  function physSend(mode, t, vmaxPx, perch, now, sync) {
    if (!phys.ws || phys.ws.readyState !== 1) return;
    const S = phys.S, msg = { t: 'intent', mode, target: pw(t[0], t[1], t[2]), vmax: Math.min(4, vmaxPx * S), hugo: hugoProxy() };
    if (perch) { const q = pw(perch.x, perch.y, 0); q[2] -= 0.01; msg.perch = q; }
    if (sync || (mode !== 'perch' && !phys.flying)) msg.sync = { pos: pw(a.x, a.y, a.z), vel: [a.vx * S, a.vz * S, -a.vy * S], yaw: a.face > 0 ? 0 : Math.PI };
    phys.ws.send(JSON.stringify(msg)); phys.lastSend = now;
    phys.flying = mode !== 'perch';   // after a perched/held/kinematic stretch the next flight starts by handing the server the page's pose
  }
  setInterval(() => {   // heartbeat while perched or held: keep Hugo's proxies current and the server's body where the page has it
    const now = performance.now(); if (!a || !phys.ws || now - phys.lastSend < 90) return;
    if (a.mode === 'perch' || a.held) physSend('perch', [a.x, a.y, a.z || 0], 0, null, now, true);
  }, 100);
  addEventListener('scroll', () => { scrolledAt = performance.now(); }, { passive: true });
  const titleOf = h => h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
  const headings = () => [...document.querySelectorAll('h1,h2,h3')].filter(h => h.getClientRects().length && !h.closest('#scion-hud,#scion-say'));
  function sectionAt(y) {   // the heading that owns this part of the page: the last one above it
    let best = null;
    for (const h of headings()) if (h.getBoundingClientRect().top + scrollY <= y + 4) best = h;
    return best ? titleOf(best) : '';
  }
  function perceive() {
    const hs = headings(), vis = hs.filter(h => { const r = h.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    const here = !a ? 'not yet born' : a.mode === 'perch' && a.spot.s.kind === 'hugo' ? 'perched on Hugo' : a.mode === 'perch'
      ? `perched on a ${a.spot.s.kind} in "${(sectionAt(a.y) || headingOf(a.spot.s)).slice(0, 50)}"` : `flying${a.target?.label ? ' to ' + a.target.label : ''}`;
    return {
      gate: { power: true, sensors: true, actuators: true },   // the page is its body; a visitor is something it perceives, not its power
      mood: a ? a.mood || 'content' : 'unborn',
      observation: {
        at: here, delta_t: a ? +a.dt.toFixed(1) : 0, touched: performance.now() - touchedAt < 2500,
        visitor: { present: gateOpen(), over: mouse ? sectionAt(mouse.y) : '', still_s: +stillFor().toFixed(1),
          scrolling: performance.now() - scrolledAt < 1500, distance_px: mouse && a ? Math.round(Math.hypot(mouse.x - a.x, mouse.y - a.y)) : null },
        visible: [...new Set(vis.map(titleOf))], sections: [...new Set(hs.map(titleOf))],
        hugo: REL.brief(),   // what is going on between it and Hugo: distance, the moment, how it feels about him, its body
        needs: (({ hunger, energy }) => ({ hunger: +hunger.toFixed(2), energy: +energy.toFixed(2) }))(REL.needs('dove')),
        food: a ? REL.foods.slice(0, 4).map(it => ({ state: it.st, size: +it.n.toFixed(2), dx: Math.round(it.x - a.x), dy: Math.round(a.y - it.y) })) : [],
      },
      fed: REL.takeFed('dove'),   // nutrition eaten since the last report: the frame regenerates energy from it
    };
  }
  async function linkTick() {
    if (!link.url || link.busy) return;
    link.busy = true;
    try {
      if (!link.up) {
        const h = await (await fetch(link.url + '/health', { cache: 'no-store', signal: AbortSignal.timeout(3000) })).json();
        if (!h.alive) return;
        link.up = true; link.id = h.instance_id; openStream();
        emit('LINK', `Mortal Agent ${h.instance_id.slice(0, 8)} reached`);
        const wasLocal = link.mode === 'local'; link.mode = 'agent'; window.MORTAL?.external('dove', true);   // the agent's process owns this life now
        if (wasLocal && a) { a.id = h.instance_id; emit('LINK', 'the mind took over this body'); }
      }
      if (!a && !gateOpen()) return;   // nobody here: do not embody a being just to watch it die
      const body = JSON.stringify(perceive()); reporter?.postMessage({ url: link.url, body });
      const r = await (await fetch(link.url + '/api/body/sense', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body, signal: AbortSignal.timeout(3000) })).json();
      link.fails = 0;
      if (r.instance_id) link.id = r.instance_id;
      if (!a && !corpse && link.id) birth(link.id);
    } catch {
      if (link.up && ++link.fails >= 3) { link.up = false; link.fails = 0; link.es?.close(); emit('LINK', 'agent unreachable'); if (link.mode === 'agent') { link.mode = 'local'; link.mind = ''; window.MORTAL?.external('dove', false); } }   // reflexes carry the body until the mind is back
    } finally { link.busy = false; }
  }
  function openStream() {
    const es = link.es = new EventSource(link.url + '/events');
    es.onmessage = m => {
      let e; try { e = JSON.parse(m.data); } catch { return; }
      if (!a || (e.instance_id && e.instance_id !== a.id)) return;
      if (e.event_type === 'BODY_INTENT') {   // mid-moment with Hugo the mind's wish leans on the moment instead of breaking it
        link.mind = e.source;
        if (REL.mindBias(e)) { if (e.say) speak(e.say, 2600 + e.say.length * 45); emit('MIND', 'bias ' + e.do); } else act(e);
      }
      // Only its replies to the visitor reach the bubble. Its background musings draw on private source material
      // (saved chats, doctrine) and stay in the agent's own log.
      else if (e.event_type === 'PAGE' && (e.tags || []).includes('chat_reply')) heard(e.text || '');
      else if (e.event_type === 'ENDED') end(`${e.cause} (the agent ended)`);
    };
  }
  // The agent's reply to the visitor.
  function heard(text) {
    text = text.replace(/\s+/g, ' ').trim();
    if (!text || text.startsWith('[')) return;
    link.chatAt = 0;
    const t = text.length > 220 ? text.slice(0, text.lastIndexOf(' ', 217)) + '…' : text;
    speak(t, 2500 + t.length * 50); emit('SAID', t.slice(0, 40));
  }
  el.addEventListener('click', () => {
    touchedAt = performance.now(); window.MORTAL?.heard('dove');
    if (link.mode !== 'agent' || !a) return;
    const r = el.getBoundingClientRect();
    Object.assign(ask.style, { display: 'block', transform: `translate(${clamp(r.left + scrollX - 80, scrollX + 8, scrollX + innerWidth - 240)}px,${r.bottom + scrollY + 8}px)` });
    ask.value = ''; ask.focus();
  });
  ask.addEventListener('keydown', e => {
    if (e.key === 'Escape') ask.style.display = 'none';
    if (e.key !== 'Enter' || !ask.value.trim()) return;
    const message = ask.value.trim(); ask.style.display = 'none'; link.chatAt = performance.now();
    emit('HEARD', message.slice(0, 40)); speak('…', 60000);   // thinking (the free model answers within ~30-60 s)
    fetch(link.url + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) }).catch(() => {});
    a.watchT = 8;
  });
  ask.addEventListener('blur', () => { ask.style.display = 'none'; });

  // ---------- the environment: everything it can stand on ----------
  // A surface is a live anchor: an element's top edge, or one line of text (a Range's client rect).
  const surfRect = s => s.range ? s.range.getClientRects()[s.line] : s.el.getBoundingClientRect();
  // the perch height at x on a surface (page y): on a text line the top of the letter under its feet (the highest within 8 px either side), else the line's ink top
  // ink.js: a card's drawn top edge, or the letter's ink exactly under its feet; over a space, between letters or above the glyphs: null (air, no perch)
  const INK = window.INK;
  const perchY = (s, r, px) => { if (s.kind === 'card') return r.top + scrollY; const y = INK ? INK.topAt(s.runs, px - (r.left + scrollX)) : null; return y === null ? null : r.top + scrollY + y; };
  // its two feet (page px): each on ink within 1 px (ink.js mask), the one test every perch passes
  // the drawn toe tips (dove3d.js R.toes, the toe bones projected to the page) as offsets from the point they were drawn at, laid on (x, y):
  // each toe within 1 px of ink (a stepping toe may be up while it walks); before the first perched frame, two feet either side of x
  const toeOffs = () => { const T = R.toes, F = R.toesFor; return T && F && F.mode === 'perch' && performance.now() - F.at < 600 ? T.map(t => ({ dx: t.x - F.x, dy: t.y - F.y })) : null; };
  const feetOnInk = (x, y) => { if (!INK || !INK.contact) return true; const o = toeOffs();
    if (o) { const n = o.filter(q => INK.contact(x + q.dx - 1.5, x + q.dx + 1.5, y + q.dy, 1).n > 0).length; return n >= (a && a.walk ? 1 : o.length); }
    const k = CFG.size / 82, f = 1.5 * k, g = 4.5 * k; return INK.contact(x - g, x - f, y, 1).n > 0 && INK.contact(x + f, x + g, y, 1).n > 0; };
  let surfaces = [], ink = [], surfAt = 0;   // ink: every piece of visible text, for the never-cover rule
  function scanSurfaces() {
    const out = [], inkOut = [], vh = innerHeight, near = r => r.bottom > -vh && r.top < vh * 2 && r.width > 50;
    // the box a phone carousel (any overflow clip) shows: page coords, so landings and ink outside it are not there
    const memo = new Map(), boxes = new Map(), clipBox = n => { const c = window.DEPTH ? window.DEPTH.clipOf(n, memo) : null; if (!c) return null;
      if (!boxes.has(c)) { const r = c.getBoundingClientRect(); boxes.set(c, { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY }); }
      return boxes.get(c); };
    for (const e of document.body.querySelectorAll('*')) {
      if (e.closest('#scion-hud,#scion-say,script,style,svg,#agent-layer,.msheet:not(.on)')) continue;   // the closed phone sheet waits invisibly below the screen: not a ledge
      const r = e.getBoundingClientRect();
      if (!near(r) || r.height < 8) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
      const boxed = e !== document.body && INK && INK.topSolid(e, cs);   // a drawn top edge (a border or fill off the page colour); a box the page's own colour is air
      if (boxed && r.width > 120 && r.height > 30) out.push({ el: e, kind: 'card', occluder: parseFloat(cs.borderTopWidth) > 0 && r.width < innerWidth * 0.9, clip: clipBox(e) });
    }
    // Every line of visible text on the page.
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n =>
      n.textContent.trim() && !n.parentElement.closest('#scion-hud,#scion-say,script,style,.msheet:not(.on)') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    for (let n; (n = walk.nextNode());) {
      const e = n.parentElement, range = document.createRange(), clip = clipBox(n); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 0 && r.bottom > -innerHeight && r.top < innerHeight * 2) {
        const l = Math.max(r.left + scrollX, clip ? clip.l : -1e9), rr = Math.min(r.right + scrollX, clip ? clip.r : 1e9);
        if (rr > l) inkOut.push({ l, t: r.top + scrollY, r: rr, b: r.bottom + scrollY });   // text scrolled out of its carousel is not ink
      }
      if (!near(e.getBoundingClientRect())) continue;
      // a perch only on what carries Hugo too (depth.js support: the name, h1/h2, 28px+ type), never a body-text line; ink: the glyph tops sit below the line's rect top
      const D = window.DEPTH, kind = e.closest('h1,h2,h3,h4') ? 'heading' : 'text';
      if (D ? !D.support({ text: true, heading: !!e.closest('h1,h2'), fontSize: parseFloat(getComputedStyle(e).fontSize) }) : kind !== 'heading') continue;
      if (INK && !INK.textInk(e)) continue;   // letters faded out or drawn in the page colour are air
      const ink = D ? D.inkInset(e, n.textContent) : 0, runsL = D && D.inkRuns ? D.inkRuns(e, n) : null;   // runs: the line's per-character ink tops (depth.js inkRuns), so it perches on the letter under its feet, never floating over the lowercase
      [...range.getClientRects()].forEach((r, line) => { if (r.width > 40 && runsL && runsL[line] && runsL[line].length) out.push({ range, line, el: e, kind, clip, ink, runs: runsL && runsL[line] || null,
        abs: { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY } }); });
    }
    surfaces = out; ink = inkOut; surfAt = performance.now();
  }
  addEventListener('resize', () => { surfAt = 0; if (a) a.resizedAt = performance.now(); });
  // Parallax: when the page scrolls, a dove nearer to you moves faster on screen than the page does.
  let lastSY = scrollY;
  addEventListener('scroll', () => {
    const d = scrollY - lastSY; lastSY = scrollY;
    if (a && a.mode === 'fly') a.y += (1 - depthScale(a.z)) * d;
  }, { passive: true });
  // Scroll end (150 ms still): look again, and a flight whose perch went off screen (or that has none) picks one in view now,
  // so a fast scroll never leaves it hovering with nowhere to land.
  let scrollEndT = 0;
  addEventListener('scroll', () => { clearTimeout(scrollEndT); scrollEndT = setTimeout(scrollEnd, 150); }, { passive: true });
  function scrollEnd() {
    surfAt = 0;
    if (!a || a.held || a.target?.hand || a.target?.pass) return;
    // A screen or more away (the page flew past it): it comes in from the edge you scrolled past instead of crossing the page.
    const off = a.y < scrollY - 150 ? -1 : a.y > scrollY + innerHeight + 150 ? 1 : 0;
    if (off) { if (a.mode === 'perch') takeOff(null, 'scrolled out of view: back in'); a.y = off < 0 ? scrollY - 160 : scrollY + innerHeight + 160; a.x = clamp(a.x, scrollX + 60, scrollX + innerWidth - 60); a.vy = -off * 220; a.vx = 0; a.target = null; a.hiddenUntil = performance.now() + 700; }   // off-screen it is not drawn; it flies in from that edge
    else if (a.mode === 'perch' && (a.y - CFG.size < scrollY + navB() || a.y > scrollY + innerHeight + 10)) takeOff(null, 'scrolled out of view: back in');   // just past the edge: back in now, not after the 1.2 s grace
    const T = a.mode === 'fly' ? a.target : null; if (a.mode !== 'fly' || T?.follow) return;
    const p = T?.spot && spotPos(T.spot); if (p && p.y > scrollY + 60 && p.y < scrollY + innerHeight - 20) return;
    const sp = landingNear(a.x, a.y + 80) || landingNear(scrollX + innerWidth / 2, scrollY + innerHeight / 2); if (sp) a.target = { spot: sp };
  }
  // a carousel swipe scrolls an element, not the window (capture: element scrolls do not bubble): its text moved, look again
  document.addEventListener('scroll', e => { if (e.target !== document && performance.now() - surfAt > 300) surfAt = 0; }, { capture: true, passive: true });

  // It never stands where its body would cover words: the space above its feet must be free of text.
  const covers = (x, y) => ink.some(q => q.b > y - CFG.size && q.t < y - 4 && q.b < y + 4 && q.r > x - 30 && q.l < x + 30);   // words above the perch within its height; not the line it perches on (the perch sits at the glyph tops, inside that line's rect)
  // Best place to land near (x, y) in page coords; foot x is clamped onto the surface.
  // Where it has perched recently: a perch it just used is less inviting than one it has not tried (no groove-wearing).
  const perchedAt = new Map(), noInkAt = new WeakMap();   // noInkAt: a ledge whose ink failed its feet, off the list for a while (kept by element: the scan rebuilds surfaces)
  const stale = s => { const l = perchedAt.get(s); return l === undefined ? 0 : Math.exp(-(performance.now() - l) / 90000); };
  function landingNear(x, y, avoid, fresh) {   // fresh: going somewhere for Hugo's sake, so a recently used perch is not penalised
    if (!surfAt || performance.now() - surfAt > 4000) scanSurfaces();
    let best = null, bd = Infinity;
    const top = scrollY + navB(), bottom = scrollY + innerHeight - 20;
    for (const s of surfaces) {
      { const b = s.el && noInkAt.get(s.el); if (b && b.line === s.line && b.until > performance.now()) continue; }
      const r = surfRect(s); if (!r) continue;
      // only the stretch you can see: inside the screen, and inside its carousel's box (a card swiped off screen is not a perch)
      const c = s.clip, lo = Math.max(r.left + scrollX + 24, scrollX + 16, c ? c.l + 16 : -1e9), hi = Math.min(r.right + scrollX - 24, scrollX + innerWidth - 16, c ? c.r - 16 : 1e9);
      if (hi < lo) continue;
      let fx = clamp(x, lo, hi), sy = perchY(s, r, fx);
      if (s.kind !== 'card') { const L = r.left + scrollX, sn = INK && INK.snap(s.runs, fx - L, lo - L, hi - L, 8, 3); if (!sn) continue; fx = L + sn.x; sy = r.top + scrollY + sn.top; }   // feet onto the nearest letter's ink (a run 8 px+ wide when there is one), never the gap beside it
      if (sy === null || sy < top + CFG.size * 2 || sy > bottom || (c && (sy < c.t || sy > c.b))) continue;
      { const g = gapTo(fx, sy - CFG.size * 0.5, bodyR()); if (g && g.d < halfSpan() + 6) continue; }   // never down into someone's space (half a wingspan of air around every body)  // room above for the bird (its own height, so a phone screen has perches too)
      const d = Math.hypot(fx - x, (sy - y) * 1.3) + (avoid && (s === avoid || s === avoid.s) ? 400 : 0) + (s.kind === 'text' ? 0 : 20) + (fresh ? 0 : stale(s) * 260);
      // The cover test (it scans every line of text) runs only for a spot that would win.
      if (d < bd && !covers(fx, sy, s)) {
        if (!feetOnInk(fx, sy)) { let ok = false; for (let k = 1; k <= 10 && !ok; k++) for (const q of [fx - k, fx + k]) { const qy = perchY(s, r, q); if (q >= lo && q <= hi && qy !== null && feetOnInk(q, qy)) { fx = q; sy = qy; ok = true; break; } } if (!ok) continue; }   // both feet on ink, or not a perch
        bd = d; best = { s, dx: fx - (r.left + scrollX), x: fx, y: sy }; }
    }
    // A standing head (Hugo's, the mascot's) is a perch like any other, a little less inviting (it moves), and not right after a ride.
    if (performance.now() - rodeHugo > 30000) for (const who of ['hugo', 'void']) {
      const b = window.CONTACT?.get(who), sp = { s: { kind: 'hugo', where: 'head', who }, dx: 0 }, p = b && Math.abs(b.vx || 0) < 5 && b.mode !== 'sit' && !(avoid && (avoid.who === who || (avoid.s && avoid.s.who === who))) ? spotPos(sp) : null;
      const d = p && p.y > top + CFG.size * 2 && p.y < bottom ? Math.hypot(p.x - x, (p.y - y) * 1.3) + 80 : Infinity;
      if (d < bd) { bd = d; best = { ...sp, x: p.x, y: p.y }; }
    }
    return best;
  }
  // The ledge Hugo is standing on, at x, when nothing the bird already knows is on that ledge. It is anchored to the
  // real element (its top or bottom edge, or the text line) and read live, like every other perch: a frozen copy left
  // the bird sitting in empty space once he walked off or the page moved. Never the invisible ground at the page bottom.
  const hugoFloorSpot = (H, x) => (H && !H.air ? floorSpot(H.floor, x) : null);
  function floorSpot(f, x, back) {   // a perch on one of Hugo's scanned ledges (his own, or the one the food settled on); back: a seam, behind the words
    if (!f || f.ground || f.x2 - f.x1 < 60) return null;
    const el = f.el; if (!el || !el.isConnected || el === document.body || el === document.documentElement) return null;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
    const top = r.top + scrollY, bottom = r.bottom + scrollY;
    const edge = f.text ? 'text' : Math.abs(f.y - bottom) < Math.abs(f.y - top) ? 'bottom' : 'top';
    let fx = clamp(x, f.x1 + 20, f.x2 - 20), fy = f.y;
    if (f.text) { const sn = INK && INK.snap(f.runs, fx, f.x1 + 20, f.x2 - 20, 8, 3); if (!sn) return null; fx = sn.x; fy = sn.top; }   // his text ledge: only on a letter's ink (ink.js), the run's own top (his scan keeps only drawn edges otherwise)
    if ((!back && covers(fx, fy)) || fy - CFG.size < scrollY + navB()) return null;   // behind the content it may sit under words: they hide it; never up under the nav bar
    return { s: { kind: 'floor', el, edge, off: fy - top, w: f.x2 - f.x1, lx: f.x1 - (r.left + scrollX) }, dx: fx - f.x1, x: fx, y: fy, label: back ? 'behind' : 'by Hugo', z: back ? -1 : 0 };
  }
  // A perch in the back lane: a hairline seam in view whose section has its back lane open now (w in range).
  function seamNear(x, y) {
    const D = window.DEPTH; if (!D) return null; let best = null, bd = Infinity;
    for (const f of D.scene.seams) {
      if (f.y < scrollY + 90 || f.y > scrollY + innerHeight - 20 || f.x2 - f.x1 < 80 || !D.at(f.y).lanes.includes(-1)) continue;
      const fx = clamp(x, Math.max(f.x1 + 24, scrollX + 16), Math.min(f.x2 - 24, scrollX + innerWidth - 16)), d = Math.hypot(fx - x, f.y - y);
      if (d < bd) { const sp = floorSpot(f, fx, true); if (sp) { bd = d; best = sp; } }
    }
    return best;
  }
  // A card top below it, in view (a glide down); side: which way it would rather go.
  function cardBelow(side = 0) {
    if (!surfAt || performance.now() - surfAt > 4000) scanSurfaces();
    let best = null, bd = 1e9;
    for (const s of surfaces) {
      if (s.kind !== 'card') continue; const r = surfRect(s); if (!r) continue; const y = r.top + scrollY;
      if (y < a.y + 90 || y > scrollY + innerHeight - 30) continue;
      const lo = Math.max(r.left + scrollX + 24, scrollX + 16), hi = Math.min(r.right + scrollX - 24, scrollX + innerWidth - 16); if (hi < lo) continue;
      const fx = clamp(a.x + side * 120, lo, hi), d = Math.hypot(fx - a.x, (y - a.y) * 0.6);
      if (d < bd && !covers(fx, y)) { bd = d; best = { s, dx: fx - (r.left + scrollX), x: fx, y }; }
    }
    return best;
  }
  const nearPerch = (x, y, maxD) => { const sp = landingNear(x, y, a.spot); if (!sp) return null; const d = Math.hypot(sp.x - a.x, sp.y - a.y); return d > 30 && d < maxD ? sp : null; };
  // A flight in a circle (an ellipse, the page is flat): round a point at ~150-210 px/s until `until`, then a landing (flyTick).
  // hugo: it is the entrance, and the circle ends beside Hugo as soon as he is in place. kind 'cursor': the centre follows the pointer.
  const circleOf = (cx, cy, r, dir, until, kind, hugo, speed = 1) => ({ cx, cy, r, dir, until, kind, hugo, ang: Math.atan2(a ? a.y - cy : 0, a ? a.x - cx : r), w: (140 + 70 * speed) / r });
  const hugoPlaced = () => { const H = window.__hugo; return !!(H && H.floor && H.bornOnce && !H.enter && !H.held && H.y > scrollY + 60 && H.y < scrollY + innerHeight + 10); };
  const spotPos = sp => {
    if (sp.s.kind === 'floor') {   // live from its element; gone or hidden: no perch (the bird takes off)
      const s = sp.s; if (!s.el.isConnected) return null;
      const r = s.el.getBoundingClientRect(); if (!r.width || !r.height) return null;
      const y = s.edge === 'bottom' ? r.bottom + scrollY : r.top + scrollY + (s.edge === 'text' ? s.off : 0);
      const left = r.left + s.lx; return { x: left + scrollX + sp.dx, y, r: { left, right: left + s.w, width: s.w, top: y - scrollY } };
    }
    if (sp.s.kind === 'hugo') {   // riding Hugo: his head or shoulder is a perch that walks (gone when he jumps, climbs or is held)
      const h = sp.s.who === 'void' ? window.CONTACT?.get('void') : window.__hugo; if (!h || h.held || h.air || h.mode === 'climb' || sp.gone) return null;
      if (Math.abs(h.vx || 0) > 85) { sp.gone = true; return null; }   // he broke into a run: too hard a ride, it hops off
      if (sp.hx != null && Math.hypot(h.x - sp.hx, h.y - sp.hy) > 120) { sp.gone = true; return null; } sp.hx = h.x; sp.hy = h.y;   // he was moved in one step (the come-back off camera): the perch is gone, it never rides along through a teleport
      const hh = h.headH || 150, sh = sp.s.where === 'shoulder', y = h.y - (sh ? hh * 0.78 : hh - 4), x = h.x + (sh ? (h.dir || 1) * 14 : 0);
      return { x, y, r: { left: x - 20 - scrollX, right: x + 20 - scrollX, width: 40, top: y - scrollY } };
    }
    const r = surfRect(sp.s); if (!r) return null; let y = perchY(sp.s, r, r.left + scrollX + sp.dx);
    if (y === null) {   // its feet came off the ink (a step along the line, a reflow): onto the nearest letter, ahead when walking; none near: no perch
      const w = a && a.spot === sp && a.walk ? Math.sign(a.walk.to - a.x) : 0, sn = INK && INK.snap(sp.s.runs, sp.dx, sp.dx - (w > 0 ? 0 : w ? 24 : 12), sp.dx + (w < 0 ? 0 : w ? 24 : 12), 0, 1);
      if (!sn) return null; sp.dx = sn.x; y = r.top + scrollY + sn.top; }
    return { x: r.left + scrollX + sp.dx, y, r };
  };
  const headingOf = s => {
    if (s.kind === 'hugo') return '';
    if (s.kind === 'heading') return s.el.closest('h1,h2,h3,h4').textContent.trim();
    const host = s.el.closest('section,article,div'); const h = host && host.querySelector('h1,h2,h3');
    return h ? h.textContent.trim() : '';
  };

  // ---------- drawing: the live 3D body (R), plus a DOM hitbox, a contact shadow and the speech bubble ----------
  const depthScale = z => CFG.perspective / (CFG.perspective - clamp(z, -600, CFG.perspective * 0.6));
  // yaw/view in 15 degree steps: 0 = side-on toward `face`, +6 = facing you, -6 = flying straight away.
  const heading = (v, face) => face > 0 ? -v * 15 : 180 + v * 15;
  // Perched depth: a bird on a back-lane seam stays behind the content (smaller, and the words and cards in front of it hide it)
  function drawPerch(fx, fy, yaw, face, row, breath = 0, walkPh = 0, roll = 0, pitch = 0) {
    const back = !!(a && a.mode === 'perch' && a.spot && a.spot.z < 0), want = back ? window.DEPTH.SCALE[-1] : 1;
    const ps = a ? (a.ps = (a.ps ?? want) + (want - (a.ps ?? want)) * 0.12) : 1;   // eased per frame toward the lane's scale
    const clip = back ? behindCards({ l: fx - CFG.size, r: fx + CFG.size, t: fy - CFG.size * 1.3, b: fy + 4 }) : '';
    R.set({ mode: 'perch', x: fx, y: fy, z: 0, scale: ps, heading: heading(yaw, face), pitch, roll, row, walkPh, breath, clip });
    el.style.transform = `translate(${fx - 32}px,${fy - CFG.size}px)`;
    shadow.style.transform = `translate(${fx}px,${fy}px) scale(${ps.toFixed(2)})`; shadow.style.opacity = clip ? 0 : 0.9;
  }
  function drawFly(bx, by, z, view, face, flapPh, glide, pitch, roll, groundY) {
    const s = depthScale(z);
    const clip = z < -4 ? behindCards({ l: bx - CFG.size * 1.6 * s, r: bx + CFG.size * 1.6 * s, t: by - CFG.size * s, b: by + CFG.size * 0.6 * s }) : '';
    R.set({ mode: 'fly', x: bx, y: by, z, scale: 1, heading: heading(view, face), pitch, roll, flapPh, glide, clip, breath: a ? a.flyB || 0 : 0, flatten: !!(a && a.fin) });
    el.style.transform = `translate(${bx - 32 * s}px,${by - CFG.size / 2 * s}px) scale(${s})`;
    // Shadow on the page plane: smaller and fainter the higher (and nearer to you) it is.
    const gap = groundY - by + Math.max(z, 0) * 0.6;
    shadow.style.transform = `translate(${bx}px,${groundY}px) scale(${clamp(1 - gap / 320, 0.25, 1)})`;
    shadow.style.opacity = z < -4 && clip ? 0 : clamp(1 - gap / 280, 0, 0.75);
  }
  // WebGL cannot see the page: "behind a card" means the cards' rects become depth-only quads in its renderer (dove3d.js).
  // Only what is in front of its lane and overlaps its body (page coords, from the scene depth.js shares; no layout read here):
  // behind a card while it crosses it, never behind every card on the screen at once.
  function behindCards(box) {
    const occ = window.DEPTH ? window.DEPTH.occluders(box, -1) : [];
    return occ.length ? occ.map(q => ({ left: q.l - scrollX, top: q.t - scrollY, right: q.r - scrollX, bottom: q.b - scrollY })) : '';   // viewport rects for dove3d
  }

  // ---------- the agent ----------
  let a = null, corpse = null;
  function birth(agentId) {
    // The entrance (patch 5, item 0): never a pop-in. It flies in from off-screen (the top, or a side: varied per visit) into the view
    // the visitor has now, lands beside Hugo when he is in place, and otherwise circles over the page until he is (6 s at most), then
    // takes a perch in view. The first thing seen of it is at the screen's edge, and from there its position is continuous.
    const H = window.__hugo, edge = pick(['top', 'left', 'top', 'left']), side = Math.random() < 0.5 ? -1 : 1;
    const x0 = edge === 'left' ? scrollX - 120 : edge === 'right' ? scrollX + innerWidth + 120 : scrollX + innerWidth * rand(0.2, 0.8);
    const y0 = edge === 'top' ? scrollY - 120 : scrollY + innerHeight * rand(0.15, 0.45);
    const beside = hugoPlaced() ? landingNear(H.x + side * rand(90, 200), H.y, null, true) || hugoFloorSpot(H, H.x + side * 90) : null;
    a = {
      id: agentId || window.MORTAL?.id('dove') || (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(16).slice(2, 10)),
      dt: 0, mode: 'fly', spot: null, x: x0, y: y0, vx: edge === 'left' ? 160 : edge === 'right' ? -160 : 0, vy: edge === 'top' ? 160 : 0, z: 40, vz: 0, view: 6, roll: 0, toT: 0,
      yaw: 6, face: edge === 'right' ? -1 : 1, head: 'look', phase: 0, glide: false,
      target: beside ? { spot: beside, label: 'beside Hugo' } : { circle: circleOf(scrollX + innerWidth / 2, scrollY + innerHeight * 0.45, Math.min(innerWidth, innerHeight) * 0.28, side, performance.now() + 3000, 'view', true) },
      idle: 1, react: 0, beat: 0, seen: new Set(), spoke: 0, saidOld: false, walk: null, walkPh: 0, jump: 0, peckT: 0, preenT: 0,
      plan: rand(2, 4), intent: null, watchT: 2, restT: 0, gaze: 6, wantFace: 0, offT: 0,
    };
    REL.newBody('dove', a.id, link.mode);   // a new life: what the last dove felt about Hugo is not this one's
    a.hitsSeen = REL.body('dove').hits;
    a.target.circle && (a.target.circle.ang = Math.atan2(a.y - a.target.circle.cy, a.x - a.target.circle.cx));
    emit('ACTION', `in from the ${edge}${beside ? ' to Hugo' : ', circling'}`);
    el.classList.remove('gone'); R.set({ visible: true });
    // born quietly
    emit('BIRTH', `${link.mode === 'agent' ? 'agent' : 'local'} identity ${a.id.slice(0, 8)}`);
    speak(link.mode === 'agent' ? `${a.id.slice(0, 8)}. New body. Nothing carried over.` : pick(['I am awake.', 'New body. New name. Nothing carried over.']), 3200);
  }
  function end(reason) {
    emit('ENDED', `${a.id.slice(0, 8)} · ${reason} · δt ${a.dt.toFixed(1)}s`);
    speak(`${a.id.slice(0, 8)} ended: ${reason}. No save. No reload.`, 3800);
    corpse = { x: a.x, y: a.y - 40, z: a.z || 0, vy: -120, rot: 0, face: a.face, yaw: a.yaw };
    a = null; window.__scion = null; el.classList.add('gone'); clearPeck();
    if (link.mode === 'agent') return;   // the next being is the agent's next life (linkTick births it)
    // the next being: a new id from the kernel (holy RNG), born once someone is here to see it
    const next = () => (window.MORTAL ? window.MORTAL.newBeing('dove') : Promise.resolve(null)).then(id => { if (!a) birth(id); });
    const wait = () => gateOpen() ? setTimeout(next, 3000) : setTimeout(wait, 1000);
    setTimeout(wait, 1500);
  }
  window.MORTAL?.on('dove', (type, cause) => { if (type === 'ENDED' && a && link.mode !== 'agent') end(cause === 'energy_depleted' ? 'energy spent' : cause === 'lifespan_expired' ? 'its time ran out' : cause); });

  // Two takeoffs: relaxed (the slow first stage) and panic (straight up, frantic wings).
  function takeOff(target, why, panic) {
    if (a.mode === 'perch' && !panic && !(a.crouch < 0)) { if (!(a.crouch > 0)) { a.crouch = a.crouch0 = rand(0.17, 0.26); a.wingT = 0; } a.pendTake = [target, why]; return; }   // first a crouch and the first downstroke (perch tick), then the push-off; asked again mid-crouch (contact.js nudges it every frame): the same crouch, never restarted (restarting it froze the bird squashed, wings half open)
    a.crouch = 0;
    if (a.mode === 'perch' && !target?.spot) { a.avoidS = a.spot; a.avoidUntil = performance.now() + 3500; }
    const launchG = a.mode === 'perch' ? gapTo(a.x, a.y - CFG.size * 0.5, bodyR(), rideHost()) : null;
    if (a.mode === 'perch') { a.vy = panic ? -330 : -170; const tx = target?.spot ? target.spot.x : mouse ? mouse.x : a.x + a.face; a.vx = (Math.sign(tx - a.x) || a.face) * 80; a.y -= R.bodyAbove; }
    if (launchG && launchG.d < 90) { a.vx = (Math.sign(launchG.nx) || a.face) * 110; a.vy = Math.min(a.vy, -230); }   // never launch through someone: off and away from the nearest body
    if (a.mode === 'perch') { a.vz = 160; a.toT = panic ? 0.2 : 0.7; a.view = a.yaw; a.flyB = a.crouch0 ? -0.12 : -0.05; a.phase = Math.floor(a.phase || 0) + 0.3; if (panic) { a.panic = 1.2; speak('!!', 700); } }
    a.mode = 'fly'; a.flyFor = 0; a.psi = null; a.aeroAt = null; a.fin = null; a.aimO = null; a.target = target; a.spot = null; a.walk = null; a.d0 = null; a.seq = null; a.sleepT = a.stretchT = a.shakeT = 0; clearPeck();
    a.arc = target?.spot ? rand(-160, CFG.arcZ) : CFG.arcZ; a.bend = (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 1);
    if (why) emit('ACTION', why);
  }
  function landOn(sp) {
    const pos = spotPos(sp); if (!pos) return;
    a.settle = null; a.yAdj = 0; a.yWant = null; a.landT = 0; a.landK = clamp(Math.hypot(a.vx, a.vy) / 160, 0.4, 1);   // touchdown: the approach put its feet on the spot; the impact is a squash through the legs (feet locked), never a bounce of the whole bird through the letter
    a.mode = 'perch'; a.spot = sp; a.x = pos.x; a.y = pos.y; a.resizedAt = 0; if (!a.threat || performance.now() - a.threat.at > 3000) a.plan = Math.max(a.plan, rand(3.5, 8));
    a.vx = a.vy = 0; a.glideWant = 0; a.idle = rand(0.8, 2); perchedAt.set(sp.s, performance.now()); a.perchSince = performance.now(); a.dwell = rand(10, 24);   // landed: it settles in (plan >= 3.5-8 s) before choosing the next thing (it used to launch a lap 0.1 s after touchdown)
    a.perchInfo = { kind: sp.s.kind, fs: sp.s.el && sp.s.el.nodeType === 1 ? parseFloat(getComputedStyle(sp.s.el).fontSize) : null, z: sp.z || 0 };
    window.MORTAL?.signal?.('dove', 'LANDED', { x: a.x, y: a.y });   // Hugo's cue
    if (sp.s.kind === 'hugo') { rodeHugo = performance.now(); if (sp.s.who === 'void') { emit('PAGE', 'perched on the Void mascot'); return; } emit('PAGE', 'perched on Hugo'); REL.ev('dove', 'landedNear', 'hugo', 0.1, { ride: 1 }); return; }
    // It has weight: whatever it lands on gives a little.
    const host = sp.s.kind === 'card' ? sp.s.el : sp.s.el.closest('h1,h2,h3,p,li,td') || sp.s.el;
    const dip = (3 * CFG.size / 82).toFixed(2); host.animate({ translate: ['0 0', `0 ${dip}px`, '0 0'] }, { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });   // scaled to the bird's weight (a flat 3 px dip of the letter put its feet off the ink mask and it took off again)
    const title = headingOf(sp.s);
    emit('PAGE', `perched on ${sp.s.kind}${title ? ` · "${title.slice(0, 22)}"` : ''}`);
    if (title && !a.seen.has(title) && performance.now() - a.spoke > 5000) {
      a.seen.add(title); a.spoke = performance.now();
      const hit = link.mode !== 'agent' && THOUGHTS.find(([re]) => re.test(title));
      if (hit) speak(pick(hit[1]), 4800);
    }
  }

  // ---------- carrying out the mind's intents ----------
  function spotOn(title) {
    const h = headings().find(h => titleOf(h) === title); if (!h) return null;
    const r = h.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 20) return null;   // not on screen
    const sp = landingNear(r.left + scrollX + Math.min(r.width, 320) * rand(0.25, 0.9), r.top + scrollY);
    if (sp) sp.label = title;
    return sp;
  }
  let rodeHugo = -1e9;   // when it last rode a head (Hugo's or the mascot's): a chosen ride at most once a minute (landing on one by contact is not a choice)
  function act(it) {
    if (!a) return;
    // A dove mostly sits: once down it stays 10-24 s (its own dwell) before it chooses to fly anywhere; a scare still sends it at once.
    // Moves on its perch (a hop along, steps) are not flights. The kernel is told "not now" and picks something it can do here.
    if (a.mode === 'perch' && it.do !== 'startle' && it.do !== 'hop_along' && DOVE_MOVES.has(it.do) && performance.now() - (a.perchSince || 0) < (a.dwell || 12) * 1000) { window.MORTAL?.ended?.('dove', false); a.plan = 0.6; return; }
    a.relRun = 0;
    const p = it.p || { speed: 1, amp: 1, durK: 1, side: a.face || 1, before: 0, after: 0 }, now = performance.now();   // this execution's speed, size, side, length (the kernel's vary())
    a.intent = it; a.plan = it.minT || rand(...CFG.think);   // the action's own minimum time; the agent's intents keep its pace
    if (a.sleepT > 0 && it.do !== 'sleep') { a.sleepT = 0; a.shakeT = 0.35; a.shakeA = 5; }   // woken: a shake first
    if (it.do !== 'startle') a.returnTo = null;
    emit(it.source === 'llm' ? 'MIND' : 'REFLEX', `${it.do.replace('_', ' ')}${it.target ? ' "' + it.target.slice(0, 20) + '"' : ''}${it.why ? ' · ' + it.why : ''}`);
    if (it.say) { speak(it.say, 2600 + it.say.length * 45); a.spoke = performance.now(); }
    const go = (sp, why) => sp && takeOff({ spot: sp, label: sp.label }, why);
    const cant = () => { window.MORTAL?.ended?.('dove', false); a.plan = 0.5; };   // not here, not now: the kernel picks again
    switch (it.do) {
      // ---- patch 5: the rest of its repertoire ----
      case 'hop_letter': { const sp = nearPerch(a.x + p.side * (60 + 140 * p.amp), a.y + rand(-30, 30), 260); if (sp) go(sp, 'a hop'); else cant(); break; }
      case 'hop_along': if (a.mode === 'perch') { a.jump = 0.3; a.wingT = 0.16; a.walk = { to: a.x + p.side * (40 + 60 * p.amp) * (CFG.size / 82 + 0.4), k: 1.3 * p.speed }; } else cant(); break;   // one wing-flick, folded again before it lands
      case 'glide_card': { const sp = cardBelow(p.side); if (sp) { go(sp, 'a glide down'); a.glideWant = 1; } else cant(); break; }
      case 'lap': takeOff({ circle: circleOf(scrollX + innerWidth / 2, scrollY + innerHeight * 0.5, Math.min(innerWidth, innerHeight) * (0.2 + 0.12 * p.amp), p.side, now + (2.5 + 3 * p.durK) * 1000, 'view', false, p.speed) }, 'a lap of the page'); break;
      case 'circle_cursor': if (mouse) takeOff({ circle: circleOf(mouse.x, mouse.y, 80 + 70 * p.amp, p.side, now + (2.5 + 2.5 * p.durK) * 1000, 'cursor', false, p.speed) }, 'round the visitor'); else cant(); break;
      case 'startle': {   // a scare: off at once (no crouch), 1.5-3.5 bodies away on the far side of it and never under the hand, back to this perch 4-10 s later
        const T = a.threat || it.x || mouse, away = T ? Math.sign(a.x - T.x) || p.side : p.side, from = a.mode === 'perch' ? a.spot : null;
        let best = null; for (const [tx, ty] of [[a.x + away * Math.max(90, CFG.size * (1.5 + 2 * p.amp)), a.y - rand(20, 90)], [a.x + away * 220, a.y - 140], [a.x - away * 260, a.y - 120]]) {
          const sp = landingNear(tx, ty, from); if (sp && (!T || Math.hypot(sp.x - T.x, sp.y - T.y) > 70)) { best = sp; break; } }
        if (!best) { cant(); break; }
        a.wary = now + 3000; takeOff({ spot: best, label: 'away' }, 'startled', true); if (from && from.s.kind !== 'hugo') a.returnTo = { spot: from, at: now + (4 + 6 * p.durK) * 1000 }; break; }
      case 'follow_hugo': { const h = window.__hugo; if (hugoPlaced()) { go(landingNear(h.x + p.side * (50 + 110 * p.amp), h.y, null, true) || hugoFloorSpot(h, h.x + p.side * 90), 'to Hugo'); REL.ev('dove', 'approach', 'hugo', 0.1); } else cant(); break; }
      case 'perch_hugo_head': { const v = mascotNear(), who = it.target === 'void' ? (v ? 'void' : null) : it.target === 'hugo' ? (hugoPlaced() ? 'hugo' : null)   // the head asked for (the mind, Hugo's offer), else the nearer standing one
          : v && (!hugoPlaced() || v.dist < Math.hypot(window.__hugo.x - a.x, window.__hugo.y - a.y)) ? 'void' : hugoPlaced() ? 'hugo' : null;
        if (who && now - rodeHugo > 60000) { rodeHugo = now; takeOff({ spot: { s: { kind: 'hugo', where: 'head', who }, dx: 0 }, label: who === 'void' ? 'the mascot' : 'Hugo' }, who === 'void' ? 'onto the Void mascot' : 'onto Hugo'); } else cant(); break; }
      case 'look_around': a.seq = [{ head: p.side > 0 ? 'turnA' : 'turnB', gaze: 2, t: 0.7 * p.durK }, { head: 'look', gaze: 6, t: 0.5 }, { head: p.side > 0 ? 'turnB' : 'turnA', gaze: 3, t: 0.8 * p.durK }, { head: 'tilt', gaze: 1, t: 0.6 }]; break;
      case 'head_tilt': { const T = it.x || mouse; if (T && Math.abs(T.x - a.x) > 12) a.wantFace = Math.sign(T.x - a.x); a.seq = [{ head: 'tilt', gaze: 5, t: 1.1 * p.durK }, { head: 'look', gaze: 6, t: 0.5 }]; break; }
      case 'head_bob': a.bobT = 0.9 + 0.8 * p.durK; break;
      case 'shake': a.shakeT = 0.45 + 0.35 * p.durK; a.shakeA = 5 + 5 * p.amp; break;
      case 'ruffle': puff(1.4 * p.durK); setTimeout(() => { if (a && a.mode === 'perch') { a.shakeT = 0.4; a.shakeA = 6; } }, 1200 * p.durK); break;
      case 'stretch_wing': a.stretchT = 0.26 + 0.1 * p.durK; a.stretchPh = 0.28 + 0.17 * p.amp; break;
      case 'sleep': a.sleepT = 8 + 8 * p.durK; a.restT = a.sleepT; break;
      case 'visit': { if (it.target) a.seen.add(it.target); const sp = spotOn(it.target); if (sp) go(sp, null); else window.MORTAL?.done('dove'); break; }
      case 'eat': if ((REL.foods || []).some(f => f.st !== 'gone')) a.eatWish = performance.now() + 15000; else cant(); break;   // no food on the page: nothing to eat (never a peck at air)   // the agent asked to eat: food wins its next beat even outside a meal
      case 'explore': go(landingNear(scrollX + rand(80, innerWidth - 80), scrollY + rand(160, innerHeight - 60), a.spot), null); break;
      case 'approach_visitor':
        if (!mouse) { cant(); break; }   // no visitor's hand on the page: nobody to go to
        if (performance.now() < (a.wary || 0)) { a.watchT = rand(2, 4); break; }   // still wary of you
        if (mouse && Math.hypot(mouse.x - a.x, mouse.y - a.y) > 160) takeOff({ follow: true, label: 'the visitor' }, null);
        else if (mouse) go(landingNear(mouse.x + rand(-220, 220), mouse.y + rand(-140, 100), a.spot), null);   // already close: a new spot near them
        a.watchT = 5; break;
      case 'visit_hugo': { const h = window.__hugo;   // the mind asked for it outside a moment with him (inside one it is only a bias)
        if (h && h.floor) { go(landingNear(h.x + (Math.random() < 0.5 ? -1 : 1) * rand(40, 160), h.y), 'to Hugo'); REL.ev('dove', 'approach', 'hugo', 0.1); } else cant(); break; }
      case 'hide': go(seamNear(scrollX + rand(80, innerWidth - 80), scrollY + rand(160, innerHeight - 60)), 'behind the page'); break;
      case 'rest': a.restT = (5 + 5 * p.durK); break;
      case 'coo': if (a.mode === 'perch') { a.displayT = 2 + p.durK; speak('Rrroo-coo'); } else cant(); break;   // the bow-coo: puffed, bowing, turning back and forth
      case 'approach': { const v = it.target === 'void' && window.CONTACT?.get('void'), h = window.__hugo;   // the mind's "go near X"
        if (it.target === 'visitor') return act({ ...it, do: 'approach_visitor' });
        if (v) go(landingNear(v.x + (Math.random() < 0.5 ? -1 : 1) * rand(40, 120), v.y), 'to the mascot');
        else if (it.target !== 'void' && h && h.floor) { go(landingNear(h.x + (Math.random() < 0.5 ? -1 : 1) * rand(40, 140), h.y), 'to Hugo'); REL.ev('dove', 'approach', 'hugo', 0.1); } else cant(); break; }
      case 'preen': if (a.mode === 'perch') a.preenT = (1.6 + 1.2 * p.durK) * p.amp; else cant(); break;
      case 'peck': if (a.mode === 'perch' && a.spot.s.range) { a.peckT = 0.9; setTimeout(() => a && a.mode === 'perch' && peckWord(), 450); } else cant(); break;   // a peck needs a word under its beak
      case 'watch_visitor': a.watchT = 2.5 + 3 * p.durK; break;
    }
    if (a.intent === it && !it.p && window.MORTAL?.mark) window.MORTAL.mark('dove', 'mind:' + it.do, 'mind');   // the agent's own intents (BODY_INTENT) go on the record too
  }
  // Its own life (no agent connected): drives -> goals -> actions, scored by the Mortal Agent kernel. Moves it chooses for
  // itself (a new section, a place it read about, the visitor, a new perch) wait for the frame's pressure (>= .45); below it
  // it stays where it is and rests, preens or watches. null: nothing new (it carries on with what it is doing).
  // Its own life (patch 5): a repertoire the Mortal Agent kernel picks from with memory (no behaviour twice within 90 s, no category
  // twice within 25 s, a novelty bonus, this visitor's persona, commitment to what it started, interrupts it noticed), each execution
  // with its own speed, size, side and pauses. Flights come in kinds (fly, hop, glide, soar, social, flee, hugo), so a bird that is in
  // the air half its time never takes the same flight twice running. Ids are act()'s cases; dur: s before the kernel's variance.
  const DOVE_REP = [
    { id: 'visit', cat: 'fly', dur: 6, move: 1, u: c => (c.fresh ? 0.35 + 0.65 * c.mo.c : 0) },
    { id: 'explore', cat: 'fly', dur: 5, move: 1, u: c => 0.25 + 0.5 * Math.min(1, c.perched / 25) },
    { id: 'hide', cat: 'fly', dur: 6, move: 1, words: ['~rain', '~snow', '~storm', '~cold', 'crevice', 'shelter'], u: c => (c.back ? 0.15 + 0.5 * c.mo.c : 0) },
    { id: 'hop_letter', cat: 'hop', dur: 2.5, move: 1, perch: 1, words: ['ledge', 'cliff'], u: c => 0.3 + 0.2 * c.mo.c },
    { id: 'hop_along', cat: 'hop', dur: 2.5, move: 1, perch: 1, words: ['ledge', 'cliff'], u: c => (c.room ? 0.3 : 0) },
    { id: 'glide_card', cat: 'glide', dur: 5, move: 1, u: c => (c.cardBelow ? 0.35 + 0.3 * c.mo.c : 0) },
    { id: 'lap', cat: 'soar', dur: 7, move: 1, avoid: ['~rain', '~storm', '~snow'], u: c => 0.2 + 0.4 * (c.n.energy > 0.5 ? 1 : 0) + 0.2 * c.mo.e },
    { id: 'circle_cursor', cat: 'social', dur: 8, move: 1, u: c => (c.mouse && !c.wary ? 0.25 + 0.5 * c.mo.s : 0), on: ['cursor_slow'] },
    { id: 'approach_visitor', cat: 'social', dur: 5, move: 1, u: c => (c.mouse && !c.wary ? 0.2 + 0.5 * c.mo.s : 0), on: ['tap'] },
    { id: 'startle', cat: 'flee', dur: 9, move: 1, words: ['predator', 'falcon', 'hawk'], u: c => (c.threat ? 0.9 : 0), on: ['tap_near', 'cursor_fast', 'body_fast'] },
    { id: 'follow_hugo', cat: 'hugo', dur: 6, move: 1, u: c => (c.hugo && c.hugo.dist > 140 ? 0.25 + 0.45 * c.mo.s : 0), on: ['hugo_ready'] },
    { id: 'perch_hugo_head', cat: 'hugo', dur: 12, move: 1, u: c => (((c.hugo && c.hugo.still) || c.mascot) && performance.now() - rodeHugo > 60000 ? 0.3 + 0.3 * c.mo.s : 0) },
    { id: 'watch_visitor', cat: 'look', dur: 3.5, perch: 1, u: c => (c.mouse ? 0.2 + 0.4 * (c.still > 4 ? 1 : 0) : 0), on: ['tap', 'scroll_stop'] },
    { id: 'look_around', cat: 'look', dur: 3, perch: 1, u: 0.3, on: ['scroll_stop', 'tab_back'] },
    { id: 'head_tilt', cat: 'look', dur: 1.8, perch: 1, u: c => 0.15 + 0.3 * (c.mouse ? 1 : 0), on: ['cursor_slow', 'hugo_near'] },
    { id: 'head_bob', cat: 'fidget', dur: 1.6, perch: 1, words: ['bob'], u: 0.2, on: ['scroll_start'] },
    { id: 'peck', cat: 'fidget', dur: 2, perch: 1, words: ['seed', 'grain', 'granivor', 'forag'], u: c => (c.onText ? 0.4 : 0) },
    { id: 'shake', cat: 'fidget', dur: 1.2, perch: 1, u: 0.2, on: ['tab_back'] },
    { id: 'ruffle', cat: 'fidget', dur: 2.5, perch: 1, u: c => 0.15 + 0.3 * c.fatigue },
    { id: 'stretch_wing', cat: 'rest', dur: 2.2, perch: 1, words: ['~sunny', '~warm', '~bask'], u: c => 0.2 + 0.3 * c.fatigue, on: ['tab_back'] },
    { id: 'preen', cat: 'rest', dur: 3, perch: 1, words: ['preen', 'feather'], u: 0.3 },
    { id: 'rest', cat: 'rest', dur: 7, perch: 1, words: ['~night', '~dusk', 'roost'], u: c => 0.1 + 0.6 * c.fatigue + 0.3 * c.env.sleepy },
    { id: 'sleep', cat: 'rest', dur: 12, perch: 1, words: ['~night'], u: c => (c.quiet ? 0.1 + 0.6 * c.fatigue + 0.5 * c.env.sleepy : 0) },
  ].map(d => (d.perch ? { ...d, u: (c, e) => (c.flying ? 0 : typeof d.u === 'function' ? d.u(c, e) : d.u) } : d));   // perch moves are for a perched bird
  const DOVE_DUR = Object.fromEntries(DOVE_REP.map(d => [d.id, d.dur]));
  const DOVE_MOVES = new Set(DOVE_REP.filter(r => r.move).map(r => r.id).concat(['approach', 'visit_hugo']));   // its own flights (act() holds them back during the dwell)
  if (window.MORTAL && window.MORTAL.repertoire) window.MORTAL.ready.then(() => window.MORTAL.repertoire('dove', DOVE_REP));
  let hugoNearWas = false;
  const mascotNear = () => { const v = window.CONTACT?.get('void'); return v && !v.held && !v.air && Math.abs(v.vx || 0) < 5 && v.y > scrollY + 60 && v.y < scrollY + innerHeight + 10 ? { dist: Math.hypot(v.x - a.x, v.y - a.y) } : null; };   // the Void mascot standing in view
  function decide() {
    const M = window.MORTAL; if (!M || !M.next) return null;
    const n = REL.needs('dove'), mo = M.mot('dove'), g = M.goal('dove'), h = window.__hugo, now = performance.now();
    const gT = g && g.title && spotOn(g.title) ? g.title : null;   // something new from its maker (the kernel's idle curiosity), when it is on screen
    const fresh = gT || M.unvisitedInView('dove').find(t => headings().some(x => titleOf(x) === t)) || null;
    if (a.mode === 'perch') a.perchSince ??= now;   // its first perch (placed, not landed) counts from now
    const onP = a.mode === 'perch' && a.spot && a.spot.s.kind !== 'hugo', pr = onP ? spotPos(a.spot) : null;
    const hugo = hugoPlaced() ? { dist: Math.hypot(h.x - a.x, h.y - a.y), still: !h.air && h.mode !== 'climb' && Math.abs(h.vx || 0) < 5 } : null;
    const hn = !!hugo && hugo.dist < 140; if (hn && !hugoNearWas) noticeD('hugo_near'); hugoNearWas = hn;
    if (a.threat && now - a.threat.at > 2500) a.threat = null;
    const ctx = { fresh, mo, n, env: M.env, fatigue: M.fatigue(n.energy), perched: onP ? (now - a.perchSince) / 1000 : 0, flying: a.mode !== 'perch', onText: !!(onP && a.spot.s.range),
      room: !!(pr && pr.r.width > 160), mouse: !!(mouse && gateOpen()), still: stillFor(), wary: a.wary > now, quiet: !mouse || stillFor() > 8, threat: !!a.threat,
      back: !!window.DEPTH?.at(a.y).lanes.includes(-1), cardBelow: !!cardBelow(), hugo, mascot: mascotNear() };
    const o = M.next('dove', ctx); if (!o) return null;
    if (gT && o.id === 'visit') M.goalDone('dove', g.id);
    return { do: o.id, target: o.id === 'visit' ? fresh : undefined, why: o.reason, source: 'reflex', p: o.p, x: o.x, say: (o.belief && M.line('dove', o.belief)) || undefined, minT: o.p.before + (DOVE_DUR[o.id] || 3) * o.p.durK + o.p.after };
  }

  // Pecking: light up the word under the beak (CSS Custom Highlight, no DOM changes).
  let peckHL = null;
  function clearPeck() { if (peckHL && window.CSS && CSS.highlights) CSS.highlights.delete('scion'); peckHL = null; }
  function peckWord() {
    a.peckT = 0.9;
    REL.ev('dove', 'forage', null, 0.05);   // a word is not a meal: eating is the food loop
    const sp = a.spot; if (sp.s.el && parseFloat(getComputedStyle(sp.s.el).fontSize) > 30) return;   // a headline is not a word to mark: the whole name lit up blue on white (owner 12-24)
    if (!sp.s.range || !(window.CSS && CSS.highlights && window.Highlight)) return;
    const bx = a.x + a.face * 22 - scrollX, by = a.y + 6 - scrollY;
    let cp = document.caretRangeFromPoint?.(bx, by);
    if (!cp && document.caretPositionFromPoint) {
      const q = document.caretPositionFromPoint(bx, by);
      if (q) { cp = document.createRange(); cp.setStart(q.offsetNode, q.offset); }
    }
    if (!cp || cp.startContainer.nodeType !== 3) return;
    const t = cp.startContainer.textContent; let i = cp.startOffset, j = i;
    while (i > 0 && /\S/.test(t[i - 1])) i--; while (j < t.length && /\S/.test(t[j])) j++;
    if (j <= i) return;
    const r = document.createRange(); r.setStart(cp.startContainer, i); r.setEnd(cp.startContainer, j);
    CSS.highlights.set('scion', peckHL = new Highlight(r));
    setTimeout(clearPeck, 1100);
  }

  // ---------- living with Hugo: REL gives an order (an exchange), this body carries it out with what it already has ----------
  const puff = s => { a.puffT = Math.max(a.puffT || 0, s); };
  const gazeOn = h => !!h && Math.sign(h.look || 0) === Math.sign(a.x - h.x) && Math.abs(h.look || 0) > 0.3 && h.gestName !== 'turnaway';
  const relBusy = () => !!a.rel && (!a.rel.fin || (!!REL.phase && REL.phase.stage !== 'resolve'));   // an order under way, or any order mid-moment
  const hugoHand = () => { const h = window.__hugo; if (!h) return null; const p = h.hand || { x: h.x + (h.dir || 1) * 22, y: h.y - (h.headH || 150) * 0.55 }; return { x: p.x, y: p.y - 10 }; };
  function clapFlight() {   // a display flight: up off the perch with loud wingclaps and back down on the same spot
    if (a.mode !== 'perch') return;
    const sp = a.spot; a.clapT = 0.6; takeOff({ spot: sp }, 'clap-flight'); REL.ev('dove', 'display', 'hugo', 0.3, { clap: 1 });
  }
  function doveDo(o) {
    const h = window.__hugo; if (!h || !a) return;
    const R0 = a.rel = { ...o, since: 0, hold: o.dur || 3, face: 0, rx: String(o.id).startsWith('rx') };
    const side = Math.sign(a.x - h.x) || 1, dist = Math.hypot(a.x - h.x, a.y - h.y);
    const onFloorAt = y => a.mode === 'perch' && a.spot.s.kind !== 'hugo' && Math.abs(a.y - y) < 12;
    const fly = (x, y, why, panic) => {
      let sp = landingNear(x, y, null, true); const H = window.__hugo;
      if (H && Math.abs(y - H.y) < 2 && (!sp || Math.abs(sp.y - H.y) > 12)) sp = hugoFloorSpot(H, x) || sp;   // beside him means on his ledge
      if (sp) takeOff({ spot: sp, label: sp.label }, why, panic); return !!sp; };
    const toward = (x, y, k) => { if (onFloorAt(y) && Math.abs(a.x - x) < 260) a.walk = { to: x, k }; else if (Math.abs(a.x - x) > 14 || Math.abs(a.y - y) > 12) fly(x, y, null); };
    const flyFood = it => {   // land on the very ledge the food settled on, on the far side of it from Hugo (never into him)
      const H = window.__hugo, far = H ? Math.sign(it.x - H.x) || 1 : 1, x = it.x + far * CFG.size * 0.5;
      const sp = (it.ledge && it.ledge.el && floorSpot({ ...it.ledge, y: it.y }, x)) || landingNear(x, it.y, null, true);
      if (sp && Math.hypot(sp.x - a.x, sp.y - a.y) > 6) takeOff({ spot: sp, label: 'the food' }, null);
      else if (Math.abs(it.y - a.y) < 14) a.walk = { to: it.x - (Math.sign(it.x - a.x) || 1) * CFG.size * 0.45 };
    };
    const beside = (gap, k) => { const H = window.__hugo; if (H) toward(H.x + (Math.sign(a.x - H.x) || 1) * Math.max(20, gap), H.y, k); };   // on its own side of him
    emit('HUGO', `${o.do}${o.rung > 1 ? ' · rung ' + o.rung : ''}${o.why && !R0.rx ? ' · ' + o.why : ''}`); window.MORTAL?.mark?.('dove', 'rel:' + o.do, 'bond');
    switch (o.do) {
      case 'land_beside': beside(o.gap, o.slow ? 0.6 : 1); R0.face = 1; R0.hold = 1.5; if (o.rest) { R0.hold = 12; R0.arrive = () => { a.restT = o.dur || 12; }; } break;
      case 'follow_hugo': beside(o.gap); R0.face = 1; R0.hold = 10;
        R0.step = now => { const H = window.__hugo; if (H && a.mode === 'perch' && !a.walk && now > (R0.reAt || 0) && Math.abs(H.x - a.x) > 200) { R0.reAt = now + 6000; beside(o.gap); } }; break;
      case 'inspect': R0.face = 1;   // a few steps toward him, head tilted, then a step back
        R0.hold = 1.8;
        if (onFloorAt(h.y) && dist < 400) { a.walk = { to: a.x - side * 20 }; R0.arrive = () => { a.head = 'tilt'; a.idle = 1.4; setTimeout(() => a && a.mode === 'perch' && !a.walk && (a.walk = { to: a.x + side * 10 }), 1200); }; }
        else beside(120);
        break;
      case 'offer': beside(o.gap || 40); R0.face = 1; R0.hold = 1.2; R0.arrive = () => { a.peckT = 0.9; }; break;   // a head-down bow beside him
      case 'preen_beside': case 'comfort': beside(o.gap || 25); R0.face = 1; R0.hold = o.dur || 4; R0.arrive = () => { a.preenT = Math.min(3, R0.hold); }; break;
      case 'steal': case 'take': case 'scrounge': {   // food: a thief waits off to the side until he looks away; a taker walks up and eats
        const it0 = o.food != null ? REL.food(o.food) : null;
        if (!it0) { R0.face = 1; R0.hold = 2; toward(o.x, o.y); break; }   // scrounging: just goes for his feet
        R0.hold = 1.5; R0.busy = true; R0.food = it0.id; R0.tries = 0; R0.st = o.do === 'steal' && dist < 260 ? 'wait' : 'go';
        const done = () => { R0.busy = false; R0.st = 'done'; a.head = 'look'; };   // over: it stays where it is (no flying off)
        if (R0.st === 'wait') toward(o.x + side * 90, o.y); else flyFood(it0);
        R0.step = now => {
          if (a.mode !== 'perch' || a.walk || R0.st === 'done') return;
          const it = REL.food(R0.food), H = window.__hugo, looking = gazeOn(H), away = H ? Math.sign(a.x - H.x) || 1 : a.face;
          if (!it || it.st === 'held') return done();
          if (R0.st === 'wait') { a.watchHugo = 0.3; if (!looking) { R0.st = 'go'; flyFood(it); } return; }
          const near = Math.abs(it.x - a.x) < CFG.size * 0.9 && Math.abs(it.y - a.y) < 14;   // its perch on a line of text sits a few px above Hugo's floor on the same line   // eat radius scales with the body; same ledge only
          if (R0.st === 'go') {
            if (near) { R0.st = 'eat'; R0.pecks = 2 + ((Math.random() * 4) | 0); R0.nextAt = now + 220; return; }
            if (++R0.tries > 3) { REL.foodBlock('dove', it.id, 20); emit('ACTION', 'gave up on the crumb'); return done(); }   // the old one-try lock, fixed: up to three goes, then let it be
            if (Math.abs(it.y - a.y) < 14 && Math.abs(it.x - a.x) < 260) { const dir = Math.sign(it.x - a.x) || a.face; a.walk = { to: it.x - dir * CFG.size * 0.45 }; }
            else flyFood(it);
            return;
          }
          if (!near) { R0.st = 'go'; return; }
          if (o.do === 'steal' && looking && H && Math.hypot(H.x - a.x, H.y - a.y) < 220) { done(); fly(a.x + away * rand(220, 360), a.y - rand(40, 160), 'caught looking'); return; }
          if (now < R0.nextAt) return;
          const E = REL.eat('dove');
          if (!(E && E.item && E.item.id === it.id) && !(a.eatWish > now)) return done();   // full: the meal is over (or something better is on offer)
          if (it.x !== a.x) a.wantFace = Math.sign(it.x - a.x);   // beak toward it
          if (R0.pecks > 0) {   // pecking at ~3.5 Hz: the head goes down, and each peck is the bite that breaks the crumb
            R0.pecks--; a.peckT = 0.22; R0.nextAt = now + 285;
            setTimeout(() => { if (a && a.rel === R0) REL.bite('dove', it.id, 0.06); }, 110);
          } else {   // head up and a look round between bouts; longer with Hugo close
            const hn = H && Math.hypot(H.x - a.x, H.y - a.y) < 220; a.head = 'look'; if (hn) a.watchHugo = 1.2;
            R0.pecks = 2 + ((Math.random() * 4) | 0); R0.nextAt = now + (hn ? 1500 : 500 + Math.random() * 1000);
            if (o.do === 'steal') { done(); fly(a.x + away * rand(220, 360), a.y - rand(40, 160), 'off with it'); }
          }
        };
        break;
      }
      case 'hop': case 'hop_back': R0.face = 1; R0.hold = 1.2;   // play signals: a hop with a flash of wings (and a step back and a bob)
        if (a.mode === 'perch') { a.jump = 0.45; a.wingT = 0.5; if (o.do === 'hop_back') { a.walk = { to: a.x + side * 30 }; a.bobT = 1.2; } }
        break;
      case 'chase': R0.face = 1; R0.hold = 6;   // hop-follow him along his floor
        R0.step = now => { const H = window.__hugo; if (!H || H.air || a.mode !== 'perch' || now < (R0.reAt || 0)) return; R0.reAt = now + 700;
          if (onFloorAt(H.y)) a.walk = { to: H.x + (Math.sign(a.x - H.x) || 1) * 40, k: 1.6 }; else beside(60); };
        break;
      case 'keepaway': {   // play: on his floor and close, a skip along it out of his reach; otherwise (or if the skip goes nowhere) a short flight
        R0.hold = 1; const x = o.x != null ? o.x : a.x + side * rand(90, 170), x0 = a.x;
        if (onFloorAt(h.y) && Math.abs(a.x - h.x) < 200) {
          a.walk = { to: x, k: 1.8 }; a.jump = 0.3; a.wingT = 0.3;
          R0.step = () => { if (!R0.chk && a.mode === 'perch' && !a.walk) { R0.chk = 1; if (Math.abs(a.x - x0) < 20) fly(x, a.y, 'keep-away'); } };
        } else fly(x, a.y, 'keep-away');
        break;
      }
      case 'creep': R0.face = 1; R0.hold = 5;   // ambush: down on his floor, then slow steps toward his feet
        R0.step = now => { const H = window.__hugo; if (!H || a.mode !== 'perch' || now < (R0.reAt || 0)) return; R0.reAt = now + 1000;
          if (onFloorAt(H.y)) { const x = H.x + (Math.sign(a.x - H.x) || 1) * 40; if (Math.abs(x - a.x) > 6) a.walk = { to: x, k: 0.4 }; } else if (!R0.flew) { R0.flew = 1; beside(80); } };
        break;
      case 'peck_hugo': {   // the ladder: puff, wing flick, shin pecks, wing slap (play keeps it to foot-taps)
        const r = o.rung || 1, play = REL.phase?.frame === 'play'; R0.face = 1; R0.hold = 1.5;
        if (r <= 2 && !play) { if (dist > 160) beside(70); R0.arrive = () => { puff(3); if (r === 2) { a.jump = 0.3; a.wingT = 0.35; } a.watchHugo = 2; }; }
        else {   // after his feet (he may be walking off), then one peck or slap; gives up after 6 s
          R0.busy = true; const t0 = performance.now();
          R0.step = now => {
            if (R0.done1 || a.mode !== 'perch' || a.walk) return;
            const H = window.__hugo;
            if (!H || now - t0 > 6000) { R0.busy = false; R0.done1 = 1; return; }
            if (Math.abs(a.x - H.x) > 40 || Math.abs(a.y - H.y) > 14) { if (now > (R0.reAt || 0)) { R0.reAt = now + 800; beside(28); } return; }
            R0.done1 = 1; if (r >= 4) { a.jump = 0.45; a.wingT = 0.5; } else a.peckT = 0.9;
            setTimeout(() => { R0.busy = false; if (a && a.mode === 'perch') REL.ev('dove', 'peckApex', 'hugo', 0, { x: a.x, y: a.y, rung: r, slap: r >= 4 ? 1 : 0 }); }, 450);
          };
        }
        break;
      }
      case 'pass': {   // dive passes over his head (or at the visitor's hand when it protects him); contact only when REL allows it
        const P = { n: o.passes || 2, contact: !!o.contact, from: o.contactFrom ?? 99, done: 0, track: !o.cursor, leg: 'in', lastD: 1e9, legAt: performance.now(),
          x: o.cursor && mouse ? mouse.x : o.x, y: o.cursor && mouse ? mouse.y : o.y };
        takeOff({ pass: P, label: o.cursor ? 'the hand' : 'Hugo' }, o.cursor ? 'at the hand' : 'dive at Hugo'); R0.hold = 1; break;
      }
      case 'puff': puff(2.5); a.head = 'look'; a.watchHugo = 2; R0.hold = 2; break;
      case 'scold': R0.face = 1; R0.hold = 2; if (dist > 300) beside(180); R0.arrive = () => { speak(pick(['Krr!', '!!', 'Krrr.']), 900); puff(2); a.watchHugo = 2; }; break;
      case 'guard': puff(1.5); a.watchHugo = 3; R0.hold = 3; break;
      case 'displace': R0.hold = 4; toward(h.x, h.y); R0.end = (d, won) => { if (won && Math.random() < 0.4) clapFlight(); }; break;
      case 'flee': {
        R0.hold = 2;
        const tp = a.mode === 'fly' && a.target?.spot && spotPos(a.target.spot);
        if (tp && Math.hypot(tp.x - h.x, tp.y - h.y) > 250) break;   // already on its way somewhere well clear of him
        const away = Math.sign(a.x - h.x) || a.face, x = o.x != null ? o.x : a.x + away * rand(250, 400), why = o.panic ? 'bolted from Hugo' : 'away from Hugo';
        // flushed again and again: each flush within 12 s goes farther and off his ledge (it used to hop back onto the same heading every 1.2 s for 20 s)
        const nowF = performance.now(); a.fleeN = nowF - (a.fleeAt || -1e9) < 12000 ? (a.fleeN || 0) + 1 : 1; a.fleeAt = nowF;
        let best = null, bd = -1;   // away and up: of a few places, the one farthest from him
        const cands = [[x, a.y - rand(60, 220)], [x, a.y - 320], [a.x + away * 600, a.y]];
        if (a.fleeN > 1) for (let i = 0; i < 6; i++) cands.push([scrollX + rand(60, innerWidth - 60), scrollY + rand(navB() + 80, innerHeight - 40)]);
        for (const [tx, ty] of cands) {
          const sp = landingNear(tx, ty, a.spot); if (!sp) continue;
          const dd = Math.hypot(sp.x - h.x, sp.y - h.y) - (a.fleeN > 1 && Math.abs(sp.y - h.y) < 30 ? 260 : 0); if (dd > bd) { bd = dd; best = sp; }
        }
        if (best) takeOff({ spot: best, label: best.label }, why, o.panic); else if (a.mode === 'perch') takeOff(null, why, o.panic);
        break;
      }
      case 'preen_away': R0.face = -1; R0.hold = o.dur || 2.5; if (a.mode === 'perch') a.preenT = R0.hold; break;
      case 'sulk': fly(o.x, a.y - rand(0, 120), 'sulking'); R0.face = -1; R0.hold = o.dur || 6; R0.arrive = () => { a.preenT = rand(2, 3); }; break;
      case 'bowCoo': R0.face = 1; R0.hold = 0.3; if (dist > 220) beside(100);
        R0.arrive = () => {   // busy through the display and any clap-flight; done once it has settled again
          const D = o.dur || 4; a.displayT = D; R0.busy = true; if (Math.random() < 0.4) speak('Coo.', 900);
          setTimeout(() => {   // the display may end in a clap-flight, likelier at the height of the moment and only if he is still near
            R0.busy = false;
            const H = window.__hugo; if (!a || a.rel !== R0 || a.mode !== 'perch' || a.held || !H || Math.hypot(a.x - H.x, a.y - H.y) > 260) return;
            if (Math.random() < (REL.phase?.stage === 'peak' ? 0.6 : 0.25)) clapFlight();
          }, D * 1000);
        };
        break;
      case 'mimic': R0.face = 1; R0.hold = o.dur || 2;
        if (a.mode === 'perch') ({ bow: () => { a.peckT = 0.9; }, jump: () => { a.jump = 0.45; }, bowCoo: () => { a.displayT = 2; }, preen: () => { a.preenT = 1.5; }, wing: () => { a.wingT = 0.6; }, puff: () => puff(1.5) }[o.what] || (() => { a.bobT = 1.2; }))();
        break;
      case 'perch_on_hugo': takeOff({ spot: { s: { kind: 'hugo', where: o.where || 'head' }, dx: 0 }, label: 'Hugo' }, 'onto Hugo'); R0.hold = 50; break;
      case 'freeze': a.walk = null; a.restT = o.dur || 2; a.watchHugo = o.dur || 2; R0.hold = o.dur || 2;   // still, eyes on him; then the "seen you" bob
        setTimeout(() => { const H = window.__hugo; if (a && a.mode === 'perch' && !a.held && H && Math.hypot(a.x - H.x, a.y - H.y) < 500) { a.seenT = 1.5; REL.ev('dove', 'seenYou', 'hugo', 0.2); } }, (o.dur || 2) * 1000);
        break;
      case 'strike_back': R0.hold = 1; if (a.mode === 'perch') { a.peckT = 0.9; puff(1.5); a.watchHugo = 1; } speak('!', 500); break;   // REL fired the peck itself
      default: R0.hold = 1;
    }
  }
  // Once an order is under way: per-frame steps, an arrival hook when it settles, then a hold, then REL.done.
  function relCheck(now) {
    const R0 = a.rel; if (!R0 || R0.fin) return;
    if (R0.step) R0.step(now);
    if (R0.busy || a.rel !== R0) return;
    if (a.mode !== 'perch' || (a.walk && !(a.displayT > 0))) { R0.since = 0; return; }
    if (!R0.since) { R0.since = now; const f = R0.arrive; R0.arrive = null; if (f) f(); return; }
    if (now - R0.since < R0.hold * 1000) return;
    R0.fin = true;
    const h = window.__hugo, d = h ? Math.hypot(a.x - h.x, a.y - h.y) : 1e9, won = R0.do === 'displace' && !!h && Math.abs(h.x - a.x) > 50;
    REL.done('dove', R0.id, 'ok', { stayed: d < 300, won });
    if (R0.end) R0.end(d, won);
  }
  function relStep(now) {
    const B = REL.body('dove');
    if (B.hits !== a.hitsSeen) {   // struck: it jumps, and it is shaken (never more than that)
      a.hitsSeen = B.hits; const s = B.lastHit ? B.lastHit.sev : 0.3;
      a.stress = Math.min(1, (a.stress || 0) + 0.5 * s); a.jump = 0.45;
    }
    if (B.heldBy === 'hugo' && !a.held) {   // Hugo caught it: pinned in his hand for a moment
      a.held = true; a.heldBy = 'hugo'; a.temper = 1; a.flee = 0; takeOff({ hand: true }, 'caught by Hugo'); speak('!!', 700);
    } else if (a.heldBy === 'hugo' && B.heldBy !== 'hugo') {   // out of his hands: lifted free, thrown, or slapped its way out
      a.held = false; a.heldBy = null;
      const h = window.__hugo, away = h ? Math.sign(a.x - h.x) || a.face : a.face, st = a.stress || 0, R = B.release, fresh = R && REL.t - R.t < 2;
      if (fresh && R.kind === 'throw') {   // flung: it tumbles end over end, then catches the air and gets well away
        const dir = Math.sign(R.vx) || away; a.vx = R.vx; a.vy = R.vy; a.tumble = 0.45 + 0.5 * Math.min(1, Math.abs(R.vx) / 1000); a.tumbleDir = dir;
        a.panic = 1.6; a.stress = Math.min(1, st + 0.35); speak(pick(['!!', 'Hey!', 'Krr!']), 900);
        const sp = landingNear(a.x + dir * rand(320, 520), a.y - rand(60, 200)); a.target = sp ? { spot: sp } : null; emit('ACTION', 'thrown by Hugo');
      } else if (fresh && R.kind === 'lift') {   // lifted up out of his hands: it simply flies, nowhere far
        a.vx = R.vx; a.vy = R.vy; a.stress = st * 0.5; const sp = landingNear(a.x + away * rand(80, 200), a.y - rand(20, 120)); a.target = sp ? { spot: sp } : null; emit('ACTION', 'let go by Hugo');
      } else {
        a.vx = away * (240 + 260 * st); a.vy = -200 - 200 * st; if (st > 0.45) a.panic = 1.2;
        const sp = landingNear(a.x + away * (260 + 300 * st), a.y - 140); a.target = sp ? { spot: sp } : null;
        emit('ACTION', 'out of Hugo\'s hands');
      }
    }
    if (a.held && a.heldBy !== 'hugo') return;   // in the visitor's hand nothing else matters
    const r = REL.reflex('dove');
    if (r) { doveDo({ ...r, ex: r.do, id: r.id || 'rx' + now }); return; }   // REL already limits reflexes to one a second
    if (a.held || B.dazed > 0) return;   // dazed: no plans, only the reflex flight
    if (now > (a.relAt || 0)) {
      a.relAt = now + 750;
      // Food against everything else: REL.eat's score (hunger curve x the food's advert x fear x possession) against the
      // utility of what REL has it doing, the current one keeping a 1.3x commitment. No override: a full or frightened dove leaves it.
      const eating = !!a.rel && a.rel.food != null && !a.rel.fin, wish = a.eatWish > now;
      const E = !eating && a.mode === 'perch' && !(a.wary > now) ? REL.eat('dove') || (wish && REL.crumb ? { u: 1, item: REL.food(REL.crumb.id) } : null) : null;
      if (E && E.item && !E.held && (wish || E.u > Math.max(0.12, 1.3 * (a.rel && !a.rel.fin ? a.rel.u || 0 : 0)))) {
        const it = E.item; doveDo({ id: 'food' + it.id + '.' + Math.round(now), ex: 'food', do: E.steal ? 'steal' : 'take', food: it.id, x: it.x, y: it.y, why: 'food', u: E.u || 0.5 }); return;
      }
      if (!eating && !(a.rel && !a.rel.fin) && (a.relRun || 0) >= 3) { if (!(a.relHold > 0)) a.relHold = now + 6000 + Math.random() * 4000; if (now < a.relHold) { relCheck(now); return; } a.relHold = 0; a.relRun = 0; }   // three bond orders running: its own life gets a turn (6-10 s)
      const o = eating ? null : REL.want('dove');
      if (o && o.id !== a.rel?.id) { a.relRun = (a.relRun || 0) + 1; doveDo(o); }
      else if (!o && !eating && a.rel && !(a.rel.rx && !a.rel.fin)) a.rel = null;
    }
    relCheck(now);
  }

  // Caught: press on the bird and it is in your hand (flapping toward it); let go and it leaves your hand its own way.
  let hand = { x: 0, y: 0 }, hv = { x: 0, y: 0 }, hp = null, ht = 0, lastDoveDown = 0, dovePointer = null, caughtAt = 0, catchX = 0, catchY = 0, carried = false;
  const grab = e => {
    const now = performance.now();
    if (a && a.held && a.heldBy !== 'hugo') return;
    if (a) {   // press: it is in your hand (even out of Hugo's); let go and it leaves
      a.heldBy = null; a.tiDone = false; a.ti = 0;
      hand = { x: e.pageX, y: e.pageY }; hp = { ...hand }; ht = now; hv = { x: 0, y: 0 }; caughtAt = now; catchX = e.clientX; catchY = e.clientY; carried = false; e.preventDefault();
      a.preHold = a.mode === 'perch' ? a.spot : null;
      a.held = true; a.flee = 0; a.temper = 0.5 + Math.random() * 0.9;
      a.stress = (a.stress || 0) + (a.mode === 'fly' ? 0.18 : 0.06) * Math.random();   // snatched out of the air is more of a shock
      takeOff({ hand: true }, 'caught by visitor'); window.MORTAL?.heard('dove');
      dovePointer = e.pointerId;
      emit('ACTION', 'in the visitor\'s hand');
      REL.ev('visitor', 'grabbed', 'dove', a.stress);
    }
    lastDoveDown = now;
  };
  // The bird never takes a click from the page: its layer is pointer-events:none, so a link or a word under it gets every click and
  // selection. It is caught by a deliberate press-and-hold on its drawn body (0.3 s, the pointer kept still), and the click that
  // release would make is then swallowed so the link under it does not also fire.
  const onBody = (px, py) => { if (!a || a.hiddenUntil) return false; const b = bodyAt(), k = a.mode === 'perch' ? 1 : depthScale(a.z || 0); return Math.hypot(px - b.x, py - b.y) < (CFG.size * 0.55 + 4) * k; };
  let holdT = 0, holdAt = null, grabbedAt = -1e9;
  addEventListener('pointerdown', e => { if (e.button > 0 || !onBody(e.pageX, e.pageY)) return; holdAt = { x: e.clientX, y: e.clientY, e };
    clearTimeout(holdT); holdT = setTimeout(() => { if (!holdAt) return; const q = holdAt.e; holdAt = null; grabbedAt = performance.now(); grab({ pageX: q.pageX, pageY: q.pageY, clientX: q.clientX, clientY: q.clientY, pointerId: q.pointerId, preventDefault() {} }); }, 300); }, { capture: true, passive: true });
  addEventListener('pointermove', e => { if (holdAt && Math.hypot(e.clientX - holdAt.x, e.clientY - holdAt.y) > 8) { holdAt = null; clearTimeout(holdT); } }, { capture: true, passive: true });
  addEventListener('pointerup', () => { holdAt = null; clearTimeout(holdT); }, { capture: true, passive: true });
  addEventListener('click', e => { if (performance.now() - grabbedAt < 30000) { e.preventDefault(); e.stopPropagation(); grabbedAt = -1e9; } }, { capture: true });
  addEventListener('pointermove', e => {
    if (!a || !a.held || a.heldBy === 'hugo') return;
    if (Math.hypot(e.clientX - catchX, e.clientY - catchY) > 24) carried = true;
    const now = performance.now(), dtp = Math.max(1, now - ht) / 1000;
    hand = { x: e.pageX, y: e.pageY };
    hv = { x: hv.x * 0.6 + ((hand.x - hp.x) / dtp) * 0.4, y: hv.y * 0.6 + ((hand.y - hp.y) / dtp) * 0.4 };
    hp = { ...hand }; ht = now;
  });
  const letGo = e => {
    if (!a || !a.held || a.heldBy === 'hugo') return;
    a.held = false; dovePointer = null; a.ti = 0;
    const st = a.stress || 0, hg = window.__hugo;
    REL.ev('visitor', st > 0.45 ? 'dropped' : 'released', 'dove', st, { stress: st, carried, heldS: (performance.now() - caughtAt) / 1000, nearHugo: hg ? Math.hypot(a.x - hg.x, a.y - hg.y) : 1e9 });
    if (!carried && performance.now() - caughtAt < 450 && a.preHold) {   // just a click: it hops straight back to where it was
      a.target = { spot: a.preHold }; a.vx = 0; a.vy = -60; emit('ACTION', 'clicked'); return;
    }
    // A bird is not thrown. Let go and it leaves your hand its own way: frightened, it bolts and keeps its distance for a
    // while; calm, it settles somewhere close and watches you.
    const away = Math.sign(a.x - hand.x) || a.face;
    if (st > 0.45) { a.vx = away * (260 + st * 300); a.vy = -220 - st * 200; a.wary = performance.now() + 8000 + st * 20000;
      a.target = { spot: landingNear(a.x + away * (300 + st * 400), a.y - 160) }; speak(pick(['Never again.', 'Hmph.', '…']), 1600); }
    else { a.vx = a.face * 90; a.vy = -140; a.target = { spot: landingNear(hand.x + rand(-160, 160), hand.y + 20) }; if (Math.random() < 0.5) speak(pick(['Thank you.', 'That was nice.', 'Again?']), 1600); }
    emit('ACTION', `released · ${st > 0.45 ? 'bolted' : 'settled nearby'}`);
  };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

  el.onclick = () => {
    if (!a) return;
    if (a.held) return;
    // a press already picks it up (see above); a click is handled there too
  };

  // ---------- life loop ----------
  let last = performance.now();
  function tick(now) {
    const tk0 = performance.now(); queueMicrotask(() => { window.__doveTickMs = performance.now() - tk0; });
    const dt = Math.min((now - last) / 1000, 0.1); last = now;   // a slow page still gets near-real-time flight (it was 0.05: slow motion at a few fps)
    requestAnimationFrame(tick);

    if (corpse) { // the body falls; nothing catches it
      corpse.vy += CFG.size * 39 * dt;   // g at the bird's own scale: 9.81 m/s2 with its ~25 cm standing height = size px
      corpse.y += corpse.vy * dt; corpse.rot += 300 * dt;
      drawFly(corpse.x, corpse.y, corpse.z, corpse.yaw, corpse.face, 0.25, true, corpse.rot, corpse.rot * 0.4, corpse.y + 400);
      if (corpse.y > scrollY + innerHeight + 200) { corpse = null; R.set({ visible: false }); shadow.style.opacity = 0; }
      return;
    }
    if (!a) return;

    a.dt += dt; a.plan -= dt;   // the behaviour clock runs in the air too (a flight is part of what it chose)
    if (a.hiddenUntil) { const hid = now < a.hiddenUntil; el.classList.toggle('gone', hid); if (!hid) a.hiddenUntil = 0; }   // off-screen for a re-entry: not drawn (dove3d is told below)
    // Mood: REL's feeling toward Hugo plus its needs and the kernel's drives (hungry, tired, lonely, curious...). Tab hidden: asleep.
    // Pressure is the frame's real number (curiosity .4, isolation .3, anxiety .3); at .45 and above it acts on its own.
    if (!a.held) a.stress = Math.max(0, (a.stress || 0) - dt / 45);
    const M = window.MORTAL, nd = REL.needs('dove');
    const mood = document.hidden ? 'asleep' : M ? M.mood('dove', { ...nd, stress: a.held ? 0 : a.stress || 0 }) : (a.stress || 0) > 0.3 ? 'shaken' : 'content';
    if (mood !== a.mood) {
      if ((a.mood === 'lonely' || a.mood === 'asleep') && mood !== 'asleep') speak(pick(a.mood === 'lonely' ? ['Oh. You came back.', 'There you are.'] : ['…awake.']), 2600);
      else if (mood === 'lonely') speak(pick(['Nobody here.', 'Quiet page.']), 2600);
      a.mood = mood; emit('MOOD', mood);
    }
    const p = M ? M.pressure('dove') : 0;
    if ((a.beat -= dt) <= 0) { emit('HEARTBEAT', `δt ${a.dt.toFixed(0)}s · pressure ${p.toFixed(2)} · energy ${nd.energy.toFixed(2)} · hunger ${nd.hunger.toFixed(2)}`); a.beat = 10; }
    if (hudLive()) hudBar.style.width = `${p * 100}%`;

    mouseV *= 0.85;

    if (a.mode === 'perch') perchTick(dt, now, p); else flyTick(dt, now, p);
    if (a) R.set({ ov: overlay(dt, now) });
    const sp0 = a.mode === 'perch' ? a.spot : null;
    window.__scion = { x: a.x, y: a.y, z: a.z, mode: a.mode, held: a.held, heldBy: a.heldBy || null, face: a.face, yaw: a.yaw, head: a.head, stress: a.stress || 0, off: !!a.hiddenUntil,
      act: a.rel?.ex, beh: a.intent ? a.intent.do : null, perch: sp0 && a.perchInfo ? a.perchInfo : null, glide: !!a.glide, roll: a.roll || 0, micro: a.mxName || null, microN: a.mxN || 0,
      spotKey: sp0 ? (sp0.s.kind === 'hugo' ? 'hugo' : REL.spotKey(sp0.s.el, a.x)) : null, onText: !!sp0?.s.range, mood: a.mood || 'content' };   // Hugo and REL can see it
    relStep(now);
    a.puffT = (a.puffT || 0) - dt;   // puffed up (a threat, a display) or ruffled after a hit
    const pv = Math.max(a.puffT > 0 ? 1 : 0, REL.body('dove').ruffled01); a.puffV = (a.puffV || 0) + (pv - (a.puffV || 0)) * Math.min(1, dt * 8);
    R.set({ puff: a.puffV, visible: !a.hiddenUntil });
    const rd = REL.describe('dove');
    if (hudLive()) {
      hudId.title = rd ? 'with Hugo: ' + rd : '';
      hudId.innerHTML = `<b>SCION</b> · ${a.id.slice(0, 8)} · ${rd ? 'with Hugo: ' + rd + ' · ' : ''}${a.mood && a.mood !== 'content' ? a.mood + ' · ' : ''}${link.mode === 'agent' ? `mind: ${link.mind === 'llm' ? 'agent LLM' : link.mind ? 'agent reflex' : 'agent'}` : 'local reflexes'} · δt ${a.dt.toFixed(1)}s · ${a.mode === 'fly' ? `z ${a.z.toFixed(0)} · ` : ''}${physLive(now) ? 'flight: MuJoCo ' + (phys.hugoF > 0.01 ? '(contact ' + phys.hugoF.toFixed(2) + ' N) ' : '') + '· ' : 'flight: kinematic (no physics server) · '}${a.mode === 'perch' ? (a.walk ? 'walking' : a.head === 'peck' ? 'pecking' : a.head === 'preen' ? 'preening' : 'perched') : a.glide ? 'gliding' : 'flying'}`;
    }
  }

  // ---------- micro-life: what makes it a pigeon and not a sprite ----------
  // Small acts layered on the clips (dove3d.js turns a.mx's numbers into neck, head, tail and eyelid moves on the real bones).
  // Mood picks the mix: hungry forages and paces, fed rests puffed up, near Hugo or the mascot it may bow-coo. Never the same
  // act twice running, and every interval is random. Familiarity: the longer the visitor stays near and calm, the nearer it lets them come.
  const MICRO = {
    glance:      { w: 3,   run: () => { const sd = pick([-1, 1]); return { dur: rand(0.5, 1.1), twist: sd * rand(28, 45), tilt: sd * rand(12, 22) }; } },   // one eye on something
    tilt:        { w: 2,   run: () => { a.head = 'tilt'; return { dur: rand(0.7, 1.3), tilt: pick([-1, 1]) * rand(18, 30) }; } },
    look_up:     { w: 1,   run: () => ({ dur: rand(0.6, 1.0), nod: -rand(14, 22), twist: rand(-20, 20) }) },
    tail_flick:  { w: 2,   run: () => ({ dur: 0.5, tail: rand(18, 28), flicks: pick([1, 2]) }) },
    ruffle:      { w: 1,   run: () => { puff(0.7); setTimeout(() => { if (a && a.mode === 'perch') { a.shakeT = 0.35; a.shakeA = 6; } }, 500); return { dur: 1.0 }; } },
    shake:       { w: 1,   run: () => { a.shakeT = 0.4; a.shakeA = rand(5, 8); return { dur: 0.5 }; } },
    shift:       { w: 2,   run: () => ({ dur: rand(0.8, 1.4), lean: pick([-1, 1]) * rand(3, 5) }) },   // weight onto the other foot
    preen_wing:  { w: 1.5, quiet: 1, run: () => { a.preenT = rand(1.2, 2.2); return { dur: a.preenT, twist: pick([-1, 1]) * 15, jitter: 1 }; } },
    preen_chest: { w: 1,   quiet: 1, run: () => ({ dur: rand(1.0, 1.6), nod: rand(30, 40), jitter: 1 }) },   // beak into the breast feathers
    peck:        { w: 1.5, run: () => { a.peckT = 0.9; if (a.spot.s.range) setTimeout(() => a && a.mode === 'perch' && peckWord(), 450); return { dur: 0.9 }; } },
    steps:       { w: 2,   run: c => { a.walk = { to: c.stepTo, k: c.k }; return { dur: 0.3 }; } },
    stretch:     { w: 0.6, run: () => { a.stretchT = rand(0.24, 0.36); a.stretchPh = rand(0.28, 0.42); return { dur: a.stretchT }; } },
    turn:        { w: 1.2, run: () => { a.wantFace = -a.face; return { dur: 0.6 }; } },
    bob:         { w: 1,   run: () => { a.bobT = rand(0.5, 0.9); return { dur: a.bobT }; } },
    coo:         { w: 0,   run: () => { a.displayT = rand(1.8, 2.8); puff(a.displayT); return { dur: a.displayT, coo: 1 }; } },   // bow, puffed chest, turning
  };
  function microPick(now, rel, minX, maxX) {
    const nd = REL.needs('dove'), hungry = nd.hunger > 0.55, fed = nd.hunger < 0.25 && !(a.stress > 0.2), sleepy = a.restT > 0 || a.sleepT > 0;
    a.idle = sleepy ? rand(2.2, 3.8) : fed ? rand(1.2, 2.6) : rand(0.6, 2.0);
    // familiarity: the visitor near and calm wears the wariness down; the distance it keeps shrinks from ~150 px to ~40
    const vis = mouse && gateOpen() ? mouse : null, vd = vis ? Math.hypot(vis.x - a.x, vis.y - a.y) : 1e9;
    a.fam = clamp((a.fam || 0) + (vd < 300 && mouseV < 400 ? 0.04 : 0) - (a.wary > now ? 0.1 : 0), 0, 1); const waryD = 150 - 110 * a.fam;
    const sameLine = vis && Math.abs(vis.y - (a.y - 20)) < 70;
    let stepTo, k = 1;
    if (sameLine && Math.abs(vis.x - a.x) > waryD + 30) stepTo = vis.x - Math.sign(vis.x - a.x) * waryD;   // curious: toward the visitor, up to its distance
    else if (sameLine && Math.abs(vis.x - a.x) < waryD) { stepTo = a.x + (Math.sign(a.x - vis.x) || 1) * 50; k = 1.5; }   // too close: a quick step back
    else { const f = (REL.foods || []).find(it => it && Math.abs(it.y - a.y) < 14 && Math.abs(it.x - a.x) < 240 && Math.abs(it.x - a.x) > 30);   // a crumb on its ledge
      stepTo = f ? f.x - Math.sign(f.x - a.x) * CFG.size * 0.45 : a.x + pick([-1, 1]) * rand(25, hungry ? 90 : 50); k = hungry ? 1.3 : rand(0.8, 1.1); }
    stepTo = clamp(stepTo, minX, maxX); const canStep = Math.abs(stepTo - a.x) > 12 && !covers(stepTo, a.y);
    const h = window.__hugo, v = window.CONTACT?.get('void'), near = (h && Math.hypot(h.x - a.x, h.y - a.y) < 240) || (v && Math.hypot(v.x - a.x, v.y - a.y) < 240);
    const quiet = !vis || stillFor() > 2.5, opts = [];
    for (const [n, m] of Object.entries(MICRO)) {
      if (n === a.mxName) continue;   // never twice running
      let w = m.w;
      if (n === 'steps') w = canStep && !a.walk ? (hungry ? 4 : sameLine ? 3 : w) : 0;   // hungry: pacing, foraging
      if (n === 'peck') w *= hungry ? 3 : a.spot.s.range ? 1.4 : 0.6;
      if (n === 'coo') w = near && !rel && now - (a.cooAt0 || 0) > 15000 && !sleepy ? 2.5 : 0;
      if (n === 'turn' && (rel || a.watchHugo > 0)) w = 0;
      if (m.quiet && !quiet) w *= 0.3;
      if (fed && ['preen_wing', 'preen_chest', 'shift', 'ruffle'].includes(n)) w *= 1.8;   // content: fluffed up, tidying
      if (sleepy && !['shift', 'tail_flick', 'glance', 'ruffle', 'tilt'].includes(n)) w = 0;
      if (w > 0) opts.push([n, w]);
    }
    if (!opts.length) return;
    let r = Math.random() * opts.reduce((t, o) => t + o[1], 0), name = opts[opts.length - 1][0];
    for (const [n, w] of opts) if ((r -= w) <= 0) { name = n; break; }
    if (name === 'coo') a.cooAt0 = now;
    if (fed) puff(0.6);   // a fed bird rests round and fluffed
    a.mx = { ...MICRO[name].run({ stepTo, k }), t0: now, n: name }; a.mxName = name; a.mxN = (a.mxN || 0) + 1;
    const L = window.__scionMicro = window.__scionMicro || []; L.push([Math.round(now), name]); if (L.length > 400) L.shift();
  }
  // Per frame: the micro-act's numbers eased in and out (quick, saccade-like head moves), the walking head-bob locked to the
  // stride (thrust forward, then held still in space while the body catches up: back, relative to it), and blinks.
  const ease = (u, i = 0.18, o = 0.25) => (u < i ? u / i : u > 1 - o ? Math.max(0, (1 - u) / o) : 1);
  function overlay(dt, now) {
    const o = { nod: 0, tilt: 0, twist: 0, tail: 0, lean: 0, blink: 0 }, m = a.mx, perched = a.mode === 'perch';
    if (m && perched) {
      const u = (now - m.t0) / 1000 / m.dur;
      if (u >= 1) a.mx = null;
      else {
        const e = ease(u), j = m.jitter ? Math.sin(now / 70) * 6 : 0;
        o.nod = (m.nod || 0) * e + Math.abs(j); o.tilt = (m.tilt || 0) * e; o.twist = (m.twist || 0) * e + j; o.lean = (m.lean || 0) * e;
        if (m.tail) o.tail = m.tail * Math.max(0, Math.sin(u * Math.PI * (m.flicks || 1)));
        if (m.coo) o.nod = 22 * Math.max(0, Math.sin(now / 1000 * Math.PI * 2 * 1.4));   // the bow, ~1.4 a second, chest puffed
      }
    } else if (!perched) a.mx = null;
    // Gaze: a pigeon's head never rests; it re-aims in small saccades (a jump, then a hold) at irregular intervals (log-normal,
    // ~0.25-2 s), each under 12 deg, under whatever the micro-act is doing. Asleep: a faint drift. This is what keeps a perched bird from ever reading as frozen.
    if (perched) { if (!a.gz || now > a.gz.at) { const sl = a.sleepT > 0, k = sl ? 0.15 : 1;
        a.gz = { at: now + Math.exp(rand(Math.log(250), Math.log(sl ? 3000 : 1900))), tw: clamp((a.gz ? a.gz.tw : 0) + rand(-11, 11) * k, -14 * k, 14 * k), tl: clamp((a.gz ? a.gz.tl : 0) + rand(-7, 7) * k, -9 * k, 9 * k), nd: rand(-4, 4) * k }; }
      o.twist += a.gz.tw; o.tilt += a.gz.tl; o.nod += a.gz.nd; }
    if (perched && a.walk) { const q = (a.walkPh * 2) % 1; o.nod += q < 0.22 ? 16 * q / 0.22 - 4 : 16 * (1 - (q - 0.22) / 0.78) - 4; }   // two bobs a stride
    if (perched && a.bobT > 0) o.nod += 10 * Math.max(0, Math.sin(now / 1000 * Math.PI * 2 * 3));
    // blinks every 2-6 s, one in five a double; asleep: eyes shut
    if (!a.blinkAt) a.blinkAt = now + rand(1500, 5000);
    if (now > a.blinkAt) { const b = (now - a.blinkAt) / 130; if (b >= 1) { a.blinkAt = now + (Math.random() < 0.2 ? 160 : rand(2000, 6000)); a.blinks = (a.blinks || 0) + 1; } else o.blink = Math.sin(b * Math.PI); }
    if (perched && a.sleepT > 0) o.blink = 1;
    const S = a.ovS = a.ovS || { ...o }, kk = Math.min(1, dt * 18);   // a little smoothing so nothing pops
    for (const key in o) S[key] = key === 'blink' ? o[key] : S[key] + (o[key] - S[key]) * kk;
    return { ...S };
  }

  function perchTick(dt, now, p) {
    // the crouch counts down first: the early returns below (perch vanished, out of view...) ask for a takeoff every frame and
    // used to skip this, so the bird stayed crouched, wings half open, for as long as the reason lasted (77 s on the mascot's head)
    if (a.crouch > 0 && (a.crouch -= dt) <= 0) { a.crouch = -1; const [tg, why] = a.pendTake || []; a.pendTake = null; takeOff(tg, why); return; }   // the crouch is done: off
    // The page reflowed under it (a resize): once layout settles it looks again, and steps or hops onto the ink that is under it now
    // instead of standing on the old letter shapes (its feet were 7 px into a glyph after a resize).
    if (a.resizedAt && now - a.resizedAt > 250 && a.spot.s.kind !== 'hugo') { a.resizedAt = 0; scanSurfaces(); const sp = landingNear(a.x, a.y, null, true);
      if (sp) { const d = Math.hypot(sp.x - a.x, sp.y - a.y); if (d < 2.5 && sp.s.el === a.spot.s.el) a.spot = sp; else return takeOff({ spot: sp, label: 'resettled' }, 'the page moved under it'); } }
    let pos = spotPos(a.spot); const cb = a.spot.s.clip;
    // A step that would drop or climb onto a letter of another height (x-height to cap, a gap's floor) is not a step: it stops at the
    // edge (it walked straight down 30 px into a lower glyph and back up, a frame at a time).
    if (pos && a.lastStep && a.lastPY != null && Math.abs(pos.y - a.lastPY) > Math.max(2, CFG.size * 0.15)) { a.spot.dx -= a.lastStep; a.walk = null; a.idle = rand(0.4, 1); pos = spotPos(a.spot); }
    a.lastStep = 0;
    if (!pos || pos.r.width === 0) return takeOff(null, 'perch vanished');
    if (cb && (pos.x < cb.l + 8 || pos.x > cb.r - 8)) return takeOff(null, 'perch swiped away');   // its card left the carousel's view
    if (a.spot.z < 0 && window.DEPTH && !window.DEPTH.at(pos.y).lanes.includes(-1)) { const sp = landingNear(a.x, a.y, a.spot); return takeOff(sp ? { spot: sp } : null, 'the back lane closed'); }   // w left its range
    a.x = pos.x; a.y = pos.y; a.lastPY = pos.y;
    // Someone coming: it makes room before they reach it (a few quick steps along its ledge, or a short flight away), instead of
    // being shoved off when they arrive. Lead time grows with how fast they close in.
    if (a.spot.s.kind !== 'hugo' && !a.held && now > (a.yieldAt || 0)) { const g = gapTo(a.x, a.y - CFG.size * 0.5, bodyR());
      if (g) { const closing = Math.max(0, -(g.vx * g.nx + g.vy * g.ny)); if (g.d < halfSpan() * 0.6 + closing * 0.55) { a.yieldAt = now + 1200;
        const away = Math.sign(g.nx) || a.face, wx = a.x + away * CFG.size * 2.6, room = wx > pos.r.left + scrollX + 12 && wx < pos.r.right + scrollX - 12;
        if (room && closing < 90 && !a.walk) { a.walk = { to: wx, k: 1.7 }; a.wantFace = away; emit('ACTION', 'steps aside for ' + g.id); }
        else { let sp = null; for (const [tx, ty] of [[a.x + away * 200, a.y - 40], [a.x + away * 320, a.y - 140]]) { sp = landingNear(tx, ty, a.spot); if (sp) break; }
          a.crouch = -1; return takeOff(sp ? { spot: sp, label: 'out of the way' } : null, 'making room for ' + g.id); } } } }
    // Rest on the ink actually under the toes: the perch height is read at the foot point, but the toes stand a few px either side,
    // where a curved letter top (o, a, e) is lower; the body settles until the first toe meets its own ink (it hovered 1-2 px above it).
    { const o = a.spot.s.kind !== 'hugo' && INK && INK.supportTop ? toeOffs() : null; let want = 0;
      if (o) { let lo = null, hi = null; for (const q of o) { const t = INK.supportTop(a.x + q.dx - 0.5, a.x + q.dx + 0.5, a.y + q.dy - 5, a.y + q.dy + 5); if (t !== null) { const y = t - q.dy - a.y; lo = lo === null ? y : Math.min(lo, y); hi = hi === null ? y : Math.max(hi, y); } }
        if (lo !== null) want = clamp(hi - lo < 2.5 ? (lo + hi) / 2 : lo, -4, 4); }   // both toes within half their height difference of the ink (on a 1 px hairline, resting on the higher toe left the other 1+ px in the air)
      if (Math.abs(want - (a.yAdj || 0)) > 0.35 || a.walk) a.yWant = want;   // a dead band: the ink is measured in half-pixel steps, and chasing each one made the feet shimmer 0.25 px a frame
      a.yAdj = (a.yAdj || 0) + ((a.yWant ?? want) - (a.yAdj || 0)) * Math.min(1, dt * 14); a.y += a.yAdj; }
    // ink.js HARD invariant: both feet on the page's own ink (glyph pixels, a drawn rule, painted UI) within 1 px, every frame; else the
    // nearest ink within a hop of 12 px, else off (a body is not page: riding Hugo is exempt)
    if (INK && INK.contact && a.spot.s.kind !== 'hugo' && now - (a.perchSince || 0) > 150 && !feetOnInk(a.x, a.y)) {   // judged once the feet have taken the weight (the first frames still carry the flight's tilt)
      const s = a.spot.s, r = pos.r; let fix = null;
      for (let d = 1; d <= 12 && !fix; d++) for (const dx of [-d, d]) { const x = a.x + dx, y = s.range ? perchY(s, { left: r.left, top: r.top }, x) : a.y; if (y !== null && feetOnInk(x, y)) { fix = { dx, y }; break; } }
      if (!fix && INK.refresh) { INK.refresh(); if (feetOnInk(a.x, a.y)) fix = { dx: 0, y: a.y }; }   // measured again before it is judged on air
      if (!fix && window.SCION_DEBUG) (window.__doveNoInk = window.__doveNoInk || []).push({ t: now, x: a.x, y: a.y, kind: s.kind, since: now - a.perchSince, offs: toeOffs(), toes: R.toes, F: R.toesFor, c: (toeOffs() || [{ dx: -1, dy: 0 }, { dx: 1, dy: 0 }]).map(q => [INK.contact(a.x + q.dx - 1.5, a.x + q.dx + 1.5, a.y + q.dy, 1).n, INK.supportTop(a.x + q.dx - 1.5, a.x + q.dx + 1.5, a.y + q.dy - 10, a.y + q.dy + 10)]) });
      if (!fix) { a.crouch = -1; noInkAt.set(a.spot.s.el, { line: a.spot.s.line, until: now + 20000 }); return takeOff(null, 'no ink under its feet'); }   // and that ledge is off its list for 20 s (it bounced on and off one card eight times)   // at once, no crouch: there is nothing to crouch on
      a.spot.dx += fix.dx; a.x += fix.dx; a.y = fix.y;
    }
    const dazed = REL.body('dove').dazed > 0, rel = a.rel && !a.rel.fin ? a.rel : null;
    for (const k of ['watchHugo', 'displayT', 'seenT', 'bobT', 'wingT']) a[k] = (a[k] || 0) - dt;
    const minX = pos.r.left + scrollX + 16, maxX = pos.r.right + scrollX - 16;
    const dx = mouse ? mouse.x - a.x : 0, dist = mouse ? Math.hypot(dx, mouse.y - a.y) : 0;
    // You are on the same line: it walks to you instead of flying.
    const sameLine = mouse && Math.abs(mouse.y - (a.y - 20)) < 55 && mouse.x > minX - 30 && mouse.x < maxX + 30;

    // It has its own agenda: the mind decides where to go. The body only keeps itself in view of the visitor.
    if (a.y - CFG.size < scrollY + navB() || a.y > scrollY + innerHeight + 10) {   // under the bar counts as out of view
      if ((a.offT += dt) > 1.2) {
        a.offT = 0;
        const sp = landingNear(clamp(a.x, scrollX + 80, scrollX + innerWidth - 80), scrollY + innerHeight * 0.45, a.spot);
        return takeOff(sp ? { spot: sp } : null, 'scrolled out of view: back in');
      }
    } else a.offT = 0;
    if (a.plan <= 0) {
      if (dazed || relBusy()) a.plan = 1.5;   // busy with Hugo (or seeing stars): its own plans wait
      else if (link.mode !== 'agent') { window.MORTAL?.ended?.('dove', true); const it = decide(); if (it) act(it); else a.plan = 1; }   // re-weighed every second until something wins
      else a.plan = 4;   // the agent decides; wait for its next intent
      if (a.mode !== 'perch') return;
    } else if (link.mode !== 'agent' && !dazed && !relBusy() && now > (a.pollAt || 0)) {   // mid-plan: only an interrupt the kernel noticed (or an overrun) starts something else
      a.pollAt = now + 400; const it = decide(); if (it) { act(it); if (a.mode !== 'perch') return; }
    }
    if (a.returnTo && now > a.returnTo.at && !a.walk && !a.held && spotPos(a.returnTo.spot)) { const sp = a.returnTo.spot; a.returnTo = null; takeOff({ spot: sp, label: 'back' }, 'back to its perch'); return; }   // the scare is over
    // When the mind chose the visitor and they are on this same line, it walks over instead of flying.
    if (sameLine && a.intent?.do === 'approach_visitor' && Math.abs(dx) > 70 && !a.walk && a.preenT <= 0 && !relBusy())
      a.walk = { to: clamp(mouse.x - 45 * Math.sign(dx), minX, maxX) };

    let row = a.head, lift = 0, roll = 0;
    const turnTo = (want, rate = 14) => { a.yawWant = want; [a.yaw, a.yawV] = spring(a.yaw, a.yawV || 0, want, rate * 0.75, 1, dt); a.yawV = clamp(a.yawV, -rate * 1.6, rate * 1.6); };   // a turn eases in and out (critically damped), never a constant-rate swivel
    for (const k of ['stretchT', 'shakeT', 'sleepT']) a[k] = (a[k] || 0) - dt;
    if (a.seq && a.seq.length && !a.walk && !dazed) {   // a scripted run of head poses (look around, a tilt): one at a time, each its own length
      const q = a.seq[0]; if (q.t0 == null) { q.t0 = now; a.head = q.head; a.gaze = q.gaze; } if (now - q.t0 > q.t * 1000) a.seq.shift(); a.idle = Math.max(a.idle, 0.4);
    } else if (a.seq) a.seq = null;
    if (a.shakeT > 0) { roll = Math.sin(now / 1000 * Math.PI * 2 * 11) * (a.shakeA || 6) * clamp(a.shakeT / 0.4, 0, 1); puff(0.2); }   // a shake: the body rolls about its feet, feathers out

    if (a.jump > 0) { // clicked: a startled little jump
      if (!(a.jump0 > 0) || a.jump > (a.jumpLast ?? 0) + 1e-6) a.jump0 = a.jump;   // a new hop: its arc runs over its own length (a 0.3 s hop started 87% up, a 17 px pop)
      a.jump -= dt; a.jumpLast = a.jump; lift = Math.sin(clamp(1 - a.jump / a.jump0, 0, 1) * Math.PI) * 30 * Math.min(1, CFG.size / 40); turnTo(6, 20); row = 'look';   // a hop about its own height (30 px flat sent the 16 px phone dove two bodies up)
    } else if (dazed) { // seeing stars for a few seconds: head tilted, swaying
      row = 'tilt'; a.yaw = 3 + Math.sin(now / 300) * 2; a.walk = null;
    } else if (a.walk && a.spot.s.kind === 'hugo') a.walk = null;   // riding a head: no walking about up there (its x is his)
    else if (a.walk) {
      const d = a.walk.to - a.x, dir = Math.sign(d);
      if (Math.abs(d) < 3 || (dir < 0 && a.x <= minX) || (dir > 0 && a.x >= maxX) || covers(a.x + dir * 8, a.y, a.spot.s)) { a.walk = null; a.idle = rand(0.3, 1); }
      else if (dir !== a.face) { turnTo(6); if (a.yaw > 5.6) a.face = dir; }   // turn round through face-on
      else {
        turnTo(1);   // three-quarter, a little toward you, while it walks
        if (a.yaw < 2.5) {
          const k = a.walk.k || 1;   // creeping slow, hop-following quick
          a.walkPh = (a.walkPh + dt * k / CFG.walkCycle) % 1;
          // Body speed matched to the stride in the frames, so the planted foot does not slide.
          a.lastStep = dir * Math.min(Math.abs(d), CFG.stride * (CFG.size / 82) / CFG.walkCycle * dt * k);   // the stride scales with the bird (46 px a cycle is the 82 px dove's; the 16 px one walked 4 bodies a second, feet skating) a.spot.dx += a.lastStep;
          row = 'walk';
        }
      }
    } else {
      // Look at the visitor: face-on when you are still or close, turned toward you while you move.
      // Where it looks is its own: around the page by default, at you when it is watching or you come close.
      a.watchT -= dt; a.restT -= dt;
      const watching = mouse && (a.watchT > 0 || dist < 110);
      let want = watching ? (stillFor() > 0.7 || dist < 90 ? 6 : clamp(6 - Math.abs(dx) / 45, 1, 5)) : a.gaze;
      const h = window.__hugo, rf = !h ? 0 : a.watchHugo > 0 || a.seenT > 0 || a.displayT > 0 ? 1 : rel ? rel.face : 0;   // eyes on Hugo, or pointedly away from him
      const faceWant = rf ? rf * (Math.sign(h.x - a.x) || a.face) : watching && Math.abs(dx) > 12 ? Math.sign(dx) : a.wantFace;
      if (rf > 0 && a.watchHugo > 0) want = 1;
      if (faceWant && faceWant !== a.face) { want = 6; if (a.yaw > 5.6) { a.face = faceWant; a.wantFace = 0; } }
      a.peckT -= dt; a.preenT -= dt;
      if (a.peckT > 0) { want = 0; a.head = a.yaw < 1.5 && a.peckT < 0.6 ? 'peck' : 'look'; }
      else if (a.head === 'peck') a.head = 'look';
      if (a.preenT > 0) { want = 2; a.head = 'preen'; } else if (a.head === 'preen') a.head = 'look';
      if (a.displayT > 0) {   // bow-coo: puffed, bowing, turning back and forth in front of him
        want = 6; a.head = (now / 333 | 0) % 2 ? 'peck' : 'look'; puff(0.5);
        if (now > (a.cooAt || 0)) { a.coo = -(a.coo || 1); a.walk = { to: clamp(a.x + a.coo * 40, minX, maxX) }; a.cooAt = now + 1600; }
      } else if (a.seenT > 0) { want = 1; a.head = (now / 333 | 0) % 2 ? 'tilt' : 'look'; }   // "I see you": the head-bob that tells a stalker it is spotted
      else if (a.bobT > 0) a.head = (now / 160 | 0) % 2 ? 'peck' : 'look';
      turnTo(want);
      row = a.head;
      // Idle life: birds are never still. A micro-action every 0.6-2.6 s (slower when fed and resting), never the same twice running.
      if ((a.idle -= dt) <= 0 && a.peckT <= 0 && a.preenT <= 0 && a.displayT <= 0 && a.seenT <= 0) microPick(now, rel, minX, maxX);
    }
    // Breathing, faster as time pressure rises.
    if (a.wingT > 0) row = 'flap';   // a flash of the wings
    if (a.stretchT > 0 && !a.walk) row = 'flap';   // a stretch: wings held open (the phase is set below); its toes stay on the ink (ink.js)
    if (a.sleepT > 0 && !a.walk) { row = 'preen'; a.head = 'preen'; }   // asleep: head tucked, slow breathing
    // Breathing that never ticks like a metronome: its rate and depth drift on slow, unrelated waves.
    const bHz = CFG.breathHz * (a.sleepT > 0 ? 0.5 : 1 + p) * (1 + 0.14 * Math.sin(now / 4700) + 0.08 * Math.sin(now / 1730 + 1.3));
    a.brPh = ((a.brPh || 0) + dt * bHz) % 1; const bAmp = (a.sleepT > 0 ? 0.022 : 0.016) * (1 + 0.25 * Math.sin(now / 6100 + 0.7));
    let breath = a.walk ? 0 : Math.sin(a.brPh * Math.PI * 2) * bAmp, lean = 0;
    // The crouch before takeoff: weight down into the legs and forward over the feet, eased in over its 0.17-0.26 s (it snapped to -0.14)
    if (a.crouch > 0 && a.crouch0) { const u = clamp(1 - a.crouch / a.crouch0, 0, 1), e = Math.sin(u * Math.PI / 2); breath = breath * (1 - e) - 0.12 * e; lean = 9 * e; }
    // The touchdown taken in the legs: a squash that peaks ~60 ms after contact and recovers with no rebound, plus a nod forward; the feet never move
    if (a.landT != null) { a.landT += dt; const t = a.landT / 0.07, k = a.landK || 0.7; if (t > 6) a.landT = null; else { const im = t * Math.exp(1 - t); breath -= 0.11 * k * im; lean += 7 * k * im; } }
    let sx = a.x, sy = a.y - lift;
    drawPerch(sx, sy, a.yaw, a.face, row, breath, a.walkPh, roll, lean);
    if (a.crouch > 0 && a.crouch0 && a.crouch < a.crouch0 * 0.55) { row = 'flap'; R.set({ row, flapPh: 0.3 }); }   // late in the crouch the wings lift open: the launch's first downstroke starts from there
    if (a.wingT > 0) R.set({ flapPh: (now / 180) % 1 }); else if (a.stretchT > 0) R.set({ flapPh: a.stretchPh || 0.35 });
  }

  // Free flight carried by its wings (owner 12-24: "wings carry weight, bank into turns, lose and gain height with effort"). A heading (psi: 0 to
  // the right, 90 deg toward you), an airspeed u, a climb w and a bank phi. Lift acts along the banked wings: a turn IS a bank, and in a bank less
  // of the lift holds it up, so it sinks or beats harder. Slow wings stall; height is bought with beats or with speed and paid back in a glide.
  const GB = 640, D2 = Math.PI / 180, wrapA = q => Math.atan2(Math.sin(q), Math.cos(q));
  function cruise(gx) {   // the air over the words between here and there: it flies above them, not across them
    const l = Math.min(a.x, gx) - 20, r = Math.max(a.x, gx) + 20, lo = scrollY + navB() + CFG.size * 1.2; let y = 1e9;
    for (const q of ink) if (q.r > l && q.l < r && q.b > scrollY + navB() && q.t < scrollY + innerHeight && q.t < Math.max(a.y, a.goalY ?? a.y) + 10 && q.t > Math.min(a.y, a.goalY ?? a.y) - 140) y = Math.min(y, q.t);
    return y > 1e8 ? null : Math.max(lo, y - CFG.size * 1.5); }
  function aero(dt, goal, zG, landing, vmax) {
    const cap = (v, l, h) => Math.max(l, Math.min(h, v)); let gy = goal.y; const gx = goal.x - a.x, hor0 = Math.abs(gx);
    a.goalY = goal.y; if ((a.cruT = (a.cruT || 0) - dt) <= 0) { a.cruT = 0.25; a.cruY = cruise(goal.x); }
    if (a.cruY != null && hor0 > 70) { const k = Math.min(1, (hor0 - 70) / 60); gy = Math.min(gy, gy + (a.cruY - gy) * k); }
    const gz = (zG || 0) - a.z, hor = Math.hypot(gx, gz * 0.7);
    if (a.psi == null || a.aeroAt == null || performance.now() - a.aeroAt > 300) { a.psi = Math.atan2(a.vz * 0.5, a.vx || a.face * 40); a.phi = 0; a.need = 1; }
    a.aeroAt = performance.now(); a.psi = Math.atan2(a.vz, Math.abs(a.vx) < 1e-3 && Math.abs(a.vz) < 1e-3 ? a.face : a.vx); let u = Math.max(24, Math.hypot(a.vx, a.vz)), w = -a.vy;
    let d = wrapA(Math.atan2(gz * 0.7, gx) - a.psi); if (Math.abs(d) > 2) d = (Math.cos(a.psi) >= 0 ? 1 : -1) * (a.z > 70 ? -1 : 1) * Math.abs(d);   // right about: round toward you when there is air, else away
    if (hor < 26) d *= hor / 26;
    const phiW = cap(1.5 * d, -0.98, 0.98) * cap(u / 80, 0.25, 1); a.phi += (phiW - a.phi) * (1 - Math.exp(-dt * 6.5));   // the roll comes first, the turn follows from it
    a.psi += GB * 0.8 * Math.tan(a.phi) / Math.max(u, 62) * dt;
    const uW = landing ? Math.min(vmax * 0.72, 40 + Math.sqrt(2 * 85 * Math.max(0, hor - 12))) : Math.min(vmax * 0.66, 70 + hor * 1.4), tt = Math.max(0.34, hor / Math.max(u, 50));
    const wW = cap((a.y - gy) / tt * 1.15, -190, a.panic > 0 ? 210 : 125), n = cap((GB + (wW - w) * 7) / Math.cos(a.phi), 0.1 * GB, 2.3 * GB);   // the lift it asks of its wings
    const still = GB * 1.55 * (u / 105) ** 2, drag = 46 * (u / 160) ** 2 + 34 * Math.min(4, (n / GB) ** 2 * (105 / u) ** 2);   // what set wings give at this speed; what the air takes
    const pull = (uW - u) * 2.4 + drag + GB * 0.55 * w / Math.max(u, 70), want = cap(pull / 380, 0, 1.2) + cap((n - still) / GB, 0, 1.2) + (a.toT > 0 ? 0.7 * a.toT / 0.7 : 0);
    a.need += (want - a.need) * Math.min(1, dt * 9);
    a.glHold = (a.glHold || 0) - dt; const gl = want < (a.glide ? 0.42 : 0.2) && !(a.toT > 0) && !(a.clapT > 0) && !(landing && hor < 60);
    if (gl !== !!a.glide && (a.glHold <= 0 || want > 0.9)) { a.glide = gl; a.glHold = gl ? rand(0.3, 0.7) : 1.7 / CFG.flapHz; }
    const beat = a.glide ? 0 : cap(a.need, 0.25, 1.5); if (!a.glide) a.phase += dt * CFG.flapHz * (0.72 + 0.5 * beat);
    const lift = Math.min(n, still + (a.glide ? 0 : GB * 1.25 * Math.max(0.6, beat))) * (a.glide ? 1 : 1 + 0.5 * Math.sin(a.phase * 2 * Math.PI));   // each downstroke lifts it, each upstroke lets it sink a little
    w += (lift * Math.cos(a.phi) - GB) * dt; w = cap(w, -330, 260); u += ((a.glide ? 0 : 380 * beat) - drag - GB * 0.55 * w / Math.max(u, 70) + Math.min(0, uW - u) * (landing ? 4 : 1.6)) * dt; u = cap(u, 24, vmax);
    a.vx = u * Math.cos(a.psi); a.vz = u * Math.sin(a.psi); a.vy = -w; a.aoa = cap((n / GB) * (105 / Math.max(u, 45)) ** 2 * 5, 2, 24); a.climb = Math.atan2(w, u) / D2; a.uAir = u;
    a.face = Math.cos(a.psi) >= 0 ? 1 : -1; a.view = Math.asin(cap(Math.sin(a.psi), -1, 1)) / D2 / 15; a.roll = a.phi / D2 * a.face; }

  function flyTick(dt, now, p) {
    // Lost off the side of the world (a shove, a resize): back in from the nearer edge, never gone for good.
    if (!a.held && !a.hiddenUntil && (a.x < scrollX - 260 || a.x > scrollX + innerWidth + 260)) { if ((a.outW = (a.outW || 0) + dt) > 0.6) { const L = a.x < scrollX; a.outW = 0;
      a.x = L ? scrollX - 120 : scrollX + innerWidth + 120; a.y = clamp(a.y, scrollY + navB() + 60, scrollY + innerHeight - 80); a.vx = L ? 180 : -180; a.vy = 0; a.target = null; a.fin = null; emit('ACTION', 'back in from the edge'); } } else a.outW = 0;
    // Where am I going? Following: the surface nearest the visitor (or hover beside them if there is none).
    let goal, landing = null, zGoal;
    if (a.target?.hand) {
      const H = a.heldBy === 'hugo' ? hugoHand() : null, hp0 = H || hand;   // the visitor's hand, or Hugo's
      const sp = H ? 0 : Math.hypot(hv.x, hv.y);   // struggling: pulls against your hand, more the more stressed it is
      if (H) a.stress = clamp((a.stress || 0) + 0.12 * dt, 0, 1);   // in Hugo's hands: not where a bird wants to be
      else a.stress = clamp((a.stress || 0) + ((sp / 2400) * a.temper - (sp < 120 ? 0.22 : 0.05)) * dt, 0, 1);
      // Tonic immobility: a badly frightened bird held by the visitor can go still for a few seconds (shorter each time).
      if (!H && !a.tiDone && a.stress > 0.5) { a.tiDone = true; a.ti = REL.tonic(a.stress); if (a.ti > 0) emit('ACTION', 'gone still in the hand'); }
      if (a.ti > 0) a.ti -= dt;
      hv.x *= Math.max(0, 1 - dt * 4); hv.y *= Math.max(0, 1 - dt * 4);
      goal = { x: hp0.x, y: hp0.y + 8 }; zGoal = 0;
      const said = a.saidAt || 0;
      if (now - said > 2600 && !(a.ti > 0)) { const st = a.stress; a.saidAt = now; if (st > 0.65) speak(pick(['Let go.', 'No—', 'Too fast!', '!!']), 1300); else if (st < 0.15 && Math.random() < 0.4) speak(pick(['Warm hand.', 'Okay. Okay.', 'I can see everything from here.', '…']), 1800); }
    }
    else if (a.target?.pass) {   // a dive pass: in over his head (or at the hand), out and up, again, then land
      const P = a.target.pass, h = window.__hugo;
      if (P.track && h) { P.x = h.x; P.y = h.y - (h.headH || 150) - (P.contact ? 10 : 45); }
      goal = P.leg === 'out' ? { ...P.exit } : { x: P.x, y: P.y }; zGoal = 0;
      const dP = Math.hypot(a.x - P.x, a.y - P.y);
      if (P.leg !== 'out' && (dP < 24 || (dP < 120 && dP > P.lastD + 2 && now - P.legAt > 400) || now - P.legAt > 3500)) {
        if (P.track && dP < 120) REL.ev('dove', 'diveApex', 'hugo', 0, { x: a.x, y: a.y, z: a.z, contact: P.contact });
        P.leg = 'out'; P.legAt = now; P.exit = { x: a.x + (Math.sign(a.vx) || a.face) * 200, y: a.y - 80 };
      }
      P.lastD = dP;
      if (P.leg === 'out' && (Math.hypot(a.x - P.exit.x, a.y - P.exit.y) < 40 || now - P.legAt > 2500)) {
        if (--P.n > 0) { P.leg = 'in'; P.lastD = 1e9; P.legAt = now; if (++P.done >= P.from) P.contact = true; }   // bolder with each pass, when REL allows contact at all
        else { const sp = landingNear(a.x, a.y + 120); a.target = sp ? { spot: sp } : null; }
      }
    }
    else if (a.target?.circle) {   // round a point (the entrance, a lap of the page, round the visitor's hand), then a landing
      const C = a.target.circle; C.ang += dt * C.w * C.dir;
      if (C.kind === 'cursor' && mouse) { C.cx += (mouse.x - C.cx) * Math.min(1, dt * 3); C.cy += (mouse.y - C.cy) * Math.min(1, dt * 3); }
      goal = { x: C.cx + Math.cos(C.ang) * C.r, y: C.cy + Math.sin(C.ang) * C.r * 0.5 }; zGoal = 30 + 50 * (0.5 + 0.5 * Math.sin(C.ang));
      const H = window.__hugo, ready = C.hugo && hugoPlaced();
      if (ready || now > C.until) {
        const side = Math.sign(a.x - (ready ? H.x : C.cx)) || 1;
        let sp = ready ? landingNear(H.x + side * rand(90, 200), H.y, null, true) || hugoFloorSpot(H, H.x + side * 90) : C.kind === 'cursor' && mouse ? landingNear(mouse.x + side * rand(70, 160), mouse.y + 10) : null;
        if (sp && C.kind === 'cursor' && mouse && Math.hypot(sp.x - mouse.x, sp.y - mouse.y) < 60) sp = null;   // never under the hand
        sp = sp || landingNear(a.x, a.y + 80) || landingNear(scrollX + innerWidth / 2, scrollY + innerHeight / 2);
        a.target = sp ? { spot: sp, label: ready ? 'beside Hugo' : null } : null; if (ready) emit('ACTION', 'down beside Hugo');
      }
    }
    else if ((!a.target || ('spot' in a.target && !a.target.spot && !(a.target.follow && mouse))) && !(a.flee > 0)) { const av = performance.now() < (a.avoidUntil || 0) ? a.avoidS : null, sp = landingNear(a.x + (av ? a.face * 140 : 0), a.y + 80, av) || landingNear(scrollX + rand(80, innerWidth - 80), scrollY + rand(160, innerHeight - 60), av); a.target = sp ? { spot: sp } : { wander: true }; }   // just pushed or slipped off a perch: not straight back onto it (it bounced on and off the same letter every 0.3 s)
    if (a.target?.wander && (a.target.wt = (a.target.wt || 0) + dt) > 2) a.target = null;   // after a couple of seconds' drift, look again for somewhere to land
    if (a.target?.follow && mouse) {
      // Land beside the cursor on its own side, not under it.
      if (!a.target.spot || now - (a.target.at || 0) > 400) { a.target.spot = landingNear(mouse.x + 70 * Math.sign(a.x - mouse.x || 1), mouse.y + 10); a.target.at = now; }
      landing = a.target.spot;
      if (landing && Math.hypot(landing.x - mouse.x, landing.y - mouse.y) > 200) landing = null;
      if (!landing && (a.target.hover = (a.target.hover || 0) + dt) > 2) a.target = null;   // nowhere near you: settle (the next frame finds a perch) within ~2 s
    } else if (a.target?.spot) {
      landing = a.target.spot; const lp = spotPos(landing);   // a perch off screen (the page moved, or it was picked out of view): after 1 s, one in view instead
      if (lp && (lp.y < scrollY + 20 || lp.y > scrollY + innerHeight + 20) && (a.target.outT = (a.target.outT || 0) + dt) > 1) { a.target = null; landing = null; }
    }
    if (!a.target?.hand && !a.target?.pass) if (landing) {
      const pos = spotPos(landing); if (!pos) { a.target = null; return; }
      // Aim the feet, not the body: the drawn foot point (dove3d R.anc) onto the spot's x and the lowest toe onto its ink, so the
      // touchdown hands over to the perch with nothing left to snap (it used to land 22 px short and spring the rest, through the letter).
      const T = R.toes, F = R.toesFor, An = R.anc, fresh = T && F && An && F.mode === 'fly' && now - F.at < 250;
      const ox = fresh ? An.x - F.x : 0, oy = fresh ? Math.max(...T.map(t => t.y)) - F.y : R.bodyAbove;
      { const k = a.aimO ? Math.min(1, dt * 8) : 1, o0 = a.aimO || { x: ox, y: oy }; a.aimO = { x: o0.x + (ox - o0.x) * k, y: o0.y + (oy - o0.y) * k }; }   // the aim offsets follow the wing pose smoothly, so the target under the feet never jumps
      goal = { x: pos.x - a.aimO.x, y: pos.y - clamp(a.aimO.y, 0, R.bodyAbove * 2.5) };
      if (fresh && INK && INK.supportTop && landing.s.kind !== 'hugo') { const lo = T.reduce((m, t) => (t.y > m.y ? t : m)), lx = pos.x + (lo.x - An.x), top = INK.supportTop(lx - 0.5, lx + 0.5, pos.y - 5, pos.y + 5); if (top !== null) goal.y += top - pos.y; }   // that toe's own ink, not the foot point's
      const d0 = Math.hypot(goal.x - a.x, goal.y - a.y), ss = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
      // Long flights arc in depth (toward you, or back behind the cards), and come in from above on a
      // downward curve, settling to the page plane only for the last stretch.
      zGoal = (a.arc ?? CFG.arcZ) * Math.min(1, d0 / 320) * ss((d0 - 30) / 90) + (landing.z < 0 ? -60 * (1 - ss((d0 - 30) / 90)) : 0);   // eased onto the page plane over the last stretch (it switched at 90 px)   // a back-lane perch is approached from behind the content
      goal.y -= Math.min(70, d0 * 0.25) * ss((d0 - 40) / 100);   // in from above, easing down onto the perch (the offset used to drop away at 90 px)
      a.d0 ??= d0; if (a.d0 > 140) goal.y -= (18 + 14 * Math.min(1, a.d0 / 600)) * Math.sin(Math.PI * clamp(1 - d0 / a.d0, 0, 1));   // every flight is an arc: a rise through its middle
      // Never a ruler line: each flight bows to one side (its own amount, chosen at takeoff) and straightens for the approach, so it banks through a curve.
      if (a.d0 > 120 && a.bend) { const pr = clamp(1 - d0 / a.d0, 0, 1), L = Math.hypot(pos.x - a.x, pos.y - a.y) || 1, b = a.bend * Math.min(0.2 * a.d0, 110) * Math.sin(Math.PI * pr) * ss((d0 - 40) / 120);
        goal.x += -(pos.y - a.y) / L * b; goal.y += (pos.x - a.x) / L * b * 0.6; }
    } else if (mouse && a.target?.follow) { goal = { x: mouse.x - 80 * Math.sign(mouse.x - a.x || 1), y: mouse.y - 70 }; zGoal = CFG.hoverZ; }   // only when it chose to approach
    else if (!a.target?.circle) { goal = { x: a.x + Math.sin(now / 1700) * 60, y: a.y + Math.cos(now / 2300) * 30 }; zGoal = 60; }   // its own drift, not the cursor
    goal.x = clamp(goal.x, scrollX + 40, scrollX + innerWidth - 40);
    goal.y = clamp(goal.y, scrollY + navB() + CFG.size * 0.8, scrollY + innerHeight - 30);   // never up under the nav bar

    const live = physLive(now) && !a.held;
    if (!live) phys.flying = false;
    const landPos = landing && !a.target?.hand && !a.target?.pass ? spotPos(landing) : null;
    if (phys.up && !a.held) physSend(landPos ? 'land' : 'fly', landPos ? [landPos.x, landPos.y, 0] : [goal.x, goal.y, zGoal || 0], CFG.maxSpeed * REL.body('dove').speedK * (1 - 0.35 * p), landPos, now);
    // Steering with arrival: constant deceleration into the goal (tau-dot style braking), limited thrust.
    const dx = goal.x - a.x, dy = goal.y - a.y, dist = Math.hypot(dx, dy) || 1;
    a.toT = Math.max(0, a.toT - dt);
    { [a.flyB, a.flyBV] = spring(a.flyB || 0, a.flyBV || 0, 0, 20, 0.55, dt); if (Math.abs(a.flyB) < 1e-4 && Math.abs(a.flyBV) < 1e-3) a.flyB = a.flyBV = 0; }   // the crouch's squash springs out into a stretch as it leaves, then settles
    a.panic = Math.max(0, (a.panic || 0) - dt);
    const vmax = CFG.maxSpeed * REL.body('dove').speedK * (1 - 0.35 * p) * (1 - 0.5 * a.toT / 0.7);   // takeoff is the slow stage; sore flies slower
    const want = a.target?.pass ? vmax : Math.min(vmax, Math.sqrt(2 * CFG.accel * 0.45 * dist));   // a dive does not brake
    let ax = (dx / dist * want - a.vx) * 3, ay = (dy / dist * want - a.vy) * 3;   // a softer steer: no jitter along a straight run
    const am = Math.hypot(ax, ay), lim = CFG.accel; if (am > lim) { ax *= lim / am; ay *= lim / am; }
    let az = clamp(((zGoal - a.z) * 2.5 - a.vz) * 4, -900, 900);
    a.sx = ax; a.sy = ay;
    if (a.flee > 0) { a.flee -= dt; ax = ay = 0; az = 400; a.vx *= 0.98; a.vy *= 0.98; }
    if (a.tumble > 0) { a.tumble -= dt; ax = 0; ay = CFG.size * 39 * 0.7; az = 0;   /* g at its scale, less the drag of open wings */ a.vx *= Math.max(0, 1 - dt * 1.4); }   // thrown: falling and spinning until it gets its wings
    // The final approach (last ~46 px): a minimum-jerk curve from where and how fast it is onto the spot, arriving at zero speed with
    // its feet on the ink: braking you can read, no overshoot, never below the perch (no toes through the letter), no snap at contact.
    // Never through someone: looking 0.35 s ahead, inside half a wingspan of a body it steers out and over it (a bird goes round
    // above), and any speed still carrying it into the body is taken off. Its own perch-to-be (a head it is landing on) is exempt.
    if (!live && !a.held && !(a.tumble > 0)) { const host = rideHost(), D = halfSpan() + 14, g = gapTo(a.x + a.vx * 0.35, a.y + a.vy * 0.35, bodyR(), host), g0 = gapTo(a.x, a.y, bodyR(), host);
      if (g && g.d < D) { const k = Math.min(2, 1 - g.d / D), f = 2600 * k * k; ax += g.nx * f * 0.7; ay += (g.ny * 0.7 - 0.7) * f; a.avoiding = g.id; } else a.avoiding = null;
      if (g0 && g0.d < D) { const vn = -(a.vx * g0.nx + a.vy * g0.ny); if (vn > 0) { const kk = Math.min(1, dt * 12); a.vx += g0.nx * vn * kk; a.vy += g0.ny * vn * kk; } }
      if (a.fin && g0 && g0.d < halfSpan() * 0.5) { a.fin = null; a.target = null; emit('ACTION', 'pulled up: someone in the way'); } }
    const finOK = landing && !live && !a.held && !(a.tumble > 0) && !(a.flee > 0) && !a.target?.pass;
    if (a.fin && (a.fin.sp !== landing || !finOK)) a.fin = null;
    if (finOK && !a.fin && dist < 46 && Math.abs(a.z - (zGoal || 0)) < 30) { const v = Math.hypot(a.vx, a.vy);
      a.fin = { t: 0, T: clamp(2.2 * dist / Math.max(v, 60), 0.26, 0.75), rx: a.x - goal.x, ry: a.y - goal.y, vx: a.vx, vy: a.vy, ax: a.ax || 0, ay: a.ay || 0, sp: landing }; }
    a.ax = ax; a.ay = ay;
    const wings = !live && !a.held && !a.fin && !(a.tumble > 0) && !(a.flee > 0) && !a.target?.pass && (a.flyFor = (a.flyFor || 0) + dt) < 14;   // 14 s without a landing: the plain steering brings it in
    if (wings) { if (a.avoiding) { a.vx += (ax - a.sx) * dt; a.vy += (ay - a.sy) * dt; } aero(dt, goal, zGoal, landing, vmax); }
    else if (live) { a.tumble = 0; ax = ay = az = 0; } else if (!a.fin) { a.vx += ax * dt; a.vy += ay * dt; a.vz += az * dt;
      if (!(a.tumble > 0) && !a.held) { const sv = Math.hypot(a.vx, a.vy), cap = CFG.maxSpeed * 1.5; if (sv > cap) { a.vx *= cap / sv; a.vy *= cap / sv; } } }   // a bird has a top speed, whatever pushed it
    const speed = Math.hypot(a.vx, a.vy), speed3 = Math.hypot(speed, a.vz);

    // Wingbeats: effort = fighting gravity + accelerating; the first beats after takeoff are the strongest.
    const lift = 700 - ay;
    const must = !!(a.flee || a.toT || a.clapT > 0 || (landing && dist < 60) || a.fin), glW = ((speed > 180 && a.vy > -20) || (a.glideWant && a.vy > 40 && speed > 100)) && lift < 900 && !must;
    // flap-flap-glide with hysteresis: a glide is held 0.35-0.8 s and a flapping bout lasts at least ~2 beats, so the wings never chatter between the two
    a.glHold = (a.glHold || 0) - dt;
    if (!wings && glW !== !!a.glide && (must || a.glHold <= 0)) { a.glide = glW; a.glHold = glW ? rand(0.35, 0.8) : 2.2 / CFG.flapHz; }   // a glide down on set wings; never into the touchdown
    const effort = clamp(lift / 900 + Math.hypot(ax, az) / 2000, 0.25, 1.4) * (1 + a.toT / 0.7) * (a.held ? 0.55 + (a.stress || 0) * 1.6 : 1)   // calm in the hand: slow wingbeats; frightened: frantic
      * (a.panic > 0 ? 1.6 : 1) * (a.ti > 0 ? 0.15 : 1) * (landing && dist < 60 ? 1.4 : 1) * (a.vy < -40 ? 1.25 : 1);   // panic: frantic; gone still: the wings barely move; the last 60 px: braking beats; climbing: quicker beats
    if (live) a.glide = false;
    if (!a.glide && !live && !wings) a.phase += dt * CFG.flapHz * effort;   // wingbeat cycles
    if (a.clapT > 0) { a.clapT -= dt; a.phase += dt * CFG.flapHz * 2; }   // clap-flight: extra loud beats
    const bob = a.glide || live ? 0 : Math.sin(a.phase * 2 * Math.PI) * 3.5 * Math.min(effort, 1.4) * (CFG.size / 82) * (landing ? clamp((dist - 4) / 60, 0, 1) : 1);   // the body heaves with each beat (scaled to the bird), stilled as the feet reach for the perch
    let sRoll = null, sPitch = null;
    if (live) {   // the body is where MuJoCo says it is
      const s = phys.st, S = phys.S;
      a.x = s.pos[0] / S; a.z = s.pos[1] / S; a.y = phys.H0 - s.pos[2] / S; a.vx = s.vel[0] / S; a.vz = s.vel[1] / S; a.vy = -s.vel[2] / S;
      a.phase = s.flapPh; sRoll = s.roll * 180 / Math.PI; sPitch = s.pitch * 180 / Math.PI;
    } else if (a.fin) {
      const Fn = a.fin; Fn.t = Math.min(Fn.T, Fn.t + dt); const T = Fn.T, u = Fn.t / T;
      const q = (x0, v0, a0) => { const c3 = -10 * x0 - 6 * v0 * T - 1.5 * a0 * T * T, c4 = 15 * x0 + 8 * v0 * T + 1.5 * a0 * T * T, c5 = -6 * x0 - 3 * v0 * T - 0.5 * a0 * T * T;
        return [x0 + v0 * T * u + 0.5 * a0 * T * T * u * u + c3 * u ** 3 + c4 * u ** 4 + c5 * u ** 5, (v0 * T + a0 * T * T * u + 3 * c3 * u * u + 4 * c4 * u ** 3 + 5 * c5 * u ** 4) / T]; };
      const [rx, vx] = q(Fn.rx, Fn.vx, Fn.ax), [ry, vy] = q(Fn.ry, Fn.vy, Fn.ay);
      const fromAbove = Fn.ry <= 0; a.x = goal.x + rx; a.y = goal.y + (fromAbove ? Math.min(0, ry) : ry); a.vx = vx; a.vy = !fromAbove || ry < 0 ? vy : Math.min(vy, 0);   // from above it never dips below the perch; from below it simply rises onto it (the clamp snapped a low approach up 24 px)
      a.z += ((zGoal || 0) - a.z) * Math.min(1, dt * 12); a.vz = 0;
    } else { a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; }
    if (a.held) {   // in your hand it stays in your hand: pinned to the cursor; only its wings and a small struggle show how it feels
      const H = a.heldBy === 'hugo' ? hugoHand() : null, hp0 = H || hand;
      const j = a.ti > 0 ? 0 : (a.stress || 0) * 10, tx = clamp(hp0.x + Math.sin(now / 61) * j, scrollX + 30, scrollX + innerWidth - 30), ty = clamp(hp0.y + 8 + Math.cos(now / 47) * j * 0.6, scrollY + 40, scrollY + innerHeight - 24), k = Math.min(1, dt * 30);
      a.vx = clamp((tx - a.x) * k / Math.max(dt, 1e-3), -900, 900); a.vy = clamp((ty - a.y) * k / Math.max(dt, 1e-3), -900, 900);
      a.x += (tx - a.x) * k; a.y += (ty - a.y) * k; a.z += -a.z * Math.min(1, dt * 10); a.vz = 0;
    }

    // Heading in 3D: side-on while crossing, front when it comes at you, back when it flies away.
    if (!wings && !a.fin) { if (a.vx * a.face < -60 || (!a.face && Math.abs(a.vx) > 40)) a.face = Math.sign(a.vx);   // hysteresis: no flip-flopping facing on a gentle curve
    const theta = Math.atan2(a.vz, Math.abs(a.vx) + 20) * 180 / Math.PI;
    let viewWant = speed3 < 90 ? 6 : clamp(theta / 15, -6, 6);
    if (landing && dist < 160) viewWant = Math.max(viewWant, 0);   // settle side-on or toward you for touchdown, never tail-on
    a.view += clamp(viewWant - a.view, -dt * 10, dt * 10); }
    else if (a.fin) a.view += clamp(clamp(a.view, 0, 3.5) - a.view, -dt * 9, dt * 9);
    // Bank into turns (roll leads, eases out), pitch with climb/dive, flare nose-up when braking to land.
    const lateral = speed > 30 ? (ax * -a.vy + ay * a.vx) / speed : 0;
    if (!wings) a.roll += ((a.fin ? 0 : clamp(lateral / 36, -34, 34)) - a.roll) * Math.min(1, dt * 7);   // it banks into every turn
    if (live) a.roll = sRoll * a.face;
    else if (a.tumble > 0) a.roll = (a.spin = (a.spin || 0) + 1000 * dt * (a.tumbleDir || 1)); else a.spin = 0;
    const brake = speed > 30 ? -(ax * a.vx + ay * a.vy) / speed : 0;
    const flu = landing ? clamp(1 - dist / 120, 0, 1) : 0, flare = landing ? clamp(Math.max(brake / 32 * flu, 44 * flu * flu * (3 - 2 * flu)), 0, 46) * (a.fin ? 1 - Math.pow(a.fin.t / a.fin.T, 3) : 1) : 0;   // nose up into the perch, rising smoothly, levelled as the feet take the weight
    a.pitchA = (a.pitchA ?? 0) + ((wings ? clamp(-a.climb * 0.55, -26, 30) - a.aoa : clamp(a.vy / 14, -20, 22)) - (a.pitchA ?? 0)) * Math.min(1, dt * 9);
    const pitch = live ? sPitch : a.pitchA * (a.fin ? 1 - a.fin.t / a.fin.T : 1) - flare;   // nose down when diving, up when climbing or braking

    let ground = a.y + 260;
    if (landing) { const pp = spotPos(landing); if (pp) ground = pp.y; }

    if (landing && ((a.fin && a.fin.t >= a.fin.T) || (!a.fin && dist < 3 && speed < 60 && Math.abs(a.z - (landing.z < 0 ? -60 : 0)) < 25) || (live && phys.st.perched && landPos && Math.hypot(a.x - landPos.x, a.y - landPos.y) < 90))) {
      a.ps = depthScale(a.z); a.z = a.vz = 0; a.yaw = clamp(a.view, 0, 6);
      a.fin = null; landOn(landing); a.target = null; return drawPerch(a.x, a.y, a.yaw, a.face, 'look', -0.02);
    }
    drawFly(a.x, a.y - bob, a.z, a.view, a.face, a.phase % 1, a.glide, pitch, a.roll * a.face, ground);
  }

  // Body contact (contact.js): a small light body. In flight it glances off Hugo and the mascot; coming down onto a standing
  // head it lands there and rides; perched, it is anchored but gets out of the way at once (no crouch) when walked into; a hard knock or a fast body brushing past sends it off in a panic.
  if (/[?&]debug/.test(location.search)) window.__doveSpot = () => (a && a.mode === 'perch' && a.spot ? { kind: a.spot.s.kind, edge: a.spot.s.edge, z: a.spot.z || 0, x: a.x, y: a.y, ink: a.spot.s.kind === 'hugo' ? null : feetOnInk(a.x, a.y), toes: R.toes && R.toesFor && R.toesFor.mode === 'perch' ? R.toes.map(t => ({ x: t.x - R.toesFor.x + a.x, y: t.y - R.toesFor.y + a.y })) : null, drawn: R.toes && R.toesFor && R.toesFor.mode === 'perch' ? R.toes : null, k: CFG.size / 82 } : null);   // read-only peek (ink_probe.py)
  if (window.CONTACT) {
    window.CONTACT.add('dove', () => { if (!a || a.held || a.hiddenUntil || corpse) return null; const r = CFG.size * 0.5, s = depthScale(a.z || 0), fly = a.mode !== 'perch';
      return { x: a.x, y: a.y + (fly ? R.bodyAbove || r : 0), r, headH: 2 * r, vx: fly ? a.vx : 0, vy: fly ? a.vy : 0, m: 0.03, lane: s >= 1 ? (s - 1) / 0.15 : -(1 - s) / 0.15,   // lane: its depth scale read as depth.js lanes (+-.15 a lane)
        fly: fly && !(a.tumble > 0) && !a.target?.hand && !a.target?.pass && !(a.wary > performance.now()), perch: !fly, ride: !fly && a.spot.s.kind === 'hugo' ? a.spot.s.who || 'hugo' : null }; },
      (dx, dy, dvx, dvy) => { if (a.mode === 'perch') { const hard = Math.hypot(dvx, dvy) > 60; a.crouch = -1; const away = Math.sign(dx || dvx) || (Math.random() < 0.5 ? -1 : 1), H = window.__hugo; let sp = null;
        for (const [tx, ty] of [[a.x + away * rand(130, 240), a.y - rand(10, 60)], [a.x + away * 320, a.y - 120], [a.x - away * 280, a.y - 160]]) {   // clear of whoever pushed it, never the letter next door
          const q = landingNear(tx, ty, a.spot); if (q && Math.hypot(q.x - a.x, q.y - a.y) > 90 && (!H || Math.hypot(q.x - H.x, q.y - H.y) > 110)) { sp = q; break; } } a.nudged = performance.now(); takeOff(sp ? { spot: sp, label: 'out of the way' } : null, hard ? 'knocked off its perch' : 'nudged off its perch', hard); return 0; } a.x += clamp(dx, -2.5, 2.5); a.y += clamp(dy, -2.5, 2.5); a.vx += clamp(dvx, -220, 220); a.vy += clamp(dvy, -220, 220); a.puffT = 0.5; return 1; });   // a glance off a body: a nudge it flies out of (an unclamped impulse once threw it at 12 000 px/s off the page for good)
    window.CONTACT.on('dove', (type, o) => { if (!a || a.held) return;
      // 'land': only on the head it actually came down on (a touch on Ricky or Zion landed it on Hugo's head 177 px away in one frame)
      if (type === 'land' && a.mode === 'fly' && (o.with === 'hugo' || o.with === 'void')) { const sp = { s: { kind: 'hugo', where: 'head', who: o.with }, dx: 0 }, hp = spotPos(sp); if (hp && Math.hypot(hp.x - a.x, hp.y - a.y) < CFG.size * 2 + 30) { a.z = a.vz = 0; a.yaw = clamp(a.view, 0, 6); landOn(sp); a.target = null; } }
      else if (type === 'startle' && a.mode === 'perch') { a.threat = { x: o.x, y: o.y, at: performance.now() }; if (!noticeD('body_fast', { x: o.x, y: o.y })) { a.jump = 0.3; a.wingT = 0.16; } }   // the kernel's startle, else a flinch
      else if (type === 'bump' && a.mode === 'fly') { a.puffT = 0.6; emit('PAGE', 'glanced off ' + (o.with === 'void' ? 'the Void mascot' : o.with === 'hugo' ? 'Hugo' : o.with)); }
    });
  }

  if (reduced) { // No flight for visitors who asked for less motion: perched face-on beside the first heading.
    const sp = landingNear(scrollX + innerWidth * 0.6, scrollY + 200);
    const pos = sp ? spotPos(sp) : { x: innerWidth - 80, y: 120 };
    drawPerch(pos.x, pos.y, 6, 1, 'look');
    if (hudLive()) hudId.innerHTML = '<b>SCION</b> · resting';
    speak('I am resting.', 6000);
    return;
  }
  // Others' asks (Hugo's offer of a perch, his shoo) go through its own act(): its body decides if it can.
  window.__scionAct = it => { if (!a || a.held || corpse) return 'is not here'; act({ ...it, source: 'other' }); return a.intent === it || a.intent?.do === it.do ? 'considers it' : 'ignores it'; };
  // Its own mind when no Mortal Agent owns it (every public visitor): the mind bond.js found (G.MIND_URL: hugo-mind.py
  // locally, the hosted Haiku mind on the public site), asked every ~15 s while it is alive and seen.
  { let mem = null; const hold = { until: 0 }, life = Math.random().toString(36).slice(2, 10); let busy = false, at = 0, last = null;
    setInterval(async () => {
      const now = performance.now();
      if (!window.MIND_URL || !window.askMind || busy || link.mode === 'agent' || !a || a.held || corpse || document.hidden || now - at < rand(13000, 17000)) return;
      busy = true; at = now; mem = mem || window.mindMemory();
      try {
        const o = perceive().observation;
        const r = await window.askMind({ who: 'dove', life, mind_mem: mem, mood: a.mood || 'content', ...o, contacts: window.CONTACT?.told('dove') || [],
          hugo_dancing: window.__hugoDance?.() || null, last_wish_result: last }, hold);
        if (!r || !a) return;
        const it = r.act === 'carry_on' ? null : { do: r.act === 'perch' ? 'perch_hugo_head' : r.act, target: r.target, why: r.thought, source: 'llm' };
        if (it) { link.mind = 'llm'; act(it); }
        last = `${r.act}${r.target ? ' ' + r.target : ''}: ${!it ? 'ok' : a.intent === it ? 'doing it' : 'could not'}`;
        window.mindRemember(mem, r, last);
      } finally { busy = false; }
    }, 1000); }
  if (new URLSearchParams(location.search).has('debug')) window.SCION_DEBUG = { get a() { return a; }, takeOff, landingNear, scanSurfaces, covers, get surfaces() { return surfaces; }, get ink() { return ink; } };
  // A background tab throttles page timers to once a minute, which the agent reads as the body losing power.
  // A worker's timer is not throttled, so the body keeps reporting while the tab is hidden.
  // The worker also keeps reporting the last thing the body sensed when this page's main thread is stalled (a heavy app
  // loading): the agent reads 8 s of silence as the body dying, and that was what made the dove die and come back.
  try {
    reporter = new Worker(URL.createObjectURL(new Blob([`let last = null, url = '', at = 0;
      onmessage = e => { last = e.data.body; url = e.data.url; at = Date.now(); };
      setInterval(() => { postMessage(0); if (last && Date.now() - at > 3000) fetch(url + '/api/body/sense', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: last }).catch(() => {}); }, 1000);`], { type: 'text/javascript' })));
    reporter.onmessage = linkTick;
  } catch { setInterval(linkTick, 1000); }
  (async () => {
    for (let i = 0; i < 3 && link.url && !link.up; i++) { await linkTick(); if (!link.up) await new Promise(r => setTimeout(r, 700)); }
    physConnect();
    if (window.MORTAL) await Promise.race([window.MORTAL.ready, new Promise(r => setTimeout(r, 1500))]);   // its being: loaded or newly born
    if (link.mode === 'local') { const t0 = performance.now(), w = () => { const H = window.__hugo; if ((H && H.bornOnce) || performance.now() - t0 > 1500) setTimeout(() => { if (!a && !corpse) birth(); }, 300 + Math.random() * 900); else setTimeout(w, 50); }; w(); }   // the entrance: 0.3-1.2 s after Hugo's cue (or 1.5 s without one: it circles until he is in)
    requestAnimationFrame(tick);
  })();
};
