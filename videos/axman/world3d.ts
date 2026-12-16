// World of "El Hombre del Hacha: la noche en que Nueva Orleans respondió con jazz" (3D). Every name starts with "ax".
// Sets (one scene, far apart): STREET of 1919 New Orleans (origin, street along -z), PARLOR with the gramophone (x 80),
// NEWSROOM (x 160), JAZZ SALON (x 240), INVESTIGATION table (x 320), COURTROOM (x 400).
// People are jointed figures (hips, knees, shoulders, elbows) with simple faces; the killer is only ever a black silhouette.
const AX: any = {};
const AX_ST: Vec3 = [0, 0, 0], AX_RM: Vec3 = [80, 0, 0], AX_NR: Vec3 = [160, 0, 0], AX_JZ: Vec3 = [240, 0, 0], AX_IN: Vec3 = [320, 0, 0], AX_CT: Vec3 = [400, 0, 0];
const axFr = (x: number) => x - Math.floor(x);
const axAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const axMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const AX_SERIF = "Georgia, 'DejaVu Serif', serif", AX_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const axTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const axTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = AX_SERIF) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// old paper: warm base, fibers, foxing spots, darker edges
const axAged = (c: CanvasRenderingContext2D, w: number, h: number, base = '#e9dcc0', seed = 1) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 220; i++) { const k = axFr(Math.sin(i * 12.9898 + seed) * 43758.5); c.fillStyle = `rgba(110,80,40,${0.02 + k * 0.05})`; c.fillRect(axFr(i * 0.754877 + seed) * w, axFr(i * 0.569840 + seed * 0.3) * h, 1 + k * 2, 1 + k * 2); }
  for (let i = 0; i < 14; i++) { const x = axFr(i * 0.618 + seed) * w, y = axFr(i * 0.382 + seed * 0.7) * h, r = 6 + axFr(i * 0.91) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(140,95,40,0.22)'); g.addColorStop(1, 'rgba(140,95,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); e.addColorStop(0, 'rgba(90,60,20,0)'); e.addColorStop(1, 'rgba(90,60,20,0.38)'); c.fillStyle = e; c.fillRect(0, 0, w, h);
};
const axLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22, col = '#6e6352', hgt = 6) => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.07, hgt); } };

// ---- materials
const axGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const axStreet = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.1 }), 'ax-street', { bump: 0.045,
  roughness: 'roughnessFactor = mix(0.7, 0.05, p3Rough);', color: `
  vec2 p = p3World.xz * vec2(2.2, 4.4); p.x += step(1.0, mod(floor(p.y), 2.0)) * 0.5; vec2 f = fract(p), id = floor(p);
  float e = min(min(f.x, 1.0 - f.x) * 2.0, min(f.y, 1.0 - f.y)); float brick = smoothstep(0.03, 0.14, e);
  vec3 c = mix(vec3(0.05, 0.04, 0.035), vec3(0.32, 0.2, 0.14) * (0.7 + 0.5 * p3H1(id)), brick) * (0.85 + 0.25 * p3N(p3World.xz * 24.0));
  float mud = smoothstep(0.55, 0.8, p3F(p3World.xz * 0.25)); c = mix(c, vec3(0.08, 0.07, 0.06), mud * 0.6);
  p3Rough = max(smoothstep(0.42, 0.62, p3F(p3World.xz * 0.35 + 3.0)), 0.4 * (1.0 - brick)); c *= mix(1.0, 0.55, p3Rough); diffuseColor.rgb = c; p3Ht = brick * (0.6 + 0.4 * p3H1(id));` });
const axBoards = (key: string, base: string, vertical = false, w = 0.18) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), 'ax-boards-' + key, { bump: 0.02, color: `
  vec2 q = ${vertical ? 'vec2(p3World.x + p3World.z, p3World.y)' : 'vec2(p3World.y, p3World.x + p3World.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 6.0)) * 0.5 + p3N(vec2(q.x * 80.0, q.y * 3.0)) * 0.5; float peel = smoothstep(0.62, 0.75, p3F(q * 1.3 + id));
  vec3 c = vec3(${base}) * (0.7 + 0.35 * p3H1(vec2(id, 1.0))) * (0.8 + 0.3 * grain); c = mix(c, vec3(0.32, 0.24, 0.17), peel * 0.7); c *= 1.0 - 0.6 * seam;
  diffuseColor.rgb = c; p3Ht = grain * 0.4 - seam + peel * 0.3;` });
const axWood = (key: string, base: string, sc = 6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), 'ax-wood-' + key, { bump: 0.006, roughness: 'roughnessFactor = mix(0.25, 0.6, p3Rough);', color: `
  vec2 p = p3World.xz + p3World.zy * 0.4 + p3World.xy * 0.2; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.4) * ${sc.toFixed(1)});
  vec3 c = vec3(${base}) * (0.7 + 0.35 * smoothstep(0.15, 0.85, rings)) * (0.9 + 0.15 * p3N(p * 30.0)); p3Rough = p3N(p * 4.0); diffuseColor.rgb = c; p3Ht = rings * 0.3;` });
const axPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 }), 'ax-plaster-' + key, { bump: 0.02, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.8), f = p3N(p * 22.0); float stain = smoothstep(0.55, 0.8, p3F(p * vec2(1.6, 0.4) + 4.0)) * smoothstep(3.5, 0.5, p3World.y - ${'0.0'});
  vec3 c = vec3(${base}) * (0.75 + 0.35 * n) * (0.9 + 0.15 * f); c *= 1.0 - 0.35 * stain; diffuseColor.rgb = c; p3Ht = n * 0.6 + f * 0.4;` });
// damask wallpaper for the parlor
const axPaper = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), 'ax-wallpaper', { bump: 0.004, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y) * vec2(3.0, 2.4); vec2 f = fract(p) - 0.5; float d = length(f * vec2(1.0, 0.7)); float m = smoothstep(0.32, 0.28, d) - smoothstep(0.2, 0.16, d) + smoothstep(0.08, 0.04, d);
  float stripe = step(0.48, abs(fract(p.x * 0.5) - 0.5)); vec3 c = mix(vec3(0.22, 0.09, 0.08), vec3(0.42, 0.24, 0.12), clamp(m, 0.0, 1.0) * 0.8 + stripe * 0.2) * (0.8 + 0.25 * p3F(p * 0.3));
  diffuseColor.rgb = c; p3Ht = m;` });
const axBrass = () => AX.brass = AX.brass || new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: 0.22, metalness: 1.0 });
const axLeather = (c = '#3b2416') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'ax-leather-' + c, { bump: 0.01, color: `
  float n = p3N(p3World.xy * 60.0 + p3World.zy * 40.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.3 * n); p3Ht = n;` });
const axCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), 'ax-cloth-' + key, { bump: 0.004, color: `
  vec3 q = p3World * 34.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; float fold = p3N(vec2(p3World.x * 3.0 + p3World.z * 3.0, p3World.y * 1.2)); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.12 * w + 0.18 * fold); p3Ht = w * 0.3 + fold;` });
const axSheetM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
const axSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), axSheetM(tex)); m.castShadow = true; m.receiveShadow = true; return m; };

// ---- light sprites
const axSprite = (tex: THREE.Texture, w: number, h: number, additive = true, depth = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(w, h, 1); return s; };
const axSoftT: Record<string, THREE.Texture> = {};
const axSoft = (rgb: string, core = 1) => axSoftT[rgb + core] = axSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const axHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = axSprite(axSoft(rgb, core), size, size); s.position.set(...p); return s; };
const axOp = (s: THREE.Sprite, op: number) => { s.visible = op > 0.01; (s.material as THREE.SpriteMaterial).opacity = op; };
const axBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// fog banks: big soft gray sprites drifting (normal blending, low opacity)
const axFogT = () => AX.fogT = AX.fogT || p3Paint(256, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 30 + axFr(i * 0.618) * 196, y = 40 + axFr(i * 0.382) * 50, r = 30 + axFr(i * 0.77) * 40;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,135,160,0.16)'); g.addColorStop(1, 'rgba(120,135,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });

// ---- people: jointed figures. pose({ walk, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean })
type AxPose = { walk?: number; run?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number };
const axPerson = (o: { coat: string; pants?: string; skin?: string; hat?: 'fedora' | 'boater' | 'cap' | 'cloche' | 'none'; hatC?: string; woman?: boolean; dress?: string; long?: boolean; s?: number; dark?: boolean }) => {
  const black = p3Std('#050507', 0.7), skin = o.dark ? black : p3Std(o.skin || '#c99a74', 0.55), coat = o.dark ? black : axCloth(o.coat), pants = o.dark ? black : axCloth(o.pants || '#1d1d22'), shoe = o.dark ? black : p3Std('#120c08', 0.3, 0.2);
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
  if (o.woman) body.add(p3Mesh(new THREE.CylinderGeometry(0.19, o.long ? 0.36 : 0.3, o.long ? 0.86 : 0.6, 22, 1), axCloth(o.dress || o.coat, 'dress' + (o.dress || o.coat)), { p: [0, o.long ? 0.5 : 0.62, 0], s: [1, 1, 0.8] }));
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
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, legR: R, legL: L, pose(p: AxPose = {}) {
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
// the killer: a tall long-coated black silhouette, never a face
const axShadowMan = () => { const g = axPerson({ coat: '#000', hat: 'fedora', long: true, dark: true, s: 1.08 }); return g; };

// ---- props
const axGramophone = () => { const wood = axWood('gram', '0.42, 0.2, 0.09', 9), brass = axBrass();
  const box = p3Mesh(p3Box(0.5, 0.22, 0.5), wood, { p: [0, 0.11, 0] }); const plate = new THREE.Group(); plate.position.set(0, 0.23, 0);
  const rec = p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 40), axSheetM(axTex(256, 256, (c) => { c.fillStyle = '#0b0b0b'; c.fillRect(0, 0, 256, 256); for (let r = 30; r < 128; r += 3) { c.strokeStyle = r % 2 ? '#1c1c1c' : '#090909'; c.lineWidth = 2; c.beginPath(); c.arc(128, 128, r, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = '#b3262d'; c.beginPath(); c.arc(128, 128, 30, 0, Math.PI * 2); c.fill(); axTxt(c, 'JAZZ', 128, 128, 18, '#f0d9a0', 900); })), {}); plate.add(rec);
  const arm = new THREE.Group(); arm.position.set(0.2, 0.26, -0.18); arm.add(p3Rod([0, 0, 0], [-0.12, 0.02, 0.2], 0.01, brass), p3Mesh(p3Box(0.03, 0.04, 0.05), brass, { p: [-0.12, 0.0, 0.2] }));
  const neck = p3Tube([[0.2, 0.27, -0.18], [0.22, 0.45, -0.2], [0.18, 0.62, -0.12]], 0.025, brass);
  const horn = p3Mesh(new THREE.LatheGeometry(Array.from({ length: 16 }, (_, i) => new THREE.Vector2(0.025 + Math.pow(i / 15, 2.6) * 0.32, i * 0.045)), 40), new THREE.MeshStandardMaterial({ color: '#d4a74e', roughness: 0.2, metalness: 1, side: THREE.DoubleSide }), { p: [0.18, 0.62, -0.12], r: [-1.0, 0, 0.2] });
  const g = p3Group(box, plate, arm, neck, horn); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { pose(t: number, play: number) { plate.rotation.y = -t * 3.4 * play; arm.rotation.y = 0.5 * (1 - play); } }); };
const axTrumpet = () => { const b = axBrass(); return p3Group(p3Rod([0, 0, -0.18], [0, 0, 0.22], 0.012, b), p3Mesh(new THREE.LatheGeometry(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(0.012 + Math.pow(i / 9, 3) * 0.07, i * 0.016)), 24), new THREE.MeshStandardMaterial({ color: '#d9b25a', roughness: 0.18, metalness: 1, side: THREE.DoubleSide }), { p: [0, 0, 0.22], r: [Math.PI / 2, 0, 0] }),
  p3Mesh(p3Box(0.03, 0.06, 0.12), b, { p: [0, 0.035, 0.02] }), p3Rod([0, -0.03, -0.12], [0, -0.03, 0.14], 0.009, b)); };
