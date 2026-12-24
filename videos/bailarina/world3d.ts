// World of "La llamaron bailarina" (3D cartoon, in the style of the reference video). Every name starts with "ba".
// Sets (one scene, far apart, all simple interiors so it renders fast):
//  SUMMIT hall (origin): blue backdrop with the summit screen, a row of flags, the host's podium; the curved delegates' table with the
//    "MÉXICO" placard and a microphone; behind her seat a wood wall with 5 picture frames that show "?" and later the 5 achievements.
//  BALLET studio (x 100): wooden floor, mirror wall, barre, a door; pink slippers that end up hanging on the barre.
//  CHOICE (x 150): two doors side by side (ballet pink / physics blue), she walks through the blue one.
//  CLASSROOM (x 200): chalkboard with formulas, desks.   GLOBE (x 300): space, a stylized globe with two pins and an arc.
//  STAGE (x 400): red curtain, a doctoral graduation.     MEDAL (x 500): dark room, a big gold medal and a crowd of scientists.
//  FLAG (x 600): a green-white-red backdrop and the presidential sash.
// Cast: Claudia (girl in a tutu, student, adult in a burgundy jacket), the host (navy suit, red tie, swept blond hair), students, a professor.
const BA: any = {};
const baFr = (x: number) => x - Math.floor(x);
const baMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const BA_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const baTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const baGlow = (c: string, k = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const baShadow = (g: THREE.Object3D, cast = true, rec = true) => { g.traverse((c: any) => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = rec; } }); return g; };
const baM = (c: string, r = 0.75, m = 0) => p3Std(c, r, m);
const baPic = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rough = 0.8) => new THREE.MeshStandardMaterial({ map: baTex(w, h, draw), roughness: rough });
const baWood = (key: string, base: string, w = 0.16) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), 'ba-wood-' + key, { bump: 0.004, color: `
  vec3 m = mod(p3World, 16.0); vec2 q = vec2(m.x + m.z * 0.13, m.y + m.z); float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.94, 1.0, fract(b));
  float grain = p3N(vec2(id * 5.0 + q.y * 1.5, q.x * 60.0)) * 0.5 + p3N(vec2(q.y * 30.0, id)) * 0.5; vec3 c = vec3(${base}) * (0.86 + 0.2 * p3H1(vec2(id, 2.0))) * (0.9 + 0.18 * grain); c *= 1.0 - 0.35 * seam; diffuseColor.rgb = c; p3Ht = grain * 0.3 - seam;` });

