// World of "Kelsey, la perrita que salvó a su dueño" (3D). Every name starts with "ke".
// Sets (one scene, far apart): the snowy YARD with the American house (origin, front facing +z; Bob falls at the foot of the porch steps),
// the LIVING ROOM with the fireplace (x 60), the HOSPITAL entrance with the ambulance (x 120), the OPERATING ROOM (x 160),
// the RECOVERY ROOM (x 200). Cast: Bob (flannel shirt, jeans, slippers), Kelsey (golden retriever), the neighbour (red coat), two doctors.
const KE: any = {};
const keFr = (x: number) => x - Math.floor(x);
const keMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const KE_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const keTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const keHex = (c: string) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ');
// ---- materials
KE.frost = { value: 0 };   // snow settling on Bob's clothes and hair (0..1), grows through the night
const keGlow = (c: string, k = 2.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, toneMapped: false } as any);
const keFrostGlsl = 'float keUp = clamp(dot(normalize(vNormal), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0); float keSn = smoothstep(0.35, 0.9, keUp) * smoothstep(0.3, 0.7, p3N(p3World.xz * 26.0 + p3World.y * 9.0) + uFrost * 0.55) * uFrost; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), keSn);';
const keCloth = (c: string, key = c, frost = false) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'ke-cloth-' + key + (frost ? '-f' : ''), { bump: 0.0012, uniforms: frost ? { uFrost: KE.frost } : {}, color: `
  vec3 q = mod(p3World, 8.0) * 40.0; float w = p3N(q.xy + q.zy * 0.7) * 0.6 + p3N(q.xz * 0.5) * 0.4; diffuseColor.rgb = vec3(${keHex(c)}) * (0.95 + 0.07 * w); p3Ht = w * 0.3; ${frost ? keFrostGlsl : ''}` });
// Bob's flannel: a red and navy plaid on the object position
const keFlannel = () => KE.flannelM = KE.flannelM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'ke-flannel', { bump: 0.0015, uniforms: { uFrost: KE.frost }, color: `
  vec3 p = p3Pos * 9.0; float a = smoothstep(0.35, 0.45, abs(fract(p.x + p.z * 0.5) - 0.5)), b = smoothstep(0.35, 0.45, abs(fract(p.y) - 0.5)); float th = smoothstep(0.46, 0.5, abs(fract(p.x * 3.0 + p.z) - 0.5)) * 0.3;
  vec3 red = vec3(0.62, 0.1, 0.09), navy = vec3(0.1, 0.12, 0.22); vec3 c = mix(red, navy, a * 0.75); c = mix(c, navy * 0.8, b * 0.6); c = mix(c, vec3(0.85, 0.8, 0.7), th * (1.0 - a));
  float w = p3N(mod(p3World.xy, 8.0) * 300.0); diffuseColor.rgb = c * (0.92 + 0.1 * w); p3Ht = w * 0.2; ${keFrostGlsl}` });
const keDenim = () => KE.denimM = KE.denimM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), 'ke-denim', { bump: 0.002, uniforms: { uFrost: KE.frost }, color: `
  vec3 q = mod(p3World, 8.0); float tw = p3N(vec2((q.x + q.z) * 260.0 + q.y * 260.0, q.y * 40.0)); diffuseColor.rgb = vec3(0.16, 0.24, 0.4) * (0.82 + 0.28 * tw); p3Ht = tw; ${keFrostGlsl}` });
const keSiding = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), 'ke-siding-' + key, { bump: 0.02, color: `
  vec3 m = mod(p3World, 16.0); float b = m.y / 0.22, seam = smoothstep(0.8, 1.0, fract(b)); float g = p3N(vec2((m.x + m.z) * 3.0, floor(b) * 7.0)); vec3 c = vec3(${base}) * (0.9 + 0.12 * g) * (1.0 - 0.32 * seam); diffuseColor.rgb = c; p3Ht = -seam;` });
const keWood = (key: string, base: string, w = 0.16, rough = 0.6) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: rough }), 'ke-wood-' + key, { bump: 0.006, color: `
  vec3 m = mod(p3World, 16.0); vec2 q = vec2(m.x + m.z * 0.13, m.z + m.x * 0.13); float b = q.x / ${w.toFixed(3)}, id = floor(b), seam = smoothstep(0.93, 1.0, fract(b));
  float grain = p3N(vec2(id * 5.0 + q.y * 1.5, q.x * 80.0)) * 0.5 + p3N(vec2(q.y * 40.0, id)) * 0.5; vec3 c = vec3(${base}) * (0.8 + 0.3 * p3H1(vec2(id, 2.0))) * (0.85 + 0.25 * grain); c *= 1.0 - 0.55 * seam; diffuseColor.rgb = c; p3Ht = grain * 0.3 - seam;` });
const keStone = (key: string, base: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }), 'ke-stone-' + key, { bump: 0.03, color: `
  vec3 m = mod(p3World, 16.0); vec3 v = p3V(vec2(m.x + m.z, m.y) * 4.5); float mortar = smoothstep(0.0, 0.1, v.y - v.x); vec3 c = vec3(${base}) * (0.7 + 0.45 * v.z) * (0.9 + 0.15 * p3N(m.xy * 30.0));
  diffuseColor.rgb = mix(vec3(0.3, 0.28, 0.26), c, mortar); p3Ht = mortar;` });
// snow: soft white with blue shade, wind ripples and sparkles; it receives shadows
const keSnowM = () => KE.snowM = KE.snowM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 }), 'ke-snow', { bump: 0.05, glow: true, color: `
  vec2 p = mod(p3World.xz, 64.0); float r = p3F(p * 0.35), d = p3N(p * 3.0), s = p3H1(floor(p * 70.0)); float rip = sin(p.x * 2.1 + p.y * 0.8 + r * 6.0) * 0.5 + 0.5;
  diffuseColor.rgb = mix(vec3(0.8, 0.86, 0.95), vec3(0.97, 0.98, 1.0), r * 0.6 + d * 0.4); p3Ht = r * 0.6 + rip * 0.25 + d * 0.15; p3Glow = vec3(0.55, 0.7, 1.0) * step(0.996, s) * 0.9;` });
const keRoofM = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), 'ke-shingle', { bump: 0.02, color: `
  vec3 m = mod(p3World, 16.0); float row = floor(m.y * 7.0), b = (m.x + row * 0.13) * 4.0; float seam = max(smoothstep(0.85, 1.0, fract(m.y * 7.0)), smoothstep(0.92, 1.0, fract(b)));
  diffuseColor.rgb = vec3(0.24, 0.2, 0.2) * (0.75 + 0.4 * p3H1(vec2(floor(b), row))) * (1.0 - 0.5 * seam); p3Ht = -seam;` });
