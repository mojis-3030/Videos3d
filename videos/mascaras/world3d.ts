// World of "Las Máscaras de Plomo" (3D). Every name starts with "ml".
// Sets (one scene, far apart): the HILL Morro do Vintém with grass, bushes, rain, fog and the bay below (origin), a 1960s RADIO/TV SHOP (x 80),
// the BUS TERMINAL (x 160), the POLICE OFFICE + forensic LAB (x 240), a ROAD at dusk facing the hill with the witnessed light (x 320).
// The two men are only seen from a distance, lying still, never anything graphic. The light is a testimony, not proof. Documents are illustrative recreations.
const ML: any = {};
const mlFr = (x: number) => x - Math.floor(x);
const mlAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const mlMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const ML_SERIF = "Georgia, 'DejaVu Serif', serif", ML_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const mlTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mlTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = ML_SERIF) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// old paper: warm base, fibers, foxing spots, darker edges
const mlAged = (c: CanvasRenderingContext2D, w: number, h: number, base = '#e9dcc0', seed = 1) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 220; i++) { const k = mlFr(Math.sin(i * 12.9898 + seed) * 43758.5); c.fillStyle = `rgba(110,80,40,${0.02 + k * 0.05})`; c.fillRect(mlFr(i * 0.754877 + seed) * w, mlFr(i * 0.569840 + seed * 0.3) * h, 1 + k * 2, 1 + k * 2); }
  for (let i = 0; i < 14; i++) { const x = mlFr(i * 0.618 + seed) * w, y = mlFr(i * 0.382 + seed * 0.7) * h, r = 6 + mlFr(i * 0.91) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(140,95,40,0.22)'); g.addColorStop(1, 'rgba(140,95,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); e.addColorStop(0, 'rgba(90,60,20,0)'); e.addColorStop(1, 'rgba(90,60,20,0.38)'); c.fillStyle = e; c.fillRect(0, 0, w, h);
};
const mlLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22, col = '#6e6352', hgt = 6) => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.07, hgt); } };
// ---- materials
const mlGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const mlBoards = (key: string, base: string, vertical = false, w = 0.18) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), 'ml-boards-' + key, { bump: 0.02, color: `
  vec2 q = ${vertical ? 'vec2(p3World.x + p3World.z, p3World.y)' : 'vec2(p3World.y, p3World.x + p3World.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 6.0)) * 0.5 + p3N(vec2(q.x * 80.0, q.y * 3.0)) * 0.5; float peel = smoothstep(0.62, 0.75, p3F(q * 1.3 + id));
  vec3 c = vec3(${base}) * (0.7 + 0.35 * p3H1(vec2(id, 1.0))) * (0.8 + 0.3 * grain); c = mix(c, vec3(0.32, 0.24, 0.17), peel * 0.7); c *= 1.0 - 0.6 * seam;
  diffuseColor.rgb = c; p3Ht = grain * 0.4 - seam + peel * 0.3;` });
const mlWood = (key: string, base: string, sc = 6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), 'ml-wood-' + key, { bump: 0.006, roughness: 'roughnessFactor = mix(0.25, 0.6, p3Rough);', color: `
  vec2 p = p3World.xz + p3World.zy * 0.4 + p3World.xy * 0.2; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.4) * ${sc.toFixed(1)});
  vec3 c = vec3(${base}) * (0.7 + 0.35 * smoothstep(0.15, 0.85, rings)) * (0.9 + 0.15 * p3N(p * 30.0)); p3Rough = p3N(p * 4.0); diffuseColor.rgb = c; p3Ht = rings * 0.3;` });
const mlPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 }), 'ml-plaster-' + key, { bump: 0.02, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.8), f = p3N(p * 22.0); float stain = smoothstep(0.55, 0.8, p3F(p * vec2(1.6, 0.4) + 4.0)) * smoothstep(3.5, 0.5, p3World.y - ${'0.0'});
  vec3 c = vec3(${base}) * (0.75 + 0.35 * n) * (0.9 + 0.15 * f); c *= 1.0 - 0.35 * stain; diffuseColor.rgb = c; p3Ht = n * 0.6 + f * 0.4;` });
const mlBrass = () => ML.brass = ML.brass || new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: 0.22, metalness: 1.0 });
const mlLeather = (c = '#3b2416') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'ml-leather-' + c, { bump: 0.01, color: `
  float n = p3N(p3World.xy * 60.0 + p3World.zy * 40.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.3 * n); p3Ht = n;` });
const mlCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), 'ml-cloth-' + key, { bump: 0.004, color: `
  vec3 q = p3World * 34.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; float fold = p3N(vec2(p3World.x * 3.0 + p3World.z * 3.0, p3World.y * 1.2)); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.12 * w + 0.18 * fold); p3Ht = w * 0.3 + fold;` });
const mlSheetM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
const mlSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), mlSheetM(tex)); m.castShadow = true; m.receiveShadow = true; return m; };
// ---- light sprites
const mlSprite = (tex: THREE.Texture, w: number, h: number, additive = true, depth = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(w, h, 1); return s; };
const mlSoftT: Record<string, THREE.Texture> = {};
const mlSoft = (rgb: string, core = 1) => mlSoftT[rgb + core] = mlSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const mlHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = mlSprite(mlSoft(rgb, core), size, size); s.position.set(...p); return s; };
const mlOp = (s: THREE.Sprite, op: number) => { s.visible = op > 0.01; (s.material as THREE.SpriteMaterial).opacity = op; };
const mlBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// fog banks: big soft gray sprites drifting (normal blending, low opacity)
const mlFogT = () => ML.fogT = ML.fogT || p3Paint(256, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 30 + mlFr(i * 0.618) * 196, y = 40 + mlFr(i * 0.382) * 50, r = 30 + mlFr(i * 0.77) * 40;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,135,160,0.16)'); g.addColorStop(1, 'rgba(120,135,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });
// ---- people: jointed figures. pose({ walk, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean })
type MlPose = { walk?: number; run?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number };
const mlPerson = (o: { coat: string; pants?: string; skin?: string; hat?: 'fedora' | 'boater' | 'cap' | 'cloche' | 'none'; hatC?: string; woman?: boolean; dress?: string; long?: boolean; s?: number; dark?: boolean }) => {
  const black = p3Std('#050507', 0.7), skin = o.dark ? black : p3Std(o.skin || '#c99a74', 0.55), coat = o.dark ? black : mlCloth(o.coat), pants = o.dark ? black : mlCloth(o.pants || '#1d1d22'), shoe = o.dark ? black : p3Std('#120c08', 0.3, 0.2);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    hip.add(p3Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.46, 12), pants, { p: [0, -0.22, 0] })); knee.add(p3Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.44, 12), pants, { p: [0, -0.22, 0] }),
      p3Mesh(p3Box(0.11, 0.07, 0.26), shoe, { p: [0, -0.45, 0.05] })); hip.add(knee); body.add(hip); return { hip, knee }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x, 1.47, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sh.add(p3Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.32, 12), coat, { p: [0, -0.15, 0] })); el.add(p3Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.28, 12), coat, { p: [0, -0.14, 0] }),
      p3Mesh(p3Ball(0.052, 12, 10), skin, { p: [0, -0.31, 0], s: [0.85, 1.2, 0.7] })); sh.add(el); body.add(sh); return { sh, el }; };
  const L = mkLeg(-0.1), R = mkLeg(0.1), AL = mkArm(-0.25), AR = mkArm(0.25);
  // torso: chest wider than the waist, a coat that flares
  body.add(p3Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.62, 18), coat, { p: [0, 1.2, 0], s: [1, 1, 0.68] }), p3Mesh(p3Ball(0.22, 18, 10), coat, { p: [0, 1.46, 0], s: [1.05, 0.45, 0.7] }));
  if (o.woman) body.add(p3Mesh(new THREE.CylinderGeometry(0.19, o.long ? 0.36 : 0.3, o.long ? 0.86 : 0.6, 22, 1), mlCloth(o.dress || o.coat, 'dress' + (o.dress || o.coat)), { p: [0, o.long ? 0.5 : 0.62, 0], s: [1, 1, 0.8] }));
  else if (o.long) body.add(p3Mesh(new THREE.CylinderGeometry(0.21, 0.3, 0.72, 20, 1, true), coat, { p: [0, 0.6, 0], s: [1, 1, 0.75] }));
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.16; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.12, 22, 18), skin, { s: [0.88, 1.08, 0.95] }));
  if (!o.dark) { const hairC = o.woman ? '#2a1a10' : '#18110c', hair = p3Std(hairC, 0.85);
    head.add(p3Mesh(new THREE.SphereGeometry(0.123, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, { p: [0, 0.015, -0.006], s: [0.9, 1.08, 0.97] }));
    if (o.woman) head.add(p3Mesh(p3Ball(0.065, 12, 10), hair, { p: [0, 0.02, -0.12] }));
    const eye = p3Std('#0d0a08', 0.3); head.add(p3Mesh(p3Ball(0.014, 8, 6), eye, { p: [-0.038, 0.02, 0.105] }), p3Mesh(p3Ball(0.014, 8, 6), eye, { p: [0.038, 0.02, 0.105] }),
      p3Mesh(p3Cone(0.017, 0.05, 6), skin, { p: [0, -0.01, 0.118], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(0.05, 0.007, 0.01), p3Std('#6a3a2a', 0.6), { p: [0, -0.06, 0.103] }),
      p3Mesh(p3Ball(0.025, 8, 6), skin, { p: [-0.105, 0, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.025, 8, 6), skin, { p: [0.105, 0, 0], s: [0.5, 1, 0.8] })); }
  const hc = o.dark ? black : p3Std(o.hatC || '#16161a', 0.6), hat = o.hat || 'none';
  if (hat === 'fedora') head.add(p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 28), hc, { p: [0, 0.1, 0] }), p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.11, 22), hc, { p: [0, 0.16, 0] }));
  if (hat === 'boater') head.add(p3Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 28), p3Std('#d8c48a', 0.8), { p: [0, 0.1, 0] }), p3Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.07, 22), p3Std('#d8c48a', 0.8), { p: [0, 0.14, 0] }), p3Mesh(new THREE.CylinderGeometry(0.117, 0.117, 0.022, 22), p3Std('#2a2a33', 0.6), { p: [0, 0.12, 0] }));
  if (hat === 'cap') head.add(p3Mesh(new THREE.CylinderGeometry(0.13, 0.125, 0.06, 18), hc, { p: [0, 0.1, 0] }), p3Mesh(p3Box(0.16, 0.01, 0.1), hc, { p: [0, 0.08, 0.11] }));
  if (hat === 'cloche') head.add(p3Mesh(new THREE.SphereGeometry(0.135, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hc, { p: [0, 0.02, 0] }), p3Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.012, 24), hc, { p: [0, -0.005, 0] }));
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); if (o.s) root.scale.setScalar(o.s);
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, legR: R, legL: L, pose(p: MlPose = {}) {
    const t = p.t || 0, walk = p.walk || 0, run = p.run || 0, f = run ? 9 : 6.2, ph = t * f, a = Math.sin(ph) * (0.45 * walk + 0.7 * run);
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * (0.7 * walk + run); R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * (0.7 * walk + run);
    body.position.y = (walk + run) * 0.03 * Math.abs(Math.sin(ph)); body.rotation.x = (p.lean || 0) + 0.18 * run;
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    const ar = p.aR || [0, 0, 0], al = p.aL || [0, 0, 0];
    AR.sh.rotation.set(-a * 0.8 - ar[0], 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - (walk + run) * 0.25, 0, 0);
    AL.sh.rotation.set(a * 0.8 - al[0], 0, -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - (walk + run) * 0.25, 0, 0);
    const hd = p.head || [0, 0]; neck.rotation.set(hd[0], hd[1], 0);
  } });
};
const mlLamp = (shade = '#1f5a3a') => p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), mlBrass(), {}), p3Rod([0, 0, 0], [0, 0.42, 0], 0.012, mlBrass()),
  p3Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: shade, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), { p: [0, 0.44, 0] }), p3Mesh(p3Ball(0.04, 10, 8), mlGlow('#ffe2a8', 6), { p: [0, 0.4, 0] }));
const mlTypewriter = () => { const m = p3Std('#15171a', 0.3, 0.5); const g = p3Group(p3Mesh(p3Box(0.5, 0.13, 0.38), m, { p: [0, 0.065, 0] }), p3Mesh(p3Box(0.5, 0.1, 0.18), m, { p: [0, 0.18, -0.12], r: [0.5, 0, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 18), p3Std('#0a0a0a', 0.5), { p: [0, 0.27, -0.16], r: [0, 0, Math.PI / 2] }));
  const keys = p3Swarm(30, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), p3Std('#e8e2d0', 0.4)); for (let i = 0; i < 30; i++) keys.put(i, -0.2 + (i % 10) * 0.045, 0.15, 0.04 + Math.floor(i / 10) * 0.05, 1); keys.done(); g.add(keys);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { keys }); };
const mlLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };

// ---- extra materials
const mlAsphalt = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.1 }), 'ml-asphalt', { bump: 0.02,
  roughness: 'roughnessFactor = mix(0.85, 0.06, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3N(p * 9.0) * 0.6 + p3N(p * 40.0) * 0.4; float crack = smoothstep(0.02, 0.0, abs(p3F(p * 0.7) - 0.5));
  vec3 c = vec3(0.07, 0.07, 0.075) * (0.75 + 0.5 * n); float line = step(abs(p.x - 0.0), 0.06) * step(0.5, fract(p.y * 0.25)); c = mix(c, vec3(0.6, 0.55, 0.4), line * 0.7);
  p3Rough = smoothstep(0.45, 0.62, p3F(p * 0.3 + 7.0)); c *= mix(1.0, 0.5, p3Rough); c = mix(c, vec3(0.02), crack * 0.5); diffuseColor.rgb = c; p3Ht = n - crack;` });
