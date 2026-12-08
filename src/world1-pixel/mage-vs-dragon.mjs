// 10 s, 9:16 pixel scene: the pixelfx stickman-run effect sprinting through a dawn landscape.
//   node scene.mjs <pixelfx checkout> <out.mp4> [--stills t1,t2,...]
// Canvas 90x160, scaled 12x with nearest-neighbour to 1080x1920. Every frame is a pure function of t.
import { spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const LIB = resolve(process.argv[2]), OUT = process.argv[3];
const core = await import(pathToFileURL(`${LIB}/src/core/index.js`));
const run = await import(pathToFileURL(`${LIB}/src/fx/critters/stickman-run.js`));
const portal = await import(pathToFileURL(`${LIB}/src/fx/arcane/portal.js`));
const breath = await import(pathToFileURL(`${LIB}/src/fx/fire/fire-breath.js`));
const { createFrame, clearFrame, createFx, composite, painterFor, hex, rng, clamp, lerp, resolveOptions, ease } = core;

const W = 90, H = 160, K = 12, FPS = 30, DUR = 6.0, GY = 128, MANX = 34, SPEED = 100;
const C = (h) => hex(h);
// a dawn that brightens over the ten seconds: hard colour steps, no smooth gradients
const SKY0 = ["#120f2a", "#1d1840", "#2c2256", "#47306a", "#6e3f74", "#9c5276", "#c86c6c", "#e89a6a"].map(C);
const SKY1 = ["#1d2a5a", "#2b3a72", "#3f4d88", "#5e5f98", "#8a6e98", "#bb7f8c", "#e69a7c", "#f8c486"].map(C);
const MIX = (a, b, u) => {
  const r = (x, s) => (x >>> s) & 255, m = (s) => Math.round(lerp(r(a, s), r(b, s), u));
  return (0xff << 24) | (m(16) << 16) | (m(8) << 8) | m(0);
};
const FAR = [C("#2a2450"), C("#3a3168")], MID = [C("#1c1a36"), C("#2a2548")], NEAR = C("#141226");
const GROUND = [C("#2a2238"), C("#3a2e44"), C("#55425a")], GRASS = [C("#1f3a3a"), C("#2f5a4a"), C("#5a8a62")];
const SUN = [C("#f8c486"), C("#ffe2a8"), C("#fff6dc")];

// a 1D ridge height: layered sines, tileable over `period` px so scrolling never runs out
function ridge(x, seed, amp, period) {
  const g = rng(seed, 5);
  let y = 0;
  for (let k = 1; k <= 3; k++) {
    const ph = g.next() * Math.PI * 2;
    y += Math.sin((x / period) * Math.PI * 2 * k * (k === 3 ? 2 : 1) + ph) / k;
  }
  return y * amp;
}

function drawScene(p, t) {
  const u = clamp(t / 10);                                          // dawn progress (as in the 10 s version)
  // sky bands
  const bands = SKY0.length, top = 0, bottom = GY - 10;
  for (let i = 0; i < bands; i++) {
    const y0 = Math.round(top + ((bottom - top) * i) / bands), y1 = Math.round(top + ((bottom - top) * (i + 1)) / bands);
    p.rect(0, y0, W, y1 - y0, MIX(SKY0[i], SKY1[i], u));
  }
  // stars fading out as the sun comes up
  for (let i = 0; i < 26; i++) {
    const g = rng(9, i), x = Math.floor(g.next() * W), y = Math.floor(g.next() * 60), tw = 0.5 + 0.5 * Math.sin(t * (2 + g.next() * 3) + i);
    const a = clamp(1 - u * 1.6) * (0.4 + 0.6 * tw);
    if (a > 0.08) p.blend(x, y, C("#e8e4ff"), a);
  }
  // sun rising behind the far mountains, with a soft light pool
  const sy = lerp(GY - 18, GY - 52, sstep(u)), sx = 64;
  p.glow(sx, sy, 34, SUN[0], 0.22 + 0.2 * u);
  p.circle(sx, sy, 9, SUN[1]);
  p.circle(sx, sy, 6, SUN[2]);
  // parallax ridges
  const layer = (off, base, amp, period, seed, col, rim) => {
    for (let x = 0; x < W; x++) {
      const h = Math.round(base + ridge(x + off, seed, amp, period));
      p.rect(x, h, 1, GY - h + 1, col);
      if (rim) p.blend(x, h, rim, 0.55);
    }
  };
  layer(t * 6, GY - 34, 7, 140, 3, FAR[0], MIX(FAR[1], SUN[0], 0.35 * u));
  layer(t * 18, GY - 18, 5, 90, 7, MID[0], MID[1]);
  // near trees and fence posts slide past fast
  const PER = 46;
  for (let k = -1; k < 4; k++) {
    const g = rng(21, k + Math.floor((t * 55) / PER));
    const x = Math.round(k * PER - ((t * 55) % PER) + g.next() * 18);
    if (g.next() < 0.55) {                                         // a tree: trunk and a stepped round crown
      const h = 16 + Math.floor(g.next() * 8);
      p.rect(x, GY - h + 6, 2, h - 6, NEAR);
      p.circle(x + 1, GY - h, 6 + (h % 3), NEAR);
      p.circle(x - 3, GY - h + 4, 4, NEAR);
    } else {                                                       // a fence run
      for (let j = 0; j < 3; j++) p.rect(x + j * 7, GY - 9, 1, 9, NEAR);
      p.rect(x, GY - 7, 15, 1, NEAR); p.rect(x, GY - 4, 15, 1, NEAR);
    }
  }
  // ground: grass lip, soil, pebbles scrolling at the runner's foot speed
  p.rect(0, GY + 1, W, H - GY, GROUND[0]);
  for (let x = 0; x < W; x++) {
    const wx = x + t * SPEED, g = rng(4, Math.floor(wx));
    p.px(x, GY, GRASS[1]);
    if (g.next() < 0.35) p.px(x, GY - 1, GRASS[g.next() < 0.5 ? 0 : 2]);
    p.px(x, GY + 1, GRASS[0]);
  }
  for (let i = 0; i < 40; i++) {                                    // pebbles and soil flecks, nearer rows faster
    const g = rng(13, i), row = GY + 3 + Math.floor(g.next() * (H - GY - 4)), depth = (row - GY) / (H - GY);
    const sp = SPEED * (1 + depth * 0.9), span = W + 20;
    const x = Math.round(W + 10 - ((((t * sp + g.next() * span) % span) + span) % span));
    p.px(x, row, GROUND[g.next() < 0.6 ? 1 : 2]);
    if (g.next() < 0.3) p.px(x + 1, row, GROUND[1]);
  }
  // warm light from the sun along the ground, rising with it
  p.glow(sx, GY, 40, SUN[0], 0.06 + 0.1 * u);
}
const sstep = (x) => x * x * (3 - 2 * x);

const frame = createFrame(W, H), img = new Uint8ClampedArray(W * H * 4);
const runner = createFx(run, { x: MANX, y: GY, speed: SPEED, dust: ["#2a2238", "#55425a", "#8a7088"], palette: ["#4a4064", "#a49cc0", "#f2eef8", "#ffffff"] });
const N = Math.round(DUR * FPS);
const T_OPEN = 4.45, T_JUMP = 5.15, T_IN = 5.95, PX = 70, PY = GY - 3;   // the rift opens ahead of him; he leaps in
const PO = resolveOptions(portal.meta, { seed: 4 });
const BO = resolveOptions(breath.meta, { seed: 2, speed: 120, spread: 0.26 });
const BO2 = resolveOptions(breath.meta, { seed: 3, speed: 150, spread: 0.2 });   // the aimed blast: tighter and longer
// ---- the dragon: a pixel silhouette drifting behind and above him, wings beating, breathing fire in bursts
const DK = hex("#1c0f26"), DR = hex("#5c2a58"), DE = hex("#ffb84a"), DB = hex("#2e1838");
const BEAT = 2 / 3;                                                // the music is stretched so a beat is exactly 2/3 s
const BURSTS = [[-0.6, 1.7, "over"], [3.45, 4.35, "feet"]];        // roaring at frame 0 (the hook); the second blast aims at his feet on beat 6
const T_HOP = 4.0 - 0.22, HOP_LEN = 0.46;                          // he hops the blast that lands on beat 6
function dragonAt(t) {                                             // fully in frame, swooping lower for the second blast
  const sw = Math.sin(Math.PI * clamp((t - 2.7) / 2.2)) ** 1.5;
  return { x: 20 + 3 * Math.sin(t * 0.8) + 6 * sw, y: 48 + 3 * Math.sin(t * 1.6 + 0.5) + 14 * sw, k: 1.5 };
}
function drawDragon(p, t) {
  const { x, y, k } = dragonAt(t), flap = Math.sin(t * 7.5);
  const X = (dx) => x + dx * k, Y = (dy) => y + dy * k;
  p.place(0, 0);
  const wing = (dir, col) => { const tipY = Y(-16 * flap * dir - 4), bx = X(2);
    p.poly([[X(-4), Y(-1)], [X(7), Y(-2)], [X(3 - 4 * flap), tipY], [X(-7), tipY + 4 * flap * k]], col); };
  wing(-0.6, DB);
  p.ellipse(x, Y(1), 9 * k, 4 * k, DK);
  p.poly([[X(6), Y(-1)], [X(11), Y(-6)], [X(14), Y(-5)], [X(9), Y(1)]], DK);
  p.poly([[X(11), Y(-7)], [X(19), Y(-4)], [X(18), Y(-2)], [X(12), Y(-3)]], DK);
  p.tri(X(11), Y(-7), X(9), Y(-11), X(13), Y(-7), DK);
  p.px(X(15), Y(-5), DE); p.px(X(15) + 1, Y(-5), DE); p.light(X(15), Y(-5), DE, 0.8);
  p.poly([[X(-8), Y(0)], [X(-18), Y(4 + 2 * Math.sin(t * 3))], [X(-22), Y(2 + 3 * Math.sin(t * 3 + 1))], [X(-8), Y(3)]], DK);
  p.line(X(-7), Y(-3), X(8), Y(-3), DR, 0.6);
  wing(1, DK);
  p.line(X(2), Y(-2), X(1 - 4 * flap), Y(-16 * flap - 4), DR, 0.7);
  for (let i = 0; i < 4; i++) { const tt = i / 3; p.px(X(6 + tt * 6), Y(-1 - tt * 5), DR); }
}
function burst(t) { for (const [a, b, kind] of BURSTS) { const k = clamp((t - a) / 0.2) * clamp((b - t) / 0.3); if (k > 0) return { k, kind }; } return null; }
const scorchAt = MANX + 2;                                         // where his feet were when the blast landed
function drawBreath(p, t, runnerX) {
  const B = burst(t); if (!B) return;
  const { x, y, k } = dragonAt(t), mx = x + 19 * k, my = y - 3 * k;
  let ang;
  if (B.kind === "over") ang = 0.5 + 0.08 * Math.sin(t * 5);                       // a near miss over his head
  else ang = Math.atan2(GY - 1 - my, scorchAt - mx);                                // straight at his feet
  p.place(mx, my, false, ang); p.fade = B.k; p.lightK = 0.9;
  breath.draw(p, t % 1.5, B.kind === "feet" ? BO2 : BO);
  p.fade = 1; p.place(0, 0);
  if (B.kind === "feet") p.glow(scorchAt, GY, 30, hex("#ff8a3a"), 0.5 * B.k);
}
function drawScorch(p, t) {                                         // the floor stays burnt where the blast hit, drifting back with the ground
  if (t < 3.9) return;
  const age = t - 3.9, sx = scorchAt - age * SPEED;
  if (sx < -20) return;
  for (let i = -6; i <= 6; i++) p.dot(sx + i, GY, hex("#120a10"), 0.9 - Math.abs(i) / 8);
  if (age < 1.2) for (let i = 0; i < 5; i++) { const r = rng(5, i); p.dot(sx - 4 + r.next() * 8, GY - 1 - age * (6 + r.next() * 8), hex("#ffb060"), 1 - age / 1.2); }
}
// ---- the mage's kit, fitted to the run pose (hat, cape, staff with a glowing orb)
const HAT = hex("#5a3a9a"), HATL = hex("#8d6ad0"), CAPE = hex("#3d2a6e"), STAFF = hex("#8a6a44"), ORB = hex("#7ff0ff");
function drawMage(p, t, ox, oy, when) {
  const b = run.body(t % 0.6); p.place(ox, oy);
  if (when === "back") {
    const wv = Math.sin(t * 14), s = b.sh;
    p.poly([[s[0] - 1, s[1]], [s[0] - 9, s[1] + 5 + wv], [s[0] - 13, s[1] + 11 + 2 * wv], [b.hip[0] - 1, b.hip[1] + 1]], CAPE, 0.9);
    return;
  }
  const h = b.head; // pointed hat swept back by the run
  p.poly([[h[0] - 5, h[1] - 1], [h[0] + 4, h[1] - 2], [h[0] - 7, h[1] - 12 + Math.sin(t * 10) * 0.8]], HAT);
  p.line(h[0] - 6, h[1] - 1, h[0] + 5, h[1] - 2, HATL);
  p.px(h[0] - 2, h[1] - 6, HATL);
  const hand = b.arms[1].hand, a = 0.28;                           // staff through the near hand, top leaning forward
  const top = [hand[0] + Math.sin(a) * 11, hand[1] - Math.cos(a) * 11], bot = [hand[0] - Math.sin(a) * 8, hand[1] + Math.cos(a) * 8];
  p.line(bot[0], bot[1], top[0], top[1], STAFF);
  p.circle(top[0], top[1] - 1, 1.6, ORB); p.glow(top[0], top[1] - 1, 9, ORB, 0.45); p.px(top[0] - 0.5, top[1] - 2, hex("#ffffff"));
  p.place(0, 0);
}
function hop(t) { const u = (t - T_HOP) / HOP_LEN; return u > 0 && u < 1 ? -15 * Math.sin(Math.PI * u) : 0; }
function jump(t) {                                                // runner's offset during the leap: forward into the rift and up
  const u = clamp((t - T_JUMP) / (T_IN - T_JUMP));
  return { dx: (PX - 4 - MANX) * ease.inOutSine(u), dy: lerp(0, -12, u) - 18 * Math.sin(Math.PI * u) + hop(t), k: u };   // up off the floor, arcing down into the rift's centre
}
function render(t) {
  clearFrame(frame);
  const p = painterFor(frame); p.place(0, 0); p.fade = 1; p.lightK = 1; p.layer = "front";
  drawScene(p, t);
  drawScorch(p, t);
  drawDragon(p, t);
  drawBreath(p, t, runner.options.x ?? MANX);
  // the rift: grows open with an overshoot, its own spiral and motes running on its own clock
  const open = t < T_OPEN ? 0 : ease.outBack(clamp((t - T_OPEN) / 0.7), 1.6);
  const flare = clamp((t - (T_IN - 0.35)) / 0.35);
  if (open > 0.02) {
    const o = { ...PO, width: Math.max(1, 17 * open * (1 + 0.25 * flare)), height: Math.max(2, 29 * open * (1 + 0.2 * flare)) };
    p.place(PX, PY); p.layer = "back"; portal.drawBack(p, (t - T_OPEN) % 2.4, o);
  }
  if (open > 0.02 && jump(t).k <= 0.75) { const o = { ...PO, width: Math.max(1, 17 * open * (1 + 0.25 * flare)), height: Math.max(2, 29 * open * (1 + 0.2 * flare)) }; p.place(PX, PY); p.layer = "front"; portal.draw(p, (t - T_OPEN) % 2.4, o); }
  // runner: sprinting, then leaping into the rift (he shrinks into it at the very end)
  const j = jump(t);
  runner.options.x = MANX + j.dx; runner.options.y = GY + j.dy;
  if (j.k < 0.97) { drawMage(p, t, MANX + j.dx, GY + j.dy, "back"); runner.draw(frame); drawMage(p, t, MANX + j.dx, GY + j.dy, "front"); }
  if (open > 0.02 && j.k > 0.75) { const o = { ...PO, width: Math.max(1, 17 * open * (1 + 0.25 * flare)), height: Math.max(2, 29 * open * (1 + 0.2 * flare)) }; p.place(PX, PY); p.layer = "front"; portal.draw(p, (t - T_OPEN) % 2.4, o); }
  // the distance counter, in pixel type: 0 -> 33 m over this world
  p.place(0, 0);
  const m = Math.min(33, Math.round((33 * t) / (T_IN - 0.25)));
  p.text("DISTANCE", 6, 8, hex("#a49cc0"), { font: "mini" });
  p.text(`${m} m`, 6, 16, hex("#f2eef8"), { font: "big", scale: 2, shadow: true });
  // the flare as he goes in: the rift's light fills the frame
  if (flare > 0) p.glow(PX, PY - 14, 40 + 80 * flare, hex("#e8d8ff"), 0.6 * flare * flare);
  composite(frame, img, 0xff000000);
  return Buffer.from(img.buffer.slice(0));
}

const stills = process.argv.includes("--stills") ? process.argv[process.argv.indexOf("--stills") + 1].split(",").map(Number) : null;
if (stills) {
  mkdirSync(OUT, { recursive: true });
  let last = 0;
  for (const s of stills) { runner.update(s - last); last = s; writeFileSync(`${OUT}/s_${s.toFixed(2)}.rgba`, render(s)); }
  console.log("stills", stills.length);
} else {
  const parts = [];
  for (let i = 0; i < N; i++) { if (i) runner.update(1 / FPS); parts.push(render(i / FPS)); }
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
    "-vf", `scale=${W * K}:${H * K}:flags=neighbor,format=yuv420p`, "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", OUT],
    { input: Buffer.concat(parts), maxBuffer: 1 << 30 });
  console.log(r.status === 0 ? `wrote ${OUT} (${N} frames)` : r.stderr.toString());
}
