// Who is in each shot of "Breakfast on a Tightrope" and what they do, timed to the words (story.ts W).
// Our own caricatures, not likenesses. The sprite machinery is in castlib.ts, rope, pole, stove and boat in hero.ts.
import { townsfolk, mix, INK, SKINS, Outfit, Expr, FrontOpts, Pen } from "../../engine/toon";
import { fxIdea, fxPiggy, fxBlindfold, fxToque, fxOmelette, fxFlame, fxGull, pan, bottle, pencil, broom, plate, fork, pocket, spyglass, bag, haul, Held } from "./fx";
import { W, SHOTS, FPS, V3, A, B, U, OV, PARK, TURN, HOUSE, BOAT, DECK, CUT2, CUT3, CUT4B, CUT4C, CUT7B, CUT7C, CUT12, CUT18, Rig, rigAt, rigPos, ropeAt, RP, clamp01 } from "./story";
import { Stage, CamInfo, Who, who, setLight, add, man, walker, bang, spark, dust, fxAt, toCam, IN, F_, q, hh, easeO, smooth01, lidAt } from "./castlib";
export type { Stage, CamInfo };

const BLOND = "#e0a848";
const BLONDIN_O: Outfit = { jacket: "#f4c232", pants: "#ee7fa4", boots: "#f4ece0", hat: "hair", hair: BLOND, fringe: 0.25, moustache: "#a8641e", beard: "#c98a34", buttons: "#d8483c", sash: "#e2607e", skin: SKINS[0] };
const BLONDIN = who(900, BLONDIN_O, "blondin");
const PACKED = who(900, { ...BLONDIN_O, sash: undefined, belt: "#8a4a30" }, "blondinpack");
const COAT = who(900, { ...BLONDIN_O, jacket: "#3f5f9a", pants: "#5a5a6a", boots: "#3a2a20", sash: undefined, buttons: "#f0c648" }, "blondincoat");
const HARRY_O: Outfit = { jacket: "#7a4a8a", pants: "#4a4658", boots: "#2b2328", hat: "tophat", moustache: "#4a2c1e", hair: "#4a2c1e", buttons: "#f0c648", skin: SKINS[1] };
const HARRY = who(903, HARRY_O, "harry"), SLEEVE = mix(HARRY_O.jacket, INK, 0.45);
const FOLK: Who[] = Array.from({ length: 12 }, (_, v) => who(1300 + v, { ...townsfolk(v), ...(v % 4 === 2 ? { moustache: "#5a3a26" } : {}) }, `folk${v}`));
const CREW = (v: number) => who(920 + v, { jacket: ["#b5653f", "#4f7f9a", "#6a8a4a"][v % 3], pants: "#5a4a3a", boots: "#3a2a20", hat: "cap", cap: ["#3a4a6a", "#c0453a", "#8a6a3a"][v % 3], skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#3a2a20" : undefined, build: v === 1 ? "stout" : "adult" } as Outfit, `crew${v}`);

type Hand = NonNullable<FrontOpts["hands"]>[number];
const H = (side: -1 | 1, x: number, y: number, id?: string, draw?: Held, elbow?: [number, number]): Hand => ({ side, at: [q(x, 2), q(y, 60)], id, draw, elbow });
const pop = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 20);
const GRIP: Hand[] = [H(-1, -57, 0.42, undefined, undefined, [-60, 0.2]), H(1, 57, 0.42, undefined, undefined, [60, 0.2])];

/** a point on a body: dx to screen right, dy up from the feet, d toward the lens, turned with the lean */
const onBody = (cam: CamInfo, at: V3, roll: number, dx: number, dy: number, d = 0.12): V3 => {
  const c = Math.cos(roll), s = Math.sin(roll), x = dx * c - dy * s, y = dx * s + dy * c, vx = cam.pos.x - at[0], vz = cam.pos.z - at[2], L = Math.hypot(vx, vz) || 1;
  return [at[0] + (vz / L) * x + (vx / L) * d, at[1] + y, at[2] - (vx / L) * x + (vz / L) * d];
};
/** a hand position (toon.ts units) in metres on the body */
const handXY = (x: number, y: number): [number, number] => [x * 0.0051, 1.14 - 0.48 * y];
const SIT = 0.9, SEAT = SIT * 0.48 - 0.06;
/** the man on the rope: walking toward the lens, standing or sitting, leaning by the rig's roll */
const roper = (out: Stage, cam: CamInfo, r: Rig, t: number, expr: Expr, hands: Hand[] | undefined, more: Partial<FrontOpts> = {}, swaps: number[] = [], w: Who = BLONDIN, scale = 1): V3 => {
  const p = rigPos(r), at: V3 = r.sit ? [p[0], p[1] - SEAT * scale, p[2]] : p, roll = q(r.roll, 200), blink = lidAt(t, w.i, swaps.map((s) => s / FPS));
  add(out, cam, w, at, { mode: r.sit ? "sit" : r.speed > 0 ? "stroll" : "stand", shins: r.sit ? SIT : undefined, phase: r.speed > 0 ? q((t * r.speed) / 1.15 - Math.floor((t * r.speed) / 1.15), 24) : undefined, expr, blink, look: 0, stance: 0.12, hands: hands ?? (r.pole ? GRIP : undefined), ...more }, { near: 1.4, roll, noBlob: true, scale });
  return at;
};
const on = (out: Stage, cam: CamInfo, at: V3, roll: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, dx: number, dy: number, w: number, d = 0.14) =>
  fxAt(out, key, cw, ch, draw, onBody(cam, at, roll, dx, dy, d), w, (w * ch) / cw, { rot: roll });
const toque = (out: Stage, cam: CamInfo, at: V3, roll: number, sit = false) => on(out, cam, at, roll, "toque", 400, 360, fxToque, 0, 1.87 - (sit ? 0.24 : 0), 0.52, 0.03);

/** smoke from the stove's pipe, flames on its plate */
const smoke = (out: Stage, f: number, o: V3) => { for (let k = 0; k < 6; k++) { const a = ((f * 0.028 + k / 6) % 1 + 1) % 1; dust(out, a * 40, 0, 40, IN(o, [-0.18 + 0.3 * a + 0.05 * Math.sin(k * 3), 1.24 + 1.5 * a, -0.5 * a]), 0.28 + 0.4 * a, "236,236,240"); } };
/** the omelette in the pan or turning over in the air above it */
const flip = (out: Stage, cam: CamInfo, at: V3, f: number, f0: number, hx: number, hy: number, n = 26) => {
  const u = clamp01((f - f0) / n), [x, y] = handXY(hx, hy);
  on(out, cam, at, 0, `om${Math.round(u * 24)}`, 400, 400, (p) => fxOmelette(p, u * Math.PI * 2), x + 0.25, y + 0.1 + 0.62 * Math.sin(Math.PI * u), 0.36, 0.2);
};

/** the two crowds: rows of people along a rim beside the rope's frame (left rim: s = -1) */
const SPOTS: V3[] = Array.from({ length: 58 }, (_, k): V3 => { const row = k % 3, i = Math.floor(k / 3), z = (i - 9.5) * 1.25 + 0.5 * hh(k, 4); return [1.7 + row * 1.35 + 0.35 * hh(k, 5), 0, z + (Math.abs(z) < 1.6 ? 2.4 * (z < 0 ? -1 : 1) : 0)]; });
const crowdAt = (out: Stage, cam: CamInfo, side: -1 | 1, t: number, mood: (k: number) => [Expr, boolean], n = 58) => {
  const o = side < 0 ? A : B;
  for (let k = 0; k < n; k++) { const s = SPOTS[k], [e, up] = mood(k), w = FOLK[(k * 5 + 3) % 12], at: V3 = [side * (60.6 + s[0]) , 0, o[2] + s[2]];
    add(out, cam, w, at, { mode: "stand", expr: e, blink: 0, look: k % 2 ? 0.5 : -0.5, hands: up ? [H(-1, -48, -0.7 - 0.1 * Math.sin(t * 11 + k)), H(1, 48, -0.7 + 0.1 * Math.sin(t * 11 + k))] : undefined }, { near: 2.4, scale: 0.94 + 0.1 * hh(k, 8) }); }
};
const awed = (k: number): [Expr, boolean] => [k % 3 ? "shock" : "nervous", false];
const thrilled = (k: number): [Expr, boolean] => [k % 2 ? "laugh" : "grin", k % 3 !== 1];

/** the passengers along the boat's near rail */
const PAX: [number, number, number][] = [[-3.6, 1.7, 3], [-2.2, 1.9, 0], [-0.7, 1.6, 5], [0.75, 1.75, 8], [2.2, 1.6, 1], [3.7, 1.8, 6]];
const riders = (out: Stage, cam: CamInfo, t: number, e: (k: number) => Expr, up: (k: number) => boolean) => PAX.forEach(([x, z, v], k) => add(out, cam, FOLK[v], IN(BOAT, [x, DECK + 0.12 * Math.sin(t * 1.4), z]), { mode: "stand", expr: e(k), blink: 0, look: 0, hands: up(k) ? [H(-1, -30, -0.95 - 0.06 * Math.sin(t * 9 + k)), H(1, 30, -0.95 + 0.06 * Math.sin(t * 9 + k))] : undefined }, { near: 2, noBlob: true, scale: 1.12 }));

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], f = F_(t), rig = rigAt(id, f), r = rig!;
  setLight(s.light, cam);
  const O = (d: V3) => IN(OV, d);
  const gull = (at: V3, k: number, size: number, shock: boolean) => { const w = q(Math.sin(t * 13 + k * 2), 6); fxAt(out, `gull${w}${shock}`, 500, 400, (p) => fxGull(p, w, shock), at, size, size * 0.8); };
  /** Harry on his back, his arms round the neck */
  const carried = (e: Expr, he: Expr, swaps: number[], hw: number[], tight = 0, look = 0) => {
    const p = rigPos(r), roll = q(r.roll, 200), h = onBody(cam, p, roll, 0.02, 0.6, -0.12);
    add(out, cam, HARRY, h, { mode: "stand", expr: he, blink: he === "shock" ? 0 : lidAt(t, 903, hw.map((x) => x / FPS)), look, hands: [H(-1, -34, 0.3), H(1, 34, 0.3)] }, { near: 1.4, roll: q(roll * 1.12, 200), noBlob: true, scale: 0.96 });
    const at = roper(out, cam, r, t, e, GRIP, {}, swaps);
    on(out, cam, at, roll, `piggy${tight}`, 620, 760, (pp) => fxPiggy(pp, SLEEVE, tight), 0, 0.93, 0.7, 0.1);
  };
  switch (s.crowd) {
    case "hook": {
      const at = roper(out, cam, r, t, f < W.omelette ? "grin" : f < W.tightrope ? "laugh" : "grin", [H(-1, -44, 0.5), H(1, 44, -0.02, `pan${f >= 6 && f < 34}`, pan(-0.06, !(f >= 6 && f < 34)), [60, 0.3])], {}, [W.omelette]);
      toque(out, cam, at, r.roll); if (f >= 6 && f < 34) flip(out, cam, at, f, 6, 44, -0.02, 28); const o = RP(r.s, 0.92, 0, 0); smoke(out, f, o);
      if (f >= W.tightrope) { gull(IN(at, [-3.4 + 0.02 * f, -0.6, 1.5]), 1, 1.2, true); crowdAt(out, cam, -1, t, awed); }
      break;
    }
    case "arrive": {
      if (f < CUT2) {
        const u = smooth01((f - 112) / 60);
        if (f < 172) walker(out, cam, COAT, O([1.75 - 1.75 * u, 0, 0.6 - 0.6 * u]), -0.7, -0.6, 1.0, t, "smile"); else man(out, cam, COAT, O([0, 0, 0]), t, f >= W.came - 2 ? "laugh" : "grin", { look: -1, hands: [H(1, 56, 0.86, "bag", bag), H(-1, -52, f >= W.blondin - 2 ? -0.45 : 0.5)] }, [W.blondin, W.came]);
        man(out, cam, FOLK[1], O([-0.62, 0, -2.6]), t, "smile", { look: -1 }); man(out, cam, FOLK[0], O([0.55, 0, -4.4]), t, "neutral", { look: -1 }); man(out, cam, FOLK[8], O([-0.75, 0, -6.4]), t, "grin", { look: -1 });
      } else for (let k = 0; k < 4; k++) gull([12 - k * 6 + 0.12 * (f - CUT2), 4 + k * 2.4 + Math.sin(t * 3 + k), 0 - k * 9], k, 2.2, false);
      break;
    }
    case "view": {
      if (f < CUT3) {
        const e: Expr = f >= W.admired - 2 ? "relief" : "smile";
        man(out, cam, FOLK[3], O([-0.85, 0, -0.5]), t, e, { look: -1, hands: [H(1, 14, -0.12), H(-1, -14, -0.12)] }, [W.admired]); man(out, cam, FOLK[0], O([0.1, 0, -1.4]), t, "grin", { look: -1, hands: [H(-1, -26, -0.52, "spy", spyglass, [-54, -0.1])] }); man(out, cam, FOLK[5], O([-0.5, 0, -3.6]), t, "relief", { look: -1 }); man(out, cam, FOLK[8], O([0.85, 0, -3.1]), t, "smile", { look: -1 });
        man(out, cam, COAT, O([1.0, 0, 0.3]), t, "neutral", { look: -1 });
      } else {
        const go = f >= W.walk - 2;
        man(out, cam, COAT, O([-0.1, 0, 0]), t, go ? "grin" : f >= W.wanted - 2 ? "smile" : "neutral", { look: go ? 0 : -1, hands: go ? [H(1, 60, -0.3, undefined, undefined, [66, 0.05])] : [H(1, 16, -0.36, undefined, undefined, [58, 0.08])] }, [W.wanted, W.walk]);
        if (f >= W.wanted - 4) { const k = pop(f, W.wanted - 4, 10), st = q(smooth01((f - W.walk + 4) / 24), 16); fxAt(out, `idea${k}${st}`, 700, 700, (p) => fxIdea(p, k, st), O([0.02, 2.62, -0.5]), 1.2); }
      }
      break;
    }
    case "stretch": {
      if (f < CUT4B) {
        const h = 0.12 * Math.sin(t * 9), pull = f < W.gorge;
        const P = (fwd: number, side: number): V3 => { const p = IN(B, [U[0] * fwd + U[2] * side, 0, U[2] * fwd - U[0] * side]); return [p[0], 0, p[2]]; };
        [[COAT, 2.4, -0.55], [CREW(0), 4.0, -0.5], [CREW(1), 5.6, -0.5]].forEach(([w, a, b], k) => man(out, cam, w as Who, P((a as number) + (pull ? h : 0), b as number), t, pull ? (k ? "pained" : "stern") : "grin", { look: -1, hands: [H(-1, -28 + 30 * h, 0.22, "haul", haul), H(1, 24 + 30 * h, 0.3)], headTilt: pull ? 0.08 : 0 }));
      } else if (f < CUT4C) for (let k = 0; k < 3; k++) gull([30 + k * 9 - 0.1 * (f - CUT4B), 14 + 3 * k, 6 - 10 * k], k, 3.2, false);
      else { riders(out, cam, t, () => "shock", () => false); gull([-6 + 0.08 * (f - CUT4C), -16, 6], 1, 2.4, false); }
      break;
    }
    case "pole": {
      crowdAt(out, cam, -1, t, awed);
      const at = roper(out, cam, r, t, f >= W.pole - 2 ? "grin" : "smile", undefined, {}, [W.pole]);
      if (f >= W.pole - 1) for (const x of [-0.95, 0.95]) spark(out, cam, f, W.pole - 1 + (x > 0 ? 4 : 0), onBody(cam, at, r.roll, x, 0.96), 0.4);
      break;
    }
    case "crowd": crowdAt(out, cam, -1, t, (k) => (f >= W.watch - 2 ? [k % 3 ? "shock" : "nervous", false] : k % 4 ? ["grin", k % 3 === 0] : ["laugh", true])); break;
    case "bottle": {
      if (f < CUT7B) { crowdAt(out, cam, -1, t, awed, 40); roper(out, cam, r, t, f >= W.sat - 6 ? "relief" : "smile", r.sit ? [H(-1, -44, 0.62), H(1, 44, 0.62)] : undefined, {}, [W.sat]); if (r.sit) spark(out, cam, f, W.sat, onBody(cam, rigPos(r), 0, 0.5, 1.2), 0.3); break; }
      if (f < CUT7C) { roper(out, cam, r, t, "grin", [H(-1, -44, 0.5), H(1, 40, 0.3)], {}, [], BLONDIN, 2.6); riders(out, cam, t, (k) => (k % 2 ? "laugh" : "shock"), (k) => f > W.line && k % 2 === 0); break; }
      const got = f >= W.bottle - 1, hv = 0.06 * Math.sin(t * 20);
      const at = roper(out, cam, r, t, got ? "laugh" : "stern", got ? [H(-1, -44, 0.55), H(1, 52, -0.42, "botR", bottle(0.1), [66, 0.06])] : [H(-1, 40, 0.2 + hv, undefined, undefined, [-40, 0.5]), H(1, 58, 0.36 - hv)], {}, [W.bottle]);
      if (got) spark(out, cam, f, W.bottle, onBody(cam, at, 0, 0.36, 1.62), 0.4);
      break;
    }
    case "drink": {
      if (f < W.strolled - 4) { const d = smooth01((f - W.drink + 8) / 8); roper(out, cam, r, t, d > 0.6 ? "smile_closed" : "smile", [H(-1, -44, 0.55), H(1, 44 - 18 * d, -0.1 - 0.12 * d, `bot${q(d, 6)}`, bottle(q(-0.2 - 1.15 * d, 8)), [70, 0.1])], { headTilt: q(0.06 * d, 30) }); }
      else { crowdAt(out, cam, -1, t, thrilled, 40); roper(out, cam, r, t, "whistle", undefined); }
      break;
    }
    case "easy": {
      const y = f >= W.too - 3;
      [[-0.95, -2.2, 3], [0.9, -2.0, 0], [0.05, -3.2, 5], [-0.7, -4.6, 10], [0.95, -4.2, 7]].forEach(([x, z, v], k) => man(out, cam, FOLK[v], O([x, 0, z]), t, k % 2 ? "laugh" : "grin", { look: 0, hands: [H(-1, -46, -0.7 - 0.1 * Math.sin(t * 12 + k)), H(1, 46, -0.7 + 0.1 * Math.sin(t * 12 + k))] }));
      man(out, cam, BLONDIN, O([0.05, 0, 0]), t, y ? "relief_open" : "neutral", { look: y ? 0 : 1, headTilt: y ? 0.06 : 0, hands: y ? [H(1, 16, -0.42, undefined, undefined, [58, 0.02]), H(-1, -50, 0.45)] : [H(1, 30, 0.35), H(-1, -30, 0.35)] }, [W.too]);
      break;
    }
    case "blind": {
      crowdAt(out, cam, -1, t, awed, 40);
      const at = roper(out, cam, r, t, f >= W.blindfolded + 12 ? "grin" : "whistle", undefined, { headTilt: 0.03 }), k = q(Math.sin(t * 6), 4);
      on(out, cam, at, r.roll, `blind${k}`, 600, 260, (p) => fxBlindfold(p, k), 0.02, 1.47, 0.58, 0.05);
      gull(IN(at, [-1.7, 1.2 + 0.1 * Math.sin(t * 4), -1.6]), 1, 0.9, true); bang(out, f, W.blindfolded, IN(at, [-1.1, 1.9, -1.4]), 0.42);
      break;
    }
    case "barrow": crowdAt(out, cam, -1, t, awed, 40); roper(out, cam, r, t, f >= W.wheelbarrow - 2 ? "grin" : "stern", [H(-1, -52, 0.62), H(1, 52, 0.62)], {}, [W.wheelbarrow]); break;
    case "stove": {
      if (f < CUT12) { crowdAt(out, cam, -1, t, awed, 40); roper(out, cam, r, t, f >= W.stove - 2 ? "pained" : "stern", undefined, {}, [W.stove], PACKED); break; }
      const has = f >= W.made - 4, u0 = W.made + 2, fly = f >= u0 && f < u0 + 22, o = RP(r.s, 0.92, 0, 0);
      const at = roper(out, cam, r, t, f >= W.omelette2 - 2 ? "laugh" : has ? "smile" : f >= W.fire - 1 ? "grin" : "neutral", has ? [H(-1, -44, 0.5), H(1, 44, -0.02, `pan${fly}`, pan(-0.06, !fly), [60, 0.3])] : [H(-1, -44, 0.5), H(1, 40, 0.42)], {}, [W.fire, W.omelette2]);
      toque(out, cam, at, r.roll); if (fly) flip(out, cam, at, f, u0, 44, -0.02, 22);
      if (f >= W.lit) { smoke(out, f, o); const k = Math.floor(f / 3) % 4, g = pop(f, W.fire - 3); if (!has) for (const d of [-0.12, 0.1]) fxAt(out, `fl${k}`, 200, 260, (p) => fxFlame(p, k + (d > 0 ? 1 : 0)), toCam(cam, IN(o, [d, 0.78 + 0.2 * g, 0]), 0.1), 0.26 * g, 0.36 * g); }
      if (f >= W.omelette2) spark(out, cam, f, W.omelette2, onBody(cam, at, 0, 0.55, 1.5), 0.35);
      break;
    }
    case "heap": {
      const see = f >= W.things - 4;
      man(out, cam, BLONDIN, O([-0.5, 0, 0]), t, see ? (f >= W.carry - 2 ? "grin" : "smile") : "neutral", { look: see ? 1 : -1, hands: see ? [H(1, 18, -0.38, undefined, undefined, [58, 0.05])] : [H(1, 34, -0.95, undefined, undefined, [66, -0.35]), H(-1, -50, 0.4)] }, [W.things, W.carry]);
      man(out, cam, HARRY, O([0.72, 0, 0.1]), t, f >= W.carry - 2 ? "nervous" : "smile", { look: f >= W.things ? -1 : 0, hands: [H(1, 40, 0.3, undefined, undefined, [60, 0.25])] }, [W.carry]);
      break;
    }
    case "manager": crowdAt(out, cam, -1, t, awed, 40); carried("grin", f >= W.manager - 2 ? "shock" : "nervous", [], [W.manager]); bang(out, f, W.manager - 1, onBody(cam, rigPos(r), 0, -0.62, 2.35), 0.45); break;
    case "harry": carried("smile", f >= W.told - 2 ? "grin" : f >= W.harry - 2 ? "nervous" : "neutral", [], [W.harry, W.told], 0, f >= W.told ? 0 : -1); break;
    case "wobble": {
      if (f < W.when2 - 6) { carried(f >= W.unluckily + 12 ? "smile" : "neutral", "nervous", [], [], 0, 0); break; }
      const go = f >= W.wobble - 2; carried(go ? (f >= W.too2 ? "nervous" : "shock") : "smile", go ? "shock" : "nervous", [W.wobble], [W.wobble], go ? 1 : 0);
      if (go) for (const x of [-1, 1]) { const w = f - (x < 0 ? W.wobble : W.wobble2); if (w >= 0 && w < 16) spark(out, cam, f, x < 0 ? W.wobble : W.wobble2, onBody(cam, rigPos(r), r.roll, x * 0.75, 1.9), 0.34); }
      break;
    }
    case "secret": {
      const at = roper(out, cam, r, t, f >= W.pole2 - 2 ? "grin" : "smile", undefined, {}, [W.pole2]); crowdAt(out, cam, -1, t, awed, 40);
      [-2.7, 2.7, -1.5, 1.5].forEach((x, k) => spark(out, cam, f, W.secret + 4 * k, onBody(cam, at, r.roll, x, 0.94 - 0.036 * x * x), 0.6));
      break;
    }
    case "pencil": {
      if (f < CUT18) {
        const n = f - (W.falls - 9), rot = n < 0 ? 0.05 * Math.sin(f * 0.5) : 0.05 + 1.7 * Math.min(1, (n / 11) ** 2), drop = n > 9 ? Math.min(1.6, ((n - 9) / 9) ** 2) : 0, hit = f >= W.falls - 1;
        man(out, cam, BLONDIN, IN(PARK, [0, 0, 0]), t, hit ? (f >= W.once + 6 ? "stern" : "shock") : f >= W.pencil - 2 ? "neutral" : "smile", { look: hit ? 0.6 : 0.6, hands: [H(1, 60, -0.12, `pc${q(rot, 14)}${q(drop, 10)}`, drop < 1.55 ? pencil(q(rot, 14), q(drop, 10)) : undefined, [66, 0.2]), H(-1, -50, 0.4)] }, [W.pencil, W.falls]);
        bang(out, f, W.falls, IN(PARK, [-0.55, 2.0, 0.1]), 0.36);
      } else {
        const tip = 0.3 * Math.sin((f - W.tips + 8) * 0.075) * smooth01((f - W.broom - 4) / 14), x = -0.42 * tip * 1.6;
        man(out, cam, BLONDIN, IN(PARK, [-0.12 - x, 0, 0]), t, f >= W.catch - 2 ? "laugh" : Math.abs(tip) > 0.2 ? "nervous" : "smile", { look: 0.6, hands: [H(1, 52, -0.1, `br${q(tip, 40)}`, broom(q(tip, 40)), [64, 0.24]), H(-1, -58, 0.05)] }, [W.catch]);
        if (f >= W.catch) spark(out, cam, f, W.catch, IN(PARK, [0.3, 2.75, 0.2]), 0.4);
      }
      break;
    }
    case "weights": {
      const p = f >= W.far - 10 && f < W.far + 6;
      man(out, cam, BLONDIN, IN(TURN, [0, 0, -0.5]), t, f >= W.hard - 2 ? "nervous" : f >= W.far ? "grin" : "smile", { look: f >= W.middle ? 1 : -1, hands: [H(-1, p ? -78 : -58, p ? -0.35 : 0.2), H(1, p ? 78 : 58, p ? -0.35 : 0.2)] }, [W.far, W.hard]);
      break;
    }
    case "fix": {
      crowdAt(out, cam, -1, t, awed, 40); const big = Math.abs(r.roll) > 0.07;
      const at = roper(out, cam, r, t, f >= W.fix - 2 ? "grin" : big ? "nervous" : "smile", undefined, { look: big ? Math.sign(r.roll) : 0 }, [W.wobbled, W.fix]); if (f >= W.fix) spark(out, cam, f, W.fix, onBody(cam, at, 0, 0.5, 1.9), 0.45);
      break;
    }
    case "golden": crowdAt(out, cam, -1, t, thrilled); roper(out, cam, r, t, "grin", undefined); for (let k = 0; k < 3; k++) gull(IN(ropeAt(0.4), [-14 + k * 7 + 0.05 * (f - s.a), 5 + 2 * k, -10 - 6 * k]), k, 2.4, false); break;
    case "house": {
      man(out, cam, BLONDIN, IN(HOUSE, [0.55, 0, 1.0]), t, f >= W.house - 2 ? "laugh" : "grin", { look: 0, hands: [H(1, 62, -0.7 + 0.08 * Math.sin(t * 12), undefined, undefined, [64, -0.1]), H(-1, -50, 0.4)] }, [W.house]);
      spark(out, cam, f, W.house, IN(HOUSE, [-1.1, 5.4, -2.8]), 0.8); spark(out, cam, f, W.house + 6, IN(HOUSE, [1.2, 4.2, -2.8]), 0.7);
      break;
    }
    case "lower": {
      const close = f < W.lowered2 - 6, hv = 0.05 * Math.sin(t * 10), at = roper(out, cam, r, t, close ? "smile" : "grin", [H(-1, -44, 0.55), H(1, 58, 0.2 + hv)], {}, [], BLONDIN, close ? 1 : 2.6);
      if (close) toque(out, cam, at, r.roll, true); smoke(out, f, RP(r.s, -1.15, 0, 0));
      if (!close) riders(out, cam, t, (k) => (k % 2 ? "laugh" : "grin"), (k) => f < W.boat2 + 8 || k % 2 === 0);
      break;
    }
    case "purse": {
      const tip = f >= W.tipped - 3, y = DECK + 0.12 * Math.sin(t * 1.4), eat = 0.5 + 0.5 * Math.sin(t * 9);
      man(out, cam, FOLK[0], IN(BOAT, [1.9, y, 1.75]), t, tip ? "nervous" : "lick", { look: tip ? 1 : 0, hands: tip ? [H(-1, -44, 0.92, "pkt", pocket), H(1, 44, 0.92, "pkt", pocket)] : [H(-1, -30, 0.25, "pl1", plate(0)), H(1, 26 + 8 * eat, 0.1 - 0.35 * eat, "fk", fork, [62, 0.2])] }, [W.tipped]);
      man(out, cam, FOLK[3], IN(BOAT, [3.02, y, 1.7]), t, tip ? "shock" : "smile", { look: tip ? -1 : 0, hands: tip ? undefined : [H(-1, -26 - 8 * eat, 0.05 - 0.3 * eat, "fk", fork, [-60, 0.2]), H(1, 32, 0.25, "pl2", plate(1))] }, [W.tipped]);
      man(out, cam, FOLK[8], IN(BOAT, [4.1, y, 1.2]), t, "neutral", { look: -1 }); man(out, cam, FOLK[5], IN(BOAT, [0.8, y, 1.1]), t, "grin", { look: 1 });
      if (tip) bang(out, f, W.tipped - 1, IN(BOAT, [2.48, DECK + 2.35, 1.8]), 0.42, true);
      break;
    }
    case "ending": {
      crowdAt(out, cam, -1, t, thrilled); const w = f >= W.never2 - 8 && f < W.never2 + 12;
      const at = roper(out, cam, r, t, w ? "shock" : f >= W.did ? "laugh" : "grin", undefined, {}, [W.never2, W.did]); if (f >= W.did) spark(out, cam, f, W.did, onBody(cam, at, 0, 0.42, 1.8), 0.4);
      break;
    }
  }
  return out;
};
