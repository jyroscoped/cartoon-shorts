// The heroes of "How Duct Tape Saved Apollo 13", posed every frame from story.ts: our own storybook spacecraft (a
// stylised command and service module with the lunar lander docked at its nose, not a scale model), the Earth and the
// Moon, the filters (the lander's round canister in its round port, the main ship's square canister), the things on the
// table in Houston (plastic bags, a hose, the flight plan's cardboard cover, a roll of grey duct tape) and the adapter
// they become (the "mailbox"), and the capsule coming down under its three striped parachutes onto the Pacific.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, lam } from "../../engine/build";
import { ctex, rng } from "../../engine/paint";
import { SPACE, CAB, MC, OCEAN, PropPose, V3 } from "./story";

const TAU = Math.PI * 2;
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);
const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - 0.15 * ((x - 0.6) / 0.4); };

// ---------------- materials ----------------
const silver = () => lam("smSilver", () => ({ map: panelTex("smPanels", "#d8dce2", "#b4bac4"), color: "#ffffff" }));
const cmHull = () => lam("cmHull", () => ({ map: panelTex("cmPanels", "#e8eaee", "#c4c8d0"), color: "#ffffff" }));
const gold = () => lam("lmFoil", () => ({ map: foilTex(), color: "#ffffff" }));
const lmGrey = () => lam("lmGrey", () => ({ map: panelTex("lmPanels", "#9aa0a8", "#7c828c"), color: "#ffffff" }));
const dark = () => lam("spaceDark", () => ({ color: "#2a2c34" }));
const engine = () => lam("engineBell", () => ({ color: "#5a5e68" }));
const black = () => lam("cabinBlack", () => ({ color: "#14161c" }));
/** riveted panel seams on a light metal skin */
const panelTex = (key: string, a: string, b: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
    g.fillStyle = r() < 0.3 ? b : a; g.fillRect(x + 3, y + 3, 122, 122);
    g.strokeStyle = "rgba(40,44,56,0.55)"; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, 124, 124);
    g.fillStyle = "rgba(40,44,56,0.5)";
    for (let k = 10; k < 128; k += 22) { g.fillRect(x + k, y + 7, 3, 3); g.fillRect(x + k, y + 118, 3, 3); }
  }
});
/** crinkled gold foil: soft bright and dark creases */
const foilTex = () => ctex("lmFoilTex", 512, 512, (g) => {
  const im = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const n = fbm(x / 40, y / 40), m = fbm(x / 13 + 7, y / 13 - 3), c = 0.62 + 0.7 * Math.abs(n - 0.5) + 0.45 * sstep(0.55, 0.62, m) - 0.2 * sstep(0.62, 0.7, 1 - m);
    const i = (y * 512 + x) * 4;
    im.data[i] = Math.min(255, 232 * c); im.data[i + 1] = Math.min(255, 176 * c); im.data[i + 2] = Math.min(255, 72 * c); im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
/** our blue marble: oceans, green-brown land, white cloud swirls (our own painting, not a map) */
const earthTex = () => ctex("earthTex", 1024, 512, (g) => {
  const im = g.createImageData(1024, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) {
    const u = x / 1024, v = y / 512;
    const land = fbm(u * 7 + 3, v * 5) + 0.15 * Math.sin(u * TAU * 2) - 0.08;
    const cloud = sstep(0.55, 0.72, fbm(u * 14 + 9, v * 9 + Math.sin(u * 30) * 0.3));
    const polar = sstep(0.12, 0.04, v) + sstep(0.88, 0.96, v);
    let c = [40, 110, 210];
    if (land > 0.56) c = land > 0.68 ? [150, 130, 80] : [70, 150, 80];
    c = c.map((k, j) => k + ([250, 252, 255][j] - k) * Math.min(1, cloud * 0.95 + polar));
    const i = (y * 1024 + x) * 4;
    im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
const moonTex = () => ctex("moonTex", 512, 256, (g, r) => {
  g.fillStyle = "#bcbab4"; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 14; k++) { g.fillStyle = "rgba(110,108,104,0.45)"; g.beginPath(); g.ellipse(r() * 512, 40 + r() * 176, 20 + r() * 50, 14 + r() * 30, 0, 0, TAU); g.fill(); }
  for (let k = 0; k < 60; k++) { const x = r() * 512, y = r() * 256, s = 3 + r() * 9; g.strokeStyle = "rgba(90,88,84,0.6)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s, 0, TAU); g.stroke(); }
});
const chuteTex = () => ctex("chuteStripes", 256, 64, (g) => {
  for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#f4f1ea" : "#e0453a"; g.fillRect(k * 16, 0, 16, 64); }
});

const ni = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
const M = (o: V3) => new THREE.Matrix4().makeTranslation(o[0], o[1], o[2]);

/** the command module: a blunt cone, heat shield down (-x), nose up (+x), on a local axis along x */
const cmGeo = () => new THREE.CylinderGeometry(0.45, 1.95, 3.2, 28, 1).rotateZ(-Math.PI / 2);

export class Hero {
  group = new THREE.Group();
  private stack = new THREE.Group(); // the whole spacecraft, its local x along the flight
  private lm = new THREE.Group();
  private panel: THREE.Mesh; private hole: THREE.Mesh;
  private earth: THREE.Mesh; private moon: THREE.Mesh;
  private square: THREE.Group; // the main ship's square canister (held up to the round port)
  private adapter = new THREE.Group(); private adapterParts: THREE.Object3D[] = [];
  private fan: THREE.Mesh;
  private items: THREE.Object3D[] = []; // the table: bags, hose, cover, tape
  private build = new THREE.Group(); private buildParts: THREE.Object3D[] = [];
  private capsule = new THREE.Group(); private chutes: THREE.Group[] = []; private raft: THREE.Mesh; private splash: THREE.Mesh;
  private capFoam = new THREE.Mesh(); private raftFoam = new THREE.Mesh();
  private warn: THREE.Mesh; private halo: THREE.Mesh; private risers: THREE.Mesh[] = []; private raftFloor: THREE.Mesh;

  constructor() {
    // ---- the spacecraft ----
    const sb = new Batch(), I = new THREE.Matrix4();
    sb.add(new THREE.CylinderGeometry(1.95, 1.95, 7.4, 32, 1, true).rotateZ(-Math.PI / 2).translate(-2.3, 0, 0), silver(), I);
    sb.add(new THREE.CircleGeometry(1.95, 32).rotateY(-Math.PI / 2).translate(-6.0, 0, 0), dark(), I);
    sb.add(new THREE.CylinderGeometry(0.9, 1.7, 2.6, 24, 1, true).rotateZ(Math.PI / 2).translate(-7.3, 0, 0), engine(), I);
    sb.add(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 16).rotateZ(Math.PI / 2).translate(-6.2, 0, 0), dark(), I);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; sb.add(new THREE.BoxGeometry(7.4, 0.06, 0.12).translate(-2.3, Math.cos(a) * 1.96, Math.sin(a) * 1.96), dark(), I); }
    // the high-gain antenna on its boom and the four thruster quads
    sb.add(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 8).rotateX(Math.PI / 2).translate(-5.6, -1.2, -2.6), dark(), I);
    for (const [y, z] of [[-0.9, -3.4], [-1.5, -3.4], [-0.9, -4.0], [-1.5, -4.0]]) sb.add(new THREE.SphereGeometry(0.45, 14, 10, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2).translate(-5.6, y, z), lam("dishWhite", () => ({ color: "#f0f0ec", side: THREE.DoubleSide })), I);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; sb.add(new THREE.BoxGeometry(0.6, 0.5, 0.5).translate(-0.6, Math.cos(a) * 2.05, Math.sin(a) * 2.05), dark(), I); }
    sb.add(ni(cmGeo()).translate(3.0, 0, 0), cmHull(), I);
    sb.add(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 16).rotateZ(-Math.PI / 2).translate(4.85, 0, 0), cmHull(), I);
    for (const s of [-1, 1]) sb.add(new THREE.BoxGeometry(0.4, 0.3, 0.05).translate(2.6, 0.7 * s, 1.55), lam("cmWindow", () => ({ color: "#1a2030" })), I);
    sb.build(this.stack, true);
    // bay 4: the panel that blows off (a hole behind it)
    this.panel = new THREE.Mesh(new THREE.CylinderGeometry(1.97, 1.97, 3.0, 12, 1, true, Math.PI * 0.35, Math.PI * 0.32).rotateZ(-Math.PI / 2).translate(-3.2, 0, 0), silver());
    this.hole = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 2.9, 12, 1, true, Math.PI * 0.36, Math.PI * 0.3).rotateZ(-Math.PI / 2).translate(-3.2, 0, 0),
      lam("bayHole", () => ({ color: "#2a1e1c", side: THREE.DoubleSide })));
    this.stack.add(this.panel, this.hole);
    // the lunar lander docked at the nose: grey angular ascent stage, gold octagonal descent stage, four folded legs
    const lb = new Batch();
    lb.add(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 14).rotateZ(-Math.PI / 2).translate(0.3, 0, 0), lmGrey(), I);
    lb.add(new THREE.BoxGeometry(1.6, 2.6, 2.4).translate(1.4, 0, 0), lmGrey(), I);
    lb.add(new THREE.BoxGeometry(1.2, 1.4, 3.2).translate(1.6, 0.2, 0), lmGrey(), I);
    lb.add(new THREE.CylinderGeometry(1.3, 1.3, 1.6, 8).rotateZ(-Math.PI / 2).translate(1.6, 0, -0.2), lmGrey(), I);
    for (const s of [-1, 1]) lb.add(new THREE.CylinderGeometry(0, 0.36, 0.5, 3).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(1.9, 0.75 * s, 1.62), lam("lmWindow", () => ({ color: "#1a2030" })), I);
    lb.add(new THREE.CylinderGeometry(2.2, 2.2, 1.7, 8).rotateZ(-Math.PI / 2).translate(3.05, 0, 0), gold(), I);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + Math.PI / 4, y = Math.cos(a), z = Math.sin(a);
      lb.add(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8).rotateZ(Math.PI / 2 - 0.5).rotateX(a).translate(2.6, y * 2.4, z * 2.4), lam("lmLeg", () => ({ color: "#e8c24a" })), I);
      lb.add(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 14).rotateZ(Math.PI / 2).translate(1.4, y * 3.0, z * 3.0), lam("lmPad", () => ({ color: "#d8d8d0" })), I);
    }
    lb.add(new THREE.CylinderGeometry(0.9, 1.3, 0.8, 16, 1, true).rotateZ(-Math.PI / 2).translate(4.3, 0, 0), engine(), I);
    lb.build(this.lm, true);
    this.lm.position.set(5.1, 0, 0);
    this.stack.add(this.lm);
    this.stack.position.set(...SPACE);
    this.group.add(this.stack);
    // the Earth behind, the Moon ahead
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(55, 64, 40), lam("earth", () => ({ map: earthTex(), color: "#c4c8d0" })));
    this.earth.position.set(SPACE[0] - 120, SPACE[1] - 75, SPACE[2] - 360); this.earth.rotation.set(0.3, 0.8, 0.2);
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(26, 40, 24), lam("moon", () => ({ map: moonTex(), color: "#ffffff" })));
    this.moon.position.set(SPACE[0] + 210, SPACE[1] + 50, SPACE[2] - 420);
    for (const m of [this.earth, this.moon]) { m.receiveShadow = false; m.castShadow = false; this.group.add(m); }

    // ---- the lander's cabin (CAB): the round filter port in the back wall, the red warning lamp ----
    const cb = new Batch(), cm = M(CAB);
    cb.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24).rotateX(Math.PI / 2).translate(1.0, 1.3, -1.46), lam("portRim", () => ({ color: "#8a909a" })), cm);
    cb.add(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 24).rotateX(Math.PI / 2).translate(1.0, 1.3, -1.45), black(), cm);
    cb.build(this.group, false);
    this.warn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), lam("warnLamp", () => ({ color: "#000000", emissive: new THREE.Color(3.2, 0.3, 0.2) })));
    this.warn.position.set(CAB[0] + 0.05, CAB[1] + 2.28, CAB[2] - 1.4);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshBasicMaterial({ map: haloTex(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.halo.position.set(CAB[0] + 0.05, CAB[1] + 1.9, CAB[2] - 1.2); this.group.add(this.halo);
    this.group.add(this.warn);
    // the square canister from the main ship
    this.square = new THREE.Group();
    const sqb = new Batch();
    sqb.add(new THREE.BoxGeometry(0.34, 0.34, 0.3), lam("canBox", () => ({ color: "#c8ccd2" })), I);
    sqb.add(new THREE.BoxGeometry(0.26, 0.26, 0.02).translate(0, 0, 0.155), lam("canMesh", () => ({ map: gridTex(), color: "#ffffff" })), I);
    sqb.build(this.square, true);
    this.group.add(this.square);
    // the adapter on the cabin wall ("the mailbox"): the same model as the one built on the table in Houston
    const centred = (g: THREE.BufferGeometry, m: THREE.Material) => { g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); const o = new THREE.Mesh(g, m); o.position.copy(c); o.castShadow = true; return o; };
    for (const [g, m] of adapterModel([1.1, 0, -0.17], [-0.1, 1.3, -1.25])) { const o = centred(g, m); this.adapter.add(o); this.adapterParts.push(o); }
    this.fan = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.01).translate(0, 0, 0), lam("fanBlade", () => ({ color: "#3a3e46" })));
    this.fan.position.set(-0.1, 1.3, -1.07); this.fan.visible = false; this.adapter.add(this.fan);
    this.adapter.position.set(CAB[0], CAB[1], CAB[2]);
    this.group.add(this.adapter);

    // ---- the table in Houston (MC): bags, hose, flight plan cover, a roll of duct tape; the adapter they build ----
    const T: V3 = [MC[0], MC[1] + 0.86, MC[2] + 2.4];
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, rot: [number, number, number] = [0, 0, 0]) => {
      const o = new THREE.Mesh(g, m); o.position.set(T[0] + p[0], T[1] + p[1], T[2] + p[2]); o.rotation.set(...rot); o.castShadow = true; o.receiveShadow = true; this.group.add(o); return o;
    };
    const bag = lam("bagPlastic", () => ({ color: "#e8f0f4", transparent: true, opacity: 0.55 }));
    const bagG = () => { const g = new THREE.SphereGeometry(0.16, 12, 8).scale(1.4, 0.35, 1); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 + 0.5 * Math.sin(p.getX(i) * 30))); g.computeVertexNormals(); return g; };
    this.items = [
      mk(bagG(), bag, [-0.55, 0.05, 0.05]),
      mk(new THREE.TorusGeometry(0.16, 0.035, 8, 24, Math.PI * 1.6), lam("hoseGrey", () => ({ color: "#6a7078" })), [-0.2, 0.04, 0.2], [Math.PI / 2, 0, 0.5]),
      mk(new THREE.BoxGeometry(0.42, 0.012, 0.3), lam("planCover", () => ({ map: coverTex(), color: "#ffffff" })), [0.22, 0.01, 0.1], [0, -0.2, 0]),
      mk(new THREE.TorusGeometry(0.075, 0.045, 10, 24), lam("ductTape", () => ({ color: "#c4c8d0" })), [0.55, 0.045, 0.22], [Math.PI / 2, 0, 0]),
    ];
    // the adapter as they build it (on the table, centre back): canister, then the box, the bag, the hose, the tape
    const B: V3 = [T[0], T[1], T[2] - 0.2];
    const bparts = adapterModel([0.6, -0.14, 0.35], [0, 0.2, 0]);
    for (const [g, m] of bparts) { const o = centred(g, m); o.receiveShadow = true; this.build.add(o); this.buildParts.push(o); }
    this.build.position.set(...B);
    this.group.add(this.build);

    // ---- the Pacific (OCEAN): the capsule under three striped parachutes, the raft ----
    const cap = new THREE.Mesh(ni(cmGeo()).rotateZ(Math.PI / 2), lam("capScorch", () => ({ map: panelTex("capPanels", "#b8a888", "#8a7a62"), color: "#ffffff" })));
    for (const [r, o] of [[2.2, this.capFoam], [1.75, this.raftFoam]] as const) { o.geometry = new THREE.RingGeometry(r, r + 0.7, 40).rotateX(-Math.PI / 2); o.material = new THREE.MeshBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.7, depthWrite: false }); this.group.add(o); }
    cap.castShadow = true; this.capsule.add(cap);
    for (let k = 0; k < 3; k++) {
      const c = new THREE.Group();
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 10, 0, TAU, 0, Math.PI * 0.42), lam("chute", () => ({ map: chuteTex(), color: "#ffffff", side: THREE.DoubleSide })));
      dome.castShadow = true; c.add(dome);
      const lines: THREE.BufferGeometry[] = [];
      for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU; lines.push(new THREE.CylinderGeometry(0.015, 0.015, 1, 4).translate(0, -0.5, 0).applyMatrix4(new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 2.6, 9, Math.sin(a) * 2.6), new THREE.Vector3(0, 1, 0)))); }
      const lg = new THREE.Mesh(mergeGeometries(lines.map(ni)), lam("chuteLine", () => ({ color: "#e8e4da" })));
      c.add(lg); c.userData.lines = lg;
      this.chutes.push(c); this.group.add(c);
    }
    this.raft = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.35, 10, 28).rotateX(Math.PI / 2), lam("raftYellow", () => ({ color: "#f0b428" })));
    this.raft.position.set(OCEAN[0] + 3.4, OCEAN[1] + 0.15, OCEAN[2] + 1.6); this.raft.castShadow = true; this.group.add(this.raft);
    this.raftFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 28), lam("raftFloor", () => ({ color: "#d89a20" })));
    this.raftFloor.position.set(OCEAN[0] + 3.4, OCEAN[1] + 0.05, OCEAN[2] + 1.6); this.group.add(this.raftFloor);
    for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5).translate(0, 0.5, 0), lam("chuteLine", () => ({ color: "#e8e4da" }))); this.risers.push(r); this.group.add(r); }
    this.splash = new THREE.Mesh(new THREE.CylinderGeometry(1, 2.5, 1, 24, 1, true), lam("splashFoam", () => ({ color: "#f4fbff", transparent: true, opacity: 0.8, side: THREE.DoubleSide })));
    this.group.add(this.splash);
    this.group.add(this.capsule);
  }

  update(id: number, p: PropPose) {
    // the spacecraft drifts and turns slowly; on the explosion it shudders and the bay 4 panel is gone
    const t = p.t;
    this.stack.rotation.set(0.12 + 0.02 * Math.sin(t * 0.3), -0.35 + 0.015 * t + p.spin, 0.55 + 0.05 * Math.sin(t * 0.2) + p.shake * Math.sin(t * 70) * 0.03);
    this.stack.position.set(SPACE[0] + p.drift, SPACE[1], SPACE[2]);
    this.panel.visible = p.boom < 0.5;
    this.hole.visible = p.boom >= 0.5;
    // the jettisoned lander drifting away (shot 21): the service module and capsule hidden, the lander on its own
    const solo = p.lmSolo;
    this.stack.children.forEach((c) => { if (c !== this.lm) c.visible = !solo && (c !== this.panel || p.boom < 0.5) && (c !== this.hole || p.boom >= 0.5); });
    this.lm.position.set(5.1 + (solo ? 3 + 5 * p.slack : 0), solo ? -3.5 - 2.0 * p.slack : 0, solo ? -9 * p.slack : 0);
    this.lm.rotation.set(solo ? 0.4 * p.slack : 0, solo ? 0.5 * p.slack : 0, 0);
    // the Earth turns a little; the Moon holds
    this.earth.rotation.y = 0.8 + t * 0.01;
    // the cabin: the warning lamp blinks while the air is bad
    this.warn.visible = p.warn > 0 && Math.floor(t * 3) % 2 === 0;
    this.halo.visible = this.warn.visible;
    // the square canister: held up beside the round port
    this.square.visible = p.square > 0;
    if (this.square.visible) {
      const s = pop(p.square);
      this.square.position.set(CAB[0] + 0.45, CAB[1] + 1.25 + 0.03 * Math.sin(t * 1.3), CAB[2] - 1.0);
      this.square.rotation.set(0.1 * Math.sin(t * 0.9), 0.3 + 0.1 * Math.sin(t * 0.7), 0.15);
      this.square.scale.setScalar(s);
    }
    // the mailbox on the wall: parts appear as the crew tapes it together; the fan spins once it is switched on
    this.adapterParts.forEach((o, k) => { const u = clamp01(p.adapter * this.adapterParts.length - k); o.visible = u > 0.02; o.scale.setScalar(Math.max(0.01, pop(u))); });
    this.adapter.visible = p.adapter > 0;
    this.fan.rotation.z = p.fan * t * 40;
    this.fan.visible = p.adapter >= 0.99;
    // the table: each thing pops in on its word; the build replaces them
    this.items.forEach((o, k) => { const u = clamp01(p.items - k); o.visible = u > 0.02 && p.build < 0.05; o.scale.setScalar(Math.max(0.01, pop(u))); });
    this.buildParts.forEach((o, k) => { const u = clamp01(p.build * this.buildParts.length - k); o.visible = u > 0.02; o.scale.setScalar(Math.max(0.01, pop(u))); });
    this.build.visible = p.build > 0;
    // the capsule: three chutes overhead, coming down, the splash, then bobbing on the swell
    const c = p.chute, y = OCEAN[1] + Math.max(0, (1 - c) * 26) + (c >= 1 ? 0.25 * Math.sin(t * 1.4) : 0);
    this.capsule.position.set(OCEAN[0], y + 0.9, OCEAN[2]);
    this.capsule.rotation.set(0.05 * Math.sin(t * 1.1), 0.4, c >= 1 ? 0.08 * Math.sin(t * 1.3) : 0);
    this.chutes.forEach((ch, k) => {
      const a = (k / 3) * TAU + 0.5, spread = 3.2;
      const fall = c >= 1 ? clamp01((p.slack) * 1.0) : 0;
      ch.position.set(OCEAN[0] + Math.cos(a) * spread * (1 + fall), y + 10.5 - fall * 9.5, OCEAN[2] + Math.sin(a) * spread * (1 + fall));
      ch.rotation.set(Math.sin(a) * 0.28 + fall * 1.2, 0, -Math.cos(a) * 0.28);
      ch.visible = id >= 19 && id <= 20 && fall < 0.98;
    });
    this.capsule.visible = id === 19 || id === 20;
    this.raft.visible = id === 20; this.raftFloor.visible = id === 20;
    this.capFoam.visible = (id === 19 && c >= 1) || id === 20; this.capFoam.position.set(OCEAN[0], OCEAN[1] + 0.02, OCEAN[2]);
    this.raftFoam.visible = id === 20; this.raftFoam.position.set(OCEAN[0] + 3.4, OCEAN[1] + 0.02, OCEAN[2] + 1.6);
    const top = new THREE.Vector3(this.capsule.position.x, this.capsule.position.y + 1.7, this.capsule.position.z);
    this.risers.forEach((r, k) => { const ch = this.chutes[k], end = new THREE.Vector3(ch.position.x, ch.position.y - 1.2, ch.position.z), d = end.clone().sub(top); r.visible = ch.visible; r.position.copy(top); r.scale.set(1, Math.max(0.01, d.length()), 1); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
    const sp = p.splash;
    this.splash.visible = sp > 0 && sp < 1;
    if (this.splash.visible) { this.splash.position.set(OCEAN[0], OCEAN[1] + 1.5 * Math.sin(Math.PI * sp), OCEAN[2]); this.splash.scale.set(1 + 3 * sp, 3 * Math.sin(Math.PI * sp) + 0.01, 1 + 3 * sp); (this.splash.material as THREE.MeshLambertMaterial).opacity = 0.85 * (1 - sp); }
    void rng;
  }
}
/** the canister's mesh face */
const gridTex = () => ctex("canGrid", 128, 128, (g) => {
  g.fillStyle = "#5a5e66"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#9aa0a8";
  for (let y = 4; y < 128; y += 12) for (let x = 4; x < 128; x += 12) g.fillRect(x, y, 7, 7);
});
const cardTex = () => ctex("cardboardTex", 256, 256, (g, r) => {
  g.fillStyle = "#4a6fa8"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 9; k++) { g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(10, 18 + k * 26, 140 + r() * 90, 8); }
  g.strokeStyle = "rgba(20,30,60,0.6)"; g.lineWidth = 4; g.strokeRect(4, 4, 248, 248);
});
const coverTex = () => ctex("planCoverTex", 256, 192, (g) => {
  g.fillStyle = "#4a6fa8"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#f4f1ea"; g.beginPath(); g.arc(128, 90, 36, 0, TAU); g.fill();
  g.fillStyle = "#4a6fa8"; g.beginPath(); g.arc(140, 82, 30, 0, TAU); g.fill();
  g.strokeStyle = "#f4f1ea"; g.lineWidth = 5; g.strokeRect(10, 10, 236, 172);
});
/** the adapter ("mailbox"), centred at o, its front toward +z: the square canister with its mesh face, a frame of
 *  flight-plan cardboard round the front, a plastic bag tented over it, a hose out of the side to `hose` (relative to o),
 *  and two strips of grey duct tape crossed over the front; listed in the order they are put on */
