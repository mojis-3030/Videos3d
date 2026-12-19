// World of "Jadav Payeng, el hombre que creó un bosque" (3D). Every name starts with "ja".
// One big set: the sandbar by the Brahmaputra river (origin). The forest grows over it with a single value JA.G (0 = bare sand in 1979,
// 1 = the Molai forest): trees, bamboo, grass and the ground colour all follow it. Small sets far away: the hands close-up table is the same sand.
// Cast: Jadav at three ages (teen in 1979, the planter, the grown man with his scarf), forestry workers, animals (elephants, deer, a rhino,
// birds, butterflies), dead snakes on the sand (still, not graphic).
const JA: any = {};
const jaFr = (x: number) => x - Math.floor(x);
const jaMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const JA_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const jaHex = (c: string) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ');
const jaGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const jaShadow = (g: THREE.Object3D, cast = true, rec = true) => { g.traverse((c: any) => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = rec; } }); return g; };
const jaCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'ja-cloth-' + key, { bump: 0.0015, color: `
  vec3 q = mod(p3World, 8.0) * 40.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; diffuseColor.rgb = vec3(${jaHex(c)}) * (0.93 + 0.1 * w); p3Ht = w * 0.3;` });
const jaSoftT: Record<string, THREE.Texture> = {};
const jaSoft = (rgb: string, core = 1) => jaSoftT[rgb + core] = jaSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
JA.G = { value: 0 };   // how grown the forest is (0..1)
JA.wind = { value: 1 };
// the ground: hot pale sand that turns into dark soil, grass and leaf litter as the forest grows (more near the centre first)
const jaGroundM = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'ja-ground', { bump: 0.05, uniforms: { uG: JA.G }, color: `
  vec2 p = mod(p3World.xz, 128.0); float n = p3F(p * 0.12), d = p3N(p * 5.0), rip = sin(p.x * 1.4 + p.y * 0.5 + n * 5.0) * 0.5 + 0.5;
  float dist = length(p3World.xz - vec2(0.0, -20.0)); float grow = smoothstep(0.0, 0.25, uG * 1.4 - dist / 140.0 - n * 0.25);
  vec3 sand = mix(vec3(0.74, 0.6, 0.4), vec3(0.84, 0.72, 0.52), n * 0.6 + rip * 0.4);
  vec3 green = mix(vec3(0.16, 0.3, 0.08), vec3(0.32, 0.46, 0.14), p3N(p * 1.7) * 0.7 + d * 0.3); vec3 soil = vec3(0.3, 0.22, 0.14);
  vec3 c = mix(sand, mix(soil, green, smoothstep(0.3, 0.7, p3N(p * 0.6 + 3.0) + grow * 0.4)), grow); diffuseColor.rgb = c * (0.9 + 0.15 * d); p3Ht = mix(rip * 0.6 + d * 0.3, d, grow);` });
// leaves sway in the wind (vertex)
const jaLeafM = (c: string, key: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), 'ja-leaf-' + key, { bump: 0.04, uniforms: { uT: P3_T, uW: JA.wind },
  vertex: 'transformed.x += sin(uT * 1.6 + p3World.x * 0.35 + p3World.z * 0.2) * 0.06 * uW * max(position.y + 1.0, 0.0); transformed.z += cos(uT * 1.3 + p3World.z * 0.3) * 0.04 * uW * max(position.y + 1.0, 0.0);',
  color: `vec3 q = mod(p3World, 32.0); float n = p3N(q.xy * 6.0 + q.z * 3.0), v = p3V(q.xz * 3.0 + q.y).x; diffuseColor.rgb = vec3(${jaHex(c)}) * (0.75 + 0.4 * n) * (0.85 + 0.3 * smoothstep(0.0, 0.4, v)); p3Ht = n + v;` });
const jaBark = () => JA.barkM = JA.barkM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'ja-bark', { bump: 0.04, color: 'vec3 q = mod(p3World, 32.0); float n = p3N(vec2(atan(p3Pos.x, p3Pos.z) * 6.0, q.y * 14.0)); diffuseColor.rgb = vec3(0.32, 0.24, 0.17) * (0.7 + 0.5 * n); p3Ht = n;' });

