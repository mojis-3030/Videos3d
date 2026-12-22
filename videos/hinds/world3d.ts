// World of "Houdini Hinds" (3D, faceless silhouettes, crime-noir sets). Every name starts with "hd".
// Sets: prison wall (origin) + corridor of doors (z -40), cell (x -60), studio/desk (x 60), map (x 120), Ireland car lot (x -300),
// London street at night (x 300, along z), courtroom (x 500), airport (x 700). People are always faceless silhouettes.
const HD: any = {};
const HD_C: Vec3 = [-60, 0, 0], HD_S: Vec3 = [60, 0, 0], HD_M: Vec3 = [120, 0, 0], HD_IR: Vec3 = [-300, 0, 0], HD_L: Vec3 = [300, 0, 0], HD_CT: Vec3 = [500, 0, 0], HD_AP: Vec3 = [700, 0, 0], HD_COR: Vec3 = [0, 0, -40];
const hdFr = (x: number) => x - Math.floor(x);
const hdMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const hdAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const hdK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const hdPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const HD_FONT = 'Inter, "DejaVu Sans", Arial, sans-serif';
const hdTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const hdTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight = 900, align: CanvasTextAlign = 'center', font = HD_FONT) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// a canvas texture that repaints only when its key changes
const hdLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } });
};

// ---- materials
const hdGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const hdWet = (key: string, base: string, sc = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.15 }), 'hd-wet-' + key, { bump: 0.025,
  roughness: 'roughnessFactor = mix(0.8, 0.04, p3Rough);', color: `
  vec2 p = p3World.xz * ${sc.toFixed(3)}; float n = p3F(p * 0.8), g = p3N(p * 45.0), cr = smoothstep(0.025, 0.0, abs(p3N(p * 2.2) - 0.5));
  vec3 c = vec3(${base}) * (0.72 + 0.5 * n) * (0.85 + 0.25 * g) * (1.0 - cr * 0.45);
  p3Rough = smoothstep(0.5, 0.66, p3F(p * 0.35 + 7.0)); c *= mix(1.0, 0.5, p3Rough);
  diffuseColor.rgb = c; p3Ht = g * 0.5 + n * 0.3 - cr * 0.4;` });
