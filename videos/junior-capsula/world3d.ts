// World of "Junior Cápsula: 209 años y salió con un papel" (3D style). Every name starts with "jc".
// Sets (one scene): prison gate (origin), cell (x -60), noir studio (x 60), map wall (x 120), sea (x -300),
// Santo Domingo night street (x 300, street along z), San Juan street (x 500). The man is always a faceless silhouette.
const JC: any = {};
const JC_C: Vec3 = [-60, 0, 0], JC_S: Vec3 = [60, 0, 0], JC_M: Vec3 = [120, 0, 0], JC_SEA: Vec3 = [-300, 0, 0], JC_CITY: Vec3 = [300, 0, 0], JC_SJ: Vec3 = [500, 0, 0];
const jcFr = (x: number) => x - Math.floor(x);
const jcMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const jcAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const jcK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const jcPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const JC_FONT = 'Inter, "DejaVu Sans", Arial, sans-serif';
const jcTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const jcTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight = 900, align: CanvasTextAlign = 'center', font = JC_FONT) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// a canvas texture that repaints only when its key changes
const jcLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } });
};

// ---- materials
const jcGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const jcWet = (key: string, base: string, sc = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.15 }), 'jc-wet-' + key, { bump: 0.025,
  roughness: 'roughnessFactor = mix(0.8, 0.04, p3Rough);', color: `
  vec2 p = p3World.xz * ${sc.toFixed(3)}; float n = p3F(p * 0.8), g = p3N(p * 45.0), cr = smoothstep(0.025, 0.0, abs(p3N(p * 2.2) - 0.5));
  vec3 c = vec3(${base}) * (0.72 + 0.5 * n) * (0.85 + 0.25 * g) * (1.0 - cr * 0.45);
  p3Rough = smoothstep(0.5, 0.66, p3F(p * 0.35 + 7.0)); c *= mix(1.0, 0.5, p3Rough);
  diffuseColor.rgb = c; p3Ht = g * 0.5 + n * 0.3 - cr * 0.4;` });
