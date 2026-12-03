// Effect drawings for "The Jet That Finished the Race" (flat ink cards): the jet icon, the pounds-vs-kilograms fuel
// sum, the engines coughing out, 69 people / 0 engines, the captain's glider daydream, the glide and coasting-bike
// diagrams, sparks off the scraping nose, the old base photo, the 25-year calendar, the nickname banner and the
// chequered flag.
import { Pen, INK, SKIN, fxBurst, fxPuff } from "./toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const RED = "#d6323a", FUEL = "#f2a63a", GRASS = "#7fb04f";

const card = (p: Pen) => {
  p.poly([[30, 30], [870, 24], [876, 870], [24, 876]], "#f6eedb", 12);
  p.poly([[60, 60], [840, 56], [844, 840], [56, 844]], null, 3);
};
const text = (p: Pen, s: string, x: number, y: number, size: number, col = INK) => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = rad(k * 45); pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
/** a side-on cartoon airliner centred at (cx, cy), scale s, nose to the right, pitched by a (rad) */
export const jetIcon = (p: Pen, cx: number, cy: number, s: number, a = 0, dead = false) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(-a); g.scale(s, s);
  p.poly([[-200, 30], [-180, -10], [150, -22], [200, -6], [214, 12], [190, 30]], "#f6f6f2", 9);           // body
  p.poly([[-190, -8], [-230, -110], [-190, -110], [-130, -14]], RED, 8);                                     // tail fin
  p.poly([[-40, 18], [40, 18], [-30, 80], [-70, 80]], "#d4d8de", 7);                                       // wing
  p.poly([[0, 52], [56, 52], [56, 72], [0, 72]], "#f2f2ee", 6);                                            // engine
  p.stroke([[-150, 10], [170, 4]], 5, RED);
  for (let x = -120; x < 130; x += 22) p.dot(x, -4, 4);
  p.poly([[170, -14], [196, -6], [178, 0]], "#26304a", 3);
  if (dead) { p.stroke([[60, 48], [76, 76]], 6); p.stroke([[76, 48], [60, 76]], 6); }
  g.restore();
};
const tank = (p: Pen, x: number, y: number, w: number, h: number, level: number, col = FUEL) => {
  p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], "#e9ecef", 9);
  const lv = Math.max(0, Math.min(1, level));
  if (lv > 0) p.poly([[x + 8, y + h - 8 - (h - 16) * lv], [x + w - 8, y + h - 8 - (h - 16) * lv], [x + w - 8, y + h - 8], [x + 8, y + h - 8]], col, 0);
  p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], null, 9);
  for (let k = 1; k < 4; k++) p.stroke([[x + w - 30, y + (h * k) / 4], [x + w, y + (h * k) / 4]], 5);
};