const axBass = () => { const w = axWood('bass', '0.5, 0.25, 0.1', 4); const shape = [[0, -0.9], [0.32, -0.85], [0.42, -0.6], [0.3, -0.25], [0.3, -0.05], [0.36, 0.2], [0.24, 0.42], [0, 0.46], [-0.24, 0.42], [-0.36, 0.2], [-0.3, -0.05], [-0.3, -0.25], [-0.42, -0.6], [-0.32, -0.85]];
  const bodyG = p3Extruded(shape, 0.22); bodyG.translate(0, 0, -0.11); const g = p3Group(p3Mesh(bodyG, w), p3Mesh(p3Box(0.06, 1.0, 0.05), p3Std('#120c08', 0.4), { p: [0, 0.9, 0.12] }), p3Mesh(p3Box(0.08, 0.16, 0.08), w, { p: [0, 1.45, 0.1] }),
    p3Rod([0, -1.0, 0], [0, -1.25, 0], 0.012, p3Std('#888', 0.3, 1)));
  for (let i = 0; i < 4; i++) g.add(p3Rod([-0.03 + i * 0.02, -0.6, 0.12], [-0.02 + i * 0.013, 1.38, 0.15], 0.003, p3Std('#ddd', 0.3, 1)));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const axPiano = () => { const w = axWood('piano', '0.12, 0.05, 0.03', 3), keysT = axTex(512, 64, (c) => { c.fillStyle = '#f1ead8'; c.fillRect(0, 0, 512, 64); for (let i = 0; i < 52; i++) { c.fillStyle = '#5a5248'; c.fillRect(i * 9.85, 0, 1, 64); }
  for (let i = 0; i < 52; i++) if ([1, 2, 4, 5, 6].includes(i % 7)) { c.fillStyle = '#111'; c.fillRect(i * 9.85 - 3, 0, 6, 38); } });
  const g = p3Group(p3Mesh(p3Box(1.5, 1.25, 0.55), w, { p: [0, 0.75, 0] }), p3Mesh(p3Box(1.5, 0.06, 0.32), w, { p: [0, 0.74, 0.42] }), p3Mesh(p3Box(1.42, 0.04, 0.22), new THREE.MeshStandardMaterial({ map: keysT, roughness: 0.3 }), { p: [0, 0.78, 0.43] }),
    p3Mesh(p3Box(0.1, 0.72, 0.3), w, { p: [-0.7, 0.36, 0.42] }), p3Mesh(p3Box(0.1, 0.72, 0.3), w, { p: [0.7, 0.36, 0.42] }), p3Mesh(p3Box(1.2, 0.35, 0.02), axGlow('#3a2412', 0.0), { p: [0, 1.05, 0.29] }));
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
const axDrums = () => { const shell = p3Std('#7a1a1a', 0.3, 0.3), head = p3Std('#e8e0cc', 0.7), chrome = p3Std('#cfd3da', 0.2, 1);
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.36, 30), shell, { p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.37, 30), head, { p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0], s: [1, 1.01, 1] }),
    p3Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 24), shell, { p: [0.36, 0.62, 0.25] }), p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 30), p3Std('#c9a04a', 0.25, 1), { p: [-0.38, 0.95, 0.2] }), p3Rod([-0.38, 0.95, 0.2], [-0.38, 0, 0.2], 0.012, chrome));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const axClock = () => { const w = axWood('clock', '0.3, 0.14, 0.06', 7); const face = AX.clockTex = axLive(256, 256, (c, k) => { const [h, m] = k.split(':').map(Number); c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#2a2018'; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; axTxt(c, ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92, 20, '#2a2018', 700); }
    const hand = (a: number, L: number, wd: number) => { c.strokeStyle = '#111'; c.lineWidth = wd; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); c.stroke(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 58, 8); hand(m / 60 * Math.PI * 2, 88, 5); c.fillStyle = '#111'; c.beginPath(); c.arc(128, 128, 7, 0, Math.PI * 2); c.fill(); });
  const pend = new THREE.Group(); pend.position.set(0, 1.55, 0.13); pend.add(p3Rod([0, 0, 0], [0, -0.7, 0], 0.008, axBrass()), p3Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 24), axBrass(), { p: [0, -0.72, 0], r: [Math.PI / 2, 0, 0] }));
  const g = p3Group(p3Mesh(p3Box(0.5, 2.1, 0.32), w, { p: [0, 1.05, 0] }), p3Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 }), { p: [0, 1.75, 0.165] }),
    p3Mesh(p3Box(0.36, 0.9, 0.02), new THREE.MeshStandardMaterial({ color: '#0b0d10', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.45 }), { p: [0, 1.15, 0.165] }), pend);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { pose(t: number, time: string) { pend.rotation.z = Math.sin(t * Math.PI) * 0.18; face.paint(time); } }); };
const axLamp = (shade = '#1f5a3a') => p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), axBrass(), {}), p3Rod([0, 0, 0], [0, 0.42, 0], 0.012, axBrass()),
  p3Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.16, 24, 1, true), new THREE.MeshStandardMaterial({ color: shade, roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), { p: [0, 0.44, 0] }), p3Mesh(p3Ball(0.04, 10, 8), axGlow('#ffe2a8', 6), { p: [0, 0.4, 0] }));
const axTypewriter = () => { const m = p3Std('#15171a', 0.3, 0.5); const g = p3Group(p3Mesh(p3Box(0.5, 0.13, 0.38), m, { p: [0, 0.065, 0] }), p3Mesh(p3Box(0.5, 0.1, 0.18), m, { p: [0, 0.18, -0.12], r: [0.5, 0, 0] }),
  p3Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 18), p3Std('#0a0a0a', 0.5), { p: [0, 0.27, -0.16], r: [0, 0, Math.PI / 2] }));
  const keys = p3Swarm(30, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), p3Std('#e8e2d0', 0.4)); for (let i = 0; i < 30; i++) keys.put(i, -0.2 + (i % 10) * 0.045, 0.15, 0.04 + Math.floor(i / 10) * 0.05, 1); keys.done(); g.add(keys);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return Object.assign(g, { keys }); };
const axAxe = () => p3Group(p3Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.85, 10), axWood('axe', '0.4, 0.25, 0.12'), { p: [0, 0.42, 0] }), p3Mesh(p3Extruded([[0, 0], [0.22, -0.05], [0.24, 0.16], [0, 0.1]], 0.03), p3Std('#55585e', 0.35, 0.9), { p: [0.02, 0.72, -0.015] }));

// ---- documents (canvas)
const axLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };
// the 1919 letter, with the public-domain text of the original (as printed in the press)
const AX_LETTER = ['Hell, March 13, 1919', 'Esteemed Mortal:', 'They have never caught me and they', 'never will. They have never seen me,', 'for I am invisible, even as the ether', 'that surrounds your earth...', 'Now, to be exact, at 12:15 (earthly', 'time) on next Tuesday night, I am', 'going to pass over New Orleans...', 'I am very fond of jazz music, and I', 'swear by all the devils in the nether', 'regions that every person shall be', 'spared in whose home a jazz band is', 'in full swing at the time I have just', 'mentioned...', 'The Axeman'];
const axLetterTex = () => axTex(900, 1240, (c) => { axAged(c, 900, 1240, '#e8dabb', 3);
  c.save(); c.rotate(-0.004); AX_LETTER.forEach((l, i) => { const last = i === AX_LETTER.length - 1, hi = /12:15|jazz/.test(l);
    axTxt(c, l, last ? 520 : 80, 110 + i * 66 + (i > 0 ? 30 : 0) + (last ? 40 : 0), last ? 64 : (i < 2 ? 42 : 38), hi ? '#5a1010' : '#2a1d12', last ? 'italic 700' : 'italic 400', last ? 'center' : 'left'); });
  c.strokeStyle = '#2a1d12'; c.lineWidth = 3; c.beginPath(); c.moveTo(380, 1200); c.bezierCurveTo(480, 1170, 600, 1225, 700, 1190); c.stroke(); c.restore(); });
const axEnvTex = () => axTex(600, 380, (c) => { axAged(c, 600, 380, '#d9c79f', 7); c.strokeStyle = 'rgba(90,60,30,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(300, 200); c.lineTo(600, 0); c.stroke();
  axTxt(c, 'Editor, Times-Picayune', 300, 270, 34, '#2a1d12', 'italic 400'); axTxt(c, 'New Orleans', 300, 315, 28, '#2a1d12', 'italic 400'); c.fillStyle = '#7a1818'; c.beginPath(); c.arc(300, 205, 30, 0, Math.PI * 2); c.fill(); });
