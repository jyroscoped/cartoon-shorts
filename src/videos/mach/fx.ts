// Effect drawings for "The Broom That Broke the Sound Barrier" (flat ink cards, no words or numerals): our own orange
// rocket plane in side view, speed lines, a sonic boom, thought bubbles (a bullet, a heart, a broom, "shh", a zipped
// mouth), dizzy stars, sweat, the broom and the saw, a riding horse, and the explainer cards (planes shaking near the
// speed of sound; the doctor who would ground him; the pushes racing ahead of a plane and piling up when it flies as
// fast as they go; the wave in front of a speedboat).
import { Pen, INK, bodyFront, Outfit, SKINS } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BLUE = "#3f6fb5", YEL = "#f2b630", SKYB = "#bcd8f2", ORANGE = "#f07d22", WATER = "#4f9fd8";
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

/** our orange rocket plane in side view (about 620 x 220 at k = 1, origin = its middle), nose to the right */
export const x1Icon = (p: Pen, x: number, y: number, k: number, flame = 0, col = ORANGE) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(k, k);
  if (flame > 0) for (const [dy, L] of [[-12, 1], [12, 0.85]] as const) p.poly([[-300, dy - 12], [-300 - 160 * L * flame, dy], [-300, dy + 12]], "#ffd060", 5);
  p.poly([[-250, -10], [-290, -95], [-240, -95], [-190, -14]], col, 7);                     // fin
  p.poly([[-300, -22], [-150, -44], [120, -44], [250, -18], [310, 0], [250, 18], [120, 40], [-150, 40], [-300, 22]], col, 8); // bullet body
  p.poly([[160, -40], [215, -28], [205, -10], [150, -18]], "#2c3446", 5);                     // the little windows
  p.poly([[-60, 16], [60, 12], [40, 60], [-80, 64]], col, 7);                                  // straight wing (seen edge-on, a little below)
  p.poly([[-260, 8], [-200, 6], [-210, 30], [-270, 32]], col, 6);                              // tailplane
  for (const xx of [-120, 0, 120]) p.line([[xx, -42], [xx, 38]], "rgba(120,50,10,0.35)", 4, false);
  g.restore();
};
/** a big silver bomber in side view (about 760 x 260 at k = 1), nose right; the orange plane hangs under it if `x1` */
const bomberIcon = (p: Pen, x: number, y: number, k: number, x1: boolean) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(k, k);
  const S = "#c9ced6";
  p.poly([[-330, -20], [-360, -150], [-300, -150], [-260, -24]], S, 7);
  p.poly([[-370, -24], [300, -40], [370, 0], [300, 36], [-370, 20]], S, 8);
  p.ell(330, -2, 46, 36, "#9fc2dc", 6);
  p.poly([[-80, 6], [120, 4], [80, 50], [-120, 52]], S, 7);
  for (const xx of [-40, 70]) p.ell(xx, 40, 22, 14, "#8a909a", 5);
  if (x1) x1Icon(p, 30, 110, 0.55);
  g.restore();
};

