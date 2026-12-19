// World of "El Hombre de Somerton" (3D). Every name starts with "sm".
// Sets (one scene, far apart): the BEACH with the sea wall (origin, sea toward -z), the STATION cloakroom (x 80),
// the POLICE office with the board (x 160), the DNA LAB (x 240). The man is only seen far away, from behind or in shadow; never his face.
const SM: any = {};
const smFr = (x: number) => x - Math.floor(x);
const smAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const smMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const SM_SERIF = "Georgia, 'DejaVu Serif', serif", SM_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const smTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const smTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = SM_SERIF) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// old paper: warm base, fibers, foxing spots, darker edges
const smAged = (c: CanvasRenderingContext2D, w: number, h: number, base = '#e9dcc0', seed = 1) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 220; i++) { const k = smFr(Math.sin(i * 12.9898 + seed) * 43758.5); c.fillStyle = `rgba(110,80,40,${0.02 + k * 0.05})`; c.fillRect(smFr(i * 0.754877 + seed) * w, smFr(i * 0.569840 + seed * 0.3) * h, 1 + k * 2, 1 + k * 2); }
  for (let i = 0; i < 14; i++) { const x = smFr(i * 0.618 + seed) * w, y = smFr(i * 0.382 + seed * 0.7) * h, r = 6 + smFr(i * 0.91) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(140,95,40,0.22)'); g.addColorStop(1, 'rgba(140,95,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); e.addColorStop(0, 'rgba(90,60,20,0)'); e.addColorStop(1, 'rgba(90,60,20,0.38)'); c.fillStyle = e; c.fillRect(0, 0, w, h);
};
const smLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22, col = '#6e6352', hgt = 6) => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.07, hgt); } };
// ---- materials
const smGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const smBoards = (key: string, base: string, vertical = false, w = 0.18) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), 'sm-boards-' + key, { bump: 0.02, color: `
  vec2 q = ${vertical ? 'vec2(p3World.x + p3World.z, p3World.y)' : 'vec2(p3World.y, p3World.x + p3World.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 6.0)) * 0.5 + p3N(vec2(q.x * 80.0, q.y * 3.0)) * 0.5; float peel = smoothstep(0.62, 0.75, p3F(q * 1.3 + id));
  vec3 c = vec3(${base}) * (0.7 + 0.35 * p3H1(vec2(id, 1.0))) * (0.8 + 0.3 * grain); c = mix(c, vec3(0.32, 0.24, 0.17), peel * 0.7); c *= 1.0 - 0.6 * seam;
  diffuseColor.rgb = c; p3Ht = grain * 0.4 - seam + peel * 0.3;` });
const smWood = (key: string, base: string, sc = 6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), 'sm-wood-' + key, { bump: 0.006, roughness: 'roughnessFactor = mix(0.25, 0.6, p3Rough);', color: `
  vec2 p = p3World.xz + p3World.zy * 0.4 + p3World.xy * 0.2; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.4) * ${sc.toFixed(1)});
  vec3 c = vec3(${base}) * (0.7 + 0.35 * smoothstep(0.15, 0.85, rings)) * (0.9 + 0.15 * p3N(p * 30.0)); p3Rough = p3N(p * 4.0); diffuseColor.rgb = c; p3Ht = rings * 0.3;` });
const smPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 }), 'sm-plaster-' + key, { bump: 0.02, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.8), f = p3N(p * 22.0); float stain = smoothstep(0.55, 0.8, p3F(p * vec2(1.6, 0.4) + 4.0)) * smoothstep(3.5, 0.5, p3World.y - ${'0.0'});
  vec3 c = vec3(${base}) * (0.75 + 0.35 * n) * (0.9 + 0.15 * f); c *= 1.0 - 0.35 * stain; diffuseColor.rgb = c; p3Ht = n * 0.6 + f * 0.4;` });
const smBrass = () => SM.brass = SM.brass || new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: 0.22, metalness: 1.0 });
const smLeather = (c = '#3b2416') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'sm-leather-' + c, { bump: 0.01, color: `
  vec3 mw = mod(p3World, 8.0); float n = p3N(mw.xy * 60.0 + mw.zy * 40.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.3 * n); p3Ht = n;` });
const smCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), 'sm-cloth-' + key, { bump: 0.004, color: `
  vec3 q = mod(p3World, 8.0) * 34.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; float fold = p3N(vec2(p3World.x * 3.0 + p3World.z * 3.0, p3World.y * 1.2)); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.12 * w + 0.18 * fold); p3Ht = w * 0.3 + fold;` });
const smSheetM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
const smSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), smSheetM(tex)); m.castShadow = true; m.receiveShadow = true; return m; };
// ---- light sprites
const smSprite = (tex: THREE.Texture, w: number, h: number, additive = true, depth = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(w, h, 1); return s; };
const smSoftT: Record<string, THREE.Texture> = {};
const smSoft = (rgb: string, core = 1) => smSoftT[rgb + core] = smSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const smHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = smSprite(smSoft(rgb, core), size, size); s.position.set(...p); return s; };
const smOp = (s: THREE.Sprite, op: number) => { s.visible = op > 0.01; (s.material as THREE.SpriteMaterial).opacity = op; };
const smBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// fog banks: big soft gray sprites drifting (normal blending, low opacity)
const smFogT = () => SM.fogT = SM.fogT || p3Paint(256, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 30 + smFr(i * 0.618) * 196, y = 40 + smFr(i * 0.382) * 50, r = 30 + smFr(i * 0.77) * 40;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,135,160,0.16)'); g.addColorStop(1, 'rgba(120,135,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });
// ---- people: jointed figures. pose({ walk, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean })
type SmPose = { walk?: number; run?: number; sit?: number; recline?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number };
const smPerson = (o: { coat: string; pants?: string; skin?: string; hat?: 'fedora' | 'boater' | 'cap' | 'cloche' | 'none'; hatC?: string; woman?: boolean; dress?: string; long?: boolean; s?: number; dark?: boolean; hairC?: string }) => {
  const black = p3Std('#050507', 0.7), skin = o.dark ? black : p3Std(o.skin || '#c99a74', 0.55), coat = o.dark ? black : smCloth(o.coat), pants = o.dark ? black : smCloth(o.pants || '#1d1d22'), shoe = o.dark ? black : p3Std('#120c08', 0.3, 0.2);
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
  if (o.woman) body.add(p3Mesh(new THREE.CylinderGeometry(0.19, o.long ? 0.36 : 0.3, o.long ? 0.86 : 0.6, 22, 1), smCloth(o.dress || o.coat, 'dress' + (o.dress || o.coat)), { p: [0, o.long ? 0.5 : 0.62, 0], s: [1, 1, 0.8] }));
  else if (o.long) body.add(p3Mesh(new THREE.CylinderGeometry(0.21, 0.3, 0.72, 20, 1, true), coat, { p: [0, 0.6, 0], s: [1, 1, 0.75] }));
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.16; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.12, 22, 18), skin, { s: [0.88, 1.08, 0.95] }));
  if (!o.dark) { const hairC = o.hairC || (o.woman ? '#2a1a10' : '#18110c'), hair = p3Std(hairC, 0.85);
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
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, legR: R, legL: L, pose(p: SmPose = {}) {
    const t = p.t || 0, walk = p.walk || 0, run = p.run || 0, f = run ? 9 : 6.2, ph = t * f, a = Math.sin(ph) * (0.45 * walk + 0.7 * run);
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * (0.7 * walk + run); R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * (0.7 * walk + run);
    body.position.y = (walk + run) * 0.03 * Math.abs(Math.sin(ph)); body.rotation.x = (p.lean || 0) + 0.18 * run;
    const rc = p.recline || 0; if (rc) { L.hip.rotation.x = -1.5 * rc; R.hip.rotation.x = -1.45 * rc; L.knee.rotation.x = R.knee.rotation.x = 0.1 * rc; body.position.y = -0.8 * rc; body.rotation.x = -0.12 * rc; }
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    const ar = p.aR || [0, 0, 0], al = p.aL || [0, 0, 0];
    AR.sh.rotation.set(-a * 0.8 - ar[0], 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - (walk + run) * 0.25, 0, 0);
    AL.sh.rotation.set(a * 0.8 - al[0], 0, -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - (walk + run) * 0.25, 0, 0);
    const hd = p.head || [0, 0]; neck.rotation.set(hd[0], hd[1], 0);
  } });
};
const smLamp = (shade = '#1f5a3a') => p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), smBrass(), {}), p3Rod([0, 0, 0], [0, 0.42, 0], 0.012, smBrass()),
  p3Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: shade, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), { p: [0, 0.44, 0] }), p3Mesh(p3Ball(0.04, 10, 8), smGlow('#ffe2a8', 6), { p: [0, 0.4, 0] }));
const smTypewriter = () => { const m = p3Std('#15171a', 0.3, 0.5); const g = p3Group(p3Mesh(p3Box(0.5, 0.13, 0.38), m, { p: [0, 0.065, 0] }), p3Mesh(p3Box(0.5, 0.1, 0.18), m, { p: [0, 0.18, -0.12], r: [0.5, 0, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 18), p3Std('#0a0a0a', 0.5), { p: [0, 0.27, -0.16], r: [0, 0, Math.PI / 2] }));
  const keys = p3Swarm(30, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), p3Std('#e8e2d0', 0.4)); for (let i = 0; i < 30; i++) keys.put(i, -0.2 + (i % 10) * 0.045, 0.15, 0.04 + Math.floor(i / 10) * 0.05, 1); keys.done(); g.add(keys);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { keys }); };
const smLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };

// ---- extra materials
const smAsphalt = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.1 }), 'sm-asphalt', { bump: 0.02,
  roughness: 'roughnessFactor = mix(0.85, 0.06, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3N(p * 9.0) * 0.6 + p3N(p * 40.0) * 0.4; float crack = smoothstep(0.02, 0.0, abs(p3F(p * 0.7) - 0.5));
  vec3 c = vec3(0.07, 0.07, 0.075) * (0.75 + 0.5 * n); float line = step(abs(p.x - 0.0), 0.06) * step(0.5, fract(p.y * 0.25)); c = mix(c, vec3(0.6, 0.55, 0.4), line * 0.7);
  p3Rough = smoothstep(0.45, 0.62, p3F(p * 0.3 + 7.0)); c *= mix(1.0, 0.5, p3Rough); c = mix(c, vec3(0.02), crack * 0.5); diffuseColor.rgb = c; p3Ht = n - crack;` });
