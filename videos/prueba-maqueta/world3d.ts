// Miniature diorama test (PM): clay characters in a cardboard world, tilt-shift. Built from the quality test: rounded "toy" characters with big glossy eyes, textured marble court, gold coins, rounded blue blocks.
// Every name starts with "pm".
const PM: any = {};
const pmFr = (x: number) => x - Math.floor(x);
const pmE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const pmHex = (c: string) => [1, 3, 5].map((i) => Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2).toFixed(4)).join(', ');
// a box with truly rounded edges and corners (radius r), smooth normals
const pmRoundGeo = (w: number, h: number, d: number, r: number, seg = 5) => { const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(p3Clamp(v.x, -hx, hx), p3Clamp(v.y, -hy, hy), p3Clamp(v.z, -hz, hz)); v.sub(c).normalize().multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('normal'); const m = (THREE as any).BufferGeometryUtils?.mergeVertices ? (THREE as any).BufferGeometryUtils.mergeVertices(g) : g; m.computeVertexNormals(); return m as THREE.BufferGeometry; };
const pmMesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const pmRound = (w: number, h: number, d: number, r: number, m: THREE.Material) => pmMesh(pmRoundGeo(w, h, d, r), m);
const pmCap = (r: number, len: number, m: THREE.Material) => pmMesh(new THREE.CapsuleGeometry(r, len, 8, 20), m);
const pmBall = (r: number, m: THREE.Material, sx = 1, sy = 1, sz = 1) => { const o = pmMesh(new THREE.SphereGeometry(r, 32, 24), m); o.scale.set(sx, sy, sz); return o; };
// ---- materials with real surface: fabric weave, skin with soft variation, marble veins, fluted columns, polished gold, glossy plastic
// CLAY (plasticine): matte with a soft sheen, broad thumb smudges, faint fingerprint whorls and fine grain
const pmClayCore = (c: string, groove = '0.0') => `
  vec3 q = mod(p3World, 8.0); vec2 u2 = q.xy * 1.0 + q.zy * 0.8 + q.xz * 0.6; float sm = p3F(u2 * 5.0); float gr = p3N(u2 * 110.0);
  vec2 fc = fract(u2 * 2.2) - 0.5; float whorl = sin(length(fc) * 170.0 + p3N(u2 * 3.0) * 6.0) * smoothstep(0.32, 0.05, length(fc)) * step(0.62, p3H1(floor(u2 * 2.2)));
  float gv = ${groove}; diffuseColor.rgb = vec3(${pmHex(c)}) * (0.92 + 0.1 * sm) * (1.0 - 0.06 * gv); p3Ht = sm * 1.0 + gr * 0.12 + whorl * 0.18 - gv * 0.6;`;
const pmClayM = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.62, sheen: 0.5, sheenColor: new THREE.Color('#fff2e6'), sheenRoughness: 0.5, clearcoat: 0.06, clearcoatRoughness: 0.6 } as any);
const pmCloth = (c: string, key = c) => p3Shader(pmClayM(), 'pm-clay-' + key, { bump: 0.0035, color: pmClayCore(c) });
const pmSkin = (c: string) => p3Shader(pmClayM(), 'pm-skin-' + c, { bump: 0.003, color: pmClayCore(c) });
const pmPlastic = (c: string, r = 0.35) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.6, clearcoatRoughness: 0.25 } as any);
const pmHairM = (c: string) => p3Shader(pmClayM(), 'pm-hair-' + c, { bump: 0.006, color: pmClayCore(c, 'pow(abs(sin((q.x + q.z) * 46.0 + q.y * 9.0 + p3N(q.xy * 6.0) * 3.0)), 6.0)') });
const pmMarble = (base: string, key: string, scale = 1.0) => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.2 } as any), 'pm-marble-' + key, { bump: 0.002, color: `
  vec3 q = mod(p3World, 24.0) * ${scale.toFixed(2)}; float n = p3F(q.xz * 0.6 + q.y * 0.4); float vein = 1.0 - smoothstep(0.0, 0.05, abs(sin((q.x + q.z) * 1.3 + n * 7.0 + q.y * 0.8)));
  float tile = max(smoothstep(0.985, 1.0, fract(q.x / 2.0)), smoothstep(0.985, 1.0, fract(q.z / 2.0)));
  diffuseColor.rgb = vec3(${pmHex(base)}) * (0.92 + 0.08 * n) * (1.0 - 0.22 * vein) * (1.0 - 0.25 * tile); p3Ht = -tile + vein * 0.2;` });
const pmColumnM = () => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.4, clearcoat: 0.2 } as any), 'pm-column', { bump: 0.03, color: `
  float a = atan(p3Pos.z, p3Pos.x); float fl = pow(abs(cos(a * 9.0)), 0.5); float n = p3F(mod(p3World.xy, 24.0) * 0.8);
  diffuseColor.rgb = vec3(0.86, 0.78, 0.64) * (0.86 + 0.14 * fl) * (0.95 + 0.06 * n); p3Ht = fl;` });
const pmGold = () => PM.goldM = PM.goldM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38, metalness: 1 }), 'pm-gold', { bump: 0.01, roughness: 'roughnessFactor = mix(0.18, 0.4, p3Rough);', color: `
  float a = atan(p3Pos.z, p3Pos.x); float rim = step(0.55, length(p3Pos.xz)) * (0.5 + 0.5 * sin(a * 120.0)); float n = p3N(p3Pos.xz * 25.0);
  diffuseColor.rgb = vec3(1.0, 0.74, 0.28) * (0.9 + 0.12 * n); p3Rough = n; p3Ht = rim * 0.0;` });
const pmBlockM = (c: string) => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 } as any), 'pm-block-' + c, { bump: 0.0006, color: `
  float g = clamp(p3Pos.y * 0.3 + 0.6, 0.0, 1.0); diffuseColor.rgb = vec3(${pmHex(c)}) * (0.82 + 0.22 * g); p3Ht = p3N(p3Pos.xy * 80.0);` });
const pmGlossBlack = () => PM.gb = PM.gb || new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 } as any);
const pmWhiteEye = () => PM.we = PM.we || new THREE.MeshPhysicalMaterial({ color: '#fbfbf8', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 } as any);
const pmShine = () => PM.sh = PM.sh || new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
// ---- CARDBOARD look for the set and props: painted kraft card with fibres, specks and soft warping; the cut edges show bare kraft with the corrugated flutes
const PM_KRAFT = 'vec3(0.36, 0.19, 0.075)';
const pmCardCore = (base: string) => `
  vec3 q = mod(p3World, 16.0); vec2 pm2 = q.xz + q.xy + q.zy * 0.7; float fib = p3F(pm2 * 9.0) * 0.6 + p3N(pm2 * 60.0) * 0.4; float blot = p3F(pm2 * 2.2);
  float speck = step(0.965, p3H1(floor(pm2 * 120.0))); float wr = p3F(pm2 * 0.9); float rib = 0.5 + 0.5 * sin((q.x + q.z) * 34.0 + q.y * 0.0);
  vec3 kraft = ${PM_KRAFT} * (0.86 + 0.28 * fib); vec3 paint = vec3(${pmHex(base)}) * (0.88 + 0.16 * fib) * (0.93 + 0.12 * blot);
  paint = mix(paint, kraft, 0.06 + 0.1 * smoothstep(0.55, 0.8, fib)) * (1.0 - 0.2 * speck);`;