const jcWall = (key: string, base: string, rows = 1.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'jc-wall-' + key, { bump: 0.03, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.9), f = p3N(p * 28.0);
  float seam = max(step(0.965, fract(p.y / ${rows.toFixed(2)})), step(0.985, fract(p.x / 3.0)));
  float streak = p3N(vec2(p.x * 3.0, p.y * 0.2)) * smoothstep(9.0, 2.0, p.y) * smoothstep(0.3, 0.7, p3N(vec2(p.x * 0.7, 3.0)));
  vec3 c = vec3(${base}) * (0.68 + 0.45 * n) * (0.86 + 0.22 * f); c *= 1.0 - 0.35 * seam; c *= 1.0 - 0.45 * streak;
  diffuseColor.rgb = c; p3Ht = n * 0.5 + f * 0.5 - seam * 0.8;` });
const jcSteel = () => JC.steelM = JC.steelM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.75 }), 'jc-steel', { bump: 0.012,
  roughness: 'roughnessFactor = mix(0.3, 0.95, p3Rough);', color: `
  float r = smoothstep(0.5, 0.78, p3F(p3World.xy * 2.6 + p3World.zy * 1.7)); p3Rough = r;
  diffuseColor.rgb = mix(vec3(0.34, 0.36, 0.4), vec3(0.4, 0.19, 0.08), r) * (0.85 + 0.2 * p3N(p3World.xy * 40.0)); p3Ht = r;` });
const jcWood = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }), 'jc-wood-' + key, { bump: 0.008, color: `
  vec2 p = p3World.xz + p3World.zy * 0.3; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.2) * 6.0), plank = step(0.97, fract(p.y * 1.6));
  vec3 c = vec3(${base}) * (0.75 + 0.3 * smoothstep(0.2, 0.8, rings)) * (1.0 - 0.4 * plank); diffuseColor.rgb = c; p3Ht = rings * 0.3 - plank;` });
const jcWinMat = (key: string, base: string, lit: string, on = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 }), 'jc-win-' + key, { glow: true, color: `
  vec2 q = vec2(p3World.x + p3World.z, p3World.y); vec2 cl = floor(q / vec2(1.6, 1.4)), f = fract(q / vec2(1.6, 1.4));
  float win = step(0.18, f.x) * step(f.x, 0.82) * step(0.25, f.y) * step(f.y, 0.8), lt = step(${(1 - on).toFixed(2)}, p3H1(cl));
  vec3 wall = vec3(${base}) * (0.75 + 0.35 * p3F(q * 0.5));
  vec3 wc = vec3(${lit}) * (0.45 + 0.6 * p3H1(cl + 3.0));
  diffuseColor.rgb = mix(wall, mix(vec3(0.03, 0.04, 0.06), wc * 0.4, lt), win); p3Glow = wc * win * lt * 1.4;` });
const jcCobble = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.1 }), 'jc-cobble', { bump: 0.05,
  roughness: 'roughnessFactor = mix(0.55, 0.12, p3Rough);', color: `
  vec2 p = p3World.xz * vec2(3.2, 1.8); p.x += step(1.0, mod(floor(p.y), 2.0)) * 0.5; vec2 f = fract(p), id = floor(p);
  float e = min(min(f.x, 1.0 - f.x) * 1.8, min(f.y, 1.0 - f.y)); float stone = smoothstep(0.02, 0.12, e);
  vec3 c = mix(vec3(0.06, 0.07, 0.09), vec3(0.2, 0.32, 0.42) * (0.75 + 0.5 * p3H1(id)), stone) * (0.85 + 0.2 * p3N(p3World.xz * 30.0));
  p3Rough = stone * smoothstep(0.4, 0.7, p3F(p3World.xz * 0.3)); diffuseColor.rgb = c; p3Ht = stone * (0.6 + 0.4 * p3H1(id));` });
const jcSeaMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.35 }), 'jc-sea', { uniforms: { uT: P3_T }, bump: 0.08, color: `
  vec2 p = p3World.xz; float w = p3F(p * 0.18 + vec2(uT * 0.12, uT * 0.05)) * 0.6 + p3N(p * 1.1 - vec2(0.0, uT * 0.7)) * 0.3 + p3N(p * 4.0 + uT) * 0.1;
  float foam = smoothstep(0.74, 0.86, w);
  vec3 c = mix(vec3(0.004, 0.02, 0.05), vec3(0.02, 0.07, 0.14), w); c = mix(c, vec3(0.5, 0.6, 0.75), foam * 0.45);
  diffuseColor.rgb = c; p3Ht = w;` });
const jcPaperM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide });
const jcSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), jcPaperM(tex)); m.castShadow = true; return m; };

// ---- sprites (glows, halos)
const jcSprite = (tex: THREE.Texture, w: number, h: number, additive = false, depth = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = depth ? 5 : 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const jcSoftT: Record<string, THREE.Texture> = {};
const jcSoft = (rgb: string, core = 1) => jcSoftT[rgb + core] = jcSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const jcHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = jcSprite(jcSoft(rgb, core), size, size, true, true); s.position.set(...p); return s; };
const jcSet = (s: THREE.Sprite, p: Vec3, sx: number, sy: number, op: number) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(sx, sy, 1); (s.material as THREE.SpriteMaterial).opacity = op; };
const jcBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// neon sign: glowing text on a dark board, plus a colored halo
const jcNeon = (text: string, col: string, rgb: string, h = 1.2, board = true) => {
  const font = `900 150px ${JC_FONT}`, m = document.createElement('canvas').getContext('2d')!; m.font = font; const W = Math.ceil(m.measureText(text).width) + 120, H = 240;
  const tex = jcTex(W, H, (c) => { c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 40; c.lineWidth = 10; c.strokeStyle = col; c.strokeText(text, W / 2, H / 2);
    c.shadowBlur = 12; c.fillStyle = '#ffffff'; c.globalAlpha = 0.9; c.fillText(text, W / 2, H / 2); });
  const w = h * W / H, g = new THREE.Group();
  if (board) g.add(p3Mesh(p3Box(w * 1.02, h * 1.05, 0.08), p3Std('#0a0b10', 0.5, 0.4), { p: [0, 0, -0.06] }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); g.add(face);
  const halo = jcSprite(jcSoft(rgb, 0.55), w * 1.5, h * 3.2, true, true); halo.position.z = 0.2; g.add(halo);
  return Object.assign(g, { face, halo, flick(t: number, seed: number) { const on = (Math.sin(t * 23 + seed * 7) > -0.97 ? 1 : 0.25) * (0.9 + 0.1 * Math.sin(t * 9 + seed)); (face.material as THREE.MeshBasicMaterial).opacity = on; (halo.material as THREE.SpriteMaterial).opacity = on * 0.9; } });
};

// ---- people: faceless silhouettes. .pose(t, walk 0..1, armUp, run 0..1)
const jcMan = (suit: THREE.Material, hat: 'none' | 'cap' | 'fedora' = 'none', skin?: THREE.Material) => {
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group(), body = new THREE.Group();
  legL.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 4, 10), suit, { p: [0, -0.42, 0] })); legR.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 4, 10), suit, { p: [0, -0.42, 0] }));
  legL.position.set(-0.11, 0.92, 0); legR.position.set(0.11, 0.92, 0);
  armL.add(p3Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 4, 10), suit, { p: [0, -0.33, 0] })); armR.add(p3Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 4, 10), suit, { p: [0, -0.33, 0] }));
  armL.position.set(-0.29, 1.5, 0); armR.position.set(0.29, 1.5, 0);
  const torso = p3Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 6, 14), suit, { p: [0, 1.25, 0], s: [1, 1, 0.72] });
  const head = p3Mesh(new THREE.SphereGeometry(0.13, 20, 16), skin || suit, { p: [0, 1.74, 0], s: [0.9, 1.05, 0.95] });
  body.add(torso, armL, armR, head);
  if (hat === 'fedora') body.add(p3Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.015, 24), suit, { p: [0, 1.83, 0] }), p3Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.13, 20), suit, { p: [0, 1.9, 0] }));
  if (hat === 'cap') body.add(p3Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 18), suit, { p: [0, 1.87, 0] }), p3Mesh(p3Box(0.2, 0.012, 0.12), suit, { p: [0, 1.84, 0.12] }));
  const g = p3Group(legL, legR, body); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { armR, armL, body, head, pose(t: number, walk = 0, armUp = 0, run = 0) {
    const f = run ? 11 : 7, a = Math.sin(t * f) * (0.5 * walk + 0.5 * run); legL.rotation.x = a; legR.rotation.x = -a; armL.rotation.x = -a * (0.7 + run); armR.rotation.x = a * (0.7 + run) - armUp * 1.3;
    body.rotation.x = 0.25 * run; body.position.y = run * 0.05 * Math.abs(Math.sin(t * f)); armL.rotation.z = -0.15 * run; armR.rotation.z = 0.15 * run;
  } });
};

// ---- vehicles
const jcWheel = (r = 0.4) => p3Group(p3Mesh(new THREE.CylinderGeometry(r, r, 0.3, 22), p3Std('#0d0d10', 0.85), { r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.32, 14), p3Std('#a8adb5', 0.25, 0.9), { r: [0, 0, Math.PI / 2] }));
const jcSuv = () => { // armored black SUV, front at +z
  const paint = p3Std('#0b0c10', 0.18, 0.7), glass = new THREE.MeshStandardMaterial({ color: '#05070c', roughness: 0.04, metalness: 0.95 }), chrome = p3Std('#c9ced6', 0.12, 1);
  const body = p3Group(p3Mesh(p3Box(2.0, 0.95, 4.8), paint, { p: [0, 0.95, 0] }), p3Mesh(p3Box(1.86, 0.75, 3.0), paint, { p: [0, 1.8, -0.35] }),
    p3Mesh(p3Box(1.88, 0.55, 0.05), glass, { p: [0, 1.82, 1.18], r: [-0.35, 0, 0] }), p3Mesh(p3Box(1.9, 0.5, 2.6), glass, { p: [0, 1.85, -0.4] }),
    p3Mesh(p3Box(1.4, 0.4, 0.06), chrome, { p: [0, 1.05, 2.41] }), p3Mesh(p3Box(2.05, 0.18, 0.25), chrome, { p: [0, 0.55, 2.42] }));
  for (const x of [-0.75, 0.75]) body.add(p3Mesh(p3Box(0.4, 0.16, 0.05), jcGlow('#f4f6ff', 4), { p: [x, 1.2, 2.42] }), p3Mesh(p3Box(0.35, 0.16, 0.05), jcGlow('#ff1a1a', 2.5), { p: [x, 1.25, -2.42] }));
  const doorL = new THREE.Group(); doorL.position.set(-1.0, 0, 0.55); doorL.add(p3Mesh(p3Box(0.06, 1.6, 1.2), paint, { p: [0, 1.35, -0.6] })); body.add(doorL);
  const rear = new THREE.Group(); rear.position.set(0, 2.15, -2.4); rear.add(p3Mesh(p3Box(1.85, 1.5, 0.06), paint, { p: [0, -0.75, 0] })); body.add(rear);
  const wheels: THREE.Group[] = []; for (const x of [-0.95, 0.95]) for (const z of [1.5, -1.5]) { const w = jcWheel(0.45); w.position.set(x, 0.45, z); body.add(w); wheels.push(w); }
  const beams = [-0.75, 0.75].map((x) => { const s = jcHalo('235,240,255', [x, 1.2, 2.7], 2.4, 0.9); body.add(s); return s; });
  const g = p3Group(body); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { body, wheels, doorL, rear, beams, pose(dist: number, flat = 0, doorOpen = 0, rearOpen = 0) {
    wheels.forEach((w, i) => { w.rotation.x = dist / 0.45; if (i === 0) { w.scale.set(1, 1 - 0.25 * flat, 1 - 0.25 * flat); w.position.y = 0.45 - 0.12 * flat; } });
    body.rotation.z = -0.04 * flat; doorL.rotation.y = -1.1 * doorOpen; rear.rotation.x = -1.4 * rearOpen; } });
};
const jcCar = (col: string, police = false) => {
  const m = p3Std(col, 0.25, 0.5), glass = new THREE.MeshStandardMaterial({ color: '#0d1320', roughness: 0.05, metalness: 0.9 });
  const g = p3Group(p3Mesh(p3Box(1.8, 0.65, 4.4), m, { p: [0, 0.65, 0] }), p3Mesh(p3Box(1.6, 0.55, 2.2), glass, { p: [0, 1.25, -0.2] }));
  for (const x of [-0.8, 0.8]) for (const z of [-1.4, 1.4]) { const w = jcWheel(0.33); w.position.set(x, 0.33, z); g.add(w); }
  for (const x of [-0.65, 0.65]) g.add(p3Mesh(p3Box(0.35, 0.12, 0.05), jcGlow('#ff2020', 2.5), { p: [x, 0.8, -2.22] }), p3Mesh(p3Box(0.35, 0.12, 0.05), jcGlow('#fff3d0', 3), { p: [x, 0.8, 2.22] }));
  let bar: THREE.Mesh[] = [], halos: THREE.Sprite[] = [];
  if (police) { g.add(p3Mesh(p3Box(1.82, 0.3, 2.0), p3Std('#f2f2f2', 0.3), { p: [0, 0.75, 0.1] }));
    bar = [jcGlow('#ff1030', 4), jcGlow('#1060ff', 4)].map((mm, i) => { const b = p3Mesh(p3Box(0.6, 0.14, 0.25), mm, { p: [i ? 0.35 : -0.35, 1.6, -0.2] }); g.add(b); return b; });
    halos = ['255,30,50', '40,100,255'].map((c, i) => { const s = jcHalo(c, [i ? 0.4 : -0.4, 1.65, -0.2], 3.2, 0.9); g.add(s); return s; }); }
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { bar, halos });
};
const jcBoat = () => { // speedboat, bow at +z
  const hull = p3Std('#e9ecef', 0.3, 0.2), stripe = p3Std('#c0262d', 0.35), dark = p3Std('#101216', 0.5);
  const top = [[-1.15, 3.5], [1.15, 3.5], [1.25, -1.2], [0.7, -3.6], [0, -4.9], [-0.7, -3.6], [-1.25, -1.2]];   // seen from above; extruded upward
  const g = p3Group(p3Mesh(p3Extruded(top, 0.9), hull, { p: [0, 0.2, 0], r: [-Math.PI / 2, 0, 0] }), p3Mesh(p3Extruded(top, 0.5), hull, { p: [0, -0.35, 0], r: [-Math.PI / 2, 0, 0], s: [0.8, 0.8, 1] }),
    p3Mesh(p3Extruded(top, 0.12), stripe, { p: [0, 0.5, 0], r: [-Math.PI / 2, 0, 0], s: [1.02, 1.01, 1] }), p3Mesh(p3Box(1.8, 0.7, 1.2), dark, { p: [0, 1.0, -0.5] }), p3Mesh(p3Box(1.6, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: '#0c1420', roughness: 0.05, metalness: 0.9 }), { p: [0, 1.2, 0.12], r: [-0.5, 0, 0] }),
    ...[-0.5, 0.5].map((x) => p3Mesh(p3Box(0.45, 0.9, 0.6), dark, { p: [x, 0.4, -3.8] })), ...[-0.5, 0.5].map((x) => p3Mesh(p3Box(0.1, 0.12, 0.05), jcGlow('#ff2a2a', 3), { p: [x, 0.95, -3.5] })));
  g.add(p3Mesh(p3Box(0.12, 0.12, 0.05), jcGlow('#2aff6a', 3), { p: [1.2, 0.9, 2.5] }), p3Mesh(p3Box(0.12, 0.12, 0.05), jcGlow('#ff2a2a', 3), { p: [-1.2, 0.9, 2.5] }));
  // cargo: wrapped bales on deck
  for (let i = 0; i < 8; i++) g.add(p3Mesh(p3Box(0.55, 0.3, 0.45), p3Std(i % 2 ? '#4a5a3a' : '#3d4a30', 0.8), { p: [-0.6 + (i % 3) * 0.6, 0.7 + Math.floor(i / 6) * 0.3, -1.6 - Math.floor(i / 3) * 0.5] }));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return g;
};
const jcPlane = () => { const w = p3Std('#e9ecf2', 0.3, 0.3), b = p3Std('#2f5fd0', 0.4);
  return p3Group(p3Mesh(new THREE.CapsuleGeometry(0.18, 1.6, 6, 14), w, { r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(2.2, 0.04, 0.45), w, { p: [0, 0, 0.05] }),
    p3Mesh(p3Box(0.8, 0.03, 0.25), w, { p: [0, 0.02, -0.85] }), p3Mesh(p3Box(0.03, 0.4, 0.3), b, { p: [0, 0.22, -0.85] })); };

// ---- paper props (canvas)
const jcOrderTex = () => jcLive(720, 1000, (c, key) => { const [st, nu] = key.split('|').map(Number);
  c.fillStyle = '#f3efe3'; c.fillRect(0, 0, 720, 1000); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(120,100,60,${0.03 + (i % 7) * 0.006})`; c.fillRect((i * 263) % 720, (i * 571) % 1000, 2, 2); }
  jcTxt(c, 'TRIBUNAL DE PRIMERA INSTANCIA', 360, 70, 30, '#222', 800, 'center', 'Georgia, "DejaVu Serif", serif'); c.fillStyle = '#222'; c.fillRect(60, 100, 600, 3);
  jcTxt(c, 'ORDEN DE', 360, 170, 64, '#111', 900, 'center', 'Georgia, "DejaVu Serif", serif'); jcTxt(c, 'EXCARCELACIÓN', 360, 240, 64, '#111', 900, 'center', 'Georgia, "DejaVu Serif", serif');
  const digits = 'CASO Nº 99-KLR-0417'; jcTxt(c, digits.slice(0, Math.round(nu * digits.length)), 80, 320, 40, '#1a2a6a', 800, 'left', '"DejaVu Sans Mono", monospace');
  for (let i = 0; i < 14; i++) { c.fillStyle = '#8f8a7e'; c.fillRect(80, 380 + i * 30, 560 - (i % 4) * 60, 10); }
  c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, 880); c.lineTo(340, 880); c.stroke(); jcTxt(c, 'Firma del juez', 210, 905, 22, '#444', 600);
  c.strokeStyle = '#1a2a6a'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = 95 + i * 3.9, y = 860 - 20 * Math.sin(i * 0.5) * Math.cos(i * 0.12); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  const stamp = (x: number, y: number, r: number, txt: string, col: string) => { c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = 0.85; c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 80, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.stroke(); jcTxt(c, txt, 0, 0, 30, col, 900); c.restore(); };
  if (st > 0) stamp(540, 820, -0.3, 'SELLO', '#b3262d'); if (st > 1) stamp(420, 700, 0.25, 'OFICIAL', '#1f4fb0'); if (st > 2) stamp(580, 600, -0.1, 'APROBADO', '#b3262d'); });
