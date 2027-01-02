// Who is in each shot of "She Solved Napoleon's Dancing Sand" and what they do, timed to the words (story.ts W).
// Our own caricatures, not likenesses. Sprite machinery: castlib.ts; props: hero.ts.
import { SKINS, KID, Outfit, FrontOpts, Expr } from "../../engine/toon";
import { fxFlame, fxFire, fxCoat, fxQuilt, fxSheet, fxMedal, fxList, fxBeard, fxWeb, fxNote, fxConf, fxGlow, papersH, letterH, quillH, purseH, candleH, sieveH, Held } from "./fx";
import { W, SHOTS, V3, MAC, HALL, STUDY, OFFICE, EXAM, UNI, YARD, PARIS, FRZ, CUT1, CUT3, CUT5, CUT12, CUT24, CUT25, PX, PZ, ropeAt, clamp01, smooth } from "./story";
import { Stage, CamInfo, who, setLight, man, bang, spark, dust, walker, fxAt, IN, F_, q, hh, easeO } from "./castlib";
export type { Stage, CamInfo };

const NAP = who(900, { jacket: "#2e4a86", pants: "#f4ecd8", boots: "#2b2328", hat: "bicorne", hatCol: "#2b2730", buttons: "#f0c648", sash: "#c0353a", build: "stout", noBrows: true, skin: SKINS[0] } as Outfit, "nap");
const CHL = who(901, { noBrows: true, jacket: "#8a5a9a", pants: "#4a4658", boots: "#2b2730", hat: "hair", hair: "#b9b4aa", buttons: "#f0d8a0", skin: SKINS[1] } as Outfit, "chl");
const SAV = [0, 1, 2].map((k) => who(905 + k, { noBrows: true, jacket: ["#3f7a5a", "#a8543a", "#4a5a86"][k], pants: "#4a4658", boots: "#2b2730", ...[{ hat: "tophat" }, { hat: "franklin", hair: "#d8d2c8", specs: true }, { hat: "hair", hair: "#3a2e2a", beard: "#3a2e2a" }][k], buttons: "#f0d8a0", skin: SKINS[(k + 1) % 4] } as Outfit, "sav" + k));
const SOPH_O = { jacket: "#d2553f", pants: "#d2553f", dress: "#d2553f", boots: "#3a2a30", hat: "topknot", hair: "#6a4128", hatCol: "#f0c23a", fringe: 0.3, skin: SKINS[0] } as Outfit;
const SOPHIE = who(910, SOPH_O, "soph"), GIRL = who(911, { ...SOPH_O, build: "kid" } as Outfit, "girl"), LEBLANC = who(912, { jacket: "#3a4a7a", pants: "#4a4658", boots: "#2b2730", hat: "tophat", noBrows: true, hair: "#6a4128", moustache: "#2b2328", buttons: "#f0d8a0", skin: SKINS[0] } as Outfit, "blanc");
const PA = who(915, { noBrows: true, jacket: "#5a6a4a", pants: "#4a4658", boots: "#2b2730", hat: "hair", hair: "#8a8078", moustache: "#8a8078", build: "stout", skin: SKINS[1] } as Outfit, "pa"), MA = who(916, { noBrows: true, jacket: "#4f86a8", pants: "#4f86a8", dress: "#4f86a8", boots: "#3a2a30", hat: "bonnet", skin: SKINS[0] } as Outfit, "ma");
const PORTER = who(920, { jacket: "#33456e", pants: "#2e3a5a", boots: "#2b2730", hat: "tricorn", noBrows: true, moustache: "#8a5a34", belt: "#f1efe6", buttons: "#f0c648", build: "stout", skin: SKINS[2] } as Outfit, "porter");
const PROF = who(921, { noBrows: true, jacket: "#3a5a7a", pants: "#4a4658", boots: "#2b2730", hat: "franklin", hair: "#e0dad0", specs: true, buttons: "#f0d8a0", skin: SKINS[0] } as Outfit, "prof");
const KIDS = [0, 1, 2].map((k) => who(925 + k, { ...KID, noBrows: true, ...[{ hat: "cap", cap: "#3f74b8", jacket: "#f0a83a" }, { hat: "topknot", hair: "#3a2e2a", hatCol: "#f0c23a", dress: "#5f9a5a", jacket: "#5f9a5a" }, { hat: "hair", hair: "#c8843c", jacket: "#3f74b8" }][k], skin: SKINS[[1, 3, 0][k]] } as Outfit, "kid" + k));
const MAYOR = who(930, { noBrows: true, jacket: "#3f5a9a", pants: "#3a3f5a", boots: "#2b2730", hat: "hair", hair: "#5a4436", sash: "#d8452f", skin: SKINS[3] } as Outfit, "mayor"), MAYOR2 = who(931, { noBrows: true, jacket: "#3f5a9a", pants: "#3a3f5a", boots: "#2b2730", hat: "hair", hair: "#eeeae2", sash: "#d8452f", skin: SKINS[3] } as Outfit, "mayor2");

