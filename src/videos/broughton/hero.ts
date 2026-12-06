// The moving things of "The Wave That Wouldn't Stop": the one smooth hump of water (a deformed strip across the canal,
// pale along the crest), the horse-drawn passage boat and its tow rope, the yellow measuring arrows, the little wave in
// his home tank, the spinning tape reels, the 1995 ribbon, a modern narrowboat and the cars on the road under the
// aqueduct. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Strand } from "../../engine/build";
import { NOINK } from "../../engine/ink";
import { untone } from "../../engine/shade";
import { D0, HW, WY, PATH_Z, TANK, COMP, AQ, DECK, PropPose } from "./story";
import { REELS } from "./sets";

const TAU = Math.PI * 2;
const flat = (col: string) => new THREE.MeshBasicMaterial({ color: untone(col), side: THREE.DoubleSide });

/** a solitary wave: height sech^2(x / len) along the canal, almost level across it. Vertex colours run from the canal's
 *  deep teal at the foot to a pale glassy crest; a white lip rides the top and two thin foam lines trail behind */
class Hump {
  group = new THREE.Group();
  private geo: THREE.BufferGeometry; private mesh: THREE.Mesh; private lips: THREE.Mesh[] = [];
  private last = "";
  constructor(private width: number, private nx = 96, private nz = 20) {
    this.geo = new THREE.PlaneGeometry(1, width, nx, nz).rotateX(-Math.PI / 2);
    this.geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.geo.attributes.position.count * 3), 3));
    this.mesh = new THREE.Mesh(this.geo, lam("humpWater", () => ({ vertexColors: true, side: THREE.DoubleSide })));
    this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.group.add(this.mesh);
    for (const col of ["#eefcff", "#c4eef2", "#a6e0e8", "#e4f8f8"]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, width * 0.94, 1, 24).rotateX(-Math.PI / 2), flat(col));
      m.layers.set(NOINK); m.frustumCulled = false; this.lips.push(m); this.group.add(m);
    }
  }
  private yAt(x: number, z: number, h: number, len: number) {
    const e = Math.min(1, Math.abs(z) / (this.width / 2));
    return h * (1 / Math.cosh(x / (0.62 * len)) ** 2) * (1 - 0.3 * e ** 6) * (1 + 0.035 * Math.sin((z * 6.2) / Math.max(0.1, len)));
  }
  set(h: number, len: number, warm = false) {
    this.group.visible = h > 0.004;
    const key = `${h.toFixed(4)}|${len}|${warm}`;
    if (key === this.last || !this.group.visible) return;
    this.last = key;
    const p = this.geo.attributes.position as THREE.BufferAttribute, c = this.geo.attributes.color as THREE.BufferAttribute;
    const deep = new THREE.Color(warm ? "#3a5260" : "#1c5560"), mid = new THREE.Color(warm ? "#8a7078" : "#2b7a82"), top = new THREE.Color(warm ? "#ffce8a" : "#bce8e4"), tmp = new THREE.Color();
    const still = new THREE.Color(warm ? "#58708a" : "#226a72");
    const L = len * 5;
    for (let j = 0; j <= this.nz; j++) for (let i = 0; i <= this.nx; i++) {
      const k = j * (this.nx + 1) + i, x = (i / this.nx - 0.5) * L, z = (j / this.nz - 0.5) * this.width, y = this.yAt(x, z, h, len), u = y / h;
      p.setXYZ(k, x, y - 0.012, z);
      if (u < 0.55) tmp.copy(deep).lerp(mid, u / 0.55); else tmp.copy(mid).lerp(top, ((u - 0.55) / 0.45) ** 1.6);
      if (x > 0 && u > 0.15 && u < 0.8) tmp.multiplyScalar(1.08);
      if (this.width > 3 && h < 0.35) tmp.lerp(still, 1 - h / 0.35); // a hump just forming is still the canal's own colour
      c.setXYZ(k, tmp.r, tmp.g, tmp.b);
    }
    p.needsUpdate = true; c.needsUpdate = true; this.geo.computeVertexNormals();
    [0.04, -1.15, -1.75, 1.42].forEach((dx, n) => {
      const q = this.lips[n].geometry.attributes.position as THREE.BufferAttribute;
      const w = [0.14, 0.055, 0.045, 0.09][n] * Math.min(1, len / 2) * Math.min(1, h * 2.5);
      for (let i = 0; i < q.count; i++) {
        const side = i % 2 ? 1 : -1, z = q.getZ(i), x = dx * len * 0.5 + 0.06 * Math.sin(z * 2.3 + n * 2) + side * w * 0.5;
        q.setXYZ(i, x, this.yAt(x, z, h, len) + 0.012, z);
      }
      q.needsUpdate = true;
    });
  }
}

