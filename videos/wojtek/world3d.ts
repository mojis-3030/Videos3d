// World of "Wojtek, el oso soldado" (3D). Every name starts with "wo".
// Sets (one scene, far apart): the BATTLE of Monte Cassino (origin: a rocky slope, the ruined monastery on the hill, smoke, ammunition crates),
// the road in IRAN (x 100: sand, mud houses, an army truck), the CAMP (x 200: tents, a table, a campfire), the PORT (x 300: the ship and its gangway),
// the OFFICE tent (x 400: the enlistment desk), the ZOO in Scotland (x 500: green enclosure, pond, rocks).
// Cast: Wojtek (a Syrian brown bear: cub and grown), Polish soldiers (khaki battledress, helmets or berets), Piotr (the sergeant who feeds him), a boy, an officer.
const WO: any = {};
const woFr = (x: number) => x - Math.floor(x);
const woMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const WO_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const woTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const woHex = (c: string) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ');
const woGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const woShadow = (g: THREE.Object3D, cast = true, rec = true) => { g.traverse((c: any) => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = rec; } }); return g; };
const woCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'wo-cloth-' + key, { bump: 0.0015, color: `
  vec3 q = mod(p3World, 8.0) * 40.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; diffuseColor.rgb = vec3(${woHex(c)}) * (0.93 + 0.1 * w); p3Ht = w * 0.3;` });
const woWood = (key: string, base: string, w = 0.14, rough = 0.7) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: rough }), 'wo-wood-' + key, { bump: 0.008, color: `
  vec3 m = mod(p3World, 16.0); vec2 q = vec2(m.x + m.z * 0.13, m.y + m.z); float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.92, 1.0, fract(b));
  float grain = p3N(vec2(id * 5.0 + q.y * 1.5, q.x * 80.0)) * 0.5 + p3N(vec2(q.y * 40.0, id)) * 0.5; vec3 c = vec3(${base}) * (0.8 + 0.3 * p3H1(vec2(id, 2.0))) * (0.85 + 0.25 * grain); c *= 1.0 - 0.5 * seam; diffuseColor.rgb = c; p3Ht = grain * 0.3 - seam;` });
const woStone = (key: string, base: string, k = 4.5) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'wo-stone-' + key, { bump: 0.03, color: `
  vec3 m = mod(p3World, 16.0); vec3 v = p3V(vec2(m.x + m.z, m.y) * ${k.toFixed(1)}); float mortar = smoothstep(0.0, 0.1, v.y - v.x); vec3 c = vec3(${base}) * (0.75 + 0.4 * v.z) * (0.9 + 0.15 * p3N(m.xy * 30.0));
  diffuseColor.rgb = mix(vec3(0.35, 0.32, 0.28), c, mortar); p3Ht = mortar;` });
const woGround = (key: string, a: string, b: string, scale = 0.3) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'wo-ground-' + key, { bump: 0.04, color: `
  vec2 p = mod(p3World.xz, 64.0); float n = p3F(p * ${scale.toFixed(2)}), d = p3N(p * 6.0), r = p3V(p * 1.3).x; diffuseColor.rgb = mix(vec3(${a}), vec3(${b}), n * 0.7 + d * 0.3) * (0.85 + 0.25 * smoothstep(0.0, 0.5, r)); p3Ht = n * 0.6 + d * 0.3 + r * 0.3;` });
const woSoftT: Record<string, THREE.Texture> = {};
const woSoft = (rgb: string, core = 1) => woSoftT[rgb + core] = woSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const woSprite = (rgb: string, core = 0.8, additive = false) => new THREE.Sprite(new THREE.SpriteMaterial({ map: woSoft(rgb, core), transparent: true, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));

// ---- people: jointed figures with expressive eyes (same rig as the other videos, its own names)
type WoPose = { walk?: number; run?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number; smile?: number; worry?: number; open?: number; lids?: number; carry?: number; legsR?: number[]; legsL?: number[] };
const woPerson = (o: { top: string; pants?: string; skin?: string; hairC?: string; helmet?: boolean; beret?: string; cap?: string; kid?: boolean; belt?: boolean; boots?: string; mustache?: boolean }) => {
  const skin = p3Std(o.skin || '#e0ab86', 0.55), top = woCloth(o.top), pants = woCloth(o.pants || o.top), boot = p3Std(o.boots || '#2a1e16', 0.45, 0.05);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    hip.add(p3Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.47, 14), pants, { p: [0, -0.22, 0] })); knee.add(p3Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.3, 14), pants, { p: [0, -0.15, 0] }), p3Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 14), boot, { p: [0, -0.36, 0] }),
      p3Mesh(p3Box(0.12, 0.08, 0.27), boot, { p: [0, -0.45, 0.05] })); hip.add(knee); body.add(hip); return { hip, knee }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x, 1.46, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sh.add(p3Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.33, 12), top, { p: [0, -0.15, 0] })); el.add(p3Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.28, 12), top, { p: [0, -0.14, 0] }),
      p3Mesh(p3Ball(0.055, 12, 10), skin, { p: [0, -0.31, 0], s: [0.85, 1.2, 0.7] })); const hand = new THREE.Group(); hand.position.y = -0.33; el.add(hand); sh.add(el); body.add(sh); return { sh, el, hand }; };
  const L = mkLeg(-0.1), R = mkLeg(0.1), AL = mkArm(-0.25), AR = mkArm(0.25);
  body.add(p3Mesh(new THREE.CylinderGeometry(0.225, 0.18, 0.62, 22), top, { p: [0, 1.2, 0], s: [1, 1, 0.7] }), p3Mesh(p3Ball(0.225, 20, 10), top, { p: [0, 1.46, 0], s: [1.06, 0.45, 0.74] }));
  body.add(p3Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.12, 20), o.belt === false ? pants : woCloth('#4a3a22', 'belt'), { p: [0, 0.92, 0], s: [1, 1, 0.72] }));
  for (const sd of [-1, 1]) body.add(p3Mesh(p3Box(0.08, 0.1, 0.02), top, { p: [sd * 0.1, 1.32, 0.15] }));
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.17; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 10), skin, { p: [0, 0.03, 0] }));
  head.add(p3Mesh(p3Ball(0.122, 26, 20), skin, { s: [0.9, 1.06, 0.96] }));
  const hairM = p3Std(o.hairC || '#4a3020', 0.85);
  head.add(p3Mesh(new THREE.SphereGeometry(0.128, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), hairM, { p: [0, 0.018, -0.012] }));
  if (o.helmet) { const hm = p3Std('#4a5236', 0.7); head.add(p3Mesh(new THREE.SphereGeometry(0.15, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hm, { p: [0, 0.035, 0] }), p3Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.015, 28), hm, { p: [0, 0.06, 0] })); }
  if (o.beret) head.add(p3Mesh(p3Ball(0.14, 20, 10), woCloth(o.beret, 'beret'), { p: [0.02, 0.1, -0.01], s: [1.05, 0.35, 1.05], r: [0, 0, -0.2] }), p3Mesh(p3Box(0.03, 0.035, 0.01), p3Std('#d8c070', 0.3, 0.9), { p: [-0.07, 0.1, 0.12] }));
  if (o.cap) head.add(p3Mesh(new THREE.CylinderGeometry(0.135, 0.13, 0.08, 20), woCloth(o.cap, 'cap'), { p: [0, 0.1, 0] }), p3Mesh(p3Box(0.14, 0.012, 0.08), p3Std('#1a1a1a', 0.4), { p: [0, 0.065, 0.13] }));
  if (o.mustache) head.add(p3Mesh(p3Ball(0.03, 10, 6), hairM, { p: [0, -0.04, 0.112], s: [1.6, 0.45, 0.6] }));
  const eye = p3Std('#2a1a10', 0.25), white = p3Std('#f6f3ee', 0.35), shine = woGlow('#ffffff', 1.2), eyes: THREE.Group[] = [], lids: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.043, 0.022, 0.098); g.add(p3Mesh(p3Ball(0.024, 14, 10), white, { s: [1, 1.1, 0.7] }), p3Mesh(p3Ball(0.014, 12, 8), eye, { p: [0, -0.002, 0.014] }), p3Mesh(p3Ball(0.0045, 6, 4), shine, { p: [0.005, 0.005, 0.026] })); head.add(g); eyes.push(g);
    const lid = p3Mesh(new THREE.SphereGeometry(0.027, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), skin, { p: [sd * 0.043, 0.022, 0.098], s: [1, 1.12, 0.78] }); head.add(lid); lids.push(lid); }
  const brows = [-1, 1].map((sd) => p3Mesh(p3Box(0.046, 0.011, 0.012), hairM, { p: [sd * 0.044, 0.062, 0.108] })); head.add(...brows);
  head.add(p3Mesh(p3Ball(0.022, 10, 8), skin, { p: [0, -0.012, 0.118], s: [0.9, 1, 1.1] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [-0.11, 0.005, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [0.11, 0.005, 0], s: [0.5, 1, 0.8] }));
  const lip = p3Std('#8a3a30', 0.6), mouth = new THREE.Group(); mouth.position.set(0, -0.062, 0.104); head.add(mouth);
  const arc = p3Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 16, Math.PI), lip, {}); mouth.add(arc); const hole = p3Mesh(p3Ball(0.026, 12, 8), p3Std('#3a0f0c', 0.7), { s: [1, 0.2, 0.4] }); mouth.add(hole);
  if (o.kid) root.scale.setScalar(0.68);
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, pose(p: WoPose = {}) {
    const t = p.t || 0, walk = Math.max(p.walk || 0, p.run || 0), ph = t * (p.run ? 9 : 6.2), amp = p.run ? 0.75 : 0.45, a = Math.sin(ph) * amp * walk;
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * (p.run ? 1.2 : 0.7) * walk; R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * (p.run ? 1.2 : 0.7) * walk;
    body.position.y = walk * (p.run ? 0.06 : 0.03) * Math.abs(Math.sin(ph)); body.rotation.x = (p.lean || 0) + (p.run ? 0.15 : 0); body.scale.set(1, 1 + Math.sin(t * 1.7) * 0.012, 1);
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    if (p.legsL) { L.hip.rotation.set(p.legsL[0], 0, p.legsL[1] || 0); L.knee.rotation.x = p.legsL[2] || 0; } if (p.legsR) { R.hip.rotation.set(p.legsR[0], 0, p.legsR[1] || 0); R.knee.rotation.x = p.legsR[2] || 0; }
    const cr = p.carry || 0, ar = p.aR || [cr * 1.2, 0.05, cr * 0.9], al = p.aL || [cr * 1.2, 0.05, cr * 0.9], sw = (p.carry ? 0 : 1);
    AR.sh.rotation.set(-a * 0.8 * sw - ar[0], 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - walk * 0.25 * sw, 0, 0);
    AL.sh.rotation.set(a * 0.8 * sw - al[0], 0, -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - walk * 0.25 * sw, 0, 0);
    const hd = p.head || [0, 0, 0]; neck.rotation.set(hd[0], hd[1], hd[2] || 0);
    const sm = p.smile || 0, wo = p.worry || 0, op = p.open || 0; arc.rotation.z = sm >= wo ? Math.PI : 0; const cv = Math.max(sm, wo); arc.scale.set(0.8 + cv * 0.4 - op * 0.3, 0.12 + cv * 0.75, 1); arc.position.y = sm >= wo ? 0.012 * (0.3 + sm) : -0.012 * wo; arc.visible = op < 0.6;
    hole.visible = op > 0.05; hole.scale.set(0.9 + op * 0.2, 0.2 + op * 1.1, 0.4);
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (wo * 0.45 - sm * 0.1); b.position.y = 0.062 + sm * 0.006 + wo * 0.004; });
    const blink = Math.max(0, 1 - Math.abs(woFr(t * 0.27 + root.id * 0.13) - 0.5) * 40), lk = p3Clamp(Math.max(p.lids || 0, blink)); lids.forEach((l) => (l.rotation.x = p3Lerp(-1.35, 0.05, lk)));
  } });
};

