// Stickman run (motion-reel): a bold vector sprint, 10 s, 9:16. Pure function of time: window.seek(t) paints frame t.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, springU, SPRING, font, fill } = M;

const BG = '#0b0b12', INK = '#f4f1ea', GOLD = '#f2c27e', DIM = '#2a2836', MID = '#5a5670';
const UI = 'UI';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- the run cycle (same rig as the pixel and paper versions)
const S = 15, THIGH = 9 * S, SHIN = 9.5 * S, TORSO = 12 * S, NECK = 2 * S, HEADR = 3.6 * S, UPPER = 6.5 * S, FORE = 6.5 * S, LEAN = 0.34;
const LEG = [[0, 0.48, 0.18], [0.14, 0.08, 0.42], [0.30, -0.52, 0.20], [0.46, -0.32, 1.85], [0.66, 1.0, 2.1], [0.86, 0.82, 0.8]];
function keyed(f, col) {
  f = ((f % 1) + 1) % 1; const n = LEG.length; let i = n - 1;
  for (let k = 0; k < n; k++) if (LEG[k][0] <= f) i = k;
  const k0 = LEG[(i - 1 + n) % n], k1 = LEG[i], k2 = LEG[(i + 1) % n], k3 = LEG[(i + 2) % n];
  const t0 = k1[0], t1 = i + 1 < n ? k2[0] : 1 + k2[0], u = (f - t0) / (t1 - t0);
  const p0 = k0[col], p1 = k1[col], p2 = k2[col], p3 = k3[col];
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
}

// ---------------------------------------------------------------- time: "ready", "go", sprint, slow motion through the tape, back to speed
const T_GO = -1, T_TAPE = 4.5, T_FREEZE = 5.5, DUR = 7, CYCLE = 0.6, T_LAND = 0.3, T_SLAB = 2.5;   // all on the 120 BPM grid
const timeRate = (t) => (t < T_TAPE - 0.25 ? 1 : t < T_TAPE ? lerp(1, 0.25, E.inOutSine(prog(t, T_TAPE - 0.25, T_TAPE))) : t < T_FREEZE ? lerp(0.25, 0.18, prog(t, T_TAPE, T_FREEZE)) : t < T_FREEZE + 0.12 ? lerp(0.18, 0, prog(t, T_FREEZE, T_FREEZE + 0.12)) : 0);   // slow motion through the tape, then a freeze
const runRate = () => 1;                                         // already at full speed when he lands here
const STEP = 1 / 600, NS = Math.ceil(DUR / STEP) + 2, TAU_ = new Float64Array(NS), PH = new Float64Array(NS), X = new Float64Array(NS);
const FOOT_V = 101.7 * S;
for (let i = 1; i < NS; i++) {
  const t = i * STEP, dtau = timeRate(t) * STEP; TAU_[i] = TAU_[i - 1] + dtau;
  const r = runRate(TAU_[i]); PH[i] = PH[i - 1] + (r * dtau) / CYCLE; X[i] = X[i - 1] + FOOT_V * r * dtau;
}
const at = (arr, t) => { const x = clamp(t / STEP, 0, NS - 2), i = Math.floor(x), u = x - i; return lerp(arr[i], arr[i + 1], u); };
const GY = 1330, TAPE_X = 330 + at(X, T_TAPE) + 115;
const SLAB_X = 330 + at(X, T_SLAB) + 330;                               // lands ahead of him on beat 4
let T_HURDLE = DUR; for (let t = T_SLAB; t < DUR; t += 1 / 240) if (330 + at(X, t) + 40 >= SLAB_X) { T_HURDLE = t; break; }            // the tape sits where his chest is at T_TAPE

