// Luoyang, 132 AD, our own cartoon version: a stone-paved palace courtyard with the bronze jar on its plinth in the
// middle, the main hall to the north on a stone terrace (red columns, painted beams, grey tiled hip roof with lifted
// corners), side galleries east and west, a gate tower in the south wall, and the tiled roofs of the capital all
// round outside the walls. Far from the palace (fogged out of each other's view): a 2005 lab room (LAB), a hillside
// at sunset with the lost jar under the grass (HILL). Posed props from story.ts jarPose: the jar and its replica.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, Kit, Ray, setSight, inTheWay } from "./build";
import { ctex, grassHD, rng, stoneHD } from "./paint";
import { D0, JAR, GATE_Z, LAB, HILL, BURIED, JarPose, STOOL } from "./story";
import { Jar } from "./jar";

const TAU = Math.PI * 2;
// ---------------- textures ----------------
const tiles = (key: string, base: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 32) { // rows of curved tiles running down the slope (v)
    g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x + 4, 0, 10, 1024);
    g.fillStyle = "rgba(10,12,20,0.38)"; g.fillRect(x + 26, 0, 6, 1024);
  }
  for (let y = 0; y < 1024; y += 48) { g.fillStyle = "rgba(10,12,20,0.16)"; g.fillRect(0, y, 1024, 3); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 1024, r() * 1024, 20, 14); }
});
const paving = () => ctex("paving", 1024, 1024, (g, r) => {
  g.fillStyle = "#b9ad97"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 128) for (let x = (y / 128) % 2 ? 0 : 96; x < 1024 + 192; x += 192) {
    const c = ["#c4b9a2", "#b5a993", "#cbc0aa", "#ada18b"][Math.floor(r() * 4)];
    g.fillStyle = c; g.fillRect(x + 4, y + 4, 184, 120);
    for (let i = 0; i < 20; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(60,50,40,0.08)"; g.fillRect(x + r() * 180, y + r() * 116, 8, 5); }
  }
  g.fillStyle = "rgba(70,60,50,0.55)";
  for (let y = 0; y < 1024; y += 128) g.fillRect(0, y, 1024, 5);
  for (let y = 0; y < 1024; y += 128) for (let x = (y / 128) % 2 ? 0 : 96; x < 1024 + 192; x += 192) g.fillRect(x, y, 5, 128);
});
const earth = () => ctex("earthG", 1024, 1024, (g, r) => {
  g.fillStyle = "#c2a77a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,240,200,0.18)" : "rgba(90,60,30,0.15)"; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
});
/** hall front between the columns: painted beam frieze (blue-green), lattice doors, ochre wall panels */
const hallFront = (key: string, bays: number) => ctex(key, 256 * bays, 512, (g) => {
  const W = 256 * bays;
  g.fillStyle = "#e3cf9f"; g.fillRect(0, 0, W, 512);
  // frieze
  g.fillStyle = "#2f6f78"; g.fillRect(0, 0, W, 70);
  g.fillStyle = "#5fa36a"; g.fillRect(0, 70, W, 26);
  for (let x = 0; x < W; x += 64) { g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(x + 32, 35, 16, 0, TAU); g.fill(); g.fillStyle = "#c0353a"; g.beginPath(); g.arc(x + 32, 35, 7, 0, TAU); g.fill(); }
  for (let b = 0; b < bays; b++) {
    const x0 = b * 256;
    const door = b === Math.floor(bays / 2) || b === Math.floor(bays / 2) - 1 || bays < 4;
    g.fillStyle = "#8a2e26"; g.fillRect(x0 + 28, 130, 200, 382);
    g.strokeStyle = "#e3c68a"; g.lineWidth = 5;
    const top = door ? 150 : 170, bot = door ? 380 : 330;
    for (let x = x0 + 44; x < x0 + 214; x += 22) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); }
    for (let y = top; y <= bot; y += 22) { g.beginPath(); g.moveTo(x0 + 44, y); g.lineTo(x0 + 212, y); g.stroke(); }
    g.fillStyle = "#6e241e"; g.fillRect(x0 + 124, 130, 8, 382);
    if (!door) { g.fillStyle = "#e3cf9f"; g.fillRect(x0 + 28, 360, 200, 152); g.strokeStyle = "#b89a62"; g.lineWidth = 4; g.strokeRect(x0 + 44, 380, 168, 110); }
  }
});
const wallTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) { g.fillStyle = "rgba(90,60,30,0.10)"; g.fillRect(0, y, 512, 3); } // rammed-earth layers
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,240,210,0.15)" : "rgba(80,50,30,0.12)"; g.fillRect(r() * 512, r() * 512, 4, 3); }
});
const houseFront = (key: string, wall: string) => ctex(key, 512, 256, (g) => {
  g.fillStyle = wall; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#7a4a30"; g.fillRect(0, 0, 512, 20); g.fillRect(0, 0, 16, 256); g.fillRect(496, 0, 16, 256); g.fillRect(248, 0, 16, 256);
  g.fillStyle = "#6e3a26"; g.fillRect(90, 90, 110, 166);
  g.fillStyle = "#4a3428"; g.fillRect(320, 80, 110, 70);
  g.strokeStyle = "#d9b98a"; g.lineWidth = 4; for (let x = 330; x < 430; x += 18) { g.beginPath(); g.moveTo(x, 84); g.lineTo(x, 146); g.stroke(); }
});
const labWall = () => ctex("labWall", 1024, 512, (g) => {
  g.fillStyle = "#e9ecee"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#cfd6dc"; g.fillRect(0, 430, 1024, 82);
  // two windows with blinds, a whiteboard with our own sketch of the jar
  for (const x of [60, 760]) { g.fillStyle = "#9cc4e6"; g.fillRect(x, 70, 200, 230); g.strokeStyle = "#f4f6f8"; g.lineWidth = 6; g.strokeRect(x, 70, 200, 230); for (let y = 80; y < 300; y += 18) { g.fillStyle = "rgba(240,244,248,0.7)"; g.fillRect(x, y, 200, 6); } }
  g.fillStyle = "#fbfcfd"; g.fillRect(330, 90, 360, 220); g.strokeStyle = "#9aa3ab"; g.lineWidth = 8; g.strokeRect(330, 90, 360, 220);
  g.strokeStyle = "#2a5aa8"; g.lineWidth = 5;
  g.beginPath(); g.ellipse(450, 210, 50, 70, 0, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(450, 150); g.lineTo(450, 230); g.stroke(); g.beginPath(); g.arc(450, 238, 10, 0, TAU); g.stroke();
  g.strokeStyle = "#c0353a"; g.beginPath(); g.moveTo(540, 150); g.lineTo(640, 150); g.lineTo(640, 270); g.stroke();
  g.fillStyle = "#2a5aa8"; g.font = "700 28px Arial, sans-serif"; g.fillText("F = ma", 545, 220);
});
const terraces = () => ctex("terraces", 1024, 1024, (g, r) => {
  g.drawImage(grassHD().image as HTMLCanvasElement, 0, 0);
  g.fillStyle = "rgba(220,190,90,0.18)"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) { g.strokeStyle = "rgba(70,100,40,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + 8 * Math.sin(x * 0.01 + y)); g.stroke(); }
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? "rgba(238,214,96,0.6)" : "rgba(250,250,240,0.6)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 3, 0, TAU); g.fill(); }
});

// ---------------- pieces ----------------
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
/** hip roof with a concave slope and lifted eave corners, centred at the origin of m, eave at y = 0 */
const hipRoof = (w: number, d: number, rh: number, ov: number, lift: number) => {
  const A = w / 2 + ov, B = d / 2 + ov, R = Math.max(0.3, A - B), NS = 10, NT = 6;
  const faces: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
    [V(-A, 0, B), V(A, 0, B), V(-R, rh, 0), V(R, rh, 0)],
    [V(A, 0, -B), V(-A, 0, -B), V(R, rh, 0), V(-R, rh, 0)],
    [V(A, 0, B), V(A, 0, -B), V(R, rh, 0), V(R, rh, 0)],
    [V(-A, 0, -B), V(-A, 0, B), V(-R, rh, 0), V(-R, rh, 0)],
  ];
  const pos: number[] = [], uv: number[] = [];
  for (const [e0, e1, r0, r1] of faces) {
    const L = e0.distanceTo(e1), S = Math.hypot(B, rh);
    const P = (s: number, t: number) => {
      const e = e0.clone().lerp(e1, s), r = r0.clone().lerp(r1, s), p = e.clone().lerp(r, t);
      p.y = rh * t ** 1.6 + lift * (2 * s - 1) ** 8 * (1 - t) ** 2;
      return p;
    };
    for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) {
      const s0 = i / NS, s1 = (i + 1) / NS, t0 = j / NT, t1 = (j + 1) / NT;
      const a = P(s0, t0), b = P(s1, t0), c = P(s1, t1), dd = P(s0, t1);
      for (const [p, s, t] of [[a, s0, t0], [b, s1, t0], [c, s1, t1], [a, s0, t0], [c, s1, t1], [dd, s0, t1]] as const) {
        pos.push(p.x, p.y, p.z); uv.push((s * L) / 3, (t * S) / 3);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return { g, R };
};
const roofMat = (k: string, col: string) => lam("roof" + k, () => ({ map: tiles("tiles" + k, col), side: THREE.DoubleSide }));
const ridgeMat = () => lam("ridge", () => ({ color: "#3d4250" }));
const redCol = () => lam("redColumn", () => ({ color: "#b4372f" }));
const stoneM = () => lam("terraceStone", () => ({ map: stoneHD("terraceHD") }));

/** a palace hall: stone terrace + steps, red columns, painted front, tiled hip roof with ridge ornaments */
const hall = (b: Batch, cx: number, cz: number, yaw: number, w: number, d: number, h: number, th: number, bays: number, key: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, D0, cz);
  const st = stoneM(), red = redCol();
  b.add(boxGeo(V(-w / 2 - 2.2, 0, -d / 2 - 2.2), V(w / 2 + 2.2, th, d / 2 + 2.2)), st, m);
  if (th > 0.4) for (let k = 0; k < Math.round(th / 0.25); k++) b.add(boxGeo(V(-3.5, 0, d / 2 + 2.2 + (Math.round(th / 0.25) - 1 - k) * 0.4), V(3.5, (k + 1) * 0.25, d / 2 + 2.2 + (Math.round(th / 0.25) - k) * 0.4)), st, m);
  const fm = lam("hallFront" + key, () => ({ map: hallFront("hallFront" + key, bays) })), wm = lam("hallWall", () => ({ map: wallTex("hallWallT", "#d9c49a") }));
  b.add(quad(V(-w / 2, th, d / 2 - 1.4), V(w / 2, th, d / 2 - 1.4), V(w / 2, th + h, d / 2 - 1.4), V(-w / 2, th + h, d / 2 - 1.4)), fm, m);
  b.add(boxGeo(V(-w / 2, th, -d / 2), V(w / 2, th + h, d / 2 - 1.45)), wm, m);
  for (let k = 0; k <= bays; k++) {
    const x = -w / 2 + (k * w) / bays;
    b.add(new THREE.CylinderGeometry(0.32, 0.36, h, 14).translate(x, th + h / 2, d / 2), red, m);
    b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 14).translate(x, th + 0.1, d / 2), st, m);
  }
  b.add(boxGeo(V(-w / 2 - 0.4, th + h - 0.1, d / 2 - 0.45), V(w / 2 + 0.4, th + h + 0.45, d / 2 + 0.45)), lam("beamPaint", () => ({ color: "#2f6f78" })), m);
  const rh = d * 0.42, { g, R } = hipRoof(w, d, rh, 2.4, 0.9);
  b.add(g.translate(0, th + h + 0.4, 0), roofMat("hall", "#5b6170"), m);
  b.add(boxGeo(V(-R - 0.3, th + h + 0.4 + rh - 0.1, -0.3), V(R + 0.3, th + h + 0.4 + rh + 0.55, 0.3)), ridgeMat(), m);
  for (const s of [-1, 1]) b.add(new THREE.ConeGeometry(0.35, 1.5, 8).rotateZ(-s * 0.5).translate(s * (R + 0.5), th + h + 0.4 + rh + 0.7, 0), ridgeMat(), m);
};
/** a small town house: whitewashed walls with timber, a lattice window, a tiled hip roof */
const house = (b: Batch, cx: number, cz: number, yaw: number, w: number, d: number, h: number, i: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, D0, cz);
  const walls = ["#efe6d2", "#e6d6b6", "#dcc9a6"], k = i % 3;
  const fm = lam("houseF" + k, () => ({ map: houseFront("houseF" + k, walls[k]) })), wm = lam("houseW" + k, () => ({ color: walls[k] }));
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2 - 0.02)), wm, m);
  b.add(quad(V(-w / 2, 0, d / 2), V(w / 2, 0, d / 2), V(w / 2, h, d / 2), V(-w / 2, h, d / 2)), fm, m);
  const { g } = hipRoof(w, d, d * 0.38, 0.9, 0.3);
  b.add(g.translate(0, h, 0), roofMat("house" + (i % 2), i % 2 ? "#5b6170" : "#6b6460"), m);
};
/** a long wall with a little tiled cap, from (x0, z0) to (x1, z1) */
const wallRun = (b: Batch, x0: number, z0: number, x1: number, z1: number, h: number, t = 1.4) => {
  const L = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Matrix4().makeRotationY(-Math.atan2(z1 - z0, x1 - x0)).setPosition((x0 + x1) / 2, D0, (z0 + z1) / 2);
  const wm = lam("palaceWall", () => ({ map: wallTex("palaceWallT", "#d2a978") }));
  b.add(boxGeo(V(-L / 2, 0, -t / 2), V(L / 2, h, t / 2), 6), wm, m);
  const { g } = hipRoof(L, t, 0.9, 0.5, 0.1);
  b.add(g.translate(0, h, 0), roofMat("hall", "#5b6170"), m);
};

