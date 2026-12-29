/**
 * Every object on the site is a list of small cubes. The engine morphs from one
 * list to the next, so a model only has to say where its cubes go.
 */

export type Pose = { x: number; y: number; z: number; s: number };
/** Moves a cube every frame. `out` already holds the resting pose. */
export type Motion = (t: number, out: Pose) => void;
export type Voxel = { x: number; y: number; z: number; s: number; c: string; f?: Motion };
export type Model = {
  voxels: Voxel[];
  /** Resting turn of the object, in radians. */
  yaw: number;
  /** How high the camera looks from, in radians. */
  pitch: number;
  /** 1 fits the object exactly in its slot. */
  zoom: number;
};

type Paint = string | ((x: number, y: number, z: number) => string | null);

const INK = "#1b1440";
const { sin, cos, PI, abs, max, min, floor, hypot, round } = Math;
const TAU = PI * 2;

/** Repeatable random numbers, so a model looks the same on every visit. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let n = Math.imul(a ^ (a >>> 15), 1 | a);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const part = (v: number) => max(0, min(255, round(v * k))).toString(16).padStart(2, "0");
  return `#${part(n >> 16)}${part((n >> 8) & 255)}${part(n & 255)}`;
}

class Builder {
  private grid = new Map<string, Voxel>();
  private loose: Voxel[] = [];
  private key = (x: number, y: number, z: number) => `${x},${y},${z}`;

  put(x: number, y: number, z: number, c: string, f?: Motion) {
    this.grid.set(this.key(x, y, z), { x, y, z, s: 1, c, f });
    return this;
  }

  /** A cube that does not sit on the grid. */
  free(x: number, y: number, z: number, c: string, s = 1, f?: Motion) {
    this.loose.push({ x, y, z, s, c, f });
    return this;
  }

  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: Paint, f?: Motion) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          const col = typeof c === "string" ? c : c(x, y, z);
          if (col) this.put(x, y, z, col, f);
        }
    return this;
  }

  ball(cx: number, cy: number, cz: number, r: number, c: Paint, f?: Motion) {
    const q = Math.ceil(r);
    return this.box(floor(cx - q), max(0, floor(cy - q)), floor(cz - q), floor(cx + q), floor(cy + q), floor(cz + q),
      (x, y, z) => (hypot(x - cx, y - cy, z - cz) <= r ? (typeof c === "string" ? c : c(x, y, z)) : null), f);
  }

  /** Draws rows of characters standing up, top row first. */
  pixels(rows: string[], colors: Record<string, string>, x0: number, y0: number, z0: number, depth = 1, f?: Motion) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (!colors[ch]) return;
      for (let d = 0; d < depth; d++) this.put(x0 + i, y0 + rows.length - 1 - j, z0 + d, colors[ch], f);
    }));
    return this;
  }

  done(view: Partial<Omit<Model, "voxels">> = {}): Model {
    const still = (x: number, y: number, z: number, f?: Motion) => {
      if (y < 0) return true;
      const v = this.grid.get(this.key(x, y, z));
      return !!v && v.f === f;
    };
    const voxels: Voxel[] = [];
    for (const v of this.grid.values()) {
      const { x, y, z, f } = v;
      // Cubes nobody can see are dropped.
      if (still(x + 1, y, z, f) && still(x - 1, y, z, f) && still(x, y + 1, z, f) && still(x, y - 1, z, f) && still(x, y, z + 1, f) && still(x, y, z - 1, f)) continue;
      // Corners between cubes get a little darker, open edges a little lighter.
      let near = 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if ((a || b || c) && still(x + a, y + b, z + c, f)) near++;
      voxels.push({ ...v, c: shade(v.c, near > 17 ? 1 - (near - 17) * 0.028 : 1 + (17 - near) * 0.004) });
    }
    return { voxels: voxels.concat(this.loose), yaw: -0.5, pitch: 0.4, zoom: 1, ...view };
  }
}

const bob = (size: number, speed: number, phase = 0): Motion => (t, o) => { o.y += sin(t * speed + phase) * size; };

/* ------------------------------------------------------------------ */

