// Effect drawings for "Out of Tune on Purpose" (flat ink cards, no words or numerals): a brass trumpet with its blast
// (and frozen, with icicles), music notes climbing or sagging, snow and hail across the lens, a big red cross, and the
// explainer cards (a star bluer coming and redder going; a trumpet's waves of squeezed air; a friend throwing balls
// while walking toward you and away; squashed and stretched waves; an ambulance's siren; a radar and a rain shower).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BRASS = "#e8b04a";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const hsh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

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
// ---------------- small world fx ----------------
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};

// ---------------- small world fx ----------------
/** a brass trumpet pointing right (300 x 200); blast 0..1 draws the sound lines from the bell; frozen adds icicles */
export const fxTrumpet = (p: Pen, blast: number, frozen = false, t = 0) => {
  const tube = frozen ? "#cfe6f2" : BRASS;
  p.poly([[30, 92], [60, 88], [60, 112], [30, 108]], tube, 6);
  p.poly([[60, 94], [200, 90], [200, 110], [60, 106]], tube, 6);
  p.poly([[80, 112], [190, 112], [190, 138], [80, 138]], null, 6);
  for (const x of [110, 135, 160]) p.poly([[x - 7, 70], [x + 7, 70], [x + 7, 92], [x - 7, 92]], tube, 5);
  p.poly([[200, 90], [262, 46], [262, 154], [200, 110]], tube, 7);
  p.ell(262, 100, 14, 54, frozen ? "#a8d4ea" : "#b8862e", 6);
  if (frozen) for (let i = 0; i < 6; i++) { const x = 70 + 30 * i; p.poly([[x - 6, 108], [x + 6, 108], [x, 132 + 14 * hsh(i, 2)]], "#e6f6ff", 4); }
  if (blast > 0.02) for (let i = 0; i < 3; i++) {
    const r = 24 + 22 * i + 10 * ((t * 3) % 1);
    p.arc(262, 100, r * blast, (r + 26) * blast, -40, 40, 7, INK);
  }
};
/** three music notes (400 x 400): dir 1 climb a stair up and to the right (too high), -1 sag down (too low); u 0..1 pops them in */
export const fxNotes = (p: Pen, dir: number, u: number, col = "#2b2730") => {
  for (let i = 0; i < 3; i++) {
    const k = clamp01(u * 3 - i); if (k <= 0) continue;
    const x = 80 + 110 * i, y = 200 - dir * 90 * (i - 1);
    const g = p.g; g.save(); g.translate(x, y); g.scale(k, k);
    p.ell(0, 0, 34, 26, col, 0, 0, 360, -20);
    p.poly([[26, -8], [34, -8], [34, -150], [26, -150]], col, 0);
    p.poly([[34, -150], [74, -110], [70, -96], [34, -126]], col, 0);
    g.restore();
  }
  if (u > 0.9 && dir) arrow(p, 340, dir > 0 ? 260 : 120, 340, dir > 0 ? 70 : 330, 28, dir > 0 ? "#e8792e" : "#3f6fb5", 6);
};
/** snow (and with hail > 0, white pellets streaking down) across a 1000 x 1000 sheet near the lens; t in seconds */
export const fxWeather = (p: Pen, t: number, hail: number) => {
  for (let i = 0; i < 140; i++) {
    const near = hsh(i, 7) > 0.8, x = (hsh(i, 1) * 1000 + 40 * Math.sin(t * 1.3 + i)) % 1000, y = (hsh(i, 2) * 1000 + t * (near ? 140 : 60 + 40 * hsh(i, 3))) % 1000;
    const r = near ? 4 + 3 * hsh(i, 4) : 1.6 + 2 * hsh(i, 4);
    p.ell(x, y, r, r, near ? "rgba(255,255,255,0.8)" : "rgba(250,252,255,0.65)", 0);
  }
  if (hail > 0) for (let i = 0; i < Math.round(60 * hail); i++) {
    const x = (hsh(i, 5) * 1000 - t * 120) % 1000 + (t * 120 > 0 ? 1000 : 0), y = (hsh(i, 6) * 1000 + t * 900) % 1000;
    const xx = x % 1000;
    p.poly([[xx - 2, y], [xx + 2, y], [xx + 20, y - 70], [xx + 16, y - 70]], "rgba(235,245,255,0.45)", 0);
    p.ell(xx, y, 7, 7, "rgba(250,253,255,0.95)", 0);
  }
};
/** a big red cross, popping in (600 x 600) */
export const fxCross = (p: Pen, pop: number) => popIn(p, pop, 300, 300, () => {
  p.poly([[90, 150], [150, 90], [510, 450], [450, 510]], RED, 14);
  p.poly([[450, 90], [510, 150], [150, 510], [90, 450]], RED, 14);
});
/** a twinkling star (200 x 200) */
export const fxStar = (p: Pen, tw: number) => { sparkle(p, 100, 100, 60 + 25 * tw, "#fff8c0"); sparkle(p, 100, 100, 26, "#ffffff"); };

