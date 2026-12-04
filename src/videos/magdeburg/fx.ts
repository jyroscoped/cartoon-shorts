// Effect drawings for "Beaten by Nothing" (flat ink cards, no words or numerals): the draught horse in harness (pulling,
// puzzled, shamefaced, looking up at the sky), the driver's whip crack, sweat drops, air hissing into the tap, arrows of
// air pressing in and pushing out, a bag of sugar, a fingertip, and the explainer cards (the ball cut open: nothing inside,
// the air outside pressing in; air presses on everything, inside and out the same; a suction cup on a window).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", AIR = "#3f8fd6", COPPER = "#d9824a";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
/** portrait explainer card 900 x 1400 */
const card = (p: Pen, bg = PAPER) => {
  p.poly([[30, 30], [870, 24], [876, 1370], [24, 1376]], bg, 12);
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], null, 3);
};
export const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, col: string, ol = 6) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * 0.45, w * 2.6);
  const c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number): P2 => [x0 + c * u - s * v, y0 + s * u + c * v];
  p.poly([P(0, -w / 2), P(L - h, -w / 2), P(L - h, -w * 1.25), P(L, 0), P(L - h, w * 1.25), P(L - h, w / 2), P(0, w / 2)], col, ol);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};

// ---------------- small world fx ----------------
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** a "?" bubble (400 x 400) */
export const fxWhat = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#ffffff", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#ffffff", 0);
  p.arc(200, 150, 52, 50, 180, 400, 26, RED);
  p.stroke([[226, 190], [204, 214], [202, 238]], 26, RED);
  p.ell(202, 280, 18, 18, RED, 6);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** shout lines: three curved strokes fanning out (400 x 300), u 0..1 */
