// Effect drawings for "The Dragon That Felt It First" (flat ink cards, no words): the galloping horse with its rider,
// the messenger's map scroll, a ground arrow, dozing "z"s, falling leaves, and the four explainer cards (the far quake's
// waves, the jar's hanging weight, the bus, the jar moving round the still weight).
import { Pen, INK, fxBurst, fxPuff, bodySide, Outfit } from "./toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", BRONZE = "#b07a3a", BRONZE_D = "#6e4a24", RED = "#d6323a", SKY = "#9cc4e6";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
/** portrait explainer card 900 x 1400 */
const card = (p: Pen) => {
  p.poly([[30, 30], [870, 24], [876, 1370], [24, 1376]], PAPER, 12);
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], null, 3);
};
const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, col: string, ol = 6) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * 0.45, w * 2.6);
  const c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number): P2 => [x0 + c * u - s * v, y0 + s * u + c * v];
  p.poly([P(0, -w / 2), P(L - h, -w / 2), P(L - h, -w * 1.25), P(L, 0), P(L - h, w * 1.25), P(L - h, w / 2), P(0, w / 2)], col, ol);
};

// ---------------- small world fx ----------------
/** a fat arrow lying on the ground (flat card), pointing up the canvas = away from the jar */
export const fxArrow = (p: Pen, pop: number) => { if (pop > 0.02) arrow(p, 250, 470, 250, 470 - 440 * pop, 110, RED, 9); };
/** sleepy z's rising from a dozing guard */
export const fxZzz = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.5 + k / 3) % 1, x = 90 + 120 * u + 30 * Math.sin(u * 6 + k), y = 380 - 300 * u, s = 26 + 40 * u;
    p.stroke([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], 7 + 4 * u, "#f4f1ea");
    p.stroke([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], 3, INK);
  }
};
/** one falling leaf (rotates with ph) */
export const fxLeaf = (p: Pen, ph: number, col: string) => {
  const g = p.g; g.save(); g.translate(128, 128); g.rotate(ph * TAU); g.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(ph * TAU)));
  p.poly([[-90, 0], [-40, -44], [40, -40], [92, 0], [40, 40], [-40, 44]], col, 6);
  p.stroke([[-90, 0], [92, 0]], 4);
  g.restore();
};
/** the messenger's scroll: wooden rods top and bottom, a map: the capital (east), mountains far west with a quake star */
export const fxScroll = (p: Pen, pop: number, ring: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(400, 300); g.scale(pop, 1); g.translate(-400, -300);
  p.poly([[110, 70], [690, 70], [690, 530], [110, 530]], "#f2e2bb", 7);
  for (const y of [62, 538]) { p.poly([[80, y - 18], [720, y - 18], [720, y + 18], [80, y + 18]], "#8a5a3c", 6); for (const x of [72, 728]) p.ell(x, y, 18, 24, "#c9a46a", 5); }
  // river
  p.stroke([[140, 420], [260, 380], [380, 410], [520, 360], [660, 380]], 10, "#6fa8d6");
  // mountains far west (left)
  for (const [x, y, s] of [[170, 220, 1], [240, 190, 1.3], [310, 230, 0.9]] as const) p.poly([[x - 60 * s, y + 50 * s], [x, y - 50 * s], [x + 60 * s, y + 50 * s]], "#9a8f7a", 5);
  // the capital (right): a little hall
  p.poly([[560, 300], [650, 300], [640, 340], [570, 340]], "#c0353a", 4);
  p.poly([[545, 300], [605, 268], [665, 300]], "#5b6170", 4);
  // quake star + rings in the west
  sparkle(p, 240, 290, 40, "#f2c230");
  for (let k = 0; k < 3; k++) { const rr = 40 + ((ring + k / 3) % 1) * 120; p.arc(240, 290, rr, rr * 0.7, 0, 360, 4, "rgba(214,50,58,0.8)"); }
  g.restore();
};

// ---------------- the horse ----------------
/** galloping horse seen from the side (nose to the right) with its rider, in the 600 x 1000 body canvas (hooves at
 *  y 975); ph = gallop phase 0..1. Drawn for a card scaled x2.2 (so 1 design unit ~ 4.75 mm). */
