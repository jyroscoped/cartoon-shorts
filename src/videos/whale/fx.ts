// Effect drawings for "Get a Whale of a Deal" (flat ink cards): stink lines, the tape measure, the engineer's thought
// bubble, the 1970 TV camera, the explosion, flying blubber, smoke, the ketchup packet and its splat, the dealership
// banner, the ballot box and the three diagrams (pieces for the gulls; explosions throw, they don't erase; a very big
// stomp).
import { Pen, INK, SKIN, fxBurst, fxPuff, fxNote } from "./toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const GREY = "#7d8798", GREY_L = "#aeb6c2", BLUB = "#e7c9c2", RED = "#d6323a", KET = "#c8232c";

const card = (p: Pen) => {
  p.poly([[30, 30], [870, 24], [876, 870], [24, 876]], "#f6eedb", 12);
  p.poly([[60, 60], [840, 56], [844, 840], [56, 844]], null, 3);
};
const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = rad(k * 45); pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
/** a side-on cartoon whale centred at (cx, cy), scale s; dead = X eye */
export const whaleIcon = (p: Pen, cx: number, cy: number, s: number, dead = true, col = GREY) => {
  const P = (pts: P2[]) => pts.map(([x, y]) => [cx + x * s, cy + y * s] as P2);
  p.poly(P([[-160, 10], [-150, -45], [-100, -70], [0, -72], [90, -50], [150, -18], [190, -8], [235, -50], [250, -40], [215, 0], [250, 40], [235, 50], [190, 10], [140, 40], [40, 62], [-90, 60], [-150, 40]]), col, 9);
  p.poly(P([[-150, 30], [-90, 55], [40, 56], [100, 38], [-20, 30]]), GREY_L, 0);
  if (dead) { p.stroke(P([[-120, -30], [-100, -10]]), 7); p.stroke(P([[-120, -10], [-100, -30]]), 7); }
  else p.dot(cx - 110 * s, cy - 22 * s, 8 * s + 2);
  p.stroke(P([[-158, 18], [-110, 26], [-80, 20]]), 6);
};
/** a dynamite stick with a fizzing fuse at (cx, cy), angle a */
export const stickIcon = (p: Pen, cx: number, cy: number, s: number, a = 0, fizz = 0) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(a); g.scale(s, s);
  p.poly([[-28, -90], [28, -90], [28, 90], [-28, 90]], "#e2453c", 8);
  p.stroke([[-28, -50], [28, -50]], 6, "#a82a2a"); p.stroke([[-28, 50], [28, 50]], 6, "#a82a2a");
  p.stroke([[0, -90], [14, -120], [6, -140]], 6);
  if (fizz > 0) sparkle(p, 6, -150, 22 + 8 * Math.sin(fizz * 20), "#ffd24a");
  g.restore();
};