// ---- people
type JaPose = { walk?: number; sit?: number; kneel?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number; smile?: number; worry?: number; open?: number; lids?: number };
const jaPerson = (o: { top: string; pants: string; skin: string; hairC: string; mustache?: boolean; scarf?: boolean; grey?: number; slim?: number; hat?: string; sandals?: boolean }) => {
  const skin = p3Std(o.skin, 0.55), top = jaCloth(o.top), pants = jaCloth(o.pants), foot = p3Std(o.sandals ? '#6a4a2a' : '#3a2a1e', 0.6);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ'; const sl = o.slim || 1;
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    hip.add(p3Mesh(new THREE.CylinderGeometry(0.085 * sl, 0.068 * sl, 0.47, 14), pants, { p: [0, -0.22, 0] })); knee.add(p3Mesh(new THREE.CylinderGeometry(0.066 * sl, 0.056 * sl, 0.3, 14), pants, { p: [0, -0.15, 0] }), p3Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.16, 12), skin, { p: [0, -0.36, 0] }),
      p3Mesh(p3Box(0.1, 0.05, 0.25), foot, { p: [0, -0.455, 0.05] }), p3Mesh(p3Box(0.08, 0.03, 0.2), skin, { p: [0, -0.42, 0.06] })); hip.add(knee); body.add(hip); return { hip, knee }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x, 1.46, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sh.add(p3Mesh(new THREE.CylinderGeometry(0.064 * sl, 0.055 * sl, 0.33, 12), top, { p: [0, -0.15, 0] })); el.add(p3Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 12), skin, { p: [0, -0.14, 0] }),
      p3Mesh(p3Ball(0.052, 12, 10), skin, { p: [0, -0.31, 0], s: [0.85, 1.2, 0.7] })); const hand = new THREE.Group(); hand.position.y = -0.33; el.add(hand); sh.add(el); body.add(sh); return { sh, el, hand }; };
  const L = mkLeg(-0.1), R = mkLeg(0.1), AL = mkArm(-0.24 * sl - 0.01), AR = mkArm(0.24 * sl + 0.01);
  body.add(p3Mesh(new THREE.CylinderGeometry(0.21 * sl, 0.19 * sl, 0.66, 22), top, { p: [0, 1.17, 0], s: [1, 1, 0.68] }), p3Mesh(p3Ball(0.21 * sl, 20, 10), top, { p: [0, 1.46, 0], s: [1.06, 0.45, 0.72] }));
  if (o.scarf) { const sc = p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9 }), 'ja-gamosa', { color: 'float b = smoothstep(0.02, 0.0, abs(fract(p3Uv.x * 2.0) - 0.08)); diffuseColor.rgb = mix(vec3(0.96, 0.94, 0.9), vec3(0.75, 0.12, 0.1), b);' });
    body.add(p3Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 24), sc, { p: [0, 1.53, 0.01], r: [Math.PI / 2 + 0.2, 0, 0] }), p3Mesh(p3Box(0.09, 0.38, 0.02), sc, { p: [0.07, 1.33, 0.16], r: [0.1, 0, 0.08] })); }
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck); const head = new THREE.Group(); head.position.y = 0.17; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.122, 26, 20), skin, { s: [0.9, 1.06, 0.96] }));
  const hairM = p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.85 }), 'ja-hair-' + o.hairC + (o.grey || 0), { bump: 0.01, color: `float st = p3N(vec2(p3Pos.x * 160.0, p3Pos.y * 30.0 + p3Pos.z * 160.0)), g = step(1.0 - ${(o.grey || 0).toFixed(2)}, p3N(p3Pos.xz * 90.0 + p3Pos.y * 50.0)); diffuseColor.rgb = mix(vec3(${jaHex(o.hairC)}), vec3(0.75, 0.74, 0.72), g) * (0.75 + 0.4 * st); p3Ht = st;` });
  if (o.hat) head.add(p3Mesh(new THREE.ConeGeometry(0.3, 0.14, 24), jaCloth(o.hat, 'hat'), { p: [0, 0.16, 0] })); else head.add(p3Mesh(new THREE.SphereGeometry(0.128, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), hairM, { p: [0, 0.02, -0.012], s: [0.96, 1.04, 1.0] }));
  if (o.mustache) head.add(p3Mesh(p3Ball(0.032, 10, 6), hairM, { p: [0, -0.038, 0.112], s: [1.7, 0.42, 0.6] }));
  const eye = p3Std('#2a1a10', 0.25), white = p3Std('#f6f3ee', 0.35), shine = jaGlow('#ffffff', 1.2), lids: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.043, 0.022, 0.098); g.add(p3Mesh(p3Ball(0.023, 14, 10), white, { s: [1, 1.05, 0.7] }), p3Mesh(p3Ball(0.0135, 12, 8), eye, { p: [0, -0.002, 0.014] }), p3Mesh(p3Ball(0.0045, 6, 4), shine, { p: [0.005, 0.005, 0.026] })); head.add(g);
    const lid = p3Mesh(new THREE.SphereGeometry(0.026, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), skin, { p: [sd * 0.043, 0.022, 0.098], s: [1, 1.1, 0.78] }); head.add(lid); lids.push(lid); }
  const brows = [-1, 1].map((sd) => p3Mesh(p3Box(0.048, 0.012, 0.012), hairM, { p: [sd * 0.044, 0.06, 0.108] })); head.add(...brows);
  head.add(p3Mesh(p3Ball(0.023, 10, 8), skin, { p: [0, -0.012, 0.118], s: [0.95, 1, 1.1] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [-0.11, 0.005, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [0.11, 0.005, 0], s: [0.5, 1, 0.8] }));
  const lip = p3Std('#6a2a24', 0.6), mouth = new THREE.Group(); mouth.position.set(0, -0.064, 0.104); head.add(mouth); const arc = p3Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 16, Math.PI), lip, {}); mouth.add(arc); const hole = p3Mesh(p3Ball(0.026, 12, 8), p3Std('#3a0f0c', 0.7), { s: [1, 0.2, 0.4] }); mouth.add(hole);
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, pose(p: JaPose = {}) {
    const t = p.t || 0, walk = p.walk || 0, ph = t * 6.2, a = Math.sin(ph) * 0.45 * walk;
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * 0.7 * walk; R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * 0.7 * walk;
    body.position.y = walk * 0.03 * Math.abs(Math.sin(ph)); body.rotation.x = p.lean || 0; body.scale.set(1, 1 + Math.sin(t * 1.7) * 0.012, 1);
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    const kn = p.kneel || 0; if (kn) { L.hip.rotation.x = -1.6 * kn; L.knee.rotation.x = 1.9 * kn; R.hip.rotation.x = 0.1 * kn; R.knee.rotation.x = 1.75 * kn; body.position.y = -0.5 * kn; body.rotation.x = (p.lean || 0) + 0.25 * kn; }
    const ar = p.aR || [0, 0, 0], al = p.aL || [0, 0, 0];
    AR.sh.rotation.set(-a * 0.8 - ar[0], 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - walk * 0.25, 0, 0); AL.sh.rotation.set(a * 0.8 - al[0], 0, -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - walk * 0.25, 0, 0);
    const hd = p.head || [0, 0, 0]; neck.rotation.set(hd[0], hd[1], hd[2] || 0);
    const sm = p.smile || 0, wo = p.worry || 0, op = p.open || 0; arc.rotation.z = sm >= wo ? Math.PI : 0; const cv = Math.max(sm, wo); arc.scale.set(0.8 + cv * 0.4 - op * 0.3, 0.12 + cv * 0.75, 1); arc.position.y = sm >= wo ? 0.012 * (0.3 + sm) : -0.012 * wo; arc.visible = op < 0.6;
    hole.visible = op > 0.05; hole.scale.set(0.9 + op * 0.2, 0.2 + op * 1.1, 0.4); brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (wo * 0.45 - sm * 0.1); b.position.y = 0.06 + sm * 0.006 + wo * 0.004; });
    const blink = Math.max(0, 1 - Math.abs(jaFr(t * 0.27 + root.id * 0.17) - 0.5) * 40), lk = p3Clamp(Math.max(p.lids || 0, blink)); lids.forEach((l) => (l.rotation.x = p3Lerp(-1.35, 0.05, lk)));
  } });
};

