// Who is in each shot of "The Cat That Lit Up the Road" and what they do, timed to the words (story.ts W).
// Our own caricatures, not likenesses. Sprite machinery: castlib.ts; props: hero.ts.
import { SKINS, KID, Outfit, FrontOpts, Expr } from "../../engine/toon";
import { fxCat, CatFace, fxBack, fxMud, fxBead, fxConf, fxHa, fxBulb, fxGlow, fxMist, fxPool, eyeH, torchH, pickH, hammerH, dusterH, sharpH, Held } from "./fx";
import { W, SHOTS, V3, HILL, SHOP, MAC, PLAY, STREET, FACT, LIV, STAGE, HOUSE, CUT1, CUT2, CUT2B, CUT3, CUT6, CUT7, CUT11, CUT13, CUT23, CZ, SZ, FX, FY, carAt, ballAt, clamp01, smooth } from "./story";
import { Stage, CamInfo, who, setLight, man, bang, spark, dust, walker, fxAt, IN, F_, q, hh, easeO, lidAt, off } from "./castlib";
export type { Stage, CamInfo };

const PERCY = who(900, { jacket: "#4a7a5a", pants: "#5a4a3a", boots: "#3a2a20", hat: "cap", cap: "#8a6a4a", noBrows: true, moustache: "#6a4a34", buttons: "#f0d8a0", skin: SKINS[1] } as Outfit, "percy");
const CREW = [0, 1, 2].map((k) => who(910 + k, { jacket: ["#3f74b8", "#d8452f", "#e0a83a"][k], pants: "#4a4658", boots: "#2b2730", hat: "cap", cap: ["#2e3a5a", "#5a4a3a", "#4a4658"][k], noBrows: true, ...(k === 1 ? { beard: "#3a2a20" } : k === 2 ? { moustache: "#a8683c" } : {}), skin: SKINS[(k + 1) % 4] } as Outfit, "crew" + k));
const BOY = who(920, { ...KID, noBrows: true, hat: "hair", hair: "#a8683c", jacket: "#3f74b8", skin: SKINS[0] } as Outfit, "boy");
const TOWN = [who(930, { jacket: "#8a5a9a", pants: "#4a4658", boots: "#2b2730", hat: "brim", hatCol: "#4a3a4a", skin: SKINS[0] } as Outfit, "t0"), who(931, { jacket: "#d98a3a", pants: "#4a5a72", boots: "#3a2a20", hat: "hair", hair: "#3a2a20", skin: SKINS[3] } as Outfit, "t1"), who(932, { jacket: "#33456e", pants: "#2e3a5a", boots: "#2b2730", hat: "hardhat", hatCol: "#3a3f4a", moustache: "#c8c4bc", buttons: "#f0c648", skin: SKINS[1] } as Outfit, "t2")];
const DODD = who(940, { jacket: "#d8452f", pants: "#3f74b8", boots: "#2b2730", hat: "hair", hair: "#3a2e2a", fringe: 0.2, buttons: "#f0c648", skin: SKINS[0] } as Outfit, "comic");

