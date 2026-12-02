// Our own flat cartoon passengers: a sheep, a duck and a rooster, drawn in the cast's design space (600 x 1000
// units, feet on y = 975, facing screen-right) with the same plum ink, flat fills and deadpan lidded eyes.
// Effects for this short: the king's thought bubble (convicts), burning fuel bits, the hot-air diagram.
import { Pen, INK, SKIN, shade } from "./toon";

type P2 = [number, number];
export type AExpr = "neutral" | "smug" | "shock" | "happy" | "dazed" | "angry";
export type AnimalOpts = { expr?: AExpr; blink?: number; kick?: number; flap?: number; bandage?: boolean; medal?: boolean; bob?: number; light?: number };
const rad = (d: number) => (d * Math.PI) / 180;

/** one eye: white ball with a pupil, lid from the top (0 open .. 1 shut); shock = big round, happy = arc */
const eye = (p: Pen, x: number, y: number, r: number, expr: AExpr, lid: number, look = 1) => {
  if (expr === "happy") { p.arc(x, y + r * 0.3, r * 0.9, r * 0.7, 200, 340, r * 0.45); return; }
  if (expr === "dazed") { for (let k = 0; k < 2; k++) p.arc(x, y, r * (0.9 - k * 0.4), r * (0.9 - k * 0.4), 0, 300, r * 0.22); return; }
  const R = expr === "shock" ? r * 1.35 : r;
  p.ell(x, y, R, R * 1.1, "#ffffff", r * 0.28);
  p.dot(x + look * R * 0.3, y + R * 0.1, R * (expr === "shock" ? 0.32 : 0.45));
  const l = Math.max(lid, expr === "smug" ? 0.5 : expr === "neutral" ? 0.25 : expr === "angry" ? 0.45 : 0);
  if (l > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + (Math.PI * i) / 16; pts.push([x + R * Math.cos(a), y + R * 1.1 * Math.sin(a)]); }
    const yl = y - R * 1.1 + 2.2 * R * 1.1 * l;
    pts.push([x + R, yl], [x - R, yl]);
    p.poly(pts, "#e8e2d4", 0);
    p.stroke([[x - R * 1.05, yl + (expr === "angry" ? -R * 0.3 : 0)], [x + R * 1.05, yl + (expr === "angry" ? R * 0.2 : 0)]], r * 0.28);
  }
};
const medal = (p: Pen, x: number, y: number) => {
  p.poly([[x - 26, y - 70], [x, y - 10], [x + 26, y - 70]], "#c0353a", 6);
  p.ell(x, y + 10, 30, 30, "#f0c33c", 7);
  p.dot(x, y + 10, 9, "#fff3b0");
};

/** the sheep: cloud of wool, dark face, thin legs. kick 0..1 lifts the back legs (it kicks backward, to the left) */
export const drawSheep = (p: Pen, o: AnimalOpts) => {
  const { expr = "neutral", blink = 0, kick = 0, bob = 0, medal: md } = o, wool = "#f5f0e4", face = "#3b3240";
  const cy = 700 + bob, by = cy;
  // legs (back pair swing up and back with the kick)
  for (const [lx, back] of [[200, true], [250, true], [390, false], [430, false]] as const) {
    const a = back ? rad(80) * kick : 0, len = 175, y0 = by + 80;
    p.line([[lx, y0], [lx - Math.sin(a) * len, y0 + Math.cos(a) * len]], face, 22);
  }
  // wool body: scalloped cloud
  const pts: P2[] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, r = 1 + 0.07 * Math.abs(Math.sin(a * 7));
    pts.push([315 + 200 * r * Math.cos(a), by + 125 * r * Math.sin(a)]);
  }
  p.poly(pts, wool, 12);
  p.ell(260, by + 30, 90, 50, shade(wool, 0.92), 0);
  for (const [x, y] of [[230, by - 40], [330, by - 60], [270, by + 50], [380, by + 20]] as const) p.arc(x, y, 26, 18, 200, 340, 6, "#d8d0bf");
  // head (dark), ears, wool tuft
  const hx = 520, hy = by - 120;
  p.ell(hx - 60, hy - 10, 45, 22, face, 10, 0, 360, 20);
  p.ell(hx, hy + 20, 70, 95, face, 12);
  p.ell(hx - 5, hy - 80, 60, 38, wool, 10);
  eye(p, hx - 20, hy + 5, 22, expr, blink); eye(p, hx + 30, hy + 5, 22, expr, blink);
  if (expr === "smug") p.arc(hx + 5, hy + 70, 26, 12, 10, 160, 7, "#e8e2d4");
  else if (expr === "shock") p.ell(hx + 5, hy + 72, 14, 18, "#5a1e28", 6);
  else if (expr === "happy") p.arc(hx + 5, hy + 62, 26, 18, 10, 170, 7, "#e8e2d4");
  else p.stroke([[hx - 10, hy + 72], [hx + 22, hy + 72]], 7, "#e8e2d4");
  if (md) medal(p, 470, by + 30);
};