const pmCardM = () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 });
// a box-like piece of size (w,h,d): edge band where two faces meet = bare kraft with flutes
const pmCard = (base: string, w: number, h: number, d: number, bw = 0.035) => p3Shader(pmCardM(), `pm-card-${base}-${w}-${h}-${d}`, { bump: 0.02, color: `${pmCardCore(base)}
  vec3 H = vec3(${(w / 2).toFixed(3)}, ${(h / 2).toFixed(3)}, ${(d / 2).toFixed(3)}); vec3 dd = H - abs(p3Pos); float mn = min(dd.x, min(dd.y, dd.z)), mx = max(dd.x, max(dd.y, dd.z)); float sec = dd.x + dd.y + dd.z - mn - mx;
  float edge = 1.0 - smoothstep(${(bw * 0.75).toFixed(3)}, ${bw.toFixed(3)}, sec); float line = (1.0 - smoothstep(0.0, 0.006, abs(sec - ${(bw * 0.9).toFixed(3)})));
  diffuseColor.rgb = mix(paint, kraft * 1.35, edge) * (1.0 - 0.35 * line); p3Ht = fib * 0.3 + wr * 0.8 + rib * 0.12 * (1.0 - edge) - line * 0.5;` });
// a flat cut-out slab (extruded shape lying flat): painted top, bare kraft sides below topY
const pmSlab = (base: string, topY: number) => p3Shader(pmCardM(), `pm-slab-${base}-${topY}`, { bump: 0.02, color: `${pmCardCore(base)}
  float edge = 1.0 - smoothstep(${(topY - 0.035).toFixed(3)}, ${(topY - 0.012).toFixed(3)}, p3Pos.y); float flute = 0.5 + 0.5 * sin((p3Pos.x + p3Pos.z) * 260.0);
  diffuseColor.rgb = mix(paint, kraft * (1.0 + 0.3 * flute), edge); p3Ht = fib * 0.3 + wr * 0.8 + rib * 0.15 * (1.0 - edge) - edge * flute * 0.3;` });
// a cardboard tube (spiral-wound paper, like a poster tube) of radius r, half-height y; the cut rims are bare kraft
const pmTube = (base: string, r: number, y: number, bw = 0.04) => p3Shader(pmCardM(), `pm-tube-${base}-${r}-${y}`, { bump: 0.015, color: `${pmCardCore(base)}
  float a = atan(p3Pos.z, p3Pos.x) / 6.2832; float seam = smoothstep(0.965, 1.0, fract(a + p3Pos.y * ${(0.6 / r).toFixed(3)}));
  float edge = 1.0 - smoothstep(${(bw * 0.6).toFixed(3)}, ${bw.toFixed(3)}, ${y.toFixed(3)} - abs(p3Pos.y)); float ring = 0.5 + 0.5 * sin(length(p3Pos.xz) * 160.0);
  diffuseColor.rgb = mix(paint * (1.0 - 0.25 * seam), kraft * (1.05 + 0.3 * ring), edge); p3Ht = fib * 0.3 + wr * 0.6 - seam * 0.8 - edge * ring * 0.3;` });
// the floor: big painted cardboard sheets laid side by side, with taped seams
const pmCardFloor = (base: string) => p3Shader(pmCardM(), 'pm-cfloor-' + base, { bump: 0.02, color: `${pmCardCore(base)}
  vec2 g = mod(p3World.xz, 64.0) / vec2(3.0, 2.2); float sx = abs(fract(g.x) - 0.5), sz = abs(fract(g.y + floor(g.x) * 0.5) - 0.5);
  float gap = 1.0 - smoothstep(0.494, 0.499, max(sx, sz)); float tape = step(0.48, sx) * step(0.25, abs(fract(g.y * 2.0) - 0.5)) * 0.0;
  diffuseColor.rgb = mix(kraft * 0.5, paint, gap); p3Ht = fib * 0.3 + wr * 1.0 + rib * 0.25 - (1.0 - gap);` });
// a cardboard coin: disc painted gold (a bit of metallic paint shine), the rim bare kraft with flutes
const pmCardCoin = () => PM.coinM = PM.coinM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.3 }), 'pm-ccoin', { bump: 0.01, color: `${pmCardCore('#f2c044')}
  float rim = smoothstep(0.585, 0.6, length(p3Pos.xz)); float flute = 0.5 + 0.5 * sin(atan(p3Pos.z, p3Pos.x) * 150.0); float ring = smoothstep(0.42, 0.44, length(p3Pos.xz)) * (1.0 - smoothstep(0.46, 0.48, length(p3Pos.xz)));
  float cut = smoothstep(0.03, 0.05, abs(p3Pos.y)) * rim; diffuseColor.rgb = mix(mix(paint * (1.0 - 0.25 * ring), paint * (0.75 + 0.3 * flute), rim), kraft * 1.2, cut); p3Ht = fib * 0.2 - ring * 0.6 - rim * flute * 0.5;` });
// ---- an eye: glossy white, big coloured iris, pupil, two catch-lights. look() moves iris; blink() closes the lid
const pmEye = (iris: string, skin: THREE.Material, R = 0.105) => { const g = new THREE.Group();
  const white = pmBall(R, pmWhiteEye(), 1, 1.12, 0.55); const ig = new THREE.Group(); const ir = pmMesh(new THREE.CircleGeometry(R * 0.68, 32), new THREE.MeshPhysicalMaterial({ color: iris, roughness: 0.2, clearcoat: 1 } as any));
  const rimT = p3Paint(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const irRim = new THREE.Mesh(new THREE.CircleGeometry(R * 0.68, 32), new THREE.MeshBasicMaterial({ map: rimT, transparent: true })); irRim.position.z = 0.0004;
  const pu = new THREE.Mesh(new THREE.CircleGeometry(R * 0.34, 28), new THREE.MeshBasicMaterial({ color: '#070707' })); pu.position.z = 0.0008;
  const s1 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.17, 20), pmShine()); s1.position.set(R * 0.22, R * 0.26, 0.0012); const s2 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.08, 16), pmShine()); s2.position.set(-R * 0.2, -R * 0.2, 0.0012);
  ig.add(ir, irRim, pu, s1, s2); ig.position.z = R * 0.55 + 0.002; ig.scale.y = 1.08;
  const lid = pmBall(R * 1.06, skin, 1, 1.15, 0.6); lid.scale.y = 0.001; lid.visible = false;
  g.add(white, ig, lid);
  return Object.assign(g, { look(x: number, y: number) { ig.position.x = x * R * 0.25; ig.position.y = y * R * 0.22; }, blink(k: number) { lid.visible = k > 0.02; lid.scale.y = 1.15 * k; lid.position.y = (1 - k) * R * 0.6; } }); };
