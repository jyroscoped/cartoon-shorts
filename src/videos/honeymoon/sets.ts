// The sets of "Can Oil Stop a Storm?", our own cartoon versions: Clapham Common with its pond, a London street with a
// great dome at the end, Franklin's study, the fleet on the open sea, a ship's deck, and Lord Rayleigh's bench with a
// shallow trough of water. Posed per frame (story.ts propPose): the water's waves and the calm oil slick, the ships'
// drift, the film spreading in the trough.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, Kit, Ray, setSight, house, flagTex } from "../../engine/build";
import { ctex, grassHD, rng, planksHD, cobbleHD, rep } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, PARK, STREET, STUDY, SEA, DECK, LAB, POND, SHIPS, DESK_Y, DECK_RAIL_Z, TROUGH, PropPose, V3 } from "./story";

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
const nightView = () => ctex("nightView", 1024, 612, (g, r) => {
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

/** London roofs and a pale sky through the study window */
const dayView = () => ctex("dayView", 1024, 612, (g, r) => {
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

// ---------------- a panelled room: Franklin's study (v = 1) and Rayleigh's bench room (v = 0) ----------------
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
  b.add(quad(V(1.3, 0.95, 2.47), V(-1.3, 0.95, 2.47), V(-1.3, 2.5, 2.47), V(1.3, 2.5, 2.47)), lam("view" + v, () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: v ? dayView() : nightView() })), m);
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
  b.add(boxGeo(V(-1.1, DESK_Y - 0.05, 0.15), V(1.1, DESK_Y, 0.95)), wood(), m);
  b.add(boxGeo(V(-1.08, 0, 0.15), V(1.08, DESK_Y - 0.05, 0.22)), woodD(), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.08 - 0.04, 0, 0.15), V(s * 1.08 + 0.04, DESK_Y - 0.05, 0.95)), woodD(), m);
  b.add(boxGeo(V(-0.25, 0.45, 1.25), V(0.35, 0.5, 1.75)), woodD(), m);
  if (v) {
  // a stack of books on the desk, one open
  const bk = ["#8a2e26", "#2f4a6a", "#5a6a3a", "#6b4428", "#3a3550"];
  for (let i = 0; i < 5; i++) b.add(boxGeo(V(-0.7 + (i % 2) * 0.03, DESK_Y + i * 0.06, 0.35), V(-0.35 + (i % 2) * 0.03, DESK_Y + 0.055 + i * 0.06, 0.62)), lam("book" + i, () => ({ color: bk[i] })), m);
  b.add(boxGeo(V(-0.15, DESK_Y, 0.4), V(0.35, DESK_Y + 0.02, 0.7)), lam("openBook", () => ({ color: "#f4ecd8" })), m);
  b.add(boxGeo(V(0.09, DESK_Y + 0.02, 0.4), V(0.11, DESK_Y + 0.025, 0.7)), lam("spine", () => ({ color: "#8a6a4a" })), m);
  }
  // oil lamp on the desk (glowing chimney), a wall clock, a shelf with ledgers
  const lampAt: V3 = [v ? 0.92 : -0.95, DESK_Y, v ? 0.4 : 0.4];
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 14).translate(lampAt[0], DESK_Y + 0.06, lampAt[2]), brass(), m);
  b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.2, 14).translate(lampAt[0], DESK_Y + 0.22, lampAt[2]), glow("lamp", "#ffcf80", 2.2), m);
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
          float ex = clamp((p.x - ${(PARK[0] + POND.x).toFixed(2)}) / ${POND.rx.toFixed(2)}, -1.0, 1.0);
          float farZ = ${(PARK[2] + POND.z).toFixed(2)} + ${POND.rz.toFixed(2)} * sqrt(max(0.0, 1.0 - ex * ex * 0.8));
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

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildPark(root, kit);
  buildStreet(root, kit);
  office(root, STUDY, 1);
  buildStudyGear(root);
  buildDeck(root);
  office(root, LAB, 0);
  for (const [x, y, z, w, h, flat, k] of [[-0.95, 1.02, 2.36, 1.8, 1.1, 0, 0.4], [-0.7, DESK_Y + 0.004, 0.55, 1.5, 0.8, 1, 0.55]] as const) {
    const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(Math.PI);
    const glowM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
    glowM.position.set(LAB[0] + x, LAB[1] + y, LAB[2] + z); glowM.layers.set(NOINK); root.add(glowM);
  }
  buildBench(root);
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
const sandTex = () => ctex("sandBank", 512, 512, (g, r) => {
  g.fillStyle = "#b08a5c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.fillStyle = ["#9a744a", "#c4a070", "#8a6a48", "#d4b484"][i % 4]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 1.5 + r() * 4, 1 + r() * 2.5, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512; g.fillStyle = "#d8cbb0"; g.strokeStyle = "#5a4632"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 5 + r() * 7, 4 + r() * 4, r(), 0, TAU); g.fill(); g.stroke(); }
});
const buildPark = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(PARK), r = rng(1773);
  b.add(quadUp(PARK[0] - 320, PARK[0] + 320, PARK[2] - 320, PARK[2] + 320, 130, 130, D0 - 0.03), lam("lawnP", () => ({ map: grassHD() })));
  const bankT = () => rep(sandTex(), 1, 1);
  b.add(bankGeo([[-0.12, 0.13], [0.35, 0.14], [0.95, -0.02]]), lam("bank", () => ({ map: bankT(), side: THREE.DoubleSide })), m);
  b.add(bankGeo([[-0.35, 0.02], [-0.12, 0.13]]), lam("bankWet", () => ({ map: bankT(), color: "#8c7460", side: THREE.DoubleSide })), m);
  // a gravel path outside the bank on the near side
  b.add(quadUp(PARK[0] - 60, PARK[0] + 60, PARK[2] - 8.6, PARK[2] - 7.4, 40, 1, D0 - 0.012), lam("pathP", () => ({ color: "#d3bd92" })));
  // stones and reeds on the bank (not where people stand)
  const stone = lam("pstone", () => ({ color: "#b8b2a6" })), reed = lam("reed", () => ({ color: "#6e9a3a" })), cat = lam("cattail", () => ({ color: "#7a4a2a" }));
  for (let i = 0; i < 90; i++) {
    const a = r() * TAU, o = 0.1 + r() * 0.4, x = POND.x + (POND.rx + o) * Math.cos(a), z = POND.z + (POND.rz + o) * Math.sin(a);
    if ((Math.abs(x) < 4 && (z < 0 || z > 27)) || (x > 5 && z < 2)) continue;
    if (i % 3) b.add(new THREE.SphereGeometry(0.16 + r() * 0.18, 8, 6).scale(1, 0.55, 1).translate(x, 0.12, z), stone, m);
    else for (let k = 0; k < 6; k++) { const dx = (r() - 0.5) * 0.7, dz = (r() - 0.5) * 0.7, h = 0.4 + r() * 0.5;
      b.add(new THREE.ConeGeometry(0.03, h, 5).translate(x + dx, 0.1 + h / 2, z + dz), reed, m);
      if (k < 2) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 6).translate(x + dx, 0.1 + h, z + dz), cat, m); }
  }
  // a post-and-rail fence on the far lawn
  const wd = lam("fence", () => ({ color: "#c9a878" }));
  for (let x = -30; x <= 30; x += 2.2) { box(b, m, x - 0.07, 0, 35.5, x + 0.07, 0.85, 35.65, wd); if (x < 29) { box(b, m, x, 0.62, 35.54, x + 2.2, 0.72, 35.6, wd); box(b, m, x, 0.32, 35.54, x + 2.2, 0.4, 35.6, wd); } }
  b.build(root);
  const tb = new Batch();
  // trees: a belt behind the far bank, clumps at the sides
  const kinds = ["tree_oak", "tree_default", "tree_detailed", "tree_fat"];
  for (let i = 0; i < 46; i++) { const x = -52 + (i % 23) * 4.7 + (r() - 0.5) * 3, z = 38 + Math.floor(i / 23) * 9 + (r() - 0.5) * 5; prop(tb, kit, kinds[i % 4], PARK[0] + x, D0, PARK[2] + z, 4.2 + r() * 3, i); }
  for (let i = 0; i < 40; i++) { const sx = i % 2 ? 1 : -1, x = sx * (28 + r() * 24), z = -16 + r() * 56; prop(tb, kit, kinds[(i + 1) % 4], PARK[0] + x, D0, PARK[2] + z, 4 + r() * 3.5, i); }
  for (let i = 0; i < 80; i++) { const x = (r() - 0.5) * 60, z = r() < 0.6 ? -9.5 - r() * 16 : 32 + r() * 5; if (Math.abs(x) < 3.2 || (x > 5 && z < 0)) continue; prop(tb, kit, ["grass", "grass_large", "flower_yellowA", "flower_redA", "flower_purpleA"][i % 5], PARK[0] + x, D0, PARK[2] + z, 0.22 + r() * 0.16, i); }
  // houses round the common
  for (let i = 0; i < 11; i++) house(tb, PARK[0] - 60 + i * 12, PARK[2] + 68 + (i % 3) * 3, Math.PI, 8.5, 7, 6 + (i % 3) * 1.2, i);
  for (let i = 0; i < 6; i++) { house(tb, PARK[0] - 64, PARK[2] - 20 + i * 14, Math.PI / 2, 9, 7, 7, i + 2); house(tb, PARK[0] + 64, PARK[2] - 20 + i * 14, -Math.PI / 2, 9, 7, 7, i + 5); }
  tb.build(root);
  const c = new Batch(), stoneC = lam("church", () => ({ color: "#d8cdb4" })), slate = lam("spire", () => ({ color: "#6a7488" }));
  box(c, m, 17, 0, 56, 29, 8, 64, stoneC); box(c, m, 14, 0, 57, 18, 14, 63, stoneC);
  c.add(new THREE.ConeGeometry(2.9, 10, 4).rotateY(Math.PI / 4).translate(16, 19, 60), slate, m);
  c.add(new THREE.ConeGeometry(4.8, 3.4, 4).rotateY(Math.PI / 4).scale(1.8, 1, 1.15).translate(23, 9.7, 60), slate, m);
  const pane = lam("churchPane", () => ({ color: "#3d4a6a" })), door = lam("churchDoor", () => ({ color: "#6b4428" }));
  for (const x of [19.4, 21.6, 24.4, 26.6]) { box(c, m, x - 0.45, 2.6, 55.9, x + 0.45, 5.4, 56.02, pane); c.add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16).rotateX(Math.PI / 2).translate(x, 5.4, 55.96), pane, m); }
  box(c, m, 22.3, 0, 55.9, 23.7, 2.3, 56.02, door);
  for (const y of [4.5, 9.5]) box(c, m, 15.4, y, 56.9, 16.6, y + 2.2, 57.02, pane);
  c.add(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 20).rotateX(Math.PI / 2).translate(16, 12.8, 56.96), lam("clockFace", () => ({ color: "#f4ecd8" })), m);
  for (const y of [8, 13.9]) box(c, m, y > 9 ? 13.8 : 16.8, y - 0.2, y > 9 ? 56.8 : 55.8, y > 9 ? 18.2 : 29.2, y + 0.15, y > 9 ? 63.2 : 64.2, lam("churchTrim", () => ({ color: "#a89a80" })));
  c.build(root);
};