function pose(t) {
  const tau = at(TAU_, t), f = at(PH, t), w = E.inOutSine(prog(tau, T_GO - 0.05, T_GO + 0.35));
  // set position: a low crouch, hands near the line, then the drive out
  const legAt = (g, k) => {
    const th = lerp(k ? 0.15 : 0.95, keyed(g, 1), w), fl = lerp(k ? 1.95 : 2.2, keyed(g, 2), w);   // blocks: front knee under the chest, rear knee down, shin flat behind
    const kx = Math.sin(th) * THIGH, ky = Math.cos(th) * THIGH, sh = th - fl;
    return { kx, ky, fx: kx + Math.sin(sh) * SHIN, fy: ky + Math.cos(sh) * SHIN };
  };
  const A = legAt(f, 0), B = legAt(f + 0.5, 1);
  const stance = (g) => (((g % 1) + 1) % 1) < 0.3;
  let hipY = -Math.max(A.fy, B.fy);
  if (w >= 1 && !stance(f) && !stance(f + 0.5)) hipY -= 2.4 * S * Math.sin(Math.PI * clamp(((f % 0.5) - 0.3) / 0.2));
  const lean = lerp(1.15, LEAN, w);                             // nearly flat in the blocks
  let air = t < T_LAND ? -470 * (1 - (t / T_LAND) ** 2) : 0;                   // drops in where the last world let him go
  { const q = (t - T_LAND) / 0.18; if (q > 0 && q < 1) air += 30 * Math.sin(Math.PI * q); }   // landing squash
  { const q = (t - (T_HURDLE - 0.27)) / 0.54; if (q > 0 && q < 1) air -= 240 * Math.sin(Math.PI * q); }   // hurdles the slab
  const x = 330 + at(X, t), hip = [x, GY + hipY + air];
  const sh = [hip[0] + Math.sin(lean) * TORSO, hip[1] - Math.cos(lean) * TORSO];
  const mid = [(hip[0] + sh[0]) / 2 - Math.cos(lean) * 10, (hip[1] + sh[1]) / 2 - Math.sin(lean) * 10];
  const nk = [sh[0] + Math.sin(lean + 0.12) * NECK, sh[1] - Math.cos(lean + 0.12) * NECK];
  const head = [nk[0] + Math.sin(lean - 0.1) * HEADR, nk[1] - Math.cos(lean - 0.1) * HEADR];
  const armAt = (g, k) => {
    const a = TAU * g, swR = -0.9 * Math.sin(a) + 0.15, swing = lerp(k ? -0.15 : 0.05, swR, w);
    const fa = lerp(swing + 0.1, swing + 1.55 + 0.25 * Math.sin(a - 0.5), w);
    const el = [sh[0] + Math.sin(swing) * UPPER, sh[1] + Math.cos(swing) * UPPER];
    return { el, hand: [el[0] + Math.sin(fa) * FORE, el[1] + Math.cos(fa) * FORE * (w > 0.5 ? -1 : 1)] };
  };
  const P = (L) => ({ knee: [hip[0] + L.kx, hip[1] + L.ky], foot: [hip[0] + L.fx, Math.min(hip[1] + L.fy, GY)] });
  const legs = [P(A), P(B)].map((L) => ({ knee: L.knee, foot: [L.foot[0], t < T_LAND ? L.foot[1] + air : L.foot[1]] }));
  return { x, hip, sh, mid, nk, head, legs, arms: [armAt(f + 0.5, 1), armAt(f, 0)], tau };
}

