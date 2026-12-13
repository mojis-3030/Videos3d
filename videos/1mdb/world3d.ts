// World of "1MDB" (3D investigative documentary). Every name starts with "md".
// One stage, many views (st.view switches): desk (the investigator's office + cork board), vault (pallets of cash),
// map (the world map table with money routes), city (Kuala Lumpur), lux (the party penthouse), film (a sound stage),
// sea (the superyacht at sunset), court (courtroom). Real people are never given a face: suited figures from behind
// or in silhouette, named only in the titles.
const MD: any = {};
const mdMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const mdK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const mdPulse = (t: number, t0: number, len = 0.6) => (t < t0 ? 0 : Math.max(0, 1 - (t - t0) / len));
const mdShake = (t: number, t0: number, amp = 0.05): Vec3 => { if (t < t0) return [0, 0, 0]; const k = amp * Math.exp(-(t - t0) * 6); return [Math.sin(t * 53) * k, Math.sin(t * 41 + 1) * k, Math.sin(t * 37) * k * 0.5]; };
const mdPop = (o: THREE.Object3D, t: number, t0: number, s = 1) => { const k = p3Spring(t, t0, 200, 15); o.visible = k > 0.001; o.scale.setScalar(Math.max(0.001, k * s)); return k; };
const mdEase = (t: number, t0: number, len: number) => p3Smooth(p3Clamp((t - t0) / len));
const mdRed = (v: number) => { if (MD.st.grade) MD.st.grade.uniforms.uRed.value = Math.max(MD.st.grade.uniforms.uRed.value, v); };
const mdTaper = (r0: number, r1: number, L: number, mat: THREE.Material, seg = 20) => p3Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mat, { p: [0, -L / 2, 0] });
const MD_TEX = new Map<string, THREE.Texture>();
const mdTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  let tx = MD_TEX.get(key); if (tx) return tx;
  tx = p3Paint(w, h, draw); tx.anisotropy = 16; if (srgb) tx.colorSpace = THREE.SRGBColorSpace; MD_TEX.set(key, tx); return tx;
};
let MD_GLOW: THREE.Texture | null = null;
const mdGlowTex = () => (MD_GLOW = MD_GLOW || p3Paint(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }));
const mdGlow = (color: string, s = 1, op = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mdGlowTex(), color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.setScalar(s); return sp; };
const mdRng = (seed: number) => p3Rnd(seed * 7919 + 13);

// ================= materials =================
const MD_MATS = new Map<string, THREE.Material>();
const mdCache = <M extends THREE.Material>(key: string, make: () => M): M => { let m = MD_MATS.get(key) as M; if (!m) { m = make(); MD_MATS.set(key, m); } return m; };
const mdWood = (c = '#5b3420') => mdCache('wood' + c, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: 0.38, envMapIntensity: 0.7 }), 'md-wood', { bump: 0.003, color: `
  float g = p3F(vec2(p3World.x * 0.9, (p3World.z + p3World.y) * 22.0)); float r = sin((p3World.z + p3World.y) * 80.0 + g * 9.0) * 0.5 + 0.5;
  float knot = smoothstep(0.75, 0.95, p3N(p3World.xz * 3.0 + p3World.y));
  diffuseColor.rgb *= 0.68 + 0.3 * g + 0.1 * r - knot * 0.15; p3Ht = r * 0.6 + g * 0.4;` }));
const mdPlanks = (c = '#3a2418') => mdCache('planks' + c, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, envMapIntensity: 0.5 }), 'md-planks', { bump: 0.01, color: `
  vec2 q = p3World.xz * vec2(1.0, 0.18); float row = floor(q.x * 5.0); float off = p3H1(vec2(row, 1.0)); float id = floor(q.y + off);
  float seam = smoothstep(0.0, 0.03, fract(q.x * 5.0)) * smoothstep(0.0, 0.01, fract(q.y + off));
  float g = p3F(vec2(p3World.x * 40.0, p3World.z * 2.0) + id * 7.0);
  diffuseColor.rgb *= (0.7 + 0.3 * p3H1(vec2(row, id)) + 0.15 * g) * (0.45 + 0.55 * seam); p3Ht = seam;` }));
const mdMarble = (c = '#e8e2d8', vein = '#6b625a', rough = 0.12) => mdCache('marble' + c + vein, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: rough, envMapIntensity: 1.0 }), 'md-marble-' + vein.slice(1), { color: `
  vec3 P = p3World * 0.6; float w = p3F(P.xz * 1.3 + P.y * 0.8) * 6.0; float v = abs(sin(P.x * 2.1 + P.z * 1.3 + P.y + w));
  float v2 = abs(sin(P.x * 5.0 - P.z * 4.0 + w * 1.7));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${'vec3(' + new THREE.Color(vein).toArray().map((x) => x.toFixed(3)).join(',') + ')'}, pow(1.0 - v, 14.0) * 0.8 + pow(1.0 - v2, 30.0) * 0.4);
  diffuseColor.rgb *= 0.93 + 0.07 * p3N(P.xz * 9.0);` }));
const mdCloth = (c: string) => mdCache('cloth' + c, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, envMapIntensity: 0.45 }), 'md-cloth', { bump: 0.0012, color: `
  float n = p3N(p3Pos.xy * 260.0 + p3Pos.z * 120.0); float f = p3F(p3Pos.xz * 9.0 + p3Pos.y * 6.0);
  diffuseColor.rgb *= 0.88 + 0.06 * n + 0.1 * f; p3Ht = n;` }));
const mdSkin = (c: string) => mdCache('skin' + c, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, envMapIntensity: 0.5 }), 'md-skin', { color: `diffuseColor.rgb *= 0.93 + 0.08 * p3F(p3Pos.xz * 14.0 + p3Pos.y * 9.0);` }));
const mdGold = () => mdCache('gold', () => p3Shader(new THREE.MeshStandardMaterial({ color: '#f2c15a', metalness: 1, roughness: 0.22, envMapIntensity: 1.6 }), 'md-gold', { bump: 0.002, color: `float h = p3N(p3Pos.xy * 160.0 + p3Pos.z * 90.0); diffuseColor.rgb *= 0.92 + 0.12 * h; p3Ht = h;` }));
const mdBrass = () => mdCache('brass', () => p3Std('#b8893e', 0.3, 1));
const mdChrome = () => mdCache('chrome', () => p3Std('#d8dde3', 0.16, 1));
const mdBlack = () => mdCache('black', () => p3Std('#121214', 0.35, 0.2));
const mdGlass = (c = '#d8ecff', op = 0.2) => mdCache('glass' + c + op, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.04, metalness: 0.2, transparent: true, opacity: op, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide }));
const mdLeather = (c: string) => mdCache('leather' + c, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, envMapIntensity: 0.6 }), 'md-leather', { bump: 0.0003, color: `vec3 v = p3V(p3World.xz * 420.0 + p3World.y * 70.0); diffuseColor.rgb *= 0.92 + 0.1 * v.x; p3Ht = v.x;` }));
const mdEmit = (c: string, k = 1) => mdCache('emit' + c + k, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: true }));
const mdAdd = (c: string, op = 1, tex?: THREE.Texture) => new THREE.MeshBasicMaterial({ color: c, map: tex || null, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });

// ================= paper, money, labels (canvas textures) =================
const mdPaperBase = (c: CanvasRenderingContext2D, W: number, H: number, seed: number, tone = '#ebe0c4') => {
  const r = mdRng(seed); c.fillStyle = tone; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},${40 + r() * 30},${r() * 0.06})`; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 4; i++) { const x = r() * W, y = r() * H, R = 40 + r() * 120, g = c.createRadialGradient(x, y, R * 0.6, x, y, R); g.addColorStop(0, 'rgba(160,120,60,0)'); g.addColorStop(0.9, 'rgba(150,105,50,0.16)'); g.addColorStop(1, 'rgba(150,105,50,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const e = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); e.addColorStop(0, 'rgba(120,85,40,0)'); e.addColorStop(1, 'rgba(110,75,35,0.45)'); c.fillStyle = e; c.fillRect(0, 0, W, H);
};
const mdLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, rows: number, gap: number, seed: number, redact = 0.12) => {
  const r = mdRng(seed);
  for (let i = 0; i < rows; i++) { let cx = x; const end = x + w * (i % 7 === 6 ? 0.55 : 0.92 + r() * 0.08);
    while (cx < end) { const ww = 14 + r() * 60; const red = r() < redact; c.fillStyle = red ? '#121212' : 'rgba(40,36,30,0.72)'; c.fillRect(cx, y + i * gap + (red ? -4 : 0), Math.min(ww, end - cx), red ? 15 : 7); cx += ww + 9; } }
};
const mdStampDraw = (c: CanvasRenderingContext2D, txt: string, x: number, y: number, size: number, rot: number, col = 'rgba(196,30,36,0.88)') => {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `900 ${size}px Inter, Arial, sans-serif`; const w = c.measureText(txt).width;
  c.strokeStyle = col; c.lineWidth = size * 0.09; c.strokeRect(-w / 2 - size * 0.3, -size * 0.75, w + size * 0.6, size * 1.35);
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 0); c.restore();
};
// a document: kind = bank | case | report; title on top
const mdDocTex = (key: string, kind: string, title: string, seed: number, stamp = '') => mdTex('doc' + key, 768, 1086, (c) => {
  mdPaperBase(c, 768, 1086, seed); c.fillStyle = '#1e1b16'; c.font = '800 44px Inter, Arial, sans-serif'; c.fillText(title, 64, 110);
  c.fillRect(64, 130, 640, 4); c.font = '500 22px Inter, Arial, sans-serif'; c.fillStyle = '#3a342b';
  if (kind === 'bank') {
    c.fillText('ORDEN DE TRANSFERENCIA', 64, 175); c.fillText('REF. ' + (100000 + Math.floor(mdRng(seed)() * 899999)), 480, 175);
    for (let i = 0; i < 9; i++) { const y = 240 + i * 62; c.strokeStyle = 'rgba(40,35,28,0.5)'; c.lineWidth = 2; c.strokeRect(64, y - 34, 640, 52); c.fillStyle = 'rgba(40,36,30,0.75)'; c.fillRect(80, y - 12, 160 + (i * 37) % 90, 8); c.fillStyle = '#121212'; c.fillRect(470, y - 18, 200, 20); c.fillStyle = '#3a342b'; c.fillText('USD', 420, y); }
    mdLines(c, 64, 840, 640, 6, 30, seed + 3, 0.25);
  } else if (kind === 'case') {
    c.fillText('EXPEDIENTE N.º ' + (2000 + seed), 64, 175); c.fillStyle = '#2c2a26'; c.fillRect(64, 210, 200, 250);
    c.fillStyle = '#4a463f'; c.beginPath(); c.arc(164, 300, 48, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(164, 440, 88, 70, 0, Math.PI, 0); c.fill();
    mdLines(c, 290, 230, 410, 8, 28, seed + 5, 0.3); mdLines(c, 64, 520, 640, 15, 32, seed + 9, 0.18);
  } else { mdLines(c, 64, 200, 640, 24, 34, seed + 11, 0.16); }
  if (stamp) mdStampDraw(c, stamp, 520, 960, 58, -0.18);
});
const mdNewsTex = () => mdTex('news', 1024, 1400, (c) => {
  mdPaperBase(c, 1024, 1400, 5, '#e4ddcb'); c.fillStyle = '#141414'; c.textAlign = 'center';
  c.font = '900 96px Georgia, serif'; c.fillText('EL DIARIO', 512, 120); c.fillRect(40, 150, 944, 5); c.fillRect(40, 162, 944, 2);
  c.font = '900 110px Inter, Arial, sans-serif'; c.fillText('ESCÁNDALO', 512, 300); c.fillText('1MDB', 512, 420);
  c.textAlign = 'left'; c.fillStyle = '#2a2a2a'; c.fillRect(40, 470, 600, 380); c.fillStyle = '#4b4b4b'; c.beginPath(); c.arc(340, 620, 70, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(340, 850, 150, 140, 0, Math.PI, 0); c.fill();
  mdLines(c, 670, 480, 314, 24, 32, 21, 0); mdLines(c, 40, 890, 450, 14, 32, 22, 0); mdLines(c, 530, 890, 454, 14, 32, 23, 0);
});
// a generic banknote (not a copy of any real one): green guilloche, a rosette, "100" in the corners
const mdBillTex = () => mdTex('bill', 512, 220, (c) => {
  const g = c.createLinearGradient(0, 0, 512, 220); g.addColorStop(0, '#5d7f5e'); g.addColorStop(0.5, '#8aa585'); g.addColorStop(1, '#58775a'); c.fillStyle = g; c.fillRect(0, 0, 512, 220);
  c.strokeStyle = 'rgba(25,55,35,0.5)'; c.lineWidth = 1; for (let i = 0; i < 60; i++) { c.beginPath(); for (let x = 0; x <= 512; x += 8) c.lineTo(x, 20 + i * 3.2 + Math.sin(x / 18 + i) * 6); c.stroke(); }
  c.strokeStyle = '#1f3d29'; c.lineWidth = 6; c.strokeRect(10, 10, 492, 200); c.lineWidth = 2; c.strokeRect(20, 20, 472, 180);
  c.fillStyle = '#e8eadc'; c.beginPath(); c.ellipse(256, 110, 70, 80, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#2e5a3b'; for (let i = 0; i < 24; i++) { c.beginPath(); c.ellipse(256, 110, 60, 22, (i * Math.PI) / 12, 0, Math.PI * 2); c.stroke(); }
  c.fillStyle = '#16301f'; c.font = '900 54px Georgia, serif'; c.fillText('100', 32, 72); c.fillText('100', 400, 196); c.font = '700 20px Georgia, serif'; c.fillText('CIEN', 120, 196);
});
const mdBillEdge = () => mdTex('billedge', 64, 256, (c) => { for (let y = 0; y < 256; y += 2) { c.fillStyle = y % 4 ? '#d9dcc8' : '#9fae96'; c.fillRect(0, y, 64, 2); } });
// a label on a plane (white text on a color, or the reverse)
const mdLabelTex = (txt: string, bg = '#000000', fg = '#ffffff', w = 1024, h = 256, font = 900) => mdTex('lab' + txt + bg + fg + w, w, h, (c) => {
  if (bg !== 'none') { c.fillStyle = bg; c.fillRect(0, 0, w, h); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  let fs = h * 0.62; c.font = `${font} ${fs}px Inter, Arial, sans-serif`; while (c.measureText(txt).width > w * 0.9) { fs *= 0.92; c.font = `${font} ${fs}px Inter, Arial, sans-serif`; } c.fillText(txt, w / 2, h / 2 + fs * 0.04);
});
const mdStampTex = (txt: string) => mdTex('stamp' + txt, 1024, 400, (c) => { mdStampDraw(c, txt, 512, 200, 150, 0); const r = mdRng(txt.length); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.8})`; c.fillRect(r() * 1024, r() * 400, 2 + r() * 5, 2 + r() * 4); } });
const mdPlane = (w: number, h: number, mat: THREE.Material, o: P3MeshOptions = {}) => { const m = p3Mesh(new THREE.PlaneGeometry(w, h), mat, o); return m; };
const mdSign = (txt: string, w: number, h: number, bg = '#000000', fg = '#ffffff') => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mdLabelTex(txt, bg, fg, 1024, Math.round(1024 * h / w)), transparent: bg === 'none', depthWrite: bg !== 'none' }));

