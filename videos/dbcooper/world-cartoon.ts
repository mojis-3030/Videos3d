// D. B. Cooper — the world, built once: airport, ticket hall, cabin, storm sky over the forest and river, FBI office.
// Everything is posed from t (deterministic). Prefix: db.
type DbV3 = [number, number, number];
const DB: any = {};
const DB_PI = Math.PI;
const dbFr = (x: number) => x - Math.floor(x);
const dbH = (i: number) => dbFr(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const dbL = (a: number, b: number, u: number) => a + (b - a) * u;
const dbC = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const dbE = (u: number) => { const x = dbC(u); return x * x * (3 - 2 * x); };
const dbR = (t: number, a: number, b: number) => dbC((t - a) / (b - a));
const dbMix = (a: DbV3, b: DbV3, u: number): DbV3 => [dbL(a[0], b[0], u), dbL(a[1], b[1], u), dbL(a[2], b[2], u)];
const dbK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const DB_FONT = `Inter, 'DejaVu Sans', Arial, sans-serif`;

// set origins
const DB_AIR: DbV3 = [0, 0, 0], DB_HALL: DbV3 = [0, 0, 130], DB_CAB: DbV3 = [300, 0, 0], DB_FOR: DbV3 = [-400, 0, 0], DB_OFF: DbV3 = [700, 0, 0];

// ---- cast
const DB_COOPER = { jacket: '#23262f', pants: '#1d2028', boots: '#111114', hat: 'hair', hair: '#2b2119', skin: '#f1c9a5' } as any;
const DB_ATT = { jacket: '#2d6fb8', pants: '#2d6fb8', boots: '#1d2a44', hat: 'hair', hair: '#7a4a2a', dress: '#2d6fb8', skin: '#f5c9a0' } as any;
const dbAgent = (i: number) => ({ jacket: ['#4a4f5c', '#3e4552', '#55585f'][i % 3], pants: '#2c2f38', boots: '#151515', hat: 'hair', hair: ['#1e1a16', '#6b4a2c', '#2a2420'][i % 3], skin: CT.SKINS[i % 4] }) as any;
const dbPax = (i: number) => ({ jacket: ['#9a6b3a', '#5d7a3a', '#8c3b4a', '#3f6fb5', '#b5853f', '#6a5a8a'][i % 6], pants: ['#4a3b2a', '#3b3f52', '#5a4a3a'][i % 3], boots: '#3a2a1a',
  hat: 'hair', hair: ['#3a2a1a', '#c9a060', '#6b3a20', '#2a2a2a'][i % 4], skin: CT.SKINS[(i + 1) % 4], dress: i % 3 === 1 ? ['#c25a7a', '#d9a441', '#5a8fc2'][i % 3] : undefined }) as any;
const DB_CLERK = { jacket: '#8c3b4a', pants: '#3b3f52', boots: '#2a1a1a', hat: 'hair', hair: '#c9a060', dress: '#8c3b4a', skin: CT.SKINS[1] } as any;
const DB_REP = { jacket: '#e8e2d2', pants: '#5a4a3a', boots: '#3a2a1a', hat: 'hair', hair: '#8a5a30', skin: CT.SKINS[2] } as any;

// ---- small helpers
const dbGlowTex = (rgb: string) => CT.paint.ctex('db-glow-' + rgb, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.25, `rgba(${rgb},0.55)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const dbGlow = (rgb: string, size: number, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dbGlowTex(rgb), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(size, size, 1); s.layers.set(CT.NOINK); return s; };
const dbBasic = (col: string) => new THREE.MeshBasicMaterial({ color: col });
const dbMesh = (geo: THREE.BufferGeometry, m: THREE.Material, p: DbV3 = [0, 0, 0], r: DbV3 = [0, 0, 0], shadow = true) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = shadow; o.receiveShadow = true; return o; };
const dbBox = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const dbNeon = (pts: DbV3[], col: string, rgb: string, r = 0.06, closed = false) => {   // a glowing tube plus soft halo sprites along it
  const g = new THREE.Group(), curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.05);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 12, r, 8, closed), dbBasic(col)); tube.layers.set(CT.NOINK); g.add(tube);
  for (let i = 0; i < 10; i++) { const s = dbGlow(rgb, 1.6, 0.35); s.position.copy(curve.getPoint(i / 10)); g.add(s); }
  return g; };

// ---- painted textures (own)
const dbAsphalt = (wet: boolean) => CT.paint.ctex('db-asphalt' + wet, 1024, 1024, (g, r) => {
  g.fillStyle = wet ? '#2c313c' : '#5b5d62'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.08)'; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
  if (wet) for (let i = 0; i < 22; i++) { const x = r() * 1024, y = r() * 1024, rx = 40 + r() * 120, ry = rx * (0.3 + r() * 0.3);
    const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(150,175,230,0.35)'); gr.addColorStop(1, 'rgba(150,175,230,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill(); }
});
const dbFuselageTex = () => CT.paint.ctex('db-fuse', 2048, 256, (g, r) => {
  g.fillStyle = '#eef1f4'; g.fillRect(0, 0, 2048, 256);
  g.fillStyle = '#1aa6a0'; g.fillRect(0, 150, 2048, 26); g.fillStyle = '#0e6f8f'; g.fillRect(0, 178, 2048, 8);
  g.strokeStyle = 'rgba(60,70,90,0.25)'; g.lineWidth = 2; for (let x = 0; x < 2048; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(80,90,110,0.12)'; g.fillRect(r() * 2048, r() * 256, 2, 2); }
});
const dbCarpet = () => CT.paint.ctex('db-carpet', 512, 512, (g, r) => {
  g.fillStyle = '#7a3a2a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.strokeStyle = '#c9803a'; g.lineWidth = 6; g.beginPath(); g.arc(x + 32, y + 32, 18, 0, 7); g.stroke(); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,200,150,0.06)'; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const dbSand = () => CT.paint.ctex('db-sand', 512, 512, (g, r) => {
  g.fillStyle = '#d6c08e'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { const v = r(); g.fillStyle = v < 0.4 ? 'rgba(120,95,50,0.25)' : v < 0.8 ? 'rgba(255,245,215,0.25)' : 'rgba(60,50,30,0.3)'; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 18; i++) { g.strokeStyle = 'rgba(150,120,70,0.3)'; g.lineWidth = 3; g.beginPath(); const y = r() * 512; g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 8); g.stroke(); }
});
const dbFabric = () => CT.paint.ctex('db-fabric', 256, 256, (g, r) => {
  g.fillStyle = '#c4692f'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(120,50,20,0.35)'; g.fillRect(x, 0, 10, 256); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
const dbPanelTex = (base: string, key: string) => CT.paint.ctex('db-panel' + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 3; for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'; g.fillRect(r() * 512, r() * 512, 3, 3); }
});
const dbStormCloud = (seed: number) => CT.paint.ctex('db-storm' + seed, 1024, 512, (g) => {
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 26; i++) {
    const x = 150 + r() * 724, y = 200 + r() * 150 - layer * 40, rad = 70 + r() * 110;
    const gr = g.createRadialGradient(x, y - rad * 0.3, rad * 0.1, x, y, rad);
    const c = layer === 0 ? [28, 32, 52] : layer === 1 ? [48, 55, 86] : [78, 88, 130];
    gr.addColorStop(0, `rgba(${c[0] + 30},${c[1] + 30},${c[2] + 40},0.95)`); gr.addColorStop(0.7, `rgba(${c[0]},${c[1]},${c[2]},0.85)`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
});

// ---- the airliner (nose +z, ~40 m). pose: stair 0..1 (0.39 rad reaches the ground when parked), gear, lights, t
const dbPlane = () => {
  const g = new THREE.Group(), white = CT.mat('db-plane-w', '#eef1f4'), teal = CT.mat('db-plane-teal', '#139a95'), dark = CT.mat('db-plane-dark', '#1c2a3a'), grey = CT.mat('db-plane-grey', '#9aa3ad');
  const fuse = CT.mat('db-plane-fuse', { map: dbFuselageTex() });
  g.add(dbMesh(new THREE.CylinderGeometry(1.9, 1.9, 34, 28, 1, true).rotateX(DB_PI / 2), fuse));
  const nose = dbMesh(new THREE.SphereGeometry(1.9, 28, 16, 0, DB_PI * 2, 0, DB_PI / 2).rotateX(DB_PI / 2), white, [0, 0, 17]); nose.scale.set(1, 1, 2.0); g.add(nose);
  g.add(dbMesh(new THREE.CylinderGeometry(0.35, 1.9, 7, 28, 1, true).rotateX(-DB_PI / 2), white, [0, 0.55, -20.5], [0.16, 0, 0]));
  g.add(dbMesh(dbBox(2.0, 0.42, 0.9), dark, [0, 0.95, 19.2], [0.55, 0, 0]));
  // window rows (glow)
  const winM = DB.winM = dbBasic('#ffe2a0');
  for (const side of [-1, 1]) for (let i = 0; i < 24; i++) g.add(dbMesh(dbBox(0.05, 0.32, 0.26), winM, [side * 1.89, 0.55, -13 + i * 1.15], [0, 0, 0], false));
  // wings, swept
  for (const side of [-1, 1]) {
    const wing = dbMesh(dbBox(13.5, 0.32, 4.6), white, [side * 7.8, -1.0, 0.8], [0, side * -0.38, side * 0.06]); g.add(wing);
    g.add(dbMesh(dbBox(1.2, 0.34, 4.2), teal, [side * 14.2, -0.62, -2.4], [0, side * -0.38, side * 0.06]));
  }
  // tail: fin + T stabiliser, 3 engines
  g.add(dbMesh(dbBox(0.4, 6.0, 5.0), teal, [0, 4.1, -18.6], [-0.42, 0, 0]));
  g.add(dbMesh(dbBox(10, 0.3, 2.8), teal, [0, 6.9, -21.2], [0, 0, 0]));
  for (const side of [-1, 1]) {
    g.add(dbMesh(new THREE.CylinderGeometry(0.95, 0.85, 4.6, 20).rotateX(DB_PI / 2), grey, [side * 2.75, 1.0, -14.2]));
    g.add(dbMesh(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 20).rotateX(DB_PI / 2), dark, [side * 2.75, 1.0, -11.88]));
    g.add(dbMesh(dbBox(0.9, 0.3, 1.6), white, [side * 1.95, 1.0, -14.2]));
  }
  g.add(dbMesh(new THREE.CylinderGeometry(0.85, 0.85, 3.0, 20).rotateX(DB_PI / 2), grey, [0, 2.4, -15.2]));
  // aft airstair under the tail: pivot at the belly, folds flush (0) .. down
  const stairPiv = new THREE.Group(); stairPiv.position.set(0, -1.55, -15.8); g.add(stairPiv);
  const stairM = CT.mat('db-stair', '#6d747d');
  stairPiv.add(dbMesh(dbBox(1.3, 0.14, 5.2), stairM, [0, 0, -2.6]));
  for (let i = 0; i < 9; i++) stairPiv.add(dbMesh(dbBox(1.24, 0.12, 0.16), dark, [0, 0.1, -0.4 - i * 0.56]));
  for (const side of [-1, 1]) stairPiv.add(dbMesh(dbBox(0.06, 0.9, 5.0), grey, [side * 0.65, 0.5, -2.6]));
  const hatch = dbMesh(dbBox(1.4, 0.05, 2.6), dark, [0, -1.82, -17.2], [0, 0, 0], false); g.add(hatch);
  // gear
  const gear = new THREE.Group(); g.add(gear);
  for (const [x, z] of [[0, 14], [-2.2, 0.5], [2.2, 0.5]]) { gear.add(dbMesh(dbBox(0.22, 1.6, 0.22), grey, [x, -2.5, z])); gear.add(dbMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 16).rotateZ(DB_PI / 2), dark, [x, -3.25, z])); }
  // lights
  const navR = dbGlow('255,60,60', 2.2), navG = dbGlow('60,255,120', 2.2), strobe = dbGlow('255,255,255', 5), beacon = dbGlow('255,40,40', 3.2), land = dbGlow('255,240,200', 9);
  navR.position.set(-14.9, -0.5, -2.6); navG.position.set(14.9, -0.5, -2.6); strobe.position.set(0, 7.1, -22.4); beacon.position.set(0, 1.95, 2); land.position.set(0, -0.6, 20.5);
  g.add(navR, navG, strobe, beacon, land);
  return Object.assign(g, { stairPiv, hatch, gear, navR, navG, strobe, beacon, land, pose(o: { stair?: number; gear?: number; t?: number; lights?: number; land?: number }) {
    const s = o.stair ?? 0, t = o.t ?? 0, L = o.lights ?? 1;
    stairPiv.rotation.x = -0.52 * s; hatch.visible = s > 0.02;
    gear.visible = (o.gear ?? 1) > 0.5;
    navR.visible = navG.visible = L > 0; strobe.visible = L > 0 && dbFr(t * 1.1) < 0.08; beacon.visible = L > 0 && dbFr(t * 0.9 + 0.5) < 0.18;
    land.visible = (o.land ?? 0) > 0; (land.material as THREE.SpriteMaterial).opacity = o.land ?? 0;
  } }); };

// ---- briefcase with the "bomb"
const dbCase = () => {
  const g = new THREE.Group(), lea = CT.mat('db-case', '#5a3a22'), red = CT.mat('db-dyn', '#d8352f'), wire = dbBasic('#ffd23a');
  g.add(dbMesh(dbBox(0.9, 0.12, 0.6), lea, [0, 0.06, 0]));
  const lidP = new THREE.Group(); lidP.position.set(0, 0.12, -0.3); g.add(lidP);
  lidP.add(dbMesh(dbBox(0.9, 0.1, 0.6), lea, [0, 0.05, 0.3]));
  for (let i = 0; i < 6; i++) g.add(dbMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 12).rotateZ(DB_PI / 2), red, [0, 0.16, -0.22 + i * 0.085]));
  for (let i = 0; i < 4; i++) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3 + i * 0.2, 0.22, -0.2), new THREE.Vector3(-0.2 + i * 0.1, 0.32, 0), new THREE.Vector3(0.25, 0.22, 0.2)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.012, 6), [wire, dbBasic('#e83a3a'), dbBasic('#3a8ae8'), wire][i])); }
  return Object.assign(g, { lidP, pose(open: number) { lidP.rotation.x = -1.9 * dbE(open); } }); };

// ---- rain (line streaks around a centre) and lightning bolt
const DB_RAIN_N = 900;
const dbRainMake = () => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DB_RAIN_N * 6), 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#aabde8', transparent: true, opacity: 0.55, depthWrite: false })); l.frustumCulled = false; l.layers.set(CT.NOINK); return l; };
const dbRain = (t: number, c: DbV3, k = 1, R = 14, H = 16, wind = 0.25) => {
  const l = DB.rain; l.visible = k > 0.01; if (!l.visible) return; (l.material as THREE.LineBasicMaterial).opacity = 0.5 * k;
  const a = l.geometry.attributes.position.array as Float32Array, sp = 26;
  for (let i = 0; i < DB_RAIN_N; i++) { const x = c[0] + (dbH(i) - 0.5) * 2 * R, z = c[2] + (dbH(i + 0.37) - 0.5) * 2 * R, ph = dbFr(dbH(i + 0.71) + t * sp / H), y = c[1] + H * (1 - ph) - 2;
    a.set([x, y, z, x + wind * 0.9, y + 0.9, z], i * 6); }
  l.geometry.attributes.position.needsUpdate = true; };
const dbBoltDraw = (seed: number) => (g: CanvasRenderingContext2D) => { let s = seed * 7 + 3; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts: [number, number][] = [[128 + (r() - 0.5) * 40, 0]]; for (let i = 1; i <= 12; i++) pts.push([dbC(pts[i - 1][0] + (r() - 0.5) * 70, 20, 236), i * 85]);
  for (const [w, col] of [[22, 'rgba(140,170,255,0.35)'], [10, 'rgba(200,220,255,0.8)'], [4, '#ffffff']] as const) {
    g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  const b = pts[5]; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + 60, b[1] + 110); g.lineTo(b[0] + 40, b[1] + 200); g.stroke(); };

// ---- drawn cards
const dbCard = (st: any, key: string, cw: number, ch: number, at: DbV3, w: number, draw: (g: CanvasRenderingContext2D) => void, flat = false, rot = 0) =>
  st.card({ key, cw, ch, at, w, h: w * ch / cw, flat, rot, draw: (p: any) => draw(p.g) });
const dbTicket = (g: CanvasRenderingContext2D) => {
  g.fillStyle = '#f6eedb'; g.strokeStyle = '#1b1b1b'; g.lineWidth = 10; g.beginPath(); g.roundRect(8, 8, 624, 304, 26); g.fill(); g.stroke();
  g.fillStyle = '#d8352f'; g.fillRect(14, 14, 612, 70); g.fillStyle = '#fff'; g.font = `900 46px ${DB_FONT}`; g.textAlign = 'center'; g.fillText('BOLETO DE IDA', 320, 66);
  g.fillStyle = '#1b1b1b'; g.font = `800 40px ${DB_FONT}`; g.fillText('PORTLAND → SEATTLE', 320, 150);
  g.font = `900 110px ${DB_FONT}`; g.fillStyle = '#15803d'; g.fillText('$18.52', 320, 278); };
const dbNote = (g: CanvasRenderingContext2D) => { g.fillStyle = '#fdfbf2'; g.strokeStyle = '#1b1b1b'; g.lineWidth = 8; g.beginPath(); g.moveTo(10, 30); g.lineTo(380, 10); g.lineTo(390, 250); g.lineTo(20, 270); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#3a3a8a'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(50, 70 + i * 38); for (let x = 50; x < 330; x += 20) g.lineTo(x, 70 + i * 38 + Math.sin(x * 0.3 + i) * 6); g.stroke(); } };
const dbTie = (g: CanvasRenderingContext2D) => { g.fillStyle = '#121216'; g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 10); g.lineTo(150, 10); g.lineTo(135, 60); g.lineTo(170, 360); g.lineTo(120, 420); g.lineTo(70, 360); g.lineTo(105, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#c9a03a'; g.fillRect(70, 150, 100, 14); };
const dbBill = (g: CanvasRenderingContext2D, rot = false) => { g.fillStyle = rot ? '#8a9a6a' : '#7fc27a'; g.strokeStyle = '#1e3a1e'; g.lineWidth = 8; g.fillRect(4, 4, 312, 152); g.strokeRect(4, 4, 312, 152);
  g.fillStyle = rot ? '#5a6a4a' : '#2f7a3a'; g.beginPath(); g.ellipse(160, 80, 42, 52, 0, 0, 7); g.fill(); g.font = `900 46px ${DB_FONT}`; g.fillText('20', 46, 60); g.fillText('20', 228, 136);
  if (rot) { g.fillStyle = 'rgba(70,50,20,0.5)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(30 + dbH(i) * 260, 20 + dbH(i + 3) * 120, 10 + dbH(i + 5) * 24, 0, 7); g.fill(); } } };
const dbShades = (g: CanvasRenderingContext2D) => { g.fillStyle = '#0c0c10'; g.strokeStyle = '#000'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(10, 20, 110, 70, 26); g.fill(); g.beginPath(); g.roundRect(140, 20, 110, 70, 26); g.fill(); g.fillRect(110, 34, 40, 12);
  g.fillStyle = 'rgba(170,200,255,0.55)'; g.beginPath(); g.ellipse(48, 42, 22, 9, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(178, 42, 22, 9, -0.4, 0, 7); g.fill(); };
const dbChute = (open: number) => (g: CanvasRenderingContext2D) => {   // canopy over 512x512, lines to bottom centre
  const w = 30 + 440 * open, h = 40 + 170 * open, cx = 256, top = 40;
  for (let i = 0; i <= 6; i++) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - w / 2 + (w * i) / 6, top + h * 0.9); g.lineTo(cx, 500); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#e8742c'; g.beginPath(); const a = cx - w / 2 + (w * i) / 6, b = a + w / 6;
    g.moveTo(cx, top); g.quadraticCurveTo(a, top, a, top + h); g.quadraticCurveTo((a + b) / 2, top + h * 0.82, b, top + h); g.quadraticCurveTo(b, top, cx, top); g.fill(); }
  g.strokeStyle = '#1b1b1b'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - w / 2, top + h); g.quadraticCurveTo(cx - w / 2, top - 10, cx, top - 6); g.quadraticCurveTo(cx + w / 2, top - 10, cx + w / 2, top + h); g.stroke(); };
const dbPaper = (struck: number) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, 600, 760); g.strokeStyle = '#1b1b1b'; g.lineWidth = 10; g.strokeRect(5, 5, 590, 750);
  g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.font = `900 54px Georgia, serif`; g.fillText('EL DIARIO', 300, 70); g.fillRect(30, 90, 540, 6);
  g.font = `900 84px ${DB_FONT}`; g.fillText('D. B. COOPER', 300, 200); g.font = `700 36px ${DB_FONT}`; g.fillText('SECUESTRA UN AVIÓN', 300, 256);
  g.fillStyle = '#bdb6a4'; g.fillRect(40, 290, 250, 200); for (let i = 0; i < 11; i++) { g.fillStyle = '#8a8474'; g.fillRect(310, 300 + i * 18, 250, 8); g.fillRect(40, 510 + i * 20, 520, 8); }
  if (struck > 0) { g.strokeStyle = '#e5242b'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 180); g.lineTo(60 + 170 * struck, 160); g.stroke();
    if (struck >= 1) { g.fillStyle = '#e5242b'; g.font = `italic 900 64px Georgia, serif`; g.fillText('¿Dan?', 150, 132); } } };
const dbFile = (g: CanvasRenderingContext2D) => { g.fillStyle = '#d9b26a'; g.fillRect(0, 30, 600, 420); g.fillRect(0, 0, 200, 50); g.strokeStyle = '#5a4020'; g.lineWidth = 8; g.strokeRect(4, 34, 592, 412);
  g.fillStyle = '#1b1b1b'; g.font = `900 64px ${DB_FONT}`; g.textAlign = 'center'; g.fillText('NORJAK', 300, 170); g.font = `700 34px ${DB_FONT}`; g.fillText('FBI · 1971', 300, 230); };
const dbSketch = (i: number) => (g: CanvasRenderingContext2D) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, 300, 380); g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.strokeRect(3, 3, 294, 374);
  g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(150, 170, 80, 105, 0, 0, 7); g.fill(); g.fillStyle = '#efe9da'; g.font = `900 120px ${DB_FONT}`; g.textAlign = 'center'; g.fillText('?', 150, 215);
  g.fillStyle = '#2a2a2a'; g.font = `800 34px ${DB_FONT}`; g.fillText(['SOSPECHOSO 1', 'SOSPECHOSO 2', 'SOSPECHOSO 3', 'SOSPECHOSO 4'][i % 4], 150, 350); };
const dbCloudCard = (st: any, seed: number, at: DbV3, w: number) => st.card({ key: 'db-cl' + (seed % 4), cw: 512, ch: 256, at, w, h: w / 2, soft: true, draw: (p: any) => {
  const g = p.g as CanvasRenderingContext2D, im = dbStormCloud(seed % 4).image as HTMLCanvasElement; g.drawImage(im, 0, 0, 512, 256); } });

// ---- the world
const dbInit = (w: World) => {
  const st = DB.st = CT.stage(w, { light: 'golden' });
  st.scene.traverse((o: any) => { if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(2048, 2048); });
  // AIRPORT: wet asphalt apron, runway, terminal, tower, neon
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-DB_PI / 2), CT.mat('db-apron', { map: CT.paint.rep(dbAsphalt(true), 10, 10) })); ap.receiveShadow = true; st.add(ap);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(200, 14).rotateX(-DB_PI / 2), CT.mat('db-runway', { map: CT.paint.rep(dbAsphalt(false), 14, 1) })); rw.position.set(0, 0.01, 26); rw.receiveShadow = true; st.add(rw);
  for (let i = 0; i < 20; i++) st.add(dbMesh(dbBox(4, 0.02, 0.4), dbBasic('#e8e4d4'), [-95 + i * 10, 0.02, 26], [0, 0, 0], false));
  DB.rwLights = []; for (let i = 0; i < 26; i++) for (const z of [19, 33]) { const s = dbGlow(i % 2 ? '255,210,90' : '120,200,255', 1.1, 0.9); s.position.set(-100 + i * 8, 0.3, z); st.add(s); DB.rwLights.push(s); }
  const b = CT.batch();
  const wallM = CT.mat('db-term', { map: CT.paint.rep(dbPanelTex('#c9c2b5', 'term'), 6, 1) });
  CT.box(b, wallM, [-34, 0, -48], [34, 9, -34]); CT.box(b, CT.mat('db-term-roof', '#5a5f6a'), [-35, 9, -49], [35, 9.6, -33]);
  CT.box(b, wallM, [34, 0, -58], [40, 22, -52]); CT.box(b, CT.mat('db-tower-top', '#3a4050'), [32.5, 22, -59.5], [41.5, 25.5, -50.5]); CT.box(b, CT.mat('db-term-roof', '#5a5f6a'), [32, 25.5, -60], [42, 26, -50]);
  for (let i = 0; i < 9; i++) CT.tree(b, -90 + i * 22, -70 - (i % 3) * 6, { kind: i % 2 ? 'cone' : 'tall', h: 12 + (i % 3) * 3, seed: i + 4 });
  CT.build(b, st);
  DB.termWin = dbBasic('#ffd79a'); st.add(dbMesh(dbBox(64, 3.2, 0.1), DB.termWin, [0, 4.2, -33.9], [0, 0, 0], false));
  for (let i = 0; i < 14; i++) st.add(dbMesh(dbBox(0.3, 3.4, 0.3), CT.mat('db-mull', '#3a3f48'), [-31 + i * 4.8, 4.2, -33.8]));
  DB.towerWin = dbBasic('#9fe0ff'); st.add(dbMesh(dbBox(9.2, 2.2, 9.2), DB.towerWin, [37, 23.8, -55], [0, 0, 0], false));
  const sign = dbNeon([[-8, 11.2, -33.7], [-2, 11.6, -33.7], [4, 11.2, -33.7], [8, 12.4, -33.7]], '#5ff3ff', '95,243,255', 0.09); st.add(sign);   // a neon flight path
  const sign2 = dbNeon([[-9, 10.4, -33.7], [9, 10.4, -33.7]], '#ff3fb4', '255,63,180', 0.08); st.add(sign2);
  for (let i = 0; i < 6; i++) { const l = dbGlow('255,215,150', 5, 0.6); l.position.set(-30 + i * 12, 8.2, -32); st.add(l); }
  DB.plane = dbPlane(); st.add(DB.plane);
  // HALL (ticket counter)
  const hb = CT.batch(), hx = DB_HALL[0], hz = DB_HALL[2];
  const floorH = CT.mat('db-hall-floor', { map: CT.paint.rep(CT.paint.stoneHD('db-hallst', ['#d8d0c2', '#cfc6b6', '#e0d8ca', '#c7bdac']), 6, 6) });
  CT.box(hb, floorH, [hx - 12, -0.1, hz - 10], [hx + 12, 0, hz + 12]);
  CT.box(hb, CT.mat('db-counter', '#8a5a3a'), [hx - 4, 0, hz - 3.2], [hx + 4, 1.15, hz - 2.2]); CT.box(hb, CT.mat('db-counter-top', '#e6dccb'), [hx - 4.1, 1.15, hz - 3.3], [hx + 4.1, 1.25, hz - 2.1]);
  CT.box(hb, CT.mat('db-hall-wall', { map: CT.paint.rep(dbPanelTex('#b9a68a', 'hall'), 4, 1) }), [hx - 12, 0, hz - 8], [hx + 12, 7, hz - 7.6]);
  CT.build(hb, st);
  DB.hallWin = dbBasic('#ffb36b'); st.add(dbMesh(dbBox(8, 3.4, 0.05), DB.hallWin, [hx - 6.5, 3.9, hz - 7.5], [0, 0, 0], false));
  st.add(dbMesh(dbBox(8, 3.4, 0.05), DB.hallWin, [hx + 6.5, 3.9, hz - 7.5], [0, 0, 0], false));
  const clk = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * DB_PI * 2; clk.push([hx + Math.cos(a) * 0.9, 5.6 + Math.sin(a) * 0.9, hz - 7.45] as DbV3); }
  st.add(dbNeon(clk, '#ff4fa0', '255,79,160', 0.06)); st.add(dbNeon([[hx, 5.6, hz - 7.42], [hx, 6.25, hz - 7.42]], '#ff4fa0', '255,79,160', 0.05)); st.add(dbNeon([[hx, 5.6, hz - 7.42], [hx + 0.45, 5.6, hz - 7.42]], '#ff4fa0', '255,79,160', 0.05));
  st.add(dbNeon([[hx - 3.5, 2.0, hz - 2.05], [hx + 3.5, 2.0, hz - 2.05]], '#5ff3ff', '95,243,255', 0.04));
  // CABIN
  const cb = CT.batch(), cx = DB_CAB[0];
  CT.box(cb, CT.mat('db-carpet', { map: CT.paint.rep(dbCarpet(), 2, 14) }), [cx - 1.9, -0.1, -2], [cx + 1.9, 0, 26]);
  const seatM = CT.mat('db-seat', { map: dbFabric() }), seatD = CT.mat('db-seat-d', '#7a3f1e');
  DB.seats = [];
  for (let r = 0; r < 18; r++) for (const sx of [-1.45, -0.95, -0.45, 0.45, 0.95, 1.45]) {
    if (r === 1 && sx > 0) continue;
    const z = 1 + r * 1.3; CT.box(cb, seatD, [cx + sx - 0.22, 0.25, z - 0.25], [cx + sx + 0.22, 0.5, z + 0.25]); CT.box(cb, seatM, [cx + sx - 0.22, 0.5, z - 0.32], [cx + sx + 0.22, 1.12, z - 0.18]); }
  CT.build(cb, st);
  const cw = CT.mat('db-cabin-wall', '#e9e2d0'); for (const side of [-1, 1]) { const m = dbMesh(dbBox(0.1, 2.9, 30), cw, [cx + side * 1.95, 1.45, 12], [0, 0, 0], false); m.castShadow = false; st.add(m); }
  const ceil = dbMesh(dbBox(3.9, 0.1, 30), CT.mat('db-cabin-ceil', '#d8d2c2'), [cx, 2.95, 12], [0, 0, 0], false); st.add(ceil);
  DB.cabWin = dbBasic('#ffc27a'); for (const side of [-1, 1]) for (let i = 0; i < 20; i++) st.add(dbMesh(dbBox(0.04, 0.45, 0.34), DB.cabWin, [cx + side * 1.89, 1.35, 0.8 + i * 1.3], [0, 0, 0], false));
  DB.cabLight = dbBasic('#fff4d6'); st.add(dbMesh(dbBox(0.25, 0.04, 28), DB.cabLight, [cx, 2.89, 12], [0, 0, 0], false));
  st.add(dbMesh(dbBox(3.9, 2.9, 0.1), CT.mat('db-cabin-back', '#cfc6b0'), [cx, 1.45, -1.2], [0, 0, 0], false));
  DB.glass = dbMesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12), CT.mat('db-glass', '#d99a3a'), [0, 0, 0], [0, 0, 0], false); st.add(DB.glass);
  DB.case = dbCase(); st.add(DB.case);
  // FOREST, river, sand, suburb, hill
  const fx = DB_FOR[0];
  CT.ground(st, { kind: 'grass', size: 420, tile: 9, at: [fx, 0] });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(16, 420).rotateX(-DB_PI / 2), CT.mat('db-river', { map: CT.paint.rep(CT.paint.water(), 3, 60) })); water.position.set(fx + 8, 0.03, 0); st.add(water);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(7, 420).rotateX(-DB_PI / 2), CT.mat('db-sand', { map: CT.paint.rep(dbSand(), 2, 60) })); sand.position.set(fx - 3.5, 0.025, 0); st.add(sand);
  const fb = CT.batch();
  for (let i = 0; i < 170; i++) { const x = fx - 200 + dbH(i * 3.1) * 400, z = -200 + dbH(i * 7.7 + 1) * 400;
    if (x > fx - 9 && x < fx + 20) continue; if (Math.abs(z - 150) < 30 && Math.abs(x - fx + 40) < 40) continue; if (Math.abs(z + 60) < 12 && Math.abs(x - fx + 70) < 14) continue;
    CT.tree(fb, x, z, { kind: i % 4 === 0 ? 'tall' : 'cone', h: 9 + dbH(i) * 9, seed: i }); }
  for (let i = 0; i < 5; i++) CT.house(fb, fx - 70 + i * 12, 162, { yaw: DB_PI, w: 9, d: 7, h: [7, 8.4][i % 2], style: i });
  CT.build(fb, st);
  const hill = dbMesh(new THREE.SphereGeometry(14, 32, 16, 0, DB_PI * 2, 0, DB_PI / 2), CT.mat('db-hill', { map: CT.paint.rep(CT.paint.grassHD(), 3, 3) }), [fx - 70, -8, -60]); hill.scale.set(1, 0.8, 1); st.add(hill);
  DB.moon = dbGlow('220,230,255', 60, 0.9); DB.moon.position.set(fx - 120, 140, -400); st.add(DB.moon);
  DB.moonCore = dbGlow('255,255,255', 16, 1); DB.moonCore.position.copy(DB.moon.position); st.add(DB.moonCore);
  for (const m of [DB.moon, DB.moonCore]) (m.material as THREE.SpriteMaterial).fog = false;
  // flying plane (second copy for the storm)
  DB.plane2 = dbPlane(); st.add(DB.plane2);
  // OFFICE
  const ob = CT.batch(), ox = DB_OFF[0];
  CT.ground(st, { kind: 'planks', size: 30, tile: 4, at: [ox, 0] });
  const offWall = CT.mat('db-off-wall', { map: CT.paint.rep(CT.paint.brick(), 4, 2) });
  CT.box(ob, offWall, [ox - 8, 0, -6.4], [ox + 8, 6, -6]); CT.box(ob, offWall, [ox - 8.4, 0, -6.4], [ox - 8, 6, 8]);
  CT.box(ob, CT.mat('db-desk', '#5a3a22'), [ox - 1.8, 0.95, -1.2], [ox + 1.8, 1.08, 0.4]); CT.box(ob, CT.mat('db-desk', '#5a3a22'), [ox - 1.7, 0, -1.1], [ox - 1.3, 0.95, 0.3]); CT.box(ob, CT.mat('db-desk', '#5a3a22'), [ox + 1.3, 0, -1.1], [ox + 1.7, 0.95, 0.3]);
  CT.box(ob, CT.mat('db-cork', '#b98a52'), [ox - 3.4, 1.6, -5.98], [ox + 3.4, 4.4, -5.88]);
  CT.box(ob, CT.mat('db-typew', '#2f3a33'), [ox + 3.2, 0.95, 1.2], [ox + 4.2, 1.25, 1.9]); CT.box(ob, CT.mat('db-desk', '#5a3a22'), [ox + 2.6, 0.75, 0.8], [ox + 4.8, 0.95, 2.4]);
  CT.build(ob, st);
  DB.offWin = dbBasic('#121a3a'); st.add(dbMesh(dbBox(3.6, 2.4, 0.05), DB.offWin, [ox + 5, 3.3, -5.95], [0, 0, 0], false));
  DB.neonR = dbNeon([[ox + 3.6, 4.0, -5.9], [ox + 6.4, 4.0, -5.9]], '#ff2b6a', '255,43,106', 0.07); st.add(DB.neonR);
  DB.neonB = dbNeon([[ox + 3.6, 2.6, -5.9], [ox + 6.4, 2.6, -5.9]], '#2bd4ff', '43,212,255', 0.07); st.add(DB.neonB);
  const strings: DbV3[][] = [[[ox - 2.6, 3.9, -5.85], [ox, 3.0, -5.85]], [[ox, 3.0, -5.85], [ox + 2.6, 3.8, -5.85]], [[ox - 2.5, 2.2, -5.85], [ox, 3.0, -5.85]], [[ox + 2.5, 2.1, -5.85], [ox, 3.0, -5.85]]];
  for (const s of strings) st.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.map((p) => new THREE.Vector3(...p))), 4, 0.015, 5), dbBasic('#d8242b')));
  DB.lamp = dbGlow('255,214,140', 4.5, 0.8); DB.lamp.position.set(ox - 1.2, 2.0, -0.6); st.add(DB.lamp);
  st.add(dbMesh(new THREE.ConeGeometry(0.35, 0.4, 16, 1, true), CT.mat('db-lampshade', '#2f6b3a'), [ox - 1.2, 2.15, -0.6]));
  st.add(dbMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), CT.mat('db-lamp-pole', '#2a2a2a'), [ox - 1.2, 1.6, -0.6]));
  // rain + lightning glow
  DB.rain = dbRainMake(); st.add(DB.rain);
  DB.flash = dbGlow('200,215,255', 400, 0); st.add(DB.flash);
  return st;
};

// ---- per frame reset
const dbRest = (t: number) => {
  for (const p of [DB.plane, DB.plane2]) { p.visible = false; p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.pose({ stair: 0, t }); }
  DB.case.visible = false; DB.glass.visible = false; DB.rain.visible = false; (DB.flash.material as THREE.SpriteMaterial).opacity = 0;
  DB.winM.color.set('#ffe2a0'); DB.cabWin.color.set('#ffc27a'); DB.termWin.color.set('#ffd79a'); DB.hallWin.color.set('#ffb36b');
  DB.rwLights.forEach((s: any) => (s.visible = true));
  const k = 0.75 + 0.25 * Math.sin(t * 9) * (dbFr(t * 0.37) < 0.1 ? 1 : 0.15); DB.neonR.visible = dbFr(t * 0.53) > 0.04; DB.neonB.visible = true; void k;
};
// lightning: a bright sky glow at `at` and a bolt card; returns 0..1 brightness
const dbLightning = (st: any, t: number, t0: number, at: DbV3, size = 40) => {
  const d = t - t0; if (d < 0 || d > 0.45) return 0;
  const k = d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.9 : Math.max(0, 1 - (d - 0.18) / 0.27);
  const f = DB.flash; f.position.set(at[0], at[1], at[2] - 30); (f.material as THREE.SpriteMaterial).opacity = 0.55 * k;
  if (k > 0.25) dbCard(st, 'db-bolt' + (Math.floor(t0 * 7) % 3), 256, 1024, at, size / 4, dbBoltDraw(Math.floor(t0 * 7) % 3));
  return k; };
const dbShadesOn = (st: any, feet: DbV3, k = 1, sit = false) => { const hy = feet[1] + (sit ? 0.9 : 1.47) * k, c = st.cam.position;
  const dx = c.x - feet[0], dy = c.y - hy, dz = c.z - feet[2], n = Math.hypot(dx, dy, dz) || 1, o = 0.16 * k;
  dbCard(st, 'db-shades', 260, 110, [feet[0] + dx / n * o, hy + dy / n * o, feet[2] + dz / n * o], 0.42 * k, dbShades); };

// ---- tests (core/world.ts)
CT.shots([
  { id: 'test-airport', light: 'golden' as const }, { id: 'test-seattle', light: 'night' as const }, { id: 'test-hall', light: 'golden' as const },
  { id: 'test-cabin', light: 'golden' as const }, { id: 'test-storm', light: 'night' as const }, { id: 'test-forest', light: 'day' as const },
  { id: 'test-river', light: 'golden' as const }, { id: 'test-office', light: 'night' as const },
], dbInit, (t, u, shot) => {
  const st = DB.st; dbRest(t); st.light(shot.light, { view: [0.3, -1] });
  if (shot.id === 'test-airport' || shot.id === 'test-seattle') {
    const P = DB.plane; P.visible = true; P.position.set(0, 3.6, -8); P.rotation.y = DB_PI / 2; P.pose({ stair: u, t, gear: 1 });
    st.look([dbL(-38, -30, u), dbL(4, 3, u), 14], [-10, 3, -8], 40, 3);
    st.person({ id: 1, who: DB_COOPER, at: [-22, 0, -4], front: { mode: 'stand', expr: 'neutral', prop: ['box', '#5a3a22', 0] } }); dbShadesOn(st, [-22, 0, -4]);
    if (shot.id === 'test-seattle') { dbRain(t, [-26, 0, 4], 1); dbLightning(st, t, 0.3, [-20, 30, -80]); }
  } else if (shot.id === 'test-hall') {
    const h = DB_HALL; st.look([h[0] + 2.5, 1.7, h[2] + 5.5], [h[0], 1.4, h[2] - 2], 40, 2);
    st.person({ id: 2, who: DB_CLERK, at: [h[0] + 0.5, 0, h[2] - 4], front: { mode: 'stand', expr: 'smile' } });
    st.person({ id: 1, who: DB_COOPER, at: [h[0] - 0.6, 0, h[2] - 0.6], front: { mode: 'stand', expr: 'neutral' } }); dbShadesOn(st, [h[0] - 0.6, 0, h[2] - 0.6]);
    dbCard(st, 'db-ticket', 640, 320, [h[0] + 0.4, 1.45, h[2] - 1.6], 0.9, dbTicket);
  } else if (shot.id === 'test-cabin') {
    const c = DB_CAB; st.look([c[0] + 0.1, 1.6, 9], [c[0] + 0.6, 1.0, 1.2], 44, 0);
    st.person({ id: 1, who: DB_COOPER, at: [c[0] + 0.45, 0, 1.15], front: { mode: 'sit', expr: 'neutral' } });
    st.person({ id: 3, who: DB_ATT, at: [c[0] - 0.1, 0, 2.6], front: { mode: 'stand', expr: u < 0.5 ? 'smile' : 'shock' } });
    DB.case.visible = true; DB.case.position.set(c[0] + 0.95, 0.52, 1.2); DB.case.pose(u);
    dbCard(st, 'db-note', 400, 280, [c[0] + 0.2, 1.3, 2.2], 0.35, dbNote);
  } else if (shot.id === 'test-storm') {
    const f = DB_FOR, P = DB.plane2; P.visible = true; P.position.set(f[0], 70, -40 + u * 30); P.rotation.set(0.05, 0, -0.08); P.pose({ stair: 1, t, gear: 0, land: 0.6 });
    st.look([f[0] + 26, 66, -60 + u * 30], [f[0], 70, -36 + u * 30], 42, -4);
    for (let i = 0; i < 6; i++) dbCloudCard(st, i, [f[0] - 40 + i * 18, 62 + (i % 3) * 8, -120 + (i % 2) * 20], 60);
    dbRain(t, [f[0] + 20, 56, -45 + u * 30], 1, 16, 22); dbLightning(st, t, 0.4, [f[0] - 30, 80, -160], 80);
    st.person({ id: 1, who: DB_COOPER, at: [f[0] + 3, 64, -50 + u * 30], front: { mode: 'fall', expr: 'shock' } });
    dbCard(st, 'db-chute1', 512, 512, [f[0] + 3, 67.5, -50 + u * 30], 5, dbChute(1));
  } else if (shot.id === 'test-forest') {
    const f = DB_FOR; st.look([f[0] - 14, 2.4, 22], [f[0] - 22, 1.4, 2], 40, 2);
    for (let i = 0; i < 3; i++) st.person({ id: 10 + i, who: dbAgent(i), at: [f[0] - 24 + i * 3, 0, 6 - i * 3], front: { mode: 'stand', expr: 'stern' } });
  } else if (shot.id === 'test-river') {
    const f = DB_FOR; st.look([f[0] - 2, 1.5, 8], [f[0] - 3, 0.6, 0], 40, 2);
    st.person({ id: 20, who: CT.KID, at: [f[0] - 3.4, 0, 0], front: { mode: 'stand', expr: u < 0.5 ? 'smile' : 'shock' } });
    for (let i = 0; i < 5; i++) dbCard(st, 'db-billrot', 320, 160, [f[0] - 2.4 + i * 0.3, 0.04, 0.6 + (i % 2) * 0.3], 0.5, (g) => dbBill(g, true), true, i * 0.6);
  } else {
    const o = DB_OFF; st.look([o[0] + 2.5, 2.2, 7], [o[0], 2.0, -3], 40, 0);
    st.person({ id: 11, who: dbAgent(1), at: [o[0] + 0.3, 0, -2.0], front: { mode: 'stand', expr: 'stern' } });
    dbCard(st, 'db-file', 600, 450, [o[0] - 0.4, 1.1, -0.2], 0.9, dbFile, true, 0.1);
    for (let i = 0; i < 4; i++) dbCard(st, 'db-sk' + i, 300, 380, [o[0] - 2.6 + i * 1.7, 3.0 + (i % 2) * 0.6, -5.8], 0.9, dbSketch(i));
    dbCard(st, 'db-paper0', 600, 760, [o[0] + 3.7, 1.5, 1.6], 0.8, dbPaper(0));
  }
});
