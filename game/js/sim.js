'use strict';
const SIM = (() => {
  const D = DATA;
  function create() { return { phase: 'title', scene: 'crossroads', inv: [], flags: {}, score: 0, msg: '', msgT: 0, log: [], taken: {}, selected: null }; }
  function start(s) {
    s.scene = 'crossroads'; s.inv = []; s.flags = {}; s.score = 0; s.taken = {}; s.selected = null;
    s.phase = 'play'; s.msg = 'The dream begins. Click what interests you.'; s.msgT = 4;
  }
  function say(s, t) { s.msg = t; s.msgT = 3; s.log.push(t); if (s.log.length > 30) s.log.shift(); }
  function obj(s, id) {
    const sc = D.SCENES[s.scene];
    return sc.objects.find(o => o.id === id) || null;
  }
  function has(s, item) { return s.inv.includes(item); }
  function give(s, item, label) {
    if (!item || has(s, item)) return;
    s.inv.push(item); s.score += 10;
    say(s, `Taken: ${label || (D.ITEMS[item] && D.ITEMS[item].label) || item}`);
  }

  // verbs: look / take / use(item) / goto
  function look(s, o) {
    let txt = o.look || 'Nothing special.';
    if (o.id === 'webs' && s.flags.webs_cleared) txt = o.lookAfter;
    say(s, txt);
    if (o.effect === 'window') s.flags.window_seen = true;
  }
  function take(s, o) {
    // webs: needs stick to clear, then yields knife
    if (o.id === 'webs' && !s.flags.webs_cleared) {
      if (!has(s, 'stick')) { say(s, 'Cobwebs block the corner. A stick might sweep them aside.'); return; }
      s.flags.webs_cleared = true; s.flags.webs_done = true;
      say(s, 'You sweep the webs aside with the stick — a KNIFE lies on the floorboards!');
      return; // knife taken via second take on same object
    }
    if (o.id === 'webs' && s.flags.webs_cleared && !has(s, 'knife')) {
      give(s, 'knife', 'Knife'); return;
    }
    // generic take
    const item = o.take;
    if (o.needsFlag && !s.flags[o.needsFlag]) { say(s, 'It won\'t budge — something is missing.'); return; }
    if (o.needsItem && !has(s, o.needsItem)) { say(s, `You need the ${D.ITEMS[o.needsItem].label.toLowerCase()} for this.`); return; }
    if (item) {
      (s.taken = s.taken || {})[s.scene + ':' + o.id] = true; give(s, item, o.takeLabel);
      return;
    }
    if (o.goto) { say(s, o.look || 'You move on.'); gotoScene(s, o.goto); return; }
    say(s, o.look || 'Nothing to take.');
  }
  function gotoScene(s, name, revive) {
    if (!D.SCENES[name]) return;
    s.scene = name;
    say(s, D.SCENES[name].desc);
  }
  function use(s, o, item) {
    if (!item) { say(s, 'Use what? Select an inventory item first.'); return; }
    if (o.use && o.use.item === item) {
      if (o.use.effect === 'enter_code') {
        const need = ['piece1', 'piece2', 'piece3'];
        const missing = need.filter(i => !has(s, i));
        if (missing.length) {
          say(s, `The computer demands ${missing.length} more painting shard${missing.length > 1 ? 's' : ''} — the portraits in the house.`);
        } else {
          s.flags.code_entered = true;
          give(s, 'key', 'Dream key');
          say(s, 'The tablet\'s code plus the three shards align — the machine prints a KEY!');
        }
        return;
      }
    }
    // generic item-on-object flavour
    const combos = {
      'stick:deep': 'You prod the deep woods with the stick. Nothing answers but wind.',
      'tablet:computer': 'Already tried — it needs the shards too.',
    };
    const k = item + ':' + o.id;
    say(s, combos[k] || `You use the ${D.ITEMS[item].label.toLowerCase()} on the ${o.label.toLowerCase()}. Nothing happens.`);
  }
  function activate(s, oid) {
    const o = obj(s, oid);
    if (!o) return;
    // scene transitions
    if (o.id === 'door' && s.scene === 'final') {
      if (!has(s, 'key')) { say(s, 'Three keyholes stare back. You need the dream key.'); return; }
      s.flags.door_open = true; gotoScene(s, 'ending'); return;
    }
    if (o.id === 'wake') { s.phase = 'win'; say(s, 'ECHO — you wake with the key still warm in your fist. THE END.'); s.msgT = 999; return; }
    if (o.id === 'retry') { start(s); return; }
    if (o.id === 'deep' && s.scene === 'forest') {
      if (!has(s, 'stick')) { say(s, 'You wander in — and cannot find the path back.'); gotoScene(s, 'dead'); return; }
      say(s, 'With the stick you mark your trail — the deep woods give up a CACHE of paint.');
      give(s, 'cache1', 'Painted shard');
      return;
    }
    if (o.id === 'crypt' && s.scene === 'insidechapel') {
      if (!s.flags.window_seen) { say(s, 'The side door is sealed — the colours of the window must be seen first.'); return; }
      gotoScene(s, 'subchapel'); return;
    }
    // default verbs exposed to UI
    return o;
  }
  function interact(s, oid, verb, item) {
    const o = obj(s, oid);
    if (!o) return;
    // goto objects act as exits on LOOK/TAKE
    if (verb === 'look') {
      // crypt door gating handled in activate for nav; look just describes
      look(s, o); return;
    }
    if (verb === 'take') { take(s, o); return; }
    if (verb === 'use') { use(s, o, item || s.selected); return; }
    if (verb === 'go') {
      // gated exits
      if (o.needsFlag && !s.flags[o.needsFlag]) { say(s, 'Sealed — the colours of the window must be seen first.'); return; }
      if (o.goto) { gotoScene(s, o.goto); return; }
      const r = activate(s, oid);
      if (r) look(s, r);
    }
  }
  return { create, start, interact, obj, has, give, say, gotoScene, activate };
})();
if (typeof module !== 'undefined') module.exports = SIM;