const smTiles = (key: string, a: string, b: string, sz = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), 'sm-tiles-' + key, { bump: 0.01, color: `
  vec2 p = p3World.xz / ${sz.toFixed(2)}; vec2 f = fract(p), id = floor(p); float chk = mod(id.x + id.y, 2.0); float g = smoothstep(0.0, 0.04, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  vec3 c = mix(vec3(${a}), vec3(${b}), chk) * (0.85 + 0.2 * p3N(p3World.xz * 12.0)) * mix(0.4, 1.0, g); diffuseColor.rgb = c; p3Ht = g;` });
const smDirt = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'sm-dirt', { bump: 0.05, color: `
  vec2 p = p3World.xz; float n = p3F(p * 0.5), g = p3N(p * 18.0); float weed = smoothstep(0.5, 0.75, p3F(p * 1.3 + 2.0));
  vec3 c = mix(vec3(0.36, 0.31, 0.24), vec3(0.3, 0.32, 0.2), weed) * (0.7 + 0.4 * n) * (0.85 + 0.25 * g); diffuseColor.rgb = c; p3Ht = n + g * 0.5 + weed;` });
const smCork = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'sm-cork', { bump: 0.01, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3N(p * 70.0) * 0.6 + p3N(p * 9.0) * 0.4; diffuseColor.rgb = vec3(0.55, 0.38, 0.22) * (0.7 + 0.45 * n); p3Ht = n;` });
const smPaint = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.55 });
const smChrome = () => SM.chrome = SM.chrome || p3Std('#d9dde3', 0.15, 1);

// ---- 1940s sedan: side profile extruded, cabin windows band, wheels, lights. Length along x (front = +x)
const smCar = (col: string, police = false) => { const body = smPaint(col), glass = new THREE.MeshStandardMaterial({ color: '#0a0d12', roughness: 0.05, metalness: 0.8 }), tire = p3Std('#0b0b0b', 0.8);
  const prof = [[-2.35, 0.38], [2.35, 0.38], [2.45, 0.62], [2.3, 0.86], [1.4, 0.95], [0.75, 1.0], [0.35, 1.5], [-0.95, 1.56], [-1.55, 1.05], [-2.35, 0.92]];
  const g3 = p3Extruded(prof, 1.76); g3.translate(0, 0, -0.88);
  const g = p3Group(p3Mesh(g3, body), p3Mesh(p3Box(1.3, 0.4, 1.78), glass, { p: [-0.32, 1.22, 0] }), p3Mesh(p3Box(0.08, 0.42, 1.6), glass, { p: [0.5, 1.22, 0], r: [0, 0, -0.6] }));
  for (const [x, z] of [[1.5, 0.82], [1.5, -0.82], [-1.55, 0.82], [-1.55, -0.82]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 22), tire, { p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.25, 16), smChrome(), { p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[1.55, 0.85], [1.55, -0.85], [-1.6, 0.85], [-1.6, -0.85]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.2, 20, 1, false, 0, Math.PI), body, { p: [x, 0.42, z], r: [Math.PI / 2, 0, Math.PI / 2] }));
  g.add(p3Mesh(p3Box(0.1, 0.14, 1.9), smChrome(), { p: [2.47, 0.45, 0] }), p3Mesh(p3Box(0.1, 0.14, 1.9), smChrome(), { p: [-2.4, 0.45, 0] }), p3Mesh(p3Box(0.06, 0.3, 0.9), smChrome(), { p: [2.44, 0.66, 0] }));
  const head = [0.62, -0.62].map((z) => p3Mesh(p3Ball(0.11, 12, 10), smGlow('#fff2cc', 4), { p: [2.38, 0.74, z] })); g.add(...head);
  g.add(...[0.7, -0.7].map((z) => p3Mesh(p3Ball(0.07, 10, 8), smGlow('#ff2a1a', 3), { p: [-2.38, 0.8, z] })));
  if (police) { g.add(p3Mesh(p3Box(1.3, 0.5, 1.79), p3Std('#e8e6e0', 0.4, 0.2), { p: [0.2, 0.68, 0] }), p3Mesh(p3Ball(0.12, 12, 10), smGlow('#ff2010', 5), { p: [0.2, 1.62, 0] })); }
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };

// ---- documents and textures
const SM_MONO = "'DejaVu Sans Mono', monospace";
// a fingerprint: concentric distorted ridges (whorl/loop), optionally blurred
// fingerprint card: 10 boxes (5 x 2) with prints, a header
// the case folder cover (manila) and its inner page (live: 'victim|killer|stamp')
// newspapers of 1947 (illustrative, invented masthead)
const smPaperTex = (head: string[], date: string, seed: number, photo = true) => smTex(800, 1100, (c) => { smAged(c, 800, 1100, '#e0d8c4', seed);
  smTxt(c, 'THE EVENING CHRONICLE', 400, 66, 58, '#141210', 900, 'center', SM_SERIF); c.fillStyle = '#141210'; c.fillRect(30, 104, 740, 4); c.fillRect(30, 142, 740, 2);
  smTxt(c, date, 400, 124, 22, '#2a2520', 700, 'center', SM_SERIF); head.forEach((h, i) => smTxt(c, h, 400, 210 + i * 86, h.length > 14 ? 64 : 80, '#0e0c0a', 900, 'center', SM_SERIF));
  const y0 = 220 + head.length * 86; if (photo) { c.fillStyle = '#2f2b26'; c.fillRect(50, y0, 320, 380); c.fillStyle = '#4a453d'; c.beginPath(); c.ellipse(210, y0 + 160, 70, 90, 0, 0, Math.PI * 2); c.fill(); c.fillRect(120, y0 + 250, 180, 130); }
  for (let col = 0; col < (photo ? 1 : 2); col++) smLines(c, photo ? 400 : 50 + col * 370, y0, 340, 18, 21, '#5e5546', 6);
  for (let col = 0; col < 3; col++) smLines(c, 50 + col * 240, y0 + 420, 220, 10, 21, '#5e5546', 6); });
// index cards (archive): title, sub lines, year
// the anonymous envelope: no sender, smudged address; and a generic letter (illustrative blocks, no invented words)
const smSign = (txt: string, col: string, w: number, h: number, size: number, font = SM_FONT) => smTex(w, h, (c) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.shadowColor = col; c.shadowBlur = 18; smTxt(c, txt, w / 2, h / 2 + 4, size, col, 900, 'center', font); c.shadowBlur = 0; smTxt(c, txt, w / 2, h / 2 + 4, size, '#fff6e8', 900, 'center', font); });
const smNeon = (txt: string, col: string, w: number, h: number, size: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 200, h / 200), new THREE.MeshBasicMaterial({ map: smSign(txt, col, w, h, size), transparent: true, toneMapped: false, depthWrite: false })); return m; };
// a wall clock with a live face 'HH:MM'
const smWallClock = (r = 0.32) => { const face = smLive(256, 256, (c, k) => { const [h, m] = k.split(':').map(Number); c.fillStyle = '#efe9da'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L = i % 5 ? 8 : 18; c.lineWidth = i % 5 ? 2 : 5; c.beginPath(); c.moveTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.lineTo(128 + Math.sin(a) * (110 - L), 128 - Math.cos(a) * (110 - L)); c.stroke(); }
    const hand = (a: number, L: number, wd: number, col = '#111') => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); c.stroke(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 60, 9); hand(m / 60 * Math.PI * 2, 92, 5); c.fillStyle = '#111'; c.beginPath(); c.arc(128, 128, 8, 0, Math.PI * 2); c.fill(); });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.07, 40), p3Std('#1c1c1c', 0.3, 0.6), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 }), { p: [0, 0, 0.04] }));
  return Object.assign(g, { set(time: string) { face.paint(time); } }); };
const smPhone = () => { const m = p3Std('#0b0b0c', 0.2, 0.3); const g = p3Group(p3Mesh(p3Box(0.2, 0.09, 0.24), m, { p: [0, 0.045, 0] }), p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), p3Std('#e8e2d0', 0.4), { p: [0, 0.1, 0.06], r: [0.3, 0, 0] }),
  p3Mesh(p3Box(0.26, 0.05, 0.06), m, { p: [0, 0.14, -0.04] }), p3Mesh(p3Ball(0.04, 10, 8), m, { p: [-0.12, 0.13, -0.04] }), p3Mesh(p3Ball(0.04, 10, 8), m, { p: [0.12, 0.13, -0.04] })); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const smMagnifier = () => p3Group(p3Mesh(new THREE.TorusGeometry(0.1, 0.012, 10, 32), p3Std('#2a2a2a', 0.3, 0.8), {}), p3Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ color: '#cfe4ff', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.18 }), {}),
  p3Rod([0, -0.1, 0], [0, -0.28, 0], 0.016, smWood('mag', '0.3, 0.14, 0.06')));

// ---- materials of the beach
const smSand = () => SM.sandM = SM.sandM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'sm-sand', { bump: 0.03, roughness: 'roughnessFactor = mix(0.95, 0.25, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3N(p * 6.0) * 0.5 + p3N(p * 40.0) * 0.5, rip = p3N(vec2(p.x * 0.5, p.y * 5.0)); float wet = smoothstep(-6.0, -11.5, p3World.z);
  vec3 c = mix(vec3(0.78, 0.68, 0.52), vec3(0.42, 0.36, 0.28), wet) * (0.85 + 0.2 * n); p3Rough = wet; diffuseColor.rgb = c; p3Ht = n * 0.4 + rip * 0.6;` });
