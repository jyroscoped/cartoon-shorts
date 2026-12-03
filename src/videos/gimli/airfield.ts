// Gimli, Manitoba, 23 July 1983, our own cartoon version: flat prairie grass, the old air-force base's long runway
// (along x) now a motorsports park - an oval of race cars on the runway, red-and-white guardrail across it, a little
// grandstand, campers, tents and family cars at the far end, three old hangars, aspen groves, Lake Winnipeg beyond.
// Far from the field (fogged out of each other's view): the departure apron with a terminal, jet bridge and fuel truck
// (APRON), a sea of cloud at cruise height around SK, and a cockpit room (CK). Posed props from story.ts gimliPose:
// the jet, the race cars, the dipstick under the wing, the evacuation slides, the "GIMLI GLIDER" banner.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, house, Kit, Ray, setSight, inTheWay } from "./build";
import { ctex, grassHD, rng } from "./paint";
import { D0, RWY_X0, RWY_X1, RWY_W, OVAL, BARRIER_X, CROWD_AT, APRON, SK, CLOUD_Y, CK, GimliPose, carOnOval, N_CARS, STAND_AT } from "./story";
import { Jet } from "./jet";

const TAU = Math.PI * 2;
// ---------------- textures ----------------
const asphalt = (key = "asphaltG", base = "#5b5d63") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,40,46,0.35)" : "rgba(140,140,150,0.3)"; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
  for (let i = 0; i < 18; i++) { // patched cracks
    let x = r() * 1024, y = r() * 1024; g.strokeStyle = "rgba(30,30,34,0.45)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke();
  }
});
/** a 100 m runway tile, 46 m wide: edge lines, the centre dash */
const rwyTex = () => ctex("rwyTile", 1024, 512, (g) => {
  g.drawImage(asphalt().image as HTMLCanvasElement, 0, 0, 1024, 512);
  g.fillStyle = "#e9e6dc"; g.fillRect(0, 10, 1024, 8); g.fillRect(0, 494, 1024, 8);
  g.fillStyle = "#e9e6dc"; g.fillRect(100, 250, 300, 12); g.fillRect(612, 250, 300, 12);
  g.fillStyle = "rgba(30,30,34,0.35)"; for (let x = 0; x < 1024; x += 40) g.fillRect(x, 100 + (x % 120), 26, 5); // tyre marks
});
const thrTex = () => ctex("rwyThr", 512, 512, (g) => {
  g.drawImage(asphalt().image as HTMLCanvasElement, 0, 0, 512, 512);
  g.fillStyle = "#e9e6dc"; for (let y = 40; y < 480; y += 44) g.fillRect(40, y, 180, 22);
  g.save(); g.translate(380, 256); g.rotate(-Math.PI / 2); g.font = "900 150px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("32L", 0, 0); g.restore();
});
const prairie = () => ctex("prairie", 1024, 1024, (g, r) => {
  g.drawImage(grassHD().image as HTMLCanvasElement, 0, 0);
  g.fillStyle = "rgba(214,196,110,0.22)"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(238,214,96,0.6)" : "rgba(250,250,240,0.6)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 3, 0, TAU); g.fill(); }
});
const armcoTex = () => ctex("armco", 512, 64, (g) => {
  for (let x = 0; x < 512; x += 64) { g.fillStyle = (x / 64) % 2 ? "#f4f1ea" : "#d23a36"; g.fillRect(x, 0, 64, 64); }
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 28, 512, 8);
});
const hangarTex = () => ctex("hangarRoof", 1024, 512, (g) => {
  g.fillStyle = "#9aa3a8"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(60,66,72,0.4)"; g.lineWidth = 4; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = "rgba(150,90,60,0.25)"; for (let i = 0; i < 14; i++) g.fillRect((i * 173) % 1000, (i * 97) % 480, 40, 18); // rust
});
const hangarEnd = () => ctex("hangarEnd", 1024, 512, (g) => {
  g.fillStyle = "#c9c2b0"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#7e8890"; g.fillRect(180, 170, 664, 342);
  g.strokeStyle = "#5a636a"; g.lineWidth = 6; for (let x = 180; x < 844; x += 83) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = "#2f3a48"; g.font = "900 70px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.fillText("HANGAR", 512, 130);
});
const camperTex = (k: number) => ctex("camper" + k, 512, 256, (g) => {
  const cols = ["#d97b38", "#3f7fb5", "#5f9a52", "#c9a43a"];
  g.fillStyle = "#f2ede0"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = cols[k % 4]; g.fillRect(0, 150, 512, 28); g.fillRect(0, 190, 512, 10);
  g.fillStyle = "#3a4a5e"; g.fillRect(60, 60, 110, 60); g.fillRect(300, 60, 140, 60);
  g.fillStyle = "#d8d2c2"; g.fillRect(200, 60, 60, 190);
});
const carTex = (k: number) => ctex("raceCar" + k, 512, 256, (g) => {
  const cols = ["#e2453c", "#2a6cc8", "#f2c230", "#2f9a5a", "#f4f1ea", "#7a3fb5"];
  g.fillStyle = cols[k % cols.length]; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#f4f1ea"; g.beginPath(); g.arc(256, 128, 70, 0, TAU); g.fill();
  g.fillStyle = "#1e2026"; g.font = "900 96px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String([7, 23, 11, 4, 88, 31][k % 6]), 256, 134);
  g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(0, 20, 512, 14);
});
const termTex = () => ctex("terminal", 1024, 512, (g) => {
  g.fillStyle = "#d9d3c4"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#4d6280"; for (let x = 20; x < 1024; x += 70) g.fillRect(x, 120, 52, 240);
  g.fillStyle = "#b8b1a2"; g.fillRect(0, 380, 1024, 132);
});
/** the sea of cloud seen from 41,000 ft: soft lumpy tops, blue-grey hollows (opaque, tiles) */
const cloudSea = () => ctex("cloudSea", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9d4e6"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const x = r() * 1024, y = r() * 1024, rad = 30 + r() * 90;
    for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) {
      const gr = g.createRadialGradient(x + dx - rad * 0.25, y + dy - rad * 0.3, rad * 0.1, x + dx, y + dy, rad);
      gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.7, "rgba(240,244,250,0.6)"); gr.addColorStop(1, "rgba(200,212,232,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x + dx, y + dy, rad, 0, TAU); g.fill();
    }
  }
});
/** the cockpit's main panel: two pilots' dial clusters, engine gauges, and the fuel gauges (dark: no fuel reading) */
export const panelTex = (blank = true) => ctex("panel" + +blank, 1024, 384, (g) => {
  g.fillStyle = "#3a3f47"; g.fillRect(0, 0, 1024, 384);
  const dial = (x: number, y: number, rr: number, col = "#11151c") => {
    g.fillStyle = "#1c2028"; g.beginPath(); g.arc(x, y, rr + 6, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
    g.strokeStyle = "#e9e6dc"; g.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * rr * 0.8, y + Math.sin(a) * rr * 0.8); g.lineTo(x + Math.cos(a) * rr * 0.95, y + Math.sin(a) * rr * 0.95); g.stroke(); }
    g.strokeStyle = "#f2c230"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr * 0.6, y - rr * 0.4); g.stroke();
  };
  for (const cx of [190, 834]) { dial(cx - 70, 120, 46); dial(cx + 70, 120, 46); g.fillStyle = "#4f86c6"; g.fillRect(cx - 50, 190, 100, 50); g.fillStyle = "#8a5a35"; g.fillRect(cx - 50, 240, 100, 50); dial(cx - 70, 300, 34); dial(cx + 70, 300, 34); }
  for (let k = 0; k < 4; k++) dial(420 + (k % 2) * 90, 100 + Math.floor(k / 2) * 90, 34);
  // fuel quantity block
  g.fillStyle = "#1c2028"; g.fillRect(400, 270, 224, 90);
  g.fillStyle = blank ? "#0b0e12" : "#ff9a2a"; g.fillRect(412, 282, 96, 66); g.fillRect(516, 282, 96, 66);
  g.fillStyle = "#e9e6dc"; g.font = "700 22px Arial, sans-serif"; g.textAlign = "center"; g.fillText("FUEL", 512, 266);
});

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);