const axPaperTex = (head: string[], date: string, seed: number, photo = true) => axTex(800, 1100, (c) => { axAged(c, 800, 1100, '#e3d8bf', seed);
  axTxt(c, 'THE TIMES-PICAYUNE', 400, 70, 66, '#141210', 900, 'center', '"Old English Text MT", ' + AX_SERIF); c.fillStyle = '#141210'; c.fillRect(30, 112, 740, 4); c.fillRect(30, 150, 740, 2);
  axTxt(c, date, 400, 132, 22, '#2a2520', 700, 'center', AX_SERIF); head.forEach((h, i) => axTxt(c, h, 400, 220 + i * 84, 76, '#0e0c0a', 900, 'center', AX_SERIF));
  const y0 = 220 + head.length * 84; if (photo) { c.fillStyle = '#2a2620'; c.fillRect(50, y0, 320, 380); const g = c.createLinearGradient(50, y0, 370, y0 + 380); g.addColorStop(0, 'rgba(200,190,170,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = g; c.fillRect(50, y0, 320, 380);
    c.fillStyle = '#16130f'; c.fillRect(120, y0 + 180, 60, 200); c.fillRect(230, y0 + 120, 90, 260); }
  for (let col = 0; col < (photo ? 1 : 2); col++) axLines(c, photo ? 400 : 50 + col * 370, y0, 340, 18, 21, '#5e5546', 6);
  for (let col = 0; col < 3; col++) axLines(c, 50 + col * 240, y0 + 420, 220, 10, 21, '#5e5546', 6); });
const axFileTex = (title: string, sub: string, stamp = '', photo = 'none', seed = 5) => axTex(800, 1040, (c) => { axAged(c, 800, 1040, '#e6dcc4', seed);
  c.fillStyle = '#c9a96a'; c.fillRect(0, 0, 800, 90); axTxt(c, title, 400, 48, 46, '#2a1d12', 900, 'center', AX_SERIF); axTxt(c, sub, 60, 140, 30, '#3a2c1e', 700, 'left', '"DejaVu Sans Mono", monospace');
  if (photo !== 'none') { c.strokeStyle = '#5a4a35'; c.lineWidth = 4; c.strokeRect(470, 180, 270, 330); if (photo === 'empty') { c.setLineDash([12, 10]); c.strokeRect(490, 200, 230, 290); c.setLineDash([]); axTxt(c, 'SIN', 605, 320, 44, '#7a1818', 900, 'center', AX_FONT); axTxt(c, 'FOTOGRAFÍA', 605, 372, 34, '#7a1818', 900, 'center', AX_FONT); }
    else { c.fillStyle = '#3a342b'; c.fillRect(480, 190, 250, 310); c.fillStyle = '#18150f'; c.beginPath(); c.arc(605, 300, 55, 0, Math.PI * 2); c.fill(); c.fillRect(545, 360, 120, 140); } }
  axLines(c, 60, 200, photo !== 'none' ? 380 : 680, 14, 26, '#6e6352', 7); axLines(c, 60, 580, 680, 12, 26, '#6e6352', 7);
  if (stamp) { c.save(); c.translate(400, 880); c.rotate(-0.18); c.globalAlpha = 0.85; c.strokeStyle = '#a3171f'; c.lineWidth = 10; c.strokeRect(-300, -62, 600, 124); axTxt(c, stamp, 0, 4, stamp.length > 12 ? 58 : 74, '#a3171f', 900, 'center', AX_FONT); c.restore(); } });
const axMapTex = () => axTex(1200, 1200, (c) => { axAged(c, 1200, 1200, '#e2d3b0', 9);
  c.strokeStyle = 'rgba(70,50,30,0.35)'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(100 + i * 44, 120); c.lineTo(60 + i * 46, 1100); c.stroke(); c.beginPath(); c.moveTo(80, 160 + i * 40); c.lineTo(1120, 140 + i * 42); c.stroke(); }
  c.strokeStyle = '#4f6f8f'; c.lineWidth = 60; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(-20, 980); c.bezierCurveTo(300, 760, 600, 1150, 900, 880); c.bezierCurveTo(1050, 760, 1150, 900, 1240, 820); c.stroke(); c.globalAlpha = 1;
  axTxt(c, 'NEW ORLEANS', 600, 90, 70, '#2a1d12', 900); axTxt(c, '1918 – 1919', 600, 160, 40, '#5a1010', 700); axTxt(c, 'MISSISSIPPI', 760, 1000, 34, '#2f4a66', 'italic 700'); });
const axSheetMusicTex = () => axTex(800, 1060, (c) => { axAged(c, 800, 1060, '#e7d6a8', 11); c.strokeStyle = '#3a1a10'; c.lineWidth = 10; c.strokeRect(30, 30, 740, 1000);
  axTxt(c, 'THE', 400, 140, 48, '#3a1a10', 900); axTxt(c, 'MYSTERIOUS', 400, 230, 92, '#5a1010', 900); axTxt(c, "AXMAN'S", 400, 340, 110, '#1a1410', 900); axTxt(c, 'JAZZ', 400, 470, 150, '#5a1010', 900);
  axTxt(c, "(Don't Scare Me Papa)", 400, 580, 40, '#3a1a10', 'italic 400'); c.strokeStyle = '#3a1a10'; c.lineWidth = 3; for (let s = 0; s < 3; s++) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(90, 680 + s * 100 + i * 12); c.lineTo(710, 680 + s * 100 + i * 12); c.stroke(); }
  for (let i = 0; i < 18; i++) { const x = 120 + i * 33, y = 680 + (i % 3) * 100 + ((i * 7) % 5) * 10; c.fillStyle = '#1a1410'; c.beginPath(); c.ellipse(x, y, 9, 7, -0.4, 0, Math.PI * 2); c.fill(); c.fillRect(x + 7, y - 36, 3, 36); }
  axTxt(c, 'NEW ORLEANS · 1919', 400, 990, 30, '#3a1a10', 700); });
const axCalTex = () => axLive(512, 600, (c, k) => { const [mo, yr] = k.split('|'); axAged(c, 512, 600, '#efe6d2', 13); c.fillStyle = '#7a1818'; c.fillRect(0, 0, 512, 140); axTxt(c, mo, 256, 74, 70, '#f4ead2', 900);
  axTxt(c, yr, 256, 300, 150, '#1a1410', 900); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { c.fillStyle = '#b9ab90'; c.fillRect(40 + j * 62, 430 + i * 36, 40, 20); } });
const axPhotoTex = (seed: number) => axTex(300, 360, (c) => { c.fillStyle = '#f0e9d8'; c.fillRect(0, 0, 300, 360); const g = c.createLinearGradient(0, 0, 300, 300); g.addColorStop(0, '#6e6455'); g.addColorStop(1, '#2a251e'); c.fillStyle = g; c.fillRect(20, 20, 260, 260);
  c.fillStyle = '#1a1712'; if (seed % 3 === 0) { c.fillRect(60, 120, 80, 160); c.fillRect(160, 80, 100, 200); c.beginPath(); c.moveTo(150, 80); c.lineTo(210, 30); c.lineTo(270, 80); c.fill(); } else if (seed % 3 === 1) { c.beginPath(); c.arc(150, 130, 50, 0, Math.PI * 2); c.fill(); c.fillRect(85, 180, 130, 100); } else { c.fillRect(30, 200, 240, 80); c.fillRect(70, 130, 60, 70); c.fillRect(170, 110, 70, 90); }
  axTxt(c, ['1918', 'S/N', '1919', 'CASO', '?', 'N.O.'][seed % 6], 150, 320, 32, '#3a2c1e', 'italic 700'); });

