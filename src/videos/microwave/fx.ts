// Effect drawings for "A Pocketful of Radar" (flat ink cards, no words or numerals): the magnetron's invisible waves,
// heat squiggles, the melting candy bar, a pile of snacks, popcorn bursting, steam and water drops, the patent, and the
// explainer cards (water molecules twisting in the waves, bumping and rubbing into heat, hands rubbing on a cold morning,
// the kitchen oven melting a candy bar), an envelope and two dollar bills.
import { Pen, INK } from "./toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BLUE = "#2f6fc8", CHOC = "#6b3a22", CHOC_L = "#8a4f2e", WRAP = "#c0353a", WAVE = "#f2709a";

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
/** a jagged lightning bolt from (x0,y0) to (x1,y1) */
export const bolt = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, seed: number, col = "#fff6a0") => {
  const pts: P2[] = [];
  const n = 6, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let k = 0; k <= n; k++) { const u = k / n, j = k && k < n ? (Math.sin(seed * 7.1 + k * 4.3) * 0.5) * L * 0.18 : 0; pts.push([x0 + dx * u + nx * j, y0 + dy * u + ny * j]); }
  p.stroke(pts, w + 8, INK); p.stroke(pts, w, col);
};

// ---------------- small world fx ----------------
/** electric sparks spitting out (u 0..1 over a burst), 500 x 500 */
export const fxSparks = (p: Pen, u: number, seed: number, col = "#bfe8ff") => {
  const k = 1 - u;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + seed * 1.7 + Math.sin(i * 3.1 + seed) * 0.3, r0 = 40 + 160 * u, r1 = r0 + 70 * k + 20;
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 9 * k + 3, INK);
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 5 * k + 1.5, col);
  }
  if (u < 0.5) sparkle(p, 250, 250, 70 * (1 - 2 * u) + 20, "#ffffff");
};
/** the idea "!" in a round bubble, popping in */
export const fxBang = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(200, 200); g.scale(pop, pop); g.translate(-200, -200);
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
  g.restore();
};
/** a soft glow (256 x 256) */
export const fxGlow = (p: Pen, col = "#ffd0a0", edge = "rgba(255,160,110,0)") => {
  const g = p.g, grd = g.createRadialGradient(128, 128, 4, 128, 128, 124);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.25, col); grd.addColorStop(1, edge);
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
};
/** a puff (300 x 300), u = age 0..1; white steam or grey smoke */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** the magnetron's invisible waves made visible: pink rings rolling outward (500 x 500), ph 0..1 */
export const fxWaves = (p: Pen, ph: number, strength = 1) => {
  for (let k = 0; k < 4; k++) {
    const u = (ph + k / 4) % 1, r = 30 + 200 * u, a = strength * (1 - u) * 0.95;
    const pts: P2[] = [];
    for (let i = 0; i <= 64; i++) { const th = (i / 64) * TAU, rr = r + 7 * Math.sin(th * 9 + ph * TAU * 2); pts.push([250 + rr * Math.cos(th), 250 + rr * Math.sin(th)]); }
    p.stroke(pts, 12 * (1 - u) + 4, `rgba(36,23,38,${a})`);
    p.stroke(pts, 7 * (1 - u) + 2, `rgba(242,112,154,${a})`);
  }
};
/** wavy heat lines rising (300 x 400), t seconds */
export const fxHeat = (p: Pen, t: number, col = "#f2702a") => {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.9 + k / 3) % 1, x0 = 80 + k * 70, a = Math.sin(u * Math.PI);
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push([x0 + 18 * Math.sin(v * 9 + t * 6 + k), 360 - 140 * u - 160 * v]); }
    p.stroke(pts, 13, `rgba(36,23,38,${0.9 * a})`); p.stroke(pts, 7, col.startsWith("#") ? col : col);
  }
};
/** a candy bar in its red wrapper, chocolate end showing, melting (melt 0..1); drawn at (x, y) w wide */
const candy = (p: Pen, x: number, y: number, w: number, melt: number, rot = 0) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rot);
  const h = w * 0.28, cw = w * 0.36;
  // chocolate end: sags and drips as it melts
  const sag = melt * h * 1.6;
  p.poly([[-w / 2, -h / 2], [-w / 2 + cw, -h / 2], [-w / 2 + cw, h / 2 + sag * 0.3], [-w / 2 + cw * 0.5, h / 2 + sag], [-w / 2 - melt * 20, h / 2 + sag * 0.6]], CHOC, 7);
  if (melt > 0.2) for (let k = 0; k < 3; k++) { const dx = -w / 2 + cw * (0.2 + 0.3 * k), L = sag * (0.6 + 0.5 * Math.sin(k * 2.1)) * melt; p.line([[dx, h / 2 + sag * 0.4], [dx, h / 2 + sag * 0.4 + L]], CHOC_L, 14); p.dot(dx, h / 2 + sag * 0.4 + L, 12, CHOC_L); }
  for (let k = 1; k < 3; k++) p.line([[-w / 2 + cw * k / 3, -h / 2 + 8], [-w / 2 + cw * k / 3, h / 2 - 4]], CHOC_L, 5, false);
  // the wrapper with a crimped end and a white stripe
  p.poly([[-w / 2 + cw - 6, -h / 2 - 6], [w / 2 - 20, -h / 2 - 6], [w / 2, -h / 2 - 16], [w / 2 - 8, 0], [w / 2, h / 2 + 16], [w / 2 - 20, h / 2 + 6], [-w / 2 + cw - 6, h / 2 + 6]], WRAP, 7);
  p.poly([[-w / 2 + cw + 30, -h * 0.12], [w / 2 - 50, -h * 0.12], [w / 2 - 50, h * 0.12], [-w / 2 + cw + 30, h * 0.12]], "#f6eedb", 0);
  g.restore();
};
/** a paper bag of popcorn kernels (300 x 400), held up */
export const fxBag = (p: Pen, puff = 0) => {
  p.poly([[60, 120], [240, 120], [255, 380], [45, 380]], "#d9b98a", 8);
  p.poly([[60, 120], [90, 70], [210, 70], [240, 120]], "#c9a878", 7);
  p.line([[100, 200], [200, 200]], "#b08a5a", 6, false);
  if (puff > 0) for (let k = 0; k < 4; k++) p.ell(110 + k * 30, 90 - 40 * puff + 10 * Math.sin(k * 2), 22 * puff + 8, 18 * puff + 8, "#fbf3dc", 5);
};
/** one popped kernel */
const kernel = (p: Pen, x: number, y: number, r: number, rot: number) => {
  const pts: P2[] = [];
  for (let k = 0; k < 14; k++) { const a = rot + (k / 14) * TAU, rr = r * (0.75 + 0.3 * Math.sin(k * 2.7 + rot * 3)); pts.push([x + rr * Math.cos(a), y + rr * 0.85 * Math.sin(a)]); }
  p.poly(pts, "#fbf0d2", 4);
  p.arc(x - r * 0.2, y - r * 0.1, r * 0.35, r * 0.25, 200, 320, 3, "#e6c98a");
  p.dot(x + r * 0.35, y + r * 0.45, r * 0.12, "#c98a3a");
};
/** popcorn bursting out of the bag in all directions (600 x 600), u 0..1 */
export const fxPopcorn = (p: Pen, u: number, seed = 1) => {
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU + Math.sin(i * 7.3 + seed) * 0.4, sp = 0.45 + 0.55 * Math.abs(Math.sin(i * 3.7 + seed));
    const r = 30 + 260 * sp * u, x = 300 + r * Math.cos(a), y = 300 + r * Math.sin(a) + 160 * u * u * sp;
    kernel(p, x, y, 16 + 8 * Math.abs(Math.sin(i * 1.9)), i + u * 6);
  }
  if (u < 0.25) sparkle(p, 300, 300, 50 * (1 - u / 0.25) + 10, "#ffffff");
};
/** the pile of snacks on the bench (600 x 400): a paper bag, an egg, a candy bar, a sandwich */
export const fxSnacks = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(300, 380); g.scale(pop, pop); g.translate(-300, -380);
  p.ell(300, 360, 270, 36, "rgba(36,23,38,0.35)", 0);
  p.poly([[60, 170], [200, 170], [210, 370], [50, 370]], "#d9b98a", 8);
  p.poly([[60, 170], [80, 130], [180, 130], [200, 170]], "#c9a878", 7);
  p.ell(270, 320, 48, 60, "#fbf3e6", 7);
  candy(p, 430, 330, 230, 0, -0.08);
  p.poly([[330, 250], [520, 230], [540, 275], [340, 290]], "#e8c47a", 7);
  p.poly([[335, 268], [530, 250], [535, 262], [338, 280]], "#7aa84a", 0);
  g.restore();
};
/** water drops falling from a leaky joint (200 x 500) */
export const fxDrops = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1, y = 40 + 420 * u * u; p.poly([[100, y - 30], [118, y + 4], [100, y + 22], [82, y + 4]], "#8fd0f0", 5); }
  p.ell(100, 470, 60, 14, "rgba(143,208,240,0.8)", 4);
};