function desk() {
  const b = new Builder();
  b.box(-17, 10, -7, 17, 10, 7, "#ffffff");
  for (const x of [-16, 15]) for (const z of [-6, 5]) b.box(x, 0, z, x + 1, 9, z + 1, INK);
  b.box(-14, 8, -6, 14, 9, -6, INK);

  // Monitor with a few lines of code on it.
  const code: [number, number, string][][] = [
    [[-5, 3, "#ff5a7a"], [-1, 5, "#ffc21a"]],
    [[-4, 5, "#4fd8ff"], [2, 4, "#ffffff"]],
    [[-4, 2, "#ffc21a"], [-1, 6, "#7dffb0"]],
    [[-5, 4, "#ffffff"]],
  ];
  b.box(-8, 13, -5, 10, 24, -4, INK);
  b.box(-7, 14, -4, 9, 23, -4, "#33288a");
  code.forEach((line, row) => line.forEach(([x, w, c]) => b.box(x, 22 - row * 2, -4, x + w - 1, 22 - row * 2, -4, c)));
  b.free(0, 16, -3.6, "#ffffff", 1, (t, o) => { o.s = t % 1.1 < 0.6 ? 1 : 0.01; });
  b.box(0, 11, -5, 2, 12, -5, INK).box(-2, 11, -6, 4, 11, -3, INK);

  b.box(-7, 11, 1, 5, 11, 4, (x, _, z) => ((x + z) % 2 ? "#ff6a4d" : "#ff4f30"));
  b.box(8, 11, 2, 9, 11, 4, INK);
  b.box(-14, 11, 2, -12, 14, 4, (x, y, z) => (y === 14 && x === -13 && z === 3 ? "#5a2f1c" : "#2f6bff"));
  for (const [x, y] of [[-11, 14], [-10, 14], [-10, 13], [-10, 12], [-11, 12]]) b.put(x, y, 3, "#2f6bff");
  for (const p of [0, 1.1, 2.2]) b.free(-13, 15, 3, "#ffffff", 0.6, (t, o) => { const u = ((t + p) % 3.3) / 3.3; o.y += u * 6; o.x += sin(u * 7) * 0.7; o.s = 0.7 * sin(u * PI); });

  // Computer case with two lit fans.
  b.box(12, 11, -6, 16, 21, 0, INK);
  for (const [y, c] of [[18, "#4fd8ff"], [13, "#ff5a7a"]] as const)
    for (let i = 0; i < 8; i++) b.free(14 + cos((i / 8) * TAU) * 1.6, y + 0.4 + sin((i / 8) * TAU) * 1.6, 0.8, c, 0.7, (t, o) => { const a = (i / 8) * TAU + t * 2; o.x = 14 + cos(a) * 1.6; o.y = y + 0.4 + sin(a) * 1.6; });

  // The flag of Tunisia.
  b.box(-16, 11, -5, -16, 24, -5, INK);
  b.pixels(["rrrrrrr", "rrwwwrr", "rrwrwrr", "rrwwwrr", "rrrrrrr"], { r: "#e70013", w: "#ffffff" }, -15, 20, -5, 1,
    (t, o) => { const k = (o.x + 16) / 7; o.z += sin(o.x * 0.9 - t * 4) * 0.8 * k; });
  return b.done({ yaw: -0.42, pitch: 0.36, zoom: 1.12 });
}

function disk() {
  const b = new Builder();
  const shell = "#22345c", r = 10.4;
  b.box(-12, 0, -14, 12, 2, 16, (x, y, z) => (abs(x) === 12 && (z === -14 || z === 16) ? null : y === 2 && (abs(x) === 12 || z === -14 || z === 16) ? "#31497f" : shell));
  // The platter, cut like a chart of what fills the disk.
  const parts: [number, number, string][] = [[0.3, 7, "#ff5a3c"], [0.47, 5, "#ffc21a"], [0.6, 4, "#7b3fe4"], [0.7, 3, "#ff8fc0"], [0.78, 2, "#2f6bff"], [1, 0, "#eaf1fb"]];
  for (let x = -11; x <= 11; x++) for (let z = -11; z <= 11; z++) {
    const d = hypot(x, z);
    if (d > r) continue;
    const at = ((Math.atan2(z, x) / TAU) + 1.86) % 1;
    const [, h, c] = parts.find((p) => at < p[0]) ?? parts[5];
    if (d < 2.6) b.box(x, 3, z - 1, x, 5, z - 1, "#8fa3c8");
    else b.box(x, 3, z - 1, x, 3 + (d > 3.4 ? h : 0), z - 1, c);
  }
  for (let i = 0; i <= 11; i++) b.box(round(9 - i * 0.62), 4, round(13 - i * 0.95), round(9 - i * 0.62) + (i < 5 ? 1 : 0), 4, round(13 - i * 0.95), "#c9d4e8");
  b.box(8, 3, 12, 10, 5, 14, "#8fa3c8");
  // A magnifying glass looks around.
  const lens: Motion = (t, o) => { o.x += sin(t * 0.8) * 5; o.z += cos(t * 0.8) * 4; o.y += sin(t * 1.6) * 0.5; };
  // Placed along the screen's own right and up, so it always reads as a magnifying glass.
  const glass = (right: number, up: number, c: string, size: number) =>
    b.free(-2.5 + right * 0.85 - up * 0.35, 18.5 + up * 0.75, 1.5 - right * 0.52 - up * 0.56, c, size, lens);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; glass(cos(a) * 5.4, sin(a) * 5.4, "#ffffff", 1.25); }
  for (let i = 0; i < 8; i++) glass(4.7 + i * 0.95, -4.7 - i * 0.95, INK, 1.8);
  return b.done({ yaw: -0.55, pitch: 0.72, zoom: 1.06 });
}

