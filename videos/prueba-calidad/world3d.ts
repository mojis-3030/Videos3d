// Quality test for the new look: rounded "toy" characters with big glossy eyes, textured marble court, gold coins, rounded blue blocks.
// Every name starts with "pq".
const PQ: any = {};
const pqFr = (x: number) => x - Math.floor(x);
const pqE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const pqHex = (c: string) => [1, 3, 5].map((i) => Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2).toFixed(4)).join(', ');
// a box with truly rounded edges and corners (radius r), smooth normals
const pqRoundGeo = (w: number, h: number, d: number, r: number, seg = 5) => { const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(p3Clamp(v.x, -hx, hx), p3Clamp(v.y, -hy, hy), p3Clamp(v.z, -hz, hz)); v.sub(c).normalize().multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('normal'); const m = (THREE as any).BufferGeometryUtils?.mergeVertices ? (THREE as any).BufferGeometryUtils.mergeVertices(g) : g; m.computeVertexNormals(); return m as THREE.BufferGeometry; };
const pqMesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const pqRound = (w: number, h: number, d: number, r: number, m: THREE.Material) => pqMesh(pqRoundGeo(w, h, d, r), m);
const pqCap = (r: number, len: number, m: THREE.Material) => pqMesh(new THREE.CapsuleGeometry(r, len, 8, 20), m);
const pqBall = (r: number, m: THREE.Material, sx = 1, sy = 1, sz = 1) => { const o = pqMesh(new THREE.SphereGeometry(r, 32, 24), m); o.scale.set(sx, sy, sz); return o; };
// ---- materials with real surface: fabric weave, skin with soft variation, marble veins, fluted columns, polished gold, glossy plastic
const pqCloth = (c: string, key = c) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82 }), 'pq-cloth-' + key, { bump: 0.0005, color: `
  vec3 q = mod(p3World, 8.0) * 55.0; float wv = abs(sin(q.x + q.y)) * 0.5 + abs(sin(q.y - q.z)) * 0.5; float n = p3N(q.xy * 0.08 + q.zy * 0.05);
  diffuseColor.rgb = vec3(${pqHex(c)}) * (0.9 + 0.1 * wv) * (0.94 + 0.1 * n); p3Ht = wv;` });