/** a London street of tall houses running away from the lens to a great domed church */
const buildStreet = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(STREET);
  b.add(quadUp(STREET[0] - 200, STREET[0] + 200, STREET[2] - 100, STREET[2] + 200, 70, 70, D0 - 0.02), lam("streetCobble", () => ({ map: cobbleHD() })));
  for (const s of [-1, 1]) box(b, m, s * 4.6 - 0.9, -0.02, -14, s * 4.6 + 0.9, 0.08, 52, lam("kerb", () => ({ color: "#bfb4a0" })));
  b.build(root, false);
  const h = new Batch();
  for (let i = 0; i < 9; i++) {
    house(h, STREET[0] - 9, STREET[2] - 8 + i * 7.4, Math.PI / 2, 7.2, 6, 7 + (i % 3) * 1.4, i);
    house(h, STREET[0] + 9, STREET[2] - 6 + i * 7.4, -Math.PI / 2, 7.2, 6, 8.4 - (i % 3) * 0.9, i + 3);
  }
  for (const i of [0, 1, 5, 6]) house(h, STREET[0] - 36 + i * 12, STREET[2] + 82, Math.PI, 11, 7, 6 + (i % 2), i + 1);
  for (let i = 0; i < 6; i++) prop(h, kit, "lantern", STREET[0] + (i % 2 ? 4.8 : -4.8), D0, STREET[2] - 2 + i * 6, 2.8, 0);
  prop(h, kit, "cart", STREET[0] - 4.2, D0, STREET[2] + 9, 1.3, 0.4);
  prop(h, kit, "stall-red", STREET[0] + 4.4, D0, STREET[2] + 15, 2.3, -Math.PI / 2);
  h.build(root);
  const d = new Batch(), st = lam("domeStone", () => ({ color: "#e6dcc4" })), lead = lam("domeLead", () => ({ color: "#8a97ac" })), gold = lam("domeGold", () => ({ color: "#e8c45a" }));
  box(d, m, -13, 0, 90, 13, 9, 104, st);
  d.add(new THREE.CylinderGeometry(6.4, 6.8, 7, 32).translate(0, 12.4, 96), st, m);
  for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; d.add(new THREE.CylinderGeometry(0.34, 0.34, 6, 8).translate(Math.cos(a) * 7.2, 12.2, 96 + Math.sin(a) * 7.2), st, m); }
  d.add(new THREE.CylinderGeometry(7.6, 7.6, 0.7, 32).translate(0, 15.6, 96), st, m);
  d.add(new THREE.SphereGeometry(6.3, 32, 16, 0, TAU, 0, Math.PI / 2).scale(1, 1.15, 1).translate(0, 15.9, 96), lead, m);
  d.add(new THREE.CylinderGeometry(1.1, 1.3, 3.4, 12).translate(0, 24.4, 96), st, m);
  d.add(new THREE.SphereGeometry(0.9, 12, 8).translate(0, 27, 96), gold, m);
  box(d, m, -0.15, 27.6, 95.9, 0.15, 29.6, 96.1, gold); box(d, m, -0.65, 28.6, 95.9, 0.65, 28.9, 96.1, gold);
  d.build(root, false);
};

