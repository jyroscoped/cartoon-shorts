// The sets of "The London Skyscraper That Melted a Car": Eastcheap (the road, its parking bays, pavements and kerbs, a
// row of old shopfronts on the south side with the barber's striped pole, office blocks either side of the tower's
// plaza), the City round about (blocks of every height, a church spire, the river far off), and in Las Vegas a desert
// lot with the hotel's pool deck, loungers, umbrellas and palms. The tower, the car, the beams and the fins are hero.ts.
import * as THREE from "three";
import { Batch, lam, Kit, Ray, setSight } from "../../engine/build";
import { ctex, rng, rep, stoneHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { ROAD, BARBER, VEGAS, POOL, PropPose, V3, SHOTS, camAt } from "./story";
import { Hero } from "./hero";

const TAU = Math.PI * 2;
export const hgt = (_x: number, _z: number) => 0;
const I = new THREE.Matrix4();
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) =>
  b.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat, I);
const flat = (b: Batch, x0: number, x1: number, z0: number, z1: number, y: number, mat: THREE.Material) =>
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), mat, I);

// ---------------- textures ----------------
const asphalt = () => ctex("asphalt", 512, 512, (g, r) => {
  g.fillStyle = "#5c5e66"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.04 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  for (let k = 0; k < 6; k++) { g.strokeStyle = "rgba(40,40,46,0.35)"; g.lineWidth = 3; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.lineTo(x + 60 - r() * 120, y + 60 - r() * 120); g.stroke(); }
});
const paving = () => stoneHD("pavingHD", ["#d4cfc6", "#cbc5ba", "#ddd8cf", "#c4beb2"], "#a8a296");
/** a facade: brick or stone, rows of sash windows, a shopfront band at the bottom (no words) */
const facade = (key: string, wall: string, win: string, shop: string) => ctex("fac" + key, 256, 512, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 8) { g.fillStyle = "rgba(0,0,0,0.05)"; g.fillRect(0, y, 256, 1); }
  for (let y = 40; y < 400; y += 70) for (let x = 22; x < 240; x += 58) {
    g.fillStyle = "#f2efe6"; g.fillRect(x - 4, y - 4, 38, 52);
    g.fillStyle = r() < 0.2 ? "#f4e2a8" : win; g.fillRect(x, y, 30, 44);
    g.fillStyle = "#f2efe6"; g.fillRect(x, y + 20, 30, 3); g.fillRect(x + 14, y, 3, 44);
  }
  g.fillStyle = shop; g.fillRect(0, 420, 256, 92);
  g.fillStyle = "#2a3448"; g.fillRect(14, 448, 150, 64); g.fillRect(186, 444, 54, 68);
  g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(20, 452, 40, 56);
  g.fillStyle = "#1e2430"; g.fillRect(0, 420, 256, 18);
});
const office = (key: string, a: string, b: string) => ctex("off" + key, 256, 512, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 26) { g.fillStyle = b; g.fillRect(0, y, 256, 14); for (let x = 0; x < 256; x += 32) if (r() < 0.12) { g.fillStyle = "#f4e2a8"; g.fillRect(x + 2, y, 26, 14); g.fillStyle = b; } }
  g.fillStyle = "rgba(255,255,255,0.12)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 512);
});
const poleTex = () => ctex("barberPole", 64, 256, (g) => {
  g.fillStyle = "#f4f4f0"; g.fillRect(0, 0, 64, 256);
  for (let k = -4; k < 12; k++) { g.fillStyle = k % 2 ? "#d8343a" : "#2a4a9a"; g.beginPath(); g.moveTo(0, k * 32); g.lineTo(64, k * 32 - 40); g.lineTo(64, k * 32 - 24); g.lineTo(0, k * 32 + 16); g.fill(); }
});
const sand = () => ctex("desertSand", 512, 512, (g, r) => {
  g.fillStyle = "#dcc49a"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "250,236,206" : "160,130,90"},${0.1 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 5, 0, 0, TAU); g.fill(); }
});
const poolTex = () => ctex("poolWater", 512, 256, (g, r) => {
  g.fillStyle = "#3ab8d8"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 3;
  for (let k = 0; k < 60; k++) { const x = r() * 512, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10, y - 6, x + 20, y + 6, x + 34, y); g.stroke(); }
});

