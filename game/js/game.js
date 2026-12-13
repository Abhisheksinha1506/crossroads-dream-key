'use strict';
(function () {
  const cv = document.getElementById('game');
  RENDER.init(cv);
  const s = SIM.create();
  let pending = null; // {oid}
  const VERBS = ['LOOK', 'TAKE', 'USE', 'GO'];

  function toGame(e) {
    const r = cv.getContext('2d').canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (640 / r.width), y: (e.clientY - r.top) * (440 / r.height) };
  }
  function objAt(x, y) {
    const sc = DATA.SCENES[s.scene];
    for (const o of sc.objects) {
      if (s.taken && s.taken[s.scene + ':' + o.id]) continue;
      if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) return o;
    }
    return null;
  }
  cv.addEventListener('click', (e) => {
    if (s.phase === 'title') { SIM.start(s); return; }
    if (s.phase === 'win' || s.phase === 'dead') { SIM.start(s); return; }
    if (s.phase !== 'play') return;
    const p = toGame(e);
    // inventory click (bottom bar)
    if (p.y > 400) {
      let ix = 110;
      for (const it of s.inv) {
        if (Math.hypot(p.x - ix, p.y - 418) < 13) { s.selected = s.selected === it ? null : it; pending = null; draw(); return; }
        ix += 30;
      }
      pending = null; draw(); return;
    }
    // verb buttons (drawn above text panel, y 340-360 area)? place at y=352
    if (pending && p.y > 330 && p.y < 352) {
      const idx = Math.floor((p.x - 220) / 90);
      if (idx >= 0 && idx < 4) { doVerb(VERBS[idx]); return; }
    }
    const o = objAt(p.x, p.y);
    if (o) {
      if (s.selected) { SIM.interact(s, o.id, 'use', s.selected); s.selected = null; pending = null; }
      else { pending = { oid: o.id, verb: null }; s.hover = o.id; }
    } else pending = null;
    draw();
  });
  function doVerb(v) {
    if (!pending) return;
    const oid = pending.oid; pending = null;
    if (v === 'USE' && !s.selected) { s.msg = 'Select an inventory item first, then USE.'; s.msgT = 2.5; draw(); return; }
    SIM.interact(s, oid, v.toLowerCase(), s.selected || null);
    if (v === 'USE') s.selected = null;
    draw();
  }
  cv.addEventListener('mousemove', (e) => {
    if (s.phase !== 'play') return;
    const p = toGame(e); const o = objAt(p.x, p.y);
    const h = o ? o.id : null;
    if (h !== s.hover) { s.hover = h; draw(); }
  });
  function draw() { RENDER.draw(s); drawVerbs(); }
  function drawVerbs() {
    if (!pending || s.phase !== 'play') return;
    const ctx = cv.getContext('2d');
    const y = 336;
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(200, y, 380, 26);
    VERBS.forEach((v, i) => {
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText(v, 265 + i * 90, y + 17);
    });
  }
  function title() {
    RENDER.draw({ scene: null, msg: '', inv: [], score: 0, flags: {} });
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, 640, 440);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 32px "Trebuchet MS",sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CROSSROADS DREAM KEY', 320, 150);
    ctx.fillStyle = '#9575cd'; ctx.font = 'italic 15px "Trebuchet MS",sans-serif';
    ctx.fillText('Find the key before you wake', 320, 178);
    ctx.fillStyle = '#c8d4e8'; ctx.font = '13px "Trebuchet MS",sans-serif';
    ['Click an object, then choose LOOK / TAKE / USE / GO', 'Select an inventory item to USE it on things', 'Find the shards, wake the machine, open the door'].forEach((l, i) => ctx.fillText(l, 320, 250 + i * 26));
    const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse; ctx.fillStyle = '#66bb6a'; ctx.font = 'bold 16px "Trebuchet MS",sans-serif';
    ctx.fillText('CLICK TO DREAM', 320, 345); ctx.globalAlpha = 1;
  }
  function frame() {
    if (s.phase === 'title') title(); else draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