// ---- people: jointed cartoon figures (same rig as the other videos, its own names)
type BaPose = { walk?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number; smile?: number; worry?: number; open?: number; lids?: number; talk?: number; arabesque?: number };
const baPerson = (o: { top: string; bottom?: string; skirt?: boolean; tutu?: string; skin?: string; hairC?: string; hair?: 'bun' | 'swept' | 'short' | 'bald'; tie?: string; kid?: number; shoes?: string; gown?: boolean; cap?: boolean; sash?: boolean; big?: number; glasses?: boolean }) => {
  const skin = baM(o.skin || '#e8b896', 0.55), top = baM(o.top, 0.8), bottom = baM(o.bottom || o.top, 0.8), shoe = baM(o.shoes || '#2a1e18', 0.4);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ'; const bw = o.big || 1;
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    const lm = o.skirt || o.tutu ? skin : bottom; hip.add(p3Mesh(new THREE.CylinderGeometry(0.075 * bw, 0.062, 0.47, 12), lm, { p: [0, -0.22, 0] }));
    knee.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.36, 12), lm, { p: [0, -0.17, 0] }), p3Mesh(p3Box(0.1, 0.07, 0.24), o.tutu ? baM('#f4a8c4', 0.5) : shoe, { p: [0, -0.4, 0.05] })); hip.add(knee); body.add(hip); return { hip, knee }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x * bw, 1.46, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sh.add(p3Mesh(new THREE.CylinderGeometry(0.062 * bw, 0.054, 0.33, 12), o.tutu ? skin : top, { p: [0, -0.15, 0] })); el.add(p3Mesh(new THREE.CylinderGeometry(0.054, 0.047, 0.28, 12), o.tutu ? skin : top, { p: [0, -0.14, 0] }),
      p3Mesh(p3Ball(0.052, 12, 10), skin, { p: [0, -0.31, 0], s: [0.85, 1.2, 0.7] })); const hand = new THREE.Group(); hand.position.y = -0.33; el.add(hand); sh.add(el); body.add(sh); return { sh, el, hand }; };
  const L = mkLeg(-0.095), R = mkLeg(0.095), AL = mkArm(-0.24), AR = mkArm(0.24);
  body.add(p3Mesh(new THREE.CylinderGeometry(0.21 * bw, 0.17 * bw, 0.62, 22), top, { p: [0, 1.2, 0], s: [1, 1, 0.72] }), p3Mesh(p3Ball(0.21 * bw, 20, 10), top, { p: [0, 1.46, 0], s: [1.06, 0.45, 0.74] }));
  if (o.skirt) body.add(p3Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.55, 20), bottom, { p: [0, 0.68, 0], s: [1, 1, 0.8] }));
  else body.add(p3Mesh(new THREE.CylinderGeometry(0.175 * bw, 0.18 * bw, 0.14, 20), bottom, { p: [0, 0.9, 0], s: [1, 1, 0.74] }));
  if (o.tutu) body.add(p3Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.06, 28), baM(o.tutu, 0.6), { p: [0, 0.9, 0] }), p3Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.05, 28), baM('#fbd0e0', 0.6), { p: [0, 0.94, 0] }));
  if (o.tie) { body.add(p3Mesh(p3Box(0.1, 0.5, 0.02), baM('#f4f2ee', 0.6), { p: [0, 1.28, 0.148] }), p3Mesh(p3Box(0.055, 0.42, 0.025), baM(o.tie, 0.5), { p: [0, 1.25, 0.158] })); }
  if (o.gown) body.add(p3Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.0, 20), baM('#1a1a22', 0.7), { p: [0, 0.95, 0], s: [1, 1, 0.8] }));
  if (o.sash) { const s = new THREE.Group(); s.position.set(0, 1.2, 0); s.rotation.z = -0.62; ['#1e7a3e', '#f4f2ee', '#c8202e'].forEach((c, i) => s.add(p3Mesh(p3Box(0.05, 0.95, 0.03), baM(c, 0.5), { p: [(i - 1) * 0.05, 0, 0.16] }))); body.add(s); BA.sashParts = (BA.sashParts || []).concat([s]); }
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.17; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.125, 26, 20), skin, { s: [0.9, 1.06, 0.96] }));
  const hairM = baM(o.hairC || '#2a1c14', 0.7);
  if (o.hair !== 'bald') head.add(p3Mesh(new THREE.SphereGeometry(0.132, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, { p: [0, 0.03, -0.022], r: [-0.35, 0, 0] }));
  if (o.hair === 'bun') { head.add(p3Mesh(p3Ball(0.065, 14, 10), hairM, { p: [0, 0.03, -0.14] }), p3Mesh(new THREE.SphereGeometry(0.13, 20, 10, Math.PI * 0.62, Math.PI * 1.76, Math.PI * 0.35, Math.PI * 0.3), hairM, { p: [0, 0.0, -0.008], s: [1.02, 1, 1.02] })); }
  if (o.hair === 'swept') head.add(p3Mesh(p3Ball(0.13, 18, 10), hairM, { p: [0.02, 0.085, 0.03], s: [1.05, 0.42, 1.05], r: [0.25, 0, -0.08] }), p3Mesh(p3Ball(0.06, 12, 8), hairM, { p: [0.07, 0.09, 0.11], s: [1.4, 0.55, 0.7] }));
  if (o.cap) head.add(p3Mesh(p3Box(0.32, 0.02, 0.32), baM('#14141a', 0.6), { p: [0, 0.14, 0], r: [0, 0.78, 0] }), p3Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.08, 16), baM('#14141a', 0.6), { p: [0, 0.1, 0] }), p3Mesh(p3Box(0.012, 0.16, 0.012), baM('#e8c04a', 0.5), { p: [0.15, 0.06, 0] }));
  if (o.glasses) for (const sd of [-1, 1]) head.add(p3Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 16), baM('#2a2a2a', 0.4), { p: [sd * 0.045, 0.022, 0.118] }));
  const eye = baM('#241810', 0.25), white = baM('#f8f6f2', 0.35), shine = baGlow('#ffffff', 1.2), lids: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.045, 0.022, 0.1); g.add(p3Mesh(p3Ball(0.026, 14, 10), white, { s: [1, 1.1, 0.7] }), p3Mesh(p3Ball(0.015, 12, 8), eye, { p: [0, -0.002, 0.015] }), p3Mesh(p3Ball(0.005, 6, 4), shine, { p: [0.005, 0.005, 0.027] })); head.add(g);
    const lid = p3Mesh(new THREE.SphereGeometry(0.029, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), skin, { p: [sd * 0.045, 0.022, 0.1], s: [1, 1.12, 0.78] }); head.add(lid); lids.push(lid); }
  const brows = [-1, 1].map((sd) => p3Mesh(p3Box(0.048, 0.011, 0.012), hairM, { p: [sd * 0.045, 0.064, 0.11] })); head.add(...brows);
  head.add(p3Mesh(p3Ball(0.022, 10, 8), skin, { p: [0, -0.012, 0.12], s: [0.9, 1, 1.1] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [-0.112, 0.005, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [0.112, 0.005, 0], s: [0.5, 1, 0.8] }));
  const mouth = new THREE.Group(); mouth.position.set(0, -0.062, 0.106); head.add(mouth);
  const arc = p3Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 16, Math.PI), baM('#9a3a3a', 0.6), {}); mouth.add(arc); const hole = p3Mesh(p3Ball(0.026, 12, 8), baM('#3a0f0c', 0.7), { s: [1, 0.2, 0.4] }); mouth.add(hole);
  if (o.kid) root.scale.setScalar(o.kid);
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, pose(p: BaPose = {}) {
    const t = p.t || 0, walk = p.walk || 0, ph = t * 6.2, a = Math.sin(ph) * 0.45 * walk;
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * 0.7 * walk; R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * 0.7 * walk;
    body.position.y = walk * 0.03 * Math.abs(Math.sin(ph)); body.rotation.set(p.lean || 0, 0, 0); body.scale.set(1, 1 + Math.sin(t * 1.7) * 0.01, 1);
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    const ab = p.arabesque || 0; if (ab) { R.hip.rotation.set(1.1 * ab, 0, 0); R.knee.rotation.x = 0; L.hip.rotation.set(0, 0, 0); L.knee.rotation.x = 0; body.rotation.x = -0.12 * ab; }
    const ar = p.aR || [0, 0.05, 0], al = p.aL || [0, 0.05, 0];
    AR.sh.rotation.set(-a * 0.8 - ar[0], 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - walk * 0.25, 0, 0);
    AL.sh.rotation.set(a * 0.8 - al[0], 0, -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - walk * 0.25, 0, 0);
    const hd = p.head || [0, 0, 0]; neck.rotation.set(hd[0], hd[1], hd[2] || 0);
    const tk = p.talk ? p.talk * Math.max(0, Math.sin(t * 17) * 0.6 + Math.sin(t * 7.3) * 0.4) : 0;
    const sm = p.smile || 0, wo = p.worry || 0, op = Math.max(p.open || 0, tk); arc.rotation.z = sm >= wo ? Math.PI : 0; const cv = Math.max(sm, wo); arc.scale.set(0.8 + cv * 0.4 - op * 0.3, 0.12 + cv * 0.75, 1); arc.position.y = sm >= wo ? 0.012 * (0.3 + sm) : -0.012 * wo; arc.visible = op < 0.35;
    hole.visible = op > 0.05; hole.scale.set(0.9 + op * 0.2, 0.2 + op * 1.1, 0.4);
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (wo * 0.45 - sm * 0.1); b.position.y = 0.064 + sm * 0.006 + wo * 0.004; });
    const blink = Math.max(0, 1 - Math.abs(baFr(t * 0.27 + root.id * 0.13) - 0.5) * 40), lk = p3Clamp(Math.max(p.lids || 0, blink)); lids.forEach((l) => (l.rotation.x = p3Lerp(-1.35, 0.05, lk)));
  } });
};

