// Shared pieces of this short's sets: noise, small props, the river water shader, ground strips, interiors and mills.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, inTheWay } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, stoneHD, cobbleHD, waterNear, waterFar } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, V3 } from "./pstory";

export const TAU = Math.PI * 2;
// ---------------- noise ----------------
export const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
export const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);

// ---------------- materials + helpers ----------------
export const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
export const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
export const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
export const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
export const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
export const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
export const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
export const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
};
export const timberTex = () => ctex("timberRough", 256, 512, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? "rgba(90,60,40,0.3)" : "rgba(255,230,190,0.2)"; g.lineWidth = 1 + r() * 3; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); g.stroke(); }
});
export const barrel = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.26 * s, 0.82 * s, 14).translate(x, y + 0.41 * s, z), lam("barrel", () => ({ map: rep(timberTex(), 1, 0.5), color: "#c08a5a" })), m);
  for (const yy of [0.16, 0.66]) b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.05 * s, 14).translate(x, y + yy * s, z), iron(), m);
};
export const crate = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 0.6, yaw = 0) =>
  b.add(new THREE.BoxGeometry(s, s, s).rotateY(yaw).translate(x, y + s / 2, z), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" })), m);

// ---------------- water ----------------
export const WU: Record<string, THREE.IUniform> = {
  wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
  wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
  wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: null }, wFarTex: { value: null }, wTime: { value: 0 },
};
export const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
export const WATER_COL = `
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
export const ribbon = (root: THREE.Object3D, x0: number, x1: number, step: number, za: (x: number) => number, zb: (x: number) => number, y: number, mat: THREE.Material, tile: number, nz = 1, tint?: (x: number, z: number) => number) => {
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
export const dirtTex = () => ctex("towDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9a878"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() < 0.5 ? "rgba(120,90,60,0.22)" : "rgba(255,235,200,0.2)"; g.beginPath(); g.ellipse(x, y, 4 + r() * 12, 3 + r() * 6, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 240; i++) { g.fillStyle = jit(r, "#9a8a70", 0.12); g.beginPath(); g.arc(r() * 1024, r() * 1024, 3 + r() * 4, 0, TAU); g.fill(); }
});
export const wallStrip = (root: THREE.Object3D, x0: number, x1: number, step: number, z: (x: number) => number, y0: number, y1: number, mat: THREE.Material) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = Math.ceil((x1 - x0) / step);
  for (let i = 0; i <= n; i++) { const x = Math.min(x1, x0 + i * step); pos.push(x, y0, z(x), x, y1, z(x)); uv.push(x / 2.4, 0, x / 2.4, (y1 - y0) / 2.4); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m);
};
export const coping = () => lam("canalCope", () => ({ map: stoneHD("copeHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293"), side: THREE.DoubleSide }));
export const canalWall = () => lam("canalWall", () => ({ map: stoneHD("canalWallHD", ["#b4a694", "#a89a88", "#bfb2a0", "#9c8f7e"], "#7a6e60"), side: THREE.DoubleSide }));

// ---------------- interiors ----------------
export const wallpaper = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,245,220,0.16)"; g.fillRect(x, 0, 28, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 512, 10, 3); }
});
export const skyView = () => ctex("roomSky", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7fa8dc"); gr.addColorStop(0.7, "#d6e2ee"); gr.addColorStop(1, "#e8e0cc");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[120, 140, 50], [170, 130, 40], [360, 210, 60], [410, 200, 44]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  g.fillStyle = "#7aa84e"; g.fillRect(0, 410, 512, 102); g.fillStyle = "#5f8a3a"; for (let x = 0; x < 512; x += 70) { g.beginPath(); g.arc(x, 410, 34, 0, TAU); g.fill(); }
});
/** the room's shell: floor, walls with a wainscot, a window right of centre, lamps; paper colour per room */
export const shell = (root: THREE.Object3D, b: Batch, o: V3, key: string, paperCol: string, floorCol: string, view: THREE.Texture = skyView()) => {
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
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.7).translate(1.75, 2.35, Z0 + 0.02), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: view }));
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
export const books = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, y: number, z: number, seed: number) => {
  const r = rng(seed), cols = ["#8c3b4a", "#2f5f6a", "#c9983a", "#3a5a3a", "#5a3a6a", "#a8542e"];
  box(b, m, x0 - 0.05, y - 0.05, z - 0.14, x1 + 0.05, y, z + 0.14, woodD());
  for (let x = x0; x < x1; ) { const w = 0.05 + r() * 0.06, h = 0.24 + r() * 0.14, i = Math.floor(r() * 6); box(b, m, x, y, z - 0.11, x + w - 0.006, y + h, z + 0.1, lam("book" + i, () => ({ color: cols[i] }))); x += w; }
};

// ---------------- the river country ----------------
export const cobbleM = () => lam("roadCob", () => ({ map: rep(cobbleHD(), 1, 1), color: "#d8ccbc", side: THREE.DoubleSide }));
export const brickM = () => lam("millBrick", () => ({ map: stoneHD("millBrickHD", ["#b8624a", "#a85440", "#c46e52", "#9c4c3c"], "#c8b8a8") }));
export const slateM = () => lam("millSlate", () => ({ color: "#5a6078" }));
/** a cotton mill: a long brick block with rows of tall windows, a pitched slate roof and a tapering chimney */
export const mill = (b: Batch, x: number, z: number, w: number, h: number, d: number, chim: boolean, front = 1) => {
  if (inTheWay(x - w / 2 - 1, x + w / 2 + 1, D0, D0 + h + 3, z - d / 2 - 1, z + d / 2 + 1)) return;
  b.add(boxGeo(V(x - w / 2, D0, z - d / 2), V(x + w / 2, D0 + h, z + d / 2), 3), brickM());
  const glass = lam("millWin", () => ({ color: "#39455e" })), sill = lam("millSill", () => ({ color: "#e6dccb" }));
  const zf = z + (front * d) / 2;
  for (let wx = x - w / 2 + 1.1; wx < x + w / 2 - 0.9; wx += 1.7) for (let wy = D0 + 1.1; wy < D0 + h - 1; wy += 1.9) {
    b.add(boxGeo(V(wx - 0.38, wy, zf - 0.05), V(wx + 0.38, wy + 1.1, zf + 0.05)), glass);
    b.add(boxGeo(V(wx - 0.46, wy - 0.12, zf - 0.09), V(wx + 0.46, wy, zf + 0.09)), sill);
  }
  b.add(new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.4, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(x, D0 + h + d * 0.16, z), slateM());
  if (chim) {
    b.add(new THREE.CylinderGeometry(0.75, 1.15, h + 11, 12).translate(x + w / 2 + 1.6, D0 + (h + 11) / 2, z), brickM());
    b.add(new THREE.CylinderGeometry(0.95, 0.95, 0.6, 12).translate(x + w / 2 + 1.6, D0 + h + 10.8, z), sill);
  }
};
