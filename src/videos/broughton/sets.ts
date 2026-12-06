// The sets of "The Wave That Wouldn't Stop", our own storybook Union Canal near Edinburgh in 1834: a stone-edged canal
// with a dirt towpath that bends away at the far end, fields, hedges, farm houses and reeds, a humpback bridge, and the
// castle on its rock far off; three interiors (his wave tank, a learned society's room, a 1960s computer room); and
// the 1995 aqueduct that carries the canal over a busy road. The wave, boats, cars and ribbon are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, grassHD, stoneHD, waterNear, waterFar } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, HW, WY, zc, TANK, STUDY, COMP, AQ, DECK, PropPose, V3 } from "./story";
import { Hero } from "./hero";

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
  vec2 wp = vWP.xz + vec2(0.12 * wTime, 0.0);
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
  m.customProgramCacheKey = () => "canal1";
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
/** a vertical strip along the line z(x) from y0 to y1 */
const wallStrip = (root: THREE.Object3D, x0: number, x1: number, step: number, z: (x: number) => number, y0: number, y1: number, mat: THREE.Material) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = Math.ceil((x1 - x0) / step);
  for (let i = 0; i <= n; i++) { const x = Math.min(x1, x0 + i * step); pos.push(x, y0, z(x), x, y1, z(x)); uv.push(x / 2.4, 0, x / 2.4, (y1 - y0) / 2.4); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m);
};

const dirtTex = () => ctex("towDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9a878"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() < 0.5 ? "rgba(120,90,60,0.22)" : "rgba(255,235,200,0.2)"; g.beginPath(); g.ellipse(x, y, 4 + r() * 12, 3 + r() * 6, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 240; i++) { g.fillStyle = jit(r, "#9a8a70", 0.12); g.beginPath(); g.arc(r() * 1024, r() * 1024, 3 + r() * 4, 0, TAU); g.fill(); }
});
const coping = () => lam("canalCope", () => ({ map: stoneHD("copeHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293"), side: THREE.DoubleSide }));
const canalWall = () => lam("canalWall", () => ({ map: stoneHD("canalWallHD", ["#b4a694", "#a89a88", "#bfb2a0", "#9c8f7e"], "#7a6e60"), side: THREE.DoubleSide }));
const grassM = () => lam("meadowV", () => ({ map: grassHD(), color: "#d2cc94", vertexColors: true, side: THREE.DoubleSide }));

/** a clump of reeds: thin leaning blades and a few brown bulrush heads */
const reeds = (b: Batch, x: number, y: number, z: number, s: number, seed: number) => {
  const r = rng(seed), blade = lam("reed", () => ({ color: "#6f9a3e" })), head = lam("bulrush", () => ({ color: "#7a4a2a" }));
  for (let i = 0; i < 14; i++) {
    const dx = (r() - 0.5) * 0.9 * s, dz = (r() - 0.5) * 0.4 * s, h = (0.55 + r() * 0.6) * s, lean = (r() - 0.5) * 0.35;
    b.add(new THREE.ConeGeometry(0.035 * s, h, 5).translate(0, h / 2, 0).rotateZ(lean).translate(x + dx, y, z + dz), blade);
    if (i % 4 === 0) b.add(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.22 * s, 7).translate(0, h * 1.05, 0).rotateZ(lean).translate(x + dx, y, z + dz), head);
  }
};

