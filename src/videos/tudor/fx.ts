// Effect drawings for "The Man Who Sold Winter" (flat ink cards, no words or numerals): sparkles, bubbles, splashes,
// puffs, sweat, flies and coins, and the explainer cards (the newspaper, heat creeping into ice, the sweater, sawdust
// crumbs holding air, the long way round to Calcutta).
import { Pen, INK, SKIN } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", ICE = "#a9e0f2", ICE2 = "#6fb8dc", ORANGE = "#e8792e", BLUE = "#3f6fd6", WARM = "#f6b04a";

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
/** a wavy (creeping) arrow from (x0, y0) to (x1, y1), drawn up to `len` 0..1 of its length */
const wavyArrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, col: string, len = 1, amp = 22, ph = 0) => {
  if (len < 0.05) return;
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0) * len, c = Math.cos(a), s = Math.sin(a), pts: P2[] = [];
  for (let i = 0; i <= 24; i++) { const u = (i / 24) * (L - w * 2), v = amp * Math.sin(u / 26 + ph) * Math.min(1, u / 40); pts.push([x0 + c * u - s * v, y0 + s * u + c * v]); }
  p.line(pts, col, w, true);
  const [ex, ey] = pts[pts.length - 1];
  p.poly([[ex - s * w * 1.3, ey + c * w * 1.3], [ex + c * w * 2.6, ey + s * w * 2.6], [ex + s * w * 1.3, ey - c * w * 1.3]], col, 6);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
