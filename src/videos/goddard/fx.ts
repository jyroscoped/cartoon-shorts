// 2D effect drawings of "The Apology That Took 49 Years": newspapers (bars for text, a picture, never a word), thought and
// speech bubbles with pictures in them, pop-in icons, the space helmets, and the two explainer cards (a rocket does not
// push on the air; it throws hot gas one way and is shoved the other).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const RED = "#d6323a", BRASS = "#e8b04a", BLUE = "#3f6fb5", SKYB = "#8cc4ea", NIGHT = "#22305c", FIRE = "#ff8a2a", GREY = "#a9b6c4";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const hsh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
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
const cross = (p: Pen, x: number, y: number, r: number, w = 22) => { p.line([[x - r, y - r], [x + r, y + r]], RED, w); p.line([[x + r, y - r], [x - r, y + r]], RED, w); };
const tick = (p: Pen, x: number, y: number, r: number, w = 22) => p.line([[x - r, y], [x - r * 0.3, y + r * 0.75], [x + r, y - r * 0.8]], "#3fae5a", w);
/** a cheerful storybook rocket, centre (x, y), height about 200 k, leaning by a (rad, clockwise) */
const rocketIcon = (p: Pen, x: number, y: number, k: number, a = 0, flame = 0, body = "#f4f1ea") => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k);
  if (flame > 0) { p.poly([[-26, 78], [26, 78], [0, 78 + 80 * flame]], FIRE, 6); p.poly([[-12, 80], [12, 80], [0, 80 + 42 * flame]], "#ffe27a", 0); }
  for (const s of [-1, 1]) p.poly([[s * 34, 20], [s * 72, 92], [s * 30, 70]], RED, 7);
  p.poly([[0, -112], [26, -74], [38, -20], [38, 50], [28, 80], [-28, 80], [-38, 50], [-38, -20], [-26, -74]], body, 8);
  p.poly([[0, -112], [26, -74], [30, -56], [-30, -56], [-26, -74]], RED, 6);
  p.ell(0, -14, 17, 17, SKYB, 6);
  g.restore();
};
const moonIcon = (p: Pen, x: number, y: number, r: number) => {
  p.ell(x, y, r, r, "#e8e4d6", Math.max(5, r * 0.09));
  for (const [dx, dy, q] of [[-0.35, -0.25, 0.22], [0.3, 0.1, 0.28], [-0.1, 0.5, 0.17], [0.35, -0.5, 0.13]] as const) p.ell(x + dx * r, y + dy * r, q * r, q * r * 0.9, "#c4bfb2", 0);
};

