// The hero of "Why the Statue of Liberty Turned Green", posed every frame from story.ts: our own storybook statue (a
// stylised robed figure, not a scale model) on her stepped granite pedestal inside a star-shaped fort. Her copper skin
// is one merged mesh whose material is swapped per frame between 21 painted patina levels: 0 bright new copper, then
// dull, dark brown, green streaks creeping down from the shoulders, and at 1 the full blue-green. The French-flag veil
// over her face on opening day drops away on "unveiled". She stands at the origin and faces +z; her right arm (screen
// left from the plaza) raises the torch, her left arm holds the tablet.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, lam } from "../../engine/build";
import { ctex, stoneHD, rep } from "../../engine/paint";
import { D0, PED_Y, PropPose } from "./story";

const TAU = Math.PI * 2;
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);

// ---------------- the patina ----------------
export const PAT_LEVELS = 20;
const NEW = [222, 136, 84], DULL = [150, 96, 66], DARK = [98, 64, 48], GREEN = [98, 170, 164], GREEN_L = [142, 202, 192], GREEN_D = [66, 130, 128];
/** the painted copper skin at level L (0..20): base copper ageing, then green streaks running down from the top (v = 1) */
const patTex = (L: number) => ctex("patina" + L, 256, 256, (g) => {
  const p = L / PAT_LEVELS, im = g.createImageData(256, 256);
  const base = p < 0.2 ? lerp3(NEW, DULL, p / 0.2) : p < 0.35 ? lerp3(DULL, DARK, (p - 0.2) / 0.15) : DARK;
  const th = 1 - 1.3 * Math.max(0, (p - 0.35) / 0.65);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = x / 256, v = 1 - y / 256;
    // long soft drips running down (narrow in u, stretched in v), on a broad top-to-bottom gradient
    const streak = 0.75 * vnoise(u * 16, v * 1.1) + 0.25 * vnoise(u * 40, v * 1.6);
    const m = 0.5 * streak + 0.5 * v;
    const gk = p <= 0.35 ? 0 : sstep(th - 0.14, th + 0.14, m);
    const tone = 0.7 * vnoise(u * 5 + 7, v * 4) + 0.3 * vnoise(u * 22, v * 1.2);
    const drip = sstep(0.62, 0.8, vnoise(u * 30 + 11, v * 0.7));
    const grn = lerp3(lerp3(GREEN, GREEN_L, 0.35 * sstep(0.45, 0.85, tone)), GREEN_D, 0.45 * drip + 0.2 * sstep(0.5, 0.1, tone));
    // new copper: soft vertical highlight streaks (polished sheen); old copper: broad darker blotches
    const glint = sstep(0.55, 0.85, vnoise(u * 9, v * 0.9));
    const sheen = p < 0.2 ? 1 + (1 - p / 0.2) * (0.16 * glint - 0.04) : 1 - 0.1 * Math.min(1, p / 0.35) * vnoise(u * 6, v * 6);
    const c = lerp3(base.map((k) => Math.min(255, k * sheen)), grn, gk);
    const i = (y * 256 + x) * 4;
    im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
});
const patMat = (L: number) => lam("statueP" + L, () => ({ map: patTex(L), color: "#ffffff" }));
const flagTex = () => ctex("tricolour", 256, 128, (g) => {
  for (const [i, c] of ["#2a4fa0", "#f4f1ea", "#d6323a"].entries()) { g.fillStyle = c; g.fillRect((i * 256) / 3, 0, 256 / 3 + 1, 128); }
  g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 4; for (let x = 20; x < 256; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, 128); g.stroke(); }
});

