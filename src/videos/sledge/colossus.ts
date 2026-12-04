// The hero of "The Water Boy Was Right": our own colossal seated king (limestone, painted headdress and collar) lashed
// onto a wooden sledge, the four tow ropes, the dry-sand heap that builds up at the runner tips, the dark wet patch where
// the water lands and the runner grooves behind. One group in sledge-local space (+z = forward), moved to sledgeZ(f)
// and posed every frame from story.ts propPose (heap, wet).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, rep, planksHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { twoTone } from "../../engine/shade";
import { RUN_X, DECK_Y, TIP_Z, ROPES, HAUL0, HAUL_DZ, HAULERS_PER_ROPE, SPLASH_Z, D0, EG, PropPose } from "./story";

const TAU = Math.PI * 2;
// ---------------- textures ----------------
/** pale limestone: soft blotches, chisel marks and hairline cracks (1024 = 2 m) */
export const limeTex = () => ctex("limestone", 1024, 1024, (g, r) => {
  g.fillStyle = "#efe0c2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 200, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = r() < 0.5 ? "255,246,226" : "214,190,150";
    gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.18)" : "rgba(120,90,60,0.12)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 1 + r() * 2); }
  g.strokeStyle = "rgba(110,80,60,0.28)"; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 50; y += 15 + r() * 30; g.lineTo(x, y); } g.stroke(); }
});
/** the king's headdress: gold and lapis stripes */
const nemesTex = () => ctex("nemes", 256, 512, (g) => {
  for (let y = 0; y < 512; y += 32) { g.fillStyle = (y / 32) % 2 ? "#2f5fa8" : "#e8b84a"; g.fillRect(0, y, 256, 32); }
  g.fillStyle = "rgba(255,255,255,0.18)"; for (let y = 0; y < 512; y += 64) g.fillRect(0, y + 4, 256, 6);
});
/** the broad collar on the chest: rows of beads in turquoise, red and gold */
const collarTex = () => ctex("collar", 512, 256, (g) => {
  g.fillStyle = "#efe0c2"; g.fillRect(0, 0, 512, 256);
  const cols = ["#2fa59a", "#d9a441", "#c0453a", "#2f5fa8", "#d9a441"];
  for (let k = 0; k < 5; k++) {
    g.strokeStyle = cols[k]; g.lineWidth = 26; g.beginPath(); g.ellipse(256, -40, 140 + k * 26, 120 + k * 26, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
  }
  g.strokeStyle = "rgba(36,23,38,0.5)"; g.lineWidth = 3;
  for (let k = 0; k <= 5; k++) { g.beginPath(); g.ellipse(256, -40, 127 + k * 26, 107 + k * 26, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); }
});
/** the king's face: painted almond eyes, brows, a calm mouth (on limestone) */
const faceTex = () => ctex("kingFace", 512, 512, (g) => {
  g.drawImage(limeTex().image as HTMLCanvasElement, 0, 0, 512, 512, 0, 0, 512, 512);
  g.strokeStyle = "#241726"; g.lineCap = "round";
  for (const s of [-1, 1]) {
    const x = 256 + s * 92;
    g.fillStyle = "#fbf6ea"; g.beginPath(); g.ellipse(x, 230, 52, 22, 0, 0, TAU); g.fill();
    g.lineWidth = 9; g.beginPath(); g.ellipse(x, 230, 52, 22, 0, 0, TAU); g.stroke();
    g.fillStyle = "#241726"; g.beginPath(); g.arc(x - s * 4, 230, 15, 0, TAU); g.fill();
    g.lineWidth = 10; g.beginPath(); g.moveTo(x + s * 50, 232); g.lineTo(x + s * 95, 226); g.stroke(); // kohl line
    g.lineWidth = 12; g.beginPath(); g.moveTo(x - s * 50, 168); g.quadraticCurveTo(x, 150, x + s * 70, 170); g.stroke();
  }
  g.lineWidth = 7; g.beginPath(); g.moveTo(256, 250); g.lineTo(244, 330); g.lineTo(262, 336); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(200, 392); g.quadraticCurveTo(256, 410, 312, 392); g.stroke();
});
/** dark wet sand with a soft ragged edge and a glint (256 x 256, alpha) */
const wetTex = () => ctex("wetPatch", 512, 512, (g, r) => {
  const gr = g.createRadialGradient(256, 256, 30, 256, 256, 250);
  gr.addColorStop(0, "rgba(120,78,44,0.95)"); gr.addColorStop(0.6, "rgba(130,86,50,0.85)"); gr.addColorStop(1, "rgba(150,100,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 30; i++) { const a = r() * TAU, d = 150 + r() * 80; g.fillStyle = "rgba(125,82,46,0.6)"; g.beginPath(); g.ellipse(256 + d * Math.cos(a), 256 + d * Math.sin(a), 20 + r() * 40, 12 + r() * 20, a, 0, TAU); g.fill(); }
  for (let i = 0; i < 18; i++) { g.fillStyle = "rgba(255,240,210,0.35)"; g.beginPath(); g.ellipse(160 + r() * 200, 160 + r() * 200, 8 + r() * 18, 3 + r() * 5, r() * 3, 0, TAU); g.fill(); }
});
/** fine dry sand for the heap: ripples and speckle */
export const heapTex = () => ctex("heapSand", 256, 256, (g, r) => {
  g.fillStyle = "#e9c88e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["rgba(255,236,200,0.6)", "rgba(190,140,90,0.45)", "rgba(160,110,70,0.35)"][i % 3]; g.fillRect(r() * 256, r() * 256, 2, 2); }
});

// ---------------- geometry helpers ----------------
/** box whose top face is scaled (tx, tz) about its centre: a tapered block */
const taper = (w0: number, d0: number, w1: number, d1: number, y0: number, y1: number, x = 0, z = 0) => {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const top = p.getY(i) > 0;
    p.setXYZ(i, x + p.getX(i) * (top ? w1 : w0), top ? y1 : y0, z + p.getZ(i) * (top ? d1 : d0));
  }
  g.computeVertexNormals();
  return g;
};

// ---------------- the sledge, the statue, the ropes ----------------
export class Sledge {
  group = new THREE.Group();
  private heaps: THREE.Mesh[] = [];
  private wet: THREE.Mesh;
  private wetMat: THREE.MeshLambertMaterial;
  private grooves: THREE.Mesh[] = [];
  constructor() {
    const G = this.group;
    const b = new Batch(), I = new THREE.Matrix4();
    const wood = lam("sledgeWood", () => ({ map: rep(planksHD(), 0.6, 0.6), color: "#b07a4c" }));
    const woodD = lam("sledgeWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#7e5434" }));
    const lime = lam("statueLime", () => ({ map: rep(limeTex(), 1, 1) }));
    const nem = lam("nemes", () => ({ map: nemesTex() }));
    const collar = lam("collar", () => ({ map: collarTex() }));
    const face = lam("kingFace", () => ({ map: faceTex() }));
    const rope = lam("rope", () => ({ color: "#c9a46a" }));
    // runners with curled tips, cross beams, the deck
    // runners: one side profile with the curled-up tip, extruded 0.3 m across
    const prof = new THREE.Shape();
    prof.moveTo(-3.4, 0); prof.lineTo(2.9, 0); prof.quadraticCurveTo(3.75, 0.02, 3.8, 0.6); prof.lineTo(3.56, 0.62);
    prof.quadraticCurveTo(3.5, 0.32, 2.85, 0.3); prof.lineTo(-3.4, 0.3); prof.lineTo(-3.4, 0);
    const runG = new THREE.ExtrudeGeometry(prof, { depth: 0.3, bevelEnabled: false, curveSegments: 10 }).rotateY(-Math.PI / 2);
    for (const s of [-1, 1]) b.add(runG.clone().translate(s * RUN_X + 0.15, 0, 0), woodD, I);
    for (const z of [-3.05, -1.85, -0.65, 0.55, 1.75, 2.95]) b.add(boxGeo(V(-1.38, 0.3, z - 0.14), V(1.38, 0.46, z + 0.14)), wood, I);
    for (let k = 0; k < 9; k++) { const x = -1.2 + k * 0.3; b.add(boxGeo(V(x - 0.14, 0.46, -3.3), V(x + 0.14, DECK_Y, 3.25)), k % 2 ? wood : woodD, I); }
    // the statue: plinth, throne, legs, lap, torso, arms, head with headdress and beard
    const Y = DECK_Y;
    b.add(boxGeo(V(-1.0, Y, -2.95), V(1.0, Y + 0.38, 1.55)), lime, I);
    b.add(boxGeo(V(-0.95, Y + 0.38, -2.7), V(0.95, Y + 1.9, -0.15)), lime, I);   // seat block
    b.add(boxGeo(V(-0.95, Y + 1.9, -2.7), V(0.95, Y + 3.5, -2.2)), lime, I);     // throne back
    for (const s of [-1, 1]) {
      b.add(boxGeo(V(s < 0 ? -0.62 : 0.08, Y + 0.38, -0.15), V(s < 0 ? -0.08 : 0.62, Y + 1.8, 0.42)), lime, I); // shins
      b.add(boxGeo(V(s < 0 ? -0.6 : 0.1, Y + 0.38, 0.1), V(s < 0 ? -0.1 : 0.6, Y + 0.56, 0.95)), lime, I);      // feet
      b.add(boxGeo(V(s < 0 ? -0.64 : 0.06, Y + 1.8, -1.55), V(s < 0 ? -0.06 : 0.64, Y + 2.2, 0.45)), lime, I);  // thighs
    }
    b.add(taper(1.15, 0.8, 1.72, 0.72, Y + 2.15, Y + 3.85, 0, -1.75), lime, I);                // torso
    b.add(new THREE.PlaneGeometry(1.5, 0.75).translate(0, Y + 3.45, -1.33), collar, I); // collar on the chest
    for (const s of [-1, 1]) {
      b.add(taper(0.36, 0.42, 0.42, 0.46, Y + 2.55, Y + 3.8, s * 1.0, -1.75), lime, I);      // upper arms
      b.add(boxGeo(V(s * 1.0 - 0.2, Y + 2.2, -1.95), V(s * 1.0 + 0.2, Y + 2.58, 0.25)), lime, I); // forearms along the thighs
      b.add(boxGeo(V(s * 0.72 - 0.16, Y + 2.2, -0.05), V(s * 0.72 + 0.26, Y + 2.38, 0.42)), lime, I); // hands on the knees
    }
    b.add(new THREE.CylinderGeometry(0.28, 0.32, 0.4, 12).translate(0, Y + 3.95, -1.72), lime, I);  // neck
    b.add(boxGeo(V(-0.36, Y + 4.05, -2.05), V(0.36, Y + 4.9, -1.38)), lime, I);                      // head
    b.add(new THREE.PlaneGeometry(0.7, 0.82).translate(0, Y + 4.47, -1.369), face, I);              // face
    b.add(taper(0.86, 0.95, 0.74, 0.86, Y + 4.75, Y + 5.2, 0, -1.72), nem, I);                     // headdress crown
    for (const s of [-1, 1]) b.add(taper(0.22, 0.5, 0.18, 0.7, Y + 3.7, Y + 4.85, s * 0.48, -1.62), nem, I); // lappets
    b.add(boxGeo(V(-0.1, Y + 3.62, -1.52), V(0.1, Y + 4.08, -1.32)), nem, I);                       // the beard
    // lashings over the plinth and the lap
    for (const z of [-2.2, -0.9, 0.9]) b.add(boxGeo(V(-1.04, Y, z - 0.05), V(1.04, Y + (z > 0 ? 0.42 : 2.25), z + 0.05)), rope, I);
    // the tow ropes: from the front beam, rising to the haulers' hands, out past the last hauler
    for (const x of ROPES) {
      const x0 = Math.max(-1.3, Math.min(1.3, x)), zEnd = HAUL0 + (HAULERS_PER_ROPE - 1) * HAUL_DZ + 0.9;
      const pts = [V(x0, 0.45, 3.0), V((x0 + x) / 2, 0.72, 4.2), V(x, 0.86, HAUL0 - 0.6), V(x, 0.88, zEnd), V(x + 0.12 * Math.sign(x), 0.02, zEnd + 1.8)];
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.02, 6, false), rope, I);
    }
    b.build(G, true);
    G.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.receiveShadow = true; });
    // the heaps at the runner tips (sand, posed)
    const sand = lam("heapSand", () => ({ map: rep(heapTex(), 2, 2), color: "#f2d29a" }));
    for (const s of [-1, 1]) {
      const g = new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2);
      const m = new THREE.Mesh(g, sand); m.position.x = s * RUN_X; m.castShadow = true; m.receiveShadow = true;
      this.heaps.push(m); G.add(m);
    }
    // the wet patch ahead of the runners, and the dark grooves behind
    this.wetMat = twoTone(new THREE.MeshLambertMaterial({ map: wetTex(), transparent: true, depthWrite: false }));
    this.wet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.wetMat);
    this.wet.layers.set(NOINK); this.wet.renderOrder = 0.2; this.wet.receiveShadow = true;
    G.add(this.wet);
    const gm = twoTone(new THREE.MeshLambertMaterial({ color: "#a8784a", transparent: true, opacity: 0.55, depthWrite: false }));
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), gm);
      m.position.set(s * RUN_X, 0.012, -3.3); m.layers.set(NOINK); m.renderOrder = 0.1; m.receiveShadow = true;
      this.grooves.push(m); G.add(m);
    }
  }
  update(p: PropPose) {
    this.group.position.set(EG[0], D0, EG[2] + p.z);
    for (const m of this.heaps) {
      const h = Math.max(0.001, p.heap);
      m.visible = p.heap > 0.02;
      m.scale.set(0.32 + 0.12 * h, 0.2 * h, 0.22 + 0.3 * h);
      m.position.set(m.position.x, -0.01, TIP_Z + 0.05 + 0.16 * h);
    }
    this.wet.visible = p.wet > 0.02;
    const w = 0.4 + 2.6 * p.wet;
    this.wet.scale.set(w, 1, 0.5 + 1.6 * p.wet);
    this.wet.position.set(0.05, 0.015, SPLASH_Z + 0.2 * p.wet);
    this.wetMat.opacity = Math.min(1, 0.4 + p.wet);
    // grooves trail 60 m behind (wet and dark only when the water man pours)
    for (const m of this.grooves) { m.scale.z = 60; (m.material as THREE.MeshLambertMaterial).color.set(p.wet > 0.5 ? "#9a6a40" : "#c69a68"); }
  }
}
