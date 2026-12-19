// World of "El Paso Dyatlov" (3D). Every name starts with "dy".
// Sets (one scene, far apart): the SLOPE with the tent (origin, downhill toward +z), the FOREST with the cedar and the fire (x 80),
// the RAVINE in May (x 160), the OFFICE of the investigation (x 240), the MODEL of the slope for the 2021 study (x 320).
// No bodies or wounds are ever shown: only places, marks and documents. Documents are illustrative recreations.
const DY: any = {};
const dyFr = (x: number) => x - Math.floor(x);
const dyAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const dyMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const DY_SERIF = "Georgia, 'DejaVu Serif', serif", DY_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const dyTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const dyTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = DY_SERIF) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// old paper: warm base, fibers, foxing spots, darker edges
const dyAged = (c: CanvasRenderingContext2D, w: number, h: number, base = '#e9dcc0', seed = 1) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 220; i++) { const k = dyFr(Math.sin(i * 12.9898 + seed) * 43758.5); c.fillStyle = `rgba(110,80,40,${0.02 + k * 0.05})`; c.fillRect(dyFr(i * 0.754877 + seed) * w, dyFr(i * 0.569840 + seed * 0.3) * h, 1 + k * 2, 1 + k * 2); }
  for (let i = 0; i < 14; i++) { const x = dyFr(i * 0.618 + seed) * w, y = dyFr(i * 0.382 + seed * 0.7) * h, r = 6 + dyFr(i * 0.91) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(140,95,40,0.22)'); g.addColorStop(1, 'rgba(140,95,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); e.addColorStop(0, 'rgba(90,60,20,0)'); e.addColorStop(1, 'rgba(90,60,20,0.38)'); c.fillStyle = e; c.fillRect(0, 0, w, h);
};
const dyLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22, col = '#6e6352', hgt = 6) => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.07, hgt); } };
// ---- materials
const dyGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const dyBoards = (key: string, base: string, vertical = false, w = 0.18) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), 'dy-boards-' + key, { bump: 0.02, color: `
  vec2 q = ${vertical ? 'vec2(p3World.x + p3World.z, p3World.y)' : 'vec2(p3World.y, p3World.x + p3World.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 6.0)) * 0.5 + p3N(vec2(q.x * 80.0, q.y * 3.0)) * 0.5; float peel = smoothstep(0.62, 0.75, p3F(q * 1.3 + id));
  vec3 c = vec3(${base}) * (0.7 + 0.35 * p3H1(vec2(id, 1.0))) * (0.8 + 0.3 * grain); c = mix(c, vec3(0.32, 0.24, 0.17), peel * 0.7); c *= 1.0 - 0.6 * seam;
  diffuseColor.rgb = c; p3Ht = grain * 0.4 - seam + peel * 0.3;` });
const dyWood = (key: string, base: string, sc = 6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), 'dy-wood-' + key, { bump: 0.006, roughness: 'roughnessFactor = mix(0.25, 0.6, p3Rough);', color: `
  vec2 p = p3World.xz + p3World.zy * 0.4 + p3World.xy * 0.2; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.4) * ${sc.toFixed(1)});
  vec3 c = vec3(${base}) * (0.7 + 0.35 * smoothstep(0.15, 0.85, rings)) * (0.9 + 0.15 * p3N(p * 30.0)); p3Rough = p3N(p * 4.0); diffuseColor.rgb = c; p3Ht = rings * 0.3;` });
const dyPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 }), 'dy-plaster-' + key, { bump: 0.02, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.8), f = p3N(p * 22.0); float stain = smoothstep(0.55, 0.8, p3F(p * vec2(1.6, 0.4) + 4.0)) * smoothstep(3.5, 0.5, p3World.y - ${'0.0'});
  vec3 c = vec3(${base}) * (0.75 + 0.35 * n) * (0.9 + 0.15 * f); c *= 1.0 - 0.35 * stain; diffuseColor.rgb = c; p3Ht = n * 0.6 + f * 0.4;` });
const dyBrass = () => DY.brass = DY.brass || new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: 0.22, metalness: 1.0 });
const dyLeather = (c = '#3b2416') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'dy-leather-' + c, { bump: 0.01, color: `
  float n = p3N(p3World.xy * 60.0 + p3World.zy * 40.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.3 * n); p3Ht = n;` });
const dyCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), 'dy-cloth-' + key, { bump: 0.004, color: `
  vec3 q = p3World * 34.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; float fold = p3N(vec2(p3World.x * 3.0 + p3World.z * 3.0, p3World.y * 1.2)); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.12 * w + 0.18 * fold); p3Ht = w * 0.3 + fold;` });
const dySheetM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
const dySheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), dySheetM(tex)); m.castShadow = true; m.receiveShadow = true; return m; };
// ---- light sprites
const dySprite = (tex: THREE.Texture, w: number, h: number, additive = true, depth = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(w, h, 1); return s; };
const dySoftT: Record<string, THREE.Texture> = {};
const dySoft = (rgb: string, core = 1) => dySoftT[rgb + core] = dySoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const dyHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = dySprite(dySoft(rgb, core), size, size); s.position.set(...p); return s; };
const dyOp = (s: THREE.Sprite, op: number) => { s.visible = op > 0.01; (s.material as THREE.SpriteMaterial).opacity = op; };
const dyBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// fog banks: big soft gray sprites drifting (normal blending, low opacity)
const dyFogT = () => DY.fogT = DY.fogT || p3Paint(256, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 30 + dyFr(i * 0.618) * 196, y = 40 + dyFr(i * 0.382) * 50, r = 30 + dyFr(i * 0.77) * 40;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,135,160,0.16)'); g.addColorStop(1, 'rgba(120,135,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });
const dyLamp = (shade = '#1f5a3a') => p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), dyBrass(), {}), p3Rod([0, 0, 0], [0, 0.42, 0], 0.012, dyBrass()),
  p3Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: shade, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), { p: [0, 0.44, 0] }), p3Mesh(p3Ball(0.04, 10, 8), dyGlow('#ffe2a8', 6), { p: [0, 0.4, 0] }));
const dyTypewriter = () => { const m = p3Std('#15171a', 0.3, 0.5); const g = p3Group(p3Mesh(p3Box(0.5, 0.13, 0.38), m, { p: [0, 0.065, 0] }), p3Mesh(p3Box(0.5, 0.1, 0.18), m, { p: [0, 0.18, -0.12], r: [0.5, 0, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 18), p3Std('#0a0a0a', 0.5), { p: [0, 0.27, -0.16], r: [0, 0, Math.PI / 2] }));
  const keys = p3Swarm(30, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), p3Std('#e8e2d0', 0.4)); for (let i = 0; i < 30; i++) keys.put(i, -0.2 + (i % 10) * 0.045, 0.15, 0.04 + Math.floor(i / 10) * 0.05, 1); keys.done(); g.add(keys);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { keys }); };
const dyLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };
const dyCork = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'dy-cork', { bump: 0.01, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3N(p * 70.0) * 0.6 + p3N(p * 9.0) * 0.4; diffuseColor.rgb = vec3(0.55, 0.38, 0.22) * (0.7 + 0.45 * n); p3Ht = n;` });
const dyPaint = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.55 });
const dyChrome = () => DY.chrome = DY.chrome || p3Std('#d9dde3', 0.15, 1);

// ---- snow: blue-white base, wind ripples (sastrugi), sparkles; uMelt shows brown earth through (May)
const dySnow = (key: string, melt = 0) => { const U = { uMelt: { value: melt } }; const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 }), 'dy-snow-' + key, { bump: 0.035, uniforms: U, glow: true, color: `
  vec2 p = p3World.xz; float rip = p3N(vec2(p.x * 0.7 + p.y * 0.25, p.y * 2.6)) * 0.6 + p3N(p * 0.35) * 0.4; float fine = p3N(p * 22.0);
  vec3 c = mix(vec3(0.72, 0.79, 0.9), vec3(0.95, 0.97, 1.0), smoothstep(0.25, 0.8, rip)) * (0.93 + 0.08 * fine);
  float earth = smoothstep(uMelt - 0.06, uMelt + 0.03, 1.0 - p3F(p * 1.1 + 3.0)); c = mix(c, vec3(0.24, 0.19, 0.14) * (0.7 + 0.5 * fine), earth * step(0.001, uMelt));
  float sp = step(0.988, p3H1(floor(p3World.xz * 70.0 + p3World.y * 13.0))); p3Glow = vec3(0.9, 0.95, 1.0) * sp * 0.35 * (1.0 - earth);
  diffuseColor.rgb = c; p3Ht = rip * 0.8 + fine * 0.2 - earth * 0.5;` }); return Object.assign(m, { U }); };
const dyBark = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'dy-bark-' + key, { bump: 0.05, color: `
  float a = atan(p3Pos.x, p3Pos.z); vec2 q = vec2(a * 3.0, p3World.y * 1.6); float n = p3F(q * vec2(1.0, 0.35)), crack = smoothstep(0.42, 0.5, p3N(vec2(a * 9.0, p3World.y * 0.8)));
  vec3 c = vec3(${base}) * (0.65 + 0.5 * n); c = mix(c, c * 0.35, crack); float sn = smoothstep(0.6, 0.85, p3N(q * 2.0)) * 0.35; c = mix(c, vec3(0.85, 0.9, 0.97), sn);
  diffuseColor.rgb = c; p3Ht = n - crack * 0.6;` });
const dyBirch = () => DY.birch = DY.birch || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), 'dy-birch', { bump: 0.02, color: `
  float a = atan(p3Pos.x, p3Pos.z); float m = step(0.78, p3N(vec2(a * 2.0, p3World.y * 5.0))) * step(0.3, p3N(vec2(a * 6.0, p3World.y * 1.0)));
  diffuseColor.rgb = mix(vec3(0.88, 0.87, 0.82), vec3(0.08, 0.07, 0.06), m); p3Ht = -m;` });
