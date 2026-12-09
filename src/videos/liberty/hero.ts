// The hero of "A Wagon Gone With the Wind", posed every frame from story.ts: Stevin's sailing wagon (our own storybook
// version). A long boat-shaped wooden body, painted, on four big spoked wheels, a railed deck; a tall mainmast and a
// shorter foremast, each with a square sail on a yard that bellies forward (+x) when it fills with wind; an
// orange-white-blue pennant streaming off the masthead; a tiller at the stern. The group origin is the sand under the
// wagon's centre; it sails toward +x. Parked, it leaves two wheel tracks in the sand running off toward +x (shot 20).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex, planksHD, rep } from "../../engine/paint";
import { D0, DECK_Y, WAG_L, WAG_B, WHEEL_R, PARK, PropPose } from "./story";

const wood = () => lam("wagWood", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#b07a4e" }));
const woodD = () => lam("wagWoodD", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#6e4a32" }));
const deckM = () => lam("wagDeck", () => ({ map: rep(planksHD(), 1.0, 0.5), color: "#d4a676" }));
const paint = () => lam("wagPaint", () => ({ color: "#2f6a8a" }));
const trim = () => lam("wagTrim", () => ({ color: "#e8b440" }));
const ironM = () => lam("wagIron", () => ({ color: "#3e3a40" }));
const flagTex = () => ctex("prinsenvlag", 256, 128, (g) => {
  for (const [i, c] of ["#f08a24", "#f4f1ea", "#2a5aa8"].entries()) { g.fillStyle = c; g.fillRect(0, (i * 128) / 3, 256, 128 / 3 + 1); }
});
const sailTex = () => ctex("sailCloth", 256, 256, (g) => {
  g.fillStyle = "#f2e8d2"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(150,120,80,0.28)"; g.lineWidth = 3;
  for (let x = 32; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.strokeStyle = "rgba(120,90,60,0.5)"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248);
});

/** a sail: a plane in the yz plane (width along z, height along y) whose middle bellies toward +x by `fill` */
class Sail {
  mesh: THREE.Mesh; private base: Float32Array; private w: number; private h: number;
  constructor(w: number, h: number) {
    const g = new THREE.PlaneGeometry(w, h, 10, 12).rotateY(Math.PI / 2);
    this.base = (g.attributes.position.array as Float32Array).slice();
    this.w = w; this.h = h;
    this.mesh = new THREE.Mesh(g, lam("wagSail", () => ({ map: sailTex(), color: "#ffffff", side: THREE.DoubleSide })));
    this.mesh.castShadow = true; this.mesh.receiveShadow = true;
  }
  pose(fill: number, t: number) {
    const p = this.mesh.geometry.attributes.position as THREE.BufferAttribute, a = p.array as Float32Array;
    for (let i = 0; i < p.count; i++) {
      const y = this.base[i * 3 + 1], z = this.base[i * 3 + 2], u = z / (this.w / 2), v = y / (this.h / 2);
      const belly = (1 - u * u) * (1 - 0.6 * (v - 0.2) * (v - 0.2));
      const flap = (1 - fill) * 0.06 * Math.sin(t * 9 + u * 3 + v * 2);
      a[i * 3] = this.base[i * 3] + Math.max(0, belly) * (0.15 + 0.85 * fill) * this.w * 0.2 + flap;
    }
    p.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

export class Hero {
  group = new THREE.Group();
  private wagon = new THREE.Group();
  private wheels: THREE.Group[] = [];
  private sails: Sail[] = [];
  private pennant: THREE.Mesh;
  private tracks: THREE.Group;
  constructor() {
    this.group.add(this.wagon);
    const b = new Batch(), I = new THREE.Matrix4();
    const L = WAG_L, B = WAG_B, H = DECK_Y;
    // the body: a boat-shaped hull (a box with a raised, pointed bow), painted sides with a gold rubbing strake
    const hull = new THREE.Shape();
    hull.moveTo(-L / 2, -B / 2); hull.lineTo(L / 2 - 1.2, -B / 2); hull.quadraticCurveTo(L / 2 + 0.2, -B / 2 + 0.2, L / 2 + 0.4, 0);
    hull.quadraticCurveTo(L / 2 + 0.2, B / 2 - 0.2, L / 2 - 1.2, B / 2); hull.lineTo(-L / 2, B / 2); hull.lineTo(-L / 2, -B / 2);
    const hg = new THREE.ExtrudeGeometry(hull, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
    hg.rotateX(-Math.PI / 2).translate(0, H - 0.75, 0);
    b.add(hg, paint(), I);
    b.add(new THREE.BoxGeometry(L - 0.2, 0.06, B - 0.16).translate(-0.1, H + 0.16, 0), deckM(), I);
    for (const s of [-1, 1]) {
      b.add(new THREE.BoxGeometry(L - 0.6, 0.12, 0.06).translate(-0.3, H - 0.05, s * (B / 2 + 0.02)), trim(), I);
      // rails: posts and a top rail along both sides
      for (let k = 0; k <= 8; k++) b.add(new THREE.BoxGeometry(0.06, 0.55, 0.06).translate(-L / 2 + 0.15 + k * ((L - 1.4) / 8), H + 0.45, s * (B / 2 - 0.08)), woodD(), I);
      b.add(new THREE.BoxGeometry(L - 1.2, 0.07, 0.09).translate(-0.5, H + 0.72, s * (B / 2 - 0.08)), wood(), I);
    }
    b.add(new THREE.BoxGeometry(0.06, 0.55, B - 0.2).translate(-L / 2 + 0.1, H + 0.45, 0), woodD(), I);
    b.add(new THREE.BoxGeometry(0.09, 0.07, B - 0.1).translate(-L / 2 + 0.1, H + 0.72, 0), wood(), I);
    // undercarriage: two axle beams
    for (const x of [-L / 2 + 1.0, L / 2 - 1.4]) b.add(new THREE.BoxGeometry(0.22, 0.22, B + 0.5).translate(x, WHEEL_R, 0), woodD(), I);
    // masts and yards
    const mast = (x: number, h: number) => { b.add(new THREE.CylinderGeometry(0.08, 0.12, h, 12).translate(x, H + h / 2, 0), wood(), I); b.add(new THREE.SphereGeometry(0.13, 10, 8).translate(x, H + h + 0.05, 0), trim(), I); };
    mast(0.3, 7.6); mast(2.1, 5.6);
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 4.0, 8).rotateX(Math.PI / 2).translate(0.32, H + 7.0, 0), woodD(), I);
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 8).rotateX(Math.PI / 2).translate(2.12, H + 5.1, 0), woodD(), I);
    // stays from the mastheads to bow and stern
    const stay = (a: THREE.Vector3, c: THREE.Vector3) => { const d = c.clone().sub(a), g = new THREE.CylinderGeometry(0.012, 0.012, d.length(), 4); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(a.x, a.y, a.z); b.add(g, ironM(), I); };
    stay(new THREE.Vector3(0.3, H + 7.5, 0), new THREE.Vector3(L / 2 + 0.3, H + 0.3, 0));
    stay(new THREE.Vector3(0.3, H + 7.5, 0), new THREE.Vector3(-L / 2 + 0.1, H + 0.7, 0));
    // the tiller at the stern: a post and a long bar
    b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8).translate(-L / 2 + 0.6, H + 0.45, 0), woodD(), I);
    b.add(new THREE.BoxGeometry(1.2, 0.07, 0.07).translate(-L / 2 + 0.05, H + 0.85, 0), wood(), I);
    b.build(this.wagon, true);
    // the sails: main on the mainmast, fore on the foremast (forward of each mast)
    const main = new Sail(3.8, 5.2), fore = new Sail(2.6, 3.6);
    main.mesh.position.set(0.42, H + 4.3, 0); fore.mesh.position.set(2.22, H + 3.2, 0);
    this.sails.push(main, fore);
    this.wagon.add(main.mesh, fore.mesh);
    // the pennant streaming forward off the masthead
    this.pennant = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5, 8, 1).translate(0.7, 0, 0), lam("wagFlag", () => ({ map: flagTex(), color: "#ffffff", side: THREE.DoubleSide })));
    this.pennant.position.set(0.3, H + 7.75, 0); this.wagon.add(this.pennant);
    // the wheels: rim, hub and eight spokes each, spinning about z
    for (const x of [-L / 2 + 1.0, L / 2 - 1.4]) for (const s of [-1, 1]) {
      const w = new THREE.Group(), wb = new Batch();
      wb.add(new THREE.TorusGeometry(WHEEL_R - 0.06, 0.07, 8, 28), woodD(), I);
      wb.add(new THREE.TorusGeometry(WHEEL_R - 0.01, 0.03, 6, 28), ironM(), I);
      wb.add(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12).rotateX(Math.PI / 2), woodD(), I);
      for (let k = 0; k < 8; k++) wb.add(new THREE.BoxGeometry(0.05, WHEEL_R * 2 - 0.16, 0.05).rotateZ((k * Math.PI) / 8), wood(), I);
      wb.build(w, true);
      w.position.set(x, WHEEL_R, s * (B / 2 + 0.28));
      this.wheels.push(w); this.wagon.add(w);
    }
    this.wagon.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    // the tracks: two shallow dark ruts from the park spot off toward +x
    this.tracks = new THREE.Group();
    const rut = lam("wagRut", () => ({ color: "#9a7c56" }));
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.16).rotateX(-Math.PI / 2), rut);
      m.position.set(PARK[0] - 1.6 + 200, D0 + 0.012, s * (B / 2 + 0.28)); m.receiveShadow = true;
      this.tracks.add(m);
    }
    this.group.add(this.tracks);
  }
  update(_id: number, p: PropPose) {
    this.wagon.visible = p.show;
    this.tracks.visible = p.tracks;
    if (!p.show) return;
    this.wagon.position.set(p.x, D0, 0);
    // a little bounce over the sand when moving
    const moving = Math.abs(p.spin) > 0 && p.fill > 0.5;
    this.wagon.position.y = D0 + (moving ? 0.025 * Math.sin(p.t * 17) : 0);
    this.wagon.rotation.z = moving ? 0.006 * Math.sin(p.t * 11) : 0;
    for (const w of this.wheels) w.rotation.z = -p.spin;
    for (const s of this.sails) s.pose(p.fill, p.t);
    // the pennant ripples, streaming harder the fuller the sails
    const g = this.pennant.geometry.attributes.position as THREE.BufferAttribute, a = g.array as Float32Array;
    for (let i = 0; i < g.count; i++) { const x = a[i * 3]; a[i * 3 + 2] = (0.08 + 0.1 * p.fill) * Math.sin(x * 4 - p.t * 14) * (x / 1.4); }
    g.needsUpdate = true;
    this.pennant.rotation.z = -0.5 * (1 - p.fill);
  }
}
