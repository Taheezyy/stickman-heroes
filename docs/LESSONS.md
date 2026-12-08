# Lessons: multi-world character animations (append after every critic round; read before every build)

## Round 1 — "Stickman: Heroes" v1 (fresh critic: 4.9/10)
1. **Threats must act on the hero, not decorate the background.** A dragon cropped at the frame edge, an army on a far line and towers leaning behind him read as wallpaper (opponents 3/10). Each world needs at least one moment where the threat aims at him and he reacts: a hop over a fire blast, spears sticking in the ground beside him, a slab crashing across his path that he hurdles.
2. **Open on the threat.** Frame 0 is the thumbnail and the hook: the dragon fully in frame and already breathing fire, not a lone runner with a head poking in.
3. **A world switch is one continuous body.** Exit and re-entry at the same screen point and pose (the leap's apex), the costume swapping inside the white frames, then a landing with a squash. Re-entering from a different corner, through the counter, reads as a cut.
4. **Flash into a dark world = hard white, then fast.** A slow white→dark fade passes through grey and reads as a render glitch. Hold 2 white frames, then clear in ≤ 5 frames. Turn afterimage ghosts off while he falls in: they smear into streaks.
5. **A finish tape is horizontal, at chest height, between two posts.** A vertical post that bends doesn't read. Slow to ~0.25x, let it stretch, snap it with two flying ends, then freeze on the chest-out pose and hold ≥ 1 s.
6. **End on a held pose with big type.** Payoff text ≥ 70 px (subtitle) and ≥ 170 px (number), centred, held ≥ 1.2 s. 25 px type is unreadable on a phone.
7. **Cuts land on the music's beats.** Measure the beat phase; if segment lengths don't fit whole beats, time-stretch the music by ≤ 2% (inaudible) so they do.
8. **Mix:** SFX must sit above a rap bed (not 10 dB under); duck the music 3–4 dB under the big hits; ramp across the song's level jumps.
9. **Framing:** hero at ~60% of frame height; don't leave the bottom 40% empty. One counter size across worlds; labels ≥ 40 px.
10. **Style fidelity:** "paper/ink" needs ink life: line boil (jitter on twelves) and the paper grain, not plain vectors.
11. **Afterimages:** one faint ghost at most; more hide the legs.
12. **Verify critic claims at full resolution before fixing** (done: 12 s grey wash and the vertical "tape" both confirmed).

## Round 2 — Heroes v2 (fresh critic: 5.9/10, up from 4.9)
What moved the score: the threat acting on him on a beat (blast at his feet + hop; spears sticking round him; slab + hurdle), hard white flashes (3 white frames, ≤ 5 to clear), a re-entry at the exit point (12 s cut matched well), payoff type ≥ 70/230 px, cuts locked to beats via a ≤ 1% music stretch.
13. **Never have two copies of the same number on screen.** The HUD counter was still fading while the big payoff number landed ("10100 m"). Clear the HUD completely before the payoff starts.
14. **Re-entry x must match the exit x, not just "the same side".** Portal exit at 0.78 W → the next world's hero starts at ~0.75 W and the camera eases back to its run position over ~1 s.
15. **A rap bed must sit in front.** SFX at −20…−32 dB RMS over music at −22…−24 dB; with SFX 10 dB hotter than the music the verse became a wash. Duck only on the big hits.
16. **Threat scale reads on a phone at ≥ ~8% of frame height.** 40 px soldiers vanish; the far-line army needs 2–2.5× and to advance on him.
17. **Telegraph a hazard ≥ 0.6 s before it lands** (a falling slab visible from above, a growing shadow on the track), or the hurdle reads as random.
18. **The hero is too small at ~25% of frame height**; aim for 35–40% and fill the lower third (foreground parallax), especially on the cream paper world.
19. **Loudness: ffmpeg 6 here, so lemo's mux.sh won't run** — use two-pass `loudnorm` (I −14, TP −2, linear) at the mux and re-check the AAC peak; a WAV limited to −2.3 dBTP still came out at +0.9 after AAC.

## Round 3 — Heroes v3 (user notes: "the second frame is too boring", "scrap all the audio, including the song"; battlefield suggested)
20. **A middle world needs its own spectacle, not just a backdrop.** The paper world became a battlefield in layers: smoke washes, banners, pairs fighting on a midground line (blades meeting in rhythm with small ink sparks), arrow volleys on the beats, the army charging on the far line, debris streaming through the lower third (parallax 1.35×), and a duel on the beat (a soldier closes in and thrusts; parry with an ink burst, camera push-in + shake; he tumbles away). Keep the one accent for the one meaning (red = distance); the battle stays grey ink.
21. **Pick music whose grid the picture can live on.** The 120 BPM track gives a 0.5 s grid; retime every event onto it (switches 6/12 s, blast 4 s, spears 8/8.5/9 s, parry 10 s, slab 14.5 s, tape 16.5 s, freeze 17.5 s), then nudge the track ≤ 0.2% so its beats hit exactly. Start on a downbeat (here beat 72 = 35.968 s) so the track's own sections do the storytelling: quiet open → lift on the blast → full section on the last world.
22. **A sound palette per world** sells the style change as much as the picture: pixel = real recordings bit-crushed (acrusher bits 5, samples 7) plus blip arpeggios (power-up run on the leap); paper = card/paper/wood foley and distant metal clinks for the background fighting; track = heavy concrete and metal with a weight layer under every boot.
23. **Telegraph hazards:** the slab is visible falling for 0.7 s with a shadow growing on the track before it lands on the beat.
24. **Give the freeze a sound shape:** reversed-bell swell into the freeze, the hit on the beat, the band drops to 25% for a bar, a final low hit on the last beat, then out.
25. **Transient SFX read by their peaks, not their RMS:** 8-bit steps averaging 5 dB under the bed still cut through; judge footsteps by peak-over-music, hits by RMS.
