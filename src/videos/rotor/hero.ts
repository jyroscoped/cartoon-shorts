// The heroes of "Can a Chimney Sail a Ship?": our own cartoon schooner (a dark hull with a red boot-top and a white
// sheer line, a planked deck, a white wheelhouse aft, three masts with cream gaff sails that drop and come back) that
// grows two tall striped spinning towers out of its deck; the 2018 tanker (a long navy hull, white superstructure aft,
// two 30 m white towers); and a far-off city skyline over the sea, seen only in the Atlantic shot. Posed every frame
// from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { SEA, CITY_Z, D0, SHIP_L, BEAM, DECK, ROT_X, ROT_R, ROT_H, MAST_H, TANK_L, TANK_B, TDECK, TROT_X, TROT_R, TROT_H, PropPose } from "./story";

const iron = () => lam("ironHero", () => ({ color: "#3a3e48" }));
const hullDark = () => lam("hullDark", () => ({ color: "#2e3440" }));
const hullRed = () => lam("hullRed", () => ({ color: "#c8382e" }));
const white = () => lam("hullWhite", () => ({ color: "#eef0ee" }));
const deckWood = () => lam("deckWood", () => ({ map: rep(planksHD(), 0.25, 0.25), color: "#d8a868" }));
const brown = () => lam("heroBrown", () => ({ color: "#7a4a2a" }));
const glass = () => lam("heroGlass", () => ({ color: "#3a5a7a" }));
const sailMat = () => lam("sailCream", () => ({ color: "#f6ecd4", emissive: "#6e6250", side: THREE.DoubleSide }));
const navy = () => lam("tankNavy", () => ({ color: "#24344e" }));
const tankDeck = () => lam("tankDeck", () => ({ color: "#5e8a5a" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

/** red and cream vertical stripes, so the spin reads */
let stripeTex: THREE.CanvasTexture | null = null;
const stripes = () => {
  if (stripeTex) return stripeTex;
  const c = document.createElement("canvas"); c.width = 256; c.height = 64;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#d6323a" : "#f4f1ea"; g.fillRect(i * 32, 0, 32, 64); }
  stripeTex = new THREE.CanvasTexture(c); stripeTex.colorSpace = THREE.SRGBColorSpace; stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping;
  return stripeTex;
};
const rotorMat = () => lam("rotorStripe", () => ({ map: stripes() }));
/** white with faint panels and blue bands near the top (the tanker's towers) */
let bandTex: THREE.CanvasTexture | null = null;
const bands = () => {
  if (bandTex) return bandTex;
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f2f2ee"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#dcdcd4" : "#f2f2ee"; g.fillRect(i * 32, 0, 32, 256); }
  g.fillStyle = "#2f6a9a"; g.fillRect(0, 20, 256, 22); g.fillRect(0, 56, 256, 10);
  g.fillStyle = "#c4c4bc"; for (let y = 84; y < 256; y += 26) g.fillRect(0, y, 256, 2);
  for (let x = 16; x < 256; x += 64) g.fillRect(x, 80, 2, 176);
  bandTex = new THREE.CanvasTexture(c); bandTex.colorSpace = THREE.SRGBColorSpace;
  return bandTex;
};
const tRotorMat = () => lam("tRotorBand", () => ({ map: bands() }));

/** a plan outline (top view): pointed bow at -L/2, rounded stern at +L/2, beam B */
const plan = (L: number, B: number, bluff = 0.5) => {
  const s = new THREE.Shape(), h = L / 2, w = B / 2;
  s.moveTo(-h, 0);
  s.bezierCurveTo(-h + L * 0.18 * bluff * 2, w * 0.95, -h + L * 0.3, w, -h + L * 0.4, w);
  s.lineTo(h - B * 0.6, w);
  s.quadraticCurveTo(h, w, h, 0);
  s.quadraticCurveTo(h, -w, h - B * 0.6, -w);
  s.lineTo(-h + L * 0.4, -w);
  s.bezierCurveTo(-h + L * 0.3, -w, -h + L * 0.18 * bluff * 2, -w * 0.95, -h, 0);
  return s;
};
/** extrude a plan outline into a slab from y0 to y1 (a zero-size bevel: r175 builds no caps without one) */
const slab = (sh: THREE.Shape, y0: number, y1: number, k = 1) =>
  new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01, curveSegments: 24 })
    .rotateX(-Math.PI / 2).scale(k, 1, k).translate(0, y0, 0);