// ---- the set
const axInit = (w: World) => {
  if (AX.st) return AX.st;
  const st = AX.st = p3Stage(w, { finish: { sat: 1.05, curve: 0.5, vignette: 0.95, grain: 0.035 }, far: 600 }), scene = st.scene;
  scene.background = new THREE.Color('#05070c'); scene.environmentIntensity = 0.25; scene.fog = new THREE.FogExp2('#0d121c', 0.032); w.renderer.toneMappingExposure = 1.1;
  AX.hemi = new THREE.HemisphereLight('#4a5878', '#0c0a08', 0.45); scene.add(AX.hemi);
  const moon = AX.moon = new THREE.DirectionalLight('#9fb2e0', 1.1); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 }); moon.shadow.bias = -0.0006; scene.add(moon, moon.target);
  AX.key = new THREE.SpotLight('#ffd9a0', 0, 30, 0.55, 0.5, 1.3); AX.key.castShadow = true; AX.key.shadow.mapSize.set(1024, 1024); AX.key.shadow.bias = -0.0004; scene.add(AX.key, AX.key.target);
  // ===== STREET (origin): brick street along -z, wooden shotgun houses on both sides, gas lamps, fog
  const road = new THREE.Mesh(new THREE.PlaneGeometry(30, 140), axStreet()); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -50); road.receiveShadow = true; scene.add(road);
  const walkM = p3Std('#2a2622', 0.8); for (const s of [-1, 1]) { const wk = p3Mesh(p3Box(2.4, 0.16, 140), walkM, { p: [s * 5.2, 0.08, -50] }); wk.receiveShadow = true; scene.add(wk); }
  const houseC = ['0.62, 0.55, 0.42', '0.42, 0.5, 0.5', '0.6, 0.42, 0.34', '0.5, 0.52, 0.38', '0.66, 0.6, 0.5', '0.38, 0.42, 0.5'];
  const houseMs = houseC.map((c, i) => axBoards('h' + i, c)); const trimM = p3Std('#d9d2c0', 0.7), roofM = p3Std('#2a2420', 0.85), shutM = houseC.map((_, i) => axBoards('sh' + i, ['0.18, 0.3, 0.22', '0.32, 0.12, 0.1', '0.14, 0.18, 0.26'][i % 3], true, 0.06));
  AX.winLit = []; AX.houses = [];
  for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = 4 - Math.floor(i / 2) * 9 - (i % 2) * 3, X = side * 9.8, hm = houseMs[i % 6], g = new THREE.Group();
    g.add(p3Mesh(p3Box(7, 5.2, 8), hm, { p: [0, 2.6 + 0.5, 0] }), p3Mesh(p3Box(7.6, 0.5, 8.6), p3Std('#3a2e26', 0.9), { p: [0, 0.25, 0] }));
    const roof = p3Mesh(new THREE.CylinderGeometry(0.01, 5.6, 2.4, 4, 1), roofM, { p: [0, 6.9, 0], r: [0, Math.PI / 4, 0], s: [0.9, 1, 1.3] }); g.add(roof);
    // porch: floor, columns, rail, overhang
    g.add(p3Mesh(p3Box(1.6, 0.12, 7.6), p3Std('#4a3a2c', 0.8), { p: [-side * 4.3, 0.56, 0] }), p3Mesh(p3Box(1.9, 0.1, 8.2), roofM, { p: [-side * 4.4, 4.2, 0] }));
    for (const dz of [-3.6, -1.2, 1.2, 3.6]) g.add(p3Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.6, 10), trimM, { p: [-side * 5.0, 2.4, dz] }));
    g.add(p3Mesh(p3Box(0.06, 0.06, 7.4), trimM, { p: [-side * 5.0, 1.45, 0] }));
    for (let k = 0; k < 18; k++) g.add(p3Mesh(p3Box(0.03, 0.85, 0.03), trimM, { p: [-side * 5.0, 1.0, -3.5 + k * 0.41] }));
    // two tall windows and a door on the street face, shutters
    for (const [dz, door] of [[-2.2, 0], [0.2, 1], [2.5, 0]] as [number, number][]) { const wH = door ? 2.6 : 2.2, y = door ? 1.85 : 2.4, lit = (i * 7 + dz * 3 + 10) % 5 < 2;
      g.add(p3Mesh(p3Box(0.08, wH + 0.2, 1.2), trimM, { p: [-side * 3.53, y, dz] }));
      const glass = p3Mesh(p3Box(0.05, wH, 1.0), new THREE.MeshStandardMaterial({ color: '#0a0c10', roughness: 0.08, metalness: 0.5, emissive: '#ffb35c', emissiveIntensity: lit ? 1.1 : 0, toneMapped: false } as any), { p: [-side * 3.56, y, dz] }); g.add(glass); if (!door) AX.winLit.push({ glass, house: i, lit });
      if (!door) for (const s2 of [-1, 1]) g.add(p3Mesh(p3Box(0.06, wH, 0.55), shutM[i % 6], { p: [-side * 3.62, y, dz + s2 * 0.82], r: [0, s2 * side * 0.5, 0] })); }
    g.position.set(X, 0, z); g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(g); AX.houses.push(g); }
  // corner grocery with a sign (Italian grocers' shops), closed shutters
  AX.grocery = p3Group(p3Mesh(p3Box(3.4, 0.7, 0.08), new THREE.MeshStandardMaterial({ map: axTex(800, 160, (c) => { axAged(c, 800, 160, '#1f3a2a', 4); axTxt(c, 'GROCERY · ITALIAN GOODS', 400, 84, 58, '#e9d9a8', 900); }), roughness: 0.7 }), {}));
  AX.grocery.position.set(-6.2, 4.7, -14); AX.grocery.rotation.y = Math.PI / 2; scene.add(AX.grocery);
  AX.grocery2 = AX.grocery.clone(); AX.grocery2.position.set(6.2, 4.7, -32); AX.grocery2.rotation.y = -Math.PI / 2; scene.add(AX.grocery2);
  // gas lamps
  AX.lamps = []; for (let i = 0; i < 9; i++) { const x = i % 2 ? 4.3 : -4.3, z = 2 - i * 8.5; const post = p3Group(p3Mesh(new THREE.CylinderGeometry(0.06, 0.1, 4, 10), p3Std('#151515', 0.4, 0.7), { p: [0, 2, 0] }),
      p3Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.5, 6), new THREE.MeshStandardMaterial({ color: '#ffd49a', emissive: '#ffb860', emissiveIntensity: 3, transparent: true, opacity: 0.9, toneMapped: false } as any), { p: [0, 4.25, 0] }),
      p3Mesh(p3Cone(0.3, 0.3, 6), p3Std('#151515', 0.4, 0.7), { p: [0, 4.65, 0] })); post.position.set(x, 0, z); scene.add(post);
    const h = axHalo('255,190,110', [x, 4.25, z], 3.4, 0.7); scene.add(h); AX.lamps.push(h); }
  AX.lampLights = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb870', 22, 14, 1.6); scene.add(l); return l; });
  AX.fogs = Array.from({ length: 14 }, (_, i) => { const s = axSprite(axFogT(), 18, 7, false, true); (s.material as THREE.SpriteMaterial).opacity = 0.55; (s.material as THREE.SpriteMaterial).fog = false; scene.add(s); return s; });
  AX.rain = p3Swarm(700, p3Box(0.006, 0.4, 0.006), new THREE.MeshBasicMaterial({ color: '#a9bcff', transparent: true, opacity: 0.18, depthWrite: false })); scene.add(AX.rain);
  AX.moonS = axHalo('200,215,255', [-20, 38, -120], 22, 0.9); (AX.moonS.material as THREE.SpriteMaterial).fog = false; scene.add(AX.moonS);
  // the HOME with the family at the window (left side, near the camera): a lit window you can see into
  AX.homeWin = p3Mesh(p3Box(0.04, 2.0, 1.6), new THREE.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ffb060', emissiveIntensity: 0.9, transparent: true, opacity: 0.35, toneMapped: false } as any), { shadow: false }); scene.add(AX.homeWin);
  AX.homeGlow = axHalo('255,180,100', [0, 0, 0], 4, 0.55); scene.add(AX.homeGlow);
  AX.homeLight = new THREE.PointLight('#ffb468', 0, 9, 1.4); scene.add(AX.homeLight);
  // ===== people
  AX.killer = axShadowMan(); scene.add(AX.killer); AX.axe = axAxe(); scene.add(AX.axe);
  AX.fam = [axPerson({ coat: '#3a3226', hat: 'none', skin: '#c99a74' }), axPerson({ coat: '#5a2a2a', woman: true, long: true, dress: '#4a2424', skin: '#d0a27e' }), axPerson({ coat: '#2f3a4a', skin: '#d6aa86', s: 0.62 })];
  AX.fam.forEach((p: any) => scene.add(p));
  const crowdC = ['#2a2a30', '#3a2e24', '#26323a', '#40302a', '#2e2a3a', '#33382a', '#4a2a2a', '#2a3a3a'];
  AX.crowd = Array.from({ length: 12 }, (_, i) => { const woman = i % 3 === 1; const p = axPerson({ coat: crowdC[i % 8], woman, long: woman, dress: ['#6a2a3a', '#2a4a5a', '#5a4a2a'][i % 3], hat: woman ? 'cloche' : (['fedora', 'boater', 'cap'] as const)[i % 3], hatC: ['#1a1a1e', '#3a2a1a', '#2a2a2a'][i % 3], skin: ['#c99a74', '#a8764e', '#8a5a3a', '#d6aa86', '#6e4a30'][i % 5] }); scene.add(p); return p; });
  AX.police = Array.from({ length: 3 }, () => { const p = axPerson({ coat: '#1b2433', hat: 'cap', hatC: '#141a24', skin: '#c99a74' }); scene.add(p); return p; });
  // ===== PARLOR (x 80): wallpaper, window to the dark street, gramophone on a table, clock, armchair
  const R = AX_RM; const rf = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), axWood('parlor', '0.28, 0.15, 0.08', 4)); rf.rotation.x = -Math.PI / 2; rf.position.set(R[0], 0.005, R[2]); rf.receiveShadow = true; scene.add(rf);
  const pw = axPaper(); scene.add(p3Mesh(p3Box(12, 4.4, 0.2), pw, { p: [R[0], 2.2, R[2] - 3] }), p3Mesh(p3Box(0.2, 4.4, 10), pw, { p: [R[0] - 5, 2.2, R[2] + 1] }));
  scene.add(p3Mesh(p3Box(12, 0.25, 0.26), axWood('wain', '0.2, 0.1, 0.05'), { p: [R[0], 1.0, R[2] - 2.88] }));
  // window in the back wall (frame + panes + view of the night street behind)
  const wf = axWood('wframe', '0.85, 0.82, 0.74', 2); for (const [x, y, ww, hh] of [[0, 2.3, 2.2, 0.1], [0, 0.95, 2.2, 0.12], [0, 3.65, 2.2, 0.1], [-1.05, 2.3, 0.1, 2.8], [1.05, 2.3, 0.1, 2.8], [0, 2.3, 0.06, 2.8]]) scene.add(p3Mesh(p3Box(ww, hh, 0.14), wf, { p: [R[0] + 1.8 + x, y, R[2] - 2.86] }));
  AX.rmView = p3Mesh(new THREE.PlaneGeometry(2.1, 2.7), new THREE.MeshBasicMaterial({ map: axTex(420, 540, (c) => { const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#0a1020'); g.addColorStop(1, '#161a22'); c.fillStyle = g; c.fillRect(0, 0, 420, 540);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#05070b'; c.fillRect(i * 110 - 10, 180 + (i % 2) * 40, 100, 400); c.fillStyle = 'rgba(255,170,90,0.6)'; c.fillRect(i * 110 + 20, 260 + (i % 2) * 40, 18, 28); }
    const gl = c.createRadialGradient(300, 300, 2, 300, 300, 60); gl.addColorStop(0, 'rgba(255,200,130,0.9)'); gl.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = gl; c.fillRect(200, 200, 200, 200); c.fillStyle = '#0d0f14'; c.fillRect(296, 310, 8, 230); }), toneMapped: false }), {});
  AX.rmView.position.set(R[0] + 1.8, 2.3, R[2] - 2.95); scene.add(AX.rmView);
  AX.rmKiller = axShadowMan(); AX.rmKiller.scale.setScalar(0.16); scene.add(AX.rmKiller);
  AX.rmTable = p3Group(p3Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 30), axWood('rtab', '0.35, 0.16, 0.07'), { p: [0, 0.78, 0] }), p3Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.76, 12), axWood('rtab2', '0.3, 0.14, 0.06'), { p: [0, 0.38, 0] }), p3Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.04, 20), axWood('rtab3', '0.3, 0.14, 0.06'), { p: [0, 0.02, 0] }));
  AX.rmTable.position.set(R[0] - 0.6, 0, R[2] - 1.2); scene.add(AX.rmTable);
  AX.gram = axGramophone(); AX.gram.position.set(R[0] - 0.6, 0.8, R[2] - 1.2); AX.gram.rotation.y = 0.5; scene.add(AX.gram);
  AX.clock = axClock(); AX.clock.position.set(R[0] - 3.6, 0, R[2] - 2.7); scene.add(AX.clock);
  AX.chair = p3Group(p3Mesh(p3Box(0.9, 0.45, 0.85), axLeather('#4a1a14'), { p: [0, 0.35, 0] }), p3Mesh(p3Box(0.9, 0.85, 0.2), axLeather('#4a1a14'), { p: [0, 0.85, -0.35] }), p3Mesh(p3Box(0.16, 0.3, 0.85), axLeather('#4a1a14'), { p: [-0.45, 0.72, 0] }), p3Mesh(p3Box(0.16, 0.3, 0.85), axLeather('#4a1a14'), { p: [0.45, 0.72, 0] }));
  AX.chair.position.set(R[0] - 2.4, 0, R[2] - 0.6); AX.chair.rotation.y = 0.6; scene.add(AX.chair);
  AX.rmLamp = new THREE.PointLight('#ffb468', 9, 10, 1.5); AX.rmLamp.position.set(R[0] - 1.4, 2.2, R[2] + 0.2); AX.rmLamp.castShadow = true; AX.rmLamp.shadow.mapSize.set(512, 512); scene.add(AX.rmLamp);
  scene.add(p3Group(p3Mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.4, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#e8c890', emissive: '#ffb060', emissiveIntensity: 0.8, side: THREE.DoubleSide }), { p: [R[0] - 1.4, 1.7, R[2] - 2.2] }), p3Rod([R[0] - 1.4, 0, R[2] - 2.2], [R[0] - 1.4, 1.5, R[2] - 2.2], 0.025, axBrass())));
  scene.add(axHalo('255,190,120', [R[0] - 1.4, 1.75, R[2] - 2.1], 2.4, 0.5));
  // ===== NEWSROOM (x 160): desks, typewriters, lamps, a printing press, the letter
  const N = AX_NR; const nf = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), axBoards('nfloor', '0.3, 0.2, 0.12', false, 0.22)); nf.rotation.x = -Math.PI / 2; nf.position.set(N[0], 0.005, N[2]); nf.receiveShadow = true; scene.add(nf);
  const nw = axPlaster('news', '0.42, 0.38, 0.3'); scene.add(p3Mesh(p3Box(24, 6, 0.3), nw, { p: [N[0], 3, N[2] - 6] }));
  for (let i = 0; i < 4; i++) { const x = N[0] - 6 + i * 4; scene.add(p3Mesh(p3Box(1.6, 2.6, 0.1), p3Std('#0d1018', 0.1, 0.4), { p: [x, 3.2, N[2] - 5.82] }), p3Mesh(p3Box(1.8, 2.8, 0.08), axWood('nwin' + i, '0.3, 0.2, 0.12'), { p: [x, 3.2, N[2] - 5.86] })); }
  scene.add(p3Mesh(p3Box(6, 0.9, 0.05), new THREE.MeshStandardMaterial({ map: axTex(1200, 180, (c) => { axAged(c, 1200, 180, '#c9b48a', 2); axTxt(c, 'THE TIMES-PICAYUNE · NEWS ROOM', 600, 92, 74, '#2a1d12', 900); }), roughness: 0.7 }), { p: [N[0], 5.2, N[2] - 5.8] }));
  AX.desks = []; for (let i = 0; i < 6; i++) { const x = N[0] - 4.5 + (i % 3) * 4.5, z = N[2] - 2.6 + Math.floor(i / 3) * 3.6;
    const d = p3Group(p3Mesh(p3Box(2.2, 0.08, 1.1), axWood('ndesk', '0.32, 0.18, 0.09'), { p: [0, 0.96, 0] }), p3Mesh(p3Box(0.5, 0.92, 1.0), axWood('ndesk2', '0.28, 0.15, 0.08'), { p: [-0.8, 0.46, 0] }), p3Mesh(p3Box(0.06, 0.92, 0.06), axWood('ndesk2', '0.28, 0.15, 0.08'), { p: [1.05, 0.46, 0.5] }), p3Mesh(p3Box(0.06, 0.92, 0.06), axWood('ndesk2', '0.28, 0.15, 0.08'), { p: [1.05, 0.46, -0.5] }));
    const tw = axTypewriter(); tw.position.set(0.25, 1.0, -0.05); d.add(tw); const lp = axLamp(); lp.position.set(-0.75, 1.0, -0.3); d.add(lp);
    for (let k = 0; k < 4; k++) d.add(p3Mesh(p3Box(0.42, 0.01, 0.56), axSheetM(axPaperTex(['', ''], '', k + i, false)), { p: [-0.35 + k * 0.03, 1.01 + k * 0.012, 0.15], r: [0, k * 0.2, 0] }));
    d.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); d.position.set(x, 0, z); scene.add(d); AX.desks.push(d);
    scene.add(axHalo('255,215,150', [x - 0.75, 1.42, z - 0.3], 1.6, 0.5)); }
  AX.nLights = [0, 1].map((i) => { const l = new THREE.PointLight('#ffd296', 12, 12, 1.5); l.position.set(N[0] - 3 + i * 6, 3.2, N[2] - 0.5); scene.add(l); return l; });
  AX.press = p3Group(p3Mesh(p3Box(2.6, 1.8, 1.6), p3Std('#1c1e22', 0.4, 0.7), { p: [0, 0.9, 0] }), ...[-0.5, 0.5].map((y) => p3Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.7, 26), p3Std('#3a3c40', 0.3, 0.9), { p: [0, 1.0 + y * 0.9, 0.85], r: [0, 0, Math.PI / 2] })));
  AX.rollers = AX.press.children.slice(1); AX.press.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); AX.press.position.set(N[0] + 7, 0, N[2] - 3.4); scene.add(AX.press);
  AX.papersT = axPaperTex(['LETTER FROM', 'THE AXEMAN'], 'SUNDAY, MARCH 16, 1919', 21);
  AX.paper = axSheet(AX.papersT, 1.6, 2.2); scene.add(AX.paper);
  AX.fly = p3Swarm(80, new THREE.PlaneGeometry(0.6, 0.82), axSheetM(AX.papersT)); scene.add(AX.fly);
  AX.paper18 = axSheet(axPaperTex(['ATTACK IN', 'THE NIGHT'], 'MAY 24, 1918', 33), 1.6, 2.2); scene.add(AX.paper18);
  AX.paper18b = axSheet(axPaperTex(['GROCER AND', 'WIFE ATTACKED'], 'JUNE 27, 1918', 41), 1.6, 2.2); scene.add(AX.paper18b);
  AX.letter = axSheet(axLetterTex(), 0.9, 1.24); scene.add(AX.letter);
  AX.env = axSheet(axEnvTex(), 0.6, 0.38); scene.add(AX.env);
  AX.letterGlow = axHalo('255,235,190', [0, 0, 0], 2.2, 0.6); scene.add(AX.letterGlow);
  AX.journos = Array.from({ length: 4 }, (_, i) => { const p = axPerson({ coat: ['#d9d3c4', '#c9c0ae', '#e0dacb', '#bdb6a6'][i], pants: '#2a2a30', hat: i % 2 ? 'fedora' : 'none', hatC: '#3a3226', skin: ['#c99a74', '#d6aa86', '#a8764e', '#c99a74'][i] }); scene.add(p); return p; });
  // ===== JAZZ SALON (x 240): stage with the band, hanging bulbs, haze, dancers, bar
  const J = AX_JZ; const jf = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), axWood('jfloor', '0.36, 0.2, 0.1', 3)); jf.rotation.x = -Math.PI / 2; jf.position.set(J[0], 0.005, J[2]); jf.receiveShadow = true; scene.add(jf);
  scene.add(p3Mesh(p3Box(24, 7, 0.3), axBoards('jwall', '0.36, 0.2, 0.12', true, 0.24), { p: [J[0], 3.5, J[2] - 6] }), p3Mesh(p3Box(0.3, 7, 20), axBoards('jwall2', '0.3, 0.17, 0.1', true, 0.24), { p: [J[0] - 9, 3.5, J[2] + 2] }));
  const stage = p3Mesh(p3Box(9, 0.6, 4), axWood('stage', '0.3, 0.15, 0.07', 3), { p: [J[0], 0.3, J[2] - 3.8] }); stage.receiveShadow = true; scene.add(stage);
  scene.add(p3Mesh(p3Box(9.2, 0.4, 0.3), axGlow('#7a1a1a', 0.15), { p: [J[0], 0.4, J[2] - 1.78] }));
  // curtain at the back of the stage
  scene.add(p3Mesh(new THREE.PlaneGeometry(10, 6, 60, 1).translate(0, 0, 0), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), 'ax-curtain', { bump: 0.05, color: `
    float f = sin(p3World.x * 9.0) * 0.5 + 0.5; diffuseColor.rgb = vec3(0.42, 0.04, 0.06) * (0.45 + 0.7 * f); p3Ht = f;` }), { p: [J[0], 3.6, J[2] - 5.8] }));
  AX.jzSign = p3Mesh(p3Box(4.4, 0.8, 0.06), new THREE.MeshStandardMaterial({ map: axTex(1000, 180, (c) => { c.fillStyle = '#120d08'; c.fillRect(0, 0, 1000, 180); c.shadowColor = '#ffb040'; c.shadowBlur = 30; axTxt(c, '★ JAZZ TONIGHT ★', 500, 94, 100, '#ffd27a', 900); }), emissive: '#ffffff', emissiveMap: null as any, roughness: 0.5 }), { p: [J[0], 6.0, J[2] - 5.6] });
  (AX.jzSign.material as THREE.MeshStandardMaterial).emissiveMap = (AX.jzSign.material as THREE.MeshStandardMaterial).map; (AX.jzSign.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6; scene.add(AX.jzSign);
  AX.bulbs = []; for (let i = 0; i < 9; i++) { const x = J[0] - 6 + i * 1.5, y = 5.6 - Math.sin(i / 8 * Math.PI) * 0.6; scene.add(p3Mesh(p3Ball(0.07, 10, 8), axGlow('#ffcf80', 5), { p: [x, y, J[2] - 1.2] })); const h = axHalo('255,200,120', [x, y, J[2] - 1.2], 1.2, 0.8); scene.add(h); AX.bulbs.push(h); }
  AX.jzSpots = [-2.6, 0, 2.6].map((x, i) => { const l = new THREE.SpotLight(['#ffb46a', '#ffd9a0', '#ff8a5a'][i], 120, 16, 0.42, 0.6, 1.4); l.position.set(J[0] + x, 7, J[2] + 1); l.target.position.set(J[0] + x, 0.6, J[2] - 3.6); if (i === 1) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); } scene.add(l, l.target); return l; });
  AX.jzBeams = [-2.6, 0, 2.6].map((x) => { const b = p3Mesh(new THREE.ConeGeometry(1.7, 6.6, 32, 1, true), axBeamM('#ffd9a0', 0.045), { p: [J[0] + x, 3.8, J[2] - 1.3], r: [-0.42, 0, 0], shadow: false }); scene.add(b); return b; });
  AX.jzWarm = new THREE.PointLight('#ff9a50', 18, 18, 1.4); AX.jzWarm.position.set(J[0], 3, J[2] + 3); scene.add(AX.jzWarm);
  AX.haze = Array.from({ length: 8 }, () => { const s = axSprite(axSoft('255,190,130', 0.5), 8, 4, true, true); (s.material as THREE.SpriteMaterial).opacity = 0.12; scene.add(s); return s; });
  // the band
  AX.trumpeter = axPerson({ coat: '#e3dccb', pants: '#1a1a20', skin: '#6e4a30', hat: 'none' }); AX.trumpet = axTrumpet(); AX.trumpeter.head.add(AX.trumpet); AX.trumpet.position.set(0, -0.03, 0.33); AX.trumpet.rotation.x = 0.25;
  AX.bassist = axPerson({ coat: '#2a2a34', skin: '#8a5a3a', hat: 'none' }); AX.bass = axBass(); AX.bass.scale.setScalar(0.95);
  AX.pianist = axPerson({ coat: '#3a2a20', skin: '#a8764e', hat: 'boater' }); AX.piano = axPiano(); AX.stool = p3Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 18), axLeather('#2a1410'), {});
  AX.drummer = axPerson({ coat: '#4a1a1a', skin: '#6e4a30', hat: 'none' }); AX.drums = axDrums(); AX.sticks = [0, 1].map(() => { const s = p3Rod([0, 0, 0], [0, 0, 0.35], 0.01, p3Std('#d9c49a', 0.5)); return s; });
  AX.drummer.armR.el.add(AX.sticks[0]); AX.sticks[0].position.set(0, -0.32, 0); AX.drummer.armL.el.add(AX.sticks[1]); AX.sticks[1].position.set(0, -0.32, 0);
  for (const o of [AX.trumpeter, AX.bassist, AX.bass, AX.pianist, AX.piano, AX.stool, AX.drummer, AX.drums]) scene.add(o);
  AX.sheet = axSheet(axSheetMusicTex(), 0.6, 0.8); scene.add(AX.sheet);
  AX.bar = p3Group(p3Mesh(p3Box(0.8, 1.1, 6), axWood('bar', '0.3, 0.14, 0.06', 4), { p: [0, 0.55, 0] }), p3Mesh(p3Box(1.0, 0.07, 6.2), axWood('bar2', '0.22, 0.1, 0.05', 4), { p: [0, 1.12, 0] }));
  for (let i = 0; i < 14; i++) AX.bar.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.32, 12), new THREE.MeshStandardMaterial({ color: ['#3a6a2a', '#7a4a1a', '#c9c9b0', '#5a1a1a'][i % 4], roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.8 }), { p: [-1.2, 1.6 + Math.floor(i / 7) * 0.5, -2.4 + (i % 7) * 0.8] }));
  AX.bar.add(p3Mesh(p3Box(0.1, 1.4, 6), axWood('shelf', '0.2, 0.1, 0.05'), { p: [-1.3, 1.9, 0] })); AX.bar.position.set(J[0] - 7.4, 0, J[2] + 1); scene.add(AX.bar);
  AX.notes = p3Swarm(40, new THREE.PlaneGeometry(0.22, 0.32), new THREE.MeshBasicMaterial({ map: axTex(64, 96, (c) => { c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(22, 76, 16, 12, -0.4, 0, Math.PI * 2); c.fill(); c.fillRect(34, 10, 6, 66); c.fillRect(34, 10, 22, 10); }), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); scene.add(AX.notes);
  // ===== INVESTIGATION (x 320): dark room, one green lamp, big table: documents, photos, map, magnifier
  const I = AX_IN; const itab = p3Group(p3Mesh(p3Box(4.4, 0.1, 2.6), axWood('itab', '0.26, 0.13, 0.06', 5), { p: [0, 1.0, 0] }), ...[[-2, -1.15], [2, -1.15], [-2, 1.15], [2, 1.15]].map(([x, z]) => p3Mesh(p3Box(0.12, 1.0, 0.12), axWood('itab2', '0.2, 0.1, 0.05'), { p: [x, 0.5, z] })));
  itab.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); itab.position.set(I[0], 0, I[2]); scene.add(itab);
  const ifl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), axWood('ifloor', '0.12, 0.08, 0.05', 3)); ifl.rotation.x = -Math.PI / 2; ifl.position.set(I[0], 0.005, I[2]); ifl.receiveShadow = true; scene.add(ifl);
  scene.add(p3Mesh(p3Box(14, 6, 0.3), axPlaster('inv', '0.2, 0.2, 0.22'), { p: [I[0], 3, I[2] - 3.4] }));
  AX.board = p3Mesh(p3Box(4.2, 2.6, 0.06), new THREE.MeshStandardMaterial({ map: axTex(840, 520, (c) => { c.fillStyle = '#7a5a36'; c.fillRect(0, 0, 840, 520); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(40,25,10,${0.1 + (i % 5) * 0.04})`; c.fillRect((i * 263) % 840, (i * 571) % 520, 2, 2); } }), roughness: 0.95 }), { p: [I[0], 3.1, I[2] - 3.2] }); scene.add(AX.board);
  AX.pins = Array.from({ length: 6 }, (_, i) => { const ph = axSheet(axPhotoTex(i), 0.6, 0.72); ph.position.set(I[0] - 1.6 + (i % 3) * 1.6, 3.6 - Math.floor(i / 3) * 1.1, I[2] - 3.15); ph.rotation.z = (i % 2 ? 0.06 : -0.05); scene.add(ph); return ph; });
  AX.strings = p3Group(...[[0, 1], [1, 2], [0, 4], [4, 2], [3, 4], [4, 5]].map(([a, b]) => p3Rod([I[0] - 1.6 + (a % 3) * 1.6, 3.85 - Math.floor(a / 3) * 1.1, I[2] - 3.1], [I[0] - 1.6 + (b % 3) * 1.6, 3.85 - Math.floor(b / 3) * 1.1, I[2] - 3.1], 0.008, p3Std('#b3262d', 0.6)))); scene.add(AX.strings);
  AX.iLamp = p3Group(p3Rod([0, 3, 0], [0, 1.0, 0], 0.01, p3Std('#111', 0.5)), p3Mesh(new THREE.CylinderGeometry(0.12, 0.5, 0.32, 30, 1, true), new THREE.MeshStandardMaterial({ color: '#1f4a30', roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }), { p: [0, 1.0, 0] }), p3Mesh(p3Ball(0.08, 12, 8), axGlow('#fff0c8', 6), { p: [0, 0.92, 0] }));
  AX.iLamp.position.set(I[0] - 1.1, 1.45, I[2] - 0.5); scene.add(AX.iLamp);
  AX.iBeam = p3Mesh(new THREE.ConeGeometry(1.5, 1.9, 40, 1, true), axBeamM('#fff0c8', 0.05), { p: [I[0] - 1.1, 1.45 + 0.92 - 0.95, I[2] - 0.5], shadow: false }); scene.add(AX.iBeam);
  AX.docs = p3Swarm(36, new THREE.PlaneGeometry(0.62, 0.8), axSheetM(axFileTex('INFORME', 'N.O. POLICE DEPT. 1918', '', 'none', 17)), true); scene.add(AX.docs);
  AX.photos = p3Swarm(16, new THREE.PlaneGeometry(0.3, 0.36), axSheetM(axPhotoTex(2)), true); scene.add(AX.photos);
  AX.map = axSheet(axMapTex(), 2.0, 2.0); scene.add(AX.map);
  AX.mapPins = Array.from({ length: 6 }, () => { const p = p3Group(p3Mesh(p3Ball(0.045, 12, 10), p3Std('#c41f26', 0.3, 0.2), { p: [0, 0.1, 0] }), p3Rod([0, 0, 0], [0, 0.1, 0], 0.006, p3Std('#ccc', 0.3, 1))); scene.add(p); return p; });
  AX.pinGlow = Array.from({ length: 6 }, () => { const h = axHalo('255,60,60', [0, 0, 0], 0.5, 0.9); scene.add(h); return h; });
  AX.cal = axSheet(AX.calTex = axCalTex(), 0.5, 0.6); scene.add(AX.cal);
  AX.mag = p3Group(p3Mesh(new THREE.TorusGeometry(0.16, 0.018, 10, 40), axBrass(), {}), p3Mesh(new THREE.CircleGeometry(0.16, 40), new THREE.MeshStandardMaterial({ color: '#cfe6ff', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.18 }), {}), p3Rod([0, -0.17, 0], [0, -0.42, 0], 0.025, axWood('mag', '0.2, 0.1, 0.05')));
  scene.add(AX.mag);
  AX.folder = axSheet(axFileTex('EXPEDIENTE: "THE AXMAN"', 'IDENTIDAD: DESCONOCIDA', '', 'empty', 23), 0.8, 1.04); scene.add(AX.folder);
  AX.qmarks = Array.from({ length: 5 }, (_, i) => { const s = axSprite(axTex(128, 160, (c) => { c.shadowColor = '#ff3b3b'; c.shadowBlur = 18; axTxt(c, '?', 64, 84, 140, '#ffdfa0', 900, 'center', AX_FONT); }), 0.5, 0.62, false, false); s.renderOrder = 30; scene.add(s); return s; });
  AX.iKey = new THREE.SpotLight('#fff0c8', 0, 10, 0.75, 0.55, 1.2); AX.iKey.castShadow = true; AX.iKey.shadow.mapSize.set(1024, 1024); AX.iKey.position.set(I[0] - 1.1, 2.3, I[2] - 0.5); AX.iKey.target.position.set(I[0] - 0.2, 1, I[2]); scene.add(AX.iKey, AX.iKey.target);
  AX.pen = p3Group(p3Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.2, 10), p3Std('#111', 0.3, 0.5), { r: [0, 0, 0] }), p3Mesh(p3Cone(0.008, 0.03, 8), axBrass(), { p: [0, -0.115, 0], r: [Math.PI, 0, 0] })); scene.add(AX.pen);
  AX.hand = p3Group(p3Mesh(new THREE.CapsuleGeometry(0.06, 0.4, 4, 10), p3Std('#050507', 0.7), { p: [0, 0, 0.25], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Ball(0.065, 12, 10), p3Std('#050507', 0.7), { s: [1, 0.7, 1.2] })); scene.add(AX.hand);
  // ===== COURTROOM (x 400): judge's bench, witness stand, rails, benches, tall windows with light shafts, files
  const C = AX_CT; const cfl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), axBoards('cfloor', '0.34, 0.2, 0.11', false, 0.2)); cfl.rotation.x = -Math.PI / 2; cfl.position.set(C[0], 0.005, C[2]); cfl.receiveShadow = true; scene.add(cfl);
  scene.add(p3Mesh(p3Box(22, 9, 0.3), axPlaster('court', '0.55, 0.5, 0.42'), { p: [C[0], 4.5, C[2] - 7] }));
  for (let i = 0; i < 3; i++) { const x = C[0] - 6 + i * 6; scene.add(p3Mesh(p3Box(1.8, 4.2, 0.1), axGlow('#d9e4ff', 0.9), { p: [x, 4.8, C[2] - 6.82] }));
    scene.add(p3Mesh(new THREE.PlaneGeometry(1.8, 9, 1, 1), axBeamM('#e9eeff', 0.05), { p: [x + 0.8, 3.4, C[2] - 3.5], r: [-0.85, 0.2, 0], shadow: false })); }
  const cw = axWood('cwood', '0.32, 0.16, 0.07', 4);
  AX.bench = p3Group(p3Mesh(p3Box(5, 1.8, 1.4), cw, { p: [0, 0.9, 0] }), p3Mesh(p3Box(5.3, 0.12, 1.6), axWood('cw2', '0.25, 0.12, 0.05'), { p: [0, 1.86, 0] }), p3Mesh(p3Box(4.6, 1.2, 0.06), axWood('cw3', '0.22, 0.1, 0.05', 2), { p: [0, 0.9, 0.72] }));
  AX.bench.position.set(C[0], 0.4, C[2] - 4.6); scene.add(AX.bench); scene.add(p3Mesh(p3Box(6, 0.4, 2.5), cw, { p: [C[0], 0.2, C[2] - 4.6] }));
  AX.seal = p3Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.MeshStandardMaterial({ map: axTex(256, 256, (c) => { c.fillStyle = '#c9a04a'; c.beginPath(); c.arc(128, 128, 126, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#6a4a1a'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 100, 0, Math.PI * 2); c.stroke(); axTxt(c, 'LOUISIANA', 128, 128, 30, '#3a2410', 900); }), roughness: 0.3, metalness: 0.7 }), { p: [C[0], 5.0, C[2] - 6.83] }); scene.add(AX.seal);
  AX.judge = axPerson({ coat: '#0d0d10', hat: 'none', skin: '#d0a27e' }); scene.add(AX.judge);
  AX.gavel = (() => { const wood = axWood('gavel', '0.36, 0.2, 0.11'), gold = axBrass(); const head = p3Group(p3Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 22), wood, { r: [0, 0, Math.PI / 2] }), ...[-0.12, 0.12].map((x) => p3Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 22), gold, { p: [x, 0, 0], r: [0, 0, Math.PI / 2] })));
    const arm = p3Group(head, p3Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 14), wood, { p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0] })); const piv = new THREE.Group(); piv.add(arm); arm.position.set(0, 0, -0.55);
    const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.08, 30), wood, { p: [0, 0.04, -0.55] }), piv); piv.position.set(0, 0.22, 0.55); g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
    return Object.assign(g, { pose(a: number) { piv.rotation.x = a; } }); })(); scene.add(AX.gavel);
  AX.stand = p3Group(p3Mesh(p3Box(1.4, 1.1, 1.2), cw, { p: [0, 0.55, 0] }), p3Mesh(p3Box(1.5, 0.08, 1.3), axWood('cw2', '0.25, 0.12, 0.05'), { p: [0, 1.12, 0] })); AX.stand.position.set(C[0] - 3.8, 0, C[2] - 3); scene.add(AX.stand);
  AX.rail = p3Group(p3Mesh(p3Box(14, 0.1, 0.12), cw, { p: [0, 1.0, 0] }), ...Array.from({ length: 28 }, (_, i) => p3Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 10), cw, { p: [-6.8 + i * 0.5, 0.5, 0] }))); AX.rail.position.set(C[0], 0, C[2] + 0.6); scene.add(AX.rail);
  AX.dtable = p3Group(p3Mesh(p3Box(3.2, 0.08, 1.2), cw, { p: [0, 0.95, 0] }), ...[[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]].map(([x, z]) => p3Mesh(p3Box(0.08, 0.95, 0.08), cw, { p: [x, 0.47, z] }))); AX.dtable.position.set(C[0] + 2.2, 0, C[2] - 0.8); scene.add(AX.dtable);
  for (let r = 0; r < 3; r++) scene.add(p3Mesh(p3Box(12, 0.5, 0.6), cw, { p: [C[0], 0.45, C[2] + 2.2 + r * 1.6] }), p3Mesh(p3Box(12, 0.9, 0.1), cw, { p: [C[0], 0.95, C[2] + 2.5 + r * 1.6] }));
  AX.defs = [0, 1].map((i) => { const p = axPerson({ coat: ['#3a3226', '#2a2a30'][i], skin: '#c99a74', hat: 'none' }); scene.add(p); return p; });
  AX.rosie = axPerson({ coat: '#2a2a3a', woman: true, long: true, dress: '#2a2a3a', hat: 'cloche', hatC: '#1a1a24', skin: '#d0a27e' }); scene.add(AX.rosie);
  AX.cFiles = [axSheet(axFileTex('CASO CORTIMIGLIA', 'MARZO 1919 · GRETNA, LA.', '', 'photo', 29), 0.8, 1.04), axSheet(axFileTex('DECLARACIÓN', 'ROSIE CORTIMIGLIA', 'RETRACTACIÓN', 'none', 31), 0.8, 1.04), axSheet(axFileTex('SENTENCIA', 'DOS VECINOS ACUSADOS', 'LIBERADOS · 1920', 'none', 37), 0.8, 1.04)];
  AX.cFiles.forEach((f: any) => scene.add(f));
  AX.candle = p3Group(p3Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.22, 16), p3Std('#efe6d0', 0.6), { p: [0, 0.11, 0] }), p3Mesh(p3Ball(0.02, 8, 8), axGlow('#ffcf70', 6), { p: [0, 0.25, 0], s: [0.8, 1.6, 0.8] })); scene.add(AX.candle);
  AX.candleGlow = axHalo('255,190,100', [0, 0, 0], 0.7, 0.9); scene.add(AX.candleGlow);
  AX.cLight = new THREE.PointLight('#e0e8ff', 10, 18, 1.4); AX.cLight.position.set(C[0], 5, C[2] - 2); scene.add(AX.cLight);
  AX.doorL = p3Mesh(p3Box(1.2, 3, 0.12), cw, {}); AX.doorR = p3Mesh(p3Box(1.2, 3, 0.12), cw, {}); scene.add(AX.doorL, AX.doorR);
  AX.doorLight = p3Mesh(new THREE.PlaneGeometry(2.4, 3), axGlow('#fff4dc', 2.2), { shadow: false }); scene.add(AX.doorLight);
  return st;
};

// ---- reset everything a shot may pose
const axRest = (t: number) => {
  for (const o of [AX.killer, AX.axe, ...AX.fam, ...AX.crowd, ...AX.police, AX.rmKiller, AX.paper, AX.paper18, AX.paper18b, AX.letter, AX.env, ...AX.journos, AX.sheet, AX.map, ...AX.mapPins, AX.cal, AX.mag, AX.folder, AX.pen, AX.hand,
    AX.judge, AX.gavel, ...AX.defs, AX.rosie, ...AX.cFiles, AX.candle, AX.doorL, AX.doorR, AX.doorLight, AX.homeWin]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  AX.rmKiller.scale.setScalar(0.16); AX.killer.scale.setScalar(1.08); AX.fam[2].scale.setScalar(0.62);
  for (const s of [AX.fly, AX.rain, AX.docs, AX.photos, AX.notes]) s.visible = false;
  for (const s of [AX.letterGlow, AX.homeGlow, ...AX.pinGlow, ...AX.qmarks, AX.candleGlow]) s.visible = false;
  AX.key.intensity = 0; AX.iKey.intensity = 0; AX.homeLight.intensity = 0; AX.st.grade.uniforms.uGray.value = 0;
  AX.lamps.forEach((h: THREE.Sprite, i: number) => axOp(h, 0.7 + 0.12 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.1 + i)));
  AX.bulbs.forEach((h: THREE.Sprite, i: number) => axOp(h, 0.75 + 0.2 * Math.sin(t * 2 + i)));
  AX.winLit.forEach((w: any) => (w.glass.material.emissiveIntensity = w.lit ? 1.1 : 0));
  AX.gram.pose(t, 0); AX.clock.pose(t, '11:40');
  AX.gavel.pose(0); axBand(t, 1); AX.iBeam.visible = true; AX.jzBeams.forEach((b: any) => (b.visible = true));
};
// camera with a tiny handheld drift; the moon's shadow box follows the target
const axLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0, shake = 0) => {
  AX.st.look([pos[0] + Math.sin(t * 0.7) * 0.025 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 0.9) * 0.02 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
  AX.moon.position.set(target[0] - 14, target[1] + 30, target[2] + 8); AX.moon.target.position.set(...target);
  // the three gas-lamp lights follow the camera along the street
  const z0 = Math.round(target[2] / 8.5) * 8.5; AX.lampLights.forEach((l: THREE.PointLight, i: number) => { const z = 2 - Math.round((2 - (z0 + (i - 1) * 8.5)) / 8.5) * 8.5, k = Math.round((2 - z) / 8.5); l.position.set(k % 2 ? 4.3 : -4.3, 4.1, z); l.intensity = target[0] < 40 ? 22 : 0; });
};
// fog banks drifting along the street around a z
const axFogAt = (t: number, z: number, k = 1, x0 = 0, y = 1.2) => AX.fogs.forEach((s: THREE.Sprite, i: number) => { s.visible = k > 0.01; s.position.set(x0 + ((i * 0.618) % 1 - 0.5) * 16 + Math.sin(t * 0.15 + i) * 2.5, y + (i % 3) * 0.9, z - (i * 0.381 % 1) * 40);
  (s.material as THREE.SpriteMaterial).opacity = 0.42 * k; });
const axRain = (t: number, c: Vec3, k = 1, R = 22) => { const Rn = AX.rain; Rn.visible = k > 0.01; if (!Rn.visible) return;
  for (let i = 0; i < 700; i++) { const ph = axFr(t * 1.6 + i * 0.754877); Rn.put(i, c[0] + (axFr(i * 0.618034) - 0.5) * R, c[1] + 11 - ph * 11, c[2] + (axFr(i * 0.381966) - 0.5) * R, 1, 1, 1, 0.12, 0, 0); } Rn.done(); };
const axAt = (who: any, p: Vec3, ry = 0, pose: AxPose = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
// the killer standing deep in the street, half lost in fog (k = how much he shows: 0..1)
const axKillerAt = (t: number, p: Vec3, k: number, walk = 0, ry = 0) => { if (k < 0.02) { AX.killer.visible = false; return; } axAt(AX.killer, p, ry, { t, walk }); AX.killer.scale.set(1.08, 1.08 * (0.2 + 0.8 * k), 1.08); AX.killer.position.y = 0; };
// family inside the lit home window (house index 0 on the left side: x -9.8, z 4)
const AX_HOME: Vec3 = [-9.8 + 3.56 + 0.01, 0, 4 + 2.5];
const axHome = (t: number, k = 1) => { const W = AX_HOME; AX.homeWin.visible = true; AX.homeWin.position.set(W[0] + 0.55, 2.4, W[2]); AX.winLit[1].glass.material.emissiveIntensity = 1.6 * k; axOp(AX.homeGlow, 0.55 * k); AX.homeGlow.position.set(W[0] + 0.6, 2.4, W[2]);
  AX.homeLight.intensity = 10 * k; AX.homeLight.position.set(W[0] + 1.4, 2.6, W[2]);
  axAt(AX.fam[0], [W[0] + 0.22, 0.62, W[2] - 0.32], Math.PI / 2, { head: [0.05, 0.2 * Math.sin(t * 0.7)], aR: [0, 0.1, 0.3] }); axAt(AX.fam[1], [W[0] + 0.2, 0.62, W[2] + 0.34], Math.PI / 2, { aL: [0.9, 0.2, 1.2], head: [0, -0.1] });
  axAt(AX.fam[2], [W[0] + 0.3, 0.62, W[2] + 0.02], Math.PI / 2, { head: [-0.1, 0] }); AX.fam[2].scale.setScalar(0.62); };
const axDocsSpread = (t: number, c: Vec3, u: number, n = 36, R = 1.8) => { const D = AX.docs; D.visible = true;
  for (let i = 0; i < 36; i++) { if (i >= n) { D.hide(i); continue; } const a = i * 2.399963, r = R * Math.sqrt((i + 0.5) / 36) * p3Smooth(p3Clamp(u * 1.3 - i * 0.012)), lift = (1 - p3Clamp(u * 1.3 - i * 0.012)) * 0.6;
    D.put(i, c[0] + Math.cos(a) * r * 1.2, c[1] + 0.012 + i * 0.0015 + lift, c[2] + Math.sin(a) * r * 0.65, 1, 1, 1, -Math.PI / 2, 0, a * 0.4 + 0.3 * Math.sin(i)); } D.done(); };
const axQ = (t: number, i: number, p: Vec3, k: number, sz = 0.5) => { const q = AX.qmarks[i]; axOp(q, k); q.position.set(p[0], p[1] + 0.05 * Math.sin(t * 2 + i), p[2]); q.scale.set(sz * k, sz * 1.24 * k, 1); };
// newspapers flying (from a point, spinning out)
const axFly = (t: number, c: Vec3, t0: number, spread = 6, n = 80) => { const F = AX.fly; F.visible = t > t0; if (!F.visible) return;
  for (let i = 0; i < 80; i++) { if (i >= n) { F.hide(i); continue; } const age = t - t0 - i * 0.025; if (age < 0) { F.hide(i); continue; } const a = i * 2.399963, r = Math.min(spread, age * (2 + (i % 5)));
    F.put(i, c[0] + Math.cos(a) * r, c[1] + 1.5 + Math.sin(age * 2 + i) * 0.8 + (i % 7) * 0.3, c[2] + Math.sin(a) * r * 0.6 - age * 0.5, 1, 1, 1, age * 3 + i, age * 2 + i * 0.7, age * 1.6); } F.done(); };
const axNotes = (t: number, c: Vec3, k: number, R = 3) => { const Nn = AX.notes; Nn.visible = k > 0.01; if (!Nn.visible) return;
  for (let i = 0; i < 40; i++) { const ph = axFr(t * 0.25 + i * 0.618034); Nn.put(i, c[0] + (axFr(i * 0.754877) - 0.5) * R + Math.sin(t + i) * 0.3, c[1] + ph * 3.5, c[2] + (axFr(i * 0.381966) - 0.5) * R * 0.6, k * (ph < 0.85 ? 1 : (1 - ph) * 6.6), k * (ph < 0.85 ? 1 : (1 - ph) * 6.6), 1, 0, 0, Math.sin(t * 2 + i) * 0.4); } Nn.done(); };
// the band playing (k: how hard), positions on the stage
const axBand = (t: number, k = 1) => { const J = AX_JZ, y = 0.6, sw = Math.sin(t * 6.4);
  axAt(AX.trumpeter, [J[0] - 0.6, y, J[2] - 3.0], 0.15, { aR: [0.9, -0.15, 1.6], aL: [0.9, 0.15, 1.6], head: [-0.25 + 0.06 * sw * k, 0], lean: -0.08 * k * (0.5 + 0.5 * Math.sin(t * 3.2)) });
  axAt(AX.bassist, [J[0] + 2.4, y, J[2] - 3.4], -0.35, { aL: [0.5, 0.35, 1.3], aR: [0.5 + 0.15 * Math.sin(t * 12.8) * k, -0.1, 0.6], head: [0.12, -0.3] }); AX.bass.position.set(J[0] + 2.25, y + 1.0, J[2] - 3.05); AX.bass.rotation.set(-0.12, -0.35, 0.18);
  AX.piano.position.set(J[0] - 3.4, y, J[2] - 4.2); AX.piano.rotation.y = 0.35; AX.stool.position.set(J[0] - 3.05, y + 0.25, J[2] - 3.3);
  axAt(AX.pianist, [J[0] - 3.05, y + 0.05, J[2] - 3.25], Math.PI + 0.35, { sit: 1, aR: [1.2 + 0.12 * Math.sin(t * 9) * k, -0.1, 0.4], aL: [1.2 + 0.12 * Math.sin(t * 9 + 1.7) * k, 0.1, 0.4], head: [0.15 + 0.08 * Math.abs(sw) * k, 0] });
  AX.drums.position.set(J[0] + 0.9, y, J[2] - 4.6); AX.drums.rotation.y = -0.1; axAt(AX.drummer, [J[0] + 0.9, y + 0.05, J[2] - 5.1], 0, { sit: 1, aR: [0.9 + 0.35 * Math.max(0, Math.sin(t * 12.8)) * k, -0.2, 0.9], aL: [0.9 + 0.35 * Math.max(0, Math.sin(t * 12.8 + Math.PI)) * k, 0.2, 0.9], head: [0.1 * sw * k, 0] });
  AX.haze.forEach((s: THREE.Sprite, i: number) => { s.position.set(J[0] - 6 + i * 1.7 + Math.sin(t * 0.2 + i), 2.2 + (i % 3) * 0.9, J[2] - 1.5 - (i % 2) * 1.5); });
};
// couples dancing on the salon floor
const axDance = (t: number, n = 8, k = 1) => { const J = AX_JZ; for (let i = 0; i < 12; i++) { const p = AX.crowd[i]; if (i >= n) { p.visible = false; continue; }
  const pair = Math.floor(i / 2), side = i % 2 ? 1 : -1, cx = J[0] - 3 + (pair % 3) * 3, cz = J[2] + 0.4 + Math.floor(pair / 3) * 2.2, a = t * 1.6 * k + pair;
  axAt(p, [cx + Math.cos(a) * 0.32 * side, 0, cz + Math.sin(a) * 0.32 * side], a + (side > 0 ? Math.PI : 0) + Math.PI / 2, { t: t * 0.8, walk: 0.5 * k, aR: [0.9, 0.3, 0.6], aL: [0.4, 0.5, 0.3], head: [0.05, 0.2 * Math.sin(t * 2 + i)] }); } };
const axIn = (x: number, y: number, z: number): Vec3 => [AX_IN[0] + x, AX_IN[1] + y, AX_IN[2] + z];
const axCt = (x: number, y: number, z: number): Vec3 => [AX_CT[0] + x, AX_CT[1] + y, AX_CT[2] + z];
const axNr = (x: number, y: number, z: number): Vec3 => [AX_NR[0] + x, AX_NR[1] + y, AX_NR[2] + z];
const axJz = (x: number, y: number, z: number): Vec3 => [AX_JZ[0] + x, AX_JZ[1] + y, AX_JZ[2] + z];
const axRm = (x: number, y: number, z: number): Vec3 => [AX_RM[0] + x, AX_RM[1] + y, AX_RM[2] + z];
// the one table lamp of the investigation room (k = on)
const axInvLamp = (k: number) => { AX.iKey.intensity = 16 * k; (AX.iBeam.material as THREE.MeshBasicMaterial).opacity = 0.06 * k; AX.iBeam.visible = k > 0.02; };
// a sheet lying flat on a surface (y up), rotated in plane by r
const axFlat = (m: THREE.Mesh, p: Vec3, r = 0, lift = 0) => { m.visible = true; m.position.set(p[0], p[1] + 0.004 + lift, p[2]); m.rotation.set(-Math.PI / 2, 0, r); };

const axShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = axInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const AX_TESTS = [
  { id: 'test-street', fn(t: number, u: number, s: Scene) { axHome(t); axKillerAt(t, [0.5, 0, -30 + u * 6], 1, 1, 0); axFogAt(t, -10); axRain(t, [0, 0, -4], 0.6); axLook([1.5, 1.6, 12 - u * 4], [-1, 2.2, -10], 40, t); } },
  { id: 'test-window', fn(t: number, u: number, s: Scene) { axHome(t); axFogAt(t, 0); axLook([0.5, 2.0, 11.5], [AX_HOME[0], 2.2, AX_HOME[2]], 34, t); } },
  { id: 'test-parlor', fn(t: number, u: number, s: Scene) { AX.gram.pose(t, 1); AX.clock.pose(t, '12:15'); axAt(AX.rmKiller, axRm(2.2, 1.25, -2.92), 0); axAt(AX.fam[1], axRm(0.4, 0, -0.6), -0.4, { aL: [0.6, 0.1, 1.0] }); axNotes(t, axRm(-0.4, 1.2, -1.2), 1, 1.4);
    axLook(axRm(1.4, 1.6, 2.6), axRm(-0.4, 1.2, -1.2), 40, t); } },
  { id: 'test-news', fn(t: number, u: number, s: Scene) { axFlat(AX.letter, axNr(0, 1.01, -2.4), 0.1); AX.journos.forEach((j: any, i: number) => axAt(j, axNr(-4.5 + (i % 3) * 4.5, 0, -1.8 + Math.floor(i / 3) * 3.6), Math.PI, { sit: 0, aR: [0.8, 0, 0.8], aL: [0.8, 0, 0.8] }));
    axFly(t, axNr(7, 0, -2.4), s.t0 + 0.5); axLook(axNr(2.5, 2.8, 5), axNr(0, 1.2, -1.5), 42, t); } },
  { id: 'test-letter', fn(t: number, u: number, s: Scene) { axFlat(AX.letter, axNr(-0.3, 1.01, -2.4), 0.05); axFlat(AX.env, axNr(0.6, 1.02, -2.0), -0.3, 0.01); axLook(axNr(0.1, 2.3, -1.2), axNr(0, 1.0, -2.45), 38, t); } },
  { id: 'test-paper', fn(t: number, u: number, s: Scene) { AX.paper.visible = true; AX.paper.position.set(...axNr(0, 2.2, 1)); AX.paper.rotation.set(0, 0, 0.05 * Math.sin(t)); axLook(axNr(0, 2.2, 4.2), axNr(0, 2.2, 1), 38, t); } },
  { id: 'test-jazz', fn(t: number, u: number, s: Scene) { axBand(t, 1); axDance(t, 8); axNotes(t, axJz(0, 1.5, -3), 1, 6); axLook(axJz(2 - u * 3, 2.6, 7), axJz(0, 1.6, -3), 42, t); } },
  { id: 'test-band', fn(t: number, u: number, s: Scene) { axBand(t, 1); axLook(axJz(0.6, 2.2, 2.6), axJz(-0.2, 1.9, -3.4), 40, t); } },
  { id: 'test-inv', fn(t: number, u: number, s: Scene) { axInvLamp(1); axDocsSpread(t, axIn(0, 1.05, 0), u); axFlat(AX.folder, axIn(0.2, 1.06, 0.2), 0.1, 0.03); axQ(t, 0, axIn(-0.6, 1.8, 0), 1); axQ(t, 1, axIn(0.8, 1.9, 0.2), 1);
    axLook(axIn(0.3, 3.6, 3.4), axIn(0, 1.0, 0), 38, t); } },
  { id: 'test-map', fn(t: number, u: number, s: Scene) { axInvLamp(1); axFlat(AX.map, axIn(0, 1.05, 0), 0); AX.mapPins.forEach((p: any, i: number) => { p.visible = true; p.position.set(...axIn(-0.6 + (i % 3) * 0.55, 1.06, -0.5 + Math.floor(i / 3) * 0.7 + (i % 2) * 0.12)); });
    AX.cal.visible = true; AX.cal.position.set(...axIn(1.5, 1.06, 0.5)); AX.cal.rotation.set(-Math.PI / 2, 0, 0.2); AX.calTex.paint('MAYO|1918'); axLook(axIn(0.2, 3.9, 2.4), axIn(0, 1.0, 0.1), 36, t); } },
  { id: 'test-court', fn(t: number, u: number, s: Scene) { axAt(AX.judge, axCt(0, 0.4, -5.2), 0, { sit: 1, aR: [1.0, 0, 0.6] }); AX.gavel.visible = true; AX.gavel.position.set(...axCt(0.8, 2.3, -4.2)); AX.gavel.pose(-0.6 * Math.max(0, Math.sin(t * 4)));
    axAt(AX.rosie, axCt(-3.8, 0, -3.3), 0.5, {}); AX.defs.forEach((d: any, i: number) => axAt(d, axCt(1.6 + i * 1.2, 0, 0), Math.PI, { sit: 1 })); axLook(axCt(3, 3.2, 9.5), axCt(-0.5, 1.8, -3.5), 44, t); } },
  { id: 'test-files', fn(t: number, u: number, s: Scene) { AX.cFiles.forEach((f: any, i: number) => axFlat(f, axCt(1.4 + i * 0.85, 1.0, -0.8), (i - 1) * 0.12, i * 0.002)); AX.candle.visible = true; AX.candle.position.set(...axCt(3.5, 1.0, -1.15)); axOp(AX.candleGlow, 0.8); AX.candleGlow.position.set(...axCt(3.5, 1.26, -1.15));
    axLook(axCt(2.3, 2.7, 1.3), axCt(2.3, 1.0, -0.8), 40, t); } },
];
axShots(AX_TESTS, (t, u, shot, s) => { axRest(t); shot.fn(t, u, s); });
