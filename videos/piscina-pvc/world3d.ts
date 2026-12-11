// World of "Piscina de PVC en el patio" (3D style). Every name starts with "pc".
// One set: a sunny back yard (lawn, wooden fence, patio strip). Units are metres, real size.
// The frame: long side along z (2 m), short side along x (1 m); bottom rectangle y 0.03, top y 0.43.
const PC: any = {};
const PC_HX = 0.5, PC_HZ = 1.0, PC_Y = [0.03, 0.43], PC_R = 0.017, PC_RI = 0.0135;
const PC_CORNERS: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];   // front-left, front-right, back-right, back-left
const PC_GROUPS = ['cb', 'lb', 'sb', 'tb', 'pc', 'pm', 'top'] as const;
type PcG = typeof PC_GROUPS[number];
type PcPlan = Partial<Record<PcG, number>>;
const PC_DONE = -99;
const pcV = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const pcMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];

// ---- time helpers
const pcFall = (t: number, land: number, h = 0.35): number | null => {
  const tf = 0.24; if (t < land - tf) return null;
  if (t < land) { const k = (t - (land - tf)) / tf; return h * (1 - k * k); }
  const a = t - land; return 0.014 * Math.abs(Math.sin(a * 18)) * Math.exp(-a * 12);
};
const pcPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const pcK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;

// ---- materials
const PC_PVC_GLSL = `
  float ang = atan(p3Pos.z, p3Pos.x), along = p3Pos.y;
  vec3 c = vec3(0.95, 0.95, 0.93) * (0.975 + 0.03 * p3N(vec2(ang * 6.0, along * 0.8)));
  float pl = 1.0 - smoothstep(0.035, 0.07, abs(ang - 1.3)), dash = step(0.3, fract(along * 11.0)) * step(0.12, fract(along * 2.3));
  c = mix(c, vec3(0.28, 0.33, 0.45), pl * dash * 0.8);
  float d = uHalf - abs(along), ring = 1.0 - smoothstep(0.0, 0.007, d);
  c *= 1.0 - 0.1 * ring;
  diffuseColor.rgb = c; p3Ht = ring * p3N(vec2(ang * 60.0, along * 200.0)) * 0.5;`;
const pcPvcMat = (half: number, key: string) => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.32, envMapIntensity: 0.9 }), 'pc-pvc-' + key,
  { uniforms: { uHalf: { value: half } }, bump: 0.004, color: PC_PVC_GLSL });
const pcGrassMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), 'pc-grass', { bump: 0.02, color: `
  vec2 p = p3World.xz; float n = p3F(p * 1.6), f = p3N(p * 90.0), stripe = step(0.5, fract(p.x * 0.45 + 0.1));
  vec3 c = mix(vec3(0.13, 0.40, 0.07), vec3(0.24, 0.55, 0.11), 0.5 * n + 0.3 * stripe + 0.12 * f);
  c *= 0.92 + 0.12 * p3N(p * 25.0);
  diffuseColor.rgb = c; p3Ht = f * 0.4;` });
const pcWoodMat = (key: string, tint: string) => p3Shader(new THREE.MeshStandardMaterial({ color: tint, roughness: 0.8 }), 'pc-wood-' + key, { bump: 0.01, color: `
  vec2 p = vec2(p3World.x + p3World.z, p3World.y); float plank = floor(p.x / 0.16), id = p3H1(vec2(plank, 2.0));
  float gx = fract(p.x / 0.16), seam = 1.0 - smoothstep(0.0, 0.05, min(gx, 1.0 - gx));
  float grain = p3F(vec2(p.x * 40.0 + id * 9.0, p.y * 2.5));
  vec3 c = diffuseColor.rgb * (0.78 + 0.25 * id + 0.18 * grain); c *= 1.0 - 0.55 * seam;
  diffuseColor.rgb = c; p3Ht = -seam + grain * 0.3;` });
const pcTarpMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.6 }), 'pc-tarp', { bump: 0.006, color: `
  vec2 q = (abs(p3World.y - 0.43) < 0.6 ? vec2(p3World.x + p3World.z, p3World.y + p3World.z * 0.0) : p3World.xz) * 260.0;
  float weave = 0.5 + 0.5 * sin(q.x) * sin(q.y), crease = p3F(p3World.xz * 7.0 + p3World.y * 5.0);
  vec3 c = vec3(0.08, 0.36, 0.82) * (0.88 + 0.1 * weave + 0.18 * crease);
  diffuseColor.rgb = c; p3Ht = weave * 0.3 + crease;` });
const pcWaterMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82, envMapIntensity: 1.3 }), 'pc-water',
  { uniforms: { uT: P3_T }, bump: 0.02, color: `
  vec2 p = p3World.xz * 5.0; float a = p3N(p + vec2(uT * 0.7, uT * 0.4)), b = p3N(p * 1.7 - vec2(uT * 0.5, uT * 0.6));
  float c = a * 0.5 + b * 0.5, line = 1.0 - smoothstep(0.0, 0.06, abs(c - 0.5));
  vec3 col = mix(vec3(0.05, 0.62, 0.86), vec3(0.2, 0.86, 0.95), 0.5 * a);
  diffuseColor.rgb = mix(col, vec3(0.92, 1.0, 1.0), line * 0.55); p3Ht = c + 0.3 * p3N(p * 4.0 + uT);` });

// ---- PVC tube along y (hollow) and connectors
const PC_TMAT: Record<string, THREE.Material> = {};
const pcTube = (len: number) => {
  const key = String(Math.round(len * 100));
  const mat = PC_TMAT[key] = PC_TMAT[key] || pcPvcMat(len / 2, key);
  PC.innerMat = PC.innerMat || new THREE.MeshStandardMaterial({ color: '#c9c9c4', roughness: 0.6, side: THREE.BackSide });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(PC_R, PC_R, len, 24, 1, true), mat);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(PC_RI, PC_RI, len, 16, 1, true), PC.innerMat);
  const ringG = new THREE.RingGeometry(PC_RI, PC_R, 24), c1 = new THREE.Mesh(ringG, mat), c2 = new THREE.Mesh(ringG, mat);
  c1.position.y = len / 2; c1.rotation.x = -Math.PI / 2; c2.position.y = -len / 2; c2.rotation.x = Math.PI / 2;
  outer.castShadow = outer.receiveShadow = true;
  return p3Group(outer, inner, c1, c2);
};
const pcConn = (dirs: Vec3[]) => {
  PC.connMat = PC.connMat || p3Std('#b8bec8', 0.45);
  const m = PC.connMat, g = p3Group(p3Mesh(new THREE.SphereGeometry(0.027, 18, 12), m));
  const sock = new THREE.CylinderGeometry(0.0225, 0.0225, 0.05, 20), lip = new THREE.CylinderGeometry(0.0245, 0.0245, 0.007, 20);
  for (const d of dirs) {
    const q = new THREE.Quaternion().setFromUnitVectors(pcV(0, 1, 0), pcV(...d));
    const s = new THREE.Mesh(sock, m); s.quaternion.copy(q); s.position.set(d[0] * 0.035, d[1] * 0.035, d[2] * 0.035); s.castShadow = true;
    const l = new THREE.Mesh(lip, m); l.quaternion.copy(q); l.position.set(d[0] * 0.058, d[1] * 0.058, d[2] * 0.058);
    g.add(s, l);
  }
  return g;
};

// ---- sprites: labels, check, glow rings
const pcSprite = (tex: THREE.Texture, w: number, h: number, additive = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const pcLabel = (text: string, bg = '#ffd23a', fg = '#15161c') => {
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
  return pcSprite(tex, 0.2 * W / H, 0.2);   // world size: 20 cm tall (this set is seen from farther away)
};
const pcRingTex = () => PC.ringTex = PC.ringTex || p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 20, 64, 64, 62); g.addColorStop(0, 'rgba(255,220,80,0)'); g.addColorStop(0.55, 'rgba(255,220,80,0.95)'); g.addColorStop(0.75, 'rgba(255,200,40,0.5)'); g.addColorStop(1, 'rgba(255,200,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const pcShow = (sp: THREE.Sprite, t: number, t0: number, p: Vec3, k = 1) => {
  const s = pcPop(t, t0) * k; sp.visible = s > 0.01; const [w, h] = sp.userData.size; sp.scale.set(w * s, h * s, 1); sp.position.set(...p);
};