// ---------------- explainer cards (900 x 1400) ----------------
const eye = (p: Pen, x: number, y: number) => { p.ell(x, y, 60, 38, "#ffffff", 8); p.ell(x - 10, y, 22, 22, "#3a2f2a", 0); p.ell(x - 4, y - 8, 7, 7, "#ffffff", 0); };
const star5 = (p: Pen, x: number, y: number, r: number, col: string) => {
  const pts: P2[] = [];
  for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (k * Math.PI) / 5; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  p.poly(pts, col, 9);
};
/** line 3: top, a star rushing toward an eye goes blue; bottom, rushing away it goes red (u 0..1: second half shows bottom) */
export const fxStarCard = (p: Pen, u: number, t: number) => {
  card(p, "#1f2742");
  p.poly([[60, 690], [840, 690], [840, 702], [60, 702]], "#3a4566", 0);
  const a = clamp01(u * 2), b = clamp01(u * 2 - 1);
  eye(p, 740, 380); eye(p, 740, 1040);
  const x1 = 200 + 300 * a, x2 = 500 - 300 * b;
  for (let i = 1; i <= 3; i++) p.arc(x1, 380, 70 + 22 * i, 70 + 22 * i, -50, 50, 6, "#7fb8ff");
  star5(p, x1, 380, 90, a > 0.05 ? "#6fb0ff" : "#fff3b0");
  arrow(p, x1 + 120, 520, x1 + 240, 520, 24, "#7fb8ff", 5);
  if (u > 0.5) {
    for (let i = 1; i <= 3; i++) p.arc(x2, 1040, 90 + 50 * i, 90 + 50 * i, 130, 230, 6, "#ff8a7a");
    star5(p, x2, 1040, 90, "#ff6a5a");
    arrow(p, x2 - 110, 1180, x2 - 240, 1180, 24, "#ff8a7a", 5);
  }
  for (let i = 0; i < 14; i++) sparkle(p, 90 + 720 * hsh(i, 7), 90 + 1220 * hsh(i, 8), 6 + 5 * Math.abs(Math.sin(t * 2 + i)), "#fff8d0");
};
/** line 17: a trumpet blowing waves of squeezed air (dense and sparse bands of dots moving right) */
export const fxWaveCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef4f8");
  const g = p.g; g.save(); g.translate(60, 560); g.scale(1.3, 1.3); fxTrumpet(p, 0.6, false, t); g.restore();
  const x0 = 420, ph = (t * 1.2) % 1;
  for (let i = 0; i < 260; i++) {
    const bx = x0 + 400 * hsh(i, 3), by = 420 + 560 * hsh(i, 4);
    const d = Math.sin(((bx - x0) / 90 - ph) * TAU), dx = -18 * d;
    if (bx + dx > 840 || (bx - x0) / 400 > u * 1.2) continue;
    p.ell(bx + dx, by, 8, 8, d > 0.3 ? "#3f6fb5" : "#9ab8de", 0);
  }
  for (let k = 0; k < 4; k++) { const x = x0 + 90 * (k + ph) - 45; if (x < 840 && (x - x0) / 400 < u * 1.2) p.poly([[x - 4, 400], [x + 4, 400], [x + 4, 1000], [x - 4, 1000]], "rgba(63,111,181,0.25)", 0); }
};
const person = (p: Pen, x: number, y: number, col: string, face = 1, arm = 0) => {
  p.poly([[x - 40, y + 30], [x + 40, y + 30], [x + 36, y + 170], [x - 36, y + 170]], col, 8);
  p.ell(x, y, 50, 50, "#ffe2c2", 8);
  p.ell(x + 16 * face, y - 6, 6, 6, INK, 0);
  p.line([[x - 18, y + 170], [x - 22, y + 250]], INK, 10); p.line([[x + 18, y + 170], [x + 22, y + 250]], INK, 10);
  p.line([[x + 30 * face, y + 60], [x + face * (60 + 20 * arm), y + 40 - 50 * arm]], INK, 10);
};
/** lines 18-19: top, a friend walks toward you throwing a ball a second: the balls arrive close together; bottom (back
 *  0..1), walking away they spread out */
