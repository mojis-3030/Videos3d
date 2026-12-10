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
const gpEarthMat = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.92, envMapIntensity: 0.25 }), 'gp-earth', { bump: 0.03, color: `
  vec3 p = normalize(p3Pos);
  float n = (p3F(p.xy * 2.3 + 3.0) + p3F(p.yz * 2.3 + 7.0) + p3F(p.zx * 2.3 + 1.0)) / 3.0;
  float land = smoothstep(0.5, 0.515, n), coast = smoothstep(0.42, 0.5, n) * (1.0 - land);
  float d = (p3F(p.xy * 9.0) + p3F(p.yz * 9.0)) * 0.5, dry = smoothstep(0.62, 0.7, n + d * 0.08 - abs(p.y) * 0.05);
  vec3 ocean = mix(vec3(0.01, 0.06, 0.3), vec3(0.03, 0.3, 0.62), coast);
  vec3 ground = mix(mix(vec3(0.14, 0.5, 0.18), vec3(0.32, 0.62, 0.22), d), vec3(0.78, 0.62, 0.34), dry);
  float ice = smoothstep(0.9, 0.94, abs(p.y));
  diffuseColor.rgb = mix(mix(ocean, ground, land), vec3(0.95, 0.97, 1.0), ice); p3Ht = land * d;` });
const gpCloudMat = () => p3Shader(new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false }), 'gp-clouds', { color: `
  vec3 p = normalize(p3Pos); float c = (p3F(p.xy * 4.0 + 11.0) + p3F(p.yz * 4.0 + 5.0) + p3F(p.zx * 4.0 + 2.0)) / 3.0;
  diffuseColor.rgb = vec3(1.0); diffuseColor.a = smoothstep(0.6, 0.72, c) * 0.6;` });
const gpWindows = (color: string) => p3Shader(new THREE.MeshStandardMaterial({ color, roughness: 0.6 }), 'gp-win', { color: `
  vec2 q = vec2(p3World.x + p3World.z, p3World.y) * vec2(1.3, 1.0); vec2 g = fract(q);
  float win = step(0.22, g.x) * step(g.x, 0.78) * step(0.28, g.y) * step(g.y, 0.82) * step(0.9, p3World.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.68, 0.95) * (0.75 + 0.5 * p3H1(floor(q))), win);` });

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
  GP.earth = st.add(p3Mesh(new THREE.SphereGeometry(GP_R, 128, 80), gpEarthMat(), { shadow: false }));
  GP.clouds = st.add(p3Mesh(new THREE.SphereGeometry(GP_R + 0.07, 96, 64), gpCloudMat(), { shadow: false }));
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
  ca.add(p3Mesh(new THREE.PlaneGeometry(120, 3.2), road, { p: [0, 0.015, -7], r: [-Math.PI / 2, 0, 0], shadow: false }), p3Mesh(new THREE.PlaneGeometry(3.2, 120), road, { p: [-7, 0.015, 0], r: [-Math.PI / 2, 0, 0], shadow: false }), p3Mesh(new THREE.PlaneGeometry(3.2, 120), road, { p: [7, 0.016, 0], r: [-Math.PI / 2, 0, 0], shadow: false }));
  const cols = ['#ff8a5c', '#ffd166', '#7ad3c0', '#c3a6ff', '#f4f1ea', '#ff6b8b'].map(gpWindows), q = p3Rnd(9);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399 + 0.3, d = 11 + q() * 14, x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 6) continue;
    const bw = 2.5 + q() * 2.5, bd = 2.5 + q() * 2.5, bh = 4 + q() * 9;
    ca.add(p3Mesh(new THREE.BoxGeometry(bw, bh, bd), cols[i % cols.length], { p: [x, bh / 2, z] }));
    ca.add(p3Mesh(new THREE.BoxGeometry(bw + 0.2, 0.25, bd + 0.2), '#e9e4da', { p: [x, bh + 0.12, z] }));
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
