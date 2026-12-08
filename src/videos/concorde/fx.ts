// Effect drawings for "Concorde Ate Their Hats" (flat ink cards, no words or numerals): stretch and shrink arrows,
// speed lines, the air piling up ahead of the nose, heat shimmer, a tray of champagne, a paint roller, a light bulb,
// a little thermometer, sweat, dizzy stars, and the explainer cards (hotter than boiling water; heat makes a bar
// stretch; a stuck jam jar under the hot tap; the lid grows more than the glass and twists off; sixty metres of tiny
// stretches add up to a gap).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BLUE = "#3f6fb5", YEL = "#f2b630", GLASS = "#bcd6e4", METAL = "#a9b2be", ORANGE = "#f08a2c";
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
const dashes = (p: Pen, pts: P2[], w: number, col: string, on = 26, gap = 18) => {
  let acc = 0, draw = true, cur: P2[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    let t = 0;
    while (t < L) {
      const left = (draw ? on : gap) - acc, step = Math.min(left, L - t);
      t += step; acc += step;
      const q: P2 = [x0 + ((x1 - x0) * t) / L, y0 + ((y1 - y0) * t) / L];
      if (draw) cur.push(q);
      if (acc >= (draw ? on : gap) - 1e-6) { if (draw && cur.length > 1) p.line(cur, col, w); draw = !draw; acc = 0; cur = [q]; }
    }
  }
  if (draw && cur.length > 1) p.line(cur, col, w);
};
/** our Concorde in side view (about 700 x 160 at k = 1, origin = its middle), nose to the right */
export const planeIcon = (p: Pen, x: number, y: number, k: number, col = "#f7f6f2", hot = 0) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(k, k);
  p.poly([[-330, -10], [-300, -100], [-250, -100], [-220, -20]], col, 7);                         // fin
  p.poly([[-340, 0], [-300, -24], [250, -24], [330, 6], [250, 20], [-300, 20]], col, 8);           // body and nose
  p.poly([[-250, 16], [60, 10], [-40, 40], [-280, 44]], col, 7);                                   // wing
  p.poly([[-250, 40], [-120, 40], [-120, 64], [-250, 64]], "#e9eaee", 6);                          // nacelle
  for (let i = 0; i < 18; i++) p.ell(-200 + i * 22, -6, 4, 5, "#2c3446", 0);
  if (hot > 0) p.poly([[180, -22], [250, -24], [330, 6], [250, 20], [180, 18]], `rgba(255,110,40,${0.85 * hot})`, 0);
  g.restore();
};