/** an ice cube in two-point view: centre (cx, cy), half size s; optional face */
const cube = (p: Pen, cx: number, cy: number, s: number, face: "" | "smile" | "worried" = "", melt = 0) => {
  const h = s * (1 - 0.5 * melt);
  p.poly([[cx - s, cy - h * 0.5], [cx - s * 0.55, cy - h * 1.0], [cx + s * 1.1, cy - h * 1.0], [cx + s * 0.65, cy - h * 0.5]], "#e8fbff", 8);
  p.poly([[cx - s, cy - h * 0.5], [cx + s * 0.65, cy - h * 0.5], [cx + s * 0.65, cy + h * 0.9], [cx - s, cy + h * 0.9]], ICE, 9);
  p.poly([[cx + s * 0.65, cy - h * 0.5], [cx + s * 1.1, cy - h * 1.0], [cx + s * 1.1, cy + h * 0.4], [cx + s * 0.65, cy + h * 0.9]], ICE2, 8);
  p.stroke([[cx - s * 0.75, cy - h * 0.25], [cx - s * 0.2, cy - h * 0.4]], 10, "#ffffff");
  if (melt > 0.02) p.ell(cx - s * 0.1, cy + h * 0.95, s * (1.2 + 0.6 * melt), s * 0.18, "#8fd0ea", 6);
  if (face) {
    const ey = cy + h * 0.12;
    p.dot(cx - s * 0.48, ey, s * 0.07); p.dot(cx + s * 0.12, ey, s * 0.07);
    if (face === "smile") p.arc(cx - s * 0.18, ey + s * 0.16, s * 0.2, s * 0.14, 20, 160, s * 0.06, INK);
    else p.arc(cx - s * 0.18, ey + s * 0.34, s * 0.18, s * 0.12, 200, 340, s * 0.06, INK);
  }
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
/** Tudor's plan: a thought bubble with an ice cube sailing to a palm tree (600 x 600) */
export const fxIdea = (p: Pen, pop: number) => popIn(p, pop, 300, 300, () => {
  p.ell(300, 250, 250, 200, "#ffffff", 10);
  p.ell(140, 500, 34, 28, "#ffffff", 8); p.ell(90, 560, 18, 15, "#ffffff", 6);
  p.poly([[120, 330], [480, 330], [470, 400], [130, 400]], "#5fb0d8", 0);
  cube(p, 200, 270, 50, "smile");
  arrow(p, 270, 250, 360, 250, 22, ORANGE, 5);
  p.stroke([[420, 330], [415, 220], [430, 160]], 16, "#8a6a3a");
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.55; p.line([[430, 160], [430 + 70 * Math.cos(a + 0.4), 160 + 40 * Math.sin(a) + 25]], "#4f9a3a", 16, true); }
  p.ell(470, 120, 30, 30, "#ffd23a", 6);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** water thrown up (400 x 400), foot of the splash at y = 330; u = age */
export const fxSpray = (p: Pen, u: number) => {
  for (let i = 0; i < 11; i++) {
    const k = (i * 0.618) % 1, a = -Math.PI * (0.1 + 0.08 * i), d = (80 + 120 * u) * (0.55 + 0.6 * k), x = 200 + d * Math.cos(a), y = 330 + d * Math.sin(a) * (1 + 0.3 * k) + 170 * u * u;
    const r = (19 - 11 * u) * (0.55 + 0.7 * ((i * 0.37) % 1));
    if (r > 3) p.ell(x, y, r * 0.8, r, "#dbf4f8", 5);
  }
};
/** three rings on the water spreading and fading (600 x 600, laid flat), u = age 0..1 */
export const fxRipple = (p: Pen, u: number) => {
  for (let k = 0; k < 4; k++) {
    const v = u * 1.35 - k * 0.17;
    if (v <= 0 || v >= 1) continue;
    const r = 30 + 260 * v, a = (1 - v) ** 1.3;
    p.arc(300, 300, r, r, 0, 360, 20 * (1 - v) + 4, `rgba(225,250,250,${a})`);
    p.arc(300, 300, r - 18, r - 18, 0, 360, 10 * (1 - v) + 2, `rgba(14,74,110,${0.7 * a})`);
  }
};
/** two sweat drops flying off a hot head (300 x 300), u = 0..1 */
export const fxSweat = (p: Pen, u: number) => {
  for (const [s, k] of [[-1, 0], [1, 0.5]] as const) {
    const v = (u + k) % 1, x = 150 + s * (40 + 70 * v), y = 120 - 60 * Math.sin(Math.PI * v) + 80 * v * v;
    p.poly([[x, y - 26], [x + 14, y], [x, y + 12], [x - 14, y]], "#bfe8ff", 5);
  }
};
/** the sun's heat: wavy lines rising (400 x 400), u = 0..1 */
export const fxHeat = (p: Pen, u: number) => {
  for (let i = 0; i < 4; i++) {
    const x = 70 + i * 85, pts: P2[] = [];
    for (let k = 0; k <= 10; k++) { const y = 360 - k * 30; pts.push([x + 16 * Math.sin(k * 0.9 + u * TAU + i), y]); }
    p.stroke(pts, 9, `rgba(255,170,80,0.85)`);
  }
};
/** buzzing flies and a green stink (400 x 400), u = 0..1 */
export const fxFlies = (p: Pen, u: number) => {
  for (let i = 0; i < 3; i++) {
    const pts: P2[] = [];
    for (let k = 0; k <= 10; k++) { const y = 360 - k * 26; pts.push([90 + i * 110 + 18 * Math.sin(k * 0.8 + u * TAU * 2 + i), y]); }
    p.stroke(pts, 10, "rgba(140,170,70,0.85)");
  }
  for (let i = 0; i < 5; i++) {
    const a = u * TAU * 3 + i * 1.3, x = 200 + 120 * Math.cos(a) * (0.6 + 0.4 * Math.sin(i)), y = 150 + 60 * Math.sin(a * 1.3 + i);
    p.ell(x - 10, y - 10, 10, 6, "rgba(255,255,255,0.8)", 2); p.ell(x + 10, y - 10, 10, 6, "rgba(255,255,255,0.8)", 2);
    p.ell(x, y, 9, 8, "#2b2730", 0);
  }
};
/** coins flying out of an empty purse (400 x 400), u = 0..1 */
export const fxCoins = (p: Pen, u: number) => {
  for (let i = 0; i < 6; i++) {
    const k = (i * 0.37) % 1, a = -Math.PI * (0.25 + 0.5 * k), d = 260 * u * (0.6 + 0.5 * k), x = 200 + d * Math.cos(a), y = 300 + d * Math.sin(a) + 400 * u * u;
    p.ell(x, y, 26, 26 * Math.abs(Math.cos(u * 9 + i)) + 4, "#f2c230", 5);
  }
};
/** a crown popping (300 x 300) */
export const fxCrownPop = (p: Pen, pop: number) => popIn(p, pop, 150, 150, () => {
  sparkle(p, 150, 150, 130, "#fff3b0"); sparkle(p, 60, 70, 40, "#ffffff"); sparkle(p, 245, 80, 50, "#ffffff");
});

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** the newspaper: a masthead band, columns of squiggles, a drawing of the ship with an ice cube and a winking face;
 *  circle = the headline circled (0..1), old = yellowed */
export const fxPaperCard = (p: Pen, circle: number, old: boolean, wink: number) => {
  card(p, old ? "#efe0b8" : "#f4efe2");
  p.poly([[110, 120], [790, 116], [792, 250], [108, 254]], old ? "#d8c79c" : "#e6dfcf", 6);
  for (let k = 0; k < 6; k++) { const x = 160 + k * 105; p.line([[x, 190], [x + 30, 160], [x + 60, 200], [x + 80, 170]], INK, 16, false); }
  p.stroke([[110, 280], [790, 280]], 6); p.stroke([[110, 296], [790, 296]], 3);
  // the headline: a heavy squiggle
  p.line([[140, 370], [210, 340], [280, 380], [350, 340], [420, 380], [490, 345], [560, 380], [630, 345], [700, 378], [760, 350]], INK, 30, false);
  if (circle > 0.02) { const pts: P2[] = []; for (let i = 0; i <= 40 * circle; i++) { const a = -2.4 + (i / 40) * TAU * 1.05; pts.push([450 + 360 * Math.cos(a), 360 + 80 * Math.sin(a)]); } p.stroke(pts, 14, RED); }
  // a picture: the ship carrying a big ice cube
  p.poly([[140, 460], [520, 460], [520, 800], [140, 800]], "#cfe6ef", 7);
  p.poly([[180, 700], [480, 700], [440, 760], [220, 760]], "#8a5a35", 6);
  p.stroke([[330, 700], [330, 520]], 8);
  p.poly([[335, 530], [430, 600], [335, 660]], "#f6efda", 6);
  cube(p, 255, 640, 46, wink > 0.5 ? "smile" : "");
  // columns of text squiggles
  for (let c = 0; c < 2; c++) for (let r = 0; r < 14; r++) { const x = c === 0 ? 560 : 140, y = (c === 0 ? 480 : 850) + r * 32; if (c === 0 && r > 9) continue; p.stroke([[x, y], [x + (c === 0 ? 220 : 650) - (r % 3) * 40, y]], 8, "#8a8478"); }
  // a little laughing face doodle in the corner
  popIn(p, wink, 690, 1230, () => {
    p.ell(690, 1230, 70, 66, SKIN, 7);
    p.arc(662, 1215, 14, 10, 200, 340, 6, INK); p.arc(712, 1215, 14, 10, 200, 340, 6, INK);
    p.poly([[650, 1245], [730, 1245], [690, 1285]], "#8a2a2a", 6);
  });
};
/** line 14: heat creeping into the ice. cold = the snowflake crossed out (0..1); creep = arrows travel in (0..1); ph = wiggle */
export const fxHeatCard = (p: Pen, cold: number, creep: number, ph: number) => {
  card(p, "#fbe7c6");
  for (let i = 0; i < 9; i++) { const x = 120 + (i % 3) * 300, y = 180 + Math.floor(i / 3) * 420; p.ell(x + 20 * Math.sin(ph * TAU + i), y, 60, 34, "rgba(246,176,74,0.35)", 0); }
  cube(p, 430, 760, 170, creep > 0.3 ? "worried" : "", 0.25 * creep);
  popIn(p, cold, 450, 260, () => {
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; p.line([[450, 260], [450 + 110 * Math.cos(a), 260 + 110 * Math.sin(a)]], "#7fc8f0", 22, true); }
    p.stroke([[350, 170], [550, 350]], 26, RED); p.stroke([[550, 170], [350, 350]], 26, RED);
  });
  const ends: [number, number, number, number][] = [[110, 520, 230, 640], [800, 520, 680, 640], [100, 1120, 240, 960], [810, 1120, 670, 960], [450, 1300, 450, 1050]];
  for (const [x0, y0, x1, y1] of ends) wavyArrow(p, x0, y0, x1, y1, 26, RED, creep, 20, ph * TAU);
};
/** lines 15-16: a fluffy sweater. trap = air pockets appear (0..1); block = the cold bounces off and the body's heat stays in (0..1) */
export const fxSweaterCard = (p: Pen, show: number, trap: number, block: number, ph: number) => {
  card(p, "#dff0f6");
  popIn(p, show, 450, 760, () => {
    // the sweater: a fluffy scalloped body with sleeves
    const body: P2[] = [];
    for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, r = 1 + 0.05 * Math.sin(a * 22); body.push([450 + 270 * r * Math.cos(a), 800 + 330 * r * Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.85)]); }
    p.poly([[200, 560], [80, 900], [180, 940], [270, 700]], "#e8728a", 9); p.poly([[700, 560], [820, 900], [720, 940], [630, 700]], "#e8728a", 9);
    p.poly(body, "#f08aa0", 10);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const x = 290 + c * 80 + (r % 2) * 40, y = 600 + r * 80; p.arc(x, y, 22, 14, 20, 160, 6, "#c95a72"); }
    // the head on top
    p.ell(450, 420, 120, 112, SKIN, 9); p.dot(410, 410, 10); p.dot(490, 410, 10);
    p.arc(450, 450, 34, 22, 20, 160, 7, INK);
    // the body's warmth inside
    p.ell(450, 800, 120, 150, `rgba(255,180,90,${0.25 + 0.25 * block})`, 0);
  });
  // still air pockets
  if (trap > 0.02) for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.55 + 0.4 * ((i * 0.37) % 1), x = 450 + 240 * r * Math.cos(a), y = 800 + 290 * r * Math.sin(a); popIn(p, Math.min(1, trap * 2 - (i % 5) * 0.12), x, y, () => p.ell(x, y, 22, 22, "#ffffff", 5)); }
  // cold outside bouncing off, warmth inside turning back
  if (block > 0.02) {
    for (const [x, y, dx] of [[120, 300, 1], [780, 300, -1], [110, 1200, 1], [790, 1200, -1]] as const) {
      const k = Math.min(1, block * 1.4);
      wavyArrow(p, x, y, x + dx * 120 * k, y + (y < 700 ? 1 : -1) * 120 * k, 22, BLUE, 1, 12, ph * TAU);
    }
    for (const a of [-0.6, 0, 0.6, Math.PI - 0.6, Math.PI, Math.PI + 0.6]) {
      const x0 = 450 + 90 * Math.cos(a), y0 = 800 + 110 * Math.sin(a), x1 = 450 + 200 * Math.cos(a), y1 = 800 + 250 * Math.sin(a);
      arrow(p, x0, y0, x0 + (x1 - x0) * block, y0 + (y1 - y0) * block, 22, ORANGE, 5);
      if (block > 0.8) p.arc(x1, y1, 26, 26, 0, 360, 7, "#ffffff");
    }
  }
};
/** line 18: sawdust crumbs under a magnifier, air between them; then an ice cube in its own sweater. air 0..1, cozy 0..1 */
export const fxCrumbCard = (p: Pen, air: number, cozy: number, ph: number) => {
  card(p, "#f4e4bc");
  if (cozy < 0.5) {
    p.ell(450, 650, 360, 360, "#fff6e4", 14);
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39996, r = 60 + 270 * Math.sqrt((i + 0.5) / 18), x = 450 + r * Math.cos(a), y = 650 + r * Math.sin(a), pts: P2[] = [];
      for (let k = 0; k < 7; k++) { const b = (k / 7) * TAU, rr = 34 + 14 * Math.sin(k * 2.1 + i); pts.push([x + rr * Math.cos(b) * 1.4, y + rr * Math.sin(b) * 0.8]); }
      p.poly(pts, i % 2 ? "#d8a868" : "#c8945a", 6);
    }
    for (let i = 0; i < 16; i++) { const a = i * 2.39996 + 1.2, r = 90 + 230 * Math.sqrt((i + 0.5) / 16), x = 450 + r * Math.cos(a), y = 650 + r * Math.sin(a) + 6 * Math.sin(ph * TAU + i); popIn(p, Math.min(1, air * 2 - (i % 4) * 0.15), x, y, () => p.ell(x, y, 20, 20, "#ffffff", 5)); }
    p.stroke([[700, 900], [800, 1080]], 50, "#6a4a30"); p.arc(450, 650, 360, 360, 0, 360, 24, "#6a4a30");
  } else popIn(p, Math.min(1, (cozy - 0.5) * 2), 450, 760, () => {
    cube(p, 450, 820, 210, "smile");
    // a little knitted sweater on the cube
    p.poly([[230, 760], [610, 760], [640, 1000], [200, 1000]], "#f08aa0", 9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) p.arc(270 + c * 80 + (r % 2) * 40, 800 + r * 70, 20, 12, 20, 160, 6, "#c95a72");
    p.poly([[220, 760], [620, 760], [610, 800], [230, 800]], "#d8607a", 7);
    sparkle(p, 160, 420, 50); sparkle(p, 740, 460, 60); sparkle(p, 700, 1180, 40);
  });
};
/** line 19: the long way round, Boston down the Atlantic, round Africa to India. u = the ship along the route 0..1 */
export const fxMapCard = (p: Pen, u: number, show: number) => {
  card(p, "#bfe2ef");
  const land = (pts: P2[]) => p.poly(pts, "#e6d49a", 7);
  land([[90, 120], [300, 100], [330, 260], [260, 380], [300, 520], [340, 640], [300, 700], [250, 560], [170, 420], [110, 300]]);       // North America
  land([[300, 700], [400, 720], [430, 840], [360, 1040], [310, 1180], [270, 1000], [260, 820]]);                                       // South America
  land([[480, 420], [640, 400], [700, 520], [680, 700], [620, 900], [570, 1000], [530, 860], [470, 640], [440, 520]]);                 // Africa
  land([[520, 120], [820, 100], [850, 400], [780, 420], [740, 560], [700, 480], [640, 400], [560, 380], [500, 260]]);                  // Europe + Asia
  land([[740, 560], [780, 520], [800, 600], [760, 680]]);                                                                                // India
  const route: P2[] = [[240, 300], [340, 420], [420, 620], [470, 900], [600, 1080], [700, 920], [760, 720], [765, 600]];
  const seg = (k: number): P2 => { const x = k * (route.length - 1), i = Math.min(route.length - 2, Math.floor(x)), f = x - i; return [route[i][0] + (route[i + 1][0] - route[i][0]) * f, route[i][1] + (route[i + 1][1] - route[i][1]) * f]; };
  for (let k = 0; k < 40; k++) { const v = k / 40; if (v > u) break; const [x, y] = seg(v); p.dot(x, y, 9, RED); }
  popIn(p, show, 240, 300, () => { p.ell(240, 300, 26, 26, RED, 6); cube(p, 240, 230, 36, ""); });
  popIn(p, Math.max(0, (u - 0.95) * 20), 765, 600, () => { p.ell(765, 600, 26, 26, "#3aa04a", 6); sparkle(p, 765, 520, 50); });
  const [sx, sy] = seg(Math.min(1, u));
  p.poly([[sx - 46, sy - 6], [sx + 46, sy - 6], [sx + 32, sy + 22], [sx - 32, sy + 22]], "#8a5a35", 6);
  p.stroke([[sx, sy - 6], [sx, sy - 80]], 6); p.poly([[sx + 4, sy - 76], [sx + 50, sy - 40], [sx + 4, sy - 20]], "#f6efda", 5);
  void WARM;
};
