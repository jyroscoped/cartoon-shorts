// Effect drawings for "The Bong Is Broken" (flat ink cards, no text): sound rings, a gloom cloud, the money bag, the
// glass and the spoon hand, molten bronze, flying top hats and the two diagrams (bronze is brittle; a heavier hammer
// makes a bigger crack, not a bigger bong).
import { Pen, INK, SKIN, fxBurst } from "./toon";
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const BRONZE = "#d39a45", BRONZE_D = "#a8722e", BRONZE_L = "#f0c477";

/** sound rings around a centre on an 800 x 800 canvas, t 0..1 (three arcs either side, thick, cream with ink) */
export const fxSound = (p: Pen, t: number, wob = 0) => {
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.18;
    if (u <= 0 || u >= 1) continue;
    const r = 110 + 270 * u, w = 26 * (1 - u) + 8;
    for (const s of [-1, 1]) {
      const pts: P2[] = [];
      for (let i = 0; i <= 16; i++) {
        const a = rad(-50 + (100 * i) / 16), rr = r + wob * 14 * Math.sin(i * 1.6 + k);
        pts.push([400 + s * rr * Math.cos(a), 400 + rr * Math.sin(a)]);
      }
      p.stroke(pts, w + 10);
      p.stroke(pts, w, k === 0 ? "#fff6d2" : "#ffe28a");
    }
  }
};

/** a sulky rain cloud on a 600 x 500 canvas, t = time (rain falls) */
export const fxGloom = (p: Pen, t: number) => {
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 38, y0 = 230 + ((t * 420 + i * 67) % 240);
    p.stroke([[x, y0], [x - 10, y0 + 40]], 9, "#7fa6d8");
  }
  for (const [x, y, r] of [[200, 170, 90], [310, 130, 115], [420, 175, 88], [300, 200, 100]] as const) p.ell(x, y, r, r * 0.8, "#6e7184", 9);
  for (const [x, y, r] of [[200, 170, 90], [310, 130, 115], [420, 175, 88], [300, 200, 100]] as const) p.ell(x, y, r - 9, r * 0.8 - 9, "#6e7184", 0);
  p.ell(280, 120, 50, 26, "#8b8ea0", 0);
};

/** a money bag hugged tight, on a 300 x 300 canvas */
export const fxMoneyBag = (p: Pen) => {
  p.poly([[110, 70], [190, 70], [175, 105], [235, 160], [245, 225], [210, 275], [90, 275], [55, 225], [65, 160], [125, 105]], "#c9a160", 9);
  p.stroke([[118, 100], [182, 100]], 12, "#8a5a2a");
  p.poly([[110, 70], [125, 40], [150, 62], [175, 40], [190, 70]], "#c9a160", 8);
  // a pound sign in a circle, the universal "money" mark
  p.ell(150, 195, 46, 46, "#f2c230", 8);
  p.stroke([[165, 172], [150, 165], [140, 178], [140, 215], [128, 222], [170, 222]], 9);
  p.stroke([[128, 196], [158, 196]], 8);
};

/** thought bubble: a bell with a red cross over it (no third bell), 600 x 600 canvas */
export const fxNoBell = (p: Pen, pop: number) => {
  const s = pop;
  p.ell(300, 260, 240 * s, 200 * s, "#ffffff", 10);
  p.ell(140, 500, 34 * s, 28 * s, "#ffffff", 8); p.ell(90, 560, 18 * s, 15 * s, "#ffffff", 6);
  if (s < 0.6) return;
  bellIcon(p, 300, 270, 0.9, 0);
  p.stroke([[190, 150], [410, 380]], 30, "#d6323a"); p.stroke([[410, 150], [190, 380]], 30, "#d6323a");
};

/** a bell silhouette centred at (cx, cy), crack 0..1 grows a zigzag up from the lip */
export const bellIcon = (p: Pen, cx: number, cy: number, s: number, crack: number, col = BRONZE) => {
  const pts: P2[] = [[-28, -120], [28, -120], [52, -100], [62, -40], [74, 20], [104, 80], [120, 110], [-120, 110], [-104, 80], [-74, 20], [-62, -40], [-52, -100]];
  const P = pts.map(([x, y]) => [cx + x * s, cy + y * s] as P2);
  p.poly(P, col, 9);
  p.poly([[cx - 50 * s, cy - 92 * s], [cx - 40 * s, cy - 40 * s], [cx - 30 * s, cy - 92 * s]], BRONZE_L, 0);
  p.stroke([[cx - 108 * s, cy + 86 * s], [cx + 108 * s, cy + 86 * s]], 7 * s + 2, BRONZE_D);
  p.poly([[cx - 18 * s, cy - 120 * s], [cx - 18 * s, cy - 146 * s], [cx + 18 * s, cy - 146 * s], [cx + 18 * s, cy - 120 * s]], col, 8);
  if (crack > 0) {
    const zz: P2[] = [[30, 110], [40, 80], [22, 55], [44, 25], [28, -5], [46, -40], [34, -70]];
    const n = Math.max(2, Math.round(zz.length * crack));
    p.stroke(zz.slice(0, n).map(([x, y]) => [cx + x * s, cy + y * s] as P2), 10 * s + 3);
  }
};

