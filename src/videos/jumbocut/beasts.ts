// Barnum's animals as flat ink drawings on a 2200 x 1500 design card (soles at y = 1470, middle x = 1100): an elephant
// from the front and from the side with a full leg cycle, and a two-humped camel from the side. Our own designs.
import { Pen, INK, mix } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
export const BW_ = 2200, BH_ = 1500, SOLE = 1470;
export type Mood = "calm" | "happy" | "worried" | "shock";
export type BeastOpts = { phase: number; mood: Mood; blink: number; jumbo?: boolean; look?: number; light?: number; sway?: number; moving?: boolean };

/** closed smooth curve through the points (Catmull-Rom) */
const smoothPoly = (pts: P2[], n = 7, close = true): P2[] => {
  const out: P2[] = [], L = pts.length;
  for (let i = 0; i < (close ? L : L - 1); i++) {
    const g = (k: number) => (close ? pts[(i + k + L) % L] : pts[Math.max(0, Math.min(L - 1, i + k))]);
    const [a, b, c, d] = [g(-1), g(0), g(1), g(2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3)) as P2);
    }
  }
  if (!close) out.push(pts[L - 1]);
  return out;
};
/** a tube of changing width along a smooth centre line */
const tubePts = (mid: P2[], w: number[]): P2[] => {
  const c = smoothPoly(mid, 8, false), L: P2[] = [], R: P2[] = [];
  c.forEach((q, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = (i / (c.length - 1)) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(u)), ww = (w[k] + (w[k + 1] - w[k]) * (u - k)) / 2;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    L.push([q[0] + nx * ww, q[1] + ny * ww]); R.unshift([q[0] - nx * ww, q[1] - ny * ww]);
  });
  return [...L, ...R];
};
const SKIN = "#a9a6b2", SKIN_D = "#807c8c", SKIN_DD = "#67637a", PINK = "#d9a9a4", IVORY = "#f6ecd4", RED = "#c9383c", GOLD = "#eab840", TEAL = "#2f7f86";
const OL = 15;
/** a filled, shaded, inked shape */
const form = (p: Pen, pts: P2[], col: string, light: number, R: number, ol = OL) => { p.shadedFill(pts, col, mix(col, "#4a4262", 0.42), light, R, 0.35, 0.95, 1.35); p.poly(pts, null, ol); };
const star = (p: Pen, x: number, y: number, r: number, col: string) => { const s: P2[] = []; for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; s.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); } p.poly(s, col, 6); };

const eye = (p: Pen, x: number, y: number, s: number, o: BeastOpts, side: number) => {
  const m = o.mood, big = m === "shock" ? 1.35 : m === "worried" ? 1.12 : 1, rx = 46 * s * big, ry = 56 * s * big;
  if (o.blink > 0.75) { p.arc(x, y - 4 * s, 44 * s, 24 * s, 10, 170, 13 * s); return; }
  if (m === "happy") { p.arc(x, y + 18 * s, 44 * s, 46 * s, 200, 340, 15 * s); return; }
  p.ell(x, y, rx, ry, "#fffaf0", 10 * s);
  const lx = (o.look ?? 0) * 17 * s;
  p.dot(x + lx, y + (m === "worried" ? -14 * s : 5 * s), (m === "shock" ? 15 : 24) * s);
  if (m === "calm" || o.blink > 0.3) { // heavy upper lid
    const lid: P2[] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + (Math.PI * i) / 16; lid.push([x + (rx + 4) * Math.cos(a), y + (ry + 4) * Math.sin(a)]); }
    const cut = o.blink > 0.3 ? 10 : -14; p.poly([...lid, [x + rx + 4, y + cut * s], [x - rx - 4, y + cut * s]], SKIN_D, 8 * s);
  }
  const bi = m === "worried" || m === "shock" ? -32 : 0, bo = m === "worried" ? 12 : -8; // brow: inner end, outer end
  p.stroke([[x - side * 46 * s, y - (84 - bi * 0) * s + bi * s], [x + side * 50 * s, y - 84 * s + bo * s]], 15 * s);
};
const toes = (p: Pen, x: number, y: number, w: number) => { for (const k of [-0.3, 0, 0.3]) p.ell(x + k * w, y - 16, w * 0.13, 17, "#e9dfd0", 6); };
/** red cloth with a gold edge, clipped to `body` */
const cloth = (p: Pen, body: P2[], x0: number, x1: number, y0: number, y1: number, col: string) => {
  p.clip(body, () => {
    p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col, 0);
    p.poly([[x0, y1 - 46], [x1, y1 - 46], [x1, y1], [x0, y1]], GOLD, 9);
    for (let x = x0 + 30; x < x1; x += 62) p.ell(x, y1 - 23, 13, 13, RED, 5);
    p.line([[x0, y0], [x0, y1]], INK, 13, false); p.line([[x1, y0], [x1, y1]], INK, 13, false);
    for (let x = x0 + 14; x < x1; x += 30) p.line([[x, y1 + 2], [x, y1 + 30]], GOLD, 10, false);
  });
};

