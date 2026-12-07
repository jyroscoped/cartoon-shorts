// The sets of "The Man Who Sold Winter", our own storybook harbours: one long harbour with three wharves on it
// (brick Boston, a pastel tropical port for Martinique and Havana, Calcutta with its domes and palms), the open sea, a
// snowy New England pond being sawn into blocks, the ship's hold where the ice is buried in sawdust, and a debtors'
// prison cell. The ship, its ice, the stacks, the fruit and the sawdust are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, grassHD, stoneHD, cobbleHD, waterNear, waterFar } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, WY, BOS, TROP, CAL, POND, HOLD, PRISON, PW, PL, PropPose, V3 } from "./story";
import { Hero, makeShip } from "./hero";

const TAU = Math.PI * 2;
// ---------------- noise ----------------
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
};
const timberTex = () => ctex("timberRough", 256, 512, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? "rgba(90,60,40,0.3)" : "rgba(255,230,190,0.2)"; g.lineWidth = 1 + r() * 3; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); g.stroke(); }
});
const barrel = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.26 * s, 0.82 * s, 14).translate(x, y + 0.41 * s, z), lam("barrel", () => ({ map: rep(timberTex(), 1, 0.5), color: "#c08a5a" })), m);
  for (const yy of [0.16, 0.66]) b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.05 * s, 14).translate(x, y + yy * s, z), iron(), m);
};
const crate = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 0.6, yaw = 0) =>
  b.add(new THREE.BoxGeometry(s, s, s).rotateY(yaw).translate(x, y + s / 2, z), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" })), m);

// ---------------- water ----------------
export const WU: Record<string, THREE.IUniform> = {
  wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
  wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
  wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: null }, wFarTex: { value: null }, wTime: { value: 0 },
};
const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.12 * wTime, 0.05 * wTime);
  vec4 mk = mix(texture2D(wNearTex, wp / 6.0), texture2D(wFarTex, wp / 30.0 + 0.37), smoothstep(22.0, 80.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.55);
  wc = mix(wc, wCrest, mk.r * 0.65);
  wc = mix(wc, wGlint, mk.b * (0.25 + 0.45 * wf));
  diffuseColor.rgb = wc;`;
let waterM: THREE.MeshLambertMaterial | null = null;
export const waterMat = () => {
  if (waterM) return waterM;
  const wNear = waterNear(), wFar = waterFar();
  for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
  WU.wNearTex.value = wNear; WU.wFarTex.value = wFar;
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", WATER_DECL)
      .replace("#include <map_fragment>", WATER_COL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
  };
  m.customProgramCacheKey = () => "harbour1";
  return (waterM = m);
};

/** a ground strip following x from x0 to x1 between the lines za(x) < zb(x) at height y; uv tiled every `tile` m */
const ribbon = (root: THREE.Object3D, x0: number, x1: number, step: number, za: (x: number) => number, zb: (x: number) => number, y: number, mat: THREE.Material, tile: number, nz = 1, tint?: (x: number, z: number) => number) => {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  const n = Math.ceil((x1 - x0) / step);
  for (let i = 0; i <= n; i++) {
    const x = Math.min(x1, x0 + i * step);
    for (let j = 0; j <= nz; j++) {
      const z = za(x) + ((zb(x) - za(x)) * j) / nz;
      pos.push(x, y, z); uv.push(x / tile, z / tile);
      const k = tint ? tint(x, z) : 1; col.push(k, k, k);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + 1, c = a + nz + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m);
  return m;
};
const wallStrip = (root: THREE.Object3D, x0: number, x1: number, step: number, z: (x: number) => number, y0: number, y1: number, mat: THREE.Material) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = Math.ceil((x1 - x0) / step);
  for (let i = 0; i <= n; i++) { const x = Math.min(x1, x0 + i * step); pos.push(x, y0, z(x), x, y1, z(x)); uv.push(x / 2.4, 0, x / 2.4, (y1 - y0) / 2.4); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m);
};
const coping = () => lam("canalCope", () => ({ map: stoneHD("copeHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293"), side: THREE.DoubleSide }));
const quayWall = () => lam("quayWall", () => ({ map: stoneHD("quayWallHD", ["#b4a694", "#a89a88", "#bfb2a0", "#9c8f7e"], "#7a6e60"), side: THREE.DoubleSide }));
const grassM = () => lam("meadowV", () => ({ map: grassHD(), color: "#d2cc94", vertexColors: true, side: THREE.DoubleSide }));
const cobbleM = () => lam("quayCob", () => ({ map: rep(cobbleHD(), 1, 1), color: "#d8ccbc", side: THREE.DoubleSide }));
const sandTex = () => ctex("sandQuay", 1024, 1024, (g, r) => {
  g.fillStyle = "#e6c894"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() < 0.5 ? "rgba(170,120,70,0.18)" : "rgba(255,245,215,0.25)"; g.beginPath(); g.ellipse(x, y, 4 + r() * 12, 3 + r() * 6, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 240; i++) { g.fillStyle = jit(r, "#b89a70", 0.12); g.beginPath(); g.arc(r() * 1024, r() * 1024, 3 + r() * 4, 0, TAU); g.fill(); }
});
const sandM = () => lam("sandM", () => ({ map: sandTex(), color: "#ffffff", vertexColors: true, side: THREE.DoubleSide }));
const snowTex = () => ctex("snowField", 1024, 1024, (g, r) => {
  g.fillStyle = "#f2f6fa"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1600; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() < 0.5 ? "rgba(170,190,220,0.16)" : "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(x, y, 8 + r() * 30, 4 + r() * 12, r() * 3, 0, TAU); g.fill(); }
});
const snowM = () => lam("snowM", () => ({ map: snowTex(), color: "#ffffff", vertexColors: true, side: THREE.DoubleSide }));
/** the frozen pond: pale blue ice with white frost swirls and the sawn grid near the bank */
const pondIceTex = () => ctex("pondIce", 1024, 1024, (g, r) => {
  g.fillStyle = "#a9d8ea"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(255,255,255,${0.2 + 0.4 * r()})`; g.lineWidth = 3 + r() * 10; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.arc(x, y, 30 + r() * 120, r() * 6, r() * 6 + 1.5); g.stroke(); }
  g.strokeStyle = "rgba(40,90,130,0.55)"; g.lineWidth = 5;
  for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(440 + k * 30, 470); g.lineTo(440 + k * 30, 650); g.stroke(); g.beginPath(); g.moveTo(440, 470 + k * 22.5); g.lineTo(680, 470 + k * 22.5); g.stroke(); }
});

