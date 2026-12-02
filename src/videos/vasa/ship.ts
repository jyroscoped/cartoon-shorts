// The warship: a procedural, cartoon-proportioned 1620s two-decker built once and posed every frame.
// Local frame: bow toward +x, port side toward +z, waterline at y = 0, keel at y = -3.4. Two gun decks of
// gunports (red lids hinged at the top, bronze guns that run out), a tall gilded stern castle, three masts with
// yards and sails that fill, Swedish blue-and-yellow flags, a few shrouds. Pose = position, yaw, heel (roll about
// the long axis, + = tips toward +z), pitch, sink.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex, beamHD } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

export type ShipPose = { x: number; z: number; yaw: number; heel: number; pitch: number; sink: number; sails: number; guns: number; lids: number; flagT: number };
export const L0 = -20, L1 = 20; // stern .. bow (m)
const DECK = 5.4;
/** half beam at station u (0 stern .. 1 bow) */
const halfBeam = (u: number) => {
  if (u > 0.78) return 4.6 * Math.cos(((u - 0.78) / 0.22) * (Math.PI / 2)) ** 0.75 + 0.05;
  return 3.7 + 0.9 * Math.sin(Math.min(1, u / 0.35) * (Math.PI / 2));
};
const topY = (u: number) => DECK + (u < 0.24 ? 5.2 * (1 - Math.max(0, (u - 0.17) / 0.07)) : 0) + (u > 0.86 ? 1.6 * Math.min(1, (u - 0.86) / 0.04) : 0);
const keelY = (u: number) => (u > 0.85 ? -3.4 + 4.0 * ((u - 0.85) / 0.15) ** 1.6 : -3.4);
/** cross-section profile: s 0 (keel) .. 1 (rail) -> fraction of the half beam (tumblehome above the waterline) */
const prof = (s: number) => (s < 0.5 ? Math.sin((s / 0.5) * (Math.PI / 2)) ** 0.55 : 1 - 0.16 * ((s - 0.5) / 0.5) ** 1.4);
const xOf = (u: number) => L0 + (L1 - L0) * u;

export const GUN_ROWS = [1.55, 3.55]; // port sill heights (m above the waterline)
const PORT_U = Array.from({ length: 11 }, (_, i) => 0.24 + i * 0.05); // 11 ports per row per side = 44 visible + 20 in castle/bow

/** world matrix of the ship for a pose */
export const shipMatrix = (p: ShipPose, out = new THREE.Matrix4()) => {
  const e = new THREE.Euler(p.heel, p.yaw, p.pitch, "YXZ");
  return out.compose(V(p.x, -p.sink, p.z), new THREE.Quaternion().setFromEuler(e), V(1, 1, 1));
};
/** a point on the main deck (local x along the ship, z across) in world space */
export const deckPoint = (p: ShipPose, lx: number, lz: number, ly = DECK) => V(lx, ly, lz).applyMatrix4(shipMatrix(p));
export const DECK_Y = DECK;

