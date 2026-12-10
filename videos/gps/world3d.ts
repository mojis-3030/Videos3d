// World of "¿Cómo sabe Google Maps dónde estamos?" (3D style). Every name starts with "gp".
// Two sets on one stage: SPACE (st.scene: Earth, 30 satellites, effects) and CITY (GP.city: the giant phone, buildings, a house cutaway).
const GP: any = {};
const GP_R = 6, GP_RO = 16;
const GP_V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const GP_DIR = GP_V(0.35, 0.45, 0.82).normalize();                 // where "you" are on Earth
const GP_P: Vec3 = [GP_DIR.x * GP_R, GP_DIR.y * GP_R, GP_DIR.z * GP_R];
const GP_T1 = new THREE.Vector3().crossVectors(GP_DIR, GP_V(0, 1, 0)).normalize();   // tangents around the pin
const GP_T2 = new THREE.Vector3().crossVectors(GP_T1, GP_DIR).normalize();
const gpAt = (a: number, b: number, r = GP_RO): Vec3 => { const v = GP_DIR.clone().addScaledVector(GP_T1, a).addScaledVector(GP_T2, b).normalize().multiplyScalar(r); return [v.x, v.y, v.z]; };
// the four hero satellites around the pin
const GP_S: Vec3[] = [gpAt(0.75, 0.3), gpAt(-0.75, 0.38), gpAt(0.05, -0.8), gpAt(-0.1, 0.95)];
const gpAdd = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const gpMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const gpLen = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const gpNorm = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const gpCrossV = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a satellite's local frame: out (away from Earth), side, up
const gpFrame = (s: Vec3) => { const out = gpNorm(s), side = gpNorm(gpCrossV(out, [0, 1, 0])), up = gpCrossV(side, out); return { out, side, up }; };

// ---- materials
const gpFresnelMat = (color: string, power = 2.5, side: THREE.Side = THREE.DoubleSide, base = 0.06) => new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(color) }, uOp: { value: 1 }, uPow: { value: power }, uBase: { value: base } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 uColor; uniform float uOp; uniform float uPow; uniform float uBase; varying vec3 vN; varying vec3 vV; void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPow); gl_FragColor = vec4(uColor * (uBase * 5.0 + f), (uBase + f) * uOp); }',
  transparent: true, depthWrite: false, side, blending: THREE.AdditiveBlending,
});
const gpFoil = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.85 }), 'gp-foil', { bump: 0.05, color: `
  vec3 v = p3V(vec2(p3Pos.x + p3Pos.z * 0.8, p3Pos.y + p3Pos.z * 0.6) * 7.0); float c = smoothstep(0.0, 0.35, v.y - v.x);
  diffuseColor.rgb = mix(vec3(0.62, 0.36, 0.06), vec3(1.0, 0.78, 0.3), c * 0.6 + v.z * 0.4); p3Ht = c;` });
const gpCells = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.55 }), 'gp-cells', { color: `
  vec2 q = p3Uv * vec2(12.0, 4.0); vec2 g = fract(q); float line = step(0.9, max(g.x, g.y));
  diffuseColor.rgb = mix(vec3(0.04, 0.13, 0.42) * (0.75 + 0.5 * p3N(floor(q) * 3.1)), vec3(0.8, 0.83, 0.9), line);` });
