// The heroes of "Saved by Letting the Sea In": our own cartoon iron submarine of 1851 (a fat riveted iron hull with a
// blunt bow, a plank walkway on top, a little round hatch turret with brass portholes and a hinged lid, a three-bladed
// propeller and a rudder; rusty brown once raised, dark and polished in the museum), the chains that lift it, and the
// moving parts inside (the water rising, the red valve wheels, the wooden treadwheel). Posed every frame from story.ts
// propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex, rep, planksHD } from "../../engine/paint";
import { IN, IN_Y, IN_R, IN_L, HATCH_X, WHEEL_X, VALVE_X, D0, RY, RZ, TUR_X, TUR_H, SUB_L, PropPose } from "./story";

const TAU = Math.PI * 2;
const shadowAll = (g: THREE.Object3D, cast = true) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } });

/** riveted iron plates: seams every plate, rivet rows along them, faint hammer marks and a few rust streaks */
const plateTex = (key: string, base: string, seam: string, rivet: string, rust: number) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; const x = r() * 512, y = r() * 512, s = 6 + r() * 30; g.fillRect(x, y, s, s * 0.6); }
  for (let k = 0; k < rust * 26; k++) {
    const x = r() * 512, y = r() * 512, h = 40 + r() * 140;
    const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "rgba(150,70,30,0.55)"); gr.addColorStop(1, "rgba(150,70,30,0)");
    g.fillStyle = gr; g.fillRect(x - 4 - r() * 6, y, 8 + r() * 12, h);
  }
  g.strokeStyle = seam; g.lineWidth = 5;
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 0; x <= 512; x += 170) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = rivet;
  for (let y = 0; y <= 512; y += 128) for (let x = 6; x < 512; x += 20) { g.beginPath(); g.arc(x, y + 11, 4, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y - 11, 4, 0, TAU); g.fill(); }
  for (let x = 0; x <= 512; x += 170) for (let y = 6; y < 512; y += 20) { g.beginPath(); g.arc(x + 11, y, 4, 0, TAU); g.fill(); }
});
const ironMat = () => lam("subIron", () => ({ map: rep(plateTex("subPlate", "#4f6476", "#2c3a48", "#8ea2b4", 0.3), 2, 1) }));
const rustMat = () => lam("subRust", () => ({ map: rep(plateTex("subPlateRust", "#8a5a3a", "#4a2c1c", "#c08a5a", 1.4), 2, 1) }));
const museMat = () => lam("subMuse", () => ({ map: rep(plateTex("subPlateMuse", "#5a4a42", "#2e2420", "#a08070", 0.8), 2, 1) }));
const brass = () => lam("subBrass", () => ({ color: "#e8b04a" }));
const portGlass = () => lam("subPort", () => ({ color: "#2a3a48", emissive: "#2a6a7a" }));
const dark = () => lam("subDark", () => ({ color: "#2b2f38" }));
const deckWood = () => lam("subDeck", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#b08458" }));
const red = () => lam("valveRed", () => ({ color: "#d6323a" }));
const wood = () => lam("wheelWood", () => ({ map: rep(planksHD(), 0.25, 0.25), color: "#c89060" }));
const woodD = () => lam("wheelWoodD", () => ({ color: "#8a5a38" }));

/** the hull: a lathe round the x axis, blunt bow at -x, tapering stern at +x (radius profile x 1, then scaled RY / RZ) */
const PROFILE: [number, number][] = [[-4.0, 0], [-3.92, 0.34], [-3.7, 0.6], [-3.3, 0.8], [-2.6, 0.94], [-1.6, 1.0], [0.4, 1.0], [1.6, 0.96], [2.6, 0.84],
  [3.3, 0.62], [3.8, 0.36], [4.02, 0.12], [4.06, 0]];
const makeSub = () => {
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  const pts = PROFILE.map(([x, r]) => new THREE.Vector2(Math.max(0.001, r), x * (SUB_L / 8)));
  const hullGeo = new THREE.LatheGeometry(pts, 40).rotateZ(-Math.PI / 2).scale(1, RY, RZ);
  const hull = new THREE.Mesh(hullGeo, ironMat());
  body.add(hull);
  const b = new Batch();
  // the plank walkway along the top
  b.add(new THREE.BoxGeometry(5.6, 0.07, 0.56).translate(0.3, RY + 0.0, 0), deckWood());
  for (let x = -2.3; x <= 2.9; x += 0.8) b.add(new THREE.BoxGeometry(0.06, 0.1, 0.62).translate(x, RY - 0.01, 0), dark());
  // the hatch turret with four portholes
  b.add(new THREE.CylinderGeometry(0.46, 0.5, TUR_H + 0.3, 20).translate(TUR_X, RY + TUR_H / 2 - 0.12, 0), ironMat());
  b.add(new THREE.TorusGeometry(0.47, 0.04, 6, 24).rotateX(Math.PI / 2).translate(TUR_X, RY + TUR_H + 0.03, 0), dark());
  for (let k = 0; k < 4; k++) {
    const a = (k * TAU) / 4 + Math.PI / 4, x = TUR_X + 0.47 * Math.cos(a), z = 0.47 * Math.sin(a);
    b.add(new THREE.TorusGeometry(0.1, 0.03, 6, 14).rotateY(Math.PI / 2 - a).translate(x, RY + TUR_H * 0.45, z), brass());
    b.add(new THREE.CircleGeometry(0.09, 14).rotateY(Math.PI / 2 - a).translate(x * 1.0 + 0.01 * Math.cos(a), RY + TUR_H * 0.45, z + 0.01 * Math.sin(a)), portGlass());
  }
  // two portholes low on each flank, and a row of big rivets along the keel
  for (const s of [-1, 1]) for (const x of [-0.8, 1.4]) {
    b.add(new THREE.TorusGeometry(0.13, 0.035, 6, 14).translate(x, 0.25, s * (RZ * 0.985)), brass());
    b.add(new THREE.CircleGeometry(0.11, 14).rotateY(s > 0 ? 0 : Math.PI).translate(x, 0.25, s * (RZ * 0.99)), portGlass());
  }
  // the keel: a heavy iron bar
  b.add(new THREE.BoxGeometry(6.4, 0.16, 0.22).translate(0.3, -RY + 0.04, 0), dark());
  // the rudder and the propeller shaft
  b.add(new THREE.BoxGeometry(0.5, 1.0, 0.06).translate(4.25, -0.1, 0), dark());
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8).rotateZ(Math.PI / 2).translate(4.0, -0.05, 0), dark());
  b.build(body, false);
  // the propeller (spins about x)
  const prop = new THREE.Group();
  prop.position.set(4.22 * (SUB_L / 8) - 0.15, -0.05, 0);
  const pb = new Batch();
  pb.add(new THREE.SphereGeometry(0.1, 10, 8), brass());
  for (let k = 0; k < 3; k++) pb.add(new THREE.BoxGeometry(0.05, 0.5, 0.18).translate(0, 0.28, 0).rotateY(0.4).rotateX((k * TAU) / 3), brass());
  pb.build(prop, false);
  body.add(prop);
  // the hatch lid: hinged at the turret's stern edge, swings up and back
  const lid = new THREE.Group();
  lid.position.set(TUR_X + 0.5, RY + TUR_H + 0.04, 0);
  const lb = new Batch();
  lb.add(new THREE.CylinderGeometry(0.52, 0.52, 0.09, 22).translate(-0.5, 0.045, 0), ironMat());
  lb.add(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 14).translate(-0.5, 0.12, 0), dark());
  lb.add(new THREE.TorusGeometry(0.12, 0.025, 6, 12).rotateY(Math.PI / 2).translate(-0.5, 0.2, 0), brass());
  lb.build(lid, false);
  body.add(lid);
  // the dark hole under the lid (visible once it opens)
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2).translate(TUR_X, RY + TUR_H + 0.02, 0), lam("subHole", () => ({ color: "#0e1418" })));
  body.add(hole);
  // the lifting chains (shot 25): from two eyes on the walkway straight up to the crane
  const chains = new THREE.Group();
  const chainTex = ctex("chainLinks", 32, 128, (cg) => { cg.fillStyle = "#3a3436"; cg.fillRect(0, 0, 32, 128); cg.strokeStyle = "#8a7a70"; cg.lineWidth = 5; for (let y = 0; y < 128; y += 32) { cg.strokeRect(8, y + 3, 16, 26); } });
  for (const x of [-2.2, 2.4]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 14, 6).translate(0, 7 + RY, 0), lam("chain", () => ({ map: rep(chainTex, 1, 40) })));
    c.position.set(x, 0, 0); chains.add(c);
  }
  g.add(chains);
  shadowAll(g);
  return { g, body, hull, prop, lid, hole, chains };
};

