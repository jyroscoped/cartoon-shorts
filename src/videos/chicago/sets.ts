// The sets of "The Water Boy Was Right", our own cartoon versions: the desert (rippled dunes coloured per vertex so no
// tile ever repeats, the haul road, the Nile with green fields and palms, warm sandstone mesas, a temple pylon with
// obelisks and pennants at the end of the road, a work camp with striped awnings and water jars), the tomb chamber of the
// 1900s experts (a starry ceiling, our own wall painting of the haul, a lantern) and the 2014 lab (a bench with sand trays
// and tiny sledges, sandcastles). Posed per frame (story.ts propPose): the sledge (sledge.ts), the Nile's ripples, the lab
// sledges, heaps, strings and force gauges, the soaked tray and the three sandcastles.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, inTheWay } from "../../engine/build";
import { ctex, rng, planksHD, rep } from "../../engine/paint";
import { LFB, twoTone } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { D0, EG, TOMB, LAB, BENCH_Y, TRAYS, TRAY_W, TRAY_D, CASTLES, PropPose, V3 } from "./story";
import { Sledge, limeTex, heapTex } from "./colossus";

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

// ---------------- textures ----------------
/** wind ripples in fine sand, near white (the ground's vertex colour carries the hue): 1024 px = 4 m. Ripple rows wander,
 *  fork and break; each has a lit crest and a soft shaded lee; grain speckle on top. Drawn wrapped so it tiles. */
const rippleTex = () => ctex("sandRipple", 1024, 1024, (g, r) => {
  g.fillStyle = "#f6ead2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 80 + r() * 240;
    for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad), c = r() < 0.5 ? "255,250,236" : "226,206,170";
      gr.addColorStop(0, `rgba(${c},0.3)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  const rows = 40, ph = Array.from({ length: 6 }, () => r() * TAU);
  for (let k = 0; k < rows; k++) {
    const y0 = (k + r() * 0.3) * (1024 / rows);
    let x = 0;
    while (x < 1024) {
      const len = 120 + r() * 380, amp = 6 + r() * 6;
      const pts: [number, number][] = [];
      for (let s = 0; s <= 24; s++) {
        const xx = x + (len * s) / 24, yy = y0 + amp * Math.sin((xx / 1024) * TAU * 2 + ph[k % 6]) + 4 * Math.sin((xx / 1024) * TAU * 7 + k);
        pts.push([xx, yy]);
      }
      for (const oy of [0, -1024, 1024]) for (const ox of [0, -1024]) {
        g.lineCap = "round";
        g.strokeStyle = "rgba(196,160,112,0.42)"; g.lineWidth = 7; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a + ox, b + oy + 5) : g.moveTo(a + ox, b + oy + 5))); g.stroke();
        g.strokeStyle = "rgba(255,252,240,0.7)"; g.lineWidth = 3.5; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a + ox, b + oy) : g.moveTo(a + ox, b + oy))); g.stroke();
      }
      x += len + 20 + r() * 60;
    }
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = ["rgba(255,255,255,0.5)", "rgba(170,130,90,0.35)", "rgba(120,90,70,0.25)"][i % 3]; g.fillRect(r() * 1024, r() * 1024, 1.5 + r() * 2, 1.5 + r() * 2); }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(150,110,80,0.45)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 3, 0, 0, TAU); g.fill(); }
});
/** sand: the ripple map sampled twice (rotated, 3.7x larger) so its repeat never lines up, times the vertex colour */
const sandMat = (key: string, color = "#ffffff") => {
  const m = lam(key, () => ({ map: rippleTex(), vertexColors: true, color }));
  if (!(m as unknown as { _sand?: boolean })._sand) {
    (m as unknown as { _sand?: boolean })._sand = true;
    const prev = m.onBeforeCompile.bind(m);
    m.onBeforeCompile = (sh, rr) => {
      prev(sh, rr);
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
        vec3 sA = texture2D( map, vMapUv ).rgb;
        vec2 sq = mat2( 0.8, -0.6, 0.6, 0.8 ) * vMapUv * 0.27 + vec2( 0.31, 0.67 );
        vec3 sB = texture2D( map, sq ).rgb;
        diffuseColor.rgb *= sA * ( 0.78 + 0.26 * sB.g );`);
    };
    m.customProgramCacheKey = () => "sand2";
  }
  return m;
};
/** painted palm leaf: a midrib and many leaflets (alpha cut-out), u along the frond */
const frondTex = () => ctex("palmFrond", 512, 128, (g, r) => {
  g.clearRect(0, 0, 512, 128);
  for (let i = 0; i < 60; i++) {
    const u = 10 + i * 8.2, l = 58 * Math.sin(Math.PI * Math.min(1, u / 500) ** 0.8) + 4, a = 0.55 + r() * 0.2;
    for (const s of [-1, 1]) {
      g.strokeStyle = ["#4f9a3c", "#3f8a34", "#62ad48"][i % 3]; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath(); g.moveTo(u, 64); g.quadraticCurveTo(u + l * 0.5, 64 + s * l * 0.35, u + l * Math.cos(a), 64 + s * l * Math.sin(a) * 1.05); g.stroke();
    }
  }
  g.strokeStyle = "#6f7a2a"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 64); g.lineTo(512, 64); g.stroke();
});
const trunkTex = () => ctex("palmTrunk", 128, 256, (g, r) => {
  g.fillStyle = "#9a7452"; g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = y % 32 ? "#86613f" : "#a98260"; g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 10); g.lineTo(128, y); g.lineTo(128, y + 7); g.lineTo(64, y + 17); g.lineTo(0, y + 7); g.fill(); }
  for (let i = 0; i < 200; i++) { g.fillStyle = "rgba(60,40,30,0.18)"; g.fillRect(r() * 128, r() * 256, 3, 2); }
});
/** striped awning cloth */
const awningTex = (key: string, a: string, b: string) => ctex(key, 256, 256, (g) => {
  for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? a : b; g.fillRect(x, 0, 32, 256); }
  g.fillStyle = "rgba(255,255,255,0.12)"; for (let y = 0; y < 256; y += 8) g.fillRect(0, y, 256, 2);
});
/** the tomb wall: plastered limestone, a frieze at the top and a dado band (abstract motifs, no writing) */
const tombWallTex = () => ctex("tombWall", 1024, 1024, (g, r) => {
  g.drawImage(limeTex().image as HTMLCanvasElement, 0, 0);
  g.fillStyle = "rgba(226,190,130,0.35)"; g.fillRect(0, 0, 1024, 1024);
  // top frieze: blue / red / green bands with a row of stylised bundles
  const bands: [number, string][] = [[0, "#2f5fa8"], [40, "#d9a441"], [56, "#c0453a"], [72, "#2fa59a"]];
  for (const [y, c] of bands) { g.fillStyle = c; g.fillRect(0, y, 1024, 18 + (y ? 0 : 22)); }
  for (let x = 0; x < 1024; x += 64) { g.fillStyle = "#2fa59a"; g.beginPath(); g.moveTo(x + 10, 92); g.lineTo(x + 32, 92); g.lineTo(x + 40, 150); g.lineTo(x + 2, 150); g.fill(); g.fillStyle = "#c0453a"; g.fillRect(x + 12, 112, 18, 10); }
  // dado
  g.fillStyle = "#8a4a2c"; g.fillRect(0, 860, 1024, 164);
  g.fillStyle = "#d9a441"; g.fillRect(0, 852, 1024, 14);
  for (let x = 0; x < 1024; x += 48) { g.fillStyle = "#2f5fa8"; g.fillRect(x + 8, 880, 30, 120); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(120,80,50,0.12)"; g.fillRect(r() * 1024, r() * 1024, 8, 3); }
});
const starCeilTex = () => ctex("starCeil", 512, 512, (g, r) => {
  g.fillStyle = "#1f2f6a"; g.fillRect(0, 0, 512, 512);
  for (let y = 32; y < 512; y += 64) for (let x = 32; x < 512; x += 64) {
    const xx = x + ((y / 64) % 2) * 32 + (r() - 0.5) * 6, yy = y + (r() - 0.5) * 6;
    g.fillStyle = "#f2c84a"; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 6 : 15, a = (k / 10) * TAU - Math.PI / 2; g.lineTo(xx + rr * Math.cos(a), yy + rr * Math.sin(a)); } g.fill();
  }
});
/** our own wall painting of the haul, in the old flat style: the seated statue on its sledge, the rows of haulers on the
 *  ropes, and the one man on the front pouring water from a jar onto the ground. No writing. 1536 x 816. */