// ---- procedural textures painted once on the CPU (deterministic): the planet and its clouds
const GP_PERM = (() => { const r = p3Rnd(42), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return Uint8Array.from([...p, ...p]); })();
const gpN3 = (x: number, y: number, z: number) => {
  const P = GP_PERM, X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x - X, fy = y - Y, fz = z - Z;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), xi = X & 255, yi = Y & 255, zi = Z & 255;
  const h = (a: number, b: number, c: number) => P[P[P[(xi + a) & 255] + ((yi + b) & 255)] + ((zi + c) & 255)];
  const l = (a: number, b: number, k: number) => a + (b - a) * k;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w) / 255;
};
const gpFbm = (x: number, y: number, z: number, oct: number, lac = 2.03, gain = 0.5) => { let a = 0.5, s = 0, n = 0; for (let i = 0; i < oct; i++) { s += a * gpN3(x, y, z); n += a; a *= gain; x *= lac; y *= lac; z *= lac; x += 17.1; } return s / n; };
const gpSS = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gpMixC = (a: number[], b: number[], k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const gpHex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const GP_EW = 2048, GP_EH = 1024, GP_SEA = 0.53;
let GP_EARTH_TEX: { map: THREE.Texture; bump: THREE.Texture; rough: THREE.Texture; clouds: THREE.Texture } | null = null;
const gpEarthTextures = () => {
  if (GP_EARTH_TEX) return GP_EARTH_TEX;
  const mk = () => { const c = document.createElement('canvas'); c.width = GP_EW; c.height = GP_EH; const x = c.getContext('2d')!; return { c, x, d: x.createImageData(GP_EW, GP_EH) }; };
  const C = mk(), B = mk(), R = mk(), K = mk();
  const deep = gpHex('#071a52'), mid = gpHex('#0d3c8f'), shal = gpHex('#1786b8'), reef = gpHex('#39c6c4');
  const jungle = gpHex('#1d5f26'), forest = gpHex('#2e6b2f'), grass = gpHex('#6c9a3c'), savan = gpHex('#a59a4d'), sand = gpHex('#d8b77c'), dune = gpHex('#c48f52');
  const tundra = gpHex('#7f8566'), rock = gpHex('#6f5f4f'), snow = gpHex('#f4f7fb');
  for (let j = 0; j < GP_EH; j++) {
    const th = (j + 0.5) / GP_EH * Math.PI, st = Math.sin(th), y = Math.cos(th), lat = Math.abs(y);
    for (let i = 0; i < GP_EW; i++) {
      const ph = (i + 0.5) / GP_EW * Math.PI * 2, x = -Math.cos(ph) * st, z = Math.sin(ph) * st, k = (j * GP_EW + i) * 4;
      const wx = gpFbm(x * 1.4 + 5, y * 1.4, z * 1.4, 3) - 0.5, wy = gpFbm(x * 1.4, y * 1.4 + 9, z * 1.4, 3) - 0.5, wz = gpFbm(x * 1.4, y * 1.4, z * 1.4 + 13, 3) - 0.5;
      const px = x + wx * 0.9, py = y + wy * 0.9, pz = z + wz * 0.9;
      const e = gpFbm(px * 1.7, py * 1.7, pz * 1.7, 7), m = gpFbm(px * 2.4 + 40, py * 2.4, pz * 2.4, 4), fine = gpFbm(x * 22, y * 22, z * 22, 3);
      let col: number[], h = 0, rough = 245;
      if (e < GP_SEA) {
        const dpt = GP_SEA - e;
        col = dpt > 0.09 ? gpMixC(mid, deep, gpSS(0.09, 0.2, dpt)) : dpt > 0.025 ? gpMixC(shal, mid, gpSS(0.025, 0.09, dpt)) : gpMixC(reef, shal, gpSS(0, 0.025, dpt));
        col = gpMixC(col, gpMixC(col, [255, 255, 255], 0.06), fine); rough = 70;
      } else {
        h = e - GP_SEA; const temp = 1 - lat * 1.15 - h * 2.2 + (fine - 0.5) * 0.15;
        if (temp < 0.12) col = gpMixC(tundra, snow, gpSS(0.12, -0.02, temp));
        else if (m < 0.42 && temp > 0.42) col = gpMixC(sand, dune, gpSS(0.3, 0.6, fine)), col = gpMixC(savan, col, gpSS(0.42, 0.36, m));
        else if (temp > 0.62 && m > 0.5) col = gpMixC(forest, jungle, gpSS(0.5, 0.62, m));
        else col = gpMixC(grass, forest, gpSS(0.45, 0.6, m));
        col = gpMixC(col, rock, gpSS(0.09, 0.15, h)); col = gpMixC(col, snow, gpSS(0.16, 0.2, h + (fine - 0.5) * 0.05));
        col = gpMixC(col, gpMixC(col, [0, 0, 0], 0.35), (0.5 - fine) * 0.6 + 0.1);
        col = gpMixC(col, sand, gpSS(0.012, 0.0, h) * 0.5);
      }
      const ice = gpSS(0.91, 0.94, lat + (fine - 0.5) * 0.05); col = gpMixC(col, snow, ice); if (ice > 0.5) rough = 200;
      C.d.data.set([col[0], col[1], col[2], 255], k);
      const hb = Math.min(255, h * 1400 + fine * 25 + ice * 30); B.d.data.set([hb, hb, hb, 255], k);
      R.d.data.set([rough, rough, rough, 255], k);
      // clouds: swirly bands, thinner over the deserts
      const cx = x + wx * 1.6, cy = y * 1.3 + wy * 0.8, cz = z + wz * 1.6;
      const cl = gpFbm(cx * 3.2 + 70, cy * 3.2, cz * 3.2, 6) + 0.08 * Math.cos(y * 9) - (e > GP_SEA && m < 0.42 ? 0.06 : 0);
      const a = gpSS(0.57, 0.74, cl) * 225, sh = 230 + gpFbm(cx * 9, cy * 9, cz * 9, 2) * 25;
      K.d.data.set([sh, sh, Math.min(255, sh + 6), a], k);
    }
  }
  const tex = (o: { c: HTMLCanvasElement; x: CanvasRenderingContext2D; d: ImageData }, srgb: boolean) => { o.x.putImageData(o.d, 0, 0); const t = new THREE.CanvasTexture(o.c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  GP_EARTH_TEX = { map: tex(C, true), bump: tex(B, false), rough: tex(R, false), clouds: tex(K, true) };
  return GP_EARTH_TEX;
};
const gpEarthMat = () => { const T = gpEarthTextures(); return p3Shader(new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: 2.2, roughnessMap: T.rough, roughness: 1, metalness: 0, envMapIntensity: 0.35 }), 'gp-earth-fine', { color: `
  vec3 p = normalize(p3Pos) * 60.0; float d = (p3N(p.xy) + p3N(p.yz + 3.1) + p3N(p.zx + 7.3)) / 3.0, d2 = (p3N(p.xy * 3.7) + p3N(p.yz * 3.7)) * 0.5;
  diffuseColor.rgb *= 0.88 + 0.16 * d + 0.08 * d2;` }); };
const gpCloudMat = () => new THREE.MeshStandardMaterial({ map: gpEarthTextures().clouds, transparent: true, depthWrite: false, roughness: 1 });
// ---- building facades (textured): punched windows with frames, floor slabs, shop fronts, grime; or a glass curtain wall
const GP_FACADE_A = `
  float fy = p3World.y, sx = p3Pos.x + p3Pos.z; vec2 q = vec2(sx * 1.4, fy * 1.05); vec2 cell = floor(q), g = fract(q);
  float r = p3H1(cell + 7.0), r2 = p3H1(cell + 31.0);
  float wx = smoothstep(0.18, 0.2, g.x) * smoothstep(0.82, 0.8, g.x), wy = smoothstep(0.27, 0.29, g.y) * smoothstep(0.86, 0.84, g.y);
  float up = step(1.05, fy), win = wx * wy * up;
  float fr = smoothstep(0.13, 0.15, g.x) * smoothstep(0.87, 0.85, g.x) * smoothstep(0.21, 0.23, g.y) * smoothstep(0.92, 0.9, g.y) * up; fr = max(fr - win, 0.0);
  float mull = win * (1.0 - smoothstep(0.015, 0.03, abs(g.x - 0.5))) + win * (1.0 - smoothstep(0.012, 0.025, abs(g.y - 0.62)));
  float sill = wx * step(0.2, g.y) * step(g.y, 0.27) * up, slab = (1.0 - smoothstep(0.0, 0.05, g.y)) * up;
  vec3 base = pow(diffuseColor.rgb, vec3(1.25)) * (0.9 + 0.16 * p3F(vec2(sx, fy) * 2.5)) * (1.0 + 0.05 * (p3N(vec2(sx * 60.0, fy * 60.0)) - 0.5));
  base *= 1.0 - 0.22 * smoothstep(0.45, 0.9, p3F(vec2(sx * 5.0, fy * 0.5))) * (0.6 + 0.4 * (1.0 - g.y));
  base *= 0.72 + 0.28 * smoothstep(0.0, 1.4, fy);
  vec3 sky = mix(vec3(0.42, 0.62, 0.86), vec3(0.07, 0.16, 0.34), g.y) * (0.8 + 0.35 * r);
  vec3 glass = mix(sky, vec3(0.06, 0.09, 0.15), step(0.72, r) * 0.7);
  glass = mix(glass, vec3(0.98, 0.86, 0.62), step(0.92, r2) * 0.55);
  glass += vec3(0.35) * (1.0 - smoothstep(0.0, 0.09, abs(g.x - g.y * 0.7 - 0.05))) * step(0.4, r2);
  vec3 col = mix(base, min(vec3(1.0), base * 1.25 + 0.08), fr + sill);
  col = mix(col, base * 0.62, slab);
  col = mix(col, glass, win); col = mix(col, vec3(0.88, 0.9, 0.92), mull * 0.9);
  // ground floor: shop windows and an awning
  float gf = 1.0 - step(1.05, fy), shopX = smoothstep(0.08, 0.1, fract(sx * 0.7)) * smoothstep(0.92, 0.9, fract(sx * 0.7));
  float shop = gf * shopX * step(0.08, fy) * step(fy, 0.72), awn = gf * shopX * step(0.76, fy) * step(fy, 0.95);
  float ra = p3H1(vec2(floor(sx * 0.7), 3.0));
  vec3 awc = mix(vec3(0.85, 0.2, 0.22), vec3(0.1, 0.45, 0.75), step(0.5, ra)) * (0.85 + 0.25 * step(0.5, fract(sx * 6.0)));
  col = mix(col, vec3(0.1, 0.12, 0.16) + vec3(0.5, 0.38, 0.2) * smoothstep(0.1, 0.5, fy) * 0.6, shop); col = mix(col, awc, awn);
  diffuseColor.rgb = col; p3Ht = -win * 0.8 + fr * 0.4 + sill * 0.6 - shop * 0.6 + slab * 0.3; p3Rough = 1.0 - 0.85 * max(win, shop);`;
const GP_FACADE_B = `
  float fy = p3World.y, sx = p3Pos.x + p3Pos.z; vec2 q = vec2(sx * 2.2, fy * 1.2); vec2 cell = floor(q), g = fract(q);
  float r = p3H1(cell + 3.0), mul = max(1.0 - smoothstep(0.02, 0.04, min(g.x, 1.0 - g.x)), 1.0 - smoothstep(0.03, 0.06, min(g.y, 1.0 - g.y)));
  float spand = step(0.8, g.y) * step(1.05, fy);
  vec3 tint = diffuseColor.rgb;
  vec3 glass = mix(vec3(0.5, 0.7, 0.92), vec3(0.06, 0.16, 0.34), smoothstep(0.0, 14.0, fy) * 0.6 + g.y * 0.4) * mix(vec3(1.0), tint, 0.45) * (0.88 + 0.22 * r);
  glass += vec3(0.3) * (1.0 - smoothstep(0.0, 0.25, abs(fract(sx * 0.15 - fy * 0.08) - 0.5)));
  vec3 col = mix(glass, tint * 0.35, spand); col = mix(col, vec3(0.82, 0.85, 0.9), mul);
  float gf = 1.0 - step(1.05, fy); col = mix(col, vec3(0.1, 0.12, 0.16) + vec3(0.4, 0.3, 0.15) * smoothstep(0.1, 0.6, fy) * 0.5, gf * (1.0 - mul));
  diffuseColor.rgb = col * (0.8 + 0.2 * smoothstep(0.0, 1.5, fy)); p3Ht = mul * 0.6 + spand * 0.3; p3Rough = mix(0.12, 1.0, max(mul, spand));`;
const gpFacade = (color: string, glass = false) => p3Shader(new THREE.MeshStandardMaterial({ color, roughness: glass ? 0.6 : 0.85, metalness: glass ? 0.25 : 0, envMapIntensity: glass ? 1.2 : 0.7 }), glass ? 'gp-fac-b' : 'gp-fac-a', { bump: 0.02, color: glass ? GP_FACADE_B : GP_FACADE_A, roughness: 'roughnessFactor *= p3Rough;' });
const gpRoofMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#b9b4aa', roughness: 0.95 }), 'gp-roof', { bump: 0.02, color: `
  float n = p3F(p3World.xz * 3.0), tiles = step(0.96, max(fract(p3World.x * 1.5), fract(p3World.z * 1.5)));
  diffuseColor.rgb *= (0.82 + 0.3 * n) * (1.0 - tiles * 0.15); p3Ht = n * 0.5 - tiles;` });
const gpRoadMat = (alongX: boolean) => p3Shader(new THREE.MeshStandardMaterial({ color: '#454b58', roughness: 0.92 }), alongX ? 'gp-road-x' : 'gp-road-z', { bump: 0.01, color: `
  vec2 uv = ${alongX ? 'p3Uv' : 'p3Uv.yx'}; float along = uv.x * 120.0, across = uv.y;
  float n = p3F(p3World.xz * 4.0), grain = p3N(p3World.xz * 70.0);
  vec3 c = diffuseColor.rgb * (0.85 + 0.25 * n) * (0.92 + 0.12 * grain);
  float dash = (1.0 - smoothstep(0.012, 0.02, abs(across - 0.5))) * step(0.5, fract(along * 0.4));
  float edge = 1.0 - smoothstep(0.012, 0.02, min(abs(across - 0.06), abs(across - 0.94)));
  diffuseColor.rgb = mix(mix(c, vec3(0.95, 0.78, 0.25), dash), vec3(0.92), edge * 0.8); p3Ht = grain * 0.3;` });
// rooftop clutter: parapet, AC units, a water tank, an antenna
const gpRooftop = (x: number, y: number, z: number, w: number, d: number, seed: number) => {
  const r = p3Rnd(seed), g = p3Group(), par = p3Std('#d9d3c7', 0.85), metal = p3Std('#aab2bd', 0.45, 0.6), roof = gpRoofMat();
  g.add(p3Mesh(new THREE.BoxGeometry(w + 0.2, 0.12, d + 0.2), roof, { p: [0, 0.06, 0] }));
  for (const [px, pz, sw, sd] of [[0, d / 2 + 0.07, w + 0.2, 0.08], [0, -d / 2 - 0.07, w + 0.2, 0.08], [w / 2 + 0.07, 0, 0.08, d + 0.2], [-w / 2 - 0.07, 0, 0.08, d + 0.2]]) g.add(p3Mesh(new THREE.BoxGeometry(sw, 0.32, sd), par, { p: [px, 0.2, pz] }));
  for (let i = 0; i < 2 + Math.floor(r() * 3); i++) { const ax = (r() - 0.5) * (w - 0.8), az = (r() - 0.5) * (d - 0.8); g.add(p3Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), metal, { p: [ax, 0.3, az] }), p3Mesh(p3Cyl(0.13, 0.13, 0.04, 16), '#5a6270', { p: [ax, 0.49, az] })); }
  if (r() > 0.4) { const tx = (r() - 0.5) * (w - 1.2), tz = (r() - 0.5) * (d - 1.2), wood = p3Std('#8a5a3b', 0.8);
    for (const [lx, lz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) g.add(p3Mesh(p3Cyl(0.04, 0.04, 0.6, 6), metal, { p: [tx + lx, 0.4, tz + lz] }));
    g.add(p3Mesh(p3Cyl(0.45, 0.45, 0.8, 18), wood, { p: [tx, 1.1, tz] }), p3Mesh(p3Cone(0.5, 0.35, 18), '#5a4030', { p: [tx, 1.67, tz] })); }
  if (r() > 0.5) g.add(p3Rod([w * 0.3, 0.1, -d * 0.3], [w * 0.3, 1.6, -d * 0.3], 0.025, metal), p3Mesh(p3Ball(0.06, 8, 6), '#ff3b3b', { p: [w * 0.3, 1.62, -d * 0.3], e: 1 }));
  g.position.set(x, y, z); return g;
};

// ---- satellite (textured hero): .pose(glow). Dish on +Z (lookAt Earth), wings on ±X
const gpSat = () => {
  const foil = gpFoil(), cells = gpCells(), white = p3Std('#f2f4f8', 0.4, 0.1), metal = p3Std('#b9c0cc', 0.3, 0.8);
  const beacon = new THREE.MeshStandardMaterial({ color: '#7ff6ff', emissive: '#3ff0ff', emissiveIntensity: 0.4, roughness: 0.3 });
  const g = p3Group(p3Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.7), foil));
  for (const s of [-1, 1]) {
    g.add(p3Rod([s * 0.3, 0, 0], [s * 0.55, 0, 0], 0.03, metal));
    g.add(p3Mesh(new THREE.BoxGeometry(1.7, 0.035, 0.62), cells, { p: [s * 1.42, 0, 0] }));
  }
  const dish = new THREE.SphereGeometry(0.3, 22, 8, 0, Math.PI * 2, 0, 1.0);
  g.add(p3Mesh(dish, new THREE.MeshStandardMaterial({ color: '#f5f6fa', roughness: 0.35, side: THREE.DoubleSide }), { p: [0, 0, 0.66], r: [-Math.PI / 2, 0, 0] }));
  g.add(p3Rod([0, 0, 0.45], [0, 0, 0.9], 0.015, white));
  g.add(p3Rod([0, 0.3, -0.1], [0, 0.62, -0.25], 0.015, white));
  g.add(p3Mesh(p3Ball(0.06, 12, 8), beacon, { p: [0, 0.65, -0.26], shadow: false }));
  for (let i = 0; i < 4; i++) g.add(p3Mesh(p3Cyl(0.035, 0.035, 0.2, 8), white, { p: [-0.18 + i * 0.12, -0.2, 0.42], r: [Math.PI / 2, 0, 0] }));
  return Object.assign(g, { pose(glow: number) { beacon.emissiveIntensity = 0.4 + glow * 3; } });
};
// a soft glow sprite (so satellites read in wide shots)
let GP_GLOW_TEX: THREE.Texture | null = null;
const gpGlow = (color: string) => {
  GP_GLOW_TEX = GP_GLOW_TEX || p3Paint(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: GP_GLOW_TEX, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
};
// ---- signal shells: expanding cyan bubbles, looping. .pose(t, center, start, amount, maxR, period)
const gpShells = (n = 3, color = '#4ff3ff') => {
  const geo = new THREE.SphereGeometry(1, 28, 18), ms = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, gpFresnelMat(color, 2.2)); m.renderOrder = 5; return m; });
  const g = p3Group(...ms);
  return Object.assign(g, {
    pose(t: number, c: Vec3, start: number, amount = 1, maxR = 3, period = 1.2) {
      ms.forEach((m, i) => {
        const age = ((t - start) / period + i / n) % 1;
        if (t < start || amount <= 0.01) { m.visible = false; return; }
        m.visible = true; m.position.set(...c); m.scale.setScalar(0.15 + age * maxR);
        (m.material as THREE.ShaderMaterial).uniforms.uOp.value = Math.pow(1 - age, 1.6) * amount * 1.1;
      });
    },
  });
};
// ---- beam: dots flowing from a to b along a faint line. mode 'flow' (stream) or 'pulse' (one dot that arrives)
const gpBeam = (n = 14, color = '#5ff6ff', r = 0.07) => {
  const lineM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending });
  const lg = p3Cyl(1, 1, 1, 6), line = new THREE.Mesh(lg, lineM);
  const dots = p3Swarm(n, p3Ball(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#d8ffff' }));
  const glow = p3Swarm(n, p3Ball(1, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  const g = p3Group(line, glow, dots), up = GP_V(0, 1, 0);
  return Object.assign(g, {
    pose(t: number, a: Vec3, b: Vec3, start: number, o: { speed?: number; mode?: 'flow' | 'pulse'; width?: number } = {}) {
      g.visible = t >= start; if (!g.visible) return;
      const L = gpLen(a, b), d = GP_V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), speed = o.speed ?? 8, w = o.width ?? 1;
      const grow = p3Clamp((t - start) * speed / L);
      const end = gpMix(a, b, grow); line.position.set(...gpMix(a, end, 0.5)); line.quaternion.setFromUnitVectors(up, d); line.scale.set(0.018 * w, Math.max(0.001, L * grow), 0.018 * w);
      for (let i = 0; i < n; i++) {
        let u: number;
        if (o.mode === 'pulse') u = i === 0 ? grow : -1;
        else { u = (((t - start) * speed / L) + i / n) % 1; if (u > grow + 1e-4) u = -1; }
        if (u < 0) { dots.hide(i); glow.hide(i); continue; }
        const p = gpMix(a, b, u), s = r * w * (o.mode === 'pulse' ? 2 : 1); dots.put(i, p[0], p[1], p[2], s); glow.put(i, p[0], p[1], p[2], s * 2.6);
      }
      dots.done(); glow.done();
    },
  });
};
// ---- trilateration: three bubbles and the rings where they cut Earth. .pose(sats, grow[3])
const GP_TRI_COLORS = ['#ffd23a', '#ff5fa2', '#4ff3ff'];
const gpTri = () => {
  const geo = new THREE.SphereGeometry(1, 56, 36), tor = new THREE.TorusGeometry(1, 0.014, 8, 120);
  const parts = GP_TRI_COLORS.map((c) => {
    const bub = new THREE.Mesh(geo, gpFresnelMat(c, 3.0)); bub.renderOrder = 4;
    const ring = new THREE.Mesh(tor, new THREE.MeshBasicMaterial({ color: c })); return { bub, ring };
  });
  const g = p3Group(...parts.flatMap((p) => [p.bub, p.ring])), Re = GP_R + 0.03;
  return Object.assign(g, {
    pose(sats: Vec3[], grow: number[], op = 1) {
      parts.forEach(({ bub, ring }, i) => {
        const S = sats[i], k = grow[i] ?? 0, r = gpLen(S, GP_P) * k, D = Math.hypot(...S);
        bub.visible = k > 0.01; bub.position.set(...S); bub.scale.setScalar(Math.max(0.01, r)); (bub.material as THREE.ShaderMaterial).uniforms.uOp.value = 0.5 * op;
        const d = (D * D + Re * Re - r * r) / (2 * D);
        ring.visible = k > 0.01 && Math.abs(d) < Re;
        if (ring.visible) { const a = Math.sqrt(Re * Re - d * d), n = gpNorm(S); ring.position.set(n[0] * d, n[1] * d, n[2] * d); ring.quaternion.setFromUnitVectors(GP_V(0, 0, 1), GP_V(...n)); ring.scale.set(a, a, 1); }
      });
    },
  });
};
// ---- pin ("you"): blue head on a white cone, halo on the ground. .pose(t, pop, size)
const gpPin = () => {
  const blue = new THREE.MeshStandardMaterial({ color: '#2f7bff', emissive: '#2f7bff', emissiveIntensity: 0.6, roughness: 0.3 });
  const haloM = new THREE.MeshBasicMaterial({ color: '#5aa2ff', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  const halo = p3Mesh(new THREE.RingGeometry(0.28, 0.4, 40), haloM, { r: [-Math.PI / 2, 0, 0], shadow: false });
  const body = p3Group(p3Mesh(p3Ball(0.24, 24, 16), blue, { p: [0, 0.78, 0] }), p3Mesh(p3Ball(0.1, 14, 10), '#ffffff', { p: [0, 0.78, 0.2], e: 0.6 }), p3Mesh(p3Cone(0.2, 0.62, 18), p3Std('#ffffff', 0.4), { p: [0, 0.4, 0], r: [Math.PI, 0, 0] }));
  const g = p3Group(body, halo);
  return Object.assign(g, {
    pose(t: number, pop: number, size = 1) {
      g.visible = pop > 0.01; g.scale.setScalar(Math.max(0.01, pop * size));
      const h = (t * 0.9) % 1; halo.scale.setScalar(1 + h * 2.2); haloM.opacity = 0.7 * (1 - h);
    },
  });
};
// ---- clock: white face, coloured rim, hands. .pose(seconds, glow)
const gpClock = (rim = '#2f7bff') => {
  const rimM = new THREE.MeshStandardMaterial({ color: rim, emissive: rim, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.3 });
  const g = p3Group(p3Mesh(p3Cyl(0.5, 0.5, 0.06, 48), p3Std('#fbfbf8', 0.5), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.TorusGeometry(0.5, 0.055, 12, 56), rimM));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(p3Mesh(new THREE.BoxGeometry(0.03, i % 3 ? 0.06 : 0.1, 0.02), '#1d2333', { p: [Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.04], r: [0, 0, -a] })); }
  const handGeo = (w: number, l: number) => { const b = new THREE.BoxGeometry(w, l, 0.02); b.translate(0, l / 2 - 0.05, 0); return b; };
  const min = p3Mesh(handGeo(0.045, 0.34), '#1d2333', { p: [0, 0, 0.05] }), sec = p3Mesh(handGeo(0.022, 0.44), '#e5484d', { p: [0, 0, 0.065] });
  g.add(min, sec, p3Mesh(p3Ball(0.045, 12, 8), '#e5484d', { p: [0, 0, 0.07] }));
  return Object.assign(g, { pose(s: number, glow = 0) { sec.rotation.z = -s / 60 * Math.PI * 2; min.rotation.z = -s / 3600 * Math.PI * 2 - 0.6; rimM.emissiveIntensity = 0.25 + glow * 1.4; } });
};
// ---- atom: nucleus and three orbits with electrons. .pose(t, show)
const gpAtom = () => {
  const cy = new THREE.MeshStandardMaterial({ color: '#7ff6ff', emissive: '#3ff0ff', emissiveIntensity: 0.9, roughness: 0.3 });
  const nuc = p3Group(); const r = p3Rnd(7);
  for (let i = 0; i < 9; i++) nuc.add(p3Mesh(p3Ball(0.11, 14, 10), i % 2 ? '#e5484d' : '#c9ced8', { p: [(r() - 0.5) * 0.22, (r() - 0.5) * 0.22, (r() - 0.5) * 0.22], e: 0.15 }));
  const orbits = [0, 1, 2].map((k) => {
    const o = p3Group(p3Mesh(new THREE.TorusGeometry(0.8, 0.014, 6, 80), cy), p3Mesh(p3Ball(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })));
    o.rotation.set(Math.PI / 2 + (k - 1) * 1.0, k * 1.05, 0); return o;
  });
  const g = p3Group(nuc, ...orbits, gpGlow('#4ff3ff')); (g.children[g.children.length - 1] as THREE.Sprite).scale.setScalar(2.4);
  return Object.assign(g, {
    pose(t: number, show: number, speed = 1) {
      g.visible = show > 0.01; g.scale.setScalar(Math.max(0.01, show)); nuc.rotation.set(t * 0.7, t * 0.5, 0);
      orbits.forEach((o, k) => { const a = t * 3 * speed + k * 2.1; o.children[1].position.set(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0); });
    },
  });
};
// ---- red cross
const gpCross = () => { const m = new THREE.MeshStandardMaterial({ color: '#e5484d', emissive: '#e5484d', emissiveIntensity: 0.4, roughness: 0.3 }); return p3Group(p3Mesh(new THREE.BoxGeometry(1.1, 0.2, 0.14), m, { r: [0, 0, Math.PI / 4] }), p3Mesh(new THREE.BoxGeometry(1.1, 0.2, 0.14), m, { r: [0, 0, -Math.PI / 4] })); };
const gpPop = (o: THREE.Object3D, t: number, t0: number, p: Vec3, s = 1) => { const k = p3Spring(t, t0, 200, 14); o.visible = k > 0.001; o.position.set(...p); o.scale.setScalar(Math.max(0.001, k * s)); };

// ---- phone (textured hero): screen faces +Z, 1.0 x 2.0. .pose(dotX, dotY, trail, alarm, dotPulse)
const gpSrgb = (tx: THREE.Texture) => { tx.colorSpace = THREE.SRGBColorSpace; return tx; };
const gpMapTex = () => gpSrgb(p3Paint(512, 1024, (c) => {
  c.fillStyle = '#eef0e6'; c.fillRect(0, 0, 512, 1024);
  c.fillStyle = '#bfe3a6'; c.fillRect(300, 560, 180, 210); c.fillRect(40, 140, 150, 120);
  c.strokeStyle = '#7cc3f2'; c.lineWidth = 46; c.beginPath(); c.moveTo(-20, 860); c.bezierCurveTo(160, 760, 260, 980, 540, 880); c.stroke();
  c.fillStyle = '#dcdccf'; for (let y = 0; y < 10; y++) for (let x = 0; x < 5; x++) if ((x * 7 + y * 3) % 5) c.fillRect(20 + x * 100, 300 + y * 70 - (y > 6 ? 0 : 0), 70, 44);
  c.strokeStyle = '#ffffff'; c.lineWidth = 16; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 290 + i * 140); c.lineTo(512, 270 + i * 140); c.stroke(); c.beginPath(); c.moveTo(10 + i * 100, 120); c.lineTo(i * 100 - 30, 1024); c.stroke(); }
  c.strokeStyle = '#ffcf4a'; c.lineWidth = 22; c.beginPath(); c.moveTo(-10, 600); c.lineTo(520, 470); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(28, 52, 456, 70, 35); c.fill(); c.fillStyle = '#9aa0ab'; c.font = '30px sans-serif'; c.fillText('Buscar aquí', 70, 98);
  c.fillStyle = '#1d2333'; c.font = 'bold 26px sans-serif'; c.fillText('9:41', 40, 34);
}));
const gpPhone = () => {
  const body = new THREE.MeshStandardMaterial({ color: '#2b3040', roughness: 0.3, metalness: 0.7 });
  const g = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(1.04, 2.04, 0.11, 4, 0.1), body));
  const W = 0.94, H = 1.9, screen = p3Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: gpMapTex() }), { p: [0, 0, 0.0565], shadow: false }); g.add(screen);
  g.add(p3Mesh(new THREE.RoundedBoxGeometry(0.36, 0.36, 0.05, 2, 0.06), body, { p: [-0.26, 0.7, -0.07] }));
  g.add(p3Mesh(p3Cyl(0.07, 0.07, 0.03, 20), '#0d1018', { p: [-0.3, 0.74, -0.1], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Cyl(0.07, 0.07, 0.03, 20), '#0d1018', { p: [-0.2, 0.62, -0.1], r: [Math.PI / 2, 0, 0] }));
  const blue = new THREE.MeshBasicMaterial({ color: '#2f7bff' }), haloM = new THREE.MeshBasicMaterial({ color: '#2f7bff', transparent: true, opacity: 0.3, depthWrite: false });
  const dot = p3Group(p3Mesh(new THREE.CircleGeometry(0.07, 32), '#ffffff', { p: [0, 0, 0.002], shadow: false }), p3Mesh(new THREE.CircleGeometry(0.055, 32), blue, { p: [0, 0, 0.003], shadow: false }));
  const halo = p3Mesh(new THREE.CircleGeometry(0.2, 40), haloM, { p: [0, 0, 0.001], shadow: false }); dot.add(halo); dot.position.z = 0.058; g.add(dot);
  const trail = p3Swarm(30, new THREE.CircleGeometry(0.018, 12), new THREE.MeshBasicMaterial({ color: '#e5484d' })); trail.position.z = 0.0585; g.add(trail);
  const alarmM = new THREE.MeshBasicMaterial({ color: '#ff2d3d', transparent: true, opacity: 0, depthWrite: false });
  g.add(p3Mesh(new THREE.PlaneGeometry(W, H), alarmM, { p: [0, 0, 0.0595], shadow: false }));
  return Object.assign(g, {
    W, H,
    pose(t: number, dx = 0, dy = -0.1, trailFrom: number[] | null = null, alarm = 0, pulse = 0) {
      dot.position.x = dx; dot.position.y = dy;
      const h = (t * 0.8) % 1; halo.scale.setScalar(0.7 + h * 0.6 + pulse * 1.2); haloM.opacity = 0.35 * (1 - h) + pulse * 0.25;
      for (let i = 0; i < 30; i++) {
        if (!trailFrom) { trail.hide(i); continue; }
        const u = i / 29, x = p3Lerp(trailFrom[0], dx, u), y = p3Lerp(trailFrom[1], dy, u);
        if (Math.hypot(dx - trailFrom[0], dy - trailFrom[1]) * u < 0.001 && i) trail.hide(i); else trail.put(i, x, y, 0, 1);
      }
      trail.done(); alarmM.opacity = alarm * 0.35;
    },
  });
};
// ---- house cutaway with router, small phone and a table; cell tower
const gpHouse = () => {
  const wall = p3Std('#f6efe4', 0.85), floor = p3Std('#c98a5a', 0.7), roof = p3Std('#d9534f', 0.6);
  const g = p3Group(
    p3Mesh(new THREE.BoxGeometry(6, 0.2, 4), floor, { p: [0, 0.1, 0] }), p3Mesh(new THREE.BoxGeometry(6, 3.2, 0.2), wall, { p: [0, 1.8, -2] }),
    p3Mesh(new THREE.BoxGeometry(0.2, 3.2, 4), wall, { p: [-3, 1.8, 0] }), p3Mesh(new THREE.BoxGeometry(6.6, 0.3, 4.6), roof, { p: [0, 3.5, 0] }),
    p3Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.9), p3Std('#8a5a3b', 0.6), { p: [0.6, 1.0, 0] }));
  for (const [x, z] of [[-0.1, -0.35], [1.3, -0.35], [-0.1, 0.35], [1.3, 0.35]]) g.add(p3Mesh(p3Cyl(0.04, 0.04, 0.8, 8), '#6b4329', { p: [x + 0.0, 0.6, z] }));
  g.add(p3Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.4), p3Std('#8a5a3b', 0.6), { p: [-1.6, 2.0, -1.75] }));
  const router = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(0.6, 0.12, 0.32, 2, 0.04), '#ffffff'), p3Rod([-0.22, 0.05, -0.1], [-0.28, 0.45, -0.1], 0.015, p3Std('#1d2333', 0.5)), p3Rod([0.22, 0.05, -0.1], [0.28, 0.45, -0.1], 0.015, p3Std('#1d2333', 0.5)));
  for (let i = 0; i < 3; i++) router.add(p3Mesh(p3Ball(0.018, 8, 6), '#3dff7a', { p: [-0.12 + i * 0.12, 0.0, 0.165], e: 1 }));
  router.position.set(-1.6, 2.1, -1.75); g.add(router);
  const small = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(0.26, 0.5, 0.03, 2, 0.03), '#2b3040'), p3Mesh(new THREE.PlaneGeometry(0.23, 0.46), new THREE.MeshBasicMaterial({ color: '#dfe8f2' }), { p: [0, 0, 0.017] }), p3Mesh(new THREE.CircleGeometry(0.03, 20), new THREE.MeshBasicMaterial({ color: '#2f7bff' }), { p: [0, 0, 0.018] }));
  small.position.set(0.6, 1.1, 0.1); small.rotation.x = -Math.PI / 2 + 0.25; g.add(small);
  // wifi arcs (in the XY plane, opening towards +x / down to the table)
  const arcs = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 24, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3dff7a', transparent: true, opacity: 1, depthWrite: false })); m.rotation.z = -Math.PI * 0.6; g.add(m); return m; });
  return Object.assign(g, {
    router, small,
    pose(t: number, wifi: number) {
      arcs.forEach((m, i) => { const age = ((t * 0.9) + i / 3) % 1; m.visible = wifi > 0.01; m.position.set(-1.6, 2.3, -1.6); m.scale.setScalar(0.2 + age * 2.4); (m.material as THREE.MeshBasicMaterial).opacity = (1 - age) * wifi; });
    },
  });
};
const gpTower = () => {
  const m = p3Std('#c9ced8', 0.4, 0.6), g = p3Group(), H = 9;
  const c = (k: number, h: number): Vec3 => { const w = p3Lerp(0.9, 0.2, h / H), a = k * Math.PI / 2 + Math.PI / 4; return [Math.cos(a) * w, h, Math.sin(a) * w]; };
  for (let k = 0; k < 4; k++) { g.add(p3Rod(c(k, 0), c(k, H), 0.05, m)); for (let h = 0; h < H - 1; h += 1.5) g.add(p3Rod(c(k, h), c(k + 1, h + 1.5), 0.025, m)); }
  for (let k = 0; k < 3; k++) { const a = k * 2.09; g.add(p3Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.08), '#ffffff', { p: [Math.cos(a) * 0.35, H - 0.6, Math.sin(a) * 0.35], r: [0, -a, 0] })); }
  g.add(p3Mesh(p3Ball(0.12, 12, 8), '#ff3b3b', { p: [0, H + 0.15, 0], e: 1.2 }));
  return Object.assign(g, { top: [0, H - 0.6, 0] as Vec3 });
};

// ---- the stage
const GP_CITY_SATS: Vec3[] = [[-7, 24, -14], [6, 27, -16], [13, 22, -6], [-13, 20, -5]];
const GP_HX = 40, GP_PHONE: Vec3 = [0, 2.3, 0];
const gpOrbitQ = (i: number) => { const k = Math.floor(i / 5); return new THREE.Quaternion().setFromAxisAngle(GP_V(0, 1, 0), k * Math.PI / 3).multiply(new THREE.Quaternion().setFromAxisAngle(GP_V(1, 0, 0), 0.96)); };
const gpOrbitPos = (i: number, t: number): Vec3 => { const k = Math.floor(i / 5), j = i % 5, a = j * 1.2566 + k * 0.26 + t * 0.07; const v = GP_V(Math.cos(a) * GP_RO, 0, Math.sin(a) * GP_RO).applyQuaternion(gpOrbitQ(i)); return [v.x, v.y, v.z]; };
const gpInit = (w: World) => {
  const st = GP.st = p3Stage(w, { finish: { vignette: 0.45, sat: 1.3, curve: 0.38 } }), sp = st.scene;
  sp.background = new THREE.Color('#030712');
  st.add(new THREE.HemisphereLight('#bcd4ff', '#0a0f20', 0.35));
  const sun = new THREE.DirectionalLight('#fff3df', 2.1); sun.position.set(40, 18, 30); st.add(sun);
  // stars
  const r = p3Rnd(5), N = 1400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), b = 0.4 + r() * 0.6; pos.set([Math.cos(a) * s * 400, u * 400, Math.sin(a) * s * 400], i * 3); col.set([b, b, b * (0.9 + r() * 0.2)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  st.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true })));
  // earth
  GP.earth = st.add(p3Mesh(new THREE.SphereGeometry(GP_R, 192, 128), gpEarthMat(), { shadow: false }));
  GP.clouds = st.add(p3Mesh(new THREE.SphereGeometry(GP_R + 0.07, 160, 100), gpCloudMat(), { shadow: false }));
  const atm = gpFresnelMat('#4aa8ff', 4.0, THREE.FrontSide, 0.0); atm.uniforms.uOp.value = 0.9; st.add(new THREE.Mesh(new THREE.SphereGeometry(GP_R + 0.45, 64, 40), atm));
  // orbits and the constellation
  GP.rings = []; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(GP_RO, 0.03, 4, 200), new THREE.MeshBasicMaterial({ color: '#5fa8ff', transparent: true, opacity: 0.22, depthWrite: false })); m.quaternion.copy(gpOrbitQ(k * 5)).multiply(new THREE.Quaternion().setFromAxisAngle(GP_V(1, 0, 0), Math.PI / 2)); st.add(m); GP.rings.push(m); }
  GP.sats = Array.from({ length: 30 }, () => { const s = st.add(gpSat()), gl = gpGlow('#8ff8ff'); gl.scale.setScalar(2.2); s.add(gl); return s; });
  GP.cShells = GP.sats.map(() => st.add(gpShells(2)));
  GP.hero = GP_S.map(() => st.add(gpSat())); GP.hShells = GP_S.map(() => st.add(gpShells(3)));
  GP.beams = [0, 1, 2, 3].map(() => st.add(gpBeam()));
  GP.tri = st.add(gpTri()); GP.pin = st.add(gpPin());
  GP.pin.position.set(...GP_P); GP.pin.quaternion.setFromUnitVectors(GP_V(0, 1, 0), GP_DIR);
  GP.clockA = st.add(gpClock('#ffb020')); GP.clockB = st.add(gpClock('#2f7bff')); GP.atom = st.add(gpAtom());
  GP.extra = st.add(p3Mesh(p3Cyl(1, 1, 1, 10), new THREE.MeshBasicMaterial({ color: '#ff3b4d' }), { shadow: false }));
  // ---- city
  const city = GP.city = new THREE.Scene(); city.environment = sp.environment;
  city.background = gpSrgb(p3Paint(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1f6fff'); g.addColorStop(0.65, '#7cc4ff'); g.addColorStop(1, '#d9f1ff'); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }));
  const ca = { add: <T extends THREE.Object3D>(o: T, ...more: THREE.Object3D[]): T => { city.add(o, ...more); return o; } };
  p3Lights(ca as any, '#e8f4ff', '#7a8a6a');
  city.traverse((o: any) => { if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(1024, 1024); });
  ca.add(p3Ground('#7fcf6a'));
  const road = p3Std('#4a5160', 0.9), side = p3Std('#d8d4cc', 0.9);
  ca.add(p3Mesh(new THREE.CircleGeometry(4.2, 48), side, { p: [0, 0.02, 0], r: [-Math.PI / 2, 0, 0], shadow: false }));
  const rx = gpRoadMat(true), rz = gpRoadMat(false); for (const m of [rx, rz]) { m.polygonOffset = true; m.polygonOffsetFactor = -1; }
  ca.add(p3Mesh(new THREE.PlaneGeometry(120, 3.2), rx, { p: [0, 0.015, -7], r: [-Math.PI / 2, 0, 0], shadow: false }), p3Mesh(new THREE.PlaneGeometry(3.2, 120), rz, { p: [-7, 0.015, 0], r: [-Math.PI / 2, 0, 0], shadow: false }), p3Mesh(new THREE.PlaneGeometry(3.2, 120), rz, { p: [7, 0.016, 0], r: [-Math.PI / 2, 0, 0], shadow: false }));
  const PAL = ['#ff8a5c', '#ffd166', '#7ad3c0', '#c3a6ff', '#f4f1ea', '#ff6b8b'], cols = PAL.map((c) => gpFacade(c)), glassCols = ['#7ad3ff', '#9fe0d0', '#c3b6ff'].map((c) => gpFacade(c, true)), q = p3Rnd(9);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399 + 0.3, d = 11 + q() * 14, x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 6) continue;
    const bw = 2.5 + q() * 2.5, bd = 2.5 + q() * 2.5, bh = 4 + q() * 9;
    const tall = bh > 10.5;
    ca.add(p3Mesh(new THREE.BoxGeometry(bw, bh, bd), tall ? glassCols[i % 3] : cols[i % cols.length], { p: [x, bh / 2, z] }));
    ca.add(gpRooftop(x, bh, z, bw, bd, 100 + i));
  }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; ca.add(p3Tree([Math.cos(a) * 5.4, 0, Math.sin(a) * 5.4 - 1.5], 0.55 + q() * 0.2)); }
  GP.phone = ca.add(gpPhone()); GP.phone.position.set(...GP_PHONE);
  GP.citySats = GP_CITY_SATS.map((p) => { const s = ca.add(gpSat()); s.position.set(...p); s.scale.setScalar(2.6); s.lookAt(...GP_PHONE); return s; });
  GP.cityShells = GP_CITY_SATS.map(() => ca.add(gpShells(3)));
  GP.cityBeams = GP_CITY_SATS.map(() => ca.add(gpBeam(16, '#5ff6ff', 0.09)));
  GP.arrowUp = ca.add(p3Arrow([0, 3.45, 0], [0, 1, 0], 2.6, '#ffcf4a', 0.12));
  GP.arrowsDown = [-1.3, 0, 1.3].map((x) => ca.add(p3Arrow([x * 1.2, 7.6, 0.2], [-x * 0.25, -1, 0], 3.4, '#4ff3ff', 0.12)));
  GP.cross = ca.add(gpCross()); GP.clockC = ca.add(gpClock('#4ff3ff'));
  // house and tower
  GP.house = ca.add(gpHouse()); GP.house.position.set(GP_HX, 0, 0);
  GP.tower = ca.add(gpTower()); GP.tower.position.set(GP_HX + 5, 0, -7);
  GP.towerShells = ca.add(gpShells(3, '#ffb020'));
  GP.houseBeams = [-1.5, 0.5, 2].map(() => ca.add(gpBeam(10, '#5ff6ff', 0.08)));
  GP.towerBeam = ca.add(gpBeam(10, '#ffb020', 0.06));
  return st;
};
// every frame: everything back to rest, then the shot changes what it needs
const gpRest = (t: number) => {
  const st = GP.st; st.view = st.scene;
  GP.clouds.rotation.y = t * 0.02;
  GP.sats.forEach((s: any, i: number) => { const p = gpOrbitPos(i, t); s.visible = true; s.position.set(...p); s.scale.setScalar(1); s.lookAt(0, 0, 0); s.pose(0); s.children[s.children.length - 1].visible = true; });
  GP.rings.forEach((m: THREE.Mesh) => { m.visible = true; });
  GP.cShells.forEach((c: any) => c.pose(t, [0, 0, 0], 1e9));
  GP.hero.forEach((s: any, i: number) => { s.visible = false; s.position.set(...GP_S[i]); s.scale.setScalar(1); s.lookAt(0, 0, 0); s.pose(0); });
  GP.hShells.forEach((c: any) => c.pose(t, [0, 0, 0], 1e9));
  GP.beams.forEach((b: any) => { b.visible = false; });
  GP.tri.pose(GP_S, [0, 0, 0]); GP.pin.pose(t, 0);
  for (const k of ['clockA', 'clockB', 'atom', 'extra']) GP[k].visible = false;
  // city
  GP.phone.position.set(GP_PHONE[0], GP_PHONE[1] + Math.sin(t * 1.4) * 0.06, GP_PHONE[2]); GP.phone.rotation.set(-0.06, Math.sin(t * 0.6) * 0.06, 0);
  GP.phone.pose(t, 0, -0.1, null, 0, 0);
  GP.citySats.forEach((s: any) => s.pose(0)); GP.cityShells.forEach((c: any) => c.pose(t, [0, 0, 0], 1e9));
  GP.cityBeams.forEach((b: any) => { b.visible = false; });
  GP.arrowUp.grow(0); GP.arrowsDown.forEach((a: any) => a.grow(0)); GP.cross.visible = false; GP.clockC.visible = false;
  GP.house.pose(t, 0); GP.towerShells.pose(t, [0, 0, 0], 1e9); GP.houseBeams.forEach((b: any) => { b.visible = false; }); GP.towerBeam.visible = false;
};
// a key's time inside a scene (or a fallback)
const gpK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const gpGlowAt = (t: number, t0: number) => (t > t0 ? 0.5 + 0.5 * Math.sin((t - t0) * 7) : 0);
// the city camera, with a gentle handheld drift
const gpCityLook = (st: P3Stage, pos: Vec3, target: Vec3, fov = 40, t = 0) => { st.view = GP.city; st.look([pos[0] + Math.sin(t * 0.7) * 0.05, pos[1] + Math.sin(t * 0.9) * 0.04, pos[2]], target, fov); };

// ---- world test shots
const GP_TESTS = [
  // satellite hero: idle, shouting, close
  { id: 'test-sat', fn(t: number, u: number, s: Scene) {
    const S = GP_S[0], f = gpFrame(S), a = (t - s.t0) * 0.4;
    GP.st.look(gpAdd(gpAdd(S, f.out, 3.2 * Math.cos(a)), f.side, 3.2 * Math.sin(a) + 1), S, 40);
    GP.hero[0].visible = true; GP.hero[0].pose(gpGlowAt(t, s.t0 + 1.5));
    GP.hShells[0].pose(t, S, s.t0 + 1.5, 0.8, 1.6);
  } },
  // earth and the constellation, far orbit, shells
  { id: 'test-earth', fn(t: number, u: number, s: Scene) {
    const a = 0.3 + u * 0.6; GP.st.look([Math.sin(a) * 74, 24, Math.cos(a) * 74], [0, 0, 0], 40);
    GP.sats.forEach((x: any, i: number) => { x.scale.setScalar(1.8); GP.cShells[i].pose(t, x.position.toArray(), s.t0 + 1 + i * 0.03, 0.6, 2.4); });
  } },
  // trilateration: three bubbles grow, rings on Earth, the pin
  { id: 'test-tri', fn(t: number, u: number, s: Scene) {
    GP.st.look(gpAdd(gpAdd(gpAdd([0, 0, 0], [GP_DIR.x, GP_DIR.y, GP_DIR.z], 50), [GP_T1.x, GP_T1.y, GP_T1.z], 12 - u * 6), [GP_T2.x, GP_T2.y, GP_T2.z], 4), gpAdd([0, 0, 0], [GP_DIR.x, GP_DIR.y, GP_DIR.z], 9), 40);
    GP.hero.slice(0, 3).forEach((h: any) => { h.visible = true; h.scale.setScalar(1.6); });
    GP.tri.pose(GP_S, [0, 1, 2].map((i) => p3Ramp(t, s.t0 + 0.4 + i * 0.4, s.t0 + 1.6 + i * 0.4)));
    GP.pin.pose(t, p3Spring(t, s.t0 + 3), 2.6);
  } },
  // clocks and the atom next to a satellite
  { id: 'test-clock', fn(t: number, u: number, s: Scene) {
    const S = GP_S[0], f = gpFrame(S), cam = gpAdd(gpAdd(gpAdd(S, f.out, 7), f.side, 0.8), f.up, 0.3);
    GP.st.look(cam, S, 40);
    GP.hero[0].visible = true;
    gpPop(GP.clockA, t, s.t0 + 0.3, gpAdd(S, f.up, 1.6), 0.9); GP.clockA.lookAt(...cam); GP.clockA.pose((t - s.t0) * 20, 0);
    GP.atom.position.set(...gpAdd(S, f.up, -1.7)); GP.atom.pose(t, p3Spring(t, s.t0 + 1.5), 1);
  } },
  // the phone: dot, the drift with trail, the alarm
  { id: 'test-phone', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, [1.3, 2.6, 4.4], [0, 2.4, 0], 40, t);
    const d = p3Ramp(t, s.t0 + 1.5, s.t0 + 3);
    GP.phone.pose(t, 0.3 * d, -0.1 + 0.55 * d, d > 0 ? [0, -0.1] : null, t > s.t0 + 3 ? 1 : 0);
  } },
  // the city: arrow up + cross, then arrows down and beams from the sky satellites, the stopwatch
  { id: 'test-city', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, [5.5, 1.6, 7.5], [0, 4.2, 0], 44, t);
    if (t < s.t0 + 2) { GP.arrowUp.grow(p3Ramp(t, s.t0 + 0.2, s.t0 + 0.7)); gpPop(GP.cross, t, s.t0 + 1, [0, 5.0, 0.3], 0.8); }
    else { GP.arrowsDown.forEach((a: any, i: number) => a.grow(p3Ramp(t, s.t0 + 2 + i * 0.1, s.t0 + 2.5 + i * 0.1))); GP.cityBeams.forEach((b: any, i: number) => b.pose(t, GP_CITY_SATS[i], gpAdd(GP_PHONE, [0, 1, 0]), s.t0 + 2.5, { speed: 18 })); GP.citySats.forEach((x: any) => x.pose(1)); }
    gpPop(GP.clockC, t, s.t0 + 3, [1.5, 3.6, 0.5], 0.9); GP.clockC.lookAt(5.5, 1.6, 7.5); GP.clockC.pose((t - s.t0) * 120);
  } },
  // looking up from the phone at the sky satellites shouting
  { id: 'test-sky', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, [3, 1.2, 6], [0, 18, -11], 55, t);
    GP.citySats.forEach((x: any, i: number) => { x.pose(1); GP.cityShells[i].pose(t, GP_CITY_SATS[i], s.t0, 1, 7); });
  } },
  // house cutaway: beams stop at the roof, wifi, tower rings
  { id: 'test-house', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, [GP_HX + 4 - u * 2, 4.8, 15], [GP_HX + 1, 3.4, -1], 45, t);
    GP.houseBeams.forEach((b: any, i: number) => b.pose(t, [GP_HX - 1.5 + i * 1.7, 30, 0.5], [GP_HX - 1.5 + i * 1.7, 3.66, 0.5], s.t0, { speed: 14 }));
    GP.house.pose(t, p3Ramp(t, s.t0 + 0.8, s.t0 + 1.2));
    GP.towerShells.pose(t, gpAdd([GP_HX + 5, 0, -7], GP.tower.top), s.t0 + 1.5, 1, 4);
    GP.towerBeam.pose(t, gpAdd([GP_HX + 5, 0, -7], GP.tower.top), [GP_HX + 0.6, 1.15, 0.1], s.t0 + 1.8, { speed: 8 });
  } },
];
p3Shots(GP_TESTS, gpInit, (t, u, shot, s) => { gpRest(t); shot.fn(t, u, s); });