// ================= the suited figure (one skeleton for everyone, no recognizable face) =================
// joints: [pelvis y, spine, neck, L sh fwd, L sh out, L elbow, R sh fwd, R sh out, R elbow, L hip, L knee, R hip, R knee, wrist]
const MD_POSES: Record<string, number[]> = {
  stand:  [0.92, 0, 0, 0.06, 0.1, 0.14, 0.06, 0.1, 0.14, 0, 0, 0, 0, 0],
  pocket: [0.92, -0.02, 0, -0.12, 0.28, 0.75, -0.12, 0.28, 0.75, 0.02, 0, -0.02, 0, 0],
  toast:  [0.92, 0, -0.08, 0.06, 0.1, 0.2, 0.75, 0.05, 1.55, 0, 0, 0, 0, 0.3],
  point:  [0.92, 0.02, 0, 0.06, 0.1, 0.2, 1.4, 0.1, 0.12, 0, 0, 0, 0, 0],
  sit:    [0.5, -0.04, 0.02, 0.45, 0.1, 0.9, 0.45, 0.1, 0.9, 1.57, 1.57, 1.57, 1.57, 0.2],
  bowhead:[0.92, 0.12, 0.42, 0.1, 0.08, 0.2, 0.1, 0.08, 0.2, 0, 0, 0, 0, 0],
  phone:  [0.92, 0, 0.1, 0.06, 0.1, 0.14, 0.4, 0.35, 2.3, 0, 0, 0, 0, 0.4],
  read:   [0.92, 0.05, 0.38, 0.75, 0.2, 1.25, 0.75, 0.2, 1.25, 0, 0, 0, 0, 0.6],
  dance:  [0.92, 0, -0.1, 1.2, 0.5, 1.3, 1.2, 0.5, 1.3, 0.1, 0.15, 0.1, 0.15, 0.4],
};
interface MdLook { skin: string; suit: string; trousers?: string; shirt?: string; tie?: string | null; dress?: boolean; hair?: string; seed?: number; build?: number; }
interface MdPose { t: number; pose?: string; from?: string; k?: number; phase?: number; look?: number; nod?: number; sway?: number; }
const mdPerson = (L: MdLook) => {
  const sk = mdSkin(L.skin), jk = mdCloth(L.suit), tr = mdCloth(L.trousers || L.suit), sh = mdCloth(L.shirt || '#eef0f2'), hair = p3Std(L.hair || '#17120f', 0.55), shoe = p3Std('#0d0b0a', 0.22, 0.3);
  const fem = !!L.dress, b = L.build ?? 1;
  const root = p3Group(), pel = p3Group(); root.add(pel);
  const shW = (fem ? 0.17 : 0.215) * b, waist = (fem ? 0.112 : 0.15) * b;
  pel.add(p3Mesh(new THREE.SphereGeometry(1, 28, 18), fem ? jk : tr, { p: [0, -0.01, 0], s: [0.16 * b, 0.1, 0.11] }));
  const spine = p3Group(); spine.position.y = 0.05; pel.add(spine);
  const torsoGeo = new THREE.CylinderGeometry(1, 1, 0.54, 40, 24), tp = torsoGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), h = (y + 0.27) / 0.54;
    const wx = p3Lerp(waist, shW, p3Smoothstep(0.15, 0.8, h)) * (1 - p3Smoothstep(0.88, 1.0, h) * 0.28);
    const front = z > 0 ? 1 : 0, dz = (0.105 + (fem ? 0.012 : 0.012) * Math.exp(-(((h - 0.68) / 0.14) ** 2)) * front) * b;
    tp.setXYZ(i, x * wx, y + 0.27, z * dz * (1 - p3Smoothstep(0.9, 1.0, h) * 0.18));
  }
  torsoGeo.computeVertexNormals();
  spine.add(p3Mesh(torsoGeo, jk), p3Mesh(new THREE.SphereGeometry(1, 28, 14), jk, { p: [0, 0.52, -0.005], s: [shW * 0.74, 0.05, 0.09 * b] }));
  if (!fem) {
    // jacket skirt over the hips, the shirt V, lapels, tie, buttons
    pel.add(p3Mesh(new THREE.CylinderGeometry(waist * 1.02, waist * 1.12, 0.2, 40, 1, true), jk, { p: [0, -0.04, 0], s: [1, 1, 0.78] }));
    const vee = new THREE.Shape(); vee.moveTo(-0.055, 0.5); vee.lineTo(0.055, 0.5); vee.lineTo(0, 0.3); vee.lineTo(-0.055, 0.5);
    spine.add(p3Mesh(new THREE.ShapeGeometry(vee), sh, { p: [0, 0, 0.117 * b], r: [-0.08, 0, 0] }));
    if (L.tie !== null) spine.add(p3Mesh(new THREE.BoxGeometry(0.028, 0.2, 0.01), p3Std(L.tie || '#6e1a22', 0.45), { p: [0, 0.39, 0.121 * b], r: [-0.08, 0, 0] }));
    for (const s of [-1, 1]) spine.add(p3Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.012), jk, { p: [s * 0.045, 0.39, 0.118 * b], r: [-0.08, 0, s * 0.32] }));
    for (const y of [0.18, 0.27]) spine.add(p3Mesh(new THREE.SphereGeometry(0.008, 10, 8), mdBlack(), { p: [0, y, 0.113 * b] }));
  } else {
    pel.add(p3Mesh(new THREE.CylinderGeometry(waist * 1.05, 0.27, 0.98, 48, 1, true), jk, { p: [0, -0.47, 0], s: [1, 1, 0.85] }));
  }
  const neck = p3Group(); neck.position.y = 0.52; spine.add(neck);
  neck.add(p3Mesh(new THREE.CylinderGeometry(fem ? 0.042 : 0.055, fem ? 0.05 : 0.064, 0.11, 20), sk, { p: [0, 0.04, 0] }));
  if (!fem) neck.add(p3Mesh(new THREE.CylinderGeometry(0.062, 0.07, 0.05, 24, 1, true), sh, { p: [0, 0.0, 0] }));
  const head = p3Group(); head.position.y = 0.09; neck.add(head);
  head.add(p3Mesh(p3Blob((x, y, z) => { const jaw = y < -0.3 ? 1 - (-y - 0.3) * 0.45 : 1; return [x * 0.09 * jaw, 0.11 + y * 0.12, z * 0.104 + (y < -0.5 && z > 0 ? 0.006 : 0)]; }, undefined, 40, 30), sk));
  head.add(p3Mesh(new THREE.SphereGeometry(1, 16, 12), sk, { p: [0, 0.095, 0.1], r: [0.3, 0, 0], s: [0.014, 0.028, 0.018] }));   // nose
  head.add(p3Mesh(new THREE.SphereGeometry(1, 20, 10), sk, { p: [0, 0.14, 0.078], s: [0.07, 0.016, 0.03] }));   // brow ridge
  for (const s of [-1, 1]) head.add(p3Mesh(new THREE.SphereGeometry(1, 14, 10), sk, { p: [s * 0.09, 0.105, -0.005], s: [0.011, 0.026, 0.018] }));
  head.add(p3Mesh(new THREE.SphereGeometry(0.113, 32, 20, 0, Math.PI * 2, 0, Math.PI * (fem ? 0.62 : 0.5)), hair, { p: [0, 0.13, -0.012], r: [-0.25, 0, 0], s: [1.03, 1.0, 1.06] }));
  if (fem) head.add(p3Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 6, 16), hair, { p: [0, 0.02, -0.07], s: [1.25, 1, 0.6] }));
  const arm = (s: number) => {
    const shG = p3Group(); shG.position.set(s * (shW - 0.02), 0.465, 0); spine.add(shG);
    const am = fem ? sk : jk;
    shG.add(p3Mesh(new THREE.SphereGeometry(0.066 * b, 20, 14), am, { s: [1, 1.1, 1.05] }), mdTaper(0.06 * b, 0.048 * b, 0.29, am));
    const el = p3Group(); el.position.y = -0.29; shG.add(el);
    el.add(p3Mesh(new THREE.SphereGeometry(0.047 * b, 14, 10), am), mdTaper(0.05 * b, 0.042 * b, 0.25, am));
    if (!fem) el.add(p3Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 18), sh, { p: [0, -0.25, 0] }));
    const wr = p3Group(); wr.position.y = -0.26; el.add(wr);
    wr.add(p3Mesh(new THREE.RoundedBoxGeometry(0.03, 0.095, 0.07, 3, 0.012), sk, { p: [0, -0.05, 0.005] }), p3Mesh(new THREE.CapsuleGeometry(0.011, 0.035, 4, 8), sk, { p: [0, -0.03, 0.04], r: [0.5, 0, 0] }));
    return { sh: shG, el, wr, s };
  };
  const arms = [arm(1), arm(-1)];
  const leg = (s: number) => {
    const hp = p3Group(); hp.position.set(s * 0.087 * b, -0.03, 0); pel.add(hp);
    if (!fem) hp.add(mdTaper(0.088 * b, 0.066 * b, 0.45, tr));
    const kn = p3Group(); kn.position.y = -0.45; hp.add(kn);
    if (!fem) kn.add(p3Mesh(new THREE.SphereGeometry(0.066 * b, 14, 10), tr), mdTaper(0.066 * b, 0.056 * b, 0.42, tr));
    else kn.add(mdTaper(0.045, 0.032, 0.42, sk));
    const an = p3Group(); an.position.y = -0.42; kn.add(an);
    an.add(p3Mesh(new THREE.RoundedBoxGeometry(fem ? 0.06 : 0.085, 0.06, fem ? 0.2 : 0.26, 3, 0.025), shoe, { p: [0, -0.028, 0.06] }));
    return { hp, kn, an };
  };
  const legs = [leg(1), leg(-1)];
  const seed = L.seed ?? 1, J = new Array(14).fill(0);
  return Object.assign(root, {
    arms, legs, head, neck, spine, pel, hand: arms[1].wr,
    pose(p: MdPose) {
      const A = MD_POSES[p.pose || 'stand'], B = MD_POSES[p.from || p.pose || 'stand'], k = p3Smooth(p3Clamp(p.k ?? 1));
      for (let i = 0; i < 14; i++) J[i] = p3Lerp(B[i], A[i], k);
      const t = p.t, br = Math.sin(t * 1.5 + seed) * 0.01;
      if (p.phase !== undefined) { const ph = p.phase, sw = Math.sin(ph) * 0.34;
        J[9] += sw; J[11] -= sw; J[10] += Math.max(0, Math.sin(ph - 1.2)) * 0.7; J[12] += Math.max(0, -Math.sin(ph - 1.2)) * 0.7;
        if ((p.pose || 'stand') === 'stand') { J[3] -= sw * 0.6; J[6] += sw * 0.6; J[5] += 0.2; J[8] += 0.2; }
        J[0] += Math.abs(Math.cos(ph)) * 0.02 - 0.015; }
      if (p.sway) { const s = Math.sin(t * 4 + seed) * p.sway; J[1] += s * 0.1; J[3] += s * 0.4; J[6] -= s * 0.4; J[0] -= Math.abs(s) * 0.03; root.rotation.z = s * 0.05; }
      pel.position.y = J[0]; spine.rotation.x = J[1] + br; neck.rotation.x = J[2] - br * 0.5 + (p.nod ?? 0);
      head.rotation.y = (p.look ?? 0) * 0.6 + Math.sin(t * 0.6 + seed * 2) * 0.04;
      for (const a of arms) { const s = a.s, o = s > 0 ? 0 : 3; a.sh.rotation.set(-J[3 + o], 0, s * J[4 + o]); a.el.rotation.set(-J[5 + o], 0, 0); a.wr.rotation.set(-J[13] * 0.5, 0, 0); }
      [[9, 10], [11, 12]].forEach(([h, kk], i) => { const g = legs[i]; g.hp.rotation.x = -J[h]; g.kn.rotation.x = J[kk]; g.an.rotation.x = J[h] - J[kk]; });
    },
  });
};
type MdBody = ReturnType<typeof mdPerson>;
const mdPut = (b: MdBody, p: Vec3, yaw: number, pose: MdPose) => { b.visible = true; b.position.set(...p); b.rotation.set(0, yaw, 0); b.pose(pose); };

// ================= props =================
const mdChampagne = () => { const pts = [[0, 0], [0.032, 0.002], [0.034, 0.006], [0.004, 0.012], [0.004, 0.09], [0.008, 0.1], [0.026, 0.14], [0.03, 0.2], [0.029, 0.205]].map(([x, y]) => new THREE.Vector2(x, y));
  return p3Group(p3Mesh(new THREE.LatheGeometry(pts, 24), mdGlass('#eef6ff', 0.35), { shadow: false }), p3Mesh(new THREE.CylinderGeometry(0.026, 0.012, 0.07, 18), p3Std('#e9c15e', 0.15, 0.2, 0.25), { p: [0, 0.145, 0], shadow: false })); };