// ---------------- static set ----------------
export const buildAirfield = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  const b = new Batch();
  const gr = lam("prairie", () => ({ map: prairie() })), rw = lam("rwyTile", () => ({ map: rwyTex() })), th = lam("rwyThr", () => ({ map: thrTex() }));
  const asp = lam("asphaltG", () => ({ map: asphalt() })), con = lam("concrete", () => ({ map: asphalt("concreteG", "#b5b2aa") }));
  // ground: prairie from the lake shore (z -340) back, plus the far apron's field
  b.add(quadUp(-3200, 1600, -340, 1600, 480, 194, D0 - 0.02), gr);
  b.add(quadUp(-3200, 1600, -360, -340, 480, 2, D0 - 0.4), lam("shore", () => ({ color: "#d8c79a" })));
  // the runway (100 m tiles), thresholds, a parallel taxiway and the link to the pits
  b.add(quadUp(RWY_X0 + 40, RWY_X1, -RWY_W / 2, RWY_W / 2, (RWY_X1 - RWY_X0 - 40) / 100, 1, D0 + 0.02), rw);
  b.add(quadUp(RWY_X0, RWY_X0 + 40, -RWY_W / 2, RWY_W / 2, 1, 1, D0 + 0.02), th);
  b.add(quadUp(RWY_X0, RWY_X1, 70, 90, (RWY_X1 - RWY_X0) / 40, 0.5, D0 + 0.02), asp);
  for (const x of [-300, 100]) b.add(quadUp(x, x + 20, RWY_W / 2, 70, 0.5, 1.2, D0 + 0.015), asp);
  b.add(quadUp(BARRIER_X + 10, RWY_X1 + 120, -70, 70, 6, 6, D0 + 0.01), asp);   // the pits at the far end
  // the race oval's rubber line (darker) on the runway
  const ovalM = lam("ovalLine", () => ({ color: "#3f4046", transparent: true, opacity: 0.55 }));
  for (let k = 0; k < 72; k++) {
    const a0 = (k / 72) * TAU, a1 = ((k + 1) / 72) * TAU;
    const p = (a: number, d: number) => V(OVAL.cx + (OVAL.rx + d) * Math.cos(a), D0 + 0.03, OVAL.cz + (OVAL.rz + d) * Math.sin(a));
    b.add(quad(p(a0, -1.2), p(a1, -1.2), p(a1, 1.2), p(a0, 1.2)), ovalM);
  }
  // guardrail (armco) across the runway at BARRIER_X and along the oval's sides, tyre stacks
  const arm = lam("armco", () => ({ map: armcoTex() })), post = lam("armPost", () => ({ color: "#8a9098" })), tyre = lam("tyre", () => ({ color: "#26262a" }));
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Matrix4().makeRotationY(-Math.atan2(z1 - z0, x1 - x0)).setPosition(x0, D0, z0);
    b.add(boxGeo(V(0, 0.45, -0.06), V(L, 0.8, 0.06)), arm, m);
    for (let s = 0; s <= L; s += 4) b.add(boxGeo(V(s - 0.05, 0, -0.05), V(s + 0.05, 0.8, 0.05)), post, m);
  };
  rail(BARRIER_X, -RWY_W / 2 - 6, BARRIER_X, RWY_W / 2 + 6);
  // the oval's own asphalt pad on the taxiway, its rails, tyre stacks at the hairpins
  b.add(quadUp(OVAL.cx - OVAL.rx - 12, OVAL.cx + OVAL.rx + 12, OVAL.cz - OVAL.rz - 8, OVAL.cz + OVAL.rz + 8, 6, 1.5, D0 + 0.025), lam("ovalPad", () => ({ map: asphalt("ovalPadG", "#80828a") })));
  rail(OVAL.cx - OVAL.rx, OVAL.cz - OVAL.rz - 7, OVAL.cx + OVAL.rx, OVAL.cz - OVAL.rz - 7);
  rail(OVAL.cx - OVAL.rx, OVAL.cz + OVAL.rz + 7, OVAL.cx + OVAL.rx, OVAL.cz + OVAL.rz + 7);
  for (const [x, z] of [[OVAL.cx - OVAL.rx - 8, OVAL.cz - 10], [OVAL.cx - OVAL.rx - 8, OVAL.cz + 10], [OVAL.cx + OVAL.rx + 8, OVAL.cz - 10], [OVAL.cx + OVAL.rx + 8, OVAL.cz + 10]])
    for (let k = 0; k < 5; k++) b.add(new THREE.TorusGeometry(0.42, 0.2, 8, 14).rotateX(Math.PI / 2).translate(x, D0 + 0.2 + k * 0.38, z), tyre);
  // grandstand bleachers along the oval (north side)
  const bl = lam("bleacher", () => ({ color: "#c9c2b0" })), blue = lam("benchBlue", () => ({ color: "#3f6fb5" }));
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(OVAL.cx - 40, D0, OVAL.cz + OVAL.rz + 10 + k * 1.2), V(OVAL.cx + 40, D0 + 0.5 + k * 0.5, OVAL.cz + OVAL.rz + 11.2 + k * 1.2)), k % 2 ? blue : bl);
  // three old RCAF hangars (curved roofs) north of the taxiway
  const hr = lam("hangarRoof", () => ({ map: hangarTex() })), he = lam("hangarEnd", () => ({ map: hangarEnd() }));
  for (const [x, z] of [[-300, 150], [-210, 150], [-120, 150]]) {
    if (inTheWay(x - 25, x + 25, D0, D0 + 18, z - 30, z + 30)) continue;
    b.add(new THREE.CylinderGeometry(18, 18, 50, 24, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1.3, 0.85, 1).translate(x, D0, z), hr);
    b.add(new THREE.CircleGeometry(18, 24, 0, Math.PI).scale(1.3, 0.85, 1).rotateY(Math.PI).translate(x, D0, z - 25), he);
  }
  // the pits: campers, tents, family cars at the far end; a scoreboard tower
  const tent = (x: number, z: number, c: string) => b.add(new THREE.ConeGeometry(2.2, 2.4, 4).rotateY(Math.PI / 4).translate(x, D0 + 1.2, z), lam("tent" + c, () => ({ color: c })));
  for (let i = 0; i < 18; i++) {
    const x = BARRIER_X + 30 + (i % 6) * 14, z = -52 + Math.floor(i / 6) * 44 + ((i * 7) % 5);
    if (Math.abs(z) < 16) continue;
    const cm = lam("camper" + (i % 4), () => ({ map: camperTex(i % 4) }));
    if (!inTheWay(x - 4, x + 4, D0, D0 + 3.5, z - 2, z + 2)) b.add(boxGeo(V(x - 3.6, D0 + 0.5, z - 1.2), V(x + 3.6, D0 + 3.2, z + 1.2)), cm);
    tent(x + 6, z + 4, ["#d97b38", "#3f7fb5", "#e2453c", "#5f9a52"][i % 4]);
  }
  // the mechanic's step stand under the left wing at the apron
  b.add(boxGeo(V(STAND_AT[0] - 1.2, D0, STAND_AT[2] - 0.9), V(STAND_AT[0] + 1.2, D0 + 1.5, STAND_AT[2] + 0.9)), lam("standYel", () => ({ color: "#f2c230" })));
  b.build(root);
  // trees: aspen groves round the field, shelter belts; houses of the town of Gimli to the north-east
  const tb = new Batch();
  const r = rng(1983);
  for (let i = 0; i < 150; i++) {
    const x = -900 + r() * 1500, z = 200 + r() * 260;
    prop(tb, kit, i % 3 ? "tree_default" : "tree_fat", x, D0, z, 10 + r() * 6, i);
  }
  for (let i = 0; i < 70; i++) { const x = RWY_X1 + 140 + r() * 200, z = -260 + r() * 520; prop(tb, kit, i % 2 ? "tree_default" : "tree_oak", x, D0, z, 10 + r() * 5, i); }
  for (let i = 0; i < 40; i++) { const x = -600 + r() * 1100, z = -300 + r() * 60; prop(tb, kit, "tree_default", x, D0, z, 9 + r() * 5, i); }
  for (let i = 0; i < 18; i++) house(tb, 520 + (i % 6) * 22, 240 + Math.floor(i / 6) * 26, 0, 9, 8, 5, i);
  // the departure apron far away: terminal, jet bridge, fuel truck
  const [ax, , az] = APRON;
  tb.add(quadUp(ax - 120, ax + 120, az - 60, az + 90, 6, 4, D0 + 0.02), con);
  tb.add(boxGeo(V(ax - 80, D0, az + 46), V(ax + 80, D0 + 12, az + 76)), lam("terminal", () => ({ map: termTex() })));
  tb.add(boxGeo(V(ax + 8, D0 + 4, az + 20), V(ax + 11, D0 + 7, az + 46)), lam("jetBridge", () => ({ color: "#b8b1a2" })));
  const fy = lam("fuelTruck", () => ({ color: "#f4f1ea" })), fr = lam("fuelRed", () => ({ color: "#c8323a" }));
  tb.add(boxGeo(V(ax - 14, D0 + 0.6, az - 24), V(ax - 6, D0 + 3.2, az - 21)), fy);
  tb.add(boxGeo(V(ax - 5.8, D0 + 0.6, az - 24), V(ax - 3.4, D0 + 3.0, az - 21)), fr);
  for (const x of [ax - 12, ax - 8, ax - 4.6]) for (const z of [az - 24.1, az - 20.9]) tb.add(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14).rotateX(Math.PI / 2).translate(x, D0 + 0.5, z), lam("tyre", () => ({ color: "#26262a" })));
  tb.build(root);
  // the sea of cloud at cruise height and cumulus heads poking through
  const sea = new THREE.Mesh(quadUp(SK[0] - 3500, SK[0] + 3500, SK[2] - 3500, SK[2] + 3500, 9, 9, CLOUD_Y), new THREE.MeshLambertMaterial({ map: cloudSea() }));
  const st = sea.material.map!; st.wrapS = st.wrapT = THREE.RepeatWrapping;
  sea.receiveShadow = true; root.add(sea);
  const cb = new Batch(), white = lam("cumulus", () => ({ color: "#ffffff" }));
  const rc = rng(41000);
  for (let i = 0; i < 46; i++) {
    const x = SK[0] - 2400 + rc() * 4800, z = SK[2] - 2400 + rc() * 4800, s = 40 + rc() * 90;
    for (let k = 0; k < 6; k++) cb.add(new THREE.SphereGeometry(s * (0.5 + rc() * 0.5), 14, 10).scale(1, 0.7, 1).translate(x + (rc() - 0.5) * s * 1.6, CLOUD_Y + s * 0.15 * k * rc(), z + (rc() - 0.5) * s * 1.6), white);
  }
  cb.build(root);
  buildCockpit(root);
};

