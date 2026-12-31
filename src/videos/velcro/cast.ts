// Who is in each shot of "The Dog Behind Velcro" and what they do, timed to the words (story.ts W).
// Our own caricatures, not likenesses. Sprite machinery: castlib.ts; the dog: dog.ts; macro props: hero.ts.
import { SKINS, Outfit, FrontOpts } from "../../engine/toon";
import { fxGrumble, fxIdea, fxBurr, fxHelmet, fxRip, cane, burrIn, spool, strip, hang, shears, pack, HOOKC, LOOPC, Held } from "./fx";
import { drawDog, DogOpts } from "./dog";
import { W, SHOTS, FPS, V3, MEAD, HOME, TUG, HILL, STUDY, LYON, SHOP, MOON, CUT1, CUT2, CUT3, CUT15B, CUT15C, CUT21B, CUT23B, clamp01, smooth } from "./story";
import { Stage, CamInfo, Who, who, setLight, add, man, walker, bang, spark, dust, fxAt, toCam, IN, F_, q, hh, easeO, lidAt, blob, off } from "./castlib";
export type { Stage, CamInfo };

const GEO_O: Outfit = { jacket: "#3f74b8", pants: "#5a4a3a", boots: "#4a3020", hat: "brim", hatCol: "#4f7a4a", plume: "#e2453c", buttons: "#f0c648", specs: true, hair: "#4a2c1e", skin: SKINS[0] };
const GEORGE = who(700, GEO_O, "george"), INDOORS: Outfit = { ...GEO_O, hat: "hair", fringe: 0.3, plume: undefined }, GIN = who(700, INDOORS, "georgein"), OLD = who(700, { ...INDOORS, hair: "#c9c6c0" }, "georgeold");
const GRUMP = who(704, { jacket: "#8a5a9a", pants: "#4a4658", boots: "#3a2a20", hat: "cap", cap: "#5a4a3a", moustache: "#5a3a26", skin: SKINS[1], build: "stout" }, "grump");
const WEAV = (v: number) => who(710 + v, { jacket: ["#c86a3a", "#4f8a6a", "#b0485a"][v % 3], pants: "#4a4658", boots: "#3a2a20", hat: v === 1 ? "cap" : "hair", cap: "#3a4a6a", hair: ["#3a2a20", "#5a3b2a", "#8a8078"][v % 3], moustache: v === 0 ? "#3a2a20" : v === 2 ? "#8a8078" : undefined, skin: SKINS[(v + 1) % 4], build: v === 0 ? "stout" : "adult" } as Outfit, `weav${v}`);
const KINDW = who(716, { jacket: "#e0a83a", pants: "#4a5a72", boots: "#3a2a20", hat: "hair", hair: "#8a4a2a", dress: "#e0a83a", buttons: "#c8503c", skin: SKINS[3] }, "kindw");
const FOLK: Who[] = Array.from({ length: 12 }, (_, v) => who(1500 + v, { jacket: ["#c8503c", "#3f74b8", "#5f9a5a", "#e0a83a", "#8a5a9a", "#d98a5a"][v % 6], pants: ["#4a4658", "#5a4a3a", "#4a5a72"][v % 3], boots: "#3a2a20", hat: v % 3 === 1 ? "cap" : "hair", cap: ["#3a4a6a", "#c0453a", "#6a5a3a", "#4f7a4a"][v % 4], hair: ["#3a2a20", "#b5652a", "#e0c06a", "#5a3b2a", "#8a8078"][v % 5], skin: SKINS[v % 4], ...(v % 4 === 2 ? { dress: ["#c25a7a", "#5a8fc2", "#d9a441"][v % 3] } : {}), ...(v % 5 === 3 ? { moustache: "#5a3a26" } : {}) } as Outfit, `vfolk${v}`));
const TOT = who(730, { jacket: "#f0c23a", pants: "#4a7ab8", boots: "#f4f1ea", hat: "hair", hair: "#b5652a", fringe: 0.2, build: "kid", skin: SKINS[1] }, "tot");
const ASTRO = who(740, { jacket: "#f4f6f8", arm: "#3a3f58", pants: "#565c74", boots: "#c8ced8", hat: "hair", hair: "#5a3b2a", buttons: HOOKC, belt: "#c8ced8", skin: SKINS[0], build: "stout" }, "astro");