// ---- plants: an instanced forest. Each tree has a place, a size and a threshold: it grows when JA.G passes its threshold (closer to the start point first)
const JA_TREES = 520, JA_BAMBOO = 160, JA_BUSH = 360;
const jaPlace = (i: number, n: number, R: number, seed: number) => { const a = jaFr(i * 0.618034 + seed) * Math.PI * 2, r = Math.sqrt(jaFr(i * 0.754877 + seed * 0.3)) * R; return [Math.cos(a) * r, Math.sin(a) * r - 20] as [number, number]; };
const jaClear = (x: number, z: number) => Math.abs(x) < 2.2 && z > -14 && z < 14 ? 0 : 1;   // a clearing / path along the camera's walk (x≈0)
const jaRiver = (x: number, z: number) => z > 26;   // the river lies beyond z 26
const jaForestBuild = (scene: THREE.Scene) => {
  const trunkG = new THREE.CylinderGeometry(0.12, 0.22, 1, 8); trunkG.translate(0, 0.5, 0);
  const crownG = new THREE.IcosahedronGeometry(1, 2); const cp = crownG.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), n = 1 + (p3Noise3(x * 2.1, y * 2.1, z * 2.1) - 0.5) * 0.5; cp.setXYZ(i, x * n, y * n * 0.8, z * n); } crownG.computeVertexNormals();
  JA.trunks = p3Swarm(JA_TREES, trunkG, jaBark(), true); JA.crowns = [p3Swarm(JA_TREES, crownG, jaLeafM('#3a6a22', 'c1'), true), p3Swarm(JA_TREES, crownG, jaLeafM('#4f8a2a', 'c2'), true), p3Swarm(JA_TREES, crownG, jaLeafM('#2c5a1e', 'c3'), true)];
  scene.add(JA.trunks, ...JA.crowns);
  JA.treeD = Array.from({ length: JA_TREES }, (_, i) => { let [x, z] = jaPlace(i, JA_TREES, 150, 0.1); if (!jaClear(x, z) || jaRiver(x, z)) { x += 6 * Math.sign(x || 1); z = Math.min(z, 20); } const d = Math.hypot(x, z + 20);
    return { x, z, h: 7 + jaFr(i * 0.37) * 9, w: 2.4 + jaFr(i * 0.61) * 2.2, th: d / 150 * 0.75 + jaFr(i * 0.91) * 0.2, ry: jaFr(i * 0.13) * 6 }; });
  const bambooG = new THREE.CylinderGeometry(0.04, 0.05, 1, 6); bambooG.translate(0, 0.5, 0); JA.bamboo = p3Swarm(JA_BAMBOO * 6, bambooG, jaLeafM('#7a9a3a', 'bam'), true); scene.add(JA.bamboo);
  JA.bambooD = Array.from({ length: JA_BAMBOO }, (_, i) => { const [x, z] = jaPlace(i, JA_BAMBOO, 60, 0.7); const d = Math.hypot(x, z + 20); return { x: jaClear(x, z) ? x : x + 4, z: Math.min(z, 22), th: d / 60 * 0.4 + jaFr(i * 0.3) * 0.1 }; });
  const bushG = new THREE.IcosahedronGeometry(1, 1); JA.bush = p3Swarm(JA_BUSH, bushG, jaLeafM('#4a7a26', 'bush'), true); scene.add(JA.bush);
  JA.bushD = Array.from({ length: JA_BUSH }, (_, i) => { const [x, z] = jaPlace(i, JA_BUSH, 140, 0.4); const d = Math.hypot(x, z + 20); return { x: jaClear(x, z) ? x : x + 3, z: Math.min(z, 23), th: d / 140 * 0.7 + jaFr(i * 0.77) * 0.2, s: 0.4 + jaFr(i * 0.29) * 0.9 }; });
};
// lay the forest out for the current growth g (0..1); grow = how a single plant follows the growth after its threshold
const jaGrow = (g: number, t: number) => { JA.G.value = g;
  const T = JA.trunks; JA.treeD.forEach((d: any, i: number) => { const k = p3Smooth(p3Clamp((g - d.th) / 0.22)); if (k <= 0.001) { T.hide(i); JA.crowns.forEach((c: any) => c.hide(i)); return; }
    const h = d.h * k, w = d.w * (0.3 + 0.7 * k); T.put(i, d.x, 0, d.z, 0.5 + k * 0.8, h * 0.62, 0.5 + k * 0.8, 0, d.ry, 0);
    JA.crowns.forEach((c: any, j: number) => { const a = d.ry + j * 2.1, r = w * 0.35; c.put(i, d.x + Math.cos(a) * r * (j ? 1 : 0), h * (0.72 + j * 0.08), d.z + Math.sin(a) * r * (j ? 1 : 0), w * (j ? 0.7 : 0.9), w * (j ? 0.6 : 0.75), w * (j ? 0.7 : 0.9), 0, a, 0); }); });
  T.done(); JA.crowns.forEach((c: any) => c.done());
  JA.bambooD.forEach((d: any, i: number) => { const k = p3Smooth(p3Clamp((g - d.th) / 0.15)); for (let j = 0; j < 6; j++) { const n = i * 6 + j; if (k <= 0.001) { JA.bamboo.hide(n); continue; } const a = j * 1.05 + i, h = (3 + jaFr(n * 0.3) * 4) * k;
    JA.bamboo.put(n, d.x + Math.cos(a) * 0.25, 0, d.z + Math.sin(a) * 0.25, 1.4, h, 1.4, Math.cos(a) * 0.08 + Math.sin(t * 1.2 + n) * 0.03, 0, Math.sin(a) * 0.08); } }); JA.bamboo.done();
  JA.bushD.forEach((d: any, i: number) => { const k = p3Smooth(p3Clamp((g - d.th) / 0.2)); if (k <= 0.001) { JA.bush.hide(i); return; } JA.bush.put(i, d.x, d.s * 0.3 * k, d.z, d.s * k * 1.3, d.s * k * 0.8, d.s * k * 1.3); }); JA.bush.done(); };

// ---- animals (stylized, natural motion)
const jaGrey = (c: string, key: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9 }), 'ja-skin-' + key, { bump: 0.02, color: `vec3 q = mod(p3World, 16.0); float w = p3N(q.xy * 30.0 + q.z * 20.0) * 0.5 + p3N(q.xz * 8.0) * 0.5; diffuseColor.rgb = vec3(${jaHex(c)}) * (0.85 + 0.22 * w); p3Ht = w;` });
const jaEyes = (g: THREE.Object3D, x: number, y: number, z: number, r = 0.03) => { for (const sd of [-1, 1]) g.add(p3Mesh(p3Ball(r, 10, 8), p3Std('#120c08', 0.15, 0.2), { p: [sd * x, y, z] }), p3Mesh(p3Ball(r * 0.3, 6, 4), jaGlow('#fff', 1.2), { p: [sd * x + r * 0.3, y + r * 0.35, z + r * 0.8] })); };
const jaQuad = (o: { body: Vec3; legH: number; legR: number; mat: THREE.Material; headG: THREE.Object3D; neck: Vec3; headAt: Vec3 }) => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.position.y = o.legH; body.add(p3Mesh(p3Ball(1, 20, 14), o.mat, { s: o.body }));
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const l = new THREE.Group(); l.position.set(sx * o.body[0] * 0.55, 0, sz * o.body[2] * 0.6); l.add(p3Mesh(new THREE.CylinderGeometry(o.legR, o.legR * 0.85, o.legH + 0.1, 10), o.mat, { p: [0, -(o.legH + 0.1) / 2, 0] })); body.add(l); return l; });
  const neck = new THREE.Group(); neck.position.set(...o.neck); body.add(neck); o.headG.position.set(...o.headAt); neck.add(o.headG);
  const tail = new THREE.Group(); tail.position.set(0, o.body[1] * 0.3, -o.body[2]); tail.add(p3Mesh(new THREE.CylinderGeometry(0.02, 0.01, 0.4, 6), o.mat, { p: [0, -0.2, 0] })); body.add(tail);
  jaShadow(root);
  return Object.assign(root, { neck, head: o.headG, legs, tail, pose(p: { walk?: number; t?: number; graze?: number; head?: number[]; drink?: number } = {}) { const t = p.t || 0, w = p.walk || 0, ph = t * 4.2;
    legs.forEach((l, i) => (l.rotation.x = Math.sin(ph + [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5][i]) * 0.35 * w)); body.position.y = o.legH + Math.abs(Math.sin(ph)) * 0.03 * w; body.rotation.z = Math.sin(ph) * 0.02 * w;
    const hd = p.head || [0, 0, 0]; neck.rotation.set(hd[0] + (p.graze || 0) * (0.9 + Math.sin(t * 2) * 0.05) + (p.drink || 0) * 1.0, hd[1], hd[2] || 0); tail.rotation.set(0.3, 0, Math.sin(t * 3) * 0.4); } }); };