const keGlass = () => KE.glassM = KE.glassM || new THREE.MeshStandardMaterial({ color: '#1a2630', roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0.45 });
const keMetal = (c = '#1d2024', r = 0.35) => p3Std(c, r, 0.8);
const keSoftT: Record<string, THREE.Texture> = {};
const keSoft = (rgb: string, core = 1) => keSoftT[rgb + core] = keSoftT[rgb + core] || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 1, 64, 64, 63); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.3, `rgba(${rgb},${core * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const keHalo = (rgb: string, p: Vec3, size: number, core = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: keSoft(rgb, core), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); s.position.set(...p); return s; };
const keShadowAll = (g: THREE.Object3D, cast = true, rec = true) => { g.traverse((c: any) => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = rec; } }); return g; };

// ---- people: jointed figures with big friendly eyes, lids, brows and a mouth that smiles, frowns or opens (shout)
type KePose = { walk?: number; sit?: number; aR?: number[]; aL?: number[]; head?: number[]; lean?: number; t?: number; slump?: number; smile?: number; worry?: number; open?: number; lids?: number; knees?: number; legsR?: number[]; legsL?: number[] };
const kePerson = (o: { top: THREE.Material; pants: THREE.Material; skin?: string; hairC?: string; shoe?: string; slipper?: boolean; woman?: boolean; cap?: string; mask?: boolean; beanie?: string; scarf?: string; collar?: boolean; coat?: boolean; gown?: boolean }) => {
  const skin = p3Std(o.skin || '#e0ab86', 0.55), top = o.top, pants = o.pants, shoe = o.slipper ? keCloth('#8a8f98', 'slipper', true) : p3Std(o.shoe || '#2a1e16', 0.5, 0.05);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  const mkLeg = (x: number) => { const hip = new THREE.Group(); hip.position.set(x, 0.92, 0); const knee = new THREE.Group(); knee.position.y = -0.45;
    hip.add(p3Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.47, 14), pants, { p: [0, -0.22, 0] })); knee.add(p3Mesh(new THREE.CylinderGeometry(0.066, 0.054, 0.45, 14), pants, { p: [0, -0.22, 0] }),
      p3Mesh(o.slipper ? p3Ball(0.07, 14, 10) : p3Box(0.11, 0.08, 0.27), shoe, o.slipper ? { p: [0, -0.45, 0.06], s: [0.85, 0.55, 1.7] } : { p: [0, -0.45, 0.05] })); hip.add(knee); body.add(hip); return { hip, knee }; };
  const mkArm = (x: number) => { const sh = new THREE.Group(); sh.position.set(x, 1.46, 0); const el = new THREE.Group(); el.position.y = -0.3;
    sh.add(p3Mesh(new THREE.CylinderGeometry(0.064, 0.055, 0.33, 12), top, { p: [0, -0.15, 0] })); el.add(p3Mesh(new THREE.CylinderGeometry(0.054, 0.046, 0.28, 12), top, { p: [0, -0.14, 0] }),
      p3Mesh(p3Ball(0.054, 12, 10), skin, { p: [0, -0.31, 0], s: [0.85, 1.2, 0.7] })); const hand = new THREE.Group(); hand.position.y = -0.33; el.add(hand); sh.add(el); body.add(sh); return { sh, el, hand }; };
  const L = mkLeg(-0.1), R = mkLeg(0.1), AL = mkArm(-0.25), AR = mkArm(0.25);
  body.add(p3Mesh(new THREE.CylinderGeometry(0.215, 0.17, 0.62, 22), top, { p: [0, 1.2, 0], s: [1, 1, 0.68] }), p3Mesh(p3Ball(0.215, 20, 10), top, { p: [0, 1.46, 0], s: [1.06, 0.45, 0.72] }));
  if (o.coat) body.add(p3Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.4, 22), top, { p: [0, 0.78, 0], s: [1, 1, 0.75] }));
  if (o.gown) body.add(p3Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.5, 22), top, { p: [0, 0.72, 0], s: [1, 1, 0.75] }));
  if (!o.coat && !o.gown) body.add(p3Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.1, 20), pants, { p: [0, 0.88, 0], s: [1, 1, 0.68] }));
  const neck = new THREE.Group(); neck.position.y = 1.55; body.add(neck);
  const head = new THREE.Group(); head.position.y = 0.17; neck.add(head); neck.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 10), skin, { p: [0, 0.03, 0] }));
  if (o.collar) neck.add(p3Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.12, 18), p3Std('#f2f2ee', 0.6), { p: [0, 0.04, 0] }));
  if (o.scarf) neck.add(p3Mesh(new THREE.TorusGeometry(0.075, 0.035, 10, 20), keCloth(o.scarf, 'scarf'), { p: [0, -0.01, 0], r: [Math.PI / 2, 0, 0] }));
  head.add(p3Mesh(p3Ball(0.122, 26, 20), skin, { s: [0.9, 1.06, 0.96] }));
  const hair = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), 'ke-hair-' + (o.hairC || 'x'), { bump: 0.01, uniforms: { uFrost: KE.frost }, color: `float st = p3N(vec2(p3Pos.x * 160.0, p3Pos.y * 30.0 + p3Pos.z * 160.0)); diffuseColor.rgb = vec3(${keHex(o.hairC || '#5a3a22')}) * (0.75 + 0.4 * st); p3Ht = st; ${keFrostGlsl}` });
  if (!o.cap && !o.beanie) head.add(p3Mesh(new THREE.SphereGeometry(0.128, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, { p: [0, 0.018, -0.012], s: [0.95, 1.05, 1.0] }), p3Mesh(new THREE.SphereGeometry(0.125, 20, 8, -Math.PI * 0.3, Math.PI * 0.6, Math.PI * 0.18, Math.PI * 0.2), hair, { p: [0, 0.01, 0.006], s: [0.95, 1.05, 1.0] }));
  if (o.woman) head.add(p3Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.26, 18, 1, true, Math.PI * 0.3, Math.PI * 1.4), hair, { p: [0, -0.08, -0.01] }));
  if (o.cap) head.add(p3Mesh(new THREE.SphereGeometry(0.132, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), keCloth(o.cap, 'cap'), { p: [0, 0.02, -0.005] }));
  if (o.beanie) head.add(p3Mesh(new THREE.SphereGeometry(0.135, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), keCloth(o.beanie, 'beanie'), { p: [0, 0.03, -0.005] }), p3Mesh(new THREE.TorusGeometry(0.122, 0.022, 8, 24), keCloth(o.beanie, 'beanie'), { p: [0, 0.035, -0.005], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Ball(0.04, 10, 8), keCloth('#f4f0e8', 'pom'), { p: [0, 0.17, 0] }));
  if (o.mask) head.add(p3Mesh(new THREE.SphereGeometry(0.128, 20, 10, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.52, Math.PI * 0.3), keCloth('#9ad0d8', 'mask'), { p: [0, 0.0, 0.004] }));
  // eyes: big whites, dark brown irises with a catch light; lids close from above
  const eye = p3Std('#2a1a10', 0.25), white = p3Std('#f6f3ee', 0.35), shine = keGlow('#ffffff', 1.2); const eyes: THREE.Group[] = [], lids: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.043, 0.022, 0.098); g.add(p3Mesh(p3Ball(0.024, 14, 10), white, { s: [1, 1.1, 0.7] }), p3Mesh(p3Ball(0.014, 12, 8), eye, { p: [0, -0.002, 0.014] }), p3Mesh(p3Ball(0.0045, 6, 4), shine, { p: [0.005, 0.005, 0.026] })); head.add(g); eyes.push(g);
    const lid = p3Mesh(new THREE.SphereGeometry(0.027, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), skin, { p: [sd * 0.043, 0.022, 0.098], s: [1, 1.12, 0.78] }); lid.rotation.order = 'XYZ'; head.add(lid); lids.push(lid); }
  const brows = [-1, 1].map((sd) => p3Mesh(p3Box(0.046, 0.011, 0.012), p3Std(o.hairC || '#5a3a22', 0.8), { p: [sd * 0.044, 0.062, 0.108] })); head.add(...brows);
  head.add(p3Mesh(p3Ball(0.022, 10, 8), skin, { p: [0, -0.012, 0.118], s: [0.9, 1, 1.1] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [-0.11, 0.005, 0], s: [0.5, 1, 0.8] }), p3Mesh(p3Ball(0.026, 8, 6), skin, { p: [0.11, 0.005, 0], s: [0.5, 1, 0.8] }));
  const lip = p3Std('#8a3a30', 0.6), mouth = new THREE.Group(); mouth.position.set(0, -0.06, 0.104); head.add(mouth);
  const arc = p3Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 16, Math.PI), lip, {}); mouth.add(arc); const hole = p3Mesh(p3Ball(0.026, 12, 8), p3Std('#3a0f0c', 0.7), { s: [1, 0.2, 0.4] }); mouth.add(hole);
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = true; });
  return Object.assign(root, { body, head, neck, armR: AR, armL: AL, legL: L, legR: R, brows, mouth, pose(p: KePose = {}) {
    const t = p.t || 0, walk = p.walk || 0, ph = t * 6.2, a = Math.sin(ph) * 0.45 * walk, br = Math.sin(t * 1.7) * 0.012;
    L.hip.rotation.set(a, 0, 0); R.hip.rotation.set(-a, 0, 0); L.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.6)) * 0.7 * walk; R.knee.rotation.x = Math.max(0, Math.sin(ph - 0.6)) * 0.7 * walk;
    body.position.y = walk * 0.03 * Math.abs(Math.sin(ph)); body.rotation.x = (p.lean || 0) + (p.slump || 0) * 0.35; body.scale.set(1, 1 + br, 1 + br * 2);
    const sit = p.sit || 0; if (sit) { L.hip.rotation.x = R.hip.rotation.x = -1.5 * sit; L.knee.rotation.x = R.knee.rotation.x = 1.5 * sit; body.position.y = -0.42 * sit; }
    if (p.knees) { L.hip.rotation.x = -0.35 * p.knees; R.hip.rotation.x = -0.15 * p.knees; L.knee.rotation.x = 0.7 * p.knees; R.knee.rotation.x = 0.4 * p.knees; }
    if (p.legsL) { L.hip.rotation.set(p.legsL[0], 0, p.legsL[1] || 0); L.knee.rotation.x = p.legsL[2] || 0; } if (p.legsR) { R.hip.rotation.set(p.legsR[0], 0, p.legsR[1] || 0); R.knee.rotation.x = p.legsR[2] || 0; }
    const ar = p.aR || [0, 0, 0], al = p.aL || [0, 0, 0];
    AR.sh.rotation.set(-a * 0.8 - ar[0], ar[3] || 0, ar[1] + 0.06); AR.el.rotation.set(-(ar[2] || 0) - walk * 0.25, 0, 0);
    AL.sh.rotation.set(a * 0.8 - al[0], -(al[3] || 0), -al[1] - 0.06); AL.el.rotation.set(-(al[2] || 0) - walk * 0.25, 0, 0);
    const hd = p.head || [0, 0, 0]; neck.rotation.set(hd[0] + (p.slump || 0) * 0.5, hd[1], hd[2] || 0);
    const sm = p.smile || 0, wo = p.worry || 0, op = p.open || 0;
    // the mouth: a smile is the arc upside down (U), worry flips it (∩), open shows the dark hole
    arc.rotation.z = sm >= wo ? Math.PI : 0; const curve = Math.max(sm, wo); arc.scale.set(0.8 + curve * 0.4 - op * 0.3, 0.12 + curve * 0.75, 1); arc.position.y = sm >= wo ? 0.012 * (0.3 + sm) : -0.012 * wo; arc.visible = op < 0.6;
    hole.visible = op > 0.05; hole.scale.set(0.9 + op * 0.2, 0.2 + op * 1.1, 0.4); hole.position.y = -op * 0.008;
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (wo * 0.45 - sm * 0.1); b.position.y = 0.062 + sm * 0.006 + wo * 0.004; });
    // blink every few seconds (lids 1 = closed)
    const blink = Math.max(0, 1 - Math.abs(keFr(t * 0.27 + 0.3) - 0.5) * 40); const lk = p3Clamp(Math.max(p.lids || 0, blink));
    lids.forEach((l) => { l.rotation.x = p3Lerp(-1.35, 0.05, lk); }); eyes.forEach((e) => (e.scale.y = 1 - lk * 0.15));
  } });
};

// ---- Kelsey: a golden retriever made of furry blobs. pose({ run, walk, lie, sit, bark, lick, wag, head:[pitch, yaw, tilt], ears, worry, t })
type KeDog = { run?: number; walk?: number; lie?: number; sit?: number; bark?: number; lick?: number; wag?: number; head?: number[]; worry?: number; happy?: number; t?: number; sniff?: number; lids?: number };
const KE_GOLD = (y: number, under = 0): Vec3 => { const k = p3Clamp(0.55 + y * 0.9 + under); return [p3Lerp(0.93, 0.76, k), p3Lerp(0.68, 0.46, k), p3Lerp(0.34, 0.17, k)]; };
const keFurGeo = (shape: (x: number, y: number, z: number) => Vec3, light = 0) => p3Blob(shape, (x, y) => { const c = KE_GOLD(y, -light); return [c[0] + light * 0.08, c[1] + light * 0.08, c[2] + light * 0.06]; }, 32, 24);
const KE_FUR: P3FurOptions = { ...P3_HAIR, layers: 3, len: 0.016, den: 320, droop: [0, -0.45, -0.35], jitter: 0.3, strand: 0.55, thin: 0.95, shade: [0.8, 1.08], pow: 0.8, rough: 0.7, env: 0.9 };
const keFurMesh = (geo: THREE.BufferGeometry, o: Partial<P3FurOptions> = {}) => p3Fur(geo, { ...KE_FUR, ...o });
const keDog = () => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  // torso: deep chest in front, tucked belly, along +z
  body.add(keFurMesh(keFurGeo((x, y, z) => { const front = p3Clamp(z * 0.5 + 0.5); return [x * (0.17 + 0.04 * front), y * (0.17 + 0.05 * front) - (y < 0 ? (1 - front) * 0.04 * -y : 0), z * 0.42]; })));
  body.children[0].position.set(0, 0.56, 0);
  // chest feathering (lighter)
  const chest = keFurMesh(keFurGeo((x, y, z) => [x * 0.15, y * 0.2, z * 0.13], 0.5), { len: 0.04 }); chest.position.set(0, 0.5, 0.33); body.add(chest);
  // neck + head pivot
  const neck = new THREE.Group(); neck.position.set(0, 0.66, 0.34); body.add(neck);
  const nk = keFurMesh(keFurGeo((x, y, z) => [x * 0.12, y * 0.17, z * 0.12])); nk.position.set(0, 0.08, 0.04); nk.rotation.x = 0.55; neck.add(nk);
  const head = new THREE.Group(); head.position.set(0, 0.2, 0.1); neck.add(head);
  head.add(keFurMesh(keFurGeo((x, y, z) => [x * 0.125, y * 0.112, z * 0.13]), { len: 0.014 }));
  // muzzle: lighter, with a black nose and a jaw that opens
  const muz = keFurMesh(keFurGeo((x, y, z) => [x * 0.062, y * 0.055, z * 0.13], 0.35), { len: 0.008, layers: 2 }); muz.position.set(0, -0.035, 0.15); head.add(muz);
  head.add(p3Mesh(p3Ball(0.021, 14, 10), p3Std('#1a1412', 0.25, 0.1), { p: [0, -0.012, 0.272], s: [1.2, 0.85, 0.85] }));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.07, 0.09); head.add(jaw);
  const jw = keFurMesh(keFurGeo((x, y, z) => [x * 0.05, y * 0.022, z * 0.1], 0.4), { len: 0.006, layers: 2 }); jw.position.set(0, -0.004, 0.09); jaw.add(jw);
  jaw.add(p3Mesh(p3Ball(0.045, 12, 8), p3Std('#5a1c1c', 0.6), { p: [0, 0.012, 0.08], s: [0.9, 0.3, 1.4] }));
  const tongue = p3Mesh(p3Ball(0.035, 12, 8), p3Std('#e0707a', 0.45), { p: [0, 0.01, 0.1], s: [0.9, 0.22, 1.6] }); jaw.add(tongue);
  // eyes: big, dark, glossy, with catch lights, and soft brows (worried / happy)
  const eyeM = p3Std('#1e120a', 0.12, 0.2), shine = keGlow('#ffffff', 1.4), eyes: THREE.Group[] = [], lids: THREE.Mesh[] = [];
  for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(sd * 0.058, 0.035, 0.1); g.rotation.y = sd * 0.3;
    g.add(p3Mesh(p3Ball(0.026, 16, 12), eyeM, { s: [1, 1, 0.6] }), p3Mesh(p3Ball(0.008, 6, 4), shine, { p: [0.008, 0.01, 0.017] }), p3Mesh(p3Ball(0.004, 6, 4), shine, { p: [-0.008, -0.008, 0.017] })); head.add(g); eyes.push(g);
    const lid = p3Mesh(new THREE.SphereGeometry(0.033, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), p3Std('#d6a058', 0.8), { p: [sd * 0.058, 0.035, 0.1], s: [0.9, 0.9, 0.6] }); lid.rotation.order = 'YXZ'; lid.rotation.y = sd * 0.3; head.add(lid); lids.push(lid); }
  const brows = [-1, 1].map((sd) => { const b = p3Mesh(p3Ball(0.022, 10, 6), p3Std('#b98236', 0.85), { p: [sd * 0.058, 0.08, 0.1], s: [1.3, 0.45, 0.6] }); head.add(b); return b; });
  // floppy ears hinged at the top of the head
  const ears = [-1, 1].map((sd) => { const e = new THREE.Group(); e.position.set(sd * 0.105, 0.05, -0.02); const m = keFurMesh(keFurGeo((x, y, z) => [x * 0.028, y * 0.11, z * 0.075], -0.15), { len: 0.02, layers: 3 }); m.position.set(sd * 0.02, -0.1, 0.01); e.add(m); head.add(e); return e; });
  // legs: shoulder/hip -> elbow/knee -> paw
  const mkLeg = (x: number, z: number, back: boolean) => { const top = new THREE.Group(); top.position.set(x, 0.52, z); const low = new THREE.Group(); low.position.y = -0.24;
    const up = keFurMesh(keFurGeo((a, b, c) => [a * (back ? 0.075 : 0.06), b * 0.15, c * (back ? 0.1 : 0.065)]), { layers: 3 }); up.position.y = -0.1; top.add(up);
    const lo = keFurMesh(keFurGeo((a, b, c) => [a * 0.05, b * 0.14, c * 0.055]), { layers: 2, len: 0.012 }); lo.position.y = -0.11; low.add(lo);
    low.add(keFurMesh(keFurGeo((a, b, c) => [a * 0.055, b * 0.035, c * 0.075], 0.3), { layers: 2, len: 0.01 })); (low.children[low.children.length - 1] as THREE.Object3D).position.set(0, -0.245, 0.025); top.add(low); body.add(top); return { top, low, back }; };
  const legs = [mkLeg(-0.1, 0.27, false), mkLeg(0.1, 0.27, false), mkLeg(-0.1, -0.28, true), mkLeg(0.1, -0.28, true)];
  // a feathery tail in three links
  const tail: THREE.Group[] = []; let par: THREE.Object3D = body; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0 : 0.64, i ? -0.13 : -0.4); const m = keFurMesh(keFurGeo((a, b, c) => [a * (0.045 - i * 0.008), b * (0.05 - i * 0.008), c * 0.09], 0.2), { len: 0.04, layers: 3, droop: [0, -0.8, 0] }); m.position.z = -0.065; g.add(m); par.add(g); tail.push(g); par = g; }
  // a red collar
  neck.add(p3Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 24), p3Std('#c0392b', 0.5), { p: [0, 0.06, 0.03], r: [Math.PI / 2 + 0.55, 0, 0] }), p3Mesh(p3Ball(0.02, 8, 6), p3Std('#e8c04a', 0.3, 0.9), { p: [0, -0.04, 0.12] }));
  root.traverse((c: any) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
  return Object.assign(root, { body, neck, head, jaw, tongue, ears, legs, tail, pose(p: KeDog = {}) {
    const t = p.t || 0, run = p.run || 0, walk = p.walk || 0, lie = p.lie || 0, sit = p.sit || 0, bark = p.bark || 0, lick = p.lick || 0, wag = p.wag ?? 0.4;
    const ph = t * (run ? 12 : 7) * Math.PI / 2, mv = Math.max(run, walk * 0.6), br = Math.sin(t * 2.2) * 0.01;
    // legs: a rotary gallop (front pair then back pair) or a walk; lying folds them; sitting folds the back pair
    legs.forEach((l, i) => { const off = run ? [0, 0.18, 0.55, 0.72][i] : [0, 0.5, 0.75, 0.25][i], s = Math.sin(ph + off * Math.PI * 2), amp = run ? 0.75 : 0.4 * walk;
      let a = s * amp, k = Math.max(0, -Math.cos(ph + off * Math.PI * 2)) * (run ? 0.9 : 0.6) * mv * (l.back ? -1 : 1);
      if (lie) { a = p3Lerp(a, l.back ? 0.9 : -1.35, lie); k = p3Lerp(k, l.back ? -2.3 : 0.25, lie); }
      if (sit && l.back) { a = p3Lerp(a, -1.2, sit); k = p3Lerp(k, 2.2, sit) * -1 * -1; k = p3Lerp(0, -2.1, sit); }
      l.top.rotation.x = a; l.low.rotation.x = k; });
    body.position.y = -lie * 0.36 - sit * 0.08 + (run ? Math.abs(Math.sin(ph)) * 0.06 : 0) + br; body.rotation.x = -sit * 0.55 + (run ? Math.sin(ph * 1) * 0.08 : 0) - lie * 0.02; body.position.z = sit * -0.05;
    body.scale.set(1 + br, 1 + br * 1.5, 1);
    // head: bark = short upward jerks with the jaw open; lick = head down with the tongue out; sniff = nose down, small nods
    const hd = p.head || [0, 0, 0], bj = bark * (0.5 + 0.5 * Math.max(0, Math.sin(t * 13)));
    neck.rotation.set(-0.15 + hd[0] - bj * 0.25 + lick * 0.65 + (p.sniff || 0) * (0.8 + Math.sin(t * 9) * 0.08) + sit * 0.45 + (run ? 0.25 : 0), hd[1], hd[2] || 0);
    head.rotation.set(lick * Math.sin(t * 10) * 0.12 - sit * 0.2, 0, (hd[2] || 0) * 0.5);
    jaw.rotation.x = p3Clamp(bj * 0.65 + lick * 0.35 + (p.happy || 0) * 0.28 + (run ? 0.3 : 0), 0, 0.75);
    tongue.position.z = 0.1 + lick * (0.06 + Math.sin(t * 10) * 0.02) + (p.happy || 0) * 0.02; tongue.rotation.x = lick * 0.5 + (p.happy || 0) * 0.25;
    ears.forEach((e, i) => { const sd = i ? 1 : -1; e.rotation.set((run ? -0.35 - Math.sin(ph) * 0.2 : 0) - bj * 0.1, 0, sd * (0.08 + (p.worry || 0) * 0.06 + (run ? Math.abs(Math.sin(ph)) * 0.15 : 0))); });
    brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * ((p.worry || 0) * 0.5 - (p.happy || 0) * 0.15); b.position.y = 0.08 + (p.worry || 0) * 0.008; });
    const blink = Math.max(0, 1 - Math.abs(keFr(t * 0.31 + 0.1) - 0.5) * 40), lk = p3Clamp(Math.max(p.lids || 0, blink)); lids.forEach((l) => (l.rotation.x = p3Lerp(-1.4, 0.1, lk)));
    // tail: wagging side to side (faster when happy), streaming back when running, down when lying
    const w = Math.sin(t * (6 + (p.happy || 0) * 10)) * (wag + (p.happy || 0) * 0.5); tail.forEach((g, i) => { g.rotation.set(i ? 0.25 : (run ? -0.1 : 0.7 - lie * 0.9 - sit * 0.8), w * (i + 1) * 0.35, 0); });
  } });
};

// ---- the American house (front facing +z, footprint x -5..5, z -4..4): siding, a gabled shingle roof with snow, a porch with steps, a wooden door, warm windows, a stone chimney
KE.porchY = 0.75;
const keHouse = () => { const g = new THREE.Group(), add = (m: THREE.Object3D) => { keShadowAll(m); g.add(m); return m; };
  const siding = keSiding('house', '0.62, 0.71, 0.78'), trim = p3Std('#f4f1ea', 0.5), snow = keSnowM();
  add(p3Mesh(p3Box(10.4, 0.7, 8.4), keStone('found', '0.5, 0.48, 0.46'), { p: [0, 0.35, 0] }));
  add(p3Mesh(p3Box(10, 3.2, 8), siding, { p: [0, 2.3, 0] })); add(p3Mesh(p3Box(10.1, 0.14, 8.1), trim, { p: [0, 3.9, 0] }));
  // gable ends + roof (two sloped slabs) with a thick snow layer on each
  const gable = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(0, 2.6)]); for (const z of [-4, 3.86]) add(p3Mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.14, bevelEnabled: false }), siding, { p: [0, 3.9, z] }));
  const ang = Math.atan2(2.6, 5), len = Math.hypot(5, 2.6) + 0.5; for (const sd of [-1, 1]) { const r = p3Group(p3Mesh(p3Box(len, 0.16, 8.8), keRoofM(), {}), p3Mesh(new THREE.BoxGeometry(len - 0.1, 0.22, 8.7, 8, 1, 4), snow, { p: [0, 0.18, 0] }));
    r.position.set(sd * 2.5, 5.25, 0); r.rotation.z = -sd * ang; add(r); }
  // chimney (right) with a snow cap
  add(p3Mesh(p3Box(0.9, 3.6, 0.9), keStone('chim', '0.55, 0.42, 0.36'), { p: [3.4, 5.4, -1.2] })); add(p3Mesh(p3Box(1.05, 0.2, 1.05), snow, { p: [3.4, 7.25, -1.2] }));
  // windows: warm glow behind glass, white frames and muntins, shutters
  KE.winGlow = keGlow('#ffc77a', 1.6); KE.wins = [];
  const win = (x: number, y: number, z: number, w = 1.2, h = 1.5) => { add(p3Mesh(p3Box(w + 0.2, h + 0.2, 0.12), trim, { p: [x, y, z] })); const gl = p3Mesh(new THREE.PlaneGeometry(w, h), KE.winGlow, { p: [x, y, z + 0.07] }); g.add(gl); KE.wins.push(gl);
    g.add(p3Mesh(p3Box(0.05, h, 0.04), trim, { p: [x, y, z + 0.09] }), p3Mesh(p3Box(w, 0.05, 0.04), trim, { p: [x, y, z + 0.09] })); for (const sd of [-1, 1]) add(p3Mesh(p3Box(0.4, h + 0.1, 0.06), p3Std('#2c3e50', 0.6), { p: [x + sd * (w / 2 + 0.35), y, z + 0.02] }));
    add(p3Mesh(p3Box(w + 0.4, 0.08, 0.3), snow, { p: [x, y - h / 2 - 0.12, z + 0.12] })); };
  win(-2.9, 2.3, 4.0); win(2.9, 2.3, 4.0); win(-2.2, 5.0, 4.0, 1.0, 1.0);
  // the door (hinged on its left edge) with a half-moon light
  add(p3Mesh(p3Box(1.3, 2.4, 0.1), trim, { p: [0, KE.porchY + 1.15, 4.0] }));
  KE.doorGlow = p3Mesh(new THREE.PlaneGeometry(1.0, 2.1), keGlow('#ffcf8a', 1.4), { p: [0, KE.porchY + 1.05, 4.02] }); g.add(KE.doorGlow);
  KE.door = new THREE.Group(); KE.door.position.set(-0.5, KE.porchY, 4.08); g.add(KE.door); const dw = keWood('door', '0.5, 0.28, 0.16', 0.12, 0.5);
  KE.door.add(p3Mesh(p3Box(1.0, 2.1, 0.07), dw, { p: [0.5, 1.05, 0] })); for (const [y, h] of [[0.5, 0.6], [1.45, 0.75]]) for (const x of [0.28, 0.72]) KE.door.add(p3Mesh(p3Box(0.3, h, 0.03), dw, { p: [x, y, 0.045] }));
  KE.door.add(p3Mesh(p3Ball(0.035, 10, 8), p3Std('#d4b25a', 0.25, 1), { p: [0.86, 1.0, 0.07] })); keShadowAll(KE.door);
  // porch: deck, 4 steps down to z 7.2, posts, a small roof with snow, a lantern
  add(p3Mesh(p3Box(5.2, 0.12, 2.2), keWood('deck', '0.55, 0.42, 0.3', 0.14), { p: [0, KE.porchY - 0.06, 5.1] })); add(p3Mesh(p3Box(5.2, 0.69, 2.2), trim, { p: [0, (KE.porchY - 0.12) / 2, 5.1] }));
  KE.steps = []; for (let i = 0; i < 4; i++) { const y = KE.porchY - (i + 1) * 0.1875, z = 6.35 + i * 0.3; const s = p3Group(p3Mesh(p3Box(1.8, 0.06, 0.32), keWood('step', '0.5, 0.4, 0.3', 0.14), { p: [0, y + 0.0, z] }), p3Mesh(p3Box(1.8, y, 0.3), trim, { p: [0, y / 2 - 0.03, z] }));
    add(s); const ice = p3Mesh(p3Box(1.6, 0.012, 0.28), new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.6 }), { p: [0.1, y + 0.036, z] }); g.add(ice); }
  for (const x of [-2.5, 2.5]) add(p3Mesh(p3Box(0.16, 2.5, 0.16), trim, { p: [x, KE.porchY + 1.25, 6.1] })); for (const x of [-1.05, 1.05]) add(p3Mesh(p3Box(0.08, 0.9, 0.08), trim, { p: [x, KE.porchY - 0.1, 7.3] }));
  const pr = p3Group(p3Mesh(p3Box(5.6, 0.12, 2.6), keRoofM(), {}), p3Mesh(new THREE.BoxGeometry(5.5, 0.2, 2.5), snow, { p: [0, 0.16, 0] })); pr.position.set(0, KE.porchY + 2.6, 5.1); pr.rotation.x = 0.18; add(pr);
  for (let i = 0; i < 7; i++) add(p3Mesh(p3Box(0.06, 0.6, 0.06), trim, { p: [-2.5 + i * 0.3, KE.porchY + 0.3, 6.15] })); for (let i = 0; i < 7; i++) add(p3Mesh(p3Box(0.06, 0.6, 0.06), trim, { p: [0.7 + i * 0.3, KE.porchY + 0.3, 6.15] }));
  add(p3Mesh(p3Box(1.85, 0.06, 0.1), trim, { p: [-1.6, KE.porchY + 0.6, 6.15] })); add(p3Mesh(p3Box(1.85, 0.06, 0.1), trim, { p: [1.6, KE.porchY + 0.6, 6.15] }));
  KE.lantern = p3Group(p3Mesh(p3Box(0.18, 0.26, 0.18), keMetal('#1d1d1d'), {}), p3Mesh(p3Box(0.13, 0.18, 0.19), keGlow('#ffd08a', 3), {})); KE.lantern.position.set(0.95, KE.porchY + 1.7, 4.2); g.add(KE.lantern);
  // icicles along the porch roof and the eaves
  const ice = new THREE.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.8, emissive: '#6a8ab0', emissiveIntensity: 0.2 });
  for (let i = 0; i < 22; i++) g.add(p3Mesh(p3Cone(0.025, 0.12 + keFr(i * 0.618) * 0.25, 6), ice, { p: [-2.7 + i * 0.26, KE.porchY + 2.2 - 0.07 - keFr(i * 0.618) * 0.12, 6.4], r: [Math.PI, 0, 0] }));
  for (let i = 0; i < 30; i++) g.add(p3Mesh(p3Cone(0.03, 0.15 + keFr(i * 0.754) * 0.35, 6), ice, { p: [-5 + i * 0.34, 3.82 - keFr(i * 0.754) * 0.17, 4.12], r: [Math.PI, 0, 0] }));
  return g; };
// a snowy pine: dark green tiers with snow on top of each
const kePine = (s = 1, seed = 1) => { const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.2, 8), p3Std('#3a2a20', 0.9), { p: [0, 0.6, 0] })), green = p3Std('#1e3d2c', 0.85), snow = keSnowM();
  for (let i = 0; i < 4; i++) { const r = 1.5 - i * 0.32, y = 1.1 + i * 0.85, h = 1.6 - i * 0.2, rot = keFr(seed * 0.37 + i * 0.29) * 6;
    g.add(p3Mesh(new THREE.ConeGeometry(r, h, 9), green, { p: [0, y + h / 2, 0], r: [0, rot, 0] }), p3Mesh(new THREE.ConeGeometry(r * 0.82, h * 0.55, 9), snow, { p: [0, y + h * 0.62, 0], r: [0, rot + 0.3, 0] })); }
  g.scale.setScalar(s); return keShadowAll(g); };
// a bare tree with frosted branches
const keBare = (s = 1, seed = 1) => { const bark = p3Std('#4a3c34', 0.9), frost = p3Std('#e6eef8', 0.6); const g = p3Group(p3Rod([0, 0, 0], [0, 3.2, 0], 0.14, bark));
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + seed, y = 1.4 + i * 0.3, L = 1.4 - i * 0.12, e: Vec3 = [Math.cos(a) * L, y + L * 0.7, Math.sin(a) * L]; g.add(p3Rod([0, y, 0], e, 0.045, bark), p3Rod([0, y + 0.03, 0], [e[0], e[1] + 0.03, e[2]], 0.03, frost));
    for (let j = 0; j < 2; j++) { const b = j ? 1 : -1, f: Vec3 = [e[0] + Math.cos(a + b) * 0.5, e[1] + 0.4, e[2] + Math.sin(a + b) * 0.5]; g.add(p3Rod(e, f, 0.02, bark)); } }
  g.scale.setScalar(s); return keShadowAll(g, true, false); };

// ---- the set
const KE_IN: Vec3 = [60, 0, 0], KE_HS: Vec3 = [120, 0, 0], KE_OR: Vec3 = [160, 0, 0], KE_RM: Vec3 = [200, 0, 0];
const keIn = (x: number, y: number, z: number): Vec3 => [KE_IN[0] + x, y, z];
const keHs = (x: number, y: number, z: number): Vec3 => [KE_HS[0] + x, y, z];
const keOr = (x: number, y: number, z: number): Vec3 => [KE_OR[0] + x, y, z];
const keRm = (x: number, y: number, z: number): Vec3 => [KE_RM[0] + x, y, z];
// where Bob lies: his feet at KE_BOB, his head towards the house (he slipped and fell backwards), face up
const KE_BOB: Vec3 = [0.35, 0, 9.75];
const keInit = (w: World) => {
  if (KE.st) return KE.st;
  const st = KE.st = p3Stage(w, { finish: { sat: 1.14, curve: 0.42, vignette: 0.75, grain: 0.014 }, far: 1500 }), scene = st.scene;
  scene.background = null; scene.environmentIntensity = 0.4; scene.fog = new THREE.FogExp2('#1a2438', 0.02); w.renderer.toneMappingExposure = 1.0;
  // depth of field (faked on screen): the image blurs away from a focus point; the finish then grades it
  const gm = st.grade!.material as THREE.ShaderMaterial; Object.assign(st.grade!.uniforms, { uFoc: { value: new THREE.Vector2(0.5, 0.5) }, uFR: { value: 0.3 }, uBlur: { value: 0 }, uAsp: { value: 1920 / 1080 } });
  gm.fragmentShader = gm.fragmentShader.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uFoc; uniform float uFR, uBlur, uAsp;')
    .replace('vec3 c = texture2D(tDiffuse, vUv).rgb;', `vec2 dd = vUv - uFoc; dd.y *= uAsp; float bk = smoothstep(uFR, uFR + 0.35, length(dd)) * uBlur; vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (bk > 0.02) { vec3 acc = c; float n = 1.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt(float(i) + 0.5) / 3.6; vec2 o = vec2(cos(a), sin(a) / uAsp) * r * bk * 0.012; acc += texture2D(tDiffuse, vUv + o).rgb; n += 1.0; } c = acc / n; }`);
  gm.needsUpdate = true;
  KE.hemi = new THREE.HemisphereLight('#6a80b0', '#2a3040', 0.6); scene.add(KE.hemi);
  const sun = KE.sun = new THREE.DirectionalLight('#9ab8ff', 1.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 160 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  KE.key = new THREE.SpotLight('#fff2dc', 0, 30, 0.55, 0.5, 1.3); KE.key.castShadow = false; KE.key.shadow.mapSize.set(1024, 1024); KE.key.shadow.bias = -0.0004; scene.add(KE.key, KE.key.target);
  KE.skyU = { uTop: { value: new THREE.Color('#0a1430') }, uHor: { value: new THREE.Color('#2a3a60') }, uStars: { value: 1 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({ uniforms: KE.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform float uStars; varying vec3 vP; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ float k = clamp(vP.y * 2.2, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(k, 0.6)); vec2 q = vec2(atan(vP.x, vP.z) * 180.0, vP.y * 300.0); float s = h(floor(q)); c += vec3(0.8, 0.85, 1.0) * step(0.9975, s) * uStars * smoothstep(0.05, 0.3, vP.y); gl_FragColor = vec4(c, 1.0); }` }));
  dome.renderOrder = -10; scene.add(dome);
  KE.moon = keHalo('220,230,255', [-200, 260, -600], 90, 1.0); KE.moonDisc = p3Mesh(new THREE.CircleGeometry(16, 32), new THREE.MeshBasicMaterial({ color: '#f0f4ff', toneMapped: false, fog: false }), {}); scene.add(KE.moon, KE.moonDisc);
  KE.sunDisc = keHalo('255,190,120', [300, 40, -700], 260, 0.9); scene.add(KE.sunDisc);
  // ===== YARD: snow ground (gentle drifts), the house, pines, bare trees, the woodpile, a fence and the road, the neighbours far away
  const gg = new THREE.PlaneGeometry(300, 300, 150, 150); const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i), d = Math.hypot(x, y + 4); gp.setZ(i, d < 9 ? 0 : (p3Fbm3(x * 0.08, y * 0.08, 1) - 0.4) * 1.2 * p3Clamp((d - 9) / 10)); } gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, keSnowM()); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  KE.house = keHouse(); scene.add(KE.house);
  // soft drifts against the house and the snow dent where Bob lies
  for (const [x, z, sx, sz] of [[-4, 4.6, 2.2, 0.9], [3.8, 4.6, 2, 0.9], [-5.6, 1, 1, 3], [5.6, -1, 1, 3]]) { const d = p3Mesh(p3Ball(1, 20, 10), keSnowM(), { p: [x, -0.1, z], s: [sx, 0.55, sz] }); d.receiveShadow = true; scene.add(d); }
  for (const [x, z, s, k] of [[-9, 2, 1.2, 1], [8.5, -2, 1.0, 2], [-12, -8, 1.5, 3], [12.5, 6, 1.1, 4], [-8, 14, 0.9, 5], [16, -10, 1.6, 6], [-18, 6, 1.3, 7], [7, -12, 1.4, 8], [-4, -14, 1.2, 9]]) { const p = kePine(s, k); p.position.set(x, 0, z); scene.add(p); }
  for (const [x, z, s, k] of [[-6.5, 11, 1.1, 1], [9, 13, 1.0, 2], [24, 26, 1.2, 3]]) { const b = keBare(s, k); b.position.set(x, 0, z); scene.add(b); }
  for (let i = 0; i < 26; i++) { const a = i * 0.754877 * 6.28, r = 38 + keFr(i * 0.37) * 30; const p = kePine(1.6 + keFr(i * 0.61), i); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 10); if (Math.abs(p.position.z - 24) > 4) scene.add(p); }
  // woodpile under a small roof by the porch (the log Bob went for)
  const wp = new THREE.Group(); const logM = keWood('log', '0.45, 0.32, 0.22', 0.08, 0.9), endM = p3Std('#c9a06a', 0.8);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const l = p3Group(p3Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 10), logM, {}), p3Mesh(new THREE.CircleGeometry(0.105, 10), endM, { p: [0, 0.451, 0], r: [-Math.PI / 2, 0, 0] })); l.rotation.x = Math.PI / 2; l.position.set(-0.6 + i * 0.23 + r * 0.115, 0.11 + r * 0.2, 0); wp.add(l); }
  wp.add(p3Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.2), keSnowM(), { p: [0, 0.92, 0] })); wp.position.set(-4.3, 0, 6.2); keShadowAll(wp); scene.add(wp);
  KE.log = p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 10), logM, {})); KE.log.rotation.z = Math.PI / 2; keShadowAll(KE.log); scene.add(KE.log);
  // fence along the road, the road, a mailbox
  for (let i = 0; i < 40; i++) { const x = -40 + i * 2; if (Math.abs(x - 1.5) < 2.5) continue; scene.add(keShadowAll(p3Group(p3Mesh(p3Box(0.12, 1.1, 0.12), p3Std('#5a4a3e', 0.9), { p: [x, 0.55, 21] }), p3Mesh(p3Box(0.16, 0.06, 0.16), keSnowM(), { p: [x, 1.13, 21] })))); }
  scene.add(keShadowAll(p3Group(p3Mesh(p3Box(80, 0.08, 0.06), p3Std('#5a4a3e', 0.9), { p: [0, 0.9, 21] }))));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(300, 5), p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.8 }), 'ke-road', { bump: 0.03, color: `vec2 p = mod(p3World.xz, 64.0); float tr = smoothstep(0.25, 0.0, abs(abs(p3World.z - 24.0) - 0.9)); float n = p3F(p * 1.5); diffuseColor.rgb = mix(vec3(0.85, 0.89, 0.95), vec3(0.55, 0.58, 0.62), tr * (0.6 + 0.4 * n)); p3Ht = n - tr;` }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 24); road.receiveShadow = true; scene.add(road);
  scene.add(keShadowAll(p3Group(p3Mesh(p3Box(0.1, 1.1, 0.1), p3Std('#3a3a3a', 0.6), { p: [3.2, 0.55, 21.7] }), p3Mesh(p3Box(0.25, 0.25, 0.45), p3Std('#2a3a52', 0.4, 0.5), { p: [3.2, 1.2, 21.7] }), p3Mesh(p3Box(0.28, 0.06, 0.48), keSnowM(), { p: [3.2, 1.35, 21.7] }))));
  // the neighbours: a house with lit windows far away to the left (x -70) and another one along the road
  for (const [x, z, ry] of [[-70, 18, 0.6], [55, 38, -0.4]]) { const nb = p3Group(p3Mesh(p3Box(8, 3.4, 7), keSiding('nb', '0.75, 0.62, 0.52'), { p: [0, 1.7, 0] }), p3Mesh(new THREE.ConeGeometry(6.2, 3, 4), keSnowM(), { p: [0, 4.9, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.85] }),
    ...[-2.2, 0, 2.2].map((wx) => p3Mesh(new THREE.PlaneGeometry(0.9, 1.1), KE.winGlow, { p: [wx, 1.9, 3.52] }))); nb.position.set(x, 0, z); nb.rotation.y = ry; keShadowAll(nb); scene.add(nb); scene.add(keHalo('255,200,130', [x + 1, 2, z + 4], 6, 0.35)); }
  // lights of the yard: porch lantern, window spill
  KE.porchL = new THREE.PointLight('#ffc98a', 9, 14, 1.4); KE.porchL.position.set(0.9, KE.porchY + 1.6, 4.8); scene.add(KE.porchL);
  KE.winL = new THREE.PointLight('#ffb870', 5, 10, 1.5); KE.winL.position.set(0, 2.2, 6); scene.add(KE.winL);
  KE.porchHalo = keHalo('255,200,140', [0.95, KE.porchY + 1.7, 4.35], 1.6, 0.7); scene.add(KE.porchHalo);
  // chimney smoke: soft puffs rising and drifting
  KE.smoke = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: keSoft('200,205,215', 0.5), transparent: true, depthWrite: false, opacity: 0.5 })); scene.add(s); return s; });
  // ===== LIVING ROOM (x 60): wood floor, warm wallpaper, stone fireplace with a living fire, sofa facing the TV, Kelsey's bed, a Christmas tree, window to the snow, front door on the right
  const I = KE_IN; const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), keWood('floor', '0.55, 0.36, 0.22', 0.18, 0.4)); fl.rotation.x = -Math.PI / 2; fl.position.set(I[0], 0.01, 0.5); fl.receiveShadow = true; scene.add(fl);
  const wall = p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9 }), 'ke-paper', { color: `vec3 m = mod(p3World, 16.0); float s = smoothstep(0.42, 0.5, abs(fract((m.x + m.z) * 3.0) - 0.5)); diffuseColor.rgb = mix(vec3(0.78, 0.62, 0.44), vec3(0.7, 0.52, 0.36), s) * (0.95 + 0.06 * p3N(m.xy * 40.0));` });
  scene.add(keShadowAll(p3Group(p3Mesh(p3Box(10, 3.2, 0.2), wall, { p: [I[0], 1.6, -3.5] }), p3Mesh(p3Box(0.2, 3.2, 9), wall, { p: [I[0] - 5, 1.6, 0.5] }), p3Mesh(p3Box(0.2, 3.2, 9), wall, { p: [I[0] + 5, 1.6, 0.5] }), p3Mesh(p3Box(10, 0.2, 9), p3Std('#efe6d8', 0.9), { p: [I[0], 3.25, 0.5] })), false, true));
  scene.add(p3Mesh(p3Box(10, 0.18, 0.06), p3Std('#f4f1ea', 0.5), { p: [I[0], 0.09, -3.38] }));
  // fireplace (back wall, x +1.6)
  const fp = new THREE.Group(); const stone = keStone('fp', '0.62, 0.55, 0.48'); fp.add(p3Mesh(p3Box(2.2, 1.4, 0.6), stone, { p: [0, 0.7, 0] }), p3Mesh(p3Box(2.6, 0.14, 0.75), keWood('mantel', '0.38, 0.24, 0.14', 0.3), { p: [0, 1.47, 0.05] }), p3Mesh(p3Box(1.3, 1.7, 0.4), stone, { p: [0, 2.4, -0.1] }));
  fp.add(p3Mesh(p3Box(1.1, 0.8, 0.1), p3Std('#120a06', 0.9), { p: [0, 0.6, 0.26] }), p3Mesh(p3Box(2.4, 0.08, 0.9), stone, { p: [0, 0.04, 0.4] }));
  for (let i = 0; i < 3; i++) fp.add(p3Group(p3Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 8), logM, { p: [0, 0, 0], r: [0, 0, Math.PI / 2] })).translateX(0).translateY(0.3 + (i === 2 ? 0.1 : 0)).translateZ(0.38 + (i === 1 ? -0.1 : 0)));
  KE.flames = Array.from({ length: 7 }, (_, i) => { const f = p3Mesh(new THREE.ConeGeometry(0.1, 0.4, 8), keGlow(i % 2 ? '#ffb030' : '#ff6a1a', 3), { p: [-0.3 + i * 0.1, 0.5, 0.35] }); fp.add(f); return f; });
  fp.add(keHalo('255,150,60', [0, 0.55, 0.45], 1.4, 0.8)); KE.stock = [p3Mesh(p3Box(0.2, 0.3, 0.06), keCloth('#b02a2a', 'stock'), { p: [-0.6, 1.25, 0.36] }), p3Mesh(p3Box(0.2, 0.3, 0.06), keCloth('#2a6a3a', 'stock2'), { p: [0.6, 1.25, 0.36] })]; fp.add(...KE.stock);
  fp.add(p3Mesh(p3Box(0.7, 0.5, 0.04), new THREE.MeshStandardMaterial({ map: keTex(140, 100, (c) => { const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#6a8ab0'); g.addColorStop(1, '#e8eef4'); c.fillStyle = g; c.fillRect(0, 0, 140, 100); c.fillStyle = '#2a4a3a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(10 + i * 28, 90); c.lineTo(24 + i * 28, 40 + (i % 2) * 10); c.lineTo(38 + i * 28, 90); c.fill(); } c.strokeStyle = '#3a2a1a'; c.lineWidth = 10; c.strokeRect(0, 0, 140, 100); }), roughness: 0.6 }), { p: [0, 2.3, 0.12] }));
  fp.position.set(I[0] + 1.6, 0, -3.15); keShadowAll(fp); scene.add(fp);
  KE.fire = new THREE.PointLight('#ff9a40', 18, 9, 1.5); KE.fire.position.set(I[0] + 1.6, 0.8, -2.3);  scene.add(KE.fire);
  // the sofa (facing the TV on the left wall), a rug, Kelsey's round bed by the fire, a floor lamp, the TV
  const sofa = keCloth('#7a4a3a', 'sofa'); const sf = p3Group(p3Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.95), sofa, { p: [0, 0.3, 0] }), p3Mesh(p3Box(2.4, 0.6, 0.24), sofa, { p: [0, 0.75, 0.38] }), p3Mesh(p3Box(0.24, 0.62, 0.95), sofa, { p: [-1.2, 0.45, 0] }), p3Mesh(p3Box(0.24, 0.62, 0.95), sofa, { p: [1.2, 0.45, 0] }),
    p3Mesh(p3Box(0.5, 0.4, 0.14), keCloth('#e8c87a', 'pillow'), { p: [-0.8, 0.68, 0.22], r: [0.2, 0.2, 0.1] }), p3Mesh(p3Box(1.2, 0.04, 0.9), keCloth('#3a5a7a', 'throw'), { p: [0.6, 0.53, 0.02] }));
  sf.position.set(I[0] + 0.2, 0, 1.4); sf.rotation.y = Math.PI / 2 + 0.25; KE.sofa = sf; keShadowAll(sf); scene.add(sf);
  scene.add(keShadowAll(p3Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.012, 40), keCloth('#8a3a2a', 'rug'), { p: [I[0] - 0.5, 0.016, 0.4], s: [1.2, 1, 0.9] }), false, true));
  KE.bed = keShadowAll(p3Group(p3Mesh(new THREE.TorusGeometry(0.42, 0.14, 10, 24), keCloth('#5a6a8a', 'bed'), { p: [0, 0.12, 0], r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), keCloth('#c8c0b0', 'bedin'), { p: [0, 0.06, 0] })));
  KE.bed.position.set(I[0] + 1.2, 0, -1.6); scene.add(KE.bed);
  KE.tv = p3Group(p3Mesh(p3Box(1.5, 0.5, 0.45), keWood('tvstand', '0.32, 0.2, 0.12', 0.3), { p: [0, 0.25, 0] }), p3Mesh(p3Box(1.3, 0.76, 0.06), p3Std('#111', 0.3, 0.4), { p: [0, 0.95, -0.05] }));
  KE.tvScreen = p3Mesh(new THREE.PlaneGeometry(1.2, 0.68), new THREE.MeshBasicMaterial({ color: '#7aa0d0', toneMapped: false }), { p: [0, 0.95, -0.015] }); KE.tv.add(KE.tvScreen);
  KE.tv.position.set(I[0] - 4.6, 0, 1.3); KE.tv.rotation.y = Math.PI / 2; keShadowAll(KE.tv); scene.add(KE.tv); KE.tvL = new THREE.PointLight('#8ab4ff', 3, 6, 1.6); KE.tvL.position.set(I[0] - 4.0, 1.0, 1.3); scene.add(KE.tvL);
  scene.add(keShadowAll(p3Group(p3Rod([I[0] - 1.6, 0, -2.8], [I[0] - 1.6, 1.6, -2.8], 0.02, keMetal()), p3Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.3, 20, 1, true), p3Std('#efe0c0', 0.8, 0, 0.6), { p: [I[0] - 1.6, 1.7, -2.8] }))));
  KE.lampL = new THREE.PointLight('#ffd9a0', 5, 7, 1.5); KE.lampL.position.set(I[0] - 1.6, 1.6, -2.6); scene.add(KE.lampL);
  // the Christmas tree with twinkling lights (back left corner)
  const xt = kePine(0.62, 3); xt.position.set(I[0] - 3.8, 0, -2.6); xt.traverse((c: any) => { if (c.isMesh && c.material === keSnowM()) c.visible = false; }); scene.add(xt);
  KE.bulbs = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, h = 0.9 + (i / 26) * 2.2, r = 0.85 * (1 - (i / 26) * 0.8); const b = p3Mesh(p3Ball(0.035, 6, 4), keGlow(['#ff4a4a', '#ffd04a', '#4ab0ff', '#7aff8a'][i % 4], 3), { p: [I[0] - 3.8 + Math.cos(a) * r, h, -2.6 + Math.sin(a) * r] }); scene.add(b); return b; });
  // window on the left of the fireplace showing the snowy night (painted), the front door on the right wall
  KE.inWin = p3Mesh(new THREE.PlaneGeometry(1.4, 1.5), new THREE.MeshBasicMaterial({ map: keTex(280, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#3a4a70'); c.fillStyle = g; c.fillRect(0, 0, 280, 300);
    c.fillStyle = '#dfe8f4'; c.fillRect(0, 230, 280, 70); c.fillStyle = '#16283a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(i * 64, 240); c.lineTo(i * 64 + 30, 120 + (i % 2) * 30); c.lineTo(i * 64 + 60, 240); c.fill(); } c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) c.fillRect(keFr(i * 0.754877) * 280, keFr(i * 0.56984) * 230, 3, 3); }), toneMapped: false }), { p: [I[0] - 1.0, 1.7, -3.38] });
  scene.add(KE.inWin); scene.add(keShadowAll(p3Group(p3Mesh(p3Box(1.6, 0.1, 0.12), p3Std('#f4f1ea', 0.5), { p: [I[0] - 1.0, 0.92, -3.36] }), p3Mesh(p3Box(1.6, 0.1, 0.12), p3Std('#f4f1ea', 0.5), { p: [I[0] - 1.0, 2.48, -3.36] }), p3Mesh(p3Box(0.06, 1.5, 0.1), p3Std('#f4f1ea', 0.5), { p: [I[0] - 1.0, 1.7, -3.34] }))));
  KE.inDoor = new THREE.Group(); KE.inDoor.position.set(I[0] + 4.88, 0, 1.4); scene.add(KE.inDoor); KE.inDoor.add(p3Mesh(p3Box(0.07, 2.1, 1.0), keWood('door', '0.5, 0.28, 0.16', 0.12, 0.5), { p: [0, 1.05, -0.5] }), p3Mesh(p3Ball(0.035, 10, 8), p3Std('#d4b25a', 0.25, 1), { p: [-0.06, 1.0, -0.86] })); keShadowAll(KE.inDoor);
  scene.add(p3Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#2a3c64', toneMapped: false }), { p: [I[0] + 4.97, 1.05, 0.9], r: [0, -Math.PI / 2, 0] }));
  scene.add(p3Mesh(p3Box(0.12, 2.3, 1.3), p3Std('#f4f1ea', 0.5), { p: [I[0] + 4.95, 1.15, 0.9] }));
  KE.inFill = new THREE.PointLight('#ffd0a0', 6, 12, 1.4); KE.inFill.position.set(I[0], 2.8, 2.5); scene.add(KE.inFill);
  // ===== HOSPITAL entrance (x 120): a modern building with a red cross, a canopy, the ambulance with flashing lights
  const H = KE_HS; const hs = new THREE.Group(); const hw = p3Std('#e8ecef', 0.5), hg = keGlass();
  hs.add(p3Mesh(p3Box(26, 12, 10), hw, { p: [0, 6, -8] })); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) hs.add(p3Mesh(p3Box(2, 1.6, 0.1), new THREE.MeshStandardMaterial({ color: '#7a9ab8', roughness: 0.1, metalness: 0.7, emissive: '#bcd8f0', emissiveIntensity: 0.15 }), { p: [-11 + i * 2.75, 4.5 + r * 2.6, -2.95] }));
  hs.add(p3Mesh(p3Box(8, 3.2, 0.1), hg, { p: [0, 1.6, -2.95] }), p3Mesh(p3Box(10, 0.4, 5), hw, { p: [0, 3.4, -0.5] }), p3Mesh(p3Box(10.2, 0.3, 5.2), keSnowM(), { p: [0, 3.7, -0.5] }), p3Mesh(p3Box(0.3, 3.4, 0.3), hw, { p: [-4.6, 1.7, 1.6] }), p3Mesh(p3Box(0.3, 3.4, 0.3), hw, { p: [4.6, 1.7, 1.6] }));
  const cross = (s: number) => p3Group(p3Mesh(p3Box(s, s * 0.32, 0.12), keGlow('#e8262e', 1.6), {}), p3Mesh(p3Box(s * 0.32, s, 0.12), keGlow('#e8262e', 1.6), {}));
  const c1 = cross(2.2); c1.position.set(8, 9.5, -2.9); hs.add(c1); const c2 = cross(1.0); c2.position.set(0, 3.4, 2.05); hs.add(c2);
  hs.add(p3Mesh(new THREE.PlaneGeometry(7.6, 3.0), keGlow('#cfe4f0', 0.6), { p: [0, 1.5, -3.0] }));
  hs.position.set(H[0], 0, H[2]); keShadowAll(hs); scene.add(hs);
  const amb = new THREE.Group(); const aw = p3Std('#f4f4f2', 0.35, 0.2), red = p3Std('#d32a2a', 0.4);
  amb.add(p3Mesh(new THREE.BoxGeometry(2.2, 2.3, 3.6), aw, { p: [0, 1.55, -0.6] }), p3Mesh(p3Box(2.1, 1.5, 1.8), aw, { p: [0, 1.15, 1.9] }), p3Mesh(p3Box(1.9, 0.6, 0.06), keGlass(), { p: [0, 1.55, 2.81], r: [-0.3, 0, 0] }), p3Mesh(p3Box(2.22, 0.3, 5.4), red, { p: [0, 1.0, 0.3] }));
  for (const sd of [-1, 1]) { const cr = cross(0.7); cr.rotation.y = sd * Math.PI / 2; cr.position.set(sd * 1.12, 2.0, -0.8); amb.add(cr); }
  for (const [x, z] of [[1, 1.9], [-1, 1.9], [1, -1.6], [-1, -1.6]]) amb.add(p3Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 18), p3Std('#151515', 0.8), { p: [x, 0.38, z], r: [0, 0, Math.PI / 2] }));
  KE.ambR = p3Mesh(p3Box(0.6, 0.15, 0.3), keGlow('#ff2a2a', 4), { p: [-0.5, 2.78, 1.0] }); KE.ambB = p3Mesh(p3Box(0.6, 0.15, 0.3), keGlow('#2a6aff', 4), { p: [0.5, 2.78, 1.0] }); amb.add(KE.ambR, KE.ambB);
  KE.ambLR = new THREE.PointLight('#ff2a2a', 0, 14, 1.4); KE.ambLR.position.set(-0.6, 3.2, 1.5); KE.ambLB = new THREE.PointLight('#3a6aff', 0, 14, 1.4); KE.ambLB.position.set(0.6, 3.2, 1.5); amb.add(KE.ambLR, KE.ambLB);
  for (const sd of [-1, 1]) amb.add(p3Mesh(p3Box(0.3, 0.2, 0.05), keGlow('#fff6e0', 3), { p: [sd * 0.75, 0.95, 2.82] }));
  keShadowAll(amb); KE.amb = amb; scene.add(amb);
  // a stretcher (shared by the hospital scenes)
  KE.stretcher = keShadowAll(p3Group(p3Mesh(p3Box(0.7, 0.12, 2.0), p3Std('#e8eef4', 0.5), { p: [0, 0.85, 0] }), p3Mesh(p3Box(0.66, 0.1, 1.9), keCloth('#cfe0ee', 'sheet'), { p: [0, 0.94, 0] }), ...[[-0.3, -0.85], [0.3, -0.85], [-0.3, 0.85], [0.3, 0.85]].map(([x, z]) => p3Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8), keMetal('#b0b8c0', 0.3), { p: [x, 0.42, z] }))));
  scene.add(KE.stretcher);
  // ===== OPERATING ROOM (x 160): teal tiles, the table, the big round lamp, a heart monitor, instrument tray
  const O = KE_OR; const tile = p3Shader(new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.4 }), 'ke-tile', { bump: 0.01, color: `vec3 m = mod(p3World, 16.0); vec2 q = vec2(m.x + m.z, m.y) * 3.3; float g = max(smoothstep(0.92, 1.0, fract(q.x)), smoothstep(0.92, 1.0, fract(q.y))); diffuseColor.rgb = vec3(0.55, 0.78, 0.76) * (1.0 - 0.25 * g); p3Ht = -g;` });
  scene.add(keShadowAll(p3Group(p3Mesh(p3Box(12, 4, 0.2), tile, { p: [O[0], 2, -4] }), p3Mesh(p3Box(0.2, 4, 10), tile, { p: [O[0] - 6, 2, 1] }), p3Mesh(p3Box(0.2, 4, 10), tile, { p: [O[0] + 6, 2, 1] }), p3Mesh(new THREE.PlaneGeometry(12, 10), p3Std('#5a7a78', 0.3, 0.1), { p: [O[0], 0.01, 1], r: [-Math.PI / 2, 0, 0] }), p3Mesh(p3Box(12, 0.2, 10), p3Std('#e8f0f0', 0.6), { p: [O[0], 4.1, 1] })), false, true));
  KE.orTable = keShadowAll(p3Group(p3Mesh(p3Box(0.7, 0.1, 2.1), p3Std('#3a4a52', 0.4, 0.3), { p: [0, 0.95, 0] }), p3Mesh(p3Box(0.66, 0.08, 2.0), keCloth('#4a8a9a', 'drape'), { p: [0, 1.02, 0] }), p3Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.9, 12), keMetal('#9aa4ac', 0.3), { p: [0, 0.45, 0] })));
  KE.orTable.position.set(O[0], 0, 0); scene.add(KE.orTable);
  KE.sheet = keShadowAll(p3Mesh(new THREE.BoxGeometry(0.62, 0.14, 1.35, 4, 1, 8), keCloth('#5aa0b0', 'drape2'), {})); scene.add(KE.sheet);
  KE.orLamp = p3Group(p3Rod([0, 4, 0], [0, 3.2, 0], 0.04, keMetal('#c0c8d0', 0.3)), p3Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.18, 28), p3Std('#e8eef2', 0.3, 0.4), { p: [0, 3.0, 0] }), ...Array.from({ length: 7 }, (_, i) => p3Mesh(new THREE.CircleGeometry(0.11, 14), keGlow('#ffffff', 5), { p: [i ? Math.cos(i) * 0.32 : 0, 2.9, i ? Math.sin(i) * 0.32 : 0], r: [Math.PI / 2, 0, 0] })));
  KE.orLamp.position.set(O[0], 0, 0.1); scene.add(KE.orLamp); KE.orHalo = keHalo('230,245,255', [O[0], 2.85, 0.1], 2.4, 0.6); scene.add(KE.orHalo);
  KE.orL = new THREE.SpotLight('#f4fbff', 90, 8, 0.45, 0.5, 1.2); KE.orL.position.set(O[0], 2.9, 0.1); KE.orL.target.position.set(O[0], 1, 0.1); KE.orL.castShadow = true; KE.orL.shadow.mapSize.set(1024, 1024); scene.add(KE.orL, KE.orL.target);
  KE.ekgT = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const c = cv.getContext('2d')!, tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; let last = -1;
    return Object.assign(tex, { paint(ph: number, bpmOk: number) { const k = Math.round(ph * 60); if (k === last) return; last = k; c.fillStyle = '#04120e'; c.fillRect(0, 0, 512, 300); c.strokeStyle = 'rgba(40,120,90,0.35)'; c.lineWidth = 1; for (let x = 0; x < 512; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 300); c.stroke(); } for (let y = 0; y < 300; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
      c.strokeStyle = '#3aff9a'; c.lineWidth = 5; c.shadowColor = '#3aff9a'; c.shadowBlur = 12; c.beginPath(); for (let x = 0; x <= 512; x += 3) { const u = keFr(x / 170 - ph), y = 150 - (u > 0.4 && u < 0.44 ? -60 : 0) - (u > 0.44 && u < 0.48 ? 110 * bpmOk + 20 : 0) + (u > 0.48 && u < 0.52 ? 40 : 0) - Math.sin(u * 30) * 3 * (u > 0.6 && u < 0.72 ? 1 : 0); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0;
      c.fillStyle = '#3aff9a'; c.beginPath(); c.arc(470, 40, 14 + Math.max(0, Math.sin(ph * Math.PI * 2)) * 6, 0, 7); c.fill(); tex.needsUpdate = true; } }); })();
  KE.monitor = keShadowAll(p3Group(p3Mesh(p3Box(0.8, 0.5, 0.08), p3Std('#1d2226', 0.4, 0.3), {}), p3Mesh(new THREE.PlaneGeometry(0.74, 0.44), new THREE.MeshBasicMaterial({ map: KE.ekgT, toneMapped: false }), { p: [0, 0, 0.042] }), p3Rod([0, -0.25, -0.05], [0, -1.6, -0.05], 0.025, keMetal('#9aa4ac'))));
  KE.monitor.position.set(O[0] - 1.3, 1.7, -0.9); KE.monitor.rotation.y = 0.5; scene.add(KE.monitor);
  scene.add(keShadowAll(p3Group(p3Mesh(p3Box(0.8, 0.04, 0.5), keMetal('#c0c8d0', 0.2), { p: [O[0] + 1.2, 1.1, 0.8] }), p3Rod([O[0] + 1.2, 0, 0.8], [O[0] + 1.2, 1.1, 0.8], 0.025, keMetal('#9aa4ac')), ...Array.from({ length: 5 }, (_, i) => p3Mesh(p3Box(0.02, 0.01, 0.2), keMetal('#e8eef4', 0.15), { p: [O[0] + 0.95 + i * 0.12, 1.13, 0.8] })))));
  // ===== RECOVERY ROOM (x 200): soft walls, a big window to a sunny snowy day, the bed (head raised), flowers, a chair, warm light
  const RM = KE_RM; scene.add(keShadowAll(p3Group(p3Mesh(p3Box(10, 3.4, 0.2), p3Std('#e8dccb', 0.9), { p: [RM[0], 1.7, -3.5] }), p3Mesh(p3Box(0.2, 3.4, 9), p3Std('#dfd2c0', 0.9), { p: [RM[0] - 5, 1.7, 1] }), p3Mesh(p3Box(0.2, 3.4, 9), p3Std('#dfd2c0', 0.9), { p: [RM[0] + 5, 1.7, 1] }),
    p3Mesh(new THREE.PlaneGeometry(10, 9), keWood('rmfloor', '0.66, 0.52, 0.38', 0.25, 0.35), { p: [RM[0], 0.01, 1], r: [-Math.PI / 2, 0, 0] }), p3Mesh(p3Box(10, 0.2, 9), p3Std('#f4efe6', 0.9), { p: [RM[0], 3.45, 1] })), false, true));
  KE.rmWin = p3Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshBasicMaterial({ map: keTex(640, 400, (c) => { const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#7ab0e8'); g.addColorStop(0.7, '#e8f2fa'); g.addColorStop(0.71, '#f4f8fc'); g.addColorStop(1, '#dfe8f2'); c.fillStyle = g; c.fillRect(0, 0, 640, 400);
    c.fillStyle = '#2a4a3a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 76 - 10, 300); c.lineTo(i * 76 + 26, 160 + (i % 3) * 30); c.lineTo(i * 76 + 62, 300); c.fill(); c.fillStyle = '#f4f8fc'; c.beginPath(); c.moveTo(i * 76 + 8, 230 + (i % 3) * 15); c.lineTo(i * 76 + 26, 160 + (i % 3) * 30); c.lineTo(i * 76 + 44, 230 + (i % 3) * 15); c.fill(); c.fillStyle = '#2a4a3a'; } }), toneMapped: false }), { p: [RM[0] + 0.5, 1.8, -3.38] });
  scene.add(KE.rmWin); for (const x of [-1.1, 0.5, 2.1]) scene.add(p3Mesh(p3Box(0.08, 2.1, 0.1), p3Std('#f4f1ea', 0.5), { p: [RM[0] + x, 1.8, -3.35] }));
  KE.rmSun = new THREE.SpotLight('#fff0d0', 70, 14, 0.7, 0.6, 1.2); KE.rmSun.position.set(RM[0] + 0.5, 3.0, -3.0); KE.rmSun.target.position.set(RM[0] - 0.2, 0.6, 0.8); KE.rmSun.castShadow = true; KE.rmSun.shadow.mapSize.set(1024, 1024); scene.add(KE.rmSun, KE.rmSun.target);
  KE.rmFill = new THREE.PointLight('#ffe0b8', 7, 12, 1.4); KE.rmFill.position.set(RM[0] + 1, 2.6, 2.5); scene.add(KE.rmFill);
  const bedM = p3Std('#e8eef2', 0.4, 0.2); KE.hbed = keShadowAll(p3Group(p3Mesh(p3Box(1.0, 0.18, 2.1), bedM, { p: [0, 0.6, 0] }), p3Mesh(p3Box(0.94, 0.16, 2.0), keCloth('#f4f6f8', 'mattress'), { p: [0, 0.75, 0] }), p3Mesh(p3Box(0.94, 0.1, 1.2), keCloth('#9ac0d8', 'blanket'), { p: [0, 0.86, 0.35] }),
    p3Mesh(p3Box(1.04, 0.8, 0.08), bedM, { p: [0, 0.9, -1.05] }), p3Mesh(p3Box(1.04, 0.5, 0.08), bedM, { p: [0, 0.75, 1.05] }), ...[[-0.45, -0.95], [0.45, -0.95], [-0.45, 0.95], [0.45, 0.95]].map(([x, z]) => p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), keMetal('#b0b8c0'), { p: [x, 0.27, z] }))));
  KE.pillow = p3Mesh(p3Box(0.7, 0.14, 0.45), keCloth('#ffffff', 'pillowW'), { p: [0, 0.98, -0.7], r: [-0.5, 0, 0] }); KE.hbed.add(KE.pillow);
  KE.hbed.position.set(RM[0] - 0.4, 0, 0.6); scene.add(KE.hbed);
  scene.add(keShadowAll(p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.25, 14), keGlass(), { p: [RM[0] + 1.4, 0.9, -1.0] }), ...Array.from({ length: 7 }, (_, i) => p3Mesh(p3Ball(0.06, 8, 6), p3Std(['#e85a7a', '#f4c04a', '#f47a4a'][i % 3], 0.6), { p: [RM[0] + 1.4 + Math.cos(i) * 0.08, 1.15 + (i % 2) * 0.05, -1.0 + Math.sin(i) * 0.08] })),
    p3Mesh(p3Box(0.6, 0.75, 0.5), keWood('night', '0.55, 0.4, 0.28', 0.2), { p: [RM[0] + 1.4, 0.38, -1.0] }))));
  // ===== people and the dog
  KE.bob = kePerson({ top: keFlannel(), pants: keDenim(), skin: '#e2ae88', hairC: '#6a4528', slipper: true }); scene.add(KE.bob);
  KE.bobH = kePerson({ top: keCloth('#bcd4e6', 'gown'), pants: keCloth('#bcd4e6', 'gown'), skin: '#e2ae88', hairC: '#6a4528', slipper: true, collar: true, gown: true }); scene.add(KE.bobH);
  KE.kel = keDog(); scene.add(KE.kel);
  KE.nb = kePerson({ top: keCloth('#b8322a', 'coat'), pants: keCloth('#2a2e36', 'npants'), skin: '#b98262', hairC: '#2a1a10', shoe: '#3a2a1e', beanie: '#2a4a6a', scarf: '#e8c04a', coat: true }); scene.add(KE.nb);
  KE.doc1 = kePerson({ top: keCloth('#3a8a96', 'scrubs'), pants: keCloth('#3a8a96', 'scrubs'), skin: '#d8a07a', cap: '#3a8a96', mask: true, shoe: '#e8eef2' }); scene.add(KE.doc1);
  KE.doc2 = kePerson({ top: keCloth('#3a8a96', 'scrubs'), pants: keCloth('#3a8a96', 'scrubs'), skin: '#8a5a3a', cap: '#2a6a7a', mask: true, shoe: '#e8eef2' }); scene.add(KE.doc2);
  KE.phone = p3Group(p3Mesh(p3Box(0.075, 0.15, 0.01), p3Std('#111', 0.3, 0.5), {}), p3Mesh(new THREE.PlaneGeometry(0.068, 0.138), new THREE.MeshBasicMaterial({ map: keTex(136, 276, (c) => { c.fillStyle = '#0d2a1a'; c.fillRect(0, 0, 136, 276); c.fillStyle = '#2fd07a'; c.beginPath(); c.arc(68, 220, 24, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(68, 90, 30, 0, 7); c.fill(); c.fillStyle = '#9ab0a0'; c.fillRect(30, 140, 76, 8); }), toneMapped: false }), { p: [0, 0, 0.006] })); scene.add(KE.phone);
  // falling snow, breath vapour, the chimney smoke
  KE.snow = p3Swarm(900, new THREE.PlaneGeometry(0.03, 0.03), new THREE.MeshBasicMaterial({ map: keSoft('255,255,255', 1), transparent: true, depthWrite: false, opacity: 0.95, toneMapped: false, side: THREE.DoubleSide })); scene.add(KE.snow);
  KE.breath = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: keSoft('235,242,255', 0.6), transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
  return st;
};