// ---------------- small world fx ----------------
/** a double-headed stretch arrow (600 x 200), pop 0..1 */
export const fxStretch = (p: Pen, pop: number, col = YEL) => popIn(p, pop, 300, 100, () => {
  arrow(p, 300, 100, 560, 100, 50, col, 7); arrow(p, 300, 100, 40, 100, 50, col, 7);
});
/** two arrows pointing in (600 x 200): shrinking */
export const fxShrink = (p: Pen, pop: number, col = "#8fd0ff") => popIn(p, pop, 300, 100, () => {
  arrow(p, 30, 100, 260, 100, 46, col, 7); arrow(p, 570, 100, 340, 100, 46, col, 7);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** speed streaks (600 x 200), ph shifts them */
export const fxSpeed = (p: Pen, ph = 0) => {
  for (let k = 0; k < 5; k++) { const o = ((ph * 600 + k * 137) % 200); p.line([[20 + o, 20 + 40 * k], [420 + o, 20 + 40 * k]], "rgba(255,255,255,0.75)", 7, false); }
};
/** air piling up ahead of the nose (600 x 600): nested arcs bowing around a point at the right edge, squeezing in */
export const fxAirPile = (p: Pen, ph: number, k: number) => {
  for (let i = 0; i < 5; i++) {
    const r = 50 + i * (62 - 26 * k) + 26 * ((ph + i * 0.2) % 1), a = 0.95 - i * 0.16;
    p.arc(40, 300, r, r * 1.3, -62, 62, 13 - i * 1.5, `rgba(70,130,215,${Math.max(0.12, a)})`);
  }
  for (let i = 0; i < 4; i++) { const y = 150 + i * 100, o = 300 - ((ph * 300 + i * 90) % 300); p.line([[260 + o, y], [380 + o, y]], "rgba(70,130,215,0.6)", 7, false); }
};
/** heat shimmer: orange wavy lines rising (300 x 400), ph animates */
export const fxHeat = (p: Pen, ph: number, k = 1) => {
  for (let i = 0; i < 3; i++) {
    const x0 = 70 + i * 80, pts: P2[] = [];
    for (let s = 0; s <= 16; s++) { const y = 380 - s * 22 - ph * 40; pts.push([x0 + 18 * Math.sin(s * 0.9 + ph * TAU + i), y]); }
    p.line(pts, `rgba(255,${150 + 30 * i},70,${0.75 * k})`, 9, false);
  }
};
/** a silver tray with two champagne flutes (400 x 300) */
export const fxTray = (p: Pen) => {
  for (const x of [140, 260]) {
    p.poly([[x - 26, 40], [x + 26, 40], [x + 14, 150], [x - 14, 150]], "rgba(240,248,255,0.9)", 6);
    p.poly([[x - 22, 70], [x + 22, 70], [x + 14, 145], [x - 14, 145]], "#f6d36a", 0);
    for (let k = 0; k < 4; k++) p.ell(x - 8 + k * 6, 90 + k * 13, 3, 3, "#fff7d0", 0);
    p.line([[x, 150], [x, 220]], INK, 6); p.ell(x, 225, 26, 7, "rgba(240,248,255,0.9)", 5);
  }
  p.ell(200, 240, 170, 34, "#d8dde4", 8); p.ell(200, 236, 150, 24, "#eef1f5", 0);
};
/** a paint roller on a handle (200 x 400), white roller dripping */
export const fxRoller = (p: Pen) => {
  p.poly([[30, 40], [170, 40], [170, 120], [30, 120]], "#f7f6f2", 7);
  p.line([[100, 120], [100, 170], [130, 200], [130, 380]], INK, 9);
  p.poly([[118, 260], [142, 260], [142, 380], [118, 380]], "#8a5a3a", 6);
  p.ell(60, 140, 8, 14, "#f7f6f2", 4);
};
/** a light bulb popping in over a head (300 x 400) */
export const fxBulb = (p: Pen, pop: number) => popIn(p, pop, 150, 220, () => {
  for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8 - Math.PI / 2; p.line([[150 + Math.cos(a) * 120, 160 + Math.sin(a) * 120], [150 + Math.cos(a) * 145, 160 + Math.sin(a) * 145]], YEL, 9); }
  p.ell(150, 160, 85, 85, "#fff3b0", 9);
  p.poly([[115, 235], [185, 235], [180, 300], [120, 300]], METAL, 7);
  p.line([[125, 260], [175, 260]], INK, 5); p.line([[125, 280], [175, 280]], INK, 5);
  p.line([[130, 170], [150, 130], [170, 170]], ORANGE, 6);
});
/** a thermometer (200 x 500), level 0..1 */
export const fxThermo = (p: Pen, level: number) => {
  p.poly([[70, 40], [130, 40], [130, 380], [70, 380]], "#ffffff", 7);
  p.ell(100, 420, 55, 55, RED, 8);
  const top = 380 - 320 * clamp01(level);
  p.poly([[84, top], [116, top], [116, 400], [84, 400]], RED, 0);
  for (let k = 0; k < 6; k++) p.line([[130, 80 + k * 55], [150, 80 + k * 55]], INK, 5);
};
/** sweat drop (200 x 200) */
export const fxSweat = (p: Pen) => { p.poly([[100, 30], [130, 110], [100, 140], [70, 110]], "#bfe3f5", 6); };
/** a "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** tug lines either side of something stuck (400 x 200), ph shakes them */
export const fxTug = (p: Pen, ph: number) => {
  const o = 8 * Math.sin(ph * TAU);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.line([[200 + s * (70 + k * 35) + o, 60 + k * 30], [200 + s * (100 + k * 35) + o, 50 + k * 30]], "rgba(255,243,176,0.95)", 8, false);
};

// ---------------- the explainer cards (900 x 1400) ----------------
/** "the nose gets hotter than boiling water": a kettle boiling with its thermometer, the plane's nose with a taller
 *  one that keeps rising past it. u: 0..1 */
export const fxBoilCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6efe2");
  // the kettle on a little stove (left), steam puffs
  p.poly([[110, 1180], [400, 1180], [400, 1240], [110, 1240]], "#5a5f6a", 8);
  p.ell(255, 1080, 120, 95, "#c9ced6", 9);
  p.poly([[340, 1040], [450, 960], [460, 985], [370, 1075]], "#c9ced6", 8);
  p.poly([[205, 970], [305, 970], [290, 995], [220, 995]], INK, 0);
  for (let k = 0; k < 3; k++) { const ph = (t * 0.9 + k / 3) % 1; p.ell(470 + 30 * ph, 930 - 160 * ph, 28 + 40 * ph, 24 + 32 * ph, `rgba(255,255,255,${0.9 * (1 - ph)})`, 0); }
  // the nose (right), glowing
  const g = p.g; g.save(); g.translate(560, 1090); g.rotate(-0.2);
  p.poly([[-40, -60], [180, -40], [300, 10], [180, 40], [-40, 60]], "#f7f6f2", 9);
  p.poly([[160, -42], [180, -40], [300, 10], [180, 40], [160, 40]], `rgba(255,110,40,${0.5 + 0.4 * clamp01(u)})`, 0);
  g.restore();
  // two thermometers: the kettle's stops, the nose's keeps going higher
  const th = (x: number, lv: number, col: string) => {
    p.poly([[x - 30, 200], [x + 30, 200], [x + 30, 760], [x - 30, 760]], "#ffffff", 8);
    p.ell(x, 810, 60, 60, col, 9);
    const top = 760 - 540 * lv; p.poly([[x - 16, top], [x + 16, top], [x + 16, 790], [x - 16, 790]], col, 0);
  };
  th(255, 0.55 * clamp01(u * 2), RED);
  th(640, 0.55 * clamp01(u * 2) + 0.35 * clamp01(u * 2 - 0.9), "#ff6a28");
  dashes(p, [[220, 760 - 540 * 0.55], [690, 760 - 540 * 0.55]], 7, "#9aa0aa");
  if (u > 0.85) { arrow(p, 720, 560, 720, 300, 34, ORANGE, 6); sparkle(p, 760, 260, 36 + 5 * Math.sin(t * 8)); }
};
/** "heat makes things stretch": a metal bar on two stands over little flames; it grows past its dashed outline. u: 0..1 */
export const fxBarCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const grow = 70 * clamp01(u * 1.2), y = 620;
  dashes(p, [[180, y - 40], [720, y - 40], [720, y + 40], [180, y + 40], [180, y - 40]], 6, "#9aa0aa");
  p.poly([[180 - grow, y - 40], [720 + grow, y - 40], [720 + grow, y + 40], [180 - grow, y + 40]], METAL, 9);
  p.poly([[180 - grow, y - 40], [720 + grow, y - 40], [720 + grow, y - 20], [180 - grow, y - 20]], "rgba(255,255,255,0.45)", 0);
  if (u > 0.3) p.poly([[180 - grow, y - 40], [720 + grow, y - 40], [720 + grow, y + 40], [180 - grow, y + 40]], `rgba(255,120,50,${0.35 * clamp01(u * 1.5 - 0.3)})`, 0);
  for (const x of [300, 600]) { p.poly([[x - 20, y + 40], [x + 20, y + 40], [x + 40, 1100], [x - 40, 1100]], "#6a707a", 7); }
  for (const x of [330, 450, 570]) for (let k = 0; k < 2; k++) {
    const f = 0.8 + 0.2 * Math.sin(t * 14 + x + k), hgt = (110 - 40 * k) * f;
    p.poly([[x - 40 + 15 * k, 900], [x, 900 - hgt - 40], [x + 40 - 15 * k, 900]], k ? YEL : ORANGE, k ? 0 : 7);
  }
  p.poly([[260, 900], [640, 900], [640, 930], [260, 930]], "#5a5f6a", 7);
  if (u > 0.5) { arrow(p, 200 - grow, 420, 60, 420, 40, RED, 6); arrow(p, 700 + grow, 420, 840, 420, 40, RED, 6); }
};
/** "a jam jar lid that won't budge? Run it under hot water": the jar shaking with stuck lines, then a hot tap
 *  pouring over the lid, steam rising. u: 0..1 */
