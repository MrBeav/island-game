# Island Life

A cosy 3D island life-sim for the browser, built with **Three.js only**: no build step, no engine.

Pick a randomly generated island, arrive by boat, and settle in with Maple the otter. A hidden tutorial teaches each mechanic through small story favours, then the island opens up: fishing, bug catching, digging, crafting, decorating and making friends with your neighbours.

## Run it locally

ES modules need a web server (opening `index.html` straight from disk won't load them):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Three.js loads from the jsDelivr CDN through the import map in `index.html` (pinned to `three@0.170.0`).

Add `?q=low` to the URL for a lighter ground mesh on older phones.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk / run | WASD or arrows, Shift to run | Drag on the left side of the screen (push far to run) |
| Act (talk, shake, cast, dig…) | E, Space or Enter | Green action button |
| Pockets | I | Bag button |
| Swap tool | Q | Tool button |
| Map / critter log | M / L | Phone button |
| Rotate furniture while placing | R | Turn button |

## Project layout

| File | What's in it |
| --- | --- |
| `index.html` | Page shell, HUD, panels and all CSS |
| `js/core.js` | Renderer, curved-world shader, materials, tweens, audio, dialogue, toasts |
| `js/island.js` | Seeded island generator (coastline, 3 cliff tiers with slopes, river with waterfalls and bridges, ponds), terrain mesh, 2D map |
| `js/data.js` | Items, fish, bugs, fossils, recipes, shop stock, villagers, daily tasks |
| `js/models.js` | Every placeholder model, built from primitives. Swap these for glTF models later |
| `js/main.js` | Game state, world population, interactions, tools, critters, UI panels, story and main loop |

## Features

- **Island generator** with reroll and naming before you start. Each island has its own native fruit.
- **Height tiers**: walk up slopes, hop down cliffs, climb with a crafted ladder.
- **Hidden tutorial**: branches, then your tent, shells, resting, crafting a rod, fishing, crafting a net, catching a bug, and finally free play.
- **Tools with durability**: rod, net, axe, shovel, ladder.
- **16 fish and 12 bugs** that change with the time of day, plus **6 fossils** buried under daily dig spots.
- **Rocks** give stone, iron and clay, and one lucky rock a day pays out sand dollars.
- **Crafting** with 13 recipes, including placeable furniture.
- **Planting**: flowers and saplings grow over real days, and saplings become fruit trees.
- **Maple's stall**: buy seeds, saplings, bait and tools, plus pocket and cabin upgrades; sell anything you find.
- **Neighbours**: Bramble, Pip and Clove. They wander, chat, take gifts, make daily requests, and build friendship hearts.
- **Phone**: island map, critter log and daily tasks.
- **Real-time clock**, daily weather (sun, cloud, rain) and stars at night.
- **Autosave** to `localStorage` (key `islandlife.save.v3`).

## Free asset packs for later

All CC0: Quaternius (Stylized Nature MegaKit, animated animals), KayKit (Forest Nature, Furniture Bits) and Kenney (Survival Kit, Food Kit). Use the glTF/GLB downloads and load them with `GLTFLoader` in place of the functions in `js/models.js`.
