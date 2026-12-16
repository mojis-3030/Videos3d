// World of "Akenatón, parte 1" (3D historical documentary, sharp textures). Every name starts with "ak".
// One stage, two views: EXT (the Nile valley, the temple, the Aten court, the palace terrace; st.scene) and INT (the
// dark hypostyle hall of Amun, AK.int). st.view switches. Everyone is built on one skeleton (akPerson).
const AK: any = {};
const akMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const akK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const akPulse = (t: number, t0: number, len = 0.6) => (t < t0 ? 0 : Math.max(0, 1 - (t - t0) / len));
const akShake = (t: number, t0: number, amp = 0.05): Vec3 => { if (t < t0) return [0, 0, 0]; const k = amp * Math.exp(-(t - t0) * 5); return [Math.sin(t * 53) * k, Math.sin(t * 41 + 1) * k, Math.sin(t * 37) * k * 0.5]; };
const akPop = (o: THREE.Object3D, t: number, t0: number, s = 1) => { const k = p3Spring(t, t0, 200, 15); o.visible = k > 0.001; o.scale.setScalar(Math.max(0.001, k * s)); return k; };
const akGray = (v: number) => { if (AK.st.grade) AK.st.grade.uniforms.uGray.value = Math.max(AK.st.grade.uniforms.uGray.value, v); };
const akTaper = (r0: number, r1: number, L: number, mat: THREE.Material, seg = 20) => p3Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mat, { p: [0, -L / 2, 0] });
const AK_TEX = new Map<string, THREE.Texture>();
const akTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  let tx = AK_TEX.get(key); if (tx) return tx;
  tx = p3Paint(w, h, draw); tx.anisotropy = 16; if (srgb) tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; AK_TEX.set(key, tx); return tx;
};
let AK_GLOW: THREE.Texture | null = null;
const akGlow = (color: string, s = 1, op = 1) => {
  AK_GLOW = AK_GLOW || p3Paint(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: AK_GLOW, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.setScalar(s); return sp;
};

// ================= materials (sharp, textured) =================
const AK_MATS = new Map<string, THREE.Material>();
const akCache = <M extends THREE.Material>(key: string, make: () => M): M => { let m = AK_MATS.get(key) as M; if (!m) { m = make(); AK_MATS.set(key, m); } return m; };
const akSkin = (color: string) => akCache('skin' + color, () => p3Shader(new THREE.MeshStandardMaterial({ color, roughness: 0.52, envMapIntensity: 0.55 }), 'ak-skin', { bump: 0.0008, color: `
  float pore = p3N(p3Pos.xy * 260.0 + p3Pos.z * 210.0); float m = p3F(p3Pos.xz * 14.0 + p3Pos.y * 9.0);
  diffuseColor.rgb *= 0.92 + 0.1 * m + 0.02 * pore; p3Ht = pore;` }));
const akLinen = (color = '#efe6d2') => akCache('linen' + color, () => p3Shader(new THREE.MeshStandardMaterial({ color, roughness: 0.86, side: THREE.DoubleSide, envMapIntensity: 0.5 }), 'ak-linen', { bump: 0.006, color: `
  float a = atan(p3Pos.x, p3Pos.z); float pl = 0.5 + 0.5 * sin(a * 90.0 + p3N(p3Pos.xy * 8.0) * 2.0);
  float w = p3N(p3Pos.xy * 900.0 + p3Pos.z * 300.0);
  diffuseColor.rgb *= 0.84 + 0.16 * pl + 0.05 * w; p3Ht = pl * 0.8 + w * 0.2;` }));
const akGold = () => akCache('gold', () => p3Shader(new THREE.MeshStandardMaterial({ color: '#f0bd55', metalness: 1, roughness: 0.26, envMapIntensity: 1.4 }), 'ak-gold', { bump: 0.004, color: `
  float h = p3N(p3Pos.xy * 120.0 + p3Pos.z * 90.0); diffuseColor.rgb *= 0.9 + 0.15 * h; p3Ht = h;` }));
const akBronze = () => akCache('bronze', () => p3Std('#9a6b3a', 0.35, 0.9));
const akStone = (color = '#d6b88a') => akCache('stone' + color, () => p3Shader(new THREE.MeshStandardMaterial({ color, roughness: 0.92, envMapIntensity: 0.45 }), 'ak-stone', { bump: 0.02, color: `
  float n = p3F(p3World.xz * 0.7 + p3World.y * 0.55); float f = p3N(p3World.xy * 34.0 + p3World.z * 29.0);
  float wv = p3F(p3World.xy * 2.6 + p3World.zy * 1.9); float pit = smoothstep(0.82, 0.9, p3N(p3World.xz * 9.0 + p3World.y * 7.0));
  diffuseColor.rgb *= 0.78 + 0.26 * n + 0.09 * f - pit * 0.18;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.82, 0.7, 0.58), smoothstep(0.55, 0.82, wv) * 0.55);
  p3Ht = f * 0.55 + n * 0.3 - pit * 0.6;` }));
// relief walls: a painted, carved panel (color map + bump map), repeated to fit
const AK_RELIEF_W = 2048;
const akGlyph = (c: CanvasRenderingContext2D, k: string, x: number, y: number, s: number) => {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 9;
  const P = (pts: number[][]) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fill(); };
  const E = (a: number, b: number, rx: number, ry: number, r = 0) => { c.beginPath(); c.ellipse(a, b, rx, ry, r, 0, Math.PI * 2); c.fill(); };
  switch (k) {
    case 'sun': E(50, 50, 30, 30); break;
    case 'water': c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(8 + i * 10.5, 50 + (i % 2 ? -9 : 9)); c.stroke(); break;
    case 'reed': E(50, 42, 11, 36, 0.15); c.fillRect(46, 72, 8, 22); break;
    case 'bird': E(52, 55, 28, 15, -0.25); E(28, 36, 11, 10); P([[18, 34], [6, 40], [18, 40]]); P([[74, 56], [96, 70], [72, 66]]); c.fillRect(46, 66, 5, 28); c.fillRect(58, 64, 5, 30); break;
    case 'eye': c.beginPath(); c.ellipse(50, 45, 38, 15, 0, 0, Math.PI * 2); c.stroke(); E(50, 45, 9, 9); c.beginPath(); c.moveTo(44, 60); c.lineTo(36, 86); c.stroke(); break;
    case 'ankh': c.beginPath(); c.ellipse(50, 26, 15, 20, 0, 0, Math.PI * 2); c.stroke(); c.fillRect(46, 44, 8, 52); c.fillRect(22, 46, 56, 8); break;
    case 'snake': c.beginPath(); c.moveTo(6, 60); c.bezierCurveTo(26, 30, 40, 80, 60, 52); c.bezierCurveTo(70, 40, 80, 44, 90, 50); c.stroke(); E(90, 48, 8, 6); break;
    case 'loaf': c.beginPath(); c.arc(50, 70, 36, Math.PI, 0); c.fill(); break;
    case 'basket': c.beginPath(); c.arc(50, 40, 40, 0, Math.PI); c.fill(); break;
    case 'board': c.fillRect(10, 56, 80, 14); for (let i = 0; i < 4; i++) c.fillRect(16 + i * 20, 36, 10, 20); break;
    case 'owl': E(50, 30, 18, 20); E(50, 64, 22, 26); c.fillRect(38, 86, 6, 12); c.fillRect(56, 86, 6, 12); break;
    case 'arm': P([[6, 70], [70, 56], [94, 42], [96, 56], [72, 72], [8, 82]]); break;
    case 'seated': E(60, 18, 13, 14); P([[44, 30], [72, 34], [70, 70], [94, 72], [92, 96], [40, 96], [40, 60]]); break;
    case 'feather': E(50, 50, 12, 44, 0.08); break;
  }
  c.restore();
};
const AK_GLYPHS = ['sun', 'water', 'reed', 'bird', 'eye', 'ankh', 'snake', 'loaf', 'basket', 'board', 'owl', 'arm', 'seated', 'feather'];
// a standing figure in profile (Egyptian canon), facing right. pal: skin, kilt, wig
const akFigure = (c: CanvasRenderingContext2D, x: number, y: number, H: number, pal: string[], pose: number) => {
  const u = H / 100, F = (pts: number[][], col: string) => { c.fillStyle = col; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(x + a * u, y + b * u) : c.moveTo(x + a * u, y + b * u))); c.closePath(); c.fill(); };
  F([[-6, 58], [-2, 58], [-6, 98], [-14, 100], [-16, 98]], pal[0]); F([[2, 58], [7, 58], [14, 97], [24, 100], [8, 100]], pal[0]);   // legs
  F([[-9, 42], [10, 42], [14, 64], [-11, 64]], pal[1]);   // kilt
  F([[-12, 18], [10, 18], [6, 44], [-8, 44]], pal[0]);    // torso (shoulders seen from the front)
  if (pose === 0) { F([[8, 20], [30, 8], [34, 12], [12, 26]], pal[0]); F([[-10, 20], [24, 18], [26, 23], [-8, 27]], pal[0]); }   // arms raised, offering
  else { F([[8, 20], [14, 44], [10, 46], [4, 24]], pal[0]); F([[-10, 20], [-14, 44], [-10, 46], [-6, 24]], pal[0]); }
  c.fillStyle = pal[0]; c.beginPath(); c.ellipse(x + 1 * u, y + 9 * u, 7 * u, 8.5 * u, 0, 0, Math.PI * 2); c.fill();   // head
  F([[-8, 0], [6, -1], [4, 10], [-8, 18]], pal[2]);   // wig
  c.fillStyle = '#111'; c.beginPath(); c.ellipse(x + 5 * u, y + 8 * u, 1.6 * u, 0.9 * u, 0, 0, Math.PI * 2); c.fill();
};
const akReliefPanel = (c: CanvasRenderingContext2D, bump: boolean, seed: number) => {
  const W = AK_RELIEF_W, r = p3Rnd(seed);
  // base: sandstone, fine grain
  c.fillStyle = bump ? '#ffffff' : '#d9bd8e'; c.fillRect(0, 0, W, W);
  if (!bump) { for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${90 + r() * 120},${70 + r() * 80},${40 + r() * 50},${0.05 + r() * 0.1})`; c.fillRect(r() * W, r() * W, 1 + r() * 3, 1 + r() * 3); } }
  else { for (let i = 0; i < 9000; i++) { const g = 200 + r() * 55; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(r() * W, r() * W, 1 + r() * 3, 1 + r() * 3); } }
  const carved = bump ? '#707070' : null;
  const reg = W / 4;
  for (let row = 0; row < 4; row++) {
    const y0 = row * reg;
    c.fillStyle = bump ? '#909090' : 'rgba(120,80,40,0.55)'; c.fillRect(0, y0 + reg - 10, W, 8);   // register line
    if (row % 2 === 0) {
      // offering scene: figures facing right, with glyph columns between them
      for (let f = 0; f < 4; f++) {
        const x = 150 + f * 500, skin = ['#a0532f', '#b8683d'][f % 2];
        akFigure(c, x, y0 + 70, reg - 100, carved ? [carved, carved, carved] : [skin, '#efe6d0', '#1d2a4a'], f % 2);
        for (let g = 0; g < 4; g++) { c.fillStyle = carved || ['#1d3f8f', '#2e7a5a', '#8e2a1e', '#1b1b1b'][g % 4]; akGlyph(c, AK_GLYPHS[Math.floor(r() * AK_GLYPHS.length)], x + 210, y0 + 40 + g * 100, 86); }
        c.fillStyle = bump ? '#9a9a9a' : 'rgba(110,70,35,0.5)'; c.fillRect(x + 196, y0 + 30, 5, reg - 60); c.fillRect(x + 310, y0 + 30, 5, reg - 60);
      }
    } else {
      // glyph text in columns
      for (let col = 0; col < 18; col++) {
        const x = 40 + col * 112;
        c.fillStyle = bump ? '#9a9a9a' : 'rgba(110,70,35,0.5)'; c.fillRect(x - 10, y0 + 20, 4, reg - 40);
        for (let g = 0; g < 4; g++) { c.fillStyle = carved || ['#1d3f8f', '#8e2a1e', '#2e7a5a', '#1b1b1b', '#1d3f8f'][(col + g) % 5]; akGlyph(c, AK_GLYPHS[Math.floor(r() * AK_GLYPHS.length)], x + 4, y0 + 30 + g * 115, 92); }
      }
    }
  }
  // wear: faded patches and cracks
  for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * W, R = 40 + r() * 160; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, bump ? 'rgba(255,255,255,0.5)' : 'rgba(225,200,160,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
  c.strokeStyle = bump ? '#505050' : 'rgba(70,45,25,0.7)'; c.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) { let x = r() * W, y = r() * W; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 12; j++) { x += (r() - 0.5) * 60; y += r() * 40; c.lineTo(x, y); } c.stroke(); }
};
const akRelief = (key: string, rx: number, ry: number, seed = 7) => akCache('relief' + key, () => {
  const map = akTex('rel-c' + seed, AK_RELIEF_W, AK_RELIEF_W, (c) => akReliefPanel(c, false, seed)).clone(), bm = akTex('rel-b' + seed, AK_RELIEF_W, AK_RELIEF_W, (c) => akReliefPanel(c, true, seed), false).clone();
  for (const t of [map, bm]) { t.repeat.set(rx, ry); t.needsUpdate = true; }
  return new THREE.MeshStandardMaterial({ map, bumpMap: bm, bumpScale: 2.2, roughness: 0.9, envMapIntensity: 0.45 });
});
const akPaving = () => akCache('paving', () => p3Shader(new THREE.MeshStandardMaterial({ color: '#cfb184', roughness: 0.9, envMapIntensity: 0.4 }), 'ak-paving', { bump: 0.03, color: `
  vec2 g = p3World.xz / vec2(1.4, 0.9); g.x += floor(g.y) * 0.5; vec2 f = fract(g); vec2 id = floor(g);
  float seam = smoothstep(0.0, 0.025, f.x) * smoothstep(1.0, 0.975, f.x) * smoothstep(0.0, 0.04, f.y) * smoothstep(1.0, 0.96, f.y);
  float tone = p3H1(id) * 0.16; float grain = p3N(p3World.xz * 40.0);
  diffuseColor.rgb *= (0.82 + tone + 0.08 * grain) * (0.55 + 0.45 * seam) * (0.9 + 0.15 * p3F(p3World.xz * 0.3));
  p3Ht = seam * 0.8 + grain * 0.2;` }));

// ================= the skeleton: one body for everyone =================
// joints: [pelvis y, spine bend, neck bend, L shoulder fwd, L shoulder out, L elbow, R shoulder fwd, R shoulder out, R elbow,
//          L hip flex, L knee, R hip flex, R knee, wrist]. L is the figure's own left (+x; it faces +z).
const AK_POSES: Record<string, number[]> = {
  stand:    [0.92, 0, 0, 0.06, 0.1, 0.12, 0.06, 0.1, 0.12, 0, 0, 0, 0, 0],
  sit:      [0.5, -0.04, 0.02, 0.5, 0.08, 0.95, 0.5, 0.08, 0.95, 1.57, 1.57, 1.57, 1.57, 0.2],
  bow:      [0.9, 0.7, 0.25, 0.75, 0.04, 0.35, 0.75, 0.04, 0.35, 0.12, 0.22, 0.12, 0.22, 0.2],
  deepbow:  [0.86, 1.1, 0.2, 1.2, 0.04, 0.2, 1.2, 0.04, 0.2, 0.25, 0.4, 0.25, 0.4, 0.4],
  raise:    [0.92, -0.06, -0.3, 2.35, 0.42, 0.55, 2.35, 0.42, 0.55, 0, 0, 0, 0, 1.0],
  announce: [0.92, -0.02, -0.12, 0.5, 0.15, 1.5, 2.0, 0.3, 0.15, 0, 0, 0, 0, 0.5],
  offer:    [0.92, 0.12, 0.12, 1.15, 0.06, 0.45, 1.15, 0.06, 0.45, 0, 0, 0, 0, 0.9],
  hold:     [0.92, 0.02, 0.05, 0.1, 0.1, 0.2, 1.2, 0.1, 0.45, 0, 0, 0, 0, 0.2],
  look:     [0.92, -0.08, -0.45, 0.06, 0.12, 0.12, 0.06, 0.12, 0.12, 0, 0, 0, 0, 0],
  fear:     [0.88, -0.1, -0.4, 0.9, 0.3, 1.2, 0.9, 0.3, 1.2, 0.1, 0.2, 0.1, 0.2, 0.6],
};
interface AkLook {
  skin: string; cloth?: 'kilt' | 'robe'; robe?: number; head?: string; long?: number; beard?: string; collar?: boolean;
  leopard?: boolean; female?: boolean; kid?: boolean; top?: boolean; belly?: number; mat?: THREE.Material; eyeMat?: boolean; seed?: number; censer?: boolean; sash?: string;
}
interface AkPose { t: number; pose?: string; from?: string; k?: number; phase?: number; look?: number; nod?: number; blink?: boolean; armL?: number[]; }
const akPerson = (L: AkLook) => {
  const S = L.mat, sk = S || akSkin(L.skin), lin = S || akLinen(), gold = S || akGold(), fem = !!L.female, kid = !!L.kid;
  const dark = S || p3Std('#141014', 0.5), lips = S || p3Std(fem ? '#8f3b33' : '#7a3a2c', 0.45), white = S || p3Std('#f2ece0', 0.3), iris = S || p3Std('#2a1a10', 0.25);
  const blue = S || p3Shader(new THREE.MeshStandardMaterial({ color: '#2346a8', roughness: 0.35, metalness: 0.15, envMapIntensity: 0.9 }), 'ak-blue', { bump: 0.004, color: `
    vec3 v = p3V(vec2(atan(p3Pos.x, p3Pos.z) * 9.0, p3Pos.y * 60.0)); float dot0 = smoothstep(0.22, 0.16, v.x);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.72, 0.3), dot0 * 0.9); p3Ht = dot0;` });
  const root = p3Group(), pel = p3Group(); root.add(pel);
  const shW = fem ? 0.165 : kid ? 0.15 : 0.205, waist = fem ? 0.115 : 0.135, belly = L.belly ?? 0;
  // pelvis and torso
  pel.add(p3Mesh(new THREE.SphereGeometry(1, 32, 20), L.cloth === 'robe' ? lin : sk, { p: [0, -0.01, 0], s: [fem ? 0.16 : 0.152, 0.1, 0.105] }));
  const spine = p3Group(); spine.position.y = 0.05; pel.add(spine);
  // torso: an elliptic column reshaped by height (hips -> waist -> ribcage -> chest -> shoulders), flat shoulder line
  const torsoGeo = new THREE.CylinderGeometry(1, 1, 0.54, 48, 28), tp = torsoGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), h = (y + 0.27) / 0.54;
    const wx = p3Lerp(waist, shW, p3Smoothstep(0.12, 0.78, h)) * (1 - p3Smoothstep(0.88, 1.0, h) * 0.3) * (1 + 0.06 * Math.exp(-(((h - 0.02) / 0.1) ** 2)));
    const front = z > 0 ? 1 : 0;
    const dz = 0.098 + (fem ? 0.01 : 0.018) * Math.exp(-(((h - 0.7) / 0.13) ** 2)) * front + belly * 0.028 * Math.exp(-(((h - 0.22) / 0.16) ** 2)) * front - 0.012 * Math.exp(-(((h - 0.45) / 0.1) ** 2)) * (1 - front);
    tp.setXYZ(i, x * wx, y + 0.27, z * dz * (1 - p3Smoothstep(0.9, 1.0, h) * 0.15));
  }
  torsoGeo.computeVertexNormals();
  spine.add(p3Mesh(new THREE.SphereGeometry(1, 32, 16), L.top ? lin : sk, { p: [0, 0.525, -0.005], s: [shW * 0.72, 0.045, 0.085] }));   // trapezius over the shoulder line
  spine.add(p3Mesh(torsoGeo, L.top ? lin : sk));
  if (fem && !S) for (const s of [-1, 1]) spine.add(p3Mesh(new THREE.SphereGeometry(0.045, 20, 14), L.top ? lin : sk, { p: [s * 0.06, 0.36, 0.085], s: [1, 0.9, 0.7] }));
  if (L.sash && !S) spine.add(p3Mesh(new THREE.CylinderGeometry(waist + 0.012, waist + 0.016, 0.06, 32, 1, true), p3Std(L.sash, 0.7), { p: [0, 0.03, 0], s: [1, 1, 0.82] }));
  // collar (usekh): bands of gold, lapis, carnelian, turquoise
  if (L.collar) {
    const ctex = akTex('collar', 128, 512, (c) => {
      const bands = ['#e9b44c', '#1f3f9a', '#e9b44c', '#b4392a', '#2fa39a', '#e9b44c', '#1f3f9a', '#b4392a', '#e9b44c'];
      bands.forEach((b, i) => { c.fillStyle = b; c.fillRect(0, i * 52, 128, 52); c.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = 0; x < 128; x += 8) c.fillRect(x, i * 52, 2, 52); c.fillStyle = 'rgba(255,240,200,0.5)'; c.fillRect(0, i * 52, 128, 4); });
      c.fillStyle = '#e9b44c'; for (let x = 0; x < 128; x += 16) { c.beginPath(); c.ellipse(x + 8, 486, 6, 14, 0, 0, Math.PI * 2); c.fill(); }
    });
    const cm = S || new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.35, metalness: 0.5, envMapIntensity: 1.0, side: THREE.DoubleSide });
    spine.add(p3Mesh(new THREE.CylinderGeometry(0.065, shW + 0.035, 0.13, 48, 1, true), cm, { p: [0, 0.47, 0.005], s: [1, 1, 0.72] }));
  }
  if (L.leopard && !S) {
    const lp = p3Shader(new THREE.MeshStandardMaterial({ color: '#c98f45', roughness: 0.85, side: THREE.DoubleSide }), 'ak-leopard', { bump: 0.01, color: `
      vec3 v = p3V(p3Pos.xy * 16.0 + p3Pos.z * 9.0); float ring = smoothstep(0.1, 0.17, v.x) * smoothstep(0.32, 0.24, v.x);
      float spot = smoothstep(0.2, 0.12, v.x) * step(0.6, v.z);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.08, 0.05), max(ring, spot)); p3Ht = ring;` });
    spine.add(p3Mesh(new THREE.SphereGeometry(1, 40, 28, 0, Math.PI * 2, 0.15 * Math.PI, 0.6 * Math.PI), lp, { p: [0.01, 0.3, 0.0], r: [0, 0, -0.42], s: [0.215, 0.26, 0.128] }));
  }
  // neck and head
  const neck = p3Group(); neck.position.y = 0.52; spine.add(neck);
  neck.add(p3Mesh(new THREE.CylinderGeometry(fem ? 0.044 : 0.056, fem ? 0.052 : 0.066, fem ? 0.14 : 0.11, 24), sk, { p: [0, 0.04, 0] }));
  const head = p3Group(); head.position.y = fem ? 0.1 : 0.08; neck.add(head);
  const lg = L.long ?? 0, hd = L.head || 'bald', animal = ['falcon', 'jackal', 'ibis'].includes(hd);
  const skullBack = kid ? 0.45 : hd === 'nefer' ? 0.12 : 0;
  if (!animal) {
    head.add(p3Mesh(p3Blob((x, y, z) => {
      const lower = y < 0 ? 1 + lg * 0.5 : 1, back = z < 0 && y > -0.2 ? 1 + skullBack * (y + 0.2) : 1;
      const jaw = y < -0.25 ? 1 - (-y - 0.25) * (0.5 + lg * 0.25) : 1;
      return [x * 0.092 * jaw, 0.11 + y * 0.122 * lower + (z < 0 && y > 0 ? skullBack * 0.05 * y : 0), z * 0.106 * back + (y < -0.5 && z > 0 ? 0.008 : 0)];
    }, undefined, 48, 36), sk));
    // face: kohl-lined almond eyes, brows, nose, lips, ears
    const mouthY = 0.052 - lg * 0.03, eyes: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const eg = p3Group(); eg.position.set(s * 0.036, 0.118, 0.086); head.add(eg); eyes.push(eg);
      eg.add(p3Mesh(new THREE.SphereGeometry(0.016, 24, 16), white, { s: [1.45, 0.7, 0.55] }));
      eg.add(p3Mesh(new THREE.SphereGeometry(0.0085, 16, 12), iris, { p: [0, 0, 0.006] }));
      if (!S) eg.add(p3Mesh(new THREE.SphereGeometry(0.0022, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), { p: [s * 0.003, 0.003, 0.0145] }));
      head.add(p3Mesh(new THREE.CapsuleGeometry(0.0022, 0.046, 4, 8), dark, { p: [s * 0.04, 0.1235, 0.09], r: [0, 0, Math.PI / 2 - s * 0.08] }));   // kohl
      head.add(p3Mesh(new THREE.CapsuleGeometry(0.003, 0.04, 4, 8), dark, { p: [s * 0.037, 0.142, 0.092], r: [0, 0, Math.PI / 2 + s * 0.12] }));   // brow
      head.add(p3Mesh(new THREE.SphereGeometry(1, 16, 12), sk, { p: [s * 0.091, 0.1, -0.005], s: [0.011, 0.027, 0.019] }));   // ear
    }
    head.add(p3Mesh(new THREE.SphereGeometry(1, 20, 14), sk, { p: [0, 0.088 - lg * 0.01, 0.103], r: [0.3, 0, 0], s: [0.014, 0.03, 0.018] }));   // nose
    head.add(p3Mesh(new THREE.SphereGeometry(1, 20, 12), lips, { p: [0, mouthY + 0.006, 0.097], s: [0.024 + lg * 0.003, 0.0075, 0.011] }));
    head.add(p3Mesh(new THREE.SphereGeometry(1, 20, 12), lips, { p: [0, mouthY - 0.005, 0.095], s: [0.022 + lg * 0.003, 0.0085, 0.011] }));
    (root as any).eyes = eyes;
    if (L.beard) head.add(p3Mesh(new THREE.CylinderGeometry(0.016, 0.011, 0.085, 16), S || p3Std(L.beard, 0.4, 0.3), { p: [0, -0.03 - lg * 0.05, 0.065], r: [0.25, 0, 0] }));
  } else {
    // animal heads of the gods (on a human body): falcon, jackal, ibis
    head.add(p3Mesh(new THREE.SphereGeometry(0.1, 32, 24), sk, { p: [0, 0.11, 0], s: [0.9, 1, 1.05] }));
    if (hd === 'falcon') head.add(p3Mesh(new THREE.ConeGeometry(0.035, 0.09, 16), sk, { p: [0, 0.08, 0.12], r: [1.9, 0, 0] }));
    if (hd === 'jackal') { head.add(p3Mesh(new THREE.ConeGeometry(0.05, 0.16, 16), sk, { p: [0, 0.07, 0.15], r: [1.75, 0, 0] })); for (const s of [-1, 1]) head.add(p3Mesh(new THREE.ConeGeometry(0.03, 0.12, 12), sk, { p: [s * 0.05, 0.23, -0.01], r: [0, 0, -s * 0.15], s: [1, 1, 0.5] })); }
    if (hd === 'ibis') head.add(p3Tube([[0, 0.1, 0.07], [0, 0.07, 0.17], [0, 0.0, 0.25], [0, -0.09, 0.27]], 0.014, sk, 16));
    for (const s of [-1, 1]) head.add(p3Mesh(new THREE.SphereGeometry(0.014, 12, 10), S || dark, { p: [s * 0.06, 0.135, 0.07] }));
  }
  // headwear
  const wig = (col: THREE.Material) => { head.add(p3Mesh(new THREE.SphereGeometry(0.118, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), col, { p: [0, 0.12, -0.012], s: [1.02, 1.05, 1.06] })); for (const s of [-1, 1]) head.add(p3Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), col, { p: [s * 0.09, 0.0, 0.045], r: [0.08, 0, s * 0.05] })); };
  const uraeus = (y: number, z: number) => { const g = p3Group(p3Tube([[0, -0.02, -0.01], [0, 0.0, 0.012], [0, 0.025, 0.005], [0, 0.042, 0.012]], 0.007, gold, 12), p3Mesh(new THREE.SphereGeometry(0.016, 16, 12), gold, { p: [0, 0.035, 0.012], s: [1, 1.2, 0.45] })); g.position.set(0, y, z); head.add(g); };
  if (hd === 'blue') {   // khepresh, the blue crown, rising to the back
    const cr = p3Mesh(p3Blob((x, y, z) => { const up = Math.max(0, y); return [x * (0.105 + up * 0.02), 0.05 + y * 0.09 + up * 0.05, z * 0.12 - up * 0.06]; }, undefined, 48, 36), blue, { p: [0, 0.215, -0.03], r: [-0.4, 0, 0] });
    head.add(cr); uraeus(0.178, 0.1);
    head.add(p3Mesh(new THREE.TorusGeometry(0.1, 0.007, 8, 48), gold, { p: [0, 0.165, -0.005], r: [Math.PI / 2 - 0.2, 0, 0], s: [1, 1.12, 1] }));
  }
  if (hd === 'nefer') {   // Nefertiti's flat-topped blue crown with a gold band
    head.add(p3Mesh(new THREE.CylinderGeometry(0.128, 0.098, 0.2, 48), blue, { p: [0, 0.255, -0.045], r: [-0.42, 0, 0] }));
    head.add(p3Mesh(new THREE.CylinderGeometry(0.105, 0.1, 0.022, 48, 1, true), gold, { p: [0, 0.185, -0.012], r: [-0.42, 0, 0] }));
    uraeus(0.19, 0.098);
  }
  if (hd === 'nemes') {   // striped royal headcloth with lappets
    const nm = S || p3Shader(new THREE.MeshStandardMaterial({ color: '#e7b44e', roughness: 0.45, metalness: 0.35 }), 'ak-nemes', { color: `float st = step(0.5, fract(p3Pos.y * 34.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.2, 0.55), st);` });
    head.add(p3Mesh(new THREE.SphereGeometry(0.122, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), nm, { p: [0, 0.12, -0.01], s: [1.06, 1.1, 1.08] }));
    for (const s of [-1, 1]) head.add(p3Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.025), nm, { p: [s * 0.1, -0.02, 0.05], r: [0.1, 0, s * 0.18] }));
    head.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 24), nm, { p: [0, -0.02, -0.09], r: [0.25, 0, 0] }));
    uraeus(0.16, 0.112);
  }
  if (hd === 'plumes') { wig(S || dark); head.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 32), gold, { p: [0, 0.24, -0.01] })); for (const s of [-1, 1]) head.add(p3Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.025), S || gold, { p: [s * 0.032, 0.52, -0.01], s: [1, 1, 1] })); }
  if (hd === 'hathor') { wig(S || dark); const hm = S || gold; head.add(p3Mesh(new THREE.TorusGeometry(0.11, 0.012, 8, 32, Math.PI), hm, { p: [0, 0.27, -0.01] })); head.add(p3Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 32), S || p3Std('#c0392b', 0.4), { p: [0, 0.3, -0.01], r: [Math.PI / 2, 0, 0] })); }
  if (animal) { wig(S || p3Std('#1f3c8a', 0.4)); if (hd === 'falcon') head.add(p3Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 32), S || p3Std('#c0392b', 0.4), { p: [0, 0.32, -0.01], r: [Math.PI / 2, 0, 0] })); }
  if (kid && !S) head.add(p3Tube([[-0.08, 0.2, -0.02], [-0.11, 0.1, 0.0], [-0.1, 0.0, 0.03], [-0.085, -0.06, 0.05]], 0.016, dark, 16));   // sidelock of youth
  // arms: shoulder, elbow, wrist, hand with thumb
  const armR = fem || kid ? 0.82 : 1;
  const arm = (s: number) => {
    const sh = p3Group(); sh.position.set(s * (shW - 0.015), 0.465, 0); spine.add(sh);
    sh.add(p3Mesh(new THREE.SphereGeometry(0.064 * armR, 24, 16), sk, { s: [1, 1.15, 1.05] }), akTaper(0.054 * armR, 0.04 * armR, 0.29, sk));
    if (!S && !kid) sh.add(p3Mesh(new THREE.TorusGeometry(0.044 * armR, 0.008, 8, 24), gold, { p: [0, -0.1, 0], r: [Math.PI / 2, 0, 0] }));
    const el = p3Group(); el.position.y = -0.29; sh.add(el);
    el.add(p3Mesh(new THREE.SphereGeometry(0.04 * armR, 16, 12), sk), akTaper(0.043 * armR, 0.029 * armR, 0.26, sk));
    if (!S && !kid) el.add(p3Mesh(new THREE.CylinderGeometry(0.031, 0.034, 0.05, 24), gold, { p: [0, -0.22, 0] }));
    const wr = p3Group(); wr.position.y = -0.26; el.add(wr);
    wr.add(p3Mesh(new THREE.RoundedBoxGeometry(0.03, 0.095, 0.07, 3, 0.012), sk, { p: [0, -0.052, 0.005] }));
    wr.add(p3Mesh(new THREE.CapsuleGeometry(0.011, 0.035, 4, 8), sk, { p: [0, -0.03, 0.04], r: [0.5, 0, 0] }));
    return { sh, el, wr, s };
  };
  const arms = [arm(1), arm(-1)];
  // legs: hip, knee, ankle, foot
  const leg = (s: number) => {
    const hp = p3Group(); hp.position.set(s * 0.085, -0.03, 0); pel.add(hp);
    hp.add(akTaper(fem ? 0.075 : 0.083, 0.052, 0.44, sk));
    const kn = p3Group(); kn.position.y = -0.44; hp.add(kn);
    kn.add(p3Mesh(new THREE.SphereGeometry(0.052, 16, 12), sk), akTaper(0.054, 0.032, 0.42, sk), p3Mesh(new THREE.SphereGeometry(0.05, 16, 12), sk, { p: [0, -0.12, -0.012], s: [0.95, 1.6, 0.95] }));
    const an = p3Group(); an.position.y = -0.42; kn.add(an);
    an.add(p3Mesh(new THREE.RoundedBoxGeometry(0.075, 0.05, 0.22, 3, 0.02), sk, { p: [0, -0.022, 0.06] }));
    return { hp, kn, an };
  };
  const legs = [leg(1), leg(-1)];
  // clothes
  let kilt: THREE.Object3D | null = null, lap: THREE.Object3D | null = null, robe: THREE.Object3D | null = null;
  if (L.cloth === 'kilt') {
    kilt = p3Group(p3Mesh(new THREE.CylinderGeometry(0.152, 0.205, 0.34, 64, 1, true), lin, { p: [0, -0.15, 0], s: [1, 1, 0.85] }),
      p3Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.012), S || gold, { p: [0, -0.15, 0.162], r: [-0.12, 0, 0] }));
    pel.add(kilt);
    pel.add(p3Mesh(new THREE.TorusGeometry(0.152, 0.014, 10, 48), gold, { p: [0, 0.02, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.85, 1] }));
    lap = p3Mesh(new THREE.RoundedBoxGeometry(0.34, 0.04, 0.4, 3, 0.015), lin, { p: [0, 0.01, 0.2] }); pel.add(lap);
  }
  if (L.cloth === 'robe') {
    const len = L.robe ?? 0.9;
    robe = p3Mesh(new THREE.CylinderGeometry(0.155, fem ? 0.235 : 0.215, len, 64, 1, true), lin, { p: [0, 0.04 - len / 2, 0], s: [1, 1, 0.88] }); pel.add(robe);
  }
  // censer (priests): a bronze arm with a cup of burning incense in front of the right hand
  let cup: THREE.Object3D | null = null;
  if (L.censer) { const r = arms[1].wr; r.add(p3Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 10), akBronze(), { p: [0, -0.26, 0.02] })); cup = p3Mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.035, 18), akBronze(), { p: [0, -0.46, 0.045], r: [Math.PI / 2, 0, 0] }); r.add(cup); const coal = akGlow('#ff7a2a', 0.12, 0.9); coal.position.set(0, -0.46, 0.065); r.add(coal); }
  const seed = L.seed ?? 1, rest = AK_POSES.stand;
  const J = new Array(14).fill(0);
  return Object.assign(root, {
    arms, legs, head, neck, spine, pel, cup,
    pose(p: AkPose) {
      const A = AK_POSES[p.pose || 'stand'], B = AK_POSES[p.from || p.pose || 'stand'], k = p3Smooth(p3Clamp(p.k ?? 1));
      for (let i = 0; i < 14; i++) J[i] = p3Lerp(B[i], A[i], k);
      if (p.armL) for (let i = 0; i < 3; i++) J[3 + i] = p.armL[i];
      const t = p.t, br = Math.sin(t * 1.6 + seed) * 0.012;
      if (p.phase !== undefined) {   // walking
        const ph = p.phase, sw = Math.sin(ph) * 0.36;
        J[9] += sw; J[11] -= sw; J[10] += Math.max(0, Math.sin(ph - 1.2)) * 0.7; J[12] += Math.max(0, -Math.sin(ph - 1.2)) * 0.7;
        if ((p.pose || 'stand') === 'stand') { J[3] -= sw * 0.7; J[6] += sw * 0.7; J[5] += 0.15; J[8] += 0.15; }
        J[0] += Math.abs(Math.cos(ph)) * 0.02 - 0.015;
      }
      pel.position.y = J[0]; spine.rotation.x = J[1] + br; neck.rotation.x = J[2] - br * 0.5 + (p.nod ?? 0);
      head.rotation.y = (p.look ?? 0) * 0.6 + Math.sin(t * 0.7 + seed * 2) * 0.03;
      for (const a of arms) {
        const s = a.s, o = s > 0 ? 0 : 3;
        a.sh.rotation.set(-J[3 + o], 0, s * J[4 + o]); a.el.rotation.set(-J[5 + o], 0, 0); a.wr.rotation.set(-J[13] * (J[3 + o] > 1.8 ? 1 : 0.4), 0, 0);
      }
      [[9, 10], [11, 12]].forEach(([h, kk], i) => { const g = legs[i]; g.hp.rotation.x = -J[h]; g.kn.rotation.x = J[kk]; g.an.rotation.x = J[h] - J[kk]; });
      const sit = p3Clamp((0.92 - J[0]) / 0.42);
      if (kilt) { kilt.scale.y = 1 - sit * 0.6; kilt.position.y = sit * 0.06; }
      if (lap) lap.visible = sit > 0.5;
      if (robe) robe.scale.x = 1 + Math.abs(J[9] - J[11]) * 0.15;
      const eyes = (root as any).eyes as THREE.Group[] | undefined;
      if (eyes) { const ph = ((t + seed * 1.37) % 3.9) / 3.9, bl = p.blink === false ? 0 : ph < 0.035 ? 1 : 0; for (const e of eyes) e.scale.y = bl ? 0.08 : 1; }
    },
  });
};
type AkBody = ReturnType<typeof akPerson>;

// ---- the cast
const AK_SKIN_M = '#7e4a30', AK_SKIN_F = '#a36c48';
const akAkhenaten = () => akPerson({ skin: AK_SKIN_M, cloth: 'kilt', head: 'blue', long: 1, beard: '#1d2f74', collar: true, belly: 0.6, seed: 3 });
const akNefertiti = () => akPerson({ skin: AK_SKIN_F, cloth: 'robe', robe: 0.94, head: 'nefer', female: true, top: true, collar: true, sash: '#b3342a', long: 0.2, seed: 5 });
const akDaughter = (i: number) => { const g = akPerson({ skin: AK_SKIN_F, cloth: 'robe', robe: 0.88, head: 'bald', female: true, kid: true, top: true, long: 0.3, seed: 8 + i }); g.scale.setScalar(0.56 + i * 0.06); return g; };
const akOldKing = () => akPerson({ skin: '#764329', cloth: 'kilt', head: 'nemes', beard: '#1d2f74', collar: true, seed: 11 });
const akPriest = (i: number, lead = false) => akPerson({ skin: i % 2 ? '#74422a' : '#83502f', cloth: 'robe', robe: 0.74, head: 'bald', leopard: lead, censer: true, seed: 20 + i * 3 });
const akGod = (head: string, mat: THREE.Material, i: number) => akPerson({ skin: '#000', cloth: 'kilt', head, beard: head === 'plumes' ? '#000' : undefined, mat, seed: 40 + i });

// ================= props =================
const akAnkh = (mat: THREE.Material, s = 1) => { const g = p3Group(p3Mesh(new THREE.TorusGeometry(0.035, 0.01, 10, 28), mat, { p: [0, 0.075, 0], s: [0.85, 1.25, 1] }), p3Mesh(new THREE.BoxGeometry(0.016, 0.11, 0.014), mat, { p: [0, -0.02, 0] }), p3Mesh(new THREE.BoxGeometry(0.1, 0.016, 0.014), mat, { p: [0, 0.03, 0] })); g.scale.setScalar(s); return g; };
// Aten: a sun disc whose rays end in small hands; some hold the ankh. pose(k: rays grow 0..1, aims: points the ankh-rays reach)
const akAten = (R = 1) => {
  const g = p3Group();
  const disc = p3Mesh(new THREE.CylinderGeometry(R, R, 0.12 * R, 64), new THREE.MeshStandardMaterial({ color: '#ffc24a', emissive: '#ff9f1a', emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.3 }), { r: [Math.PI / 2, 0, 0], shadow: false });
  g.add(disc);
  const halo = [akGlow('#ffb347', R * 4.5, 0.7), akGlow('#ff8a2a', R * 10, 0.35), akGlow('#fff1c8', R * 2.6, 0.8)]; halo.forEach((h) => g.add(h));
  const uM = new THREE.MeshStandardMaterial({ color: '#ffc85a', emissive: '#ff9a2a', emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.3 });
  const rays: { grp: THREE.Group; rod: THREE.Mesh; hand: THREE.Group; ankh: boolean }[] = [];
  const rayM = new THREE.MeshStandardMaterial({ color: '#ffb23a', emissive: '#ff9a20', emissiveIntensity: 1.4, metalness: 0.4, roughness: 0.35 });
  for (let i = 0; i < 15; i++) {
    const grp = p3Group(); g.add(grp);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * R, 0.022 * R, 1, 8), rayM); rod.position.y = -0.5; grp.add(rod);
    const ankh = i === 6 || i === 8;
    const hand = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(0.06, 0.09, 0.022, 2, 0.01), uM), p3Mesh(new THREE.CapsuleGeometry(0.01, 0.03, 4, 8), uM, { p: [0.035, 0.0, 0.0], r: [0, 0, 0.6] }));
    if (ankh) { const a = akAnkh(uM, 1.1); a.position.set(0, -0.11, 0.01); hand.add(a); }
    grp.add(hand); rays.push({ grp, rod, hand, ankh });
  }
  return Object.assign(g, { disc, halo, pose(k: number, t: number, len = 3, aims: Vec3[] = []) {
    const base = new THREE.Vector3(); g.updateMatrixWorld(true); g.getWorldPosition(base);
    rays.forEach((r, i) => {
      const a = (i / 14 - 0.5) * 2.4, sway = Math.sin(t * 1.3 + i) * 0.015;
      let dir = new THREE.Vector3(Math.sin(a), -Math.cos(a), 0.18 + 0.12 * Math.sin(i * 2.3)).normalize(), L = len * (0.8 + 0.25 * Math.cos(i * 1.7));
      const aim = r.ankh ? aims[i === 6 ? 0 : 1] : undefined;
      if (aim) { const v = new THREE.Vector3(...aim).sub(base).divideScalar(g.scale.x); L = v.length() - 0.1; dir = v.normalize(); }
      r.grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); r.grp.rotation.z += sway;
      const kk = p3Clamp(k * 1.25 - i * 0.012), l = Math.max(0.001, L * kk);
      r.rod.scale.y = l; r.rod.position.y = -l / 2; r.hand.position.y = -l - 0.04; r.hand.visible = kk > 0.6; r.grp.visible = kk > 0.01;
    });
    halo[0].material.opacity = 0.75 + 0.08 * Math.sin(t * 2.2);
  } });
};
// offerings: wheat sheaf (fields), a long-horned bull statuette (cattle), gold (ingots and vessels)
const akWheat = () => {
  const stalk = p3Std('#d9b45a', 0.7), ear = p3Shader(new THREE.MeshStandardMaterial({ color: '#e2b84f', roughness: 0.75 }), 'ak-ear', { bump: 0.02, color: `float g = step(0.5, fract(p3Pos.y * 60.0)); diffuseColor.rgb *= 0.8 + 0.3 * g; p3Ht = g;` });
  const g = p3Group(), r = p3Rnd(5);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = r() * 0.06, tilt = 0.05 + d * 2.5; const s = p3Group(p3Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.7, 6), stalk, { p: [0, 0.35, 0] }), p3Mesh(new THREE.SphereGeometry(0.014, 10, 8), ear, { p: [0, 0.74, 0], s: [1, 4.5, 1] })); s.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); s.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); g.add(s); }
  g.add(p3Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 24), p3Std('#8e2a1e', 0.6), { p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] }));
  return g;
};
const akBull = () => {
  const hide = p3Shader(new THREE.MeshStandardMaterial({ color: '#efe3cf', roughness: 0.6 }), 'ak-hide', { bump: 0.01, color: `float s = smoothstep(0.5, 0.6, p3F(p3Pos.xz * 6.0 + p3Pos.y * 4.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.1, 0.07), s); p3Ht = s;` });
  const g = p3Group(p3Mesh(p3Blob((x, y, z) => [x * 0.36 * (1 + 0.15 * Math.max(0, x)), y * 0.17 * (1 + 0.2 * Math.max(0, x)), z * 0.15], undefined, 40, 28), hide, { p: [0, 0.42, 0] }));
  for (const [x, z] of [[0.24, 0.08], [0.24, -0.08], [-0.24, 0.08], [-0.24, -0.08]]) { const lg = akTaper(0.04, 0.025, 0.3, hide); lg.position.set(x, 0.15, z); g.add(lg); }
  const hd = p3Mesh(p3Blob((x, y, z) => [x * 0.13, y * 0.08, z * 0.075], undefined, 24, 18), hide, { p: [0.46, 0.52, 0], r: [0, 0, -0.5] }); g.add(hd);
  for (const s of [-1, 1]) g.add(p3Tube([[0.44, 0.6, s * 0.04], [0.44, 0.68, s * 0.14], [0.46, 0.8, s * 0.17], [0.44, 0.88, s * 0.12]], 0.014, p3Std('#e8dcc0', 0.4), 14));
  g.add(p3Tube([[-0.36, 0.5, 0], [-0.42, 0.35, 0], [-0.4, 0.18, 0]], 0.012, hide, 10));
  g.children.forEach((c) => { c.castShadow = true; });
  return g;
};
const akGoldPile = () => {
  const gm = akGold(), g = p3Group(), r = p3Rnd(11);
  for (let i = 0; i < 9; i++) { const row = Math.floor(i / 3), col = i % 3; g.add(p3Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.08), gm, { p: [-0.18 + col * 0.18 + (row % 2) * 0.05, 0.03 + row * 0.062, (r() - 0.5) * 0.04], r: [0, (r() - 0.5) * 0.3, 0] })); }
  const prof = [[0, 0], [0.07, 0.01], [0.1, 0.08], [0.06, 0.18], [0.04, 0.24], [0.06, 0.28]].map(([x, y]) => new THREE.Vector2(x, y));
  for (const [x, z] of [[0.32, 0.05], [-0.34, -0.02], [0.05, -0.16]]) g.add(p3Mesh(new THREE.LatheGeometry(prof, 32), gm, { p: [x, 0, z] }));
  return g;
};
// gilded throne with lion legs, on a stepped dais
const akThrone = () => {
  const gm = akGold(), st = akStone('#cdb089'), g = p3Group();
  g.add(p3Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.8), st, { p: [0, 0.08, 0] }), p3Mesh(new THREE.BoxGeometry(1.8, 0.16, 1.3), st, { p: [0, 0.24, -0.1] }));
  const seat = p3Group(); seat.position.set(0, 0.32, -0.15); g.add(seat);
  seat.add(p3Mesh(new THREE.RoundedBoxGeometry(0.62, 0.07, 0.56, 3, 0.02), gm, { p: [0, 0.41, 0] }));
  seat.add(p3Mesh(new THREE.RoundedBoxGeometry(0.62, 0.7, 0.06, 3, 0.02), gm, { p: [0, 0.8, -0.27] }));
  seat.add(p3Mesh(new THREE.RoundedBoxGeometry(0.5, 0.06, 0.08, 3, 0.02), new THREE.MeshStandardMaterial({ color: '#2346a8', roughness: 0.4 }), { p: [0, 0.95, -0.235] }));
  for (const s of [-1, 1]) {
    seat.add(p3Mesh(new THREE.RoundedBoxGeometry(0.05, 0.22, 0.5, 2, 0.015), gm, { p: [s * 0.3, 0.55, 0] }));
    for (const z of [-0.22, 0.22]) { seat.add(akTaper(0.03, 0.022, 0.38, gm).translateX(s * 0.26).translateY(0.4).translateZ(z)); seat.add(p3Mesh(new THREE.SphereGeometry(0.04, 16, 12), gm, { p: [s * 0.26, 0.025, z + 0.02], s: [1, 0.6, 1.4] })); }
  }
  seat.add(p3Mesh(new THREE.RoundedBoxGeometry(0.6, 0.08, 0.32, 3, 0.02), gm, { p: [0, 0.06, 0.48] }));   // footstool
  return Object.assign(g, { seat });
};
// cartouche on a wall: 'old' name (stone) -> chiselled -> 'new' name (gold, with the sun)
const akCartouche = () => {
  const draw = (gold: boolean, glyphs: string[]) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#d4b483'; c.fillRect(0, 0, 512, 1024); const r = p3Rnd(gold ? 3 : 4);
    for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(${100 + r() * 100},${70 + r() * 70},${40 + r() * 40},0.12)`; c.fillRect(r() * 512, r() * 1024, 2, 2); }
    c.lineWidth = 18; c.strokeStyle = gold ? '#e7a93a' : '#7a5530'; c.beginPath(); c.ellipse(256, 470, 190, 420, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = gold ? '#e7a93a' : '#7a5530'; c.fillRect(70, 905, 372, 18);
    glyphs.forEach((k, i) => { c.fillStyle = gold ? (i % 2 ? '#c8862a' : '#f0b848') : (i % 2 ? '#2a4f8a' : '#8e2a1e'); akGlyph(c, k, 166, 110 + i * 150, 180); });
  };
  const mOld = akTex('cart-old', 512, 1024, draw(false, ['reed', 'board', 'water', 'eye', 'seated'])), mNew = akTex('cart-new', 512, 1024, draw(true, ['sun', 'ankh', 'reed', 'feather', 'sun']));
  const bump = akTex('cart-b', 512, 1024, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 1024); c.lineWidth = 18; c.strokeStyle = '#666'; c.beginPath(); c.ellipse(256, 470, 190, 420, 0, 0, Math.PI * 2); c.stroke(); }, false);
  const crack = akTex('cart-crack', 512, 1024, (c) => { c.clearRect(0, 0, 512, 1024); const r = p3Rnd(9); c.strokeStyle = 'rgba(40,25,12,0.9)'; c.lineWidth = 5; for (let i = 0; i < 16; i++) { let x = 120 + r() * 270, y = 80 + r() * 800; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } c.fillStyle = 'rgba(160,120,80,0.75)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(120 + r() * 270, 80 + r() * 800, 8 + r() * 26, 0, Math.PI * 2); c.fill(); } });
  const face = new THREE.MeshStandardMaterial({ map: mOld, bumpMap: bump, bumpScale: 2, roughness: 0.85 });
  const glowM = new THREE.MeshBasicMaterial({ map: mNew, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const crackM = new THREE.MeshBasicMaterial({ map: crack, transparent: true, opacity: 0, depthWrite: false });
  const g = p3Group(p3Mesh(new THREE.PlaneGeometry(1.0, 2.0), face, { shadow: false }), p3Mesh(new THREE.PlaneGeometry(1.0, 2.0), crackM, { p: [0, 0, 0.003], shadow: false }), p3Mesh(new THREE.PlaneGeometry(1.0, 2.0), glowM, { p: [0, 0, 0.006], shadow: false }));
  const chips = p3Swarm(60, new THREE.DodecahedronGeometry(0.02, 0), akStone('#c9a875'), true); g.add(chips);
  return Object.assign(g, { set(state: number, t: number, tc: number) {
    // state: 0 old, 1 cracked, 2 new (fractions blend)
    face.map = state >= 1.5 ? mNew : mOld; face.emissive = new THREE.Color('#ff9a30'); face.emissiveIntensity = state >= 1.5 ? 0.25 * p3Clamp((state - 1.5) * 2) : 0;
    crackM.opacity = state < 1.5 ? p3Clamp(state) : p3Clamp(2 - (state - 1.5) * 4);
    glowM.opacity = state >= 1.5 ? 0.7 * p3Clamp((state - 1.5) * 2) * (0.85 + 0.15 * Math.sin(t * 4)) : 0;
    const r = p3Rnd(31);
    for (let i = 0; i < 60; i++) { const dt = t - tc - r() * 0.25, vx = (r() - 0.5) * 1.6, vy = r() * 1.2, vz = 0.6 + r() * 1.2, x0 = (r() - 0.5) * 0.6, y0 = (r() - 0.5) * 1.6;
      if (dt < 0 || dt > 1.6) chips.hide(i); else chips.put(i, x0 + vx * dt, y0 + vy * dt - 4.9 * dt * dt, 0.02 + vz * dt, 0.6 + r(), 0.6 + r(), 0.6 + r(), dt * 7, dt * 5, 0); }
    chips.done();
  } });
};
// oil lamp on a stand (bronze), with a living flame and its own light
const akLamp = (scene: THREE.Scene, p: Vec3, intensity = 6) => {
  const g = p3Group(akTaper(0.03, 0.05, 1.1, akBronze()).translateY(1.1), p3Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.08, 24), akBronze(), { p: [0, 1.12, 0] }));
  const flame = p3Mesh(new THREE.ConeGeometry(0.035, 0.16, 16), new THREE.MeshBasicMaterial({ color: '#ffcf7a', toneMapped: false }), { p: [0, 1.25, 0], shadow: false });
  const glow = akGlow('#ff9a3a', 0.9, 0.85); glow.position.set(0, 1.26, 0);
  const L = new THREE.PointLight('#ff9b4a', intensity, 14, 1.6); L.position.set(0, 1.4, 0);
  g.add(flame, glow, L); g.position.set(...p); scene.add(g);
  return Object.assign(g, { tick(t: number, k = 1) { const f = 0.85 + 0.1 * Math.sin(t * 13 + p[0]) + 0.06 * Math.sin(t * 29 + p[2]); flame.scale.set(1, f * k, 1); glow.material.opacity = 0.8 * f * k; L.intensity = intensity * f * k; } });
};

// ================= the EXT set: the Nile valley =================
const AK_RIVER = `float akRiver(float z) { return 70.0 + 22.0 * sin(z / 95.0) + 10.0 * sin(z / 37.0 + 1.0); }`;
const akRiverX = (z: number) => 70 + 22 * Math.sin(z / 95) + 10 * Math.sin(z / 37 + 1);
const akPalmFrond = () => {
  const geo = new THREE.PlaneGeometry(0.7, 3.2, 6, 14), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i) + 1.6, u = y / 3.2, w = Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - u * 0.4); pos.setXYZ(i, -u * u * 1.6 + Math.abs(x) * 0.2, y, x * w * 1.2); }
  geo.computeVertexNormals(); return geo;
};
const akInit = (w: World) => {
  AK.r = w.renderer; const st = AK.st = p3Stage(w, { far: 6000, finish: { vignette: 0.48, sat: 1.18, curve: 0.38, grain: 0.008 } });
  const ext = st.scene; (ext as any).environmentIntensity = 0.4; ext.fog = new THREE.Fog('#e3b487', 260, 3200);
  // sky
  AK.skyU = { uSun: { value: new THREE.Vector3(-0.5, 0.26, -0.83).normalize() }, uDark: { value: 0 }, uWarm: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4500, 64, 32), p3Shader(new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }), 'ak-sky', { uniforms: AK.skyU, color: `
    vec3 d = normalize(p3World - cameraPosition); float h = d.y;
    vec3 zen = vec3(0.07, 0.17, 0.42), hor = vec3(1.0, 0.68, 0.4), low = vec3(0.86, 0.6, 0.4);
    vec3 col = mix(hor, zen, pow(smoothstep(0.0, 0.55, h), 0.55)); col = mix(low, col, smoothstep(-0.05, 0.02, h));
    float s = max(dot(d, normalize(uSun)), 0.0);
    col += vec3(1.0, 0.55, 0.2) * pow(s, 6.0) * 0.55 * uWarm + vec3(1.0, 0.8, 0.5) * pow(s, 60.0) * 0.6 + vec3(1.0, 0.95, 0.8) * smoothstep(0.9993, 0.9996, s) * 5.0;
    vec2 cp = d.xz / (h + 0.12) * 2.2; float cl = smoothstep(0.55, 0.85, p3F(cp * vec2(0.6, 2.4) + 3.0)) * smoothstep(0.02, 0.2, h);
    col = mix(col, vec3(1.0, 0.78, 0.6) * (0.8 + 0.4 * pow(s, 3.0)), cl * 0.45);
    col = mix(col, vec3(dot(col, vec3(0.3))) * vec3(0.35, 0.38, 0.52), uDark);
    diffuseColor.rgb = col;` }));
  sky.renderOrder = -10; ext.add(sky); AK.sky = sky;
  // light: low golden sun, sky fill
  AK.hemi = new THREE.HemisphereLight('#9cc1ff', '#c98f5a', 0.85); ext.add(AK.hemi);
  const sun = AK.sun = new THREE.DirectionalLight('#ffcf94', 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; ext.add(sun, sun.target);
  // ground: sand with dunes, the green fields along the Nile, the temple site
  const gU = { uT: P3_T };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000, 400, 400), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, envMapIntensity: 0.35 }), 'ak-ground', { uniforms: gU, bump: 0.05, glsl: AK_RIVER, vertex: `
    float wx = position.x, wz = -position.y; float d = abs(wx - akRiver(wz));
    float site = 1.0 - smoothstep(0.8, 1.3, length(vec2((wx + 30.0) / 120.0, (wz - 10.0) / 120.0)));
    float far = smoothstep(130.0, 320.0, d) * (1.0 - site);
    float dune = p3F(vec2(wx, wz) * 0.004) * 60.0 + p3N(vec2(wx * 0.02 + wz * 0.01, wz * 0.014)) * 9.0;
    transformed.z += dune * far - (1.0 - smoothstep(24.0, 32.0, d)) * 1.2;`, color: `
    float d = abs(p3World.x - akRiver(p3World.z));
    float site = 1.0 - smoothstep(0.8, 1.05, length(vec2((p3World.x + 30.0) / 120.0, (p3World.z - 10.0) / 120.0)));
    float rip = sin(p3World.x * 2.2 + p3World.z * 1.1 + p3N(p3World.xz * 0.25) * 6.0);
    float grain = p3N(p3World.xz * 45.0);
    vec3 sand = vec3(0.74, 0.52, 0.31) * (0.84 + 0.22 * p3F(p3World.xz * 0.03)) * (0.95 + 0.05 * rip) * (0.94 + 0.08 * grain);
    vec3 mud = vec3(0.34, 0.26, 0.17) * (0.9 + 0.2 * grain);
    float row = smoothstep(0.3, 0.7, fract(p3World.z * 0.045 + p3N(p3World.xz * 0.008) * 2.0 + floor(p3World.x / 40.0) * 0.37));
    vec3 green = mix(vec3(0.2, 0.33, 0.1), vec3(0.36, 0.45, 0.14), row * 0.6 + 0.2 * p3N(p3World.xz * 0.3)) * (0.75 + 0.35 * p3F(p3World.xz * 0.15)) * (0.92 + 0.1 * grain);
    float fld = smoothstep(31.0, 36.0, d) * (1.0 - smoothstep(105.0, 125.0, d + p3N(p3World.xz * 0.02) * 30.0));
    vec3 col = mix(mud, green, fld); col = mix(col, sand, smoothstep(105.0, 125.0, d + p3N(p3World.xz * 0.02) * 30.0));
    col = mix(col, sand * vec3(1.02, 0.98, 0.94), site);
    diffuseColor.rgb = col; p3Ht = rip * 0.3 * (1.0 - fld) + grain * 0.5;` }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ext.add(ground);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000, 1, 1), p3Shader(new THREE.MeshStandardMaterial({ color: '#2b6f78', roughness: 0.12, metalness: 0.2, envMapIntensity: 0.6 }), 'ak-water', { uniforms: { uT: P3_T }, bump: 0.25, glow: true, color: `
    vec2 q = p3World.xz; float n = p3N(q * 0.7 + vec2(uT * 0.5, uT * 0.9)) * 0.5 + p3N(q * 2.1 - vec2(uT * 1.1, uT * 0.4)) * 0.5;
    diffuseColor.rgb = mix(vec3(0.05, 0.15, 0.17), vec3(0.12, 0.26, 0.27), p3F(q * 0.015)); p3Ht = n;
    p3Glow = vec3(1.0, 0.75, 0.4) * smoothstep(0.82, 0.95, p3N(q * 3.0 + uT * 1.5)) * 0.25;` }));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.4; water.receiveShadow = true; ext.add(water);
  // the Theban hills and, far away on the horizon, pyramids
  const rock = p3Shader(new THREE.MeshStandardMaterial({ color: '#c58b58', roughness: 0.95 }), 'ak-rock', { bump: 0.06, color: `
    float strata = 0.5 + 0.5 * sin(p3World.y * 0.25 + p3N(p3World.xz * 0.01) * 4.0); float n = p3F(p3World.xz * 0.02 + p3World.y * 0.03);
    diffuseColor.rgb *= 0.75 + 0.2 * strata + 0.15 * n; p3Ht = strata * 0.5 + n * 0.5;` });
  const r = p3Rnd(17);
  for (let i = 0; i < 14; i++) { const x = -1600 + i * 240 + r() * 100, z = -900 - r() * 500, s = 160 + r() * 200; ext.add(p3Mesh(p3Blob((a, b, c) => [a, Math.max(-0.2, b) * (0.5 + 0.2 * Math.sin(a * 5 + i)) + 0.05 * p3Fbm3(a * 4, b * 4, c * 4 + i), c], undefined, 48, 24), rock, { p: [x, -10, z], s: [s * 1.5, s * 0.9, s] })); }
  const pyr = akStone('#e2c79b');
  for (const [x, z, s] of [[-1500, -2300, 230], [-1150, -2450, 205], [-900, -2550, 110]]) ext.add(p3Mesh(new THREE.ConeGeometry(s * 0.78, s, 4), pyr, { p: [x, s / 2 - 2, z], r: [0, Math.PI / 4, 0] }));
  // palms along the river banks (instanced: trunks and fronds)
  const frondM = p3Shader(new THREE.MeshStandardMaterial({ color: '#56762c', roughness: 0.7, side: THREE.DoubleSide }), 'ak-frond', { bump: 0.05, color: `
    float rib = smoothstep(0.03, 0.0, abs(p3Pos.x)); float leaf = 0.5 + 0.5 * sin(p3Pos.y * 60.0 + abs(p3Pos.x) * 30.0);
    diffuseColor.rgb *= (0.7 + 0.35 * leaf) * (1.0 + rib * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.52, 0.24), smoothstep(2.4, 3.2, p3Pos.y) * 0.6); p3Ht = leaf;` });
  const trunkM = p3Shader(new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.9 }), 'ak-trunk', { bump: 0.08, color: `float ring = 0.5 + 0.5 * sin(p3Pos.y * 9.0); diffuseColor.rgb *= 0.7 + 0.35 * ring; p3Ht = ring;` });
  const NP = 90, trunks = p3Swarm(NP, new THREE.CylinderGeometry(0.16, 0.24, 1, 10, 6), trunkM, true), fronds = p3Swarm(NP * 11, akPalmFrond(), frondM, true);
  AK.palms = [] as Vec3[];
  for (let i = 0; i < NP; i++) {
    const z = -400 + i * 9.5 + r() * 6, side = i % 2 ? 1 : -1, x = akRiverX(z) + side * (34 + r() * 22), h = 7 + r() * 6, lean = (r() - 0.5) * 0.25;
    trunks.put(i, x + lean * h * 0.5, h / 2, z, 1, h, 1, 0, 0, lean); AK.palms.push([x, h, z]);
    for (let j = 0; j < 11; j++) { const a = j * 0.754877 * Math.PI * 2 + i; fronds.put(i * 11 + j, x + lean * h, h, z, 1 + r() * 0.3, 1 + r() * 0.3, 1, 0, a, 0.9 + r() * 0.6); }
  }
  // fronds: tilt about z first, then yaw (Euler XYZ applies z, then y)
  trunks.done(); fronds.done(); ext.add(trunks, fronds);
  // mud-brick town by the temple
  const brick = p3Shader(new THREE.MeshStandardMaterial({ color: '#a07a55', roughness: 0.95 }), 'ak-brick', { bump: 0.03, color: `float n = p3F(p3World.xz * 0.5 + p3World.y); float b = step(0.08, fract(p3World.y * 6.0)) * step(0.06, fract(p3World.x * 3.0 + floor(p3World.y * 6.0) * 0.5 + p3World.z * 3.0)); diffuseColor.rgb *= (0.8 + 0.25 * n) * (0.85 + 0.15 * b); p3Ht = b;` });
  const houses = p3Swarm(150, new THREE.BoxGeometry(1, 1, 1), brick, true);
  for (let i = 0; i < 150; i++) { const x = -15 + (i % 10) * 6.5 + r() * 2, z = 100 + Math.floor(i / 10) * 7 + r() * 2; if (Math.abs(x - akRiverX(z)) < 40 || r() < 0.45) { houses.hide(i); continue; } const w0 = 2.6 + r() * 2.2, h0 = 2.0 + r() * 1.4; houses.put(i, x, h0 / 2, z, w0, h0, 3.5 + r() * 2.5, 0, (r() - 0.5) * 0.06, 0); }
  houses.done(); ext.add(houses);
  // ---- the temple (front faces +z): avenue, obelisks, colossi, pylon with flags, walls, the hall behind
  const relief = akRelief('pylon', 3, 4, 7), stone = akStone();
  const tower = (x: number) => {
    const geo = new THREE.BoxGeometry(14, 19, 6, 1, 1, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.84 + (x > 0 ? 1 : -1) * 0); p.setZ(i, p.getZ(i) * 0.7); }
    geo.computeVertexNormals();
    const m = p3Mesh(geo, relief, { p: [x, 9.5, 0] }); ext.add(m);
    ext.add(p3Mesh(new THREE.BoxGeometry(12.6, 1.1, 4.8), stone, { p: [x, 19.4, 0] }));
    for (const fx of [-3, 3]) { ext.add(p3Mesh(new THREE.CylinderGeometry(0.16, 0.22, 26, 10), p3Std('#6b4a2a', 0.8), { p: [x + fx, 13, 2.4] })); }
  };
  tower(-9.5); tower(9.5);
  ext.add(p3Mesh(new THREE.BoxGeometry(5.6, 14, 5), relief, { p: [0, 7, 0] }));
  ext.add(p3Mesh(new THREE.PlaneGeometry(3.2, 8.5), p3Std('#120b07', 1), { p: [0, 4.25, 2.52] }));
  ext.add(p3Mesh(new THREE.BoxGeometry(6.2, 1, 5.6), stone, { p: [0, 14.3, 0] }));
  // flags (red and white linen pennants that wave)
  const flagM = p3Shader(new THREE.MeshStandardMaterial({ color: '#b3342a', roughness: 0.8, side: THREE.DoubleSide }), 'ak-flag', { uniforms: { uT: P3_T }, vertex: `float u = position.x + 0.9; transformed.z += sin(u * 3.0 - uT * 6.0 + p3World.x) * 0.18 * u; transformed.y -= u * u * 0.08;`, color: `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.93, 0.85), step(0.5, fract(p3Pos.y * 1.4 + 0.25)));` });
  for (const x of [-12.5, -6.5, 6.5, 12.5]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.7, 12, 2), flagM); f.position.set(x + 0.9, 24.5, 2.4); f.castShadow = true; ext.add(f); }
  ext.add(p3Mesh(new THREE.BoxGeometry(70, 9, 2.5), relief, { p: [0, 4.5, -36] }));
  ext.add(p3Mesh(new THREE.BoxGeometry(2.5, 9, 70), relief, { p: [-34, 4.5, -2] }), p3Mesh(new THREE.BoxGeometry(2.5, 9, 70), relief, { p: [34, 4.5, -2] }));
  ext.add(p3Mesh(new THREE.BoxGeometry(40, 15, 28), relief, { p: [0, 7.5, -20] }));
  // avenue of paving
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(12, 80), akPaving()); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.03, 42); pave.receiveShadow = true; ext.add(pave);
  // obelisks with gilded tips
  for (const x of [-5, 5]) { const ob = new THREE.CylinderGeometry(0.62, 0.95, 21, 4, 1); ext.add(p3Mesh(ob, akRelief('obelisk', 0.4, 3, 9), { p: [x, 10.5, 11], r: [0, Math.PI / 4, 0] })); ext.add(p3Mesh(new THREE.ConeGeometry(0.88, 1.4, 4), akGold(), { p: [x, 21.7, 11], r: [0, Math.PI / 4, 0] })); ext.add(p3Mesh(new THREE.BoxGeometry(2.4, 0.8, 2.4), stone, { p: [x, 0.4, 11] })); }
  // two seated colossi (the same skeleton, in stone)
  AK.colossi = [-9.5, 9.5].map((x, i) => { const c = akPerson({ skin: '#000', cloth: 'kilt', head: 'nemes', beard: '#000', collar: true, mat: akStone('#d8bc8e'), seed: 60 + i }); c.scale.setScalar(6); c.position.set(x, 2.2, 6.8); ext.add(c); c.pose({ t: 0, pose: 'sit', blink: false }); ext.add(p3Mesh(new THREE.BoxGeometry(4.4, 2.2, 5.2), stone, { p: [x, 1.1, 7.6] })); ext.add(p3Mesh(new THREE.BoxGeometry(3.4, 2.6, 2.4), relief, { p: [x, 3.5, 6.2] }), p3Mesh(new THREE.BoxGeometry(3.4, 6.5, 0.8), relief, { p: [x, 5.45, 4.9] })); return c; });
  // the avenue of the gods: stone statues on pedestals facing the avenue
  const godMat = akStone('#d2b283'), gods = ['plumes', 'falcon', 'jackal', 'ibis', 'hathor'];
  AK.gods = [] as AkBody[];
  for (let i = 0; i < 10; i++) { const side = i < 5 ? -1 : 1, j = i % 5, gd = akGod(gods[(j + (side > 0 ? 2 : 0)) % 5], godMat, i); gd.scale.setScalar(1.55); gd.position.set(side * 6.4, 1.2, 20 + j * 6); gd.rotation.y = -side * Math.PI / 2; ext.add(gd); gd.pose({ t: 0, pose: 'stand', blink: false }); ext.add(p3Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), akRelief('ped', 0.3, 0.2, 9), { p: [side * 6.4, 0.6, 20 + j * 6] })); AK.gods.push(gd); }
  // ---- the open-air Aten court (no roof, rows of altars), west of the temple
  const AC: Vec3 = [-80, 0, 30]; AK.ATEN = AC;
  const courtRel = akRelief('court', 4, 0.6, 13);
  for (const [dx, dz, w0, d0] of [[0, -18, 44, 1.6], [-22, 0, 1.6, 36], [22, 0, 1.6, 36]]) ext.add(p3Mesh(new THREE.BoxGeometry(w0, 4.2, d0), courtRel, { p: [AC[0] + dx, 2.1, AC[2] + dz] }));
  const courtFloor = new THREE.Mesh(new THREE.PlaneGeometry(44, 36), akPaving()); courtFloor.rotation.x = -Math.PI / 2; courtFloor.position.set(AC[0], 0.04, AC[2]); courtFloor.receiveShadow = true; ext.add(courtFloor);
  AK.altars = [] as Vec3[];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const p: Vec3 = [AC[0] - 15 + j * 7.5, 0, AC[2] - 12 + i * 6]; if (j === 2 && i === 1) continue; ext.add(p3Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.4), stone, { p: [p[0], 0.5, p[2]] })); AK.altars.push(p); }
  // the great altar with steps, at the centre-back of the court
  ext.add(p3Mesh(new THREE.BoxGeometry(5, 1.6, 4), stone, { p: [AC[0], 0.8, AC[2] - 6] }), p3Mesh(new THREE.BoxGeometry(2.4, 0.8, 2.6), stone, { p: [AC[0], 0.4, AC[2] - 3.3] }));
  const fruit = p3Swarm(AK.altars.length * 6, new THREE.SphereGeometry(0.07, 14, 10), p3Std('#a8743c', 0.7), true);
  AK.altars.forEach((p: Vec3, i: number) => { for (let k = 0; k < 6; k++) fruit.put(i * 6 + k, p[0] + ((k % 3) - 1) * 0.3, 1.04, p[2] + (Math.floor(k / 3) - 0.5) * 0.3, 1.6, 0.5, 1.1); });
  fruit.done(); ext.add(fruit);
  // ---- the palace terrace with the throne, under a linen canopy
  const PT: Vec3 = [-40, 0, 70]; AK.TER = PT;
  ext.add(p3Mesh(new THREE.BoxGeometry(16, 0.6, 12), stone, { p: [PT[0], 0.3, PT[2]] }));
  const terraceTop = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), akPaving()); terraceTop.rotation.x = -Math.PI / 2; terraceTop.position.set(PT[0], 0.61, PT[2]); terraceTop.receiveShadow = true; ext.add(terraceTop);
  const colRel = akRelief('col', 1, 1.2, 21);
  for (const [dx, dz] of [[-6, -4.5], [6, -4.5], [-6, 2], [6, 2], [-2.5, -4.5], [2.5, -4.5]]) { ext.add(p3Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.6, 32), colRel, { p: [PT[0] + dx, 3.4, PT[2] + dz] })); ext.add(p3Mesh(new THREE.LatheGeometry([[0.4, 0], [0.55, 0.3], [0.85, 0.75], [0.9, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)), 32), akStone('#e0c08a'), { p: [PT[0] + dx, 6.2, PT[2] + dz] })); }
  ext.add(p3Mesh(new THREE.BoxGeometry(14, 0.5, 8.4), stone, { p: [PT[0], 7.4, PT[2] - 1.2] }));
  ext.add(p3Mesh(new THREE.BoxGeometry(16, 7, 0.8), akRelief('ter', 2.2, 1, 25), { p: [PT[0], 4.1, PT[2] - 6] }));
  AK.throne = akThrone(); AK.throne.position.set(PT[0], 0.6, PT[2] - 3.6); ext.add(AK.throne);
  // the cartouche wall (west tower face of the pylon)
  AK.cart = akCartouche(); AK.cart.position.set(-6.2, 3.2, 3.06); ext.add(AK.cart);
  // ---- the characters (EXT)
  const add = <T extends THREE.Object3D>(o: T) => st.add(o) as T;
  AK.akh = add(akAkhenaten()); AK.nef = add(akNefertiti()); AK.girls = [add(akDaughter(0)), add(akDaughter(1))];
  AK.oldKing = add(akOldKing()); AK.priestsE = [0, 1, 2, 3, 4].map((i) => add(akPriest(i, i === 0)));
  AK.aten = add(akAten(1)); AK.skyAten = add(akAten(1));
  AK.offer = { wheat: add(akWheat()), bull: add(akBull()), gold: add(akGoldPile()) };
  AK.dust = add(p3Swarm(260, new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })));
  AK.smokeE = add(p3Swarm(120, new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: '#d8cfc4', transparent: true, opacity: 0.16, depthWrite: false, roughness: 1 })));

  // ================= the INT set: the hypostyle hall of Amun =================
  const int = AK.int = new THREE.Scene(); int.background = new THREE.Color('#080504'); int.environment = ext.environment; (int as any).environmentIntensity = 0.12; int.fog = new THREE.Fog('#1a0f07', 14, 90);
  AK.ihemi = new THREE.HemisphereLight('#ffcf9a', '#1a0d06', 0.12); int.add(AK.ihemi);
  const beam = AK.beamL = new THREE.DirectionalLight('#ffd08a', 7); beam.position.set(14, 40, 4); beam.target.position.set(0, 0, -18); beam.castShadow = true; beam.shadow.mapSize.set(2048, 2048); beam.shadow.bias = -0.0004; Object.assign(beam.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); int.add(beam, beam.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 90), akPaving()); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -20); floor.receiveShadow = true; int.add(floor);
  const colTex = akRelief('hall', 2, 3, 33), capM = p3Shader(new THREE.MeshStandardMaterial({ color: '#cfa96f', roughness: 0.85 }), 'ak-cap', { bump: 0.02, color: `
    float b = fract(p3Pos.y * 2.2); vec3 c = diffuseColor.rgb; c = mix(c, vec3(0.16, 0.36, 0.3), step(0.55, b) * step(b, 0.7)); c = mix(c, vec3(0.2, 0.25, 0.55), step(0.8, b) * 0.8);
    float rib = 0.5 + 0.5 * sin(atan(p3Pos.x, p3Pos.z) * 24.0); diffuseColor.rgb = c * (0.8 + 0.25 * rib) * (0.9 + 0.15 * p3N(p3Pos.xy * 40.0)); p3Ht = rib;` });
  AK.cols = [] as Vec3[];
  for (const x of [-4.2, 4.2, -10.5, 10.5]) for (let i = 0; i < 7; i++) {
    const z = -2 - i * 6.2, big = Math.abs(x) < 5, R = big ? 1.25 : 1.0, H = big ? 15 : 11;
    int.add(p3Mesh(new THREE.CylinderGeometry(R, R * 1.06, H, 48), colTex, { p: [x, H / 2, z] }));
    int.add(p3Mesh(new THREE.LatheGeometry([[R * 0.95, 0], [R * 1.3, 0.6], [R * 1.75, 1.8], [R * 1.8, 2.3]].map(([a, b]) => new THREE.Vector2(a, b)), 48), capM, { p: [x, H, z] }));
    int.add(p3Mesh(new THREE.BoxGeometry(R * 2.2, 0.6, R * 2.2), akStone('#c9a675'), { p: [x, H + 2.6, z] }));
    AK.cols.push([x, H, z]);
  }
  // roof: high over the nave with clerestory gaps (the light falls through them), lower over the aisles
  const roofM = akStone('#a8875c');
  for (let i = 0; i < 8; i++) { int.add(p3Mesh(new THREE.BoxGeometry(9.8, 0.8, 3.6), roofM, { p: [0, 18.4, -0.2 - i * 6.2] })); }
  for (const x of [-11, 11]) int.add(p3Mesh(new THREE.BoxGeometry(12, 0.8, 50), roofM, { p: [x, 14.4, -18] }));
  for (const x of [-7.4, 7.4]) int.add(p3Mesh(new THREE.BoxGeometry(1.2, 4.2, 50), roofM, { p: [x, 16.3, -18] }));   // clerestory walls (grilled)
  for (const x of [-17, 17]) int.add(p3Mesh(new THREE.BoxGeometry(1.2, 15, 50), akRelief('hallw', 3, 1, 41), { p: [x, 7.5, -18] }));
  // the sanctuary at the end: a wall with a doorway, the golden Amun on a pedestal, lamps
  const sanct = akRelief('sanct', 2, 1, 45);
  int.add(p3Mesh(new THREE.BoxGeometry(14, 16, 1.5), sanct, { p: [-10.5, 8, -45] }), p3Mesh(new THREE.BoxGeometry(14, 16, 1.5), sanct, { p: [10.5, 8, -45] }), p3Mesh(new THREE.BoxGeometry(7, 8, 1.5), sanct, { p: [0, 12, -45] }));
  int.add(p3Mesh(new THREE.BoxGeometry(40, 16, 1), roofM, { p: [0, 8, -54] }));
  int.add(p3Mesh(new THREE.BoxGeometry(2.6, 1.3, 2.2), akStone('#b99566'), { p: [0, 0.65, -49] }));
  AK.amun = akGod('plumes', akGold(), 99); AK.amun.scale.setScalar(1.15); AK.amun.position.set(0, 1.3, -49); int.add(AK.amun); AK.amun.pose({ t: 0, pose: 'stand', blink: false });
  AK.lamps = [[-2.2, 0, -47], [2.2, 0, -47], [-3.5, 0, -38], [3.5, 0, -38]].map((p) => akLamp(int, p as Vec3, 9));
  AK.amunSpot = new THREE.SpotLight('#ffc27a', 60, 22, 0.42, 0.6, 1.4); AK.amunSpot.position.set(1.5, 10, -40); AK.amunSpot.target.position.set(0, 2.4, -49); int.add(AK.amunSpot, AK.amunSpot.target);
  AK.offerTable = p3Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.1), akStone('#c09a68'), { p: [0, 0.45, -41] }); int.add(AK.offerTable);
  AK.offerI = { wheat: akWheat(), bull: akBull(), gold: akGoldPile() }; Object.values(AK.offerI).forEach((o: any) => int.add(o));
  // the light shafts (soft additive planes) and the dust inside them
  const shaftTex = akTex('shaft', 64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); const h = c.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = h; c.fillRect(0, 0, 64, 512); });
  AK.shaftM = new THREE.MeshBasicMaterial({ map: shaftTex, color: '#ffc77a', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  AK.shafts = [] as THREE.Mesh[];
  for (let i = 0; i < 7; i++) for (const yaw of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 22), AK.shaftM); m.position.set(-2.4, 8.2, -3.3 - i * 6.2); m.rotation.set(0, yaw, -0.32); int.add(m); AK.shafts.push(m); }
  AK.idust = p3Swarm(400, new THREE.SphereGeometry(0.014, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); int.add(AK.idust);
  AK.fall = p3Swarm(160, new THREE.DodecahedronGeometry(0.05, 0), akStone('#b99566')); int.add(AK.fall);
  AK.smokeI = p3Swarm(160, new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: '#d8cfc4', transparent: true, opacity: 0.14, depthWrite: false, roughness: 1 })); int.add(AK.smokeI);
  AK.priestsI = [0, 1, 2, 3, 4, 5].map((i) => { const p = akPriest(i, i === 0); int.add(p); return p; });
  for (const sc of [ext, int]) sc.traverse((o: any) => { if (o.isMesh && o.material?.blending !== THREE.AdditiveBlending) o.receiveShadow = true; });
  return st;
};

