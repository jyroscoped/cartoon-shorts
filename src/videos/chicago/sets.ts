// The sets of "The Guests Never Noticed", our own cartoon versions of 1860 Chicago: a flat town of brick blocks and
// false-fronted timber stores on muddy streets (wheel ruts, hoof prints, straw, standing puddles, raised plank walks),
// Lake Michigan lapping just below the street ends, the sewer stretch of Lake Street (pipes laid on the surface, then
// buried under a dirt fill), the hotel's street, its dining room, and the railway by the lake with a sleeping car and
// its engine (the golden finale). The lifted row of shops and the hotel are lift.ts. Posed per frame (story.ts
// propPose): the pipes, the dirt fill, the lake's ripples, the dining-room window view.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, facadeHD, roofHD } from "../../engine/paint";
import { LFB } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, TOWN, SHORE_X, ROW_X0, ROW_X1, ROW_Z, SEWER_X0, SEWER_X1, FILL_H, HOTEL, HOTEL_W, ROOM, RAIL, CART, SUNK_HOUSE_X, PropPose, V3 } from "./story";
import { Lifts, timberTex } from "./lift";

const TAU = Math.PI * 2;
// ---------------- noise ----------------
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);
const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();

// ---------------- textures ----------------
/** street mud, near white (the ground's vertex colour carries the hue): 1024 px = 4 m. Clods with lit tops and
 *  shaded undersides, wheel-track scuffs, hoof prints, boot prints, straw, pebbles. Drawn wrapped so it tiles. */