// a cash stack: 100 notes with a paper band (0.156 x 0.11 x 0.066 m)
const mdStackMats = () => mdCache('stackm', () => new THREE.MeshStandardMaterial({ map: mdBillTex(), roughness: 0.75 })) as THREE.Material;
const mdStackGeoMats = () => { const top = mdStackMats(), side = mdCache('stacks', () => new THREE.MeshStandardMaterial({ map: mdBillEdge(), roughness: 0.85 })); return [side, side, top, side, side, side] as THREE.Material[]; };
const mdStack = (h = 0.11) => { const g = p3Group(new THREE.Mesh(new THREE.BoxGeometry(0.156, h, 0.066), mdStackGeoMats()), p3Mesh(new THREE.BoxGeometry(0.03, h + 0.003, 0.069), p3Std('#e8d9a6', 0.7), {})); (g.children[0] as THREE.Mesh).castShadow = true; (g.children[0] as THREE.Mesh).position.y = h / 2; (g.children[1] as THREE.Mesh).position.y = h / 2; return g; };
// a sheet that unfolds (k 0 folded in half, 1 open), lying on its back on a table
const mdDoc = (tex: THREE.Texture, w = 0.21, h = 0.297) => {
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide, bumpMap: tex, bumpScale: 0.4 });
  const half = (v0: number, v1: number) => { const g = new THREE.PlaneGeometry(w, h / 2, 1, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) < 0.5 ? v0 : v1); return g; };
  const lo = p3Mesh(half(0, 0.5), mat, { p: [0, -h / 4, 0] }), hinge = p3Group(), hi = p3Mesh(half(0.5, 1), mat, { p: [0, h / 4, 0] }); hinge.add(hi);
  const g = p3Group(lo, hinge); const root = p3Group(g); g.rotation.x = -Math.PI / 2;
  lo.receiveShadow = hi.receiveShadow = true;
  return Object.assign(root, { set(k: number) { hinge.rotation.x = -(1 - p3Smooth(p3Clamp(k))) * Math.PI * 0.98; hinge.position.z = 0.0008; } });
};
// a manila folder: cover opens (k), label on the tab
const mdFolder = (label: string, c = '#d4b06a') => {
  const m = mdCache('folder' + c, () => p3Shader(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide }), 'md-folder', { bump: 0.002, color: `float f = p3N(p3Pos.xz * 400.0); diffuseColor.rgb *= 0.92 + 0.1 * f; p3Ht = f;` }));
  const back = p3Mesh(new THREE.BoxGeometry(0.24, 0.002, 0.31), m, { p: [0.12, 0.001, 0] });
  const tab = p3Mesh(new THREE.BoxGeometry(0.09, 0.002, 0.03), m, { p: [0.17, 0.001, -0.17] });
  const cover = p3Group(p3Mesh(new THREE.BoxGeometry(0.24, 0.002, 0.31), m, { p: [0.12, 0, 0] })); cover.position.y = 0.012;
  const lab = mdPlane(0.15, 0.04, new THREE.MeshStandardMaterial({ map: mdLabelTex(label, '#f2ecd8', '#1c1a16', 1024, 272), roughness: 0.8 }), { p: [0.13, 0.0015, -0.09], r: [-Math.PI / 2, 0, 0] }); cover.add(lab);
  const papers = p3Mesh(new THREE.BoxGeometry(0.21, 0.008, 0.28), p3Std('#ece4cf', 0.9), { p: [0.125, 0.006, 0.005] });
  const g = p3Group(back, tab, papers, cover);
  return Object.assign(g, { set(k: number) { cover.rotation.z = p3Smooth(p3Clamp(k)) * Math.PI * 0.96; } });
};
const mdPhoto = (key: string, seed: number, w = 0.13, h = 0.1, tone = '#3a3f46') => mdPlane(w, h, new THREE.MeshStandardMaterial({ roughness: 0.4, map: mdTex('photo' + key, 512, 400, (c) => {
  c.fillStyle = '#f3efe6'; c.fillRect(0, 0, 512, 400); const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, tone); g.addColorStop(1, '#0d0f12'); c.fillStyle = g; c.fillRect(20, 20, 472, 330);
  const r = mdRng(seed); c.fillStyle = 'rgba(255,220,160,0.25)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(30 + r() * 450, 30 + r() * 140, 6 + r() * 16, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#07080a'; const x = 180 + r() * 150; c.beginPath(); c.arc(x, 170, 52, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x, 360, 130, 130, 0, Math.PI, 0); c.fill();
  if (seed % 3 === 0) { c.beginPath(); c.arc(x - 150, 200, 40, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x - 150, 360, 100, 110, 0, Math.PI, 0); c.fill(); }
}) }));
const mdStamp = () => { const g = p3Group(p3Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.06), p3Std('#2a2a2a', 0.6), { p: [0, 0.0125, 0] }), p3Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.065), mdWood('#6b3d22'), { p: [0, 0.035, 0] }), p3Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.09, 16), mdWood('#6b3d22'), { p: [0, 0.09, 0] }), p3Mesh(new THREE.SphereGeometry(0.028, 18, 14), mdWood('#4a2a17'), { p: [0, 0.145, 0] })); return g; };
const mdMagnifier = () => p3Group(p3Mesh(new THREE.TorusGeometry(0.06, 0.007, 12, 40), mdBrass(), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(0.06, 40), mdGlass('#ffffff', 0.12), { r: [-Math.PI / 2, 0, 0], shadow: false }), p3Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.12, 14), mdWood('#2a170c'), { p: [0.12, 0, 0], r: [0, 0, Math.PI / 2] }));
const mdGavel = () => { const head = p3Group(p3Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.13, 24), mdWood('#5a2f17'), { r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 24), mdBrass(), { p: [0.05, 0, 0], r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 24), mdBrass(), { p: [-0.05, 0, 0], r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.26, 14), mdWood('#5a2f17'), { p: [0, 0, 0.14], r: [Math.PI / 2, 0, 0] }));
  const piv = p3Group(head); head.position.set(0, 0.04, -0.15); const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 32), mdWood('#4a2412'), { p: [0, 0.015, 0] }), piv); piv.position.set(0, 0.03, 0.15);
  return Object.assign(g, { set(k: number) { piv.rotation.x = -k * 0.9; } }); };
const mdNecklace = () => { const g = p3Group(), dm = mdCache('diamond', () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.02, metalness: 0.6, envMapIntensity: 4 }));
  for (let i = 0; i < 34; i++) { const a = (i / 33) * Math.PI * 1.25 - Math.PI * 0.12, R = 0.11; g.add(p3Mesh(new THREE.OctahedronGeometry(0.009 + (i === 16 ? 0.012 : 0), 1), dm, { p: [Math.cos(a) * R, 0.006, Math.sin(a) * R * 1.2] })); }
  return g; };
const mdWatch = () => p3Group(p3Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 32), mdGold(), {}), p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.011, 32), p3Std('#0e2040', 0.15, 0.4), {}), p3Mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 30, Math.PI * 1.3), mdGold(), { p: [0, -0.004, 0], r: [Math.PI / 2, 0, -0.4] }));
// an empty glass box = a shell company
const mdShell = (label: string) => { const g = p3Group(p3Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), mdGlass('#bfe3ff', 0.16), { p: [0, 0.08, 0], shadow: false }), new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.16, 0.16, 0.16)), new THREE.LineBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.8 })));
  (g.children[1] as THREE.Object3D).position.y = 0.08; const s = mdPlane(0.15, 0.04, new THREE.MeshBasicMaterial({ map: mdLabelTex(label, 'none', '#bfe6ff', 1024, 272), transparent: true, depthWrite: false }), { p: [0, 0.2, 0], shadow: false }); g.add(s); return g; };
const mdBallot = () => { const g = p3Group(p3Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), mdGlass('#dfefff', 0.2), { p: [0, 0.25, 0], shadow: false }), new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.5, 0.5, 0.4)), new THREE.LineBasicMaterial({ color: '#c8d8e8' })), p3Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.42), p3Std('#22304a', 0.4), { p: [0, 0.51, 0] }));
  (g.children[1] as THREE.Object3D).position.y = 0.25; return g; };

// ================= the world map =================
// rough continent outlines (lon, lat); equirectangular, x = lon*S, z = -lat*S
const MD_S = 0.1;
const MD_LAND: number[][][] = [
  [[-168, 66], [-162, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-82, 29], [-90, 30], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-88, 16], [-83, 10], [-79, 8], [-81, 8], [-86, 12], [-92, 14], [-105, 20], [-110, 23], [-115, 31], [-117, 33], [-121, 35], [-124, 40], [-124, 46], [-125, 49], [-133, 55], [-140, 59], [-150, 60], [-158, 57], [-165, 60]],
  [[-55, 60], [-44, 60], [-20, 70], [-18, 77], [-30, 83], [-60, 82], [-72, 78], [-58, 70]],
  [[-79, 8], [-72, 12], [-60, 10], [-50, 0], [-35, -6], [-38, -13], [-40, -22], [-48, -28], [-58, -35], [-63, -40], [-66, -46], [-69, -52], [-72, -54], [-75, -48], [-73, -37], [-71, -28], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-77, 4]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [5, 53], [8, 57], [10, 54], [12, 55], [18, 55], [21, 57], [23, 60], [20, 63], [17, 62], [18, 58], [13, 56], [8, 58], [5, 62], [12, 66], [18, 70], [28, 71], [40, 67], [44, 66], [60, 68], [70, 72], [80, 73], [100, 77], [115, 74], [130, 72], [140, 72], [160, 70], [175, 69], [180, 66], [175, 62], [163, 60], [160, 54], [156, 51], [150, 59], [142, 59], [136, 54], [141, 48], [135, 43], [130, 42], [127, 38], [126, 35], [121, 40], [122, 31], [118, 24], [110, 21], [108, 17], [109, 12], [105, 9], [103, 10], [100, 14], [100, 8], [104, 1.3], [101, 3], [98, 8], [98, 16], [94, 17], [91, 22], [86, 20], [80, 15], [78, 8], [73, 17], [72, 21], [67, 25], [57, 26], [56, 23], [59, 22], [52, 17], [45, 13], [43, 15], [39, 22], [35, 28], [33, 31], [35, 36], [27, 37], [26, 40], [23, 38], [22, 40], [19, 41], [16, 38], [12, 44], [13, 46], [8, 44], [3, 43], [-2, 37]],
  [[-17, 21], [-16, 14], [-10, 6], [-4, 5], [5, 5], [9, 4], [10, -1], [12, -6], [14, -12], [12, -18], [15, -27], [18, -34], [22, -34], [28, -33], [33, -26], [35, -20], [40, -15], [40, -10], [39, -4], [43, 0], [51, 11], [44, 11], [43, 12], [38, 18], [35, 24], [33, 31], [30, 31], [20, 32], [10, 37], [0, 36], [-6, 35], [-10, 30], [-13, 28]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [141, -11], [145, -15], [153, -25], [151, -33], [146, -39], [140, -38], [135, -35], [131, -31], [115, -34], [113, -26]],
  [[109, 2], [117, 7], [119, 1], [116, -4], [110, -3]], [[95, 5], [106, -6], [104, -6], [98, 1]], [[105, -6], [114, -8], [106, -7.5]], [[131, -1], [141, -3], [150, -10], [141, -9], [137, -5]],
  [[130, 31], [141, 36], [142, 43], [140, 41], [135, 34]], [[-5, 50], [1, 51], [0, 53], [-3, 58], [-6, 57], [-3, 54]], [[44, -25], [50, -15], [49, -12], [44, -17]], [[-24, 64], [-14, 64], [-15, 66], [-22, 66]], [[120, 18], [125, 13], [126, 7], [122, 7], [120, 14]],
];
const MD_CITY: Record<string, number[]> = { kl: [101.7, 3.1], sg: [103.8, 1.35], ch: [8.5, 47.4], ad: [54.4, 24.5], ny: [-74, 40.7], la: [-118.2, 34], lu: [6.1, 49.6], hk: [114.2, 22.3] };
const mdMapP = (k: string, y = 0.14): Vec3 => [MD_CITY[k][0] * MD_S, y, -MD_CITY[k][1] * MD_S];
const mdRoute = (a: string, b: string, color = '#46e0ff') => {
  const A = mdMapP(a, 0.15), B = mdMapP(b, 0.15), d = Math.hypot(A[0] - B[0], A[2] - B[2]), M: Vec3 = [(A[0] + B[0]) / 2, 0.15 + d * 0.28, (A[2] + B[2]) / 2];
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...A), new THREE.Vector3(...M), new THREE.Vector3(...B));
  const geo = new THREE.TubeGeometry(curve, 80, 0.035, 8), tube = new THREE.Mesh(geo, mdAdd(color, 0.95)), halo = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.11, 8), mdAdd(color, 0.18));
  const pulses = [0, 1, 2].map(() => mdGlow(color, 0.55, 1)), g = p3Group(halo, tube, ...pulses); const N = geo.index!.count, NH = halo.geometry.index!.count;
  return Object.assign(g, { grow(k: number, t: number) { k = p3Clamp(k); g.visible = k > 0.001; geo.setDrawRange(0, Math.floor(N * k / 6) * 6); halo.geometry.setDrawRange(0, Math.floor(NH * k / 6) * 6);
    pulses.forEach((p, i) => { const u = ((t * 0.45 + i / 3) % 1) * k; p.visible = k > 0.05; p.position.copy(curve.getPoint(u)); }); } });
};
const mdBank = () => { const m = mdMarble('#e9e3d6', '#8a8070', 0.3); const g = p3Group(p3Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), m, { p: [0, 0.03, 0] }), p3Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.3), m, { p: [0, 0.34, 0] }));
  for (let i = 0; i < 5; i++) g.add(p3Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.26, 14), m, { p: [-0.18 + i * 0.09, 0.19, 0.12] }));
  const ped = new THREE.Shape(); ped.moveTo(-0.25, 0); ped.lineTo(0.25, 0); ped.lineTo(0, 0.11); ped.lineTo(-0.25, 0); g.add(p3Mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.3, bevelEnabled: false }), m, { p: [0, 0.36, -0.15] }));
  g.add(p3Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.2), m, { p: [0, 0.19, -0.02] })); return g; };