const smStone = () => SM.stoneM = SM.stoneM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'sm-stone', { bump: 0.05, color: `
  vec2 q = vec2(p3World.x + p3World.z, p3World.y) * vec2(1.4, 2.6); q.x += step(1.0, mod(floor(q.y), 2.0)) * 0.5; vec2 f = fract(q), id = floor(q);
  float mortar = 1.0 - smoothstep(0.0, 0.06, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y))); float n = p3F(p3World.xy * 3.0 + id);
  vec3 c = vec3(0.6, 0.55, 0.47) * (0.7 + 0.35 * p3H1(id)) * (0.8 + 0.3 * n); c = mix(c, vec3(0.3, 0.28, 0.25), mortar); diffuseColor.rgb = c; p3Ht = n - mortar;` });
// the sea: waves that roll in (uT), foam at the shore line z = -12
const smSea = () => { const U = { uT: { value: 0 } }; const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.4 }), 'sm-sea', { uniforms: U, glow: true, bump: 0.04, color: `
  vec2 p = p3World.xz; float w = sin(p.y * 1.3 + uT * 1.6 + p3N(p * 0.3) * 4.0) * 0.5 + 0.5; float n = p3N(p * 3.0 + vec2(uT * 0.3, 0.0));
  float shore = -12.0 + 0.6 * sin(uT * 0.9) + 0.3 * sin(p.x * 0.3 + uT); float foam = smoothstep(1.2, 0.0, abs(p.y - shore)) * (0.6 + 0.4 * n) + smoothstep(0.92, 1.0, w) * 0.35 * smoothstep(-40.0, -14.0, p.y);
  vec3 c = mix(vec3(0.05, 0.16, 0.22), vec3(0.12, 0.3, 0.36), w * 0.6 + n * 0.3); c = mix(c, vec3(0.85, 0.9, 0.92), clamp(foam, 0.0, 1.0)); diffuseColor.rgb = c; p3Ht = w * 0.5 + n * 0.5; p3Glow = vec3(0.6, 0.7, 0.75) * foam * 0.12;` });
  return Object.assign(m, { U }); };

// ---- objects
// a brown leather suitcase: lid on a hinge (0..1), clothes inside with cut-out labels
const smLabelCut = () => SM.cutT = SM.cutT || smTex(128, 96, (c) => { c.fillStyle = '#e8e2d4'; c.fillRect(0, 0, 128, 96); c.strokeStyle = '#7a1818'; c.setLineDash([8, 5]); c.lineWidth = 5; c.strokeRect(10, 10, 108, 76);
  c.setLineDash([]); c.fillStyle = '#2a2622'; for (let i = 0; i < 14; i++) c.fillRect(14 + i * 7.5, 12 + (i % 2) * 3, 3, 6); for (let i = 0; i < 14; i++) c.fillRect(14 + i * 7.5, 78 - (i % 2) * 3, 3, 6); });