const mudTex = () => ctex("mud", 1024, 1024, (g, r) => {
  g.fillStyle = "#e8dccb"; g.fillRect(0, 0, 1024, 1024);
  const wrap = (f: (ox: number, oy: number) => void) => { for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) f(ox, oy); };
  for (let i = 0; i < 40; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 220, c = r() < 0.5 ? "255,248,235" : "190,170,150";
    wrap((ox, oy) => { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad); gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); });
  }
  // clods: lit top lip + shaded bottom
  for (let i = 0; i < 520; i++) {
    const x = r() * 1024, y = r() * 1024, rx = 6 + r() * 22, ry = rx * (0.35 + r() * 0.3);
    wrap((ox, oy) => {
      g.fillStyle = "rgba(110,85,70,0.28)"; g.beginPath(); g.ellipse(x + ox, y + oy + ry * 0.5, rx, ry, 0, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,248,235,0.4)"; g.beginPath(); g.ellipse(x + ox, y + oy - ry * 0.2, rx * 0.8, ry * 0.6, 0, 0, TAU); g.fill();
    });
  }
  // scuffs and long smears (wheels dragged through)
  for (let i = 0; i < 46; i++) {
    const x = r() * 1024, y = r() * 1024, len = 80 + r() * 260, a = (r() - 0.5) * 0.5;
    wrap((ox, oy) => { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.fillStyle = "rgba(120,95,80,0.22)"; g.fillRect(-len / 2, -4, len, 8); g.fillStyle = "rgba(255,245,230,0.25)"; g.fillRect(-len / 2, -7, len, 3); g.restore(); });
  }
  // hoof prints (horseshoe arcs) and boot prints
  for (let i = 0; i < 22; i++) {
    const x = r() * 1024, y = r() * 1024, a = r() * TAU, boot = r() < 0.5;
    wrap((ox, oy) => {
      g.save(); g.translate(x + ox, y + oy); g.rotate(a);
      if (boot) { g.fillStyle = "rgba(100,78,64,0.34)"; g.beginPath(); g.ellipse(0, -8, 7, 11, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 12, 6, 6, 0, 0, TAU); g.fill(); }
      else { g.strokeStyle = "rgba(100,78,64,0.2)"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 11, 0.4, Math.PI * 2 - 0.4); g.stroke(); }
      g.restore();
    });
  }
  // straw and pebbles
  for (let i = 0; i < 260; i++) {
    const x = r() * 1024, y = r() * 1024, a = r() * TAU, l = 8 + r() * 18;
    g.strokeStyle = r() < 0.5 ? "rgba(250,225,150,0.75)" : "rgba(210,180,110,0.7)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = ["rgba(255,255,255,0.45)", "rgba(120,100,90,0.4)", "rgba(80,60,55,0.3)"][i % 3]; g.beginPath(); g.arc(r() * 1024, r() * 1024, 1 + r() * 2.5, 0, TAU); g.fill(); }
});
/** mud: the clod map sampled twice (rotated, 3.7x larger) so its repeat never lines up, times the vertex colour */
const mudMat = (key: string) => {
  const m = lam(key, () => ({ map: mudTex(), vertexColors: true }));
  if (!(m as unknown as { _mud?: boolean })._mud) {
    (m as unknown as { _mud?: boolean })._mud = true;
    const prev = m.onBeforeCompile.bind(m);
    m.onBeforeCompile = (sh, rr) => {
      prev(sh, rr);
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
        vec3 mA = texture2D( map, vMapUv ).rgb;
        vec2 mq = mat2( 0.8, -0.6, 0.6, 0.8 ) * vMapUv * 0.27 + vec2( 0.31, 0.67 );
        vec3 mB = texture2D( map, mq ).rgb;
        diffuseColor.rgb *= mA * ( 0.74 + 0.3 * mB.g );`);
    };
    m.customProgramCacheKey = () => "mud2";
  }
  return m;
};
/** puddle: sky-grey water with a pale rim and a few ripple arcs (alpha) */
const puddleTex = () => ctex("puddle", 256, 256, (g, r) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, rr = 100 + 22 * Math.sin(a * 3 + 1) + 14 * Math.sin(a * 5 + 2); pts.push([128 + rr * Math.cos(a), 128 + rr * 0.8 * Math.sin(a)]); }
  const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  path(); g.fillStyle = "rgba(96,74,60,0.75)"; g.fill();
  g.save(); g.translate(128, 128); g.scale(0.88, 0.88); g.translate(-128, -128); path(); g.restore();
  const gr = g.createLinearGradient(0, 30, 0, 230); gr.addColorStop(0, "#a8bcd2"); gr.addColorStop(1, "#6f84a2");
  g.fillStyle = gr; g.fill();
  g.strokeStyle = "rgba(240,248,255,0.7)"; g.lineWidth = 3;
  for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(90 + r() * 80, 100 + r() * 60, 18 + r() * 20, 5 + r() * 4, 0, 0.2, 2.6); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(70, 96, 110, 4);
});
/** clapboard: boards 0.18 m with shadow lips, each board's own tone, paint wear (1024 = 4 m) */
const clapTex = (key: string, base: string) => ctex("clap" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 46) {
    g.fillStyle = jit(r, base, 0.06, 3, 0.1); g.fillRect(0, y, 1024, 46);
    g.fillStyle = "rgba(40,30,30,0.3)"; g.fillRect(0, y + 40, 1024, 6);
    g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(0, y, 1024, 3);
    for (let k = 0; k < 6; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(80,60,50,0.1)"; g.fillRect(r() * 1024, y + 4 + r() * 30, 40 + r() * 160, 3 + r() * 5); }
    if (r() < 0.5) { g.fillStyle = "rgba(40,30,30,0.35)"; g.fillRect(r() * 1024, y, 3, 40); }
  }
});
/** a false-fronted timber store: clapboard front with a tall parapet, two windows up, a shop window and door below */
const falseFrontTex = (key: string, base: string, trimC: string, wm: number, hm: number) => {
  const PX = Math.min(96, 2048 / Math.max(wm, hm)), W = Math.round(wm * PX), H = Math.round(hm * PX), m = (v: number) => v * PX;
  return ctex("ff" + key, W, H, (g, r) => {
    g.drawImage(clapTex(key, base).image as HTMLCanvasElement, 0, 0, 1024, 1024, 0, 0, m(4), m(4));
    for (let x = 0; x < W; x += m(4)) for (let y = 0; y < H; y += m(4)) g.drawImage(clapTex(key, base).image as HTMLCanvasElement, 0, 0, 1024, 1024, x, y, m(4), m(4));
    g.fillStyle = trimC; g.fillRect(0, 0, W, m(0.35)); g.fillRect(0, 0, m(0.25), H); g.fillRect(W - m(0.25), 0, m(0.25), H);
    g.fillRect(0, H - m(3.4), W, m(0.22));
    // a blank sign board (no words): a painted panel with a pictogram stripe
    g.fillStyle = jit(r, "#2f4a5a", 0.2, 40); g.fillRect(m(0.6), m(0.6), W - m(1.2), m(0.8));
    g.fillStyle = "#e8cf86"; for (let x = m(1.0); x < W - m(1.0); x += m(0.7)) { g.beginPath(); g.arc(x, m(1.0), m(0.1), 0, TAU); g.fill(); }
    const n = Math.max(1, Math.floor(wm / 2.4));
    for (let i = 0; i < n; i++) {
      const cx = ((i + 0.5) * W) / n, top = H - m(3.4) - m(2.2);
      if (top < m(1.6)) continue;
      g.fillStyle = trimC; g.fillRect(cx - m(0.55), top - m(0.12), m(1.1), m(1.75));
      const gl = g.createLinearGradient(0, top, 0, top + m(1.5)); gl.addColorStop(0, "#5c6a8a"); gl.addColorStop(1, "#2c3352");
      g.fillStyle = gl; g.fillRect(cx - m(0.45), top, m(0.9), m(1.5));
      g.fillStyle = trimC; g.fillRect(cx - m(0.02), top, m(0.04), m(1.5)); g.fillRect(cx - m(0.45), top + m(0.72), m(0.9), m(0.04));
    }
    // ground floor: shop window + door
    const gw = W - m(2.4);
    g.fillStyle = "#2b1d18"; g.fillRect(m(0.4), H - m(3.0), gw, m(2.1));
    const gl = g.createLinearGradient(0, H - m(3.0), 0, H - m(0.9)); gl.addColorStop(0, "#706c80"); gl.addColorStop(1, "#383244");
    g.fillStyle = gl; g.fillRect(m(0.5), H - m(2.9), gw - m(0.2), m(1.9));
    for (let k = 0; k < 6; k++) { g.fillStyle = jit(r, ["#c0453a", "#d9a441", "#3f8a5a", "#2f6aa0"][k % 4], 0.2); g.fillRect(m(0.7) + k * (gw - m(0.6)) / 6, H - m(1.55), (gw - m(1.2)) / 7, m(0.4)); }
    g.fillStyle = jit(r, "#5a3220", 0.1); g.fillRect(W - m(1.7), H - m(2.4), m(1.0), m(2.4));
    g.fillStyle = "#5c6a88"; g.fillRect(W - m(1.55), H - m(2.25), m(0.7), m(0.8));
  });
};
const brickSideTex = () => ctex("brickSide", 1024, 1024, (g, r) => {
  g.fillStyle = "#d9c3a2"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0, row = 0; y < 1024; y += 16, row++) for (let x = -(row % 2) * 24; x < 1024; x += 48) { g.fillStyle = jit(r, ["#b8553a", "#a84a34", "#c4623f", "#9c4630"][Math.floor(r() * 4)], 0.08); g.fillRect(x + 1, y + 1, 46, 14); }
});

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
export const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const timber = () => lam("timberRough", () => ({ map: timberTex(), color: "#ffffff" }));
const iron = () => lam("railIron", () => ({ color: "#4a4e5a" }));
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
};
const barrel = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.26 * s, 0.82 * s, 14).translate(x, y + 0.41 * s, z), lam("barrel", () => ({ map: rep(timberTex(), 1, 0.5), color: "#c08a5a" })), m);
  for (const yy of [0.16, 0.66]) b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.05 * s, 14).translate(x, y + yy * s, z), iron(), m);
};
const crate = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 0.6, yaw = 0) =>
  b.add(new THREE.BoxGeometry(s, s, s).rotateY(yaw).translate(x, y + s / 2, z), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" })), m);

// ---------------- the town ground ----------------
/** ground height (m above D0): flat streets a hair below the plank walks, the lake shore falling under the water */
export const hgt = (x: number, z: number) => {
  let h = 0.03 * (fbm(x * 0.3, z * 0.3) - 0.5);
  const street = 1 - sstep(5.2, 6.5, Math.abs(z));
  h -= 0.06 * street;
  if (x > SHORE_X - 8) h = h * (1 - sstep(SHORE_X - 8, SHORE_X + 1, x)) - 0.75 * sstep(SHORE_X - 2, SHORE_X + 6, x);
  return h;
};
const mudCol = (x: number, z: number, out: THREE.Color, wetK = 1) => {
  const n = fbm(x * 0.06 + 11, z * 0.06 - 7), n2 = vnoise(x * 0.45, z * 0.45);
  out.set("#8c7058");
  out.offsetHSL(0.015 * (n - 0.5), 0.12 * (n2 - 0.5), 0.12 * (n - 0.5) + 0.03 * (n2 - 0.5));
  // wheel ruts: dark wet bands where the carts run
  const az = Math.abs(z);
  const rut = Math.max(Math.exp(-(((az - 1.5) / 0.22) ** 2)), Math.exp(-(((az - 3.3) / 0.25) ** 2))) * (0.6 + 0.4 * vnoise(x * 0.2, z));
  out.lerp(new THREE.Color("#5e4636"), rut * 0.65 * wetK);
  // wet low patches (around the puddles) and dry crust toward the plank walks
  const wet = sstep(0.55, 0.75, fbm(x * 0.09 - 3, z * 0.09 + 5)) * (1 - sstep(4.5, 6.5, az));
  out.lerp(new THREE.Color("#5a4436"), wet * 0.55 * wetK);
  out.lerp(new THREE.Color("#a68d70"), sstep(4.6, 6.2, az) * 0.45);
  // grass and weeds off the street, in the yards
  if (az > 9) out.lerp(new THREE.Color(vnoise(x * 0.2, z * 0.2) > 0.5 ? "#8a9a5a" : "#9a8a5e"), sstep(9, 14, az) * 0.6 * (0.5 + 0.5 * n));
  // the shore: dark wet sand into the water
  if (x > SHORE_X - 10) out.lerp(new THREE.Color("#7a6a58"), sstep(SHORE_X - 10, SHORE_X, x));
  return out;
};
/** a ground grid, fine near the street line z = zc and coarse away, coloured per vertex */
const ground = (root: THREE.Object3D, name: string, x0: number, x1: number, z0: number, z1: number, zc: number, nx: number, nz: number, h: (x: number, z: number) => number, col: (x: number, z: number, c: THREE.Color) => THREE.Color) => {
  const xs: number[] = [], zs: number[] = [];
  for (let i = 0; i <= nx; i++) xs.push(x0 + ((x1 - x0) * i) / nx);
  for (let j = 0; j <= nz; j++) { const u = (j / nz) * 2 - 1, s = Math.sign(u) * Math.pow(Math.abs(u), 1.7); zs.push(zc + (s < 0 ? -s * (z0 - zc) : s * (z1 - zc))); }
  const NX = xs.length, NZ = zs.length, pos = new Float32Array(NX * NZ * 3), cl = new Float32Array(NX * NZ * 3), uv = new Float32Array(NX * NZ * 2);
  const c = new THREE.Color();
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = xs[i], z = zs[j], k = j * NX + i;
    pos.set([x, D0 - 0.02 + h(x, z), z], k * 3);
    col(x, z, c); cl.set([c.r, c.g, c.b], k * 3);
    uv.set([x / 4, z / 4], k * 2);
  }
  const idx: number[] = [];
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, d = a + NX, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(cl, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mudMat("mudGround"));
  m.receiveShadow = true; m.castShadow = false; m.name = name;
  root.add(m);
};
/** puddles (flat, unlit-ish sky reflections) scattered over the streets */
const puddles = (root: THREE.Object3D, spots: [number, number, number, number][]) => {
  const mat = new THREE.MeshBasicMaterial({ map: puddleTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const [x, z, s, a] of spots) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s * 1.6, s).rotateX(-Math.PI / 2).rotateY(a), mat);
    m.position.set(x, D0 + hgt(x, z) - 0.005, z); m.layers.set(NOINK); m.renderOrder = 0.2; root.add(m);
  }
};

// ---------------- buildings ----------------
const WALLS = ["#d9c2a0", "#c9a77e", "#b8c0b0", "#d8b88c", "#c49a7a", "#e2d0b0", "#a8b4b8", "#d4a878"];
/** a brick commercial block, flat roof behind a cornice (front facing +z locally) */
const block = (b: Batch, x: number, zf: number, face: 1 | -1, w: number, d: number, h: number, seed: number, y = D0) => {
  const z0 = face > 0 ? zf - d : zf, z1 = face > 0 ? zf : zf + d;
  if (inTheWay(x - w / 2, x + w / 2, y, y + h + 1, z0, z1)) return;
  const m = new THREE.Matrix4().makeRotationY(face > 0 ? 0 : Math.PI).setPosition(x, y, zf);
  const key = `blk${seed % 5}_${w}_${h}`;
  const front = lam(key, () => ({ map: facadeHD(key, w, h, { wall: "#b5543c", shutter: ["#2f4a3a", "#3b3f52", "#5a2f2a", "#2f5f6a", "#4a3a2a"][seed % 5], brick: true, door: true }) }));
  const side = lam("brickSide", () => ({ map: rep(brickSideTex(), 1, 1) }));
  const hw = w / 2;
  b.add(quad(V(-hw, 0, 0), V(hw, 0, 0), V(hw, h, 0), V(-hw, h, 0)), front, m);
  b.add(quad(V(-hw, 0, -d), V(-hw, 0, 0), V(-hw, h, 0), V(-hw, h, -d), d / 4, h / 4), side, m);
  b.add(quad(V(hw, 0, 0), V(hw, 0, -d), V(hw, h, -d), V(hw, h, 0), d / 4, h / 4), side, m);
  b.add(quad(V(hw, 0, -d), V(-hw, 0, -d), V(-hw, h, -d), V(hw, h, -d), w / 4, h / 4), side, m);
  b.add(quad(V(-hw, h, 0), V(hw, h, 0), V(hw, h, -d), V(-hw, h, -d)), lam("tarRoof", () => ({ color: "#5a5058" })), m);
  const trim = lam("blkTrim" + (seed % 3), () => ({ color: ["#e8dcc2", "#d9c9a4", "#efe4cc"][seed % 3] }));
  b.add(boxGeo(V(-hw - 0.2, h - 0.5, -0.1), V(hw + 0.2, h - 0.15, 0.4)), trim, m);
  b.add(boxGeo(V(-hw - 0.1, h - 0.15, -0.15), V(hw + 0.1, h + 0.45, 0.2)), side, m);
  b.add(boxGeo(V(-hw, 2.9, 0), V(hw, 3.1, 0.25)), trim, m);
  b.add(boxGeo(V(hw * 0.4 - 0.4, h, -d * 0.4), V(hw * 0.4 + 0.4, h + 1.6, -d * 0.4 + 0.8)), side, m);
};
/** a timber store with a false front (parapet hiding its gable) */
const store = (b: Batch, x: number, zf: number, face: 1 | -1, w: number, d: number, h: number, seed: number, y = D0) => {
  const z0 = face > 0 ? zf - d : zf, z1 = face > 0 ? zf : zf + d;
  if (inTheWay(x - w / 2, x + w / 2, y, y + h + 1.5, z0, z1)) return;
  const m = new THREE.Matrix4().makeRotationY(face > 0 ? 0 : Math.PI).setPosition(x, y, zf);
  const base = WALLS[seed % WALLS.length], trimC = ["#f2ead8", "#3a4a5a", "#6a3a2a", "#e8dcc2"][seed % 4];
  const key = `st${seed % 8}_${w}_${h}`;
  const front = lam(key, () => ({ map: falseFrontTex(key, base, trimC, w, h + 1.4) }));
  const side = lam("clapS" + (seed % 8), () => ({ map: rep(clapTex("s" + (seed % 8), base), 1, 1) }));
  const hw = w / 2, rh = 1.4;
  b.add(quad(V(-hw, 0, 0), V(hw, 0, 0), V(hw, h + 1.4, 0), V(-hw, h + 1.4, 0)), front, m);
  b.add(quad(V(-hw, 0, -d), V(-hw, 0, 0), V(-hw, h, 0), V(-hw, h, -d), d / 4, h / 4), side, m);
  b.add(quad(V(hw, 0, 0), V(hw, 0, -d), V(hw, h, -d), V(hw, h, 0), d / 4, h / 4), side, m);
  b.add(quad(V(hw, 0, -d), V(-hw, 0, -d), V(-hw, h, -d), V(hw, h, -d), w / 4, h / 4), side, m);
  b.add(tri(V(-hw, h, -d), V(-hw, h, 0), V(-hw, h + rh, -d / 2)), side, m);
  b.add(tri(V(hw, h, 0), V(hw, h, -d), V(hw, h + rh, -d / 2)), side, m);
  const rm = lam("roofS" + (seed % 3), () => ({ map: roofHD(["#6a5a5a", "#7a6a5e", "#5a5a66"][seed % 3], true), side: THREE.DoubleSide }));
  b.add(quad(V(-hw - 0.2, h - 0.1, 0.2), V(hw + 0.2, h - 0.1, 0.2), V(hw + 0.2, h + rh, -d / 2), V(-hw - 0.2, h + rh, -d / 2), w / 4, 1), rm, m);
  b.add(quad(V(hw + 0.2, h - 0.1, -d - 0.2), V(-hw - 0.2, h - 0.1, -d - 0.2), V(-hw - 0.2, h + rh, -d / 2), V(hw + 0.2, h + rh, -d / 2), w / 4, 1), rm, m);
  b.add(boxGeo(V(-hw - 0.15, h + 1.25, -0.1), V(hw + 0.15, h + 1.55, 0.3)), lam("ffTrim" + (seed % 4), () => ({ color: trimC })), m);
  // a porch roof over the plank walk on posts
  if (seed % 3 !== 1) {
    const pr = lam("porch" + (seed % 2), () => ({ map: rep(planksHD(), 0.5, 0.3), color: seed % 2 ? "#a88a6a" : "#8a7a6a", side: THREE.DoubleSide }));
    b.add(quad(V(-hw, 3.0, 1.9), V(hw, 3.0, 1.9), V(hw, 3.35, 0), V(-hw, 3.35, 0), w / 3, 1), pr, m);
    for (const px of [-hw + 0.2, hw - 0.2]) b.add(new THREE.CylinderGeometry(0.07, 0.08, 3.0, 8).translate(px, 1.5, 1.8), woodD(), m);
  }
};
/** a raised plank walk along the house fronts (x0..x1 at z from za to zb) */
const walk = (b: Batch, x0: number, x1: number, za: number, zb: number, r: () => number) => {
  if (inTheWay(x0, x1, D0, D0 + 0.4, Math.min(za, zb), Math.max(za, zb), true)) return;
  const z0 = Math.min(za, zb), z1 = Math.max(za, zb);
  for (let x = x0; x < x1; x += 0.28) {
    const h = 0.26 + 0.03 * (r() - 0.5);
    b.add(boxGeo(V(x, D0 + h - 0.05, z0), V(x + 0.26, D0 + h, z1)), r() < 0.5 ? wood() : woodD());
  }
  for (let x = x0; x < x1; x += 2.4) for (const z of [z0 + 0.2, z1 - 0.2]) b.add(boxGeo(V(x, D0 - 0.05, z - 0.1), V(x + 0.2, D0 + 0.21, z + 0.1)), timber());
};
/** one side of a street: a run of stores, blocks and houses with their fronts on zf */
const streetSide = (b: Batch, kit: Kit, x0: number, x1: number, zf: number, face: 1 | -1, r: () => number, skip: (a: number, c: number) => boolean = () => false) => {
  let x = x0;
  while (x < x1) {
    const kind = r(), w = kind < 0.35 ? 10 + Math.floor(r() * 3) * 2 : kind < 0.75 ? 7 + Math.floor(r() * 3) : 8;
    const cx = x + w / 2;
    if (!skip(x, x + w)) {
      const seed = Math.floor(r() * 1000);
      if (kind < 0.35) block(b, cx, zf, face, w, 14, 9 + Math.floor(r() * 3) * 2.8, seed);
      else if (kind < 0.75) store(b, cx, zf, face, w, 12, 5.2 + r() * 2.2, seed);
      else house(b, cx, zf - face * 4.5, face > 0 ? 0 : Math.PI, 8, 9, 6.2 + r() * 2, seed % 8);
    }
    x += w + (r() < 0.2 ? 1.5 + r() * 3 : 0.2);
  }
};

// ---------------- the town ----------------
const buildTown = (root: THREE.Object3D, kit: Kit) => {
  ground(root, "town", -520, SHORE_X + 14, -160, 260, 0, 330, 120, hgt, (x, z, c) => mudCol(x, z, c));
  const b = new Batch(), r = rng(1860);
  // Lake Street: the north side (fronts at z = -8) with the lifted row in the middle (lift.ts), the south side at z = 8
  const nearRow = (a: number, c: number) => c > ROW_X0 - 1 && a < ROW_X1 + 1;
  const sunk = (a: number, c: number) => c > SUNK_HOUSE_X - 5 && a < SUNK_HOUSE_X + 5;
  streetSide(b, kit, -300, SHORE_X - 14, -8, 1, r, (a, c) => nearRow(a, c) || sunk(a, c));
  streetSide(b, kit, -300, SHORE_X - 14, 8, -1, r);
  // the house whose door ends up below the new street
  house(b, SUNK_HOUSE_X, -8 - 4.5, 0, 8, 9, 6.4, 3);
  // the cross streets' corners and the parallel streets behind (fronts at z = -44 / 44, backs to Lake Street)
  streetSide(b, kit, -300, SHORE_X - 20, -44, -1, r);
  streetSide(b, kit, -300, SHORE_X - 20, 44, 1, r);
  streetSide(b, kit, -300, SHORE_X - 20, -60, 1, r);
  streetSide(b, kit, -300, SHORE_X - 20, 60, -1, r);
  // plank walks along both fronts (none in front of the lifted row: the jack men work there)
  walk(b, -300, ROW_X0 - 1, -8, -6.2, r); walk(b, ROW_X1 + 1, SHORE_X - 14, -8, -6.2, r); walk(b, -300, SHORE_X - 14, 6.2, 8, r);
  // hitching posts, barrels, crates, lamp posts along the walks
  const I = new THREE.Matrix4();
  for (let x = -280; x < SHORE_X - 16; x += 7 + r() * 9) {
    const side = r() < 0.5 ? -1 : 1, z = side * 5.9;
    if (side < 0 && x > ROW_X0 - 2 && x < ROW_X1 + 2) continue;
    if (x > SEWER_X0 - 2 && x < SEWER_X1 + 2) continue;
    if (inTheWay(x - 0.8, x + 0.8, D0, D0 + 1.5, z - 0.8, z + 0.8, true)) continue;
    const k = r();
    if (k < 0.3) barrel(b, I, x, z - side * 0.3, D0);
    else if (k < 0.5) { crate(b, I, x, z, D0, 0.6, r()); crate(b, I, x + 0.2, z, D0 + 0.6, 0.45, r()); }
    else if (k < 0.75) { b.add(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 8).translate(x, D0 + 0.55, z), woodD()); b.add(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 8).translate(x + 1.6, D0 + 0.55, z), woodD()); b.add(boxGeo(V(x, D0 + 0.95, z - 0.05), V(x + 1.6, D0 + 1.05, z + 0.05)), woodD()); }
    else lampPost(b, x, z);
  }
  // trees in the yards behind
  const trees = ["tree_oak", "tree_default", "tree_fat", "tree-high-round"];
  for (let i = 0; i < 70; i++) { const x = -300 + r() * 420, z = (r() < 0.5 ? -1 : 1) * (24 + r() * 14); prop(b, kit, trees[i % 4], x, D0, z, 7 + r() * 4, r() * 6); }
  for (let i = 0; i < 50; i++) { const x = -300 + r() * 420, z = (r() < 0.5 ? -1 : 1) * (76 + r() * 60); prop(b, kit, trees[i % 4], x, D0, z, 7 + r() * 5, r() * 6); }
  // the shore: a timber pier, posts, a moored boat
  for (let x = SHORE_X - 4; x < SHORE_X + 24; x += 0.3) b.add(boxGeo(V(x, D0 + 0.1, 8.5), V(x + 0.28, D0 + 0.18, 11.5)), r() < 0.5 ? wood() : woodD());
  for (let x = SHORE_X - 3; x < SHORE_X + 24; x += 3) for (const z of [8.6, 11.4]) b.add(new THREE.CylinderGeometry(0.12, 0.14, 1.8, 8).translate(x, D0 - 0.6, z), timber());
  b.add(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2).scale(3.2, 0.7, 1.1).rotateX(Math.PI).translate(SHORE_X + 14, D0 - 0.05, 13.4), lam("boatHull", () => ({ color: "#3f6a8a" })));
  b.build(root, true);
  puddles(root, Array.from({ length: 70 }, () => [-280 + r() * 410, (r() - 0.5) * 10.5, 0.6 + r() * 2.2, r() * 3] as [number, number, number, number]).filter(([x, z]) => !(x > SEWER_X0 && x < SEWER_X1) && Math.abs(z) < 5.2));
};
const lampPost = (b: Batch, x: number, z: number, y = D0) => {
  const post = lam("lampPost", () => ({ color: "#2f3540" }));
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 8).translate(x, y + 1.6, z), post);
  b.add(new THREE.CylinderGeometry(0.22, 0.12, 0.45, 6).translate(x, y + 3.4, z), lam("lampGlass", () => ({ color: "#f2e6c4" })));
  b.add(new THREE.ConeGeometry(0.28, 0.25, 6).translate(x, y + 3.75, z), post);
};

// ---------------- the sewer stretch (posed: the pipes, the dirt fill) ----------------
const pipeMat = () => lam("sewerPipe", () => ({ map: rep(ctex("pipeTex", 512, 256, (g, r) => {
  g.fillStyle = "#b8774e"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,200,0.12)" : "rgba(80,40,30,0.12)"; g.fillRect(r() * 512, r() * 256, 10 + r() * 40, 2 + r() * 4); }
  g.fillStyle = "rgba(60,30,20,0.5)"; g.fillRect(0, 0, 10, 256); g.fillRect(250, 0, 8, 256);
  g.fillStyle = "rgba(255,230,200,0.3)"; g.fillRect(0, 20, 512, 10);
}), 1, 1), color: "#ffffff" }));
const fillMat = () => lam("dirtFill", () => ({ map: mudTex(), color: "#a8865e" }));

// ---------------- the hotel street ----------------
const buildHotelStreet = (root: THREE.Object3D, kit: Kit) => {
  const hz = HOTEL[2];
  ground(root, "hotelGround", -260, 260, hz - 60, hz + 120, hz + 8, 200, 80, (x, z) => hgt(x, z - hz - 8), (x, z, c) => mudCol(x, z - hz - 8, c));
  const b = new Batch(), r = rng(1861);
  const nearHotel = (a: number, c: number) => c > -HOTEL_W / 2 - 2 && a < HOTEL_W / 2 + 2;
  streetSide(b, kit, -240, 240, hz, 1, r, nearHotel);
  streetSide(b, kit, -240, 240, hz + 16, -1, r);
  streetSide(b, kit, -240, 240, hz + 52, 1, r);
  walk(b, -240, -HOTEL_W / 2 - 1, hz, hz + 1.8, r); walk(b, HOTEL_W / 2 + 1, 240, hz, hz + 1.8, r); walk(b, -240, 240, hz + 14.2, hz + 16, r);
  for (let x = -230; x < 230; x += 14 + r() * 8) if (!nearHotel(x - 1, x + 1)) lampPost(b, x, hz + 13.9);
  lampPost(b, -HOTEL_W / 2 - 1.5, hz + 3.2); lampPost(b, HOTEL_W / 2 + 1.5, hz + 3.2);
  const I = new THREE.Matrix4();
  for (const [x, z] of [[-26, 5], [27, 4.6], [-30, 14.5]] as const) { barrel(b, I, x, hz + z, D0); crate(b, I, x + 0.8, hz + z, D0, 0.6, 0.4); }
  const trees = ["tree_oak", "tree_default", "tree_fat", "tree-high-round"];
  for (let i = 0; i < 40; i++) prop(b, kit, trees[i % 4], -220 + r() * 440, D0, hz - 34 - r() * 20, 8 + r() * 4, r() * 6);
  b.build(root, true);
  puddles(root, Array.from({ length: 34 }, () => [-200 + r() * 400, hz + 8 + (r() - 0.5) * 10, 0.6 + r() * 2, r() * 3] as [number, number, number, number]).filter(([x]) => Math.abs(x) > 3));
};

// ---------------- the dining room (interior) ----------------
const damask = () => ctex("damask", 512, 512, (g, r) => {
  g.fillStyle = "#6a8a7a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
    const ox = (y / 128) % 2 ? 64 : 0;
    g.fillStyle = "rgba(230,215,170,0.35)";
    g.beginPath(); g.ellipse(x + ox + 64, y + 64, 22, 40, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(x + ox + 64, y + 64, 40, 14, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(40,60,50,0.25)"; g.beginPath(); g.arc(x + ox + 64, y + 64, 8, 0, TAU); g.fill();
  }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 8, 3); }
});
const carpet = () => ctex("carpet", 512, 512, (g, r) => {
  g.fillStyle = "#8a3a3a"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#d9a441"; g.lineWidth = 10; g.strokeRect(40, 40, 432, 432);
  g.strokeStyle = "#2f4a6a"; g.lineWidth = 6; g.strokeRect(70, 70, 372, 372);
  for (let k = 0; k < 8; k++) { g.fillStyle = "rgba(217,164,65,0.6)"; g.beginPath(); g.ellipse(256, 256, 150 - k * 16, 60 + k * 6, (k * Math.PI) / 8, 0, TAU); g.fill(); g.fillStyle = "#8a3a3a"; g.beginPath(); g.ellipse(256, 256, 140 - k * 16, 52 + k * 6, (k * Math.PI) / 8, 0, TAU); g.fill(); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
/** the street seen from the dining room window: the opposite stores and a strip of sky; its v offset slides with p.view */
export const streetView = () => ctex("streetView", 1024, 1024, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, "#7fa8dc"); sky.addColorStop(1, "#d6e2ee");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 420);
  let x = -20;
  while (x < 1024) {
    const w = 140 + r() * 120, h = 180 + r() * 160, c = jit(r, ["#b5543c", "#c9a77e", "#d8b88c", "#a8b4b8"][Math.floor(r() * 4)], 0.1);
    g.fillStyle = c; g.fillRect(x, 520 - h, w, h);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x, 520 - h, w, 10);
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) { g.fillStyle = "#3a4260"; g.fillRect(x + 20 + k * (w / 3), 520 - h + 30 + j * 70, 24, 40); }
    x += w + 4;
  }
  g.fillStyle = "#b89a78"; g.fillRect(0, 520, 1024, 40);
  g.fillStyle = "#8a6c54"; g.fillRect(0, 560, 1024, 464);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,240,220,0.15)" : "rgba(60,40,30,0.18)"; g.fillRect(r() * 1024, 560 + r() * 464, 20 + r() * 40, 4); }
});
const buildRoom = (root: THREE.Object3D, room: { view?: THREE.Texture }) => {
  const b = new Batch(), o = ROOM, m = at(o);
  const paper = lam("damask", () => ({ map: rep(damask(), 3, 1.2) })), wains = lam("roomWains", () => ({ map: rep(planksHD(), 1, 0.3), color: "#6a4430" }));
  const floor = lam("carpet", () => ({ map: rep(carpet(), 1.2, 1.2) })), ceil = lam("roomCeil", () => ({ color: "#efe6d0" }));
  const trim = lam("roomTrim", () => ({ color: "#f4ecd8" }));
  const X = 3.6, Z0 = -4.4, Z1 = 2.6, H = 3.6;
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0)), ceil, m);
  const back = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x1, y0, Z1), V(x0, y0, Z1), V(x0, y1, Z1), V(x1, y1, Z1), (x1 - x0) / 2.4, (y1 - y0) / 3), y1 <= 1.0 ? wains : paper, m);
  back(-X, -1.2, 1.0, H); back(1.2, X, 1.0, H); back(-1.2, 1.2, 2.9, H); back(-X, X, 0, 1.0);
  for (const s of [-1, 1]) {
    const x = s * X;
    b.add(s < 0 ? quad(V(x, 1.0, Z0), V(x, 1.0, Z1), V(x, H, Z1), V(x, H, Z0), 2.4, 1) : quad(V(x, 1.0, Z1), V(x, 1.0, Z0), V(x, H, Z0), V(x, H, Z1), 2.4, 1), paper, m);
    b.add(s < 0 ? quad(V(x, 0, Z0), V(x, 0, Z1), V(x, 1.0, Z1), V(x, 1.0, Z0)) : quad(V(x, 0, Z1), V(x, 0, Z0), V(x, 1.0, Z0), V(x, 1.0, Z1)), wains, m);
    box(b, m, s < 0 ? -X : X - 0.08, 0.96, Z0, s < 0 ? -X + 0.08 : X, 1.04, Z1, trim);
    // a framed painting on each side wall
    box(b, m, s < 0 ? -X : X - 0.05, 1.6, -1.6, s < 0 ? -X + 0.05 : X, 2.5, -0.4, lam("frameGold", () => ({ color: "#c9983a" })));
  }
  for (const [x0, x1, y0, y1] of [[-1.3, -1.2, 1.0, 2.95], [1.2, 1.3, 1.0, 2.95], [-1.3, 1.3, 2.88, 2.98], [-1.4, 1.4, 0.94, 1.04], [-0.03, 0.03, 1.04, 2.9], [-1.2, 1.2, 1.94, 1.98]] as const)
    box(b, m, x0, y0, Z1 - 0.12, x1, y1, Z1 + 0.04, trim);
  // drapes
  for (const s of [-1, 1]) box(b, m, s * 1.25 - 0.28, 0.4, Z1 - 0.2, s * 1.25 + 0.28, 3.05, Z1 - 0.1, lam("drape", () => ({ color: "#8a2f3a" })));
  // the window: an emissive street view
  const vt = streetView().clone(); vt.needsUpdate = true; vt.repeat.set(1, 0.55); vt.offset.set(0, 0.3);
  room.view = vt;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9).rotateY(Math.PI).translate(0, 1.97, Z1 - 0.01), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.05, 1.05, 1.05), emissiveMap: vt }));
  win.position.set(o[0], o[1], o[2]); root.add(win);
  // tables with white cloths, chairs, cups, a sideboard, two oil lamps
  const cloth = lam("tableCloth", () => ({ color: "#f6f2e8" })), chair = lam("chairWood", () => ({ map: rep(planksHD(), 0.2, 0.2), color: "#7a4a30" }));
  for (const [tx, tz] of [[-1.5, 0.4], [1.4, 0.6], [2.5, -3.2]] as const) {
    b.add(new THREE.CylinderGeometry(0.62, 0.66, 0.74, 20).translate(tx, 0.37, tz), cloth, m);
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + tx; b.add(new THREE.BoxGeometry(0.4, 0.06, 0.4).translate(tx + Math.cos(a) * 0.9, 0.46, tz + Math.sin(a) * 0.9), chair, m); b.add(new THREE.BoxGeometry(0.4, 0.5, 0.05).rotateY(-a + Math.PI / 2).translate(tx + Math.cos(a) * 1.08, 0.72, tz + Math.sin(a) * 1.08), chair, m); }
    for (let k = 0; k < 2; k++) {
      const cx = tx + 0.25 * (k ? 1 : -1), cz = tz - 0.15;
      b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16).translate(cx, 0.745, cz), cloth, m);
      b.add(new THREE.CylinderGeometry(0.05, 0.04, 0.07, 14).translate(cx, 0.785, cz), lam("teaCup", () => ({ color: "#ffffff" })), m);
      b.add(new THREE.CylinderGeometry(0.044, 0.044, 0.005, 14).translate(cx, 0.815, cz), lam("tea", () => ({ color: "#8a5a2a" })), m);
    }
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 14).translate(tx, 0.85, tz + 0.15), lam("teapot", () => ({ color: "#e8e4dc" })), m);
  }
  box(b, m, -3.4, 0, -2.5, -2.9, 0.95, -0.3, chair);
  for (const lx of [-3.1, 3.1]) {
    b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.25, 12).translate(lx, 1.62, 1.6), lam("brass", () => ({ color: "#d9a441" })), m);
    b.add(new THREE.SphereGeometry(0.15, 14, 10).translate(lx, 1.88, 1.6), glow("roomLamp", "#ffd9a0", 2.4), m);
    b.add(boxGeo(V(lx - 0.18, 1.3, 1.45), V(lx + 0.18, 1.5, 1.75)), trim, m);
  }
  // chandelier
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6).translate(0, H - 0.4, -0.4), lam("brass", () => ({ color: "#d9a441" })), m);
  b.add(new THREE.TorusGeometry(0.45, 0.04, 8, 24).rotateX(Math.PI / 2).translate(0, H - 0.85, -0.4), lam("brass", () => ({ color: "#d9a441" })), m);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(Math.cos(a) * 0.45, H - 0.74, -0.4 + Math.sin(a) * 0.45), glow("candle", "#ffe0a8", 3), m); }
  // the outer shell so nothing leaks
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.2 : X, 0, Z0), V(s < 0 ? -X : X + 0.2, H + 0.2, Z1 + 0.2)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z1), V(X, H + 0.2, Z1 + 0.2)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z0 - 0.2), V(X, H + 0.2, Z0)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  glowPlane(root, [o[0], o[1] + 0.012, o[2] + 1.2], 3.4, 2.6, true, 0.22);
  for (const lx of [-3.1, 3.1]) glowPlane(root, [o[0] + lx * 0.98, o[1] + 1.9, o[2] + 1.6], 1.6, 1.6, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2);
};

// ---------------- the railway by the lake (golden finale) ----------------
const carTex = () => ctex("sleeperCar", 2048, 512, (g, r) => {
  g.fillStyle = "#4a2a2a"; g.fillRect(0, 0, 2048, 512);
  for (let x = 0; x < 2048; x += 24) { g.fillStyle = jit(r, "#5a3030", 0.05); g.fillRect(x, 0, 22, 512); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + 22, 0, 2, 512); }
  g.fillStyle = "#d9a441"; g.fillRect(0, 60, 2048, 10); g.fillRect(0, 430, 2048, 10);
  // twelve berth windows: warm lamp glow, curtains half drawn (the faces are cast cards)
  for (let i = 0; i < 12; i++) {
    const cx = 110 + i * 166, y0 = 120, w = 110, h = 150;
    g.fillStyle = "#d9a441"; g.fillRect(cx - w / 2 - 8, y0 - 8, w + 16, h + 16);
    const gl = g.createLinearGradient(0, y0, 0, y0 + h); gl.addColorStop(0, "#ffd9a0"); gl.addColorStop(1, "#e8a060");
    g.fillStyle = gl; g.fillRect(cx - w / 2, y0, w, h);
    g.fillStyle = ["#2f5a46", "#6a2f36", "#2f4a6a"][i % 3];
    g.beginPath(); g.moveTo(cx - w / 2, y0); g.lineTo(cx - w / 2 + 34, y0); g.quadraticCurveTo(cx - w / 2 + 18, y0 + h * 0.6, cx - w / 2 + 30, y0 + h); g.lineTo(cx - w / 2, y0 + h); g.fill();
    g.beginPath(); g.moveTo(cx + w / 2, y0); g.lineTo(cx + w / 2 - 34, y0); g.quadraticCurveTo(cx + w / 2 - 18, y0 + h * 0.6, cx + w / 2 - 30, y0 + h); g.lineTo(cx + w / 2, y0 + h); g.fill();
  }
  // a painted crest panel in the middle (no words)
  g.fillStyle = "#d9a441"; g.beginPath(); g.ellipse(1024, 360, 120, 40, 0, 0, TAU); g.fill();
  g.fillStyle = "#4a2a2a"; g.beginPath(); g.ellipse(1024, 360, 104, 30, 0, 0, TAU); g.fill();
  g.strokeStyle = "#d9a441"; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(1024 + s * 140, 360); g.lineTo(1024 + s * 420, 360); g.stroke(); }
});
const buildRail = (root: THREE.Object3D, kit: Kit) => {
  const o = RAIL, m = at(o), r = rng(1864);
  ground(root, "railGround", o[0] - 260, o[0] + 260, o[2] - 12, o[2] + 140, o[2] + 2, 120, 50, (x, z) => (z - o[2] < -8 ? -0.6 * sstep(-8, -11, z - o[2]) : 0.04 * (fbm(x * 0.2, z * 0.2) - 0.5)),
    (x, z, c) => { c.set("#9a9a62").offsetHSL(0.02 * (vnoise(x * 0.1, z * 0.1) - 0.5), 0.1 * (vnoise(x * 0.3, z * 0.3) - 0.5), 0.1 * (fbm(x * 0.05, z * 0.05) - 0.5)); if (Math.abs(z - o[2]) < 2.4) c.lerp(new THREE.Color("#8a7a6a"), 0.8); if (z - o[2] < -7) c.lerp(new THREE.Color("#c8ae86"), sstep(-7, -9, z - o[2])); return c; });
  const b = new Batch();
  // ballast bed, sleepers, rails
  b.add(boxGeo(V(-260, -0.1, -1.9), V(260, 0.12, 1.9)), lam("ballast", () => ({ map: rep(mudTex(), 30, 1), color: "#8a8478" })), m);
  for (let x = -250; x < 250; x += 0.75) b.add(boxGeo(V(x, 0.12, -1.3), V(x + 0.24, 0.26, 1.3)), r() < 0.5 ? timber() : lam("sleeperD", () => ({ map: timberTex(), color: "#9a8a80" })), m);
  for (const z of [-0.72, 0.72]) b.add(boxGeo(V(-250, 0.26, z - 0.04), V(250, 0.38, z + 0.04)), lam("railSteel", () => ({ color: "#8a8e98" })), m);
  // the platform with lamp posts, benches and trunks
  for (let x = -24; x < 6; x += 0.3) b.add(boxGeo(V(x, 0.5, 2.2), V(x + 0.28, 0.6, 5.2)), r() < 0.5 ? wood() : woodD(), m);
  b.add(boxGeo(V(-24, 0, 2.2), V(6, 0.5, 2.4)), timber(), m);
  for (const x of [-21, -12, -1.95]) lampPost(b, o[0] + x, o[2] + 4.8, o[1] + 0.6);
  box(b, m, -18, 0.6, 4.4, -16, 1.05, 4.9, woodD());
  // the depot: a small timber station with a deep eave
  store(b, o[0] - 14, o[2] + 12, -1, 12, 6, 4.2, 5);
  // the sleeping car: body, clerestory roof, end platforms, bogies
  const body = lam("sleeperCar", () => ({ map: carTex() })), roofM = lam("carRoof", () => ({ color: "#3a3036" })), dark = lam("carDark", () => ({ color: "#2b2428" }));
  const cx0 = -10, cx1 = 10, zw = 1.5, y0 = 1.05, y1 = 3.6;
  b.add(quad(V(cx0, y0, zw), V(cx1, y0, zw), V(cx1, y1, zw), V(cx0, y1, zw)), body, m);
  b.add(quad(V(cx1, y0, -zw), V(cx0, y0, -zw), V(cx0, y1, -zw), V(cx1, y1, -zw)), body, m);
  for (const s of [-1, 1]) b.add(quad(V(s < 0 ? cx0 : cx1, y0, s * -zw), V(s < 0 ? cx0 : cx1, y0, s * zw), V(s < 0 ? cx0 : cx1, y1, s * zw), V(s < 0 ? cx0 : cx1, y1, s * -zw)), lam("carEnd", () => ({ color: "#4a2a2a" })), m);
  b.add(boxGeo(V(cx0 - 0.3, y1, -zw - 0.15), V(cx1 + 0.3, y1 + 0.12, zw + 0.15)), roofM, m);
  b.add(boxGeo(V(cx0 + 0.8, y1 + 0.12, -0.75), V(cx1 - 0.8, y1 + 0.55, 0.75)), lam("clerestory", () => ({ color: "#5a3a36" })), m);
  b.add(boxGeo(V(cx0 + 0.6, y1 + 0.55, -0.95), V(cx1 - 0.6, y1 + 0.64, 0.95)), roofM, m);
  for (let x = cx0 + 1.4; x < cx1 - 1; x += 1.1) b.add(boxGeo(V(x, y1 + 0.2, 0.751), V(x + 0.6, y1 + 0.45, 0.76)), glow("clere", "#ffd090", 1.4), m);
  b.add(boxGeo(V(cx0 - 1.0, 0.85, -zw), V(cx1 + 1.0, 1.05, zw)), dark, m);
  for (const s of [-1, 1]) {
    const ex = s < 0 ? cx0 - 1.0 : cx1;
    for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6).translate(ex + 0.1 + k * 0.17, 1.5, s * 0 + zw - 0.05), iron(), m);
    for (const wx of [s * 7.2 - 0.9, s * 7.2 + 0.9]) for (const z of [-0.72, 0.72]) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 18).rotateX(Math.PI / 2).translate(wx, 0.84, z), iron(), m);
  }
  // the engine: boiler, balloon stack, cab, cowcatcher, big red drivers, a tender
  const red = lam("engineRed", () => ({ color: "#b5302a" })), green = lam("engineGreen", () => ({ color: "#2f5a46" })), brass = lam("brass", () => ({ color: "#d9a441" }));
  const ex = 12.5;
  box(b, m, ex - 0.3, 0.9, -1.2, ex + 5.2, 1.6, 1.2, dark); // tender
  b.add(new THREE.BoxGeometry(5.0, 1.3, 2.4).translate(ex + 2.4, 2.25, 0), green, m);
  b.add(new THREE.BoxGeometry(2.4, 2.4, 2.6).translate(ex + 6.6, 2.6, 0), green, m);
  b.add(new THREE.BoxGeometry(2.6, 0.15, 2.9).translate(ex + 6.6, 3.9, 0), roofM, m);
  b.add(new THREE.CylinderGeometry(0.85, 0.85, 6.0, 20).rotateZ(Math.PI / 2).translate(ex + 10.6, 2.35, 0), dark, m);
  for (const bx of [ex + 8.6, ex + 10.6, ex + 12.6]) b.add(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 20).rotateZ(Math.PI / 2).translate(bx, 2.35, 0), brass, m);
  b.add(new THREE.CylinderGeometry(0.3, 0.26, 1.0, 14).translate(ex + 11.0, 3.6, 0), brass, m);
  b.add(new THREE.CylinderGeometry(0.25, 0.3, 1.2, 14).translate(ex + 12.6, 3.6, 0), dark, m);
  b.add(new THREE.CylinderGeometry(0.75, 0.3, 1.1, 16).translate(ex + 12.6, 4.6, 0), dark, m);
  b.add(new THREE.BoxGeometry(0.5, 0.6, 0.6).translate(ex + 13.4, 3.1, 0), glow("headlamp", "#ffe2a8", 2.5), m);
  b.add(new THREE.ConeGeometry(1.1, 1.4, 4, 1).rotateZ(-Math.PI / 2).scale(1, 0.7, 1.3).translate(ex + 14.0, 0.8, 0), red, m);
  for (const wx of [ex + 6.2, ex + 8.4]) for (const z of [-0.95, 0.95]) b.add(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 22).rotateX(Math.PI / 2).translate(wx, 1.0, z), red, m);
  for (const wx of [ex + 11, ex + 12.4]) for (const z of [-0.95, 0.95]) b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16).rotateX(Math.PI / 2).translate(wx, 0.72, z), red, m);
  b.add(boxGeo(V(ex + 6.0, 0.95, 1.02), V(ex + 8.6, 1.08, 1.08)), iron(), m);
  b.add(new THREE.BoxGeometry(2.2, 0.5, 2.4).translate(ex + 2.4, 1.35, 0), dark, m);
  // reeds and the lake bank behind, trees along the platform side
  for (let i = 0; i < 60; i++) { const x = -240 + r() * 480, z = -7.5 - r() * 1.6; b.add(new THREE.ConeGeometry(0.06, 0.9 + r() * 0.6, 4).translate(x, 0.4, z), lam("reed", () => ({ color: "#8a8a4a" })), m); }
  const trees = ["tree_oak", "tree_default", "tree_fat", "tree-high-round"];
  for (let i = 0; i < 40; i++) prop(b, kit, trees[i % 4], o[0] - 240 + r() * 480, D0, o[2] + 16 + r() * 40, 8 + r() * 5, r() * 6);
  b.build(root, true);
  // warm glow from the berth windows on the platform
  glowPlane(root, [o[0], o[1] + 0.62, o[2] + 3.4], 22, 3.2, true, 0.18);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "post") { b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8).translate(0, 0.6, 0), woodD(), I); b.add(new THREE.TorusGeometry(0.08, 0.02, 6, 12).translate(0.1, 1.0, 0), iron(), I); }
  else if (name === "pier") { for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 8).translate(k * 1.1, 0.2, 0), timber(), I); b.add(new THREE.TorusGeometry(0.28, 0.06, 8, 20).rotateX(Math.PI / 2).translate(0.5, 1.0, 0.2), lam("rope", () => ({ color: "#c9a46a" })), I); }
  else if (name === "pipe") { b.add(new THREE.CylinderGeometry(0.5, 0.5, 2.2, 18, 1, true).rotateZ(Math.PI / 2).translate(0, 0.5, 0), pipeMat(), I); b.add(new THREE.CylinderGeometry(0.46, 0.46, 2.18, 18).rotateZ(Math.PI / 2).translate(0, 0.5, 0), lam("pipeIn", () => ({ color: "#3a2a24" })), I); }
  else if (name === "shovel") { b.add(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).rotateZ(0.5).translate(0, 0.6, 0), woodD(), I); b.add(new THREE.BoxGeometry(0.26, 0.32, 0.03).rotateZ(0.5).translate(0.33, 0.04, 0), iron(), I); b.add(new THREE.SphereGeometry(0.5, 12, 6, 0, TAU, 0, Math.PI / 2).scale(1.4, 0.5, 1).translate(0.6, 0, 0.3), fillMat(), I); }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.75, 0.1, 0, 0.6, 0.5); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); barrel(b, I, -0.7, 0.3); }
  else if (name === "lamp") { lampPost(b, 0, 0, 0); }
  else if (name === "trunks") { for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(0.9 - k * 0.15, 0.4, 0.55 - k * 0.05).rotateY(k * 0.3).translate(0, 0.6 + 0.2 + k * 0.4, 0), lam("trunk" + k, () => ({ color: ["#6a3a2a", "#2f4a5a", "#8a6a3a"][k] })), I); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- water (the lake) ----------------
const makeWaterU = () => ({
  wNearC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() }, wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() },
  mNear: { value: new THREE.Color() }, mFar: { value: new THREE.Color() }, mTree: { value: new THREE.Color() },
  wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wTime: { value: 0 }, wAmp: { value: 1 },
});
export type WaterU = ReturnType<typeof makeWaterU>;
const waterMat = (U: WaterU) => {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vWP; uniform vec3 wNearC, wFarC, wCrest, wTrough, mNear, mFar, mTree, wShade; uniform float wTime, wAmp;
        float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(wh(i), wh(i+vec2(1.0,0.0)), f.x), mix(wh(i+vec2(0.0,1.0)), wh(i+vec2(1.0,1.0)), f.x), f.y); }`)
      .replace("#include <map_fragment>", `
        vec3 wV = vWP - cameraPosition; float wd = length(wV);
        float el = asin(clamp(-wV.y / wd, 0.0, 1.0));
        vec2 p = vWP.xz;
        vec3 c = mix(wFarC, wNearC, smoothstep(0.02, 0.3, el));
        float s = sin(p.y * 0.7 + p.x * 0.45 + wTime * 1.3 + wn(p * 0.2) * 5.0);
        float lod = 1.0 - smoothstep(60.0, 300.0, wd);
        c = mix(c, wTrough, smoothstep(-0.5, -0.95, s) * 0.5 * lod * wAmp);
        c = mix(c, wCrest, smoothstep(0.8, 0.95, s) * smoothstep(0.45, 0.7, wn(p * 0.15 + wTime * 0.05)) * lod * wAmp);
        c = mix(c, mix(mFar, mNear, smoothstep(0.0, 0.2, el)), 0.3 * (1.0 - lod * 0.5));
        diffuseColor.rgb = c;`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
  };
  m.customProgramCacheKey = () => "lake";
  return m;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildTown(root, kit);
  setSight(rays);
  buildHotelStreet(root, kit);
  setSight(rays);
  buildRail(root, kit);
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [[[-16, D0 + 14, -14], 5], [[9, D0 + 14, -14], 4], [[RAIL[0] + 25.1, D0 + 5.2, RAIL[2]], 7], [[-60, D0 + 13, -22], 4], [[60, D0 + 12, 22], 4], [[-15, D0 + 23, HOTEL[2] - 11.5], 4], [[16, D0 + 23, HOTEL[2] - 11.5], 4]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  WU = makeWaterU();
  lifts = new Lifts();
  room: { view?: THREE.Texture } = {};
  private pipes: THREE.Mesh[] = [];
  private fill: THREE.Mesh;
  constructor() {
    const G = this.group;
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600, 8, 8).rotateX(-Math.PI / 2), waterMat(this.WU));
    lake.position.set(SHORE_X - 2 + 800, D0 - 0.32, 0); lake.receiveShadow = true; lake.layers.set(NOINK); G.add(lake);
    const lake2 = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1000, 8, 8).rotateX(-Math.PI / 2), waterMat(this.WU));
    lake2.position.set(RAIL[0], D0 - 0.32, RAIL[2] - 9 - 500); lake2.receiveShadow = true; lake2.layers.set(NOINK); G.add(lake2);
    G.add(this.lifts.group);
    buildRoom(G, this.room);
    // sewer pipes: segments along the middle of the street, laid one by one; the dirt fill box over them
    const pm = pipeMat(), inner = lam("pipeIn", () => ({ color: "#3a2a24" }));
    for (let x = SEWER_X0; x < SEWER_X1; x += 2.3) {
      const g = new THREE.CylinderGeometry(0.5, 0.5, 2.2, 18, 1, true).rotateZ(Math.PI / 2);
      const p = new THREE.Mesh(g, pm); p.position.set(x + 1.15, D0 + 0.5, 0); p.castShadow = true; p.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.47, 18).rotateY(Math.PI / 2), inner); cap.position.set(1.1, 0, 0); p.add(cap);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 6, 18).rotateY(Math.PI / 2), pm); rim.position.set(1.1, 0, 0); p.add(rim);
      G.add(p); this.pipes.push(p);
    }
    const fb = new Batch();
    fb.add(boxGeo(V(SEWER_X0, 0, -6.0), V(SEWER_X1, 1, 6.0)), fillMat());
    for (let x = SEWER_X0; x < SEWER_X1; x += 3) fb.add(new THREE.SphereGeometry(0.8 + 0.4 * Math.sin(x), 10, 6, 0, TAU, 0, Math.PI / 2).scale(1.4, 0.35, 1).translate(x + 1.5, 1, 4.5 * Math.sin(x * 0.7)), fillMat());
    const fg = new THREE.Group(); fb.build(fg, true);
    this.fill = fg.children[0] as THREE.Mesh; this.fill.matrixAutoUpdate = true; G.add(this.fill);
    // the stuck cart (static: it never gets out)
    const cb = new Batch(), I = new THREE.Matrix4().makeRotationY(0.25).setPosition(CART[0], CART[1] - 0.18, CART[2]);
    cb.add(boxGeo(V(-1.2, 0.55, -0.7), V(1.2, 0.65, 0.7)), wood(), I);
    for (const s of [-1, 1]) cb.add(boxGeo(V(-1.2, 0.65, s * 0.7 - 0.04), V(1.2, 1.0, s * 0.7 + 0.04)), woodD(), I);
    for (const s of [-1, 1]) cb.add(boxGeo(V(s * 1.2 - 0.04, 0.65, -0.7), V(s * 1.2 + 0.04, 1.0, 0.7)), woodD(), I);
    for (const s of [-1, 1]) { cb.add(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16).rotateX(Math.PI / 2).translate(0.2, 0.42, s * 0.82), lam("cartWheel", () => ({ color: "#8a5a34" })), I); }
    for (const s of [-1, 1]) cb.add(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6).rotateZ(Math.PI / 2).translate(-2.1, 0.75, s * 0.45), woodD(), I);
    for (let k = 0; k < 4; k++) cb.add(new THREE.SphereGeometry(0.28, 10, 8).translate(-0.6 + k * 0.4, 0.9, 0.1 * k - 0.1), lam("sack", () => ({ color: "#d8c49a" })), I);
    cb.add(new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2).scale(2.2, 0.2, 1.5).translate(0, 0.16, 0), lam("wetMud", () => ({ map: mudTex(), color: "#6a5040" })), I);
    cb.build(G, true);
  }
  update(id: number, p: PropPose, t: number) {
    const U = this.WU;
    U.wTime.value = t; U.wAmp.value = p.amp;
    this.lifts.update(p);
    // pipes: laid from the far end toward the camera as `pipes` grows; buried under the fill
    const n = this.pipes.length;
    this.pipes.forEach((pp, i) => { pp.visible = (i + 1) / n <= p.pipes + 0.001 || id !== 4; });
    this.fill.visible = p.fill > 0.02;
    this.fill.scale.y = Math.max(0.02, p.fill);
    this.fill.position.y = D0 - 0.02;
    if (this.room.view) this.room.view.offset.y = 0.3 - 0.4 * p.view;
  }
}
void TOWN; void quad; void FILL_H; void HOTEL_W; void U; void ROW_Z;