export const muralTex = () => ctex("mural", 1536, 816, (g, r) => {
  g.fillStyle = "#e6c48c"; g.fillRect(0, 0, 1536, 816);
  for (let i = 0; i < 40; i++) { const x = r() * 1536, y = r() * 816, rad = 60 + r() * 160, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(200,150,90,0.25)"); gr.addColorStop(1, "rgba(200,150,90,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  g.fillStyle = "#2f5fa8"; g.fillRect(0, 0, 1536, 26); g.fillRect(0, 790, 1536, 26);
  g.fillStyle = "#c0453a"; g.fillRect(0, 26, 1536, 10); g.fillRect(0, 780, 1536, 10);
  const ink = "#3a2416", skin = "#b8643c", linen = "#f6efe0";
  g.lineJoin = "round"; g.lineCap = "round";
  const fig = (x: number, y: number, s: number, lean: number, armsFwd: boolean) => {
    // a profile figure facing right: head, shoulders, kilt, legs mid-stride
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(lean);
    g.fillStyle = skin; g.strokeStyle = ink; g.lineWidth = 3 / s;
    g.beginPath(); g.ellipse(0, -118, 13, 15, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = "#1d1b22"; g.beginPath(); g.ellipse(-3, -122, 14, 12, 0, Math.PI, TAU); g.fill();
    g.fillStyle = skin; g.beginPath(); g.moveTo(-14, -100); g.lineTo(16, -100); g.lineTo(9, -52); g.lineTo(-9, -52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = linen; g.beginPath(); g.moveTo(-12, -55); g.lineTo(13, -55); g.lineTo(20, -22); g.lineTo(-16, -22); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = skin; g.lineWidth = 9 / s; g.beginPath(); g.moveTo(-6, -24); g.lineTo(-22, 0); g.moveTo(6, -24); g.lineTo(22, 0); g.stroke();
    g.beginPath(); if (armsFwd) { g.moveTo(8, -96); g.lineTo(38, -78); } else { g.moveTo(6, -96); g.lineTo(12, -60); } g.stroke();
    g.restore();
  };
  // ground line, sledge and statue (left), facing right
  g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 700); g.lineTo(1500, 700); g.stroke();
  g.fillStyle = "#a8744a"; g.beginPath(); g.moveTo(90, 700); g.lineTo(520, 700); g.quadraticCurveTo(560, 700, 570, 660); g.lineTo(540, 676); g.lineTo(90, 676); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f2ead8";
  g.beginPath(); g.moveTo(130, 676); g.lineTo(130, 330); g.lineTo(180, 330); g.lineTo(180, 520); g.lineTo(330, 520); g.lineTo(330, 676); g.closePath(); g.fill(); g.stroke(); // throne + lap
  g.beginPath(); g.moveTo(300, 676); g.lineTo(300, 540); g.lineTo(350, 540); g.lineTo(360, 676); g.closePath(); g.fill(); g.stroke(); // shins
  g.beginPath(); g.moveTo(190, 520); g.lineTo(200, 300); g.lineTo(280, 300); g.lineTo(270, 520); g.closePath(); g.fill(); g.stroke(); // torso
  g.beginPath(); g.ellipse(250, 255, 42, 50, 0, 0, TAU); g.fill(); g.stroke(); // head
  g.fillStyle = "#2f5fa8"; g.beginPath(); g.moveTo(205, 230); g.lineTo(300, 222); g.lineTo(280, 330); g.lineTo(215, 330); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f2ead8"; g.beginPath(); g.ellipse(262, 262, 30, 38, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.ellipse(276, 252, 6, 4, 0, 0, TAU); g.fill();
  g.strokeStyle = "#2fa59a"; g.lineWidth = 12; g.beginPath(); g.arc(240, 300, 40, 0.1, 1.4); g.stroke();
  // ropes and four rows of haulers
  for (let row = 0; row < 4; row++) {
    const y = 470 + row * 62, x0 = 560;
    g.strokeStyle = "#7a5a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(540, 668); g.quadraticCurveTo(600, y + 30, x0 + 40, y - 40); g.lineTo(1490, y - 50); g.stroke();
    for (let k = 0; k < 10; k++) fig(x0 + 70 + k * 90 + (row % 2) * 30, y + 26, 0.62 + row * 0.05, 0.22, true);
  }
  // the water man standing on the front of the sledge, pouring from a jar: a blue line onto the ground
  fig(470, 668, 1.0, 0, true);
  g.fillStyle = "#c0653a"; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.ellipse(522, 560, 18, 24, -0.8, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = "#2f7fd0"; g.lineWidth = 8; g.beginPath(); g.moveTo(536, 548); g.quadraticCurveTo(580, 580, 586, 700); g.stroke();
  for (let k = 0; k < 5; k++) { g.fillStyle = "#2f7fd0"; g.beginPath(); g.ellipse(560 + k * 12, 704, 8, 3, 0, 0, TAU); g.fill(); }
  // age: cracks and flaking
  g.strokeStyle = "rgba(90,60,40,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { let x = r() * 1536, y = r() * 816; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(240,220,180,0.55)"; g.beginPath(); g.ellipse(r() * 1536, r() * 816, 6 + r() * 20, 4 + r() * 10, r() * 3, 0, TAU); g.fill(); }
});
/** Amsterdam-ish brick rooftops and a pale sky through the lab window */
export const dayView = () => ctex("labView", 1024, 612, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 612); sky.addColorStop(0, "#7fb2e8"); sky.addColorStop(1, "#dcecf8");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 612);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 160, 70 + r() * 60, 24 + r() * 16, 0, 0, TAU); g.fill(); }
  let x = -20;
  while (x < 1024) {
    const w = 90 + r() * 70, h = 170 + r() * 120;
    g.fillStyle = ["#9a5a44", "#7a4a3a", "#b0705a", "#5a4a44"][Math.floor(r() * 4)]; g.fillRect(x, 612 - h, w, h);
    g.beginPath(); g.moveTo(x, 612 - h); g.lineTo(x + w / 2, 612 - h - 50); g.lineTo(x + w, 612 - h); g.fill(); // step gable
    g.fillStyle = "#f4efe2"; for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) g.fillRect(x + 14 + k * (w / 2), 612 - h + 26 + j * 60, 22, 36);
    x += w + 4;
  }
});

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
export const wood = () => lam("deskWood", () => ({ map: rep(planksHD(), 0.9, 0.9), color: "#c08a66" }));
const woodD = () => lam("deskWoodD", () => ({ map: rep(planksHD(), 0.7, 0.7), color: "#80583c" }));
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,190,100,0.85)"); gr.addColorStop(0.5, "rgba(255,150,70,0.3)"); gr.addColorStop(1, "rgba(255,130,50,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
/** a lathe pot / jar of profile [[r, y]...] */
const jarGeo = (prof: [number, number][], n = 16) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), n);
const AMPHORA: [number, number][] = [[0.0, 0], [0.08, 0.02], [0.2, 0.18], [0.24, 0.4], [0.2, 0.62], [0.1, 0.74], [0.09, 0.84], [0.13, 0.88], [0.1, 0.9]];
const POT: [number, number][] = [[0.0, 0], [0.16, 0.02], [0.27, 0.16], [0.28, 0.3], [0.2, 0.44], [0.18, 0.5], [0.22, 0.54], [0.18, 0.55]];
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
};

