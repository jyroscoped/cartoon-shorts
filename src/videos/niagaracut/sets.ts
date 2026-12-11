// The sets of "The Day the Army Switched Off Niagara Falls": the gorge (layered grey-brown dolomite cliffs, the lower
// river), the US bank with Prospect Point (lawn, trees, the railing, a 1960s observation tower), Goat Island's woods
// between the two falls, the Canadian bank across the gorge (hotels, a tower), the wide upper river and the far shore
// town, a steel arch bridge down the gorge, and the engineers' camp (a site hut, a plan table). The falls themselves, the
// talus pile, the cofferdam, the trucks and the moving water are hero.ts.
import * as THREE from "three";
import { Batch, lam, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD, planksHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { TOP, BANK, LOW, AF_X0, AF_X1, HS, HS_R, PP, CAMP, PropPose, V3 } from "./pstory";
import { Hero, strataTex } from "./hero";

const TAU = Math.PI * 2;
/** ground height: flat per bank (sets place everything explicitly) */
export const hgt = (_x: number, _z: number) => 0;

const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) =>
  b.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat, m);
const I = new THREE.Matrix4();

const rockM = (key: string, tile: number, tint = "#ffffff") => lam("cliff" + key, () => ({ map: rep(strataTex(), tile, tile * 0.5), color: tint }));
const grassM = () => lam("niagaraSage", () => ({ map: rep(grassHD(), 40, 40), color: "#8a9e70" }));
const pathM = () => lam("parkPath", () => ({ map: rep(stoneHD("pathHD", ["#d8cdb8", "#cfc3ad", "#e0d6c2", "#c6b9a2"], "#a89a84"), 6, 6), color: "#ffffff" }));
const windowsTex = (key: string, wall: string) => ctex("hotel" + key, 256, 512, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 256, 512);
  for (let y = 16; y < 500; y += 30) for (let x = 14; x < 240; x += 28) { g.fillStyle = r() < 0.2 ? "#f4e2a8" : "#3a4660"; g.fillRect(x, y, 15, 19); }
});

/** a land block: grass on top at BANK, strata cliff on its sides down to the gorge */
const land = (b: Batch, x0: number, x1: number, z0: number, z1: number, y1 = BANK, y0 = LOW - 3) => {
  box(b, I, x0, y0, z0, x1, y1 - 0.02, z1, rockM("A", 0.05));
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y1, (z0 + z1) / 2), grassM(), I);
};

const railing = (b: Batch, x0: number, z0: number, x1: number, z1: number, y: number) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 1.6)), ang = Math.atan2(z1 - z0, x1 - x0);
  const iron = lam("railIron", () => ({ color: "#3a4048" }));
  for (let k = 0; k <= n; k++) { const u = k / n; b.add(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 6).translate(x0 + (x1 - x0) * u, y + 0.52, z0 + (z1 - z0) * u), iron, I); }
  for (const h of [0.5, 1.02]) b.add(new THREE.BoxGeometry(L, 0.05, 0.05).rotateY(-ang).translate((x0 + x1) / 2, y + h, (z0 + z1) / 2), iron, I);
};

/** the 1960s observation tower by Prospect Point: a steel lattice shaft with a glass cab, its feet in the gorge */
const tower = (b: Batch, x: number, z: number) => {
  const steel = lam("towerSteel", () => ({ color: "#8a929c" })), cab = lam("towerCab", () => ({ color: "#5a7a94" }));
  box(b, I, x - 1.6, LOW, z - 1.6, x + 1.6, BANK + 10, z + 1.6, steel);
  box(b, I, x - 3.2, BANK + 10, z - 3.2, x + 3.2, BANK + 14, z + 3.2, cab);
  box(b, I, x - 3.5, BANK + 14, z - 3.5, x + 3.5, BANK + 14.6, z + 3.5, steel);
  for (let y = LOW + 2; y < BANK + 10; y += 3) box(b, I, x - 1.7, y, z - 1.7, x + 1.7, y + 0.25, z + 1.7, lam("towerBand", () => ({ color: "#6a727c" })));
  box(b, I, x - 1.0, BANK + 6, z - 8, x + 1.0, BANK + 6.6, z - 1.6, steel); // the walkway back to the bank
};