/** a clump of reeds */
const reeds = (b: Batch, x: number, y: number, z: number, s: number, seed: number, col = "#6f9a3e") => {
  const r = rng(seed), blade = lam("reed" + col, () => ({ color: col })), head = lam("bulrush", () => ({ color: "#7a4a2a" }));
  for (let i = 0; i < 14; i++) {
    const dx = (r() - 0.5) * 0.9 * s, dz = (r() - 0.5) * 0.4 * s, h = (0.55 + r() * 0.6) * s, lean = (r() - 0.5) * 0.35;
    b.add(new THREE.ConeGeometry(0.035 * s, h, 5).translate(0, h / 2, 0).rotateZ(lean).translate(x + dx, y, z + dz), blade);
    if (i % 4 === 0) b.add(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.22 * s, 7).translate(0, h * 1.05, 0).rotateZ(lean).translate(x + dx, y, z + dz), head);
  }
};
/** a palm: a gently curving ringed trunk and a crown of drooping fronds */
const palm = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(seed), lean = (r() - 0.5) * 0.5, dir = r() * TAU;
  const trunk = lam("palmTrunk", () => ({ color: "#a8845a" })), ring = lam("palmRing", () => ({ color: "#7a5a3a" }));
  const frond = lam("palmFrond", () => ({ color: "#4f9a3a", side: THREE.DoubleSide })), frond2 = lam("palmFrond2", () => ({ color: "#6fb84a", side: THREE.DoubleSide }));
  let px = x, pz = z, py = y;
  const n = 8, seg = h / n;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, bend = lean * k * k, nx = px + Math.cos(dir) * bend * seg, nz = pz + Math.sin(dir) * bend * seg, ny = py + seg;
    const len = Math.hypot(nx - px, ny - py, nz - pz), mid = V((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2);
    const g = new THREE.CylinderGeometry(0.15 - 0.05 * k, 0.17 - 0.05 * k, len, 9);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(nx - px, ny - py, nz - pz).normalize());
    b.add(g, trunk, new THREE.Matrix4().compose(mid, q, V(1, 1, 1)));
    b.add(new THREE.TorusGeometry(0.16 - 0.05 * k, 0.025, 4, 12).rotateX(Math.PI / 2), ring, new THREE.Matrix4().compose(V(nx, ny - 0.05, nz), q, V(1, 1, 1)));
    px = nx; py = ny; pz = nz;
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.3, L = 2.0 + r() * 0.8, droop = 0.5 + r() * 0.5;
    const g = new THREE.PlaneGeometry(L, 0.55, 6, 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = (p.getX(k) + L / 2) / L; p.setY(k, p.getY(k) * (1 - 0.7 * u) * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.1)) * 1.6 - droop * u * u * L * 0.6); p.setX(k, u * L); }
    g.computeVertexNormals();
    b.add(g, i % 2 ? frond : frond2, new THREE.Matrix4().compose(V(px, py + 0.05, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0.15)), V(1, 1, 1)));
  }
  for (let i = 0; i < 3; i++) b.add(new THREE.SphereGeometry(0.11, 8, 6).translate(px + 0.15 * Math.cos(i * 2.1), py - 0.2, pz + 0.15 * Math.sin(i * 2.1)), lam("coconut", () => ({ color: "#6a4a2a" })));
};
/** a domed hall (Calcutta): a block with a white dome, four little corner domes and an arcade of dark arches */
const domed = (b: Batch, x: number, z: number, w: number, h: number, yaw: number) => {
  if (inTheWay(x - w / 2 - 1, x + w / 2 + 1, D0, D0 + h + w * 0.6 + 2, z - w / 2 - 1, z + w / 2 + 1)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z);
  const wall = lam("domedWall", () => ({ map: stoneHD("domedHD", ["#f0dfb8", "#e8d4a8", "#f4e6c4", "#e2cc9c"], "#c8b088") })), white = lam("domeWhite", () => ({ color: "#f6f0e2" })), arch = lam("archDark", () => ({ color: "#5a3a3a" }));
  box(b, m, -w / 2, 0, -w / 2, w / 2, h, w / 2, wall, 2);
  box(b, m, -w / 2 - 0.2, h, -w / 2 - 0.2, w / 2 + 0.2, h + 0.35, w / 2 + 0.2, white);
  b.add(new THREE.CylinderGeometry(w * 0.3, w * 0.3, 1.2, 20).translate(0, h + 0.9, 0), wall, m);
  b.add(new THREE.SphereGeometry(w * 0.32, 24, 14, 0, TAU, 0, Math.PI / 2).scale(1, 1.25, 1).translate(0, h + 1.5, 0), white, m);
  b.add(new THREE.ConeGeometry(0.15, 1.2, 8).translate(0, h + 1.5 + w * 0.4 + 0.5, 0), lam("finial", () => ({ color: "#d9a441" })), m);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.5, 0.5, 1.6, 12).translate(sx * (w / 2 - 0.5), h + 0.8, sz * (w / 2 - 0.5)), wall, m);
    b.add(new THREE.SphereGeometry(0.55, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1, 1.4, 1).translate(sx * (w / 2 - 0.5), h + 1.6, sz * (w / 2 - 0.5)), white, m);
  }
  for (let i = 0; i < Math.floor(w / 1.8); i++) { const ax = -w / 2 + 0.9 + i * 1.8; box(b, m, ax - 0.45, 0.4, w / 2, ax + 0.45, 2.6, w / 2 + 0.06, arch); b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(ax, 2.6, w / 2 + 0.03), arch, m); }
};
/** a warehouse: a long brick block, rows of small windows, a big loading door, slate roof */
const brickM = () => lam("whBrick", () => ({ map: stoneHD("whBrickHD", ["#b8624a", "#a85440", "#c46e52", "#9c4c3c"], "#c8b8a8") }));
const slateM = () => lam("whSlate", () => ({ color: "#5a6078" }));
const warehouse = (b: Batch, x: number, z: number, w: number, h: number, d: number) => {
  if (inTheWay(x - w / 2 - 1, x + w / 2 + 1, D0, D0 + h + 3, z - d / 2 - 1, z + d / 2 + 1)) return;
  b.add(boxGeo(V(x - w / 2, D0, z - d / 2), V(x + w / 2, D0 + h, z + d / 2), 3), brickM());
  const glass = lam("whWin", () => ({ color: "#39455e" })), sill = lam("whSill", () => ({ color: "#e6dccb" }));
  const zf = z - d / 2;
  for (let wx = x - w / 2 + 1.1; wx < x + w / 2 - 0.9; wx += 1.7) for (let wy = D0 + 3.2; wy < D0 + h - 1; wy += 1.9) {
    b.add(boxGeo(V(wx - 0.38, wy, zf - 0.05), V(wx + 0.38, wy + 1.0, zf + 0.05)), glass);
    b.add(boxGeo(V(wx - 0.46, wy - 0.12, zf - 0.09), V(wx + 0.46, wy, zf + 0.09)), sill);
  }
  b.add(boxGeo(V(x - 1.4, D0, zf - 0.06), V(x + 1.4, D0 + 2.8, zf + 0.02)), woodD());
  b.add(new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.4, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(x, D0 + h + d * 0.16, z), slateM());
};