export const horseRider = (p: Pen, ph: number, rider: Outfit, light: number, seed: number, still = 0) => {
  const g = p.g, a = ph * TAU, bob = still ? 0 : 10 * Math.sin(2 * a);
  const COAT = "#a0603a", MANE = "#3a2620", HOOF = "#2b2328";
  // rider first (legs hidden by the horse's barrel)
  g.save(); g.translate(255, 790 + bob); g.scale(0.42, 0.42); g.translate(-300, -975);
  bodySide(new Pen(g), rider, { mode: "march", phase: 0.25, expr: still ? "smile" : "nervous", light, seed, blink: 0 });
  g.restore();
  // legs: front pair and hind pair swing in a gallop
  const leg = (hx: number, hy: number, sw: number, fr: boolean) => {
    const k = still ? 0 : sw, ang = (fr ? 0.5 : -0.4) * k;
    const kx = hx + 70 * Math.sin(ang), ky = hy + 120 * Math.cos(ang) * 0.95;
    const fx = kx + 60 * Math.sin(ang * (fr ? 1.6 : 0.3) + (fr ? -0.4 * Math.max(0, -k) : 0.3)), fy = Math.min(968, ky + 110);
    p.line([[hx, hy], [kx, ky], [fx, fy]], COAT, 34);
    p.ell(fx, fy + 4, 20, 10, HOOF, 4);
  };
  const s1 = Math.sin(a), s2 = Math.sin(a + 0.6);
  leg(400, 700 + bob, s1, true); leg(190, 690 + bob, -s2, false);
  // tail, barrel, neck + head
  p.line([[118, 640 + bob], [70, 700 + bob + 20 * Math.sin(a * 2)], [40, 790 + bob]], MANE, 26);
  p.ell(285, 670 + bob, 175, 82, COAT, 7);
  p.poly([[390, 640 + bob], [450, 520 + bob], [500, 470 + bob], [560, 500 + bob], [585, 545 + bob], [540, 560 + bob], [505, 545 + bob], [470, 610 + bob], [440, 690 + bob]], COAT, 7);
  p.dot(530, 505 + bob, 6);
  p.poly([[455, 520 + bob], [500, 470 + bob], [470, 455 + bob]], COAT, 5); // ear
  p.line([[495, 478 + bob], [455, 520 + bob], [420, 590 + bob], [400, 640 + bob]], MANE, 22); // mane
  p.poly([[230, 600 + bob], [330, 600 + bob], [320, 640 + bob], [240, 640 + bob]], "#c0353a", 5); // saddle cloth
  leg(430, 705 + bob, -s1, true); leg(160, 695 + bob, s2, false);
  // reins
  p.stroke([[560, 540 + bob], [330, 560 + bob]], 3);
};

// ---------------- explainer cards (900 x 1400) ----------------
/** card 1: the quake far away to the west sends its waves all the way to the capital; st 1: "it shook far" arrow */
export const fxWaveCard = (p: Pen, st: number, u: number) => {
  card(p);
  // land, river, mountains (west = left/top), the capital (bottom right)
  p.poly([[90, 300], [810, 300], [810, 1300], [90, 1300]], "#e8d9a8", 0);
  p.stroke([[100, 1000], [300, 930], [500, 980], [700, 900], [800, 920]], 14, "#6fa8d6");
  for (const [x, y, s] of [[170, 450, 1], [260, 400, 1.4], [350, 470, 1]] as const) p.poly([[x - 70 * s, y + 60 * s], [x, y - 60 * s], [x + 70 * s, y + 60 * s]], "#9a8f7a", 5);
  // the capital: walls + hall
  p.poly([[590, 1110], [770, 1110], [770, 1230], [590, 1230]], "#d2a978", 6);
  p.poly([[620, 1090], [740, 1090], [730, 1140], [630, 1140]], "#c0353a", 5);
  p.poly([[600, 1095], [680, 1050], [760, 1095]], "#5b6170", 5);
  // quake star in the west with rings spreading out across the land, reaching the capital at u = 1
  sparkle(p, 260, 560, 60, "#f2c230");
  const g = p.g; g.save(); p.path([[90, 300], [810, 300], [810, 1300], [90, 1300]], true); g.clip();
  for (let k = 0; k < 6; k++) {
    const rr = 60 + (u * 900 - k * 140);
    if (rr < 60) continue;
    p.arc(260, 560, rr, rr, 0, 360, 9 - k, `rgba(214,50,58,${Math.max(0.15, 0.85 - k * 0.12)})`);
  }
  g.restore();
  // the capital barely trembles: tiny wiggle lines when the waves arrive
  if (u > 0.85) for (const s of [-1, 1]) p.stroke([[680 + s * 120, 1080], [680 + s * 130, 1110], [680 + s * 120, 1140], [680 + s * 130, 1170]], 5);
  if (st >= 1) { const v = clamp01(u); if (v > 0.05) arrow(p, 300, 620, 300 + (600 - 300) * v, 620 + (1060 - 620) * v, 46, "#3f6fb5", 7); }
};