// tent canvas: worn khaki cotton with seams; uLit makes it glow warm from inside
const dyCanvas = () => { const U = { uLit: { value: 0 } }; const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, side: THREE.DoubleSide }), 'dy-canvas', { bump: 0.006, uniforms: U, glow: true, color: `
  vec3 q = p3World * 40.0; float w = p3N(q.xy + q.zy) * 0.5 + p3N(q.xz) * 0.5; float seam = smoothstep(0.93, 1.0, fract(p3World.x * 1.2)); float dirt = p3F(p3World.xz * 2.0 + p3World.y);
  vec3 c = vec3(0.52, 0.5, 0.4) * (0.82 + 0.2 * w) * (0.85 + 0.2 * dirt); c *= 1.0 - 0.25 * seam; diffuseColor.rgb = c; p3Glow = vec3(1.0, 0.6, 0.28) * uLit * (0.35 + 0.2 * w); p3Ht = w;` });
  return Object.assign(m, { U }); };
const dyStd = (c: string, r = 0.8) => p3Std(c, r);

// ---- people in winter gear. pose({ walk, ski, run, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean, t }), gear({ coat, boots, skis, poles, pack })
type DyPose = { walk?: number; ski?: number; run?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number };
const dyPerson = (o: { coat: string; pants?: string; skin?: string; hat?: 'knit' | 'ushanka' | 'hood'; hatC?: string; s?: number; dark?: boolean; probe?: boolean }) => {
  const black = p3Std('#06080c', 0.8), skin = o.dark ? black : p3Std(o.skin || '#d8ab8a', 0.55), coat = o.dark ? black : dyCloth(o.coat), pants = o.dark ? black : dyCloth(o.pants || '#2a2c33'),
    sweater = o.dark ? black : dyCloth('#8d8478', 'sweater'), boot = o.dark ? black : dyCloth('#3a3632', 'felt'), sock = o.dark ? black : dyCloth('#b9b2a6', 'sock'), mitt = o.dark ? black : dyCloth('#5a3a2a', 'mitt');
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    hip.add(p3Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.46, 12), pants, { p: [0, -0.22, 0] }));
    const bt = p3Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.2, 12), boot, { p: [0, -0.36, 0] }), bf = p3Mesh(p3Box(0.12, 0.08, 0.27), boot, { p: [0, -0.45, 0.05] });
    const sk = p3Mesh(p3Box(0.1, 0.06, 0.22), sock, { p: [0, -0.46, 0.04] });
    const ski = p3Mesh(p3Box(0.075, 0.025, 1.9), dyWood('ski', '0.42, 0.24, 0.12', 3), { p: [0, -0.5, 0.15] }); ski.add(p3Mesh(p3Box(0.075, 0.025, 0.18), dyWood('ski', '0.42, 0.24, 0.12', 3), { p: [0, 0.04, 0.95], r: [-0.5, 0, 0] }));
    knee.add(p3Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.44, 12), pants, { p: [0, -0.2, 0] }), bt, bf, sk, ski); hip.add(knee); body.add(hip); return { hip, knee, boots: [bt, bf], sock: sk, ski }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x, 1.47, 0); const el = new THREE.Group(); el.position.y = -0.3; el.rotation.order = 'YXZ';
    const up = p3Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.32, 12), coat, { p: [0, -0.15, 0] }), lo = p3Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.28, 12), coat, { p: [0, -0.14, 0] });
    const pole = new THREE.Group(); pole.position.y = -0.31; pole.add(p3Rod([0, 0.08, 0], [0, -1.2, 0], 0.011, p3Std('#2a2622', 0.4, 0.4)), p3Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), p3Std('#2a2622', 0.6), { p: [0, -1.05, 0], r: [Math.PI / 2, 0, 0] }));
    const probe = p3Rod([0, -0.31, 0.02], [0, 1.6, 0.02], 0.014, dyWood('probe', '0.5, 0.38, 0.22')); probe.add(p3Rod([0, -1.9, 0], [0, -2.9, 0], 0.012, p3Std('#2a2a2a', 0.4, 0.6)));
    sh.add(up); el.add(lo, p3Mesh(p3Ball(0.06, 12, 10), mitt, { p: [0, -0.31, 0], s: [0.9, 1.15, 0.8] }), pole, probe); sh.add(el); body.add(sh); return { sh, el, sleeves: [up, lo], pole, probe }; };
  const L = mkLeg(-0.1), R = mkLeg(0.1), AL = mkArm(-0.27), AR = mkArm(0.27);
  // torso: a padded anorak wider than the chest (coat on), or a wool sweater (coat off)
  const anorak = p3Group(p3Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.68, 18), coat, { p: [0, 1.18, 0], s: [1, 1, 0.74] }), p3Mesh(p3Ball(0.25, 18, 10), coat, { p: [0, 1.45, 0], s: [1.04, 0.45, 0.74] }),
    p3Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 24), dyCloth('#26221e', 'belt'), { p: [0, 0.98, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.74, 1] }), p3Mesh(p3Box(0.02, 0.6, 0.02), p3Std('#1a1a1a', 0.5), { p: [0, 1.2, 0.18] }));
  const knit = p3Group(p3Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.64, 18), sweater, { p: [0, 1.2, 0], s: [1, 1, 0.7] }), p3Mesh(p3Ball(0.21, 18, 10), sweater, { p: [0, 1.45, 0], s: [1.05, 0.45, 0.7] }));
  const pack = p3Group(p3Mesh(p3Box(0.38, 0.5, 0.22), dyCloth('#4a4636', 'pack'), { p: [0, 1.22, -0.27] }), p3Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.44, 14), dyCloth('#6a5a40', 'roll'), { p: [0, 1.52, -0.27], r: [0, 0, Math.PI / 2] }));
  body.add(anorak, knit, pack);
  const neck = new THREE.Group(); neck.position.y = 1.56; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.17; neck.add(head); neck.add(p3Mesh(new THREE.TorusGeometry(0.075, 0.04, 8, 18), o.dark ? black : dyCloth('#7a2a22', 'scarf'), { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0] }));
  head.add(p3Mesh(p3Ball(0.12, 22, 18), skin, { s: [0.88, 1.08, 0.95] }));
  if (!o.dark) { const eye = p3Std('#0d0a08', 0.3); head.add(p3Mesh(p3Ball(0.013, 8, 6), eye, { p: [-0.038, 0.02, 0.105] }), p3Mesh(p3Ball(0.013, 8, 6), eye, { p: [0.038, 0.02, 0.105] }),
      p3Mesh(p3Cone(0.017, 0.05, 6), skin, { p: [0, -0.01, 0.118], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(0.045, 0.007, 0.01), p3Std('#7a4a3a', 0.6), { p: [0, -0.06, 0.103] })); }
  const hc = o.dark ? black : dyCloth(o.hatC || '#3a4a6a', 'hat' + (o.hatC || '')), hat = o.hat || 'knit';
  if (hat === 'knit') head.add(p3Mesh(new THREE.SphereGeometry(0.128, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hc, { p: [0, 0.02, -0.005] }), p3Mesh(new THREE.TorusGeometry(0.118, 0.022, 8, 22), hc, { p: [0, 0.0, 0], r: [Math.PI / 2 - 0.15, 0, 0] }), p3Mesh(p3Ball(0.04, 10, 8), o.dark ? black : dyCloth('#e8e0d0', 'pom'), { p: [0, 0.15, -0.01] }));
  if (hat === 'ushanka') { const fur = o.dark ? black : dyCloth('#4a3a2c', 'fur'); head.add(p3Mesh(new THREE.SphereGeometry(0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), fur, { p: [0, 0.02, 0] }), p3Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 20), fur, { p: [0, 0.03, 0] }),
      p3Mesh(p3Box(0.05, 0.13, 0.1), fur, { p: [-0.12, -0.04, 0] }), p3Mesh(p3Box(0.05, 0.13, 0.1), fur, { p: [0.12, -0.04, 0] })); }
  if (hat === 'hood') head.add(p3Mesh(new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), coat, { p: [0, 0.0, -0.02], r: [-0.25, 0, 0] }));
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); if (o.s) root.scale.setScalar(o.s);
  const self = Object.assign(root, { body, head, neck, armR: AR, armL: AL, legR: R, legL: L,
    gear(g: { coat?: boolean; boots?: boolean; skis?: boolean; poles?: boolean; pack?: boolean; probe?: boolean } = {}) {
      const coatOn = g.coat ?? true, bootsOn = g.boots ?? true; anorak.visible = coatOn; knit.visible = !coatOn; pack.visible = g.pack ?? false;
      for (const A of [AL, AR]) { A.sleeves.forEach((m: any) => (m.material = coatOn ? coat : sweater)); A.pole.visible = !!g.poles; A.probe.visible = false; }
      AR.probe.visible = !!g.probe; for (const G of [L, R]) { G.boots.forEach((m: any) => (m.visible = bootsOn)); G.sock.visible = !bootsOn; G.ski.visible = !!g.skis; } return self; },
    pose(p: DyPose = {}) {
      const t = p.t || 0, walk = p.walk || 0, ski = p.ski || 0, run = p.run || 0, f = run ? 9 : ski ? 4.2 : 5.2, ph = t * f, a = Math.sin(ph) * (0.42 * walk + 0.7 * run + 0.32 * ski);
      L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0);
      L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * (0.9 * walk + run) + 0.18 * ski; R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * (0.9 * walk + run) + 0.18 * ski;
      body.position.y = (walk + run) * 0.03 * Math.abs(Math.sin(ph)) - 0.03 * ski; body.rotation.x = (p.lean || 0) + 0.2 * run + 0.14 * ski + 0.06 * walk;
      const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
      const ar = p.aR || [0, 0, 0], al = p.aL || [0, 0, 0], sw = ski ? Math.sin(ph) * 0.7 * ski : 0;
      AR.sh.rotation.set(-a * 0.8 - ar[0] - sw - 0.25 * ski, 0, ar[1] + 0.1); AR.el.rotation.set(-(ar[2] || 0) - (walk + run) * 0.25 - 0.3 * ski, -(ar[3] || 0), 0);
      AL.sh.rotation.set(a * 0.8 - al[0] + sw - 0.25 * ski, 0, -al[1] - 0.1); AL.el.rotation.set(-(al[2] || 0) - (walk + run) * 0.25 - 0.3 * ski, al[3] || 0, 0);
      for (const A of [AR, AL]) A.pole.rotation.x = 0.45 - A.sh.rotation.x - A.el.rotation.x; for (const G of [L, R]) G.ski.rotation.x = -G.hip.rotation.x - G.knee.rotation.x - body.rotation.x;
      const hd = p.head || [0, 0]; neck.rotation.set(hd[0], hd[1], 0); return self; } });
  return self.gear({});
};
// poses that repeat
const DY_HUG = { aR: [0.35, -0.15, 1.75, 0.95], aL: [0.35, -0.15, 1.75, 0.95] }, DY_WAVE = { aR: [2.7, 0.35, 0.3] };