// ---------------- the desert ----------------
/** ground height (m above D0) at desert-local (x, z): flat round the haul road, dunes rising away from it, a low bank and
 *  fields down to the Nile at x < -40, more dunes over the river */
export const hgt = (x: number, z: number) => {
  const away = sstep(9, 48, Math.abs(x)) * (x < 0 ? 1 - sstep(-34, -40, x) * 0 : 1);
  const dune = 5.5 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.05 + 1.6 * Math.sin(z * 0.021) + 0.8), 2.2) + 4.0 * fbm(x * 0.018, z * 0.018) - 1.5;
  let h = away * Math.max(0, dune) + 0.25 * fbm(x * 0.15, z * 0.15) * sstep(3, 8, Math.abs(x));
  // the river: the bank falls to the water at x = -46, the far bank climbs again from x = -84
  if (x < -30) { const k = sstep(-30, -42, x); h = h * (1 - k) + (-0.1 + 0.15 * fbm(x * 0.2, z * 0.2)) * k; }
  if (x < -44) h = Math.min(h, -0.45 * sstep(-44, -48, x));
  if (x < -82) h = -0.45 + (h + 0.45) * 0 + 7 * sstep(-82, -130, x) * fbm(x * 0.02 + 3, z * 0.02);
  return h;
};
const sandCol = (x: number, z: number, h: number, out: THREE.Color) => {
  const n = fbm(x * 0.035 + 11, z * 0.035 - 7), n2 = vnoise(x * 0.31, z * 0.31);
  out.set("#ecc488");
  out.offsetHSL(0.012 * (n - 0.5), 0.08 * (n2 - 0.5), 0.09 * (n - 0.5) + 0.02 * (n2 - 0.5) + 0.012 * h);
  // the haul road: packed and paler
  const road = 1 - sstep(3.2, 5.5, Math.abs(x));
  if (road > 0 && z < 200) out.lerp(new THREE.Color("#e2c69a"), road * 0.55);
  // the river bank: dark silt, then the green fields
  if (x < -36 && x > -48) {
    const field = sstep(-36, -38, x) * (1 - sstep(-44, -45.5, x));
    const stripe = Math.floor((z + 400) / 9) % 2 ? "#86a64a" : "#9fb854";
    out.lerp(new THREE.Color(stripe), field * 0.9);
    out.lerp(new THREE.Color("#8a6a48"), sstep(-44.5, -46.5, x) * 0.8);
  }
  return out;
};
/** the ground: a grid fine near the road and coarse far away, coloured per vertex */
const buildGround = (root: THREE.Object3D) => {
  const xs: number[] = [], zs: number[] = [];
  const axis = (n: number, R: number, out: number[], c = 0) => { for (let i = -n; i <= n; i++) { const u = i / n; out.push(c + Math.sign(u) * Math.pow(Math.abs(u), 1.8) * R); } };
  axis(150, 700, xs); axis(150, 700, zs, 60);
  const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
  const c = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = xs[i], z = zs[j], h = hgt(x, z), k = j * nx + i;
    pos.set([EG[0] + x, D0 - 0.03 + h, EG[2] + z], k * 3);
    sandCol(x, z, h, c); col.set([c.r, c.g, c.b], k * 3);
    uv.set([x / 4, z / 4], k * 2);
  }
  const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, sandMat("desertSand"));
  m.receiveShadow = true; m.castShadow = false; m.name = "desert";
  root.add(m);
};
/** a palm: a leaning ringed trunk and a crown of drooping fronds */
const palm = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const r = rng(seed), lean = 0.12 + r() * 0.22, dir = r() * TAU, n = 7;
  const trunk = lam("palmTrunk", () => ({ map: trunkTex() })), frond = lam("palmFrond", () => ({ map: frondTex(), alphaTest: 0.45, side: THREE.DoubleSide }));
  let p = V(x, y, z);
  const ax = V(Math.cos(dir) * lean, 1, Math.sin(dir) * lean).normalize();
  for (let i = 0; i < n; i++) {
    const L = h / n, rad0 = 0.24 - 0.1 * (i / n), rad1 = 0.24 - 0.1 * ((i + 1) / n);
    const bend = ax.clone().lerp(V(Math.cos(dir), 0.6, Math.sin(dir)).normalize(), (i / n) ** 2 * 0.35).normalize();
    const g = new THREE.CylinderGeometry(rad1, rad0, L * 1.04, 9, 1).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), bend));
    g.translate(p.x, p.y, p.z);
    b.add(g, trunk);
    p = p.clone().addScaledVector(bend, L);
  }
  const top = p;
  const nut = lam("coconut", () => ({ color: "#6a4a2a" }));
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.16, 8, 6).translate(top.x + 0.18 * Math.cos(k * 2.1), top.y - 0.25, top.z + 0.18 * Math.sin(k * 2.1)), nut);
  const nf = 10;
  for (let k = 0; k < nf; k++) {
    const a = (k / nf) * TAU + r() * 0.4, L = h * (0.36 + r() * 0.1), up = 0.55 + r() * 0.35, droop = 1.25 + r() * 0.4;
    const d = V(Math.cos(a), 0, Math.sin(a)), side = V(-Math.sin(a), 0, Math.cos(a)), seg = 12, pos: number[] = [], uvs: number[] = [];
    const P = (u: number) => top.clone().addScaledVector(d, L * u).add(V(0, L * (up * u - droop * u * u), 0));
    for (let s = 0; s < seg; s++) {
      const u0 = s / seg, u1 = (s + 1) / seg, w0 = L * 0.24 * Math.sin(Math.PI * Math.min(1, u0 * 0.95 + 0.05) ** 0.8), w1 = L * 0.24 * Math.sin(Math.PI * Math.min(1, u1 * 0.95 + 0.05) ** 0.8);
      const a0 = P(u0), a1 = P(u1), tw0 = side.clone().multiplyScalar(w0).add(V(0, -0.25 * w0, 0)), tw1 = side.clone().multiplyScalar(w1).add(V(0, -0.25 * w1, 0));
      const q = [a0.clone().sub(tw0), a1.clone().sub(tw1), a1.clone().add(tw1), a0.clone().sub(tw0), a1.clone().add(tw1), a0.clone().add(tw0)];
      const qu = [[u0, 0], [u1, 0], [u1, 1], [u0, 0], [u1, 1], [u0, 1]];
      q.forEach((v) => pos.push(v.x, v.y, v.z)); qu.forEach(([uu, vv]) => uvs.push(uu, vv));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
    b.add(g, frond);
  }
};
/** a sandstone mesa: rings of a noisy outline stepping in as they rise, banded strata per vertex, a pale cap */
const mesa = (root: THREE.Object3D, cx: number, cz: number, R: number, H: number, seed: number) => {
  const r = rng(seed), N = 28, nOff = Array.from({ length: N }, () => 0.82 + r() * 0.36);
  const rings: [number, number][] = [[1.45, 0], [1.18, 0.12], [1.05, 0.24], [1.0, 0.32]];
  for (let k = 1; k <= 10; k++) rings.push([1.0 - 0.02 * k + 0.03 * Math.sin(k * 1.7 + seed), 0.32 + 0.068 * k]);
  const pos: number[] = [], col: number[] = [];
  const c = new THREE.Color(), strata = ["#d8925a", "#c47e4e", "#e4aa6e", "#b8724a", "#dc9c62"];
  const vert = (ring: number, i: number) => {
    const [rk, yk] = rings[ring], a = (i / N) * TAU, rr = R * rk * nOff[i % N] * (ring ? 1 : 1.05);
    return V(cx + rr * Math.cos(a), D0 - 0.5 + yk * H, cz + rr * Math.sin(a));
  };
  const colAt = (v: THREE.Vector3) => {
    const yk = (v.y - D0) / H, band = Math.floor(yk * 9 + 1.2 * fbm(v.x * 0.03, v.z * 0.03));
    c.set(yk < 0.3 ? "#e6b47a" : strata[((band % 5) + 5) % 5]).offsetHSL(0, 0, 0.05 * (vnoise(v.x * 0.1, v.y * 0.3) - 0.5));
    return c;
  };
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) {
    const a = vert(k, i), b2 = vert(k, i + 1), cc = vert(k + 1, i + 1), d = vert(k + 1, i);
    for (const v of [a, cc, b2, a, d, cc]) { pos.push(v.x, v.y, v.z); const cl = colAt(v); col.push(cl.r, cl.g, cl.b); }
  }
  const topY = vert(rings.length - 1, 0).y, ctr = V(cx, topY, cz);
  for (let i = 0; i < N; i++) {
    const a = vert(rings.length - 1, i), b2 = vert(rings.length - 1, i + 1);
    for (const v of [ctr, b2, a]) { pos.push(v.x, v.y + (v === ctr ? 0 : 0), v.z); c.set("#e8b884"); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const uv: number[] = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / 6 + pos[i + 2] / 6, pos[i + 1] / 6);
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("mesaRock", () => ({ map: rep(limeTex(), 1, 1), vertexColors: true })));
  m.castShadow = true; m.receiveShadow = true; root.add(m);
};

