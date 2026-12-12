'use strict';
// source format): locations CROSSROADS/HOUSE/FOREST/CHAPEL/INSIDEHOUSE/
// INSIDECHAPEL/HOLLOW/SUB_CHAPEL/FINAL/DEAD, hero stats (Strength 100,
// Time 10:00, Date 10.10.2001), items WOOD_STICK/KNIFE/PIECE1-3/
// TABLET/KEY/PLATE/DRAWING/HOLLOW, verbs LOOKAROUND/EXAMINE/TAKE/USE,
const DATA = (() => {
  // Scene: bg color scheme + objects. Each object:
  // {id,x,y,w,h,label,look?,take?,needs?,reveals?,goto?,use?{item:effect}}
  const SCENES = {
    crossroads: {
      name: 'CROSSROADS', desc: 'A lonely crossroads. Three paths: the house, the forest, the chapel.',
      palette: { sky: '#1a2340', ground: '#2d3a2a', accent: '#c9a227' },
      objects: [
        { id: 'house', x: 100, y: 155, w: 65, h: 15, label: 'Old house', look: 'A weathered wooden house. The door is ajar.', goto: 'insidehouse' },
        { id: 'chapel', x: 10, y: 140, w: 70, h: 25, label: 'Chapel', look: 'A small stone chapel with a crooked spire.', goto: 'insidechapel' },
        { id: 'forest', x: 180, y: 140, w: 70, h: 25, label: 'Forest path', look: 'Dark pines. Something glints deep inside…', goto: 'forest' },
        { id: 'tree1', x: 107, y: 70, w: 15, h: 30, label: 'Small tree', look: 'A scrawny pine.' },
        { id: 'table', x: 85, y: 125, w: 65, h: 30, label: 'Well', look: 'An old stone well, long dry.' },
        { id: 'oldman', x: 90, y: 50, w: 60, h: 70, label: 'Old man', look: 'A hooded figure watches you. "The pieces… the pieces are in the hollow."', npc: true },
      ],
    },
    insidehouse: {
      name: 'INSIDE THE HOUSE', desc: 'Dusty rooms. Family portraits line the wall.',
      palette: { sky: '#241a12', ground: '#3a2c1e', accent: '#a1887f' },
      objects: [
        { id: 'out', x: 155, y: 150, w: 95, h: 20, label: 'Exit', look: 'Back to the crossroads.', goto: 'crossroads' },
        { id: 'pic1', x: 61, y: 67, w: 40, h: 22, label: 'Portrait I', look: 'A stern ancestor.', take: 'piece1', takeLabel: 'Loose painting fragment' },
        { id: 'pic2', x: 111, y: 67, w: 40, h: 22, label: 'Portrait II', look: 'Another ancestor, kinder eyes.', take: 'piece2' },
        { id: 'pic3', x: 161, y: 67, w: 40, h: 22, label: 'Portrait III', look: 'The frame hangs crooked.', take: 'piece3' },
        { id: 'table', x: 85, y: 125, w: 65, h: 30, label: 'Table', look: 'A heavy oak table.', take: 'tablet', takeLabel: 'Clay tablet' },
        { id: 'chair', x: 47, y: 97, w: 36, h: 53, label: 'Chair', look: 'A chair with a broken leg.' },
        { id: 'webs', x: 30, y: 43, w: 30, h: 20, label: 'Cobwebs', look: 'Thick cobwebs choke the corner.', needsItem: 'stick', reveals: 'webs_cleared', lookAfter: 'The webs are torn aside — a KNIFE glints on the floorboards!', takeAfter: 'knife' },
        { id: 'hollow_hint', x: 20, y: 70, w: 40, h: 22, label: 'Empty frame', look: 'One portrait is missing — its backing board is hollow.' },
      ],
    },
    forest: {
      name: 'THE FOREST', desc: 'Pines crowd the path. The air smells of resin.',
      palette: { sky: '#0f1f16', ground: '#1e3320', accent: '#4caf50' },
      objects: [
        { id: 'out', x: 95, y: 130, w: 60, h: 30, label: 'Back', look: 'Return to the crossroads.', goto: 'crossroads' },
        { id: 'hollow_tree', x: 95, y: 10, w: 60, h: 60, label: 'Hollow tree', look: 'A great oak with a dark hollow at its heart.', goto: 'hollow' },
        { id: 'stick', x: 40, y: 100, w: 30, h: 15, label: 'Fallen branch', look: 'A sturdy branch.', take: 'stick', takeLabel: 'Wooden stick' },
        { id: 'deep', x: 200, y: 60, w: 80, h: 40, label: 'Deep woods', look: 'The trees close in. Best not wander.' },
      ],
    },
    hollow: {
      name: 'THE HOLLOW', desc: 'Inside the oak — a squirrel\'s kingdom of cached wonders.',
      palette: { sky: '#140f08', ground: '#2a1f12', accent: '#ffb300' },
      objects: [
        { id: 'out', x: 100, y: 140, w: 60, h: 25, label: 'Crawl out', look: 'Back to the forest.', goto: 'forest' },
        { id: 'acorn1', x: 30, y: 80, w: 25, h: 25, label: 'Cache I', look: 'Painted shard in the gloom.', take: 'cache1', takeLabel: 'Painted shard' },
        { id: 'acorn2', x: 100, y: 60, w: 25, h: 25, label: 'Cache II', look: 'Another shard, fresher paint.', take: 'cache2' },
        { id: 'acorn3', x: 170, y: 90, w: 25, h: 25, label: 'Cache III', look: 'The last shard.', take: 'cache3' },
        { id: 'oldnest', x: 200, y: 130, w: 35, h: 30, label: 'Old nest', look: 'A nest of bones and buttons.' },
      ],
    },
    insidechapel: {
      name: 'INSIDE THE CHAPEL', desc: 'Stained glass throws coloured light across the pews.',
      palette: { sky: '#1c1a30', ground: '#2c2844', accent: '#7e57c2' },
      objects: [
        { id: 'out', x: 70, y: 145, w: 115, h: 25, label: 'Exit', look: 'Back to the crossroads.', goto: 'crossroads' },
        { id: 'altar', x: 100, y: 82, w: 60, h: 30, label: 'Altar', look: 'A stone altar, cold to the touch.', take: 'plate', takeLabel: 'Bronze plate' },
        { id: 'window', x: 107, y: 5, w: 46, h: 77, label: 'Stained window', look: 'Light splits into colours: red, blue, gold.', effect: 'window' },
        { id: 'lights', x: 18, y: 55, w: 35, h: 30, label: 'Candles', look: 'Votive candles burn low.', effect: 'candles' },
        { id: 'drawing', x: 20, y: 70, w: 215, h: 40, label: 'Fresco', look: 'A faded fresco of the chapel\'s founding.', take: 'drawing', takeLabel: 'Fresco sketch' },
        { id: 'crypt', x: 200, y: 20, w: 35, h: 50, label: 'Side door', look: 'A narrow door beneath the choir loft.', goto: 'subchapel', needsFlag: 'window_seen' },
      ],
    },
    subchapel: {
      name: 'UNDER THE CHAPEL', desc: 'A cramped crypt-office. A computer hums.',
      palette: { sky: '#101418', ground: '#1c2428', accent: '#00e5ff' },
      objects: [
        { id: 'out', x: 200, y: 20, w: 35, h: 50, label: 'Ladder up', look: 'Climb back to the chapel.', goto: 'insidechapel' },
        { id: 'computer', x: 100, y: 97, w: 28, h: 28, label: 'Computer', look: 'A 90s beige tower, still powered.', use: { item: 'tablet', effect: 'enter_code' }, useNoItem: 'It wants a code. The clay tablet feels important.' },
        { id: 'chair', x: 128, y: 116, w: 27, h: 40, label: 'Office chair', look: 'Swivel chair, one wheel missing.' },
      ],
    },
    final: {
      name: 'THE FINAL DOOR', desc: 'A door of black wood at the crossroads\' edge.',
      palette: { sky: '#0a0a14', ground: '#141420', accent: '#ffd700' },
      objects: [
        { id: 'door', x: 270, y: 180, w: 100, h: 120, label: 'Black door', look: 'Three keyholes. The tablet\'s code might fit.', needsItem: 'key', goto: 'ending' },
        { id: 'back', x: 20, y: 300, w: 80, h: 30, label: 'Back', look: 'Return.', goto: 'crossroads' },
      ],
    },
    ending: {
      name: 'ECHO', desc: 'The door opens onto a dream within a dream. You wake — or don\'t.',
      palette: { sky: '#000000', ground: '#000000', accent: '#ffffff' },
      objects: [
        { id: 'wake', x: 250, y: 220, w: 140, h: 60, label: 'Wake', look: 'The dream lets you go.' },
      ],
    },
    dead: {
      name: 'YOU DIED', desc: 'The dream claims another.',
      palette: { sky: '#200000', ground: '#300000', accent: '#ff5252' },
      objects: [
        { id: 'retry', x: 250, y: 240, w: 140, h: 50, label: 'Try again', look: 'Restart the dream.', goto: 'crossroads', revive: true },
      ],
    },
  };
  const ITEMS = {
    stick:    { label: 'Wooden stick',   icon: '/', color: '#a1887f' },
    knife:    { label: 'Knife',          icon: 'K', color: '#eceff1' },
    tablet:   { label: 'Clay tablet',    icon: 'T', color: '#d7ccc8' },
    plate:    { label: 'Bronze plate',   icon: 'P', color: '#ffd54f' },
    drawing:  { label: 'Fresco sketch',  icon: 'D', color: '#9575cd' },
    piece1:   { label: 'Painting shard I', icon: '1', color: '#ef9a9a' },
    piece2:   { label: 'Painting shard II', icon: '2', color: '#90caf9' },
    piece3:   { label: 'Painting shard III', icon: '3', color: '#a5d6a7' },
    cache1:   { label: 'Painted shard',  icon: 'c1', color: '#ffcc80' },
    cache2:   { label: 'Painted shard',  icon: 'c2', color: '#ffcc80' },
    cache3:   { label: 'Painted shard',  icon: 'c3', color: '#ffcc80' },
    key:      { label: 'Dream key',      icon: 'Y', color: '#ffd700' },
  };
  return { SCENES, ITEMS };
})();
if (typeof module !== 'undefined') module.exports = DATA;