// ---------------- the statue's shape ----------------
const ni = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, seg = 14) => {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return g.translate(a.x, a.y, a.z);
};
/** the statue in local space (feet at y = 0), as one geometry */
const statueGeo = () => {
  const parts: THREE.BufferGeometry[] = [];
  // the robe: a lathe bell from the hem to the shoulders, with deep vertical folds
  const prof: [number, number][] = [[2.45, 0], [2.7, 0.7], [2.55, 2.2], [2.25, 4.5], [2.02, 7], [1.92, 9.4], [1.82, 10.9], [1.62, 12.1], [1.15, 12.75], [0.45, 13.0]];
  const robe = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const pa = robe.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
    const fold = (0.16 * Math.sin(a * 9 + 0.6 * Math.sin(y * 0.5)) + 0.07 * Math.sin(a * 23)) * (1 - sstep(9, 12.6, y)) * (0.6 + 0.4 * sstep(0, 3, y));
    const rr = r + fold;
    // a little flatter front to back, the hem kicked forward over the striding foot
    pa.setXYZ(i, (x / (r || 1)) * rr, y, (z / (r || 1)) * rr * 0.86 + (y < 1.2 && z > 0 ? 0.25 * (1 - y / 1.2) : 0));
  }
  robe.computeVertexNormals();
  parts.push(robe);
  // the drape across the chest: a tube from her left shoulder to her right hip
  const drape = new THREE.CatmullRomCurve3([new THREE.Vector3(1.4, 12.2, 0.6), new THREE.Vector3(0.4, 10.9, 1.55), new THREE.Vector3(-0.8, 9.4, 1.6), new THREE.Vector3(-1.85, 8.2, 0.9)]);
  parts.push(new THREE.TubeGeometry(drape, 24, 0.32, 10, false));
  parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(1.6, 11.0, 0.9), new THREE.Vector3(0.9, 8.0, 1.7), new THREE.Vector3(0.6, 5.0, 1.75), new THREE.Vector3(0.5, 2.0, 1.95)]), 24, 0.22, 8, false));
  // the striding foot peeking out under the hem
  parts.push(new THREE.SphereGeometry(0.6, 14, 10).scale(0.9, 0.45, 1.5).translate(0.7, 0.25, 2.2));
  // neck, head, hair knot, nose, chin
  parts.push(limb(new THREE.Vector3(0, 12.6, 0.05), new THREE.Vector3(0, 13.45, 0.15), 0.5, 0.44));
  parts.push(new THREE.SphereGeometry(0.98, 28, 20).scale(0.86, 1.08, 0.94).translate(0, 13.95, 0.25));
  parts.push(new THREE.SphereGeometry(0.62, 16, 12).scale(1, 0.8, 0.9).translate(0, 13.75, -0.55));
  parts.push(new THREE.ConeGeometry(0.17, 0.42, 10).rotateX(Math.PI / 2).translate(0, 13.9, 1.2));
  parts.push(new THREE.BoxGeometry(1.2, 0.16, 0.5).translate(0, 14.35, 0.85)); // the brow ridge
  // the crown: a band round the head and seven rays fanning out across the front
  parts.push(new THREE.TorusGeometry(0.88, 0.17, 10, 32).rotateX(Math.PI / 2 - 0.12).translate(0, 14.55, 0.2));
  parts.push(new THREE.CylinderGeometry(0.92, 0.9, 0.42, 28, 1, true).translate(0, 14.75, 0.2));
  for (let k = 0; k < 7; k++) {
    const a = ((k - 3) / 3) * 1.3, dir = new THREE.Vector3(Math.sin(a), 0.55, Math.cos(a)).normalize();
    const base = new THREE.Vector3(Math.sin(a) * 0.8, 14.85, 0.2 + Math.cos(a) * 0.8);
    const c = new THREE.ConeGeometry(0.2, 1.7, 6).translate(0, 0.85, 0);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    parts.push(c.translate(base.x, base.y, base.z));
  }
  // her right arm, raised: sleeve bunched at the shoulder, forearm up to the torch
  const sh = new THREE.Vector3(-1.35, 12.2, 0.1), el = new THREE.Vector3(-1.75, 15.3, 0.25), hand = new THREE.Vector3(-1.95, 18.3, 0.45);
  parts.push(new THREE.SphereGeometry(0.75, 16, 12).translate(sh.x, sh.y, sh.z));
  parts.push(limb(sh, el, 0.62, 0.48), limb(el, hand, 0.46, 0.34));
  parts.push(new THREE.SphereGeometry(0.4, 12, 10).translate(hand.x, hand.y, hand.z));
  // the torch: a handle, a flared cup and the gallery rim (the flame is a separate glowing mesh)
  parts.push(limb(new THREE.Vector3(-1.95, 17.6, 0.45), new THREE.Vector3(-1.95, 19.5, 0.45), 0.22, 0.26));
  parts.push(new THREE.CylinderGeometry(0.75, 0.34, 0.75, 18).translate(-1.95, 19.85, 0.45));
  parts.push(new THREE.TorusGeometry(0.82, 0.1, 8, 24).rotateX(Math.PI / 2).translate(-1.95, 20.2, 0.45));
  // her left arm, bent, holding the tablet against her side
  const sl = new THREE.Vector3(1.35, 12.1, 0.1), el2 = new THREE.Vector3(1.85, 9.6, 0.5), hd2 = new THREE.Vector3(1.55, 9.1, 1.35);
  parts.push(new THREE.SphereGeometry(0.62, 14, 10).translate(sl.x, sl.y, sl.z));
  parts.push(limb(sl, el2, 0.55, 0.45), limb(el2, hd2, 0.42, 0.34));
  // her left hand cupping the tablet's corner: a palm and the fingers curled over the edge
  parts.push(new THREE.SphereGeometry(0.38, 12, 10).scale(1, 0.85, 1.1).translate(hd2.x + 0.05, hd2.y - 0.05, hd2.z + 0.15));
  for (let k = 0; k < 3; k++) parts.push(new THREE.CapsuleGeometry(0.1, 0.3, 4, 8).rotateZ(1.2).translate(hd2.x + 0.3, hd2.y + 0.15 - k * 0.17, hd2.z + 0.3));
  parts.push(new THREE.BoxGeometry(1.5, 2.6, 0.32).rotateZ(-0.25).rotateY(-0.35).translate(1.9, 10.5, 1.05));
  parts.push(new THREE.BoxGeometry(1.62, 0.22, 0.4).rotateZ(-0.25).rotateY(-0.35).translate(1.62, 11.7, 1.0)); // the tablet's lip
  // a low plinth under her feet
  parts.push(new THREE.BoxGeometry(5.4, 0.5, 5.4).translate(0, -0.05, 0.3));
  return mergeGeometries(parts.map((g) => { const n = ni(g); n.deleteAttribute("uv1"); return n; }), false)!;
};

