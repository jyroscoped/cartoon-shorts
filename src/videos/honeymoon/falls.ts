// The hero of "A Thermometer for Two": the valley's three waterfalls, procedural and posed every frame from story.ts
// (propPose: spray). Each fall is a curved sheet with streaks running down it (a smooth noise in (x, y + speed t), so
// nothing ever wraps or jumps), a white foam crown where it hits, a drifting spray cloud, and churned white water in
// the pool round its foot. Everything unlit lives on the NOINK layer; the sheet itself is inked at its edges by the
// world ink pass.
import * as THREE from "three";
import { NOINK } from "../../engine/ink";
import { untone } from "../../engine/shade";
import { VALLEY, CLIFF_Z, FALLS, POND, V3 } from "./story";

const NOISE = `
float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(fh(i), fh(i+vec2(1.0,0.0)), f.x), mix(fh(i+vec2(0.0,1.0)), fh(i+vec2(1.0,1.0)), f.x), f.y); }`;

/** the falling sheet: u across 0..1, v down 0..1 (top lip = 0) */
const sheetMat = (U: FallU, seed: number) => new THREE.ShaderMaterial({
  uniforms: { ...U, uSeed: { value: seed } },
  transparent: true, depthWrite: true, side: THREE.DoubleSide,
  vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform float uT, uSeed; uniform vec3 uDeep, uMid, uFoam; varying vec2 vU; ${NOISE}
    void main(){
      float x = vU.x, v = vU.y;
      // ragged side edges that wander slowly
      float edge = 0.06 + 0.05 * fn(vec2(v * 6.0 + uSeed, uT * 0.4));
      float side = smoothstep(0.0, edge, x) * smoothstep(0.0, edge, 1.0 - x);
      if (side < 0.5) discard;
      // streaks: long thin noise bands sliding down, faster lower down
      float s1 = fn(vec2(x * 26.0 + uSeed, v * 2.2 - uT * 2.6));
      float s2 = fn(vec2(x * 61.0 + uSeed * 3.0, v * 4.0 - uT * 4.1));
      vec3 c = mix(uDeep, uMid, smoothstep(0.35, 0.75, s1));
      c = mix(c, uFoam, smoothstep(0.62, 0.8, s2) * 0.85);
      c = mix(c, uFoam, smoothstep(0.7, 1.0, v) * 0.55 + smoothstep(0.12, 0.0, v) * 0.5);
      // a bright rim down both edges
      c = mix(c, uFoam, (1.0 - smoothstep(0.0, edge * 2.2, min(x, 1.0 - x))) * 0.7);
      gl_FragColor = vec4(c, 1.0);
    }`,
});
/** a round soft blob of foam / spray (alpha), drawn into a canvas once */
const puffTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d")!;
    for (const [x, y, r] of [[128, 140, 90], [80, 120, 60], [176, 118, 64], [128, 88, 60]] as const) {
      const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.7, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
type FallU = { uT: { value: number }; uDeep: { value: THREE.Color }; uMid: { value: THREE.Color }; uFoam: { value: THREE.Color } };

type Puff = { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; base: V3; k: number; r: number; rise: number; spray: boolean };
export class Falls {
  group = new THREE.Group();
  U: FallU = { uT: { value: 0 }, uDeep: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uFoam: { value: new THREE.Color() } };
  private puffs: Puff[] = [];
  constructor() {
    const tex = puffTex();
    FALLS.forEach(([fx, top, w], i) => {
      const x = VALLEY[0] + fx, z0 = VALLEY[2] + CLIFF_Z - 0.15, foot = i === 0 ? POND.y + 0.05 : 0.6, h = top - foot;
      // the sheet: leaves the lip outward, then drops nearly straight (a slight bulge), foot 1.6 m out from the wall
      const g = new THREE.PlaneGeometry(w, h, 6, 24), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const v = 0.5 - p.getY(k) / h; // 0 top .. 1 bottom
        const out = 0.55 * Math.sqrt(Math.max(0, v)) + 1.1 * v;
        p.setXYZ(k, x + p.getX(k) * (1 + 0.18 * v), VALLEY[1] + top - v * h, z0 - out);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, sheetMat(this.U, i * 7.3 + 1.1));
      m.frustumCulled = false;
      this.group.add(m);
      // foam crown at the foot and spray drifting up and out
      const n = i === 0 ? 14 : 7, fz = z0 - 1.65;
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: true });
        const mm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        mm.layers.set(NOINK); mm.renderOrder = 2;
        const spray = k % 2 === 1;
        this.puffs.push({ m: mm, mat, base: [x + (((k * 0.618) % 1) - 0.5) * w * 1.1, VALLEY[1] + foot, fz], k: k / n, r: (i === 0 ? 1.7 : 0.9) * (spray ? 1.5 : 1), rise: spray ? 3.2 : 0.9, spray });
        this.group.add(mm);
      }
    });
    // churned white water in the pool round the main fall's foot (a flat ring of foam)
    const ring = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
    ring.position.set(VALLEY[0] + FALLS[0][0], VALLEY[1] + POND.y + 0.04, VALLEY[2] + CLIFF_Z - 2.2); ring.scale.set(4.4, 1, 2.6); ring.layers.set(NOINK);
    this.group.add(ring);
  }
  /** colours per light: deep, mid, foam (on-screen targets, tone-map-inverted) */
  setLook(golden: boolean, night: boolean) {
    const c = golden ? ["#4f6aa8", "#9fb0d8", "#ffe6c8"] : night ? ["#1a2a50", "#2a4470", "#8aa0c8"] : ["#3f9fc8", "#8fd4ec", "#f6fbff"];
    untone(c[0], this.U.uDeep.value); untone(c[1], this.U.uMid.value); untone(c[2], this.U.uFoam.value);
    for (const p of this.puffs) p.mat.color.set(golden ? "#ffe8d0" : "#ffffff");
  }
  update(t: number, spray: number, cam: THREE.Camera) {
    this.U.uT.value = t;
    for (const p of this.puffs) {
      const u = (t * (p.spray ? 0.28 : 0.55) + p.k) % 1; // each puff is born, grows and fades to nothing before it restarts
      const a = Math.sin(Math.PI * u) ** 1.2;
      const s = p.r * (0.6 + 0.9 * u) * (p.spray ? Math.max(0.6, spray) : 1);
      p.m.position.set(p.base[0] + 0.6 * Math.sin(p.k * 9 + t * 0.7), p.base[1] + 0.25 + u * p.rise * (p.spray ? spray : 1), p.base[2] - u * (p.spray ? 1.8 * spray : 0.6));
      p.m.scale.set(s, s * 0.8, 1);
      p.m.quaternion.copy(cam.quaternion);
      p.mat.opacity = (p.spray ? 0.55 : 0.95) * a;
    }
  }
}
