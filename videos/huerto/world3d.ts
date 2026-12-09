// World of "jitomate, flor de muerto y albahaca" (3D style, textured hero). Every name starts with "hu".
// One shared stage: the garden at the origin, plus the cutaway, harvest, field and greenhouse sets far apart.
const HU: any = {};
const HU_GARDEN: Vec3 = [0, 0, 0], HU_CUT: Vec3 = [30, 0, 0], HU_HARVEST: Vec3 = [-30, 0, 0], HU_FIELD: Vec3 = [60, 0, 0], HU_HOUSE: Vec3 = [-60, 0, 0];
const HU_SKY = '#9fd3f2';

// ---- materials (textured)
const huV3 = (hex: string) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
// a leaf: noise between two greens, a lighter midrib along x, a little relief
const huLeafMat = (key: string, a: string, b: string, rough = 0.6) => p3Shader(new THREE.MeshStandardMaterial({ roughness: rough, side: THREE.DoubleSide }), key, { bump: 0.015, color: `
  float n = p3F(p3Pos.xz * 9.0), rib = smoothstep(0.16, 0.0, abs(p3Pos.z)), vein = smoothstep(0.06, 0.0, abs(fract(p3Pos.x * 3.0 + abs(p3Pos.z) * 2.0) - 0.5) * abs(p3Pos.z));
  diffuseColor.rgb = mix(${huV3(a)}, ${huV3(b)}, n) * (1.0 + rib * 0.35 + vein * 0.15); p3Ht = n * 0.6 + rib * 0.4;` });
const huWood = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.75 }), 'hu-wood', { bump: 0.02, color: `
  float rings = p3F(vec2(p3World.y * 7.0 + p3World.z * 0.4, p3World.x * 0.8 + p3World.z * 0.8)) * 10.0, line = 0.5 + 0.5 * sin(rings * 6.0), fine = p3N(vec2(p3World.y * 50.0, (p3World.x + p3World.z) * 2.0));
  diffuseColor.rgb = mix(vec3(0.22, 0.11, 0.04), vec3(0.62, 0.38, 0.17), line * 0.7 + fine * 0.3); p3Ht = line * 0.5 + fine * 0.35;` });
const huSoil = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.95 }), 'hu-soil', { bump: 0.05, color: `
  float n = (p3F(p3World.xz * 3.0) + p3F(p3World.xy * 3.0) + p3F(p3World.zy * 3.0)) / 3.0;
  vec3 v = p3V(p3World.xz * 7.0 + p3World.xy * 5.0);
  float clump = smoothstep(0.35, 0.05, v.x), pebble = smoothstep(0.1, 0.03, v.x) * step(0.95, v.z);
  diffuseColor.rgb = mix(vec3(0.13, 0.075, 0.04), vec3(0.32, 0.2, 0.11), n * 0.7 + clump * 0.3) + pebble * vec3(0.25, 0.22, 0.2); p3Ht = clump * 0.7 + n * 0.3 + pebble;` });
const huSoilCut = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.95 }), 'hu-soil-cut', { bump: 0.04, color: `
  float n = p3F(p3World.xy * vec2(1.6, 3.0)), band = 0.5 + 0.5 * sin(p3World.y * 5.0 + n * 4.0);
  vec3 v = p3V(p3World.xy * 3.2); float stone = smoothstep(0.16, 0.1, v.x) * step(0.82, v.z), grain = p3N(p3World.xy * 40.0);
  vec3 top = vec3(0.2, 0.12, 0.06), deep = vec3(0.33, 0.21, 0.12);
  diffuseColor.rgb = mix(deep, top, smoothstep(0.6, 2.4, p3World.y)) * (0.85 + band * 0.2 + grain * 0.1) + stone * vec3(0.3, 0.27, 0.24); p3Ht = stone + grain * 0.3;` });
const huPeel = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.45 }), 'hu-peel', { bump: 0.03, color: `
  vec3 v = p3V(p3Pos.xy * 26.0 + p3Pos.z * 13.0); float dimple = smoothstep(0.0, 0.3, v.x);
  diffuseColor.rgb = mix(vec3(0.85, 0.32, 0.02), vec3(1.0, 0.5, 0.06), dimple); p3Ht = dimple;` });
const huFace = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.5 }), 'hu-orange-face', { color: `
  float a = atan(p3Pos.z, p3Pos.x), r = length(p3Pos.xz), seg = smoothstep(0.04, 0.0, abs(fract(a / 6.2832 * 10.0) - 0.5) * r * 6.0);
  float rind = smoothstep(0.86, 0.9, r), pith = smoothstep(0.78, 0.86, r) - rind;
  diffuseColor.rgb = mix(mix(vec3(1.0, 0.62, 0.15), vec3(1.0, 0.92, 0.75), seg * 0.8 + pith), vec3(0.95, 0.42, 0.03), rind);` });

