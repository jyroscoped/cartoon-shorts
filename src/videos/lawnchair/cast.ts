// Who is in each shot of "He Flew a Lawn Chair to 16,000 Feet" and what they do, timed to the words (story.ts W).
// Our own caricatures, not likenesses. The sprite machinery is in castlib.ts, the chair and its balloons in hero.ts.
import { VETERAN, CAPTAIN, FIRST_OFF, REPORTER, CAMERAMAN, ENGINEER, KID, SCIENTIST, tourist, fxBurst, SKINS, Outfit, Expr, FrontOpts } from "../../engine/toon";
import { fxNo, fxGull, fxAir, fxZap, fxStreak, fxIdea, fxNotes, sandwich, toyPlane, gunHeld, radio, limp, openBook, micHeld, flashCam, pointer, Held } from "./fx";
import { W, SHOTS, FPS, V3, D0, YARD, JEEP, SCALE, POOL, SHOP, EYE, STREET, LIVING, OFFICE, MUSEUM, COCKPIT, WIRE_Y, POPS, Rig, rigAt, chairPos, clamp01 } from "./story";
import { balloonAt } from "./hero";
import { Stage, CamInfo, Who, who, setLight, add, man, walker, bang, spark, dust, fxAt, toCam, off, IN, F_, q, easeO, smooth01, lidAt } from "./castlib";
export type { Stage, CamInfo };

const LARRY_O: Outfit = { jacket: "#3f74b8", pants: "#5a4a3a", boots: "#3a2a20", hat: "cap", cap: "#e2453c", hair: "#6b4426", moustache: "#6b4426", specs: true, noBrows: true, buttons: "#f0c648", skin: SKINS[0] };
const LARRY = who(900, LARRY_O, "larry");
const COLD = who(900, { ...LARRY_O, skin: "#cfe2f2", moustache: "#eef7fc" }, "larrycold");
const FRIEND = who(901, { jacket: "#e8a03c", pants: "#4a5a72", boots: "#3a2a20", hat: "hair", hair: "#3a2a20", skin: SKINS[3] }, "friend");
const KEEPER = who(902, VETERAN, "keeper");
const DOCTOR = who(903, SCIENTIST(2), "doctor");
const PILOT = who(904, CAPTAIN, "pilot"), COPILOT = who(905, FIRST_OFF, "copilot");
const SWIMMER = who(906, { ...KID, jacket: "#f2c04a", skin: SKINS[1] }, "swimmer");
const COP = (v: number) => who(910 + v, { jacket: "#2f4a86", pants: "#26365e", boots: "#1e2026", hat: "cap", cap: "#26365e", buttons: "#f0c648", belt: "#1e2026", moustache: v ? undefined : "#3a2a20", build: v ? "adult" : "stout", skin: SKINS[v ? 3 : 1] } as Outfit, `cop${v}`);
const OFFICIAL = who(914, { jacket: "#6b5a7a", pants: "#4a4258", boots: "#2b2328", hat: "hair", hair: "#b8b4ae", moustache: "#b8b4ae", specs: true, build: "stout", buttons: "#f0c648", skin: SKINS[0] } as Outfit, "official");
const AIDE = who(915, { ...ENGINEER, jacket: "#4f8a7a", hair: "#2a2026", skin: SKINS[2] }, "aide");
const NEWS = who(916, { ...REPORTER, jacket: "#b5453f" }, "news"), NEWS2 = who(917, { ...REPORTER, jacket: "#4f8a7a", hair: "#d9a441", skin: SKINS[2] }, "news2"), SNAP = who(918, CAMERAMAN, "snap");
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1300 + v, tourist(v), `tour${v}`));