/** a striped tower: a group at the deck whose y-scale is the rise and y-rotation the spin */
const makeTower = (r: number, h: number, mat: THREE.Material, plateK = 1.5) => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.CylinderGeometry(r, r, h, 40, 1, true).translate(0, h / 2, 0), mat);
  b.add(new THREE.CylinderGeometry(r * plateK, r * plateK, 0.25, 40).translate(0, h + 0.12, 0), white());
  b.add(new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.1, 40).translate(0, h - 0.02, 0), white());
  b.build(g, true);
  shadowAll(g);
  return g;
};

/** the schooner: bow toward local -x, waterline at y 0, deck at DECK */
const makeShip = () => {
  const g = new THREE.Group(), b = new Batch(), sh = plan(SHIP_L, BEAM);
  b.add(slab(sh, -1.6, DECK - 0.35), hullDark());
  b.add(slab(sh, -0.25, 0.35, 1.012), hullRed());
  b.add(slab(sh, DECK - 0.35, DECK + 0.55, 1.0), white());
  b.add(slab(plan(SHIP_L - 1.0, BEAM - 0.8), DECK - 0.1, DECK + 0.02), deckWood());
  // a cap rail on the bulwark
  b.add(slab(sh, DECK + 0.55, DECK + 0.68, 1.01), brown());
  // the wheelhouse aft and a small deckhouse forward
  b.add(new THREE.BoxGeometry(5.2, 2.6, 4.6).translate(14, DECK + 1.3, 0), white());
  b.add(new THREE.BoxGeometry(5.8, 0.25, 5.2).translate(14, DECK + 2.72, 0), brown());
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(3.8, 0.9, 0.06).translate(14, DECK + 1.75, s * 2.32), glass());
  b.add(new THREE.BoxGeometry(0.06, 0.9, 3.6).translate(11.38, DECK + 1.75, 0), glass());
  b.add(new THREE.BoxGeometry(3.6, 1.3, 3.0).translate(-15, DECK + 0.65, 0), white());
  b.add(new THREE.BoxGeometry(4.0, 0.2, 3.4).translate(-15, DECK + 1.36, 0), brown());
  // bowsprit and a little hatch amidships
  b.add(new THREE.CylinderGeometry(0.18, 0.26, 8, 10).rotateZ(Math.PI / 2 - 0.18).translate(-SHIP_L / 2 - 2.6, DECK + 1.4, 0), brown());
  b.add(new THREE.BoxGeometry(2.4, 0.5, 2.0).translate(-3, DECK + 0.25, 0), brown());
  // portholes along the hull
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12).rotateX(Math.PI / 2).translate(-12 + 3 * i, 1.3, s * (BEAM / 2 + 0.02)), lam("porthole", () => ({ color: "#e8c45a" })));
  // lifebuoys on the bulwark
  for (const x of [-7, 7]) for (const s of [-1, 1]) {
    const k = new THREE.TorusGeometry(0.42, 0.12, 8, 20);
    b.add(k.clone().translate(x, DECK + 0.15, s * (BEAM / 2 + 0.06)), lam("buoyRed", () => ({ color: "#d6323a" })));
  }
  b.build(g, true);
  // standing rigging: forestay to the bowsprit, a backstay, stays between the mast heads (thin lines)
  const rig = new Batch(), rope = lam("rope", () => ({ color: "#4a3a2a" }));
  const line = (a: THREE.Vector3, c: THREE.Vector3) => { const d = c.clone().sub(a), L = d.length(); rig.add(new THREE.CylinderGeometry(0.04, 0.04, L, 5).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z), rope); };
  const top = (x: number) => new THREE.Vector3(x, DECK + MAST_H - 0.5, 0);
  line(new THREE.Vector3(-SHIP_L / 2 - 6, DECK + 2.2, 0), top(-12)); line(top(-12), top(-1.5)); line(top(-1.5), top(9)); line(top(9), new THREE.Vector3(SHIP_L / 2 - 1, DECK + 0.7, 0));
  for (const mx of [-12, -1.5, 9]) for (const s of [-1, 1]) line(new THREE.Vector3(mx + 0.8, DECK + 0.6, s * (BEAM / 2 - 0.1)), top(mx));
  const rigging = new THREE.Group(); rig.build(rigging, false); g.add(rigging);
  // masts with gaff sails (three, as the schooner had), each a group scaled from the deck
  const masts: THREE.Group[] = [], sails: THREE.Group[] = [];
  for (const mx of [-12, -1.5, 9]) {
    const m = new THREE.Group(), mb = new Batch();
    mb.add(new THREE.CylinderGeometry(0.16, 0.28, MAST_H, 10).translate(0, MAST_H / 2, 0), brown());
    mb.add(new THREE.CylinderGeometry(0.1, 0.1, 9.5, 8).rotateZ(Math.PI / 2).translate(4.6, 2.4, 0), brown());
    mb.build(m, true); m.position.set(mx, DECK, 0); g.add(m); masts.push(m);
    const s = new THREE.Group(), sg = new THREE.Shape();
    sg.moveTo(0.3, 0); sg.lineTo(9.2, 0); sg.lineTo(7.6, MAST_H - 6.5); sg.lineTo(0.3, MAST_H - 4.4); sg.lineTo(0.3, 0);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sg), sailMat());
    sail.position.y = 2.5; s.add(sail);
    const jib = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-7.5, 0), new THREE.Vector2(0, MAST_H - 5)])), sailMat());
    jib.position.set(-0.4, 2.6, 0.05); jib.visible = mx < -10; s.add(jib);
    s.position.set(mx, DECK, 0); shadowAll(s); g.add(s); sails.push(s);
  }
  const towers = ROT_X.map((x) => { const t = makeTower(ROT_R, ROT_H, rotorMat()); t.position.set(x, DECK, 0); g.add(t); return t; });
  // round motor housings at the towers' feet
  const hb = new Batch();
  for (const x of ROT_X) hb.add(new THREE.CylinderGeometry(ROT_R * 1.35, ROT_R * 1.45, 0.9, 32).translate(x, DECK + 0.45, 0), lam("motorHouse", () => ({ color: "#4a6a8a" })));
  const houses = new THREE.Group(); hb.build(houses, true); g.add(houses);
  // a foam collar round the hull at sea
  const foam = new THREE.Mesh(new THREE.ShapeGeometry(plan(SHIP_L + 3, BEAM + 2.4), 24).rotateX(-Math.PI / 2).translate(0, 0.06, 0), lam("foam", () => ({ color: "#f4f8fa" })));
  g.add(foam);
  shadowAll(g); foam.castShadow = false;
  return { g, masts, sails, towers, houses, foam, rigging };
};

