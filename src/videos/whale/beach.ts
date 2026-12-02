// The Oregon beach in 1970, our own cartoon version: sand from the surf line up to a grassy dune ridge (parking lot,
// boardwalk, the park), sea stacks in the surf, a small coastal town of houses and pines on the ridge; plus the hero
// props posed every frame from story.ts beachPose: the dead whale (whole / scorched), the 20 dynamite cases, the
// burial mound, the highway department's truck and sign, the brand-new car whose roof a chunk of blubber flattens,
// and the park sign fifty years later.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, house, prop, Kit, Ray, setSight } from "./build";
import { ctex, grassHD, planksHD } from "./paint";
import { D0, DUNE, WH, WH_LEN, WH_R, BeachPose, crateSlot, TRUCK, SIGN_AT, CAR, CAR_YAW, KID_AT, PARK, chunkY } from "./story";

const TAU = Math.PI * 2;
// ---------------- textures ----------------
export const sandHD = (key = "sandHD", base = "#ecd3a2", dark = "196,160,104", light = "252,234,196") => ctex(key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) {
    const x = r() * S, y = r() * S, rad = 80 + r() * 220, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${r() < 0.5 ? dark : light},0.25)`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 70; i++) { // wind ripples
    const x = r() * S, y = r() * S, w = 40 + r() * 120;
    g.strokeStyle = `rgba(${dark},0.28)`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? dark : light},0.5)`; g.fillRect(r() * S, r() * S, 2, 2); }
  for (let i = 0; i < 24; i++) { // shells and pebbles
    g.fillStyle = r() < 0.5 ? "#f7efe2" : "#9a8f86"; g.beginPath(); g.ellipse(r() * S, r() * S, 4 + r() * 4, 3 + r() * 3, r() * 3, 0, TAU); g.fill();
  }
});
const duneTex = () => ctex("duneGrass", 1024, 1024, (g, r) => {
  const S = 1024;
  g.drawImage(sandHD().image as HTMLCanvasElement, 0, 0);
  g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 900; i++) { // beach-grass tufts
    const x = r() * S, y = r() * S, h = 14 + r() * 22;
    g.strokeStyle = r() < 0.5 ? "rgba(122,150,72,0.85)" : "rgba(160,176,92,0.8)";
    for (const dx of [-5, 0, 5]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx, y - h * 0.6, x + dx * 2.2, y - h); g.stroke(); }
  }
});
const asphalt = () => ctex("asphalt", 512, 512, (g, r) => {
  g.fillStyle = "#6c6870"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "40,38,46" : "150,146,150"},0.4)`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.fillStyle = "#f2efe6"; for (const x of [40, 296]) g.fillRect(x, 0, 10, 512);
});
/** the whale's skin: slate grey with lighter mottling and barnacle patches, pale belly; u around the body (0.25 = top,
 *  0.75 = belly, 0 = the side toward +z), v along the profile (0 = tail stock .. 1 = snout); scorched = soot after the blast */
const whaleTex = (scorched: boolean) => ctex("whale" + +scorched, 1024, 512, (g, r) => {
  const S = 1024, H = 512;
  const gr = g.createLinearGradient(0, 0, S, 0);
  gr.addColorStop(0, "#8d97a6"); gr.addColorStop(0.25, "#6f7a8c"); gr.addColorStop(0.5, "#8d97a6"); gr.addColorStop(0.68, "#c9ccd2"); gr.addColorStop(0.82, "#c9ccd2"); gr.addColorStop(1, "#8d97a6");
  g.fillStyle = gr; g.fillRect(0, 0, S, H);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "225,228,234" : "70,78,92"},0.22)`; g.beginPath(); g.ellipse(r() * S, r() * H, 6 + r() * 26, 4 + r() * 14, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(236,232,220,0.75)"; const x = r() * S * 0.5, y = H * (0.45 + r() * 0.5); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + r() * 18, y + r() * 12, 2 + r() * 3, 0, TAU); g.fill(); } }
  // the face on the +z side (u ~ 0): X eye and a long down-turned mouth line near the snout (v ~ 0.82-0.95)
  for (const u0 of [0, S]) {
    const ex = u0 + (u0 ? -22 : 22), ey = H * (1 - 0.86);
    g.strokeStyle = "#241726"; g.lineWidth = 7; g.lineCap = "round";
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ex - 13, ey - 13 * s); g.lineTo(ex + 13, ey + 13 * s); g.stroke(); }
    g.lineWidth = 6; g.beginPath(); g.moveTo(u0 + (u0 ? 60 : -60), H * (1 - 0.96)); g.quadraticCurveTo(u0 + (u0 ? 70 : -70), H * (1 - 0.86), u0 + (u0 ? 40 : -40), H * (1 - 0.78)); g.stroke();
  }
  if (scorched) for (let i = 0; i < 26; i++) {
    const x = r() * S, y = r() * H * 0.9, rad = 30 + r() * 70, gg = g.createRadialGradient(x, y, 0, x, y, rad);
    gg.addColorStop(0, "rgba(40,34,40,0.85)"); gg.addColorStop(0.6, "rgba(60,50,52,0.45)"); gg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
});
const crateTex = () => ctex("crate", 256, 256, (g, r) => {
  g.fillStyle = "#b98a52"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) { g.fillStyle = "rgba(90,58,30,0.6)"; g.fillRect(0, y, 256, 4); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,80,40" : "220,180,120"},0.3)`; g.fillRect(0, r() * 256, 256, 1 + r() * 2); }
  g.fillStyle = "#c0353a"; g.fillRect(0, 96, 256, 64);
  // a stencilled DYNAMITE above the band, three dynamite sticks with fuses on it
  g.fillStyle = "#2a1a12"; g.font = "900 40px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DYNAMITE", 128, 58, 220);
  g.fillText("DANGER", 128, 200, 200);
  for (const x of [88, 128, 168]) { g.fillStyle = "#e2453c"; g.fillRect(x - 13, 104, 26, 48); g.strokeStyle = "#241726"; g.lineWidth = 4; g.strokeRect(x - 13, 104, 26, 48); g.beginPath(); g.moveTo(x, 104); g.quadraticCurveTo(x + 8, 92, x + 4, 84); g.stroke(); }
  g.strokeStyle = "#5a3a20"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248);
});
const signTex = (key: string, lines: string[], bg: string, fg: string, icon?: "whale" | "road") => ctex(key, 1024, 384, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(14, 14, 996, 356);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const x0 = icon ? 600 : 512;
  lines.forEach((t, i) => { g.font = `900 ${lines.length > 2 ? 78 : 96}px Arial Black, Arial, sans-serif`; g.fillText(t, x0, 192 + (i - (lines.length - 1) / 2) * (lines.length > 2 ? 96 : 116), icon ? 760 : 940); });
  if (icon === "whale") { // a little smiling whale with a spout
    g.fillStyle = "#3f6fb5"; g.beginPath(); g.ellipse(150, 220, 110, 62, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(240, 210); g.lineTo(300, 160); g.lineTo(300, 260); g.fill();
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.arc(105, 205, 12, 0, TAU); g.fill();
    g.strokeStyle = "#3f6fb5"; g.lineWidth = 10; for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + 60 * Math.sin(a), 90); g.stroke(); }
  }
});
const carTex = () => ctex("carBody", 512, 256, (g) => {
  g.fillStyle = "#3f86d6"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#e8edf2"; g.fillRect(0, 150, 512, 14); // chrome strip
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 30, 512, 18);
});
const cabinTex = () => ctex("carCabin", 512, 256, (g) => {
  g.fillStyle = "#3f86d6"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#7fa6cf"; g.fillRect(30, 50, 210, 170); g.fillRect(272, 50, 210, 170);
  g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(60, 200); g.lineTo(120, 60); g.lineTo(150, 60); g.lineTo(90, 200); g.fill();
  g.strokeStyle = "#e8edf2"; g.lineWidth = 10; g.strokeRect(30, 50, 210, 170); g.strokeRect(272, 50, 210, 170);
});