// ---------------- static set ----------------
export const buildPalace = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  const b = new Batch();
  // ground: the city's packed earth, the courtyard's paving, a slab path gate -> jar -> hall
  b.add(quadUp(-700, 700, -700, 700, 140, 140, D0 - 0.03), lam("earth", () => ({ map: earth() })));
  b.add(quadUp(-44, 44, -38, GATE_Z - 1, 11, 10.6, D0 - 0.005), lam("paving", () => ({ map: paving() })));
  // the main hall to the north, side galleries east and west
  hall(b, JAR[0], -24, 0, 34, 13, 8.4, 1.6, 7, "main");
  hall(b, -34, 8, Math.PI / 2, 40, 7, 5.2, 0.6, 7, "gal");
  hall(b, 34, 8, -Math.PI / 2, 40, 7, 5.2, 0.6, 7, "gal");
  // palace walls round the courtyard and the gate tower in the south wall (a passage x -3..3)
  const WH = 6.5;
  wallRun(b, -45, -40, 45, -40, WH);
  wallRun(b, -45, -40, -45, GATE_Z, WH);
  wallRun(b, 45, -40, 45, GATE_Z, WH);
  wallRun(b, -45, GATE_Z, -6, GATE_Z, WH, 1.8);
  wallRun(b, 6, GATE_Z, 45, GATE_Z, WH, 1.8);
  const gm = lam("palaceWall", () => ({}));
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? 3 : -8, D0 - D0, GATE_Z - 3), V(s > 0 ? 8 : -3, 7.5, GATE_Z + 3), 6), gm);
  b.add(boxGeo(V(-3, 5.2, GATE_Z - 3), V(3, 7.5, GATE_Z + 3), 6), gm);
  hall(b, 0, GATE_Z, 0, 12, 5, 3.4, 7.5, 3, "gate");
  // bronze incense burners by the hall steps
  const brz = lam("burner", () => ({ color: "#8a6a3a" }));
  for (const x of [-7, 7]) {
    b.add(new THREE.CylinderGeometry(0.55, 0.4, 0.7, 16).translate(x, D0 + 0.85, -14.5), brz);
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6).translate(x + 0.35 * Math.cos(a), D0 + 0.25, -14.5 + 0.35 * Math.sin(a)), brz); }
  }
  b.build(root);
  // trees and the capital's roofs outside the walls (left out where they would block a lens)
  const tb = new Batch();
  const r = rng(132);
  for (const [x, z] of [[-38, -32], [38, -32], [-38, 40], [38, 40], [-24, 38], [24, 38]]) prop(tb, kit, "tree_fat", x, D0, z, 7 + r() * 2, x);
  for (let i = 0; i < 520; i++) {
    const x = Math.round((r() - 0.5) * 520 / 16) * 16, z = Math.round((r() - 0.5) * 520 / 16) * 16;
    if (x > -64 && x < 64 && z > -60 && z < 66) continue;
    if (Math.abs(x) < 6 && z > 40) continue; // the gate road
    const w = 8 + r() * 5, d = 6 + r() * 3, h = 3.2 + r() * 1.4;
    if (inTheWay(x - w, x + w, D0, D0 + h + 3, z - w, z + w)) continue;
    house(tb, x + (r() - 0.5) * 3, z + (r() - 0.5) * 3, r() < 0.5 ? 0 : Math.PI / 2, w, d, h, i);
  }
  for (let i = 0; i < 160; i++) {
    const x = (r() - 0.5) * 700, z = (r() - 0.5) * 700;
    if (Math.abs(x) < 52 && z > -48 && z < 60) continue;
    if (Math.abs(x) < 8 && z > 40) continue;
    prop(tb, kit, i % 3 ? "tree_fat" : "tree_cone", x, D0, z, 7 + r() * 5, i);
  }
  tb.build(root);
  buildLab(root);
  buildHill(root, kit);
};

