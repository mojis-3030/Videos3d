// World of "¿Cómo comprar una casa de 200.000 $ con 40.000 $?" (3D). Every name starts with "ca".
// Sets (one scene, far apart): the modern HOUSE exterior with its garden (origin, front facing +z), the living room INTERIOR (x 40),
// the BANK office (x 80), the CHART studio with 3D bars (x 120). Cast: Daniel (the buyer), Laura (the bank advisor), Sofía (the tenant).
const CA: any = {};
const caFr = (x: number) => x - Math.floor(x);
const caMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const CA_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif", CA_MONO = "'DejaVu Sans Mono', monospace";
const caTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const caTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, weight: number | string = 900, align: CanvasTextAlign = 'center', font = CA_FONT) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const caLive = (w: number, h: number, draw: (c: CanvasRenderingContext2D, key: string) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let last = '\u0000';
  return Object.assign(tex, { paint(key: string) { if (key === last) return; last = key; draw(c, key); tex.needsUpdate = true; } }); };
// ---- materials (noise on world coordinates wrapped with mod to stay precise far from the origin)
const caGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const caPlaster = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'ca-plaster-' + key, { bump: 0.006, color: `
  vec3 w = mod(p3World, 16.0); vec2 p = vec2(w.x + w.z, w.y); float n = p3N(p * 2.0), f = p3N(p * 40.0); diffuseColor.rgb = vec3(${base}) * (0.93 + 0.07 * n) * (0.97 + 0.04 * f); p3Ht = f;` });
const caSlats = (key: string, base: string, vertical = true, w = 0.12) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), 'ca-slats-' + key, { bump: 0.02, color: `
  vec3 m = mod(p3World, 16.0); vec2 q = ${vertical ? 'vec2(m.x + m.z, m.y)' : 'vec2(m.y, m.x + m.z)'}; float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.86, 1.0, fract(b));
  float grain = p3N(vec2(id * 7.0, q.y * 5.0)) * 0.5 + p3N(vec2(q.x * 90.0, q.y * 2.0)) * 0.5; vec3 c = vec3(${base}) * (0.78 + 0.3 * p3H1(vec2(id, 3.0))) * (0.85 + 0.25 * grain); c *= 1.0 - 0.7 * seam; diffuseColor.rgb = c; p3Ht = grain * 0.3 - seam;` });
const caFloor = (key: string, base: string, w = 0.2) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), 'ca-floor-' + key, { bump: 0.004, roughness: 'roughnessFactor = mix(0.18, 0.5, p3Rough);', color: `
  vec2 q = mod(p3World.xz, 16.0); float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.93, 1.0, fract(b)); float row = floor(q.y / 1.2 + p3H1(vec2(id, 1.0)) * 3.0), seam2 = smoothstep(0.97, 1.0, fract(q.y / 1.2 + p3H1(vec2(id, 1.0)) * 3.0));
  float grain = p3N(vec2(q.x * 60.0, q.y * 3.0)); vec3 c = vec3(${base}) * (0.82 + 0.25 * p3H1(vec2(id, row))) * (0.88 + 0.18 * grain); c *= 1.0 - 0.5 * max(seam, seam2); p3Rough = grain; diffuseColor.rgb = c; p3Ht = -max(seam, seam2);` });
const caLawn = () => CA.lawnM = CA.lawnM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'ca-lawn', { bump: 0.03, color: `
  vec2 p = mod(p3World.xz, 32.0); float n = p3F(p * 0.4), g = p3N(p * 30.0), s = p3N(p * 4.0); diffuseColor.rgb = mix(vec3(0.16, 0.36, 0.12), vec3(0.3, 0.5, 0.18), n * 0.7 + s * 0.3) * (0.8 + 0.3 * g); p3Ht = g;` });
const caConcrete = (key = 'c', base = '0.62, 0.62, 0.6') => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), 'ca-concrete-' + key, { bump: 0.01, color: `
  vec3 m = mod(p3World, 16.0); vec2 p = m.xz + m.xy; float n = p3N(p * 3.0), f = p3N(p * 50.0); float joint = smoothstep(0.97, 1.0, fract(m.x / 1.2)) + smoothstep(0.97, 1.0, fract(m.z / 1.2));
  diffuseColor.rgb = vec3(${base}) * (0.85 + 0.15 * n) * (0.92 + 0.1 * f) * (1.0 - 0.35 * min(joint, 1.0)); p3Ht = f - joint;` });
const caCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'ca-cloth-' + key, { bump: 0.0012, color: `
  vec3 q = mod(p3World, 8.0) * 40.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; diffuseColor.rgb = vec3(${[1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}) * (0.96 + 0.05 * w); p3Ht = w * 0.3;` });
const caGlass = () => CA.glassM = CA.glassM || new THREE.MeshStandardMaterial({ color: '#1a2630', roughness: 0.04, metalness: 0.9, transparent: true, opacity: 0.55 });
const caMetal = (c = '#1d2024', r = 0.35) => p3Std(c, r, 0.8);
// ---- textures: banknote, the contract, the advisor's screen, the owner's phone, labels, the sale sign
const caBillTex = () => CA.billT = CA.billT || caTex(512, 220, (c) => { c.fillStyle = '#cfe3c4'; c.fillRect(0, 0, 512, 220); c.strokeStyle = '#2f5a3a'; c.lineWidth = 10; c.strokeRect(10, 10, 492, 200); c.lineWidth = 3; c.strokeRect(26, 26, 460, 168);
  c.fillStyle = 'rgba(111,154,106,0.4)'; c.beginPath(); c.ellipse(256, 110, 70, 70, 0, 0, 7); c.fill(); caTxt(c, '$', 256, 114, 100, '#2f5a3a', 900, 'center', "Georgia, 'DejaVu Serif', serif"); ['100'].forEach((s) => { caTxt(c, s, 70, 56, 42, '#2f5a3a'); caTxt(c, s, 442, 164, 42, '#2f5a3a'); }); });