// ---- per-frame helpers
// light modes: 'night' (moon, blue, snowing), 'late' (colder, darker, deep night), 'dawn' (pink and gold horizon), 'day' (overcast, bright white),
// 'gold' (sunset, warm), 'in' (living room by the fire), 'hs' (hospital day), 'or' (operating room), 'rm' (recovery room)
type KeMode = 'night' | 'late' | 'dawn' | 'day' | 'gold' | 'in' | 'hs' | 'or' | 'rm';
const KE_SKY: Record<KeMode, any[]> = {
  //        top        horizon    fog        dens   hemi       hemiK sun        sunK  env   stars  exp
  night: ['#060e28', '#1e2e52', '#142038', 0.024, '#4a64a8', 0.32, '#8aa8ff', 1.1, 0.1, 1.0, 0.85],
  late:  ['#040818', '#14203a', '#0e1628', 0.03, '#3a4a88', 0.26, '#6a88e0', 0.8, 0.07, 1.0, 0.8],
  dawn:  ['#34447a', '#f09a70', '#8a7a98', 0.016, '#a090c0', 0.5, '#ffaa7a', 1.5, 0.25, 0.25, 0.9],
  day:   ['#6a96d0', '#dfe8f2', '#cfdbe8', 0.012, '#dfe8ff', 0.7, '#fff2e0', 1.7, 0.35, 0.0, 0.82],
  gold:  ['#4a6aa8', '#f4b878', '#e8c8a8', 0.01, '#ffe2c0', 0.6, '#ffb070', 2.4, 0.3, 0.0, 0.85],
  in:    ['#081230', '#26385e', '#1c1410', 0.004, '#ffd8b0', 0.22, '#9ab8ff', 0.0, 0.15, 0.0, 0.95],
  hs:    ['#6a96d0', '#dfe8f2', '#cfdbe8', 0.01, '#dfe8ff', 0.6, '#fff2e0', 1.6, 0.3, 0.0, 0.78],
  or:    ['#7aa0d0', '#e8eef4', '#1a2a2a', 0.004, '#d0f0f0', 0.35, '#ffffff', 0.0, 0.25, 0.0, 0.85],
  rm:    ['#7aa0d0', '#e8eef4', '#2a2018', 0.003, '#fff0e0', 0.4, '#fff4e8', 0.0, 0.25, 0.0, 0.85],
};
const KE_C1 = new THREE.Color(), KE_C2 = new THREE.Color();
const keCol = (a: string, b: string, u: number) => KE_C1.set(a).lerp(KE_C2.set(b), u);
// set the light between two modes (u = 0 -> a, 1 -> b)
const keSky = (a: KeMode, b: KeMode = a, u = 0) => { const A = KE_SKY[a], B = KE_SKY[b], s = KE.st.scene, f = s.fog as THREE.FogExp2, L = (i: number) => p3Lerp(A[i], B[i], u);
  KE.skyU.uTop.value.copy(keCol(A[0], B[0], u)); KE.skyU.uHor.value.copy(keCol(A[1], B[1], u)); f.color.copy(keCol(A[2], B[2], u)); f.density = L(3); KE.hemi.color.copy(keCol(A[4], B[4], u)); KE.hemi.intensity = L(5);
  KE.sun.color.copy(keCol(A[6], B[6], u)); KE.sun.intensity = L(7); s.environmentIntensity = L(8); KE.skyU.uStars.value = L(9); KE.st.scene.userData.exp = L(10); KE.mode = u < 0.5 ? a : b;
  const night = p3Clamp(1 - (KE_SKY[a][9] * (1 - u) + KE_SKY[b][9] * u) * 0 - (a === 'night' || a === 'late' ? 0 : 1) * (1 - u) - (b === 'night' || b === 'late' ? 0 : 1) * u);
  KE.winGlow.emissiveIntensity = 0.5 + 1.3 * night; KE.porchL.intensity = 9 * night; KE.winL.intensity = 5 * night; KE.porchHalo.visible = night > 0.2;
  const moonK = p3Clamp(1 - (a === 'night' || a === 'late' ? 0 : 1) * (1 - u) - (b === 'night' || b === 'late' ? 0 : 1) * u); KE.moon.visible = KE.moonDisc.visible = moonK > 0.05; (KE.moon.material as any).opacity = moonK;
  // only the lights of the set in use are on (each light with shadows draws the whole scene again)
  const m = KE.mode, out = ['night', 'late', 'dawn', 'day', 'gold', 'hs'].includes(m); KE.sun.castShadow = out; KE.orL.visible = m === 'or'; KE.rmSun.visible = KE.rmFill.visible = m === 'rm';
  KE.fire.visible = KE.tvL.visible = KE.lampL.visible = KE.inFill.visible = m === 'in'; KE.porchL.visible = KE.winL.visible = out;
  const sunK = (a === 'dawn' || a === 'gold' ? 1 - u : 0) + (b === 'dawn' || b === 'gold' ? u : 0); KE.sunDisc.visible = sunK > 0.05; (KE.sunDisc.material as any).opacity = sunK; };
