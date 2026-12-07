// The heroes of "Albert Didn't Brake": our own storybook Tower Bridge leaves (the two bascules, hinged at the towers),
// the number 78 double-decker (red, a cream band, an open cab on the off side, an open rear platform, painted
// passengers in the windows, a "78" blind), a tall ship, two 1950s cars, the barrier arms and the warning bell. Posed
// every frame from story.ts propPose: the leaves lift, the bus climbs the rising north leaf, jumps and slams down on
// the flat south leaf, sagging on its broken springs.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex, rep, planksHD } from "../../engine/paint";
import { D0, HALF, DECK, ROAD_W, LANE, GATE_Z, HUT, BUS_HALF, PropPose } from "./story";

const TAU = Math.PI * 2;
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) { m.castShadow = true; m.receiveShadow = true; } });
const steel = () => lam("leafSteel", () => ({ color: "#7f9fb8" }));
const steelD = () => lam("leafSteelD", () => ({ color: "#5c7a92" }));
const asphalt = () => lam("leafRoad", () => ({ map: rep(roadTex(), 1, 2), color: "#ffffff" }));
const pave = () => lam("leafPave", () => ({ color: "#bdb6a8" }));
const black = () => lam("heroBlack", () => ({ color: "#24242c" }));
const chrome = () => lam("heroChrome", () => ({ color: "#d8dde4" }));

// ---------------- textures ----------------
/** the road on a leaf: grey setts-and-asphalt with a dashed white centre line and a kerb shadow */
export const roadTex = () => ctex("leafRoadTex", 256, 512, (g, r) => {
  g.fillStyle = "#6a6a72"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 256, r() * 512, 3 + r() * 8, 2 + r() * 4); }
  g.fillStyle = "#ecebe2"; for (let y = 0; y < 512; y += 128) g.fillRect(124, y + 20, 8, 70);
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 0, 10, 512); g.fillRect(246, 0, 10, 512);
});
/** a row of bus windows with passengers: heads and shoulders in hats and hair, behind pale glass (1024 x 256) */
const winTex = (key: string, n: number, seed: number) => ctex("busWin" + key, 1024, 256, (g, r) => {
  g.fillStyle = "#e9ddb8"; g.fillRect(0, 0, 1024, 256);
  const w = 1024 / n;
  const hair = ["#3a2a20", "#7a5a3a", "#c9a46a", "#2b2730", "#8a8a8a", "#e8e4dc"], coat = ["#3a4a6a", "#6a3a3a", "#4a5a3a", "#5a4a6a", "#7a6a4a", "#2b2f3a"], skin = ["#f2c8a0", "#e8b890", "#c99067", "#f5d0b0"];
  for (let i = 0; i < n; i++) {
    const x0 = i * w + 10, x1 = (i + 1) * w - 10;
    const gr = g.createLinearGradient(0, 20, 0, 236); gr.addColorStop(0, "#bcd6e4"); gr.addColorStop(1, "#8fb0c4");
    g.fillStyle = gr; g.fillRect(x0, 20, x1 - x0, 216);
    // a passenger or two per window (some empty)
    for (let k = 0; k < 2; k++) {
      if (r() < 0.25) continue;
      const cx = x0 + (x1 - x0) * (0.3 + 0.4 * k) + (r() - 0.5) * 20, cy = 150 + r() * 20, s = 34 + r() * 6;
      g.fillStyle = coat[Math.floor(r() * coat.length)]; g.beginPath(); g.ellipse(cx, cy + 90, s * 1.5, 70, 0, 0, TAU); g.fill();
      g.fillStyle = skin[Math.floor(r() * skin.length)]; g.beginPath(); g.ellipse(cx, cy, s * 0.82, s, 0, 0, TAU); g.fill();
      const hc = hair[Math.floor(r() * hair.length)];
      g.fillStyle = hc;
      if (r() < 0.4) { g.fillRect(cx - s * 1.0, cy - s * 0.95, s * 2.0, s * 0.3); g.beginPath(); g.ellipse(cx, cy - s * 0.95, s * 0.75, s * 0.55, 0, Math.PI, TAU); g.fill(); }
      else { g.beginPath(); g.ellipse(cx, cy - s * 0.35, s * 0.86, s * 0.75, 0, Math.PI, TAU); g.fill(); }
      g.fillStyle = "#1d1b22"; g.beginPath(); g.arc(cx - s * 0.28, cy, 4, 0, TAU); g.arc(cx + s * 0.28, cy, 4, 0, TAU); g.fill();
    }
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 + 40, 30); g.lineTo(x0 + 10, 90); g.fill();
  }
});
/** the destination blind over the cab: "78" in white on black, cream surround (256 x 128) */
const blindTex = () => ctex("busBlind", 256, 128, (g) => {
  g.fillStyle = "#e9ddb8"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#1a1a1e"; g.fillRect(14, 14, 228, 100);
  g.fillStyle = "#f4f1e6"; g.font = "bold 84px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("78", 128, 68);
});
/** the radiator grille and headlamps (256 x 128) */
const grilleTex = () => ctex("busGrille", 256, 128, (g) => {
  g.fillStyle = "#b8202a"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#c9ced6"; g.fillRect(78, 10, 100, 108);
  g.fillStyle = "#3a3e48"; for (let x = 84; x < 172; x += 10) g.fillRect(x, 16, 5, 96);
  for (const x of [34, 222]) { g.fillStyle = "#e8e4dc"; g.beginPath(); g.arc(x, 64, 22, 0, TAU); g.fill(); g.fillStyle = "#fff6d0"; g.beginPath(); g.arc(x, 64, 15, 0, TAU); g.fill(); }
});
/** red bus paint with a faint panel seam every 1.2 m */
const busRed = () => lam("busRed", () => ({ color: "#c8262e" }));
const busCream = () => lam("busCream", () => ({ color: "#efe3c2" }));