/** Franklin's gear: a glass globe machine with its wheel, jars, a kite on the wall */
const buildStudyGear = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(STUDY);
  const glass = lam("glass", () => ({ color: "#a8dcd4" })), wd = wood(), br = brass(), foil = lam("foil", () => ({ color: "#9aa2ac" }));
  box(b, m, -1.08, DESK_Y, 0.62, -0.72, DESK_Y + 0.04, 0.9, wd);
  b.add(new THREE.SphereGeometry(0.13, 20, 14).translate(-0.9, DESK_Y + 0.27, 0.76), glass, m);
  for (const s of [-1, 1]) box(b, m, -0.9 + s * 0.16 - 0.015, DESK_Y, 0.74, -0.9 + s * 0.16 + 0.015, DESK_Y + 0.28, 0.78, wd);
  b.add(new THREE.TorusGeometry(0.17, 0.018, 8, 28).rotateY(Math.PI / 2).translate(-1.11, DESK_Y + 0.28, 0.76), br, m);
  for (let k = 0; k < 3; k++) { const x = 0.48 + k * 0.17;
    b.add(new THREE.CylinderGeometry(0.065, 0.065, 0.2, 16).translate(x, DESK_Y + 0.1, 0.72), glass, m);
    b.add(new THREE.CylinderGeometry(0.067, 0.067, 0.09, 16).translate(x, DESK_Y + 0.05, 0.72), foil, m);
    b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6).translate(x, DESK_Y + 0.26, 0.72), br, m);
    b.add(new THREE.SphereGeometry(0.024, 8, 6).translate(x, DESK_Y + 0.33, 0.72), br, m); }
  // a kite on the window wall, with its string and a key
  const kite = new THREE.Shape(); kite.moveTo(0, 0.42); kite.lineTo(0.28, 0.1); kite.lineTo(0, -0.46); kite.lineTo(-0.28, 0.1); kite.closePath();
  b.add(new THREE.ShapeGeometry(kite).rotateY(Math.PI).translate(1.92, 2.45, 2.34), lam("kite", () => ({ color: "#d9483a", side: THREE.DoubleSide })), m);
  box(b, m, 1.91, 1.99, 2.32, 1.93, 2.87, 2.33, wd); box(b, m, 1.64, 2.54, 2.32, 2.2, 2.56, 2.33, wd);
  box(b, m, 1.915, 1.55, 2.33, 1.925, 1.99, 2.34, foil); box(b, m, 1.89, 1.4, 2.32, 1.95, 1.55, 2.34, br);
  b.build(root, false);
};