/** the duck: white teardrop body, orange beak and feet, little wing that can flap */
export const drawDuck = (p: Pen, o: AnimalOpts) => {
  const { expr = "neutral", blink = 0, flap = 0, bob = 0, medal: md } = o, body = "#fbf8f0", orange = "#f39a2b";
  const by = 790 + bob;
  for (const x of [270, 330]) { p.line([[x, by + 90], [x, by + 170]], orange, 12); p.poly([[x - 40, by + 185], [x + 30, by + 185], [x + 5, by + 160]], orange, 8); }
  const pts: P2[] = [];
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; pts.push([300 + 150 * Math.cos(a) * (Math.cos(a) < 0 ? 1.1 : 1), by + 100 * Math.sin(a)]); }
  pts.splice(32, 0, [120, by - 70]); // tail tip
  p.poly(pts, body, 12);
  // wing
  const wa = rad(-60 * flap);
  p.rot = [wa, 300, by - 20];
  p.ell(270, by + 10, 85, 48, shade(body, 0.9), 10, 0, 360, 10);
  p.rot = null;
  // head + beak
  const hx = 430, hy = by - 170;
  p.ell(hx - 10, hy + 90, 50, 70, body, 0);
  p.ell(hx, hy, 85, 80, body, 12);
  p.poly([[hx + 60, hy + 20], [hx + 150, hy + 35], [hx + 145, hy + 55], [hx + 60, hy + 55]], orange, 10);
  eye(p, hx + 15, hy - 15, 22, expr, blink);
  if (md) medal(p, 330, by + 10);
};

/** the rooster: red comb and wattle, chestnut body, dark green tail, bandaged wing after the flight */
export const drawRooster = (p: Pen, o: AnimalOpts) => {
  const { expr = "neutral", blink = 0, flap = 0, bandage, bob = 0, medal: md } = o, body = "#c96a2c", tail = "#24564a", red = "#e0323a", yellow = "#f2c230";
  const by = 720 + bob;
  for (const x of [280, 340]) { p.line([[x, by + 100], [x, by + 240]], yellow, 12); p.stroke([[x, by + 245], [x + 45, by + 250]], 10, INK); p.stroke([[x, by + 245], [x - 30, by + 250]], 10, INK); }
  // tail fan
  for (let k = 0; k < 4; k++) { const a = rad(-160 + k * 22); p.poly([[200, by - 10], [200 + 190 * Math.cos(a), by + 190 * Math.sin(a) - 40], [200 + 160 * Math.cos(a + 0.25), by + 160 * Math.sin(a + 0.25) - 30]], k % 2 ? tail : shade(tail, 0.8), 9); }
  p.ell(310, by + 20, 150, 115, body, 12);
  p.ell(330, by + 60, 90, 60, shade(body, 1.15), 0);
  // wing (or the sling)
  if (bandage) {
    p.ell(280, by + 20, 90, 58, shade(body, 0.85), 10, 0, 360, -10);
    p.poly([[200, by - 10], [360, by + 30], [355, by + 70], [195, by + 30]], "#f4f1ea", 8);
    p.poly([[380, by - 120], [400, by - 105], [230, by + 25], [215, by + 8]], "#f4f1ea", 6);
  } else {
    p.rot = [rad(-55 * flap), 330, by - 10];
    p.ell(280, by + 20, 90, 58, shade(body, 0.85), 10, 0, 360, -10);
    p.rot = null;
  }
  const hx = 440, hy = by - 150;
  p.ell(hx - 30, hy + 90, 60, 80, body, 0);
  p.ell(hx, hy, 75, 80, body, 12);
  for (let k = 0; k < 4; k++) p.ell(hx - 45 + k * 28, hy - 80 - (k % 2) * 12, 24, 34, red, 8);
  p.poly([[hx + 55, hy + 5], [hx + 125, hy + 25], [hx + 55, hy + 40]], yellow, 9);
  p.ell(hx + 50, hy + 75, 22, 34, red, 8);
  eye(p, hx + 12, hy - 15, 20, expr, blink);
  if (expr === "angry") p.stroke([[hx - 15, hy - 50], [hx + 40, hy - 35]], 10);
  if (md) medal(p, 330, by + 70);
};

export type AnimalKind = "sheep" | "duck" | "rooster";
export const drawAnimal = (kind: AnimalKind) => (kind === "sheep" ? drawSheep : kind === "duck" ? drawDuck : drawRooster);