// ---- the cast: a chibi "toy" figure: big rounded head (≈ 40 % of height), big eyes, brows, small smile, blush, hair, capsule limbs.
// o: { skin, hair, iris, top, bottom, shoes, tie?, glasses?, dress?, hairStyle: 'short' | 'long' }. pose({ t, look:[x,y], turn, nod, armR, armL, smile, open, brow, blink, walk })
const pmPerson = (o: any) => { const g = new THREE.Group(), skin = pmSkin(o.skin), hairM = pmHairM(o.hair), top = pmCloth(o.top), bottom = pmCloth(o.bottom), shoes = pmCloth(o.shoes || '#2a1c14');
  const hipY = 0.62; const legs = [-1, 1].map((sx) => { const L = new THREE.Group(); L.position.set(sx * 0.11, hipY, 0); const th = pmCap(0.085, 0.34, o.dress ? skin : bottom); th.position.y = -0.24; const sh = pmRound(0.19, 0.12, 0.3, 0.05, shoes); sh.position.set(0, -0.56, 0.05); L.add(th, sh); g.add(L); return L; });
  const torso = new THREE.Group(); torso.position.y = hipY; g.add(torso);
  const body = o.dress ? pmMesh(new THREE.CylinderGeometry(0.2, 0.34, 0.68, 28), top) : pmRound(0.46, 0.56, 0.3, 0.13, top); body.position.y = o.dress ? 0.27 : 0.3; torso.add(body);
  if (!o.dress) { const shirt = pmRound(0.14, 0.26, 0.04, 0.02, pmCloth('#f6f3ec')); shirt.position.set(0, 0.44, 0.145); torso.add(shirt);
    [-1, 1].forEach((sx) => { const lap = pmRound(0.09, 0.3, 0.03, 0.015, top); lap.position.set(sx * 0.085, 0.42, 0.155); lap.rotation.z = sx * 0.35; torso.add(lap); });
    if (o.tie) { const tie = pmRound(0.06, 0.24, 0.025, 0.01, pmPlastic(o.tie, 0.5)); tie.position.set(0, 0.4, 0.17); torso.add(tie); }
    [0.22, 0.12].forEach((y) => { const b = pmBall(0.016, pmPlastic('#d8c08a', 0.3)); b.position.set(0.0, y, 0.155); torso.add(b); }); }
  else { const belt = pmMesh(new THREE.TorusGeometry(0.205, 0.022, 10, 32), pmPlastic(o.belt || '#5a3a1a')); belt.rotation.x = Math.PI / 2; belt.position.y = 0.48; torso.add(belt); }
  const arms = [-1, 1].map((sx) => { const A = new THREE.Group(); A.position.set(sx * 0.27, 0.5, 0); const up = pmCap(0.068, 0.22, top); up.position.y = -0.15; const fo = new THREE.Group(); fo.position.y = -0.3; const lo = pmCap(0.062, 0.18, top); lo.position.y = -0.1;
    const hand = pmBall(0.075, skin, 1, 1.05, 0.85); hand.position.y = -0.25; const th = pmCap(0.026, 0.05, skin); th.position.set(-sx * 0.055, -0.22, 0.03); th.rotation.z = sx * 0.6; fo.add(lo, hand, th); A.add(up, fo); torso.add(A); return Object.assign(A, { fo }); });
  const head = new THREE.Group(); head.position.y = 0.62; torso.add(head); const neck = pmCap(0.07, 0.05, skin); neck.position.y = -0.02; head.add(neck);
  const H = 0.62; const skull = pmRound(H * 0.98, H, H * 0.92, 0.25, skin); skull.position.y = H / 2 + 0.03; head.add(skull);
  const ears = [-1, 1].map((sx) => { const e = pmBall(0.07, skin, 0.5, 1, 0.8); e.position.set(sx * H * 0.49, H * 0.5, 0); head.add(e); return e; });
  const fz = H * 0.46 + 0.005, ey = H * 0.5; const eyes = [-1, 1].map((sx) => { const e = pmEye(o.iris || '#5a3a20', skin); e.position.set(sx * 0.125, ey, fz - 0.035); head.add(e); return e; });
  const brows = [-1, 1].map((sx) => { const b = pmRound(0.12, 0.03, 0.03, 0.014, pmHairM(o.brow || o.hair)); b.position.set(sx * 0.125, ey + 0.16, fz + 0.005); head.add(b); return b; });
  const nose = pmBall(0.035, skin, 1.1, 0.9, 0.9); nose.position.set(0, ey - 0.09, fz + 0.01); head.add(nose);
  const smileG = new THREE.TorusGeometry(0.045, 0.011, 8, 24, Math.PI); const mouth = pmMesh(smileG, new THREE.MeshStandardMaterial({ color: '#4a1a1a', roughness: 0.5 })); mouth.rotation.z = Math.PI; mouth.position.set(0, ey - 0.155, fz + 0.002); head.add(mouth);
  const open = pmBall(0.038, new THREE.MeshStandardMaterial({ color: '#3a0e12', roughness: 0.6 }), 1.1, 0.9, 0.4); open.position.set(0, ey - 0.17, fz - 0.005); open.visible = false; head.add(open);
  const blushT = p3Paint(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,120,120,0.55)'); gr.addColorStop(1, 'rgba(255,120,120,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  [-1, 1].forEach((sx) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), new THREE.MeshBasicMaterial({ map: blushT, transparent: true, depthWrite: false })); b.position.set(sx * 0.2, ey - 0.11, fz + 0.004); head.add(b); });
  // hair: rounded cap + front fringe pieces (+ long back for 'long')
  const cap = pmRound(H * 1.04, H * 0.42, H * 0.98, 0.2, hairM); cap.position.set(0, H * 0.86, -0.02); head.add(cap);
  [[-0.17, 0.12, 0.3], [0.02, 0.15, -0.2], [0.19, 0.11, -0.45]].forEach(([x, s, rz]) => { const f = pmBall(s, hairM, 1.3, 0.75, 0.6); f.position.set(x, H * 0.84, fz - 0.04); f.rotation.z = rz; head.add(f); });
  if (o.hairStyle === 'long') { const back = pmRound(H * 1.02, H * 0.9, 0.2, 0.09, hairM); back.position.set(0, H * 0.45, -H * 0.42); head.add(back); [-1, 1].forEach((sx) => { const s = pmRound(0.12, H * 0.75, 0.32, 0.06, hairM); s.position.set(sx * H * 0.5, H * 0.5, -0.08); head.add(s); }); }
  if (o.cap) { const cm = pmCloth(o.cap); const crown = pmRound(H * 1.14, H * 0.32, H * 1.06, 0.12, cm); crown.position.set(0, H * 0.98, -0.01); const band = pmRound(H * 1.12, 0.08, H * 1.04, 0.035, pmCloth('#8a1d1d')); band.position.set(0, H * 0.84, -0.01);
    const visor = pmRound(H * 0.7, 0.03, 0.2, 0.012, pmCloth('#1a1a14')); visor.position.set(0, H * 0.8, H * 0.53); visor.rotation.x = 0.25; const star = pmBall(0.03, pmPlastic('#d8b040', 0.3)); star.position.set(0, H * 0.9, H * 0.54); head.add(crown, band, visor, star); }
  if (o.glasses) { const gm = pmPlastic(o.glasses, 0.3); [-1, 1].forEach((sx) => { const r = pmMesh(new THREE.TorusGeometry(0.1, 0.013, 10, 32), gm); r.position.set(sx * 0.125, ey, fz + 0.03); head.add(r); }); const br = pmCap(0.01, 0.04, gm); br.rotation.z = Math.PI / 2; br.position.set(0, ey + 0.01, fz + 0.035); head.add(br); }
  const drop = pmBall(0.028, PM.dropM = PM.dropM || new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transmission: 0.9, thickness: 0.05, ior: 1.33, clearcoat: 1 } as any), 0.8, 1.2, 0.6); drop.position.set(0.24, H * 0.72, fz - 0.06); drop.visible = false; head.add(drop);
  return Object.assign(g, { pose(p: any = {}) { const t = p.t || 0, br = Math.sin(t * 2.1) * 0.006, walk = p.walk || 0, ph = t * 7;
    torso.position.y = hipY + br + Math.abs(Math.sin(ph)) * 0.03 * walk; torso.rotation.set(0, Math.sin(ph) * 0.06 * walk, 0);
    legs[0].rotation.x = Math.sin(ph) * 0.5 * walk; legs[1].rotation.x = -Math.sin(ph) * 0.5 * walk;
    head.rotation.set((p.nod || 0) + Math.sin(t * 1.1) * 0.02, (p.turn || 0) + Math.sin(t * 0.7) * 0.03, Math.sin(t * 0.9) * 0.02 + (p.tilt || 0));
    const [lx, ly] = p.look || [0, 0]; eyes.forEach((e) => { e.look(lx, ly); e.blink(p.blink || 0); });
    const bw = p.brow || 0; brows.forEach((b, i) => { b.position.y = ey + 0.16 + bw * 0.04; b.rotation.z = (i ? -1 : 1) * bw * 0.15; });
    drop.visible = !!p.sweat; mouth.visible = !p.open; open.visible = !!p.open; mouth.scale.set(1 + (p.smile || 0) * 0.15, 0.7 + (p.smile || 0) * 0.3, 1);
    const ar = p.armR || [0, 0, 0], al = p.armL || [0, 0, 0];
    arms[1].rotation.set(-ar[0] - Math.sin(ph) * 0.4 * walk, 0, 0.12 + ar[1]); arms[1].fo.rotation.x = -ar[2]; arms[0].rotation.set(-al[0] + Math.sin(ph) * 0.4 * walk, 0, -0.12 - al[1]); arms[0].fo.rotation.x = -al[2]; } }); };
