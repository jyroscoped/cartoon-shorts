// The sets of "A Thermometer for Two", our own cartoon versions: an Alpine valley (meadow, road, a plunge pool under a
// rock wall with three waterfalls, pines, snowy peaks), a Manchester street with a brewery chimney and a church, and
// Joule's workshop with the paddle-wheel apparatus on the bench. Posed per frame (story.ts propPose): the pool's
// ripples, the falls and their spray (falls.ts), the paddle axle turning as the weights sink, the thermometer column.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, Kit, Ray, setSight, house } from "../../engine/build";
import { ctex, grassHD, rng, planksHD, cobbleHD, rep } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, VALLEY, STREET, SHOP, POND, BENCH_Y, VESSEL, THERMO_TOP, CLIFF_Z, FALLS, ROAD_Z, PropPose, V3 } from "./story";
import { Falls } from "./falls";

const TAU = Math.PI * 2;
// ---------------- textures ----------------
const wallpaper = (key: string, base: string, stripe: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = stripe; g.fillRect(x + 22, 0, 20, 512); }
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,240,200,0.18)"; g.beginPath(); g.arc(x + 10, y + 32, 5, 0, TAU); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 512, 6, 4); }
});
const clapboard = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(20,20,40,0.32)"; g.fillRect(0, y + 28, 512, 4); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y, 512, 4); }
  for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 30, 3); }
});
export const nightView = () => ctex("nightView", 1024, 612, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 612);
  sky.addColorStop(0, "#0a1230"); sky.addColorStop(0.7, "#1d2f60"); sky.addColorStop(1, "#2e4470");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 612);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(230,236,255,${0.4 + 0.6 * r()})`; g.fillRect(r() * 1024, r() * 360, 2, 2); }
  // rooftops across the street
  g.fillStyle = "#121a30";
  let x = -20;
  while (x < 1024) { const w = 150 + r() * 90, h = 120 + r() * 70; g.beginPath(); g.moveTo(x, 612); g.lineTo(x, 612 - h); g.lineTo(x + w / 2, 612 - h - 70); g.lineTo(x + w, 612 - h); g.lineTo(x + w, 612); g.fill();
    for (let k = 0; k < 2; k++) if (r() < 0.7) { g.fillStyle = "#ffcf80"; g.fillRect(x + 25 + k * (w / 2), 612 - h + 30, 22, 30); g.fillStyle = "#121a30"; }
    x += w + 6; }
});

/** Manchester roofs, chimneys and a pale sky through the workshop window (world.ts swaps in nightView for lamp shots) */
export const dayView = () => ctex("dayView", 1024, 612, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 612);
  sky.addColorStop(0, "#7fb2e8"); sky.addColorStop(1, "#dcecf8");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 612);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 160, 70 + r() * 60, 24 + r() * 16, 0, 0, TAU); g.fill(); }
  let x = -20;
  while (x < 1024) { const w = 120 + r() * 100, h = 130 + r() * 110; g.fillStyle = ["#b5765a", "#c9a06a", "#a86a52"][Math.floor(r() * 3)]; g.fillRect(x, 612 - h, w, h);
    g.fillStyle = "#6a6a80"; g.beginPath(); g.moveTo(x - 6, 612 - h); g.lineTo(x + w / 2, 612 - h - 60); g.lineTo(x + w + 6, 612 - h); g.fill();
    g.fillStyle = "#4a4a60"; for (let k = 0; k < 3; k++) g.fillRect(x + 16 + k * (w / 3.2), 612 - h + 30, 18, 30);
    x += w + 8; }
});
// ---------------- materials ----------------
const glow = (key: string, col: string, k: number) => {
  const c = new THREE.Color(col).multiplyScalar(k);
  return lam("glow" + key, () => ({ color: "#000000", emissive: c }));
};
const wood = () => lam("deskWood", () => ({ map: rep(planksHD(), 0.9, 0.9), color: "#c08a66" }));
const woodD = () => lam("deskWoodD", () => ({ map: rep(planksHD(), 0.7, 0.7), color: "#80583c" }));
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,190,100,0.85)"); gr.addColorStop(0.5, "rgba(255,150,70,0.3)"); gr.addColorStop(1, "rgba(255,130,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);

// ---------------- a panelled room: Joule's workshop (v = 1) ----------------
/** the room (camera side open at z < -3.6), the desk and its instruments, the outside shell; window wall at z 2.4..2.6 */
const office = (root: THREE.Object3D, o: V3, v: number) => {
  const b = new Batch(), m = at(o);
  const paper = lam("wallpaper" + v, () => ({ map: rep(wallpaper("wp" + v, v ? "#5f8a6a" : "#b8704a", v ? "#567d60" : "#a8643f"), 2, 1) }));
  const wains = lam("wainscot", () => ({ color: "#6b4428" }));
  const floor = lam("officeFloor", () => ({ map: rep(planksHD(), 1.5, 1.5) }));
  const ceil = lam("ceiling", () => ({ color: "#d8c8a8" }));
  const outer = lam("clap" + v, () => ({ map: rep(clapboard("clap" + v, v ? "#d8c49a" : "#e2d6bc"), 2, 1) }));
  const trim = lam("officeTrim", () => ({ color: "#f1e8d2" }));
  // floor + ceiling
  b.add(boxGeo(V(-2.8, -0.1, -3.8), V(2.8, 0, 2.6)), floor, m);
  b.add(quad(V(-2.8, 3.2, 2.6), V(2.8, 3.2, 2.6), V(2.8, 3.2, -3.8), V(-2.8, 3.2, -3.8)), ceil, m);
  // inside faces: side walls, back wall, the window wall round a 2.6 x 1.5 m window
  const inside = (x0: number, x1: number, y0: number, y1: number) => {
    b.add(quad(V(x1, y0, 2.4), V(x0, y0, 2.4), V(x0, y1, 2.4), V(x1, y1, 2.4), (x1 - x0) / 2.5, (y1 - y0) / 3.2), y1 <= 0.95 ? wains : paper, m);
  };
  inside(-2.6, -1.3, 0.95, 3.2); inside(1.3, 2.6, 0.95, 3.2); inside(-1.3, 1.3, 2.5, 3.2); inside(-2.6, 2.6, 0, 0.95);
  for (const s of [-1, 1]) {
    const x = s * 2.6;
    b.add(s < 0 ? quad(V(x, 0.95, -3.8), V(x, 0.95, 2.4), V(x, 3.2, 2.4), V(x, 3.2, -3.8), 2.5, 1) : quad(V(x, 0.95, 2.4), V(x, 0.95, -3.8), V(x, 3.2, -3.8), V(x, 3.2, 2.4), 2.5, 1), paper, m);
    b.add(s < 0 ? quad(V(x, 0, -3.8), V(x, 0, 2.4), V(x, 0.95, 2.4), V(x, 0.95, -3.8)) : quad(V(x, 0, 2.4), V(x, 0, -3.8), V(x, 0.95, -3.8), V(x, 0.95, 2.4)), wains, m);
    b.add(boxGeo(V(s < 0 ? -2.62 : 2.52, 0.92, -3.8), V(s < 0 ? -2.52 : 2.62, 1.0, 2.4)), trim, m); // chair rail
  }
  // window: frame, muntins, sill
  for (const [x0, x1, y0, y1] of [[-1.38, -1.3, 0.95, 2.58], [1.3, 1.38, 0.95, 2.58], [-1.38, 1.38, 2.5, 2.58], [-1.45, 1.45, 0.9, 0.98], [-0.03, 0.03, 0.98, 2.5], [-1.3, 1.3, 1.72, 1.77]] as const)
    b.add(boxGeo(V(x0, y0, 2.36), V(x1, y1, 2.62)), trim, m);
  // the night outside as seen through the window (faces into the room only): sky, stars, rooftops
  b.add(quad(V(1.3, 0.95, 2.47), V(-1.3, 0.95, 2.47), V(-1.3, 2.5, 2.47), V(1.3, 2.5, 2.47)), lam("view" + v, () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: dayView() })), m);
  // outside shell: front facade (+z) round the window, side walls, back, a gable roof
  const front = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, 2.62), V(x1, y0, 2.62), V(x1, y1, 2.62), V(x0, y1, 2.62), (x1 - x0) / 2.5, (y1 - y0) / 2.5), outer, m);
  front(-2.8, -1.3, 0, 3.6); front(1.3, 2.8, 0, 3.6); front(-1.3, 1.3, 2.5, 3.6); front(-1.3, 1.3, 0, 0.95);
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -2.8 : 2.6, 0, -3.8), V(s < 0 ? -2.6 : 2.8, 3.6, 2.62), 2), outer, m);
  b.add(boxGeo(V(-2.8, 0, -4.0), V(2.8, 3.6, -3.8), 2), outer, m);
  const roofM = lam("officeRoof", () => ({ color: "#4a4f60", side: THREE.DoubleSide }));
  for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-3.1, 3.6, 2.9), V(-3.1, 3.6, -4.3), V(0, 5.0, -4.3), V(0, 5.0, 2.9)) : quad(V(3.1, 3.6, -4.3), V(3.1, 3.6, 2.9), V(0, 5.0, 2.9), V(0, 5.0, -4.3)), roofM, m);
  b.add(boxGeo(V(-2.8, 3.6, 2.6), V(2.8, 3.75, 2.75)), trim, m);
  // a sign board over the door frame (plain, no words) and a door to the right of the window
  b.add(boxGeo(V(-1.6, 2.75, 2.62), V(1.6, 3.35, 2.72)), lam("signBoard", () => ({ color: "#2f4a6a" })), m);
  b.add(boxGeo(V(1.6, 0, 2.6), V(2.5, 2.2, 2.68)), lam("door", () => ({ color: "#5a3a22" })), m);
  // the desk: top, front panel (toward the room), sides; a chair behind it
  b.add(boxGeo(V(-1.1, BENCH_Y - 0.05, 0.15), V(1.1, BENCH_Y, 0.95)), wood(), m);
  b.add(boxGeo(V(-1.08, 0, 0.15), V(1.08, BENCH_Y - 0.05, 0.22)), woodD(), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.08 - 0.04, 0, 0.15), V(s * 1.08 + 0.04, BENCH_Y - 0.05, 0.95)), woodD(), m);
  b.add(boxGeo(V(-0.25, 0.45, 1.25), V(0.35, 0.5, 1.75)), woodD(), m);
  if (v) {
  // a stack of books and Joule's open notebook at the left end of the bench
  const bk = ["#8a2e26", "#2f4a6a", "#5a6a3a"];
  for (let i = 0; i < 3; i++) b.add(boxGeo(V(-1.0 + (i % 2) * 0.03, BENCH_Y + i * 0.06, 0.22), V(-0.7 + (i % 2) * 0.03, BENCH_Y + 0.055 + i * 0.06, 0.47)), lam("book" + i, () => ({ color: bk[i] })), m);
  b.add(boxGeo(V(-0.62, BENCH_Y, 0.24), V(-0.24, BENCH_Y + 0.02, 0.5)), lam("openBook", () => ({ color: "#f4ecd8" })), m);
  b.add(boxGeo(V(-0.44, BENCH_Y + 0.02, 0.24), V(-0.42, BENCH_Y + 0.025, 0.5)), lam("spine", () => ({ color: "#8a6a4a" })), m);
  }
  // oil lamp on the desk (glowing chimney), a wall clock, a shelf with ledgers
  const lampAt: V3 = [0.62, BENCH_Y, 0.3];
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 14).translate(lampAt[0], BENCH_Y + 0.06, lampAt[2]), brass(), m);
  b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.2, 14).translate(lampAt[0], BENCH_Y + 0.22, lampAt[2]), glow("lamp", "#ffcf80", 2.2), m);
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24).rotateX(Math.PI / 2).translate(-1.9, 2.4, 2.37), lam("clockFace", () => ({ color: "#f4ecd8" })), m);
  b.add(boxGeo(V(-2.55, 1.5, -1.6), V(-2.25, 1.54, 0.2)), woodD(), m);
  const books = ["#8a2e26", "#2f4a6a", "#5a6a3a", "#6b4428"];
  for (let i = 0; i < 9; i++) b.add(boxGeo(V(-2.53, 1.54, -1.55 + i * 0.18), V(-2.3, 1.82 - (i % 3) * 0.04, -1.42 + i * 0.18)), lam("book" + (i % 4), () => ({ color: books[i % 4] })), m);
  b.build(root, false);
};



// ---------------- water ----------------
/** one water surface for the pond and the sea: swell + crest marks, and up to 3 calm patches (capsules) that go flat
 *  and mirror the sky, with a thin oil-colour rim */
const makeWaterU = () => ({
  wNearC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() }, wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() },
  mNear: { value: new THREE.Color() }, mFar: { value: new THREE.Color() }, mTree: { value: new THREE.Color() },
  wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wTime: { value: 0 }, wAmp: { value: 1 }, wOil: { value: 0 },
  capA: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, capR: { value: new THREE.Vector3() },
});
export type WaterU = ReturnType<typeof makeWaterU>;
const W_COMMON = `
uniform vec4 capA[3]; uniform vec3 capR; uniform float wTime, wAmp, wOil;
float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(wh(i), wh(i+vec2(1.0,0.0)), f.x), mix(wh(i+vec2(0.0,1.0)), wh(i+vec2(1.0,1.0)), f.x), f.y); }
// signed distance to the nearest calm patch edge (negative = inside)
float calmD(vec2 p){ float d = 1e4; float ps[3]; ps[0] = capR.x; ps[1] = capR.y; ps[2] = capR.z;
  for (int i = 0; i < 3; i++) { if (ps[i] <= 0.01) continue; vec2 a = capA[i].xy, b = capA[i].zw, ab = b - a;
    float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    float e = length(p - a - ab * h) - ps[i] + (wn(p * 0.6 + wTime * 0.08) - 0.5) * min(2.2, ps[i] * 0.45);
    d = min(d, e); }
  return d; }`;
const waterMat = (U: WaterU, key: string, o: { amp: number; k: number; farBank: boolean }) => {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;" + W_COMMON)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec2 q = (modelMatrix * vec4(position, 1.0)).xz;
        float flatK = smoothstep(-0.5, 0.5, calmD(q));
        float swell = sin(q.x * ${(2.1 * o.k).toFixed(3)} + q.y * ${(1.1 * o.k).toFixed(3)} + wTime * 3.1) * 0.6 + sin(q.y * ${(2.9 * o.k).toFixed(3)} - q.x * ${(0.9 * o.k).toFixed(3)} + wTime * 4.2) * 0.4;
        transformed.y += swell * ${o.amp.toFixed(3)} * wAmp * flatK;`)
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;\nuniform vec3 wNearC, wFarC, wCrest, wTrough, mNear, mFar, mTree, wShade;" + W_COMMON)
      .replace("#include <map_fragment>", `
        vec3 wV = vWP - cameraPosition; float wd = length(wV);
        float wf = 1.0 - smoothstep(0.02, 0.45, asin(clamp(-wV.y / wd, 0.0, 1.0)));
        vec2 p = vWP.xz; float d = calmD(p);
        vec3 chop = mix(wNearC, wFarC, wf);
        float k = ${o.k.toFixed(3)};
        float s = sin((p.y * 3.4 + p.x * 0.7) * k + wTime * 4.0 + wn(p * 0.9 * k) * 5.0);
        float patchy = smoothstep(0.42, 0.62, wn(vec2(p.x * 1.5, p.y * 0.8) * k + vec2(wTime * 0.5, wTime * 0.3)));
        float lod = 1.0 - smoothstep(40.0 / k, 130.0 / k, wd);
        chop = mix(chop, wTrough, smoothstep(-0.45, -0.95, s) * 0.75 * lod * min(wAmp, 1.2));
        chop = mix(chop, wCrest, smoothstep(0.78, 0.93, s) * patchy * lod * min(wAmp, 1.2));
        // calm: a mirror of the sky, soft long streaks
        float el = asin(clamp(-wV.y / wd, 0.0, 1.0));
        vec3 mir = mix(mFar, mNear, smoothstep(0.0, 0.24, el));
        float az = atan(wV.x, wV.z);
        vec3 hi = mix(mFar, vec3(1.0), 0.5);
        mir = mix(mir, hi, smoothstep(0.64, 0.72, wn(vec2(az * 6.0, el * 30.0))) * 0.55 * smoothstep(0.04, 0.1, el));
        mir = mix(mir, hi, smoothstep(0.7, 0.84, wn(vec2(p.x * 0.12, p.y * 1.4))) * 0.22);
        ${o.farBank ? `// the far bank's trees upside down in the flat part
        if (wV.z > 0.15 * wd) {
          float ex = clamp((p.x - ${(VALLEY[0] + POND.x).toFixed(2)}) / ${POND.rx.toFixed(2)}, -1.0, 1.0);
          float farZ = ${(VALLEY[2] + POND.z).toFixed(2)} + ${POND.rz.toFixed(2)} * sqrt(max(0.0, 1.0 - ex * ex * 0.8));
          float run = max(farZ + 7.0 - p.y, 0.0);
          float hitY = -wV.y * run / wV.z + 0.12 * sin(p.y * 7.0 + wTime * 1.6) * wn(p * 0.8);
          float hitX = p.x + wV.x * run / wV.z;
          float H = 2.1 + 2.2 * wn(vec2(hitX * 0.45, 3.0)) + 0.7 * wn(vec2(hitX * 1.7, 7.0));
          mir = mix(mir, mTree, (1.0 - smoothstep(H - 0.2, H + 0.2, hitY)) * 0.8);
          mir = mix(mir, mTree * 0.7, (1.0 - smoothstep(0.55, 0.75, hitY)) * 0.8);
        }` : ""}
        vec3 wc = mix(chop, mir, 1.0 - smoothstep(-0.2, 0.2, d));
        // the oil edge: a thin bright line and a band of film colours just inside it
        float rim = exp(-pow(d / 0.16, 2.0));
        float band = exp(-pow((d + 0.65) / 0.45, 2.0));
        vec3 film = 0.62 + 0.38 * cos(6.2831 * (d * 0.75 + wn(p * 0.5) * 0.6 + vec3(0.0, 0.33, 0.67)));
        wc = mix(wc, film, band * 0.55 * wOil);
        wc = mix(wc, vec3(1.0, 0.97, 0.88), rim * 0.85 * wOil);
        diffuseColor.rgb = wc;`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
  };
  m.customProgramCacheKey = () => "water_" + key;
  return m;
};
/** a polar grid (radii rx, rz; fine near the middle when pw > 1) */
const polar = (nr: number, na: number, rx: number, rz: number, pw: number) => {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nr; j++) { const r = (j / nr) ** pw; for (let i = 0; i <= na; i++) { const a = (i / na) * TAU; pos.push(Math.cos(a) * r * rx, 0, Math.sin(a) * r * rz); nor.push(0, 1, 0); } }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c = a + na + 2, d = a + na + 1; idx.push(a, b, c, a, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
};