/** the moving parts inside: the water (a slab across the hull's section that rises), two valve wheels, the treadwheel */
const makeInside = () => {
  const g = new THREE.Group();
  g.position.set(IN[0], IN[1], IN[2]);
  const water = new THREE.Mesh(new THREE.BoxGeometry(IN_L - 0.2, 1, 1), lam("inWater", () => ({ color: "#3e9fb2", transparent: true, opacity: 0.74 })));
  water.castShadow = false; water.receiveShadow = true;
  const ripple = new THREE.Mesh(new THREE.PlaneGeometry(IN_L - 0.2, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    map: rep(ctex("inRipple", 256, 256, (cg, r) => { cg.clearRect(0, 0, 256, 256); cg.strokeStyle = "rgba(220,250,255,0.55)"; cg.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, w = 20 + r() * 50; cg.beginPath(); cg.moveTo(x, y); cg.quadraticCurveTo(x + w / 2, y - 6, x + w, y); cg.stroke(); } }), 6, 2),
    transparent: true, depthWrite: false }));
  g.add(water, ripple);
  // the valve wheels on the back wall (red handwheels on stubby pipes)
  const valves: THREE.Group[] = [];
  for (const [x, y] of [[VALVE_X, 1.0], [VALVE_X - 1.3, 0.8]] as const) {
    const wall = -Math.sqrt(IN_R * IN_R - (y - IN_Y) ** 2);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.36, 10).rotateX(Math.PI / 2).translate(x, D0 + y, wall + 0.18), dark());
    g.add(pipe);
    const v = new THREE.Group(); v.position.set(x, D0 + y, wall + 0.38);
    const vb = new Batch();
    vb.add(new THREE.TorusGeometry(0.22, 0.035, 8, 22), red());
    for (let k = 0; k < 4; k++) vb.add(new THREE.BoxGeometry(0.42, 0.035, 0.035).rotateZ((k * Math.PI) / 4 + (k > 1 ? Math.PI / 4 : 0)), red());
    vb.add(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10).rotateX(Math.PI / 2), dark());
    vb.build(v, false);
    g.add(v); valves.push(v);
  }
  // the treadwheel: two rims, slats across, spokes; turns about z, driving a shaft aft
  const wheel = new THREE.Group(); wheel.position.set(WHEEL_X, D0 + 1.0, 0);
  const wb = new Batch(), R0 = 0.98;
  for (const z of [-0.42, 0.42]) wb.add(new THREE.TorusGeometry(R0, 0.05, 8, 40).translate(0, 0, z), woodD());
  // spokes only on the far side, so the walker's face stays clear
  for (let k = 0; k < 4; k++) wb.add(new THREE.BoxGeometry(2 * R0, 0.07, 0.05).rotateZ((k * Math.PI) / 4).translate(0, 0, -0.42), woodD());
  for (let k = 0; k < 28; k++) { const a = (k * TAU) / 28; wb.add(new THREE.BoxGeometry(0.11, 0.035, 0.9).translate(R0 * Math.cos(a), R0 * Math.sin(a), 0).rotateZ(0), wood()); }
  wb.add(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 10).rotateX(Math.PI / 2).translate(0, 0, -0.5), woodD());
  wb.build(wheel, false);
  g.add(wheel);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, Math.abs(-IN_L / 2 - WHEEL_X), 8).rotateZ(Math.PI / 2).translate((WHEEL_X - IN_L / 2) / 2, D0 + 1.0, -0.5), dark());
  g.add(shaft);
  shadowAll(g, false);
  water.receiveShadow = false; ripple.receiveShadow = false;
  return { g, water, ripple, valves, wheel };
};