const jaElephant = () => { const m = jaGrey('#8a8580', 'el'), head = new THREE.Group(); head.add(p3Mesh(p3Ball(0.75, 18, 14), m, { s: [0.9, 1, 0.9] }));
  const trunk: THREE.Group[] = []; let par: THREE.Object3D = head; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(0, i ? -0.28 : -0.35, i ? 0.02 : 0.55); g.add(p3Mesh(new THREE.CylinderGeometry(0.17 - i * 0.02, 0.15 - i * 0.02, 0.3, 10), m, { p: [0, -0.14, 0] })); par.add(g); trunk.push(g); par = g; }
  const ears = [-1, 1].map((sd) => { const e = new THREE.Group(); e.position.set(sd * 0.55, 0.1, -0.1); e.add(p3Mesh(p3Ball(0.6, 14, 10), m, { p: [sd * 0.35, -0.1, 0], s: [0.9, 1.1, 0.12] })); head.add(e); return e; });
  for (const sd of [-1, 1]) head.add(p3Mesh(p3Cone(0.05, 0.6, 8), p3Std('#f0e8d8', 0.4), { p: [sd * 0.25, -0.45, 0.55], r: [2.2, 0, -sd * 0.2] }));
  jaEyes(head, 0.42, 0.15, 0.48, 0.05);
  const q = jaQuad({ body: [1.15, 1.2, 1.9], legH: 1.4, legR: 0.3, mat: m, headG: head, neck: [0, 0.4, 1.7], headAt: [0, 0.1, 0.4] });
  return Object.assign(q, { trunk, ears, poseE(p: { walk?: number; t?: number; drink?: number; head?: number[] } = {}) { q.pose(p); const t = p.t || 0;
    trunk.forEach((g, i) => (g.rotation.x = -0.12 * Math.sin(t * 1.4 + i * 0.5) - (p.drink || 0) * (i < 3 ? -0.15 : 0.35) + 0.08)); ears.forEach((e, i) => (e.rotation.y = (i ? -1 : 1) * (0.3 + Math.sin(t * 2.2 + i) * 0.25))); } }); };
const jaDeer = () => { const m = jaGrey('#a8683a', 'deer'), head = new THREE.Group(); head.add(p3Mesh(p3Ball(0.14, 14, 10), m, { s: [0.8, 0.85, 1.2] }), p3Mesh(p3Ball(0.07, 10, 8), m, { p: [0, -0.05, 0.16], s: [0.8, 0.7, 1.2] }), p3Mesh(p3Ball(0.025, 8, 6), p3Std('#111', 0.3), { p: [0, -0.04, 0.24] }));
  for (const sd of [-1, 1]) { head.add(p3Mesh(p3Ball(0.06, 8, 6), m, { p: [sd * 0.12, 0.1, -0.02], s: [0.5, 1.2, 0.3], r: [0, 0, sd * 0.6] })); const ant = new THREE.Group(); ant.position.set(sd * 0.06, 0.12, 0); ant.add(p3Rod([0, 0, 0], [sd * 0.12, 0.35, -0.05], 0.012, p3Std('#d8c8a8', 0.6)), p3Rod([sd * 0.06, 0.18, -0.02], [sd * 0.18, 0.26, 0.06], 0.009, p3Std('#d8c8a8', 0.6)), p3Rod([sd * 0.1, 0.3, -0.04], [sd * 0.2, 0.42, 0.0], 0.008, p3Std('#d8c8a8', 0.6))); head.add(ant); }
  jaEyes(head, 0.08, 0.04, 0.09, 0.022); const nk = p3Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.5, 10), m, { p: [0, 0.2, 0], r: [0.35, 0, 0] });
  const q = jaQuad({ body: [0.25, 0.28, 0.55], legH: 0.75, legR: 0.045, mat: m, headG: head, neck: [0, 0.18, 0.48], headAt: [0, 0.42, 0.12] }); q.neck.add(nk); for (let i = 0; i < 9; i++) q.add(p3Mesh(p3Ball(0.025, 6, 4), p3Std('#f0e8d8', 0.7), { p: [(jaFr(i * 0.61) - 0.5) * 0.3, 0.75 + 0.22 + jaFr(i * 0.3) * 0.04, (jaFr(i * 0.37) - 0.5) * 0.7] })); return q; };
const jaRhino = () => { const m = jaGrey('#7a7470', 'rhino'), head = new THREE.Group(); head.add(p3Mesh(p3Ball(0.45, 16, 12), m, { s: [0.75, 0.7, 1.3] }), p3Mesh(p3Cone(0.13, 0.5, 10), p3Std('#bcb4a4', 0.5), { p: [0, 0.2, 0.5], r: [0.4, 0, 0] }), p3Mesh(p3Cone(0.07, 0.22, 8), p3Std('#bcb4a4', 0.5), { p: [0, 0.22, 0.2], r: [0.2, 0, 0] }));
  for (const sd of [-1, 1]) head.add(p3Mesh(p3Ball(0.08, 8, 6), m, { p: [sd * 0.2, 0.3, -0.25], s: [0.5, 1, 0.5] })); jaEyes(head, 0.26, 0.08, 0.2, 0.025);
  return jaQuad({ body: [0.85, 0.8, 1.5], legH: 0.6, legR: 0.18, mat: m, headG: head, neck: [0, 0.0, 1.35], headAt: [0, -0.1, 0.4] }); };