const pqSkin = (c: string) => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#ffb59a'), clearcoat: 0.08 } as any), 'pq-skin-' + c, { bump: 0.0, color: `
  vec3 q = mod(p3World, 8.0); float n = p3F(q.xy * 6.0 + q.z * 3.0); diffuseColor.rgb = vec3(${pqHex(c)}) * (0.96 + 0.06 * n); p3Ht = p3N(q.xy * 120.0);` });
const pqPlastic = (c: string, r = 0.35) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.6, clearcoatRoughness: 0.25 } as any);
const pqHairM = (c: string) => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.45, sheen: 1, sheenColor: new THREE.Color('#fff0d0'), sheenRoughness: 0.35 } as any), 'pq-hair-' + c, { bump: 0.004, color: `
  vec3 q = mod(p3World, 8.0); float s = p3N(vec2((q.x + q.z) * 70.0, q.y * 6.0)); diffuseColor.rgb = vec3(${pqHex(c)}) * (0.8 + 0.35 * s); p3Ht = s;` });
const pqMarble = (base: string, key: string, scale = 1.0) => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.2 } as any), 'pq-marble-' + key, { bump: 0.002, color: `
  vec3 q = mod(p3World, 24.0) * ${scale.toFixed(2)}; float n = p3F(q.xz * 0.6 + q.y * 0.4); float vein = 1.0 - smoothstep(0.0, 0.05, abs(sin((q.x + q.z) * 1.3 + n * 7.0 + q.y * 0.8)));
  float tile = max(smoothstep(0.985, 1.0, fract(q.x / 2.0)), smoothstep(0.985, 1.0, fract(q.z / 2.0)));
  diffuseColor.rgb = vec3(${pqHex(base)}) * (0.92 + 0.08 * n) * (1.0 - 0.22 * vein) * (1.0 - 0.25 * tile); p3Ht = -tile + vein * 0.2;` });
const pqColumnM = () => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.4, clearcoat: 0.2 } as any), 'pq-column', { bump: 0.03, color: `
  float a = atan(p3Pos.z, p3Pos.x); float fl = pow(abs(cos(a * 9.0)), 0.5); float n = p3F(mod(p3World.xy, 24.0) * 0.8);
  diffuseColor.rgb = vec3(0.86, 0.78, 0.64) * (0.86 + 0.14 * fl) * (0.95 + 0.06 * n); p3Ht = fl;` });
const pqGold = () => PQ.goldM = PQ.goldM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38, metalness: 1 }), 'pq-gold', { bump: 0.01, roughness: 'roughnessFactor = mix(0.18, 0.4, p3Rough);', color: `
  float a = atan(p3Pos.z, p3Pos.x); float rim = step(0.55, length(p3Pos.xz)) * (0.5 + 0.5 * sin(a * 120.0)); float n = p3N(p3Pos.xz * 25.0);
  diffuseColor.rgb = vec3(1.0, 0.74, 0.28) * (0.9 + 0.12 * n); p3Rough = n; p3Ht = rim * 0.0;` });
const pqBlockM = (c: string) => p3Shader(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 } as any), 'pq-block-' + c, { bump: 0.0006, color: `
  float g = clamp(p3Pos.y * 0.3 + 0.6, 0.0, 1.0); diffuseColor.rgb = vec3(${pqHex(c)}) * (0.82 + 0.22 * g); p3Ht = p3N(p3Pos.xy * 80.0);` });
const pqGlossBlack = () => PQ.gb = PQ.gb || new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 } as any);
const pqWhiteEye = () => PQ.we = PQ.we || new THREE.MeshPhysicalMaterial({ color: '#fbfbf8', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 } as any);
const pqShine = () => PQ.sh = PQ.sh || new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
// ---- CARDBOARD look for the set and props: painted kraft card with fibres, specks and soft warping; the cut edges show bare kraft with the corrugated flutes
const PQ_KRAFT = 'vec3(0.36, 0.19, 0.075)';
const pqCardCore = (base: string) => `
  vec3 q = mod(p3World, 16.0); vec2 pq2 = q.xz + q.xy + q.zy * 0.7; float fib = p3F(pq2 * 9.0) * 0.6 + p3N(pq2 * 60.0) * 0.4; float blot = p3F(pq2 * 2.2);
  float speck = step(0.965, p3H1(floor(pq2 * 120.0))); float wr = p3F(pq2 * 0.9); float rib = 0.5 + 0.5 * sin((q.x + q.z) * 34.0 + q.y * 0.0);
  vec3 kraft = ${PQ_KRAFT} * (0.86 + 0.28 * fib); vec3 paint = vec3(${pqHex(base)}) * (0.88 + 0.16 * fib) * (0.93 + 0.12 * blot);
  paint = mix(paint, kraft, 0.06 + 0.1 * smoothstep(0.55, 0.8, fib)) * (1.0 - 0.2 * speck);`;
const pqCardM = () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 });
// a box-like piece of size (w,h,d): edge band where two faces meet = bare kraft with flutes
const pqCard = (base: string, w: number, h: number, d: number, bw = 0.035) => p3Shader(pqCardM(), `pq-card-${base}-${w}-${h}-${d}`, { bump: 0.02, color: `${pqCardCore(base)}
  vec3 H = vec3(${(w / 2).toFixed(3)}, ${(h / 2).toFixed(3)}, ${(d / 2).toFixed(3)}); vec3 dd = H - abs(p3Pos); float mn = min(dd.x, min(dd.y, dd.z)), mx = max(dd.x, max(dd.y, dd.z)); float sec = dd.x + dd.y + dd.z - mn - mx;
  float edge = 1.0 - smoothstep(${(bw * 0.75).toFixed(3)}, ${bw.toFixed(3)}, sec); float line = (1.0 - smoothstep(0.0, 0.006, abs(sec - ${(bw * 0.9).toFixed(3)})));
  diffuseColor.rgb = mix(paint, kraft * 1.35, edge) * (1.0 - 0.35 * line); p3Ht = fib * 0.3 + wr * 0.8 + rib * 0.12 * (1.0 - edge) - line * 0.5;` });
// a cardboard tube (spiral-wound paper, like a poster tube) of radius r, half-height y; the cut rims are bare kraft
const pqTube = (base: string, r: number, y: number, bw = 0.04) => p3Shader(pqCardM(), `pq-tube-${base}-${r}-${y}`, { bump: 0.015, color: `${pqCardCore(base)}
  float a = atan(p3Pos.z, p3Pos.x) / 6.2832; float seam = smoothstep(0.965, 1.0, fract(a + p3Pos.y * ${(0.6 / r).toFixed(3)}));
  float edge = 1.0 - smoothstep(${(bw * 0.6).toFixed(3)}, ${bw.toFixed(3)}, ${y.toFixed(3)} - abs(p3Pos.y)); float ring = 0.5 + 0.5 * sin(length(p3Pos.xz) * 160.0);
  diffuseColor.rgb = mix(paint * (1.0 - 0.25 * seam), kraft * (1.05 + 0.3 * ring), edge); p3Ht = fib * 0.3 + wr * 0.6 - seam * 0.8 - edge * ring * 0.3;` });
// the floor: big painted cardboard sheets laid side by side, with taped seams
const pqCardFloor = (base: string) => p3Shader(pqCardM(), 'pq-cfloor-' + base, { bump: 0.02, color: `${pqCardCore(base)}
  vec2 g = mod(p3World.xz, 64.0) / vec2(3.0, 2.2); float sx = abs(fract(g.x) - 0.5), sz = abs(fract(g.y + floor(g.x) * 0.5) - 0.5);
  float gap = 1.0 - smoothstep(0.494, 0.499, max(sx, sz)); float tape = step(0.48, sx) * step(0.25, abs(fract(g.y * 2.0) - 0.5)) * 0.0;
  diffuseColor.rgb = mix(kraft * 0.5, paint, gap); p3Ht = fib * 0.3 + wr * 1.0 + rib * 0.25 - (1.0 - gap);` });
// a cardboard coin: disc painted gold (a bit of metallic paint shine), the rim bare kraft with flutes
const pqCardCoin = () => PQ.coinM = PQ.coinM || p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.3 }), 'pq-ccoin', { bump: 0.01, color: `${pqCardCore('#f2c044')}
  float rim = smoothstep(0.585, 0.6, length(p3Pos.xz)); float flute = 0.5 + 0.5 * sin(atan(p3Pos.z, p3Pos.x) * 150.0); float ring = smoothstep(0.42, 0.44, length(p3Pos.xz)) * (1.0 - smoothstep(0.46, 0.48, length(p3Pos.xz)));
  float cut = smoothstep(0.03, 0.05, abs(p3Pos.y)) * rim; diffuseColor.rgb = mix(mix(paint * (1.0 - 0.25 * ring), paint * (0.75 + 0.3 * flute), rim), kraft * 1.2, cut); p3Ht = fib * 0.2 - ring * 0.6 - rim * flute * 0.5;` });
// ---- an eye: glossy white, big coloured iris, pupil, two catch-lights. look() moves iris; blink() closes the lid
const pqEye = (iris: string, skin: THREE.Material, R = 0.105) => { const g = new THREE.Group();
  const white = pqBall(R, pqWhiteEye(), 1, 1.12, 0.55); const ig = new THREE.Group(); const ir = pqMesh(new THREE.CircleGeometry(R * 0.68, 32), new THREE.MeshPhysicalMaterial({ color: iris, roughness: 0.2, clearcoat: 1 } as any));
  const rimT = p3Paint(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const irRim = new THREE.Mesh(new THREE.CircleGeometry(R * 0.68, 32), new THREE.MeshBasicMaterial({ map: rimT, transparent: true })); irRim.position.z = 0.0004;
  const pu = new THREE.Mesh(new THREE.CircleGeometry(R * 0.34, 28), new THREE.MeshBasicMaterial({ color: '#070707' })); pu.position.z = 0.0008;
  const s1 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.17, 20), pqShine()); s1.position.set(R * 0.22, R * 0.26, 0.0012); const s2 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.08, 16), pqShine()); s2.position.set(-R * 0.2, -R * 0.2, 0.0012);
  ig.add(ir, irRim, pu, s1, s2); ig.position.z = R * 0.55 + 0.002; ig.scale.y = 1.08;
  const lid = pqBall(R * 1.06, skin, 1, 1.15, 0.6); lid.scale.y = 0.001; lid.visible = false;
  g.add(white, ig, lid);
  return Object.assign(g, { look(x: number, y: number) { ig.position.x = x * R * 0.25; ig.position.y = y * R * 0.22; }, blink(k: number) { lid.visible = k > 0.02; lid.scale.y = 1.15 * k; lid.position.y = (1 - k) * R * 0.6; } }); };
// ---- the cast: a chibi "toy" figure: big rounded head (≈ 40 % of height), big eyes, brows, small smile, blush, hair, capsule limbs.
// o: { skin, hair, iris, top, bottom, shoes, tie?, glasses?, dress?, hairStyle: 'short' | 'long' }. pose({ t, look:[x,y], turn, nod, armR, armL, smile, open, brow, blink, walk })
const pqPerson = (o: any) => { const g = new THREE.Group(), skin = pqSkin(o.skin), hairM = pqHairM(o.hair), top = pqCloth(o.top), bottom = pqCloth(o.bottom), shoes = pqPlastic(o.shoes || '#2a1c14', 0.3);
  const hipY = 0.62; const legs = [-1, 1].map((sx) => { const L = new THREE.Group(); L.position.set(sx * 0.11, hipY, 0); const th = pqCap(0.085, 0.34, o.dress ? skin : bottom); th.position.y = -0.24; const sh = pqRound(0.19, 0.12, 0.3, 0.05, shoes); sh.position.set(0, -0.56, 0.05); L.add(th, sh); g.add(L); return L; });
  const torso = new THREE.Group(); torso.position.y = hipY; g.add(torso);
  const body = o.dress ? pqMesh(new THREE.CylinderGeometry(0.2, 0.34, 0.68, 28), top) : pqRound(0.46, 0.56, 0.3, 0.13, top); body.position.y = o.dress ? 0.27 : 0.3; torso.add(body);
  if (!o.dress) { const shirt = pqRound(0.14, 0.26, 0.04, 0.02, pqCloth('#f6f3ec')); shirt.position.set(0, 0.44, 0.145); torso.add(shirt);
    [-1, 1].forEach((sx) => { const lap = pqRound(0.09, 0.3, 0.03, 0.015, top); lap.position.set(sx * 0.085, 0.42, 0.155); lap.rotation.z = sx * 0.35; torso.add(lap); });
    if (o.tie) { const tie = pqRound(0.06, 0.24, 0.025, 0.01, pqPlastic(o.tie, 0.5)); tie.position.set(0, 0.4, 0.17); torso.add(tie); }
    [0.22, 0.12].forEach((y) => { const b = pqBall(0.016, pqPlastic('#d8c08a', 0.3)); b.position.set(0.0, y, 0.155); torso.add(b); }); }
  else { const belt = pqMesh(new THREE.TorusGeometry(0.205, 0.022, 10, 32), pqPlastic(o.belt || '#5a3a1a')); belt.rotation.x = Math.PI / 2; belt.position.y = 0.48; torso.add(belt); }
  const arms = [-1, 1].map((sx) => { const A = new THREE.Group(); A.position.set(sx * 0.27, 0.5, 0); const up = pqCap(0.068, 0.22, top); up.position.y = -0.15; const fo = new THREE.Group(); fo.position.y = -0.3; const lo = pqCap(0.062, 0.18, top); lo.position.y = -0.1;
    const hand = pqBall(0.075, skin, 1, 1.05, 0.85); hand.position.y = -0.25; const th = pqCap(0.026, 0.05, skin); th.position.set(-sx * 0.055, -0.22, 0.03); th.rotation.z = sx * 0.6; fo.add(lo, hand, th); A.add(up, fo); torso.add(A); return Object.assign(A, { fo }); });
  const head = new THREE.Group(); head.position.y = 0.62; torso.add(head); const neck = pqCap(0.07, 0.05, skin); neck.position.y = -0.02; head.add(neck);
  const H = 0.62; const skull = pqRound(H * 0.98, H, H * 0.92, 0.25, skin); skull.position.y = H / 2 + 0.03; head.add(skull);
  const ears = [-1, 1].map((sx) => { const e = pqBall(0.07, skin, 0.5, 1, 0.8); e.position.set(sx * H * 0.49, H * 0.5, 0); head.add(e); return e; });
  const fz = H * 0.46 + 0.005, ey = H * 0.5; const eyes = [-1, 1].map((sx) => { const e = pqEye(o.iris || '#5a3a20', skin); e.position.set(sx * 0.125, ey, fz - 0.035); head.add(e); return e; });
  const brows = [-1, 1].map((sx) => { const b = pqRound(0.12, 0.03, 0.03, 0.014, pqHairM(o.brow || o.hair)); b.position.set(sx * 0.125, ey + 0.16, fz + 0.005); head.add(b); return b; });
  const nose = pqBall(0.035, skin, 1.1, 0.9, 0.9); nose.position.set(0, ey - 0.09, fz + 0.01); head.add(nose);
  const smileG = new THREE.TorusGeometry(0.045, 0.011, 8, 24, Math.PI); const mouth = pqMesh(smileG, new THREE.MeshStandardMaterial({ color: '#4a1a1a', roughness: 0.5 })); mouth.rotation.z = Math.PI; mouth.position.set(0, ey - 0.155, fz + 0.002); head.add(mouth);
  const open = pqBall(0.038, new THREE.MeshStandardMaterial({ color: '#3a0e12', roughness: 0.6 }), 1.1, 0.9, 0.4); open.position.set(0, ey - 0.17, fz - 0.005); open.visible = false; head.add(open);
  const blushT = p3Paint(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,120,120,0.55)'); gr.addColorStop(1, 'rgba(255,120,120,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  [-1, 1].forEach((sx) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.07), new THREE.MeshBasicMaterial({ map: blushT, transparent: true, depthWrite: false })); b.position.set(sx * 0.2, ey - 0.11, fz + 0.004); head.add(b); });
  // hair: rounded cap + front fringe pieces (+ long back for 'long')
  const cap = pqRound(H * 1.04, H * 0.42, H * 0.98, 0.2, hairM); cap.position.set(0, H * 0.86, -0.02); head.add(cap);
  [[-0.17, 0.12, 0.3], [0.02, 0.15, -0.2], [0.19, 0.11, -0.45]].forEach(([x, s, rz]) => { const f = pqBall(s, hairM, 1.3, 0.75, 0.6); f.position.set(x, H * 0.84, fz - 0.04); f.rotation.z = rz; head.add(f); });
  if (o.hairStyle === 'long') { const back = pqRound(H * 1.02, H * 0.9, 0.2, 0.09, hairM); back.position.set(0, H * 0.45, -H * 0.42); head.add(back); [-1, 1].forEach((sx) => { const s = pqRound(0.12, H * 0.75, 0.32, 0.06, hairM); s.position.set(sx * H * 0.5, H * 0.5, -0.08); head.add(s); }); }
  if (o.glasses) { const gm = pqPlastic(o.glasses, 0.3); [-1, 1].forEach((sx) => { const r = pqMesh(new THREE.TorusGeometry(0.1, 0.013, 10, 32), gm); r.position.set(sx * 0.125, ey, fz + 0.03); head.add(r); }); const br = pqCap(0.01, 0.04, gm); br.rotation.z = Math.PI / 2; br.position.set(0, ey + 0.01, fz + 0.035); head.add(br); }
  return Object.assign(g, { pose(p: any = {}) { const t = p.t || 0, br = Math.sin(t * 2.1) * 0.006, walk = p.walk || 0, ph = t * 7;
    torso.position.y = hipY + br + Math.abs(Math.sin(ph)) * 0.03 * walk; torso.rotation.set(0, Math.sin(ph) * 0.06 * walk, 0);
    legs[0].rotation.x = Math.sin(ph) * 0.5 * walk; legs[1].rotation.x = -Math.sin(ph) * 0.5 * walk;
    head.rotation.set((p.nod || 0) + Math.sin(t * 1.1) * 0.02, (p.turn || 0) + Math.sin(t * 0.7) * 0.03, Math.sin(t * 0.9) * 0.02 + (p.tilt || 0));
    const [lx, ly] = p.look || [0, 0]; eyes.forEach((e) => { e.look(lx, ly); e.blink(p.blink || 0); });
    const bw = p.brow || 0; brows.forEach((b, i) => { b.position.y = ey + 0.16 + bw * 0.04; b.rotation.z = (i ? -1 : 1) * bw * 0.15; });
    mouth.visible = !p.open; open.visible = !!p.open; mouth.scale.set(1 + (p.smile || 0) * 0.15, 0.7 + (p.smile || 0) * 0.3, 1);
    const ar = p.armR || [0, 0, 0], al = p.armL || [0, 0, 0];
    arms[1].rotation.set(-ar[0] - Math.sin(ph) * 0.4 * walk, 0, 0.12 + ar[1]); arms[1].fo.rotation.x = -ar[2]; arms[0].rotation.set(-al[0] + Math.sin(ph) * 0.4 * walk, 0, -0.12 - al[1]); arms[0].fo.rotation.x = -al[2]; } }); };
// ---- captions and signs drawn as static overlays (for stills) in the db_curious style
const pqStyle = () => { if (document.getElementById('pq-style')) return; const st = document.createElement('style'); st.id = 'pq-style';
  st.textContent = `.label, .title { display: none !important; }
  .pq-c { position:absolute; left:60px; width:960px; top:1080px; text-align:center; font:700 84px/1.1 Fredoka, sans-serif; color:#fff; -webkit-text-stroke:12px #1a1c26; paint-order:stroke fill; text-shadow:0 6px 0 #1a1c26, 0 12px 24px rgba(0,0,0,0.35); }
  .pq-c span { display:inline-block; margin:0 12px; } .pq-c span.on { color:#ffd21f; }
  .pq-l { position:absolute; left:0; width:1080px; text-align:center; font:400 128px/1 'Lilita One', Fredoka, sans-serif; color:#ffd21f; -webkit-text-stroke:15px #14234a; paint-order:stroke fill; text-shadow:0 9px 0 #14234a, 0 16px 30px rgba(0,0,0,0.3); }`; document.head.appendChild(st); };
const pqCaption = (w: World, words: string[], on: number) => { pqStyle(); const e = document.createElement('div'); e.className = 'pq-c'; e.innerHTML = words.map((x, i) => `<span class="${i === on ? 'on' : ''}">${x}</span>`).join(''); w.titles.appendChild(e); };
const pqSign = (w: World, txt: string, top = 300, size = 128) => { pqStyle(); const e = document.createElement('div'); e.className = 'pq-l'; e.style.cssText = `top:${top}px; font-size:${size}px`; e.textContent = txt; w.titles.appendChild(e); };
// ---- the set
const PQ_COLS = 7, PQ_ROWS = 5, PQ_N = 34;
const pqInit = (w: World) => {
  if (PQ.st) return PQ.st;
  const st = PQ.st = p3Stage(w, { ratio: 1.5, finish: { sat: 1.08, curve: 0.38, vignette: 0.45, grain: 0.006 }, far: 400 }), scene = st.scene;
  scene.background = new THREE.Color('#d9b88a'); scene.fog = new THREE.Fog('#d9b88a', 24, 70); scene.environmentIntensity = 0.7; w.renderer.toneMappingExposure = 0.88;
  scene.add(new THREE.HemisphereLight('#fff0d8', '#9a7a52', 0.85));
  const sun = PQ.sun = new THREE.DirectionalLight('#fff0d6', 3.0); sun.position.set(-7, 13, 9); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6; scene.add(sun);
  const rim = PQ.rim = new THREE.DirectionalLight('#cfe0ff', 2.2); rim.position.set(6, 6, -10); scene.add(rim);
  const fill = new THREE.PointLight('#ffd9b0', 6, 20, 1.5); fill.position.set(4, 3, 6); scene.add(fill);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), pqCardFloor('#c4925e')); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ST = '#e9d2a6'; const cb = (w: number, h: number, d: number, r: number, c = ST) => pqRound(w, h, d, r, pqCard(c, w, h, d));
  const plinth = cb(28, 0.7, 4, 0.03); plinth.position.set(0, 0.35, -9); scene.add(plinth); const step = cb(28, 0.24, 0.8, 0.02); step.position.set(0, 0.12, -6.7); scene.add(step);
  const colM = pqTube('#cf9f68', 0.45, 3.5); for (let i = 0; i < 10; i++) { const x = -11.25 + i * 2.5; const c = pqMesh(new THREE.CylinderGeometry(0.45, 0.45, 7, 40, 1), colM); c.position.set(x, 4.2, -9);
    const base = cb(1.2, 0.35, 1.2, 0.02); base.position.set(x, 0.88, -9); const capi = cb(1.25, 0.35, 1.25, 0.02); capi.position.set(x, 7.85, -9); scene.add(c, base, capi); }
  const roof = cb(28, 1.0, 4.2, 0.03); roof.position.set(0, 8.5, -9); scene.add(roof);
  // the company: blue painted cardboard boxes, a printed name on the front
  const bg = pqRoundGeo(0.88, 1.7, 0.88, 0.02, 2); const bm = [pqCard('#2358b8', 0.88, 1.7, 0.88), pqCard('#1d4ca6', 0.88, 1.7, 0.88)]; PQ.blocks = []; for (let i = 0; i < PQ_N; i++) { const b = pqMesh(bg, bm[i % 3 ? 0 : 1]); scene.add(b); PQ.blocks.push(b); }
  const nameT = p3Paint(1024, 256, (c) => { c.font = "400 150px 'Lilita One', Fredoka, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 24; c.strokeStyle = '#14234a'; c.strokeText('LA EMPRESA', 512, 135); c.fillStyle = '#ffd21f'; c.fillText('LA EMPRESA', 512, 135); });
  nameT.colorSpace = THREE.SRGBColorSpace; nameT.anisotropy = 8; PQ.name = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: nameT, transparent: true, toneMapped: false })); scene.add(PQ.name);
  // gavel: cardboard tubes, painted brown, gold paper bands
  PQ.gavel = new THREE.Group(); const gh = pqMesh(new THREE.CylinderGeometry(0.34, 0.34, 1.1, 40), pqTube('#8a4a24', 0.34, 0.55)); gh.position.x = -2.4;
  [-0.36, 0.36].forEach((y) => { const b = pqMesh(new THREE.CylinderGeometry(0.355, 0.355, 0.1, 40), pqTube('#e0a83a', 0.355, 0.05, 0.02)); b.position.set(-2.4, y, 0); PQ.gavel.add(b); });
  const hd = pqMesh(new THREE.CylinderGeometry(0.085, 0.085, 2.4, 20), pqTube('#9a5a2c', 0.085, 1.2)); hd.rotation.z = Math.PI / 2; hd.position.x = -1.2; PQ.gavel.add(gh, hd); scene.add(PQ.gavel);
  // cardboard coins
  PQ.coins = []; const coinG = new THREE.CylinderGeometry(0.6, 0.6, 0.11, 64); for (let i = 0; i < 40; i++) { const c = pqMesh(coinG, pqCardCoin()); scene.add(c); PQ.coins.push(c); }
  // the cast
  PQ.man = pqPerson({ skin: '#f1cfae', hair: '#5a3420', iris: '#4a2e1a', top: '#22242e', bottom: '#22242e', shoes: '#1a1210', tie: '#c0262e' }); scene.add(PQ.man);
  PQ.girl = pqPerson({ skin: '#e8b98f', hair: '#8a5a32', iris: '#3a6a3a', top: '#f2c63a', bottom: '#f2c63a', dress: true, belt: '#7a4a22', shoes: '#c98a5a', glasses: '#2a1a12', hairStyle: 'long' }); scene.add(PQ.girl);
  PQ.rep = pqPerson({ skin: '#a8714a', hair: '#1c1410', iris: '#2a1a10', top: '#2f6fb0', bottom: '#3a3a44', shoes: '#2a1c14', hairStyle: 'long' }); scene.add(PQ.rep);
  return st;
};
const pqWall = (k: number, c: Vec3 = [0, 0, 0]) => { PQ.blocks.forEach((b: THREE.Mesh, i: number) => { const col = i % PQ_COLS, row = Math.floor(i / PQ_COLS);
  const x0 = (col - (PQ_COLS - 1) / 2) * 0.9, z0 = (row - (PQ_ROWS - 1) / 2) * 0.9; const u = p3Smooth(p3Clamp(k * 1.6 - pqFr(i * 0.618) * 0.6)); const x1 = (col - (PQ_COLS - 1) / 2) * 1.75, z1 = (row - (PQ_ROWS - 1) / 2) * 1.75; b.visible = true;
  b.position.set(c[0] + p3Lerp(x0, x1, u), c[1] + 0.85 + Math.sin(u * Math.PI) * 0.9, c[2] + p3Lerp(z0, z1, u)); b.rotation.set(Math.sin(u * Math.PI) * (pqFr(i * 0.37) - 0.5) * 0.6, (pqFr(i * 0.71) - 0.5) * 0.25 * u, 0); });
  PQ.name.position.set(c[0], c[1] + 0.95, c[2] + 2.5 * 0.9 + 0.02); PQ.name.visible = k < 0.3; };