// ---- the tent: long ridge tent along x (4 x 1.8 x 1.1 m), downhill side faces +z. states: lit 0..1, snow 0..1, cut 0..1
const dyTent = (sc = 1) => { const Lx = 4, W = 1.8, H = 1.1, sl = Math.hypot(W / 2, H), th = Math.atan2(W / 2, H), cv = dyCanvas(), g = new THREE.Group();
  const front = p3Mesh(new THREE.PlaneGeometry(Lx, sl, 24, 6), cv, { p: [0, H / 2, W / 4], r: [-th, 0, 0] }), back = p3Mesh(new THREE.PlaneGeometry(Lx, sl, 24, 6), cv, { p: [0, H / 2, -W / 4], r: [th, 0, 0] });
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, H); tri.closePath();
  const endA = p3Mesh(new THREE.ShapeGeometry(tri), cv, { p: [Lx / 2, 0, 0], r: [0, Math.PI / 2, 0] }), endB = p3Mesh(new THREE.ShapeGeometry(tri), cv, { p: [-Lx / 2, 0, 0], r: [0, Math.PI / 2, 0] });
  const floor = p3Mesh(new THREE.PlaneGeometry(Lx, W), dyCloth('#3a3a30', 'tfloor'), { p: [0, 0.01, 0], r: [-Math.PI / 2, 0, 0] });
  const pm = p3Std('#2a2622', 0.4, 0.4); g.add(front, back, endA, endB, floor, p3Rod([Lx / 2 + 0.05, 0, 0], [Lx / 2 + 0.05, H + 0.25, 0], 0.016, pm), p3Rod([-Lx / 2 - 0.05, 0, 0], [-Lx / 2 - 0.05, H + 0.25, 0], 0.016, pm), p3Rod([-Lx / 2 - 0.05, H, 0], [Lx / 2 + 0.05, H, 0], 0.012, pm));
  for (const s of [-1, 1]) g.add(p3Rod([s * (Lx / 2 + 0.05), H + 0.2, 0], [s * (Lx / 2 + 1.4), 0, 0], 0.006, p3Std('#c8c0a8', 0.8)));
  // three slits on the downhill panel: dark (or lit) strips that grow from the top, with flaps that shiver
  const slitM = new THREE.MeshBasicMaterial({ color: '#0a0a0c', side: THREE.DoubleSide, toneMapped: false }), slits = [-1.05, 0.05, 1.15].map((x) => { const pv = new THREE.Group(); pv.position.set(x, H - 0.15, 0.15); pv.rotation.x = -th;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.0), slitM); m.position.set(0, -0.5, 0.012); pv.add(m); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.9), cv); fl.position.set(0.08, -0.5, 0.02); pv.add(fl); g.add(pv); return Object.assign(pv, { m, fl }); });
  // snow drift on the uphill side and on the roof
  const sn = dySnow('tent'); const drift = p3Mesh(new THREE.CylinderGeometry(1, 1, Lx + 0.6, 24, 1, false, 0, Math.PI), sn, { p: [0, 0, -W / 2], r: [0, 0, Math.PI / 2], s: [1.05, 1, 0.9] });
  const roof = p3Mesh(p3Box(Lx * 0.8, 0.14, 0.9), sn, { p: [0.2, H * 0.72, -0.35], r: [th, 0, 0] }), lump = p3Mesh(p3Ball(0.6, 16, 10), sn, { p: [1.6, 0.25, 0.9], s: [1.2, 0.5, 0.8] });
  g.add(drift, roof, lump);
  const lamp = new THREE.PointLight('#ffb870', 0, 7, 1.6); lamp.position.set(0.3, 0.75, 0); g.add(lamp);
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); g.scale.setScalar(sc);
  return Object.assign(g, { cv, slits, set(o: { lit?: number; snow?: number; cut?: number; t?: number } = {}) { const lit = o.lit || 0, snow = o.snow || 0, cut = o.cut || 0, t = o.t || 0;
    cv.U.uLit.value = lit; lamp.intensity = lit * 9 * sc * sc; slitM.color.set(lit > 0.05 ? '#fff2c0' : '#0a0a0c');
    slits.forEach((s: any, i: number) => { const k = p3Clamp(cut * 3 - i); s.visible = k > 0.01; s.m.scale.y = k; s.m.position.y = -0.5 * k; s.fl.scale.y = k; s.fl.position.y = -0.5 * k; s.fl.rotation.y = k * (0.25 + 0.2 * Math.sin(t * 7 + i * 2)); });
    drift.visible = snow > 0.01; drift.scale.set(1.05 * snow, 1, 0.9 * snow); roof.visible = lump.visible = snow > 0.3; roof.scale.setScalar(Math.min(1, snow)); lump.scale.set(1.2 * snow, 0.5 * snow, 0.8 * snow); } });
};
// what stays inside the tent: felt boots in a row, packs, folded coats, a pot (items 0..1 pop one after another)
const dyInside = () => { const g = new THREE.Group(), list: THREE.Object3D[] = [], boot = dyCloth('#3a3632', 'felt');
  for (let i = 0; i < 6; i++) { const b = p3Group(p3Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.3, 12), boot, { p: [0, 0.15, 0] }), p3Mesh(p3Box(0.11, 0.08, 0.25), boot, { p: [0, 0.04, 0.06] }), p3Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.3, 12), boot, { p: [0.15, 0.15, 0] }), p3Mesh(p3Box(0.11, 0.08, 0.25), boot, { p: [0.15, 0.04, 0.06] }));
    b.position.set(-1.6 + i * 0.36, 0.01, -0.55); b.rotation.y = 0.2 * Math.sin(i * 2.1); g.add(b); list.push(b); }
  ['#8a3a2a', '#2f4a6a', '#4a5a3a', '#6a5a3a'].forEach((c, i) => { const k = p3Mesh(p3Box(0.5, 0.1, 0.38), dyCloth(c), { p: [-1.2 + i * 0.6, 0.06, 0.25], r: [0, 0.1 * i, 0] }); g.add(k); list.push(k); });
  [0, 1].forEach((i) => { const pk = p3Group(p3Mesh(p3Box(0.4, 0.5, 0.24), dyCloth('#4a4636', 'pack'), { p: [0, 0.25, 0] }), p3Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.44, 14), dyCloth('#6a5a40', 'roll'), { p: [0, 0.55, 0], r: [0, 0, Math.PI / 2] })); pk.position.set(1.0 + i * 0.5, 0, -0.4); g.add(pk); list.push(pk); });
  const pot = p3Group(p3Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.18, 20), p3Std('#5a5a58', 0.35, 0.8), { p: [0, 0.09, 0] }), p3Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 20), p3Std('#c8b080', 0.6), { p: [0, 0.16, 0] }),
    p3Mesh(p3Box(0.3, 0.06, 0.2), p3Std('#b08a50', 0.7), { p: [0.3, 0.03, 0.05] })); pot.position.set(0.4, 0.01, 0.55); g.add(pot); list.push(pot);
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return Object.assign(g, { list, set(k: number) { list.forEach((m, i) => { const v = p3Clamp(k * list.length - i); m.visible = v > 0.01; m.scale.setScalar(0.2 + 0.8 * v + 0.15 * Math.sin(v * Math.PI)); }); } }); };