type Hand = NonNullable<FrontOpts["hands"]>[number];
const H = (side: -1 | 1, x: number, y: number, id?: string, draw?: Held, elbow?: [number, number]): Hand => ({ side, at: [q(x, 2), q(y, 60)], id, draw, elbow });
const REST: Hand[] = [H(-1, -60, 0.44), H(1, 60, 0.44)];
const pop = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 20);
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, n = 12) => { const u = (f - f0) / n; if (u >= 0 && u < 1) { const uu = q(u, n); fxAt(out, `burst${uu}`, 500, 500, (p) => fxBurst(p, uu), at, size); } };
/** Larry in the flying chair (his card sits just in front of the webbing and swings with it) */
const sitter = (out: Stage, cam: CamInfo, rig: Rig, t: number, expr: Expr, hands: Hand[] = REST, more: Partial<FrontOpts> = {}, w: Who = LARRY, swaps: number[] = []) => {
  const c = chairPos(rig), dx = cam.pos.x - c[0], dz = cam.pos.z - c[2], L = Math.hypot(dx, dz) || 1, at: V3 = [c[0] + (dx / L) * 0.13, c[1], c[2] + (dz / L) * 0.13];
  add(out, cam, w, at, { mode: "sit", shins: 0.75, expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, hands, ...more }, { near: 1.8, roll: q(rig.sway, 120), noBlob: true });
  return at;
};
const waveHand = (t: number, side: -1 | 1 = 1): Hand => H(side, side * (76 + 9 * Math.sin(t * 11)), -0.78, undefined, undefined, [side * 66, -0.06]);