function hose(ctx, a, j, b, k = 0.78) {
  ctx.beginPath(); ctx.moveTo(a[0], a[1]);
  ctx.bezierCurveTo(lerp(a[0], j[0], k), lerp(a[1], j[1], k), lerp(b[0], j[0], k), lerp(b[1], j[1], k), b[0], b[1]); ctx.stroke();
}
function runner(ctx, p, col, lw, alpha = 1, kit = false) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kit) {  // rifle slung across his back: behind the body, butt at the hip, muzzle past the far shoulder
    const a = [p.hip[0] - 70, p.hip[1] + 20], b = [p.sh[0] + 30, p.sh[1] - 110];
    ctx.strokeStyle = '#8f8c9e'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], b[0], 0.22), lerp(a[1], b[1], 0.22)); ctx.stroke();   // the stock
    ctx.strokeStyle = '#6a6878'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.sh[0] - 10, p.sh[1] + 5); ctx.lineTo(p.hip[0] - 20, p.hip[1] - 10); ctx.stroke();   // the sling
  }
  ctx.strokeStyle = col; ctx.lineWidth = lw;
  hose(ctx, p.sh, p.arms[1].el, p.arms[1].hand); hose(ctx, p.hip, p.legs[1].knee, p.legs[1].foot);
  ctx.beginPath(); ctx.moveTo(p.hip[0], p.hip[1]); ctx.quadraticCurveTo(p.mid[0], p.mid[1], p.nk[0], p.nk[1]); ctx.stroke();
  hose(ctx, p.hip, p.legs[0].knee, p.legs[0].foot); hose(ctx, p.sh, p.arms[0].el, p.arms[0].hand);
  ctx.beginPath(); ctx.arc(p.head[0], p.head[1], HEADR, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (kit) {  // helmet: an olive dome with a brim, sitting low on the head
    ctx.fillStyle = '#6f7d4e'; ctx.beginPath(); ctx.arc(p.head[0] - 2, p.head[1] - 4, HEADR * 1.12, Math.PI * 1.0, Math.PI * 2.0); ctx.closePath(); ctx.fill();
    ctx.fillRect(p.head[0] - HEADR * 1.35, p.head[1] - 8, HEADR * 2.6, 12);
    ctx.fillStyle = '#93a46a'; ctx.beginPath(); ctx.arc(p.head[0] - 2, p.head[1] - 4, HEADR * 1.12, Math.PI * 1.15, Math.PI * 1.45); ctx.lineTo(p.head[0] - 2, p.head[1] - 4); ctx.fill();
  }
  ctx.restore();
}

// camera: tracks him with a soft lead, pushes in towards the tape, settles back
function camera(t) {
  const p = pose(t), push = E.inOutSine(prog(t, T_TAPE - 0.6, T_FREEZE + 0.2));
  const lead = 60;   // frame the crouch in the blocks, then lead him
  return { cx: p.x + lead + 120, cy: GY - 320, z: 1 + 0.32 * push, p };
}

// ---------------------------------------------------------------- scene
const HITS = [[8.7, 'tape snaps', 'impact']];