/** the cockpit room at CK: floor, side walls with windows, the glareshield + panel at +x, windscreen posts, overhead,
 * two seats (captain on the left = -z) */
const buildCockpit = (root: THREE.Object3D) => {
  const b = new Batch(), m = new THREE.Matrix4().setPosition(CK[0], CK[1], CK[2]);
  const wall = lam("ckWall", () => ({ color: "#c9c5bb" })), dark = lam("ckDark", () => ({ color: "#3a3f47" })), seat = lam("ckSeat", () => ({ color: "#5a6f9a" }));
  b.add(boxGeo(V(-3, -0.1, -1.6), V(1.6, 0, 1.6)), dark, m);                   // floor
  for (const s of [-1, 1]) {                                                  // side walls (below + above the windows)
    b.add(boxGeo(V(-3, 0, s * 1.6 - 0.05), V(1.6, 1.05, s * 1.6 + 0.05)), wall, m);
    b.add(boxGeo(V(-3, 1.75, s * 1.6 - 0.05), V(1.6, 2.2, s * 1.6 + 0.05)), wall, m);
    for (const x of [-2.6, -1.0, 0.6]) b.add(boxGeo(V(x, 1.05, s * 1.6 - 0.05), V(x + 0.18, 1.75, s * 1.6 + 0.05)), wall, m);
  }
  b.add(boxGeo(V(-3, 2.2, -1.6), V(1.6, 2.3, 1.6)), wall, m);                  // ceiling
  b.add(boxGeo(V(-2.2, 2.0, -0.6), V(0.6, 2.2, 0.6)), dark, m);                // overhead panel
  b.add(boxGeo(V(-3.1, 0, -1.6), V(-3, 2.3, 1.6)), wall, m);                   // back bulkhead
  b.add(boxGeo(V(1.0, 0, -1.6), V(1.5, 0.95, 1.6)), dark, m);                  // panel body
  b.add(boxGeo(V(0.85, 1.2, -1.5), V(1.25, 1.32, 1.5)), dark, m);              // glareshield
  b.add(boxGeo(V(-0.6, 0.45, -0.25), V(0.3, 0.8, 0.25)), dark, m);             // pedestal + throttles (between the seats)
  for (const z of [-1.5, 0, 1.5]) b.add(boxGeo(V(1.3, 1.32, z - 0.06), V(1.42, 2.25, z + 0.06)), wall, m); // windscreen posts
  b.add(boxGeo(V(1.25, 0, -1.6), V(1.6, 1.32, 1.6)), wall, m);
  for (const s of [-1, 1]) {
    const z = s * 0.85;
    b.add(boxGeo(V(-1.2, 0.35, z - 0.32), V(-0.6, 0.5, z + 0.32)), seat, m);
    b.add(boxGeo(V(-1.3, 0.5, z - 0.32), V(-1.15, 1.45, z + 0.32)), seat, m);
  }
  b.build(root, false); // no shadows inside: the room reads lit, not a dark box
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.0).rotateY(-Math.PI / 2).translate(CK[0] + 0.99, CK[1] + 0.68, CK[2]), new THREE.MeshBasicMaterial({ map: panelTex(true) }));
  root.add(panel);
};