// ---------------- newspapers (400 x 500): grey bars for the text, a picture, no letters ----------------
/** pic: "joke" (a rocket on its way to the Moon), "right" (the same rocket with a big tick) */
export const fxPaper = (p: Pen, pic: "joke" | "right") => {
  p.poly([[18, 22], [382, 14], [388, 480], [12, 486]], "#f6f0de", 9);
  p.poly([[46, 42], [354, 36], [355, 78], [46, 84]], "#3a3444", 0);
  p.poly([[46, 96], [354, 91], [354, 99], [46, 104]], "#8f887c", 0);
  for (let c = 0; c < 3; c++) for (let k = 0; k < 14; k++) { if (c < 2 && k < 8) continue; const y = 118 + k * 25; p.poly([[46 + c * 106, y], [46 + c * 106 + (k % 5 === 4 ? 60 : 92), y - 1], [46 + c * 106 + (k % 5 === 4 ? 60 : 92), y + 9], [46 + c * 106, y + 10]], "#b7b0a2", 0); }
  p.poly([[46, 118], [244, 115], [244, 300], [46, 303]], NIGHT, 6);
  moonIcon(p, 198, 160, 30); rocketIcon(p, 118, 226, 0.56, 0.75, 0.7);
  if (pic === "right") tick(p, 290, 420, 44, 20);
  for (const [x, y] of [[22, 285], [380, 278]] as const) p.ell(x, y, 17, 17, INK, 0); // the hands
};
// ---------------- bubbles ----------------
/** a thought / speech bubble (500 x 420), popping in, with a picture: "moon", "mars", "noair", "nospace", "school", "right", "sorry" */
export const fxSay = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 120, 380, () => {
  const sp = kind !== "sorry" && kind !== "noair";
  p.ell(110, 382, 17, 15, "#ffffff", 6); p.ell(150, 342, 26, 22, "#ffffff", 6);
  p.ell(270, 180, 222, 152, sp ? NIGHT : "#eaf4fc", 10); p.ell(270, 180, 222, 152, null, 10);
  if (sp) for (const [x, y, r] of [[120, 130, 12], [420, 110, 14], [390, 250, 10], [160, 250, 9], [300, 70, 9]] as const) sparkle(p, x, y, r + 2 * Math.sin(t * 6 + x), "#fff3b0");
  if (kind === "moon") { moonIcon(p, 372, 128, 52); const u = (t * 0.5) % 1; rocketIcon(p, 160 + 140 * u, 250 - 88 * u, 0.62, 1.0, 0.8 + 0.2 * Math.sin(t * 30)); }
  else if (kind === "mars") { p.ell(370, 130, 50, 50, "#d8683c", 8); p.ell(352, 118, 14, 9, "#b04a2a", 0); p.ell(388, 146, 17, 9, "#b04a2a", 0); rocketIcon(p, 210, 215, 0.68, 1.0, 0.8 + 0.2 * Math.sin(t * 30)); }
  else if (kind === "nospace") { rocketIcon(p, 270, 185, 0.95, 0.2); cross(p, 270, 180, 92, 20); }
  else if (kind === "noair") { // a rocket pushing at nothing: puffs of air under it fade out
    rocketIcon(p, 270, 130, 0.72, 0, 0.5); for (let k = 0; k < 3; k++) { const x = 185 + k * 85; p.ell(x, 268, 34, 20, "#ffffff", 6); p.ell(x + 18, 258, 22, 15, "#ffffff", 0); } cross(p, 270, 264, 40, 16);
  } else if (kind === "right") { rocketIcon(p, 225, 185, 0.85, 0.45, 0.7 + 0.3 * Math.sin(t * 30)); tick(p, 370, 190, 52, 22); }
  else { p.poly([[190, 90], [350, 84], [354, 280], [186, 286]], "#f6f0de", 7); p.poly([[206, 106], [334, 102], [334, 124], [206, 128]], "#3a3444", 0); rocketIcon(p, 244, 190, 0.42, 0.5, 0.6); tick(p, 312, 200, 24, 12); for (let k = 0; k < 2; k++) p.poly([[206, 248 + k * 16], [334, 246 + k * 16], [334, 252 + k * 16], [206, 254 + k * 16]], "#b7b0a2", 0); }
});
// ---------------- pop-in icons (400 x 400) ----------------
/** a dripping tap on a bent pipe */
export const fxTap = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 185, 185, "#eaf4fc", 10);
  p.line([[60, 190], [215, 190], [232, 200], [232, 248]], GREY, 44); p.line([[70, 180], [210, 180]], "#e4ecf2", 8, false);
  p.poly([[206, 240], [258, 240], [264, 264], [200, 264]], GREY, 7);
  p.line([[160, 168], [160, 116]], BRASS, 16); p.line([[112, 108], [208, 108]], RED, 24); p.ell(160, 108, 17, 17, BRASS, 6);
  const u = (t * 1.3) % 1; p.poly([[232, 276 + 66 * u], [247, 306 + 66 * u], [232, 320 + 66 * u], [217, 306 + 66 * u]], "#4f9fd8", 5);
});
/** a stopwatch whose hand sweeps a little over half way and stops (2.5 of 5 marks) */
export const fxWatch = (p: Pen, pop: number, u: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[182, 22], [218, 22], [218, 66], [182, 66]], BRASS, 8); p.line([[306, 88], [330, 64]], BRASS, 18);
  p.ell(200, 216, 152, 152, BRASS, 10); p.ell(200, 216, 122, 122, "#fffaf0", 7);
  const a1 = -Math.PI / 2 + Math.PI * clamp01(u), pts: P2[] = [[200, 216]]; for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + ((a1 + Math.PI / 2) * k) / 16; pts.push([200 + 104 * Math.cos(a), 216 + 104 * Math.sin(a)]); }
  if (u > 0.02) p.poly(pts, "#f6b9a0", 0);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU - Math.PI / 2; p.line([[200 + 92 * Math.cos(a), 216 + 92 * Math.sin(a)], [200 + 110 * Math.cos(a), 216 + 110 * Math.sin(a)]], INK, k % 2 ? 5 : 9, false); }
  p.line([[200, 216], [200 + 92 * Math.cos(a1), 216 + 92 * Math.sin(a1)]], RED, 12); p.ell(200, 216, 13, 13, INK, 0);
});
/** the sweat drop of somebody in trouble (200 x 260) */
export const fxDrop = (p: Pen, pop: number) => popIn(p, pop, 100, 130, () => { p.poly([[100, 24], [146, 130], [138, 182], [100, 206], [62, 182], [54, 130]], "#7cc2ee", 9); p.ell(82, 150, 10, 22, "#e4f4ff", 0); });
/** laugh lines (300 x 200): three short strokes */
export const fxHa = (p: Pen, u: number) => { for (let k = 0; k < 3; k++) { const a = -2.2 + k * 0.62, r0 = 60 + 20 * u, r1 = 100 + 30 * u; p.line([[150 + r0 * Math.cos(a), 170 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 170 + r1 * Math.sin(a)]], "#fff3b0", 14); } };