// ---- tomato plant (hero): .pose(grow, ripe, glow)
const huTomato = (seed = 1, big = 1) => {
  const r = p3Rnd(seed), stem = p3Std('#4f8a32', 0.7), g = p3Group();
  g.add(p3Tube([[0, 0, 0], [0.03, 0.5, 0.02], [-0.02, 1.0, 0], [0.02, 1.45, 0.01]], 0.035, stem));
  const leafGeo = new THREE.SphereGeometry(1, 14, 6); leafGeo.scale(0.11, 0.012, 0.055);
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setZ(i, z * (1 + 0.25 * Math.sin(x * 120))); pos.setY(i, pos.getY(i) + x * x * 2.5); }
  leafGeo.computeVertexNormals();
  const leaves = p3Swarm(80, leafGeo, huLeafMat('hu-tomato-leaf', '#2f6b22', '#5f9e3a'), true); let li = 0;
  const trusses: Vec3[] = [];
  for (let k = 0; k < 7; k++) {
    const h = 0.28 + k * 0.17, a = k * 2.4 + 0.3, L = 0.42 - k * 0.03, end: Vec3 = [Math.cos(a) * L, h + 0.14, Math.sin(a) * L];
    g.add(p3Tube([[0, h, 0], [end[0] * 0.5, h + 0.12, end[2] * 0.5], end], 0.014, stem, 8));
    for (let j = 0; j < 9 && li < 80; j++, li++) {                                    // leaflets in pairs along the branch, one at the tip
      const u = 0.3 + (j >> 1) * 0.18, side = j % 2 ? 1 : -1, ax = a + side * 1.1, s = 0.8 + r() * 0.5;
      leaves.put(li, end[0] * u + Math.cos(ax) * 0.06, h + 0.12 * u + 0.02, end[2] * u + Math.sin(ax) * 0.06, s, s, s, (r() - 0.5) * 0.4, -ax, 0.25 + (r() - 0.5) * 0.3);
    }
    if (k === 1 || k === 3 || k === 5) trusses.push([end[0] * 0.55, h + 0.02, end[2] * 0.55]);
  }
  leaves.done(); g.add(leaves);
  const fruit = new THREE.MeshStandardMaterial({ color: '#d93a2b', roughness: 0.28, emissive: '#ff6a3a', emissiveIntensity: 0 });
  const calyx = p3Std('#3d7a26', 0.7), green = new THREE.Color('#7fb445'), red = new THREE.Color('#d8301f');
  trusses.forEach(([x, y, z], k) => [0, 1, 2].forEach((i) => {
    const a = i * 2.1 + k, rad = (0.075 - i * 0.008) * big, p: Vec3 = [x + Math.cos(a) * 0.08, y - 0.09 - i * 0.03, z + Math.sin(a) * 0.08];
    g.add(p3Mesh(new THREE.SphereGeometry(rad, 20, 14), fruit, { p, s: [1, 0.85, 1] }));
    g.add(p3Mesh(p3Cone(rad * 0.55, rad * 0.25, 5), calyx, { p: [p[0], p[1] + rad * 0.85, p[2]], r: [Math.PI, 0, 0] }));
  }));
  return Object.assign(g, {
    pose(grow: number, ripe = 1, glow = 0) {
      g.visible = grow > 0.001; g.scale.setScalar(Math.max(0.001, grow));
      fruit.color.lerpColors(green, red, p3Clamp(ripe)); fruit.emissiveIntensity = glow * 0.45;
    },
  });
};
// ---- marigold (flor de muerto): .pose(t, grow, glow)
const HU_POM = p3Blob((x, y, z) => { const a = Math.atan2(z, x), ruff = 1 + 0.1 * Math.sin(a * 14 + y * 9) + 0.12 * (p3Fbm3(x * 5, y * 5, z * 5) - 0.5); return [x * ruff, y * 0.62 * ruff, z * ruff]; },
  (x, y, z) => { const n = p3Fbm3(x * 7, y * 7, z * 7), top = p3Smoothstep(-0.2, 0.6, y), core = p3Smoothstep(0.55, 0.15, Math.hypot(x, z)) * top; return [0.97 - core * 0.15, 0.3 + n * 0.18 - core * 0.12 + top * 0.06, 0.02 + n * 0.04]; }, 40, 28);
