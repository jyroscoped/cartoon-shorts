// The sets of "Left, Right, Splash", our own storybook River Irwell by Manchester in 1831: stone embankments, a cobbled
// road, brick terraces, cotton mills and smoking chimneys, the abutments, anchors and posts of the chain bridge (the
// deck, chains, toppling post and bolt are hero.ts, posed per frame), an old stone bridge downstream, a garden with a
// swing, and the study of the man who paid for the bridge.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, grassHD, stoneHD, cobbleHD, waterNear, waterFar } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { Pen, bodyFront, OFFICER } from "../../engine/toon";
import { D0, HW, WY, L, ANCH, TOPY, SB, SWING, STUDY, PropPose, V3 } from "./story";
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
const dirtTex = () => ctex("towDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9a878"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = r() < 0.5 ? "rgba(120,90,60,0.22)" : "rgba(255,235,200,0.2)"; g.beginPath(); g.ellipse(x, y, 4 + r() * 12, 3 + r() * 6, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 240; i++) { g.fillStyle = jit(r, "#9a8a70", 0.12); g.beginPath(); g.arc(r() * 1024, r() * 1024, 3 + r() * 4, 0, TAU); g.fill(); }
});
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

// ---------------- the river country ----------------
const cobbleM = () => lam("roadCob", () => ({ map: rep(cobbleHD(), 1, 1), color: "#d8ccbc", side: THREE.DoubleSide }));
const brickM = () => lam("millBrick", () => ({ map: stoneHD("millBrickHD", ["#b8624a", "#a85440", "#c46e52", "#9c4c3c"], "#c8b8a8") }));
const slateM = () => lam("millSlate", () => ({ color: "#5a6078" }));
/** a cotton mill: a long brick block with rows of tall windows, a pitched slate roof and a tapering chimney */
const mill = (b: Batch, x: number, z: number, w: number, h: number, d: number, chim: boolean, front = 1) => {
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
const X0 = -300, X1 = 300;
const buildRiver = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1831), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const flat = (v: number) => () => v;
  ribbon(root, X0, X1, 4, flat(-HW), flat(HW), WY, waterMat(), 1, 8);
  // stone embankments with a coping
  for (const s of [-1, 1]) {
    wallStrip(root, X0, X1, 4, flat(s * HW), WY - 0.7, D0 + 0.04, canalWall());
    ribbon(root, X0, X1, 4, flat(s < 0 ? -HW - 0.55 : HW), flat(s < 0 ? -HW : HW + 0.55), D0 + 0.05, coping(), 2.4);
  }
  // meadows and the dirt riverside path
  const patch = (x: number, z: number) => 0.82 + 0.38 * fbm(x * 0.075, z * 0.075) + 0.12 * (vnoise(x * 0.5, z * 0.5) - 0.5);
  ribbon(root, X0, X1, 3, flat(-330), flat(-HW - 0.55), D0, grassM(), 7, 60, patch);
  ribbon(root, X0, X1, 3, flat(HW + 0.55), flat(330), D0, grassM(), 7, 60, patch);
  const dirt = lam("towpath", () => ({ map: dirtTex(), side: THREE.DoubleSide }));
  for (const [a, c] of [[-120, -2.7], [2.7, 120]] as const) for (const s of [-1, 1])
    ribbon(root, a, c, 4, flat(s < 0 ? -HW - 3.1 : HW + 0.55), flat(s < 0 ? -HW - 0.55 : HW + 3.1), D0 + 0.012, dirt, 4);
  // the cobbled road that crosses the bridge, running away from both banks
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(5.4, 130, 1, 1).rotateX(-Math.PI / 2), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 48);
    const m = new THREE.Mesh(g, cobbleM()); m.position.set(0, D0 + 0.025, s * (L + 65 - 0.3)); m.receiveShadow = true; root.add(m);
  }
  // flowers, tufts and reeds along the banks
  const fl = ["#f4f1ea", "#f2c230", "#e889a8"], tufts = new Batch();
  for (let i = 0; i < 700; i++) {
    const x = -70 + r() * 140, north = r() < 0.45, z = (north ? -1 : 1) * (HW + 3.3 + r() * 9);
    if (Math.abs(x) < 3.2) continue;
    if (i % 2 === 0) { const k = (i / 2) % 3; b.add(new THREE.SphereGeometry(0.055, 6, 5).translate(x, D0 + 0.12, z), lam("flower" + k, () => ({ color: fl[k] }))); }
    else for (const d of [-0.09, 0, 0.1]) tufts.add(new THREE.ConeGeometry(0.035, 0.16 + r() * 0.14, 4).rotateZ(-d * 2.4).translate(x + d, D0 + 0.08, z + d * 0.4), lam("tuft" + ((i >> 1) % 2), () => ({ color: (i >> 1) % 2 ? "#8aa845" : "#a8bc55" })));
  }
  for (let i = 0; i < 90; i++) {
    const x = -90 + r() * 180, z = (i % 2 ? -1 : 1) * (HW - 0.3);
    if (Math.abs(x) < 8 || Math.abs(x - SB) < 5) continue;
    if (inTheWay(x - 0.5, x + 0.5, WY, WY + 1.1, z - 0.3, z + 0.3, true)) continue;
    reeds(b, x, WY, z, 0.65 + r() * 0.4, 31 + i);
  }
  // stones breaking the surface: the river is shallow
  const rockM = lam("riverStone", () => ({ color: "#8f8a80" }));
  for (let i = 0; i < 46; i++) {
    const x = -22 + r() * 48, z = -HW + 1 + r() * (2 * HW - 2);
    if (x > -3.5 && x < 8 && z > -3) continue;
    b.add(new THREE.SphereGeometry(0.18 + r() * 0.3, 9, 6).scale(1.3, 0.45, 1).rotateY(r() * 3).translate(x, WY, z), rockM);
  }
  for (const [x, z, s] of [[7.9, 8.9, 0.32], [2.0, 10.1, 0.26], [8.6, 3.0, 0.3], [-3.4, 4.6, 0.34]] as const) b.add(new THREE.SphereGeometry(s, 9, 6).scale(1.3, 0.5, 1).translate(x, WY, z), rockM);
  // the two bridge abutments, the ground anchors and the fixed iron posts
  const st = lam("bridgeStone", () => ({ map: stoneHD("bridgeStoneHD", ["#d8cdb8", "#cdbfa8", "#e0d4bf", "#c7b9a2"]) }));
  const post = lam("chainPost", () => ({ color: "#4f6f74" })), cap = lam("brass", () => ({ color: "#d9a441" }));
  for (const sz of [-1, 1]) {
    b.add(boxGeo(V(-3.2, WY - 0.7, sz < 0 ? -L - 0.7 : L - 0.15), V(3.2, D0 - 0.02, sz < 0 ? -L + 0.15 : L + 0.7), 1.5), st);
    for (const sx of [-1, 1]) {
      b.add(boxGeo(V(sx * 2.75 - 0.42, D0, sz * (L + 0.3) - 0.42), V(sx * 2.75 + 0.42, D0 + 0.5, sz * (L + 0.3) + 0.42), 1), st);
      b.add(boxGeo(V(sx * 2.45 - 0.65, D0, sz * ANCH - 0.65), V(sx * 2.45 + 0.65, D0 + 0.42, sz * ANCH + 0.65), 1), st);
      if (sx > 0 && sz > 0) continue; // the post that topples and its bolt are posed in hero.ts
      b.add(new THREE.CylinderGeometry(0.17, 0.26, TOPY - D0, 12).translate(sx * 2.75, D0 + (TOPY - D0) / 2, sz * (L + 0.3)), post);
      b.add(new THREE.SphereGeometry(0.28, 14, 10).translate(sx * 2.75, TOPY + 0.12, sz * (L + 0.3)), cap);
      b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10).translate(sx * 2.45, D0 + 0.56, sz * ANCH), iron());
    }
  }
  // the old stone bridge downstream
  for (const z of [-7.4, 0, 7.4]) b.add(boxGeo(V(SB - 2.5, WY - 0.7, z - 0.75), V(SB + 2.5, D0 - 0.3, z + 0.75), 1.5), st);
  b.add(boxGeo(V(SB - 2.8, D0 - 0.42, -HW - 0.5), V(SB + 2.8, D0 + 0.04, HW + 0.5), 1.5), st);
  for (const z of [-10.4, -3.7, 3.7, 10.4]) for (const sx of [-1, 1]) b.add(new THREE.TorusGeometry(2.9, 0.28, 4, 20, Math.PI).rotateY(Math.PI / 2).scale(1, 0.42, 1).translate(SB + sx * 2.72, WY - 0.15, z), st);
  for (const sx of [-1, 1]) {
    b.add(boxGeo(V(SB + sx * 2.65 - 0.17, D0, -HW - 0.5), V(SB + sx * 2.65 + 0.17, D0 + 0.55, HW + 0.5), 1.2), st);
    b.add(boxGeo(V(SB + sx * 2.65 - 0.23, D0 + 0.55, -HW - 0.55), V(SB + sx * 2.65 + 0.23, D0 + 0.66, HW + 0.55)), coping());
  }
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(5.0, 30).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 11); const m = new THREE.Mesh(g, cobbleM()); m.position.set(SB, D0 + 0.055, s * 15); m.receiveShadow = true; root.add(m); }
  // Manchester: brick terraces along both banks, mills and chimneys behind
  for (const [x, z, yaw, w, h, si] of [[-14, -25, 0, 8, 5.2, 0], [-24, -27, 0.1, 9, 5.8, 3], [11, -24, -0.05, 8, 5.4, 6], [21, -27, -0.15, 9, 6, 1], [33, -25, 0, 8, 5, 4], [-38, -24, 0, 9, 5.6, 7], [48, -28, -0.2, 9, 5.6, 0], [-66, -26, 0.1, 9, 5.8, 1],
    [-9, -37, 0, 8, 6.2, 4], [9, -39, 0, 9, 6.6, 7],
    [-13, 25, Math.PI, 8, 5.2, 3], [-25, 28, Math.PI + 0.1, 9, 5.6, 6], [16, 33, Math.PI - 0.15, 9, 5.8, 0], [29, 27, Math.PI, 8, 5.2, 1], [-40, 26, Math.PI, 9, 5.4, 4], [44, 30, Math.PI + 0.2, 9, 5.6, 7], [-12, 40, Math.PI, 9, 6, 1], [11, 47, Math.PI, 8, 6, 3], [-66, 27, Math.PI, 8, 5.2, 0],
    [-12, 55, Math.PI / 2, 9, 6, 6], [12, 62, -Math.PI / 2, 9, 5.8, 4], [-11, -52, Math.PI / 2, 9, 6, 3], [11, -56, -Math.PI / 2, 9, 5.6, 1]] as const)
    house(b, x, z, yaw, w, 7, h, si);
  for (const [x, z, w, h, c] of [[-34, -48, 22, 11, true], [20, -50, 18, 13, true], [48, -46, 16, 9, true], [-72, -52, 20, 10, true], [-8, -76, 24, 12, true], [76, -60, 18, 11, true], [-120, -44, 22, 11, false], [118, -50, 22, 10, true]] as const)
    mill(b, x, z, w, h, 9, c, 1);
  for (const [x, z, w, h] of [[40, 56, 18, 10], [-50, 52, 20, 11], [-96, 46, 18, 9], [80, 48, 16, 9]] as const) mill(b, x, z, w, h, 9, true, -1);
  mill(b, 2, -108, 34, 12, 10, true, 1);
  // trees
  for (let i = 0; i < 150; i++) {
    const x = -150 + r() * 300, north = r() < 0.5, z = (north ? -1 : 1) * (HW + 4.5 + r() * 56);
    if (Math.abs(x) < 6.5 || Math.abs(x - SB) < 6) continue;
    prop(b, kit, pick(["tree_oak", "tree_fat", "tree_default", "tree_cone"]), x, D0, z, 3.6 + r() * 3.4, r() * 6);
  }
  for (const [x, z, h] of [[-8.5, -15.5, 4.6], [9.2, -16.5, 5.4], [-9.5, 17, 4.2], [-16, 15.5, 5.2], [17, -15, 4.4], [-30, -15.5, 5], [-58, 15, 5], [-44, 16, 4.4], [-60, -16, 5.6], [-43, -15, 4.6]] as const)
    prop(b, kit, pick(["tree_oak", "tree_fat", "tree_default"]), x, D0, z, h, r() * 6);
  // lanterns at the bridge ends
  for (const [x, z] of [[-4.4, 18.9], [4.9, 21.5], [-4.2, -18.8], [4.2, -19.5]] as const) prop(b, kit, "lantern", x, D0, z, 2.6);
  // far hills and a distant huddle of roofs
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" })), lam("hillC", () => ({ color: "#8bbf63" }))];
  ([[-430, 270, 220, 50, 140], [150, 420, 270, 56, 150], [470, 140, 180, 42, 140], [-480, -190, 200, 40, 160], [-130, -430, 260, 52, 150],
    [330, -370, 230, 58, 140], [560, -90, 180, 40, 130], [-580, 60, 210, 44, 150]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  const roofC = lam("farTown", () => ({ color: "#b8806a" }));
  for (let i = 0; i < 60; i++) { const x = -190 + r() * 380, z = -95 - r() * 70, h = 4 + r() * 7; b.add(boxGeo(V(x, D0, z), V(x + 6, D0 + h, z + 6)), i % 3 ? roofC : brickM()); b.add(new THREE.ConeGeometry(4.6, 2.8, 4).rotateY(Math.PI / 4).translate(x + 3, D0 + h + 1.4, z + 3), slateM()); }
  b.build(root, true);
  const tg = new THREE.Group(); tufts.build(tg, false); tg.traverse((o) => o.layers.set(NOINK)); root.add(tg);
};

// ---------------- the garden with the swing ----------------
const buildSwing = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(15), m = at(SWING);
  const gg = new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), uv = gg.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 100, uv.getY(i) * 100);
  const ground = new THREE.Mesh(gg, lam("meadowFar", () => ({ map: grassHD(), color: "#b8d08a" }))); ground.position.set(SWING[0], SWING[1] - 0.01, SWING[2]); ground.receiveShadow = true; root.add(ground);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(new THREE.CylinderGeometry(0.09, 0.13, 5.1, 10).translate(0, 2.55, 0).rotateX(-sz * 0.19).translate(sx * 2.3, 0, sz * 0.96), wood(), m);
  b.add(new THREE.CylinderGeometry(0.13, 0.13, 5.0, 12).rotateZ(Math.PI / 2).translate(0, 4.93 - 0.01, 0), woodD(), m);
  const patchM = lam("swingDirt", () => ({ color: "#c2a276" }));
  b.add(new THREE.CylinderGeometry(1.7, 1.7, 0.02, 24).scale(1.4, 1, 0.8).translate(0, 0.012, 0), patchM, m);
  for (let x = -14; x <= 14; x += 1.15) { b.add(boxGeo(V(x - 0.07, 0, -6.1), V(x + 0.07, 1.0, -5.98)), lam("picket", () => ({ color: "#f1ead8" })), m); }
  b.add(boxGeo(V(-14, 0.62, -6.07), V(14, 0.72, -6.01)), lam("picket", () => ({ color: "#f1ead8" })), m);
  const fl = ["#f4f1ea", "#f2c230", "#e889a8", "#d6323a"];
  for (let i = 0; i < 240; i++) { const x = -13 + r() * 26, z = -5.6 + r() * 1.3 + (i % 3 === 0 ? 9.5 : 0), k = i % 4; if (Math.abs(x) < 2.4 && z > -2) continue; b.add(new THREE.SphereGeometry(0.07, 6, 5).translate(x, 0.13, z), lam("flower" + (k % 3), () => ({ color: fl[k % 3] })), m); }
  for (const [x, z, h] of [[-5.6, -3.5, 5.6], [6.2, -4.2, 6.4], [-9, -10, 6], [10, -11, 5.4], [-3, -26, 6], [7.5, -24, 5]] as const) prop(b, kit, pick4(r), SWING[0] + x, SWING[1], SWING[2] + z, h, r() * 6);
  for (let i = 0; i < 70; i++) prop(b, kit, pick4(r), SWING[0] - 70 + r() * 140, SWING[1], SWING[2] - 28 - r() * 90, 4 + r() * 5, r() * 6);
  for (const [x, z, yaw, h, si] of [[-13, -16, 0.2, 5.4, 3], [3, -19, 0, 5.8, 0], [16, -15, -0.3, 5.2, 6], [-26, -22, 0.1, 5.6, 1]] as const) house(b, SWING[0] + x, SWING[2] + z, yaw, 8, 7, h, si, SWING[1]);
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
  ([[-250, -330, 190, 46, 130], [110, -430, 250, 62, 150], [340, -190, 180, 42, 130]] as const).forEach(([x, z, sx, sy, sz], i) => b.add(hill, lam("hillA", () => ({ color: "#78b257" })), new THREE.Matrix4().compose(V(SWING[0] + x, SWING[1] - 2 - i * 0.1, SWING[2] + z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root, true);
};
const pick4 = (r: () => number) => ["tree_oak", "tree_fat", "tree_default", "tree_cone"][Math.floor(r() * 4) % 4];

// ---------------- the study of the man who paid for the bridge ----------------
const bridgeArt = () => ctex("bridgeArt", 640, 440, (g) => {
  const p = new Pen(g);
  g.fillStyle = "#b8d4ea"; g.fillRect(0, 0, 640, 440); g.fillStyle = "#7aa84e"; g.fillRect(0, 250, 640, 80); g.fillStyle = "#3a86a0"; g.fillRect(0, 320, 640, 120);
  for (const x of [110, 530]) p.poly([[x - 16, 90], [x + 16, 90], [x + 22, 330], [x - 22, 330]], "#4f6f74", 7);
  const chain: [number, number][] = []; for (let i = 0; i <= 30; i++) { const u = i / 30, x = 110 + 420 * u; chain.push([x, 255 - 160 * (2 * u - 1) ** 2]); }
  p.line([[10, 300], [110, 95]], "#241726", 9, false); p.line([[630, 300], [530, 95]], "#241726", 9, false); p.line(chain, "#241726", 9, false);
  for (let i = 3; i < 30; i += 3) p.line([chain[i], [chain[i][0], 278]], "#241726", 5, false);
  p.poly([[60, 276], [580, 276], [580, 300], [60, 300]], "#b5805a", 7);
});
const portraitArt = () => ctex("sonArt", 256, 320, (g) => {
  g.fillStyle = "#8a3f4a"; g.fillRect(0, 0, 256, 320);
  g.save(); g.scale(0.68, 0.68); g.translate(-112, -18); bodyFront(new Pen(g), OFFICER, { mode: "stand", expr: "grin", seed: 2 }); g.restore();
});
const buildStudy = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, STUDY, "studyPaper", "#7a8a72", "#8a5a3a");
  const gold = lam("brass", () => ({ color: "#d9a441" }));
  const frame = (x: number, y: number, w: number, h: number, tex: THREE.Texture, key: string) => {
    box(b, m, x - w / 2 - 0.09, y - h / 2 - 0.09, -3.39, x + w / 2 + 0.09, y + h / 2 + 0.09, -3.31, gold);
    const q2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(key, () => ({ map: tex })));
    q2.position.set(STUDY[0] + x, STUDY[1] + y, STUDY[2] - 3.29); root.add(q2);
  };
  frame(-1.95, 2.35, 1.45, 1.0, bridgeArt(), "bridgeArtM");
  frame(0.2, 2.75, 0.82, 1.02, portraitArt(), "sonArtM");
  books(b, m, 2.7, 3.8, 1.5, -3.22, 11); books(b, m, 2.7, 3.8, 2.1, -3.22, 13); books(b, m, -3.8, -2.9, 1.5, -3.22, 15);
  box(b, m, -2.4, 0.82, -1.0, -1.1, 0.9, -0.2, woodD());
  for (const x of [-2.32, -1.18]) box(b, m, x - 0.05, 0, -0.9, x + 0.05, 0.82, -0.3, woodD());
  for (const [x, z] of [[-2.2, -0.7], [-1.75, -0.55]] as const) box(b, m, x, 0.9, z, x + 0.34, 0.915, z + 0.24, lam("plans", () => ({ color: "#f2e8cc" })));
  b.add(new THREE.CylinderGeometry(0.03, 0.08, 0.25, 10).translate(-1.35, 1.03, -0.75), gold, m);
  b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(-1.35, 1.2, -0.75), glow("candle", "#ffc878", 3), m);
  barrel(b, m, 2.9, -2.2, 0, 0.8);
  b.build(root, false);
  glowPlane(root, [STUDY[0] - 1.35, STUDY[1] + 0.918, STUDY[2] - 0.7], 1.0, 0.8, true, 0.55);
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
  buildRiver(root, kit);
  setSight([]);
  buildSwing(root, kit);
  buildStudy(root);
};
/** chimney smoke columns: [top, puffs] (above the mill chimneys) */
export const SMOKE: [V3, number][] = [[[-21.4, D0 + 22.4, -48], 4], [[30.6, D0 + 24.4, -50], 4], [[57.6, D0 + 20.4, -46], 3], [[60.6, D0 + 21.4, 56], 3]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