const adapterModel = (hose: V3, o: V3): [THREE.BufferGeometry, THREE.Material][] => {
  const [x, y, z] = o, V = (a: number, b: number, c: number) => new THREE.Vector3(x + a, y + b, z + c);
  const tape = lam("ductTapeD", () => ({ color: "#80848c" })), card = lam("cardboard", () => ({ map: cardTex(), color: "#ffffff" }));
  const frame = [
    new THREE.BoxGeometry(0.46, 0.07, 0.06).translate(x, y + 0.2, z + 0.17), new THREE.BoxGeometry(0.46, 0.07, 0.06).translate(x, y - 0.2, z + 0.17),
    new THREE.BoxGeometry(0.07, 0.34, 0.06).translate(x - 0.2, y, z + 0.17), new THREE.BoxGeometry(0.07, 0.34, 0.06).translate(x + 0.2, y, z + 0.17),
  ].map(ni);
  return [
    [new THREE.BoxGeometry(0.34, 0.34, 0.3).translate(x, y, z), lam("canBox", () => ({ color: "#c8ccd2" }))],
    [new THREE.BoxGeometry(0.26, 0.26, 0.02).translate(x, y, z + 0.155), lam("canMesh", () => ({ map: gridTex(), color: "#ffffff" }))],
    [mergeGeometries(frame), card],
    [new THREE.SphereGeometry(0.3, 16, 10, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.45).translate(x, y, z + 0.2), lam("bagThin", () => ({ color: "#eaf4fa", transparent: true, opacity: 0.18, depthWrite: false }))],
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.17, 0, 0), V(0.4, -0.2, 0.15), V(hose[0] * 0.75, hose[1] - 0.15, hose[2] + 0.1), V(...hose)]), 24, 0.045, 10), lam("hoseGrey", () => ({ color: "#5a6068" }))],
    [new THREE.BoxGeometry(0.62, 0.07, 0.02).rotateZ(0.72).translate(x, y, z + 0.26), tape],
    [new THREE.BoxGeometry(0.62, 0.07, 0.02).rotateZ(-0.72).translate(x, y, z + 0.27), tape],
  ];
};
/** a soft red glow for the warning lamp */
const haloTex = () => ctex("redHalo", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,60,40,0.9)"); gr.addColorStop(0.4, "rgba(255,40,30,0.35)"); gr.addColorStop(1, "rgba(255,30,20,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