const jcCalTex = () => jcLive(512, 600, (c, key) => { const [mo, yr] = key.split('|');
  c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, 512, 600); c.fillStyle = '#c62828'; c.fillRect(0, 0, 512, 150); jcTxt(c, mo, 256, 78, 76, '#fff');
  jcTxt(c, yr, 256, 330, 170, '#15161c'); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { c.fillStyle = '#c9c2b4'; c.fillRect(40 + j * 62, 440 + i * 30, 40, 18); } });
const jcPageTex = () => jcTex(256, 300, (c) => { c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, 256, 300); c.fillStyle = '#c62828'; c.fillRect(0, 0, 256, 70); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { c.fillStyle = '#c9c2b4'; c.fillRect(20 + j * 32, 150 + i * 28, 20, 14); } });
const jcCountTex = () => jcLive(1024, 512, (c, key) => { c.fillStyle = '#0c0d12'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = '#ffd23a'; c.lineWidth = 12; c.strokeRect(14, 14, 996, 484);
  c.shadowColor = '#ffb020'; c.shadowBlur = 30; jcTxt(c, key, 512, 230, 300, '#ffd23a'); c.shadowBlur = 0; jcTxt(c, 'AÑOS', 512, 430, 90, '#ffffff'); });
const jcPassTex = (open: boolean) => jcTex(700, 500, (c) => {
  if (!open) { c.fillStyle = '#1d2d5a'; c.fillRect(0, 0, 700, 500); c.strokeStyle = '#d4af37'; c.lineWidth = 6; c.strokeRect(20, 20, 660, 460); jcTxt(c, 'PASAPORTE', 350, 120, 64, '#d4af37', 800, 'center', 'Georgia, "DejaVu Serif", serif');
    c.strokeStyle = '#d4af37'; c.lineWidth = 8; c.beginPath(); c.arc(350, 290, 80, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(270, 290); c.lineTo(430, 290); c.stroke(); jcTxt(c, 'PASSPORT', 350, 430, 40, '#d4af37', 700); return; }
  c.fillStyle = '#efe7d6'; c.fillRect(0, 0, 700, 500); for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(80,120,160,0.12)'; c.lineWidth = 2; c.beginPath(); c.arc(350, 600, 120 + i * 14, 0, Math.PI * 2); c.stroke(); }
  c.fillStyle = '#2a2a2e'; c.fillRect(50, 110, 200, 260); c.fillStyle = '#4a4a52'; c.beginPath(); c.arc(150, 200, 52, 0, Math.PI * 2); c.fill(); c.fillRect(85, 260, 130, 110);
  jcTxt(c, 'APELLIDOS / SURNAME', 290, 120, 20, '#666', 700, 'left'); jcTxt(c, '██████████', 290, 155, 34, '#222', 900, 'left');
  jcTxt(c, 'NOMBRES / NAMES', 290, 210, 20, '#666', 700, 'left'); jcTxt(c, '████████', 290, 245, 34, '#222', 900, 'left');
  jcTxt(c, 'NACIONALIDAD', 290, 300, 20, '#666', 700, 'left'); jcTxt(c, '███████', 290, 335, 34, '#222', 900, 'left');
  c.font = '700 26px "DejaVu Sans Mono", monospace'; c.fillStyle = '#333'; c.textAlign = 'left'; c.fillText('P<XXX<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<', 40, 440); c.fillText('X0000000<0XXX0000000X0000000<<<<<<<<', 40, 470); });
const jcPaperTex = () => jcTex(700, 960, (c) => {
  c.fillStyle = '#efe9da'; c.fillRect(0, 0, 700, 960);
  jcTxt(c, 'EL DIARIO', 350, 70, 86, '#141414', 900, 'center', 'Georgia, "DejaVu Serif", serif'); c.fillStyle = '#141414'; c.fillRect(30, 118, 640, 5); c.fillRect(30, 128, 640, 2);
  ['NARCO', 'INFILTRÓ', 'LA AGENCIA'].forEach((w, i) => jcTxt(c, w, 350, 220 + i * 96, 90, '#101010', 900)); jcTxt(c, '"El Pablo Escobar del Caribe"', 350, 520, 34, '#333', 700);
  c.fillStyle = '#1b1b1b'; c.fillRect(60, 580, 250, 300); c.fillStyle = '#2f2f2f'; c.beginPath(); c.arc(185, 680, 55, 0, Math.PI * 2); c.fill(); c.fillRect(110, 740, 150, 140);
  for (let i = 0; i < 16; i++) { c.fillStyle = '#9a958a'; c.fillRect(340, 590 + i * 18, 300 - (i % 4) * 25, 8); } });
const jcPlacardTex = () => jcTex(800, 300, (c) => { c.fillStyle = '#101014'; c.fillRect(0, 0, 800, 300); c.strokeStyle = '#e8e8e8'; c.lineWidth = 6; c.strokeRect(12, 12, 776, 276);
  jcTxt(c, 'JUNIOR CÁPSULA', 400, 110, 84, '#ffffff', 900); jcTxt(c, 'PUERTO RICO  ·  1999', 400, 210, 44, '#ffd23a', 800, 'center', '"DejaVu Sans Mono", monospace'); });
const jcHeightTex = () => jcTex(512, 1024, (c) => { c.fillStyle = '#d9dbe0'; c.fillRect(0, 0, 512, 1024);
  for (let i = 0; i <= 40; i++) { const y = 1024 - i * 25.6; c.fillStyle = '#3a3d44'; c.fillRect(0, y - 2, i % 4 === 0 ? 512 : 140, i % 4 === 0 ? 5 : 3); if (i % 4 === 0 && i) jcTxt(c, String(i * 5), 80, y - 22, 34, '#3a3d44', 800); } });
const jcPlanTex = () => jcTex(1024, 1024, (c) => { c.fillStyle = '#0d3a6e'; c.fillRect(0, 0, 1024, 1024); c.strokeStyle = 'rgba(160,210,255,0.18)'; c.lineWidth = 2;
  for (let i = 0; i < 1024; i += 48) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
  c.strokeStyle = '#cfe6ff'; c.lineWidth = 8; c.strokeRect(120, 120, 784, 784); c.lineWidth = 4; for (let i = 0; i < 6; i++) c.strokeRect(160 + i * 120, 160, 100, 140); c.strokeRect(380, 820, 260, 84);
  jcTxt(c, 'CELDAS', 512, 340, 40, '#cfe6ff', 800); jcTxt(c, 'PORTÓN', 512, 862, 34, '#cfe6ff', 800); jcTxt(c, 'PATIO', 512, 560, 40, '#cfe6ff', 800); });
const jcMoneyM = () => JC.moneyM = JC.moneyM || new THREE.MeshStandardMaterial({ map: jcTex(256, 110, (c) => { c.fillStyle = '#6f9a63'; c.fillRect(0, 0, 256, 110); c.strokeStyle = '#2d4a2b'; c.lineWidth = 6; c.strokeRect(8, 8, 240, 94);
  c.fillStyle = '#d6e3c9'; c.beginPath(); c.ellipse(128, 55, 28, 34, 0, 0, Math.PI * 2); c.fill(); jcTxt(c, '100', 48, 30, 26, '#1f3a1d'); jcTxt(c, '100', 208, 80, 26, '#1f3a1d'); }), roughness: 0.7, side: THREE.DoubleSide });
const jcStackM = () => JC.stackM = JC.stackM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), 'jc-stack', { bump: 0.01, color: `
  float band = step(abs(p3Pos.x), 0.03); float lines = step(0.5, fract(p3Pos.y * 260.0));
  vec3 c = mix(vec3(0.42, 0.6, 0.38), vec3(0.5, 0.68, 0.45), lines); c = mix(c, vec3(0.95, 0.85, 0.5), band); diffuseColor.rgb = c; p3Ht = lines;` });