// ---- Wojtek: a Syrian brown bear made of furry blobs. Local +z = forward. pose({ stand (on hind legs), walk, carry, sit, drink, wrestle, roar, t, cub })
type WoBearPose = { stand?: number; walk?: number; carry?: number; sit?: number; drink?: number; play?: number; roar?: number; happy?: number; head?: number[]; t?: number; lids?: number; lie?: number };
const WO_BROWN = (y: number, light = 0): Vec3 => { const k = p3Clamp(0.5 + y * 0.8 - light); return [p3Lerp(0.66, 0.46, k) + light * 0.1, p3Lerp(0.46, 0.3, k) + light * 0.08, p3Lerp(0.28, 0.17, k) + light * 0.05]; };
const woFurGeo = (shape: (x: number, y: number, z: number) => Vec3, light = 0) => p3Blob(shape, (x, y) => WO_BROWN(y, light), 30, 22);
const WO_FUR: P3FurOptions = { ...P3_HAIR, layers: 3, len: 0.03, den: 200, droop: [0, -0.5, -0.2], jitter: 0.35, strand: 0.5, thin: 0.92, shade: [0.72, 1.1], pow: 0.8, rough: 0.8, env: 0.7 };
const woFur = (geo: THREE.BufferGeometry, o: Partial<P3FurOptions> = {}) => p3Fur(geo, { ...WO_FUR, ...o });
const woBear = (cub = false) => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  // the body pivots at the hips (y 0.62) so it can rise onto the hind legs
  const hips = new THREE.Group(); hips.position.set(0, 0.62, -0.35); body.add(hips);
  const torso = woFur(woFurGeo((x, y, z) => { const f = p3Clamp(z * 0.5 + 0.5); return [x * (0.3 + 0.04 * f), y * (0.3 + 0.03 * f) + (y > 0 ? 0.03 * (1 - Math.abs(z)) : 0), z * 0.5]; })); torso.position.set(0, 0.06, 0.42); hips.add(torso);
  // shoulder hump + neck + head
  const neck = new THREE.Group(); neck.position.set(0, 0.16, 0.82); hips.add(neck);
  const hump = woFur(woFurGeo((x, y, z) => [x * 0.24, y * 0.22, z * 0.22])); hump.position.set(0, 0.04, -0.06); neck.add(hump);
  const head = new THREE.Group(); head.position.set(0, 0.12, 0.2); neck.add(head);
  head.add(woFur(woFurGeo((x, y, z) => [x * 0.2, y * 0.18, z * 0.2]), { len: 0.024 }));
  const muz = woFur(woFurGeo((x, y, z) => [x * 0.095, y * 0.08, z * 0.12], 0.35), { layers: 2, len: 0.01 }); muz.position.set(0, -0.05, 0.19); head.add(muz);
  head.add(p3Mesh(p3Ball(0.04, 14, 10), p3Std('#161210', 0.25, 0.1), { p: [0, -0.02, 0.31], s: [1.3, 0.85, 0.9] }));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.1, 0.12); head.add(jaw); jaw.add(p3Mesh(p3Ball(0.07, 12, 8), p3Std('#5a2a22', 0.6), { p: [0, 0.01, 0.1], s: [1, 0.28, 1.3] }));
  const jw = woFur(woFurGeo((x, y, z) => [x * 0.08, y * 0.03, z * 0.11], 0.3), { layers: 2, len: 0.008 }); jw.position.set(0, -0.01, 0.1); jaw.add(jw);
  const tongue = p3Mesh(p3Ball(0.04, 10, 8), p3Std('#d0606a', 0.45), { p: [0, 0.015, 0.12], s: [0.9, 0.25, 1.3] }); jaw.add(tongue);
  const eyeM = p3Std('#140c08', 0.12, 0.2), shine = woGlow('#ffffff', 1.4), lids: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.085, 0.05, 0.16); g.rotation.y = sd * 0.3; g.add(p3Mesh(p3Ball(0.03, 14, 10), eyeM, { s: [1, 1, 0.6] }), p3Mesh(p3Ball(0.008, 6, 4), shine, { p: [0.008, 0.01, 0.017] })); head.add(g);
    const lid = p3Mesh(new THREE.SphereGeometry(0.033, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), p3Std('#6a4428', 0.8), { p: [sd * 0.085, 0.05, 0.16], s: [0.95, 0.95, 0.6] }); lid.rotation.order = 'YXZ'; lid.rotation.y = sd * 0.3; head.add(lid); lids.push(lid); }
  const brows = [-1, 1].map((sd) => { const b = p3Mesh(p3Ball(0.03, 10, 6), p3Std('#5a3a22', 0.85), { p: [sd * 0.08, 0.1, 0.15], s: [1.3, 0.45, 0.6] }); head.add(b); return b; });
  for (const sd of [-1, 1]) { const e = woFur(woFurGeo((x, y, z) => [x * 0.06, y * 0.06, z * 0.03]), { layers: 2 }); e.position.set(sd * 0.14, 0.15, -0.02); head.add(e); head.add(p3Mesh(p3Ball(0.035, 10, 6), p3Std('#3a2418', 0.9), { p: [sd * 0.14, 0.15, 0.012], s: [1, 1, 0.3] })); }
  // limbs: front (arms) at the shoulders, hind legs at the hips
  const mkLimb = (x: number, front: boolean) => { const top = new THREE.Group(); const low = new THREE.Group();
    if (front) { top.position.set(x, 0.0, 0.78); hips.add(top); } else { top.position.set(x, 0.0, 0.05); hips.add(top); }
    const up = woFur(woFurGeo((a, b, c) => [a * 0.1, b * 0.2, c * 0.12])); up.position.y = -0.15; top.add(up); low.position.y = -0.32; top.add(low);
    const lo = woFur(woFurGeo((a, b, c) => [a * 0.085, b * 0.17, c * 0.09]), { layers: 2 }); lo.position.y = -0.12; low.add(lo);
    const paw = woFur(woFurGeo((a, b, c) => [a * 0.095, b * 0.05, c * 0.12], -0.1), { layers: 2, len: 0.012 }); paw.position.set(0, -0.28, 0.04); low.add(paw);
    for (let i = 0; i < 4; i++) low.add(p3Mesh(p3Cone(0.012, 0.05, 6), p3Std('#e8e0cc', 0.4), { p: [-0.045 + i * 0.03, -0.29, 0.15], r: [Math.PI / 2, 0, 0] }));
    return { top, low, front }; };
  const limbs = [mkLimb(-0.17, true), mkLimb(0.17, true), mkLimb(-0.17, false), mkLimb(0.17, false)];
  const tail = woFur(woFurGeo((x, y, z) => [x * 0.06, y * 0.06, z * 0.06])); tail.position.set(0, 0.12, -0.12); hips.add(tail);
  if (cub) root.scale.setScalar(0.38);
  if (cub) { head.scale.setScalar(1.3); }
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
  return Object.assign(root, { hips, neck, head, jaw, tongue, limbs, pose(p: WoBearPose = {}) {
    const t = p.t || 0, st = p.stand || 0, wk = p.walk || 0, ph = t * 5.5, br = Math.sin(t * 1.6) * 0.012, cr = p.carry || 0, sit = p.sit || 0, lie = p.lie || 0;
    // rise onto the hind legs: the hips tilt back up to ~80°
    hips.rotation.x = -st * 1.35 - sit * 0.9; hips.position.y = 0.62 + st * 0.12 + Math.abs(Math.sin(ph)) * 0.03 * wk - sit * 0.4 - lie * 0.36; hips.scale.set(1 + br, 1 + br, 1);
    limbs.forEach((l, i) => { const off = [0, 0.5, 0.5, 0][i], s = Math.sin(ph + off * Math.PI * 2);
      if (l.front) { const hold = cr * st, ws = wk * (1 - st); l.top.rotation.set(s * 0.5 * ws + st * (1.35 - hold * 0.2) - hold * 0.6 - (p.play || 0) * (0.5 + Math.sin(t * 6 + i) * 0.4) - (p.drink || 0) * 0.9 * (i === 1 ? 1 : 0.2) - lie * 1.2, 0, (i ? -1 : 1) * (hold * 0.25 - st * 0.1));
        l.low.rotation.set(Math.max(0, -Math.cos(ph + off * 6.28)) * 0.5 * ws - hold * 1.1 - (p.drink || 0) * 1.4 * (i === 1 ? 1 : 0.3) - st * (1 - cr) * 0.6, 0, 0); }
      else { const bip = st * (1 - sit); l.top.rotation.set(s * 0.45 * wk + bip * 1.35 * 1 + (st ? Math.sin(ph + off * 6.28) * 0.35 * wk : 0) - sit * 0.4 + lie * 1.0, 0, 0); l.low.rotation.set(-Math.max(0, Math.cos(ph + off * 6.28)) * 0.4 * wk - sit * 0.2 + lie * 0.6, 0, 0); } });
    // keep the head level when standing
    const hd = p.head || [0, 0, 0]; neck.rotation.set(st * 1.15 + sit * 0.8 + hd[0] - (p.drink || 0) * 0.5 + lie * 0.3, hd[1], hd[2] || 0); head.rotation.set(-(p.roar || 0) * 0.2, 0, 0);
    jaw.rotation.x = p3Clamp((p.roar || 0) * 0.6 + (p.happy || 0) * 0.2 + (p.drink || 0) * 0.3, 0, 0.7);
    brows.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * (-(p.happy || 0) * 0.2 + (p.roar || 0) * 0.3)));
    const blink = Math.max(0, 1 - Math.abs(woFr(t * 0.29 + 0.2) - 0.5) * 40), lk = p3Clamp(Math.max(p.lids || 0, blink)); lids.forEach((l) => (l.rotation.x = p3Lerp(-1.4, 0.1, lk)));
  } });
};
// the badge of the 22nd Artillery Supply Company: a bear carrying a shell (a painted symbol, no text)
const woBadgeTex = () => woTex(512, 512, (c) => { c.fillStyle = '#f2ead8'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.strokeStyle = '#1e3a6a'; c.lineWidth = 22; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.stroke();
  c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(250, 300, 80, 120, 0.1, 0, 7); c.fill(); c.beginPath(); c.arc(270, 160, 58, 0, 7); c.fill(); c.beginPath(); c.arc(235, 112, 20, 0, 7); c.arc(300, 112, 20, 0, 7); c.fill();
  c.beginPath(); c.ellipse(200, 430, 30, 60, 0.2, 0, 7); c.ellipse(300, 430, 30, 60, -0.2, 0, 7); c.fill(); c.save(); c.translate(320, 250); c.rotate(-0.5); c.fillStyle = '#c9a04a'; c.fillRect(-26, -110, 52, 170); c.beginPath(); c.moveTo(-26, -110); c.quadraticCurveTo(0, -170, 26, -110); c.fill(); c.fillStyle = '#8a6a2a'; c.fillRect(-26, 40, 52, 14); c.restore();
  c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(330, 230, 26, 70, -0.9, 0, 7); c.fill(); c.fillStyle = '#c8102e'; c.fillRect(110, 470, 292, 0); });