// ---------------- space helmets (400 x 400): a clear bowl with a white collar ----------------
export const fxHelmet = (p: Pen) => {
  p.ell(200, 190, 168, 166, "rgba(200,228,255,0.07)", 0);
  p.ell(200, 190, 168, 166, null, 20); p.arc(200, 190, 160, 158, 0, 360, 10, "#eef2f6");
  p.arc(200, 190, 126, 124, 200, 250, 13, "rgba(255,255,255,0.92)"); p.arc(200, 190, 126, 124, 262, 272, 13, "rgba(255,255,255,0.92)");
  p.poly([[96, 322], [304, 322], [322, 362], [78, 362]], "#e4e8ee", 9);
};
/** the front of a space suit (300 x 300): a chest pack with two buttons */
export const fxPack = (p: Pen) => {
  p.poly([[70, 60], [230, 60], [236, 220], [64, 220]], "#c8d2dc", 9);
  p.ell(112, 110, 17, 17, RED, 6); p.ell(160, 110, 17, 17, BLUE, 6); p.poly([[94, 150], [206, 150], [206, 190], [94, 190]], "#6a7888", 6);
};

// ---------------- the explainer cards (900 x 1400) ----------------
/** the cut-open rocket: a white hull, its red-hot chamber with the bell at the bottom; base of the bell at (x, y) */
const cutRocket = (p: Pen, x: number, y: number, hot: number, t: number, spill: number) => {
  for (const s of [-1, 1]) p.poly([[x + s * 120, y - 250], [x + s * 225, y - 20], [x + s * 112, y - 80]], RED, 11);
  p.poly([[x, y - 830], [x + 70, y - 720], [x + 124, y - 560], [x + 132, y - 400], [x + 132, y - 130], [x - 132, y - 130], [x - 132, y - 400], [x - 124, y - 560], [x - 70, y - 720]], "#f6f3ec", 13);
  p.poly([[x, y - 830], [x + 70, y - 720], [x + 94, y - 650], [x - 94, y - 650], [x - 70, y - 720]], RED, 10);
  p.ell(x, y - 560, 44, 44, SKYB, 9);
  // chamber + bell as one cut-away shape
  const ch: P2[] = [[x - 84, y - 440], [x + 84, y - 440], [x + 96, y - 400], [x + 96, y - 240], [x + 40, y - 168], [x + 108, y], [x - 108, y], [x - 40, y - 168], [x - 96, y - 240], [x - 96, y - 400]];
  p.poly(ch, hot > 0 ? "#ffb23e" : "#5a6474", 13);
  if (hot > 0) {
    p.ell(x, y - 330, 70, 66, "#ffe27a", 0);
    for (let k = 0; k < 13; k++) { const a = hsh(k, 1) * TAU + t * (2 + hsh(k, 4) * 2), r = 24 + 36 * hsh(k, 2); p.ell(x + r * Math.cos(a), y - 325 + r * 1.2 * Math.sin(a), 13, 13, RED, 5); }
    const n = 22;
    for (let k = 0; k < n; k++) { const ph = (t * 1.5 + k / n) % 1, d = ph * spill, w = 30 + 150 * ph; if (d > spill - 6) continue; p.ell(x + (hsh(k, 7) - 0.5) * w * 1.4, y - 150 + d, 15 + 15 * ph, 15 + 13 * ph, k % 3 === 0 ? "#ffe27a" : k % 3 === 1 ? FIRE : RED, 5); }
  }
};
/** lines 13-17: u = card time from its start (s). Phase 1 (u < k1): little blue balls of air drift under the rocket; an arrow
 *  pushes at them and is crossed out, and they blow away. Phase 2: the chamber lights, hot gas balls pour out of the back
 *  (arrow down), then the big arrow up and the whole rocket climbs. */