const smCase = () => { const lea = p3Std('#5a3420', 0.6), g = new THREE.Group(), W = 0.7, D = 0.42, H = 0.2;
  g.add(p3Mesh(p3Box(W, 0.02, D), lea, { p: [0, 0.01, 0] }), p3Mesh(p3Box(W, H, 0.02), lea, { p: [0, H / 2, D / 2] }), p3Mesh(p3Box(W, H, 0.02), lea, { p: [0, H / 2, -D / 2] }), p3Mesh(p3Box(0.02, H, D), lea, { p: [W / 2, H / 2, 0] }), p3Mesh(p3Box(0.02, H, D), lea, { p: [-W / 2, H / 2, 0] }));
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); g.add(lid); lid.add(p3Mesh(p3Box(W, 0.02, D), lea, { p: [0, 0.01, D / 2] }), p3Mesh(p3Box(W, 0.06, 0.02), lea, { p: [0, -0.02, D] }), p3Mesh(p3Box(0.12, 0.03, 0.05), smBrass(), { p: [0.2, -0.01, D + 0.01] }), p3Mesh(p3Box(0.12, 0.03, 0.05), smBrass(), { p: [-0.2, -0.01, D + 0.01] }));
  lid.add(p3Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), lea, { p: [0, 0.02, D + 0.04], r: [Math.PI / 2, 0, 0] }));
  const clothes = ['#e8e4da', '#3a4a6a', '#6a5a48', '#d8d0c0'].map((c, i) => { const m = p3Mesh(p3Box(0.3, 0.05, 0.3), smCloth(c), { p: [-0.17 + (i % 2) * 0.34, 0.05 + Math.floor(i / 2) * 0.055, 0] }); g.add(m); return m; });
  SM.cuts = clothes.map((m, i) => { const l = p3Mesh(new THREE.PlaneGeometry(0.08, 0.06), new THREE.MeshStandardMaterial({ map: smLabelCut(), roughness: 0.9 }), { p: [m.position.x - 0.06 + (i % 2) * 0.1, m.position.y + 0.027, 0.06 - (i % 3) * 0.04], r: [-Math.PI / 2, 0, 0.2 * i] }); g.add(l); return l; });
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return Object.assign(g, { lid, set(open: number) { lid.rotation.x = -1.9 * p3Smooth(p3Clamp(open)); } }); };
// the printed scrap: rolled (0) to flat (1)
const smScrapTex = () => smTex(900, 260, (c) => { smAged(c, 900, 260, '#efe6cc', 7); c.fillStyle = 'rgba(60,40,20,0.25)'; for (let i = 0; i < 40; i++) c.fillRect(i * 22 + 4, 0, 2, 260);
  smTxt(c, 'Tamám Shud', 450, 140, 130, '#16120e', 700, 'center', "'DejaVu Serif', Georgia, serif"); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= 900; x += 30) c.lineTo(x, (x / 30) % 2 ? 10 : 0); c.lineTo(900, 0); c.fill(); });
const smScrap = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.052, 24, 1), new THREE.MeshStandardMaterial({ map: smScrapTex(), roughness: 0.85, side: THREE.DoubleSide, transparent: true }));
  const base = (m.geometry.attributes.position as THREE.BufferAttribute).array.slice() as Float32Array; m.castShadow = true;
  return Object.assign(m, { set(k: number) { const pa = m.geometry.attributes.position as THREE.BufferAttribute, R = 0.008; for (let i = 0; i < pa.count; i++) { const x0 = base[i * 3], y0 = base[i * 3 + 1], s = (x0 + 0.09);
      const flatLen = 0.18 * k, a = Math.max(0, s - flatLen) / R; const x = s <= flatLen ? s : flatLen + R * Math.sin(a), z = s <= flatLen ? 0 : R * (1 - Math.cos(a)); pa.setXYZ(i, x - 0.09, y0, z); } pa.needsUpdate = true; m.geometry.computeVertexNormals(); } }); };
// the book: green cloth cover with gold title; opens (0..1); back cover shows pencil lines; last page torn
const smCodeTex = () => smTex(600, 840, (c) => { smAged(c, 600, 840, '#e6dcc4', 51); const L = 'MRGOABABDMTBIMPANETPMLIABOAIAQCITTMTSAMSTGAB';
  for (let r = 0; r < 5; r++) { let x = 70; for (let k = 0; k < 9; k++) { const ch = L[(r * 9 + k * 7) % L.length]; c.save(); c.translate(x, 250 + r * 70); c.rotate((smFr(r * 3.1 + k) - 0.5) * 0.15); smTxt(c, ch, 0, 0, 52, 'rgba(50,50,60,0.78)', 400, 'center', "'DejaVu Sans', Arial"); c.restore(); x += 52; } }
  c.save(); c.filter = 'blur(5px)'; smTxt(c, '■■ ■■■■', 300, 680, 60, 'rgba(50,50,60,0.6)', 400); c.restore(); smTxt(c, 'RECREACIÓN ILUSTRATIVA', 300, 800, 24, 'rgba(90,70,50,0.7)', 700, 'center', "'DejaVu Sans Mono', monospace");
  c.strokeStyle = 'rgba(180,30,30,0.85)'; c.lineWidth = 5; c.strokeRect(40, 200, 520, 360); });
const smBook = () => { const cl = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), 'sm-bookcloth', { bump: 0.005, color: `float n = p3N(p3World.xz * 300.0); diffuseColor.rgb = vec3(0.12, 0.26, 0.18) * (0.85 + 0.2 * n); p3Ht = n;` });
  const W = 0.13, D = 0.19, g = new THREE.Group(); const back = p3Mesh(p3Box(W, 0.006, D), cl, { p: [W / 2, 0.003, 0] }); g.add(back);
  const codeM = new THREE.MeshStandardMaterial({ map: smCodeTex(), roughness: 0.9 }); g.add(p3Mesh(new THREE.PlaneGeometry(W * 0.98, D * 0.98), codeM, { p: [W / 2, -0.0005, 0], r: [Math.PI / 2, 0, 0] }));
  g.add(p3Mesh(p3Box(W * 0.96, 0.018, D * 0.96), p3Std('#efe6d0', 0.9), { p: [W / 2, 0.015, 0] }));
  const cover = new THREE.Group(); g.add(cover); cover.position.y = 0.024; cover.add(p3Mesh(p3Box(W, 0.006, D), cl, { p: [W / 2, 0.003, 0] }), p3Mesh(new THREE.PlaneGeometry(W * 0.8, D * 0.5), new THREE.MeshStandardMaterial({ map: smTex(260, 300, (c) => { c.clearRect(0, 0, 260, 300); c.strokeStyle = '#c9a04a'; c.lineWidth = 6; c.strokeRect(10, 10, 240, 280); smTxt(c, 'RUBÁIYÁT', 130, 110, 44, '#d8b060', 900, 'center', SM_SERIF); smTxt(c, 'OMAR', 130, 180, 32, '#d8b060', 700, 'center', SM_SERIF); smTxt(c, 'KHAYYÁM', 130, 225, 32, '#d8b060', 700, 'center', SM_SERIF); }), transparent: true, roughness: 0.4, metalness: 0.5 }), { p: [W / 2, 0.0065, 0], r: [-Math.PI / 2, 0, 0] }));
  // the torn page: a page with a jagged gap near its bottom
  const torn = p3Mesh(new THREE.PlaneGeometry(W * 0.95, D * 0.95), new THREE.MeshStandardMaterial({ map: smTex(260, 380, (c) => { smAged(c, 260, 380, '#efe6d0', 9); smLines(c, 30, 40, 200, 6, 22, '#8a7e6a', 4); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(0, 380); for (let x = 0; x <= 260; x += 13) c.lineTo(x, 230 + ((x / 13) % 2 ? 14 : -6) + Math.sin(x) * 8); c.lineTo(260, 380); c.fill(); }), transparent: true, side: THREE.DoubleSide, roughness: 0.9 }), { p: [W / 2, 0.0245, 0], r: [-Math.PI / 2, 0, 0] });
  g.add(torn); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { cover, torn, set(open: number) { cover.rotation.z = Math.PI * 0.97 * p3Smooth(p3Clamp(open)); torn.visible = open > 0.3; } }); };