// ================= the city (Kuala Lumpur, generic) =================
const mdWindows = () => mdCache('windows', () => p3Shader(new THREE.MeshStandardMaterial({ color: '#3b4a5c', roughness: 0.18, metalness: 0.6, envMapIntensity: 1.2 }), 'md-windows', { uniforms: { uNight: MD.night }, glow: true, color: `
  float u = p3World.x + p3World.z; vec2 cell = vec2(u * 0.28, p3World.y * 0.3); vec2 f = fract(cell); float win = step(0.18, f.x) * step(f.x, 0.85) * step(0.25, f.y) * step(f.y, 0.85);
  float lit = step(0.45, p3H1(floor(cell) + floor(p3World.y * 0.01))); float frame = 1.0 - win;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.17, 0.19), frame * 0.8);
  p3Glow = vec3(1.0, 0.78, 0.45) * win * lit * uNight * 1.5 + vec3(0.5, 0.7, 1.0) * win * (1.0 - lit) * uNight * 0.05;` }));
const mdTwin = (mat: THREE.Material) => { const g = p3Group(), steel = mdChrome();
  for (const s of [-1, 1]) { const x = s * 36; let y = 0; const tiers = [[24, 180], [21, 90], [18, 60], [14, 40], [10, 30], [6, 20]];
    for (const [r, h] of tiers) { g.add(p3Mesh(new THREE.CylinderGeometry(r * 0.96, r, h, 16), mat, { p: [x, y + h / 2, 0] })); g.add(p3Mesh(new THREE.CylinderGeometry(r + 0.6, r + 0.6, 1.5, 16), steel, { p: [x, y + h, 0] })); y += h; }
    g.add(p3Mesh(new THREE.ConeGeometry(2.2, 70, 12), steel, { p: [x, y + 35, 0] })); g.add(p3Mesh(new THREE.CylinderGeometry(0.7, 1.4, 80, 8), steel, { p: [x, y + 40, 0] })); }
  g.add(p3Mesh(new THREE.BoxGeometry(50, 6, 8), steel, { p: [0, 175, 0] })); return g; };