// ---------------- the harbour ----------------
type Style = "boston" | "tropic" | "calcutta";
const X0 = -300, X1 = 1100;
/** a wharf: the plank pier on its piles, bollards, a crane, barrels and crates, buildings behind */
const wharf = (b: Batch, root: THREE.Object3D, kit: Kit, P: V3, style: Style, seed: number) => {
  const r = rng(seed), m = at(P);
  // pier deck and piles
  box(b, m, -PW, D0 - 0.28, -PL, PW, D0, 0.2, lam("pierDeck", () => ({ map: rep(planksHD(), 1, 1), color: "#c8a47c" })));
  for (let z = -PL + 0.4; z < 0; z += 2.6) for (const x of [-PW + 0.2, PW - 0.2]) b.add(new THREE.CylinderGeometry(0.17, 0.19, D0 - WY + 1.4, 10).translate(x, (D0 + WY - 1.4) / 2, z), woodD(), m);
  for (let z = -PL + 0.4; z < 0; z += 2.6) box(b, m, -PW - 0.08, D0 - 0.5, z - 0.12, PW + 0.08, D0 - 0.28, z + 0.12, woodD());
  for (const z of [-3, -8, -13, -17]) { b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 12).translate(PW - 0.32, D0 + 0.25, z), iron(), m); b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12).translate(PW - 0.32, D0 + 0.52, z), iron(), m); }
  // mooring ropes from the bollards to the ship
  const rope = lam("rope", () => ({ color: "#c9a46a" }));
  for (const [z0, z1] of [[-3, -5.5], [-17, -14]] as const) {
    const a = V(PW - 0.32, D0 + 0.45, z0), c = V(3.4, D0 + 0.9, z1), len = a.distanceTo(c);
    b.add(new THREE.CylinderGeometry(0.03, 0.03, len, 5), rope, m.clone().multiply(new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1))));
  }
  // a gangplank to the moored ship
  b.add(new THREE.BoxGeometry(0.8, 0.07, 2.2).rotateZ(-0.22).rotateY(Math.PI / 2).translate(PW + 0.95, D0 + 0.4, -8.6), wood(), m);
  // a wooden crane at the quay
  const cx = -4.6, cz = 1.4;
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 6, 10).translate(cx, D0 + 3, cz), woodD(), m);
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 4.4, 8).rotateZ(Math.PI / 2 - 0.5).translate(cx + 1.7, D0 + 5.4, cz - 0.4), woodD(), m);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 5).translate(cx + 3.6, D0 + 5.0, cz - 0.4), rope, m);
  // barrels, crates, sacks along the quay
  for (let i = 0; i < 16; i++) {
    const x = -16 + r() * 32, z = 1.6 + r() * 5.5;
    if (Math.abs(x) < PW + 1.2 && z < 4) continue;
    if (i % 3) barrel(b, m, x, z, 0, 0.9 + r() * 0.2); else crate(b, m, x, z, 0, 0.55 + r() * 0.2, r() * 2);
  }
  for (const [x, z] of [[-2.0, -1.2], [1.8, -2.4], [-1.9, -15.6], [1.9, -16.2]] as const) barrel(b, m, x, z, 0, 0.9);
  crate(b, m, 1.7, -12.2, 0, 0.62, 0.3); crate(b, m, 1.75, -12.25, 0.62, 0.5, 0.9);
  // buildings behind the quay
  if (style === "boston") {
    for (const [x, z, w, h, si] of [[-14, 15, 8, 6.2, 7], [-5, 16, 8, 6.8, 2], [4.5, 15, 9, 6.4, 6], [14, 16, 8, 7.0, 7], [23, 15, 9, 6.0, 2], [-23, 16, 9, 6.6, 6], [-32, 15, 8, 6.0, 7], [32, 16, 8, 6.4, 6],
      [-9, 26, 9, 7.4, 7], [9, 27, 9, 7.0, 2], [-20, 28, 8, 6.4, 6], [20, 28, 8, 6.8, 7]] as const)
      house(b, P[0] + x, P[2] + z, Math.PI, w, 7, h, si);
    warehouse(b, P[0] + 30, P[2] + 9.5, 14, 8, 6); warehouse(b, P[0] - 30, P[2] + 9.5, 12, 7, 6);
    // a white steeple over the roofs
    const sm = at([P[0] - 2, D0, P[2] + 40]), white = lam("steeple", () => ({ color: "#f2ece0" }));
    box(b, sm, -3, 0, -3, 3, 11, 3, white); box(b, sm, -2, 11, -2, 2, 15, 2, white);
    b.add(new THREE.ConeGeometry(1.7, 7, 8).translate(0, 18.5, 0), lam("steepleRoof", () => ({ color: "#5a6078" })), sm);
    for (let i = 0; i < 30; i++) prop(b, kit, ["tree_oak", "tree_fat", "tree_default"][i % 3], P[0] - 60 + r() * 120, D0, P[2] + 34 + r() * 30, 5 + r() * 3, r() * 6);
  } else {
    const pal = style === "tropic" ? [0, 1, 4, 0, 1, 4] : [1, 4, 5, 6, 1, 5];
    for (const [x, z, w, h, k] of [[-14, 14, 8, 5.2, 0], [-5, 15, 8, 6.0, 1], [5, 14, 9, 5.4, 2], [14, 15, 8, 5.8, 3], [23, 14, 9, 5.0, 4], [-23, 15, 9, 5.6, 5], [-32, 14, 8, 5.0, 0], [32, 15, 8, 5.4, 1]] as const)
      house(b, P[0] + x, P[2] + z, Math.PI, w, 7, h, pal[k]);
    if (style === "calcutta") { domed(b, P[0] - 6, P[2] + 30, 12, 7, 0); domed(b, P[0] + 16, P[2] + 34, 9, 6, 0.3); domed(b, P[0] + 40, P[2] + 28, 10, 6.5, 0); }
    for (const [x, z, h] of [[-9.5, 7.2, 6.4], [8.8, 7.8, 7.2], [-19, 8.4, 6.8], [19.5, 7.4, 6.0], [-27, 9.6, 7.4], [27, 9.4, 6.8], [0.2, 24, 8], [-14, 24, 7.5], [13, 25, 7]] as const) palm(b, P[0] + x, D0, P[2] + z, h, seed + x * 7);
    // green hills behind
    const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
    ([[-60, 160, 120, 34, 70], [60, 190, 140, 44, 80], [150, 150, 90, 28, 60], [-150, 170, 110, 36, 70]] as const).forEach(([x, z, sx, sy, sz], i) =>
      b.add(hill, lam(i % 2 ? "hillTropA" : "hillTropB", () => ({ color: i % 2 ? "#5aa84a" : "#6fb84e" })), new THREE.Matrix4().compose(V(P[0] + x, D0 - 2, P[2] + z), new THREE.Quaternion(), V(sx, sy, sz))));
  }
  // other ships riding at anchor in the harbour
  for (const [x, z, yaw, k] of [[-22, -34, 0.6, 1.1], [26, -40, -0.5, 1.2], [-48, -70, 1.1, 1.2], [44, -82, 2.4, 1.1]] as const) {
    const s = makeShip().g; s.position.set(P[0] + x, WY, P[2] + z); s.rotation.y = yaw; s.scale.setScalar(k); root.add(s);
  }
};
const buildHarbour = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1806);
  ribbon(root, X0, X1, 10, () => -1100, () => 0.3, WY, waterMat(), 1, 40);
  // the quay wall and its coping all along the shore
  wallStrip(root, X0, X1, 4, () => 0, WY - 0.8, D0 + 0.02, quayWall());
  ribbon(root, X0, X1, 4, () => 0, () => 0.55, D0 + 0.03, coping(), 2.4);
  const patch = (x: number, z: number) => 0.84 + 0.32 * fbm(x * 0.075, z * 0.075) + 0.1 * (vnoise(x * 0.5, z * 0.5) - 0.5);
  // Boston: a cobbled quay and grass behind; the tropics and Calcutta: sand
  ribbon(root, X0, 200, 4, () => 0.55, () => 12, D0, cobbleM(), 2.4);
  ribbon(root, X0, 200, 4, () => 12, () => 300, D0 - 0.01, grassM(), 7, 30, patch);
  ribbon(root, 200, X1, 4, () => 0.55, () => 300, D0, sandM(), 6, 40, patch);
  wharf(b, root, kit, BOS, "boston", 1806);
  wharf(b, root, kit, TROP, "tropic", 1815);
  wharf(b, root, kit, CAL, "calcutta", 1833);
  for (let i = 0; i < 40; i++) { const x = 220 + r() * 860; if (Math.abs(x - TROP[0]) < 30 || Math.abs(x - CAL[0]) < 30) continue; reeds(b, x, WY, -0.3, 0.6, 77 + i, "#7aa84a"); }
  b.build(root, true);
};

