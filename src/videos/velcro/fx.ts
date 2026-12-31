// Effect drawings for "The Dog Behind Velcro" (flat ink cards, no words or numerals): bubbles, dust, sparkles, a grumble,
// an idea of a hook and a loop, a space helmet, and the things people hold.
import { Pen } from "../../engine/toon";
import { burr } from "./dog";
type P2 = [number, number];
const RED = "#d6323a";
export const HOOKC = "#d8442f", LOOPC = "#2f78c8";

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
/** a scribble of bad temper in a bubble (400 x 400) */
export const fxGrumble = (p: Pen, pop: number, k: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[180, 290], [160, 380], [230, 300]], "#fffaf0", 10); p.ell(200, 190, 160, 150, "#fffaf0", 10);
  const pts: P2[] = []; for (let i = 0; i < 90; i++) { const a = i * 0.5 + k, r = 20 + 62 * Math.abs(Math.sin(i * 0.37 + k)); pts.push([200 + r * 1.2 * Math.cos(a), 188 + r * Math.sin(a * 1.13)]); } p.stroke(pts, 8, "#4a3a4a");
});
/** a thought: a hook reaching for a loop (700 x 700), on = they catch */
export const fxIdea = (p: Pen, pop: number, on: number) => popIn(p, pop, 350, 350, () => {
  p.ell(190, 610, 34, 28, "#fffdf6", 9); p.ell(140, 668, 18, 15, "#fffdf6", 8);
  for (const [x, y, r] of [[200, 250, 130], [330, 180, 140], [480, 210, 140], [540, 340, 130], [420, 450, 140], [260, 440, 140], [160, 370, 110]]) p.ell(x, y, r, r * 0.86, "#fffdf6", 11);
  p.ell(350, 320, 250, 190, "#fffdf6", 0);
  const ln = (q: P2[], c: string) => { p.stroke(q, 46); p.stroke(q, 28, c); }, d = 34 * (1 - on);
  const loop: P2[] = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return [430 + 70 * Math.cos(a) + d, 330 + (a > 0 ? 120 * Math.sin(a) : 0)] as P2; }); ln([[500 + d, 190], ...loop, [360 + d, 190]], LOOPC);
  const hook: P2[] = Array.from({ length: 22 }, (_, i) => { const a = Math.PI + (i / 21) * Math.PI * 1.12; return [300 + 74 * Math.cos(a) - d + 74, 330 + 84 * Math.sin(a)] as P2; }); ln([[300 - d, 490], ...hook], HOOKC);
  if (on > 0.9) for (const [x, y] of [[190, 200], [560, 440], [215, 440]]) sparkle(p, x, y, 34, "#ffd44e");
});
export const fxBurr = (p: Pen, s = 0) => burr(p, 200, 200, 130, s);
/** a round clear helmet over a head (600 x 600) */
export const fxHelmet = (p: Pen) => {
  p.g.globalAlpha = 0.22; p.ell(300, 290, 236, 232, "#bfe0ff", 0); p.g.globalAlpha = 1; p.arc(300, 290, 236, 232, 0, 360, 20); p.arc(300, 290, 236, 232, 0, 360, 9, "#f4f6f8"); p.arc(300, 290, 188, 184, 205, 258, 16, "#ffffff"); p.arc(300, 290, 188, 184, 268, 280, 16, "#ffffff");
  p.poly([[150, 482], [450, 482], [470, 536], [130, 536]], "#c8ced8", 12);
};
/** lines of a rip: short strokes (300 x 300) */
export const fxRip = (p: Pen, k: number) => { for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36, r0 = 60 + 10 * ((i + k) % 2), r1 = 118 + 18 * ((i * 3 + k) % 2); p.stroke([[150 + r0 * Math.cos(a), 190 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 190 + r1 * Math.sin(a)]], 15); p.stroke([[150 + r0 * Math.cos(a), 190 + r0 * Math.sin(a)], [150 + r1 * Math.cos(a), 190 + r1 * Math.sin(a)]], 7, "#fff3b0"); } };

