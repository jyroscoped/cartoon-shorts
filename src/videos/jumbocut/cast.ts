// Who is in each shot of "Why 21 Elephants Crossed the Brooklyn Bridge" and what they do, timed to the words (story.ts W).
// Our own caricatures, not likenesses. The sprite machinery is in castlib.ts, the animals in beasts.ts.
import { ENGINEER, MEMBER, townsfolk, tourist, builder, fxBurst, SKINS, Outfit, Expr, FrontOpts } from "../../engine/toon";
import { fxVerdict, fxMoney, fxCoin, fxToy, fxHair, fxTail } from "./fx";
import { W, SHOTS, FPS, V3, D0, DY, HW, CX, LANES, VW, STRIDE, STAIR, CIRCUS, OFFICE, STUDY, YARD, CUT, RIG, stepY, herd, paradeShift, headZ, cableY, clamp01 } from "./pstory";
import { Stage, CamInfo, Who, who, setLight, add, man, walker, beast, bang, spark, dust, fxAt, toCam, off, IN, F_, q, hh, easeO, smooth01, lidAt, cheerWave } from "./castlib";
import type { Mood } from "./beasts";
export type { Stage, CamInfo };

const BARNUM = who(900, { jacket: "#c8323a", pants: "#efe6d2", boots: "#2b2328", hat: "tophat", hair: "#6b4a30", build: "stout", buttons: "#f0c648", cane: true, sash: "#f0c648", skin: SKINS[0] }, "barnum");
const ROEBLING = who(902, { jacket: "#66707f", pants: "#4a4248", boots: "#2b2328", hat: "hair", hair: "#8d7a62", beard: "#8d7a62", moustache: "#8d7a62", buttons: "#e8c45a", skin: SKINS[0] }, "roebling");
const DEALER = who(903, { jacket: "#8a9a34", pants: "#5a3350", boots: "#2b2328", hat: "brim", hatCol: "#5a3350", moustache: "#1d1b22", buttons: "#f0c648", sash: "#c8323a", skin: SKINS[2] }, "dealer");
const INSPECTOR = who(904, ENGINEER, "inspector");
const CLERK = who(905, { ...ENGINEER, jacket: "#b5653f", hair: "#a8723a" } as Outfit, "clerk");
const LADY = who(906, { jacket: "#7b4fa0", pants: "#7b4fa0", dress: "#9a6ac0", boots: "#4a3426", hat: "hair", hair: "#7a4526", skin: SKINS[1] }, "lady");
const FOLK: Who[] = Array.from({ length: 12 }, (_, v) => who(1100 + v, townsfolk(v), `town${v}`));
const BOSS: Who[] = Array.from({ length: 3 }, (_, v) => who(1200 + v, MEMBER(v), `boss${v}`));
const TOUR: Who[] = Array.from({ length: 8 }, (_, v) => who(1300 + v, tourist(v), `tour${v}`));
const CREW: Who[] = [0, 1].map((v) => who(1400 + v, builder(v), `crew${v}`));