export const fxBallCard = (p: Pen, walk: number, back: number, t: number) => {
  card(p, "#f6efe0");
  const row = (y: number, dir: number, pos: number, k: number) => {
    p.poly([[70, y + 255], [830, y + 255], [830, y + 265], [70, y + 265]], "#c9b48a", 0);
    person(p, 760, y, "#3f6fb5", -1);
    const fx = 160 + dir * 220 * pos;
    person(p, fx, y, "#e8792e", 1, (t * 2) % 1 < 0.3 ? 1 : 0);
    const gap = 140 - dir * 60;
    for (let i = 0; i < 4; i++) { const bx = 700 - i * gap * k; if (bx > fx + 50 && k > 0.02) p.ell(bx, y + 70, 20, 20, "#d6323a", 6); }
    arrow(p, fx - 30 * dir, y - 90, fx + 90 * dir, y - 90, 20, "#e8792e", 5);
  };
  row(280, 1, walk, clamp01(walk * 1.5));
  if (back > 0.02) row(900, -1, back, clamp01(back * 1.5));
};
/** line 20: squashed waves (short, sounds higher: notes up) over stretched waves (long, lower: notes down) */
export const fxPitchCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef6ee");
  const wave = (y: number, lam: number, col: string, k: number) => {
    const pts: P2[] = [];
    for (let x = 90; x <= 90 + 720 * k; x += 6) pts.push([x, y + 70 * Math.sin(((x - 90) / lam - t * 1.5) * TAU)]);
    if (pts.length > 1) p.line(pts, col, 14);
  };
  wave(330, 70, "#e8792e", clamp01(u * 2));
  if (u > 0.3) { const g = p.g; g.save(); g.translate(500, 420); g.scale(0.7, 0.7); fxNotes(p, 1, clamp01(u * 2 - 0.6), "#e8792e"); g.restore(); }
  if (u > 0.5) wave(950, 260, "#3f6fb5", clamp01(u * 2 - 1));
  if (u > 0.8) { const g = p.g; g.save(); g.translate(500, 1040); g.scale(0.7, 0.7); fxNotes(p, -1, clamp01(u * 5 - 4), "#3f6fb5"); g.restore(); }
};
/** line 21: an ambulance drives past a listener: waves bunch up ahead of it, stretch out behind (x 0..1 along the road) */
export const fxSirenCard = (p: Pen, x: number, t: number) => {
  card(p, "#eef0f6");
  p.poly([[60, 900], [840, 900], [840, 1080], [60, 1080]], "#7d828c", 0);
  for (let k = 0; k < 6; k++) p.poly([[90 + k * 130, 985], [150 + k * 130, 985], [150 + k * 130, 995], [90 + k * 130, 995]], "#f4f1ea", 0);
  person(p, 450, 560, "#5f8a3a", 1);
  const vx = 120 + 660 * x, vy = 820;
  for (let i = 1; i <= 5; i++) {
    const r = 40 + 70 * i + 25 * ((t * 2) % 1);
    p.arc(vx + 26 * i, vy - 40, r * 0.55, r, -70, 70, 6, "#d6323a");
    p.arc(vx - 60 * i, vy - 40, r * 1.3, r * 1.3, 110, 250, 6, "#3f6fb5");
  }
  p.poly([[vx - 120, vy - 110], [vx + 70, vy - 110], [vx + 120, vy - 50], [vx + 120, vy + 40], [vx - 120, vy + 40]], "#f8f8f8", 9);
  p.poly([[vx + 60, vy - 100], [vx + 108, vy - 50], [vx + 60, vy - 50]], "#a8d4ea", 6);
  p.poly([[vx - 70, vy - 60], [vx - 40, vy - 60], [vx - 40, vy - 90], [vx - 10, vy - 90], [vx - 10, vy - 60], [vx + 20, vy - 60], [vx + 20, vy - 30], [vx - 10, vy - 30], [vx - 10, vy], [vx - 40, vy], [vx - 40, vy - 30], [vx - 70, vy - 30]], RED, 0);
  p.ell(vx - 20, vy - 128, 22, 16, (t * 4) % 1 < 0.5 ? "#4fa8ff" : "#2a5aa8", 6);
  for (const wx of [vx - 75, vx + 75]) p.ell(wx, vy + 44, 30, 30, "#2b2730", 6);
};
/** lines 23-24: a radar dish sends a beam into a rain shower; the echo comes back and the wind inside shows as arrows */
export const fxRadarCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6eef6");
  p.poly([[60, 1150], [840, 1150], [840, 1340], [60, 1340]], "#a8c87a", 0);
  // the radar tower and dish
  p.poly([[160, 1150], [240, 1150], [225, 900], [175, 900]], "#d8dce4", 8);
  p.ell(200, 860, 80, 80, "#f4f6f8", 9);
  p.ell(200, 860, 40, 40, "#c9ced8", 6);
  // the shower cloud and its rain
  for (const [dx, dy, r] of [[0, 0, 120], [110, 30, 100], [-110, 40, 95], [40, -70, 90]] as const) p.ell(600 + dx, 330 + dy, r, r * 0.8, "#8f97a8", 8);
  for (let i = 0; i < 26; i++) { const x = 480 + 240 * hsh(i, 2), y = 440 + ((hsh(i, 3) * 300 + t * 300) % 300); p.line([[x, y], [x - 8, y + 30]], "#3f8fd6", 6); }
  // the beam pulses out to the shower and back
  const k = clamp01(u * 1.6);
  for (let i = 0; i < 4; i++) {
    const v = ((t * 0.8 + i / 4) % 1) * k;
    const x = 200 + (560 - 200) * v, y = 860 + (430 - 860) * v;
    p.arc(x, y, 40, 40, -110, 20, 8, "#e8792e");
  }
  if (u > 0.5) { arrow(p, 500, 300, 640, 260, 24, "#ffffff", 6); arrow(p, 600, 420, 740, 380, 24, "#ffffff", 6); }
};
