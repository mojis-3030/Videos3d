// World of "La Dalia Negra: el caso que el FBI resolvió a medias" (3D). Every name starts with "dl".
// Sets (one scene, far apart): Los Angeles STREET 1947 (origin, street along -z), OFFICE with the case folder (x 80),
// FBI identification LAB in Washington (x 160), VACANT LOT seen from far away (x 240), INVESTIGATION room with the board (x 320).
// Nothing graphic is ever shown: the lot is seen from across the street, with officers and cars only. Documents are illustrative recreations.
const DL: any = {};
const dlFr = (x: number) => x - Math.floor(x);
const dlAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const dlMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const DL_SERIF = "Georgia, 'DejaVu Serif', serif", DL_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const dlTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const dlTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = DL_SERIF) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// old paper: warm base, fibers, foxing spots, darker edges
const dlAged = (c: CanvasRenderingContext2D, w: number, h: number, base = '#e9dcc0', seed = 1) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 220; i++) { const k = dlFr(Math.sin(i * 12.9898 + seed) * 43758.5); c.fillStyle = `rgba(110,80,40,${0.02 + k * 0.05})`; c.fillRect(dlFr(i * 0.754877 + seed) * w, dlFr(i * 0.569840 + seed * 0.3) * h, 1 + k * 2, 1 + k * 2); }
  for (let i = 0; i < 14; i++) { const x = dlFr(i * 0.618 + seed) * w, y = dlFr(i * 0.382 + seed * 0.7) * h, r = 6 + dlFr(i * 0.91) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(140,95,40,0.22)'); g.addColorStop(1, 'rgba(140,95,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); e.addColorStop(0, 'rgba(90,60,20,0)'); e.addColorStop(1, 'rgba(90,60,20,0.38)'); c.fillStyle = e; c.fillRect(0, 0, w, h);
};
const dlLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22, col = '#6e6352', hgt = 6) => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.07, hgt); } };
// ---- materials
const dlGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const dlBoards = (key: string, base: string, vertical = false, w = 0.18) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), 'dl-boards-' + key, { bump: 0.02, color: `
  vec2 q = ${vertical ? 'vec2(p3World.x + p3World.z, p3World.y)' : 'vec2(p3World.y, p3World.x + p3World.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 6.0)) * 0.5 + p3N(vec2(q.x * 80.0, q.y * 3.0)) * 0.5; float peel = smoothstep(0.62, 0.75, p3F(q * 1.3 + id));
  vec3 c = vec3(${base}) * (0.7 + 0.35 * p3H1(vec2(id, 1.0))) * (0.8 + 0.3 * grain); c = mix(c, vec3(0.32, 0.24, 0.17), peel * 0.7); c *= 1.0 - 0.6 * seam;
  diffuseColor.rgb = c; p3Ht = grain * 0.4 - seam + peel * 0.3;` });
const dlWood = (key: string, base: string, sc = 6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), 'dl-wood-' + key, { bump: 0.006, roughness: 'roughnessFactor = mix(0.25, 0.6, p3Rough);', color: `
  vec2 p = p3World.xz + p3World.zy * 0.4 + p3World.xy * 0.2; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.4) * ${sc.toFixed(1)});
  vec3 c = vec3(${base}) * (0.7 + 0.35 * smoothstep(0.15, 0.85, rings)) * (0.9 + 0.15 * p3N(p * 30.0)); p3Rough = p3N(p * 4.0); diffuseColor.rgb = c; p3Ht = rings * 0.3;` });
const dlPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 }), 'dl-plaster-' + key, { bump: 0.02, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.8), f = p3N(p * 22.0); float stain = smoothstep(0.55, 0.8, p3F(p * vec2(1.6, 0.4) + 4.0)) * smoothstep(3.5, 0.5, p3World.y - ${'0.0'});
  vec3 c = vec3(${base}) * (0.75 + 0.35 * n) * (0.9 + 0.15 * f); c *= 1.0 - 0.35 * stain; diffuseColor.rgb = c; p3Ht = n * 0.6 + f * 0.4;` });
const dlBrass = () => DL.brass = DL.brass || new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: 0.22, metalness: 1.0 });
const dlLeather = (c = '#3b2416') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'dl-leather-' + c, { bump: 0.01, color: `
  float n = p3N(p3World.xy * 60.0 + p3World.zy * 40.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.3 * n); p3Ht = n;` });
const dlCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), 'dl-cloth-' + key, { bump: 0.004, color: `
  vec3 q = p3World * 34.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; float fold = p3N(vec2(p3World.x * 3.0 + p3World.z * 3.0, p3World.y * 1.2)); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.12 * w + 0.18 * fold); p3Ht = w * 0.3 + fold;` });
const dlSheetM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
const dlSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), dlSheetM(tex)); m.castShadow = true; m.receiveShadow = true; return m; };
// ---- light sprites
const dlSprite = (tex: THREE.Texture, w: number, h: number, additive = true, depth = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(w, h, 1); return s; };
const dlSoftT: Record<string, THREE.Texture> = {};
const dlSoft = (rgb: string, core = 1) => dlSoftT[rgb + core] = dlSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const dlHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = dlSprite(dlSoft(rgb, core), size, size); s.position.set(...p); return s; };
const dlOp = (s: THREE.Sprite, op: number) => { s.visible = op > 0.01; (s.material as THREE.SpriteMaterial).opacity = op; };
const dlBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// fog banks: big soft gray sprites drifting (normal blending, low opacity)
const dlFogT = () => DL.fogT = DL.fogT || p3Paint(256, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 30 + dlFr(i * 0.618) * 196, y = 40 + dlFr(i * 0.382) * 50, r = 30 + dlFr(i * 0.77) * 40;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,135,160,0.16)'); g.addColorStop(1, 'rgba(120,135,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });
// ---- people: jointed figures. pose({ walk, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean })
type DlPose = { walk?: number; run?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number };
const dlPerson = (o: { coat: string; pants?: string; skin?: string; hat?: 'fedora' | 'boater' | 'cap' | 'cloche' | 'none'; hatC?: string; woman?: boolean; dress?: string; long?: boolean; s?: number; dark?: boolean }) => {
  const black = p3Std('#050507', 0.7), skin = o.dark ? black : p3Std(o.skin || '#c99a74', 0.55), coat = o.dark ? black : dlCloth(o.coat), pants = o.dark ? black : dlCloth(o.pants || '#1d1d22'), shoe = o.dark ? black : p3Std('#120c08', 0.3, 0.2);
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
  if (o.woman) body.add(p3Mesh(new THREE.CylinderGeometry(0.19, o.long ? 0.36 : 0.3, o.long ? 0.86 : 0.6, 22, 1), dlCloth(o.dress || o.coat, 'dress' + (o.dress || o.coat)), { p: [0, o.long ? 0.5 : 0.62, 0], s: [1, 1, 0.8] }));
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
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, legR: R, legL: L, pose(p: DlPose = {}) {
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
const dlLamp = (shade = '#1f5a3a') => p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), dlBrass(), {}), p3Rod([0, 0, 0], [0, 0.42, 0], 0.012, dlBrass()),
  p3Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: shade, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), { p: [0, 0.44, 0] }), p3Mesh(p3Ball(0.04, 10, 8), dlGlow('#ffe2a8', 6), { p: [0, 0.4, 0] }));
const dlTypewriter = () => { const m = p3Std('#15171a', 0.3, 0.5); const g = p3Group(p3Mesh(p3Box(0.5, 0.13, 0.38), m, { p: [0, 0.065, 0] }), p3Mesh(p3Box(0.5, 0.1, 0.18), m, { p: [0, 0.18, -0.12], r: [0.5, 0, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 18), p3Std('#0a0a0a', 0.5), { p: [0, 0.27, -0.16], r: [0, 0, Math.PI / 2] }));
  const keys = p3Swarm(30, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), p3Std('#e8e2d0', 0.4)); for (let i = 0; i < 30; i++) keys.put(i, -0.2 + (i % 10) * 0.045, 0.15, 0.04 + Math.floor(i / 10) * 0.05, 1); keys.done(); g.add(keys);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { keys }); };
const dlLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };

// ---- extra materials
const dlAsphalt = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.1 }), 'dl-asphalt', { bump: 0.02,
  roughness: 'roughnessFactor = mix(0.85, 0.06, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3N(p * 9.0) * 0.6 + p3N(p * 40.0) * 0.4; float crack = smoothstep(0.02, 0.0, abs(p3F(p * 0.7) - 0.5));
  vec3 c = vec3(0.07, 0.07, 0.075) * (0.75 + 0.5 * n); float line = step(abs(p.x - 0.0), 0.06) * step(0.5, fract(p.y * 0.25)); c = mix(c, vec3(0.6, 0.55, 0.4), line * 0.7);
  p3Rough = smoothstep(0.45, 0.62, p3F(p * 0.3 + 7.0)); c *= mix(1.0, 0.5, p3Rough); c = mix(c, vec3(0.02), crack * 0.5); diffuseColor.rgb = c; p3Ht = n - crack;` });
const dlTiles = (key: string, a: string, b: string, sz = 0.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), 'dl-tiles-' + key, { bump: 0.01, color: `
  vec2 p = p3World.xz / ${sz.toFixed(2)}; vec2 f = fract(p), id = floor(p); float chk = mod(id.x + id.y, 2.0); float g = smoothstep(0.0, 0.04, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
  vec3 c = mix(vec3(${a}), vec3(${b}), chk) * (0.85 + 0.2 * p3N(p3World.xz * 12.0)) * mix(0.4, 1.0, g); diffuseColor.rgb = c; p3Ht = g;` });
const dlDirt = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'dl-dirt', { bump: 0.05, color: `
  vec2 p = p3World.xz; float n = p3F(p * 0.5), g = p3N(p * 18.0); float weed = smoothstep(0.5, 0.75, p3F(p * 1.3 + 2.0));
  vec3 c = mix(vec3(0.36, 0.31, 0.24), vec3(0.3, 0.32, 0.2), weed) * (0.7 + 0.4 * n) * (0.85 + 0.25 * g); diffuseColor.rgb = c; p3Ht = n + g * 0.5 + weed;` });
