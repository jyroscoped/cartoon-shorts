// The pilot of "He Pedalled a Plane to France" seen from the side, pedalling: our own drawing in the same design space as
// the people (600 x 1000 units). Facing screen right, saddle at (232, 610), crank axle at (330, 846).
import { Pen, INK, mix, shade, headBlob, blobPts, SKIN } from "../../engine/toon";
type P2 = [number, number];
export type RideExpr = "calm" | "grin" | "strain" | "worry" | "shock" | "sad" | "spent" | "smile";
export type RideOpts = { phase: number; expr: RideExpr; blink?: number; lean?: number; sweat?: number; hair?: number; hand?: P2; cramp?: [number, number]; helmet?: boolean; look?: number };
export const HIP: P2 = [236, 604], AXLE: P2 = [334, 846], GRIP: P2 = [438, 560], CR = 62;
const SHIRT = "#f2c23a", SHORTS = "#2c4f9a", SOCK = "#fff8ea", SHOE = "#d8432f", HAIR = "#5a3320";
/** two-bone leg, knee forward */
const knee = (h: P2, a: P2, l1: number, l2: number): P2 => { const dx = a[0] - h[0], dy = a[1] - h[1], d = Math.min(l1 + l2 - 0.5, Math.hypot(dx, dy)), A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), k = Math.atan2(dy, dx) - A; return [h[0] + l1 * Math.cos(k), h[1] + l1 * Math.sin(k)]; };
const limb = (p: Pen, pts: P2[], w: number, c: string) => { p.stroke(pts, w + 14); p.stroke(pts, w, c); };
export const bolt = (p: Pen, x: number, y: number, s: number, rot = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); p.poly([[-10, -46], [18, -46], [4, -10], [24, -10], [-14, 46], [-4, 6], [-24, 6]], "#ffdf3a", 7); g.restore(); };

/** one leg on its pedal; ph = crank angle (rad), near = drawn in front */
const leg = (p: Pen, ph: number, near: boolean, cramp: number) => {
  const h: P2 = [HIP[0] + (near ? 4 : -8), HIP[1]], a: P2 = [AXLE[0] + CR * Math.cos(ph) - 8, AXLE[1] + CR * Math.sin(ph) - 20], k = knee(h, a, 150, 158), k1 = near ? 1 : 0.78;
  p.stroke([AXLE, [AXLE[0] + CR * Math.cos(ph), AXLE[1] + CR * Math.sin(ph)]], 17); p.stroke([AXLE, [AXLE[0] + CR * Math.cos(ph), AXLE[1] + CR * Math.sin(ph)]], 8, near ? "#cdd5de" : "#98a2b0");
  limb(p, [k, a], 28, shade(SKIN, k1)); limb(p, [h, k], 38, shade(SKIN, k1)); p.stroke([k, a], 28, shade(SKIN, k1));
  const m: P2 = [h[0] + (k[0] - h[0]) * 0.55, h[1] + (k[1] - h[1]) * 0.55]; limb(p, [h, m], 50, shade(SHORTS, k1));
  const s: P2 = [a[0] + (k[0] - a[0]) * 0.32, a[1] + (k[1] - a[1]) * 0.32]; p.stroke([s, a], 29, shade(SOCK, k1));
  const t = 0.22 * Math.sin(ph); const f0: P2 = [a[0] - 16, a[1] + 14], f1: P2 = [a[0] + 46 * Math.cos(t), a[1] + 16 + 46 * Math.sin(t)]; p.stroke([f0, f1], 40); p.stroke([f0, f1], 27, shade(SHOE, k1));
  p.stroke([[f0[0] + 6, a[1] + 34], [f1[0] - 8, f1[1] + 18]], 12);
  if (cramp > 0) { p.stroke([k, a], 28, mix(SKIN, "#ff5a40", 0.6 * cramp)); bolt(p, k[0] + 34, k[1] - 26, 0.95 * cramp, 0.4); bolt(p, (k[0] + a[0]) / 2 + 44, (k[1] + a[1]) / 2, 0.8 * cramp, 0.7); }
};