export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], f = F_(t), rig = rigAt(id, f);
  setLight(s.light, cam);
  const gull = (at: V3, k: number, size: number, shock: boolean) => { const w = q(Math.sin(t * 13 + k * 2), 6); fxAt(out, `gull${w}${shock}`, 500, 400, (p) => fxGull(p, w, shock), at, size, size * 0.8); };
  switch (s.crowd) {
    case "hook": {
      const a = sitter(out, cam, rig!, t, f < W.lawn ? "laugh" : f < W.miles ? "grin" : "laugh", [REST[0], waveHand(t)], {}, LARRY, [W.lawn, W.miles]);
      gull(IN(a, [-1.85 + 0.002 * f, 0.75 + 0.1 * Math.sin(t * 4), -1.0]), 1, 1.1, true);
      break;
    }
    case "dream": {
      const r = q(-0.25 + 0.25 * Math.sin(t * 4), 12), up = -0.75 - 0.15 * Math.sin(t * 4);
      man(out, cam, LARRY, IN(YARD, [0.15, 0, 0]), t, f >= W.fly - 2 ? "laugh" : f >= W.always - 2 ? "grin" : "smile", { look: 1, headTilt: 0.05, hands: [H(1, 56, up, `toy${r}`, toyPlane(r), [58, -0.1])] }, [W.always, W.fly]);
      if (f >= W.fly - 2) for (let k = 0; k < 3; k++) spark(out, cam, f, W.fly - 2 + 4 * k, IN(YARD, [0.9 + 0.3 * k, 2.5 + 0.25 * (k % 2), 0]), 0.35);
      break;
    }
    case "eyes": {
      const bad = f >= W.good - 2;
      man(out, cam, DOCTOR, IN(EYE, [-1.45, 0, -1.2]), t, bad ? "stern" : "neutral", { look: 1, headTilt: bad ? q(0.08 * Math.sin(t * 16), 30) : 0, hands: [H(-1, -52, 0.0, "ptr", (p, x, y, u) => { p.g.save(); p.g.translate(2 * x, 0); p.g.scale(-1, 1); pointer(p, x, y, u); p.g.restore(); })] }, [W.good]);
      man(out, cam, LARRY, IN(EYE, [0.62, 0, -0.35]), t, bad ? "shock" : f >= W.eyes - 2 ? "nervous" : "neutral", { look: -1, headTilt: q(-0.06, 30), hands: [H(1, 26, -0.42, undefined, undefined, [58, 0.05])] }, [W.eyes, W.good]);
      if (bad) { const k = pop(f, W.good - 2); fxAt(out, `no${k}`, 400, 400, (p) => fxNo(p, k), IN(EYE, [0.1, 2.5, -1.0]), 0.62); }
      break;
    }
    case "shop": {
      const two = f >= W.bought - 3, show = f >= W.balloons - 4;
      man(out, cam, KEEPER, IN(SHOP, [-0.5, 0, -1.2]), t, f >= W.each - 3 ? "grin" : f >= W.surplus - 2 ? "smile" : "neutral", { look: 1, hands: two ? [H(1, 50, show ? -0.75 : 0.1, "limp", limp, [56, -0.05])] : undefined }, [W.surplus, W.each]);
      const x = 2.4 - 1.45 * smooth01((f - s.a) / 44);
      if (!two && f < s.a + 40) walker(out, cam, LARRY, IN(SHOP, [x, 0, 0.15]), -1, 0, 1.0, t, "smile");
      else man(out, cam, LARRY, IN(SHOP, [0.78, 0, 0.1]), t, f >= W.balloons - 2 ? "laugh" : f >= W.army - 2 ? "grin" : "smile", { look: -1, wave: show ? q(0.7 + 0.15 * Math.sin(t * 10), 20) : undefined }, [W.army, W.balloons]);
      if (two && f < W.balloons) fxAt(out, "notes", 400, 300, fxNotes, off(cam, IN(SHOP, [0.45 - 0.55 * smooth01((f - W.bought) / 12), 0, -0.1]), 0, 1.12, 0.3), 0.42, 0.32);
      if (show) spark(out, cam, f, W.balloons - 1, IN(SHOP, [-0.1, 2.15, -0.9]), 0.5);
      break;
    }
    case "taller": {
      man(out, cam, LARRY, IN(YARD, [-0.55, 0, 0]), t, f >= W.him - 2 ? "laugh" : f >= W.taller - 2 ? "shock" : "grin", { look: 1, hands: [H(1, 60, f >= W.taller - 2 ? -0.5 : 0.1)] }, [W.taller, W.him]);
      bang(out, f, W.taller - 2, IN(YARD, [-0.55, 2.2, 0.2]), 0.42);
      break;
    }
    case "tying": {
      if (f < W.tied2 - 4) {
        man(out, cam, LARRY, IN(YARD, [-1.05, 0, 0.7]), t, f >= W.garden - 2 ? "laugh" : "grin", { look: 1, hands: [H(1, 60, -0.5 - 0.12 * Math.sin(t * 13)), H(-1, -54, -0.3 + 0.12 * Math.sin(t * 13))] }, [W.garden]);
        man(out, cam, FRIEND, IN(YARD, [1.5, 0, 0.5]), t, f >= W.fortytwo - 2 ? "shock" : "nervous", { look: -1 }, [W.fortytwo]);
      } else {
        const d = q(0.1 * Math.sin(t * 15), 20);
        man(out, cam, LARRY, IN(YARD, [1.45, 0, -0.45]), t, f >= W.jeep - 2 ? "grin" : "neutral", { look: f >= W.jeep - 2 ? 0 : 1, hands: f >= W.jeep - 2 ? [H(1, 58, -0.5), H(-1, -52, 0.3)] : [H(1, 40, 0.62 + d), H(-1, 18, 0.7 - d, undefined, undefined, [-30, 0.5])] }, [W.jeep]);
      }
      break;
    }
    case "plan": {
      const eat = f >= W.withs - 3, b = f >= W.sandwiches - 2;
      sitter(out, cam, rig!, t, eat ? (b ? "laugh" : "lick") : f >= W.threeh - 2 ? "grin" : "smile", eat ? [REST[0], H(1, b ? 50 : 38, b ? 0.06 : -0.22, "sand0", sandwich(0), [62, 0.2])] : [REST[0], waveHand(t)], {}, LARRY, [W.threeh, W.sandwiches]);
      if (eat) { if (b) spark(out, cam, f, W.sandwiches - 1, off(cam, chairPos(rig!), 0.5, 1.75, 0.3), 0.3); break; }
      man(out, cam, FRIEND, IN(YARD, [-2.0, 0, 1.4]), t, "grin", { look: 1, wave: q(0.7 + 0.15 * Math.sin(t * 10), 20) });
      man(out, cam, FOLK[2], IN(YARD, [2.5, 0, 0.6]), t, "shock", { look: -1 });
      if (f >= W.theplan - 2) { const k = pop(f, W.theplan - 1, 10); fxAt(out, `idea${k}`, 700, 700, (p) => fxIdea(p, k), IN(YARD, [-2.5, 4.1, 1.2]), 2.3); }
      break;
    }
    case "rope": {
      man(out, cam, FRIEND, IN(YARD, [JEEP[0] - 1.75, 0, JEEP[2] - 1.75]), t, f >= W.snapped - 2 ? "shock" : f >= W.rope - 2 ? "nervous" : "smile", { look: 1, hands: f >= W.snapped - 2 ? [H(1, 44, -0.5), H(-1, -44, -0.5)] : undefined }, [W.rope, W.snapped]);
      burst(out, f, W.snapped - 1, IN(YARD, [JEEP[0] - 2.2, 0.85, JEEP[2] + 0.4]), 1.0); bang(out, f, W.snapped, IN(YARD, [JEEP[0] - 1.7, 2.25, JEEP[2] - 1.7]), 0.5);
      break;
    }
    case "launch": {
      const up = f >= W.up + 3;
      sitter(out, cam, rig!, t, "shock", up ? [H(-1, -60, 0.4), H(1, 60, 0.4)] : [H(-1, -52, -0.6), H(1, 52, -0.6)], { headTilt: q(0.05 * Math.sin(t * 22), 30) });
      const P: [number, number][] = [[-1.9, 1.3], [1.9, 1.0], [-3.4, -1.2], [3.2, 2.4], [0.6, -2.2]];
      P.forEach(([x, z], k) => man(out, cam, k ? FOLK[k] : FRIEND, IN(YARD, [x, 0, z]), t, "shock", { look: 0, hands: k % 2 ? [H(1, 48, -0.7), H(-1, -48, -0.7)] : undefined }));
      const k = q((f * 0.09) % 1, 12); for (const x of [-1, 1]) fxAt(out, `strk${k}`, 400, 800, (p) => fxStreak(p, k), off(cam, chairPos(rig!), x * 1.9, 1.2, -0.6), 1.4, 2.8, { soft: true });
      if (!up) for (let j = 0; j < 4; j++) dust(out, f, s.a - 4 + j * 2, 22, IN(YARD, [-1.0 + 0.7 * j, 0.15, 0.4]), 1.4);
      break;
    }
    case "why": {
      if (f < W.sotheair - 3) {
        man(out, cam, LARRY, IN(YARD, [SCALE[0] - 0.47, 0, SCALE[2] + 0.2]), t, f >= W.lighter - 2 ? "grin" : "neutral", { look: -1, hands: [H(-1, -46, -0.4)] }, [W.lighter]);
        if (f >= W.lighter - 2) spark(out, cam, f, W.lighter, IN(YARD, [SCALE[0] - 0.7, 2.95, SCALE[2] + 0.3]), 0.4);
        break;
      }
      const u = smooth01((f - W.shoves + 2) / 34), push = f >= W.shoves - 3 ? 1 : 0, by = 2.75 + 1.5 * u;
      for (let k = 0; k < 9; k++) {
        const row = k < 5 ? 0 : 1, x = row ? (k - 6.5) * 0.52 : (k - 2) * 0.5, arc = 0.5 * Math.abs(x) ** 1.6, wob = 0.05 * Math.sin(t * 14 + k * 2), y = by - 1.38 - row * 0.62 + arc * (row ? 0.4 : 0.75) + wob, fade = smooth01((f - W.sotheair + 3 - k) / 8);
        if (fade < 0.05) continue;
        fxAt(out, `air${k % 3}${push}`, 300, 360, (p) => fxAir(p, k, push), IN(YARD, [-5.4 + x, y - 1.2 * (1 - fade), 2.95 - 0.12 * row]), 0.6, 0.72);
      }
      break;
    }
    case "pool": {
      const ux = POOL[0], uz = POOL[2], held = f < W.go - 2, dn = smooth01((f - W.ball) / (W.under - W.ball + 6));
      add(out, cam, SWIMMER, IN(YARD, [ux - 0.15, 0.04, uz - 0.05]), { mode: "stand", expr: held ? (f >= W.under - 2 ? "pained" : "grin") : "shock", blink: held ? lidAt(t, 906) : 0, look: 1, headTilt: held && dn > 0.5 ? q(0.05 * Math.sin(t * 24), 30) : 0, hands: held ? [H(1, 66, -0.1 + 0.28 * dn, undefined, undefined, [60, -0.05]), H(-1, 40, 0.02 + 0.26 * dn, undefined, undefined, [-18, 0.35])] : [H(1, 52, -0.8), H(-1, -52, -0.8)] }, { scale: 1.3, near: 2, noBlob: true });
      man(out, cam, LARRY, IN(YARD, [ux - 0.98, 1.47, uz - 1.75]), t, held ? "smile" : "laugh", { look: 1 }, [W.go]);
      const v = (f - W.go + 1) / 16; if (v >= 0 && v < 1) for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.22, r = 1.5 * v; dust(out, f, W.go - 1, 16, IN(YARD, [ux + 0.62 + Math.sin(a) * r, 1.15 + Math.cos(a) * r * 1.2 - 1.6 * v * v, uz + 0.6]), 0.42, "236,250,255"); }
      break;
    }
    case "beach": sitter(out, cam, rig!, t, f >= W.beachballs - 2 ? "laugh" : "shock", [H(-1, -54, -0.4), H(1, 54, -0.4)], {}, LARRY, [W.beachballs]); break;
    case "climb": {
      const one = f < W.thenten - 3, a = sitter(out, cam, rig!, t, one ? (f >= W.onet - 2 ? "nervous" : "shock") : "shock", REST, { look: one ? 1 : 0 }, LARRY, [W.onet]);
      if (one) { const d = -1.6 * ((f - s.a) / FPS); gull(IN(a, [1.25, 1.75 + d * 0.35, -0.5]), 0, 1.0, f >= W.passed); gull(IN(a, [1.9, 2.6 + d * 0.35, -1.4]), 1, 0.9, true); gull(IN(a, [-1.9, 3.1 + d * 0.35, -2]), 2, 0.8, false); }
      break;
    }
    case "cold": {
      const sh = q(0.07 * Math.sin(t * 38), 40), a = sitter(out, cam, rig!, t, "pained", [H(-1, 22, 0.28, undefined, undefined, [-52, 0.3]), H(1, -22, 0.36, undefined, undefined, [52, 0.35])], { headTilt: sh }, COLD);
      for (let k = 0; k < 2; k++) { const u = (((f - s.a) / 22 + k * 0.5) % 1 + 1) % 1; dust(out, u * 22, 0, 22, off(cam, a, 0.22 + 0.35 * u, 1.1 + 0.1 * u, 0.35), 0.3, "240,250,255"); }
      for (let k = 0; k < 14; k++) { const u = ((f * 0.021 + k * 0.137) % 1 + 1) % 1; fxAt(out, "flake", 80, 80, (p) => { for (let j = 0; j < 3; j++) { const b = (j * Math.PI) / 3; p.stroke([[40 - 30 * Math.cos(b), 40 - 30 * Math.sin(b)], [40 + 30 * Math.cos(b), 40 + 30 * Math.sin(b)]], 10, "#ffffff"); } }, off(cam, a, -1.2 + ((k * 0.618) % 1) * 2.4 + 0.2 * Math.sin(u * 6 + k), 2.5 - 2.6 * u, (k % 3) * 0.4 - 0.3), 0.07, 0.07, { rot: u * 4 }); }
      break;
    }
    case "pilots": {
      const say = f >= W.reporting - 3;
      [[PILOT, -0.72, 1], [COPILOT, 0.72, -1]].forEach(([w, x, l], k) => add(out, cam, w as Who, IN(COCKPIT, [x as number, 0.12, 0.2]), { mode: "sit", shins: 0.75, expr: say ? (k ? "shock" : "nervous") : "shock", blink: say ? lidAt(t, 904 + k) : 0, look: (say ? l : k ? 1 : 1) as number, hands: k ? [H(-1, -46, 0.45), H(1, 46, 0.45)] : [H(-1, say ? -20 : -46, say ? -0.28 : 0.4, "radio", radio, [-56, 0.15]), H(1, 46, 0.45)] }, { near: 1.8, noBlob: true }));
      bang(out, f, W.pilots - 3, IN(COCKPIT, [0.05, 2.0, 0.4]), 0.4);
      break;
    }
    case "jet": sitter(out, cam, rig!, t, f >= W.chair4 - 2 ? "grin" : "nervous", [REST[0], waveHand(t)], { look: 1 }, COLD, [W.chair4]); break;
    case "fewer": {
      const two = f >= W.fewer - 4; sitter(out, cam, rig!, t, two ? (f >= W.balloons2 - 2 ? "grin" : "nervous") : f >= W.oneway - 2 ? "shock" : "nervous", two ? [H(-1, -60, 0.44), H(1, 50, -0.85, undefined, undefined, [56, -0.2])] : REST, { headTilt: two ? 0.06 : 0 }, LARRY, [W.oneway, W.balloons2]);
      if (two) bang(out, f, W.balloons2 - 1, off(cam, chairPos(rig!), -0.75, 1.7, 0.3), 0.45);
      break;
    }
    case "gun": {
      const pull = smooth01((f - W.pulled + 2) / 12), rot = q(-0.4 - 0.65 * smooth01((f - W.gun) / 14), 12), shot = POPS.some((x) => f >= x - 1 && f < x + 3), kick = shot ? 0.1 : 0;
      sitter(out, cam, rig!, t, shot ? "shock" : f >= W.gun - 2 ? "stern" : "smile", pull > 0.05 ? [REST[0], H(1, 60 + 22 * pull, 0.4 - 0.95 * pull + kick, `gun${rot}`, gunHeld(rot), [72, 0.05])] : REST, { look: 1 }, LARRY, [W.gun]);
      if (f < W.carefully - 5) spark(out, cam, f, W.gun - 1, off(cam, chairPos(rig!), 0.7, 1.45, 0.3), 0.35);
      POPS.forEach((x, k) => { const b = balloonAt(rig!, 41 - k); burst(out, f, x, toCam(cam, b, 1.4), 2.4, 10); dust(out, f, x, 14, toCam(cam, b, 1.5), 1.4, "255,250,235"); });
      break;
    }
    case "drop": {
      const gone = f >= W.dropped - 1;
      const a = sitter(out, cam, rig!, t, gone ? "shock" : "laugh", gone ? [H(-1, -60, 0.44), H(1, 72, 0.25)] : [REST[0], H(1, 80, -0.6 + 0.08 * Math.sin(t * 14), "gunup", gunHeld(-1.0), [68, 0])], { look: gone ? 1 : 0 }, LARRY, [W.dropped]);
      bang(out, f, W.dropped + 6, off(cam, a, -0.6, 1.75, 0.3), 0.42);
      break;
    }
    case "sink": sitter(out, cam, rig!, t, f >= W.slowly - 6 ? (f >= W.sank - 2 ? "nervous" : "stern") : "neutral", f >= W.slowly - 6 ? [H(-1, -24, -0.06, undefined, undefined, [-56, 0.36]), REST[1]] : REST, {}, LARRY, [W.sit, W.sank]); break;
    case "wires": {
      const zap = f >= W.power - 2; sitter(out, cam, rig!, t, zap || f >= W.straight + 8 ? "shock" : "nervous", zap ? [H(-1, -56, -0.5), H(1, 56, -0.5)] : REST, { headTilt: zap ? q(0.06 * Math.sin(t * 40), 30) : 0 }, LARRY, [W.power]);
      for (const [x, y, d] of [[-1.5, WIRE_Y - 0.2, 0], [1.2, WIRE_Y - 0.1, 5], [8.5, WIRE_Y - 0.7, 9]]) { const g = f - W.power - d; if (g >= -2 && g < 16) { const k = Math.floor((f + d) / 2) % 4; fxAt(out, `zap${k}`, 600, 600, (p) => fxZap(p, k), IN(STREET, [x, y, 0.8]), 2.2 * (1 - 0.04 * Math.max(0, g))); } }
      break;
    }
    case "living": {
      const dk = f >= W.dark - 2;
      [[FOLK[1], -0.75], [FOLK[4], 0.7]].forEach(([w, x], k) => add(out, cam, w as Who, IN(LIVING, [x as number, 0.06, -0.92]), { mode: "sit", shins: 0.75, expr: dk ? "shock" : k ? "grin" : "laugh", blink: dk ? 0 : lidAt(t, 1301 + k), look: 0, hands: dk ? undefined : [H(-1, -40, 0.5), H(1, 40, 0.5)] }, { near: 2 }));
      if (dk) bang(out, f, W.dark, IN(LIVING, [-0.02, 1.95, -0.7]), 0.5, true);
      break;
    }
    case "police": {
      const two = f >= W.thepolice - 4, g = 2.0 * (1 - smooth01((f - s.a + 6) / (W.down2 - s.a + 12))), landed = f >= W.down2 + 4;
      const at = IN(STREET, [two ? 0.1 : 0, 0.55 * g, 0.42]);
      if (!landed) add(out, cam, LARRY, at, { mode: "stand", expr: "nervous", blink: lidAt(t, 900), look: 0, hands: [H(1, 8, -0.95 + 0.12 * Math.sin(t * 12), undefined, undefined, [40, -0.3]), H(-1, -6, -0.95 - 0.12 * Math.sin(t * 12), undefined, undefined, [-40, -0.3])] }, { near: 2, noBlob: g > 0.3 });
      else man(out, cam, LARRY, at, t, two ? (f >= W.waiting - 2 ? "nervous" : "shock") : f >= W.scratch - 3 ? "laugh" : "relief", { look: two ? (f >= W.waiting - 2 ? 1 : 0) : 0, hands: two ? [H(1, 48, -0.75), H(-1, -48, -0.75)] : f >= W.scratch - 3 ? [H(1, 54, -0.5), H(-1, -54, -0.5)] : undefined }, [W.scratch, W.thepolice, W.waiting]);
      if (landed && !two) spark(out, cam, f, W.scratch - 1, IN(STREET, [0.6, 1.9, 0.8]), 0.35);
      for (const k of [0, 1]) man(out, cam, COP(k), IN(STREET, k ? [-0.95, 0, 0.1] : [1.2, 0, 0.1]), t, "stern", { look: k ? 1 : -1, hands: [H(1, 40, 0.62, undefined, undefined, [62, 0.35]), H(-1, -40, 0.62, undefined, undefined, [-62, 0.35])] });
      bang(out, f, W.waiting - 2, IN(STREET, [0.1, 2.3, 0.6]), 0.4);
      break;
    }
    case "law": {
      const two = f >= W.theyjust - 4, flip = Math.floor(f / 7) % 3, what = f >= W.which - 2;
      man(out, cam, OFFICIAL, IN(OFFICE, [-0.42, 0, -1.2]), t, two ? (what ? "nervous" : "neutral") : f >= W.knew - 2 ? "stern" : "neutral", { look: two ? (what ? 0 : -0.5) : 0, hands: two ? (what ? [H(1, 24, -0.75, undefined, undefined, [60, -0.25]), H(-1, -30, 0.3)] : [H(1, 12, 0.22, `bk${flip}`, openBook(["#8c3b4a", "#2f5f6a", "#b8862e"][flip]), [54, 0.35]), H(-1, -30, 0.3)]) : [H(1, f >= W.broken - 2 ? 60 : 46, f >= W.broken - 2 ? -0.62 + 0.1 * Math.sin(t * 16) : 0.3), H(-1, -46, 0.4)] }, [W.knew, W.which]);
      man(out, cam, AIDE, IN(OFFICE, [0.55, 0, -1.35]), t, two ? "shock" : "neutral", { look: -1, hands: [H(1, 34, 0.18, "bkA", openBook("#34507a"), [56, 0.3])] }, [W.theyjust]);
      if (two) bang(out, f, W.which - 2, IN(OFFICE, [-0.28, 2.15, -0.9]), 0.45, true);
      break;
    }
    case "fine": {
      const g = smooth01((f - W.fifteen + 2) / 14);
      man(out, cam, OFFICIAL, IN(OFFICE, [-0.35, 0, -1.2]), t, f >= W.dollars - 2 ? "grin" : "stern", { look: 1, hands: [H(1, 60, 0.12)] }, [W.dollars]);
      man(out, cam, LARRY, IN(OFFICE, [0.98, 0, 0.1]), t, f >= W.fined - 2 ? (f >= W.dollars - 2 ? "pained" : "shock") : "nervous", { look: -1, hands: [H(-1, -56 - 12 * g, 0.12)] }, [W.fined, W.dollars]);
      if (f >= W.fined) fxAt(out, "notes", 400, 300, fxNotes, off(cam, IN(OFFICE, [0.75 - 0.62 * g, 0, -0.2 - 0.3 * g]), 0, 1.12 + 0.12 * Math.sin(Math.PI * g), 0.2), 0.46, 0.35);
      bang(out, f, W.fined - 2, IN(OFFICE, [0.9, 2.2, 0.2]), 0.4);
      break;
    }
    case "museum": {
      [[-1.5, 2.6, 1], [-2.1, -2.2, 1], [2.15, -1.6, -1], [1.35, -3.0, -1], [-0.95, -3.6, 1]].forEach(([x, z, l], k) => man(out, cam, FOLK[(k * 3 + 1) % 8], IN(MUSEUM, [x, 0, z]), t, k % 2 ? "grin" : "shock", { look: l, hands: k === 0 ? [H(1, 54, -0.45)] : undefined }));
      for (let k = 0; k < 3; k++) spark(out, cam, f, W.smithsonian - 2 + 5 * k, IN(MUSEUM, [-0.6 + 0.6 * k, 1.6 + 0.4 * (k % 2), 0.5]), 0.5);
      break;
    }
    case "press": {
      const cu = f >= W.he2 - 4, on = Math.floor(f / 11) % 4 === 0;
      man(out, cam, LARRY, IN(YARD, [0, 0, 0]), t, cu ? (f >= W.around - 3 ? "grin" : f >= W.cant - 2 ? "smile" : "neutral") : "smile", { look: 0, hands: cu && f >= W.cant - 2 ? [H(1, 58, 0.02), H(-1, -58, 0.02)] : undefined }, [W.cant, W.around]);
      man(out, cam, NEWS, IN(YARD, [-0.98, 0, 0.35]), t, "neutral", { look: 1, hands: [H(1, 62, -0.12, "micR", micHeld("#e2604a", 0.7))] }); man(out, cam, NEWS2, IN(YARD, [1.0, 0, 0.3]), t, cu ? "shock" : "grin", { look: -1, hands: [H(-1, -62, -0.08, "micB", micHeld("#3a7ac0", -0.7))] });
      if (!cu) { man(out, cam, SNAP, IN(YARD, [1.75, 0, -0.5]), t, "grin", { look: -1, hands: [H(1, 14, -0.42, `cam${on}`, flashCam(on), [58, 0.1])] }); man(out, cam, FOLK[5], IN(YARD, [-1.75, 0, -0.6]), t, "shock", { look: 1 }); }
      break;
    }
    case "ending": {
      const b = f >= W.because ? 2 : 1, bite = f >= W.strange - 4 && f < W.because, a = sitter(out, cam, rig!, t, f >= W.exactly - 4 ? "laugh" : bite ? "lick" : "grin", [f >= W.exactly - 4 ? waveHand(t, -1) : REST[0], H(1, bite ? 30 : 50, bite ? -0.3 : 0.0, `sand${b}`, sandwich(b), [64, 0.2])], {}, LARRY, [W.strange, W.because, W.exactly]);
      gull(IN(a, [1.7, 1.2 + 0.1 * Math.sin(t * 3), -0.8]), 1, 0.95, false);
      break;
    }
  }
  void D0; void clamp01;
  return out;
};