/** leg cycle: returns foot offset (-1 back .. +1 forward) and lift (0..1); stance takes 62 % of the cycle */
const gait = (ph: number): [number, number] => {
  const u = ((ph % 1) + 1) % 1, S = 0.62;
  if (u < S) return [1 - (2 * u) / S, 0];
  const v = (u - S) / (1 - S);
  return [-1 + 2 * (v * v * (3 - 2 * v)), Math.sin(Math.PI * v)];
};

export const elephantFront = (p: Pen, o: BeastOpts) => {
  const ph = o.phase, lt = o.light ?? -2.2, bob = o.moving === false ? 0 : 12 * Math.cos(2 * TAU * ph), sw = o.sway ?? Math.sin(TAU * ph), cx = 1100 + 14 * sw;
  const lift = (off: number) => (o.moving === false ? 0 : 125 * gait(ph + off)[1]);
  // hind legs
  for (const [s, off] of [[-1, 0.5], [1, 0]] as const) { const x = 1100 + s * 205, y = 1430 - lift(off) * 0.8; p.poly(smoothPoly([[x - 95, 930], [x + 95, 930], [x + 90, y - 20], [x + 70, y], [x - 70, y], [x - 90, y - 20]]), SKIN_D, OL); toes(p, x, y, 176); }
  // body
  const body = smoothPoly([[cx, 300 + bob], [cx + 270, 350 + bob], [cx + 430, 560 + bob], [cx + 455, 790 + bob], [cx + 370, 1010 + bob], [cx + 150, 1110 + bob], [cx - 150, 1110 + bob], [cx - 370, 1010 + bob], [cx - 455, 790 + bob], [cx - 430, 560 + bob], [cx - 270, 350 + bob]]);
  form(p, body, SKIN, lt, 470);
  cloth(p, body, cx - 520, cx + 520, 200, 800 + bob, o.jumbo ? TEAL : RED); p.poly(body, null, OL);
  // front legs
  for (const [s, off] of [[-1, 0.25], [1, 0.75]] as const) {
    const x = 1100 + s * 245, y = SOLE - lift(off), k = lift(off) / 125;
    const leg = smoothPoly([[x - 118, 900 + bob], [x + 118, 900 + bob], [x + 108, 1180], [x + 122, y - 34], [x + 104, y], [x - 104, y], [x - 122, y - 34], [x - 108, 1180]]);
    form(p, leg, SKIN, lt, 250); p.arc(x, 1185 - 40 * k, 70, 18, 20, 160, 8, SKIN_DD); toes(p, x, y, 230);
  }
  // ears
  const flap = 1 - 0.1 * (0.5 + 0.5 * Math.sin(TAU * ph * 2 + 0.6)) + (o.mood === "shock" ? 0.12 : 0), hy = bob * 1.5 + (o.mood === "worried" ? 16 : 0);
  for (const s of [-1, 1]) {
    const E = (x: number, y: number): P2 => [cx + s * (170 + x * flap), y + hy];
    form(p, smoothPoly([E(0, 330), E(190, 235), E(420, 265), E(545, 420), E(540, 640), E(430, 840), E(290, 900), E(170, 800), E(60, 660)]), SKIN, lt, 330);
    p.poly(smoothPoly([E(110, 400), E(230, 325), E(390, 355), E(465, 470), E(450, 630), E(365, 775), E(290, 805), E(200, 700), E(120, 580)]), PINK, 0);
    p.stroke(smoothPoly([E(180, 420), E(300, 400), E(400, 470)], 6, false), 8, "#b9857f");
  }
  // tusks sit behind the trunk's root
  const tusk = (s: number) => p.poly(tubePts([[cx + s * 165, 730 + hy], [cx + s * 215, 850 + hy], [cx + s * 235, 960 + hy], [cx + s * 190, 1050 + hy]], [78, 66, 46, 10]), IVORY, 11);
  tusk(-1); tusk(1);
  // head: two domes
  const H = (x: number, y: number): P2 => [cx + x, y + hy];
  form(p, smoothPoly([H(0, 190), H(120, 140), H(240, 205), H(292, 380), H(268, 570), H(196, 740), H(90, 830), H(-90, 830), H(-196, 740), H(-268, 570), H(-292, 380), H(-240, 205), H(-120, 140)]), SKIN, lt, 320);
  // headpiece
  p.poly(smoothPoly([H(-150, 152), H(0, 205), H(150, 152), H(118, 330), H(0, 440), H(-118, 330)]), o.jumbo ? TEAL : RED, 11);
  p.stroke(smoothPoly([H(-132, 250), H(-92, 338), H(0, 412), H(92, 338), H(132, 250)], 6, false), 18, GOLD); star(p, cx, 280 + hy, 50, GOLD);
  if (o.jumbo) { p.poly(smoothPoly([H(-20, 190), H(-60, 60), H(0, 8), H(60, 60), H(20, 190)]), "#f6ead2", 9); p.ell(cx, 190 + hy, 34, 26, GOLD, 8); }
  // trunk
  const tk = o.mood === "shock" ? 1 : 0, T = (x: number, y: number): P2 => [cx + x, y + hy];
  const mid: P2[] = tk ? [T(0, 560), T(-8, 800), T(96 + 24 * sw, 1010), T(270, 985), T(340, 820)] : [T(0, 560), T(6 * sw, 780), T(40 * sw, 980), T(78 * sw + 10, 1150), T(60 * sw + 74, 1270)];
  const tp = tubePts(mid, [236, 205, 158, 118, 96]); // open at the root, so the trunk grows out of the face
  p.poly(tp, SKIN, 0); const nn = tp.length / 2, dk = Math.cos(lt) < 0 ? -1 : 1, edge: P2[] = [];
  for (let i = 9; i < nn; i++) edge.push(dk > 0 ? tp[i] : tp[2 * nn - 1 - i]);
  p.poly([...edge, ...edge.slice().reverse().map(([x, y], i): P2 => { const o = edge.length - 1 - i, b = dk > 0 ? tp[2 * nn - 1 - (o + 9)] : tp[o + 9], k = 0.34 * Math.min(1, o / 8); return [x + (b[0] - x) * k, y + (b[1] - y) * k]; })], SKIN_D, 0);
  p.stroke(tp.slice(9, -9), 13);
  const c = smoothPoly(mid, 8, false);
  for (const i of [9, 13, 17, 21, 25]) { const q = c[Math.min(c.length - 1, i)]; if (!tk) p.arc(q[0], q[1] - 14, 62 - i * 0.7, 18, 25, 155, 8, SKIN_DD); }
  const tip = c[c.length - 1]; p.ell(tip[0], tip[1] + (tk ? 0 : 6), 24, 14, "#5a5068", 5);
  for (const s of [-1, 1]) { eye(p, cx + s * 172, 520 + hy, 1, o, s); }
};