export const fxShout = (p: Pen, u: number) => {
  const k = 1 - 0.6 * u;
  for (let i = 0; i < 3; i++) {
    const r = 60 + 70 * i + 60 * u;
    p.arc(60, 150, r, r, -35, 35, 14 * k, INK);
    p.arc(60, 150, r, r, -35, 35, 7 * k, "#fff3b0");
  }
};
/** the whip's crack: a jagged star with a curling lash (400 x 400), u = age */
export const fxCrack = (p: Pen, u: number) => {
  const k = 1 - u, pts: P2[] = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, r = (i % 2 ? 50 : 130) * (0.6 + 0.6 * u); pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
  if (k > 0.05) p.poly(pts, "#fff3b0", 8 * k + 2);
  const lash: P2[] = []; for (let i = 0; i <= 16; i++) { const v = i / 16; lash.push([20 + 180 * v, 360 - 160 * v + 40 * Math.sin(v * 9 + u * 6)]); }
  p.line(lash, "#5a3a2a", 9 * k + 2, false);
};
/** sweat drops flying off (300 x 300), u = age */
export const fxSweat = (p: Pen, u: number) => {
  for (let i = 0; i < 3; i++) {
    const a = -2.2 + i * 0.6, d = 40 + 120 * u, x = 150 + d * Math.cos(a), y = 170 + d * Math.sin(a) + 90 * u * u;
    p.poly([[x, y - 26], [x + 13, y + 2], [x, y + 14], [x - 13, y + 2]], "#bfe6f6", 5);
  }
};
/** air hissing back in: streaks converging on the tap (400 x 400), u = phase */
export const fxHiss = (p: Pen, u: number) => {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI + Math.PI + 0.2, v = (u + i * 0.37) % 1, r0 = 190 - 150 * v, r1 = r0 + 50;
    const x0 = 200 + r1 * Math.cos(a), y0 = 300 + r1 * Math.sin(a), x1 = 200 + r0 * Math.cos(a), y1 = 300 + r0 * Math.sin(a);
    p.line([[x0, y0], [x1, y1]], `rgba(220,240,255,${0.9 * (1 - v)})`, 12, false);
    p.line([[x0, y0], [x1, y1]], `rgba(63,143,214,${0.8 * (1 - v)})`, 5, false);
  }
};
/** arrows pressing in on a point from all round (600 x 600), n = how many have arrived (0..12), col */
export const fxPressIn = (p: Pen, n: number, t: number, col = AIR, out = false) => {
  for (let i = 0; i < 12; i++) {
    const k = clamp01(n - i);
    if (k <= 0) continue;
    const a = (i / 12) * TAU + 0.13, wob = 6 * Math.sin(t * 7 + i), r0 = 150 + wob, r1 = 270;
    const ro = out ? r0 + 30 : r1 - (r1 - r0 - 30) * k;
    if (out) arrow(p, 300 + r0 * Math.cos(a), 300 + r0 * Math.sin(a), 300 + (r0 + (r1 - r0) * k) * Math.cos(a), 300 + (r0 + (r1 - r0) * k) * Math.sin(a), 30, col, 5);
    else arrow(p, 300 + 290 * Math.cos(a), 300 + 290 * Math.sin(a), 300 + ro * Math.cos(a), 300 + ro * Math.sin(a), 30, col, 5);
  }
};
/** a paper bag of sugar with a sugar-cube pictogram, sitting heavy (300 x 340) */
export const fxSugar = (p: Pen, squash: number) => {
  const s = 1 - 0.08 * squash;
  p.poly([[60, 320], [240, 320], [250, 120 + 30 * (1 - s)], [215, 70 + 30 * (1 - s)], [85, 70 + 30 * (1 - s)], [50, 120 + 30 * (1 - s)]], "#f4ecd8", 8);
  p.poly([[85, 70 + 30 * (1 - s)], [215, 70 + 30 * (1 - s)], [200, 40 + 30 * (1 - s)], [100, 40 + 30 * (1 - s)]], "#e2d6b8", 6);
  p.poly([[110, 170], [190, 170], [190, 250], [110, 250]], "#ffffff", 6);
  p.poly([[110, 170], [130, 150], [210, 150], [190, 170]], "#eef4ff", 5);
  p.poly([[190, 170], [210, 150], [210, 230], [190, 250]], "#d8e2f0", 5);
  p.line([[60, 300], [240, 300]], "rgba(60,90,160,0.6)", 10, false);
  for (const x of [90, 150, 210]) arrow(p, x, -60 + 40 * squash, x, 30 + 20 * squash, 22, AIR, 4);
};

// ---------------- the horse ----------------
export type HorseMood = "pull" | "strain" | "puzzled" | "shame" | "up" | "stand";
export const COATS: [string, string][] = [["#a0603a", "#3a2620"], ["#7a4a2e", "#2b1d18"], ["#c98a4a", "#8a4a22"], ["#d8d0c4", "#8a8a90"], ["#4a3a3e", "#1d1b22"], ["#e8dcc0", "#c9b48a"]];
/** a draught horse in harness seen from the side (nose to the right), in the 600 x 1000 body canvas (hooves at y 975),
 *  drawn for a card scaled x2.2. lean 0..1 = how hard it leans into the collar; ph = the hoof-scrabble phase */