const mdFlagTex = () => mdTex('flag-my', 1024, 512, (c) => { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; c.fillRect(0, (i * 512) / 14, 1024, 512 / 14 + 1); } c.fillStyle = '#010066'; c.fillRect(0, 0, 512, 512 * 8 / 14);
  c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(190, 146, 100, 0, Math.PI * 2); c.fill(); c.fillStyle = '#010066'; c.beginPath(); c.arc(220, 146, 86, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffcc00'; c.beginPath(); for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14 - Math.PI / 2, R = i % 2 ? 36 : 88; c.lineTo(370 + Math.cos(a) * R, 146 + Math.sin(a) * R); } c.fill(); });
const mdFlag = (w = 12, h = 6) => { const geo = new THREE.PlaneGeometry(w, h, 32, 12); geo.translate(w / 2, 0, 0);
  const m = p3Shader(new THREE.MeshStandardMaterial({ map: mdFlagTex(), roughness: 0.8, side: THREE.DoubleSide }), 'md-flag', { vertex: `float a = p3Pos.x / ${w.toFixed(1)}; transformed.z += sin(p3Pos.x * 0.6 - ${'p3T'} * 5.0) * a * ${(w * 0.08).toFixed(2)} + sin(p3Pos.y * 0.7 + p3T * 3.0) * a * 0.3;`, uniforms: { p3T: P3_T } });
  return p3Mesh(geo, m, {}); };
const mdCrane = () => { const y = p3Std('#e6b422', 0.5, 0.3); const g = p3Group(p3Mesh(new THREE.BoxGeometry(3, 120, 3), y, { p: [0, 60, 0] }), p3Mesh(new THREE.BoxGeometry(70, 2.4, 2.4), y, { p: [20, 121, 0] }), p3Mesh(new THREE.BoxGeometry(6, 5, 4), p3Std('#cfcfcf', 0.5), { p: [0, 124, 0] }), p3Mesh(new THREE.BoxGeometry(8, 6, 5), p3Std('#666', 0.6), { p: [-12, 119, 0] }));
  const hook = p3Group(p3Mesh(new THREE.CylinderGeometry(0.15, 0.15, 40, 6), p3Std('#222', 0.5), { p: [0, -20, 0] }), p3Mesh(new THREE.BoxGeometry(3, 2, 3), p3Std('#333', 0.5), { p: [0, -41, 0] })); hook.position.set(40, 120, 0); g.add(hook); return g; };

// ================= stage and sets =================
const mdView = (name: string, bg: string, fogC: string, near: number, far: number, envI: number) => {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(bg); sc.environment = MD.st.scene.environment; (sc as any).environmentIntensity = envI; sc.fog = new THREE.Fog(fogC, near, far); MD.v[name] = sc; return sc;
};
const mdShadowLight = (sc: THREE.Scene, color: string, I: number, pos: Vec3, at: Vec3, R: number, far = 60, size = 1024) => {
  const l = new THREE.DirectionalLight(color, I); l.position.set(...pos); l.target.position.set(...at); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.01;
  Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.1, far }); sc.add(l, l.target); return l;
};
const mdSpot = (sc: THREE.Scene, color: string, I: number, pos: Vec3, at: Vec3, angle = 0.5, pen = 0.5, shadow = true, dist = 0) => {
  const l = new THREE.SpotLight(color, I, dist, angle, pen, 1.6); l.position.set(...pos); l.target.position.set(...at); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0003; } sc.add(l, l.target); return l;
};
const mdShaftTex = () => mdTex('shaft', 64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); const h = c.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = h; c.fillRect(0, 0, 64, 512); });
const mdDustSwarm = (n = 260, c = '#ffe2b0') => p3Swarm(n, new THREE.SphereGeometry(0.004, 5, 4), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
const mdDust = (sw: any, t: number, c: Vec3, R: Vec3, n = 260, size = 1) => {
  const r = p3Rnd(77); sw.visible = true;
  for (let i = 0; i < Math.min(n, sw.count); i++) { const x = c[0] + (r() - 0.5) * R[0] + Math.sin(t * 0.3 + i) * R[0] * 0.04, z = c[2] + (r() - 0.5) * R[2] + Math.cos(t * 0.27 + i * 1.3) * R[2] * 0.04;
    const y = c[1] + (((r() * R[1] + t * (0.02 + r() * 0.03) * R[1]) % R[1]) - R[1] / 2); sw.put(i, x, y, z, (0.6 + r() * 1.4) * size); }
  sw.done();
};
// falling / flying banknotes: a swarm of thin quads
const mdBillsSwarm = (n: number) => p3Swarm(n, new THREE.PlaneGeometry(0.156, 0.066), mdCache('billq', () => new THREE.MeshStandardMaterial({ map: mdBillTex(), roughness: 0.7, side: THREE.DoubleSide })), true);
const mdRain = (sw: any, t: number, c: Vec3, R: Vec3, n: number, speed = 0.5, k = 1) => {
  const r = p3Rnd(31); sw.visible = true; const cnt = Math.min(n, sw.count);
  for (let i = 0; i < sw.count; i++) { if (i >= cnt * k) { sw.hide(i); continue; } const life = R[1] / speed, ph = ((t + r() * life) % life) / life;
    const x = c[0] + (r() - 0.5) * R[0] + Math.sin(t * 1.7 + i) * 0.08, z = c[2] + (r() - 0.5) * R[2] + Math.cos(t * 1.3 + i) * 0.08, y = c[1] + R[1] / 2 - ph * R[1];
    sw.put(i, x, y, z, 1, 1, 1, t * (1 + r() * 2) + i, t * (0.7 + r()) + i * 2, Math.sin(t * 2 + i) * 0.6); }
  sw.done();
};

const mdInit = (w: World) => {
  MD.r = w.renderer; MD.night = { value: 1 }; MD.v = {};
  const st = MD.st = p3Stage(w, { far: 9000, finish: { vignette: 0.62, sat: 1.15, curve: 0.42, grain: 0.012 } });
  st.scene.traverse(() => {});

  // ---------------- DESK: the investigator's office ----------------
  const desk = mdView('desk', '#06080a', '#06080a', 4, 14, 0.18); st.view = desk;
  desk.add(new THREE.HemisphereLight('#7f97b5', '#1a120b', 0.18));
  MD.lamp = mdSpot(desk, '#ffc98a', 12, [0.35, 1.45, -0.25], [0, 0.78, 0.1], 0.95, 0.75, true, 6);
  MD.win = mdShadowLight(desk, '#a9c2ff', 1.6, [-3, 3.2, 1.2], [0, 0.8, 0], 3, 12);
  // floor, walls, wainscot
  desk.add(p3Mesh(new THREE.PlaneGeometry(14, 14), mdPlanks(), { r: [-Math.PI / 2, 0, 0], shadow: false }));
  const wallM = p3Shader(new THREE.MeshStandardMaterial({ color: '#2b3430', roughness: 0.9 }), 'md-wall', { bump: 0.01, color: `float n = p3F(p3World.xy * 3.0 + p3World.z); diffuseColor.rgb *= 0.8 + 0.25 * n; p3Ht = p3N(p3World.xy * 60.0);` });
  desk.add(p3Mesh(new THREE.PlaneGeometry(10, 4), wallM, { p: [0, 2, -1.6] }), p3Mesh(new THREE.BoxGeometry(10, 1, 0.04), mdWood('#3a2216'), { p: [0, 0.5, -1.58] }));
  desk.add(p3Mesh(new THREE.PlaneGeometry(6, 4), wallM, { p: [-2.6, 2, 0.5], r: [0, Math.PI / 2, 0] }));
  // window blinds between the moonlight and the desk (striped shadows)
  for (let i = 0; i < 14; i++) desk.add(p3Mesh(new THREE.BoxGeometry(0.02, 0.05, 1.6), p3Std('#cfc9bb', 0.6), { p: [-2.5, 1.1 + i * 0.1, 0.4], r: [0, 0, 0.6] }));
  // the desk: walnut top, drawers, green leather pad, brass banker's lamp
  const D = MD.D = [0, 0.78, 0] as Vec3;
  desk.add(p3Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.15), mdWood('#5b3420'), { p: [0, 0.75, 0] }));
  for (const s of [-1, 1]) desk.add(p3Mesh(new THREE.BoxGeometry(0.55, 0.72, 1.05), mdWood('#4a2a19'), { p: [s * 0.8, 0.36, 0] }));
  desk.add(p3Mesh(new THREE.BoxGeometry(1.1, 0.002, 0.6), mdLeather('#1f3a2b'), { p: [0, 0.781, 0.18] }));
  const lamp = p3Group(p3Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 32), mdBrass(), {}), p3Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.38, 12), mdBrass(), { p: [0, 0.19, 0] }), p3Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 12), mdBrass(), { p: [0, 0.38, 0.06], r: [Math.PI / 2, 0, 0] }),
    p3Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 32, 1, true, 0, Math.PI), p3Std('#1d6b3d', 0.15, 0.1), { p: [0, 0.4, 0.13], r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.PlaneGeometry(0.3, 0.2), mdEmit('#ffd9a0', 1.4), { p: [0, 0.37, 0.13], r: [Math.PI / 2, 0, 0], shadow: false }));
  lamp.position.set(0.55, 0.78, -0.35); lamp.rotation.y = 0.3; desk.add(lamp);
  // a chair seen at the edge, a pen, a coffee cup
  desk.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 24), p3Std('#efeae0', 0.3), { p: [-0.75, 0.83, -0.3] }));
  desk.add(p3Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 8), p3Std('#111', 0.2, 0.6), { p: [0.3, 0.786, 0.32], r: [Math.PI / 2, 0, 0.4] }));
  // the cork board on the wall with photos, name cards, red string to the center
  const cork = p3Shader(new THREE.MeshStandardMaterial({ color: '#a37a4c', roughness: 0.95 }), 'md-cork', { bump: 0.02, color: `vec3 v = p3V(p3World.xy * 140.0); diffuseColor.rgb *= 0.75 + 0.35 * v.x; p3Ht = v.x;` });
  const board = MD.board = p3Group(p3Mesh(new THREE.BoxGeometry(2.0, 1.15, 0.03), cork, {}), p3Mesh(new THREE.BoxGeometry(2.06, 1.21, 0.02), mdWood('#2e1b10'), { p: [0, 0, -0.012] }));
  board.position.set(0, 1.72, -1.55); desk.add(board);
  const pins: Vec3[] = [[-0.75, 0.32, 0], [-0.25, 0.38, 0], [0.3, 0.36, 0], [0.78, 0.28, 0], [-0.8, -0.25, 0], [-0.3, -0.33, 0], [0.32, -0.3, 0], [0.8, -0.24, 0]];
  const cardsTxt = ['POLÍTICA', 'BANCOS', 'EMPRESAS', 'HOLLYWOOD', 'CUENTAS', 'YATE', 'FONDO 1MDB', 'BONOS'];
  MD.boardPhotos = pins.map((p, i) => { const ph = mdPhoto('b' + i, i + 3, 0.22, 0.17, ['#3a3f46', '#4a3b2d', '#2e3d4a', '#45302c'][i % 4]); ph.position.set(p[0], p[1] + 0.03, 0.018); ph.rotation.z = (i % 3 - 1) * 0.06; board.add(ph);
    const card = mdPlane(0.2, 0.05, new THREE.MeshStandardMaterial({ map: mdLabelTex(cardsTxt[i], '#f1ead5', '#1b1915', 1024, 256), roughness: 0.8 }), { p: [p[0], p[1] - 0.1, 0.02] }); board.add(card);
    board.add(p3Mesh(new THREE.SphereGeometry(0.012, 12, 10), p3Std('#c21d24', 0.3), { p: [p[0], p[1] + 0.1, 0.03] })); return ph; });
  MD.center = p3Group(mdPhoto('center', 9, 0.3, 0.24, '#5a4630'), mdPlane(0.3, 0.06, new THREE.MeshStandardMaterial({ map: mdLabelTex('JHO LOW', '#f1ead5', '#1b1915', 1024, 205), roughness: 0.8 }), { p: [0, -0.17, 0.002] })); MD.center.position.set(0, 0.02, 0.022); board.add(MD.center);
  MD.ring = p3Mesh(new THREE.TorusGeometry(0.2, 0.008, 8, 48), mdEmit('#e0262c', 1), { p: [0, 0.03, 0.03], s: [1, 0.85, 1], shadow: false }); board.add(MD.ring);
  MD.strings = pins.map((p) => { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(p[0], p[1] + 0.1, 0.03), new THREE.Vector3(p[0] * 0.5, p[1] * 0.5 + 0.02, 0.045), new THREE.Vector3(0, 0.12, 0.035)]);
    const g = new THREE.TubeGeometry(curve, 30, 0.0035, 6), m = new THREE.Mesh(g, p3Std('#c41e24', 0.5)); board.add(m); return Object.assign(m, { n: g.index!.count }); });
  // the documents and props on the desk (positioned per shot)
  MD.docs = [mdDoc(mdDocTex('b1', 'bank', 'TRANSFERENCIAS', 11)), mdDoc(mdDocTex('b2', 'bank', 'CUENTAS', 12)), mdDoc(mdDocTex('c1', 'case', 'CONFIDENCIAL', 13)), mdDoc(mdDocTex('c2', 'case', 'INVESTIGACIÓN', 14)), mdDoc(mdDocTex('r1', 'report', 'INFORME', 15))];
  MD.docs.forEach((d: any) => desk.add(d));
  MD.ngDoc = mdDoc(mdDocTex('ng', 'case', 'ROGER NG', 21)); MD.tlDoc = mdDoc(mdDocTex('tl', 'case', 'TIM LEISSNER', 22)); desk.add(MD.ngDoc, MD.tlDoc);
  MD.folders = [mdFolder('CASO 1MDB'), mdFolder('EE. UU.'), mdFolder('SRC INTERNATIONAL', '#c9a05c'), mdFolder('BANCOS', '#cfa864')]; MD.folders.forEach((f: any) => desk.add(f));
  MD.news = p3Mesh(new THREE.PlaneGeometry(0.42, 0.575), new THREE.MeshStandardMaterial({ map: mdNewsTex(), roughness: 0.92, side: THREE.DoubleSide }), { r: [-Math.PI / 2, 0, 0] }); desk.add(MD.news);
  MD.stacks = Array.from({ length: 24 }, () => { const s = mdStack(); desk.add(s); return s; });
  MD.coins = p3Swarm(90, new THREE.CylinderGeometry(0.013, 0.013, 0.0025, 24), mdGold(), true); desk.add(MD.coins);
  MD.mag = mdMagnifier(); desk.add(MD.mag); MD.stamp = mdStamp(); desk.add(MD.stamp);
  MD.marks = ['INCAUTADO', 'VENDIDO', 'CONDENADO', 'CULPABLE', 'CONFIDENCIAL'].reduce((o: any, k) => { const m = mdPlane(0.2, 0.078, new THREE.MeshBasicMaterial({ map: mdStampTex(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), { r: [-Math.PI / 2, 0, 0], shadow: false }); desk.add(m); o[k] = m; return o; }, {});
  MD.yphoto = mdPlane(0.24, 0.17, new THREE.MeshStandardMaterial({ roughness: 0.4, map: mdTex('yphoto', 640, 450, (c) => { c.fillStyle = '#f3efe6'; c.fillRect(0, 0, 640, 450); const g = c.createLinearGradient(0, 20, 0, 400); g.addColorStop(0, '#f0a35e'); g.addColorStop(0.55, '#e7c08f'); g.addColorStop(0.56, '#1d4660'); g.addColorStop(1, '#0d2333'); c.fillStyle = g; c.fillRect(20, 20, 600, 380);
    c.fillStyle = '#f4f4f2'; c.beginPath(); c.moveTo(110, 250); c.lineTo(520, 250); c.lineTo(560, 228); c.lineTo(500, 290); c.lineTo(140, 290); c.fill(); c.fillRect(200, 205, 260, 45); c.fillRect(250, 175, 160, 30); c.fillStyle = '#20252b'; c.fillRect(205, 218, 250, 10); c.fillRect(255, 185, 150, 8); c.fillRect(150, 258, 340, 8); }) }), { r: [-Math.PI / 2, 0, 0] }); desk.add(MD.yphoto);
  MD.shells = ['EMPRESA A', 'EMPRESA B', 'EMPRESA C'].map((k) => { const s = mdShell(k); desk.add(s); return s; });
  MD.neck = mdNecklace(); MD.watch = mdWatch(); desk.add(MD.neck, MD.watch);
  MD.bills = mdBillsSwarm(260); desk.add(MD.bills);
  MD.dust = mdDustSwarm(260); desk.add(MD.dust);
  MD.lampShaft = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.7, 32, 1, true), mdAdd('#ffcf8a', 0.06, mdShaftTex())); MD.lampShaft.position.set(0.55, 0.95, -0.2); desk.add(MD.lampShaft);

  // ---------------- VAULT: pallets of cash (the 4,500 million) ----------------
  const vault = mdView('vault', '#050505', '#050505', 6, 40, 0.15);
  vault.add(new THREE.HemisphereLight('#c9d6e6', '#140d06', 0.25));
  mdSpot(vault, '#ffd9a0', 220, [0, 9, 4], [0, 0, -2], 0.75, 0.6, true, 30); mdSpot(vault, '#9fc1ff', 60, [-7, 6, -8], [0, 0, -4], 0.6, 0.6, false, 30);
  vault.add(p3Mesh(new THREE.PlaneGeometry(60, 60), p3Shader(new THREE.MeshStandardMaterial({ color: '#4b4a47', roughness: 0.35 }), 'md-concrete', { bump: 0.01, color: `float n = p3F(p3World.xz * 0.8); float s = p3N(p3World.xz * 30.0); diffuseColor.rgb *= 0.7 + 0.3 * n + 0.08 * s; p3Ht = s;` }), { r: [-Math.PI / 2, 0, 0], shadow: false }));
  const stackGeo = new THREE.BoxGeometry(0.156 * 6, 0.11 * 8, 0.066 * 12);   // one bundle block = 6x8x12 stacks
  MD.cash = p3Swarm(400, stackGeo, mdCache('cashblock', () => p3Shader(new THREE.MeshStandardMaterial({ map: mdTex('cashblk', 512, 512, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { c.drawImage((mdBillTex() as any).image, x * 85, y * 64, 85, 64); c.fillStyle = 'rgba(232,217,166,0.9)'; c.fillRect(x * 85 + 36, y * 64, 12, 64); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x * 85, y * 64, 85, 2); c.fillRect(x * 85, y * 64, 2, 64); } }), roughness: 0.7 }), 'md-cash', { color: `diffuseColor.rgb *= 0.9 + 0.1 * p3N(p3World.xz * 20.0);` })), true);
  vault.add(MD.cash);
  for (let i = 0; i < 6; i++) vault.add(p3Mesh(new THREE.BoxGeometry(0.4, 8, 0.4), p3Std('#2a2a2a', 0.5, 0.6), { p: [-9 + i * 3.6, 4, -14] }));
  vault.add(p3Mesh(new THREE.PlaneGeometry(40, 10), p3Std('#1c1c1c', 0.8), { p: [0, 5, -15] }));
  MD.vdust = mdDustSwarm(220, '#fff0cc'); vault.add(MD.vdust);
  MD.digits = mdSign('$4.500.000.000', 6, 1.1, 'none', '#ffd23a'); MD.digits.position.set(0, 2.6, -6); vault.add(MD.digits);

  // ---------------- MAP: the world as a table ----------------
  const map = mdView('map', '#03060a', '#03060a', 10, 60, 0.15);
  map.add(new THREE.HemisphereLight('#6f9ad6', '#05070a', 0.25));
  MD.mapKey = mdShadowLight(map, '#ffd6a0', 1.4, [4, 14, 8], [4, 0, -2], 22, 40, 2048);
  const ocean = p3Shader(new THREE.MeshStandardMaterial({ color: '#0a1a2c', roughness: 0.25, metalness: 0.3 }), 'md-ocean-map', { glow: true, color: `
    vec2 ll = vec2(p3World.x, -p3World.z) / ${MD_S.toFixed(2)}; vec2 gl = abs(fract(ll / 10.0 + 0.5) - 0.5) * 10.0; float grid = (1.0 - smoothstep(0.0, 0.15, gl.x)) + (1.0 - smoothstep(0.0, 0.15, gl.y));
    float n = p3F(p3World.xz * 1.2); diffuseColor.rgb *= 0.8 + 0.4 * n; p3Glow = vec3(0.1, 0.4, 0.6) * grid * 0.35;` });
  map.add(p3Mesh(new THREE.BoxGeometry(37.5, 0.2, 15.5), ocean, { p: [0, -0.1, -1.0], shadow: false }));
  map.add(p3Mesh(new THREE.BoxGeometry(38.5, 0.6, 16.5), mdWood('#3a2214'), { p: [0, -0.42, -1.0] }));
  const land = p3Shader(new THREE.MeshStandardMaterial({ color: '#8f7448', roughness: 0.5, metalness: 0.55, envMapIntensity: 1.0 }), 'md-land', { bump: 0.02, color: `
    float n = p3F(p3World.xz * 2.5); float c = fract(n * 6.0); float line = smoothstep(0.0, 0.08, c) * smoothstep(1.0, 0.92, c);
    diffuseColor.rgb *= 0.75 + 0.35 * n; diffuseColor.rgb *= 0.85 + 0.15 * line; p3Ht = n + (1.0 - line) * 0.3;` });
  for (const poly of MD_LAND) { const sh = new THREE.Shape(poly.map(([lo, la]) => new THREE.Vector2(lo * MD_S, la * MD_S)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); map.add(p3Mesh(g, land, {})); }
  MD.pins = {} as any;
  for (const k of Object.keys(MD_CITY)) { const p = mdMapP(k, 0.14), g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 12), mdEmit(k === 'kl' ? '#ffd23a' : '#7fe6ff', 1.2), { p: [0, 0.15, 0] }), mdGlow(k === 'kl' ? '#ffcf4a' : '#5fdcff', 0.9, 0.9)); (g.children[1] as THREE.Object3D).position.y = 0.32;
    const ring = p3Mesh(new THREE.RingGeometry(0.12, 0.16, 40), mdAdd(k === 'kl' ? '#ffd23a' : '#5fdcff', 0.8), { r: [-Math.PI / 2, 0, 0], shadow: false }); g.add(ring); g.position.set(...p); map.add(g); MD.pins[k] = Object.assign(g, { ring }); }
  MD.klLabel = mdSign('KUALA LUMPUR', 1.6, 0.25, 'none', '#ffe08a'); MD.klLabel.position.set(MD_CITY.kl[0] * MD_S, 0.75, -MD_CITY.kl[1] * MD_S); map.add(MD.klLabel);
  MD.routes = [['kl', 'sg'], ['kl', 'ch'], ['kl', 'ad'], ['kl', 'hk'], ['sg', 'ch'], ['ch', 'lu'], ['ad', 'ny'], ['ch', 'ny'], ['ny', 'la'], ['sg', 'la']].map(([a, b], i) => { const r = mdRoute(a, b, i % 3 === 2 ? '#ffc94a' : '#46e0ff'); map.add(r); return r; });
  MD.mbanks = ['sg', 'ch', 'ad', 'ny', 'lu', 'hk'].map((k) => { const b = mdBank(); const p = mdMapP(k, 0.13); b.position.set(p[0] + 0.45, p[1], p[2] + 0.3); map.add(b); return b; });
  MD.mshells = ['sg', 'ch', 'ad', 'ny', 'la'].map((k, i) => { const s = mdShell(['SOCIEDAD', 'CUENTA', 'EMPRESA', 'FONDO', 'CUENTA'][i]); s.scale.setScalar(2.4); const p = mdMapP(k, 0.13); s.position.set(p[0] - 0.5, p[1], p[2] + 0.35); map.add(s); return s; });
  MD.mapBills = mdBillsSwarm(160); map.add(MD.mapBills);
  MD.mdust = mdDustSwarm(200, '#bfe9ff'); map.add(MD.mdust);

  // ---------------- CITY: Kuala Lumpur at dusk ----------------
  const city = mdView('city', '#1b2238', '#2a2c40', 300, 2600, 0.35);
  MD.cityHemi = new THREE.HemisphereLight('#ffb27a', '#141826', 0.6); city.add(MD.cityHemi);
  MD.citySun = mdShadowLight(city, '#ffb070', 2.2, [-300, 160, -400], [0, 0, 0], 300, 1200, 2048);
  MD.skyU = { uNight: MD.night };
  city.add(new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 24), p3Shader(new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }), 'md-sky', { uniforms: MD.skyU, color: `
    vec3 d = normalize(p3World - cameraPosition); float h = d.y; vec3 sunD = normalize(vec3(-0.6, 0.08, -0.8)); float s = max(dot(d, sunD), 0.0);
    vec3 dusk = mix(vec3(1.0, 0.55, 0.3), vec3(0.16, 0.22, 0.45), pow(smoothstep(-0.02, 0.5, h), 0.6)); dusk += vec3(1.0, 0.5, 0.2) * pow(s, 8.0) * 0.8;
    vec3 night = mix(vec3(0.12, 0.13, 0.22), vec3(0.02, 0.03, 0.08), smoothstep(0.0, 0.5, h)); float star = step(0.9985, p3H1(floor(d.xz / (h + 0.3) * 400.0))) * smoothstep(0.1, 0.3, h);
    diffuseColor.rgb = mix(dusk, night + star, uNight * 0.8);` })));
  city.add(p3Mesh(new THREE.PlaneGeometry(9000, 9000), p3Std('#151820', 0.9), { r: [-Math.PI / 2, 0, 0], shadow: false }));
  const wmat = mdWindows();
  MD.blds = p3Swarm(260, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), wmat, true); city.add(MD.blds);
  { const r = p3Rnd(9); for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, R = 270 + r() * 1300, x = Math.cos(a) * R, z = Math.sin(a) * R - 200, near = R < 520;
      const h = (near ? 40 + r() * 140 : 20 + r() * 110) * (1 + (r() < 0.12 ? 1.2 : 0)), wd = 20 + r() * 30;
      MD.blds.put(i, x, 0, z, wd, h, wd * (0.7 + r() * 0.6), 0, r() * 3, 0); } MD.blds.done(); }
  MD.twin = mdTwin(wmat); MD.twin.position.set(-260, 0, -900); city.add(MD.twin);
  // government building with dome, flag
  const gov = p3Group(), gm = mdMarble('#e8e0cc', '#9b9078', 0.5);
  gov.add(p3Mesh(new THREE.BoxGeometry(160, 40, 70), gm, { p: [0, 20, 0] }), p3Mesh(new THREE.BoxGeometry(60, 18, 50), gm, { p: [0, 49, 0] }), p3Mesh(new THREE.CylinderGeometry(22, 24, 14, 40), gm, { p: [0, 65, 0] }), p3Mesh(new THREE.SphereGeometry(22, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), p3Std('#3d7a68', 0.3, 0.6), { p: [0, 72, 0] }));
  for (let i = 0; i < 12; i++) gov.add(p3Mesh(new THREE.CylinderGeometry(2, 2.3, 34, 16), gm, { p: [-66 + i * 12, 17, 37] }));
  gov.add(p3Mesh(new THREE.BoxGeometry(170, 3, 82), gm, { p: [0, 1.5, 4] }));
  const pole = p3Mesh(new THREE.CylinderGeometry(0.6, 0.8, 60, 12), mdChrome(), { p: [0, 30, 70] }); MD.flag = mdFlag(24, 12); MD.flag.position.set(0, 53, 70); gov.add(pole, MD.flag);
  gov.position.set(120, 0, -160); gov.rotation.y = -0.5; city.add(gov); MD.gov = gov;
  // the fund tower: dark glass, the "1MDB" letters on top
  MD.fund = p3Group(p3Mesh(new THREE.BoxGeometry(50, 240, 50), wmat, { p: [0, 120, 0] }), p3Mesh(new THREE.BoxGeometry(40, 30, 40), wmat, { p: [0, 255, 0] }));
  MD.fundSign = mdSign('1MDB', 44, 13, 'none', '#ffd86a'); MD.fundSign.position.set(0, 255, 21); MD.fund.add(MD.fundSign);
  MD.fundGlow = mdGlow('#ffcf6a', 120, 0.5); MD.fundGlow.position.set(0, 255, 26); MD.fund.add(MD.fundGlow);
  MD.fund.position.set(-60, 0, -60); MD.fund.rotation.y = Math.atan2(60, -140); city.add(MD.fund);
  MD.cranes = [mdCrane(), mdCrane(), mdCrane()]; MD.cranes.forEach((c: THREE.Object3D, i: number) => { c.position.set(20 + i * 90, 0, -380 - i * 50); c.rotation.y = i * 1.3; city.add(c); });
  MD.newB = p3Swarm(8, new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), wmat, true); city.add(MD.newB);
  // the bank tower (bonds): night, a dark glass tower with paper certificates flying
  MD.bonds = p3Swarm(120, new THREE.PlaneGeometry(4.2, 3), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, map: mdTex('bond', 512, 366, (c) => { mdPaperBase(c, 512, 366, 41, '#efe6cc'); c.strokeStyle = '#3e5b47'; c.lineWidth = 10; c.strokeRect(14, 14, 484, 338); c.lineWidth = 2; c.strokeRect(30, 30, 452, 306); c.fillStyle = '#2f4a3a'; c.font = '900 64px Georgia, serif'; c.textAlign = 'center'; c.fillText('BONO', 256, 120); c.font = '700 26px Georgia, serif'; c.fillText('CERTIFICADO DE DEUDA', 256, 170); mdLines(c, 70, 220, 372, 3, 30, 42, 0); c.beginPath(); c.arc(420, 300, 28, 0, Math.PI * 2); c.fillStyle = '#b8862e'; c.fill(); }) }), true); city.add(MD.bonds);
  MD.cityDust = mdDustSwarm(1, '#fff'); city.add(MD.cityDust);

  // ---------------- LUX: the party penthouse ----------------
  const lux = mdView('lux', '#0a0605', '#140a06', 6, 30, 0.5);
  lux.add(new THREE.HemisphereLight('#ffd9a8', '#2a1608', 0.35));
  MD.luxKey = mdSpot(lux, '#ffd29a', 90, [2, 6, 5], [0, 1, -1], 0.8, 0.7, true, 25); mdSpot(lux, '#ff9a5a', 40, [-5, 4, -3], [0, 1, -2], 0.7, 0.8, false, 20);
  for (const [x, z] of [[-3, -3], [3, -3], [0, 1]]) { const p = new THREE.PointLight('#ffc27a', 6, 9, 1.8); p.position.set(x, 2.8, z); lux.add(p); }
  lux.add(p3Mesh(new THREE.PlaneGeometry(30, 30), mdMarble('#1d1814', '#4a3a2a', 0.1), { r: [-Math.PI / 2, 0, 0], shadow: false }));
  const nightTex = mdTex('nightcity', 2048, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#070b1a'); g.addColorStop(0.6, '#1b2140'); g.addColorStop(1, '#2a1c22'); c.fillStyle = g; c.fillRect(0, 0, 2048, 1024); const r = mdRng(4);
    for (let i = 0; i < 70; i++) { const x = r() * 2048, w = 40 + r() * 110, h = 200 + r() * 600; c.fillStyle = '#0b0e18'; c.fillRect(x, 1024 - h, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = r() < 0.5 ? 'rgba(255,200,120,0.9)' : 'rgba(255,240,210,0.7)'; c.fillRect(x + 4 + r() * (w - 10), 1024 - h + 6 + r() * (h - 10), 4, 6); } }
    c.fillStyle = '#0b0e18'; for (const x of [1300, 1420]) { c.fillRect(x, 120, 70, 904); c.fillRect(x + 25, 40, 20, 90); } });
  lux.add(p3Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshBasicMaterial({ map: nightTex, fog: false }), { p: [0, 4.5, -7], shadow: false }));
  for (let i = 0; i < 7; i++) lux.add(p3Mesh(new THREE.BoxGeometry(0.12, 9, 0.2), mdGold(), { p: [-12 + i * 4, 4.5, -6.9] }));
  for (const x of [-4.5, 4.5]) for (const z of [-4, 0]) lux.add(p3Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5, 32), mdMarble('#efe7da', '#b89a62', 0.2), { p: [x, 2.5, z] }), p3Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.15, 32), mdGold(), { p: [x, 4.95, z] }), p3Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.15, 32), mdGold(), { p: [x, 0.08, z] }));
  lux.add(p3Mesh(new THREE.PlaneGeometry(30, 14), p3Std('#120b08', 0.7), { p: [0, 5.2, -2], r: [Math.PI / 2, 0, 0], shadow: false }));
  // chandelier
  const chand = MD.chand = p3Group(); const crystal = mdCache('crystal', () => new THREE.MeshStandardMaterial({ color: '#fff7ea', roughness: 0.02, metalness: 0.4, envMapIntensity: 3, emissive: '#ffd9a0', emissiveIntensity: 0.25 }));
  for (const [R, y, n] of [[0.9, 0, 26], [0.65, -0.25, 20], [0.4, -0.5, 14], [0.2, -0.75, 8]]) { chand.add(p3Mesh(new THREE.TorusGeometry(R, 0.015, 8, 60), mdGold(), { p: [0, y, 0], r: [Math.PI / 2, 0, 0] })); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; chand.add(p3Mesh(new THREE.OctahedronGeometry(0.035, 0), crystal, { p: [Math.cos(a) * R, y - 0.08, Math.sin(a) * R], s: [1, 1.8, 1], shadow: false })); } }
  chand.add(mdGlow('#ffd7a0', 3.5, 0.6)); chand.position.set(0, 4.3, -1.5); lux.add(chand);
  // the champagne tower on a table
  const table = p3Group(p3Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 48), mdMarble('#f2ece2', '#b0956a', 0.15), { p: [0, 0.95, 0] }), p3Mesh(new THREE.CylinderGeometry(0.08, 0.2, 0.92, 24), mdGold(), { p: [0, 0.46, 0] }));
  let lvl = 0; for (const n of [4, 3, 2, 1]) { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const gl = mdChampagne(); gl.position.set((i - (n - 1) / 2) * 0.07, 0.975 + lvl * 0.205, (j - (n - 1) / 2) * 0.07); table.add(gl); } lvl++; }
  table.position.set(1.6, 0, -2.2); lux.add(table); MD.table = table;
  // the jewels on black velvet
  MD.velvet = p3Group(p3Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.36), p3Std('#0b0b0d', 0.95), { p: [0, 0.03, 0] }), p3Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.03), p3Std('#0b0b0d', 0.95), { p: [0, 0.2, -0.18], r: [-0.25, 0, 0] }));
  MD.lneck = mdNecklace(); MD.lneck.position.set(0, 0.065, 0.02); MD.lwatch = mdWatch(); MD.lwatch.position.set(0.17, 0.075, 0.1); MD.velvet.add(MD.lneck, MD.lwatch);
  MD.velvet.add(p3Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), mdGold(), { p: [-0.18, 0.09, 0.1] }));
  MD.velvet.position.set(-1.2, 0.95, 0.6); lux.add(MD.velvet); lux.add(p3Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.7), mdMarble('#1d1714', '#b8965e', 0.12), { p: [-1.2, 0.475, 0.6] }));
  // guests
  const suits = ['#1b1d22', '#1c2438', '#2a2a2e', '#0f1012', '#25201c'], skins = ['#8a6450', '#6d4a3a', '#a57d62', '#5d3f30', '#94705a'];
  MD.guests = Array.from({ length: 9 }, (_, i) => { const dress = i % 3 === 1; const p = mdPerson({ skin: skins[i % 5], suit: dress ? ['#b8862c', '#8f1d2a', '#d4c3a0'][i % 3] : suits[i % 5], dress, tie: i % 2 ? null : '#3a1a1a', seed: i * 5 + 2, build: dress ? 1 : 0.98 + (i % 3) * 0.03 });
    const gl = mdChampagne(); gl.position.set(0, -0.08, 0.04); gl.rotation.x = 0.2; p.hand.add(gl); lux.add(p); return p; });
  MD.low = mdPerson({ skin: '#8f6a54', suit: '#0c0c0e', shirt: '#f4f4f4', tie: null, seed: 1, build: 1.08 }); lux.add(MD.low);
  MD.bokeh = Array.from({ length: 18 }, (_, i) => { const b = mdGlow(['#ffcf8a', '#ffd9b0', '#ff9a5a'][i % 3], 0.6, 0.35); lux.add(b); return b; });
  MD.confetti = p3Swarm(240, new THREE.PlaneGeometry(0.02, 0.03), new THREE.MeshStandardMaterial({ color: '#e9c46a', metalness: 1, roughness: 0.25, side: THREE.DoubleSide }), false); lux.add(MD.confetti);

  // ---------------- FILM: a sound stage ----------------
  const film = mdView('film', '#040405', '#09090b', 6, 34, 0.25);
  film.add(new THREE.HemisphereLight('#8aa0c0', '#0a0806', 0.18));
  film.add(p3Mesh(new THREE.PlaneGeometry(60, 60), p3Std('#26262a', 0.3, 0.2), { r: [-Math.PI / 2, 0, 0], shadow: false }));
  film.add(p3Mesh(new THREE.CylinderGeometry(14, 14, 12, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8), p3Std('#1a1a1d', 0.9), { p: [0, 6, -2], shadow: false }));
  MD.filmSpots = [[-4, 7, 3, '#fff1d8'], [4, 7, 2, '#bcd4ff'], [0, 8, -5, '#ffd9a0']].map(([x, y, z, c]) => { const l = mdSpot(film, c as string, 0, [x as number, y as number, z as number], [0, 0, 0], 0.42, 0.5, true, 30);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 9, 40, 1, true), mdAdd(c as string, 0.16, mdShaftTex())); const v = new THREE.Vector3(x as number, y as number, z as number), dir = new THREE.Vector3(0, 0, 0).sub(v).normalize();
    cone.position.copy(v).addScaledVector(dir, 4.5); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); film.add(cone);
    const fix = p3Group(p3Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.6, 24), p3Std('#151515', 0.4, 0.6), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(0.3, 24), mdEmit(c as string, 2), { p: [0, 0, 0.31], shadow: false })); fix.position.copy(v); fix.lookAt(0, 0, 0); film.add(fix);
    return Object.assign(l, { cone }); });
  // the cinema camera on a tripod and a dolly track
  const camB = p3Group(), bm = p3Std('#16171a', 0.35, 0.5);
  camB.add(p3Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.42), bm, {}), p3Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.3, 32), p3Std('#0c0c0d', 0.25, 0.6), { p: [0, 0, 0.34], r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.005, 32), mdGlass('#335577', 0.6), { p: [0, 0, 0.495], r: [Math.PI / 2, 0, 0], shadow: false }),
    p3Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.02), bm, { p: [0, 0, 0.52] }), p3Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 32), bm, { p: [0, 0.2, -0.05], r: [0, 0, Math.PI / 2] }), p3Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 32), bm, { p: [0, 0.2, 0.15], r: [0, 0, Math.PI / 2] }),
    p3Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.04), p3Std('#222', 0.3), { p: [0.16, 0.05, -0.12] }), p3Mesh(new THREE.PlaneGeometry(0.09, 0.06), mdEmit('#5fa8ff', 1.2), { p: [0.211, 0.05, -0.12], r: [0, Math.PI / 2, 0], shadow: false }));
  const rig = MD.rig = p3Group(camB); camB.position.y = 1.55;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; rig.add(p3Rod([0, 1.4, 0], [Math.cos(a) * 0.5, 0.12, Math.sin(a) * 0.5], 0.018, mdChrome())); }
  rig.add(p3Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.9), p3Std('#222', 0.5, 0.5), { p: [0, 0.08, 0] }));
  film.add(rig); MD.camB = camB;
  for (const s of [-0.35, 0.35]) film.add(p3Mesh(new THREE.BoxGeometry(0.05, 0.03, 10), mdChrome(), { p: [s, 0.015, 0] }));
  for (let i = 0; i < 20; i++) film.add(p3Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.08), mdWood('#5a3a20'), { p: [0, 0.005, -5 + i * 0.5] }));
  // clapperboard
  const clapTex = mdTex('clap', 1024, 700, (c) => { c.fillStyle = '#111'; c.fillRect(0, 0, 1024, 700); c.strokeStyle = '#eee'; c.lineWidth = 6; for (const y of [230, 400, 560]) { c.beginPath(); c.moveTo(30, y); c.lineTo(994, y); c.stroke(); } c.beginPath(); c.moveTo(512, 400); c.lineTo(512, 700); c.stroke();
    c.fillStyle = '#f2f2f2'; c.font = '800 54px Inter, Arial'; c.fillText('PRODUCCIÓN', 50, 120); c.font = '700 40px Inter, Arial'; c.fillText('HOLLYWOOD', 50, 200); c.fillText('ESCENA 1', 50, 340); c.fillText('TOMA 1', 50, 500); c.fillText('ROLLO 1', 560, 500); c.fillText('DIRECTOR', 50, 640); c.fillText('CÁMARA A', 560, 640); });
  const stripe = mdTex('clapstripe', 512, 64, (c) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#111' : '#f2f2f2'; c.beginPath(); c.moveTo(i * 56, 64); c.lineTo(i * 56 + 40, 0); c.lineTo(i * 56 + 96, 0); c.lineTo(i * 56 + 56, 64); c.fill(); } });
  const clap = MD.clap = p3Group(p3Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.015), [bm, bm, bm, bm, new THREE.MeshStandardMaterial({ map: clapTex, roughness: 0.5 }), bm] as any, {}), p3Mesh(new THREE.BoxGeometry(0.4, 0.045, 0.017), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.4 }), { p: [0, 0.163, 0] }));
  const arm = MD.clapArm = p3Group(p3Mesh(new THREE.BoxGeometry(0.4, 0.045, 0.017), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.4 }), { p: [0.2, 0, 0] })); arm.position.set(-0.2, 0.19, 0); clap.add(arm); film.add(clap);
  // film reels and director chairs
  const reelM = p3Std('#aeb3b8', 0.3, 0.9); MD.reels = [0, 1, 2].map(() => { const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.02, 48), reelM, { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 48), p3Std('#1a1410', 0.5), { r: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), p3Std('#050505', 0.5), { p: [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.012], r: [Math.PI / 2, 0, 0] })); } film.add(g); return g; });
  const chair = (x: number, z: number, txt: string) => { const w = mdWood('#7a5634'), cv = p3Std('#121212', 0.85); const g = p3Group();
    for (const s of [-1, 1]) for (const f of [-1, 1]) g.add(p3Rod([s * 0.25, 0, f * 0.2], [s * 0.25, 0.65, -f * 0.2], 0.015, w));
    g.add(p3Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.4), cv, { p: [0, 0.62, 0] }), p3Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.02), new THREE.MeshStandardMaterial({ map: mdLabelTex(txt, '#121212', '#f0e6d0', 1024, 410), roughness: 0.8 }), { p: [0, 1.0, -0.2] }));
    for (const s of [-1, 1]) g.add(p3Rod([s * 0.25, 0.62, -0.2], [s * 0.25, 1.12, -0.2], 0.015, w));
    g.position.set(x, 0, z); film.add(g); return g; };
  MD.chairs = [chair(-2.2, -1.5, 'DIRECTOR'), chair(-1.5, -2.0, 'PRODUCTOR')];
  MD.filmBills = mdBillsSwarm(200); film.add(MD.filmBills);
  MD.haze = mdDustSwarm(300, '#dfe8ff'); film.add(MD.haze);
  MD.actor = mdPerson({ skin: '#b48a6e', suit: '#1a1f2b', tie: '#20304a', seed: 31 }); film.add(MD.actor);

  // ---------------- SEA: the superyacht at sunset ----------------
  const sea = mdView('sea', '#f0a060', '#e7a878', 400, 5000, 0.6);
  sea.add(new THREE.HemisphereLight('#ffc89a', '#203040', 0.7));
  MD.seaSun = mdShadowLight(sea, '#ffc080', 3.0, [-400, 140, -600], [0, 0, 0], 80, 1500, 2048);
  sea.add(new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), p3Shader(new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }), 'md-seasky', { color: `
    vec3 d = normalize(p3World - cameraPosition); float h = d.y; vec3 sunD = normalize(vec3(-0.55, 0.12, -0.83)); float s = max(dot(d, sunD), 0.0);
    vec3 col = mix(vec3(1.0, 0.62, 0.36), vec3(0.22, 0.32, 0.6), pow(smoothstep(0.0, 0.6, h), 0.6)); col += vec3(1.0, 0.55, 0.25) * pow(s, 6.0) * 0.7 + vec3(1.0, 0.9, 0.7) * smoothstep(0.9993, 0.9996, s) * 4.0;
    vec2 cp = d.xz / (h + 0.1) * 2.0; float cl = smoothstep(0.5, 0.85, p3F(cp * vec2(0.5, 2.0) + 7.0)) * smoothstep(0.02, 0.25, h); col = mix(col, vec3(1.0, 0.7, 0.55) * (0.7 + 0.5 * pow(s, 2.0)), cl * 0.5);
    diffuseColor.rgb = col;` })));
  const water = p3Shader(new THREE.MeshStandardMaterial({ color: '#103650', roughness: 0.12, metalness: 0.35, envMapIntensity: 1.4 }), 'md-water', { uniforms: { p3T: P3_T }, bump: 0.06,
    vertex: `transformed.z += sin(p3Pos.x * 0.05 + p3T * 0.8) * 0.9 + sin(p3Pos.y * 0.07 - p3T * 1.1) * 0.7 + sin((p3Pos.x - p3Pos.y) * 0.13 + p3T * 1.7) * 0.35;`, color: `
    float r = p3N(p3World.xz * 0.3 + p3T * 0.2) + p3N(p3World.xz * 1.1 - p3T * 0.3) * 0.5; diffuseColor.rgb *= 0.8 + 0.3 * r; p3Ht = r;` });
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 220, 220), water); wm.rotation.x = -Math.PI / 2; wm.receiveShadow = true; sea.add(wm);
  MD.sunGlow = mdGlow('#ffcf8a', 900, 0.6); MD.sunGlow.position.set(-2200, 480, -3400); sea.add(MD.sunGlow);
  MD.yacht = mdYacht(); sea.add(MD.yacht);
  MD.foam = p3Swarm(260, new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshStandardMaterial({ color: '#f4f7fa', roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false })); sea.add(MD.foam);
  MD.seized = mdSign('INCAUTADO · 2018', 60, 12, 'none', '#ff3b3f'); sea.add(MD.seized);

  // ---------------- COURT: the courtroom ----------------
  const court = mdView('court', '#0b0d10', '#0e1116', 8, 40, 0.35);
  MD.courtHemi = new THREE.HemisphereLight('#b9c8de', '#1a120c', 0.35); court.add(MD.courtHemi);
  MD.courtKey = mdShadowLight(court, '#d6e2ff', 2.6, [-8, 12, 6], [0, 0, -3], 12, 40, 2048);
  MD.courtWarm = mdSpot(court, '#ffcf96', 60, [2, 7, 2], [0, 1, -4], 0.6, 0.7, false, 20);
  court.add(p3Mesh(new THREE.PlaneGeometry(40, 40), mdMarble('#d9d2c4', '#6f665a', 0.18), { r: [-Math.PI / 2, 0, 0], shadow: false }));
  const panel = mdWood('#4a2a16');
  court.add(p3Mesh(new THREE.BoxGeometry(16, 9, 0.3), panel, { p: [0, 4.5, -8] }), p3Mesh(new THREE.BoxGeometry(0.3, 9, 16), panel, { p: [-8, 4.5, 0] }), p3Mesh(new THREE.BoxGeometry(0.3, 9, 16), panel, { p: [8, 4.5, 0] }));
  for (let i = 0; i < 7; i++) court.add(p3Mesh(new THREE.BoxGeometry(0.08, 9, 0.08), mdGold(), { p: [-6.9 + i * 2.3, 4.5, -7.82] }));
  for (const x of [-5.5, 5.5]) for (const z of [-6.5, -2]) court.add(p3Mesh(new THREE.CylinderGeometry(0.4, 0.45, 9, 32), mdMarble('#e6dfd2', '#857a6a', 0.3), { p: [x, 4.5, z] }));
  // the judge's bench, a seal-less emblem disc, the defense table
  court.add(p3Mesh(new THREE.BoxGeometry(6, 1.6, 1.4), panel, { p: [0, 0.8, -6] }), p3Mesh(new THREE.BoxGeometry(6.4, 0.1, 1.6), mdWood('#3a1f10'), { p: [0, 1.65, -6] }), p3Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.2), mdLeather('#3a1414'), { p: [0, 2.9, -6.6] }));
  court.add(p3Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 48), mdGold(), { p: [0, 5.8, -7.8], r: [Math.PI / 2, 0, 0] }));
  court.add(p3Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.0), mdWood('#5b3420'), { p: [0, 0.8, -1.5] }), p3Mesh(new THREE.BoxGeometry(2.3, 0.76, 0.06), panel, { p: [0, 0.38, -1.05] }));
  for (let i = 0; i < 3; i++) court.add(p3Mesh(new THREE.BoxGeometry(5, 0.9, 0.5), panel, { p: [i % 2 ? -3.2 : 3.2, 0.45, 2 + Math.floor(i / 2) * 1.5] }));
  MD.gavel = mdGavel(); MD.gavel.position.set(0.8, 1.7, -5.7); court.add(MD.gavel);
  MD.cfiles = [mdFolder('SRC INTERNATIONAL', '#c9a05c'), mdFolder('1MDB', '#d4b06a'), mdFolder('CASO 1MDB', '#cfa864')]; MD.cfiles.forEach((f: any, i: number) => { f.position.set(-0.8 + i * 0.03, 0.845 + i * 0.016, -1.55 + i * 0.01); f.rotation.y = 0.1 - i * 0.12; court.add(f); });
  MD.cmarks = ['CONDENADO', 'CULPABLE', 'CONFIRMADO'].reduce((o: any, k) => { const m = mdPlane(0.2, 0.078, new THREE.MeshBasicMaterial({ map: mdStampTex(k), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), { r: [-Math.PI / 2, 0, 0], shadow: false }); court.add(m); o[k] = m; return o; }, {});
  MD.ballot = mdBallot(); court.add(MD.ballot);
  MD.ballots = p3Swarm(80, new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.9, side: THREE.DoubleSide }), true); court.add(MD.ballots);
  MD.cshafts = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 14), mdAdd('#cfe0ff', 0.12, mdShaftTex())); m.position.set(-4 + i * 2.2, 6, -3 + i * 0.6); m.rotation.set(0, 0.5, 0.55); court.add(m); return m; });
  MD.cdust = mdDustSwarm(240, '#e6efff'); court.add(MD.cdust);
  MD.pm = mdPerson({ skin: '#8a6450', suit: '#23252b', tie: '#2a3f6a', seed: 7, build: 1.06 }); court.add(MD.pm);
  MD.bankers = [mdPerson({ skin: '#a57d62', suit: '#1c2438', tie: '#5a1a1a', seed: 12 }), mdPerson({ skin: '#c39a80', suit: '#2a2a2e', tie: '#203050', seed: 19 })]; MD.bankers.forEach((b: any) => court.add(b));
  MD.guard = mdPerson({ skin: '#6d4a3a', suit: '#1d2a3c', tie: '#111', seed: 23 }); court.add(MD.guard);

  for (const sc of Object.values(MD.v) as THREE.Scene[]) sc.traverse((o: any) => { if (o.isMesh && o.material?.blending !== THREE.AdditiveBlending && !o.material?.transparent) o.receiveShadow = true; });
  st.view = desk;
  return st;
};

