import { fit, hex, clamp, lerp, ease, rng, TAU } from "../../core/index.js";

export const meta = {
  name: "Stickman run",
  desc: "A chalk-white stickman sprints right: knees drive, arms pump, a hop between strides; each footfall kicks dust back along the floor and faint streaks trail him.",
  tags: ["critter", "stickman", "run", "sprint", "character", "ground", "loop"],
  size: [112, 72],
  origin: [64, 64],
  duration: 0.6,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#3a3550", "#8f8aa8", "#e9e4f2", "#ffffff"],
    dust: ["#5a4c44", "#8a7868", "#c8b8a0"],
    speed: 100, // px/s the floor slides back under him (dust drifts with it)
    seed: 1,
  },
};

const D = meta.duration;
// bones, px (stock character scale: about 38 px tall)
const THIGH = 9, SHIN = 9.5, TORSO = 12, NECK = 2, HEAD = 3.6, UPPER = 6.5, FORE = 6.5;
const LEAN = 0.32; // torso leans into the run

// key poses of one leg over a stride (phase, thigh angle forward +, knee flex): a sprint, not a walk
const LEG_KEYS = [
  [0.00, 0.48, 0.18],  // contact: foot lands just ahead of the hip
  [0.14, 0.08, 0.42],  // mid-stance: knee gives
  [0.30, -0.52, 0.20], // toe-off: leg long behind
  [0.46, -0.42, 1.75], // heel kicks up behind
  [0.66, 0.62, 1.85],  // knee drives up and forward
  [0.86, 0.72, 0.75],  // shin reaches out
];
// periodic Catmull-Rom through the keys
function keyed(keys, f, col) {
  f = ((f % 1) + 1) % 1;
  const n = keys.length;
  let i = n - 1;
  for (let k = 0; k < n; k++) if (keys[k][0] <= f) i = k;
  const k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  const t0 = k1[0], t1 = i + 1 < n ? k2[0] : 1 + k2[0];
  const u = (f - t0) / (t1 - t0);
  const p0 = k0[col], p1 = k1[col], p2 = k2[col], p3 = k3[col];
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
}
function leg(f) {
  const th = keyed(LEG_KEYS, f, 1), flex = Math.max(0, keyed(LEG_KEYS, f, 2));
  const kx = Math.sin(th) * THIGH, ky = Math.cos(th) * THIGH, sh = th - flex;
  return { kx, ky, fx: kx + Math.sin(sh) * SHIN, fy: ky + Math.cos(sh) * SHIN };
}
// one arm at phase f, opposite its leg: pumps from the shoulder, elbow held near a right angle
function arm(f) {
  const a = TAU * f;
  const sw = -0.85 * Math.sin(a) + 0.15;
  const ex = Math.sin(sw) * UPPER, ey = Math.cos(sw) * UPPER;
  const fa = sw + 1.55 + 0.25 * Math.sin(a);                         // forearm swings up in front of the elbow
  return { ex, ey, hx: ex + Math.sin(fa) * FORE, hy: ey - Math.cos(fa) * -FORE };
}

/** The whole body at loop time t, in local space (feet on y = 0). Exported for scenes that want the pose. */
export function body(t) {
  const f = (t / D) % 1, A = leg(f), B = leg(f + 0.5);
  // a foot in stance (phase 0..0.3 of its own stride) holds the floor; between toe-off and the next contact he is airborne
  const stance = (g) => (((g % 1) + 1) % 1) < 0.3;
  const sA = stance(f), sB = stance(f + 0.5);
  let hipY = sA ? -A.fy : sB ? -B.fy : null;
  if (hipY === null) {                                             // flight: a small hop between toe-off and contact
    const g = ((f % 0.5) - 0.3) / 0.2, edge = (h) => -(h ? A.fy : B.fy);
    const from = edge(((f % 1) < 0.5)), to = edge(!((f % 1) < 0.5));
    hipY = lerp(-leg(0.3).fy, -leg(0).fy, g) - 2.2 * Math.sin(Math.PI * g);
    void from; void to;
  }
  const hip = [0, hipY];
  const sh = [hip[0] + Math.sin(LEAN) * TORSO, hip[1] - Math.cos(LEAN) * TORSO];
  const nk = [sh[0] + Math.sin(LEAN + 0.15) * NECK, sh[1] - Math.cos(LEAN + 0.15) * NECK];
  const head = [nk[0] + Math.sin(LEAN + 0.15) * HEAD, nk[1] - Math.cos(LEAN + 0.15) * HEAD];
  const P = (o, x, y) => [o[0] + x, o[1] + y];
  const legs = [A, B].map((L, k) => ({ knee: P(hip, L.kx, L.ky), foot: P(hip, L.fx, Math.min(L.fy, -hipY)), down: k ? sB : sA }));
  const arms = [arm(f + 0.5), arm(f)].map((R) => ({ elbow: P(sh, R.ex, R.ey), hand: P(sh, R.hx, R.hy) }));
  return { f, hip, sh, nk, head, legs, arms };
}