const keRest = (t: number) => {
  for (const o of [KE.bob, KE.bobH, KE.kel, KE.nb, KE.doc1, KE.doc2, KE.phone, KE.log, KE.amb, KE.stretcher, KE.sheet]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.position.set(0, -50, 0); }
  KE.door.rotation.y = 0; KE.inDoor.rotation.y = 0; KE.frost.value = 0; KE.key.intensity = 0; KE.snow.visible = false; KE.breath.forEach((b: any) => (b.visible = false)); KE.smoke.forEach((s: any) => (s.visible = false));
  KE.st.grade.uniforms.uBlur.value = 0; KE.moon.position.set(-200, 260, -600); KE.sunDisc.position.set(300, 40, -700); KE.ambLR.intensity = KE.ambLB.intensity = 0; KE.st.scene.fog.color.set('#1c2944'); keSky('night');
  // the fire and the TV flicker; the tree lights twinkle
  KE.flames.forEach((f: any, i: number) => { const k = 0.75 + 0.35 * Math.sin(t * (9 + i) + i * 2) * Math.sin(t * (5.3 + i * 0.7)); f.scale.set(1, k * (1 + (i % 3) * 0.25), 1); });
  KE.fire.intensity = 16 + Math.sin(t * 11) * 2.5 + Math.sin(t * 17.3) * 2; KE.tvL.intensity = 2.5 + Math.sin(t * 7) * 0.8 + (keFr(t * 1.3) > 0.8 ? 1 : 0); (KE.tvScreen.material as any).color.setHSL(0.58 + Math.sin(t * 0.7) * 0.05, 0.45, 0.55 + Math.sin(t * 5) * 0.08);
  KE.bulbs.forEach((b: any, i: number) => (b.material.emissiveIntensity = 1.5 + 2 * Math.max(0, Math.sin(t * 2.2 + i * 1.7))));
  KE.ekgT.paint(t * 1.2, 1); };
