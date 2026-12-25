// Ink: the only things on the page anything can rest on (owner 2026-12-18: "anything the colour of the background is emptiness/air;
// the letters, the section bars, lines and UI of the portfolio are the only physical points anything can anchor to").
// One rule for the dove and Hugo:
//  - text holds only where a letter's ink is: the per-column glyph tops (depth.js inkRuns), never a space, the gap between two
//    letters, or the line box above the glyphs;
//  - a box holds only where you can see it: a border in a colour off the page, a fill that stands off the page, or a picture.
//    A box whose fill is transparent or the page's own colour and that has no visible border is air.
// READ-ONLY on the page. Classic script (window.INK), after depth.js; node can require it (pure helpers).
(G => {
  const DOM = typeof document !== 'undefined';
  const rgba = c => { c = String(c || ''); const m = c.match(/[\d.]+/g) || [0, 0, 0, 0], k = /^color\(srgb/.test(c) ? 255 : 1;   // color(srgb r g b / a) is 0..1
    return [(+m[0] || 0) * k, (+m[1] || 0) * k, (+m[2] || 0) * k, m[3] == null ? 1 : +m[3]]; };
  // the page's own colour: the body's fill, else the root's, else white (what an unpainted canvas shows)
  let bgMemo = null, bgAt = 0;
  function pageBg(doc) {   // doc: another document (a same-origin frame) has its own page colour
    if (!DOM) return [255, 255, 255, 1];
    const own = !doc || doc === document; doc = doc || document;
    if (own && bgMemo && performance.now() - bgAt < 2000) return bgMemo;
    const v = doc.defaultView || window; let c = doc.body ? rgba(v.getComputedStyle(doc.body).backgroundColor) : [0, 0, 0, 0];
    if (c[3] < 0.5) c = rgba(v.getComputedStyle(doc.documentElement).backgroundColor);
    if (c[3] < 0.5) c = [255, 255, 255, 1];
    if (own) { bgAt = performance.now(); bgMemo = c; } return c;
  }
  // What one can see (owner 12-25: "empty black is empty"): a colour counts when it stands off what lies BEHIND it by at least LIMIT to 1 (the contrast of the reading rules, luminances). The page's
  // lines, 58 on 22, have 1.57; its dividers on the wide page, 38 on 22, have 1.19 and have to be searched for: air. (It was a sum of differences over 24, which let those through.)
  const LIMIT = 1.4, LIN = Float64Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), ch = v => LIN[v < 0 ? 0 : v > 255 ? 255 : Math.round(v)];
  const lum = c => 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2]), ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), over = (c, b, k = 1) => { const a = c[3] * k; return [c[0] * a + b[0] * (1 - a), c[1] * a + b[1] * (1 - a), c[2] * a + b[2] * (1 - a), 1]; };
  const differs = (c, bg, k = 1) => { bg = bg || pageBg(); const v = rgba(c); return v[3] * k >= 0.05 && ratio(lum(over(v, bg, k)), lum(bg)) >= LIMIT; };
  // the colour behind an element, its own fill on it, and how much of itself it shows: worked out from its parents, kept for 2 s
  let bMemo = new WeakMap(), bAt = 0;
  const back = e => { const n = performance.now(); if (n - bAt > 2000) { bMemo = new WeakMap(); bAt = n; } let m = bMemo.get(e); if (m) return m; const cs = getComputedStyle(e), p = e.parentElement, u = p ? back(p) : { own: pageBg(e.ownerDocument), show: 1 }, show = u.show * (+cs.opacity || 0), f = rgba(cs.backgroundColor);
    m = { behind: u.own, own: f[3] > 0 ? over(f, u.own, show) : u.own, show }; bMemo.set(e, m); return m; };
  const behind = e => back(e).behind;
  // a box you can see as a whole: a fill off what is behind it. A gradient only if each of its colours is; a frame by its own page's colour; a picture where its own pixels are (picture() below), so never as
  // a box; a film, a drawing, a WebGL layer: nobody can tell from here where they show something, so air
  const filled = (e, cs, bg) => { bg = bg || behind(e); if (/^(IMG|PICTURE|VIDEO|CANVAS|OBJECT|svg)$/.test(e.tagName) || e.ownerSVGElement) return false; const k = back(e).show; if (differs(cs.backgroundColor, bg, k)) return true;
    if (e.tagName === 'IFRAME') { try { const b = e.contentDocument && e.contentDocument.body; return !!b && differs(`rgb(${pageBg(e.contentDocument).slice(0, 3).join(',')})`, bg, k); } catch { return false; } }
    const im = cs.backgroundImage; if (!im || !/gradient\(/.test(im) || /url\(/.test(im) || !/^0(%|px)? 0(%|px)?$/.test(cs.backgroundPosition) || !/^auto$/.test(cs.backgroundSize)) return false; const C = im.match(/(rgba?|color)\([^)]*\)/g); return !!C && C.every(c => differs(c, bg, k)); };
  // one edge you can see: a border on that side, wide, drawn and coloured off what is behind it
  const edge = (cs, side, bg, k = 1) => parseFloat(cs[`border${side}Width`]) > 0 && !/^(none|hidden)$/.test(cs[`border${side}Style`]) && differs(cs[`border${side}Color`], bg, k);
  // the top / bottom edge of an element holds weight only where it is drawn
  const topSolid = (e, cs = getComputedStyle(e), bg = behind(e)) => filled(e, cs, bg) || edge(cs, 'Top', bg, back(e).show);
  const bottomSolid = (e, cs = getComputedStyle(e), bg = behind(e)) => !filled(e, cs, bg) && edge(cs, 'Bottom', bg, back(e).show);   // (the underside of a filled box is no floor)
  const visibleBox = (e, cs = getComputedStyle(e), bg = behind(e)) => filled(e, cs, bg) || ['Top', 'Bottom', 'Left', 'Right'].every(s => edge(cs, s, bg, back(e).show)) || (e.tagName === 'IMG' && !!picTop(e));
  // letters you can see: shown (no hidden / zero-opacity ancestor) and painted in a colour off the page; text faded out, clipped
  // to nothing or drawn in the page colour is air
  const textInk = (e, cs = getComputedStyle(e)) => {
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const fill = cs.webkitTextFillColor && !/^(currentcolor)?$/i.test(cs.webkitTextFillColor) ? cs.webkitTextFillColor : cs.color;
    const b = back(e); return differs(fill, b.own, b.show) || (parseFloat(cs.webkitTextStrokeWidth) > 0 && differs(cs.webkitTextStrokeColor, b.own, b.show));
  };

  // ---- pictures: where their own pixels are, read piece by piece as they are asked for (a picture drawn "contain" in a square box is smaller than its box; its own black is as empty as the page's: 12-25,
  // Ricky stood on the empty black above a project picture). x, y in px from the element's corner.
  const PS = 48, PK = 2, pics = new WeakMap(); let pCv = null;
  function picture(e, r = e.getBoundingClientRect()) {
    const src = e.currentSrc || e.src || '', o = pics.get(e); if (o && o.src === src && Math.abs(o.W - r.width) < 0.5 && Math.abs(o.H - r.height) < 0.5) return o;
    if (!e.complete || !e.naturalWidth || !r.width) return null; const s = getComputedStyle(e), n = k => parseFloat(s[k]) || 0, x0 = n('borderLeftWidth') + n('paddingLeft'), y0 = n('borderTopWidth') + n('paddingTop'), w = r.width - x0 - n('borderRightWidth') - n('paddingRight'), h = r.height - y0 - n('borderBottomWidth') - n('paddingBottom'), nw = e.naturalWidth, nh = e.naturalHeight;
    const fit = s.objectFit, k = fit === 'contain' ? Math.min(w / nw, h / nh) : fit === 'cover' ? Math.max(w / nw, h / nh) : fit === 'none' ? 1 : fit === 'scale-down' ? Math.min(1, w / nw, h / nh) : 0, dw = k ? nw * k : w, dh = k ? nh * k : h, [px, py] = (s.objectPosition || '50% 50%').split(' ').map((v, i) => (v.endsWith('%') ? parseFloat(v) / 100 * (i ? h - dh : w - dw) : parseFloat(v) || 0));
    const b = back(e), f = (re, z) => { const m = re.exec(s.filter); return m ? (m[2] ? m[1] / 100 : +m[1]) : z; }, inv = f(/invert\(([\d.]+)(%?)\)/, 0);
    const P = { e, src, W: r.width, H: r.height, x0, y0, w, h, dx: x0 + px, dy: y0 + py, dw, dh, b: b.own, lb: lum(b.behind), box: differs(s.backgroundColor, b.behind, b.show), k: b.show * f(/opacity\(([\d.]+)(%?)\)/, 1), dim: f(/brightness\(([\d.]+)(%?)\)/, 1), inv, rad: radii(s, r.width, r.height), T: new Map(), top: undefined };
    pics.set(e, P); return P; }
  function picPixel(P, X, Y) {
    if (X < 0 || Y < 0 || X >= P.W || Y >= P.H) return false; if (P.rad && !hitItem({ k: 'r', l: 0, t: 0, r: P.W, b: P.H, rad: P.rad }, X, Y)) return false;
    if (X < P.x0 || Y < P.y0 || X >= P.x0 + P.w || Y >= P.y0 + P.h || X < P.dx || Y < P.dy || X >= P.dx + P.dw || Y >= P.dy + P.dh) return P.box;
    const tx = Math.floor(X / PS), ty = Math.floor(Y / PS), key = ty * 4096 + tx; let t = P.T.get(key);
    if (!t) { t = new Uint8Array(PS * PK * PS * PK); P.T.set(key, t); try { pCv ||= Object.assign(document.createElement('canvas'), { width: PS * PK, height: PS * PK }).getContext('2d', { willReadFrequently: true }); pCv.setTransform(1, 0, 0, 1, 0, 0); pCv.clearRect(0, 0, PS * PK, PS * PK); pCv.setTransform(PK, 0, 0, PK, -tx * PS * PK, -ty * PS * PK); pCv.drawImage(P.e, P.dx, P.dy, P.dw, P.dh);
        const d = pCv.getImageData(0, 0, PS * PK, PS * PK).data; for (let i = 0, j = 0; j < t.length; i += 4, j++) { const v = c => { const q = d[i + c] * (1 - P.inv) + (255 - d[i + c]) * P.inv; return q * P.dim; }; t[j] = ratio(lum(over([v(0), v(1), v(2), d[i + 3] / 255], P.b, P.k)), P.lb) >= LIMIT ? 1 : 0; } } catch { /* a picture that may not be read stays air */ } }
    return t[Math.floor((Y - ty * PS) * PK) * PS * PK + Math.floor((X - tx * PS) * PK)] === 1; }
  // the top of what a picture shows: runs [{ x1, x2, top }] from its corner, one per stretch of the same height; columns whose picture begins far below the rest are left out. null: nothing to see there (yet)
  function picTop(e) { const P = picture(e); if (!P) return null; if (P.top !== undefined) return P.top; const tops = [], N = Math.floor(P.W);
    for (let x = 0; x < N; x++) { let y = 0; const Y = Math.min(P.H, P.H * 0.6 + 8); while (y < Y && !picPixel(P, x + 0.5, y + 0.25)) y += 0.5; tops.push(y < Y ? y : Infinity); }
    const so = tops.filter(isFinite).sort((a, b) => a - b); if (so.length < N * 0.3) return (P.top = null); const y0 = so[Math.floor(so.length * 0.1)], L = [];
    for (let x = 0; x < N; x++) { const t = tops[x]; if (!(t <= y0 + 14)) continue; const l = L[L.length - 1]; if (l && l.x2 === x && Math.abs(l.top - t) < 0.75) { l.x2 = x + 1; l.top = Math.min(l.top, t); } else L.push({ x1: x, x2: x + 1, top: t }); }
    return (P.top = L.length ? L : null); }

  // ---- text: runs [{x1, x2, top}] (one line, any frame of reference) are the only support on a line of letters
  // the ink top exactly under x (a foot over a space or between letters gets null: air)
  function topAt(runs, x) { let y = null; if (runs) for (const u of runs) if (x >= u.x1 && x <= u.x2 && (y === null || u.top < y)) y = u.top; return y; }
  // the highest ink top anywhere in [x1, x2] (a body wider than one stroke rests on the tallest letter it covers), null if none
  function topIn(runs, x1, x2) { let y = null; if (runs) for (const u of runs) if (u.x2 >= x1 && u.x1 <= x2 && (y === null || u.top < y)) y = u.top; return y; }
  // the ink point nearest x within [lo, hi]: x moved onto the nearest run (inset by m so the foot is over ink, not its edge);
  // runs at least minW wide are preferred (a hairline serif is a poor seat). Returns { x, top } or null.
  function snap(runs, x, lo = -Infinity, hi = Infinity, minW = 0, m = 1) {
    if (!runs) return null; let best = null, bd = Infinity;
    for (const pass of minW > 0 ? [minW, 0] : [0]) {
      for (const u of runs) { if (u.x2 - u.x1 < pass) continue;
        const a = Math.max(u.x1 + Math.min(m, (u.x2 - u.x1) / 2), lo), b = Math.min(u.x2 - Math.min(m, (u.x2 - u.x1) / 2), hi); if (b < a) continue;
        const px = Math.max(a, Math.min(b, x)), d = Math.abs(px - x); if (d < bd) { bd = d; best = { x: px, top: topAt(runs, px) ?? u.top }; } }
      if (best) return best;
    }
    return null;
  }
  // the extent a line's ink covers (its first letter's left to its last letter's right): the line box's side bearings and
  // trailing spaces are air
  const span = runs => (runs && runs.length ? { x1: Math.min(...runs.map(u => u.x1)), x2: Math.max(...runs.map(u => u.x2)) } : null);
  // ================================================================ the ink mask (owner 2026-12-19: a HARD invariant, not heuristics)
  // One answer, in page px, to "is anything here": the glyphs' own pixels (each text node drawn again, glyph by glyph, at the place
  // the layout put it, in its computed font), the exact painted rect of a visible fill or picture (its rounded corners cut away), and the
  // exact drawn rect of each visible border side. Line boxes, padding, margins, line-height and transparent or page-coloured boxes
  // are never in it. Every resting contact of every being is checked against it (hugo3d.js inkGuard, dove-agent.js perchTick).
  // (the bar at the top stays with the window, this index with the page: taken in, it was ink at the place it had before the last scroll)
  const SKIP = '#scion-hud,#scion-say,#scion-ask,#scion-dove,#hugo-hit,#hugo-hud,#agent-layer,script,style,noscript,template,canvas,svg,.agent-ui,.castph,.msheet:not(.on),nav[aria-label="Sections"]';
  const KS = 2, AMIN = 110, PAD = 4, CELL = 128;   // raster: 2 subpixels per CSS px, a subpixel is ink from ~43 % coverage; PAD: glyph overhang past its box
  // -- the glyph raster of one text node: per client rect { W, H, a: Uint8Array (1 = ink) at KS per px, tops: Float32Array per CSS column }
  let rMemo = new WeakMap(), rCtx = null, rN = 0;
  function charTx(c, tt, prev) { return tt === 'uppercase' ? c.toUpperCase() : tt === 'lowercase' ? c.toLowerCase() : tt === 'capitalize' && (!prev || /\s/.test(prev)) ? c.toUpperCase() : c; }
  function raster(node, el) {
    if (!DOM || !node || node.nodeType !== 3 || !el) return null;
    const cs = getComputedStyle(el), font = `${cs.fontStyle} ${cs.fontVariantCaps === 'small-caps' ? 'small-caps ' : ''}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const rg = node.ownerDocument.createRange(); rg.selectNodeContents(node); const rects = [...rg.getClientRects()].filter(r => r.width > 0 && r.height > 0);
    const text = node.textContent, key = font + '|' + cs.textTransform + '|' + text + '|' + rects.map(r => r.width.toFixed(1) + 'x' + r.height.toFixed(1)).join(';');
    const m0 = rMemo.get(node); if (m0 && m0.key === key) return m0.lines;
    rCtx = rCtx || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const g = rCtx; g.setTransform(1, 0, 0, 1, 0, 0); g.font = font; const fm = g.measureText('Hg'), fA = fm.fontBoundingBoxAscent || 0, fD = fm.fontBoundingBoxDescent || 0;
    const L = rects.map(r => ({ r, ch: [] }));
    for (let i = 0; i < text.length; i++) {
      const cp = text.codePointAt(i), n = cp > 0xffff ? 2 : 1, c = text.slice(i, i + n); if (n === 2) i++;
      if (/\s/.test(c)) continue;
      rg.setStart(node, i - n + 1); rg.setEnd(node, i + 1); const cr = rg.getClientRects()[0]; if (!cr || !cr.width) continue;
      const li = L.findIndex(q => Math.abs(cr.top - q.r.top) < 2 && cr.left >= q.r.left - 1 && cr.right <= q.r.right + 1); if (li < 0) continue;
      L[li].ch.push({ c: charTx(c, cs.textTransform, text[i - n]), x: cr.left - L[li].r.left });
    }
    const lines = L.map(({ r, ch }) => {
      const W = Math.ceil((r.width + 2 * PAD) * KS), H = Math.ceil((r.height + 2 * PAD) * KS); let s = r.height / ((fA + fD) || r.height); if (Math.abs(s - 1) < 0.1) s = 1;   // a transformed (scaled) line draws its glyphs scaled
      const base = (r.height - (fA + fD) * s) / 2 + fA * s, a = new Uint8Array(W * H), cols = Math.ceil(r.width + 2 * PAD), tops = new Float32Array(cols).fill(NaN);
      if (ch.length && W > 0 && H > 0 && W * H < 4e6) {
        g.canvas.width = W; g.canvas.height = H; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
        if ('letterSpacing' in g) g.letterSpacing = '0px';   // the layout's own char positions carry the spacing
        for (const q of ch) { g.setTransform(KS * s, 0, 0, KS * s, (PAD + q.x) * KS, (PAD + base) * KS); g.fillText(q.c, 0, 0); }
        const d = g.getImageData(0, 0, W, H).data; for (let p = 0; p < W * H; p++) a[p] = d[p * 4 + 3] > AMIN ? 1 : 0;
        for (let cx = 0; cx < cols; cx++) for (let y = 0; y < H; y++) { let hit = 0; for (let k = 0; k < KS && !hit; k++) { const X = cx * KS + k; hit = X < W && a[y * W + X]; } if (hit) { tops[cx] = y / KS - PAD; break; } }
      }
      return { W, H, a, tops, cols };
    });
    rMemo.set(node, { key, lines }); if (++rN > 4000) { rMemo = new WeakMap(); rN = 0; }
    return lines;
  }
  // a text node's ink runs per client rect (relative to that rect's left / top), from its raster: one run per stretch of columns whose
  // ink tops agree within half a px (the slope of an O is many runs, never its crown's height carried out over air)
  function runsFor(el, node) {
    const lines = raster(node, el); if (!lines) return null;
    return lines.map(q => { const out = []; let u = null;
      for (let cx = 0; cx < q.cols; cx++) { const v = q.tops[cx]; if (v !== v) { u = null; continue; } const x = cx - PAD;
        if (u && Math.abs(u.t0 - v) <= 0.5) { u.x2 = x + 1; u.top = Math.min(u.top, v); } else out.push(u = { x1: x, x2: x + 1, top: v, t0: v }); }
      return out.map(({ x1, x2, top }) => ({ x1, x2, top })); });
  }
  // -- the page's ink, indexed in page px cells
  let grid = new Map(), dirty = true, builtAt = -1e9, items = 0, pList = [];
  const cellsOf = (l, t, r, b, f) => { for (let cx = Math.floor(l / CELL); cx <= Math.floor(r / CELL); cx++) for (let cy = Math.floor(t / CELL); cy <= Math.floor(b / CELL); cy++) f(cx * 1000003 + cy); };
  const radii = (cs, w, h) => ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => { const v = cs[`border${k}Radius`] || '0', p = parseFloat(v) || 0; return Math.min(/%/.test(v) ? p / 100 * Math.min(w, h) : p, w / 2, h / 2); });
  // -- ::before / ::after: what CSS draws is ink like the rest. Text (a counter, a label, a "+") is drawn glyph by glyph in its own font at
  // the box the layout gives it; a dot, a bar or a ring is its box (corners cut, a ring's inside air). Its box: absolute ones from their
  // containing block and insets (used values); in-flow ones beside the element's first / last text (inline) or at its content box (a
  // block or grid item). What cannot be placed exactly is taken as its whole glyph box, never as air.
  const pxv = v => (v && v !== 'auto' && v !== 'none' ? parseFloat(v) : null);
  function pseudoText(e, pcs) {
    const c = pcs.content; if (!c || c === 'none' || c === 'normal') return null; let out = '', any = false;
    for (const m of c.matchAll(/"((?:[^"\\]|\\.)*)"|attr\(([^)]+)\)|counters?\(([^,)]+)(?:,\s*([^)]+))?\)/g)) { any = true;
      if (m[1] != null) out += m[1].replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\(.)/g, '$1');
      else if (m[2]) out += e.getAttribute(m[2].trim()) || '';
      else { let n = 1; for (let p = e.previousElementSibling; p; p = p.previousElementSibling) if (p.tagName === e.tagName && getComputedStyle(p).display !== 'none') n++;   // counter: its place among its shown siblings
        out += /leading-zero/.test(m[4] || '') && n < 10 ? '0' + n : String(n); } }
    return any ? out : null;
  }
  const fontOf = pcs => `${pcs.fontStyle} ${pcs.fontWeight} ${pcs.fontSize} ${pcs.fontFamily}`;
  function textW(pcs, text) { rCtx = rCtx || document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const g = rCtx; g.setTransform(1, 0, 0, 1, 0, 0); g.font = fontOf(pcs); if ('letterSpacing' in g) g.letterSpacing = pcs.letterSpacing === 'normal' ? '0px' : pcs.letterSpacing;
    const m = g.measureText(text); return { w: m.width, a: m.fontBoundingBoxAscent || 0, d: m.fontBoundingBoxDescent || 0 }; }
  function pseudo(e, cs, er, which, put, sx, sy, bg, clip) {
    const S0 = e.offsetWidth > 0 ? er.width / e.offsetWidth : 1, S = Math.abs(S0 - 1) < 0.01 ? 1 : S0, pv = v => { const n = pxv(v); return n == null ? null : n * S; };   // S: a transformed (scaled) ancestor scales what CSS draws too (the phone mock-ups)
    const pcs = getComputedStyle(e, which); if (!pcs.content || pcs.content === 'none' || pcs.content === 'normal' || pcs.display === 'none') return;
    if (pcs.visibility === 'hidden' || (+pcs.opacity < 0.05 && pcs.animationName === 'none')) return;   // an animated fade (a blink, a ping) is there most of the time: ink
    const raw = pseudoText(e, pcs), tt = pcs.textTransform, text = raw == null ? '' : tt === 'uppercase' ? raw.toUpperCase() : tt === 'lowercase' ? raw.toLowerCase() : raw;
    const glyphs = /\S/.test(text) && differs(pcs.color, bg), fill = differs(pcs.backgroundColor, bg) || (pcs.backgroundImage && /linear-gradient/.test(pcs.backgroundImage) && !!solidLayers(pcs, 1e4, 1e4));
    const ring = !fill && ['Top', 'Right', 'Bottom', 'Left'].every(sd => edge(pcs, sd, bg)), sides = !fill && !ring && ['Top', 'Right', 'Bottom', 'Left'].some(sd => edge(pcs, sd, bg));
    if (!glyphs && !fill && !ring && !sides) return;
    const pad = sd => pv(pcs[`padding${sd}`]) || 0, bw = sd => pv(pcs[`border${sd}Width`]) || 0, tm0 = text ? textW(pcs, text.split('\n').reduce((a, b) => (b.length > a.length ? b : a), '')) : { w: 0, a: 0, d: 0 }, tm = { w: tm0.w * S, a: tm0.a * S, d: tm0.d * S };
    let W = pv(pcs.width), H = pv(pcs.height), x, y;
    if (pcs.position === 'absolute' || pcs.position === 'fixed') {
      let cb = e; while (cb.parentElement && cb !== document.body && getComputedStyle(cb).position === 'static') cb = cb.parentElement;
      const cr = cb === e ? er : cb.getBoundingClientRect(), ccs = cb === e ? cs : getComputedStyle(cb), P = { l: cr.left + (pv(ccs.borderLeftWidth) || 0), t: cr.top + (pv(ccs.borderTopWidth) || 0), r: cr.right - (pv(ccs.borderRightWidth) || 0), b: cr.bottom - (pv(ccs.borderBottomWidth) || 0) };
      const L = pv(pcs.left), Rr = pv(pcs.right), T = pv(pcs.top), B = pv(pcs.bottom);
      if (W == null) W = L != null && Rr != null ? P.r - Rr - P.l - L : tm.w + pad('Left') + pad('Right');
      if (H == null) H = T != null && B != null ? P.b - B - P.t - T : (tm.a + tm.d) + pad('Top') + pad('Bottom');
      x = L != null ? P.l + L : Rr != null ? P.r - Rr - W : P.l; y = T != null ? P.t + T : B != null ? P.b - B - H : P.t;
    } else {
      if (W == null) W = tm.w + pad('Left') + pad('Right') + bw('Left') + bw('Right');
      const rg = document.createRange(), tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      let first = null, last = null; for (let n; (n = tw.nextNode());) { if (!first) first = n; last = n; }
      const inline = /^inline/.test(pcs.display) && !/^(grid|inline-grid|flex|inline-flex)$/.test(cs.display), em0 = textW(cs, 'Hg'), em = { a: em0.a * S, d: em0.d * S };
      if (inline && (which === '::before' ? first : last)) {   // beside the element's own first / last letters, on that line's baseline
        rg.selectNodeContents(which === '::before' ? first : last); const rs = [...rg.getClientRects()].filter(q => q.width > 0), a = which === '::before' ? rs[0] : rs[rs.length - 1]; if (!a) return;
        x = which === '::before' ? a.left - (pv(pcs.marginRight) || 0) - W : a.right + (pv(pcs.marginLeft) || 0);
        const base = a.top + (a.height - (em.a + em.d)) / 2 + em.a;   // the line's baseline (the content area is centred on the reported rect)
        if (H == null || pcs.display === 'inline') { H = tm.a + tm.d; y = base - tm.a; }
        else y = base - (pv(pcs.verticalAlign) || 0) - H;   // an inline-block with no text: its bottom margin edge on the baseline, raised by vertical-align
      } else {   // a block, grid or flex item: at the element's content box (before) or its end (after)
        const cl = er.left + (pv(cs.borderLeftWidth) || 0) + (pv(cs.paddingLeft) || 0), ct = er.top + (pv(cs.borderTopWidth) || 0) + (pv(cs.paddingTop) || 0);
        if (H == null) H = tm.a + tm.d + pad('Top') + pad('Bottom');
        x = which === '::before' ? cl : er.right - (pv(cs.borderRightWidth) || 0) - (pv(cs.paddingRight) || 0) - W; y = which === '::before' ? ct : er.bottom - (pv(cs.borderBottomWidth) || 0) - (pv(cs.paddingBottom) || 0) - H;
      }
    }
    if (!(W > 0) || !(H > 0)) return;
    { const m = /^matrix\(([^)]+)\)/.exec(pcs.transform || ''); if (m) { const [a, , , d, tx, ty] = m[1].split(',').map(Number); if (a > 0 && d > 0) { x += W / 2 - W * a / 2 + tx * S; y += H / 2 - H * d / 2 + ty * S; W *= a; H *= d; } } }   // its own scale / shift (a ring's ping), about its centre
    { const cx = x + W / 2, cy = y + H / 2;   // painted over (a loaded app's frame over its "loading" label): not seen, so air. Only judged in view
      if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight) { const hit = document.elementFromPoint(cx, cy), zi = v => (v === 'auto' ? 0 : +v || 0);
        if (hit && hit !== e && !hit.closest(SKIP) && !hit.contains(e)) {
          if (!e.contains(hit)) return;   // another box over it
          let z = -Infinity; for (let p = hit; p && p !== e; p = p.parentElement) { const c = getComputedStyle(p); if (c.position !== 'static') z = Math.max(z, zi(c.zIndex)); }
          if (pcs.position !== 'static' ? z > zi(pcs.zIndex) : z > -Infinity || which === '::before') return; } } }   // its own content over it: a raised child, or (::before) anything in flow after it
    const l = x + sx, t = y + sy, rad = radii(pcs, W, H);
    const layers = fill && !differs(pcs.backgroundColor, bg) ? solidLayers(pcs, W / S, H / S) : null;   // bars drawn as solid gradient layers (the phone's signal bars): each its own rect, the gaps air
    if (layers) for (const g of layers) put({ k: 'r', l: l + g.x * S, t: t + g.y * S, r: l + (g.x + g.w) * S, b: t + (g.y + g.h) * S, clip, el: e, pseudo: which });
    else if (fill) put({ k: 'r', l, t, r: l + W, b: t + H, rad, clip, el: e, pseudo: which });
    else if (ring) put({ k: 'r', l, t, r: l + W, b: t + H, rad, hole: Math.min(bw('Top'), bw('Left')), clip, el: e, pseudo: which });
    else if (sides) { for (const sd of ['Top', 'Bottom']) if (edge(pcs, sd, bg)) put({ k: 'r', l, t: sd === 'Top' ? t : t + H - bw(sd), r: l + W, b: sd === 'Top' ? t + bw(sd) : t + H, clip, el: e });
      for (const sd of ['Left', 'Right']) if (edge(pcs, sd, bg)) put({ k: 'r', l: sd === 'Left' ? l : l + W - bw(sd), t, r: sd === 'Left' ? l + bw(sd) : l + W, b: t + H, clip, el: e }); }
    if (glyphs) {   // its letters, placed in its box: centred for a grid / flex box that centres them, else from its padded top-left
      const lines = text.split(/\n/), lh = pv(pcs.lineHeight) || (tm.a + tm.d), cx = /center/.test(pcs.placeItems + pcs.justifyContent + pcs.justifyItems + pcs.textAlign), cy = /center/.test(pcs.placeItems + pcs.alignItems + pcs.alignContent);
      const iw = W - pad('Left') - pad('Right') - bw('Left') - bw('Right'), ih = H - pad('Top') - pad('Bottom') - bw('Top') - bw('Bottom'), th = lh * lines.length;
      const ox = l + bw('Left') + pad('Left'), oy = t + bw('Top') + pad('Top') + (cy ? Math.max(0, (ih - th) / 2) : 0);
      const L2 = lines.map((s, i) => { const w = textW(pcs, s).w * S; return { s, x: cx ? ox + Math.max(0, (iw - w) / 2) : ox, base: oy + i * lh + (lh - (tm.a + tm.d)) / 2 + tm.a, w }; });
      const gl = Math.min(...L2.map(q => q.x)), gr = Math.max(...L2.map(q => q.x + q.w)), gt = oy, gb = oy + th;
      put({ k: 'g', l: gl, t: gt, r: gr, b: gb, font: fontOf(pcs), ls: pcs.letterSpacing, sc: S, lines: L2, clip, el: e, pseudo: which });
    }
  }
  // background layers that are each one flat colour (linear-gradient(c, c)), not repeated, with px positions and sizes: their rects; else null
  function solidLayers(pcs, W, H) {
    const imgs = pcs.backgroundImage.match(/linear-gradient\((?:[^()]|\([^()]*\))*\)/g); if (!imgs) return null;
    const split = v => v.split(/,(?![^(]*\))/).map(x => x.trim()), pos = split(pcs.backgroundPosition), size = split(pcs.backgroundSize), rep = split(pcs.backgroundRepeat), out = [];
    for (let i = 0; i < imgs.length; i++) { const cols = imgs[i].match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}|\b[a-z]+\b(?=\s*[,)])/gi) || []; if (new Set(cols.map(c => c.replace(/\s/g, ''))).size > 1) return null;
      const r = rep[i % rep.length] || '', sz = (size[i % size.length] || '').split(/\s+/), ps = (pos[i % pos.length] || '').split(/\s+/);
      if (!/no-repeat/.test(r) || sz.length < 2 || !sz.every(v => /px$/.test(v)) || !ps.every(v => /px$/.test(v))) return null;
      out.push({ x: parseFloat(ps[0]), y: parseFloat(ps[1] || ps[0]), w: Math.min(parseFloat(sz[0]), W), h: Math.min(parseFloat(sz[1]), H) }); }
    return out;
  }
  function rasterPseudo(q) {   // a pseudo-element's letters, drawn at their place (as raster() does for text nodes)
    const W = Math.ceil((q.r - q.l + 2 * PAD) * KS), H = Math.ceil((q.b - q.t + 2 * PAD) * KS); if (!(W > 0 && H > 0) || W * H > 4e6) return null;
    rCtx = rCtx || document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const g = rCtx;
    g.canvas.width = W; g.canvas.height = H; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.font = q.font; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
    if ('letterSpacing' in g) g.letterSpacing = q.ls === 'normal' ? '0px' : q.ls;
    for (const L of q.lines) { const k = KS * (q.sc || 1); g.setTransform(k, 0, 0, k, (L.x - q.l + PAD) * KS, (L.base - q.t + PAD) * KS); g.fillText(L.s, 0, 0); }
    const d = g.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) a[p] = d[p * 4 + 3] > AMIN ? 1 : 0;
    return { W, H, a };
  }
  function build() {
    const sx = scrollX, sy = scrollY, memo = new Map(), clips = new Map(), vis = new Map(); grid = new Map(); items = 0;
    const clipOf = n => { const c = G.DEPTH ? G.DEPTH.clipOf(n, memo) : null; if (!c) return null; if (!clips.has(c)) { const r = c.getBoundingClientRect(); clips.set(c, { l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy }); } return clips.get(c); };
    const put = q => { items++; cellsOf(q.l - PAD, q.t - PAD, q.r + PAD, q.b + PAD, k => { const a = grid.get(k); if (a) a.push(q); else grid.set(k, [q]); }); };
    const shown = e => { if (vis.has(e)) return vis.get(e); const v = !e.closest(SKIP) && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true })); vis.set(e, v); return v; };
    for (const e of document.body.querySelectorAll('*')) {
      if (!shown(e)) continue;
      const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) continue;
      const cs = getComputedStyle(e), l = r.left + sx, t = r.top + sy, R = r.right + sx, B = r.bottom + sy, clip = clipOf(e);
      const bk = back(e), bh = bk.behind; for (const which of ['::before', '::after']) pseudo(e, cs, r, which, put, sx, sy, bk.own, clip);   // the owner's UI drawn by CSS (list numbers, live dots, rings, labels, the phone's clock): ink too
      if (e.tagName === 'IMG') { const P = picture(e, r); if (P) put({ k: 'p', l, t, r: R, b: B, P, clip, el: e }); }
      if (filled(e, cs, bh)) { put({ k: 'r', l, t, r: R, b: B, rad: radii(cs, r.width, r.height), clip, el: e }); continue; }   // a painted box: all of it (its padding is painted too)
      const w = s => parseFloat(cs[`border${s}Width`]) || 0;
      if (edge(cs, 'Top', bh, bk.show)) put({ k: 'r', l, t, r: R, b: t + w('Top'), clip, el: e });
      if (edge(cs, 'Bottom', bh, bk.show)) put({ k: 'r', l, t: B - w('Bottom'), r: R, b: B, clip, el: e });
      if (edge(cs, 'Left', bh, bk.show)) put({ k: 'r', l, t, r: l + w('Left'), b: B, clip, el: e });
      if (edge(cs, 'Right', bh, bk.show)) put({ k: 'r', l: R - w('Right'), t, r: R, b: B, clip, el: e });
    }
    for (const s of document.querySelectorAll('#mast .ibtn svg')) {   // the contact row's drawn icons: their own outline (an envelope, a disc), not the box around it
      const p = s.firstElementChild, r = p && s.checkVisibility && s.checkVisibility() ? p.getBoundingClientRect() : null; if (!r || !r.width) continue;
      put({ k: 'r', l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy, rad: s.classList.contains('fill') ? Array(4).fill(r.width / 2) : null, clip: null, el: s }); }
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.textContent.trim() && n.parentElement && shown(n.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const inkEl = new Map(), rg = document.createRange();
    for (let n; (n = tw.nextNode());) {
      const el = n.parentElement; if (!inkEl.has(el)) inkEl.set(el, textInk(el)); if (!inkEl.get(el)) continue;
      rg.selectNodeContents(n); const clip = clipOf(n); let li = 0;
      for (const r of rg.getClientRects()) { if (r.width <= 0 || r.height <= 0) continue; put({ k: 't', l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy, node: n, el, li: li++, clip }); }
    }
    dirty = false; builtAt = performance.now();
  }
  const ensure = () => { if (!DOM) return false; const now = performance.now(); if ((dirty && now - builtAt > 50) || now - builtAt > 2500) build(); return true; };
  // the one test: is (x, y) (page px) ink
  function hitItem(q, x, y) {
    if (q.clip && (x < q.clip.l || x >= q.clip.r || y < q.clip.t || y >= q.clip.b)) return false;
    if (q.k === 'p') return picPixel(q.P, x - q.l, y - q.t);
    if (q.k === 'r') { if (x < q.l || x >= q.r || y < q.t || y >= q.b) return false;
      if (q.rad) { const [tl, tr, br, bl] = q.rad, cut = (cx, cy, rr) => rr > 0 && Math.hypot(x - cx, y - cy) > rr;
        if (x < q.l + tl && y < q.t + tl && cut(q.l + tl, q.t + tl, tl)) return false; if (x >= q.r - tr && y < q.t + tr && cut(q.r - tr, q.t + tr, tr)) return false;
        if (x >= q.r - br && y >= q.b - br && cut(q.r - br, q.b - br, br)) return false; if (x < q.l + bl && y >= q.b - bl && cut(q.l + bl, q.b - bl, bl)) return false; }
      if (q.hole) { const h = q.hole, i = { l: q.l + h, t: q.t + h, r: q.r - h, b: q.b - h, rad: q.rad && q.rad.map(v => Math.max(0, v - h)) };   // a ring (a border with no fill): the inside is air
        if (i.r > i.l && i.b > i.t && hitItem(i, x, y)) return false; }
      return true; }
    if (x < q.l - PAD || x >= q.r + PAD || y < q.t - PAD || y >= q.b + PAD) return false;
    const L = q.k === 'g' ? [q.ras || (q.ras = rasterPseudo(q))] : (q.lines0 ??= raster(q.node, q.el)), z = L && L[q.k === 'g' ? 0 : q.li]; if (!z) return false;
    const X = Math.floor((x - q.l + PAD) * KS), Y = Math.floor((y - q.t + PAD) * KS); return X >= 0 && Y >= 0 && X < z.W && Y < z.H && z.a[Y * z.W + X] === 1;
  }
  function solidAt(x, y) { return ensure() && at0(x, y); }
  function at0(x, y) { const a = grid.get(Math.floor(x / CELL) * 1000003 + Math.floor(y / CELL)); if (a) for (const q of a) if (hitItem(q, x, y)) return true; return false; }
  // contact under a span [x0, x1] at height y (page px): the columns with ink within tol of y. n: how many, l / r: the outermost of them
  function contact(x0, x1, y, tol = 1) {
    let n = 0, cols = 0, l = null, r = null; if (!ensure()) return { n, cols, cover: 0, l, r };   // once for the whole span, not for every point of it
    for (let cx = Math.floor(x0); cx <= Math.floor(x1); cx++) { cols++; const X = cx + 0.5; let hit = false;
      for (let yy = y - tol; yy <= y + tol + 1e-6 && !hit; yy += 0.5) hit = at0(X, yy);
      if (hit) { n++; if (l === null) l = X; r = X; } }
    return { n, cols, cover: cols ? n / cols : 0, l, r };
  }
  // the highest ink surface under [x0, x1] between y0 and y1 (page px): where a body over that span comes to rest, or null
  function supportTop(x0, x1, y0, y1) {
    let best = null; if (!ensure()) return null;
    for (let cx = Math.floor(x0); cx <= Math.floor(x1); cx++) { const X = cx + 0.5; let prev = at0(X, y0 - 0.5);
      for (let y = y0; y <= y1 && (best === null || y < best); y += 0.5) { const s = at0(X, y); if (s && !prev) { best = y; break; } prev = s; } }
    return best;
  }
  if (DOM) {
    const mark = () => { dirty = true; };
    addEventListener('resize', () => { bgMemo = null; mark(); });
    document.addEventListener('scroll', e => { if (e.target !== document) mark(); }, { capture: true, passive: true });   // a carousel's own scroll moves its letters (the window's scroll moves nothing in page px)
    document.addEventListener('load', mark, true);   // an image landed: the page below it moved
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { rMemo = new WeakMap(); mark(); });
    const mo = new MutationObserver(rs => { for (const m of rs) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (t && !t.closest(SKIP)) { mark(); return; } } });
    const go = () => mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] });
    new MutationObserver(() => { bgMemo = null; bAt = -1e9; mark(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });   // light or dark: other lines can be seen now
    const ro = window.ResizeObserver ? new ResizeObserver(mark) : null;   // a layout shift (a block grew, the fonts swapped) moves every letter below it
    if (document.body) { go(); if (ro) ro.observe(document.body); } else addEventListener('DOMContentLoaded', () => { go(); if (ro) ro.observe(document.body); });
  }
  const textRuns = runsFor;

  const I = { LIMIT, rgba, pageBg, behind, differs, filled, picTop, edge, topSolid, bottomSolid, visibleBox, textInk, topAt, topIn, snap, span, textRuns, runsFor, raster, solidAt, contact, supportTop,
    stats: () => ({ items, builtAt, cells: grid.size }), pseudoAt: (i, x, y) => !!(pList[i] && hitItem(pList[i], x, y)), pseudos: () => { ensure(); const out = new Set(); for (const a of grid.values()) for (const q of a) if (q.pseudo) out.add(q); pList = [...out]; return pList.map(q => ({ k: q.k, l: q.l, t: q.t, r: q.r, b: q.b, hole: q.hole || 0, which: q.pseudo, el: q.el.tagName + '.' + String(q.el.className).split(' ').join('.'), text: q.lines ? q.lines.map(L => L.s).join('|') : '' })); }, dirty: () => { dirty = true; },
    refresh: () => { if (DOM && performance.now() - builtAt > 50) build(); } };   // measured again now (a contact about to be judged air is judged on the page as it is)
  G.INK = I;
  if (typeof module !== 'undefined') module.exports = I;
})(typeof window !== 'undefined' ? window : globalThis);