function swap() {
  const b = new Builder();
  const brace = ["...####", "..#####", "..##...", "..##...", "..##...", "..##...", "..##...", ".###...", "###....", ".###...", "..##...", "..##...", "..##...", "..##...", "..##...", "..#####", "...####"];
  const flip = brace.map((r) => [...r].reverse().join(""));
  b.pixels(brace, { "#": "#1d2c78" }, -20, 1, -1, 3);
  b.pixels(flip, { "#": "#1d2c78" }, 14, 1, -1, 3);
  const arrow = ["..........#......", "..........###....", "..........#####..", "################.", "#################", "################.", "..........#####..", "..........###....", "..........#......"];
  const back = arrow.map((r) => [...r].reverse().join(""));
  b.pixels(arrow, { "#": "#ff6325" }, -8, 10, -1, 3, (t, o) => { o.x += sin(t * 1.7) * 1.4; });
  b.pixels(back, { "#": "#2f6bff" }, -8, 0, -1, 3, (t, o) => { o.x -= sin(t * 1.7) * 1.4; });
  return b.done({ yaw: -0.38, pitch: 0.26, zoom: 1.1 });
}

function gamepad() {
  const b = new Builder();
  const capsule = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => {
    const u = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return hypot(x - ax - (bx - ax) * u, y - ay - (by - ay) * u);
  };
  b.box(-15, 0, -2, 15, 17, 2, (x, y, z) => {
    const m = abs(x), edge = abs(z) === 2 ? 0.9 : 0;
    const body = m <= 9 - edge && y >= 7 + edge && y <= 15 - edge;
    const wing = hypot(m - 8.5, y - 11) <= 5.4 - edge;
    const grip = capsule(m, y, 9.5, 9, 12, 3) <= 3.1 - edge;
    return body || wing || grip ? (z < 0 ? "#3a2f86" : "#ffffff") : null;
  });
  for (const s of [-1, 1]) {
    b.box(s * 9 - 2, 16, -2, s * 9 + 2, 17, 0, INK);
    const stick: Motion = (t, o) => { o.x += cos(t * 1.8 + s) * 0.7; o.y += sin(t * 1.8 + s) * 0.7; };
    for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (abs(x) + abs(y) < 4) b.put(s * 4 + x, 8 + y, 4, abs(x) + abs(y) < 2 ? "#4b3fa8" : INK, stick);
    b.box(s * 4 - 1, 7, 3, s * 4 + 1, 9, 3, INK);
  }
  b.box(-10, 10, 3, -9, 15, 3, INK).box(-12, 12, 3, -7, 13, 3, INK);
  ([[8, 12, "#2f6bff"], [12, 12, "#ff4632"], [10, 14, "#ffb400"], [10, 10, "#14b86c"]] as const).forEach(([x, y, c], i) =>
    b.box(x, y, 3, x + 1, y + 1, 4, c, (t, o) => { o.z -= max(0, sin(t * 2.4 - i * 1.57) - 0.75) * 4.5; }));
  b.box(-2, 13, 3, 2, 13, 3, "#7b3fe4");
  return b.done({ yaw: -0.36, pitch: 0.3, zoom: 1.12 });
}

