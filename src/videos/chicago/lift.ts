// The hero of "The Guests Never Noticed": a building riding up on screw jacks. Two rigs share it: the Lake Street row of
// shops (brick, six shopfronts with awnings and goods, plank stairs up to the doors) and the five-storey hotel (cream
// stone, a portico with a balcony, front steps that grow as it rises). Each rig: the building as one group moved up by
// the lift; needle beams through its base wall; a jack under every needle end (timber block, iron body, the turning
// collar and its bar, the screw reaching up to the needle); rows of jacks and timber cribbing in the dark gap under it.
// Posed every frame from story.ts propPose (row / hotel lift, the bar stroke).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, setSight } from "../../engine/build";
import { ctex, rep, planksHD, jit } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, V3, ROW_X0, ROW_X1, ROW_Z, ROW_D, ROW_H, JACK_Z, JACKS_X, HOTEL, HOTEL_W, HOTEL_D, HOTEL_H, HJACKS_X, HJACK_Z,
  BAR_Y, BAR_LEN, DOORS_X, PropPose } from "./story";

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
// ---------------- textures ----------------
const BRICKS = ["#b8553a", "#a84a34", "#c4623f", "#9c4630", "#b25a3e", "#a3503a", "#c06a48"];
/** real-size bricks (0.23 x 0.075 m), every brick its own jittered colour, soot streaks under the sills: never tiles */
const brickWall = (g: CanvasRenderingContext2D, r: () => number, W: number, H: number, PX: number, y0 = 0) => {
  g.fillStyle = "#d9c3a2"; g.fillRect(0, y0, W, H);
  const bw = 0.23 * PX, bh = 0.075 * PX;
  for (let y = y0, row = 0; y < y0 + H; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
    g.fillStyle = jit(r, BRICKS[Math.floor(r() * BRICKS.length)], 0.09, 4, 0.12);
    g.fillRect(x + 1, y + 1, bw - 1.6, bh - 1.6);
    if (r() < 0.25) { g.fillStyle = "rgba(255,225,190,0.14)"; g.fillRect(x + 1, y + 1, bw - 2, Math.max(1, bh * 0.25)); }
  }
  for (let i = 0; i < (W * H) / (PX * PX * 5); i++) {
    const x = r() * W, y = y0 + r() * H, rad = U(r, 0.5, 1.8) * PX, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = r() < 0.6 ? "60,35,30" : "240,215,180";
    gr.addColorStop(0, `rgba(${c},0.12)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
};
/** cut stone in courses (cream limestone), each block jittered, weathering blotches */
const stoneWall = (g: CanvasRenderingContext2D, r: () => number, W: number, H: number, PX: number, y0 = 0) => {
  g.fillStyle = "#b7a68a"; g.fillRect(0, y0, W, H);
  const ch = 0.42 * PX;
  for (let y = y0, row = 0; y < y0 + H; y += ch, row++) {
    let x = -r() * PX;
    while (x < W) {
      const bw = U(r, 0.8, 1.5) * PX;
      g.fillStyle = jit(r, ["#eadfc6", "#e3d6ba", "#efe5cf", "#ddcfb2"][Math.floor(r() * 4)], 0.05, 4, 0.2);
      g.fillRect(x + 1.5, y + 1.5, bw - 3, ch - 3);
      g.fillStyle = "rgba(255,250,235,0.35)"; g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
      g.fillStyle = "rgba(90,70,50,0.18)"; g.fillRect(x + 1.5, y + ch - 4, bw - 3, 2.5);
      x += bw;
    }
  }
  for (let i = 0; i < (W * H) / (PX * PX * 3); i++) {
    const x = r() * W, y = y0 + r() * H, rad = U(r, 0.4, 2.2) * PX, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const c = r() < 0.55 ? "120,100,70" : "255,250,235";
    gr.addColorStop(0, `rgba(${c},0.1)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
};
/** sash window with a stone or painted surround, warm glass with curtains and a glint */
const sashWin = (g: CanvasRenderingContext2D, r: () => number, cx: number, top: number, ww: number, wh: number, PX: number, trim: string, lit = false) => {
  const tr = 0.09 * PX;
  g.fillStyle = trim; g.fillRect(cx - ww / 2 - tr, top - tr * 1.6, ww + 2 * tr, wh + tr * 2.6);
  g.fillStyle = "rgba(60,40,30,0.35)"; g.fillRect(cx - ww / 2 - tr, top + wh + tr * 0.6, ww + 2 * tr, tr * 0.4);
  const gl = g.createLinearGradient(0, top, 0, top + wh);
  gl.addColorStop(0, lit ? "#6d5a52" : "#55668e"); gl.addColorStop(1, lit ? "#3a2c34" : "#2c3556");
  g.fillStyle = gl; g.fillRect(cx - ww / 2, top, ww, wh);
  if (r() < 0.6) { // curtains
    g.fillStyle = ["#e8d6b0", "#d9a6a0", "#c8d4b8", "#f0e2c4"][Math.floor(r() * 4)];
    g.beginPath(); g.moveTo(cx - ww / 2, top); g.lineTo(cx - ww / 2 + ww * 0.32, top); g.lineTo(cx - ww / 2, top + wh * 0.8); g.fill();
    g.beginPath(); g.moveTo(cx + ww / 2, top); g.lineTo(cx + ww / 2 - ww * 0.32, top); g.lineTo(cx + ww / 2, top + wh * 0.8); g.fill();
  }
  g.save(); g.beginPath(); g.rect(cx - ww / 2, top, ww, wh); g.clip(); g.fillStyle = "rgba(255,255,255,0.32)";
  g.translate(cx - ww * 0.15, top + wh / 2); g.rotate(0.7); g.fillRect(-ww * 0.05, -wh, ww * 0.1, wh * 2); g.restore();
  g.fillStyle = "#f2ead8"; g.fillRect(cx - 0.02 * PX, top, 0.04 * PX, wh); g.fillRect(cx - ww / 2, top + wh * 0.48, ww, 0.045 * PX);
  g.strokeStyle = "rgba(40,30,30,0.7)"; g.lineWidth = Math.max(1.5, PX * 0.012); g.strokeRect(cx - ww / 2, top, ww, wh);
};

/** the row's upper floors: brick, two floors of sash windows, a painted band between (44 x 7.7 m) */
const rowUpperTex = () => {
  const wm = ROW_X1 - ROW_X0, hm = ROW_H - 3.8, PX = 4096 / wm, W = 4096, H = Math.round(hm * PX);
  return ctex("rowUpper", W, H, (g, r) => {
    brickWall(g, r, W, H, PX);
    const n = 20;
    for (let fl = 0; fl < 2; fl++) for (let i = 0; i < n; i++) {
      const cx = ((i + 0.5) * W) / n, top = H - (fl * 3.3 + 1.0 + 1.75) * PX;
      sashWin(g, r, cx, top, 0.95 * PX, 1.75 * PX, PX, "#e8dcc2");
    }
    g.fillStyle = "#e8dcc2"; g.fillRect(0, H - 0.25 * PX, W, 0.25 * PX); // band over the shopfronts
  });
};
/** a sign pictogram (no words): hat, boot, bottle, scissors, book, key */
const sign = (g: CanvasRenderingContext2D, kind: number, cx: number, cy: number, s: number) => {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = "#f4e2b0"; g.strokeStyle = "#2b1f24"; g.lineWidth = 4;
  switch (kind % 6) {
    case 0: g.beginPath(); g.ellipse(0, 18, 46, 10, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-26, 16); g.lineTo(-22, -24); g.quadraticCurveTo(0, -36, 22, -24); g.lineTo(26, 16); g.fill(); g.stroke(); break;
    case 1: g.beginPath(); g.moveTo(-14, -34); g.lineTo(12, -34); g.lineTo(12, 6); g.lineTo(44, 16); g.lineTo(44, 30); g.lineTo(-16, 30); g.closePath(); g.fill(); g.stroke(); break;
    case 2: g.beginPath(); g.moveTo(-8, -36); g.lineTo(8, -36); g.lineTo(8, -16); g.lineTo(20, -4); g.lineTo(20, 32); g.lineTo(-20, 32); g.lineTo(-20, -4); g.lineTo(-8, -16); g.closePath(); g.fill(); g.stroke(); break;
    case 3: for (const s2 of [-1, 1]) { g.beginPath(); g.arc(s2 * 16, 20, 11, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(s2 * 12, 10); g.lineTo(-s2 * 22, -34); g.stroke(); } break;
    case 4: g.beginPath(); g.moveTo(-40, -24); g.lineTo(0, -16); g.lineTo(40, -24); g.lineTo(40, 26); g.lineTo(0, 34); g.lineTo(-40, 26); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -16); g.lineTo(0, 34); g.stroke(); break;
    case 5: g.beginPath(); g.arc(-22, 0, 16, 0, TAU); g.fill(); g.stroke(); g.fillRect(-6, -4, 48, 8); g.strokeRect(-6, -4, 48, 8); g.fillRect(28, 4, 6, 12); g.fillRect(38, 4, 6, 10); break;
  }
  g.restore();
};
const SHOPS = [
  { frame: "#2f5a46", sign: "#2f5a46", awn: ["#c0453a", "#f2e6cc"], goods: 0 },
  { frame: "#6a2f36", sign: "#6a2f36", awn: ["#2f6aa0", "#f2e6cc"], goods: 1 },
  { frame: "#24324a", sign: "#24324a", awn: ["#d9a441", "#f2e6cc"], goods: 2 },
  { frame: "#4a2f20", sign: "#5a3a26", awn: ["#3f8a5a", "#f2e6cc"], goods: 3 },
  { frame: "#3a3f5a", sign: "#3a3f5a", awn: ["#b5543a", "#e8d2a4"], goods: 4 },
  { frame: "#5a4a2a", sign: "#2f4a3a", awn: ["#7a4a8a", "#f2e6cc"], goods: 5 },
];
export const SHOP_W = (ROW_X1 - ROW_X0) / SHOPS.length;
/** goods in a display window: hats on stands, bolts of cloth, bottles, boots, books, lamps */
const goods = (g: CanvasRenderingContext2D, r: () => number, kind: number, x0: number, y0: number, w: number, h: number, PX: number) => {
  const base = y0 + h - 0.12 * PX;
  g.fillStyle = "#7a5034"; g.fillRect(x0, base, w, 0.12 * PX);
  const n = 5 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const cx = x0 + ((i + 0.5) * w) / n + U(r, -0.05, 0.05) * PX, s = PX / 100;
    const col = ["#c0453a", "#2f6aa0", "#d9a441", "#3f8a5a", "#7a4a8a", "#e8792e", "#f2e6cc"][Math.floor(r() * 7)];
    g.fillStyle = col; g.strokeStyle = "rgba(40,25,25,0.8)"; g.lineWidth = Math.max(1.5, s * 1.4);
    if (kind === 0) { // hats on stands
      g.fillRect(cx - s, base - 28 * s, 2 * s, 28 * s);
      g.beginPath(); g.ellipse(cx, base - 30 * s, 18 * s, 5 * s, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, base - 38 * s, 11 * s, 9 * s, 0, Math.PI, TAU); g.fill(); g.stroke();
    } else if (kind === 1) { // boots
      g.beginPath(); g.moveTo(cx - 8 * s, base - 30 * s); g.lineTo(cx + 4 * s, base - 30 * s); g.lineTo(cx + 4 * s, base - 8 * s); g.lineTo(cx + 18 * s, base - 4 * s); g.lineTo(cx + 18 * s, base); g.lineTo(cx - 8 * s, base); g.closePath(); g.fill(); g.stroke();
    } else if (kind === 2) { // bottles and jars
      const hh = U(r, 18, 34) * s;
      g.fillRect(cx - 7 * s, base - hh, 14 * s, hh); g.strokeRect(cx - 7 * s, base - hh, 14 * s, hh); g.fillRect(cx - 3 * s, base - hh - 8 * s, 6 * s, 8 * s);
      g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(cx - 4 * s, base - hh + 3 * s, 2.5 * s, hh - 6 * s);
    } else if (kind === 3) { // bolts of cloth, stacked
      for (let k = 0; k < 3; k++) { g.fillStyle = jit(r, col, 0.15); g.fillRect(cx - 14 * s, base - (k + 1) * 11 * s, 28 * s, 10 * s); g.strokeRect(cx - 14 * s, base - (k + 1) * 11 * s, 28 * s, 10 * s); }
    } else if (kind === 4) { // books standing
      for (let k = 0; k < 4; k++) { g.fillStyle = jit(r, col, 0.2, 20); const bh = U(r, 18, 28) * s; g.fillRect(cx - 12 * s + k * 6 * s, base - bh, 5.5 * s, bh); }
    } else { // oil lamps
      g.beginPath(); g.ellipse(cx, base - 10 * s, 10 * s, 9 * s, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = "rgba(240,248,255,0.7)"; g.fillRect(cx - 5 * s, base - 34 * s, 10 * s, 16 * s);
      g.strokeRect(cx - 5 * s, base - 34 * s, 10 * s, 16 * s);
    }
  }
};
/** one shopfront (7.33 x 3.8 m at 240 px/m): pilasters, a sign board with a pictogram, two display windows of goods,
 *  a panelled door at DOOR offset, a stall-riser of planks */
const shopTex = (i: number) => {
  const S = SHOPS[i], wm = SHOP_W, hm = 3.8, PX = 240, W = Math.round(wm * PX), H = Math.round(hm * PX), m = (v: number) => v * PX;
  return ctex("shop" + i, W, H, (g, r) => {
    g.fillStyle = S.frame; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 40; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * W, r() * H, U(r, 10, 80), U(r, 2, 6)); }
    // sign board
    g.fillStyle = S.sign; g.fillRect(m(0.2), m(0.1), W - m(0.4), m(0.7));
    g.strokeStyle = "#e8cf86"; g.lineWidth = m(0.03); g.strokeRect(m(0.28), m(0.16), W - m(0.56), m(0.58));
    sign(g, S.goods, W / 2, m(0.45), PX / 170);
    for (const sx of [W / 2 - m(1.6), W / 2 + m(1.6)]) { g.fillStyle = "#e8cf86"; g.beginPath(); g.arc(sx, m(0.45), m(0.07), 0, TAU); g.fill(); }
    // door (left part) and two windows
    const dx = m(1.2), dw = m(1.05), dt = m(1.25);
    const wins: [number, number][] = [[m(2.0), m(4.55)], [m(4.75), W - m(0.25)]];
    for (const [a, b] of wins) {
      g.fillStyle = "#3a2a24"; g.fillRect(a - m(0.08), m(1.0) - m(0.08), b - a + m(0.16), m(2.1) + m(0.16));
      const gl = g.createLinearGradient(0, m(1.0), 0, m(3.1)); gl.addColorStop(0, "#7d7a8e"); gl.addColorStop(1, "#3d3646");
      g.fillStyle = gl; g.fillRect(a, m(1.0), b - a, m(2.1));
      goods(g, r, S.goods, a + m(0.1), m(1.6), b - a - m(0.2), m(1.45), PX);
      g.fillStyle = "rgba(255,255,255,0.18)"; g.save(); g.beginPath(); g.rect(a, m(1.0), b - a, m(2.1)); g.clip();
      for (const k of [0.25, 0.7]) { g.save(); g.translate(a + (b - a) * k, m(2.0)); g.rotate(0.6); g.fillRect(-m(0.06), -m(2), m(0.12), m(4)); g.restore(); }
      g.restore();
      g.fillStyle = S.frame; g.fillRect((a + b) / 2 - m(0.03), m(1.0), m(0.06), m(2.1));
      // stall riser planks
      for (let y = m(3.15); y < H; y += m(0.13)) { g.fillStyle = jit(r, "#8a6040", 0.12); g.fillRect(a, y, b - a, m(0.12)); }
    }
    g.fillStyle = "#2b1d18"; g.fillRect(dx - dw / 2 - m(0.08), dt - m(0.08), dw + m(0.16), H - dt + m(0.08));
    g.fillStyle = jit(r, "#6a4028", 0.1); g.fillRect(dx - dw / 2, dt, dw, H - dt);
    for (const [py, ph] of [[dt + m(0.15), m(1.0)], [dt + m(1.35), m(0.95)]]) {
      g.fillStyle = py < dt + m(0.5) ? "#5c6a88" : "rgba(0,0,0,0.18)"; g.fillRect(dx - dw / 2 + m(0.12), py, dw - m(0.24), ph);
      g.strokeStyle = "rgba(255,220,180,0.25)"; g.lineWidth = 2; g.strokeRect(dx - dw / 2 + m(0.12), py, dw - m(0.24), ph);
    }
    g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(dx + dw / 2 - m(0.15), dt + m(1.25), m(0.04), 0, TAU); g.fill();
    // pilasters
    for (const px of [0, W - m(0.22)]) { g.fillStyle = "#e8dcc2"; g.fillRect(px, m(0.85), m(0.22), H - m(0.85)); g.fillStyle = "rgba(60,40,30,0.25)"; g.fillRect(px + m(0.17), m(0.85), m(0.05), H - m(0.85)); }
  });
};
/** awning stripes */
const awnTex = (a: string, b: string) => ctex("awn" + a + b, 256, 128, (g, r) => {
  for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? b : a; g.fillRect(x, 0, 32, 128); }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(0,0,0,0.05)"; g.fillRect(r() * 256, r() * 128, 20, 2); }
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 118, 256, 10);
});
/** the hotel front: cream stone, five floors of tall windows, a string course per floor (44 x 19.5 m) */
const hotelTex = (upper: boolean) => {
  const wm = HOTEL_W, hm = upper ? HOTEL_H - 4.2 : 4.2, PX = 4096 / wm, W = 4096, H = Math.round(hm * PX);
  return ctex(upper ? "hotelUp" : "hotelLow", W, H, (g, r) => {
    stoneWall(g, r, W, H, PX);
    if (upper) {
      for (let fl = 0; fl < 4; fl++) {
        const yb = H - (fl * 3.6 + 0.9) * PX;
        g.fillStyle = "#f4ecd8"; g.fillRect(0, H - fl * 3.6 * PX - 0.3 * PX, W, 0.3 * PX);
        g.fillStyle = "rgba(90,70,50,0.25)"; g.fillRect(0, H - fl * 3.6 * PX - 0.06 * PX, W, 0.06 * PX);
        for (let i = 0; i < 16; i++) {
          const cx = ((i + 0.5) * W) / 16;
          if (fl === 0 && Math.abs(cx / PX - wm / 2) < 4.6) continue; // the balcony doors are 3D
          sashWin(g, r, cx, yb - 2.0 * PX, 1.0 * PX, 2.0 * PX, PX, "#f6efdc");
        }
      }
    } else {
      for (let i = 0; i < 16; i++) {
        const cx = ((i + 0.5) * W) / 16;
        if (Math.abs(cx / PX - wm / 2) < 4.6) continue;
        sashWin(g, r, cx, H - 3.2 * PX, 1.05 * PX, 2.2 * PX, PX, "#f6efdc");
      }
      g.fillStyle = "rgba(80,60,40,0.3)"; g.fillRect(0, H - 0.5 * PX, W, 0.5 * PX);
    }
  });
};
/** the hotel's double door under the portico */
const doorTex = () => ctex("hotelDoor", 512, 640, (g, r) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#2b1d18"; g.fillRect(56, 60, 400, 580);
  for (const x of [70, 262]) {
    g.fillStyle = jit(r, "#5a3220", 0.06); g.fillRect(x, 74, 180, 566);
    g.fillStyle = "#6f6a8a"; g.fillRect(x + 22, 96, 136, 220);
    g.strokeStyle = "rgba(255,220,180,0.3)"; g.lineWidth = 4; g.strokeRect(x + 22, 350, 136, 250);
  }
  g.fillStyle = "#6f6a8a"; g.beginPath(); g.arc(256, 60, 200, Math.PI, TAU); g.fill();
  g.strokeStyle = "#f4ecd8"; g.lineWidth = 10; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(256, 60); g.lineTo(256 + 200 * Math.cos(Math.PI + (k * Math.PI) / 6), 60 + 200 * Math.sin(Math.PI + (k * Math.PI) / 6)); g.stroke(); }
  g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(240, 380, 9, 0, TAU); g.arc(272, 380, 9, 0, TAU); g.fill();
});
/** rough sawn timber (cribbing, needles, plank stairs): long grain, knots, each board its own tone */
export const timberTex = () => ctex("timberRough", 512, 512, (g, r) => {
  g.fillStyle = "#9a7048"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = jit(r, "#9a7048", 0.14, 6); g.fillRect(0, y, 512, 62);
    for (let k = 0; k < 14; k++) { g.strokeStyle = r() < 0.5 ? "rgba(60,35,20,0.3)" : "rgba(255,225,180,0.2)"; g.lineWidth = 1 + r() * 2; g.beginPath(); const yy = y + r() * 60; g.moveTo(0, yy); g.bezierCurveTo(170, yy + U(r, -6, 6), 340, yy + U(r, -6, 6), 512, yy); g.stroke(); }
    if (r() < 0.7) { const kx = r() * 512, ky = y + 16 + r() * 30; g.fillStyle = "rgba(70,40,20,0.55)"; g.beginPath(); g.ellipse(kx, ky, 9, 5, 0, 0, TAU); g.fill(); }
    g.fillStyle = "rgba(40,25,15,0.6)"; g.fillRect(0, y + 62, 512, 2);
  }
});
const iron = () => lam("jackIron", () => ({ color: "#4a4e5a" }));
const ironHi = () => lam("jackIronHi", () => ({ color: "#6a707e" }));
const timber = () => lam("timberRough", () => ({ map: timberTex(), color: "#ffffff" }));
const timberD = () => lam("timberDark", () => ({ map: timberTex(), color: "#8a7a70" }));
const voidM = () => lam("gapVoid", () => ({ map: rep(planksHD(), 2, 0.6), color: "#5a4a40" }));