/** wavy stink lines rising off something, on a 600 x 600 canvas, t = time */
export const fxStink = (p: Pen, t: number) => {
  for (let k = 0; k < 4; k++) {
    const x0 = 120 + k * 120, ph = t * 3 + k * 1.7, pts: P2[] = [];
    for (let i = 0; i <= 10; i++) { const y = 560 - i * 48; pts.push([x0 + 26 * Math.sin(ph + i * 0.9), y]); }
    const u = ((t * 0.6 + k * 0.25) % 1);
    p.line(pts.slice(0, 3 + Math.round(8 * u)), "#8fbf4a", 16);
  }
};
/** a yellow tape measure strip (1200 x 200 canvas), u 0..1 how far it has run out, with a "14 m" tag at the end */
export const fxTape = (p: Pen, u: number) => {
  const x1 = 60 + 1080 * u;
  p.poly([[40, 70], [x1, 70], [x1, 130], [40, 130]], "#f2c230", 7);
  for (let x = 80; x < x1 - 10; x += 40) p.stroke([[x, 70], [x, x % 200 === 0 ? 105 : 92]], 5);
  p.poly([[10, 50], [80, 50], [80, 150], [10, 150]], "#d6323a", 8);
};
/** the "14 m" tag on its own card (300 x 200), pop 0..1 */
export const fxTag14 = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(150, 100); g.scale(pop, pop); g.translate(-150, -100);
  p.poly([[30, 40], [270, 40], [270, 160], [30, 160]], "#ffffff", 9);
  g.fillStyle = INK; g.font = "900 96px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("14m", 150, 104);
  g.restore();
};
/** an "8 t" weight dropping (400 x 400 canvas), pop 0..1 */
export const fxWeight = (p: Pen, pop: number) => {
  const s = pop;
  p.poly([[200 - 140 * s, 360], [200 + 140 * s, 360], [200 + 100 * s, 360 - 220 * s], [200 - 100 * s, 360 - 220 * s]], "#4a4652", 10);
  p.ell(200, 360 - 245 * s, 50 * s, 40 * s, null, 9);
  if (s > 0.7) { const g = p.g; g.fillStyle = "#f4f1ea"; g.font = "900 96px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("8t", 200, 255); }
};
/** the engineer's thought bubble (600 x 600): stage 0 a boulder on a road, stage 1 the boulder blown to bits (u) */
export const fxIdeaBubble = (p: Pen, st: number, u: number, pop: number) => {
  const s = pop;
  p.ell(300, 250, 250 * s, 210 * s, "#ffffff", 10);
  p.ell(150, 500, 34 * s, 28 * s, "#ffffff", 8); p.ell(95, 560, 18 * s, 15 * s, "#ffffff", 6);
  if (s < 0.6) return;
  p.poly([[90, 330], [510, 330], [470, 400], [130, 400]], "#6c6870", 7);
  p.stroke([[160, 365], [220, 365]], 8, "#f4f1ea"); p.stroke([[290, 365], [350, 365]], 8, "#f4f1ea"); p.stroke([[420, 365], [460, 365]], 8, "#f4f1ea");
  if (st === 0) {
    p.poly([[220, 330], [215, 250], [260, 200], [340, 195], [390, 240], [385, 330]], "#9a8f86", 9);
    p.poly([[250, 230], [290, 212], [300, 240]], "#b8aea4", 0);
  } else {
    const e = 1 - (1 - u) ** 3;
    p.g.save(); p.g.translate(300, 260); p.g.scale(0.55 + 0.25 * e, 0.55 + 0.25 * e); p.g.translate(-250, -250);
    fxBurst(p, Math.min(0.9, u), "#ffd24a", 12, 40, 230); p.g.restore();
    for (let k = 0; k < 6; k++) { const a = rad(200 + k * 28), d = 40 + 150 * e; p.poly([[300 + d * Math.cos(a) - 18, 270 + d * Math.sin(a)], [300 + d * Math.cos(a), 270 + d * Math.sin(a) - 20], [300 + d * Math.cos(a) + 18, 270 + d * Math.sin(a)]], "#9a8f86", 6); }
  }
};
/** diagram 1 (900 x 900): the whale (st 0), cut into small pieces (st 1), gulls eat them up (st 2) */
export const fxPiecesCard = (p: Pen, st: number, u: number) => {
  card(p);
  if (st === 0) { whaleIcon(p, 450, 470, 1.55); return; }
  const spread = st === 1 ? u : 1;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x = 280 + i * 110 + (i - 1.5) * 40 * spread, y = 400 + j * 90 + (j - 1) * 30 * spread;
    const gone = st === 2 && (i * 3 + j) / 12 < u;
    if (!gone) p.poly([[x - 40, y - 30], [x + 40, y - 34], [x + 44, y + 30], [x - 36, y + 34]], j === 2 ? GREY_L : GREY, 7);
  }
  if (st === 2) for (let k = 0; k < 3; k++) { // gulls swooping in
    const x = 200 + k * 250 + 60 * Math.sin(u * 6 + k), y = 220 + 40 * Math.cos(u * 5 + k * 2);
    p.poly([[x - 70, y - 10], [x - 30, y - 34], [x, y], [x + 30, y - 34], [x + 70, y - 10], [x + 30, y - 12], [x, y + 16], [x - 30, y - 12]], "#ffffff", 7);
    p.poly([[x - 6, y + 12], [x + 10, y + 18], [x - 6, y + 24]], "#f2c230", 4);
  }
};
/** the veteran's warning: a big red "!" in a burst (400 x 400) */
export const fxWarn = (p: Pen, pop: number, t: number) => {
  const s = pop * (1 + 0.06 * Math.sin(t * 20));
  const pts: P2[] = [];
  for (let k = 0; k < 16; k++) { const r = (k % 2 ? 120 : 175) * s, a = rad(k * 22.5); pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
  p.poly(pts, "#ffd24a", 9);
  if (s < 0.5) return;
  p.poly([[180, 110], [222, 110], [212, 235], [190, 235]], RED, 7);
  p.ell(201, 280, 22, 22, RED, 7);
};
/** "x20" tag (300 x 200) */
export const fxCount = (p: Pen, n: number, pop: number) => {
  p.poly([[20 + 20 * (1 - pop), 40], [280 - 20 * (1 - pop), 30], [270, 170], [30, 175]], "#ffffff", 8);
  const g = p.g; g.fillStyle = RED; g.font = "900 96px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`×${n}`, 150, 106);
};
/** the TV crew's big 1970 studio camera on a tripod (500 x 700) with a red tally light, rolling */
export const fxTVCam = (p: Pen, on: boolean, t: number) => {
  for (const [x0, x1] of [[250, 120], [250, 380], [250, 260]] as const) p.stroke([[x0, 380], [x1, 690]], 16, "#3a3640");
  p.poly([[110, 180], [400, 170], [410, 380], [120, 390]], "#5a5e6a", 10);
  p.poly([[400, 220], [490, 200], [490, 340], [400, 330]], "#3a3640", 9);
  p.ell(470, 270, 30, 58, "#7fa6cf", 7);
  p.poly([[150, 120], [250, 110], [255, 180], [155, 185]], "#3a3640", 8);
  p.ell(180, 150, 34, 34, "#3a3640", 7); p.ell(230, 145, 34, 34, "#3a3640", 7);
  p.ell(140, 210, 16, 16, on && Math.sin(t * 12) > -0.4 ? "#ff3b3b" : "#6a2020", 5);
  p.stroke([[350, 390], [430, 460]], 10, "#2b2730");
};
/** a microphone on a cord (150 x 300) */
export const fxMic = (p: Pen) => {
  p.poly([[60, 90], [90, 90], [84, 260], [66, 260]], "#3a3640", 6);
  p.ell(75, 60, 42, 50, "#6a6e7a", 8);
  for (let y = 30; y < 100; y += 16) p.stroke([[42, y], [108, y]], 3, "#3a3640");
};
/** the explosion (800 x 800), u 0..1: fireball, then a mushroom of smoke rising */
export const fxBoom = (p: Pen, u: number) => {
  p.g.save(); p.g.translate(400, 420); p.g.scale(0.76, 0.76); p.g.translate(-400, -420);
  fxBoomInner(p, u);
  p.g.restore();
};
const fxBoomInner = (p: Pen, u: number) => {
  const e = 1 - (1 - Math.min(1, u * 2.2)) ** 3;
  const smoke = Math.max(0, (u - 0.15) / 0.85);
  for (let k = 0; k < 9; k++) {
    const a = rad(180 + k * 22.5), d = 120 + 210 * e, r = 90 + 40 * (k % 3);
    p.ell(400 + d * Math.cos(a), 520 + 0.7 * d * Math.sin(a) - 140 * smoke, r, r * 0.85, k % 2 ? "#8b8794" : "#a7a3ae", 9);
  }
  p.ell(400, 330 - 200 * smoke, 190 + 60 * smoke, 150 + 40 * smoke, "#b4b0ba", 10);
  if (u < 0.55) {
    const f = 1 - u / 0.55;
    p.g.save(); p.g.globalAlpha = Math.min(1, f * 1.6);
    p.ell(400, 500, 240 * e, 200 * e, "#ff9a2a", 10); p.ell(400, 520, 160 * e, 130 * e, "#ffd24a", 0); p.ell(400, 530, 80 * e, 66 * e, "#fff6c8", 0);
    p.g.restore();
  }
};
/** a chunk of blubber (300 x 300): pale pink fat under a grey skin, k = shape variant */
export const fxChunk = (p: Pen, k: number) => {
  const j = (i: number) => 1 + 0.18 * Math.sin(i * 2.3 + k * 1.7);
  const pts: P2[] = [];
  for (let i = 0; i < 9; i++) { const a = rad(i * 40), r = 110 * j(i); pts.push([150 + r * Math.cos(a), 150 + 0.8 * r * Math.sin(a)]); }
  p.poly(pts, BLUB, 9);
  p.poly(pts.slice(4, 9).concat([[150 - 60, 140]]), GREY, 0);
  p.stroke(pts.slice(4, 9), 9);
  p.ell(170, 170, 16, 10, "#f7e3de", 0);
};
/** soft grey smoke puff cloud (600 x 400), u fades it */
export const fxSmoke = (p: Pen, u: number) => {
  for (const [x, y, r] of [[180, 230, 120], [320, 190, 150], [440, 240, 110], [300, 280, 130]] as const) p.ell(x, y, r * (1 + 0.3 * u), r * 0.8 * (1 + 0.3 * u), `rgba(150,146,158,${(0.85 * (1 - u)).toFixed(3)})`, 0);
};
/** diagram 2 (900 x 900): st 0 a box marked with the explosion, a dotted "vanish" crossed out; st 1 arrows throw pieces outward */
export const fxThrowCard = (p: Pen, st: number, u: number) => {
  card(p);
  if (st === 0) {
    p.g.save(); p.g.translate(450, 450); p.g.scale(0.9, 0.9); p.g.translate(-250, -250); fxBurst(p, 0.6, "#ffd24a", 12, 40, 230); p.g.restore();
    for (let k = 0; k < 10; k++) p.dot(250 + k * 44, 720, 8, "#9a8f86");
    if (u > 0.4) { p.stroke([[220, 650], [680, 790]], 26, RED); p.stroke([[680, 650], [220, 790]], 26, RED); }
    return;
  }
  const e = 1 - (1 - u) ** 3;
  p.ell(450, 450, 50, 50, "#ffd24a", 8);
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + 10), r0 = 80, r1 = 80 + 300 * e;
    p.stroke([[450 + r0 * Math.cos(a), 450 + r0 * Math.sin(a)], [450 + r1 * Math.cos(a), 450 + r1 * Math.sin(a)]], 14, RED);
    const x = 450 + (r1 + 30) * Math.cos(a), y = 450 + (r1 + 30) * Math.sin(a);
    p.poly([[x - 26, y - 20], [x + 24, y - 24], [x + 28, y + 20], [x - 22, y + 24]], k % 2 ? GREY : BLUB, 7);
  }
};
/** the ketchup packet seen from above (300 x 200 canvas, laid flat); burst 0..1 squashes it open */
export const fxPacket = (p: Pen, burst: number) => {
  const sq = 1 - 0.5 * burst;
  p.poly([[40, 100 - 60 * sq], [260, 100 - 60 * sq], [260, 100 + 60 * sq], [40, 100 + 60 * sq]], "#e04a3a", 8);
  p.stroke([[60, 100 - 60 * sq], [240, 100 - 60 * sq]], 6, "#f4f1ea");
  p.ell(150, 100, 34, 26 * sq, "#f4f1ea", 5);
  p.ell(150, 100, 20, 14 * sq, KET, 0);
  if (sq > 0.75) { const g = p.g; g.fillStyle = "#f4f1ea"; g.font = "900 34px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("KETCHUP", 150, 150, 200); }
};
/** a ketchup splat on the ground (600 x 600, laid flat), u grows it */
export const fxSplat = (p: Pen, u: number) => {
  const e = 1 - (1 - u) ** 3, pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const a = rad(i * 15), r = (i % 2 ? 120 : 200 + 60 * Math.sin(i * 1.7)) * e; pts.push([300 + r * Math.cos(a), 300 + r * Math.sin(a)]); }
  p.poly(pts, KET, 8);
  for (let k = 0; k < 10; k++) { const a = rad(k * 37 + 11), d = 260 * e; p.ell(300 + d * Math.cos(a), 300 + d * Math.sin(a), 18 * e, 18 * e, KET, 5); }
};
/** flying ketchup drops (500 x 500), u 0..1 */
export const fxDrops = (p: Pen, u: number) => {
  const e = 1 - (1 - u) ** 2;
  for (let k = 0; k < 12; k++) {
    const a = rad(200 + k * 12), d = 40 + 210 * e;
    p.ell(250 + d * Math.cos(a), 420 + d * Math.sin(a) + 260 * u * u, 16 - (k % 3) * 3, 20 - (k % 3) * 3, KET, 5);
  }
};
/** ketchup splotches on the kid (300 x 500 canvas, on the body card) */
export const fxSplots = (p: Pen) => {
  for (const [x, y, r] of [[120, 90, 30], [190, 130, 22], [150, 260, 40], [90, 330, 26], [210, 380, 30], [170, 60, 16]] as const) {
    const pts: P2[] = [];
    for (let i = 0; i < 10; i++) { const a = rad(i * 36), rr = r * (i % 2 ? 0.7 : 1.15); pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
    p.poly(pts, KET, 5);
  }
};
/** diagram 3 (900 x 900): half a ton of dynamite under eight tons of whale = a very big stomp. st 0: stick under the
 *  whale; st 1: a giant boot comes down (u) */
export const fxStompCard = (p: Pen, st: number, u: number) => {
  card(p);
  const down = st === 1 ? 1 - (1 - u) ** 3 : 0;
  whaleIcon(p, 450, 560, 1.4);
  stickIcon(p, 450, 700, 0.55, rad(90), st === 0 ? u : 0);
  if (st === 1) {
    const y = -260 + 520 * down;
    p.poly([[310, y - 260], [500, y - 260], [500, y + 40], [620, y + 60], [640, y + 140], [300, y + 140]], "#6b4a30", 10);
    p.stroke([[300, y + 120], [640, y + 120]], 10, "#3a2a20");
    if (u > 0.85) for (let k = 0; k < 6; k++) { const a = rad(200 + k * 28); p.stroke([[450 + 260 * Math.cos(a), 560 + 140 * Math.sin(a)], [450 + 340 * Math.cos(a), 560 + 180 * Math.sin(a)]], 12, RED); }
  }
};
/** the dealership's banner (1000 x 400): "GET A WHALE OF A DEAL!" with a smiling whale */
export const fxBanner = (p: Pen, pop: number) => {
  const s = pop;
  p.poly([[500 - 470 * s, 200 - 160 * s], [500 + 470 * s, 200 - 170 * s], [500 + 460 * s, 200 + 160 * s], [500 - 480 * s, 200 + 170 * s]], "#f2c230", 12);
  if (s < 0.8) return;
  for (let x = 60; x < 960; x += 70) p.ell(x, 50, 12, 12, x % 140 ? RED : "#3f6fb5", 4);
  whaleIcon(p, 150, 230, 0.48, false, "#3f6fb5");
  const g = p.g; g.fillStyle = RED; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 76px Arial Black, Arial, sans-serif"; g.fillText("GET A WHALE", 610, 165, 640);
  g.font = "900 76px Arial Black, Arial, sans-serif"; g.fillText("OF A DEAL!", 610, 265, 640);
};
/** the ballot box with papers dropping in (400 x 500), t = time, n papers in */
export const fxBallot = (p: Pen, t: number) => {
  p.poly([[60, 220], [340, 220], [330, 480], [70, 480]], "#3f6fb5", 10);
  p.poly([[60, 220], [120, 170], [400, 170], [340, 220]], "#5a87c9", 8);
  p.stroke([[180, 196], [290, 196]], 12);
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.8 + k / 3) % 1, y = 20 + 170 * u;
    p.g.save(); p.g.globalAlpha = u < 0.85 ? 1 : (1 - u) / 0.15;
    p.poly([[205 + 20 * Math.sin(u * 8 + k), y], [275 + 20 * Math.sin(u * 8 + k), y + 6], [270 + 20 * Math.sin(u * 8 + k), y + 70], [200 + 20 * Math.sin(u * 8 + k), y + 64]], "#f6eedb", 6);
    p.stroke([[220 + 20 * Math.sin(u * 8 + k), y + 40], [235 + 20 * Math.sin(u * 8 + k), y + 52], [258 + 20 * Math.sin(u * 8 + k), y + 24]], 6, RED);
    p.g.restore();
  }
};
/** a gull gliding (300 x 160) */
export const fxGull = (p: Pen, flap: number) => {
  const w = 40 * Math.sin(flap);
  p.poly([[20, 80 - w], [110, 60], [150, 86], [190, 60], [280, 80 - w], [190, 76], [150, 110], [110, 76]], "#ffffff", 7);
  p.poly([[140, 104], [162, 112], [140, 118]], "#f2c230", 4);
};

export { fxBurst, fxPuff, fxNote, INK, SKIN };
