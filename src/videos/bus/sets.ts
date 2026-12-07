// The sets of "Albert Didn't Brake", our own storybook London: the Thames, the two stone towers of the bridge on their
// piers with the high walkways between them, the chain-hung side spans to the banks, the embankments and the streets
// behind them (warehouses, a castle keep with four turrets on the north bank, a domed cathedral far off), the
// watchman's hut with its bell bracket, and two interiors from one plan: the London Transport office and Albert's front
// room (golden). The leaves, the bus, the ship, the cars, the barriers and the bell are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, stoneHD, roofHD, brick, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, HALF, DECK, ROAD_W, TOWER_D, TOWER_H, WALK_Y, BANK, HUT, ROOM, ROOM2, PropPose, V3 } from "./story";
import { Hero, roadTex } from "./hero";

const TAU = Math.PI * 2;
const Y = D0 + DECK;
const FW = 1.6; // footway width
const TW = 8;   // tower half width (x)

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const iron = () => lam("setIron", () => ({ color: "#3a3e48" }));
const steel = () => lam("leafSteel", () => ({ color: "#7f9fb8" }));
const steelD = () => lam("leafSteelD", () => ({ color: "#5c7a92" }));
const towerStone = () => lam("towerStone", () => ({ map: stoneHD("towerStoneHD", ["#e4dccb", "#d8cfbc", "#ebe4d4", "#cfc5b0"]) }));
const towerRoof = () => lam("towerRoof", () => ({ color: "#5d6f86" }));
const gold = () => lam("gold", () => ({ color: "#e3b23c" }));
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
  return m;
};
/** lattice steel for the high walkways: a pale blue box frame with cross bracing, sky through it */
const latticeTex = () => ctex("lattice", 512, 128, (g) => {
  g.clearRect(0, 0, 512, 128);
  g.strokeStyle = "#7f9fb8"; g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 118);
  g.lineWidth = 7;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x + 64, 123); g.moveTo(x + 64, 5); g.lineTo(x, 123); g.stroke(); }
  g.lineWidth = 9; for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x, 123); g.stroke(); }
});
/** a tower face's lancet windows and stone banding (512 x 1024), tiled once per face */
const faceTex = () => ctex("towerFace", 512, 1024, (g, r) => {
  g.fillStyle = "#e2dac8"; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 24) for (let x = (y / 24) % 2 ? 0 : 30; x < 512; x += 60) { g.fillStyle = jit(r, "#ddd4c0", 0.05); g.fillRect(x + 1, y + 1, 58, 22); }
  g.fillStyle = "rgba(120,110,95,0.35)"; for (let y = 0; y < 1024; y += 24) g.fillRect(0, y, 512, 2);
  // three tiers of paired lancets with pointed heads
  for (const [y0, h] of [[120, 170], [430, 200], [740, 150]] as const) for (const x of [150, 362]) for (const dx of [-38, 38]) {
    const cx = x + dx;
    g.fillStyle = "#3a4458"; g.beginPath(); g.moveTo(cx - 22, y0 + h); g.lineTo(cx - 22, y0 + 34); g.quadraticCurveTo(cx - 22, y0, cx, y0 - 10); g.quadraticCurveTo(cx + 22, y0, cx + 22, y0 + 34); g.lineTo(cx + 22, y0 + h); g.closePath(); g.fill();
    g.fillStyle = "rgba(160,190,220,0.35)"; g.fillRect(cx - 16, y0 + 30, 6, h - 40);
  }
  g.fillStyle = "#c9bfa8"; for (const y of [380, 690, 980]) g.fillRect(0, y, 512, 14);
});
const towerFace = () => lam("towerFace", () => ({ map: faceTex() }));

// ---------------- the river ----------------
let glint: THREE.Mesh | null = null;
const buildRiver = (root: THREE.Object3D) => {
  const b = new Batch();
  b.add(new THREE.BoxGeometry(3000, 0.1, 2 * BANK + 2).translate(0, D0 - 0.05, 0), lam("thames", () => ({ color: "#557f93" })));
  // a darker band of deeper water down the middle, lighter shallows by the walls
  b.add(new THREE.BoxGeometry(3000, 0.02, 2 * BANK - 40).translate(0, D0 + 0.005, 0), lam("thamesDeep", () => ({ color: "#4a7488" })));
  b.build(root, true);
  glint = new THREE.Mesh(new THREE.PlaneGeometry(3000, 2 * BANK).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(waterNear(), 200, 14), transparent: true, opacity: 0.22, depthWrite: false }));
  glint.position.set(0, D0 + 0.012, 0); glint.layers.set(NOINK); root.add(glint);
};