/** a canal passage boat, bow at x = 0, stern at -len */
const boat = (hull: string, trim: string, cabin: string, len = 8) => {
  const b = new Batch(), g = new THREE.Group();
  const shape = (k: number) => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [[0, 0], [-0.45, 0.55], [-1.5, 0.95], [-len + 0.9, 0.95], [-len, 0.6], [-len, -0.6], [-len + 0.9, -0.95], [-1.5, -0.95], [-0.45, -0.55]];
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y * k) : s.moveTo(x, y * k)));
    return s;
  };
  const ext = (k: number, y0: number, h: number, col: string) => b.add(new THREE.ExtrudeGeometry(shape(k), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), lam("boat" + col, () => ({ color: col })));
  ext(1, -0.25, 0.66, hull); ext(1.07, 0.41, 0.12, trim); ext(0.86, 0.53, 0.015, "#c89a68");
  const c0 = -len + 1.9, c1 = -2.9;
  b.add(boxGeo(V(c0, 0.53, -0.66), V(c1, 1.32, 0.66)), lam("boat" + cabin, () => ({ color: cabin })));
  b.add(boxGeo(V(c0 - 0.14, 1.32, -0.76), V(c1 + 0.14, 1.43, 0.76)), lam("boat" + trim, () => ({ color: trim })));
  for (let x = c0 + 0.3; x < c1 - 0.35; x += 0.75) for (const s of [-1, 1]) b.add(boxGeo(V(x, 0.8, s * 0.665 - 0.012), V(x + 0.4, 1.12, s * 0.665 + 0.012)), lam("boatWin", () => ({ color: "#33405a" })));
  b.add(new THREE.CylinderGeometry(0.045, 0.06, 1.5, 8).translate(-2.1, 1.25, 0), lam("boatMast", () => ({ color: "#8a6448" })));
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8).rotateZ(-0.6).translate(0.02, 0.62, 0), lam("boat" + trim, () => ({ color: trim })));
  b.build(g, true);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
  return g;
};
const car = (col: string) => {
  const b = new Batch(), g = new THREE.Group();
  b.add(boxGeo(V(-0.85, 0.35, -1.7), V(0.85, 0.95, 1.7)), lam("car" + col, () => ({ color: col })));
  b.add(boxGeo(V(-0.78, 0.95, -0.9), V(0.78, 1.5, 0.75)), lam("carGlass", () => ({ color: "#a8cce8" })));
  b.add(boxGeo(V(-0.82, 1.5, -0.8), V(0.82, 1.6, 0.65)), lam("car" + col, () => ({ color: col })));
  for (const x of [-0.85, 0.85]) for (const z of [-1.1, 1.1]) b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14).rotateZ(Math.PI / 2).translate(x, 0.34, z), lam("tyre", () => ({ color: "#26242c" })));
  for (const x of [-0.55, 0.55]) for (const s of [-1, 1]) b.add(boxGeo(V(x - 0.17, 0.6, s * 1.7 - 0.02), V(x + 0.17, 0.76, s * 1.7 + 0.02)), lam("carLamp" + s, () => ({ color: s > 0 ? "#fff3c0" : "#e2453c" })));
  b.build(g, true);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
  return g;
};
const arrowBar = () => {
  const g = new THREE.Group(), m = flat("#ffd23a");
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8).rotateZ(Math.PI / 2), m);
  const a = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12).rotateZ(Math.PI / 2), m), b = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12).rotateZ(-Math.PI / 2), m);
  g.add(bar, a, b); for (const o of g.children) o.layers.set(NOINK);
  return { g, set: (len: number) => { bar.scale.x = Math.max(0.01, len - 0.3); a.position.x = -len / 2 + 0.17; b.position.x = len / 2 - 0.17; const k = Math.min(1, len / 0.7); a.scale.setScalar(k); b.scale.setScalar(k); } };
};