// ---------------- the frozen pond ----------------
const buildPond = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1805), m = at(POND);
  const snowTint = (x: number, z: number) => 0.93 + 0.07 * fbm(x * 0.05, z * 0.05);
  const gg = new THREE.PlaneGeometry(700, 700, 40, 40).rotateX(-Math.PI / 2), gp = gg.attributes.position, col: number[] = [];
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), d = Math.hypot(x / 18, z / 12); gp.setY(i, d < 1.15 ? -0.02 : 0.25 * Math.min(1, d - 1.15) + 1.2 * fbm(x * 0.02, z * 0.02) * Math.min(1, (d - 1.15) / 3)); const k = snowTint(x, z); col.push(k, k, k); }
  gg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); gg.computeVertexNormals();
  const uv = gg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40, uv.getY(i) * 40);
  const ground = new THREE.Mesh(gg, snowM()); ground.position.set(POND[0], D0, POND[2]); ground.receiveShadow = true; root.add(ground);
  const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2).scale(18, 1, 12), lam("pondIce", () => ({ map: pondIceTex(), color: "#ffffff" })));
  const iu = ice.geometry.attributes.uv; for (let i = 0; i < iu.count; i++) iu.setXY(i, iu.getX(i), iu.getY(i));
  ice.position.set(POND[0], D0 - 0.01, POND[2]); ice.receiveShadow = true; root.add(ice);
  // the open channel where the blocks came out
  box(b, m, -1.6, -0.06, 1.25, 0.9, -0.03, 3.0, lam("openWater", () => ({ color: "#2f6f8a" })));
  // a sled on the bank, an icehouse barn, fence, conifers
  box(b, m, -6.1, 0.12, 4.15, -3.6, 0.22, 5.1, wood()); for (const z of [4.2, 5.05]) b.add(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 6).rotateZ(Math.PI / 2).translate(-4.85, 0.06, z), iron(), m);
  house(b, POND[0] - 16, POND[2] + 18, Math.PI * 0.85, 10, 8, 4.6, 2);
  for (let x = -26; x <= 20; x += 2.2) box(b, m, x - 0.06, 0, 14.2, x + 0.06, 1.0, 14.32, lam("fenceW", () => ({ color: "#7a5a40" })));
  box(b, m, -26, 0.6, 14.22, 20, 0.7, 14.3, lam("fenceW", () => ({ color: "#7a5a40" })));
  for (let i = 0; i < 80; i++) { const a = r() * TAU, d = 24 + r() * 60; prop(b, kit, "tree_cone", POND[0] + Math.cos(a) * d, D0, POND[2] - Math.abs(Math.sin(a)) * d * 0.9 - 6, 5 + r() * 4, r() * 6); }
  for (let i = 0; i < 20; i++) prop(b, kit, "tree_cone", POND[0] + 26 + r() * 30, D0, POND[2] + r() * 30, 4.5 + r() * 3, r() * 6);
  // snow caps on the conifers: white cones over the tops
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
  ([[-200, -260, 190, 50, 120], [160, -300, 230, 60, 130], [320, -60, 160, 40, 120]] as const).forEach(([x, z, sx, sy, sz], i) => b.add(hill, lam("snowHill" + i, () => ({ color: i % 2 ? "#e8eef6" : "#dfe8f2" })), new THREE.Matrix4().compose(V(POND[0] + x, D0 - 2, POND[2] + z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root, true);
};

// ---------------- interiors ----------------
export const wallpaper = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 512, r() * 512, 14, 4); }
});
const skyView = () => ctex("roomSky", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7fa8dc"); gr.addColorStop(0.7, "#d6e2ee"); gr.addColorStop(1, "#e8e0cc");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[120, 140, 50], [170, 130, 40], [360, 210, 60], [410, 200, 44]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
});
/** a room shell: floor, three walls, ceiling, a small lit window at the back right; wall material per room */
const room = (root: THREE.Object3D, b: Batch, o: V3, wall: THREE.Material, floor: THREE.Material, X = 3.6, Z0 = -3.4, Z1 = 5.2, H = 3.4, win = true) => {
  const m = at(o);
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0)), lam("ceilD", () => ({ color: "#5a4636" })), m);
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H + 2, Z0), V(-X, H + 2, Z0), (2 * X) / 2.4, (H + 2) / 2.4), wall, m);
  b.add(quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, H + 2, Z0), V(-X, H + 2, Z1), 3.6, 2.4), wall, m);
  b.add(quad(V(X, 0, Z0), V(X, 0, Z1), V(X, H + 2, Z1), V(X, H + 2, Z0), 3.6, 2.4), wall, m);
  b.add(boxGeo(V(-X, 0, Z0 - 0.3), V(X, H + 2, Z0 - 0.05)), lam("roomOuter", () => ({ color: "#3a2e28" })), m);
  if (win) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).translate(1.6, 2.3, Z0 + 0.02), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: skyView() }));
    w.position.set(...o); root.add(w);
    glowPlane(root, [o[0] + 1.6, o[1] + 1.2, o[2] - 1.0], 2.2, 2.2, false, 0.35);
  }
  return m;
};
const lantern = (root: THREE.Object3D, b: Batch, m: THREE.Matrix4, o: V3, x: number, y: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6).translate(x, y + 0.45, z), iron(), m);
  b.add(new THREE.CylinderGeometry(0.14, 0.16, 0.3, 8).translate(x, y, z), glow("lantern", "#ffcf88", 2.4), m);
  b.add(new THREE.ConeGeometry(0.18, 0.14, 8).translate(x, y + 0.22, z), iron(), m);
  glowPlane(root, [o[0] + x, o[1] + y, o[2] + z + 0.1], 2.6, 2.6, false, 0.6);
  glowPlane(root, [o[0] + x, o[1] + 0.012, o[2] + z], 4.2, 4.2, true, 0.3);
};
/** the ship's hold: plank walls with curved ribs, a hanging lantern, a hatch of daylight above */
const buildHold = (root: THREE.Object3D) => {
  const b = new Batch();
  const wall = lam("holdWall", () => ({ map: rep(planksHD(), 0.8, 0.8), color: "#a87a52" })), floor = lam("holdFloor", () => ({ map: rep(planksHD(), 1.2, 1.2), color: "#9a6e4a" }));
  const m = room(root, b, HOLD, wall, floor, 3.6, -3.4, 5.2, 3.2, false);
  for (let z = -3.0; z < 5; z += 1.3) for (const s of [-1, 1]) box(b, m, s * 3.6 - 0.09, 0, z - 0.09, s * 3.6 + 0.09, 3.2, z + 0.09, woodD());
  for (let z = -3.0; z < 5; z += 1.3) box(b, m, -3.6, 3.0, z - 0.1, 3.6, 3.2, z + 0.1, woodD());
  lantern(root, b, m, HOLD, 1.4, 2.4, -0.6);
  // a square of daylight falling through the hatch
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fff1cc", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  sq.position.set(HOLD[0] + 1.9, HOLD[1] + 0.02, HOLD[2] + 0.8); sq.layers.set(NOINK); root.add(sq);
  // sawdust sacks and a shovel
  for (const [x, z] of [[2.6, -2.6], [3.0, -1.9], [2.4, -1.6]] as const) b.add(new THREE.SphereGeometry(0.38, 12, 9).scale(1, 1.25, 0.9).translate(x, 0.42, z), lam("sack", () => ({ color: "#c9b48a" })), m);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6).rotateZ(0.4).translate(1.6, 0.6, -2.8), wood(), m);
  b.build(root, false);
};
/** the debtors' prison: whitewashed stone, a barred window, a plank bench, a candle */
const buildPrison = (root: THREE.Object3D) => {
  const b = new Batch();
  const wall = lam("cellWall", () => ({ map: stoneHD("cellHD", ["#cfc8bc", "#c4bcae", "#d8d2c6", "#bab2a4"], "#8a8478") })), floor = lam("cellFloor", () => ({ map: rep(planksHD(), 1, 1), color: "#7a6a5a" }));
  const m = room(root, b, PRISON, wall, floor, 3.2, -3.0, 5.0, 3.4, true);
  for (let k = 0; k < 5; k++) box(b, m, 1.6 - 0.36 + k * 0.18 - 0.02, 1.8, -2.98, 1.6 - 0.36 + k * 0.18 + 0.02, 2.8, -2.92, iron());
  box(b, m, -2.4, 0.45, -2.6, 0.4, 0.55, -1.9, wood()); for (const x of [-2.2, 0.2]) box(b, m, x - 0.05, 0, -2.5, x + 0.05, 0.45, -2.0, woodD());
  b.add(new THREE.CylinderGeometry(0.03, 0.035, 0.18, 8).translate(0.1, 0.64, -2.3), lam("candleW", () => ({ color: "#f4ecd8" })), m);
  b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(0.1, 0.77, -2.3), glow("candle", "#ffc878", 3), m);
  glowPlane(root, [PRISON[0] + 0.1, PRISON[1] + 0.9, PRISON[2] - 2.2], 1.6, 1.6, false, 0.45);
  // a cell door of bars at the side
  for (let k = 0; k < 7; k++) box(b, m, -3.18, 0, 0.6 + k * 0.22, -3.12, 2.4, 0.64 + k * 0.22, iron());
  b.build(root, false);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); }
  else if (name === "palmpot") { b.add(new THREE.CylinderGeometry(0.32, 0.24, 0.5, 14).translate(0, 0.25, 0), lam("pot", () => ({ color: "#c0603a" })), I); palm(b, 0, 0.45, 0, 1.6, 9); }
  else if (name === "snowpost") { b.add(new THREE.CylinderGeometry(0.09, 0.12, 1.1, 8).translate(0, 0.55, 0), woodD(), I); b.add(new THREE.SphereGeometry(0.14, 10, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0, 1.1, 0), lam("snowCap", () => ({ color: "#f6f9fc" })), I); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildHarbour(root, kit);
  buildPond(root, kit);
  setSight([]);
  buildHold(root);
  buildPrison(root);
};
/** chimney smoke columns: none in this short */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
void grassM; void reeds;