const buildDesert = (root: THREE.Object3D) => {
  buildGround(root);
  const b = new Batch(), m = at(EG), r = rng(1900);
  // palms along the near bank and the far bank, a grove by the temple
  for (let i = 0; i < 70; i++) {
    const z = -260 + i * 8.5 + r() * 5, x = -38.5 - r() * 5.5, h = 7 + r() * 5;
    if (inTheWay(EG[0] + x - 3, EG[0] + x + 3, D0, D0 + h + 3, EG[2] + z - 3, EG[2] + z + 3, true)) continue;
    palm(b, EG[0] + x, D0 + hgt(x, z) - 0.1, EG[2] + z, h, 100 + i);
  }
  for (let i = 0; i < 55; i++) { const z = -260 + i * 11 + r() * 7, x = -86 - r() * 9, h = 7 + r() * 5; palm(b, EG[0] + x, D0 + hgt(x, z) - 0.1, EG[2] + z, h, 300 + i); }
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (16 + r() * 18), z = 150 + r() * 26, h = 8 + r() * 4; palm(b, EG[0] + x, D0 + hgt(x, z), EG[2] + z, h, 500 + i); }
  b.build(root, true);
  // rocks scattered on the dunes, never on the road
  const rb = new Batch(), rock = lam("sandRock", () => ({ map: rep(limeTex(), 1, 1), color: "#d6a070" }));
  for (let i = 0; i < 160; i++) {
    const x = (r() < 0.5 ? -1 : 1) * (7 + r() * 70), z = -120 + r() * 300, s = 0.2 + r() * (i % 7 ? 0.5 : 1.6);
    if (x < -34) continue;
    if (inTheWay(EG[0] + x - s, EG[0] + x + s, D0, D0 + s * 2 + hgt(x, z), EG[2] + z - s, EG[2] + z + s, true)) continue;
    rb.add(new THREE.DodecahedronGeometry(s, 0).scale(1.3, 0.62, 1).rotateY(r() * 3).translate(x, hgt(x, z) + s * 0.2, z), rock, m);
  }
  rb.build(root, true);
  // mesas along the east and far round the horizon
  const M: [number, number, number, number][] = [[170, 40, 38, 30], [230, 150, 55, 42], [150, -80, 30, 24], [260, -40, 48, 36], [120, 300, 40, 28], [-60, 520, 70, 34], [90, 560, 60, 40], [-230, 330, 60, 30], [300, 380, 70, 46], [-250, -150, 50, 28]];
  M.forEach(([x, z, R, H], i) => mesa(root, EG[0] + x, EG[2] + z, R, H, 70 + i));
  buildTemple(root);
  buildCamp(root);
};