function ribs() {
  const b = new Builder();
  const bone = "#ffffff", spine = "#a9c8ff", alert = "#ffa02b";
  for (let y = 0; y < 26; y++) {
    const w = y % 3 === 2 ? 0 : 1;
    for (let x = -w; x <= w; x++) b.free(x, y, -5, y % 3 === 2 ? "#7fa9f5" : spine, 1).free(x, y, -6, spine, 1);
    if (y % 3 === 0) b.free(0, y, -7.2, spine, 0.9);
  }
  for (let k = 0; k < 8; k++) {
    const y0 = 23 - k * 2.55, wide = 5.4 + sin(((k + 1.4) / 8) * PI) * 4.6, reach = k > 5 ? 0.62 : 0.94;
    for (const side of [-1, 1]) {
      const bad = side === 1 && [1, 2, 4, 5].includes(k);
      const steps = 30;
      for (let i = 1; i <= steps; i++) {
        const u = (i / steps) * PI * reach;
        const x = side * (1 + sin(u) * wide), z = -5 + (1 - cos(u)) * 5.6, y = y0 + sin(u) * 0.8 - (u / PI) * 3.4;
        const pulse: Motion | undefined = bad ? (t, o) => { o.s = 1.25 + max(0, sin(t * 3 - i * 0.22 - k)) * 0.55; } : undefined;
        b.free(x, y, z, bad ? alert : bone, 1.2, pulse);
      }
    }
  }
  for (let y = 7; y < 21; y++) b.free(0, y, 6.2, bone, 1.5);
  return b.done({ yaw: -0.5, pitch: 0.18, zoom: 1.06 });
}

function shield() {
  const b = new Builder();
  const led = seeded(4);
  b.box(-6, 0, -9, 8, 20, -1, (x, y, z) => {
    if (z !== -1) return "#3a47c4";
    if (x === -6 || x === 8 || y === 20 || y === 0) return "#5361ea";
    if (y % 4 === 0) return "#10143f";
    return x > 4 && y % 4 === 2 ? (led() > 0.35 ? "#37f09a" : "#ffc21a") : "#4350d8";
  });
  const plate = [
    "ggggggggggggg", "gGGGGGGGGGGGg", "gGGGGGGGGGGGg", "gGGGGGGGGGwGg", "gGGGGGGGGwwGg", "gGGwGGGGwwGGg", "gGGwwGGwwGGGg", "gGGGwwwwGGGGg",
    ".gGGGwwGGGGg.", ".gGGGGGGGGGg.", "..gGGGGGGGg..", "...gGGGGGg...", "....gGGGg....", ".....ggg.....",
  ];
  b.pixels(plate, { g: "#12a862", G: "#1fd17c", w: "#ffffff" }, -11, 1, 6, 2);
  const rnd = seeded(9);
  for (let i = 0; i < 26; i++) {
    const p = rnd(), hx = -11 + rnd() * 12, hy = 3 + rnd() * 11, sx = -26 + rnd() * 16, sy = hy + rnd() * 6 - 2, sz = 26 + rnd() * 8, kick = rnd() * 9 - 6;
    b.free(hx, hy, 9, "#ff3b30", 1.2, (t, o) => {
      const u = (t * 0.4 + p) % 1;
      if (u < 0.6) {
        const k = u / 0.6;
        o.x = sx + (hx - sx) * k; o.y = sy + (hy - sy) * k; o.z = sz + (9 - sz) * k; o.s = min(1.2, k * 8);
      } else {
        const k = (u - 0.6) / 0.4;
        o.x = hx + kick * k; o.z = 9 + k * 9; o.y = max(0.2, hy + 5 * k - 24 * k * k); o.s = k > 0.75 ? (1 - k) * 4.8 : 1.2;
      }
      if (u > 0.985 || u < 0.01) o.s = 0;
    });
  }
  return b.done({ yaw: 0.5, pitch: 0.32, zoom: 0.94 });
}

function crown() {
  const b = new Builder();
  b.box(-10, 0, -10, 10, 3, 10, (x, y, z) => {
    const m = max(abs(x), abs(z)), n = min(abs(x), abs(z)), lim = y === 1 || y === 2 ? 10 : 9;
    return m <= lim && m + n <= lim + 7 ? ((x + 40) % 5 === 0 && m < 10 && y === 3 ? "#c4144f" : "#e8245f") : null;
  });
  for (const x of [-9, 9]) for (const z of [-9, 9]) b.ball(x, 1, z, 1.6, "#ffc21a");
  const gold = "#ffc21a", deep = "#f09d00";
  for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) {
    const d = hypot(x, z);
    if (d > 8.3 || d < 6.7) { if (d <= 6.7) b.box(x, 4, z, x, 4 + round(5.4 * Math.sqrt(max(0, 1 - (d / 7) ** 2))), z, "#9b1fd0"); continue; }
    const a = ((Math.atan2(z, x) / TAU) * 8 + 8.5) % 1;
    const h = 5 + round((1 - abs(a - 0.5) * 2) * 6.2);
    b.box(x, 4, z, x, 4 + h, z, (_, y) => (y < 6 ? deep : gold));
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0) / 8) * TAU;
    b.free(cos(a) * 7.7, 16.4, sin(a) * 7.7, i % 2 ? "#ff3b6b" : "#ffffff", 2);
    b.free(cos(a) * 8.6, 7.4, sin(a) * 8.6, ["#2fd3ff", "#ff3b6b", "#37f09a", "#ffffff"][i % 4], 1.7);
  }
  const card = (x: number, y: number, z: number, c: string, art: string[], phase: number) => {
    const f = bob(1.1, 1.5, phase);
    b.box(x - 4, y, z, x + 4, y + 12, z, (i, j) => (abs(i - x) === 4 || j === y || j === y + 12 ? "#ffffff" : c), f);
    b.pixels(art, { "#": "#ffffff" }, x - 2, y + 4, z + 1, 1, f);
  };
  card(-15, 7, -3, "#ff5a3c", ["..#..", "..#..", ".###.", "..#..", "..#.."], 0);
  card(0, 18, -8, "#14b86c", ["..#..", ".###.", "#####", ".###.", "..#.."], 2);
  card(15, 7, -3, "#2f6bff", [".#.#.", "#####", "#####", ".###.", "..#.."], 4);
  return b.done({ yaw: -0.34, pitch: 0.36, zoom: 1.05 });
}