// the superyacht: hull from a top-view shape, tapered to the keel; four white decks with dark glass bands (about 90 m)
function mdYacht() {
  const top = (L: number, W: number, bow = 0.32) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -W / 2); s.lineTo(L / 2 - L * bow, -W / 2); s.quadraticCurveTo(L / 2 - L * bow * 0.2, -W * 0.35, L / 2, 0); s.quadraticCurveTo(L / 2 - L * bow * 0.2, W * 0.35, L / 2 - L * bow, W / 2); s.lineTo(-L / 2, W / 2); s.lineTo(-L / 2, -W / 2); return s; };
  const slab = (L: number, W: number, H: number, y: number, x: number, mat: THREE.Material, bow = 0.32, taper = 0) => { const g = new THREE.ExtrudeGeometry(top(L, W, bow), { depth: H, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 2, curveSegments: 18 }); g.rotateX(-Math.PI / 2);
    if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i), k = 1 - taper * (1 - p3Clamp(yy / H)); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); }
    return p3Mesh(g, mat, { p: [x, y, 0] }); };
  const white = p3Std('#f3f4f2', 0.25, 0.1), hullM = p3Std('#2c3540', 0.18, 0.4), glass = p3Std('#0f1720', 0.05, 0.8), teak = mdWood('#9a6b3e');
  const g = p3Group(slab(92, 15, 8, -4, 0, hullM, 0.3, 0.55), slab(92.4, 15.4, 0.6, 3.8, 0, white, 0.3), slab(88, 14.2, 0.2, 4.4, -0.5, teak, 0.3));
  g.add(slab(62, 12.5, 3.2, 4.5, -8, white, 0.3), slab(63, 12.9, 1.4, 5.4, -8, glass, 0.3));
  g.add(slab(48, 11, 3.0, 7.9, -12, white, 0.3), slab(49, 11.4, 1.3, 8.7, -12, glass, 0.3));
  g.add(slab(32, 9.5, 2.8, 11.1, -16, white, 0.35), slab(33, 9.9, 1.2, 11.9, -16, glass, 0.35));
  g.add(slab(16, 7.5, 2.4, 14.1, -18, white, 0.4));
  g.add(p3Mesh(new THREE.CylinderGeometry(0.4, 0.5, 9, 12), white, { p: [-20, 20.5, 0] }), p3Mesh(new THREE.SphereGeometry(1.4, 24, 16), white, { p: [-20, 25.5, 0] }), p3Mesh(new THREE.BoxGeometry(8, 0.4, 0.4), white, { p: [-20, 23.5, 0] }));
  for (let i = 0; i < 18; i++) g.add(p3Mesh(new THREE.CircleGeometry(0.4, 16), glass, { p: [-38 + i * 4, -0.6, 7.62], shadow: false }), p3Mesh(new THREE.CircleGeometry(0.4, 16), glass, { p: [-38 + i * 4, -0.6, -7.62], r: [0, Math.PI, 0], shadow: false }));
  g.add(p3Mesh(new THREE.BoxGeometry(92, 0.25, 15.2), p3Std('#c9a24a', 0.3, 0.8), { p: [0, -0.2, 0], s: [0.995, 1, 1] }));
  return g;
}