// ---------------- the canal country ----------------
const X0 = -300, X1 = 175;
const buildCanal = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1834), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  ribbon(root, X0, X1, 1.5, (x) => zc(x) - HW, (x) => zc(x) + HW, WY, waterMat(), 1, 4);
  // walls and copings
  for (const s of [-1, 1]) {
    wallStrip(root, X0, X1, 1.5, (x) => zc(x) + s * HW, WY - 0.5, D0 + 0.05, canalWall());
    ribbon(root, X0, X1, 1.5, (x) => zc(x) + (s < 0 ? -HW - 0.4 : HW), (x) => zc(x) + (s < 0 ? -HW : HW + 0.4), D0 + 0.05, coping(), 2.4);
  }
  // the towpath on the +z bank
  ribbon(root, X0, X1, 1.5, (x) => zc(x) + HW + 0.4, (x) => zc(x) + 7, D0, lam("towpath", () => ({ map: dirtTex(), side: THREE.DoubleSide })), 4);
  // meadows, mown and darker patches so the repeat never reads
  const patch = (x: number, z: number) => 0.82 + 0.38 * fbm(x * 0.075, z * 0.075) + 0.12 * (vnoise(x * 0.5, z * 0.5) - 0.5);
  ribbon(root, X0, X1, 3, () => -330, (x) => zc(x) - HW - 0.4, D0, grassM(), 7, 60, patch);
  ribbon(root, X0, X1, 3, (x) => zc(x) + 7, () => 330, D0, grassM(), 7, 60, patch);
  const far = lam("meadowFar", () => ({ map: grassHD(), color: "#b8d08a" }));
  for (const [a, c] of [[-1200, X0], [X1, 1200]] as const) {
    const g = new THREE.PlaneGeometry(c - a, 900).rotateX(-Math.PI / 2), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (c - a)) / 7, (uv.getY(i) * 900) / 7);
    const m = new THREE.Mesh(g, far); m.position.set((a + c) / 2, D0 - 0.02, 0); m.receiveShadow = true; root.add(m);
  }
  // flowers and tufts on the banks
  const fl = ["#f4f1ea", "#f2c230", "#e889a8"], tufts = new Batch();
  for (let i = 0; i < 700; i++) {
    const x = -90 + r() * 230, north = r() < 0.55, z = zc(x) + (north ? -HW - 0.5 - r() * 6 : 7.1 + r() * 6);
    if (i % 2 === 0) { const k = (i / 2) % 3; b.add(new THREE.SphereGeometry(0.055, 6, 5).translate(x, D0 + 0.12, z), lam("flower" + k, () => ({ color: fl[k] }))); }
    else for (const d of [-0.09, 0, 0.1]) tufts.add(new THREE.ConeGeometry(0.035, 0.16 + r() * 0.14, 4).rotateZ(-d * 2.4).translate(x + d, D0 + 0.08, z + d * 0.4), lam("tuft" + ((i >> 1) % 2), () => ({ color: (i >> 1) % 2 ? "#8aa845" : "#a8bc55" })));
  }
  // reeds along both edges
  for (let i = 0; i < 70; i++) {
    const x = -80 + r() * 220, north = i % 3 !== 0, z = zc(x) + (north ? -HW + 0.18 : HW - 0.18);
    if (inTheWay(x - 0.5, x + 0.5, WY, WY + 1.1, z - 0.3, z + 0.3, true)) continue;
    reeds(b, x, WY, z, 0.6 + r() * 0.35, 31 + i);
  }
  // a low drystone dyke behind the north meadow and a post-and-rail fence behind the towpath
  for (let x = -120; x < 150; x += 2.4) {
    const z = zc(x) - 14.5;
    if (!inTheWay(x - 1.2, x + 1.2, D0, D0 + 0.8, z - 0.3, z + 0.3, true)) b.add(boxGeo(V(x - 1.18, D0, z - 0.22), V(x + 1.18, D0 + 0.55 + 0.1 * r(), z + 0.22), 1.5), canalWall());
    const zf = zc(x) + 13.5;
    if (!inTheWay(x - 1.2, x + 1.2, D0, D0 + 1.1, zf - 0.2, zf + 0.2, true)) { b.add(new THREE.CylinderGeometry(0.07, 0.08, 1.0, 7).translate(x, D0 + 0.5, zf), woodD()); b.add(boxGeo(V(x - 1.2, D0 + 0.72, zf - 0.04), V(x + 1.2, D0 + 0.8, zf + 0.04)), woodD()); }
  }
  // trees: scattered on both sides, thick inside the bend so the wave goes out of sight
  for (let i = 0; i < 130; i++) {
    const x = -150 + r() * 300, north = r() < 0.55, z = zc(x) + (north ? -11 - r() * 55 : 11.5 + r() * 50);
    prop(b, kit, pick(["tree_oak", "tree_fat", "tree_default", "tree_cone"]), x, D0, z, 4.5 + r() * 4, r() * 6);
  }
  for (const [x, dz, h] of [[121, -6.4, 4.6], [125, -7.2, 5.8], [129.5, -6.6, 5.0], [134, -8, 6.4], [139, -6.5, 5.2], [127, -11, 7], [118, -9.5, 6], [133, 11, 6.5], [141, 9.8, 7], [150, 10.5, 6]] as const)
    prop(b, kit, pick(["tree_oak", "tree_fat", "tree_default"]), x, D0, zc(x) + dz, h, r() * 6);
  // farm houses
  for (const [x, z, yaw, w, h, si] of [[-52, -30, 0.2, 9, 5.4, 3], [-8, -40, -0.1, 8, 5, 0], [46, -34, 0.15, 9, 5.8, 6], [88, -46, -0.2, 8, 5.2, 1], [-95, -42, 0.3, 9, 5.6, 7],
    [-30, 34, Math.PI - 0.2, 9, 5.4, 4], [28, 40, Math.PI + 0.1, 8, 5, 3], [74, 30, Math.PI + 0.3, 9, 5.6, 0], [-80, 30, Math.PI, 8, 5.2, 1], [150, 24, Math.PI + 0.5, 9, 5.4, 6], [168, -20, -0.6, 9, 6, 3]] as const)
    house(b, x, z, yaw, w, 7, h, si);
  // a humpback bridge well back down the canal
  const st = lam("bridgeStone", () => ({ map: stoneHD("bridgeStoneHD", ["#d8cdb8", "#cdbfa8", "#e0d4bf", "#c7b9a2"]) }));
  const BX = -74;
  b.add(new THREE.TorusGeometry(4.0, 0.75, 4, 24, Math.PI).rotateY(Math.PI / 2).scale(1.9, 0.75, 1).translate(BX, D0, 0), st);
  for (const s of [-1, 1]) b.add(boxGeo(V(BX - 1.5, D0 - 0.6, s < 0 ? -9 : HW + 0.2), V(BX + 1.5, D0 + 2.2, s < 0 ? -HW - 0.2 : 9), 2), st);
  b.add(boxGeo(V(BX - 1.5, D0 + 3.0, -4.4), V(BX + 1.5, D0 + 3.7, 4.4), 2), st);
  // Edinburgh far off to the north-east: the castle on its rock and a huddle of tall houses
  const rock = lam("castleRock", () => ({ color: "#7a7468" })), keep = lam("castleStone", () => ({ color: "#b9ad9a" })), slate = lam("castleSlate", () => ({ color: "#6a7088" }));
  const CX = 62, CZ = -200;
  b.add(new THREE.CylinderGeometry(20, 38, 20, 9).translate(CX, D0 + 9, CZ), rock);
  b.add(new THREE.CylinderGeometry(13, 21, 8, 7).translate(CX + 5, D0 + 21, CZ), rock);
  for (const [dx, w, h] of [[-12, 9, 9], [-2, 14, 12], [11, 8, 8], [18, 5, 14]] as const) {
    b.add(boxGeo(V(CX + dx - w / 2, D0 + 23, CZ - 5), V(CX + dx + w / 2, D0 + 23 + h, CZ + 5)), keep);
    b.add(new THREE.ConeGeometry(w * 0.62, 4.5, 4).rotateY(Math.PI / 4).translate(CX + dx, D0 + 25.2 + h, CZ), slate);
  }
  for (let i = 0; i < 26; i++) { const x = CX - 90 + i * 7.5 + r() * 3, z = CZ + 40 + r() * 22, h = 6 + r() * 9; b.add(boxGeo(V(x, D0, z), V(x + 5.6, D0 + h, z + 6)), i % 2 ? keep : lam("townB", () => ({ color: "#c8a684" }))); b.add(new THREE.ConeGeometry(4.4, 3.2, 4).rotateY(Math.PI / 4).translate(x + 2.8, D0 + h + 1.6, z + 3), slate); }
  // hills and woods
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" })), lam("hillC", () => ({ color: "#8bbf63" }))];
  ([[-420, 280, 220, 56, 140], [150, 420, 270, 62, 150], [470, 140, 180, 46, 140], [-480, -170, 200, 46, 160], [-130, -430, 260, 62, 150],
    [330, -370, 230, 70, 140], [560, -90, 180, 44, 130], [-580, 60, 210, 48, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 120 + r() * 160, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d; if (Math.abs(z - zc(Math.min(x, X1))) > 14 && Math.hypot(x - CX, z - CZ) > 70) prop(b, kit, pick(["tree_cone", "tree_default", "tree_oak", "tree_fat"]), x, D0, z, 8 + r() * 5, r() * 6); }
  b.build(root, true);
  const tg = new THREE.Group(); tufts.build(tg, false); tg.traverse((o) => o.layers.set(NOINK)); root.add(tg);
};

// ---------------- interiors ----------------
const wallpaper = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,245,220,0.16)"; g.fillRect(x, 0, 28, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 512, 10, 3); }
});
const skyView = () => ctex("roomSky", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7fa8dc"); gr.addColorStop(0.7, "#d6e2ee"); gr.addColorStop(1, "#e8e0cc");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[120, 140, 50], [170, 130, 40], [360, 210, 60], [410, 200, 44]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  g.fillStyle = "#7aa84e"; g.fillRect(0, 410, 512, 102); g.fillStyle = "#5f8a3a"; for (let x = 0; x < 512; x += 70) { g.beginPath(); g.arc(x, 410, 34, 0, TAU); g.fill(); }
});
/** the room's shell: floor, walls with a wainscot, a window right of centre, lamps; paper colour per room */
const shell = (root: THREE.Object3D, b: Batch, o: V3, key: string, paperCol: string, floorCol: string) => {
  const m = at(o);
  const paper = lam(key, () => ({ map: rep(wallpaper(key, paperCol), 3, 1.2) })), wains = lam("wains", () => ({ map: rep(planksHD(), 1, 0.3), color: "#5a3a2a" }));
  const floor = lam("floor" + key, () => ({ map: rep(planksHD(), 1.6, 1.6), color: floorCol }));
  const trim = lam("roomTrim", () => ({ color: "#f4ecd8" }));
  const X = 4.0, Z0 = -3.4, Z1 = 5.2, H = 4.2;
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0)), lam("ceil", () => ({ color: "#efe6d0" })), m);
  const back = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, Z0), V(x1, y0, Z0), V(x1, y1, Z0), V(x0, y1, Z0), (x1 - x0) / 2.4, (y1 - y0) / 3), y1 <= 1.0 ? wains : paper, m);
  back(-X, X, 1.0, H + 2.6); back(-X, X, 0, 1.0);
  for (const s of [-1, 1]) {
    const x = s * X;
    b.add(s < 0 ? quad(V(x, 1.0, Z1), V(x, 1.0, Z0), V(x, H + 2.6, Z0), V(x, H + 2.6, Z1), 2.4, 1.8) : quad(V(x, 1.0, Z0), V(x, 1.0, Z1), V(x, H + 2.6, Z1), V(x, H + 2.6, Z0), 2.4, 1.8), paper, m);
    b.add(s < 0 ? quad(V(x, 0, Z1), V(x, 0, Z0), V(x, 1.0, Z0), V(x, 1.0, Z1)) : quad(V(x, 0, Z0), V(x, 0, Z1), V(x, 1.0, Z1), V(x, 1.0, Z0)), wains, m);
    box(b, m, s < 0 ? -X : X - 0.08, 0.96, Z0, s < 0 ? -X + 0.08 : X, 1.04, Z1, trim);
  }
  box(b, m, -X, 0.96, Z0, X, 1.04, Z0 + 0.08, trim);
  b.add(boxGeo(V(-X, 0, Z0 - 0.3), V(X, H + 2.6, Z0 - 0.05)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  // a lit window on the back wall, right of centre
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.7).translate(1.75, 2.35, Z0 + 0.02), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: skyView() }));
  win.position.set(...o); root.add(win);
  for (const [x0, x1, y0, y1] of [[1.0, 1.08, 1.44, 3.26], [2.42, 2.5, 1.44, 3.26], [1.0, 2.5, 3.2, 3.3], [0.95, 2.55, 1.4, 1.5], [1.72, 1.78, 1.5, 3.2], [1.07, 2.43, 2.34, 2.39]] as const) box(b, m, x0, y0, Z0, x1, y1, Z0 + 0.1, trim);
  // a hanging lamp and two wall lamps
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6).translate(-0.9, H - 0.05, -1.2), iron(), m);
  b.add(new THREE.SphereGeometry(0.2, 16, 12).translate(-0.9, H - 0.55, -1.2), glow("roomLamp", "#ffd9a0", 2.2), m);
  glowPlane(root, [o[0] - 0.9, o[1] + H - 0.55, o[2] - 1.1], 1.8, 1.8, false, 0.55);
  for (const lx of [-3.8, 3.8]) b.add(new THREE.SphereGeometry(0.13, 14, 10).translate(lx, 2.35, -1.0), glow("roomLamp", "#ffd9a0", 2.2), m);
  glowPlane(root, [o[0] - 0.9, o[1] + 0.012, o[2] - 1.0], 3.6, 3.2, true, 0.25);
  for (const lx of [-3.9, 3.9]) glowPlane(root, [o[0] + lx, o[1] + 2.35, o[2] - 1.0], 1.7, 1.7, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2);
  return m;
};
const books = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, y: number, z: number, seed: number) => {
  const r = rng(seed), cols = ["#8c3b4a", "#2f5f6a", "#c9983a", "#3a5a3a", "#5a3a6a", "#a8542e"];
  box(b, m, x0 - 0.05, y - 0.05, z - 0.14, x1 + 0.05, y, z + 0.14, woodD());
  for (let x = x0; x < x1; ) { const w = 0.05 + r() * 0.06, h = 0.24 + r() * 0.14, i = Math.floor(r() * 6); box(b, m, x, y, z - 0.11, x + w - 0.006, y + h, z + 0.1, lam("book" + i, () => ({ color: cols[i] }))); x += w; }
};
const buildTankRoom = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, TANK, "tankPaper", "#c2b08e", "#b08a62");
  // the long wooden tank on trestles: bed, end walls, a back wall, and a low front lip so the water shows
  for (const x of [-1.15, 1.15]) { box(b, m, x - 0.07, 0, -0.95, x + 0.07, 0.72, -0.82, woodD()); box(b, m, x - 0.07, 0, -0.32, x + 0.07, 0.72, -0.19, woodD()); }
  box(b, m, -1.45, 0.72, -1.0, 1.45, 0.82, -0.15, wood());
  box(b, m, -1.45, 0.82, -1.0, 1.45, 1.22, -0.93, wood());
  box(b, m, -1.45, 0.82, -0.22, 1.45, 0.94, -0.15, wood());
  for (const x of [-1.45, 1.38]) box(b, m, x, 0.82, -1.0, x + 0.07, 1.22, -0.15, wood());
  for (const x of [-1.4, -0.47, 0.47, 1.4]) box(b, m, x - 0.025, 0.72, -0.15, x + 0.025, 1.0, -0.12, iron());
  books(b, m, -3.2, -1.6, 2.1, -3.22, 7); books(b, m, -3.2, -1.7, 2.75, -3.22, 9);
  barrel(b, m, -2.9, -1.9); barrel(b, m, 3.0, -2.3, 0, 0.9); crate(b, m, 2.7, -1.2, 0, 0.55, 0.3);
  for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 10).rotateZ(Math.PI / 2).translate(2.7, 0.61 + (i % 2) * 0.09, -1.35 + i * 0.1), lam("plans", () => ({ color: "#f2e8cc" })), m);
  b.build(root, false);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(2.76, 0.71).rotateX(-Math.PI / 2), waterMat());
  w.position.set(TANK[0], TANK[1] + 0.93, TANK[2] - 0.575); w.receiveShadow = true; root.add(w);
};
const chalkTex = () => ctex("chalk", 768, 512, (g) => {
  g.fillStyle = "#2f4a40"; g.fillRect(0, 0, 768, 512);
  g.strokeStyle = "rgba(240,245,235,0.92)"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(60, 350); g.bezierCurveTo(240, 350, 300, 150, 380, 150); g.bezierCurveTo(460, 150, 520, 350, 700, 350); g.stroke();
  g.beginPath(); g.moveTo(520, 190); g.lineTo(660, 190); g.moveTo(620, 160); g.lineTo(662, 190); g.lineTo(620, 220); g.stroke();
  g.strokeStyle = "#e2564a"; g.lineWidth = 22; g.beginPath(); g.moveTo(150, 90); g.lineTo(610, 430); g.moveTo(610, 90); g.lineTo(150, 430); g.stroke();
});
const buildStudy = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, STUDY, "studyPaper", "#7a8a72", "#8a5a3a");
  box(b, m, -2.35, 1.35, -3.38, 0.35, 3.3, -3.28, woodD());
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.75), lam("chalkBoard", () => ({ map: chalkTex() })));
  board.position.set(STUDY[0] - 1.0, STUDY[1] + 2.33, STUDY[2] - 3.26); root.add(board);
  books(b, m, 2.7, 3.8, 1.5, -3.22, 11); books(b, m, 2.7, 3.8, 2.1, -3.22, 13); books(b, m, -3.8, -2.7, 1.9, -3.22, 15);
  // a long table with papers and a candlestick
  box(b, m, -1.9, 0.82, -0.62, -0.1, 0.9, 0.05, woodD());
  for (const x of [-1.82, -0.18]) box(b, m, x - 0.05, 0, -0.55, x + 0.05, 0.82, 0.0, woodD());
  for (const [x, z] of [[-1.5, -0.3], [-1.0, -0.2], [-0.5, -0.35]] as const) box(b, m, x, 0.9, z, x + 0.3, 0.915, z + 0.22, lam("plans", () => ({ color: "#f2e8cc" })));
  b.add(new THREE.CylinderGeometry(0.03, 0.08, 0.25, 10).translate(-1.7, 1.03, -0.35), lam("brass", () => ({ color: "#d9a441" })), m);
  b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(-1.7, 1.2, -0.35), glow("candle", "#ffc878", 3), m);
  b.build(root, false);
  glowPlane(root, [STUDY[0] - 1.7, STUDY[1] + 0.918, STUDY[2] - 0.3], 1.0, 0.8, true, 0.55);
};
/** 1960s computer cabinets (their tape reels spin in hero.ts at these places) */
export const REELS: V3[] = [[-1.62, 2.38, -2.3], [-1.02, 2.38, -2.3], [0.12, 2.38, -2.3], [0.72, 2.38, -2.3]];
const scopeTex = () => ctex("scope", 256, 192, (g) => {
  g.fillStyle = "#0c2a20"; g.fillRect(0, 0, 256, 192); g.strokeStyle = "rgba(90,255,170,0.25)"; g.lineWidth = 2;
  for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 192); g.stroke(); }
  g.strokeStyle = "#6effb0"; g.lineWidth = 7; g.beginPath();
  for (let x = 8; x < 250; x += 4) { const y = 150 - 100 / Math.cosh((x - 128) / 26) ** 2; if (x === 8) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke();
});
const buildComp = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, COMP, "compPaper", "#9fb4b0", "#8f9298");
  const cab = lam("cab", () => ({ color: "#d8d4c4" })), face = lam("cabFace", () => ({ color: "#4a5262" })), blue = lam("cabBlue", () => ({ color: "#4f7aa8" }));
  const lampC = ["#ffb030", "#40e080", "#ff5040", "#60c0ff"];
  for (const cx of [-1.32, 0.42]) {
    box(b, m, cx - 0.72, 0, -3.1, cx + 0.72, 2.9, -2.4, cab);
    box(b, m, cx - 0.66, 1.95, -2.4, cx + 0.66, 2.82, -2.36, face);
    box(b, m, cx - 0.66, 0.2, -2.4, cx + 0.66, 0.95, -2.37, blue);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const k = (i * 3 + j * 5 + (cx > 0 ? 2 : 0)) % 4, dim = (i + j) % 3 === 0; b.add(new THREE.SphereGeometry(0.032, 8, 6).translate(cx - 0.48 + i * 0.24, 1.2 + j * 0.22, -2.39), glow("blink" + k + (dim ? "d" : ""), lampC[k], dim ? 0.35 : 1.8), m); }
  }
  // the console desk with a green screen showing one hump
  box(b, m, 1.55, 0, -1.7, 2.85, 0.85, -1.0, cab); box(b, m, 1.8, 0.85, -1.62, 2.65, 1.52, -1.4, cab);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.52), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.2, 1.2, 1.2), emissiveMap: scopeTex() }));
  scr.position.set(COMP[0] + 2.22, COMP[1] + 1.19, COMP[2] - 1.39); root.add(scr);
  b.build(root, false);
};