/** Rayleigh's bench: the long shallow trough on the desk, a brass rule, oil bottles, a balance */
const buildBench = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(LAB), tin = lam("tin", () => ({ color: "#4a515e" })), br = brass();
  const [x, y, z] = TROUGH;
  box(b, m, x - 0.52, DESK_Y, z - 0.3, x + 0.52, y - 0.015, z + 0.3, tin);
  for (const [x0, x1, z0, z1] of [[-0.55, -0.5, -0.33, 0.33], [0.5, 0.55, -0.33, 0.33], [-0.5, 0.5, -0.33, -0.28], [-0.5, 0.5, 0.28, 0.33]] as const) box(b, m, x + x0, DESK_Y, z + z0, x + x1, y + 0.035, z + z1, tin);
  box(b, m, x - 0.55, DESK_Y, z - 0.42, x + 0.55, DESK_Y + 0.012, z - 0.37, br);
  for (const [bx, c] of [[0.82, "#8a9a2a"], [0.98, "#b5862a"]] as const) {
    b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 14).translate(bx, DESK_Y + 0.11, 0.62), lam("oil" + c, () => ({ color: c })), m);
    b.add(new THREE.CylinderGeometry(0.022, 0.03, 0.09, 10).translate(bx, DESK_Y + 0.265, 0.62), br, m);
  }
  b.add(new THREE.CylinderGeometry(0.012, 0.03, 0.42, 8).translate(-0.62, DESK_Y + 0.21, 0.78), br, m);
  for (const s of [-1, 1]) for (const d of [-0.075, 0.075]) b.add(new THREE.CylinderGeometry(0.004, 0.004, 0.205, 5).rotateZ(Math.atan(d / 0.18)).translate(-0.62 + s * 0.24 + d / 2, DESK_Y + 0.32, 0.78), br, m);
  box(b, m, -0.88, DESK_Y + 0.4, 0.77, -0.36, DESK_Y + 0.42, 0.79, br);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.1, 0.08, 0.02, 16).translate(-0.62 + s * 0.24, DESK_Y + 0.22, 0.78), br, m);
  b.build(root, false);
};