export const horse = (p: Pen, mood: HorseMood, lean: number, ph: number, seed: number) => {
  const g = p.g, [COAT, MANE] = COATS[seed % COATS.length], HOOF = "#2b2328", HARN = "#4a2e22", BRASS = "#e0aa48";
  g.save();
  // lean forward about the front hooves
  g.translate(470, 975); g.rotate(0.13 * lean); g.translate(-470, -975);
  const scr = mood === "strain" ? Math.sin(ph * TAU) : 0;
  const leg = (hx: number, hy: number, fx: number, col: string) => {
    const kx = (hx + fx) / 2 + (fx > hx ? -14 : 14), ky = (hy + 968) / 2;
    p.line([[hx, hy], [kx, ky], [fx, 962]], col, 36);
    p.ell(fx, 966, 22, 11, HOOF, 4);
    // feathering at the fetlock (a draught breed)
    p.ell(fx - 2, 940, 24, 16, "#f2ead8", 4);
  };
  const hind = 120 + 60 * lean, front = 480 + 25 * lean;
  // far legs (darker)
  const far = shadeHex(COAT, 0.82);
  leg(205, 700, hind - 40 + 10 * scr, far); leg(410, 705, front - 30, far);
  // tail
  p.line([[118, 640], [80, 700 + 10 * Math.sin(ph * TAU)], [62, 800]], MANE, 30);
  // barrel and rump
  p.ell(280, 670, 185, 92, COAT, 7);
  p.ell(150, 640, 80, 74, COAT, 0);
  // neck and head by mood
  const head: Record<HorseMood, [number, number, number]> = { pull: [560, 620, 0.35], strain: [575, 650, 0.55], puzzled: [520, 470, -0.25], shame: [560, 740, 0.9], up: [500, 420, -0.9], stand: [545, 520, 0.2] };
  const [hx, hy, ha] = head[mood];
  p.poly([[380, 600], [430, 580], [hx - 30, hy - 40], [hx + 10, hy + 10], [hx - 40, hy + 50], [460, 720], [400, 720]], COAT, 7);
  g.save(); g.translate(hx, hy); g.rotate(ha);
  p.poly([[-50, -40], [70, -10], [95, 20], [80, 48], [-20, 42], [-60, 10]], COAT, 7);
  p.ell(78, 30, 18, 12, shadeHex(COAT, 0.75), 0); p.dot(84, 28, 5);
  // eye by mood
  if (mood === "strain") { p.arc(5, -6, 14, 8, 200, 340, 6, INK); }
  else if (mood === "shame") { p.arc(5, -4, 12, 6, 20, 160, 6, INK); p.line([[-8, -14], [18, -10]], INK, 5, false); }
  else if (mood === "up") { p.ell(8, -6, 9, 10, "#ffffff", 4); p.dot(10, -11, 5); }
  else if (mood === "puzzled") { p.ell(2, -6, 10, 11, "#ffffff", 4); p.dot(-3, -6, 5); }
  else { p.dot(6, -6, 6); p.arc(6, -10, 12, 8, 210, 330, 4, INK); }
  // ears: back when ashamed or straining, up otherwise
  const back = mood === "shame" || mood === "strain";
  p.poly(back ? [[-40, -30], [-90, -48], [-50, -14]] : [[-36, -34], [-30, -86], [-12, -38]], COAT, 5);
  // bridle
  p.line([[-30, -30], [-25, 40], [60, 40]], HARN, 7, false); p.dot(-25, 10, 7, BRASS);
  g.restore();
  // mane along the neck
  p.line([[hx - 20, hy - 40], [440, 570], [390, 600]], MANE, 24, false);
  // the collar (a padded ring round the neck base) with brass hames, and the back strap
  p.ell(445, 640, 36, 82, HARN, 7); p.ell(445, 640, 18, 60, "#c0453a", 0);
  p.line([[460, 570], [470, 545]], BRASS, 9, false); p.line([[460, 710], [470, 735]], BRASS, 9, false);
  p.poly([[230, 588], [330, 588], [326, 630], [234, 630]], HARN, 5);
  p.line([[180, 600], [140, 680]], HARN, 8, false);
  // the trace rope from the collar running back along the flank
  p.line([[430, 680], [100, 690]], "#c9a46a", 9, false);
  // near legs
  leg(225, 700, hind + 10 * scr, COAT); leg(430, 708, front + 8, COAT);
  g.restore();
};
const shadeHex = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = ((n >> 16) & 255) * k, gg = ((n >> 8) & 255) * k, b = (n & 255) * k;
  return "#" + [r, gg, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
};

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
const dots = (p: Pen, x0: number, y0: number, x1: number, y1: number, n: number, t: number, keep: (x: number, y: number) => boolean, seed = 1) => {
  for (let i = 0; i < n; i++) {
    const h1 = Math.sin(i * 127.1 + seed) * 43758.5453, h2 = Math.sin(i * 311.7 + seed * 7) * 43758.5453;
    const u = h1 - Math.floor(h1), v = h2 - Math.floor(h2);
    const x = x0 + (x1 - x0) * u + 10 * Math.sin(t * 3 + i), y = y0 + (y1 - y0) * v + 10 * Math.cos(t * 2.6 + i * 1.3);
    if (keep(x, y)) p.ell(x, y, 11, 11, "#bcd8f2", 4);
  }
};
/** line 12: the ball cut in half: empty inside (a hollow with nothing in it), the air outside crowding round; at `out`
 *  arrows from all round press the two halves together; `q` pops a "?" inside at "inside" */