/** a wine glass on a 400 x 600 canvas; crack 0..1 (zigzag, then shards fly) */
export const fxGlass = (p: Pen, crack: number) => {
  const g = p.g;
  const bowl: P2[] = [[95, 60], [305, 60], [300, 200], [270, 290], [215, 335], [185, 335], [130, 290], [100, 200]];
  if (crack < 0.5) {
    p.poly(bowl, "rgba(205,236,255,0.55)", 9);
    p.poly([[110, 175], [290, 175], [282, 235], [256, 285], [210, 318], [190, 318], [144, 285], [118, 235]], "rgba(190,45,70,0.75)", 0); // wine
    p.poly(bowl, null, 9);
    p.stroke([[130, 90], [125, 190]], 12, "rgba(255,255,255,0.9)");
    if (crack > 0) p.stroke([[230, 80], [250, 130], [222, 170], [248, 220], [226, 262]].slice(0, 2 + Math.round(3 * crack * 2)) as P2[], 8);
  } else {
    // shattered: the bowl breaks into flying pieces, wine splashing
    const u = (crack - 0.5) * 2;
    const shards: [number, number, number][] = [[-1, -0.6, 20], [1, -0.7, -25], [-0.7, -1.2, 40], [0.8, -1.1, -35], [0, -1.4, 15], [-1.2, 0.1, 60], [1.2, 0, -50]];
    shards.forEach(([dx, dy, rot], i) => {
      g.save(); g.translate(200 + dx * 170 * u, 190 + dy * 150 * u + 120 * u * u); g.rotate(rad(rot * u * 3));
      p.poly([[-34, -26], [30, -32], [22 + (i % 3) * 6, 28], [-26, 20]], "rgba(205,236,255,0.8)", 7);
      g.restore();
    });
    for (let i = 0; i < 6; i++) p.ell(200 + 160 * u * Math.cos(rad(200 + i * 28)), 240 + 120 * u * Math.sin(rad(200 + i * 28)) + 140 * u * u, 16, 20, "rgba(190,45,70,0.85)", 6);
  }
  p.poly([[188, 335], [212, 335], [210, 520], [190, 520]], "rgba(205,236,255,0.7)", 8); // stem
  p.ell(200, 530, 105, 26, "rgba(205,236,255,0.7)", 8); // foot
};

/** a hand coming in from the right holding a teaspoon, on a 600 x 300 canvas; the spoon bowl tip at (40, 150) */
export const fxSpoon = (p: Pen) => {
  p.poly([[40, 132], [80, 128], [320, 140], [320, 160], [80, 172], [40, 168], [22, 150]], "#d7dde6", 8);
  p.ell(66, 150, 48, 30, "#e8edf3", 8);
  p.stroke([[60, 138], [92, 140]], 6, "#ffffff");
  // the hand: a mitten wrapped round the handle, a cuff, a sleeve
  p.poly([[290, 110], [370, 100], [400, 130], [400, 185], [365, 205], [300, 200], [280, 175], [285, 140]], SKIN, 9);
  p.stroke([[300, 150], [345, 152]], 6); p.stroke([[300, 172], [342, 174]], 6);
  p.poly([[395, 95], [440, 90], [445, 215], [400, 210]], "#f4f1ea", 9);
  p.poly([[440, 80], [600, 70], [600, 230], [445, 225]], "#3a3550", 9);
};

/** molten bronze pouring from a crucible lip on a 300 x 600 canvas, t = time */
export const fxMolten = (p: Pen, t: number) => {
  const w = 1 + 0.15 * Math.sin(t * 17);
  p.poly([[120, 20], [180, 20], [165 + 8 * w, 560], [135 - 8 * w, 560]], "#ffb43a", 8);
  p.poly([[138, 40], [158, 40], [154, 550], [146, 550]], "#fff2a0", 0);
  for (let i = 0; i < 5; i++) { const a = rad(200 + i * 35), d = 60 + 20 * Math.sin(t * 9 + i); p.ell(150 + d * Math.cos(a), 560 + 0.4 * d * Math.sin(a), 14, 14, "#ffcf5a", 6); }
};

/** a top hat flying off, on a 300 x 300 canvas */
export const fxHat = (p: Pen) => {
  p.poly([[95, 60], [205, 60], [212, 210], [88, 210]], "#24222b", 9);
  p.poly([[90, 175], [210, 175], [211, 200], [89, 200]], "#7a2a3a", 0);
  p.ell(150, 215, 105, 26, "#24222b", 9);
};