/** the marching animals of a procession shot */
const parade = (out: Stage, cam: CamInfo, id: number, f: number, t: number, mood: (i: number, kind: string) => Mood, shift = 0, skip?: (z: number) => boolean) => {
  // the hook opens with the leader's foot in the air
  const dist = VW * ((f - SHOTS[id - 1].a) / FPS) + (id === 1 ? (0.56 - hh(0, 4)) * STRIDE * 0.96 : -100 * id);
  for (const b of herd(id, f)) { const z = b.z + shift; if (z > 168 || z < -168 || skip?.(z)) continue; beast(out, cam, { ...b, y: DY + 0.02, z }, 0, -1, dist, t, mood(b.i, b.kind)); }
};
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, n = 14) => {
  const u = (f - f0) / n;
  if (u >= 0 && u < 1) { const uu = q(u, n); fxAt(out, `burst${uu}`, 500, 500, (p) => fxBurst(p, uu), at, size); }
};
const pop = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 20);
/** shaking wave of a raised arm */
const shake = (t: number) => q(0.75 + 0.15 * Math.sin(t * 11), 20);
const walkFront = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}) =>
  add(out, cam, w, at, { mode: "march", phase: q((t * 1.15 + hh(w.i, 3)) % 1, 18), expr, blink: lidAt(t, w.i), look: 0, ...more }, { near: 2.2 });

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), u0 = (f - s.a) / FPS;
  setLight(s.light, cam);
  switch (s.crowd) {
    case "hook": {
      parade(out, cam, id, f, t, (i) => (f >= W.fall - 2 && f < W.down + 12 && i % 3 === 0 ? "worried" : i % 4 === 1 ? "calm" : "happy"));
      const z = headZ(id, f);
      if (f < W.toprove - 4) walkFront(out, cam, BARNUM, [-1.5, DY + 0.02, z - 1.8], t, f >= W.marched ? "laugh" : "grin", { wave: shake(t) });
      else walker(out, cam, BARNUM, [1.2, DY + 0.24, z - 0.6], 0, -1, VW, t, "grin");
      for (let k = 0; k < 2; k++) dust(out, (f + k * 9) % 18, 0, 18, [LANES[0] - 0.55 + 1.1 * k, DY + 0.02, z + 0.25], 0.5);
      break;
    }
    case "setting": {
      for (let k = 0; k < 12; k++) { const dz = k % 2 ? 1 : -1, x = (k % 2 ? 1 : -1) * (1.6 + 1.2 * (k % 4)); walker(out, cam, FOLK[k], [x, DY + 0.02, 32 + 2.5 * k + dz * 1.0 * u0], 0, dz, 1.0, t, k % 3 ? "smile" : "grin"); }
      if (f >= W.longest - 3) for (let k = 0; k < 2; k++) spark(out, cam, f, W.longest - 1 + 8 * k, [4.5 - 5 * k, DY + 17, 54], 1.6);
      break;
    }
    case "stairs": {
      const panic = f >= W.panicked - 4, trip = f >= W.fell - 2;
      for (let k = 0; k < 15; k++) {
        const row = Math.floor(k / 5), x = -3 + 1.5 * (k % 5) + 0.35 * (hh(k, 2) - 0.5), z = 2.75 - 1.5 * row - 0.4 * hh(k, 5), w = FOLK[(k * 5 + 1) % 12];
        if (row < 2 && k % 5 === 2) continue; // the woman's place
        const at = IN(STAIR, [x + (panic ? 0.16 * Math.sin(t * 13 + k) : 0), stepY(z), z]), ex: Expr = panic ? (k % 2 ? "shock" : "pained") : trip ? (k % 2 ? "shock" : "nervous") : k % 3 ? "smile" : "grin";
        if (panic && k % 3 !== 1) add(out, cam, w, at, { mode: "fall", expr: "shock", blink: 0 }, { near: 2.2, roll: q(0.1 * Math.sin(t * 12 + k), 16) });
        else walkFront(out, cam, w, at, t, ex, { look: trip && !panic ? (x > 0 ? -1 : 1) : 0 });
      }
      const wz = 1.75, at = IN(STAIR, [0.05, stepY(wz), wz]);
      if (trip) add(out, cam, LADY, at, { mode: "sit", expr: "shock", blink: lidAt(t, LADY.i) }, { near: 2, roll: q(-0.25 * (1 - smooth01((f - W.fell) / 9)), 16) }); else walkFront(out, cam, LADY, at, t, "smile");
      bang(out, f, W.fell - 2, IN(STAIR, [0.75, stepY(wz) + 2.0, wz + 0.3]), 0.7);
      break;
    }
    case "quiet": break; // only what was left behind
    case "trust": {
      const no = f >= W.stopped - 2;
      for (let k = 0; k < 7; k++) man(out, cam, FOLK[(k * 5 + 2) % 12], [-4.9 + 0.75 * k + (k % 2 ? 0.1 : 0), DY + 0.02, 34 + 1.2 * (k % 3)], t, no ? (k % 2 ? "nervous" : "stern") : "neutral", { look: no ? 0 : k % 3 - 1, headTilt: no && k % 2 ? q(0.06 * Math.sin(t * 9 + k), 30) : 0 }, [W.stopped], 2.4);
      bang(out, f, W.trusting - 2, [-2.5, DY + 2.75, 33.9], 0.6, true);
      break;
    }
    case "barnum": {
      const walk = f >= W.walk - 3, money = f >= W.offered - 2 && !walk;
      beast(out, cam, { i: 60, kind: "jumbo", x: CIRCUS[0] + (walk ? 2.1 : 2.3), y: D0, z: CIRCUS[2] - (walk ? 2.2 : 4.2), s: 1.42 }, 0, 1, 0, t, f >= W.star - 2 ? "happy" : "calm", { moving: false, side: false, look: walk ? 0 : -0.6 });
      const bx: V3 = walk ? IN(CIRCUS, [0.0, 0, 0.9]) : IN(CIRCUS, [0.1, 0, 0]);
      man(out, cam, BARNUM, bx, t, walk ? (f >= W.across - 2 ? "laugh" : "grin") : f >= W.five - 2 ? "laugh" : f >= W.barnum - 2 ? "grin" : "smile", { wave: walk ? (f >= W.star - 2 ? shake(t) : 0.5) : money || f < W.barnum + 20 ? 0.6 : undefined, look: f >= W.elephant - 2 ? 1 : 0 }, [W.barnum, W.five, W.star]);
      if (money) {
        const k = pop(f, W.offered - 2), c = q(Math.cos((f - W.five) * 0.35), 8);
        fxAt(out, `money${k}`, 400, 400, fxMoney, off(cam, bx, 0.56, 1.8, 0.25), 0.5 * k + 0.01);
        if (f >= W.five - 2) for (let j = 0; j < 5; j++) { const u = (((f - W.five) / 26 + j * 0.2) % 1 + 1) % 1; fxAt(out, `coin${c}`, 160, 160, (p) => fxCoin(p, c), off(cam, bx, 0.5 - 1.0 * u, 2.05 + 0.75 * Math.sin(Math.PI * u) - 0.3 * u, 0.3), 0.15); }
      }
      if (walk) for (let j = 0; j < 3; j++) spark(out, cam, f, W.star - 1 + 5 * j, IN(CIRCUS, [1.2 + 0.9 * j, 4.2 - 0.3 * (j % 2), -1.9]), 0.6);
      break;
    }
    case "office": {
      const no = f >= W.no - 2 && f < W.suddenly - 3, yes = f >= W.yes - 2;
      BOSS.forEach((w, k) => man(out, cam, w, IN(OFFICE, [-1.32 + 0.68 * k, 0, -1.62 + (k === 1 ? 0.12 : 0)]), t, yes ? (k % 2 ? "grin" : "laugh") : no ? "stern" : f >= W.suddenly - 2 ? "nervous" : "neutral", { look: no || yes ? 0 : 1, wave: yes && k !== 1 ? shake(t + k) : no && k === 1 ? 0.5 : undefined, headTilt: no ? q(0.09 * Math.sin(t * 16), 30) : 0 }, [W.no, W.suddenly, W.yes]));
      man(out, cam, BARNUM, IN(OFFICE, [1.02, 0, -0.75]), t, yes ? "laugh" : no ? "shock" : "grin", { look: -1, wave: yes ? 0.8 : undefined }, [W.no, W.yes]);
      const at = IN(OFFICE, [-0.5, 2.62, -1.3]);
      if (no) { const k = pop(f, W.no - 2); fxAt(out, `ver0${k}`, 400, 400, (p) => fxVerdict(p, k, false), at, 0.72); }
      if (yes) { const k = pop(f, W.yes - 2); fxAt(out, `ver1${k}`, 400, 400, (p) => fxVerdict(p, k, true), at, 0.72); }
      break;
    }
    case "parade": {
      parade(out, cam, id, f, t, (i, k) => (k === "camel" ? (i % 3 ? "calm" : "happy") : i % 3 === 0 ? "calm" : "happy"), paradeShift(f));
      const z = headZ(id, f);
      if (f < W.seventeen - 3) { walkFront(out, cam, BARNUM, [-1.7, DY + 0.02, z - 1.4], t, "grin", { wave: shake(t) }); for (let k = 0; k < 2; k++) dust(out, (f + k * 9) % 18, 0, 18, [LANES[0] - 0.5 + k, DY + 0.02, z + 0.25], 0.5); }
      break;
    }
    case "jumbo": {
      parade(out, cam, id, f, t, (_i, k) => (k === "jumbo" ? (f >= W.jumbo - 2 ? "happy" : "calm") : "calm"), 0);
      const z = headZ(id, f) + 97;
      for (const wf of [W.sixt, W.tons]) for (const x of [-4.2, -2.1]) dust(out, f, wf - 2, 16, [x, DY + 0.15, z - 0.6], 1.5);
      if (f >= W.jumbo - 2) for (let k = 0; k < 3; k++) spark(out, cam, f, W.jumbo - 2 + 3 * k, [-4.9 + 1.9 * k, DY + 4.5, z - 0.5], 0.6);
      break;
    }
    case "breath": {
      const held = f >= W.held - 2;
      for (let k = 0; k < 21; k++) {
        const row = Math.floor(k / 7), x = 19.6 + 1.12 * (k % 7) + 0.5 * (row % 2) + 0.2 * (hh(k, 1) - 0.5), w = FOLK[(k * 7 + 3) % 12];
        man(out, cam, w, [x, D0 + 0.05 + 0.28 * row, HW + 2.2 + 1.25 * row], t, held ? (k % 3 === 0 ? "pained" : "nervous") : k % 3 === 0 ? "shock" : "neutral", { look: 1, blink: held ? 0 : lidAt(t, w.i), headTilt: held ? q(0.03 * Math.sin(t * 20 + k), 40) : 0 }, [W.held], 2.2);
      }
      break;
    }
    case "flinch": {
      parade(out, cam, id, f, t, (i) => (i % 3 ? "happy" : "calm"));
      if (f >= W.flinch - 2) for (let k = 0; k < 3; k++) spark(out, cam, f, W.flinch - 2 + 3 * k, [7, DY + 7 + 5 * (k % 2), -12 + 12 * k], 2.2);
      break;
    }
    case "cable": {
      if (f >= W.bundle - 3) { for (let k = 0; k < 4; k++) spark(out, cam, f, [W.fivet, W.thousand, W.steel, W.wires][k] - 1, IN(CUT, [1.2 * Math.cos(k * 2), 1.2 * Math.sin(k * 2), 0.4]), 0.8); break; }
      man(out, cam, INSPECTOR, [5.05, DY + 0.02, 5.4], t, f >= W.giant - 2 ? "grin" : "smile", { look: -1, wave: 0.6 }, [W.giant]);
      spark(out, cam, f, W.giant - 1, [CX - 0.3, cableY(4) + 0.25, 4], 0.7);
      break;
    }
    case "hair": {
      const two = f >= W.pull2 - 3, z = 6.5, C = (x: number, y: number, dz = 0): V3 => IN(CIRCUS, [x, y, z + dz]);
      if (!two) {
        const snap = f >= W.snaps - 1, pose = snap ? 0.2 : q(0.35 + 0.65 * smooth01((f - W.pull + 4) / 18), 12), back = snap ? easeO((f - W.snaps) / 10) : 0, bx = -0.1 - 0.12 * back, px = 1.32;
        const hand: V3 = [bx + 0.56, 1.2, 0], root: V3 = [px - 0.17, 1.62, 0];
        man(out, cam, LADY, C(px, 0), t, snap ? "grin" : pose > 0.6 ? "nervous" : "neutral", { look: -1 }, [W.snaps]);
        const ex: Expr = snap ? "shock" : "stern";
        add(out, cam, BARNUM, C(bx, 0, 0.1), { mode: "stand", expr: ex }, { near: 2, roll: q(0.16 * back, 20), side: { dx: 1, dz: 0, so: { mode: "push", pose, expr: ex, blink: lidAt(t, BARNUM.i), hand: [560, 420] } } });
        const cx = (hand[0] + root[0]) / 2, cy = (hand[1] + root[1]) / 2, P = (v: V3): [number, number] => [600 + (v[0] - cx) * 1000, 250 - (v[1] - cy) * 1000], a = P(root), b = P(hand), sn = snap ? q(clamp01((f - W.snaps + 2) / 10), 10) : 0;
        if (f < W.snaps + 12) fxAt(out, `hair${sn}|${a.map(Math.round)}|${b.map(Math.round)}`, 1200, 500, (p) => fxHair(p, a[0], a[1], b[0], b[1], sn), C(cx, cy, 0.22), 1.2, 0.5);
        burst(out, f, W.snaps - 1, C(cx, cy, 0.3), 0.7);
      } else {
        const pull = smooth01((f - W.pull2) / 16), all = f >= W.entire - 3 ? easeO((f - W.entire + 3) / 14) : 0, bx = 0.02 - 0.2 * all, px = 1.5 - 0.38 * all, r = 0.6 * all;
        const hand: V3 = [bx + 0.57, 0.98 - 0.06 * all, 0], hop = 0.12 * Math.sin(Math.PI * all) + 0.1 * all, root: V3 = [px - 1.6 * Math.sin(r) - 0.24 * Math.cos(r), hop + 1.6 * Math.cos(r) - 0.2 * Math.sin(r), 0];
        const lx: Expr = all > 0 ? "shock" : pull > 0.5 ? "nervous" : "neutral", bxp: Expr = all > 0 ? "laugh" : "stern", pose = q(0.5 + 0.5 * pull, 12);
        add(out, cam, LADY, C(px, hop), { mode: "stand", expr: lx }, { near: 2, roll: q(r, 60), noBlob: all > 0.3, side: { dx: 1, dz: 0, so: { mode: "stand", expr: lx, blink: lidAt(t, LADY.i) } } });
        add(out, cam, BARNUM, C(bx, 0, 0.1), { mode: "stand", expr: bxp }, { near: 2, roll: q(0.12 * all, 30), side: { dx: 1, dz: 0, so: { mode: "push", pose, expr: bxp, blink: lidAt(t, BARNUM.i), hand: [564, 522] } } });
        const cx = (hand[0] + root[0]) / 2, cy = (hand[1] + root[1]) / 2, P = (v: V3): [number, number] => [600 + (v[0] - cx) * 1000, 250 - (v[1] - cy) * 1000], a = P(root).map(Math.round), b = P(hand).map(Math.round), ta = q(0.4 + 0.6 * pull, 8);
        fxAt(out, `tail${a}|${b}|${ta}`, 1200, 500, (p) => fxTail(p, a[0], a[1], b[0], b[1], ta), C(cx, cy, 0.2), 1.2, 0.5);
        dust(out, f, W.entire - 1, 16, C(px + 0.1, 0.12, 0.2), 0.7);
        bang(out, f, W.entire - 2, C(1.5, 2.15, 0.2), 0.45);
      }
      break;
    }
    case "share": {
      const thin = f >= W.thin - 2, k = thin ? easeO((f - W.thin + 2) / 8) : 0, wob = thin ? 0.08 * Math.sin((f - W.thin) * 0.9) * Math.exp(-(f - W.thin) / 8) : 0;
      beast(out, cam, { i: 60, kind: "jumbo", x: RIG[0], y: RIG[1] + 1.41 + (thin ? 0 : 0.03 * Math.sin(t * 2.4)), z: RIG[2], s: 1.2 }, 0, 1, 0, t, thin ? "shock" : f >= W.jumbo2 - 3 ? "worried" : "happy", { moving: false, side: false, noBlob: true, sq: [q(1 + 0.42 * k + wob, 60), q(1 - 0.48 * k - wob, 60)] });
      man(out, cam, BARNUM, IN(RIG, [1.8, 0, 1.7]), t, thin ? "laugh" : "grin", { look: -1, wave: f >= W.carries - 2 ? 0.6 : undefined }, [W.thin]);
      if (f >= W.every - 2 && f < W.jumbo2 - 5) for (let j = 0; j < 9; j++) { const u = (((f - W.every) / 34 + j * 0.37) % 1 + 1) % 1; spark(out, cam, Math.round(u * 14), 0, IN(RIG, [-2.4 + 0.6 * j, 1.9 + 5.4 * u, 0.95 - 0.5 * u]), 0.32); }
      break;
    }
    case "hiding": {
      const at: V3 = [CX + 1.1, cableY(5) + 0.35, 5.2];
      spark(out, cam, f, W.hiding, toCam(cam, at, 0.3), 0.7); bang(out, f, W.hiding + 2, [CX + 0.9, DY + 3.9, 5.2], 0.6);
      break;
    }
    case "dealer": {
      const sly = f >= W.crooked - 2, slip = f >= W.slipped - 4;
      man(out, cam, DEALER, IN(YARD, [0.15, 0, 0]), t, slip ? "grin" : sly ? "stern" : "smile", { look: slip ? 1 : sly ? -1 : 0, wave: slip ? undefined : 0.55, headTilt: sly ? q(0.05 * Math.sin(t * 5), 30) : 0 }, [W.crooked, W.slipped]);
      if (f < W.crooked - 3) man(out, cam, CLERK, IN(YARD, [1.75, 0, 1.4]), t, "whistle", { look: 1 });
      if (f >= W.rotten - 2) { dust(out, f, W.rotten - 2, 18, IN(YARD, [1.5, 1.0, -0.1]), 0.9, "176,86,44"); }
      spark(out, cam, f, W.slipped + 4, IN(YARD, [0.42, 1.72, 0.3]), 0.3);
      break;
    }
    case "test": {
      if (f >= W.andit - 3) { bang(out, f, W.woven - 2, IN(CUT, [0.45, 1.55, 1.0]), 0.8); break; }
      const few = f >= W.fiveg - 2, done = f >= W.tested + 12;
      man(out, cam, INSPECTOR, IN(YARD, [24.25, 0, few ? -0.1 : 0.35]), t, few ? "shock" : done ? "nervous" : "neutral", { look: few ? 0 : 1, wave: few ? 0.6 : undefined }, [W.tested + 12, W.fiveg]);
      if (!few) man(out, cam, CLERK, IN(YARD, [25.95, 0, 0.35]), t, done ? "nervous" : "neutral", { look: -1 }, [W.tested + 12]);
      if (f >= W.tested && !few) for (let c = 0; c < 8; c++) dust(out, f, W.tested + 3 + c * 4, 12, IN(YARD, [23 + c * 0.575, 2.2 + 0.4 * (c % 3), -1.1]), 0.9, "190,110,70");
      if (few) [12, 25, 33, 44, 52].forEach((g, k) => { const at = IN(YARD, [23 + Math.floor(g / 10) * 0.575, 0.75 + (g % 10) * 0.575, -1.1]); spark(out, cam, f, W.fiveg - 1 + 4 * k, at, 0.55); spark(out, cam, f, W.good + 4 * k, at, 0.45); });
      break;
    }
    case "roebling": {
      const bad = f >= W.withthe - 3, four = f >= W.four - 2, six = f >= W.sixtimes - 2;
      const ex: Expr = bad ? (f >= W.stronger2 - 2 ? "grin" : four ? "relief" : "nervous") : six ? "laugh" : f >= W.roebling - 2 ? "grin" : "smile";
      man(out, cam, ROEBLING, IN(STUDY, [-0.8, 0, -1.15]), t, ex, { look: 1, wave: six && !bad ? 0.5 : undefined }, [W.roebling, W.sixtimes, W.withthe, W.four, W.stronger2]);
      const cols = ["#c9383c", "#2f7f86", "#3a5f9a", "#8a5aa8", "#d9822f", "#4a8a4a"];
      for (let k = 0; k < 6; k++) {
        const f0 = W.sixtimes - 4 + 3 * k, out4 = k >= 4 && f >= W.four - 2, x = 0.04 + 0.262 * k, kk = out4 ? q(1 - easeO((f - W.four + 2) / 7), 12) : pop(f, f0);
        if (f < f0 || kk < 0.05) { if (out4) dust(out, f, W.four, 14, IN(STUDY, [x, 1.3, -1.0]), 0.3); continue; }
        fxAt(out, `toy${k}|${kk}`, 500, 400, (p) => fxToy(p, kk, cols[k]), IN(STUDY, [x, 1.18 + 0.115, -1.0]), 0.3, 0.24);
      }
      if (bad) dust(out, f, W.withthe - 2, 16, IN(STUDY, [0.7, 1.25, -1.0]), 0.35, "176,86,44");
      for (const wf of [W.sixtimes, W.stronger2]) spark(out, cam, f, wf + 4, IN(STUDY, [0.7, 1.95, -1.0]), 0.32);
      break;
    }
    case "adding": {
      if (f >= W.made - 4) {
        const at = IN(YARD, [0.0, 0, 0]), pay = f >= W.crook - 2, c = q(Math.cos(f * 0.4), 8);
        man(out, cam, DEALER, at, t, pay ? "pained" : "nervous", { look: 1 }, [W.crook]);
        man(out, cam, BOSS[2], IN(YARD, [0.92, 0, 0.1]), t, pay ? "grin" : "stern", { look: -1, wave: 0.35 }, [W.pay]);
        for (let j = 0; j < 7; j++) { const u = (f - (W.made + 2 * j)) / 14; if (u >= 0 && u < 1) fxAt(out, `coin${c}`, 160, 160, (p) => fxCoin(p, c), IN(YARD, [0.3 + 0.85 * u, 1.15 + 0.65 * Math.sin(Math.PI * u), 0.5]), 0.17); }
      } else if (f >= W.goodw - 3) { for (let k = 0; k < 3; k++) spark(out, cam, f, W.goodw + 8 * k, IN(CUT, [2.1 * Math.cos(k * 2.1 + 0.4), 2.1 * Math.sin(k * 2.1 + 0.4), 0.5]), 0.9); }
      else {
        man(out, cam, CREW[0], [5.75, DY + 0.02, 5.0], t, "smile", { look: -1, prop: ["hammer", q(0.5 + 0.5 * Math.sin(t * 9), 10)] } as Partial<FrontOpts>);
        man(out, cam, CREW[1], [4.75, DY + 0.02, 5.2], t, "grin", { look: -1, wave: 0.7 });
        spark(out, cam, f, W.hundred, [CX - 0.3, cableY(4) + 0.2, 3.6], 0.7);
      }
      break;
    }
    case "today": {
      if (f >= W.still - 5) { spark(out, cam, f, W.still, IN(CUT, [0.5, 0.5, 0.6]), 0.8); bang(out, f, W.today - 2, IN(CUT, [0.8, 1.25, 0.8]), 0.75); break; }
      for (let k = 0; k < 10; k++) { const dz = k % 2 ? 1 : -1; walker(out, cam, TOUR[k % 8], [k % 2 ? 0.4 : -0.4, DY + 0.24, 15 + 4.2 * k + dz * 1.1 * u0], 0, dz, 1.1, t, k % 3 ? "smile" : "grin"); }
      break;
    }
    case "ending": {
      if (f < W.rotten2 - 4) {
        parade(out, cam, id, f, t, (i) => (f >= W.safe - 2 || i % 3 ? "happy" : "calm"));
        walkFront(out, cam, BARNUM, [-1.0, DY + 0.02, headZ(id, f) - 1.5], t, f >= W.safe - 2 ? "laugh" : "grin", { wave: cheerWave(t, 0, true) });
        break;
      }
      const all = f >= W.all - 2;
      beast(out, cam, { i: 60, kind: "jumbo", x: -3.75, y: DY + 0.02, z: 1.8, s: 1.42 }, 0, -1, 0, t, all ? "worried" : "shock", { moving: false, side: false, look: 1 });
      man(out, cam, BARNUM, [-2.15, DY + 0.02, -0.9], t, all ? "nervous" : "shock", { look: all ? 0 : 1 }, [W.all], 2);
      spark(out, cam, f, W.rotten2 - 1, [-CX + 0.9, cableY(0.4) + 0.5, 0.2], 0.6); bang(out, f, W.rotten2 - 2, [-6.2, DY + 4.4, 1.0], 0.7);
      break;
    }
  }
  return out;
};
export { FPS };