// trousers laid flat on the desk with the small fob pocket (glow k)
const smTrousers = () => { const cl = smCloth('#5a5248', 'trous'), g = new THREE.Group(); g.add(p3Mesh(p3Box(0.42, 0.03, 0.2), cl, { p: [0, 0.015, -0.42] }));
  for (const s of [-1, 1]) g.add(p3Mesh(p3Box(0.19, 0.028, 0.9), cl, { p: [s * 0.11, 0.014, 0.12], r: [0, s * 0.06, 0] }));
  const pk = p3Mesh(new THREE.PlaneGeometry(0.07, 0.06), new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0, depthWrite: false }), { p: [0.13, 0.032, -0.36], r: [-Math.PI / 2, 0, 0] }); g.add(pk);
  g.add(p3Mesh(p3Box(0.07, 0.004, 0.005), p3Std('#2a2620', 0.7), { p: [0.13, 0.032, -0.39] })); g.traverse((c: any) => { if (c.isMesh) c.receiveShadow = true; });
  return Object.assign(g, { pk, set(k: number) { (pk.material as THREE.MeshBasicMaterial).opacity = 0.55 * k; } }); };
// DNA double helix (two strands of beads + rungs), rotating
const smHelix = () => { const g = new THREE.Group(), N = 60; const a = p3Swarm(N * 2, p3Ball(0.035, 10, 8), smGlow('#5ad7ff', 2.2)), r = p3Swarm(N, new THREE.CylinderGeometry(0.008, 0.008, 1, 6), smGlow('#a0f0ff', 1.2)); g.add(a, r);
  return Object.assign(g, { set(t: number, k = 1) { for (let i = 0; i < N; i++) { const y = (i / N - 0.5) * 1.8, th = i * 0.32 + t * 1.2, R = 0.22, show = i / N <= k;
      const x1 = Math.cos(th) * R, z1 = Math.sin(th) * R, x2 = -x1, z2 = -z1; if (!show) { a.hide(i * 2); a.hide(i * 2 + 1); r.hide(i); continue; }
      a.put(i * 2, x1, y, z1, 1); a.put(i * 2 + 1, x2, y, z2, 1); r.put(i, 0, y, 0, 1, R * 2, 1, 0, -th, Math.PI / 2); } a.done(); r.done(); } }); };
// cards on the board
const smCardTex = (title: string, sub: string, seed: number, col = '#1a1410') => smTex(420, 300, (c) => { smAged(c, 420, 300, '#efe6d0', seed); c.strokeStyle = '#3a2c1e'; c.lineWidth = 4; c.strokeRect(12, 12, 396, 276);
  smTxt(c, title, 210, 120, title.length > 10 ? 44 : 56, col, 900, 'center', SM_SERIF); smTxt(c, sub, 210, 210, 28, '#5a4a35', 700, 'center', "'DejaVu Sans Mono', monospace"); });

