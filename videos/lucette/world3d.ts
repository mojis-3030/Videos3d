// World of "38 Días contra el Océano" (3D). Every name starts with "lu".
// One sea that follows the camera (waves shared by the water shader and the floating boats), a sky dome with sun, clouds and stars,
// the schooner LUCETTE (with a cabin that floods), the life raft, the dinghy EDNAMAIR, the fishing boat TOKA MARU II, a passing freighter,
// three orcas, the six Robertsons and Robin, the flare, a chart table far away (x 5000). Recreations, not footage.
const LU: any = {};
const luFr = (x: number) => x - Math.floor(x);
const luAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
const luMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const LU_SERIF = "Georgia, 'DejaVu Serif', serif", LU_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const luTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const luTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = LU_SERIF) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
// old paper: warm base, fibers, foxing spots, darker edges
const luAged = (c: CanvasRenderingContext2D, w: number, h: number, base = '#e9dcc0', seed = 1) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 220; i++) { const k = luFr(Math.sin(i * 12.9898 + seed) * 43758.5); c.fillStyle = `rgba(110,80,40,${0.02 + k * 0.05})`; c.fillRect(luFr(i * 0.754877 + seed) * w, luFr(i * 0.569840 + seed * 0.3) * h, 1 + k * 2, 1 + k * 2); }
  for (let i = 0; i < 14; i++) { const x = luFr(i * 0.618 + seed) * w, y = luFr(i * 0.382 + seed * 0.7) * h, r = 6 + luFr(i * 0.91) * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(140,95,40,0.22)'); g.addColorStop(1, 'rgba(140,95,40,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const e = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); e.addColorStop(0, 'rgba(90,60,20,0)'); e.addColorStop(1, 'rgba(90,60,20,0.38)'); c.fillStyle = e; c.fillRect(0, 0, w, h);
};
const luLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 22, col = '#6e6352', hgt = 6) => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.07, hgt); } };
// ---- materials
const luGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const luBoards = (key: string, base: string, vertical = false, w = 0.18) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 }), 'lu-boards-' + key, { bump: 0.02, color: `
  vec2 q = ${vertical ? 'vec2(p3World.x + p3World.z, p3World.y)' : 'vec2(p3World.y, p3World.x + p3World.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 6.0)) * 0.5 + p3N(vec2(q.x * 80.0, q.y * 3.0)) * 0.5; float peel = smoothstep(0.62, 0.75, p3F(q * 1.3 + id));
  vec3 c = vec3(${base}) * (0.7 + 0.35 * p3H1(vec2(id, 1.0))) * (0.8 + 0.3 * grain); c = mix(c, vec3(0.32, 0.24, 0.17), peel * 0.7); c *= 1.0 - 0.6 * seam;
  diffuseColor.rgb = c; p3Ht = grain * 0.4 - seam + peel * 0.3;` });
const luWood = (key: string, base: string, sc = 6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 }), 'lu-wood-' + key, { bump: 0.006, roughness: 'roughnessFactor = mix(0.25, 0.6, p3Rough);', color: `
  vec2 p = p3World.xz + p3World.zy * 0.4 + p3World.xy * 0.2; float rings = fract((p.x * 0.6 + p3N(p * vec2(0.6, 3.0)) * 1.4) * ${sc.toFixed(1)});
  vec3 c = vec3(${base}) * (0.7 + 0.35 * smoothstep(0.15, 0.85, rings)) * (0.9 + 0.15 * p3N(p * 30.0)); p3Rough = p3N(p * 4.0); diffuseColor.rgb = c; p3Ht = rings * 0.3;` });
const luPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 }), 'lu-plaster-' + key, { bump: 0.02, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float n = p3F(p * 0.8), f = p3N(p * 22.0); float stain = smoothstep(0.55, 0.8, p3F(p * vec2(1.6, 0.4) + 4.0)) * smoothstep(3.5, 0.5, p3World.y - ${'0.0'});
  vec3 c = vec3(${base}) * (0.75 + 0.35 * n) * (0.9 + 0.15 * f); c *= 1.0 - 0.35 * stain; diffuseColor.rgb = c; p3Ht = n * 0.6 + f * 0.4;` });
const luBrass = () => LU.brass = LU.brass || new THREE.MeshStandardMaterial({ color: '#c9a04a', roughness: 0.22, metalness: 1.0 });
const luLeather = (c = '#3b2416') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'lu-leather-' + c, { bump: 0.01, color: `
  float n = p3N(p3World.xy * 60.0 + p3World.zy * 40.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.3 * n); p3Ht = n;` });
const luCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), 'lu-cloth-' + key, { bump: 0.004, color: `
  vec3 q = p3World * 34.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; float fold = p3N(vec2(p3World.x * 3.0 + p3World.z * 3.0, p3World.y * 1.2)); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.12 * w + 0.18 * fold); p3Ht = w * 0.3 + fold;` });
const luSheetM = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
const luSheet = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 8), luSheetM(tex)); m.castShadow = true; m.receiveShadow = true; return m; };
// ---- light sprites
const luSprite = (tex: THREE.Texture, w: number, h: number, additive = true, depth = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.set(w, h, 1); return s; };
const luSoftT: Record<string, THREE.Texture> = {};
const luSoft = (rgb: string, core = 1) => luSoftT[rgb + core] = luSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const luHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = luSprite(luSoft(rgb, core), size, size); s.position.set(...p); return s; };
const luOp = (s: THREE.Sprite, op: number) => { s.visible = op > 0.01; (s.material as THREE.SpriteMaterial).opacity = op; };
const luBeamM = (col: string, op: number) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
// fog banks: big soft gray sprites drifting (normal blending, low opacity)
const luFogT = () => LU.fogT = LU.fogT || p3Paint(256, 128, (c) => { for (let i = 0; i < 26; i++) { const x = 30 + luFr(i * 0.618) * 196, y = 40 + luFr(i * 0.382) * 50, r = 30 + luFr(i * 0.77) * 40;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(120,135,160,0.16)'); g.addColorStop(1, 'rgba(120,135,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } });
// ---- people: jointed figures. pose({ walk, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean })
type LuPose = { walk?: number; run?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number };
const luPerson = (o: { coat: string; pants?: string; skin?: string; hat?: 'fedora' | 'boater' | 'cap' | 'cloche' | 'none'; hatC?: string; woman?: boolean; dress?: string; long?: boolean; s?: number; dark?: boolean; hair?: string; beard?: string; longHair?: boolean }) => {
  const black = p3Std('#050507', 0.7), skin = o.dark ? black : p3Std(o.skin || '#c99a74', 0.55), coat = o.dark ? black : luCloth(o.coat), pants = o.dark ? black : luCloth(o.pants || '#1d1d22'), shoe = o.dark ? black : p3Std('#120c08', 0.3, 0.2);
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
  if (o.woman) body.add(p3Mesh(new THREE.CylinderGeometry(0.19, o.long ? 0.36 : 0.3, o.long ? 0.86 : 0.6, 22, 1), luCloth(o.dress || o.coat, 'dress' + (o.dress || o.coat)), { p: [0, o.long ? 0.5 : 0.62, 0], s: [1, 1, 0.8] }));
  else if (o.long) body.add(p3Mesh(new THREE.CylinderGeometry(0.21, 0.3, 0.72, 20, 1, true), coat, { p: [0, 0.6, 0], s: [1, 1, 0.75] }));
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.16; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.12, 22, 18), skin, { s: [0.88, 1.08, 0.95] }));
  if (!o.dark) { const hairC = o.hair || (o.woman ? '#2a1a10' : '#18110c'), hair = p3Std(hairC, 0.85);
    head.add(p3Mesh(new THREE.SphereGeometry(0.123, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, { p: [0, 0.015, -0.006], s: [0.9, 1.08, 0.97] }));
    if (o.woman) head.add(p3Mesh(p3Ball(0.065, 12, 10), hair, { p: [0, 0.02, -0.12] }));
    if (o.longHair) head.add(p3Mesh(p3Ball(0.115, 14, 10), hair, { p: [0, -0.04, -0.04], s: [1.02, 0.9, 0.95] }));
    if (o.beard) head.add(p3Mesh(p3Ball(0.1, 14, 10), p3Std(o.beard, 0.9), { p: [0, -0.075, 0.045], s: [0.92, 0.72, 0.75] }));
    const eye = p3Std('#0d0a08', 0.3); head.add(p3Mesh(p3Ball(0.014, 8, 6), eye, { p: [-0.038, 0.02, 0.105] }), p3Mesh(p3Ball(0.014, 8, 6), eye, { p: [0.038, 0.02, 0.105] }),
      p3Mesh(p3Cone(0.017, 0.05, 6), skin, { p: [0, -0.01, 0.118], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(0.05, 0.007, 0.01), p3Std('#6a3a2a', 0.6), { p: [0, -0.06, 0.103] }),
      p3Mesh(p3Ball(0.025, 8, 6), skin, { p: [-0.105, 0, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.025, 8, 6), skin, { p: [0.105, 0, 0], s: [0.5, 1, 0.8] })); }
  const hc = o.dark ? black : p3Std(o.hatC || '#16161a', 0.6), hat = o.hat || 'none';
  if (hat === 'fedora') head.add(p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 28), hc, { p: [0, 0.1, 0] }), p3Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.11, 22), hc, { p: [0, 0.16, 0] }));
  if (hat === 'boater') head.add(p3Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 28), p3Std('#d8c48a', 0.8), { p: [0, 0.1, 0] }), p3Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.07, 22), p3Std('#d8c48a', 0.8), { p: [0, 0.14, 0] }), p3Mesh(new THREE.CylinderGeometry(0.117, 0.117, 0.022, 22), p3Std('#2a2a33', 0.6), { p: [0, 0.12, 0] }));
  if (hat === 'cap') head.add(p3Mesh(new THREE.CylinderGeometry(0.13, 0.125, 0.06, 18), hc, { p: [0, 0.1, 0] }), p3Mesh(p3Box(0.16, 0.01, 0.1), hc, { p: [0, 0.08, 0.11] }));
  if (hat === 'cloche') head.add(p3Mesh(new THREE.SphereGeometry(0.135, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hc, { p: [0, 0.02, 0] }), p3Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.012, 24), hc, { p: [0, -0.005, 0] }));
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); if (o.s) root.scale.setScalar(o.s);
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, legR: R, legL: L, pose(p: LuPose = {}) {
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
const luLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };

// ===================== THE SEA =====================
// one wave function shared by the GPU (the water surface) and the CPU (boats, people, cameras that float)
// each wave: direction x, direction z, number k (2π / length), speed w, phase, amplitude
const LU_WAVES = [[1.0, 0.0, 0.16, 0.9, 0.0, 0.55], [0.71, 0.7, 0.23, 1.15, 1.7, 0.38], [-0.4, 0.92, 0.31, 1.35, 3.1, 0.27], [0.93, -0.37, 0.47, 1.7, 4.4, 0.16], [-0.8, -0.6, 0.71, 2.1, 0.9, 0.1], [0.2, 0.98, 1.05, 2.6, 2.2, 0.06]];
const LU_AMP = { value: 0.5 }, LU_FOAM = { value: 0.3 };
const luWave = (x: number, z: number, t: number) => { let h = 0; for (const [dx, dz, k, w, ph, a] of LU_WAVES) h += a * Math.sin((dx * x + dz * z) * k + t * w + ph); return h * LU_AMP.value; };
const LU_WAVE_GLSL = `
  float luH(vec2 p, float t) { float h = 0.0; ${LU_WAVES.map(([dx, dz, k, w, ph, a]) => `h += ${a.toFixed(3)} * sin(dot(vec2(${dx.toFixed(3)}, ${dz.toFixed(3)}), p) * ${k.toFixed(3)} + t * ${w.toFixed(3)} + ${ph.toFixed(3)});`).join(' ')} return h * uAmp; }
  vec2 luG(vec2 p, float t) { vec2 g = vec2(0.0); ${LU_WAVES.map(([dx, dz, k, w, ph, a]) => `g += ${(a * k).toFixed(4)} * vec2(${dx.toFixed(3)}, ${dz.toFixed(3)}) * cos(dot(vec2(${dx.toFixed(3)}, ${dz.toFixed(3)}), p) * ${k.toFixed(3)} + t * ${w.toFixed(3)} + ${ph.toFixed(3)});`).join(' ')} return g * uAmp; }`;
const LU_DEEP = { value: new THREE.Color('#0a2a40') }, LU_SHAL = { value: new THREE.Color('#1d5a72') }, LU_UNDER = { value: new THREE.Color('#2a7a8a') };
const luWaterMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.08, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.9 }), 'lu-water', {
  uniforms: { uAmp: LU_AMP, uFoam: LU_FOAM, uT: P3_T, uDeep: LU_DEEP, uShal: LU_SHAL, uUnder: LU_UNDER }, glsl: LU_WAVE_GLSL, bump: 0.05, glow: true,
  vertex: 'float luh = luH(p3World.xz, uT); transformed.y += luh; p3World.y += luh;',
  normal: 'vec3 objectNormal; { vec3 luwp = (modelMatrix * vec4(position, 1.0)).xyz; vec2 lug = luG(luwp.xz, uT); objectNormal = normalize(vec3(-lug.x, 1.0, -lug.y)); }',
  color: `float h = p3World.y / max(uAmp, 0.05); float n = p3F(p3World.xz * 0.35 + vec2(uT * 0.05, uT * 0.03));
    float crest = smoothstep(0.5, 1.15, h + n * 0.55) * uFoam; float streak = smoothstep(0.62, 0.9, p3F(p3World.xz * vec2(1.4, 0.7) + vec2(uT * 0.15, 0.0))) * 0.35 * uFoam;
    vec3 c = mix(uDeep, uShal, clamp(h * 0.35 + 0.35, 0.0, 1.0)); float f = clamp(crest + streak * (0.4 + h * 0.3), 0.0, 1.0); c = mix(c, vec3(0.9, 0.94, 0.96), f);
    p3Rough = f; p3Ht = p3N(p3World.xz * 5.0 + uT * 0.7) * 0.5 + p3N(p3World.xz * 13.0 - uT * 1.3) * 0.35;
    if (!gl_FrontFacing) { float cau = smoothstep(0.55, 0.95, 1.0 - p3V(p3World.xz * 0.9 + uT * 0.25).x * 1.4); c = uUnder * 0.6; p3Glow = uUnder * (0.35 + 0.5 * cau); } diffuseColor.rgb = c;`,
  roughness: 'roughnessFactor = mix(0.05, 0.75, p3Rough);' });
// sail-cloth, rubber, fiberglass, paint with planks (object coordinates: they move with the boat)
const luHullMat = (key: string, top: string, boot: string, bottom: string, o: { planks?: number; rust?: number; wl?: number; rough?: number } = {}) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: o.rough ?? 0.38, side: THREE.DoubleSide }), 'lu-hull-' + key, { bump: 0.012, color: `
  float y = p3Pos.y, wl = ${(o.wl ?? 0).toFixed(3)}; vec3 c = vec3(${top}); float pl = ${(o.planks ?? 0).toFixed(3)};
  float plank = pl > 0.0 ? smoothstep(0.0, 0.08, fract(y / pl)) : 1.0; c *= 0.9 + 0.1 * plank; float n = p3F(p3Pos.xy * 2.5 + p3Pos.zy);
  c *= 0.86 + 0.18 * n; float streak = smoothstep(0.62, 0.9, p3N(vec2(p3Pos.x * 3.0 + p3Pos.z * 2.0, y * 0.25))) * smoothstep(wl - 0.2, wl + 1.8, y) * ${(o.rust ?? 0).toFixed(3)};
  c = mix(c, vec3(0.42, 0.22, 0.1), streak); c = mix(c, vec3(${boot}), step(y, wl + 0.14) * step(wl, y)); c = mix(c, vec3(${bottom}), step(y, wl));
  diffuseColor.rgb = c; p3Ht = plank * 0.5 + n * 0.3;` });
const luTeak = () => LU.teak = LU.teak || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, side: THREE.DoubleSide }), 'lu-teak', { bump: 0.01, color: `
  float s = fract(p3Pos.z / 0.11); float id = floor(p3Pos.z / 0.11); float g = p3N(vec2(p3Pos.x * 4.0 + id * 9.0, id)) * 0.5 + p3N(vec2(p3Pos.x * 40.0, id * 3.0)) * 0.5;
  vec3 c = vec3(0.55, 0.38, 0.22) * (0.75 + 0.35 * g) * (0.85 + 0.25 * p3H1(vec2(id, 2.0))); c *= mix(0.25, 1.0, smoothstep(0.0, 0.07, s)); diffuseColor.rgb = c; p3Ht = s * 0.2 + g * 0.3;` });
const luVarnish = () => LU.varn = LU.varn || luWood('varn', '0.62, 0.4, 0.2', 9);
const luRubber = (c: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, side: THREE.DoubleSide }), 'lu-rub-' + c, { bump: 0.004, color: `
  float n = p3F(p3Pos.xz * 6.0 + p3Pos.y * 3.0); diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.8 + 0.25 * n); p3Ht = n;` });
const luSailM = () => LU.sailM = LU.sailM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, side: THREE.DoubleSide }), 'lu-sail', { bump: 0.003, color: `
  float seam = smoothstep(0.92, 1.0, fract(p3Pos.y / 0.9)); float n = p3N(p3Pos.xy * 30.0); diffuseColor.rgb = vec3(0.93, 0.9, 0.82) * (0.88 + 0.1 * n) * (1.0 - 0.18 * seam); p3Ht = seam + n * 0.2;` });

// ---- a hull lofted from cross-sections. x: stern (-L/2) to bow (+L/2), the water line at y = 0, F freeboard above it, D deep below it
const luHullGeo = (L: number, B: number, D: number, o: { F?: number; transom?: number; sheer?: number; N?: number; M?: number; flat?: number } = {}) => {
  const N = o.N ?? 36, M = o.M ?? 10, F = o.F ?? 0.9, tr = o.transom ?? 0.7, sh = o.sheer ?? 0.25, fl = o.flat ?? 1.6;
  const half = (s: number) => s < 0.42 ? B / 2 * (tr + (1 - tr) * Math.sin(s / 0.42 * Math.PI / 2)) : B / 2 * Math.pow(Math.max(0, Math.cos((s - 0.42) / 0.58 * Math.PI / 2)), 0.75);
  const top = (s: number) => F + sh * Math.pow(Math.abs(s - 0.42) / 0.58, 2) * (s > 0.42 ? 1 : 0.45);
  const dep = (s: number) => D * (0.5 + 0.5 * Math.sin(Math.min(1, s * 1.1) * Math.PI));
  const xs = (s: number) => -L / 2 + s * L;
  const pos: number[] = [], idx: number[] = [];
  for (const side of [1, -1]) { const base = pos.length / 3;
    for (let i = 0; i <= N; i++) { const s = i / N, hb = half(s), tp = top(s), dp = dep(s);
      for (let j = 0; j <= M; j++) { const th = j / M * Math.PI / 2; pos.push(xs(s), tp - (tp + dp) * Math.pow(Math.sin(th), fl), side * hb * Math.pow(Math.cos(th), 0.5)); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  // the transom: a fan closing the stern
  const tb = pos.length / 3; pos.push(xs(0), (top(0) - dep(0)) * 0.5, 0);
  for (let j = 0; j <= M; j++) { const th = j / M * Math.PI / 2; pos.push(xs(0), top(0) - (top(0) + dep(0)) * Math.pow(Math.sin(th), fl), half(0) * Math.pow(Math.cos(th), 0.5)); }
  for (let j = M; j >= 0; j--) { const th = j / M * Math.PI / 2; pos.push(xs(0), top(0) - (top(0) + dep(0)) * Math.pow(Math.sin(th), fl), -half(0) * Math.pow(Math.cos(th), 0.5)); }
  for (let j = 1; j < 2 * (M + 1); j++) idx.push(tb, tb + j, tb + j + 1);
  const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hull.setIndex(idx); hull.computeVertexNormals();
  // the deck: same outline, slightly cambered
  const dp: number[] = [], di: number[] = [], K = 6;
  for (let i = 0; i <= N; i++) { const s = i / N, hb = half(s), tp = top(s); for (let j = 0; j <= K; j++) { const v = j / K * 2 - 1; dp.push(xs(s), tp - 0.02 + 0.06 * (1 - v * v) * hb / (B / 2), v * hb * 0.98); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; di.push(a, a + 1, b, b, a + 1, b + 1); }
  const deck = new THREE.BufferGeometry(); deck.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); deck.setIndex(di); deck.computeVertexNormals();
  return { hull, deck, half, top, dep, xs, L, B, D, F };
};
// a sail: a triangle (a, b, c in the xy plane) subdivided, with a belly toward +z
const luSail = (a: number[], b: number[], c: number[], belly = 0.4, n = 10) => {
  const pos: number[] = [], idx: number[] = [], id = (i: number, j: number) => (i * (2 * n + 3 - i)) / 2 + j;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; pos.push(a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, belly * 27 * u * v * w); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { idx.push(id(i, j), id(i + 1, j), id(i, j + 1)); if (j < n - i - 1) idx.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, luSailM()); };
const luShadow = (g: THREE.Object3D) => { g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
const luText = (txt: string, w: number, h: number, size: number, col: string, font = LU_FONT, bg = 'rgba(0,0,0,0)') => luTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); luTxt(c, txt, w / 2, h / 2 + size * 0.05, size, col, 900, 'center', font); });
const luLabel = (txt: string, w: number, h: number, size: number, col: string, font = LU_SERIF) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: luText(txt, 1024, Math.round(1024 * h / w), Math.round(size * 1024 / w), col, font), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));

// ---- LUCETTE: a 13 m wooden schooner (two masts, white hull, teak deck, a cabin), with a cabin inside that can flood
const luLucette = () => {
  const G = luHullGeo(13, 3.7, 1.8, { F: 0.95, transom: 0.66, sheer: 0.42 }), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const hullM = luHullMat('luc', '0.9, 0.88, 0.82', '0.1, 0.22, 0.2', '0.42, 0.13, 0.08', { planks: 0.16, rust: 0.15 });
  body.add(new THREE.Mesh(G.hull, hullM), new THREE.Mesh(G.deck, luTeak()));
  const sAt = (x: number) => (x + 6.5) / 13;
  // bulwark rail and stanchions
  const railM = luVarnish(), metal = p3Std('#c8ccd0', 0.25, 0.9);
  for (const side of [1, -1]) { const pts: number[][] = []; for (let i = 1; i <= 14; i++) { const s = 0.04 + i / 14 * 0.86, x = G.xs(s), y = G.top(s) + 0.55, z = side * G.half(s) * 0.97; pts.push([x, y, z]); body.add(p3Rod([x, G.top(s), z], [x, y, z], 0.015, metal)); }
    body.add(p3Tube(pts, 0.025, railM, 40)); body.add(p3Tube(pts.map(([x, y, z]) => [x, G.top(sAt(x)) + 0.06, z * 1.01]), 0.05, railM, 40)); }
  // cabin trunk with windows and a hatch
  const cab = p3Group(p3Mesh(p3Box(4.4, 0.62, 2.1), luVarnish(), { p: [0, 0.31, 0] }), p3Mesh(p3Box(4.6, 0.07, 2.3), p3Std('#e8e2d2', 0.5), { p: [0, 0.65, 0] }));
  for (const z of [1.06, -1.06]) for (let i = 0; i < 4; i++) cab.add(p3Mesh(p3Box(0.5, 0.2, 0.02), p3Std('#0d1a22', 0.05, 0.6), { p: [-1.5 + i * 1.0, 0.36, z] }));
  cab.add(p3Mesh(p3Box(0.9, 0.18, 0.9), luVarnish(), { p: [-1.7, 0.76, 0] })); cab.position.set(-0.6, G.top(sAt(-0.6)) - 0.02, 0); body.add(cab);
  // masts, booms, bowsprit, sails, rigging
  const mastM = p3Std('#b98a52', 0.45); const fore = 2.7, main = -1.7, fH = 11.2, mH = 13.4;
  body.add(p3Mesh(new THREE.CylinderGeometry(0.08, 0.12, fH, 14), mastM, { p: [fore, G.top(sAt(fore)) + fH / 2, 0] }), p3Mesh(new THREE.CylinderGeometry(0.09, 0.13, mH, 14), mastM, { p: [main, G.top(sAt(main)) + mH / 2, 0] }));
  body.add(p3Rod([fore, 1.75, 0], [0.4, 1.7, 0], 0.06, mastM), p3Rod([main, 1.65, 0], [-6.2, 1.6, 0], 0.07, mastM), p3Rod([6.2, G.top(0.97), 0], [8.4, G.top(1) + 0.3, 0], 0.07, mastM));
  const sails = new THREE.Group(); body.add(sails); LU.sails = sails;
  const ms = luSail([main + 0.05, 1.75, 0], [-6.1, 1.7, 0], [main + 0.05, mH + 0.9, 0], 0.45); const fs = luSail([fore + 0.05, 1.85, 0], [0.5, 1.8, 0], [fore + 0.05, fH + 0.8, 0], 0.4);
  const jib = luSail([8.3, G.top(1) + 0.35, 0], [4.2, 1.55, 0], [fore + 0.1, fH - 0.3, 0], 0.35); sails.add(ms, fs, jib);
  const wire = p3Std('#2a2a2a', 0.4, 0.6);
  for (const [a, b] of [[[fore, fH + 0.9, 0], [8.4, G.top(1) + 0.3, 0]], [[main, mH + 1.0, 0], [fore, fH + 0.9, 0]], [[main, mH + 1.0, 0], [-6.3, G.top(0) + 0.3, 0]],
    [[fore, fH, 0], [fore - 0.3, G.top(sAt(fore)), 1.7]], [[fore, fH, 0], [fore - 0.3, G.top(sAt(fore)), -1.7]], [[main, mH, 0], [main - 0.3, G.top(sAt(main)), 1.8]], [[main, mH, 0], [main - 0.3, G.top(sAt(main)), -1.8]]] as number[][][]) body.add(p3Rod(a, b, 0.012, wire, 5));
  // wheel at the stern
  const wheel = p3Group(p3Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 28), luVarnish(), {}), ...[0, 1, 2, 3].map((k) => p3Mesh(p3Box(0.96, 0.03, 0.03), luVarnish(), { r: [0, 0, k * Math.PI / 4] })));
  wheel.position.set(-4.9, G.top(sAt(-4.9)) + 0.85, 0); wheel.rotation.y = Math.PI / 2; body.add(wheel, p3Mesh(p3Box(0.18, 0.8, 0.18), luVarnish(), { p: [-4.95, G.top(sAt(-4.9)) + 0.4, 0] }));
  // her name on the transom and on the bow
  const tn = luLabel('LUCETTE', 2.0, 0.42, 300, '#1a2a44'); tn.position.set(-6.53, G.top(0) - 0.45, 0); tn.rotation.y = -Math.PI / 2; body.add(tn);
  for (const z of [1, -1]) { const bn = luLabel('LUCETTE', 1.5, 0.32, 300, '#1a2a44'); bn.position.set(4.6, G.top(sAt(4.6)) - 0.3, z * (G.half(sAt(4.6)) + 0.03)); bn.rotation.y = z > 0 ? 0 : Math.PI; body.add(bn); }
  // the crack where the orcas hit (starboard, forward, under the water line) and its water
  const crackT = luTex(512, 256, (c) => { c.strokeStyle = '#0a0706'; c.lineCap = 'round'; for (let k = 0; k < 9; k++) { c.lineWidth = 9 - k * 0.7; c.beginPath(); let x = 256, y = 128; c.moveTo(x, y); for (let i = 0; i < 6; i++) { x += Math.cos(k * 0.7 + i * 0.4) * (28 + i * 6) * (k % 2 ? 1 : -1); y += Math.sin(k * 1.9 + i) * 22; c.lineTo(x, y); } c.stroke(); } });
  LU.crack = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshStandardMaterial({ map: crackT, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.6 }));
  LU.crack.position.set(2.6, -0.3, G.half(sAt(2.6)) * 0.93 + 0.05); LU.crack.rotation.y = -0.12; body.add(LU.crack);
  // the cabin inside: floor, bunks, a table, a hanging lamp, and the water that rises
  const sole = p3Mesh(p3Box(6.8, 0.05, 2.2), luTeak(), { p: [-0.4, -0.75, 0] }); body.add(sole);
  for (const z of [0.95, -0.95]) body.add(p3Mesh(p3Box(3.2, 0.45, 0.65), luCloth('#2a4a6a'), { p: [-1.2, -0.5, z] }));
  body.add(p3Mesh(p3Box(1.0, 0.06, 0.7), luVarnish(), { p: [-0.9, -0.05, 0] }), p3Mesh(p3Box(0.08, 0.7, 0.08), luVarnish(), { p: [-0.9, -0.4, 0] }));
  LU.cabLamp = new THREE.PointLight('#ffcf8a', 0, 7, 1.5); LU.cabLamp.position.set(-0.6, 0.6, 0); body.add(LU.cabLamp, p3Mesh(p3Ball(0.06, 10, 8), luGlow('#ffd9a0', 3), { p: [-0.6, 0.62, 0] }));
  LU.inWater = p3Mesh(new THREE.PlaneGeometry(7.0, 2.6, 30, 12), new THREE.MeshStandardMaterial({ color: '#1f4a50', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.86 }), { p: [-0.3, -0.7, 0], r: [-Math.PI / 2, 0, 0] }); body.add(LU.inWater);
  luShadow(g); g.rotation.order = 'YZX'; return Object.assign(g, { G, body }); };

// ---- EDNAMAIR: the 2.75 m fiberglass dinghy (two thwarts, oars)
const luDinghy = () => { const G = luHullGeo(2.75, 1.32, 0.38, { F: 0.3, transom: 0.78, sheer: 0.1, N: 22, M: 8 }), g = new THREE.Group();
  g.add(new THREE.Mesh(G.hull, luHullMat('ed', '0.92, 0.92, 0.88', '0.3, 0.42, 0.5', '0.75, 0.78, 0.76', { rust: 0.25, rough: 0.3 })));
  g.add(p3Tube([[-1.3, 0.3, 0.6], [-0.2, 0.31, 0.66], [0.9, 0.33, 0.48], [1.36, 0.37, 0.02], [0.9, 0.33, -0.48], [-0.2, 0.31, -0.66], [-1.3, 0.3, -0.6]], 0.03, p3Std('#d8d4cc', 0.5), 30));
  for (const x of [-0.55, 0.45]) g.add(p3Mesh(p3Box(0.22, 0.04, G.half((x + 1.375) / 2.75) * 1.9), luVarnish(), { p: [x, 0.12, 0] }));
  g.add(p3Mesh(p3Box(2.0, 0.03, 0.7), luVarnish(), { p: [-0.1, -0.22, 0] }));
  for (const z of [1, -1]) g.add(p3Rod([-0.3, 0.38, z * 0.66], [1.1, 0.3, z * 1.25], 0.025, luVarnish(), 6));
  const tn = luLabel('EDNAMAIR', 0.9, 0.16, 300, '#1a2a44', LU_FONT); tn.position.set(-1.39, 0.14, 0); tn.rotation.y = -Math.PI / 2; g.add(tn);
  luShadow(g); g.rotation.order = 'YZX'; return Object.assign(g, { G }); };

// ---- the life raft: two orange/black tubes, a floor, an orange canopy with an open door; deflate(k) sags it
const luRaft = () => { const g = new THREE.Group(), org = luRubber('#e8661e'), blk = luRubber('#26262a');
  const t1 = p3Mesh(new THREE.TorusGeometry(1.15, 0.18, 14, 44), blk, { p: [0, 0.12, 0], r: [Math.PI / 2, 0, 0] }), t2 = p3Mesh(new THREE.TorusGeometry(1.15, 0.18, 14, 44), org, { p: [0, 0.46, 0], r: [Math.PI / 2, 0, 0] });
  const floor = p3Mesh(new THREE.CircleGeometry(1.15, 32), p3Std('#33363a', 0.8), { p: [0, -0.02, 0], r: [-Math.PI / 2, 0, 0] });
  const canopy = p3Mesh(new THREE.SphereGeometry(1.28, 34, 12, 0.9, Math.PI * 2 - 1.6, 0, Math.PI / 2), luRubber('#f07a2a'), { p: [0, 0.6, 0], s: [1, 0.95, 1] });
  const arch = p3Mesh(new THREE.TorusGeometry(1.25, 0.06, 8, 30, Math.PI), org, { p: [0, 0.6, 0] });
  const beacon = p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 10), luGlow('#fff2c0', 1.5), { p: [0, 1.85, 0] });
  g.add(t1, t2, floor, canopy, arch, beacon); luShadow(g); g.rotation.order = 'YZX';
  return Object.assign(g, { canopy, t2, deflate(k: number) { t2.scale.set(1, 1, 1 - 0.55 * k); t2.position.y = 0.46 - 0.16 * k; t2.rotation.z = 0.18 * k; canopy.scale.set(1, 0.95 - 0.45 * k, 1); canopy.position.y = 0.6 - 0.2 * k; canopy.rotation.z = 0.25 * k; arch.visible = k < 0.5; beacon.visible = k < 0.5; } }); };

// ---- TOKA MARU II: a 36 m Japanese fishing boat (navy hull, white bridge, masts, lights); her name on the bow
const luTrawler = (name = 'TOKA MARU II', big = false) => {
  const L = big ? 110 : 36, B = big ? 17 : 7.4, G = luHullGeo(L, B, big ? 7 : 3, { F: big ? 6 : 2.4, transom: 0.8, sheer: big ? 1.6 : 1.2, N: 30, M: 8, flat: 1.2 }), g = new THREE.Group();
  g.add(new THREE.Mesh(G.hull, luHullMat(big ? 'frt' : 'tok', big ? '0.2, 0.22, 0.24' : '0.08, 0.14, 0.3', '0.9, 0.9, 0.88', '0.5, 0.1, 0.08', { rust: 0.55 })), new THREE.Mesh(G.deck, p3Std('#5a5e60', 0.8)));
  const white = p3Std('#e8e6de', 0.55), dark = p3Std('#0c1418', 0.1, 0.5), sx = big ? 3 : 1;
  const sup = p3Group(p3Mesh(p3Box(8 * sx, 2.6 * sx, 5.6 * sx), white, { p: [0, 1.3 * sx, 0] }), p3Mesh(p3Box(5.6 * sx, 2.2 * sx, 5.0 * sx), white, { p: [0.6 * sx, 3.7 * sx, 0] }), p3Mesh(p3Box(5.7 * sx, 0.6 * sx, 5.1 * sx), dark, { p: [0.6 * sx, 4.0 * sx, 0] }),
    p3Mesh(p3Box(0.1, 0.7 * sx, 4.4 * sx), dark, { p: [3.45 * sx, 3.9 * sx, 0] }), p3Mesh(new THREE.CylinderGeometry(0.6 * sx, 0.7 * sx, 2.6 * sx, 16), p3Std(big ? '#2a2a2a' : '#c8b28a', 0.5), { p: [-2.2 * sx, 5.2 * sx, 0] }));
  sup.position.set(big ? -L * 0.36 : -L * 0.18, G.top(big ? 0.14 : 0.32) - 0.1, 0); g.add(sup);
  const mast = p3Std('#d8d4c8', 0.5, 0.3);
  if (!big) { g.add(p3Rod([-5, 8.5, 0], [-5, 15, 0], 0.12, mast), p3Rod([9, G.top(0.75), 0], [9, 13, 0], 0.15, mast), p3Rod([9, 12, 0], [3, 4.5, 0], 0.07, mast), p3Rod([9, 12, 0], [15, G.top(0.95) + 0.5, 0], 0.05, mast));
    g.add(p3Rod([-15, G.top(0.05), -3.2], [-15, 7, -3.2], 0.15, mast), p3Rod([-15, G.top(0.05), 3.2], [-15, 7, 3.2], 0.15, mast), p3Rod([-15, 7, -3.2], [-15, 7, 3.2], 0.15, mast));
    LU.tokLights = [p3Mesh(p3Ball(0.18, 10, 8), luGlow('#ff3a2a', 3), { p: [-3.0, 7.2, -3.0] }), p3Mesh(p3Ball(0.18, 10, 8), luGlow('#2aff6a', 3), { p: [-3.0, 7.2, 3.0] }), p3Mesh(p3Ball(0.2, 10, 8), luGlow('#fff6dc', 4), { p: [-5, 15.1, 0] })]; LU.tokLights.forEach((m: any) => g.add(m));
    for (const z of [1, -1]) { const n = luLabel(name, 7.2, 1.1, 300, '#f4f1e8', LU_FONT); n.position.set(11.5, G.top(0.82) - 0.85, z * (G.half(0.82) + 0.06)); n.rotation.y = z > 0 ? 0 : Math.PI; g.add(n); }
    // her rail and a few crates and floats on deck
    for (const side of [1, -1]) g.add(p3Tube(Array.from({ length: 10 }, (_, i) => { const s = 0.05 + i / 9 * 0.88; return [G.xs(s), G.top(s) + 0.9, side * G.half(s) * 0.96]; }), 0.05, white, 30));
    for (let i = 0; i < 8; i++) g.add(p3Mesh(p3Ball(0.3, 10, 8), p3Std(i % 2 ? '#e8661e' : '#f2c14e', 0.5), { p: [2 + i * 0.7, G.top(0.6) + 0.3, -2.4 + (i % 3) * 0.3] })); }
  else { for (let i = 0; i < 6; i++) g.add(p3Mesh(p3Box(10, 5, 13), p3Std(['#8a3a2a', '#2a5a8a', '#c8a03a', '#3a6a4a', '#8a3a2a', '#5a5a5a'][i], 0.6), { p: [-22 + i * 12, G.F + 2.5, 0] })); }
  luShadow(g); g.rotation.order = 'YZX'; return Object.assign(g, { G }); };

// ---- killer whale: a smooth black body with the white belly, eye patch and gray saddle; tall dorsal fin; flukes that beat
const luOrca = () => { const len = 3.1;
  const geo = p3Blob((x, y, z) => { const u = x, r = Math.pow(Math.max(0, 1 - u * u), 0.55) * (u < 0 ? 1 + u * 0.7 : 1) * (u > 0.55 ? 1 - (u - 0.55) * 0.5 : 1); return [u * len, y * r * 0.82 - (u > 0.6 ? (u - 0.6) * 0.25 : 0), z * r * 0.72] as Vec3; },
    (X, Y, Z) => { const u = X / len, r = Math.max(0.05, Math.pow(Math.max(0, 1 - u * u), 0.55) * 0.8);
      const belly = Y < -0.28 * r && u > -0.62 && u < 0.86, flank = u > -0.45 && u < -0.05 && Y < 0.05 * r && Math.abs(Z) > 0.45 * r, eye = u > 0.52 && u < 0.78 && Y > 0.05 && Y < 0.32 && Math.abs(Z) > 0.3;
      const saddle = u > -0.35 && u < 0.02 && Y > 0.5 * r; return (belly || flank || eye ? [0.93, 0.93, 0.9] : saddle ? [0.38, 0.4, 0.42] : [0.025, 0.028, 0.035]) as Vec3; }, 56, 30);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.05 }), black = p3Std('#06070a', 0.2, 0.05);
  const g = new THREE.Group(), body = p3Mesh(geo, m, {}); g.add(body);
  const fin = p3Mesh(p3Extruded([[0.75, 0], [-0.45, 0], [-0.32, 0.6], [-0.2, 1.75], [0.05, 1.3], [0.4, 0.5]], 0.1), black, { p: [0.15, 0.58, 0] }); g.add(fin);
  for (const z of [1, -1]) g.add(p3Mesh(p3Ball(0.3, 12, 8), black, { p: [1.1, -0.42, z * 0.55], s: [1.6, 0.25, 1.0], r: [0, z * 0.5, z * 0.4] }));
  const tail = new THREE.Group(); tail.position.set(-len + 0.15, 0.02, 0); g.add(tail);
  const fl = p3Mesh(p3Extruded([[0.2, 0], [-0.45, 0.95], [-0.9, 1.05], [-0.55, 0.25], [-0.62, 0], [-0.55, -0.25], [-0.9, -1.05], [-0.45, -0.95]], 0.07), black, { r: [Math.PI / 2, 0, 0] }); tail.add(fl);
  luShadow(g); g.rotation.order = 'YZX'; return Object.assign(g, { tail, fin }); };
// fish (a dorado: green-gold body, blue fin)
const luFish = () => p3Mesh(p3Blob((x, y, z) => { const r = Math.pow(Math.max(0, 1 - x * x), 0.6) * (x < 0 ? 1 + x * 0.6 : 1); return [x * 0.42, y * r * 0.13 + (x > 0.5 ? 0.02 : 0), z * r * 0.05] as Vec3; },
  (X, Y) => (Y > 0.03 ? [0.12, 0.42, 0.32] : [0.86, 0.75, 0.25]) as Vec3, 28, 14), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.3 }), {});
// a ration tin and a water can
const luTin = (col: string, label: string, w = 0.1, h = 0.14) => p3Group(p3Mesh(new THREE.CylinderGeometry(w, w, h, 18), p3Std('#b8bcc0', 0.3, 0.9), { p: [0, h / 2, 0] }),
  p3Mesh(new THREE.CylinderGeometry(w * 1.01, w * 1.01, h * 0.6, 18, 1, true), new THREE.MeshStandardMaterial({ map: luText(label, 256, 96, 52, '#ffffff', LU_FONT, col), roughness: 0.6 }), { p: [0, h / 2, 0] }));
// navigation instruments that sink: a brass compass box, a sextant, the chart
const luCompass = () => p3Group(p3Mesh(p3Box(0.26, 0.12, 0.26), luVarnish(), { p: [0, 0.06, 0] }), p3Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24), luBrass(), { p: [0, 0.13, 0] }),
  p3Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshStandardMaterial({ map: luTex(256, 256, (c) => { c.fillStyle = '#f1e8d0'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#b3121c'; c.beginPath(); c.moveTo(128, 20); c.lineTo(146, 128); c.lineTo(110, 128); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.moveTo(128, 236); c.lineTo(146, 128); c.lineTo(110, 128); c.fill(); luTxt(c, 'N', 128, 50, 34, '#1a1a1a', 900, 'center', LU_FONT); }), roughness: 0.3 }), { p: [0, 0.146, 0], r: [-Math.PI / 2, 0, 0] }));
const luSextant = () => p3Group(p3Mesh(new THREE.TorusGeometry(0.28, 0.012, 6, 30, Math.PI / 3), luBrass(), { r: [0, 0, Math.PI * 1.33] }), p3Rod([0, 0, 0], [-0.14, -0.24, 0], 0.012, luBrass(), 6), p3Rod([0, 0, 0], [0.14, -0.24, 0], 0.012, luBrass(), 6),
  p3Rod([0, 0, 0], [0.02, -0.28, 0], 0.01, luBrass(), 6), p3Mesh(p3Box(0.06, 0.05, 0.01), p3Std('#9ab0c0', 0.05, 1), { p: [0, 0.02, 0] }), p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 10), p3Std('#1a1a1a', 0.4, 0.5), { p: [-0.07, -0.12, 0.03], r: [0, 0, 1.2] }));

// ---- the chart: the eastern Pacific (illustrative): Galápagos, the coast, where Lucette sank and where Toka Maru II found them.
// live key 'route 0..1|marks' — route draws the drift line; marks: s = sinking X, r = rescue circle, m = miles box
const LU_MAP = { lon0: -101, lon1: -76, lat0: -6, lat1: 16 };
const luMapXY = (lon: number, lat: number) => [(lon - LU_MAP.lon0) / (LU_MAP.lon1 - LU_MAP.lon0) * 1400, (1 - (lat - LU_MAP.lat0) / (LU_MAP.lat1 - LU_MAP.lat0)) * 1232];
const LU_SINK = [-94.3, -1.2], LU_RESC = [-88.6, 9.6];
const LU_ROUTE = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [p3Lerp(LU_SINK[0], LU_RESC[0], u) - Math.sin(u * Math.PI) * 2.2, p3Lerp(LU_SINK[1], LU_RESC[1], Math.pow(u, 0.85)) + Math.sin(u * Math.PI * 2) * 0.4]; });
const luChartTex = () => LU.chartTex = luLive(1400, 1232, (c, k) => { const [rs, marks] = k.split('|'), route = Number(rs);
  luAged(c, 1400, 1232, '#d8e4e0', 51); c.fillStyle = 'rgba(70,120,150,0.12)'; c.fillRect(0, 0, 1400, 1232);
  c.strokeStyle = 'rgba(40,80,110,0.25)'; c.lineWidth = 2; for (let lo = -100; lo <= -76; lo += 4) { const [x] = luMapXY(lo, 0); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1232); c.stroke(); } for (let la = -4; la <= 16; la += 4) { const [, y] = luMapXY(-100, la); c.beginPath(); c.moveTo(0, y); c.lineTo(1400, y); c.stroke(); }
  const land = [[-76, 16], [-76, 8.6], [-77.6, 8.4], [-79.5, 7.0], [-80.3, 7.6], [-81.6, 8.0], [-83.0, 8.3], [-83.7, 9.0], [-85.0, 9.8], [-85.8, 10.4], [-85.7, 11.2], [-86.9, 12.4], [-88.0, 13.2], [-89.8, 13.5], [-91.5, 14.0], [-92.5, 14.8], [-94.0, 16.0], [-76, 16]];
  const land2 = [[-76, 1.0], [-78.9, 1.4], [-80.1, 0.6], [-80.6, -1.0], [-80.2, -2.4], [-81.1, -4.2], [-81.3, -5.8], [-79.5, -6], [-76, -6]];
  for (const poly of [land, land2]) { c.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = luMapXY(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = '#d9c79a'; c.fill(); c.strokeStyle = '#6a5a3a'; c.lineWidth = 3; c.stroke(); }
  for (const [lo, la, r] of [[-91.1, -0.7, 18], [-90.4, -0.6, 10], [-89.6, -0.9, 9], [-90.3, -1.3, 7], [-90.8, 0.3, 6], [-91.6, -0.2, 5]]) { const [x, y] = luMapXY(lo, la); c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0.3, 0, 7); c.fillStyle = '#d9c79a'; c.fill(); c.strokeStyle = '#6a5a3a'; c.lineWidth = 2; c.stroke(); }
  luTxt(c, 'OCÉANO PACÍFICO', 420, 760, 56, 'rgba(30,60,90,0.6)', 'italic 800', 'center', LU_SERIF); luTxt(c, 'ISLAS GALÁPAGOS', luMapXY(-90.5, -2.6)[0], luMapXY(-90.5, -2.6)[1], 34, '#2a3a4a', 800, 'center', LU_FONT);
  luTxt(c, 'COSTA RICA', luMapXY(-82.6, 10.6)[0] + 40, luMapXY(-82.6, 10.6)[1], 30, '#4a3a2a', 800, 'center', LU_FONT); luTxt(c, 'ECUADOR', luMapXY(-78.3, -1.6)[0], luMapXY(-78.3, -1.6)[1], 30, '#4a3a2a', 800, 'center', LU_FONT);
  luTxt(c, 'MAPA ILUSTRATIVO', 1240, 1200, 22, 'rgba(40,40,40,0.55)', 800, 'center', LU_FONT);
  if (route > 0) { const n = Math.max(2, Math.round(route * LU_ROUTE.length)); c.setLineDash([18, 12]); c.strokeStyle = '#b3121c'; c.lineWidth = 7; c.beginPath(); LU_ROUTE.slice(0, n).forEach(([lo, la], i) => { const [x, y] = luMapXY(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.setLineDash([]);
    const [lo, la] = LU_ROUTE[n - 1], [x, y] = luMapXY(lo, la); c.fillStyle = '#b3121c'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); }
  if (marks.includes('b')) { const [x, y] = luMapXY(-93.2, -1.0); c.fillStyle = '#1a2a44'; c.beginPath(); c.moveTo(x + 26, y); c.lineTo(x - 18, y - 12); c.lineTo(x - 18, y + 12); c.fill(); luTxt(c, 'LUCETTE', x, y - 40, 30, '#1a2a44', 900, 'center', LU_FONT); }
  if (marks.includes('s')) { const [x, y] = luMapXY(...(LU_SINK as [number, number])); c.strokeStyle = '#b3121c'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 22, y - 22); c.lineTo(x + 22, y + 22); c.moveTo(x + 22, y - 22); c.lineTo(x - 22, y + 22); c.stroke(); luTxt(c, '15 JUN', x, y + 50, 30, '#b3121c', 900, 'center', LU_FONT); }
  if (marks.includes('r')) { const [x, y] = luMapXY(...(LU_RESC as [number, number])); c.strokeStyle = '#1e7a3a'; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 30, 0, 7); c.stroke(); luTxt(c, '23 JUL · RESCATE', x - 10, y - 56, 30, '#1e7a3a', 900, 'center', LU_FONT); }
});

// ===================== THE WORLD =====================
const LU_CH: Vec3 = [5000, 0, 0];   // the chart table, far from the sea
const luCh = (x: number, y: number, z: number): Vec3 => [LU_CH[0] + x, y, z];
const luInit = (w: World) => {
  if (LU.st) return LU.st;
  const st = LU.st = p3Stage(w, { finish: { sat: 1.18, curve: 0.45, vignette: 0.9, grain: 0.03 }, far: 2400 }), scene = st.scene;
  scene.background = new THREE.Color('#6a8aa8'); scene.environmentIntensity = 0.55; scene.fog = new THREE.FogExp2('#8aa4b8', 0.004); w.renderer.toneMappingExposure = 1.05;
  LU.hemi = new THREE.HemisphereLight('#bcd4e8', '#1a2a34', 0.9); scene.add(LU.hemi);
  const sun = LU.sun = new THREE.DirectionalLight('#fff2dc', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 200 }); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);
  LU.key = new THREE.SpotLight('#ffd9a0', 0, 30, 0.55, 0.5, 1.3); LU.key.castShadow = true; LU.key.shadow.mapSize.set(1024, 1024); scene.add(LU.key, LU.key.target);
  // the sky: a dome painted with a live gradient, clouds, the sun, stars
  LU.skyTex = luLive(8, 512, (c, k) => { const [a, b, d, e] = k.split('|'); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, a); g.addColorStop(0.36, b); g.addColorStop(0.5, d); g.addColorStop(0.52, e); g.addColorStop(1, e); c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
  LU.dome = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 18), new THREE.MeshBasicMaterial({ map: LU.skyTex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); LU.dome.renderOrder = -10; scene.add(LU.dome);
  const cloudT = luTex(512, 256, (c) => { for (let i = 0; i < 40; i++) { const x = 60 + luFr(i * 0.618) * 392, y = 110 + luFr(i * 0.382) * 80 - Math.sin(luFr(i * 0.618) * Math.PI) * 50, r = 36 + luFr(i * 0.77) * 50;
    const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256); } });
  LU.clouds = Array.from({ length: 22 }, () => { const s = luSprite(cloudT, 300, 120, false, true); (s.material as THREE.SpriteMaterial).fog = false; s.renderOrder = -5; scene.add(s); return s; });
  LU.sunCore = luHalo('255,246,220', [0, 0, 0], 60, 1); LU.sunGlow = luHalo('255,200,140', [0, 0, 0], 420, 0.55); [LU.sunCore, LU.sunGlow].forEach((s: any) => { (s.material as THREE.SpriteMaterial).fog = false; s.renderOrder = -4; scene.add(s); });
  const sg = new THREE.BufferGeometry(), sp: number[] = []; for (let i = 0; i < 900; i++) { const a = i * 2.399963, y = 0.05 + luFr(i * 0.618034) * 0.95, r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 1800, y * 1800, Math.sin(a) * r * 1800); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); LU.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe8ff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 })); scene.add(LU.stars);
  // the sea: a fine sheet that follows the camera, and a wide one under it to the horizon
  const wm = luWaterMat(); const near = new THREE.PlaneGeometry(260, 260, 220, 220); near.rotateX(-Math.PI / 2); LU.sea = new THREE.Mesh(near, wm); LU.sea.receiveShadow = true; scene.add(LU.sea);
  const far = new THREE.PlaneGeometry(5000, 5000, 60, 60); far.rotateX(-Math.PI / 2); LU.seaFar = new THREE.Mesh(far, wm); LU.seaFar.position.y = -1.2; scene.add(LU.seaFar);
  // boats
  LU.luc = luLucette(); scene.add(LU.luc); LU.ed = luDinghy(); scene.add(LU.ed); LU.raft = luRaft(); scene.add(LU.raft);
  LU.tok = luTrawler(); scene.add(LU.tok); LU.frt = luTrawler('', true); scene.add(LU.frt);
  LU.orcas = [0, 1, 2].map(() => { const o = luOrca(); scene.add(o); return o; });
  // the six: Dougal (bearded father), Lyn (mother), Douglas (18), the twins Neil and Sandy (12), Robin (22)
  LU.fam = [{ coat: '#3a5a7a', pants: '#6a5a40', skin: '#d8a07a', hair: '#7a6a5a', beard: '#8a7a6a' }, { coat: '#9a4a3a', woman: true, dress: '#6a3a30', skin: '#e0ae8a', hair: '#5a3a22' },
    { coat: '#d8d2c0', pants: '#2a3a5a', skin: '#d8a07a', hair: '#3a2416', longHair: true }, { coat: '#c83a2a', pants: '#3a3a40', skin: '#e0ae8a', hair: '#8a5a2a', s: 0.82 },
    { coat: '#e0b02a', pants: '#3a3a40', skin: '#e0ae8a', hair: '#8a5a2a', s: 0.82 }, { coat: '#4a7a4a', pants: '#5a5040', skin: '#e6b896', hair: '#d8b870' }].map((o: any) => { const p = luPerson({ hat: 'none', ...o }); scene.add(p); return p; });
  LU.crew = Array.from({ length: 4 }, (_, i) => { const p = luPerson({ coat: ['#d8d2c0', '#2a3a5a', '#e8e4d8', '#5a5a5a'][i], pants: '#2a2a30', hat: 'cap', hatC: ['#2a2a40', '#e8e4d8', '#3a3a3a', '#2a2a40'][i], skin: '#c9966a' }); scene.add(p); return p; });
  // small things: tins, water cans, fish, the flare, instruments
  LU.tins = [['#c83a2a', 'RACIÓN'], ['#c83a2a', 'RACIÓN'], ['#c83a2a', 'RACIÓN'], ['#2a6aa8', 'AGUA'], ['#2a6aa8', 'AGUA'], ['#2a6aa8', 'AGUA'], ['#2a6aa8', 'AGUA']].map(([c, l], i) => { const t = luTin(c, l, i < 3 ? 0.08 : 0.11, i < 3 ? 0.1 : 0.22); scene.add(t); return t; });
  LU.fish = [0, 1].map(() => { const f = luFish(); scene.add(f); return f; });
  LU.compass = luCompass(); LU.sextant = luSextant(); scene.add(LU.compass, LU.sextant);
  LU.chartT = luChartTex(); LU.chartT.paint('0|');
  LU.chartSheet = p3Mesh(new THREE.PlaneGeometry(1.4, 1.232, 10, 10), new THREE.MeshStandardMaterial({ map: LU.chartT, roughness: 0.85, side: THREE.DoubleSide }), {}); scene.add(LU.chartSheet);
  LU.line = p3Rod([0, 0, 0], [0, -6, 0], 0.006, p3Std('#e8e2d0', 0.6), 4); scene.add(LU.line);
  LU.cup = p3Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 16, 1, true), p3Std('#9aa0a4', 0.3, 0.8), {}); scene.add(LU.cup);
  LU.cupW = p3Mesh(new THREE.CircleGeometry(0.085, 16), new THREE.MeshStandardMaterial({ color: '#3a6a7a', roughness: 0.05 }), { r: [-Math.PI / 2, 0, 0] }); scene.add(LU.cupW);
  LU.tarp = p3Mesh(new THREE.PlaneGeometry(1.2, 0.9, 8, 6), luRubber('#e8661e'), {}); { const pp = LU.tarp.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, -0.18 * (1 - Math.pow(pp.getX(i) / 0.6, 2)) * (1 - Math.pow(pp.getY(i) / 0.45, 2))); LU.tarp.geometry.computeVertexNormals(); } scene.add(LU.tarp);
  // the flare: stick, white core, red glow, red light, smoke and sparks
  LU.flare = p3Group(p3Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), p3Std('#c82a1e', 0.6), { p: [0, -0.15, 0] }), p3Mesh(p3Ball(0.04, 10, 8), luGlow('#fff0e0', 8), {}));
  LU.flareGlow = luHalo('255,60,40', [0, 0, 0], 3.2, 0.9); LU.flareCore = luHalo('255,230,210', [0, 0, 0], 0.7, 1); LU.flareL = new THREE.PointLight('#ff3a22', 0, 30, 1.6); scene.add(LU.flare, LU.flareGlow, LU.flareCore, LU.flareL);
  LU.smoke = p3Swarm(80, p3Ball(0.2, 8, 6), new THREE.MeshStandardMaterial({ color: '#e8c8c0', transparent: true, opacity: 0.22, depthWrite: false, roughness: 1 })); scene.add(LU.smoke);
  LU.sparks = p3Swarm(60, p3Ball(0.012, 4, 3), luGlow('#ffd0a0', 6)); scene.add(LU.sparks);
  LU.rocket = luHalo('255,70,50', [0, 0, 0], 5, 1); LU.rocketCore = luHalo('255,235,220', [0, 0, 0], 1.2, 1); scene.add(LU.rocket, LU.rocketCore);
  LU.trail = p3Swarm(80, p3Ball(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffd8c8', transparent: true, opacity: 0.25, depthWrite: false })); scene.add(LU.trail);
  // water: splashes, foam bits, bubbles, light shafts under the water, rain
  LU.splash = p3Swarm(520, p3Ball(0.05, 6, 4), new THREE.MeshStandardMaterial({ color: '#f2f6f8', roughness: 0.3, transparent: true, opacity: 0.85 })); scene.add(LU.splash);
  LU.mist = Array.from({ length: 10 }, () => { const s = luSprite(luSoft('235,242,246', 0.8), 4, 4, false, true); scene.add(s); return s; });
  LU.bubbles = p3Swarm(360, p3Ball(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: '#d8f0ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(LU.bubbles);
  LU.rays = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 40), luBeamM('#9fe0e8', 0.07)); scene.add(m); return m; });
  LU.rain = p3Swarm(800, p3Box(0.007, 0.5, 0.007), new THREE.MeshBasicMaterial({ color: '#c8d4e4', transparent: true, opacity: 0.28, depthWrite: false })); scene.add(LU.rain);
  LU.rope = p3Swarm(160, new THREE.CylinderGeometry(0.03, 0.03, 0.14, 6), p3Std('#cfb88a', 0.8)); scene.add(LU.rope);
  // the chart table (far away)
  scene.add(p3Mesh(p3Box(4, 0.1, 3), luWood('ctab', '0.32, 0.2, 0.1', 4), { p: luCh(0, 0.9, 0) }));
  LU.dividers = p3Group(p3Rod([0, 0.3, 0], [-0.1, 0, 0.02], 0.008, luBrass(), 6), p3Rod([0, 0.3, 0], [0.1, 0, -0.02], 0.008, luBrass(), 6)); scene.add(LU.dividers);
  LU.chLight = new THREE.PointLight('#ffd9a8', 0, 8, 1.3); LU.chLight.position.set(...luCh(-0.4, 2.6, 0.6)); scene.add(LU.chLight);
  return st;
};

// ---- skies: zenith, upper sky, horizon, under the horizon; fog; light; sun color; water colors
type LuSkyMode = 'day' | 'calm' | 'storm' | 'dusk' | 'night' | 'dawn' | 'harsh' | 'under' | 'studio';
const LU_SKY: Record<LuSkyMode, any> = {
  day: { g: '#2f6fb2|#6fa6d6|#cfe2ee|#1a4a66', fog: ['#b8d0e0', 0.0028], hemi: ['#cfe4f4', '#1a3a4a', 1.0], sun: ['#fff4e0', 2.6], dir: [0.5, 0.55, -0.66], sc: '255,246,220', cl: ['#ffffff', 0.85], deep: '#0b3550', shal: '#1f6f86', exp: 1.05 },
  calm: { g: '#3a78b8|#86b4d8|#f2dcc0|#1c4a62', fog: ['#e0d6c8', 0.0025], hemi: ['#f0e0c8', '#1a3a4a', 0.95], sun: ['#ffe2b0', 2.6], dir: [0.7, 0.32, -0.62], sc: '255,226,180', cl: ['#fff0dc', 0.8], deep: '#0c3a52', shal: '#2a7a8a', exp: 1.05 },
  storm: { g: '#1a2028|#2e3a46|#4e5c68|#141c22', fog: ['#4a5864', 0.012], hemi: ['#7a8a9a', '#10161a', 0.75], sun: ['#b8c8d8', 0.6], dir: [0.3, 0.8, -0.5], sc: '200,210,220', cl: ['#3a444e', 0.95], deep: '#0c1c24', shal: '#2a4450', exp: 1.15 },
  dusk: { g: '#1c2848|#6a4a6a|#e88a5a|#1a2230', fog: ['#9a6a62', 0.0045], hemi: ['#d8a088', '#141822', 0.7], sun: ['#ffa060', 2.2], dir: [0.8, 0.1, -0.58], sc: '255,170,110', cl: ['#ffb894', 0.85], deep: '#0c1c2a', shal: '#3a4a5a', exp: 1.1 },
  night: { g: '#03060e|#08142a|#14243a|#03070c', fog: ['#0c1626', 0.005], hemi: ['#4a6a9a', '#05080c', 0.45], sun: ['#9ab8e8', 0.7], dir: [-0.4, 0.6, -0.7], sc: '220,230,255', cl: ['#2a3448', 0.5], deep: '#03080e', shal: '#0c1c2c', exp: 1.25 },
  dawn: { g: '#2a3a6a|#c27a7a|#ffc98a|#2a3040', fog: ['#e0a888', 0.0035], hemi: ['#ffd0b0', '#1a2230', 0.9], sun: ['#ffc070', 3.0], dir: [0.75, 0.14, -0.64], sc: '255,210,150', cl: ['#ffc8a0', 0.85], deep: '#14283a', shal: '#4a6a7a', exp: 1.1 },
  harsh: { g: '#4a86c0|#a8cce4|#f4f2ea|#2a5a72', fog: ['#e8ecee', 0.003], hemi: ['#ffffff', '#3a5a6a', 1.1], sun: ['#ffffff', 3.4], dir: [0.15, 0.95, -0.25], sc: '255,255,240', cl: ['#ffffff', 0.5], deep: '#0d4058', shal: '#2a8aa0', exp: 1.0 },
  under: { g: '#0a3a4a|#0a3a4a|#0a3a4a|#0a3a4a', fog: ['#0a3a4a', 0.07], hemi: ['#5ab0c0', '#02080a', 1.0], sun: ['#a8e8f0', 1.2], dir: [0.2, 1, 0.1], sc: '200,240,255', cl: ['#ffffff', 0], deep: '#0a3a4a', shal: '#1a5a6a', exp: 1.2 },
  studio: { g: '#0b0a09|#0b0a09|#0b0a09|#0b0a09', fog: ['#0b0a09', 0.01], hemi: ['#6a5a48', '#100c08', 0.5], sun: ['#ffe2c0', 0.4], dir: [0.3, 1, 0.4], sc: '0,0,0', cl: ['#000000', 0], deep: '#000000', shal: '#000000', exp: 1.1 },
};
const luSky = (mode: LuSkyMode) => { const M = LU_SKY[mode], s = LU.st.scene, f = s.fog as THREE.FogExp2; LU.mode = mode;
  LU.skyTex.paint(M.g); (s.background as THREE.Color).set(M.fog[0]); f.color.set(M.fog[0]); f.density = M.fog[1]; LU.hemi.color.set(M.hemi[0]); LU.hemi.groundColor.set(M.hemi[1]); LU.hemi.intensity = M.hemi[2];
  LU.sun.color.set(M.sun[0]); LU.sun.intensity = M.sun[1]; LU.sunDir = new THREE.Vector3(...M.dir).normalize(); LU_DEEP.value.set(M.deep); LU_SHAL.value.set(M.shal);
  (LU.sunCore.material as THREE.SpriteMaterial).map = luSoft(M.sc, 1); (LU.sunGlow.material as THREE.SpriteMaterial).map = luSoft(M.sc, 0.45); LU.cloudC = M.cl; LU.expo = M.exp;
  const vis = mode !== 'under' && mode !== 'studio'; LU.dome.visible = vis; LU.sunCore.visible = LU.sunGlow.visible = vis && mode !== 'storm'; LU.stars.visible = mode === 'night'; LU.sea.visible = LU.seaFar.visible = mode !== 'studio'; };
const luSea = (amp: number, foam = amp * 0.5) => { LU_AMP.value = amp; LU_FOAM.value = foam; };
const luRest = (t: number) => {
  for (const o of [LU.luc, LU.ed, LU.raft, LU.tok, LU.frt, ...LU.orcas, ...LU.fam, ...LU.crew, ...LU.tins, ...LU.fish, LU.compass, LU.sextant, LU.chartSheet, LU.line, LU.cup, LU.cupW, LU.tarp, LU.flare, LU.dividers]) { o.visible = false; o.scale.setScalar(1); }
  for (const s of [LU.smoke, LU.sparks, LU.trail, LU.splash, LU.bubbles, LU.rain, LU.rope]) s.visible = false; LU.mist.forEach((s: any) => (s.visible = false)); LU.rays.forEach((m: any) => (m.visible = false));
  for (const s of [LU.flareGlow, LU.flareCore, LU.rocket, LU.rocketCore]) s.visible = false; LU.flareL.intensity = 0; LU.key.intensity = 0; LU.chLight.intensity = 0; LU.cabLamp.intensity = 0;
  LU.raft.deflate(0); LU.inWater.visible = false; (LU.crack.material as THREE.MeshStandardMaterial).opacity = 0; LU.sails.visible = true; LU.luc.body.position.set(0, 0, 0); LU.luc.body.rotation.set(0, 0, 0);
  LU.st.grade.uniforms.uGray.value = 0; luSky('day'); luSea(0.5); LU.shake = 0; };
// the camera: also keeps the sea under it, the sky and clouds around it, the sun far away, the shadows near the target
const luLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0, shake = 0) => {
  const sh = shake + (LU.shake || 0), p: Vec3 = [pos[0] + Math.sin(t * 0.7) * 0.03 + sh * (Math.sin(t * 47) + Math.sin(t * 83) * 0.5), pos[1] + Math.sin(t * 0.9) * 0.02 + sh * Math.sin(t * 59), pos[2]];
  LU.st.look(p, target, fov, roll + sh * 0.01 * Math.sin(t * 37));
  const g = 260 / 220; LU.sea.position.set(Math.round(p[0] / g) * g, 0, Math.round(p[2] / g) * g); LU.seaFar.position.set(p[0], -1.2, p[2]); LU.dome.position.set(p[0], 0, p[2]);
  const D = LU.sunDir; LU.sunCore.position.set(p[0] + D.x * 1500, D.y * 1500, p[2] + D.z * 1500); LU.sunGlow.position.copy(LU.sunCore.position);
  LU.sun.position.set(target[0] + D.x * 60, target[1] + D.y * 60, target[2] + D.z * 60); LU.sun.target.position.set(...target); LU.stars.position.set(p[0], 0, p[2]);
  LU.clouds.forEach((s: THREE.Sprite, i: number) => { const a = i * 2.399963 + 0.4, r = 900 + luFr(i * 0.618) * 600, y = 90 + luFr(i * 0.381) * 260; s.position.set(p[0] + Math.cos(a) * r + t * 1.5, y, p[2] + Math.sin(a) * r);
    const sc = 1 + luFr(i * 0.77) * 1.6; s.scale.set(320 * sc * 1.6, 120 * sc, 1); const m = s.material as THREE.SpriteMaterial; m.color.set(LU.cloudC[0]); m.opacity = LU.cloudC[1]; s.visible = LU.cloudC[1] > 0.01; });
  const under = p[1] < luWave(p[0], p[2], t) - 0.05; if (under && LU.mode !== 'under') luSky('under');
};
// a boat floating on the waves: averages the sea under its length and width, then pitches and rolls with it
const luFloat = (o: any, x: number, z: number, yaw: number, t: number, L: number, B: number, o2: { y?: number; pitch?: number; roll?: number; damp?: number } = {}) => {
  const cx = Math.cos(yaw), cz = -Math.sin(yaw), d = o2.damp ?? 1, hf = luWave(x + cx * L * 0.4, z + cz * L * 0.4, t), hb = luWave(x - cx * L * 0.4, z - cz * L * 0.4, t);
  const hl = luWave(x - cz * B * 0.5, z + cx * B * 0.5, t), hr = luWave(x + cz * B * 0.5, z - cx * B * 0.5, t), h = (hf + hb + hl + hr + luWave(x, z, t) * 2) / 6;
  o.visible = true; o.position.set(x, h * d + (o2.y || 0), z); o.rotation.order = 'YZX'; o.rotation.set(Math.atan2(hl - hr, B) * 0.8 * d + (o2.roll || 0), yaw, Math.atan2(hf - hb, L * 0.8) * 0.9 * d + (o2.pitch || 0)); o.updateMatrixWorld(true); };
const luW = (o: THREE.Object3D, x: number, y: number, z: number): Vec3 => { const v = o.localToWorld(new THREE.Vector3(x, y, z)); return [v.x, v.y, v.z]; };
// a person placed in a boat (local position and turn), following the boat's motion
const luSeat = (who: any, boat: THREE.Object3D, x: number, y: number, z: number, ry: number, pose: LuPose = {}) => { who.visible = true; const v = boat.localToWorld(new THREE.Vector3(x, y, z)); who.position.copy(v);
  who.quaternion.copy(boat.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry)); who.pose(pose); who.updateMatrixWorld(true); };
const luAt = (who: any, p: Vec3, ry = 0, pose: LuPose = {}) => { who.visible = true; who.position.set(...p); who.rotation.set(0, ry, 0); who.pose(pose); };
const luHand = (who: any, right = true): Vec3 => { const arm = right ? who.armR : who.armL; who.updateMatrixWorld(true); const v = arm.el.localToWorld(new THREE.Vector3(0, -0.32, 0)); return [v.x, v.y, v.z]; };
const luEyes = (who: any): Vec3 => { who.updateMatrixWorld(true); const v = who.head.localToWorld(new THREE.Vector3(0, 0.02, 0.1)); return [v.x, v.y, v.z]; };
const luHead = (who: any): Vec3 => { who.updateMatrixWorld(true); const v = who.head.localToWorld(new THREE.Vector3(0, 0, 0)); return [v.x, v.y, v.z]; };
// where the six sit: in the raft (a ring, facing in) and in the dinghy (packed)
const LU_RAFT_SEATS = [0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * Math.PI * 2 + 0.4; return [Math.cos(a) * 0.72, 0.0, Math.sin(a) * 0.72, -a - Math.PI / 2]; });
const LU_ED_SEATS = [[-0.95, -0.05, 0.22, -Math.PI / 2], [-0.95, -0.05, -0.25, -Math.PI / 2], [-0.35, -0.08, 0.3, Math.PI / 2], [-0.3, -0.1, -0.28, Math.PI / 2], [0.55, -0.08, 0.22, Math.PI / 2], [0.55, -0.08, -0.25, Math.PI / 2]];
const luFamRaft = (t: number, pose: (i: number) => LuPose = () => ({ sit: 1, aR: [0.3, 0.1, 1.2], aL: [0.3, 0.1, 1.2] })) => LU.fam.forEach((p: any, i: number) => { const [x, y, z, r] = LU_RAFT_SEATS[i]; luSeat(p, LU.raft, x, y, z, r, { ...pose(i), t }); });
const luFamEd = (t: number, pose: (i: number) => LuPose = () => ({ sit: 1, aR: [0.3, 0.1, 1.2], aL: [0.3, 0.1, 1.2] })) => LU.fam.forEach((p: any, i: number) => { const [x, y, z, r] = LU_ED_SEATS[i]; luSeat(p, LU.ed, x, y, z, r, { ...pose(i), t }); });
// the orcas: swim along a heading, near the surface; up 0..1 lifts them out
const luOrcaAt = (i: number, p: Vec3, yaw: number, t: number, pitch = 0, roll = 0) => { const o = LU.orcas[i]; o.visible = true; o.position.set(...p); o.rotation.order = 'YZX'; o.rotation.set(roll, yaw, pitch + Math.sin(t * 2.4 + i) * 0.05); o.tail.rotation.z = Math.sin(t * 4.8 + i * 1.3) * 0.4; };
// splashes: bursts of drops (p, start, drops, power); mist puffs
const luSplash = (t: number, bursts: { p: Vec3; t0: number; n?: number; pow?: number; up?: number }[]) => { const S = LU.splash; S.visible = true; let k = 0;
  for (const b of bursts) { const n = b.n ?? 90, age = t - b.t0; for (let i = 0; i < n && k < 520; i++, k++) { const a = i * 2.399963, r = 0.3 + luFr(i * 0.618) * 0.7, v = (b.pow ?? 4) * (0.5 + luFr(i * 0.381) * 0.8), up = (b.up ?? 1) * (0.6 + luFr(i * 0.77) * 0.6);
    const tt = age - luFr(i * 0.13) * 0.15; if (tt < 0 || tt > 1.8) { S.hide(k); continue; } const x = b.p[0] + Math.cos(a) * r * v * tt * 0.6, z = b.p[2] + Math.sin(a) * r * v * tt * 0.6, y = b.p[1] + v * up * tt - 4.9 * tt * tt;
    if (y < luWave(x, z, t) - 0.2) { S.hide(k); continue; } const s = 0.6 + luFr(i * 0.29) * 1.6; S.put(k, x, y, z, s * (1 - tt * 0.4)); } }
  for (; k < 520; k++) S.hide(k); S.done();
  bursts.slice(0, 5).forEach((b, j) => { const m = LU.mist[j], age = t - b.t0; if (age < 0 || age > 2.5) return; m.visible = true; m.position.set(b.p[0], b.p[1] + 0.8 + age * 0.6, b.p[2]); m.scale.setScalar(2 + age * 3 * (b.pow ?? 4) / 4); (m.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - age / 2.5); }); };
const luBubbles = (t: number, c: Vec3, R = 2, H = 8, k = 1) => { const B = LU.bubbles; B.visible = k > 0.01; if (!B.visible) return;
  for (let i = 0; i < 360; i++) { if (i > 360 * k) { B.hide(i); continue; } const ph = luFr(t * (0.12 + luFr(i * 0.37) * 0.1) + i * 0.618034); const a = i * 2.399963;
    B.put(i, c[0] + Math.cos(a) * R * luFr(i * 0.754877) + Math.sin(t * 2 + i) * 0.05, c[1] + ph * H, c[2] + Math.sin(a) * R * luFr(i * 0.569840), 0.4 + luFr(i * 0.31) * 1.2); } B.done(); };
const luRays = (t: number, c: Vec3, k = 1) => LU.rays.forEach((m: THREE.Mesh, i: number) => { m.visible = k > 0.01; m.position.set(c[0] + (luFr(i * 0.618) - 0.5) * 18, c[1] - 8, c[2] + (luFr(i * 0.381) - 0.5) * 12); m.rotation.set(0, i * 0.7, 0.12 + Math.sin(t * 0.3 + i) * 0.04);
  (m.material as THREE.MeshBasicMaterial).opacity = 0.06 * k * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 1.7)); });
const luRain = (t: number, c: Vec3, k = 1, R = 24) => { const Rn = LU.rain; Rn.visible = k > 0.01; if (!Rn.visible) return;
  for (let i = 0; i < 800; i++) { if (i > 800 * k) { Rn.hide(i); continue; } const ph = luFr(t * 1.7 + i * 0.754877); Rn.put(i, c[0] + (luFr(i * 0.618034) - 0.5) * R + ph * 1.5, c[1] + 12 - ph * 14, c[2] + (luFr(i * 0.381966) - 0.5) * R, 1, 1, 1, 0.18, 0, 0.1); } Rn.done(); };
// the hand flare: lit at t0, burning; smoke trails downwind
const luFlareAt = (t: number, p: Vec3, t0: number, k = 1) => { const on = t >= t0 && k > 0; LU.flare.visible = true; LU.flare.position.set(...p); LU.flare.rotation.set(0.3, 0, -0.2);
  const age = t - t0, fl = on ? k * (0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 17)) : 0; const tip: Vec3 = [p[0], p[1] + 0.03, p[2]];
  for (const [s, sz] of [[LU.flareGlow, 3.4], [LU.flareCore, 0.8]] as [THREE.Sprite, number][]) { luOp(s, fl); s.position.set(...tip); s.scale.setScalar(sz * (0.9 + 0.2 * fl)); }
  LU.flareL.intensity = 70 * fl; LU.flareL.position.set(tip[0], tip[1] + 0.2, tip[2]);
  const S = LU.smoke; S.visible = on; if (on) { for (let i = 0; i < 80; i++) { const a2 = luFr(age * 0.5 + i / 80); if (a2 * 8 > age + 0.1) { S.hide(i); continue; } S.put(i, tip[0] - a2 * 5 + Math.sin(i + t) * 0.2 * a2, tip[1] + a2 * 3.5, tip[2] + Math.cos(i * 1.7) * a2 * 1.2, 0.5 + a2 * 6); } S.done(); }
  const P = LU.sparks; P.visible = on; if (on) { for (let i = 0; i < 60; i++) { const a2 = luFr(t * 1.8 + i * 0.618); const a = i * 2.399963; P.put(i, tip[0] + Math.cos(a) * a2 * 0.6, tip[1] + a2 * 0.5 - a2 * a2 * 1.2, tip[2] + Math.sin(a) * a2 * 0.6, 1 - a2); } P.done(); } };
// a rocket flare: rises from p, arcs and falls, glowing red, with a smoke trail
const luRocket = (t: number, p: Vec3, t0: number) => { const a = t - t0; if (a < 0) return; const y = p[1] + 34 * a - 4 * a * a, x = p[0] + a * 2.2; const k = a < 7 ? 1 : Math.max(0, 1 - (a - 7));
  luOp(LU.rocket, k); luOp(LU.rocketCore, k); LU.rocket.position.set(x, y, p[2]); LU.rocketCore.position.set(x, y, p[2]); LU.flareL.intensity = 40 * k; LU.flareL.distance = 120; LU.flareL.position.set(x, y, p[2]);
  const T = LU.trail; T.visible = true; for (let i = 0; i < 80; i++) { const b = a * (i / 80); T.put(i, p[0] + b * 2.2 + Math.sin(i) * 0.1 * b, p[1] + 34 * b - 4 * b * b, p[2], 1 + (a - b) * 1.5); } T.done(); };
// a rope along a curve from a to b with a sag; frac of it shown
const luRope = (a: Vec3, b: Vec3, sag: number, frac = 1) => { const R = LU.rope; R.visible = frac > 0.01; if (!R.visible) return; const v = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), o = new THREE.Object3D();
  const P = (u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), p3Lerp(a[2], b[2], u)];
  for (let i = 0; i < 160; i++) { const u = i / 159; if (u > frac) { R.hide(i); continue; } const p = P(u), p2 = P(Math.min(1, u + 0.01)); v.set(p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]).normalize(); q.setFromUnitVectors(up, v);
    o.position.set(...p); o.quaternion.copy(q); o.scale.set(1, Math.max(1, (new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).length() / 160) / 0.12), 1); o.updateMatrix(); R.setMatrixAt(i, o.matrix); } R.instanceMatrix.needsUpdate = true; };
const luKey = (p: Vec3, k = 60, from: Vec3 = [-0.6, 2.2, 0.3], angle = 0.55, col = '#ffd9a0') => { LU.key.intensity = k; LU.key.angle = angle; LU.key.color.set(col); LU.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); LU.key.target.position.set(...p); };
const luShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = luInit(w); w.present = () => { w.renderer.toneMappingExposure = LU.expo || 1.05; st.render(); }; if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};
// Lucette sailing: heading yaw at (x, z); heel to leeward; sink 0..1 lowers her bow-up and floods the cabin
const luLucetteAt = (t: number, x: number, z: number, yaw: number, o: { heel?: number; sink?: number; sails?: boolean } = {}) => {
  const s = o.sink || 0; luFloat(LU.luc, x, z, yaw, t, 13, 3.7, { y: -s * 9, pitch: s * 0.75, roll: (o.heel ?? 0.12) * (1 - s) + s * 0.25, damp: 1 - s * 0.7 }); LU.sails.visible = o.sails !== false; };

// ---- world test shots
const LU_TESTS = [
  { id: 'test-sail', fn(t: number, u: number) { luSky('calm'); luSea(0.45); luLucetteAt(t, t * 2.2, 0, 0.1); luFamDeck(t); luLook([t * 2.2 + 14, 4.5, 16], [t * 2.2, 4, 0], 40, t); } },
  { id: 'test-storm', fn(t: number, u: number) { luSky('storm'); luSea(1.5); luRain(t, [0, 0, 6], 1); luLucetteAt(t, 0, 0, 0.2, { heel: 0.25 }); luOrcaAt(0, [3, -0.3, 3.2], 2.6, t, -0.1); luOrcaAt(1, [-2, 0.2, 5.5], 3.2, t); luSplash(t, [{ p: [2.6, 0.3, 2.1], t0: 0.2, pow: 6 }]); luLook([7, 2.2, 12], [0, 1, 0], 42, t); } },
  { id: 'test-cabin', fn(t: number, u: number) { luSky('day'); luSea(0.6); luLucetteAt(t, 0, 0, 0); LU.inWater.visible = true; LU.inWater.position.y = -0.7 + u * 0.6; LU.cabLamp.intensity = 6;
    const c = luW(LU.luc, 1.6, 0.4, 0.3), tg = luW(LU.luc, -2.4, -0.3, -0.2); luLook(c, tg, 60, t); } },
  { id: 'test-sink', fn(t: number, u: number) { luSky('under'); luSea(0.5); luLucetteAt(t, 0, 0, 0.3, { sink: 0.55 + u * 0.3 }); luBubbles(t, [0, -12, 0], 3, 12); luRays(t, [0, 0, 0]); luLook([12, -8, 10], [0, -6, 0], 50, t); } },
  { id: 'test-raft', fn(t: number, u: number) { luSky('dusk'); luSea(0.6); luFloat(LU.raft, 0, 0, 0.3, t, 2.3, 2.3); luFamRaft(t); luFloat(LU.ed, -3.2, 1.0, 0.8, t, 2.75, 1.3); LU.tins.forEach((m: any, i: number) => { m.visible = true; m.position.copy(new THREE.Vector3(...luW(LU.raft, -0.1 + (i % 4) * 0.12, 0.0, -0.1 + Math.floor(i / 4) * 0.2))); });
    luLook([4.5, 2.6, 4.5], [0, 0.6, 0], 42, t); } },
  { id: 'test-dinghy', fn(t: number, u: number) { luSky('harsh'); luSea(0.5); luFloat(LU.ed, 0, 0, 0.2, t, 2.75, 1.3); luFamEd(t); luLook([3.2, 2.2, 3.4], [0, 0.4, 0], 44, t); } },
  { id: 'test-ship', fn(t: number, u: number) { luSky('dawn'); luSea(0.5); luFloat(LU.tok, 0, -30, 2.6, t, 36, 7.4); luFloat(LU.ed, 6, 5, 0.6, t, 2.75, 1.3); luFamEd(t); luLook([10, 2.2, 14], [0, 5, -30], 40, t); } },
  { id: 'test-flare', fn(t: number, u: number) { luSky('dawn'); luSea(0.45); luFloat(LU.ed, 0, 0, 0.2, t, 2.75, 1.3); luFamEd(t, (i) => i === 0 ? { aR: [2.8, 0.1, 0.2], head: [-0.3, 0] } : { sit: 1, aR: [0.3, 0.1, 1.2], aL: [0.3, 0.1, 1.2] });
    LU.fam[0].visible = true; luSeat(LU.fam[0], LU.ed, 0.1, 0.0, 0, Math.PI / 2, { aR: [2.8, 0.1, 0.2], head: [-0.3, 0] }); luFlareAt(t, luHand(LU.fam[0]), 0.1); luLook([2.6, 1.7, 2.2], [0, 1.4, 0], 40, t); } },
  { id: 'test-orca', fn(t: number, u: number) { luSky('day'); luSea(0.4); luOrcaAt(0, [0, 0.3 + Math.sin(t) * 0.3, 0], 0.4, t, 0.1); luLook([5, 1.6, 6], [0, 0.4, 0], 40, t); } },
  { id: 'test-chart', fn(t: number, u: number) { luSky('studio'); LU.chartT.paint(`${u.toFixed(2)}|bsr`); LU.chartSheet.visible = true; LU.chartSheet.position.set(...luCh(0, 0.96, 0)); LU.chartSheet.rotation.set(-Math.PI / 2, 0, 0); LU.chLight.intensity = 14;
    luLook(luCh(0, 2.4, 0.9), luCh(0, 0.95, 0), 40, t); } },
];
// the family on deck (sailing): Dougal at the wheel, Lyn by the cabin, the boys forward, Robin on the coachroof
const luFamDeck = (t: number, k = 1) => { const L = LU.luc, top = (x: number) => L.G.top((x + 6.5) / 13);
  const spots: [number, number, number, number, LuPose][] = [[-4.4, top(-4.4), 0, -Math.PI / 2, { aR: [0.9, 0, 0.6], aL: [0.9, 0, 0.6] }], [-2.9, top(-2.9), 0.9, 0.2, { aR: [0.2, 0.1, 0.3], head: [0, 0.4] }], [1.2, top(1.2), -1.0, Math.PI, {}],
    [3.6, top(3.6), 0.5, 0.6, { aR: [2.2, 0.2, 0.3] }], [4.2, top(4.2), -0.45, -0.3, {}], [-0.6, top(-0.6) + 0.68, 0.3, 0.9, { sit: 1, aR: [0.3, 0.1, 1] }]];
  LU.fam.forEach((p: any, i: number) => { const [x, y, z, r, pose] = spots[i]; luSeat(p, L, x, y, z, r, { ...pose, t }); }); };

luShots(LU_TESTS as any[], (t, u, shot: any, s) => { luRest(t); shot.fn(t, u, s); });