const dlCork = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'dl-cork', { bump: 0.01, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3N(p * 70.0) * 0.6 + p3N(p * 9.0) * 0.4; diffuseColor.rgb = vec3(0.55, 0.38, 0.22) * (0.7 + 0.45 * n); p3Ht = n;` });
const dlPaint = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.55 });
const dlChrome = () => DL.chrome = DL.chrome || p3Std('#d9dde3', 0.15, 1);

// ---- 1940s sedan: side profile extruded, cabin windows band, wheels, lights. Length along x (front = +x)
const dlCar = (col: string, police = false) => { const body = dlPaint(col), glass = new THREE.MeshStandardMaterial({ color: '#0a0d12', roughness: 0.05, metalness: 0.8 }), tire = p3Std('#0b0b0b', 0.8);
  const prof = [[-2.35, 0.38], [2.35, 0.38], [2.45, 0.62], [2.3, 0.86], [1.4, 0.95], [0.75, 1.0], [0.35, 1.5], [-0.95, 1.56], [-1.55, 1.05], [-2.35, 0.92]];
  const g3 = p3Extruded(prof, 1.76); g3.translate(0, 0, -0.88);
  const g = p3Group(p3Mesh(g3, body), p3Mesh(p3Box(1.3, 0.4, 1.78), glass, { p: [-0.32, 1.22, 0] }), p3Mesh(p3Box(0.08, 0.42, 1.6), glass, { p: [0.5, 1.22, 0], r: [0, 0, -0.6] }));
  for (const [x, z] of [[1.5, 0.82], [1.5, -0.82], [-1.55, 0.82], [-1.55, -0.82]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 22), tire, { p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.25, 16), dlChrome(), { p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[1.55, 0.85], [1.55, -0.85], [-1.6, 0.85], [-1.6, -0.85]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.2, 20, 1, false, 0, Math.PI), body, { p: [x, 0.42, z], r: [Math.PI / 2, 0, Math.PI / 2] }));
  g.add(p3Mesh(p3Box(0.1, 0.14, 1.9), dlChrome(), { p: [2.47, 0.45, 0] }), p3Mesh(p3Box(0.1, 0.14, 1.9), dlChrome(), { p: [-2.4, 0.45, 0] }), p3Mesh(p3Box(0.06, 0.3, 0.9), dlChrome(), { p: [2.44, 0.66, 0] }));
  const head = [0.62, -0.62].map((z) => p3Mesh(p3Ball(0.11, 12, 10), dlGlow('#fff2cc', 4), { p: [2.38, 0.74, z] })); g.add(...head);
  g.add(...[0.7, -0.7].map((z) => p3Mesh(p3Ball(0.07, 10, 8), dlGlow('#ff2a1a', 3), { p: [-2.38, 0.8, z] })));
  if (police) { g.add(p3Mesh(p3Box(1.3, 0.5, 1.79), p3Std('#e8e6e0', 0.4, 0.2), { p: [0.2, 0.68, 0] }), p3Mesh(p3Ball(0.12, 12, 10), dlGlow('#ff2010', 5), { p: [0.2, 1.62, 0] })); }
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };

// ---- documents and textures
const DL_MONO = "'DejaVu Sans Mono', monospace";
// a fingerprint: concentric distorted ridges (whorl/loop), optionally blurred
const dlPrint = (c: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, blur = 0, col = '#1d1a18') => { c.save(); c.translate(x, y); if (blur) c.filter = `blur(${blur}px)`;
  c.beginPath(); c.ellipse(0, 0, r * 0.78, r, 0, 0, Math.PI * 2); c.clip(); c.strokeStyle = col; c.lineWidth = r * 0.055;
  const cx = (dlFr(seed * 0.37) - 0.5) * r * 0.4, cy = (dlFr(seed * 0.71) - 0.5) * r * 0.3, loop = seed % 2;
  for (let k = 1; k < 18; k++) { c.beginPath(); for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, rr = k * r * 0.075 * (1 + 0.12 * Math.sin(th * 3 + seed) + (loop ? 0.35 * Math.max(0, Math.cos(th)) : 0)), w = Math.sin(th * 7 + k + seed) * r * 0.012;
    const px = cx + Math.cos(th) * (rr + w), py = cy + Math.sin(th) * (rr + w) * 1.15; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  c.restore(); };
// fingerprint card: 10 boxes (5 x 2) with prints, a header
const dlFpCardTex = (title: string, seed: number, blur = 0, stamp = '') => dlTex(900, 600, (c) => { dlAged(c, 900, 600, '#efe7d4', seed); c.strokeStyle = '#3a3a3a'; c.lineWidth = 3; c.strokeRect(20, 20, 860, 560);
  dlTxt(c, title, 450, 60, 34, '#1d1a18', 900, 'center', DL_MONO); const fingers = ['R. PULGAR', 'R. ÍNDICE', 'R. MEDIO', 'R. ANULAR', 'R. MEÑIQUE', 'L. PULGAR', 'L. ÍNDICE', 'L. MEDIO', 'L. ANULAR', 'L. MEÑIQUE'];
  for (let i = 0; i < 10; i++) { const x = 40 + (i % 5) * 164, y = 100 + Math.floor(i / 5) * 235; c.strokeStyle = '#555'; c.lineWidth = 2; c.strokeRect(x, y, 158, 225); dlTxt(c, fingers[i], x + 79, y + 16, 15, '#444', 700, 'center', DL_MONO);
    dlPrint(c, x + 79, y + 125, 62, seed * 13 + i, blur); }
  if (stamp) { c.save(); c.translate(450, 330); c.rotate(-0.16); c.globalAlpha = 0.85; c.strokeStyle = '#a3171f'; c.lineWidth = 10; c.strokeRect(-330, -60, 660, 120); dlTxt(c, stamp, 0, 4, 62, '#a3171f', 900, 'center', DL_FONT); c.restore(); } });
// the case folder cover (manila) and its inner page (live: 'victim|killer|stamp')
const dlCoverTex = () => dlTex(620, 840, (c) => { dlAged(c, 620, 840, '#d8bf86', 17); c.fillStyle = '#c4a466'; c.fillRect(0, 0, 620, 70);
  dlTxt(c, 'DEPARTAMENTO DE POLICÍA', 310, 160, 30, '#3a2a14', 700, 'center', DL_MONO); dlTxt(c, 'HOMICIDIOS', 310, 205, 30, '#3a2a14', 700, 'center', DL_MONO);
  c.fillStyle = '#efe6cf'; c.fillRect(90, 300, 440, 210); c.strokeStyle = '#3a2a14'; c.lineWidth = 3; c.strokeRect(90, 300, 440, 210);
  dlTxt(c, '1947', 310, 360, 64, '#1a1410', 900, 'center', DL_MONO); dlTxt(c, 'EL CASO', 310, 420, 36, '#1a1410', 700, 'center', DL_MONO); dlTxt(c, 'ELIZABETH SHORT', 310, 466, 38, '#1a1410', 900, 'center', DL_MONO); });
const dlCaseTex = () => DL.caseTex = dlLive(620, 840, (c, k) => { const [v, kl, st] = k.split('|'); dlAged(c, 620, 840, '#efe6d0', 19);
  dlTxt(c, 'INFORME DEL CASO · 1947', 310, 70, 30, '#1a1410', 900, 'center', DL_MONO); c.fillStyle = '#1a1410'; c.fillRect(40, 100, 540, 3);
  dlTxt(c, 'VÍCTIMA:', 50, 170, 30, '#3a2c1e', 700, 'left', DL_MONO); dlTxt(c, 'ASESINO:', 50, 420, 30, '#3a2c1e', 700, 'left', DL_MONO);
  c.strokeStyle = '#3a2c1e'; c.lineWidth = 3; c.strokeRect(50, 200, 520, 130); c.setLineDash([14, 10]); c.strokeRect(50, 450, 520, 130); c.setLineDash([]);
  if (v === '?') dlTxt(c, '?', 310, 268, 100, '#7a1818', 900, 'center', DL_FONT); else if (v) dlTxt(c, v, 310, 268, v.length > 12 ? 44 : 60, '#1a1410', 900, 'center', DL_MONO);
  dlTxt(c, kl || 'DESCONOCIDO', 310, 518, kl === '?' ? 100 : 42, kl === '?' ? '#7a1818' : 'rgba(90,70,50,0.55)', 900, 'center', kl === '?' ? DL_FONT : DL_MONO);
  dlLines(c, 50, 640, 520, 6, 26, '#8a7e6a', 6);
  if (st) { c.save(); c.translate(310, 740); c.rotate(-0.12); c.globalAlpha = 0.85; c.strokeStyle = '#a3171f'; c.lineWidth = 8; c.strokeRect(-240, -46, 480, 92); dlTxt(c, st, 0, 4, 52, '#a3171f', 900, 'center', DL_FONT); c.restore(); } });
// newspapers of 1947 (illustrative, invented masthead)
const dlPaperTex = (head: string[], date: string, seed: number, photo = true) => dlTex(800, 1100, (c) => { dlAged(c, 800, 1100, '#e0d8c4', seed);
  dlTxt(c, 'THE EVENING CHRONICLE', 400, 66, 58, '#141210', 900, 'center', DL_SERIF); c.fillStyle = '#141210'; c.fillRect(30, 104, 740, 4); c.fillRect(30, 142, 740, 2);
  dlTxt(c, date, 400, 124, 22, '#2a2520', 700, 'center', DL_SERIF); head.forEach((h, i) => dlTxt(c, h, 400, 210 + i * 86, h.length > 14 ? 64 : 80, '#0e0c0a', 900, 'center', DL_SERIF));
  const y0 = 220 + head.length * 86; if (photo) { c.fillStyle = '#2f2b26'; c.fillRect(50, y0, 320, 380); c.fillStyle = '#4a453d'; c.beginPath(); c.ellipse(210, y0 + 160, 70, 90, 0, 0, Math.PI * 2); c.fill(); c.fillRect(120, y0 + 250, 180, 130); }
  for (let col = 0; col < (photo ? 1 : 2); col++) dlLines(c, photo ? 400 : 50 + col * 370, y0, 340, 18, 21, '#5e5546', 6);
  for (let col = 0; col < 3; col++) dlLines(c, 50 + col * 240, y0 + 420, 220, 10, 21, '#5e5546', 6); });
// index cards (archive): title, sub lines, year
const dlIdxTex = (title: string, l1: string, l2: string, year: string, seed: number) => dlTex(800, 500, (c) => { dlAged(c, 800, 500, '#f1ead6', seed); c.strokeStyle = '#b8323a'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 100); c.lineTo(770, 100); c.stroke();
  c.strokeStyle = 'rgba(60,90,160,0.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(30, 150 + i * 42); c.lineTo(770, 150 + i * 42); c.stroke(); }
  dlTxt(c, title, 40, 60, 40, '#1a1410', 900, 'left', DL_MONO); dlTxt(c, year, 760, 60, 40, '#7a1818', 900, 'right', DL_MONO);
  dlTxt(c, l1, 40, 175, 32, '#2a2018', 700, 'left', DL_MONO); dlTxt(c, l2, 40, 260, 32, '#2a2018', 700, 'left', DL_MONO); dlPrint(c, 660, 380, 70, seed, 0, '#2a2622'); });
// the anonymous envelope: no sender, smudged address; and a generic letter (illustrative blocks, no invented words)
const dlEnvTex = () => dlTex(700, 420, (c) => { dlAged(c, 700, 420, '#dcd0b4', 23); c.strokeStyle = 'rgba(90,70,40,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(350, 210); c.lineTo(700, 0); c.stroke();
  c.fillStyle = '#a3402a'; c.fillRect(580, 30, 80, 90); c.strokeStyle = '#3a3a3a'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(540, 75, 30 + i * 6, -0.6, 0.6); c.stroke(); }
  dlTxt(c, 'SIN REMITENTE', 40, 50, 28, 'rgba(122,24,24,0.8)', 900, 'left', DL_MONO);
  for (let i = 0; i < 3; i++) { c.filter = 'blur(2px)'; c.fillStyle = 'rgba(40,30,25,0.6)'; c.fillRect(220, 270 + i * 40, 300 - i * 40, 14); } c.filter = 'none'; });
const dlLetterTex = () => dlTex(700, 960, (c) => { dlAged(c, 700, 960, '#ece2c8', 29);
  for (let r = 0; r < 9; r++) { let x = 70; while (x < 620) { const w = 22 + dlFr(r * 7.3 + x * 0.13) * 46, dark = dlFr(r * 3.1 + x * 0.7) > 0.5; c.fillStyle = dark ? '#1c1a18' : ['#7a1818', '#2a3a5a', '#3a3020'][Math.floor(dlFr(x * 0.37 + r) * 3)];
    c.save(); c.translate(x, 140 + r * 80); c.rotate((dlFr(x * 0.91 + r) - 0.5) * 0.18); c.fillRect(0, -20, w, 40); c.fillStyle = 'rgba(240,230,210,0.25)'; c.fillRect(3, -6, w - 6, 6); c.restore(); x += w + 8 + dlFr(r + x) * 14; } }
  dlPrint(c, 520, 840, 60, 77, 1.5, 'rgba(40,30,25,0.7)'); dlTxt(c, 'RECREACIÓN ILUSTRATIVA', 350, 920, 22, 'rgba(90,70,50,0.7)', 700, 'center', DL_MONO); });
const dlUsMapTex = () => dlTex(1400, 900, (c) => { dlAged(c, 1400, 900, '#e4d6b4', 31);
  c.fillStyle = '#cdb98a'; c.strokeStyle = '#6a5a3a'; c.lineWidth = 4; const P = [[150, 200], [330, 140], [700, 160], [980, 150], [1150, 90], [1270, 180], [1230, 300], [1180, 420], [1220, 560], [1100, 720], [980, 640], [760, 700], [640, 800], [520, 680], [330, 640], [220, 560], [140, 420]];
  c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(90,70,40,0.35)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(200 + i * 120, 120); c.lineTo(180 + i * 125, 780); c.stroke(); }
  dlTxt(c, 'ESTADOS UNIDOS · 1947', 700, 60, 50, '#2a1d12', 900); dlTxt(c, 'LOS ÁNGELES', 250, 610, 30, '#5a1010', 900); dlTxt(c, 'WASHINGTON', 1110, 330, 30, '#5a1010', 900); });
const dlNameTex = () => dlTex(800, 260, (c) => { dlAged(c, 800, 260, '#f1e8d2', 37); c.strokeStyle = '#3a2c1e'; c.lineWidth = 4; c.strokeRect(14, 14, 772, 232); dlTxt(c, 'ELIZABETH SHORT', 400, 120, 72, '#1a1410', 900, 'center', DL_SERIF); dlTxt(c, '1924 – 1947', 400, 200, 34, '#5a4a35', 700, 'center', DL_SERIF); });
const dlSusTex = (i: number) => dlTex(300, 380, (c) => { dlAged(c, 300, 380, '#ece2c8', 40 + i); c.fillStyle = '#2a2622'; c.fillRect(20, 20, 260, 270); c.fillStyle = '#0d0c0b'; c.beginPath(); c.arc(150, 120, 52, 0, Math.PI * 2); c.fill(); c.fillRect(80, 175, 140, 115);
  dlTxt(c, '?', 150, 125, 70, '#c9b48a', 900, 'center', DL_FONT); dlTxt(c, ['PISTA 1', 'PISTA 2', 'PISTA 3', 'PISTA 4', 'PISTA 5'][i % 5], 150, 335, 30, '#3a2c1e', 900, 'center', DL_MONO); });
const dlSign = (txt: string, col: string, w: number, h: number, size: number, font = DL_FONT) => dlTex(w, h, (c) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.shadowColor = col; c.shadowBlur = 18; dlTxt(c, txt, w / 2, h / 2 + 4, size, col, 900, 'center', font); c.shadowBlur = 0; dlTxt(c, txt, w / 2, h / 2 + 4, size, '#fff6e8', 900, 'center', font); });
const dlNeon = (txt: string, col: string, w: number, h: number, size: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 200, h / 200), new THREE.MeshBasicMaterial({ map: dlSign(txt, col, w, h, size), transparent: true, toneMapped: false, depthWrite: false })); return m; };
// a wall clock with a live face 'HH:MM'
const dlWallClock = (r = 0.32) => { const face = dlLive(256, 256, (c, k) => { const [h, m] = k.split(':').map(Number); c.fillStyle = '#efe9da'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 120, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L = i % 5 ? 8 : 18; c.lineWidth = i % 5 ? 2 : 5; c.beginPath(); c.moveTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.lineTo(128 + Math.sin(a) * (110 - L), 128 - Math.cos(a) * (110 - L)); c.stroke(); }
    const hand = (a: number, L: number, wd: number, col = '#111') => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); c.stroke(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 60, 9); hand(m / 60 * Math.PI * 2, 92, 5); c.fillStyle = '#111'; c.beginPath(); c.arc(128, 128, 8, 0, Math.PI * 2); c.fill(); });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.07, 40), p3Std('#1c1c1c', 0.3, 0.6), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 }), { p: [0, 0, 0.04] }));
  return Object.assign(g, { set(time: string) { face.paint(time); } }); };
const dlPhone = () => { const m = p3Std('#0b0b0c', 0.2, 0.3); const g = p3Group(p3Mesh(p3Box(0.2, 0.09, 0.24), m, { p: [0, 0.045, 0] }), p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), p3Std('#e8e2d0', 0.4), { p: [0, 0.1, 0.06], r: [0.3, 0, 0] }),
  p3Mesh(p3Box(0.26, 0.05, 0.06), m, { p: [0, 0.14, -0.04] }), p3Mesh(p3Ball(0.04, 10, 8), m, { p: [-0.12, 0.13, -0.04] }), p3Mesh(p3Ball(0.04, 10, 8), m, { p: [0.12, 0.13, -0.04] })); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const dlMagnifier = () => p3Group(p3Mesh(new THREE.TorusGeometry(0.1, 0.012, 10, 32), p3Std('#2a2a2a', 0.3, 0.8), {}), p3Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ color: '#cfe4ff', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.18 }), {}),
  p3Rod([0, -0.1, 0], [0, -0.28, 0], 0.016, dlWood('mag', '0.3, 0.14, 0.06')));

// ---- the set
const DL_ST: Vec3 = [0, 0, 0], DL_OF: Vec3 = [80, 0, 0], DL_FB: Vec3 = [160, 0, 0], DL_LT: Vec3 = [240, 0, 0], DL_BD: Vec3 = [320, 0, 0];
const dlOf = (x: number, y: number, z: number): Vec3 => [DL_OF[0] + x, y, z];
const dlFb = (x: number, y: number, z: number): Vec3 => [DL_FB[0] + x, y, z];
const dlLt = (x: number, y: number, z: number): Vec3 => [DL_LT[0] + x, y, z];
const dlBd = (x: number, y: number, z: number): Vec3 => [DL_BD[0] + x, y, z];
const dlInit = (w: World) => {
  if (DL.st) return DL.st;
  const st = DL.st = p3Stage(w, { finish: { sat: 0.9, curve: 0.55, vignette: 1.0, grain: 0.04 }, far: 600 }), scene = st.scene;
  scene.background = new THREE.Color('#05070c'); scene.environmentIntensity = 0.25; scene.fog = new THREE.FogExp2('#0d121c', 0.03); w.renderer.toneMappingExposure = 1.1;
  st.scene.traverse((o: any) => { if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(1024, 1024); });
  DL.hemi = new THREE.HemisphereLight('#4a5878', '#0c0a08', 0.45); scene.add(DL.hemi);
  const moon = DL.moon = new THREE.DirectionalLight('#9fb2e0', 1.0); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 }); moon.shadow.bias = -0.0006; scene.add(moon, moon.target);
  DL.key = new THREE.SpotLight('#ffd9a0', 0, 30, 0.55, 0.5, 1.3); DL.key.castShadow = true; DL.key.shadow.mapSize.set(1024, 1024); DL.key.shadow.bias = -0.0004; scene.add(DL.key, DL.key.target);
  // ===== STREET (origin): asphalt along -z, sidewalks, stucco buildings with lit windows, neon, cinema marquee, lamps, parked cars
  const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 150), dlAsphalt()); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -55); road.receiveShadow = true; scene.add(road);
  const walkM = dlTiles('walk', '0.42, 0.4, 0.37', '0.38, 0.36, 0.33', 1.2); for (const s of [-1, 1]) { const wk = p3Mesh(p3Box(2.6, 0.16, 150), walkM, { p: [s * 9.3, 0.08, -55] }); wk.receiveShadow = true; scene.add(wk); }
  const bC = ['0.62, 0.56, 0.46', '0.5, 0.48, 0.44', '0.66, 0.6, 0.5', '0.45, 0.42, 0.4', '0.56, 0.46, 0.38'], bMs = bC.map((c, i) => dlPlaster('b' + i, c));
  const winOn = p3Swarm(400, p3Box(0.06, 1.2, 0.8), new THREE.MeshStandardMaterial({ color: '#2a1e10', emissive: '#ffbb70', emissiveIntensity: 1.3, toneMapped: false } as any));
  const winOff = p3Swarm(400, p3Box(0.06, 1.2, 0.8), new THREE.MeshStandardMaterial({ color: '#0b0e14', roughness: 0.08, metalness: 0.6 }));
  let nOn = 0, nOff = 0; DL.bldg = [];
  for (let i = 0; i < 20; i++) { const side = i % 2 ? 1 : -1, z = 6 - Math.floor(i / 2) * 9, H = 6 + ((i * 7) % 5) * 1.8, X = side * 14.1, m = bMs[i % 5];
    const b = p3Mesh(p3Box(9, H, 8.6), m, { p: [X, H / 2, z] }); b.castShadow = true; b.receiveShadow = true; scene.add(b); DL.bldg.push(b);
    scene.add(p3Mesh(p3Box(9.4, 0.3, 9), p3Std('#2a2622', 0.8), { p: [X, H + 0.15, z] }), p3Mesh(p3Box(0.3, 0.5, 8.6), p3Std('#3a342e', 0.8), { p: [X - side * 4.55, 3.3, z] }));
    for (let fl = 0; fl < Math.floor((H - 3) / 2.2); fl++) for (let k = 0; k < 4; k++) { const y = 4.6 + fl * 2.2, zz = z - 3 + k * 2, lit = dlFr(i * 3.7 + fl * 1.3 + k * 0.61) > 0.62;
      if (lit) winOn.put(nOn++, X - side * 4.52, y, zz, 1); else winOff.put(nOff++, X - side * 4.52, y, zz, 1); }
    // shop fronts on the ground floor: big dark glass, some lit
    scene.add(p3Mesh(p3Box(0.08, 2.2, 6.4), dlFr(i * 0.77) > 0.5 ? dlGlow('#ffcf8a', 0.35) : new THREE.MeshStandardMaterial({ color: '#0b0e14', roughness: 0.05, metalness: 0.7 }), { p: [X - side * 4.53, 1.5, z] })); }
  for (let i = nOn; i < 400; i++) winOn.hide(i); for (let i = nOff; i < 400; i++) winOff.hide(i); winOn.done(); winOff.done(); scene.add(winOn, winOff);
  // neon signs on the facades
  DL.neons = []; const neon = (txt: string, col: string, p: Vec3, ry: number, w = 640, h = 180, size = 120, vertical = false) => { const n = dlNeon(txt, col, w, h, size); n.position.set(...p); n.rotation.y = ry; if (vertical) n.rotation.z = Math.PI / 2; scene.add(n);
    const hal = dlHalo(col === '#ff4a3a' ? '255,80,60' : col === '#5ad7ff' ? '90,215,255' : '255,200,120', p, w / 120, 0.4); scene.add(hal); DL.neons.push(hal); return n; };
  neon('CAFÉ', '#ff4a3a', [9.5, 4.3, -3], -Math.PI / 2); neon('HOTEL', '#5ad7ff', [9.45, 7.5, -21], -Math.PI / 2, 640, 160, 120, true); neon('DRUGS', '#ffcf6a', [-9.5, 4.2, -30], Math.PI / 2); neon('BAR', '#ff4a3a', [9.5, 4.2, -40], -Math.PI / 2, 400);
  // cinema with a marquee (left side, z -12)
  const mq = dlTex(1200, 300, (c) => { c.fillStyle = '#1a1008'; c.fillRect(0, 0, 1200, 300); for (let i = 0; i < 40; i++) { c.fillStyle = '#ffd88a'; c.beginPath(); c.arc(15 + i * 30, 14, 7, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(15 + i * 30, 286, 7, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#f3ead2'; c.fillRect(60, 40, 1080, 220); dlTxt(c, 'STAR THEATRE', 600, 110, 96, '#8a1414', 900, 'center', DL_SERIF); dlTxt(c, 'NOW SHOWING · ESTRENOS', 600, 210, 56, '#1a1410', 900, 'center', DL_FONT); });
  DL.marquee = p3Group(p3Mesh(p3Box(2.4, 1.6, 7), p3Std('#1a1008', 0.5, 0.3), {}), p3Mesh(new THREE.PlaneGeometry(6.8, 1.5), new THREE.MeshBasicMaterial({ map: mq, toneMapped: false }), { p: [1.22, 0, 0], r: [0, Math.PI / 2, 0] }),
    p3Mesh(p3Box(2.2, 0.08, 6.8), dlGlow('#ffd88a', 2), { p: [0, -0.84, 0] })); DL.marquee.position.set(-8.4, 4.2, -12); scene.add(DL.marquee); DL.marqueeGlow = dlHalo('255,210,140', [-7, 3.6, -12], 9, 0.45); scene.add(DL.marqueeGlow);
  const poster = (p: Vec3, seed: number) => scene.add(p3Mesh(new THREE.PlaneGeometry(1.1, 1.6), new THREE.MeshStandardMaterial({ map: dlTex(220, 320, (c) => { c.fillStyle = ['#7a1818', '#1a3a5a', '#3a2a14'][seed % 3]; c.fillRect(0, 0, 220, 320); c.fillStyle = '#e8d8a8'; c.fillRect(10, 10, 200, 300); c.fillStyle = ['#7a1818', '#1a3a5a', '#3a2a14'][seed % 3]; c.fillRect(20, 20, 180, 200); dlTxt(c, ['DRAMA', 'ROMANCE', 'MISTERIO'][seed % 3], 110, 265, 30, '#1a1410', 900, 'center', DL_SERIF); }), emissive: '#ffffff', emissiveIntensity: 0.15, emissiveMap: null } as any), { p, r: [0, Math.PI / 2, 0] }));
  poster([-9.52, 1.6, -9.6], 0); poster([-9.52, 1.6, -14.4], 1);
  DL.casting = p3Mesh(new THREE.PlaneGeometry(1.6, 0.45), new THREE.MeshStandardMaterial({ map: dlTex(640, 180, (c) => { dlAged(c, 640, 180, '#d8c9a0', 5); dlTxt(c, 'CASTING · 2º PISO', 320, 92, 64, '#1a1410', 900, 'center', DL_SERIF); }), roughness: 0.6 }), { p: [-9.52, 2.9, -17.5], r: [0, Math.PI / 2, 0] }); scene.add(DL.casting);
  // street lamps (1940s: pole with an arm), cars
  DL.lamps = []; for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, x = s * 7.8, z = 4 - i * 8; const post = p3Group(p3Mesh(new THREE.CylinderGeometry(0.07, 0.12, 5.6, 10), p3Std('#22262a', 0.4, 0.7), { p: [0, 2.8, 0] }), p3Rod([0, 5.5, 0], [-s * 1.1, 5.7, 0], 0.05, p3Std('#22262a', 0.4, 0.7)),
      p3Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.25, 16), p3Std('#22262a', 0.4, 0.7), { p: [-s * 1.1, 5.62, 0] }), p3Mesh(p3Ball(0.14, 12, 8), dlGlow('#ffe0a8', 5), { p: [-s * 1.1, 5.5, 0] })); post.position.set(x, 0, z); scene.add(post);
    const h = dlHalo('255,210,150', [x - s * 1.1, 5.45, z], 3.2, 0.7); scene.add(h); DL.lamps.push(h); }
  DL.lampLights = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffcf90', 26, 16, 1.6); scene.add(l); return l; });
  DL.cars = [['#1f2a3a', 6.3, -6, Math.PI / 2], ['#4a1a1a', -6.3, -22, -Math.PI / 2], ['#2a3a2a', 6.3, -30, Math.PI / 2], ['#1a1a1c', -6.3, -2, -Math.PI / 2], ['#3a3226', 6.3, -48, Math.PI / 2]].map(([c, x, z, r]: any) => { const car = dlCar(c); car.position.set(x, 0, z); car.rotation.y = r; scene.add(car); return car; });
  DL.carMove = dlCar('#2a2a30'); scene.add(DL.carMove); DL.carBeams = [0, 1].map(() => { const h = dlHalo('255,235,190', [0, 0, 0], 2.2, 0.8); scene.add(h); return h; });
  DL.fogs = Array.from({ length: 14 }, () => { const s = dlSprite(dlFogT(), 18, 7, false, true); (s.material as THREE.SpriteMaterial).fog = false; scene.add(s); return s; });
  DL.rain = p3Swarm(600, p3Box(0.006, 0.4, 0.006), new THREE.MeshBasicMaterial({ color: '#a9bcff', transparent: true, opacity: 0.16, depthWrite: false })); scene.add(DL.rain);
  DL.sun = dlHalo('255,170,110', [0, 14, -140], 40, 0.9); (DL.sun.material as THREE.SpriteMaterial).fog = false; scene.add(DL.sun);
  // ===== people
  DL.eliz = dlPerson({ coat: '#1a1a20', woman: true, dress: '#1a1a20', hat: 'none', skin: '#e2bfa0' }); scene.add(DL.eliz);
  DL.dets = [0, 1].map((i) => { const p = dlPerson({ coat: ['#4a4a50', '#3a3530'][i], pants: ['#3a3a40', '#2e2a26'][i], hat: 'fedora', hatC: ['#2a2a2e', '#3a3026'][i], skin: ['#d0a27e', '#c99a74'][i] }); scene.add(p); return p; });
  DL.cops = Array.from({ length: 4 }, () => { const p = dlPerson({ coat: '#1b2433', pants: '#1b2433', hat: 'cap', hatC: '#141a24', skin: '#c99a74' }); scene.add(p); return p; });
  DL.press = [0, 1].map((i) => { const p = dlPerson({ coat: ['#5a4a3a', '#4a4a44'][i], hat: 'fedora', hatC: '#2a2420', skin: '#d6aa86' }); scene.add(p); return p; });
  DL.flashes = [0, 1].map(() => { const h = dlHalo('255,255,255', [0, 0, 0], 2.4, 1); scene.add(h); return h; });
  DL.techs = [0, 1].map((i) => { const p = dlPerson({ coat: '#e4e0d6', pants: '#2a2a30', hat: 'none', skin: ['#d6aa86', '#c99a74'][i] }); scene.add(p); return p; });
  DL.walkers = Array.from({ length: 6 }, (_, i) => { const woman = i % 3 === 1; const p = dlPerson({ coat: ['#2a2a30', '#3a2e24', '#26323a', '#40302a', '#2e2a3a', '#33382a'][i], woman, dress: '#3a2a3a', hat: woman ? 'none' : 'fedora', hatC: '#1a1a1e', skin: ['#c99a74', '#a8764e', '#d6aa86'][i % 3] }); scene.add(p); return p; });
  // ===== OFFICE (x 80): desk with the case folder, lamp, phone, typewriter, wall clock, blinds with light stripes, cabinet
  const O = DL_OF; const of = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), dlBoards('ofl', '0.3, 0.2, 0.12', false, 0.16)); of.rotation.x = -Math.PI / 2; of.position.set(O[0], 0.005, 0); of.receiveShadow = true; scene.add(of);
  const ow = dlPlaster('office', '0.46, 0.44, 0.38'); // back wall with a window opening (x 0.4..3.0, y 1.1..3.3)
  for (const [x, y, ww, hh] of [[-3.3, 2.5, 7.4, 5], [4.6, 2.5, 3.2, 5], [1.7, 0.55, 2.6, 1.1], [1.7, 4.15, 2.6, 1.7]]) { const m = p3Mesh(p3Box(ww, hh, 0.25), ow, { p: [O[0] + x, y, -4] }); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
  scene.add(p3Mesh(p3Box(0.25, 5, 12), ow, { p: [O[0] - 6, 2.5, 2] }));
  DL.slats = []; for (let i = 0; i < 16; i++) { const sl = p3Mesh(p3Box(2.6, 0.03, 0.12), p3Std('#d8d0bc', 0.6), { p: [O[0] + 1.7, 1.18 + i * 0.137, -3.95], r: [0.7, 0, 0] }); sl.castShadow = true; scene.add(sl); DL.slats.push(sl); }
  scene.add(p3Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: dlTex(400, 300, (c) => { c.fillStyle = '#0a0e18'; c.fillRect(0, 0, 400, 300); for (let i = 0; i < 6; i++) { c.fillStyle = '#05070b'; c.fillRect(i * 70, 80 + (i % 3) * 30, 60, 220); for (let k = 0; k < 5; k++) if ((i + k) % 3) { c.fillStyle = 'rgba(255,190,110,0.7)'; c.fillRect(i * 70 + 10 + (k % 2) * 24, 110 + (i % 3) * 30 + k * 30, 10, 12); } }
    const g = c.createRadialGradient(330, 60, 2, 330, 60, 70); g.addColorStop(0, 'rgba(255,80,60,0.8)'); g.addColorStop(1, 'rgba(255,80,60,0)'); c.fillStyle = g; c.fillRect(250, 0, 150, 140); }), toneMapped: false }), { p: [O[0] + 1.7, 2.2, -5.5] }));
  DL.blindLight = new THREE.SpotLight('#cfd8ff', 60, 20, 0.35, 0.3, 1.2); DL.blindLight.position.set(O[0] + 2.4, 4.6, -8.5); DL.blindLight.target.position.set(O[0] - 0.2, 0.9, -0.8); DL.blindLight.castShadow = true; DL.blindLight.shadow.mapSize.set(1024, 1024); DL.blindLight.shadow.bias = -0.0005; scene.add(DL.blindLight, DL.blindLight.target);
  DL.desk = p3Group(p3Mesh(p3Box(2.6, 0.08, 1.3), dlWood('odesk', '0.3, 0.16, 0.08'), { p: [0, 0.94, 0] }), p3Mesh(p3Box(0.6, 0.9, 1.2), dlWood('odesk2', '0.26, 0.14, 0.07'), { p: [-0.95, 0.45, 0] }), p3Mesh(p3Box(0.6, 0.9, 1.2), dlWood('odesk2', '0.26, 0.14, 0.07'), { p: [0.95, 0.45, 0] }));
  DL.desk.position.set(O[0], 0, -1.3); DL.desk.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(DL.desk);
  const dlp = dlLamp('#1f5a3a'); dlp.position.set(O[0] - 0.95, 0.98, -1.7); scene.add(dlp); DL.deskGlow = dlHalo('255,215,150', [O[0] - 0.95, 1.4, -1.7], 1.4, 0.5); scene.add(DL.deskGlow);
  DL.deskLight = new THREE.PointLight('#ffcf90', 6, 6, 1.6); DL.deskLight.position.set(O[0] - 0.9, 1.35, -1.5); scene.add(DL.deskLight);
  const ph = dlPhone(); ph.position.set(O[0] + 0.95, 0.98, -1.75); ph.rotation.y = -0.4; scene.add(ph); const tw = dlTypewriter(); tw.position.set(O[0] + 0.7, 0.98, -1.0); tw.rotation.y = -0.5; scene.add(tw);
  DL.ofClock = dlWallClock(0.34); DL.ofClock.position.set(O[0] - 2.4, 3.0, -3.84); scene.add(DL.ofClock);
  const cab = p3Group(p3Mesh(p3Box(0.9, 2.0, 0.7), p3Std('#4a5040', 0.5, 0.5), { p: [0, 1.0, 0] }), ...[0, 1, 2, 3].map((k) => p3Mesh(p3Box(0.6, 0.05, 0.04), dlChrome(), { p: [0, 0.35 + k * 0.48, 0.37] }))); cab.position.set(O[0] + 4.2, 0, -3.4); scene.add(cab);
  scene.add(p3Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshStandardMaterial({ map: dlUsMapTex(), roughness: 0.8 }), { p: [O[0] - 4.2, 2.6, -3.86] }));
  // the case folder: back (inner page) + hinged front cover
  DL.folder = new THREE.Group(); scene.add(DL.folder);
  const back = p3Mesh(new THREE.PlaneGeometry(0.62, 0.84), new THREE.MeshStandardMaterial({ map: dlCaseTex(), roughness: 0.85 }), { r: [-Math.PI / 2, 0, 0] }); back.receiveShadow = true; DL.folder.add(back);
  DL.folder.add(p3Mesh(p3Box(0.64, 0.012, 0.86), p3Std('#b89a5c', 0.8), { p: [0, -0.008, 0] }));
  DL.cover = new THREE.Group(); DL.cover.position.set(-0.31, 0.006, 0); DL.folder.add(DL.cover);
  DL.cover.add(p3Mesh(new THREE.PlaneGeometry(0.62, 0.84), new THREE.MeshStandardMaterial({ map: dlCoverTex(), roughness: 0.85 }), { p: [0.31, 0.002, 0], r: [-Math.PI / 2, 0, 0] }), p3Mesh(new THREE.PlaneGeometry(0.62, 0.84), p3Std('#cdb27a', 0.85), { p: [0.31, -0.001, 0], r: [Math.PI / 2, 0, 0] }));
  DL.folder.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  DL.calTex = dlLive(512, 560, (c, k) => { const [d, mo, yr] = k.split('|'); dlAged(c, 512, 560, '#efe6d2', 13); c.fillStyle = '#7a1818'; c.fillRect(0, 0, 512, 120); dlTxt(c, mo, 256, 64, 66, '#f4ead2', 900); dlTxt(c, d, 256, 300, 220, '#1a1410', 900); dlTxt(c, yr, 256, 480, 70, '#5a1010', 900); });
  DL.cal = dlSheet(DL.calTex, 0.4, 0.44); scene.add(DL.cal);
  DL.nameCard = dlSheet(dlNameTex(), 0.8, 0.26); scene.add(DL.nameCard);
  DL.papers = [['¿QUIÉN', 'ERA ELLA?'], ['EL CASO DE', '"LA DALIA NEGRA"'], ['EL FBI', 'IDENTIFICA', 'A LA VÍCTIMA'], ['NUEVAS', 'PISTAS'], ['TEORÍAS Y', 'RUMORES'], ['SIGUE EL', 'MISTERIO']].map((h, i) => { const m = dlSheet(dlPaperTex(h, ['JAN. 16, 1947', 'JAN. 17, 1947', 'JAN. 18, 1947', 'JAN. 22, 1947', 'FEB. 3, 1947', 'MAR. 10, 1947'][i], 50 + i * 7, i !== 2), 1.1, 1.5); scene.add(m); return m; });
  DL.flyT = dlPaperTex(['¿QUIÉN', 'LO HIZO?'], 'JAN. 1947', 61); DL.fly = p3Swarm(80, new THREE.PlaneGeometry(0.6, 0.82), dlSheetM(DL.flyT)); scene.add(DL.fly);
  DL.pages = p3Swarm(60, new THREE.PlaneGeometry(0.3, 0.33), dlSheetM(dlTex(256, 280, (c) => { dlAged(c, 256, 280, '#efe6d2', 3); c.fillStyle = '#7a1818'; c.fillRect(0, 0, 256, 60); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { c.fillStyle = '#b9ab90'; c.fillRect(20 + j * 32, 90 + i * 34, 22, 20); } }))); scene.add(DL.pages);
  // ===== FBI LAB (x 160): tiled floor, sign, long table, wirephoto machine, card-file wall with a drawer, wall clock, technicians
  const F = DL_FB; const ff = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), dlTiles('fbf', '0.24, 0.26, 0.24', '0.5, 0.5, 0.46', 0.45)); ff.rotation.x = -Math.PI / 2; ff.position.set(F[0], 0.005, 0); ff.receiveShadow = true; scene.add(ff);
  const fw = dlPlaster('fbi', '0.36, 0.42, 0.38'); scene.add(p3Mesh(p3Box(20, 6, 0.3), fw, { p: [F[0], 3, -4.4] }), p3Mesh(p3Box(0.3, 6, 12), fw, { p: [F[0] - 6, 3, 1] }));
  scene.add(p3Mesh(new THREE.PlaneGeometry(5.6, 0.7), new THREE.MeshStandardMaterial({ map: dlTex(1400, 175, (c) => { c.fillStyle = '#1c2a24'; c.fillRect(0, 0, 1400, 175); dlTxt(c, 'FEDERAL BUREAU OF INVESTIGATION', 700, 70, 66, '#e9dcae', 900, 'center', DL_SERIF); dlTxt(c, 'DIVISIÓN DE IDENTIFICACIÓN · WASHINGTON, D.C.', 700, 140, 38, '#c9b48a', 700, 'center', DL_FONT); }), roughness: 0.5 }), { p: [F[0] - 1.2, 4.7, -4.22] }));
  // card-file wall: rows of small drawers (instanced) + one real drawer
  const dr = p3Swarm(120, p3Box(0.5, 0.26, 0.06), dlWood('drw', '0.36, 0.22, 0.1', 5)); let nd = 0;
  for (let r = 0; r < 10; r++) for (let c2 = 0; c2 < 12; c2++) dr.put(nd++, F[0] + 0.4 + c2 * 0.54, 0.4 + r * 0.3, -4.2, 1); dr.done(); scene.add(dr);
  const hd = p3Swarm(120, p3Box(0.12, 0.03, 0.04), dlChrome()); nd = 0; for (let r = 0; r < 10; r++) for (let c2 = 0; c2 < 12; c2++) hd.put(nd++, F[0] + 0.4 + c2 * 0.54, 0.4 + r * 0.3, -4.15, 1); hd.done(); scene.add(hd);
  DL.drawer = p3Group(p3Mesh(p3Box(0.5, 0.26, 0.06), dlWood('drw', '0.36, 0.22, 0.1', 5), { p: [0, 0, 0.6] }), p3Mesh(p3Box(0.46, 0.02, 1.2), dlWood('drw2', '0.3, 0.18, 0.08'), { p: [0, -0.11, 0] }), p3Mesh(p3Box(0.02, 0.2, 1.2), dlWood('drw2', '0.3, 0.18, 0.08'), { p: [-0.23, -0.02, 0] }), p3Mesh(p3Box(0.02, 0.2, 1.2), dlWood('drw2', '0.3, 0.18, 0.08'), { p: [0.23, -0.02, 0] }), p3Mesh(p3Box(0.12, 0.03, 0.04), dlChrome(), { p: [0, 0, 0.65] }));
  for (let k = 0; k < 22; k++) DL.drawer.add(p3Mesh(p3Box(0.42, 0.17, 0.008), p3Std(k % 4 ? '#efe6d0' : '#e6d6a8', 0.9), { p: [0, -0.02, -0.5 + k * 0.045], r: [-0.12, 0, 0] }));
  DL.drawer.position.set(F[0] + 0.4 + 5 * 0.54, 0.4 + 4 * 0.3, -4.2 - 0.6); scene.add(DL.drawer); DL.drawerGlow = dlHalo('255,235,180', [0, 0, 0], 1.6, 0.7); scene.add(DL.drawerGlow);
  DL.ftable = p3Group(p3Mesh(p3Box(4.2, 0.08, 1.3), p3Std('#3a3a36', 0.5, 0.3), { p: [0, 0.94, 0] }), ...[[-2, -0.55], [2, -0.55], [-2, 0.55], [2, 0.55]].map(([x, z]) => p3Mesh(p3Box(0.06, 0.94, 0.06), p3Std('#222', 0.4, 0.8), { p: [x, 0.47, z] })));
  DL.ftable.position.set(F[0] - 0.5, 0, -1.0); DL.ftable.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(DL.ftable);
  // the wirephoto machine (left end of the table): a drum with the sheet, a scanning head, a lamp
  DL.recvTex = dlFpCardTex('TRANSMISIÓN · LOS ÁNGELES → WASHINGTON', 3, 3.5); DL.archTex = dlFpCardTex('ARCHIVO FBI · FICHA DACTILAR', 3, 0);
  DL.wire = p3Group(p3Mesh(p3Box(0.9, 0.42, 0.6), p3Std('#2a2e2a', 0.4, 0.6), { p: [0, 0.21, 0] }), p3Mesh(p3Box(0.95, 0.05, 0.65), dlChrome(), { p: [0, 0.44, 0] }));
  DL.drum = p3Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.6, 32), new THREE.MeshStandardMaterial({ map: DL.recvTex, roughness: 0.6 }), { p: [0, 0.6, 0], r: [0, 0, Math.PI / 2] }); DL.wire.add(DL.drum);
  DL.wHead = p3Mesh(p3Box(0.06, 0.08, 0.2), p3Std('#111', 0.3, 0.8), { p: [0, 0.78, 0.06] }); DL.wire.add(DL.wHead, p3Rod([-0.4, 0.78, 0.1], [0.4, 0.78, 0.1], 0.01, dlChrome()));
  DL.wLamp = p3Mesh(p3Ball(0.03, 10, 8), dlGlow('#ff3020', 4), { p: [0.38, 0.47, 0.25] }); DL.wire.add(DL.wLamp); DL.wire.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  DL.wire.position.set(F[0] - 2.0, 0.98, -1.1); scene.add(DL.wire);
  DL.recv = dlSheet(DL.recvTex, 0.66, 0.44); scene.add(DL.recv); DL.arch = dlSheet(DL.archTex, 0.66, 0.44); scene.add(DL.arch);
  DL.idx = [dlSheet(dlIdxTex('EMPLEO · SOLICITUD', 'INSTALACIÓN MILITAR', 'CALIFORNIA', '1943', 81), 0.5, 0.31), dlSheet(dlIdxTex('DETENCIÓN', 'BEBER ALCOHOL', 'SIENDO MENOR DE EDAD', '1943', 82), 0.5, 0.31)];
  DL.idx.forEach((m: any) => scene.add(m)); DL.mag = dlMagnifier(); scene.add(DL.mag);
  DL.fbClock = dlWallClock(0.4); DL.fbClock.position.set(F[0] - 3.8, 3.4, -4.22); scene.add(DL.fbClock);
  DL.fbLights = [0, 1].map((i) => { const l = new THREE.PointLight('#e8f0ff', 14, 12, 1.4); l.position.set(F[0] - 3 + i * 5, 3.6, 0); scene.add(l); return l; });
  scene.add(...[-3, 2].map((x) => p3Mesh(p3Box(1.6, 0.08, 0.3), dlGlow('#eef4ff', 1.8), { p: [F[0] + x, 5.0, 0] })));
  // ===== VACANT LOT (x 240), seen from across the street: dirt and weeds, a rope cordon, police cars, officers, reporters, bungalows far away (overcast morning)
  const T = DL_LT; const lot = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), dlDirt()); lot.rotation.x = -Math.PI / 2; lot.position.set(T[0], 0.01, -16); lot.receiveShadow = true; scene.add(lot);
  const lr = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), dlAsphalt()); lr.rotation.x = -Math.PI / 2; lr.position.set(T[0], 0.012, 4); lr.receiveShadow = true; scene.add(lr);
  scene.add(p3Mesh(p3Box(60, 0.15, 1.6), walkM, { p: [T[0], 0.08, -1.6] }));
  for (let i = 0; i < 9; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 8), dlWood('post', '0.4, 0.3, 0.2'), { p: [T[0] - 8 + i * 2, 0.5, -4] }));
  scene.add(p3Mesh(p3Box(16, 0.02, 0.02), p3Std('#e8e0c8', 0.8), { p: [T[0], 0.85, -4] }));
  for (let i = 0; i < 6; i++) { const x = T[0] - 22 + i * 9, b = p3Mesh(p3Box(6, 3.2, 6), dlPlaster('bung' + (i % 3), ['0.75, 0.7, 0.6', '0.62, 0.64, 0.58', '0.7, 0.6, 0.52'][i % 3]), { p: [x, 1.6, -34] }); b.castShadow = true; scene.add(b);
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.01, 4.6, 1.6, 4, 1), p3Std('#4a3a30', 0.85), { p: [x, 4.0, -34], r: [0, Math.PI / 4, 0], s: [1, 1, 1.2] })); }
  for (let i = 0; i < 4; i++) { const x = T[0] - 18 + i * 12; scene.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.13, 8, 8), dlWood('pole', '0.35, 0.25, 0.16'), { p: [x, 4, -1.2] }), p3Mesh(p3Box(1.6, 0.08, 0.08), dlWood('pole', '0.35, 0.25, 0.16'), { p: [x, 7.4, -1.2] })); }
  DL.pcars = [0, 1].map((i) => { const c = dlCar('#141416', true); c.position.set(T[0] - 3 + i * 7.5, 0, 1.6 + i * 0.6); c.rotation.y = i ? 0.2 : -0.1; scene.add(c); return c; });
  DL.pGlow = [0, 1].map(() => { const h = dlHalo('255,40,30', [0, 0, 0], 1.6, 0.9); scene.add(h); return h; });
  // ===== INVESTIGATION ROOM (x 320): cork board with map, papers, faceless lead cards and strings; forensic table with the envelope and the letter
  const B = DL_BD; const bfl = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), dlBoards('bfl', '0.26, 0.18, 0.12', false, 0.16)); bfl.rotation.x = -Math.PI / 2; bfl.position.set(B[0], 0.005, 0); bfl.receiveShadow = true; scene.add(bfl);
  scene.add(p3Mesh(p3Box(16, 6, 0.3), dlPlaster('bwall', '0.4, 0.38, 0.34'), { p: [B[0], 3, -4] }));
  scene.add(p3Mesh(p3Box(5.2, 2.8, 0.06), dlCork(), { p: [B[0], 2.3, -3.82] }), p3Mesh(p3Box(5.4, 3.0, 0.04), dlWood('bframe', '0.3, 0.16, 0.07'), { p: [B[0], 2.3, -3.86] }));
  DL.bMap = p3Mesh(new THREE.PlaneGeometry(1.75, 1.12), new THREE.MeshStandardMaterial({ map: dlUsMapTex(), roughness: 0.8 }), { p: [B[0] - 1.45, 2.75, -3.77] }); scene.add(DL.bMap);
  const BH = [['¿QUIÉN', 'ERA ELLA?'], ['NUEVAS', 'PISTAS'], ['SIN', 'RESPUESTAS']];
  [[-0.1, 3.0, 0.05], [2.0, 1.55, -0.08], [-1.9, 1.5, 0.1]].forEach(([x, y, r], i) => scene.add(p3Mesh(new THREE.PlaneGeometry(0.6, 0.82), dlSheetM(dlPaperTex(BH[i], 'JAN. 1947', 70 + i)), { p: [B[0] + x, y, -3.77], r: [0, 0, r] })));
  const SUS: number[][] = [[0.6, 2.95], [1.55, 3.1], [2.15, 2.4], [0.9, 1.6], [-0.6, 1.5]];
  DL.sus = SUS.map(([x, y], i) => { const m = p3Mesh(new THREE.PlaneGeometry(0.42, 0.53), new THREE.MeshStandardMaterial({ map: dlSusTex(i), roughness: 0.85 }), { p: [B[0] + x, y, -3.76], r: [0, 0, (i % 2 ? 1 : -1) * 0.05] }); scene.add(m); return m; });
  DL.susP = SUS.map(([x, y]) => [B[0] + x, y, -3.74] as Vec3); DL.hub = [B[0] + 0.95, 2.35, -3.74] as Vec3;
  DL.hubCard = p3Mesh(new THREE.PlaneGeometry(0.46, 0.34), new THREE.MeshStandardMaterial({ map: dlTex(300, 220, (c) => { dlAged(c, 300, 220, '#efe6d0', 91); c.setLineDash([10, 8]); c.strokeStyle = '#7a1818'; c.lineWidth = 4; c.strokeRect(14, 14, 272, 192); dlTxt(c, 'ASESINO', 150, 80, 40, '#7a1818', 900, 'center', DL_MONO); dlTxt(c, '?', 150, 150, 70, '#7a1818', 900, 'center', DL_FONT); }), roughness: 0.85 }), { p: [B[0] + 0.95, 2.35, -3.755] }); scene.add(DL.hubCard);
  DL.strings = DL.susP.map((p: Vec3) => { const m = p3Rod(DL.hub, p, 0.006, new THREE.MeshStandardMaterial({ color: '#b3121c', roughness: 0.6 })); scene.add(m); return m; });
  DL.xs = DL.susP.map((p: Vec3) => { const s = dlSprite(dlTex(128, 128, (c) => { c.strokeStyle = '#d11a24'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, 20); c.lineTo(108, 108); c.moveTo(108, 20); c.lineTo(20, 108); c.stroke(); }), 0.4, 0.4, false); s.position.set(p[0], p[1], p[2] + 0.03); scene.add(s); return s; });
  DL.pins = p3Swarm(12, p3Ball(0.025, 8, 6), p3Std('#c41a1a', 0.3)); [...SUS.map(([x, y]) => [x, y + 0.24]), [-2.05, 3.2], [-1.0, 2.4], [-0.5, 3.05], [0.95, 2.52]].forEach(([x, y], i) => DL.pins.put(i, B[0] + x, y, -3.72, 1)); for (let i = 9; i < 12; i++) DL.pins.hide(i); DL.pins.done(); scene.add(DL.pins);
  DL.btable = p3Group(p3Mesh(p3Box(2.8, 0.08, 1.4), dlWood('btab', '0.3, 0.16, 0.08'), { p: [0, 0.94, 0] }), ...[[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].map(([x, z]) => p3Mesh(p3Box(0.08, 0.94, 0.08), dlWood('btab', '0.3, 0.16, 0.08'), { p: [x, 0.47, z] })));
  DL.btable.position.set(B[0], 0, -0.4); DL.btable.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(DL.btable);
  const blp = dlLamp('#2a2a2a'); blp.position.set(B[0] - 1.15, 0.98, -0.9); scene.add(blp);
  DL.env = dlSheet(dlEnvTex(), 0.42, 0.25); scene.add(DL.env); DL.letter = dlSheet(dlLetterTex(), 0.5, 0.69); scene.add(DL.letter);
  DL.brush = p3Group(p3Rod([0, 0, 0], [0.22, 0, 0], 0.01, dlWood('brush', '0.2, 0.1, 0.05')), p3Mesh(new THREE.CylinderGeometry(0.025, 0.012, 0.07, 12), p3Std('#1a1a1a', 0.9), { p: [0.25, 0, 0], r: [0, 0, Math.PI / 2] })); scene.add(DL.brush);
  DL.cmpA = dlSheet(dlFpCardTex('HUELLA · CARTA ANÓNIMA', 9, 1.2), 0.6, 0.4); DL.cmpB = dlSheet(dlFpCardTex('ARCHIVO FBI', 4, 0), 0.6, 0.4); scene.add(DL.cmpA, DL.cmpB);
  DL.lampBeam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.3, 32, 1, true), dlBeamM('#ffe0a8', 0.05)); scene.add(DL.lampBeam);
  // ===== shared: dust in light, question marks, document stack
  DL.dust = p3Swarm(160, p3Ball(0.006, 4, 3), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: 0.6, toneMapped: false })); scene.add(DL.dust);
  DL.qmarks = Array.from({ length: 5 }, (_, i) => { const s = dlSprite(dlTex(128, 160, (c) => { c.shadowColor = '#ff3b3b'; c.shadowBlur = 18; dlTxt(c, '?', 64, 84, 130, '#ffe9c8', 900, 'center', DL_SERIF); }), 0.5, 0.62, false); scene.add(s); return s; });
  DL.docs = p3Swarm(36, new THREE.PlaneGeometry(0.42, 0.56), dlSheetM(dlPaperTex(['', ''], '', 3, false))); scene.add(DL.docs);
  return st;
};

// ---- per-frame helpers
// sky: 'night' (blue-black), 'dusk' (amber sky, Hollywood dream), 'day' (overcast morning)
const dlSky = (mode: 'night' | 'dusk' | 'day' | 'in') => { const s = DL.st.scene, f = s.fog as THREE.FogExp2;
  const M: any = { night: ['#05070c', '#0d121c', 0.03, '#4a5878', 0.45, '#9fb2e0', 1.0], dusk: ['#c0704a', '#8a5a4a', 0.02, '#e0a080', 0.8, '#ffb070', 1.8], day: ['#9aa3a8', '#a6adb0', 0.018, '#c8d0d8', 1.4, '#e8ecf0', 1.6], in: ['#07080a', '#0d0e12', 0.012, '#5a5040', 0.35, '#9fb2e0', 0] }[mode];
  (s.background as THREE.Color).set(M[0]); f.color.set(M[1]); f.density = M[2]; DL.hemi.color.set(M[3]); DL.hemi.intensity = M[4]; DL.moon.color.set(M[5]); DL.moon.intensity = M[6];
  DL.sun.visible = mode === 'dusk'; };
const dlRest = (t: number) => {
  for (const o of [DL.eliz, ...DL.dets, ...DL.cops, ...DL.press, ...DL.techs, ...DL.walkers, DL.carMove, DL.cal, DL.nameCard, ...DL.papers, DL.recv, DL.arch, ...DL.idx, DL.mag, DL.env, DL.letter, DL.brush, DL.cmpA, DL.cmpB]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  for (const s of [DL.fly, DL.rain, DL.docs, DL.pages, DL.dust, DL.lampBeam]) s.visible = false;
  for (const s of [...DL.qmarks, ...DL.xs, ...DL.carBeams, ...DL.flashes, DL.drawerGlow]) s.visible = false;
  DL.key.intensity = 0; DL.st.grade.uniforms.uGray.value = 0; dlSky('night'); DL.fogs.forEach((s: THREE.Sprite) => (s.visible = false));
  DL.lamps.forEach((h: THREE.Sprite, i: number) => dlOp(h, 0.7 + 0.08 * Math.sin(t * 5 + i * 2) * Math.sin(t * 2.3 + i)));
  DL.neons.forEach((h: THREE.Sprite, i: number) => dlOp(h, 0.4 + (i === 1 && Math.sin(t * 9) > 0.85 ? -0.3 : 0)));
  DL.folder.visible = true; DL.folder.position.set(...dlOf(-0.15, 0.985, -1.2)); DL.folder.rotation.set(0, 0.08, 0); DL.cover.rotation.z = 0; DL.caseTex.paint('||');
  DL.ofClock.set('09:10'); DL.fbClock.set('10:02'); DL.drawer.position.z = -4.2 - 0.6; DL.drum.rotation.x = 0; DL.wHead.position.x = 0;
  DL.strings.forEach((s: any) => (s.visible = true)); DL.blindLight.intensity = 60; DL.deskLight.intensity = 6;
  DL.pGlow.forEach((h: THREE.Sprite, i: number) => { const P = DL.pcars[i].position; h.position.set(P.x + 0.2, 1.62, P.z); dlOp(h, Math.max(0, Math.sin(t * 7 + i * 2)) * 0.9); });
};
// camera with a tiny handheld drift; the moon's shadow box follows the target; street-lamp lights follow the target along the street
const dlLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0, shake = 0) => {
  DL.st.look([pos[0] + Math.sin(t * 0.7) * 0.02 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 0.9) * 0.015 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
  DL.moon.position.set(target[0] - 14, target[1] + 30, target[2] + 8); DL.moon.target.position.set(...target);
  const z0 = Math.round((4 - target[2]) / 8); DL.lampLights.forEach((l: THREE.PointLight, i: number) => { const k = Math.max(0, z0 + i - 1), s = k % 2 ? 1 : -1; l.position.set(s * 7.8 - s * 1.1, 5.2, 4 - k * 8); l.intensity = target[0] < 40 ? 26 : 0; });
};
const dlFogAt = (t: number, z: number, k = 1, x0 = 0, y = 1.2, op = 0.4) => DL.fogs.forEach((s: THREE.Sprite, i: number) => { s.visible = k > 0.01; s.position.set(x0 + ((i * 0.618) % 1 - 0.5) * 16 + Math.sin(t * 0.15 + i) * 2.5, y + (i % 3) * 0.9, z - (i * 0.381 % 1) * 40);
  (s.material as THREE.SpriteMaterial).opacity = op * k; });
const dlRain = (t: number, c: Vec3, k = 1, R = 22) => { const Rn = DL.rain; Rn.visible = k > 0.01; if (!Rn.visible) return;
  for (let i = 0; i < 600; i++) { const ph = dlFr(t * 1.6 + i * 0.754877); Rn.put(i, c[0] + (dlFr(i * 0.618034) - 0.5) * R, c[1] + 11 - ph * 11, c[2] + (dlFr(i * 0.381966) - 0.5) * R, 1, 1, 1, 0.12, 0, 0); } Rn.done(); };
const dlAt = (who: any, p: Vec3, ry = 0, pose: DlPose = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
const dlFlat = (m: THREE.Object3D, p: Vec3, r = 0, lift = 0) => { m.visible = true; m.position.set(p[0], p[1] + 0.004 + lift, p[2]); m.rotation.set(-Math.PI / 2, 0, r); };
const dlQ = (t: number, i: number, p: Vec3, k: number, sz = 0.5) => { const q = DL.qmarks[i]; dlOp(q, k); q.position.set(p[0], p[1] + 0.05 * Math.sin(t * 2 + i), p[2]); q.scale.set(sz * k, sz * 1.24 * k, 1); };
// a car driving along the street (x lane, from z0 to z1 over time), with its headlight glows
const dlDrive = (t: number, x: number, z: number, dir = -1) => { const c = DL.carMove; c.visible = true; c.position.set(x, 0, z); c.rotation.y = dir < 0 ? Math.PI / 2 : -Math.PI / 2;
  DL.carBeams.forEach((h: THREE.Sprite, i: number) => { dlOp(h, 0.85); h.position.set(x + (i ? 0.62 : -0.62) * (dir < 0 ? 1 : -1), 0.74, z + dir * 2.45); }); };
// dust motes in a light cone around c
const dlDust = (t: number, c: Vec3, R = 1.2, H = 1.4) => { const D = DL.dust; D.visible = true; for (let i = 0; i < 160; i++) { const ph = dlFr(t * 0.03 + i * 0.618034);
  D.put(i, c[0] + (dlFr(i * 0.754877) - 0.5) * R * 2 + Math.sin(t * 0.3 + i) * 0.05, c[1] + ph * H, c[2] + (dlFr(i * 0.569840) - 0.5) * R * 2, 1); } D.done(); };
// the folder: open 0..1 (cover flips to the left), inner page state 'victim|killer|stamp'
const dlFolder = (p: Vec3, open: number, page = '||', ry = 0.08) => { DL.folder.visible = true; DL.folder.position.set(...p); DL.folder.rotation.set(0, ry, 0); DL.cover.rotation.z = Math.PI * p3Smooth(p3Clamp(open)) * 0.985; DL.caseTex.paint(page); };
// a lamp key light from above onto a point
const dlKey = (p: Vec3, k = 60, from: Vec3 = [-0.6, 2.2, 0.3], angle = 0.55) => { DL.key.intensity = k; DL.key.angle = angle; DL.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); DL.key.target.position.set(...p); };
// flying newspapers
const dlFly = (t: number, c: Vec3, t0: number, spread = 6, n = 80) => { const F = DL.fly; F.visible = t > t0; if (!F.visible) return;
  for (let i = 0; i < 80; i++) { if (i >= n) { F.hide(i); continue; } const age = t - t0 - i * 0.025; if (age < 0) { F.hide(i); continue; } const a = i * 2.399963, r = Math.min(spread, age * (2 + (i % 5)));
    F.put(i, c[0] + Math.cos(a) * r, c[1] + 1.5 + Math.sin(age * 2 + i) * 0.8 + (i % 7) * 0.3, c[2] + Math.sin(a) * r * 0.6 - age * 0.5, 1, 1, 1, age * 3 + i, age * 2 + i * 0.7, age * 1.6); } F.done(); };
// calendar pages blowing away (years passing)
const dlPages = (t: number, c: Vec3, t0: number) => { const P = DL.pages; P.visible = t > t0; if (!P.visible) return;
  for (let i = 0; i < 60; i++) { const age = t - t0 - i * 0.09; if (age < 0) { P.put(i, c[0], c[1] + 0.002 * i, c[2], 1, 1, 1, -Math.PI / 2, 0, 0); continue; }
    P.put(i, c[0] + age * (1.2 + dlFr(i * 0.618) * 1.5), c[1] + age * (0.9 + dlFr(i * 0.38)) , c[2] - age * 0.6 * dlFr(i * 0.77), 1, 1, 1, -Math.PI / 2 + age * 3, age * 2, age * 4); } P.done(); };
const dlShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = dlInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const DL_TESTS = [
  { id: 'test-street', fn(t: number, u: number) { dlFogAt(t, -20, 1); dlDrive(t, 2.4, 10 - u * 14); dlLook([3.5, 2.2, 12 - u * 3], [-1, 3, -20], 40, t); } },
  { id: 'test-dusk', fn(t: number, u: number) { dlSky('dusk'); dlAt(DL.eliz, [-8.2, 0.16, -10 - u * 3], Math.PI, { t, walk: 1 }); dlAt(DL.walkers[0], [-8.6, 0.16, -16], 0, { t, walk: 1 }); dlLook([-4.5, 1.7, -3], [-8.4, 2.4, -13], 40, t); } },
  { id: 'test-office', fn(t: number, u: number) { dlSky('in'); dlFolder(dlOf(-0.15, 0.985, -1.2), u, 'ELIZABETH SHORT||'); dlAt(DL.dets[0], dlOf(0.4, 0, -2.4), 0, { sit: 0, aR: [0.6, 0, 0.8] }); dlDust(t, dlOf(0.5, 0.9, -1.6));
    dlLook(dlOf(1.8, 2.3, 2.4), dlOf(-0.1, 1.0, -1.3), 40, t); } },
  { id: 'test-folder', fn(t: number, u: number) { dlSky('in'); dlFolder(dlOf(-0.15, 0.985, -1.2), 1, '?||'); dlLook(dlOf(-0.2, 2.1, -0.6), dlOf(-0.3, 0.98, -1.25), 36, t); } },
  { id: 'test-fbi', fn(t: number, u: number) { dlSky('in'); DL.drum.rotation.x = t * 4; DL.wHead.position.x = -0.25 + 0.5 * dlFr(t * 0.2); dlFlat(DL.recv, dlFb(-0.6, 0.98, -0.9), 0.1); dlFlat(DL.arch, dlFb(0.3, 0.98, -0.95), -0.08);
    dlAt(DL.techs[0], dlFb(-0.4, 0, -2.1), 0, { aR: [0.7, 0, 0.9], head: [0.4, 0] }); dlAt(DL.techs[1], dlFb(1.4, 0, -0.2), -2.4, {}); dlLook(dlFb(1.5, 2.6, 3.4), dlFb(-0.5, 1.2, -1.8), 42, t); } },
  { id: 'test-drawer', fn(t: number, u: number) { dlSky('in'); DL.drawer.position.z = -4.8 + 0.9 * u; dlOp(DL.drawerGlow, 0.6); DL.drawerGlow.position.set(DL.drawer.position.x, DL.drawer.position.y + 0.2, DL.drawer.position.z + 0.3);
    dlLook(dlFb(3.8, 2.4, -2.0), dlFb(3.1, 1.6, -3.9), 40, t); } },
  { id: 'test-lot', fn(t: number, u: number) { dlSky('day'); DL.cops.forEach((c: any, i: number) => dlAt(c, dlLt(-5 + i * 2.6, 0.16, -2.6 - (i % 2)), 0.3 * i, { aR: [0.7, 0, 1.2] })); DL.press.forEach((p: any, i: number) => dlAt(p, dlLt(4 + i * 1.5, 0.16, -0.8), Math.PI * 0.9, { aR: [1.2, 0, 1.4], aL: [1.2, 0, 1.4] }));
    dlLook(dlLt(-2, 2.2, 14), dlLt(0, 1.2, -4), 40, t); } },
  { id: 'test-board', fn(t: number, u: number) { dlSky('in'); dlKey(dlBd(0, 1, -0.4), 50); dlFlat(DL.env, dlBd(-0.4, 0.98, -0.3), 0.2); dlFlat(DL.letter, dlBd(0.35, 0.98, -0.35), -0.1); DL.xs.forEach((x: any, i: number) => dlOp(x, i % 2 ? 0.9 : 0));
    dlLook(dlBd(0.6, 2.0, 3.6), dlBd(0.3, 2.0, -3.5), 42, t); } },
  { id: 'test-table', fn(t: number, u: number) { dlSky('in'); dlKey(dlBd(0, 1, -0.4), 50); dlFlat(DL.env, dlBd(-0.4, 0.98, -0.3), 0.2); dlFlat(DL.letter, dlBd(0.35, 0.98, -0.35), -0.1); DL.mag.visible = true; DL.mag.position.set(...dlBd(0.3, 1.2, -0.2)); DL.mag.rotation.set(-1.2, 0, 0.4);
    dlFlat(DL.cmpA, dlBd(-0.9, 0.98, 0.0), 0.05); dlFlat(DL.cmpB, dlBd(1.0, 0.98, 0.0), -0.05); dlLook(dlBd(0.2, 2.2, 1.6), dlBd(0, 1.0, -0.3), 40, t); } },
];

dlShots(DL_TESTS as any[], (t, u, shot: any, s) => { dlRest(t); shot.fn(t, u, s); });