// ---------------- the leaves ----------------
/** one bascule: hinge at the local origin, the leaf running along +z for HALF m; road on top, steel girders under it */
const makeLeaf = () => {
  const g = new THREE.Group(), b = new Batch(), hw = ROAD_W / 2, fw = 1.6;
  b.add(new THREE.BoxGeometry(ROAD_W, 0.14, HALF).translate(0, -0.07, HALF / 2), asphalt());
  for (const s of [-1, 1]) {
    // footways, kerbs, railings
    b.add(new THREE.BoxGeometry(fw, 0.18, HALF).translate(s * (hw + fw / 2), -0.04, HALF / 2), pave());
    b.add(new THREE.BoxGeometry(0.2, 0.2, HALF).translate(s * (hw + 0.1), 0.0, HALF / 2), lam("kerb", () => ({ color: "#d6d0c4" })));
    const x = s * (hw + fw);
    b.add(new THREE.BoxGeometry(0.1, 0.1, HALF).translate(x, 1.1, HALF / 2), steelD());
    b.add(new THREE.BoxGeometry(0.08, 0.08, HALF).translate(x, 0.55, HALF / 2), steelD());
    for (let z = 0.3; z < HALF; z += 1.4) b.add(new THREE.BoxGeometry(0.08, 1.1, 0.08).translate(x, 0.55, z), steelD());
    // the main girders under the deck, painted
    b.add(new THREE.BoxGeometry(0.5, 1.6, HALF).translate(s * (hw + 0.4), -0.95, HALF / 2), steel());
    b.add(new THREE.BoxGeometry(0.5, 1.6, HALF).translate(s * (hw - 2.2), -0.95, HALF / 2), steel());
  }
  // cross girders and the counterweight arm behind the hinge (inside the tower pier)
  for (let z = 1; z < HALF; z += 2) b.add(new THREE.BoxGeometry(ROAD_W + 2 * fw, 0.5, 0.35).translate(0, -1.4, z), steelD());
  b.add(new THREE.BoxGeometry(ROAD_W + 2 * fw, 0.2, 0.3).translate(0, -0.1, HALF - 0.15), steelD());
  b.add(new THREE.BoxGeometry(ROAD_W, 3.0, 4.0).translate(0, -1.6, -2.4), lam("counterweight", () => ({ color: "#4a4e5a" })));
  b.build(g, false);
  shadowAll(g);
  return g;
};

// ---------------- the bus ----------------
/** the number 78: forward = +z, the cab on the -x (off) side, the open platform at the back on +x. Origin = the road
 *  under the middle of the bus. body = everything that rides on the springs (sags after the landing) */