const huMarigold = (seed = 2) => {
  const r = p3Rnd(seed), g = p3Group(), sway = p3Group(); g.add(sway);
  const stem = p3Std('#3f6e2a', 0.8), head = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: '#ff8a00', emissiveIntensity: 0 });
  const leafGeo = new THREE.SphereGeometry(1, 10, 5); leafGeo.scale(0.042, 0.006, 0.014);
  const leaves = p3Swarm(90, leafGeo, huLeafMat('hu-marigold-leaf', '#1f4a1a', '#3d6e2a', 0.8), true);
  const heads: THREE.Mesh[] = [];
  for (let k = 0; k < 5; k++) {
    const a = k * 1.26 + r() * 0.3, d = k ? 0.13 + r() * 0.06 : 0, top: Vec3 = [Math.cos(a) * d, 0.42 + r() * 0.13 - (k ? 0.04 : 0), Math.sin(a) * d];
    sway.add(p3Tube([[0, 0, 0], [top[0] * 0.4, top[1] * 0.5, top[2] * 0.4], top], 0.011, stem, 8));
    const m = p3Mesh(HU_POM, head, { p: [top[0], top[1] + 0.03, top[2]], s: [0.085, 0.085, 0.085] }); sway.add(m); heads.push(m);
  }
  for (let i = 0; i < 90; i++) { const a = i * 2.39, d = 0.05 + r() * 0.17, y = 0.04 + r() * 0.34, s = 0.8 + r() * 0.6; leaves.put(i, Math.cos(a) * d, y, Math.sin(a) * d, s, s, s, (r() - 0.5) * 0.5, -a, 0.3 + r() * 0.4); }
  leaves.done(); sway.add(leaves);
  return Object.assign(g, {
    pose(t: number, grow: number, glow = 0) {
      g.visible = grow > 0.001; g.scale.setScalar(Math.max(0.001, grow));
      sway.rotation.set(Math.sin(t * 1.3 + seed) * 0.04, 0, Math.sin(t * 1.1 + seed * 2) * 0.05); head.emissiveIntensity = glow * 0.55;
    },
  });
};
// ---- basil: .pose(t, grow, glow)
const huBasil = (seed = 3) => {
  const r = p3Rnd(seed), g = p3Group(), stem = p3Std('#5c8f3a', 0.7);
  const leafGeo = new THREE.SphereGeometry(1, 14, 7); leafGeo.scale(0.078, 0.018, 0.055);
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, pos.getY(i) + (z * z) * 6 + x * x * 1.5); }   // cupped
  leafGeo.computeVertexNormals();
  const mat = huLeafMat('hu-basil-leaf', '#2c7a1e', '#5aac36', 0.35); mat.emissive = new THREE.Color('#7cff5a'); mat.emissiveIntensity = 0;
  const leaves = p3Swarm(72, leafGeo, mat, true); let li = 0;
  for (let k = 0; k < 4; k++) {
    const a = k * 1.57 + 0.4, lean = 0.08 + r() * 0.05, top: Vec3 = [Math.cos(a) * lean, 0.36 + r() * 0.1, Math.sin(a) * lean];
    g.add(p3Tube([[0, 0, 0], [top[0] * 0.5, top[1] * 0.5, top[2] * 0.5], top], 0.012, stem, 8));
    for (let j = 0; j < 18 && li < 72; j++, li++) {
      const u = 0.2 + (j >> 1) / 9 * 0.85, side = j % 2 ? 1 : -1, ax = a + side * 1.57 + (j >> 1) * 1.3 + (r() - 0.5) * 1.2, s = (1.2 - u * 0.45) * (0.8 + r() * 0.4), out = 0.07 * s + (1 - u) * 0.05;
      leaves.put(li, top[0] * u + Math.cos(ax) * out, top[1] * u + (r() - 0.5) * 0.03, top[2] * u + Math.sin(ax) * out, s, s, s, (r() - 0.5) * 0.5, -ax, 0.55 - u * 0.4 + (r() - 0.5) * 0.3);
    }
  }
  leaves.done(); g.add(leaves);
  return Object.assign(g, {
    pose(t: number, grow: number, glow = 0) {
      g.visible = grow > 0.001; g.scale.setScalar(Math.max(0.001, grow) * (g.userData.k || 1)); g.rotation.y = Math.sin(t * 0.9 + seed) * 0.05; mat.emissiveIntensity = glow * 0.35;
    },
  });
};
// ---- whitefly swarm: .pose({ clock, count, c, r, push, zig, size, lift })
interface HuFlyPose { clock: number; count: number; c: Vec3; r?: number; push?: Vec3; zig?: number; size?: number; lift?: number }
const huFlies = (n = 24) => {
  const g = p3Group(), white = p3Std('#fbfbf7', 0.5), wingM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const flies = Array.from({ length: n }, () => {
    const body = p3Mesh(new THREE.SphereGeometry(1, 10, 7), white, { s: [0.035, 0.016, 0.016] }), head = p3Mesh(p3Ball(0.013, 8, 6), '#e8e4d8', { p: [0.035, 0.004, 0] });
    const eyeL = p3Mesh(p3Ball(0.005, 6, 4), '#b4282a', { p: [0.043, 0.008, 0.008] }), eyeR = p3Mesh(p3Ball(0.005, 6, 4), '#b4282a', { p: [0.043, 0.008, -0.008] });
    const wing = (s: number) => { const pivot = p3Group(p3Mesh(new THREE.SphereGeometry(1, 10, 6), wingM, { p: [-0.008, 0, s * 0.035], s: [0.032, 0.002, 0.034] })); pivot.position.set(0.01, 0.012, 0); return pivot; };
    const wl = wing(1), wr = wing(-1), f = p3Group(body, head, eyeL, eyeR, wl, wr); g.add(f);
    return { f, wl, wr };
  });
  return Object.assign(g, {
    pose(p: HuFlyPose) {
      const R = p.r ?? 0.6, push = p.push || [0, 0, 0], zig = p.zig ?? 0, size = p.size ?? 1.6, lift = p.lift ?? 0;
      flies.forEach(({ f, wl, wr }, i) => {
        f.visible = i < p.count; if (!f.visible) return;
        const h = ((i * 0.6180339) % 1), a = i * 2.399 + p.clock * (0.9 + h * 0.6) * (i % 2 ? 1 : -1), rr = R * (0.55 + 0.6 * h), k = 0.4 + h;
        const x = p.c[0] + Math.cos(a) * rr + push[0] * k + zig * Math.sin(p.clock * 9 + i * 1.7) * 0.35;
        const y = p.c[1] + Math.sin(p.clock * 1.7 + i) * 0.18 * R + (h - 0.5) * R * 0.8 + push[1] * k + lift + zig * Math.cos(p.clock * 11 + i) * 0.2;
        const z = p.c[2] + Math.sin(a) * rr * 0.7 + push[2] * k;
        f.position.set(x, y, z); f.scale.setScalar(size);
        f.rotation.set(zig * Math.sin(p.clock * 7 + i) * 0.6, -(a + (i % 2 ? Math.PI / 2 : -Math.PI / 2)), 0);
        const flap = Math.sin(p.clock * 40 + i * 3) * 0.7; wl.rotation.x = -0.3 + flap; wr.rotation.x = 0.3 - flap;
      });
    },
  });
};
// ---- aroma particles rising in spirals: .pose(t, origin, start, amount, { wide, rise, spread })
const huAroma = (color: string, n = 60) => {
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.5, transparent: true, opacity: 0.85 });
  const s = p3Swarm(n, new THREE.IcosahedronGeometry(0.03, 1), mat);
  return Object.assign(s, {
    pose(t: number, o: Vec3, start: number, amount: number, opt: { wide?: number; rise?: number; spread?: number; speed?: number } = {}) {
      const rise = opt.rise ?? 1.4, spread = opt.spread ?? 0.35, wide = opt.wide ?? 0, speed = opt.speed ?? 0.35;
      for (let i = 0; i < n; i++) {
        const h = (i * 0.754877) % 1, age = (t - start) * speed + h;
        if (t < start || i >= n * amount) { s.hide(i); continue; }
        const u = age % 1, a = i * 2.399 + age * 5, rad = spread * (0.3 + u) + wide * (0.8 + 0.2 * Math.sin(i));
        const sc = Math.sin(Math.PI * u) * (0.8 + h * 0.8);
        s.put(i, o[0] + Math.cos(a) * rad, o[1] + u * rise * (wide ? 0.6 : 1) + (wide ? h * 0.9 : 0), o[2] + Math.sin(a) * rad, sc);
      }
      s.done();
    },
  });
};
// ---- nematodes: .pose(t, count, advance)
const huWorms = (n = 7, seg = 12) => {
  const s = p3Swarm(n * seg, new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#f0b7a4', roughness: 0.35, emissive: '#c45a4a', emissiveIntensity: 0.15 }));
  return Object.assign(s, {
    pose(t: number, base: Vec3, count: number, advance: number) {
      for (let w = 0; w < n; w++) {
        const show = p3Clamp(count - w), y0 = base[1] + 0.6 + ((w * 0.37) % 1) * 1.4, x0 = base[0] - 0.9 + ((w * 0.53) % 1) * 0.9 + advance * (0.9 + (w % 3) * 0.3);
        for (let k = 0; k < seg; k++) {
          const i = w * seg + k;
          if (show <= 0.001) { s.hide(i); continue; }
          const x = x0 - k * 0.075, y = y0 + Math.sin(t * 5 + w * 1.3 - k * 0.6) * 0.06, sc = show * (1 - k / seg * 0.55);
          s.put(i, x, y, base[2] + 0.8, sc);
        }
      }
      s.done();
    },
  });
};
// ---- effects
const huQuestion = () => {
  const m = new THREE.MeshStandardMaterial({ color: '#ffcf3a', roughness: 0.25, emissive: '#ffb000', emissiveIntensity: 0.25 });
  const arc = p3Mesh(new THREE.TorusGeometry(0.22, 0.065, 12, 28, Math.PI * 1.35), m, { p: [0, 0.42, 0], r: [0, 0, -Math.PI * 0.42] });
  const g = p3Group(arc, p3Mesh(p3Cyl(0.065, 0.065, 0.2, 12), m, { p: [0, 0.12, 0] }), p3Mesh(p3Ball(0.075, 14, 10), m, { p: [0, -0.15, 0] }));
  return g;
};
const huCross = () => {
  const m = new THREE.MeshStandardMaterial({ color: '#e5484d', roughness: 0.3, emissive: '#e5484d', emissiveIntensity: 0.3 });
  return p3Group(p3Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.12), m, { r: [0, 0, Math.PI / 4] }), p3Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.12), m, { r: [0, 0, -Math.PI / 4] }));
};
const huOrange = () => {
  const half = new THREE.SphereGeometry(0.2, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const face = new THREE.CircleGeometry(0.2, 40); face.rotateX(-Math.PI / 2);
  const g = p3Group(p3Mesh(half, huPeel(), { r: [Math.PI, 0, 0] }), p3Mesh(face, huFace(), { p: [0, 0.001, 0] }));
  return g;
};
// ---- crates of tomatoes: .pose(fill)
const huCrate = (seed: number) => {
  const wood = huWood(), g = p3Group(), r = p3Rnd(seed);
  const plank = (w: number, h: number, d: number, p: Vec3) => g.add(p3Mesh(new THREE.BoxGeometry(w, h, d), wood, { p }));
  plank(1.0, 0.05, 0.7, [0, 0.03, 0]);
  [0.1, 0.32].forEach((y) => { plank(1.0, 0.14, 0.04, [0, y, 0.33]); plank(1.0, 0.14, 0.04, [0, y, -0.33]); plank(0.04, 0.14, 0.7, [0.48, y, 0]); plank(0.04, 0.14, 0.7, [-0.48, y, 0]); });
  const fruit = new THREE.MeshStandardMaterial({ color: '#d8301f', roughness: 0.3 });
  const pile = p3Swarm(48, new THREE.SphereGeometry(0.085, 16, 12), fruit, true); g.add(pile);
  const spots = Array.from({ length: 48 }, (_, i) => { const layer = Math.floor(i / 12), j = i % 12; return [-0.36 + (j % 4) * 0.24 + (layer % 2) * 0.06 + (r() - 0.5) * 0.04, 0.13 + layer * 0.13, -0.2 + Math.floor(j / 4) * 0.2 + (r() - 0.5) * 0.04, r() * 6]; });
  return Object.assign(g, {
    pose(fill: number) { spots.forEach(([x, y, z, rot], i) => { const s = p3Clamp(fill * 48 - i); if (s <= 0) pile.hide(i); else pile.put(i, x, y, z, s, s * 0.88, s, 0, rot, 0); }); pile.done(); },
  });
};
// ---- balance scale: .pose(tilt)
const huScale = () => {
  const wood = huWood(), brass = p3Std('#c9a24a', 0.35, 0.7), g = p3Group(), beam = p3Group();
  g.add(p3Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.5), wood, { p: [0, 0.04, 0] }), p3Mesh(p3Cyl(0.04, 0.05, 1.1, 12), wood, { p: [0, 0.6, 0] }));
  beam.position.set(0, 1.15, 0); g.add(beam);
  beam.add(p3Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.07), wood), p3Mesh(p3Ball(0.06, 12, 8), brass));
  const fruit = new THREE.MeshStandardMaterial({ color: '#d8301f', roughness: 0.3 });
  const pans = [-1, 1].map((s) => {
    const pan = p3Group(p3Mesh(p3Cyl(0.24, 0.17, 0.05, 20), brass, { p: [0, -0.45, 0] }), p3Rod([0, 0, 0], [0.16, -0.43, 0], 0.006, brass), p3Rod([0, 0, 0], [-0.16, -0.43, 0], 0.006, brass),
      p3Mesh(new THREE.SphereGeometry(0.13, 20, 14), fruit, { p: [0, -0.32, 0], s: [1, 0.86, 1] }), p3Mesh(p3Cone(0.07, 0.03, 5), '#3d7a26', { p: [0, -0.21, 0], r: [Math.PI, 0, 0] }));
    g.add(pan); return { pan, s };
  });
  return Object.assign(g, {
    pose(tilt: number) { beam.rotation.z = tilt; pans.forEach(({ pan, s }) => pan.position.set(s * 0.72 * Math.cos(tilt), 1.15 + s * 0.72 * Math.sin(tilt), 0)); },
  });
};
// ---- the freshener hanging in the greenhouse: .pose(show, swing)
const huFreshener = () => {
  const drop = p3Blob((x, y, z) => { const k = y > 0 ? 1 - y * 0.75 : 1; return [x * k * 0.1, y * 0.16, z * k * 0.03]; }, (x, y) => [1.0, 0.55 + y * 0.8, 0.08]);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: '#ff9a20', emissiveIntensity: 0.2 });
  const pivot = p3Group(p3Rod([0, 0, 0], [0, -0.55, 0], 0.004, p3Std('#f4f6fa', 0.6)), p3Mesh(drop, mat, { p: [0, -0.7, 0] }));
  return Object.assign(pivot, { pose(show: number, swing: number) { pivot.visible = show > 0.001; pivot.scale.setScalar(Math.max(0.001, show * 1.8)); pivot.rotation.z = swing; } });
};