/** the temple at the end of the road: a pylon gate with flagpoles and pennants, two obelisks, a long wall */
const buildTemple = (root: THREE.Object3D) => {
  const b = new Batch(), Z = 180, m = at([EG[0], D0, EG[2] + Z]);
  const stone = lam("templeStone", () => ({ map: rep(limeTex(), 3, 3), color: "#f2dcb0" }));
  const band = lam("templeBand", () => ({ color: "#2f5fa8" })), red = lam("pennantRed", () => ({ color: "#d84a3a", side: THREE.DoubleSide })), blue = lam("pennantBlue", () => ({ color: "#2f7fd0", side: THREE.DoubleSide }));
  const gold = lam("gold", () => ({ color: "#f0b840" })), dark = lam("doorDark", () => ({ color: "#4a3a3a" }));
  const tap = (w0: number, d0: number, w1: number, d1: number, y1: number, x: number) => {
    const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setXYZ(i, x + p.getX(i) * (top ? w1 : w0), top ? y1 : 0, p.getZ(i) * (top ? d1 : d0)); }
    g.computeVertexNormals(); return g;
  };
  for (const s of [-1, 1]) {
    b.add(tap(18, 7, 14.5, 5.5, 22, s * 12), stone, m);
    b.add(boxGeo(V(s * 12 - 7.6, 21.6, -3.1), V(s * 12 + 7.6, 23.2, 3.1)), stone, m);
    b.add(boxGeo(V(s * 12 - 7.4, 20.6, -3.02), V(s * 12 + 7.4, 21.2, -2.9)), band, m);
    for (const px of [s * 6.5, s * 9.5]) {
      b.add(new THREE.CylinderGeometry(0.18, 0.24, 30, 8).translate(px, 15, -4.2), lam("pole", () => ({ color: "#8a5a34" })), m);
      b.add(new THREE.PlaneGeometry(3.2, 1.3).translate(px + 1.6, 28.4, -4.2), (px > 0) === (Math.abs(px) > 8) ? red : blue, m);
    }
  }
  b.add(boxGeo(V(-3.4, 0, -2.2), V(3.4, 15, 2.2)), stone, m);
  b.add(boxGeo(V(-3.8, 15, -2.4), V(3.8, 16.4, 2.4)), stone, m);
  b.add(boxGeo(V(-1.8, 0, -2.25), V(1.8, 9.5, -2.1)), dark, m);
  b.add(boxGeo(V(-3.6, 13.2, -2.32), V(3.6, 14.0, -2.2)), band, m);
  for (const s of [-1, 1]) {
    b.add(tap(1.8, 1.8, 1.0, 1.0, 19, s * 7).translate(0, 0, -11), stone, m);
    b.add(new THREE.ConeGeometry(0.72, 1.6, 4).rotateY(Math.PI / 4).translate(s * 7, 19.8, -11), gold, m);
  }
  b.add(boxGeo(V(-90, 0, 0), V(-20, 9, 4)), stone, m); b.add(boxGeo(V(20, 0, 0), V(90, 9, 4)), stone, m);
  b.build(root, true);
};
/** the work camp by the road: striped awnings on poles, water jars, baskets, a stack of cut blocks */
const buildCamp = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(EG), r = rng(77);
  const pole = lam("awnPole", () => ({ color: "#8a5a34" }));
  const cloths = [lam("awnA", () => ({ map: awningTex("awnA", "#d84a3a", "#f4ead2"), side: THREE.DoubleSide })), lam("awnB", () => ({ map: awningTex("awnB", "#2f7fd0", "#f4ead2"), side: THREE.DoubleSide })), lam("awnC", () => ({ map: awningTex("awnC", "#2fa59a", "#f6d36b"), side: THREE.DoubleSide }))];
  const clay = lam("clay", () => ({ color: "#c8743e" })), clay2 = lam("clay2", () => ({ color: "#a85a32" })), basket = lam("basket", () => ({ color: "#d9a85a" }));
  const block = lam("cutBlock", () => ({ map: rep(limeTex(), 1, 1), color: "#f0d8a8" }));
  const camps: [number, number, number][] = [[13, -30, 0], [15, 6, 1], [-14, 22, 2], [16, 48, 0], [-15, -12, 1], [14, 82, 2], [-16, 70, 0], [17, 120, 1]];
  for (const [x, z, k] of camps) {
    const w = 4.2, d = 3.2, y0 = hgt(x, z);
    if (inTheWay(EG[0] + x - w, EG[0] + x + w, D0, D0 + 3, EG[2] + z - d, EG[2] + z + d, true)) continue;
    for (const [dx, dz, h] of [[-w / 2, -d / 2, 2.2], [w / 2, -d / 2, 2.2], [-w / 2, d / 2, 2.7], [w / 2, d / 2, 2.7]] as const)
      b.add(new THREE.CylinderGeometry(0.05, 0.06, h, 6).translate(x + dx, y0 + h / 2, z + dz), pole, m);
    b.add(quad(V(x - w / 2 - 0.2, y0 + 2.2, z - d / 2 - 0.3), V(x + w / 2 + 0.2, y0 + 2.2, z - d / 2 - 0.3), V(x + w / 2 + 0.2, y0 + 2.7, z + d / 2 + 0.2), V(x - w / 2 - 0.2, y0 + 2.7, z + d / 2 + 0.2), 2, 2), cloths[k], m);
    for (let j = 0; j < 5; j++) { const s = 0.9 + r() * 0.4; b.add(jarGeo(AMPHORA).scale(s, s, s).translate(x - 1.2 + j * 0.5 + r() * 0.2, y0, z + (r() - 0.5) * 1.6), j % 2 ? clay : clay2, m); }
    b.add(jarGeo([[0, 0], [0.32, 0.02], [0.36, 0.3], [0.33, 0.34]], 14).translate(x + 1.3, y0, z - 0.6), basket, m);
  }
  for (const [x, z] of [[-11, -38], [-12, 40], [12, 26]] as const) {
    const y0 = hgt(x, z);
    if (inTheWay(EG[0] + x - 2, EG[0] + x + 2, D0, D0 + 2.5, EG[2] + z - 2, EG[2] + z + 2, true)) continue;
    for (let k = 0; k < 5; k++) b.add(boxGeo(V(x - 1.6 + (k % 3) * 1.1, y0 + Math.floor(k / 3) * 0.8, z - 0.5), V(x - 0.6 + (k % 3) * 1.1, y0 + 0.78 + Math.floor(k / 3) * 0.8, z + 0.5)), block, m);
  }
  b.build(root, true);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  const clay = lam("clay", () => ({ color: "#c8743e" })), clay2 = lam("clay2", () => ({ color: "#a85a32" }));
  if (name === "jars") {
    b.add(jarGeo(AMPHORA).scale(1.3, 1.3, 1.3), clay, I); b.add(jarGeo(AMPHORA).scale(1.1, 1.1, 1.1).translate(0.55, 0, 0.25), clay2, I);
    b.add(jarGeo(POT).translate(-0.5, 0, 0.3), clay2, I);
  } else if (name === "rock") {
    b.add(new THREE.DodecahedronGeometry(0.8, 0).scale(1.4, 0.7, 1).translate(0, 0.25, 0), lam("sandRock", () => ({ map: rep(limeTex(), 1, 1), color: "#d6a070" })), I);
  } else if (name === "palm") {
    palm(b, 0, -0.1, 0, 1, 911);
  } else if (name === "coil") {
    b.add(new THREE.TorusGeometry(0.32, 0.06, 8, 24).rotateX(Math.PI / 2).translate(0, 0.06, 0), lam("rope", () => ({ color: "#c9a46a" })), I);
    b.add(new THREE.TorusGeometry(0.26, 0.06, 8, 24).rotateX(Math.PI / 2).translate(0.03, 0.17, 0), lam("rope", () => ({ color: "#c9a46a" })), I);
    b.add(jarGeo(AMPHORA).translate(0.75, 0, -0.1), clay, I);
  } else if (name === "pot") {
    b.add(jarGeo(POT).scale(1.4, 1.4, 1.4), clay2, I); b.add(jarGeo(AMPHORA).translate(0.45, 0, 0.2), clay, I);
  } else if (name === "flask") {
    const glass = lam("labGlass", () => ({ color: "#cfe9f2" })), water = lam("labWater", () => ({ color: "#5fb2e0" }));
    b.add(jarGeo([[0, 0], [0.06, 0], [0.06, 0.16], [0.07, 0.17]], 16), glass, I);
    b.add(jarGeo([[0, 0.005], [0.055, 0.005], [0.055, 0.09]], 16), water, I);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(name === "palm" ? s : s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the tomb chamber ----------------
const buildTomb = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(TOMB);
  const wall = lam("tombWall", () => ({ map: tombWallTex() })), ceil = lam("starCeil", () => ({ map: rep(starCeilTex(), 3, 3) }));
  const floor = lam("tombFloor", () => ({ map: rep(limeTex(), 3, 3), color: "#c9a878" }));
  const X = 3.2, Z0 = -4.2, Z1 = 3.0, H = 3.2;
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0)), ceil, m);
  b.add(quad(V(X, 0, Z1), V(-X, 0, Z1), V(-X, H, Z1), V(X, H, Z1), 2, 1), wall, m);
  b.add(quad(V(-X, 0, Z0), V(-X, 0, Z1), V(-X, H, Z1), V(-X, H, Z0), 2.4, 1), wall, m);
  b.add(quad(V(X, 0, Z1), V(X, 0, Z0), V(X, H, Z0), V(X, H, Z1), 2.4, 1), wall, m);
  // the painting on the back wall, a frame of darker plaster round it
  b.add(new THREE.PlaneGeometry(3.6, 1.92).rotateY(Math.PI).translate(0, 1.62, Z1 - 0.035), lam("mural", () => ({ map: muralTex() })), m);
  b.add(boxGeo(V(-1.9, 0.6, Z1 - 0.02), V(1.9, 2.64, Z1)), lam("muralFrame", () => ({ color: "#8a4a2c" })), m);
  // a crate with the lantern, a sketch easel, a pickaxe leaning on the wall
  const crate = lam("crate", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#b8865a" }));
  box(b, m, 1.25, 0, 1.0, 2.05, 0.7, 1.7, crate);
  const lx = 1.62, ly = 0.7, lz = 1.32;
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 14).translate(lx, ly + 0.04, lz), brass(), m);
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.26, 14).translate(lx, ly + 0.21, lz), glow("lantern", "#ffcf80", 3.0), m);
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14).translate(lx, ly + 0.36, lz), brass(), m);
  b.add(new THREE.TorusGeometry(0.07, 0.01, 6, 14, Math.PI).translate(lx, ly + 0.38, lz), brass(), m);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 6).rotateZ(s * 0.18).translate(-2.4 + s * 0.15, 0.8, 2.2), woodD(), m);
  box(b, m, -2.85, 0.9, 2.1, -1.95, 1.6, 2.14, lam("sketch", () => ({ color: "#f4ecd8" })));
  b.build(root, false);
  // lantern glow: on the wall behind, on the floor, round the chimney
  glowPlane(root, [TOMB[0] + 1.6, TOMB[1] + 1.4, TOMB[2] + Z1 - 0.03], 2.6, 2.0, false, 0.4);
  glowPlane(root, [TOMB[0] + 1.3, TOMB[1] + 0.01, TOMB[2] + 0.9], 3.0, 2.4, true, 0.35);
  glowPlane(root, [TOMB[0] + 2.0, TOMB[1] + 1.2, TOMB[2] + 1.3], 1.0, 1.0, false, 0.6, -Math.PI / 2);
};