// ---------------- the bridge (static parts) ----------------
/** a road deck from z0 to z1 (z0 < z1) at road level: road, footways, kerbs, railings, girders */
const deck = (b: Batch, z0: number, z1: number, rail = true) => {
  const hw = ROAD_W / 2, L = z1 - z0, zc = (z0 + z1) / 2;
  b.add(new THREE.BoxGeometry(ROAD_W, 0.14, L).translate(0, Y - 0.07, zc), lam("roadSpan", () => ({ map: rep(roadTex(), 1, L / 13), color: "#ffffff" })));
  for (const s of [-1, 1]) {
    b.add(new THREE.BoxGeometry(FW, 0.18, L).translate(s * (hw + FW / 2), Y - 0.04, zc), lam("leafPave", () => ({ color: "#bdb6a8" })));
    b.add(new THREE.BoxGeometry(0.2, 0.2, L).translate(s * (hw + 0.1), Y, zc), lam("kerb", () => ({ color: "#d6d0c4" })));
    b.add(new THREE.BoxGeometry(0.6, 1.8, L).translate(s * (hw + FW - 0.3), Y - 1.0, zc), steel());
    if (rail) {
      const x = s * (hw + FW);
      b.add(new THREE.BoxGeometry(0.1, 0.1, L).translate(x, Y + 1.1, zc), steelD());
      b.add(new THREE.BoxGeometry(0.08, 0.08, L).translate(x, Y + 0.55, zc), steelD());
      for (let z = z0 + 0.3; z < z1; z += 1.4) b.add(new THREE.BoxGeometry(0.08, 1.1, 0.08).translate(x, Y + 0.55, z), steelD());
    }
  }
  b.add(new THREE.BoxGeometry(ROAD_W + 2 * FW, 0.6, L).translate(0, Y - 1.6, zc), steelD());
};
/** one tower on its pier, spanning z0..z0 + TOWER_D, the road through its arch */
const tower = (b: Batch, z0: number) => {
  const z1 = z0 + TOWER_D, st = towerStone(), face = towerFace(), top = D0 + TOWER_H - 6, AH = 7.5;
  // the pier: a pointed stone boat in the water
  b.add(boxGeo(V(-TW - 1.5, D0 - 1, z0 - 1), V(TW + 1.5, Y - 2.2, z1 + 1), 4), st);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.01, (TOWER_D + 2) / 2, (Y - 2.2) - (D0 - 1), 3, 1).rotateY(s > 0 ? Math.PI / 6 : -Math.PI / 6 + Math.PI).scale(0.9, 1, 1).translate(s * (TW + 1.5), (Y - 2.2 + D0 - 1) / 2, (z0 + z1) / 2), st);
  // legs either side of the arch, the block over it, faces with windows
  for (const s of [-1, 1]) box(b, new THREE.Matrix4(), s < 0 ? -TW : ROAD_W / 2 + FW, Y - 2.2, z0, s < 0 ? -(ROAD_W / 2 + FW) : TW, top, z1, st, 4);
  box(b, new THREE.Matrix4(), -(ROAD_W / 2 + FW), Y + AH, z0, ROAD_W / 2 + FW, top, z1, st, 4);
  // the pointed arch head over the road (a dark recess in the block's faces)
  for (const zf of [z0 - 0.02, z1 + 0.02]) {
    const sh = new THREE.Shape(); const hw = ROAD_W / 2 + FW;
    sh.moveTo(-hw, 0); sh.lineTo(hw, 0); sh.lineTo(hw, 0.4); sh.quadraticCurveTo(hw, 2.4, 0, 3.2); sh.quadraticCurveTo(-hw, 2.4, -hw, 0.4); sh.closePath();
    b.add(new THREE.ShapeGeometry(sh, 8).translate(0, Y + AH, zf), st);
  }
  // window faces on the four sides above the road (the texture carries the lancets)
  const fy0 = Y + AH + 3.4, fy1 = top - 1;
  b.add(quad(V(-TW, fy0, z1 + 0.03), V(TW, fy0, z1 + 0.03), V(TW, fy1, z1 + 0.03), V(-TW, fy1, z1 + 0.03)), face);
  b.add(quad(V(TW, fy0, z0 - 0.03), V(-TW, fy0, z0 - 0.03), V(-TW, fy1, z0 - 0.03), V(TW, fy1, z0 - 0.03)), face);
  for (const s of [-1, 1]) {
    const x = s * (TW + 0.03);
    b.add(s > 0 ? quad(V(x, fy0, z1), V(x, fy0, z0), V(x, fy1, z0), V(x, fy1, z1)) : quad(V(x, fy0, z0), V(x, fy0, z1), V(x, fy1, z1), V(x, fy1, z0)), face);
  }
  // a cornice, the steep slate pyramid, four corner turrets with their own spires, gold finials
  box(b, new THREE.Matrix4(), -TW - 0.4, top - 0.4, z0 - 0.4, TW + 0.4, top + 0.4, z1 + 0.4, st);
  b.add(new THREE.ConeGeometry(TW * 0.95, 12, 4).rotateY(Math.PI / 4).scale(1, 1, TOWER_D / (2 * TW)).translate(0, top + 6.4, (z0 + z1) / 2), towerRoof());
  b.add(new THREE.ConeGeometry(0.25, 2.4, 6).translate(0, top + 13.4, (z0 + z1) / 2), gold());
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * (TW - 0.6), cz = (z0 + z1) / 2 + sz * (TOWER_D / 2 - 0.6);
    b.add(new THREE.CylinderGeometry(1.25, 1.25, top + 4 - (Y - 2.2), 8).translate(cx, (top + 4 + Y - 2.2) / 2, cz), st);
    b.add(new THREE.CylinderGeometry(1.45, 1.45, 0.6, 8).translate(cx, top + 4.2, cz), st);
    b.add(new THREE.ConeGeometry(1.45, 6, 8).translate(cx, top + 7.5, cz), towerRoof());
    b.add(new THREE.ConeGeometry(0.15, 1.6, 6).translate(cx, top + 11.2, cz), gold());
  }
  // the road deck through the arch
  deck(b, z0, z1, false);
};
/** a chain hanging from p0 to p1, sagging `sag` m in the middle, as straight links; vertical hangers every 3 m */
const chain = (b: Batch, x: number, z0: number, y0: number, z1: number, y1: number, sag: number) => {
  const n = 16, P = (u: number) => V(x, y0 + (y1 - y0) * u - sag * 4 * u * (1 - u), z0 + (z1 - z0) * u);
  for (let i = 0; i < n; i++) {
    const a = P(i / n), c = P((i + 1) / n), L = a.distanceTo(c);
    const g = new THREE.BoxGeometry(0.35, 0.55, L);
    g.lookAt(c.clone().sub(a)); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2);
    b.add(g, steel());
  }
  for (let z = Math.min(z0, z1) + 3; z < Math.max(z0, z1) - 1; z += 3) {
    const u = (z - z0) / (z1 - z0), y = y0 + (y1 - y0) * u - sag * 4 * u * (1 - u);
    if (y > Y + 1.3) b.add(new THREE.CylinderGeometry(0.05, 0.05, y - Y - 1.1, 5).translate(x, (y + Y + 1.1) / 2, z), steelD());
  }
};
/** a Victorian lamp standard on the footway */
const lamp = (b: Batch, x: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.08, 0.13, 3.6, 8).translate(x, Y + 1.8, z), iron());
  b.add(new THREE.BoxGeometry(0.34, 0.5, 0.34).translate(x, Y + 3.85, z), lam("lampGlass", () => ({ color: "#f4ecc8" })));
  b.add(new THREE.ConeGeometry(0.3, 0.3, 4).rotateY(Math.PI / 4).translate(x, Y + 4.25, z), iron());
};
const buildBridge = (root: THREE.Object3D) => {
  const b = new Batch();
  tower(b, -HALF - TOWER_D); tower(b, HALF);
  // the high walkways (lattice boxes) between the towers, two of them, one each side
  const top = D0 + WALK_Y, wl = lam("walkLattice", () => ({ map: rep(latticeTex(), 4, 1), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -TW + 0.6 : TW - 3.6, x1 = x0 + 3.0;
    box(b, new THREE.Matrix4(), x0, top, -HALF, x1, top + 0.4, HALF, steelD());
    box(b, new THREE.Matrix4(), x0, top + 3.6, -HALF, x1, top + 4.0, HALF, steelD());
    for (const x of [x0, x1]) b.add(new THREE.PlaneGeometry(2 * HALF, 3.2).rotateY(Math.PI / 2).translate(x, top + 2.0, 0), wl);
  }
  // the side spans to the banks: road deck on girders, chains from the tower tops down and up to the shore towers
  for (const s of [-1, 1]) {
    const zt = s * (HALF + TOWER_D), zb = s * BANK;
    deck(b, Math.min(zt, zb), Math.max(zt, zb));
    for (const sx of [-1, 1]) chain(b, sx * (ROAD_W / 2 + FW - 0.3), zt, D0 + WALK_Y - 4, zb, Y + 7, 9);
    // the shore abutment: a squat stone turret each side of the road
    for (const sx of [-1, 1]) {
      const cx = sx * (ROAD_W / 2 + FW + 1.3);
      b.add(new THREE.CylinderGeometry(1.3, 1.5, 10, 8).translate(cx, Y + 3, zb), towerStone());
      b.add(new THREE.ConeGeometry(1.5, 3.4, 8).translate(cx, Y + 9.7, zb), towerRoof());
    }
    // a middle pier under each side span
    b.add(boxGeo(V(-ROAD_W / 2 - FW, D0 - 1, s * (HALF + TOWER_D + 15) - 1.5), V(ROAD_W / 2 + FW, Y - 1.9, s * (HALF + TOWER_D + 15) + 1.5), 3), towerStone());
    for (let z = Math.min(zt, zb) + 6; z < Math.max(zt, zb) - 2; z += 9) for (const sx of [-1, 1]) lamp(b, sx * (ROAD_W / 2 + FW - 0.25), z);
  }
  // the watchman's hut on the north footway, a bracket for the bell over the road side
  const hm = at(HUT), hut = lam("hutGreen", () => ({ color: "#3f6a52" })), hutTrim = lam("hutTrim", () => ({ color: "#efe3c2" }));
  box(b, hm, -0.8, 0, -1.0, 0.7, 2.5, 1.0, hut);
  box(b, hm, -0.95, 2.5, -1.15, 0.85, 2.7, 1.15, hutTrim);
  b.add(new THREE.ConeGeometry(1.35, 0.9, 4).rotateY(Math.PI / 4).scale(0.75, 1, 1).translate(-0.05, 3.15, 0), towerRoof(), hm);
  box(b, hm, 0.71, 1.2, -0.6, 0.73, 2.1, 0.6, lam("hutWin", () => ({ color: "#bcd6e4" })));
  box(b, hm, 0.71, 0, 0.65, 0.73, 2.0, 0.95, lam("hutDoor", () => ({ color: "#2f4a3a" })));
  box(b, hm, 0.6, 2.9, 0.95, 1.0, 3.0, 1.05, iron());
  box(b, hm, 0.85, 2.7, 0.95, 0.95, 3.0, 1.05, iron());
  b.build(root, true);
};

// ---------------- the banks ----------------
const buildBanks = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1952);
  const wall = lam("embank", () => ({ map: stoneHD("embankHD", ["#b8b0a0", "#aaa292", "#c2baa8", "#a29a8a"]) }));
  const pav = lam("embankPave", () => ({ map: rep(cobbleHD(), 120, 60), color: "#d8d0c0" }));
  for (const s of [-1, 1]) {
    const z0 = s * BANK, z1 = s * (BANK + 400);
    b.add(boxGeo(V(-1500, D0 - 1, Math.min(z0, z1)), V(1500, Y - 0.02, Math.max(z0, z1)), 0), wall);
    b.add(new THREE.PlaneGeometry(3000, 400).rotateX(-Math.PI / 2).translate(0, Y - 0.015, (z0 + z1) / 2), pav);
    // the approach road on land, its kerbs
    b.add(new THREE.BoxGeometry(ROAD_W, 0.02, 400).translate(0, Y, (z0 + z1) / 2), lam("roadLand", () => ({ map: rep(roadTex(), 1, 30), color: "#ffffff" })));
    // a parapet along the embankment
    b.add(new THREE.BoxGeometry(3000, 0.9, 0.6).translate(0, Y + 0.45, z0 + s * 0.3), wall);
    for (let x = -600; x < 600; x += 14) if (Math.abs(x) > 12) b.add(new THREE.CylinderGeometry(0.08, 0.12, 3.4, 8).translate(x, Y + 1.7, z0 + s * 1.4), iron());
  }
  // the north bank, west: a castle keep with four turrets inside curtain walls; east: brick warehouses
  const keep = lam("keepStone", () => ({ map: stoneHD("keepHD", ["#ece6d6", "#e2dbc8", "#f2ecde", "#d8d0bc"]) }));
  const kx = -95, kz = -BANK - 75;
  b.add(boxGeo(V(kx - 16, Y, kz - 14), V(kx + 16, Y + 26, kz + 14), 6), keep);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const cx = kx + sx * 16, cz = kz + sz * 14, round = sx > 0 && sz < 0;
    b.add(round ? new THREE.CylinderGeometry(3.4, 3.4, 33, 14).translate(cx, Y + 16.5, cz) : new THREE.BoxGeometry(6, 33, 6).translate(cx, Y + 16.5, cz), keep);
    b.add(new THREE.SphereGeometry(3.2, 14, 10, 0, TAU, 0, Math.PI / 2).scale(1, 1.4, 1).translate(cx, Y + 33, cz), lam("keepCupola", () => ({ color: "#7f8a94" })));
    b.add(new THREE.ConeGeometry(0.2, 2.5, 6).translate(cx, Y + 38.6, cz), gold());
  }
  for (let x = kx - 15; x <= kx + 15; x += 2.5) for (const sz of [-1, 1]) box(b, new THREE.Matrix4(), x, Y + 26, kz + sz * 14 - 0.6, x + 1.2, Y + 27.2, kz + sz * 14 + 0.6, keep);
  // the curtain wall round it with drum towers
  const cw = 46, cd = 40;
  for (const [x0, z0, x1, z1] of [[kx - cw, kz - cd, kx + cw, kz - cd + 2], [kx - cw, kz + cd - 2, kx + cw, kz + cd], [kx - cw, kz - cd, kx - cw + 2, kz + cd], [kx + cw - 2, kz - cd, kx + cw, kz + cd]] as const)
    b.add(boxGeo(V(x0, Y, z0), V(x1, Y + 11, z1), 5), keep);
  for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) b.add(new THREE.CylinderGeometry(3.6, 3.8, 14, 12).translate(kx + sx * cw, Y + 7, kz + sz * cd), keep);
  // warehouses on both banks: tall brick blocks with rows of windows (the engine's houses, taller)
  const row = (x0: number, x1: number, z: number, yaw: number, hmin: number, seed: number) => {
    let x = x0;
    while (x < x1) { const w = 10 + Math.floor(r() * 3) * 2, h = hmin + r() * 8; house(b, x + w / 2, z, yaw, w, 12, h, seed + Math.floor(r() * 8), Y); x += w + 0.3; }
  };
  row(30, 260, -BANK - 14, 0, 14, 3);
  row(-260, -150, -BANK - 14, 0, 12, 1);
  row(-260, -18, BANK + 14, Math.PI, 13, 5);
  row(18, 260, BANK + 14, Math.PI, 13, 2);
  row(-300, 300, -BANK - 60, 0, 16, 4);
  row(-300, 300, BANK + 60, Math.PI, 15, 6);
  row(-300, 300, -BANK - 140, 0, 18, 7);
  row(-300, 300, BANK + 120, Math.PI, 16, 0);
  // the domed cathedral far up river on the north bank
  const dm = lam("domeStone", () => ({ map: stoneHD("domeHD", ["#e8e2d2", "#ded6c2", "#efe9da", "#d6ceb8"]) }));
  const cx = -520, cz = -BANK - 160;
  b.add(boxGeo(V(cx - 45, Y, cz - 18), V(cx + 45, Y + 26, cz + 18), 6), dm);
  b.add(new THREE.CylinderGeometry(15, 15, 18, 24).translate(cx, Y + 35, cz), dm);
  b.add(new THREE.SphereGeometry(16, 24, 14, 0, TAU, 0, Math.PI / 2).scale(1, 1.15, 1).translate(cx, Y + 44, cz), lam("dome", () => ({ color: "#8a96a2" })));
  b.add(new THREE.CylinderGeometry(2.4, 2.4, 7, 10).translate(cx, Y + 66, cz), dm);
  b.add(new THREE.ConeGeometry(0.6, 4, 8).translate(cx, Y + 71.5, cz), gold());
  for (const sx of [-1, 1]) { b.add(new THREE.CylinderGeometry(4, 4, 34, 8).translate(cx - 38, Y + 17, cz + sx * 12), dm); b.add(new THREE.ConeGeometry(4.4, 8, 8).translate(cx - 38, Y + 38, cz + sx * 12), lam("dome", () => ({ color: "#8a96a2" }))); }
  // plane trees along the embankments, barges moored by the walls
  for (let x = -300; x < 300; x += 18 + r() * 10) for (const s of [-1, 1]) if (Math.abs(x) > 16 && !(s < 0 && x > kx - 50 && x < kx + 50)) prop(b, kit, r() < 0.5 ? "tree_oak" : "tree_fat", x, Y, s * (BANK + 4.5), 9 + r() * 3, r() * 6);
  const barge = lam("barge", () => ({ color: "#4a3a30" })), bargeTop = lam("bargeTop", () => ({ color: "#8a6a3a" }));
  for (const [x, s] of [[-140, 1], [-122, 1], [90, -1], [150, 1], [210, -1]] as const) {
    b.add(new THREE.BoxGeometry(18, 1.6, 5).translate(x, D0 + 0.4, s * (BANK - 4)), barge);
    b.add(new THREE.BoxGeometry(16, 0.6, 4.4).translate(x, D0 + 1.4, s * (BANK - 4)), bargeTop);
  }
  b.build(root, true);
};