// ---------------- things in a hand: (pen, hand x, hand y, u) ----------------
export type Held = (p: Pen, x: number, y: number, u: number) => void;
export const cane: Held = (p, x, y, u) => { p.stroke([[x, y - 26 * u], [x + 4 * u, 968]], 9 * u); p.stroke([[x, y - 26 * u], [x + 4 * u, 968]], 5 * u, "#b8834a"); p.ell(x, y - 28 * u, 7 * u, 6 * u, "#8a5a30", 2.4 * u); };
export const burrIn = (s: number): Held => (p, x, y, u) => burr(p, x, y - 13 * u, s * u, 0.5);
/** a reel of shiny nylon thread */
export const spool: Held = (p, x, y, u) => turned(p, x, y, 0.12, u, () => { p.poly([[-19, -62], [19, -62], [19, -8], [-19, -8]], "#eaf6ff", 2.8); for (let k = 0; k < 7; k++) p.stroke([[-17, -56 + k * 7.4], [17, -52 + k * 7.4]], 1.8, k % 2 ? "#9cc8ea" : "#ffffff"); p.poly([[-26, -71], [26, -71], [26, -61], [-26, -61]], "#e8a23c", 2.8); p.poly([[-26, -9], [26, -9], [26, 1], [-26, 1]], "#e8a23c", 2.8); p.stroke([[19, -20], [34, -10], [30, 8], [44, 20]], 2.4, "#cfe8fb"); });
/** a strip held between two hands: drawn in the right hand, `len` units to the left; its pile = loops or hooks */
export const strip = (len: number, col: string, pile: "loop" | "hook" | "none", sag = 0, both = ""): Held => (p, x, y, u) => turned(p, x, y, 0, u, () => {
  const n = Math.round(len / 7), Y = (k: number) => 4 * sag * (k / n) * (1 - k / n), pc = pile === "loop" ? "#d4ecff" : "#fff0d8";
  for (let k = 1; k < n; k++) { const X = -len + k * 7, y0 = -7 + Y(k); if (pile === "loop") p.arc(X, y0, 3, 6.5, 180, 360, 1.9); else if (pile === "hook") p.stroke([[X - 1, y0], [X - 1, y0 - 6], [X + 1.5, y0 - 8], [X + 3, y0 - 5]], 1.9); }
  const top: P2[] = Array.from({ length: n + 1 }, (_, k) => [-len + k * 7, -7 + Y(k)]), bot: P2[] = Array.from({ length: n + 1 }, (_, k) => [-len + k * 7, 8 + Y(k)]); p.poly([...top, ...bot.reverse()], col, 2.8); if (pile !== "none") p.stroke(top.map(([a, b]) => [a, b + 3.4] as P2), 1.8, pc);
  if (both) p.poly([[-len, 8], [0, 8], [0, 20], [-len, 20]], both, 2.8);
});
/** a strip hanging down from the hand */
export const hang = (len: number, col: string, pile: "loop" | "hook"): Held => (p, x, y, u) => turned(p, x, y, -Math.PI / 2, u, () => strip(len, col, pile)(p, 0, 0, 1));
/** a pair of scissors held up, open by `a` */
export const shears = (a: number): Held => (p, x, y, u) => turned(p, x, y, 0, u * 1.25, () => { for (const s of [-1, 1]) turned(p, 0, -34, s * a, 1, () => { p.poly([[-4 * s, 4], [5 * s, 2], [2.5 * s, -62], [-1.5 * s, -66]], "#dfe6ee", 2.4); p.stroke([[1 * s, -6], [0.6 * s, -52]], 1.4, "#9aa6b6"); p.stroke([[0, 2], [s * -7, 20]], 7); p.stroke([[0, 2], [s * -7, 20]], 4, HOOKC); p.arc(s * -11, 31, 9.5, 12, 0, 360, 7); p.arc(s * -11, 31, 9.5, 12, 0, 360, 3.8, HOOKC); }); p.dot(0, -34, 3.6, "#f0c648"); });
/** a flat food bag with a red patch, for the moon */
export const pack: Held = (p, x, y, u) => turned(p, x, y, -0.1, u, () => { p.poly([[-17, -40], [17, -40], [20, 4], [-20, 4]], "#dfe4ea", 2.8); p.poly([[-10, -28], [10, -28], [10, -12], [-10, -12]], HOOKC, 2.2); });