const hdWall = (key: string, base: string, rows = 1.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'hd-wall-' + key, { bump: 0.03, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.9), f = p3N(p * 28.0);
  float seam = max(step(0.965, fract(p.y / ${rows.toFixed(2)})), step(0.985, fract(p.x / 3.0)));
  float streak = p3N(vec2(p.x * 3.0, p.y * 0.2)) * smoothstep(9.0, 2.0, p.y) * smoothstep(0.3, 0.7, p3N(vec2(p.x * 0.7, 3.0)));
  vec3 c = vec3(${base}) * (0.68 + 0.45 * n) * (0.86 + 0.22 * f); c *= 1.0 - 0.35 * seam; c *= 1.0 - 0.45 * streak;
  diffuseColor.rgb = c; p3Ht = n * 0.5 + f * 0.5 - seam * 0.8;` });
const hdSteel = () => HD.steelM = HD.steelM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.75 }), 'hd-steel', { bump: 0.012,
  roughness: 'roughnessFactor = mix(0.3, 0.95, p3Rough);', color: `
  float r = smoothstep(0.5, 0.78, p3F(p3World.xy * 2.6 + p3World.zy * 1.7)); p3Rough = r;
  diffuseColor.rgb = mix(vec3(0.34, 0.36, 0.4), vec3(0.4, 0.19, 0.08), r) * (0.85 + 0.2 * p3N(p3World.xy * 40.0)); p3Ht = r;` });
const hdWood = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }), 'hd-wood-' + key, { bump: 0.008, color: `
  vec2 p = p3World.xz + p3World.zy * 0.3; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.2) * 6.0), plank = step(0.97, fract(p.y * 1.6));
  vec3 c = vec3(${base}) * (0.75 + 0.3 * smoothstep(0.2, 0.8, rings)) * (1.0 - 0.4 * plank); diffuseColor.rgb = c; p3Ht = rings * 0.3 - plank;` });
const hdWinMat = (key: string, base: string, lit: string, on = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 }), 'hd-win-' + key, { glow: true, color: `
  vec2 q = vec2(p3World.x + p3World.z, p3World.y); vec2 cl = floor(q / vec2(1.6, 1.4)), f = fract(q / vec2(1.6, 1.4));
  float win = step(0.18, f.x) * step(f.x, 0.82) * step(0.25, f.y) * step(f.y, 0.8), lt = step(${(1 - on).toFixed(2)}, p3H1(cl));
  vec3 wall = vec3(${base}) * (0.75 + 0.35 * p3F(q * 0.5));
  vec3 wc = vec3(${lit}) * (0.45 + 0.6 * p3H1(cl + 3.0));
  diffuseColor.rgb = mix(wall, mix(vec3(0.03, 0.04, 0.06), wc * 0.4, lt), win); p3Glow = wc * win * lt * 1.4;` });
const hdCobble = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.1 }), 'hd-cobble', { bump: 0.05,
  roughness: 'roughnessFactor = mix(0.55, 0.12, p3Rough);', color: `
  vec2 p = p3World.xz * vec2(3.2, 1.8); p.x += step(1.0, mod(floor(p.y), 2.0)) * 0.5; vec2 f = fract(p), id = floor(p);
  float e = min(min(f.x, 1.0 - f.x) * 1.8, min(f.y, 1.0 - f.y)); float stone = smoothstep(0.02, 0.12, e);
  vec3 c = mix(vec3(0.06, 0.07, 0.09), vec3(0.2, 0.32, 0.42) * (0.75 + 0.5 * p3H1(id)), stone) * (0.85 + 0.2 * p3N(p3World.xz * 30.0));
  p3Rough = stone * smoothstep(0.4, 0.7, p3F(p3World.xz * 0.3)); diffuseColor.rgb = c; p3Ht = stone * (0.6 + 0.4 * p3H1(id));` });
const hdSeaMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.35 }), 'hd-sea', { uniforms: { uT: P3_T }, bump: 0.08, color: `
  vec2 p = p3World.xz; float w = p3F(p * 0.18 + vec2(uT * 0.12, uT * 0.05)) * 0.6 + p3N(p * 1.1 - vec2(0.0, uT * 0.7)) * 0.3 + p3N(p * 4.0 + uT) * 0.1;
  float foam = smoothstep(0.74, 0.86, w);
  vec3 c = mix(vec3(0.004, 0.02, 0.05), vec3(0.02, 0.07, 0.14), w); c = mix(c, vec3(0.5, 0.6, 0.75), foam * 0.45);
  diffuseColor.rgb = c; p3Ht = w;` });
const hdPaperM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide });
const hdSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), hdPaperM(tex)); m.castShadow = true; return m; };

// ---- sprites (glows, halos)
const hdSprite = (tex: THREE.Texture, w: number, h: number, additive = false, depth = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = depth ? 5 : 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const hdSoftT: Record<string, THREE.Texture> = {};
const hdSoft = (rgb: string, core = 1) => hdSoftT[rgb + core] = hdSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const hdHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = hdSprite(hdSoft(rgb, core), size, size, true, true); s.position.set(...p); return s; };
const hdSet = (s: THREE.Sprite, p: Vec3, sx: number, sy: number, op: number) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(sx, sy, 1); (s.material as THREE.SpriteMaterial).opacity = op; };
const hdBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// neon sign: glowing text on a dark board, plus a colored halo
const hdNeon = (text: string, col: string, rgb: string, h = 1.2, board = true) => {
  const font = `900 150px ${HD_FONT}`, m = document.createElement('canvas').getContext('2d')!; m.font = font; const W = Math.ceil(m.measureText(text).width) + 120, H = 240;
  const tex = hdTex(W, H, (c) => { c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 40; c.lineWidth = 10; c.strokeStyle = col; c.strokeText(text, W / 2, H / 2);
    c.shadowBlur = 12; c.fillStyle = '#ffffff'; c.globalAlpha = 0.9; c.fillText(text, W / 2, H / 2); });
  const w = h * W / H, g = new THREE.Group();
  if (board) g.add(p3Mesh(p3Box(w * 1.02, h * 1.05, 0.08), p3Std('#0a0b10', 0.5, 0.4), { p: [0, 0, -0.06] }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); g.add(face);
  const halo = hdSprite(hdSoft(rgb, 0.55), w * 1.5, h * 3.2, true, true); halo.position.z = 0.2; g.add(halo);
  return Object.assign(g, { face, halo, flick(t: number, seed: number) { const on = (Math.sin(t * 23 + seed * 7) > -0.97 ? 1 : 0.25) * (0.9 + 0.1 * Math.sin(t * 9 + seed)); (face.material as THREE.MeshBasicMaterial).opacity = on; (halo.material as THREE.SpriteMaterial).opacity = on * 0.9; } });
};

// ---- people: faceless silhouettes. .pose(t, walk 0..1, armUp, run 0..1)
const hdMan = (suit: THREE.Material, hat: 'none' | 'cap' | 'fedora' = 'none', skin?: THREE.Material) => {
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group(), body = new THREE.Group();
  legL.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 4, 10), suit, { p: [0, -0.42, 0] })); legR.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 4, 10), suit, { p: [0, -0.42, 0] }));
  legL.position.set(-0.11, 0.92, 0); legR.position.set(0.11, 0.92, 0);
  armL.add(p3Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 4, 10), suit, { p: [0, -0.33, 0] })); armR.add(p3Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 4, 10), suit, { p: [0, -0.33, 0] }));
  armL.position.set(-0.29, 1.5, 0); armR.position.set(0.29, 1.5, 0);
  const torso = p3Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 6, 14), suit, { p: [0, 1.25, 0], s: [1, 1, 0.72] });
  const head = p3Mesh(new THREE.SphereGeometry(0.13, 20, 16), skin || suit, { p: [0, 1.74, 0], s: [0.9, 1.05, 0.95] });
  body.add(torso, armL, armR, head);
  for (const q of [-1, 1]) body.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.12, 4, 10), suit, { p: [q * 0.2, 1.47, 0], r: [0, 0, Math.PI / 2 - q * 0.15] }));   // shoulders: a raised arm stays attached
  if (hat === 'fedora') body.add(p3Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.015, 24), suit, { p: [0, 1.83, 0] }), p3Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.13, 20), suit, { p: [0, 1.9, 0] }));
  if (hat === 'cap') body.add(p3Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 18), suit, { p: [0, 1.87, 0] }), p3Mesh(p3Box(0.2, 0.012, 0.12), suit, { p: [0, 1.84, 0.12] }));
  const g = p3Group(legL, legR, body); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { armR, armL, legL, legR, body, head, pose(t: number, walk = 0, armUp = 0, run = 0) {
    const f = run ? 11 : 7, a = Math.sin(t * f) * (0.5 * walk + 0.5 * run); legL.rotation.x = a; legR.rotation.x = -a; armL.rotation.x = -a * (0.7 + run); armR.rotation.x = a * (0.7 + run) - armUp * 1.3;
    body.rotation.x = 0.25 * run; body.position.y = run * 0.05 * Math.abs(Math.sin(t * f)); armL.rotation.z = -0.15 * run; armR.rotation.z = 0.15 * run;
  } });
};
const hdCar = (col: string, police = false) => {
  const m = p3Std(col, 0.25, 0.5), glass = new THREE.MeshStandardMaterial({ color: '#0d1320', roughness: 0.05, metalness: 0.9 });
  const g = p3Group(p3Mesh(p3Box(1.8, 0.65, 4.4), m, { p: [0, 0.65, 0] }), p3Mesh(p3Box(1.6, 0.55, 2.2), glass, { p: [0, 1.25, -0.2] }));
  for (const x of [-0.8, 0.8]) for (const z of [-1.4, 1.4]) { const w = hdWheel(0.33); w.position.set(x, 0.33, z); g.add(w); }
  for (const x of [-0.65, 0.65]) g.add(p3Mesh(p3Box(0.35, 0.12, 0.05), hdGlow('#ff2020', 2.5), { p: [x, 0.8, -2.22] }), p3Mesh(p3Box(0.35, 0.12, 0.05), hdGlow('#fff3d0', 3), { p: [x, 0.8, 2.22] }));
  let bar: THREE.Mesh[] = [], halos: THREE.Sprite[] = [];
  if (police) { g.add(p3Mesh(p3Box(1.82, 0.3, 2.0), p3Std('#f2f2f2', 0.3), { p: [0, 0.75, 0.1] }));
    bar = [hdGlow('#ff1030', 4), hdGlow('#1060ff', 4)].map((mm, i) => { const b = p3Mesh(p3Box(0.6, 0.14, 0.25), mm, { p: [i ? 0.35 : -0.35, 1.6, -0.2] }); g.add(b); return b; });
    halos = ['255,30,50', '40,100,255'].map((c, i) => { const s = hdHalo(c, [i ? 0.4 : -0.4, 1.65, -0.2], 3.2, 0.9); g.add(s); return s; }); }
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { bar, halos });
};
const hdWheel = (r = 0.4) => p3Group(p3Mesh(new THREE.CylinderGeometry(r, r, 0.3, 22), p3Std('#0d0d10', 0.85), { r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.32, 14), p3Std('#a8adb5', 0.25, 0.9), { r: [0, 0, Math.PI / 2] }));

// ---- props
const hdWig = () => { const wm = p3Std('#eeeae0', 0.95); const g = p3Group(p3Mesh(new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), wm, { s: [1, 1, 1.05] }));
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) g.add(p3Mesh(new THREE.TorusGeometry(0.045, 0.022, 6, 12), wm, { p: [s * 0.15, -0.04 - r * 0.075, -0.02], r: [0, Math.PI / 2, 0] }));
  g.add(p3Mesh(p3Box(0.22, 0.1, 0.06), wm, { p: [0, -0.14, -0.13] })); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const hdSafe = () => { const met = p3Std('#24382e', 0.35, 0.7), brass = p3Std('#d4a83a', 0.25, 0.9);
  const body = p3Mesh(p3Box(1.5, 1.7, 1.3), met, { p: [0, 0.85, 0] }), inner = p3Mesh(p3Box(1.3, 1.5, 0.05), p3Std('#0c0d0f', 0.8), { p: [0, 0.85, 0.63] });
  const door = new THREE.Group(); door.position.set(-0.7, 0.85, 0.66); door.add(p3Mesh(p3Box(1.4, 1.6, 0.12), met, { p: [0.7, 0, 0.06] }),
    p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 28), brass, { p: [0.7, 0.15, 0.15], r: [Math.PI / 2, 0, 0] }));
  const wheel = p3Group(...[0, 1, 2].map((i) => p3Mesh(p3Box(0.5, 0.04, 0.04), brass, { r: [0, 0, i * 1.047] }))); wheel.position.set(0.7, -0.35, 0.16); door.add(wheel);
  const g = p3Group(body, inner, door); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { pose(open: number, spin = 0) { door.rotation.y = -1.9 * open; wheel.rotation.z = spin; } }); };
const hdMagnifier = () => { const g = p3Group(p3Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 32), p3Std('#c9a24a', 0.3, 0.9)), p3Mesh(new THREE.CircleGeometry(0.29, 32), new THREE.MeshStandardMaterial({ color: '#cfe6ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.25 })),
  p3Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 12), p3Std('#3a2210', 0.5), { p: [0, -0.6, 0] })); return g; };
const hdLeg = () => { const cloth = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'hd-cloth', { bump: 0.02, color: `
  vec2 p = vec2(atan(p3Pos.x, p3Pos.z) * 3.0, p3Pos.y); float hb = step(0.5, fract((p.x + p.y) * 4.0)); vec3 c = mix(vec3(0.085, 0.09, 0.12), vec3(0.11, 0.115, 0.15), hb) * (0.85 + 0.2 * p3N(p * 20.0)); diffuseColor.rgb = c; p3Ht = hb;` });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.33, 0.37, 2.4, 32), cloth, { p: [0, 1.4, 0] }), p3Mesh(new THREE.TorusGeometry(0.37, 0.07, 10, 32), cloth, { p: [0, 0.25, 0], r: [Math.PI / 2, 0, 0] }),
    p3Mesh(p3Box(0.5, 0.25, 1.0), p3Std('#120c08', 0.3, 0.2), { p: [0, 0.12, 0.25] })); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const hdPadlock = () => { const brass = p3Std('#d9ad3c', 0.22, 0.95), steel = p3Std('#c4c9d1', 0.2, 1);
  const shackle = p3Mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 24, Math.PI), steel, { p: [0, 0.3, 0] }); const legs = [-0.22, 0.22].map((x) => p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 10), steel, { p: [x, 0.2, 0] }));
  const sh = p3Group(shackle, ...legs); const g = p3Group(p3Mesh(p3Box(0.62, 0.5, 0.22), brass, { p: [0, -0.1, 0] }), p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), p3Std('#111', 0.5), { p: [0, -0.2, 0.12], r: [Math.PI / 2, 0, 0] }), sh);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { pose(open: number) { sh.position.y = 0.18 * open; } }); };
const hdClock = () => { const face = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ map: hdTex(512, 512, (c) => { c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(256, 256, 250, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#15161c'; c.lineWidth = 14; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillStyle = '#15161c'; c.save(); c.translate(256 + Math.sin(a) * 205, 256 - Math.cos(a) * 205); c.rotate(a); c.fillRect(-6, -22, 12, 44); c.restore(); } }), roughness: 0.6 }));
  const hm = p3Std('#15161c', 0.4); const hh = p3Group(p3Mesh(p3Box(0.08, 0.5, 0.02), hm, { p: [0, 0.22, 0.02] })), mm = p3Group(p3Mesh(p3Box(0.05, 0.8, 0.02), p3Std('#b3262d', 0.4), { p: [0, 0.36, 0.03] }));
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.12, 48), p3Std('#2a2016', 0.4, 0.4), { p: [0, 0, -0.07], r: [Math.PI / 2, 0, 0] }), face, hh, mm);
  return Object.assign(g, { pose(hours: number) { hh.rotation.z = -hours * Math.PI / 6; mm.rotation.z = -hours * Math.PI * 2; } }); };
const hdBus = () => { const red = p3Std('#b3171c', 0.35, 0.3), dark = p3Std('#111', 0.6); const win = hdGlow('#ffcf8a', 1.4);
  const g = p3Group(p3Mesh(p3Box(2.4, 1.9, 8.2), red, { p: [0, 1.45, 0] }), p3Mesh(p3Box(2.4, 1.8, 8.0), red, { p: [0, 3.35, -0.1] }), p3Mesh(p3Box(2.42, 0.12, 8.1), p3Std('#e8e0c8', 0.5), { p: [0, 2.42, 0] }));
  for (const s of [-1, 1]) for (const y of [1.85, 3.5]) g.add(p3Mesh(p3Box(0.04, 0.75, 7.2), win, { p: [s * 1.21, y, 0] }));
  g.add(p3Mesh(p3Box(2.0, 0.7, 0.04), win, { p: [0, 3.5, 4.0] }), p3Mesh(p3Box(1.6, 0.3, 0.05), p3Std('#111', 0.4), { p: [0, 4.0, 4.02] }));
  for (const x of [-1.1, 1.1]) for (const z of [2.8, -2.8]) { const w = hdWheel(0.5); w.position.set(x, 0.5, z); g.add(w); }
  for (const x of [-0.8, 0.8]) g.add(p3Mesh(p3Box(0.3, 0.2, 0.05), hdGlow('#fff3d0', 3), { p: [x, 0.9, 4.1] }));
  g.traverse((c: any) => { if (c.isMesh && c.material !== win) c.castShadow = true; }); return g; };
const hdPropPlane = () => { // 1950s propeller airliner, nose at +z
  const w = p3Std('#d9dde3', 0.3, 0.6), blue = p3Std('#1f3f8a', 0.4), dk = p3Std('#1a1c22', 0.5);
  const g = p3Group(p3Mesh(new THREE.CapsuleGeometry(1.0, 9, 8, 20), w, { p: [0, 2.2, 0], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(15, 0.2, 2.2), w, { p: [0, 1.9, 0.6] }),
    p3Mesh(p3Box(5, 0.15, 1.3), w, { p: [0, 2.6, -5.2] }), p3Mesh(p3Box(0.15, 2.2, 1.6), blue, { p: [0, 3.6, -5.2] }), p3Mesh(p3Box(2.05, 0.25, 10), blue, { p: [0, 2.1, 0] }));
  for (const s of [-1, 1]) g.add(p3Mesh(p3Box(0.05, 0.35, 7.5), hdGlow('#ffd99a', 1.2), { p: [s * 1.0, 2.55, 0] }));
  const props: THREE.Group[] = []; for (const x of [-5.2, -2.6, 2.6, 5.2]) { g.add(p3Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.6, 14), w, { p: [x, 1.75, 1.6], r: [Math.PI / 2, 0, 0] }));
    const pr = p3Group(...[0, 1, 2].map((i) => p3Mesh(p3Box(0.1, 1.6, 0.03), dk, { r: [0, 0, i * 2.094] })), p3Mesh(p3Ball(0.14, 10, 8), w)); pr.position.set(x, 1.75, 2.45); g.add(pr); props.push(pr); }
  for (const [x, z] of [[-2.6, 0.6], [2.6, 0.6], [0, 4.5]]) { g.add(p3Rod([x, 0, z], [x, 1.4, z], 0.07, dk)); const wh = hdWheel(0.35); wh.position.set(x, 0.35, z); g.add(wh); }
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { props, spin(t: number, k = 1) { props.forEach((p, i) => (p.rotation.z = t * 25 * k + i)); } }); };
const hdStairs = () => p3Group(...Array.from({ length: 8 }, (_, i) => p3Mesh(p3Box(1.2, 0.08, 0.35), p3Std('#bfc4cc', 0.4, 0.7), { p: [0, 0.2 + i * 0.26, -i * 0.3] })), p3Rod([-0.6, 0, 0], [-0.6, 2.8, -2.4], 0.04, p3Std('#bfc4cc', 0.3, 0.8)), p3Rod([0.6, 0, 0], [0.6, 2.8, -2.4], 0.04, p3Std('#bfc4cc', 0.3, 0.8)));
// paper props
const hdNewsTex = () => hdTex(700, 960, (c) => { c.fillStyle = '#efe9da'; c.fillRect(0, 0, 700, 960); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(120,100,60,${0.03 + (i % 7) * 0.006})`; c.fillRect((i * 263) % 700, (i * 571) % 960, 2, 2); }
  hdTxt(c, 'EL DIARIO', 350, 70, 86, '#141414', 900, 'center', 'Georgia, "DejaVu Serif", serif'); c.fillStyle = '#141414'; c.fillRect(30, 118, 640, 5); c.fillRect(30, 128, 640, 2);
  ['¡HINDS', 'ES', 'CULPABLE!'].forEach((w, i) => hdTxt(c, w, 350, 230 + i * 104, 100, '#101010', 900)); hdTxt(c, 'Habla el detective del caso', 350, 560, 34, '#333', 700, 'center', 'Georgia, "DejaVu Serif", serif');
  c.fillStyle = '#1b1b1b'; c.fillRect(60, 600, 250, 300); c.fillStyle = '#2f2f2f'; c.beginPath(); c.arc(185, 700, 55, 0, Math.PI * 2); c.fill(); c.fillRect(110, 760, 150, 140);
  for (let i = 0; i < 16; i++) { c.fillStyle = '#9a958a'; c.fillRect(340, 610 + i * 18, 300 - (i % 4) * 25, 8); } });