// ---------------- posed props ----------------
export class GimliProps {
  group = new THREE.Group();
  jet = new Jet();
  private cars: THREE.Group[] = [];
  private stick: THREE.Mesh;
  private slides: THREE.Mesh[] = [];
  constructor() {
    this.group.add(this.jet.group);
    for (let k = 0; k < N_CARS; k++) {
      const g = new THREE.Group(), cb = new Batch(), body = lam("raceCar" + k, () => ({ map: carTex(k) })), tyre = lam("tyre", () => ({ color: "#26262a" }));
      cb.add(boxGeo(V(-2.0, 0.3, -0.85), V(2.0, 0.85, 0.85)), body);
      cb.add(new THREE.SphereGeometry(0.75, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1.2, 0.7, 0.9).translate(-0.3, 0.85, 0), lam("carGlass", () => ({ color: "#2c3446" })));
      cb.add(boxGeo(V(-2.15, 0.95, -0.85), V(-1.85, 1.05, 0.85)), body); // spoiler
      for (const [x, z] of [[-1.3, -0.85], [-1.3, 0.85], [1.3, -0.85], [1.3, 0.85]]) cb.add(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 14).rotateX(Math.PI / 2).translate(x, 0.34, z), tyre);
      cb.build(g);
      g.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
      this.cars.push(g); this.group.add(g);
    }
    this.stick = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 8).translate(0, -0.5, 0), lam("dipstick", () => ({ color: "#f4f6f8" })));
    this.stick.visible = false; this.group.add(this.stick);
    for (const s of [-1, 1]) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 7.5).translate(0, 0, s * 3.75), lam("slide", () => ({ color: "#f2c230" })));
      sl.castShadow = true; sl.visible = false; this.slides.push(sl); this.group.add(sl);
    }
  }
  update(p: GimliPose, f: number, t: number) {
    this.jet.update(p.jet, t);
    for (let k = 0; k < this.cars.length; k++) {
      const c = this.cars[k], q = carOnOval(k, f, p.race);
      c.visible = q.show; c.position.set(q.pos[0], q.pos[1], q.pos[2]); c.rotation.y = q.yaw;
    }
    // dipstick: hangs from under the wing at stickAt, pulled down by u
    this.stick.visible = p.stick > 0;
    if (p.stick > 0) { this.stick.position.set(p.stickAt[0], p.stickAt[1], p.stickAt[2]); this.stick.scale.set(1, 0.2 + 1.5 * p.stick, 1); }
    // evacuation slides from the forward doors (jet frame), angled to the ground
    const jt = this.jet.group;
    this.slides.forEach((sl, i) => {
      sl.visible = p.jet.show && p.slides > 0;
      if (!sl.visible) return;
      const s = i ? 1 : -1;
      sl.position.copy(jt.localToWorld(new THREE.Vector3(16.5, 0.6, s * 2.4)));
      sl.rotation.set(s * 0.55 * p.slides, jt.rotation.y, 0);
      sl.scale.set(1, 1, Math.max(0.05, p.slides));
    });
  }
}
export { CROWD_AT };