const makeBus = () => {
  const g = new THREE.Group(), body = new THREE.Group(), b = new Batch(), L = 2 * BUS_HALF, W = 2.5, z0 = -BUS_HALF, z1 = BUS_HALF;
  const red = busRed(), cream = busCream();
  // lower deck (with a wheel-arch skirt), the cream band, upper deck, the rounded roof
  b.add(new THREE.BoxGeometry(W, 1.95, L - 1.4).translate(0, 0.35 + 0.975, -0.7), red);      // saloon, behind the cab / bonnet
  b.add(new THREE.BoxGeometry(W, 0.28, L).translate(0, 2.42, 0), cream);                     // between-decks band
  b.add(new THREE.BoxGeometry(W, 1.75, L).translate(0, 2.56 + 0.875, 0), red);               // upper deck
  b.add(new THREE.CylinderGeometry(W / 2, W / 2, L, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).scale(1, 0.32, 1).translate(0, 4.3, 0), red);
  b.add(new THREE.BoxGeometry(W * 0.98, 0.08, L * 0.98).translate(0, 4.32, 0), lam("busRoof", () => ({ color: "#b0222a" })));
  // the front: bonnet and radiator on the near side of the cab, the cab itself on the off side (open, Albert sits in it)
  b.add(new THREE.BoxGeometry(1.25, 1.1, 1.4).translate(0.62, 0.35 + 0.55, z1 - 0.7), red);  // bonnet
  b.add(new THREE.BoxGeometry(W, 0.35, 1.4).translate(0, 0.52, z1 - 0.7), red);             // valance under the cab
  b.add(new THREE.PlaneGeometry(1.25, 0.62).translate(0.62, 0.95, z1 + 0.002), lam("busGrille", () => ({ map: grilleTex() })));
  // the cab: a floor, a back wall, a roof (the upper deck overhang), a windscreen frame and a dark interior
  b.add(new THREE.BoxGeometry(1.2, 0.08, 1.4).translate(-0.62, 0.7, z1 - 0.7), lam("cabFloor", () => ({ color: "#3a3440" })));
  b.add(new THREE.BoxGeometry(1.2, 1.65, 0.08).translate(-0.62, 0.7 + 0.82, z1 - 1.38), lam("cabBack", () => ({ color: "#5a3a3a" })));
  for (const x of [-W / 2 + 0.04, -0.05]) b.add(new THREE.BoxGeometry(0.08, 1.7, 0.08).translate(x, 0.7 + 0.85, z1 - 0.04), red);
  b.add(new THREE.BoxGeometry(1.2, 0.12, 0.1).translate(-0.62, 1.4, z1 - 0.04), red);          // windscreen bottom rail
  b.add(new THREE.BoxGeometry(0.08, 0.5, 1.3).translate(-W / 2 + 0.04, 1.0, z1 - 0.7), red);   // cab side door (half height)
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20).rotateX(-1.0).translate(-0.62, 1.32, z1 - 0.45), black());  // steering wheel
  // the upper deck front windows, the blind
  b.add(new THREE.PlaneGeometry(W - 0.3, 1.0).translate(0, 3.45, z1 + 0.002), lam("busWinFront", () => ({ map: winTex("front", 2, 7) })));
  b.add(new THREE.PlaneGeometry(0.9, 0.45).translate(0, 2.0, z1 - 1.38 + 0.0) , lam("busBlindM", () => ({ map: blindTex() })));
  b.add(new THREE.BoxGeometry(1.0, 0.5, 0.06).translate(0.0, 2.15, z1 + 0.02), cream);
  b.add(new THREE.PlaneGeometry(0.9, 0.42).translate(0.0, 2.15, z1 + 0.055), lam("busBlindM", () => ({ map: blindTex() })));
  // side windows (both decks, both sides) with passengers; the open rear platform on the near side with its pole
  const winL = lam("busWinLow", () => ({ map: winTex("low", 5, 3) })), winU = lam("busWinUp", () => ({ map: winTex("up", 6, 11) }));
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + 0.004), ry = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    const lo = new THREE.PlaneGeometry(L - 2.8, 0.85).rotateY(ry).translate(x, 1.75, -0.45);
    const up = new THREE.PlaneGeometry(L - 0.6, 0.85).rotateY(ry).translate(x, 3.45, 0);
    b.add(lo, winL); b.add(up, winU);
  }
  // rear: the open platform cut-out (a dark recess) and a chrome pole, the back window
  b.add(new THREE.BoxGeometry(1.1, 1.9, 0.9).translate(0.7, 0.35 + 0.95, z0 + 0.42), lam("platform", () => ({ color: "#3a3036" })));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 8).translate(W / 2 - 0.08, 1.3, z0 + 0.05), chrome());
  b.add(new THREE.PlaneGeometry(1.4, 0.8).rotateY(Math.PI).translate(-0.4, 3.45, z0 - 0.003), lam("busWinUp", () => ({ map: winTex("up", 6, 11) })));
  // mudguards, a dark under-skirt
  b.add(new THREE.BoxGeometry(W - 0.1, 0.25, L - 0.2).translate(0, 0.3, 0), lam("busUnder", () => ({ color: "#2a2228" })));
  b.build(body, false);
  // wheels (unsprung): front pair under the cab, dual rear pair
  const wheels: THREE.Group[] = [];
  const wgeo = new THREE.CylinderGeometry(0.52, 0.52, 0.32, 20).rotateZ(Math.PI / 2), hub = new THREE.CylinderGeometry(0.22, 0.22, 0.34, 12).rotateZ(Math.PI / 2);
  for (const [z, dual] of [[z1 - 1.1, false], [z0 + 2.0, true]] as const) for (const s of [-1, 1]) {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(wgeo, black()));
    const h = new THREE.Mesh(hub, lam("busHub", () => ({ color: "#b8202a" }))); w.add(h);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.06), chrome()); spoke.position.x = s * 0.02; w.add(spoke);
    if (dual) { const w2 = new THREE.Mesh(wgeo, black()); w2.position.x = -s * 0.32; w.add(w2); }
    w.position.set(s * (W / 2 - 0.12), 0.52, z);
    wheels.push(w); g.add(w);
  }
  g.add(body);
  shadowAll(g);
  return { g, body, wheels };
};

