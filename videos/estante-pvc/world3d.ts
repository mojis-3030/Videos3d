// World of "Estante de PVC para zapatos" (3D style). Every name starts with "ep".
// One set: a room (oak floor, warm wall, window). Units are metres, real size.
const EP: any = {};
const EP_W = 0.6, EP_D = 0.3, EP_Y = [0.03, 0.32, 0.61], EP_R = 0.017, EP_RI = 0.0135;
const EP_CORNERS: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];   // front-left, front-right, back-right, back-left
const EP_PAINT = { uPX: { value: -10 }, uPC: { value: new THREE.Color('#ff5a5f') } };   // painted where world x < uPX
const EP_GROUPS = ['cb', 'tb', 'lg', 'cm', 'tm', 'lu', 'ct', 'tt'] as const;
type EpG = typeof EP_GROUPS[number];
type EpPlan = Partial<Record<EpG, number>>;
const EP_DONE = -99;                                   // a plan value meaning "already placed"
const epV = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const epMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];

// ---- time helpers
// a piece that drops h metres and lands at `land` (with a little bounce): null = not there yet, else the height offset
const epFall = (t: number, land: number, h = 0.25): number | null => {
  const tf = 0.22; if (t < land - tf) return null;
  if (t < land) { const k = (t - (land - tf)) / tf; return h * (1 - k * k); }
  const a = t - land; return 0.012 * Math.abs(Math.sin(a * 18)) * Math.exp(-a * 12);
};
const epPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const epK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;

// ---- materials
const EP_PVC_GLSL = `
  float ang = atan(p3Pos.z, p3Pos.x), along = p3Pos.y;
  vec3 c = vec3(0.94, 0.94, 0.92) * (0.975 + 0.03 * p3N(vec2(ang * 6.0, along * 0.8)));
  float pl = 1.0 - smoothstep(0.035, 0.07, abs(ang - 1.3)), dash = step(0.3, fract(along * 11.0)) * step(0.12, fract(along * 2.3));
  c = mix(c, vec3(0.28, 0.33, 0.45), pl * dash * 0.8);
  float d = uHalf - abs(along), ring = 1.0 - smoothstep(0.0, 0.007, d);
  c *= 1.0 - 0.1 * ring * (0.6 + 0.4 * p3N(vec2(ang * 40.0, 3.0)));
  float pm = smoothstep(uPX + 0.03, uPX - 0.03, p3World.x);
  diffuseColor.rgb = mix(c, uPC * (0.95 + 0.05 * p3N(p3World.xy * 300.0)), pm);
  p3Ht = ring * p3N(vec2(ang * 60.0, along * 200.0)) * 0.5 + p3N(vec2(ang * 24.0, along * 1.5)) * 0.1;
  p3Rough = mix(1.0, 1.5, pm);`;
const epPvcMat = (half: number, key: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.32, metalness: 0, envMapIntensity: 0.9 }), 'ep-pvc-' + key,
  { uniforms: { uHalf: { value: half }, ...EP_PAINT }, bump: 0.004, color: EP_PVC_GLSL, roughness: 'roughnessFactor *= p3Rough;' });
const epConnMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, envMapIntensity: 0.8 }), 'ep-conn',
  { uniforms: { ...EP_PAINT }, color: `
  vec3 c = vec3(0.70, 0.73, 0.78) * (0.95 + 0.06 * p3N(p3Pos.xy * 400.0));
  float pm = smoothstep(uPX + 0.03, uPX - 0.03, p3World.x);
  diffuseColor.rgb = mix(c, uPC * 0.88, pm);` });
const epWoodMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, envMapIntensity: 0.5 }), 'ep-wood', { bump: 0.012, color: `
  vec2 p = p3World.xz; float pw = 0.12, row = floor(p.y / pw), off = p3H1(vec2(row, 1.0)) * 1.7, L = 1.15;
  float col = floor((p.x + off) / L), id = p3H1(vec2(row, col * 3.1));
  vec2 g = vec2(fract((p.x + off) / L), fract(p.y / pw));
  float seam = max(1.0 - smoothstep(0.0, 0.035, min(g.y, 1.0 - g.y)), 1.0 - smoothstep(0.0, 0.004, min(g.x, 1.0 - g.x)));
  float grain = p3F(vec2((p.x + off) * 2.5, p.y * 70.0 + id * 10.0));
  float rings = 0.5 + 0.5 * sin(p.y * 110.0 + p3F(vec2((p.x + off) * 1.5, p.y * 6.0 + id)) * 9.0 + id * 20.0);
  vec3 c = mix(vec3(0.74, 0.50, 0.30), vec3(0.50, 0.31, 0.17), 0.4 * id + 0.35 * grain + 0.15 * rings);
  c *= 1.0 - 0.5 * seam;
  diffuseColor.rgb = c; p3Ht = -seam + grain * 0.25;` });
const epWallMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#eab587', roughness: 0.95 }), 'ep-wall', { color: `
  diffuseColor.rgb *= 0.95 + 0.07 * p3F(p3World.xy * 4.0);` });

// ---- PVC tube along y, hollow (outer, inner, two cut rings)
const EP_TMAT: Record<string, THREE.Material> = {};
const epTube = (len: number) => {
  const key = String(Math.round(len * 100));
  const mat = EP_TMAT[key] = EP_TMAT[key] || epPvcMat(len / 2, key);
  EP.innerMat = EP.innerMat || p3Std('#c9c9c4', 0.6);
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(EP_R, EP_R, len, 28, 1, true), mat);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(EP_RI, EP_RI, len, 20, 1, true), EP.innerMat); (inner.material as THREE.Material).side = THREE.BackSide;
  const ringG = new THREE.RingGeometry(EP_RI, EP_R, 28);
  const c1 = new THREE.Mesh(ringG, mat), c2 = new THREE.Mesh(ringG, mat);
  c1.position.y = len / 2; c1.rotation.x = -Math.PI / 2; c2.position.y = -len / 2; c2.rotation.x = Math.PI / 2;
  outer.castShadow = outer.receiveShadow = true;
  return p3Group(outer, inner, c1, c2);
};
// ---- connector: a hub with sockets along the given directions
const epConn = (dirs: Vec3[]) => {
  EP.connMat = EP.connMat || epConnMat();
  const m = EP.connMat, g = p3Group(p3Mesh(new THREE.SphereGeometry(0.027, 20, 14), m));
  const sock = new THREE.CylinderGeometry(0.0225, 0.0225, 0.05, 22), lip = new THREE.CylinderGeometry(0.0245, 0.0245, 0.007, 22);
  for (const d of dirs) {
    const q = new THREE.Quaternion().setFromUnitVectors(epV(0, 1, 0), epV(...d));
    const s = new THREE.Mesh(sock, m); s.quaternion.copy(q); s.position.set(d[0] * 0.035, d[1] * 0.035, d[2] * 0.035); s.castShadow = true;
    const l = new THREE.Mesh(lip, m); l.quaternion.copy(q); l.position.set(d[0] * 0.058, d[1] * 0.058, d[2] * 0.058); l.castShadow = true;
    g.add(s, l);
  }
  return g;
};
const epConnFor = (sx: number, sz: number, ys: number[]) => epConn([[-sx, 0, 0], [0, 0, -sz], ...ys.map((y) => [0, y, 0] as Vec3)]);

// ---- sneaker (original generic design): length along x (toe +x), origin under the middle of the sole
const epShoeGeo = () => {
  if (EP.shoeGeo) return EP.shoeGeo;
  const sh = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const up = new THREE.ExtrudeGeometry(sh([[-0.15, 0.024], [0.15, 0.024], [0.152, 0.042], [0.135, 0.06], [0.08, 0.072], [0.025, 0.088], [-0.045, 0.1], [-0.125, 0.102], [-0.152, 0.088]]),
    { depth: 0.064, bevelEnabled: true, bevelThickness: 0.013, bevelSize: 0.012, bevelSegments: 4, curveSegments: 8 }); up.translate(0, 0, -0.032);
  const so = new THREE.ExtrudeGeometry(sh([[-0.152, 0.004], [0.152, 0.004], [0.16, 0.014], [0.156, 0.028], [-0.156, 0.028], [-0.162, 0.014]]),
    { depth: 0.082, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); so.translate(0, 0, -0.041);
  return (EP.shoeGeo = { up, so });
};
const epShoe = (color: string) => {
  const G = epShoeGeo(), white = EP.white = EP.white || p3Std('#f7f7f4', 0.55), dark = EP.dark = EP.dark || p3Std('#262833', 0.8);
  const body = p3Mesh(G.up, p3Std(color, 0.55)), sole = p3Mesh(G.so, white);
  body.receiveShadow = true;
  const collar = p3Mesh(p3Cyl(0.03, 0.03, 0.012, 20), dark, { p: [-0.085, 0.108, 0], r: [0, 0, 0.08], s: [1.6, 1, 1] });
  const heel = p3Mesh(p3Box(0.012, 0.035, 0.03), dark, { p: [-0.164, 0.085, 0] });
  const g = p3Group(body, sole, collar, heel);
  for (let i = 0; i < 4; i++) { const x = 0.0 + i * 0.022, y = 0.1 - i * 0.0055; g.add(p3Mesh(p3Box(0.007, 0.006, 0.066), white, { p: [x, y, 0], r: [0, 0, -0.3] })); }
  g.add(p3Mesh(p3Box(0.09, 0.012, 0.09), white, { p: [0.105, 0.03, 0], s: [1, 1, 0.98] }));   // toe bumper
  return g;
};

// ---- tools
const epSaw = () => {
  const red = p3Std('#e8343f', 0.4, 0.2), steel = p3Std('#c4cad3', 0.3, 0.8), black = p3Std('#1d1f26', 0.7);
  const g = p3Group(p3Tube([[-0.16, 0, 0], [-0.16, 0.1, 0], [0.16, 0.1, 0], [0.16, 0, 0]], 0.008, red, 24));
  g.add(p3Mesh(p3Box(0.33, 0.014, 0.002), steel));
  for (let i = 0; i < 30; i++) g.add(p3Mesh(p3Cone(0.002, 0.004, 3), steel, { p: [-0.155 + i * 0.0107, -0.009, 0], r: [Math.PI, 0, 0], shadow: false }));
  g.add(p3Mesh(p3Box(0.032, 0.095, 0.026), black, { p: [-0.185, 0.035, 0], r: [0, 0, 0.35] }));
  return g;
};
const epTape = () => {
  const yel = p3Std('#ffcc1a', 0.45), blk = p3Std('#202229', 0.6);
  const tapeM = p3Shader(new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.5 }), 'ep-tape', { color: `
    float x = p3Pos.x; float tk = 1.0 - smoothstep(0.0, 0.12, abs(fract(x * 100.0) - 0.5) - 0.38);
    float big = 1.0 - smoothstep(0.0, 0.04, abs(fract(x * 10.0) - 0.5) - 0.46);
    float m = max(tk * step(0.0, p3Pos.z), big);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08), m);` });
  const caseG = p3Group(p3Mesh(p3Box(0.07, 0.07, 0.034), yel), p3Mesh(p3Cyl(0.02, 0.02, 0.036, 18), blk, { r: [Math.PI / 2, 0, 0] }));
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.002, 0.019), tapeM); strip.castShadow = true;
  const hook = p3Mesh(p3Box(0.004, 0.016, 0.022), p3Std('#9aa2ad', 0.3, 0.8));
  const g = p3Group(caseG, strip, hook);
  return Object.assign(g, { extend(L: number) { const l = Math.max(0.001, L); strip.scale.x = l; strip.position.set(0.035 + l / 2, -0.033, 0); hook.position.set(0.035 + l, -0.028, 0); } });
};
const epGlue = () => {
  const g = p3Group(p3Mesh(p3Cyl(0.04, 0.04, 0.1, 24), p3Std('#2457d6', 0.4)), p3Mesh(p3Cyl(0.0405, 0.0405, 0.042, 24), p3Std('#f4f4f0', 0.5), { p: [0, 0.005, 0] }),
    p3Mesh(p3Cyl(0.03, 0.036, 0.02, 20), p3Std('#1d1f26', 0.6), { p: [0, 0.06, 0] }));
  g.children.forEach((c) => (c.position.y += 0.05));
  return g;
};
const epSpray = () => {
  const can = p3Mesh(p3Cyl(0.032, 0.032, 0.17, 24), p3Std('#ff5a5f', 0.35, 0.3), { p: [0, 0.085, 0] });
  const dome = p3Mesh(new THREE.SphereGeometry(0.032, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), p3Std('#cfd5dd', 0.3, 0.8), { p: [0, 0.17, 0] });
  const cap = p3Mesh(p3Cyl(0.012, 0.012, 0.02, 14), p3Std('#f4f4f0', 0.5), { p: [0, 0.205, 0] });
  const noz = p3Mesh(p3Box(0.008, 0.008, 0.012), p3Std('#1d1f26', 0.5), { p: [0, 0.21, 0.012] });
  const band = p3Mesh(p3Cyl(0.0325, 0.0325, 0.05, 24), p3Std('#ffffff', 0.5), { p: [0, 0.09, 0] });
  return p3Group(can, band, dome, cap, noz);
};
// mist from the spray nozzle: deterministic particles flowing along dir. .pose(t, origin, dir, on)
const epMist = () => {
  const sw = p3Swarm(70, p3Ball(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff7a7e', transparent: true, opacity: 0.35, depthWrite: false }));
  return Object.assign(sw, { pose(t: number, o: Vec3, d: Vec3, on: number) {
    for (let i = 0; i < 70; i++) {
      const age = (t * 2.2 + i * 0.754877) % 1, a = i * 2.39996, sp = 0.05 + 0.6 * age;
      if (on <= 0.01) { sw.hide(i); continue; }
      const px = o[0] + d[0] * age * 0.32 + Math.cos(a) * sp * 0.12, py = o[1] + d[1] * age * 0.32 + Math.sin(a) * sp * 0.12, pz = o[2] + d[2] * age * 0.32 + Math.sin(a * 1.7) * sp * 0.08;
      sw.put(i, px, py, pz, (0.004 + age * 0.02) * on);
    }
    sw.done();
  } });
};

// ---- sprites: labels, check, glow ring
const epSprite = (tex: THREE.Texture, w: number, h: number, additive = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const epLabel = (text: string, bg = '#ffd23a', fg = '#15161c') => {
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
  return epSprite(tex, 0.078 * W / H, 0.078);
};
const epCheck = () => {
  const tex = p3Paint(256, 256, (c) => { c.fillStyle = '#20c46b'; c.beginPath(); c.arc(128, 128, 116, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 30; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(70, 132); c.lineTo(112, 174); c.lineTo(188, 90); c.stroke(); });
  tex.colorSpace = THREE.SRGBColorSpace; return epSprite(tex, 0.12, 0.12);
};
const epRingTex = () => EP.ringTex = EP.ringTex || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 20, 64, 64, 62); g.addColorStop(0, 'rgba(255,220,80,0)'); g.addColorStop(0.55, 'rgba(255,220,80,0.95)'); g.addColorStop(0.75, 'rgba(255,200,40,0.5)'); g.addColorStop(1, 'rgba(255,200,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
// show a sprite that pops at t0 at a position (size multiplier)
const epShow = (sp: THREE.Sprite, t: number, t0: number, p: Vec3, k = 1) => {
  const s = epPop(t, t0) * k; sp.visible = s > 0.01; const [w, h] = sp.userData.size; sp.scale.set(w * s, h * s, 1); sp.position.set(...p);
};

// ---- the rack: every piece with its home, grouped by build step
const epRackBuild = () => {
  const rack = p3Group(), P: Record<string, { o: THREE.Object3D; home: Vec3 }[]> = {};
  const put = (g: string, o: THREE.Object3D, home: Vec3, rot?: Vec3) => { (P[g] = P[g] || []).push({ o, home }); if (rot) o.rotation.set(...rot); rack.add(o); };
  const ys = [[1], [1, -1], [-1]];
  EP_Y.forEach((y, L) => {
    const cg = (['cb', 'cm', 'ct'] as const)[L], tg = (['tb', 'tm', 'tt'] as const)[L];
    for (const [sx, sz] of EP_CORNERS) put(cg, epConnFor(sx, sz, ys[L]), [sx * EP_W / 2, y, sz * EP_D / 2]);
    put(tg, epTube(0.55), [0, y, EP_D / 2], [0, 0, Math.PI / 2]);            // front
    put(tg, epTube(0.25), [EP_W / 2, y, 0], [Math.PI / 2, 0, 0]);            // right side
    put(tg, epTube(0.55), [0, y, -EP_D / 2], [0, 0, Math.PI / 2]);           // back
    put(tg, epTube(0.25), [-EP_W / 2, y, 0], [Math.PI / 2, 0, 0]);           // left side
    if (L < 2) for (const [sx, sz] of EP_CORNERS) put(L === 0 ? 'lg' : 'lu', epTube(0.24), [sx * EP_W / 2, (EP_Y[L] + EP_Y[L + 1]) / 2, sz * EP_D / 2]);
  });
  return { rack, P };
};
// pose the rack: each group lands from its plan time (staggered), undefined groups are hidden
const epRack = (t: number, plan: EpPlan, stag = 0.1) => {
  for (const g of EP_GROUPS) (EP.P[g] as { o: THREE.Object3D; home: Vec3 }[]).forEach((it, i) => {
    const p = plan[g]; if (p === undefined) { it.o.visible = false; return; }
    const off = p <= EP_DONE ? 0 : epFall(t, p + i * stag);
    it.o.visible = off !== null; it.o.position.set(it.home[0], it.home[1] + (off ?? 0), it.home[2]);
  });
};
const EP_ALL: EpPlan = { cb: EP_DONE, tb: EP_DONE, lg: EP_DONE, cm: EP_DONE, tm: EP_DONE, lu: EP_DONE, ct: EP_DONE, tt: EP_DONE };
// the shoes on the rack: home of shoe i (pair per level), and a start spot to fly in from
const EP_SHOE_COLORS = ['#ff3b4e', '#ffc21a', '#2f7bff'];
const epShoeHome = (i: number): { p: Vec3; r: Vec3 } => { const L = Math.floor(i / 2), side = i % 2 ? 1 : -1; return { p: [side * 0.12, EP_Y[2 - L] + EP_R, 0], r: [0, -Math.PI / 2 + side * 0.08, 0] }; };
// fly shoe i from `from` to its home over [t0, t0 + 0.4]
const epShoeFly = (t: number, i: number, t0: number, from: Vec3) => {
  const sh = EP.rs[i], H = epShoeHome(i), k = p3Ramp(t, t0, t0 + 0.4);
  sh.visible = true; const p = epMix(from, H.p, k); sh.position.set(p[0], p[1] + Math.sin(Math.PI * k) * 0.3, p[2]);
  sh.rotation.set(H.r[0] + (1 - k) * 2.5, H.r[1] + (1 - k) * 3, (1 - k) * 1.2);
};
const epShoesOn = (on: boolean) => EP.rs.forEach((sh: THREE.Object3D, i: number) => { sh.visible = on; const H = epShoeHome(i); sh.position.set(...H.p); sh.rotation.set(...H.r); });
// the hook mess: six shoes scattered on the floor (pos, rotation)
const EP_MESS: { p: Vec3; r: Vec3 }[] = [
  { p: [-0.32, 0, 0.12], r: [0, 0.7, 0] }, { p: [-0.12, 0.045, 0.34], r: [Math.PI / 2, 2.2, 0] }, { p: [0.2, 0, 0.18], r: [0, -0.4, 0] },
  { p: [0.38, 0.045, -0.06], r: [Math.PI / 2, 1.1, 0] }, { p: [0.02, 0, -0.14], r: [0, 2.6, 0] }, { p: [-0.42, 0, -0.2], r: [0, -1.3, 0] },
];
const epMess = (t: number, t0: number | null) => EP.ms.forEach((sh: THREE.Object3D, i: number) => {
  const M = EP_MESS[i], off = t0 === null ? 0 : epFall(t, t0 + i * 0.09, 0.9);
  sh.visible = off !== null; sh.position.set(M.p[0], M.p[1] + (off ?? 0), M.p[2]); sh.rotation.set(M.r[0], M.r[1] + (off ?? 0) * 3, M.r[2]);
});
// a row of loose tubes lying on the floor along x: kind 'L' (60), 'S' (30), 'G' (25 legs); pops in (from a drop) at t0 + i*stag
const epRow = (list: THREE.Object3D[], t: number, t0: number | null, z0: number, dz: number, x = 0, stag = 0.07) => list.forEach((o, i) => {
  const off = t0 === null ? null : t0 <= EP_DONE ? 0 : epFall(t, t0 + i * stag, 0.2);
  o.visible = off !== null; o.position.set(x, EP_R + (off ?? 0), z0 + i * dz); o.rotation.set(0, 0, Math.PI / 2);
});

// ---- the set
const epInit = (w: World) => {
  if (EP.st) return EP.st;
  const st = EP.st = p3Stage(w, { finish: { sat: 1.28, curve: 0.36, vignette: 0.38, grain: 0.01 } }), scene = st.scene;
  scene.background = new THREE.Color('#eab587'); scene.environmentIntensity = 0.55; w.renderer.toneMappingExposure = 0.88;
  scene.add(new THREE.HemisphereLight('#fff3e2', '#8a6040', 0.55));
  const sun = new THREE.DirectionalLight('#ffe0b5', 3.2); sun.position.set(-1.6, 2.6, 1.9); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 8 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.015;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#dfe9ff', 0.5); fill.position.set(2, 1.5, 2); scene.add(fill);
  // room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), epWoodMat()); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallM = epWallMat();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallM); back.position.set(0, 2, -0.75); back.receiveShadow = true; scene.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallM); left.position.set(-1.9, 2, 0); left.rotation.y = Math.PI / 2; left.receiveShadow = true; scene.add(left);
  const white = p3Std('#fbfaf6', 0.5);
  scene.add(p3Mesh(p3Box(8, 0.09, 0.02), white, { p: [0, 0.045, -0.74] }), p3Mesh(p3Box(0.02, 0.09, 8), white, { p: [-1.89, 0.045, 0] }));
  // window on the back wall (left of the rack): bright sky glass in a white frame
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ color: '#d9efff', toneMapped: false }));
  glass.position.set(-0.95, 1.05, -0.745); scene.add(glass);
  for (const [x, y, ww, hh] of [[-0.95, 1.55, 0.88, 0.05], [-0.95, 0.55, 0.88, 0.05], [-1.37, 1.05, 0.05, 1.05], [-0.53, 1.05, 0.05, 1.05], [-0.95, 1.05, 0.03, 1.0], [-0.95, 1.05, 0.8, 0.03]]) scene.add(p3Mesh(p3Box(ww, hh, 0.03), white, { p: [x, y, -0.735] }));
  scene.add(p3Mesh(p3Box(0.98, 0.03, 0.08), white, { p: [-0.95, 0.52, -0.71] }));
  // a soft patch of window light on the floor
  const patchT = p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,210,0.55)'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: patchT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  patch.rotation.x = -Math.PI / 2; patch.position.set(-0.55, 0.002, 0.05); scene.add(patch);
  // the rack and its shoes
  const R = epRackBuild(); EP.rack = R.rack; EP.P = R.P; scene.add(EP.rack);
  EP.rs = [0, 1, 2, 3, 4, 5].map((i) => { const s = epShoe(EP_SHOE_COLORS[Math.floor(i / 2)]); EP.rack.add(s); return s; });
  EP.ms = [0, 1, 2, 3, 4, 5].map((i) => scene.add(epShoe(EP_SHOE_COLORS[i % 3])) && scene.children[scene.children.length - 1]);
  // loose tubes on the floor and loose connectors
  EP.rowL = [0, 1, 2, 3, 4, 5].map(() => scene.add(epTube(0.6)) && scene.children[scene.children.length - 1]);
  EP.rowS = [0, 1, 2, 3, 4, 5].map(() => scene.add(epTube(0.3)) && scene.children[scene.children.length - 1]);
  EP.rowG = [0, 1, 2, 3, 4, 5, 6, 7].map(() => scene.add(epTube(0.25)) && scene.children[scene.children.length - 1]);
  EP.c3 = [0, 1, 2, 3, 4, 5, 6, 7].map(() => scene.add(epConn([[1, 0, 0], [0, 0, 1], [0, 1, 0]])) && scene.children[scene.children.length - 1]);
  EP.c4 = [0, 1, 2, 3].map(() => scene.add(epConn([[1, 0, 0], [0, 0, 1], [0, 1, 0], [0, -1, 0]])) && scene.children[scene.children.length - 1]);
  // tools
  EP.saw = scene.add(epSaw()) && scene.children[scene.children.length - 1];
  EP.tape = epTape(); scene.add(EP.tape);
  EP.glue = scene.add(epGlue()) && scene.children[scene.children.length - 1];
  EP.brush = p3Group(p3Rod([0, 0, 0], [0, 0.12, 0], 0.004, p3Std('#c08a50', 0.6)), p3Mesh(p3Box(0.016, 0.03, 0.006), p3Std('#3b2a1e', 0.9), { p: [0, -0.012, 0] })); scene.add(EP.brush);
  EP.spray = scene.add(epSpray()) && scene.children[scene.children.length - 1];
  EP.mist = epMist(); scene.add(EP.mist);
  // labels and effects
  EP.lab = { inch: epLabel('1 pulgada'), x8: epLabel('×8'), x4: epLabel('×4'), l60: epLabel('60 cm'), l30: epLabel('30 cm'), l25: epLabel('25 cm'), n6a: epLabel('×6'), n6b: epLabel('×6'), n8: epLabel('×8') };
  Object.values(EP.lab).forEach((s: any) => scene.add(s));
  EP.check = epCheck(); scene.add(EP.check);
  EP.rings = Array.from({ length: 12 }, () => { const s = epSprite(epRingTex(), 0.11, 0.11, true); scene.add(s); return s; });
  return st;
};
// reset everything a shot may change, then each shot shows what it needs
const epRest = (t: number) => {
  epRack(t, {}); EP.rack.rotation.set(0, 0, 0); EP.rack.position.set(0, 0, 0); EP.rack.scale.setScalar(1);
  epShoesOn(false); EP.ms.forEach((s: any) => (s.visible = false));
  for (const l of [EP.rowL, EP.rowS, EP.rowG, EP.c3, EP.c4]) l.forEach((o: any) => (o.visible = false));
  for (const o of [EP.saw, EP.tape, EP.glue, EP.brush, EP.spray, EP.check]) o.visible = false; EP.spray.scale.setScalar(1);
  EP.mist.pose(t, [0, 0, 0], [1, 0, 0], 0);
  Object.values(EP.lab).forEach((s: any) => (s.visible = false)); EP.rings.forEach((s: any) => (s.visible = false));
  EP_PAINT.uPX.value = -10;
};
// the camera with a gentle handheld drift
const epLook = (pos: Vec3, target: Vec3, fov = 38, t = 0, roll = 0) => EP.st.look([pos[0] + Math.sin(t * 0.8) * 0.006, pos[1] + Math.sin(t * 1.1) * 0.005, pos[2]], target, fov, roll);
// joints of the finished rack (for the glue glow)
const EP_JOINTS: Vec3[] = EP_Y.flatMap((y) => EP_CORNERS.map(([sx, sz]) => [sx * EP_W / 2, y, sz * EP_D / 2] as Vec3));
// shots over the shared set, with access to the scene's World for HTML on top (html runs once, at build)
const epShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = epInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const EP_TESTS = [
  // the room and the hook mess: shoes rain down and bounce
  { id: 'test-room', fn(t: number, u: number, s: Scene) {
    epLook([p3Lerp(0.2, 0.05, u), 1.15, p3Lerp(2.25, 1.95, u)], [0, 0.0, 0.05], 40, t); epMess(t, s.t0 + 0.2);
  } },
  // tube close-up: the hollow cut end, the print line, both connectors
  { id: 'test-tube', fn(t: number, u: number, s: Scene) {
    epLook([0.62, 0.22, 0.5], [0.22, 0.03, 0.02], 36, t);
    epRow(EP.rowL.slice(0, 3), t, EP_DONE, -0.06, 0.05, -0.1);
    EP.c3[0].visible = true; EP.c3[0].position.set(0.33, 0.03, 0.12); EP.c3[0].rotation.set(0, 0.6, 0);
    EP.c4[0].visible = true; EP.c4[0].position.set(0.42, 0.06, -0.02); EP.c4[0].rotation.set(0, -0.4, 0);
    epShow(EP.lab.inch, t, s.t0 + 0.5, [0.25, 0.1, 0.05], 0.5);
  } },
  // the build, every step: corners, bottom tubes, legs, middle, upper legs, top
  { id: 'test-build', fn(t: number, u: number, s: Scene) {
    const a = 0.5 + u * 0.4; epLook([Math.sin(a) * 2.5, 1.25, Math.cos(a) * 2.5], [0, 0.3, 0], 38, t);
    const b = s.t0; epRack(t, { cb: b + 0.3, tb: b + 0.9, lg: b + 1.6, cm: b + 2.3, tm: b + 2.9, lu: b + 3.6, ct: b + 4.3, tt: b + 4.9 });
  } },
  // paint sweep, spray can with mist, shoes fly into place
  { id: 'test-paint', fn(t: number, u: number, s: Scene) {
    epLook([0.5, 0.95, 2.5], [0, 0.32, 0], 38, t); epRack(t, EP_ALL);
    const px = p3Lerp(-0.45, 0.45, p3Ramp(t, s.t0 + 0.2, s.t0 + 2.0)); EP_PAINT.uPX.value = px;
    EP.spray.visible = t < s.t0 + 2.2; EP.spray.position.set(px + 0.02, 0.22, 0.38); EP.spray.rotation.set(-1.25, 0, 0);
    EP.mist.pose(t, [px + 0.02, 0.24, 0.17], [0, 0.1, -1], EP.spray.visible ? 1 : 0);
    for (let i = 0; i < 6; i++) epShoeFly(t, i, s.t0 + 2.3 + i * 0.12, [0.9 - i * 0.1, 0.0, 0.6]);
  } },
  // tools and effects: saw, tape, glue, labels, check, glow rings
  { id: 'test-tools', fn(t: number, u: number, s: Scene) {
    epLook([0.1, 0.8, 1.35], [0.05, 0.05, 0.05], 38, t);
    EP.saw.visible = true; EP.saw.position.set(-0.15, 0.02, 0.15); EP.saw.rotation.set(-Math.PI / 2 + 0.2, 0, 0.2);
    EP.tape.visible = true; EP.tape.position.set(-0.2, 0.035, -0.12); EP.tape.extend(0.5 * p3Ramp(t, s.t0, s.t0 + 1));
    EP.glue.visible = true; EP.glue.position.set(0.3, 0, 0.05);
    EP.spray.visible = true; EP.spray.position.set(0.15, 0, -0.1);
    epShow(EP.lab.l60, t, s.t0 + 0.4, [-0.05, 0.12, -0.12]); epShow(EP.check, t, s.t0 + 0.8, [0.3, 0.22, 0.05]);
    EP.rings.slice(0, 2).forEach((r: any, i: number) => { r.visible = true; const k = 1 + 0.25 * Math.sin(t * 8 + i); r.scale.set(0.11 * k, 0.11 * k, 1); r.position.set(-0.3 + i * 0.12, 0.05, 0.3); });
  } },
  // the finished rack, painted, with its shoes, on a turntable
  { id: 'test-final', fn(t: number, u: number, s: Scene) {
    epLook([0, 1.0, 2.6], [0, 0.3, 0], 38, t); epRack(t, EP_ALL); epShoesOn(true); EP_PAINT.uPX.value = 10;
    EP.rack.rotation.y = u * Math.PI * 2;
  } },
];
epShots(EP_TESTS, (t, u, shot, s) => { epRest(t); shot.fn(t, u, s); });