/** the maths: st 0 = "pounds" read as "kilograms" (the label flips), st 1 = "plenty!", st 2 = really less than half (u drains) */
export const fxFuelCard = (p: Pen, st: number, u: number) => {
  card(p);
  if (st === 0) {
    tank(p, 330, 330, 240, 360, 0.9);
    const flip = Math.min(1, u * 1.6);
    p.poly([[160, 150], [740, 150], [740, 260], [160, 260]], "#ffffff", 8);
    text(p, "1.77", 330, 206, 84);
    p.g.save(); p.g.translate(560, 206); p.g.scale(1, Math.abs(1 - 2 * flip) + 0.02);
    text(p, flip < 0.5 ? "lb" : "kg", 0, 0, 84, flip < 0.5 ? "#2a6cc8" : RED);
    p.g.restore();
    if (flip >= 1) { p.stroke([[690, 760], [760, 820]], 10, RED); p.stroke([[760, 760], [690, 820]], 10, RED); }
    return;
  }
  if (st === 1) {
    tank(p, 330, 260, 240, 420, 0.95);
    text(p, "PLENTY!", 450, 160, 96, "#2f9a5a");
    p.poly([[620, 560], [700, 560], [700, 640], [620, 640]], SKIN, 8); p.poly([[640, 470], [672, 470], [672, 560], [640, 560]], SKIN, 8); // thumb up
    return;
  }
  const lv = 0.95 - (0.95 - 0.45) * Math.min(1, u * 1.4);
  tank(p, 330, 260, 240, 420, lv);
  p.g.save(); p.g.setLineDash([22, 16]); p.stroke([[300, 260 + 8 + (420 - 16) * 0.05], [600, 260 + 8 + (420 - 16) * 0.05]], 6, "#2f9a5a"); p.g.restore();
  text(p, "NEED", 690, 286, 52, "#2f9a5a");
  if (u > 0.7) text(p, "45%", 450, 780, 110, RED);
};
/** an engine coughing out (500 x 400): two puffs + "pfft" lines, u 0..1 */
export const fxSputter = (p: Pen, u: number) => {
  for (let k = 0; k < 3; k++) {
    const v = Math.min(1, u * 1.8 - k * 0.25);
    if (v <= 0) continue;
    const x = 120 + 120 * k + 80 * v, y = 200 - 30 * k - 40 * v, r = 40 + 50 * v;
    p.ell(x, y, r, r * 0.8, `rgba(90,88,96,${(0.95 * (1 - v * 0.6)).toFixed(3)})`, 7);
  }
  if (u < 0.6) for (let k = 0; k < 3; k++) p.stroke([[60, 150 + k * 50], [10, 140 + k * 60]], 7);
};
/** "69 people / 0 engines" (900 x 900 card): st 0 = people fill in (u), st 1 = the two engines get crossed out */
export const fx69Card = (p: Pen, st: number, u: number) => {
  card(p);
  const n = st === 0 ? Math.round(69 * Math.min(1, u * 1.3)) : 69;
  for (let i = 0; i < n; i++) {
    const x = 140 + (i % 12) * 56, y = 160 + Math.floor(i / 12) * 62;
    p.ell(x, y, 13, 13, SKIN, 3); p.poly([[x - 16, y + 14], [x + 16, y + 14], [x + 14, y + 44], [x - 14, y + 44]], ["#3f6fb5", "#e2453c", "#f2c230", "#5f9a52"][i % 4], 3);
  }
  text(p, String(n), 280, 610, 120);
  text(p, "PEOPLE", 280, 700, 52);
  if (st === 1) {
    for (const [x, y] of [[560, 590], [720, 590]]) {
      p.poly([[x - 60, y - 40], [x + 60, y - 40], [x + 50, y + 40], [x - 50, y + 40]], "#e9ecef", 8);
      p.ell(x + 60, y, 18, 40, "#3a3f48", 6);
      if (u > 0.2) { p.stroke([[x - 70, y - 60], [x + 70, y + 60]], 14, RED); p.stroke([[x + 70, y - 60], [x - 70, y + 60]], 14, RED); }
    }
    text(p, u > 0.4 ? "0 ENGINES" : "", 640, 720, 52, RED);
  }
};
/** the captain's thought bubble: a glider (sailplane) over fields (500 x 400), pop 0..1 */
export const fxGliderBubble = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(250, 200); g.scale(pop, pop); g.translate(-250, -200);
  p.ell(250, 170, 220, 150, "#ffffff", 9);
  p.ell(90, 340, 26, 20, "#ffffff", 7); p.ell(50, 380, 14, 11, "#ffffff", 6);
  p.poly([[60, 230], [440, 230], [420, 290], [80, 290]], GRASS, 0);
  p.poly([[110, 140], [330, 150], [360, 140], [330, 132], [110, 136]], "#f6f6f2", 6);      // fuselage
  p.poly([[180, 136], [200, 136], [360, 70], [340, 70]], "#f6f6f2", 6); p.poly([[200, 150], [220, 150], [60, 200], [40, 200]], "#f6f6f2", 6); // long wings
  p.poly([[110, 136], [96, 100], [118, 100], [130, 136]], RED, 5);
  p.ell(300, 136, 20, 10, "#26304a", 3);
  g.restore();
};
/** the glide: a jet sliding down a dotted path, height turned into distance (900 x 900 card), u = along */
export const fxGlideCard = (p: Pen, st: number, u: number) => {
  card(p);
  p.poly([[60, 700], [840, 700], [840, 840], [60, 840]], GRASS, 0);
  if (st === 0) { // a rock drops straight down
    const y = 180 + 470 * Math.min(1, u * u);
    p.poly([[400, y - 50], [470, y - 60], [500, y], [460, y + 50], [390, y + 40], [370, y - 10]], "#8a8f98", 8);
    p.stroke([[350, 160], [350, 640]], 5, "#3a4a5e"); p.poly([[336, 620], [364, 620], [350, 650]], "#3a4a5e", 3);
    if (u >= 1) { p.stroke([[330, 700], [300, 670]], 6); p.stroke([[540, 700], [570, 670]], 6); }
    return;
  }
  p.g.save(); p.g.setLineDash([18, 16]); p.line([[150, 200], [780, 680]], "#3a4a5e", 6); p.g.restore();
  const k = Math.min(1, u), x = 150 + 630 * k, y = 200 + 480 * k;
  jetIcon(p, x, y, 0.75, -0.6, true);
  p.line([[110, 200], [110, 680]], INK, 8); p.poly([[96, 660], [124, 660], [110, 690]], INK, 4);
  p.line([[150, 760], [150 + 630 * k, 760]], RED, 10); p.poly([[150 + 630 * k, 744], [150 + 630 * k + 30, 760], [150 + 630 * k, 776]], RED, 4);
  text(p, "HEIGHT", 110, 150, 40); if (k > 0.4) text(p, "DISTANCE", 470, 800, 44, "#ffffff");
};
/** coasting on a bike: no pedalling, rolls downhill (900 x 900 card); st 1 = the hill ends, stop */
export const fxBikeCard = (p: Pen, st: number, u: number) => {
  card(p);
  const hill = (x: number) => 260 + 420 * Math.min(1, (x - 60) / 640);
  const pts: P2[] = [[60, 840]]; for (let x = 60; x <= 840; x += 20) pts.push([x, x > 700 ? 680 : hill(x)]); pts.push([840, 840]);
  p.poly(pts, GRASS, 8);
  const x = st === 0 ? 140 + 520 * Math.min(1, u) : 660 + 110 * Math.min(1, u * 1.5) * (1 - Math.min(1, u * 1.5) / 2) * 2;
  const y = x > 700 ? 680 : hill(x), a = x > 700 ? 0 : Math.atan2(420, 640);
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a);
  p.ell(-50, -36, 34, 34, null, 7); p.ell(50, -36, 34, 34, null, 7);
  p.stroke([[-50, -36], [0, -36], [30, -86], [-20, -86], [-50, -36]], 7, RED);
  p.stroke([[30, -86], [50, -36]], 7, RED);
  p.ell(-12, -150, 24, 24, SKIN, 6); p.poly([[-30, -128], [6, -128], [4, -90], [-26, -90]], "#3f9a6a", 6);   // rider
  p.stroke([[-24, -92], [-60, -70]], 7); p.stroke([[0, -92], [60, -64]], 7);                              // legs out: not pedalling
  p.stroke([[0, -120], [34, -96]], 6);
  g.restore();
  if (st === 0) for (let k = 0; k < 3; k++) p.stroke([[x - 90 - k * 30, y - 80 - k * 18], [x - 140 - k * 30, y - 110 - k * 18]], 6);
  if (st === 1 && u > 0.5) text(p, "ONCE!", 450, 200, 110, RED);
};
/** sparks off the scraping nose (500 x 300), t = time */
export const fxSparks = (p: Pen, t: number) => {
  for (let k = 0; k < 14; k++) {
    const a = rad(150 + ((k * 37 + Math.floor(t * 30) * 13) % 60)), L = 60 + ((k * 53 + Math.floor(t * 30) * 7) % 120);
    const x0 = 420, y0 = 260;
    p.line([[x0, y0], [x0 + L * Math.cos(a), y0 - L * Math.sin(a) * 0.8]], k % 3 ? "#ffd24a" : "#fff6c8", 6);
  }
};
/** "OK!" burst (400 x 400): nobody seriously hurt */
export const fxOK = (p: Pen, pop: number) => {
  const pts: P2[] = [];
  for (let k = 0; k < 16; k++) { const r = (k % 2 ? 110 : 165) * pop, a = rad(k * 22.5); pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
  p.poly(pts, "#9be07a", 9);
  if (pop > 0.5) text(p, "OK!", 200, 206, 96 * pop);
};
/** an old snapshot pinned up: the first officer as a young air-force pilot at the base (500 x 420), pop 0..1 */
export const fxPhoto = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(250, 210); g.rotate(-0.06); g.scale(pop, pop); g.translate(-250, -210);
  p.poly([[40, 30], [460, 30], [460, 390], [40, 390]], "#f4f1ea", 9);
  p.poly([[70, 60], [430, 60], [430, 320], [70, 320]], "#d9c9a2", 0);
  p.poly([[70, 230], [430, 230], [430, 320], [70, 320]], "#b8a67c", 0);
  p.poly([[260, 110], [420, 110], [420, 230], [260, 230]], "#a39478", 4);                         // hangar
  p.ell(170, 150, 34, 38, "#e8c9a4", 6); p.poly([[130, 116], [210, 116], [216, 100], [124, 100]], "#3f4f6a", 5); // cap
  p.poly([[124, 190], [216, 190], [226, 300], [114, 300]], "#3f4f6a", 7);                          // uniform
  text(p, "RCAF GIMLI", 250, 352, 34, "#5a4a3a");
  g.restore();
};
/** a flip calendar (500 x 500): year n, pop */
export const fxCalendar = (p: Pen, n: number, pop: number) => {
  const g = p.g; g.save(); g.translate(250, 250); g.scale(pop, pop); g.translate(-250, -250);
  p.poly([[80, 90], [420, 90], [420, 430], [80, 430]], "#ffffff", 9);
  p.poly([[80, 90], [420, 90], [420, 170], [80, 170]], RED, 9);
  for (const x of [150, 350]) p.ell(x, 90, 14, 26, "#3a3f48", 5);
  text(p, String(n), 250, 300, 120);
  g.restore();
};
/** the nickname banner (900 x 300), pop */
export const fxBannerG = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(450, 150); g.scale(pop, pop); g.translate(-450, -150);
  p.poly([[40, 60], [860, 50], [870, 240], [30, 250]], "#ffffff", 10);
  p.poly([[30, 250], [-30, 290], [10, 200]], "#d9d2c2", 7); p.poly([[870, 240], [930, 280], [880, 190]], "#d9d2c2", 7);
  text(p, "GIMLI GLIDER", 450, 152, 104, RED);
  g.restore();
};
/** a chequered flag waving on a pole (500 x 500), t = time */
export const fxFlag = (p: Pen, t: number) => {
  p.stroke([[80, 40], [80, 480]], 12, "#6a5a48");
  const cell = 40;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
    const w = (x: number) => 14 * Math.sin(t * 9 + x * 0.025);
    const x0 = 86 + i * cell, y0 = 50 + j * cell;
    p.poly([[x0, y0 + w(x0)], [x0 + cell, y0 + w(x0 + cell)], [x0 + cell, y0 + cell + w(x0 + cell)], [x0, y0 + cell + w(x0)]], (i + j) % 2 ? "#ffffff" : "#1e2026", 0);
  }
  p.poly([[86, 50 + 14 * Math.sin(t * 9 + 2.15)], [406, 50 + 14 * Math.sin(t * 9 + 10.15)], [406, 290 + 14 * Math.sin(t * 9 + 10.15)], [86, 290 + 14 * Math.sin(t * 9 + 2.15)]], null, 7);
};
/** "lb -> kg": the country goes metric (600 x 300), pop */
export const fxMetric = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(300, 150); g.scale(pop, pop); g.translate(-300, -150);
  p.poly([[30, 40], [570, 34], [574, 260], [26, 266]], "#ffffff", 10);
  text(p, "lb", 140, 152, 120, "#2a6cc8");
  p.poly([[240, 130], [340, 130], [340, 100], [400, 152], [340, 204], [340, 174], [240, 174]], RED, 6);
  text(p, "kg", 480, 152, 120, RED);
  g.restore();
};
/** a "?" over the broken fuel gauge (300 x 300) */
export const fxQuestion = (p: Pen, pop: number) => {
  p.ell(150, 150, 120 * pop, 120 * pop, "#ffd24a", 8);
  if (pop > 0.5) text(p, "?", 150, 160, 170 * pop);
};
/** a "dip" reading: the dipstick with marks, numbers (300 x 600) */
export const fxDipRead = (p: Pen, pop: number) => {
  const g = p.g; g.save(); g.translate(150, 300); g.scale(pop, pop); g.translate(-150, -300);
  p.poly([[40, 40], [260, 40], [260, 560], [40, 560]], "#ffffff", 8);
  for (let k = 0; k < 9; k++) { p.stroke([[60, 80 + k * 56], [k % 2 ? 120 : 160, 80 + k * 56]], 6); if (k % 2 === 0) text(p, String(60 - k * 5), 210, 80 + k * 56, 40); }
  p.poly([[60, 300], [170, 300], [170, 316], [60, 316]], FUEL, 0);
  g.restore();
};
export { fxBurst, fxPuff, INK, SKIN };