export const fxJarCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6efe2");
  const shake = u < 0.45 ? 8 * Math.sin(t * 40) : 0;
  const g = p.g; g.save(); g.translate(shake, 0);
  // jar of red jam, the lid on top
  p.poly([[290, 760], [610, 760], [640, 820], [640, 1230], [260, 1230], [260, 820]], "rgba(200,230,245,0.85)", 9);
  p.poly([[280, 860], [620, 860], [620, 1210], [280, 1210]], "#c8263a", 0);
  for (let k = 0; k < 6; k++) p.ell(330 + k * 50, 900 + (k % 3) * 80, 14, 10, "#e85060", 0);
  p.poly([[300, 300 + 400], [600, 700], [600, 780], [300, 780]], METAL, 9);
  for (let x = 320; x < 600; x += 28) p.line([[x, 712], [x, 768]], "#7f8894", 5);
  g.restore();
  if (u < 0.45) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.line([[450 + s * (190 + k * 30), 700 + k * 30], [450 + s * (225 + k * 30), 690 + k * 30]], RED, 9);
  // the hot tap
  p.poly([[380, 100], [700, 100], [700, 170], [460, 170], [460, 260], [380, 260]], "#c9ced6", 9);
  p.ell(700, 135, 26, 44, RED, 7);
  if (u >= 0.5) {
    const k = clamp01((u - 0.5) * 4);
    const pts: P2[] = []; for (let s = 0; s <= 10; s++) pts.push([420 + 10 * Math.sin(s + t * 12), 260 + 44 * s * k]);
    p.line(pts, "rgba(120,190,240,0.9)", 34);
    if (k >= 1) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; p.line([[420, 700], [420 + Math.cos(a) * 170, 700 - Math.sin(a) * 50 + 40]], "rgba(120,190,240,0.8)", 10); }
    for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; p.ell(330 + i * 110, 640 - 220 * ph, 30 + 30 * ph, 26 + 24 * ph, `rgba(255,255,255,${0.9 * (1 - ph)})`, 0); }
  }
};
/** "the metal lid grows a tiny bit more than the glass, and twists right off": the jar rim and lid from above; the
 *  lid ring grows away from the glass, a gap shows, then it turns and lifts off. u: 0..1 */