/** card 2: the jar cut open: a heavy weight on a rope hangs inside (draws in with u) */
export const fxPendCard = (p: Pen, u: number) => {
  card(p);
  const cx = 450;
  // jar outline (half section): body, lid, foot; the far half of the inside shaded
  const body: P2[] = [];
  const prof: [number, number][] = [[200, 1180], [260, 1140], [300, 940], [330, 760], [300, 560], [240, 440], [250, 410]];
  for (const [r, y] of prof) body.push([cx - r, y]);
  for (const [r, y] of [...prof].reverse()) body.push([cx + r, y]);
  p.poly(body, "#f3e7cc", 10);
  const inner = body.map(([x, y]) => [cx + (x - cx) * 0.9, y + (y < 700 ? 8 : -8)] as P2);
  p.poly(inner, "#e2cfa6", 0);
  p.poly([[cx - 250, 410], [cx - 120, 330], [cx + 120, 330], [cx + 250, 410]], BRONZE, 9); // lid
  p.ell(cx, 312, 40, 30, BRONZE, 8);
  // dragons on the outside with their balls, toads below
  for (const s of [-1, 1]) {
    p.poly([[cx + s * 300, 560], [cx + s * 390, 620], [cx + s * 380, 680], [cx + s * 330, 650]], BRONZE, 8);
    p.ell(cx + s * 385, 700, 22, 22, "#c9934a", 6);
    p.ell(cx + s * 385, 1180, 70, 40, BRONZE, 8); p.ell(cx + s * 385, 1150, 30, 14, "#2a1a14", 5);
  }
  // the weight: rope from the lid down, a heavy bob (appears with u)
  const L = 520 * clamp01(u * 1.3);
  if (L > 4) p.stroke([[cx, 360], [cx, 360 + L]], 10, "#4a2e1c");
  if (u > 0.55) { const k = clamp01((u - 0.55) / 0.2); p.ell(cx, 360 + 520 + 40, 95 * k, 95 * k, "#3d4450", 10); sparkle(p, cx + 40, 860, 18 * k, "#ffffff"); }
  // little levers from the bob to each side (sketchy)
  if (u > 0.85) for (const s of [-1, 1]) p.stroke([[cx + s * 90, 920], [cx + s * 260, 720]], 8, "#6a4a2a");
};

/** card 3: standing on a bus. st 0 standing upright; st 1 the bus jerks forward (right), the passenger stays put and
 *  sways back; u = how far into the jerk */
export const fxBusCard = (p: Pen, st: number, u: number, sway: number) => {
  card(p);
  p.poly([[60, 1150], [840, 1150], [840, 1340], [60, 1340]], "#a8b0b8", 0); // road
  for (let x = 100; x < 840; x += 160) p.poly([[x - 60 * u, 1240], [x + 60 - 60 * u, 1240], [x + 60 - 60 * u, 1256], [x - 60 * u, 1256]], "#f4f1ea", 0);
  const bx = 80 + 100 * u;
  // the bus (side, cut open at the window line so we see inside)
  p.poly([[bx, 560], [bx + 560, 560], [bx + 620, 640], [bx + 620, 1110], [bx, 1110]], "#e8792e", 10);
  p.poly([[bx + 30, 600], [bx + 580, 600], [bx + 600, 640], [bx + 600, 1060], [bx + 30, 1060]], "#fbf3df", 6);
  p.stroke([[bx + 30, 760], [bx + 600, 760]], 5, "#c9a46a"); // hand rail
  for (const x of [bx + 130, bx + 490]) { p.ell(x, 1120, 70, 70, "#2b2730", 8); p.ell(x, 1120, 28, 28, "#c9ced6", 5); }
  // passenger: stick figure with a bean head, feet on the floor, leaning back by sway (radians)
  const fx = bx + 300, fy = 1055, a = -0.55 * sway, len = 330;
  const hipX = fx + Math.sin(a) * len * 0.45, hipY = fy - Math.cos(a) * len * 0.45;
  const nx = fx + Math.sin(a) * len, ny = fy - Math.cos(a) * len;
  p.stroke([[fx - 30, fy], [hipX, hipY], [fx + 30, fy]], 14);
  p.stroke([[hipX, hipY], [nx, ny]], 16, "#3f6fb5");
  p.stroke([[hipX, hipY], [nx, ny]], 4);
  p.stroke([[nx, ny + 20], [nx + 60 + 80 * sway, ny + 60], [nx + 120 + 60 * sway, ny + 20]], 9);
  p.ell(nx + Math.sin(a) * 60, ny - Math.cos(a) * 60, 52, 58, "#ffe2c2", 7);
  p.dot(nx + Math.sin(a) * 60 + 18, ny - Math.cos(a) * 60 - 6, 6); p.dot(nx + Math.sin(a) * 60 - 8, ny - Math.cos(a) * 60 - 6, 6);
  if (sway > 0.5) p.ell(nx + Math.sin(a) * 60 + 6, ny - Math.cos(a) * 60 + 22, 9, 12, "#5a1e28", 3);
  // the jerk: a big arrow forward over the bus, speed lines behind it
  if (st >= 1) {
    arrow(p, 260, 440, 260 + 380 * clamp01(u * 1.6), 440, 56, RED, 7);
    for (let k = 0; k < 3; k++) p.stroke([[bx - 40 - 60 * u, 700 + k * 120], [bx - 140 - 60 * u, 700 + k * 120]], 8);
  }
  void SKY;
};