const keLook = (pos0: Vec3, target: Vec3, fov = 38, t = 0, roll = 0, shake = 0) => {
  // never closer than 1.3 m to what we look at (close-ups stay readable in 9:16)
  const dx = pos0[0] - target[0], dy = pos0[1] - target[1], dz = pos0[2] - target[2], dl = Math.hypot(dx, dy, dz) || 1, mk = Math.max(1, 2.3 / dl); const pos: Vec3 = [target[0] + dx * mk, Math.max(0.12, target[1] + dy * mk), target[2] + dz * mk];
  const sx = shake ? (Math.sin(t * 37) * 0.6 + Math.sin(t * 23.3) * 0.4) * shake : 0, sy = shake ? (Math.sin(t * 31.7) * 0.6 + Math.sin(t * 19.1) * 0.4) * shake : 0;
  KE.st.look([pos[0] + Math.sin(t * 0.7) * 0.015 + sx, pos[1] + Math.sin(t * 0.9) * 0.012 + sy, pos[2]], target, fov, roll); KE.st.cam.updateMatrixWorld(true);
  const d = new THREE.Vector3(...target).sub(new THREE.Vector3(...pos)).normalize(); KE.sun.position.set(target[0] - 14 + d.x * 0, target[1] + 22, target[2] - 12); KE.sun.target.position.set(...target);
  KE.moonDisc.position.copy(KE.moon.position); KE.moonDisc.lookAt(KE.st.cam.position); KE.lookPos = pos; KE.lookT = target; };
const keCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38, fov2 = fov, shake = 0) => keLook(keMix(a, b, p3Smooth(u)), keMix(ta, tb, p3Smooth(u)), p3Lerp(fov, fov2, p3Smooth(u)), t, 0, shake);
const keOrbit = (c: Vec3, a: number, r: number, h: number): Vec3 => [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r];
const keAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.set(0, ry, 0); who.pose(pose); };
const keE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const keSpot = (p: Vec3, k = 40, from: Vec3 = [-0.6, 2.2, 0.6], angle = 0.55, col = '#fff2dc') => { KE.key.intensity = k * 0.55; KE.key.angle = angle; KE.key.color.set(col); KE.key.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); KE.key.target.position.set(...p); };
// depth of field on screen: focus point (uv, 0..1 from the bottom left), sharp radius, blur amount
const keDof = (fx: number, fy: number, r = 0.25, k = 1) => { const u = KE.st.grade.uniforms; u.uFoc.value.set(fx, fy); u.uFR.value = r + 0.05; u.uBlur.value = k * 0.6; };
// focus on a world point (projects it with the current camera)
const KE_V = new THREE.Vector3();
const keFocus = (p: Vec3, r = 0.22, k = 1) => { KE_V.set(...p).project(KE.st.cam); keDof(KE_V.x * 0.5 + 0.5, KE_V.y * 0.5 + 0.5, r, k); };
// falling snow around a point (heavier = more flakes and wind)
const keSnow = (t: number, c: Vec3, heavy = 1, wind = 0.6) => { const S = KE.snow; S.visible = true; const n = Math.round(900 * p3Clamp(heavy)), cam = KE.st.cam.position;
  for (let i = 0; i < 900; i++) { if (i >= n) { S.hide(i); continue; } const sp = 0.6 + keFr(i * 0.37) * 0.6, ph = keFr(t * sp * 0.12 + i * 0.618034), R = 9;
    const x = c[0] + (keFr(i * 0.754877) - 0.5) * R * 2 + Math.sin(t * 0.8 + i) * 0.25 + wind * (ph - 0.5) * 3, z = c[2] + (keFr(i * 0.569840) - 0.5) * R * 2 + Math.cos(t * 0.6 + i * 1.3) * 0.2, y = c[1] + 7 - ph * 8;
    const s = 0.8 + keFr(i * 0.91) * 1.6; S.put(i, x, y, z, s, s, s, 0, Math.atan2(cam.x - x, cam.z - z), t * 2 + i); } S.done(); };