/** the tanker: bow toward local -x, waterline y 0, deck at TDECK */
const makeTanker = () => {
  const g = new THREE.Group(), b = new Batch(), sh = plan(TANK_L, TANK_B, 0.35);
  b.add(slab(sh, -4, TDECK), navy());
  b.add(slab(sh, -0.4, 0.8, 1.006), hullRed());
  b.add(slab(plan(TANK_L - 1, TANK_B - 0.6, 0.35), TDECK - 0.1, TDECK + 0.05), tankDeck());
  // the white superstructure aft, a funnel, bridge wings
  b.add(new THREE.BoxGeometry(12, 13, 14).translate(TANK_L / 2 - 10, TDECK + 6.5, 0), white());
  b.add(new THREE.BoxGeometry(4, 1.2, 22).translate(TANK_L / 2 - 14, TDECK + 12.4, 0), white());
  for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(0.1, 0.9, 12).translate(TANK_L / 2 - 16.05, TDECK + 3 + 2.6 * i, 0), glass());
  b.add(new THREE.BoxGeometry(4, 6, 4.4).translate(TANK_L / 2 - 6, TDECK + 15, 0), lam("funnel", () => ({ color: "#c8573a" })));
  b.add(new THREE.BoxGeometry(4.1, 1.0, 4.5).translate(TANK_L / 2 - 6, TDECK + 17.6, 0), iron());
  // pipes and a catwalk along the deck
  for (const z of [-2.5, 0, 2.5]) b.add(new THREE.CylinderGeometry(0.35, 0.35, TANK_L * 0.62, 10).rotateZ(Math.PI / 2).translate(-6, TDECK + 0.6, z), lam("pipeGreen", () => ({ color: "#4a7a5a" })));
  for (let x = -TANK_L / 2 + 10; x < TANK_L / 2 - 18; x += 3) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6).translate(x, TDECK + 0.55, s * (TANK_B / 2 - 0.5)), lam("rail", () => ({ color: "#e8e8e0" })));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(TANK_L - 28, 0.08, 0.08).translate(-4, TDECK + 1.1, s * (TANK_B / 2 - 0.5)), lam("rail", () => ({ color: "#e8e8e0" })));
  b.add(new THREE.BoxGeometry(5, 3, 6).translate(-TANK_L / 2 + 6, TDECK + 1.5, 0), white());
  b.build(g, true);
  const towers = TROT_X.map((x) => { const t = makeTower(TROT_R, TROT_H, tRotorMat(), 1.4); t.position.set(x, TDECK, 0); g.add(t); return t; });
  const foam = new THREE.Mesh(new THREE.ShapeGeometry(plan(TANK_L + 6, TANK_B + 4, 0.35), 24).rotateX(-Math.PI / 2).translate(0, 0.06, 0), lam("foam", () => ({ color: "#f4f8fa" })));
  g.add(foam);
  shadowAll(g); foam.castShadow = false;
  return { g, towers };
};

