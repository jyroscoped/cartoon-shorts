// Effect drawings for "He Flew a Lawn Chair to 16,000 Feet" (flat ink cards, no words or numerals): bubbles, dust,
// sparkles, gulls, the little air people, sparks, and the things people hold (sandwich, toy plane, pellet gun, radio).
import { Pen, INK } from "../../engine/toon";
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
/** a red cross (no) in a bubble (400 x 400) */
export const fxNo = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#fffaf0", 10); p.ell(200, 190, 155, 155, "#fffaf0", 10);
  const ln = (q: P2[], c: string) => { p.stroke(q, 58); p.stroke(q, 38, c); };
  ln([[135, 125], [265, 255]], RED); ln([[265, 125], [135, 255]], RED);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 44 + 50 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + 0.5 * u), 150 + dy * (0.6 + 0.5 * u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** a gull from the side (500 x 400), wing = -1 (down) .. 1 (up), shocked or calm */
export const fxGull = (p: Pen, wing: number, shock: boolean) => {
  const y = 220, w = wing * 130;
  p.poly([[250, y - 10], [190, y - 60 - w * 0.7], [80, y - 70 - w], [150, y - 10 - w * 0.4], [210, y + 20]], "#c4ccd8", 9);
  p.ell(250, y + 10, 120, 52, "#fbfaf4", 10, 0, 360, -6); p.poly([[140, y + 10], [60, y - 6], [70, y + 42], [150, y + 34]], "#fbfaf4", 9);
  p.ell(360, y - 34, 54, 50, "#fbfaf4", 10); p.poly([[404, y - 48], [474, y - 26], [402, y - 12]], "#f2a63a", 8);
  p.poly([[290, y - 6], [250, y - 70 - w * 0.8], [150, y - 96 - w * 1.15], [196, y - 20 - w * 0.4], [230, y + 22]], "#dfe4ec", 9);
  if (shock) { p.ell(370, y - 44, 20, 22, "#ffffff", 6); p.dot(374, y - 43, 7); } else p.dot(372, y - 44, 9);
};
/** a puff of air as a little blue person pushing up (300 x 360) */
export const fxAir = (p: Pen, k: number, push: number) => {
  const c = ["#9fd0f2", "#b7dcf6", "#8cc2ea"][k % 3], y = 225 - 16 * push;
  for (const s of [-1, 1]) { p.stroke([[150 + s * 60, y - 10], [150 + s * 96, y - 80], [150 + s * 62, y - 150 - 26 * push]], 24); p.stroke([[150 + s * 60, y - 10], [150 + s * 96, y - 80], [150 + s * 62, y - 150 - 26 * push]], 11, c); p.stroke([[150 + s * 30, y + 70], [150 + s * 36, 345]], 22); p.stroke([[150 + s * 30, y + 70], [150 + s * 36, 342]], 10, c); }
  p.ell(150, y, 88, 86, c, 11); p.ell(122, y - 36, 24, 14, "rgba(255,255,255,0.7)", 0, 0, 360, -30);
  for (const s of [-1, 1]) { if (push > 0.5) p.stroke([[150 + s * 46, y - 22], [150 + s * 20, y - 12], [150 + s * 46, y - 2]], 9); else p.dot(150 + s * 32, y - 12, 11); }
  if (push > 0.5) { p.ell(150, y + 32, 26, 15, "#fffaf0", 7); p.stroke([[128, y + 32], [172, y + 32]], 5); } else p.stroke([[126, y + 24], [150, y + 36], [174, y + 24]], 8);
};
/** electric sparks (600 x 600), k = which of four shapes */
export const fxZap = (p: Pen, k: number) => {
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + k * 0.7, L = 150 + ((i * 53 + k * 91) % 120), pt = (r: number, w: number): P2 => [300 + Math.cos(a) * r - Math.sin(a) * w, 300 + Math.sin(a) * r + Math.cos(a) * w];
    p.poly([pt(30, -16), pt(L * 0.5, 14), pt(L * 0.45, -12), pt(L, 2), pt(L * 0.62, -34), pt(L * 0.6, -8)], i % 2 ? "#fff7c8" : "#ffd94a", 7);
  }
  p.ell(300, 300, 46, 46, "#fffbe4", 8);
};
/** rising speed lines (400 x 800), k = phase 0..1 */
export const fxStreak = (p: Pen, k: number) => { for (let i = 0; i < 6; i++) { const x = 40 + i * 64, y = ((i * 331 + k * 800) % 900) - 100; p.stroke([[x, y], [x, y + 150 + (i % 3) * 50]], 10, "rgba(255,255,255,0.75)"); } };
/** a thought: the chair on its balloons over a low roof line (700 x 700) */
export const fxIdea = (p: Pen, pop: number) => popIn(p, pop, 350, 350, () => {
  p.ell(170, 620, 34, 28, "#fffdf6", 9); p.ell(110, 676, 18, 15, "#fffdf6", 8);
  for (const [x, y, r] of [[200, 250, 130], [330, 180, 140], [480, 210, 140], [540, 340, 130], [420, 450, 140], [260, 440, 140], [160, 370, 110]]) p.ell(x, y, r, r * 0.86, "#fffdf6", 11);
  p.ell(350, 320, 250, 190, "#fffdf6", 0);
  p.poly([[170, 470], [170, 430], [240, 380], [310, 430], [310, 470]], "#e8b48a", 8); p.poly([[400, 470], [400, 440], [460, 396], [520, 440], [520, 470]], "#a9c8a0", 8); p.stroke([[140, 470], [560, 470]], 8);
  for (const [x, y, c] of [[320, 180, "#f6ecd6"], [365, 160, "#e8654e"], [410, 182, "#f2c04a"], [342, 208, "#6fb8c4"], [388, 210, "#f6ecd6"]] as const) { p.stroke([[x, y], [365, 300]], 4); p.ell(x, y, 30, 34, c, 7); }
  p.poly([[338, 300], [392, 300], [392, 322], [338, 322]], "#3f9a6a", 7); p.stroke([[342, 322], [336, 350]], 7); p.stroke([[388, 322], [394, 350]], 7); p.ell(365, 278, 16, 17, "#ffe2c2", 6);
});
/** a handful of bank notes (no figures) (400 x 300) */
export const fxNotes = (p: Pen) => { for (const [k, r] of [[0, -0.4], [1, -0.12], [2, 0.16]] as const) turned(p, 200 + 20 * k, 170 - 8 * k, r, 1, () => { p.poly([[-130, -62], [130, -62], [130, 62], [-130, 62]], "#8fbf7c", 10); p.poly([[-108, -42], [108, -42], [108, 42], [-108, 42]], null, 5); p.ell(0, 0, 32, 32, "#c4dfb0", 6); }); };
/** a microphone pointing up-left or up-right (300 x 600) */
export const fxMic = (p: Pen, c: string) => { p.poly([[124, 220], [176, 220], [168, 600], [132, 600]], "#4a4e5a", 11); p.ell(150, 150, 72, 88, c, 11); for (const y of [110, 150, 190]) p.stroke([[86, y], [214, y]], 5); p.poly([[92, 214], [208, 214], [200, 250], [100, 250]], "#f0c648", 9); };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
export const sandwich = (bites: number): Held => (p, x, y, u) => turned(p, x, y - 16 * u, -0.12, u, () => {
  // the bites: everything right of a scalloped edge is gone
  const ex = 40 - 13 * bites, edge: P2[] = []; if (bites) for (let k = 0; k <= 24; k++) edge.push([ex - 8 * Math.abs(Math.sin((k / 24) * Math.PI * 3)), -40 + (66 * k) / 24]);
  const g = p.g; g.save(); if (bites) { g.beginPath(); g.moveTo(-60, -44); for (const [a, b] of edge) g.lineTo(a, b); g.lineTo(-60, 30); g.closePath(); g.clip(); }
  p.poly([[-35, -10], [35, -10], [33, 8], [-33, 8]], "#f0c86a", 2.4); p.poly([[-34, 4], [34, 4], [30, 20], [-30, 20]], "#d99a52", 2.6); p.poly([[-38, -4], [-20, 4], [0, -2], [20, 5], [38, -4], [34, 8], [-34, 8]], "#7cb34a", 2.4); p.poly([[-33, -9], [33, -9], [36, -2], [-36, -2]], "#e2604a", 2.2);
  p.poly([[-34, -9], [-30, -26], [-12, -33], [12, -33], [30, -26], [34, -9]], "#e8b068", 2.8);
  g.restore(); if (bites) p.stroke(edge.filter(([, b]) => b > -32 && b < 20), 2.8);
});
export const toyPlane = (rot: number): Held => (p, x, y, u) => turned(p, x, y - 20 * u, rot, u, () => {
  p.poly([[-52, -4], [-66, -28], [-52, -28], [-36, -6]], "#3a7ac0", 2.6); p.ell(0, 0, 56, 14, "#e2453c", 2.8); p.poly([[-10, 0], [22, 0], [-2, 34], [-22, 34]], "#f6ecd6", 2.6); p.ell(14, -11, 13, 9, "#bfe2f2", 2.4);
  p.ell(57, 0, 4, 24, "#6b4a30", 2.2); p.dot(57, 0, 4);
});
/** the pellet gun, muzzle along rot (0 = to the right) */
export const gunHeld = (rot: number): Held => (p, x, y, u) => turned(p, x, y, rot, u, () => {
  p.poly([[-8, -8], [10, -8], [4, 22], [-12, 20]], "#8a5a3a", 2.6); p.poly([[-12, -22], [34, -22], [34, -5], [-12, -5]], "#4a4e5e", 2.8); p.poly([[34, -19], [74, -19], [74, -11], [34, -11]], "#4a4e5e", 2.6); p.arc(14, -3, 7, 7, 0, 180, 2.4, INK);
});
export const radio: Held = (p, x, y, u) => turned(p, x, y - 8 * u, 0.2, u, () => { p.poly([[-12, -18], [12, -18], [12, 16], [-12, 16]], "#3a3d4a", 2.8); for (const yy of [-10, -4, 2]) p.stroke([[-7, yy], [7, yy]], 1.8); p.stroke([[0, 16], [-6, 34], [8, 46], [-2, 60]], 3.4, "#2a2830"); });
/** a limp, empty weather balloon held by its neck */
export const limp: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-7, -8], [7, -8], [16, 22], [34, 60], [28, 104], [4, 118], [-22, 100], [-30, 58], [-14, 20]], "#f6ecd6", 2.8); p.stroke([[-4, 20], [-10, 60], [-4, 96]], 1.8); p.stroke([[10, 34], [14, 70]], 1.8); });
export const openBook = (c: string): Held => (p, x, y, u) => turned(p, x, y - 12 * u, 0, u, () => { p.poly([[-44, -22], [0, -14], [44, -22], [44, 22], [0, 30], [-44, 22]], c, 2.8); p.poly([[-40, -25], [0, -17], [0, 24], [-40, 17]], "#f6eed8", 2.4); p.poly([[40, -25], [0, -17], [0, 24], [40, 17]], "#fbf5e4", 2.4); for (const k of [-10, 0, 8]) { p.stroke([[-32, k - 6], [-8, k - 1]], 1.6); p.stroke([[8, k - 1], [32, k - 6]], 1.6); } });
export const micHeld = (c: string, rot: number): Held => (p, x, y, u) => turned(p, x, y, rot, u, () => { p.poly([[-5, 14], [5, 14], [4, -26], [-4, -26]], "#4a4e5a", 2.6); p.ell(0, -38, 13, 15, c, 2.8); });
export const flashCam = (on: boolean): Held => (p, x, y, u) => turned(p, x, y - 8 * u, 0, u, () => { p.poly([[-24, -18], [24, -18], [24, 16], [-24, 16]], "#3a3d4a", 2.8); p.ell(0, 0, 12, 12, "#9fc8e0", 2.6); p.poly([[6, -32], [22, -32], [22, -18], [6, -18]], on ? "#fffbe4" : "#c9ced6", 2.4); if (on) sparkle(p, 14, -30, 34, "#fffbe4"); });
export const pointer: Held = (p, x, y, u) => { p.stroke([[x, y], [x - 78 * u, y - 46 * u]], 5 * u); p.stroke([[x, y], [x - 78 * u, y - 46 * u]], 2.6 * u, "#b5834a"); };