// ================= every frame: reset =================
const mdRest = (t: number) => {
  const st = MD.st; st.view = MD.v.desk; MD.r.toneMappingExposure = 1; MD.night.value = 1;
  const hide = [...MD.docs, MD.ngDoc, MD.tlDoc, ...MD.folders, MD.news, ...MD.stacks, MD.coins, MD.mag, MD.stamp, ...Object.values(MD.marks), MD.yphoto, ...MD.shells, MD.neck, MD.watch, MD.bills, MD.dust, MD.cash, MD.vdust, MD.digits,
    ...MD.routes, ...MD.mbanks, ...MD.mshells, MD.mapBills, MD.mdust, MD.klLabel, MD.newB, MD.bonds, ...MD.guests, MD.low, MD.confetti, MD.filmBills, MD.haze, MD.actor, MD.foam, MD.seized,
    MD.pm, ...MD.bankers, MD.guard, MD.ballot, MD.ballots, MD.cdust, ...Object.values(MD.cmarks), MD.ring];
  for (const o of hide) (o as THREE.Object3D).visible = false;
  for (const p of Object.values(MD.pins) as any[]) { p.visible = true; p.ring.scale.setScalar(1 + ((t * 0.8) % 1) * 1.5); p.ring.material.opacity = 0.8 * (1 - ((t * 0.8) % 1)); }
  MD.strings.forEach((s: any) => s.geometry.setDrawRange(0, s.n)); MD.boardPhotos.forEach((p: THREE.Object3D) => (p.scale.setScalar(1)));
  MD.lamp.intensity = 12; MD.filmSpots.forEach((l: any) => { l.intensity = 0; l.cone.visible = false; });
  MD.docs.forEach((d: any) => d.set(1)); MD.folders.forEach((f: any) => { f.set(0); f.rotation.set(0, 0, 0); }); MD.cfiles.forEach((f: any) => f.set(0));
  MD.fundSign.material.opacity = 1; MD.fundGlow.material.opacity = 0.5; MD.gavel.set(0);
  MD.clapArm.rotation.z = 0.5; MD.clap.visible = true; MD.chand.rotation.y = t * 0.05;
  MD.cranes.forEach((c: THREE.Object3D, i: number) => (c.rotation.y = i * 1.3 + Math.sin(t * 0.2 + i) * 0.3));
};
const mdCam = (view: string, pos: Vec3, target: Vec3, fov = 40, roll = 0) => { MD.st.view = MD.v[view]; MD.st.look(pos, target, fov, roll); };
// place a doc / folder / stack on the desk (y = desk top)
const mdOnDesk = (o: THREE.Object3D, x: number, z: number, yaw = 0, lift = 0) => { o.visible = true; o.position.set(x, 0.784 + lift, z); o.rotation.y = yaw; };
const mdStackPile = (t: number, n: number, c: Vec3, k = 1, t0 = -9) => {   // a neat pile of cash stacks growing in
  for (let i = 0; i < MD.stacks.length; i++) { const s = MD.stacks[i]; if (i >= n) continue; const row = i % 4, col = Math.floor(i / 4) % 3, lay = Math.floor(i / 12);
    const kk = t0 < -5 ? 1 : p3Spring(t, t0 + i * 0.05, 220, 16) * k; if (kk < 0.01) continue; s.visible = true; s.position.set(c[0] + (row - 1.5) * 0.165, c[1] + lay * 0.112 + (1 - kk) * 0.25, c[2] + (col - 1) * 0.075); s.rotation.set(0, (i % 5 - 2) * 0.02, 0); }
};
const mdCoins = (t: number, c: Vec3, R = 0.2, n = 90, t0 = -9) => { const r = p3Rnd(3), sw = MD.coins; sw.visible = true;
  for (let i = 0; i < sw.count; i++) { if (i >= n) { sw.hide(i); continue; } const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R, fall = t0 < -5 ? 0 : 1 - p3Clamp((t - t0 - i * 0.012) * 3);
    sw.put(i, c[0] + Math.cos(a) * d, c[1] + 0.0013 + Math.floor(r() * 3) * 0.0026 + fall * 0.5, c[2] + Math.sin(a) * d, 1, 1, 1, (r() - 0.5) * 0.3 + fall * 3, 0, (r() - 0.5) * 0.3); }
  sw.done(); };