// ---------------- effects ----------------
/** thought bubble with two striped convicts and a ball and chain, on a 600 x 600 canvas */
export const fxConvicts = (p: Pen, pop: number) => {
  const s = pop;
  p.ell(300, 260, 250 * s, 205 * s, "#ffffff", 10);
  p.ell(140, 510, 34 * s, 28 * s, "#ffffff", 8); p.ell(85, 565, 18 * s, 15 * s, "#ffffff", 6);
  if (s < 0.6) return;
  for (const [x, flip] of [[210, 1], [390, -1]] as const) {
    p.poly([[x - 60, 410], [x + 60, 410], [x + 50, 250], [x - 50, 250]], "#f4f1ea", 8);
    for (let k = 0; k < 4; k++) p.poly([[x - 58, 280 + k * 36], [x + 58, 280 + k * 36], [x + 58, 296 + k * 36], [x - 58, 296 + k * 36]], "#2b2730", 0);
    p.ell(x, 200, 62, 60, SKIN, 8);
    p.dot(x - 18, 195, 7); p.dot(x + 18, 195, 7);
    p.stroke([[x - 20, 230], [x + 20, 226 + 4 * flip]], 6);
    p.stroke([[x - 30, 168], [x - 6, 176]], 6); p.stroke([[x + 6, 176], [x + 30, 168]], 6);
    p.stroke([[x + 40 * flip, 410], [x + 90 * flip, 440]], 5);
    p.ell(x + 105 * flip, 445, 26, 24, "#3a3a44", 7);
  }
};
/** a bundle of straw, a tuft of wool or an old shoe (thrown into the fire), on a 300 x 300 canvas */
export const fxFuel = (p: Pen, kind: number) => {
  if (kind === 0) { for (let k = 0; k < 9; k++) p.stroke([[60 + k * 4, 220 - k * 6], [240 - k * 3, 90 + k * 8]], 14, k % 2 ? "#e2c35a" : "#c9a440"); p.stroke([[130, 200], [170, 110]], 16, "#8a5a35"); }
  else if (kind === 1) { for (const [x, y, r] of [[120, 160, 60], [180, 140, 55], [160, 200, 50], [100, 205, 40]] as const) p.ell(x, y, r, r * 0.85, "#f5f0e4", 8); }
  else { p.poly([[50, 200], [70, 120], [140, 115], [160, 160], [250, 175], [260, 215], [50, 220]], "#6b4a33", 9); p.poly([[50, 220], [260, 215], [258, 235], [48, 240]], "#2b2730", 7); p.stroke([[95, 130], [130, 128]], 8, "#d9c9a8"); }
};
/** explanation diagram on a 900 x 900 canvas. k = 0: smoke crossed out vs a flame with heat waves;
 *  k = 1..2: the balloon section, warm air dots spreading inside, crowded cool dots outside, a lift arrow */