// ---- picture textures (drawn on canvas: icons for the 5 achievements, the "?" frames, the board, the screen)
const BA_ICONS = ['?', 'stove', 'globe', 'cap', 'medal', 'sash'];
const baIcon = (kind: string) => baTex(256, 320, (c) => {
  const bg: Record<string, string> = { '?': '#5a6a8a', stove: '#e8823a', globe: '#3a78c8', cap: '#6a3aa8', medal: '#2f8a5a', sash: '#c8202e' };
  c.fillStyle = '#c89a3a'; c.fillRect(0, 0, 256, 320); c.fillStyle = bg[kind] || '#555'; c.fillRect(18, 18, 220, 284);
  c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round';
  if (kind === '?') { c.font = '900 190px Inter, DejaVu Sans, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 128, 170); }
  if (kind === 'stove') { c.fillRect(58, 150, 140, 100); c.fillStyle = '#ffd04a'; c.beginPath(); c.moveTo(128, 70); c.quadraticCurveTo(170, 120, 128, 150); c.quadraticCurveTo(86, 120, 128, 70); c.fill(); }
  if (kind === 'globe') { c.beginPath(); c.arc(128, 160, 80, 0, 7); c.stroke(); c.beginPath(); c.ellipse(128, 160, 36, 80, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(48, 160); c.lineTo(208, 160); c.stroke(); }
  if (kind === 'cap') { c.beginPath(); c.moveTo(128, 90); c.lineTo(228, 140); c.lineTo(128, 190); c.lineTo(28, 140); c.closePath(); c.fill(); c.fillRect(78, 160, 100, 60); c.fillRect(204, 140, 10, 80); }
  if (kind === 'medal') { c.fillStyle = '#ffd04a'; c.beginPath(); c.arc(128, 190, 62, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(90, 60); c.lineTo(128, 130); c.lineTo(166, 60); c.lineTo(146, 60); c.lineTo(128, 100); c.lineTo(110, 60); c.fill(); }
  if (kind === 'sash') { ['#1e7a3e', '#ffffff', '#ff4a5a'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 26; c.beginPath(); c.moveTo(60 + i * 26, 70); c.lineTo(150 + i * 26, 260); c.stroke(); }); }
});
const baBoard = () => baTex(1024, 512, (c) => { c.fillStyle = '#23493a'; c.fillRect(0, 0, 1024, 512); c.fillStyle = 'rgba(255,255,255,0.88)'; c.font = '700 70px DejaVu Serif, serif';
  ['E = mc²', 'W = F · d', 'P = W / t', 'v = d / t'].forEach((s, i) => c.fillText(s, 80 + (i % 2) * 520, 170 + Math.floor(i / 2) * 200)); });
const baScreen = () => baTex(1024, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0e2a6a'); g.addColorStop(1, '#1a4aa8'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  c.fillStyle = '#fff'; c.font = '900 230px Inter, DejaVu Sans, Arial'; c.textAlign = 'center'; c.fillText('G20', 512, 290); c.font = '700 64px Inter, DejaVu Sans, Arial'; c.fillText('MIAMI · 2026', 512, 410); });
const baPlacard = () => baTex(512, 128, (c) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#1a1a22'; c.font = '900 84px Inter, DejaVu Sans, Arial'; c.textAlign = 'center'; c.fillText('MÉXICO', 256, 98); });
const baEarth = () => baTex(1024, 512, (c) => { c.fillStyle = '#2a6ab8'; c.fillRect(0, 0, 1024, 512); const img = c.getImageData(0, 0, 1024, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) { const n = p3Fbm3(x / 120, y / 120, 2.3) + 0.12 * Math.sin(y / 40); if (n > 0.56) { const i = (y * 1024 + x) * 4, k = n > 0.68 ? 1 : 0; img.data[i] = k ? 150 : 90; img.data[i + 1] = k ? 150 : 160; img.data[i + 2] = k ? 90 : 80; } }
  c.putImageData(img, 0, 0); });

const baInit = (w: World) => {
  if (BA.st) return BA.st;
  const st = BA.st = p3Stage(w, { finish: { sat: 1.1, curve: 0.35, vignette: 0.55, grain: 0.01 }, far: 600 }), scene = st.scene;
  scene.background = new THREE.Color('#20242e'); scene.environmentIntensity = 0.45; w.renderer.toneMappingExposure = 1.0;
  BA.hemi = new THREE.HemisphereLight('#fff4e8', '#6a5a4a', 0.9); scene.add(BA.hemi);
  const sun = BA.sun = new THREE.DirectionalLight('#fff0dc', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  BA.key = new THREE.SpotLight('#fff2dc', 0, 30, 0.5, 0.5, 1.2); scene.add(BA.key, BA.key.target);
  const floor = (x: number, mat: THREE.Material, wd = 30, dp = 30) => { const f = p3Mesh(new THREE.PlaneGeometry(wd, dp), mat, { p: [x, 0, 0], r: [-Math.PI / 2, 0, 0] }); f.receiveShadow = true; scene.add(f); return f; };
  const wall = (x: number, z: number, wd: number, h: number, mat: THREE.Material, ry = 0, y = h / 2) => { const m = p3Mesh(new THREE.PlaneGeometry(wd, h), mat, { p: [x, y, z], r: [0, ry, 0] }); m.receiveShadow = true; scene.add(m); return m; };
  // ===== SUMMIT (origin): her seat faces +z at (0,0,0); the host's podium at (0,0,-?) is a separate corner: podium at x 12
  floor(0, baM('#2a3a6a', 0.9), 40, 30); wall(0, -3.2, 40, 8, baWood('summit', '0.55, 0.36, 0.22', 0.4));
  wall(0, -3.19, 40, 1.0, baM('#e8e4dc', 0.6), 0, 0.5);
  BA.frames = []; for (let i = 0; i < 5; i++) { const m = new THREE.MeshStandardMaterial({ map: baIcon('?'), roughness: 0.7 }); const f = p3Mesh(new THREE.PlaneGeometry(0.62, 0.78), m, { p: [-1.9 + i * 0.95, 2.35, -3.15] }); scene.add(f); BA.frames.push(f); }
  BA.iconTex = BA_ICONS.map((k) => baIcon(k));
  const table = p3Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.08, 48, 1, false, -0.55, 1.1), baM('#f4f2ee', 0.45), { p: [0, 0.78, -3.6] }); scene.add(baShadow(table));
  const front = p3Mesh(new THREE.CylinderGeometry(4.15, 4.15, 0.75, 48, 1, true, -0.55, 1.1), baM('#e8e4dc', 0.55), { p: [0, 0.39, -3.6] }); scene.add(baShadow(front));
  BA.placard = p3Group(p3Mesh(p3Box(0.5, 0.14, 0.02), new THREE.MeshStandardMaterial({ map: baPlacard(), roughness: 0.6 }), { p: [0, 0.07, 0.012] }), p3Mesh(p3Box(0.5, 0.14, 0.02), baM('#f4f2ee'), { r: [0.5, 0, 0], p: [0, 0.06, -0.04] }));
  BA.placard.position.set(0.25, 0.83, 0.42); scene.add(BA.placard);
  BA.mic = p3Group(p3Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.02, 12), baM('#222', 0.4, 0.5)), p3Rod([0, 0, 0], [0, 0.3, -0.18], 0.008, baM('#222', 0.4, 0.5)), p3Mesh(p3Ball(0.025, 10, 8), baM('#111', 0.4), { p: [0, 0.31, -0.2] }));
  BA.mic.position.set(-0.22, 0.83, 0.35); BA.mic.rotation.y = Math.PI; scene.add(BA.mic);
  BA.chair = p3Group(p3Mesh(p3Box(0.5, 0.08, 0.5), baM('#1a1a22', 0.6), { p: [0, 0.48, 0] }), p3Mesh(p3Box(0.5, 0.7, 0.08), baM('#1a1a22', 0.6), { p: [0, 0.85, -0.25] })); BA.chair.position.set(0, 0, -0.1); scene.add(baShadow(BA.chair));
  // host corner (x 12): blue backdrop with the summit screen, flags, podium
  const HX = 12; wall(HX, -3, 12, 8, baM('#163a8a', 0.8)); wall(HX, -2.95, 4.2, 2.1, new THREE.MeshStandardMaterial({ map: baScreen(), emissive: '#ffffff', emissiveMap: baScreen(), emissiveIntensity: 0.6, roughness: 0.5 } as any), 0, 3.2);
  const flagC = [['#c8202e', '#ffffff', '#1a3a8a'], ['#000000', '#d8202e', '#ffcc00'], ['#1e7a3e', '#ffffff', '#c8202e'], ['#ffffff', '#d8202e', '#ffffff'], ['#1a3a8a', '#ffffff', '#d8202e'], ['#ff9933', '#ffffff', '#138808']];
  BA.flags = []; flagC.forEach((cs, i) => { const x = HX - 4.4 + i * (i < 3 ? 0.75 : 0.75) + (i >= 3 ? 5.3 : 0); const pole = p3Rod([x, 0, -2.2], [x, 2.6, -2.2], 0.02, baM('#c8a84a', 0.3, 0.8)); scene.add(pole);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4, 8, 3), baPic(96, 64, (c) => cs.forEach((col, k) => { c.fillStyle = col; c.fillRect(0, k * 21.4, 96, 22); }))); f.position.set(x + 0.31, 2.35, -2.2); (f.material as any).side = THREE.DoubleSide; scene.add(f); BA.flags.push(f); });
  BA.podium = p3Group(p3Mesh(p3Box(0.8, 1.1, 0.5), baWood('pod', '0.62, 0.42, 0.24', 0.2), { p: [0, 0.55, 0] }), p3Mesh(p3Box(0.9, 0.06, 0.6), baWood('pod2', '0.5, 0.33, 0.2', 0.2), { p: [0, 1.12, 0], r: [0.25, 0, 0] }), p3Mesh(new THREE.CircleGeometry(0.16, 24), baM('#e8c04a', 0.4, 0.6), { p: [0, 0.6, 0.26] }));
  BA.podium.position.set(HX, 0, -0.6); scene.add(baShadow(BA.podium));
  floor(HX, baM('#1e2e5a', 0.9), 14, 30);
  // ===== BALLET studio (x 100)
  const SX = 100; floor(SX, baWood('studio', '0.72, 0.5, 0.3', 0.22)); wall(SX, -3, 14, 6, baM('#f0d8cc', 0.8)); wall(SX - 4, 0, 14, 6, baM('#ead0c4', 0.8), Math.PI / 2);
  wall(SX, -2.97, 9, 2.4, new THREE.MeshStandardMaterial({ color: '#cfe4ee', roughness: 0.05, metalness: 0.6 }), 0, 1.6);
  scene.add(p3Rod([SX - 4.5, 1.05, -2.6], [SX + 4.5, 1.05, -2.6], 0.03, baM('#c8a070', 0.4)), p3Rod([SX - 3, 0, -2.75], [SX - 3, 1.05, -2.75], 0.02, baM('#888', 0.3, 0.8)), p3Rod([SX + 3, 0, -2.75], [SX + 3, 1.05, -2.75], 0.02, baM('#888', 0.3, 0.8)));
  BA.slippers = p3Group(...[-1, 1].map((sd) => p3Group(p3Mesh(p3Ball(0.06, 12, 8), baM('#f4a8c4', 0.5), { s: [0.8, 0.5, 1.8], p: [sd * 0.07, -0.3, 0] }), p3Rod([sd * 0.07, -0.26, 0], [0, 0, 0], 0.004, baM('#f4a8c4', 0.5)))));
  BA.slippers.position.set(SX + 1.2, 1.08, -2.6); scene.add(BA.slippers);
  // ===== CHOICE: two doors (x 150)
  const CX = 150; floor(CX, baWood('choice', '0.7, 0.5, 0.32', 0.22)); wall(CX, -2, 12, 6, baM('#f2e4dc', 0.8));
  BA.doors = [['#f4a8c4', -1.2], ['#4a8ae8', 1.2]].map(([col, x]) => { const fr = p3Group(p3Mesh(p3Box(1.2, 2.3, 0.1), baM('#ffffff', 0.5), { p: [0, 1.15, 0] }), p3Mesh(p3Box(1.0, 2.15, 0.06), baM('#1a1a22', 0.9), { p: [0, 1.1, 0.03] }));
    const leaf = new THREE.Group(); leaf.position.set(-0.5, 0, 0.08); leaf.add(p3Mesh(p3Box(1.0, 2.15, 0.06), baM(col as string, 0.6), { p: [0.5, 1.1, 0] }), p3Mesh(p3Ball(0.04, 10, 8), baM('#e8c04a', 0.3, 0.8), { p: [0.88, 1.05, 0.05] }));
    fr.add(leaf); fr.position.set(CX + (x as number), 0, -1.95); scene.add(baShadow(fr)); return Object.assign(fr, { leaf }); });
  // ===== CLASSROOM (x 200)
  const RX = 200; floor(RX, baWood('class', '0.6, 0.44, 0.3', 0.2)); wall(RX, -3, 14, 6, baM('#e8dcc4', 0.8));
  wall(RX, -2.95, 4, 2, new THREE.MeshStandardMaterial({ map: baBoard(), roughness: 0.9 }), 0, 1.9); scene.add(p3Mesh(p3Box(4.2, 2.2, 0.04), baWood('frame', '0.5, 0.34, 0.2'), { p: [RX, 1.9, -2.99] }));
  for (let i = 0; i < 6; i++) { const d = p3Group(p3Mesh(p3Box(0.8, 0.05, 0.5), baWood('desk', '0.65, 0.48, 0.3'), { p: [0, 0.75, 0] }), p3Mesh(p3Box(0.7, 0.7, 0.05), baM('#3a5a8a', 0.7), { p: [0, 0.38, 0.22] })); d.position.set(RX - 1.5 + (i % 3) * 1.5, 0, 1.2 + Math.floor(i / 3) * 1.3); scene.add(baShadow(d)); }
  // ===== GLOBE (x 300): space background, the planet, pins, an arc
  const GX = 300; BA.globe = p3Mesh(p3Ball(2, 48, 32), new THREE.MeshStandardMaterial({ map: baEarth(), roughness: 0.7 }), { p: [GX, 2, -2] }); scene.add(BA.globe);
  BA.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = i % 3, j = Math.floor(i / 3); return k === 0 ? GX + (baFr(j * 0.754877) - 0.5) * 60 : k === 1 ? (baFr(j * 0.569) - 0.3) * 40 : -20 - baFr(j * 0.371) * 10; }), 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 0.08 })); scene.add(BA.stars);
  BA.pins = [0, 1].map((i) => { const g = p3Group(p3Mesh(p3Ball(0.09, 12, 8), baGlow(i ? '#ffd04a' : '#ff4a5a', 1.8), {})); BA.globe.add(g); return g; });
  BA.arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)), 40, 0.02, 6), baGlow('#ffd04a', 1.4)); BA.globe.add(BA.arc);
  // ===== STAGE (x 400): red curtain, a table, a doctoral graduation
  const TX = 400; floor(TX, baWood('stage', '0.5, 0.32, 0.2', 0.25)); BA.curtain = new THREE.Mesh(new THREE.PlaneGeometry(14, 7, 60, 1), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), 'ba-curtain', { color: 'float f = 0.5 + 0.5 * sin(p3World.x * 9.0); diffuseColor.rgb = vec3(0.55, 0.08, 0.1) * (0.6 + 0.5 * f);' }));
  BA.curtain.position.set(TX, 3.5, -3); scene.add(BA.curtain);
  const cp = BA.curtain.geometry.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 9) * 0.12); cp.needsUpdate = true; BA.curtain.geometry.computeVertexNormals();
  scene.add(baShadow(p3Mesh(p3Box(1.6, 0.8, 0.6), baM('#f4f2ee', 0.6), { p: [TX + 1.6, 0.4, -1.4] })));
  BA.diploma = p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 12), baM('#f4ecd8', 0.6), { r: [0, 0, Math.PI / 2] }); scene.add(BA.diploma);
  // ===== MEDAL (x 500): dark room, the gold medal on a ribbon, a crowd of scientists
  const MX = 500; floor(MX, baM('#2a3a7a', 0.8), 60, 60);
  BA.medal = p3Group(p3Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 48), new THREE.MeshStandardMaterial({ color: '#f0c040', roughness: 0.35, metalness: 0.5, emissive: '#5a3a00', emissiveIntensity: 0.4 } as any), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 48), baM('#f8d86a', 0.2, 1.0), { p: [0, 0, 0.065] }), p3Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 48), baM('#f8d86a', 0.2, 1.0), { p: [0, 0, -0.065] }),
    p3Mesh(p3Ball(0.3, 20, 12), baM('#d8a82a', 0.25, 1.0), { s: [1, 1.2, 0.2], p: [0, 0.05, 0.06] }), p3Mesh(p3Box(0.35, 1.4, 0.02), baM('#2a4ab8', 0.6), { p: [-0.25, 1.4, 0], r: [0, 0, 0.3] }), p3Mesh(p3Box(0.35, 1.4, 0.02), baM('#2a4ab8', 0.6), { p: [0.25, 1.4, 0], r: [0, 0, -0.3] }));
  BA.medal.position.set(MX, 3.2, -1); scene.add(BA.medal);
  const N = 420, cols = ['#c8202e', '#2a6ab8', '#e8c04a', '#2f8a5a', '#8a3aa8', '#e8823a', '#f4f2ee'];
  BA.crowd = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16, 0.6, 4, 8), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N); const M4 = new THREE.Matrix4(), C = new THREE.Color();
  for (let i = 0; i < N; i++) { const x = MX + ((i % 30) - 14.5) * 0.7 + (baFr(i * 0.37) - 0.5) * 0.2, z = -2 - Math.floor(i / 30) * 0.8; M4.makeTranslation(x, 0.47, z); BA.crowd.setMatrixAt(i, M4); BA.crowd.setColorAt(i, C.set(cols[i % 7])); }
  BA.crowd.castShadow = true; scene.add(BA.crowd); BA.crowdHeads = new THREE.InstancedMesh(p3Ball(0.15, 10, 8), baM('#e8b896', 0.6), N);
  for (let i = 0; i < N; i++) { BA.crowd.getMatrixAt(i, M4); M4.elements[13] = 1.05; BA.crowdHeads.setMatrixAt(i, M4); } scene.add(BA.crowdHeads);
  BA.glowStar = p3Mesh(p3Ball(0.22, 16, 12), baGlow('#ffd04a', 3), {}); scene.add(BA.glowStar);
  // ===== FLAG (x 600): green-white-red backdrop (no emblem), a soft spot
  const FX = 600; floor(FX, baM('#7a1a22', 0.8)); ['#1e7a3e', '#f4f2ee', '#c8202e'].forEach((col, i) => wall(FX - 1.3 + i * 1.3, -3, 1.3, 8, baM(col, 0.8))); wall(FX, -3.02, 14, 8, baM('#5a1420', 0.8));
  // ===== CAST
  BA.girl = baPerson({ top: '#f4a8c4', tutu: '#f4a8c4', hair: 'bun', hairC: '#3a2418', kid: 0.62 });
  BA.student = baPerson({ top: '#c8402e', bottom: '#2a3a5a', skirt: true, hair: 'bun', hairC: '#2a1c14' });
  BA.grad = baPerson({ top: '#1a1a22', gown: true, cap: true, hair: 'bun', hairC: '#2a1c14' });
  BA.claudia = baPerson({ top: '#8a1e3a', bottom: '#5a1428', skirt: true, hair: 'bun', hairC: '#2a1c14' });
  BA.pres = baPerson({ top: '#8a1e3a', bottom: '#5a1428', skirt: true, hair: 'bun', hairC: '#2a1c14', sash: true });
  BA.host = baPerson({ top: '#1a2a4a', tie: '#c8202e', hair: 'swept', hairC: '#e8c070', skin: '#f0b890', big: 1.15 });
  BA.prof = baPerson({ top: '#5a5a5a', hair: 'bald', glasses: true, skin: '#e0b090' });
  BA.kids = [0, 1, 2, 3].map((i) => baPerson({ top: ['#2a6ab8', '#e8c04a', '#2f8a5a', '#e8823a'][i], bottom: '#2a2a3a', hair: i % 2 ? 'bun' : 'short', hairC: ['#2a1c14', '#5a3a20', '#1a1410', '#4a2a18'][i] }));
  for (const p of [BA.girl, BA.student, BA.grad, BA.claudia, BA.pres, BA.host, BA.prof, ...BA.kids]) scene.add(p);
  return st;
};

