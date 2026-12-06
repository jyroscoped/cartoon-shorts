// The moving things of "Left, Right, Splash": the plank deck of the chain bridge (a grid posed from story.ts deckY, so
// it bounces and its corner drops), its chains and hangers, the iron post that topples, the ground anchor bolt that
// snaps, and the ropes of the child's swing. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { lam, Strand } from "../../engine/build";
import { planksHD, rep } from "../../engine/paint";
import { D0, L, BW, DY, TOPY, ANCH, SWING, deckY, topple, boltK, PropPose } from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const iron = () => lam("heroIron", () => ({ color: "#3f4450" }));
const postM = () => lam("chainPost", () => ({ color: "#4f6f74" }));
const gold = () => lam("brass", () => ({ color: "#d9a441" }));
const plank = () => lam("deckPlank", () => ({ map: rep(planksHD(), 1, 1), color: "#d2a576", side: THREE.DoubleSide }));
const under = () => lam("deckUnder", () => ({ map: rep(planksHD(), 1, 1), color: "#7a5638", side: THREE.DoubleSide }));

/** one sheet of the deck: x across (-BW..BW), z along the river crossing (-L..L), dy below the walking surface */
class Sheet {
  mesh: THREE.Mesh;
  constructor(private dy: number, mat: THREE.Material, private nx = 8, private nz = 48) {
    const g = new THREE.PlaneGeometry(1, 1, nx, nz).rotateX(-Math.PI / 2), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 11);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.castShadow = dy > 0;
  }
  set(id: number, f: number) {
    const p = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j <= this.nz; j++) for (let i = 0; i <= this.nx; i++) {
      const x = (i / this.nx - 0.5) * 2 * BW, z = (j / this.nz - 0.5) * 2 * L;
      p.setXYZ(j * (this.nx + 1) + i, x, deckY(x, z, id, f) - this.dy, z);
    }
    p.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
}