const pqGavel = (k: number, p: Vec3) => { PQ.gavel.visible = true; PQ.gavel.position.set(...p); PQ.gavel.rotation.set(0, 0, -1.0 * (1 - k)); };
const pqCoins = (n: number, p: Vec3) => PQ.coins.forEach((c: THREE.Mesh, i: number) => { const f = p3Clamp(n - i); c.visible = f > 0; c.position.set(p[0] + (pqFr(i * 0.57) - 0.5) * 0.05, p[1] + 0.055 + i * 0.112 + (1 - f) * 0.8, p[2] + (pqFr(i * 0.31) - 0.5) * 0.05); c.rotation.y = i * 0.7; });
const pqAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
const pqRest = () => { PQ.blocks.forEach((b: any) => (b.visible = false)); PQ.name.visible = false; PQ.gavel.visible = false; PQ.coins.forEach((c: any) => (c.visible = false)); [PQ.man, PQ.girl, PQ.rep].forEach((p) => (p.visible = false)); };
const pqLook = (pos: Vec3, target: Vec3, fov = 38) => PQ.st.look(pos, target, fov, 0);
const pqShots = <S extends { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }>(shots: S[]) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = pqInit(w); w.present = () => st.render(); pqStyle(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); pqRest(); shot.fn(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), w.s); }; } };
  defineVisuals(V); };