// ---- captions and signs drawn as static overlays (for stills) in the db_curious style
const pmStyle = () => { if (document.getElementById('pm-style')) return; const st = document.createElement('style'); st.id = 'pm-style';
  st.textContent = `.label, .title { display: none !important; }
  .pm-c { position:absolute; left:60px; width:960px; top:1080px; text-align:center; font:700 84px/1.1 Fredoka, sans-serif; color:#fff; -webkit-text-stroke:12px #1a1c26; paint-order:stroke fill; text-shadow:0 6px 0 #1a1c26, 0 12px 24px rgba(0,0,0,0.35); }
  .pm-c span { display:inline-block; margin:0 12px; } .pm-c span.on { color:#ffd21f; }
  .pm-l { position:absolute; left:0; width:1080px; text-align:center; font:400 128px/1 'Lilita One', Fredoka, sans-serif; color:#ffd21f; -webkit-text-stroke:15px #14234a; paint-order:stroke fill; text-shadow:0 9px 0 #14234a, 0 16px 30px rgba(0,0,0,0.3); }`; document.head.appendChild(st); };
const pmCaption = (w: World, words: string[], on: number) => { pmStyle(); const e = document.createElement('div'); e.className = 'pm-c'; e.innerHTML = words.map((x, i) => `<span class="${i === on ? 'on' : ''}">${x}</span>`).join(''); w.titles.appendChild(e); };
const pmSign = (w: World, txt: string, top = 300, size = 128) => { pmStyle(); const e = document.createElement('div'); e.className = 'pm-l'; e.style.cssText = `top:${top}px; font-size:${size}px`; e.textContent = txt; w.titles.appendChild(e); };
// ---- the set
const PM_COLS = 7, PM_ROWS = 5, PM_N = 34;
const pmInit = (w: World) => {
  if (PM.st) return PM.st;
  const st = PM.st = p3Stage(w, { ratio: 1.5, finish: { sat: 1.08, curve: 0.38, vignette: 0.45, grain: 0.006 }, far: 400 }), scene = st.scene;
  scene.background = new THREE.Color('#d9b88a'); scene.fog = new THREE.Fog('#d9b88a', 24, 70); scene.environmentIntensity = 0.7; w.renderer.toneMappingExposure = 0.88;
  PM.hemiL = new THREE.HemisphereLight('#fff0d8', '#9a7a52', 0.85); scene.add(PM.hemiL);
  const sun = PM.sunL = new THREE.DirectionalLight('#fff0d6', 3.0); sun.position.set(-7, 13, 9); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6; scene.add(sun);
  const rim = PM.rim = new THREE.DirectionalLight('#cfe0ff', 2.2); rim.position.set(6, 6, -10); scene.add(rim);
  const fill = PM.fillL = new THREE.PointLight('#ffd9b0', 6, 20, 1.5); fill.position.set(4, 3, 6); scene.add(fill);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), pmCardFloor('#c4925e')); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ST = '#e9d2a6'; const cb = (w: number, h: number, d: number, r: number, c = ST) => pmRound(w, h, d, r, pmCard(c, w, h, d));
  const plinth = cb(28, 0.7, 4, 0.03); plinth.position.set(0, 0.35, -9); scene.add(plinth); const step = cb(28, 0.24, 0.8, 0.02); step.position.set(0, 0.12, -6.7); scene.add(step);
  const colM = pmTube('#cf9f68', 0.45, 3.5); for (let i = 0; i < 10; i++) { const x = -11.25 + i * 2.5; const c = pmMesh(new THREE.CylinderGeometry(0.45, 0.45, 7, 40, 1), colM); c.position.set(x, 4.2, -9);
    const base = cb(1.2, 0.35, 1.2, 0.02); base.position.set(x, 0.88, -9); const capi = cb(1.25, 0.35, 1.25, 0.02); capi.position.set(x, 7.85, -9); scene.add(c, base, capi); }
  const roof = cb(28, 1.0, 4.2, 0.03); roof.position.set(0, 8.5, -9); scene.add(roof);
  // the company: blue painted cardboard boxes, a printed name on the front
  const bg = pmRoundGeo(0.88, 1.7, 0.88, 0.02, 2); const bm = [pmCard('#2358b8', 0.88, 1.7, 0.88), pmCard('#1d4ca6', 0.88, 1.7, 0.88)]; PM.blocks = []; for (let i = 0; i < PM_N; i++) { const b = pmMesh(bg, bm[i % 3 ? 0 : 1]); scene.add(b); PM.blocks.push(b); }
  const nameT = p3Paint(1024, 256, (c) => { c.font = "400 150px 'Lilita One', Fredoka, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 24; c.strokeStyle = '#14234a'; c.strokeText('LA EMPRESA', 512, 135); c.fillStyle = '#ffd21f'; c.fillText('LA EMPRESA', 512, 135); });
  nameT.colorSpace = THREE.SRGBColorSpace; nameT.anisotropy = 8; PM.name = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: nameT, transparent: true, toneMapped: false })); scene.add(PM.name);
  // gavel: cardboard tubes, painted brown, gold paper bands
  PM.gavel = new THREE.Group(); const gh = pmMesh(new THREE.CylinderGeometry(0.34, 0.34, 1.1, 40), pmTube('#8a4a24', 0.34, 0.55)); gh.position.x = -2.4;
  [-0.36, 0.36].forEach((y) => { const b = pmMesh(new THREE.CylinderGeometry(0.355, 0.355, 0.1, 40), pmTube('#e0a83a', 0.355, 0.05, 0.02)); b.position.set(-2.4, y, 0); PM.gavel.add(b); });
  const hd = pmMesh(new THREE.CylinderGeometry(0.085, 0.085, 2.4, 20), pmTube('#9a5a2c', 0.085, 1.2)); hd.rotation.z = Math.PI / 2; hd.position.x = -1.2; PM.gavel.add(gh, hd); scene.add(PM.gavel);
  // cardboard coins
  PM.coins = []; const coinG = new THREE.CylinderGeometry(0.6, 0.6, 0.11, 64); for (let i = 0; i < 40; i++) { const c = pmMesh(coinG, pmCardCoin()); scene.add(c); PM.coins.push(c); }
  // the cast
  PM.man = pmPerson({ skin: '#f1cfae', hair: '#5a3420', iris: '#4a2e1a', top: '#22242e', bottom: '#22242e', shoes: '#1a1210', tie: '#c0262e' }); scene.add(PM.man);
  PM.girl = pmPerson({ skin: '#e8b98f', hair: '#8a5a32', iris: '#3a6a3a', top: '#f2c63a', bottom: '#f2c63a', dress: true, belt: '#7a4a22', shoes: '#c98a5a', glasses: '#2a1a12', hairStyle: 'long' }); scene.add(PM.girl);
  PM.rep = pmPerson({ skin: '#a8714a', hair: '#1c1410', iris: '#2a1a10', top: '#2f6fb0', bottom: '#3a3a44', shoes: '#2a1c14', hairStyle: 'long' }); scene.add(PM.rep);
  return st;
};
const pmWall = (k: number, c: Vec3 = [0, 0, 0]) => { PM.blocks.forEach((b: THREE.Mesh, i: number) => { const col = i % PM_COLS, row = Math.floor(i / PM_COLS);
  const x0 = (col - (PM_COLS - 1) / 2) * 0.9, z0 = (row - (PM_ROWS - 1) / 2) * 0.9; const u = p3Smooth(p3Clamp(k * 1.6 - pmFr(i * 0.618) * 0.6)); const x1 = (col - (PM_COLS - 1) / 2) * 1.75, z1 = (row - (PM_ROWS - 1) / 2) * 1.75; b.visible = true;
  b.position.set(c[0] + p3Lerp(x0, x1, u), c[1] + 0.85 + Math.sin(u * Math.PI) * 0.9, c[2] + p3Lerp(z0, z1, u)); b.rotation.set(Math.sin(u * Math.PI) * (pmFr(i * 0.37) - 0.5) * 0.6, (pmFr(i * 0.71) - 0.5) * 0.25 * u, 0); });
  PM.name.position.set(c[0], c[1] + 0.95, c[2] + 2.5 * 0.9 + 0.02); PM.name.visible = k < 0.3; };