export const fxRocketCard = (p: Pen, phase: 1 | 2, u: number, t: number, marks: { a: number; b: number; c: number }) => {
  const g = p.g;
  p.poly([[26, 26], [874, 22], [878, 1374], [22, 1378]], phase === 1 ? "#bfe2f6" : "#d6ecf6", 13);
  g.save(); g.beginPath(); g.rect(40, 38, 822, 1324); g.clip();
  if (phase === 1) {
    for (const [x, y, k] of [[180, 300, 1], [740, 480, 0.8], [130, 800, 0.7]] as const) for (const [dx, dy, r] of [[-60, 0, 46], [0, -24, 62], [64, 0, 48]] as const) p.ell(x + dx * k + 8 * Math.sin(t + y), y + dy * k, r * k, r * k * 0.78, "#f6fbff", 0);
    const no = clamp01((u - marks.a) / 0.22), bob = 5 * Math.sin(t * 5);
    cutRocket(p, 450, 980 + bob, 0, t, 0);
    for (let k = 0; k < 34; k++) { // the air
      const gone = ease((u - marks.b - 0.35) * 1.5), x = 130 + (k % 9) * 82 + 14 * Math.sin(t * 2.4 + k), y = 1080 + Math.floor(k / 9) * 70 + 12 * Math.cos(t * 2 + k * 1.7), s = x < 450 ? -1 : 1;
      p.ell(x + s * gone * 620, y + gone * 60 * Math.sin(k), 17, 17, "#7fb4e6", 6);
    }
    if (no > 0.02) { popIn(p, no, 450, 1140, () => { arrow(p, 450, 1010, 450, 1250, 74, BLUE, 10); }); }
    const x2 = clamp01((u - marks.a - 0.25) / 0.2); if (x2 > 0.02) popIn(p, x2, 450, 1130, () => cross(p, 450, 1130, 118, 40));
  } else {
    const shove = ease((u - marks.c) / 0.9), hot = u > marks.a ? 1 : 0, y0 = 1000 - 130 * shove;
    for (let k = 0; k < 7; k++) { const x = 110 + k * 118, yy = (200 + k * 331 + shove * 900 * clamp01(u - marks.c)) % 1330; if (shove > 0.05 && Math.abs(x - 450) > 180) p.line([[x, yy], [x, yy + 120]], "rgba(255,255,255,0.9)", 14, false); }
    cutRocket(p, 450, y0, hot, t, 120 + 460 * ease((u - marks.a) / 0.5));
    const dn = clamp01((u - marks.b) / 0.2); if (dn > 0.02) popIn(p, dn, 735, 1130, () => arrow(p, 735, 990, 735, 1270, 70, FIRE, 10));
    const up = clamp01((u - marks.c) / 0.2); if (up > 0.02) popIn(p, up, 735, 560, () => arrow(p, 735, 720 - 20 * Math.sin(t * 7), 735, 330 - 20 * Math.sin(t * 7), 92, "#3fae5a", 11));
  }
  g.restore();
  p.poly([[26, 26], [874, 22], [878, 1374], [22, 1378]], null, 13);
};
