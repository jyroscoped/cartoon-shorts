// Effect drawings for "Breakfast on a Tightrope" (flat ink cards, no words or numerals): bubbles, dust,
// sparkles, gulls, a thought of a rope, the manager's arms, a blindfold, and the things people hold (pan, bottle, pencil, broom).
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

/** a thought: two cliffs, a rope between them and a tiny walker (700 x 700) */
export const fxIdea = (p: Pen, pop: number, step: number) => popIn(p, pop, 350, 350, () => {
  p.ell(190, 610, 34, 28, "#fffdf6", 9); p.ell(140, 668, 18, 15, "#fffdf6", 8);
  for (const [x, y, r] of [[200, 250, 130], [330, 180, 140], [480, 210, 140], [540, 340, 130], [420, 450, 140], [260, 440, 140], [160, 370, 110]]) p.ell(x, y, r, r * 0.86, "#fffdf6", 11);
  p.ell(350, 320, 250, 190, "#fffdf6", 0);
  p.poly([[110, 290], [210, 290], [222, 340], [206, 400], [226, 470], [130, 470]], "#c2ae90", 9); p.poly([[590, 290], [490, 290], [478, 340], [494, 400], [474, 470], [570, 470]], "#c2ae90", 9);
  p.poly([[104, 290], [214, 290], [214, 308], [104, 308]], "#7fae54", 7); p.poly([[596, 290], [486, 290], [486, 308], [596, 308]], "#7fae54", 7);
  for (const y of [440, 462]) p.stroke([[232, y], [280, y - 8], [330, y], [380, y - 8], [430, y], [468, y - 6]], 7, "#3f93a8");
  const pts: P2[] = Array.from({ length: 13 }, (_, k) => [180 + (340 * k) / 12, 262 + 34 * Math.sin((Math.PI * k) / 12)]); p.stroke(pts, 8, "#a8743c");
  const u = 0.2 + 0.6 * step, x = 180 + 340 * u, y = 262 + 34 * Math.sin(Math.PI * u);
  p.stroke([[x - 6, y - 2], [x, y - 26], [x + 6, y - 2]], 6); p.ell(x, y - 38, 12, 17, "#f2c43a", 6); p.ell(x, y - 64, 13, 13, "#ffe2c2", 6); p.stroke([[x - 62, y - 32], [x + 62, y - 40]], 6, "#8a5a3a");
});
/** the arms of a man carried on a back, over the carrier's shoulders, and his boots at the hips (620 x 760) */
export const fxPiggy = (p: Pen, sleeve: string, tight: number) => {
  for (const s of [-1, 1]) {
    p.stroke([[310 + s * 172, 150], [310 + s * 140, 236], [310 + s * (34 - 10 * tight), 306]], 32); p.stroke([[310 + s * 172, 150], [310 + s * 140, 236], [310 + s * (34 - 10 * tight), 306]], 21, sleeve); p.dot(310 + s * (34 - 10 * tight), 306, 16);
    p.stroke([[310 + s * 140, 440], [310 + s * 218, 520], [310 + s * 190, 640]], 32); p.stroke([[310 + s * 140, 440], [310 + s * 218, 520], [310 + s * 190, 640]], 21, sleeve); p.stroke([[310 + s * 184, 652], [310 + s * 140, 668]], 30, "#2b2328");
  }
};
/** a white blindfold tied round a head (600 x 260) */
export const fxBlindfold = (p: Pen, k: number) => {
  p.poly([[505, 110], [560, 60 + 12 * k], [592, 90 + 14 * k], [540, 130]], "#efe6d2", 8); p.poly([[505, 120], [566, 150 - 10 * k], [576, 196 - 8 * k], [524, 150]], "#fffaf0", 8);
  p.poly([[56, 74], [170, 90], [300, 96], [430, 90], [524, 74], [530, 158], [430, 178], [300, 184], [170, 178], [52, 158]], "#fffaf0", 11);
  p.stroke([[80, 112], [200, 128], [330, 130]], 5, "#c9bfae"); p.stroke([[250, 158], [400, 152], [500, 136]], 5, "#c9bfae");
};
/** a cook's tall white hat (400 x 360) */
export const fxToque = (p: Pen) => {
  for (const [x, y, r] of [[120, 130, 74], [280, 130, 74], [200, 96, 84]] as const) p.ell(x, y, r, r * 0.86, "#fffaf0", 12);
  p.ell(200, 140, 118, 62, "#fffaf0", 0); p.poly([[104, 190], [296, 190], [290, 320], [110, 320]], "#fffaf0", 12); p.poly([[108, 184], [292, 184], [292, 200], [108, 200]], "#fffaf0", 0);
  for (const x of [150, 200, 250]) p.stroke([[x, 200], [x, 292]], 6, "#cfc4b4");
};
/** an omelette turning over in the air (400 x 400), a = angle about its long axis */
export const fxOmelette = (p: Pen, a: number) => {
  const c = Math.cos(a), ry = 24 + 74 * Math.abs(c), top = c > 0;
  p.ell(200, 208, 150, ry, "#d98f2e", 12); p.ell(200, 196, 146, Math.max(14, ry - 8), top ? "#ffd44e" : "#f0b13c", 0);
  if (ry > 50) { p.ell(170, 188, 60, ry * 0.4, top ? "#ffe58a" : "#dd9a34", 0); for (const [x, y] of [[250, 180], [150, 222], [220, 226], [120, 186]]) p.ell(x, 200 + (y - 200) * Math.abs(c), 9, 7, "#5f9a3f", 0); }
};
/** a small flame (200 x 260), k = which of four */
export const fxFlame = (p: Pen, k: number) => {
  const w = [0, 14, -8, 8][k % 4];
  p.poly([[100 + w, 20], [140, 90], [164, 160], [140, 232], [60, 232], [36, 160], [70, 110], [80, 60]], "#f2742c", 9); p.poly([[100 - w * 0.5, 100], [128, 160], [118, 224], [82, 224], [70, 160]], "#ffd44e", 0);
};

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
/** a black iron frying pan, its handle in the hand, the pan to the right; egg = the omelette lies in it */
export const pan = (rot: number, egg: boolean): Held => (p, x, y, u) => turned(p, x, y, rot, u, () => {
  p.poly([[-8, -4], [24, -5], [24, 4], [-8, 4]], "#4a4652", 2.6); if (egg) p.ell(49, -8, 23, 8, "#ffd44e", 2.4);
  p.poly([[20, -7], [78, -7], [71, 10], [27, 10]], "#3a3642", 2.8);
});
export const bottle = (rot: number): Held => (p, x, y, u) => turned(p, x, y, rot, u, () => {
  p.poly([[-10, 16], [10, 16], [10, -12], [4, -24], [4, -42], [-4, -42], [-4, -24], [-10, -12]], "#3f7a52", 2.8); p.poly([[-9.5, -4], [9.5, -4], [9.5, 9], [-9.5, 9]], "#f6ecd0", 1.8); p.poly([[-4.5, -48], [4.5, -48], [4.5, -41], [-4.5, -41]], "#c89a5a", 2);
});
/** a pencil standing on a fingertip, leaning by rot */
export const pencil = (rot: number, drop: number): Held => (p, x, y, u) => turned(p, x + drop * 60 * u, y - 6 * u + drop * 120 * u, rot, u, () => {
  p.poly([[-4.5, -9], [4.5, -9], [4.5, -56], [-4.5, -56]], "#f2b632", 2.4); p.poly([[-4.5, -9], [4.5, -9], [0, 0]], "#f4dcb4", 2); p.poly([[-4.5, -56], [4.5, -56], [4.5, -65], [-4.5, -65]], "#e8808a", 2.2); p.stroke([[0, -12], [0, -54]], 1.2, "#c98a1e");
});
/** a broom standing on a fingertip (bristles up), leaning by rot */
export const broom = (rot: number): Held => (p, x, y, u) => turned(p, x, y - 5 * u, rot, u, () => {
  p.poly([[-3.4, 0], [3.4, 0], [3.4, -96], [-3.4, -96]], "#c08a54", 2.4); p.poly([[-9, -94], [9, -94], [25, -140], [-25, -140]], "#e8c468", 2.8); p.poly([[-10, -92], [10, -92], [11, -101], [-11, -101]], "#b8483c", 2.2);
  for (const d of [-13, -5, 4, 13]) p.stroke([[d * 0.55, -104], [d, -136]], 1.6, "#a87c30");
});
export const plate = (eaten: number, dx: number): Held => (p, x, y, u) => turned(p, x + dx * u, y - 4 * u, 0, u, () => { p.ell(0, 0, 38, 17, "#fffaf0", 2.8); p.ell(0, -1, 28, 11, "#efe6d2", 0); p.ell(0, -4, 24 - 6 * eaten, 11, "#ffcc3e", 2.6); p.ell(-5, -7, 9, 4, "#ffe58a", 0); });
export const fork: Held = (p, x, y, u) => turned(p, x, y, -0.25, u * 1.35, () => { p.ell(0, -36, 9, 7, "#ffcc3e", 2); p.stroke([[0, 10], [0, -22]], 3.6, "#8d94a2"); for (const d of [-5, 0, 5]) p.stroke([[d, -34], [d, -22]], 2.4, "#8d94a2"); p.stroke([[-5, -22], [5, -22]], 2.6, "#8d94a2"); });
/** an empty trouser pocket pulled out */
export const pocket: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.poly([[-9, -6], [9, -6], [13, 14], [0, 21], [-12, 13]], "#fffaf0", 2.6); p.stroke([[-3, 0], [-4, 12]], 1.6, "#b8ac98"); });
/** a spyglass, pointing to the left */
export const spyglass: Held = (p, x, y, u) => turned(p, x, y, -0.12, u, () => { p.poly([[-46, -10], [-20, -8], [-20, 6], [-46, 8]], "#d9a441", 2.6); p.poly([[-20, -6], [16, -5], [16, 4], [-20, 5]], "#7a4a30", 2.4); });
/** a small travelling bag hanging from the hand */
export const bag: Held = (p, x, y, u) => turned(p, x, y, 0, u, () => { p.arc(0, 8, 12, 12, 180, 360, 4.5); p.poly([[-25, 9], [25, 9], [31, 42], [-31, 42]], "#a8543c", 2.8); p.poly([[-26, 9], [26, 9], [27, 18], [-27, 18]], "#7a3a2c", 2.2); p.dot(0, 17, 3, "#f0c648"); });
/** hauling on a rope that runs off to the left */
export const haul: Held = (p, x, y, u) => { p.stroke([[x + 30 * u, y + 5 * u], [x - 70 * u, y - 14 * u]], 7 * u); p.stroke([[x + 30 * u, y + 5 * u], [x - 70 * u, y - 14 * u]], 4 * u, "#d8b47a"); };