// ================= every frame: reset, then the shot poses what it needs =================
const akRest = (t: number) => {
  const st = AK.st; st.view = st.scene;
  AK.r.toneMappingExposure = 1; AK.skyU.uDark.value = 0; AK.skyU.uWarm.value = 1; AK.hemi.intensity = 0.6; AK.sun.intensity = 3.0; AK.sun.color.set('#ffcf94');
  (st.scene as any).environmentIntensity = 0.32; AK.beamL.intensity = 7; AK.ihemi.intensity = 0.12; AK.shaftM.opacity = 0.22;
  for (const o of [AK.akh, AK.nef, ...AK.girls, AK.oldKing, ...AK.priestsE, AK.aten, AK.skyAten, ...Object.values(AK.offer), ...Object.values(AK.offerI), AK.dust, AK.smokeE, AK.idust, AK.fall, AK.smokeI, ...AK.priestsI]) (o as THREE.Object3D).visible = false;
  AK.cart.set(0, t, 99); AK.amun.visible = true;
  for (const l of AK.lamps) l.tick(t, 1);
};
// the sun: direction (toward the sun), the shadow box around a point
const akSun = (dir: Vec3, at: Vec3, R = 14, I = 3.0) => {
  const d = new THREE.Vector3(...dir).normalize(); AK.skyU.uSun.value.copy(d);
  AK.sun.position.set(at[0] + d.x * 120, at[1] + d.y * 120, at[2] + d.z * 120); AK.sun.target.position.set(...at); AK.sun.target.updateMatrixWorld();
  Object.assign(AK.sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 300 }); AK.sun.shadow.camera.updateProjectionMatrix(); AK.sun.intensity = I;
};
const akExt = (pos: Vec3, target: Vec3, fov = 40, roll = 0) => { AK.st.view = AK.st.scene; AK.st.look(pos, target, fov, roll); };
const akInt = (pos: Vec3, target: Vec3, fov = 40, roll = 0) => { AK.st.view = AK.int; AK.st.look(pos, target, fov, roll); };
// a person placed and posed in one call
const akPut = (b: AkBody, p: Vec3, yaw: number, pose: AkPose) => { b.visible = true; b.position.set(...p); b.rotation.y = yaw; b.pose(pose); };
// floating dust (in sunlight) around a point
const akDust = (sw: any, t: number, c: Vec3, R: Vec3, n = 260, fallK = 0) => {
  const r = p3Rnd(77); sw.visible = true;
  for (let i = 0; i < n; i++) { const x = c[0] + (r() - 0.5) * R[0] + Math.sin(t * 0.3 + i) * 0.3, z = c[2] + (r() - 0.5) * R[2] + Math.cos(t * 0.27 + i * 1.3) * 0.3;
    let y = c[1] + (((r() * R[1] + t * (0.08 + r() * 0.1)) % R[1]) - R[1] / 2);
    if (fallK > 0) y = c[1] + R[1] / 2 - ((r() * R[1] + t * (2 + r() * 2)) % R[1]);
    sw.put(i, x, y, z, 0.6 + r() * 1.2); }
  sw.done();
};
// incense smoke rising from points
const akSmoke = (sw: any, t: number, pts: Vec3[], per = 20) => {
  const r = p3Rnd(5); sw.visible = true; let i = 0;
  for (const p of pts) for (let k = 0; k < per && i < sw.count; k++, i++) { const life = 2.4, a = ((t + r() * life) % life) / life; sw.put(i, p[0] + Math.sin(a * 6 + k) * 0.07 * (1 + a * 3), p[1] + a * 1.5, p[2] + Math.cos(a * 5 + k) * 0.07 * (1 + a * 3), 0.2 + a * 1.1); }
  for (; i < sw.count; i++) sw.hide(i);
  sw.done();
};
const akCupPts = (bodies: AkBody[]) => bodies.map((b) => { const v = new THREE.Vector3(); b.updateMatrixWorld(true); b.cup ? b.cup.getWorldPosition(v) : b.getWorldPosition(v); return [v.x, v.y + 0.05, v.z] as Vec3; });