const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);

/** an elliptical earth bank round the pond: inner edge at the water, a low lip, down to the grass */
const bankGeo = (prof: [number, number][]) => {
  const rows = prof; // (m outward, height)
  const n = 160, pos: number[] = [];
  const at3 = (k: number, i: number) => { const a = (i / n) * TAU, [o, y] = rows[k]; return V(POND.x + (POND.rx + o) * Math.cos(a), y, POND.z + (POND.rz + o) * Math.sin(a)); };
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) {
    const a = at3(k, i), b = at3(k, i + 1), c = at3(k + 1, i + 1), d = at3(k + 1, i);
    for (const q of [a, b, c, a, c, d]) pos.push(q.x, q.y, q.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const uv: number[] = [], nor: number[] = [];
  for (let i = 0; i < pos.length; i += 3) { uv.push(pos[i] * 0.35, pos[i + 2] * 0.35); nor.push(0, 1, 0); }
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildValley(root, kit);
  buildStreet(root, kit);
  office(root, SHOP, 1);
  buildShopGear(root);
  // warm lamp glow on the wall behind the bench and a pool of it on the bench top
  for (const [x, y, z, w, h, flat, k] of [[0.9, 1.25, 2.36, 1.6, 1.1, 0, 0.35], [0.45, BENCH_Y + 0.004, 0.5, 1.3, 0.75, 1, 0.45]] as const) {
    const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(Math.PI);
    const glowM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
    glowM.position.set(SHOP[0] + x, SHOP[1] + y, SHOP[2] + z); glowM.layers.set(NOINK); glowM.name = "lampGlow"; root.add(glowM);
  }
};

/** grey-blue rock with strata, cracks and lichen dabs */
const rockTex = () => ctex("rockFace", 1024, 1024, (g, r) => {
  g.fillStyle = "#a39482"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 40 + r() * 50) {
    const h = 30 + r() * 40, col = ["#ae9e88", "#968878", "#b8a990", "#8a7f74"][Math.floor(r() * 4)];
    g.fillStyle = col; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + (r() - 0.5) * 18);
    for (let x = 1024; x >= 0; x -= 64) g.lineTo(x, y + h + (r() - 0.5) * 18);
    g.fill();
    g.strokeStyle = "rgba(40,30,50,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + (r() - 0.5) * 14); g.stroke();
  }
  g.strokeStyle = "rgba(40,30,50,0.45)"; g.lineWidth = 4;
  for (let i = 0; i < 70; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 40; y += 20 + r() * 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = ["rgba(150,170,110,0.35)", "rgba(255,255,255,0.10)", "rgba(60,50,70,0.12)"][i % 3]; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 6 + r() * 22, 4 + r() * 10, r() * 3, 0, TAU); g.fill(); }
});
/** a pebbly grey bank */
const pebbleTex = () => ctex("pebbleBank", 512, 512, (g, r) => {
  g.fillStyle = "#9c968c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512; g.fillStyle = ["#b8b2a6", "#8a847c", "#c9c2b4", "#a7a196"][i % 4]; g.strokeStyle = "rgba(50,40,50,0.4)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 4 + r() * 9, 3 + r() * 6, r() * 3, 0, TAU); g.fill(); g.stroke(); }
});
const gravelTex = () => ctex("gravelRoad", 512, 512, (g, r) => {
  g.fillStyle = "#d6c29a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { g.fillStyle = ["#c4ae84", "#e2d2ae", "#b39e78", "#cdbb94"][i % 4]; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 4); }
  for (const y of [150, 360]) { g.fillStyle = "rgba(120,95,60,0.25)"; g.fillRect(0, y, 512, 46); }
});

