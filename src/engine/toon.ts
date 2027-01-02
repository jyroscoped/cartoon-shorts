// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build; hatCol?: string; plume?: string; beard?: string; cane?: boolean; specs?: boolean; arm?: string /* sleeve ink, when the jacket is too pale for it */; noBrows?: boolean /* low cap over glasses: leave the resting brows out */; fringe?: number;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, noBrows = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = brim ? F.brow.map((v) => Math.max(v, -1)) : F.brow, by = ey - (brim ? 15 : 20) * u; // under a brim: never on the hat's edge
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - (brim ? 1 : 6) * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else if (!noBrows) taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat === "hood") { // a monk's cowl: a loose hood round the whole head, its opening framing the face
    const col = o.hatCol ?? "#ece6d8";
    const hb = blobPts(cx - (side ? 16 : 0) * (H.a / 50), hc + 0.04 * H.b, { ...H, a: H.a * 1.26, b: H.b * 1.2, asym: 0, egg: 0.08, seed: H.seed + 5 });
    p.shadedFill(hb, col, mul(col, SH_CLOTH), light, H.a * 1.26);
    p.inkRing(hb, ow * 0.85, thick);
    return;
  }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  if (o.specs) {
    const rim = "#8a6a2a";
    if (side) { p.ell(cx + 27 * u, hc, 13.5 * u, 13.5 * u, "rgba(220,240,255,0.55)", 2.4 * u); p.stroke([[cx + 14 * u, hc - 3 * u], [cx - 12 * u, hc - 6 * u]], 2.2 * u, rim); }
    else {
      const fx = cx + 7 * u * facing;
      for (const s of [-1, 1]) { p.ell(fx + s * 13.5 * u, hc, 12.5 * u, 12.5 * u, "rgba(220,240,255,0.55)", 2.4 * u); p.stroke([[fx + s * 26 * u, hc - 2 * u], [fx + s * 40 * u, hc - 6 * u]], 2.2 * u, rim); }
      p.arc(fx, hc + 1 * u, 3 * u, 3 * u, 200, 340, 2.2 * u, rim);
    }
  }
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "conical") {
    // straw farmer's hat: a wide shallow cone with a woven edge
    const col = o.hatCol ?? "#d9b86a", yb = crown + 0.3 * HH, deg = (a * 180) / Math.PI;
    const cone = R([[cx - 0.82 * W, yb], [cx - 0.1 * W, crown - 0.32 * HH], [cx + 0.1 * W, crown - 0.32 * HH], [cx + 0.82 * W, yb], [cx, yb + 0.07 * HH]]);
    p.shadedFill(cone, col, mul(col, SH_FELT), light, 0.8 * W, 0.4);
    p.clip(cone, () => { for (let k = -3; k <= 3; k++) p.stroke(R([[cx + k * 0.035 * W, crown - 0.3 * HH], [cx + k * 0.24 * W, yb + 0.04 * HH]]), 1.4 * u, shade(col, 0.75)); });
    p.poly(cone, null, ow);
    void deg;
  } else if (o.hat === "cap" || o.hat === "hair" || o.hat === "guan" || o.hat === "topknot" || o.hat === "mian") {
    const han = o.hat === "guan" || o.hat === "topknot" || o.hat === "mian";
    const cut = crown + (o.hat === "cap" ? 0.3 : han ? 0.34 : o.fringe ?? 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair ?? "#1d1b22";
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
    if (o.hat === "topknot") { // hair bun on the crown with a wooden pin
      const [bx, by] = R([[cx + (side ? -4 * u : 0), crown - 0.04 * HH]])[0];
      p.ell(bx, by, 0.15 * W, 0.11 * HH, col, ow * 0.8);
      p.stroke(R([[cx - 0.24 * W, crown - 0.02 * HH], [cx + 0.24 * W, crown - 0.08 * HH]]), 2.6 * u, o.hatCol ?? "#c9a46a");
    }
    if (o.hat === "guan") { // black lacquered official's cap: a raised board leaning back on top, a long hairpin through it
      const k = o.hatCol ?? "#1d1b22";
      const board = R([[cx - 0.22 * W, crown + 0.08 * HH], [cx - 0.2 * W, crown - 0.22 * HH], [cx + (side ? -0.05 : 0.02) * W, crown - 0.4 * HH], [cx + 0.2 * W, crown - 0.3 * HH], [cx + 0.24 * W, crown + 0.06 * HH]]);
      p.shadedFill(board, k, mul(k, SH_FELT), light, 0.3 * W, 0.4);
      p.poly(board, null, ow);
      p.stroke(R([[cx - 0.36 * W, crown - 0.06 * HH], [cx + 0.36 * W, crown - 0.1 * HH]]), 3 * u, "#e8c45a");
      p.stroke(R([[cx - 0.36 * W, crown - 0.06 * HH], [cx + 0.36 * W, crown - 0.1 * HH]]), 0.8 * u);
    }
    if (o.hat === "mian") { // the emperor's crown: a flat board on a cap, strings of beads hanging front and back
      const k = "#1d1b22";
      p.poly(R([[cx - 0.12 * W, crown + 0.06 * HH], [cx - 0.12 * W, crown - 0.16 * HH], [cx + 0.12 * W, crown - 0.16 * HH], [cx + 0.12 * W, crown + 0.06 * HH]]), k, ow * 0.8);
      const brd = R([[cx - 0.5 * W, crown - 0.14 * HH], [cx + 0.5 * W, crown - 0.2 * HH], [cx + 0.5 * W, crown - 0.27 * HH], [cx - 0.5 * W, crown - 0.21 * HH]]);
      p.poly(brd, k, ow);
      p.stroke(R([[cx - 0.48 * W, crown - 0.165 * HH], [cx + 0.48 * W, crown - 0.225 * HH]]), 2 * u, "#c0353a");
      for (const sx of [-0.46, -0.3, 0.3, 0.46]) {
        const [x0, y0] = R([[cx + sx * W, crown - 0.17 * HH - sx * 0.06 * HH]])[0];
        p.stroke([[x0, y0], [x0, y0 + 0.2 * HH]], 1.2 * u);
        for (let j = 0; j < 3; j++) p.dot(x0, y0 + (0.06 + j * 0.065) * HH, 3.4 * u, j % 2 ? "#5fa36a" : "#c0353a");
      }
    }
  } else if (o.hat === "hardhat") {
    // 1970 work helmet: a round dome with a centre ridge and a short brim all round
    const col = o.hatCol ?? "#f2c230", yb = crown + 0.24 * HH, deg = (a * 180) / Math.PI;
    const pts: P2[] = [];
    for (let i = 0; i <= 20; i++) { const t = rad(180 + 180 * (i / 20)); pts.push([cx + 0.4 * W * Math.cos(t), yb + 0.46 * HH * Math.sin(t)]); }
    const dome = R(pts);
    p.shadedFill(dome, col, mul(col, SH_FELT), light, 0.4 * W, 0.4);
    p.poly(dome, null, ow);
    p.stroke(R([[cx + (side ? 6 : 0) * u, yb - 0.46 * HH], [cx + (side ? 6 : 0) * u, yb - 0.08 * HH]]), 4 * u, shade(col, 0.85));
    const [bx, by] = R([[cx + (side ? 8 * u : 0), yb]])[0];
    p.ell(bx, by, (side ? 0.56 : 0.5) * W, 0.06 * HH, shade(col, 0.92), ow, 0, 360, deg);
  } else if (o.hat === "brim") {
    // 1620s wide felt hat: low round crown, broad brim tilted with the head, optional plume
    const col = o.hatCol ?? "#2b2730", yb = crown + 0.2 * HH, deg = (a * 180) / Math.PI;
    const cr = R([[cx - 0.3 * W, yb], [cx - 0.27 * W, yb - 0.36 * HH], [cx - 0.12 * W, yb - 0.46 * HH], [cx + 0.12 * W, yb - 0.46 * HH], [cx + 0.27 * W, yb - 0.36 * HH], [cx + 0.3 * W, yb]]);
    if (o.plume) {
      const [qx, qy] = R([[cx + (side ? -0.2 : 0.18) * W, yb - 0.32 * HH]])[0];
      p.poly(rotPts([[qx, qy], [qx + 0.32 * W, qy - 0.32 * HH], [qx + 0.5 * W, qy - 0.12 * HH], [qx + 0.18 * W, qy + 0.04 * HH]], a, qx, qy), o.plume, ow * 0.8);
    }
    p.shadedFill(cr, col, mul(col, SH_FELT), light, 0.3 * W, 0.4);
    p.poly(cr, null, ow);
    const [bx, by] = R([[cx + (side ? 6 * u : 0), yb + 1 * u]])[0];
    p.ell(bx, by, 0.62 * W, 0.075 * HH, shade(col, 0.85), ow, 0, 360, deg);
    p.clip(cr, () => p.band(R([[cx - 0.32 * W, yb - 0.08 * HH], [cx + 0.32 * W, yb - 0.08 * HH]]), o.plume ? "#e6b23a" : shade(col, 1.5), 0.08 * HH, 0.8 * u));
  } else if (o.hat === "crown") {
    // hair cap + a gold crown with five points and red/blue stones
    const yb = crown + 0.16 * HH, ht = 0.3 * HH, w = 0.36 * W, gold = "#f0c33c";
    const pts: P2[] = [[cx - w, yb]];
    for (let i = 0; i <= 8; i++) pts.push([cx - w + (2 * w * i) / 8, yb - (i % 2 ? 0.55 : 1) * ht]);
    pts.push([cx + w, yb]);
    const body = R(pts);
    p.shadedFill(body, gold, mul(gold, SH_FELT), light, w, 0.35);
    p.poly(body, null, ow);
    p.clip(body, () => p.band(R([[cx - w - 4 * u, yb - 0.18 * ht], [cx + w + 4 * u, yb - 0.18 * ht]]), "#d9a52a", 0.25 * ht, 0.8 * u));
    for (const [k, c] of [[-0.5, "#c0353a"], [0, "#2a5aa8"], [0.5, "#c0353a"]] as const) {
      const [gx, gy] = R([[cx + k * w, yb - 0.2 * ht]])[0];
      p.ell(gx, gy, 3.5 * u, 3.5 * u, c, 1.4 * u);
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "tricorn") {
    // 1780s three-cornered hat: low crown, brim cocked up into two side points and a front point, gold edge
    const col = o.hatCol ?? "#2b2730", yb = crown + 0.2 * HH;
    const cr = R([[cx - 0.26 * W, yb], [cx - 0.22 * W, yb - 0.3 * HH], [cx, yb - 0.38 * HH], [cx + 0.22 * W, yb - 0.3 * HH], [cx + 0.26 * W, yb]]);
    p.shadedFill(cr, col, mul(col, SH_FELT), light, 0.3 * W, 0.4);
    p.poly(cr, null, ow);
    const f = side ? 0.55 : 0;
    const brim = R([[cx - 0.62 * W, yb - 0.26 * HH], [cx - 0.3 * W, yb - 0.02 * HH], [cx + f * 0.3 * W, yb + 0.08 * HH], [cx + 0.3 * W, yb - 0.02 * HH],
      [cx + 0.62 * W, yb - 0.26 * HH], [cx + 0.42 * W, yb - 0.18 * HH], [cx + f * 0.3 * W, yb - 0.08 * HH], [cx - 0.42 * W, yb - 0.18 * HH]]);
    p.shadedFill(brim, shade(col, 0.9), mul(col, SH_FELT), light, 0.6 * W, 0.4);
    p.poly(brim, null, ow);
    p.stroke(R([[cx - 0.6 * W, yb - 0.25 * HH], [cx - 0.3 * W, yb - 0.04 * HH], [cx + f * 0.3 * W, yb + 0.06 * HH], [cx + 0.3 * W, yb - 0.04 * HH], [cx + 0.6 * W, yb - 0.25 * HH]]), 2.5 * u, o.plume ?? "#e6b23a");
  } else if (o.hat === "bicorne") {
    // the two-cornered hat worn across: a wide black crescent, a tricolour cockade
    const col = o.hatCol ?? "#2b2730", yb = crown + 0.3 * HH, w = side ? 0.5 : 0.8, pts: P2[] = [];
    for (let i = 0; i <= 24; i++) { const a = -1 + i / 12; pts.push([cx + a * w * W, yb + 0.04 * HH - 0.66 * HH * Math.sqrt(Math.max(0, 1 - Math.abs(a) ** 1.7))]); }
    for (let i = 24; i >= 0; i--) { const a = -1 + i / 12; pts.push([cx + a * w * W, yb + 0.04 * HH - 0.16 * HH * a * a]); }
    const body = R(pts);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.6 * W, 0.4);
    p.poly(body, null, ow);
    const [kx, ky] = R([[cx + 0.3 * W, yb - 0.3 * HH]])[0];
    p.ell(kx, ky, 11 * u, 11 * u, "#3f74b8", 1.8 * u); p.ell(kx, ky, 7.4 * u, 7.4 * u, "#fbf6ea", 0); p.ell(kx, ky, 3.8 * u, 3.8 * u, "#d8452f", 0);
  } else if (o.hat === "pouf") {
    // towering powdered hair with a ribbon
    const col = o.hair ?? "#f1ede4", top = crown - 0.55 * HH;
    const pts: P2[] = [];
    for (let i = 0; i <= 30; i++) { const a = rad(180 + 180 * (i / 30)); pts.push([cx + 0.46 * W * Math.cos(a) * (1 + 0.05 * Math.sin(i * 2.2)), crown + 0.25 * HH + (0.8 * HH) * Math.sin(a)]); }
    const body = R(pts);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.46 * W, 0.4);
    p.poly(body, null, ow);
    for (const [dx, dy] of [[-0.25, -0.2], [0.05, -0.38], [0.28, -0.15], [-0.08, 0.0]] as const) { const [qx, qy] = R([[cx + dx * W, crown + dy * HH]])[0]; p.arc(qx, qy, 8 * u, 6 * u, 200, 520, 1.6 * u); }
    const [rx, ry] = R([[cx + 0.2 * W, top + 0.12 * HH]])[0];
    p.ell(rx - 9 * u, ry, 10 * u, 6 * u, o.plume ?? "#e86e9a", 1.6 * u, 0, 360, -20); p.ell(rx + 9 * u, ry, 10 * u, 6 * u, o.plume ?? "#e86e9a", 1.6 * u, 0, 360, 20);
  } else if (o.hat === "franklin") {
    // bald crown, long grey hair falling from the sides to the collar
    const col = o.hair ?? "#b9b4aa", sides = side ? [-1] : [-1, 1];
    for (const s of sides) {
      const x = side ? cx - 0.2 * W : cx + s * 0.45 * W, k = side ? 1.5 : 1;
      const pts: P2[] = [[x - s * 0.1 * W * k, hc - 0.34 * HH], [x + s * 0.07 * W * k, hc - 0.22 * HH], [x + s * 0.13 * W * k, hc + 0.18 * HH], [x + s * 0.17 * W * k, hc + 0.56 * HH],
        [x + s * 0.07 * W * k, hc + 0.5 * HH], [x + s * 0.03 * W * k, hc + 0.62 * HH], [x - s * 0.04 * W * k, hc + 0.44 * HH], [x - s * 0.02 * W * k, hc + 0.05 * HH]];
      const body = R(pts);
      p.shadedFill(body, col, mul(col, SH_FELT), light, 0.2 * W, 0.4);
      p.poly(body, null, ow * 0.8);
      p.stroke(R([[x + s * 0.03 * W, hc - 0.16 * HH], [x + s * 0.08 * W, hc + 0.4 * HH]]), 1.4 * u, shade(col, 0.75));
    }
    // two thin wisps on the crown
    for (const d of [-0.08, 0.06]) p.stroke(R([[cx + d * W, crown + 0.04 * HH], [cx + (d + 0.07) * W, crown - 0.05 * HH]]), 1.6 * u, shade(col, 0.8));
  } else if (o.hat === "hood") {
    // the hood's front edge over the crown: a thick fold of cloth from ear to ear
    const col = o.hatCol ?? "#ece6d8", [bx, by] = R([[cx + (side ? -8 * u : 0), crown + 0.34 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.36 * HH, side ? 190 : 196, side ? 300 : 344, 10 * u, col);
    p.arc(bx, by, 0.5 * W + 5 * u, 0.36 * HH + 5 * u, side ? 190 : 196, side ? 300 : 344, 1.4 * u);
    p.arc(bx, by, 0.5 * W - 5 * u, 0.36 * HH - 5 * u, side ? 190 : 196, side ? 300 : 344, 1.2 * u, shade(col, 0.7));
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer (or a paint brush) the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number] | ["brush", number] | "iceblock" | "paper";

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "lift"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** sit mode on a chair: length of the hanging shins in head heights (0 = sitting on the floor) */
  shins?: number;
  /** standing or walking: how far apart the feet are (1 = normal, 0.1 = one in front of the other on a rope) */
  stance?: number;
  /** pose an arm freely: the hand at [x in u from the body axis, y in head heights below the shoulder], the elbow the same
   *  way, and something drawn in the hand (id names the drawing: it is part of the sprite's cache key) */
  hands?: { side: -1 | 1; at: [number, number]; elbow?: [number, number]; id?: string; draw?: (p: Pen, x: number, y: number, u: number) => void; back?: boolean }[];
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, shins = 0, stance = 1, hands } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const seat = mode === "sit" ? sole - shins * HH : sole;
  const torsoBot = mode === "sit" ? seat - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = o.arm ?? mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * (shins ? 34 : 44) * u, seat - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      if (shins) {
        const a: P2 = [f[0] + side * 2 * u, sole - 4 * u];
        p.stroke([f, a], legW, legCol);
        footStroke(p, [a[0] - side * 3 * u, a[1]], [a[0] + side * 13 * u, a[1] + 0.5 * u], footW, footCol);
      } else footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u * stance, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  // both hands pushed flat up over the head (lifting a lid, holding up a ceiling): elbows out, palms above the crown
  else if (mode === "lift") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.2 * T.a + 10 * u), sh(side)[1] - 0.62 * HH], [tcx + side * (0.85 * T.a + 4 * u), sh(side)[1] - 1.55 * HH]], front: false });
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (prop === "iceblock") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u, S[1] - 0.22 * HH], [tcx + 1.12 * T.a + 12 * u, S[1] - 0.62 * HH]], front: true });
    } else if (prop === "paper") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.42 * HH], [tcx + 0.35 * T.a, S[1] + 0.3 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const held: { a: Arm; h: NonNullable<FrontOpts["hands"]>[number] }[] = [];
  for (const h of hands ?? []) {
    const i = arms.findIndex((a) => (a.pts[0][0] - tcx) * h.side > 0);
    if (i >= 0) arms.splice(i, 1);
    const S = sh(h.side), hd: P2 = [300 + h.at[0] * u, S[1] + h.at[1] * HH];
    const el: P2 = h.elbow ? [300 + h.elbow[0] * u, S[1] + h.elbow[1] * HH] : [(S[0] + hd[0]) / 2 + h.side * 14 * u, (S[1] + hd[1]) / 2 + 0.08 * HH];
    const a: Arm = { pts: [S, el, hd], front: false };
    if (h.back) arms.push(a); else held.push({ a, h });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  if (o.cane && mode === "stand") { // bamboo walking stick in the left hand
    const h = arms[0].pts[2];
    const top: P2 = [h[0] - 1 * u, h[1] - 0.14 * HH], tip: P2 = [h[0] - 9 * u, sole - 2 * u];
    p.band([top, tip], "#d9b25a", 3.6 * u, 1.4 * u, "round");
    for (const k of [0.28, 0.55, 0.8]) { const q = lerp2(top, tip, k); p.stroke([[q[0] - 3 * u, q[1]], [q[0] + 3 * u, q[1]]], 1.4 * u, "#8a6a2a"); }
    p.ell(top[0], top[1], 4 * u, 3.4 * u, "#8a5a2a", 1.8 * u);
    p.dot(h[0], h[1], 5.5 * u);
  }
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "iceblock") { // a block of pond ice held up high
      const b = 26 * u, cy = hy - b * 0.85;
      p.poly([[hx - b, cy - b * 0.55], [hx - b * 0.55, cy - b * 1.05], [hx + b * 1.15, cy - b * 1.05], [hx + b * 0.7, cy - b * 0.55]], "#e8fbff", 2.2 * u);
      p.poly([[hx - b, cy - b * 0.55], [hx + b * 0.7, cy - b * 0.55], [hx + b * 0.7, cy + b * 0.9], [hx - b, cy + b * 0.9]], "#9fdcf2", 2.4 * u);
      p.poly([[hx + b * 0.7, cy - b * 0.55], [hx + b * 1.15, cy - b * 1.05], [hx + b * 1.15, cy + b * 0.42], [hx + b * 0.7, cy + b * 0.9]], "#6fb8dc", 2.2 * u);
      p.stroke([[hx - b * 0.7, cy - b * 0.2], [hx - b * 0.2, cy - b * 0.35]], 2.4 * u, "#ffffff");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "paper") { // a folded newspaper
      p.poly([[hx - 30 * u, hy - 44 * u], [hx + 26 * u, hy - 48 * u], [hx + 30 * u, hy + 18 * u], [hx - 26 * u, hy + 22 * u]], "#f3ecd8", 2.2 * u);
      p.stroke([[hx - 20 * u, hy - 34 * u], [hx + 18 * u, hy - 37 * u]], 5 * u, "#3a3440");
      for (let k = 0; k < 4; k++) p.stroke([[hx - 20 * u, hy - 20 * u + 10 * k * u], [hx + 20 * u, hy - 23 * u + 10 * k * u]], 1.6 * u, "#8a8478");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      if (prop[0] === "brush") { // a wide paint brush: a tin ferrule, a block of bristles dipped in paint
        p.poly(Rh([[hx - 13 * u, hy - 54 * u], [hx + 13 * u, hy - 54 * u], [hx + 11 * u, hy - 42 * u], [hx - 11 * u, hy - 42 * u]]), "#b8bcc4", 2 * u);
        p.poly(Rh([[hx - 14 * u, hy - 72 * u], [hx + 14 * u, hy - 72 * u], [hx + 13 * u, hy - 54 * u], [hx - 13 * u, hy - 54 * u]]), "#5a3e2a", 2 * u);
        p.poly(Rh([[hx - 14 * u, hy - 80 * u], [hx + 14 * u, hy - 80 * u], [hx + 14 * u, hy - 70 * u], [hx - 14 * u, hy - 70 * u]]), "#c8b48a", 1.8 * u);
      } else
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  for (const { a, h } of held) { if (!h.draw) { drawArm(a); continue; } p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); h.draw(p, a.pts[2][0], a.pts[2][1], u); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", o.noBrows);
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = o.arm ?? mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- the Vasa cast (1620s) ----------------
export const KING: Outfit = { jacket: "#c9a46a", pants: "#3a3550", boots: "#5a3b2a", hat: "crown", sash: "#2a5aa8", sword: true, moustache: "#8a5a2a", build: "stout", buttons: "#e8c45a" };
export const ADMIRAL: Outfit = { jacket: "#1f3f7a", pants: "#2a2f45", boots: INK, hat: "brim", hatCol: "#1d1b26", plume: "#f4f1ea", sash: "#e8c45a", sword: true, moustache: "#3a2a20", build: "stout", buttons: "#e8c45a" };
export const sailor = (v = 0): Outfit => {
  const coats = ["#6b7f99", "#8a6a4a", "#7d8a6a", "#a35a4a"], caps = ["#c0353a", "#2a5aa8", "#e2d6b8", "#3a6a4a"];
  const o: Outfit = { jacket: coats[v % 4], pants: "#d8cfb8", boots: "#4a3426", hat: "cap", cap: caps[(v * 3) % 4], skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  return o;
};
export const builder = (v = 0, promoted = false): Outfit => ({
  jacket: ["#9a6a3e", "#7a5a3a"][v % 2], pants: "#5a4a3a", boots: "#4a3426", hat: "brim", hatCol: ["#6a4a30", "#4a3a30"][v % 2],
  skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#5a3b2a" : undefined, build: v % 2 ? "stout" : "adult",
  ...(promoted ? { sash: "#c0353a", buttons: "#e8c45a", plume: "#e8c45a" } : {}),
});
export const JUDGE = (v = 0): Outfit => ({ jacket: "#2b2730", pants: "#2b2730", boots: INK, hat: "brim", hatCol: "#1d1b26", buttons: "#f4f1ea", skin: SKINS[(v + 2) % 4], moustache: v % 2 ? "#cfcac0" : "#3a2a20", build: "stout" });
export const folk1628 = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "brim", hatCol: ["#3a3040", "#5a4030", "#2b2730"][v % 3] };
};
export const tourist = (v = 0): Outfit => {
  const coats = ["#e2453c", "#2fa0c8", "#f2b632", "#5aa84a", "#7b5ac9", "#f08a2c"];
  const o: Outfit = { jacket: coats[v % 6], pants: ["#3b5b9a", "#3b3f52", "#c9b48a"][v % 3], boots: "#f4f1ea", skin: SKINS[v % 4] };
  return v % 3 === 0 ? { ...o, hat: "cap", cap: coats[(v + 2) % 6] } : { ...o, hat: "hair", hair: ["#5a3b2a", "#2a201a", "#c9953a", "#8a4a2a"][v % 4] };
};

/** cross-section of a boat on a 900 x 900 canvas, heeled by `ang` rad: a heavy load low in the hull (ballast stones)
 *  or high on deck (cannons) shows where the weight sits; a curved arrow when it rights itself */
export const fxBallast = (p: Pen, ang: number, high: boolean, arrow: number) => {
  const c: P2 = [450, 470], R = (q: P2[]) => rotPts(q, ang, c[0], c[1]);
  p.poly([[40, 520], [860, 520], [860, 900], [40, 900]], "#4f9bd6", 0);
  p.stroke([[40, 520], [860, 520]], 8, "#2c6aa8");
  const hull = R([[230, 300], [670, 300], [640, 520], [560, 640], [340, 640], [260, 520]]);
  p.poly(hull, "#8a5a35", 12);
  p.poly(R([[250, 300], [650, 300], [650, 330], [250, 330]]), "#d9b98a", 8);
  p.stroke(R([[450, 300], [450, 60]]), 14);
  p.poly(R([[460, 80], [640, 150], [460, 230]]), "#efe4c9", 8);
  if (high) {
    for (const x of [300, 370, 530, 600]) p.ell(...R([[x, 270]])[0], 34, 24, "#3a3a44", 7);
  } else {
    for (const [x, y] of [[390, 600], [450, 590], [510, 600], [420, 560], [480, 560]] as const) p.ell(...R([[x, y]])[0], 34, 26, "#7d7a74", 7);
  }
  if (arrow > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i <= 12; i++) { const b = rad(-150 + 120 * (i / 12) * arrow); pts.push([450 + 330 * Math.cos(b), 470 + 330 * Math.sin(b)]); }
    p.stroke(pts, 16, "#f2c230");
    const [ex, ey] = pts[pts.length - 1], b = rad(-150 + 120 * arrow + 90);
    p.poly([[ex + 30 * Math.cos(b - 1.2), ey + 30 * Math.sin(b - 1.2)], [ex + 46 * Math.cos(b), ey + 46 * Math.sin(b)], [ex + 30 * Math.cos(b + 1.2), ey + 30 * Math.sin(b + 1.2)]], "#f2c230", 8);
  }
};
/** thought bubble with a crowned head and a big tick, on a 600 x 600 canvas */
export const fxThought = (p: Pen, pop: number) => {
  const s = pop;
  p.ell(300, 260, 240 * s, 200 * s, "#ffffff", 10);
  p.ell(150, 500, 34 * s, 28 * s, "#ffffff", 8); p.ell(95, 560, 18 * s, 15 * s, "#ffffff", 6);
  if (s < 0.6) return;
  p.ell(250, 290, 80, 74, SKIN, 8);
  p.dot(225, 280, 8); p.dot(272, 280, 8);
  p.stroke([[228, 318], [270, 318]], 6, "#8a5a2a");
  p.poly([[180, 230], [190, 170], [215, 205], [250, 160], [285, 205], [310, 170], [320, 230]], "#f0c33c", 8);
  p.stroke([[350, 280], [395, 330], [470, 190]], 30, "#3aa04a");
};
/** a sheet of paper with a drawn ship and a big tick, on a 500 x 400 canvas */
export const fxPlan = (p: Pen, tick: number) => {
  p.poly([[30, 40], [470, 20], [480, 370], [20, 380]], "#f4ecd8", 10);
  p.poly([[110, 250], [380, 250], [350, 310], [140, 310]], "#8a5a35", 7);
  p.stroke([[250, 250], [250, 80]], 7); p.stroke([[170, 250], [170, 110]], 7);
  for (const x of [150, 200, 250, 300, 340]) { p.dot(x, 270, 7, "#2b2730"); p.dot(x, 230, 7, "#2b2730"); }
  if (tick > 0) p.stroke([[300, 200], [350, 260], [350 + 90 * tick, 260 - 140 * tick]], 26, "#c0353a");
};
/** wind streaks on a 800 x 300 canvas, t 0..1 */
export const fxWind = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const y = 50 + i * 65, x0 = -200 + 900 * t + (i % 2) * 120, pts: P2[] = [];
    for (let k = 0; k <= 10; k++) { const x = x0 + k * 28; pts.push([x, y + 12 * Math.sin(k * 0.6 + i)]); }
    if (i === 1) for (let k = 0; k <= 8; k++) { const b = rad(k * 40); pts.push([x0 + 300 + 30 * Math.cos(b), y - 30 + 30 * Math.sin(b)]); }
    p.stroke(pts, 9, "#ffffff");
  }
};
/** water rushing into a gunport, on a 400 x 400 canvas, t 0..1 */
export const fxPour = (p: Pen, t: number) => {
  const w = 0.6 + 0.4 * Math.sin(t * Math.PI * 6);
  p.poly([[40, 80], [360, 80], [300, 330], [100, 330]], "#8fd0f5", 9);
  for (let i = 0; i < 4; i++) p.stroke([[90 + i * 70, 110 + 20 * w], [110 + i * 70, 300]], 7, "#e8f6ff");
  for (let i = 0; i < 6; i++) { const a = rad(200 + i * 28), d = 150 + 50 * w; p.ell(200 + d * Math.cos(a) * 0.6, 120 + d * 0.3 * Math.sin(a), 18, 22, "#bfe8ff", 6); }
};
/** god rays from behind a cloud on a 800 x 800 canvas */
export const fxRays = (p: Pen, t: number) => {
  for (let i = 0; i < 7; i++) {
    const a = rad(55 + i * 12 + 2 * Math.sin(t * 2 + i));
    p.poly([[400, 260], [400 + 900 * Math.cos(a - 0.04), 260 + 900 * Math.sin(a - 0.04)], [400 + 900 * Math.cos(a + 0.04), 260 + 900 * Math.sin(a + 0.04)]], "rgba(255,240,180,0.55)", 0);
  }
  for (const [x, y, r] of [[300, 260, 110], [420, 220, 140], [540, 270, 105], [400, 300, 120]] as const) p.ell(x, y, r, r * 0.7, "#ffffff", 0);
};
/** a gold medal on a ribbon, on a 200 x 300 canvas */
export const fxMedal = (p: Pen) => {
  p.poly([[60, 10], [100, 150], [140, 10]], "#c0353a", 7);
  p.ell(100, 200, 70, 70, "#f0c33c", 9);
  const pts: P2[] = [];
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 20 : 45, b = rad(k * 36 - 90); pts.push([100 + r * Math.cos(b), 200 + r * Math.sin(b)]); }
  p.poly(pts, "#fff3b0", 5);
};