/** the ship's deck: planks, the rail at the far side, the hull below, a mast with a furled sail, barrels */
const buildDeck = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(DECK), RZ = DECK_RAIL_Z;
  const deck = lam("deckPl", () => ({ map: rep(planksHD(), 2, 2) })), hull = lam("hullBrown", () => ({ color: "#7a4a2c" })), rail = lam("railW", () => ({ color: "#a8704a" })), stripe = lam("hullStripe", () => ({ color: "#d9a441" }));
  box(b, m, -6, -0.12, -9, 6, 0, RZ, deck);
  box(b, m, -6, -3.4, -9, 6, -0.12, RZ + 0.15, hull);
  box(b, m, -6.02, -1.0, RZ + 0.15, 6.02, -0.65, RZ + 0.19, stripe);
  for (let x = -5.7; x <= 5.7; x += 0.62) box(b, m, x - 0.05, 0, RZ - 0.1, x + 0.05, 0.95, RZ + 0.02, rail);
  box(b, m, -6, 0.95, RZ - 0.15, 6, 1.07, RZ + 0.08, rail);
  box(b, m, -6, 0, RZ - 0.14, 6, 0.14, RZ + 0.1, rail);
  b.add(new THREE.CylinderGeometry(0.17, 0.22, 11, 14).translate(-2.1, 5.5, 1.5), rail, m);
  b.add(new THREE.CylinderGeometry(0.07, 0.07, 6.4, 8).rotateZ(Math.PI / 2).translate(-2.1, 4.1, 1.5), rail, m);
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 5.8, 10).rotateZ(Math.PI / 2).translate(-2.1, 3.86, 1.5), lam("furled", () => ({ color: "#efe6cc" })), m);
  const barrel = lam("barrel", () => ({ color: "#9a6236" })), hoop = lam("hoop", () => ({ color: "#3a3f4a" }));
  for (const [x, z] of [[2.9, 1.5], [3.65, 1.0], [-3.6, 0.2]] as const) {
    b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16).translate(x, 0.4, z), barrel, m);
    b.add(new THREE.CylinderGeometry(0.335, 0.335, 0.3, 16, 1, true).translate(x, 0.4, z), barrel, m);
    for (const y of [0.14, 0.66]) b.add(new THREE.CylinderGeometry(0.315, 0.315, 0.06, 16).translate(x, y, z), hoop, m);
  }
  b.build(root, false);
};