/** height of the rock wall's top at valley x (lower where the falls come over) */
const wallTop = (x: number) => {
  let h = 25 + 4 * Math.sin(x * 0.11) + 2.5 * Math.sin(x * 0.37 + 1);
  for (const [fx, top, w] of FALLS) { const k = Math.min(1, Math.max(0, (Math.abs(x - fx) - w * 0.45) / 5)); h = top + (h - top) * k * k * (3 - 2 * k); }
  return h;
};
const wallZ = (x: number) => CLIFF_Z + 0.5 * Math.sin(x * 0.53) + 0.3 * Math.sin(x * 1.7) + Math.max(0, Math.abs(x) - 30) * -0.55;

const buildValley = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(VALLEY), r = rng(1847);
  b.add(quadUp(VALLEY[0] - 400, VALLEY[0] + 400, VALLEY[2] - 400, VALLEY[2] + 400, 160, 160, D0 - 0.03), lam("meadow", () => ({ map: grassHD(), color: "#e8f0d8" })));
  const bankT = () => rep(pebbleTex(), 1, 1);
  b.add(bankGeo([[-0.12, 0.13], [0.45, 0.16], [1.3, -0.02]]), lam("bank", () => ({ map: bankT(), side: THREE.DoubleSide })), m);
  b.add(bankGeo([[-0.4, 0.02], [-0.12, 0.13]]), lam("bankWet", () => ({ map: bankT(), color: "#7c7470", side: THREE.DoubleSide })), m);
  // the road across the meadow
  b.add(quadUp(VALLEY[0] - 300, VALLEY[0] + 300, VALLEY[2] + ROAD_Z - 0.9, VALLEY[2] + ROAD_Z + 0.9, 150, 1, D0 - 0.012), lam("road", () => ({ map: rep(gravelTex(), 1, 1) })));
  // the rock wall: a jagged front face, a grassy top running back, and a fringe of boulders at its foot
  const rock = lam("rock", () => ({ map: rockTex() })), top = lam("clifftop", () => ({ map: grassHD(), color: "#d8e8c8" }));
  const X0 = -64, X1 = 64, dx = 2;
  for (let x = X0; x < X1; x += dx) {
    const xa = x, xb = x + dx, za = wallZ(xa), zb = wallZ(xb), ha = wallTop(xa), hb = wallTop(xb);
    b.add(quad(V(xb, -0.2, zb), V(xa, -0.2, za), V(xa, ha, za + 0.6), V(xb, hb, zb + 0.6), (xb + dx) / 12, ha / 12, xb / 12, 0), rock, m);
    b.add(quad(V(xa, ha, za + 0.6), V(xa, ha + 2, za + 40), V(xb, hb + 2, zb + 40), V(xb, hb, zb + 0.6), 6, 1), top, m);
  }
  for (const s of [-1, 1]) { // close the ends
    const x = s > 0 ? X1 : X0, z = wallZ(x), h = wallTop(x);
    b.add(s > 0 ? quad(V(x, -0.2, z), V(x, -0.2, z + 40), V(x, h + 4, z + 40), V(x, h, z)) : quad(V(x, -0.2, z + 40), V(x, -0.2, z), V(x, h, z), V(x, h + 4, z + 40)), rock, m);
  }
  const boulder = lam("boulder", () => ({ map: rockTex(), color: "#d8d4dc" }));
  for (let i = 0; i < 60; i++) {
    const x = X0 + r() * (X1 - X0), z = wallZ(x) - 0.4 - r() * 2.2;
    if (Math.abs(x - FALLS[0][0]) < 3.6 && i % 4) continue;
    const s = 0.5 + r() * 1.6;
    b.add(new THREE.DodecahedronGeometry(s, 0).scale(1.2, 0.7, 1).rotateY(r() * 3).translate(x, s * 0.3, z), boulder, m);
  }
  // pebbles and boulders round the near bank (not where people stand)
  for (let i = 0; i < 70; i++) {
    const a = r() * TAU, o = 0.2 + r() * 0.9, x = POND.x + (POND.rx + o) * Math.cos(a), z = POND.z + (POND.rz + o) * Math.sin(a);
    if (z < 1 && Math.abs(x) < 5) continue;
    const s = 0.15 + r() * (i % 5 ? 0.25 : 0.7);
    b.add(new THREE.DodecahedronGeometry(s, 0).scale(1.3, 0.6, 1).rotateY(r() * 3).translate(x, 0.08 + s * 0.25, z), boulder, m);
  }
  // a flat ledge of rock in the pool near the fall's foot (shot 10)
  b.add(new THREE.DodecahedronGeometry(1, 0).scale(1.9, 0.3, 1.0).rotateY(0.2).translate(-2.85, 0.06, 14.6), lam("ledge", () => ({ color: "#9c8f80" })), m);
  // the couple's luggage: a travel trunk with brass corners on the near bank
  const trunk = lam("trunk", () => ({ color: "#8a4a2c" })), band = lam("trunkBand", () => ({ color: "#5a3420" })), br = brass();
  box(b, m, -3.55, 0, -3.75, -2.75, 0.48, -3.25, trunk);
  for (const x of [-3.4, -2.9]) box(b, m, x - 0.04, 0, -3.77, x + 0.04, 0.5, -3.23, band);
  box(b, m, -3.2, 0.44, -3.78, -3.1, 0.5, -3.72, br);
  b.build(root);
  // mountains: faceted cones with snow caps, far behind the wall and round the sides
  const mb = new Batch(), mr = rng(4810), mg = new THREE.Group(); mg.name = "mountains";
  const mtn = lam("mountain", () => ({ color: "#7f8fc4" })), mtn2 = lam("mountain2", () => ({ color: "#6c7fb8" })), snow = lam("snow", () => ({ color: "#f6f8fd" }));
  const peaks: [number, number, number, number][] = [[-40, 230, 210, 150], [70, 300, 260, 190], [-190, 280, 180, 150], [210, 250, 200, 160], [-110, 420, 300, 230], [160, 470, 330, 250], [10, 560, 380, 300], [-300, 160, 160, 130], [320, 180, 170, 140]];
  peaks.forEach(([x, z, h, rad], i) => {
    const seg = 7 + (i % 3);
    const g = new THREE.ConeGeometry(rad, h, seg, 1).rotateY(mr() * 3);
    mb.add(g.translate(x, h / 2 - 2, z), i % 2 ? mtn2 : mtn, m);
    const k = 0.36 + 0.06 * (i % 3), cap = new THREE.ConeGeometry(rad * k * 1.04, h * k, seg, 1).rotateY(mr() * 3);
    mb.add(cap.translate(x, h - (h * k) / 2 - 2 + 0.6, z), snow, m);
  });
  mb.build(mg, false); root.add(mg);
  // pines on the clifftop and round the meadow; meadow flowers
  const tb = new Batch();
  for (let i = 0; i < 70; i++) { const x = -62 + r() * 124, z = wallZ(x) + 3 + r() * 22; if (FALLS.some(([fx, , w]) => Math.abs(x - fx) < w + 1.5) && z < wallZ(x) + 8) continue; prop(tb, kit, i % 4 ? "tree_cone" : "tree-high-round", VALLEY[0] + x, D0 + wallTop(x) + 0.6 + (z - wallZ(x)) * 0.1, VALLEY[2] + z, 5 + r() * 5, i); }
  for (let i = 0; i < 56; i++) { const sx = i % 2 ? 1 : -1, x = sx * (16 + r() * 34), z = -26 + r() * 42; if (Math.abs(z - ROAD_Z) < 2.2) continue; prop(tb, kit, i % 5 ? "tree_cone" : "tree_default", VALLEY[0] + x, D0, VALLEY[2] + z, 5 + r() * 6, i); }
  for (let i = 0; i < 110; i++) { const x = (r() - 0.5) * 70, z = -30 + r() * 26; if (Math.abs(z - ROAD_Z) < 1.3 || (Math.abs(x) < 4.5 && z > -5)) continue; prop(tb, kit, ["grass", "grass_large", "flower_yellowA", "flower_purpleA", "flower_redA"][i % 5], VALLEY[0] + x, D0, VALLEY[2] + z, 0.22 + r() * 0.3, i); }
  tb.build(root);
};

