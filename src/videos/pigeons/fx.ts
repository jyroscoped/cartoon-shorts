// Effect drawings for "They Blamed the Pigeons" (flat ink cards, no words or numerals) and the things people hold.
import { Pen } from "../../engine/toon";
type P2 = [number, number];
const RED = "#d6323a";

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
/** draw in a frame turned by `rot` (rad) about (x, y), scaled by s */
const turned = (p: Pen, x: number, y: number, rot: number, s: number, draw: () => void) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); draw(); g.restore(); };
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 10); p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7); p.ell(200, 270, 24, 24, RED, 7);
});
/** a "?" bubble (400 x 400) */
export const fxWhat = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#ffffff", 10); p.ell(200, 190, 150, 150, "#ffffff", 10);
  p.arc(200, 150, 52, 50, 180, 400, 26, RED); p.stroke([[226, 190], [204, 214], [202, 238]], 26, RED); p.ell(202, 280, 18, 18, RED, 6);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const k = (u < 0.2 ? 0.55 + 2.25 * u : 1 - ((u - 0.2) / 0.8) ** 1.6 * 0.94), sp = k * (0.8 + 0.25 * u), c = `rgb(${col})`, B = [[-44, 14, 40], [38, 8, 44], [0, -26, 50], [4, 22, 36]] as const;
  for (const [x, y, r] of B) p.ell(150 + x * sp, 150 + y * sp, r * k + 4, r * k * 0.9 + 4, "#2b2233", 0);
  for (const [x, y, r] of B) p.ell(150 + x * sp, 150 + y * sp, r * k, r * k * 0.9, c, 0);
};
/** the giant plug on its chain (600 x 900): ring at the top, black rubber below */
export const fxWaves = (p: Pen, k: number) => { for (let q = 0; q < 3; q++) if (q <= k) p.arc(290, 150, 70 + q * 75, 60 + q * 62, 140, 220, 20, "#d8452f"); };

/** a plump pigeon seen from the side, looking right (400 x 340, feet on y = 325). fly: wings up / down by w (-1..1);
 *  look: where the eye points; face: calm, shock, smug, sad; dark: only an outline with shining eyes */