const hullTex = () => ctex("vasaHull", 1024, 1024, (g, r) => {
  // dark oiled oak strakes with near-black seams, a paler wale band at each gun deck
  const S = 1024, n = 32, h = S / n;
  for (let k = 0; k < n; k++) {
    const c = ["#8a5a3a", "#94643f", "#7e5234", "#9a6a45"][Math.floor(r() * 4)];
    g.fillStyle = c; g.fillRect(0, k * h, S, h);
    g.fillStyle = "rgba(20,10,6,.85)"; g.fillRect(0, k * h, S, 2.5);
    for (let j = 0; j < 4; j++) { const x = r() * S; g.fillStyle = "rgba(20,10,6,.6)"; g.fillRect(x, k * h, 2, h); }
  }
});
const sternTex = () => ctex("vasaStern", 512, 768, (g) => {
  // gilded transom: blue field, gold frames, a lion mask and a crown (period carving read as paint)
  g.fillStyle = "#2c4f8f"; g.fillRect(0, 0, 512, 768);
  g.strokeStyle = "#e6b23a"; g.lineWidth = 18;
  for (const [x, y, w, h] of [[40, 60, 432, 180], [40, 280, 432, 200], [40, 520, 432, 200]] as const) g.strokeRect(x, y, w, h);
  g.fillStyle = "#e6b23a";
  g.beginPath(); g.moveTo(186, 150); g.lineTo(206, 90); g.lineTo(236, 130); g.lineTo(256, 70); g.lineTo(276, 130); g.lineTo(306, 90); g.lineTo(326, 150); g.closePath(); g.fill();
  g.beginPath(); g.arc(256, 380, 70, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2c4f8f"; g.beginPath(); g.arc(230, 365, 10, 0, 7); g.arc(282, 365, 10, 0, 7); g.fill();
  g.fillStyle = "#b5323a"; g.fillRect(226, 405, 60, 14);
  for (let i = 0; i < 6; i++) { g.fillStyle = "#1c1410"; g.fillRect(70 + i * 66, 560, 40, 120); }
});
const flagTexSE = () => ctex("flagSE", 320, 200, (g) => {
  g.fillStyle = "#1f5aa8"; g.fillRect(0, 0, 320, 200);
  g.fillStyle = "#f2c230"; g.fillRect(100, 0, 40, 200); g.fillRect(0, 80, 320, 40);
});
const sailTex = () => ctex("vasaSail", 256, 256, (g) => {
  g.fillStyle = "#efe4c9"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(120,96,60,.35)"; g.lineWidth = 3;
  for (let x = 32; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
});

type Port = { lid: THREE.Mesh; gun: THREE.Mesh; side: number; x: number; y: number; w: number };
type Sail = { mesh: THREE.Mesh; furl: THREE.Mesh; w: number; h: number; base: Float32Array };

export class Ship {
  group = new THREE.Group();
  private ports: Port[] = [];
  private sails: Sail[] = [];
  private flags: { mesh: THREE.Mesh; w: number; base: Float32Array }[] = [];

  constructor() {
    const G = this.group, b = new Batch();
    const hullM = lam("vasaHull", () => ({ map: hullTex(), side: THREE.DoubleSide }));
    const darkM = lam("vasaDark", () => ({ color: "#2a1c16" }));
    const deckM = lam("vasaDeck", () => ({ map: beamHD(), color: "#d9b98a" }));
    const goldM = twoTone(new THREE.MeshPhongMaterial({ color: "#e6b23a", specular: "#fff1b0", shininess: 50 }), 0.15);
    const redM = lam("vasaRed", () => ({ color: "#b8323a" }));
    const mastM = lam("vasaMast", () => ({ color: "#8a5a35" }));
    const sternM = lam("vasaStern", () => ({ map: sternTex() }));
    // ---- hull: lofted sections, both sides ----
    const NU = 48, NS = 14;
    for (const side of [-1, 1]) {
      const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let i = 0; i <= NU; i++) {
        const u = i / NU, x = xOf(u), y0 = keelY(u), y1 = topY(u), hb = halfBeam(u);
        for (let j = 0; j <= NS; j++) {
          const s = j / NS, y = y0 + (y1 - y0) * s, w = hb * prof(s) * (y > DECK + 0.3 ? 0.86 : 1);
          pos.push(x, y, side * w); uv.push(x / 6, y / 6);
        }
      }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NS; j++) {
        const a = i * (NS + 1) + j, c = a + NS + 1;
        if (side > 0) idx.push(a, c, a + 1, c, c + 1, a + 1); else idx.push(a, a + 1, c, c, a + 1, c + 1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      b.add(g, hullM);
    }
    // transom (flat stern) with the gilded painting, and a black under-counter
    const hbS = halfBeam(0), tY = topY(0);
    const tr = new THREE.PlaneGeometry(hbS * 2 * 0.9, tY - 1.2); tr.rotateY(-Math.PI / 2);
    b.add(tr, sternM, new THREE.Matrix4().makeTranslation(L0 - 0.02, 1.2 + (tY - 1.2) / 2, 0));
    const low = new THREE.PlaneGeometry(hbS * 1.6, 4.6); low.rotateY(-Math.PI / 2);
    b.add(low, darkM, new THREE.Matrix4().makeTranslation(L0 - 0.01, -1.1, 0));
    // decks: waist, quarterdeck (stern castle top), forecastle
    const deckAt = (u0: number, u1: number, y: number, k = 0.86) => {
      const w = Math.min(halfBeam(u0), halfBeam(u1)) * k;
      b.add(boxGeo(V(xOf(u0), y - 0.25, -w), V(xOf(u1), y, w), 2), deckM);
    };
    deckAt(0.17, 0.86, DECK + 0.02, 0.84); deckAt(0.0, 0.17, DECK + 5.2, 0.8); deckAt(0.86, 0.95, DECK + 1.6, 0.7);
    // rails and gilded wales
    for (const side of [-1, 1]) {
      for (const [y, m, t] of [[DECK + 0.95, mastM, 0.14], [GUN_ROWS[0] - 0.45, goldM, 0.12], [GUN_ROWS[1] + 1.25, goldM, 0.12]] as const) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 30; i++) { const u = 0.03 + (i / 30) * 0.87, x = xOf(u); const s = (y - keelY(u)) / (topY(u) - keelY(u)); pts.push(V(x, y, side * (halfBeam(u) * prof(Math.min(1, Math.max(0, s))) * (y > DECK + 0.3 ? 0.86 : 1) + 0.05))); }
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], c = pts[i + 1], len = a.distanceTo(c);
          const g = new THREE.BoxGeometry(len, t, t);
          b.add(g, m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
        }
      }
    }
    // beakhead + bowsprit + a gold lion
    const bs = new THREE.CylinderGeometry(0.22, 0.32, 14, 10); bs.rotateZ(-Math.PI / 2 + 0.35);
    b.add(bs, mastM, new THREE.Matrix4().makeTranslation(L1 + 4.5, DECK + 3.0, 0));
    const lion = new THREE.SphereGeometry(0.9, 12, 10);
    b.add(lion, goldM, new THREE.Matrix4().compose(V(L1 + 0.4, DECK + 0.8, 0), new THREE.Quaternion(), V(1.5, 1, 0.8)));
    // stern lanterns
    for (const z of [-1.6, 0, 1.6]) b.add(new THREE.CylinderGeometry(0.28, 0.2, 0.9, 8), goldM, new THREE.Matrix4().makeTranslation(L0 + 0.6, tY + 0.7, z));
    // masts, tops, yards
    const MASTS: [number, number, number[]][] = [[xOf(0.78), 30, [12, 21, 27.5]], [xOf(0.5), 34, [13, 23.5, 31]], [xOf(0.22), 25, [DECK + 9, 20]]];
    const sailM = lam("vasaSail", () => ({ map: sailTex(), side: THREE.DoubleSide }));
    const furlM = lam("vasaFurl", () => ({ color: "#e2d6b8" }));
    for (const [mx, h, yards] of MASTS) {
      b.add(new THREE.CylinderGeometry(0.28, 0.5, h, 10).translate(0, h / 2, 0), mastM, new THREE.Matrix4().makeTranslation(mx, DECK - 1, 0));
      for (const [k, yy] of yards.entries()) {
        const yw = (k === 0 ? 11 : k === 1 ? 8.5 : 5.5) * (h / 34);
        const yd = new THREE.CylinderGeometry(0.14, 0.14, yw * 2, 8); yd.rotateX(Math.PI / 2);
        b.add(yd, mastM, new THREE.Matrix4().makeTranslation(mx + 0.5, yy, 0));
        if (k < yards.length - 1 || yards.length === 2) b.add(new THREE.CylinderGeometry(1.2, 0.9, 0.5, 12), mastM, new THREE.Matrix4().makeTranslation(mx, yy - 0.9, 0)); // fighting top
        // sail hanging from this yard down to the next yard (or the deck)
        const below = k === 0 ? DECK + 2.5 : yards[k - 1] + 0.6, sh = Math.max(3, yy - below - 0.4), sw = yw * 1.85;
        const sg = new THREE.PlaneGeometry(sw, sh, 10, 6); sg.rotateY(Math.PI / 2);
        const mesh = new THREE.Mesh(sg, sailM); mesh.position.set(mx + 0.75, yy - 0.3 - sh / 2, 0); mesh.castShadow = true; mesh.receiveShadow = true;
        const fg = new THREE.CylinderGeometry(0.35, 0.35, sw * 0.95, 8); fg.rotateX(Math.PI / 2);
        const furl = new THREE.Mesh(fg, furlM); furl.position.set(mx + 0.55, yy - 0.4, 0); furl.castShadow = true;
        G.add(mesh, furl);
        this.sails.push({ mesh, furl, w: sw, h: sh, base: Float32Array.from(sg.attributes.position.array as Float32Array) });
      }
      // flag at the masthead
      const fgeo = new THREE.PlaneGeometry(4.2, 2.6, 12, 1);
      fgeo.translate(2.1, 0, 0);
      const fl = new THREE.Mesh(fgeo, lam("flagSE", () => ({ map: flagTexSE(), side: THREE.DoubleSide })));
      fl.position.set(mx, DECK - 1 + h + 1.2, 0); fl.castShadow = true;
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), mastM, new THREE.Matrix4().makeTranslation(mx, DECK - 1 + h + 1.0, 0));
      G.add(fl); this.flags.push({ mesh: fl, w: 4.2, base: Float32Array.from(fgeo.attributes.position.array as Float32Array) });
    }
    // big ensign on the stern staff
    b.add(new THREE.CylinderGeometry(0.08, 0.1, 6, 6), mastM, new THREE.Matrix4().makeTranslation(L0 - 0.8, tY + 3, 0));
    const eg = new THREE.PlaneGeometry(6, 3.8, 14, 1); eg.translate(-3, 0, 0);
    const ens = new THREE.Mesh(eg, lam("flagSE", () => ({ map: flagTexSE(), side: THREE.DoubleSide })));
    ens.position.set(L0 - 0.8, tY + 4.0, 0); ens.castShadow = true;
    G.add(ens); this.flags.push({ mesh: ens, w: -6, base: Float32Array.from(eg.attributes.position.array as Float32Array) });
    // shrouds: lines from the rail to below each fighting top
    const rope = lam("rope", () => ({ color: "#2a1e2a" }));
    for (const [mx, , yards] of MASTS) for (const side of [-1, 1]) for (let k = -2; k <= 2; k++) {
      const a = V(mx + k * 0.9, DECK + 1, side * (halfBeam(0.5) * 0.9 + 0.3)), c = V(mx, yards[0] - 1.1, side * 0.9);
      const g = new THREE.CylinderGeometry(0.028, 0.028, a.distanceTo(c), 4);
      b.add(g, rope, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    }
    // stays between the mastheads and to the bowsprit
    for (const [a, c] of [[V(MASTS[0][0], 34, 0), V(L1 + 10, DECK + 5.4, 0)], [V(MASTS[1][0], 37, 0), V(MASTS[0][0], 22, 0)], [V(MASTS[2][0], 27, 0), V(MASTS[1][0], 24, 0)]] as const) {
      const g = new THREE.CylinderGeometry(0.05, 0.05, a.distanceTo(c), 4);
      b.add(g, rope, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    }
    b.build(G);
    // rigging draws its own thin dark line: keep it out of the world ink pass (it doubled every rope to 6-14 px)
    G.traverse((o) => { if ((o as THREE.Mesh).material === rope) o.layers.set(NOINK); });
    // ---- gunports: dark opening (static), red lid + bronze gun (posed) ----
    const holeM = lam("vasaHole", () => ({ color: "#140d0b" }));
    const gunM = twoTone(new THREE.MeshPhongMaterial({ color: "#6a5426", specular: "#d8c27a", shininess: 40 }), 0.15);
    const hb2 = new Batch();
    for (const side of [-1, 1]) for (const y of GUN_ROWS) for (const u of PORT_U) {
      const x = xOf(u), s = (y + 0.45 - keelY(u)) / (topY(u) - keelY(u)), w = halfBeam(u) * prof(s) * (y > DECK + 0.3 ? 0.86 : 1);
      hb2.add(boxGeo(V(x - 0.48, y, side * w - 0.06), V(x + 0.48, y + 0.9, side * w + 0.06)), holeM);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.1).translate(0, -0.5, side * 0.06), redM);
      lid.position.set(x, y + 0.95, side * (w + 0.04)); lid.castShadow = true;
      const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 2.4, 10).rotateX(Math.PI / 2), gunM);
      gun.position.set(x, y + 0.45, side * w); gun.castShadow = true;
      G.add(lid, gun);
      this.ports.push({ lid, gun, side, x, y, w });
    }
    hb2.build(G);
    G.rotation.order = "YXZ";
  }

  /** pose for this frame; t = seconds (flags + sail ripple) */
  update(p: ShipPose, t: number) {
    const G = this.group;
    G.position.set(p.x, -p.sink, p.z); G.rotation.set(p.heel, p.yaw, p.pitch, "YXZ");
    // ports: lids swing up (0 closed .. 1 open), guns slide out in order (guns 0..1 over all ports)
    this.ports.forEach((q, i) => {
      q.lid.rotation.x = -q.side * p.lids * 1.25;
      const order = (i % (this.ports.length / 2)) / (this.ports.length / 2), out = Math.max(0, Math.min(1, (p.guns - order * 0.85) / 0.15));
      q.gun.visible = out > 0.01;
      q.gun.position.z = q.side * (q.w - 0.9 + 1.5 * out);
    });
    // sails: furled (rolled on the yard) at 0, hanging at ~0.3, filled and bellied at 1
    for (const s of this.sails) {
      const show = p.sails > 0.05;
      s.mesh.visible = show; s.furl.visible = p.sails < 0.5;
      if (!show) continue;
      const a = s.mesh.geometry.attributes.position as THREE.BufferAttribute, B = s.base, drop = Math.min(1, p.sails / 0.3);
      for (let i = 0; i < a.count; i++) {
        const y0 = B[i * 3 + 1], z0 = B[i * 3 + 2], v = 0.5 - y0 / s.h; // 0 at the yard .. 1 at the foot
        const yy = s.h / 2 - (s.h / 2 - y0) * drop, belly = p.sails > 0.3 ? (p.sails - 0.3) / 0.7 : 0;
        const bx = belly * 1.6 * Math.sin(Math.PI * Math.min(1, v * 1.1)) * (1 - (2 * z0 / s.w) ** 2) + 0.06 * Math.sin(t * 3 + z0 + y0) * (1 - belly);
        a.setXYZ(i, bx, yy, z0);
      }
      a.needsUpdate = true; s.mesh.geometry.computeVertexNormals();
    }
    for (const f of this.flags) {
      const a = f.mesh.geometry.attributes.position as THREE.BufferAttribute, B = f.base;
      for (let i = 0; i < a.count; i++) {
        const x0 = B[i * 3], u = Math.abs(x0 / f.w);
        a.setXYZ(i, x0, B[i * 3 + 1] + 0.1 * u * Math.sin(t * 4 - u * 3), 0.5 * u * Math.sin(p.flagT * 5.5 - u * 5));
      }
      a.needsUpdate = true;
    }
  }
}