// ---------------- the tall ship ----------------
const makeShip = () => {
  const g = new THREE.Group(), b = new Batch(), hull = lam("shipHull", () => ({ color: "#2a2a34" })), sail = lam("shipSail", () => ({ color: "#f2ead6", side: THREE.DoubleSide }));
  // hull along +x (bow at +x), a white stripe, a deck
  b.add(new THREE.BoxGeometry(36, 3.4, 8).translate(0, 1.0, 0), hull);
  b.add(new THREE.ConeGeometry(4, 8, 4, 1).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4).scale(1, 0.6, 1).translate(21.5, 1.4, 0), hull);
  b.add(new THREE.BoxGeometry(36.2, 0.4, 8.1).translate(0, 2.2, 0), lam("shipStripe", () => ({ color: "#efe3c2" })));
  b.add(new THREE.BoxGeometry(35, 0.2, 7.6).translate(0, 2.75, 0), lam("shipDeck", () => ({ map: rep(planksHD(), 4, 1), color: "#c49a70" })));
  b.add(new THREE.BoxGeometry(7, 2.2, 7).translate(-14, 3.9, 0), lam("shipCabin", () => ({ color: "#8a5a3a" })));
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 14, 6).rotateZ(-1.2).translate(25, 6, 0), lam("shipMast", () => ({ color: "#6a4a34" })));
  for (const [x, h] of [[-8, 24], [3, 28], [13, 25]] as const) {
    b.add(new THREE.CylinderGeometry(0.22, 0.32, h, 8).translate(x, 2.8 + h / 2, 0), lam("shipMast", () => ({ color: "#6a4a34" })));
    for (let k = 0; k < 3; k++) {
      const y = 7 + k * (h - 8) / 3, w = 12 - k * 2.6, hh = (h - 8) / 3 - 0.8;
      b.add(new THREE.CylinderGeometry(0.1, 0.1, w + 1, 6).rotateX(Math.PI / 2).translate(x, y + hh + 0.4, 0), lam("shipMast", () => ({ color: "#6a4a34" })));
      b.add(new THREE.PlaneGeometry(w, hh).rotateY(Math.PI / 2).translate(x + 0.3, y + hh / 2 + 0.4, 0), sail);
    }
  }
  b.add(new THREE.PlaneGeometry(2.4, 1.4).translate(3, 32, 0), lam("shipFlag", () => ({ color: "#c8262e", side: THREE.DoubleSide })));
  b.build(g, false);
  shadowAll(g);
  return g;
};

// ---------------- the cars ----------------
const makeCar = (col: string) => {
  const g = new THREE.Group(), b = new Batch(), body = lam("car" + col, () => ({ color: col }));
  b.add(new THREE.BoxGeometry(1.7, 0.7, 4.3).translate(0, 0.65, 0), body);
  b.add(new THREE.BoxGeometry(1.5, 0.62, 2.1).translate(0, 1.3, -0.25), body);
  b.add(new THREE.BoxGeometry(1.52, 0.42, 1.6).translate(0, 1.33, -0.25), lam("carGlass", () => ({ color: "#9fc0d4" })));
  b.add(new THREE.BoxGeometry(1.0, 0.3, 0.06).translate(0, 0.7, 2.16), chrome());
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12).rotateX(Math.PI / 2).translate(s * 0.62, 0.78, 2.17), lam("carLamp", () => ({ color: "#fff2c0" })));
  for (const z of [-1.4, 1.4]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 16).rotateZ(Math.PI / 2).translate(s * 0.82, 0.34, z), black());
  b.build(g, false); shadowAll(g);
  return g;
};