// ---------------- one jack ----------------
const JB = { base: 0.26, body: 0.95, collar: 1.06 };
const jackStatic = (b: Batch, x: number, z: number, m: THREE.Matrix4) => {
  b.add(boxGeo(V(x - 0.32, 0, z - 0.32), V(x + 0.32, JB.base, z + 0.32)), timber(), m);
  b.add(new THREE.CylinderGeometry(0.11, 0.19, JB.body - JB.base, 12).translate(x, (JB.base + JB.body) / 2, z), iron(), m);
  b.add(new THREE.CylinderGeometry(0.15, 0.15, JB.collar - JB.body + 0.02, 12).translate(x, (JB.body + JB.collar) / 2, z), ironHi(), m);
};
/** screws: unit height from y = 0 (scaled per frame to reach the needle) */
const screwGeo = (xs: [number, number][]) => {
  const parts = xs.map(([x, z]) => new THREE.CylinderGeometry(0.06, 0.06, 1, 10, 1, true).translate(x, 0.5, z));
  const b = new Batch(); for (const p of parts) b.add(p, iron(), new THREE.Matrix4());
  const g = new THREE.Group(); b.build(g, true);
  return g.children[0] as THREE.Mesh;
};
const BAR_GEO = new THREE.CylinderGeometry(0.03, 0.03, BAR_LEN + 0.3, 8).rotateX(Math.PI / 2).translate(0, 0, (BAR_LEN - 0.3) / 2);