// ---------------- small world fx ----------------
/** speed streaks (600 x 200), ph shifts them */
export const fxSpeed = (p: Pen, ph = 0) => {
  for (let k = 0; k < 5; k++) { const o = ((ph * 600 + k * 137) % 200); p.line([[20 + o, 20 + 40 * k], [420 + o, 20 + 40 * k]], "rgba(255,255,255,0.75)", 7, false); }
};
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** the sonic boom (500 x 500): a jagged yellow star and rings spreading out, u = age 0..1 */
export const fxBoom = (p: Pen, u: number) => {
  const pop = clamp01(u * 4), fade = 1 - clamp01((u - 0.5) * 2);
  for (let i = 0; i < 3; i++) { const r = 60 + 190 * clamp01(u * 1.4 - i * 0.18); if (r > 62) p.arc(250, 250, r, r * 0.92, 0, 360, 12 - i * 3, `rgba(255,255,255,${0.9 * fade})`); }
  popIn(p, pop * (0.6 + 0.4 * fade), 250, 250, () => {
    const pts: P2[] = [];
    for (let k = 0; k < 16; k++) { const rr = k % 2 ? 70 : 150, a = (k / 16) * TAU; pts.push([250 + rr * Math.cos(a), 250 + rr * Math.sin(a)]); }
    p.poly(pts, YEL, 9);
    p.poly(pts.map(([px, py]) => [250 + (px - 250) * 0.55, 250 + (py - 250) * 0.55] as P2), "#fff3b0", 0);
  });
};
/** sweat drop (200 x 200) */
export const fxSweat = (p: Pen) => { p.poly([[100, 30], [130, 110], [100, 140], [70, 110]], "#bfe3f5", 6); };
/** dizzy stars circling (400 x 200), ph turns them */
export const fxDizzy = (p: Pen, ph: number) => {
  for (let k = 0; k < 4; k++) { const a = ph * TAU + (k * TAU) / 4; sparkle(p, 200 + 150 * Math.cos(a), 100 + 50 * Math.sin(a), 34, k % 2 ? YEL : "#fff3b0"); }
};
/** pain lines either side of a sore spot (300 x 200), ph wobbles them */
export const fxOuch = (p: Pen, ph: number) => {
  const o = 6 * Math.sin(ph * TAU);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.line([[150 + s * (40 + k * 26) + o, 60 + k * 40], [150 + s * (80 + k * 26) + o, 40 + k * 40]], RED, 9, false);
};
/** the cut-off broom handle (400 x 100): a wooden stick with the sawn end pale */
export const fxStick = (p: Pen) => {
  p.poly([[20, 38], [370, 34], [372, 62], [20, 66]], "#c08a5a", 6);
  p.ell(372, 48, 8, 14, "#f2d9a8", 5);
  for (const x of [80, 170, 260]) p.line([[x, 42], [x + 40, 40]], "rgba(90,55,30,0.5)", 4, false);
};
/** the broom (300 x 900): a long handle and a straw brush; cut 0..1 = the saw has gone through (the handle top part
 *  separates and tips), sawPh moves the saw */