export type PigFace = "calm" | "shock" | "smug" | "sad";
export const fxPigeon = (p: Pen, o: { fly?: boolean; w?: number; step?: number; face?: PigFace; look?: number; dark?: boolean; tone?: number; bob?: number }) => {
  const { fly = false, w = 0, step = 0, face = "calm", look = 1, dark = false, tone = 0, bob = 0 } = o, D = "#1c1a2a", c = (x: string) => (dark ? D : x), body = c(tone ? "#b9a8b4" : "#9fb0c6"), wing = c(tone ? "#9c8496" : "#7d90ac"), bar = c(tone ? "#6a4f66" : "#4f5f80"), hx = 282 + 6 * bob, hy = 92;
  if (fly) p.poly([[190, 190], [120 - 20 * w, 190 - 150 * w], [176 - 10 * w, 176 - 168 * w], [250, 176]], bar, 9);
  if (!fly) for (const k of [0, 1]) { const x = 186 + k * 46 + (k ? 1 : -1) * 16 * step; p.stroke([[190 + k * 42, 268], [x, 318]], 15); p.stroke([[190 + k * 42, 268], [x, 318]], 8, c("#ef8a7a")); p.stroke([[x - 14, 322], [x + 26, 322]], 13); p.stroke([[x - 12, 321], [x + 24, 321]], 6, c("#ef8a7a")); }
  else p.stroke([[150, 262], [104, 282]], 13, c("#ef8a7a"));
  p.poly([[120, 196], [14, 226], [6, 258], [70, 268], [150, 250]], bar, 10);
  p.poly([[74, 214], [110, 160], [176, 138], [226, 120], [246, 70], [300, 50], [326, 92], [322, 150], [316, 206], [276, 262], [204, 284], [134, 272], [88, 246]], body, 12);
  p.ell(200, 212, 112, 72, body, 0); p.ell(286, 160, 40, 62, body, 0); p.ell(hx, hy, 56, 54, body, 12); p.ell(286, 134, 42, 40, body, 0);
  if (!dark) { p.clip([[246, 128], [330, 128], [326, 206], [236, 196]], () => { p.ell(286, 160, 60, 40, "#5fae9a", 0); p.ell(284, 180, 60, 30, "#a06fb0", 0); }); p.ell(238, 236, 52, 26, "rgba(255,255,255,0.22)", 0); }
  if (fly) { p.poly([[150, 196], [88 - 24 * w, 196 - 158 * w], [150 - 24 * w, 180 - 190 * w], [206 - 12 * w, 180 - 150 * w], [256, 190], [206, 226]], wing, 11); p.stroke([[120, 196 - 92 * w], [214, 196 - 84 * w]], 13, bar); }
  else { p.poly([[72, 214], [120, 170], [196, 158], [248, 186], [240, 226], [186, 250], [120, 250]], wing, 10); p.stroke([[132, 180], [120, 244]], 15, bar); p.stroke([[172, 172], [162, 248]], 15, bar); }
  p.poly([[hx + 46, hy - 6], [hx + 98, hy + 14], [hx + 46, hy + 26]], c("#5a4a52"), 9); if (!dark) p.ell(hx + 50, hy - 6, 13, 10, "#fbf6ea", 5);
  const big = face === "shock" ? 25 : 19, ex = hx + 14, ey = hy - 10; p.ell(ex, ey, big, big, dark ? "#ffd65a" : "#f6a13a", dark ? 0 : 8); p.ell(ex, ey, big * 0.68, big * 0.68, "#fff8e8", 0); p.dot(ex + 6 * look, ey, face === "shock" ? 7 : 9);
  if (face === "smug" && !dark) { p.poly([[ex - 27, ey - 27], [ex + 27, ey - 27], [ex + 25, ey - 2], [ex - 25, ey - 2]], body, 0); p.stroke([[ex - 24, ey - 2], [ex + 24, ey - 2]], 8); }
  if (face === "sad" && !dark) p.stroke([[ex - 26, ey - 22], [ex + 16, ey - 36]], 8);
};
/** the hiss: a burst of restless dashes with a hole in the middle (600 x 600) */
export const fxHiss = (p: Pen, k: number, col = "#fbf6ea") => { const h = (n: number) => { const v = Math.sin((n + k * 37) * 91.7) * 43758.5; return v - Math.floor(v); }; for (let i = 0; i < 74; i++) { const a = (i / 74) * Math.PI * 2, r = 128 + 150 * h(i), l = 16 + 30 * h(i + 99), c = Math.cos(a), s = Math.sin(a); p.stroke([[300 + r * c, 300 + r * s], [300 + (r + l) * c, 300 + (r + l) * s]], 15); } for (let i = 0; i < 74; i++) { const a = (i / 74) * Math.PI * 2, r = 128 + 150 * h(i), l = 16 + 30 * h(i + 99), c = Math.cos(a), s = Math.sin(a); p.stroke([[300 + r * c, 300 + r * s], [300 + (r + l) * c, 300 + (r + l) * s]], 8, i % 3 ? col : "#f0c23a"); } };
/** a dropping, big and white (300 x 300) */
export const fxSplat = (p: Pen, k: number) => { const pts: P2[] = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2, r = 84 + 13 * Math.sin(3 * a + k * 1.9) + 7 * Math.sin(5 * a + k); pts.push([150 + r * Math.cos(a), 140 + r * 0.9 * Math.sin(a)]); } p.poly(pts, "#fdfcf4", 9); p.stroke([[128, 190], [124, 262]], 30); p.stroke([[128, 186], [124, 260]], 17, "#fdfcf4"); p.ell(158, 130, 34, 26, "#b8c2a8", 0); p.ell(146, 124, 13, 10, "#6a7460", 0); };
/** a wire trap (640 x 460), its door up or down */
export const fxTrap = (p: Pen, open: boolean, inside?: (p: Pen) => void) => { p.poly([[40, 90], [600, 90], [600, 420], [40, 420]], "rgba(60,54,70,0.22)", 0); inside?.(p); for (let k = 0; k <= 12; k++) { const x = 40 + k * 46.6; p.stroke([[x, 90], [x, 420]], 9); p.stroke([[x, 90], [x, 420]], 4, "#dfe6ec"); } for (const y of [90, 200, 310, 420]) { p.stroke([[40, y], [600, y]], 14); p.stroke([[40, y], [600, y]], 8, "#c8d2de"); } if (open) { p.poly([[600, 90], [626, 90], [626, 6], [600, 6]], "#d8452f", 9); } else p.poly([[588, 84], [618, 84], [618, 426], [588, 426]], "#d8452f", 9); p.arc(320, 90, 62, 54, 180, 360, 15); p.stroke([[30, 430], [610, 430]], 24); p.stroke([[32, 429], [608, 429]], 14, "#a8683c"); };
/** a thermometer (200 x 640), v = how high the column stands */
export const fxThermo = (p: Pen, v: number) => { p.poly([[62, 30], [138, 30], [138, 520], [62, 520]], "#fbf6ea", 13); p.ell(100, 30, 38, 34, "#fbf6ea", 13); p.ell(100, 556, 66, 66, "#3f8fd8", 13); p.poly([[70, 34], [130, 34], [130, 520], [70, 520]], "#fbf6ea", 0); p.poly([[84, 510 - 440 * v], [116, 510 - 440 * v], [116, 530], [84, 530]], "#3f8fd8", 0); for (let k = 0; k < 8; k++) p.stroke([[120, 80 + k * 56], [140, 80 + k * 56]], 8); };
/** rising warmth: three wavy ribbons (400 x 400) */
export const fxWarm = (p: Pen, k: number) => { for (const [j, c] of [[0, "#ffb04a"], [1, "#ff7a3a"], [2, "#ffb04a"]] as const) { const pts: P2[] = []; for (let i = 0; i <= 12; i++) pts.push([90 + j * 110 + 22 * Math.sin(i * 0.85 + k * 0.8 + j), 360 - i * 26]); p.stroke(pts, 32); p.stroke(pts, 20, c); } };
/** one wave front of warmth (500 x 300): an arc */
export const fxArc = (p: Pen, c = "#ff9a3a") => { p.arc(250, 330, 230, 250, 205, 335, 40); p.arc(250, 330, 230, 250, 206, 334, 25, c); };
/** a little galaxy (400 x 400) */
export const fxGalaxy = (p: Pen, c: string, a: number) => turned(p, 200, 200, a, 1, () => { for (const s of [0, Math.PI]) { const pts: P2[] = []; for (let i = 0; i <= 18; i++) { const b = s + i * 0.24, r = 24 + i * 8; pts.push([r * Math.cos(b), r * 0.62 * Math.sin(b)]); } p.stroke(pts, 38); p.stroke(pts, 25, c); } p.ell(0, 0, 46, 36, "#fff3b0", 9); });
/** a planet with a ring or without (300 x 300) */
export const fxPlanet = (p: Pen, c: string, ring: boolean) => { p.ell(150, 150, 84, 84, c, 11); p.arc(150, 150, 52, 58, 300, 420, 14, "rgba(255,255,255,0.45)"); if (ring) { p.arc(150, 160, 134, 34, -14, 194, 24); p.arc(150, 160, 134, 34, -14, 194, 13, "#fbe6a8"); } };
/** things on Earth that were ruled out (400 x 400): a city, a radio mast, a cable, a pigeon; x = the red cross, 0..1 */
export const fxSuspect = (p: Pen, k: number, x: number) => {
  p.ell(200, 200, 176, 176, "#fbf6ea", 13); p.clip([[40, 40], [360, 40], [360, 360], [40, 360]], () => {
    if (k === 0) for (const [a, h, c] of [[92, 150, "#d98a5a"], [150, 220, "#8f9ab0"], [208, 180, "#e0b47a"], [262, 120, "#a86a5a"]] as const) { p.poly([[a, 310], [a, 310 - h], [a + 50, 310 - h], [a + 50, 310]], c, 9); for (let j = 0; j < 3; j++) p.poly([[a + 14, 300 - h + 26 + j * 34], [a + 36, 300 - h + 26 + j * 34], [a + 36, 316 - h + 26 + j * 34], [a + 14, 316 - h + 26 + j * 34]], "#fbe6a8", 4); }
    else if (k === 1) { p.stroke([[200, 110], [140, 320]], 17); p.stroke([[200, 110], [260, 320]], 17); for (const [y, w] of [[180, 20], [240, 38], [290, 52]] as const) p.stroke([[200 - w, y], [200 + w, y]], 13); p.ell(200, 104, 18, 18, "#d8452f", 8); for (const s of [0, 180]) for (const r of [48, 80]) p.arc(200, 104, r, r, s - 38, s + 38, 14, "#d8452f"); }
    else if (k === 2) { p.stroke([[64, 250], [84, 300], [140, 312], [176, 276], [158, 232], [116, 236], [112, 276], [160, 292], [206, 250], [232, 200]], 38); p.stroke([[64, 250], [84, 300], [140, 312], [176, 276], [158, 232], [116, 236], [112, 276], [160, 292], [206, 250], [232, 200]], 24, "#3f74b8"); p.poly([[222, 160], [290, 160], [290, 240], [222, 240]], "#f0c23a", 10); for (const y of [180, 220]) p.stroke([[290, y], [326, y]], 15); }
    else { const g = p.g; g.save(); g.translate(56, 76); g.scale(0.72, 0.72); fxPigeon(p, { face: "sad" }); g.restore(); }
  });
  if (x > 0.02) for (const [a, b] of [[[86, 86], [314, 314]], [[314, 86], [86, 314]]] as [P2, P2][]) { const e: P2 = [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x]; p.stroke([a, e], 48); p.stroke([a, e], 32, RED); }
};
/** a desk telephone (360 x 300); ring: the receiver jumps */
export const fxPhone = (p: Pen, ring: number, off = false) => { p.poly([[70, 270], [110, 130], [250, 130], [290, 270]], "#d8452f", 12); p.ell(180, 206, 46, 46, "#fbf6ea", 9); for (let k = 0; k < 8; k++) p.dot(180 + 29 * Math.cos(k * 0.785), 206 + 29 * Math.sin(k * 0.785), 7); if (!off) turned(p, 180, 108 - 26 * Math.abs(ring), 0.16 * ring, 1, () => { p.stroke([[-104, 0], [104, 0]], 42); p.stroke([[-104, 0], [104, 0]], 28, "#d8452f"); for (const s of [-1, 1]) p.ell(s * 110, 14, 36, 30, "#d8452f", 10); }); };
/** ringing marks either side (500 x 300) */
export const fxRing = (p: Pen, k: number) => { for (const a of [-172, -146, -34, -8]) { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180), r = 186 + 10 * (k % 2); for (const [w, q] of [[18, "#241726"], [9, "#f0c23a"]] as const) p.stroke([[250 + r * c, 170 + r * n * 0.8], [250 + (r + 42) * c, 170 + (r + 42) * n * 0.8]], w, q); } };
/** a strip of confetti (100 x 100) */
export const fxConf = (p: Pen, c: string) => p.poly([[24, 30], [70, 20], [78, 66], [30, 78]], c, 8);
/** the medal on its ribbon (300 x 460) */
export const fxMedal = (p: Pen) => { p.poly([[70, 10], [124, 10], [170, 230], [130, 250]], "#3f74b8", 10); p.poly([[230, 10], [176, 10], [130, 230], [170, 250]], "#f0c23a", 10); p.ell(150, 330, 104, 104, "#f0b62e", 13); p.ell(150, 330, 74, 74, "#ffd65a", 8); p.ell(150, 312, 24, 26, "#f0b62e", 7); p.poly([[108, 376], [122, 340], [178, 340], [192, 376]], "#f0b62e", 7); };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
export const phoneH: Held = (p, x, y, u) => turned(p, x, y, 0.2, u, () => { p.stroke([[0, -24], [0, 24]], 13); p.stroke([[0, -24], [0, 24]], 8, "#d8452f"); for (const s of [-1, 1]) p.ell(-4, s * 22, 11, 9, "#d8452f", 2.8); });
export const clipboard: Held = (p, x, y, u) => turned(p, x, y, -0.1, u, () => { p.poly([[-22, -34], [22, -34], [22, 24], [-22, 24]], "#a8683c", 2.8); p.poly([[-17, -27], [17, -27], [17, 19], [-17, 19]], "#fbf6ea", 1.8); p.poly([[-8, -38], [8, -38], [8, -29], [-8, -29]], "#c8d2de", 2); for (let k = 0; k < 4; k++) p.stroke([[-11, -18 + k * 9], [k % 2 ? 6 : 11, -18 + k * 9]], 2.6, "#8a8ca4"); });
export const torch = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.poly([[6, -14], [150, -62], [150, 62], [6, 14]], "rgba(255,240,170,0.5)", 0); p.stroke([[-26, 0], [2, 0]], 17); p.stroke([[-25, 0], [1, 0]], 11, "#d8452f"); p.poly([[0, -12], [12, -17], [12, 17], [0, 12]], "#f0c23a", 3); });
export const brush = (r: number): Held => (p, x, y, u) => turned(p, x, y, r, u, () => { p.stroke([[0, 46], [0, -56]], 9); p.stroke([[0, 45], [0, -55]], 5, "#d8a468"); p.poly([[-20, -54], [20, -54], [20, -66], [-20, -66]], "#a8683c", 2.8); p.poly([[-19, -66], [19, -66], [23, -84], [-23, -84]], "#fbe6a8", 2.8); });
export const mitt: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.ell(0, -10, 15, 19, "#d8452f", 3); p.ell(-14, -4, 7, 9, "#d8452f", 3); p.poly([[-13, 6], [13, 6], [13, 15], [-13, 15]], "#fbf6ea", 2.6); });
export const crumbs: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-15, 6], [-15, -14], [-20, -20], [-16, -30], [0, -33], [16, -30], [20, -20], [15, -14], [15, 6]], "#b8743c", 3); p.poly([[-10, 2], [-10, -15], [-14, -21], [-11, -26], [0, -28], [11, -26], [14, -21], [10, -15], [10, 2]], "#fbe3b0", 0); });

