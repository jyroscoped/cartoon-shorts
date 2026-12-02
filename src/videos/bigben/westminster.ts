// Westminster in 1859, our own cartoon version: the river front of the new Palace (honey stone, rows of tall gothic
// windows, slate roofs, pinnacles), a big square tower at the far end, the hall north of New Palace Yard, houses on
// both banks (build.ts house(), filtered by the film's sight lines), embankment trees and lamps; plus two off-set
// places: the Whitechapel foundry yard (brick shed, furnace, chimney, casting pit, crucible) and the embankment table.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, house, prop, Kit, Ray, setSight } from "./build";
import { ctex, roofHD, cobbleHD, facadeHD, brick } from "./paint";
import { D0, TW, FOUNDRY, TABLE } from "./story";

/** gothic facade: honey stone, buttress strips, string courses and two tiers of tall pointed windows; 12 m x hm */
const gothicTex = (key: string, hm: number) => ctex("goth" + key, 576, Math.round(hm * 48), (g, r) => {
  const W = 576, H = Math.round(hm * 48), m = 48;
  g.fillStyle = "#d6bb82"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "250,232,190" : "150,115,60"},0.12)`; g.fillRect(r() * W, r() * H, 10 + r() * 30, 4 + r() * 8); }
  // buttress strips at the bay edges, parapet band at the top, plinth band at the bottom
  for (const x of [0, W - 0.7 * m]) { g.fillStyle = "#c9a96b"; g.fillRect(x, 0, 0.7 * m, H); g.fillStyle = "rgba(110,80,40,0.5)"; g.fillRect(x + 0.7 * m - 3, 0, 3, H); }
  g.fillStyle = "#c9a96b"; g.fillRect(0, 0, W, 1.2 * m); g.fillRect(0, H - 1.0 * m, W, 1.0 * m);
  for (let x = 0.4 * m; x < W; x += 0.8 * m) { g.fillStyle = "#b8955a"; g.fillRect(x, 0.2 * m, 0.4 * m, 0.6 * m); }
  const tiers = Math.max(1, Math.floor((hm - 3) / 7));
  for (let t = 0; t < tiers; t++) {
    const yb = H - 1.6 * m - t * 7 * m;
    g.fillStyle = "#c9a96b"; g.fillRect(0, yb + 0.3 * m, W, 0.3 * m);
    for (let k = 0; k < 4; k++) {
      const cx = 1.25 * m + k * 2.55 * m + 1.0 * m, w = 0.75 * m, top = yb - 5.4 * m;
      g.fillStyle = "#3f4862";
      g.beginPath(); g.moveTo(cx - w, yb); g.lineTo(cx - w, top + 0.9 * m); g.quadraticCurveTo(cx - w, top, cx, top - 0.5 * m); g.quadraticCurveTo(cx + w, top, cx + w, top + 0.9 * m); g.lineTo(cx + w, yb); g.fill();
      g.fillStyle = "rgba(170,200,230,0.35)"; g.fillRect(cx - w + 4, top + 1.2 * m, w * 0.7, 3.2 * m);
      g.fillStyle = "#c9a96b"; g.fillRect(cx - 3, top, 6, yb - top); g.fillRect(cx - w, yb - 2.8 * m, 2 * w, 5);
      g.strokeStyle = "#c9a96b"; g.lineWidth = 4; g.beginPath(); g.arc(cx, top + 0.9 * m, 0.45 * m, 0, 7); g.stroke();
    }
  }
});

export const buildWestminster = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  const b = new Batch(), sp = new Batch();
  setSight(rays);
  const slate = lam("westSlate", () => ({ map: roofHD("#5f6e8c", true), side: THREE.DoubleSide }));
  const trim = lam("westTrim", () => ({ color: "#cfae70" }));
  const gold = lam("westGold", () => ({ color: "#e2b244" }));
  const cob = lam("yardCob", () => ({ map: cobbleHD() }));
  // New Palace Yard cobbles round the tower foot
  b.add(quad(V(-64, D0 + 0.012, -36.5), V(12, D0 + 0.012, -36.5), V(12, D0 + 0.012, -84), V(-64, D0 + 0.012, -84), 76 / 6, 47.5 / 6), cob);
  /** a gothic range: front on local +z, n bays of 12 m, height H, depth D, slate roof and pinnacles */
  const range = (m: THREE.Matrix4, n: number, H: number, D: number, key: string) => {
    const f = lam("goth" + key, () => ({ map: gothicTex(key, H) })), w = n * 12, hw = w / 2;
    for (let i = 0; i < n; i++) {
      b.add(quad(V(-hw + i * 12, 0, 0), V(-hw + (i + 1) * 12, 0, 0), V(-hw + (i + 1) * 12, H, 0), V(-hw + i * 12, H, 0)), f, m);
      b.add(quad(V(-hw + (i + 1) * 12, 0, -D), V(-hw + i * 12, 0, -D), V(-hw + i * 12, H, -D), V(-hw + (i + 1) * 12, H, -D)), f, m);
    }
    for (const s of [-1, 1]) b.add(quad(V(s * hw, 0, s < 0 ? -D : 0), V(s * hw, 0, s < 0 ? 0 : -D), V(s * hw, H, s < 0 ? 0 : -D), V(s * hw, H, s < 0 ? -D : 0), D / 12, 1), f, m);
    b.add(quad(V(-hw, H, 0), V(hw, H, 0), V(hw, H + D * 0.32, -D / 2), V(-hw, H + D * 0.32, -D / 2), w / 4, 2), slate, m);
    b.add(quad(V(hw, H, -D), V(-hw, H, -D), V(-hw, H + D * 0.32, -D / 2), V(hw, H + D * 0.32, -D / 2), w / 4, 2), slate, m);
    for (let k = 0; k <= n * 2; k++) {
      const x = -hw + k * 6, tall = k % 2 === 0;
      sp.add(new THREE.ConeGeometry(tall ? 0.6 : 0.35, tall ? 3.6 : 2.0, 4).rotateY(Math.PI / 4).translate(x, H + (tall ? 1.8 : 1.0), 0.1), tall ? trim : gold, m);
      if (tall) b.add(boxGeo(V(x - 0.35, H - 2, -0.2), V(x + 0.35, H + 0.4, 0.4)), trim, m);
    }
  };
  const at = (x: number, z: number, yaw = 0) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z);
  // river front of the palace, east of the tower, and its far square tower; the hall across the yard
  range(at(TW.x + 104, -38.5), 16, 21, 22, "river");
  b.add(boxGeo(V(TW.x + 200, D0, -62), V(TW.x + 222, D0 + 82, -40), 0), lam("gothTall", () => ({ map: gothicTex("tall", 82) })));
  for (const sx of [0, 1]) for (const sz of [0, 1]) sp.add(new THREE.ConeGeometry(1.4, 9, 4).rotateY(Math.PI / 4).translate(TW.x + 200 + sx * 22, D0 + 86, -62 + sz * 22), slate);
  range(at(-36, -86), 4, 19, 20, "hall");
  range(at(TW.x + 9.6, -66, -Math.PI / 2), 2, 18, 14, "wing");
  // houses: the south bank river front and back rows, the north bank west of the yard, Parliament Street
  const r = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  let x = -170;
  while (x < 170) { const w = pick([7, 9]), h = pick([8.4, 9.8, 11.2]); house(b, x + w / 2, 40.5, Math.PI, w, 8, h, Math.floor(r() * 8)); x += w + (r() < 0.2 ? 2.5 : 0.25); }
  for (const zf of [54, 68, 84]) { x = -160 + r() * 6; while (x < 160) { const w = pick([7, 9]), h = pick([8.4, 9.8]); if (r() > 0.2) house(b, x + w / 2, zf + r() * 2, Math.PI, w, 8, h, Math.floor(r() * 8)); x += w + 1 + r() * 4; } }
  x = -240;
  while (x < -70) { const w = pick([7, 9]), h = pick([8.4, 9.8, 11.2]); house(b, x + w / 2, -40.5, 0, w, 8, h, Math.floor(r() * 8)); x += w + 0.25; }
  let z = -82;
  while (z < -48) { const w = pick([7, 9]), h = pick([9.8, 11.2]); house(b, -70, z + w / 2, Math.PI / 2, w, 8, h, Math.floor(r() * 8)); z += w + 0.25; }
  // the city behind the palace (north): terraces receding to z -220 so wide shots end in roofs, not a haze line
  for (const zr of [-104, -128, -156, -188, -218]) {
    x = -230 + r() * 8;
    while (x < 330) { const w = pick([7, 9]), h = pick([9.8, 11.2, 12.6, 14]); if (r() > 0.25) house(b, x + w / 2, zr + r() * 3, 0, w, 8, h, Math.floor(r() * 8)); x += w + 1.5 + r() * 5; }
  }
  // trees and lamps along the south embankment and in the yard corners
  for (let k = -9; k <= 9; k++) { prop(b, kit, "tree_oak", k * 16 + 4, D0, 37.6, 9.5, k); prop(b, kit, "lantern", k * 16 - 4, D0, 30.9, 3.2); }
  for (const [px, pz] of [[-58, -42], [-58, -60], [-44, -78]]) prop(b, kit, "tree_oak", px, D0, pz, 10, px);
  for (let k = 0; k < 5; k++) prop(b, kit, "lantern", -54 + k * 10, D0, -37.6, 3.2);
  // ---- the foundry yard (golden shot 4): cobbles, a brick shed behind, the furnace with its chimney, the pit ----
  const F = FOUNDRY, bk = lam("foundryBrick", () => ({ map: brick() }));
  b.add(quad(V(F.x - 20, D0 + 0.012, F.z + 14), V(F.x + 20, D0 + 0.012, F.z + 14), V(F.x + 20, D0 + 0.012, F.z - 14), V(F.x - 20, D0 + 0.012, F.z - 14), 40 / 6, 28 / 6), cob);
  const shed = lam("foundryShed", () => ({ map: facadeHD("foundryShed", 26, 11, { wall: "#b5543c", shutter: "#3b3f52", brick: true, door: true }) }));
  b.add(quad(V(F.x - 13, D0, F.z - 10), V(F.x + 13, D0, F.z - 10), V(F.x + 13, D0 + 11, F.z - 10), V(F.x - 13, D0 + 11, F.z - 10)), shed);
  b.add(boxGeo(V(F.x - 13.3, D0, F.z - 22), V(F.x + 13.3, D0 + 11, F.z - 10.05), 3), bk);
  b.add(quad(V(F.x - 13.5, D0 + 11, F.z - 9.6), V(F.x + 13.5, D0 + 11, F.z - 9.6), V(F.x + 13.5, D0 + 15, F.z - 16), V(F.x - 13.5, D0 + 15, F.z - 16), 7, 2), slate);
  b.add(boxGeo(V(F.x - 7.0, D0, F.z - 6.0), V(F.x - 3.0, D0 + 3.4, F.z - 2.2), 1), bk);
  b.add(boxGeo(V(F.x - 5.8, D0 + 3.4, F.z - 5.0), V(F.x - 4.2, D0 + 17, F.z - 3.4), 1), bk);
  b.add(quad(V(F.x - 6.0, D0 + 0.3, F.z - 2.18), V(F.x - 4.0, D0 + 0.3, F.z - 2.18), V(F.x - 4.0, D0 + 2.0, F.z - 2.18), V(F.x - 6.0, D0 + 2.0, F.z - 2.18)), lam("furnaceMouth", () => ({ color: "#2a1a18" })));
  b.add(new THREE.CylinderGeometry(2.4, 2.6, 0.3, 32).translate(F.x, D0 + 0.15, F.z), lam("pitRim", () => ({ color: "#b49a74" })));
  for (const [sx, sz, s] of [[6, -4, 1.4], [8, 3, 1.0], [-9, 5, 1.2]]) b.add(boxGeo(V(F.x + sx - s, D0, F.z + sz - s * 0.7), V(F.x + sx + s, D0 + s * 0.6, F.z + sz + s * 0.7)), lam("sandPile", () => ({ color: "#c9ab7c" })));
  // crucible on a chain gantry over the pit
  const iron = lam("westIron", () => ({ color: "#3a3640" }));
  b.add(boxGeo(V(F.x - 3.4, D0, F.z - 2.4), V(F.x - 3.1, D0 + 5.2, F.z - 2.1)), iron);
  b.add(boxGeo(V(F.x + 3.1, D0, F.z - 2.4), V(F.x + 3.4, D0 + 5.2, F.z - 2.1)), iron);
  b.add(boxGeo(V(F.x - 3.4, D0 + 5.0, F.z - 2.4), V(F.x + 3.4, D0 + 5.3, F.z - 2.1)), iron);
  b.add(boxGeo(V(F.x - 1.6, D0 + 2.6, F.z - 2.3), V(F.x - 1.55, D0 + 5.0, F.z - 2.2)), iron);
  b.add(new THREE.CylinderGeometry(0.62, 0.45, 0.9, 16).rotateZ(-0.7).translate(F.x - 1.4, D0 + 2.4, F.z - 2.0), iron);
  // ---- the embankment table (golden shot 13): white cloth, a chair ----
  const cloth = lam("cloth", () => ({ color: "#f4f1ea" }));
  b.add(boxGeo(V(TABLE[0] - 0.55, D0 + 0.9, TABLE[2] - 0.45), V(TABLE[0] + 0.55, D0 + 0.93, TABLE[2] + 0.45)), cloth);
  b.add(boxGeo(V(TABLE[0] - 0.57, D0 + 0.55, TABLE[2] - 0.47), V(TABLE[0] + 0.57, D0 + 0.9, TABLE[2] + 0.47)), cloth);
  b.add(boxGeo(V(TABLE[0] - 0.06, D0, TABLE[2] - 0.06), V(TABLE[0] + 0.06, D0 + 0.55, TABLE[2] + 0.06)), iron);
  b.build(root);
  sp.build(root);
};
