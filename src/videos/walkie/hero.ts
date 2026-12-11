// The heroes of "The London Skyscraper That Melted a Car", posed every frame from story.ts: the tower (a glass slab whose
// south face is concave in plan and leans out toward the top, with a sky garden on its roof), the focused sunlight (thin
// glowing beams from the face down to one hot patch on Eastcheap), the parked Jaguar (its wing mirror drooping, its badge
// sagging, its side panels rippling), the barber's scorched doormat, the construction crane of 2013, the sunshade of
// metal fins, the cones closing the bays, and in Las Vegas the curved hotel and the blazing patch on its pool deck. Our
// own storybook versions, not scale models and no brand marks.
import * as THREE from "three";
import { lam } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { TOWER_H, halfW, faceZ, NORTH_Z, CAR, PATCH, BARBER, VEGAS, PropPose, clamp01, V3 } from "./story";

const TAU = Math.PI * 2;
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- textures ----------------
/** curtain-wall glass: blue-grey panes in pale mullions, sky reflected in soft diagonal sheens, a few panes catching the sun */
export const glassTex = (key: string, a: string, b: string) => ctex("glass" + key, 512, 1024, (g, r) => {
  g.scale(2, 2);
  const gr = g.createLinearGradient(0, 0, 256, 512); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(255,255,255,0.14)"; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x - 80, 512); g.lineTo(x - 140, 512); g.fill(); }
  for (let y = 0; y < 512; y += 16) for (let x = 0; x < 256; x += 16) {
    const v = r();
    g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "20,40,70"},${0.04 + 0.1 * r()})`; g.fillRect(x + 1, y + 1, 14, 14);
    if (v < 0.08) { g.fillStyle = "rgba(255,250,220,0.55)"; g.fillRect(x + 1, y + 1, 14, 14); }
    else if (v < 0.2) { g.fillStyle = "rgba(30,50,80,0.18)"; g.fillRect(x + 1, y + 1, 14, 14); }
  }
  g.fillStyle = "#e6ecf0";
  for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 1.5, 512);
  for (let y = 0; y < 512; y += 16) g.fillRect(0, y, 256, 1);
});
const stoneWall = () => ctex("towerSide", 256, 256, (g) => {
  g.fillStyle = "#c8ccd0"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#7f93a8"; for (let y = 8; y < 256; y += 32) for (let x = 8; x < 256; x += 32) g.fillRect(x, y, 20, 22);
});
const glowTex = () => ctex("hotPatch", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.35, "rgba(255,236,150,0.85)"); gr.addColorStop(0.7, "rgba(255,190,90,0.35)"); gr.addColorStop(1, "rgba(255,160,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const beamTex = () => ctex("beamGrad", 64, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,250,220,0.15)"); gr.addColorStop(1, "rgba(255,240,170,0.9)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = h; g.fillRect(0, 0, 64, 256);
});

// ---------------- the curved slab ----------------
type Slab = { H: number; hw: (y: number) => number; face: (y: number, x: number) => number; north: (y: number) => number };
const grid = (nx: number, ny: number, at: (i: number, j: number) => [number, number, number, number, number]) => {
  const pos: number[] = [], uv: number[] = [];
  const P = (i: number, j: number) => at(i, j);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    for (const v of [a, b, c, a, c, d]) { pos.push(v[0], v[1], v[2]); uv.push(v[3], v[4]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
};
/** the slab's south face (glass), two sides, north face and roof; faces wound so their normals point outward */
export const slab = (S: Slab, glass: THREE.Material, side: THREE.Material, roof: THREE.Material) => {
  const grp = new THREE.Group(), NX = 28, NY = 30;
  const y = (j: number) => (j / NY) * S.H;
  // south: x from +w to -w so the normal points to +z
  grp.add(new THREE.Mesh(grid(NX, NY, (i, j) => { const yy = y(j), w = S.hw(yy), x = w - (2 * w * i) / NX; return [x, yy, S.face(yy, x), x / 24, yy / 32]; }), glass));
  // east (+x) and west (-x) sides
  grp.add(new THREE.Mesh(grid(6, NY, (i, j) => { const yy = y(j), w = S.hw(yy), z0 = S.face(yy, w), z1 = S.north(yy), z = z0 + ((z1 - z0) * i) / 6; return [w, yy, z, z / 8, yy / 8]; }), side));
  grp.add(new THREE.Mesh(grid(6, NY, (i, j) => { const yy = y(j), w = S.hw(yy), z1 = S.face(yy, -w), z0 = S.north(yy), z = z0 + ((z1 - z0) * i) / 6; return [-w, yy, z, z / 8, yy / 8]; }), side));
  // north: x from -w to +w so the normal points to -z
  grp.add(new THREE.Mesh(grid(8, NY, (i, j) => { const yy = y(j), w = S.hw(yy), x = -w + (2 * w * i) / 8; return [x, yy, S.north(yy), x / 8, yy / 8]; }), side));
  // the roof: a fan from the middle
  const H = S.H, w = S.hw(H), pts: [number, number][] = [];
  for (let i = 0; i <= NX; i++) { const x = -w + (2 * w * i) / NX; pts.push([x, S.face(H, x)]); }
  pts.push([w, S.north(H)], [-w, S.north(H)]);
  const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length, pos: number[] = [];
  for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; pos.push(0, H, cz, b[0], H, b[1], a[0], H, a[1]); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  rg.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); rg.computeVertexNormals();
  const rm = new THREE.Mesh(rg, roof); rm.material.side = THREE.DoubleSide; grp.add(rm);
  grp.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return grp;
};

const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
};

export class Hero {
  group = new THREE.Group();
  private car = new THREE.Group();
  private mirrors: { g: THREE.Group; head: THREE.Mesh; side: number }[] = [];
  private drips: { drips: THREE.Mesh[]; hot: THREE.MeshLambertMaterial }[] = [];
  private badge: THREE.Mesh;
  private warp: THREE.Mesh; private warpBase: Float32Array;
  private mat: THREE.Mesh;
  private patch: THREE.Mesh; private beams: THREE.Mesh[] = []; private beamSrc: V3[] = [];
  private vPatch: THREE.Mesh; private vBeams: THREE.Mesh[] = []; private vSrc: V3[] = [];
  private crane = new THREE.Group();
  private fins: { m: THREE.Mesh; k: number }[] = [];
  private cones: { m: THREE.Object3D; k: number }[] = [];

  constructor() {
    const G = this.group;
    // ---- the Walkie-Talkie ----
    const T: Slab = { H: TOWER_H, hw: halfW, face: faceZ, north: NORTH_Z };
    G.add(slab(T, lam("wtGlass", () => ({ map: glassTex("wt", "#9cc0dc", "#6f97bc"), color: "#ffffff", emissive: "#2c4a62", side: THREE.DoubleSide })),
      lam("wtSide", () => ({ map: stoneWall(), color: "#ffffff", side: THREE.DoubleSide })), lam("wtRoof", () => ({ color: "#6a9a5a" }))));
    // the sky garden's glass hood on the roof
    const hood = box(halfW(TOWER_H) * 1.6, 6, 30, lam("wtHood", () => ({ color: "#b8d4e8", emissive: "#1a2a36" })), 0, TOWER_H + 3, -35);
    G.add(hood);
    // ---- the focused sunlight ----
    const add = THREE.AdditiveBlending;
    this.patch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: add, fog: false }));
    this.patch.layers.set(NOINK); this.patch.renderOrder = 4; G.add(this.patch);
    const bt = beamTex();
    for (let k = 0; k < 16; k++) {
      const yy = 20 + 110 * hash(k, 1), x = (hash(k, 2) - 0.5) * 1.6 * halfW(yy);
      this.beamSrc.push([x, yy, faceZ(yy, x) + 0.3]);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, blending: add, side: THREE.DoubleSide, fog: false }));
      m.layers.set(NOINK); m.renderOrder = 3; this.beams.push(m); G.add(m);
    }
    // ---- the Jaguar: a long, low saloon in racing green (no badge marks) ----
    const paint = lam("jagPaint", () => ({ color: "#2f8a5a" })), glassC = lam("jagGlass", () => ({ color: "#2a3a4c" })), chrome = lam("jagChrome", () => ({ color: "#d8dce0" }));
    const tyre = lam("jagTyre", () => ({ color: "#26262a" })), lampM = lam("jagLamp", () => ({ color: "#fff6d8", emissive: "#3a3628" }));
    const C = this.car;
    // long bonnet, low cabin set back, tapered tail; a chrome grille and round lamps
    C.add(box(5.0, 0.5, 1.86, paint, 0, 0.62, 0));
    C.add(box(1.9, 0.14, 1.7, paint, 1.45, 0.92, 0));
    C.add(box(1.0, 0.12, 1.66, paint, -1.95, 0.92, 0));
    C.add(box(2.0, 0.44, 1.56, glassC, -0.45, 1.1, 0));
    C.add(box(1.7, 0.07, 1.46, paint, -0.5, 1.34, 0));
    C.add(box(0.1, 0.42, 1.56, paint, 0.5, 1.1, 0), box(0.1, 0.42, 1.56, paint, -1.4, 1.1, 0), box(0.08, 0.42, 1.58, paint, -0.45, 1.1, 0));
    C.add(box(0.06, 0.3, 0.9, chrome, 2.51, 0.66, 0), box(0.1, 0.06, 1.9, chrome, 2.5, 0.4, 0), box(0.1, 0.06, 1.9, chrome, -2.5, 0.4, 0));
    for (const z of [0.66, -0.66]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 24).rotateZ(Math.PI / 2), lampM); l.position.set(2.5, 0.72, z); C.add(l);
      C.add(box(0.06, 0.1, 0.32, lam("jagTail", () => ({ color: "#c02a2a", emissive: "#300808" })), -2.51, 0.74, z));
    }
    for (const [x, z] of [[1.6, 0.86], [1.6, -0.86], [-1.6, 0.86], [-1.6, -0.86]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 36).rotateX(Math.PI / 2), tyre); w.position.set(x, 0.36, z); w.castShadow = true; C.add(w);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 24).rotateX(Math.PI / 2), chrome); h.position.set(x, 0.36, z); C.add(h);
    }
    // the wing mirrors: a pivot at each door, the head out on a stalk
    for (const side of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(0.85, 1.0, 0.93 * side);
      g.add(box(0.05, 0.05, 0.18, paint, 0, 0, 0.09 * side));
      const hot = new THREE.MeshLambertMaterial({ color: "#2f8a5a", emissive: "#000000" });
      const head = box(0.3, 0.2, 0.1, hot, 0, 0, 0.2 * side); g.add(head);
      const drips: THREE.Mesh[] = [];
      for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 1, 8).translate(0, -0.5, 0), hot); d.position.set(-0.1 + k * 0.065, -0.08, 0); head.add(d); drips.push(d); }
      this.drips.push({ drips, hot });
      head.add(box(0.2, 0.12, 0.01, chrome, -0.13, 0, 0));
      C.add(g); this.mirrors.push({ g, head, side });
    }
    // the badge on the nose
    this.badge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 16).rotateZ(Math.PI / 2), chrome);
    this.badge.position.set(2.5, 0.82, 0); C.add(this.badge);
    // the side panels facing the tower: a skin that ripples as it warps
    const wg = new THREE.PlaneGeometry(4.2, 0.56, 40, 6).rotateY(Math.PI);
    this.warp = new THREE.Mesh(wg, lam("jagPanel", () => ({ color: "#2f8a5a" }))); this.warp.position.set(0, 0.6, -0.945); C.add(this.warp);
    this.warpBase = Float32Array.from(wg.attributes.position.array as Float32Array);
    C.position.set(...CAR); G.add(C);
    const red = lam("busRed", () => ({ color: "#d22a2a" })), win = lam("busWin", () => ({ color: "#2a3a4c" })), cab = lam("cabBlack", () => ({ color: "#1e2026" }));
    const bus = new THREE.Group();
    bus.add(box(10.5, 4.1, 2.5, red, 0, 2.4, 0), box(10.3, 0.7, 2.54, win, 0, 2.2, 0), box(10.3, 0.7, 2.54, win, 0, 3.6, 0));
    for (const x of [3.6, -3.6]) for (const z of [1.15, -1.15]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 28).rotateX(Math.PI / 2), tyre); w.position.set(x, 0.5, z); bus.add(w); }
    bus.position.set(-26, 0, 23.6); G.add(bus);
    const taxi = new THREE.Group();
    taxi.add(box(4.4, 0.8, 1.8, cab, 0, 0.75, 0), box(2.3, 0.75, 1.7, cab, -0.3, 1.5, 0), box(2.1, 0.5, 1.72, win, -0.3, 1.45, 0), box(0.5, 0.18, 0.3, lam("taxiSign", () => ({ color: "#f2c230", emissive: "#3a2a00" })), -0.3, 1.97, 0));
    for (const x of [1.4, -1.4]) for (const z of [0.85, -0.85]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 28).rotateX(Math.PI / 2), tyre); w.position.set(x, 0.34, z); taxi.add(w); }
    taxi.position.set(18, 0, 23.4); G.add(taxi);
    // ---- the barber's doormat ----
    this.mat = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.75).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#8a6a44" }));
    this.mat.position.set(BARBER[0], 0.03, BARBER[2] - 0.6); this.mat.receiveShadow = true; G.add(this.mat);
    // ---- the 2013 crane on the roof ----
    const yel = lam("craneYel", () => ({ color: "#f2c230" }));
    this.crane.add(box(2, 34, 2, yel, 0, 17, 0), box(52, 1.6, 1.6, yel, 14, 34, 0), box(3.5, 2.6, 2.4, lam("craneCab", () => ({ color: "#e8e4da" })), -1, 31.5, 1.6), box(6, 3, 3, lam("craneWeight", () => ({ color: "#7a7e86" })), -10, 32.5, 0));
    this.crane.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 20, 6).translate(34, 24, 0), lam("craneCable", () => ({ color: "#3a3a40" }))));
    this.crane.position.set(6, TOWER_H, -36); G.add(this.crane);
    // ---- the sunshade: aluminium fins along the face, from 30 m to the top ----
    const fin = lam("finAlu", () => ({ color: "#dfe3e6", side: THREE.DoubleSide }));
    const N = 30;
    for (let k = 0; k < N; k++) {
      const yy = 30 + (k / (N - 1)) * (TOWER_H - 34), w = halfW(yy), pos: number[] = [];
      const S = 24;
      for (let i = 0; i < S; i++) {
        const x0 = -w + (2 * w * i) / S, x1 = -w + (2 * w * (i + 1)) / S, z0 = faceZ(yy, x0), z1 = faceZ(yy, x1);
        pos.push(x0, yy, z0, x1, yy, z1, x1, yy, z1 + 1.4, x0, yy, z0, x1, yy, z1 + 1.4, x0, yy, z0 + 1.4);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, fin); m.castShadow = true; G.add(m); this.fins.push({ m, k: k / N });
    }
    // ---- cones and barriers along the bays ----
    const orange = lam("cone", () => ({ color: "#f07a28" })), white = lam("coneBand", () => ({ color: "#f4f4f0" }));
    for (let k = 0; k < 12; k++) {
      const c = new THREE.Group();
      c.add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.7, 14).translate(0, 0.37, 0), orange));
      c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.14, 0.1, 14).translate(0, 0.4, 0), white));
      c.add(box(0.44, 0.04, 0.44, orange, 0, 0.02, 0));
      c.position.set(CAR[0] - 12 + k * 2.2, 0, CAR[2] + 0.9); this.cones.push({ m: c, k: k / 12 }); G.add(c);
    }
    for (const x of [-13.5, 13.5]) {
      const b = new THREE.Group();
      b.add(box(0.1, 0.9, 0.1, white, 0, 0.45, -0.9), box(0.1, 0.9, 0.1, white, 0, 0.45, 0.9), box(0.12, 0.28, 2.0, lam("barRed", () => ({ color: "#d8343a" })), 0, 0.8, 0));
      b.position.set(CAR[0] + x, 0, CAR[2]); this.cones.push({ m: b, k: x < 0 ? 0 : 0.95 }); G.add(b);
    }
    // ---- Las Vegas: the curved hotel ----
    const V: Slab = {
      H: 110, hw: (yy) => 34 + 0 * yy,
      face: (yy, x) => -18 - 11 * (1 - (x / 34) ** 2) + 2 * (yy / 110),
      north: () => -44,
    };
    const hotel = slab(V, lam("vdGlass", () => ({ map: glassTex("vd", "#a8c4d8", "#7c9cb4"), color: "#ffffff", emissive: "#2a2a30", side: THREE.DoubleSide })),
      lam("vdSide", () => ({ color: "#d8c8ae", side: THREE.DoubleSide })), lam("vdRoof", () => ({ color: "#c8b89c" })));
    hotel.position.set(...VEGAS); G.add(hotel);
    this.vPatch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: add, fog: false }));
    this.vPatch.layers.set(NOINK); this.vPatch.renderOrder = 4; G.add(this.vPatch);
    for (let k = 0; k < 14; k++) {
      const yy = 15 + 90 * hash(k, 7), x = (hash(k, 8) - 0.5) * 60;
      this.vSrc.push([VEGAS[0] + x, yy, VEGAS[2] + V.face(yy, x) + 0.3]);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, blending: add, side: THREE.DoubleSide, fog: false }));
      m.layers.set(NOINK); m.renderOrder = 3; this.vBeams.push(m); G.add(m);
    }
  }

  /** stretch a unit beam plane from a to b, turned to face the camera's side as well as it can (crossed pair look) */
  private aim(m: THREE.Mesh, a: V3, b: V3, w0: number, k: number) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    m.position.copy(B); m.scale.set(w0, L, 1);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().negate().normalize());
    m.rotateY(k * 1.3);
  }

  update(id: number, p: PropPose) {
    const t = p.t;
    // the focused light: beams from the face, converging on the patch
    const px = PATCH[0] + p.spot, pz = PATCH[2];
    const on = p.beam > 0.01;
    this.patch.visible = on;
    if (on) {
      const s = 3 + 2.6 * p.beam;
      this.patch.position.set(px, PATCH[1], pz); this.patch.scale.set(s * 1.4, 1, s);
      (this.patch.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 0.35 + 0.75 * p.beam) * (0.92 + 0.08 * Math.sin(t * 13));
    }
    this.beams.forEach((m, k) => {
      m.visible = on;
      if (!on) return;
      this.aim(m, this.beamSrc[k], [px + (hash(k, 3) - 0.5) * 1.4, 0.05, pz + (hash(k, 4) - 0.5) * 1.0], 0.3 + 0.3 * hash(k, 5), k);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.2 + 0.45 * p.beam;
    });
    // the car: parks, then wilts
    const carOn = id <= 20 || id === 24;
    this.car.visible = carOn;
    this.car.position.set(CAR[0] + p.carX, 0, CAR[2]);
    const mlt = p.melt;
    for (const m of this.mirrors) {
      m.g.rotation.set(0.15 * mlt * m.side, 0, 0);
      m.head.rotation.set(0.9 * mlt * m.side, 0, 0.25 * mlt);
      m.head.scale.set(1 - 0.15 * mlt, 1 + 1.6 * mlt, 1 - 0.3 * mlt);
      m.head.position.set(0, -0.12 * mlt, (0.2 - 0.06 * mlt) * m.side);
    }
    for (const d of this.drips) {
      d.hot.emissive.setRGB(0.9 * mlt * (0.85 + 0.15 * Math.sin(t * 9)), 0.32 * mlt, 0.04 * mlt);
      d.drips.forEach((m, k) => { const L = Math.max(0.001, mlt * (0.12 + 0.18 * hash(k, 21)) * (0.8 + 0.2 * Math.sin(t * 3 + k))); m.scale.set(1, L, 1); m.visible = mlt > 0.05; });
    }
    this.badge.scale.set(1, 1 + 0.9 * p.badge, 1 - 0.3 * p.badge);
    this.badge.position.set(2.5, 0.82 - 0.09 * p.badge, 0); this.badge.rotation.set(0, 0, -0.5 * p.badge);
    const pos = this.warp.geometry.attributes.position as THREE.BufferAttribute, b = this.warpBase;
    for (let i = 0; i < pos.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1];
      pos.setZ(i, b[i * 3 + 2] + p.warp * (0.05 * Math.sin(x * 5.3 + y * 3) + 0.035 * Math.sin(x * 11 - y * 7)) * (0.6 + 0.4 * Math.cos(x * 0.7)));
    }
    pos.needsUpdate = true; this.warp.geometry.computeVertexNormals();
    // the doormat browns to a scorch
    (this.mat.material as THREE.MeshLambertMaterial).color.set("#8a6a44").lerp(new THREE.Color("#2a2420"), clamp01(p.mat));
    this.crane.visible = p.crane;
    for (const f of this.fins) f.m.visible = f.k < p.fins;
    for (const c of this.cones) { c.m.visible = c.k < p.cones; c.m.scale.setScalar(Math.min(1, (p.cones - c.k) * 14 + 0.01)); }
    // Las Vegas
    const vOn = p.vegas > 0.01;
    this.vPatch.visible = vOn;
    const vx = VEGAS[0] + 2, vz = VEGAS[2] + 6;
    if (vOn) {
      const s = 4 + 4 * p.vegas;
      this.vPatch.position.set(vx, 0.06, vz); this.vPatch.scale.set(s * 1.5, 1, s);
      (this.vPatch.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 0.3 + 0.8 * p.vegas) * (0.9 + 0.1 * Math.sin(t * 15));
    }
    this.vBeams.forEach((m, k) => {
      m.visible = vOn;
      if (!vOn) return;
      this.aim(m, this.vSrc[k], [vx + (hash(k, 9) - 0.5) * 2, 0.05, vz + (hash(k, 10) - 0.5) * 1.6], 1.2 + hash(k, 11), k);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.1 + 0.3 * p.vegas;
    });
    void TAU;
  }
}