// ---------------- the office and the front room (interiors, one plan) ----------------
const wallpaper = (key: string, base: string, stripe: string) => ctex("wall" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = stripe; g.fillRect(x, 0, 28, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 10, 3); }
});
const parquet = () => ctex("parquet", 512, 512, (g, r) => {
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
    const v = ((x + y) / 64) % 2;
    for (let k = 0; k < 4; k++) { g.fillStyle = jit(r, "#9a6a42", 0.08); if (v) g.fillRect(x + k * 16, y, 15, 63); else g.fillRect(x, y + k * 16, 63, 15); }
  }
});
/** the view through the window: London roofs and chimneys; the golden one has a low sun glow */
const skyView = (key: string, golden: boolean) => ctex("roomSky" + key, 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (golden) { gr.addColorStop(0, "#f2c88e"); gr.addColorStop(0.7, "#f8dcaa"); gr.addColorStop(1, "#f0d0a0"); }
  else { gr.addColorStop(0, "#7fa8dc"); gr.addColorStop(0.7, "#d6e2ee"); gr.addColorStop(1, "#e8e0cc"); }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  if (!golden) { g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[120, 140, 50], [170, 130, 40], [360, 210, 60], [410, 200, 44]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }
  g.fillStyle = golden ? "#8a6a5a" : "#9a8a7a"; g.fillRect(0, 430, 512, 82);
  for (let x = 0; x < 512; x += 60) {
    const h = x % 120 ? 20 : 50;
    g.fillStyle = golden ? "#a07a62" : "#b8a890"; g.fillRect(x, 380 - h, 50, 140);
    g.fillStyle = golden ? "#6a4a42" : "#7a6a5a"; g.fillRect(x + 30, 350 - h, 10, 32);
  }
});
/** the golden patches of the front room (shot 24 only) */
export const GOLD: THREE.Mesh[] = [];
const buildRoom = (root: THREE.Object3D, o: V3, key: string, base: string, stripe: string, golden: boolean) => {
  const b = new Batch(), m = at(o);
  const paper = lam("roomWall" + key, () => ({ map: rep(wallpaper(key, base, stripe), 3, 1.2) })), wains = lam("roomWains" + key, () => ({ map: rep(planksHD(), 1, 0.3), color: golden ? "#6a4a3a" : "#4a5a4a" }));
  const floor = lam("parquet", () => ({ map: rep(parquet(), 2, 2) })), ceil = lam("roomCeil", () => ({ color: "#efe6d0" }));
  const trim = lam("roomTrim", () => ({ color: "#f4ecd8" }));
  const X = 4.0, Z0 = -3.6, Z1 = 4.0, H = 3.4;
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z0), V(X, H, Z0), V(X, H, Z1), V(-X, H, Z1)), ceil, m);
  // back wall (z = Z0) with a window right of centre
  const back = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, Z0), V(x1, y0, Z0), V(x1, y1, Z0), V(x0, y1, Z0), (x1 - x0) / 2.4, (y1 - y0) / 3), y1 <= 1.0 ? wains : paper, m);
  back(-X, 1.4, 1.0, H); back(3.4, X, 1.0, H); back(1.4, 3.4, 3.0, H); back(-X, X, 0, 1.0);
  for (const [x0, x1, y0, y1] of [[1.3, 1.4, 1.0, 3.05], [3.4, 3.5, 1.0, 3.05], [1.3, 3.5, 2.98, 3.08], [1.2, 3.6, 0.94, 1.04], [2.37, 2.43, 1.04, 3.0], [1.4, 3.4, 2.0, 2.04]] as const)
    box(b, m, x0, y0, Z0 - 0.04, x1, y1, Z0 + 0.12, trim);
  for (const s of [-1, 1]) {
    const x = s * X;
    b.add(s < 0 ? quad(V(x, 1.0, Z1), V(x, 1.0, Z0), V(x, H, Z0), V(x, H, Z1), 2.4, 1) : quad(V(x, 1.0, Z0), V(x, 1.0, Z1), V(x, H, Z1), V(x, H, Z0), 2.4, 1), paper, m);
    b.add(s < 0 ? quad(V(x, 0, Z1), V(x, 0, Z0), V(x, 1.0, Z0), V(x, 1.0, Z1)) : quad(V(x, 0, Z0), V(x, 0, Z1), V(x, 1.0, Z1), V(x, 1.0, Z0)), wains, m);
    box(b, m, s < 0 ? -X : X - 0.08, 0.96, Z0, s < 0 ? -X + 0.08 : X, 1.04, Z1, trim);
  }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0).translate(2.4, 2.0, Z0 + 0.01), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: skyView(key, golden) }));
  win.position.set(o[0], o[1], o[2]); root.add(win);
  const top = lam("benchTop", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#a8784e" }));
  if (!golden) {
    // the office: a big desk with papers and a telephone, a filing cabinet, a framed route map (lines and dots, no words)
    box(b, m, -1.6, 0.75, -1.4, 0.6, 0.82, -0.4, top);
    for (const [x, z] of [[-1.5, -1.3], [0.5, -1.3], [-1.5, -0.5], [0.5, -0.5]] as const) box(b, m, x - 0.05, 0, z - 0.05, x + 0.05, 0.75, z + 0.05, woodD());
    box(b, m, -1.2, 0.82, -1.0, -0.8, 0.84, -0.7, lam("letterPaper", () => ({ color: "#f4ecd8" })));
    box(b, m, 0.1, 0.82, -1.15, 0.35, 0.92, -0.95, lam("phone", () => ({ color: "#1d1b22" })));
    box(b, m, -3.6, 0, -3.5, -2.8, 1.4, -2.9, lam("cabinet", () => ({ color: "#6a7a6a" })));
    box(b, m, -2.4, 1.4, Z0, 0.6, 2.8, Z0 + 0.05, lam("frameGold", () => ({ color: "#c9983a" })));
    box(b, m, -2.3, 1.5, Z0 + 0.05, 0.5, 2.7, Z0 + 0.07, lam("routeMap", () => ({ map: mapTex() })));
  } else {
    // the front room: an armchair by a fireplace, a rug, a clock on the mantel, a framed photo of a bus
    box(b, m, -3.98, 0, -1.4, -3.6, 1.25, 0.6, lam("hearth", () => ({ color: "#8a5a4a" })));
    box(b, m, -3.98, 0.15, -0.9, -3.58, 0.85, 0.1, lam("fireBack", () => ({ color: "#2a2020" })));
    b.add(new THREE.SphereGeometry(0.22, 12, 8).scale(1, 0.7, 1).translate(-3.75, 0.3, -0.4), glow("fire", "#ff9a3c", 2.6), m);
    box(b, m, -4.0, 1.25, -1.6, -3.5, 1.33, 0.8, trim);
    box(b, m, -3.85, 1.33, -0.55, -3.65, 1.6, -0.25, lam("clock", () => ({ color: "#6a4a34" })));
    b.add(new THREE.CircleGeometry(1.6, 28).rotateX(-Math.PI / 2).scale(1.4, 1, 1).translate(-1.2, 0.012, 0.6), lam("rug", () => ({ color: "#a8323a" })), m);
    box(b, m, -1.2, 1.5, Z0, -0.2, 2.3, Z0 + 0.05, lam("frameGold", () => ({ color: "#c9983a" })));
    box(b, m, -1.12, 1.58, Z0 + 0.05, -0.28, 2.22, Z0 + 0.07, lam("busPhoto", () => ({ map: photoTex() })));
    // Albert's armchair facing the room (+z), a side table with a teapot
    const chair = lam("armchair", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#7fb07a" }));
    box(b, m, -0.85, 0.15, -0.45, 0.15, 0.5, 0.35, chair);
    box(b, m, -0.85, 0.15, -0.65, 0.15, 1.2, -0.42, chair);
    for (const x of [-0.95, 0.05]) box(b, m, x, 0.15, -0.6, x + 0.18, 0.75, 0.35, chair);
    for (const [x, z] of [[-0.85, -0.6], [0.1, -0.6], [-0.85, 0.3], [0.1, 0.3]] as const) box(b, m, x, 0, z, x + 0.06, 0.15, z + 0.06, woodD());
    box(b, m, 0.5, 0.6, -0.4, 1.0, 0.64, 0.1, top);
    box(b, m, 0.72, 0, -0.18, 0.78, 0.6, -0.12, woodD());
    b.add(new THREE.SphereGeometry(0.11, 12, 8).scale(1, 0.85, 1).translate(0.75, 0.73, -0.15), lam("teapot", () => ({ color: "#3f6fb5" })), m);
  }
  // outer shell (1 cm behind the papered faces, so they never z-fight with them)
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.2 : X + 0.01, 0, Z0 - 0.2), V(s < 0 ? -X - 0.01 : X + 0.2, H + 0.2, Z1 + 0.2)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z0 - 0.2), V(X, H + 0.2, Z0 - 0.01)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z1 + 0.01), V(X, H + 0.2, Z1 + 0.2)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  glowPlane(root, [o[0] + 2.4, o[1] + 0.012, o[2] - 1.6], 2.2, 2.8, true, golden ? 0.2 : 0.5);
  if (golden) {
    const a = glowPlane(root, [o[0] + 1.0, o[1] + 0.014, o[2] - 0.2], 1.9, 5.2, true, 0.75); a.rotation.y = 0.55; GOLD.push(a);
    GOLD.push(glowPlane(root, [o[0] - 3.95, o[1] + 1.4, o[2] + 1.6], 2.6, 1.6, false, 0.5, Math.PI / 2));
    GOLD.push(glowPlane(root, [o[0] - 3.4, o[1] + 0.02, o[2] - 0.4], 1.8, 1.8, true, 0.5));
  }
};
/** a route map: coloured lines and stops on cream, the river in blue (no words) */
const mapTex = () => ctex("routeMapTex", 512, 256, (g) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#7fb0d8"; g.lineWidth = 18; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(140, 120, 300, 220, 512, 150); g.stroke();
  for (const [c, pts] of [["#c8262e", [[30, 40], [160, 90], [250, 200], [480, 230]]], ["#3a5a8a", [[60, 230], [200, 60], [360, 40], [500, 80]]], ["#4a7a4a", [[20, 120], [260, 130], [470, 30]]]] as const) {
    g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    for (const [x, y] of pts) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.strokeStyle = "#1d1b22"; g.lineWidth = 3; g.stroke(); }
  }
});
/** a framed photo of a red double-decker (sepia-tinted, plain shapes) */
const photoTex = () => ctex("busPhotoTex", 256, 192, (g) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#b8302e"; g.fillRect(50, 50, 156, 100); g.fillStyle = "#efe3c2"; g.fillRect(50, 96, 156, 8);
  g.fillStyle = "#9fb8c8"; for (let x = 60; x < 200; x += 28) { g.fillRect(x, 60, 22, 26); g.fillRect(x, 112, 22, 24); }
  g.fillStyle = "#1d1b22"; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 152, 14, 0, TAU); g.fill(); }
});

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "books") {
    const cols = ["#8a3a3a", "#3a5a8a", "#4a7a4a", "#c9a46a"];
    for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(0.42 - k * 0.02, 0.09, 0.3).rotateY(k * 0.3).translate(0, 0.045 + k * 0.09, 0), lam("book" + cols[k % 4], () => ({ color: cols[k % 4] })), I);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildBanks(root, kit);
  setSight([]);
  buildRiver(root);
  buildBridge(root);
  buildRoom(root, ROOM, "office", "#cfd8c0", "rgba(255,255,240,0.18)", false);
  buildRoom(root, ROOM2, "home", "#e6c99a", "rgba(160,90,60,0.16)", true);
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [[[120, Y + 26, -BANK - 64], 4], [[-200, Y + 24, BANK + 66], 4], [[60, Y + 28, -BANK - 144], 3]];
/** the ground under a point: the banks and the bridge road are at road level, the rooms on their floors */
export const hgt = (_x: number, _z: number) => 0;

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    for (const g of GOLD) g.visible = id === 24;
    const m = (glint?.material as THREE.MeshBasicMaterial | undefined)?.map;
    if (m) m.offset.set(p.t * 0.02, p.t * 0.01);
  }
}
void brick; void roofHD; void steel;