/** a Manchester street: brick houses both sides, the brewery with its tall chimney, a church closing the far end */
const buildStreet = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(STREET);
  b.add(quadUp(STREET[0] - 200, STREET[0] + 200, STREET[2] - 100, STREET[2] + 200, 70, 70, D0 - 0.02), lam("streetCobble", () => ({ map: cobbleHD() })));
  for (const s of [-1, 1]) box(b, m, s * 4.6 - 0.9, -0.02, -14, s * 4.6 + 0.9, 0.08, 56, lam("kerb", () => ({ color: "#bfb4a0" })));
  b.build(root, false);
  const h = new Batch();
  for (let i = 0; i < 9; i++) {
    if (i < 1 || i > 3) house(h, STREET[0] - 9, STREET[2] - 8 + i * 7.4, Math.PI / 2, 7.2, 6, 7 + (i % 3) * 1.4, i % 2 ? 2 : 7);
    house(h, STREET[0] + 9, STREET[2] - 6 + i * 7.4, -Math.PI / 2, 7.2, 6, 8.4 - (i % 3) * 0.9, i % 2 ? 7 : 2);
  }
  for (let i = 0; i < 6; i++) prop(h, kit, "lantern", STREET[0] + (i % 2 ? 4.8 : -4.8), D0, STREET[2] - 2 + i * 6, 2.8, 0);
  prop(h, kit, "cart", STREET[0] + 4.0, D0, STREET[2] + 30, 1.3, 0.4);
  h.build(root);
  // the brewery: a long red-brick block, arched windows, a tall chimney, barrels by the gate
  const w = new Batch(), brk = lam("breweryBrick", () => ({ map: rep(brickTex(), 3, 2) })), dark = lam("breweryWin", () => ({ color: "#3d4a6a" })), trimB = lam("breweryTrim", () => ({ color: "#e8dcc0" }));
  box(w, m, -14, 0, -2, -6.2, 10, 24, brk, 0);
  for (let k = 0; k < 6; k++) for (const y of [2.2, 6.2]) { const z = 0 + k * 3.8; box(w, m, -6.25, y, z, -6.1, y + 2.0, z + 1.4, dark); box(w, m, -6.3, y - 0.12, z - 0.1, -6.05, y, z + 1.5, trimB); }
  box(w, m, -14.2, 10, -2.2, -6.0, 10.4, 24.2, trimB);
  w.add(new THREE.CylinderGeometry(0.9, 1.3, 22, 16).translate(-11, 11, 18), brk, m);
  w.add(new THREE.CylinderGeometry(1.05, 1.05, 0.8, 16).translate(-11, 22.2, 18), trimB, m);
  const barrel = lam("barrel", () => ({ color: "#9a6236" })), hoop = lam("hoop", () => ({ color: "#3a3f4a" }));
  for (const [x, z] of [[-5.2, 5.4], [-5.25, 6.2], [-5.2, 7.0]] as const) {
    w.add(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16).translate(x, 0.4, z), barrel, m);
    for (const y of [0.14, 0.66]) w.add(new THREE.CylinderGeometry(0.315, 0.315, 0.06, 16).translate(x, y, z), hoop, m);
  }
  w.build(root, false);
  // the church at the end of the street: nave, a tower over the door, a spire
  const c = new Batch(), stoneC = lam("church", () => ({ color: "#e6cc9c" })), slate = lam("spire", () => ({ color: "#6a7488" }));
  box(c, m, -6, 0, 60, 6, 9, 76, stoneC); box(c, m, -2.6, 0, 57.8, 2.6, 15, 62, stoneC);
  c.add(new THREE.ConeGeometry(3.4, 11, 4).rotateY(Math.PI / 4).translate(0, 20.5, 59.9), slate, m);
  c.add(new THREE.ConeGeometry(8.6, 3.6, 4).rotateY(Math.PI / 4).scale(1, 1, 1.3).translate(0, 10.8, 68), slate, m);
  const pane = lam("churchPane", () => ({ color: "#3d4a6a" })), door = lam("churchDoor", () => ({ color: "#6b4428" })), trim = lam("churchTrim", () => ({ color: "#a89a80" }));
  box(c, m, -0.9, 0, 57.7, 0.9, 2.6, 57.82, door);
  c.add(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(0, 2.6, 57.76), door, m);
  box(c, m, -1.2, 2.6, 57.66, -0.9, 3.0, 57.8, trim); box(c, m, 0.9, 2.6, 57.66, 1.2, 3.0, 57.8, trim);
  for (const s of [-1, 1]) { box(c, m, s * 1.5 - 0.35, 0, 57.6, s * 1.5 + 0.35, 3.4, 57.85, trim); }
  box(c, m, -0.7, 6.5, 57.7, 0.7, 9.3, 57.82, pane);
  c.add(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 20).rotateX(Math.PI / 2).translate(0, 12.2, 57.76), lam("clockFace", () => ({ color: "#f4ecd8" })), m);
  for (const s of [-1, 1]) for (const z of [64, 68, 72]) box(c, m, s * 6 - 0.06, 3, z, s * 6 + 0.06, 6.4, z + 1.2, pane);
  box(c, m, -2.8, 14.8, 57.6, 2.8, 15.2, 62.2, trim);
  // steps up to the door
  box(c, m, -2.4, 0, 56.6, 2.4, 0.12, 57.8, trim); box(c, m, -1.9, 0.12, 57.1, 1.9, 0.24, 57.8, trim);
  c.build(root, false);
};
const brickTex = () => ctex("brickRed", 512, 512, (g, r) => {
  g.fillStyle = "#8a4a3a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) for (let x = (y / 24) % 2 ? -32 : 0; x < 512; x += 64) {
    g.fillStyle = ["#b0584a", "#a24e40", "#bd6650", "#9a4a3e"][Math.floor(r() * 4)]; g.fillRect(x + 2, y + 2, 60, 20);
  }
  for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 512, r() * 512, 10, 4); }
});