// stamp strike: the stamp comes down at t0 and the mark appears
const mdStrike = (t: number, t0: number, mark: THREE.Object3D, p: Vec3, yaw = -0.15) => {
  const down = t < t0 ? p3Smooth(p3Clamp(1 - (t0 - t) / 0.35)) : Math.max(0, 1 - (t - t0) / 0.3);
  MD.stamp.visible = t > t0 - 0.6 && t < t0 + 0.6; MD.stamp.position.set(p[0], p[1] + (1 - down) * 0.28, p[2]); MD.stamp.rotation.set(0, yaw, 0);
  mark.visible = t >= t0; mark.position.set(p[0], p[1] + 0.0015, p[2]); mark.rotation.set(-Math.PI / 2, 0, yaw); mark.scale.setScalar(1 + mdPulse(t, t0, 0.15) * 0.15);
  return mdPulse(t, t0, 0.5);
};

// ================= world test shots =================
const MD_TESTS = [
  { id: 'test-people', fn(t: number, u: number) {   // the suited figure: poses
    const P = ['stand', 'pocket', 'toast', 'point', 'read', 'dance'], i = Math.min(5, Math.floor(u * 6)), k = p3Clamp((u * 6 - i) * 3);
    mdPut(MD.low, [-0.6, 0, -1.5], 0.3, { t, pose: P[i], from: P[Math.max(0, i - 1)], k });
    MD.guests.slice(0, 2).forEach((g: MdBody, j: number) => mdPut(g, [0.4 + j * 0.8, 0, -1.8], -0.3, { t, pose: j ? 'toast' : 'stand', sway: j ? 0.3 : 0 }));
    mdCam('lux', [0.2, 1.5, 2.6], [0.1, 1.1, -1.6], 40);
  } },
  { id: 'test-desk', fn(t: number, u: number) {   // desk: docs unfolding, folder opening, money, coins, magnifier
    const T = MD.Tshot; mdOnDesk(MD.docs[0], -0.35, 0.1, 0.1); MD.docs[0].set(p3Clamp((t - T - 0.3) * 2));
    mdOnDesk(MD.docs[2], -0.05, 0.15, -0.08, 0.001); MD.docs[2].set(p3Clamp((t - T - 0.9) * 2));
    mdOnDesk(MD.folders[0], 0.15, 0.05, 0.2, 0.002); MD.folders[0].set(p3Clamp((t - T - 1.5) * 1.5));
    mdStackPile(t, 12, [0.55, 0.781, 0.2], 1, T + 0.2); mdCoins(t, [-0.55, 0.781, 0.3], 0.12, 60, T + 0.5);
    MD.mag.visible = true; MD.mag.position.set(-0.15 + u * 0.3, 0.86, 0.3); MD.mag.rotation.y = 0.5;
    mdDust(MD.dust, t, [0.45, 1.1, -0.1], [0.8, 0.7, 0.8], 200);
    mdCam('desk', [0.05, 1.45, 1.05], [0, 0.8, 0.1], 42);
  } },
  { id: 'test-board', fn(t: number, u: number) {   // cork board: strings grow, the center circled
    const T = MD.Tshot; MD.strings.forEach((s: any, i: number) => s.geometry.setDrawRange(0, Math.floor(s.n * p3Clamp((t - T - i * 0.1) * 0.8) / 6) * 6));
    MD.ring.visible = t > T + 1.5; mdCam('desk', [0.1, 1.65, 0.6], [0, 1.72, -1.55], 50);
  } },
  { id: 'test-stamp', fn(t: number, u: number) {   // yacht photo + INCAUTADO stamp, newspaper
    const T = MD.Tshot; MD.yphoto.visible = true; MD.yphoto.position.set(0, 0.783, 0.15); MD.yphoto.rotation.set(-Math.PI / 2, 0, 0.05);
    MD.news.visible = true; MD.news.position.set(-0.4, 0.782, 0.05); MD.news.rotation.set(-Math.PI / 2, 0, 0.2);
    const k = mdStrike(t, T + 1, MD.marks.INCAUTADO, [0.02, 0.786, 0.17]); const sh = mdShake(t, T + 1, 0.01);
    mdCam('desk', [0.05 + sh[0], 1.25, 0.75], [-0.08, 0.78, 0.12], 40);
  } },
  { id: 'test-vault', fn(t: number, u: number) {   // the vault: pallets of cash rising
    const r = p3Rnd(1), T = MD.Tshot, n = Math.floor(p3Clamp((t - T) / 2.5) * 400); MD.cash.visible = true;
    for (let i = 0; i < 400; i++) { if (i >= n) { MD.cash.hide(i); continue; } const gx = i % 20, gz = Math.floor(i / 20) % 10, ly = Math.floor(i / 200); MD.cash.put(i, (gx - 9.5) * 1.0, 0.44 + ly * 0.9, -2 - gz * 0.85, 1, 1, 1, 0, (r() - 0.5) * 0.04, 0); }
    MD.cash.done(); MD.digits.visible = true; mdDust(MD.vdust, t, [0, 3, -4], [16, 6, 10], 220, 3);
    mdCam('vault', [3 - u * 2, 2.6 + u * 2.5, 7], [0, 1.2, -5], 44);
  } },
  { id: 'test-map', fn(t: number, u: number) {   // the map: routes growing from KL
    const T = MD.Tshot; MD.routes.forEach((r: any, i: number) => r.grow((t - T - i * 0.15) * 0.8, t)); MD.klLabel.visible = true;
    MD.mbanks.forEach((b: THREE.Object3D, i: number) => mdPop(b, t, T + 1 + i * 0.15, 1)); MD.mshells.forEach((b: THREE.Object3D, i: number) => mdPop(b, t, T + 1.5 + i * 0.15, 2.4));
    mdCam('map', [6 - u * 3, 13, 10], [3, 0, -2], 52);
  } },
  { id: 'test-city', fn(t: number, u: number) {   // KL at dusk -> night, the fund tower, the dome, the flag
    MD.night.value = u; mdCam('city', [200 - u * 60, 60 + u * 30, 260], [-40, 120, -300], 46);
  } },
  { id: 'test-lux', fn(t: number, u: number) {   // the party
    luxParty(t); mdPut(MD.low, [0, 0, -0.4], Math.PI, { t, pose: 'pocket' });
    mdCam('lux', [0.4, 1.6, 4.2 - u * 0.6], [0, 1.4, -1.6], 44);
  } },
  { id: 'test-film', fn(t: number, u: number) {   // the sound stage: lights on one by one, camera, clapper
    const T = MD.Tshot; MD.filmSpots.forEach((l: any, i: number) => { const k = t > T + 0.3 + i * 0.4 ? 1 : 0; l.intensity = k * 900; l.cone.visible = k > 0; });
    MD.rig.position.set(0.3, 0, -0.5 + u * 0.8); MD.rig.rotation.y = 0.5; MD.clap.position.set(-0.4, 1.5, 0.6); MD.clap.rotation.set(0, 0.3, 0); MD.clapArm.rotation.z = t > T + 2 ? 0 : 0.5;
    MD.reels.forEach((r: THREE.Object3D, i: number) => { r.position.set(1.4 + i * 0.3, 0.36, 0.4 - i * 0.5); r.rotation.y = -0.6; r.rotation.z = t * (i + 1) * 0.5; });
    mdDust(MD.haze, t, [0, 3, 0], [10, 6, 10], 300, 6);
    mdCam('film', [1.6, 2.0, 4.6], [0, 1.2, -0.4], 44);
  } },
  { id: 'test-sea', fn(t: number, u: number) {   // the superyacht at sunset
    MD.yacht.position.set(t * 6 - 30, 0, 0); MD.yacht.rotation.y = 0; seaFoam(t);
    mdCam('sea', [MD.yacht.position.x + 90, 22, 120], [MD.yacht.position.x, 6, 0], 40);
  } },
  { id: 'test-court', fn(t: number, u: number) {   // the courtroom: the defendant from behind, the gavel
    const T = MD.Tshot; mdPut(MD.pm, [0, 0, -0.9], Math.PI, { t, pose: 'stand' }); MD.gavel.set(t > T + 1.4 && t < T + 1.6 ? 1 : 0);
    mdDust(MD.cdust, t, [-1, 3, -3], [6, 6, 6], 240, 3);
    mdCam('court', [0.6, 1.7, 3.6], [0, 1.6, -4], 42);
  } },
];
// helpers shared by tests and shots
function luxParty(t: number) {
  const spots: [number, number, number, string, number][] = [[-2.2, -2.6, 0.6, 'toast', 0], [-1.5, -3.2, 0.2, 'stand', 0], [2.6, -3.0, -0.5, 'toast', 0], [3.2, -2.2, -0.9, 'stand', 0.2], [-3.0, -1.0, 1.2, 'dance', 0.5], [-2.4, -0.6, 2.4, 'dance', 0.5], [2.2, -0.8, -1.8, 'toast', 0.2], [0.9, -3.8, 0.1, 'stand', 0], [-0.6, -3.6, 0.4, 'toast', 0]];
  MD.guests.forEach((g: MdBody, i: number) => { const s = spots[i]; mdPut(g, [s[0], 0, s[1]], s[2], { t, pose: s[3], sway: s[4] }); (g.hand.children[g.hand.children.length - 1] as THREE.Object3D).visible = s[3] === 'toast'; });
  MD.bokeh.forEach((b: THREE.Sprite, i: number) => { const r = p3Rnd(i + 3); b.visible = true; b.position.set((r() - 0.5) * 8, 1 + r() * 3, 1.5 + r() * 2.5); b.material.opacity = 0.18 + 0.15 * Math.sin(t * 1.3 + i); b.scale.setScalar(0.25 + r() * 0.5); });
}
function seaFoam(t: number) { const y = MD.yacht.position, r = p3Rnd(8), sw = MD.foam; sw.visible = true;
  for (let i = 0; i < sw.count; i++) { const life = 4, a = ((t + r() * life) % life) / life, side = i % 2 ? 1 : -1; sw.put(i, y.x - 46 - a * 60 + r() * 4, 0.4, y.z + side * (7 + a * 14) + (r() - 0.5) * 3, (1 - a) * 2.2 + 0.4, 0.3, (1 - a) * 2.2 + 0.4); }
  sw.done(); }
p3Shots(MD_TESTS, mdInit, (t, u, shot, s) => { mdRest(t); MD.Tshot = s.t0; shot.fn(t, u); });
