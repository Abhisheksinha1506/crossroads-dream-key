'use strict';
const RENDER = (() => {
  const D = DATA, W = 640, H = 400;
  let ctx;
  function init(cv) { ctx = cv.getContext('2d'); }
  function draw(s) {
    const sc = s.scene ? D.SCENES[s.scene] : null;
    if (!sc) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
    const p = sc.palette;
    // backdrop gradient
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p.sky); g.addColorStop(1, p.ground);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // scene motif
    ctx.fillStyle = p.accent + '22';
    ctx.beginPath(); ctx.arc(W / 2, H * 0.32, 90, 0, 7); ctx.fill();
    // objects as labelled panels (adventure-game style)
    for (const o of sc.objects) {
      const taken = (s.flags && false);
      // hide taken pickups: mark via s.taken set stored on state
      if (s.taken && s.taken[s.scene + ':' + o.id]) continue;
      drawObj(s, o);
    }
    // text panel
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(0, H - 80, W, 80);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText(sc.name, 12, H - 62);
    ctx.fillStyle = '#b0bec5'; ctx.font = '11px monospace';
    wrap(sc.desc, 12, H - 46, W - 24, 14);
    ctx.fillStyle = '#eceff1';
    wrap(s.msg || '— click an object —', 12, H - 26, W - 24, 14);
    // inventory bar
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, H, W, 40);
    ctx.fillStyle = '#90a4ae'; ctx.font = '10px monospace'; ctx.textAlign = 'left';
    ctx.fillText('INVENTORY' + (s.selected ? '  (using: ' + D.ITEMS[s.selected].label + ')' : ''), 12, H + 16);
    let ix = 110;
    for (const it of s.inv) {
      ctx.fillStyle = s.selected === it ? '#ffd54f' : D.ITEMS[it].color;
      ctx.beginPath(); ctx.arc(ix, H + 28, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#000'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText(D.ITEMS[it].icon.slice(0, 2), ix, H + 31);
      ix += 30;
    }
    // stats (from DREAMS.NEW hero block)
    ctx.fillStyle = '#546e7a'; ctx.font = '10px monospace'; ctx.textAlign = 'right';
    ctx.fillText(`STR 100   TIME 10:00   SCORE ${s.score}`, W - 12, H + 16);
  }
  function drawObj(s, o) {
    const hov = s.hover === o.id;
    ctx.fillStyle = hov ? 'rgba(255,213,79,0.25)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = hov ? '#ffd54f' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = hov ? 2 : 1;
    ctx.strokeRect(o.x + 0.5, o.y + 0.5, o.w - 1, o.h - 1);
    ctx.fillStyle = hov ? '#ffd54f' : '#eceff1';
    ctx.font = '10px monospace'; ctx.textAlign = 'center';
    const label = o.label.length > o.w / 7 ? o.label.slice(0, Math.floor(o.w / 7)) : o.label;
    ctx.fillText(label.toUpperCase(), o.x + o.w / 2, o.y + o.h / 2 + 3);
  }
  function wrap(text, x, y, maxW, lh) {
    const words = text.split(' '); let line = '', yy = y;
    ctx.font = '11px monospace';
    for (const w of words) {
      const t = line + w + ' ';
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); line = w + ' '; yy += lh; }
      else line = t;
    }
    ctx.fillText(line, x, yy);
  }
  return { init, draw, W, H };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
