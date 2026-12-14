// The whole film as one three.js scene: sky (stars and a moon at night), the sets (sets.ts: the cloud deck, the desert
// lake bed with its hangar, the hangar inside), the rocket plane, the bomber and the broom handle posed every frame from
// the story (hero.ts), clouds and the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone } from "../../engine/build";
import { ctex, cloudHD } from "../../engine/paint";
import { Pen } from "../../engine/toon";
import { LIGHTS, LOOK, LightPreset, LightName } from "../../engine/lights";
import { TONE, CHAR, untone } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, V3, FOREGROUND, ShotDef, propPose, FOG_SHOT, aurAt, DECK_Y, AP } from "./story";
import { ShortProps, buildSets, fgProp, SMOKE } from "./sets";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_fat", "tree_default", "tree_cone"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

/** sun disc (solid, soft rim) and the flat golden halo (lighting.md 6 / depth.md 6.4: r50 13-26 % of the frame width) */
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** per-shot sun override (camera-relative: az = degrees from the view direction toward screen right, el = elevation) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 8: { az: 14, el: 19 }, 9: { az: -10, el: 17 }, 1: { az: 150, el: 40 }, 15: { az: 150, el: 40 }, 20: { az: 145, el: 42 }, 7: { az: 160, el: 35 } };
/** world-fixed sun for the square: [x, z] toward the sun, elevation (deg). From the south-west, behind the usual lens
 *  side (+z), so faces turned to the camera are lit at a rake from screen left, the stand's front is in light, and the
 *  horses throw their contact shadows to the right; golden: low from the west for long shadows and rim light */
const SUN_WORLD: Record<number, [number, number, number]> = {};
/** this short's light: the hard bright desert sun (cool shade), a warm hangar under its lamps, a blue moonlit night,
 *  and a warm evening for the landing */
const OVR: Partial<Record<LightName, Partial<LightPreset>>> = {
  day: { lit: [1.7, 1.56, 1.32], shade: [0.26, 0.28, 0.46], charTint: [1.0, 0.97, 0.92], sunCol: "#fff2dc", fog: "#e2e6ee" },
  night: { lit: [0.42, 0.52, 0.88], shade: [0.1, 0.12, 0.27], charTint: [0.72, 0.8, 1.0], sunCol: "#b8c8ff" },
  lamp: { lit: [1.5, 1.3, 1.0], shade: [0.42, 0.33, 0.3], charTint: [1.0, 0.93, 0.84], fog: "#3a3440", fogNear: 40, fogFar: 200 },
  golden: { lit: [1.72, 1.1, 0.6], shade: [0.3, 0.24, 0.42], charTint: [1.0, 0.9, 0.76], sunCol: "#ffc890", fog: "#f2c6a6", sunDisc: "#ffd8a0", fogNear: 70, fogFar: 900 },
};
/** the sky: a deep blue overhead (high altitude), pale at the horizon; golden: orange low, violet high */
const SKY: Partial<Record<LightName, { c: string[]; e: number[] }>> = {
  day: { c: ["#e2ecf6", "#a8c8ec", "#6c9ee0", "#3f74cc", "#224fae"], e: [0, 3, 9, 18, 40] },
  golden: { c: ["#ffc98e", "#f6b088", "#d99a98", "#a98fb4", "#6f78ac"], e: [0, 4, 10, 20, 40] },
};
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