// ---- the set
const SM_ST: Vec3 = [80, 0, 0], SM_OF: Vec3 = [160, 0, 0], SM_LB: Vec3 = [240, 0, 0];
const smSt = (x: number, y: number, z: number): Vec3 => [SM_ST[0] + x, y, z];
const smOf = (x: number, y: number, z: number): Vec3 => [SM_OF[0] + x, y, z];
const smLb = (x: number, y: number, z: number): Vec3 => [SM_LB[0] + x, y, z];
const SM_MAN: Vec3 = [0, 0, 3.45];
const smInit = (w: World) => {
  if (SM.st) return SM.st;
  const st = SM.st = p3Stage(w, { finish: { sat: 1.05, curve: 0.55, vignette: 0.95, grain: 0.04 }, far: 1500 }), scene = st.scene;
  scene.background = null; scene.environmentIntensity = 0.25; scene.fog = new THREE.FogExp2('#8a8a98', 0.012); w.renderer.toneMappingExposure = 1.1;
  SM.hemi = new THREE.HemisphereLight('#c8c8d8', '#3a3026', 0.8); scene.add(SM.hemi);
  const sun = SM.sun = new THREE.DirectionalLight('#ffc8a0', 1.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
  SM.key = new THREE.SpotLight('#ffd9a0', 0, 30, 0.55, 0.5, 1.3); SM.key.castShadow = true; SM.key.shadow.mapSize.set(1024, 1024); SM.key.shadow.bias = -0.0004; scene.add(SM.key, SM.key.target);
  SM.skyU = { uTop: { value: new THREE.Color('#3a4a6a') }, uHor: { value: new THREE.Color('#f0b090') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({ uniforms: SM.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP; void main(){ float h = clamp(vP.y * 2.5, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.55)), 1.0); }' }));
  dome.renderOrder = -10; scene.add(dome);
  SM.sunDisk = smSprite(smSoft('255,200,150', 1), 120, 120); SM.sunDisk.position.set(120, 40, -900); (SM.sunDisk.material as THREE.SpriteMaterial).fog = false; scene.add(SM.sunDisk);
  // ===== BEACH: sand, sea toward -z, the stone sea wall along x at z 4 with steps, the esplanade above with lamps, houses and a parked car
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(200, 40), smSand()); sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, -4); sand.receiveShadow = true; scene.add(sand);
  SM.seaM = smSea(); const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700), SM.seaM); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.08, -360); scene.add(sea);
  const wall = p3Mesh(p3Box(160, 2.6, 1.0), smStone(), { p: [0, 1.3, 4.5] }); wall.castShadow = wall.receiveShadow = true; scene.add(wall);
  for (let i = 0; i < 9; i++) { const s = p3Mesh(p3Box(2.2, 0.29 * (i + 1), 0.32), smStone(), { p: [8, 0.145 * (i + 1), 3.85 - i * 0.32 + 2.9 - 2.9] }); s.position.z = 1.3 + i * 0.32; s.castShadow = s.receiveShadow = true; scene.add(s); }
  const esp = new THREE.Mesh(new THREE.PlaneGeometry(160, 30), smAsphalt()); esp.rotation.x = -Math.PI / 2; esp.position.set(0, 2.6, 20); esp.receiveShadow = true; scene.add(esp);
  scene.add(p3Mesh(p3Box(160, 0.5, 0.25), smStone(), { p: [0, 2.85, 4.1] }));
  SM.lamps = []; for (let i = 0; i < 6; i++) { const x = -25 + i * 10; const post = p3Group(p3Mesh(new THREE.CylinderGeometry(0.07, 0.12, 4.4, 10), p3Std('#22262a', 0.4, 0.7), { p: [0, 2.2, 0] }), p3Mesh(p3Ball(0.2, 12, 8), smGlow('#ffe0a8', 4), { p: [0, 4.5, 0] }));
    post.position.set(x, 2.6, 5.6); scene.add(post); const h = smHalo('255,210,150', [x, 7.1, 5.6], 3, 0.7); scene.add(h); SM.lamps.push(h); }
  const hm = ['0.82, 0.78, 0.7', '0.74, 0.7, 0.62', '0.86, 0.8, 0.7'].map((c, i) => smPlaster('house' + i, c)); SM.windows = [];
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10, hh = 4 + (i % 3); const b = p3Mesh(p3Box(7.5, hh, 7), hm[i % 3], { p: [x, 2.6 + hh / 2, 22] }); b.castShadow = true; scene.add(b);
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.01, 5.6, 2.4, 4, 1), p3Std('#7a3a2a', 0.8), { p: [x, 2.6 + hh + 1.2, 22], r: [0, Math.PI / 4, 0], s: [1, 1, 0.9] }));
    for (const dx of [-2, 2]) { const wn = p3Mesh(new THREE.PlaneGeometry(1.2, 1.4), smGlow('#ffcf8a', 0.2), { p: [x + dx, 4.4, 18.48], r: [0, Math.PI, 0] }); scene.add(wn); SM.windows.push(wn); } }
  SM.car = smCar('#4a4c58'); SM.car.position.set(-6, 2.6, 9); SM.car.rotation.y = 0; scene.add(SM.car);
  SM.fogs = Array.from({ length: 10 }, () => { const s = smSprite(smFogT(), 18, 6, false, true); (s.material as THREE.SpriteMaterial).fog = false; scene.add(s); return s; });
  // ===== people
  SM.man = smPerson({ coat: '#6a5e50', pants: '#5a5248', skin: '#d8b090', hairC: '#a07850' }); scene.add(SM.man);
  SM.walkers = [smPerson({ coat: '#2e3440', hat: 'fedora', hatC: '#2a2a2e' }), smPerson({ coat: '#6a3a3a', woman: true, dress: '#4a3a5a', skin: '#e2bfa0' })]; SM.walkers.forEach((p: any) => scene.add(p));
  SM.cops = [0, 1].map(() => { const p = smPerson({ coat: '#1b2433', pants: '#1b2433', hat: 'cap', hatC: '#141a24' }); scene.add(p); return p; });
  SM.det = smPerson({ coat: '#8a7a5a', pants: '#3a3530', hat: 'fedora', hatC: '#3a3026', long: true }); scene.add(SM.det);
  SM.clerk = smPerson({ coat: '#3a3a3e', pants: '#2a2a2e', hat: 'cap', hatC: '#22252a', skin: '#c99a74' }); scene.add(SM.clerk);
  // ===== STATION cloakroom (x 80): tiled floor, a shelf wall of suitcases, the counter, hanging lamps, clock, sign
  const S = SM_ST; const sf = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), smTiles('stf', '0.3, 0.28, 0.25', '0.62, 0.58, 0.5', 0.5)); sf.rotation.x = -Math.PI / 2; sf.position.set(S[0], 0.005, 0); sf.receiveShadow = true; scene.add(sf);
  const sw = smPlaster('station', '0.5, 0.46, 0.36'); scene.add(p3Mesh(p3Box(20, 7, 0.3), sw, { p: [S[0], 3.5, -4.5] }), p3Mesh(p3Box(0.3, 7, 12), sw, { p: [S[0] - 7, 3.5, 1] }));
  for (let r = 0; r < 4; r++) scene.add(p3Mesh(p3Box(9, 0.05, 0.8), smWood('shelf', '0.3, 0.18, 0.09'), { p: [S[0], 0.5 + r * 0.8, -3.9] }));
  const bags = p3Swarm(48, p3Box(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), true); const bc = ['#5a3420', '#3a2a1a', '#6a4a2a', '#2a2a30', '#7a5a3a', '#4a3a2a'];
  for (let i = 0; i < 48; i++) { const r = Math.floor(i / 12), k = i % 12; bags.put(i, S[0] - 4.1 + k * 0.72 + smFr(i * 0.37) * 0.1, 0.53 + r * 0.8 + 0.16, -3.9, 0.6, 0.3 + smFr(i * 0.61) * 0.08, 0.4); bags.setColorAt(i, new THREE.Color(bc[i % 6])); }
  bags.done(); scene.add(bags);
  SM.counter = p3Group(p3Mesh(p3Box(5, 1.05, 0.8), smWood('counter', '0.34, 0.2, 0.1'), { p: [0, 0.525, 0] }), p3Mesh(p3Box(5.2, 0.06, 0.95), smWood('ctop', '0.28, 0.16, 0.08'), { p: [0, 1.08, 0] })); SM.counter.position.set(S[0], 0, -1.2); SM.counter.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(SM.counter);
  SM.case = smCase(); SM.case.position.set(S[0] + 0.3, 1.11, -1.15); scene.add(SM.case);
  for (const x of [-2, 1.5]) { scene.add(p3Rod([S[0] + x, 7, -1], [S[0] + x, 3.6, -1], 0.01, p3Std('#111', 0.5)), p3Mesh(new THREE.CylinderGeometry(0.1, 0.45, 0.3, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#2a4a3a', side: THREE.DoubleSide, roughness: 0.4 }), { p: [S[0] + x, 3.5, -1] }), p3Mesh(p3Ball(0.1, 10, 8), smGlow('#ffe2a8', 5), { p: [S[0] + x, 3.42, -1] })); }
  SM.stLights = [-2, 1.5].map((x) => { const l = new THREE.PointLight('#ffcf90', 10, 9, 1.5); l.position.set(S[0] + x, 3.3, -1); scene.add(l); return l; });
  scene.add(p3Mesh(new THREE.PlaneGeometry(4.6, 0.6), new THREE.MeshStandardMaterial({ map: smTex(1400, 180, (c) => { c.fillStyle = '#1c2a24'; c.fillRect(0, 0, 1400, 180); smTxt(c, 'CONSIGNA · ADELAIDE STATION', 700, 95, 80, '#e9dcae', 900, 'center', SM_SERIF); }), roughness: 0.5 }), { p: [S[0], 4.6, -4.33] }));
  SM.stClock = smWallClock(0.4); SM.stClock.position.set(S[0] + 3.4, 4.6, -4.33); scene.add(SM.stClock);
  // ===== POLICE office (x 160): desk with lamp, phone, magnifier, the trousers, the scrap, the book; the board on the back wall
  const O = SM_OF; const of = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), smBoards('ofl', '0.3, 0.2, 0.12', false, 0.16)); of.rotation.x = -Math.PI / 2; of.position.set(O[0], 0.005, 0); of.receiveShadow = true; scene.add(of);
  const ow = smPlaster('office', '0.46, 0.44, 0.38'); scene.add(p3Mesh(p3Box(16, 6, 0.25), ow, { p: [O[0], 3, -4] }), p3Mesh(p3Box(0.25, 6, 12), ow, { p: [O[0] - 6, 3, 2] }));
  scene.add(p3Mesh(p3Box(2.9, 3.5, 0.06), smCork(), { p: [O[0] + 0.6, 2.4, -3.84] }), p3Mesh(p3Box(3.1, 3.7, 0.04), smWood('bframe', '0.3, 0.16, 0.07'), { p: [O[0] + 0.6, 2.4, -3.87] }));
  const CARDS: [string, string, number, number][] = [['PLAYA', '1 DIC 1948', -0.2, 3.65], ['MALETA', 'ESTACIÓN', -0.25, 1.55], ['TAMÁM SHUD', 'EL FIN', 1.4, 3.6], ['CÓDIGO', '5 LÍNEAS', 1.45, 1.5], ['ENFERMERA', 'NO LO CONOCÍA', 0.6, 0.98]];
  SM.cardP = CARDS.map(([, , x, y]) => [O[0] + x, y, -3.78] as Vec3); SM.cards = CARDS.map(([a, b], i) => { const m = p3Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshStandardMaterial({ map: smCardTex(a, b, 70 + i), roughness: 0.85 }), { p: SM.cardP[i], r: [0, 0, (i % 2 ? 1 : -1) * 0.05] }); scene.add(m); return m; });
  SM.hub = [O[0] + 0.6, 2.55, -3.77] as Vec3; scene.add(p3Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshStandardMaterial({ map: smTex(310, 400, (c) => { smAged(c, 310, 400, '#ece2c8', 93); c.fillStyle = '#2a2622'; c.fillRect(25, 25, 260, 290); c.fillStyle = '#0d0c0b'; c.beginPath(); c.arc(155, 135, 58, 0, Math.PI * 2); c.fill(); c.fillRect(75, 200, 160, 115); smTxt(c, '?', 155, 140, 80, '#c9b48a', 900, 'center', SM_FONT); smTxt(c, 'DESCONOCIDO', 155, 355, 30, '#3a2c1e', 900, 'center', "'DejaVu Sans Mono', monospace"); }), roughness: 0.85 }), { p: SM.hub }));
  SM.hubName = p3Mesh(new THREE.PlaneGeometry(0.66, 0.2), new THREE.MeshStandardMaterial({ map: smTex(330, 100, (c) => { smAged(c, 330, 100, '#f4ecd6', 97); c.strokeStyle = '#2f7a4b'; c.lineWidth = 5; c.strokeRect(6, 6, 318, 88); smTxt(c, 'CARL WEBB', 165, 52, 44, '#1a1410', 900, 'center', SM_SERIF); }), roughness: 0.8 }), { p: [O[0] + 0.6, 2.05, -3.75] }); scene.add(SM.hubName);
  SM.strings = SM.cardP.map((p: Vec3) => { const m = p3Rod(SM.hub, p, 0.006, new THREE.MeshStandardMaterial({ color: '#b3121c', roughness: 0.6 })); scene.add(m); return m; });
  SM.desk = p3Group(p3Mesh(p3Box(2.6, 0.08, 1.3), smWood('odesk', '0.3, 0.16, 0.08'), { p: [0, 0.94, 0] }), p3Mesh(p3Box(0.6, 0.9, 1.2), smWood('odesk2', '0.26, 0.14, 0.07'), { p: [-0.95, 0.45, 0] }), p3Mesh(p3Box(0.6, 0.9, 1.2), smWood('odesk2', '0.26, 0.14, 0.07'), { p: [0.95, 0.45, 0] }));
  SM.desk.position.set(O[0], 0, -1.3); SM.desk.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(SM.desk);
  const lp = smLamp('#1f5a3a'); lp.position.set(O[0] - 1.0, 0.98, -1.75); scene.add(lp); SM.deskLight = new THREE.PointLight('#ffcf90', 6, 6, 1.6); SM.deskLight.position.set(O[0] - 0.9, 1.35, -1.5); scene.add(SM.deskLight);
  const ph = smPhone(); ph.position.set(O[0] + 0.95, 0.98, -1.75); ph.rotation.y = -0.4; scene.add(ph); SM.phone = ph;
  SM.trousers = smTrousers(); SM.trousers.position.set(O[0] - 0.35, 0.985, -1.2); SM.trousers.rotation.y = 0.2; scene.add(SM.trousers);
  SM.scrap = smScrap(); scene.add(SM.scrap); SM.roll = p3Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.052, 10), p3Std('#efe6cc', 0.8), {}); scene.add(SM.roll);
  SM.book = smBook(); scene.add(SM.book); SM.mag = smMagnifier(); scene.add(SM.mag);
  SM.report = smSheet(smTex(700, 960, (c) => { smAged(c, 700, 960, '#ece2c8', 29); smTxt(c, 'INFORME MÉDICO · 1948', 350, 80, 40, '#1a1410', 900, 'center', "'DejaVu Sans Mono', monospace"); c.fillStyle = '#1a1410'; c.fillRect(60, 115, 580, 3);
    smLines(c, 60, 160, 580, 6, 30, '#6e6352', 7); smTxt(c, 'CAUSA DE LA MUERTE:', 60, 400, 32, '#1a1410', 900, 'left', "'DejaVu Sans Mono', monospace"); c.strokeStyle = '#1a1410'; c.lineWidth = 3; c.strokeRect(60, 430, 580, 150); smTxt(c, '?', 350, 510, 110, '#7a1818', 900, 'center', SM_FONT);
    smTxt(c, '¿VENENO? · NO HALLADO', 350, 640, 34, '#7a1818', 900, 'center', "'DejaVu Sans Mono', monospace"); smLines(c, 60, 700, 580, 5, 30, '#6e6352', 7); smTxt(c, 'RECREACIÓN ILUSTRATIVA', 350, 920, 22, 'rgba(90,70,50,0.7)', 700, 'center', "'DejaVu Sans Mono', monospace"); }), 0.6, 0.82); scene.add(SM.report);
  // ===== DNA LAB (x 240): white bench, the helix, tubes, a screen with bars
  const B = SM_LB; const lf = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), smTiles('lbf', '0.82, 0.84, 0.86', '0.74, 0.77, 0.8', 0.6)); lf.rotation.x = -Math.PI / 2; lf.position.set(B[0], 0.005, 0); lf.receiveShadow = true; scene.add(lf);
  scene.add(p3Mesh(p3Box(16, 6, 0.25), p3Std('#cfd6dc', 0.7), { p: [B[0], 3, -4] }), p3Mesh(p3Box(3.4, 0.08, 1.2), p3Std('#eef2f4', 0.3), { p: [B[0], 0.95, -1.2] }), p3Mesh(p3Box(3.2, 0.9, 1.0), p3Std('#9aa4ac', 0.4, 0.4), { p: [B[0], 0.45, -1.2] }));
  SM.helix = smHelix(); SM.helix.position.set(B[0] - 0.3, 2.0, -1.4); scene.add(SM.helix); SM.helixGlow = smHalo('90,215,255', [B[0] - 0.3, 2.0, -1.5], 3, 0.35); scene.add(SM.helixGlow);
  for (let i = 0; i < 6; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 12), new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, transparent: true, opacity: 0.6 }), { p: [B[0] + 0.7 + i * 0.09, 1.07, -1.0] }), p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 10), smGlow(['#5ad7ff', '#ff7a5a', '#7aff9a'][i % 3], 1.2), { p: [B[0] + 0.7 + i * 0.09, 1.02, -1.0] }));
  SM.screen = p3Mesh(new THREE.PlaneGeometry(1.4, 0.85), new THREE.MeshBasicMaterial({ map: smTex(700, 420, (c) => { c.fillStyle = '#06121a'; c.fillRect(0, 0, 700, 420); for (let i = 0; i < 60; i++) { const h = 30 + smFr(i * 0.618) * 220; c.fillStyle = ['#5ad7ff', '#7aff9a', '#ffd23a', '#ff7a5a'][i % 4]; c.fillRect(20 + i * 11, 360 - h, 7, h); } smTxt(c, 'ADN · ANÁLISIS GENEALÓGICO', 350, 40, 30, '#cfe8ff', 800, 'center', "'DejaVu Sans Mono', monospace"); }), toneMapped: false }), { p: [B[0] + 1.0, 2.0, -3.85] }); scene.add(SM.screen);
  SM.lbLight = new THREE.PointLight('#dff2ff', 14, 12, 1.4); SM.lbLight.position.set(B[0], 3.6, 0.5); scene.add(SM.lbLight);
  SM.qmarks = Array.from({ length: 4 }, () => { const s = smSprite(smTex(128, 160, (c) => { c.shadowColor = '#ff3b3b'; c.shadowBlur = 18; smTxt(c, '?', 64, 84, 130, '#ffe9c8', 900, 'center', SM_SERIF); }), 0.5, 0.62, false); scene.add(s); return s; });
  SM.dust = p3Swarm(160, p3Ball(0.006, 4, 3), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: 0.6, toneMapped: false })); scene.add(SM.dust);
  return st;
};

