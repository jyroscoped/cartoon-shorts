// The sets of "He Jumped Backwards and Won", our own storybook versions: an Oregon high school's field in the 1960s
// (grass, a cinder running track, wooden bleachers, the brick school, a chain fence, pines and blue mountains), and a
// big stadium in Mexico City (the same track, sloping stands packed with a painted crowd, floodlight towers, flags,
// dry hills beyond). The high jump rigs are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, grassHD, jit } from "../../engine/paint";
import { D0, SCHOOL, STADIUM, PropPose, V3 } from "./story";
import { Hero } from "./hero";

const TAU = Math.PI * 2;
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
/** ground height (flat fields) */
export const hgt = (_x: number, _z: number) => 0;

/** the cinder track: a red oval ring with white lane lines (painted once) */
const trackTex = () => ctex("trackRing", 1024, 64, (g, r) => {
  g.fillStyle = "#b8503a"; g.fillRect(0, 0, 1024, 64);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,30,20,0.18)" : "rgba(240,180,150,0.14)"; g.fillRect(r() * 1024, r() * 64, 3, 2); }
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const y of [2, 13, 24, 35, 46, 60]) g.fillRect(0, y, 1024, 2);
});
const track = (b: Batch, c: V3) => {
  // an oval: two straights of 80 m and two half circles of radius 30 (inner) .. 37 (outer)
  const pts = 160, inner: THREE.Vector3[] = [], outer: THREE.Vector3[] = [];
  const P = (u: number, r: number) => {
    const L = 80, per = 2 * L + 2 * Math.PI * 33, s = u * per;
    if (s < L) return [c[0] - L / 2 + s, c[2] + r];
    if (s < L + Math.PI * 33) { const a = (s - L) / 33; return [c[0] + L / 2 + r * Math.sin(a), c[2] + r * Math.cos(a)]; }
    if (s < 2 * L + Math.PI * 33) return [c[0] + L / 2 - (s - L - Math.PI * 33), c[2] - r];
    const a = (s - 2 * L - Math.PI * 33) / 33; return [c[0] - L / 2 - r * Math.sin(a), c[2] - r * Math.cos(a)];
  };
  for (let i = 0; i <= pts; i++) { const u = i / pts, a = P(u, 30), o = P(u, 37); inner.push(V(a[0], D0 + 0.012, a[1])); outer.push(V(o[0], D0 + 0.012, o[1])); }
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= pts; i++) { pos.push(inner[i].x, inner[i].y, inner[i].z, outer[i].x, outer[i].y, outer[i].z); uv.push(i * 0.25, 0, i * 0.25, 1); }
  for (let i = 0; i < pts; i++) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { const n = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < n.count; i++) n.setY(i, -n.getY(i)); }
  b.add(g, lam("track", () => ({ map: rep(trackTex(), 1, 1), side: THREE.DoubleSide })));
};
/** the high jump apron: a tan fan of packed cinders in front of the bar */
const apron = (b: Batch, c: V3, col: string) => {
  b.add(new THREE.CircleGeometry(14, 40, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(c[0] + 0.4, D0 + 0.01, c[2]), lam("apron" + col, () => ({ color: col })));
};
const grassField = (root: THREE.Object3D, c: V3, col: string) => {
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), lam("field" + col, () => ({ map: rep(grassHD(), 120, 120), color: col })));
  gr.position.set(c[0], D0 - 0.01, c[2]); gr.receiveShadow = true; root.add(gr);
  // mown stripes on the infield
  const st = new THREE.Mesh(new THREE.PlaneGeometry(80, 60).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: rep(ctex("mown", 64, 512, (g) => { for (let y = 0; y < 512; y += 64) { g.fillStyle = (y / 64) % 2 ? "rgba(255,255,255,0.10)" : "rgba(0,40,0,0.06)"; g.fillRect(0, y, 64, 64); } }), 1, 1), transparent: true, depthWrite: false }));
  st.position.set(c[0] + 10, D0 + 0.005, c[2] - 20); st.rotation.y = Math.PI / 2; root.add(st);
};