export const elephantSide = (p: Pen, o: BeastOpts) => {
  const ph = o.phase, lt = o.light ?? -2.2, mv = o.moving === false ? 0 : 1, bob = mv * 12 * Math.cos(2 * TAU * ph), A = 210;
  const leg = (hx: number, hy: number, off: number, col: string, w: number, far: boolean) => {
    const [dx, l] = mv ? gait(ph + off) : [far ? 0.22 : -0.1, 0], fx = hx + A * dx, fy = SOLE - (far ? 16 : 0) - 100 * l, kx = (hx + fx) / 2 + 34 * l + 10, ky = 1150 - 30 * l;
    const pts = smoothPoly([[hx - w * 0.62, hy], [hx + w * 0.62, hy], [kx + w * 0.5, ky], [fx + w * 0.52, fy - 40], [fx + w * 0.5, fy], [fx - w * 0.46, fy], [fx - w * 0.5, fy - 40], [kx - w * 0.5, ky]]);
    if (far) p.poly(pts, col, OL); else { form(p, pts, col, lt, 260); for (const k of [0.1, 0.36]) p.ell(fx + k * w, fy - 16, w * 0.1, 16, "#e9dfd0", 6); }
  };
  leg(700, 880, 0.5, SKIN_DD, 190, true); leg(1330, 860, 0.75, SKIN_DD, 190, true);
  // tail
  const ts = 30 * Math.sin(TAU * ph); p.line(smoothPoly([[455, 560 + bob], [400 + ts * 0.5, 700], [405 + ts, 860]], 8, false), SKIN_D, 22); p.ell(405 + ts, 890, 22, 46, "#4a4458", 8);
  const body = smoothPoly([[430, 620 + bob], [500, 400 + bob], [700, 285 + bob], [980, 255 + bob], [1240, 300 + bob], [1450, 420 + bob], [1500, 660 + bob], [1430, 880 + bob], [1180, 985 + bob], [860, 1000 + bob], [580, 930 + bob], [450, 800 + bob]]);
  form(p, body, SKIN, lt, 620);
  cloth(p, body, 690, 1225, 180, 770 + bob, o.jumbo ? TEAL : RED); p.poly(body, null, OL); star(p, 958, 520 + bob, 92, GOLD);
  leg(640, 820, 0, SKIN, 205, false); leg(1290, 830, 0.25, SKIN, 205, false);
  // head, tusk, trunk
  const hy = bob * 1.6, H = (x: number, y: number): P2 => [x, y + hy], sw = Math.sin(TAU * ph + 0.8);
  p.poly(tubePts([H(1700, 720), H(1790, 800), H(1890, 820), H(1970, 760)], [70, 62, 44, 10]), IVORY, 11);
  const up = o.mood === "shock" || o.mood === "happy";
  const mid: P2[] = up ? [H(1690, 560), H(1830, 660), H(1960, 640), H(2030, 500), H(2000, 360)] : [H(1690, 560), H(1800, 720), H(1835 + 14 * sw, 920), H(1815 + 36 * sw, 1120), H(1880 + 48 * sw, 1240)];
  form(p, tubePts(mid, [270, 190, 140, 108, 88]), SKIN, lt, 260, 13);
  const c = smoothPoly(mid, 8, false); for (const i of [10, 14, 18, 22]) { const q = c[i]; if (!up) p.stroke([[q[0] - 36, q[1] + 2], [q[0] + 30, q[1] - 6]], 8, SKIN_DD); }
  form(p, smoothPoly([H(1430, 330), H(1530, 205), H(1660, 190), H(1780, 290), H(1830, 450), H(1800, 600), H(1730, 720), H(1600, 770), H(1470, 700), H(1400, 520)]), SKIN, lt, 300);
  p.poly(smoothPoly([H(1500, 232), H(1600, 186), H(1715, 222), H(1770, 330), H(1690, 372), H(1580, 330)]), o.jumbo ? TEAL : RED, 11); p.stroke(smoothPoly([H(1512, 262), H(1600, 318), H(1690, 350), H(1754, 326)], 6, false), 15, GOLD);
  if (o.jumbo) p.poly(smoothPoly([H(1590, 196), H(1540, 90), H(1600, 30), H(1660, 90), H(1640, 196)]), "#f6ead2", 9);
  // ear
  const fl = 22 * Math.sin(TAU * ph * 2), E = (x: number, y: number): P2 => [x - fl * ((1560 - x) / 320), y + hy];
  form(p, smoothPoly([E(1545, 350), E(1440, 290), E(1290, 330), E(1225, 480), E(1250, 660), E(1350, 800), E(1450, 790), E(1530, 660), E(1570, 500)]), SKIN, lt, 320);
  p.stroke(smoothPoly([E(1460, 400), E(1350, 430), E(1330, 560), E(1380, 690)], 6, false), 9, SKIN_DD);
  eye(p, 1672, 470 + hy, 0.92, { ...o, look: 1 }, 1);
  if (o.mood !== "worried" && o.mood !== "shock") p.arc(1660, 660 + hy, 70, 40, 20, 100, 11); else p.arc(1670, 730 + hy, 50, 30, 200, 320, 11);
};