// chimney smoke (only outside)
const keSmoke = (t: number) => KE.smoke.forEach((s: any, i: number) => { const ph = keFr(t * 0.12 + i / 10); s.visible = true; s.position.set(3.4 + ph * 3 + Math.sin(t + i) * 0.2, 7.5 + ph * 6, -1.2 + ph * 1.5); s.scale.setScalar(0.8 + ph * 3.5); s.material.opacity = 0.45 * (1 - ph) * p3Clamp(ph * 8); });
// breath vapour from a mouth (who's head) every ~2 s
const keBreath = (t: number, who: any, k = 1, dir: Vec3 = [0, 0.3, 1]) => { who.updateMatrixWorld(true); who.head.getWorldPosition(KE_V); const m = KE_V.clone();
  KE.breath.forEach((b: any, i: number) => { const ph = keFr(t * 0.45 + i / 6); b.visible = k > 0; b.position.set(m.x + dir[0] * ph * 0.5, m.y - 0.02 + dir[1] * ph * 0.5, m.z + dir[2] * ph * 0.5); b.scale.setScalar(0.1 + ph * 0.5); b.material.opacity = k * 0.35 * Math.sin(ph * Math.PI) * (keFr(t * 0.45 + i / 6 + 0.5) > 0.6 ? 1 : 0.3); }); };