// ---------------- static set ----------------
/** horizontal (or sloped) quad facing up over x0..x1, z0..z1: height y0 at z0, y1 at z1 */
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y0: number, y1 = y0) =>
  quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y0, z0), V(x0, y0, z0), u, v);
/** sea stack: a lumpy lathe rock with a green cap */
const stack = (b: Batch, rock: THREE.Material, cap: THREE.Material, x: number, z: number, h: number, w: number, seed: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) { const v = i / 8; pts.push(new THREE.Vector2(w * (1 - 0.55 * v ** 1.4) * (1 + 0.08 * Math.sin(seed + i * 2.1)), -2 + (h + 2) * v)); }
  pts.push(new THREE.Vector2(0, h));
  const g = new THREE.LatheGeometry(pts, 14);
  g.scale(1, 1, 0.8);
  b.add(g, rock, new THREE.Matrix4().makeRotationY(seed).setPosition(x, 0, z));
  b.add(new THREE.SphereGeometry(w * 0.48, 12, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.4, 0.8), cap, new THREE.Matrix4().setPosition(x, h - 0.2, z));
};

export const buildBeach = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  const b = new Batch();
  const sand = lam("sandHD", () => ({ map: sandHD() })), wet = lam("sandWet", () => ({ map: sandHD("sandWet", "#c9ad7e", "150,120,80", "214,190,150") }));
  const dune = lam("duneGrass", () => ({ map: duneTex() })), grass = lam("grassHD", () => ({ map: grassHD(), color: "#d6dccb" }));
  const asp = lam("asphalt", () => ({ map: asphalt() })), wood = lam("planksHD", () => ({ map: planksHD() }));
  const rock = lam("stackRock", () => ({ color: "#6d6470" })), cap = lam("stackCap", () => ({ color: "#6f9a52" }));
  // sand: wet band under the surf line, the beach, the dune face, the ridge (beach grass)
  b.add(quadUp(-900, 900, -8, 1, 450, 4.5, -0.35, D0 * 0.6), wet);
  b.add(quadUp(-900, 900, 1, 4, 450, 1.5, D0 * 0.6, D0), wet);
  b.add(quadUp(-900, 900, 4, 108, 225, 26, D0), sand);
  b.add(quadUp(-900, 900, 108, 122, 225, 3.5, D0, DUNE), sand);
  b.add(quadUp(-900, 900, 122, 900, 225, 194.5, DUNE), dune);
  // parking lot round the car, the boardwalk for the ketchup kid, the park lawn
  b.add(quadUp(CAR[0] - 14, CAR[0] + 14, CAR[2] - 7, CAR[2] + 9, 3.5, 4, DUNE + 0.02), asp);
  b.add(quadUp(KID_AT[0] - 6, KID_AT[0] + 6, KID_AT[2] - 1.6, KID_AT[2] + 1.6, 3, 0.8, DUNE + 0.12), wood);
  b.add(boxGeo(V(KID_AT[0] - 6, DUNE, KID_AT[2] - 1.6), V(KID_AT[0] + 6, DUNE + 0.12, KID_AT[2] + 1.6)), wood);
  b.add(quadUp(PARK[0] - 16, PARK[0] + 16, PARK[2] - 4, PARK[2] + 22, 4, 6.5, DUNE + 0.02), grass);
  // sea stacks
  for (const [x, z, h, w, s] of [[-70, -48, 22, 9, 1], [-52, -62, 12, 5, 2], [64, -95, 26, 11, 3], [120, -70, 10, 5, 4], [-150, -120, 30, 13, 5]] as const) stack(b, rock, cap, x, z, h, w, s);
  b.build(root);
  // the town on the ridge, pines and beach grass on the dunes, the park's trees and benches
  const tb = new Batch();
  for (let i = 0; i < 26; i++) {
    const x = -240 + i * 19 + (i % 3) * 4, z = 232 + (i % 4) * 22;
    house(tb, x, z, (i % 2) * 0.2 - 0.1, 9 + (i % 3) * 2, 8, 5 + (i % 3), i, DUNE);
  }
  for (let i = 0; i < 60; i++) {
    const x = -260 + ((i * 37) % 520), z = 190 + ((i * 53) % 120);
    prop(tb, kit, i % 3 ? "tree_cone" : "tree_fat", x, DUNE, z, 9 + (i % 5) * 2, i);
  }
  for (let i = 0; i < 40; i++) prop(tb, kit, "grass_large", -120 + ((i * 41) % 260), D0 + (i % 2 ? 3 : 0), i % 2 ? 126 + (i % 7) * 3 : 100 + (i % 5) * 2, 0.9, i);
  for (const [dx, dz, h] of [[-12, 4, 8], [12, 2, 9], [-9, 16, 7], [11, 18, 8]] as const) prop(tb, kit, "tree_oak", PARK[0] + dx, DUNE, PARK[2] + dz, h, dx);
  for (const dx of [-5, 5]) prop(tb, kit, "stall-bench", PARK[0] + dx, DUNE, PARK[2] + 3.5, 0.9, Math.PI);
  tb.build(root);
};