export class Hero {
  group = new THREE.Group();
  private wave = new Hump(HW * 2 - 0.06);
  private tankWave = new Hump(0.69, 64, 8);
  private boat = boat("#2f5f4a", "#c0453a", "#f0e2c0");
  private narrow = boat("#2a4f9a", "#f2c230", "#c0453a", 7);
  private tow = new Strand(16, 0.03, 0.03, lam("towRope", () => ({ color: "#d8bd88" })), 1);
  private mL = arrowBar(); private mH = arrowBar();
  private reels: THREE.Group[] = [];
  private ribbons: THREE.Group[] = [];
  private cars: THREE.Group[] = [];
  constructor() {
    const G = this.group;
    G.add(this.wave.group, this.tankWave.group, this.boat, this.narrow, this.tow.mesh, this.mL.g, this.mH.g);
    for (const [x, y, z] of REELS) {
      const g = new THREE.Group(), b = new Batch();
      b.add(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 28).rotateX(Math.PI / 2), lam("reel", () => ({ color: "#e8e4da" })));
      b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.055, 24).rotateX(Math.PI / 2), lam("tape", () => ({ color: "#7a4a2e" })));
      for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(0.06, 0.3, 0.02).translate(0, 0, 0.032).rotateZ((k * TAU) / 6), lam("spoke", () => ({ color: "#c9c4b8" })));
      b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12).rotateX(Math.PI / 2), lam("hub", () => ({ color: "#d6323a" })));
      b.build(g, false); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
      g.position.set(COMP[0] + x, COMP[1] + y, COMP[2] + z); this.reels.push(g); G.add(g);
    }
    for (const s of [-1, 1]) {
      const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.02).translate(-s * 0.85, 0, 0), lam("ribbon", () => ({ color: "#d6323a" })));
      m.castShadow = true; g.add(m); g.position.set(AQ[0] + s * 1.7, AQ[1] + DECK + 1.02, AQ[2] + 4.7); this.ribbons.push(g); G.add(g);
    }
    ["#d6323a", "#f2c230", "#2a6cc8", "#f4f1ea", "#2f9a5a", "#7a4aa8", "#e8792e", "#35b0c0"].forEach((c) => { const o = car(c); this.cars.push(o); G.add(o); });
  }
  update(id: number, p: PropPose) {
    const aq = id >= 17, w = p.wave;
    // the wave
    this.wave.set(w.h, w.len, id === 8 || id === 18);
    if (!(id === 1 || (id >= 4 && id <= 8) || id === 18)) this.wave.group.visible = false;
    this.wave.group.scale.z = aq ? 5.9 / (HW * 2 - 0.06) : 1;
    this.wave.group.position.set(w.x, aq ? AQ[1] + DECK - 0.28 : WY, w.z); this.wave.group.rotation.y = w.yaw;
    // the tank wave
    this.tankWave.set(id === 9 ? 0.15 : 0, 0.34);
    this.tankWave.group.position.set(TANK[0] + p.tank * 0.9, TANK[1] + 0.935, TANK[2] - 0.575);
    // boats
    const bob = p.boat.bob * Math.sin(p.t * 3.1);
    this.boat.visible = p.boat.show && !aq;
    this.boat.position.set(p.boat.x, WY + bob, 1.2);
    this.narrow.visible = id === 18;
    this.narrow.position.set(p.boat.x + 5.5, AQ[1] + DECK - 0.28 + bob, AQ[2] - 1.5); this.narrow.scale.set(0.8, 0.9, 0.9);
    // the tow rope from the mast to the second horse's collar (shot 3-4)
    this.tow.mesh.visible = id === 3 || id === 4;
    if (this.tow.mesh.visible) {
      const a = new THREE.Vector3(p.boat.x - 2.1, WY + 1.95, 1.2), b = new THREE.Vector3(p.boat.x + 7.9, D0 + 1.55, PATH_Z - 0.2);
      const sag = 0.15 + 0.85 * (1 - p.tow), pts: THREE.Vector3[] = [];
      for (let i = 0; i < 16; i++) { const k = i / 15; pts.push(new THREE.Vector3().lerpVectors(a, b, k).add(new THREE.Vector3(0, -sag * Math.sin(Math.PI * k), 0))); }
      this.tow.set(pts);
    }
    // measuring arrows: 30 feet along the hump, a foot or so up it
    this.mL.g.visible = p.measure > 0.02;
    this.mH.g.visible = p.measureH > 0.02;
    if (this.mL.g.visible) { this.mL.g.position.set(w.x, WY + w.h + 0.55, 0); this.mL.set(8.2 * p.measure); }
    if (this.mH.g.visible) { this.mH.g.position.set(w.x, WY + (w.h * p.measureH) / 2, -HW + 0.5); this.mH.g.rotation.z = Math.PI / 2; this.mH.set(w.h * p.measureH + 0.1); }
    // reels, ribbon, cars
    this.reels.forEach((r, i) => { r.visible = id === 15; r.rotation.z = -p.reel * (1 + 0.15 * i); });
    this.ribbons.forEach((r, i) => { r.visible = id === 17; r.rotation.z = (i ? 1 : -1) * 1.35 * p.ribbon; });
    this.cars.forEach((c, i) => {
      c.visible = aq;
      const lane = i % 2 ? 1 : -1, x = AQ[0] + lane * (i % 4 < 2 ? 1.9 : 5.6), speed = 7 + (i % 3);
      const z = ((((p.cars * speed + i * 11.7) % 70) + 70) % 70) - 26;
      c.position.set(x, AQ[1], AQ[2] + (lane > 0 ? z : 18 - z)); c.rotation.y = lane > 0 ? 0 : Math.PI;
    });
  }
}