// ---------------- the pedestal and the fort ----------------
const granite = () => lam("granite", () => ({ map: rep(stoneHD("graniteHD", ["#d9cfc0", "#cfc4b3", "#e3dacd", "#c4b8a6"], "#a8998a"), 1.5, 1.5), color: "#ffffff" }));
const graniteD = () => lam("graniteD", () => ({ map: rep(stoneHD("graniteHD", ["#d9cfc0", "#cfc4b3", "#e3dacd", "#c4b8a6"], "#a8998a"), 1.5, 1.5), color: "#cfc6b8" }));
const fortM = () => lam("fortStone", () => ({ map: rep(stoneHD("fortHD", ["#c9bca6", "#bcae96", "#d4c8b2", "#b1a48c"], "#958874"), 0.12, 0.12), color: "#ffffff" }));
const box = (b: Batch, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => b.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), m, new THREE.Matrix4());

export class Hero {
  group = new THREE.Group();
  private statue: THREE.Mesh;
  private flame: THREE.Mesh;
  private veil: THREE.Mesh;
  private L = -1;
  constructor() {
    // the star fort: an eleven-pointed star of stone walls (bevelled so the extrusion has caps)
    const star = new THREE.Shape(), N = 11, Ro = 19, Ri = 14;
    for (let k = 0; k < N * 2; k++) { const a = (k / (N * 2)) * TAU + Math.PI / 2, r = k % 2 ? Ri : Ro; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (k) star.lineTo(x, z); else star.moveTo(x, z); }
    star.closePath();
    const fg = new THREE.ExtrudeGeometry(star, { depth: 3.0, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 1 });
    fg.rotateX(Math.PI / 2).translate(0, D0 + 3.0, 0);
    const b = new Batch();
    b.add(fg, fortM(), new THREE.Matrix4());
    // the pedestal: a broad base, a tall shaft with a cornice, a top block with a balcony rail
    box(b, 12, 3.2, 12, 0, D0 + 3, 0, granite());
    for (const [w, y] of [[12.6, D0 + 3], [11.2, D0 + 6.2]] as const) box(b, w, 0.35, w, 0, y, 0, graniteD());
    box(b, 8.6, 6.2, 8.6, 0, D0 + 6.2, 0, granite());
    for (const s of [-1, 1]) for (const ax of [0, 1]) { // tall recessed panels and pilasters on each face
      const px = ax ? s * 4.31 : 0, pz = ax ? 0 : s * 4.31;
      box(b, ax ? 0.1 : 3.4, 4.4, ax ? 3.4 : 0.1, px, D0 + 7.0, pz, graniteD());
      for (const o of [-1, 1]) box(b, ax ? 0.4 : 0.7, 6.0, ax ? 0.7 : 0.4, ax ? s * 4.35 : o * 3.9, D0 + 6.2, ax ? o * 3.9 : s * 4.35, granite());
    }
    box(b, 9.8, 0.7, 9.8, 0, D0 + 12.4, 0, graniteD());
    box(b, 7.6, 2.0, 7.6, 0, D0 + 13.0, 0, granite());
    box(b, 8.2, 0.25, 8.2, 0, PED_Y - 0.25, 0, graniteD());
    // the stair up from the plaza to the fort's gate, centred on +z
    for (let k = 0; k < 10; k++) box(b, 5, 0.3 * (k + 1), 0.6, 0, D0, 21.5 - k * 0.6, fortM());
    b.build(this.group, true);
    // the statue, one mesh, its material swapped per frame
    const g = statueGeo();
    this.statue = new THREE.Mesh(g, patMat(0));
    this.statue.position.set(0, PED_Y + 0.2, 0);
    this.statue.castShadow = true; this.statue.receiveShadow = true;
    this.group.add(this.statue);
    // her face: calm closed eyes and a small mouth, drawn as dark sculpted lines on the head (they follow the statue)
    const lineM = lam("statueFaceLine", () => ({ color: "#3a2a24" }));
    for (const s of [-1, 1]) {
      const lid = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 14, Math.PI), lineM);
      lid.rotation.set(-0.15, s * 0.32, Math.PI); lid.position.set(s * 0.31, 14.1, 1.06); this.statue.add(lid);
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 14, Math.PI * 0.7), lineM);
    mouth.rotation.set(-0.3, 0, Math.PI + Math.PI * 0.15); mouth.position.set(0, 13.6, 1.08); this.statue.add(mouth);
    // the flame: always lit, gold
    this.flame = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 14).translate(0, 0.75, 0),
      lam("torchFlame", () => ({ color: "#000000", emissive: new THREE.Color("#ffc040").multiplyScalar(2.2) })));
    this.flame.position.set(-1.95, PED_Y + 0.2 + 20.15, 0.45);
    this.group.add(this.flame);
    // the veil: a tricolour cloth draped over the head and crown
    const vg = new THREE.SphereGeometry(1.7, 20, 14, 0, TAU, 0, Math.PI * 0.62).scale(1, 1.35, 1);
    const vp = vg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < vp.count; i++) { const y = vp.getY(i); vp.setY(i, y + 0.12 * Math.sin(vp.getX(i) * 5) * (1 - y / 2.3)); }
    vg.computeVertexNormals();
    this.veil = new THREE.Mesh(vg, lam("veilCloth", () => ({ map: flagTex(), color: "#ffffff", side: THREE.DoubleSide })));
    this.veil.castShadow = true;
    this.group.add(this.veil);
  }
  update(_id: number, p: PropPose) {
    const L = Math.round(Math.max(0, Math.min(1, p.pat)) * PAT_LEVELS);
    if (L !== this.L) { this.statue.material = patMat(L); this.L = L; }
    // the veil sits over the head, then slides down and off the front of her face and vanishes below the shoulders
    const v = p.veil;
    this.veil.visible = v > 0.02;
    if (this.veil.visible) {
      const fall = 1 - v;
      this.veil.position.set(0, PED_Y + 0.2 + 13.4 - 7 * fall * fall, 0.25 + 2.6 * fall);
      this.veil.rotation.set(1.4 * fall, 0, 0.3 * fall);
      this.veil.scale.setScalar(1 - 0.3 * fall);
    }
    // the flame flickers a little
    this.flame.scale.set(1 + 0.05 * Math.sin(p.t * 13), 1 + 0.08 * Math.sin(p.t * 9 + 1), 1);
  }
}