/** card 4: the jar slides with the ground (right), the weight hangs still, so it swings relative to the jar and nudges
 *  one ball out (st 1 at "nudges"), which drops into the toad (u2) */
export const fxNudgeCard = (p: Pen, u: number, nudge: number, drop: number) => {
  card(p);
  p.poly([[60, 1210], [840, 1210], [840, 1340], [60, 1340]], "#c2a77a", 0); // ground
  const dx = 120 * Math.sin(Math.min(1, u) * Math.PI * 0.5) * (1 - 0.4 * nudge); // the jar shifts right with the ground
  const cx = 420 + dx, top = 380;
  for (let k = 0; k < 3; k++) p.stroke([[300 + dx - k * 30, 1260], [480 + dx - k * 30, 1260]], 6, "#8a6a4a");
  if (u > 0.05 && u < 1) arrow(p, 200, 1280, 200 + 200 * u, 1280, 30, "#3f6fb5", 5);
  const body: P2[] = [[cx - 200, 1200], [cx - 270, 1000], [cx - 300, 780], [cx - 250, 560], [cx - 200, 440], [cx + 200, 440], [cx + 250, 560], [cx + 300, 780], [cx + 270, 1000], [cx + 200, 1200]];
  p.poly(body, "#f3e7cc", 10);
  p.poly(body.map(([x, y]) => [cx + (x - cx) * 0.88, y] as P2), "#e2cfa6", 0);
  p.poly([[cx - 200, 440], [cx - 110, top], [cx + 110, top], [cx + 200, 440]], BRONZE, 9);
  // the weight stays where it was (x 420): hangs from the lid's pivot, so the rope leans
  const bobX = 420, bobY = 880;
  p.stroke([[cx, 420], [bobX, bobY]], 10, "#4a2e1c");
  p.ell(bobX, bobY + 30, 80, 80, "#3d4450", 10);
  // the lever on the left pushed by the bob, and the dragon + ball on the left side
  const lx = cx - 270;
  p.stroke([[bobX - 60, bobY + 20], [lx + 40, 660 - 30 * nudge]], 9, "#6a4a2a");
  p.poly([[cx - 300, 560], [cx - 390, 620], [cx - 380, 680], [cx - 330, 650]], BRONZE, 8);
  const by = 700 + (1150 - 700) * drop * drop, bxx = cx - 385 - 30 * nudge * (1 - drop);
  p.ell(cx - 385, 1180, 70, 40, BRONZE, 8); p.ell(cx - 385, 1150, 30, 14, "#2a1a14", 5);
  p.ell(bxx, by, 26, 26, "#f2c24e", 7);
  if (drop >= 1) { p.g.save(); p.g.translate(bxx - 250, by - 250); fxBurst(p, 0.4, "#fff3b0", 10, 30, 90); p.g.restore(); }
  void BRONZE_D; void fxPuff;
};
/** a yellow "?" bubble (a symbol, not a word) */
export const fxQuestion = (p: Pen, pop: number) => {
  p.ell(150, 150, 120 * pop, 120 * pop, "#ffd24a", 8);
  if (pop > 0.5) { const g = p.g; g.fillStyle = INK; g.font = `900 ${170 * pop}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 150, 160); }
};
export { fxBurst, fxPuff, INK };