export const fxBallCard = (p: Pen, q: number, out: number, t: number) => {
  card(p, "#d8e8f4");
  const cx = 450, cy = 700, R = 230;
  dots(p, 70, 80, 830, 1320, 150, t, (x, y) => Math.hypot(x - cx, y - cy) > R + 40, 3);
  // the ball in section: copper shell, dark empty inside
  p.ell(cx, cy, R + 24, R + 24, COPPER, 10);
  p.ell(cx, cy, R, R, "#2e2a3a", 6);
  p.line([[cx, cy - R - 60], [cx, cy + R + 60]], "#f6eedb", 10, false); // the seam
  for (const s of [-1, 1]) { p.poly([[cx + s * 8, cy - R - 54], [cx + s * 40, cy - R - 54], [cx + s * 40, cy + R + 54], [cx + s * 8, cy + R + 54]], "#e89a5e", 6); p.ell(cx + s * (R + 50), cy, 30, 30, null, 9); }
  if (q > 0.02) popIn(p, q, cx, cy, () => { p.arc(cx, cy - 40, 60, 58, 180, 400, 30, "#f6eedb"); p.stroke([[cx + 30, cy + 6], [cx + 4, cy + 34], [cx + 2, cy + 64]], 30, "#f6eedb"); p.ell(cx + 2, cy + 110, 20, 20, "#f6eedb", 0); });
  for (let i = 0; i < 12; i++) {
    const k = clamp01(out * 12 - i);
    if (k <= 0) continue;
    const a = (i / 12) * TAU + 0.26, r1 = 420, r0 = R + 40 + 40 * (1 - k) + 6 * Math.sin(t * 8 + i);
    arrow(p, cx + r1 * Math.cos(a), cy + r1 * Math.sin(a), cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), 40, AIR, 7);
  }
};
/** line 13: a little figure in the air: arrows press on him from outside and push out the same from inside, so he
 *  feels nothing (he smiles). n = arrows arrived 0..1, inner = inside arrows 0..1, calm = his smile */
export const fxAirCard = (p: Pen, n: number, inner: number, calm: number, t: number) => {
  card(p, "#f2e2b8");
  dots(p, 70, 80, 830, 1320, 130, t, (x, y) => !(Math.abs(x - 450) < 170 && y > 380 && y < 1180), 5);
  // ground
  p.poly([[60, 1180], [840, 1180], [840, 1340], [60, 1340]], "#a8c87a", 0);
  // the figure: bean head, round body
  const cx = 450, by = 1170, wob = 6 * Math.sin(t * 5);
  p.ell(cx, by - 330, 150, 210, "#3f6fb5", 9);
  p.ell(cx, by - 640 + wob * 0.3, 110, 120, "#ffe2c2", 9);
  p.line([[cx - 60, by - 140], [cx - 70, by]], INK, 22, false); p.line([[cx + 60, by - 140], [cx + 70, by]], INK, 22, false);
  p.dot(cx - 38, by - 660, 10); p.dot(cx + 38, by - 660, 10);
  if (calm > 0.5) p.arc(cx, by - 610, 40, 26, 20, 160, 9, INK); else p.line([[cx - 26, by - 600], [cx + 26, by - 600]], INK, 9, false);
  for (let i = 0; i < 10; i++) {
    const k = clamp01(n * 10 - i);
    if (k <= 0) continue;
    const a = -Math.PI / 2 + ((i - 4.5) / 9) * Math.PI * 1.5, ry = i % 2 ? 0 : 1;
    const tx = cx + Math.cos(a) * 180, ty = by - 420 + Math.sin(a) * 300 * (ry ? 1 : 0.9), fx = cx + Math.cos(a) * 330, fy = by - 420 + Math.sin(a) * 470;
    arrow(p, fx, fy, fx + (tx - fx) * k, fy + (ty - fy) * k, 34, AIR, 6);
  }
  if (inner > 0.02) for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.5, r = 40 + 70 * inner;
    arrow(p, cx + 20 * Math.cos(a), by - 360 + 20 * Math.sin(a), cx + r * Math.cos(a), by - 360 + r * Math.sin(a) * 1.3, 24, "#e8792e", 5);
  }
};
/** line 14: a suction cup on a window. sq 0..1 = squeezed flat by a hand (air puffs out), pin 0..1 = the room's air
 *  arrows press it flat and it stays */