// the royal family under Aten's rays, in the open court: k = how far the rays have grown. Returns where they stand.
const akFamily = (t: number, k: number, pose = 'raise', from = 'raise', pk = 1): Vec3 => {
  const C = AK.ATEN, F: Vec3 = [C[0], 0, C[2] + 10]; akSun([0.1, 0.6, 0.8], [F[0], 1, F[2]], 6);
  akPut(AK.akh, [F[0] - 0.6, 0, F[2]], 0.1, { t, pose, from, k: pk }); akPut(AK.nef, [F[0] + 0.6, 0, F[2]], -0.1, { t, pose, from, k: pk });
  akPut(AK.girls[0], [F[0] + 1.3, 0, F[2] + 0.4], -0.2, { t, pose, from, k: pk }); akPut(AK.girls[1], [F[0] - 1.35, 0, F[2] + 0.4], 0.2, { t, pose: 'stand' });
  AK.aten.visible = true; AK.aten.position.set(F[0], 5.6, F[2] - 0.6); AK.aten.scale.setScalar(0.8);
  AK.aten.pose(k, t, 4.5, [[F[0] - 0.6, 2.12, F[2] + 0.18], [F[0] + 0.6, 2.1, F[2] + 0.18]]);
  return F;
};
// ================= world test shots =================
const AK_TESTS = [
  { id: 'test-dbg', fn(t: number, u: number) {
    const T = AK.TER; akSun([-0.4, 0.4, 0.8], [T[0], 1, T[2]], 4);
    akPut(AK.akh, [T[0] - 0.5, 0.6, T[2]], 0, { t, pose: 'stand' }); akPut(AK.nef, [T[0] + 0.5, 0.6, T[2]], 0, { t, pose: 'stand' }); akPut(AK.priestsE[0], [T[0] + 1.5, 0.6, T[2]], 0, { t, pose: 'hold' }); akPut(AK.oldKing, [T[0] - 1.5, 0.6, T[2]], 0, { t, pose: 'stand' });
    const a = u < 0.5 ? 0 : 1.3; akExt([T[0] + Math.sin(a) * 4.5, 1.6, T[2] + Math.cos(a) * 4.5], [T[0], 1.3, T[2]], 40);
  } },
  { id: 'test-akh', fn(t: number, u: number) {   // Akhenaten: every pose
    const P = ['stand', 'announce', 'raise', 'sit', 'bow'], i = Math.min(4, Math.floor(u * 5)), k = p3Clamp((u * 5 - i) * 3);
    const T = AK.TER; akSun([-0.4, 0.35, 0.85], [T[0], 0, T[2] - 3], 6);
    if (P[i] === 'sit') akPut(AK.akh, [T[0], 0.6 + 0.32 + 0.0, T[2] - 3.75], 0, { t, pose: 'sit', k: 1 }); else akPut(AK.akh, [T[0], 0.6, T[2] - 2.2], 0, { t, pose: P[i], from: P[Math.max(0, i - 1)], k });
    akExt([T[0] + 0.8, 1.9, T[2] + 1.2], [T[0], 1.45, T[2] - 2.6], 34);
  } },
  { id: 'test-face', fn(t: number, u: number) {   // the faces close: Akhenaten and Nefertiti
    const T = AK.TER; akSun([-0.5, 0.3, 0.8], [T[0], 1, T[2]], 4);
    akPut(AK.akh, [T[0] - 0.35, 0.6, T[2]], 0.15, { t, pose: 'stand' }); akPut(AK.nef, [T[0] + 0.35, 0.6, T[2]], -0.15, { t, pose: 'stand' });
    akExt([T[0] + (u - 0.5) * 0.6, 2.2, T[2] + 1.6], [T[0], 2.15, T[2]], 30);
  } },
  { id: 'test-family', fn(t: number, u: number) {   // the royal family under Aten's rays (rays grow)
    const C = AK.ATEN; akSun([0.1, 0.6, 0.8], [C[0], 1, C[2]], 8);
    const F = akFamily(t, p3Clamp(u * 1.6)); akExt([F[0], 2.6, F[2] + 7.5], [F[0], 2.7, F[2]], 42);
  } },
  { id: 'test-cast', fn(t: number, u: number) {   // old king (nemes), priests (leopard skin, censers), walking
    const T = AK.TER; akSun([-0.4, 0.35, 0.85], [T[0], 0, T[2]], 6);
    akPut(AK.oldKing, [T[0] - 1.6, 0.6, T[2]], 0.3, { t, pose: u < 0.5 ? 'stand' : 'bow', from: 'stand', k: p3Clamp((u - 0.5) * 4) });
    AK.priestsE.slice(0, 3).forEach((p: AkBody, i: number) => akPut(p, [T[0] + 0.2 + i * 1.0, 0.6, T[2] + 0.5 - i * 0.6], -0.3, { t, pose: 'hold', phase: t * 5 + i }));
    akSmoke(AK.smokeE, t, akCupPts(AK.priestsE.slice(0, 3)), 20);
    akExt([T[0] + 0.5, 1.7, T[2] + 5.5], [T[0], 1.2, T[2]], 40);
  } },
  { id: 'test-valley', fn(t: number, u: number) {   // aerial: the Nile, the temple, the hills, the pyramids
    akSun([-0.5, 0.22, -0.84], [0, 0, 0], 120); akExt([60 - u * 30, 120 - u * 40, 260 - u * 80], [-10, 0, -40], 50);
  } },
  { id: 'test-temple', fn(t: number, u: number) {   // the temple front: colossi, obelisks, pylon, flags, avenue of gods
    akSun([-0.55, 0.3, 0.78], [0, 5, 15], 40); akExt([8 - u * 6, 3.0, 62], [0, 8, 5], 44);
  } },
  { id: 'test-gods', fn(t: number, u: number) {   // the gods close
    akSun([-0.55, 0.3, 0.78], [-6.4, 2, 30], 15); akExt([-1.5, 2.6, 15 + u * 10], [-6.4, 2.6, 28 + u * 6], 40);
  } },
  { id: 'test-court', fn(t: number, u: number) {   // the Aten court and the sky disc
    const C = AK.ATEN; akSun([0.0, 0.45, -0.9], [C[0], 0, C[2]], 26);
    AK.skyAten.visible = true; AK.skyAten.position.set(C[0], 34, C[2] - 70); AK.skyAten.scale.setScalar(6); AK.skyAten.pose(1, t, 18);
    akExt([C[0] + 4, 7, C[2] + 26], [C[0], 6, C[2] - 10], 46);
  } },
  { id: 'test-hall', fn(t: number, u: number) {   // the hall of Amun: light shafts, dust, priests, the golden god
    akInt([0.6, 1.8, 6 - u * 10], [0, 3.5, -46], 46);
    akDust(AK.idust, t, [-2.4, 7, -20], [5, 14, 44], 400);
    AK.priestsI.slice(0, 4).forEach((p: AkBody, i: number) => akPut(p, [(i % 2 ? 1.4 : -1.4), 0, -14 - Math.floor(i / 2) * 2.4], Math.PI, { t, pose: 'hold', phase: t * 5 + i }));
    akSmoke(AK.smokeI, t, akCupPts(AK.priestsI.slice(0, 4)), 30);
  } },
  { id: 'test-amun', fn(t: number, u: number) {   // the golden Amun and the offerings popping in
    akInt([1.2, 1.9, -40.5 + u * 0.8], [0, 2.4, -49], 38);
    const tt = t - (AK.T0 ?? 0);
    ['wheat', 'bull', 'gold'].forEach((k, i) => { const o = AK.offerI[k]; o.position.set(-0.7 + i * 0.7, 0.9, -41); akPop(o, t, (AK.Tshot ?? 0) + 0.4 + i * 0.5, k === 'bull' ? 0.7 : 1); });
  } },
  { id: 'test-cart', fn(t: number, u: number) {   // the cartouche: old name, chiselled, new golden name
    akSun([-0.55, 0.3, 0.78], [-6.2, 3, 3], 4);
    const st0 = AK.Tshot ?? 0, state = t < st0 + 1 ? 0 : t < st0 + 2 ? p3Clamp((t - st0 - 1) * 3) : 1.5 + p3Clamp((t - st0 - 2) * 2) * 0.5;
    AK.cart.set(state, t, st0 + 1); akExt([-5.6, 3.1, 6.8], [-6.2, 3.2, 3.06], 36);
  } },
];
p3Shots(AK_TESTS, akInit, (t, u, shot, s) => { akRest(t); AK.Tshot = s.t0; shot.fn(t, u); });