// ---- sets
const WO_IR: Vec3 = [100, 0, 0], WO_CP: Vec3 = [200, 0, 0], WO_PT: Vec3 = [300, 0, 0], WO_OF: Vec3 = [400, 0, 0], WO_ZO: Vec3 = [500, 0, 0];
const woAt3 = (base: Vec3) => (x: number, y: number, z: number): Vec3 => [base[0] + x, y, base[2] + z];
const woIr = woAt3(WO_IR), woCp = woAt3(WO_CP), woPt = woAt3(WO_PT), woOf = woAt3(WO_OF), woZo = woAt3(WO_ZO);
const woCrate = (shell = false) => { const w = woWood('crate', '0.48, 0.38, 0.22', 0.1); const g = p3Group(p3Mesh(p3Box(0.55, 0.32, 0.38), w, {}), ...[-0.2, 0.2].map((x) => p3Mesh(p3Box(0.04, 0.34, 0.4), woWood('crate2', '0.36, 0.28, 0.16', 0.1), { p: [x, 0, 0] })));
  if (shell) g.add(p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 14), p3Std('#b8923a', 0.35, 0.85), { p: [0, 0.22, 0], r: [0, 0, Math.PI / 2] })); return woShadow(g); };
const woTruck = () => { const k = p3Std('#4a5236', 0.75), d = p3Std('#2a2e22', 0.7); const g = p3Group(p3Mesh(p3Box(2.2, 1.1, 1.8), k, { p: [0, 1.1, 1.9] }), p3Mesh(p3Box(1.9, 0.5, 0.06), new THREE.MeshStandardMaterial({ color: '#2a3238', roughness: 0.1, metalness: 0.6 }), { p: [0, 1.45, 2.82] }),
  p3Mesh(p3Box(2.3, 0.3, 4.6), d, { p: [0, 0.65, 0] }), p3Mesh(new THREE.CylinderGeometry(1.15, 1.15, 3.2, 20, 1, true, 0, Math.PI), woCloth('#6a6a4a', 'canvas'), { p: [0, 1.4, -0.6], r: [Math.PI / 2, Math.PI / 2, 0] }), p3Mesh(p3Box(2.3, 0.5, 3.2), k, { p: [0, 1.05, -0.6] }));
  for (const [x, z] of [[1.1, 1.8], [-1.1, 1.8], [1.1, -1.4], [-1.1, -1.4]]) g.add(p3Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 18), p3Std('#151515', 0.85), { p: [x, 0.45, z], r: [0, 0, Math.PI / 2] }));
  g.add(p3Mesh(p3Ball(0.09, 10, 8), woGlow('#fff2c0', 1.5), { p: [0.75, 0.95, 2.81] }), p3Mesh(p3Ball(0.09, 10, 8), woGlow('#fff2c0', 1.5), { p: [-0.75, 0.95, 2.81] })); return woShadow(g); };
const woTent = (s = 1) => { const c = woCloth('#7a7452', 'tent'); const g = p3Group(p3Mesh(new THREE.ConeGeometry(2.2, 2.6, 4, 1, true), c, { p: [0, 1.3, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 1.4] }), p3Rod([0, 0, 0], [0, 2.7, 0], 0.04, woWood('pole', '0.4, 0.3, 0.2')));
  g.add(p3Mesh(new THREE.PlaneGeometry(0.9, 1.4), p3Std('#2a2618', 0.9), { p: [0, 0.6, 1.5], r: [-0.3, 0, 0] })); g.scale.setScalar(s); return woShadow(g); };
const woRock = (s = 1, seed = 1, base = '0.55, 0.52, 0.48') => woShadow(p3Mesh(p3Blob((x, y, z) => { const n = p3Fbm3(x * 2 + seed, y * 2, z * 2 + seed * 0.3); return [x * (1 + n * 0.4), Math.max(y, -0.3) * (0.7 + n * 0.3), z * (1 + n * 0.4)]; }, undefined, 20, 14), woStone('rock' + (seed % 3), base, 2), { s: [s, s, s] }));
const woCypress = (s = 1) => woShadow(p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1, 8), p3Std('#3a2a20', 0.9), { p: [0, 0.5, 0] }), p3Mesh(p3Ball(0.6, 12, 10), p3Std('#2c4a28', 0.85), { p: [0, 2.6, 0], s: [0.8, 3, 0.8] })), true, true).translateY(0).scale.setScalar(s) as any;
const woTree = (s = 1, seed = 1, leaf = '#3a6a2a') => { const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2.4, 10), p3Std('#4a3626', 0.9), { p: [0, 1.2, 0] }));
  for (let i = 0; i < 6; i++) g.add(p3Mesh(new THREE.IcosahedronGeometry(0.9 + woFr(seed * 0.7 + i * 0.37) * 0.5, 1), p3Std([leaf, '#4a7a32', '#2f5a28'][i % 3], 0.85), { p: [(woFr(i * 0.61 + seed) - 0.5) * 1.4, 2.6 + woFr(i * 0.43 + seed) * 1.2, (woFr(i * 0.29 + seed) - 0.5) * 1.4] }));
  g.scale.setScalar(s); return woShadow(g); };