/** a lightbulb-free bright idea: a burst of yellow sparkle (fxBurst) with a little star in it */
export const fxIdea = (p: Pen, t: number) => {
  fxBurst(p, t, "#ffe25a", 12, 50, 220);
  const pts: P2[] = [];
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 30 : 72, b = rad(k * 36 - 90); pts.push([250 + r * Math.cos(b), 250 + r * Math.sin(b)]); }
  p.poly(pts, "#ffd23a", 8);
};

/** card frame: cream paper with a soft inner rule */
const card = (p: Pen) => {
  p.poly([[30, 30], [870, 24], [876, 870], [24, 876]], "#f6eedb", 12);
  p.poly([[60, 60], [840, 56], [844, 840], [56, 844]], null, 3);
};
/** diagram 1 (900 x 900): "bronze is hard, and hard things are brittle". Left: the bell; right: a grid of atoms held
 *  stiff. Stage 0: a push arrow and the grid stays put (hard). Stage 1: the grid snaps along a line, halves drift apart. */
export const fxBronzeCard = (p: Pen, st: number, u: number) => {
  card(p);
  bellIcon(p, 230, 470, 1.15, st >= 1 ? u : 0);
  const gap = st >= 1 ? 40 * u : 0;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const left = i + j < 5, ox = left ? -gap : gap, oy = left ? -gap * 0.4 : gap * 0.4;
    const x = 520 + i * 70 + ox, y = 330 + j * 70 + oy;
    if (i < 4 && !(st >= 1 && u > 0.2 && (i + j === 4))) p.stroke([[x, y], [x + 70, y]], 8, BRONZE_D);
    if (j < 4 && !(st >= 1 && u > 0.2 && (i + j === 4))) p.stroke([[x, y], [x, y + 70]], 8, BRONZE_D);
  }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const left = i + j < 5, ox = left ? -gap : gap, oy = left ? -gap * 0.4 : gap * 0.4;
    p.ell(520 + i * 70 + ox, 330 + j * 70 + oy, 22, 22, BRONZE, 6);
  }
  if (st === 0) {
    // a fist-sized push arrow bouncing off the grid
    const b = 30 * Math.abs(Math.sin(u * Math.PI * 2));
    p.poly([[400 - b, 470], [460 - b, 430], [460 - b, 455], [480 - b, 455], [480 - b, 485], [460 - b, 485], [460 - b, 510]], "#d6323a", 7);
  } else if (u > 0.2) {
    p.stroke([[500, 650], [560, 590], [600, 560], [650, 500], [700, 450], [760, 380], [820, 320]].map(([x, y]) => [x, y] as P2), 9);
    for (const [x, y] of [[470, 690], [840, 290]]) fxSparkle(p, x, y, 26 * u);
  }
};
const fxSparkle = (p: Pen, x: number, y: number, r: number) => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = rad(k * 45); pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, "#fff3b0", 5);
};
/** diagram 2 (900 x 900): the bell with a hammer from the right. Stage 0: the hammer grows heavier (u). Stage 1: it hits:
 *  only small sound rings (no bigger bong). Stage 2: a big crack runs up the bell (u). */
export const fxHammerCard = (p: Pen, st: number, u: number) => {
  card(p);
  const g = p.g, size = st === 0 ? 0.7 + 0.8 * u : 1.5;
  bellIcon(p, 380, 500, 1.9, st === 2 ? u : 0);
  // sound rings: deliberately small
  if (st >= 1) {
    const k = st === 1 ? u : 1;
    for (let i = 0; i < 2; i++) { const r = 250 + 40 * i * k; p.arc(380, 520, r, r * 0.9, 150, 210, 10, i ? "#e9c86a" : "#f2d27a"); }
  }
  // the hammer: head on an arm from the top right; swung back in stage 0, resting on the lip after
  const ang = st === 0 ? 0.55 : st === 1 ? 0.55 * Math.max(0, 1 - u * 6) : 0;
  g.save(); g.translate(760, 190); g.rotate(-ang);
  p.stroke([[0, 0], [-170, 400]], 22, "#6b4a30");
  g.translate(-170, 400); g.scale(size, size);
  p.poly([[-40, -45], [70, -45], [70, 45], [-40, 45]], "#3a3640", 9);
  p.poly([[-40, -45], [-55, -35], [-55, 35], [-40, 45]], "#56525e", 7);
  g.restore();
  p.ell(760, 190, 18, 18, "#6b4a30", 6);
  if (st === 2 && u > 0.1) fxSparkle(p, 515, 640, 40 * u);
};
/** the yard's first bell cracking: a white-yellow star at the lip, reused from toon fxBurst */
export { fxBurst };
export { INK };