// ---------------- the school (Oregon, 1960s) ----------------
const buildSchool = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1963), c = SCHOOL, T0: V3 = [c[0] + 10, D0, c[2] - 20];
  grassField(root, c, "#9cc46e");
  track(b, T0);
  apron(b, c, "#d8b07a");
  // wooden bleachers along the home straight (+z), five rising benches
  for (let k = 0; k < 5; k++) {
    const z = c[2] + 20 + k * 0.9, y = D0 + 0.45 + k * 0.5;
    b.add(new THREE.BoxGeometry(30, 0.08, 0.5).translate(c[0] + 2, y, z), wood());
    b.add(new THREE.BoxGeometry(30, 0.5 + k * 0.5, 0.06).translate(c[0] + 2, D0 + (0.5 + k * 0.5) / 2, z + 0.3), woodD());
  }
  for (let x = -13; x <= 17; x += 3) b.add(new THREE.BoxGeometry(0.12, 2.8, 0.12).translate(c[0] + x, D0 + 1.4, c[2] + 24.2), woodD());
  // the brick school beyond the bleachers, a gym, a flagpole
  for (const [x, z, w, h, si] of [[-30, 70, 40, 11, 2], [16, 72, 30, 9, 4], [50, 66, 22, 13, 1]] as const) house(b, c[0] + x, c[2] + z, Math.PI, w, 14, h, si);
  b.add(new THREE.CylinderGeometry(0.08, 0.1, 14, 8).translate(c[0] - 6, D0 + 7, c[2] + 52), iron());
  b.add(new THREE.BoxGeometry(0.04, 1.4, 2.4).translate(c[0] - 6, D0 + 13, c[2] + 53.2), lam("flagBlue", () => ({ color: "#2f5aa8", side: THREE.DoubleSide })));
  // a chain fence round the field
  for (let x = -60; x <= 80; x += 3) { b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6).translate(c[0] + x, D0 + 0.9, c[2] - 64), iron()); }
  b.add(new THREE.BoxGeometry(140, 1.7, 0.02).translate(c[0] + 10, D0 + 0.9, c[2] - 64), lam("chainFence", () => ({ color: "#a8b0b8", transparent: true, opacity: 0.35 })));
  // tall pines all round and blue mountains far off
  for (let i = 0; i < 90; i++) {
    const a = r() * TAU, d = 85 + r() * 80, x = c[0] + 10 + Math.cos(a) * d * 1.2, z = c[2] - 20 + Math.sin(a) * d;
    if (inTheWay(x - 3, x + 3, D0, D0 + 20, z - 3, z + 3, true)) continue;
    prop(b, kit, i % 4 ? "tree_cone" : "tree_default", x, D0, z, 14 + r() * 8, r() * 6);
  }
  const mt = [lam("mtA", () => ({ color: "#7d93b8" })), lam("mtB", () => ({ color: "#8ea4c6" }))];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, d = 420 + 40 * (i % 3); b.add(new THREE.ConeGeometry(90 + 30 * (i % 2), 80 + 30 * (i % 3), 6).translate(c[0] + Math.cos(a) * d, D0 + 30, c[2] + Math.sin(a) * d), mt[i % 2]); }
  b.build(root, true);
};