// ---- per-frame helpers
// light: 'dawn' (cold pink morning on the beach), 'night' (beach at night), 'in' (indoors)
const smSky = (mode: 'dawn' | 'night' | 'in') => { const s = SM.st.scene, f = s.fog as THREE.FogExp2;
  const M: any = { dawn: ['#4a5a80', '#f0b8a0', '#c8b0b0', 0.008, '#d8d0e0', 0.9, '#ffc8a0', 1.6, 0.25], night: ['#03060e', '#1a2440', '#0c1222', 0.014, '#4a5878', 0.4, '#9fb2e0', 0.7, 0.1], in: ['#06070a', '#0c0d10', '#0d0e12', 0.01, '#6a6050', 0.4, '#9fb2e0', 0, 0.2] }[mode];
  SM.skyU.uTop.value.set(M[0]); SM.skyU.uHor.value.set(M[1]); f.color.set(M[2]); f.density = M[3]; SM.hemi.color.set(M[4]); SM.hemi.intensity = M[5]; SM.sun.color.set(M[6]); SM.sun.intensity = M[7]; s.environmentIntensity = M[8];
  SM.sunDisk.visible = mode === 'dawn'; SM.lamps.forEach((h: THREE.Sprite) => (h.visible = mode !== 'dawn')); SM.windows.forEach((m: any) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = mode === 'night' ? 1.4 : 0.15)); SM.mode = mode; };
