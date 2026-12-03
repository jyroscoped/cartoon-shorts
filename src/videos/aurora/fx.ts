// Effect drawings for "Powered by the Sky" (flat ink cards, no words): sparks, a zap, a flame, an idea "!", a glowing
// pulse on the wire, the white flare patches on Carrington's board, a frying pan, and the explainer cards (the globe with
// the aurora reaching Cuba, the Sun's cloud hitting Earth's field, a magnet beside a wire, the bicycle dynamo, the whole
// planet as a magnet under the telegraph wires, a solar cell lighting a bulb).
import { Pen, INK } from "./toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BLUE = "#2f6fc8", SKYN = "#1d2b55", AUR = "#3ee89a", AUR_R = "#e0507a", COPPER = "#c8743a", SUNC = "#ffb02a";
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
const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, col: string, ol = 6) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * 0.45, w * 2.6);
  const c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number): P2 => [x0 + c * u - s * v, y0 + s * u + c * v];
  p.poly([P(0, -w / 2), P(L - h, -w / 2), P(L - h, -w * 1.25), P(L, 0), P(L - h, w * 1.25), P(L - h, w / 2), P(0, w / 2)], col, ol);
};
/** a jagged lightning bolt from (x0,y0) to (x1,y1) */
const bolt = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, seed: number, col = "#fff6a0") => {
  const pts: P2[] = [];
  const n = 6, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let k = 0; k <= n; k++) { const u = k / n, j = k && k < n ? (Math.sin(seed * 7.1 + k * 4.3) * 0.5) * L * 0.18 : 0; pts.push([x0 + dx * u + nx * j, y0 + dy * u + ny * j]); }
  p.stroke(pts, w + 8, INK); p.stroke(pts, w, col);
};

