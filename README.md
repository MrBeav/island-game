# Island Life

A cosy 3D island life-sim for the browser, built with **Three.js only**: no build step, no engine.

Pick a randomly generated island, arrive by boat, and settle in with Maple the otter. A hidden tutorial teaches each mechanic through small story favours, then the island opens up: fishing, bug catching, digging, crafting, decorating and making friends with your neighbours.

**Play**: https://mrbeav.github.io/island-game/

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
| `js/events.js` | Event calendar (which events run on which dates) |
| `js/data.js` | Items, fish, bugs, fossils, recipes, shop stock, villagers, daily tasks |
| `js/assets.js` | Loads the GLB models on demand and gives them curved-world materials |
| `js/models.js` | Every placeholder model, built from primitives. Swap these for glTF models later |
| `js/music.js` | Original generative soundtrack that changes with the hour, season and weather |
| `js/main.js` | Game state, world population, interactions, tools, critters, interiors, museum, wardrobe, neighbours, planner, UI panels, story and main loop |

## Features

- **Island generator** with reroll and naming before you start. Each island has its own native fruit.
- **Height tiers**: walk up slopes, hop down cliffs, climb with a crafted ladder.
- **Hidden tutorial**: branches, then your tent, shells, resting, crafting a rod, fishing, crafting a net, catching a bug, and finally free play.
- **Tools with durability**: rod, net, axe, shovel, ladder.
- **42 fish** (34 with real models that flap in your hands when you catch them), **14 bugs** that change with the time of day, plus **6 fossils** buried under daily dig spots.
- **Rocks** give stone, iron and clay, and one lucky rock a day pays out sand dollars.
- **Crafting** with 13 recipes, including placeable furniture.
- **Planting**: flowers and saplings grow over real days, and saplings become fruit trees.
- **Maple's stall**: buy seeds, saplings, bait and tools, plus pocket and cabin upgrades; sell anything you find.
- **Neighbours**: Bramble, Pip and Clove to start, plus 9 more who can move in. Buy a plot kit from Maple, mark a plot, and someone new arrives the next day (or after you rest). Neighbours wander, chat, take gifts, make daily requests and build friendship hearts. A neighbour you rarely see may decide to move away; talk to them and ask them to stay.
- **Museum**: Hoot the owl turns up once you're settled. Donate five fish, bugs or fossils and the museum is built overnight, with an aquarium (sea, river and pond tanks with swimming fish), bug cases and fossil stands. Rewards at 10, 20 and 40 donations; donated critters get a ✓ in the critter log.
- **Home interiors**: go inside your tent or cabin. Place furniture indoors, put up wallpaper and flooring, sleep in the bed and check your home rating on the phone.
- **Character creator and wardrobe**: pick an outfit, skin, hair and clothes colours when you arrive, change them at the mirror at home or on the phone, and buy new outfits from Maple's *Clothes & decor* tab (four new ones each day).
- **Island planner** (Phone → Planner): lay dirt, stone, brick or sand paths, and move your home. Bridge kits and incline kits from Maple build new bridges over the river and new slopes up cliffs.
- **Music** that changes through the day: gentle mornings, bright afternoons, warm evenings and quiet nights, with bells in winter and softer, muffled music indoors and in the rain.
- **Phone**: island map, critter log and daily tasks.
- **Real-time clock**, daily weather (sun, cloud, rain, snow in winter) and stars at night.
- **Seasons** from the real date (choose Northern or Southern hemisphere): spring blossom, summer greens, autumn colours, snowy winters. Fish and bugs change by season, and seasonal materials (petals, maple leaves, summer shells, snowflakes) unlock seasonal recipes.
- **Events**: festive tree all December, Toy Day presents (24–25 Dec), New Year and August-Sunday fireworks, Halloween week, Bunny Day egg hunt, meteor showers you can wish on, a fishing tourney every Saturday and a bug-off every Sunday (9am–6pm).
- **Town centre** around the campfire is paved and kept clear; neighbours get their own plots away from your home.

Try any date or time with URL parameters, e.g. `?date=2026-12-31&hour=21` for New Year fireworks or `?date=2026-04-05` for Bunny Day.
- **Autosave** to `localStorage` (key `islandlife.save.v3`).

## 3D models

`assets/models/` holds GLB models converted from **Quaternius' Ultimate Fish pack** (CC0, see `assets/models/LICENSE-Quaternius.txt`): 34 rigged fish with swim and out-of-water animations, three fishing rods, the dock and the boat. `js/assets.js` loads them on demand, so a fish model only downloads the first time you hook one. Anything without a model still uses the placeholder shapes in `js/models.js`.

Conversion: FBX → Three.js `FBXLoader` → `GLTFExporter` (keeping only the `swim` and `flop` clips), then `gltf-transform optimize --compress quantize`. `tools/preview.html?m=Clownfish,Shark` renders models for a quick check.

Characters and trees come from **Quaternius' Ultimate Animated Character pack** and **Textured Stylized Trees** (CC0, see `assets/models/LICENSE-Quaternius-Characters-Trees.txt`): 30 outfits for the player (recoloured for skin, hair, top and trousers), the Pug and Cow villagers, and 8 tree shapes with seasonal leaf textures.

Furniture, props, pond plants and resources come from **KayKit** packs by Kay Lousberg (CC0, from the free versions on GitHub): Furniture Bits, Halloween Bits, City Builder Bits, Restaurant Bits and Medieval Hexagon. They're in `assets/models/kk/`, with item icons rendered by `tools/thumb.html` into `assets/icons/`. Maple's stall stocks six catalogue items a day, plus seasonal and Halloween pieces.

## Classic look and reverting

- **In the game:** Phone → Settings → Look lets you switch between *3D models* and *Classic shapes* (also on the title screen, or add `?look=classic` to the URL). Saves are untouched.
- **In git:** the branch `classic-look` is the game exactly as it was before any model packs were added, and `backup-2026-12-15` is the game just before the museum, interiors, wardrobe, neighbours, planner and music update. To go back for good: `git checkout main && git reset --hard classic-look && git push --force` (or ask Claude to do it).

## Free asset packs for later

All CC0: Quaternius (Stylized Nature MegaKit, animated animals), KayKit (Forest Nature, Furniture Bits) and Kenney (Survival Kit, Food Kit). Use the glTF/GLB downloads and load them with `GLTFLoader` in place of the functions in `js/models.js`.