// ---------------- the posed props ----------------
export class BeachProps {
  group = new THREE.Group();
  private whale: THREE.Mesh;
  private wMats: THREE.Material[];
  private crates: THREE.Mesh[] = [];
  private mound: THREE.Mesh;
  private roof = new THREE.Group();
  private chunk: THREE.Mesh;
  private parkSign: THREE.Mesh;
  private hwy = new THREE.Group();
  private chunkTop: number;
  constructor() {
    // ---- the whale: a lathe body along x (snout at -x), flattened a little, tail flukes and a flipper ----
    const prof: [number, number][] = [[0.05, -7], [0.42, -6.6], [0.7, -5.6], [1.05, -4], [1.4, -2], [1.6, 0], [1.65, 2], [1.62, 4], [1.45, 5.6], [1.05, 6.5], [0.55, 6.95], [0, 7.05]];
    const wg = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * WH_R / 1.65, (h * WH_LEN) / 14)), 48, 0, TAU);
    wg.rotateZ(Math.PI / 2); // +h (snout) -> -x, the lathe's phi = 0 side faces +z (u = 0)
    wg.scale(1, 0.82, 1);
    this.wMats = [false, true].map((s) => lam("whaleM" + +s, () => ({ map: whaleTex(s) })));
    this.whale = new THREE.Mesh(wg, this.wMats[0]);
    this.whale.castShadow = true; this.whale.receiveShadow = true;
    this.whale.position.set(WH[0], D0 + 1.05, WH[2]);
    this.whale.rotation.x = 0.12; // rolled a little onto its side, toward the land
    const skin = lam("whaleSkin", () => ({ color: "#7d8798" }));
    const fluke = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.6, 2.2), new THREE.Vector2(2.1, 1.9), new THREE.Vector2(1.2, 0), new THREE.Vector2(2.1, -1.9), new THREE.Vector2(1.6, -2.2)]);
    const fg = new THREE.ExtrudeGeometry(fluke, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
    fg.rotateX(Math.PI / 2); fg.translate(WH_LEN / 2 - 0.2, 0.05, 0);
    const fl = new THREE.Mesh(fg, skin); fl.castShadow = true; fl.rotation.z = -0.05;
    this.whale.add(fl);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8).scale(1.1, 0.12, 0.45).rotateY(-0.5), skin);
    fin.position.set(-3.6, -0.55, 1.5); fin.castShadow = true;
    this.whale.add(fin);
    this.group.add(this.whale);
    // ---- 20 dynamite cases ----
    const cm = lam("crate", () => ({ map: crateTex() }));
    const cg = new THREE.BoxGeometry(0.58, 0.4, 0.44);
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(cg, cm); m.castShadow = true; m.receiveShadow = true;
      m.position.set(...crateSlot(i)); m.rotation.y = 0.04 * Math.sin(i * 2.3);
      this.crates.push(m); this.group.add(m);
    }
    // ---- the burial mound (shot 15 on) ----
    this.mound = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), lam("sandHD", () => ({ map: sandHD() })));
    this.mound.position.set(WH[0], D0 - 0.05, WH[2]); this.mound.castShadow = true; this.mound.receiveShadow = true;
    this.group.add(this.mound);
    // ---- the highway department: yellow truck and the sign ----
    const yel = lam("truckYel", () => ({ color: "#f2b632" })), blk = lam("tyre", () => ({ color: "#2b2730" })), glass = lam("glassBlue", () => ({ color: "#8fb2d6" }));
    const tb = new Batch(), tm = new THREE.Matrix4().makeRotationY(-0.3).setPosition(...TRUCK);
    tb.add(boxGeo(V(-2.6, 0.55, -1.1), V(2.6, 1.0, 1.1)), yel, tm);
    tb.add(boxGeo(V(0.9, 1.0, -1.05), V(2.6, 2.3, 1.05)), yel, tm);
    tb.add(boxGeo(V(1.75, 1.55, -1.0), V(2.62, 2.15, 1.0)), glass, tm);
    tb.add(boxGeo(V(-2.6, 1.0, -1.1), V(0.6, 2.0, -0.95)), yel, tm); tb.add(boxGeo(V(-2.6, 1.0, 0.95), V(0.6, 2.0, 1.1)), yel, tm); tb.add(boxGeo(V(-2.6, 1.0, -1.1), V(-2.45, 2.0, 1.1)), yel, tm);
    for (const [x, z] of [[-1.7, -1.1], [-1.7, 1.1], [1.7, -1.1], [1.7, 1.1]]) tb.add(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 18).rotateX(Math.PI / 2).translate(x, 0.48, z), blk, tm);
    const post = lam("postWood", () => ({ color: "#7a5233" }));
    const sm = new THREE.Matrix4().makeRotationY(-0.35).setPosition(...SIGN_AT);
    for (const x of [-1.1, 1.1]) tb.add(boxGeo(V(x - 0.07, 0, -0.07), V(x + 0.07, 2.5, 0.07)), post, sm);
    tb.add(new THREE.PlaneGeometry(2.6, 0.98).translate(0, 1.95, 0.08), lam("signHwy", () => ({ map: signTex("signHwy", ["STATE HIGHWAY", "DIVISION"], "#2f6a43", "#f4f1ea", "road") })), sm);
    tb.build(this.hwy); this.group.add(this.hwy); // the 1970 truck + highway sign: hidden in the 50-years-later shots
    // the park sign (fifty years later), facing +z
    const pm = new THREE.Matrix4().setPosition(...PARK);
    for (const x of [-1.62, 1.62]) tb.add(boxGeo(V(x - 0.1, 0, -0.1), V(x + 0.1, 2.0, 0.1)), post, pm);
    tb.add(boxGeo(V(-1.75, 0.8, -0.06), V(1.75, 1.98, 0.04)), post, pm);
    this.parkSign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.1).translate(0, 1.39, 0.05), lam("signPark", () => ({ map: signTex("signPark", ["EXPLODING WHALE", "MEMORIAL", "PARK"], "#f1e3c2", "#3a2a20", "whale") })));
    this.parkSign.applyMatrix4(pm); this.parkSign.receiveShadow = true;
    this.group.add(this.parkSign);
    tb.build(this.group);
    // ---- the brand-new car: body, cabin (the roof group flattens), wheels; a 3D chunk of blubber ----
    const car = new THREE.Group();
    car.position.set(...CAR); car.rotation.y = CAR_YAW;
    const bodyM = lam("carBody", () => ({ map: carTex() })), cabM = lam("carCabin", () => ({ map: cabinTex() })), chrome = lam("chrome", () => ({ color: "#e8edf2" }));
    const cb = new Batch();
    cb.add(boxGeo(V(-2.55, 0.42, -0.98), V(2.55, 1.12, 0.98)), bodyM);
    cb.add(boxGeo(V(-2.65, 0.4, -0.95), V(-2.5, 0.62, 0.95)), chrome); cb.add(boxGeo(V(2.5, 0.4, -0.95), V(2.65, 0.62, 0.95)), chrome);
    for (const [x, z] of [[-1.6, -0.92], [-1.6, 0.92], [1.6, -0.92], [1.6, 0.92]]) cb.add(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 18).rotateX(Math.PI / 2).translate(x, 0.38, z), blk);
    cb.build(car);
    const rb = new Batch();
    rb.add(new THREE.CylinderGeometry(0.5, 0.75, 1, 4, 1).rotateY(Math.PI / 4).scale(2.6, 0.62, 1.3).translate(-0.2, 0.31, 0), cabM);
    rb.build(this.roof);
    this.roof.position.y = 1.12;
    car.add(this.roof);
    this.group.add(car);
    this.chunk = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2).scale(0.95, 0.6, 0.8), lam("blubber", () => ({ color: "#d9b9b4" })));
    this.chunk.castShadow = true;
    this.chunkTop = DUNE + 1.12 + 0.62;
    this.group.add(this.chunk);
  }
  update(p: BeachPose, f: number, id: number) {
    this.parkSign.visible = id !== 18;
    this.hwy.visible = id < 18;
    this.whale.material = this.wMats[p.scorch ? 1 : 0];
    this.whale.visible = p.mound < 0.98;
    this.crates.forEach((c, i) => { c.visible = i < p.crates; });
    this.mound.visible = p.mound > 0.01;
    this.mound.scale.set(8.6 * (0.7 + 0.3 * p.mound), 3.2 * p.mound, 3.4 * (0.7 + 0.3 * p.mound));
    const flat = p.roof;
    this.roof.scale.set(1 + 0.08 * flat, 1 - 0.68 * flat, 1 + 0.06 * flat);
    const show = id === 16 || id === 17;
    this.chunk.visible = show && (id === 17 || f >= 1675);
    const cy = id === 16 ? chunkY(f) : 0;
    this.chunk.position.set(CAR[0] - 0.2, this.chunkTop - 0.42 * flat + 0.32 + cy, CAR[2]);
    this.chunk.rotation.set(0.2 + cy * 0.08, 0.6, 0.1);
  }
}