/** a jack rig under one building: the building group rides up by `lift`; the front jacks' bars turn with the stroke */
class Rig {
  group = new THREE.Group();
  building = new THREE.Group();
  bars: THREE.Mesh[] = [];
  screws: THREE.Mesh;
  cribs: THREE.Mesh;
  constructor(public o: V3, public front: number[], public jz: number, inner: [number, number][], cribs: [number, number][], buildFn: (b: Batch, bb: Batch) => void) {
    const G = this.group, m = new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
    const sb = new Batch(), bb = new Batch();
    for (const x of front) jackStatic(sb, x, jz, m);
    for (const [x, z] of inner) jackStatic(sb, x, z, m);
    buildFn(sb, bb);
    sb.build(G, true);
    bb.build(this.building, true);
    G.add(this.building);
    this.building.position.set(0, 0, 0);
    this.screws = screwGeo([...front.map((x) => [x, jz] as [number, number]), ...inner]);
    this.screws.position.set(o[0], o[1] + JB.collar, o[2]); this.screws.matrixAutoUpdate = true; G.add(this.screws);
    // cribbing: crossed timber stacks, unit height (scaled per frame)
    const cb = new Batch(), I = new THREE.Matrix4();
    for (const [x, z] of cribs) for (let k = 0; k < 6; k++) {
      const y0 = k / 6, y1 = (k + 0.92) / 6;
      if (k % 2) for (const s of [-1, 1]) cb.add(boxGeo(V(x - 0.6, y0, z + s * 0.4 - 0.12), V(x + 0.6, y1, z + s * 0.4 + 0.12)), k % 4 === 1 ? timber() : timberD(), I);
      else for (const s of [-1, 1]) cb.add(boxGeo(V(x + s * 0.4 - 0.12, y0, z - 0.6), V(x + s * 0.4 + 0.12, y1, z + 0.6)), k % 4 === 0 ? timber() : timberD(), I);
    }
    const cg = new THREE.Group(); cb.build(cg, true);
    this.cribs = cg.children[0] as THREE.Mesh;
    this.cribs.position.set(o[0], o[1], o[2]); this.cribs.matrixAutoUpdate = true; G.add(this.cribs);
    for (let i = 0; i < front.length; i++) {
      const bar = new THREE.Mesh(BAR_GEO, ironHi()); bar.castShadow = true; bar.receiveShadow = true;
      bar.position.set(o[0] + front[i], o[1] + BAR_Y, o[2] + jz); G.add(bar); this.bars.push(bar);
    }
  }
  update(lift: number, stroke: number) {
    this.building.position.y = lift;
    this.building.updateMatrixWorld(true);
    this.screws.scale.y = Math.max(0.02, lift + 0.05 - JB.collar);
    this.cribs.scale.y = Math.max(0.05, lift - 0.02);
    this.bars.forEach((b, i) => { b.rotation.y = barYaw(i, stroke); });
  }
}
/** the front jacks' bars point out to the street (+z) and swing with the stroke; even ones are pushed toward -x */
export const barSide = (i: number) => (i % 2 ? 1 : -1);
export const barYaw = (i: number, stroke: number) => barSide(i) * (0.5 * Math.sin(Math.PI * stroke) + 0.08 * Math.sin(i * 2.3));
/** world point at the end of front bar i (where the jack man's hands are) */
export const barEnd = (o: V3, x: number, jz: number, i: number, stroke: number): V3 => {
  const a = barYaw(i, stroke);
  return [o[0] + x + Math.sin(a) * BAR_LEN, o[1] + BAR_Y, o[2] + jz + Math.cos(a) * BAR_LEN];
};