const caPaper = (c: CanvasRenderingContext2D, w: number, h: number) => { c.fillStyle = '#f6f3ec'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,100,70,${0.02 + caFr(i * 0.37) * 0.03})`; c.fillRect(caFr(i * 0.754877) * w, caFr(i * 0.569840) * h, 2, 2); } };
const caLines = (c: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, gap = 26, col = '#9a968c') => { for (let i = 0; i < n; i++) { c.fillStyle = col; c.fillRect(x, y + i * gap, w - ((i * 37) % 5) * w * 0.08, 7); } };
// screen states: 'ingresos|historial|deudas|capacidad|aprobada' as 0/1 flags joined by '|'
const caScreen = () => caLive(720, 460, (c, key) => { const f = key.split('|').map(Number); c.fillStyle = '#0b1622'; c.fillRect(0, 0, 720, 460); c.fillStyle = '#132638'; c.fillRect(0, 0, 720, 64);
  caTxt(c, 'SOLICITUD DE HIPOTECA', 30, 34, 30, '#cfe8ff', 900, 'left'); const rows = ['INGRESOS', 'HISTORIAL CREDITICIO', 'DEUDAS', 'CAPACIDAD DE PAGO'];
  rows.forEach((r, i) => { const y = 110 + i * 64; c.fillStyle = '#16293d'; c.fillRect(30, y - 26, 660, 52); caTxt(c, r, 50, y, 28, '#e8f2ff', 800, 'left'); if (f[i]) { c.fillStyle = '#2fd07a'; c.beginPath(); c.arc(650, y, 18, 0, 7); c.fill(); caTxt(c, '✓', 650, y + 1, 26, '#08130c'); } else { c.strokeStyle = '#3a5470'; c.lineWidth = 4; c.beginPath(); c.arc(650, y, 16, 0, 7); c.stroke(); } });
  if (f[4]) { c.save(); c.translate(360, 400); c.rotate(-0.06); c.strokeStyle = '#2fd07a'; c.lineWidth = 8; c.strokeRect(-200, -38, 400, 76); caTxt(c, 'APROBADA', 0, 2, 52, '#2fd07a'); c.restore(); } });
// the contract (live: signature progress 0..10)
const caContractTex = () => caLive(700, 940, (c, key) => { const k = Number(key) / 10; caPaper(c, 700, 940); caTxt(c, 'CONTRATO DE COMPRAVENTA', 350, 80, 38, '#1a1a1a'); c.fillStyle = '#1a1a1a'; c.fillRect(60, 112, 580, 4);
  caLines(c, 60, 160, 580, 6); caTxt(c, 'PRECIO: 200.000 $', 60, 360, 34, '#1a1a1a', 900, 'left'); caTxt(c, 'ENTRADA: 40.000 $', 60, 410, 30, '#3a3a3a', 800, 'left'); caTxt(c, 'HIPOTECA: 160.000 $', 60, 455, 30, '#3a3a3a', 800, 'left'); caLines(c, 60, 510, 580, 6);
  c.fillStyle = '#888'; c.fillRect(60, 840, 260, 3); c.fillRect(380, 840, 260, 3); caTxt(c, 'COMPRADOR', 190, 870, 20, '#666', 700); caTxt(c, 'VENDEDOR', 510, 870, 20, '#666', 700);
  c.strokeStyle = '#1a2a6a'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60, x = 70 + u * 230, y = 815 - Math.sin(u * 18) * 16 - Math.sin(u * 5) * 10; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, x = 400 + u * 220, y = 812 - Math.sin(u * 14 + 1) * 14; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
// the owner's phone: bank app balance (live: 'balance|incoming')
const caPhoneTex = () => caLive(400, 800, (c, key) => { const [lv, inc] = key.split('|').map(Number); c.fillStyle = '#0d1520'; c.fillRect(0, 0, 400, 800); c.fillStyle = '#16324a'; c.fillRect(0, 0, 400, 150);
  caTxt(c, 'MI CUENTA', 200, 70, 30, '#cfe8ff'); caTxt(c, 'SALDO', 200, 220, 26, '#8aa0b8', 700); c.fillStyle = '#1c2a3a'; c.fillRect(40, 260, 320, 40); c.fillStyle = '#2fd07a'; c.fillRect(40, 260, 32 * lv, 40);
  if (inc) { c.fillStyle = '#123a26'; c.fillRect(30, 360, 340, 130); caTxt(c, 'ALQUILER', 200, 400, 30, '#9fe8bf', 900); caTxt(c, 'RECIBIDO ✓', 200, 450, 34, '#2fd07a'); } caLines(c, 40, 560, 320, 5, 40, '#243548'); });
// a 3D label sprite (always facing the camera)
const caLabelTex = (txt: string, bg: string, fg = '#fff', w = 640, h = 150, size = 64) => caTex(w, h, (c) => { const r = 30; c.fillStyle = bg; c.beginPath(); c.moveTo(r, 0); c.lineTo(w - r, 0); c.quadraticCurveTo(w, 0, w, r); c.lineTo(w, h - r); c.quadraticCurveTo(w, h, w - r, h); c.lineTo(r, h); c.quadraticCurveTo(0, h, 0, h - r); c.lineTo(0, r); c.quadraticCurveTo(0, 0, r, 0); c.fill(); caTxt(c, txt, w / 2, h / 2 + 3, size, fg); });
const caLabel = (txt: string, bg: string, fg = '#fff', wm = 1.6, size = 64) => { const w = Math.max(420, txt.length * size * 0.66 + 80); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: caLabelTex(txt, bg, fg, w, 150, size), transparent: true, depthTest: false, toneMapped: false })); s.scale.set(wm * w / 640, wm * 150 / 640, 1); s.renderOrder = 10; return s; };
const caOp = (o: THREE.Sprite | THREE.Mesh, op: number) => { o.visible = op > 0.01; ((o as any).material as THREE.Material & { opacity: number }).opacity = op; };
const caSoftT: Record<string, THREE.Texture> = {};
const caSoft = (rgb: string, core = 1) => caSoftT[rgb + core] = caSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const caHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: caSoft(rgb, core), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); s.position.set(...p); return s; };
// ---- people: jointed figures (hips, knees, shoulders, elbows, neck). pose({ walk, sit, aR:[raise, out, elbow], aL, head:[nod, turn], lean })
type CaPose = { walk?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number; slump?: number };
const caPerson = (o: { top: string; pants?: string; skin?: string; hairC?: string; woman?: boolean; skirt?: string; jacket?: string; long?: boolean; beard?: boolean }) => {
  const skin = p3Std(o.skin || '#d9a47c', 0.55), top = caCloth(o.top), pants = caCloth(o.pants || '#2a3346'), shoe = p3Std('#15110e', 0.35, 0.1), jk = o.jacket ? caCloth(o.jacket) : top;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    hip.add(p3Mesh(new THREE.CylinderGeometry(0.08, 0.066, 0.46, 14), pants, { p: [0, -0.22, 0] })); knee.add(p3Mesh(new THREE.CylinderGeometry(0.064, 0.05, 0.44, 14), pants, { p: [0, -0.22, 0] }),
      p3Mesh(p3Box(0.1, 0.07, 0.26), shoe, { p: [0, -0.45, 0.05] })); hip.add(knee); body.add(hip); return { hip, knee }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x, 1.47, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sh.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.32, 12), jk, { p: [0, -0.15, 0] })); el.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.28, 12), jk, { p: [0, -0.14, 0] }),
      p3Mesh(p3Ball(0.05, 12, 10), skin, { p: [0, -0.31, 0], s: [0.85, 1.2, 0.7] })); const hand = new THREE.Group(); hand.position.y = -0.33; el.add(hand); sh.add(el); body.add(sh); return { sh, el, hand }; };
  const L = mkLeg(-0.1), R = mkLeg(0.1), AL = mkArm(-0.24), AR = mkArm(0.24);
  body.add(p3Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.62, 20), top, { p: [0, 1.2, 0], s: [1, 1, 0.66] }), p3Mesh(p3Ball(0.21, 18, 10), top, { p: [0, 1.46, 0], s: [1.05, 0.45, 0.7] }));
  if (o.jacket) body.add(p3Mesh(new THREE.CylinderGeometry(0.225, 0.19, 0.64, 20, 1, true, Math.PI * 0.12, Math.PI * 1.76), jk, { p: [0, 1.2, 0], s: [1, 1, 0.7] }), p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20, 1, true, Math.PI * 0.12, Math.PI * 1.76), jk, { p: [0, 0.86, 0], s: [1, 1, 0.7] }));
  if (o.woman && o.skirt) body.add(p3Mesh(new THREE.CylinderGeometry(0.17, o.long ? 0.3 : 0.26, o.long ? 0.8 : 0.5, 22, 1), caCloth(o.skirt), { p: [0, o.long ? 0.55 : 0.7, 0], s: [1, 1, 0.8] }));
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.16; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.1, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.115, 24, 18), skin, { s: [0.88, 1.08, 0.95] }));
  const hair = p3Std(o.hairC || '#2a1a10', 0.8); head.add(p3Mesh(new THREE.SphereGeometry(0.12, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, { p: [0, 0.016, -0.008], s: [0.92, 1.08, 0.98] }));
  if (o.woman) head.add(p3Mesh(new THREE.CylinderGeometry(0.11, 0.13, o.long ? 0.34 : 0.2, 18, 1, true, Math.PI * 0.3, Math.PI * 1.4), hair, { p: [0, -0.06 - (o.long ? 0.08 : 0), -0.01] }));
  if (o.beard) head.add(p3Mesh(new THREE.SphereGeometry(0.105, 18, 10, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.55, Math.PI * 0.4), hair, { p: [0, 0, 0.012] }));
  const eye = p3Std('#0d0a08', 0.3), white = p3Std('#f4f1ea', 0.4); const brows = [-1, 1].map((sd) => p3Mesh(p3Box(0.04, 0.008, 0.01), hair, { p: [sd * 0.038, 0.052, 0.1] })); head.add(...brows);
  head.add(p3Mesh(p3Ball(0.017, 10, 8), white, { p: [-0.038, 0.02, 0.096] }), p3Mesh(p3Ball(0.017, 10, 8), white, { p: [0.038, 0.02, 0.096] }), p3Mesh(p3Ball(0.011, 8, 6), eye, { p: [-0.038, 0.02, 0.109] }), p3Mesh(p3Ball(0.011, 8, 6), eye, { p: [0.038, 0.02, 0.109] }),
    p3Mesh(p3Cone(0.016, 0.045, 6), skin, { p: [0, -0.012, 0.112], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Ball(0.024, 8, 6), skin, { p: [-0.1, 0, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.024, 8, 6), skin, { p: [0.1, 0, 0], s: [0.5, 1, 0.8] }));
  const mouth = new THREE.Group(); mouth.position.set(0, -0.058, 0.1); head.add(mouth); const lip = p3Std('#7a3a2e', 0.6); const mU = p3Mesh(p3Box(0.05, 0.008, 0.01), lip, {}); mouth.add(mU);
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, brows, mouth, pose(p: CaPose & { smile?: number; worry?: number } = {}) {
    const t = p.t || 0, walk = p.walk || 0, ph = t * 6.2, a = Math.sin(ph) * 0.45 * walk;
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * 0.7 * walk; R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * 0.7 * walk;
    body.position.y = walk * 0.03 * Math.abs(Math.sin(ph)); body.rotation.x = (p.lean || 0) + (p.slump || 0) * 0.35;
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    const ar = p.aR || [0, 0, 0], al = p.aL || [0, 0, 0];
    AR.sh.rotation.set(-a * 0.8 - ar[0], 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - walk * 0.25, 0, 0);
    AL.sh.rotation.set(a * 0.8 - al[0], 0, -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - walk * 0.25, 0, 0);
    const hd = p.head || [0, 0]; neck.rotation.set(hd[0] + (p.slump || 0) * 0.5, hd[1], 0);
    const sm = p.smile || 0, wo = p.worry || 0; mU.scale.set(1 + sm * 0.4, 1 + sm * 1.5, 1); mU.position.y = -sm * 0.004 + wo * 0.004; mU.rotation.z = 0;
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * wo * 0.5; b.position.y = 0.052 + sm * 0.006 - wo * 0.004; });
  } });
};
// ---- props: banknote stacks (10.000 $ each = 100 notes of 100 $), a loose flying note, keys, the house key ring, a pen, unpaid bills
const caStack = () => { const tex = caBillTex(), top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), side = p3Std('#b7cfaa', 0.8), band = p3Std('#c9a04a', 0.5);
  const m = new THREE.Mesh(p3Box(0.156, 0.06, 0.066), [side, side, top, side, side, side]); const g = p3Group(m, p3Mesh(p3Box(0.03, 0.062, 0.068), band, {})); g.scale.setScalar(1.6); g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
const caNote = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.156, 0.066, 6, 1), new THREE.MeshStandardMaterial({ map: caBillTex(), roughness: 0.75, side: THREE.DoubleSide })); m.castShadow = true; return m; };
const caKey = () => { const b = p3Std('#d4b25a', 0.25, 1); const g = p3Group(p3Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 20), b, {}), p3Mesh(p3Box(0.008, 0.06, 0.004), b, { p: [0, -0.048, 0] }), p3Mesh(p3Box(0.016, 0.008, 0.004), b, { p: [0.008, -0.07, 0] }));
  const ring = p3Mesh(new THREE.TorusGeometry(0.026, 0.003, 8, 24), caMetal('#c9ccd2', 0.2), { p: [0, 0.03, 0] }); const tag = p3Mesh(p3Box(0.03, 0.04, 0.004), p3Std('#e86a2c', 0.5), { p: [0.04, 0.03, 0] }); return p3Group(g, ring, tag); };
const caBills = () => { const g = new THREE.Group(); const reds = ['FACTURA', 'IMPUESTO', 'SEGURO', 'REPARACIÓN', 'VENCIDO', 'CUOTA'];
  reds.forEach((r, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshStandardMaterial({ map: caTex(420, 580, (c) => { caPaper(c, 420, 580); caTxt(c, r, 210, 70, 44, '#b3241f'); caLines(c, 40, 140, 340, 8, 34); c.strokeStyle = '#b3241f'; c.lineWidth = 8; c.strokeRect(80, 440, 260, 80); caTxt(c, 'PAGAR', 210, 482, 40, '#b3241f'); }), roughness: 0.9, side: THREE.DoubleSide }));
    m.rotation.set(-Math.PI / 2, 0, (caFr(i * 0.61) - 0.5) * 1.2); m.position.set((caFr(i * 0.37) - 0.5) * 0.4, 0.002 + i * 0.002, (caFr(i * 0.73) - 0.5) * 0.3); m.castShadow = true; g.add(m); }); return g; };
// ---- the modern house (front facing +z; footprint x -6..6, z -4..4): a white ground floor with a glass front, a cantilevered wooden upper volume, flat roof slabs, a pivoting front door
const caHouse = () => { const g = new THREE.Group(), white = caPlaster('house', '0.94, 0.93, 0.9'), wood = caSlats('cedar', '0.55, 0.36, 0.22'), dark = caMetal('#22262b', 0.4), slab = caConcrete('slab', '0.82, 0.82, 0.8');
  const add = (m: THREE.Mesh) => { m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(p3Mesh(p3Box(12, 0.4, 8.4), caConcrete('base', '0.55, 0.55, 0.53'), { p: [0, 0.2, 0] }));
  add(p3Mesh(p3Box(5.2, 3.2, 8), white, { p: [-3.4, 2.0, 0] })); add(p3Mesh(p3Box(1.4, 3.2, 8), white, { p: [5.3, 2.0, 0] })); add(p3Mesh(p3Box(12, 3.2, 0.3), white, { p: [0, 2.0, -3.85] }));
  // the glass front of the living room (x -0.8..4.6) with mullions; the warm interior behind it (glow plane)
  CA.inGlow = new THREE.MeshStandardMaterial({ map: caTex(512, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#f7c98a'); gr.addColorStop(1, '#c9874a'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    c.fillStyle = 'rgba(60,40,25,0.75)'; c.fillRect(60, 150, 200, 70); c.fillRect(70, 120, 180, 40); c.fillRect(320, 60, 14, 160); c.beginPath(); c.ellipse(327, 60, 40, 26, 0, 0, 7); c.fill(); c.fillRect(380, 170, 90, 60); }), emissive: '#ffffff', emissiveIntensity: 0.9, toneMapped: false } as any);
  CA.inGlow.emissiveMap = CA.inGlow.map; add(p3Mesh(new THREE.PlaneGeometry(5.4, 3.0), CA.inGlow, { p: [1.9, 2.0, 3.2] }));
  add(p3Mesh(p3Box(5.4, 3.0, 0.04), caGlass(), { p: [1.9, 2.0, 3.98] })); for (let i = 0; i < 5; i++) add(p3Mesh(p3Box(0.07, 3.0, 0.12), dark, { p: [-0.8 + i * 1.35, 2.0, 4.0] }));
  add(p3Mesh(p3Box(5.5, 0.1, 0.14), dark, { p: [1.9, 3.55, 4.0] })); add(p3Mesh(p3Box(5.5, 0.1, 0.14), dark, { p: [1.9, 0.45, 4.0] }));
  // the front door on the left volume (x -2.2): a pivot group hinged at its left edge
  add(p3Mesh(p3Box(1.3, 2.5, 0.1), dark, { p: [-2.2, 1.65, 3.98] })); CA.door = new THREE.Group(); CA.door.position.set(-2.8, 0.4, 4.1); g.add(CA.door);
  CA.door.add(p3Mesh(p3Box(1.15, 2.4, 0.07), caSlats('door', '0.42, 0.27, 0.16', false, 0.1), { p: [0.575, 1.2, 0] }), p3Mesh(p3Box(0.03, 0.6, 0.05), caMetal('#c9ccd2', 0.2), { p: [1.0, 1.15, 0.06] }));
  CA.door.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); add(p3Mesh(new THREE.PlaneGeometry(1.15, 2.4), caGlow('#ffcf8a', 0.9), { p: [-2.225, 1.6, 4.04] })); CA.doorLight = new THREE.PointLight('#ffd9a0', 0, 5, 1.6); CA.doorLight.position.set(-2.2, 2.0, 3.4); g.add(CA.doorLight);
  add(p3Mesh(p3Box(0.5, 0.05, 0.05), caGlow('#fff0d0', 3), { p: [-2.2, 3.05, 4.2] }));
  // upper volume: wooden, cantilevered 1.6 m over the terrace on the right
  add(p3Mesh(p3Box(8.4, 3.0, 7.2), wood, { p: [1.6, 5.1, -0.2] })); add(p3Mesh(p3Box(8.8, 0.25, 7.6), slab, { p: [1.6, 6.7, -0.2] })); add(p3Mesh(p3Box(12.4, 0.3, 8.8), slab, { p: [0, 3.65, 0] }));
  CA.upGlow = []; for (const x of [-1.2, 3.6]) { add(p3Mesh(p3Box(2.6, 1.9, 0.1), dark, { p: [x, 5.1, 3.42] })); const w = add(p3Mesh(new THREE.PlaneGeometry(2.4, 1.7), caGlow('#ffcf8a', 0.6), { p: [x, 5.1, 3.48] })); CA.upGlow.push(w); }
  add(p3Mesh(p3Box(0.1, 3.0, 7.2), dark, { p: [5.82, 5.1, -0.2] }));
  // terrace deck and a glass balustrade on the roof of the ground floor (left)
  add(p3Mesh(p3Box(3.4, 1.0, 0.04), caGlass(), { p: [-4.2, 4.3, 4.0] }));
  return g; };
const caTree = (s = 1, seed = 1) => { const bark = p3Std('#4a3626', 0.9), leaf = (k: number) => p3Std(['#2f6a2a', '#3a7a32', '#27592a'][k % 3], 0.85);
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.16, 2.4, 10), bark, { p: [0, 1.2, 0] })); for (let i = 0; i < 6; i++) g.add(p3Mesh(new THREE.IcosahedronGeometry(0.9 + caFr(seed * 0.7 + i * 0.37) * 0.5, 1), leaf(i + seed), { p: [(caFr(i * 0.61 + seed) - 0.5) * 1.4, 2.6 + caFr(i * 0.43 + seed) * 1.2, (caFr(i * 0.29 + seed) - 0.5) * 1.4] }));
  g.scale.setScalar(s); g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
// the sign on a post: 'venta' (200.000 $), 'vendida', 'alquiler', 'embargo'
const caSignTex = () => caLive(640, 400, (c, key) => { const M: Record<string, [string, string, string]> = { venta: ['SE VENDE', '200.000 $', '#c8102e'], vendida: ['VENDIDA', '¡ENHORABUENA!', '#1f7a4a'], alquiler: ['SE ALQUILA', 'DISPONIBLE', '#1f5aa8'], embargo: ['EN RIESGO', 'IMPAGO DE HIPOTECA', '#5a5a5a'] };
  const [a, b, col] = M[key] || M.venta; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 640, 400); c.fillStyle = col; c.fillRect(0, 0, 640, 210); caTxt(c, a, 320, 110, 92, '#fff'); caTxt(c, b, 320, 300, 66, col); });
// ---- 3D bars for the money charts: a box with a glowing top edge; set(h) grows it from the floor
const caBar = (col: string, w = 0.9, d = 0.9) => { const m = new THREE.Mesh(p3Box(w, 1, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, metalness: 0.3, emissive: col, emissiveIntensity: 0.15 }));
  const edge = p3Mesh(p3Box(w + 0.02, 0.03, d + 0.02), caGlow(col, 2.5), {}); const g = p3Group(m, edge); m.castShadow = m.receiveShadow = true;
  return Object.assign(g, { set(h: number, y0 = 0) { const hh = Math.max(0.001, h); m.scale.y = hh; m.position.y = y0 + hh / 2; edge.position.y = y0 + hh; g.visible = h > 0.002; } }); };

// ---- the set
const CA_IN: Vec3 = [40, 0, 0], CA_BK: Vec3 = [80, 0, 0], CA_CH: Vec3 = [120, 0, 0];
const caIn = (x: number, y: number, z: number): Vec3 => [CA_IN[0] + x, y, z];
const caBk = (x: number, y: number, z: number): Vec3 => [CA_BK[0] + x, y, z];
const caCh = (x: number, y: number, z: number): Vec3 => [CA_CH[0] + x, y, z];
const CA_TABLE: Vec3 = caIn(-1.6, 0.78, 0.6);
const caInit = (w: World) => {
  if (CA.st) return CA.st;
  const st = CA.st = p3Stage(w, { finish: { sat: 1.08, curve: 0.45, vignette: 0.7, grain: 0.015 }, far: 1500 }), scene = st.scene;
  scene.background = null; scene.environmentIntensity = 0.5; scene.fog = new THREE.FogExp2('#c9d6e6', 0.006); w.renderer.toneMappingExposure = 1.05;
  CA.hemi = new THREE.HemisphereLight('#dfe8ff', '#4a5a3a', 0.9); scene.add(CA.hemi);
  const sun = CA.sun = new THREE.DirectionalLight('#ffe2c0', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 160 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
  CA.key = new THREE.SpotLight('#fff2dc', 0, 30, 0.55, 0.5, 1.3); CA.key.castShadow = true; CA.key.shadow.mapSize.set(1024, 1024); CA.key.shadow.bias = -0.0004; scene.add(CA.key, CA.key.target);
  CA.skyU = { uTop: { value: new THREE.Color('#3a6ab0') }, uHor: { value: new THREE.Color('#f4d6b0') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({ uniforms: CA.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP; void main(){ float h = clamp(vP.y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.6)), 1.0); }' }));
  dome.renderOrder = -10; scene.add(dome);
  // ===== EXTERIOR: lawn, driveway, path pavers, the house, trees, hedges, garden bollards, the sign, neighbours far away
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), caLawn()); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(4, 16), caConcrete('drive', '0.58, 0.58, 0.56')); drive.rotation.x = -Math.PI / 2; drive.position.set(4.2, 0.01, 12); drive.receiveShadow = true; scene.add(drive);
  for (let i = 0; i < 8; i++) { const p = p3Mesh(p3Box(1.2, 0.04, 0.7), caConcrete('pav', '0.72, 0.71, 0.68'), { p: [-2.2, 0.02, 5.0 + i * 1.0] }); p.receiveShadow = true; scene.add(p); }
  CA.house = caHouse(); scene.add(CA.house);
  for (const [x, z, s, k] of [[-8.5, 2, 1.2, 1], [8.6, -1, 1.0, 2], [-9.5, -6, 1.4, 3], [13.5, 3, 0.9, 4], [-7, 12, 1.1, 5]]) { const t = caTree(s, k); t.position.set(x, 0, z); scene.add(t); }
  for (let i = 0; i < 6; i++) { const h = p3Mesh(p3Box(1.6, 0.8, 0.7), p3Std('#2f5a2a', 0.9), { p: [-7.5 + i * 1.7 - (i > 2 ? -6.2 : 0), 0.4, 5.6] }); h.castShadow = h.receiveShadow = true; if (i !== 2 && i !== 3) scene.add(h); }
  for (let i = 0; i < 4; i++) scene.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), caMetal('#22262b'), { p: [-2.9 + (i % 2) * 1.4, 0.25, 6.5 + Math.floor(i / 2) * 3] }), p3Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 10), caGlow('#ffe2b0', 3), { p: [-2.9 + (i % 2) * 1.4, 0.52, 6.5 + Math.floor(i / 2) * 3] }));
  CA.signT = caSignTex(); CA.sign = p3Group(p3Mesh(p3Box(0.08, 2.0, 0.08), p3Std('#f0f0f0', 0.5), { p: [0, 1.0, 0] }), p3Mesh(new THREE.PlaneGeometry(1.2, 0.75), new THREE.MeshStandardMaterial({ map: CA.signT, roughness: 0.5, side: THREE.DoubleSide }), { p: [0, 1.55, 0.05] }));
  CA.sign.position.set(-5.2, 0, 7.2); CA.sign.rotation.y = 0.35; CA.sign.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); scene.add(CA.sign);
  for (let i = 0; i < 6; i++) { const nb = p3Mesh(p3Box(9, 5 + (i % 3) * 1.5, 8), caPlaster('nb' + (i % 3), ['0.86, 0.84, 0.8', '0.78, 0.8, 0.82', '0.9, 0.86, 0.78'][i % 3]), { p: [-45 + i * 18, 2.5 + (i % 3) * 0.75, -26] }); nb.receiveShadow = true; scene.add(nb); }
  CA.car = p3Group(p3Mesh(p3Box(4.2, 0.7, 1.8), new THREE.MeshStandardMaterial({ color: '#2a3a52', roughness: 0.25, metalness: 0.6 }), { p: [0, 0.65, 0] }), p3Mesh(p3Box(2.2, 0.55, 1.6), caGlass(), { p: [-0.2, 1.25, 0] }),
    ...[[1.3, 0.85], [1.3, -0.85], [-1.3, 0.85], [-1.3, -0.85]].map(([x, z]) => p3Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), p3Std('#111', 0.8), { p: [x, 0.34, z], r: [Math.PI / 2, 0, 0] })));
  CA.car.position.set(4.2, 0, 9.5); CA.car.rotation.y = Math.PI / 2; CA.car.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); scene.add(CA.car);
  // ===== INTERIOR (x 40): oak floor, white walls, a big window (sky behind), the furnished living room (CA.furn) and a dining table
  const I = CA_IN; const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), caFloor('oak', '0.72, 0.54, 0.36')); fl.rotation.x = -Math.PI / 2; fl.position.set(I[0], 0.01, 0); fl.receiveShadow = true; scene.add(fl);
  const iw = caPlaster('inwall', '0.95, 0.94, 0.91'); scene.add(p3Mesh(p3Box(14, 4, 0.2), iw, { p: [I[0], 2, -4] }), p3Mesh(p3Box(0.2, 4, 12), iw, { p: [I[0] - 7, 2, 1] }), p3Mesh(p3Box(0.2, 4, 12), iw, { p: [I[0] + 7, 2, 1] }));
  scene.add(p3Mesh(p3Box(14, 0.2, 12), iw, { p: [I[0], 4.05, 1] }));
  CA.win = p3Mesh(new THREE.PlaneGeometry(6, 2.8), new THREE.MeshBasicMaterial({ map: caTex(600, 280, (c) => { const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#8fc0ee'); g.addColorStop(0.75, '#e8f0f2'); g.addColorStop(0.76, '#5a8a4a'); g.addColorStop(1, '#3a6a32'); c.fillStyle = g; c.fillRect(0, 0, 600, 280);
    c.fillStyle = '#2f5a2a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(30 + i * 70, 200, 40 + (i % 3) * 12, 0, 7); c.fill(); } }), toneMapped: false }), { p: [I[0] + 1.5, 1.9, -3.88] }); scene.add(CA.win);
  for (let i = 0; i < 4; i++) scene.add(p3Mesh(p3Box(0.06, 2.8, 0.08), caMetal('#22262b'), { p: [I[0] - 1.5 + i * 2, 1.9, -3.86] }));
  CA.inSun = new THREE.SpotLight('#fff0d8', 60, 20, 0.7, 0.6, 1.2); CA.inSun.position.set(I[0] + 1.5, 3.6, -3.2); CA.inSun.target.position.set(I[0] + 0.5, 0, 1.5); CA.inSun.castShadow = true; CA.inSun.shadow.mapSize.set(1024, 1024); scene.add(CA.inSun, CA.inSun.target);
  CA.inFill = new THREE.PointLight('#ffe2c0', 14, 14, 1.4); CA.inFill.position.set(I[0], 3.4, 2); scene.add(CA.inFill);
  const F = CA.furn = new THREE.Group(); scene.add(F); const sofaC = caCloth('#5a6a78', 'sofa');
  F.add(p3Mesh(p3Box(2.6, 0.42, 0.95), sofaC, { p: [I[0] + 1.6, 0.3, 1.2] }), p3Mesh(p3Box(2.6, 0.55, 0.22), sofaC, { p: [I[0] + 1.6, 0.72, 0.8] }), p3Mesh(p3Box(0.22, 0.6, 0.95), sofaC, { p: [I[0] + 0.4, 0.45, 1.2] }), p3Mesh(p3Box(0.22, 0.6, 0.95), sofaC, { p: [I[0] + 2.8, 0.45, 1.2] }));
  F.add(p3Mesh(p3Box(1.2, 0.06, 0.7), caFloor('tbl', '0.6, 0.42, 0.26', 0.3), { p: [I[0] + 1.6, 0.42, 2.4] }), ...[[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].map(([x, z]) => p3Mesh(p3Box(0.05, 0.4, 0.05), caMetal(), { p: [I[0] + 1.6 + x, 0.2, 2.4 + z] })));
  F.add(p3Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.01, 40), caCloth('#c9b8a0', 'rug'), { p: [I[0] + 1.6, 0.02, 2.2] }));
  F.add(p3Rod([I[0] + 3.4, 0, 0.6], [I[0] + 3.4, 1.7, 0.6], 0.02, caMetal()), p3Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.3, 20, 1, true), p3Std('#efe6d0', 0.8), { p: [I[0] + 3.4, 1.8, 0.6] }));
  F.add(p3Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.45, 16), p3Std('#d8d0c4', 0.6), { p: [I[0] - 0.4, 0.22, 0.2] })); for (let i = 0; i < 7; i++) F.add(p3Mesh(p3Ball(0.22, 8, 6), p3Std('#2f6a2a', 0.85), { p: [I[0] - 0.4 + Math.cos(i) * 0.15, 0.7 + (i % 3) * 0.15, 0.2 + Math.sin(i) * 0.15], s: [1, 1.6, 0.6] }));
  F.add(p3Mesh(p3Box(3, 0.04, 0.35), caFloor('shelf', '0.6, 0.42, 0.26', 0.3), { p: [I[0] - 4.5, 1.6, -3.7] }), p3Mesh(p3Box(3, 0.04, 0.35), caFloor('shelf', '0.6, 0.42, 0.26', 0.3), { p: [I[0] - 4.5, 2.2, -3.7] }));
  for (let i = 0; i < 9; i++) F.add(p3Mesh(p3Box(0.05 + (i % 3) * 0.02, 0.3 + (i % 2) * 0.06, 0.22), p3Std(['#a83a2a', '#2a5a8a', '#d8b04a', '#3a3a3a'][i % 4], 0.7), { p: [I[0] - 5.7 + i * 0.12 + (i > 4 ? 0.6 : 0), 1.78, -3.7] }));
  F.add(p3Mesh(p3Box(1.4, 0.9, 0.04), new THREE.MeshStandardMaterial({ map: caTex(280, 180, (c) => { const g = c.createLinearGradient(0, 0, 280, 180); g.addColorStop(0, '#e8a050'); g.addColorStop(1, '#3a6ab0'); c.fillStyle = g; c.fillRect(0, 0, 280, 180); c.fillStyle = '#f4e6c4'; c.beginPath(); c.arc(190, 70, 30, 0, 7); c.fill(); }), roughness: 0.6 }), { p: [I[0] - 6.88, 2.0, 0.5], r: [0, Math.PI / 2, 0] }));
  F.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  // the dining table where the money goes (always there), two chairs
  const tw = caFloor('dtable', '0.42, 0.28, 0.17', 0.35); CA.table = p3Group(p3Mesh(p3Box(2.0, 0.06, 1.0), tw, { p: [0, 0.75, 0] }), ...[[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]].map(([x, z]) => p3Mesh(p3Box(0.06, 0.72, 0.06), caMetal(), { p: [x, 0.36, z] })));
  CA.table.position.set(CA_TABLE[0], 0, CA_TABLE[2]); for (const [dz, ry] of [[-0.75, 0], [0.75, Math.PI]]) { const ch = p3Group(p3Mesh(p3Box(0.45, 0.05, 0.45), tw, { p: [0, 0.46, 0] }), p3Mesh(p3Box(0.45, 0.5, 0.04), tw, { p: [0, 0.72, -0.21] }), ...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => p3Mesh(p3Box(0.03, 0.46, 0.03), caMetal(), { p: [x, 0.23, z] })));
    ch.position.set(CA_TABLE[0], 0, CA_TABLE[2] + dz); ch.rotation.y = ry; ch.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(ch); } CA.table.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(CA.table);
  CA.pendant = p3Group(p3Rod([0, 4, 0], [0, 2.1, 0], 0.006, caMetal()), p3Mesh(new THREE.ConeGeometry(0.28, 0.3, 24, 1, true), p3Std('#1d2024', 0.4, 0.6), { p: [0, 2.0, 0], r: [0, 0, 0] }), p3Mesh(p3Ball(0.07, 12, 10), caGlow('#fff0d0', 4), { p: [0, 1.9, 0] }));
  CA.pendant.position.set(CA_TABLE[0], 0, CA_TABLE[2]); scene.add(CA.pendant); CA.tableLight = new THREE.PointLight('#ffe2b0', 10, 5, 1.6); CA.tableLight.position.set(CA_TABLE[0], 1.8, CA_TABLE[2]); scene.add(CA.tableLight);
  CA.stacks = Array.from({ length: 20 }, () => { const s = caStack(); scene.add(s); return s; });
  CA.notes = Array.from({ length: 24 }, () => { const n = caNote(); scene.add(n); return n; });
  CA.bills = caBills(); scene.add(CA.bills);
  CA.keys = caKey(); scene.add(CA.keys); CA.keys2 = caKey(); scene.add(CA.keys2);
  CA.contractT = caContractTex(); CA.contract = p3Mesh(new THREE.PlaneGeometry(0.42, 0.565), new THREE.MeshStandardMaterial({ map: CA.contractT, roughness: 0.85 }), {}); scene.add(CA.contract);
  CA.pen = p3Group(p3Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10), p3Std('#111', 0.3, 0.5), {}), p3Mesh(new THREE.ConeGeometry(0.006, 0.02, 10), p3Std('#c9a04a', 0.3, 1), { p: [0, -0.08, 0], r: [Math.PI, 0, 0] })); scene.add(CA.pen);
  CA.phoneT = caPhoneTex(); CA.phone = p3Group(p3Mesh(p3Box(0.075, 0.15, 0.008), p3Std('#111', 0.3, 0.5), {}), p3Mesh(new THREE.PlaneGeometry(0.068, 0.138), new THREE.MeshBasicMaterial({ map: CA.phoneT, toneMapped: false }), { p: [0, 0, 0.0045] })); scene.add(CA.phone);
  // ===== BANK (x 80): pale stone floor, a wall with the bank's name, a white desk, the advisor's monitor, two chairs, glass partitions, a plant
  const B = CA_BK; const bf = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), caConcrete('bfloor', '0.8, 0.79, 0.76')); bf.rotation.x = -Math.PI / 2; bf.position.set(B[0], 0.01, 0); bf.receiveShadow = true; scene.add(bf);
  scene.add(p3Mesh(p3Box(16, 4.5, 0.2), caPlaster('bwall', '0.9, 0.91, 0.93'), { p: [B[0], 2.25, -3.5] }), p3Mesh(p3Box(5.2, 4.5, 0.06), caSlats('bwood', '0.5, 0.34, 0.22'), { p: [B[0] - 2.5, 2.25, -3.38] }));
  scene.add(p3Mesh(new THREE.PlaneGeometry(3.2, 0.7), new THREE.MeshBasicMaterial({ map: caTex(1280, 280, (c) => { c.clearRect(0, 0, 1280, 280); caTxt(c, 'BANCO NACIONAL', 640, 120, 140, '#1f3a5a'); caTxt(c, 'HIPOTECAS · AHORRO', 640, 235, 60, '#6a7a8a', 700); }), transparent: true }), { p: [B[0] + 2.6, 3.2, -3.38] }));
  scene.add(p3Mesh(p3Box(16, 0.2, 14), caPlaster('bceil', '0.95, 0.95, 0.95'), { p: [B[0], 4.55, 0] })); for (let i = 0; i < 4; i++) scene.add(p3Mesh(p3Box(2.4, 0.04, 0.3), caGlow('#f4f8ff', 2.5), { p: [B[0] - 4.5 + i * 3, 4.43, 0.5] }));
  CA.bLight = new THREE.PointLight('#eef4ff', 22, 16, 1.3); CA.bLight.position.set(B[0], 4.0, 1); scene.add(CA.bLight);
  CA.desk = p3Group(p3Mesh(p3Box(2.2, 0.06, 0.95), p3Std('#f2f2f0', 0.3), { p: [0, 0.76, 0] }), p3Mesh(p3Box(0.06, 0.74, 0.9), p3Std('#f2f2f0', 0.3), { p: [-1.05, 0.37, 0] }), p3Mesh(p3Box(0.06, 0.74, 0.9), p3Std('#f2f2f0', 0.3), { p: [1.05, 0.37, 0] }), p3Mesh(p3Box(2.1, 0.5, 0.04), p3Std('#e2e2e0', 0.3), { p: [0, 0.5, -0.4] }));
  CA.desk.position.set(B[0], 0, -0.6); CA.desk.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); scene.add(CA.desk);
  CA.screenT = caScreen(); CA.monitor = p3Group(p3Mesh(p3Box(0.8, 0.5, 0.03), p3Std('#151719', 0.3, 0.4), {}), p3Mesh(new THREE.PlaneGeometry(0.76, 0.46), new THREE.MeshBasicMaterial({ map: CA.screenT, toneMapped: false }), { p: [0, 0, 0.017] }), p3Mesh(p3Box(0.05, 0.3, 0.05), caMetal(), { p: [0, -0.35, -0.03] }), p3Mesh(p3Box(0.3, 0.02, 0.2), caMetal(), { p: [0, -0.5, -0.03] }));
  CA.monitor.position.set(B[0] + 0.45, 1.29, -0.85); CA.monitor.rotation.y = -0.5; scene.add(CA.monitor);
  const chair = (x: number, z: number, ry: number) => { const c = p3Group(p3Mesh(p3Box(0.5, 0.08, 0.5), p3Std('#2a3346', 0.6), { p: [0, 0.46, 0] }), p3Mesh(p3Box(0.5, 0.55, 0.06), p3Std('#2a3346', 0.6), { p: [0, 0.75, -0.23] }), p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), caMetal(), { p: [0, 0.22, 0] }), p3Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 16), caMetal(), { p: [0, 0.02, 0] }));
    c.position.set(x, 0, z); c.rotation.y = ry; c.traverse((m: any) => { if (m.isMesh) m.castShadow = true; }); scene.add(c); return c; };
  chair(B[0], -1.45, 0); chair(B[0] - 0.4, 0.45, Math.PI); chair(B[0] + 0.45, 0.45, Math.PI);
  for (const x of [-6, 6]) scene.add(p3Mesh(p3Box(0.04, 3, 4), caGlass(), { p: [B[0] + x, 1.5, 0] }));
  scene.add(p3Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 16), p3Std('#e8e8e4', 0.5), { p: [B[0] - 3.2, 0.25, -2.6] })); for (let i = 0; i < 9; i++) scene.add(p3Mesh(p3Ball(0.25, 8, 6), p3Std('#2f6a2a', 0.85), { p: [B[0] - 3.2 + Math.cos(i * 0.7) * 0.2, 0.8 + (i % 3) * 0.25, -2.6 + Math.sin(i * 0.7) * 0.2], s: [1, 1.7, 0.6] }));
  CA.folder = p3Mesh(p3Box(0.32, 0.02, 0.24), p3Std('#1f5aa8', 0.6), { p: [B[0] - 0.3, 0.8, -0.4] }); scene.add(CA.folder);
  // ===== CHART studio (x 120): dark glossy floor, a back glow, bars (price / down payment / loan, years of equity, expenses), coins, labels
  const C = CA_CH; const cf = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#0c111a', roughness: 0.18, metalness: 0.6 })); cf.rotation.x = -Math.PI / 2; cf.position.set(C[0], 0.01, 0); cf.receiveShadow = true; scene.add(cf);
  for (let i = -10; i <= 10; i++) { scene.add(p3Mesh(p3Box(40, 0.005, 0.01), caGlow('#1f3a5a', 1), { p: [C[0], 0.015, i * 2] })); scene.add(p3Mesh(p3Box(0.01, 0.005, 40), caGlow('#1f3a5a', 1), { p: [C[0] + i * 2, 0.015, 0] })); }
  CA.chGlow = caHalo('90,150,255', caCh(0, 4, -14), 40, 0.25); scene.add(CA.chGlow);
  CA.chLight = new THREE.PointLight('#cfe0ff', 30, 30, 1.2); CA.chLight.position.set(C[0], 7, 6); scene.add(CA.chLight);
  CA.bars = { price: caBar('#e8e2d4', 1.3, 1.3), down: caBar('#f2c14e', 1.3, 1.3), loan: caBar('#3a7ad8', 1.3, 1.3) }; Object.values(CA.bars).forEach((b: any) => scene.add(b));
  CA.years = Array.from({ length: 6 }, () => ({ debt: caBar('#3a7ad8', 0.8, 0.8), eq: caBar('#2fd07a', 0.8, 0.8) })); CA.years.forEach((y: any) => scene.add(y.debt, y.eq));
  CA.rentBar = caBar('#2fd07a', 1.6, 1.6); scene.add(CA.rentBar); CA.costs = ['#e86a2c', '#d9362f', '#8a5ad0', '#c9a04a', '#4a9aa0', '#6a7a8a'].map((c) => { const b = caBar(c, 1.6, 1.6); scene.add(b); return b; });
  CA.labels = {}; const L = (k: string, txt: string, bg: string, fg = '#fff', wm = 1.6, size = 64) => { const s = caLabel(txt, bg, fg, wm, size); scene.add(s); CA.labels[k] = s; };
  L('p200', '200.000 $', '#f4efe2', '#141414', 2.0); L('d40', '40.000 $ · 20 %', '#f2c14e', '#141414', 1.45); L('l160', '160.000 $ · 80 %', '#3a7ad8', '#fff', 1.45); L('banco', 'BANCO', '#3a7ad8', '#fff', 1.2); L('tu', 'TÚ', '#f2c14e', '#141414', 1.2);
  L('alq', 'ALQUILER', '#2fd07a', '#08130c', 1.5); ['CUOTA', 'IMPUESTOS', 'SEGURO', 'MANTENIMIENTO', 'REPARACIONES', 'MESES VACÍOS'].forEach((t, i) => L('c' + i, t, ['#e86a2c', '#d9362f', '#8a5ad0', '#c9a04a', '#4a9aa0', '#6a7a8a'][i], '#fff', 1.3, 56));
  L('deuda', 'DEUDA', '#3a7ad8', '#fff', 1.3); L('tuyo', 'TU PARTE', '#2fd07a', '#08130c', 1.3); L('nog', 'NO GARANTIZADO', '#d9362f', '#fff', 1.5, 58); L('riesgo', 'RIESGO', '#d9362f', '#fff', 1.6);
  CA.arrowUp = p3Group(p3Mesh(p3Box(0.25, 2.2, 0.25), caGlow('#2fd07a', 1.4), { p: [0, 1.1, 0] }), p3Mesh(new THREE.ConeGeometry(0.4, 0.6, 4), caGlow('#2fd07a', 1.4), { p: [0, 2.5, 0], r: [0, Math.PI / 4, 0] })); scene.add(CA.arrowUp);
  CA.dash = p3Group(...Array.from({ length: 10 }, (_, i) => p3Mesh(p3Box(0.12, 0.25, 0.12), caGlow('#ff6a5a', 1.6), { p: [0, i * 0.34, 0] }))); scene.add(CA.dash);
  // ===== people
  CA.dan = caPerson({ top: '#e8e6e0', jacket: '#2a3a5a', pants: '#3a4252', skin: '#d4a07a', hairC: '#2a1a10' }); scene.add(CA.dan);
  CA.laura = caPerson({ top: '#f4f4f2', jacket: '#3a3f4a', pants: '#3a3f4a', skin: '#e8c0a0', hairC: '#5a3a22', woman: true, skirt: '#3a3f4a' }); scene.add(CA.laura);
  CA.sofia = caPerson({ top: '#e86a2c', pants: '#2f4a6a', skin: '#a8724a', hairC: '#1a1210', woman: true, long: true }); scene.add(CA.sofia);
  CA.dust = p3Swarm(120, p3Ball(0.006, 4, 3), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: 0.55, toneMapped: false })); scene.add(CA.dust);
  return st;
};

// ---- per-frame helpers
// light: 'day' (sunny afternoon), 'gold' (golden hour), 'dusk' (blue hour, windows lit), 'in' (indoors), 'grim' (cold, grey, desaturated: the risks)
const caSky = (mode: 'day' | 'gold' | 'dusk' | 'in' | 'grim') => { const s = CA.st.scene, f = s.fog as THREE.FogExp2;
  const M: any = { day: ['#3a74c0', '#cfe2f2', '#c9d8e8', 0.004, '#e8f0ff', 1.0, '#fff2dc', 2.6, 0.55, 0.3], gold: ['#3a5a9a', '#f4b878', '#e8c8a8', 0.005, '#ffe2c0', 0.8, '#ffb870', 2.6, 0.45, 0.9],
    dusk: ['#0e1a3a', '#e88a5a', '#3a3a52', 0.006, '#6a7aa0', 0.5, '#ff9a5a', 0.9, 0.25, 1.6], in: ['#3a74c0', '#cfe2f2', '#c9d8e8', 0.002, '#fff6ea', 0.55, '#fff2dc', 0.0, 0.5, 0.3], grim: ['#4a525e', '#8a9098', '#7a808a', 0.01, '#9aa4b0', 0.55, '#c8d0dc', 0.8, 0.3, 0.05] }[mode];
  CA.skyU.uTop.value.set(M[0]); CA.skyU.uHor.value.set(M[1]); f.color.set(M[2]); f.density = M[3]; CA.hemi.color.set(M[4]); CA.hemi.intensity = M[5]; CA.sun.color.set(M[6]); CA.sun.intensity = M[7]; s.environmentIntensity = M[8];
  CA.inGlow.emissiveIntensity = M[9]; CA.upGlow.forEach((m: any) => (m.material.emissiveIntensity = M[9] * 0.8)); CA.mode = mode;
  CA.inSun.intensity = mode === 'grim' ? 10 : 60; CA.inSun.color.set(mode === 'grim' ? '#b8c8e0' : '#fff0d8'); CA.inFill.intensity = mode === 'grim' ? 3 : 14; CA.tableLight.intensity = mode === 'grim' ? 2 : 10; };
const caRest = (t: number) => {
  for (const o of [CA.dan, CA.laura, CA.sofia, CA.keys, CA.keys2, CA.contract, CA.pen, CA.phone, CA.bills, CA.arrowUp, CA.dash, ...CA.stacks, ...CA.notes]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  Object.values(CA.bars).forEach((b: any) => b.set(0)); CA.years.forEach((y: any) => { y.debt.set(0); y.eq.set(0); }); CA.rentBar.set(0); CA.costs.forEach((b: any) => b.set(0)); Object.values(CA.labels).forEach((s: any) => caOp(s, 0)); CA.chLight.intensity = 30; CA.chLight.color.set('#cfe0ff');
  CA.furn.visible = true; CA.door.rotation.y = 0; CA.doorLight.intensity = 0; CA.signT.paint('venta'); CA.screenT.paint('0|0|0|0|0'); CA.contractT.paint('0'); CA.phoneT.paint('5|0'); CA.inGlowK = 1; CA.key.intensity = 0; CA.dust.visible = false;
  CA.st.grade.uniforms.uGray.value = 0; CA.car.visible = false; caSky('day'); };
const caLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0) => { CA.st.look([pos[0] + Math.sin(t * 0.7) * 0.015, pos[1] + Math.sin(t * 0.9) * 0.012, pos[2]], target, fov, roll);
  CA.sun.position.set(target[0] + 18, target[1] + 26, target[2] + 14); CA.sun.target.position.set(...target); };
const caCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38, fov2 = fov) => caLook(caMix(a, b, p3Smooth(u)), caMix(ta, tb, p3Smooth(u)), p3Lerp(fov, fov2, p3Smooth(u)), t);
// orbit around a point: angle a (radians, 0 = from +z), radius r, height h
const caOrbit = (c: Vec3, a: number, r: number, h: number): Vec3 => [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r];
const caAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
const caSpot = (p: Vec3, k = 60, from: Vec3 = [-0.6, 2.2, 0.6], angle = 0.55) => { CA.key.intensity = k; CA.key.angle = angle; CA.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); CA.key.target.position.set(...p); };
const caE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
// the money on the table: n stacks (0..4) laid out in a row; k = how far they have dropped in (0..1 each, staggered)
const caStacksAt = (t: number, n: number, t0: number, p: Vec3 = CA_TABLE) => { for (let i = 0; i < 4; i++) { const s = CA.stacks[i], k = caE(t, t0 + i * 0.25, 0.35); if (i >= n || k <= 0) continue; s.visible = true;
  s.position.set(p[0] - 0.42 + i * 0.28, p[1] + 0.05 + (1 - k) * 0.6, p[2] + 0.05); s.rotation.set(0, (1 - k) * 0.8 + (i % 2) * 0.06, 0); } };
// loose notes fluttering along a path from a to b (k 0..1), deterministic per note
const caNotesFly = (t: number, a: Vec3, b: Vec3, k: number, n = 18, spread = 0.6) => { for (let i = 0; i < Math.min(n, CA.notes.length); i++) { const m = CA.notes[i], u = p3Clamp(k * 1.4 - i * 0.02);
  if (u <= 0 || u >= 1) continue; m.visible = true; const p = caMix(a, b, u); m.position.set(p[0] + (caFr(i * 0.61) - 0.5) * spread, p[1] + Math.sin(u * Math.PI) * 0.5 + (caFr(i * 0.37) - 0.5) * spread * 0.5, p[2] + (caFr(i * 0.83) - 0.5) * spread);
  m.rotation.set(t * (2 + i % 3) + i, t * 1.3 + i * 0.7, Math.sin(t * 4 + i) * 0.6); } };
const caDust = (t: number, c: Vec3, R = 1.6, H = 2.0) => { const D = CA.dust; D.visible = true; for (let i = 0; i < 120; i++) { const ph = caFr(t * 0.03 + i * 0.618034);
  D.put(i, c[0] + (caFr(i * 0.754877) - 0.5) * R * 2 + Math.sin(t * 0.3 + i) * 0.05, c[1] + ph * H, c[2] + (caFr(i * 0.569840) - 0.5) * R * 2, 1); } D.done(); };
const caLab = (k: string, p: Vec3, op: number) => { const s = CA.labels[k]; caOp(s, op); s.position.set(...p); };
// the price bar split: k1 = the price bar grows, k2 = it splits into down payment (bottom, gold) and loan (top, blue). Height 4 m = 200.000 $
const caSplit = (k1: number, k2: number, c: Vec3 = caCh(0, 0, 0)) => { const H = 4; const b = CA.bars;
  b.price.position.set(c[0], 0, c[2]); b.down.position.set(c[0] + k2 * 1.6, 0, c[2]); b.loan.position.set(c[0] - k2 * 1.6, 0, c[2]);
  if (k2 < 0.15) { b.price.set(H * k1); b.down.set(0); b.loan.set(0); } else { b.price.set(0); b.down.set(H * 0.2); b.loan.set(H * 0.8 * (0.2 + 0.8 * k2) ); } };
const caShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = caInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const CA_TESTS = [
  { id: 'test-house', fn(t: number, u: number) { caSky('gold'); caLook(caOrbit([0, 2.5, 0], 0.45 + u * 0.3, 34, 1.2), [0.5, 3.4, 0], 40, t); } },
  { id: 'test-dusk', fn(t: number, u: number) { caSky('dusk'); CA.car.visible = true; caLook([13, 2.6, 26], [0, 3.0, 2], 36, t); } },
  { id: 'test-door', fn(t: number, u: number) { caSky('day'); CA.door.rotation.y = -1.4 * u; CA.doorLight.intensity = 6 * u; caAt(CA.dan, [-2.2, 0.4, 5.4], Math.PI, { aR: [0.9 * u, 0.1, 0.4] }); CA.keys.visible = true; CA.keys.position.set(-1.9, 1.45, 4.9); caLook([0.5, 1.7, 9.5], [-2.2, 1.6, 4.4], 34, t); } },
  { id: 'test-hold', fn(t: number, u: number) { caSky('gold'); caAt(CA.dan, [0, 0, 8], 0, { aR: [1.2, 0.15, 0.9], aL: [1.2, 0.15, 0.9], smile: 0.2 }); CA.stacks.forEach((s: any, i: number) => { s.visible = true; s.position.set(-0.08 + (i % 2) * 0.16, 1.25 + Math.floor(i / 2) * 0.06, 8.38); });
    caLook([0.8, 1.45, 12.2], [0, 1.15, 8], 34, t); } },
  { id: 'test-table', fn(t: number, u: number) { caSky('in'); caStacksAt(t, 4, t - 2); caAt(CA.dan, caIn(-1.6, 0, 1.6), Math.PI, { aR: [0.9, 0.1, 0.6], aL: [0.9, 0.1, 0.6] }); caLook(caIn(-0.6, 1.75, 3.6), [CA_TABLE[0], 0.95, CA_TABLE[2]], 36, t); } },
  { id: 'test-room', fn(t: number, u: number) { caSky('in'); caLook(caIn(-3.2, 1.6, 5.5), caIn(1.2, 1.0, -0.5), 44, t); } },
  { id: 'test-empty', fn(t: number, u: number) { caSky('grim'); CA.furn.visible = false; CA.bills.visible = true; CA.bills.position.set(CA_TABLE[0], 0.785, CA_TABLE[2]); caAt(CA.dan, caIn(-1.6, 0, -0.1), 0, { sit: 1, slump: 1, worry: 1, aR: [1.2, 0.2, 1.6], aL: [1.2, 0.2, 1.6] });
    CA.st.grade.uniforms.uGray.value = 0.5; caLook(caIn(-0.6, 1.7, 4.2), caIn(-1.6, 0.95, 0.3), 38, t); } },
  { id: 'test-bank', fn(t: number, u: number) { caSky('in'); CA.screenT.paint(u > 0.5 ? '1|1|1|1|1' : '1|1|0|0|0'); caAt(CA.laura, caBk(0, 0, -1.45), 0, { sit: 1, aR: [0.6, 0, 0.9], smile: 0.3 }); caAt(CA.dan, caBk(-0.4, 0, 0.45), Math.PI, { sit: 1, aR: [0.3, 0, 0.6] });
    caLook(caBk(-1.9, 1.75, 2.6), caBk(-0.1, 1.05, -0.7), 40, t); } },
  { id: 'test-screen', fn(t: number, u: number) { caSky('in'); CA.screenT.paint(u > 0.5 ? '1|1|1|1|1' : '1|1|0|0|0'); caLook([CA.monitor.position.x - 0.5, 1.33, 0.0], [CA.monitor.position.x, 1.29, -0.85], 34, t); } },
  { id: 'test-split', fn(t: number, u: number) { caSky('in'); caSplit(1, u); caLab('p200', caCh(0, 4.35, 0.8), 1 - u); caLab('d40', caCh(1.6, 1.2, 0.9), u); caLab('l160', caCh(-1.6, 3.55, 0.9), u); caLook(caCh(0, 3.0, 13), caCh(0, 2.2, 0), 38, t); } },
  { id: 'test-equity', fn(t: number, u: number) { caSky('in'); CA.years.forEach((y: any, i: number) => { const d = 3.2 * (1 - i * 0.15 * u), e = 4 - d; y.debt.position.set(CA_CH[0] - 3 + i * 1.2, 0, 0); y.eq.position.set(CA_CH[0] - 3 + i * 1.2, 0, 0); y.debt.set(d, e); y.eq.set(e); });
    caLab('deuda', caCh(-3, 4.4, 0.5), 1); caLab('tuyo', caCh(3, 4.4, 0.5), 1); caLook(caCh(0, 3, 17), caCh(0, 2.2, 0), 38, t); } },
  { id: 'test-costs', fn(t: number, u: number) { caSky('in'); CA.rentBar.position.set(CA_CH[0] - 2.5, 0, 0); CA.rentBar.set(3); CA.costs.forEach((b: any, i: number) => { b.position.set(CA_CH[0] + 0.3 + (i % 3) * 1.8, 0, Math.floor(i / 3) * -2); b.set(0.5 + i * 0.15); caLab('c' + i, caCh(0.3 + (i % 3) * 1.8, 1.4 + i * 0.15, Math.floor(i / 3) * -2 + 0.9), 1); });
    caLab('alq', caCh(-2.5, 3.5, 0.9), 1); caLook(caCh(0.5, 4, 10), caCh(0.5, 1.4, -0.5), 40, t); } },
  { id: 'test-people', fn(t: number, u: number) { caSky('gold'); caAt(CA.dan, [-1.2, 0, 7], 0.3, { walk: 1, t }); caAt(CA.sofia, [0.6, 0, 7.2], -0.3, { aR: [0.9, 0.2, 0.5], smile: 0.5 }); caAt(CA.laura, [2.2, 0, 7], -0.5, { smile: 0.3 }); caLook([0.5, 1.5, 15], [0.5, 1.0, 7], 36, t); } },
  { id: 'test-props', fn(t: number, u: number) { caSky('in'); CA.contract.visible = true; CA.contract.position.set(CA_TABLE[0], 0.785, CA_TABLE[2] + 0.1); CA.contract.rotation.set(-Math.PI / 2, 0, 0.05); CA.contractT.paint(String(Math.round(u * 10)));
    CA.phone.visible = true; CA.phone.position.set(CA_TABLE[0] + 0.45, 0.79, CA_TABLE[2] + 0.1); CA.phone.rotation.set(-Math.PI / 2, 0, -0.2); CA.phoneT.paint(u > 0.5 ? '8|1' : '5|0');
    CA.keys.visible = true; CA.keys.position.set(CA_TABLE[0] - 0.4, 0.79, CA_TABLE[2] + 0.1); CA.keys.rotation.set(-Math.PI / 2, 0, 0.3); caLook([CA_TABLE[0] + 0.05, 1.9, CA_TABLE[2] + 1.0], [CA_TABLE[0] + 0.05, 0.78, CA_TABLE[2] + 0.1], 36, t); } },
];
caShots(CA_TESTS as any[], (t, u, shot: any, s) => { caRest(t); shot.fn(t, u, s); });
