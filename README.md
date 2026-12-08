# Stickman: Heroes

A 19-second vertical (9:16) animation of one stickman running through three worlds, each drawn in a different art style and made with a different code-only animation engine. No AI image or video generators. Every frame is code.

![poster](media/poster.jpg)

**Watch:** [`media/stickman_heroes_v3.mp4`](media/stickman_heroes_v3.mp4)

| Time | World | Hero | Threat | Engine |
|---|---|---|---|---|
| 0–6 s | Pixel art | Mage | A dragon breathing fire at his feet; he hops the blast and leaps through a portal | [pixelfx](https://github.com/patch-gg/pixelfx) |
| 6–12 s | Paper and ink | Swordsman | A battlefield: smoke, banners, fighting pairs, arrow volleys, spears, and a duel he wins with a parry on the beat | [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) stick-explainer style |
| 12–19 s | Track | Soldier | A collapsing city: a falling slab he hurdles, then a finish tape and a freeze on "100 m" | a canvas film harness (`window.seek(t)`) |

Every event sits on the music's 120 BPM grid (0.5 s steps). The worlds switch with hard white flashes, and the hero leaves one world and enters the next at the same point on screen.

## Repository layout

```
src/world1-pixel/   mage-vs-dragon.mjs (scene), stickman-run.js (pixelfx run-cycle effect)
src/world2-ink/     index.html (battlefield film; exposes window.render(t))
src/world3-city/    film.js, film.json, index.html (city film; exposes window.seek(t))
audio/mix.py        sound design and mix: beat-locked music, a sound palette per world, two-pass loudness to -14 LUFS
docs/LESSONS.md     25 lessons from three critique rounds (what made each version better)
graph/              a knowledge graph of the code (open graph.html in a browser)
media/              the finished film and a poster frame
```

## How it was made

1. Each world is rendered on its own to 1080×1920 at 30 fps:
   - world 1 with pixelfx at 90×160, scaled 12× with nearest-neighbour;
   - world 2 with the lemo-opuscar renderer (`render(t)` per frame, Playwright);
   - world 3 with a seek-per-frame canvas harness.
2. The three clips are joined with ffmpeg: white fade-outs and fade-ins at each switch, then a stream-copy concat.
3. `audio/mix.py` builds the soundtrack and the film is muxed with a two-pass `loudnorm` (I −14, TP −2).

All three worlds share one run-cycle rig (leg keys with Catmull-Rom interpolation, Bézier limbs). Scroll speed is matched to foot speed, so the feet don't skate.

The engines are not included here. To re-render, install pixelfx and lemo-opuscar from their repositories and point the scripts at them.

## Iterations

| Version | Critic score | What changed |
|---|---|---|
| v1 | 4.9 / 10 | First cut: three worlds, three threats in the background |
| v2 | 5.9 / 10 | Threats act on the hero on the beat, hard flashes, matched re-entry, bigger payoff type |
| v3 | — | Battlefield middle world with a parry duel, all-new sound with a palette per world |

## Credits

- **Music:** Sascha Ende, "Happy Beats: Business Moves Vol. 1" ([ende.app](https://ende.app)), CC BY 4.0
- **Sound effects:** Kenney (kenney.nl), CC0
- **Engines:** pixelfx (MIT), lemo-opuscar (code MIT; see its licence file)
- **Font:** Outfit (Google Fonts, SIL OFL). Fonts are not bundled; add them to each world's `fonts/` folder.

## Licence

The code in this repository is MIT (see `LICENSE`). The music and sound effects are not included and keep their own licences. The film in `media/` contains the music above and must keep its credit if you share it.