const woInit = (w: World) => {
  if (WO.st) return WO.st;
  const st = WO.st = p3Stage(w, { finish: { sat: 1.12, curve: 0.45, vignette: 0.8, grain: 0.016 }, far: 2000 }), scene = st.scene;
  scene.background = null; scene.environmentIntensity = 0.3; scene.fog = new THREE.FogExp2('#8a8070', 0.02); w.renderer.toneMappingExposure = 0.9;
  // depth of field (faked on screen), same as the other videos
  const gm = st.grade!.material as THREE.ShaderMaterial; Object.assign(st.grade!.uniforms, { uFoc: { value: new THREE.Vector2(0.5, 0.5) }, uFR: { value: 0.3 }, uBlur: { value: 0 }, uAsp: { value: 1920 / 1080 } });
  gm.fragmentShader = gm.fragmentShader.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uFoc; uniform float uFR, uBlur, uAsp;')
    .replace('vec3 c = texture2D(tDiffuse, vUv).rgb;', `vec2 dd = vUv - uFoc; dd.y *= uAsp; float bk = smoothstep(uFR, uFR + 0.35, length(dd)) * uBlur; vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (bk > 0.02) { vec3 acc = c; float n = 1.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt(float(i) + 0.5) / 3.6; vec2 o = vec2(cos(a), sin(a) / uAsp) * r * bk * 0.012; acc += texture2D(tDiffuse, vUv + o).rgb; n += 1.0; } c = acc / n; }`);
  gm.needsUpdate = true;
  WO.hemi = new THREE.HemisphereLight('#c8c0b0', '#4a4030', 0.6); scene.add(WO.hemi);
  const sun = WO.sun = new THREE.DirectionalLight('#ffe0b8', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 200 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  WO.key = new THREE.SpotLight('#fff2dc', 0, 30, 0.55, 0.5, 1.3); scene.add(WO.key, WO.key.target);
  WO.skyU = { uTop: { value: new THREE.Color('#5a6070') }, uHor: { value: new THREE.Color('#c0a888') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({ uniforms: WO.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP; void main(){ float h = clamp(vP.y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.6)), 1.0); }' }));
  dome.renderOrder = -10; scene.add(dome);
  // ===== BATTLE (origin): a rocky slope rising to -z, the ruined monastery on the hill top, craters, a path of crates, a field gun, smoke and fire
  const bg = new THREE.PlaneGeometry(160, 160, 120, 120), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); const up = p3Clamp((-y - 8) / 60); bp.setZ(i, up * up * 45 + (p3Fbm3(x * 0.12, y * 0.12, 3) - 0.4) * 2.4 * (0.3 + up)); }
  bg.computeVertexNormals(); const bgr = new THREE.Mesh(bg, woGround('battle', '0.42, 0.38, 0.32', '0.6, 0.55, 0.46', 0.25)); bgr.rotation.x = -Math.PI / 2; bgr.receiveShadow = true; scene.add(bgr);
  // the monastery ruins far up the hill (z -62, y ~38)
  const mon = new THREE.Group(); const ms = woStone('mon', '0.78, 0.74, 0.66', 3);
  for (let i = 0; i < 9; i++) { const h = 5 + woFr(i * 0.618) * 7; mon.add(p3Mesh(p3Box(4.5, h, 1.2), ms, { p: [-20 + i * 5, h / 2, 0] })); } for (let i = 0; i < 5; i++) { const h = 4 + woFr(i * 0.37) * 6; mon.add(p3Mesh(p3Box(1.2, h, 10), ms, { p: [-22 + i * 11, h / 2, 5] })); }
  for (let i = 0; i < 6; i++) mon.add(p3Mesh(new THREE.CylinderGeometry(0.9, 1, 3 + i % 3 * 2, 10), ms, { p: [-14 + i * 6, 2, 12] }));
  mon.position.set(0, 37, -66); woShadow(mon); scene.add(mon);
  WO.rocks = []; for (let i = 0; i < 26; i++) { const r = woRock(0.4 + woFr(i * 0.37) * 1.3, i); const x = (woFr(i * 0.754877) - 0.5) * 40, z = -2 - woFr(i * 0.569) * 22; if (Math.abs(x) < 3 && z > -14) continue; r.position.set(x, 0, z); scene.add(r); }
  WO.trunks = []; for (let i = 0; i < 9; i++) { const t = p3Group(p3Mesh(new THREE.CylinderGeometry(0.12, 0.2, 3 + woFr(i * 0.4) * 2, 8), p3Std('#2a2420', 0.95), { p: [0, 1.6, 0] }), p3Rod([0, 2.2, 0], [0.7, 3.0, 0.2], 0.05, p3Std('#2a2420', 0.95))); t.rotation.z = (woFr(i * 0.3) - 0.5) * 0.4; t.position.set((woFr(i * 0.91) - 0.5) * 34, 0, -6 - woFr(i * 0.47) * 14); woShadow(t); scene.add(t); }
  for (let i = 0; i < 7; i++) { const c = p3Mesh(new THREE.TorusGeometry(1.1 + woFr(i * 0.5), 0.35, 8, 20), woGround('crater', '0.3, 0.27, 0.24', '0.45, 0.4, 0.34'), { p: [(woFr(i * 0.71) - 0.5) * 24, 0.05, -3 - woFr(i * 0.33) * 16], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.35] }); c.receiveShadow = true; scene.add(c); }
  // the supply point: stacked crates near the camera (x 3..5), the dump by the gun up the slope (z -12)
  WO.stack = new THREE.Group(); for (let i = 0; i < 9; i++) { const c = woCrate(i % 3 === 0); c.position.set((i % 3) * 0.6, 0.16 + Math.floor(i / 3) * 0.33, 0); WO.stack.add(c); } WO.stack.position.set(3.4, 0, 1.5); scene.add(WO.stack);
  WO.dump = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = woCrate(true); c.position.set((i % 3) * 0.6, 0.16 + Math.floor(i / 3) * 0.33, 0); WO.dump.add(c); } WO.dump.position.set(-2.4, 0, -12); scene.add(WO.dump);
  const gun = p3Group(p3Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.6, 14), p3Std('#3e4430', 0.6, 0.4), { p: [0, 1.1, 1.2], r: [1.25, 0, 0] }), p3Mesh(p3Box(1.4, 1.0, 0.12), p3Std('#3e4430', 0.6, 0.4), { p: [0, 0.9, 0] }), p3Mesh(p3Box(0.5, 0.4, 1.4), p3Std('#3e4430', 0.6, 0.4), { p: [0, 0.6, -0.2] }),
    ...[-0.75, 0.75].map((x) => p3Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 18), p3Std('#222', 0.8), { p: [x, 0.5, 0], r: [0, 0, Math.PI / 2] })), p3Rod([-0.3, 0.3, -0.6], [-0.9, 0.05, -2.4], 0.06, p3Std('#3e4430', 0.6, 0.4)), p3Rod([0.3, 0.3, -0.6], [0.9, 0.05, -2.4], 0.06, p3Std('#3e4430', 0.6, 0.4)));
  gun.position.set(1.2, 0, -14.5); gun.rotation.y = Math.PI + 0.3; woShadow(gun); scene.add(gun); WO.gun = gun;
  // smoke columns and drifting haze (sprites), explosions (a flash, a fireball, a light), sparks
  WO.smoke = Array.from({ length: 22 }, () => { const s = woSprite('70,66,60', 0.75); scene.add(s); return s; });
  WO.booms = Array.from({ length: 3 }, () => { const fb = woSprite('255,170,80', 1, true), fl = new THREE.PointLight('#ffa050', 0, 30, 1.4), dust = woSprite('120,105,90', 0.8); scene.add(fb, fl, dust); return { fb, fl, dust }; });
  WO.embers = p3Swarm(160, p3Ball(0.02, 4, 3), woGlow('#ffb050', 3)); scene.add(WO.embers);
  // ===== IRAN (x 100): a dusty road between sand and low mud houses, mountains, a palm, the army truck
  const ir = new THREE.Mesh(new THREE.PlaneGeometry(160, 160, 60, 60), woGround('sand', '0.78, 0.64, 0.44', '0.9, 0.78, 0.58', 0.15)); const ip = ir.geometry.attributes.position; for (let i = 0; i < ip.count; i++) { const x = ip.getX(i), y = ip.getY(i); ip.setZ(i, Math.abs(x) < 4 ? 0 : (p3Fbm3(x * 0.05, y * 0.05, 7) - 0.35) * 3 * p3Clamp((Math.abs(x) - 4) / 8)); }
  ir.geometry.computeVertexNormals(); ir.rotation.x = -Math.PI / 2; ir.position.set(WO_IR[0], 0, 0); ir.receiveShadow = true; scene.add(ir);
  const mud = woStone('mud', '0.72, 0.56, 0.4', 1.5); for (let i = 0; i < 6; i++) { const h = p3Group(p3Mesh(p3Box(4, 2.6, 3.5), mud, { p: [0, 1.3, 0] }), p3Mesh(p3Box(4.2, 0.2, 3.7), mud, { p: [0, 2.7, 0] }), p3Mesh(p3Box(0.9, 1.6, 0.1), p3Std('#3a2a1a', 0.9), { p: [0.6, 0.8, 1.76] }), p3Mesh(p3Box(0.6, 0.5, 0.1), p3Std('#1a1410', 0.9), { p: [-1.1, 1.6, 1.76] }));
    h.position.set(WO_IR[0] + (i % 2 ? 7 : -7), 0, -6 - Math.floor(i / 2) * 9); h.rotation.y = (i % 2 ? -1 : 1) * Math.PI / 2; woShadow(h); scene.add(h); }
  for (let i = 0; i < 5; i++) { const m = p3Mesh(new THREE.ConeGeometry(30 + i * 6, 22 + (i % 2) * 10, 7), p3Std('#a08a6a', 0.95), { p: [WO_IR[0] - 80 + i * 40, 8, -150] }); scene.add(m); }
  WO.truck = woTruck(); WO.truck.position.set(WO_IR[0] - 1.4, 0, 3); WO.truck.rotation.y = 0; scene.add(WO.truck);
  for (const [x, z] of [[5, 2], [-6, 9]]) { const palm = p3Group(p3Mesh(new THREE.CylinderGeometry(0.15, 0.25, 5, 10), woWood('palm', '0.5, 0.4, 0.28', 0.1), { p: [0, 2.5, 0] })); for (let k = 0; k < 7; k++) palm.add(p3Mesh(p3Ball(0.6, 8, 6), p3Std('#3a6a2a', 0.85), { p: [Math.cos(k) * 1.0, 4.9 - (k % 2) * 0.3, Math.sin(k) * 1.0], s: [1.6, 0.18, 0.5], r: [0, -k, -0.3] })); palm.position.set(WO_IR[0] + x, 0, z); woShadow(palm); scene.add(palm); }
  // ===== CAMP (x 200): tents, crates, a long table with food and bottles, a campfire, a flag pole
  const cg = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), woGround('camp', '0.55, 0.5, 0.36', '0.66, 0.6, 0.44', 0.3)); cg.rotation.x = -Math.PI / 2; cg.position.set(WO_CP[0], 0, 0); cg.receiveShadow = true; scene.add(cg);
  for (const [x, z, r] of [[-6, -5, 0.4], [0, -8, 0], [6, -5, -0.4], [-10, 2, 0.9], [10, 1, -0.9]]) { const t = woTent(1.1); t.position.set(WO_CP[0] + x, 0, z); t.rotation.y = r; scene.add(t); }
  const tw = woWood('table', '0.5, 0.38, 0.24', 0.16); WO.table = woShadow(p3Group(p3Mesh(p3Box(3.0, 0.08, 0.9), tw, { p: [0, 0.78, 0] }), ...[[-1.4, -0.4], [1.4, -0.4], [-1.4, 0.4], [1.4, 0.4]].map(([x, z]) => p3Mesh(p3Box(0.08, 0.78, 0.08), tw, { p: [x, 0.39, z] })),
    p3Mesh(p3Box(3.0, 0.06, 0.3), tw, { p: [0, 0.45, 0.75] }), p3Mesh(p3Box(3.0, 0.06, 0.3), tw, { p: [0, 0.45, -0.75] })));
  WO.table.position.set(WO_CP[0] + 1.5, 0, 1.5); scene.add(WO.table);
  WO.food = new THREE.Group(); for (let i = 0; i < 5; i++) WO.food.add(p3Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.04, 16), p3Std('#8a8a80', 0.4, 0.6), { p: [-1.1 + i * 0.55, 0.84, 0] }), p3Mesh(p3Ball(0.07, 10, 8), p3Std(['#c8862a', '#a8542a', '#e8c06a'][i % 3], 0.6), { p: [-1.1 + i * 0.55, 0.89, 0], s: [1.4, 0.6, 1] }));
  WO.food.add(p3Mesh(p3Ball(0.16, 14, 10), p3Std('#c8902a', 0.6), { p: [0.4, 0.9, -0.15], s: [1.6, 0.8, 1] })); WO.food.position.copy(WO.table.position); woShadow(WO.food); scene.add(WO.food);
  WO.loaf = p3Mesh(p3Ball(0.16, 14, 10), p3Std('#c8902a', 0.6), { s: [1.6, 0.8, 1] }); WO.loaf.castShadow = true; scene.add(WO.loaf);
  const bottle = () => woShadow(p3Group(p3Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.2, 12), new THREE.MeshStandardMaterial({ color: '#4a2a0a', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85 }), { p: [0, 0.1, 0] }), p3Mesh(new THREE.CylinderGeometry(0.014, 0.03, 0.08, 10), new THREE.MeshStandardMaterial({ color: '#4a2a0a', roughness: 0.1, metalness: 0.3 }), { p: [0, 0.24, 0] }), p3Mesh(p3Box(0.06, 0.06, 0.002), p3Std('#e8dcc0', 0.6), { p: [0, 0.1, 0.04] })));
  WO.beer = bottle(); scene.add(WO.beer); WO.milk = woShadow(p3Group(p3Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 12), new THREE.MeshStandardMaterial({ color: '#f4f2ea', roughness: 0.2, transparent: true, opacity: 0.92 }), { p: [0, 0.08, 0] }), p3Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.06, 10), p3Std('#c88a5a', 0.6), { p: [0, 0.19, 0] }))); scene.add(WO.milk);
  for (let i = 0; i < 3; i++) { const b = bottle(); b.position.set(WO_CP[0] + 2.4 + i * 0.12, 0.82, 1.4 + (i % 2) * 0.1); scene.add(b); }
  WO.fire = new THREE.Group(); for (let i = 0; i < 6; i++) WO.fire.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8), p3Std('#3a2a1a', 0.9), { p: [0, 0.08, 0], r: [Math.PI / 2, i * 0.5, 0] })); WO.flames = Array.from({ length: 6 }, (_, i) => { const f = p3Mesh(new THREE.ConeGeometry(0.1, 0.45, 8), woGlow(i % 2 ? '#ffb030' : '#ff6a1a', 3), { p: [Math.cos(i) * 0.12, 0.3, Math.sin(i) * 0.12] }); WO.fire.add(f); return f; });
  for (let i = 0; i < 9; i++) WO.fire.add(woRock(0.14, i + 40, '0.5, 0.48, 0.45').translateX(Math.cos(i * 0.7) * 0.45).translateZ(Math.sin(i * 0.7) * 0.45)); WO.fire.position.set(WO_CP[0] - 2.5, 0, 2.5); scene.add(WO.fire); WO.fireL = new THREE.PointLight('#ff9a40', 0, 10, 1.5); WO.fireL.position.set(WO_CP[0] - 2.5, 0.8, 2.5); scene.add(WO.fireL);
  for (let i = 0; i < 8; i++) { const c = woCrate(false); c.position.set(WO_CP[0] + 5 + (i % 4) * 0.6, 0.16 + Math.floor(i / 4) * 0.33, -1.5); scene.add(c); }
  scene.add(woShadow(p3Group(p3Rod([WO_CP[0] - 4, 0, -2], [WO_CP[0] - 4, 6, -2], 0.05, p3Std('#ccc', 0.4, 0.7)))));
  WO.flag = p3Mesh(new THREE.PlaneGeometry(1.4, 0.9, 10, 4), new THREE.MeshStandardMaterial({ map: woTex(140, 90, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 140, 45); c.fillStyle = '#d4213d'; c.fillRect(0, 45, 140, 45); }), side: THREE.DoubleSide, roughness: 0.8 }), { p: [WO_CP[0] - 3.3, 5.5, -2] }); scene.add(WO.flag);
  // ===== PORT (x 300): the quay, water, the ship's hull with a gangway, cranes, bollards, crates; an officer blocks the way
  const quay = p3Mesh(p3Box(40, 1.2, 14), woStone('quay', '0.62, 0.6, 0.56', 2.5), { p: [WO_PT[0], -0.6, 4] }); quay.receiveShadow = true; scene.add(quay);
  WO.water = new THREE.Mesh(new THREE.PlaneGeometry(200, 120, 1, 1), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, metalness: 0.4 }), 'wo-water', { bump: 0.15, color: 'vec2 p = mod(p3World.xz, 64.0); float w = p3N(p * 0.8 + vec2(p3World.y)) * 0.6 + p3N(p * 2.3) * 0.4; diffuseColor.rgb = mix(vec3(0.12, 0.24, 0.3), vec3(0.22, 0.38, 0.44), w); p3Ht = w;' }));
  WO.water.rotation.x = -Math.PI / 2; WO.water.position.set(WO_PT[0], -0.9, -50); scene.add(WO.water);
  const hull = p3Group(p3Mesh(p3Box(44, 9, 9), p3Std('#3a3e44', 0.6, 0.3), { p: [0, 2.5, 0] }), p3Mesh(p3Box(44.2, 1.4, 9.2), p3Std('#7a2a22', 0.7), { p: [0, -1.4, 0] }), p3Mesh(p3Box(12, 6, 7), p3Std('#e8e4da', 0.6), { p: [4, 10, 0] }), p3Mesh(new THREE.CylinderGeometry(1.2, 1.3, 5, 16), p3Std('#2a2a2a', 0.6), { p: [6, 15, 0] }));
  for (let i = 0; i < 12; i++) hull.add(p3Mesh(new THREE.CircleGeometry(0.35, 14), woGlow('#d8e4ee', 0.3), { p: [-18 + i * 3.2, 4.5, 4.52] })); hull.position.set(WO_PT[0], 0, -4.8); woShadow(hull); scene.add(hull);
  WO.gang = woShadow(p3Group(p3Mesh(p3Box(1.2, 0.08, 6.2), woWood('gang', '0.5, 0.4, 0.3', 0.2), {}), p3Mesh(p3Box(0.05, 0.9, 6.2), p3Std('#c8c8c0', 0.4, 0.6), { p: [0.6, 0.45, 0] }), p3Mesh(p3Box(0.05, 0.9, 6.2), p3Std('#c8c8c0', 0.4, 0.6), { p: [-0.6, 0.45, 0] })));
  WO.gang.position.set(WO_PT[0] - 3, 2.4, 2.6); WO.gang.rotation.x = 0.5; scene.add(WO.gang);
  for (let i = 0; i < 2; i++) { const cr = p3Group(p3Mesh(p3Box(0.6, 12, 0.6), p3Std('#c8a02a', 0.5, 0.5), { p: [0, 6, 0] }), p3Mesh(p3Box(10, 0.5, 0.5), p3Std('#c8a02a', 0.5, 0.5), { p: [3, 12, 0] })); cr.position.set(WO_PT[0] - 12 + i * 22, 0, 8); woShadow(cr); scene.add(cr); }
  for (let i = 0; i < 6; i++) { const c = woCrate(false); c.position.set(WO_PT[0] + 5 + (i % 3) * 0.6, 0.16 + Math.floor(i / 3) * 0.33, 4); scene.add(c); }
  for (let i = 0; i < 5; i++) scene.add(woShadow(p3Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.5, 12), p3Std('#222', 0.5, 0.6), { p: [WO_PT[0] - 15 + i * 7, 0.25, -2.2] })));
  WO.gulls = Array.from({ length: 5 }, () => { const g = p3Group(...[-1, 1].map((sd) => p3Mesh(p3Box(0.5, 0.02, 0.14), p3Std('#f0f0ea', 0.6), { p: [sd * 0.25, 0, 0] }))); scene.add(g); return g; });
  // ===== OFFICE tent (x 400): canvas walls, a desk with papers, a stamp, a lamp, a typewriter, the enlistment book
  scene.add(p3Mesh(new THREE.PlaneGeometry(14, 14), woWood('board', '0.46, 0.36, 0.24', 0.25), { p: [WO_OF[0], 0.01, 0], r: [-Math.PI / 2, 0, 0] }));
  const canvas = woCloth('#8a8460', 'canvas2'); scene.add(woShadow(p3Group(p3Mesh(p3Box(10, 4, 0.1), canvas, { p: [WO_OF[0], 2, -3] }), p3Mesh(p3Box(0.1, 4, 8), canvas, { p: [WO_OF[0] - 5, 2, 1] }), p3Mesh(p3Box(0.1, 4, 8), canvas, { p: [WO_OF[0] + 5, 2, 1] })), false, true));
  WO.desk = woShadow(p3Group(p3Mesh(p3Box(1.8, 0.07, 0.9), woWood('desk', '0.42, 0.28, 0.16', 0.2), { p: [0, 0.76, 0] }), ...[[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]].map(([x, z]) => p3Mesh(p3Box(0.07, 0.76, 0.07), woWood('desk', '0.42, 0.28, 0.16', 0.2), { p: [x, 0.38, z] }))));
  WO.desk.position.set(WO_OF[0], 0, -0.5); scene.add(WO.desk);
  WO.paperT = (() => { const cv = document.createElement('canvas'); cv.width = 420; cv.height = 560; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; let last = -1;
    return Object.assign(tex, { paint(k: number) { const n = Math.round(k * 4); if (n === last) return; last = n; c.fillStyle = '#efe6cf'; c.fillRect(0, 0, 420, 560); c.fillStyle = 'rgba(120,90,50,0.08)'; for (let i = 0; i < 400; i++) c.fillRect(woFr(i * 0.754877) * 420, woFr(i * 0.56984) * 560, 3, 3);
      c.fillStyle = '#3a3226'; c.fillRect(40, 40, 340, 10); for (let i = 0; i < 3; i++) { c.fillStyle = '#7a705e'; c.fillRect(40, 120 + i * 90, 120, 8); c.fillStyle = '#b0a68e'; c.fillRect(180, 150 + i * 90, 200, 3); if (n > i) { c.strokeStyle = '#1a2a6a'; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= 60; x++) { const u = x / 60; c.lineTo(185 + u * 180, 140 + i * 90 - Math.sin(u * 16 + i) * 9); } c.stroke(); } }
      if (n >= 4) { c.save(); c.translate(280, 470); c.rotate(-0.2); c.strokeStyle = '#b3241f'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 58, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 40, 0, 7); c.stroke(); c.fillStyle = '#b3241f'; c.beginPath(); c.moveTo(0, -24); for (let i = 1; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 10 : 24; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }
      tex.needsUpdate = true; } }); })();
  WO.paper = p3Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshStandardMaterial({ map: WO.paperT, roughness: 0.85 }), {}); WO.paper.rotation.x = -Math.PI / 2; WO.paper.position.set(WO_OF[0] + 0.1, 0.80, -0.4); scene.add(WO.paper);
  WO.stamp = woShadow(p3Group(p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 14), p3Std('#2a2a2a', 0.5), {}), p3Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.12, 12), woWood('stamp', '0.5, 0.3, 0.16'), { p: [0, 0.08, 0] }), p3Mesh(p3Ball(0.035, 12, 8), woWood('stamp', '0.5, 0.3, 0.16'), { p: [0, 0.16, 0] }))); scene.add(WO.stamp);
  WO.tw = woShadow(p3Group(p3Mesh(p3Box(0.4, 0.14, 0.32), p3Std('#1a1a1a', 0.35, 0.5), {}), p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 12), p3Std('#111', 0.4), { p: [0, 0.1, -0.1], r: [0, 0, Math.PI / 2] }))); WO.tw.position.set(WO_OF[0] - 0.55, 0.86, -0.6); scene.add(WO.tw);
  WO.ofLamp = new THREE.PointLight('#ffd9a0', 0, 8, 1.5); WO.ofLamp.position.set(WO_OF[0] + 0.6, 1.8, -0.2); scene.add(WO.ofLamp); scene.add(p3Mesh(p3Ball(0.08, 10, 8), woGlow('#ffe2b0', 3), { p: [WO_OF[0] + 0.6, 1.8, -0.2] }));
  WO.capB = woShadow(p3Group(p3Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.08, 20), woCloth('#5a5a3a', 'capB'), {}), p3Mesh(p3Box(0.16, 0.012, 0.09), p3Std('#1a1a1a', 0.4), { p: [0, -0.035, 0.15] }), p3Mesh(p3Box(0.035, 0.04, 0.01), p3Std('#d8c070', 0.3, 0.9), { p: [0, 0.01, 0.16] }))); scene.add(WO.capB);
  // ===== ZOO in Scotland (x 500): green grass, a pond, big rocks, a low stone wall and fence, trees, grey-green sky
  const zg = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), woGround('grass', '0.22, 0.42, 0.16', '0.36, 0.56, 0.24', 0.35)); zg.rotation.x = -Math.PI / 2; zg.position.set(WO_ZO[0], 0, 0); zg.receiveShadow = true; scene.add(zg);
  WO.pond = p3Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshStandardMaterial({ color: '#2a4a52', roughness: 0.08, metalness: 0.5 }), { p: [WO_ZO[0] - 3, 0.03, -3], r: [-Math.PI / 2, 0, 0], s: [1.4, 1, 1] }); scene.add(WO.pond);
  for (let i = 0; i < 8; i++) { const r = woRock(0.8 + woFr(i * 0.3) * 1.2, i + 10, '0.6, 0.6, 0.56'); r.position.set(WO_ZO[0] + 4 + (woFr(i * 0.61) - 0.5) * 8, 0, -5 - woFr(i * 0.37) * 4); scene.add(r); }
  for (let i = 0; i < 30; i++) scene.add(woShadow(p3Mesh(p3Box(0.08, 1.5, 0.08), p3Std('#3a3a36', 0.5, 0.6), { p: [WO_ZO[0] - 15 + i, 0.75, 6] })));
  scene.add(woShadow(p3Mesh(p3Box(30, 0.6, 0.5), woStone('wall', '0.6, 0.58, 0.54', 3), { p: [WO_ZO[0], 0.3, 6] })), woShadow(p3Mesh(p3Box(30, 0.05, 0.05), p3Std('#3a3a36', 0.5, 0.6), { p: [WO_ZO[0], 1.45, 6] })));
  for (const [x, z, s, k] of [[-10, -9, 1.4, 1], [-4, -12, 1.2, 2], [8, -10, 1.6, 3], [13, -4, 1.1, 4], [-14, -2, 1.3, 5], [2, -15, 1.5, 6]]) { const t = woTree(s, k, '#2f5a2a'); t.position.set(WO_ZO[0] + x, 0, z); scene.add(t); }
  WO.visitors = [woPerson({ top: '#5a6a8a', pants: '#2a2a32', skin: '#e8c0a0', hairC: '#6a4a2a', belt: false }), woPerson({ top: '#a84a3a', pants: '#3a3a3a', skin: '#e0b090', hairC: '#2a1a10', belt: false, kid: true })]; WO.visitors.forEach((v: any) => scene.add(v));
  // ===== cast
  WO.bear = woBear(); scene.add(WO.bear); WO.cub = woBear(true); scene.add(WO.cub);
  WO.soldiers = [
    woPerson({ top: '#8a7a52', skin: '#e0ab86', hairC: '#5a3a22', helmet: true }), woPerson({ top: '#857650', skin: '#d8a07a', hairC: '#2a1a10', helmet: true, mustache: true }),
    woPerson({ top: '#8a7a52', skin: '#e8b890', hairC: '#7a5a3a', helmet: true }), woPerson({ top: '#80724e', skin: '#d0a080', hairC: '#3a2a1a', helmet: true }),
  ]; WO.soldiers.forEach((s: any) => scene.add(s));
  WO.piotr = woPerson({ top: '#8a7a52', skin: '#e2ae88', hairC: '#8a5a32', beret: '#4a4a3a', mustache: true }); scene.add(WO.piotr);   // the sergeant who raises Wojtek
  WO.mates = [woPerson({ top: '#8a7a52', skin: '#e0ab86', hairC: '#3a2a1a', beret: '#4a4a3a' }), woPerson({ top: '#857650', skin: '#d8a07a', hairC: '#c8a060', beret: '#4a4a3a' })]; WO.mates.forEach((m: any) => scene.add(m));
  WO.boy = woPerson({ top: '#e8dcc0', pants: '#8a6a4a', skin: '#c8906a', hairC: '#1a1210', kid: true, belt: false, boots: '#5a3a22' }); scene.add(WO.boy);
  WO.officer = woPerson({ top: '#6a6a46', skin: '#e8b890', hairC: '#3a2a1a', cap: '#5a5a3a', mustache: true }); scene.add(WO.officer);
  WO.crates = Array.from({ length: 6 }, (_, i) => { const c = woCrate(i % 2 === 0); scene.add(c); return c; });
  WO.badge = p3Group(p3Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 48), p3Std('#c9a04a', 0.3, 0.9), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(0.46, 48), new THREE.MeshStandardMaterial({ map: woBadgeTex(), roughness: 0.5, metalness: 0.2 }), { p: [0, 0, 0.032] })); scene.add(WO.badge);
  WO.dust = p3Swarm(260, new THREE.PlaneGeometry(0.02, 0.02), new THREE.MeshBasicMaterial({ map: woSoft('255,240,210', 1), transparent: true, depthWrite: false, opacity: 0.7, toneMapped: false, side: THREE.DoubleSide })); scene.add(WO.dust);
  return st;
};