// ---- per-frame helpers
const baRest = (t: number) => {
  for (const o of [BA.girl, BA.student, BA.grad, BA.claudia, BA.pres, BA.host, BA.prof, ...BA.kids]) { o.visible = false; o.position.set(0, -50, 0); o.rotation.set(0, 0, 0); }
  BA.key.intensity = 0; BA.frames.forEach((f: any) => (f.material.map = BA.iconTex[0])); BA.diploma.position.set(0, -50, 0); BA.glowStar.position.set(0, -50, 0);
  BA.flags.forEach((f: any, i: number) => { const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) + 0.3; p.setZ(k, Math.sin(x * 6 - t * 4 + i) * 0.04 * x * 2); } p.needsUpdate = true; });
  BA.doors.forEach((d: any) => (d.leaf.rotation.y = 0)); BA.slippers.rotation.z = Math.sin(t * 1.3) * 0.05; BA.medal.rotation.y = t * 0.8;
  BA.hemi.intensity = 0.9; BA.sun.intensity = 2.2; BA.st.scene.background.set('#20242e');
};
// set the 5 frames behind her seat: n of them show their achievement icon
const baFramesShow = (n: number) => BA.frames.forEach((f: any, i: number) => (f.material.map = BA.iconTex[i < n ? i + 1 : 0]));
const baLook = (pos: Vec3, target: Vec3, fov = 38, t = 0) => { BA.st.look([pos[0] + Math.sin(t * 0.7) * 0.012, pos[1] + Math.sin(t * 0.9) * 0.01, pos[2]], target, fov); BA.st.cam.updateMatrixWorld(true);
  BA.sun.position.set(target[0] + 4, target[1] + 9, target[2] + 7); BA.sun.target.position.set(...target); };
const baCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38, fov2 = fov) => baLook(baMix(a, b, p3Smooth(u)), baMix(ta, tb, p3Smooth(u)), p3Lerp(fov, fov2, p3Smooth(u)), t);
const baAt = (who: any, p: Vec3, ry = 0, pose: BaPose = {}) => { who.visible = true; who.position.set(...p); who.rotation.set(0, ry, 0); who.pose(pose); };
const baE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const baSpot = (p: Vec3, k = 14, from: Vec3 = [0.6, 2.4, 1.6], col = '#fff2dc') => { BA.key.intensity = k; BA.key.color.set(col); BA.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); BA.key.target.position.set(...p); };
const baHeadW = (who: any): Vec3 => { who.updateMatrixWorld(true); const v = new THREE.Vector3(); who.head.getWorldPosition(v); return [v.x, v.y, v.z]; };
// her at the summit table: seated behind the placard, facing +z
const baSeat = (t: number, o: BaPose = {}) => baAt(BA.claudia, [0, 0, -0.1], 0, { t, sit: 1, aR: [0.5, 0.1, 0.9], aL: [0.5, 0.1, 0.9], ...o });
// the host at his podium, facing +z
const baHost = (t: number, o: BaPose = {}) => baAt(BA.host, [12, 0, -1.2], 0, { t, aR: [0.6 + Math.sin(t * 3) * 0.15, 0.25, 0.7], talk: 1, ...o });
// globe: rotate so lon/lat (deg) faces the camera (+z), and place the pins / arc
const baLL = (lon: number, lat: number, r = 2.0) => { const la = lat * Math.PI / 180, lo = lon * Math.PI / 180; return new THREE.Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)).multiplyScalar(r); };
const baGlobe = (t: number, lon: number, lat: number, arcK: number) => { BA.globe.rotation.set(lat * Math.PI / 180 * 0.8, -lon * Math.PI / 180, 0);
  const a = baLL(-99, 19.4), b = baLL(-122.3, 37.9); [a, b].forEach((p, i) => { const pin = BA.pins[i]; pin.position.copy(p); pin.scale.setScalar(i === 1 ? p3Clamp(arcK * 1.5) : 1); });
  const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(2.9); const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  BA.arc.geometry.dispose(); BA.arc.geometry = new THREE.TubeGeometry(curve, 40, 0.02, 6); BA.arc.geometry.setDrawRange(0, Math.floor(40 * 6 * 6 * p3Clamp(arcK))); BA.st.scene.background.set('#050814'); };
const baShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = baInit(w); w.present = () => { w.renderer.toneMappingExposure = 1.0; st.render(); }; if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const BA_TESTS = [
  { id: 'test-summit', fn(t: number, u: number) { baSeat(t, { smile: 0.3 }); baFramesShow(Math.floor(u * 6)); baLook([0.6, 1.5, 3.2], [0, 1.2, -0.6], 40, t); } },
  { id: 'test-host', fn(t: number, u: number) { baHost(t); baLook([12.6, 1.8, 4.5], [12, 1.8, -1.5], 40, t); } },
  { id: 'test-face', fn(t: number, u: number) { baSeat(t, { talk: u > 0.5 ? 1 : 0, smile: 0.4 }); const h = baHeadW(BA.claudia); baLook([h[0] + 0.3, h[1] + 0.05, h[2] + 2.3], h, 34, t); } },
  { id: 'test-ballet', fn(t: number, u: number) { baAt(BA.girl, [100.4, 0, -2.2], -Math.PI / 2, { t, arabesque: u, aR: [1.4, 0.6, 0.2], aL: [0.3, 1.2, 0.1], smile: 0.5 }); baLook([102.2, 1.2, 1.6], [100.3, 0.6, -2.2], 40, t); } },
  { id: 'test-doors', fn(t: number, u: number) { BA.doors[1].leaf.rotation.y = -u * 1.4; baAt(BA.student, [151.2, 0, 0.6 - u], Math.PI, { t, walk: 1 }); baLook([150, 1.6, 5.5], [150, 1.2, -1.5], 40, t); } },
  { id: 'test-class', fn(t: number, u: number) { baAt(BA.student, [200.8, 0, -2.2], 0.3, { t, aR: [1.2, 0.3, 0.3], talk: 1 }); BA.kids.forEach((k: any, i: number) => baAt(k, [198.5 + (i % 3) * 1.5, 0, 1.6 + Math.floor(i / 3) * 1.3], Math.PI, { t, sit: 1 })); baLook([199, 1.8, 5.5], [200, 1.4, -2], 40, t); } },
  { id: 'test-globe', fn(t: number, u: number) { baGlobe(t, -105, 25, u); baLook([300, 2, 4.5], [300, 2, -2], 40, t); } },
  { id: 'test-stage', fn(t: number, u: number) { baAt(BA.grad, [399.5, 0, -1], 0.5, { t, aR: [1.2, 0.2, 0.4], smile: 0.8 }); baAt(BA.prof, [400.5, 0, -1], -0.5, { t, aR: [1.2, 0.2, 0.4], smile: 0.5 }); baLook([400, 1.6, 4], [400, 1.4, -1], 40, t); } },
  { id: 'test-medal', fn(t: number, u: number) { baLook([500, 3.0, 4 - u * 2], [500, 2.6, -1], 40, t); } },
  { id: 'test-flag', fn(t: number, u: number) { baAt(BA.pres, [600, 0, -1], 0, { t, smile: 0.7, aR: [0.3, 0.2, 0.2] }); baLook([600, 1.5, 3.2], [600, 1.3, -1], 40, t); } },
];
baShots(BA_TESTS as any[], (t, u, shot: any) => { baRest(t); shot.fn(t, u); });