// ---------------- the barriers and the bell ----------------
/** a red-and-white barrier arm pivoting at the kerb; up = vertical, down = across the lane */
const stripeTex = () => ctex("barrierStripe", 256, 32, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? "#f4f1e6" : "#c8262e"; g.fillRect(x, 0, 32, 32); } });
const makeGate = () => {
  const g = new THREE.Group(), arm = new THREE.Group(), b = new Batch(), b2 = new Batch();
  b.add(new THREE.BoxGeometry(0.5, 1.1, 0.5).translate(0, 0.55, 0), lam("gatePost", () => ({ color: "#4a4e5a" })));
  b.build(g, false);
  b2.add(new THREE.BoxGeometry(ROAD_W / 2 + 0.2, 0.18, 0.12).translate(-(ROAD_W / 2 + 0.2) / 2, 0, 0), lam("barrier", () => ({ map: stripeTex() })));
  b2.build(arm, false);
  arm.position.set(0, 1.0, 0);
  g.add(arm); shadowAll(g);
  return { g, arm };
};
const makeBell = () => {
  const g = new THREE.Group(), b = new Batch(), brass = lam("bellBrass", () => ({ color: "#d9a441" }));
  b.add(new THREE.CylinderGeometry(0.12, 0.32, 0.46, 18, 1, true).translate(0, -0.33, 0), lam("bellBrassD", () => ({ color: "#d9a441", side: THREE.DoubleSide })));
  b.add(new THREE.SphereGeometry(0.13, 12, 8).translate(0, -0.12, 0), brass);
  b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(0, -0.58, 0), lam("bellClapper", () => ({ color: "#6a5a3a" })));
  b.add(new THREE.BoxGeometry(0.08, 0.12, 0.08).translate(0, 0.02, 0), brass);
  b.build(g, false); shadowAll(g);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private north = makeLeaf(); private south = makeLeaf();
  private bus = makeBus(); private ship = makeShip();
  private cars = [makeCar("#22262e"), makeCar("#3f6a4a")];
  private gates = [makeGate(), makeGate()];
  private bell = makeBell();
  constructor() {
    const Y = D0 + DECK;
    this.north.position.set(0, Y, -HALF);
    this.south.position.set(0, Y, HALF); this.south.rotation.y = Math.PI;
    this.ship.position.set(-400, D0, 0);
    // barrier posts at the kerbs: each arm swings down across its own lane (southbound from the east kerb)
    this.gates[0].g.position.set(ROAD_W / 2 + 0.3, Y, GATE_Z); this.gates[0].g.rotation.y = 0;
    this.gates[1].g.position.set(-ROAD_W / 2 - 0.3, Y, -GATE_Z); this.gates[1].g.rotation.y = Math.PI;
    this.bell.position.set(HUT[0] + 0.9, HUT[1] + 2.9, HUT[2] + 1.0);
    this.group.add(this.north, this.south, this.bus.g, this.ship, ...this.cars, ...this.gates.map((x) => x.g), this.bell);
  }
  update(_id: number, p: PropPose) {
    const [na, sa] = p.leaves;
    this.north.rotation.x = -na; this.south.rotation.x = sa; // (the south leaf is turned to face -z first)
    // the bus
    const B = p.bus;
    this.bus.g.visible = B.show;
    if (B.show) {
      this.bus.g.position.set(LANE, D0 + B.y, B.z);
      this.bus.g.rotation.set(-B.pitch, 0, B.roll, "YXZ");
      this.bus.body.position.y = -B.sag;
      this.bus.body.rotation.z = B.roll * 0.6;
      for (const w of this.bus.wheels) w.rotation.x = B.wheel;
    }
    // the ship sails along +x
    this.ship.position.x = p.ship; this.ship.visible = p.ship > -300;
    // the cars (southbound lane), the barrier arms (0 up .. 1 down), the bell
    this.cars.forEach((c, i) => { c.visible = p.cars.show; c.position.set(LANE, D0 + DECK, p.cars.z[i]); });
    for (const gt of this.gates) gt.arm.rotation.z = -(Math.PI / 2) * (1 - p.cars.gate);
    this.bell.rotation.x = p.bell;
  }
}
void TAU;