export const fxCupCard = (p: Pen, sq: number, pin: number, t: number) => {
  card(p, "#e4eef2");
  // the window: a frame and a pane, sky and a roof seen through it
  p.poly([[440, 120], [800, 120], [800, 1280], [440, 1280]], "#8a6448", 10);
  p.poly([[470, 150], [770, 150], [770, 1250], [470, 1250]], "#a8cce8", 6);
  p.poly([[470, 980], [770, 900], [770, 1250], [470, 1250]], "#c47a5c", 0);
  p.line([[520, 260], [560, 220]], "rgba(255,255,255,0.8)", 14, false); p.line([[520, 330], [620, 230]], "rgba(255,255,255,0.6)", 10, false);
  // the cup, side view, its rim on the glass at x = 470
  const cy = 680, depth = 150 * (1 - 0.8 * sq), rim = 170;
  p.poly([[470, cy - rim], [470 - depth, cy - rim * 0.35], [470 - depth - 70, cy - 30], [470 - depth - 160, cy - 26], [470 - depth - 160, cy + 26], [470 - depth - 70, cy + 30], [470 - depth, cy + rim * 0.35], [470, cy + rim]], "#e85a6a", 9);
  p.poly([[470, cy - rim + 20], [470 - depth + 30, cy - rim * 0.3], [470 - depth + 30, cy + rim * 0.3], [470, cy + rim - 20]], "rgba(120,30,50,0.35)", 0);
  // the hand pushing it on (while squeezing)
  if (sq > 0.02 && pin < 0.5) {
    const hx = 470 - depth - 160 - 20;
    p.ell(hx - 60, cy, 80, 60, "#ffe2c2", 8); p.poly([[hx - 140, cy - 40], [hx - 380, cy - 60], [hx - 380, cy + 60], [hx - 140, cy + 40]], "#3f6fb5", 8);
    for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; p.ell(470 - 20 - 30 * u, cy - rim - 40 - 120 * u + i * 6, 16 * (1 - u) + 4, 12 * (1 - u) + 4, `rgba(200,225,250,${0.9 * (1 - u)})`, 3); }
  }
  dots(p, 70, 80, 430, 1320, 70, t, (x, y) => !(Math.abs(y - cy) < rim + 30 && x > 470 - depth - 200), 9);
  for (let i = 0; i < 6; i++) {
    const k = clamp01(pin * 6 - i);
    if (k <= 0) continue;
    const y = cy - 140 + i * 56, x1 = 470 - depth - 30 - (i === 0 || i === 5 ? 0 : 60);
    arrow(p, 80, y, 80 + (x1 - 80) * k, y, 38, AIR, 7);
  }
  if (pin > 0.9) sparkle(p, 470 - depth - 80, cy - rim - 50, 40, "#fff3b0");
};