/** a steel arch bridge across the gorge, far downstream */
const bridge = (b: Batch, z: number) => {
  const steel = lam("bridgeSteel", () => ({ color: "#6e7a6a" }));
  const N = 40;
  for (let k = 0; k < N; k++) {
    const u0 = k / N, u1 = (k + 1) / N, x0 = -160 + 320 * u0, x1 = -160 + 320 * u1;
    const y0 = LOW + 4 + 30 * Math.sin(Math.PI * u0), y1 = LOW + 4 + 30 * Math.sin(Math.PI * u1);
    const L = Math.hypot(x1 - x0, y1 - y0);
    b.add(new THREE.BoxGeometry(L, 1.8, 2.2).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, z), steel, I);
    if (k % 3 === 0) box(b, I, x0 - 0.3, y0, z - 0.3, x0 + 0.3, BANK + 4, z + 0.3, steel);
  }
  box(b, I, -170, BANK + 4, z - 4, 170, BANK + 5.2, z + 4, lam("bridgeDeck", () => ({ color: "#8a8478" })));
};

const buildBanks = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  const b = new Batch(), r = rng(1969);
  // the US bank (Prospect Point and its park) and the shore beyond the upper river
  land(b, -420, AF_X0 - 0.5, -64, 0);
  land(b, -420, 700, -520, -300, BANK + 1);
  // Goat Island between the falls
  land(b, AF_X1 + 3, HS[0] - HS_R - 18, -64, 1.5);
  // Luna Island's sliver of rock between the American Falls and the Bridal Veil
  land(b, AF_X1 + 0.5, AF_X1 + 3, -20, 0.5, BANK - 0.6);
  // the Canadian bank: right of the Horseshoe, and all along the far side of the gorge
  land(b, HS[0] + HS_R + 14, 700, -300, 60);
  land(b, -420, 700, 150, 420);
  // the US cliff downstream of the falls (left side of the gorge)
  land(b, -420, AF_X0 - 0.5, 0, 0.01, BANK, LOW - 3);
  // the lower river's banks: a strip of scree under each cliff
  const scree = lam("scree", () => ({ map: rep(strataTex(), 0.06, 0.06), color: "#c4bcb0" }));
  for (const [x0, x1, z0, z1] of [[-420, AF_X0, 0, 9], [-420, 700, 140, 150]] as const)
    b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0, 30, 2).rotateX(-Math.PI / 2 + 0.35).translate((x0 + x1) / 2, LOW + 1.4, (z0 + z1) / 2), scree, I);
  // Prospect Point: a paved overlook with its railing along the brink and the gorge
  b.add(new THREE.PlaneGeometry(22, 14).rotateX(-Math.PI / 2).translate(PP[0] - 4, BANK + 0.02, PP[2] - 3), pathM(), I);
  railing(b, PP[0] - 15, PP[2] + 3.6, AF_X0 - 0.8, PP[2] + 3.6, BANK);
  railing(b, AF_X0 - 0.8, PP[2] + 3.6, AF_X0 - 0.8, -30, BANK);
  for (let k = 0; k < 3; k++) box(b, I, PP[0] - 12 + k * 4, BANK, PP[2] - 8, PP[0] - 10.4 + k * 4, BANK + 0.45, PP[2] - 7.4, lam("benchWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a87a50" })));
  tower(b, PP[0] - 16, 5);
  // the engineers' camp upstream: a site hut, a plan table, drums and a flag
  const hut = lam("siteHut", () => ({ map: rep(planksHD(), 0.6, 0.6), color: "#a8b88a" }));
  box(b, I, CAMP[0] - 9, BANK, CAMP[2] - 7, CAMP[0] - 3, BANK + 3.0, CAMP[2] - 2.5, hut);
  box(b, I, CAMP[0] - 9.3, BANK + 3.0, CAMP[2] - 7.3, CAMP[0] - 2.7, BANK + 3.3, CAMP[2] - 2.2, lam("hutRoof", () => ({ color: "#5a6248" })));
  box(b, I, CAMP[0] - 6.6, BANK + 1.2, CAMP[2] - 2.49, CAMP[0] - 4.8, BANK + 2.3, CAMP[2] - 2.45, lam("hutWin", () => ({ color: "#2a3448" })));
  box(b, I, CAMP[0] - 1.1, BANK + 0.82, CAMP[2] - 0.7, CAMP[0] + 1.1, BANK + 0.9, CAMP[2] + 0.7, lam("tableTop", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#b48a5a" })));
  for (const [dx, dz] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) box(b, I, CAMP[0] + dx - 0.04, BANK, CAMP[2] + dz - 0.04, CAMP[0] + dx + 0.04, BANK + 0.82, CAMP[2] + dz + 0.04, lam("tableLeg", () => ({ color: "#6a4a32" })));
  b.add(new THREE.PlaneGeometry(1.7, 1.1).rotateX(-Math.PI / 2).translate(CAMP[0], BANK + 0.91, CAMP[2]), lam("plan", () => ({ map: planTex(), color: "#ffffff" })), I);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12).translate(CAMP[0] + 3 + (k % 2) * 0.7, BANK + 0.45, CAMP[2] - 4 + k * 0.5), lam("drum", () => ({ color: ["#c0503a", "#3a6a4a"][k % 2] })), I);
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 6, 6).translate(CAMP[0] - 2.5, BANK + 3, CAMP[2] - 2), lam("flagPole", () => ({ color: "#d8d8d0" })), I);
  b.add(new THREE.PlaneGeometry(1.6, 1.0).translate(CAMP[0] - 1.65, BANK + 5.4, CAMP[2] - 2), lam("flagUS", () => ({ map: flagTex(), color: "#ffffff", side: THREE.DoubleSide })), I);
  b.build(root, true);
  // trees: Goat Island's woods, the park, the far shore (kept off every sight line)
  setSight(rays);
  const tb = new Batch(), kinds = ["tree_oak", "tree_fat", "tree_default", "tree_cone"];
  const plant = (x0: number, x1: number, z0: number, z1: number, n: number, y = BANK, h0 = 6) => {
    for (let k = 0; k < n; k++) prop(tb, kit, kinds[k % 4], x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0), h0 + r() * 5, r() * TAU);
  };
  plant(AF_X1 + 8, HS[0] - HS_R - 22, -58, -4, 70);
  plant(-400, -76, -60, -10, 50);
  plant(-110, -60, -26, -12, 10);
  plant(-400, 690, -500, -320, 90, BANK + 1, 7);
  plant(-400, 690, 175, 400, 60);
  tb.build(root, true);
  setSight([]);
  // the Canadian side's hotels and a tower along the far rim, and a town on the far shore upstream
  const cb = new Batch();
  for (let k = 0; k < 26; k++) {
    const x = -260 + k * 34 + r() * 10, z = 190 + r() * 60, w = 16 + r() * 14, d = 14 + r() * 10, h = 14 + r() * 34;
    const wall = ["#d8cdb8", "#b8a48a", "#c4b49a", "#e2dccc", "#a8b4c0"][k % 5];
    cb.add(new THREE.BoxGeometry(w, h, d).translate(x, BANK + h / 2, z), lam("hotel" + (k % 5), () => ({ map: rep(windowsTex("h" + (k % 5), wall), 1, 1), color: "#ffffff" })), I);
  }
  cb.add(new THREE.CylinderGeometry(2.6, 3.4, 90, 12).translate(140, BANK + 45, 260), lam("needle", () => ({ color: "#d8d4cc" })), I);
  cb.add(new THREE.SphereGeometry(9, 16, 10).scale(1, 0.55, 1).translate(140, BANK + 92, 260), lam("needleTop", () => ({ color: "#e8c24a" })), I);
  for (let k = 0; k < 40; k++) {
    const x = -380 + k * 27 + r() * 8, z = -340 - r() * 120, h = 6 + r() * 12;
    cb.add(new THREE.BoxGeometry(12, h, 10).translate(x, BANK + 1 + h / 2, z), lam("town" + (k % 4), () => ({ map: rep(windowsTex("t" + (k % 4), ["#c4a488", "#d8d0c0", "#a87a5a", "#b8c0c8"][k % 4]), 1, 1), color: "#ffffff" })), I);
  }
  bridge(cb, 330);
  cb.build(root, false);
};