const jcBoxSA = () => jcTex(256, 256, (c) => { c.fillStyle = '#c9a66b'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,60,20,${0.06 + (i % 5) * 0.02})`; c.fillRect(0, i * 6.4, 256, 2); }
  c.strokeStyle = '#6b4a1f'; c.lineWidth = 6; c.strokeRect(20, 20, 216, 216); jcTxt(c, 'S.A.', 128, 120, 80, '#3b2610'); jcTxt(c, 'VACÍA', 128, 190, 34, '#b3262d', 900); });

// ---- the set
const jcInit = (w: World) => {
  if (JC.st) return JC.st;
  const st = JC.st = p3Stage(w, { finish: { sat: 1.2, curve: 0.45, vignette: 0.75, grain: 0.025 }, far: 900 }), scene = st.scene;
  scene.background = new THREE.Color('#04060d'); scene.environmentIntensity = 0.35; scene.fog = new THREE.Fog('#0a0f1e', 30, 170); w.renderer.toneMappingExposure = 1.05;
  JC.hemi = new THREE.HemisphereLight('#4a5a8a', '#0b0b12', 0.6); scene.add(JC.hemi);
  const moon = JC.moon = new THREE.DirectionalLight('#a9bdff', 1.5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 }); moon.shadow.bias = -0.0005; scene.add(moon, moon.target);
  const steel = jcSteel();
  // ===== PRISON (origin): yard, wall with a sliding barred gate, guard tower with a searchlight, cell block behind
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(140, 120), jcWet('yard', '0.17, 0.17, 0.18', 0.45)); yard.rotation.x = -Math.PI / 2; yard.position.z = -10; yard.receiveShadow = true; scene.add(yard);
  const wallM = jcWall('prison', '0.5, 0.48, 0.44');
  for (const s of [-1, 1]) { const wl = p3Mesh(p3Box(36, 9, 1.2), wallM, { p: [s * 21.5, 4.5, -10] }); wl.receiveShadow = true; scene.add(wl); }
  scene.add(p3Mesh(p3Box(9, 1.6, 1.4), wallM, { p: [0, 8.2, -10] }));
  for (const x of [-3.9, 3.9]) scene.add(p3Mesh(p3Box(0.8, 9, 1.6), wallM, { p: [x, 4.5, -10] }));
  // razor wire on top
  const wire = p3Swarm(150, new THREE.TorusGeometry(0.32, 0.025, 4, 14), steel); let wi = 0;
  for (const s of [-1, 1]) for (let k = 0; k < 75; k++) wire.put(wi++, s * (4 + k * 0.48), 9.35, -10, 1, 1, 1, 0, Math.PI / 2, k * 0.4); wire.done(); scene.add(wire);
  // sign over the gate
  scene.add(p3Mesh(p3Box(6.4, 0.9, 0.08), new THREE.MeshStandardMaterial({ map: jcTex(1024, 144, (c) => { c.fillStyle = '#20242c'; c.fillRect(0, 0, 1024, 144); c.strokeStyle = '#c9ced6'; c.lineWidth = 6; c.strokeRect(8, 8, 1008, 128);
    jcTxt(c, 'INSTITUCIÓN CORRECCIONAL', 512, 76, 66, '#e8e8e8', 900); }), roughness: 0.6, metalness: 0.4 }), { p: [0, 8.2, -9.25] }));
  // the sliding gate: bars + cross bars, slides to +x
  const gate = JC.gate = new THREE.Group(); for (let i = 0; i < 15; i++) gate.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7.3, 10), steel, { p: [-3.5 + i * 0.5, 3.65, 0] }));
  for (const y of [0.25, 2.6, 5.0, 7.25]) gate.add(p3Mesh(p3Box(7.3, 0.16, 0.16), steel, { p: [0, y, 0] }));
  gate.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); gate.position.set(0, 0, -9.0); scene.add(gate);
  JC.sparks = p3Swarm(60, p3Box(0.03, 0.03, 0.18), jcGlow('#ffb040', 5)); scene.add(JC.sparks);
  // floodlights on the wall
  JC.flood = []; for (const x of [-30, -18, -7, 7, 18, 30]) { scene.add(p3Mesh(p3Box(0.6, 0.35, 0.4), p3Std('#22252b', 0.5, 0.6), { p: [x, 9.6, -9.3] }), p3Mesh(p3Box(0.5, 0.25, 0.05), jcGlow('#fff2d0', 5), { p: [x, 9.55, -9.08] }));
    const h = jcHalo('255,235,200', [x, 9.5, -8.9], 4.5, 0.8); scene.add(h); JC.flood.push(h); }
  JC.gateSpot = new THREE.SpotLight('#ffe8c4', 260, 40, 0.6, 0.5, 1.3); JC.gateSpot.position.set(0, 11, -6); JC.gateSpot.target.position.set(0, 0, -3); JC.gateSpot.castShadow = true; JC.gateSpot.shadow.mapSize.set(1024, 1024); scene.add(JC.gateSpot, JC.gateSpot.target);
  // guard tower with a sweeping searchlight
  const T: Vec3 = [-13, 0, -7]; scene.add(p3Mesh(p3Box(1.6, 12, 1.6), wallM, { p: [T[0], 6, T[2]] }), p3Mesh(p3Box(3.6, 2.2, 3.6), p3Std('#2b2f36', 0.6, 0.3), { p: [T[0], 13.1, T[2]] }),
    p3Mesh(p3Box(3.4, 0.9, 3.4), jcGlow('#ffcf80', 1.2), { p: [T[0], 13.3, T[2]] }), p3Mesh(p3Cone(3.0, 1.4, 4), p3Std('#1a1c22', 0.6), { p: [T[0], 15.0, T[2]], r: [0, Math.PI / 4, 0] }));
  JC.sl = new THREE.SpotLight('#eaf1ff', 900, 80, 0.16, 0.35, 1.0); JC.sl.position.set(T[0] + 1.2, 13.6, T[2] + 1.2); scene.add(JC.sl, JC.sl.target);
  JC.slBeam = p3Mesh(new THREE.ConeGeometry(2.6, 30, 32, 1, true), jcBeamM('#dfe9ff', 0.07), { shadow: false }); scene.add(JC.slBeam);
  JC.slHead = jcHalo('235,242,255', [T[0] + 1.2, 13.6, T[2] + 1.2], 4, 1); scene.add(JC.slHead);
  // guard booth by the gate
  const B: Vec3 = [5.6, 0, -6.2]; scene.add(p3Mesh(p3Box(2.2, 2.6, 2.2), wallM, { p: [B[0], 1.3, B[2]] }), p3Mesh(p3Box(2.5, 0.2, 2.5), p3Std('#1d2026', 0.6), { p: [B[0], 2.7, B[2]] }),
    p3Mesh(p3Box(1.4, 0.9, 0.05), jcGlow('#ffd79a', 1.6), { p: [B[0] - 0.4, 1.6, B[2] + 1.11] }));
  scene.add(jcHalo('255,210,150', [B[0] - 0.4, 1.6, B[2] + 1.6], 3.2, 0.55));
  // cell block behind the wall
  const blockM = jcWinMat('block', '0.22, 0.21, 0.2', '0.55, 0.42, 0.25', 0.25); scene.add(p3Mesh(p3Box(50, 14, 10), blockM, { p: [0, 7, -34] }));
  JC.rain = p3Swarm(1100, p3Box(0.008, 0.55, 0.008), new THREE.MeshBasicMaterial({ color: '#a9bcff', transparent: true, opacity: 0.25, depthWrite: false })); scene.add(JC.rain);
  JC.splash = p3Swarm(200, new THREE.RingGeometry(0.02, 0.05, 10), new THREE.MeshBasicMaterial({ color: '#c9d6ff', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); scene.add(JC.splash);
  // ===== people
  const suit = p3Std('#0b0b0f', 0.45, 0.2);
  JC.man = jcMan(suit); scene.add(JC.man);
  JC.lt = jcMan(p3Std('#14141a', 0.5, 0.2), 'cap'); scene.add(JC.lt);
  JC.guard = jcMan(p3Std('#2b3a55', 0.6), 'cap', p3Std('#151820', 0.6)); scene.add(JC.guard);
  JC.agents = Array.from({ length: 4 }, () => { const a = jcMan(p3Std('#1a2238', 0.7), 'cap'); scene.add(a); return a; });
  JC.lawyer = jcMan(p3Std('#3a3d46', 0.45, 0.1), 'fedora'); JC.brief = p3Mesh(p3Box(0.5, 0.36, 0.12), p3Std('#4a2c18', 0.45), { p: [0, -0.7, 0] }); JC.lawyer.armR.add(JC.brief); scene.add(JC.lawyer);
  JC.wig = p3Group(p3Mesh(new THREE.SphereGeometry(0.17, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), p3Std('#3b2414', 0.95), { s: [1, 1, 1.05] }), p3Mesh(p3Box(0.3, 0.22, 0.08), p3Std('#3b2414', 0.95), { p: [0, -0.1, -0.13] }));
  JC.wig.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); scene.add(JC.wig);
  JC.paperHand = jcSheet(jcTex(256, 340, (c) => { c.fillStyle = '#f3efe3'; c.fillRect(0, 0, 256, 340); jcTxt(c, 'ORDEN', 128, 50, 40, '#111', 900); for (let i = 0; i < 9; i++) { c.fillStyle = '#8f8a7e'; c.fillRect(28, 100 + i * 22, 190 - (i % 3) * 30, 7); }
    c.strokeStyle = '#b3262d'; c.lineWidth = 5; c.beginPath(); c.arc(185, 290, 32, 0, Math.PI * 2); c.stroke(); }), 0.24, 0.32); scene.add(JC.paperHand);
  JC.paperGlow = jcHalo('255,240,190', [0, 0, 0], 1.2, 0.7); scene.add(JC.paperGlow);
  // ===== CELL (x -60)
  const C = JC_C, cellM = jcWall('cell', '0.42, 0.42, 0.4', 0.6);
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), jcWet('cellfloor', '0.2, 0.2, 0.21', 1.2)); cf.rotation.x = -Math.PI / 2; cf.position.set(C[0], 0.01, C[2]); cf.receiveShadow = true; scene.add(cf);
  scene.add(p3Mesh(p3Box(6, 5, 0.3), cellM, { p: [C[0], 2.5, C[2] - 2.2] }), p3Mesh(p3Box(0.3, 5, 5), cellM, { p: [C[0] - 3, 2.5, C[2] + 0.2] }), p3Mesh(p3Box(0.3, 5, 5), cellM, { p: [C[0] + 3, 2.5, C[2] + 0.2] }));
  for (let i = 0; i < 13; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.045, 0.045, 5, 10), steel, { p: [C[0] - 2.9 + i * 0.48, 2.5, C[2] + 2.6] }));
  scene.add(p3Mesh(p3Box(6, 0.14, 0.14), steel, { p: [C[0], 4.6, C[2] + 2.6] }), p3Mesh(p3Box(6, 0.14, 0.14), steel, { p: [C[0], 0.4, C[2] + 2.6] }));
  scene.add(p3Mesh(p3Box(0.9, 0.7, 0.32), jcGlow('#7f95d8', 0.6), { p: [C[0] + 1.2, 3.9, C[2] - 2.2] }));
  for (let i = 0; i < 4; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), steel, { p: [C[0] + 0.9 + i * 0.2, 3.9, C[2] - 2.0] }));
  const cb = p3Mesh(new THREE.ConeGeometry(1.2, 6, 24, 1, true), jcBeamM('#9fb4ff', 0.06), { p: [C[0] + 0.2, 2.2, C[2] - 0.4], r: [0.75, 0, 0.3], shadow: false }); scene.add(cb);
  JC.cellLight = new THREE.PointLight('#8fa6ff', 6, 9, 1.5); JC.cellLight.position.set(C[0] + 0.5, 3.4, C[2] - 0.6); scene.add(JC.cellLight);
  scene.add(p3Mesh(p3Box(2.2, 0.15, 0.9), p3Std('#3a3d44', 0.6, 0.5), { p: [C[0] - 1.6, 0.55, C[2] - 1.5] }), p3Mesh(p3Box(2.0, 0.12, 0.8), p3Std('#6f6c5e', 0.95), { p: [C[0] - 1.6, 0.68, C[2] - 1.5] }));
  JC.calTex = jcCalTex(); JC.calTex.paint('NOV|1999'); JC.cal = jcSheet(JC.calTex, 0.9, 1.05); JC.cal.position.set(C[0] - 0.6, 2.3, C[2] - 2.03); scene.add(JC.cal);
  JC.pages = p3Swarm(60, new THREE.PlaneGeometry(0.42, 0.5), jcPaperM(jcPageTex())); scene.add(JC.pages);
  JC.countTex = jcCountTex(); JC.countTex.paint('209'); JC.count = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: JC.countTex, toneMapped: false })); scene.add(JC.count);
  // ===== STUDIO (x 60): dark room, a desk with one hard lamp
  const S = JC_S; const sf = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), jcWood('floor', '0.2, 0.13, 0.09')); sf.rotation.x = -Math.PI / 2; sf.position.set(S[0], 0.01, S[2]); sf.receiveShadow = true; scene.add(sf);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), jcWall('studio', '0.2, 0.2, 0.23', 2.5)); sw.position.set(S[0], 10, S[2] - 6); sw.receiveShadow = true; scene.add(sw);
  JC.desk = p3Group(p3Mesh(p3Box(3.2, 0.1, 1.7), jcWood('desk', '0.36, 0.22, 0.13'), { p: [0, 1.0, 0] }), ...[[-1.5, -0.75], [1.5, -0.75], [-1.5, 0.75], [1.5, 0.75]].map(([x, z]) => p3Mesh(p3Box(0.09, 1.0, 0.09), p3Std('#1b1410', 0.5), { p: [x, 0.5, z] })));
  JC.desk.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); JC.desk.position.set(S[0], 0, S[2]); scene.add(JC.desk);
  JC.spot = new THREE.SpotLight('#fff1d6', 0, 30, 0.5, 0.45, 1.2); JC.spot.castShadow = true; JC.spot.shadow.mapSize.set(1024, 1024); scene.add(JC.spot, JC.spot.target);
  JC.beam = p3Mesh(new THREE.ConeGeometry(2.3, 6, 40, 1, true), jcBeamM('#fff1d6', 0.07), { shadow: false }); scene.add(JC.beam);
  JC.bulb = p3Group(p3Rod([0, 0, 0], [0, 3, 0], 0.012, p3Std('#111', 0.5)), p3Mesh(new THREE.ConeGeometry(0.42, 0.35, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#2b3b2e', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }), {}), p3Mesh(p3Ball(0.1, 12, 10), jcGlow('#fff1c8', 5), { p: [0, -0.1, 0] }));
  scene.add(JC.bulb);
  JC.orderTex = jcOrderTex(); JC.orderTex.paint('0|0'); JC.order = jcSheet(JC.orderTex, 1.0, 1.39); scene.add(JC.order);
  JC.typer = p3Group(p3Mesh(p3Box(0.9, 0.22, 0.6), p3Std('#1f2a24', 0.35, 0.4), { p: [0, 0.11, 0] }), p3Mesh(p3Box(0.9, 0.12, 0.3), p3Std('#1f2a24', 0.35, 0.4), { p: [0, 0.3, -0.18], r: [0.5, 0, 0] }),
    p3Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.95, 18), p3Std('#111', 0.4), { p: [0, 0.38, -0.25], r: [0, 0, Math.PI / 2] }));
  JC.keys = p3Swarm(40, new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), p3Std('#e8e2d0', 0.4), true); JC.typer.add(JC.keys);
  for (let i = 0; i < 40; i++) JC.keys.put(i, -0.36 + (i % 10) * 0.08, 0.25, 0.05 + Math.floor(i / 10) * 0.07, 1); JC.keys.done(); scene.add(JC.typer);
  JC.typeSheet = jcSheet(JC.orderTex, 0.5, 0.7); JC.typer.add(JC.typeSheet); JC.typeSheet.position.set(0, 0.6, -0.3); JC.typeSheet.rotation.x = -0.3;
  JC.hands = [0, 1].map(() => { const h = p3Group(p3Mesh(new THREE.CapsuleGeometry(0.05, 0.42, 4, 8), p3Std('#0b0b0f', 0.6), { r: [Math.PI / 2, 0, 0] })); scene.add(h); return h; });
  JC.passC = jcSheet(jcPassTex(false), 0.7, 0.5); JC.passO = jcSheet(jcPassTex(true), 0.7, 0.5); JC.passPiv = new THREE.Group(); JC.passPiv.add(JC.passC); JC.passC.position.x = -0.35; scene.add(JC.passPiv, JC.passO);
  JC.height = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.8), new THREE.MeshStandardMaterial({ map: jcHeightTex(), roughness: 0.9 })); scene.add(JC.height);
  JC.placard = jcSheet(jcPlacardTex(), 0.9, 0.34); scene.add(JC.placard);
  JC.flashS = jcHalo('255,255,255', [0, 0, 0], 4, 1); scene.add(JC.flashS);
  JC.plan = jcSheet(jcPlanTex(), 1.6, 1.6); scene.add(JC.plan);
  JC.planMarks = [0, 1, 2].map(() => { const s = jcSprite(p3Paint(4, 4, () => {}), 0.5, 0.5, false); scene.add(s); return s; });
  JC.paper = jcSheet(jcPaperTex(), 1.6, 2.2); scene.add(JC.paper);
  JC.bills = p3Swarm(260, new THREE.PlaneGeometry(0.31, 0.13), jcMoneyM()); scene.add(JC.bills);
  JC.stacks = p3Swarm(160, p3Box(0.31, 0.12, 0.14), jcStackM(), true); scene.add(JC.stacks);
  JC.blocks = p3Swarm(30, p3Box(1, 1, 1), jcWinMat('mini', '0.75, 0.72, 0.66', '1.0, 0.85, 0.55', 0.6), true); scene.add(JC.blocks);
  JC.roofs = p3Swarm(12, p3Cone(0.75, 0.5, 4), p3Std('#8a3a2a', 0.7), true); scene.add(JC.roofs);
  JC.saM = new THREE.MeshStandardMaterial({ map: jcBoxSA(), roughness: 0.85 }); JC.sa = p3Swarm(12, p3Box(1, 1, 1), JC.saM, true); scene.add(JC.sa);
  JC.contract = jcSheet(jcTex(512, 700, (c) => { c.fillStyle = '#f7f4ec'; c.fillRect(0, 0, 512, 700); jcTxt(c, 'CONTRATO', 256, 80, 60, '#15161c'); for (let i = 0; i < 14; i++) { c.fillStyle = '#9b978e'; c.fillRect(50, 150 + i * 28, 410 - (i % 4) * 40, 9); }
    c.strokeStyle = '#1a3fa8'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 50; i++) { const x = 70 + i * 4, y = 610 - 20 * Math.sin(i * 0.45); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }), 0.8, 1.1); scene.add(JC.contract);
  JC.gavel = (() => { const wood = jcWood('gavel', '0.36, 0.2, 0.11'), gold = p3Std('#d4a83a', 0.25, 0.9);
    const head = p3Group(p3Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48, 22), wood, { r: [0, 0, Math.PI / 2] }), ...[-0.2, 0.2].map((x) => p3Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.05, 22), gold, { p: [x, 0, 0], r: [0, 0, Math.PI / 2] })));
    const handle = p3Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.85, 14), wood, { p: [0, 0, 0.45], r: [Math.PI / 2, 0, 0] });
    const arm = p3Group(head, handle); const piv = new THREE.Group(); piv.add(arm); arm.position.set(0, 0, -0.85);
    const block = p3Mesh(new THREE.CylinderGeometry(0.34, 0.37, 0.14, 30), wood, { p: [0, 0.07, -0.85] }); const g = p3Group(block, piv); piv.position.set(0, 0.34, 0.85);
    g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { pose(a: number) { piv.rotation.x = a; } }); })(); scene.add(JC.gavel);
  JC.bench = p3Group(p3Mesh(p3Box(5, 1.3, 1.3), jcWood('bench', '0.3, 0.17, 0.09'), { p: [0, 0.65, 0] }), p3Mesh(p3Box(5.2, 0.12, 1.5), jcWood('bench2', '0.25, 0.14, 0.08'), { p: [0, 1.36, 0] })); scene.add(JC.bench);
  JC.scale = (() => { const gold = p3Std('#d4a83a', 0.25, 0.9); const beam = p3Group(p3Mesh(p3Box(2.4, 0.06, 0.06), gold, {}));
    const pans = [-1.1, 1.1].map((x) => { const p = p3Group(p3Rod([0, 0, 0], [0, -0.8, 0], 0.01, gold), p3Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.06, 24), gold, { p: [0, -0.82, 0] })); p.position.x = x; beam.add(p); return p; });
    beam.position.y = 2.4; const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 14), gold, { p: [0, 1.2, 0] }), p3Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.1, 24), gold, { p: [0, 0.05, 0] }), beam);
    g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { pose(a: number) { beam.rotation.z = a; pans.forEach((p) => (p.rotation.z = -a)); }, pans }); })(); scene.add(JC.scale);
  JC.blinds = p3Group(...Array.from({ length: 16 }, (_, i) => p3Mesh(p3Box(3.2, 0.1, 0.02), p3Std('#c9c4b6', 0.7), { p: [0, i * 0.2, 0], r: [0.5, 0, 0] }))); scene.add(JC.blinds);
  JC.blindLight = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), jcGlow('#ffd9a0', 1.3)); scene.add(JC.blindLight);
  // ===== MAP (x 120)
  JC.mapTex = jcTex(1024, 1600, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1600); g.addColorStop(0, '#061628'); g.addColorStop(1, '#0a2440'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1600);
    c.strokeStyle = 'rgba(80,160,255,0.12)'; c.lineWidth = 2; for (let i = 0; i < 1024; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1600); c.stroke(); } for (let j = 0; j < 1600; j += 64) { c.beginPath(); c.moveTo(0, j); c.lineTo(1024, j); c.stroke(); }
    const land = (pts: number[][]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = '#16324f'; c.fill(); c.strokeStyle = '#4fb3ff'; c.lineWidth = 4; c.stroke(); };
    land([[0, 0], [700, 0], [690, 120], [650, 230], [610, 330], [560, 420], [470, 560], [420, 700], [380, 830], [330, 900], [300, 960], [260, 900], [200, 880], [0, 900]]);
    land([[280, 1060], [420, 1040], [520, 1080], [420, 1100], [300, 1095]]);
    land([[520, 1190], [600, 1170], [690, 1180], [740, 1215], [700, 1250], [620, 1255], [560, 1235]]);
    land([[800, 1220], [880, 1215], [885, 1238], [800, 1242]]);
    jcTxt(c, 'EE. UU.', 300, 520, 46, '#8fd0ff', 800); jcTxt(c, 'NUEVA YORK', 640, 170, 34, '#ffd23a', 800); jcTxt(c, 'REP. DOMINICANA', 620, 1300, 30, '#ffffff', 800); jcTxt(c, 'PUERTO RICO', 860, 1185, 28, '#ffffff', 800); jcTxt(c, 'MAR CARIBE', 500, 1470, 40, 'rgba(143,208,255,0.6)', 800); });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(10, 15.6), new THREE.MeshBasicMaterial({ map: JC.mapTex, toneMapped: false })); mp.position.set(JC_M[0], 7.8, JC_M[2]); scene.add(mp);
  JC.trail = p3Swarm(240, new THREE.SphereGeometry(0.07, 8, 6), jcGlow('#ffd23a', 3)); scene.add(JC.trail);
  JC.dots = Array.from({ length: 4 }, () => { const s = jcHalo('255,70,70', [0, 0, 0], 1.3, 1); scene.add(s); return s; });
  JC.mplane = jcPlane(); scene.add(JC.mplane);
  JC.mboats = Array.from({ length: 3 }, () => { const b = jcBoat(); b.scale.setScalar(0.06); scene.add(b); return b; });
  // ===== SEA (x -300)
  const E = JC_SEA; const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), jcSeaMat()); sea.rotation.x = -Math.PI / 2; sea.position.set(E[0], 0, E[2] - 200); scene.add(sea);
  JC.boat = jcBoat(); scene.add(JC.boat);
  JC.wake = p3Swarm(260, new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshStandardMaterial({ color: '#e8f0ff', roughness: 0.9, transparent: true, opacity: 0.55 })); scene.add(JC.wake);
  JC.moonS = jcHalo('220,230,255', [E[0] - 30, 70, E[2] - 320], 40, 1); (JC.moonS.material as THREE.SpriteMaterial).fog = false; scene.add(JC.moonS);
  JC.moonStreak = new THREE.Mesh(new THREE.PlaneGeometry(14, 300), new THREE.MeshBasicMaterial({ map: jcSoft('200,215,255', 0.5), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  JC.moonStreak.rotation.x = -Math.PI / 2; JC.moonStreak.position.set(E[0] - 18, 0.05, E[2] - 170); scene.add(JC.moonStreak);
  const isl = p3Mesh(new THREE.SphereGeometry(60, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), Object.assign(p3Std('#03050a', 1), { fog: false }), { p: [E[0] + 20, -42, E[2] - 330], s: [3.2, 1, 0.6], shadow: false }); scene.add(isl);
  JC.islLights = p3Swarm(80, p3Ball(0.9, 6, 4), Object.assign(jcGlow('#ffc070', 6), { fog: false })); for (let i = 0; i < 80; i++) JC.islLights.put(i, E[0] - 120 + jcFr(i * 0.618) * 280, 1 + jcFr(i * 0.754) * 8, E[2] - 300 + jcFr(i * 0.381) * 14, 1); JC.islLights.done(); scene.add(JC.islLights);
  // ===== SANTO DOMINGO STREET (x 300, along z, from z +40 to -260)
  const D = JC_CITY; const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 320), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.15 }), 'jc-road', { bump: 0.02,
    roughness: 'roughnessFactor = mix(0.7, 0.03, p3Rough);', color: `
    vec2 p = p3World.xz - vec2(${D[0].toFixed(1)}, 0.0); float n = p3F(p * 0.6), g = p3N(p * 40.0);
    vec3 c = vec3(0.07, 0.07, 0.08) * (0.8 + 0.4 * n) * (0.85 + 0.25 * g);
    float lane = step(abs(p.x), 0.07) * step(0.45, fract(p.y / 6.0)); float edge = step(abs(abs(p.x) - 5.4), 0.07);
    c = mix(c, vec3(0.9, 0.78, 0.3), lane * 0.9); c = mix(c, vec3(0.85), edge * 0.8);
    float walk = step(6.0, abs(p.x)); c = mix(c, vec3(0.22, 0.21, 0.2) * (0.8 + 0.3 * p3N(p * 3.0)), walk);
    p3Rough = smoothstep(0.42, 0.62, p3F(p * 0.3 + 3.0)); diffuseColor.rgb = c; p3Ht = g * 0.5 + n * 0.3;` }));
  road.rotation.x = -Math.PI / 2; road.position.set(D[0], 0, D[2] - 110); road.receiveShadow = true; scene.add(road);
  const bm = [jcWinMat('cityA', '0.34, 0.33, 0.36', '1.0, 0.8, 0.5', 0.45), jcWinMat('cityB', '0.5, 0.44, 0.36', '0.6, 0.85, 1.0', 0.4), jcWinMat('cityC', '0.24, 0.27, 0.32', '1.0, 0.9, 0.7', 0.55)];
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = 30 - Math.floor(i / 2) * 22 - (i % 2) * 6, h = 10 + ((i * 7) % 5) * 5, wd = 10 + (i % 3) * 3;
    if (side > 0 && z < -140 && z > -165) continue;   // the alley gap on the right
    const b = p3Mesh(p3Box(wd, h, 16), bm[i % 3], { p: [D[0] + side * (8 + wd / 2), h / 2, z] }); b.receiveShadow = true; scene.add(b); }
  JC.tower = p3Mesh(p3Box(14, 70, 14), jcWinMat('tower', '0.18, 0.24, 0.32', '0.7, 0.9, 1.0', 0.6), { p: [D[0] + 16, 35, D[2] - 40] }); scene.add(JC.tower);
  JC.neons = [['COLMADO', '#ff3b9a', '255,60,160'], ['HOTEL', '#36e2ff', '60,220,255'], ['CASINO', '#ffd23a', '255,210,60'], ['BAR', '#ff3b3b', '255,60,60'], ['FARMACIA', '#3bff7a', '60,255,120'], ['DISCO', '#b45cff', '180,90,255'], ['MOTEL', '#36e2ff', '60,220,255'], ['PICA POLLO', '#ff8a2a', '255,140,40']]
    .map(([t, c, r], i) => { const n = jcNeon(t, c, r, 1.3); const side = i % 2 ? 1 : -1; n.position.set(D[0] + side * 7.9, 4.5 + (i % 3) * 1.6, 20 - i * 26); n.rotation.y = -side * Math.PI / 2; scene.add(n); return n; });
  JC.lamps = []; for (let i = 0; i < 12; i++) { const z = 30 - i * 24, x = D[0] + (i % 2 ? 6.6 : -6.6);
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7, 8), p3Std('#2a2d33', 0.5, 0.6), { p: [x, 3.5, z] }), p3Mesh(p3Box(0.6, 0.15, 0.3), jcGlow('#ffc06a', 4), { p: [x, 7, z] }));
    const h = jcHalo('255,190,110', [x, 6.8, z], 4, 0.75); scene.add(h); JC.lamps.push(h); }
  const palmM = p3Std('#05070a', 0.9);
  for (let i = 0; i < 10; i++) { const x = D[0] + (i % 2 ? 7.2 : -7.2), z = 18 - i * 27, h = 7 + (i * 3) % 4;
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.15, 0.25, h, 6), palmM, { p: [x, h / 2, z] }));
    for (let k = 0; k < 6; k++) { const a = k * 1.047; scene.add(p3Mesh(p3Box(3, 0.05, 0.45), palmM, { p: [x + Math.cos(a) * 1.3, h - 0.3, z + Math.sin(a) * 1.3], r: [0, -a, -0.45] })); } }
  JC.bigNeon = jcNeon('EL PABLO ESCOBAR', '#ff3b9a', '255,60,160', 5, false); JC.bigNeon2 = jcNeon('DEL CARIBE', '#36e2ff', '60,220,255', 5, false); scene.add(JC.bigNeon, JC.bigNeon2);
  JC.suv = jcSuv(); scene.add(JC.suv);
  JC.police = [jcCar('#15161c', true), jcCar('#15161c', true), jcCar('#15161c', true)]; scene.add(...JC.police);
  JC.cars = ['#8a1e1e', '#2a3a5a', '#c9c9c9', '#1e5a3a'].map((c) => { const k = jcCar(c); scene.add(k); return k; });
  JC.red = new THREE.PointLight('#ff1030', 0, 30, 1.5); JC.blue = new THREE.PointLight('#2060ff', 0, 30, 1.5); scene.add(JC.red, JC.blue);
  JC.muzzle = jcHalo('255,220,140', [0, 0, 0], 2, 1); scene.add(JC.muzzle);
  // ===== SAN JUAN (x 500): blue cobbles and pastel houses
  const J = JC_SJ; const cob = new THREE.Mesh(new THREE.PlaneGeometry(18, 120), jcCobble()); cob.rotation.x = -Math.PI / 2; cob.position.set(J[0], 0.01, J[2] - 40); cob.receiveShadow = true; scene.add(cob);
  const pastel = ['#e9a0a8', '#f3d27a', '#7fd1c8', '#f2b48a', '#a7c4ef', '#c9e08a'];
  for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = 12 - Math.floor(i / 2) * 11, h = 7 + (i % 3);
    const wallP = jcWall('sj' + (i % 6), pastel[i % 6].replace('#', '').match(/../g)!.map((x) => (parseInt(x, 16) / 255).toFixed(3)).join(', '), 9);
    scene.add(p3Mesh(p3Box(4, h, 10.6), wallP, { p: [J[0] + side * 9, h / 2, z] }));
    for (const dz of [-2.5, 0, 2.5]) { scene.add(p3Mesh(p3Box(0.1, 2.0, 1.1), p3Std('#3a2a1e', 0.6), { p: [J[0] + side * 6.95, 1.1, z + dz] }), p3Mesh(p3Box(0.1, 1.2, 0.9), jcGlow('#ffcf8a', 1.0), { p: [J[0] + side * 6.95, 4.6, z + dz] }),
      p3Mesh(p3Box(0.8, 0.08, 1.4), p3Std('#20232a', 0.5), { p: [J[0] + side * 6.6, 3.9, z + dz] })); } }
  for (let i = 0; i < 5; i++) { const z = 8 - i * 22; scene.add(jcHalo('255,200,130', [J[0] - 6.2, 4.4, z], 3.4, 0.7), jcHalo('255,200,130', [J[0] + 6.2, 4.4, z - 11], 3.4, 0.7)); }
  JC.people = Array.from({ length: 6 }, (_, i) => { const p = jcMan(p3Std(['#5a3a3a', '#2f4a5a', '#4a4a2f', '#3a3a4a', '#5a4a3a', '#2f3a2f'][i], 0.7)); scene.add(p); return p; });
  JC.glints = Array.from({ length: 4 }, () => { const s = jcHalo('255,255,255', [0, 0, 0], 1, 1); scene.add(s); return s; });
  return st;
};

// ---- reset everything a shot may pose
const jcRest = (t: number) => {
  for (const o of [JC.man, JC.lt, JC.guard, ...JC.agents, JC.lawyer, JC.wig, JC.paperHand, JC.order, JC.typer, ...JC.hands, JC.passPiv, JC.passO, JC.height, JC.placard, JC.plan, JC.paper, JC.contract, JC.gavel, JC.bench, JC.scale, JC.blinds, JC.blindLight,
    JC.mplane, ...JC.mboats, JC.boat, JC.suv, ...JC.police, ...JC.cars, JC.bigNeon, JC.bigNeon2, ...JC.people, JC.count, JC.bulb, JC.beam]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  JC.mboats.forEach((b: any) => b.scale.setScalar(0.06));
  for (const s of [JC.rain, JC.splash, JC.sparks, JC.pages, JC.bills, JC.stacks, JC.blocks, JC.roofs, JC.sa, JC.trail, JC.wake, JC.keys]) s.visible = false; JC.keys.visible = true;
  for (const s of [JC.paperGlow, JC.flashS, JC.muzzle, ...JC.dots, ...JC.glints, ...JC.planMarks]) s.visible = false;
  JC.red.intensity = 0; JC.blue.intensity = 0; JC.spot.intensity = 0; JC.gate.position.x = 0; JC.desk.visible = true;
  JC.neons.forEach((n: any, i: number) => n.flick(t, i)); JC.lamps.forEach((h: any, i: number) => ((h.material as THREE.SpriteMaterial).opacity = 0.85 + 0.15 * Math.sin(t * 3 + i)));
  JC.wig.position.set(0, -50, 0); JC.suv.pose(0); JC.man.head.rotation.set(0, 0, 0); JC.man.body.position.y = 0; JC.lawyer.armR.rotation.set(0, 0, 0);
  // searchlight sweep (always alive at the prison)
  const a = Math.sin(t * 0.55) * 0.9, tgt: Vec3 = [-13 + 1.2 + Math.sin(a) * 18, 0, -7 + Math.cos(a) * 14]; jcSearch(tgt);
};
const jcSearch = (tgt: Vec3) => { JC.sl.target.position.set(...tgt); const p = JC.sl.position, d = new THREE.Vector3(tgt[0] - p.x, tgt[1] - p.y, tgt[2] - p.z), L = d.length();
  JC.slBeam.position.set(p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2); JC.slBeam.scale.set(1, L / 30, 1); JC.slBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); };
const jcLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0, shake = 0) => { JC.st.look([pos[0] + Math.sin(t * 0.8) * 0.03 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 1.1) * 0.02 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
  const m = JC.moon; m.position.set(target[0] - 18, target[1] + 40, target[2] - 6); m.target.position.set(...target); };
// rain around a point (and splashes on the ground)
const jcRain = (t: number, c: Vec3, k = 1, R = 26) => { const Rn = JC.rain; Rn.visible = k > 0.01; JC.splash.visible = Rn.visible; if (!Rn.visible) return;
  for (let i = 0; i < 1100; i++) { const ph = jcFr(t * 1.7 + i * 0.754877), x = c[0] + (jcFr(i * 0.618034) - 0.5) * R, z = c[2] + (jcFr(i * 0.381966) - 0.5) * R; Rn.put(i, x, c[1] + 13 - ph * 13, z, 1, 1, 1, 0.15, 0, 0); } Rn.done();
  for (let i = 0; i < 200; i++) { const ph = jcFr(t * 2.3 + i * 0.618034), x = c[0] + (jcFr(i * 0.1234 + 0.3) - 0.5) * R * 0.6, z = c[2] + (jcFr(i * 0.5678 + 0.1) - 0.5) * R * 0.6; JC.splash.put(i, x, c[1] + 0.03, z, 0.3 + ph * 2.2, 0.3 + ph * 2.2, 1, -Math.PI / 2, 0, 0); } JC.splash.done(); };
const jcSiren = (t: number, k: number, p: Vec3) => { const f = Math.floor(t * 6) % 2; JC.red.intensity = k * (f ? 40 : 4); JC.blue.intensity = k * (f ? 4 : 40); JC.red.position.set(p[0] - 1.5, p[1] + 2.5, p[2]); JC.blue.position.set(p[0] + 1.5, p[1] + 2.5, p[2]);
  JC.police.forEach((c: any) => { c.bar.forEach((b: THREE.Mesh, i: number) => ((b.material as THREE.MeshStandardMaterial).emissiveIntensity = (i === f ? 6 : 0.4) * Math.max(0.1, k))); c.halos.forEach((h: THREE.Sprite, i: number) => ((h.material as THREE.SpriteMaterial).opacity = i === f ? k : 0.1 * k)); }); };
const jcManAt = (t: number, p: Vec3, ry = 0, walk = 0, who = JC.man, run = 0, armUp = 0) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(t, walk, armUp, run); };
// the desk lamp on, over a point in the studio (k = strength)
const jcLamp = (k = 1, at: Vec3 = [0, 0, 0], h = 3.4) => { const S = JC_S; JC.spot.intensity = 70 * k; JC.spot.position.set(S[0] + at[0], h, S[2] + at[2] + 0.3); JC.spot.target.position.set(S[0] + at[0], 0.9, S[2] + at[2]);
  JC.bulb.visible = true; JC.bulb.position.set(S[0] + at[0], h, S[2] + at[2] + 0.3); JC.beam.visible = k > 0.05; JC.beam.position.set(S[0] + at[0], h - 2.95, S[2] + at[2] + 0.3); (JC.beam.material as THREE.MeshBasicMaterial).opacity = 0.06 * k; };
const jcS = (x: number, y: number, z: number): Vec3 => [JC_S[0] + x, JC_S[1] + y, JC_S[2] + z];
const jcBillsRain = (t: number, c: Vec3, k: number, spread = 5, h = 7) => { const B = JC.bills; B.visible = k > 0.01; if (!B.visible) return;
  for (let i = 0; i < 260; i++) { const ph = jcFr(t * 0.35 + i * 0.618034); B.put(i, c[0] + (jcFr(i * 0.7548) - 0.5) * spread + 0.3 * Math.sin(t * 2 + i), c[1] + h - ph * h, c[2] + (jcFr(i * 0.3819) - 0.5) * spread, 1, 1, 1, t * 2 + i, t * 1.3 + i * 2, i); } B.done(); };
// a pile of cash stacks growing to n
const jcCash = (n: number, c: Vec3, cols = 8) => { const P = JC.stacks; P.visible = n > 0; let i = 0;
  for (let layer = 0; layer < 12 && i < 160; layer++) { const side = Math.max(1, cols - Math.floor(layer / 2)); for (let a = 0; a < side && i < 160; a++) for (let b = 0; b < 2 && i < 160; b++) {
    if (i < n) P.put(i, c[0] + (a - side / 2) * 0.33, c[1] + 0.06 + layer * 0.125, c[2] + b * 0.15, 1, 1, 1, 0, ((a * 7 + b * 3) % 5) * 0.03, 0); else P.hide(i); i++; } }
  for (; i < 160; i++) P.hide(i); P.done(); };
const jcShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = jcInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const JC_TESTS = [
  { id: 'test-gate', fn(t: number, u: number, s: Scene) { JC.gate.position.x = 7.2 * p3Ramp(t, s.t0 + 0.2, s.t1); jcManAt(t, [0, 0, p3Lerp(-16, -6, u)], 0, 1); jcLook([2.5, 1.2, 8], [0, 3.6, -9], 42, t); jcRain(t, [0, 0, 0]); } },
  { id: 'test-cell', fn(t: number, u: number, s: Scene) { const C = JC_C; jcManAt(t, jcAdd(C, -1.2, 0, -0.6), 0.4); jcLook(jcAdd(C, 1.6, 1.8, 6.2), jcAdd(C, -0.5, 1.8, -1), 42, t); } },
  { id: 'test-studio', fn(t: number, u: number, s: Scene) { jcLamp(1, [0, 0, 0]); JC.order.visible = true; JC.order.position.set(...jcS(-0.5, 1.06, 0.1)); JC.order.rotation.set(-Math.PI / 2, 0, 0.15); JC.orderTex.paint('3|1');
    JC.typer.visible = true; JC.typer.position.set(...jcS(0.9, 1.05, -0.1)); jcCash(90, jcS(-2.6, 0, 1.4)); jcLook(jcS(0, 2.9, 3.6), jcS(0, 1.1, 0), 40, t); } },
  { id: 'test-sea', fn(t: number, u: number, s: Scene) { const E = JC_SEA, z = (t - s.t0) * 22; JC.boat.visible = true; JC.boat.position.set(E[0], 0.25, E[2] - z); JC.boat.rotation.y = Math.PI; jcLook(jcAdd(E, 7, 3.2, 9 - z), jcAdd(E, 0, 1, -4 - z), 42, t); } },
  { id: 'test-city', fn(t: number, u: number, s: Scene) { const D = JC_CITY, z = -20 - (t - s.t0) * 20; JC.suv.visible = true; JC.suv.position.set(D[0] - 2.5, 0, z); JC.suv.rotation.y = Math.PI; JC.suv.pose(z);
    JC.police.forEach((c: any, i: number) => { c.visible = true; c.position.set(D[0] + (i ? 2 : -1.5), 0, z + 10 + i * 6); c.rotation.y = Math.PI; }); jcSiren(t, 1, [D[0], 0, z + 10]); jcLook([D[0] + 3, 2.2, z + 22], [D[0], 1.5, z], 44, t); jcRain(t, [D[0], 0, z + 12], 0.7); } },
  { id: 'test-sj', fn(t: number, u: number, s: Scene) { const J = JC_SJ; jcManAt(t, jcAdd(J, 0, 0, -6), Math.PI, 1); JC.wig.position.set(J[0], 1.78, J[2] - 6); JC.agents.forEach((a: any, i: number) => jcManAt(t, jcAdd(J, -1.5 + i, 0, 3 + i % 2), Math.PI, 1, a)); jcLook(jcAdd(J, 2, 2.2, 12), jcAdd(J, 0, 1.4, -4), 42, t); } },
  { id: 'test-map', fn(t: number, u: number, s: Scene) { jcLook([JC_M[0], 7.8, 23], [JC_M[0], 7.8, 0], 40, t); } },
];
jcShots(JC_TESTS, (t, u, shot, s) => { jcRest(t); shot.fn(t, u, s); });