export const fxHotAir = (p: Pen, stage: number, u: number, t: number) => {
  p.ell(450, 450, 430, 430, "#fdf6e6", 12);
  if (stage === 0) {
    // left: grey smoke with a red cross; right: a flame with wavy heat lines
    for (const [x, y, r] of [[230, 380, 70], [290, 330, 80], [320, 410, 65], [250, 450, 55]] as const) p.ell(x, y, r, r * 0.85, "#9a98a2", 8);
    if (u > 0.3) { p.stroke([[160, 290], [380, 500]], 30, "#d8323a"); p.stroke([[380, 290], [160, 500]], 30, "#d8323a"); }
    const fl = 1 + 0.06 * Math.sin(t * 14);
    p.poly([[640, 600], [560, 520], [600, 420 * fl + 30], [640, 330 / fl + 40], [690, 430], [720, 520]], "#ff8a2a", 10);
    p.poly([[640, 590], [600, 530], [630, 460], [650, 420], [675, 500], [680, 540]], "#ffd25a", 0);
    if (u > 0.5) for (let k = 0; k < 3; k++) { const pts: P2[] = []; for (let i = 0; i <= 12; i++) pts.push([580 + k * 50 + 12 * Math.sin(i * 0.9 + t * 6 + k), 310 - i * 14]); p.stroke(pts, 9, "#f2853a"); }
    return;
  }
  // balloon outline
  const bal: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = rad(-90 + 360 * (i / 40)); bal.push([450 + 210 * Math.cos(a), 360 + 230 * Math.sin(a) * (Math.sin(a) > 0 ? 1.25 : 1)]); }
  p.poly(bal, "#cfe6fb", 10);
  // cool dots outside (packed), warm dots inside (spread by u)
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399, r = 300 + (i % 7) * 18, x = 450 + r * Math.cos(a), y = 450 + r * Math.sin(a) * 0.95;
    if (Math.hypot(x - 450, y - 450) < 410) p.dot(x, y, 13, "#3f7fd2");
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.399 + t * 0.6, r = (40 + (i % 5) * 32) * (0.6 + 0.6 * (stage === 2 ? 1 : u)), x = 450 + r * Math.cos(a), y = 380 + r * Math.sin(a) * 1.1;
    p.dot(x, y, 15, "#e8483a");
  }
  // flame under the neck, lift arrow
  p.poly([[450, 720], [420, 680], [440, 640], [450, 610], [465, 645], [480, 680]], "#ff8a2a", 7);
  if (stage === 2) {
    const L = 200 * u;
    p.poly([[450, 110 - L * 0.2], [395, 175], [430, 175], [430, 175 + 60 + L * 0.2], [470, 175 + 60 + L * 0.2], [470, 175], [505, 175]], "#3aa04a", 9);
  }
};
/** fire in the pit, flickering tongues on a 300 x 300 canvas (t = seconds) */
export const fxFire = (p: Pen, t: number) => {
  for (const [x, h, w, c, ph] of [[150, 230, 70, "#ff7a22", 0], [105, 160, 45, "#ff9a2a", 1.7], [195, 175, 48, "#ff9a2a", 3.1], [150, 140, 38, "#ffd24a", 0.6]] as const) {
    const k = 1 + 0.12 * Math.sin(t * 13 + ph) + 0.06 * Math.sin(t * 29 + ph * 2), top = 285 - h * k, sw = 9 * Math.sin(t * 7 + ph);
    p.poly([[x - w, 285], [x - w * 0.7, 285 - h * 0.45], [x - w * 0.25 + sw * 0.5, 285 - h * 0.8], [x + sw, top], [x + w * 0.3 + sw * 0.5, 285 - h * 0.7], [x + w * 0.75, 285 - h * 0.4], [x + w, 285]], c, c === "#ffd24a" ? 0 : 8);
  }
};
/** a striped beach ball on a 300 x 300 canvas */
export const fxBall = (p: Pen) => {
  p.ell(150, 150, 130, 130, "#f4f1ea", 9);
  for (const [a0, c] of [[-80, "#e8483a"], [40, "#3f7fd2"], [160, "#f2c230"]] as const) {
    const pts: P2[] = [[150, 150]];
    for (let i = 0; i <= 10; i++) { const a = rad(a0 + 40 * (i / 10)); pts.push([150 + 126 * Math.cos(a), 150 + 126 * Math.sin(a)]); }
    p.poly(pts, c, 0);
  }
  p.ell(150, 150, 130, 130, null, 9);
  p.ell(150, 150, 22, 22, "#f4f1ea", 6);
  p.ell(105, 100, 26, 16, "rgba(255,255,255,0.75)", 0);
};
/** a red velvet cushion with gold tassels on a 600 x 300 canvas */
export const fxCushion = (p: Pen) => {
  p.poly([[40, 170], [90, 90], [510, 90], [560, 170], [520, 250], [80, 250]], "#b5323a", 10);
  p.stroke([[90, 170], [510, 170]], 6, "#8a2230");
  for (const x of [50, 550]) { p.ell(x, 175, 22, 22, "#f2c230", 6); p.stroke([[x, 195], [x, 250]], 10, "#f2c230"); }
};
/** a grey smoke puff on a 256 x 256 canvas, opacity a */
export const fxSmoke = (p: Pen, a: number) => {
  for (const [x, y, r, c] of [[95, 150, 60, "96,90,102"], [150, 118, 68, "118,112,124"], [172, 165, 54, "96,90,102"], [122, 98, 48, "138,132,144"]] as const)
    p.ell(x, y, r, r * 0.85, `rgba(${c},${a.toFixed(2)})`, 0);
};
/** thought bubble with the sheep in convict stripes and a ball and chain, on a 600 x 600 canvas */
export const fxConvictSheep = (p: Pen, pop: number) => {
  const s = pop, g = p.g;
  p.ell(300, 260, 250 * s, 205 * s, "#ffffff", 10);
  p.ell(140, 510, 34 * s, 28 * s, "#ffffff", 8); p.ell(85, 565, 18 * s, 15 * s, "#ffffff", 6);
  if (s < 0.6) return;
  g.save(); g.translate(130, 40); g.scale(0.48, 0.48);
  drawSheep(p, { expr: "smug" });
  // stripes over the wool
  g.beginPath(); g.ellipse(300, 700, 175, 110, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = "rgba(43,39,48,0.85)";
  for (let k = 0; k < 5; k++) g.fillRect(100, 610 + k * 44, 420, 20);
  g.restore();
  p.stroke([[215, 470], [180, 500]], 5);
  p.ell(165, 512, 24, 22, "#3a3a44", 7);
};