// a sheet that shows a big stamp (key = text|color)
const hdDocTex = () => hdLive(720, 1000, (c, key) => { const [title, stamp, col] = key.split('|');
  c.fillStyle = '#f3efe3'; c.fillRect(0, 0, 720, 1000); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(120,100,60,${0.03 + (i % 7) * 0.006})`; c.fillRect((i * 263) % 720, (i * 571) % 1000, 2, 2); }
  hdTxt(c, 'ALTO TRIBUNAL DE JUSTICIA', 360, 70, 32, '#222', 800, 'center', 'Georgia, "DejaVu Serif", serif'); c.fillStyle = '#222'; c.fillRect(60, 100, 600, 3);
  hdTxt(c, title, 360, 190, 76, '#111', 900, 'center', 'Georgia, "DejaVu Serif", serif'); for (let i = 0; i < 16; i++) { c.fillStyle = '#8f8a7e'; c.fillRect(80, 290 + i * 32, 560 - (i % 4) * 60, 10); }
  if (stamp) { c.save(); c.translate(360, 410); c.rotate(-0.22); c.globalAlpha = 0.9; c.strokeStyle = col; c.lineWidth = 14; c.strokeRect(-300, -95, 600, 190); c.lineWidth = 5; c.strokeRect(-280, -77, 560, 154); hdTxt(c, stamp, 0, 4, stamp.length > 9 ? 62 : 100, col, 900); c.restore(); } });
const hdCountTex = () => hdLive(1024, 512, (c, key) => { const [n, unit] = key.split('|'); c.fillStyle = '#0c0d12'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = '#ffd23a'; c.lineWidth = 12; c.strokeRect(14, 14, 996, 484);
  c.shadowColor = '#ffb020'; c.shadowBlur = 30; hdTxt(c, n, 512, 230, 300, '#ffd23a'); c.shadowBlur = 0; hdTxt(c, unit, 512, 430, 90, '#ffffff'); });
const hdPlacardTex = () => hdTex(800, 300, (c) => { c.fillStyle = '#101014'; c.fillRect(0, 0, 800, 300); c.strokeStyle = '#e8e8e8'; c.lineWidth = 6; c.strokeRect(12, 12, 776, 276);
  hdTxt(c, 'ALFRED HINDS', 400, 110, 90, '#ffffff', 900); hdTxt(c, 'LONDRES  ·  1953', 400, 210, 48, '#ffd23a', 800, 'center', '"DejaVu Sans Mono", monospace'); });
const hdHeightTex = () => hdTex(512, 1024, (c) => { c.fillStyle = '#d9dbe0'; c.fillRect(0, 0, 512, 1024);
  for (let i = 0; i <= 40; i++) { const y = 1024 - i * 25.6; c.fillStyle = '#3a3d44'; c.fillRect(0, y - 2, i % 4 === 0 ? 512 : 140, i % 4 === 0 ? 5 : 3); if (i % 4 === 0 && i) hdTxt(c, String(i * 5), 80, y - 22, 34, '#3a3d44', 800); } });
const hdBoardTex = (txt: string, bg: string, fg: string, w = 1024, h = 256) => hdTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); hdTxt(c, txt, w / 2, h / 2 + 6, h * 0.5, fg, 900); });
const hdBoard = (txt: string, w: number, h: number, bg = '#1d3a2a', fg = '#f4e7c0') => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: hdBoardTex(txt, bg, fg, 1024, Math.round(1024 * h / w)), roughness: 0.6 }));

// ---- the set
const hdInit = (w: World) => {
  if (HD.st) return HD.st;
  const st = HD.st = p3Stage(w, { finish: { sat: 1.22, curve: 0.45, vignette: 0.75, grain: 0.025 }, far: 900 }), scene = st.scene;
  scene.background = new THREE.Color('#04060d'); scene.environmentIntensity = 0.35; scene.fog = new THREE.Fog('#0a0f1e', 30, 170); w.renderer.toneMappingExposure = 1.05;
  HD.hemi = new THREE.HemisphereLight('#4a5a8a', '#0b0b12', 0.6); scene.add(HD.hemi);
  const moon = HD.moon = new THREE.DirectionalLight('#a9bdff', 1.5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 }); moon.shadow.bias = -0.0005; scene.add(moon, moon.target);
  const steel = hdSteel();
  // ===== PRISON (origin): Victorian gatehouse with two stone turrets and oak doors, 6 m brick wall with iron spikes, lanterns, a big moon
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), hdCobble()); yard.rotation.x = -Math.PI / 2; yard.position.z = -20; yard.receiveShadow = true; scene.add(yard);
  const wallM = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'hd-brick', { bump: 0.04, color: `
    vec2 p = vec2(p3World.x + p3World.z, p3World.y) * vec2(2.6, 5.4); p.x += step(1.0, mod(floor(p.y), 2.0)) * 0.5; vec2 f = fract(p), id = floor(p);
    float mortar = 1.0 - smoothstep(0.03, 0.09, min(min(f.x, 1.0 - f.x) * 0.55, min(f.y, 1.0 - f.y)));
    vec3 b = vec3(0.36, 0.17, 0.11) * (0.7 + 0.55 * p3H1(id)) * (0.85 + 0.25 * p3N(p3World.xy * 9.0));
    float streak = p3N(vec2(p3World.x * 3.0, p3World.y * 0.2)) * smoothstep(6.0, 1.0, p3World.y) * 0.4;
    diffuseColor.rgb = mix(b, vec3(0.32, 0.31, 0.29), mortar) * (1.0 - streak); p3Ht = 1.0 - mortar;` });
  HD.wallM = wallM; const stoneM = hdWall('sandstone', '0.56, 0.52, 0.44', 0.9), coping = p3Std('#8f8a7c', 0.85);
  for (const s of [-1, 1]) { const wl = p3Mesh(p3Box(36, 6, 1.2), wallM, { p: [s * 24, 3, -10] }); wl.receiveShadow = true; scene.add(wl); scene.add(p3Mesh(p3Box(36, 0.3, 1.5), coping, { p: [s * 24, 6.15, -10] })); }
  const spikes = p3Swarm(140, new THREE.ConeGeometry(0.05, 0.6, 6), p3Std('#16171a', 0.4, 0.8)); for (let k = 0; k < 140; k++) spikes.put(k, (k < 70 ? -1 : 1) * (6.4 + (k % 70) * 0.5), 6.6, -10, 1); spikes.done(); scene.add(spikes);
  // gatehouse: stone front, arched opening, two round turrets with battlements
  const G = new THREE.Group(); G.position.set(0, 0, -10); scene.add(G);
  G.add(p3Mesh(p3Box(4.0, 9, 2.4), stoneM, { p: [-4, 4.5, 0] }), p3Mesh(p3Box(4.0, 9, 2.4), stoneM, { p: [4, 4.5, 0] }), p3Mesh(p3Box(4.0, 3.2, 2.4), stoneM, { p: [0, 7.4, 0] }));
  G.add(p3Mesh(p3Extruded([...Array.from({ length: 17 }, (_, q) => { const a = Math.PI - q * Math.PI / 16; return [Math.cos(a) * 2.02, 3.9 + Math.sin(a) * 1.85]; }), [2.02, 5.95], [-2.02, 5.95]], 2.3), stoneM));
  G.add(p3Mesh(new THREE.TorusGeometry(2.05, 0.18, 8, 24, Math.PI), p3Std('#b9b09a', 0.8), { p: [0, 3.9, 1.22] }));
  for (const x of [-6.6, 6.6]) { G.add(p3Mesh(new THREE.CylinderGeometry(2.0, 2.2, 12, 24), stoneM, { p: [x, 6, 0] }), p3Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.5, 24), coping, { p: [x, 12.2, 0] }));
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; G.add(p3Mesh(p3Box(0.7, 0.8, 0.5), stoneM, { p: [x + Math.cos(a) * 2.05, 12.8, Math.sin(a) * 2.05], r: [0, -a, 0] })); }
    for (const y of [5, 8.5]) G.add(p3Mesh(p3Box(0.35, 1.1, 0.1), hdGlow('#ffcf7a', 1.6), { p: [x, y, 2.18] })); }
  for (let k = 0; k < 6; k++) G.add(p3Mesh(p3Box(0.9, 0.8, 0.6), stoneM, { p: [-5 + k * 2, 9.4, 1.0] }));
  G.add(p3Mesh(p3Box(4.4, 0.9, 0.12), new THREE.MeshStandardMaterial({ map: hdTex(1024, 192, (c) => { c.fillStyle = '#6f6857'; c.fillRect(0, 0, 1024, 192); c.strokeStyle = '#3f3a30'; c.lineWidth = 10; c.strokeRect(10, 10, 1004, 172);
    hdTxt(c, 'H.M. PRISON', 512, 100, 110, '#2a261e', 900, 'center', 'Georgia, "DejaVu Serif", serif'); }), roughness: 0.9 }), { p: [0, 7.6, 1.26] }));
  // oak doors that swing open (HD.gate.pose(k))
  const oak = hdWood('oak', '0.22, 0.13, 0.07'), iron = p3Std('#1b1c1f', 0.5, 0.7);
  const leaf = (s: number) => { const piv = new THREE.Group(); piv.position.set(s * 2.0, 0, 0.6); const L = p3Group(p3Mesh(p3Box(2.0, 5.0, 0.18), oak, { p: [-s * 1.0, 2.5, 0] }));
    for (const y of [0.8, 2.5, 4.2]) L.add(p3Mesh(p3Box(2.0, 0.14, 0.22), iron, { p: [-s * 1.0, y, 0.02] }));
    for (let i = 0; i < 12; i++) L.add(p3Mesh(p3Ball(0.04, 6, 4), iron, { p: [-s * (0.3 + (i % 4) * 0.45), 1.3 + Math.floor(i / 4) * 1.2, 0.11] }));
    piv.add(L); L.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return piv; };
  const lv = [leaf(-1), leaf(1)]; G.add(...lv); HD.gateGlow = p3Mesh(p3Box(4.0, 5.8, 0.1), hdGlow('#ffcf8a', 0.25), { p: [0, 2.9, -0.9] }); G.add(HD.gateGlow);
  HD.gate = Object.assign(G, { pose(k: number) { lv[0].rotation.y = -1.6 * k; lv[1].rotation.y = 1.6 * k; } });
  HD.lanterns = []; for (const x of [-2.6, 2.6]) { G.add(p3Rod([x, 5.8, 1.2], [x, 5.8, 1.7], 0.04, iron), p3Mesh(p3Box(0.35, 0.5, 0.35), hdGlow('#ffc56a', 3.5), { p: [x, 5.5, 1.75] }), p3Mesh(p3Cone(0.3, 0.3, 4), iron, { p: [x, 5.9, 1.75], r: [0, Math.PI / 4, 0] }));
    const h = hdHalo('255,200,110', [x, 5.5, -8.2], 3.6, 0.85); scene.add(h); HD.lanterns.push(h); }
  HD.gateSpot = new THREE.PointLight('#ffc27a', 60, 18, 1.4); HD.gateSpot.position.set(0, 5.5, -7.5); scene.add(HD.gateSpot);
  HD.moonS = hdHalo('225,232,255', [-30, 55, -150], 30, 1); (HD.moonS.material as THREE.SpriteMaterial).fog = false; scene.add(HD.moonS);
  scene.add(Object.assign(p3Mesh(new THREE.CircleGeometry(7, 40), new THREE.MeshBasicMaterial({ color: '#f2f0e6', fog: false, toneMapped: false }), { p: [-30, 55, -151], shadow: false })));
  HD.clouds = p3Swarm(14, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hdSoft('60,70,95', 0.9), transparent: true, opacity: 0.8, depthWrite: false, fog: false })); scene.add(HD.clouds);
  for (let i = 0; i < 14; i++) HD.clouds.put(i, -60 + i * 9, 40 + hdFr(i * 0.618) * 25, -140 + hdFr(i * 0.37) * 6, 30, 7, 1); HD.clouds.done();
  scene.add(p3Mesh(p3Box(50, 12, 10), hdWinMat('block', '0.3, 0.16, 0.11', '0.75, 0.55, 0.3', 0.3), { p: [0, 6, -24] }), p3Mesh(p3Box(50.5, 0.6, 10.5), coping, { p: [0, 12.2, -24] }));
  for (let k = 0; k < 6; k++) scene.add(p3Mesh(p3Box(0.9, 3, 0.9), wallM, { p: [-20 + k * 8, 13.5, -24] }));
  HD.rain = p3Swarm(1100, p3Box(0.008, 0.55, 0.008), new THREE.MeshBasicMaterial({ color: '#a9bcff', transparent: true, opacity: 0.25, depthWrite: false })); scene.add(HD.rain);
  HD.splash = p3Swarm(200, new THREE.RingGeometry(0.02, 0.05, 10), new THREE.MeshBasicMaterial({ color: '#c9d6ff', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); scene.add(HD.splash);
  // ===== people
  const suit = p3Std('#0b0b0f', 0.45, 0.2);
  HD.man = hdMan(suit); scene.add(HD.man);                                          // Hinds: black faceless silhouette
  HD.det = hdMan(p3Std('#4a4236', 0.7), 'fedora', p3Std('#121214', 0.6)); scene.add(HD.det);   // the detective: trench coat + fedora
  HD.det.add(p3Mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.75, 16), p3Std('#4a4236', 0.7), { p: [0, 0.95, 0] }));             // coat skirt
  HD.guards = Array.from({ length: 4 }, () => { const a = hdMan(p3Std('#1c2740', 0.6), 'cap', p3Std('#121520', 0.6)); scene.add(a); return a; });
  HD.judges = Array.from({ length: 3 }, () => { const j = hdMan(p3Std('#101012', 0.7), 'none', p3Std('#141418', 0.6)); const wg = hdWig(); wg.position.y = 1.76; j.body.add(wg); scene.add(j); return j; });
  HD.jury = Array.from({ length: 12 }, (_, i) => { const p = hdMan(p3Std(['#3a2c2c', '#26303a', '#2e2e22', '#2c2c36', '#3a3226', '#22301f'][i % 6], 0.7)); scene.add(p); return p; });
  // ===== CORRIDOR OF DOORS (x -60, z -40, along -z)
  const R = HD_COR; const cfl = new THREE.Mesh(new THREE.PlaneGeometry(8, 40), hdWet('corfloor', '0.22, 0.22, 0.23', 1.0)); cfl.rotation.x = -Math.PI / 2; cfl.position.set(R[0], 0.01, R[2] - 12); cfl.receiveShadow = true; scene.add(cfl);
  const corM = hdWall('cor', '0.44, 0.44, 0.42', 0.8); for (const s of [-1, 1]) scene.add(p3Mesh(p3Box(0.3, 4.5, 40), corM, { p: [R[0] + s * 2.4, 2.25, R[2] - 12] }));
  scene.add(p3Mesh(p3Box(5, 0.3, 40), p3Std('#1e2024', 0.8), { p: [R[0], 4.6, R[2] - 12] }));
  scene.add(p3Mesh(p3Box(5, 4.6, 0.3), corM, { p: [R[0], 2.3, R[2] + 7.8] }), p3Mesh(p3Box(5, 4.6, 0.3), corM, { p: [R[0], 2.3, R[2] - 31.8] }));
  HD.doors = []; for (let i = 0; i < 4; i++) { const z = R[2] - 2 - i * 6; scene.add(p3Mesh(p3Box(4.6, 0.5, 0.35), corM, { p: [R[0], 3.8, z] }), p3Mesh(p3Box(0.6, 3.6, 0.35), corM, { p: [R[0] - 2.0, 1.8, z] }), p3Mesh(p3Box(0.6, 3.6, 0.35), corM, { p: [R[0] + 2.0, 1.8, z] }));
    const d = new THREE.Group(); d.position.set(R[0] - 1.7, 0, z); for (let k = 0; k < 8; k++) d.add(p3Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.5, 8), steel, { p: [0.2 + k * 0.42, 1.8, 0] }));
    for (const y of [0.3, 1.8, 3.4]) d.add(p3Mesh(p3Box(3.4, 0.1, 0.1), steel, { p: [1.7, y, 0] })); d.add(p3Mesh(p3Box(0.3, 0.4, 0.2), p3Std('#2a2d33', 0.4, 0.7), { p: [3.1, 1.6, 0.1] })); scene.add(d); HD.doors.push(d);
    const lamp = hdHalo('255,225,170', [R[0], 4.2, z + 2.5], 2.6, 0.7); scene.add(lamp); scene.add(p3Mesh(p3Box(0.5, 0.1, 0.5), hdGlow('#ffe0a8', 3), { p: [R[0], 4.4, z + 2.5] })); }
  HD.corLight = new THREE.PointLight('#ffd9a0', 30, 26, 1.4); HD.corLight.position.set(R[0], 3.8, R[2] - 6); scene.add(HD.corLight);
  // ===== CELL (x -60): Victorian cell, whitewashed brick, barrel vault, small arched window, oak door with a peephole, iron cot, candle
  const C = HD_C, cellM = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'hd-whitebrick', { bump: 0.05, color: `
    vec2 p = vec2(p3World.x + p3World.z, p3World.y) * vec2(2.6, 5.4); p.x += step(1.0, mod(floor(p.y), 2.0)) * 0.5; vec2 f = fract(p), id = floor(p);
    float mortar = 1.0 - smoothstep(0.03, 0.09, min(min(f.x, 1.0 - f.x) * 0.55, min(f.y, 1.0 - f.y)));
    float flake = smoothstep(0.62, 0.7, p3F(p3World.xy * 0.9 + p3World.zy * 0.7)); vec3 b = mix(vec3(0.78, 0.76, 0.7), vec3(0.42, 0.24, 0.16), flake) * (0.88 + 0.16 * p3H1(id));
    float damp = smoothstep(1.4, 0.0, p3World.y) * 0.35; diffuseColor.rgb = mix(b, vec3(0.5, 0.48, 0.44), mortar * 0.8) * (1.0 - damp); p3Ht = 1.0 - mortar;` });
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), hdWet('cellfloor', '0.26, 0.25, 0.23', 1.2)); cf.rotation.x = -Math.PI / 2; cf.position.set(C[0], 0.01, C[2]); cf.receiveShadow = true; scene.add(cf);
  scene.add(p3Mesh(p3Box(6, 3.2, 0.3), cellM, { p: [C[0], 1.6, C[2] - 2.2] }), p3Mesh(p3Box(0.3, 3.2, 6), cellM, { p: [C[0] - 3, 1.6, C[2] + 0.6] }), p3Mesh(p3Box(0.3, 3.2, 6), cellM, { p: [C[0] + 3, 1.6, C[2] + 0.6] }));
  const vault = p3Mesh(new THREE.CylinderGeometry(3.0, 3.0, 6, 28, 1, true, -Math.PI / 2, Math.PI), cellM, { p: [C[0], 3.2, C[2] + 0.6], r: [-Math.PI / 2, 0, 0], s: [1, 1, 0.55] }); (vault.material as THREE.Material).side = THREE.DoubleSide; scene.add(vault);
  scene.add(p3Mesh(new THREE.CircleGeometry(3.0, 28, 0, Math.PI), cellM, { p: [C[0], 3.2, C[2] - 2.04], s: [1, 0.55, 1] }));
  // arched window high on the back wall, with bars and a moonbeam
  scene.add(p3Mesh(p3Box(0.9, 0.7, 0.32), hdGlow('#8fa8e8', 0.9), { p: [C[0] + 1.0, 3.5, C[2] - 2.2] }), p3Mesh(new THREE.CircleGeometry(0.45, 20, 0, Math.PI), hdGlow('#8fa8e8', 0.9), { p: [C[0] + 1.0, 3.85, C[2] - 2.03] }));
  for (let i = 0; i < 3; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), steel, { p: [C[0] + 0.75 + i * 0.25, 3.65, C[2] - 2.0] }));
  scene.add(p3Mesh(new THREE.ConeGeometry(0.9, 5, 24, 1, true), hdBeamM('#9fb4ff', 0.05), { p: [C[0] + 0.5, 2.0, C[2] - 0.6], r: [0.7, 0, 0.25], shadow: false }));
  HD.cellLight = new THREE.PointLight('#8fa6ff', 5, 9, 1.5); HD.cellLight.position.set(C[0] + 0.8, 3.0, C[2] - 0.8); scene.add(HD.cellLight);
  // oak door on the right wall with a peephole and iron bands
  scene.add(p3Mesh(p3Box(0.25, 2.3, 1.2), hdWood('celldoor', '0.24, 0.14, 0.07'), { p: [C[0] + 2.86, 1.15, C[2] + 1.2] }));
  for (const y of [0.4, 1.2, 2.0]) scene.add(p3Mesh(p3Box(0.28, 0.1, 1.2), p3Std('#1b1c1f', 0.5, 0.7), { p: [C[0] + 2.85, y, C[2] + 1.2] }));
  scene.add(p3Mesh(p3Box(0.3, 0.12, 0.3), hdGlow('#ffcf8a', 1.2), { p: [C[0] + 2.84, 1.7, C[2] + 1.2] }));
  // iron cot with a grey blanket, stool and a little table with a candle
  const ironM = p3Std('#24262b', 0.5, 0.6); scene.add(p3Mesh(p3Box(2.1, 0.08, 0.85), ironM, { p: [C[0] - 1.8, 0.5, C[2] - 1.4] }), p3Mesh(p3Box(2.0, 0.14, 0.8), p3Std('#5a5f63', 0.98), { p: [C[0] - 1.8, 0.6, C[2] - 1.4] }));
  for (const x of [-0.95, 0.95]) for (const z of [-0.38, 0.38]) scene.add(p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), ironM, { p: [C[0] - 1.8 + x, 0.25, C[2] - 1.4 + z] }));
  scene.add(p3Mesh(p3Box(0.8, 0.06, 0.6), hdWood('ctable', '0.3, 0.18, 0.1'), { p: [C[0] + 1.6, 0.85, C[2] - 1.5] }), ...[[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]].map(([x, z]) => p3Mesh(p3Box(0.05, 0.85, 0.05), p3Std('#2a1a0e', 0.6), { p: [C[0] + 1.6 + x, 0.42, C[2] - 1.5 + z] })));
  scene.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 12), p3Std('#efe6cf', 0.7), { p: [C[0] + 1.75, 0.99, C[2] - 1.5] }), p3Mesh(p3Ball(0.035, 8, 6), hdGlow('#ffb347', 6), { p: [C[0] + 1.75, 1.13, C[2] - 1.5] }));
  scene.add(hdHalo('255,180,90', [C[0] + 1.75, 1.13, C[2] - 1.5], 1.3, 0.8));
  HD.candle = new THREE.PointLight('#ffb35a', 8, 6, 1.6); HD.candle.position.set(C[0] + 1.75, 1.25, C[2] - 1.5); scene.add(HD.candle);
  scene.add(p3Mesh(p3Box(2.2, 0.15, 0.9), p3Std('#3a3d44', 0.6, 0.5), { p: [C[0] - 1.6, 0.55, C[2] - 1.5] }), p3Mesh(p3Box(2.0, 0.12, 0.8), p3Std('#6f6c5e', 0.95), { p: [C[0] - 1.6, 0.68, C[2] - 1.5] }));
  HD.books = [p3Swarm(70, p3Box(0.5, 0.1, 0.36), p3Std('#7a1f1f', 0.7), true), p3Swarm(70, p3Box(0.48, 0.12, 0.34), p3Std('#1f3a6a', 0.7), true), p3Swarm(70, p3Box(0.52, 0.09, 0.38), p3Std('#2f4a2a', 0.7), true)]; scene.add(...HD.books);
  HD.pages = p3Swarm(40, new THREE.PlaneGeometry(0.3, 0.4), hdPaperM(hdTex(64, 80, (c) => { c.fillStyle = '#f3efe3'; c.fillRect(0, 0, 64, 80); for (let i = 0; i < 8; i++) { c.fillStyle = '#8f8a7e'; c.fillRect(8, 10 + i * 8, 44, 3); } }))); scene.add(HD.pages);
  // ===== DETECTIVE OFFICE (x 60): green damask wallpaper, a corkboard with photos and red string, filing cabinet, coat rack, rainy window, banker's lamp
  const S = HD_S; const sf = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), hdWood('floor', '0.2, 0.13, 0.09')); sf.rotation.x = -Math.PI / 2; sf.position.set(S[0], 0.01, S[2]); sf.receiveShadow = true; scene.add(sf);
  const paperW = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), 'hd-damask', { bump: 0.01, color: `
    vec2 p = vec2(p3World.x + p3World.z, p3World.y) * vec2(1.6, 1.2); vec2 f = fract(p) - 0.5; float m = smoothstep(0.32, 0.28, length(f * vec2(1.0, 0.6)) + 0.08 * sin(atan(f.y, f.x) * 6.0));
    float stripe = step(0.92, fract(p.x * 0.5)); vec3 c = mix(vec3(0.07, 0.16, 0.12), vec3(0.11, 0.24, 0.17), m) * (0.85 + 0.2 * p3F(p3World.xy * 0.5)); c = mix(c, vec3(0.32, 0.27, 0.15), stripe * 0.6);
    float wain = step(p3World.y, 1.2); c = mix(c, vec3(0.2, 0.11, 0.06) * (0.8 + 0.3 * p3N(p3World.xy * vec2(2.0, 30.0))), wain); diffuseColor.rgb = c; p3Ht = m;` });
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), paperW); sw.position.set(S[0], 10, S[2] - 6); sw.receiveShadow = true; scene.add(sw);
  scene.add(p3Mesh(p3Box(40, 0.12, 0.1), hdWood('rail2', '0.25, 0.13, 0.06'), { p: [S[0], 1.22, S[2] - 5.95] }));
  // corkboard with photos and red string
  const cork = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'hd-cork', { bump: 0.05, color: `float n = p3N(p3World.xy * 40.0), m = p3F(p3World.xy * 6.0); diffuseColor.rgb = vec3(0.55, 0.38, 0.2) * (0.7 + 0.4 * n) * (0.85 + 0.2 * m); p3Ht = n;` });
  scene.add(p3Mesh(p3Box(3.6, 2.2, 0.06), cork, { p: [S[0] - 0.6, 3.1, S[2] - 5.9] }), p3Mesh(p3Box(3.8, 2.4, 0.04), hdWood('frame', '0.2, 0.1, 0.05'), { p: [S[0] - 0.6, 3.1, S[2] - 5.94] }));
  const photoM = new THREE.MeshStandardMaterial({ map: hdTex(128, 160, (c) => { c.fillStyle = '#f2eee2'; c.fillRect(0, 0, 128, 160); c.fillStyle = '#2b2b30'; c.fillRect(10, 10, 108, 110); c.fillStyle = '#4a4a52'; c.beginPath(); c.arc(64, 55, 22, 0, Math.PI * 2); c.fill(); c.fillRect(34, 80, 60, 40); }), roughness: 0.7 });
  const pins: Vec3[] = [[-1.9, 3.7, 0], [-0.9, 2.5, 0], [0.2, 3.5, 0], [0.9, 2.6, 0], [-1.6, 2.4, 0]];
  pins.forEach(([x, y], i) => { scene.add(p3Mesh(new THREE.PlaneGeometry(0.42, 0.52), photoM, { p: [S[0] + x + 0.05, y - 0.2, S[2] - 5.85], r: [0, 0, (i % 2 ? 0.08 : -0.06)] }), p3Mesh(p3Ball(0.04, 8, 6), p3Std('#c62828', 0.4), { p: [S[0] + x + 0.05, y + 0.02, S[2] - 5.82] })); });
  for (let i = 0; i < pins.length - 1; i++) scene.add(p3Rod([S[0] + pins[i][0] + 0.05, pins[i][1] + 0.02, S[2] - 5.81], [S[0] + pins[i + 1][0] + 0.05, pins[i + 1][1] + 0.02, S[2] - 5.81], 0.008, p3Std('#d0201e', 0.5)));
  // filing cabinet, coat rack with a fedora, rainy window
  const fc = p3Std('#5a6258', 0.45, 0.5); scene.add(p3Mesh(p3Box(1.0, 2.2, 0.9), fc, { p: [S[0] + 3.4, 1.1, S[2] - 5.3] }));
  for (let i = 0; i < 4; i++) scene.add(p3Mesh(p3Box(0.95, 0.02, 0.02), p3Std('#2a2e2a', 0.5), { p: [S[0] + 3.4, 0.55 + i * 0.52, S[2] - 4.84] }), p3Mesh(p3Box(0.3, 0.06, 0.05), p3Std('#c9c4b0', 0.3, 0.9), { p: [S[0] + 3.4, 0.35 + i * 0.52, S[2] - 4.82] }));
  scene.add(p3Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.4, 10), p3Std('#2a1a0e', 0.5), { p: [S[0] - 3.6, 1.2, S[2] - 5.0] }), p3Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 20), p3Std('#3a3428', 0.8), { p: [S[0] - 3.6, 2.45, S[2] - 5.0] }),
    p3Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.15, 20), p3Std('#3a3428', 0.8), { p: [S[0] - 3.6, 2.54, S[2] - 5.0] }), p3Mesh(new THREE.CylinderGeometry(0.3, 0.45, 1.3, 14), p3Std('#4a4236', 0.8), { p: [S[0] - 3.6, 1.7, S[2] - 4.85] }));
  scene.add(p3Mesh(p3Box(1.8, 2.2, 0.05), hdGlow('#4a6a9a', 0.6), { p: [S[0] + 1.9, 3.3, S[2] - 5.93] }), p3Mesh(p3Box(0.06, 2.2, 0.08), p3Std('#1a1208', 0.5), { p: [S[0] + 1.9, 3.3, S[2] - 5.9] }), p3Mesh(p3Box(1.8, 0.06, 0.08), p3Std('#1a1208', 0.5), { p: [S[0] + 1.9, 3.3, S[2] - 5.9] }));
  HD.drops = p3Swarm(60, p3Box(0.01, 0.12, 0.01), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.5 })); scene.add(HD.drops);
  // the desk: wood with a green leather top
  HD.desk = p3Group(p3Mesh(p3Box(3.2, 0.1, 1.7), hdWood('desk', '0.36, 0.22, 0.13'), { p: [0, 1.0, 0] }), p3Mesh(p3Box(2.6, 0.012, 1.2), p3Std('#1f4a2e', 0.7), { p: [0, 1.056, 0] }),
    p3Mesh(p3Box(3.1, 0.9, 0.1), hdWood('desk2', '0.3, 0.18, 0.1'), { p: [0, 0.5, -0.75] }), ...[-1, 1].map((s) => p3Mesh(p3Box(0.9, 0.95, 1.6), hdWood('desk3', '0.3, 0.18, 0.1'), { p: [s * 1.1, 0.48, 0] })));
  HD.desk.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); HD.desk.position.set(S[0], 0, S[2]); scene.add(HD.desk);
  HD.spot = new THREE.SpotLight('#ffe2b0', 0, 30, 0.6, 0.5, 1.2); HD.spot.castShadow = true; HD.spot.shadow.mapSize.set(1024, 1024); scene.add(HD.spot, HD.spot.target);
  HD.beam = new THREE.Group(); scene.add(HD.beam);
  // banker's lamp on the desk (brass, green glass shade)
  HD.bulb = p3Group(p3Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 20), p3Std('#c9a24a', 0.25, 0.9)), p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), p3Std('#c9a24a', 0.25, 0.9), { p: [0, 0.22, 0] }),
    p3Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.55, 20, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#1e7a46', emissive: '#1e7a46', emissiveIntensity: 0.9, roughness: 0.3, side: THREE.DoubleSide }), { p: [0, 0.44, 0], r: [0, 0, Math.PI / 2] }),
    p3Mesh(new THREE.CapsuleGeometry(0.03, 0.4, 4, 8), hdGlow('#fff1c8', 5), { p: [0, 0.4, 0], r: [0, 0, Math.PI / 2] }));
  HD.bulb.add(hdHalo('255,236,190', [0, 0.35, 0.05], 1.4, 0.7)); scene.add(HD.bulb);
  HD.safe = hdSafe(); scene.add(HD.safe);
  HD.jewels = p3Swarm(90, new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshStandardMaterial({ color: '#ffe08a', roughness: 0.08, metalness: 1, emissive: '#a06a10', emissiveIntensity: 0.6 }), true); scene.add(HD.jewels);
  HD.gems = p3Swarm(40, new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshStandardMaterial({ color: '#7fd8ff', roughness: 0.05, metalness: 0.3, emissive: '#1a6aa0', emissiveIntensity: 1.2 }), true); scene.add(HD.gems);
  HD.leg = hdLeg(); scene.add(HD.leg);
  HD.dust = p3Swarm(160, p3Ball(0.013, 6, 4), hdGlow('#ffae1f', 1.25)); scene.add(HD.dust);
  HD.mag = hdMagnifier(); scene.add(HD.mag);
  HD.hand = p3Group(p3Mesh(new THREE.CapsuleGeometry(0.09, 0.6, 4, 10), p3Std('#4a4236', 0.7), { r: [Math.PI / 2, 0, 0], p: [0, 0, -0.45] }), p3Mesh(p3Ball(0.11, 12, 10), p3Std('#121214', 0.6), { s: [1, 0.8, 1.2] })); scene.add(HD.hand);
  HD.placard = hdSheet(hdPlacardTex(), 0.9, 0.34); scene.add(HD.placard);
  HD.height = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.8), new THREE.MeshStandardMaterial({ map: hdHeightTex(), roughness: 0.9 })); scene.add(HD.height);
  HD.flashS = hdHalo('255,255,255', [0, 0, 0], 4, 1); scene.add(HD.flashS);
  HD.countTex = hdCountTex(); HD.countTex.paint('12|AÑOS'); HD.count = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: HD.countTex, toneMapped: false })); scene.add(HD.count);
  HD.news = hdSheet(hdNewsTex(), 1.6, 2.2); scene.add(HD.news);
  HD.newsPile = p3Swarm(30, new THREE.PlaneGeometry(1.6, 2.2), hdPaperM(hdNewsTex())); scene.add(HD.newsPile);
  HD.docTex = hdDocTex(); HD.docTex.paint('DEMANDA||'); HD.doc = hdSheet(HD.docTex, 1.0, 1.39); scene.add(HD.doc);
  HD.lock = hdPadlock(); scene.add(HD.lock); HD.lockGlow = hdHalo('255,220,120', [0, 0, 0], 1.6, 0.8); scene.add(HD.lockGlow);
  HD.clock = hdClock(); scene.add(HD.clock);
  // ===== MAP (x 120): Britain and Ireland
  HD.mapTex = hdTex(1024, 1600, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1600); g.addColorStop(0, '#061628'); g.addColorStop(1, '#0a2440'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1600);
    c.strokeStyle = 'rgba(80,160,255,0.12)'; c.lineWidth = 2; for (let i = 0; i < 1024; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1600); c.stroke(); } for (let j = 0; j < 1600; j += 64) { c.beginPath(); c.moveTo(0, j); c.lineTo(1024, j); c.stroke(); }
    const land = (pts: number[][]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = '#16324f'; c.fill(); c.strokeStyle = '#4fb3ff'; c.lineWidth = 4; c.stroke(); };
    land([[520, 180], [600, 160], [640, 230], [610, 330], [660, 420], [640, 520], [700, 640], [760, 760], [800, 900], [880, 1000], [900, 1120], [860, 1200], [760, 1230], [640, 1260], [520, 1300], [430, 1290], [480, 1210], [560, 1150], [520, 1080], [480, 980], [500, 880], [460, 800], [430, 700], [470, 620], [430, 540], [480, 440], [450, 340], [490, 250]]);
    land([[150, 720], [260, 660], [370, 690], [400, 790], [380, 900], [330, 1000], [230, 1030], [140, 990], [100, 880], [120, 790]]);
    const dot = (x: number, y: number, s: string, col = '#ffd23a') => { c.fillStyle = col; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill(); hdTxt(c, s, x, y - 42, 40, '#ffffff', 800); };
    dot(800, 1150, 'LONDRES'); dot(720, 900, 'NOTTINGHAM'); dot(880, 1090, 'CHELMSFORD'); hdTxt(c, 'IRLANDA', 255, 850, 56, '#8fd0ff', 900); hdTxt(c, 'INGLATERRA', 690, 1000, 44, 'rgba(143,208,255,0.7)', 800); });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(10, 15.6), new THREE.MeshBasicMaterial({ map: HD.mapTex, toneMapped: false })); mp.position.set(HD_M[0], 7.8, HD_M[2]); scene.add(mp);
  HD.trail = p3Swarm(240, new THREE.SphereGeometry(0.07, 8, 6), hdGlow('#ffd23a', 3)); scene.add(HD.trail);
  HD.dots = Array.from({ length: 3 }, () => { const s = hdHalo('255,70,70', [0, 0, 0], 1.3, 1); scene.add(s); return s; });
  // ===== IRELAND (x -300): green hills at dusk, a used-car lot
  const I = HD_IR; HD.sky = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: hdTex(64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#203a6e'); g.addColorStop(0.38, '#6a5a9a'); g.addColorStop(0.47, '#f2a26a'); g.addColorStop(0.52, '#ffd59a'); g.addColorStop(0.6, '#2a3a2a'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); }) })); HD.sky.position.set(...I); scene.add(HD.sky);
  const grass = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'hd-grass', { bump: 0.03, color: `
    vec2 p = p3World.xz; float n = p3F(p * 0.12), f = p3N(p * 6.0), d = p3N(p * 40.0); vec3 c = mix(vec3(0.12, 0.3, 0.08), vec3(0.28, 0.46, 0.14), n) * (0.8 + 0.25 * f) * (0.9 + 0.15 * d); diffuseColor.rgb = c; p3Ht = f * 0.6 + d * 0.4;` });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), grass); gr.rotation.x = -Math.PI / 2; gr.position.set(I[0], 0, I[2] - 100); gr.receiveShadow = true; scene.add(gr);
  for (let i = 0; i < 9; i++) { const h = p3Mesh(new THREE.SphereGeometry(40, 24, 12), grass, { p: [I[0] - 160 + i * 42, -26 - (i % 3) * 4, I[2] - 120 - (i % 2) * 40], s: [1.4, 0.9, 1], shadow: false }); h.receiveShadow = true; scene.add(h); }
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), hdWet('lot', '0.24, 0.23, 0.22', 0.8)); lot.rotation.x = -Math.PI / 2; lot.position.set(I[0], 0.02, I[2] - 4); lot.receiveShadow = true; scene.add(lot);
  const stoneW = p3Swarm(220, p3Box(0.5, 0.32, 0.45), p3Std('#8a8a84', 0.95), true); for (let i = 0; i < 220; i++) { const row = i % 2, k = Math.floor(i / 2), x = I[0] - 30 + k * 0.52; stoneW.put(i, x, 0.16 + row * 0.3, I[2] - 13 + hdFr(i * 0.618) * 0.1, 1, 0.8 + 0.4 * hdFr(i * 0.37), 1, 0, hdFr(i * 0.75) * 0.3, 0); } stoneW.done(); scene.add(stoneW);
  HD.lotCars = ['#8a1e1e', '#2a4a6a', '#c9c4b0', '#1e5a3a', '#5a4a2a'].map((c, i) => { const k = hdCar(c); k.position.set(I[0] - 9 + i * 4.5, 0, I[2] - 7); k.rotation.y = 0.15; scene.add(k); return k; });
  HD.saleCar = hdCar('#7a2a52'); scene.add(HD.saleCar);
  const flagCols = ['#e83a3a', '#f2d23a', '#2a8ae8', '#3ad26a']; HD.flags = flagCols.map((col) => { const s = p3Swarm(20, new THREE.ConeGeometry(0.22, 0.4, 3), p3Std(col, 0.7)); scene.add(s); return s; });
  scene.add(p3Mesh(p3Box(4, 2.8, 3), hdWall('hut', '0.85, 0.82, 0.72', 9), { p: [I[0] + 10, 1.4, I[2] - 10] }), p3Mesh(p3Box(1.4, 0.9, 0.05), hdGlow('#ffd79a', 1.4), { p: [I[0] + 10, 1.6, I[2] - 8.48] }));
  const sign = hdBoard('COCHES USADOS', 9, 1.6, '#1d3a2a', '#f4e7c0'); sign.position.set(I[0], 4.6, I[2] - 12.6); scene.add(sign); for (const x of [-4, 4]) scene.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 8), p3Std('#2a2a2a', 0.6), { p: [I[0] + x, 2, I[2] - 12.7] }));
  HD.irSun = new THREE.PointLight('#ffb070', 0, 200, 0.6); HD.irSun.position.set(I[0] - 40, 30, I[2] - 60); scene.add(HD.irSun);
  HD.nameTex = hdLive(512, 200, (c, key) => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, 512, 200); c.fillStyle = '#b3262d'; c.fillRect(0, 0, 512, 50); hdTxt(c, 'HOLA, ME LLAMO', 256, 27, 30, '#fff', 800); hdTxt(c, key, 256, 125, key.length > 12 ? 44 : 60, '#15161c', 900); });
  HD.nameTex.paint('ALFRED HINDS'); HD.nameTag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.39), new THREE.MeshBasicMaterial({ map: HD.nameTex, toneMapped: false })); scene.add(HD.nameTag);
  // ===== LONDON STREET (x 300, along z): brick, gas lamps, fog, a bus and taxis, the big store, a clock tower
  const L = HD_L; const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 220), hdCobble()); road.rotation.x = -Math.PI / 2; road.position.set(L[0], 0, L[2] - 80); road.receiveShadow = true; scene.add(road);
  const bm = [hdWinMat('lonA', '0.36, 0.18, 0.12', '1.0, 0.78, 0.45', 0.45), hdWinMat('lonB', '0.3, 0.28, 0.26', '1.0, 0.85, 0.6', 0.4), hdWinMat('lonC', '0.42, 0.24, 0.16', '1.0, 0.8, 0.5', 0.5)];
  for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1, z = 20 - Math.floor(i / 2) * 16 - (i % 2) * 5, h = 9 + ((i * 7) % 4) * 3, wd = 9 + (i % 3) * 2;
    if (side < 0 && z > -12 && z < 8) continue;   // the store goes here
    const b = p3Mesh(p3Box(wd, h, 14), bm[i % 3], { p: [L[0] + side * (8 + wd / 2), h / 2, z] }); b.receiveShadow = true; scene.add(b); }
  // the big store (left side, z -2): stone front, lit windows, sign
  const storeM = hdWall('store', '0.62, 0.58, 0.5', 2.2); scene.add(p3Mesh(p3Box(10, 14, 18), storeM, { p: [L[0] - 13, 7, L[2] - 2] }));
  for (const z of [-8, -4, 0, 4]) scene.add(p3Mesh(p3Box(0.1, 2.6, 2.6), hdGlow('#ffd08a', 1.3), { p: [L[0] - 7.95, 1.9, L[2] + z] }));
  for (let r = 0; r < 3; r++) for (const z of [-8, -4, 0, 4]) scene.add(p3Mesh(p3Box(0.1, 1.6, 1.4), hdGlow(r === 1 && z === 0 ? '#ffe9b0' : '#6a5a40', r === 1 && z === 0 ? 2 : 0.6), { p: [L[0] - 7.95, 5.4 + r * 2.8, L[2] + z] }));
  HD.storeSign = hdNeon('GRAN TIENDA', '#ffd08a', '255,200,120', 1.3); HD.storeSign.position.set(L[0] - 7.85, 4.0, L[2] - 2); HD.storeSign.rotation.y = Math.PI / 2; scene.add(HD.storeSign);
  HD.gas = []; for (let i = 0; i < 9; i++) { const z = 18 - i * 18, x = L[0] + (i % 2 ? 6.6 : -6.6);
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.08, 0.13, 4.2, 8), p3Std('#1a1c1e', 0.5, 0.6), { p: [x, 2.1, z] }), p3Mesh(p3Box(0.45, 0.6, 0.45), hdGlow('#ffcf7a', 3), { p: [x, 4.5, z] }), p3Mesh(p3Cone(0.4, 0.3, 4), p3Std('#1a1c1e', 0.5), { p: [x, 4.95, z], r: [0, Math.PI / 4, 0] }));
    const h = hdHalo('255,200,120', [x, 4.5, z], 4.2, 0.8); scene.add(h); HD.gas.push(h); }
  const ctM = hdWall('tower', '0.55, 0.48, 0.34', 3); scene.add(p3Mesh(p3Box(8, 60, 8), ctM, { p: [L[0] + 4, 30, L[2] - 140] }), p3Mesh(p3Cone(6.5, 16, 4), p3Std('#22262a', 0.5, 0.4), { p: [L[0] + 4, 68, L[2] - 140], r: [0, Math.PI / 4, 0] }));
  const ctFace = p3Mesh(new THREE.CircleGeometry(3, 40), hdGlow('#ffe6b0', 1.6), { p: [L[0] + 4, 50, L[2] - 135.9], shadow: false }); scene.add(ctFace);
  HD.bus = hdBus(); scene.add(HD.bus);
  HD.taxis = [hdCar('#101012'), hdCar('#101012')]; scene.add(...HD.taxis);
  HD.police = [hdCar('#141c33', true), hdCar('#141c33', true)]; scene.add(...HD.police);
  HD.red = new THREE.PointLight('#ff1030', 0, 30, 1.5); HD.blue = new THREE.PointLight('#2060ff', 0, 30, 1.5); scene.add(HD.red, HD.blue);
  HD.fogS = p3Swarm(40, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hdSoft('170,180,200', 0.5), transparent: true, opacity: 0.22, depthWrite: false })); scene.add(HD.fogS);
  // ===== COURTROOM (x 500): wood panels, high bench, dock, jury box, tall windows, a WC door
  const K = HD_CT; const kf = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), hdWood('kfloor', '0.28, 0.16, 0.09')); kf.rotation.x = -Math.PI / 2; kf.position.set(K[0], 0.01, K[2]); kf.receiveShadow = true; scene.add(kf);
  const panel = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'hd-panel', { bump: 0.02, color: `
    vec2 p = vec2(p3World.x + p3World.z, p3World.y); vec2 f = fract(p / vec2(1.6, 1.4)); float fr = 1.0 - step(0.08, f.x) * step(f.x, 0.92) * step(0.1, f.y) * step(f.y, 0.9);
    float grain = p3N(vec2(p.x * 2.0, p.y * 30.0)); vec3 c = vec3(0.2, 0.1, 0.05) * (0.7 + 0.4 * grain) * (1.0 - 0.3 * fr); diffuseColor.rgb = c; p3Ht = 1.0 - fr;` });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), panel); back.position.set(K[0], 6, K[2] - 9); back.receiveShadow = true; scene.add(back);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), panel); sd.position.set(K[0] + s * 11, 6, K[2] + 3); sd.rotation.y = -s * Math.PI / 2; sd.receiveShadow = true; scene.add(sd); }
  for (const x of [-8, -4, 4, 8]) { scene.add(p3Mesh(p3Box(2.2, 5, 0.1), hdGlow('#9db8e8', 0.45), { p: [K[0] + x, 7.5, K[2] - 8.95] })); scene.add(p3Mesh(new THREE.ConeGeometry(2.2, 12, 24, 1, true), hdBeamM('#dfe8ff', 0.035), { p: [K[0] + x, 4.5, K[2] - 5], r: [-0.6, 0, 0], shadow: false })); }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), panel); front.position.set(K[0], 6, K[2] + 13); front.rotation.y = Math.PI; scene.add(front);
  const crest = p3Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.15, 40), p3Std('#7a5a1c', 0.45, 0.8), { p: [K[0], 8.2, K[2] - 8.85], r: [Math.PI / 2, 0, 0] }); scene.add(crest);
  scene.add(p3Mesh(p3Box(9, 2.4, 1.6), panel, { p: [K[0], 1.2, K[2] - 6.6] }), p3Mesh(p3Box(9.4, 0.15, 1.9), hdWood('bench3', '0.22, 0.12, 0.06'), { p: [K[0], 2.45, K[2] - 6.6] }), p3Mesh(p3Box(9, 1.2, 1.2), panel, { p: [K[0], 0.6, K[2] - 7.8] }));
  HD.dock = p3Group(p3Mesh(p3Box(2.6, 1.2, 0.12), panel, { p: [0, 0.6, 1.2] }), p3Mesh(p3Box(0.12, 1.2, 2.4), panel, { p: [-1.3, 0.6, 0] }), p3Mesh(p3Box(0.12, 1.2, 2.4), panel, { p: [1.3, 0.6, 0] }),
    p3Mesh(p3Box(2.7, 0.1, 0.2), hdWood('rail', '0.2, 0.1, 0.05'), { p: [0, 1.25, 1.2] })); HD.dock.position.set(K[0], 0, K[2] + 1.5); scene.add(HD.dock);
  scene.add(p3Mesh(p3Box(0.3, 1.5, 6.4), panel, { p: [K[0] - 8.0, 0.75, K[2] - 1.5] }));   // jury box front
  for (let r = 0; r < 2; r++) scene.add(p3Mesh(p3Box(1.0, 0.5 + r * 0.5, 6.2), hdWood('jbench' + r, '0.3, 0.16, 0.08'), { p: [K[0] - 9.4 - r * 1.1, 0.25 + r * 0.5, K[2] - 1.5] }));
  HD.gavel = (() => { const wood = hdWood('gavel', '0.36, 0.2, 0.11'), gold = p3Std('#d4a83a', 0.25, 0.9);
    const head = p3Group(p3Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.48, 22), wood, { r: [0, 0, Math.PI / 2] }), ...[-0.2, 0.2].map((x) => p3Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.05, 22), gold, { p: [x, 0, 0], r: [0, 0, Math.PI / 2] })));
    const handle = p3Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.85, 14), wood, { p: [0, 0, 0.45], r: [Math.PI / 2, 0, 0] });
    const arm = p3Group(head, handle); const piv = new THREE.Group(); piv.add(arm); arm.position.set(0, 0, -0.85);
    const block = p3Mesh(new THREE.CylinderGeometry(0.34, 0.37, 0.14, 30), wood, { p: [0, 0.07, -0.85] }); const g = p3Group(block, piv); piv.position.set(0, 0.34, 0.85);
    g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { pose(a: number) { piv.rotation.x = a; } }); })(); scene.add(HD.gavel);
  HD.scale = (() => { const gold = p3Std('#d4a83a', 0.25, 0.9); const beam = p3Group(p3Mesh(p3Box(2.4, 0.06, 0.06), gold, {}));
    const pans = [-1.1, 1.1].map((x) => { const p = p3Group(p3Rod([0, 0, 0], [0, -0.8, 0], 0.01, gold), p3Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.06, 24), gold, { p: [0, -0.82, 0] })); p.position.x = x; beam.add(p); return p; });
    beam.position.y = 2.4; const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 14), gold, { p: [0, 1.2, 0] }), p3Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.1, 24), gold, { p: [0, 0.05, 0] }), beam);
    g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { pose(a: number) { beam.rotation.z = a; pans.forEach((p) => (p.rotation.z = -a)); }, pans }); })(); scene.add(HD.scale);
  // WC door on the right wall (x +10.9, z +4), opens inward
  const wcF: Vec3 = [K[0] + 10.85, 0, K[2] + 4]; scene.add(p3Mesh(p3Box(0.2, 3.3, 2.0), hdWood('wcframe', '0.16, 0.09, 0.05'), { p: [wcF[0], 1.65, wcF[2]] }));
  scene.add(p3Mesh(p3Box(0.22, 3.0, 1.65), new THREE.MeshBasicMaterial({ color: '#050506' }), { p: [wcF[0] - 0.01, 1.5, wcF[2]], shadow: false }));
  HD.wcDoor = new THREE.Group(); HD.wcDoor.position.set(wcF[0] - 0.15, 0, wcF[2] - 0.8); HD.wcDoor.add(p3Mesh(p3Box(0.08, 3.0, 1.6), hdWood('wcdoor', '0.4, 0.24, 0.13'), { p: [0, 1.5, 0.8] }),
    p3Mesh(p3Box(0.1, 0.12, 0.3), p3Std('#c9a24a', 0.3, 0.9), { p: [-0.06, 1.5, 1.4] })); scene.add(HD.wcDoor);
  const wcSign = hdBoard('BAÑO', 1.1, 0.4, '#15161c', '#f4e7c0'); wcSign.position.set(wcF[0] - 0.2, 3.6, wcF[2]); wcSign.rotation.y = -Math.PI / 2; scene.add(wcSign);
  HD.courtL = [-6, 0, 6].map((x) => { const l = new THREE.PointLight('#ffd9a8', 0, 18, 1.5); l.position.set(K[0] + x, 7, K[2] + 1); scene.add(l); return l; });
  for (const x of [-6, 0, 6]) { scene.add(p3Rod([K[0] + x, 11, K[2] + 1], [K[0] + x, 7.5, K[2] + 1], 0.02, p3Std('#111', 0.5)), p3Mesh(p3Ball(0.35, 14, 10), hdGlow('#ffe3b0', 2.2), { p: [K[0] + x, 7.3, K[2] + 1] })); scene.add(hdHalo('255,220,170', [K[0] + x, 7.3, K[2] + 1], 3, 0.6)); }
  // ===== AIRPORT (x 700): tarmac, terminal, control tower, a propeller plane with stairs
  const A = HD_AP; const tar = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), 'hd-tarmac', { bump: 0.02, roughness: 'roughnessFactor = mix(0.75, 0.15, p3Rough);', color: `
    vec2 p = p3World.xz - vec2(${A[0].toFixed(1)}, 0.0); float n = p3F(p * 0.3), g = p3N(p * 30.0); vec3 c = vec3(0.13, 0.13, 0.14) * (0.8 + 0.3 * n) * (0.85 + 0.2 * g);
    float line = step(abs(p.x - 6.0), 0.12) * step(0.5, fract(p.y / 5.0)); c = mix(c, vec3(0.95, 0.8, 0.2), line * 0.9); p3Rough = smoothstep(0.45, 0.65, p3F(p * 0.2 + 5.0)); diffuseColor.rgb = c; p3Ht = g;` }));
  tar.rotation.x = -Math.PI / 2; tar.position.set(A[0], 0, A[2] - 40); tar.receiveShadow = true; scene.add(tar);
  scene.add(p3Mesh(p3Box(40, 7, 10), hdWinMat('term', '0.6, 0.58, 0.52', '1.0, 0.9, 0.7', 0.7), { p: [A[0] - 10, 3.5, A[2] - 30] }), p3Mesh(p3Box(3, 16, 3), hdWall('ctower', '0.6, 0.58, 0.52', 4), { p: [A[0] + 16, 8, A[2] - 30] }),
    p3Mesh(p3Box(5, 2.4, 5), hdGlow('#9fe0c0', 0.9), { p: [A[0] + 16, 17, A[2] - 30] }));
  const apSign = hdBoard('AEROPUERTO', 12, 1.8, '#15161c', '#ffd23a'); apSign.position.set(A[0] - 10, 8.2, A[2] - 24.9); scene.add(apSign);
  HD.plane = hdPropPlane(); HD.plane.position.set(A[0] + 3, 0, A[2] - 8); HD.plane.rotation.y = -0.5; scene.add(HD.plane);
  HD.stairs = hdStairs(); scene.add(HD.stairs);
  for (let i = 0; i < 14; i++) { const s = hdHalo(i % 2 ? '120,180,255' : '255,210,120', [A[0] - 30 + i * 5, 0.3, A[2] - 14], 0.8, 0.9); scene.add(s); }
  HD.ledge = p3Group(p3Mesh(p3Box(1.5, 0.1, 0.8), hdWood('ledge', '0.3, 0.17, 0.09'), { p: [0, 0.74, 0] }), p3Mesh(p3Box(1.3, 0.7, 0.65), hdWood('ledge2', '0.22, 0.12, 0.06'), { p: [0, 0.35, 0] })); scene.add(HD.ledge);
  HD.openBook = p3Group(...[-1, 1].map((q) => p3Mesh(p3Box(0.3, 0.03, 0.42), p3Std('#efe8d6', 0.9), { p: [q * 0.15, 0, 0], r: [0, 0, q * 0.18] })), ...[-1, 1].map((q) => p3Mesh(p3Box(0.33, 0.02, 0.46), p3Std('#7a1f1f', 0.7), { p: [q * 0.16, -0.03, 0], r: [0, 0, q * 0.18] }))); scene.add(HD.openBook);
  HD.plate = hdBoard('?', 0.8, 0.3, '#e9e6da', '#b3262d'); scene.add(HD.plate);
  HD.glints = Array.from({ length: 4 }, () => { const s = hdHalo('255,255,255', [0, 0, 0], 1, 1); scene.add(s); return s; });
  HD.mug = hdHalo('255,255,255', [0, 0, 0], 4, 1); scene.add(HD.mug);
  return st;
};

// ---- lighting moods per set
const hdLight = (mode: 'night' | 'dusk' | 'court' | 'room') => { const m = HD.moon, h = HD.hemi;
  m.color.set(mode === 'dusk' ? '#ffb27a' : mode === 'court' ? '#ffe2c0' : '#a9bdff'); m.intensity = mode === 'dusk' ? 1.6 : mode === 'court' ? 0.45 : mode === 'room' ? 0.5 : 1.5;
  h.color.set(mode === 'dusk' ? '#9fb0ff' : mode === 'court' ? '#ffd9b0' : '#4a5a8a'); h.intensity = mode === 'dusk' ? 0.9 : mode === 'court' ? 0.5 : 0.6;
  HD.irSun.intensity = mode === 'dusk' ? 500 : 0; HD.courtL.forEach((l: THREE.PointLight) => (l.intensity = mode === 'court' ? 22 : 0)); HD.sky.visible = mode === 'dusk';
  const f = HD.st.scene.fog as THREE.Fog; f.color.set(mode === 'dusk' ? '#c9a98a' : mode === 'court' ? '#1a120c' : '#0a0f1e'); f.near = mode === 'dusk' ? 60 : 30; f.far = mode === 'dusk' ? 320 : 170; };

// ---- reset everything a shot may pose
const hdRest = (t: number) => {
  for (const o of [HD.man, HD.det, ...HD.guards, ...HD.judges, ...HD.jury, HD.safe, HD.leg, HD.mag, HD.hand, HD.placard, HD.height, HD.count, HD.news, HD.doc, HD.lock, HD.clock, HD.bus, ...HD.taxis, ...HD.police, HD.saleCar, HD.nameTag, HD.stairs, HD.gavel, HD.scale, HD.bulb, HD.beam, HD.ledge, HD.openBook, HD.plate]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  for (const s of [HD.rain, HD.splash, HD.jewels, HD.gems, HD.dust, HD.trail, HD.newsPile, HD.pages, HD.fogS, ...HD.books, ...HD.flags]) s.visible = false;
  for (const s of [HD.flashS, HD.lockGlow, HD.mug, ...HD.dots, ...HD.glints]) s.visible = false;
  HD.red.intensity = 0; HD.blue.intensity = 0; HD.spot.intensity = 0; HD.gate.pose(0); HD.gateGlow.visible = true; HD.sky.position.set(...HD_IR); HD.candle.intensity = 8 + 1.5 * Math.sin(t * 11) + Math.sin(t * 17); HD.drops.visible = true; for (let i = 0; i < 60; i++) HD.drops.put(i, HD_S[0] + 1.05 + hdFr(i * 0.618) * 1.7, 4.35 - hdFr(t * 0.5 + i * 0.7548) * 2.1, HD_S[2] - 5.87, 1); HD.drops.done(); HD.desk.visible = true; HD.dock.visible = true; HD.desk.position.set(...HD_S);
  HD.doors.forEach((d: THREE.Group) => (d.rotation.y = 0)); HD.wcDoor.rotation.y = 0; HD.plane.spin(t, 0); hdLight('night');
  HD.storeSign.flick(t, 1); HD.gas.forEach((h: any, i: number) => ((h.material as THREE.SpriteMaterial).opacity = 0.8 + 0.2 * Math.sin(t * 5 + i * 1.7)));
  for (const p of [HD.man, HD.det, ...HD.guards, ...HD.judges, ...HD.jury]) { p.body.position.y = 0; p.legL.rotation.set(0, 0, 0); p.legR.rotation.set(0, 0, 0); p.armR.rotation.set(0, 0, 0); p.armL.rotation.set(0, 0, 0); p.head.rotation.set(0, 0, 0); p.body.rotation.set(0, 0, 0); }
};
const hdLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0, shake = 0) => { HD.st.look([pos[0] + Math.sin(t * 0.8) * 0.03 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 1.1) * 0.02 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
  const m = HD.moon; m.position.set(target[0] - 18, target[1] + 40, target[2] - 6); m.target.position.set(...target); };
const hdRain = (t: number, c: Vec3, k = 1, R = 26) => { const Rn = HD.rain; Rn.visible = k > 0.01; HD.splash.visible = Rn.visible; if (!Rn.visible) return;
  for (let i = 0; i < 1100; i++) { const ph = hdFr(t * 1.7 + i * 0.754877), x = c[0] + (hdFr(i * 0.618034) - 0.5) * R, z = c[2] + (hdFr(i * 0.381966) - 0.5) * R; Rn.put(i, x, c[1] + 13 - ph * 13, z, 1, 1, 1, 0.15, 0, 0); } Rn.done();
  for (let i = 0; i < 200; i++) { const ph = hdFr(t * 2.3 + i * 0.618034), x = c[0] + (hdFr(i * 0.1234 + 0.3) - 0.5) * R * 0.6, z = c[2] + (hdFr(i * 0.5678 + 0.1) - 0.5) * R * 0.6; HD.splash.put(i, x, c[1] + 0.03, z, 0.3 + ph * 2.2, 0.3 + ph * 2.2, 1, -Math.PI / 2, 0, 0); } HD.splash.done(); };
const hdFog = (t: number, c: Vec3, R = 30) => { const F = HD.fogS; F.visible = true; for (let i = 0; i < 40; i++) { const x = c[0] + (hdFr(i * 0.618 + t * 0.01) - 0.5) * R, z = c[2] - hdFr(i * 0.381) * R; F.put(i, x, 0.8 + hdFr(i * 0.754) * 2.5, z, 9, 4, 1, 0, 0, 0); } F.done(); };
const hdSiren = (t: number, k: number, p: Vec3) => { const f = Math.floor(t * 6) % 2; HD.red.intensity = k * (f ? 40 : 4); HD.blue.intensity = k * (f ? 4 : 40); HD.red.position.set(p[0] - 1.5, p[1] + 2.5, p[2]); HD.blue.position.set(p[0] + 1.5, p[1] + 2.5, p[2]);
  HD.police.forEach((c: any) => { c.bar.forEach((b: THREE.Mesh, i: number) => ((b.material as THREE.MeshStandardMaterial).emissiveIntensity = (i === f ? 6 : 0.4) * Math.max(0.1, k))); c.halos.forEach((h: THREE.Sprite, i: number) => ((h.material as THREE.SpriteMaterial).opacity = i === f ? k : 0.1 * k)); }); };
const hdManAt = (t: number, p: Vec3, ry = 0, walk = 0, who = HD.man, run = 0, armUp = 0) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(t, walk, armUp, run); };
const hdSit = (who: any, p: Vec3, ry = 0) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(0, 0, 0, 0); who.legL.rotation.x = -1.45; who.legR.rotation.x = -1.45; who.body.position.y = -0.42; who.legL.position.y = 0.92; };
const hdLamp = (k = 1, at: Vec3 = [0, 0, 0], h = 3.4) => { const S = HD_S; HD.spot.intensity = 70 * k; HD.spot.position.set(S[0] + at[0] - 0.6, h, S[2] + at[2] + 1.2); HD.spot.target.position.set(S[0] + at[0], at[1] || 0.9, S[2] + at[2]);
  HD.bulb.visible = HD.desk.visible; HD.bulb.position.set(S[0] - 1.15, 1.06, S[2] - 0.35); };
const hdS = (x: number, y: number, z: number): Vec3 => [HD_S[0] + x, HD_S[1] + y, HD_S[2] + z];
const hdK2 = (x: number, y: number, z: number): Vec3 => [HD_CT[0] + x, HD_CT[1] + y, HD_CT[2] + z];
const hdL2 = (x: number, y: number, z: number): Vec3 => [HD_L[0] + x, HD_L[1] + y, HD_L[2] + z];
const hdI2 = (x: number, y: number, z: number): Vec3 => [HD_IR[0] + x, HD_IR[1] + y, HD_IR[2] + z];
const hdA2 = (x: number, y: number, z: number): Vec3 => [HD_AP[0] + x, HD_AP[1] + y, HD_AP[2] + z];
const hdC2 = (x: number, y: number, z: number): Vec3 => [HD_C[0] + x, HD_C[1] + y, HD_C[2] + z];
const hdR2 = (x: number, y: number, z: number): Vec3 => [HD_COR[0] + x, HD_COR[1] + y, HD_COR[2] + z];
// jewels bursting out of the safe (k 0..1), scattered on the floor
const hdJewels = (t: number, t0: number, c: Vec3) => { const on = t >= t0; HD.jewels.visible = on; HD.gems.visible = on; if (!on) return;
  const put = (S: any, n: number, seed: number) => { for (let i = 0; i < n; i++) { const d = t - t0 - hdFr(i * 0.618 + seed) * 0.4; if (d < 0) { S.hide(i); continue; }
    const vx = (hdFr(i * 0.754 + seed) - 0.5) * 2.4, vz = 0.8 + hdFr(i * 0.381 + seed) * 2.0, vy = 1.5 + hdFr(i * 0.27 + seed) * 2.5; const tt = Math.min(d, 1.2);
    let y = c[1] + vy * tt - 4.9 * tt * tt; y = Math.max(0.06, y); S.put(i, c[0] + vx * tt, y, c[2] + vz * tt, 1, 1, 1, d * 4 + i, d * 3, 0); } S.done(); };
  put(HD.jewels, 90, 0.1); put(HD.gems, 40, 0.7); };
// the people a shot may use
const hdShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = hdInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const HD_TESTS = [
  { id: 'test-wall', fn(t: number, u: number, s: Scene) { hdManAt(t, [-8, 4.2 + u * 1.6, -9.3], Math.PI, 0, HD.man, 0, 1); hdLook([-3, 1.4, 6], [-6, 4, -9], 44, t); hdRain(t, [-4, 0, -4]); } },
  { id: 'test-gate', fn(t: number, u: number, s: Scene) { HD.gate.pose(u); hdManAt(t, [0, 0, -4], 0, 1); hdLook([3, 1.6, 13], [0, 5.6, -10], 50, t); } },
  { id: 'test-cell', fn(t: number, u: number, s: Scene) { hdManAt(t, hdC2(-0.4, 0, -0.4), 0.5); hdLook(hdC2(0.3, 1.8, 6.0), hdC2(0, 1.9, -1), 46, t); } },
  { id: 'test-office', fn(t: number, u: number, s: Scene) { hdLamp(1); hdManAt(t, hdS(0.9, 0, -1.6), 0, 0, HD.det); hdLook(hdS(1.2, 2.2, 6.0), hdS(0, 2.0, -3), 46, t); } },
  { id: 'test-cor', fn(t: number, u: number, s: Scene) { HD.doors.forEach((d: any, i: number) => (d.rotation.y = -1.4 * p3Clamp(u * 4 - i))); hdManAt(t, hdR2(0, 0, -2 - u * 14), Math.PI, 1); hdLook(hdR2(0.8, 1.8, 5), hdR2(0, 1.4, -8), 44, t); } },
  { id: 'test-desk', fn(t: number, u: number, s: Scene) { hdLamp(1, [0, 0, 0]); HD.safe.visible = true; HD.safe.position.set(...hdS(2.6, 0, -1)); HD.safe.pose(0.8); hdJewels(t, s.t0, hdS(2.6, 1, -0.3));
    HD.lock.visible = true; HD.lock.position.set(...hdS(-0.6, 1.35, 0.2)); HD.mag.visible = true; HD.mag.position.set(...hdS(0.5, 1.4, 0.3)); hdLook(hdS(0, 2.9, 4.6), hdS(0.6, 1.1, 0), 42, t); } },
  { id: 'test-leg', fn(t: number, u: number, s: Scene) { hdLamp(1, [0, 0, 2]); HD.desk.visible = false; HD.leg.visible = true; HD.leg.position.set(...hdS(0, 0, 2)); HD.dust.visible = true;
    for (let i = 0; i < 160; i++) { const a = i * 2.39996, r = 0.34 + hdFr(i * 0.618) * 0.05; HD.dust.put(i, HD_S[0] + Math.cos(a) * r, 0.3 + hdFr(i * 0.37) * 0.05, 2 + Math.sin(a) * r, 1); } HD.dust.done();
    HD.mag.visible = true; HD.mag.position.set(...hdS(0.5, 0.6, 2.6)); hdLook(hdS(1.2, 0.9, 4.2), hdS(0, 0.35, 2), 36, t); } },
  { id: 'test-london', fn(t: number, u: number, s: Scene) { HD.bus.visible = true; HD.bus.position.set(...hdL2(2.8, 0, -10 - u * 12)); HD.bus.rotation.y = Math.PI; HD.taxis[0].visible = true; HD.taxis[0].position.set(...hdL2(-2.5, 0, 6)); hdFog(t, hdL2(0, 0, 10));
    hdManAt(t, hdL2(-5, 0, 4), Math.PI, 1); hdLook(hdL2(3, 2.0, 22), hdL2(-1, 3.5, -10), 46, t); } },
  { id: 'test-court', fn(t: number, u: number, s: Scene) { hdLight('court'); HD.judges.forEach((j: any, i: number) => hdManAt(t, hdK2(-2 + i * 2, 1.15, -7.4), 0, 0, j)); hdManAt(t, hdK2(0, 0, 1.6), Math.PI, 0);
    HD.jury.forEach((j: any, i: number) => hdSit(j, hdK2(-9.4 - Math.floor(i / 6) * 1.1, 0.5 + Math.floor(i / 6) * 0.5, -4 + (i % 6) * 1.0), Math.PI / 2));
    HD.gavel.visible = true; HD.gavel.position.set(...hdK2(1.2, 2.53, -6.2)); hdLook(hdK2(4, 3.5, 9), hdK2(-1.5, 2, -4), 50, t); } },
  { id: 'test-ireland', fn(t: number, u: number, s: Scene) { hdLight('dusk'); HD.saleCar.visible = true; HD.saleCar.position.set(...hdI2(1, 0, -1)); hdManAt(t, hdI2(-1, 0, 0.5), 0.6, 0); HD.nameTag.visible = true; HD.nameTag.position.set(...hdI2(-1, 2.25, 0.8)); HD.nameTex.paint('W. BISHOP');
    HD.flags.forEach((f: any, k: number) => { f.visible = true; for (let i = 0; i < 20; i++) { const x = -12 + (i * 4 + k) * 0.3; f.put(i, HD_IR[0] + x, 3.6 - 0.4 * Math.sin((x + 12) / 24 * Math.PI) , HD_IR[2] - 11.5, 1, 1, 1, Math.PI, 0, 0); } f.done(); });
    hdLook(hdI2(4, 2.4, 10), hdI2(0, 1.6, -4), 46, t); } },
  { id: 'test-airport', fn(t: number, u: number, s: Scene) { HD.plane.spin(t, 1); HD.stairs.visible = true; HD.stairs.position.set(...hdA2(5.5, 0, -5)); HD.stairs.rotation.y = -0.5 + Math.PI / 2;
    HD.police.forEach((c: any, i: number) => { c.visible = true; c.position.set(...hdA2(-3 + i * 4, 0, 4)); c.rotation.y = 0.4; }); hdSiren(t, 1, hdA2(0, 0, 4)); hdLook(hdA2(-8, 3, 18), hdA2(2, 2.5, -6), 50, t); } },
  { id: 'test-map', fn(t: number, u: number, s: Scene) { hdLook([HD_M[0], 7.8, 23], [HD_M[0], 7.8, 0], 40, t); } },
];
hdShots(HD_TESTS, (t, u, shot, s) => { hdRest(t); shot.fn(t, u, s); });