type Hand = NonNullable<FrontOpts["hands"]>[number];
const H = (side: -1 | 1, x: number, y: number, id?: string, draw?: Held, elbow?: [number, number]): Hand => ({ side, at: [q(x, 2), q(y, 60)], id, draw, elbow });
const pop = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 20);

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], f = F_(t);
  setLight(s.light, cam);
  const at = (o: V3) => (d: V3): V3 => IN(o, d), h = at(HALL), S = at(STUDY), O = at(OFFICE), E = at(EXAM), U = at(UNI), Y = at(YARD), P = at(PARIS), Z = at(FRZ);
  const hip = (sd: -1 | 1) => H(sd, sd * 34, 0.55, undefined, undefined, [sd * 62, 0.3]), hips = [hip(-1), hip(1)], shrug = [H(-1, -62, -0.1, undefined, undefined, [-48, 0.42]), H(1, 62, -0.1, undefined, undefined, [48, 0.42])];
  const cheer = (j: number) => [H(-1, -46, -0.8 - 0.12 * Math.sin(t * 11 + j)), H(1, 46, -0.8 + 0.12 * Math.sin(t * 11 + j))], fold = [H(-1, 22, 0.28, undefined, undefined, [-50, 0.4]), H(1, -22, 0.34, undefined, undefined, [50, 0.4])];
  const think = (sd: -1 | 1) => [H(sd, sd * 14, -0.22, undefined, undefined, [sd * 52, 0.35]), hip(-sd as -1 | 1)];
  const fk = Math.floor(f / 3) % 3, flame = (p: V3, sz = 0.13) => { fxAt(out, `fl${fk}`, 120, 200, (g) => fxFlame(g, fk), [p[0], p[1] + sz * 0.8, p[2]], sz, sz * 1.67); fxAt(out, "candleglow", 256, 256, (g) => fxGlow(g, "255,206,110"), [p[0], p[1] + sz, p[2] - 2.1], sz * 7, undefined, { soft: true }); };
  const CND: V3[] = [[-0.62, 1.3, 0.75], [0.66, 1.36, 0.7], [0.86, 1.26, 0.5]];
  const fire = (k: number) => { if (k < 0.03) return; fxAt(out, `fire${fk}`, 400, 300, (g) => fxFire(g, fk), S([-1.4, 0.16 + 0.42 * k, -2.95]), 1.15 * k, 0.86 * k); fxAt(out, "fireglow", 256, 256, (g) => fxGlow(g, "255,160,70"), S([-1.4, 0.7, -2.6]), 2.4 * k, undefined, { soft: true }); };
  const gone = (f0: number, p: V3, sz: number) => { for (let j = 0; j < 3; j++) dust(out, f, f0 + j * 2, 20, [p[0] + 0.25 * (j - 1), p[1] + 0.2 * (j % 2), p[2] + 0.1], sz, "226,220,232"); };
  const sheet = (p: V3, w: number, f0: number, k: number, ok = false, in0 = 0) => { const x = q(clamp01((f - f0 + 2) / 5), 5), a = pop(f, in0, 7); fxAt(out, `sheet${x}|${k}|${ok}`, 840, 1120, (g) => { g.g.save(); g.g.scale(2, 2); fxSheet(g, x, k, ok); g.g.restore(); }, p, w * a, w * 1.333 * a, { rot: 0.05 * Math.sin(k * 2.1) }); };
  const conf = (o: V3, f0: number, n: number, wd = 1.7) => { for (let j = 0; j < n; j++) { const u = (f - f0 - j * 0.6) / 46; if (u > 0 && u < 1) fxAt(out, `cf${j % 5}`, 100, 100, (c) => fxConf(c, ["#f0c23a", "#d8452f", "#3f74b8", "#5f9a5a", "#fbf6ea"][j % 5]), [o[0] + (hh(j, 3) - 0.5) * wd, o[1] + 1.1 - 2.0 * u + 0.3 * hh(j, 7), o[2] + 0.5 * hh(j, 5)], 0.11, undefined, { rot: j + t * 5 }); } };
  const beard = (p: V3, L: number, sc = 1) => { const l = q(L, 40); fxAt(out, `beard${l}`, 300, 1000, (g) => fxBeard(g, l), [p[0], p[1] - 0.72 * sc, p[2]], 0.44 * sc, 1.2 * sc); };
  switch (s.crowd) {
    case "hook": {
      const o = f >= W.prize - 3; man(out, cam, NAP, h([-0.56, 0, -0.28]), t, f >= CUT1 ? "shock" : o ? "grin" : "stern", { look: f >= CUT1 ? 1 : 0, hands: f >= CUT1 ? shrug : o ? [H(1, 50, -0.42, "purse", purseH, [60, 0.1]), hip(-1)] : [H(1, 8, 0.25, undefined, undefined, [48, 0.42]), hip(-1)] }, [W.prize], 1.4);
      if (o && f < CUT1) spark(out, cam, f, W.prize, h([-0.15, 1.85, 0.1]), 0.34); break;
    }
    case "chladni": man(out, cam, CHL, h([0.1, 0, -0.55]), t, f >= W.chladni - 3 ? "grin" : "smile", { look: 0, hands: f >= W.chladni - 5 ? [H(-1, -72, -0.3, undefined, undefined, [-58, 0.1]), H(1, 72, -0.3, undefined, undefined, [58, 0.1])] : hips }, [W.chladni - 3], 1.4); man(out, cam, NAP, h([-1.02, 0, -1.5]), t, "neutral", { look: 1, hands: fold }, [], 1.4); man(out, cam, MA, h([1.1, 0, -1.6]), t, "smile", { look: -1, hands: hips }, [], 1.4); break;
    case "bow": {
      const b = f >= W.plate - 2, osc = f < W.strokes ? 0 : 0.24 * Math.sin((f - W.strokes) * 0.26); man(out, cam, CHL, h([0.1, 0, -0.55]), t, b ? (f >= W.bow - 3 ? "grin" : "smile") : "whistle", { look: b ? 1 : 0, hands: b ? [H(1, 88, q(-0.42 - osc * 1.7, 16), undefined, undefined, [72, 0.12]), H(-1, -44, 0.5)] : [H(1, 4, -0.02, "sieve", sieveH, [52, 0.25]), H(-1, -48, 0.4)] }, [W.plate - 2], 1.4);
      if (f < CUT3) spark(out, cam, f, W.plate, h([0.42, 1.2, 0.5]), 0.3); break;
    }
    case "star": case "higher": {
      if (s.crowd === "higher" && f >= CUT5) { SAV.forEach((w, j) => man(out, cam, w, h([[-0.66, 0.06, 0.78][j], 0, [-0.95, -1.15, -0.9][j]]), t + j * 0.3, (["dazed", "nervous", "pained"] as Expr[])[j], { look: [1, 0, -1][j], hands: [think(1), shrug, think(-1)][j] }, [W.nobody + j * 4], 1.4)); SAV.forEach((_, j) => { if (f >= W.nobody - 2 + j * 8) bang(out, f, W.nobody - 2 + j * 8, h([[-0.66, 0.06, 0.78][j], 2.2, -0.8]), 0.42, true); }); break; }
      const st = s.crowd === "star", f0 = st ? W.sings : W.higher; for (let j = 0; j < 5; j++) { const u = (f - f0 + 2 - j * 9) / 26; if (u > 0 && u < 1) fxAt(out, `note${j % 3}`, 160, 200, (g) => fxNote(g, ["#3f74b8", "#d8452f", "#f0c23a"][j % 3]), h([PX + 0.66 - 0.1 * j * u + 0.12 * Math.sin(j * 2 + u * 5), 1.05 + 0.5 * u, PZ - 0.1 - 0.75 * u]), 0.2 * Math.min(1, u * 5), 0.25 * Math.min(1, u * 5), { rot: 0.2 * Math.sin(u * 6 + j) }); } break;
    }
    case "savants": {
      const go = W.remember - 2; SAV.forEach((w, j) => { const x = [-0.68, 0.06, 0.8][j], z = [-0.8, -1.0, -0.75][j], g0 = go + 5 * j, dir = j === 0 ? -1 : 1; if (f < g0) man(out, cam, w, h([x, 0, z]), t + j * 0.3, f >= W.look - 3 ? (["pained", "nervous", "shock"] as Expr[])[j] : "smile", { look: f >= W.look - 3 ? [1, 0, -1][j] : 0, hands: f >= W.look - 3 ? [think(1), shrug, think(-1)][j] : j === 1 ? fold : hips }, [W.look + j], 1.4); else { walker(out, cam, w, h([x + dir * 0.085 * (f - g0), 0, z]), dir, 0, 2.6, t, "whistle"); dust(out, f, g0, 18, h([x, 0.2, z + 0.1]), 0.9); dust(out, f, g0 + 7, 18, h([x + dir * 0.55, 0.2, z + 0.1]), 0.7); } }); break;
    }
    case "enters": {
      const u = smooth((f - 524) / 34), x = -1.75 + 1.3 * u, n = f >= W.sophie - 3; if (u < 0.97) walker(out, cam, SOPHIE, h([x, 0, 0.25]), 1, 0, 1.6, t, "smile"); else man(out, cam, SOPHIE, h([-0.45, 0, 0.25]), t, n ? "grin" : "smile", { look: n ? 0 : 1, hands: [H(1, 50, -0.15, "papers", papersH, [58, 0.25]), hip(-1)] }, [W.sophie], 1.4);
      if (n) spark(out, cam, f, W.sophie, h([-0.05, 1.95, 0.4]), 0.4); break;
    }
    case "parents": {
      const st = f >= W.stop - 3, k = smooth((f - W.parents + 14) / 16); man(out, cam, GIRL, S([-0.02, 0.28, -0.3]), t, st ? "nervous" : "smile", { look: st ? 1 : 0, hands: [H(1, 34, 0.25 + 0.03 * Math.sin(t * 14), "quill", quillH, [52, 0.3]), H(-1, -34, 0.35)] }, [W.stop], 1.4);
      if (k > 0) { man(out, cam, PA, S([-1.9 + 1.12 * k, 0, -0.95]), t, "stern", { look: 1, hands: st ? [H(1, 66, -0.4, undefined, undefined, [60, 0]), hip(-1)] : fold }, [W.stop], 1.4); man(out, cam, MA, S([1.9 - 1.1 * k, 0, -0.95]), t, "pained", { look: -1, hands: hips }, [], 1.4); } if (st) bang(out, f, W.stop - 3, S([0.0, 2.35, -0.1]), 0.42); CND.forEach((c) => flame(S(c))); fire(1); break;
    }
    case "took": {
      const c = f < W.candles, w = f < W.clothes; man(out, cam, GIRL, S([-0.02, 0.28, -0.3]), t, c ? (w ? (f >= W.fire ? "shock" : "nervous") : "shock") : "stern", { look: !w ? (c ? 1 : 0) : -1, hands: c ? [H(-1, -40, 0.15), H(1, 40, 0.15)] : fold }, [W.fire, W.clothes, W.candles], 1.4);
      fire(f < W.fire ? 1 : 1 - smooth((f - W.fire) / 5)); gone(W.fire, S([-1.4, 0.6, -2.5]), 1.3); if (w) fxAt(out, "coat", 640, 960, (g) => { g.g.save(); g.g.scale(2, 2); fxCoat(g); g.g.restore(); }, S([0.4, 1.72, -3.1]), 0.86, 1.28); gone(W.clothes, S([0.4, 1.7, -2.8]), 1.1); if (c) CND.forEach((k) => flame(S(k))); CND.forEach((k) => gone(W.candles, S([k[0], k[1], k[2] + 0.1]), 0.5)); break;
    }
    case "quilts": {
      const l = f >= W.lit - 3, a = f >= W.anyway - 4, k = pop(f, W.quilts - 10, 12); man(out, cam, GIRL, S([0, 0.24, -0.35]), t, a ? "grin" : l ? "smile" : "nervous", { look: 0, hands: l ? [H(1, 62, -0.35, `cnd${fk}`, candleH(fk), [60, 0.1]), H(-1, -30, 0.3)] : [H(-1, -20, 0.3), H(1, 20, 0.3)] }, [W.lit, W.anyway], 1.4);
      if (k > 0.03) fxAt(out, "quilt", 1200, 1120, (g) => { g.g.save(); g.g.scale(2, 2); fxQuilt(g); g.g.restore(); }, S([0, 0.3 + 0.5 * k, -0.2]), 1.35, 1.17); if (l) { CND.forEach((c) => flame(S(c))); fxAt(out, "warm", 256, 256, (g) => fxGlow(g, "255,196,100"), S([0.3, 1.8, -1.2]), 2.4 * pop(f, W.lit - 3), undefined, { soft: true }); } break;
    }
    case "uni": { const n = f >= W.women - 6; man(out, cam, PORTER, U([0.42, 0.3, -0.9]), t, n ? "stern" : "neutral", { look: n ? -1 : 0, hands: n ? [H(-1, -72, -0.25, undefined, undefined, [-56, 0.1]), hip(1)] : fold, headTilt: n ? 4 * Math.sin(t * 16) : 0 }, [W.women - 6], 1.4); man(out, cam, SOPHIE, U([-0.72, 0, 1.3]), t, n ? "pained" : "smile", { look: 1, hands: n ? shrug : [H(1, 46, 0.05, "papers", papersH, [56, 0.3]), hip(-1)] }, [W.women - 6], 1.4); break; }
    case "man": {
      const d = f >= CUT12; if (!d) { man(out, cam, SOPHIE, U([-0.35, 0, 1.6]), t, f >= W.homework - 2 ? "grin" : "stern", { look: 0, hands: [H(1, 50, -0.25, "letter", letterH, [60, 0.2]), hip(-1)] }, [W.homework], 1.4); man(out, cam, PORTER, U([0.85, 0.3, -0.9]), t, "whistle", { look: 1, hands: fold }, [], 1.4); break; }
      const b = f >= W.blanc - 4; man(out, cam, LEBLANC, U([-0.28, 0, 1.6]), t, b ? "grin" : "stern", { look: b ? 0 : 1, hands: b ? [H(-1, -18, 0.02, undefined, undefined, [-52, 0.3]), H(1, 52, 0.05, "letter", letterH, [58, 0.3])] : [H(1, 62, -0.2, "letter", letterH, [60, 0.2]), hip(-1)] }, [W.blanc], 1.4); man(out, cam, PORTER, U([0.55, 0, 1.25]), t, b ? "smile" : "neutral", { look: -1, hands: b ? [H(-1, -40, -0.75, undefined, undefined, [-62, -0.1]), hip(1)] : fold }, [W.monsieur], 1.4); if (b) spark(out, cam, f, W.blanc, U([-0.05, 2.1, 1.8]), 0.34); break;
    }
    case "prof": {
      const m2 = f >= W.meet - 2, g = f >= W.good - 2; man(out, cam, PROF, O([m2 ? 0.42 : 0.1, 0, -0.45]), t, m2 ? "shock" : g ? "grin" : "neutral", { look: m2 ? -1 : 0, hands: m2 ? shrug : [H(-1, -22, 0.02, "papers", papersH, [-56, 0.3]), g ? H(1, 50, -0.5, undefined, undefined, [60, 0]) : hip(1)] }, [W.good, W.meet], 1.4);
      if (m2) { man(out, cam, SOPHIE, O([-0.58, 0, -0.5]), t, "smile", { look: 1, hands: [H(-1, -48, -0.35), hip(1)] }, [], 1.4); bang(out, f, W.meet - 2, O([0.42, 2.35, -0.3]), 0.42); } else if (g) spark(out, cam, f, W.good, O([0.5, 2.0, 0]), 0.36); break;
    }
    case "pages": case "wrong": {
      const a = s.crowd === "pages", w0 = a ? W.wrong : W.wrong2, x = f >= w0 - 2; man(out, cam, SOPHIE, S([a ? -0.22 : -0.38, 0, -0.35]), t, x ? (a ? "shock" : "stern") : a ? "smile" : "neutral", { look: x ? 1 : 0, hands: x ? (a ? shrug : [H(-1, -30, -0.55, undefined, undefined, [-62, 0]), hip(1)]) : [H(1, 30, 0.1 + 0.05 * q(Math.sin(t * 18), 3), "quill", quillH, [56, 0.3]), H(-1, -36, 0.3)] }, [w0], 1.4);
      sheet(S([0.42, a ? 2.0 : 1.95, 0.25]), 0.6, w0, a ? 1 : 2, false, w0 - 14); [[-0.62, 1.38, 0.75], [1.35, 1.3, 0.9]].slice(0, a ? 1 : 0).forEach((c) => flame(S(c as V3))); if (!a) for (let j = 0; j < 4; j++) fxAt(out, "webs", 300, 300, fxWeb, S([99, 0, j]), 0.1); break;
    }
    case "lucky": { const g = f >= W.beaten - 4; fxAt(out, "medal", 600, 800, (p) => { p.g.save(); p.g.scale(2, 2); fxMedal(p); p.g.restore(); }, E([0.62, 1.42, 0.66]), 0.5, 0.667); man(out, cam, SOPHIE, E([-0.42, 0, 0.55]), t, g ? "relief" : "nervous", { look: 1, hands: g ? [H(1, 20, 0.05, undefined, undefined, [54, 0.35]), hip(-1)] : [H(-1, -14, 0), H(1, 14, 0)] }, [W.beaten], 1.4); spark(out, cam, f, W.beaten, E([0.85, 1.65, 0.8]), 0.36); break; }
    case "alone": { const n = f >= W.else - 3; fxAt(out, "medal", 600, 800, (p) => { p.g.save(); p.g.scale(2, 2); fxMedal(p); p.g.restore(); }, E([0.62, 1.42, 0.66]), 0.5, 0.667); man(out, cam, SOPHIE, E([-0.42, 0, 0.55]), t, f >= W.trying - 3 ? "nervous" : n ? "shock" : "smile", { look: f >= W.trying - 3 ? 0 : n ? -1 : 1, hands: f >= W.trying - 3 ? shrug : hips }, [W.else, W.trying], 1.4); for (const [x, y, z, r] of [[-2.5, 2.95, -3.3, 0]]) fxAt(out, "web", 300, 300, fxWeb, E([x, y, z + 0.05]), 0.62, undefined, { rot: r }); break; }
    case "rope": {
      const r = ropeAt(f), c = Math.cos(r.ph), run = smooth((f - W.fast + 6) / 16), sp = f >= W.splits - 3; for (const sd of [-1, 1] as const) man(out, cam, KIDS[sd < 0 ? 0 : 1], Y([sd * 1.38, 0, 0]), t, sp ? "laugh" : "smile", { look: sp ? 0 : sd < 0 ? 1 : -1, hands: [H(-sd as -1 | 1, -sd * 62, q(0.0 - 0.1 * c, 12), undefined, undefined, [-sd * 56, 0.3]), hip(sd)] }, [W.splits], 1.4);
      const hopY = run > 0 ? 0 : 0.3 * Math.max(0, -c); man(out, cam, KIDS[2], Y([0.0, hopY, -0.15 - 2.0 * run]), t, sp ? "shock" : run > 0 ? "nervous" : "laugh", { look: 0, hands: sp ? cheer(1) : run > 0 ? shrug : hips }, [W.splits], 1.4); spark(out, cam, f, W.still, Y([0.0, 0.84, 0.45]), 0.5); break;
    }
    case "every": case "kicked": {
      const m = at(MAC), k = f >= W.kicked - 2; man(out, cam, SOPHIE, m([0.62, 0, -3.1]), t, k ? "grin" : "smile", { look: 0, hands: k ? cheer(0) : hips }, [W.kicked], 1.4); man(out, cam, CHL, m([-0.85, 0, -3.15]), t, k ? "shock" : "smile", { look: 1, hands: k ? shrug : hips }, [W.kicked + 2], 1.4); break;
    }
    case "map": spark(out, cam, f, W.map, [0, -50, 0], 0.1); break;
    case "won": { const w = f >= W.won - 3; man(out, cam, SOPHIE, S([0, 0, -0.35]), t, w ? "laugh" : "nervous", { look: 0, hands: w ? cheer(0) : [H(-1, -16, 0.02), H(1, 16, 0.02)] }, [W.won], 1.4); if (w) { const k = pop(f, W.won - 3); fxAt(out, "medal", 600, 800, (g) => { g.g.save(); g.g.scale(2, 2); fxMedal(g); g.g.restore(); }, S([0, 1.06, -0.12]), 0.36 * k, 0.48 * k); conf(S([0, 1.6, 0.4]), W.won - 3, 26); } else sheet(S([0.52, 1.95, 0.25]), 0.5, W.third + 8, 0, true, 1590); flame(S([-0.9, 1.2, 0.8]), 0.11); break; }
    case "names": {
      if (f < CUT24) { spark(out, cam, f, W.names, Z([-1.6, 2.5, 0.2]), 0.5); break; } const m2 = f >= W.missing - 3; man(out, cam, SOPHIE, Z([0.62, 0, 1.5]), t, m2 ? "stern" : "shock", { look: m2 ? 0 : 1, hands: m2 ? hips : [H(1, 70, -0.45, undefined, undefined, [60, 0]), hip(-1)] }, [W.missing], 1.4); if (m2) bang(out, f, W.missing - 3, Z([1.46, 2.3, 0.1]), 0.6, true); break;
    }
    case "list": {
      const l = f >= W.list - 12, v = q(smooth((f - W.it + 4) / 6), 6), k = pop(f, W.list - 12, 10); man(out, cam, MAYOR, P([-0.5, 0, 110]), t, f >= W.list ? "grin" : "smile", { look: 0, hands: l ? [H(1, 70, -0.55, undefined, undefined, [62, 0]), hip(-1)] : hips }, [W.list], 1.4);
      if (l) fxAt(out, `list${v}`, 720, 1800, (g) => { g.g.save(); g.g.scale(2, 2); fxList(g, v); g.g.restore(); }, P([0.34, 1.95 - 0.95 * k, 110.25]), 0.76, 1.9 * k); if (f >= CUT25) { man(out, cam, SOPHIE, P([1.0, 0, 109.6]), t, f >= W.it - 3 ? "grin" : "nervous", { look: f >= W.it - 3 ? 0 : -1, hands: f >= W.it - 3 ? cheer(0) : [H(-1, -14, 0), H(1, 14, 0)] }, [W.it], 1.4); spark(out, cam, f, W.it, P([0.72, 1.25, 110.5]), 0.36); } break;
    }
    case "tries": { const n = f < W.three - 2 ? 0 : 1; man(out, cam, SOPHIE, S([0, 0.34, -0.35]), t, n ? "grin" : "smile", { look: 0, hands: hips }, [W.three], 1.4); [0, 1, 2].forEach((j) => { const f0 = W.needed - 2 + j * 6; if (f >= f0) sheet(S([-0.46 + 0.46 * j, 1.34, 0.95]), 0.42, f0 + 3, [1, 2, 0][j], j === 2, f0); }); break; }
    case "years": {
      const L = 0.02 + 0.98 * smooth((f - W.needed - 46) / 66), y = f >= W.years3; man(out, cam, L > 0.5 ? MAYOR2 : MAYOR, P([-0.42, 0, 110]), t, y ? "pained" : f >= W.hundred ? "nervous" : "smile", { look: y ? 1 : 0, hands: y ? [H(1, 62, -0.1, "letter", letterH, [60, 0.25]), hip(-1)] : hips }, [W.hundred, W.years3], 1.4); beard(P([-0.42, 1.5, 110.1]), L, 1.0);
      man(out, cam, SOPHIE, P([0.55, 0, 110]), t, y ? "smile_closed" : "stern", { look: y ? 0 : -1, hands: y ? fold : [H(-1, 22, 0.28, undefined, undefined, [-50, 0.4]), H(1, 40, 0.05 + 0.08 * q(Math.abs(Math.sin(t * 7)), 4), undefined, undefined, [60, 0.35])] }, [W.years3], 1.4); if (y) conf(P([0.1, 2.0, 109.3]), W.years3 + 6, 22, 2.2); break;
    }
  }
  void CUT3; void PZ; return out;
};