function zombie() {
  const b = new Builder();
  const rnd = seeded(21);
  const skin = "#6cc24a", dark = "#4c9a34";
  b.box(-13, 0, -10, 13, 0, 10, (x, _, z) => (x < -9 ? "#d9d2ea" : abs(x - 2) < 1 && (z + 20) % 7 < 4 ? "#ffd23c" : rnd() > 0.9 ? "#463c70" : "#3b3260"));
  b.box(-13, 1, -10, -10, 1, 10, "#efeaf8");
  const patch = (c: string, alt: string, k: number): Paint => () => (rnd() > k ? alt : c);
  const step = (p: number): Motion => (t, o) => { if (o.y < 4) o.z += sin(t * 2 + p) * 0.9; };
  b.box(-1, 1, -2, 1, 8, 1, (_, y) => (y < 3 ? INK : "#5a3fa0"), step(0));
  b.box(3, 1, -2, 5, 8, 1, (x, y) => (y < 3 ? INK : y < 5 && x > 3 ? dark : "#5a3fa0"), step(PI));
  b.box(-2, 9, -2, 6, 17, 2, (x, y) => (y < 11 && (x + y) % 3 === 0 ? dark : y > 13 && x > 3 && y < 16 ? "#d92f2f" : rnd() > 0.93 ? "#c9d8f0" : "#ffffff"));
  const arm = (p: number): Motion => (t, o) => { o.y += sin(t * 2 + p) * 0.12 * (o.z + 1); };
  b.box(-5, 14, -1, -3, 16, 11, (_, __, z) => (z < 3 ? "#ffffff" : rnd() > 0.88 ? dark : skin), arm(0));
  b.box(7, 13, -1, 9, 15, 10, (_, __, z) => (z < 5 ? "#ffffff" : rnd() > 0.88 ? dark : skin), arm(1.6));
  const nod: Motion = (t, o) => { o.x += sin(t * 1.4) * 0.06 * (o.y - 17); };
  b.box(-3, 18, -4, 7, 27, 5, (x, y, z) => {
    if ((x === -3 || x === 7) && (y === 27 || y === 18)) return null;
    if (y > 25 || (y > 23 && z < 1)) return "#2c4a2a";
    if (z === 5) {
      if ((x === -1 || x === 0) && (y === 22 || y === 23)) return x === 0 && y === 22 ? "#e01b1b" : "#fff6c8";
      if ((x === 4 || x === 5) && (y === 22 || y === 23)) return x === 4 && y === 22 ? "#e01b1b" : "#fff6c8";
      if (y === 19 && x >= 0 && x <= 4) return x % 2 ? "#ffffff" : INK;
      if (y === 20 && x >= 0 && x <= 4) return INK;
    }
    return (patch(skin, dark, 0.92) as (a: number, b: number, c: number) => string)(x, y, z);
  }, nod);
  // Street lamp.
  b.box(-12, 2, -8, -12, 27, -8, INK).box(-12, 28, -8, -12, 28, -3, INK).box(-13, 27, -4, -11, 27, -2, "#fff3a8");
  return b.done({ yaw: 0.85, pitch: 0.3, zoom: 1.08 });
}