export const fxBroom = (p: Pen, cut: number, sawPh: number, saw: boolean) => {
  const g = p.g, split = 300; // the cut at y = 300 from the top
  // the brush and the lower handle
  p.poly([[138, split], [162, split], [164, 640], [136, 640]], "#c08a5a", 6);
  p.poly([[120, 630], [180, 630], [230, 860], [70, 860]], "#e8c460", 8);
  for (let k = 0; k < 7; k++) p.line([[100 + k * 18, 680], [84 + k * 22, 850]], "rgba(150,110,40,0.6)", 4, false);
  p.poly([[116, 640], [184, 640], [186, 668], [114, 668]], RED, 5);
  // the top handle, tipping away once cut
  g.save(); g.translate(150, split); g.rotate(-0.5 * cut); g.translate(-12 * cut, -30 * cut);
  p.poly([[-12, -270], [12, -270], [12, 0], [-12, 0]], "#c08a5a", 6);
  g.restore();
  if (cut > 0) p.ell(150, split, 14, 7, "#f2d9a8", 4);
  if (saw) {
    // the saw across the handle at the cut, moving to and fro
    const o = 40 * Math.sin(sawPh * TAU);
    g.save(); g.translate(150 + o, split - 6); g.rotate(-0.12);
    p.poly([[-20, -26], [150, -30], [150, 14], [-20, 4]], "#c9ced6", 6);
    for (let k = 0; k < 9; k++) p.poly([[-14 + k * 18, 4], [-5 + k * 18, 18], [4 + k * 18, 4]], "#c9ced6", 3);
    p.poly([[150, -40], [230, -44], [230, 24], [150, 24]], "#8a4a2a", 7);
    p.ell(195, -10, 18, 12, PAPER, 4);
    g.restore();
  }
};
/** a thought / speech bubble (500 x 420) with a little picture in it, popping in */
export type Say = "bullet" | "heart" | "broom" | "shh" | "zip" | "plane" | "doctor";
export const fxSay = (p: Pen, pop: number, kind: Say) => popIn(p, pop, 250, 380, () => {
  p.ell(250, 190, 210, 160, "#ffffff", 9);
  p.poly([[190, 330], [150, 410], [260, 340]], "#ffffff", 0);
  p.line([[190, 336], [150, 410], [262, 344]], INK, 9, false);
  const cx = 250, cy = 190;
  switch (kind) {
    case "bullet": {
      p.poly([[cx - 150, cy - 40], [cx + 60, cy - 40], [cx + 150, cy], [cx + 60, cy + 40], [cx - 150, cy + 40]], "#e0aa48", 8);
      p.poly([[cx - 160, cy - 46], [cx - 110, cy - 46], [cx - 110, cy + 46], [cx - 160, cy + 46]], "#b8862e", 7);
      p.line([[cx - 60, cy - 30], [cx + 50, cy - 30]], "rgba(255,255,255,0.7)", 8, false);
      break;
    }
    case "heart": {
      const pts: P2[] = [];
      for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; pts.push([cx + 7 * 16 * Math.sin(a) ** 3, cy - 7 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 10]); }
      p.poly(pts, RED, 9);
      p.ell(cx - 50, cy - 40, 20, 12, "rgba(255,255,255,0.7)", 0, 0, 360, -0.6);
      break;
    }
    case "broom": {
      p.poly([[cx - 160, cy - 12], [cx + 40, cy - 12], [cx + 40, cy + 12], [cx - 160, cy + 12]], "#c08a5a", 6);
      p.poly([[cx + 30, cy - 30], [cx + 170, cy - 70], [cx + 170, cy + 70], [cx + 30, cy + 30]], "#e8c460", 8);
      break;
    }
    case "shh": {
      p.ell(cx, cy + 40, 70, 26, "#e07a6a", 7);
      p.poly([[cx - 14, cy - 110], [cx + 14, cy - 110], [cx + 16, cy + 70], [cx - 16, cy + 70]], "#f5c9a0", 7);
      break;
    }
    case "zip": {
      p.poly([[cx - 130, cy - 30], [cx + 130, cy - 30], [cx + 130, cy + 30], [cx - 130, cy + 30]], "#e07a6a", 8);
      p.line([[cx - 120, cy], [cx + 120, cy]], INK, 6, false);
      for (let k = 0; k < 13; k++) p.line([[cx - 116 + k * 19, cy - 12], [cx - 116 + k * 19, cy + 12]], INK, 5, false);
      p.poly([[cx + 110, cy - 10], [cx + 160, cy - 30], [cx + 170, cy + 30], [cx + 120, cy + 20]], "#c9ced6", 6);
      break;
    }
    case "plane": { x1Icon(p, cx + 10, cy, 0.55); break; }
    case "doctor": {
      p.ell(cx, cy, 90, 90, "#ffffff", 9);
      p.poly([[cx - 22, cy - 70], [cx + 22, cy - 70], [cx + 22, cy + 70], [cx - 22, cy + 70]], RED, 0);
      p.poly([[cx - 70, cy - 22], [cx + 70, cy - 22], [cx + 70, cy + 22], [cx - 70, cy + 22]], RED, 0);
      break;
    }
  }
});

// ---------------- the riding horse ----------------
export const COATS: [string, string][] = [["#a0603a", "#3a2620"], ["#e8dcc0", "#c9b48a"], ["#4a3a3e", "#1d1b22"], ["#c98a4a", "#8a4a22"]];
const shadeHex = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = ((n >> 16) & 255) * k, gg = ((n >> 8) & 255) * k, b = (n & 255) * k;
  return "#" + [r, gg, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
};
/** a saddled riding horse seen from the side (nose to the right), in the 600 x 1000 body canvas (hooves at y 975), drawn
 *  for a card scaled x2.0. ph = the walk phase; rear 0..1 = up on its hind legs (startled) */