/** the 2005 lab room at LAB: floor, three walls, ceiling, a bench with beige monitors, a whiteboard */
const buildLab = (root: THREE.Object3D) => {
  const b = new Batch(), m = new THREE.Matrix4().setPosition(LAB[0], D0, LAB[2]);
  const floor = lam("labFloor", () => ({ color: "#b8bcc2" })), wall = lam("labWall", () => ({ map: labWall() })), side = lam("labSide", () => ({ color: "#e3e7ea" }));
  b.add(boxGeo(V(-8, -0.1, -6), V(8, 0, 9)), floor, m);
  b.add(quad(V(-8, 0, -5.5), V(8, 0, -5.5), V(8, 6, -5.5), V(-8, 6, -5.5)), wall, m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 7.5 - 0.1, 0, -5.5), V(s * 7.5 + 0.1, 6, 9)), side, m);
  b.add(boxGeo(V(-8, 6, -6), V(8, 6.2, 9)), side, m);
  const bench = lam("bench", () => ({ color: "#d9dde2" })), beige = lam("crt", () => ({ color: "#d8cfb8" })), scr = lam("crtScreen", () => ({ color: "#3a5a7a" }));
  b.add(boxGeo(V(-6.5, 0, -5.4), V(-2.5, 0.9, -4.4)), bench, m);
  b.add(boxGeo(V(2.5, 0, -5.4), V(6.5, 0.9, -4.4)), bench, m);
  for (const x of [-5.6, -3.6, 3.4, 5.4]) {
    b.add(boxGeo(V(x - 0.3, 0.9, -5.2), V(x + 0.3, 1.45, -4.6)), beige, m);
    b.add(quad(V(x - 0.24, 0.98, -4.59), V(x + 0.24, 0.98, -4.59), V(x + 0.24, 1.38, -4.59), V(x - 0.24, 1.38, -4.59)), scr, m);
  }
  b.build(root, false);
};

