# The Script

DREAMS.NEW is the compiled output of SCRIPT.DAT (FLASH language,
assembled by prepro2). It reveals the game's data tables:

- **Hero**: Name placeholder, Time 10:00, Date 10.10.2001,
  Strength 100, Weight 0/100
- **Locations**: CROSSROADS, HOUSE→INSIDEHOUSE, FOREST, CHAPEL→
  INSIDECHAPEL, SUB_CHAPEL, HOLLOW, FINAL, DEAD
- **Items**: WOOD_STICK, KNIFE, PIECE1–3, TABLET, KEY, PLATE/PLATE2,
  DRAWING/DRAWING_BIG, HOLLOW, PRESENT_TABLE, COMPUTER
- **Verbs**: LOOKAROUND, EXAMINE, TAKE, USE/DIE, plus directional
  navigation hotspots (GoHouse, GoChapel, GoForest, GoInHouse…)
- **NPC**: OLDMAN with talk portrait resources

Objects carry Pickable flags, cursor types (arrows per direction),
and Del_* action handlers — a full hotspot adventure schema.