// ---------------- the row of shops ----------------
const buildRow = (sb: Batch, bb: Batch) => {
  setSight([]);
  const x0 = ROW_X0, x1 = ROW_X1, zf = ROW_Z, zb = ROW_Z - ROW_D, H = ROW_H, I = new THREE.Matrix4().setPosition(0, D0, 0);
  const brick = lam("rowSide", () => ({ map: ctex("rowSideTex", 2048, 1024, (g, r) => brickWall(g, r, 2048, 1024, 2048 / 14)), color: "#ffffff" }));
  // upper front, sides, roof, underside
  bb.add(quad(V(x0, 3.8, zf), V(x1, 3.8, zf), V(x1, H, zf), V(x0, H, zf)), lam("rowUpper", () => ({ map: rowUpperTex() })), I);
  bb.add(quad(V(x0, 0, zb), V(x0, 0, zf), V(x0, H, zf), V(x0, H, zb)), brick, I);
  bb.add(quad(V(x1, 0, zf), V(x1, 0, zb), V(x1, H, zb), V(x1, H, zf)), brick, I);
  bb.add(quad(V(x1, 0, zb), V(x0, 0, zb), V(x0, H, zb), V(x1, H, zb)), brick, I);
  bb.add(quad(V(x0, H, zf), V(x1, H, zf), V(x1, H, zb), V(x0, H, zb)), lam("tarRoof", () => ({ color: "#5a5058" })), I);
  bb.add(quad(V(x0, 0, zb), V(x1, 0, zb), V(x1, 0, zf), V(x0, 0, zf)), timberD(), I);
  // shopfronts + the sill beam under them
  SHOPS.forEach((_, i) => {
    const a = x0 + i * SHOP_W, b2 = a + SHOP_W;
    bb.add(quad(V(a, 0, zf), V(b2, 0, zf), V(b2, 3.8, zf), V(a, 3.8, zf)), lam("shop" + i, () => ({ map: shopTex(i) })), I);
    // awning over the two windows: a sloped striped quad with its valance
    const aw = lam("awn" + i, () => ({ map: awnTex(SHOPS[i].awn[0], SHOPS[i].awn[1]), side: THREE.DoubleSide }));
    bb.add(quad(V(a + 2.0, 2.75, zf + 1.5), V(b2 - 0.2, 2.75, zf + 1.5), V(b2 - 0.2, 3.55, zf + 0.02), V(a + 2.0, 3.55, zf + 0.02), 3, 1), aw, I);
    bb.add(quad(V(a + 2.0, 2.5, zf + 1.5), V(b2 - 0.2, 2.5, zf + 1.5), V(b2 - 0.2, 2.75, zf + 1.5), V(a + 2.0, 2.75, zf + 1.5), 3, 0.3), aw, I);
    for (const xx of [a + 2.05, b2 - 0.25]) bb.add(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6).rotateX(Math.PI / 2).translate(xx, 2.76, zf + 0.75), iron(), I);
  });
  bb.add(boxGeo(V(x0 - 0.1, -0.35, zf - 0.3), V(x1 + 0.1, 0.05, zf + 0.12)), timber(), I);
  // cornice and parapet
  bb.add(boxGeo(V(x0 - 0.3, H - 0.6, zf - 0.1), V(x1 + 0.3, H - 0.25, zf + 0.45)), lam("cornice", () => ({ color: "#e8dcc2" })), I);
  bb.add(boxGeo(V(x0 - 0.15, H - 0.25, zf - 0.2), V(x1 + 0.15, H + 0.5, zf + 0.25)), brick, I);
  for (let x = x0 + 1; x < x1; x += 2.2) bb.add(boxGeo(V(x - 0.12, H - 0.85, zf), V(x + 0.12, H - 0.6, zf + 0.35)), lam("cornice", () => ({ color: "#e8dcc2" })), I);
  // chimneys
  for (const x of [-16, -4, 9, 18]) bb.add(boxGeo(V(x - 0.45, H, zf - 6), V(x + 0.45, H + 1.8, zf - 5.2)), brick, I);
  // needles through the base wall, one per front jack
  for (const x of JACKS_X) bb.add(boxGeo(V(x - 0.16, 0.05, zf - 1.0), V(x + 0.16, 0.38, JACK_Z + 0.3)), timber(), I);
  // the dark gap: plank hoardings at the back and the ends (on the ground, never lifted)
  sb.add(quad(V(x1, 0, zb + 0.6), V(x0, 0, zb + 0.6), V(x0, 3.4, zb + 0.6), V(x1, 3.4, zb + 0.6), 6, 1), voidM(), I);
  sb.add(quad(V(x0 + 0.2, 0, zb), V(x0 + 0.2, 0, zf - 0.5), V(x0 + 0.2, 3.4, zf - 0.5), V(x0 + 0.2, 3.4, zb), 2, 1), voidM(), I);
  sb.add(quad(V(x1 - 0.2, 0, zf - 0.5), V(x1 - 0.2, 0, zb), V(x1 - 0.2, 3.4, zb), V(x1 - 0.2, 3.4, zf - 0.5), 2, 1), voidM(), I);
};
/** the plank stairs the customers climb to each shop door (rebuilt per lift) */
class Stairs {
  mesh = new THREE.Mesh(new THREE.BufferGeometry(), timber());
  private key = -1;
  constructor(public spots: [number, number][], public out: [number, number]) { this.mesh.castShadow = true; this.mesh.receiveShadow = true; }
  update(top: number) {
    const n = Math.max(1, Math.round(top / 0.2)), k = n * 1000 + Math.round(top * 100);
    if (k === this.key) return;
    this.key = k;
    const b = new Batch(), I = new THREE.Matrix4(), rise = top / n;
    for (const [x, z] of this.spots) for (let s = 0; s < n; s++) {
      const y1 = top - s * rise, d0 = s * 0.3, d1 = d0 + 0.3;
      const [ox, oz] = this.out;
      const xa = x - 0.6, xb = x + 0.6, za = z + oz * d0, zb2 = z + oz * d1;
      b.add(boxGeo(V(Math.min(xa, xb) + ox * d0, 0, Math.min(za, zb2)), V(Math.max(xa, xb) + ox * d0, y1, Math.max(za, zb2))), s % 2 ? timber() : timberD(), I);
    }
    const g = new THREE.Group(); b.build(g, true);
    const nm = g.children[0] as THREE.Mesh;
    this.mesh.geometry.dispose(); this.mesh.geometry = nm.geometry;
  }
}