/** the hillside at HILL: rolling grass and terraces, a dirt path, far blue mountains; the buried jar sits in a mound */
const buildHill = (root: THREE.Object3D, kit: Kit) => {
  const N = 120, S = 900;
  const g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    let y = 3 * Math.sin(x * 0.03) * Math.cos(z * 0.025) + 0.02 * Math.max(0, -z - 30) ** 1.3;
    y *= Math.min(1, Math.max(0, (d - 14) / 30)); // flat round the jar
    p.setY(i, y);
  }
  g.computeVertexNormals();
  g.translate(HILL[0], D0 - 0.02, HILL[2]);
  const tm = lam("terraces", () => ({ map: terraces() }));
  (tm.map as THREE.Texture).wrapS = (tm.map as THREE.Texture).wrapT = THREE.RepeatWrapping;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40, uv.getY(i) * 40);
  const mesh = new THREE.Mesh(g, tm); mesh.receiveShadow = true; root.add(mesh);
  const b = new Batch();
  // the path along x in front of the jar
  b.add(quadUp(HILL[0] - 120, HILL[0] + 120, HILL[2] - 4.0, HILL[2] - 2.2, 60, 1, D0 + 0.01), lam("path", () => ({ map: earth() })));
  // the mound round the buried jar
  b.add(new THREE.SphereGeometry(1.6, 24, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.3, 1).translate(BURIED[0], D0 - 0.05, BURIED[2]), lam("mound", () => ({ color: "#6d9a48" })));
  // far mountains
  const mtn = lam("mountain", () => ({ color: "#7d86a8" }));
  const r = rng(2005);
  for (let i = 0; i < 9; i++) b.add(new THREE.ConeGeometry(60 + r() * 50, 70 + r() * 60, 7).translate(HILL[0] - 250 + i * 70 + r() * 30, D0 + 30, HILL[2] - 260 - r() * 80), mtn);
  b.build(root);
  const tb = new Batch();
  for (let i = 0; i < 50; i++) { const x = HILL[0] + (r() - 0.5) * 300, z = HILL[2] - 20 - r() * 160; prop(tb, kit, i % 2 ? "tree_cone" : "tree_fat", x, D0 + 2, z, 7 + r() * 5, i); }
  for (let i = 0; i < 26; i++) { const x = HILL[0] + (r() - 0.5) * 40, z = HILL[2] + (r() - 0.5) * 30; if (Math.hypot(x - HILL[0], z - HILL[2]) < 2.2 || Math.abs(z - HILL[2] + 3.1) < 1.2) continue; prop(tb, kit, "grass_large", x, D0, z, 0.5 + r() * 0.4, i); }
  tb.build(root);
};

// ---------------- posed props ----------------
export class DragonProps {
  group = new THREE.Group();
  jar = new Jar(false);
  replica = new Jar(true);
  private stool: THREE.Mesh;
  constructor() {
    this.group.add(this.jar.group, this.replica.group, this.jar.outBall, this.replica.outBall);
    this.stool = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.5).translate(STOOL[0], STOOL[1] + 0.225, STOOL[2]), lam("stool", () => ({ color: "#8a5a3c" })));
    this.stool.castShadow = true; this.stool.receiveShadow = true; this.group.add(this.stool);
  }
  update(p: JarPose) {
    this.stool.visible = p.stool;
    const off: JarPose = { ...p, show: false, ballOut: 0 };
    if (p.replica) { this.replica.update(p); this.jar.update(off); }
    else { this.jar.update(p); this.replica.update(off); }
  }
}