/** an 18th-century square-rigger, bow toward +z, waterline at y = 0 (about 10 m long) */
const makeShip = () => {
  const g = new THREE.Group(), b = new Batch(), I = new THREE.Matrix4();
  const hull = lam("hullBrown", () => ({ color: "#7a4a2c" })), stripe = lam("hullStripe", () => ({ color: "#d9a441" })), dk = lam("railW", () => ({ color: "#a8704a" }));
  const sail = lam("sail", () => ({ color: "#f6efda", side: THREE.DoubleSide }));
  const outline = (k: number) => { const s = new THREE.Shape(); s.moveTo(-1.25 * k, -4.4); s.lineTo(1.25 * k, -4.4); s.lineTo(1.45 * k, 0); s.lineTo(1.0 * k, 3.2); s.lineTo(0, 5.6); s.lineTo(-1.0 * k, 3.2); s.lineTo(-1.45 * k, 0); s.closePath(); return s; };
  // shape (x, y) -> world (x, z = y), extruded upward from y0 to y1
  const slab = (k: number, y0: number, y1: number, mat: THREE.Material) => b.add(new THREE.ExtrudeGeometry(outline(k), { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0), mat, I);
  slab(0.72, -0.3, 0.35, hull); slab(0.92, 0.35, 0.95, hull); slab(1.0, 0.95, 1.2, stripe); slab(1.04, 1.2, 1.5, hull);
  box(b, I, -1.25, 1.5, -4.4, 1.25, 2.4, -2.7, hull); box(b, I, -1.3, 2.4, -4.45, 1.3, 2.55, -2.65, stripe);
  for (let k = -1; k <= 1; k++) box(b, I, k * 0.65 - 0.2, 1.75, -4.45, k * 0.65 + 0.2, 2.15, -4.4, lam("stern", () => ({ color: "#ffd98a" })));
  b.add(new THREE.CylinderGeometry(0.05, 0.08, 3.4, 8).rotateX(Math.PI / 2 - 0.35).translate(0, 2.0, 6.4), dk, I);
  for (const [z, h] of [[2.9, 6.4], [0, 8.2], [-2.8, 5.6]] as const) {
    b.add(new THREE.CylinderGeometry(0.08, 0.12, h, 8).translate(0, 1.4 + h / 2, z), dk, I);
    const tiers: [number, number, number][] = [[1.4 + h * 0.36, h * 0.34, 3.8], [1.4 + h * 0.72, h * 0.28, 2.9]];
    for (const [yc, sh, sw] of tiers) {
      const pl = new THREE.PlaneGeometry(sw, sh, 10, 6), p = pl.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) / sw, v = p.getY(i) / sh; p.setZ(i, 0.75 * (1 - 4 * u * u) * (1 - 2 * v * v)); }
      pl.computeVertexNormals();
      b.add(pl.translate(0, yc, z + 0.12), sail, I);
      b.add(new THREE.CylinderGeometry(0.05, 0.05, sw + 0.3, 6).rotateZ(Math.PI / 2).translate(0, yc + sh / 2, z + 0.12), dk, I);
    }
  }
  b.add(quad(V(0, 9.75, 0), V(1.2, 9.75, -0.3), V(1.2, 10.45, -0.3), V(0, 10.45, 0)), lam("ensign", () => ({ map: flagTex(), side: THREE.DoubleSide })), I);
  b.build(g, false);
  return g;
};

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  WU = makeWaterU();
  private ships: THREE.Group[] = [];
  private troughU = { uR: { value: 0 }, uT: { value: 0 } };
  constructor() {
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; m.frustumCulled = false; m.layers.set(NOINK); this.group.add(m); return m;
    };
    add(polar(150, 240, POND.rx, POND.rz, 1), waterMat(this.WU, "pond", { amp: 0.045, k: 1.0, farBank: true }), PARK[0] + POND.x, PARK[1] + POND.y, PARK[2] + POND.z);
    const sea = waterMat(this.WU, "sea", { amp: 0.16, k: 0.55, farBank: false });
    add(polar(150, 200, 900, 900, 1.9), sea, SEA[0], SEA[1], SEA[2]);
    add(polar(120, 160, 700, 700, 1.9), sea, DECK[0], DECK[1] - 3.0, DECK[2]);
    for (const s of SHIPS) { const g = makeShip(); g.position.set(SEA[0] + s[0], SEA[1], SEA[2] + s[2]); this.ships.push(g); this.group.add(g); }
    for (const [x, z, yaw, k] of [[-9, 26, 0.5, 1], [13, 40, -0.7, 1.1], [30, 90, 1.2, 1]] as const) { const g = makeShip(); g.position.set(DECK[0] + x, DECK[1] - 3, DECK[2] + z); g.rotation.y = yaw; g.scale.setScalar(k); this.group.add(g); }
    // the film spreading over the water in Rayleigh's trough
    const tm = new THREE.ShaderMaterial({ uniforms: this.troughU, vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uR, uT; varying vec2 vU; void main(){ vec2 p = (vU - 0.5) * vec2(1.0, 0.56);
        float d = length(p) - uR * 0.62 - 0.008 * sin(atan(p.y, p.x) * 7.0 + uT * 2.0);
        vec3 water = mix(vec3(0.05, 0.19, 0.27), vec3(0.16, 0.4, 0.5), smoothstep(-0.3, 0.3, p.y));
        water += 0.12 * smoothstep(0.8, 1.0, sin(p.x * 60.0 + p.y * 90.0 + uT * 5.0)) * step(0.0, d);
        vec3 film = mix(vec3(0.86, 0.7, 0.3), 0.55 + 0.4 * cos(6.2831 * (length(p) * 5.0 + 0.22 * sin(p.x * 23.0 + uT) * sin(p.y * 31.0) - uT * 0.3 + vec3(0.0, 0.33, 0.67))), 0.35);
        film = mix(water, film, 0.7);
        vec3 c = uR > 0.005 ? mix(film, water, smoothstep(-0.004, 0.004, d)) : water;
        c = mix(c, vec3(1.0, 0.95, 0.8), uR > 0.005 ? exp(-pow(d / 0.006, 2.0)) : 0.0);
        gl_FragColor = vec4(c, 1.0); }` });
    add(new THREE.PlaneGeometry(1.0, 0.56).rotateX(-Math.PI / 2), tm, LAB[0] + TROUGH[0], LAB[1] + TROUGH[1], LAB[2] + TROUGH[2]).receiveShadow = false;
  }
  update(p: PropPose, t: number, _cam: THREE.Vector3) {
    const U = this.WU;
    U.wTime.value = t; U.wAmp.value = p.amp; U.wOil.value = p.oil;
    const r = [0, 0, 0];
    for (let i = 0; i < 3; i++) { const c = p.calm[i]; if (c) { U.capA.value[i].set(c[0], c[1], c[2], c[3]); r[i] = c[4]; } }
    U.capR.value.set(r[0], r[1], r[2]);
    this.ships.forEach((g, i) => { g.position.z = SEA[2] + SHIPS[i][2] + p.shipZ; g.position.y = SEA[1] + 0.12 * Math.sin(t * 1.7 + i * 2.1); g.rotation.z = 0.025 * Math.sin(t * 1.3 + i); });
    this.troughU.uR.value = p.trough * 0.7; this.troughU.uT.value = t;
  }
}