// ---- the frame: every piece with its home, grouped by build step
const pcFrameBuild = () => {
  const frame = p3Group(), P: Record<string, { o: THREE.Object3D; home: Vec3 }[]> = {};
  const put = (g: string, o: THREE.Object3D, home: Vec3, rot?: Vec3) => { (P[g] = P[g] || []).push({ o, home }); if (rot) o.rotation.set(...rot); frame.add(o); };
  PC_Y.forEach((y, L) => {
    const up = L === 0 ? 1 : -1, cg = L === 0 ? 'cb' : 'top', lg = L === 0 ? 'lb' : 'top', sg = L === 0 ? 'sb' : 'top', tg = L === 0 ? 'tb' : 'top';
    for (const [sx, sz] of PC_CORNERS) put(cg, pcConn([[-sx, 0, 0], [0, 0, -sz], [0, up, 0]]), [sx * PC_HX, y, sz * PC_HZ]);
    for (const sx of [1, -1]) put(tg, pcConn([[0, 0, 1], [0, 0, -1], [0, up, 0]]), [sx * PC_HX, y, 0]);
    for (const [sx, sz] of PC_CORNERS) put(lg, pcTube(0.9), [sx * PC_HX, y, sz * PC_HZ / 2], [Math.PI / 2, 0, 0]);   // long halves
    for (const sz of [1, -1]) put(sg, pcTube(0.9), [0, y, sz * PC_HZ], [0, 0, Math.PI / 2]);                          // short sides
  });
  for (const [sx, sz] of PC_CORNERS) put('pc', pcTube(0.34), [sx * PC_HX, (PC_Y[0] + PC_Y[1]) / 2, sz * PC_HZ]);
  for (const sx of [1, -1]) put('pm', pcTube(0.34), [sx * PC_HX, (PC_Y[0] + PC_Y[1]) / 2, 0]);
  return { frame, P };
};
const pcFrame = (t: number, plan: PcPlan, stag = 0.08) => {
  for (const g of PC_GROUPS) (PC.P[g] as { o: THREE.Object3D; home: Vec3 }[]).forEach((it, i) => {
    const p = plan[g]; if (p === undefined) { it.o.visible = false; return; }
    const off = p <= PC_DONE ? 0 : pcFall(t, p + i * stag);
    it.o.visible = off !== null; it.o.position.set(it.home[0], it.home[1] + (off ?? 0), it.home[2]);
  });
};
const PC_ALL: PcPlan = { cb: PC_DONE, lb: PC_DONE, sb: PC_DONE, tb: PC_DONE, pc: PC_DONE, pm: PC_DONE, top: PC_DONE };
const PC_JOINTS: Vec3[] = PC_Y.flatMap((y) => [...PC_CORNERS.map(([sx, sz]) => [sx * PC_HX, y, sz * PC_HZ] as Vec3), [PC_HX, y, 0] as Vec3, [-PC_HX, y, 0] as Vec3]);

