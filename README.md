# Crossroads Dream Key

![Concept art: A sleeper's crossroads: a hollow oak glowing from within, a chapel on the hill and a floating dream key.](docs/concept-art.svg)

A small dream adventure: search a crossroads, a chapel crypt and a hollow tree for the dream key.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://crossroads-dream-key.vercel.app

![crossroads-dream-key Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["begin, layer, stars, pines"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Three.js"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Eight locations straight from the script** — CROSSROADS hub,
  INSIDEHOUSE, FOREST, the HOLLOW inside the oak, INSIDECHAPEL,
  SUB_CHAPEL crypt-office, the FINAL door, and DEAD.
- **Inventory with select-to-use** — pick an item, then USE it on an
  object; the computer puzzle requires the tablet plus all three
  portrait shards.
- **Flag-driven puzzle chain** — webs need the stick, the crypt door
  needs the stained window seen, the deep woods are lethal without a
  trail-marking stick.
- **Death and retry** — a DEAD scene faithful to DEAD_LOC, with
  restart.
- **Hero stats** — the status line echoes the script's hero
  block (Strength 100, Time 10:00, Date 10.10.2001).

## How to Play / Controls

- **Click an object** — it becomes the pending target
- **LOOK / TAKE / USE / GO** — the verb bar applies the classic
  adventure verbs; TAKE collects pickable items, GO follows exits
- **Click an inventory icon** — selects it; the next USE on an object
  applies the item
- **Click to restart** — after winning or dying

There is no fail state for wrong guesses — the dream simply refuses.

## Getting Started

No build step or dependencies. Open `game/index.html` in a modern
browser and click to begin. The simulation is DOM-free:
`node game/tests/smoke.js` exercises the entire puzzle chain
headlessly.

## Game Content

The chain: the OLDMAN on the crossroads hints that "the pieces are in
the hollow." Inside the house you take three portrait shards and a
clay tablet, and sweep cobwebs with a stick to reveal a knife. In the
forest you claim the stick itself — and learn the deep woods are
fatal without it. Inside the hollow oak wait three cache shards. The
chapel's stained window unseals a crypt door; beneath the chapel, the
beige computer accepts the tablet's code only when all three portrait
shards are present — and prints the dream key. The black door at the
final location opens onto ECHO, the dream-within-a-dream ending.

## Project Structure

```
game/
  index.html        — canvas shell
  js/data.js        — scenes, objects, items (the script skeleton)
  js/sim.js         — adventure state machine: verbs, flags, inventory
  js/render.js      — palette scene renderer, verb bar support, HUD
  js/game.js        — click handling, hover, verb dispatch
  tests/smoke.js    — 25-check headless test suite
wiki/               — design documentation pages
docs/               — build plan, known issues, playtest notes
```

## Roadmap / Known Issues

Future work could add the talk cursor and OLDMAN dialogue trees, a save system, and richer scene artwork.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
