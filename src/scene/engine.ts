import * as THREE from "three";
import { models, type ModelName, type Motion, type Pose } from "./models";

/** What the engine needs to know about one stop of the page. */
export type World = { model: ModelName; bg: string };

type Built = {
  count: number;
  pos: Float32Array;
  size: Float32Array;
  color: Float32Array;
  moving: { i: number; f: Motion; raw: Pose }[];
  scale: number;
  height: number;
  yaw: number;
  pitch: number;
  zoom: number;
};

const RADIUS = 10;
const FOV = 26;
const STEP = 1 / 60;
const GRAVITY = 70;

function build(name: ModelName): Built {
  const m = models[name]();
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, h = 0;
  for (const v of m.voxels) {
    if (v.f && v.s <= 0.7) continue;
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); h = Math.max(h, v.y + 1);
  }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  let r = 0;
  for (const v of m.voxels) if (!v.f) r = Math.max(r, Math.hypot(v.x - cx, v.y - h / 2, v.z - cz));
  const scale = RADIUS / r;

  // Low cubes come first, so every object is built from the ground up.
  const list = m.voxels.map((v, i) => ({ v, key: v.y + ((i * 7919) % 97) / 40 })).sort((a, b) => a.key - b.key).map((o) => o.v);
  const n = list.length, pos = new Float32Array(n * 3), size = new Float32Array(n), color = new Float32Array(n * 3), c = new THREE.Color();
  const moving: Built["moving"] = [];
  list.forEach((v, i) => {
    pos[i * 3] = (v.x - cx) * scale; pos[i * 3 + 1] = (v.y + 0.5) * scale; pos[i * 3 + 2] = (v.z - cz) * scale;
    size[i] = v.s * scale;
    c.set(v.c).toArray(color, i * 3);
    if (v.f) moving.push({ i, f: v.f, raw: { x: v.x, y: v.y, z: v.z, s: v.s } });
  });
  // Moving cubes work in model units, so remember how to convert them.
  const wrap = moving.map(({ i, f, raw }) => ({
    i, raw,
    f: ((t, o) => { o.x = raw.x; o.y = raw.y; o.z = raw.z; o.s = raw.s; f(t, o); o.x = (o.x - cx) * scale; o.y = (o.y + 0.5) * scale; o.z = (o.z - cz) * scale; o.s *= scale; }) as Motion,
  }));
  return { count: n, pos, size, color, moving: wrap, scale, height: h * scale, yaw: m.yaw, pitch: m.pitch, zoom: m.zoom };
}

const ease = (k: number) => 1 - Math.exp(-k * STEP);