const jaSnake = (seed: number) => { const pts: number[][] = []; for (let i = 0; i < 16; i++) { const u = i / 15; pts.push([(u - 0.5) * 1.6, 0.03, Math.sin(u * 7 + seed) * 0.18 + Math.sin(u * 2 + seed * 2) * 0.1]); }
  const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.55 }), 'ja-snake', { bump: 0.02, color: 'float sc = p3V(p3Uv * vec2(80.0, 6.0)).x; float band = step(0.5, fract(p3Uv.x * 14.0)); diffuseColor.rgb = mix(vec3(0.36, 0.38, 0.22), vec3(0.5, 0.46, 0.28), band) * (0.75 + 0.4 * sc); p3Ht = sc;' });
  const g = p3Group(p3Tube(pts, 0.035, m, 48)); g.add(p3Mesh(p3Ball(0.05, 10, 8), m, { p: [pts[15][0] + 0.03, 0.04, pts[15][2]], s: [1.4, 0.7, 1] })); return jaShadow(g); };
const jaBird = () => { const g = new THREE.Group(), m = p3Std('#e8e4dc', 0.7); g.add(p3Mesh(p3Ball(0.08, 10, 8), m, { s: [0.7, 0.7, 1.6] }), p3Mesh(p3Cone(0.02, 0.06, 6), p3Std('#e8a02a', 0.5), { p: [0, 0, 0.15], r: [Math.PI / 2, 0, 0] }));
  const wings = [-1, 1].map((sd) => { const w = new THREE.Group(); w.add(p3Mesh(p3Box(0.36, 0.01, 0.12), m, { p: [sd * 0.18, 0, 0] })); g.add(w); return w; }); return Object.assign(g, { wings }); };
const jaButterfly = (c: string) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.15 });
  const wings = [-1, 1].map((sd) => { const w = new THREE.Group(); w.add(p3Mesh(new THREE.CircleGeometry(0.05, 10), m, { p: [sd * 0.045, 0, 0.01], s: [1, 1.2, 1], r: [-Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(0.035, 10), m, { p: [sd * 0.035, 0, -0.04], r: [-Math.PI / 2, 0, 0] })); g.add(w); return w; });
  g.add(p3Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 6), p3Std('#222', 0.6), { r: [Math.PI / 2, 0, 0] })); return Object.assign(g, { wings }); };
// a bamboo sprout in hand (the first ones) and the watering pot
const jaSprout = () => { const g = new THREE.Group(), st = jaLeafM('#7aa83a', 'sprout'); g.add(p3Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.35, 8), st, { p: [0, 0.175, 0] }));
  for (let i = 0; i < 4; i++) g.add(p3Mesh(p3Ball(0.05, 8, 6), jaLeafM('#5a9a2a', 'sproutL'), { p: [Math.cos(i * 1.7) * 0.05, 0.24 + i * 0.03, Math.sin(i * 1.7) * 0.05], s: [0.3, 0.06, 1.2], r: [0.3, i * 1.7, 0.4] })); g.add(p3Mesh(p3Ball(0.06, 10, 8), p3Std('#5a3a22', 0.9), { s: [1, 0.7, 1] })); return jaShadow(g); };