// ---- the tarp liner: floor + bulging walls + 4 flaps (hinged on the rim). .pose(drop offset, fold 0..1 per side)
const PC_IN = 0.035, PC_TOP = PC_Y[1] + PC_R;
const pcTarp = () => {
  const m = pcTarpMat(), g = p3Group(), ix = PC_HX - PC_IN, iz = PC_HZ - PC_IN, h = PC_TOP - 0.008;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ix * 2, iz * 2, 1, 1), m); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.012; floor.receiveShadow = true; g.add(floor);
  const wall = (w: number, axis: 'x' | 'z', s: number) => {
    const geo = new THREE.PlaneGeometry(w, h, 24, 6), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const u = pos.getX(i) / (w / 2), v = (pos.getY(i) + h / 2) / h; pos.setZ(i, 0.025 * (1 - u * u) * Math.sin(Math.PI * Math.min(1, v * 1.1)) + 0.004 * Math.sin(u * 23 + v * 9)); }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, m); mesh.position.y = h / 2 + 0.006; mesh.receiveShadow = true;
    if (axis === 'x') { mesh.position.z = s * iz; mesh.rotation.y = s > 0 ? 0 : Math.PI; }
    else { mesh.position.x = s * ix; mesh.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; }
    return mesh;
  };
  g.add(wall(ix * 2, 'x', 1), wall(ix * 2, 'x', -1), wall(iz * 2, 'z', 1), wall(iz * 2, 'z', -1));
  // flaps: pivots on the rim; the flap hangs from the pivot along +y (up) when fold = 0
  const flaps: { piv: THREE.Group; side: number; axis: 'x' | 'z' }[] = [];
  const FL = 0.17;
  for (const [axis, s, w] of [['z', 1, iz * 2], ['z', -1, iz * 2], ['x', 1, ix * 2], ['x', -1, ix * 2]] as ['x' | 'z', number, number][]) {
    const geo = new THREE.PlaneGeometry(w + 0.04, FL, 12, 4); geo.translate(0, FL / 2, 0);
    const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.006 * Math.sin(pos.getX(i) * 31 + pos.getY(i) * 40));
    geo.computeVertexNormals();
    const fl = new THREE.Mesh(geo, m); fl.castShadow = true;
    const piv = new THREE.Group(); piv.add(fl); piv.position.y = PC_TOP + 0.006;
    if (axis === 'z') { piv.position.x = s * (PC_HX + 0.0); piv.rotation.y = Math.PI / 2; }
    else { piv.position.z = s * (PC_HZ + 0.0); }
    g.add(piv); flaps.push({ piv, side: s, axis });
  }
  return Object.assign(g, {
    pose(drop: number, fold: number[]) {
      g.position.y = drop; g.scale.set(1, 1 - Math.min(0.25, drop * 0.3), 1);
      flaps.forEach((f, i) => {
        const a = Math.PI * 0.94 * p3Clamp(fold[i] ?? 0), fl = f.piv.children[0];
        // rotate outward over the rim: for the long sides (axis z) the flap plane faces x after the y-turn
        if (f.axis === 'z') fl.rotation.x = f.side > 0 ? a : -a; else fl.rotation.x = f.side > 0 ? a : -a;
      });
    },
  });
};
// ---- clips on the rim (10): .pose(t, t0, stagger)
const PC_CLIPS: Vec3[] = [
  ...[-0.6, 0, 0.6].map((z) => [PC_HX + 0.02, PC_TOP, z] as Vec3), ...[-0.6, 0, 0.6].map((z) => [-PC_HX - 0.02, PC_TOP, z] as Vec3),
  ...[-0.25, 0.25].map((x) => [x, PC_TOP, PC_HZ + 0.02] as Vec3), ...[-0.25, 0.25].map((x) => [x, PC_TOP, -PC_HZ - 0.02] as Vec3),
];
const pcClips = () => {
  const red = p3Std('#ff3b4e', 0.4), yel = p3Std('#ffc21a', 0.4), steel = p3Std('#c4cad3', 0.3, 0.8);
  const list = PC_CLIPS.map((p, i) => {
    const m = i % 2 ? yel : red, c = p3Group(p3Mesh(p3Box(0.05, 0.012, 0.035), m, { p: [0, 0.026, 0], r: [0, 0, 0.25] }), p3Mesh(p3Box(0.05, 0.012, 0.035), m, { p: [0, -0.026, 0], r: [0, 0, -0.25] }), p3Mesh(p3Cyl(0.006, 0.006, 0.04, 8), steel, { p: [-0.02, 0, 0], r: [Math.PI / 2, 0, 0] }));
    const side = Math.abs(p[0]) > PC_HX ? (p[0] > 0 ? 0 : Math.PI) : (p[2] > 0 ? -Math.PI / 2 : Math.PI / 2);
    c.rotation.y = side; c.position.set(...p); return c;
  });
  const g = p3Group(...list);
  return Object.assign(g, { pose(t: number, t0: number, stag = 0.09) { list.forEach((c, i) => { const s = pcPop(t, t0 + i * stag); c.visible = s > 0.01; c.scale.setScalar(Math.max(0.01, s)); }); } });
};
// ---- blanket: unrolls along z (from the back) under the frame. .pose(u)
const pcBlanket = () => {
  const felt = p3Shader(new THREE.MeshStandardMaterial({ color: '#7f8f86', roughness: 1 }), 'pc-felt', { color: `diffuseColor.rgb *= 0.85 + 0.25 * p3N(p3World.xz * 120.0) * p3F(p3World.xz * 6.0);` });
  const L = 2.3, W = 1.3, sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, L), felt); sheet.rotation.x = -Math.PI / 2; sheet.receiveShadow = true;
  const roll = p3Mesh(p3Cyl(1, 1, W, 20), felt, { r: [0, 0, Math.PI / 2] });
  const g = p3Group(sheet, roll);
  return Object.assign(g, { pose(u: number) {
    g.visible = u > 0.001; const k = Math.max(0.001, u);
    sheet.scale.set(1, k, 1); sheet.position.set(0, 0.004, -L / 2 + (L * k) / 2);
    const r = 0.012 + 0.07 * (1 - k); roll.scale.set(r, 1, r); roll.position.set(0, r, -L / 2 + L * k); roll.visible = u < 0.999;
  } });
};
// ---- water: surface at level h inside the tarp; garden hose with a stream
const pcWater = () => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry((PC_HX - PC_IN) * 2 - 0.01, (PC_HZ - PC_IN) * 2 - 0.01, 1, 1), pcWaterMat()); m.rotation.x = -Math.PI / 2; m.renderOrder = 2;
  return Object.assign(m, { level(h: number) { m.visible = h > 0.004; m.position.y = 0.012 + h; } });
};
const pcHose = () => {
  const green = p3Std('#1f9d4a', 0.45);
  const hose = p3Tube([[1.6, 0.02, 1.9], [1.1, 0.02, 1.2], [0.75, 0.08, 0.8], [0.58, 0.55, 0.62], [0.42, 0.6, 0.55]], 0.016, green, 40);
  const nozzle = p3Mesh(p3Cyl(0.022, 0.018, 0.08, 14), p3Std('#ffb020', 0.4), { p: [0.38, 0.59, 0.53], r: [0, 0, Math.PI / 2 - 0.4] });
  const streamM = new THREE.MeshStandardMaterial({ color: '#bff3ff', transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#6fdcff', emissiveIntensity: 0.25 });
  const stream = p3Tube([[0.34, 0.585, 0.52], [0.25, 0.5, 0.5], [0.2, 0.3, 0.48], [0.18, 0.02, 0.47]], 0.012, streamM, 24); stream.castShadow = false;
  const g = p3Group(hose, nozzle, stream);
  return Object.assign(g, { pose(t: number, on: boolean) { stream.visible = on; stream.scale.set(1 + 0.08 * Math.sin(t * 40), 1, 1); } });
};
// ---- float toys
const pcDuck = () => {
  const y = p3Std('#ffd21a', 0.35), o = p3Std('#ff7a1a', 0.4), k = p3Std('#15161c', 0.3);
  return p3Group(p3Mesh(p3Ball(0.07, 20, 14), y, { s: [1.25, 0.8, 1] }), p3Mesh(p3Ball(0.045, 18, 12), y, { p: [0.06, 0.07, 0] }),
    p3Mesh(p3Cone(0.02, 0.04, 12), o, { p: [0.11, 0.065, 0], r: [0, 0, -Math.PI / 2] }), p3Mesh(p3Ball(0.008, 8, 6), k, { p: [0.09, 0.085, 0.025] }), p3Mesh(p3Ball(0.008, 8, 6), k, { p: [0.09, 0.085, -0.025] }),
    p3Mesh(p3Cone(0.03, 0.05, 8), y, { p: [-0.09, 0.03, 0], r: [0, 0, 0.9] }));
};
const pcBall = () => p3Mesh(new THREE.SphereGeometry(0.11, 32, 20), p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }), 'pc-ball', { color: `
  float a = atan(p3Pos.z, p3Pos.x) / 6.2832 + 0.5, s = floor(a * 6.0);
  vec3 c = s < 1.0 ? vec3(1.0, 0.23, 0.3) : s < 2.0 ? vec3(1.0) : s < 3.0 ? vec3(1.0, 0.8, 0.1) : s < 4.0 ? vec3(1.0) : s < 5.0 ? vec3(0.18, 0.48, 1.0) : vec3(1.0);
  diffuseColor.rgb = abs(p3Pos.y) > 0.1 ? vec3(1.0) : c;` }));
