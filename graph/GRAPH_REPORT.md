# Graph report: Stickman Heroes (multi-world animation)

Corpus: 15 files: LESSONS.md, mix_heroes.py, mix_heroes2.py, mix_heroes3.py, mix_worlds.py, seg1_mage.mjs, seg1_mage2.mjs, seg1_pixel.mjs, seg2/index.html, seg2b/index.html, seg2c/index.html, seg2d/index.html, seg3_src/stickrun3_film.js, seg3_src/stickrun4_film.js, seg3_src/stickrun5_film.js.

**Graph:** 260 nodes, 507 edges, 14 communities, 1 connected components.
**Edge confidence:** EXTRACTED 455, INFERRED 54.
**Token cost:** 0 graphify tokens (code by local AST; the one doc, LESSONS.md, extracted in-session).
**Method:** graphify could not be installed here (no network), so this follows its extraction spec and output format with a local stand-in (Python ast / JS regex for code, Louvain communities). Rebuild with `/graphify .` once graphify is installed.

## Communities

| # | Name | Nodes | Cohesion (density) | Top members |
|---|---|---|---|---|
| 0 | v3 sound mix + lessons | 39 | 0.077 | mix_heroes3.py, Round 1: Heroes v1 (critic 4.9), Round 2: Heroes v2 (critic 5.9), Round 3: Heroes v3 (battlefield + new audio), snd() |
| 1 | Battlefield world (v3) | 28 | 0.153 | seg2d/index.html, spears(), duel(), at(), limb() |
| 2 | Mage vs dragon (v2) | 21 | 0.176 | seg1_mage2.mjs, render(), drawScene(), drawBreath(), layer() |
| 3 | Ink army world (v2) | 21 | 0.186 | seg2c/index.html, spears(), at(), limb(), pose() |
| 4 | Soldier city world (v3) | 19 | 0.246 | seg3_src/stickrun5_film.js, words(), world(), at(), clamp() |
| 5 | Ink army world (v1) | 18 | 0.216 | seg2b/index.html, army(), at(), pose(), type() |
| 6 | Soldier city world (v1-v2) | 18 | 0.268 | seg3_src/stickrun4_film.js, words(), at(), world(), clamp() |
| 7 | Three Worlds track world | 17 | 0.272 | seg3_src/stickrun3_film.js, words(), at(), world(), clamp() |
| 8 | Mage vs dragon (v1) | 16 | 0.25 | seg1_mage.mjs, render(), drawScene(), drawDragon(), drawBreath() |
| 9 | Film map + Three Worlds pixel | 15 | 0.219 | seg1_pixel.mjs, drawScene(), Stickman Heroes film, World 2: ink swordsman vs army (lemo-opuscar), World 3: soldier in collapsing city (motion-reel) |
| 10 | Three Worlds paper world | 14 | 0.253 | seg2/index.html, type(), at(), figure(), pose() |
| 11 | v2 sound mix | 12 | 0.273 | mix_heroes2.py, snd(), place(), fade(), sio() |
| 12 | Three Worlds sound mix | 11 | 0.291 | mix_worlds.py, snd(), place(), sine_io(), pitch() |
| 13 | v1 sound mix (J. Cole) | 11 | 0.291 | mix_heroes.py, snd(), place(), sine_io(), pitch() |

## God Nodes

1. **seg2d/index.html** (28 connections, community: Battlefield world (v3))
2. **seg2c/index.html** (23 connections, community: Ink army world (v2))
3. **seg1_mage2.mjs** (20 connections, community: Mage vs dragon (v2))
4. **seg2b/index.html** (20 connections, community: Ink army world (v1))
5. **seg3_src/stickrun4_film.js** (20 connections, community: Soldier city world (v1-v2))
6. **seg3_src/stickrun5_film.js** (19 connections, community: Soldier city world (v3))
7. **seg1_mage.mjs** (18 connections, community: Mage vs dragon (v1))
8. **seg3_src/stickrun3_film.js** (18 connections, community: Three Worlds track world)
9. **seg2/index.html** (15 connections, community: Three Worlds paper world)
10. **mix_heroes3.py** (15 connections, community: v3 sound mix + lessons)

## Bridges (betweenness)

- **Stickman Heroes film** (0.542), in Film map + Three Worlds pixel
- **World 2: ink swordsman vs army (lemo-opuscar)** (0.360), in Film map + Three Worlds pixel
- **World 3: soldier in collapsing city (motion-reel)** (0.278), in Film map + Three Worlds pixel
- **mix_heroes3.py** (0.215), in v3 sound mix + lessons
- **World 1: pixel mage vs dragon (pixelfx)** (0.199), in Film map + Three Worlds pixel
- **seg2d/index.html** (0.192), in Battlefield world (v3)
- **seg2c/index.html** (0.146), in Ink army world (v2)
- **seg1_mage2.mjs** (0.140), in Mage vs dragon (v2)

## Surprising Connections

- **L10: Paper/ink needs line boil** (v3 sound mix + lessons) ↔ **jit()** (Battlefield world (v3)): `implemented_by`, INFERRED 0.9
- **Shared run-cycle rig (LEG keys, Catmull-Rom)** (Battlefield world (v3)) ↔ **legAt()** (Soldier city world (v3)): `implemented_by`, INFERRED 0.85
- **L1: Threats act on the hero** (Mage vs dragon (v2)) ↔ **spears()** (Ink army world (v2)): `implemented_by`, INFERRED 0.85
- **L13: Never two copies of a number on screen** (v3 sound mix + lessons) ↔ **words()** (Soldier city world (v3)): `implemented_by`, INFERRED 0.85
- **L23: Slab telegraph: falls 0.7 s with shadow** (v3 sound mix + lessons) ↔ **world()** (Soldier city world (v3)): `implemented_by`, INFERRED 0.85
- **L6: End on held pose with big type** (v3 sound mix + lessons) ↔ **words()** (Soldier city world (v3)): `implemented_by`, INFERRED 0.8
- **L17: Telegraph hazards >= 0.6 s** (v3 sound mix + lessons) ↔ **world()** (Soldier city world (v3)): `implemented_by`, INFERRED 0.8
- **L16: Threat scale >= 8% of frame** (v3 sound mix + lessons) ↔ **army()** (Ink army world (v1)): `implemented_by`, INFERRED 0.8
- **L5: Horizontal finish tape between posts** (v3 sound mix + lessons) ↔ **world()** (Soldier city world (v3)): `implemented_by`, INFERRED 0.7
- **L18: Hero too small at 25%; aim 35-40%** (v3 sound mix + lessons) ↔ **foreground()** (Battlefield world (v3)): `conceptually_related_to`, INFERRED 0.7

## Suggested Questions

- How does **Stickman Heroes film** connect *Film map + Three Worlds pixel* to *v3 sound mix + lessons*?
- How does **World 2: ink swordsman vs army (lemo-opuscar)** connect *Film map + Three Worlds pixel* to *Battlefield world (v3), Ink army world (v2), Ink army world (v1), Three Worlds paper world*?
- How does **World 3: soldier in collapsing city (motion-reel)** connect *Film map + Three Worlds pixel* to *Soldier city world (v3), Soldier city world (v1-v2), Three Worlds track world*?
- How does **mix_heroes3.py** connect *v3 sound mix + lessons* to *Film map + Three Worlds pixel, v2 sound mix*?
- How does **World 1: pixel mage vs dragon (pixelfx)** connect *Film map + Three Worlds pixel* to *Mage vs dragon (v2), Mage vs dragon (v1)*?