// ---- the sample stills
pqShots([
  // 1. portrait of the owner: the face up close
  { id: 'test-cara', html(w) { pqSign(w, 'JOHN, 16 AÑOS', 300, 110); pqCaption(w, ['Se', 'llamaba', 'John.'], 2); },
    fn(t) { pqAt(PQ.man, [0, 0, 0], 0.15, { t, look: [0.3, 0.1], smile: 0.6, brow: 0.3, armR: [0.2, 0.1, 0.6] }); pqLook([0.35, 1.55, 2.3], [0, 1.45, 0], 34); } },
  // 2. the owner beside his coin tower, x3
  { id: 'test-monedas', html(w) { pqSign(w, '×3', 280, 170); pqCaption(w, ['tres', 'veces', 'más', 'rico.'], 3); },
    fn(t) { pqCoins(20, [0.8, 0, 0]); pqAt(PQ.man, [-0.6, 0, 0.35], 0.4, { t, look: [0.6, 0.3], turn: 0.3, smile: 1, brow: 0.6, armR: [1.2, 0.3, 0.4] }); pqLook([0.2, 1.7, 6.4], [0.1, 1.35, 0], 40); } },
  // 3. the gavel over the company wall
  { id: 'test-pared', html(w) { pqSign(w, '1911', 300, 140); pqCaption(w, ['La', 'Corte', 'Suprema'], 1); },
    fn(t) { pqWall(0); pqGavel(0.55, [2.4, 2.35, 0.6]); pqLook([2.0, 6.2, 11.0], [0, 2.6, 0], 42); } },
  // 4. the wall split in 34
  { id: 'test-pedazos', html(w) { pqSign(w, '34 PEDAZOS', 300, 130); pqCaption(w, ['en', '34', 'pedazos.'], 1); },
    fn(t) { pqWall(1); pqLook([3, 11, 15], [0, 0.4, 0], 44); } },
  // 5. the girl with glasses and the reporter: cast variety, expressions
  { id: 'test-personajes', html(w) { pqSign(w, 'JULIANE, 17 AÑOS', 300, 104); pqCaption(w, ['Tenía', 'diecisiete', 'años.'], 1); },
    fn(t) { pqAt(PQ.girl, [-0.5, 0, 0], 0.35, { t, look: [0.4, 0], turn: 0.25, smile: 0.4, brow: 0.2, armL: [0.1, 0.05, 0.2], armR: [0.3, 0, 1.4] });
      pqAt(PQ.rep, [0.65, 0, -0.2], -0.45, { t, look: [-0.5, 0], turn: -0.2, open: 1, brow: 0.8, armR: [0.9, 0.2, 0.9] }); pqLook([0.1, 1.5, 4.2], [0.05, 1.05, 0], 38); } },
  // 6. surprise close-up: the reporter shocked, eyes wide
  { id: 'test-sorpresa', html(w) { pqCaption(w, ['¡y', 'sobrevivió!'], 1); },
    fn(t) { pqAt(PQ.rep, [0, 0, 0], -0.1, { t, look: [-0.2, 0.2], open: 1, brow: 1, armR: [0.35, 0.55, 1.5], armL: [0.35, 0.55, 1.5] }); pqLook([-0.3, 1.45, 2.9], [0, 1.35, 0], 36); } },
]);