// ---- thermometer (hook): board, glass tube, rising red liquid. .pose(level 0..1)
const pcThermo = () => {
  const board = p3Mesh(p3Box(0.26, 1.15, 0.03), p3Std('#fbfaf6', 0.5), { p: [0, 0.6, -0.03] });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.set(0, 0.68, 0.02);
  const red = p3Std('#ff1a2b', 0.35, 0, 0.6), bulb = p3Mesh(p3Ball(0.07, 22, 16), red, { p: [0, 0.18, 0.02] });
  const liq = p3Mesh(p3Cyl(0.022, 0.022, 1, 14), red, { p: [0, 0.2, 0.02] });
  const ticks = p3Group(); for (let i = 0; i < 9; i++) ticks.add(p3Mesh(p3Box(i % 2 ? 0.04 : 0.07, 0.008, 0.005), p3Std('#15161c', 0.5), { p: [0.075, 0.3 + i * 0.09, -0.012] }));
  const g = p3Group(board, ticks, liq, bulb, glass);
  return Object.assign(g, { pose(level: number) { const L = 0.05 + 0.85 * p3Clamp(level); liq.scale.set(1, L, 1); liq.position.y = 0.2 + L / 2; } });
};

// ---- the set
const pcInit = (w: World) => {
  if (PC.st) return PC.st;
  const st = PC.st = p3Stage(w, { finish: { sat: 1.3, curve: 0.36, vignette: 0.32, grain: 0.01 } }), scene = st.scene;
  scene.background = new THREE.Color('#7fd0ff'); scene.environmentIntensity = 0.6; w.renderer.toneMappingExposure = 0.84;
  scene.add(new THREE.HemisphereLight('#dff4ff', '#5d8a3a', 0.7));
  const sun = new THREE.DirectionalLight('#fff1d6', 3.4); sun.position.set(3, 6, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 15 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), pcGrassMat()); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  // fence behind and to the left
  const fenceM = pcWoodMat('fence', '#c98b55');
  const fence = new THREE.Mesh(new THREE.BoxGeometry(14, 1.7, 0.04), fenceM); fence.position.set(0, 0.85, -2.6); fence.receiveShadow = true; scene.add(fence);
  const fence2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.7, 10), fenceM); fence2.position.set(-2.6, 0.85, 1.0); fence2.receiveShadow = true; scene.add(fence2);
  scene.add(p3Mesh(p3Box(14, 0.06, 0.08), p3Std('#8a5a3b', 0.8), { p: [0, 1.4, -2.55] }), p3Mesh(p3Box(14, 0.06, 0.08), p3Std('#8a5a3b', 0.8), { p: [0, 0.4, -2.55] }));
  // patio strip (terracotta) on the right
  const tile = p3Shader(new THREE.MeshStandardMaterial({ color: '#c96f4a', roughness: 0.85 }), 'pc-tile', { bump: 0.01, color: `
    vec2 g = fract(p3World.xz * 2.5); float seam = 1.0 - smoothstep(0.0, 0.04, min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y)));
    diffuseColor.rgb *= (0.85 + 0.25 * p3H1(floor(p3World.xz * 2.5))) * (1.0 - 0.45 * seam); p3Ht = -seam;` });
  const patio = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 12), tile); patio.rotation.x = -Math.PI / 2; patio.position.set(2.5, 0.003, 0); patio.receiveShadow = true; scene.add(patio);
  // a few bushes along the fence (simple)
  const bushM = p3Std('#2f7d32', 0.9);
  for (const [x, s] of [[-1.9, 0.5], [-1.2, 0.4], [1.4, 0.45], [2.1, 0.55]]) scene.add(p3Mesh(new THREE.IcosahedronGeometry(s, 1), bushM, { p: [x, s * 0.7, -2.3] }));
  // the frame, tarp, clips, blanket, water, hose, toys
  const F = pcFrameBuild(); PC.frame = F.frame; PC.P = F.P; scene.add(PC.frame);
  PC.tarp = pcTarp(); PC.frame.add(PC.tarp);
  PC.clips = pcClips(); PC.frame.add(PC.clips);
  PC.water = pcWater(); PC.frame.add(PC.water);
  PC.blanket = pcBlanket(); scene.add(PC.blanket);
  PC.hose = pcHose(); scene.add(PC.hose);
  PC.duck = pcDuck(); PC.ball = pcBall(); scene.add(PC.duck, PC.ball);
  PC.thermo = pcThermo(); scene.add(PC.thermo);
  // loose pieces: tube rows, connectors, the folded tarp package
  const add = <T extends THREE.Object3D>(o: T) => { scene.add(o); return o; };
  PC.row1 = Array.from({ length: 12 }, () => add(pcTube(1.0)));
  PC.row4 = Array.from({ length: 6 }, () => add(pcTube(0.4)));
  PC.c3 = Array.from({ length: 8 }, () => add(pcConn([[1, 0, 0], [0, 0, 1], [0, 1, 0]])));
  PC.cT = Array.from({ length: 4 }, () => add(pcConn([[1, 0, 0], [-1, 0, 0], [0, 1, 0]])));
  PC.pack = add(p3Group(p3Mesh(p3Box(0.42, 0.12, 0.3), pcTarpMat()), p3Mesh(p3Box(0.43, 0.02, 0.05), p3Std('#f4f4f0', 0.6), { p: [0, 0.0, 0] })));
  // sun glare sprite and labels / effects
  PC.glare = pcSprite(p3Paint(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 6, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.2, 'rgba(255,240,180,0.8)'); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), 1.4, 1.4, true);
  PC.glare.renderOrder = 1; PC.glare.material.depthTest = true; scene.add(PC.glare);
  PC.lab = { deg: pcLabel('38 °C', '#ff3b4e', '#ffffff'), inch: pcLabel('1 pulgada'), x8: pcLabel('×8'), x4: pcLabel('×4'), tarp: pcLabel('3 × 2 m'), m1: pcLabel('1 m'), x12: pcLabel('×12'), c40: pcLabel('40 cm'), x6: pcLabel('×6'), m2: pcLabel('2 m'), m1b: pcLabel('1 m'), c30: pcLabel('30 cm') };
  Object.values(PC.lab).forEach((s: any) => scene.add(s));
  PC.rings = Array.from({ length: 12 }, () => add(pcSprite(pcRingTex(), 0.22, 0.22, true)));
  return st;
};
const pcRest = (t: number) => {
  pcFrame(t, {}); PC.frame.position.set(0, 0, 0);
  PC.tarp.visible = false; PC.tarp.pose(0, [0, 0, 0, 0]); PC.clips.visible = false; PC.water.level(0); PC.blanket.pose(0);
  for (const o of [PC.hose, PC.duck, PC.ball, PC.thermo, PC.pack, PC.glare]) o.visible = false;
  for (const l of [PC.row1, PC.row4, PC.c3, PC.cT]) l.forEach((o: any) => (o.visible = false));
  Object.values(PC.lab).forEach((s: any) => (s.visible = false)); PC.rings.forEach((s: any) => (s.visible = false));
};
const pcLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0) => PC.st.look([pos[0] + Math.sin(t * 0.8) * 0.01, pos[1] + Math.sin(t * 1.1) * 0.008, pos[2]], target, fov, roll);
const pcOrbit = (t: number, a: number, r: number, h: number, target: Vec3, fov = 40, roll = 0) => pcLook([Math.sin(a) * r, h, Math.cos(a) * r], target, fov, t, roll);
// a row of loose tubes lying on the lawn along x
const pcRow = (list: THREE.Object3D[], t: number, t0: number | null, z0: number, dz: number, x = 0, stag = 0.05) => list.forEach((o, i) => {
  const off = t0 === null ? null : t0 <= PC_DONE ? 0 : pcFall(t, t0 + i * stag, 0.3);
  o.visible = off !== null; o.position.set(x, PC_R + (off ?? 0), z0 + i * dz); o.rotation.set(0, 0, Math.PI / 2);
});
const pcGlow = (t: number, idx: number[], t0: number, k = 1) => idx.forEach((j, n) => {
  const r = PC.rings[n], s = pcPop(t, t0 + n * 0.03) * k * (1 + 0.18 * Math.sin(t * 9 + n)); r.visible = s > 0.01; r.scale.set(0.22 * s, 0.22 * s, 1); r.position.set(...PC_JOINTS[j]);
});
// toys bobbing on the water at level h
const pcToys = (t: number, h: number, t0: number) => {
  const y = 0.012 + h, kd = pcFall(t, t0, 0.6), kb = pcFall(t, t0 + 0.15, 0.6);
  PC.duck.visible = kd !== null; PC.duck.position.set(-0.15, y - 0.02 + (kd ?? 0) + 0.008 * Math.sin(t * 3), 0.35); PC.duck.rotation.set(0, 0.8 + 0.15 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 2.3));
  PC.ball.visible = kb !== null; PC.ball.position.set(0.18, y + 0.07 + (kb ?? 0) + 0.01 * Math.sin(t * 2.6 + 1), -0.35); PC.ball.rotation.set(0.3, t * 0.4, 0.2);
};
const pcShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = pcInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const PC_TESTS = [
  { id: 'test-hook', fn(t: number, u: number, s: Scene) {
    pcLook([0.5, 0.35, 2.2], [0, 0.85, 0], 42, t); PC.thermo.visible = true; PC.thermo.pose(p3Ramp(t, s.t0, s.t0 + 1.6));
    PC.glare.visible = true; PC.glare.position.set(-0.9, 2.4, -2.2); pcShow(PC.lab.deg, t, s.t0 + 1.2, [0.33, 1.15, 0.1], 0.8);
  } },
  { id: 'test-build', fn(t: number, u: number, s: Scene) {
    const a = 0.3 + u * 0.3; pcOrbit(t, a, 4.3, 2.4, [0, 0.2, 0], 40);
    const b = s.t0; pcFrame(t, { cb: b + 0.3, lb: b + 0.9, sb: b + 1.4, tb: b + 2.0, pc: b + 2.6, pm: b + 3.1, top: b + 3.7 }, 0.06);
  } },
  { id: 'test-tarp', fn(t: number, u: number, s: Scene) {
    pcOrbit(t, 0.35, 3.6, 2.6, [0, 0.15, 0], 40); pcFrame(t, PC_ALL);
    PC.frame.position.y = 0.25 * Math.sin(Math.PI * p3Ramp(t, s.t0, s.t0 + 1.6)); PC.blanket.pose(p3Ramp(t, s.t0 + 0.2, s.t0 + 1.3));
    const d = pcFall(t, s.t0 + 2.0, 0.8); PC.tarp.visible = d !== null;
    PC.tarp.pose(d ?? 0, [0, 1, 2, 3].map((i) => p3Ramp(t, s.t0 + 2.8 + i * 0.15, s.t0 + 3.3 + i * 0.15)));
    PC.clips.visible = true; PC.clips.pose(t, s.t0 + 3.8, 0.05);
  } },
  { id: 'test-water', fn(t: number, u: number, s: Scene) {
    pcOrbit(t, 0.4 + u * 0.2, 3.5, 2.3, [0, 0.15, 0], 40); pcFrame(t, PC_ALL); PC.blanket.pose(1);
    PC.tarp.visible = true; PC.tarp.pose(0, [1, 1, 1, 1]); PC.clips.visible = true; PC.clips.pose(t, -99);
    const h = 0.3 * p3Ramp(t, s.t0, s.t0 + 2); PC.water.level(h); PC.hose.visible = true; PC.hose.pose(t, h < 0.299);
    pcToys(t, h, s.t0 + 2.2); pcShow(PC.lab.c30, t, s.t0 + 1.0, [0.62, 0.55, 0.6], 0.8);
  } },
  { id: 'test-rows', fn(t: number, u: number, s: Scene) {
    pcLook([0.1, 2.1, 1.6], [0, 0, 0.1], 40, t);
    pcRow(PC.row1, t, s.t0, -0.45, 0.065, -0.05); pcRow(PC.row4, t, s.t0 + 0.6, 0.45, 0.065, -0.25);
    PC.c3.forEach((c: any, i: number) => { c.visible = true; c.position.set(0.15 + (i % 4) * 0.09, 0.03, 0.45 + Math.floor(i / 4) * 0.1); });
    PC.pack.visible = true; PC.pack.position.set(0.55, 0.06, -0.3);
    pcShow(PC.lab.x12, t, s.t0 + 0.8, [-0.05, 0.15, -0.1]); pcShow(PC.lab.c40, t, s.t0 + 1.2, [-0.25, 0.15, 0.6]);
  } },
];
pcShots(PC_TESTS, (t, u, shot, s) => { pcRest(t); shot.fn(t, u, s); });