// ---------------- the lab (a panelled room, bench, window behind it) ----------------
const buildLab = (root: THREE.Object3D) => {
  const b = new Batch(), o = LAB, m = at(o);
  const paper = lam("labPaper", () => ({ color: "#dfeae4" })), wains = lam("labWains", () => ({ color: "#5f7f8a" }));
  const floor = lam("labFloor", () => ({ map: rep(planksHD(), 1.5, 1.5), color: "#d8c0a0" })), ceil = lam("labCeil", () => ({ color: "#eef0ea" }));
  const trim = lam("labTrim", () => ({ color: "#f4f4ee" })), outer = lam("labOuter", () => ({ color: "#9a5a44" }));
  b.add(boxGeo(V(-2.8, -0.1, -3.8), V(2.8, 0, 2.6)), floor, m);
  b.add(quad(V(-2.8, 3.2, 2.6), V(2.8, 3.2, 2.6), V(2.8, 3.2, -3.8), V(-2.8, 3.2, -3.8)), ceil, m);
  const inside = (x0: number, x1: number, y0: number, y1: number) =>
    b.add(quad(V(x1, y0, 2.4), V(x0, y0, 2.4), V(x0, y1, 2.4), V(x1, y1, 2.4), (x1 - x0) / 2.5, (y1 - y0) / 3.2), y1 <= 0.95 ? wains : paper, m);
  inside(-2.6, -1.3, 0.95, 3.2); inside(1.3, 2.6, 0.95, 3.2); inside(-1.3, 1.3, 2.5, 3.2); inside(-2.6, 2.6, 0, 0.95);
  for (const s of [-1, 1]) {
    const x = s * 2.6;
    b.add(s < 0 ? quad(V(x, 0.95, -3.8), V(x, 0.95, 2.4), V(x, 3.2, 2.4), V(x, 3.2, -3.8), 2.5, 1) : quad(V(x, 0.95, 2.4), V(x, 0.95, -3.8), V(x, 3.2, -3.8), V(x, 3.2, 2.4), 2.5, 1), paper, m);
    b.add(s < 0 ? quad(V(x, 0, -3.8), V(x, 0, 2.4), V(x, 0.95, 2.4), V(x, 0.95, -3.8)) : quad(V(x, 0, 2.4), V(x, 0, -3.8), V(x, 0.95, -3.8), V(x, 0.95, 2.4)), wains, m);
    b.add(boxGeo(V(s < 0 ? -2.62 : 2.52, 0.92, -3.8), V(s < 0 ? -2.52 : 2.62, 1.0, 2.4)), trim, m);
  }
  for (const [x0, x1, y0, y1] of [[-1.38, -1.3, 0.95, 2.58], [1.3, 1.38, 0.95, 2.58], [-1.38, 1.38, 2.5, 2.58], [-1.45, 1.45, 0.9, 0.98], [-0.03, 0.03, 0.98, 2.5], [-1.3, 1.3, 1.72, 1.77]] as const)
    b.add(boxGeo(V(x0, y0, 2.36), V(x1, y1, 2.62)), trim, m);
  b.add(quad(V(1.3, 0.95, 2.47), V(-1.3, 0.95, 2.47), V(-1.3, 2.5, 2.47), V(1.3, 2.5, 2.47)), lam("labView", () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: dayView() })), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -2.8 : 2.6, 0, -3.8), V(s < 0 ? -2.6 : 2.8, 3.6, 2.62), 2), outer, m);
  b.add(boxGeo(V(-2.8, 0, 2.62), V(2.8, 3.6, 2.8), 2), outer, m);
  b.add(boxGeo(V(-2.8, 0, -4.0), V(2.8, 3.6, -3.8), 2), outer, m);
  // the bench: a pale worktop on dark legs
  const top = lam("benchTop", () => ({ color: "#eae6da" }));
  b.add(boxGeo(V(-1.15, BENCH_Y - 0.05, 0.12), V(1.15, BENCH_Y, 0.98)), top, m);
  b.add(boxGeo(V(-1.12, 0, 0.15), V(1.12, BENCH_Y - 0.05, 0.22)), lam("benchFront", () => ({ color: "#4f6f7a" })), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.1 - 0.04, 0, 0.15), V(s * 1.1 + 0.04, BENCH_Y - 0.05, 0.95)), woodD(), m);
  // shelves of sand jars on the left wall, a pinboard with a graph, a watering can and a beaker on the bench
  const shelf = woodD(), jars = ["#e8cc96", "#c49a64", "#9a7048", "#f0dcb0"];
  for (const y of [1.45, 1.95]) {
    b.add(boxGeo(V(-2.58, y, -1.6), V(-2.28, y + 0.04, 0.6)), shelf, m);
    for (let i = 0; i < 7; i++) {
      b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 12).translate(-2.43, y + 0.14, -1.45 + i * 0.3), lam("labGlass", () => ({ color: "#cfe9f2" })), m);
      b.add(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 12).translate(-2.43, y + 0.1, -1.45 + i * 0.3), lam("jarSand" + (i % 4), () => ({ color: jars[i % 4] })), m);
    }
  }
  b.add(new THREE.PlaneGeometry(0.9, 0.6).rotateY(Math.PI).translate(-1.85, 1.7, 2.38), lam("pinboard", () => ({ map: graphTex() })), m);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 16).translate(0.95, BENCH_Y + 0.08, 0.3), lam("labGlass", () => ({ color: "#cfe9f2" })), m);
  b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 16).translate(0.95, BENCH_Y + 0.05, 0.3), lam("labWater", () => ({ color: "#5fb2e0" })), m);
  const can = lam("wateringCan", () => ({ color: "#2fa59a" }));
  b.add(new THREE.CylinderGeometry(0.09, 0.1, 0.18, 16).translate(-0.98, BENCH_Y + 0.09, 0.8), can, m);
  b.add(new THREE.CylinderGeometry(0.012, 0.02, 0.24, 8).rotateZ(-0.9).translate(-0.86, BENCH_Y + 0.17, 0.8), can, m);
  // a window glow on the floor and the bench (the visible light source is the window)
  b.build(root, false);
  glowPlane(root, [LAB[0], LAB[1] + 0.012, LAB[2] + 1.6], 3.0, 2.2, true, 0.18);
};
const graphTex = () => ctex("graphSheet", 512, 340, (g) => {
  g.fillStyle = "#c8a070"; g.fillRect(0, 0, 512, 340);
  g.fillStyle = "#fbfaf4"; g.fillRect(40, 30, 300, 270); g.fillRect(360, 40, 120, 160);
  g.strokeStyle = "rgba(80,120,200,0.25)"; g.lineWidth = 1;
  for (let x = 40; x <= 340; x += 20) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 300); g.stroke(); }
  for (let y = 30; y <= 300; y += 20) { g.beginPath(); g.moveTo(40, y); g.lineTo(340, y); g.stroke(); }
  g.strokeStyle = "#241726"; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 50); g.lineTo(60, 280); g.lineTo(330, 280); g.stroke();
  g.strokeStyle = "#d6323a"; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 120); g.quadraticCurveTo(160, 260, 210, 210); g.quadraticCurveTo(270, 140, 330, 70); g.stroke();
  for (const [x, y] of [[90, 160], [130, 210], [170, 236], [210, 210], [250, 160], [300, 100]]) { g.fillStyle = "#2f5fa8"; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
  g.fillStyle = "#e8cc96"; g.beginPath(); g.ellipse(420, 140, 40, 26, 0, 0, TAU); g.fill();
  g.fillStyle = "#d6323a"; g.beginPath(); g.arc(200, 26, 8, 0, TAU); g.fill(); g.beginPath(); g.arc(420, 36, 8, 0, TAU); g.fill();
});