// ---------------- the hotel ----------------
const buildHotel = (sb: Batch, bb: Batch) => {
  setSight([]);
  const hw = HOTEL_W / 2, zf = 0, zb = -HOTEL_D, H = HOTEL_H, I = new THREE.Matrix4().setPosition(HOTEL[0], HOTEL[1], HOTEL[2]);
  const side = lam("hotelSide", () => ({ map: ctex("hotelSideTex", 2048, 1024, (g, r) => stoneWall(g, r, 2048, 1024, 2048 / 20)) }));
  const trim = lam("hotelTrim", () => ({ color: "#f6efdc" }));
  bb.add(quad(V(-hw, 0, zf), V(hw, 0, zf), V(hw, 4.2, zf), V(-hw, 4.2, zf)), lam("hotelLow", () => ({ map: hotelTex(false) })), I);
  bb.add(quad(V(-hw, 4.2, zf), V(hw, 4.2, zf), V(hw, H, zf), V(-hw, H, zf)), lam("hotelUp", () => ({ map: hotelTex(true) })), I);
  bb.add(quad(V(-hw, 0, zb), V(-hw, 0, zf), V(-hw, H, zf), V(-hw, H, zb)), side, I);
  bb.add(quad(V(hw, 0, zf), V(hw, 0, zb), V(hw, H, zb), V(hw, H, zf)), side, I);
  bb.add(quad(V(hw, 0, zb), V(-hw, 0, zb), V(-hw, H, zb), V(hw, H, zb)), side, I);
  bb.add(quad(V(-hw, H, zf), V(hw, H, zf), V(hw, H, zb), V(-hw, H, zb)), lam("tarRoof", () => ({ color: "#5a5058" })), I);
  bb.add(quad(V(-hw, 0, zb), V(hw, 0, zb), V(hw, 0, zf), V(-hw, 0, zf)), timberD(), I);
  // cornice, string course, quoins
  bb.add(boxGeo(V(-hw - 0.4, H - 0.8, zf - 0.1), V(hw + 0.4, H - 0.2, zf + 0.6)), trim, I);
  bb.add(boxGeo(V(-hw - 0.2, H - 0.2, zf - 0.2), V(hw + 0.2, H + 0.7, zf + 0.25)), side, I);
  for (let x = -hw + 0.8; x < hw; x += 1.4) bb.add(boxGeo(V(x - 0.15, H - 1.15, zf), V(x + 0.15, H - 0.8, zf + 0.45)), trim, I);
  bb.add(boxGeo(V(-hw - 0.1, 4.1, zf - 0.1), V(hw + 0.1, 4.35, zf + 0.25)), trim, I);
  for (const s of [-1, 1]) for (let y = 0.3; y < H - 1; y += 0.9) bb.add(boxGeo(V(s * hw - 0.35 - (s > 0 ? 0.1 : -0.1), y, zf - 0.05), V(s * hw + 0.35 - (s > 0 ? 0.1 : -0.1), y + 0.45, zf + 0.12)), trim, I);
  bb.add(boxGeo(V(-hw - 0.1, -0.35, zf - 0.3), V(hw + 0.1, 0.05, zf + 0.12)), timber(), I);
  // the portico: a door, four columns, the balcony on top with a balustrade and its glazed doors
  bb.add(new THREE.PlaneGeometry(3.0, 3.75).translate(0, 1.875, zf + 0.02), lam("hotelDoor", () => ({ map: doorTex() })), I);
  for (const x of [-3.9, -1.5, 1.5, 3.9]) {
    bb.add(new THREE.CylinderGeometry(0.24, 0.28, 3.85, 16).translate(x, 1.98, 2.3), trim, I);
    bb.add(boxGeo(V(x - 0.36, 0, 1.94), V(x + 0.36, 0.14, 2.66)), trim, I);
    bb.add(boxGeo(V(x - 0.36, 3.86, 1.94), V(x + 0.36, 4.0, 2.66)), trim, I);
  }
  bb.add(boxGeo(V(-4.5, 4.0, -0.05), V(4.5, 4.32, 2.8)), trim, I);
  bb.add(boxGeo(V(-4.4, 4.32, 0), V(4.4, 4.36, 2.7)), lam("balconyFloor", () => ({ map: rep(planksHD(), 1, 0.4), color: "#b89070" })), I);
  for (let x = -4.35; x <= 4.36; x += 0.29) bb.add(new THREE.CylinderGeometry(0.045, 0.06, 0.78, 8).translate(x, 4.75, 2.62), trim, I);
  for (const s of [-1, 1]) for (let z = 0.15; z < 2.6; z += 0.29) bb.add(new THREE.CylinderGeometry(0.045, 0.06, 0.78, 8).translate(s * 4.35, 4.75, z), trim, I);
  bb.add(boxGeo(V(-4.45, 5.12, 2.52), V(4.45, 5.24, 2.72)), trim, I);
  for (const s of [-1, 1]) bb.add(boxGeo(V(s * 4.45 - 0.1, 5.12, 0), V(s * 4.45 + 0.1, 5.24, 2.72)), trim, I);
  for (const x of [-2.4, 0, 2.4]) bb.add(new THREE.PlaneGeometry(1.4, 2.6).translate(x, 5.65, zf + 0.02), lam("hotelDoor", () => ({ map: doorTex() })), I);
  // flags on the roof
  const pole = lam("flagPole", () => ({ color: "#f4f1ea" }));
  for (const x of [-hw + 3, 0, hw - 3]) {
    bb.add(new THREE.CylinderGeometry(0.06, 0.08, 5, 8).translate(x, H + 3.2, -1), pole, I);
    bb.add(quad(V(x, H + 4.1, -1), V(x + 2.4, H + 4.0, -1), V(x + 2.4, H + 5.4, -1), V(x, H + 5.6, -1)), lam("usFlag", () => ({ map: usFlag(), side: THREE.DoubleSide })), I);
  }
  // chimneys
  for (const x of [-15, -5, 6, 16]) bb.add(boxGeo(V(x - 0.5, H, -12), V(x + 0.5, H + 2.2, -11)), side, I);
  // needles
  for (const x of HJACKS_X) bb.add(boxGeo(V(x - 0.16, 0.05, zf - 1.0), V(x + 0.16, 0.38, HJACK_Z + 0.3)), timber(), I);
  // the gap's hoardings
  sb.add(quad(V(hw, 0, zb + 0.6), V(-hw, 0, zb + 0.6), V(-hw, 3.6, zb + 0.6), V(hw, 3.6, zb + 0.6), 6, 1), voidM(), I);
  sb.add(quad(V(-hw + 0.2, 0, zb), V(-hw + 0.2, 0, zf - 0.5), V(-hw + 0.2, 3.6, zf - 0.5), V(-hw + 0.2, 3.6, zb), 2, 1), voidM(), I);
  sb.add(quad(V(hw - 0.2, 0, zf - 0.5), V(hw - 0.2, 0, zb), V(hw - 0.2, 3.6, zb), V(hw - 0.2, 3.6, zf - 0.5), 2, 1), voidM(), I);
};
/** a 33-star flag of 1860 (simplified: stripes and a starry canton) */
const usFlag = () => ctex("usFlag1860", 256, 160, (g) => {
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f0e6" : "#c8323a"; g.fillRect(0, (k * 160) / 13, 256, 160 / 13 + 1); }
  g.fillStyle = "#24407a"; g.fillRect(0, 0, 110, 86);
  g.fillStyle = "#f4f0e6"; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(10 + c * 18 + (r % 2) * 6, 10 + r * 16, 3, 0, TAU); g.fill(); }
});