// ---- the set
const JA_HERE: Vec3 = [0, 0, 0];   // the first planting spot (centre of the growth)
const jaInit = (w: World) => {
  if (JA.st) return JA.st;
  const st = JA.st = p3Stage(w, { finish: { sat: 1.18, curve: 0.42, vignette: 0.7, grain: 0.012 }, far: 2500 }), scene = st.scene;
  scene.background = null; scene.environmentIntensity = 0.35; scene.fog = new THREE.FogExp2('#e8d8c0', 0.006); w.renderer.toneMappingExposure = 0.9;
  const gm = st.grade!.material as THREE.ShaderMaterial; Object.assign(st.grade!.uniforms, { uFoc: { value: new THREE.Vector2(0.5, 0.5) }, uFR: { value: 0.3 }, uBlur: { value: 0 }, uAsp: { value: 1920 / 1080 } });
  gm.fragmentShader = gm.fragmentShader.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uFoc; uniform float uFR, uBlur, uAsp;')
    .replace('vec3 c = texture2D(tDiffuse, vUv).rgb;', `vec2 dd = vUv - uFoc; dd.y *= uAsp; float bk = smoothstep(uFR, uFR + 0.35, length(dd)) * uBlur; vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (bk > 0.02) { vec3 acc = c; float n = 1.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt(float(i) + 0.5) / 3.6; vec2 o = vec2(cos(a), sin(a) / uAsp) * r * bk * 0.012; acc += texture2D(tDiffuse, vUv + o).rgb; n += 1.0; } c = acc / n; }`);
  gm.needsUpdate = true;
  JA.hemi = new THREE.HemisphereLight('#fff4e0', '#8a7a5a', 0.6); scene.add(JA.hemi);
  const sun = JA.sun = new THREE.DirectionalLight('#fff0d0', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 220 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  JA.key = new THREE.SpotLight('#fff2dc', 0, 30, 0.55, 0.5, 1.3); scene.add(JA.key, JA.key.target);
  JA.skyU = { uTop: { value: new THREE.Color('#3a78c8') }, uHor: { value: new THREE.Color('#f0e0c0') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2200, 32, 16), new THREE.ShaderMaterial({ uniforms: JA.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP; void main(){ float h = clamp(vP.y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.6)), 1.0); }' }));
  dome.renderOrder = -10; scene.add(dome);
  JA.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: jaSoft('255,230,180', 1), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, fog: false })); JA.sunDisc.scale.setScalar(260); scene.add(JA.sunDisc);
  JA.clouds = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: jaSoft('255,255,255', 0.9), transparent: true, depthWrite: false, opacity: 0.75, fog: false })); s.scale.set(220 + i * 20, 70, 1); scene.add(s); return s; });
  // ground (gentle dunes far away, flat in the middle) and the river beyond z 26 with sandbanks
  const gg = new THREE.PlaneGeometry(700, 700, 180, 180), gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i), d = Math.hypot(x, y); gp.setZ(i, (p3Fbm3(x * 0.02, y * 0.02, 5) - 0.45) * 3 * p3Clamp((d - 20) / 60) - (y < -26 ? Math.min(1.2, (-y - 26) * 0.2) : 0)); }
  gg.computeVertexNormals(); JA.ground = new THREE.Mesh(gg, jaGroundM()); JA.ground.rotation.x = -Math.PI / 2; JA.ground.receiveShadow = true; scene.add(JA.ground);
  JA.water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 300, 1, 1), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.06, metalness: 0.55 }), 'ja-water', { bump: 0.25, uniforms: { uT: P3_T }, color: 'vec2 p = mod(p3World.xz, 64.0); float w = p3N(p * 0.7 + vec2(uT * 0.25, uT * 0.1)) * 0.6 + p3N(p * 2.1 - vec2(uT * 0.4, 0.0)) * 0.4; diffuseColor.rgb = mix(vec3(0.24, 0.34, 0.36), vec3(0.42, 0.5, 0.48), w); p3Ht = w;' }));
  JA.water.rotation.x = -Math.PI / 2; JA.water.position.set(0, -0.6, 180); scene.add(JA.water);
  jaForestBuild(scene);
  // dead snakes on the sand near the first spot (still), and flood debris (driftwood)
  JA.snakes = Array.from({ length: 7 }, (_, i) => { const s = jaSnake(i * 1.3); s.position.set(-3 + (jaFr(i * 0.754877) - 0.2) * 8, 0, 4 + jaFr(i * 0.569) * 6); s.rotation.y = jaFr(i * 0.37) * 6; scene.add(s); return s; });
  JA.drift = Array.from({ length: 6 }, (_, i) => { const d = p3Rod([0, 0.08, 0], [1.4 + jaFr(i * 0.3), 0.08, 0.2], 0.08, jaBark()); d.position.set(-6 + i * 3, 0, 9 + jaFr(i * 0.61) * 4); d.rotation.y = i; jaShadow(d); scene.add(d); return d; });
  // heat shimmer / dust motes, light shafts in the forest, leaves falling
  JA.motes = p3Swarm(300, new THREE.PlaneGeometry(0.03, 0.03), new THREE.MeshBasicMaterial({ map: jaSoft('255,245,220', 1), transparent: true, depthWrite: false, opacity: 0.6, toneMapped: false, side: THREE.DoubleSide })); scene.add(JA.motes);
  JA.rays = Array.from({ length: 7 }, (_, i) => { const r = p3Mesh(new THREE.CylinderGeometry(0.6, 2.2, 18, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), {}); r.rotation.z = 0.5; scene.add(r); return r; });
  // the people: Jadav at three ages, two forestry workers
  JA.teen = jaPerson({ top: '#f2ece0', pants: '#6a7a8a', skin: '#8a6248', hairC: '#121010', slim: 0.86, sandals: true });
  JA.mid = jaPerson({ top: '#e8dcc4', pants: '#5a5446', skin: '#7e5a40', hairC: '#121010', mustache: true, scarf: true, sandals: true });
  JA.old = jaPerson({ top: '#eee6d6', pants: '#5a5446', skin: '#7a583e', hairC: '#1a1612', mustache: true, scarf: true, grey: 0.45, sandals: true });
  JA.workers = [jaPerson({ top: '#5a7a9a', pants: '#3a3a3a', skin: '#a0704a', hairC: '#121010', hat: '#d8c08a' }), jaPerson({ top: '#9a5a3a', pants: '#3a3a3a', skin: '#8a5a38', hairC: '#121010', hat: '#d8c08a', mustache: true })];
  scene.add(JA.teen, JA.mid, JA.old, ...JA.workers);
  // the hero tree at the first spot: from a sprout (k 0) to a giant (k 1)
  JA.hero = new THREE.Group(); JA.heroTrunk = p3Mesh(new THREE.CylinderGeometry(0.25, 0.55, 1, 12), jaBark(), { p: [0, 0.5, 0] }); JA.hero.add(JA.heroTrunk);
  JA.heroCrowns = [[0, 1, 0, 1], [1.6, 0.85, 0.6, 0.75], [-1.5, 0.8, -0.5, 0.7], [0.4, 1.12, -1.4, 0.65], [-0.6, 0.9, 1.4, 0.7]].map(([x, y, z, s], i) => { const m = p3Mesh(new THREE.IcosahedronGeometry(1, 3), jaLeafM(['#3a6a22', '#4f8a2a', '#2c5a1e'][i % 3], 'h' + (i % 3)), {}); m.userData.o = [x, y, z, s]; JA.hero.add(m); return m; });
  JA.heroSprout = jaSprout(); JA.hero.add(JA.heroSprout); jaShadow(JA.hero); scene.add(JA.hero);
  JA.heroSet = (k: number) => { const kk = p3Smooth(p3Clamp(k)); JA.heroSprout.visible = kk < 0.08; JA.heroSprout.scale.setScalar(1 + kk * 10); const h = 0.3 + kk * 13.5, w = 0.2 + kk * 4.6;
    JA.heroTrunk.visible = kk >= 0.04; JA.heroTrunk.scale.set(0.1 + kk * 0.9, h * 0.7, 0.1 + kk * 0.9); JA.heroTrunk.position.y = h * 0.35;
    JA.heroCrowns.forEach((m: any) => { const [x, y, z, s] = m.userData.o; m.visible = kk >= 0.04; m.position.set(x * w * 0.5, h * 0.62 + y * h * 0.25, z * w * 0.5); m.scale.set(w * s * 0.75, w * s * 0.6, w * s * 0.75); }); };
  JA.sprouts = Array.from({ length: 24 }, () => { const s = jaSprout(); scene.add(s); return s; }); JA.hand = jaSprout(); scene.add(JA.hand);
  JA.pot = jaShadow(p3Group(p3Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.26, 16), p3Std('#8a6a4a', 0.5, 0.5), {}), p3Rod([0.1, 0.05, 0], [0.32, 0.18, 0], 0.02, p3Std('#8a6a4a', 0.5, 0.5)), p3Rod([-0.12, 0.08, 0], [-0.04, 0.22, 0], 0.012, p3Std('#8a6a4a', 0.5, 0.5)))); scene.add(JA.pot);
  JA.drops = p3Swarm(60, p3Ball(0.012, 4, 3), new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.8 })); scene.add(JA.drops);
  // animals
  JA.eleA = jaElephant(); JA.eleB = jaElephant(); JA.eleB.scale.setScalar(0.62); JA.deer = [jaDeer(), jaDeer(), jaDeer()]; JA.rhino = jaRhino(); scene.add(JA.eleA, JA.eleB, ...JA.deer, JA.rhino);
  JA.birds = Array.from({ length: 10 }, () => { const b = jaBird(); scene.add(b); return b; }); JA.flies = Array.from({ length: 8 }, (_, i) => { const b = jaButterfly(['#f4a020', '#4aa0f0', '#f4e040', '#e8603a'][i % 4]); scene.add(b); return b; });
  return st;
};

