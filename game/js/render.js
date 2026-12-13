'use strict';
// Crossroads Dream Key — canvas renderer.
// Illustrated point-and-click scenes: per-location backdrops, hotspot
// sprites, hover glows, dreamlike particles. Scene area 640x400 + 40px dock.
const RENDER = (() => {
  const D = DATA, W = 640, H = 400;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let ctx, T = 0;
  function init(cv) { ctx = cv.getContext('2d'); }

  const C = {
    panel: 'rgba(10,12,22,0.85)', gold: '#ffd54f', dim: '#8fa0bc', txt: '#eef2fa',
  };

  // ---------- particles ----------
  let motes = [];
  function stepMotes(dt) {
    T += dt;
    if (FX.motion() && Math.random() < 0.3) {
      motes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 6, vy: -3 - Math.random() * 7,
        life: 5, ttl: 5, r: 0.8 + Math.random() * 1.6, color: '#ffe9b0', kind: 'glow', drag: 1, grav: -1 });
    }
    FX.stepParts(motes, dt); motes = motes.filter(p => p.life > 0);
  }

  // ---------- backdrops ----------
  function sky(p) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p.sky); g.addColorStop(0.65, mix(p.sky, p.ground, 0.45)); g.addColorStop(1, p.ground);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = ((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t;
    const gg = ((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t;
    const bl = (pa & 255) + ((pb & 255) - (pa & 255)) * t;
    return 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (bl | 0) + ')';
  }

  function stars() {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 97) % W, y = (i * 53) % 190;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(T * 1.5 + i));
      ctx.globalAlpha = tw * 0.8; ctx.fillRect(x, y, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
  }
  function moon(x, y, r, col) {
    FX.glow(ctx, x, y, r * 3, col || '#cfe0ff', 0.35);
    ctx.fillStyle = col || '#e8eeff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(160,180,220,0.5)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, 7); ctx.fill();
  }
  function pine(x, y, s, col) {
    ctx.fillStyle = col;
    for (let i = 0; i < 3; i++) {
      const w = s * (1 - i * 0.22), yy = y - i * s * 0.55;
      ctx.beginPath(); ctx.moveTo(x, yy - s * 0.9); ctx.lineTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.closePath(); ctx.fill();
    }
    ctx.fillRect(x - s * 0.08, y, s * 0.16, s * 0.3);
  }

  function backdrop(scene, p) {
    sky(p);
    switch (scene) {
      case 'crossroads': {
        stars(); moon(520, 70, 34);
        // rolling hills
        ctx.fillStyle = mix(p.ground, '#000000', 0.25);
        ctx.beginPath(); ctx.ellipse(150, 430, 300, 120, 0, Math.PI, 0); ctx.fill();
        ctx.beginPath(); ctx.ellipse(520, 450, 340, 130, 0, Math.PI, 0); ctx.fill();
        // path cross
        ctx.fillStyle = '#4a3a28';
        ctx.beginPath(); ctx.moveTo(300, 400); ctx.lineTo(340, 400); ctx.lineTo(360, 300); ctx.lineTo(280, 300); ctx.closePath(); ctx.fill();
        pine(40, 320, 60, '#16240f'); pine(600, 330, 70, '#16240f'); pine(560, 300, 45, '#1d3013');
        // fireflies
        for (let i = 0; i < 12; i++) {
          const x = 60 + ((i * 173) % 520), y = 200 + ((i * 97) % 160);
          const a = 0.4 + 0.6 * Math.abs(Math.sin(T * 2 + i * 1.7));
          FX.glow(ctx, x, y + Math.sin(T + i) * 6, 6, '#d8ff9a', a * 0.5);
        }
        break;
      }
      case 'insidehouse': {
        // wood-panel walls + floorboards
        for (let y = 0; y < 300; y += 26) {
          ctx.fillStyle = (y / 26) % 2 ? '#2c2016' : '#33261a';
          ctx.fillRect(0, y, W, 26);
          ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.fillStyle = '#241a10'; ctx.fillRect(0, 300, W, 100);
        for (let x = 0; x < W; x += 64) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x - 20, 400); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,220,150,0.05)'; ctx.fillRect(0, 0, W, 300);
        break;
      }
      case 'forest': {
        // layered pines
        for (let i = 0; i < 14; i++) pine(30 + i * 46 + (i % 3) * 12, 210 + (i % 4) * 40, 60 + (i % 3) * 25, i % 2 ? '#12200f' : '#0d190b');
        ctx.fillStyle = '#0a1408'; ctx.fillRect(0, 320, W, 80);
        for (let i = 0; i < 10; i++) {
          const x = 40 + ((i * 211) % 560), y = 240 + ((i * 131) % 140);
          FX.glow(ctx, x, y, 5, '#b8ff7a', 0.3 + 0.3 * Math.sin(T * 2.4 + i));
        }
        break;
      }
      case 'hollow': {
        // tree interior: concentric rings + god rays
        ctx.fillStyle = '#0c0805'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(120,80,30,0.25)';
        for (let r = 40; r < 400; r += 42) { ctx.beginPath(); ctx.arc(320, 200, r, 0, 7); ctx.stroke(); }
        for (let i = 0; i < 5; i++) {
          const x = 120 + i * 100;
          const gg = ctx.createLinearGradient(x, 0, x + 60, H);
          gg.addColorStop(0, 'rgba(255,220,140,0.10)'); gg.addColorStop(1, 'rgba(255,220,140,0)');
          ctx.fillStyle = gg;
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 90, H); ctx.lineTo(x + 10, H); ctx.closePath(); ctx.fill();
        }
        break;
      }
      case 'insidechapel': {
        // stone wall + floor
        for (let y = 0; y < 300; y += 30) {
          ctx.fillStyle = (y / 30) % 2 ? '#262238' : '#2e2a44';
          ctx.fillRect(0, y, W, 30);
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.fillStyle = '#1e1a2c'; ctx.fillRect(0, 300, W, 100);
        // columns
        for (const x of [60, 540]) {
          ctx.fillStyle = '#3a3450'; ctx.fillRect(x - 14, 40, 28, 260);
          ctx.fillStyle = '#4a4464'; ctx.fillRect(x - 18, 40, 36, 10); ctx.fillRect(x - 18, 286, 36, 10);
        }
        break;
      }
      case 'subchapel': {
        // crypt office: dark teal, pipes
        ctx.fillStyle = '#0e1a1e'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#13262c'; ctx.fillRect(0, 260, W, 140);
        ctx.strokeStyle = '#1e3a42'; ctx.lineWidth = 8;
        for (const y of [60, 90]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        // wall grime
        for (let i = 0; i < 24; i++) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc((i * 131) % W, 40 + (i * 67) % 220, 8 + (i % 4) * 5, 0, 7); ctx.fill(); }
        break;
      }
      case 'final': {
        // near-black with gold ambience
        const g2 = ctx.createRadialGradient(320, 240, 40, 320, 240, 380);
        g2.addColorStop(0, '#1c1608'); g2.addColorStop(1, '#05050a');
        ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
        // drifting gold motes
        for (let i = 0; i < 16; i++) {
          const x = (i * 173 + Math.sin(T + i) * 14 + W) % W, y = (i * 97 + T * 12) % H;
          FX.glow(ctx, x, y, 4, '#ffd700', 0.3 + 0.3 * Math.sin(T * 2 + i * 2));
        }
        break;
      }
      case 'ending': {
        ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H);
        moon(320, 160, 60, '#ffffff');
        stars();
        break;
      }
      case 'dead': {
        const g3 = ctx.createRadialGradient(320, 200, 30, 320, 200, 360);
        g3.addColorStop(0, '#3a0808'); g3.addColorStop(1, '#0a0202');
        ctx.fillStyle = g3; ctx.fillRect(0, 0, W, H);
        break;
      }
      default: {
        const g4 = ctx.createLinearGradient(0, 0, 0, H);
        g4.addColorStop(0, p.sky); g4.addColorStop(1, p.ground);
        ctx.fillStyle = g4; ctx.fillRect(0, 0, W, H);
      }
    }
  }

  // ---------- hotspot sprites ----------
  // each draws centered at (cx, by) — bottom-center anchored — sized ~s px
  function sprite(id, label, cx, by, s, acc, hov, t) {
    ctx.save(); ctx.translate(cx, by);
    const u = s / 40;
    const glowA = hov ? 0.5 : 0.18 + 0.06 * Math.sin(t * 2 + cx);
    FX.glow(ctx, 0, -s * 0.5, s * 0.9, acc, glowA);
    switch (id) {
      case 'house': // weathered cottage
        ctx.fillStyle = '#4a3826'; ctx.fillRect(-20 * u, -22 * u, 40 * u, 22 * u);
        ctx.fillStyle = '#2e2318'; ctx.beginPath(); ctx.moveTo(-24 * u, -22 * u); ctx.lineTo(0, -40 * u); ctx.lineTo(24 * u, -22 * u); ctx.closePath(); ctx.fill();
        ctx.fillStyle = hov ? '#ffd54f' : '#7a5a30'; ctx.fillRect(-5 * u, -12 * u, 10 * u, 12 * u);
        ctx.fillStyle = '#5a7a9a'; ctx.fillRect(8 * u, -18 * u, 8 * u, 8 * u);
        break;
      case 'chapel':
        ctx.fillStyle = '#5a5470'; ctx.fillRect(-22 * u, -20 * u, 44 * u, 20 * u);
        ctx.beginPath(); ctx.moveTo(-22 * u, -20 * u); ctx.lineTo(0, -42 * u); ctx.lineTo(22 * u, -20 * u); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#6a6488'; ctx.beginPath(); ctx.arc(0, -46 * u, 5 * u, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(0, -8 * u, 4 * u, 0, 7); ctx.fill();
        break;
      case 'forest':
        pine(0, 0, 34 * u, '#1d3013'); pine(-14 * u, 2 * u, 26 * u, '#16240f'); pine(14 * u, 2 * u, 26 * u, '#16240f');
        break;
      case 'tree1': case 'hollow_tree': case 'oldnest': {
        ctx.fillStyle = '#3a2a18'; ctx.fillRect(-4 * u, -30 * u, 8 * u, 30 * u);
        ctx.fillStyle = '#2a4a20';
        ctx.beginPath(); ctx.arc(0, -38 * u, 20 * u, 0, 7); ctx.fill();
        ctx.fillStyle = '#1d3013'; ctx.beginPath(); ctx.arc(-8 * u, -44 * u, 12 * u, 0, 7); ctx.fill();
        if (id === 'hollow_tree') { ctx.fillStyle = '#050302'; ctx.beginPath(); ctx.arc(0, -22 * u, 7 * u, 0, 7); ctx.fill(); }
        if (id === 'oldnest') { ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(0, -34 * u, 10 * u, 0, 7); ctx.stroke(); }
        break;
      }
      case 'table': case 'altar':
        ctx.fillStyle = id === 'altar' ? '#4a4458' : '#5a4028';
        ctx.fillRect(-22 * u, -16 * u, 44 * u, 8 * u);
        ctx.fillRect(-18 * u, -8 * u, 5 * u, 8 * u); ctx.fillRect(13 * u, -8 * u, 5 * u, 8 * u);
        if (id === 'altar') { ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(0, -20 * u, 4 * u, 0, 7); ctx.fill(); }
        break;
      case 'oldman': {
        ctx.fillStyle = '#3a3450';
        ctx.beginPath(); ctx.moveTo(-12 * u, 0); ctx.quadraticCurveTo(-14 * u, -30 * u, 0, -34 * u); ctx.quadraticCurveTo(14 * u, -30 * u, 12 * u, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c8b89a'; ctx.beginPath(); ctx.arc(0, -38 * u, 8 * u, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a2438'; ctx.beginPath(); ctx.arc(0, -40 * u, 9 * u, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
        break;
      }
      case 'pic1': case 'pic2': case 'pic3': case 'hollow_hint': {
        ctx.fillStyle = '#6a4a28'; ctx.fillRect(-14 * u, -18 * u, 28 * u, 22 * u);
        ctx.fillStyle = id === 'hollow_hint' ? '#0a0a12' : ['#8a4a3a', '#4a6a8a', '#6a8a4a'][(id === 'pic2' ? 1 : id === 'pic3' ? 2 : 0)];
        ctx.fillRect(-11 * u, -15 * u, 22 * u, 16 * u);
        if (id === 'hollow_hint') { ctx.strokeStyle = '#8a7a5a'; ctx.strokeRect(-8 * u, -12 * u, 16 * u, 10 * u); }
        break;
      }
      case 'chair': {
        ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-10 * u, -24 * u, 20 * u, 6 * u); ctx.fillRect(-10 * u, -18 * u, 20 * u, 14 * u);
        ctx.fillStyle = '#4a3018'; ctx.fillRect(-10 * u, -4 * u, 4 * u, 6 * u); ctx.fillRect(6 * u, -4 * u, 4 * u, 6 * u);
        break;
      }
      case 'webs': {
        ctx.strokeStyle = 'rgba(230,235,240,0.7)'; ctx.lineWidth = 1.2 * u;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-14 * u, -6 * u); ctx.lineTo(-14 * u + i * 9 * u, -26 * u + i * 5 * u); ctx.stroke(); }
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-14 * u, -6 * u, (8 + i * 6) * u, -1.2, 0.4); ctx.stroke(); }
        break;
      }
      case 'stick': {
        ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-14 * u, 0); ctx.lineTo(14 * u, -8 * u); ctx.stroke();
        ctx.strokeStyle = '#6a4e2c'; ctx.lineWidth = 1.5 * u;
        ctx.beginPath(); ctx.moveTo(-8 * u, -2 * u); ctx.lineTo(10 * u, -9 * u); ctx.stroke();
        break;
      }
      case 'deep':
        pine(-16 * u, 0, 30 * u, '#0d190b'); pine(0, -4 * u, 38 * u, '#12200f'); pine(16 * u, 0, 30 * u, '#0d190b');
        break;
      case 'acorn1': case 'acorn2': case 'acorn3': {
        ctx.fillStyle = '#ffcc80'; ctx.beginPath(); ctx.arc(0, -10 * u, 8 * u, 0, 7); ctx.fill();
        ctx.fillStyle = '#e0a050'; ctx.beginPath(); ctx.arc(0, -14 * u, 5 * u, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold ' + 8 * u + 'px monospace'; ctx.textAlign = 'center';
        ctx.fillText('✦', 0, -8 * u);
        break;
      }
      case 'window': {
        // stained glass
        const cols = ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#2ecc71'];
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = cols[i];
          ctx.beginPath(); ctx.moveTo(-16 * u + i * 7 * u, -34 * u); ctx.lineTo(-9 * u + i * 7 * u, -34 * u); ctx.lineTo(-12 * u + i * 6 * u, 0); ctx.lineTo(-19 * u + i * 6 * u, 0); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = '#2a2438'; ctx.lineWidth = 2 * u; ctx.strokeRect(-18 * u, -36 * u, 36 * u, 36 * u);
        // light rays
        const rg = ctx.createLinearGradient(0, -36 * u, 0, 40 * u);
        rg.addColorStop(0, 'rgba(255,255,255,0.15)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg; ctx.fillRect(-14 * u, -36 * u, 28 * u, 76 * u);
        break;
      }
      case 'lights': {
        ctx.fillStyle = '#d8cfc0'; ctx.fillRect(-12 * u, -14 * u, 24 * u, 14 * u);
        for (let i = -1; i <= 1; i++) {
          const fl = 0.7 + 0.3 * Math.sin(t * 9 + i * 2);
          FX.glow(ctx, i * 7 * u, -18 * u, 8 * u, '#ffb040', 0.5 * fl);
          ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.arc(i * 7 * u, -18 * u, 2.4 * u, 0, 7); ctx.fill();
        }
        break;
      }
      case 'drawing': {
        ctx.fillStyle = '#8a7a5a'; ctx.fillRect(-40 * u, -8 * u, 80 * u, 12 * u);
        ctx.fillStyle = '#6a5a42'; ctx.fillRect(-36 * u, -6 * u, 72 * u, 8 * u);
        ctx.fillStyle = '#9575cd'; ctx.beginPath(); ctx.arc(-12 * u, -2 * u, 3 * u, 0, 7); ctx.fill();
        ctx.fillStyle = '#ef9a9a'; ctx.beginPath(); ctx.arc(8 * u, -3 * u, 2.4 * u, 0, 7); ctx.fill();
        break;
      }
      case 'crypt': {
        ctx.fillStyle = '#3a3450'; ctx.fillRect(-10 * u, -30 * u, 20 * u, 30 * u);
        ctx.fillStyle = '#241f36'; ctx.fillRect(-7 * u, -27 * u, 14 * u, 27 * u);
        ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(4 * u, -14 * u, 1.6 * u, 0, 7); ctx.fill();
        break;
      }
      case 'computer': {
        ctx.fillStyle = '#c8b89a'; ctx.fillRect(-12 * u, -22 * u, 24 * u, 26 * u);
        ctx.fillStyle = '#9aa4b0'; ctx.fillRect(-9 * u, -19 * u, 18 * u, 12 * u);
        ctx.fillStyle = hov ? '#7CFC9A' : '#3a5a3a';
        ctx.fillRect(-7 * u, -17 * u, 4 * u, 2 * u); ctx.fillRect(-2 * u, -17 * u, 4 * u, 2 * u);
        ctx.fillStyle = '#5a5142'; ctx.fillRect(-12 * u, 4 * u, 24 * u, 4 * u);
        break;
      }
      case 'out': case 'back': case 'wake': case 'retry': case 'door': {
        if (id === 'door') {
          ctx.fillStyle = '#0a0a0a'; ctx.fillRect(-18 * u, -40 * u, 36 * u, 40 * u);
          ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 1.5 * u; ctx.strokeRect(-18 * u, -40 * u, 36 * u, 40 * u);
          for (const ky of [-30, -20, -10]) { ctx.beginPath(); ctx.arc(0, ky * u, 2.4 * u, 0, 7); ctx.stroke(); }
          FX.glow(ctx, 0, -20 * u, 30 * u, '#ffd700', 0.25 + 0.1 * Math.sin(t * 2));
        } else {
          // generic doorway/exit arch
          ctx.fillStyle = '#2a2438';
          ctx.beginPath(); ctx.moveTo(-16 * u, 0); ctx.lineTo(-16 * u, -26 * u); ctx.quadraticCurveTo(0, -40 * u, 16 * u, -26 * u); ctx.lineTo(16 * u, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = acc + '55'; ctx.beginPath(); ctx.moveTo(-11 * u, 0); ctx.lineTo(-11 * u, -24 * u); ctx.quadraticCurveTo(0, -34 * u, 11 * u, -24 * u); ctx.lineTo(11 * u, 0); ctx.closePath(); ctx.fill();
        }
        break;
      }
      default: {
        // generic node: diamond marker + label
        ctx.fillStyle = acc;
        ctx.save(); ctx.rotate(Math.PI / 4); ctx.fillRect(-6 * u, -34 * u, 12 * u, 12 * u); ctx.restore();
      }
    }
    ctx.restore();
    // label
    const ly = by + 14;
    ctx.font = '10px "Trebuchet MS",sans-serif';
    const tw = ctx.measureText(label.toUpperCase()).width + 12;
    ctx.fillStyle = hov ? 'rgba(255,213,79,0.9)' : 'rgba(8,10,18,0.75)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - tw / 2, ly - 8, tw, 15, 5) : ctx.rect(cx - tw / 2, ly - 8, tw, 15); ctx.fill();
    ctx.fillStyle = hov ? '#1a1408' : (hov ? C.gold : '#c8d4e8');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label.toUpperCase(), cx, ly);
    // hover reticle
    if (hov) {
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(cx - 30, by - 52, 60, 58);
      ctx.setLineDash([]);
    }
  }

  // ---------- text panel ----------
  function wrap(text, x, y, maxW, lh) {
    const words = String(text || '').split(' '); let line = '', yy = y;
    ctx.font = '12px "Trebuchet MS",sans-serif';
    for (const w of words) {
      const t = line + w + ' ';
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); line = w + ' '; yy += lh; }
      else line = t;
    }
    ctx.fillText(line, x, yy);
  }

  function draw(s) {
    const sc = s.scene ? D.SCENES[s.scene] : null;
    if (!sc) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H + 40); return; }
    const p = sc.palette;
    backdrop(s.scene, p);
    // objects
    for (const o of sc.objects) {
      if (s.taken && s.taken[s.scene + ':' + o.id]) continue;
      const cx = o.x + o.w / 2, by = o.y + o.h;
      const size = Math.max(o.w, o.h) * 0.9;
      sprite(o.id, o.label, cx, by, Math.min(size, 90), p.accent, s.hover === o.id, T);
    }
    // particles above scene
    ctx.save(); FX.drawParts(ctx, motes); ctx.restore();

    // ---- text panel ----
    ctx.fillStyle = 'rgba(6,8,14,0.88)'; ctx.fillRect(0, H - 78, W, 78);
    ctx.fillStyle = p.accent; ctx.fillRect(0, H - 78, W, 2);
    ctx.fillStyle = C.gold; ctx.font = 'bold 13px "Trebuchet MS",sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(sc.name, 14, H - 60);
    ctx.fillStyle = '#9fb2cc'; ctx.font = '11px "Trebuchet MS",sans-serif';
    wrap(sc.desc, 14, H - 45, W - 28, 14);
    ctx.fillStyle = '#dfe8f5'; ctx.font = '12px "Trebuchet MS",sans-serif';
    wrap(s.msg || '— click an object —', 14, H - 18, W - 28, 14);

    // ---- inventory dock ----
    ctx.fillStyle = 'rgba(5,7,12,0.95)'; ctx.fillRect(0, H, W, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, H, W, 1);
    ctx.fillStyle = '#8fa0bc'; ctx.font = '10px "Trebuchet MS",sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('INVENTORY' + (s.selected ? '  · using: ' + D.ITEMS[s.selected].label : ''), 12, H + 15);
    let ix = 120;
    for (const it of s.inv) {
      const def = D.ITEMS[it]; if (!def) continue;
      ctx.fillStyle = s.selected === it ? '#ffd54f' : def.color;
      ctx.beginPath(); ctx.arc(ix, H + 27, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#10131c'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText(String(def.icon).slice(0, 2), ix, H + 30);
      ix += 30;
    }
    ctx.fillStyle = '#546e7a'; ctx.font = '10px "Trebuchet MS",sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`STR 100   TIME 10:00   SCORE ${s.score}`, W - 12, H + 15);
    ctx.fillText('click item to select · then click a hotspot', W - 12, H + 28);
    FX.vignette(ctx, W, H + 40, 0.35);
  }

  return { init, draw: function (s) { stepMotes(1 / 60); draw(s); }, W, H };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