const mlTiles = (key: string, a: string, b: string, sz = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), 'ml-tiles-' + key, { bump: 0.01, color: `
  vec2 p = p3World.xz / ${sz.toFixed(2)}; vec2 f = fract(p), id = floor(p); float chk = mod(id.x + id.y, 2.0); float g = smoothstep(0.0, 0.04, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  vec3 c = mix(vec3(${a}), vec3(${b}), chk) * (0.85 + 0.2 * p3N(p3World.xz * 12.0)) * mix(0.4, 1.0, g); diffuseColor.rgb = c; p3Ht = g;` });
const mlDirt = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'ml-dirt', { bump: 0.05, color: `
  vec2 p = p3World.xz; float n = p3F(p * 0.5), g = p3N(p * 18.0); float weed = smoothstep(0.5, 0.75, p3F(p * 1.3 + 2.0));
  vec3 c = mix(vec3(0.36, 0.31, 0.24), vec3(0.3, 0.32, 0.2), weed) * (0.7 + 0.4 * n) * (0.85 + 0.25 * g); diffuseColor.rgb = c; p3Ht = n + g * 0.5 + weed;` });
const mlCork = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'ml-cork', { bump: 0.01, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3N(p * 70.0) * 0.6 + p3N(p * 9.0) * 0.4; diffuseColor.rgb = vec3(0.55, 0.38, 0.22) * (0.7 + 0.45 * n); p3Ht = n;` });
const mlPaint = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.55 });
const mlChrome = () => ML.chrome = ML.chrome || p3Std('#d9dde3', 0.15, 1);

// ---- 1940s sedan: side profile extruded, cabin windows band, wheels, lights. Length along x (front = +x)
const mlCar = (col: string, police = false) => { const body = mlPaint(col), glass = new THREE.MeshStandardMaterial({ color: '#0a0d12', roughness: 0.05, metalness: 0.8 }), tire = p3Std('#0b0b0b', 0.8);
  const prof = [[-2.35, 0.38], [2.35, 0.38], [2.45, 0.62], [2.3, 0.86], [1.4, 0.95], [0.75, 1.0], [0.35, 1.5], [-0.95, 1.56], [-1.55, 1.05], [-2.35, 0.92]];
  const g3 = p3Extruded(prof, 1.76); g3.translate(0, 0, -0.88);
  const g = p3Group(p3Mesh(g3, body), p3Mesh(p3Box(1.3, 0.4, 1.78), glass, { p: [-0.32, 1.22, 0] }), p3Mesh(p3Box(0.08, 0.42, 1.6), glass, { p: [0.5, 1.22, 0], r: [0, 0, -0.6] }));
  for (const [x, z] of [[1.5, 0.82], [1.5, -0.82], [-1.55, 0.82], [-1.55, -0.82]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 22), tire, { p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.25, 16), mlChrome(), { p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[1.55, 0.85], [1.55, -0.85], [-1.6, 0.85], [-1.6, -0.85]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.2, 20, 1, false, 0, Math.PI), body, { p: [x, 0.42, z], r: [Math.PI / 2, 0, Math.PI / 2] }));
  g.add(p3Mesh(p3Box(0.1, 0.14, 1.9), mlChrome(), { p: [2.47, 0.45, 0] }), p3Mesh(p3Box(0.1, 0.14, 1.9), mlChrome(), { p: [-2.4, 0.45, 0] }), p3Mesh(p3Box(0.06, 0.3, 0.9), mlChrome(), { p: [2.44, 0.66, 0] }));
  const head = [0.62, -0.62].map((z) => p3Mesh(p3Ball(0.11, 12, 10), mlGlow('#fff2cc', 4), { p: [2.38, 0.74, z] })); g.add(...head);
  g.add(...[0.7, -0.7].map((z) => p3Mesh(p3Ball(0.07, 10, 8), mlGlow('#ff2a1a', 3), { p: [-2.38, 0.8, z] })));
  if (police) { g.add(p3Mesh(p3Box(1.3, 0.5, 1.79), p3Std('#e8e6e0', 0.4, 0.2), { p: [0.2, 0.68, 0] }), p3Mesh(p3Ball(0.12, 12, 10), mlGlow('#ff2010', 5), { p: [0.2, 1.62, 0] })); }
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };

// ---- documents and textures
const ML_MONO = "'DejaVu Sans Mono', monospace";
// a fingerprint: concentric distorted ridges (whorl/loop), optionally blurred
const mlPrint = (c: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, blur = 0, col = '#1d1a18') => { c.save(); c.translate(x, y); if (blur) c.filter = `blur(${blur}px)`;
  c.beginPath(); c.ellipse(0, 0, r * 0.78, r, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = col; c.lineWidth = r * 0.055;
  const cx = (mlFr(seed * 0.37) - 0.5) * r * 0.4, cy = (mlFr(seed * 0.71) - 0.5) * r * 0.3, loop = seed % 2;
  for (let k = 1; k < 18; k++) { c.beginPath(); for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, rr = k * r * 0.075 * (1 + 0.12 * Math.sin(th * 3 + seed) + (loop ? 0.35 * Math.max(0, Math.cos(th)) : 0)), w = Math.sin(th * 7 + k + seed) * r * 0.012;
    const px = cx + Math.cos(th) * (rr + w), py = cy + Math.sin(th) * (rr + w) * 1.15; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  c.restore(); };
// fingerprint card: 10 boxes (5 x 2) with prints, a header
const mlFpCardTex = (title: string, seed: number, blur = 0, stamp = '') => mlTex(900, 600, (c) => { mlAged(c, 900, 600, '#efe7d4', seed); c.strokeStyle = '#3a3a3a'; c.lineWidth = 3; c.strokeRect(20, 20, 860, 560);
  mlTxt(c, title, 450, 60, 34, '#1d1a18', 900, 'center', ML_MONO); const fingers = ['R. PULGAR', 'R. ÍNDICE', 'R. MEDIO', 'R. ANULAR', 'R. MEÑIQUE', 'L. PULGAR', 'L. ÍNDICE', 'L. MEDIO', 'L. ANULAR', 'L. MEÑIQUE'];
  for (let i = 0; i < 10; i++) { const x = 40 + (i % 5) * 164, y = 100 + Math.floor(i / 5) * 235; c.strokeStyle = '#555'; c.lineWidth = 2; c.strokeRect(x, y, 158, 225); mlTxt(c, fingers[i], x + 79, y + 16, 15, '#444', 700, 'center', ML_MONO);
    mlPrint(c, x + 79, y + 125, 62, seed * 13 + i, blur); }
  if (stamp) { c.save(); c.translate(450, 330); c.rotate(-0.16); c.globalAlpha = 0.85; c.strokeStyle = '#a3171f'; c.lineWidth = 10; c.strokeRect(-330, -60, 660, 120); mlTxt(c, stamp, 0, 4, 62, '#a3171f', 900, 'center', ML_FONT); c.restore(); } });
// the case folder cover (manila) and its inner page (live: 'victim|killer|stamp')
const mlCoverTex = () => mlTex(620, 840, (c) => { mlAged(c, 620, 840, '#d8bf86', 17); c.fillStyle = '#c4a466'; c.fillRect(0, 0, 620, 70);
  mlTxt(c, 'DEPARTAMENTO DE POLICÍA', 310, 160, 30, '#3a2a14', 700, 'center', ML_MONO); mlTxt(c, 'HOMICIDIOS', 310, 205, 30, '#3a2a14', 700, 'center', ML_MONO);
  c.fillStyle = '#efe6cf'; c.fillRect(90, 300, 440, 210); c.strokeStyle = '#3a2a14'; c.lineWidth = 3; c.strokeRect(90, 300, 440, 210);
  mlTxt(c, '1947', 310, 360, 64, '#1a1410', 900, 'center', ML_MONO); mlTxt(c, 'EL CASO', 310, 420, 36, '#1a1410', 700, 'center', ML_MONO); mlTxt(c, 'ELIZABETH SHORT', 310, 466, 38, '#1a1410', 900, 'center', ML_MONO); });
const mlCaseTex = () => ML.caseTex = mlLive(620, 840, (c, k) => { const [v, kl, st] = k.split('|'); mlAged(c, 620, 840, '#efe6d0', 19);
  mlTxt(c, 'INFORME DEL CASO · 1947', 310, 70, 30, '#1a1410', 900, 'center', ML_MONO); c.fillStyle = '#1a1410'; c.fillRect(40, 100, 540, 3);
  mlTxt(c, 'VÍCTIMA:', 50, 170, 30, '#3a2c1e', 700, 'left', ML_MONO); mlTxt(c, 'ASESINO:', 50, 420, 30, '#3a2c1e', 700, 'left', ML_MONO);
  c.strokeStyle = '#3a2c1e'; c.lineWidth = 3; c.strokeRect(50, 200, 520, 130); c.setLineDash([14, 10]); c.strokeRect(50, 450, 520, 130); c.setLineDash([]);
  if (v === '?') mlTxt(c, '?', 310, 268, 100, '#7a1818', 900, 'center', ML_FONT); else if (v) mlTxt(c, v, 310, 268, v.length > 12 ? 44 : 60, '#1a1410', 900, 'center', ML_MONO);
  mlTxt(c, kl || 'DESCONOCIDO', 310, 518, kl === '?' ? 100 : 42, kl === '?' ? '#7a1818' : 'rgba(90,70,50,0.55)', 900, 'center', kl === '?' ? ML_FONT : ML_MONO);
  mlLines(c, 50, 640, 520, 6, 26, '#8a7e6a', 6);
  if (st) { c.save(); c.translate(310, 740); c.rotate(-0.12); c.globalAlpha = 0.85; c.strokeStyle = '#a3171f'; c.lineWidth = 8; c.strokeRect(-240, -46, 480, 92); mlTxt(c, st, 0, 4, 52, '#a3171f', 900, 'center', ML_FONT); c.restore(); } });
// newspapers of 1947 (illustrative, invented masthead)
const mlPaperTex = (head: string[], date: string, seed: number, photo = true) => mlTex(800, 1100, (c) => { mlAged(c, 800, 1100, '#e0d8c4', seed);
  mlTxt(c, 'THE EVENING CHRONICLE', 400, 66, 58, '#141210', 900, 'center', ML_SERIF); c.fillStyle = '#141210'; c.fillRect(30, 104, 740, 4); c.fillRect(30, 142, 740, 2);
  mlTxt(c, date, 400, 124, 22, '#2a2520', 700, 'center', ML_SERIF); head.forEach((h, i) => mlTxt(c, h, 400, 210 + i * 86, h.length > 14 ? 64 : 80, '#0e0c0a', 900, 'center', ML_SERIF));
  const y0 = 220 + head.length * 86; if (photo) { c.fillStyle = '#2f2b26'; c.fillRect(50, y0, 320, 380); c.fillStyle = '#4a453d'; c.beginPath(); c.ellipse(210, y0 + 160, 70, 90, 0, 0, Math.PI * 2); c.fill(); c.fillRect(120, y0 + 250, 180, 130); }
  for (let col = 0; col < (photo ? 1 : 2); col++) mlLines(c, photo ? 400 : 50 + col * 370, y0, 340, 18, 21, '#5e5546', 6);
  for (let col = 0; col < 3; col++) mlLines(c, 50 + col * 240, y0 + 420, 220, 10, 21, '#5e5546', 6); });
// index cards (archive): title, sub lines, year
const mlIdxTex = (title: string, l1: string, l2: string, year: string, seed: number) => mlTex(800, 500, (c) => { mlAged(c, 800, 500, '#f1ead6', seed); c.strokeStyle = '#b8323a'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 100); c.lineTo(770, 100); c.stroke();
  c.strokeStyle = 'rgba(60,90,160,0.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(30, 150 + i * 42); c.lineTo(770, 150 + i * 42); c.stroke(); }
  mlTxt(c, title, 40, 60, 40, '#1a1410', 900, 'left', ML_MONO); mlTxt(c, year, 760, 60, 40, '#7a1818', 900, 'right', ML_MONO);
  mlTxt(c, l1, 40, 175, 32, '#2a2018', 700, 'left', ML_MONO); mlTxt(c, l2, 40, 260, 32, '#2a2018', 700, 'left', ML_MONO); mlPrint(c, 660, 380, 70, seed, 0, '#2a2622'); });
// the anonymous envelope: no sender, smudged address; and a generic letter (illustrative blocks, no invented words)
const mlEnvTex = () => mlTex(700, 420, (c) => { mlAged(c, 700, 420, '#dcd0b4', 23); c.strokeStyle = 'rgba(90,70,40,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(350, 210); c.lineTo(700, 0); c.stroke();
  c.fillStyle = '#a3402a'; c.fillRect(580, 30, 80, 90); c.strokeStyle = '#3a3a3a'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(540, 75, 30 + i * 6, -0.6, 0.6); c.stroke(); }
  mlTxt(c, 'SIN REMITENTE', 40, 50, 28, 'rgba(122,24,24,0.8)', 900, 'left', ML_MONO);
  for (let i = 0; i < 3; i++) { c.filter = 'blur(2px)'; c.fillStyle = 'rgba(40,30,25,0.6)'; c.fillRect(220, 270 + i * 40, 300 - i * 40, 14); } c.filter = 'none'; });
const mlLetterTex = () => mlTex(700, 960, (c) => { mlAged(c, 700, 960, '#ece2c8', 29);
  for (let r = 0; r < 9; r++) { let x = 70; while (x < 620) { const w = 22 + mlFr(r * 7.3 + x * 0.13) * 46, dark = mlFr(r * 3.1 + x * 0.7) > 0.5; c.fillStyle = dark ? '#1c1a18' : ['#7a1818', '#2a3a5a', '#3a3020'][Math.floor(mlFr(x * 0.37 + r) * 3)];
    c.save(); c.translate(x, 140 + r * 80); c.rotate((mlFr(x * 0.91 + r) - 0.5) * 0.18); c.fillRect(0, -20, w, 40); c.fillStyle = 'rgba(240,230,210,0.25)'; c.fillRect(3, -6, w - 6, 6); c.restore(); x += w + 8 + mlFr(r + x) * 14; } }
  mlPrint(c, 520, 840, 60, 77, 1.5, 'rgba(40,30,25,0.7)'); mlTxt(c, 'RECREACIÓN ILUSTRATIVA', 350, 920, 22, 'rgba(90,70,50,0.7)', 700, 'center', ML_MONO); });
const mlUsMapTex = () => mlTex(1400, 900, (c) => { mlAged(c, 1400, 900, '#e4d6b4', 31);
  c.fillStyle = '#cdb98a'; c.strokeStyle = '#6a5a3a'; c.lineWidth = 4; const P = [[150, 200], [330, 140], [700, 160], [980, 150], [1150, 90], [1270, 180], [1230, 300], [1180, 420], [1220, 560], [1100, 720], [980, 640], [760, 700], [640, 800], [520, 680], [330, 640], [220, 560], [140, 420]];
  c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(90,70,40,0.35)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(200 + i * 120, 120); c.lineTo(180 + i * 125, 780); c.stroke(); }
  mlTxt(c, 'ESTADOS UNIDOS · 1947', 700, 60, 50, '#2a1d12', 900); mlTxt(c, 'LOS ÁNGELES', 250, 610, 30, '#5a1010', 900); mlTxt(c, 'WASHINGTON', 1110, 330, 30, '#5a1010', 900); });
const mlNameTex = () => mlTex(800, 260, (c) => { mlAged(c, 800, 260, '#f1e8d2', 37); c.strokeStyle = '#3a2c1e'; c.lineWidth = 4; c.strokeRect(14, 14, 772, 232); mlTxt(c, 'ELIZABETH SHORT', 400, 120, 72, '#1a1410', 900, 'center', ML_SERIF); mlTxt(c, '1924 – 1947', 400, 200, 34, '#5a4a35', 700, 'center', ML_SERIF); });
const mlSusTex = (i: number) => mlTex(300, 380, (c) => { mlAged(c, 300, 380, '#ece2c8', 40 + i); c.fillStyle = '#2a2622'; c.fillRect(20, 20, 260, 270); c.fillStyle = '#0d0c0b'; c.beginPath(); c.arc(150, 120, 52, 0, Math.PI * 2); c.fill(); c.fillRect(80, 175, 140, 115);
  mlTxt(c, '?', 150, 125, 70, '#c9b48a', 900, 'center', ML_FONT); mlTxt(c, ['PISTA 1', 'PISTA 2', 'PISTA 3', 'PISTA 4', 'PISTA 5'][i % 5], 150, 335, 30, '#3a2c1e', 900, 'center', ML_MONO); });
const mlSign = (txt: string, col: string, w: number, h: number, size: number, font = ML_FONT) => mlTex(w, h, (c) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.shadowColor = col; c.shadowBlur = 18; mlTxt(c, txt, w / 2, h / 2 + 4, size, col, 900, 'center', font); c.shadowBlur = 0; mlTxt(c, txt, w / 2, h / 2 + 4, size, '#fff6e8', 900, 'center', font); });
const mlNeon = (txt: string, col: string, w: number, h: number, size: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 200, h / 200), new THREE.MeshBasicMaterial({ map: mlSign(txt, col, w, h, size), transparent: true, toneMapped: false, depthWrite: false })); return m; };
// a wall clock with a live face 'HH:MM'
const mlWallClock = (r = 0.32) => { const face = mlLive(256, 256, (c, k) => { const [h, m] = k.split(':').map(Number); c.fillStyle = '#efe9da'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L = i % 5 ? 8 : 18; c.lineWidth = i % 5 ? 2 : 5; c.beginPath(); c.moveTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.lineTo(128 + Math.sin(a) * (110 - L), 128 - Math.cos(a) * (110 - L)); c.stroke(); }
    const hand = (a: number, L: number, wd: number, col = '#111') => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); c.stroke(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 60, 9); hand(m / 60 * Math.PI * 2, 92, 5); c.fillStyle = '#111'; c.beginPath(); c.arc(128, 128, 8, 0, Math.PI * 2); c.fill(); });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.07, 40), p3Std('#1c1c1c', 0.3, 0.6), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 }), { p: [0, 0, 0.04] }));
  return Object.assign(g, { set(time: string) { face.paint(time); } }); };
const mlPhone = () => { const m = p3Std('#0b0b0c', 0.2, 0.3); const g = p3Group(p3Mesh(p3Box(0.2, 0.09, 0.24), m, { p: [0, 0.045, 0] }), p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), p3Std('#e8e2d0', 0.4), { p: [0, 0.1, 0.06], r: [0.3, 0, 0] }),
  p3Mesh(p3Box(0.26, 0.05, 0.06), m, { p: [0, 0.14, -0.04] }), p3Mesh(p3Ball(0.04, 10, 8), m, { p: [-0.12, 0.13, -0.04] }), p3Mesh(p3Ball(0.04, 10, 8), m, { p: [0.12, 0.13, -0.04] })); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const mlMagnifier = () => p3Group(p3Mesh(new THREE.TorusGeometry(0.1, 0.012, 10, 32), p3Std('#2a2a2a', 0.3, 0.8), {}), p3Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ color: '#cfe4ff', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.18 }), {}),
  p3Rod([0, -0.1, 0], [0, -0.28, 0], 0.016, mlWood('mag', '0.3, 0.14, 0.06')));


// ---- mascaras: materials and props
const mlGrass = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), 'ml-grass', { bump: 0.04, roughness: 'roughnessFactor = mix(0.85, 0.25, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3F(p * 0.4), g = p3N(p * 22.0), mud = smoothstep(0.6, 0.8, p3F(p * 0.9 + 5.0));
  vec3 c = mix(vec3(0.07, 0.13, 0.05), vec3(0.16, 0.2, 0.08), n) * (0.75 + 0.4 * g); c = mix(c, vec3(0.16, 0.11, 0.07), mud * 0.7); p3Rough = 0.6 + 0.4 * mud; diffuseColor.rgb = c; p3Ht = g + n;` });