// ---- per-frame helpers
// light: 'battle' (smoky, warm-grey, fires), 'desert' (hot sun, Iran), 'camp' (golden afternoon), 'dusk' (camp at dusk, fire lit), 'port' (bright sea light), 'tent' (inside, lamp), 'zoo' (soft Scottish day)
type WoMode = 'battle' | 'desert' | 'camp' | 'dusk' | 'port' | 'tent' | 'zoo';
const WO_SKY: Record<WoMode, any[]> = {
  //         top        horizon    fog        dens    hemi       hk    sun        sk    env   exp
  battle: ['#4a4a50', '#b0907a', '#7a6a5e', 0.028, '#c0b0a0', 0.45, '#ffb880', 2.0, 0.2, 0.9],
  desert: ['#3a78c8', '#f0d8a8', '#e8d0a8', 0.008, '#fff0d8', 0.6, '#fff0d0', 3.0, 0.3, 0.85],
  camp:   ['#4a7ab8', '#f4c890', '#d8c0a0', 0.008, '#ffe8c8', 0.55, '#ffc888', 2.6, 0.3, 0.88],
  dusk:   ['#1e2a4a', '#e88a5a', '#5a4a4a', 0.012, '#8a80a0', 0.35, '#ff9a5a', 0.9, 0.15, 0.95],
  port:   ['#4a88c8', '#dce8f0', '#c8d8e0', 0.006, '#eef4ff', 0.6, '#fff4e0', 2.6, 0.3, 0.85],
  tent:   ['#4a88c8', '#dce8f0', '#3a3020', 0.004, '#ffe8c8', 0.3, '#fff4e0', 0.0, 0.15, 0.95],
  zoo:    ['#7a90a8', '#d8e0e0', '#c8d0cc', 0.01, '#e8f0e8', 0.6, '#fff4e0', 1.8, 0.3, 0.88],
};
const WO_C1 = new THREE.Color(), WO_C2 = new THREE.Color();
const woSky = (a: WoMode, b: WoMode = a, u = 0) => { const A = WO_SKY[a], B = WO_SKY[b], s = WO.st.scene, f = s.fog as THREE.FogExp2, L = (i: number) => p3Lerp(A[i], B[i], u), C = (i: number) => WO_C1.set(A[i]).lerp(WO_C2.set(B[i]), u);
  WO.skyU.uTop.value.copy(C(0)); WO.skyU.uHor.value.copy(C(1)); f.color.copy(C(2)); f.density = L(3); WO.hemi.color.copy(C(4)); WO.hemi.intensity = L(5); WO.sun.color.copy(C(6)); WO.sun.intensity = L(7); s.environmentIntensity = L(8); s.userData.exp = L(9); WO.mode = u < 0.5 ? a : b;
  WO.fireL.visible = WO.mode === 'dusk' || WO.mode === 'camp'; WO.ofLamp.visible = WO.mode === 'tent'; WO.sun.castShadow = WO.mode !== 'tent'; };