/** the apparatus frame on the bench: two posts with pulleys, the vessel's stand, a slate on the wall */
const buildShopGear = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(SHOP), wd = wood(), br = brass();
  const copper = lam("copper", () => ({ color: "#d07a48" })), iron = lam("iron", () => ({ color: "#4a4f5a" }));
  const [vx, vy, vz] = VESSEL;
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 24).translate(vx, vy + 0.15, vz), copper, m);
  b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 24).translate(vx, vy + 0.3, vz), br, m);
  for (const y of [0.05, 0.25]) b.add(new THREE.CylinderGeometry(0.176, 0.176, 0.025, 24).translate(vx, vy + y, vz), br, m);
  // posts and pulleys at both ends of the bench
  for (const s of [-1, 1]) {
    box(b, m, s * 1.0 - 0.025, BENCH_Y, vz - 0.025, s * 1.0 + 0.025, BENCH_Y + 0.46, vz + 0.025, wd);
    b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 20).rotateX(Math.PI / 2).translate(s * 1.0, BENCH_Y + 0.42, vz - 0.04), br, m);
    b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8).rotateX(Math.PI / 2).translate(s * 1.0, BENCH_Y + 0.42, vz - 0.02), iron, m);
  }
  // the thermometer's glass tube with tick marks, standing in the lid
  const glass = lam("thermoGlass", () => ({ color: "#d8f0f4" }));
  b.add(new THREE.CylinderGeometry(0.014, 0.014, THERMO_TOP - (vy + 0.3), 12).translate(vx + 0.1, (THERMO_TOP + vy + 0.3) / 2, vz), glass, m);
  b.add(new THREE.SphereGeometry(0.016, 10, 8).translate(vx + 0.1, THERMO_TOP, vz), glass, m);
  for (let k = 0; k < 15; k++) { const y = vy + 0.33 + k * 0.02; b.add(new THREE.CylinderGeometry(0.0145, 0.0145, k % 5 ? 0.0018 : 0.0035, 12, 1, true).translate(vx + 0.1, y, vz), iron, m); }
  // a slate on the back wall with a chalk sketch of a waterfall (no words or numbers)
  b.add(new THREE.PlaneGeometry(1.1, 0.75).rotateY(Math.PI).translate(-1.6, 1.75, 2.38), lam("slate", () => ({ color: "#ffffff", map: slateTex() })), m);
  box(b, m, -2.17, 1.36, 2.33, -1.03, 2.14, 2.37, wd);
  b.build(root, false);
};
const slateTex = () => ctex("slateSketch", 512, 350, (g) => {
  g.fillStyle = "#2f3a3a"; g.fillRect(0, 0, 512, 350);
  g.strokeStyle = "rgba(240,240,230,0.85)"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(60, 60); g.lineTo(220, 60); g.lineTo(220, 300); g.stroke();
  for (const x of [232, 248, 262]) { g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 20, 120, x + 8, 300); g.stroke(); }
  g.beginPath(); g.ellipse(260, 305, 70, 14, 0, 0, TAU); g.stroke();
  // two little thermometers: top and bottom
  for (const [x, y, h] of [[330, 70, 70], [400, 220, 92]] as const) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 80); g.stroke(); g.beginPath(); g.arc(x, y + 92, 12, 0, TAU); g.stroke(); g.fillStyle = "rgba(240,120,110,0.9)"; g.fillRect(x - 3, y + 92 - h * 0.5, 6, h * 0.5); }
  g.beginPath(); g.moveTo(330, 170); g.lineTo(390, 230); g.stroke();
});

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  WU = makeWaterU();
  falls = new Falls();
  private axle: THREE.Group;
  private weights: THREE.Mesh[] = [];
  private strings: THREE.Mesh[] = [];
  private column: THREE.Mesh;
  constructor() {
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); this.group.add(m); return m;
    };
    add(polar(120, 200, POND.rx, POND.rz, 1), waterMat(this.WU, "pool", { amp: 0.035, k: 1.2, farBank: false }), VALLEY[0] + POND.x, VALLEY[1] + POND.y, VALLEY[2] + POND.z);
    this.group.add(this.falls.group);
    // the paddle axle above the lid: a spindle, a drum the strings wind on, and a cross handle that shows the turn
    const [vx, vy, vz] = VESSEL, base: V3 = [SHOP[0] + vx, SHOP[1] + vy + 0.3, SHOP[2] + vz];
    const br = brass(), wd = wood(), lead = lam("lead", () => ({ color: "#5a6070" })), cord = lam("cord", () => ({ color: "#e8dcc0" }));
    this.axle = new THREE.Group(); this.axle.position.set(...base);
    const ab = new Batch(), I = new THREE.Matrix4();
    ab.add(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8).translate(0, 0.12, 0), br, I);
    ab.add(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 16).translate(0, 0.12, 0), wd, I);
    for (const a of [0, Math.PI / 2]) ab.add(new THREE.BoxGeometry(0.3, 0.018, 0.03).rotateY(a).translate(0, 0.21, 0), br, I);
    for (const [x, z] of [[0.15, 0], [-0.15, 0], [0, 0.15], [0, -0.15]] as const) ab.add(new THREE.SphereGeometry(0.02, 8, 6).translate(x, 0.21, z), lead, I);
    ab.build(this.axle, false);
    this.group.add(this.axle);
    for (let k = 0; k < 2; k++) {
      const wgt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 16), lead); wgt.castShadow = true; wgt.receiveShadow = true;
      this.weights.push(wgt); this.group.add(wgt);
      const st = new THREE.Mesh(new THREE.BoxGeometry(1, 0.006, 0.006), cord); st.layers.set(NOINK); this.strings.push(st); this.group.add(st);
      const dn = new THREE.Mesh(new THREE.BoxGeometry(0.006, 1, 0.006), cord); dn.layers.set(NOINK); this.strings.push(dn); this.group.add(dn);
    }
    // the red column in the glass tube
    this.column = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 8).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: "#e0303a" }));
    this.column.position.set(SHOP[0] + vx + 0.1, SHOP[1] + vy + 0.3, SHOP[2] + vz - 0.008);
    this.group.add(this.column);
  }
  update(p: PropPose, t: number, cam: THREE.Camera) {
    const U = this.WU;
    U.wTime.value = t; U.wAmp.value = p.amp; U.wOil.value = 0;
    U.capR.value.set(0, 0, 0);
    this.falls.update(t, p.spray, cam);
    // apparatus
    this.axle.rotation.y = p.spin;
    const [vx, vy, vz] = VESSEL, drumY = SHOP[1] + vy + 0.42, py = SHOP[1] + BENCH_Y + 0.42;
    [-1, 1].forEach((s, i) => {

      const wy = SHOP[1] + BENCH_Y + 0.2 - p.drop * 0.75;
      const px = SHOP[0] + s * 1.0 + s * 0.075, w = this.weights[i];
      w.position.set(px, wy, SHOP[2] + vz - 0.04);
      const hz = this.strings[i * 2], vt = this.strings[i * 2 + 1];
      const x0 = SHOP[0] + vx + s * 0.045, x1 = SHOP[0] + s * 1.0;
      hz.position.set((x0 + x1) / 2, (drumY + py + 0.075) / 2, SHOP[2] + vz - 0.04); hz.scale.x = Math.abs(x1 - x0);
      hz.rotation.z = Math.atan2(py + 0.075 - drumY, x1 - x0);
      vt.position.set(px, (py + wy + 0.08) / 2, SHOP[2] + vz - 0.04); vt.scale.y = Math.max(0.01, py - wy - 0.08);
    });
    this.column.scale.y = 0.3 * p.mercury;
  }
}