// footfalls: each foot lands at phase 0 of its own stride
const FALLS = [0, 1].map((k) => { const t = k * D / 2, b = body(t); return { t, k, x: b.legs[k].foot[0] }; });

function limb(p, a, b, c, w) {
  if (w > 1) p.beam(a[0], a[1], b[0], b[1], w, c);
  else p.line(a[0], a[1], b[0], b[1], c);
}

export function drawBack(p, t, o) {
  const C = fit(o.palette, 4), Dc = fit(o.dust, 3), V = o.speed;
  // shadow under him
  p.disc(1, 0.5, 5, 0xff0a0810, 0.45);                              // a dark contact shadow, not a pale blob
  // speed streaks: a few faint dashes sliding back behind him (truly translucent, never in front of the body)
  for (let i = 0; i < 4; i++) {
    const g = rng(o.seed, 300 + i), y = -10 - Math.floor(g.next() * 18), len = 6 + Math.floor(g.next() * 8), sp = (112 * (1 + (i % 2))) / D, span = 112;
    const x = -10 - (((t * sp + g.next() * span) % span) + span) % span;
    const k = clamp(1 - (-x - 10) / 50);
    if (k <= 0.02) continue;
    for (let j = 0; j < len; j++) p.blend(x + j, y, C[1], 0.35 * k * (j / len));
  }
  // dust: each footfall kicks a few puffs that drift back with the floor, swell and thin
  for (const fall of FALLS) {
    let age = (((t - fall.t) % D) + D) % D;
    for (; age < 0.55; age += D) {
      const g = rng(o.seed, 11 + fall.k * 7 + Math.round(fall.t * 1000));
      for (let j = 0; j < 4; j++) {
        const r0 = 0.8 + g.next() * 0.8, vx = -(V * (0.5 + g.next() * 0.3)) - 6, up = 2 + g.next() * 5, life = 0.28 + g.next() * 0.2;
        if (age > life) continue;
        const u = age / life, e = ease.outQuad(u);
        const x = fall.x - 1 + vx * age, y = -0.6 - up * e;
        p.disc(x, y, r0 + 2.2 * e, u < 0.3 ? Dc[2] : u < 0.65 ? Dc[1] : Dc[0], 0.6 * (1 - u) ** 1.4);
      }
    }
  }
}

export function draw(p, t, o) {
  const C = fit(o.palette, 4), b = body(t);
  const far = 0, near = 1;
  // far limbs dimmer and behind, near limbs bright and in front: depth from two tones
  const L = (i) => b.legs[i], A = (i) => b.arms[i];
  limb(p, b.sh, A(far).elbow, C[1], 1); limb(p, A(far).elbow, A(far).hand, C[1], 1);
  limb(p, b.hip, L(far).knee, C[1], 1.6); limb(p, L(far).knee, L(far).foot, C[1], 1.6);
  limb(p, b.hip, b.nk, C[2], 1.8);                                     // torso
  limb(p, b.hip, L(near).knee, C[2], 1.8); limb(p, L(near).knee, L(near).foot, C[2], 1.8);
  limb(p, b.sh, A(near).elbow, C[2], 1.6); limb(p, A(near).elbow, A(near).hand, C[2], 1.6);
  // head: a ring with a lit top-left rim
  p.ring(b.head[0], b.head[1], HEAD + 0.6, 1.4, C[2]);
  p.px(b.head[0] - 1.4, b.head[1] - 2.6, C[3]);
  // chalk light: a soft pool round him, a hotter one on the head
  p.glow(b.hip[0] + 2, b.hip[1] - 4, 12, C[1], 0.04);
  p.glow(b.head[0], b.head[1], 6, C[3], 0.18);
}