// ---- the stage
const huInit = (w: World) => {
  const st = HU.st = p3Stage(w, { finish: { vignette: 0.4 } }), r = p3Rnd(11);
  st.scene.background = new THREE.Color(HU_SKY); p3Lights(st, '#e8f4ff', '#6a7f4a');
  st.scene.traverse((o: any) => { if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(1024, 1024); });   // lighter shadows: faster software render
  st.add(p3Ground('#78b85e'));
  // garden: raised bed with soil, grass patch, trees, clouds
  const wood = huWood(), soil = huSoil();
  const bed = p3Group(
    p3Mesh(new THREE.BoxGeometry(3.6, 0.36, 0.09), wood, { p: [0, 0.18, 0.66] }), p3Mesh(new THREE.BoxGeometry(3.6, 0.36, 0.09), wood, { p: [0, 0.18, -0.66] }),
    p3Mesh(new THREE.BoxGeometry(0.09, 0.36, 1.41), wood, { p: [1.76, 0.18, 0] }), p3Mesh(new THREE.BoxGeometry(0.09, 0.36, 1.41), wood, { p: [-1.76, 0.18, 0] }),
    p3Mesh(new THREE.BoxGeometry(3.45, 0.3, 1.25), soil, { p: [0, 0.15, 0] }));
  st.add(bed);
  const patch = new THREE.CircleGeometry(4.5, 48); patch.rotateX(-Math.PI / 2); patch.translate(0, 0.015, 0);
  st.add(p3Fur(patch, { ...P3_GRASS, layers: 4, len: 0.16, den: 14, colors: ['#3c6b25', '#9ccc58'] }));
  for (let i = 0; i < 9; i++) { const a = -0.3 - r() * 2.5, d = 9 + r() * 10; st.add(p3Tree([Math.cos(a) * d, 0, Math.sin(a) * d], 0.9 + r() * 0.6)); }
  HU.clouds = [st.add(p3Cloud([-6, 9, -16], 1.6)), st.add(p3Cloud([7, 11, -20], 2))];
  HU.tomato = st.add(huTomato(1)); HU.marigold = st.add(huMarigold(2)); HU.basil = st.add(huBasil(3));
  HU.tomato.position.set(0, 0.3, 0); HU.marigold.position.set(-1.15, 0.3, 0.05); HU.basil.position.set(1.15, 0.3, 0.05); HU.basil.userData.k = 1.35;
  HU.marigold2 = st.add(huMarigold(5)); HU.marigold2.position.set(-1.45, 0.3, -0.35); HU.marigold2.scale.setScalar(0.8);
  HU.sun = st.add(p3Group(p3Mesh(p3Ball(1.6, 20, 14), '#ffe28a', { e: 1, shadow: false }), p3Mesh(p3Ball(2.6, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.25 }))));
  // shared actors
  HU.flies = st.add(huFlies(24)); HU.aromaO = st.add(huAroma('#ff9a1a', 70)); HU.aromaG = st.add(huAroma('#6fe04a', 60));
  HU.q = st.add(huQuestion()); HU.cross = st.add(huCross()); HU.orange = st.add(huOrange());
  // cutaway: soil slab, grass strip, stem stubs, roots, worms
  const [cx] = HU_CUT;
  st.add(p3Mesh(new THREE.BoxGeometry(6, 2.5, 1.5), huSoilCut(), { p: [cx, 1.25, 0] }));
  st.add(p3Mesh(new THREE.BoxGeometry(6, 0.08, 1.5), '#5aa452', { p: [cx, 2.54, 0] }));
  const rootT = p3Std('#f3e2b5', 0.6), rootM = new THREE.MeshStandardMaterial({ color: '#f0a040', roughness: 0.6, emissive: '#ff8a00', emissiveIntensity: 0 }); HU.rootM = rootM;
  const roots = (x: number, mat: THREE.Material, seed: number, spread: number) => { const q = p3Rnd(seed); for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.43 + (q() - 0.5) * 0.2, L = 0.9 + q() * 0.9; st.add(p3Tube([[x, 2.5, 0.78], [x + Math.sin(a) * L * 0.4 * spread, 2.5 - L * 0.45, 0.8], [x + Math.sin(a) * L * spread, 2.5 - L, 0.8]], 0.035 + q() * 0.02, mat, 10)); } };
  roots(cx + 0.75, rootT, 4, 0.7); roots(cx - 0.85, rootM, 6, 0.55);
  st.add(p3Tube([[cx + 0.75, 2.5, 0.78], [cx + 0.77, 3.3, 0.78], [cx + 0.73, 4.2, 0.78]], 0.05, p3Std('#4f8a32', 0.7)));
  const mg = st.add(huMarigold(7)); mg.position.set(cx - 0.85, 2.58, 0.6); mg.scale.setScalar(1.6); HU.cutMarigold = mg;
  HU.worms = st.add(huWorms());
  // harvest: two crates and the balance scale
  HU.crateA = st.add(huCrate(8)); HU.crateA.position.set(HU_HARVEST[0] - 0.7, 0, 0); HU.crateA.rotation.y = 0.15;
  HU.crateB = st.add(huCrate(9)); HU.crateB.position.set(HU_HARVEST[0] + 0.7, 0, 0); HU.crateB.rotation.y = -0.15;
  HU.scale = st.add(huScale()); HU.scale.position.set(HU_HARVEST[0] + 8, 0, 0);
  const hp = new THREE.CircleGeometry(6, 40); hp.rotateX(-Math.PI / 2); hp.translate(HU_HARVEST[0] + 4, 0.015, 0);
  st.add(p3Fur(hp, { ...P3_GRASS, layers: 3, len: 0.12, den: 14, colors: ['#3c6b25', '#9ccc58'] }));
  // field: rows of marigolds in ridges
  const nRow = 9, nPer = 26, poms = p3Swarm(nRow * nPer, HU_POM, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })), bush = p3Swarm(nRow * nPer, p3Ball(1, 10, 7), huLeafMat('hu-field-bush', '#1f4a1a', '#3d6e2a', 0.8));
  for (let rw = 0; rw < nRow; rw++) {
    const z = 2 - rw * 1.3; st.add(p3Mesh(new THREE.BoxGeometry(34, 0.25, 0.7), huSoil(), { p: [HU_FIELD[0], 0.1, z] }));
    for (let i = 0; i < nPer; i++) { const k = rw * nPer + i, x = HU_FIELD[0] - 16 + i * 1.28 + (r() - 0.5) * 0.3; bush.put(k, x, 0.32, z, 0.17, 0.12, 0.17); poms.put(k, x, 0.5, z, 0.16 + r() * 0.04); }
  }
  poms.done(); bush.done(); st.add(poms); st.add(bush);
  // greenhouse: ribs, clear panels, two rows of small plants, the freshener
  const [gx] = HU_HOUSE, ribM = p3Std('#f4f6fa', 0.4, 0.2);
  for (let i = 0; i <= 6; i++) st.add(p3Mesh(new THREE.TorusGeometry(2.4, 0.04, 8, 32, Math.PI), ribM, { p: [gx, 0, -4 + i * 1.33] }));
  const panel = new THREE.CylinderGeometry(2.4, 2.4, 8, 32, 1, true, -Math.PI / 2, Math.PI); panel.rotateX(Math.PI / 2);
  st.add(p3Mesh(panel, new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.18, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }), { p: [gx, 0, 0], shadow: false }));
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const t = st.add(huTomato(20 + i, 1.1)); t.position.set(gx + sx * 1.1, 0, -3.3 + i * 1.3); t.scale.setScalar(0.8); t.rotation.y = i * 1.3; }
  HU.fresh = st.add(huFreshener()); HU.fresh.position.set(gx, 2.35, 0.6);
  return st;
};
// every frame: put everything back to its rest state; then each shot changes what it needs
const huRest = (t: number) => {
  const st = HU.st;
  st.scene.background.set(HU_SKY);
  HU.tomato.pose(1, 1, 0); HU.marigold.pose(t, 1, 0); HU.marigold2.pose(t, 1, 0); HU.basil.pose(t, 1, 0); HU.cutMarigold.pose(t, 1, 0);
  HU.flies.pose({ clock: t, count: 0, c: [0, 1, 0] });
  HU.aromaO.pose(t, [0, 0, 0], 1e9, 0); HU.aromaG.pose(t, [0, 0, 0], 1e9, 0); HU.worms.pose(t, HU_CUT, 0, 0);
  for (const k of ['q', 'cross', 'orange']) HU[k].visible = false;
  HU.sun.visible = false; HU.rootM.emissiveIntensity = 0; HU.fresh.pose(0, 0);
  HU.crateA.pose(0.5); HU.crateB.pose(0.5); HU.scale.pose(0);
  HU.clouds.forEach((c: THREE.Object3D, i: number) => { c.position.x = (i ? 7 : -6) + Math.sin(t * 0.2 + i) * 0.8; });
};
// pops an effect at p with a spring from time t0 (and hides it before)
const huPop = (o: THREE.Object3D, t: number, t0: number, p: Vec3, s = 1) => { const k = p3Spring(t, t0, 200, 14); o.visible = k > 0.001; o.position.set(...p); o.scale.setScalar(Math.max(0.001, k * s)); };
// a key's time inside a scene (or a fallback)
const huK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
// the time warp of a slowdown: runs at 1 until t0, then at `slow`
const huClock = (t: number, t0: number, slow = 0.3) => (t < t0 ? t : t0 + (t - t0) * slow);