type Hand = NonNullable<FrontOpts["hands"]>[number];
const H = (side: -1 | 1, x: number, y: number, id?: string, draw?: Held, elbow?: [number, number]): Hand => ({ side, at: [q(x, 2), q(y, 60)], id, draw, elbow });
const pop = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 20);

/** the dog as a lit sprite standing on the ground */
const dog = (out: Stage, cam: CamInfo, at: V3, t: number, o: DogOpts, m: { mirror?: boolean; scale?: number; roll?: number; noBlob?: boolean } = {}) => {
  const d = Math.hypot(cam.pos.x - at[0], cam.pos.y - at[1] - 0.5, cam.pos.z - at[2]), k = d < 3.4 ? 3 : d < 7 ? 1.8 : 0.8, o2: DogOpts = { blink: lidAt(t, 77), ...o };
  for (const key of ["wag", "phase", "tilt", "scratch", "ear"] as const) if (o2[key] !== undefined) o2[key] = q(o2[key]!, key === "phase" ? 16 : 10);
  const p = { key: `dog|${JSON.stringify(o2)}`, draw: (pen: Parameters<typeof drawDog>[0]) => drawDog(pen, o2), x: at[0], y: at[1] + 0.035 * (m.scale ?? 1), z: at[2], scale: m.scale ?? 1, mirror: m.mirror, roll: m.roll, size: [600 * k, 1000 * k, k] as [number, number, number] };
  out.places.push(p); if (!m.noBlob) blob(out, at[0], at[1], at[2], 1.25 * (m.scale ?? 1));
};
/** burrs stuck on somebody's clothes: [dx, dy] metres from the feet */
const stuck = (out: Stage, cam: CamInfo, at: V3, list: [number, number][], s = 0.12) => list.forEach(([x, y], k) => fxAt(out, `burr${k % 3}`, 400, 400, (p) => fxBurr(p, k % 3), off(cam, at, x, y, 0.16), s * 1.25));
const wagT = (t: number, v = 22) => Math.sin(t * v);

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], f = F_(t);
  setLight(s.light, cam);
  const M = (d: V3) => IN(MEAD, d), HO = (d: V3) => IN(HOME, d), S = (d: V3) => IN(STUDY, d), P = (d: V3) => IN(SHOP, d), L = (d: V3) => IN(LYON, d), G = (d: V3) => IN(TUG, d), HI = (d: V3) => IN(HILL, d), MO = (d: V3) => IN(MOON, d);
  switch (s.crowd) {
    case "hook": {
      const st = f >= W.stuck - 2;
      if (f < CUT1) man(out, cam, GEORGE, M([0.06, 0, -0.55]), t, st ? "shock" : f >= W.idea - 2 ? "grin" : "smile", { look: 0, headTilt: 0.05, hands: st ? [H(-1, -60, -0.35), H(1, 60, -0.35)] : [H(1, 20, -0.36, undefined, undefined, [58, 0.06]), H(-1, -50, 0.4)] }, [W.idea, W.stuck], 1.4);
      dog(out, cam, M([0, 0, 0.35]), t, { view: "front", wag: wagT(t), burrs: 12, nose: f >= CUT1, expr: f < CUT1 ? "happy" : "fed", tilt: f < CUT1 ? 0.06 * Math.sin(t * 9) : 0.1 }, { scale: 1.16 });
      if (f < CUT1) bang(out, f, W.stuck, M([-0.62, 1.95, -0.4]), 0.42);
      break;
    }
    case "walk": {
      if (f < CUT2) {
        const z = 0.03 * (f - 70), ph = q((((t * 1.0) / 1.2) % 1), 24);
        add(out, cam, GEORGE, M([0.42, 0, z]), { mode: "stroll", phase: ph, expr: f >= W.george ? "grin" : "smile", blink: lidAt(t, 700, [W.george / FPS]), look: 0, hands: [H(1, 60, 0.02 + 0.05 * Math.sin(ph * 6.28), "cane", cane, [66, 0.25])] }, { near: 1.4 });
        dog(out, cam, M([-0.5, 0.03 * Math.abs(Math.sin(t * 11)), z + 0.5]), t, { view: "front", wag: wagT(t), burrs: 0, expr: "pant", tilt: 0.05 * Math.sin(t * 11), ear: 0.3 * Math.abs(Math.sin(t * 11)) });
      } else {
        const u = (f - CUT2) / 35; walker(out, cam, GEORGE, M([-10.6 + 1.6 * u, 0, 15]), 1, -0.1, 1.2, t, "grin"); dog(out, cam, M([-8.4 + 1.9 * u, 0, 15.4]), t, { view: "side", phase: (t * 1.9) % 1, wag: wagT(t, 16), expr: "happy", burrs: 0 }, { scale: 1.15 });
      }
      break;
    }
    case "home": {
      if (f < CUT3) {
        const hp = Math.abs(Math.sin((t * Math.PI) / 0.42)), u = clamp01((f - 207) / 24), a = HO([-0.5 * (1 - u), 0, -0.2]);
        man(out, cam, GEORGE, a, t, f >= W.happy - 2 ? "laugh" : "smile", { look: 1, hands: [H(-1, -60, 0.02, "cane", cane, [-66, 0.25]), H(1, 52, f >= W.happy ? 0.2 : 0.5)] }, [W.happy]);
        dog(out, cam, HO([0.92, 0.34 * hp, 0.45]), t, { view: "side", wag: wagT(t, 26), burrs: 12, expr: "happy", ear: hp, tilt: -0.16 * hp }, { mirror: true, roll: -0.14 * hp, scale: 1.1 });
      } else {
        man(out, cam, GEORGE, HO([-0.3, 0, -0.6]), t, "nervous", { look: 1 }, [], 1.4);
        dog(out, cam, HO([0.42, 0, 0]), t, { view: "front", wag: wagT(t, 24), burrs: Math.round(3 + 9 * clamp01((f - CUT3) / 16)), expr: f >= W.burrs - 2 ? "pant" : "happy", tilt: 0.12 * Math.sin(t * 8) });
        for (let k = 0; k < 4; k++) spark(out, cam, f, W.covered + k * 4, HO([0.42 + [-0.4, 0.42, -0.2, 0.3][k], [0.5, 0.72, 0.85, 0.3][k], 0.2]), 0.2);
      }
      break;
    }
    case "grumble": {
      const pl = f >= W.pull - 2 && f < W.off - 1, of = f >= W.off - 1, gr = f >= W.grumble - 3, at = HO([-0.1, 0, 0]);
      man(out, cam, GRUMP, at, t, gr ? "stern" : of ? "pained" : pl ? "pained" : "stern", { look: 0, hands: of ? [H(1, 62, -0.3, "bi", burrIn(17), [68, 0.05]), H(-1, -46, 0.4)] : [H(1, 24 + (pl ? 6 * Math.sin(f * 1.8) + 6 : 0), 0.3), H(-1, -30, 0.35)] }, [W.pull, W.grumble]);
      stuck(out, cam, at, [[-0.2, 0.95], [0.16, 0.72], [-0.06, 0.62], [-0.24, 0.72], [-0.13, 0.3], [0.13, 0.42]], 0.13);
      if (gr) { const k = pop(f, W.grumble - 3); fxAt(out, `gru${k}${Math.floor(f / 5) % 3}`, 400, 400, (p) => fxGrumble(p, k, Math.floor(f / 5) % 3), HO([0.62, 2.25, -0.3]), 0.66); }
      break;
    }
    case "scope": {
      const lean = f >= W.one, on = f >= W.microscope - 6;
      add(out, cam, GIN, S([lean ? -0.02 : -0.15, on ? -0.06 : 0, 0]), { mode: "stand", expr: on ? "whistle" : "smile", blink: lidAt(t, 700), look: 1, headTilt: on ? 0.2 : 0.04, hands: [H(1, 52, 0.62), on ? H(-1, -40, 0.6) : H(-1, -58, 0.05, "bi2", burrIn(13), [-66, 0.25])] }, { near: 1.4, roll: on ? -0.1 : 0 });
      break;
    }
    case "wonder": {
      const on = f >= W.purpose - 3, k = pop(f, W.wondered - 6, 10), g = q(smooth((f - W.make) / (W.purpose - W.make)), 16);
      man(out, cam, GIN, S([-0.1, 0, 0]), t, on ? "laugh" : f >= W.make - 2 ? "grin" : "neutral", { look: on ? 0 : 1, hands: on ? [H(1, 58, -0.5, undefined, undefined, [64, 0]), H(-1, -44, 0.5)] : [H(1, 18, -0.38, undefined, undefined, [58, 0.05]), H(-1, -40, 0.5)] }, [W.make, W.purpose], 1.4);
      fxAt(out, `idea${k}${g}`, 700, 700, (p) => fxIdea(p, k, g), S([0.32, 2.42, -0.4]), 1.02);
      dog(out, cam, S([-0.72, 0.3, 0.05]), t, { view: "front", wag: 0, burrs: 0, expr: "calm", tilt: f >= W.make ? 0.26 : -0.05 }, { noBlob: true });
      break;
    }
    case "lyon": {
      const x = 0.026 * (f - 679), ph = (t * 1.6) % 1; walker(out, cam, GEORGE, L([0.35 + x, 0, 0]), 1, 0.05, 0.8, t, "smile"); dog(out, cam, L([-0.85 + x, 0, 0.35]), t, { view: "side", phase: ph, wag: wagT(t, 16), burrs: 0, expr: "happy" });
      [[-2.6, -2.0, 1], [2.9, -1.6, 7], [3.9, -2.1, 2], [-4.4, -2.0, 4]].forEach(([a, z, v]) => man(out, cam, FOLK[v], L([a, 0.14, z - 0.8]), t, "smile", { look: a > 0 ? -1 : 1 }));
      break;
    }
    case "laughs": {
      const ha = 0.05 * Math.abs(Math.sin(t * 15));
      [[-0.95, -0.55, 0], [0.98, -0.6, 1], [0.62, -1.35, 2]].forEach(([x, z, v], k) => man(out, cam, WEAV(v), P([x, ha * (k % 2 ? 1 : 0.7), z]), t, "laugh", { look: x < 0 ? 1 : x > 0.5 ? -1 : 0, headTilt: 0.06 * Math.sin(t * 15 + k), hands: k === 0 ? [H(1, 62, 0.05), H(-1, -24, 0.45)] : k === 1 ? [H(-1, -24, 0.45), H(1, 24, 0.45)] : undefined }));
      man(out, cam, GEORGE, P([0.1, 0, 0.35]), t, f >= W.seriously ? "pained" : "nervous", { look: 0, hands: [H(1, 32, 0.24, "bi3", burrIn(16), [58, 0.35]), H(-1, -44, 0.5)] }, [W.seriously]);
      break;
    }
    case "weaver": {
      const w = Math.sin(f * 0.16), two = f >= W.two - 3;
      add(out, cam, KINDW, P([0, 0, 0]), { mode: "stand", expr: two ? "grin" : "smile", blink: lidAt(t, 716, [W.two / FPS]), look: 0, hands: two ? [H(-1, -66, -0.42 + 0.03 * w, "sA", hang(70, "#c99a62", "hook"), [-72, 0.05]), H(1, 66, -0.42 - 0.03 * w, "sB", hang(70, "#9fb0a4", "loop"), [72, 0.05])] : [H(-1, -34, 0.3 + 0.04 * w), H(1, 34, 0.3 - 0.04 * w)] }, { near: 1.4 });
      if (two) for (const x of [-0.32, 0.32]) spark(out, cam, f, W.strips + (x > 0 ? 5 : 0), P([x, 1.55, 0.1]), 0.3);
      break;
    }
    case "worn": for (let k = 0; k < 7; k++) dust(out, f, W.wore - 6 + k * 3, 26, [60 - 3 + k * 1.0, 1.7 + 0.5 * hh(k, 2), 3001.6], 0.7, "255,246,226"); break;
    case "nylon": {
      const on = f >= W.nylon - 3;
      man(out, cam, GIN, S([0, 0, 0]), t, on ? "grin" : "smile", { look: on ? 0 : 1, hands: [H(1, on ? 82 : 60, on ? -0.24 : 0.15, "spool", spool, [84, 0.2]), H(-1, -44, 0.5)] }, [W.nylon], 1.4); if (on) { spark(out, cam, f, W.nylon, S([0.52, 1.78, 0.1]), 0.36); spark(out, cam, f, W.nylon + 6, S([0.2, 1.6, 0.15]), 0.24); }
      break;
    }
    case "lamp": {
      if (f >= CUT15B && f < CUT15C) break;
      if (f < CUT15B) { man(out, cam, GIN, S([-0.32, 0, 0]), t, f >= W.lamp ? "grin" : "neutral", { look: 1, headTilt: 0.06, hands: [H(1, 36, 0.62), H(-1, -48, 0.5)] }, [W.lamp]); break; }
      // the hammer bounces off, twice
      const h1 = W.indestr - 2, h2 = W.indestr + 12, near = f < h2 - 6 ? h1 : h2, d = f - near, up = d < 0 ? Math.min(1, -d / 6) : Math.min(1, d / 5), hit = d >= 0 && d < 5;
      const ha = -1.35 * up + 0.25;
      add(out, cam, GIN, S([0, hit ? 0.04 : 0, 0]), { mode: "stand", expr: f >= h1 ? (f >= h2 ? "shock" : "nervous") : "stern", blink: 0, look: 0, hands: [H(1, 40 + 14 * up, 0.55 - 1.1 * up, `ham${q(ha, 8)}`, (p, x, y, u) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(ha + 0.2); g.scale(u, u); p.poly([[-3.5, 8], [3.5, 8], [3.5, -52], [-3.5, -52]], "#b8834a", 2.6); p.poly([[-22, -66], [16, -66], [16, -48], [-22, -48]], "#7c8698", 2.8); g.restore(); }, [70, 0.2 - 0.3 * up]), H(-1, -40, 0.6)] }, { near: 1.4 });
      for (const h of [h1, h2]) { spark(out, cam, f, h, S([-0.1, 1.05, 0.7]), 0.5); if (f >= h && f < h + 10) for (const x of [-1, 1]) spark(out, cam, f, h + 1, S([-0.1 + x * 0.34, 1.18, 0.7]), 0.26); }
      break;
    }
    case "perfect": {
      const on = f >= W.perfect - 2; man(out, cam, GIN, S([-0.12, 0, 0]), t, on ? "laugh" : "grin", { look: 0, hands: [H(-1, -44, 0.06), H(1, 44, 0.06, "sL", strip(88, LOOPC, "loop", 6), [62, 0.3])] }, [W.perfect]);
      dog(out, cam, S([0.74, 0.34, 0.1]), t, { view: "front", wag: wagT(t, 18), burrs: 0, expr: on ? "happy" : "calm", tilt: -0.1 }, { noBlob: true });
      [-0.3, -0.05, 0.2].forEach((x, k) => spark(out, cam, f, W.perfect + 5 * k, S([x - 0.05, 1.28, 0.2]), 0.28)); break;
    }
    case "noh": {
      const try1 = smooth((f - W.unluckily - 4) / 10), fall = f >= W.also ? ((f - W.also) / 12) ** 2 : 0, dead = f >= W.hooks3 - 6;
      man(out, cam, GIN, S([0, 0, 0]), t, dead ? "stern" : f >= W.also ? "nervous" : "smile", { look: 0, hands: [H(-1, -42, 0.1), H(1, 42, 0.1, `two${fall > 0 ? 1 : 0}`, strip(84, LOOPC, "loop", 4, fall > 0 ? "" : ""), [62, 0.32])] }, [W.also, W.hooks3], 1.4);
      const y = 1.42 - 0.24 * try1 + (fall > 0 ? 0.03 : 0) - Math.min(1.2, fall * 0.5); if (y > 0.6) fxAt(out, "lstrip", 500, 120, (p) => strip(430, "#3f8ad8", "none")(p, 465, 60, 1), S([0.0, y, 0.2]), 0.5, 0.12, { rot: 0.35 * Math.min(1, fall) });
      break;
    }
    case "scissors": {
      const on = f >= W.scissors - 4, a = q(on ? 0.12 + 0.22 * Math.abs(Math.sin((f - W.scissors) * 0.32)) : 0.12, 14);
      man(out, cam, GIN, S([-0.08, 0, 0]), t, on ? "grin" : "neutral", { look: on ? 0 : 1, hands: [H(1, on ? 56 : 50, on ? -0.1 : 0.4, `sh${a}`, shears(a), [70, 0.25]), H(-1, -46, 0.5)] }, [W.scissors], 1.3); if (on) spark(out, cam, f, W.scissors, S([0.32, 1.98, 0.15]), 0.45);
      break;
    }
    case "snip": if (f >= W.top + 5) { spark(out, cam, f, W.top + 5, [120.65, 2.1, 3000.3], 1.5); spark(out, cam, f, W.hook, [119.6, 2.9, 3000.3], 1.0); } break;
    case "weak": if (f >= W.weak) spark(out, cam, f, W.weak, [180.7, 3.2, 3000.3], 1.3); break;
    case "tug": {
      if (f < CUT21B) break;
      for (let k = 0; k < 16; k++) {
        const r = Math.floor(k / 2), sd = k % 2 ? 1 : -1, z = -0.2 - r * 0.95, x = 0.33 + r * 0.36 + sd * 0.42, h = 0.03 * Math.sin(t * 9 + r);
        add(out, cam, FOLK[(k * 5 + 1) % 12], G([x, 0, z]), { mode: "stand", expr: k % 3 ? "pained" : "stern", blink: 0, look: 0, headTilt: 0.05 * sd, stance: 1.5, hands: [H(-1, sd > 0 ? -58 : 30, 0.22 + h), H(1, sd > 0 ? -34 : 56, 0.18 + h)] }, { near: 1.6, roll: q(-0.11 - h, 60), scale: 0.96 + 0.08 * hh(k, 3) });
      }
      dog(out, cam, G([-0.95, 0, -0.5]), t, { view: "side", wag: wagT(t, 20), burrs: 0, expr: "fed", tilt: 0.05 }, { mirror: true }); if (f % 9 < 7) for (let k = 0; k < 3; k++) dust(out, f, CUT21B + k * 8, 20, G([0.2 + k * 0.5, 0, 0.1 - k]), 0.5);
      break;
    }
    case "wall": {
      const fell = f >= W.it + 1, d = (f - W.it - 1) / 5, y = fell ? Math.max(0, 0.62 * (1 - d * d)) : 0.62, land = fell && y === 0, rip = f >= W.open - 2;
      const at = S([0, y - (land ? 0.0 : 0), -0.18]), kick = fell ? 0 : 0.05 * Math.sin(t * 5);
      add(out, cam, GIN, at, { mode: "stand", expr: fell ? (f > W.it + 8 ? "dazed" : "shock") : rip ? "nervous" : f >= W.tight - 2 ? "grin" : "smile", blink: lidAt(t, 700, [W.tight / FPS]), look: f >= CUT23B && !fell ? 1 : 0, hands: fell ? [H(-1, -64, -0.5), H(1, 64, -0.5)] : [H(-1, -58, 0.12 + kick), H(1, 58, 0.12 - kick)] }, { near: 1.4, noBlob: !land, roll: q(kick * 0.6, 60) });
      if (f >= CUT23B) { man(out, cam, TOT, S([0.86, 0, 0.12]), t, fell ? "laugh" : rip ? "grin" : "smile", { look: -1, hands: rip ? [H(-1, -56, -0.75, undefined, undefined, [-62, -0.1])] : [H(-1, -48, -0.5, undefined, undefined, [-60, 0])] }, [W.open]); if (rip && f < W.open + 9) fxAt(out, `rip${f % 2}`, 300, 300, (p) => fxRip(p, f % 2), S([0.46, 1.75, 0.05]), 0.6); }
      if (land) for (const x of [-0.4, 0.4]) dust(out, f, W.it + 6, 22, S([x, 0, 0.1]), 0.6);
      break;
    }
    case "years": {
      if (f < W.called - 4) {
        const ok = f >= W.right - 3; man(out, cam, OLD, S([0, 0, 0]), t, ok ? "laugh" : f >= W.ten ? "relief" : "pained", { look: 0, headTilt: ok ? 0 : 0.08, hands: ok ? [H(1, 60, -0.75, undefined, undefined, [66, -0.1]), H(-1, -60, -0.75, undefined, undefined, [-66, -0.1])] : [H(1, 20, -0.36, undefined, undefined, [58, 0.06]), H(-1, -44, 0.6)] }, [W.ten, W.right]);
        dog(out, cam, S([0.86, 0, 1.45]), t, { view: "front", wag: ok ? wagT(t, 16) : 0, burrs: 0, expr: ok ? "happy" : "calm", old: true }); break;
      }
      const v = f >= W.velcro - 2; man(out, cam, OLD, S([0, 0, 0]), t, v ? "grin" : "smile", { look: 0, hands: [H(-1, -44, -0.02), H(1, 44, -0.02, "sV", strip(88, LOOPC, "none", 0, HOOKC), [64, 0.28])] }, [W.velcro], 1.4); if (v) [-0.22, 0.05, 0.26].forEach((x, k) => spark(out, cam, f, W.velcro + 4 * k, S([x, 1.36, 0.2]), 0.32));
      break;
    }
    case "words": man(out, cam, OLD, S([0, 0, -0.1]), t, f >= W.hook2 - 2 ? "laugh" : "grin", { look: 0, hands: [H(-1, -52, 0.3), H(1, 52, 0.3)] }, [W.hook2]); if (f >= W.hook2 - 2) spark(out, cam, f, W.hook2 - 2, S([0.02, 1.2, 0.95]), 0.36); break;
    case "moon": {
      const hop = 0.42 * Math.abs(Math.sin((f - 1758) * 0.085)), at = MO([-0.1 + 0.006 * (f - 1763), hop, 0]);
      add(out, cam, ASTRO, at, { mode: "stand", expr: f >= W.moon ? "laugh" : "grin", blink: lidAt(t, 740), look: 0, hands: [H(1, 84, 0.2, "pack", pack), H(-1, -62, 0.0)] }, { near: 1.4, noBlob: true, roll: 0.05 * Math.sin(f * 0.1) }); blob(out, at[0], MOON[1], at[2], 1.1, 0.8);
      fxAt(out, "helmet", 600, 600, fxHelmet, off(cam, at, 0, 1.34, 0.1), 0.92);
      break;
    }
    case "nasa": {
      const spots: [number, number, number][] = [[-0.95, -0.8, 1], [1.0, -0.9, 3], [-0.45, -1.7, 5], [0.62, -1.9, 0], [-1.35, -2.4, 7], [1.5, -2.5, 8], [0.05, -2.8, 9], [-2.45, -3.4, 10], [0.95, -3.5, 11]];
      spots.forEach(([x, z, v], k) => man(out, cam, FOLK[v], HI([x, 0.03 * Math.abs(Math.sin(t * 8 + k)), z]), t, k % 2 ? "laugh" : "grin", { look: k % 2 ? -0.5 : 0.5, hands: [H(-1, -44, -0.85 - 0.1 * Math.sin(t * 11 + k)), H(1, 44, -0.85 + 0.1 * Math.sin(t * 11 + k))] }));
      man(out, cam, OLD, HI([0.24, 0, 0.1]), t, f >= W.nasa - 2 ? "stern" : "neutral", { look: 0, hands: [H(-1, 14, 0.22), H(1, -14, 0.3)] }, [W.nasa]); dog(out, cam, HI([-0.52, 0, 0.55]), t, { view: "front", wag: 0, burrs: 0, expr: f >= W.nasa - 2 ? "fed" : "calm", old: true });
      break;
    }
    case "hero": {
      dog(out, cam, HI([0, 0, 0]), t, { view: "front", wag: wagT(t, 14), burrs: 9, expr: f >= W.dog3 - 2 ? "happy" : "proud", tilt: f >= W.dog3 ? 0.08 : 0, ear: 0.18 + 0.12 * Math.sin(t * 5) }, { scale: 1.5 });
      [[-0.55, 1.1], [0.55, 0.9], [0.4, 1.35]].forEach(([x, y], k) => spark(out, cam, f, W.dog3 + 4 * k, HI([x, y, 0.1]), 0.32)); break;
    }
    case "ending": {
      const go = f < W.off2 - 1, sc = Math.sin(f * 1.5), at = HI([-0.35, 0, 0.35]), nose = f >= W.off2 + 5;
      dog(out, cam, at, t, { view: "front", wag: go ? 0 : wagT(t, 22), burrs: go ? 9 : 4, scratch: go ? sc : undefined, expr: go ? "fed" : "happy", tilt: go ? 0.2 + 0.05 * sc : 0.04 * Math.sin(t * 9), ear: go ? 0.3 + 0.2 * sc : 0.1 }, { scale: 1.15, roll: go ? 0.04 * sc : 0 });
      const g = HI([0.55, 0, -0.1]); man(out, cam, GEORGE, g, t, nose ? "shock" : f >= W.wanted ? "smile" : "neutral", { look: nose ? 0 : -1, hands: nose ? [H(-1, -60, -0.3), H(1, 60, -0.3)] : undefined }, [W.wanted, W.off2 + 5]);
      for (let k = 0; k < 6; k++) { const u = (f - W.off2 + 1) / 20; if (u > 0 && u < 1 && k > 0) { const a = -0.4 + k * 0.72; fxAt(out, `burr${k % 3}`, 400, 400, (p) => fxBurr(p, k % 3), HI([-0.35 + 1.5 * u * Math.cos(a), 0.8 + 1.6 * u * Math.sin(a) * 0.9 + 0.5 * u - 1.3 * u * u, 0.6]), 0.2, 0.2, { rot: u * 7 }); } }
      const u0 = clamp01((f - W.off2 + 1) / 6); if (f >= W.off2 - 1) { const n = off(cam, g, 0.0, 1.41, 0.2), a = HI([-0.2, 0.85, 0.6]); fxAt(out, "burr0", 400, 400, (p) => fxBurr(p, 0), [a[0] + (n[0] - a[0]) * u0, a[1] + (n[1] - a[1]) * u0 + 0.3 * Math.sin(Math.PI * u0), a[2] + (n[2] - a[2]) * u0], 0.25, 0.25, { rot: (1 - u0) * 4 }); }
      if (nose) bang(out, f, W.off2 + 5, IN(g, [0.5, 2.05, -0.2]), 0.42);
      for (let k = 0; k < 3; k++) if (go) dust(out, (f - k * 5) % 15, 0, 15, HI([-0.05 + 0.1 * k, 0.05, 0.3]), 0.32);
      break;
    }
  }
  void toCam;
  return out;
};