// ---------------- water (the Nile) ----------------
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
        float s = sin(p.y * 0.9 + p.x * 0.3 + wTime * 1.4 + wn(p * 0.2) * 5.0);
        float lod = 1.0 - smoothstep(60.0, 260.0, wd);
        c = mix(c, wTrough, smoothstep(-0.5, -0.95, s) * 0.5 * lod * wAmp);
        c = mix(c, wCrest, smoothstep(0.8, 0.95, s) * smoothstep(0.45, 0.7, wn(p * 0.15 + wTime * 0.05)) * lod * wAmp);
        // the far bank's palms and the sky mirrored in the flat parts
        c = mix(c, mix(mFar, mNear, smoothstep(0.0, 0.2, el)), 0.35 * (1.0 - lod * 0.5));
        diffuseColor.rgb = c;`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
  };
  m.customProgramCacheKey = () => "nile";
  return m;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, _kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildDesert(root);
  buildTomb(root);
  buildLab(root);
};

// ---------------- posed props ----------------
type Mini = { g: THREE.Group; heap: THREE.Mesh; str: THREE.Mesh; ptr: THREE.Mesh };
export class ShortProps {
  group = new THREE.Group();
  WU = makeWaterU();
  sledge = new Sledge();
  private minis: Mini[] = [];
  private trays: THREE.Group;
  private sand2: THREE.MeshLambertMaterial;
  private puddle: THREE.Mesh;
  private castles: THREE.Group;
  private cParts: { tower: THREE.Mesh; base: THREE.Mesh; pile: THREE.Mesh; pud?: THREE.Mesh }[] = [];
  constructor() {
    const G = this.group;
    const nile = new THREE.Mesh(new THREE.PlaneGeometry(36, 1200, 8, 60).rotateX(-Math.PI / 2), waterMat(this.WU));
    nile.position.set(EG[0] - 64, D0 - 0.28, EG[2] + 100); nile.receiveShadow = true; nile.layers.set(NOINK); G.add(nile);
    G.add(this.sledge.group);
    // ---- the lab trays (static per shot) and the tiny sledges ----
    this.trays = new THREE.Group(); G.add(this.trays);
    const tb = new Batch(), m = at(LAB), rim = lam("trayRim", () => ({ color: "#9a6a44" }));
    const sand1 = sandFlat("traySand1", "#ecd09c");
    this.sand2 = twoTone(new THREE.MeshLambertMaterial({ map: rep(heapTex(), 2, 1), color: "#b88a56" }));
    TRAYS.forEach(([x, z], i) => {
      const x0 = x - TRAY_W / 2, x1 = x + TRAY_W / 2, z0 = z - TRAY_D / 2, z1 = z + TRAY_D / 2, y = BENCH_Y;
      box(tb, m, x0, y, z0, x1, y + 0.012, z1, rim);
      for (const [a, c, d, e] of [[x0, z0, x1, z0 + 0.015], [x0, z1 - 0.015, x1, z1], [x0, z0, x0 + 0.015, z1], [x1 - 0.015, z0, x1, z1]] as const) box(tb, m, a, y, c, d, y + 0.05, e, rim);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(TRAY_W - 0.03, TRAY_D - 0.03).rotateX(-Math.PI / 2), i ? this.sand2 : sand1);
      s.position.set(LAB[0] + x, LAB[1] + y + 0.035, LAB[2] + z); s.receiveShadow = true; this.trays.add(s);
      // the force gauge at the -x end: a body, a scale and a red pointer
      const gx = x0 - 0.12;
      box(tb, m, gx - 0.09, y, z - 0.025, gx + 0.09, y + 0.05, z + 0.025, lam("gauge", () => ({ color: "#e8e4d8" })));
      box(tb, m, gx - 0.07, y + 0.05, z - 0.026, gx + 0.07, y + 0.052, z + 0.026, lam("gaugeScale", () => ({ color: "#2f5fa8" })));
    });
    tb.build(this.trays, true);
    this.puddle = new THREE.Mesh(new THREE.PlaneGeometry(TRAY_W - 0.06, TRAY_D - 0.06).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#cfe6f2", transparent: true, opacity: 0, depthWrite: false }));
    this.puddle.position.set(LAB[0] + TRAYS[1][0], LAB[1] + BENCH_Y + 0.0365, LAB[2] + TRAYS[1][1]); this.puddle.layers.set(NOINK); this.trays.add(this.puddle);
    const mw = lam("miniWood", () => ({ color: "#b07a4c" })), lead = lam("miniLead", () => ({ color: "#6a7080" })), cord = lam("miniCord", () => ({ color: "#f4ead2" }));
    const hs = sandFlat("traySand1", "#ecd09c");
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group(), mb = new Batch(), I = new THREE.Matrix4();
      for (const s of [-1, 1]) { mb.add(boxGeo(V(-0.06, 0, s * 0.03 - 0.006), V(0.06, 0.012, s * 0.03 + 0.006)), mw, I); mb.add(new THREE.BoxGeometry(0.02, 0.01, 0.012).rotateZ(0.7).translate(-0.066, 0.01, s * 0.03), mw, I); }
      mb.add(boxGeo(V(-0.055, 0.012, -0.04), V(0.055, 0.02, 0.04)), mw, I);
      mb.add(boxGeo(V(-0.035, 0.02, -0.028), V(0.035, 0.05, 0.028)), lead, I);
      mb.build(g, true);
      const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2), hs); heap.castShadow = true; g.add(heap);
      const str = new THREE.Mesh(new THREE.BoxGeometry(1, 0.003, 0.003), cord); str.layers.set(NOINK); G.add(str);
      const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.004, 0.03), new THREE.MeshBasicMaterial({ color: "#e0303a" }));
      G.add(ptr); G.add(g);
      this.minis.push({ g, heap, str, ptr });
    }
    // ---- the sandcastles (shot 13) ----
    this.castles = new THREE.Group(); G.add(this.castles);
    const cols = ["#ecd09c", "#c49460", "#94683e"];
    CASTLES.forEach(([x, z], i) => {
      const mat = sandFlat("castle" + i, cols[i]);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.07, 18).translate(0, 0.035, 0), mat);
      const tower = new THREE.Mesh(towerGeo(), mat);
      const pile = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.06, 18).translate(0, 0.03, 0), mat);
      for (const o of [base, tower, pile]) { o.position.set(LAB[0] + x, LAB[1] + BENCH_Y, LAB[2] + z); o.castShadow = true; o.receiveShadow = true; this.castles.add(o); }
      const part: (typeof this.cParts)[number] = { tower, base, pile };
      if (i === 2) {
        const pud = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#a8d2e8", transparent: true, opacity: 0, depthWrite: false }));
        pud.position.set(LAB[0] + x, LAB[1] + BENCH_Y + 0.002, LAB[2] + z); pud.layers.set(NOINK); this.castles.add(pud); part.pud = pud;
      }
      this.cParts.push(part);
    });
  }
  update(id: number, p: PropPose, t: number) {
    const U = this.WU;
    U.wTime.value = t; U.wAmp.value = p.amp;
    this.sledge.update(p);
    const castles = id === 13;
    this.castles.visible = castles; this.trays.visible = !castles;
    // tray 2: damp, or soaked with a shine of standing water (shot 10)
    this.sand2.color.set(id === 10 ? new THREE.Color("#b88a56").lerp(new THREE.Color("#7a5434"), p.soak) : new THREE.Color("#b88a56"));
    (this.puddle.material as THREE.MeshBasicMaterial).opacity = id === 10 ? 0.55 * p.soak : 0;
    TRAYS.forEach(([x, z], i) => {
      const M = this.minis[i], s = i ? p.s2 : p.s1, h = i ? p.h2 : p.h1, sink = i ? p.sink : 0;
      M.g.visible = M.str.visible = M.ptr.visible = !castles;
      const sx = x + TRAY_W / 2 - 0.1 - s * (TRAY_W - 0.24), y = BENCH_Y + 0.036 - 0.022 * sink;
      M.g.position.set(LAB[0] + sx, LAB[1] + y, LAB[2] + z); M.g.rotation.z = -0.12 * sink;
      M.heap.visible = h > 0.02;
      M.heap.scale.set(0.012 + 0.03 * h, 0.006 + 0.022 * h, 0.05 + 0.012 * h); M.heap.position.set(-0.075 - 0.02 * h, 0, 0);
      // the string runs from the sledge's nose to the gauge
      const gx = x - TRAY_W / 2 - 0.12, x0 = sx - 0.07, x1 = gx + 0.09;
      M.str.position.set(LAB[0] + (x0 + x1) / 2, LAB[1] + BENCH_Y + 0.048, LAB[2] + z); M.str.scale.x = Math.max(0.01, x0 - x1);
      // the gauge's pointer: how hard the pull is (dry tray high, damp tray about half)
      const force = i ? (id === 10 ? 0.5 + 0.5 * p.sink : 0.42) : 0.35 + 0.55 * Math.min(1, h);
      M.ptr.position.set(LAB[0] + gx - 0.06 + 0.12 * force, LAB[1] + BENCH_Y + 0.054, LAB[2] + z);
    });
    // sandcastles: dry crumbles into a cone, soaked slumps flat into a puddle, damp holds
    this.cParts.forEach((c, i) => {
      const k = i === 0 ? p.crumble : i === 2 ? p.slump : 0;
      c.tower.scale.set(1 + 0.5 * k, Math.max(0.05, 1 - 0.95 * k), 1 + 0.5 * k);
      c.base.scale.set(1 + 0.6 * k, Math.max(0.2, 1 - 0.6 * k), 1 + 0.6 * k);
      c.pile.visible = k > 0.05; c.pile.scale.set(0.5 + 0.8 * k, 0.4 + 1.2 * k * (i === 2 ? 0.3 : 1), 0.5 + 0.8 * k);
      if (c.pud) (c.pud.material as THREE.MeshBasicMaterial).opacity = 0.2 + 0.5 * k;
    });
  }
}
const sandFlat = (key: string, col: string) => lam(key, () => ({ map: rep(heapTex(), 2, 2), color: col }));
/** a little castle: a tower with a crenellated top on the base */
const towerGeo = () => {
  const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.045, 0.055, 0.11, 16).translate(0, 0.125, 0)];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; parts.push(new THREE.BoxGeometry(0.022, 0.022, 0.022).translate(0.036 * Math.cos(a), 0.19, 0.036 * Math.sin(a))); }
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; parts.push(new THREE.ConeGeometry(0.02, 0.05, 8).translate(0.075 * Math.cos(a), 0.095, 0.075 * Math.sin(a))); }
  const out = new THREE.BufferGeometry(), pos: number[] = [], nor: number[] = [];
  for (const g of parts) { const n = g.index ? g.toNonIndexed() : g; pos.push(...(n.attributes.position.array as Float32Array)); nor.push(...(n.attributes.normal.array as Float32Array)); }
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  const uv = new Float32Array((pos.length / 3) * 2); for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3] * 10; uv[i * 2 + 1] = pos[i * 3 + 1] * 10; }
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return out;
};
