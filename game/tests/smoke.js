'use strict';
global.DATA = require('../js/data.js');
const D = global.DATA;
const SIM = require('../js/sim.js');
let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL:',m)}};
const s=SIM.create();
ok(s.phase==='title','title');
SIM.start(s);ok(s.phase==='play'&&s.scene==='crossroads','start at crossroads');
// look at oldman
SIM.interact(s,'oldman','look');ok(s.msg.length>5,'look produces text');
// navigate house
SIM.interact(s,'house','go');ok(s.scene==='insidehouse','enter house');
// take tablet from table
SIM.interact(s,'table','take');ok(s.inv.includes('tablet'),'got clay tablet');
// portraits -> shards
for(const id of ['pic1','pic2','pic3']){const o=SIM.obj(s,id);if(o){o.taken=true;}SIM.interact(s,id,'take');}
ok(s.inv.includes('piece1')&&s.inv.includes('piece2')&&s.inv.includes('piece3'),'3 portrait shards');
// webs need stick; get stick in forest first
SIM.interact(s,'out','go');ok(s.scene==='crossroads','back outside');
SIM.interact(s,'forest','go');ok(s.scene==='forest','enter forest');
SIM.interact(s,'stick','take');ok(s.inv.includes('stick'),'got wood stick');
// deep woods without... has stick -> cache
SIM.interact(s,'deep','go');ok(s.inv.includes('cache1'),'deep woods cache w/ stick');
// hollow tree
SIM.interact(s,'out','go');SIM.interact(s,'forest','go');
SIM.interact(s,'hollow_tree','go');ok(s.scene==='hollow','enter hollow');
for(const id of ['acorn1','acorn2','acorn3']){const o=SIM.obj(s,id);if(o)o.taken=true;SIM.interact(s,id,'take');}
ok(s.inv.includes('cache2')&&s.inv.includes('cache3'),'hollow caches');
// chapel: look window (flag), then crypt
SIM.interact(s,'out','go');SIM.interact(s,'crossroads','house','go'); // noop guard
s.scene='crossroads';
SIM.interact(s,'chapel','go');ok(s.scene==='insidechapel','enter chapel');
SIM.interact(s,'window','look');ok(s.flags.window_seen,'window seen flag');
SIM.interact(s,'crypt','go');ok(s.scene==='subchapel','crypt opens after window');
// altar plate + fresco
s.scene='insidechapel';SIM.interact(s,'altar','take');ok(s.inv.includes('plate'),'altar plate');
SIM.interact(s,'drawing','take');ok(s.inv.includes('drawing'),'fresco sketch');
// computer: needs pieces — has them
s.scene='subchapel';
SIM.interact(s,'computer','use','tablet');
ok(s.inv.includes('key')&&s.flags.code_entered,'computer grants dream key');
// final door
SIM.gotoScene(s,'final');
SIM.interact(s,'door','go');ok(s.scene==='ending','door opens with key');
SIM.interact(s,'wake','go');ok(s.phase==='win','wake -> win');
// death path: fresh game, forest deep without stick
const s2=SIM.create();SIM.start(s2);
SIM.interact(s2,'forest','go');SIM.interact(s2,'deep','go');
ok(s2.scene==='dead','lost in deep woods -> dead');
SIM.interact(s2,'retry','go');ok(s2.scene==='crossroads'&&s2.phase==='play','retry revives');
// webs need stick
const s3=SIM.create();SIM.start(s3);
SIM.interact(s3,'house','go');
SIM.interact(s3,'webs','take');
ok(!s3.flags.webs_cleared,'webs block without stick');
SIM.interact(s3,'out','go');SIM.interact(s3,'forest','go');SIM.interact(s3,'stick','take');
SIM.interact(s3,'out','go');SIM.interact(s3,'house','go');
SIM.interact(s3,'webs','take');ok(s3.flags.webs_cleared,'stick clears webs');
SIM.interact(s3,'webs','take');ok(s3.inv.includes('knife'),'knife revealed');
console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