// ---------------- sight lines ----------------
/** camera segments (pos -> look), sampled through the film: a background block near a lens, or standing between a lens and
 *  what it looks at, is left out */
let SEGS: [number, number, number, number][] | null = null;
const segs = () => {
  if (SEGS) return SEGS;
  SEGS = [];
  for (const s of SHOTS) for (let f = s.a; f < s.b; f += 6) { const c = camAt(s.id, f); SEGS.push([c.pos[0], c.pos[2], c.look[0], c.look[2]]); }
  return SEGS;
};
const blocked = (x: number, z: number, r: number) => {
  for (const [ax, az, bx, bz] of segs()) {
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
    if (Math.hypot(ax + dx * u - x, az + dz * u - z) < r) return true;
  }
  return false;
};

// ---------------- London ----------------
const buildLondon = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(2013);
  const road = lam("road", () => ({ map: rep(asphalt(), 0.06, 0.06), color: "#ffffff" })), pave = lam("paving", () => ({ map: rep(paving(), 0.4, 0.4), color: "#ffffff" }));
  const kerb = lam("kerb", () => ({ color: "#b8b4ac" })), white = lam("roadWhite", () => ({ color: "#f2f0ea" })), yellow = lam("roadYellow", () => ({ color: "#e8c040" }));
  // the road and both pavements, kerbs, a broad plaza in front of the tower
  flat(b, -400, 400, ROAD[0], ROAD[1], 0, road);
  flat(b, -400, 400, ROAD[0] - 4, ROAD[0], 0.15, pave);
  flat(b, -400, 400, ROAD[1], ROAD[1] + 4, 0.15, pave);
  box(b, -400, 0, ROAD[0] - 0.15, 400, 0.16, ROAD[0], kerb);
  box(b, -400, 0, ROAD[1], 400, 0.16, ROAD[1] + 0.15, kerb);
  flat(b, -60, 60, -70, ROAD[0] - 4, 0.15, pave);
  // markings: the centre line, double yellows on the far side, the parking bays on the near side
  for (let x = -398; x < 398; x += 6) box(b, x, 0.005, 20.9, x + 3, 0.02, 21.1, white);
  for (const z of [ROAD[1] - 0.35, ROAD[1] - 0.55]) box(b, -400, 0.005, z - 0.05, 400, 0.02, z + 0.05, yellow);
  for (let x = -14; x <= 14; x += 5.6) box(b, x - 0.06, 0.005, ROAD[0], x + 0.06, 0.02, ROAD[0] + 2.4, white);
  box(b, -14, 0.005, ROAD[0] + 2.35, 14, 0.02, ROAD[0] + 2.45, white);
  // the south side: a row of old shopfronts, 4-6 storeys, the barber among them
  const walls = [["#b86a4a", "#3a4660", "#2a4a3a"], ["#d8cdb8", "#3a4660", "#6a2a2a"], ["#a87a5a", "#2e3a52", "#1e3a5a"], ["#e2dccc", "#3a4660", "#3a3a3a"], ["#c4a488", "#34405a", "#5a3a6a"]];
  let x = -200;
  let k = 0;
  while (x < 200) {
    const w = 9 + r() * 5, h = 15 + r() * 9, c = walls[k % walls.length];
    const barber = x <= BARBER[0] && x + w > BARBER[0];
    const m = lam("shop" + (k % 5) + (barber ? "b" : ""), () => ({ map: facade("s" + (k % 5) + (barber ? "b" : ""), c[0], c[1], barber ? "#f4f4f0" : c[2]), color: "#ffffff" }));
    const g = new THREE.BoxGeometry(w, h, 12);
    // map the facade once per front: scale its UVs so one tile covers the front
    b.add(g.translate(x + w / 2, h / 2, ROAD[1] + 4 + 6), m, I);
    box(b, x - 0.1, h, ROAD[1] + 3.6, x + w + 0.1, h + 0.6, ROAD[1] + 16.4, lam("cornice", () => ({ color: "#e8e2d4" })));
    x += w; k++;
  }
  // the barber's pole and his awning
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 16).translate(BARBER[0] + 1.4, 2.6, ROAD[1] + 3.75), lam("pole", () => ({ map: poleTex(), color: "#ffffff" })), I);
  box(b, BARBER[0] - 3, 3.3, ROAD[1] + 2.4, BARBER[0] + 3, 3.45, ROAD[1] + 4, lam("awning", () => ({ color: "#2a4a9a" })));
  // the north side: office blocks either side of the plaza
  for (const [x0, x1] of [[-200, -26], [26, 200]] as const) {
    let xx = x0;
    while (xx < x1) {
      const w = 14 + r() * 10, h = 22 + r() * 30, kk = Math.floor(r() * 4);
      const m = lam("ofc" + kk, () => ({ map: office("n" + kk, ["#c8ccd2", "#d8d0c0", "#b8c4cc", "#e0dcd4"][kk], ["#4a5a70", "#5a6a7a", "#3a4a60", "#6a7486"][kk]), color: "#ffffff" }));
      const ww = Math.min(w, x1 - xx);
      if (!blocked(xx + ww / 2, ROAD[0] - 13.5, ww / 2 + 11)) b.add(new THREE.BoxGeometry(ww, h, 18).translate(xx + ww / 2, h / 2, ROAD[0] - 4 - 9.5), m, I);
      xx += w;
    }
  }
  // street furniture: lamp posts, bollards, a red phone box and a postbox
  const iron = lam("streetIron", () => ({ color: "#2a2e36" }));
  for (let xx = -120; xx <= 120; xx += 18) {
    b.add(new THREE.CylinderGeometry(0.08, 0.1, 6, 8).translate(xx, 3, ROAD[0] - 0.8), iron, I);
    box(b, xx - 0.25, 5.9, ROAD[0] - 1.2, xx + 0.25, 6.2, ROAD[0] - 0.4, iron);
  }
  box(b, -20, 0.15, ROAD[1] + 1.2, -19, 2.7, ROAD[1] + 2.2, lam("phoneBox", () => ({ color: "#c8282a" })));
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 1.4, 14).translate(-16, 0.85, ROAD[1] + 1), lam("postbox", () => ({ color: "#c8282a" })), I);
  b.build(root, true);
  // the City round about: blocks of every height (kept off the sight lines), a spire, the river to the south
  const cb = new Batch();
  for (let i = 0; i < 160; i++) {
    const a = r() * TAU, d = 90 + r() * 420, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d - 20;
    const w = 16 + r() * 22;
    if ((Math.abs(x0) < 70 && z0 > -100 && z0 < 60) || blocked(x0, z0, w * 0.8 + 6)) continue;
    const h = 14 + r() * (d < 200 ? 60 : 110), kk = i % 4;
    const m = lam("cty" + kk, () => ({ map: office("c" + kk, ["#d8d4cc", "#b8c0c8", "#c8b8a0", "#a8b4c4"][kk], ["#5a6474", "#4a5868", "#6a5a4a", "#3e4a5e"][kk]), color: "#ffffff" }));
    cb.add(new THREE.BoxGeometry(w, h, w * (0.7 + r() * 0.6)).translate(x0, h / 2, z0), m, I);
  }
  cb.add(new THREE.ConeGeometry(4, 40, 8).translate(-120, 60, 120), lam("spire", () => ({ color: "#e8e2d4" })), I);
  cb.add(new THREE.BoxGeometry(10, 40, 10).translate(-120, 20, 120), lam("spire", () => ({ color: "#e8e2d4" })), I);
  // the Gherkin-ish neighbour and a tall glass shard, far off (our own shapes)
  cb.add(new THREE.SphereGeometry(16, 20, 14).scale(1, 5.5, 1).translate(-180, 60, -160), lam("pickle", () => ({ color: "#5a8aa0" })), I);
  cb.add(new THREE.ConeGeometry(22, 260, 4).translate(140, 130, 380), lam("shard", () => ({ color: "#a8c4d8" })), I);
  cb.add(new THREE.PlaneGeometry(2400, 120).rotateX(-Math.PI / 2).translate(0, 0.05, 520), lam("thames", () => ({ color: "#4a7a8a" })), I);
  cb.add(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2).translate(0, -0.02, 0), lam("cityGround", () => ({ color: "#9a968c" })), I);
  cb.build(root, false);
};