const NC = 30;
export class Hero {
  group = new THREE.Group();
  private top = new Sheet(0, plank());
  private bot = new Sheet(0.26, under());
  private sides = [-1, 1].map(() => new Strand(25, 0.16, 0.34, lam("deckBeam", () => ({ color: "#8a5f3e" })), 1));
  private rails = [-1, 1].map(() => new Strand(25, 0.08, 0.08, postM(), 1));
  private chains = [-1, 1].map(() => new Strand(NC, 0.13, 0.13, iron(), 1));
  private hangers: THREE.Mesh[] = [];
  private posts: THREE.Mesh[] = [];
  private tower = new THREE.Group();
  private pinBase: THREE.Mesh; private pinHead = new THREE.Group(); private crack: THREE.Mesh;
  private swing = new THREE.Group();
  constructor() {
    const G = this.group;
    G.add(this.top.mesh, this.bot.mesh, ...this.sides.map((s) => s.mesh), ...this.rails.map((s) => s.mesh), ...this.chains.map((s) => s.mesh));
    const rod = new THREE.CylinderGeometry(0.035, 0.035, 1, 6);
    for (let i = 0; i < 2 * 13; i++) { const m = new THREE.Mesh(rod, iron()); m.castShadow = true; this.hangers.push(m); G.add(m); }
    const stub = new THREE.CylinderGeometry(0.055, 0.065, 1, 8);
    for (let i = 0; i < 2 * 15; i++) { const m = new THREE.Mesh(stub, postM()); m.castShadow = true; this.posts.push(m); G.add(m); }
    // the post that topples, pivoting at its foot
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, TOPY - D0, 12).translate(0, (TOPY - D0) / 2, 0), postM());
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10).translate(0, TOPY - D0 + 0.12, 0), gold());
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.36, 0.8).translate(0, 0.1, 0), lam("towerStone", () => ({ color: "#d3c6af" })));
    col.castShadow = ball.castShadow = foot.castShadow = true;
    this.tower.add(col, ball, foot); this.tower.position.set(2.75, D0 + 0.4, L + 0.3); G.add(this.tower);
    // the bolt: a stub that stays in the stone, and the head (with the chain's eye) that flies off
    const bolt = () => lam("boltIron", () => ({ color: "#8a8f9c" }));
    this.pinBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14), bolt()); this.pinBase.position.set(2.45, D0 + 0.52, ANCH); G.add(this.pinBase);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14), bolt());
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 6).translate(0, 0.16, 0), bolt());
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 18).rotateY(Math.PI / 2).translate(0, 0.36, 0), iron());
    for (const m of [shaft, nut, eye]) m.castShadow = true;
    this.pinHead.add(shaft, nut, eye); G.add(this.pinHead);
    this.crack = new THREE.Mesh(new THREE.TorusGeometry(0.143, 0.012, 5, 20, Math.PI * 1.5).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#1d1410" }));
    this.crack.position.set(2.45, D0 + 0.62, ANCH); this.crack.rotation.y = -1.6; G.add(this.crack);
    // the swing's pivot rings (ropes and seat are part of the kid's card)
    for (const dz of [-0.01]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 18).rotateY(Math.PI / 2), iron()); ring.position.set(SWING[0], SWING[1] + 4.9, SWING[2] + dz); this.swing.add(ring); }
    G.add(this.swing);
  }
  update(id: number, p: PropPose) {
    const f = p.f, k = topple(id, f), b = boltK(id, f);
    const show = p.bridge && id !== 14 && id !== 16;
    this.top.set(id, f); this.bot.set(id, f);
    // deck edge beams, hand rails and their posts
    [-1, 1].forEach((s, n) => {
      const edge: THREE.Vector3[] = [], rail: THREE.Vector3[] = [];
      for (let i = 0; i < 25; i++) { const z = (i / 24 - 0.5) * 2 * L, y = deckY(s * BW, z, id, f); edge.push(V(s * (BW + 0.05), y - 0.1, z)); rail.push(V(s * (BW + 0.06), y + 0.78, z)); }
      this.sides[n].set(edge); this.rails[n].set(rail);
      for (let i = 0; i < 15; i++) { const z = (i / 14 - 0.5) * 2 * (L - 0.15), y = deckY(s * BW, z, id, f), m = this.posts[n * 15 + i]; m.scale.y = 0.82; m.position.set(s * (BW + 0.06), y + 0.4, z); }
    });
    // the toppling post
    const rx = -1.25 * k, rz = -0.42 * k;
    this.tower.rotation.set(rx, 0, rz);
    const towerTop = V(0, TOPY - D0 - 0.1, 0).applyEuler(this.tower.rotation).add(this.tower.position);
    // the bolt: it jumps out of its stub and the chain drags it toward the falling post
    const pin = V(2.45 + 0.35 * b, D0 + 0.72 + 0.55 * Math.sin(Math.PI * Math.min(1, b) * 0.75) - 0.12 * k, ANCH - 0.5 * b - 1.3 * k);
    this.pinHead.position.copy(pin); this.pinHead.rotation.set(-0.7 * b, 0, -0.9 * b);
    this.crack.visible = id === 17 && b < 0.05;
    // chains: ground anchor -> post top -> a sagging curve over the deck -> the far post top -> far anchor
    [-1, 1].forEach((s, n) => {
      const south = s > 0 ? towerTop : V(s * 2.75, TOPY - 0.1, L + 0.3), north = V(s * 2.75, TOPY - 0.1, -L - 0.3);
      const aS = s > 0 ? pin.clone().add(V(0, 0.36, 0)) : V(s * 2.45, D0 + 0.62, ANCH), aN = V(s * 2.45, D0 + 0.62, -ANCH);
      const curveAt = (u: number) => {
        const z = north.z + (south.z - north.z) * u, e = (2 * u - 1) ** 2;
        const midY = deckY(s * BW, 0, id, f) + 1.05, end = north.y + (south.y - north.y) * u;
        const x = s * 2.52 + (north.x + (south.x - north.x) * u - s * 2.75) * e;
        return V(x, midY + (end - midY) * e, z);
      };
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 4; i++) pts.push(new THREE.Vector3().lerpVectors(aN, north, i / 4));
      for (let i = 0; i <= 21; i++) pts.push(curveAt(i / 21));
      for (let i = 1; i <= 4; i++) { const q = new THREE.Vector3().lerpVectors(south, aS, i / 4); if (s > 0) q.y -= 1.2 * k * Math.sin((Math.PI * i) / 4); q.y = Math.max(D0 + 0.5, q.y); pts.push(q); }
      this.chains[n].set(pts);
      for (let i = 0; i < 13; i++) {
        const u = (i + 1) / 14, c = curveAt(u), foot = V(s * (BW + 0.1), deckY(s * BW, c.z, id, f), c.z), m = this.hangers[n * 13 + i];
        const d = c.clone().sub(foot), len = d.length();
        m.position.copy(foot).addScaledVector(d, 0.5); m.scale.y = Math.max(0.05, len); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      }
    });
    for (const o of [this.top.mesh, this.bot.mesh, this.tower, this.pinBase, this.pinHead, ...this.sides.map((x) => x.mesh), ...this.rails.map((x) => x.mesh), ...this.chains.map((x) => x.mesh), ...this.hangers, ...this.posts]) o.visible = show;
    if (!show) this.crack.visible = false;
    this.swing.visible = id === 15;
    void DY;
  }
}