export const horse = (p: Pen, ph: number, rear: number, seed: number, rider?: () => void) => {
  const g = p.g, [COAT, MANE] = COATS[seed % COATS.length], HOOF = "#2b2328", TACK = "#4a2e22";
  g.save();
  g.translate(160, 975); g.rotate(-0.55 * rear); g.translate(-160, -975);
  const step = Math.sin(ph * TAU) * (1 - rear);
  const leg = (hx: number, hy: number, fx: number, lift: number, col: string) => {
    const kx = (hx + fx) / 2 + (fx > hx ? -12 : 12), ky = (hy + 968) / 2 - lift * 0.5;
    p.line([[hx, hy], [kx, ky], [fx, 962 - lift]], col, 30);
    p.ell(fx, 966 - lift, 18, 10, HOOF, 4);
  };
  const far = shadeHex(COAT, 0.8);
  leg(200, 720, 170 + 30 * step, 0, far); leg(420, 720, 430 - 30 * step + 40 * rear, 60 * rear, far);
  p.line([[112, 650], [78, 720 + 10 * Math.sin(ph * TAU)], [70, 820]], MANE, 28);
  p.ell(290, 680, 180, 86, COAT, 7);
  p.ell(150, 650, 74, 70, COAT, 0);
  const hx = 545 - 30 * rear, hy = 520 - 40 * rear, ha = 0.2 - 0.7 * rear;
  p.poly([[380, 610], [430, 590], [hx - 30, hy - 40], [hx + 10, hy + 10], [hx - 40, hy + 50], [460, 720], [400, 720]], COAT, 7);
  g.save(); g.translate(hx, hy); g.rotate(ha);
  p.poly([[-50, -40], [70, -10], [95, 20], [80, 48], [-20, 42], [-60, 10]], COAT, 7);
  p.ell(78, 30, 18, 12, shadeHex(COAT, 0.75), 0); p.dot(84, 28, 5);
  if (rear > 0.3) { p.ell(8, -6, 10, 11, "#ffffff", 4); p.dot(12, -10, 5); } else { p.dot(6, -6, 6); p.arc(6, -10, 12, 8, 210, 330, 4, INK); }
  p.poly([[-36, -34], [-30, -86], [-12, -38]], COAT, 5);
  p.line([[-30, -30], [-25, 40], [60, 40]], TACK, 7, false);
  g.restore();
  p.line([[hx - 20, hy - 40], [440, 580], [390, 610]], MANE, 22, false);
  // the saddle and its blanket, the reins
  p.poly([[220, 590], [360, 590], [370, 650], [210, 650]], "#c8323a", 6);
  p.poly([[240, 560], [350, 566], [345, 600], [236, 600]], TACK, 6);
  p.line([[360, 590], [hx - 20, hy + 30]], TACK, 6, false);
  p.line([[300, 600], [300, 700]], TACK, 5, false); p.ell(300, 706, 14, 8, "#c9ced6", 4);
  if (rider) rider();
  leg(225, 720, 250 - 30 * step, 0, COAT); leg(440, 724, 460 + 30 * step + 40 * rear, 80 * rear, COAT);
  g.restore();
};

// ---------------- the explainer cards (900 x 1400) ----------------
/** line 3: near the speed of sound a plane rattles (shake lines, a wobbling needle on a dial), its pilot sweating; the
 *  air ahead bunches into a wall of arcs. u: 0..1, t: seconds */
