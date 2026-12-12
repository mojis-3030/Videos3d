// World of "Quirino Paulino: el camión de la Autopista Duarte" (3D style). Every name starts with "qp".
// Three sets in one scene: the highway at night (origin, road along z), the noir studio (x = 60), the map wall (x = 120).
// The man is always a faceless silhouette. Units: metres.
const QP: any = {};
const QP_S: Vec3 = [60, 0, 0];      // noir studio centre
const QP_M: Vec3 = [120, 0, 0];     // map wall centre
const QP_DONE = -99;
const qpFr = (x: number) => x - Math.floor(x);
const qpMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const qpAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const qpFall = (t: number, land: number, h = 1): number | null => {
  const tf = 0.25; if (t < land - tf) return null;
  if (t < land) { const k = (t - (land - tf)) / tf; return h * (1 - k * k); }
  const a = t - land; return 0.03 * h * Math.abs(Math.sin(a * 16)) * Math.exp(-a * 10);
};
const qpPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const qpK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const QP_FONT = 'Inter, "DejaVu Sans", Arial, sans-serif';
const qpTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const qpTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight = 900, align: CanvasTextAlign = 'center', font = QP_FONT) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };

// ---- materials
const qpRoadMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.1 }), 'qp-road', { bump: 0.02,
  roughness: 'roughnessFactor = mix(0.65, 0.08, p3Rough);', color: `
  vec2 p = p3World.xz; float n = p3F(p * 0.6), g = p3N(p * 40.0);
  vec3 c = vec3(0.075, 0.075, 0.085) * (0.8 + 0.4 * n) * (0.85 + 0.25 * g);
  float lane = step(abs(abs(p.x) - 1.75), 0.06) * step(0.45, fract(p.y / 9.0)) * step(abs(p.x), 3.0);
  float edge = step(abs(abs(p.x) - 5.2), 0.08);
  c = mix(c, vec3(0.85, 0.82, 0.7), max(lane, edge) * 0.9);
  float shoulder = step(5.3, abs(p.x)); c = mix(c, vec3(0.06, 0.07, 0.05), shoulder);
  p3Rough = smoothstep(0.45, 0.7, p3F(p * 0.35 + 3.0)) * (1.0 - shoulder);
  diffuseColor.rgb = c; p3Ht = g * 0.5 + n * 0.3;` });
const qpTrailerMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#d9dde3', roughness: 0.4, metalness: 0.6 }), 'qp-trailer', { bump: 0.01, color: `
  float rib = smoothstep(0.35, 0.5, abs(fract(p3World.z * 3.2) - 0.5)); float dirt = p3F(p3World.zy * vec2(0.6, 2.0));
  diffuseColor.rgb *= (0.8 + 0.12 * rib) * (0.75 + 0.3 * dirt) * mix(vec3(1.0), vec3(0.85, 0.8, 0.7), smoothstep(0.4, 0.0, p3World.y - 0.6) * 0.6); p3Ht = rib;` });
const qpConcreteMat = (key: string, tint: string) => p3Shader(new THREE.MeshStandardMaterial({ color: tint, roughness: 0.9 }), 'qp-conc-' + key, { bump: 0.02, color: `
  vec2 p = p3World.xz + p3World.xy; float n = p3F(p * 1.5), f = p3N(p * 30.0), s = step(0.92, p3N(p * 9.0));
  diffuseColor.rgb *= (0.75 + 0.35 * n) * (0.9 + 0.15 * f) * (1.0 - 0.35 * s); p3Ht = n * 0.6 + f * 0.4;` });
const qpPackMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), 'qp-pack', { bump: 0.005, color: `
  vec3 q = p3Pos * vec3(9.0, 25.0, 12.0); float tape = step(0.8, fract(p3Pos.x * 6.0 + 0.1)) + step(0.85, fract(p3Pos.z * 8.0));
  vec3 c = mix(vec3(0.62, 0.48, 0.3), vec3(0.85, 0.75, 0.5), clamp(tape, 0.0, 1.0)) * (0.85 + 0.25 * p3N(q.xz + q.y));
  diffuseColor.rgb = c; p3Ht = p3N(q.xz * 2.0);` });
const qpGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const qpDark = () => QP.darkM = QP.darkM || new THREE.MeshStandardMaterial({ color: '#08080b', roughness: 0.55, metalness: 0.1 });

// ---- sprites
const qpSprite = (tex: THREE.Texture, w: number, h: number, additive = false, depth = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = depth ? 5 : 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const qpSoft = (rgb: string, core = 1) => p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const qpLabel = (text: string, bg = '#ffd23a', fg = '#15161c', LH = 0.5) => {
  const H = 200, font = `900 118px ${QP_FONT}`, m = document.createElement('canvas').getContext('2d')!; m.font = font;
  const tw = Math.ceil(m.measureText(text).width) + 80, W = tw + 30;
  const tex = qpTex(W, H, (c) => { c.font = font; const x0 = 12;
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.roundRect(x0 + 6, 22, tw, H - 36, 30); c.fill();
    c.fillStyle = bg; c.strokeStyle = '#0b0b0f'; c.lineWidth = 10; c.beginPath(); c.roundRect(x0, 12, tw, H - 36, 30); c.fill(); c.stroke();
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x0 + tw / 2, H / 2 - 4); });
  return qpSprite(tex, LH * W / H, LH);
};
const qpStamp = (text: string, col = '#e5484d', LH = 0.6) => {
  const H = 240, font = `900 130px ${QP_FONT}`, m = document.createElement('canvas').getContext('2d')!; m.font = font;
  const W = Math.ceil(m.measureText(text).width) + 120;
  const tex = qpTex(W, H, (c) => { c.strokeStyle = col; c.lineWidth = 16; c.strokeRect(20, 20, W - 40, H - 40); c.font = font; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); });
  return qpSprite(tex, LH * W / H, LH);
};
const qpShow = (sp: THREE.Sprite, t: number, t0: number, p: Vec3, k = 1, t1 = 1e9) => {
  const s = qpPop(t, t0) * k * (1 - p3Ramp(t, t1, t1 + 0.2)); sp.visible = s > 0.01; const [w, h] = sp.userData.size; sp.scale.set(w * s, h * s, 1); sp.position.set(...p);
};
// a stamp that slams down (big -> size) with a shake
const qpSlam = (sp: THREE.Sprite, t: number, t0: number, p: Vec3, k = 1) => {
  if (t < t0) { sp.visible = false; return; } const a = t - t0, s = k * (a < 0.12 ? p3Lerp(2.2, 1, a / 0.12) : 1); sp.visible = true;
  const [w, h] = sp.userData.size; sp.scale.set(w * s, h * s, 1); sp.position.set(...p); (sp.material as THREE.SpriteMaterial).opacity = Math.min(1, a * 10); (sp.material as THREE.SpriteMaterial).rotation = -0.12;
};
const qpSet = (s: THREE.Sprite, p: Vec3, sx: number, sy: number, op: number) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(sx, sy, 1); (s.material as THREE.SpriteMaterial).opacity = op; };

// ---- the man (faceless silhouette) and agents. .pose(t, walk 0..1, armUp)
const qpMan = (suit: THREE.Material, hat: 'fedora' | 'cap' | 'none' = 'fedora') => {
  const skin = suit, legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group();
  legL.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 4, 10), suit, { p: [0, -0.42, 0] })); legR.add(p3Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 4, 10), suit, { p: [0, -0.42, 0] }));
  legL.position.set(-0.11, 0.92, 0); legR.position.set(0.11, 0.92, 0);
  armL.add(p3Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 4, 10), suit, { p: [0, -0.33, 0] })); armR.add(p3Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 4, 10), suit, { p: [0, -0.33, 0] }));
  armL.position.set(-0.29, 1.5, 0); armR.position.set(0.29, 1.5, 0);
  const torso = p3Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 6, 14), suit, { p: [0, 1.25, 0], s: [1, 1, 0.72] });
  const head = p3Mesh(new THREE.SphereGeometry(0.13, 20, 16), skin, { p: [0, 1.74, 0], s: [0.9, 1.05, 0.95] });
  const g = p3Group(legL, legR, torso, armL, armR, head);
  if (hat === 'fedora') g.add(p3Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.015, 24), suit, { p: [0, 1.83, 0] }), p3Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.13, 20), suit, { p: [0, 1.9, 0] }));
  if (hat === 'cap') g.add(p3Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 18), suit, { p: [0, 1.87, 0] }), p3Mesh(p3Box(0.2, 0.012, 0.12), suit, { p: [0, 1.84, 0.12] }));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { armR, armL, pose(t: number, walk = 0, armUp = 0) {
    const a = Math.sin(t * 7) * 0.5 * walk; legL.rotation.x = a; legR.rotation.x = -a; armL.rotation.x = -a * 0.7; armR.rotation.x = a * 0.7 - armUp * 1.3;
  } });
};
const qpCapMil = () => { const olive = p3Std('#3b4a2a', 0.6), gold = p3Std('#e0b23a', 0.25, 0.9), blk = p3Std('#101010', 0.3);
  return p3Group(p3Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.1, 24), olive, { p: [0, 0.05, 0] }), p3Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.05, 24), olive, { p: [0, 0.12, 0.02], r: [-0.12, 0, 0] }),
    p3Mesh(p3Box(0.26, 0.015, 0.13), blk, { p: [0, 0.01, 0.17], r: [0.25, 0, 0] }), p3Mesh(p3Box(0.08, 0.06, 0.01), gold, { p: [0, 0.1, 0.165] })); };

// ---- vehicles
const qpWheel = (r = 0.52) => { const g = p3Group(p3Mesh(new THREE.CylinderGeometry(r, r, 0.35, 24), p3Std('#111114', 0.8), { r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.37, 16), p3Std('#9aa0aa', 0.3, 0.9), { r: [0, 0, Math.PI / 2] }));
  return g; };
const qpTruck = () => {
  const white = p3Std('#8e1616', 0.32, 0.35), chrome = p3Std('#c9ced6', 0.12, 1), glass = new THREE.MeshStandardMaterial({ color: '#0d1320', roughness: 0.05, metalness: 0.9 }), black = p3Std('#16161a', 0.6), red = qpGlow('#ff1a1a', 2);
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  // cab at the front (+z): z from 3.6 to 6.0
  body.add(p3Mesh(p3Box(2.5, 1.9, 2.4), white, { p: [0, 1.95, 4.8] }), p3Mesh(p3Box(2.5, 0.9, 2.2), white, { p: [0, 3.25, 4.6] }));
  body.add(p3Mesh(p3Box(2.3, 0.75, 0.05), glass, { p: [0, 3.25, 5.72], r: [-0.12, 0, 0] }), p3Mesh(p3Box(0.05, 0.6, 1.2), glass, { p: [1.26, 3.2, 4.9] }), p3Mesh(p3Box(0.05, 0.6, 1.2), glass, { p: [-1.26, 3.2, 4.9] }));
  body.add(p3Mesh(p3Box(1.5, 1.2, 0.08), chrome, { p: [0, 1.75, 6.02] }));
  for (let i = 0; i < 7; i++) body.add(p3Mesh(p3Box(1.4, 0.05, 0.1), black, { p: [0, 1.25 + i * 0.16, 6.05] }));
  body.add(p3Mesh(p3Box(2.6, 0.35, 0.3), chrome, { p: [0, 0.85, 6.05] }));
  const hl = qpGlow('#fff6d8', 4); for (const x of [-0.95, 0.95]) body.add(p3Mesh(p3Box(0.42, 0.24, 0.06), hl, { p: [x, 1.35, 6.04] }));
  for (const x of [-0.6, -0.2, 0.2, 0.6]) body.add(p3Mesh(p3Box(0.14, 0.07, 0.05), qpGlow('#ffb02e', 3), { p: [x, 3.73, 5.62] }));
  body.add(p3Mesh(p3Box(0.08, 0.5, 0.25), black, { p: [1.4, 3.0, 5.3] }), p3Mesh(p3Box(0.08, 0.5, 0.25), black, { p: [-1.4, 3.0, 5.3] }));
  // trailer: z from -7.2 to 3.4
  const trM = qpTrailerMat(), inM = p3Std('#3a3d44', 0.8);   // open-backed box so the cargo shows when the doors swing
  body.add(p3Mesh(p3Box(0.05, 2.8, 10.6), trM, { p: [1.275, 2.55, -1.9] }), p3Mesh(p3Box(0.05, 2.8, 10.6), trM, { p: [-1.275, 2.55, -1.9] }),
    p3Mesh(p3Box(2.6, 0.05, 10.6), trM, { p: [0, 3.925, -1.9] }), p3Mesh(p3Box(2.5, 0.05, 10.6), inM, { p: [0, 1.2, -1.9] }), p3Mesh(p3Box(2.6, 2.8, 0.05), trM, { p: [0, 2.55, 3.375] }),
    p3Mesh(p3Box(2.48, 2.7, 0.03), inM, { p: [0, 2.55, 3.3] }));
  body.add(p3Mesh(p3Box(2.62, 0.25, 10.6), black, { p: [0, 1.1, -1.9] }));
  // rear doors hinged on the rear corners (z = -7.2)
  const doorM = qpTrailerMat(), doors = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(s * 1.3, 2.55, -7.21);
    const d = p3Mesh(p3Box(1.3, 2.78, 0.06), doorM, { p: [-s * 0.65, 0, -0.03] }); piv.add(d, p3Mesh(p3Box(0.05, 2.5, 0.05), chrome, { p: [-s * 0.9, 0, -0.08] })); body.add(piv); return piv; });
  for (const x of [-1.05, 1.05]) body.add(p3Mesh(p3Box(0.3, 0.15, 0.05), red, { p: [x, 1.0, -7.24] }));
  // the cargo: a wall of packages inside the rear
  const pack = p3Swarm(180, p3Box(0.42, 0.14, 0.3), QP.packM = QP.packM || qpPackMat(), true); let n = 0;
  for (let z = 0; z < 3; z++) for (let y = 0; y < 15; y++) for (let x = 0; x < 4; x++) if (n < 180) pack.put(n++, -0.9 + x * 0.6, 1.35 + y * 0.17, -6.9 + z * 0.34, 1.36, 1, 1, 0, (x * 7 + y * 3) % 5 * 0.04, 0);
  pack.done(); body.add(pack);
  const inLight = p3Mesh(p3Box(2.2, 0.03, 3), qpGlow('#bfe6ff', 3), { p: [0, 3.9, -5.5] }); body.add(inLight);
  // wheels
  const wheels: THREE.Object3D[] = []; for (const z of [5.0, 2.2, 1.2, -5.0, -6.0]) for (const x of [-1.15, 1.15]) { const w = qpWheel(); w.position.set(x, 0.52, z); body.add(w); wheels.push(w); }
  body.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  const glows = [-0.95, 0.95].map((x) => { const s = qpSprite(qpSoft('255,240,200'), 3, 3, true, true); s.position.set(x, 1.35, 6.3); body.add(s); return s; });
  return Object.assign(g, { doors, wheels, glows, pack, inLight, pose(z: number, open = 0, lights = 1) {
    g.position.z = z; wheels.forEach((w) => (w.rotation.x = z / 0.52)); doors.forEach((d, i) => (d.rotation.y = (i ? -1 : 1) * -p3Clamp(open) * 1.9));
    glows.forEach((s) => (s.visible = lights > 0.01)); body.position.y = 0.015 * Math.sin(z * 2.1);
  } });
};
const qpCar = (col: string, police = false) => {
  const m = p3Std(col, 0.3, 0.4), glass = new THREE.MeshStandardMaterial({ color: '#0d1320', roughness: 0.05, metalness: 0.9 });
  const g = p3Group(p3Mesh(p3Box(1.8, 0.65, 4.4), m, { p: [0, 0.65, 0] }), p3Mesh(p3Box(1.6, 0.55, 2.2), glass, { p: [0, 1.25, -0.2] }));
  for (const x of [-0.8, 0.8]) for (const z of [-1.4, 1.4]) { const w = qpWheel(0.33); w.scale.set(1, 0.6, 1); w.position.set(x, 0.33, z); g.add(w); }
  for (const x of [-0.65, 0.65]) g.add(p3Mesh(p3Box(0.35, 0.12, 0.05), qpGlow('#ff2020', 2.5), { p: [x, 0.8, -2.22] }), p3Mesh(p3Box(0.35, 0.12, 0.05), qpGlow('#fff3d0', 3), { p: [x, 0.8, 2.22] }));
  let bar: THREE.Mesh[] = [];
  if (police) { g.add(p3Mesh(p3Box(1.82, 0.08, 4.42), p3Std('#f4f4f4', 0.3), { p: [0, 0.75, 0] }));
    bar = [qpGlow('#ff1030', 4), qpGlow('#1060ff', 4)].map((mm, i) => { const b = p3Mesh(p3Box(0.6, 0.14, 0.25), mm, { p: [i ? 0.35 : -0.35, 1.6, -0.2] }); g.add(b); return b; }); }
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(g, { bar });
};

// ---- props of the noir studio
const qpNewspaper = (head: string, sub: string) => qpTex(700, 960, (c) => {
  c.fillStyle = '#efe9da'; c.fillRect(0, 0, 700, 960);
  qpTxt(c, 'NOTICIAS', 350, 70, 86, '#141414', 900, 'center', 'Georgia, "DejaVu Serif", serif'); c.fillStyle = '#141414'; c.fillRect(30, 118, 640, 5); c.fillRect(30, 128, 640, 2);
  qpTxt(c, '19 de diciembre de 2004', 350, 150, 22, '#333', 600);
  const words = head.split(' '); words.forEach((w, i) => qpTxt(c, w, 350, 240 + i * 100, 96, '#101010', 900));
  qpTxt(c, sub, 350, 250 + words.length * 100, 32, '#333', 700);
  c.fillStyle = '#1b1b1b'; c.fillRect(60, 330 + words.length * 100, 250, 300);
  c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(185, 430 + words.length * 100, 55, 0, Math.PI * 2); c.fill(); c.fillRect(110, 490 + words.length * 100, 150, 140);
  for (let i = 0; i < 16; i++) { c.fillStyle = '#9a958a'; c.fillRect(340, 340 + words.length * 100 + i * 18, 300 - (i % 4) * 25, 8); }
});
const qpPaper = (tex: THREE.Texture, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = true; return m; };
const qpMansion = () => { const wall = p3Std('#e8e0cf', 0.8), roof = p3Std('#5a2a22', 0.7);
  const win = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffb347', emissiveIntensity: 1.6, toneMapped: false } as any), 'qp-win', { color: `
    vec2 g = fract(p3Pos.xy * vec2(1.4, 1.1)); float w = step(0.25, g.x) * step(g.x, 0.75) * step(0.2, g.y) * step(g.y, 0.8); diffuseColor.rgb = mix(vec3(0.9, 0.88, 0.82), vec3(1.0), w);` });
  QP.winM = win;
  const g = p3Group(p3Mesh(p3Box(6, 3.2, 3), wall, { p: [0, 1.6, 0] }), p3Mesh(new THREE.CylinderGeometry(0.01, 4.4, 1.6, 4), roof, { p: [0, 4.0, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.55] }),
    p3Mesh(p3Box(5.4, 2.4, 0.05), win, { p: [0, 1.7, 1.53] }));
  for (const x of [-2.2, -0.8, 0.8, 2.2]) g.add(p3Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.2, 14), p3Std('#f4efe6', 0.6), { p: [x, 1.6, 1.8] }));
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const qpMoney = () => { const tex = qpTex(256, 110, (c) => { c.fillStyle = '#5f8a5a'; c.fillRect(0, 0, 256, 110); c.strokeStyle = '#2d4a2b'; c.lineWidth = 6; c.strokeRect(8, 8, 240, 94); c.fillStyle = '#d6e3c9'; c.beginPath(); c.arc(128, 55, 30, 0, Math.PI * 2); c.fill(); qpTxt(c, '100', 50, 30, 26, '#1f3a1d'); qpTxt(c, '100', 206, 80, 26, '#1f3a1d'); });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide }); };
const qpGavel = () => { const wood = p3Std('#5b3520', 0.45), gold = p3Std('#d4a83a', 0.25, 0.9);
  const head = p3Group(p3Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 22), wood, { r: [0, 0, Math.PI / 2] }), ...[-0.17, 0.17].map((x) => p3Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 22), gold, { p: [x, 0, 0], r: [0, 0, Math.PI / 2] })));
  const handle = p3Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.75, 14), wood, { p: [0, 0, 0.4], r: [Math.PI / 2, 0, 0] });
  const arm = p3Group(head, handle); const piv = new THREE.Group(); piv.add(arm); arm.position.set(0, 0, -0.75); // pivot at the hand
  const block = p3Mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.12, 30), wood, { p: [0, 0.06, -0.75] });
  const g = p3Group(block, piv); piv.position.set(0, 0.3, 0.75);
  return Object.assign(g, { pose(a: number) { piv.rotation.x = a; } }); };
const qpDominoTex = () => qpTex(128, 256, (c) => { c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#15161c'; c.fillRect(10, 126, 108, 5);
  const dots: [number, number][] = [[34, 34], [94, 94], [64, 64], [34, 160], [94, 160], [34, 222], [94, 222], [64, 191]]; for (const [x, y] of dots) { c.beginPath(); c.arc(x, y, 12, 0, Math.PI * 2); c.fill(); } });
const qpCalendar = () => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 600; const c = cv.getContext('2d')!; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = '';
  const paint = (y: string) => { if (y === last) return; last = y; c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, 512, 600); c.fillStyle = '#c62828'; c.fillRect(0, 0, 512, 150); qpTxt(c, 'AÑO', 256, 78, 80, '#fff'); qpTxt(c, y, 256, 370, 210, '#15161c'); tex.needsUpdate = true; };
  paint('2005');
  const board = p3Mesh(p3Box(1.25, 1.5, 0.05), p3Std('#3a2a1f', 0.6), { p: [0, 0, -0.04] }), face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.29), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  const pageTex = tex.clone(); const page = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.29), new THREE.MeshStandardMaterial({ color: '#f7f3ea', roughness: 0.8, side: THREE.DoubleSide })); page.position.z = 0.01;
  const g = p3Group(board, face, page); void pageTex;
  return Object.assign(g, { paint, page }); };
const qpHourglass = () => { const glass = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false }), wood = p3Std('#4a2e1c', 0.5), sand = p3Std('#e3b866', 0.8);
  const top = p3Mesh(p3Cone(0.28, 0.5, 24), sand, { p: [0, 0.62, 0], r: [Math.PI, 0, 0] }), bot = p3Mesh(p3Cone(0.3, 0.45, 24), sand, { p: [0, 0.3, 0] });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), wood, { p: [0, 0.04, 0] }), p3Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), wood, { p: [0, 1.16, 0] }),
    ...[0, 2.1, 4.2].map((a) => p3Rod([Math.sin(a) * 0.36, 0.05, Math.cos(a) * 0.36], [Math.sin(a) * 0.36, 1.15, Math.cos(a) * 0.36], 0.03, wood)),
    p3Mesh(new THREE.ConeGeometry(0.34, 0.52, 24, 1, true), glass, { p: [0, 0.86, 0], r: [Math.PI, 0, 0] }), p3Mesh(new THREE.ConeGeometry(0.34, 0.52, 24, 1, true), glass, { p: [0, 0.34, 0] }), top, bot);
  return Object.assign(g, { pose(u: number) { const k = p3Clamp(u); top.scale.set(Math.max(0.01, 1 - k), Math.max(0.01, 1 - k), Math.max(0.01, 1 - k)); top.position.y = 0.62 - 0.2 * k; bot.scale.set(Math.max(0.01, k), Math.max(0.01, k), Math.max(0.01, k)); bot.position.y = 0.08 + 0.22 * k; } }); };
const qpPlane = () => { const w = p3Std('#e9ecf2', 0.3, 0.3), b = p3Std('#2f5fd0', 0.4);
  return p3Group(p3Mesh(new THREE.CapsuleGeometry(0.18, 1.6, 6, 14), w, { r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(2.2, 0.04, 0.45), w, { p: [0, 0, 0.05] }),
    p3Mesh(p3Box(0.8, 0.03, 0.25), w, { p: [0, 0.02, -0.85] }), p3Mesh(p3Box(0.03, 0.4, 0.3), b, { p: [0, 0.22, -0.85] }), p3Mesh(p3Box(0.02, 0.06, 1.4), b, { p: [0.18, 0.02, 0] }), p3Mesh(p3Box(0.02, 0.06, 1.4), b, { p: [-0.18, 0.02, 0] })); };
// the stylized map: Caribbean -> New York. uv (0..1) of the two cities
const QP_SD = [0.66, 0.78], QP_NY = [0.62, 0.16];
const qpMapTex = () => qpTex(1024, 1600, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 1600); g.addColorStop(0, '#071a2e'); g.addColorStop(1, '#0b2440'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1600);
  c.strokeStyle = 'rgba(80,160,255,0.12)'; c.lineWidth = 2; for (let i = 0; i < 1024; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1600); c.stroke(); } for (let j = 0; j < 1600; j += 64) { c.beginPath(); c.moveTo(0, j); c.lineTo(1024, j); c.stroke(); }
  const land = (pts: number[][]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = '#16324f'; c.fill(); c.strokeStyle = '#4fb3ff'; c.lineWidth = 4; c.stroke(); };
  land([[0, 0], [700, 0], [690, 120], [650, 230], [610, 330], [560, 420], [470, 560], [420, 700], [380, 830], [330, 900], [300, 960], [260, 900], [200, 880], [0, 900]]);   // the coast of North America
  land([[380, 1060], [520, 1040], [600, 1080], [500, 1100], [400, 1095]]);   // Cuba (stylized)
  land([[600, 1180], [660, 1165], [720, 1175], [760, 1205], [720, 1235], [660, 1240], [620, 1225], [585, 1215]]);   // Hispaniola (stylized)
  land([[800, 1215], [850, 1212], [850, 1228], [800, 1230]]);   // Puerto Rico
});

// ---- the set
const qpInit = (w: World) => {
  if (QP.st) return QP.st;
  const st = QP.st = p3Stage(w, { finish: { sat: 1.12, curve: 0.42, vignette: 0.7, grain: 0.02 }, far: 600 }), scene = st.scene;
  scene.background = new THREE.Color('#05070f'); scene.environmentIntensity = 0.35; scene.fog = new THREE.Fog('#0a0f1e', 25, 140); w.renderer.toneMappingExposure = 1.0;
  scene.add(new THREE.HemisphereLight('#4a5a8a', '#0b0b12', 0.55));
  const moon = QP.moon = new THREE.DirectionalLight('#a9bdff', 1.4); moon.position.set(-20, 40, -10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 120 }); moon.shadow.bias = -0.0005; scene.add(moon, moon.target);
  // highway
  const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 400), qpRoadMat()); road.rotation.x = -Math.PI / 2; road.position.z = -120; road.receiveShadow = true; scene.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), p3Std('#07090a', 1)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  scene.add(p3Mesh(p3Box(0.4, 0.9, 400), qpConcreteMat('median', '#8a8a88'), { p: [-5.8, 0.45, -120] }));
  const pole = p3Std('#3a3d44', 0.5, 0.6), lampHead = qpGlow('#ffc06a', 4), xmas = ['#ff3b3b', '#3bff6a', '#ffd23a', '#3b8bff'].map((c) => qpGlow(c, 4));
  QP.lampGlows = [];
  for (let i = 0; i < 12; i++) { const z = 20 - i * 30;
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.14, 9, 10), pole, { p: [7.5, 4.5, z] }), p3Mesh(p3Box(2.6, 0.12, 0.12), pole, { p: [6.3, 9, z] }), p3Mesh(p3Box(0.7, 0.15, 0.35), lampHead, { p: [5.2, 8.9, z] }));
    for (let k = 0; k < 7; k++) scene.add(p3Mesh(p3Ball(0.09, 8, 6), xmas[(k + i) % 4], { p: [7.5 + 0.18 * Math.sin(k * 1.3), 1.5 + k * 0.9, z + 0.18 * Math.cos(k * 1.3)] }));
    const gl = qpSprite(qpSoft('255,190,110', 0.7), 3.5, 3.5, true, true); gl.position.set(5.2, 8.6, z); scene.add(gl); QP.lampGlows.push(gl); }
  const palmM = p3Std('#06080a', 0.9);
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (13 + (i * 7) % 9), z = 25 - i * 13, h = 7 + (i * 3) % 5;
    scene.add(p3Mesh(new THREE.CylinderGeometry(0.15, 0.25, h, 6), palmM, { p: [x, h / 2, z], r: [0, 0, 0.1 * side] }));
    for (let k = 0; k < 6; k++) { const a = k * 1.047; scene.add(p3Mesh(p3Box(3.2, 0.05, 0.5), palmM, { p: [x + Math.cos(a) * 1.4, h - 0.3, z + Math.sin(a) * 1.4], r: [0, -a, -0.45] })); } }
  // city glow on the horizon and the moon
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(700, 160), new THREE.MeshBasicMaterial({ map: qpTex(16, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#03040a'); g.addColorStop(0.65, '#121a3a'); g.addColorStop(0.92, '#7a3a2a'); g.addColorStop(1, '#2a1410'); c.fillStyle = g; c.fillRect(0, 0, 16, 256); }), fog: false, depthWrite: false }));
  sky.position.set(0, 60, -330); scene.add(sky);
  QP.moonS = qpSprite(qpSoft('220,230,255', 1), 22, 22, true, true); QP.moonS.position.set(-40, 70, -300); scene.add(QP.moonS);
  QP.truck = qpTruck(); scene.add(QP.truck);
  QP.cars = ['#8a1e1e', '#2a3a5a', '#444', '#c9c9c9', '#1e5a3a'].map((c) => { const k = qpCar(c); scene.add(k); return k; });
  QP.police = [qpCar('#15161c', true), qpCar('#15161c', true)]; scene.add(...QP.police);
  QP.red = new THREE.PointLight('#ff1030', 0, 26, 1.6); QP.blue = new THREE.PointLight('#2060ff', 0, 26, 1.6); scene.add(QP.red, QP.blue);
  const agentM = p3Std('#1a2238', 0.7);
  QP.agents = Array.from({ length: 4 }, () => { const a = qpMan(agentM, 'cap'); const beam = p3Mesh(new THREE.ConeGeometry(0.6, 4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { p: [0, -2.0, 0], shadow: false });
    const bp = new THREE.Group(); bp.add(beam); bp.rotation.x = -1.2; bp.position.set(0.32, 1.25, 0.2); a.add(bp); scene.add(a); return a; });
  // rain (follows the camera)
  QP.rain = p3Swarm(900, p3Box(0.008, 0.5, 0.008), new THREE.MeshBasicMaterial({ color: '#9fb4ff', transparent: true, opacity: 0.22, depthWrite: false })); scene.add(QP.rain);
  // noir studio
  const S = QP_S;
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), qpConcreteMat('floor', '#2a2a30')); sf.rotation.x = -Math.PI / 2; sf.position.set(S[0], 0.01, S[2]); sf.receiveShadow = true; scene.add(sf);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), qpConcreteMat('wall', '#2a2a30')); sw.position.set(S[0], 10, S[2] - 8); sw.receiveShadow = true; scene.add(sw);
  QP.spot = new THREE.SpotLight('#fff1d6', 0, 30, 0.42, 0.45, 1.2); QP.spot.position.set(S[0], 9, S[2] + 1); QP.spot.target.position.set(S[0], 0, S[2]); QP.spot.castShadow = true; QP.spot.shadow.mapSize.set(1024, 1024); scene.add(QP.spot, QP.spot.target);
  QP.beam = p3Mesh(new THREE.ConeGeometry(3.9, 9, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1d6', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { p: [S[0], 4.5, S[2] + 0.5], shadow: false }); scene.add(QP.beam);
  const suit = p3Std('#0c0c10', 0.45, 0.2);
  QP.man = qpMan(suit, 'fedora'); scene.add(QP.man);
  QP.capMil = qpCapMil(); scene.add(QP.capMil);
  QP.ghosts = Array.from({ length: 6 }, () => { const m = qpMan(new THREE.MeshStandardMaterial({ color: '#0a0a0e', transparent: true, opacity: 0.85, roughness: 0.6 }), 'fedora'); scene.add(m); return m; });
  QP.paper1 = qpPaper(qpNewspaper('QUIRINO PAULINO', 'El dueño del camión: un excapitán'), 2.1, 2.88); scene.add(QP.paper1);
  QP.paper2 = qpPaper(qpNewspaper('LIBRE', 'Vuelve al país tras unos diez años preso'), 2.1, 2.88); scene.add(QP.paper2);
  QP.packs = p3Swarm(1400, p3Box(0.42, 0.14, 0.3), QP.packM, true); scene.add(QP.packs);
  QP.moneyM = qpMoney(); QP.bills = p3Swarm(260, new THREE.PlaneGeometry(0.31, 0.13), QP.moneyM); scene.add(QP.bills);
  QP.stacks = p3Swarm(120, p3Box(0.31, 0.12, 0.13), p3Std('#5f8a5a', 0.6), true); scene.add(QP.stacks);
  QP.mansion = qpMansion(); scene.add(QP.mansion);
  QP.tower = p3Mesh(p3Box(2.2, 9, 2.2), qpConcreteMat('tower', '#1b1d24'), {}); scene.add(QP.tower);
  QP.shake = [qpMan(suit, 'fedora'), qpMan(suit, 'none')]; scene.add(...QP.shake);
  QP.folder = qpPaper(qpTex(700, 900, (c) => { c.fillStyle = '#d8b878'; c.fillRect(0, 0, 700, 900); c.fillStyle = '#c9a565'; c.fillRect(0, 0, 700, 90); qpTxt(c, 'EXPEDIENTE', 350, 48, 52, '#5a4020');
    c.fillStyle = '#1a1a1a'; c.fillRect(80, 160, 300, 380); c.fillStyle = '#333'; c.beginPath(); c.arc(230, 300, 70, 0, Math.PI * 2); c.fill(); c.fillRect(130, 380, 200, 160);
    for (let i = 0; i < 10; i++) { c.fillStyle = '#6a5530'; c.fillRect(420, 180 + i * 34, 220 - (i % 3) * 40, 12); } for (let i = 0; i < 6; i++) { c.fillStyle = '#6a5530'; c.fillRect(80, 600 + i * 40, 540 - (i % 2) * 120, 12); } }), 2.0, 2.57); scene.add(QP.folder);
  QP.crossTex = p3Paint(256, 256, (c) => { c.strokeStyle = '#ff2b3b'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 90, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(128, 128, 30, 0, Math.PI * 2); c.stroke();
    for (const [a, b, x, y] of [[128, 10, 128, 70], [128, 186, 128, 246], [10, 128, 70, 128], [186, 128, 246, 128]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); } });
  QP.cross = qpSprite(QP.crossTex, 2.4, 2.4, true); scene.add(QP.cross);
  QP.search = p3Mesh(new THREE.ConeGeometry(2.2, 14, 30, 1, true), new THREE.MeshBasicMaterial({ color: '#d8e6ff', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { shadow: false }); scene.add(QP.search);
  QP.table = p3Group(p3Mesh(p3Box(2.4, 0.08, 1.3), p3Std('#3b3027', 0.6), { p: [0, 0.95, 0] }), ...[[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]].map(([x, z]) => p3Mesh(p3Box(0.07, 0.95, 0.07), p3Std('#202024', 0.5, 0.6), { p: [x, 0.47, z] })));
  QP.recorder = p3Group(p3Mesh(p3Box(0.5, 0.12, 0.3), p3Std('#1c1c20', 0.4), {}), ...[-0.12, 0.12].map((x) => p3Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), p3Std('#8a8f99', 0.3, 0.8), { p: [x, 0.07, 0] }))); QP.recorder.position.set(0.5, 1.05, 0.1); QP.table.add(QP.recorder);
  QP.lamp = p3Group(p3Rod([0, 0, 0], [0, -3, 0], 0.01, p3Std('#111', 0.5)), p3Mesh(new THREE.ConeGeometry(0.4, 0.35, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#2b3b2e', roughness: 0.5, side: THREE.DoubleSide }), { p: [0, -3.1, 0] }), p3Mesh(p3Ball(0.1, 12, 10), qpGlow('#fff1c8', 5), { p: [0, -3.2, 0] }));
  scene.add(QP.table, QP.lamp);
  QP.gavel = qpGavel(); scene.add(QP.gavel);
  QP.bench = p3Mesh(p3Box(4, 1.2, 1.2), p3Std('#4a2c1a', 0.55), {}); scene.add(QP.bench);
  // the agreement: paper whose signature grows; pen
  { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 700; const c = cv.getContext('2d')!; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    let last = -1;
    QP.signPaint = (k: number) => { const q = Math.round(k * 40); if (q === last) return; last = q;
      c.fillStyle = '#f7f4ec'; c.fillRect(0, 0, 512, 700); qpTxt(c, 'ACUERDO', 256, 80, 64, '#15161c'); for (let i = 0; i < 14; i++) { c.fillStyle = '#9b978e'; c.fillRect(50, 150 + i * 28, 410 - (i % 4) * 40, 9); }
      c.strokeStyle = '#15161c'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 620); c.lineTo(300, 620); c.stroke(); qpTxt(c, 'Firma', 180, 645, 22, '#555', 600);
      c.strokeStyle = '#1a3fa8'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); const N = Math.floor(k * 60); for (let i = 0; i <= N; i++) { const x = 70 + i * 3.8, y = 600 - 22 * Math.sin(i * 0.45) * Math.cos(i * 0.13); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      tex.needsUpdate = true; };
    QP.signPaint(0); QP.deal = qpPaper(tex, 1.1, 1.5); scene.add(QP.deal);
    QP.pen = p3Group(p3Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 12), p3Std('#15161c', 0.3, 0.5), { p: [0, 0.3, 0] }), p3Mesh(p3Cone(0.025, 0.06, 12), p3Std('#d4a83a', 0.2, 0.9), { p: [0, -0.03, 0], r: [Math.PI, 0, 0] })); scene.add(QP.pen); }
  QP.sheetTex = qpTex(256, 340, (c) => { c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, 256, 340); for (let i = 0; i < 12; i++) { c.fillStyle = '#9b978e'; c.fillRect(24, 40 + i * 22, 200 - (i % 3) * 30, 7); } c.save(); c.translate(128, 200); c.rotate(-0.3); c.strokeStyle = '#d62828'; c.lineWidth = 6; c.strokeRect(-100, -26, 200, 52); qpTxt(c, 'CONFIDENCIAL', 0, 2, 28, '#d62828'); c.restore(); });
  QP.sheets = p3Swarm(140, new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshStandardMaterial({ map: QP.sheetTex, roughness: 0.8, side: THREE.DoubleSide })); scene.add(QP.sheets);
  QP.dominoes = p3Swarm(16, p3Box(0.16, 1.0, 0.5), new THREE.MeshStandardMaterial({ map: qpDominoTex(), roughness: 0.35 }), true); scene.add(QP.dominoes);
  QP.bars = p3Group(...[-2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5].map((x) => p3Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 10), p3Std('#5a5f69', 0.35, 0.9), { p: [x, 1.7, 0] })),
    p3Mesh(p3Box(5.4, 0.12, 0.12), p3Std('#5a5f69', 0.35, 0.9), { p: [0, 3.35, 0] }), p3Mesh(p3Box(5.4, 0.12, 0.12), p3Std('#5a5f69', 0.35, 0.9), { p: [0, 0.1, 0] }));
  QP.door = p3Group(...Array.from({ length: 4 }, (_, i) => p3Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 10), p3Std('#6a707b', 0.35, 0.9), { p: [-0.75 + i * 0.5, 1.7, 0] })));
  QP.bunk = p3Group(p3Mesh(p3Box(2.2, 0.15, 0.9), p3Std('#3a3d44', 0.6, 0.5), { p: [0, 0.55, 0] }), p3Mesh(p3Box(2.0, 0.12, 0.8), p3Std('#7a7a6a', 0.9), { p: [0, 0.68, 0] }));
  scene.add(QP.bars, QP.door, QP.bunk);
  QP.cal = qpCalendar(); scene.add(QP.cal);
  QP.hour = qpHourglass(); scene.add(QP.hour);
  // map wall
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(10, 15.6), new THREE.MeshBasicMaterial({ map: qpMapTex(), toneMapped: false })); mp.position.set(QP_M[0], 7.8, QP_M[2]); scene.add(mp); QP.mapW = mp;
  QP.plane = qpPlane(); scene.add(QP.plane);
  QP.trail = p3Swarm(80, new THREE.SphereGeometry(0.06, 8, 6), qpGlow('#ffd23a', 3)); scene.add(QP.trail);
  QP.dots = [QP_SD, QP_NY].map(() => { const s = qpSprite(qpSoft('255,70,70', 1), 1.2, 1.2, true); scene.add(s); return s; });
  // labels and stamps
  QP.lab = { navidad: qpLabel('7 DÍAS PARA NAVIDAD', '#e5484d', '#fff', 0.9), kg: qpLabel('+1.300 KG', '#ffd23a', '#15161c', 0.8), usd: qpLabel('$30 MILLONES', '#3fc47a', '#15161c', 0.6),
    capt: qpLabel('EXCAPITÁN', '#ffd23a', '#15161c', 0.35), inside: qpLabel('DESDE ADENTRO', '#ffffff', '#15161c', 0.35), eeuu: qpLabel('SEGÚN EE. UU.', '#ffffff', '#15161c', 0.4), ton: qpLabel('+30 TONELADAS', '#ffd23a', '#15161c', 0.6),
    dinero: qpLabel('DINERO', '#3fc47a', '#15161c', 0.45), prop: qpLabel('PROPIEDADES', '#ffd23a', '#15161c', 0.45), altos: qpLabel('AMIGOS MUY ARRIBA', '#ffffff', '#15161c', 0.45),
    sd: qpLabel('SANTO DOMINGO', '#ffffff', '#15161c', 0.5), ny: qpLabel('NUEVA YORK', '#ffd23a', '#15161c', 0.55), feb: qpLabel('FEB 2005', '#e5484d', '#fff', 0.6),
    decir: qpLabel('¿QUÉ IBA A DECIR?', '#ffd23a', '#15161c', 0.4), solo: qpLabel('NO TRABAJA SOLO', '#e5484d', '#fff', 0.4), testigo: qpLabel('TESTIGO COOPERANTE', '#ffd23a', '#15161c', 0.22),
    pol: qpLabel('POLÍTICA', '#ffffff', '#15161c', 0.4), ejer: qpLabel('EJÉRCITO', '#ffffff', '#15161c', 0.4), q: qpLabel('?', '#ffd23a', '#15161c', 1.0), cartel: qpLabel('CARTEL COLOMBIANO', '#e5484d', '#fff', 0.4),
    libre: qpLabel('LIBRE', '#3fc47a', '#15161c', 0.6), rd: qpLabel('VUELVE A RD', '#ffffff', '#15161c', 0.45), tiempo: qpLabel('EL TIEMPO PASÓ', '#ffffff', '#15161c', 0.35) };
  Object.values(QP.lab).forEach((s: any) => scene.add(s));
  QP.stamps = { intocable: qpStamp('INTOCABLE', '#ffd23a', 0.9), buscado: qpStamp('BUSCADO', '#ff2b3b', 0.7), culpable: qpStamp('CULPABLE', '#ff2b3b', 0.6), nojuicio: qpStamp('SIN JUICIO AQUÍ', '#ff2b3b', 0.45), secreto: qpStamp('SECRETO', '#ff2b3b', 0.7) };
  Object.values(QP.stamps).forEach((s: any) => scene.add(s));
  QP.glints = Array.from({ length: 4 }, () => { const s = qpSprite(qpSoft('255,255,255', 1), 1, 1, true); scene.add(s); return s; });
  return st;
};

// ---- reset everything that a shot may pose
const qpRest = (t: number) => {
  QP.truck.visible = false; QP.truck.pose(0, 0, 1); QP.truck.position.x = 0; QP.truck.rotation.set(0, 0, 0);
  for (const o of [...QP.cars, ...QP.police, ...QP.agents, QP.man, QP.capMil, ...QP.ghosts, QP.paper1, QP.paper2, QP.mansion, QP.tower, ...QP.shake, QP.folder, QP.search, QP.table, QP.lamp, QP.gavel, QP.bench, QP.deal, QP.pen, QP.bars, QP.door, QP.bunk, QP.cal, QP.hour, QP.plane]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  QP.red.intensity = 0; QP.blue.intensity = 0; QP.spot.intensity = 0; QP.beam.visible = false; QP.cross.visible = false;
  for (const sw of [QP.rain, QP.packs, QP.bills, QP.stacks, QP.sheets, QP.dominoes, QP.trail]) sw.visible = false;
  Object.values(QP.lab).forEach((s: any) => (s.visible = false)); Object.values(QP.stamps).forEach((s: any) => (s.visible = false));
  QP.dots.forEach((s: any) => (s.visible = false)); QP.glints.forEach((s: any) => (s.visible = false));
  QP.moon.intensity = 1.4;
};
const qpLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0, shake = 0) => QP.st.look([pos[0] + Math.sin(t * 0.8) * 0.03 + shake * Math.sin(t * 53), pos[1] + Math.sin(t * 1.1) * 0.02 + shake * Math.sin(t * 61), pos[2]], target, fov, roll);
const qpOrbit = (t: number, a: number, r: number, h: number, target: Vec3, fov = 40, roll = 0) => qpLook([target[0] + Math.sin(a) * r, h, target[2] + Math.cos(a) * r], target, fov, t, roll);
// rain around a point
const qpRain = (t: number, c: Vec3, k = 1) => { const R = QP.rain; R.visible = k > 0.01; if (!R.visible) return;
  for (let i = 0; i < 900; i++) { const ph = qpFr(t * 1.6 + i * 0.754877), x = c[0] + (qpFr(i * 0.618034) - 0.5) * 24, z = c[2] + (qpFr(i * 0.381966) - 0.5) * 24; R.put(i, x, 12 - ph * 12, z, 1, 1, 1, 0.15, 0, 0); } R.done(); };
// police lights flashing
const qpSiren = (t: number, k: number, p: Vec3) => { const f = Math.floor(t * 6) % 2; QP.red.intensity = k * (f ? 18 : 2); QP.blue.intensity = k * (f ? 2 : 18); QP.red.position.set(p[0] - 1, p[1] + 2.5, p[2]); QP.blue.position.set(p[0] + 1, p[1] + 2.5, p[2]);
  QP.police.forEach((c: any) => c.bar.forEach((b: THREE.Mesh, i: number) => ((b.material as THREE.MeshStandardMaterial).emissiveIntensity = (i === f ? 6 : 0.4) * Math.max(0.1, k)))); };
// traffic: cars moving forward (+z) around the truck
const qpTraffic = (t: number, base: number, speed = 16) => QP.cars.forEach((c: any, i: number) => { c.visible = true; const lane = [-3.5, 0, 3.5][i % 3], z = base + ((i * 23 + t * (speed + (i % 3) * 2)) % 120) - 70;
  c.position.set(lane, 0, z); });
// the studio light on (intensity k)
const qpStudio = (k = 1, at: Vec3 = [0, 0, 0]) => { QP.spot.intensity = 220 * k; QP.spot.position.set(QP_S[0] + at[0], 9, QP_S[2] + at[2] + 1); QP.spot.target.position.set(QP_S[0] + at[0], 0, QP_S[2] + at[2]);
  QP.beam.visible = k > 0.05; QP.beam.position.set(QP_S[0] + at[0], 4.5, QP_S[2] + at[2] + 0.5); (QP.beam.material as THREE.MeshBasicMaterial).opacity = 0.07 * k; };
const qpS = (x: number, y: number, z: number): Vec3 => [QP_S[0] + x, QP_S[1] + y, QP_S[2] + z];
// a pile of packages in the studio growing to n (stacked pyramid)
const qpPile = (n: number, c: Vec3) => { const P = QP.packs; P.visible = n > 0; let i = 0;
  for (let layer = 0; layer < 30 && i < 1400; layer++) { const side = Math.max(1, 14 - layer); for (let a = 0; a < side && i < 1400; a++) for (let b = 0; b < side && i < 1400; b++) {
    if (i < n) P.put(i, c[0] + (a - side / 2) * 0.44 + (layer % 2) * 0.1, c[1] + 0.07 + layer * 0.145, c[2] + (b - side / 2) * 0.32, 1, 1, 1, 0, ((a * 7 + b * 3) % 5) * 0.05, 0); else P.hide(i); i++; } }
  for (; i < 1400; i++) P.hide(i); P.done(); };
const qpBillsRain = (t: number, c: Vec3, k: number, spread = 5) => { const B = QP.bills; B.visible = k > 0.01; if (!B.visible) return;
  for (let i = 0; i < 260; i++) { const ph = qpFr(t * 0.35 + i * 0.618034); B.put(i, c[0] + (qpFr(i * 0.7548) - 0.5) * spread + 0.3 * Math.sin(t * 2 + i), c[1] + 7 - ph * 7, c[2] + (qpFr(i * 0.3819) - 0.5) * spread, 1, 1, 1, t * 2 + i, t * 1.3 + i * 2, i); } B.done(); };
const qpShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = qpInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const QP_TESTS = [
  { id: 'test-truck', fn(t: number, u: number, s: Scene) { const z = p3Lerp(-60, -14, u); QP.truck.visible = true; QP.truck.pose(z, 0); qpLook([1.2, 1.0, 0], [0, 2.4, z], 40, t); qpRain(t, [0, 0, -4]); qpTraffic(t, z); } },
  { id: 'test-police', fn(t: number, u: number, s: Scene) { QP.truck.visible = true; QP.truck.pose(0, p3Ramp(t, s.t0 + 0.8, s.t0 + 1.6)); qpOrbit(t, Math.PI - 0.5 + u * 0.4, 13, 3.0, [0, 2, -6], 40);
    QP.police.forEach((c: any, i: number) => { c.visible = true; c.position.set(i ? 3.5 : -3.6, 0, -11 - i * 3); c.rotation.y = i ? -0.4 : 0.3; }); qpSiren(t, 1, [0, 0, -11]);
    QP.agents.forEach((a: any, i: number) => { a.visible = true; a.position.set(-1.6 + i * 1.1, 0, -9 - (i % 2) * 0.8); a.rotation.y = Math.PI; a.pose(t, 0, 0.5); }); qpRain(t, [0, 0, -8]); } },
  { id: 'test-noir', fn(t: number, u: number, s: Scene) { qpStudio(1); QP.man.visible = true; QP.man.position.set(...qpS(0, 0, 0)); QP.man.pose(t); qpOrbit(t, 0.4 - u * 0.3, 6.5, 2.2, qpS(0, 1.3, 0), 40);
    QP.paper1.visible = true; QP.paper1.position.set(...qpS(1.6, 1.9, 1.2)); QP.paper1.rotation.set(0, -0.3, 0.05); qpPile(500, qpS(-2.5, 0, -2)); } },
  { id: 'test-map', fn(t: number, u: number, s: Scene) { qpLook([QP_M[0], 7.8, 17], [QP_M[0], 7.8, 0], 40, t); const k = p3Ramp(t, s.t0 + 0.3, s.t1 - 0.2);
    const A: Vec3 = [QP_M[0] - 5 + QP_SD[0] * 10, 15.6 - QP_SD[1] * 15.6, 0.6], B: Vec3 = [QP_M[0] - 5 + QP_NY[0] * 10, 15.6 - QP_NY[1] * 15.6, 0.6];
    const p = qpMix(A, B, k); p[2] += 1.2 * Math.sin(Math.PI * k); QP.plane.visible = true; QP.plane.position.set(...p); QP.plane.rotation.set(-Math.PI / 2 + 0.2, 0, Math.atan2(B[0] - A[0], B[1] - A[1]) * -1); } },
  { id: 'test-props', fn(t: number, u: number, s: Scene) { qpStudio(1); qpLook(qpS(0, 3.2, 7.5), qpS(0, 1.2, 0), 40, t);
    QP.gavel.visible = true; QP.gavel.position.set(...qpS(-1.6, 1.2, 0.5)); QP.bench.visible = true; QP.bench.position.set(...qpS(-1.6, 0.6, 0.5)); QP.gavel.pose(-0.8 + 0.8 * p3Ramp(t, s.t0 + 1, s.t0 + 1.15));
    QP.cal.visible = true; QP.cal.position.set(...qpS(1.6, 1.8, 0)); QP.cal.paint(u > 0.5 ? '2014' : '2008'); QP.hour.visible = true; QP.hour.position.set(...qpS(0.2, 0, 1.5)); QP.hour.pose(u);
    QP.dominoes.visible = true; for (let i = 0; i < 16; i++) QP.dominoes.put(i, ...qpS(-3 + i * 0.4, 0.5, 2.6), 1, 1, 1, -1.2 * p3Ramp(t, s.t0 + 0.3 + i * 0.08, s.t0 + 0.6 + i * 0.08), 0, 0); QP.dominoes.done(); } },
];
qpShots(QP_TESTS, (t, u, shot, s) => { qpRest(t); shot.fn(t, u, s); });