const woRest = (t: number) => {
  for (const o of [WO.bear, WO.cub, WO.piotr, WO.boy, WO.officer, WO.beer, WO.milk, WO.loaf, WO.stamp, WO.capB, WO.badge, ...WO.soldiers, ...WO.mates, ...WO.crates, ...WO.visitors]) { o.visible = false; o.position.set(0, -50, 0); o.rotation.set(0, 0, 0); }
  WO.smoke.forEach((s: any) => (s.visible = false)); WO.booms.forEach((b: any) => { b.fb.visible = b.dust.visible = false; b.fl.intensity = 0; }); WO.embers.visible = false; WO.dust.visible = false; WO.key.intensity = 0;
  WO.st.grade.uniforms.uBlur.value = 0; WO.paperT.paint(0); WO.food.visible = true;
  WO.flames.forEach((f: any, i: number) => f.scale.set(1, 0.75 + 0.35 * Math.sin(t * (9 + i) + i), 1)); WO.fireL.intensity = 8 + Math.sin(t * 11) * 1.5;
  const fp = WO.flag.geometry.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + 0.7; fp.setZ(i, Math.sin(x * 4 - t * 6) * 0.08 * x); } fp.needsUpdate = true;
  WO.water.position.y = -0.9 + Math.sin(t * 0.8) * 0.03; WO.gulls.forEach((g: any, i: number) => { const a = t * 0.3 + i * 1.3; g.position.set(WO_PT[0] + Math.cos(a) * (8 + i), 14 + i + Math.sin(t + i), -6 + Math.sin(a) * 6); g.rotation.set(0, -a, 0); g.children.forEach((w: any, k: number) => (w.rotation.z = (k ? -1 : 1) * Math.sin(t * 8 + i) * 0.5)); });
  woSky('battle'); };
