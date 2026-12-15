'use strict';
/* Crossroads Dream Key renderer: a painted dream for each scene, with every
   clickable object drawn as a prop that fills its own click box. Hovered
   objects glow and show their name. A storybook text panel and a satchel
   of item gems sit below. Reads the state and draws it; it never changes
   the rules.

   The stage stays 640 x 440 at a fixed shape, because game.js turns mouse
   positions into stage positions with that size. */
const RENDER = (() => {
  const D = DATA, W = 640, H = 400, VH = 440;
  const TAU = Math.PI * 2;
  const INK = '#0b0714';
  const FONT = "Georgia,'Times New Roman',serif";
  const UI = "'Trebuchet MS',Verdana,sans-serif";
  const rnd = n => FX.rnd(n);
  const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const look = { last: 0, scene: null, fade: 0 };
  let ctx;

  function init(cv) { ctx = cv.getContext('2d'); }

  /** Sizes the canvas to its CSS box (kept at the stage's shape) and maps the 640 x 440 stage onto it. */
  function begin() {
    const c = ctx.canvas, ratio = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
    const pw = Math.max(1, Math.round((r.width || W) * ratio)), ph = Math.max(1, Math.round((r.height || VH) * ratio));
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    const v = FX.view, now = performance.now() / 1000;
    v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
    v.t += v.dt; v.calm = calmQuery.matches;
    v.k = Math.min(pw / W, ph / VH); v.x = 0; v.y = 0; v.w = W; v.h = VH;
    ctx.setTransform(v.k, 0, 0, v.k, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    return v;
  }

  /** One cached canvas per key; rebuilt, and the old one dropped, when the scale changes. */
  const layers = {};
  function layer(key, w, h, paint) {
    const scale = FX.view.k, hit = layers[key];
    if (hit && hit.k === scale) return hit.canvas;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
    const g = c.getContext('2d'); g.scale(scale, scale); g.lineJoin = 'round'; g.lineCap = 'round';
    paint(g, w, h);
    layers[key] = { k: scale, canvas: c };
    return c;
  }

  // ---------- scene backdrops (painted once per scene) ----------
  function stars(g, n, seed, maxY) {
    for (let i = 0; i < n; i++) {
      g.globalAlpha = 0.3 + rnd(seed + i * 3) * 0.7; g.fillStyle = '#fffbe8';
      g.fillRect(rnd(seed + i) * W, rnd(seed + i * 7) * maxY, 1.4, 1.4);
    }
    g.globalAlpha = 1;
  }
  function pines(g, base, n, seed, col, hMin, hMax) {
    for (let i = 0; i < n; i++) {
      const x = rnd(seed + i) * W, h = hMin + rnd(seed + i * 5) * (hMax - hMin), w = h * 0.34;
      g.fillStyle = col; FX.poly(g, [x, base - h, x + w, base, x - w, base]); g.fill();
    }
  }
  function planks(g, x, y, w, h, c1, c2) {
    g.fillStyle = c1; g.fillRect(x, y, w, h);
    g.strokeStyle = c2; g.lineWidth = 1;
    for (let yy = y + 12; yy < y + h; yy += 12) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  }
  function stoneWall(g, x, y, w, h, c1, c2) {
    g.fillStyle = c1; g.fillRect(x, y, w, h);
    g.strokeStyle = c2; g.lineWidth = 1;
    for (let r = 0, yy = y; yy < y + h; r++, yy += 16) {
      g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
      for (let xx = x + (r % 2) * 18; xx < x + w; xx += 36) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 16); g.stroke(); }
    }
  }
  const BACKDROPS = {
    crossroads(g, p) {
      g.fillStyle = FX.fade(g, 0, 0, 0, 200, ['#0d1230', p.sky, '#3a2f55']); g.fillRect(0, 0, W, 200);
      stars(g, 90, 11, 150);
      FX.disc(g, 520, 60, 26); g.fillStyle = '#fff3c4'; g.fill();
      FX.disc(g, 530, 54, 24); g.fillStyle = '#1a2149'; g.fill();
      g.fillStyle = '#1c2236'; g.beginPath(); g.moveTo(0, 190);
      for (let x = 0; x <= W; x += 32) g.lineTo(x, 170 - Math.sin(x * 0.012) * 26 - rnd(x) * 10);
      g.lineTo(W, 200); g.lineTo(0, 200); g.fill();
      pines(g, 200, 26, 31, '#121a24', 30, 70);
      g.fillStyle = FX.fade(g, 0, 170, 0, 320, ['#26341f', p.ground, '#141c12']); g.fillRect(0, 170, W, 150);
      g.fillStyle = '#6b5a3e'; // three paths meeting
      FX.poly(g, [300, 320, 360, 320, 140, 172, 118, 172]); g.fill();
      FX.poly(g, [330, 320, 360, 320, 45, 168, 30, 168]); g.fill();
      FX.poly(g, [320, 320, 380, 320, 230, 168, 205, 168]); g.fill();
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 60; i++) g.fillRect(rnd(i) * W, 180 + rnd(i * 3) * 140, 2, 2);
    },
    insidehouse(g, p) {
      planks(g, 0, 0, W, 175, '#3b2a1c', '#2a1d12');
      g.fillStyle = '#5a4128'; g.fillRect(0, 34, W, 6); g.fillRect(0, 170, W, 8);
      g.fillStyle = FX.fade(g, 0, 175, 0, 320, ['#4a3522', p.ground, '#1b130b']); g.fillRect(0, 175, W, 145);
      g.strokeStyle = 'rgba(0,0,0,.35)'; for (let x = -200; x < W; x += 46) { g.beginPath(); g.moveTo(x, 320); g.lineTo(x + 150, 178); g.stroke(); }
      g.fillStyle = '#20160d'; g.fillRect(470, 50, 110, 120); // window
      g.fillStyle = FX.fade(g, 470, 50, 470, 170, ['#2b3a6b', '#131a33']); g.fillRect(478, 58, 94, 104);
      g.strokeStyle = '#5a4128'; g.lineWidth = 5; g.beginPath(); g.moveTo(525, 58); g.lineTo(525, 162); g.moveTo(478, 110); g.lineTo(572, 110); g.stroke();
    },
    forest(g, p) {
      g.fillStyle = FX.fade(g, 0, 0, 0, 320, ['#06100b', p.sky, '#122416']); g.fillRect(0, 0, W, 320);
      for (let i = 0; i < 18; i++) { // trunks in the mist
        const x = rnd(i * 9) * W, w = 10 + rnd(i) * 20;
        g.fillStyle = `rgba(20,35,24,${0.5 + rnd(i * 2) * 0.5})`; g.fillRect(x, 0, w, 260);
      }
      pines(g, 200, 22, 91, '#0c1a10', 60, 150);
      g.fillStyle = FX.fade(g, 0, 170, 0, 320, ['#1b2e1a', p.ground, '#0b140b']); g.fillRect(0, 170, W, 150);
      g.fillStyle = '#3e3221'; FX.poly(g, [110, 320, 200, 320, 150, 165, 118, 165]); g.fill();
      g.fillStyle = 'rgba(180,220,190,.07)'; for (let i = 0; i < 6; i++) { FX.disc(g, rnd(i * 4) * W, 150 + rnd(i) * 60, 120, 18); g.fill(); }
    },
    hollow(g, p) {
      g.fillStyle = FX.fade(g, 0, 0, 0, 320, ['#1d140a', p.ground, '#0c0804']); g.fillRect(0, 0, W, 320);
      g.strokeStyle = 'rgba(90,60,30,.45)'; g.lineWidth = 3;
      for (let i = 0; i < 26; i++) { g.beginPath(); const x = rnd(i) * W; g.moveTo(x, 0); g.bezierCurveTo(x + 30, 100, x - 30, 200, x + 10, 320); g.stroke(); }
      const gr = g.createRadialGradient(140, 110, 20, 140, 110, 260); gr.addColorStop(0, 'rgba(255,179,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
      g.fillStyle = gr; g.fillRect(0, 0, W, 320);
    },
    insidechapel(g, p) {
      stoneWall(g, 0, 0, W, 190, '#2b2742', '#1d1a30');
      for (let i = 0; i < 4; i++) { // arches
        const x = 300 + i * 85; g.fillStyle = '#1a1729'; g.beginPath(); g.moveTo(x, 190); g.lineTo(x, 70); g.arc(x + 30, 70, 30, Math.PI, 0); g.lineTo(x + 60, 190); g.fill();
      }
      g.fillStyle = FX.fade(g, 0, 190, 0, 320, ['#3a3456', p.ground, '#141225']); g.fillRect(0, 190, W, 130);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) { // pews
        const x = 300 + i * 160, y = 210 + r * 34; g.fillStyle = '#3b2616'; g.fillRect(x, y, 130, 10); g.fillStyle = '#26180d'; g.fillRect(x, y + 10, 130, 6);
      }
    },
    subchapel(g, p) {
      stoneWall(g, 0, 0, W, 200, '#1d262b', '#141b1f');
      g.fillStyle = FX.fade(g, 0, 200, 0, 320, ['#26323a', p.ground, '#0b1013']); g.fillRect(0, 200, W, 120);
      g.strokeStyle = 'rgba(0,229,255,.15)'; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(280 + i * 50, 0); g.lineTo(280 + i * 50, 200); g.stroke(); }
    },
    final(g, p) {
      g.fillStyle = FX.fade(g, 0, 0, 0, 320, ['#000', p.sky, '#1b1b33']); g.fillRect(0, 0, W, 320);
      stars(g, 160, 77, 320);
      g.strokeStyle = 'rgba(255,215,0,.12)'; g.lineWidth = 1;
      for (let i = 0; i < 12; i++) { g.beginPath(); FX.disc(g, 320, 240, 60 + i * 26, 20 + i * 9); g.stroke(); }
    },
    ending(g) {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, 320);
      const gr = g.createRadialGradient(320, 250, 10, 320, 250, 320); gr.addColorStop(0, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, 320);
    },
    dead(g, p) {
      g.fillStyle = FX.fade(g, 0, 0, 0, 320, ['#0d0000', p.sky, '#3a0505']); g.fillRect(0, 0, W, 320);
      g.strokeStyle = 'rgba(255,82,82,.12)'; g.lineWidth = 2;
      for (let i = 0; i < 30; i++) { g.beginPath(); const x = rnd(i) * W; g.moveTo(x, 320); g.quadraticCurveTo(x + 40, 200, x - 20, rnd(i * 3) * 160); g.stroke(); }
    },
  };
  function backdrop(name) {
    const sc = D.SCENES[name];
    return layer('scene_' + name, W, 320, g => (BACKDROPS[name] || BACKDROPS.final)(g, sc.palette));
  }

  // ---------- props: one painter per object, filling its click box ----------
  function shade(x, y, w, h) { FX.shadow(ctx, x + w / 2, y + h, w * 0.55, Math.max(3, h * 0.12), 0.35); }
  const PROPS = {
    house(o) { const { x, y, w, h } = o; shade(x, y, w, h);
      ctx.fillStyle = '#5d4630'; ctx.fillRect(x + 6, y - 22, w - 12, h + 22);
      ctx.fillStyle = '#7a2f22'; FX.poly(ctx, [x, y - 20, x + w / 2, y - 44, x + w, y - 20]); ctx.fill();
      ctx.fillStyle = '#ffcc66'; ctx.fillRect(x + 14, y - 14, 10, 9); ctx.fillStyle = '#2a1b10'; ctx.fillRect(x + w - 26, y - 14, 12, h + 14); },
    chapel(o) { const { x, y, w, h } = o; shade(x, y, w, h);
      ctx.fillStyle = '#8d8aa6'; ctx.fillRect(x + 10, y - 20, w - 20, h + 20);
      ctx.fillStyle = '#5f5c78'; FX.poly(ctx, [x + 24, y - 20, x + 35, y - 62, x + 46, y - 20]); ctx.fill();
      ctx.strokeStyle = '#e0d7ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 35, y - 76); ctx.lineTo(x + 36, y - 62); ctx.moveTo(x + 30, y - 71); ctx.lineTo(x + 41, y - 70); ctx.stroke();
      ctx.fillStyle = '#c7a4ff'; ctx.beginPath(); ctx.arc(x + 35, y - 6, 6, Math.PI, 0); ctx.lineTo(x + 41, y + 4); ctx.lineTo(x + 29, y + 4); ctx.fill(); },
    forest(o) { const { x, y, w, h } = o;
      for (let i = 0; i < 4; i++) { const px = x + 8 + i * 18, ph = 40 + (i % 2) * 16; ctx.fillStyle = i % 2 ? '#1e3b26' : '#2a4d31'; FX.poly(ctx, [px, y + h - ph, px + 12, y + h, px - 12, y + h]); ctx.fill(); }
      const t = FX.view.t; FX.glow(ctx, x + w * 0.6, y + 6, 10, '#fff59d', 0.5 + Math.sin(t * 3) * 0.3); },
    tree1(o) { const { x, y, w, h } = o; ctx.fillStyle = '#4e3a26'; ctx.fillRect(x + w / 2 - 2, y + h * 0.6, 4, h * 0.4);
      ctx.fillStyle = '#2f5a3a'; FX.poly(ctx, [x + w / 2, y, x + w, y + h * 0.7, x, y + h * 0.7]); ctx.fill(); },
    table(o, s) { const { x, y, w, h } = o; shade(x, y, w, h);
      if (s.scene === 'crossroads') { // the old well
        ctx.fillStyle = '#7d7f8c'; FX.box(ctx, x + 6, y + 8, w - 12, h - 8, 6); FX.ink(ctx, ctx.fillStyle, 2, INK);
        ctx.fillStyle = '#0b0d14'; FX.disc(ctx, x + w / 2, y + 10, (w - 16) / 2, 5); ctx.fill();
        ctx.strokeStyle = '#4e3a26'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 8, y + 10); ctx.lineTo(x + 8, y - 14); ctx.lineTo(x + w - 8, y - 14); ctx.lineTo(x + w - 8, y + 10); ctx.stroke();
        return; }
      ctx.fillStyle = '#6d4c2f'; FX.box(ctx, x, y, w, 10, 3); FX.ink(ctx, '#7a5636', 1.5, INK);
      ctx.fillStyle = '#4e3520'; ctx.fillRect(x + 4, y + 10, 6, h - 10); ctx.fillRect(x + w - 10, y + 10, 6, h - 10);
      if (!(s.taken && s.taken[s.scene + ':table'])) { ctx.fillStyle = '#d7ccc8'; FX.box(ctx, x + w / 2 - 9, y - 6, 18, 8, 2); FX.ink(ctx, '#d7ccc8', 1, INK); } },
    oldman(o) { const { x, y, w, h } = o, t = FX.view.t, sway = FX.view.calm ? 0 : Math.sin(t * 1.2) * 1.5;
      shade(x, y, w, h); ctx.save(); ctx.translate(x + w / 2 + sway, y + h);
      FX.glow(ctx, 0, -30, 46, '#b39ddb', 0.35);
      FX.poly(ctx, [-18, 0, 18, 0, 10, -48, -10, -48]); FX.ink(ctx, FX.fade(ctx, -18, 0, 18, 0, ['#5b4f85', '#8a7cc0', '#4a3f70']), 2, '#d1c4e9');
      FX.disc(ctx, 0, -54, 11, 12); FX.ink(ctx, '#4a3f70', 2, '#d1c4e9'); ctx.fillStyle = '#120c20'; FX.disc(ctx, 0, -52, 7, 8); ctx.fill();
      ctx.fillStyle = '#ffd54f'; FX.disc(ctx, -3, -54, 1.6); ctx.fill(); FX.disc(ctx, 3, -54, 1.6); ctx.fill();
      ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(18, -60); ctx.stroke();
      FX.glow(ctx, 18, -62, 10, '#ffcc80', 0.6); ctx.restore(); },
    out(o) { exitArch(o); }, back(o) { exitArch(o); },
    pic1(o) { portrait(o, '#ef9a9a'); }, pic2(o) { portrait(o, '#90caf9'); }, pic3(o) { portrait(o, '#a5d6a7'); },
    hollow_hint(o) { const { x, y, w, h } = o; ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4); ctx.fillStyle = '#1c130b'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8); },
    chair(o, s) { const { x, y, w, h } = o; shade(x, y, w, h);
      const c = s.scene === 'subchapel' ? '#37474f' : '#5d4037';
      ctx.fillStyle = c; ctx.fillRect(x + 4, y, 6, h); ctx.fillRect(x + 4, y + h * 0.5, w - 8, 6); ctx.fillRect(x + w - 10, y + h * 0.5, 5, h * 0.5);
      if (s.scene === 'subchapel') { ctx.fillStyle = '#263238'; FX.disc(ctx, x + w / 2, y + h - 2, 3); ctx.fill(); } },
    webs(o, s) { const { x, y, w, h } = o; if (s.flags && s.flags.webs_cleared) { if (!(s.inv || []).includes('knife')) { ctx.fillStyle = '#eceff1'; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.5); ctx.fillRect(-8, -1.5, 14, 3); ctx.fillStyle = '#5d4037'; ctx.fillRect(-14, -2, 6, 4); ctx.restore(); } return; }
      ctx.strokeStyle = 'rgba(230,230,240,.6)'; ctx.lineWidth = 0.8;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * (i / 4), y + h); ctx.stroke(); }
      for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.arc(x, y, r * h / 3.2, 0, Math.PI / 2); ctx.stroke(); } },
    hollow_tree(o) { const { x, y, w, h } = o;
      ctx.fillStyle = '#3e2c1c'; ctx.fillRect(x + w * 0.22, y + h * 0.25, w * 0.56, h * 0.75 + 30);
      ctx.fillStyle = '#20381f'; FX.disc(ctx, x + w / 2, y + h * 0.2, w * 0.7, h * 0.4); ctx.fill();
      ctx.fillStyle = '#0a0704'; FX.disc(ctx, x + w / 2, y + h * 0.75, w * 0.14, h * 0.18); ctx.fill();
      FX.glow(ctx, x + w / 2, y + h * 0.75, 14, '#ffb300', 0.35); },
    stick(o) { const { x, y, w, h } = o; ctx.strokeStyle = '#8d6e4f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 2, y + h - 3); ctx.lineTo(x + w - 2, y + 3); ctx.moveTo(x + w * 0.55, y + h * 0.45); ctx.lineTo(x + w * 0.7, y + h - 2); ctx.stroke(); },
    deep(o) { const { x, y, w, h } = o; const gr = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.7); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 20, y - 20, w + 40, h + 40);
      const t = FX.view.t; ctx.fillStyle = '#c6ff00'; ctx.globalAlpha = 0.5 + Math.sin(t * 2) * 0.4; FX.disc(ctx, x + w * 0.45, y + h / 2, 1.6); ctx.fill(); FX.disc(ctx, x + w * 0.55, y + h / 2, 1.6); ctx.fill(); ctx.globalAlpha = 1; },
    acorn1(o) { cache(o); }, acorn2(o) { cache(o); }, acorn3(o) { cache(o); },
    oldnest(o) { const { x, y, w, h } = o; ctx.fillStyle = '#5d4630'; FX.disc(ctx, x + w / 2, y + h * 0.65, w / 2, h * 0.3); FX.ink(ctx, '#5d4630', 1.5, INK);
      ctx.fillStyle = '#e0d6c2'; for (let i = 0; i < 4; i++) { FX.disc(ctx, x + 8 + i * 6, y + h * 0.55, 2); ctx.fill(); } },
    altar(o, s) { const { x, y, w, h } = o; shade(x, y, w, h);
      ctx.fillStyle = '#9e9ab8'; FX.box(ctx, x, y + 6, w, h - 6, 3); FX.ink(ctx, '#9e9ab8', 2, INK); ctx.fillStyle = '#c9c4e0'; ctx.fillRect(x - 3, y + 4, w + 6, 5);
      if (!(s.taken && s.taken[s.scene + ':altar'])) { ctx.fillStyle = '#ffd54f'; FX.disc(ctx, x + w / 2, y + 2, 9, 4); FX.ink(ctx, '#ffd54f', 1, INK); } },
    window(o) { const { x, y, w, h } = o, t = FX.view.t;
      ctx.save(); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
      const cols = ['#e53935', '#1e88e5', '#fdd835', '#8e24aa', '#43a047'];
      for (let i = 0; i < 12; i++) { ctx.fillStyle = cols[i % 5]; ctx.fillRect(x + (i % 3) * w / 3, y + Math.floor(i / 3) * h / 4, w / 3, h / 4); }
      ctx.strokeStyle = '#111'; ctx.lineWidth = 2; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 3, y); ctx.lineTo(x + i * w / 3, y + h); ctx.stroke(); }
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * h / 4); ctx.lineTo(x + w, y + i * h / 4); ctx.stroke(); }
      ctx.restore(); FX.glow(ctx, x + w / 2, y + h * 0.5, 70, '#b39ddb', FX.view.calm ? 0.3 : 0.3 + Math.sin(t) * 0.08); },
    lights(o) { const { x, y, w, h } = o, t = FX.view.t;
      for (let i = 0; i < 4; i++) { const cx = x + 5 + i * 8, ch = 8 + (i % 2) * 6; ctx.fillStyle = '#f5f0e1'; ctx.fillRect(cx - 2, y + h - ch, 4, ch);
        const fl = FX.view.calm ? 0 : Math.sin(t * 9 + i) * 1; ctx.fillStyle = '#ffb74d'; FX.disc(ctx, cx, y + h - ch - 3 + fl * 0.3, 2, 3.5); ctx.fill(); FX.glow(ctx, cx, y + h - ch - 3, 10, '#ffcc80', 0.5); } },
    drawing(o, s) { if (s.taken && s.taken[s.scene + ':drawing']) return; const { x, y, w, h } = o;
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#a1887f'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#6d4c41'; for (let i = 0; i < 5; i++) { FX.disc(ctx, x + 20 + i * 44, y + h * 0.55, 6, 12); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h); },
    crypt(o, s) { const { x, y, w, h } = o; ctx.fillStyle = '#1b1426'; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 12); ctx.arc(x + w / 2, y + 12, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.fill();
      ctx.strokeStyle = s.flags && s.flags.window_seen ? '#b39ddb' : '#4a3d66'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#c9a227'; FX.disc(ctx, x + w - 8, y + h * 0.6, 2); ctx.fill(); },
    computer(o) { const { x, y, w, h } = o, t = FX.view.t; shade(x, y, w, h);
      ctx.fillStyle = '#d7ccb4'; FX.box(ctx, x, y, w, h, 3); FX.ink(ctx, '#d7ccb4', 1.5, INK);
      ctx.fillStyle = '#062a30'; ctx.fillRect(x + 4, y + 4, w - 8, h - 12);
      ctx.fillStyle = '#00e5ff'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 6, y + 7 + i * 4, (w - 14) * (0.4 + rnd(i + Math.floor(t * 2)) * 0.6), 1.5);
      FX.glow(ctx, x + w / 2, y + h / 2, 30, '#00e5ff', 0.35); },
    door(o, s) { const { x, y, w, h } = o, t = FX.view.t;
      FX.glow(ctx, x + w / 2, y + h / 2, 110, '#ffd700', FX.view.calm ? 0.18 : 0.18 + Math.sin(t * 1.5) * 0.06);
      ctx.fillStyle = '#0b0b12'; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 30); ctx.arc(x + w / 2, y + 30, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); FX.ink(ctx, '#0b0b12', 3, '#ffd700');
      for (let i = 0; i < 3; i++) { ctx.fillStyle = (s.inv || []).includes('key') ? '#ffd700' : '#5d4f1a'; FX.disc(ctx, x + w / 2, y + 60 + i * 22, 4); ctx.fill(); ctx.fillRect(x + w / 2 - 1.5, y + 62 + i * 22, 3, 7); } },
    wake(o) { const { x, y, w, h } = o, t = FX.view.t; FX.glow(ctx, x + w / 2, y + h / 2, 90 + (FX.view.calm ? 0 : Math.sin(t * 2) * 10), '#ffffff', 0.7);
      FX.disc(ctx, x + w / 2, y + h / 2, 22); ctx.fillStyle = '#fff'; ctx.fill(); FX.text(ctx, 'Wake', x + w / 2, y + h + 4, { size: 16, weight: 700, font: FONT, color: '#fff8e1', line: INK, width: 3 }); },
    retry(o) { const { x, y, w, h } = o; FX.glow(ctx, x + w / 2, y + h / 2, 70, '#ff5252', 0.4);
      FX.box(ctx, x, y, w, h, 12); FX.ink(ctx, 'rgba(40,6,6,.85)', 2, '#ff8a80'); FX.text(ctx, 'Try again', x + w / 2, y + h / 2, { size: 18, weight: 700, font: FONT, color: '#ffcdd2' }); },
  };
  function exitArch(o) {
    const { x, y, w, h } = o, t = FX.view.t, bob = FX.view.calm ? 0 : Math.sin(t * 3) * 2;
    ctx.fillStyle = 'rgba(255,213,79,.16)'; FX.box(ctx, x, y, w, h, Math.min(8, h / 2)); ctx.fill();
    ctx.strokeStyle = 'rgba(255,213,79,.55)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd54f'; FX.poly(ctx, [x + w / 2 - 6, y + h / 2 - 3 + bob, x + w / 2 + 6, y + h / 2 - 3 + bob, x + w / 2, y + h / 2 + 4 + bob]); ctx.fill();
  }
  function portrait(o, col) {
    const { x, y, w, h } = o; ctx.fillStyle = '#c9a227'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = col; FX.disc(ctx, x + w / 2, y + h * 0.48, 5, 6); ctx.fill(); ctx.fillRect(x + w / 2 - 7, y + h - 7, 14, 4);
  }
  function cache(o) {
    const { x, y, w, h } = o, t = FX.view.t; FX.glow(ctx, x + w / 2, y + h / 2, 18, '#ffcc80', 0.45 + (FX.view.calm ? 0 : Math.sin(t * 3 + x) * 0.15));
    ctx.fillStyle = '#8d5a2b'; FX.disc(ctx, x + w / 2, y + h * 0.6, w * 0.32, h * 0.3); FX.ink(ctx, '#8d5a2b', 1.5, INK);
    ctx.fillStyle = '#5d3a1a'; FX.disc(ctx, x + w / 2, y + h * 0.36, w * 0.34, h * 0.14); ctx.fill();
    ctx.fillStyle = '#ffcc80'; FX.poly(ctx, [x + w / 2 - 4, y + h * 0.62, x + w / 2 + 3, y + h * 0.5, x + w / 2 + 5, y + h * 0.72]); ctx.fill();
  }
  function hotspot(o, hov) {
    const { x, y, w, h } = o;
    ctx.save(); ctx.strokeStyle = hov ? '#ffd54f' : 'rgba(255,255,255,.0)'; ctx.lineWidth = 2;
    if (hov) { ctx.shadowColor = '#ffd54f'; ctx.shadowBlur = 12; FX.box(ctx, x - 2, y - 2, w + 4, h + 4, 5); ctx.stroke(); }
    ctx.restore();
    if (!hov && !FX.view.calm) { const t = FX.view.t + x * 0.13, a = Math.max(0, Math.sin(t * 1.6)); if (a > 0.2) { ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#fff8e1'; const cx = x + w - 3, cy = y + 3, r = 2 + a * 3; FX.poly(ctx, [cx, cy - r, cx + 1, cy - 1, cx + r, cy, cx + 1, cy + 1, cx, cy + r, cx - 1, cy + 1, cx - r, cy, cx - 1, cy - 1]); ctx.fill(); ctx.globalAlpha = 1; } }
    if (hov) {
      ctx.font = `700 11px ${UI}`; const tw = ctx.measureText(o.label).width + 14;
      const tx = Math.min(W - tw / 2 - 4, Math.max(tw / 2 + 4, x + w / 2)), ty = y > 24 ? y - 12 : y + h + 12;
      FX.box(ctx, tx - tw / 2, ty - 9, tw, 18, 9); FX.ink(ctx, 'rgba(12,8,24,.9)', 1.5, '#ffd54f');
      FX.text(ctx, o.label, tx, ty + 0.5, { size: 11, font: UI, color: '#ffe082' });
    }
  }

  // ---------- panels ----------
  function wrap(text, x, y, maxW, lh, o) {
    ctx.font = `${o.weight || 400} ${o.size}px ${o.font}`;
    const words = String(text).split(' '); let line = '', yy = y;
    for (const wd of words) {
      const t = line + wd + ' ';
      if (ctx.measureText(t).width > maxW && line) { FX.text(ctx, line.trim(), x, yy, { ...o, align: 'left' }); line = wd + ' '; yy += lh; }
      else line = t;
    }
    FX.text(ctx, line.trim(), x, yy, { ...o, align: 'left' });
  }
  function storyPanel(s, sc) {
    const y = H - 80;
    ctx.fillStyle = FX.fade(ctx, 0, y, 0, H, ['#1a1230', '#0e0a1c']); ctx.fillRect(0, y, W, 80);
    ctx.fillStyle = sc.palette.accent; ctx.fillRect(0, y, W, 2);
    FX.text(ctx, sc.name, 14, y + 15, { size: 14, weight: 700, font: FONT, align: 'left', color: '#ffd54f' });
    wrap(sc.desc, 14, y + 34, W - 28, 14, { size: 12, font: FONT, color: '#b8aed6' });
    wrap(s.msg || 'Click something that catches your eye.', 14, y + 56, W - 28, 14, { size: 12, weight: 700, font: UI, color: '#f3eee0' });
  }
  function satchel(s) {
    ctx.fillStyle = FX.fade(ctx, 0, H, 0, VH, ['#2a1c10', '#160e07']); ctx.fillRect(0, H, W, 40);
    ctx.fillStyle = '#5d4128'; ctx.fillRect(0, H, W, 2);
    FX.text(ctx, 'SATCHEL', 14, H + 12, { size: 10, weight: 700, font: UI, align: 'left', color: '#c9a227' });
    if (s.selected) FX.text(ctx, 'using: ' + D.ITEMS[s.selected].label, 14, H + 28, { size: 10, font: UI, align: 'left', color: '#ffd54f', fit: 86 });
    let ix = 110;
    for (const it of s.inv) {
      const item = D.ITEMS[it], sel = s.selected === it;
      if (sel) FX.glow(ctx, ix, H + 18, 20, '#ffd54f', 0.7);
      FX.disc(ctx, ix, H + 18, 11); FX.ink(ctx, FX.fade(ctx, 0, H + 7, 0, H + 29, ['#fff', item.color, '#3a2a1a']), sel ? 2.5 : 1.5, sel ? '#ffd54f' : INK);
      FX.text(ctx, item.icon.slice(0, 2), ix, H + 19, { size: 9, weight: 900, font: UI, color: INK });
      ix += 30;
    }
    FX.text(ctx, `STR 100   ·   TIME 10:00   ·   SCORE ${s.score}`, W - 14, H + 20, { size: 11, weight: 700, font: UI, align: 'right', color: '#d7c49e' });
  }

  // ---------- frame ----------
  function draw(s) {
    begin();
    const sc = s.scene ? D.SCENES[s.scene] : null;
    if (!sc) { titleBackdrop(); return; }
    if (look.scene !== s.scene) { look.scene = s.scene; look.fade = 1; }
    ctx.drawImage(backdrop(s.scene), 0, 0, W, 320);
    const front = o => (o.id === 'house' || o.id === 'oldman' ? 1 : 0);
    for (const o of sc.objects.slice().sort((p, q) => front(p) - front(q))) {
      if (s.taken && s.taken[s.scene + ':' + o.id]) continue;
      const paint = PROPS[o.id]; if (paint) paint(o, s);
    }
    // drifting dream motes
    if (!FX.view.calm) for (let i = 0; i < 14; i++) {
      const t = FX.view.t * 0.2 + i, x = (rnd(i) * W + Math.sin(t) * 30 + W) % W, y = (320 - ((t * 18 + rnd(i * 3) * 320) % 320));
      ctx.globalAlpha = 0.25; ctx.fillStyle = sc.palette.accent; FX.disc(ctx, x, y, 1.5); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (const o of sc.objects) {
      if (s.taken && s.taken[s.scene + ':' + o.id]) continue;
      hotspot(o, s.hover === o.id);
    }
    const gv = ctx.createRadialGradient(W / 2, 160, 140, W / 2, 160, 420); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(5,2,12,.55)');
    ctx.fillStyle = gv; ctx.fillRect(0, 0, W, 320);
    if (look.fade > 0) { ctx.fillStyle = `rgba(8,4,18,${look.fade})`; ctx.fillRect(0, 0, W, 320); look.fade = Math.max(0, look.fade - FX.view.dt * 2.5); }
    storyPanel(s, sc);
    satchel(s);
    if (s.phase === 'win') {
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, 0, W, 320);
      FX.text(ctx, 'YOU WAKE', W / 2, 120, { size: 44, weight: 700, font: FONT, color: '#fff8e1', line: INK, width: 6 });
      FX.text(ctx, `Score ${s.score}  ·  click to dream again`, W / 2, 160, { size: 14, weight: 700, font: UI, color: '#ffe082', line: INK, width: 4 });
    }
  }

  /** LOOK / TAKE / USE / GO buttons for the chosen object, on the hit areas game.js tests. */
  function verbs(list) {
    const y = 336;
    FX.box(ctx, 200, y - 4, 384, 30, 10); FX.ink(ctx, 'rgba(14,9,28,.94)', 1.5, '#ffd54f');
    list.forEach((v, i) => {
      FX.box(ctx, 226 + i * 90, y, 78, 22, 7); FX.ink(ctx, FX.fade(ctx, 0, y, 0, y + 22, ['#4a3a7a', '#2a2050']), 1, 'rgba(255,213,79,.6)');
      FX.text(ctx, v, 265 + i * 90, y + 11.5, { size: 12, weight: 700, font: UI, color: '#ffe082' });
    });
  }

  function titleBackdrop() {
    ctx.drawImage(backdrop('crossroads'), 0, 0, W, 320);
    ctx.fillStyle = FX.fade(ctx, 0, 300, 0, VH, ['#141c12', '#0a0c08']); ctx.fillRect(0, 300, W, 140);
  }
  function title() {
    begin(); titleBackdrop();
    const t = FX.view.t;
    ctx.fillStyle = 'rgba(8,4,20,.55)'; ctx.fillRect(0, 0, W, VH);
    FX.glow(ctx, W / 2, 140, 220, '#7e57c2', 0.35);
    FX.text(ctx, 'Crossroads', W / 2, 108, { size: 54, weight: 700, font: FONT, color: '#ffe082', line: INK, width: 7 });
    FX.text(ctx, 'DREAM KEY', W / 2, 156, { size: 28, weight: 700, font: FONT, color: '#d1c4e9', line: INK, width: 5 });
    FX.text(ctx, 'Find the key before you wake', W / 2, 188, { size: 14, font: FONT, color: '#b39ddb', line: INK, width: 3 });
    FX.box(ctx, 130, 220, 380, 100, 12); FX.ink(ctx, 'rgba(14,9,28,.85)', 1.5, 'rgba(201,162,39,.7)');
    ['Click an object, then choose LOOK · TAKE · USE · GO', 'Pick an item from your satchel to use it on things', 'Find the shards, wake the machine, open the door']
      .forEach((l, i) => FX.text(ctx, l, W / 2, 245 + i * 24, { size: 13, font: UI, color: '#efe7d2' }));
    ctx.globalAlpha = FX.view.calm ? 1 : 0.7 + Math.sin(t * 3) * 0.3;
    FX.text(ctx, 'Click to dream', W / 2, 370, { size: 22, weight: 700, font: FONT, color: '#a5d6a7', line: INK, width: 4 });
    ctx.globalAlpha = 1;
  }

  return { init, draw, verbs, title, W, H };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
