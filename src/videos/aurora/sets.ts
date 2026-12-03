// The sets of "Powered by the Sky", our own cartoon versions: a Boston telegraph office at night (a small clapboard
// building on a cobbled street of brick and plaster houses, its desk with the key, the sounder, the paper-tape register
// and a battery of glass jars, a window looking out at the street), the pole line carrying the wire out of town toward
// Portland, Portland's office (same kind of room, green walls), Carrington's garden in England (day: brick wall,
// flower beds, his telescope projecting the Sun onto a board on an easel), a miners' camp in the Rocky Mountains
// (tents, a campfire, pines, snowy peaks), a space-weather room today, and power pylons today.
// Posed per frame (story.ts propPose): the battery wires, the key levers, the sounder arms, the window glow.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, Kit, Ray, setSight, inTheWay, house } from "./build";
import { ctex, grassHD, rng, cobbleHD, planksHD, brick, rep } from "./paint";
import { D0, BOS, POR, ENG, CAMP, ROOM, PYL, POLE_Z, POLE_DX, POLE_H, KEY, SOUNDER, REGISTER, BATTERY, DESK_Y, BOARD, PropPose, V3 } from "./story";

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
const earthTex = () => ctex("campEarth", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a6248"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,190,0.14)" : "rgba(40,30,20,0.16)"; g.fillRect(r() * 1024, r() * 1024, 4, 3); }
  for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(90,120,60,0.35)"; g.fillRect(r() * 1024, r() * 1024, 10, 6); }
});
/** the Sun's image on Carrington's board: a warm disc with a group of dark spots (the flare patches are drawn by cast.ts) */
const sunBoard = () => ctex("sunBoard", 512, 512, (g) => {
  g.fillStyle = "#f7f2e6"; g.fillRect(0, 0, 512, 512);
  const grd = g.createRadialGradient(256, 256, 40, 256, 256, 210);
  grd.addColorStop(0, "#ffd060"); grd.addColorStop(0.75, "#f6982a"); grd.addColorStop(1, "#d8641e");
  g.fillStyle = grd; g.beginPath(); g.arc(256, 256, 210, 0, TAU); g.fill();
  g.strokeStyle = "#5a3a22"; g.lineWidth = 6; g.stroke();
  // the spot group: dark cores with lighter rims
  for (const [x, y, s] of [[300, 220, 26], [336, 236, 18], [270, 244, 14], [318, 262, 12], [356, 214, 9], [250, 214, 8], [190, 320, 12]] as const) {
    g.fillStyle = "#b07a40"; g.beginPath(); g.ellipse(x, y, s * 1.6, s * 1.3, 0.3, 0, TAU); g.fill();
    g.fillStyle = "#3a2418"; g.beginPath(); g.ellipse(x, y, s, s * 0.8, 0.3, 0, TAU); g.fill();
  }
  // his pencil grid lines
  g.strokeStyle = "rgba(60,50,40,0.35)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 482); g.moveTo(30, 256); g.lineTo(482, 256); g.stroke();
});
/** a wall screen today: the Sun in false colour with loops, and a little line graph (no text) */
const screenTex = (k: number) => ctex("screen" + k, 512, 320, (g, r) => {
  g.fillStyle = "#0c1424"; g.fillRect(0, 0, 512, 320);
  if (k % 2 === 0) {
    const grd = g.createRadialGradient(256, 160, 20, 256, 160, 130);
    grd.addColorStop(0, "#fff0a0"); grd.addColorStop(0.7, "#ff9a2a"); grd.addColorStop(1, "#c8401a");
    g.fillStyle = grd; g.beginPath(); g.arc(256, 160, 125, 0, TAU); g.fill();
    g.strokeStyle = "#ffe08a"; g.lineWidth = 5;
    for (let i = 0; i < 4; i++) { const a = r() * TAU; g.beginPath(); g.arc(256 + 125 * Math.cos(a), 160 + 125 * Math.sin(a), 22 + r() * 18, a + 0.4, a + Math.PI - 0.4); g.stroke(); }
  } else {
    g.strokeStyle = "#2a3a5a"; g.lineWidth = 2;
    for (let y = 40; y < 320; y += 40) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
    for (const [col, ph] of [["#4ae8a0", 0], ["#ffb02a", 1.7]] as const) {
      g.strokeStyle = col; g.lineWidth = 6; g.beginPath();
      for (let x = 20; x <= 492; x += 8) { const y = 200 - 60 * Math.sin(x * 0.02 + ph) - (x > 360 ? (x - 360) * 0.9 : 0) * (ph ? 1 : 0.4); x === 20 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
  }
});

/** the street at night through the office window: deep blue sky, stars, green-red aurora curtains, dark roofs, lit windows */
const nightView = () => ctex("nightView", 1024, 612, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 612);
  sky.addColorStop(0, "#0a1230"); sky.addColorStop(0.7, "#1d2f60"); sky.addColorStop(1, "#2e4470");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 612);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(230,236,255,${0.4 + 0.6 * r()})`; g.fillRect(r() * 1024, r() * 360, 2, 2); }
  for (let x = 0; x < 1024; x += 3) {
    const base = 330 + 40 * Math.sin(x * 0.006) + 20 * Math.sin(x * 0.021), h = 170 + 70 * Math.sin(x * 0.011 + 1), a = 0.35 + 0.35 * Math.sin(x * 0.19) ** 2;
    const gr = g.createLinearGradient(0, base - h, 0, base);
    gr.addColorStop(0, "rgba(230,70,130,0)"); gr.addColorStop(0.45, `rgba(225,80,130,${0.5 * a})`); gr.addColorStop(0.8, `rgba(70,240,160,${a})`); gr.addColorStop(1, "rgba(70,240,160,0)");
    g.fillStyle = gr; g.fillRect(x, base - h, 3, h);
  }
  // rooftops across the street
  g.fillStyle = "#121a30";
  let x = -20;
  while (x < 1024) { const w = 150 + r() * 90, h = 120 + r() * 70; g.beginPath(); g.moveTo(x, 612); g.lineTo(x, 612 - h); g.lineTo(x + w / 2, 612 - h - 70); g.lineTo(x + w, 612 - h); g.lineTo(x + w, 612); g.fill();
    for (let k = 0; k < 2; k++) if (r() < 0.7) { g.fillStyle = "#ffcf80"; g.fillRect(x + 25 + k * (w / 2), 612 - h + 30, 22, 30); g.fillStyle = "#121a30"; }
    x += w + 6; }
});

// ---------------- materials ----------------
const glow = (key: string, col: string, k: number) => {
  const c = new THREE.Color(col).multiplyScalar(k);
  return lam("glow" + key, () => ({ color: "#000000", emissive: c }));
};
const wood = () => lam("deskWood", () => ({ color: "#8a5a36" }));
const woodD = () => lam("deskWoodD", () => ({ color: "#5a3a22" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const iron = () => lam("iron", () => ({ color: "#3a3f4a" }));
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);

// ---------------- a telegraph office ----------------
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
  // the night outside as seen through the window (faces into the room only): sky, aurora curtains, rooftops
  b.add(quad(V(1.3, 0.95, 2.47), V(-1.3, 0.95, 2.47), V(-1.3, 2.5, 2.47), V(1.3, 2.5, 2.47)), lam("nightView", () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: nightView() })), m);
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
  // instruments (static parts): key base + knob post, sounder base + coils + posts, register box + tape reel, battery jars
  const K = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  b.add(boxGeo(V(...K(KEY, [-0.1, 0, -0.06])), V(...K(KEY, [0.1, 0.03, 0.06]))), woodD(), m);
  b.add(boxGeo(V(...K(SOUNDER, [-0.13, 0, -0.08])), V(...K(SOUNDER, [0.13, 0.03, 0.08]))), woodD(), m);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 12).translate(SOUNDER[0] + s * 0.04, DESK_Y + 0.08, SOUNDER[2]), brass(), m);
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8).translate(SOUNDER[0] - 0.1, DESK_Y + 0.1, SOUNDER[2]), brass(), m);
  b.add(boxGeo(V(...K(REGISTER, [-0.14, 0, -0.1])), V(...K(REGISTER, [0.14, 0.2, 0.1]))), lam("register", () => ({ color: "#4a3426" })), m);
  b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16).rotateX(Math.PI / 2).translate(REGISTER[0], DESK_Y + 0.26, REGISTER[2] + 0.02), brass(), m);
  b.add(boxGeo(V(REGISTER[0] - 0.03, DESK_Y + 0.2, REGISTER[2] - 0.01), V(REGISTER[0] + 0.03, DESK_Y + 0.26, REGISTER[2] + 0.05)), brass(), m);
  // paper tape out of the register, across the desk toward the camera
  b.add(quad(V(REGISTER[0] - 0.015, DESK_Y + 0.003, REGISTER[2] - 0.1), V(REGISTER[0] + 0.015, DESK_Y + 0.003, REGISTER[2] - 0.1), V(REGISTER[0] + 0.03, DESK_Y + 0.003, REGISTER[2] - 0.36), V(REGISTER[0] - 0.03, DESK_Y + 0.003, REGISTER[2] - 0.36)), lam("tape", () => ({ color: "#f4ecd8" })), m);
  const jarM = lam("jarGlass", () => ({ color: "#9fcfc4", transparent: true, opacity: 0.75 })), zinc = lam("zinc", () => ({ color: "#9aa0a8" }));
  for (let k = 0; k < 3; k++) {
    const x = BATTERY[0] - 0.12 + k * 0.12;
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14).translate(x, DESK_Y + 0.08, BATTERY[2]), jarM, m);
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8).translate(x, DESK_Y + 0.19, BATTERY[2]), zinc, m);
  }
  b.add(boxGeo(V(BATTERY[0] - 0.19, DESK_Y, BATTERY[2] - 0.07), V(BATTERY[0] + 0.19, DESK_Y + 0.01, BATTERY[2] + 0.07)), woodD(), m);
  // wires along the desk from key to sounder to register; the lead-in wire up the wall to the window top
  const cu = lam("copperWire", () => ({ color: "#b8643a" }));
  const run = (a: V3, c: V3) => {
    const A = V(...a), C = V(...c), L = A.distanceTo(C);
    const g = new THREE.CylinderGeometry(0.008, 0.008, L, 6).translate(0, L / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), C.clone().sub(A).normalize());
    b.add(g, cu, m.clone().multiply(new THREE.Matrix4().compose(A, q, V(1, 1, 1))));
  };
  run([KEY[0] + 0.1, DESK_Y + 0.02, KEY[2]], [SOUNDER[0] - 0.13, DESK_Y + 0.02, SOUNDER[2]]);
  run([SOUNDER[0] + 0.13, DESK_Y + 0.02, SOUNDER[2]], [REGISTER[0] - 0.14, DESK_Y + 0.02, REGISTER[2]]);
  run([REGISTER[0], DESK_Y + 0.02, REGISTER[2] + 0.1], [REGISTER[0], DESK_Y + 0.02, 1.0]);
  // oil lamp on the desk (glowing chimney), a wall clock, a shelf with ledgers
  const lampAt: V3 = [0.92, DESK_Y, 0.4];
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 14).translate(lampAt[0], DESK_Y + 0.06, lampAt[2]), brass(), m);
  b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.2, 14).translate(lampAt[0], DESK_Y + 0.22, lampAt[2]), glow("lamp", "#ffcf80", 2.2), m);
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24).rotateX(Math.PI / 2).translate(-1.9, 2.4, 2.37), lam("clockFace", () => ({ color: "#f4ecd8" })), m);
  b.add(boxGeo(V(-2.55, 1.5, -1.6), V(-2.25, 1.54, 0.2)), woodD(), m);
  const books = ["#8a2e26", "#2f4a6a", "#5a6a3a", "#6b4428"];
  for (let i = 0; i < 9; i++) b.add(boxGeo(V(-2.53, 1.54, -1.55 + i * 0.18), V(-2.3, 1.82 - (i % 3) * 0.04, -1.42 + i * 0.18)), lam("book" + (i % 4), () => ({ color: books[i % 4] })), m);
  b.build(root, false);
};

// ---------------- telegraph poles + wires ----------------
const poles = (b: Batch, x0: number, x1: number, z: number, y0 = D0) => {
  const pm = lam("pole", () => ({ color: "#6b4a30" })), ins = lam("insulator", () => ({ color: "#7ab0a8" })), wm = lam("wire", () => ({ color: "#2a2a30" }));
  const xs: number[] = [];
  for (let x = x0; x <= x1; x += POLE_DX) xs.push(x);
  for (const x of xs) {
    if (inTheWay(x - 0.8, x + 0.8, y0, y0 + POLE_H, z - 0.8, z + 0.8, true)) continue;
    b.add(new THREE.CylinderGeometry(0.1, 0.13, POLE_H, 10).translate(x, y0 + POLE_H / 2, z), pm);
    b.add(boxGeo(V(x - 0.07, y0 + POLE_H - 0.55, z - 0.75), V(x + 0.07, y0 + POLE_H - 0.43, z + 0.75)), pm);
    for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10).translate(x, y0 + POLE_H - 0.36, z + s * 0.6), ins);
  }
  for (let i = 0; i + 1 < xs.length; i++) for (const s of [-1, 1]) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(V(xs[i] + (xs[i + 1] - xs[i]) * u, y0 + POLE_H - 0.3 - 0.35 * 4 * u * (1 - u), z + s * 0.6)); }
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.016, 4, false), wm);
  }
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildBoston(root, kit);
  buildPortland(root, kit);
  buildGarden(root, kit);
  buildCamp(root, kit);
  buildRoom(root);
  buildPylons(root, kit);
};

const street = (b: Batch, o: V3, x0: number, x1: number) => {
  b.add(quadUp(o[0] + x0, o[0] + x1, o[2] + 2.65, o[2] + 14, (x1 - x0) / 4, 11.35 / 4, D0 - 0.01), lam("cobble", () => ({ map: cobbleHD() })));
  b.add(quadUp(o[0] + x0, o[0] + x1, o[2] + 14, o[2] + 16, (x1 - x0) / 3, 1, D0 + 0.05), lam("sidewalk", () => ({ color: "#b8ad98" })));
};
const buildBoston = (root: THREE.Object3D, kit: Kit) => {
  office(root, BOS, 0);
  const b = new Batch(), r = rng(1859);
  b.add(quadUp(-400, 700, -300, 300, 220, 120, D0 - 0.03), lam("grassG", () => ({ map: grassHD() })));
  street(b, BOS, -70, 70);
  // the dirt road on into the country beside the pole line
  b.add(quadUp(70, 600, 4.5, 11, 120, 2, D0 - 0.015), lam("road", () => ({ color: "#8a7a5a" })));
  b.build(root);
  const hb = new Batch();
  // houses facing the street across from the office, and either side of it
  for (let i = 0; i < 12; i++) { const x = -60 + i * 11 + (r() - 0.5) * 1.5; house(hb, x, 21, Math.PI, 9, 7, 6 + r() * 3, i); }
  for (const x of [-48, -37, -26, -15, -7.5, 7.5, 15, 26, 37, 48]) { const w = Math.abs(x) < 10 ? 8 : 9; house(hb, BOS[0] + x + (Math.abs(x) < 10 ? Math.sign(x) * 1.2 : 0), BOS[2] - 1.0, 0, w, 7, 5.5 + r() * 3, Math.round(x)); }
  for (let i = 0; i < 40; i++) { const x = -80 + (r() - 0.5) * 120, z = -30 - r() * 80; house(hb, x, z, r() < 0.5 ? 0 : Math.PI, 9, 7, 6 + r() * 3, i + 5); }
  hb.build(root);
  // the pole line from the far end of town out into the country (toward Portland)
  const pb = new Batch();
  poles(pb, -84, 560, BOS[2] + POLE_Z);
  // gas street lamps
  const lp = lam("lampPost", () => ({ color: "#2b2f3a" }));
  for (const x of [-21, 11, 33]) {
    pb.add(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8).translate(x, D0 + 1.6, 13.4), lp);
    pb.add(boxGeo(V(x - 0.18, D0 + 3.2, 13.22), V(x + 0.18, D0 + 3.6, 13.58)), glow("gas", "#ffd28a", 2.4));
  }
  // trees in the country
  for (let i = 0; i < 60; i++) { const x = 80 + r() * 480, z = (r() < 0.5 ? -1 : 1) * (18 + r() * 120); prop(pb, kit, i % 3 ? "tree_default" : "tree_oak", x, D0, z, 6 + r() * 4, i); }
  pb.build(root);
};
const buildPortland = (root: THREE.Object3D, kit: Kit) => {
  office(root, POR, 1);
  const b = new Batch(), r = rng(1860);
  b.add(quadUp(POR[0] - 200, POR[0] + 200, POR[2] - 200, POR[2] + 200, 80, 80, D0 - 0.03), lam("grassG", () => ({ map: grassHD() })));
  street(b, POR, -40, 40);
  b.build(root);
  const hb = new Batch();
  for (let i = 0; i < 7; i++) house(hb, POR[0] - 33 + i * 11, POR[2] + 21, Math.PI, 9, 7, 6 + r() * 3, i + 3);
  for (const x of [-26, -15, -7.5, 7.5, 15, 26]) house(hb, POR[0] + x + (Math.abs(x) < 10 ? Math.sign(x) * 1.2 : 0), POR[2] - 1.0, 0, Math.abs(x) < 10 ? 8 : 9, 7, 5.5 + r() * 3, Math.round(x) + 2);
  poles(hb, POR[0] - 42, POR[0] + 98, POR[2] + POLE_Z);
  for (let i = 0; i < 20; i++) prop(hb, kit, "tree_default", POR[0] + (r() - 0.5) * 160, D0, POR[2] - 20 - r() * 100, 6 + r() * 4, i);
  hb.build(root);
};

/** Carrington's garden: lawn, a brick garden wall, the back of his house, flower beds; telescope on a stand, board on an easel */
const buildGarden = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(ENG), r = rng(1);
  b.add(quadUp(ENG[0] - 160, ENG[0] + 160, ENG[2] - 160, ENG[2] + 160, 60, 60, D0 - 0.03), lam("lawn", () => ({ map: grassHD() })));
  b.add(boxGeo(V(-14, 0, -6.4), V(14, 2.4, -6.0), 1), lam("gardenBrick", () => ({ map: rep(brick(), 1, 1) })), m);
  b.add(boxGeo(V(-14.1, 2.4, -6.5), V(14.1, 2.55, -5.9)), lam("cope", () => ({ color: "#d8cdb8" })), m);
  // gravel path and a bed of flowers along the wall
  b.add(quadUp(ENG[0] - 1.0, ENG[0] + 1.6, ENG[2] - 5.8, ENG[2] + 12, 1, 6, D0 - 0.012), lam("gravel", () => ({ color: "#d4c6a6" })));
  b.add(quadUp(ENG[0] - 13, ENG[0] + 13, ENG[2] - 5.9, ENG[2] - 4.6, 6, 1, D0 - 0.01), lam("bed", () => ({ color: "#6a4a32" })));
  // telescope on a three-legged stand: the tube points up and back, its eyepiece throws the Sun onto the board
  const legM = lam("stand", () => ({ color: "#5a3a22" }));
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; b.add(new THREE.CylinderGeometry(0.025, 0.03, 1.35, 8).rotateZ(0.25 * Math.cos(a)).rotateX(0.25 * Math.sin(a)).translate(0.3 * Math.cos(a), 0.62, 0.3 * Math.sin(a)), legM, m); }
  const tube = new THREE.CylinderGeometry(0.07, 0.085, 1.3, 18);
  const dir = V(-0.35, 0.85, -0.4).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
  b.add(tube, brass(), m.clone().multiply(new THREE.Matrix4().compose(V(0.05, 1.45, 0.05), q, V(1, 1, 1))));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 10).rotateZ(Math.PI / 2 - 0.5).translate(0.62, 1.12, 0.48), brass(), m);
  // the easel and the board with the Sun's image
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.022, 0.022, 1.9, 8).rotateX(0.12).translate(BOARD[0] + s * 0.42, 0.95, BOARD[2] - 0.12), legM, m);
  b.add(boxGeo(V(BOARD[0] - 0.55, BOARD[1] - 0.55, BOARD[2] - 0.05), V(BOARD[0] + 0.55, BOARD[1] + 0.55, BOARD[2] - 0.01)), legM, m);
  b.add(quad(V(BOARD[0] - 0.5, BOARD[1] - 0.5, BOARD[2]), V(BOARD[0] + 0.5, BOARD[1] - 0.5, BOARD[2]), V(BOARD[0] + 0.5, BOARD[1] + 0.5, BOARD[2]), V(BOARD[0] - 0.5, BOARD[1] + 0.5, BOARD[2])), lam("sunBoard", () => ({ map: sunBoard() })), m);
  // a little table with his sketchbook
  b.add(boxGeo(V(-1.5, 0.72, 0.2), V(-0.9, 0.76, 0.7)), wood(), m);
  for (const [x, z] of [[-1.45, 0.25], [-0.95, 0.25], [-1.45, 0.65], [-0.95, 0.65]]) b.add(boxGeo(V(x - 0.02, 0, z - 0.02), V(x + 0.02, 0.72, z + 0.02)), woodD(), m);
  b.add(boxGeo(V(-1.38, 0.76, 0.3), V(-1.02, 0.77, 0.6)), lam("sketch", () => ({ color: "#f4ecd8" })), m);
  b.build(root);
  const hb = new Batch();
  house(hb, ENG[0] - 2, ENG[2] - 14, 0, 12, 8, 7.5, 7);
  house(hb, ENG[0] + 12, ENG[2] - 16, 0, 9, 7, 6.5, 2);
  house(hb, ENG[0] - 15, ENG[2] - 16, 0, 9, 7, 6.8, 4);
  for (let i = 0; i < 26; i++) prop(hb, kit, ["flower_redA", "flower_yellowA", "flower_purpleA"][i % 3], ENG[0] - 12 + i * 0.95 + r() * 0.3, D0, ENG[2] - 5.3 + r() * 0.5, 0.5 + r() * 0.2, i);
  for (const [x, z] of [[-8, 4], [9, 6], [-11, -2]]) prop(hb, kit, "tree_oak", ENG[0] + x, D0, ENG[2] + z, 6.5, x);
  for (let i = 0; i < 6; i++) prop(hb, kit, "plant_bushLarge", ENG[0] + (i < 3 ? -6 - i * 2.2 : 5 + (i - 3) * 2.2), D0, ENG[2] - 4.4, 1.1, i);
  hb.build(root);
};

/** the miners' camp: trodden earth, tents, the campfire ring with a frying pan, pines, snowy peaks */
const buildCamp = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(CAMP), r = rng(1859);
  const N = 80, S = 1400, g = new THREE.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, Math.max(0, d - 30) * 0.05 * (1 + 0.5 * Math.sin(x * 0.02))); }
  g.computeVertexNormals(); g.translate(CAMP[0], D0 - 0.03, CAMP[2]);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 140, uv.getY(i) * 140);
  const em = lam("campEarth", () => ({ map: earthTex() }));
  (em.map as THREE.Texture).wrapS = (em.map as THREE.Texture).wrapT = THREE.RepeatWrapping;
  const gm = new THREE.Mesh(g, em); gm.receiveShadow = true; root.add(gm);
  // tents: canvas A-frames round the fire
  const canvas = lam("tent", () => ({ color: "#e8dcc0", side: THREE.DoubleSide })), dark = lam("tentDark", () => ({ color: "#3a2f2a" }));
  for (const [x, z, yaw] of [[-3.2, -2.6, 0.5], [2.6, -3.4, -0.4], [-4.4, 1.6, 1.3]] as const) {
    const tm = m.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z));
    for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-1.1, 0, 1.2), V(-1.1, 0, -1.2), V(0, 1.6, -1.2), V(0, 1.6, 1.2)) : quad(V(1.1, 0, -1.2), V(1.1, 0, 1.2), V(0, 1.6, 1.2), V(0, 1.6, -1.2)), canvas, tm);
    b.add(new THREE.BufferGeometry().setFromPoints([V(-1.1, 0, 1.2), V(1.1, 0, 1.2), V(0, 1.6, 1.2)]).setIndex([0, 1, 2]), canvas, tm);
    b.add(new THREE.BufferGeometry().setFromPoints([V(-0.35, 0, 1.21), V(0.35, 0, 1.21), V(0, 1.0, 1.21)]).setIndex([0, 1, 2]), dark, tm);
  }
  // the fire ring, logs, the pan on two stones
  const stone = lam("campStone", () => ({ color: "#8a8478" }));
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; b.add(new THREE.SphereGeometry(0.16, 8, 6).scale(1, 0.7, 1).translate(0.62 * Math.cos(a), 0.08, 0.62 * Math.sin(a)), stone, m); }
  const logM = lam("log", () => ({ color: "#5a3a22" }));
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.3; b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 8).rotateZ(Math.PI / 2).rotateY(a).translate(0, 0.1, 0), logM, m); }
  b.add(boxGeo(V(-0.06, 0, -0.06), V(0.06, 0.1, 0.06)), glow("embers", "#ff7a2a", 2.0), m);
  const fireL = new THREE.PointLight("#ff9a40", 9.0, 14, 1.4); fireL.position.set(CAMP[0], D0 + 0.7, CAMP[2]); root.add(fireL);
  // bedrolls and a pick by the tents
  for (const [x, z, a] of [[-1.6, -0.9, 0.4], [1.4, -1.2, -0.5], [-1.9, 0.9, 1.2]] as const)
    b.add(new THREE.CylinderGeometry(0.22, 0.22, 1.7, 12).rotateZ(Math.PI / 2).rotateY(a).translate(x, 0.2, z), lam("bedroll", () => ({ color: "#6b5a44" })), m);
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6).rotateZ(0.5).translate(2.2, 0.4, 0.6), logM, m);
  b.add(boxGeo(V(2.0, 0.78, 0.5), V(2.6, 0.84, 0.7)), iron(), m);
  b.build(root);
  // pines and peaks
  const tb = new Batch(), snow = lam("snow", () => ({ color: "#eef2f8" })), rock = lam("peak", () => ({ color: "#5a6680" }));
  for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 9 + r() * 70; prop(tb, kit, "tree_cone", CAMP[0] + Math.cos(a) * d, D0 + Math.max(0, d - 30) * 0.05, CAMP[2] + Math.sin(a) * d - 6, 6 + r() * 6, i); }
  for (let i = 0; i < 11; i++) {
    const x = CAMP[0] - 420 + i * 85 + r() * 40, z = CAMP[2] - 480 - r() * 160, h = 90 + r() * 60, rad = 90 + r() * 40;
    tb.add(new THREE.ConeGeometry(rad, h, 7).translate(x, D0 + h / 2 - 10, z), rock);
    tb.add(new THREE.ConeGeometry(rad * 0.32, h * 0.32, 7).translate(x, D0 + h * 0.84 - 10, z), snow);
  }
  tb.build(root);
};

/** a space-weather room today: three wall screens with the Sun and graphs, two rows of desks with monitors */
const buildRoom = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(ROOM);
  b.add(boxGeo(V(-9, -0.1, -4), V(9, 0, 10)), lam("roomFloor", () => ({ color: "#5a6070" })), m);
  b.add(quad(V(-9, 0, -3.5), V(9, 0, -3.5), V(9, 5, -3.5), V(-9, 5, -3.5)), lam("roomWall", () => ({ color: "#2b3242" })), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 8.5 - 0.1, 0, -3.5), V(s * 8.5 + 0.1, 5, 10)), lam("roomSide", () => ({ color: "#3a4256" })), m);
  b.add(boxGeo(V(-9, 5, -4), V(9, 5.2, 10)), lam("roomCeil", () => ({ color: "#4a5266" })), m);
  for (let k = 0; k < 3; k++) {
    const x = -4.2 + k * 4.2;
    b.add(boxGeo(V(x - 1.95, 1.75, -3.48), V(x + 1.95, 4.15, -3.38)), lam("bezel", () => ({ color: "#14161c" })), m);
    const sm = lam("screen" + k, () => ({ color: "#000000", emissive: new THREE.Color(1.15, 1.15, 1.15), emissiveMap: screenTex(k) }));
    b.add(quad(V(x - 1.85, 1.85, -3.37), V(x + 1.85, 1.85, -3.37), V(x + 1.85, 4.05, -3.37), V(x - 1.85, 4.05, -3.37)), sm, m);
  }
  const desk = lam("modernDesk", () => ({ color: "#d9dde2" })), mon = lam("monitor", () => ({ color: "#1e2026" }));
  for (const z of [-0.6]) {
    b.add(boxGeo(V(-6.5, 0.72, z - 0.45), V(6.5, 0.76, z + 0.45)), desk, m);
    b.add(boxGeo(V(-6.5, 0, z - 0.45), V(6.5, 0.72, z - 0.4)), desk, m);
    for (let i = 0; i < 6; i++) {
      const x = -5.5 + i * 2.2;
      b.add(boxGeo(V(x - 0.36, 0.8, z - 0.32), V(x + 0.36, 1.25, z - 0.28)), mon, m);
      b.add(quad(V(x - 0.32, 0.84, z - 0.275), V(x + 0.32, 0.84, z - 0.275), V(x + 0.32, 1.21, z - 0.275), V(x - 0.32, 1.21, z - 0.275)), lam("monScreen" + (i % 2), () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: screenTex(i % 2 + 2) })), m);
    }
  }
  b.build(root, false);
};

/** power pylons today: open grass, a line of lattice towers carrying three conductors over the hills */
const buildPylons = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1954);
  b.add(quadUp(PYL[0] - 500, PYL[0] + 500, PYL[2] - 500, PYL[2] + 500, 200, 200, D0 - 0.03), lam("lawnP", () => ({ map: grassHD() })));
  const st = lam("steel", () => ({ color: "#9aa4b2" }));
  const towerAt = (x: number, z: number) => {
    const H = 22, beam = (a: THREE.Vector3, c: THREE.Vector3, rr = 0.07) => {
      const L = a.distanceTo(c), g = new THREE.CylinderGeometry(rr, rr, L, 5).translate(0, L / 2, 0);
      b.add(g, st, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    };
    const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const P = (k: number, y: number) => { const w = 2.6 * (1 - y / H) + 0.5; return V(x + legs[k][0] * w, D0 + y, z + legs[k][1] * w); };
    for (let k = 0; k < 4; k++) beam(P(k, 0), P(k, H), 0.12);
    for (let y = 0; y < H; y += 3) for (let k = 0; k < 4; k++) { beam(P(k, y), P((k + 1) % 4, y + 3)); beam(P(k, y + 3), P((k + 1) % 4, y + 3)); }
    for (const y of [H - 6, H - 2]) beam(V(x, D0 + y, z - 5.5), V(x, D0 + y, z + 5.5), 0.14);
    return [V(x, D0 + H - 6.6, z - 5.2), V(x, D0 + H - 6.6, z + 5.2), V(x, D0 + H - 2.6, z)];
  };
  const tops: THREE.Vector3[][] = [];
  for (let i = -3; i <= 8; i++) tops.push(towerAt(PYL[0] - 12 + i * 60, PYL[2] - 18));
  const wm = lam("conductor", () => ({ color: "#2a2a30" }));
  for (let i = 0; i + 1 < tops.length; i++) for (let k = 0; k < 3; k++) {
    const a = tops[i][k], c = tops[i + 1][k], pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) { const u = s / 12; pts.push(a.clone().lerp(c, u).add(V(0, -3.5 * 4 * u * (1 - u), 0))); }
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.04, 4, false), wm);
  }
  b.build(root);
  const tb = new Batch();
  for (let i = 0; i < 70; i++) prop(tb, kit, i % 2 ? "tree_default" : "tree_fat", PYL[0] + (r() - 0.5) * 600, D0, PYL[2] - 40 - r() * 300, 6 + r() * 5, i);
  for (let i = 0; i < 20; i++) prop(tb, kit, "plant_bushLarge", PYL[0] + (r() - 0.5) * 60, D0, PYL[2] + 8 + r() * 20, 1 + r() * 0.6, i);
  // a lineman's van
  tb.add(boxGeo(V(PYL[0] - 10.2, D0 + 0.4, PYL[2] - 2.8), V(PYL[0] - 6.6, D0 + 2.2, PYL[2] - 1.0)), lam("van", () => ({ color: "#f4f1ea" })));
  tb.add(boxGeo(V(PYL[0] - 10.25, D0 + 1.1, PYL[2] - 2.85), V(PYL[0] - 6.55, D0 + 1.35, PYL[2] - 0.95)), lam("vanStripe", () => ({ color: "#e8792e" })));
  for (const x of [-9.6, -7.3]) for (const z of [-2.85, -0.95]) tb.add(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 14).rotateX(Math.PI / 2).translate(PYL[0] + x, D0 + 0.36, PYL[2] + z), iron());
  tb.build(root);
  void inTheWay;
};

// ---------------- posed props ----------------
/** one office's moving parts: the key lever, the sounder arm, the battery lead (on its terminal or pulled off), the window glow */
class Desk {
  group = new THREE.Group();
  private lever: THREE.Mesh; private arm: THREE.Mesh; private lead: THREE.Mesh; private glass: THREE.Mesh;
  constructor(o: V3) {
    this.group.position.set(o[0], o[1], o[2]);
    const mk = (g: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; this.group.add(m); return m; };
    // key: a brass lever pivoting at its back end with a black knob at the front (toward the camera, -z)
    const lg = new THREE.Group();
    const lv = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.2).translate(0, 0, -0.1), brass());
    const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.035, 14).translate(0, 0.02, -0.19), lam("knob", () => ({ color: "#1e2026" })));
    lg.add(lv, kn); lg.position.set(KEY[0], DESK_Y + 0.06, KEY[2] + 0.06); this.group.add(lg);
    this.lever = lv; (this.lever as unknown as { pivot: THREE.Group }).pivot = lg;
    // sounder arm across the posts
    const ag = new THREE.Group();
    ag.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.03).translate(0.02, 0, 0), brass()));
    ag.position.set(SOUNDER[0], DESK_Y + 0.15, SOUNDER[2]); this.group.add(ag);
    this.arm = ag.children[0] as THREE.Mesh; (this.arm as unknown as { pivot: THREE.Group }).pivot = ag;
    // battery lead: a copper wire from the battery's end jar; plugged = to the key base, pulled = hanging off the desk front
    this.lead = mk(new THREE.CylinderGeometry(0.009, 0.009, 1, 6).translate(0, 0.5, 0), lam("copperWire", () => ({ color: "#b8643a" })));
    // window glass glowing warm from inside (street shots only)
    this.glass = mk(new THREE.PlaneGeometry(2.6, 1.55).translate(0, 1.725, 2.5), lam("windowGlow", () => ({ color: "#000000", emissive: new THREE.Color(1.6, 1.15, 0.6) })));
    // the oil lamp's warm pool of light on the desk, the operator's corner and the walls
    const lamp = new THREE.PointLight("#ffb860", 5.0, 7, 1.6); lamp.position.set(0.92, DESK_Y + 0.35, 0.4); this.group.add(lamp);
  }
  pose(plug: number, tap: number, click: number, glass: boolean) {
    (this.lever as unknown as { pivot: THREE.Group }).pivot.rotation.x = -0.12 * tap;
    (this.arm as unknown as { pivot: THREE.Group }).pivot.rotation.z = 0.08 * (click - 0.5);
    const a = V(BATTERY[0] + 0.12, DESK_Y + 0.22, BATTERY[2]);
    const c = plug > 0.5 ? V(KEY[0] - 0.1, DESK_Y + 0.02, KEY[2]) : V(BATTERY[0] + 0.05, DESK_Y + 0.02, BATTERY[2] - 0.3);
    const d = c.clone().sub(a), L = d.length();
    this.lead.position.copy(a); this.lead.scale.set(1, L, 1);
    this.lead.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    this.glass.visible = glass;
  }
}
export class AuroraProps {
  group = new THREE.Group();
  private bos = new Desk(BOS); private por = new Desk(POR);
  constructor() { this.group.add(this.bos.group, this.por.group); }
  update(p: PropPose, _t: number, _cam: THREE.Vector3) {
    this.bos.pose(p.plugB, p.tapB, p.clickB, p.glass);
    this.por.pose(p.plugP, p.tapP, p.clickP, false);
  }
}