const pmGavel = (k: number, p: Vec3) => { PM.gavel.visible = true; PM.gavel.position.set(...p); PM.gavel.rotation.set(0, 0, -1.0 * (1 - k)); };
const pmCoins = (n: number, p: Vec3) => PM.coins.forEach((c: THREE.Mesh, i: number) => { const f = p3Clamp(n - i); c.visible = f > 0; c.position.set(p[0] + (pmFr(i * 0.57) - 0.5) * 0.05, p[1] + 0.055 + i * 0.112 + (1 - f) * 0.8, p[2] + (pmFr(i * 0.31) - 0.5) * 0.05); c.rotation.y = i * 0.7; });
const pmAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
const pmRest = () => { PM.blocks.forEach((b: any) => (b.visible = false)); PM.name.visible = false; PM.gavel.visible = false; PM.coins.forEach((c: any) => (c.visible = false)); [PM.man, PM.girl, PM.rep].forEach((p) => (p.visible = false)); };
const pmLook = (pos: Vec3, target: Vec3, fov = 38) => PM.st.look(pos, target, fov, 0);
const pmShots = <S extends { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }>(shots: S[]) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = pmInit(w); w.present = () => st.render(); pmStyle(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); pmRest(); shot.fn(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), w.s); }; } };
  defineVisuals(V); };
