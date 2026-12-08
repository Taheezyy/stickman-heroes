"""Sound v3 for 'Stickman: Heroes' (19 s): all new. Music: Sascha Ende "Happy Beats / Business Moves Vol. 1" (CC BY 4.0, bundled with brag),
started on its beat 72 (35.968 s) and nudged 0.14% so a beat is exactly 0.5 s: the quiet section opens the pixel world, the lift lands on
the dragon blast (4.0 s), the full section on the soldier world (12.0 s). SFX: Kenney CC0 recordings, a palette per world:
  pixel  = the recordings bit-crushed (8-bit), arpeggios from one blip;  paper = paper, card, wood and light-metal foley;  track = heavy concrete and metal.
Run: ASSETS=path/to/assets python3 audio/mix.py
"""
import os, json, subprocess, numpy as np
SR = 48000; DUR = 19.0; N = int(DUR * SR)
B = os.environ.get('ASSETS', 'assets'); S = f'{B}/sfx'   # assets/sfx = Kenney CC0 packs, assets/music = the Sascha Ende track
SONG = f'{B}/music/happy-beats-business-moves-vol-1-by-ende-dot-app.mp3'; SONG_BEAT = 35.968; SONG_PERIOD = 0.49925

def load(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
def pitch(x, semis):
    if not semis: return x
    r = 2 ** (semis / 12); idx = np.arange(0, len(x) - 1, r)
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1).astype(np.float32)
def fade(x, a=0.002, b=0.03):
    na, nb = min(int(a * SR), len(x) // 4), min(int(b * SR), len(x) // 2)
    if na: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x
def pan(x, p): a = (p + 1) * np.pi / 4; return x * np.array([np.cos(a), np.sin(a)])[None, :] * np.sqrt(2)
CRUSH = 'acrusher=bits=5:samples=7:mode=lin:aa=0,highpass=f=180,lowpass=f=7000'
cache = {}
def snd(name, semis=0, rev=False, crush=False):
    k = (name, semis, rev, crush)
    if k not in cache:
        x = norm(load(f'{S}/{name}', CRUSH if crush else None)); x = x[::-1].copy() if rev else x
        cache[k] = fade(pitch(x, semis), 0.002 if not rev else 0.05, 0.03)
    return cache[k]
bus = np.zeros((N, 2), np.float32); log = []; HITS = []
def place(t, name, db, semis=0, rev=False, p=0.0, end_at=False, crush=False, label='', big=False):
    x = pan(snd(name, semis, rev, crush), p) * 10 ** (db / 20)
    i = int(round((t - (len(x) / SR if end_at else 0)) * SR)); i0 = max(0, i); x = x[i0 - i:]; n = min(len(x), N - i0)
    if n > 0: bus[i0:i0 + n] += x[:n]; log.append((round(t, 3), label or name, db, semis))
    if big: HITS.append(t)
STRIDE = 0.3

# ================= world 1: mage vs dragon — 8-bit (bit-crushed real recordings)
place(0.0, 'casino/card-shuffle.ogg', -9, semis=-8, crush=True, label='8-bit fire roar (frame 0)')
place(0.0, 'impact/impactPunch_heavy_001.ogg', -10, semis=-6, crush=True, label='8-bit fire whump')
for tr in (0.55, 1.1):
    place(tr, 'casino/card-shuffle.ogg', -12, semis=-9 + int(tr * 2), crush=True, label='8-bit fire roar continues')
for k, t in enumerate(np.arange(0.0, 5.15, STRIDE)):
    if 3.78 < t < 4.24: continue
    place(t, f'ui/click{1 + k % 5}.ogg', -8, semis=7, crush=True, p=-0.1, label='8-bit footstep')
place(3.45, 'casino/card-shuffle.ogg', -8, semis=-7, crush=True, label='8-bit second blast')
place(3.78, 'interface/switch_002.ogg', -11, semis=5, crush=True, label='8-bit hop')
place(4.0, 'impact/impactPunch_heavy_002.ogg', -4, semis=-5, crush=True, label='blast hits (beat 8, music lift)', big=True)
for i, st in enumerate((0, 4, 7, 12)):                                   # a rising blip arpeggio as the rift tears open
    place(4.45 + i * 0.0625, 'interface/select_008.ogg', -15, semis=st - 2, crush=True, label='rift arpeggio')
place(4.45, 'interface/glitch_004.ogg', -14, semis=-4, crush=True, label='rift glitch')
for i, st in enumerate((0, 3, 7, 12, 15, 19)):                           # the leap: a classic power-up run
    place(5.15 + i * 0.07, 'interface/select_008.ogg', -13, semis=st, crush=True, label='leap power-up')
place(6.0, 'impact/impactGlass_heavy_002.ogg', -9, semis=3, crush=True, label='flash (beat 12)', big=True)

# ================= world 2: swordsman on the battlefield — paper, wood and light metal
place(6.34, 'casino/card-shove-2.ogg', -8, label='lands on paper')
place(6.36, 'impact/impactWood_light_000.ogg', -12, label='landing tap')
for k, t in enumerate(np.arange(6.64, 11.3, STRIDE)):
    if 8.78 < t < 9.35: continue
    place(t, f'casino/card-place-{1 + k % 4}.ogg', -14, semis=-2, p=0.1, label='paper footstep')
rngv = np.random.default_rng(3)
for tb in np.arange(6.5, 11.5, 0.5):                                     # the fighting pairs: distant clinks on the off-beats
    place(tb + 0.25 + rngv.uniform(-0.04, 0.04), f'impact/impactMetal_light_00{[2, 3][int(tb * 2) % 2]}.ogg', -27, semis=int(rngv.integers(-2, 5)), p=float(rngv.uniform(-0.7, 0.7)), label='battle clink')
for tv in (6.5, 7.5, 9.5, 10.5):                                         # arrow volleys overhead
    place(tv, 'casino/card-fan-1.ogg', -17, semis=4, p=-0.5, label='arrow volley')
for i, ts in enumerate((8.0, 8.5, 9.0)):                                 # spears: whistle in, thud on the beat
    place(ts - 0.75, 'casino/card-slide-5.ogg', -16, semis=7 + i, p=-0.3 + 0.3 * i, label='spear whistles in')
    place(ts, 'impact/impactPlank_medium_001.ogg', -7, semis=-i, p=-0.2 + 0.2 * i, label='spear sticks (beat)', big=True)
place(8.83, 'casino/card-slide-1.ogg', -14, semis=-2, label='hop')
place(9.3, 'casino/card-slide-8.ogg', -13, semis=-5, label='attacker closes in')
place(10.0, 'impact/impactMetal_medium_001.ogg', -4, semis=2, label='PARRY clash (beat 20)', big=True)
place(10.0, 'impact/impactGlass_medium_002.ogg', -11, semis=5, label='clash ring')
place(10.02, 'impact/impactPunch_medium_000.ogg', -10, label='clash body')
place(10.55, 'impact/impactSoft_medium_003.ogg', -13, semis=-3, label='soldier hits the ground')
place(11.3, 'casino/card-slide-6.ogg', -10, semis=-5, label='leap')
place(12.0, 'impact/impactBell_heavy_003.ogg', -14, semis=9, rev=True, end_at=True, label='rise into the flash')
place(12.0, 'impact/impactGlass_light_002.ogg', -10, label='flash (beat 24)', big=True)

# ================= world 3: soldier in the falling city — heavy concrete and metal
T0 = 12.0; T_TAPE = 4.5; T_FREEZE = 5.5; T_SLAB = 2.5; T_HURDLE = T_SLAB + 0.19
lerp = lambda a, b, u: a + (b - a) * u
def sio(u): u = min(1, max(0, u)); return 0.5 - 0.5 * np.cos(np.pi * u)
def rate(t):
    if t < T_TAPE - 0.25: return 1
    if t < T_TAPE: return lerp(1, 0.25, sio((t - (T_TAPE - 0.25)) / 0.25))
    if t < T_FREEZE: return lerp(0.25, 0.18, (t - T_TAPE) / (T_FREEZE - T_TAPE))
    if t < T_FREEZE + 0.12: return lerp(0.18, 0, (t - T_FREEZE) / 0.12)
    return 0
ts = np.arange(0, 7.0, 1 / 2000); tau = np.cumsum([rate(t) for t in ts]) / 2000
place(T0 + 0.30, 'impact/impactPunch_heavy_000.ogg', -4, label='lands on the track', big=True)
place(T0 + 0.30, 'impact/impactPlate_heavy_001.ogg', -14, semis=-5, label='landing clank')
for k, tt in enumerate(np.arange(0.6, tau[-1], STRIDE)):
    t = ts[min(len(ts) - 1, np.searchsorted(tau, tt))]
    if T_HURDLE - 0.27 < t < T_HURDLE + 0.27 or t >= T_FREEZE: continue
    slow = rate(t) < 0.6
    place(T0 + t, f'impact/footstep_wood_00{[0, 1, 2, 4][k % 4]}.ogg', -10 if not slow else -7, semis=-4 if not slow else -11, p=0.06, label='boot' + (' (slow)' if slow else ''))
    place(T0 + t, 'impact/impactSoft_heavy_000.ogg', -22, semis=-6, label='boot weight')
for tr in (1.0, 2.0, 3.5):
    place(T0 + tr, 'impact/impactWood_heavy_000.ogg', -12, semis=-15, label='tower rumble')
    place(T0 + tr + 0.15, 'impact/impactMining_001.ogg', -18, semis=-8, label='masonry')
place(T0 + T_SLAB - 0.7, 'casino/card-slide-7.ogg', -11, semis=-10, label='slab falls (telegraph)')
place(T0 + T_SLAB, 'impact/impactPlate_heavy_000.ogg', -3, semis=-6, label='slab crash (beat 29)', big=True)
place(T0 + T_SLAB, 'impact/impactMetal_heavy_002.ogg', -10, semis=-8, label='slab crash metal')
place(T0 + T_HURDLE - 0.27, 'casino/card-slide-2.ogg', -11, semis=-4, label='hurdle whoosh')
place(T0 + T_HURDLE + 0.27, 'impact/impactPunch_medium_001.ogg', -10, semis=-3, label='hurdle landing')
place(T0 + T_TAPE - 0.05, 'casino/card-slide-4.ogg', -12, semis=-12, label='tape stretches')
t_snap = ts[np.searchsorted(tau, tau[np.searchsorted(ts, T_TAPE)] + 0.09)]
place(T0 + t_snap, 'impact/impactPunch_heavy_004.ogg', -2, label='TAPE SNAPS', big=True)
place(T0 + t_snap, 'impact/impactMetal_heavy_004.ogg', -11, semis=-4, label='snap ring')
place(T0 + T_FREEZE, 'impact/impactBell_heavy_004.ogg', -14, semis=-3, rev=True, end_at=True, label='swell into the freeze')
place(T0 + T_FREEZE, 'impact/impactBell_heavy_004.ogg', -6, semis=-5, label='FREEZE (beat 35)', big=True)
place(T0 + T_FREEZE + 0.03, 'interface/select_008.ogg', -12, semis=7, label='100 m lands')
place(T0 + T_FREEZE + 0.3, 'ui/rollover2.ogg', -14, label='subtitle')
place(18.5, 'impact/impactSoft_heavy_003.ogg', -9, semis=-9, label='final low hit (beat 37)', big=True)

# ================= music: Vol. 1, beat-locked, in front; ducked under the big hits; out on the last beat
tempo = SONG_PERIOD / 0.5
music = load(SONG, af=f'atrim=start={SONG_BEAT},atempo={tempo:.5f}')[:N].copy() * 10 ** (-8 / 20)
env = np.ones(N)
for h in HITS:
    a, b = max(0, int((h - 0.02) * SR)), min(N, int((h + 0.45) * SR)); k = max(1, int(0.02 * SR)); w = np.ones(b - a)
    w[:k] = np.linspace(1, 10 ** (-5 / 20), k); w[k:] = np.linspace(10 ** (-5 / 20), 1, b - a - k); env[a:b] *= w
# under the freeze the band drops out for a beat, then plays the last bars to the cut
a, b = int(17.5 * SR), int(18.5 * SR); env[a:b] *= np.concatenate([np.linspace(1, 0.25, int(0.05 * SR)), np.full(b - a - int(0.05 * SR), 0.25)])
music *= env[:, None]
fo = int(0.45 * SR); music[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
fi = int(0.02 * SR); music[:fi] *= np.linspace(0, 1, fi)[:, None]

pre = bus + music
def write(path, x): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', path], input=x.astype(np.float32).tobytes(), check=True)
write('premix.wav', pre); write('sfx.wav', bus); write('music.wav', music)
json.dump({'tempo_factor': tempo, 'song_start': SONG_BEAT, 'events': log, 'big_hits': HITS,
           'credits': ['Music: "Happy Beats / Business Moves Vol. 1" by Sascha Ende (ende.app), CC BY 4.0', 'Sound effects: Kenney (kenney.nl), CC0']},
          open('mix_report.json', 'w'), indent=1)
print('events', len(log), 'big hits', len(HITS), 'tempo x', round(tempo, 5))