export const camelSide = (p: Pen, o: BeastOpts) => {
  const ph = o.phase, lt = o.light ?? -2.2, bob = 12 * Math.cos(2 * TAU * ph), C = "#d9ac6c", CD = "#a87c4a", FUR = "#a06a3c";
  const leg = (hx: number, hy: number, off: number, far: boolean) => {
    const [dx, l] = gait(ph + off), fx = hx + 200 * dx, fy = SOLE - (far ? 14 : 0) - 110 * l, kx = (hx + fx) / 2 + 46 * l + 6, ky = 1130;
    const pts = tubePts([[hx, hy], [kx, ky], [fx - 4, fy - 34]], [130, 84, 62]);
    if (far) p.poly(pts, CD, 13); else form(p, pts, C, lt, 180, 13);
    p.ell(fx + 10, fy - 18, 58, 24, far ? "#7d5a38" : CD, 10);
  };
  leg(720, 850, 0.5, true); leg(1230, 850, 0.75, true);
  p.line(smoothPoly([[560, 700 + bob], [510, 820], [530, 930]], 6, false), CD, 16); p.ell(532, 950, 18, 34, FUR, 7);
  const nod = 16 * Math.sin(TAU * ph * 2), H = (x: number, y: number): P2 => [x + nod * 0.5, y + nod + bob];
  form(p, tubePts([[1270, 730 + bob], [1440, 860 + bob], H(1580, 740), H(1620, 470)], [250, 190, 140, 120]), C, lt, 240, 13);
  const body = smoothPoly([[560, 720 + bob], [640, 560 + bob], [740, 360 + bob], [840, 350 + bob], [900, 520 + bob], [985, 545 + bob], [1060, 370 + bob], [1160, 360 + bob], [1230, 560 + bob], [1340, 680 + bob], [1310, 860 + bob], [1120, 950 + bob], [800, 950 + bob], [600, 870 + bob]]);
  form(p, body, C, lt, 480);
  for (const x of [790, 1110]) p.poly(smoothPoly([[x - 62, 430 + bob], [x, 335 + bob], [x + 62, 430 + bob], [x + 30, 415 + bob], [x, 446 + bob], [x - 30, 415 + bob]]), FUR, 8);
  cloth(p, body, 860, 1050, 400, 800 + bob, "#3a5f9a"); p.poly(body, null, OL);
  leg(680, 830, 0, false); leg(1190, 840, 0.25, false);
  form(p, smoothPoly([H(1560, 420), H(1600, 330), H(1700, 320), H(1830, 390), H(1870, 450), H(1840, 520), H(1720, 530), H(1600, 510)]), C, lt, 180, 13);
  p.poly(smoothPoly([H(1580, 350), H(1560, 270), H(1610, 262), H(1640, 330)]), CD, 10); p.poly(smoothPoly([H(1570, 350), H(1640, 290), H(1700, 330), H(1640, 360)]), FUR, 8);
  eye(p, 1700 + nod * 0.5, 412 + nod + bob, 0.62, { ...o, look: 1 }, 1);
  p.stroke(smoothPoly([H(1850, 470), H(1790, 490), H(1730, 478)], 6, false), 10); p.dot(1846 + nod * 0.5, 428 + nod + bob, 7);
  p.line([H(1640, 360), H(1690, 515)], RED, 13, false); p.line([H(1720, 335), H(1770, 520)], RED, 13, false);
};