export class Hero {
  group = new THREE.Group();
  private sub = makeSub();
  private ins = makeInside();
  constructor() { this.group.add(this.sub.g, this.ins.g); }
  update(id: number, p: PropPose) {
    const s = p.sub, S = this.sub;
    S.g.visible = !!s;
    if (s) {
      S.g.position.set(s.at[0], s.at[1], s.at[2]);
      S.g.rotation.set(s.roll, s.yaw, s.pitch, "YXZ");
      S.hull.material = s.rust > 0.85 ? rustMat() : s.rust > 0.3 ? museMat() : ironMat();
      S.prop.rotation.x = s.prop;
      S.lid.rotation.z = 1.95 * s.hatch;
      S.hole.visible = s.hatch > 0.05;
      S.chains.visible = id === 25;
    }
    const n = p.inside, N = this.ins;
    // the inside set's moving parts show in every interior shot (the treadwheel and valves stay put when not posed)
    const k = n ?? { level: 0, valve: 0, wheel: 0, jet: 0 };
    const lv = Math.max(0.005, k.level), hy = IN_Y - lv, half = Math.sqrt(Math.max(0.2, IN_R * IN_R - hy * hy)) - 0.02;
    N.water.visible = N.ripple.visible = k.level > 0.01;
    N.water.scale.set(1, lv, 2 * half); N.water.position.set(0, D0 + lv / 2, 0);
    N.ripple.scale.set(1, 1, 2 * half); N.ripple.position.set(0, D0 + lv + 0.004, 0);
    const rm = (N.ripple.material as THREE.MeshBasicMaterial).map; if (rm) rm.offset.set(p.t * 0.05, p.t * 0.03);
    N.valves[0].rotation.z = -k.valve; N.valves[1].rotation.z = -k.valve * 0.6;
    N.wheel.rotation.z = -k.wheel;
  }
}
void HATCH_X;