// Bob lying on his back in the snow by the steps (head towards +z); lift = how much his head rises (trying to move)
const keBobLie = (t: number, o: KePose = {}, p: Vec3 = KE_BOB) => { const b = KE.bob; b.visible = true; b.position.set(p[0], 0.16, p[2]); b.rotation.set(-Math.PI / 2, 0, 0);
  b.pose({ t, aR: [0.15, 0.35, 0.2], aL: [0.1, 0.45, 0.35], legsL: [0.05, -0.08, 0.1], legsR: [-0.1, 0.06, 0.25], ...o }); };
// the head of a figure in world space
const keHeadW = (who: any): Vec3 => { who.updateMatrixWorld(true); who.head.getWorldPosition(KE_V); return [KE_V.x, KE_V.y, KE_V.z]; };
const keHandW = (who: any, right = true): Vec3 => { who.updateMatrixWorld(true); (right ? who.armR.hand : who.armL.hand).getWorldPosition(KE_V); return [KE_V.x, KE_V.y, KE_V.z]; };
// Kelsey lying across Bob's chest, facing +x (to the camera's right); look = head turns
const KE_ON: Vec3 = [KE_BOB[0] + 0.02, 0.17, KE_BOB[2] - 1.28];
const keKelOn = (t: number, o: KeDog = {}) => keAt(KE.kel, KE_ON, Math.PI / 2, { t, lie: 1, wag: 0.15, ...o });
// a pulse for barking (0..1, bursts of `n` barks then a pause)
const keBarks = (t: number, t0: number, every = 1.6) => { const u = t - t0; if (u < 0) return 0; const ph = keFr(u / every); return ph < 0.55 ? 1 : 0; };
const keShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = keInit(w); w.present = () => { w.renderer.toneMappingExposure = st.scene.userData.exp || 1; st.render(); }; if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const KE_TESTS = [
  { id: 'test-house', fn(t: number, u: number) { keSky('night'); keSmoke(t); keSnow(t, [0, 0, 8], 0.8); keLook(keOrbit([0, 2.5, 2], 0.35 + u * 0.3, 20, 2.4), [0, 2.6, 2], 40, t); } },
  { id: 'test-fall', fn(t: number, u: number) { keSky('night'); keBobLie(t, { worry: 1, open: 0.5 }); keSnow(t, KE_BOB, 0.8); keLook([KE_BOB[0] + 2.6, 1.6, KE_BOB[2] + 2.0], [KE_BOB[0], 0.2, KE_BOB[2] + 0.2], 40, t); } },
  { id: 'test-kel', fn(t: number, u: number) { keSky('night'); keAt(KE.kel, [1, 0, 10], -0.6 + u * 1.2, { t, wag: 0.5 }); keLook([2.6, 0.9, 12], [1, 0.55, 10], 34, t); keFocus([1, 0.7, 10], 0.25, 1); } },
  { id: 'test-run', fn(t: number, u: number) { keSky('night'); keAt(KE.kel, [0, 0, 9 + u * 0], Math.PI / 2, { t, run: 1 }); keLook([1.2, 0.6, 11.6], [0, 0.5, 9], 32, t); } },
  { id: 'test-face', fn(t: number, u: number) { keSky('night'); keAt(KE.kel, [0, 0, 10], 0.4, { t, worry: 1, bark: u > 0.5 ? 1 : 0 }); const h = keHeadW(KE.kel); keLook([h[0] + 0.25, h[1] + 0.05, h[2] + 0.75], h, 30, t); } },
  { id: 'test-on', fn(t: number, u: number) { keSky('night'); KE.frost.value = 0.6; keBobLie(t, { lids: 0.6 }); keKelOn(t, { head: [0.2, 0.4, 0], worry: 0.8 }); keSnow(t, KE_BOB, 1); keLook([KE_BOB[0] + 1.8, 1.1, KE_BOB[2] + 3.0], [KE_BOB[0] + 0.2, 0.35, KE_BOB[2] + 0.4], 36, t); } },
  { id: 'test-dawn', fn(t: number, u: number) { keSky('late', 'dawn', u); keBobLie(t, { lids: 1 }); keKelOn(t, { bark: 1, head: [-0.3, 0.5, 0] }); keLook([KE_BOB[0] + 3.2, 1.6, KE_BOB[2] + 4.2], [KE_BOB[0], 0.4, KE_BOB[2] + 0.3], 38, t); } },
  { id: 'test-room', fn(t: number, u: number) { keSky('in'); keAt(KE.bob, keIn(0.1, 0, 1.45), -Math.PI / 2 + 0.25, { t, sit: 1, smile: 0.3 }); keAt(KE.kel, keIn(1.2, 0.1, -1.6), 0.6, { t, lie: 1 }); keLook(keIn(3.6, 1.6, 4.2), keIn(0.4, 0.8, -0.6), 46, t); } },
  { id: 'test-nb', fn(t: number, u: number) { keSky('day'); keAt(KE.nb, [2, 0, 24], -0.3, { t, walk: 1 }); keLook([4, 1.6, 28], [2, 1.3, 24], 34, t); } },
  { id: 'test-hs', fn(t: number, u: number) { keSky('hs'); KE.amb.visible = true; KE.amb.position.set(KE_HS[0] + 1, 0, 6); KE.amb.rotation.y = Math.PI + 0.3; KE.ambLR.intensity = 20; keLook(keHs(-6, 2.2, 16), keHs(0, 2.5, 0), 40, t); } },
  { id: 'test-or', fn(t: number, u: number) { keSky('or'); keAt(KE.doc1, keOr(0.75, 0, 0.2), -Math.PI / 2, { t, aR: [1.0, 0.1, 0.9], aL: [0.9, 0.1, 0.8], head: [0.4, 0, 0] }); keAt(KE.doc2, keOr(-0.75, 0, -0.3), Math.PI / 2, { t, aR: [0.8, 0.1, 0.9] }); keLook(keOr(1.5, 2.4, 3.4), keOr(0, 1.1, 0), 40, t); } },
  { id: 'test-rm', fn(t: number, u: number) { keSky('rm'); keAt(KE.bobH, keRm(-0.4, 0.62, 0.45), 0, { t, sit: 1, smile: 1, aR: [0.6, 0.2, 0.7] }); keAt(KE.kel, keRm(0.5, 0, 0.9), -1.2, { t, happy: 1 }); keLook(keRm(2.0, 1.7, 3.8), keRm(-0.1, 1.0, 0.4), 42, t); } },
];
keShots(KE_TESTS as any[], (t, u, shot: any, s) => { keRest(t); shot.fn(t, u, s); });