function city(ctx, t, cam) {
  const tau = at(TAU_, t), HZ = GY - 40, par = 0.35;
  // a burning horizon
  const g = ctx.createLinearGradient(0, HZ - 900, 0, HZ); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(230,110,40,0.35)');
  ctx.fillStyle = g; ctx.fillRect(cam.cx - 1600, HZ - 900, 3200, 900);
  ctx.save(); ctx.beginPath(); ctx.rect(cam.cx - 1600, -4000, 3200, HZ + 4000); ctx.clip();
  const base = cam.cx * par;
  const i0 = Math.floor((cam.cx * par) / 230) - 4;                 // an endless skyline: towers keep coming as he runs
  for (let i = i0; i < i0 + 12; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453, r = s1 - Math.floor(s1), s2 = Math.sin(i * 78.233) * 43758.5453, r2 = s2 - Math.floor(s2);
    const w = 150 + 130 * r, h = 520 + 640 * r2, x = cam.cx * (1 - par) + i * 230 + r * 40 - 900 + base * 0;
    const x0 = i * 230 + r * 40 - 600 + cam.cx * (1 - par);
    const s3 = Math.sin(i * 3.137 + 1.7) * 43758.5453, fall0 = (s3 - Math.floor(s3)) < 0.22 ? 99 : -0.4 + 5.2 * (s3 - Math.floor(s3));   // each tower goes at its own moment; some stay standing
    const u = clamp((tau - fall0) / 2.2), dir = r > 0.5 ? 1 : -1;
    const ang = dir * 0.45 * u * u, sink = h * 0.85 * u * u * u;
    ctx.save(); ctx.translate(x0 + (dir > 0 ? w : 0), HZ + sink); ctx.rotate(ang); ctx.translate(-(dir > 0 ? w : 0), 0);
    ctx.fillStyle = '#17151f'; ctx.fillRect(0, -h, w, h);
    ctx.fillStyle = 'rgba(70,62,90,0.6)'; ctx.fillRect(0, -h, 6, h);                         // lit edge
    for (let wy = 40; wy < h - 30; wy += 46) for (let wx = 18; wx < w - 22; wx += 38) {     // windows, some lit, flickering
      const q = Math.sin((i * 31 + wy * 7 + wx * 13) * 1.7) * 43758.5; const qq = q - Math.floor(q);
      if (qq < 0.45) continue;
      const on = qq > 0.8 ? 0.5 + 0.5 * Math.sin(t * 9 + qq * 40) : 1;
      ctx.fillStyle = `rgba(255,${170 + Math.round(60 * qq)},90,${0.55 * on * (1 - 0.6 * u)})`; ctx.fillRect(wx, -h + wy, 16, 22);
    }
    ctx.restore();
    if (u > 0 && u < 1) {  // dust plume at its foot, chunks breaking off the top
      for (let k = 0; k < 6; k++) {
        const a = u * (1 + k * 0.15), rr = 80 + 260 * a;
        const gg = ctx.createRadialGradient(x0 + w / 2 + (k - 2.5) * 50, HZ - 40 - 140 * a * k / 5, 0, x0 + w / 2 + (k - 2.5) * 50, HZ - 40 - 140 * a * k / 5, rr);
        gg.addColorStop(0, `rgba(120,108,124,${0.35 * (1 - u)})`); gg.addColorStop(1, 'rgba(120,108,124,0)');
        ctx.fillStyle = gg; ctx.fillRect(x0 + w / 2 - 700, HZ - 900, 1400, 900);
      }
      for (let k = 0; k < 9; k++) {
        const q = Math.sin((i * 17 + k * 5) * 9.1) * 43758.5, qq = q - Math.floor(q), age = (tau - fall0) - qq * 0.6;
        if (age <= 0) continue;
        const cx = x0 + (dir > 0 ? w : 0) + dir * (40 + 200 * qq) * age, cy = HZ - h * (1 - u * 0.6) + 900 * age * age;
        if (cy > HZ) continue;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(age * (4 + 6 * qq)); ctx.fillStyle = '#211e2c'; ctx.fillRect(-14 - 10 * qq, -10, 28 + 20 * qq, 20); ctx.restore();
      }
    }
  }
  ctx.restore();
}
function world(ctx, t, cam) {
  const tau = cam.p.tau;
  city(ctx, t, cam);
  // far grid of lane lights: slow parallax
  // track: lane lines, distance boards every 10 m (100 m = start to tape)
  ctx.strokeStyle = MID; ctx.lineWidth = 4;
  for (const dy of [0, 120, 260]) { ctx.beginPath(); ctx.moveTo(cam.cx - 2000, GY + dy); ctx.lineTo(cam.cx + 2000, GY + dy); ctx.stroke(); }
  const x0 = 330 + at(X, T_LAND), span = TAPE_X - x0;
  for (let m = 70; m <= 100; m += 10) {
    const x = x0 + (span * (m - 66)) / 34;
    if (Math.abs(x - cam.cx) > 1400) continue;
    ctx.fillStyle = m === 100 ? GOLD : MID; ctx.fillRect(x - 3, GY - 6, 6, 280);
    ctx.font = font(60, 800, UI); ctx.textAlign = 'center'; ctx.fillStyle = m === 100 ? GOLD : '#3c3950';
    if (m && m < 100) ctx.fillText(`${m}`, x, GY + 220);
  }
  // the finish: two posts across the lanes, a tape at chest height that stretches round his chest, then snaps
  const nearB = [TAPE_X - 150, GY + 120], farB = [TAPE_X + 170, GY - 70], CH = 320;   // three-quarter view, so the tape reads as a ribbon across his path
  const N = [nearB[0], nearB[1] - CH], Fp = [farB[0], farB[1] - CH];
  ctx.strokeStyle = '#d8d3e8'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(farB[0], farB[1]); ctx.lineTo(Fp[0], Fp[1] - 20); ctx.stroke();
  ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(nearB[0], nearB[1]); ctx.lineTo(N[0], N[1] - 20); ctx.stroke();
  const chest = [cam.p.sh[0] + 20, cam.p.sh[1] + 40], tauT = at(TAU_, T_TAPE), dt = at(TAU_, t) - tauT;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 10;
  if (dt < 0) { ctx.beginPath(); ctx.moveTo(N[0], N[1]); ctx.quadraticCurveTo((N[0] + Fp[0]) / 2, (N[1] + Fp[1]) / 2 + 18, Fp[0], Fp[1]); ctx.stroke(); }
  else if (dt < 0.09) {   // stretching round his chest
    ctx.beginPath(); ctx.moveTo(N[0], N[1]); ctx.lineTo(chest[0], chest[1]); ctx.lineTo(Fp[0], Fp[1]); ctx.stroke();
  } else {                // snapped: two ends whip back towards their posts and curl
    const u = clamp((dt - 0.09) / 0.35), e = E.outCubic(u);
    for (const [P0, s0] of [[N, 1], [Fp, -1]]) {
      const end = [lerp(chest[0], P0[0] - 60, e), lerp(chest[1], P0[1] + 160 * e, e)];
      ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo(lerp(P0[0], end[0], 0.5) + s0 * 50 * Math.sin(u * 9) * (1 - u), lerp(P0[1], end[1], 0.5) - 40 * (1 - u), end[0], end[1]); ctx.stroke();
    }
  }
  const fl = Math.exp(-(((at(TAU_, t) - tauT - 0.09) / 0.05) ** 2));
  if (fl > 0.01) { const r = ctx.createRadialGradient(chest[0], chest[1], 10, chest[0], chest[1], 560); r.addColorStop(0, `rgba(255,236,200,${0.8 * fl})`); r.addColorStop(1, 'rgba(242,194,126,0)'); ctx.fillStyle = r; ctx.fillRect(chest[0] - 560, chest[1] - 560, 1120, 1120); }
  // the slab: a chunk of a falling tower crashes onto the track ahead of him on beat 4
  { const fallT = 0.7, u = clamp((t - (T_SLAB - fallT)) / fallT), y = lerp(GY - 1700, GY - 70, u * u), rot = lerp(-0.6, 0.12, u);
    if (t > T_SLAB - fallT && t < T_SLAB) {   // telegraph: its shadow grows on the track as it falls
      const k = u * u; ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`; ctx.beginPath(); ctx.ellipse(SLAB_X, GY + 6, 60 + 120 * k, 10 + 14 * k, 0, 0, TAU); ctx.fill(); }
    if (t > T_SLAB - fallT) {
      ctx.save(); ctx.translate(SLAB_X, y); ctx.rotate(rot); ctx.fillStyle = '#26222f'; ctx.fillRect(-150, -70, 300, 140);
      ctx.fillStyle = 'rgba(255,190,100,0.55)'; for (let i = 0; i < 5; i++) ctx.fillRect(-120 + i * 55, -40, 22, 30); ctx.fillStyle = '#4a4458'; ctx.fillRect(-150, -70, 300, 10); ctx.restore();
      const d = t - T_SLAB; if (d > 0 && d < 1.2) for (let k = 0; k < 5; k++) { const rr = 60 + 300 * (d / 1.2) * (0.6 + k * 0.1);
        const g2 = ctx.createRadialGradient(SLAB_X + (k - 2) * 70, GY - 40 - 60 * k * d, 0, SLAB_X + (k - 2) * 70, GY - 40 - 60 * k * d, rr); g2.addColorStop(0, `rgba(150,138,150,${0.45 * (1 - d / 1.2)})`); g2.addColorStop(1, 'rgba(150,138,150,0)'); ctx.fillStyle = g2; ctx.fillRect(SLAB_X - 700, GY - 800, 1400, 900); }
    }
  }
  // speed streaks behind him, longer as he gets faster
  const v = runRate(tau);
  for (let i = 0; i < 9; i++) {
    const seed = Math.sin(i * 91.7) * 43758.5, r = seed - Math.floor(seed);
    const y = GY - 80 - r * 560, len = (180 + r * 260) * v, x = cam.p.x - 160 - ((t * (1400 + r * 900) + r * 1500) % 1500);
    ctx.globalAlpha = 0.35 * v * clamp(1 - (cam.p.x - x) / 1500); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // gold sparks off the tape
  if (t > T_TAPE) for (let i = 0; i < 26; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453, r1 = s1 - Math.floor(s1), s2 = Math.sin(i * 78.233) * 43758.5453, r2 = s2 - Math.floor(s2);
    const age = (t - T_TAPE) * timeRateAvg(t), a = -Math.PI * (0.15 + 0.7 * r1), sp = 700 + 900 * r2;
    const x = TAPE_X + Math.cos(a) * sp * age * 0.6, y = GY - 300 + Math.sin(a) * sp * age * 0.6 + 900 * age * age;
    const life = clamp(1 - age / (0.5 + r2 * 0.4)); if (life <= 0) continue;
    ctx.globalAlpha = life; ctx.fillStyle = r1 > 0.6 ? '#fff' : GOLD; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.globalAlpha = 1;
  }
}
const timeRateAvg = (t) => (at(TAU_, t) - at(TAU_, T_TAPE)) / Math.max(1e-3, t - T_TAPE);

function words(ctx, t) {
  ctx.textBaseline = 'alphabetic';
  const x0 = 330 + at(X, T_LAND), xs = 330 + at(X, t) + 150;
  const m = Math.min(100, 66 + Math.floor(34 * clamp((xs - (x0 + 150)) / (TAPE_X - (x0 + 150)))));
  const fr = clamp((t - (T_FREEZE - 0.2)) / 0.15);                 // the running counter is gone before the payoff lands
  // the running counter, top-left (fades as the finish takes over)
  ctx.globalAlpha = 1 - fr; ctx.textAlign = 'left';
  ctx.font = font(40, 600, UI); ctx.fillStyle = MID; ctx.fillText('DISTANCE', 92, 300);
  ctx.font = font(170, 800, UI); ctx.fillStyle = m >= 100 ? GOLD : INK; ctx.fillText(`${m} m`, 90, 470);
  ctx.globalAlpha = 1;
  if (fr > 0) {   // the freeze: big centred payoff
    const k = springU(t * 2, (T_FREEZE + 0.02) * 2, SPRING.bouncy);
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.textAlign = 'center'; ctx.translate(W / 2, 520 + (1 - k) * 80);
    ctx.font = font(230, 800, UI); ctx.fillStyle = GOLD; ctx.fillText('100 m', 0, 0); ctx.restore();
    const s2 = springU(t * 2, (T_FREEZE + 0.3) * 2, SPRING.gentle);
    ctx.save(); ctx.globalAlpha = clamp(s2); ctx.textAlign = 'center'; ctx.font = font(76, 700, UI); ctx.fillStyle = INK;
    ctx.fillText('mage. swordsman. soldier.', W / 2, 650 + (1 - s2) * 40); ctx.restore();
  }
}

M.film({
  fonts: [font(100, 800, UI)],
  images: {},
  hits: HITS,
  samples: 4,
  draw(ctx, u, t) {
    fill(ctx, BG);
    const g = ctx.createRadialGradient(W * 0.6, H * 0.55, 80, W * 0.6, H * 0.55, 1100); g.addColorStop(0, '#1b1930'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const cam = camera(t);
    ctx.save();
    ctx.translate(W * 0.42, H * 0.6); ctx.scale(cam.z, cam.z); ctx.translate(-cam.cx, -cam.cy);
    world(ctx, t, cam);
    // gold afterimages trail him at speed (smear frames), then the runner
    const v = runRate(cam.p.tau);
    if (t > T_LAND + 0.3 && t < T_FREEZE) runner(ctx, pose(t - 0.04), GOLD, 15, 0.13);   // one faint ghost
    runner(ctx, cam.p, INK, 17, 1, true);
    ctx.restore();
    words(ctx, t);
  },
});