// ---------------- the 1783 cast (balloon short) ----------------
export const LOUIS: Outfit = { jacket: "#2f4fa8", pants: "#f1ede4", boots: "#2b2730", hat: "crown", sash: "#c0353a", sword: true, build: "stout", buttons: "#e8c45a" };
export const QUEEN: Outfit = { jacket: "#e889a8", pants: "#e889a8", boots: "#f4f1ea", hat: "pouf", hair: "#f1ede4", dress: "#f2a6be", plume: "#6fb3e0", buttons: "#f4f1ea" };
/** the two balloon makers: Joseph (stout, brown coat) and Etienne (green coat), tricorns */
export const BROTHER = (v = 0): Outfit => v === 0
  ? { jacket: "#8a5a35", pants: "#d8cfb8", boots: "#2b2730", hat: "tricorn", hatCol: "#2b2730", build: "stout", moustache: undefined, buttons: "#e8c45a", skin: "#f5c9a0" }
  : { jacket: "#2f6a4a", pants: "#d8cfb8", boots: "#2b2730", hat: "tricorn", hatCol: "#3a3040", buttons: "#d9dde0" };
/** courtiers and townsfolk of 1783 */
export const folk1783 = (v = 0): Outfit => {
  const coats = ["#c0353a", "#3f6fb5", "#e2a33a", "#5d7a3a", "#8c3b8a", "#2f8a8a"];
  const o: Outfit = { jacket: coats[v % 6], pants: ["#f1ede4", "#3b3f52", "#d8cfb8"][v % 3], boots: "#2b2730", skin: SKINS[v % 4] };
  if (v % 3 === 1) return { ...o, hat: "pouf", hair: "#f1ede4", dress: ["#f2a6be", "#9fd0f0", "#f6d36b"][v % 3], plume: coats[(v + 2) % 6] };
  return { ...o, hat: "tricorn", hatCol: ["#2b2730", "#3a3040", "#4a3426"][v % 3] };
};
/** the rope men in work clothes */
export const ropeman = (v = 0): Outfit => ({ jacket: ["#b5653f", "#6b7f99", "#8a6a4a"][v % 3], pants: "#5a4a3a", boots: "#4a3426", hat: "cap", cap: ["#c0353a", "#2a5aa8", "#3a6a4a"][v % 3], skin: SKINS[(v + 1) % 4] });
/** the first human balloonists (November 1783) */
export const AERONAUT = (v = 0): Outfit => ({ jacket: v ? "#3f6fb5" : "#c0353a", pants: "#f1ede4", boots: "#2b2730", hat: "tricorn", hatCol: "#2b2730", skin: SKINS[v ? 0 : 1] });