function city() {
  const b = new Builder();
  const rnd = seeded(77);
  const lights = ["#ffe14a", "#4ff0ff", "#ffffff", "#ff8fd0"];
  const tower = (x: number, z: number, w: number, d: number, h: number, c: string) =>
    b.box(x, 0, z, x + w, h, z + d, (i, j, k) => {
      const side = i === x || i === x + w ? k - z : i - x;
      const corner = (i === x || i === x + w) && (k === z || k === z + d);
      return !corner && j % 2 === 1 && side % 2 === 1 && j < h - 1 ? (rnd() > 0.42 ? lights[floor(rnd() * 4)] : shade(c, 0.6)) : c;
    });
  tower(-17, -7, 6, 6, 21, "#35177a");
  tower(-8, -11, 6, 6, 30, "#2a1166");
  tower(3, -11, 6, 6, 24, "#40208c");
  tower(12, -8, 6, 6, 17, "#2a1166");
  tower(-16, 4, 6, 4, 9, "#40208c");
  tower(11, 4, 6, 4, 7, "#35177a");
  b.box(-5, 31, -8, -5, 35, -8, "#ff2f5e");
  const L = 17;
  const swing = (r: number, side: number, up = 0): Motion => (t, o) => {
    const a = 0.95 * sin(t * 1.5), lag = 0.95 * sin(t * 1.5 - 0.35);
    const q = up ? lag : a;
    o.x = 0 + sin(a) * r + cos(q) * side; o.y = 29 - cos(a) * r + sin(q) * side + up; o.z = 3 + (up ? 0.8 : 0);
  };
  for (let r = 1; r < L; r += 0.8) b.free(0, 29 - r, 3, "#ffffff", 0.42, swing(r, 0));
  for (let y = 0; y < 5; y++) for (let x = -1; x <= 1; x++) if (y < 3 || x) b.free(x, 29 - L - y, 3, y === 0 ? "#ffe14a" : INK, 1, swing(L + y, x));
  for (let y = 1; y < 5; y++) for (let x = -2; x <= 2; x++) b.free(x, 29 - L - y, 2, "#19e3ff", 0.95, (t, o) => { swing(L + y, x * 0.8)(t, o); o.x -= cos(t * 1.5) * y * 0.8; o.z = 1.9; });
  return b.done({ yaw: -0.3, pitch: 0.24, zoom: 1.1 });
}

function island() {
  const b = new Builder();
  const rnd = seeded(5);
  const R = 14;
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    const a = Math.atan2(z, x), edge = R - 1.8 + sin(a * 3 + 1) * 1.3 + sin(a * 7) * 0.7, d = hypot(x, z);
    if (d > edge) continue;
    const hill = max(0, 9.5 - hypot(x + 5, z + 5) * 1.35), dune = max(0, 3 - hypot(x - 7, z - 5) * 0.6);
    const lake = hypot(x - 2, z - 1) < 2.7;
    const h = d > edge - 1.6 ? 1 : lake ? 1 : 2 + round(max(hill, dune) + (rnd() > 0.93 ? 1 : 0) * (hill > 1 ? 1 : 0));
    const top = lake ? "#1477e0" : d > edge - 1.6 ? "#ffe39a" : h > 8 ? "#ffffff" : h > 6 ? "#9aa4b8" : x > 3 && z > 0 && dune > 0.4 ? "#ffc861" : (x + z) % 2 ? "#4fcf5a" : "#46c152";
    b.box(x, 0, z, x, h, z, (_, y) => (y === h ? top : y > h - 2 && h > 6 ? "#8a93a8" : "#a8703c"));
  }
  for (const [x, z] of [[-9, 4], [-6, 7], [-2, 9], [-10, 0], [8, -5], [5, -8], [1, -9], [-3, 5]]) b.box(x, 3, z, x, 4, z, "#7a4a24").box(x - 1, 5, z - 1, x + 1, 6, z + 1, "#1f9d49").put(x, 7, z, "#29b659");
  for (const [x, z, c] of [[7, 0, "#ff5a3c"], [3, 7, "#ffffff"]] as const) b.box(x, 3, z, x + 3, 5, z + 2, "#fff2d6").box(x - 0, 6, z, x + 3, 6, z + 2, c).box(x + 1, 7, z + 1, x + 2, 7, z + 1, c);
  // A big pin drops on the map.
  const drop: Motion = (t, o) => { o.y += abs(sin(t * 2)) * 2.4; };
  for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -2; z <= 2; z++) {
    const d = hypot(x, y, z * 1.4);
    if (d < 4.3) b.free(x + 2, y + 18, z + 1, abs(z) === 2 && hypot(x, y) < 1.9 ? "#ffffff" : "#ff2f45", 1, drop);
  }
  for (let i = 0; i < 5; i++) b.free(2, 13.4 - i, 1, "#ff2f45", 2.2 - i * 0.36, drop);
  return b.done({ yaw: -0.5, pitch: 0.62, zoom: 1.12 });
}