const planTex = () => ctex("damPlan", 512, 330, (g) => {
  g.fillStyle = "#dfe8f2"; g.fillRect(0, 0, 512, 330);
  g.strokeStyle = "#2a4a8a"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(40, 280); g.bezierCurveTo(160, 200, 260, 220, 480, 120); g.stroke();
  g.beginPath(); g.moveTo(40, 60); g.lineTo(480, 60); g.stroke();
  g.strokeStyle = "#c0353a"; g.lineWidth = 12; g.beginPath(); g.moveTo(90, 110); g.lineTo(430, 110); g.stroke();
  g.fillStyle = "#2a4a8a"; for (let k = 0; k < 9; k++) g.fillRect(70 + k * 44, 180, 18, 18);
});
const flagTex = () => ctex("flagUS", 256, 160, (g) => {
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f1ea" : "#c0353a"; g.fillRect(0, (k * 160) / 13, 256, 160 / 13 + 1); }
  g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, 110, 86);
  g.fillStyle = "#f4f1ea"; for (let y = 8; y < 80; y += 14) for (let x = 8; x < 104; x += 16) g.fillRect(x, y, 4, 4);
});

/** near framing objects: none in this short */
export const fgProp = (_name: string, _s: number): THREE.Object3D | null => null;

export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  buildBanks(root, kit, rays);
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
void NOINK; void TOP;
