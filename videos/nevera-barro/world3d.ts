// World of "Nevera de barro" (3D style). Every name starts with "nb".
// One set: a sunny patio corner (wooden deck, whitewashed wall, tile skirting). Units are metres, real size.
// The fridge stands at the origin: big pot (H 0.36) with the small pot inside on a sand layer, rims at the same height.
const NB: any = {};
type NbPot = { H: number; rb: number; rt: number };
const NB_BIG: NbPot = { H: 0.36, rb: 0.15, rt: 0.23 }, NB_SMALL: NbPot = { H: 0.27, rb: 0.1, rt: 0.155 }, NB_TH = 0.016;
const NB_SB = NB_BIG.H - NB_SMALL.H;          // height of the small pot's base inside the big one (top of the sand layer)
const NB_TOPS = NB_BIG.H - 0.02;               // sand fill level (just under the rims)
const NB_DONE = -99;
const NB_WET = { value: 0 }, NB_WETS = { value: 0 }, NB_WETC = { value: 0 };
const nbV2 = (x: number, y: number) => new THREE.Vector2(x, y);
const nbMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
// outer / inner radius of a pot wall at local height y
const nbOut = (p: NbPot, y: number) => p3Lerp(p.rb, p.rt - 0.012, p3Clamp(y / (p.H - 0.04)));
const nbIn = (p: NbPot, y: number) => p3Lerp(p.rb - NB_TH, p.rt - NB_TH - 0.006, p3Clamp((y - NB_TH) / (p.H - 0.04 - NB_TH)));

// ---- time helpers
const nbFall = (t: number, land: number, h = 0.25): number | null => {
  const tf = 0.22; if (t < land - tf) return null;
  if (t < land) { const k = (t - (land - tf)) / tf; return h * (1 - k * k); }
  const a = t - land; return 0.01 * Math.abs(Math.sin(a * 18)) * Math.exp(-a * 12);
};
const nbPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const nbK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const nbFr = (x: number) => x - Math.floor(x);

// ---- materials
const nbClayMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.5 }), 'nb-clay',
  { uniforms: { uWet: NB_WET }, bump: 0.0025, roughness: 'roughnessFactor *= p3Rough;', color: `
  float ang = atan(p3Pos.z, p3Pos.x), y = p3Pos.y;
  float n = p3F(vec2(ang * 4.0, y * 14.0)), rings = sin(y * 150.0 + 2.0 * p3N(vec2(ang * 3.0, y * 9.0)));
  float pores = p3N(vec2(ang * 55.0, y * 190.0)), fine = p3N(vec2(ang * 22.0, y * 80.0));
  vec3 c = mix(vec3(0.56, 0.24, 0.12), vec3(0.74, 0.38, 0.20), 0.7 * n + 0.2 * fine);
  c *= 0.985 + 0.015 * rings;
  c = mix(c, vec3(0.40, 0.17, 0.09), smoothstep(0.82, 0.95, pores) * 0.45);
  c = mix(c, vec3(0.88, 0.66, 0.5), smoothstep(0.88, 0.99, p3N(vec2(ang * 30.0, y * 120.0))) * 0.2);
  float wn = p3F(vec2(ang * 3.0 + 7.0, y * 11.0)), wet = uWet * smoothstep(0.15, 0.55, wn + uWet * 0.45 - 0.2);
  c = mix(c, c * vec3(0.5, 0.42, 0.38), wet);
  diffuseColor.rgb = c; p3Ht = rings * 0.08 + pores * 0.5 + fine * 0.3; p3Rough = 1.0 - 0.55 * wet;` });
const nbCutMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, side: THREE.DoubleSide }), 'nb-clay-cut',
  { uniforms: { uWet: NB_WET }, bump: 0.004, color: `
  vec2 p = p3Pos.xy; float n = p3F(p * 90.0), g = p3N(p * 900.0);
  vec3 c = mix(vec3(0.74, 0.37, 0.18), vec3(0.86, 0.50, 0.28), n) * (0.9 + 0.15 * g);
  diffuseColor.rgb = mix(c, c * vec3(0.55, 0.48, 0.45), uWet * 0.85); p3Ht = g;` });
const nbSandMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.4 }), 'nb-sand',
  { uniforms: { uWetS: NB_WETS }, bump: 0.012, roughness: 'roughnessFactor *= 1.0 - 0.45 * uWetS;', color: `
  vec2 p = vec2(p3World.x + 0.6 * p3World.z, p3World.z + p3World.y);
  float g = p3N(p * 950.0), n = p3F(p * 30.0), s = step(0.93, p3N(p * 420.0));
  vec3 c = mix(vec3(0.78, 0.63, 0.40), vec3(0.92, 0.80, 0.57), n) * (0.86 + 0.22 * g);
  c = mix(c, vec3(0.45, 0.36, 0.28), s * 0.5);
  diffuseColor.rgb = mix(c, c * vec3(0.5, 0.43, 0.36), uWetS); p3Ht = g * 0.6 + n * 0.5;` });
const nbClothMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, side: THREE.DoubleSide }), 'nb-cloth',
  { uniforms: { uWetC: NB_WETC }, bump: 0.004, color: `
  vec2 q = p3Uv * 520.0; float wv = 0.5 + 0.5 * sin(q.x) * sin(q.y);
  float st = step(0.82, fract(p3Uv.x * 7.0)) + step(0.94, fract(p3Uv.x * 7.0 + 0.09)), bo = step(0.9, fract(p3Uv.y * 1.0 + 0.04)) * 0.0;
  vec3 c = mix(vec3(0.96, 0.93, 0.85), vec3(0.17, 0.38, 0.78), clamp(st + bo, 0.0, 1.0));
  c *= 0.9 + 0.12 * wv;
  diffuseColor.rgb = mix(c, c * vec3(0.72, 0.74, 0.8), uWetC); p3Ht = wv;` });
const nbCorkMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'nb-cork', { bump: 0.01, color: `
  vec3 v = p3V(vec2(atan(p3Pos.z, p3Pos.x) * 4.0, p3Pos.y * 260.0) + p3Pos.xz * 200.0);
  vec3 c = vec3(0.74, 0.56, 0.36) * (0.85 + 0.3 * p3N(p3Pos.xz * 500.0 + p3Pos.y * 300.0));
  c *= 1.0 - 0.5 * smoothstep(0.22, 0.0, v.x);
  diffuseColor.rgb = c; p3Ht = v.x;` });
const nbBurlapMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), 'nb-burlap', { bump: 0.008, color: `
  vec2 q = vec2(atan(p3Pos.z, p3Pos.x) * 34.0, p3Pos.y * 220.0); float wv = 0.5 + 0.5 * sin(q.x * 3.14159) * sin(q.y * 3.14159);
  vec3 c = vec3(0.64, 0.50, 0.30) * (0.78 + 0.3 * wv) * (0.9 + 0.15 * p3F(q * 0.3));
  diffuseColor.rgb = c; p3Ht = wv;` });
const nbDeckMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#9c6a42', roughness: 0.75 }), 'nb-deck', { bump: 0.012, color: `
  vec2 p = p3World.xz; float row = floor(p.y / 0.14), id = p3H1(vec2(row, 3.0)), gy = fract(p.y / 0.14);
  float seam = 1.0 - smoothstep(0.0, 0.045, min(gy, 1.0 - gy));
  float grain = p3F(vec2(p.x * 3.0 + id * 11.0, p.y * 60.0)), knot = smoothstep(0.08, 0.0, length(fract(vec2(p.x * 0.7 + id, gy)) - 0.5));
  vec3 c = diffuseColor.rgb * (0.72 + 0.3 * id + 0.22 * grain) * (1.0 - 0.3 * knot);
  c *= 1.0 - 0.6 * seam; diffuseColor.rgb = c; p3Ht = -seam + grain * 0.4;` });
const nbPlasterMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#f2ede4', roughness: 0.95 }), 'nb-plaster', { bump: 0.03, color: `
  vec2 p = p3World.xy; float n = p3F(p * 6.0), f = p3N(p * 70.0);
  diffuseColor.rgb *= 0.9 + 0.1 * n + 0.06 * f; p3Ht = n * 0.6 + f * 0.4;` });
const nbTileMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 }), 'nb-tile', { bump: 0.01, color: `
  vec2 g = fract(p3World.xy / 0.12) - 0.5; float seam = 1.0 - smoothstep(0.44, 0.47, max(abs(g.x), abs(g.y)));
  float r = length(g), ring = smoothstep(0.03, 0.0, abs(r - 0.3)), dotc = smoothstep(0.11, 0.08, r), petal = smoothstep(0.05, 0.0, abs(abs(g.x) - abs(g.y))) * step(r, 0.3);
  vec3 c = mix(vec3(0.97, 0.95, 0.9), vec3(0.1, 0.3, 0.7), clamp(ring + petal * 0.8, 0.0, 1.0));
  c = mix(c, vec3(0.95, 0.65, 0.1), dotc); c = mix(vec3(0.75, 0.72, 0.66), c, seam);
  diffuseColor.rgb = c; p3Ht = seam;` });
const nbAwningMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide }), 'nb-awning', { color: `
  float s = step(0.5, fract(p3Pos.x * 7.0)); diffuseColor.rgb = mix(vec3(0.95, 0.93, 0.88), vec3(0.85, 0.2, 0.22), s);` });

// ---- a pot: two lathe halves (front z>0, back z<0) and the cut faces; .cut(on) shows it cut in half
const nbProfile = (p: NbPot) => {
  const { H, rb, rt } = p, th = NB_TH, ho = 0.022;
  return [[ho, 0], [rb - 0.012, 0], [rb, 0.01], [rt - 0.012, H - 0.04], [rt + 0.006, H - 0.036], [rt + 0.012, H - 0.012], [rt + 0.006, H],
    [rt - th - 0.002, H], [rt - th - 0.006, H - 0.04], [rb - th, th + 0.004], [rb - th - 0.01, th], [ho, th], [ho, 0]];
};
const nbPot = (p: NbPot) => {
  NB.clay = NB.clay || nbClayMat(); NB.cutM = NB.cutM || nbCutMat();
  const pts = nbProfile(p).map(([r, y]) => nbV2(r, y));
  const half = (a: number) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 44, a, Math.PI), NB.clay); m.castShadow = m.receiveShadow = true; return m; };
  const front = half(-Math.PI / 2), back = half(Math.PI / 2);
  const caps = p3Group(...[1, -1].map((s) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.slice(0, -1).map((v) => nbV2(v.x * s, v.y)))), NB.cutM); m.position.z = 0.0008; return m; }));
  const g = p3Group(front, back, caps);
  return Object.assign(g, { cut(on: boolean) { front.visible = !on; caps.visible = on; } });
};
// a ring of sand (inner radius rI, outer rO) at height y; aL = Math.PI for the back half only
const nbRing = (mat: THREE.Material, a0: number, aL: number, seg = 56) => {
  const n = seg + 1, pos = new Float32Array(n * 6), idx: number[] = [];
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.frustumCulled = false;
  return Object.assign(m, { set(rI: number, rO: number, y: number) {
    for (let i = 0; i < n; i++) { const th = a0 + (aL * i) / seg, s = Math.sin(th), c = Math.cos(th), w = 0.004 * Math.sin(th * 7 + 1.3) + 0.003 * Math.sin(th * 13);
      pos.set([s * rI, y + w * 0.4, c * rI], i * 6); pos.set([s * rO, y + w, c * rO], i * 6 + 3); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  } });
};
// the sand: ring on top (full or back half) + the cut face; .pose(h, withSmall, cut)
const nbSand = () => {
  const m = NB.sandM = NB.sandM || nbSandMat(), full = nbRing(m, 0, Math.PI * 2), back = nbRing(m, Math.PI / 2, Math.PI);
  const face = new THREE.Mesh(new THREE.BufferGeometry(), m); face.position.z = 0.0012; let key = '';
  const g = p3Group(full, back, face);
  return Object.assign(g, { pose(h: number, small: boolean, cut: boolean) {
    g.visible = h > NB_TH + 0.002; if (!g.visible) return;
    const rI = small && h > NB_SB ? nbOut(NB_SMALL, h - NB_SB) + 0.002 : 0.001, rO = nbIn(NB_BIG, h) + 0.002;
    full.visible = !cut; back.visible = cut; (cut ? back : full).set(rI, rO, h); face.visible = cut;
    const k = h.toFixed(3) + small;
    if (cut && k !== key) {
      key = k; const B = NB_BIG, S = NB_SMALL, th = NB_TH;
      const P: [number, number][] = [[-nbIn(B, h), h], [-nbIn(B, th), th], [nbIn(B, th), th], [nbIn(B, h), h]];
      if (small && h > NB_SB) P.push([nbOut(S, h - NB_SB), h], [S.rb, NB_SB], [-S.rb, NB_SB], [-nbOut(S, h - NB_SB), h]);
      face.geometry.dispose(); face.geometry = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, y]) => nbV2(x, y))));
    }
  } });
};
// falling grains (sand) or drops (water) from a source point down to a level: .pose(t, on, src, level, rate, spread, vx)
const nbStream = (n: number, geo: THREE.BufferGeometry, mat: THREE.Material) => {
  const sw = p3Swarm(n, geo, mat);
  return Object.assign(sw, { pose(t: number, on: boolean, src: Vec3, level: number, rate = 1.6, spread = 0.012, dir: Vec3 = [0, 0, 0]) {
    const T = Math.sqrt((2 * Math.max(0.01, src[1] - level)) / 9.8);
    for (let i = 0; i < n; i++) {
      if (!on) { sw.hide(i); continue; }
      const ph = nbFr(t * rate + i * 0.754877), tau = ph * T, a = nbFr(i * 0.618034) - 0.5, b = nbFr(i * 0.381966 + 0.2) - 0.5;
      const y = src[1] + dir[1] * tau - 4.9 * tau * tau;
      if (y < level) { sw.hide(i); continue; }
      sw.put(i, src[0] + dir[0] * tau + a * spread * (1 + ph), y, src[2] + dir[2] * tau + b * spread * (1 + ph), 1, 1, 1, i, i * 2, 0);
    }
    sw.done();
  } });
};

// ---- props
const nbCork = () => p3Mesh(new THREE.CylinderGeometry(0.027, 0.02, 0.04, 20), NB.corkM = NB.corkM || nbCorkMat());
const nbLump = () => p3Mesh(p3Blob((x, y, z) => { const k = 1 + 0.18 * p3Noise3(x * 3, y * 3, z * 3); return [x * 0.028 * k, y * 0.02 * k, z * 0.028 * k]; }, undefined, 24, 18), p3Std('#7a3a1c', 0.55));
const nbBag = () => {
  const prof = [[0, 0], [0.12, 0], [0.145, 0.03], [0.155, 0.15], [0.14, 0.23], [0.13, 0.25], [0.15, 0.275], [0.16, 0.28]].map(([r, y]) => nbV2(r, y));
  const bag = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), nbBurlapMat()); bag.castShadow = true;
  const top = p3Mesh(p3Blob((x, y, z) => [x * 0.135, Math.max(0, y) * 0.06, z * 0.135], undefined, 28, 16), NB.sandM = NB.sandM || nbSandMat(), { p: [0, 0.235, 0] });
  return p3Group(bag, top);
};
const nbCan = () => {
  const green = p3Std('#2a9a5b', 0.32, 0.35), dark = p3Std('#1e6e40', 0.35, 0.4);
  const body = p3Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 28), green);
  const cap = p3Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.012, 28), dark, { p: [0, 0.085, 0] });
  const spout = p3Rod([0.06, -0.03, 0], [0.2, 0.11, 0], 0.012, green), rose = p3Mesh(new THREE.CylinderGeometry(0.026, 0.014, 0.03, 16), dark, { p: [0.21, 0.12, 0], r: [0, 0, -Math.PI / 4] });
  const handle = p3Mesh(new THREE.TorusGeometry(0.06, 0.009, 8, 24, Math.PI), dark, { p: [-0.02, 0.085, 0] });
  const tip = new THREE.Object3D(); tip.position.set(0.225, 0.13, 0);
  const g = p3Group(body, cap, spout, rose, handle, tip);
  return Object.assign(g, { tip });
};
const nbClothFolded = () => p3Group(...[0, 1, 2].map((i) => p3Mesh(p3Box(0.22, 0.016, 0.16), NB.clothM = NB.clothM || nbClothMat(), { p: [0, 0.008 + i * 0.016, 0], r: [0, i * 0.05, 0] })));
// the cloth over the pot: a grid that falls from flat (above) to draped over the rim; .pose(u, top, R)
const nbCloth = () => {
  const S = 0.6, geo = new THREE.PlaneGeometry(S, S, 34, 34); geo.rotateX(-Math.PI / 2);
  const base = Float32Array.from(geo.attributes.position.array as Float32Array), pos = geo.attributes.position;
  const m = new THREE.Mesh(geo, NB.clothM = NB.clothM || nbClothMat()); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  return Object.assign(m, { pose(t: number, u: number, top: number, R: number) {
    m.visible = u > 0.001; if (!m.visible) return;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2], r = Math.hypot(x, z) + 1e-6, a = Math.atan2(z, x);
      const k = p3Smooth(p3Clamp(u * 1.5 - r * 0.9));
      const fx = x, fy = top + 0.28 * (1 - p3Smooth(p3Clamp(u * 1.2))) + 0.012 * Math.sin(x * 20 + t * 6) * (1 - u), fz = z;
      let dx: number, dy: number, dz: number;
      if (r <= R) { dx = x; dz = z; dy = top + 0.006 + 0.03 * (1 - (r / R) ** 2); }
      else { const d = r - R, rr = R + 0.014 + d * 0.13 + 0.012 * Math.sin(a * 9) * Math.min(1, d * 10); dx = (Math.cos(a) * rr); dz = (Math.sin(a) * rr); dy = top - d * 0.93 + 0.01 * Math.sin(a * 9 + 1); }
      pos.setXYZ(i, p3Lerp(fx, dx, k), p3Lerp(fy, dy, k), p3Lerp(fz, dz, k));
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  } });
};
const nbPainted = () => {
  const pts = nbProfile(NB_BIG).slice(0, 7).map(([r, y]) => nbV2(r, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), p3Std('#1f63d8', 0.14, 0.05)); m.castShadow = true;
  const band = p3Mesh(new THREE.TorusGeometry(0.205, 0.006, 8, 40), p3Std('#fff4d6', 0.2), { p: [0, 0.24, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 1] });
  const band2 = p3Mesh(new THREE.TorusGeometry(0.18, 0.006, 8, 40), p3Std('#ffcf3a', 0.2), { p: [0, 0.15, 0], r: [Math.PI / 2, 0, 0] });
  return p3Group(m, band, band2);
};
// fruits and vegetables (a set that drops into the small pot)
const nbFruits = () => {
  const red = p3Std('#e2261f', 0.3), green = p3Std('#2f8f2a', 0.5), orange = p3Std('#f07a12', 0.55), yellow = p3Std('#f6d31c', 0.4), pep = p3Std('#3aa526', 0.25);
  const tomato = (p: Vec3) => p3Group(p3Mesh(new THREE.SphereGeometry(0.036, 22, 16), red, { s: [1, 0.82, 1] }), p3Mesh(p3Cone(0.02, 0.01, 6), green, { p: [0, 0.03, 0], s: [1, 0.4, 1] }), p3Mesh(p3Cyl(0.003, 0.003, 0.014, 5), green, { p: [0, 0.038, 0] }));
  const carrot = () => p3Group(p3Mesh(p3Cone(0.019, 0.15, 14), orange, { r: [Math.PI, 0, 0] }), ...[-0.4, 0, 0.4].map((a) => p3Mesh(p3Cone(0.006, 0.07, 5), green, { p: [Math.sin(a) * 0.02, 0.105, 0], r: [0, 0, a] })));
  const lemon = () => p3Mesh(new THREE.SphereGeometry(0.03, 20, 14), yellow, { s: [1.3, 1, 1] });
  const pepper = () => p3Group(p3Mesh(p3Blob((x, y, z) => { const k = 1 + 0.12 * Math.cos(Math.atan2(z, x) * 4); return [x * 0.035 * k, y * 0.042, z * 0.035 * k]; }, undefined, 24, 16), pep), p3Mesh(p3Cyl(0.005, 0.006, 0.02, 6), green, { p: [0, 0.045, 0] }));
  const items: { o: THREE.Object3D; home: Vec3; rot: Vec3 }[] = [
    { o: tomato([0, 0, 0]), home: [-0.05, 0.29, 0.04], rot: [0.2, 0, 0.1] }, { o: tomato([0, 0, 0]), home: [0.045, 0.295, 0.055], rot: [-0.2, 1, 0] },
    { o: carrot(), home: [0.02, 0.29, -0.06], rot: [0.3, 0.3, -0.5] }, { o: carrot(), home: [-0.04, 0.29, -0.05], rot: [0.3, 1.3, 0.45] },
    { o: lemon(), home: [0.07, 0.29, -0.01], rot: [0, 0.6, 0.2] }, { o: pepper(), home: [-0.075, 0.295, -0.005], rot: [0.2, 0, -0.3] },
  ];
  items.forEach((it) => it.o.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }));
  const g = p3Group(...items.map((i) => i.o));
  return Object.assign(g, { pose(t: number, t0: number, stag = 0.1) { items.forEach((it, i) => {
    const off = t0 <= NB_DONE ? 0 : nbFall(t, t0 + i * stag, 0.35); it.o.visible = off !== null; it.o.position.set(it.home[0], it.home[1] + (off ?? 0), it.home[2]); it.o.rotation.set(...it.rot);
  }); } });
};
// thermometer: board, glass tube, liquid from red (hot) to blue (cold). .pose(level 0..1, cold 0..1)
const nbThermo = () => {
  const board = p3Mesh(p3Box(0.26, 1.15, 0.03), p3Std('#fbfaf6', 0.5), { p: [0, 0.6, -0.03] });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0.05, depthWrite: false })); glass.position.set(0, 0.68, 0.02);
  const liqM = p3Std('#ff1a2b', 0.35, 0, 0.6), bulb = p3Mesh(p3Ball(0.07, 22, 16), liqM, { p: [0, 0.18, 0.02] });
  const liq = p3Mesh(p3Cyl(0.022, 0.022, 1, 14), liqM, { p: [0, 0.2, 0.02] });
  const ticks = p3Group(); for (let i = 0; i < 9; i++) ticks.add(p3Mesh(p3Box(i % 2 ? 0.04 : 0.07, 0.008, 0.005), p3Std('#15161c', 0.5), { p: [0.075, 0.3 + i * 0.09, -0.012] }));
  const g = p3Group(board, ticks, liq, bulb, glass), hot = new THREE.Color('#ff1a2b'), cold = new THREE.Color('#1a8dff');
  g.scale.setScalar(0.4);
  return Object.assign(g, { pose(level: number, c: number) { const L = 0.05 + 0.85 * p3Clamp(level); liq.scale.set(1, L, 1); liq.position.y = 0.2 + L / 2; liqM.color.lerpColors(hot, cold, p3Clamp(c)); liqM.emissive.copy(liqM.color); } });
};

// ---- sprites: labels, puffs, heat, drops, wind, rings
const nbSprite = (tex: THREE.Texture, w: number, h: number, additive = false, depth = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: depth, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = depth ? 5 : 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const NB_LH = 0.07;   // label height in metres
const nbLabel = (text: string, bg = '#ffd23a', fg = '#15161c') => {
  const H = 200, font = '900 118px Inter, "DejaVu Sans", Arial, sans-serif';
  const m = document.createElement('canvas').getContext('2d')!; m.font = font;
  const tw = Math.ceil(m.measureText(text).width) + 80, W = tw + 30;
  const tex = p3Paint(W, H, (c) => {
    c.font = font; const x0 = 12;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(x0 + 6, 22, tw, H - 36, 40); c.fill();
    c.fillStyle = bg; c.strokeStyle = fg; c.lineWidth = 10; c.beginPath(); c.roundRect(x0, 12, tw, H - 36, 40); c.fill(); c.stroke();
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x0 + tw / 2, H / 2 - 4);
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  return nbSprite(tex, NB_LH * W / H, NB_LH);
};
const nbSoft = (rgb: string, core = 0.9) => p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.45, `rgba(${rgb},${core * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const nbCross = () => nbSprite(p3Paint(256, 256, (c) => { c.lineCap = 'round'; for (const [w, col] of [[54, '#15161c'], [34, '#ff2b3b']] as [number, string][]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(40, 40); c.lineTo(216, 216); c.moveTo(216, 40); c.lineTo(40, 216); c.stroke(); } }), 0.36, 0.36);
const nbShow = (sp: THREE.Sprite, t: number, t0: number, p: Vec3, k = 1) => {
  const s = nbPop(t, t0) * k; sp.visible = s > 0.01; const [w, h] = sp.userData.size; sp.scale.set(w * s, h * s, 1); sp.position.set(...p);
};
const nbPool = (n: number, tex: THREE.Texture, additive: boolean, depth: boolean) => Array.from({ length: n }, () => { const s = nbSprite(tex, 1, 1, additive, depth); NB.st.scene.add(s); return s; });
const nbSet = (s: THREE.Sprite, p: Vec3, size: number, op: number, sx = 1) => { s.visible = op > 0.01 && size > 0.0005; s.position.set(...p); s.scale.set(size * sx, size, 1); (s.material as THREE.SpriteMaterial).opacity = op; };
// vapor rising from the outside of the big pot (k = strength)
const nbVapor = (t: number, k: number, cut = false) => NB.puffs.forEach((s: THREE.Sprite, i: number) => {
  if (k <= 0.01) { s.visible = false; return; }
  const ph = nbFr(t * 0.32 + i * 0.754877), a = cut ? (i % 2 ? 0.25 : -0.25) * Math.PI + Math.PI * (i % 2 ? 1 : 0) + (nbFr(i * 0.37) - 0.5) * 1.2 : i * 2.39996;
  const y0 = 0.06 + nbFr(i * 0.618) * 0.26, r = nbOut(NB_BIG, y0) + 0.01 + ph * 0.09, y = y0 + ph * 0.34;
  nbSet(s, [Math.cos(a) * r, y, Math.sin(a) * r], 0.05 + ph * 0.13, Math.sin(Math.PI * ph) * 0.5 * k);
});
// heat (orange) leaving the inner pot through the sand and the clay, in the cut plane
const nbHeat = (t: number, k: number) => NB.heat.forEach((s: THREE.Sprite, i: number) => {
  if (k <= 0.01) { s.visible = false; return; }
  const ph = nbFr(t * 0.45 + i * 0.618034), side = i % 2 ? 1 : -1, x0 = (nbFr(i * 0.381966) - 0.5) * 0.14, y0 = 0.14 + nbFr(i * 0.754877) * 0.17;
  const x = p3Lerp(x0, side * 0.34, p3Smooth(ph)), y = y0 + ph * ph * 0.2;
  nbSet(s, [x, y, 0.03], 0.06 + 0.02 * Math.sin(t * 9 + i), Math.sin(Math.PI * ph) * k);
});
// water drops (blue) crossing the wet sand and the wall of the big pot, in the cut plane
const nbSeep = (t: number, k: number) => NB.drops.forEach((s: THREE.Sprite, i: number) => {
  if (k <= 0.01) { s.visible = false; return; }
  const ph = nbFr(t * 0.6 + i * 0.754877), side = i % 2 ? 1 : -1, y = 0.1 + nbFr(i * 0.618034) * 0.22;
  const r0 = nbOut(NB_SMALL, y - NB_SB) + 0.01, r1 = nbOut(NB_BIG, y) + 0.015, r = p3Lerp(r0, r1, ph);
  nbSet(s, [side * r, y + ph * 0.01, 0.03], 0.03, Math.min(1, Math.sin(Math.PI * ph) * 1.6) * k);
});
const nbWind = (t: number, k: number) => NB.wind.forEach((s: THREE.Sprite, i: number) => {
  if (k <= 0.01) { s.visible = false; return; }
  const ph = nbFr(t * 0.7 + i * 0.618034), y = 0.12 + nbFr(i * 0.754877) * 0.4, z = 0.35 - nbFr(i * 0.381966) * 0.7;
  nbSet(s, [p3Lerp(-0.75, 0.75, ph), y + 0.03 * Math.sin(ph * 8 + i), z], 0.012, Math.sin(Math.PI * ph) * 0.8 * k, 22);
});
const nbGlow = (t: number, pts: Vec3[], t0: number, k = 1, size = 0.09) => pts.forEach((p, n) => {
  const r = NB.rings[n], s = nbPop(t, t0 + n * 0.04) * k * (1 + 0.18 * Math.sin(t * 9 + n)); r.visible = s > 0.01; r.scale.set(size * s, size * s, 1); r.position.set(...p);
});

// ---- the set
const nbInit = (w: World) => {
  if (NB.st) return NB.st;
  const st = NB.st = p3Stage(w, { finish: { sat: 1.16, curve: 0.34, vignette: 0.34, grain: 0.01 } }), scene = st.scene;
  scene.background = new THREE.Color('#ffe2b8'); scene.environmentIntensity = 0.55; w.renderer.toneMappingExposure = 0.8;
  scene.add(new THREE.HemisphereLight('#fff2dc', '#7a5434', 0.75));
  const sun = NB.sun = new THREE.DirectionalLight('#fff0d8', 3.1); sun.position.set(1.8, 3.4, 2.2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 8 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01;
  scene.add(sun, sun.target);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), nbDeckMat()); deck.rotation.x = -Math.PI / 2; deck.receiveShadow = true; scene.add(deck);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4, 1, 1), nbPlasterMat()); wall.position.set(0, 2, -0.9); wall.receiveShadow = true; scene.add(wall);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.24), nbTileMat()); tiles.position.set(0, 0.12, -0.895); tiles.receiveShadow = true; scene.add(tiles);
  // a plant in a yellow glazed pot, back left
  const pp = p3Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 28), p3Std('#f2b31a', 0.2), { p: [-0.62, 0.12, -0.62] }); pp.castShadow = true; scene.add(pp);
  const leaf = p3Std('#2f8a3a', 0.6), leaf2 = p3Std('#46a845', 0.55), R = p3Rnd(7);
  for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = 0.05 + R() * 0.12, h = 0.3 + R() * 0.35;
    scene.add(p3Mesh(p3Blob((x, y, z) => [x * 0.022, y * 0.075, z * 0.006]), i % 2 ? leaf : leaf2, { p: [-0.62 + Math.cos(a) * r, h, -0.62 + Math.sin(a) * r * 0.6], r: [Math.sin(a) * 0.5, a, Math.cos(a) * 0.6] })); }
  // the fridge
  NB.big = nbPot(NB_BIG); NB.small = nbPot(NB_SMALL); scene.add(NB.big, NB.small);
  NB.sand = nbSand(); scene.add(NB.sand);
  NB.cork = [nbCork(), nbCork()]; NB.lump = nbLump(); scene.add(...NB.cork, NB.lump);
  NB.grains = nbStream(260, new THREE.IcosahedronGeometry(0.0035, 0), p3Std('#d9b77d', 0.9)); scene.add(NB.grains);
  NB.dropsW = nbStream(140, new THREE.SphereGeometry(0.0038, 8, 6), new THREE.MeshStandardMaterial({ color: '#bfeeff', roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#6fd3ff', emissiveIntensity: 0.35 })); scene.add(NB.dropsW);
  NB.scoop = p3Group(p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.15, 18, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.3, metalness: 0.8, side: THREE.DoubleSide }), { r: [0, 0, Math.PI / 2] }),
    p3Rod([-0.075, 0, 0], [-0.17, 0.03, 0], 0.01, p3Std('#c23b2b', 0.5)));
  NB.scoopSand = p3Mesh(p3Box(0.12, 0.02, 0.06), NB.sandM, { p: [0, -0.02, 0] }); NB.scoop.add(NB.scoopSand); scene.add(NB.scoop);
  NB.bag = nbBag(); NB.can = nbCan(); NB.folded = nbClothFolded(); NB.painted = nbPainted(); scene.add(NB.bag, NB.can, NB.folded, NB.painted);
  NB.cloth = nbCloth(); scene.add(NB.cloth);
  NB.fruits = nbFruits(); scene.add(NB.fruits);
  NB.th1 = nbThermo(); NB.th2 = nbThermo(); scene.add(NB.th1, NB.th2);
  NB.awning = p3Group(p3Mesh(p3Box(1.5, 0.01, 1.0), nbAwningMat()), ...[-0.7, 0.7].map((x) => p3Mesh(p3Cyl(0.012, 0.012, 1.2, 8), p3Std('#4a4a4a', 0.5, 0.5), { p: [x, -0.6, 0.48] })));
  NB.awning.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); scene.add(NB.awning);
  // labels and effects
  NB.lab = { big: nbLabel('GRANDE'), small: nbLabel('PEQUEÑA'), paint: nbLabel('SIN PINTAR'), sand: nbLabel('ARENA'), water: nbLabel('AGUA'), cloth: nbLabel('ALGODÓN'),
    cork: nbLabel('CORCHO'), clay: nbLabel('O BARRO'), same: nbLabel('MISMA ALTURA'), fill: nbLabel('HASTA ARRIBA'), slow: nbLabel('DESPACIO'),
    evap: nbLabel('EVAPORACIÓN', '#ffffff'), heat: nbLabel('CALOR FUERA', '#ff7a1a', '#15161c'), cold: nbLabel('FRESCO', '#4fb3ff'), shade: nbLabel('SOMBRA'), air: nbLabel('AIRE', '#ffffff'),
    t35: nbLabel('35 °C', '#ff3b4e', '#ffffff'), t25: nbLabel('25 °C', '#1a8dff', '#ffffff'), minus: nbLabel('-10 °C', '#1a8dff', '#ffffff'), x2: nbLabel('×2 AL DÍA'), wet: nbLabel('BIEN MOJADA') };
  Object.values(NB.lab).forEach((s: any) => scene.add(s));
  NB.cross = nbCross(); scene.add(NB.cross);
  NB.rings = nbPool(10, nbSoft('255,214,60'), true, false);
  NB.puffs = nbPool(26, nbSoft('255,255,255', 0.75), false, true);
  NB.heat = nbPool(22, nbSoft('255,120,30', 1), true, false);
  NB.drops = nbPool(16, nbSoft('60,170,255', 1), false, false);
  NB.wind = nbPool(10, p3Paint(256, 32, (c) => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 10, 256, 12); }), false, false);
  NB.coolGlow = nbSprite(nbSoft('120,200,255', 0.8), 0.3, 0.3, false, false); scene.add(NB.coolGlow);
  return st;
};
// everything hidden / reset; then each shot poses only what it needs
const nbRest = (t: number) => {
  NB_WET.value = 0; NB_WETS.value = 0; NB_WETC.value = 0;
  for (const p of [NB.big, NB.small]) { p.visible = false; p.cut(false); p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  NB.sand.pose(0, false, false); NB.grains.pose(t, false, [0, 1, 0], 0); NB.dropsW.pose(t, false, [0, 1, 0], 0);
  for (const o of [...NB.cork, NB.lump, NB.scoop, NB.bag, NB.can, NB.folded, NB.painted, NB.th1, NB.th2, NB.awning, NB.cross, NB.coolGlow]) { o.visible = false; o.rotation.set(0, 0, 0); }
  NB.cloth.pose(t, 0, 0, 0); NB.fruits.visible = false; NB.sun.intensity = 3.3;
  Object.values(NB.lab).forEach((s: any) => (s.visible = false));
  for (const l of [NB.rings, NB.puffs, NB.heat, NB.drops, NB.wind]) l.forEach((s: any) => (s.visible = false));
};
const nbLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0) => NB.st.look([pos[0] + Math.sin(t * 0.8) * 0.004, pos[1] + Math.sin(t * 1.1) * 0.003, pos[2]], target, fov, roll);
const nbOrbit = (t: number, a: number, r: number, h: number, target: Vec3, fov = 40, roll = 0) => nbLook([target[0] + Math.sin(a) * r, h, target[2] + Math.cos(a) * r], target, fov, t, roll);
// the assembled fridge (both pots, sand level h); cut = cut in half
const nbFridge = (h = NB_TOPS, cut = false, small = true) => {
  NB.big.visible = true; NB.big.cut(cut); NB.small.visible = small; NB.small.cut(cut); NB.small.position.set(0, NB_SB, 0);
  NB.sand.pose(h, small, cut);
};
const nbShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = nbInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const NB_TESTS = [
  { id: 'test-hero', fn(t: number, u: number, s: Scene) {
    nbLook([0.75, 0.55, 2.0], [0.1, 0.24, 0], 40, t); nbFridge(); NB_WET.value = 0.8; NB_WETS.value = 1; NB_WETC.value = 1;
    NB.cloth.pose(t, 1, NB_BIG.H, NB_BIG.rt + 0.01); nbVapor(t, 1);
    NB.th1.visible = true; NB.th1.position.set(0.36, 0, 0.08); NB.th1.pose(1 - u * 0.6, u);
  } },
  { id: 'test-materials', fn(t: number, u: number, s: Scene) {
    nbLook([0.05, 1.9, 1.35], [0.02, -0.02, 0.05], 40, t);
    NB.big.visible = true; NB.big.position.set(-0.2, 0, -0.18); NB.small.visible = true; NB.small.position.set(0.24, 0, -0.18);
    NB.painted.visible = true; NB.painted.position.set(0.02, 0, 0.12); NB.painted.scale.setScalar(0.7); nbShow(NB.cross, t, s.t0 + 0.3, [0.02, 0.2, 0.12], 0.8);
    NB.bag.visible = true; NB.bag.position.set(-0.24, 0, 0.32); NB.can.visible = true; NB.can.position.set(0.24, 0.085, 0.3); NB.folded.visible = true; NB.folded.position.set(0.0, 0, 0.45);
    nbShow(NB.lab.big, t, s.t0 + 0.5, [-0.2, 0.45, -0.18]); nbShow(NB.lab.small, t, s.t0 + 0.7, [0.24, 0.36, -0.18]);
  } },
  { id: 'test-corks', fn(t: number, u: number, s: Scene) {
    nbLook([0.15, 1.45, 1.25], [0.02, 0.12, 0], 40, t);
    NB.big.visible = true; NB.big.rotation.set(Math.PI, 0, 0); NB.big.position.set(-0.16, NB_BIG.H, -0.05);
    NB.small.visible = true; NB.small.rotation.set(Math.PI, 0, 0); NB.small.position.set(0.2, NB_SMALL.H, 0.08);
    const c0 = nbFall(t, s.t0 + 0.8, 0.3), c1 = nbFall(t, s.t0 + 1.0, 0.3);
    NB.cork[0].visible = c0 !== null; NB.cork[0].position.set(-0.16, NB_BIG.H + 0.012 + (c0 ?? 0), -0.05);
    NB.cork[1].visible = c1 !== null; NB.cork[1].position.set(0.2, NB_SMALL.H + 0.012 + (c1 ?? 0), 0.08);
    nbShow(NB.lab.cork, t, s.t0 + 1.2, [0.0, 0.5, 0.0]);
  } },
  { id: 'test-cut', fn(t: number, u: number, s: Scene) {
    nbLook([0, 0.32, 1.75], [0, 0.2, 0], 40, t);
    const h = p3Lerp(NB_SB, NB_TOPS, p3Ramp(t, s.t0 + 0.5, s.t0 + 2.5)); nbFridge(h, true); NB_WETS.value = p3Ramp(t, s.t0 + 2.5, s.t0 + 3.2); NB_WET.value = NB_WETS.value * 0.8;
    NB.scoop.visible = t < s.t0 + 2.5; NB.scoop.position.set(-0.19, 0.5, -0.02); NB.scoop.rotation.set(0, 0, -0.5);
    NB.grains.pose(t, t < s.t0 + 2.5, [-0.16, 0.47, -0.04], h, 1.6, 0.02);
    const k = p3Ramp(t, s.t0 + 3, s.t0 + 3.5); nbHeat(t, k); nbSeep(t, k); nbVapor(t, k, true);
    NB.coolGlow.visible = k > 0; NB.coolGlow.position.set(0, 0.22, 0.02); (NB.coolGlow.material as THREE.SpriteMaterial).opacity = 0.5 * k;
  } },
  { id: 'test-pour', fn(t: number, u: number, s: Scene) {
    nbLook([0.5, 0.85, 1.35], [-0.04, 0.32, 0], 40, t); nbFridge(); NB_WETS.value = u; NB_WET.value = u * 0.8;
    NB.can.visible = true; NB.can.position.set(-0.28, 0.58, 0.05); NB.can.rotation.set(0, 0, -0.55); NB.can.updateMatrixWorld(true);
    const tp = NB.can.tip.getWorldPosition(new THREE.Vector3()); NB.dropsW.pose(t, true, [tp.x, tp.y, tp.z], NB_TOPS, 2.2, 0.03, [0.35, 0, 0]);
  } },
  { id: 'test-cloth', fn(t: number, u: number, s: Scene) {
    nbLook([0.8, 0.95, 1.8], [0.05, 0.2, 0], 40, t); nbFridge(); NB_WET.value = 0.8; NB_WETS.value = 1; NB_WETC.value = 1;
    NB.fruits.visible = true; NB.fruits.pose(t, s.t0 + 0.2);
    NB.cloth.pose(t, p3Ramp(t, s.t0 + 1.2, s.t0 + 2.4), NB_BIG.H, NB_BIG.rt + 0.01);
    NB.awning.visible = true; NB.awning.position.set(p3Lerp(1.8, 0.35, p3Ramp(t, s.t0 + 2.6, s.t0 + 3.4)), 1.0, 0.3); nbWind(t, p3Ramp(t, s.t0 + 3.3, s.t0 + 3.8));
  } },
];
nbShots(NB_TESTS, (t, u, shot, s) => { nbRest(t); shot.fn(t, u, s); });