// ---- trees, fire, flags
const dyFir = (h = 7, seed = 1) => { const dark = p3Std('#1c2e24', 0.9), sn = dySnow('fir'), g = new THREE.Group(); g.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.18, h * 0.4, 8), dyBark('fir', '0.25, 0.18, 0.12'), { p: [0, h * 0.2, 0] }));
  for (let i = 0; i < 4; i++) { const y = h * (0.28 + i * 0.18), r = h * (0.24 - i * 0.045); g.add(p3Mesh(p3Cone(r, h * 0.32, 9), dark, { p: [0, y, 0], r: [0, seed + i, 0] }), p3Mesh(p3Cone(r * 0.82, h * 0.13, 9), sn, { p: [0, y + h * 0.08, 0], r: [0, seed + i, 0] })); }
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const dyCedar = () => { const g = new THREE.Group(), dark = p3Std('#22352a', 0.9), sn = dySnow('cedar'); g.add(p3Mesh(new THREE.CylinderGeometry(0.32, 0.5, 9, 18), dyBark('cedar', '0.36, 0.26, 0.18'), { p: [0, 4.5, 0] }));
  for (let i = 0; i < 6; i++) { const a = i * 2.39, y = 2.2 + i * 0.35; g.add(p3Rod([0, y, 0], [Math.cos(a) * 0.9, y + 0.15, Math.sin(a) * 0.9], 0.05, dyBark('cedar', '0.36, 0.26, 0.18'))); }
  for (let i = 0; i < 9; i++) { const a = i * 2.39, r = 1.2 + (i % 3) * 0.6, y = 5 + i * 0.75; g.add(p3Mesh(p3Ball(1.3 - i * 0.05, 10, 8), dark, { p: [Math.cos(a) * r * 0.7, y, Math.sin(a) * r * 0.7], s: [1.4, 0.7, 1.4] }), p3Mesh(p3Ball(1.0 - i * 0.04, 10, 8), sn, { p: [Math.cos(a) * r * 0.7, y + 0.35, Math.sin(a) * r * 0.7], s: [1.4, 0.35, 1.4] })); }
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
const dyFire = () => { const char = p3Std('#1a1410', 0.95), g = new THREE.Group();
  for (let i = 0; i < 5; i++) g.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 8), char, { p: [0, 0.08, 0], r: [Math.PI / 2, i * 0.63, 0.15] }));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(p3Mesh(new THREE.DodecahedronGeometry(0.11), p3Std('#4a4a4c', 0.9), { p: [Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55], s: [1, 0.7, 1] })); }
  const em = p3Swarm(24, p3Ball(0.025, 6, 4), dyGlow('#ff6a20', 3)); for (let i = 0; i < 24; i++) em.put(i, (dyFr(i * 0.754877) - 0.5) * 0.5, 0.06 + dyFr(i * 0.31) * 0.06, (dyFr(i * 0.569840) - 0.5) * 0.5, 1); em.done(); g.add(em);
  const halo = dyHalo('255,110,40', [0, 0.2, 0], 1.6, 0.6); g.add(halo); const light = new THREE.PointLight('#ff7a30', 0, 6, 1.6); light.position.y = 0.4; g.add(light);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { set(k: number, t: number) { const fl = 0.75 + 0.25 * Math.sin(t * 6) * Math.sin(t * 2.3 + 1); em.visible = k > 0.01; em.scale.setScalar(Math.max(0.01, k)); dyOp(halo, 0.55 * k * fl); light.intensity = 3 * k * fl; } }); };
const dyFlag = () => { const g = p3Group(p3Rod([0, 0, 0], [0, 1.3, 0], 0.015, p3Std('#2a2a2a', 0.5)), p3Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshStandardMaterial({ color: '#d0201c', roughness: 0.7, side: THREE.DoubleSide }), { p: [0.2, 1.15, 0] }));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };

// ---- textures: route map, case page, forensic report, cards
const DY_MONO = "'DejaVu Sans Mono', monospace";
const dyMapTex = () => dyTex(1400, 1000, (c) => { dyAged(c, 1400, 1000, '#e8dcc0', 31);
  for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(120,80,40,${0.25 + (k % 4 === 0 ? 0.25 : 0)})`; c.lineWidth = k % 4 === 0 ? 4 : 2; c.beginPath();
    for (let a = 0; a <= 80; a++) { const th = a / 80 * Math.PI * 2, r = 60 + k * 32 + 14 * Math.sin(th * 3 + k) + 10 * Math.sin(th * 5 - k); const x = 560 + Math.cos(th) * r * 1.3, y = 420 + Math.sin(th) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.strokeStyle = '#2a5a9a'; c.lineWidth = 6; c.beginPath(); c.moveTo(1300, 900); c.bezierCurveTo(1100, 860, 1050, 700, 980, 640); c.bezierCurveTo(920, 580, 1000, 380, 1180, 300); c.stroke();
  c.setLineDash([22, 14]); c.strokeStyle = '#b3121c'; c.lineWidth = 8; c.beginPath(); c.moveTo(150, 880); c.bezierCurveTo(260, 760, 380, 620, 520, 470); c.stroke(); c.setLineDash([]);
  dyTxt(c, 'KHOLAT SYAKHL', 560, 410, 44, '#3a2410', 900, 'center', DY_MONO); dyTxt(c, '1079', 560, 460, 30, '#5a3a20', 700, 'center', DY_MONO);
  c.fillStyle = '#b3121c'; c.save(); c.translate(600, 560); c.rotate(0.785); c.fillRect(-30, -6, 60, 12); c.fillRect(-6, -30, 12, 60); c.restore(); dyTxt(c, 'TIENDA', 690, 560, 30, '#b3121c', 900, 'left', DY_MONO);
  c.fillStyle = '#2a5a2a'; c.beginPath(); c.arc(960, 700, 18, 0, Math.PI * 2); c.fill(); dyTxt(c, 'CEDRO', 990, 700, 30, '#2a4a2a', 900, 'left', DY_MONO);
  c.strokeStyle = '#3a2410'; c.lineWidth = 4; c.beginPath(); c.moveTo(1020, 760); c.quadraticCurveTo(1060, 800, 1040, 850); c.stroke(); dyTxt(c, 'BARRANCO', 1070, 830, 30, '#3a2410', 900, 'left', DY_MONO);
  dyTxt(c, 'RUTA · FEBRERO 1959', 700, 70, 52, '#1a1410', 900, 'center', DY_MONO); dyTxt(c, 'MONTES URALES', 700, 950, 36, '#5a3a20', 700, 'center', DY_MONO); });
const dyCaseTex = () => DY.caseTex = dyLive(620, 840, (c, k) => { const [a, b, st] = k.split('|'); dyAged(c, 620, 840, '#efe6d0', 19);
  dyTxt(c, 'EXPEDIENTE · 1959', 310, 70, 34, '#1a1410', 900, 'center', DY_MONO); c.fillStyle = '#1a1410'; c.fillRect(40, 100, 540, 3);
  dyTxt(c, 'GRUPO DE 9 EXCURSIONISTAS', 310, 150, 26, '#3a2c1e', 700, 'center', DY_MONO); dyTxt(c, 'CAUSA DE LA MUERTE:', 50, 250, 30, '#3a2c1e', 700, 'left', DY_MONO);
  c.strokeStyle = '#3a2c1e'; c.lineWidth = 3; c.strokeRect(50, 280, 520, 200); if (a) { dyTxt(c, a, 310, 345, 40, '#1a1410', 900, 'center', DY_MONO); dyTxt(c, b || '', 310, 410, 40, '#1a1410', 900, 'center', DY_MONO); }
  else dyTxt(c, '?', 310, 380, 120, '#7a1818', 900, 'center', DY_FONT);
  dyLines(c, 50, 540, 520, 6, 28, '#8a7e6a', 6);
  if (st) { c.save(); c.translate(310, 750); c.rotate(-0.1); c.globalAlpha = 0.88; c.strokeStyle = '#a3171f'; c.lineWidth = 8; c.strokeRect(-250, -50, 500, 100); dyTxt(c, st, 0, 4, 56, '#a3171f', 900, 'center', DY_FONT); c.restore(); } });
const dyCoverTex = (top: string, mid: string, low: string, base = '#d8bf86', seed = 17) => dyTex(620, 840, (c) => { dyAged(c, 620, 840, base, seed); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 0, 620, 70);
  dyTxt(c, top, 310, 170, 30, '#3a2a14', 700, 'center', DY_MONO); c.fillStyle = '#efe6cf'; c.fillRect(90, 300, 440, 220); c.strokeStyle = '#3a2a14'; c.lineWidth = 3; c.strokeRect(90, 300, 440, 220);
  dyTxt(c, mid, 310, 380, 78, '#1a1410', 900, 'center', DY_MONO); dyTxt(c, low, 310, 465, 34, '#1a1410', 700, 'center', DY_MONO); });
const dyReportTex = () => dyTex(700, 960, (c) => { dyAged(c, 700, 960, '#ece2c8', 29); dyTxt(c, 'INFORME FORENSE', 350, 80, 44, '#1a1410', 900, 'center', DY_MONO); c.fillStyle = '#1a1410'; c.fillRect(60, 115, 580, 3);
  dyLines(c, 60, 160, 580, 5, 30, '#6e6352', 7); c.strokeStyle = '#b3121c'; c.lineWidth = 5; c.strokeRect(50, 330, 600, 80); dyTxt(c, 'LESIONES INTERNAS GRAVES', 350, 372, 34, '#1a1410', 900, 'center', DY_MONO);
  dyLines(c, 60, 450, 580, 4, 30, '#6e6352', 7); c.strokeRect(50, 590, 600, 80); dyTxt(c, 'SIN HERIDAS EXTERNAS', 350, 632, 34, '#1a1410', 900, 'center', DY_MONO);
  dyLines(c, 60, 710, 580, 5, 30, '#6e6352', 7); dyTxt(c, 'RECREACIÓN ILUSTRATIVA', 350, 920, 22, 'rgba(90,70,50,0.7)', 700, 'center', DY_MONO); });
const DY_NAMES = ['DYATLOV', 'KOLMOGOROVA', 'DUBININA', 'KOLEVATOV', 'SLOBODIN', 'KRIVONISCHENKO', 'DOROSHENKO', 'THIBEAUX-BRIGNOLLE', 'ZOLOTARYOV'];
const dyIdTex = (i: number) => dyTex(300, 380, (c) => { dyAged(c, 300, 380, '#ece2c8', 40 + i); c.fillStyle = '#3a4048'; c.fillRect(20, 20, 260, 260); c.fillStyle = '#12161c'; c.beginPath(); c.arc(150, 120, 50, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(150, 280, 95, 90, 0, Math.PI, 0); c.fill();
  const n = DY_NAMES[i]; dyTxt(c, n, 150, 325, n.length > 12 ? 19 : n.length > 9 ? 24 : 30, '#1a1410', 900, 'center', DY_MONO); dyTxt(c, '1959', 150, 360, 22, '#7a1818', 700, 'center', DY_MONO); });
const dyTheoryTex = (txt: string, seed: number) => dyTex(420, 280, (c) => { dyAged(c, 420, 280, '#e9e0f2', seed); c.strokeStyle = '#6a3aa8'; c.lineWidth = 6; c.strokeRect(10, 10, 400, 260);
  dyTxt(c, 'TEORÍA', 210, 70, 34, '#6a3aa8', 900, 'center', DY_FONT); const p = txt.split(' '); p.forEach((s, i) => dyTxt(c, s, 210, 140 + i * 56 - (p.length - 1) * 28, 44, '#1a1410', 900, 'center', DY_MONO)); });
const dyFootTex = () => dyTex(256, 512, (c) => { c.clearRect(0, 0, 256, 512); const sh = (x: number, y: number, rx: number, ry: number, a = 0) => { const g = c.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); g.addColorStop(0, 'rgba(60,80,120,0.75)'); g.addColorStop(0.7, 'rgba(90,110,150,0.45)'); g.addColorStop(1, 'rgba(120,140,180,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fill(); };
  sh(128, 300, 80, 170); sh(128, 430, 70, 70); [[60, 110], [100, 80], [140, 72], [180, 84], [214, 120]].forEach(([x, y], i) => sh(x, y, 22 - i * 1.5 + (i === 0 ? 6 : 0), 28)); });
const dyQTex = () => DY.qT = DY.qT || dyTex(128, 160, (c) => { c.shadowColor = '#7aa8ff'; c.shadowBlur = 18; dyTxt(c, '?', 64, 84, 130, '#eef4ff', 900, 'center', DY_SERIF); });

// ---- the set
const DY_FO: Vec3 = [80, 0, 0], DY_RV: Vec3 = [160, 0, 0], DY_OF: Vec3 = [240, 0, 0], DY_MD: Vec3 = [320, 0, 0];
const dyFo = (x: number, y: number, z: number): Vec3 => [DY_FO[0] + x, y, z];
const dyRv = (x: number, y: number, z: number): Vec3 => [DY_RV[0] + x, y, z];
const dyOf = (x: number, y: number, z: number): Vec3 => [DY_OF[0] + x, y, z];
const dyMd = (x: number, y: number, z: number): Vec3 => [DY_MD[0] + x, y, z];
// the slope: downhill toward +z (1 m down every 5 m), soft waves away from the tent line, rising into the ridge behind
const dyH = (x: number, z: number) => (z > -40 ? -0.2 * z : 8 + 6 * (1 - Math.exp((z + 40) / 15))) + 0.5 * Math.sin(x * 0.05) * Math.sin(z * 0.04);
const dyS = (x: number, z: number, lift = 0): Vec3 => [x, dyH(x, z) + lift, z];
const DY_TENT: Vec3 = [0, 0.2, 0];
const dyTrackPt = (v: number): Vec3 => { const z = 1.6 + v * 46, x = 1.2 * Math.sin(z * 0.07) + 0.4 * Math.sin(z * 0.19); return dyS(x, z, 0.015); };
const dyInit = (w: World) => {
  if (DY.st) return DY.st;
  const st = DY.st = p3Stage(w, { finish: { sat: 1.05, curve: 0.5, vignette: 0.9, grain: 0.035 }, far: 1500 }), scene = st.scene;
  scene.background = null; scene.environmentIntensity = 0.3; scene.fog = new THREE.FogExp2('#0b1428', 0.012); w.renderer.toneMappingExposure = 1.1;
  st.scene.traverse((o: any) => { if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(1024, 1024); });
  DY.hemi = new THREE.HemisphereLight('#6a80b8', '#0a0e18', 0.5); scene.add(DY.hemi);
  const moon = DY.moon = new THREE.DirectionalLight('#a8c0ff', 1.4); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 140 }); moon.shadow.bias = -0.0006; scene.add(moon, moon.target);
  DY.key = new THREE.SpotLight('#ffd9a0', 0, 30, 0.55, 0.5, 1.3); DY.key.castShadow = true; DY.key.shadow.mapSize.set(1024, 1024); DY.key.shadow.bias = -0.0004; scene.add(DY.key, DY.key.target);
  // sky dome (gradient) and stars
  DY.skyU = { uTop: { value: new THREE.Color('#02040c') }, uHor: { value: new THREE.Color('#1a2a50') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({ uniforms: DY.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP; void main(){ float h = clamp(vP.y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.6)), 1.0); }' }));
  dome.renderOrder = -10; scene.add(dome); DY.dome = dome;
  const sp: number[] = []; for (let i = 0; i < 1800; i++) { const a = dyFr(i * 0.754877) * Math.PI * 2, y = 0.06 + dyFr(i * 0.569840) * 0.94, r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 1200, y * 1200, Math.sin(a) * r * 1200); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  DY.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe8ff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false })); scene.add(DY.stars);
  DY.moonDisk = dySprite(dySoft('225,235,255', 1), 60, 60); DY.moonDisk.position.set(-260, 330, -900); (DY.moonDisk.material as THREE.SpriteMaterial).fog = false; scene.add(DY.moonDisk);
  DY.moonHalo = dySprite(dySoft('140,170,255', 0.5), 360, 360); DY.moonHalo.position.copy(DY.moonDisk.position); (DY.moonHalo.material as THREE.SpriteMaterial).fog = false; scene.add(DY.moonHalo);
  // ===== SLOPE (origin)
  const sg2 = new THREE.PlaneGeometry(260, 260, 150, 150); sg2.rotateX(-Math.PI / 2); const pa = sg2.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i) + 30; pa.setXYZ(i, x, dyH(x, z), z); } sg2.computeVertexNormals();
  DY.snow = dySnow('slope'); const ground = new THREE.Mesh(sg2, DY.snow); ground.receiveShadow = true; scene.add(ground);
  scene.add(p3Mesh(p3Box(5.4, 0.6, 2.8), DY.snow, { p: [0, -0.1, 0] }));
  // distant ridges: rounded hills and peaks with snow
  const rockS = dySnow('peaks'); [[-260, -420, 120, 140], [-90, -470, 150, 180], [110, -440, 130, 150], [300, -480, 160, 190], [-420, -300, 120, 110], [440, -320, 110, 120], [20, -620, 200, 230]].forEach(([x, z, r, h]) => {
    const m = p3Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), rockS, { p: [x, -20, z], s: [1.3, h / r, 1] }); scene.add(m); });
  DY.tent = dyTent(); DY.tent.position.set(...DY_TENT); scene.add(DY.tent);
  DY.inside = dyInside(); DY.tent.add(DY.inside);
  // footprints going down the slope: pairs in a column (socks: small, soft-edged)
  const ftT = dyTex(64, 128, (c) => { const g = c.createRadialGradient(32, 64, 2, 32, 64, 34); g.addColorStop(0, 'rgba(40,55,90,0.85)'); g.addColorStop(0.7, 'rgba(70,90,130,0.5)'); g.addColorStop(1, 'rgba(90,110,150,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(32, 64, 26, 58, 0, 0, Math.PI * 2); c.fill(); });
  DY.prints = p3Swarm(360, new THREE.PlaneGeometry(0.13, 0.28), new THREE.MeshBasicMaterial({ map: ftT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); scene.add(DY.prints);
  DY.bigFoot = p3Mesh(new THREE.PlaneGeometry(0.75, 1.5), new THREE.MeshBasicMaterial({ map: dyFootTex(), transparent: true, depthWrite: false }), {}); scene.add(DY.bigFoot);
  DY.flags = [0, 1, 2, 3].map(() => { const f = dyFlag(); scene.add(f); return f; });
  // the slab avalanche: a block of snow on the slope above the tent, the crown crack
  DY.slab = p3Mesh(p3Box(7, 0.6, 4.5), [p3Std('#7f9cc8', 0.6), p3Std('#7f9cc8', 0.6), DY.snow, p3Std('#6a88b8', 0.6), p3Std('#9ab6e0', 0.6), p3Std('#6a88b8', 0.6)] as any, { r: [Math.atan(0.2), 0, 0] }); DY.slab.castShadow = true; DY.slab.receiveShadow = true; scene.add(DY.slab);
  DY.crack = p3Mesh(p3Box(7.4, 0.06, 0.08), dyGlow('#9ad0ff', 2.5), {}); scene.add(DY.crack);
  DY.powder = Array.from({ length: 10 }, () => { const s = dySprite(dySoft('235,242,255', 0.9), 4, 3, false, true); scene.add(s); return s; });
  // theories in the sky: a rocket streak, three lights; and a few trees down the slope
  DY.trail = p3Swarm(90, p3Ball(0.6, 6, 4), dyGlow('#ffb060', 4)); (DY.trail.material as any).fog = false; scene.add(DY.trail); DY.trailHead = dyHalo('255,170,90', [0, 0, 0], 18, 0.9); (DY.trailHead.material as any).fog = false; scene.add(DY.trailHead);
  DY.orbs = [0, 1, 2].map(() => { const s = dyHalo('150,230,255', [0, 0, 0], 14, 1); (s.material as any).fog = false; scene.add(s); return s; });
  DY.slopeFirs = [[-14, 34], [-9, 42], [12, 38], [17, 46], [-20, 50], [4, 56]].map(([x, z], i) => { const f = dyFir(6 + (i % 3) * 1.5, i); f.position.set(x, dyH(x, z) - 0.2, z); scene.add(f); return f; });
  // wind-blown snow and drifting snow banks (fog sprites)
  DY.wind = p3Swarm(700, p3Ball(0.012, 4, 3), new THREE.MeshBasicMaterial({ color: '#eef4ff', transparent: true, opacity: 0.8, depthWrite: false })); scene.add(DY.wind);
  DY.fogs = Array.from({ length: 12 }, () => { const s = dySprite(dyFogT(), 18, 6, false, true); (s.material as THREE.SpriteMaterial).fog = false; scene.add(s); return s; });
  DY.qmarks = Array.from({ length: 4 }, () => { const s = dySprite(dyQTex(), 0.5, 0.62, false); scene.add(s); return s; });
  // ===== people: 10 hikers (0 = Igor, red; 1 = Yuri Yudin, light blue) and 4 searchers
  const HC = ['#8a2a22', '#7aa6cc', '#3a5a3a', '#5a5a60', '#6a4a2a', '#b08a2a', '#2a3a6a', '#7a3a5a', '#4a6a6a', '#5a3a2a'], HH = ['#2a2a30', '#c8c0b0', '#7a2a22', '#3a4a6a', '#b08a2a', '#2a3a2a', '#8a2a22', '#e0d8c8', '#4a3a2a', '#3a4a6a'];
  DY.hikers = HC.map((c, i) => { const p = dyPerson({ coat: c, hatC: HH[i], hat: i % 4 === 3 ? 'hood' : 'knit', skin: ['#d8ab8a', '#e2bfa0', '#c99a74'][i % 3] }); scene.add(p); return p; });
  DY.search = [0, 1, 2, 3].map((i) => { const p = dyPerson({ coat: ['#3a3e44', '#2e3236', '#44403a', '#33363c'][i], pants: '#22252a', hat: 'ushanka', skin: ['#d0a27e', '#c99a74'][i % 2] }); scene.add(p); return p; });
  // ===== FOREST (x 80): the cedar, the fire, firs
  const F = DY_FO; const fg = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 40, 40), dySnow('forest')); fg.rotation.x = -Math.PI / 2; fg.position.set(F[0], 0, -10); fg.receiveShadow = true; scene.add(fg);
  DY.cedar = dyCedar(); DY.cedar.position.set(...dyFo(0, 0, -2)); scene.add(DY.cedar);
  DY.fire = dyFire(); DY.fire.position.set(...dyFo(1.8, 0, 0.4)); scene.add(DY.fire);
  [[-7, -6], [6, -9], [-12, -16], [11, -18], [-4, -22], [16, -6], [-17, -4], [3, -30], [-22, -26]].forEach(([x, z], i) => { const f = dyFir(7 + (i % 3) * 2, i * 3); f.position.set(...dyFo(x, 0, z)); scene.add(f); });
  // ===== RAVINE (x 160): two snowy banks melting (May), a dark creek, rocks, birches, a deep snow pocket with a red flag
  const R = DY_RV, rs = dySnow('ravine', 0.22); DY.rvSnow = rs;
  for (const s of [-1, 1]) { const b = p3Mesh(p3Box(5.3, 0.4, 70), rs, { p: [R[0] + s * 2.8, -1.6, -10], r: [0, 0, s * 0.6] }); b.receiveShadow = true; scene.add(b);
    const top = p3Mesh(p3Box(40, 0.4, 70), rs, { p: [R[0] + s * 25, -0.2, -10] }); top.receiveShadow = true; scene.add(top); }
  DY.creek = p3Mesh(new THREE.PlaneGeometry(1.6, 70), p3Std('#0c1418', 0.08, 0.6), { p: [R[0], -3.05, -10], r: [-Math.PI / 2, 0, 0] }); scene.add(DY.creek);
  for (let i = 0; i < 12; i++) scene.add(p3Mesh(new THREE.DodecahedronGeometry(0.25 + dyFr(i * 0.61) * 0.35), p3Std('#3a3a3c', 0.9), { p: [R[0] + (i % 2 ? 1 : -1) * (0.9 + dyFr(i * 0.37) * 0.8), -2.9, -i * 2.4 + 4], s: [1, 0.6, 1] }));
  DY.pocket = p3Mesh(p3Ball(1.4, 18, 10), dySnow('pocket'), { p: [R[0] - 0.3, -3.1, -4], s: [1.3, 0.55, 1.6] }); scene.add(DY.pocket);
  DY.rvFlag = dyFlag(); DY.rvFlag.position.set(R[0] - 0.2, -2.45, -3.6); scene.add(DY.rvFlag);
  [[-6, -2], [-7, -9], [6.5, -5], [7.5, -13], [-5.5, -16]].forEach(([x, z]) => { const h = 6 + dyFr(x * z) * 3, b = p3Group(p3Mesh(new THREE.CylinderGeometry(0.09, 0.14, h, 10), dyBirch(), { p: [0, h / 2, 0] }));
    for (let k = 0; k < 5; k++) { const a = k * 2.39, y = h * (0.5 + k * 0.09); b.add(p3Rod([0, y, 0], [Math.cos(a) * 1.2, y + 0.9, Math.sin(a) * 1.2], 0.025, p3Std('#2a2420', 0.9))); }
    b.position.set(R[0] + x, 0, z); b.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); scene.add(b); });
  // ===== OFFICE (x 240): desk with the 1959 case and the 2020 folder, lamp, typewriter; route map and the board on the wall
  const O = DY_OF; const of = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), dyBoards('ofl', '0.3, 0.2, 0.12', false, 0.16)); of.rotation.x = -Math.PI / 2; of.position.set(O[0], 0.005, 0); of.receiveShadow = true; scene.add(of);
  const ow = dyPlaster('office', '0.42, 0.46, 0.42'); scene.add(p3Mesh(p3Box(16, 6, 0.25), ow, { p: [O[0], 3, -4] }), p3Mesh(p3Box(0.25, 6, 12), ow, { p: [O[0] - 6, 3, 2] }), p3Mesh(p3Box(16, 1.1, 0.06), dyWood('wains', '0.28, 0.18, 0.1'), { p: [O[0], 0.55, -3.85] }));
  DY.map = p3Mesh(new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshStandardMaterial({ map: dyMapTex(), roughness: 0.8 }), { p: [O[0] - 2.4, 2.5, -3.86] }); scene.add(DY.map);
  scene.add(p3Mesh(p3Box(4.6, 2.7, 0.06), dyCork(), { p: [O[0] + 1.6, 2.4, -3.84] }), p3Mesh(p3Box(4.8, 2.9, 0.04), dyWood('bframe', '0.3, 0.16, 0.07'), { p: [O[0] + 1.6, 2.4, -3.87] }));
  DY.ids = DY_NAMES.map((_, i) => { const m = p3Mesh(new THREE.PlaneGeometry(0.42, 0.53), new THREE.MeshStandardMaterial({ map: dyIdTex(i), roughness: 0.85 }), { p: [O[0] + 0.05 + (i % 3) * 0.55, 3.25 - Math.floor(i / 3) * 0.68, -3.79], r: [0, 0, (i % 2 ? 1 : -1) * 0.04] }); scene.add(m); return m; });
  DY.theoryP = [[2.5, 3.25], [3.4, 2.9], [2.55, 1.6], [3.45, 1.95]].map(([x, y]) => [O[0] + x, y, -3.78] as Vec3);
  DY.theories = ['MILITARES', 'PRUEBAS SECRETAS', 'LUCES EN EL CIELO', 'CRIATURAS'].map((s, i) => { const m = p3Mesh(new THREE.PlaneGeometry(0.62, 0.41), new THREE.MeshStandardMaterial({ map: dyTheoryTex(s, 60 + i), roughness: 0.85 }), { p: DY.theoryP[i], r: [0, 0, (i % 2 ? 1 : -1) * 0.06] }); scene.add(m); return m; });
  DY.hub = [O[0] + 2.95, 2.45, -3.77] as Vec3; DY.hubCard = p3Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: dyTex(200, 200, (c) => { dyAged(c, 200, 200, '#efe6d0', 91); c.strokeStyle = '#7a1818'; c.lineWidth = 5; c.strokeRect(10, 10, 180, 180); dyTxt(c, '?', 100, 108, 130, '#7a1818', 900, 'center', DY_FONT); }), roughness: 0.85 }), { p: DY.hub }); scene.add(DY.hubCard);
  DY.strings = DY.theoryP.map((p: Vec3) => { const m = p3Rod(DY.hub, p, 0.006, new THREE.MeshStandardMaterial({ color: '#b3121c', roughness: 0.6 })); scene.add(m); return m; });
  DY.xs = DY.theoryP.map((p: Vec3) => { const s = dySprite(dyTex(128, 128, (c) => { c.strokeStyle = '#d11a24'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, 20); c.lineTo(108, 108); c.moveTo(108, 20); c.lineTo(20, 108); c.stroke(); }), 0.5, 0.5, false); s.position.set(p[0], p[1], p[2] + 0.03); scene.add(s); return s; });
  DY.desk = p3Group(p3Mesh(p3Box(2.6, 0.08, 1.3), dyWood('odesk', '0.3, 0.16, 0.08'), { p: [0, 0.94, 0] }), p3Mesh(p3Box(0.6, 0.9, 1.2), dyWood('odesk2', '0.26, 0.14, 0.07'), { p: [-0.95, 0.45, 0] }), p3Mesh(p3Box(0.6, 0.9, 1.2), dyWood('odesk2', '0.26, 0.14, 0.07'), { p: [0.95, 0.45, 0] }));
  DY.desk.position.set(O[0], 0, -1.3); DY.desk.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(DY.desk);
  const lp = dyLamp('#1f5a3a'); lp.position.set(O[0] - 0.95, 0.98, -1.7); scene.add(lp); DY.deskLight = new THREE.PointLight('#ffcf90', 6, 6, 1.6); DY.deskLight.position.set(O[0] - 0.9, 1.35, -1.5); scene.add(DY.deskLight);
  DY.deskGlow = dyHalo('255,215,150', [O[0] - 0.95, 1.4, -1.7], 1.4, 0.5); scene.add(DY.deskGlow);
  const tw = p3Group(p3Mesh(p3Box(0.5, 0.13, 0.38), p3Std('#15171a', 0.3, 0.5), { p: [0, 0.065, 0] }), p3Mesh(p3Box(0.5, 0.1, 0.18), p3Std('#15171a', 0.3, 0.5), { p: [0, 0.18, -0.12], r: [0.5, 0, 0] })); tw.position.set(O[0] + 0.85, 0.98, -1.75); tw.rotation.y = -0.4; scene.add(tw);
  DY.folder = new THREE.Group(); scene.add(DY.folder);
  const back = p3Mesh(new THREE.PlaneGeometry(0.62, 0.84), new THREE.MeshStandardMaterial({ map: dyCaseTex(), roughness: 0.85 }), { r: [-Math.PI / 2, 0, 0] }); back.receiveShadow = true; DY.folder.add(back, p3Mesh(p3Box(0.64, 0.012, 0.86), p3Std('#b89a5c', 0.8), { p: [0, -0.008, 0] }));
  DY.cover = new THREE.Group(); DY.cover.position.set(-0.31, 0.006, 0); DY.folder.add(DY.cover);
  DY.cover.add(p3Mesh(new THREE.PlaneGeometry(0.62, 0.84), new THREE.MeshStandardMaterial({ map: dyCoverTex('URSS · INVESTIGACIÓN', '1959', 'PASO DYATLOV'), roughness: 0.85 }), { p: [0.31, 0.002, 0], r: [-Math.PI / 2, 0, 0] }), p3Mesh(new THREE.PlaneGeometry(0.62, 0.84), p3Std('#cdb27a', 0.85), { p: [0.31, -0.001, 0], r: [Math.PI / 2, 0, 0] }));
  DY.folder.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  DY.f2020 = dySheet(dyCoverTex('FISCALÍA · RUSIA', '2020', 'REVISIÓN DEL CASO', '#9fb0c0', 23), 0.62, 0.84); scene.add(DY.f2020);
  DY.report = dySheet(dyReportTex(), 0.6, 0.82); scene.add(DY.report);
  // ===== MODEL (x 320): a cut through the slope in layers, a tiny tent on its terrace, a slab that slides
  const M = DY_MD; scene.add(p3Mesh(p3Box(9, 0.6, 4), p3Std('#1a1c22', 0.6, 0.2), { p: [M[0], 0.3, 0] }));
  const prof = [[-3, 0], [3, 0], [3, 0.3], [1.2, 0.75], [0.3, 0.75], [0.3, 0.95], [-3, 1.7]];
  const lay = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), 'dy-layers', { glow: true, color: `
    float d = p3World.y - 0.6 + (p3World.x - ${M[0].toFixed(1)}) * 0.227; float b = fract(d * 5.0); vec3 c = mix(vec3(0.85, 0.9, 0.98), vec3(0.45, 0.56, 0.75), smoothstep(0.7, 0.92, b));
    float weak = smoothstep(0.05, 0.0, abs(d - 0.95)); c = mix(c, vec3(0.35, 0.55, 0.9), weak); diffuseColor.rgb = c; p3Glow = vec3(0.2, 0.45, 1.0) * weak * 0.6;` });
  const mg = p3Extruded(prof, 2); mg.translate(0, 0, -1); DY.model = p3Mesh(mg, lay, { p: [M[0], 0.6, 0] }); DY.model.castShadow = DY.model.receiveShadow = true; scene.add(DY.model);
  DY.mTent = dyTent(0.2); DY.mTent.position.set(M[0] + 0.75, 1.35, 0); DY.mTent.rotation.y = Math.PI / 2; scene.add(DY.mTent);
  DY.mSlab = p3Mesh(p3Box(1.7, 0.16, 1.8), p3Std('#eef4ff', 0.7), { r: [0, 0, -0.223] }); DY.mSlab.castShadow = true; scene.add(DY.mSlab);
  DY.mArrow = p3Group(p3Rod([0, 0, 0], [0.9, 0, 0], 0.035, dyGlow('#ffd23a', 2)), p3Mesh(p3Cone(0.1, 0.24, 12), dyGlow('#ffd23a', 2), { p: [1.0, 0, 0], r: [0, 0, -Math.PI / 2] })); scene.add(DY.mArrow);
  return st;
};

// ---- per-frame helpers
// light moods: 'night' (moon, blue), 'day' (grey February search), 'dusk' (cold pink low sun), 'may' (pale overcast spring), 'in' (indoors)
const dySky = (mode: 'night' | 'day' | 'dusk' | 'may' | 'in') => { const s = DY.st.scene, f = s.fog as THREE.FogExp2;
  const M: any = { night: ['#02040c', '#1a2a50', '#0a1226', 0.02, '#4a5a90', 0.32, '#9ab4ff', 0.6, 1.1], day: ['#8a9aae', '#c9d2dc', '#c4ccd6', 0.012, '#e6eef8', 1.25, '#f4f6fa', 1.2, 1.0],
    dusk: ['#3a4a7a', '#e8a8a0', '#8a80a0', 0.009, '#e8c0d0', 0.85, '#ffb898', 1.5, 1.0], may: ['#9aa6b0', '#d4dadc', '#c8d0d2', 0.01, '#e8eef0', 1.2, '#f8f4ea', 1.4, 1.0], in: ['#050608', '#0a0c10', '#0a0c10', 0.01, '#6a6050', 0.35, '#a8c0ff', 0, 1.1] }[mode];
  DY.skyU.uTop.value.set(M[0]); DY.skyU.uHor.value.set(M[1]); f.color.set(M[2]); f.density = M[3]; DY.hemi.color.set(M[4]); DY.hemi.intensity = M[5]; DY.moon.color.set(M[6]); DY.moon.intensity = M[7]; DY.st.renderer && 0;
  s.environmentIntensity = mode === 'night' ? 0.06 : mode === 'in' ? 0.2 : 0.3; const night = mode === 'night'; DY.stars.visible = night; DY.moonDisk.visible = DY.moonHalo.visible = night; DY.mode = mode; };
const dyRest = (t: number) => {
  for (const o of [...DY.hikers, ...DY.search, DY.bigFoot, DY.slab, DY.crack, DY.f2020, DY.report, DY.mSlab, DY.mArrow, ...DY.flags]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  DY.slab.rotation.x = Math.atan(0.2); DY.mSlab.rotation.z = -0.223;
  for (const s of [DY.prints, DY.trail, DY.wind]) s.visible = false; for (const s of [...DY.powder, ...DY.orbs, ...DY.qmarks, ...DY.xs, ...DY.fogs, DY.trailHead]) s.visible = false;
  DY.tent.visible = true; DY.tent.set({ t }); DY.inside.set(1); DY.mTent.set({}); DY.fire.set(0, t); DY.key.intensity = 0; DY.st.grade.uniforms.uGray.value = 0; dySky('night');
  DY.folder.visible = true; DY.folder.position.set(...dyOf(-0.15, 0.985, -1.2)); DY.folder.rotation.set(0, 0.08, 0); DY.cover.rotation.z = 0; DY.caseTex.paint('||');
  DY.strings.forEach((s: any) => (s.visible = true)); DY.deskLight.intensity = 6;
};
// camera with a tiny handheld drift; the moon's shadow box follows the target
const dyLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0, shake = 0) => {
  DY.st.look([pos[0] + Math.sin(t * 0.7) * 0.03 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 0.9) * 0.02 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
  DY.moon.position.set(target[0] - 18, target[1] + 34, target[2] + 14); DY.moon.target.position.set(...target); };
const dyAt = (who: any, p: Vec3, ry = 0, pose: DyPose = {}, gear: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.gear(gear); who.pose(pose); };
// someone on the slope (feet on the snow surface)
const dyOn = (who: any, x: number, z: number, ry = 0, pose: DyPose = {}, gear: any = {}) => dyAt(who, dyS(x, z), ry, pose, gear);
const dyFlat = (m: THREE.Object3D, p: Vec3, r = 0, lift = 0) => { m.visible = true; m.position.set(p[0], p[1] + 0.004 + lift, p[2]); m.rotation.set(-Math.PI / 2, 0, r); };
// wind: snow grains streaming across around c (k = strength), and low drifting banks
const dyWind = (t: number, c: Vec3, k = 1, R = 14) => { const W = DY.wind; W.visible = k > 0.01; if (!W.visible) return;
  for (let i = 0; i < 700; i++) { const ph = dyFr(t * (0.12 + 0.08 * dyFr(i * 0.31)) * k + i * 0.754877), x = c[0] - R + ph * 2 * R, z = c[2] + (dyFr(i * 0.618034) - 0.5) * R * 2;
    W.put(i, x, Math.max(dyH(x, z) + 0.02, c[1] - 1 + dyFr(i * 0.381966) * 5 + Math.sin(t * 3 + i) * 0.2), z, 1, 1, 1); } W.done(); };
const dyFogAt = (t: number, c: Vec3, k = 1, op = 0.35, spread = 30) => DY.fogs.forEach((s: THREE.Sprite, i: number) => { s.visible = k > 0.01; const x = c[0] + (dyFr(i * 0.618 + t * 0.02) - 0.5) * spread, z = c[2] - (i * 0.381 % 1) * spread;
  s.position.set(x, (DY.mode === 'in' ? c[1] : Math.max(c[1], dyH(x, z))) + 0.6 + (i % 3) * 0.8, z); (s.material as THREE.SpriteMaterial).opacity = op * k; });
// the footprints down the slope: k 0..1 how far they reach; sock prints are smaller
const dyTracks = (k: number, fade = 1) => { const P = DY.prints; P.visible = k > 0.001; if (!P.visible) return; (P.material as THREE.MeshBasicMaterial).opacity = fade;
  for (let i = 0; i < 360; i++) { const lane = i % 3, step = Math.floor(i / 3), v = step / 120; if (v > k) { P.hide(i); continue; }
    const p = dyTrackPt(v), side = step % 2 ? 1 : -1, ox = (lane - 1) * 0.55 + side * 0.12 + 0.1 * Math.sin(step * 1.7 + lane);
    P.put(i, p[0] + ox, dyH(p[0] + ox, p[2]) + 0.015, p[2] + (lane - 1) * 0.2, 1, 1, 1, -Math.PI / 2 + Math.atan(0.2), 0, 0.1 * Math.sin(step + lane)); } P.done(); };
// the slab: crack glows (0..1), then the block slides down onto the tent (0..1), throwing powder
const dySlabAt = (t: number, crack: number, slide: number, t0 = 0) => { const z = p3Lerp(-7.5, -2.0, p3Smooth(slide)); DY.slab.visible = true; DY.slab.position.set(0, dyH(0, z) + 0.32, z);
  DY.crack.visible = crack > 0.01 && slide < 0.95; DY.crack.position.set(0, dyH(0, -9.9) + 0.06, -9.9); DY.crack.scale.set(crack, 1, 1);
  DY.powder.forEach((s: THREE.Sprite, i: number) => { const a = slide > 0.02 ? p3Clamp((slide - 0.05) * 2.5) : 0, x = (dyFr(i * 0.618) - 0.5) * 9, zz = z + 2.3 + (i % 3) * 0.6;
    dyOp(s, 0.45 * a * (1 - p3Clamp((slide - 0.85) * 4))); s.position.set(x, dyH(x, zz) + 0.8 + (i % 4) * 0.4 + a * 0.8, zz); s.scale.set(1.6 + a * 1.6 + (i % 3) * 0.5, 1 + a, 1); }); };
const dyQ = (t: number, i: number, p: Vec3, k: number, sz = 0.5) => { const q = DY.qmarks[i]; dyOp(q, k); q.position.set(p[0], p[1] + 0.05 * Math.sin(t * 2 + i), p[2]); q.scale.set(sz * k, sz * 1.24 * k, 1); };
// theories: a rocket climbing over the ridge (u 0..1), lights hovering over the ridge (k)
const dyRocket = (u: number) => { const T = DY.trail; T.visible = u > 0.01; const P = (v: number): Vec3 => [-70 + v * 90, 18 + v * 90 - v * v * 25, -260];
  for (let i = 0; i < 90; i++) { const v = u * (i / 89); const p = P(v); T.put(i, p[0], p[1], p[2], 0.3 + 1.6 * (i / 89)); } T.done(); const h = P(u); DY.trailHead.position.set(...h); dyOp(DY.trailHead, u > 0.01 ? 0.95 : 0); };
const dyOrbs = (t: number, k: number) => DY.orbs.forEach((s: THREE.Sprite, i: number) => { dyOp(s, k * (0.8 + 0.2 * Math.sin(t * 5 + i * 2))); s.position.set(-24 + i * 22 + Math.sin(t * 0.6 + i) * 3, 34 + i * 6 + Math.sin(t * 0.9 + i * 2) * 3, -240); s.scale.setScalar(11 + 3 * Math.sin(t * 3 + i)); });
// the folder: open 0..1, page 'line1|line2|stamp'
const dyFolder = (p: Vec3, open: number, page = '||', ry = 0.08) => { DY.folder.visible = true; DY.folder.position.set(...p); DY.folder.rotation.set(0, ry, 0); DY.cover.rotation.z = Math.PI * p3Smooth(p3Clamp(open)) * 0.985; DY.caseTex.paint(page); };
const dyKey = (p: Vec3, k = 60, from: Vec3 = [-0.6, 2.2, 0.3], angle = 0.55) => { DY.key.intensity = k; DY.key.angle = angle; DY.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); DY.key.target.position.set(...p); };
// the ten (or nine) in a line on the slope, skiing/walking toward -x across it, spaced 2.4 m
const dyLine = (t: number, n: number, x0: number, z0: number, pose: DyPose, gear: any, skip = -1, dz = 0.3) => { for (let i = 0; i < 10; i++) { if (i >= n || i === skip) continue; dyOn(DY.hikers[i], x0 + i * 2.4, z0 + (i % 2) * dz, -Math.PI / 2, { ...pose, t: (pose.t || 0) + i * 0.37 }, gear); } };
const dyShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = dyInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const DY_GEAR = { skis: true, poles: true, pack: true };
const DY_TESTS = [
  { id: 'test-night', fn(t: number, u: number) { dySky('night'); DY.tent.set({ lit: 1, cut: u * 1.2, t }); dyWind(t, [0, 0, 2], 1); dyFogAt(t, [0, 0, -4], 0.6);
    dyLook(dyS(4.5, 11, 2.6), dyS(0, 0, 1.0), 40, t); } },
  { id: 'test-search', fn(t: number, u: number) { dySky('day'); DY.tent.set({ snow: 1, cut: 1, t }); DY.search.forEach((p: any, i: number) => dyOn(p, -3 + i * 2.2, 3 + (i % 2) * 1.5, Math.PI + 0.3 * i, { t: t + i, walk: 0.6, aR: [0.5, 0.1, 0.4] }, { probe: true }));
    dyLook(dyS(6, 12, 2.6), dyS(0, 1, 0.6), 40, t); } },
  { id: 'test-march', fn(t: number, u: number) { dySky('dusk'); dyLine(t, 10, -10 - u * 2, 14, { t, ski: 1 }, DY_GEAR); dyLook(dyS(4, 26, 2.2), dyS(-1, 14, 1.2), 42, t); } },
  { id: 'test-person', fn(t: number, u: number) { dySky('day'); const k = Math.min(6, Math.floor(u * 7)), P: DyPose[] = [{}, { t, walk: 1 }, { t, ski: 1 }, { t, run: 1 }, DY_WAVE, DY_HUG, DY_HUG], G = [{}, { pack: true }, DY_GEAR, { coat: false, boots: false }, {}, { coat: false }, { coat: false, boots: false }];
    dyOn(DY.hikers[0], 0, 4, Math.PI * 0.15, P[k], G[k]); dyOn(DY.hikers[1], 1.4, 4.4, -Math.PI * 0.2, P[k], G[k]); dyLook(dyS(1.4, 8.6, 1.4), dyS(0.7, 4.2, 1.0), 40, t); } },
  { id: 'test-inside', fn(t: number, u: number) { dySky('night'); DY.tent.set({ lit: 1, t }); DY.inside.set(u * 1.3); dyLook([1.7, 0.75, 0.05], [-1.0, 0.3, -0.1], 62, t); } },
  { id: 'test-tracks', fn(t: number, u: number) { dySky('night'); DY.tent.set({ lit: 0.3, cut: 1, t }); dyTracks(0.2 + 0.8 * u); dyWind(t, [0, 0, 10], 0.6); dyLook(dyS(3.5, 16, 1.4), dyS(0, 3, 0.4), 42, t); } },
  { id: 'test-slab', fn(t: number, u: number) { dySky('night'); DY.tent.set({ t }); dySlabAt(t, p3Clamp(u * 3), p3Clamp(u * 1.6 - 0.5)); dyLook(dyS(7.5, 9, 3.6), dyS(0, -3, 0.5), 42, t); } },
  { id: 'test-theory', fn(t: number, u: number) { dySky('night'); dyRocket(u); dyOrbs(t, 1); DY.bigFoot.visible = true; DY.bigFoot.position.set(...dyS(1.2, 5, 0.02)); DY.bigFoot.rotation.set(-Math.PI / 2 + Math.atan(0.2), 0, 0.3);
    dyLook(dyS(1.5, 9.5, 1.6), [0, 30, -300], 46, t); } },
  { id: 'test-forest', fn(t: number, u: number) { dySky('night'); DY.fire.set(1, t); dyLook(dyFo(6, 2.6, 10), dyFo(0.8, 2.6, -1), 44, t); } },
  { id: 'test-ravine', fn(t: number, u: number) { dySky('may'); DY.search.forEach((p: any, i: number) => dyAt(p, dyRv(3.5 + i * 0.9, 0, -2 - i * 1.6), -Math.PI / 2 - 0.4, { t, aR: [0.4, 0, 0.3] }, { probe: true }));
    dyLook(dyRv(0.6, 0.6, 10), dyRv(0, -2.4, -5), 42, t); } },
  { id: 'test-office', fn(t: number, u: number) { dySky('in'); dyFolder(dyOf(-0.15, 0.985, -1.2), u, 'FUERZA NATURAL|IRRESISTIBLE|CASO CERRADO'); dyFlat(DY.report, dyOf(0.6, 0.985, -1.0), -0.12); dyKey(dyOf(0, 1, -1.2), 50);
    dyLook(dyOf(1.4, 2.4, 1.6), dyOf(0, 1.0, -1.2), 40, t); } },
  { id: 'test-board', fn(t: number, u: number) { dySky('in'); dyKey(dyOf(1.6, 2.4, -3.8), 45, [0.3, 1.4, 3.2], 0.7); DY.xs.forEach((x: any, i: number) => dyOp(x, i % 2 ? 0.9 : 0)); dyLook(dyOf(1.75, 2.4, 3.2), dyOf(1.75, 2.4, -3.8), 44, t); } },
  { id: 'test-model', fn(t: number, u: number) { dySky('in'); dyKey(dyMd(0, 1, 0), 70, [-1, 4, 3], 0.6); const v = p3Smooth(p3Clamp(u * 1.4 - 0.2)); DY.mSlab.visible = true; DY.mSlab.position.set(...dyMd(p3Lerp(-1.6, 0.45, v), p3Lerp(1.5, 1.08, v), 0));
    DY.mArrow.visible = true; DY.mArrow.position.set(...dyMd(-1.4, 2.1, 0.4)); DY.mArrow.rotation.set(0, 0, -0.223); dyLook(dyMd(0.2, 2.6, 9.5), dyMd(0, 1.2, 0), 36, t); } },
];
dyShots(DY_TESTS as any[], (t, u, shot: any, s) => { dyRest(t); shot.fn(t, u, s); });