// ---------------- the two rigs ----------------
const grid = (xs: number[], zs: number[]) => xs.flatMap((x) => zs.map((z) => [x, z] as [number, number]));
export class Lifts {
  group = new THREE.Group();
  row: Rig; hotel: Rig;
  rowStairs: Stairs; hotelSteps: Stairs;
  constructor() {
    const rowInner = grid(JACKS_X.filter((_, i) => i % 2 === 0).map((x) => x + 1.2), [ROW_Z - 2.4, ROW_Z - 5.6, ROW_Z - 9.0]);
    const rowCribs = grid([-17, -9, -1, 7, 15], [ROW_Z - 4.0, ROW_Z - 10.5]);
    this.row = new Rig([0, D0, 0], JACKS_X, JACK_Z, rowInner, rowCribs, buildRow);
    const hInner = grid(HJACKS_X.filter((_, i) => i % 2 === 0).map((x) => x + 1.1), [-2.4, -6, -10, -15]);
    const hCribs = grid([-16, -8, 0, 8, 16], [-4.5, -12, -18]);
    this.hotel = new Rig(HOTEL, HJACKS_X, HJACK_Z, hInner, hCribs, buildHotel);
    this.group.add(this.row.group, this.hotel.group);
    // the plank stairs up to every shop door, out over the plank walk; the hotel's front steps out of the portico
    this.rowStairs = new Stairs(DOORS_X.map((x) => [x, ROW_Z + 0.05] as [number, number]), [0, 1]);
    this.rowStairs.mesh.position.set(0, D0, 0);
    this.hotelSteps = new Stairs([[0, 2.75]], [0, 1]);
    this.hotelSteps.mesh.position.set(HOTEL[0], HOTEL[1], HOTEL[2]);
    // the hotel steps are wider than a shop stair
    this.hotelSteps.mesh.scale.set(2.5, 1, 1);
    this.group.add(this.rowStairs.mesh, this.hotelSteps.mesh);
  }
  update(p: PropPose) {
    this.row.update(p.row, p.stroke);
    this.hotel.update(p.hotel, p.stroke);
    this.rowStairs.update(p.row);
    this.hotelSteps.update(p.hotel);
  }
}
void NOINK;