function shelf() {
  const b = new Builder();
  const rnd = seeded(12);
  b.box(-14, 0, -4, 14, 25, -4, "#2b2160");
  b.box(-14, 0, -3, -13, 25, 3, "#ffffff").box(13, 0, -3, 14, 25, 3, "#ffffff");
  for (const y of [0, 8, 16, 25]) b.box(-14, y, -3, 14, y, 3, "#ffffff");
  const colors = ["#ff5a3c", "#2f6bff", "#ffc21a", "#7b3fe4", "#14b86c", "#ff4f98", "#12b5a6", "#1b1440"];
  let n = 0;
  for (const y of [1, 9, 17]) for (let x = -12; x <= 11; ) {
    const w = 1, h = 4 + floor(rnd() * 2.4), c = colors[floor(rnd() * 8)], pull = n % 9 === 4;
    if (rnd() > 0.9) { x += 2; continue; }
    const at = n * 0.35;
    b.box(x, y, -2, x + w, y + h, 2, (_, j) => (j === y + h - 1 ? "#ffffff" : c), pull ? (t, o) => { o.z += max(0, sin(t * 0.9 - at)) * 5; } : undefined);
    x += w + 1; n++;
  }
  b.box(-10, 26, -1, -6, 26, 1, INK).box(-9, 27, 0, -7, 27, 0, "#ffb400").box(-8, 28, 0, -8, 28, 0, "#ffb400").box(-10, 29, -1, -6, 32, 1, "#ffc21a").box(-11, 30, 0, -11, 31, 0, "#ffb400").box(-5, 30, 0, -5, 31, 0, "#ffb400");
  return b.done({ yaw: -0.46, pitch: 0.24, zoom: 1.08 });
}

function crate() {
  const b = new Builder();
  const rnd = seeded(31);
  const card = "#e8ab68", inner = "#b97a3e";
  b.box(-8, 0, -8, 8, 11, 8, (x, y, z) => {
    const m = max(abs(x), abs(z));
    if (m < 8 && y > 0) return y < 8 ? null : null;
    return y > 9 ? shade(card, 1.03) : (abs(x) < 2 && abs(z) === 8) || (abs(z) < 2 && abs(x) === 8) ? "#f7d3a0" : card;
  });
  for (let i = 1; i < 6; i++) for (let k = -8; k <= 8; k++) {
    b.free(8 + i * 0.85, 11.4 - i * 0.35, k, inner, 1).free(-8 - i * 0.85, 11.4 - i * 0.35, k, inner, 1);
    b.free(k, 11.2 + i * 0.75, -8 - i * 0.5, card, 1);
  }
  const colors = ["#ff5a3c", "#2f6bff", "#ffc21a", "#7b3fe4", "#14b86c", "#ff4f98", "#12b5a6"];
  for (let x = -7; x <= 7; x += 1.9) for (let z = -7; z <= 7; z += 1.9) b.free(x + rnd() - 0.5, 9 + rnd() * 2.2 + max(0, 3 - hypot(x, z) * 0.4), z + rnd() - 0.5, colors[floor(rnd() * 7)], 1.9);
  for (let i = 0; i < 26; i++) {
    const p = rnd(), a = rnd() * TAU, r = 1 + rnd() * 4, c = colors[floor(rnd() * 7)], h = 9 + rnd() * 8;
    b.free(0, 12, 0, c, 1.9, (t, o) => { const u = (t * 0.32 + p) % 1; o.x = cos(a) * r * (0.6 + u); o.z = sin(a) * r * (0.6 + u); o.y = 9 + h * 4 * u * (1 - u); o.s = 1.9 * min(1, u * 9, (1 - u) * 9); });
  }
  return b.done({ yaw: -0.55, pitch: 0.42, zoom: 1.02 });
}