// ---- per-frame helpers
// light: 'noon' (harsh white sun on sand), 'morning' (soft gold), 'day' (green, clear), 'sunset' (orange and pink), 'forest' (under the canopy, shafts)
type JaMode = 'noon' | 'morning' | 'day' | 'sunset' | 'forest';
const JA_SKY: Record<JaMode, any[]> = {
  //         top        horizon    fog        dens    hemi       hk    sun        sk    env   exp   sun elevation
  noon:    ['#4a80c8', '#f4e8d0', '#d8c8a8', 0.0015, '#fff8e8', 0.7, '#fff6e0', 2.4, 0.25, 0.68, 1.2],
  morning: ['#5a88c8', '#f4d0a0', '#d8c4a4', 0.002, '#ffeed8', 0.6, '#ffd8a0', 2.8, 0.3, 0.88, 0.35],
  day:     ['#3a78c8', '#e0ecf0', '#d0e0d8', 0.005, '#f0f8e8', 0.6, '#fff4e0', 3.0, 0.3, 0.85, 0.9],
  sunset:  ['#3a4a88', '#f49a5a', '#e8a880', 0.0018, '#ffd0b0', 0.55, '#ff9a50', 2.6, 0.25, 0.92, 0.12],
  forest:  ['#3a78c8', '#e0ecf0', '#9ab890', 0.02, '#d8f0c8', 0.45, '#fff0c8', 2.6, 0.2, 0.92, 0.9],
};
const JA_C1 = new THREE.Color(), JA_C2 = new THREE.Color();
const jaSky = (a: JaMode, b: JaMode = a, u = 0) => { const A = JA_SKY[a], B = JA_SKY[b], s = JA.st.scene, f = s.fog as THREE.FogExp2, L = (i: number) => p3Lerp(A[i], B[i], u), C = (i: number) => JA_C1.set(A[i]).lerp(JA_C2.set(B[i]), u);
  JA.skyU.uTop.value.copy(C(0)); JA.skyU.uHor.value.copy(C(1)); f.color.copy(C(2)); f.density = L(3); JA.hemi.color.copy(C(4)); JA.hemi.intensity = L(5); JA.sun.color.copy(C(6)); JA.sun.intensity = L(7); s.environmentIntensity = L(8); s.userData.exp = L(9); JA.elev = L(10); };
const jaRest = (t: number) => {
  for (const o of [JA.teen, JA.mid, JA.old, ...JA.workers, JA.hand, JA.pot, JA.eleA, JA.eleB, ...JA.deer, JA.rhino, ...JA.sprouts, ...JA.birds, ...JA.flies]) { o.visible = false; o.position.set(0, -50, 0); o.rotation.set(0, 0, 0); }
  JA.snakes.forEach((s: any) => (s.visible = false)); JA.drift.forEach((d: any) => (d.visible = false)); JA.motes.visible = false; JA.drops.visible = false; JA.rays.forEach((r: any) => (r.visible = false)); JA.key.intensity = 0; JA.wind.value = 1;
  JA.hero.visible = false; JA.st.grade.uniforms.uBlur.value = 0; JA.clouds.forEach((c: any, i: number) => c.position.set(((i * 260 + t * 6) % 2600) - 1300, 280 + (i % 3) * 60, -900 + (i % 4) * 120)); jaSky('noon'); };
const jaLook = (pos0: Vec3, target: Vec3, fov = 40, t = 0, roll = 0) => {
  JA.st.look([pos0[0] + Math.sin(t * 0.7) * 0.015, pos0[1] + Math.sin(t * 0.9) * 0.012, pos0[2]], target, fov, roll); JA.st.cam.updateMatrixWorld(true);
  const e = JA.elev ?? 1, az = 0.9; JA.sun.position.set(target[0] + Math.cos(az) * 30 * Math.cos(e), target[1] + 30 * Math.sin(e) + 2, target[2] - Math.sin(az) * 30 * Math.cos(e)); JA.sun.target.position.set(...target);
  JA.sunDisc.position.set(target[0] + Math.cos(az) * 1500 * Math.cos(e), 1500 * Math.sin(e), target[2] - Math.sin(az) * 1500 * Math.cos(e)); };
const jaCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 40, fov2 = fov) => jaLook(jaMix(a, b, p3Smooth(u)), jaMix(ta, tb, p3Smooth(u)), p3Lerp(fov, fov2, p3Smooth(u)), t);
const jaOrbit = (c: Vec3, a: number, r: number, h: number): Vec3 => [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r];
const jaAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.set(0, ry, 0); who.pose(pose); };
const jaE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const jaSpot = (p: Vec3, k = 20, from: Vec3 = [-0.6, 2.2, 0.6], angle = 0.55, col = '#fff2dc') => { JA.key.intensity = k * 0.5; JA.key.angle = angle; JA.key.color.set(col); JA.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); JA.key.target.position.set(...p); };
const JA_V = new THREE.Vector3();
const jaFocus = (p: Vec3, r = 0.22, k = 1) => { JA_V.set(...p).project(JA.st.cam); const u = JA.st.grade.uniforms; u.uFoc.value.set(JA_V.x * 0.5 + 0.5, JA_V.y * 0.5 + 0.5); u.uFR.value = r + 0.05; u.uBlur.value = k * 0.6; };
const jaHeadW = (who: any): Vec3 => { who.updateMatrixWorld(true); who.head.getWorldPosition(JA_V); return [JA_V.x, JA_V.y, JA_V.z]; };
const jaHandW = (who: any, right = true): Vec3 => { who.updateMatrixWorld(true); (right ? who.armR.hand : who.armL.hand).getWorldPosition(JA_V); return [JA_V.x, JA_V.y, JA_V.z]; };
// heat haze / dust motes, or pollen in the forest
const jaMotes = (t: number, c: Vec3, R = 4, H = 3, col = 1) => { const D = JA.motes; D.visible = true; const cam = JA.st.cam.position; for (let i = 0; i < 300; i++) { const ph = jaFr(t * 0.04 + i * 0.618034), x = c[0] + (jaFr(i * 0.754877) - 0.5) * R * 2, z = c[2] + (jaFr(i * 0.569840) - 0.5) * R * 2;
  D.put(i, x + Math.sin(t * 0.5 + i) * 0.15, c[1] + ph * H, z, col, col, 1, 0, Math.atan2(cam.x - x, cam.z - z), 0); } D.done(); };