// ---------------- Las Vegas ----------------
const palm = (b: Batch, x: number, z: number, h: number) => {
  const trunk = lam("palmTrunk", () => ({ color: "#9a7a52" })), frond = lam("palmFrond", () => ({ color: "#3a8a42", side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(0.22, 0.32, h, 8).translate(x, h / 2, z), trunk, I);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    b.add(new THREE.PlaneGeometry(4.2, 0.9).translate(2.1, 0, 0).rotateZ(-0.35).rotateY(a).translate(x, h, z), frond, I);
  }
};
const buildVegas = (root: THREE.Object3D) => {
  const b = new Batch(), V = VEGAS;
  flat(b, V[0] - 400, V[0] + 400, V[2] - 400, V[2] + 400, 0, lam("sand", () => ({ map: rep(sand(), 0.02, 0.02), color: "#ffffff" })));
  // the pool deck, the pool and its lip
  flat(b, V[0] - 40, V[0] + 40, V[2] - 12, V[2] + 34, 0.04, lam("deck", () => ({ map: rep(stoneHD("deckHD", ["#f0e6d4", "#e8dcc8", "#f4ecdc", "#e2d6c0"], "#c8baa2"), 0.5, 0.5), color: "#ffffff" })));
  flat(b, POOL[0] - 15, POOL[0] + 15, POOL[2] - 6, POOL[2] + 6, 0.07, lam("pool", () => ({ map: poolTex(), color: "#ffffff" })));
  for (const [x0, z0, x1, z1] of [[-15.3, -6.3, 15.3, -6], [-15.3, 6, 15.3, 6.3], [-15.3, -6, -15, 6], [15, -6, 15.3, 6]]) box(b, POOL[0] + x0, 0, POOL[2] + z0, POOL[0] + x1, 0.14, POOL[2] + z1, lam("poolLip", () => ({ color: "#f8f4ec" })));
  // loungers and umbrellas on the deck
  const lounger = lam("lounger", () => ({ color: "#f4f4f0" })), cushion = lam("cushion", () => ({ color: "#3aa0c8" }));
  for (let k = 0; k < 10; k++) {
    const x = V[0] - 18 + k * 4, z = V[2] + 2.5;
    box(b, x - 0.4, 0.3, z - 1, x + 0.4, 0.4, z + 1, lounger); box(b, x - 0.38, 0.4, z - 0.95, x + 0.38, 0.46, z + 0.95, cushion);
    box(b, x - 0.4, 0.4, z - 1.1, x + 0.4, 0.9, z - 0.95, lounger);
    if (k % 3 === 1) { b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6).translate(x + 2, 1.3, z), lounger, I); b.add(new THREE.ConeGeometry(1.6, 0.6, 10).translate(x + 2, 2.7, z), lam("umbrella", () => ({ color: "#e8583a" })), I); }
  }
  for (let k = 0; k < 9; k++) palm(b, V[0] - 36 + k * 9, V[2] + 30 + (k % 2) * 3, 9 + (k % 3) * 1.5);
  // other hotels on the Strip, far off, and the mountains beyond
  const r = rng(2010);
  for (let k = 0; k < 24; k++) {
    const x = V[0] - 300 + k * 26 + r() * 10, z = V[2] - 150 - r() * 120, h = 40 + r() * 90;
    b.add(new THREE.BoxGeometry(20 + r() * 14, h, 18).translate(x, h / 2, z), lam("strip" + (k % 3), () => ({ map: office("v" + (k % 3), ["#e8dcc4", "#d8c8b8", "#c8b8a8"][k % 3], ["#6a5a4a", "#5a4a5a", "#4a5a6a"][k % 3]), color: "#ffffff" })), I);
  }
  for (let k = 0; k < 8; k++) b.add(new THREE.ConeGeometry(160 + k * 10, 120 + (k % 3) * 40, 5).translate(V[0] - 700 + k * 200, 50, V[2] - 900), lam("mountain", () => ({ color: "#b88a72" })), I);
  b.build(root, true);
};

export const fgProp = (_name: string, _s: number): THREE.Object3D | null => null;
export const buildSets = (root: THREE.Object3D, _kit: Kit, rays: Ray[]) => {
  setSight(rays); setSight([]);
  buildLondon(root);
  buildVegas(root);
};
/** chimney smoke columns: none */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
void NOINK;