export const fxLidCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const cx = 450, cy = 760, grow = 40 * clamp01(u * 2.2), turn = clamp01((u - 0.55) * 3), lift = clamp01((u - 0.78) * 5);
  // the glass rim (barely grows)
  p.ell(cx, cy, 250 + grow * 0.15, 250 + grow * 0.15, "rgba(188,214,228,0.9)", 9);
  p.ell(cx, cy, 225, 225, "#c8263a", 0);
  // the lid: grows, a gap ring appears, then it rotates and rises
  const g = p.g; g.save(); g.translate(cx, cy - 260 * lift); g.rotate(turn * 1.4); const s = 1 - 0.15 * lift; g.scale(s, s);
  const R = 258 + grow;
  if (grow > 4 && lift < 0.2) p.ell(0, 0, R + 4, R + 4, "rgba(255,243,176,0.0)", 0);
  p.ell(0, 0, R, R, METAL, 10);
  for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; p.line([[Math.cos(a) * (R - 6), Math.sin(a) * (R - 6)], [Math.cos(a) * (R - 30), Math.sin(a) * (R - 30)]], "#7f8894", 6); }
  p.ell(0, 0, R - 60, R - 60, "#c3cad4", 5);
  p.ell(-60, -60, 40, 22, "rgba(255,255,255,0.6)", 0);
  g.restore();
  if (grow > 6 && lift < 0.3) { // the gap: a yellow ring between glass and lid with little arrows outward
    p.ell(cx, cy, 252 + grow * 0.6, 252 + grow * 0.6, null, 6);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; arrow(p, cx + Math.cos(a) * 300, cy + Math.sin(a) * 300, cx + Math.cos(a) * (360 + grow), cy + Math.sin(a) * (360 + grow), 26, YEL, 5); }
  }
  if (turn > 0.05) p.arc(cx, cy - 260 * lift, 340, 340, 200, 300, 14, BLUE);
  if (lift > 0.6) sparkle(p, 700, 300, 46 + 6 * Math.sin(t * 8));
};
/** "a plane sixty metres long: a tiny stretch in every metre adds up to a gap you can see": the plane over a ruler of
 *  60 ticks; each tick gains a tiny red sliver in turn, and they slide together into one big red gap with an eye. */
export const fxRulerCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  planeIcon(p, 450, 380, 1.12, "#f7f6f2", 0.6);
  const x0 = 110, x1 = 790, n = 60, y = 640, k = clamp01(u * 1.6), sum = clamp01((u - 0.62) * 3.2);
  p.poly([[x0 - 10, y - 30], [x1 + 10, y - 30], [x1 + 10, y + 30], [x0 - 10, y + 30]], "#f4e3a8", 7);
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; p.line([[x, y - 30], [x, y - (i % 10 ? 8 : 0)]], INK, i % 10 ? 3 : 5); }
  // the slivers: one per metre, lit in turn
  const lit = Math.floor(k * n);
  for (let i = 0; i < n; i++) {
    if (i >= lit) break;
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    const tx = x1 + 14 + (i % 12) * 2.6, xx = x + (tx - x) * sum, yy = y + 52 + (i / n) * 0 - 10 * sum;
    p.poly([[xx - 2, yy], [xx + 2, yy], [xx + 2, yy + 24], [xx - 2, yy + 24]], RED, 0);
  }
  if (sum > 0.95) {
    // the slivers stacked: one big red gap at the end, and an eye looking at it
    p.poly([[x1 + 14, 700], [x1 + 46, 700], [x1 + 46, 760], [x1 + 14, 760]], RED, 6);
    arrow(p, 660, 960, x1 + 26, 790, 30, BLUE, 6);
    p.ell(560, 1020, 110, 66, "#ffffff", 9); p.ell(580, 1020, 42, 42, "#3a6ab0", 0); p.ell(590, 1020, 20, 20, INK, 0); p.ell(570, 1006, 10, 10, "#ffffff", 0);
    sparkle(p, x1 + 30, 660, 34 + 5 * Math.sin(t * 8));
  }
};
void GLASS;