// ---------------- the 1859 cast (Big Ben short) ----------------
/** the clock's designer: stout, top hat, plum coat, big ginger beard (our own caricature, not a likeness) */
export const DESIGNER: Outfit = { jacket: "#5a3a6a", pants: "#6b6b72", boots: "#2b2730", hat: "tophat", build: "stout", beard: "#b5652a", moustache: "#b5652a", buttons: "#e8c45a", skin: "#f5c9a0" };
/** the two bell makers: leather-brown and slate work coats, flat caps */
export const MAKER = (v = 0): Outfit => v === 0
  ? { jacket: "#8a5a35", pants: "#4a3a2a", boots: "#3a2a20", hat: "cap", cap: "#4a3426", moustache: "#3a2a20", skin: SKINS[1] }
  : { jacket: "#5d6b7a", pants: "#4a3a2a", boots: "#3a2a20", hat: "cap", cap: "#2f3a44", skin: SKINS[2] };
/** Members of Parliament: dark frock coats, top hats */
export const MEMBER = (v = 0): Outfit => ({ jacket: ["#2b2f3a", "#3a2f2a", "#2f3a33", "#3a3550"][v % 4], pants: ["#5a5a62", "#6b6458", "#4a4f5a"][v % 3], boots: "#2b2730",
  hat: "tophat", skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#5a3b2a" : undefined, beard: v % 4 === 2 ? "#8a8a8a" : undefined, buttons: "#d9dde0" });
/** the treasurer: stout, grey whiskers */
export const TREASURER: Outfit = { jacket: "#2f4a3a", pants: "#5a5a62", boots: "#2b2730", hat: "tophat", build: "stout", moustache: "#9a9a9a", skin: SKINS[0], buttons: "#e8c45a" };
/** the young engineer with the bright idea (1863): blue coat, no hat */
export const ENGINEER: Outfit = { jacket: "#3f6fb5", pants: "#5a4a3a", boots: "#3a2a20", hat: "hair", hair: "#3a2a20", skin: SKINS[0] };

// ---------------- "Get a Whale of a Deal" (Oregon, 1970) ----------------
/** the highway engineer: white hard hat, short-sleeved pale-blue shirt, dark tie, brown trousers */
export const HWY_ENG: Outfit = { jacket: "#a9c8e6", pants: "#6b5a44", boots: "#3a2a20", hat: "hardhat", hatCol: "#f4f1ea", buttons: "#2b2f3a", skin: SKINS[0], build: "stout" };
/** highway crew: yellow hard hats, orange or green work shirts */
export const HWY_CREW = (v = 0): Outfit => ({ jacket: ["#e8792e", "#5f8a3a", "#d9a441"][v % 3], pants: "#4a5a72", boots: "#4a3426", hat: "hardhat", hatCol: "#f2c230", skin: SKINS[(v + 1) % 4] });
/** the veteran who warned them: plaid-red jacket, olive cap, grey moustache */
export const VETERAN: Outfit = { jacket: "#b5453f", pants: "#5a5a62", boots: "#3a2a20", hat: "cap", cap: "#5f6b3a", moustache: "#9a9a9a", skin: SKINS[1], build: "stout" };
/** the TV reporter (brown suit, big hair) and the cameraman (blue cap) */
export const REPORTER: Outfit = { jacket: "#8a5a35", pants: "#8a5a35", boots: "#2b2730", hat: "hair", hair: "#3a2a20", buttons: "#e8c45a", skin: SKINS[0] };
export const CAMERAMAN: Outfit = { jacket: "#d9a441", pants: "#3b5b9a", boots: "#3a2a20", hat: "cap", cap: "#2a5aa8", skin: SKINS[3] };
/** 1970 onlookers: mustard, orange, avocado, brown; hair or caps */
export const ONLOOKER = (v = 0): Outfit => {
  const o: Outfit = { jacket: ["#d9a441", "#e8792e", "#8a9a3a", "#8a5a35", "#c25a7a", "#3f86d6"][v % 6], pants: ["#3b5b9a", "#6b5a44", "#4a4f5a"][v % 3], boots: "#3a2a20",
    hat: v % 3 === 2 ? "cap" : "hair", hair: ["#3a2a20", "#b5652a", "#e0c06a", "#5a3b2a"][v % 4], cap: ["#c0353a", "#2a5aa8"][v % 2], skin: SKINS[v % 4] };
  return v % 4 === 1 ? { ...o, dress: ["#e8792e", "#c25a7a", "#d9a441"][v % 3], hat: "hair" } : o;
};
export const KETCHUP_KID: Outfit = { jacket: "#f4f1ea", pants: "#3b5b9a", boots: "#e2453c", hat: "cap", cap: "#e2453c", build: "kid", skin: SKINS[1] };

// ---- Gimli cast ----
/** the captain (experienced glider pilot): white shirt, navy trousers, peaked cap, gold buttons */
export const CAPTAIN: Outfit = { jacket: "#f4f1ea", pants: "#2b3a5a", boots: "#1e2026", hat: "cap", cap: "#2b3a5a", buttons: "#e8c45a", skin: SKINS[0], build: "stout" };
/** the first officer (once stationed at Gimli): same uniform, moustache */
export const FIRST_OFF: Outfit = { jacket: "#f4f1ea", pants: "#2b3a5a", boots: "#1e2026", hat: "cap", cap: "#2b3a5a", buttons: "#e8c45a", moustache: "#3a2a20", skin: SKINS[2] };
/** ground crew mechanic: blue overalls, red cap */
export const MECHANIC = (v = 0): Outfit => ({ jacket: ["#3f6fb5", "#e8792e"][v % 2], pants: ["#3f6fb5", "#e8792e"][v % 2], boots: "#3a2a20", hat: "cap", cap: ["#e2453c", "#2b2f3a"][v % 2], skin: SKINS[(v + 1) % 4] });
/** race marshal with the chequered flag */
export const FLAGMAN: Outfit = { jacket: "#f4f1ea", pants: "#1e2026", boots: "#1e2026", hat: "cap", cap: "#1e2026", skin: SKINS[3] };
/** racing drivers in fire suits and helmets */
export const RACER = (v = 0): Outfit => ({ jacket: ["#e2453c", "#2a6cc8", "#f2c230", "#2f9a5a"][v % 4], pants: ["#e2453c", "#2a6cc8", "#f2c230", "#2f9a5a"][v % 4], boots: "#1e2026", hat: "hardhat", hatCol: "#f4f1ea", skin: SKINS[v % 4] });
/** passengers (1983 travel clothes) */
export const PASSENGER = (v = 0): Outfit => tourist(v + 1);

// ---- Dragons cast (Han dynasty, 132 AD; 2005 lab) ----
/** Zhang Heng: teal robe, black official's cap, long beard */
export const ZHANG: Outfit = { jacket: "#2f6f78", pants: "#2f6f78", dress: "#2f6f78", boots: "#2b2328", hat: "guan", hair: "#2b2328", beard: "#2b2328", moustache: "#2b2328", skin: SKINS[1], buttons: "#e8c45a", sash: "#e8c45a" };
/** the emperor: yellow robe, the beaded crown */
export const EMPEROR: Outfit = { jacket: "#e0a83a", pants: "#e0a83a", dress: "#e0a83a", boots: "#2b2328", hat: "mian", hair: "#2b2328", moustache: "#2b2328", skin: SKINS[0], build: "stout", sash: "#c0353a" };
/** the two smug rivals: purple and rust robes, official's caps, thin moustaches */
export const RIVAL = (v = 0): Outfit => ({ jacket: ["#7a3f8f", "#a8443a"][v % 2], pants: ["#7a3f8f", "#a8443a"][v % 2], dress: ["#7a3f8f", "#a8443a"][v % 2], boots: "#2b2328",
  hat: "guan", hair: "#2b2328", moustache: "#2b2328", skin: SKINS[(v + 2) % 4], build: v ? "stout" : "adult", sash: "#2b2328" });
/** courtiers: robes in six colours, caps or topknots */
export const COURTIER = (v = 0): Outfit => {
  const c = ["#3f6fb5", "#5f8a3a", "#b5653f", "#d9a441", "#4a7f8a", "#8a5a9a"][v % 6];
  return { jacket: c, pants: c, dress: v % 4 === 3 ? "#e889a8" : c, boots: "#2b2328", hat: v % 3 === 1 ? "topknot" : "guan", hair: "#2b2328", skin: SKINS[v % 4], moustache: v % 4 === 0 ? "#2b2328" : undefined };
};
/** palace guard: red-brown tunic, dark trousers, topknot */
export const GUARD: Outfit = { jacket: "#9a3a2a", pants: "#3a2f2a", boots: "#2b2328", hat: "topknot", hair: "#2b2328", belt: "#2b2328", skin: SKINS[1], build: "stout" };
/** the messenger: dusty ochre tunic, topknot */
export const RIDER: Outfit = { jacket: "#3b6fb0", pants: "#5a4a3a", boots: "#3a2a20", hat: "topknot", hair: "#2b2328", belt: "#7a4a30", skin: SKINS[3] };
/** 2005 scientists in lab coats */
export const SCIENTIST = (v = 0): Outfit => ({ jacket: "#f4f6f8", pants: ["#3b5b9a", "#5a5a62", "#6b5a44"][v % 3], boots: "#2b2328", hat: "hair", hair: ["#1d1b22", "#3a2a20", "#5a5a5a", "#1d1b22"][v % 4],
  skin: SKINS[(v + 1) % 4], buttons: "#c9ced6", dress: v % 3 === 2 ? "#f4f6f8" : undefined });
/** the farmer on the hillside: blue jacket, straw hat */
export const FARMER: Outfit = { jacket: "#5a7fa0", pants: "#3b4a5a", boots: "#3a2a20", hat: "conical", skin: SKINS[1] };

// ---------------- Franklin cast (1757-1775 London; the Roman note; Rayleigh 1890) ----------------
/** Franklin: plum-brown frock coat, long grey side hair, round spectacles, stout (our own caricature) */
export const FRANKLIN: Outfit = { jacket: "#8c4a55", pants: "#6b5240", boots: "#2b2328", hat: "franklin", hair: "#c3bdb0", specs: true, build: "stout", buttons: "#e8c45a", sash: undefined, skin: SKINS[0] };
export const FRANKLIN_CANE: Outfit = { ...FRANKLIN, cane: true };
/** a ship's captain of the 1750s: navy coat, tricorn, gold buttons */
export const SEA_CAPTAIN: Outfit = { jacket: "#24457a", pants: "#e8dfc8", boots: "#2b2730", hat: "tricorn", hatCol: "#1d1b26", buttons: "#e8c45a", moustache: undefined, skin: SKINS[1], build: "stout" };
/** the ship's cook: off-white apron coat, red cap */
export const COOK: Outfit = { jacket: "#e9e0c9", pants: "#5a4a3a", boots: "#3a2a20", hat: "cap", cap: "#b5453f", skin: SKINS[3], moustache: "#3a2a20", build: "stout" };
/** deck hands */
export const TAR = (v = 0): Outfit => ({ jacket: ["#3f6fb5", "#5f8a3a", "#b5653f"][v % 3], pants: "#d8cfb8", boots: "#3a2a20", hat: "cap", cap: ["#b5453f", "#2b3a5a"][v % 2], skin: SKINS[(v + 1) % 4] });
/** Lord Rayleigh: dark frock coat, dark hair, beard */
export const RAYLEIGH: Outfit = { fringe: 0.21, jacket: "#39435a", pants: "#6b6458", boots: "#2b2730", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", beard: "#5a3b2a", buttons: "#d9dde0", skin: SKINS[0] };