const smRest = (t: number) => {
  for (const o of [SM.man, ...SM.walkers, ...SM.cops, SM.det, SM.clerk, SM.scrap, SM.roll, SM.book, SM.mag, SM.report]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  for (const s of [...SM.qmarks, ...SM.fogs]) s.visible = false; SM.dust.visible = false; SM.hubName.visible = false;
  SM.case.set(0); SM.trousers.set(0); SM.helix.set(t, 1); SM.seaM.U.uT.value = t; SM.key.intensity = 0; SM.st.grade.uniforms.uGray.value = 0; smSky('dawn'); SM.stClock.set('09:20'); SM.strings.forEach((s: any) => (s.visible = true)); };
const smLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0) => { SM.st.look([pos[0] + Math.sin(t * 0.7) * 0.02, pos[1] + Math.sin(t * 0.9) * 0.015, pos[2]], target, fov, roll);
  SM.sun.position.set(target[0] + 10, target[1] + 22, target[2] - 30); SM.sun.target.position.set(...target); };
const smAt = (who: any, p: Vec3, ry = 0, pose: SmPose = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
// the man resting against the wall, facing the sea
const smManAt = (k = 1) => smAt(SM.man, SM_MAN, Math.PI, { recline: k, head: [0.35, 0.25], aR: [0.15, 0.1, 0.3], aL: [0.15, 0.1, 0.3] });
const smFlat = (m: THREE.Object3D, p: Vec3, r = 0, lift = 0) => { m.visible = true; m.position.set(p[0], p[1] + 0.004 + lift, p[2]); m.rotation.set(-Math.PI / 2, 0, r); };
const smKey = (p: Vec3, k = 60, from: Vec3 = [-0.6, 2.2, 0.3], angle = 0.55) => { SM.key.intensity = k; SM.key.angle = angle; SM.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); SM.key.target.position.set(...p); };
const smFogAt = (t: number, c: Vec3, k = 1, op = 0.3) => SM.fogs.forEach((s: THREE.Sprite, i: number) => { s.visible = k > 0.01; s.position.set(c[0] + ((i * 0.618) % 1 - 0.5) * 30 + Math.sin(t * 0.15 + i) * 2, c[1] + 0.8 + (i % 3) * 0.7, c[2] - (i * 0.381 % 1) * 30); (s.material as THREE.SpriteMaterial).opacity = op * k; });
const smQ = (t: number, i: number, p: Vec3, k: number, sz = 0.5) => { const q = SM.qmarks[i]; smOp(q, k); q.position.set(p[0], p[1] + 0.05 * Math.sin(t * 2 + i), p[2]); q.scale.set(sz * k, sz * 1.24 * k, 1); };
const smDust = (t: number, c: Vec3, R = 1.2, H = 1.4) => { const D = SM.dust; D.visible = true; for (let i = 0; i < 160; i++) { const ph = smFr(t * 0.03 + i * 0.618034);
  D.put(i, c[0] + (smFr(i * 0.754877) - 0.5) * R * 2 + Math.sin(t * 0.3 + i) * 0.05, c[1] + ph * H, c[2] + (smFr(i * 0.569840) - 0.5) * R * 2, 1); } D.done(); };
// the scrap on the desk: rolled (0) to flat (1)
const SM_SCRAP: Vec3 = [SM_OF[0] + 0.35, 0.99, -1.05], SM_BOOK: Vec3 = [SM_OF[0] + 0.05, 0.985, -1.3];
const smScrapAt = (k: number, p: Vec3 = SM_SCRAP) => { SM.scrap.visible = true; SM.scrap.position.set(p[0], p[1] + 0.009, p[2]); SM.scrap.rotation.set(-Math.PI / 2, 0, 0.1); SM.scrap.set(Math.max(0.02, k)); };
const smBookAt = (open: number, p: Vec3 = SM_BOOK, flip = false) => { const b = SM.book; b.visible = true; b.position.set(...p); b.rotation.set(flip ? Math.PI : 0, 0.15, 0); if (flip) b.position.y += 0.03; b.set(open); };
const smShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = smInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const SM_TESTS = [
  { id: 'test-beach', fn(t: number, u: number) { smManAt(); smAt(SM.walkers[0], [-6 + u, 0, -2], Math.PI / 2, { t, walk: 1 }); smAt(SM.walkers[1], [-6.6 + u, 0, -1.4], Math.PI / 2, { t: t + 0.5, walk: 1 }); smLook([7.5, 1.9, 2.2], [-3, 0.9, -4], 40, t); } },
  { id: 'test-night', fn(t: number, u: number) { smSky('night'); smLook([3, 4.2, -4], [-4, 3.4, 12], 42, t); } },
  { id: 'test-man', fn(t: number, u: number) { smManAt(); smAt(SM.cops[0], [1.6, 0, 1.8], -2.4, { aR: [0.5, 0, 0.6] }); smAt(SM.det, [-1.2, 0, 1.4], 2.6, { head: [0.4, 0] }); smLook([3.6, 3.4, -0.4], [0, 0.6, 3.1], 38, t); } },
  { id: 'test-station', fn(t: number, u: number) { smSky('in'); SM.case.set(u); smAt(SM.clerk, smSt(-1.2, 0, -2.4), 0.3, { aR: [0.6, 0, 0.8] }); smLook(smSt(1.8, 2.4, 2.4), smSt(0.2, 1.2, -1.3), 40, t); } },
  { id: 'test-case', fn(t: number, u: number) { smSky('in'); SM.case.set(1); smLook(smSt(0.5, 1.9, -0.4), smSt(0.3, 1.15, -1.1), 40, t); } },
  { id: 'test-desk', fn(t: number, u: number) { smSky('in'); smKey(smOf(0, 1, -1.2), 55); SM.trousers.set(1); smScrapAt(u); smBookAt(0); smLook(smOf(0.8, 2.3, 0.8), smOf(0, 1.0, -1.2), 40, t); } },
  { id: 'test-scrap', fn(t: number, u: number) { smSky('in'); smKey(SM_SCRAP, 55); smScrapAt(u); smLook([SM_SCRAP[0] + 0.02, 1.3, SM_SCRAP[2] + 0.18], SM_SCRAP, 36, t); } },
  { id: 'test-book', fn(t: number, u: number) { smSky('in'); smKey(SM_BOOK, 55); smBookAt(u); smLook([SM_BOOK[0] + 0.1, 1.5, SM_BOOK[2] + 0.35], [SM_BOOK[0] + 0.05, 1.0, SM_BOOK[2]], 36, t); } },
  { id: 'test-code', fn(t: number, u: number) { smSky('in'); smKey(SM_BOOK, 55); smBookAt(0, SM_BOOK, true); smLook([SM_BOOK[0] + 0.07, 1.42, SM_BOOK[2] + 0.12], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2]], 36, t); } },
  { id: 'test-board', fn(t: number, u: number) { smSky('in'); smKey(smOf(0.6, 2.4, -3.8), 45, [0.3, 1.4, 3.2], 0.7); SM.hubName.visible = u > 0.5; smLook(smOf(0.6, 2.4, 2.6), smOf(0.6, 2.4, -3.8), 44, t); } },
  { id: 'test-lab', fn(t: number, u: number) { smSky('in'); SM.helix.set(t, u); smLook(smLb(1.2, 2.2, 3.2), smLb(0, 1.7, -1.4), 40, t); } },
];
smShots(SM_TESTS as any[], (t, u, shot: any, s) => { smRest(t); shot.fn(t, u, s); });