/** a far skyline across the sea: tall stepped blocks with a spire or two (our own, no landmark copies) */
const makeCity = () => {
  const g = new THREE.Group(), b = new Batch();
  const cols = ["#a8bcd4", "#b4c4d8", "#9cb0cc", "#bcc8da", "#a4b6d0"];
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 34; i++) {
    const x = -140 + 280 * rnd(), z = 30 * rnd(), w = 10 + 14 * rnd(), d = 10 + 10 * rnd();
    const h = 25 + 110 * rnd() * (1 - Math.abs(x) / 200);
    const m = lam("city" + (i % 5), () => ({ color: cols[i % 5] }));
    b.add(new THREE.BoxGeometry(w, h, d).translate(x, h / 2, z), m);
    if (h > 70) { b.add(new THREE.BoxGeometry(w * 0.6, h * 0.18, d * 0.6).translate(x, h + h * 0.09, z), m); b.add(new THREE.ConeGeometry(w * 0.12, h * 0.25, 8).translate(x, h * 1.18 + h * 0.125, z), m); }
  }
  b.add(new THREE.BoxGeometry(320, 3, 50).translate(0, 1.5, 15), lam("cityShore", () => ({ color: "#6a7a6a" })));
  b.build(g, false);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private ship = makeShip();
  private tank = makeTanker();
  private city = makeCity();
  constructor() {
    this.group.add(this.ship.g, this.tank.g, this.city);
    this.city.position.set(SEA[0], D0, SEA[2] + CITY_Z);
  }
  update(_id: number, p: PropPose) {
    const s = p.ship, S = this.ship;
    S.g.visible = !!s;
    if (s) {
      S.g.position.set(s.at[0], s.at[1], s.at[2]);
      S.g.rotation.set(s.roll, s.yaw, s.pitch, "YXZ");
      const sail = Math.max(0, Math.min(1, s.sails * 1.6 - 0.6)), mast = Math.max(0, Math.min(1, s.sails * 2.5));
      S.sails.forEach((g) => { g.visible = sail > 0.01; g.scale.set(1, Math.max(0.01, sail), 1); });
      S.masts.forEach((g) => { g.visible = mast > 0.01; g.scale.set(1, Math.max(0.01, mast), 1); });
      S.rigging.visible = mast > 0.98;
      S.towers.forEach((g, k) => { g.visible = s.rise > 0.01; g.scale.set(1, Math.max(0.01, s.rise), 1); g.rotation.y = s.spin + k * 1.3; });
      S.houses.visible = s.rise > 0.01 || s.sails < 0.5;
      S.foam.visible = p.id >= 7 && p.id <= 17;
    }
    const t = p.tank, T = this.tank;
    T.g.visible = !!t;
    if (t) {
      T.g.position.set(t.at[0], t.at[1], t.at[2]);
      T.g.rotation.set(0.01 * Math.sin(p.t * 0.7), t.yaw, 0.005 * Math.sin(p.t * 0.5), "YXZ");
      T.towers.forEach((g, k) => { g.visible = t.rise > 0.01; g.scale.set(1, Math.max(0.01, t.rise), 1); g.rotation.y = t.spin + k; });
    }
    this.city.visible = p.id === 9;
  }
}