/** every lens position of the film looking at its subject: centre, sides and top of frame (houses there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};


export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private props = new ShortProps();
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; top: V3; k: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky + light ----
    // sky: 5 colour stops by elevation (textures.md 5.2 #5 + depth.md 2/6.5), written as tone-map-inverted linear values
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
        aur: { value: 0 }, at: { value: 0 }, stars: { value: 0 } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; uniform float aur, at, stars; varying vec3 vP;
        float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){ vec3 d = normalize(vP); float el = asin(clamp(d.y, -1.0, 1.0)); float az = atan(d.z, d.x);
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          // stars: sparse hashed points, fading toward the horizon
          vec2 g = floor(vec2(az * 520.0, el * 520.0));
          float sv = h1(g);
          c += stars * step(0.9975, sv) * smoothstep(0.06, 0.35, el) * (0.35 + 0.65 * h1(g + 7.0)) * vec3(0.85, 0.9, 1.0);
          // aurora: rippling curtains of vertical rays, green at the base, red-magenta above
          if (aur > 0.0) {
            float wav = sin(az * 5.1 + at * 0.4) * 0.5 + sin(az * 9.3 - at * 0.25) * 0.3 + sin(az * 2.2 + 1.3) * 0.4;
            float base = 0.16 + 0.05 * wav;
            float above = el - base;
            float curtain = smoothstep(0.0, 0.035, above) * exp(-above / 0.30);
            float rays = 0.5 + 0.5 * sin(az * 70.0 + sin(az * 8.0 + at * 0.6) * 3.0 + at * 0.9);
            float pch = smoothstep(-0.3, 0.7, sin(az * 1.7 + 0.6 + at * 0.05)) * 0.75 + 0.25;
            float band = curtain * (0.45 + 0.55 * rays) * pch;
            vec3 green = vec3(0.12, 1.25, 0.6), red = vec3(1.25, 0.18, 0.5);
            vec3 ac = mix(green, red, smoothstep(0.07, 0.4, above));
            float lowglow = exp(-max(el, 0.0) / 0.12) * 0.18 * pch;
            c += (ac * band + vec3(0.1, 0.45, 0.3) * lowglow) * aur;
          }
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    const nightC = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud));
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), night: nightC, lamp: nightC };
    // cloud towers rising from the deck around the flying plane (they sit below it), and a few fair-weather clouds high
    // over the desert
    for (let i = 0; i < 15; i++) {
      const sky = i < 9, a = (i / (sky ? 9 : 6)) * Math.PI * 2 + 0.3, d = sky ? 520 + (i % 3) * 160 : 640 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = sky ? 220 + (i % 4) * 60 : 130 + (i % 4) * 30;
      if (sky) m.position.set(Math.cos(a) * d, DECK_Y + w * 0.18, Math.sin(a) * d);
      else m.position.set(AP[0] + Math.cos(a) * d, 120 + (i % 4) * 38, AP[2] + Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- the cloud deck, the airport, the cabin and the cockpit (static batches) ----
    buildSets(R, kit, sightLines());

    // chimney smoke
    const smokeT = smokeTex();
    for (const [top, n] of SMOKE)
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK);
        this.smoke.push({ m, mat, top, k: k / n }); R.add(m);
      }
    // the plane, the bulkhead, the cap
    R.add(this.props.group);
    // the CAM agent's near framing objects: built once, never passed through the sight-line filter, toggled per frame
    for (const fg of FOREGROUND) {
      const o = fgProp(fg.kit, fg.s ?? 1) ?? kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    const sw = SUN_WORLD[id];
    if (sw) {
      const el = THREE.MathUtils.degToRad(sw[2]);
      v = new THREE.Vector3(sw[0] * Math.cos(el), Math.sin(el), sw[1] * Math.cos(el)).normalize();
      this.sunCache.set(id, v);
      return v;
    }
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L: LightPreset = { ...LIGHTS[s.light], ...OVR[s.light] };
    if (s.pool && s.light !== "golden") { L.shade = [0.44, 0.34, 0.27]; L.lit = [1.66, 1.46, 1.16]; } // indoors: warm window light, warm (not navy) shade
    if (s.snow) { L.lit = [1.32, 1.36, 1.46]; L.shade = [0.36, 0.39, 0.5]; L.fog = "#d6dce6"; L.sunI = L.sunI * 0.5; } // February: grey, cold, snowing
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 6000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds, smoke and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig (lighting.md 9.4): camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30); // el 7: 2 m cards throw ~16 m shadows, houses much longer
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0; // not used by the two-tone shading
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (colour = horizon colour, linear fogNear -> fogFar), sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    const skyL = s.snow ? { c: ["#d8dde6", "#ccd3de", "#bfc8d6", "#b2bccc", "#a6b1c4"], e: [0, 4, 10, 20, 40] } : SKY[s.light] ?? K.sky;
    skyL.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = skyL.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    const night = s.light === "night" || s.light === "lamp";
    su.aur.value = aurAt(id, f); su.at.value = t; su.stars.value = night ? 1 : 0;
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = FOG_SHOT[id]?.[0] ?? L.fogNear; this.fog.far = FOG_SHOT[id]?.[1] ?? L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" || s.light === "night";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (s.light === "golden") this.sunDisc.visible = false; // the low sun stays out of frame: only its glow
    const dm = this.sunDisc.material as THREE.SpriteMaterial;
    if (s.light === "night") {
      // the moon: a pale disc with a faint cool glow, where the night's key light comes from
      dm.color.set(3.0, 3.1, 3.4);
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.4)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(9)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set("#5a6a9a");
    } else if (showSun) {
      dm.color.set(6.0, 4.4, 2.4);
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
      m.visible = !night;
    }
    // ---- foreground framing objects: inside their frames AND their own shot (so a crossfade layer never shows them) ----
    for (const g of this.fgs) {
      g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    }
    // ---- the posed props ----
    this.props.update(id, propPose(id, f));
    for (const sm of this.smoke) {
      const u = (t * 0.11 + sm.k) % 1, sz = 3 + u * 9;
      sm.m.position.set(sm.top[0] - u * 18, sm.top[1] + u * 13 + u * u * 4, sm.top[2] + u * 3);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.85 * (1 - u) ** 1.2;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, fwd: cam.getWorldDirection(new THREE.Vector3()) });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint); // legacy emissive card until the CHAR agent's cardShade lands
      a.mesh.castShadow = L.actorShadow; // day: soft contact blobs instead (CHAR agent)
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