/** the burst round the Big Bang (600 x 600): three rings of inked flames */
export const fxBurst = (p: Pen, k: number) => { for (const [r0, r1, n, c, o] of [[196, 290, 22, "#f2603a", 0.1], [150, 226, 18, "#ff9a3a", 0.25], [104, 164, 15, "#ffd65a", 0]] as const) { const pts: P2[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + o + 0.06 * k, r = (i % 2 ? r0 : r1) + 9 * Math.sin(i * 2.3 + k * 2); pts.push([300 + r * Math.cos(a), 300 + r * Math.sin(a)]); } p.poly(pts, c, 9); } };
/** a fat wavy arrow of warmth pointing right (400 x 200) */
export const fxArrow = (p: Pen, c: string, k: number) => { const pts: P2[] = []; for (let i = 0; i <= 14; i++) pts.push([30 + i * 17, 100 + 20 * Math.sin(i * 0.9 - k * 1.05)]); p.stroke(pts, 50); p.stroke(pts, 32, c); p.poly([[262, 40], [374, 100], [262, 160]], c, 10); };

/** the board in front of a suspect: n footprints instead of a number (300 x 180) */
export const fxBoard = (p: Pen, n: number) => { p.poly([[12, 14], [288, 14], [288, 166], [12, 166]], "#2e3a44", 12); p.poly([[26, 28], [274, 28], [274, 152], [26, 152]], "#3a4a56", 0); for (let k = 0; k < n; k++) { const x = 150 + (k - (n - 1) / 2) * 96; for (const a of [-0.65, 0, 0.65]) p.stroke([[x, 118], [x + 62 * Math.sin(a), 118 - 62 * Math.cos(a)]], 13, "#fbf6ea"); p.stroke([[x, 118], [x, 138]], 13, "#fbf6ea"); } };
/** a pool of torchlight (400 x 400) */
export const fxPool = (p: Pen) => { const g = p.g.createRadialGradient(200, 200, 10, 200, 200, 196); g.addColorStop(0, "rgba(255,206,120,0.75)"); g.addColorStop(0.55, "rgba(255,190,110,0.4)"); g.addColorStop(1, "rgba(255,180,100,0)"); p.g.fillStyle = g; p.g.fillRect(0, 0, 400, 400); };
/** a round rug seen from above, with soft shadows where the furniture stands (600 x 400) */
export const fxRug = (p: Pen) => { p.ell(300, 200, 288, 188, "#3f9a8a", 12); p.ell(300, 200, 246, 156, "#f4dca0", 0); p.ell(300, 200, 226, 138, "#3f9a8a", 0); p.ell(160, 205, 120, 74, "rgba(30,20,60,0.35)", 0); p.ell(450, 160, 120, 66, "rgba(30,20,60,0.35)", 0); };
/** the driver seen through the side window of the van (300 x 250) */
export const fxDriver = (p: Pen) => { p.poly([[6, 6], [294, 6], [294, 244], [6, 244]], "#a8dcf0", 10); p.poly([[84, 240], [100, 186], [200, 186], [216, 240]], "#5f9a5a", 8); p.ell(150, 126, 66, 64, "#f3cfa8", 9); p.poly([[82, 104], [92, 58], [150, 40], [208, 58], [218, 104]], "#2e4a7a", 8); p.stroke([[180, 104], [250, 108]], 14); p.ell(184, 130, 9, 12, "#241726", 0); p.ell(214, 150, 9, 9, "#241726", 0); };
/** a small moon to stand on (800 x 800) */
export const fxWorld = (p: Pen) => { p.ell(400, 400, 380, 380, "#8f86c8", 10); for (const [x, y, r] of [[250, 130, 44], [560, 160, 60], [400, 90, 26], [660, 300, 40]]) { p.ell(x, y, r, r * 0.45, "#6f66a8", 4); } };