const woLook = (pos0: Vec3, target: Vec3, fov = 38, t = 0, roll = 0, shake = 0) => {
  const sx = shake ? (Math.sin(t * 37) * 0.6 + Math.sin(t * 23.3) * 0.4) * shake : 0, sy = shake ? (Math.sin(t * 31.7) * 0.6 + Math.sin(t * 19.1) * 0.4) * shake : 0;
  WO.st.look([pos0[0] + Math.sin(t * 0.7) * 0.015 + sx, pos0[1] + Math.sin(t * 0.9) * 0.012 + sy, pos0[2]], target, fov, roll); WO.st.cam.updateMatrixWorld(true);
  WO.sun.position.set(target[0] + 16, target[1] + 24, target[2] + 10); WO.sun.target.position.set(...target); };
const woCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38, fov2 = fov, shake = 0) => woLook(woMix(a, b, p3Smooth(u)), woMix(ta, tb, p3Smooth(u)), p3Lerp(fov, fov2, p3Smooth(u)), t, 0, shake);
const woOrbit = (c: Vec3, a: number, r: number, h: number): Vec3 => [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r];
const woAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.set(0, ry, 0); who.pose(pose); };
const woE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const woSpot = (p: Vec3, k = 20, from: Vec3 = [-0.6, 2.2, 0.6], angle = 0.55, col = '#fff2dc') => { WO.key.intensity = k; WO.key.angle = angle; WO.key.color.set(col); WO.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); WO.key.target.position.set(...p); };
const WO_V = new THREE.Vector3();
const woFocus = (p: Vec3, r = 0.22, k = 1) => { WO_V.set(...p).project(WO.st.cam); const u = WO.st.grade.uniforms; u.uFoc.value.set(WO_V.x * 0.5 + 0.5, WO_V.y * 0.5 + 0.5); u.uFR.value = r + 0.05; u.uBlur.value = k * 0.6; };
const woHeadW = (who: any): Vec3 => { who.updateMatrixWorld(true); who.head.getWorldPosition(WO_V); return [WO_V.x, WO_V.y, WO_V.z]; };
// battle atmosphere: smoke columns rising and drifting, explosions at fixed beats (deterministic in t), embers
const WO_BOOMS: [number, number, number][] = [[-6, -10, 0], [7, -16, 1.3], [-12, -20, 2.1], [4, -8, 3.0], [-3, -24, 4.2]];
const woBattle = (t: number, k = 1, boomAt: number[] = []) => {
  WO.smoke.forEach((s: any, i: number) => { const ph = woFr(t * 0.06 + i / 22), x = (woFr(i * 0.754877) - 0.5) * 40, z = -4 - woFr(i * 0.569) * 30; s.visible = true; s.position.set(x + ph * 4, 1 + ph * 12, z); s.scale.setScalar(3 + ph * 10); s.material.opacity = 0.55 * k * Math.sin(ph * Math.PI); });
  // periodic explosions in the background (every ~2.4 s, at changing places) + the ones a scene asks for (boomAt = times)
  const all: [number, Vec3][] = []; for (let i = 0; i < 3; i++) { const cyc = Math.floor((t + i * 0.8) / 2.4), tt = (t + i * 0.8) - cyc * 2.4; const B = WO_BOOMS[(cyc + i) % WO_BOOMS.length]; all.push([tt, [B[0], 0, B[1]]]); }
  boomAt.forEach((ta, j) => { if (t >= ta && t < ta + 2) all[j % 3] = [t - ta, j === 0 ? [-3, 0, -6] : [5, 0, -9]]; });
  all.forEach(([tt, p], i) => { const b = WO.booms[i], f = Math.exp(-tt * 4); b.fb.visible = tt < 0.8; b.fb.position.set(p[0], 1 + tt * 2, p[2]); b.fb.scale.setScalar(2 + tt * 8); b.fb.material.opacity = f; b.fl.position.set(p[0], 2, p[2]); b.fl.intensity = 60 * f * k;
    b.dust.visible = true; b.dust.position.set(p[0], 1 + tt * 3, p[2]); b.dust.scale.setScalar(2 + tt * 6); b.dust.material.opacity = 0.7 * Math.max(0, 1 - tt / 2); });
  const E = WO.embers; E.visible = true; for (let i = 0; i < 160; i++) { const ph = woFr(t * 0.2 + i * 0.618034); E.put(i, (woFr(i * 0.754877) - 0.5) * 24 + Math.sin(t + i) * 0.5, ph * 9, -3 - woFr(i * 0.569) * 16, 0.6 + woFr(i * 0.3)); } E.done(); };