export const drawRider = (p: Pen, o: RideOpts) => {
  p.rot = null; const ph = o.phase * Math.PI * 2, c = o.cramp ?? [0, 0], lean = o.lean ?? 0;
  leg(p, ph + Math.PI, false, c[1]);
  // saddle, chainring
  p.stroke([[250, 660], [312, 836]], 20); p.stroke([[250, 660], [312, 836]], 10, "#c9d0d8"); p.poly([[176, 634], [292, 638], [300, 652], [252, 664], [186, 662]], "#3a3a4a", 8);
  p.arc(AXLE[0], AXLE[1], 40, 40, 0, 360, 15); p.arc(AXLE[0], AXLE[1], 40, 40, 0, 360, 7, "#e0b04a"); p.dot(AXLE[0], AXLE[1], 10, "#e0b04a");
  const g = p.g, sh: P2 = [318 + 46 * lean, 420 + 26 * lean], hand = o.hand ?? GRIP, hx = 356 + 74 * lean, hy = 296 + 46 * lean;
  // far arm, torso
  limb(p, [[sh[0] + 8, sh[1] + 20], [(sh[0] + GRIP[0]) / 2 + 14, 526], [GRIP[0] + 10, GRIP[1] - 4]], 20, shade(SKIN, 0.8));
  p.poly([[196, 620], [212, 520], [262, 424], [sh[0] - 12, sh[1] - 26], [sh[0] + 34, sh[1] - 4], [342 + 20 * lean, 500], [306, 590], [276, 632]], SHIRT, 11);
  p.poly([[222, 520], [266, 436], [286, 440], [244, 536]], "#fff6dc", 0); p.stroke([[200, 604], [286, 622]], 8, "#d8432f");
  leg(p, ph, true, c[0]);
  p.stroke([[GRIP[0] - 30, GRIP[1] + 10], [GRIP[0] + 18, GRIP[1] - 8]], 20); p.stroke([[GRIP[0] - 30, GRIP[1] + 10], [GRIP[0] + 18, GRIP[1] - 8]], 10, "#4a4e5a");
  const el: P2 = o.hand ? [(sh[0] + hand[0]) / 2 + 30, Math.max(sh[1], hand[1]) + 40] : [(sh[0] + hand[0]) / 2 - 4, 536];
  limb(p, [sh, el, hand], 22, SKIN); limb(p, [sh, [sh[0] + (el[0] - sh[0]) * 0.55, sh[1] + (el[1] - sh[1]) * 0.55]], 40, SHIRT); p.dot(hand[0], hand[1], 16, INK);
  // head
  const H = { ...headBlob(3, 118, 1), asym: 0.1, rot: 0.1 + 0.16 * lean }, pts = blobPts(hx, hy, H), sk = o.expr === "strain" || o.expr === "spent" ? mix(SKIN, "#ff9a78", 0.35) : SKIN;
  p.stroke([[hx - 24, hy + 80], [sh[0] - 6, sh[1] - 8]], 44); p.stroke([[hx - 24, hy + 80], [sh[0] - 6, sh[1] - 8]], 30, sk);
  p.poly(pts, sk, 11); g.save(); g.translate(hx, hy); g.rotate(0.1 + 0.16 * lean);
  const e = o.expr, L = Math.max(o.blink ?? 0, 0), lk = 4 * (o.look ?? 0), eyes: P2[] = [[34, -8], [82, -8]];
  for (const [x, y] of eyes) {
    if (e === "shock") { p.ell(x, y - 4, 19, 23, "#ffffff", 7); p.dot(x + 5, y - 2, 7); }
    else if (e === "strain") { const s = x < 60 ? 1 : -1; p.stroke([[x - 13 * s, y - 11], [x + 9 * s, y], [x - 13 * s, y + 11]], 8); }
    else if (e === "spent") { p.stroke([[x - 14, y], [x + 14, y + 3]], 8); p.arc(x, y + 14, 14, 7, 20, 160, 5, "#b0705a"); }
    else if (L > 0.7) p.stroke([[x - 13, y], [x + 13, y]], 8);
    else if (e === "grin") p.arc(x, y + 8, 14, 15, 200, 340, 8);
    else p.ell(x + lk, y, 9, 14 * (1 - 0.6 * L), INK, 0);
  }
  const br = e === "worry" || e === "sad" || e === "spent" ? 9 : e === "strain" ? -10 : 0; if (e !== "shock") for (const [x, y] of eyes) { const s = x < 60 ? 1 : -1; p.stroke([[x - 15, y - 34 + br * s], [x + 15, y - 34 - br * s]], 8, HAIR); } else for (const [x, y] of eyes) p.arc(x, y - 34, 16, 10, 200, 340, 8, HAIR);
  if (e === "grin") { p.poly([[28, 38], [92, 34], [84, 62], [60, 72], [38, 62]], "#7a2230", 7); p.poly([[33, 40], [88, 37], [84, 48], [38, 50]], "#ffffff", 0); }
  else if (e === "strain") { p.poly([[30, 42], [90, 38], [88, 62], [34, 64]], "#ffffff", 7); for (const x of [46, 60, 74]) p.stroke([[x, 42], [x, 62]], 4); }
  else if (e === "shock") p.ell(62, 54, 15, 20, "#7a2230", 7); else if (e === "worry" || e === "sad") p.arc(60, 66, 22, 14, 200, 340, 8); else if (e === "spent") { p.ell(62, 54, 20, 15, "#7a2230", 7); p.poly([[54, 58], [76, 58], [76, 84], [64, 90], [55, 82]], "#f0808c", 6); } else p.arc(58, 40, 24, 15, 20, 160, 8);
  p.ell(-34, 8, 15, 20, sk, 8);
  // helmet: a striped foam racing helmet; or hair streaming with the wind
  if (o.helmet !== false) { p.poly([[-122, -14], [-116, -70], [-74, -118], [-10, -134], [62, -122], [106, -84], [116, -44], [60, -46], [-20, -40], [-60, -10]], "#fbfbf6", 11); for (const k of [-0.5, 0.1, 0.66]) p.stroke([[-16 + 92 * k - 24, -48 + (k < 0 ? 12 : 0)], [-8 + 92 * k, -116 + 20 * Math.abs(k)]], 13, "#d8432f"); p.stroke([[-36, -34], [-30, 40], [10, 96]], 9); p.stroke([[-36, -34], [-30, 40], [10, 96]], 4, "#3a4a6a"); }
  const hr = o.hair ?? 0; for (let k = 0; k < 3; k++) p.poly([[-104, -20 + k * 20], [-150 - 46 * hr, -14 + k * 24 - 12 * hr * Math.sin(k * 2 + hr * 9)], [-98, 2 + k * 20]], HAIR, 7);
  g.restore();
  for (let k = 0; k < Math.round((o.sweat ?? 0) * 6); k++) { const a = -2.6 + k * 0.42, r = 150 + 16 * (k % 2), x = hx + r * Math.cos(a), y = hy + r * Math.sin(a); p.poly([[x, y - 17], [x + 10, y + 5], [x, y + 13], [x - 10, y + 5]], "#8fd4f8", 6); }
};