// ---- world test shots
const HU_TESTS = [
  // plants pop up one by one, the tomatoes ripen, everyone glows
  { id: 'test-plants', fn(t: number, u: number, s: Scene) {
    HU.st.look([3.6, 1.9, 4.8], [0, 0.7, 0]);
    const gl = t > s.t0 + 3.4 ? 0.5 + 0.5 * Math.sin((t - s.t0) * 6) : 0;
    HU.marigold.pose(t, p3Spring(t, s.t0 + 0.2), gl); HU.marigold2.pose(t, p3Spring(t, s.t0 + 0.3)); HU.tomato.pose(p3Spring(t, s.t0 + 0.6), p3Ramp(t, s.t0 + 1.6, s.t0 + 3), gl); HU.basil.pose(t, p3Spring(t, s.t0 + 1.0), gl);
  } },
  { id: 'test-closeups', fn(t: number, u: number) {
    if (u < 0.34) HU.st.look([-0.55, 0.85, 1.5], [-1.15, 0.62, 0.05], 34);
    else if (u < 0.67) HU.st.look([1.6, 0.85, 1.3], [1.15, 0.5, 0.05], 34);
    else HU.st.look([0.9, 1.3, 1.9], [0.05, 0.85, 0], 36);
  } },
  // flies: normal, slowed, pushed away, confused
  { id: 'test-flies', fn(t: number, u: number, s: Scene) {
    HU.st.look([0.4, 1.4, 3.0], [0, 1.0, 0], 38);
    const k = s.t0 + 1.5, push = p3Ramp(t, s.t0 + 3, s.t0 + 3.6);
    HU.flies.pose({ clock: huClock(t, k), count: 24, c: [0, 1.0, 0], r: 0.7, push: [-2.5 * push, 0.6 * push, 0], zig: t > s.t0 + 4.5 ? 1 : 0 });
  } },
  // limonene from the marigold, the orange pops, the question mark and the cross
  { id: 'test-effects', fn(t: number, u: number, s: Scene) {
    HU.st.look([-0.4, 1.0, 2.2], [-1.0, 0.8, 0], 36);
    HU.marigold.pose(t, 1, 0.5 + 0.5 * Math.sin(t * 4)); HU.aromaO.pose(t, [-1.15, 0.7, 0.05], s.t0, 1);
    huPop(HU.orange, t, s.t0 + 1, [-0.75, 1.05, 0.4]); HU.orange.rotation.set(0.6, t * 0.6, 0);
    huPop(HU.q, t, s.t0 + 2, [-1.3, 1.3, 0.2], 0.8); HU.q.rotation.y = Math.sin(t * 2) * 0.4;
    huPop(HU.cross, t, s.t0 + 3, [-0.9, 0.85, 0.4], 0.4);
  } },
  // a ring of mixed aromas around the tomato
  { id: 'test-shield', fn(t: number, u: number, s: Scene) {
    HU.st.look([2.6, 1.6, 3.6], [0, 0.85, 0], 40);
    HU.aromaO.pose(t, [0, 0.4, 0], s.t0, 1, { wide: 0.75, rise: 1.6, speed: 0.25 }); HU.aromaG.pose(t, [0, 0.4, 0], s.t0 + 0.3, 1, { wide: 0.6, rise: 1.6, speed: 0.3 });
    HU.flies.pose({ clock: t, count: 14, c: [0, 1.2, 0], r: 1.6, zig: 1 });
  } },
  // underground: worms advance, marigold roots glow, half the worms go
  { id: 'test-cutaway', fn(t: number, u: number, s: Scene) {
    HU.st.look([HU_CUT[0], 2.0, 6.4], [HU_CUT[0], 2.0, 0], 40);
    HU.worms.pose(t, HU_CUT, p3Ramp(t, s.t0 + 0.3, s.t0 + 1.2) * 7 - p3Ramp(t, s.t0 + 3, s.t0 + 3.5) * 4, p3Ramp(t, s.t0, s.t0 + 4) * 1.2);
    HU.rootM.emissiveIntensity = t > s.t0 + 2.6 ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
  } },
  { id: 'test-harvest', fn(t: number, u: number, s: Scene) {
    if (u < 0.5) { HU.st.look([HU_HARVEST[0], 2.8, 5.8], [HU_HARVEST[0], 0.3, 0], 40); HU.crateA.pose(0.5); HU.crateB.pose(p3Ramp(t, s.t0 + 0.5, s.t0 + 2) * 0.75 + 0.25 + 0.0); }
    else { HU.st.look([HU_HARVEST[0] + 8.2, 1.2, 4.4], [HU_HARVEST[0] + 8, 0.85, 0], 40); HU.scale.pose(0.3 * Math.exp(-(t - s.t0 - 2.5) * 1.5) * Math.cos((t - s.t0 - 2.5) * 6)); }
  } },
  { id: 'test-field', fn(t: number, u: number) { HU.st.look([HU_FIELD[0] - 6 + u * 3, 1.6, 5], [HU_FIELD[0] - 3 + u * 3, 0.6, -1], 40); } },
  { id: 'test-greenhouse', fn(t: number, u: number, s: Scene) {
    HU.st.look([HU_HOUSE[0] + 0.6, 1.4, 4.6], [HU_HOUSE[0], 1.5, 0.4], 42);
    HU.fresh.pose(p3Spring(t, s.t0 + 0.5), Math.sin((t - s.t0) * 2.2) * 0.25);
    HU.aromaO.pose(t, [HU_HOUSE[0], 1.6, 0.6], s.t0 + 1, 1, { spread: 0.5, rise: 0.8 });
    HU.flies.pose({ clock: t, count: 16, c: [HU_HOUSE[0], 1.4, 1.2], r: 1.0, push: [0, 0.2, 4 * p3Ramp(t, s.t0 + 2, s.t0 + 4)] });
  } },
  { id: 'test-days', fn(t: number, u: number) {
    HU.st.look([3.5, 1.8, 6], [0, 2.2, -2], 46);
    const day = (t * 0.8) % 1, a = Math.PI * day, low = Math.sin(a);
    HU.sun.visible = true; HU.sun.position.set(-12 * Math.cos(a), 1 + 13 * low, -30);
    HU.st.scene.background.lerpColors(new THREE.Color('#e9a46a'), new THREE.Color(HU_SKY), p3Clamp(low * 1.6));
  } },
];
p3Shots(HU_TESTS, huInit, (t, u, shot, s) => { huRest(t); shot.fn(t, u, s); });