// ---------------- explainer cards (900 x 1400) ----------------
/** the melting candy bar card: a big candy bar sticking out of a jacket pocket, the chocolate sagging and dripping
 *  into a brown stain (melt 0..1) */
export const fxCandyCard = (p: Pen, melt: number, t: number) => {
  card(p, "#d9c3a0");
  // the jacket front filling the card: brown tweed with a lapel edge down the left and two buttons
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], "#8a5a35", 0);
  for (let k = 0; k < 12; k++) p.line([[70 + k * 70, 66], [60 + k * 70, 1334]], "rgba(60,36,22,0.25)", 8, false);
  p.poly([[56, 60], [200, 60], [150, 1344], [56, 1344]], "#6b4428", 8);
  p.ell(240, 980, 22, 22, "#d9c89a", 6); p.ell(240, 1200, 22, 22, "#d9c89a", 6);
  // the pocket: a lighter patch with dashed stitching
  const P: [number, number][] = [[330, 620], [790, 610], [780, 1080], [340, 1090]];
  p.poly(P, "#9a6a40", 9);
  for (let k = 0; k < 16; k++) { const u0 = k / 16, u1 = u0 + 0.5 / 16; p.line([[350 + 420 * u0, 1060], [350 + 420 * u1, 1060]], "#e8d8b0", 5, false); }
  // the candy bar standing up out of the pocket, tilting and sinking as it melts
  p.clip([[56, 56], [844, 56], [844, 700], [56, 700]], () => {
    const g = p.g; g.save(); g.translate(560, 560 + 160 * melt); g.rotate(Math.PI / 2 - 0.25 - 0.35 * melt); candy(p, 0, 0, 640, melt * 0.7, 0); g.restore();
  });
  // pocket flap over it
  p.poly([[320, 600], [800, 590], [800, 690], [320, 700]], "#7a4e30", 9);
  // chocolate soaking through the pocket and dripping off its bottom
  if (melt > 0.08) {
    const r = 40 + 170 * melt;
    p.ell(560, 880, r * 1.1, r * 0.9, `rgba(80,40,22,${0.55 + 0.35 * melt})`, 0);
    for (let k = 0; k < 4; k++) { const x = 440 + k * 80, L = (40 + 200 * melt) * (0.6 + 0.4 * Math.sin(k * 2.3 + 1)); p.line([[x, 1080], [x, 1080 + L]], CHOC, 22); p.dot(x, 1080 + L, 18, CHOC); }
  }
  // heat rising off it
  if (melt > 0.02) fxHeatAt(p, 640, 360, t, melt);
};
const fxHeatAt = (p: Pen, x: number, y: number, t: number, k: number) => {
  const g = p.g; g.save(); g.translate(x - 150, y - 400); g.globalAlpha = Math.min(1, k * 2); fxHeat(p, t); g.restore();
};
/** the patent: a document sliding in with a drawing of the oven and ruled lines, a red seal stamped at st 0..1 */
export const fxPatentCard = (p: Pen, slide: number, st: number) => {
  card(p, "#2f5a7a");
  const g = p.g; g.save(); g.translate(0, (1 - slide) * 900);
  p.poly([[130, 130], [780, 120], [790, 1270], [120, 1280]], "#f6eedb", 10);
  // drawing: the oven as a box with a door, a horn and waves, in blue line
  p.poly([[230, 230], [670, 225], [672, 640], [232, 645]], null, 6);
  p.poly([[280, 330], [520, 326], [522, 560], [282, 563]], null, 5);
  for (let k = 0; k < 3; k++) p.arc(400, 440, 50 + 40 * k, 35 + 28 * k, 200, 340, 5, BLUE);
  p.ell(590, 360, 32, 32, null, 5); p.ell(590, 470, 32, 32, null, 5);
  // ruled text lines (no words)
  for (let k = 0; k < 9; k++) p.line([[210, 740 + k * 52], [k % 3 === 2 ? 520 : 700, 738 + k * 52]], "#9aa6b8", 8, false);
  g.restore();
  // the seal
  if (st > 0.02) {
    const s = 1 + 0.6 * (1 - st), x = 620, y = 1120;
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.2);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; p.poly([[0, 0], [130 * Math.cos(a - 0.12), 130 * Math.sin(a - 0.12)], [150 * Math.cos(a), 150 * Math.sin(a)], [130 * Math.cos(a + 0.12), 130 * Math.sin(a + 0.12)]], "#d6323a", 0); }
    p.ell(0, 0, 120, 120, "#d6323a", 8); p.ell(0, 0, 80, 80, null, 5);
    sparkle(p, 0, 0, 46, "#f6c0c0");
    p.poly([[-60, 110], [-20, 110], [-50, 230], [-90, 200]], "#d6323a", 7); p.poly([[60, 110], [20, 110], [50, 230], [90, 200]], "#d6323a", 7);
    g.restore();
  }
};
/** one water molecule: a big red oxygen with two white hydrogens in a V, turned by a */
const molecule = (p: Pen, x: number, y: number, r: number, a: number, hot = 0) => {
  const o = hot > 0 ? `rgb(${214 + 41 * hot},${50 + 80 * hot},${58 - 20 * hot})` : RED;
  for (const s of [-1, 1]) { const b = a + s * 0.92 + Math.PI / 2; p.ell(x + r * 1.05 * Math.cos(b), y + r * 1.05 * Math.sin(b), r * 0.55, r * 0.55, "#f4f1ea", Math.max(3, r * 0.12)); }
  p.ell(x, y, r, r, o, Math.max(4, r * 0.14));
  p.dot(x - r * 0.3, y - r * 0.32, r * 0.18, "rgba(255,255,255,0.7)");
};
/** the waves twisting water molecules back and forth (ph = wave phase 0..1) */
export const fxTwistCard = (p: Pen, ph: number, on: number) => {
  card(p, "#1d2b55");
  // the wave: a pink sine travelling across behind
  for (let row = 0; row < 3; row++) {
    const y0 = 330 + row * 380, pts: P2[] = [];
    for (let i = 0; i <= 60; i++) { const x = 70 + i * 13; pts.push([x, y0 + 70 * on * Math.sin((x / 780) * TAU * 1.5 - ph * TAU)]); }
    p.stroke(pts, 16, "rgba(36,23,38,0.8)"); p.stroke(pts, 9, WAVE);
  }
  for (let k = 0; k < 6; k++) {
    const x = 220 + (k % 2) * 460, y = 330 + Math.floor(k / 2) * 380, sw = on * 1.0 * Math.sin(((x / 780) * TAU * 1.5) - ph * TAU);
    molecule(p, x, y, 90, sw);
    if (on > 0.3) { p.arc(x, y, 175, 175, -60 + sw * 30, 60 + sw * 30, 7, "#f2c230"); p.arc(x, y, 175, 175, 120 + sw * 30, 240 + sw * 30, 7, "#f2c230"); }
  }
};
/** the twisting molecules bump and rub against everything around them and it heats up (heat 0..1) */
export const fxBumpCard = (p: Pen, t: number, heat: number) => {
  const bg = `rgb(${Math.round(29 + 120 * heat)},${Math.round(43 + 10 * heat)},${Math.round(85 - 40 * heat)})`;
  card(p, bg);
  for (let k = 0; k < 14; k++) {
    const bx = 150 + (k % 4) * 200 + (Math.floor(k / 4) % 2) * 90, by = 220 + Math.floor(k / 4) * 300;
    const j = 10 + 30 * heat, x = bx + j * Math.sin(t * 17 + k * 2.1), y = by + j * Math.cos(t * 13 + k * 1.3);
    if (bx > 830) continue;
    molecule(p, x, y, 62, Math.sin(t * 20 + k) * 1.1, heat);
  }
  // little collision stars between neighbours
  for (let k = 0; k < 6; k++) { const u = (t * 2.2 + k / 6) % 1; if (u < 0.4) sparkle(p, 240 + ((k * 263) % 460), 360 + ((k * 191) % 760), 26 + 30 * (0.4 - u), "#fff3b0"); }
  if (heat > 0.1) { const g = p.g; g.save(); g.globalAlpha = heat; for (let k = 0; k < 3; k++) { g.save(); g.translate(130 + k * 250, 900); fxHeat(p, t + k * 0.3, "#ffb02a"); g.restore(); } g.restore(); }
};
/** two hands rubbing together on a cold morning (snowflakes), warming up (heat 0..1), rub = phase */
export const fxHandsCard = (p: Pen, rub: number, heat: number, t: number) => {
  card(p, "#bcd4ea");
  for (let k = 0; k < 18; k++) { const x = 90 + ((k * 211) % 720), y = (90 + ((k * 137) % 1200) + t * 60) % 1250 + 80; for (let a = 0; a < 3; a++) { const b = (a * Math.PI) / 3; p.line([[x - 14 * Math.cos(b), y - 14 * Math.sin(b)], [x + 14 * Math.cos(b), y + 14 * Math.sin(b)]], "#ffffff", 5, false); } }
  const d = 40 * Math.sin(rub * TAU);
  const skin = `rgb(${255},${Math.round(214 - 40 * heat)},${Math.round(186 - 60 * heat)})`;
  // two flat palms pressed together, sliding up and down against each other
  for (const s of [-1, 1]) {
    const x = 450 + s * 70, y = 760 + s * d;
    p.poly([[x - s * 10, y - 260], [x + s * 90, y - 230], [x + s * 120, y + 60], [x + s * 90, y + 250], [x - s * 10, y + 240]], skin, 9);
    for (let k = 0; k < 3; k++) p.line([[x + s * 30, y - 150 + k * 60], [x + s * 70, y - 150 + k * 60]], "rgba(36,23,38,0.5)", 5, false);
    p.poly([[x - s * 10 + s * 80, y + 240], [x + s * 140, y + 250], [x + s * 150, y + 420], [x - s * 10 + s * 20, y + 420]], "#3f6fb5", 9);
  }
  if (heat > 0.05) { const g = p.g; g.save(); g.globalAlpha = Math.min(1, heat * 1.5); g.translate(300, 230); fxHeat(p, t, "#f2702a"); g.restore(); for (let k = 0; k < 3; k++) sparkle(p, 450 + 150 * Math.cos(k * 2.1 + t * 3), 640 + 140 * Math.sin(k * 2.1 + t * 3), 22 * heat + 10, "#ffd36b"); }
  // frosty breath at the top left
  p.ell(200, 280, 70, 40, "rgba(255,255,255,0.8)", 0); p.ell(250, 255, 50, 30, "rgba(255,255,255,0.7)", 0);
};
/** the kitchen oven melting a candy bar, exactly the same way (melt 0..1) */
export const fxOvenCard = (p: Pen, melt: number, t: number) => {
  card(p, "#f2d98a");
  // the oven: wood-grain box, a window, a chrome panel with two dials
  p.poly([[120, 420], [780, 410], [790, 1000], [110, 1010]], "#8a5a35", 12);
  p.poly([[170, 470], [560, 465], [565, 950], [165, 955]], "#2b1f18", 9);
  const a = 0.45 + 0.4 * Math.min(1, melt * 3);
  p.poly([[185, 485], [545, 480], [550, 935], [180, 940]], `rgba(255,190,110,${a})`, 0);
  p.poly([[600, 470], [740, 466], [745, 950], [605, 955]], "#c9ced6", 8);
  for (const y of [580, 760]) { p.ell(672, y, 44, 44, "#f4f1ea", 6); p.line([[672, y], [700, y - 26]], RED, 6); }
  // the candy bar on a plate inside, melting
  p.ell(365, 860, 150, 30, "#f4f1ea", 6);
  candy(p, 365, 800, 260, melt, 0);
  // waves inside
  for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; p.arc(365, 700, 60 + 120 * u, 40 + 80 * u, 200, 340, 6, `rgba(242,112,154,${1 - u})`); }
  // the counter
  p.poly([[60, 1000], [840, 990], [844, 1080], [56, 1090]], "#f4f1ea", 10);
};
/** a long envelope, opening to show a bill (open 0..1), 600 x 400 */
export const fxEnvelope = (p: Pen, open: number) => {
  if (open > 0.05) bill(p, 300, 230 - 130 * open, 360, -0.05);
  p.poly([[40, 120], [560, 110], [570, 370], [30, 380]], "#f6eedb", 8);
  p.poly([[40, 120], [300, 250], [560, 110]], null, 6);
};
/** a plain green dollar bill (no numerals): border, a portrait oval, a seal */
const bill = (p: Pen, x: number, y: number, w: number, rot: number) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(rot);
  const h = w * 0.43;
  p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#cfe0b8", 6);
  p.poly([[-w / 2 + 14, -h / 2 + 14], [w / 2 - 14, -h / 2 + 14], [w / 2 - 14, h / 2 - 14], [-w / 2 + 14, h / 2 - 14]], null, 3);
  p.ell(0, 0, h * 0.28, h * 0.34, "#7aa86a", 4);
  p.ell(0, -h * 0.06, h * 0.12, h * 0.14, "#4a7a4a", 0);
  p.ell(-w * 0.32, 0, h * 0.16, h * 0.16, "#4a7a4a", 3);
  p.ell(w * 0.32, 0, h * 0.16, h * 0.16, "#4a7a4a", 3);
  g.restore();
};
/** two dollar bills fanned in a hand-held pair (500 x 400), pop 0..1 */
export const fxBills = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(250, 220); g.scale(pop, pop); g.translate(-250, -220);
  bill(p, 220, 210, 360, -0.22);
  bill(p, 280, 230, 360, 0.12);
  g.restore();
};
/** a tiny candy bar sprite (300 x 150) */
export const fxCandy = (p: Pen, melt = 0) => candy(p, 150, 70, 250, melt, 0);