function taxi() {
  const b = new Builder();
  const body = "#ffc21a", glass = "#8fd8ff";
  // Tunisian taxis are yellow.
  b.box(-6, 2, -11, 6, 7, 11, (x, y, z) => {
    if ((abs(x) === 6 && y === 7) || (z === 11 && y === 7)) return null;
    if (z === 11 && y === 6 && abs(x) > 3 && abs(x) < 6) return "#ffffff";
    if (z === -11 && y === 6 && abs(x) > 3) return "#ff3b30";
    if (y === 2) return INK;
    if (z === 11 && y === 5 && abs(x) < 3) return INK;
    return body;
  });
  b.box(-5, 8, -8, 5, 12, 4, (x, y, z) => {
    if (y > 9 && (z > 3 || z < -7)) return null;
    if (y === 12) return body;
    const pillar = abs(x) === 5 && (z === -8 || z === 4 || z === -2);
    return pillar ? body : glass;
  });
  b.box(-2, 13, -3, 2, 14, -2, "#ffffff");
  for (const x of [-6, 6]) for (const z of [-7, 7]) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (abs(j) + abs(k) < 4) b.put(x + Math.sign(x), 2 + j < 0 ? 0 : 2 + j, z + k, abs(j) + abs(k) < 2 ? "#ffffff" : INK);
  // Number plate with the detection frame around it.
  for (let i = 0; i < 17; i++) for (let j = 0; j < 4; j++) b.free(-4 + i * 0.5, 2.6 + j * 0.5, 11.9, j > 0 && j < 3 && [1, 3, 5, 8, 11, 13, 15].includes(i) ? "#ffffff" : "#111111", 0.5);
  const frame = (x: number, y: number, z: number, w: number, h: number, c: string, s: number) => {
    const n = 3;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let i = 0; i < n; i++) {
      const pulse: Motion = (t, o) => { const k = 1 + sin(t * 3) * 0.04; o.x = x + (o.x - x) * k; o.y = y + (o.y - y) * k; };
      b.free(x + sx * (w - i * s), y + sy * h, z, c, s, pulse);
      if (i) b.free(x + sx * w, y + sy * (h - i * s), z, c, s, pulse);
    }
  };
  frame(0, 3.4, 12.8, 5.6, 2.4, "#14e07a", 0.8);
  // The score of the model.
  const rows = ["###.###...###.#..#", "#.#...#.....#...#.", "###.###...###..#..", "..#...#.....#.#...", "###.###.#.###.#..#"];
  const f = bob(0.6, 1.4);
  b.box(-11, 18, 0, 11, 26, 0, "#0f3d2a", f);
  b.pixels(rows, { "#": "#ffffff" }, -9, 20, 1, 1, f);
  for (let i = -11; i <= 11; i++) b.put(i, 27, 0, "#14e07a", f).put(i, 17, 0, "#14e07a", f);
  for (let j = 17; j <= 27; j++) b.put(-12, j, 0, "#14e07a", f).put(12, j, 0, "#14e07a", f);
  return b.done({ yaw: -0.5, pitch: 0.3, zoom: 1.08 });
}

function mailbox() {
  const b = new Builder();
  const red = "#ff4632";
  b.box(-10, 0, -9, 10, 0, 9, (x, _, z) => ((x + z) % 2 ? "#3fbf5d" : "#38b155"));
  for (const [x, z] of [[-8, 6], [7, 7], [8, -6], [-7, -7]]) b.put(x, 1, z, "#2f9f49").put(x, 2, z, x > 0 ? "#ffffff" : "#ff8fc0");
  b.box(-1, 1, -1, 1, 11, 1, "#7a4a24");
  b.box(-5, 12, -9, 5, 22, 9, (x, y, z) => {
    if (y > 17 && hypot(x, y - 17) > 5.4) return null;
    if (z === 9 && y > 12 && hypot(x, max(0, y - 17)) < 4.4) return INK;
    return z > 6 ? shade(red, 0.9) : red;
  });
  const lift: Motion = (t, o) => { const a = min(1, max(0, sin(t * 0.9) * 1.6 + 0.6)) * (PI / 2), r = o.z + 2; o.y = 18 + sin(a) * r; o.z = -2 + cos(a) * r; };
  b.box(6, 18, -2, 6, 18, 5, "#ffffff", lift);
  for (let i = 0; i < 3; i++) for (let j = 1; j < 3; j++) b.free(6, 18, 3 + i, "#2f6bff", 1, (t, o) => { lift(t, o); const a = min(1, max(0, sin(t * 0.9) * 1.6 + 0.6)) * (PI / 2); o.y += cos(a) * j; o.z -= sin(a) * j; });
  const mail: Motion = (t, o) => { o.z += 3 + sin(t * 0.9) * 2.6; };
  b.box(-3, 14, 5, 3, 18, 11, (x, y, z) => (z === 11 ? (abs(x) === y - 15 + 0 || (y === 18 && abs(x) === 3) ? "#ff4f98" : "#ffffff") : "#f1ecff"), mail);
  return b.done({ yaw: -0.55, pitch: 0.3, zoom: 1.05 });
}

export const models = { desk, disk, swap, gamepad, ribs, shield, crown, zombie, city, island, shelf, crate, taxi, mailbox };
export type ModelName = keyof typeof models;