// ---------------- small world fx ----------------
/** sleepy z's rising from a dozing miner */
export const fxZzz = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.5 + k / 3) % 1, x = 90 + 120 * u + 30 * Math.sin(u * 6 + k), y = 380 - 300 * u, s = 26 + 40 * u;
    p.stroke([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], 7 + 4 * u, "#f4f1ea");
    p.stroke([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], 3, INK);
  }
};
/** electric sparks spitting out (u 0..1 over a burst), 500 x 500 */
export const fxSparks = (p: Pen, u: number, seed: number, col = "#bfe8ff") => {
  const k = 1 - u;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + seed * 1.7 + Math.sin(i * 3.1 + seed) * 0.3, r0 = 40 + 160 * u, r1 = r0 + 70 * k + 20;
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 9 * k + 3, INK);
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 5 * k + 1.5, col);
  }
  if (u < 0.5) sparkle(p, 250, 250, 70 * (1 - 2 * u) + 20, "#ffffff");
};
/** a zap: bolts all round a body (500 x 700) */
export const fxZap = (p: Pen, ph: number) => {
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + ph * 2.1, x0 = 250 + 120 * Math.cos(a), y0 = 350 + 220 * Math.sin(a);
    bolt(p, x0, y0, 250 + 230 * Math.cos(a + 0.2), 350 + 320 * Math.sin(a + 0.2), 10, ph * 10 + k, k % 2 ? "#fff6a0" : "#bfe8ff");
  }
};
/** a flickering flame (300 x 500, base at the bottom), size 0..1 */
export const fxFlame = (p: Pen, t: number, size: number) => {
  if (size < 0.03) return;
  const g = p.g; g.save(); g.translate(150, 480); g.scale(size, size);
  const lick = (w: number, h: number, col: string, ph: number) => {
    const pts: P2[] = [];
    for (let k = 0; k <= 16; k++) { const u = k / 16, a = u * Math.PI; const r = Math.sin(a) ** 0.8; pts.push([-w * Math.cos(a) * (1 - 0.15 * Math.sin(t * 11 + ph)), -h * r * (0.3 + 0.7 * Math.sin(a * 0.5 + 0.0)) ]); }
    const tip: P2 = [12 * Math.sin(t * 9 + ph), -h * (1.05 + 0.08 * Math.sin(t * 13 + ph))];
    p.poly([[-w, 0], [-w * 0.9, -h * 0.4], [-w * 0.45, -h * 0.75], tip, [w * 0.45, -h * 0.72], [w * 0.92, -h * 0.38], [w, 0], [0, 18]], col, 6);
    void pts;
  };
  lick(120, 420, "#f2702a", 0);
  lick(85, 300, "#ffb02a", 1.3);
  lick(45, 170, "#fff0a0", 2.1);
  g.restore();
};
/** the idea "!" in a round bubble, popping in */
export const fxBang = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(200, 200); g.scale(pop, pop); g.translate(-200, -200);
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
  g.restore();
};
/** a soft glowing ball of current travelling along the wire (256 x 256) */
export const fxGlow = (p: Pen, col = "#bff8d8", edge = "rgba(120,255,190,0)") => {
  const g = p.g, grd = g.createRadialGradient(128, 128, 4, 128, 128, 124);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.25, col); grd.addColorStop(1, edge);
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
};
/** the two white flare patches over the spot group on the board (512 x 512 in board texture pixels), u = brightness 0..1 */
export const fxFlarePatches = (p: Pen, u: number) => {
  if (u < 0.02) return;
  const g = p.g;
  for (const [x, y, r] of [[300, 236, 70], [344, 254, 52]] as const) {
    const rr = 0.5 * r * (0.55 + 0.45 * u), grd = g.createRadialGradient(x, y, rr * 0.2, x, y, rr * 1.6);
    grd.addColorStop(0, `rgba(255,255,240,${u})`); grd.addColorStop(0.55, `rgba(255,236,150,${0.85 * u})`); grd.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, rr * 1.6, 0, TAU); g.fill();
    p.ell(x, y, rr * 0.75, rr * 0.55, `rgba(255,255,255,${u})`, 0, 0, 360, 0.4);
  }
};
/** a frying pan with two eggs and bacon, sizzling (400 x 300, seen from above at a slant) */
export const fxPan = (p: Pen, t: number) => {
  p.line([[300, 160], [395, 120]], "#2b2f3a", 26);
  p.ell(180, 170, 160, 95, "#3a3f4a", 9);
  p.ell(180, 165, 136, 76, "#2b2f3a", 0);
  for (const [x, y] of [[130, 150], [220, 180]] as const) { p.ell(x, y, 50, 32, "#fbf8f1", 5); p.ell(x + 4, y - 2, 18, 15, "#f6b81a", 4); }
  p.poly([[110, 205], [210, 215], [205, 232], [106, 222]], "#c8564a", 4);
  for (let k = 0; k < 4; k++) { const u = (t * 1.3 + k / 4) % 1, x = 90 + k * 60, y = 120 - 110 * u; p.arc(x + 10 * Math.sin(u * 9 + k), y, 14, 22, 200, 340, 4, `rgba(255,255,255,${0.8 * (1 - u)})`); }
};
/** a puff of grey smoke (300 x 300), u = age 0..1 */
export const fxSmoke = (p: Pen, u: number) => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(90,90,100,${a})`, 0);
};

// ---------------- explainer cards (900 x 1400) ----------------
/** the globe at night: the aurora oval round the north pole spreads south over North America to Cuba (u 0..1) */
export const fxGlobeCard = (p: Pen, u: number, ring: number) => {
  card(p, "#101a3a");
  const cx = 450, cy = 760, R = 360;
  // stars
  for (let k = 0; k < 40; k++) { const x = 80 + ((k * 211) % 740), y = 90 + ((k * 137) % 260); p.dot(x, y, 3 + (k % 3), "#f6eedb"); }
  p.ell(cx, cy, R, R, "#2c5aa8", 12);
  p.clip(circ(cx, cy, R), () => {
    // North America (left half), Greenland, a bit of Europe; Cuba as a small island near the bottom
    p.poly([[170, 520], [280, 440], [420, 430], [470, 480], [430, 560], [470, 640], [440, 720], [380, 800], [350, 880], [300, 860], [250, 760], [200, 690], [160, 600]], "#5f9a4a", 6);
    p.poly([[500, 380], [580, 360], [600, 430], [540, 470], [500, 440]], "#e8eef2", 5);
    p.poly([[700, 470], [790, 450], [830, 560], [760, 600], [700, 560]], "#5f9a4a", 6);
    p.poly([[400, 930], [470, 916], [520, 934], [470, 946]], "#5f9a4a", 5);
    // the aurora oval: a ring round the pole (top), reaching further south as u grows
    const reach = 120 + 360 * u;
    for (let k = 0; k < 3; k++) {
      const rr = reach + k * 28, a = 0.75 - 0.2 * k;
      p.arc(cx, cy - R + 70, rr * 1.15, rr, 0, 360, 34 - k * 8, k === 2 ? `rgba(224,80,122,${a * u})` : `rgba(62,232,154,${a})`);
    }
  });
  p.ell(cx, cy, R, R, null, 12);
  // Cuba marker: a little star pulsing once the glow arrives
  if (u > 0.85) { const s = 26 + 10 * Math.sin(ring * TAU); sparkle(p, 462, 932, s, "#fff3b0"); }
  // night-side shading
  p.arc(cx, cy, R - 6, R - 6, 300, 420, 6, "rgba(255,255,255,0.25)");
};
const circ = (cx: number, cy: number, r: number): P2[] => { const pts: P2[] = []; for (let k = 0; k < 48; k++) { const a = (k / 48) * TAU; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return pts; };
const earth = (p: Pen, x: number, y: number, r: number) => {
  p.ell(x, y, r, r, "#2c6fc8", 8);
  p.clip(circ(x, y, r), () => {
    p.poly([[x - r * 0.7, y - r * 0.4], [x - r * 0.1, y - r * 0.6], [x + r * 0.1, y - r * 0.1], [x - r * 0.2, y + r * 0.5], [x - r * 0.6, y + r * 0.3]], "#5f9a4a", 5);
    p.poly([[x + r * 0.3, y - r * 0.2], [x + r * 0.8, y - r * 0.3], [x + r * 0.7, y + r * 0.4], [x + r * 0.35, y + r * 0.3]], "#5f9a4a", 5);
  });
  p.ell(x, y, r, r, null, 8);
};
/** Earth's field lines: loops on both sides, wobbling by wob */
const fieldLines = (p: Pen, x: number, y: number, r: number, wob: number, t: number, col = "#9a5ac8") => {
  for (let k = 1; k <= 3; k++) for (const s of [-1, 1]) {
    const pts: P2[] = [];
    for (let i = 0; i <= 40; i++) {
      const th = (i / 40) * Math.PI, L = r * (1.2 + 0.75 * k), rad = L * Math.sin(th) ** 2 + r * 0.95 * Math.cos(th) ** 2;
      const w = wob * 14 * Math.sin(th * 3 + t * 14 + k);
      pts.push([x + s * (rad * Math.sin(th) + w), y - rad * Math.cos(th)]);
    }
    p.stroke(pts, 7, col);
  }
};
/** the Sun flings a magnetic cloud at Earth (st 0 = flying, u 0..1 along), Earth's field shakes (sh 0..1) */
export const fxCmeCard = (p: Pen, u: number, sh: number, t: number) => {
  card(p, "#14204a");
  // the Sun at the top, Earth with its field near the bottom
  p.ell(450, 210, 150, 150, SUNC, 12);
  p.ell(450, 210, 110, 110, "#ffd36b", 0);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; p.stroke([[450 + 170 * Math.cos(a), 210 + 170 * Math.sin(a)], [450 + 205 * Math.cos(a), 210 + 205 * Math.sin(a)]], 10, SUNC); }
  fieldLines(p, 450, 1080, 110, sh, t);
  earth(p, 450, 1080, 110);
  // the cloud: a lumpy orange-red blob with loops of field inside, travelling down
  if (u > 0.01) {
    const y = 380 + 520 * u, s = 0.55 + 0.6 * u;
    for (const [dx, dy, r] of [[-90, 10, 90], [0, -30, 110], [90, 10, 90], [-40, 60, 80], [50, 60, 80]] as const) p.ell(450 + dx * s, y + dy * s, r * s, r * s * 0.8, "#f08a3a", 8);
    for (const [dx, dy, r] of [[-90, 10, 90], [0, -30, 110], [90, 10, 90], [-40, 60, 80], [50, 60, 80]] as const) p.ell(450 + dx * s, y + dy * s, r * s - 8, r * s * 0.8 - 8, "#f6a64a", 0);
    p.arc(450, y + 10 * s, 120 * s, 60 * s, 0, 360, 6, "#c0353a");
    p.arc(450, y + 10 * s, 70 * s, 34 * s, 0, 360, 6, "#c0353a");
  }
  if (sh > 0.05) for (let k = 0; k < 4; k++) { const a = -0.6 - k * 0.6; sparkle(p, 450 + 260 * Math.cos(a) * (k % 2 ? -1 : 1), 1080 + 200 * Math.sin(a), 22 + 10 * sh, "#fff3b0"); }
};
/** a magnet moving beside a long wire: electricity flows (arrows) while it moves */
export const fxMagnetCard = (p: Pen, ph: number, flow: number) => {
  card(p);
  // the long wire: a loop from the coil down to a little lamp
  p.stroke([[160, 250], [160, 1150], [740, 1150], [740, 250]], 18, INK);
  p.stroke([[160, 250], [160, 1150], [740, 1150], [740, 250]], 10, COPPER);
  // the coil at the top joining the two ends
  for (let k = 0; k < 7; k++) p.ell(250 + k * 66, 250, 40, 90, null, 12);
  p.stroke([[160, 250], [220, 250]], 10, COPPER); p.stroke([[680, 250], [740, 250]], 10, COPPER);
  // the magnet sliding back and forth through the coil (red N, blue S)
  const x = 450 + 210 * Math.sin(ph * TAU);
  p.poly([[x - 230, 210], [x, 210], [x, 290], [x - 230, 290]], RED, 9);
  p.poly([[x, 210], [x + 230, 210], [x + 230, 290], [x, 290]], BLUE, 9);
  // current arrows along the wire once it flows
  if (flow > 0.02) {
    const n = 5;
    for (let k = 0; k < n; k++) {
      const u = (k / n + ph * 0.8) % 1;
      // walk the U path (down the left, along the bottom, up the right)
      const L1 = 900, L2 = 580, Lt = L1 * 2 + L2, d = u * Lt;
      let ax: number, ay: number, bx: number, by: number;
      if (d < L1) { ax = 160; ay = 330 + d * 0.86; bx = 160; by = ay + 60; }
      else if (d < L1 + L2) { ax = 160 + (d - L1); ay = 1150; bx = ax + 60; by = 1150; }
      else { ax = 740; ay = 1150 - (d - L1 - L2) * 0.86; bx = 740; by = ay - 60; }
      const k2 = flow;
      if (k2 > 0) arrow(p, ax, ay, ax + (bx - ax) * k2, ay + (by - ay) * k2 + 0.001, 30, "#f2c230", 6);
    }
    // a little bulb on the bottom wire glowing
    p.ell(450, 1150, 60 * flow + 10, 60 * flow + 10, `rgba(255,236,140,${0.6 * flow})`, 0);
    p.ell(450, 1150, 44, 44, flow > 0.5 ? "#fff0a0" : "#d8d8d0", 7);
  } else p.ell(450, 1150, 44, 44, "#d8d8d0", 7);
};
/** the bicycle dynamo: the wheel turns the dynamo against the tyre, the lamp lights (lit 0..1) */
export const fxBikeCard = (p: Pen, spin: number, lit: number) => {
  card(p);
  const cx = 420, cy = 820, R = 300;
  // the wheel: tyre, rim, spokes turning
  p.ell(cx, cy, R, R, "#2b2f3a", 10);
  p.ell(cx, cy, R - 34, R - 34, "#f6eedb", 6);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU + spin * TAU; p.stroke([[cx, cy], [cx + (R - 36) * Math.cos(a), cy + (R - 36) * Math.sin(a)]], 5, "#8a8f9a"); }
  p.ell(cx, cy, 30, 30, "#8a8f9a", 6);
  // the fork and frame stub
  p.line([[cx, cy], [cx + 120, cy - 520]], "#c0353a", 34);
  // the dynamo: a small bottle on the fork, its roller on the tyre (inside: a magnet spinning in a coil)
  const dx = cx + 250, dy = cy - 220;
  p.poly([[dx - 50, dy - 120], [dx + 50, dy - 120], [dx + 60, dy + 70], [dx - 60, dy + 70]], "#c9ced6", 8);
  p.ell(dx - 10, dy + 92, 26, 26, "#2b2f3a", 6);
  const a = spin * TAU * 4;
  p.poly([[dx - 30 * Math.cos(a), dy - 25 - 30 * Math.sin(a)], [dx + 30 * Math.cos(a), dy - 25 + 30 * Math.sin(a)], [dx + 30 * Math.cos(a) + 10 * Math.sin(a), dy - 25 + 30 * Math.sin(a) - 10 * Math.cos(a)], [dx - 30 * Math.cos(a) + 10 * Math.sin(a), dy - 25 - 30 * Math.sin(a) - 10 * Math.cos(a)]], RED, 4);
  // wire up to the lamp
  p.stroke([[dx, dy - 120], [dx + 40, dy - 300], [660, 330]], 16, INK); p.stroke([[dx, dy - 120], [dx + 40, dy - 300], [660, 330]], 9, COPPER);
  // the lamp, lighting up
  if (lit > 0.02) {
    const g = p.g, grd = g.createRadialGradient(660, 260, 20, 660, 260, 260 * lit);
    grd.addColorStop(0, "rgba(255,240,170,0.95)"); grd.addColorStop(1, "rgba(255,240,170,0)");
    g.fillStyle = grd; g.beginPath(); g.arc(660, 260, 260 * lit, 0, TAU); g.fill();
    for (let k = 0; k < 7; k++) { const b = -Math.PI / 2 + (k - 3) * 0.4; p.stroke([[660 + 120 * Math.cos(b), 240 + 120 * Math.sin(b)], [660 + (120 + 70 * lit) * Math.cos(b), 240 + (120 + 70 * lit) * Math.sin(b)]], 10, "#f2c230"); }
  }
  p.poly([[600, 210], [720, 210], [740, 330], [580, 330]], "#3a3f4a", 8);
  p.ell(660, 240, 60, 52, lit > 0.5 ? "#fff6c0" : "#d8d8d0", 7);
};
/** the whole planet as a magnet: field lines shaking, telegraph wires across the continents glowing with current */
export const fxPlanetCard = (p: Pen, sh: number, flow: number, t: number) => {
  card(p, "#14204a");
  const x = 450, y = 720, r = 250;
  fieldLines(p, x, y, r, sh, t, "#b07ae0");
  earth(p, x, y, r);
  // a bar magnet through the planet (red north up, blue south down), half seen through the globe
  p.poly([[x - 26, y - r - 70], [x + 26, y - r - 70], [x + 26, y], [x - 26, y]], `rgba(214,50,58,0.85)`, 6);
  p.poly([[x - 26, y], [x + 26, y], [x + 26, y + r + 70], [x - 26, y + r + 70]], `rgba(47,111,200,0.85)`, 6);
  // telegraph lines: poles and wires across the land masses
  const lines: P2[][] = [[[x - 200, y - 90], [x - 120, y - 140], [x - 40, y - 110], [x - 80, y + 20], [x - 150, y + 60]], [[x + 90, y - 60], [x + 170, y - 90], [x + 200, y + 20], [x + 120, y + 70]]];
  for (const L of lines) {
    p.stroke(L, 12, INK); p.stroke(L, 6, flow > 0.05 ? "#fff3b0" : "#8a8f9a");
    for (const [px, py] of L) p.line([[px, py], [px, py + 34]], "#6b4a30", 8);
    if (flow > 0.05) for (let k = 0; k < L.length - 1; k++) { const u = (t * 1.2 + k * 0.3) % 1; const [ax, ay] = L[k], [bx, by] = L[k + 1]; p.dot(ax + (bx - ax) * u, ay + (by - ay) * u, 12 * flow, "#ffffff"); }
  }
  if (flow > 0.05) for (let k = 0; k < 5; k++) sparkle(p, x - 200 + k * 95, y + (k % 2 ? -150 : 120), 18 + 8 * Math.sin(t * 9 + k), "#fff3b0");
};
/** a solar cell in sunlight lighting a bulb (lit 0..1) */
export const fxSolarCard = (p: Pen, lit: number, t: number) => {
  card(p);
  // the Sun top-left with rays down onto the cell
  p.ell(200, 220, 100, 100, SUNC, 10); p.ell(200, 220, 70, 70, "#ffd36b", 0);
  for (let k = 0; k < 4; k++) { const u = (t * 0.8 + k / 4) % 1; const x0 = 260 + k * 30, y0 = 300 + k * 10; p.stroke([[x0 + 200 * u, y0 + 380 * u], [x0 + 200 * u + 40, y0 + 380 * u + 76]], 12, "#f2c230"); }
  // the cell: a dark blue panel with a silver grid, tilted
  const P0: P2 = [180, 820], P1: P2 = [620, 760], P2_: P2 = [660, 980], P3: P2 = [210, 1060];
  p.poly([P0, P1, P2_, P3], "#203a7a", 10);
  for (let k = 1; k < 4; k++) { const u = k / 4; p.stroke([[P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u], [P3[0] + (P2_[0] - P3[0]) * u, P3[1] + (P2_[1] - P3[1]) * u]], 4, "#c9d4e6"); }
  for (let k = 1; k < 3; k++) { const u = k / 3; p.stroke([[P0[0] + (P3[0] - P0[0]) * u, P0[1] + (P3[1] - P0[1]) * u], [P1[0] + (P2_[0] - P1[0]) * u, P1[1] + (P2_[1] - P1[1]) * u]], 4, "#c9d4e6"); }
  // wires to the bulb
  p.stroke([[640, 870], [740, 870], [740, 520]], 16, INK); p.stroke([[640, 870], [740, 870], [740, 520]], 9, COPPER);
  if (lit > 0.02) {
    const g = p.g, grd = g.createRadialGradient(740, 440, 20, 740, 440, 240 * lit);
    grd.addColorStop(0, "rgba(255,240,170,0.95)"); grd.addColorStop(1, "rgba(255,240,170,0)");
    g.fillStyle = grd; g.beginPath(); g.arc(740, 440, 240 * lit, 0, TAU); g.fill();
  }
  p.ell(740, 430, 70, 80, lit > 0.5 ? "#fff6c0" : "#e8e8e0", 8);
  p.poly([[705, 495], [775, 495], [770, 540], [710, 540]], "#8a8f9a", 6);
  void clamp01;
};
export { AUR, AUR_R, SKYN };