export class Engine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);
  private rig = new THREE.Group();
  private mesh: THREE.InstancedMesh;
  private backdrop: THREE.ShaderMaterial;
  private built = new Map<ModelName, Built>();
  private max: number;

  // State of every cube.
  private p: Float32Array; private v: Float32Array;
  private s: Float32Array;
  private r: Float32Array; private w: Float32Array;
  private c: Float32Array;
  private tp: Float32Array; private ts: Float32Array; private tc: Float32Array;
  private wait: Float32Array;

  private now = 0;
  private spent = 0;
  private last = 0;
  private awake = 0;
  private current = -1;
  private model!: Built;
  private slot: HTMLElement | null = null;
  private view = { x: 0, y: 0, r: 200, dx: 0, dy: 0, dr: 0 };
  private look = { yaw: 0, pitch: 0.4, y: 8 };
  private spin = 0; private spinV = 0;
  private pointer = { x: 0, y: 0, nx: 0, ny: 0, speed: 0, inside: false, drag: false, moved: 0, id: -1 };
  private ray = new THREE.Raycaster();
  private origin = new THREE.Vector3(); private dir = new THREE.Vector3(); private inv = new THREE.Matrix4();
  private wipe = 1;
  private raf = 0;
  private quality = { sum: 0, frames: 0, before: 0, done: false };
  private dpr: number;
  private stops: (() => void)[] = [];
  /** 0 to 1 through the current stop, turns the object a little. */
  travel = 0;

  constructor(private canvas: HTMLCanvasElement, private worlds: World[], private calm: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const small = Math.min(innerWidth, innerHeight) < 700;
    this.dpr = Math.min(devicePixelRatio, small ? 1.75 : 2);

    for (const w of worlds) if (!this.built.has(w.model)) this.built.set(w.model, build(w.model));
    this.max = Math.max(...[...this.built.values()].map((b) => b.count));
    const n = this.max;
    this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.s = new Float32Array(n);
    this.r = new Float32Array(n * 3); this.w = new Float32Array(n * 3); this.c = new Float32Array(n * 3).fill(1);
    this.tp = new Float32Array(n * 3); this.ts = new Float32Array(n); this.tc = new Float32Array(n * 3); this.wait = new Float32Array(n);

    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.cubeMaterial(), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(this.c, 3);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.rig.add(this.mesh);
    this.scene.add(this.rig);

    this.scene.add(new THREE.HemisphereLight("#ffffff", "#b9b4e6", 1.75));
    const sun = new THREE.DirectionalLight("#fff6e6", 2.1);
    sun.position.set(-14, 30, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 24, bottom: -16, near: 5, far: 80 });
    sun.shadow.normalBias = 0.06;
    sun.shadow.radius = 3;
    this.scene.add(sun);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShadowMaterial({ color: "#0d0730", opacity: 0.24 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.backdrop = this.backdropMaterial();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.backdrop);
    back.frustumCulled = false;
    back.renderOrder = -10;
    this.scene.add(back);

    this.listen();
    this.resize();
  }

  /** Bevelled edges are drawn in the shader, so a cube stays 12 triangles. */
  private cubeMaterial() {
    const m = new THREE.MeshLambertMaterial();
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vCube; varying vec3 vFace; varying mat3 vTurn;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCube = position; vFace = normal; vTurn = normalMatrix * mat3(instanceMatrix);");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vCube; varying vec3 vFace; varying mat3 vTurn;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          vec3 rim = smoothstep(vec3(.41), vec3(.5), abs(vCube)) * (1. - abs(vFace));
          diffuseColor.rgb *= 1. - .1 * max(rim.x, max(rim.y, rim.z));`)
        .replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
          normal = normalize(vTurn * normalize(vFace + sign(vCube) * rim * .8));`);
    };
    return m;
  }

  /** The new colour floods the screen in blocks, starting behind the object. */
  private backdropMaterial() {
    return new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() }, k: { value: 1 }, o: { value: new THREE.Vector2() }, res: { value: new THREE.Vector2(1, 1) }, cell: { value: 30 } },
      vertexShader: "void main(){ gl_Position = vec4(position.xy, 1., 1.); }",
      fragmentShader: `
        uniform vec3 a, b; uniform float k, cell; uniform vec2 o, res;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        void main(){
          vec2 id = floor(gl_FragCoord.xy / cell);
          float far = length(res);
          float d = distance((id + .5) * cell, o) / far + hash(id) * .13;
          vec3 c = mix(a, b, step(d, k * 1.2));
          float glow = 1. - smoothstep(0., .55, distance(gl_FragCoord.xy, o) / far);
          gl_FragColor = vec4(c + glow * .035, 1.);
        }`,
    });
  }

  private rgb(hex: string, out: THREE.Vector3) {
    const n = parseInt(hex.slice(1), 16);
    return out.set((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }

  /** Breaks the cubes apart and rebuilds them as the object of stop `i`. */
  go(i: number, slot: HTMLElement | null) {
    this.slot = slot;
    if (i === this.current) return;
    const first = this.current < 0;
    const keep = !first && this.worlds[i].model === this.worlds[this.current].model;
    this.current = i;
    const m = (this.model = this.built.get(this.worlds[i].model)!);

    const u = this.backdrop.uniforms;
    if (first) this.rgb(this.worlds[i].bg, u.a.value); else u.a.value.copy(u.b.value);
    this.rgb(this.worlds[i].bg, u.b.value);
    this.wipe = first || this.calm ? 1 : 0;

    const place = this.measure();
    if (place && !first) { this.view.dx = this.view.x + this.view.dx - place.x; this.view.dy = this.view.y + this.view.dy - place.y; this.view.dr = this.view.r + this.view.dr - place.r; }
    if (place) Object.assign(this.view, place);
    if (first) Object.assign(this.look, { yaw: m.yaw, pitch: m.pitch, y: m.height / 2 });
    if (keep) return;

    this.tp.fill(0); this.ts.fill(0);
    this.tp.set(m.pos); this.ts.set(m.size); this.tc.set(m.color);
    this.spin = 0; this.spinV = first || this.calm ? 0 : 2.2;
    for (let j = 0; j < this.max; j++) {
      const a = j * 3, tall = this.tp[a + 1] / m.height;
      if (this.calm) {
        this.p.set(this.tp.subarray(a, a + 3), a); this.c.set(this.tc.subarray(a, a + 3), a);
        this.s[j] = this.ts[j]; this.v.fill(0, a, a + 3); this.r.fill(0, a, a + 3); this.wait[j] = 0;
        continue;
      }
      if (first) {
        this.p[a] = this.tp[a] * 1.4; this.p[a + 1] = this.tp[a + 1] + 22 + Math.random() * 26 + tall * 12; this.p[a + 2] = this.tp[a + 2] * 1.4;
        this.c.set(this.tc.subarray(a, a + 3), a); this.s[j] = this.ts[j];
        this.wait[j] = this.now + 0.45 + tall * 0.55 + Math.random() * 0.25;
      } else {
        if (j >= m.count) { this.tp[a] = (Math.random() - 0.5) * 12; this.tp[a + 1] = 0.3; this.tp[a + 2] = (Math.random() - 0.5) * 12; }
        const out = Math.atan2(this.p[a + 2], this.p[a]) + (Math.random() - 0.5), kick = 3 + Math.random() * 9;
        this.v[a] = Math.cos(out) * kick; this.v[a + 1] = 2 + Math.random() * 13; this.v[a + 2] = Math.sin(out) * kick;
        this.wait[j] = this.now + 0.16 + tall * 0.5 + Math.random() * 0.2;
      }
      for (let q = 0; q < 3; q++) this.w[a + q] = (Math.random() - 0.5) * 16;
    }
    this.awake = this.now + 3;
  }

  /** Throws the cubes near a point of the screen into the air. */
  burst(x = this.view.x, y = this.view.y, power = 1) {
    if (this.calm || !this.model) return;
    this.aim(x, y);
    for (let j = 0; j < this.model.count; j++) {
      const a = j * 3, [px, py, pz, d] = this.fromRay(a);
      const f = Math.max(0, 1 - d / (6 * Math.sqrt(power)));
      if (!f) continue;
      const k = (10 + Math.random() * 16) * f * power / (d + 0.6);
      this.v[a] += px * k; this.v[a + 1] += py * k + (8 + Math.random() * 12) * f * power; this.v[a + 2] += pz * k;
      for (let q = 0; q < 3; q++) this.w[a + q] = (Math.random() - 0.5) * 20 * f;
      this.wait[j] = this.now + 0.25 + f * 0.45 + Math.random() * 0.2;
    }
    this.awake = this.now + 3;
  }

  private aim(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera);
    this.inv.copy(this.rig.matrixWorld).invert();
    this.origin.copy(this.ray.ray.origin).applyMatrix4(this.inv);
    this.dir.copy(this.ray.ray.direction).transformDirection(this.inv);
  }

  private out: [number, number, number, number] = [0, 0, 0, 0];
  /** Shortest way from the pointer's line of sight to a cube. */
  private fromRay(a: number) {
    const x = this.p[a] - this.origin.x, y = this.p[a + 1] - this.origin.y, z = this.p[a + 2] - this.origin.z;
    const k = x * this.dir.x + y * this.dir.y + z * this.dir.z;
    const o = this.out;
    o[0] = x - this.dir.x * k; o[1] = y - this.dir.y * k; o[2] = z - this.dir.z * k;
    o[3] = Math.hypot(o[0], o[1], o[2]);
    return o;
  }

  private touches(x: number, y: number) {
    if (!this.model || !this.slot) return false;
    if (Math.hypot(x - this.view.x, y - this.view.y) > this.view.r * 1.3) return false;
    this.aim(x, y);
    for (let j = 0; j < this.model.count; j += 2) if (this.fromRay(j * 3)[3] < this.model.scale * 1.3) return true;
    return false;
  }

  private listen() {
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, opt?: AddEventListenerOptions) => {
      window.addEventListener(type, fn, opt); this.stops.push(() => window.removeEventListener(type, fn, opt));
    };
    const free = (e: Event) => !(e.target instanceof Element && e.target.closest("a, button, dialog, input, img"));
    const root = document.documentElement;
    on("resize", () => this.resize());
    on("pointermove", (e) => {
      const P = this.pointer, dx = e.clientX - P.x, dy = e.clientY - P.y;
      P.x = e.clientX; P.y = e.clientY; P.nx = (e.clientX / innerWidth) * 2 - 1; P.ny = (e.clientY / innerHeight) * 2 - 1;
      if (P.drag && e.pointerId === P.id) { P.moved += Math.abs(dx) + Math.abs(dy); this.spin += dx * 0.009; this.spinV = dx * 0.35; return; }
      if (e.pointerType !== "mouse") return;
      P.inside = free(e) && this.touches(P.x, P.y);
      root.classList.toggle("can-grab", P.inside);
      if (P.inside) { P.speed = Math.min(1, P.speed + Math.hypot(dx, dy) / 60); this.awake = Math.max(this.awake, this.now + 1.6); }
    }, { passive: true });
    on("pointerdown", (e) => {
      if (e.button || !free(e) || !this.touches(e.clientX, e.clientY)) return;
      Object.assign(this.pointer, { x: e.clientX, y: e.clientY, drag: true, moved: 0, id: e.pointerId });
      root.classList.add("is-grabbing");
    });
    const end = (e: PointerEvent, tap: boolean) => {
      const P = this.pointer;
      if (!P.drag || e.pointerId !== P.id) return;
      P.drag = false; root.classList.remove("is-grabbing");
      if (tap && P.moved < 7) this.burst(e.clientX, e.clientY);
    };
    on("pointerup", (e) => end(e, true));
    on("pointercancel", (e) => end(e, false));
    const vis = () => { cancelAnimationFrame(this.raf); if (!document.hidden) { this.last = 0; this.raf = requestAnimationFrame(this.frame); } };
    document.addEventListener("visibilitychange", vis);
    this.stops.push(() => document.removeEventListener("visibilitychange", vis));
  }

  private resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.backdrop.uniforms.res.value.set(w * this.dpr, h * this.dpr);
    this.backdrop.uniforms.cell.value = Math.max(18, Math.min(34, w / 40)) * this.dpr;
    this.camera.aspect = w / h;
  }

  private measure() {
    if (!this.slot) return null;
    const b = this.slot.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.max(40, Math.min(b.width, b.height) / 2) };
  }

  private step() {
    const { p, v, s, r, w, c, tp, ts, tc, wait, pointer: P } = this, n = this.max, t = this.now;
    const push = P.inside && !P.drag && P.speed > 0.02 && !this.calm;
    if (push) this.aim(P.x, P.y);
    const reach = 2.1, fade = ease(9), grow = ease(12), damp = Math.exp(-13 * STEP);
    for (let j = 0; j < n; j++) {
      const a = j * 3;
      if (!ts[j] && s[j] < 0.01) { s[j] = 0; continue; }
      if (t < wait[j]) {
        v[a + 1] -= GRAVITY * STEP;
        p[a] += v[a] * STEP; p[a + 1] += v[a + 1] * STEP; p[a + 2] += v[a + 2] * STEP;
        const low = s[j] / 2;
        if (p[a + 1] < low) { p[a + 1] = low; v[a + 1] *= -0.38; v[a] *= 0.7; v[a + 2] *= 0.7; w[a] *= 0.6; w[a + 1] *= 0.6; w[a + 2] *= 0.6; }
      } else {
        if (push) { const o = this.fromRay(a); if (o[3] < reach) { const f = ((1 - o[3] / reach) * P.speed * 260 * STEP) / (o[3] + 0.4); v[a] += o[0] * f; v[a + 1] += o[1] * f; v[a + 2] += o[2] * f; w[a] += o[1] * f * 0.6; w[a + 2] -= o[0] * f * 0.6; } }
        for (let q = a; q < a + 3; q++) {
          v[q] = (v[q] + (tp[q] - p[q]) * 90 * STEP) * damp; p[q] += v[q] * STEP;
          c[q] += (tc[q] - c[q]) * fade;
          w[q] = (w[q] - r[q] * 80 * STEP) * damp;
        }
        s[j] += (ts[j] - s[j]) * grow;
      }
      for (let q = a; q < a + 3; q++) { r[q] += w[q] * STEP; if (r[q] > Math.PI) r[q] -= 2 * Math.PI; else if (r[q] < -Math.PI) r[q] += 2 * Math.PI; }
    }
  }

  private pose: Pose = { x: 0, y: 0, z: 0, s: 1 };
  /** Cubes with their own motion, such as the attack on the shield. */
  private animate(settled: boolean) {
    const o = this.pose, { p, v, s, tp, ts } = this;
    for (const { i, f } of this.model.moving) {
      f(this.now, o);
      const a = i * 3;
      tp[a] = o.x; tp[a + 1] = o.y; tp[a + 2] = o.z; ts[i] = o.s;
      if (settled || (o.s < 0.02 && s[i] < 0.05)) { p[a] = o.x; p[a + 1] = o.y; p[a + 2] = o.z; s[i] = o.s; v[a] = v[a + 1] = v[a + 2] = 0; }
    }
  }

  private write(j: number) {
    const m = this.mesh.instanceMatrix.array as Float32Array, a = j * 3, o = j * 16, s = this.s[j];
    const x = this.r[a], y = this.r[a + 1], z = this.r[a + 2], g = Math.sqrt(x * x + y * y + z * z);
    if (g < 0.004) { m[o] = m[o + 5] = m[o + 10] = s; m[o + 1] = m[o + 2] = m[o + 4] = m[o + 6] = m[o + 8] = m[o + 9] = 0; }
    else {
      const k = Math.sin(g), q = 1 - Math.cos(g), i = x / g, l = y / g, u = z / g;
      m[o] = (1 - q + i * i * q) * s; m[o + 1] = (i * l * q + u * k) * s; m[o + 2] = (i * u * q - l * k) * s;
      m[o + 4] = (i * l * q - u * k) * s; m[o + 5] = (1 - q + l * l * q) * s; m[o + 6] = (l * u * q + i * k) * s;
      m[o + 8] = (i * u * q + l * k) * s; m[o + 9] = (l * u * q - i * k) * s; m[o + 10] = (1 - q + u * u * q) * s;
    }
    m[o + 12] = this.p[a]; m[o + 13] = this.p[a + 1]; m[o + 14] = this.p[a + 2]; m[o + 15] = 1;
  }

  private frame = (time: number) => {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.model) return;
    const gap = this.last ? (time - this.last) / 1000 : STEP;
    this.last = time;
    this.adapt(gap);
    this.spent = Math.min(this.spent + gap, STEP * 4);
    const place = this.measure();
    if (place) Object.assign(this.view, place);

    let steps = 0;
    const busy = this.now < this.awake;
    while (this.spent >= STEP) {
      this.spent -= STEP; steps++;
      if (!this.calm) this.now += STEP;
      const settled = this.now >= this.awake;
      if (this.model.moving.length && !this.calm) this.animate(settled);
      if (!settled) this.step();
      this.pointer.speed *= 0.86;
      const V = this.view, L = this.look, k = ease(5);
      V.dx -= V.dx * k; V.dy -= V.dy * k; V.dr -= V.dr * k;
      if (!this.pointer.drag) { this.spin += this.spinV * STEP; this.spinV *= 0.94; this.spin -= this.spin * ease(1.1); }
      const sway = this.calm ? 0 : Math.sin(this.now * 0.5) * 0.09 + this.pointer.nx * 0.12;
      L.yaw += (this.model.yaw + sway + (this.travel - 0.5) * 0.7 - L.yaw) * k;
      L.pitch += (this.model.pitch + (this.calm ? 0 : this.pointer.ny * 0.05) - L.pitch) * k;
      L.y += (this.model.height / 2 - L.y) * k;
      if (this.wipe < 1) this.wipe = Math.min(1, this.wipe + STEP / 0.95);
    }
    if (!steps) return;

    if (busy || this.calm) { for (let j = 0; j < this.max; j++) this.write(j); this.mesh.instanceColor!.needsUpdate = true; }
    else for (const { i } of this.model.moving) this.write(i);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.draw();
  };

  private draw() {
    const V = this.view, L = this.look, w = innerWidth, h = this.canvas.clientHeight || innerHeight;
    const x = V.x + V.dx, y = V.y + V.dy, r = Math.max(30, V.r + V.dr) * this.model.zoom;
    const half = Math.tan((FOV / 2) * (Math.PI / 180));
    const dist = (RADIUS * h) / (2 * r * half);
    this.camera.position.set(0, L.y + Math.sin(L.pitch) * dist, Math.cos(L.pitch) * dist);
    this.camera.near = Math.max(1, dist - 60); this.camera.far = dist + 260;
    this.camera.lookAt(0, L.y, 0);
    // Slides the picture so the object lands on its slot in the page.
    this.camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h);
    this.camera.updateMatrixWorld();
    this.rig.rotation.y = L.yaw + this.spin;
    const u = this.backdrop.uniforms, e = this.wipe;
    u.k.value = e >= 1 ? 2 : e * e * (3 - 2 * e);
    u.o.value.set(x * this.dpr, (h - y) * this.dpr);
    this.renderer.render(this.scene, this.camera);
  }

  /** Lowers the resolution on slow devices, and puts it back if that did not help. */
  private adapt(gap: number) {
    const q = this.quality;
    if (q.done || gap > 0.25) return;
    q.sum += gap;
    if (++q.frames < 70) return;
    const average = q.sum / q.frames;
    q.sum = q.frames = 0;
    if (q.before) {
      if (average > q.before * 0.9) { this.dpr /= 0.8; q.done = true; this.resize(); }
      q.before = 0;
    } else if (average > 1 / 42 && this.dpr > 0.85) {
      q.before = average;
      this.dpr *= 0.8;
      this.resize();
    }
  }

  start() { this.raf = requestAnimationFrame(this.frame); }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.stops.forEach((f) => f());
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
    this.renderer.dispose();
  }
}