// ======== MINIATURE additions: tilt-shift finish, paper clouds, the bunker (x 60), the cardboard world map (x 120), the sunrise landscape (x 180)
const PM_BK: Vec3 = [60, 0, 0], PM_MP: Vec3 = [120, 0, 0], PM_SN: Vec3 = [180, 0, 0];
const pmAdd = (a: Vec3, x: number, y: number, z: number): Vec3 => [a[0] + x, a[1] + y, a[2] + z];
// tilt-shift blur: sharp horizontal band around uFocus (screen y 0..1), blur grows above and below it
const PM_TILT = { uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2(1, 0) }, uFocus: { value: 0.45 }, uBand: { value: 0.14 }, uMax: { value: 7 }, uRes: { value: new THREE.Vector2(1620, 2880) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uDir, uRes; uniform float uFocus, uBand, uMax; varying vec2 vUv;
    void main() { float b = uMax * smoothstep(uBand, uBand + 0.32, abs(vUv.y - uFocus)); vec2 st = uDir * b / uRes; vec4 c = vec4(0.0);
      float w[5]; w[0] = 0.227; w[1] = 0.195; w[2] = 0.122; w[3] = 0.054; w[4] = 0.016; c += texture2D(tDiffuse, vUv) * w[0];
      for (int i = 1; i < 5; i++) { c += texture2D(tDiffuse, vUv + st * float(i)) * w[i]; c += texture2D(tDiffuse, vUv - st * float(i)) * w[i]; } gl_FragColor = c; }` };
const pmTilt = (focus: number, band = 0.14, max = 7) => { PM.tilts.forEach((p: any) => { p.uniforms.uFocus.value = focus; p.uniforms.uBand.value = band; p.uniforms.uMax.value = max; }); };
// a paper cloud: puffy flat outline cut from card, white painted front, kraft edge, on a thin stick
const pmCloudGeo = (w: number) => { const sh = new THREE.Shape(); const n = 5; sh.moveTo(-w / 2, 0); for (let i = 0; i < n; i++) { const x0 = -w / 2 + (i / n) * w, x1 = -w / 2 + ((i + 1) / n) * w, r = (x1 - x0) * (0.75 + 0.35 * ((i * 7) % 3) / 2); sh.absarc((x0 + x1) / 2, 0, (x1 - x0) / 2, Math.PI, 0, true); if (i === 1 || i === 3) sh.lineTo(x1, 0); void r; }
  sh.lineTo(w / 2, -0.15 * w / 3); sh.lineTo(-w / 2, -0.15 * w / 3); sh.lineTo(-w / 2, 0); return new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 16 }); };
const pmCloud = (w: number) => { const g = new THREE.Group(); const c = pmMesh(pmCloudGeo(w), pmCard('#f7f3ea', w, w * 0.4, 0.07, 0.02)); const stick = pmMesh(new THREE.CylinderGeometry(0.015, 0.015, 3, 6), pmTube('#c89a62', 0.015, 1.5)); stick.position.y = -1.5; g.add(c, stick); return g; };
// a cardboard box room of size (w, h, d) open to the front
const pmRoom = (c: Vec3, w: number, h: number, d: number, wall: string, floor: string) => { const g = new THREE.Group(); g.position.set(...c);
  const fl = pmRound(w, 0.08, d, 0.01, pmCard(floor, w, 0.08, d)); fl.position.y = -0.04; const bk = pmRound(w, h, 0.08, 0.01, pmCard(wall, w, h, 0.08)); bk.position.set(0, h / 2, -d / 2);
  const l = pmRound(0.08, h, d, 0.01, pmCard(wall, 0.08, h, d)); l.position.set(-w / 2, h / 2, 0); const r = l.clone(); r.position.x = w / 2; g.add(fl, bk, l, r); return g; };
const pmGlowTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => { const t = p3Paint(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const pmInit2 = (w: World) => { if (PM.st2) return; PM.st2 = true; const st = PM.st, scene = st.scene, r = w.renderer;
  // own composer: scene -> tilt-shift H -> tilt-shift V -> output -> grade
  const comp = PM.comp = new THREE.EffectComposer(r, new THREE.WebGLRenderTarget(1080 * 1.5, 1920 * 1.5, { type: THREE.HalfFloatType, samples: 4 })); comp.setPixelRatio(1.5); comp.setSize(1080, 1920);
  comp.addPass(new THREE.RenderPass(scene, st.cam)); PM.tilts = [new THREE.Vector2(1, 0), new THREE.Vector2(0, 1)].map((d) => { const p = new THREE.ShaderPass({ ...PM_TILT, uniforms: THREE.UniformsUtils.clone(PM_TILT.uniforms) }); p.uniforms.uDir.value = d; comp.addPass(p); return p; });
  comp.addPass(new THREE.OutputPass()); const gr = new THREE.ShaderPass({ ...P3_GRADE, uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uSat: { value: 1.12 }, uCurve: { value: 0.4 }, uVig: { value: 0.75 }, uGrain: { value: 0.008 }, uRed: { value: 0 }, uGray: { value: 0 } } }); comp.addPass(gr);
  // ---- the bunker: dark green-grey cardboard room, consoles, the big screen
  scene.add(pmRoom(PM_BK, 9, 4.4, 6, '#4f5f57', '#5a5248'));
  PM.scrT = pmGlowTex(1024, 560, (c) => { c.fillStyle = '#120404'; c.fillRect(0, 0, 1024, 560); c.strokeStyle = '#ff3a2a'; c.lineWidth = 10; c.strokeRect(20, 20, 984, 520); c.globalAlpha = 0.35; c.strokeStyle = '#ff5a3a'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(40, 60 + i * 55); c.lineTo(984, 60 + i * 55); c.stroke(); } c.globalAlpha = 1; c.font = "400 130px 'Lilita One', Fredoka, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff4a32'; c.fillText('LANZAMIENTO', 512, 250);
    c.font = "700 54px Fredoka, sans-serif"; c.fillText('FIABILIDAD: ALTA', 512, 410); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.5), new THREE.MeshBasicMaterial({ map: PM.scrT, toneMapped: false })); scr.position.copy(new THREE.Vector3(...pmAdd(PM_BK, 0, 2.6, -2.9))); scene.add(scr);
  const frame = pmRound(4.9, 2.8, 0.12, 0.03, pmCard('#2a302c', 4.9, 2.8, 0.12)); frame.position.copy(new THREE.Vector3(...pmAdd(PM_BK, 0, 2.6, -2.98))); scene.add(frame);
  PM.scrGlow = new THREE.PointLight('#ff3a2a', 30, 12, 1.6); PM.scrGlow.position.set(...pmAdd(PM_BK, 0, 2.6, -1.8)); scene.add(PM.scrGlow);
  PM.alarm = new THREE.PointLight('#ff2a1a', 0, 14, 1.4); PM.alarm.position.set(...pmAdd(PM_BK, -3.5, 4.0, 0)); scene.add(PM.alarm);
  const lampM = new THREE.MeshStandardMaterial({ color: '#ff3a2a', emissive: '#ff2a1a', emissiveIntensity: 3, toneMapped: false } as any); PM.lampM = lampM; const lamp = pmBall(0.22, lampM, 1, 0.8, 1); lamp.position.set(...pmAdd(PM_BK, -3.5, 4.1, -2.85)); scene.add(lamp);
  const btnCols = ['#ff4a3a', '#38d27a', '#ffd23a', '#3a8aff']; for (let k = 0; k < 2; k++) { const x = k ? 2.4 : -2.4; const desk = pmRound(2.8, 1.0, 1.1, 0.04, pmCard('#6b7a6a', 2.8, 1.0, 1.1)); desk.position.set(...pmAdd(PM_BK, x, 0.5, -0.9)); desk.rotation.y = k ? -0.25 : 0.25; scene.add(desk);
    const top = pmRound(2.6, 0.3, 0.8, 0.03, pmCard('#3a443c', 2.6, 0.3, 0.8)); top.position.set(...pmAdd(PM_BK, x, 1.12, -1.05)); top.rotation.set(-0.35, k ? -0.25 : 0.25, 0); scene.add(top);
    for (let i = 0; i < 10; i++) { const b = pmMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), new THREE.MeshStandardMaterial({ color: btnCols[(i + k) % 4], emissive: btnCols[(i + k) % 4], emissiveIntensity: 1.6, toneMapped: false } as any));
      b.position.set(...pmAdd(PM_BK, x - 1.0 + (i % 5) * 0.5 + (k ? -0.1 : 0.1) * (i % 5 - 2) * 0.3, 1.27 + (i < 5 ? 0.04 : -0.07), -1.05 + (i < 5 ? -0.12 : 0.12))); b.rotation.x = -0.35; scene.add(b); } }
  // the red phone (clay)
  PM.phone = new THREE.Group(); const base = pmRound(0.42, 0.14, 0.32, 0.05, pmCloth('#c0262e')); const hs = pmRound(0.5, 0.09, 0.12, 0.045, pmCloth('#c0262e')); hs.position.y = 0.13; const dial = pmMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), pmCloth('#f2e8d8')); dial.position.set(0, 0.075, 0.06); dial.rotation.x = 0.4; PM.phone.add(base, hs, dial); PM.phone.position.set(...pmAdd(PM_BK, 0.9, 1.1, 0.2)); scene.add(PM.phone);
  const ptable = pmRound(1.0, 1.05, 0.8, 0.04, pmCard('#6b7a6a', 1.0, 1.05, 0.8)); ptable.position.set(...pmAdd(PM_BK, 0.9, 0.52, 0.2)); scene.add(ptable);
  PM.soldier = pmPerson({ skin: '#eec7a2', hair: '#4a3020', iris: '#3a5a7a', top: '#5c6b3a', bottom: '#4a5530', shoes: '#1a1410', cap: '#5c6b3a', tie: '#3a4224' }); scene.add(PM.soldier);
  // ---- the world map: ocean card with raised cardboard continents, paper missile arcs, paper clouds
  const sea = pmRound(16, 0.12, 11, 0.02, pmCard('#3d82c4', 16, 0.12, 11)); sea.position.set(...pmAdd(PM_MP, 0, 0.06, 0)); scene.add(sea);
  const land = (pts: number[][], col: string) => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); const gg = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2 });
    gg.rotateX(-Math.PI / 2); const m = pmMesh(gg, pmSlab(col, 0.18)); m.position.set(...pmAdd(PM_MP, 0, 0.12, 0)); scene.add(m); };
  land([[-7.4, -3.6], [-5.4, -4.4], [-3.2, -4.0], [-2.6, -2.6], [-3.4, -1.4], [-4.4, -0.4], [-5.0, 0.8], [-5.6, 1.2], [-6.2, 0.2], [-6.8, -1.2], [-7.6, -2.4]], '#8cc56a');
  land([[-0.8, -4.6], [2.6, -4.8], [6.6, -4.4], [7.6, -3.2], [7.0, -1.6], [5.6, -0.8], [4.2, 0.4], [2.6, -0.4], [1.2, 0.2], [0.2, -0.8], [-0.6, -1.8], [-1.2, -3.2]], '#c9b66a');
  land([[-5.0, 1.6], [-4.0, 1.8], [-3.6, 3.0], [-4.0, 4.4], [-4.8, 4.6], [-5.2, 3.2]], '#8cc56a'); land([[0.2, 0.6], [1.8, 0.6], [2.4, 1.8], [1.8, 3.6], [1.0, 4.2], [0.4, 2.6]], '#d8a85a');
  PM.flagUS = pmLabel2('EE. UU.', -5.6, -2.4); PM.flagSU = pmLabel2('URSS', 3.4, -3.0);
  PM.arcs = []; for (let i = 0; i < 5; i++) { const a = new THREE.Vector3(...pmAdd(PM_MP, -5.2 + i * 0.35, 0.3, -2.0 + i * 0.25)), b = new THREE.Vector3(...pmAdd(PM_MP, 2.6 + i * 0.3, 0.3, -2.4 + i * 0.2)), m = a.clone().lerp(b, 0.5); m.y += 3.2 + i * 0.25;
    const curve = new THREE.QuadraticBezierCurve3(a, m, b); const tube = pmMesh(new THREE.TubeGeometry(curve, 64, 0.025, 6, false), new THREE.MeshStandardMaterial({ color: '#f8f4ea', roughness: 0.9 }));
    const missile = new THREE.Group(); const bd = pmCap(0.07, 0.3, pmCard('#f4efe4', 0.14, 0.44, 0.14, 0.02)); bd.rotation.z = Math.PI / 2; const nose = pmMesh(new THREE.ConeGeometry(0.07, 0.16, 16), pmCloth('#d23a2a')); nose.rotation.z = -Math.PI / 2; nose.position.x = 0.3; missile.add(bd, nose);
    scene.add(tube, missile); PM.arcs.push({ curve, tube, missile }); }
  PM.mapClouds = [[-3, 3.0, -1.0, 2.2], [3.4, 3.4, 1.2, 2.6], [5.6, 2.6, -3.6, 1.8]].map(([x, y, z, ww]) => { const c = pmCloud(ww); c.position.set(...pmAdd(PM_MP, x, y, z)); scene.add(c); return c; });
  // ---- the sunrise landscape: layered cardboard hills, a little town, paper clouds, the cardboard sun with rays
  const hills = ['#6aa84a', '#86bd5a', '#a3cf6c']; hills.forEach((col, i) => { const sh = new THREE.Shape(); sh.moveTo(-14, -1); for (let k = 0; k <= 28; k++) { const x = -14 + k; sh.lineTo(x, 1.2 + Math.sin(k * 0.7 + i * 2) * 0.6 + Math.sin(k * 0.23 + i) * 0.8 - i * 0.5); } sh.lineTo(14, -1);
    const gg = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.015, bevelSegments: 1, curveSegments: 4 }); const m = pmMesh(gg, pmCard(col, 28, 4, 0.1, 0.03)); m.position.set(...pmAdd(PM_SN, 0, 0, -6 + i * 2.2)); scene.add(m); });
  const sunM = new THREE.MeshStandardMaterial({ color: '#ffc93a', emissive: '#ffb020', emissiveIntensity: 1.6, roughness: 0.9, toneMapped: false } as any); PM.sunObj = new THREE.Group(); const disc = pmMesh(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 48), sunM); disc.rotation.x = Math.PI / 2; PM.sunObj.add(disc);
  for (let i = 0; i < 12; i++) { const ray = pmMesh(new THREE.ConeGeometry(0.22, 0.9, 3), sunM); const a = (i / 12) * Math.PI * 2; ray.position.set(Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0); ray.rotation.z = a - Math.PI / 2; PM.sunObj.add(ray); }
  PM.sunObj.position.set(...pmAdd(PM_SN, 1.5, 3.6, -7)); scene.add(PM.sunObj); PM.sunLight = new THREE.PointLight('#ffcf70', 60, 30, 1.2); PM.sunLight.position.set(...pmAdd(PM_SN, 1.5, 3.6, -5.5)); scene.add(PM.sunLight);
  PM.snClouds = [[-1.6, 3.0, -5.6, 3.2], [2.8, 2.5, -5.3, 2.6], [-4.4, 4.4, -6.2, 2.2], [4.8, 4.6, -6.5, 2.0]].map(([x, y, z, ww]) => { const c = pmCloud(ww); c.position.set(...pmAdd(PM_SN, x, y, z)); scene.add(c); return c; });
  for (let i = 0; i < 9; i++) { const hx = -3.6 + i * 0.9 + ((i * 37) % 5) * 0.05, hz = 0.6 + ((i * 53) % 3) * 0.5; const hw = 0.5 + ((i * 13) % 3) * 0.12, hh = 0.5 + ((i * 7) % 4) * 0.16;
    const body = pmRound(hw, hh, 0.5, 0.02, pmCard(['#f2e2c4', '#e8c8a0', '#f6efe0'][i % 3], hw, hh, 0.5)); body.position.set(...pmAdd(PM_SN, hx, hh / 2, hz)); const roof = pmMesh(new THREE.ConeGeometry(hw * 0.78, 0.4, 4), pmCard(['#c0503a', '#8a4a2a', '#5a6a8a'][i % 3], hw, 0.4, hw)); roof.rotation.y = Math.PI / 4; roof.position.set(...pmAdd(PM_SN, hx, hh + 0.2, hz));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.14), new THREE.MeshBasicMaterial({ color: '#ffd77a', toneMapped: false })); win.position.set(...pmAdd(PM_SN, hx, hh * 0.55, hz + 0.255)); scene.add(body, roof, win); }
  const ground = pmRound(30, 0.1, 12, 0.02, pmCard('#9ccb66', 30, 0.1, 12)); ground.position.set(...pmAdd(PM_SN, 0, -0.05, 2)); scene.add(ground);
};
// a flat printed card label standing on the map
function pmLabel2(txt: string, x: number, z: number) { const t = pmGlowTex(512, 160, (c) => { c.fillStyle = '#f7f1e4'; c.fillRect(0, 0, 512, 160); c.font = "400 96px 'Lilita One', Fredoka, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14234a'; c.fillText(txt, 256, 86); });
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.y = 0.6; const st = pmMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), pmTube('#c89a62', 0.02, 0.25)); st.position.y = 0.25; g.add(m, st); g.position.set(...pmAdd(PM_MP, x, 0.28, z)); PM.st.scene.add(g); return g; }
const pmDark = (k: number) => { PM.sunL.intensity = 3.0 * (1 - k); PM.rim.intensity = 2.2 * (1 - k * 0.8); PM.hemiL.intensity = 0.85 * (1 - k * 0.85); PM.fillL.intensity = 6 * (1 - k); };
const pmRest2 = () => { pmDark(0); PM.st.scene.background.set('#e2c9a0'); PM.st.scene.fog.near = 24; PM.st.scene.fog.far = 70; PM.st.scene.fog.color.set('#e2c9a0'); PM.soldier.visible = false; PM.alarm.intensity = 0; PM.arcs.forEach((a: any) => { a.tube.visible = false; a.missile.visible = false; }); };
const pmArcs = (n: number, k: number) => PM.arcs.forEach((a: any, i: number) => { const on = i < n; a.tube.visible = on; a.missile.visible = on; if (!on) return; const u = p3Clamp(k - i * 0.05) * 0.85 + 0.05; a.missile.position.copy(a.curve.getPoint(u)); const tg = a.curve.getTangent(u); a.missile.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tg); });
const pmShots2 = <S extends { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }>(shots: S[]) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = pmInit(w); pmInit2(w); w.present = () => PM.comp.render(); pmStyle(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); pmRest(); pmRest2(); shot.fn(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), w.s); }; } };
  defineVisuals(V); };
// ---- the sample stills
pmShots2([
  // 1. the bunker: the alarm, the screen says LAUNCH, he does not move
  { id: 'test-bunker', html(w) { pmCaption(w, ['no', 'se', 'movió.'], 2); },
    fn(t) { pmDark(1); PM.alarm.intensity = 60; pmAt(PM.soldier, pmAdd(PM_BK, -0.2, 0, 0.9), Math.PI + 0.15, { t, look: [0, 0.3] }); pmTilt(0.5, 0.16, 8); PM.st.look(pmAdd(PM_BK, 1.1, 1.9, 4.6), pmAdd(PM_BK, -0.3, 1.8, -1.2), 44, 0); } },
  // 2. his face: sweat, eyes wide, the red light on him
  { id: 'test-cara', html(w) { pmSign(w, '5 MISILES', 300, 130); pmCaption(w, ['Tres.', 'Cuatro.', 'Cinco.'], 2); },
    fn(t) { pmDark(1); PM.alarm.intensity = 50; pmAt(PM.soldier, pmAdd(PM_BK, 0, 0, 0.6), -0.2, { t, look: [0.4, 0.1], sweat: 1, brow: 0.9, open: 1 }); pmTilt(0.52, 0.1, 10); PM.st.look(pmAdd(PM_BK, -0.45, 1.5, 3.0), pmAdd(PM_BK, 0, 1.45, 0.6), 34, 0); } },
  // 3. the world map: five paper missiles flying from the US
  { id: 'test-mapa', html(w) { pmSign(w, '5 MISILES', 300, 130); pmCaption(w, ['desde', 'Estados', 'Unidos'], 1); },
    fn(t) { pmArcs(5, 0.55); pmTilt(0.47, 0.1, 9); PM.st.look(pmAdd(PM_MP, -10.5, 6.5, 4.0), pmAdd(PM_MP, 0.5, 0.8, -2.4), 44, 0); } },
  // 4. the reveal: the sun behind paper clouds over a little town
  { id: 'test-sol', html(w) { pmSign(w, 'STANISLAV PETROV · 1983', 300, 84); pmCaption(w, ['eran', 'el', 'sol.'], 2); },
    fn(t) { PM.st.scene.background.set('#9fd0f0'); PM.st.scene.fog.color.set('#bfe0f4'); PM.st.scene.fog.near = 40; PM.st.scene.fog.far = 120; pmTilt(0.5, 0.13, 9); PM.st.look(pmAdd(PM_SN, 0.2, 1.4, 9.0), pmAdd(PM_SN, 0.6, 2.4, -3), 40, 0); } },
  // 5. the phone call: "falsa alarma"
  { id: 'test-telefono', html(w) { pmCaption(w, ['«Falsa', 'alarma».'], 1); },
    fn(t) { pmDark(0.85); PM.alarm.intensity = 25; pmAt(PM.soldier, pmAdd(PM_BK, 0.2, 0, 0.75), 0.6, { t, look: [0.3, -0.2], brow: 0.3, armR: [1.2, 0.2, 2.0], tilt: 0.1 }); pmTilt(0.5, 0.12, 9); PM.st.look(pmAdd(PM_BK, 2.0, 1.8, 3.6), pmAdd(PM_BK, 0.5, 1.3, 0.4), 38, 0); } },
  // 6. the court again (comparison with the earlier look): John and his coins
  { id: 'test-monedas', html(w) { pmSign(w, '×3', 280, 170); pmCaption(w, ['tres', 'veces', 'más', 'rico.'], 3); },
    fn(t) { pmCoins(20, [0.8, 0, 0]); pmAt(PM.man, [-0.6, 0, 0.35], 0.4, { t, look: [0.6, 0.3], turn: 0.3, smile: 1, brow: 0.6, armR: [1.2, 0.3, 0.4] }); pmTilt(0.55, 0.12, 8); PM.st.look([0.2, 1.7, 6.4], [0.1, 1.35, 0], 40, 0); } },
]);