export const fxShakeCard = (p: Pen, u: number, t: number) => {
  card(p, "#d8e8f4");
  const sh = 14 * clamp01(u * 2) * Math.sin(t * 40), sh2 = 10 * clamp01(u * 2) * Math.cos(t * 33);
  // the bunched air ahead (right): stacked arcs closing up
  for (let i = 0; i < 6; i++) { const x = 760 - i * (26 - 12 * u); p.arc(x, 520, 60, 260, -60, 60, 12, `rgba(70,130,215,${0.85 - i * 0.12})`); }
  x1Icon(p, 380 + sh, 520 + sh2, 0.95, 0.6, "#c9ced6");
  for (const [x, y] of [[180, 380], [600, 380], [200, 660], [560, 680]] as const) {
    p.line([[x - 30 + sh, y], [x - 10 + sh, y - 30]], INK, 8, false); p.line([[x + 10 + sh, y], [x + 30 + sh, y - 30]], INK, 8, false);
  }
  // the dial: the needle swinging wildly
  const cx = 450, cy = 1000, R = 170;
  p.ell(cx, cy, R + 18, R + 18, "#2e333c", 10);
  p.ell(cx, cy, R, R, "#f6f2e6", 6);
  p.arc(cx, cy, R - 30, R - 30, 300, 360, 26, RED);
  for (let k = 0; k <= 8; k++) { const a = (Math.PI * 0.75) + (k / 8) * Math.PI * 1.5; p.line([[cx + Math.cos(a) * (R - 30), cy + Math.sin(a) * (R - 30)], [cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8)]], INK, 7, false); }
  const na = Math.PI * 0.75 + Math.PI * 1.5 * (0.55 + 0.35 * u) + 0.35 * u * Math.sin(t * 23);
  p.line([[cx, cy], [cx + Math.cos(na) * (R - 26), cy + Math.sin(na) * (R - 26)]], RED, 14, false);
  p.ell(cx, cy, 20, 20, INK, 0);
};
/** line 11: the doctor (white coat, a red cross on his bag) stern beside a pilot's helmet, and the plane flying off with
 *  someone else in it (a big arrow); u 0..1 */
export const fxDoctorCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2e4d4");
  const DOC: Outfit = { jacket: "#f6f6f2", pants: "#4a4e5a", boots: "#2b2730", hat: "hair", hair: "#8a8a8a", specs: true, moustache: "#8a8a8a", skin: SKINS[1], buttons: "#c9ced6" };
  const g = p.g;
  g.save(); g.translate(60, 300); g.scale(0.62, 0.62);
  bodyFront(p, DOC, { mode: "stand", expr: "stern", look: 1, blink: 0, seed: 3, wave: u > 0.3 ? 0.4 + 0.3 * Math.sin(t * 10) : undefined });
  g.restore();
  // his bag
  p.poly([[110, 860], [300, 860], [310, 990], [100, 990]], "#5a3b2a", 8);
  p.poly([[180, 890], [220, 890], [220, 960], [180, 960]], "#ffffff", 0); p.poly([[165, 910], [235, 910], [235, 940], [165, 940]], "#ffffff", 0);
  p.poly([[192, 893], [208, 893], [208, 957], [192, 957]], RED, 0); p.poly([[168, 917], [232, 917], [232, 933], [168, 933]], RED, 0);
  // the plane leaving (top right) and a big red cross over the pilot's empty chair (bottom right)
  const k = clamp01((u - 0.35) / 0.4);
  x1Icon(p, 560 + 220 * k, 300 - 60 * k, 0.5, k);
  if (k > 0) arrow(p, 470, 420, 560 + 150 * k, 360 - 40 * k, 40, YEL, 6);
  p.poly([[540, 820], [760, 820], [740, 900], [560, 900]], "#7a4a2a", 7);
  p.poly([[560, 900], [580, 1100], [600, 1100], [590, 900]], INK, 0);
  p.poly([[720, 900], [740, 1100], [720, 1100], [710, 900]], INK, 0);
  p.poly([[560, 640], [740, 640], [760, 820], [540, 820]], "#7a4a2a", 7);
  if (u > 0.2) popIn(p, clamp01((u - 0.2) * 6), 650, 820, () => {
    p.line([[540, 680], [760, 960]], RED, 36); p.line([[760, 680], [540, 960]], RED, 36);
  });
};
/** lines 16-18: the plane flies right; every push of air races out from its nose as a ring at the speed of sound.
 *  speed 0..1 of the speed of sound: slow, the rings run ahead; at 1 they pile up into one front at the nose.
 *  u: 0..1 over the shot; t seconds */