// light shafts through the canopy around a point
const jaRays = (c: Vec3, k = 1) => JA.rays.forEach((r: any, i: number) => { r.visible = k > 0.02; r.position.set(c[0] + (jaFr(i * 0.754877) - 0.5) * 14, 8, c[2] + (jaFr(i * 0.569) - 0.5) * 14); r.material.opacity = 0.07 * k; });
// birds circling/crossing, butterflies around a point
const jaBirds = (t: number, c: Vec3, n = 10, R = 10, H = 9) => JA.birds.slice(0, n).forEach((b: any, i: number) => { const a = t * (0.35 + jaFr(i * 0.3) * 0.2) + i * 0.7, r = R * (0.6 + jaFr(i * 0.61) * 0.6); b.visible = true; b.position.set(c[0] + Math.cos(a) * r, c[1] + H + Math.sin(t + i) * 1.2 + jaFr(i * 0.37) * 3, c[2] + Math.sin(a) * r); b.rotation.set(0, -a, Math.sin(t * 2 + i) * 0.2);
  b.wings.forEach((w: any, k: number) => (w.rotation.z = (k ? -1 : 1) * Math.sin(t * 11 + i) * 0.7)); });
const jaFlies = (t: number, c: Vec3, n = 8, R = 1.5) => JA.flies.slice(0, n).forEach((b: any, i: number) => { const a = t * (0.6 + jaFr(i * 0.3) * 0.5) + i * 1.3; b.visible = true; b.position.set(c[0] + Math.cos(a) * R * (0.5 + jaFr(i * 0.7)), c[1] + 0.5 + Math.sin(t * 1.7 + i) * 0.35 + jaFr(i * 0.4) * 0.8, c[2] + Math.sin(a * 1.3) * R);
  b.rotation.set(0, -a, 0); b.wings.forEach((w: any, k: number) => (w.rotation.z = (k ? -1 : 1) * (0.2 + Math.abs(Math.sin(t * 14 + i)) * 1.1))); });
// water drops falling from the pot spout
const jaWater = (t: number, from: Vec3) => { const D = JA.drops; D.visible = true; for (let i = 0; i < 60; i++) { const ph = jaFr(t * 1.6 + i / 60); D.put(i, from[0] + 0.08 + ph * 0.12 + (jaFr(i * 0.61) - 0.5) * 0.04, from[1] - ph * ph * 1.0, from[2] + (jaFr(i * 0.37) - 0.5) * 0.04, 1); } D.done(); };
// the first sprouts planted in a little grid around the spot (n visible, each grows with k)
const jaSprouts = (n: number, k = 1, c: Vec3 = JA_HERE) => JA.sprouts.forEach((s: any, i: number) => { if (i >= n) return; s.visible = true; s.position.set(c[0] - 1.2 + (i % 5) * 0.6, 0, c[2] + 0.8 - Math.floor(i / 5) * 0.6); s.scale.setScalar(0.7 + k * 0.6); s.rotation.y = i; });
const jaShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = jaInit(w); w.present = () => { w.renderer.toneMappingExposure = st.scene.userData.exp || 0.9; st.render(); }; if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const JA_TESTS = [
  { id: 'test-sand', fn(t: number, u: number) { jaSky('noon'); jaGrow(0, t); jaMotes(t, [0, 0, 6], 6, 2); jaAt(JA.teen, [0, 0, 6], 0.4, { t, walk: 1 }); jaLook([6, 4, 18], [0, 1, 4], 42, t); } },
  { id: 'test-mid', fn(t: number, u: number) { jaSky('morning'); jaGrow(0.35, t); jaAt(JA.mid, [0.5, 0, 4], -0.4, { t, kneel: 1, aR: [0.8, 0.1, 0.5] }); jaSprouts(15, 1, [0, 0, 4.6]); jaLook([3, 2.4, 9], [0, 0.8, 4], 40, t); } },
  { id: 'test-forest', fn(t: number, u: number) { jaSky('forest'); jaGrow(1, t); jaRays([0, 0, 0], 1); jaAt(JA.old, [0, 0, 3], Math.PI, { t, walk: 1 }); jaLook([0.8, 1.7, 6.5], [0, 1.4, 0], 42, t); jaMotes(t, [0, 0, 3], 4, 4); } },
  { id: 'test-aerial', fn(t: number, u: number) { jaSky('sunset'); jaGrow(1, t); jaLook([40, 60, 120], [0, 0, -30], 44, t); } },
  { id: 'test-grow', fn(t: number, u: number) { jaSky('day'); jaGrow(u, t); jaLook([30, 26, 50], [0, 0, -10], 44, t); } },
  { id: 'test-animals', fn(t: number, u: number) { jaSky('day'); jaGrow(1, t); jaAt(JA.eleA, [-3, 0, -2], 0.4, {}); JA.eleA.poseE({ t, walk: 1 }); jaAt(JA.eleB, [-1, 0, 0], 0.4, {}); JA.eleB.poseE({ t, walk: 1 }); jaAt(JA.deer[0], [3, 0, 2], -0.6, { t, graze: 1 }); jaAt(JA.rhino, [5, 0, -4], -0.9, { t }); jaBirds(t, [0, 0, 0]); jaLook([2, 2.2, 14], [0, 1.4, -1], 42, t); } },
  { id: 'test-snakes', fn(t: number, u: number) { jaSky('noon'); jaGrow(0, t); JA.snakes.forEach((s: any) => (s.visible = true)); jaAt(JA.teen, [-0.5, 0, 9.8], Math.PI, { t, worry: 1, head: [0.4, 0, 0] }); jaLook([1.6, 1.4, 12.4], [-0.8, 0.3, 7.5], 40, t); } },
  { id: 'test-face', fn(t: number, u: number) { jaSky('sunset'); jaGrow(1, t); jaAt(JA.old, [0, 0, 6], 0.3, { t, smile: 0.7 }); const h = jaHeadW(JA.old); jaLook([h[0] + 0.5, h[1], h[2] + 1.8], h, 32, t); jaSpot(h, 20, [0.8, 1, 1.2], 0.5, '#ffc890'); } },
  { id: 'test-water', fn(t: number, u: number) { jaSky('morning'); jaGrow(0.15, t); jaAt(JA.mid, [0, 0, 5], 0.6, { t, aR: [0.9, 0.2, 0.3] }); const hd = jaHandW(JA.mid); JA.pot.visible = true; JA.pot.position.set(hd[0], hd[1] - 0.1, hd[2]); JA.pot.rotation.set(0, 0.6, -0.5); jaWater(t, [hd[0] + 0.25, hd[1] + 0.02, hd[2]]); jaSprouts(10, 0.6, [0.6, 0, 5.6]); jaLook([2.4, 1.6, 8.4], [0.4, 0.8, 5.2], 38, t); } },
];
jaShots(JA_TESTS as any[], (t, u, shot: any, s) => { jaRest(t); shot.fn(t, u, s); });