// ---------------- the stadium (Mexico City) ----------------
/** the painted crowd on the stands: rows of little heads and shirts */
const crowdTex = () => ctex("crowdStand", 512, 512, (g, r) => {
  g.fillStyle = "#8a8478"; g.fillRect(0, 0, 512, 512);
  const cols = ["#d6323a", "#f4f1ea", "#2f6fc0", "#e8b04a", "#4a8a5a", "#c25a7a", "#3a3a44", "#f2d27a"];
  for (let y = 20; y < 512; y += 42) {
    g.fillStyle = "#cfc6b4"; g.fillRect(0, y + 14, 512, 5);
    for (let x = 10 + (y % 84 ? 14 : 0); x < 512; x += 28) {
      if (x % 168 < 20) continue; // aisles
      g.fillStyle = jit(r, cols[Math.floor(r() * cols.length)], 0.1); g.fillRect(x - 9, y, 19, 14);
      g.fillStyle = ["#f1d2b0", "#c99a6a", "#8a5a3a"][Math.floor(r() * 3)]; g.beginPath(); g.arc(x, y - 4, 7, 0, TAU); g.fill();
    }
  }
});
const buildStadium = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), c = STADIUM, T0: V3 = [c[0] + 10, D0, c[2] - 20];
  grassField(root, c, "#8cbc5e");
  track(b, T0);
  apron(b, c, "#c98a5a");
  // the stands: a sloping oval bowl (open cone, seen from inside) with a roof rim and a concrete base wall
  const bowl = new THREE.CylinderGeometry(92, 52, 30, 96, 1, true).scale(1.35, 1, 1).translate(T0[0], D0 + 15.5, T0[2]);
  b.add(bowl, lam("stands", () => ({ map: rep(crowdTex(), 24, 3.5), side: THREE.BackSide })));
  b.add(new THREE.CylinderGeometry(52.2, 52.2, 1.6, 96, 1, true).scale(1.35, 1, 1).translate(T0[0], D0 + 0.8, T0[2]), lam("standWall", () => ({ color: "#d8d0c0", side: THREE.BackSide })));
  b.add(new THREE.CylinderGeometry(93, 93, 2.4, 96, 1, true).scale(1.35, 1, 1).translate(T0[0], D0 + 31.5, T0[2]), lam("standRim", () => ({ color: "#efe6d4", side: THREE.DoubleSide })));
  // floodlight towers and flags round the rim
  for (const [ax, az] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    const x = T0[0] + ax * 110, z = T0[2] + az * 75;
    b.add(new THREE.CylinderGeometry(0.6, 1.0, 50, 8).translate(x, D0 + 25, z), iron());
    b.add(new THREE.BoxGeometry(8, 5, 1).translate(x, D0 + 52, z), lam("floodHead", () => ({ color: "#3a3e48" })));
    for (let k = 0; k < 6; k++) b.add(new THREE.CircleGeometry(0.6, 12).translate(x - 2.5 + (k % 3) * 2.5, D0 + 51 + Math.floor(k / 3) * 2.2, z - 0.55 * az).rotateY(0), lam("floodLamp", () => ({ color: "#000000", emissive: new THREE.Color(2.2, 2.1, 1.8) })));
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU, x = T0[0] + Math.cos(a) * 93 * 1.35, z = T0[2] + Math.sin(a) * 93;
    b.add(new THREE.CylinderGeometry(0.1, 0.1, 6, 6).translate(x, D0 + 35, z), iron());
    b.add(new THREE.BoxGeometry(0.04, 1.4, 2.4).translate(x, D0 + 37, z + 1.2), lam("sflag" + (i % 4), () => ({ color: ["#2f8a4a", "#f4f1ea", "#d6323a", "#e8b04a"][i % 4], side: THREE.DoubleSide })));
  }
  // dry hills beyond
  const hm = [lam("hillDryA", () => ({ color: "#b8a070" })), lam("hillDryB", () => ({ color: "#a89060" }))];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, d = 380 + 50 * (i % 3); b.add(new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2).scale(140, 60 + 20 * (i % 3), 120).translate(c[0] + Math.cos(a) * d, D0 - 2, c[2] + Math.sin(a) * d), hm[i % 2]); }
  void kit;
  b.build(root, true);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "hurdle") {
    for (const z of [-0.6, 0.6]) { b.add(new THREE.BoxGeometry(0.05, 0.9, 0.05).translate(0, 0.45, z), iron(), I); b.add(new THREE.BoxGeometry(0.6, 0.04, 0.05).translate(0.2, 0.02, z), iron(), I); }
    b.add(new THREE.BoxGeometry(0.04, 0.16, 1.3).translate(0, 0.84, 0), lam("hurdleBar", () => ({ color: "#f4f1ea" })), I);
    b.add(new THREE.BoxGeometry(0.045, 0.05, 1.3).translate(0, 0.86, 0), lam("hjRed", () => ({ color: "#d6323a" })), I);
  } else if (name === "bag") {
    b.add(new THREE.CapsuleGeometry(0.2, 0.5, 4, 10).rotateZ(Math.PI / 2).translate(0, 0.22, 0), lam("kitBag", () => ({ color: "#2f5aa8" })), I);
    b.add(new THREE.TorusGeometry(0.16, 0.025, 6, 12, Math.PI).translate(0, 0.42, 0), lam("kitBagH", () => ({ color: "#2b2730" })), I);
    b.add(new THREE.BoxGeometry(0.3, 0.1, 0.12).translate(0.5, 0.05, 0.3), lam("shoe", () => ({ color: "#f4f1ea" })), I);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.castShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildSchool(root, kit);
  buildStadium(root, kit);
  setSight([]);
};
/** chimney smoke columns: [top, puffs] (none here) */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
void boxGeo;