export const fxWaveCard = (p: Pen, u: number, t: number) => {
  card(p, "#d8e8f4");
  const v = u < 0.55 ? 0.45 : 0.45 + 0.55 * clamp01((u - 0.55) / 0.3); // as a fraction of the ring speed
  const cy = 640, c = 300; // ring speed in px per second
  const X = (tt: number) => 150 + c * v * (tt % 4.0) * 0.9;
  const now = t % 4.0, px = X(now);
  // rings emitted every 0.25 s from where the nose was
  for (let k = 0; k < 16; k++) {
    const te = now - k * 0.25; if (te < 0) break;
    const ex = 150 + c * v * te * 0.9 + 70, r = c * (now - te) * 0.9;
    if (r < 4) continue;
    p.arc(ex, cy, r, r, 0, 360, 9, `rgba(63,111,181,${Math.max(0.15, 0.85 - k * 0.05)})`);
  }
  x1Icon(p, px, cy, 0.42, 1);
  // when the rings pile up: a bold front line at the nose
  if (v > 0.9) { const k = clamp01((v - 0.9) * 10); p.line([[px + 82, cy - 330 * k], [px + 82, cy + 330 * k]], `rgba(214,50,58,${k})`, 18, false); }
};
/** line 19: a speedboat from above, racing right, its bow wave a V spreading behind; u 0..1, t seconds */
export const fxBoatCard = (p: Pen, u: number, t: number) => {
  card(p, WATER);
  for (let i = 0; i < 18; i++) { const y = 120 + i * 66, o = ((t * 120 + i * 53) % 200); p.line([[80 + o, y], [140 + o, y + 6]], "rgba(255,255,255,0.35)", 6, false); }
  const bx = 600, by = 700, spread = 0.5 + 0.3 * clamp01(u * 2);
  // the V wave from the bow, thick and white, foamy at its edge
  for (const s of [-1, 1]) {
    const pts: P2[] = [];
    for (let k = 0; k <= 12; k++) { const x = bx + 120 - k * 50, y = by + s * (k * 50 * spread) + 8 * Math.sin(t * 6 + k); pts.push([x, y]); }
    p.line(pts, "#ffffff", 34, false);
    p.line(pts.map(([x, y]) => [x - 20, y + s * 26] as P2), "rgba(255,255,255,0.5)", 16, false);
  }
  // the boat: a red hull pointing right, a windscreen, the driver's head
  p.poly([[bx - 170, by - 60], [bx + 90, by - 60], [bx + 170, by], [bx + 90, by + 60], [bx - 170, by + 60]], RED, 9);
  p.poly([[bx - 20, by - 46], [bx + 30, by - 46], [bx + 30, by + 46], [bx - 20, by + 46]], SKYB, 6);
  p.ell(bx - 70, by, 30, 30, "#5a3b2a", 6);
  // the wake behind
  for (let k = 0; k < 6; k++) { const x = bx - 200 - k * 60; p.ell(x, by + 6 * Math.sin(t * 8 + k), 30 + 6 * k, 22 + 4 * k, "rgba(255,255,255,0.6)", 0); }
  // the plane above, the same V behind its nose
  x1Icon(p, 450, 260, 0.45, 1);
  for (const s of [-1, 1]) p.line([[600, 260], [370, 260 + s * 140]], "rgba(255,255,255,0.9)", 12, false);
};
export { bomberIcon, BLUE };