// floating dust motes in a light beam
const woDust = (t: number, c: Vec3, R = 3, H = 3) => { const D = WO.dust; D.visible = true; const cam = WO.st.cam.position; for (let i = 0; i < 260; i++) { const ph = woFr(t * 0.03 + i * 0.618034), x = c[0] + (woFr(i * 0.754877) - 0.5) * R * 2, z = c[2] + (woFr(i * 0.569840) - 0.5) * R * 2;
  D.put(i, x + Math.sin(t * 0.4 + i) * 0.1, c[1] + ph * H, z, 0.8 + woFr(i * 0.9), 0.8 + woFr(i * 0.9), 1, 0, Math.atan2(cam.x - x, cam.z - z), 0); } D.done(); };
// Wojtek carrying a crate on his hind legs: crate in front of his chest
const woCarry = (t: number, p: Vec3, ry: number, walk = 1, crate = 0, o: WoBearPose = {}) => { woAt(WO.bear, p, ry, { t, stand: 1, carry: 1, walk, ...o }); const c = WO.crates[crate]; c.visible = true;
  WO.bear.updateMatrixWorld(true); WO_V.set(0, 1.12, 0.5).applyMatrix4(WO.bear.matrixWorld); c.position.copy(WO_V); c.rotation.set(0, ry, Math.sin(t * 5.5) * 0.04 * walk); };
// a soldier carrying a crate
const woSoldierCarry = (who: any, crate: number, t: number, p: Vec3, ry: number, walk = 1) => { woAt(who, p, ry, { t, walk, carry: 1, lean: 0.08 }); const c = WO.crates[crate]; c.visible = true; who.updateMatrixWorld(true); WO_V.set(0, 1.1, 0.38).applyMatrix4(who.matrixWorld); c.position.copy(WO_V); c.rotation.set(0, ry, 0); };
const woShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = woInit(w); w.present = () => { w.renderer.toneMappingExposure = st.scene.userData.exp || 0.9; st.render(); }; if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const WO_TESTS = [
  { id: 'test-battle', fn(t: number, u: number) { woSky('battle'); woBattle(t); woLook([6, 3, 9], [0, 3, -12], 42, t); } },
  { id: 'test-carry', fn(t: number, u: number) { woSky('battle'); woBattle(t, 0.6); woCarry(t, [0, 0, 2 - u * 2], Math.PI, 1, 0); woSoldierCarry(WO.soldiers[0], 1, t, [1.4, 0, 3.2 - u * 2], Math.PI); woLook([2.4, 1.6, 6], [0.4, 1.4, 1], 38, t); } },
  { id: 'test-bear', fn(t: number, u: number) { woSky('camp'); woAt(WO.bear, woCp(0, 0, 4), -0.6 + u, { t, walk: 1 }); woLook(woCp(2.6, 1.2, 7.4), woCp(0, 0.8, 4), 36, t); } },
  { id: 'test-face', fn(t: number, u: number) { woSky('camp'); woAt(WO.bear, woCp(0, 0, 4), 0.3, { t, stand: 1, roar: u > 0.5 ? 1 : 0 }); const h = woHeadW(WO.bear); woLook([h[0] + 0.6, h[1], h[2] + 2.0], h, 30, t); } },
  { id: 'test-cub', fn(t: number, u: number) { woSky('desert'); woAt(WO.cub, woIr(0.6, 0, 6), -0.5, { t, sit: 1 }); woAt(WO.boy, woIr(0, 0, 6), 0.4, { t, smile: 0.5 }); woAt(WO.piotr, woIr(1.4, 0, 6.6), -1.2, { t, smile: 0.6, aR: [0.9, 0.1, 0.4] }); woLook(woIr(1.0, 1.3, 10), woIr(0.6, 0.6, 6), 38, t); } },
  { id: 'test-iran', fn(t: number, u: number) { woSky('desert'); woLook(woIr(-6 + u * 4, 3, 16), woIr(0, 1.5, 0), 42, t); } },
  { id: 'test-camp', fn(t: number, u: number) { woSky('dusk'); woAt(WO.bear, woCp(-1.6, 0, 3.4), 0.8, { t, sit: 1 }); WO.mates.forEach((m: any, i: number) => woAt(m, woCp(-3.4 + i * 1.6, 0, 3.8 + i * 0.3), 0.5 - i, { t, smile: 0.6 })); woLook(woCp(1, 2.2, 10), woCp(-1.5, 0.8, 2.5), 40, t); } },
  { id: 'test-port', fn(t: number, u: number) { woSky('port'); woAt(WO.officer, woPt(-3, 0, 6.2), 0, { t, aR: [1.5, 0.3, 0], worry: 0.6 }); woAt(WO.bear, woPt(-3, 0, 8.4), Math.PI, { t }); woLook(woPt(4, 2.4, 16), woPt(-2, 2.5, 2), 42, t); } },
  { id: 'test-office', fn(t: number, u: number) { woSky('tent'); WO.paperT.paint(u); woAt(WO.officer, woOf(0, 0, -1.4), 0, { t, sit: 1, aR: [0.9, 0.1, 0.8] }); woLook(woOf(0.8, 1.8, 1.6), woOf(0.1, 0.8, -0.4), 40, t); } },
  { id: 'test-zoo', fn(t: number, u: number) { woSky('zoo'); woAt(WO.bear, woZo(1, 0, -2), -0.5, { t, sit: 1, happy: 0.5 }); woLook(woZo(4, 2.2, 8), woZo(0, 1, -2), 40, t); } },
  { id: 'test-badge', fn(t: number, u: number) { woSky('tent'); WO.badge.visible = true; WO.badge.position.set(...woOf(0, 1.6, 1)); WO.badge.rotation.set(0, -0.4 + u * 0.8, 0); woLook(woOf(0, 1.6, 3.2), woOf(0, 1.6, 1), 34, t); } },
];
woShots(WO_TESTS as any[], (t, u, shot: any, s) => { woRest(t); shot.fn(t, u, s); });