const mlLead = () => ML.lead = ML.lead || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.85, side: THREE.DoubleSide }), 'ml-lead', { bump: 0.012,
  roughness: 'roughnessFactor = mix(0.32, 0.75, p3Rough);', color: `
  vec3 q = p3World * 60.0; float n = p3N(q.xy + q.zy) * 0.6 + p3N(q.xz * 0.3) * 0.4, dent = p3F(p3World.xy * 9.0 + p3World.zy * 7.0);
  vec3 c = vec3(0.44, 0.46, 0.5) * (0.7 + 0.35 * n) * (0.85 + 0.3 * dent); float ox = smoothstep(0.55, 0.8, p3F(p3World.xz * 14.0)); c = mix(c, vec3(0.62, 0.62, 0.58), ox * 0.5);
  p3Rough = n * 0.6 + ox; diffuseColor.rgb = c; p3Ht = dent + n * 0.3;` });
// a crude lead eye mask: a bent plate cut from a sheet, with a slight brow
const mlMask = () => { const sh = new THREE.Shape(); sh.moveTo(-0.13, 0.02); sh.quadraticCurveTo(-0.13, 0.06, -0.08, 0.06); sh.lineTo(0.08, 0.06); sh.quadraticCurveTo(0.13, 0.06, 0.13, 0.02);
  sh.quadraticCurveTo(0.13, -0.045, 0.06, -0.045); sh.quadraticCurveTo(0.02, -0.045, 0, -0.015); sh.quadraticCurveTo(-0.02, -0.045, -0.06, -0.045); sh.quadraticCurveTo(-0.13, -0.045, -0.13, 0.02);
  for (const ex of [-0.058, 0.058]) { const h = new THREE.Path(); h.absellipse(ex, 0.01, 0.03, 0.018, 0, Math.PI * 2, false, 0); sh.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 18 });
  const g = p3Group(p3Mesh(geo, mlLead(), { r: [-Math.PI / 2, 0, 0] }));
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
const mlBottle = () => p3Group(p3Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.24, 20), new THREE.MeshStandardMaterial({ color: '#cfe2d8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45 }), { p: [0, 0.12, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.043, 0.048, 0.15, 20), new THREE.MeshStandardMaterial({ color: '#9fc4d8', roughness: 0.1, transparent: true, opacity: 0.35 }), { p: [0, 0.08, 0] }), p3Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.06, 14), new THREE.MeshStandardMaterial({ color: '#cfe2d8', roughness: 0.05, transparent: true, opacity: 0.5 }), { p: [0, 0.27, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 14), p3Std('#3a3a3a', 0.4, 0.6), { p: [0, 0.31, 0] }));
// the notebook: two pages; the right page is live: 'n|hi' = how many lines are written, which one is lit (Portuguese, as in the original note)
const ML_NOTE = ['16:30 — estar no local determinado', '18:30 — ingerir cápsulas', 'após efeito proteger metais', 'aguardar sinal máscara'];
const mlNoteTex = () => ML.noteTex = mlLive(700, 900, (c, k) => { const [n, hi] = k.split('|').map(Number); mlAged(c, 700, 900, '#ece4cc', 7);
  c.strokeStyle = 'rgba(70,100,170,0.35)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(30, 120 + i * 48); c.lineTo(670, 120 + i * 48); c.stroke(); }
  c.strokeStyle = 'rgba(190,60,60,0.45)'; c.beginPath(); c.moveTo(80, 0); c.lineTo(80, 900); c.stroke();
  ML_NOTE.forEach((l, i) => { if (i >= (n || 0)) return; let y = 160 + i * 150; if (i === hi - 1) { c.fillStyle = 'rgba(242,193,78,0.45)'; c.fillRect(90, y - 50, 590, 84); }
    const words = l.split(' '); let x = 100; words.forEach((wd) => { c.font = `italic 700 46px 'DejaVu Serif', serif`; if (x + c.measureText(wd).width > 670) { x = 140; y += 56; } mlTxt(c, wd, x, y, 46, '#1e2a4a', 'italic 700', 'left', "'DejaVu Serif', serif"); c.font = `italic 700 46px 'DejaVu Serif', serif`; x += c.measureText(wd + ' ').width; }); }); });
const mlFileTex = (title: string, l1: string, l2: string, stamp = '', seed = 5, col = '#a3171f') => mlTex(800, 1040, (c) => { mlAged(c, 800, 1040, '#e6dcc4', seed);
  c.fillStyle = '#c9a96a'; c.fillRect(0, 0, 800, 90); mlTxt(c, 'POLÍCIA · NITERÓI · 1966', 400, 48, 38, '#2a1d12', 900, 'center', ML_MONO);
  mlTxt(c, title, 60, 160, 40, '#1a1410', 900, 'left', ML_MONO); mlTxt(c, l1, 60, 230, 34, '#2a2018', 700, 'left', ML_MONO); mlTxt(c, l2, 60, 290, 34, '#2a2018', 700, 'left', ML_MONO);
  mlLines(c, 60, 360, 680, 12, 30, '#6e6352', 7);
  if (stamp) { c.save(); c.translate(400, 860); c.rotate(-0.14); c.globalAlpha = 0.88; c.strokeStyle = col; c.lineWidth = 10; c.strokeRect(-340, -66, 680, 132); mlTxt(c, stamp, 0, 4, stamp.length > 16 ? 46 : 64, col, 900, 'center', ML_FONT); c.restore(); } });
const mlPaper66 = (head: string[], date: string, seed: number) => mlTex(800, 1100, (c) => { mlAged(c, 800, 1100, '#e0d8c4', seed);
  mlTxt(c, 'DIÁRIO DA TARDE', 400, 66, 64, '#141210', 900, 'center', ML_SERIF); c.fillStyle = '#141210'; c.fillRect(30, 104, 740, 4); c.fillRect(30, 142, 740, 2);
  mlTxt(c, date, 400, 124, 22, '#2a2520', 700, 'center', ML_SERIF); head.forEach((h, i) => mlTxt(c, h, 400, 215 + i * 90, 84, '#0e0c0a', 900, 'center', ML_SERIF));
  const y0 = 230 + head.length * 90; c.fillStyle = '#2f2b26'; c.fillRect(50, y0, 320, 360); c.fillStyle = '#4a453d'; c.beginPath(); c.moveTo(60, y0 + 360); c.quadraticCurveTo(210, y0 + 60, 360, y0 + 360); c.fill();
  mlLines(c, 400, y0, 340, 17, 21, '#5e5546', 6); for (let col = 0; col < 3; col++) mlLines(c, 50 + col * 240, y0 + 400, 220, 10, 21, '#5e5546', 6); });
const mlRadio = (seed: number) => { const w = mlWood('radio' + (seed % 3), ['0.36, 0.2, 0.1', '0.28, 0.14, 0.06', '0.42, 0.26, 0.12'][seed % 3], 5);
  const dial = mlTex(256, 128, (c) => { c.fillStyle = '#e8d8a8'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#3a2a14'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(14 + i * 12, 40); c.lineTo(14 + i * 12, i % 5 ? 52 : 62); c.stroke(); } c.fillStyle = '#b3121c'; c.fillRect(70 + seed * 23 % 120, 30, 3, 50); });
  const g = p3Group(p3Mesh(p3Box(0.5, 0.3, 0.22), w, { p: [0, 0.15, 0] }), p3Mesh(new THREE.PlaneGeometry(0.26, 0.12), new THREE.MeshStandardMaterial({ map: dial, emissive: '#ffcf80', emissiveIntensity: 0.4, emissiveMap: dial } as any), { p: [0.08, 0.17, 0.111] }),
    p3Mesh(new THREE.CircleGeometry(0.07, 20), p3Std('#2a2018', 0.9), { p: [-0.15, 0.15, 0.111] }), ...[0.02, 0.15].map((x) => p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 12), p3Std('#1a1410', 0.4), { p: [x, 0.06, 0.12], r: [Math.PI / 2, 0, 0] })));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const mlTv = () => { const g = p3Group(p3Mesh(p3Box(0.6, 0.5, 0.5), mlWood('tv', '0.3, 0.16, 0.08', 4), { p: [0, 0.25, 0] }), p3Mesh(new THREE.PlaneGeometry(0.4, 0.32), new THREE.MeshStandardMaterial({ color: '#1a2426', emissive: '#7fa8b0', emissiveIntensity: 0.25, roughness: 0.1 } as any), { p: [-0.04, 0.27, 0.251] }));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
// a 1960s coach: rounded box, two-tone, side windows, wheels
const mlBus = () => { const top = p3Std('#e8e2d0', 0.4, 0.3), bot = p3Std('#2a5a8a', 0.35, 0.4), glass = new THREE.MeshStandardMaterial({ color: '#0d1218', roughness: 0.05, metalness: 0.7 }), tire = p3Std('#0b0b0b', 0.8);
  const g = p3Group(p3Mesh(p3Box(9, 1.3, 2.5), bot, { p: [0, 1.15, 0] }), p3Mesh(p3Box(9, 1.2, 2.5), top, { p: [0, 2.4, 0] }), p3Mesh(new THREE.CylinderGeometry(1.25, 1.25, 9, 24, 1, false, 0, Math.PI), top, { p: [0, 3.0, 0], r: [0, 0, Math.PI / 2], s: [0.25, 1, 1] }),
    p3Mesh(p3Box(7.6, 0.75, 2.52), glass, { p: [-0.4, 2.45, 0] }), p3Mesh(p3Box(0.05, 1.0, 2.2), glass, { p: [4.51, 2.35, 0] }), p3Mesh(p3Box(0.1, 0.18, 2.6), mlChrome(), { p: [4.55, 0.55, 0] }),
    p3Mesh(new THREE.PlaneGeometry(2.0, 0.3), new THREE.MeshBasicMaterial({ map: mlTex(400, 60, (c) => { c.fillStyle = '#111'; c.fillRect(0, 0, 400, 60); mlTxt(c, 'CAMPOS – NITERÓI', 200, 32, 40, '#ffd27a', 900, 'center', ML_FONT); }), toneMapped: false }), { p: [4.52, 3.05, 0], r: [0, Math.PI / 2, 0] }));
  for (const [x, z] of [[3, 1.2], [3, -1.2], [-3, 1.2], [-3, -1.2]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 22), tire, { p: [x, 0.5, z], r: [Math.PI / 2, 0, 0] }));
  g.add(...[0.9, -0.9].map((z) => p3Mesh(p3Ball(0.12, 10, 8), mlGlow('#fff2cc', 3), { p: [4.52, 0.85, z] })));
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };

// ---- the set
const ML_HL: Vec3 = [0, 0, 0], ML_SH: Vec3 = [80, 0, 0], ML_BT: Vec3 = [160, 0, 0], ML_PL: Vec3 = [240, 0, 0], ML_RD: Vec3 = [320, 0, 0];
const mlSh = (x: number, y: number, z: number): Vec3 => [ML_SH[0] + x, y, z];
const mlBt = (x: number, y: number, z: number): Vec3 => [ML_BT[0] + x, y, z];
const mlPl = (x: number, y: number, z: number): Vec3 => [ML_PL[0] + x, y, z];
const mlRd = (x: number, y: number, z: number): Vec3 => [ML_RD[0] + x, y, z];
// hill height: a rounded summit at the origin, slopes falling to the bay (toward -z)
const mlHill = (x: number, z: number) => 2.2 * Math.exp(-(x * x + z * z) / 260) - Math.max(0, -z - 10) * 0.35 + 0.25 * Math.sin(x * 0.4) * Math.cos(z * 0.33);
const mlInit = (w: World) => {
  if (ML.st) return ML.st;
  const st = ML.st = p3Stage(w, { finish: { sat: 0.95, curve: 0.55, vignette: 1.0, grain: 0.04 }, far: 700 }), scene = st.scene;
  scene.background = new THREE.Color('#0a0e14'); scene.environmentIntensity = 0.3; scene.fog = new THREE.FogExp2('#1a2028', 0.03); w.renderer.toneMappingExposure = 1.1;
  ML.hemi = new THREE.HemisphereLight('#7a8898', '#141008', 0.6); scene.add(ML.hemi);
  const sun = ML.moon = new THREE.DirectionalLight('#b8c4d8', 1.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
  ML.key = new THREE.SpotLight('#ffd9a0', 0, 30, 0.55, 0.5, 1.3); ML.key.castShadow = true; ML.key.shadow.mapSize.set(1024, 1024); ML.key.shadow.bias = -0.0004; scene.add(ML.key, ML.key.target);
  // ===== HILL (origin): displaced terrain, grass clumps, bushes, small trees; the bay and the city far below
  const hg = new THREE.PlaneGeometry(140, 140, 120, 120); hg.rotateX(-Math.PI / 2); const pos = hg.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, mlHill(pos.getX(i), pos.getZ(i))); hg.computeVertexNormals();
  const hill = new THREE.Mesh(hg, mlGrass()); hill.receiveShadow = true; scene.add(hill);
  const blade = new THREE.ConeGeometry(0.03, 0.55, 4); blade.translate(0, 0.27, 0); ML.grass = p3Swarm(2200, blade, p3Std('#2a3a18', 0.8)); let n = 0;
  for (let i = 0; i < 2200; i++) { const a = i * 2.399963, r = 1.5 + 22 * Math.sqrt(mlFr(i * 0.618034)), x = Math.cos(a) * r, z = Math.sin(a) * r + 2; const s = 0.6 + mlFr(i * 0.37) * 0.9;
    ML.grass.put(n++, x, mlHill(x, z) - 0.02, z, 0.8 * s, s, 0.8 * s, (mlFr(i * 0.71) - 0.5) * 0.5, a, (mlFr(i * 0.53) - 0.5) * 0.5); } ML.grass.done(); scene.add(ML.grass);
  ML.bush = p3Swarm(220, p3Ball(0.6, 10, 8), p3Std('#1c2a12', 0.85)); for (let i = 0; i < 220; i++) { const a = i * 2.399963, r = 7 + 40 * Math.sqrt(mlFr(i * 0.381966)), x = Math.cos(a) * r, z = Math.sin(a) * r; const s = 0.7 + mlFr(i * 0.77) * 1.4;
    ML.bush.put(i, x, mlHill(x, z) + 0.2 * s, z, s * 1.2, s * 0.8, s * 1.1); } ML.bush.done(); scene.add(ML.bush);
  ML.trees = p3Swarm(70, new THREE.ConeGeometry(1.2, 3.2, 8).translate(0, 2.6, 0), p3Std('#16220e', 0.9)); ML.trunks = p3Swarm(70, new THREE.CylinderGeometry(0.1, 0.14, 1.2, 6).translate(0, 0.6, 0), p3Std('#2a1e14', 0.9));
  for (let i = 0; i < 70; i++) { const a = i * 2.399963 + 0.5, r = 14 + 34 * Math.sqrt(mlFr(i * 0.754877)), x = Math.cos(a) * r, z = Math.sin(a) * r; const s = 0.8 + mlFr(i * 0.3) * 0.9;
    ML.trees.put(i, x, mlHill(x, z), z, s, s, s); ML.trunks.put(i, x, mlHill(x, z), z, s, s, s); } ML.trees.done(); ML.trunks.done(); scene.add(ML.trees, ML.trunks);
  ML.bay = p3Mesh(new THREE.PlaneGeometry(500, 300), new THREE.MeshStandardMaterial({ color: '#0e1822', roughness: 0.12, metalness: 0.6 }), { p: [0, -22, -190], r: [-Math.PI / 2, 0, 0] }); scene.add(ML.bay);
  ML.city = p3Swarm(600, p3Box(0.5, 0.5, 0.5), mlGlow('#ffcf8a', 3)); for (let i = 0; i < 600; i++) { const x = (mlFr(i * 0.754877) - 0.5) * 260, z = -60 - mlFr(i * 0.569840) * 70; ML.city.put(i, x, -21 + mlFr(i * 0.31) * 2, z, 1); } ML.city.done(); scene.add(ML.city);
  ML.fogs = Array.from({ length: 14 }, () => { const s = mlSprite(mlFogT(), 18, 7, false, true); (s.material as THREE.SpriteMaterial).fog = false; scene.add(s); return s; });
  ML.rain = p3Swarm(700, p3Box(0.006, 0.4, 0.006), new THREE.MeshBasicMaterial({ color: '#b9c8e0', transparent: true, opacity: 0.2, depthWrite: false })); scene.add(ML.rain);
  ML.sunS = mlHalo('255,170,110', [0, 6, -160], 50, 0.8); (ML.sunS.material as THREE.SpriteMaterial).fog = false; scene.add(ML.sunS);
  // the two men (suits, raincoats) and the objects found beside them
  ML.men = [0, 1].map((i) => { const p = mlPerson({ coat: ['#2a2a30', '#4a4a50'][i], pants: ['#22222a', '#3a3a40'][i], hat: 'none', skin: ['#b88a64', '#c99a74'][i] }); scene.add(p); return p; });
  ML.coats = [0, 1].map((i) => { const p = mlPerson({ coat: ['#b8ae8a', '#a8a088'][i], long: true, hat: 'none', skin: ['#b88a64', '#c99a74'][i] }); scene.add(p); return p; });
  ML.masks = [0, 1].map(() => { const m = mlMask(); scene.add(m); return m; }); ML.bottle = mlBottle(); scene.add(ML.bottle);
  ML.note = new THREE.Group(); const nl = p3Mesh(new THREE.PlaneGeometry(0.15, 0.2), new THREE.MeshStandardMaterial({ map: mlTex(350, 460, (c) => { mlAged(c, 350, 460, '#ece4cc', 3); c.strokeStyle = 'rgba(70,100,170,0.35)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(15, 60 + i * 44); c.lineTo(335, 60 + i * 44); c.stroke(); } }), roughness: 0.85 }), { p: [-0.077, 0, 0], r: [-Math.PI / 2, 0, 0.02] });
  const nr = p3Mesh(new THREE.PlaneGeometry(0.15, 0.2), new THREE.MeshStandardMaterial({ map: mlNoteTex(), roughness: 0.85 }), { p: [0.077, 0, 0], r: [-Math.PI / 2, 0, -0.02] });
  ML.note.add(nl, nr, p3Mesh(p3Box(0.32, 0.01, 0.21), p3Std('#3a2a1a', 0.6), { p: [0, -0.006, 0] })); ML.note.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(ML.note);
  ML.cops = Array.from({ length: 3 }, () => { const p = mlPerson({ coat: '#5a5a48', pants: '#4a4a3a', hat: 'cap', hatC: '#2a2a22', skin: '#b88a64' }); scene.add(p); return p; });
  ML.torches = [0, 1].map(() => { const l = new THREE.SpotLight('#fff0d0', 0, 16, 0.32, 0.4, 1.2); scene.add(l, l.target); return l; });
  ML.torchB = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.9, 5, 24, 1, true).translate(0, -2.5, 0), mlBeamM('#fff0d0', 0.05)); scene.add(m); return m; });
  // ===== SHOP (x 80): a 1960s radio and TV shop/workshop
  const S = ML_SH; const sf = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mlTiles('shf', '0.5, 0.46, 0.4', '0.2, 0.2, 0.2', 0.4)); sf.rotation.x = -Math.PI / 2; sf.position.set(S[0], 0.005, 0); sf.receiveShadow = true; scene.add(sf);
  const sw = mlPlaster('shop', '0.55, 0.6, 0.55'); scene.add(p3Mesh(p3Box(16, 5, 0.3), sw, { p: [S[0], 2.5, -3.6] }), p3Mesh(p3Box(0.3, 5, 10), sw, { p: [S[0] - 5, 2.5, 1.4] }));
  for (const y of [0.9, 1.7, 2.5]) scene.add(p3Mesh(p3Box(7, 0.06, 0.6), mlWood('shelf', '0.36, 0.22, 0.1'), { p: [S[0] - 0.5, y, -3.2] }));
  for (let i = 0; i < 12; i++) { const r = mlRadio(i); r.position.set(S[0] - 3.4 + (i % 6) * 1.15, [0.93, 1.73, 2.53][Math.floor(i / 6)] || 0.93, -3.15); r.rotation.y = (mlFr(i * 0.7) - 0.5) * 0.2; scene.add(r); }
  for (let i = 0; i < 3; i++) { const tv = mlTv(); tv.position.set(S[0] - 2.8 + i * 1.0, 2.53, -3.1); scene.add(tv); }
  ML.counter = p3Group(p3Mesh(p3Box(3.4, 1.0, 0.8), mlWood('counter', '0.32, 0.18, 0.09'), { p: [0, 0.5, 0] }), p3Mesh(p3Box(3.5, 0.06, 0.9), mlWood('counter2', '0.22, 0.12, 0.06'), { p: [0, 1.03, 0] }));
  ML.counter.position.set(S[0], 0, -0.6); ML.counter.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(ML.counter);
  ML.valves = p3Swarm(10, new THREE.CylinderGeometry(0.02, 0.02, 0.09, 12), mlGlow('#ff9a40', 2)); for (let i = 0; i < 10; i++) ML.valves.put(i, S[0] - 0.6 + i * 0.08, 1.1, -0.5 + (i % 2) * 0.06, 1); ML.valves.done(); scene.add(ML.valves);
  const cr = mlRadio(4); cr.position.set(S[0] + 0.6, 1.06, -0.6); cr.rotation.y = -0.3; scene.add(cr);
  scene.add(p3Mesh(new THREE.PlaneGeometry(4.2, 0.7), new THREE.MeshBasicMaterial({ map: mlSign('RÁDIO · TV · ELETRÔNICA', '#5ad7ff', 1200, 200, 110), transparent: true, toneMapped: false }), { p: [S[0], 3.9, -3.42] }));
  ML.shopLights = [0, 1].map((i) => { const l = new THREE.PointLight('#ffe0b0', 10, 10, 1.5); l.position.set(S[0] - 2 + i * 4, 3.4, 0); scene.add(l); return l; });
  ML.clerk = mlPerson({ coat: '#d8d2c0', pants: '#3a3a40', hat: 'none', skin: '#a8764e' }); scene.add(ML.clerk);
  // ===== BUS TERMINAL (x 160): platform, roof on columns, a coach, sign, travellers
  const B = ML_BT; const bf = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), mlDirtAsph()); bf.rotation.x = -Math.PI / 2; bf.position.set(B[0], 0.005, 0); bf.receiveShadow = true; scene.add(bf);
  scene.add(p3Mesh(p3Box(24, 0.3, 4), mlTiles('plat', '0.55, 0.52, 0.48', '0.5, 0.47, 0.43', 0.6), { p: [B[0], 0.15, -4] }));
  for (let i = 0; i < 7; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.6, 12), p3Std('#cfc8b8', 0.7), { p: [B[0] - 10 + i * 3.4, 2.1, -5.2] }));
  scene.add(p3Mesh(p3Box(25, 0.3, 6), p3Std('#bdb6a6', 0.7), { p: [B[0], 4.05, -4] }), p3Mesh(p3Box(25, 4.6, 0.3), mlPlaster('btw', '0.62, 0.58, 0.5'), { p: [B[0], 2.3, -6.6] }));
  scene.add(p3Mesh(new THREE.PlaneGeometry(6, 0.8), new THREE.MeshStandardMaterial({ map: mlTex(1200, 160, (c) => { c.fillStyle = '#1a3a5a'; c.fillRect(0, 0, 1200, 160); mlTxt(c, 'ESTAÇÃO RODOVIÁRIA', 600, 84, 92, '#f4ead2', 900, 'center', ML_FONT); }), roughness: 0.6 }), { p: [B[0], 4.6, -1.0] }));
  ML.bus = mlBus(); ML.bus.position.set(B[0] + 1, 0, -0.2); scene.add(ML.bus);
  ML.trav = Array.from({ length: 5 }, (_, i) => { const woman = i % 2 === 1; const p = mlPerson({ coat: ['#3a3026', '#5a3a3a', '#2a3a4a', '#4a4a3a', '#3a2a3a'][i], woman, dress: '#5a4a3a', hat: woman ? 'none' : 'fedora', hatC: '#2a2420', skin: ['#a8764e', '#c99a74', '#8a5a3a', '#d6aa86', '#b88a64'][i] }); scene.add(p); return p; });
  // ===== POLICE OFFICE + LAB (x 240): dark table with the notebook and masks, lamp, typewriter, files; a lab bench with test tubes and a microscope
  const P = ML_PL; const pf = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), mlBoards('pfl', '0.26, 0.18, 0.12', false, 0.16)); pf.rotation.x = -Math.PI / 2; pf.position.set(P[0], 0.005, 0); pf.receiveShadow = true; scene.add(pf);
  scene.add(p3Mesh(p3Box(18, 6, 0.3), mlPlaster('pwall', '0.36, 0.38, 0.34'), { p: [P[0], 3, -4] }));
  ML.table = p3Group(p3Mesh(p3Box(2.6, 0.08, 1.4), p3Std('#16130f', 0.45, 0.1), { p: [0, 0.94, 0] }), ...[[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]].map(([x, z]) => p3Mesh(p3Box(0.08, 0.94, 0.08), p3Std('#16130f', 0.5), { p: [x, 0.47, z] })));
  ML.table.position.set(P[0], 0, -0.4); ML.table.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(ML.table);
  const tlp = mlLamp('#2a3a2a'); tlp.position.set(P[0] - 1.05, 0.98, -0.95); scene.add(tlp); const ptw = mlTypewriter(); ptw.position.set(P[0] + 0.85, 0.98, -0.85); ptw.rotation.y = -0.4; scene.add(ptw);
  for (let i = 0; i < 3; i++) { const cab = p3Group(p3Mesh(p3Box(0.9, 1.9, 0.7), p3Std('#4a5040', 0.5, 0.5), { p: [0, 0.95, 0] }), ...[0, 1, 2, 3].map((k) => p3Mesh(p3Box(0.6, 0.05, 0.04), mlChrome(), { p: [0, 0.35 + k * 0.45, 0.37] }))); cab.position.set(P[0] - 4.5 + i * 1.0, 0, -3.4); scene.add(cab); }
  ML.files = [mlFileTex('CAUSA DE MUERTE:', 'NO DETERMINADA', 'MORRO DO VINTÉM · AGO. 1966', 'NO DETERMINADA', 11), mlFileTex('ANÁLISIS TOXICOLÓGICO', 'MUESTRAS DETERIORADAS', '', 'INCONCLUSO', 12),
    mlFileTex('HIPÓTESIS POLICIAL', '"EXPERIMENTO DE', 'FUERZAS PSÍQUICAS"', 'NO DEMOSTRADO', 13), mlFileTex('TESTIMONIO', 'UNA LUZ SOBRE LA COLINA', '(UNA TESTIGO)', 'NO VERIFICADO', 14, '#b8862a'),
    mlFileTex('PRUEBAS', '—', '—', '', 15), mlFileTex('HIPÓTESIS', '¿EXPERIENCIA SECRETA?', '¿RITUAL?  ¿UNA CITA?', 'SIN CONFIRMAR', 16, '#b8862a')].map((tx) => { const m = mlSheet(tx, 0.5, 0.65); scene.add(m); return m; });
  ML.papers = [['¿OVNIS?'], ['¿EXPERIMENTO', 'SECRETO?']].map((h, i) => { const m = mlSheet(mlPaper66(h, 'AGOSTO DE 1966', 30 + i), 1.1, 1.5); scene.add(m); return m; });
  ML.flyT = mlPaper66(['¿OVNIS?'], 'AGOSTO DE 1966', 33); ML.fly = p3Swarm(60, new THREE.PlaneGeometry(0.6, 0.82), mlSheetM(ML.flyT)); scene.add(ML.fly);
  ML.mag = mlMagnifier(); scene.add(ML.mag);
  ML.bench = p3Group(p3Mesh(p3Box(3.2, 0.08, 0.9), p3Std('#e8e8e0', 0.3), { p: [0, 0.94, 0] }), p3Mesh(p3Box(3.2, 0.9, 0.85), p3Std('#3a4a48', 0.5, 0.3), { p: [0, 0.45, 0] }));
  ML.bench.position.set(P[0] + 4.6, 0, -3.1); scene.add(ML.bench);
  ML.tubeLiq = new THREE.MeshStandardMaterial({ color: '#c9a040', roughness: 0.2, transparent: true, opacity: 0.85 }); ML.tubes = new THREE.Group();
  for (let i = 0; i < 8; i++) ML.tubes.add(p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 14), new THREE.MeshStandardMaterial({ color: '#dde8ee', roughness: 0.05, transparent: true, opacity: 0.35 }), { p: [-0.35 + i * 0.1, 0.13, 0] }), p3Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 14), ML.tubeLiq, { p: [-0.35 + i * 0.1, 0.07, 0] }));
  ML.tubes.add(p3Mesh(p3Box(0.9, 0.04, 0.12), mlWood('rack', '0.4, 0.26, 0.14'), { p: [0, 0.16, 0] })); ML.tubes.position.set(P[0] + 4.2, 0.98, -3.0); scene.add(ML.tubes);
  const mic = p3Group(p3Mesh(p3Box(0.25, 0.04, 0.3), p3Std('#1a1a1a', 0.4, 0.5), {}), p3Rod([0, 0, -0.1], [0, 0.3, -0.1], 0.025, p3Std('#1a1a1a', 0.4, 0.5)), p3Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.28, 14), p3Std('#2a2a2a', 0.3, 0.7), { p: [0, 0.32, -0.02], r: [0.5, 0, 0] }));
  mic.position.set(P[0] + 5.4, 0.98, -3.0); scene.add(mic);
  ML.labLight = new THREE.PointLight('#e8f4ff', 0, 8, 1.4); ML.labLight.position.set(P[0] + 4.6, 2.6, -2); scene.add(ML.labLight);
  ML.tech = mlPerson({ coat: '#eeeae0', pants: '#3a3a40', hat: 'none', skin: '#c99a74' }); scene.add(ML.tech);
  // ===== ROAD (x 320): a road at dusk, the hill's silhouette ahead, the strange light (orange and blue) in the fog
  const R = ML_RD; const rd = new THREE.Mesh(new THREE.PlaneGeometry(9, 120), mlDirtAsph()); rd.rotation.x = -Math.PI / 2; rd.position.set(R[0], 0.01, -40); rd.receiveShadow = true; scene.add(rd);
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mlGrass()); rg.rotation.x = -Math.PI / 2; rg.position.set(R[0], 0, -40); rg.receiveShadow = true; scene.add(rg);
  ML.rdHill = p3Mesh(new THREE.SphereGeometry(40, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), p3Std('#0e140c', 0.95), { p: [R[0] + 6, -14, -95], s: [1.3, 1, 1] }); scene.add(ML.rdHill);
  ML.rdTrees = p3Swarm(60, new THREE.ConeGeometry(1.3, 3.6, 7).translate(0, 1.8, 0), p3Std('#0c120a', 0.95)); for (let i = 0; i < 60; i++) { const x = R[0] + (i % 2 ? 1 : -1) * (7 + mlFr(i * 0.61) * 30), z = -6 - mlFr(i * 0.37) * 60; ML.rdTrees.put(i, x, 0, z, 1 + mlFr(i * 0.2)); } ML.rdTrees.done(); scene.add(ML.rdTrees);
  ML.ufoO = mlHalo('255,150,60', [R[0] + 4, 26, -80], 14, 0.9); ML.ufoB = mlHalo('90,160,255', [R[0] + 6, 27, -80], 10, 0.9); ML.ufoCore = mlHalo('255,240,220', [R[0] + 5, 26.5, -80], 4, 1); [ML.ufoO, ML.ufoB, ML.ufoCore].forEach((s: any) => { (s.material as THREE.SpriteMaterial).fog = false; scene.add(s); });
  ML.ufoRefl = mlHalo('255,150,80', [R[0] + 1.5, 0.05, -20], 6, 0.4); scene.add(ML.ufoRefl);
  ML.car = mlCar('#5a6a6a'); ML.car.position.set(R[0] + 2.4, 0, -4); ML.car.rotation.y = Math.PI / 2; scene.add(ML.car);
  ML.witness = mlPerson({ coat: '#6a4a3a', woman: true, long: true, dress: '#5a3a2a', hat: 'none', skin: '#b88a64' }); scene.add(ML.witness);
  // shared: question marks, dust
  ML.qmarks = Array.from({ length: 5 }, () => { const s = mlSprite(mlTex(128, 160, (c) => { c.shadowColor = '#ff3b3b'; c.shadowBlur = 18; mlTxt(c, '?', 64, 84, 130, '#ffe9c8', 900, 'center', ML_SERIF); }), 0.5, 0.62, false); scene.add(s); return s; });
  ML.dust = p3Swarm(160, p3Ball(0.006, 4, 3), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: 0.6, toneMapped: false })); scene.add(ML.dust);
  return st;
};
const mlDirtAsph = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), 'ml-dasph', { bump: 0.03, roughness: 'roughnessFactor = mix(0.85, 0.1, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3N(p * 8.0) * 0.6 + p3N(p * 40.0) * 0.4; vec3 c = vec3(0.16, 0.15, 0.14) * (0.7 + 0.5 * n); p3Rough = smoothstep(0.45, 0.62, p3F(p * 0.3 + 7.0)); c *= mix(1.0, 0.55, p3Rough); diffuseColor.rgb = c; p3Ht = n;` });

// ---- per-frame helpers
// sky: 'storm' (rain, dark blue-gray), 'dusk' (orange low sun through clouds), 'in' (interiors), 'day'
const mlSky = (mode: 'storm' | 'dusk' | 'in' | 'day') => { const s = ML.st.scene, f = s.fog as THREE.FogExp2;
  const M: any = { storm: ['#0c1016', '#1a2028', 0.035, '#5a6878', 0.5, '#9fb2c8', 0.6], dusk: ['#8a5a48', '#6a5048', 0.022, '#d8a080', 0.8, '#ffb070', 1.6], day: ['#9aa3a8', '#a6adb0', 0.02, '#c8d0d8', 1.3, '#e8ecf0', 1.4], in: ['#07080a', '#0d0e12', 0.012, '#5a5040', 0.35, '#9fb2e0', 0] }[mode];
  (s.background as THREE.Color).set(M[0]); f.color.set(M[1]); f.density = M[2]; ML.hemi.color.set(M[3]); ML.hemi.intensity = M[4]; ML.moon.color.set(M[5]); ML.moon.intensity = M[6]; ML.sunS.visible = mode === 'dusk'; };
const mlRest = (t: number) => {
  for (const o of [...ML.men, ...ML.coats, ...ML.masks, ML.bottle, ML.note, ...ML.cops, ML.clerk, ...ML.trav, ...ML.files, ...ML.papers, ML.mag, ML.tech, ML.witness]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  for (const s of [ML.fly, ML.rain, ML.dust]) s.visible = false; ML.qmarks.forEach((q: any) => (q.visible = false)); ML.fogs.forEach((s: any) => (s.visible = false));
  ML.torches.forEach((l: any) => (l.intensity = 0)); ML.torchB.forEach((m: any) => (m.visible = false)); for (const s of [ML.ufoO, ML.ufoB, ML.ufoCore, ML.ufoRefl]) s.visible = false;
  ML.key.intensity = 0; ML.labLight.intensity = 0; ML.st.grade.uniforms.uGray.value = 0.18; mlSky('storm'); ML.noteTex.paint('4|0'); ML.tubeLiq.color.set('#c9a040'); };
const mlLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0, shake = 0) => {
  ML.st.look([pos[0] + Math.sin(t * 0.7) * 0.02 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 0.9) * 0.015 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
  ML.moon.position.set(target[0] - 14, target[1] + 30, target[2] + 8); ML.moon.target.position.set(...target); };
// the two men lying still on the summit (seen only from a distance), raincoats; masks, bottle, notebook beside them
const ML_SPOT: Vec3 = [0.6, mlHill(0.6, -0.5), -0.5];
const mlFound = (masks = true) => { ML.coats.forEach((p: any, i: number) => { const x = ML_SPOT[0] + (i ? 0.75 : -0.75), z = ML_SPOT[2] + (i ? 0.15 : -0.1); mlAt(p, [x, mlHill(x, z) + 0.14, z], 0, { aR: [0.1, 0.15, 0.2], aL: [0.1, 0.15, 0.2] }); p.rotation.set(-Math.PI / 2, 0, i ? 0.08 : -0.05); });
  if (masks) ML.masks.forEach((m: any, i: number) => { const x = ML_SPOT[0] + (i ? 2.26 : 2.16), z = ML_SPOT[2] + (i ? 0.5 : 0.2); m.visible = true; m.position.set(x, mlHill(x, z) + 0.06, z); m.rotation.set(0.05, i ? -0.18 : 0.12, 0.05); });
  const bx = ML_SPOT[0] + 2.3, bz = ML_SPOT[2] - 0.45; ML.bottle.visible = true; ML.bottle.position.set(bx, mlHill(bx, bz) - 0.01, bz); ML.bottle.rotation.set(0, 0, 1.45);
  const nx = ML_SPOT[0] + 1.75, nz = ML_SPOT[2] + 1.15; ML.note.visible = true; ML.note.position.set(nx, mlHill(nx, nz) + 0.03, nz); ML.note.rotation.set(0, 0.3, 0); };
const mlTorch = (i: number, from: Vec3, to: Vec3, k = 1) => { const l = ML.torches[i]; l.intensity = 60 * k; l.position.set(...from); l.target.position.set(...to); const b = ML.torchB[i]; b.visible = k > 0.05;
  b.position.set(...from); b.lookAt(new THREE.Vector3(...to)); b.rotateX(-Math.PI / 2); (b.material as THREE.MeshBasicMaterial).opacity = 0.05 * k; };
const mlNoteAt = (p: Vec3, n: number, hi = 0, ry = 0, s = 1) => { ML.note.visible = true; ML.note.position.set(...p); ML.note.rotation.set(0, ry, 0); ML.note.scale.setScalar(s); ML.noteTex.paint(`${n}|${hi}`); };
// the right page's line i (1..4) in world space (notebook lying flat at p, scale s, no rotation)
const mlLineAt = (p: Vec3, i: number, s = 1): Vec3 => [p[0] + 0.077 * s, p[1] + 0.01, p[2] + (-0.1 + (160 + (i - 1) * 150) / 900 * 0.2) * s];

const mlFogAt = (t: number, z: number, k = 1, x0 = 0, y = 1.2, op = 0.4) => ML.fogs.forEach((s: THREE.Sprite, i: number) => { s.visible = k > 0.01; s.position.set(x0 + ((i * 0.618) % 1 - 0.5) * 16 + Math.sin(t * 0.15 + i) * 2.5, y + (i % 3) * 0.9, z - (i * 0.381 % 1) * 40);
  (s.material as THREE.SpriteMaterial).opacity = op * k; });
const mlRain = (t: number, c: Vec3, k = 1, R = 22) => { const Rn = ML.rain; Rn.visible = k > 0.01; if (!Rn.visible) return;
  for (let i = 0; i < 600; i++) { const ph = mlFr(t * 1.6 + i * 0.754877); Rn.put(i, c[0] + (mlFr(i * 0.618034) - 0.5) * R, c[1] + 11 - ph * 11, c[2] + (mlFr(i * 0.381966) - 0.5) * R, 1, 1, 1, 0.12, 0, 0); } Rn.done(); };
const mlAt = (who: any, p: Vec3, ry = 0, pose: MlPose = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
const mlFlat = (m: THREE.Object3D, p: Vec3, r = 0, lift = 0) => { m.visible = true; m.position.set(p[0], p[1] + 0.004 + lift, p[2]); m.rotation.set(-Math.PI / 2, 0, r); };
const mlQ = (t: number, i: number, p: Vec3, k: number, sz = 0.5) => { const q = ML.qmarks[i]; mlOp(q, k); q.position.set(p[0], p[1] + 0.05 * Math.sin(t * 2 + i), p[2]); q.scale.set(sz * k, sz * 1.24 * k, 1); };
const mlDust = (t: number, c: Vec3, R = 1.2, H = 1.4) => { const D = ML.dust; D.visible = true; for (let i = 0; i < 160; i++) { const ph = mlFr(t * 0.03 + i * 0.618034);
  D.put(i, c[0] + (mlFr(i * 0.754877) - 0.5) * R * 2 + Math.sin(t * 0.3 + i) * 0.05, c[1] + ph * H, c[2] + (mlFr(i * 0.569840) - 0.5) * R * 2, 1); } D.done(); };
// the folder: open 0..1 (cover flips to the left), inner page state 'victim|killer|stamp'
const mlKey = (p: Vec3, k = 60, from: Vec3 = [-0.6, 2.2, 0.3], angle = 0.55) => { ML.key.intensity = k; ML.key.angle = angle; ML.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); ML.key.target.position.set(...p); };
// flying newspapers
const mlFly = (t: number, c: Vec3, t0: number, spread = 6, n = 80) => { const F = ML.fly; F.visible = t > t0; if (!F.visible) return;
  for (let i = 0; i < 80; i++) { if (i >= n) { F.hide(i); continue; } const age = t - t0 - i * 0.025; if (age < 0) { F.hide(i); continue; } const a = i * 2.399963, r = Math.min(spread, age * (2 + (i % 5)));
    F.put(i, c[0] + Math.cos(a) * r, c[1] + 1.5 + Math.sin(age * 2 + i) * 0.8 + (i % 7) * 0.3, c[2] + Math.sin(a) * r * 0.6 - age * 0.5, 1, 1, 1, age * 3 + i, age * 2 + i * 0.7, age * 1.6); } F.done(); };
const mlShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = mlInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};


// ---- world test shots
const ML_TESTS = [
  { id: 'test-hill', fn(t: number, u: number) { mlSky('storm'); mlFogAt(t, 10, 1, 0, 1.5); mlRain(t, [0, 2, 4], 1); mlFound(); mlLook([3, 3.2, 9 - 2 * u], [0.5, 1.8, -1], 40, t); } },
  { id: 'test-dusk', fn(t: number, u: number) { mlSky('dusk'); mlFound(); mlTorch(0, [3, 3.5, 3], [0.6, 2.2, -0.5]); ML.cops.forEach((c: any, i: number) => mlAt(c, [2.5 + i * 0.8, mlHill(2.5 + i * 0.8, 1.5), 1.5 + i * 0.5], -2.4, { aR: [0.9, 0, 0.5] })); mlLook([5, 4, 7], [0.5, 2, -1], 42, t); } },
  { id: 'test-masks', fn(t: number, u: number) { mlSky('storm'); mlRain(t, [0, 2, 0], 0.7); mlFound(); const m = ML.masks[0].position; mlLook([m.x + 0.6, m.y + 0.5, m.z + 0.7], [m.x + 0.2, m.y, m.z], 36, t); } },
  { id: 'test-shop', fn(t: number, u: number) { mlSky('in'); ML.men.forEach((p: any, i: number) => mlAt(p, mlSh(-0.6 + i * 1.1, 0, 0.6), Math.PI, {})); mlAt(ML.clerk, mlSh(0.2, 0, -1.6), 0, { aR: [0.6, 0, 0.9] }); mlLook(mlSh(1.8, 2.0, 4.0), mlSh(0, 1.3, -1.5), 42, t); } },
  { id: 'test-bus', fn(t: number, u: number) { mlSky('day'); ML.men.forEach((p: any, i: number) => mlAt(p, mlBt(-2 + i * 0.8, 0.3, -3.2), Math.PI / 2, { t, walk: 1 })); ML.trav.forEach((p: any, i: number) => mlAt(p, mlBt(-7 + i * 2.3, 0.3, -4.5), 0, {})); mlLook(mlBt(8, 2.2, 8), mlBt(0, 1.6, -2), 42, t); } },
  { id: 'test-table', fn(t: number, u: number) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.4), 50); mlNoteAt(mlPl(0, 0.99, -0.3), 4, 2, 0, 2.2); ML.masks.forEach((m: any, i: number) => { m.visible = true; m.position.set(...mlPl(-0.95 + i * 1.9, 0.995, 0.12)); m.rotation.set(0, i ? 0.4 : -0.4, 0); });
    mlLook(mlPl(0.3, 2.0, 1.2), mlPl(0, 1.0, -0.35), 40, t); } },
  { id: 'test-lab', fn(t: number, u: number) { mlSky('in'); ML.labLight.intensity = 12; mlAt(ML.tech, mlPl(4.6, 0, -2.2), Math.PI, { aR: [0.8, 0, 0.9], aL: [0.8, 0, 0.9], head: [0.4, 0] }); mlFlat(ML.files[1], mlPl(3.6, 0.98, -3.0), 0.1); mlLook(mlPl(3.4, 2.2, 0.6), mlPl(4.6, 1.2, -3), 40, t); } },
  { id: 'test-road', fn(t: number, u: number) { mlSky('dusk'); mlFogAt(t, -30, 1, ML_RD[0], 3); [ML.ufoO, ML.ufoB, ML.ufoCore, ML.ufoRefl].forEach((s: any) => mlOp(s, 0.8)); mlAt(ML.witness, mlRd(1.2, 0, -2), Math.PI, {}); mlLook(mlRd(-1.5, 1.6, 6), mlRd(2, 8, -60), 40, t); } },
];
mlShots(ML_TESTS as any[], (t, u, shot: any, s) => { mlRest(t); shot.fn(t, u, s); });