// ---------------- the 1995 aqueduct over the road ----------------
const plaqueTex = () => ctex("plaque", 768, 448, (g) => {
  g.fillStyle = "#8a5a28"; g.fillRect(0, 0, 768, 448); g.fillStyle = "#d9a441"; g.fillRect(24, 24, 720, 400); g.fillStyle = "#f0cd78"; g.fillRect(44, 44, 680, 360);
  const ink = "#4a2e14"; g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = "round"; g.lineJoin = "round";
  // a galloping horse and rider beside one rolling hump of water (no words)
  g.beginPath(); g.ellipse(250, 220, 88, 40, -0.08, 0, TAU); g.fill();
  g.lineWidth = 36; g.beginPath(); g.moveTo(310, 205); g.lineTo(362, 140); g.stroke();
  g.beginPath(); g.ellipse(384, 138, 38, 20, 0.5, 0, TAU); g.fill();
  g.lineWidth = 17;
  for (const [a, b2, c, d, e, f] of [[190, 235, 140, 280, 110, 330], [220, 245, 205, 300, 160, 318], [310, 235, 355, 285, 405, 290], [290, 245, 315, 305, 300, 345]]) { g.beginPath(); g.moveTo(a, b2); g.lineTo(c, d); g.lineTo(e, f); g.stroke(); }
  g.lineWidth = 22; g.beginPath(); g.moveTo(170, 205); g.quadraticCurveTo(110, 190, 96, 240); g.stroke();
  g.beginPath(); g.moveTo(240, 185); g.lineTo(262, 120); g.stroke(); g.beginPath(); g.arc(272, 100, 24, 0, TAU); g.fill(); g.fillRect(250, 46, 44, 36); g.fillRect(236, 76, 74, 10);
  g.beginPath(); g.moveTo(390, 372); g.bezierCurveTo(490, 372, 510, 220, 560, 220); g.bezierCurveTo(610, 220, 630, 372, 710, 372); g.closePath(); g.fill();
  g.fillRect(60, 366, 650, 14);
});
const buildAqueduct = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(AQ), r = rng(1995);
  const conc = lam("conc", () => ({ map: stoneHD("concHD", ["#cfc8bc", "#c8c1b4", "#d6d0c4", "#c2bbae"], "#aaa395") }));
  const concD = lam("concD", () => ({ color: "#9a948a" })), rail = lam("aqRail", () => ({ color: "#2f5f8a" }));
  // ground and the dual carriageway under the bridge
  const gg = new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), uv = gg.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 128, uv.getY(i) * 128);
  const ground = new THREE.Mesh(gg, lam("meadowFar", () => ({ map: grassHD(), color: "#b8d08a" }))); ground.position.set(AQ[0], AQ[1] - 0.04, AQ[2]); ground.receiveShadow = true; root.add(ground);
  box(b, m, -8, -0.05, -150, 8, 0.0, 150, lam("tarmac", () => ({ color: "#7c7c82" })));
  const paint = lam("roadPaint", () => ({ color: "#f4f1ea" }));
  for (let z = -140; z < 140; z += 5) for (const x of [-3.75, 3.75]) box(b, m, x - 0.08, 0.0, z, x + 0.08, 0.012, z + 2.2, paint);
  for (const x of [-7.6, 7.6]) box(b, m, x - 0.07, 0.0, -150, x + 0.07, 0.012, 150, paint);
  box(b, m, -0.25, 0.0, -150, 0.25, 0.014, 150, lam("roadYellow", () => ({ color: "#f2c230" })));
  // abutments and embankments carrying the canal on both sides
  for (const s of [-1, 1]) {
    box(b, m, s < 0 ? -11.5 : 8.6, 0, -4.2, s < 0 ? -8.6 : 11.5, DECK - 1.3, 6.1, conc, 2);
    box(b, m, s < 0 ? -130 : 11.5, 0, -3.8, s < 0 ? -11.5 : 130, DECK - 1.3, 5.8, lam("bank", () => ({ color: "#86ac4a" })));
  }
  // the deck: trough bed, towpath, side beam and parapet, running right along the embankments
  box(b, m, -130, DECK - 1.3, -3.9, 130, DECK - 0.9, 6.0, concD);
  box(b, m, -130, DECK - 0.9, 3.0, 130, DECK, 6.0, conc, 2);
  box(b, m, -130, DECK - 0.9, -3.9, 130, DECK + 0.25, -3.0, conc, 2);
  box(b, m, -11.5, DECK - 1.46, 6.0, 11.5, DECK - 0.02, 6.14, conc, 2);
  box(b, m, -11.6, DECK - 0.02, 5.9, 11.6, DECK + 0.09, 6.2, lam("copeTop", () => ({ color: "#ece4d6" })));
  for (let x = -40; x <= 40; x += 1.6) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 7).translate(x, DECK + 0.55, 6.0), rail, m);
  box(b, m, -40, DECK + 1.0, 5.96, 40, DECK + 1.07, 6.04, rail);
  // the plaque on the bridge side: horse, rider and wave in brass
  const pq = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.34), lam("plaqueM", () => ({ map: plaqueTex() })));
  pq.position.set(AQ[0], AQ[1] + DECK - 0.73, AQ[2] + 6.17); root.add(pq);
  // the water in the trough
  const w = new THREE.Mesh(new THREE.PlaneGeometry(260, 6.0).rotateX(-Math.PI / 2), waterMat());
  w.position.set(AQ[0], AQ[1] + DECK - 0.28, AQ[2]); w.receiveShadow = true; root.add(w);
  // the ribbon posts
  const brass = lam("brass", () => ({ color: "#d9a441" }));
  for (const x of [-1.7, 1.7]) { b.add(new THREE.CylinderGeometry(0.05, 0.07, 1.15, 10).translate(x, DECK + 0.57, 4.7), brass, m); b.add(new THREE.SphereGeometry(0.09, 10, 8).translate(x, DECK + 1.18, 4.7), brass, m); }
  // bunting on poles
  for (const x of [-9, -4.5, 4.5, 9]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 8).translate(x, DECK + 1.35, 3.2), rail, m);
  const flags = ["#c0353a", "#f2c230", "#2a6cc8", "#f4f1ea"];
  for (let i = 0; i < 44; i++) { const x = -9 + i * 0.41, sag = 0.3 * Math.abs(Math.sin((Math.PI * (x + 9)) / 4.5)); b.add(new THREE.ConeGeometry(0.11, 0.26, 3).rotateX(Math.PI).translate(x, DECK + 2.6 - sag, 3.2), lam("flag" + (i % 4), () => ({ color: flags[i % 4] })), m); }
  for (let i = 0; i < 100; i++) {
    const side = r() < 0.5 ? -1 : 1, x = AQ[0] + side * (13 + r() * 90), z = AQ[2] + (r() < 0.55 ? -8 - r() * 110 : 11 + r() * 60);
    prop(b, kit, ["tree_oak", "tree_fat", "tree_default", "tree_cone"][i % 4], x, AQ[1], z, 3.6 + r() * 4, r() * 6);
  }
  for (let i = 0; i < 18; i++) { const side = i % 2 ? -1 : 1, x = AQ[0] + side * (19 + (i % 3) * 4 + r() * 2), z = AQ[2] - 20 - Math.floor(i / 2) * 11; house(b, x, z, side < 0 ? Math.PI / 2 : -Math.PI / 2, 8, 7, 5.5 + r() * 2, i, AQ[1]); }
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
  ([[-260, -330, 190, 50, 130], [90, -420, 250, 66, 150], [340, -180, 180, 46, 130], [-380, 60, 190, 44, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, lam("hillA", () => ({ color: "#78b257" })), new THREE.Matrix4().compose(V(AQ[0] + x, AQ[1] - 2 - i * 0.1, AQ[2] + z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root, true);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "post") { b.add(new THREE.CylinderGeometry(0.09, 0.12, 1.1, 8).translate(0, 0.55, 0), woodD(), I); b.add(new THREE.TorusGeometry(0.11, 0.025, 6, 12).rotateX(Math.PI / 2).translate(0, 0.8, 0), lam("coil", () => ({ color: "#c9a46a" })), I); }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); }
  else if (name === "reeds") { reeds(b, 0, 0, 0, 1.05, 3); reeds(b, 0.55, 0, 0.1, 0.8, 5); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildCanal(root, kit);
  setSight([]);
  buildTankRoom(root);
  buildStudy(root);
  buildComp(root);
  buildAqueduct(root, kit);
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [[[-52, D0 + 9.4, -30], 4], [[46, D0 + 9.8, -34], 4], [[-30, D0 + 9.4, 34], 3]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