type Hand = NonNullable<FrontOpts["hands"]>[number];
const H = (side: -1 | 1, x: number, y: number, id?: string, draw?: Held, elbow?: [number, number]): Hand => ({ side, at: [q(x, 2), q(y, 60)], id, draw, elbow });
const pop = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 20);

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], f = F_(t);
  setLight(s.light, cam);
  const at = (o: V3) => (d: V3): V3 => IN(o, d), h = at(HILL), S = at(SHOP), M = at(MAC), P = at(PLAY), R = at(STREET), K = at(FACT), L = at(LIV), G = at(STAGE), O = at(HOUSE), k = carAt(id, f);
  const hip = (sd: -1 | 1) => H(sd, sd * 34, 0.55, undefined, undefined, [sd * 62, 0.3]), hips = [hip(-1), hip(1)], shrug = [H(-1, -62, -0.1, undefined, undefined, [-48, 0.42]), H(1, 62, -0.1, undefined, undefined, [48, 0.42])], wheel = [H(-1, -30, 0.12, undefined, undefined, [-58, 0.35]), H(1, 30, 0.12, undefined, undefined, [58, 0.35])];
  const cheer = (j: number) => [H(-1, -46, -0.8 - 0.12 * Math.sin(t * 11 + j)), H(1, 46, -0.8 + 0.12 * Math.sin(t * 11 + j))];
  const seat = (lx: number, y: number, lz: number): V3 => h([k.x + lx * Math.cos(k.yaw) + lz * Math.sin(k.yaw), y, k.z - lx * Math.sin(k.yaw) + lz * Math.cos(k.yaw)]);
  /** Percy at the wheel, from the front or from behind */
  const drive = (e: Expr, more: Partial<FrontOpts> = {}, sw: number[] = []) => { const n = out.fx.length; man(out, cam, PERCY, seat(0.1, 0.2 + 0.012 * Math.sin(f * 0.9), -0.45), t, e, { hands: wheel, ...more }, sw, 1.4); out.fx.length = n; };
  const back = () => fxAt(out, "back", 400, 480, fxBack, seat(0.1, 1.42 + 0.012 * Math.sin(f * 0.9), -0.6), 0.95, 1.14);
  /** a cat with its paws at p, hg metres high */
  const cat = (p: V3, hg: number, o: { back?: boolean; dark?: boolean; glow?: number; look?: number; face?: CatFace } = {}) => {
    const w = q(Math.sin(t * 2.6), 4), lid = !o.dark && !o.back && !o.glow && (o.face ?? "calm") === "calm" && lidAt(t, 77) > 0.6, face: CatFace = lid ? "blink" : o.face ?? "calm", gl = q(o.glow ?? 0, 4);
    fxAt(out, `cat${w}|${face}|${!!o.back}|${!!o.dark}|${gl}|${o.look ?? 0}`, 840, 1000, (g) => { g.g.save(); g.g.scale(2, 2); fxCat(g, { ...o, face, glow: gl, w }); g.g.restore(); }, [p[0], p[1] + 0.46 * hg, p[2]], 0.84 * hg, hg);
    if (gl > 0.1 && !o.back) for (const sd of [-1, 1]) fxAt(out, "eyeglow", 256, 256, (g) => fxGlow(g, "236,255,130"), off(cam, [p[0], p[1], p[2]], sd * 0.104 * hg, 0.652 * hg, -0.14), 0.5 * hg * gl, undefined, { soft: true });
  };
  const fence = h([FX, FY - 0.02, CZ]);
  const mist = (x: number, y: number, z: number, n: number, dz: number, w = 7) => { for (let j = 0; j < n; j++) fxAt(out, "mist", 600, 260, fxMist, h([x + 3.4 * (hh(j, 3) - 0.5) + 0.5 * Math.sin(t * 0.5 + j), y + 0.5 * hh(j, 5), z + j * dz]), w, w * 0.42, { soft: true }); };
  const mudFly = (o: V3, f0: number, n: number, sz = 0.32) => { for (let j = 0; j < n; j++) { const u = (f - f0 - j * 0.7) / 16; if (u > 0 && u < 1) fxAt(out, `mud${j % 4}`, 300, 300, (g) => fxMud(g, j % 4), [o[0] + (hh(j, 2) - 0.5) * 4.4 * u, o[1] + (1.4 + 2.4 * hh(j, 4)) * u - 3.2 * u * u, o[2] + 1.6 * u * hh(j, 6)], sz * (0.5 + 0.7 * hh(j, 8)), undefined, { rot: j + t * 5 }); } };
  switch (s.crowd) {
    case "hook": if (f < CUT1) { const on = f >= W.cat - 2; cat(fence, 1.08, { glow: on ? 1 : 0.5, look: on ? 0 : -0.5, face: "calm" }); } else mist(-1, 0.9, 12, 4, 7, 9); break;
    case "drive": {
      if (f < CUT2) { drive("smile"); mist(0, 0.9, -8, 3, 6); break; }
      if (f < CUT2B) { const g = f >= W.foggy - 2; drive(g ? "nervous" : "smile", { look: g ? 0 : 1 }, [W.foggy]); mist(1, 1.1, k.z - 9, 3, 2.5, 6); break; }
      drive(f >= W.drop - 3 ? "shock" : "nervous", { look: 1 }, [W.drop]); mist(11, -7, k.z - 14, 4, 6, 12); break;
    }
    case "rails": if (f < CUT3) back(); else drive(f >= W.line - 3 ? "grin" : "smile", {}, [W.line]); break;
    case "crew": {
      const x0 = 0.25 + 0.012 * (f - 355), lift = 0.03 * Math.abs(Math.sin(f * 0.32)); [-1.0, 0.95].forEach((x, j) => man(out, cam, CREW[j], h([x0 + x, lift, 5.15]), t + j * 0.3, (["whistle", "stern"] as Expr[])[j], { look: 1, hands: [H(-1, -46, 0.2), H(1, 46, 0.2)] }, [], 1.4));
      man(out, cam, PERCY, h([0.5, 0, 3.0]), t, f >= W.takes - 2 ? "shock" : "nervous", { look: 1, hands: shrug }, [W.takes], 1.4); for (let j = 0; j < 4; j++) dust(out, f, 360 + j * 13, 22, h([x0 - 2 + j, 0.1, 5.5]), 0.7); break;
    }
    case "hope": drive(f >= W.hope - 3 ? "pained" : "nervous", { look: Math.sin(f * 0.16) > 0 ? 1 : -1 }, [W.hope]); mist(1, 1.0, k.z - 9, 3, 2.5, 6); break;
    case "eyes": { const g = smooth((f - W.two + 4) / 6); if (f < CUT6) { back(); cat(fence, 1.25, { dark: true, glow: g }); if (g > 0.05) for (const sd of [-1, 1]) fxAt(out, "eyeglow", 256, 256, (c) => fxGlow(c, "236,255,130"), h([FX - sd * 0.13, FY + 0.81, CZ - 0.1]), 1.7 * g, undefined, { soft: true }); } else cat(fence, 1.0, { dark: true, glow: 1 }); break; }
    case "cat": {
      if (f < CUT7) { const c = f >= W.cat2 - 2; cat(fence, 1.0, { dark: !c, glow: c ? 0.5 : 1, face: "calm" }); if (c) spark(out, cam, f, W.cat2, h([FX - 0.36, 2.06, CZ + 0.3]), 0.4); break; }
      cat(fence, 1.0, { back: true }); drive(f >= W.drop2 - 2 ? "shock" : "relief", { look: 1, hands: f >= W.drop2 - 2 ? [H(-1, -34, -0.5), H(1, 34, -0.5)] : wheel }, [W.drop2]); if (f >= W.drop2 - 2) bang(out, f, W.drop2 - 2, seat(0.1, 2.35, -0.3), 0.45); break;
    }
    case "shop": {
      const e = f >= W.eyes - 3, b = f >= W.built - 4; man(out, cam, PERCY, S([0.22, 0, -0.35]), t, e ? "grin" : b ? "smile" : "stern", { look: 0, hands: e ? [H(-1, -56, -0.42, "eye", eyeH, [-62, 0.1]), H(1, 56, -0.42, "eye", eyeH, [62, 0.1])] : [H(-1, -36, 0.1), H(1, 52, -0.1 - 0.16 * q(Math.abs(Math.sin(f * 0.3)), 4), `ham${q(Math.sin(f * 0.3), 3)}`, hammerH(0.3 * q(Math.sin(f * 0.3), 3)), [62, 0.25])] }, [W.built, W.eyes], 1.4);
      if (b) fxAt(out, "bulb", 240, 320, fxBulb, S([0.22, 2.5 + 0.03 * Math.sin(t * 5), -0.3]), 0.46 * pop(f, W.built - 4), 0.61 * pop(f, W.built - 4)); cat(S([-0.62, 1.04, 0.35]), 0.66, { look: 1 }); if (e) spark(out, cam, f, W.eyes, S([0.75, 1.9, 0]), 0.4); break;
    }
    case "parts": man(out, cam, PERCY, S([0.02, 0, -0.5]), t, f >= W.rubber - 3 ? "grin" : "smile", { look: 0, hands: hips }, [W.rubber], 1.4); [W.beads, W.mirror, W.rubber].forEach((w, j) => spark(out, cam, f, w, S([[0.62, -0.62, 0.7][j], 1.75, 0.95]), 0.34)); break;
    case "dig": {
      const pl = f >= W.planted - 4, a = f >= W.asking - 12 && !pl, sw = q(Math.sin((f - 745) * 0.34), 4); fxAt(out, "lampglow", 256, 256, (g) => fxGlow(g, "255,206,110"), h([0.2, 0.7, SZ - 0.5]), 2.8, undefined, { soft: true });
      man(out, cam, PERCY, h([-0.72, 0, SZ + 0.1]), t, pl ? "grin" : a ? "whistle" : "stern", { look: pl ? 0 : a ? -1 : 1, hands: pl ? [H(1, 66, 0.35), hip(-1)] : a ? [H(1, 44, 0.3, "pk0", pickH(0.1), [60, 0.4]), hip(-1)] : [H(1, 64, -0.25 + 0.28 * sw, `pk${sw}`, pickH(0.75 + 0.5 * sw), [64, 0.2]), H(-1, 20, 0.1 + 0.2 * sw)] }, [W.asking - 12, W.planted], 1.4);
      if (!a && !pl) for (let j = 0; j < 3; j++) dust(out, f, 748 + j * 9, 16, h([0.2, 0.15, SZ + 0.9]), 0.7); if (pl) spark(out, cam, f, W.planted, h([-0.75, 0.75, SZ + 1.7]), 0.4); cat(h([1.05, 0, SZ - 0.9]), 0.85, { look: -1, glow: 0.5, face: pl ? "smug" : "calm" }); break;
    }
    case "test": if (f < CUT11) drive("smile"); else mist(0, 0.7, SZ + 5, 3, 5, 7); break;
    case "twins": { const g = 0.5 + 0.5 * smooth((f - W.shone + 3) / 6); cat(M([-0.66, 0, 0.1]), 1.4, { glow: g, face: "calm" }); spark(out, cam, f, W.cat3, M([0.02, 1.75, 0.6]), 0.5); break; }
    case "mud": { mudFly(M([0, 0.2, 0.4]), W.filthy - 8, 16, 0.4); if (f >= CUT13) mudFly(M([0, 1.2, 1.2]), CUT13 - 2, 7, 0.3); if (f < CUT13 && f >= W.filthy) man(out, cam, PERCY, M([1.15, 0, -3.6]), t, "shock", { look: -1, hands: shrug }, [], 1.4); break; }
    case "lid": { const e = f >= W.eyelid - 3; man(out, cam, PERCY, M([0.62, 0, -1.75]), t, e ? "grin" : "smile", { look: e ? 0 : -1, hands: [H(-1, -70, -0.55 + 0.2 * (e ? 1 : 0), undefined, undefined, [-62, 0]), hip(1)] }, [W.eyelid], 1.4); cat(M([-0.85, 0, -1.5]), 1.75, { face: f >= W.eyelid - 1 && f < W.eyelid + 9 ? "blink" : "calm" }); break; }
    case "tyre": mudFly(M([0.3, 0.5, 1.0]), W.squeezes, 12, 0.3); spark(out, cam, f, W.glass, M([0.8, 1.35, 1.5]), 0.7); spark(out, cam, f, W.glass - 5, M([-0.85, 1.2, 1.5]), 0.5); break;
    case "mirror": { const b = f >= W.throws + 5; man(out, cam, PERCY, P([-0.98, 0, 1.55]), t, b ? "stern" : "smile", { look: b ? 1 : 0, hands: [H(1, 20, -0.1, "tor", torchH(-1.2), [52, 0.3]), hip(-1)] }, [W.throws + 5], 1.4); man(out, cam, TOWN[1], P([1.1, 0, 1.45]), t, b ? "pained" : "neutral", { look: b ? 0 : -1, hands: b ? [H(-1, -30, -0.5), H(1, 30, -0.5)] : hips }, [W.throws + 5], 1.4); if (b) spark(out, cam, f, W.throws + 5, P([1.1, 1.7, 1.7]), 0.6); break; }
    case "corner": {
      const b = ballAt(f), got = f >= W.back - 3, go = f >= W.throwb - 2, hx = (b[0] > 0 ? -1 : 1) as -1 | 1; man(out, cam, BOY, P([0, 0, 2.75]), t, got ? "laugh" : go ? "smile" : "grin", { look: go ? hx : 0, hands: got || f > W.straight ? [H(-1, -84, -0.1, undefined, undefined, [-60, 0.2]), H(1, 34, 0.4)] : [H(1, 84, go ? -0.25 : 0.1, undefined, undefined, [60, 0.1]), H(-1, -34, 0.4)] }, [W.back], 1.4);
      for (const w of [W.bounces, W.twice]) { const sd = w === W.twice ? 1 : -1; spark(out, cam, f, w - 1, P([sd * 1.0, 0.75, -1.1]), 0.7); } break;
    }
    case "bead": { const u = q(smooth((f - 1333) / 20), 30), v = q(smooth((f - W.light + 1) / 15), 30), j = Math.floor(f / 3) % 2; fxAt(out, `bead${u}|${v}|${j}`, 1350, 930, (g) => { g.g.save(); g.g.scale(1.5, 1.5); fxBead(g, u, v, j); g.g.restore(); }, M([0.02, 1.95, 0]), 2.5, 1.72); break; }
    case "home": drive(f >= W.home - 2 ? "grin" : "smile", { look: 0, hands: f >= W.car - 2 ? cheer(0) : wheel }, [W.home]); break;
    case "stall": man(out, cam, PERCY, R([0.02, 0, -0.1]), t, f >= W.bought - 3 ? "pained" : "smile", { look: 0, hands: f >= W.bought - 3 ? shrug : [H(1, 56, -0.5, "eye", eyeH, [62, 0.05]), hip(-1)] }, [W.bought], 1.4); walker(out, cam, TOWN[0], R([0.2 + 0.045 * (f - 1430), 0, 1.75]), 1, 0, 1.35, t, "whistle"); walker(out, cam, TOWN[1], R([-0.5 - 0.045 * (f - 1430), 0, 1.6]), -1, 0, 1.35, t, "neutral"); break;
    case "war": { const d = f >= W.dark - 4; man(out, cam, TOWN[2], R([-0.85, 0, 5.2]), t, d ? "nervous" : "stern", { look: 1, hands: [H(1, 66, -0.85, undefined, undefined, [62, -0.15]), hip(-1)] }, [W.dark], 1.4); man(out, cam, TOWN[0], R([0.9, 0, 4.8]), t, d ? "nervous" : "shock", { look: -1, hands: shrug }, [W.dark], 1.4); break; }
    case "factory": { const g = f >= W.forty - 3; man(out, cam, PERCY, K([0.02, 0, -0.15]), t, g ? "laugh" : "shock", { look: 0, hands: g ? cheer(0) : shrug }, [W.forty], 1.4); man(out, cam, CREW[0], K([-1.25, 0, -0.4]), t, "smile", { look: 1, hands: [H(1, 50, 0.1 + 0.1 * q(Math.sin(t * 9), 3)), H(-1, -40, 0.1)] }, [], 1.4); man(out, cam, CREW[2], K([1.25, 0, -0.4]), t, "nervous", { look: -1, hands: [H(-1, -50, 0.1 + 0.1 * q(Math.sin(t * 9 + 2), 3)), H(1, 40, 0.1)] }, [], 1.4); break; }
    case "rolls": {
      if (f < CUT23) { man(out, cam, PERCY, O([0.1, 0, 6.3]), t, "grin", { look: f >= W.rolls - 3 ? 0 : -1, hands: [H(-1, -84, -0.4, undefined, undefined, [-60, 0]), hip(1)] }, [W.rolls]); spark(out, cam, f, W.rolls, O([2.2, 1.9, 5.4]), 0.9); break; }
      man(out, cam, PERCY, O([0, 0.3, -1.1]), t, f >= W.carpets - 2 ? "laugh" : "stern", { look: 0, hands: cheer(f < W.carpets ? 1 : 0) }, [W.carpets]); for (let j = 0; j < 3; j++) dust(out, f, CUT23 + 13 + j * 8, 18, O([[-0.8, 0.85, 0.05][j], 0.2, 3.1]), 1.1, "226,214,196"); break;
    }
    case "tvs": fxAt(out, "back", 400, 480, fxBack, L([0, 1.12, 0.15]), 0.98, 1.18); cat(L([0.86, 0, 0.75]), 0.8, { back: true }); break;
    case "nothing": { const n = f >= W.nothing - 3; cat(fence, 1.08, { face: n ? "sad" : "calm", look: -1 }); break; }
    case "dodd": {
      const g = f >= W.dodd - 2, w = q(Math.sin(t * 9), 3); man(out, cam, DODD, G([0, 0.32, -0.1]), t, g ? "laugh" : "grin", { look: 0, hands: [H(1, 64, -0.7, `dus${w}`, dusterH(0.3 + 0.25 * w), [62, -0.1]), g ? H(-1, -66, -0.35) : hip(-1)] }, [W.dodd], 1.4);
      if (g) for (const sd of [-1, 1]) { const j = Math.floor(f / 4) % 2; fxAt(out, `ha${j}`, 200, 200, (p) => fxHa(p, j), G([sd * 0.85, 2.35, 0]), sd * 0.5, 0.5); } break;
    }
    case "facing": { cat(fence, 1.0, { back: true }); drive(f >= W.lucky - 3 ? "relief" : "smile", { look: 1 }, [W.lucky]); fxAt(out, "eyeglow", 256, 256, (g) => fxGlow(g, "236,255,130"), h([FX - 0.15, FY + 0.65, CZ - 0.35]), 1.5, undefined, { soft: true }); break; }
    case "other": { const o = f >= W.other - 3; cat(fence, 1.0, { face: o ? "smug" : "calm" }); drive(f >= W.round - 3 ? "dazed" : "shock", { look: 1, hands: shrug }, [W.round]); if (f >= W.round - 3) bang(out, f, W.round - 3, seat(0.1, 2.4, -0.3), 0.5, true); break; }
    case "sharp": {
      const g = f >= W.sharpener - 3, a = q(((f * 0.35) / (Math.PI * 2)) % 1, 12) * Math.PI * 2; man(out, cam, PERCY, S([0.05, 0, -0.35]), t, g ? "grin" : "smile", { look: 0, hands: [H(1, 78 + 5 * Math.sin(a), 0.05 - 0.07 * Math.cos(a), undefined, undefined, [70, 0.35]), H(-1, -30, 0.2, undefined, undefined, [-60, 0.35])] }, [W.sharpener], 1.4); fxAt(out, `sharp${q(a, 12)}`, 600, 420, (p) => sharpH(a)(p, 340, 350, 2.6), S([0.28, 1.3, 0.4]), 0.86, 0.6);
      for (let j = 0; j < 9; j++) { const u = ((f - 1960) / 26 + hh(j, 2)) % 1; if (f > 1962 + j) fxAt(out, `cf${j % 2}`, 100, 100, (c) => fxConf(c, ["#f0d8a0", "#f0c23a"][j % 2]), S([0.52 + 0.9 * (hh(j, 5) - 0.35) * u, 1.3 + 0.7 * u - 1.0 * u * u, 0.6]), 0.13, undefined, { rot: j + t * 6 }); }
      cat(S([-0.64, 1.04, 0.35]), 0.72, { face: g ? "smug" : "calm", look: g ? 0 : 1 }); if (g) { spark(out, cam, f, W.sharpener, S([0.72, 1.85, 0.2]), 0.5); } break;
    }
  }
  void clamp01; void fxPool; return out;
};
