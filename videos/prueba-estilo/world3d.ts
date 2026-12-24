// World of the short style test ("db_curious" look): low-poly blocks, warm beige court, blue company wall that splits in 34, coin tower, a blocky owner.
// Every name starts with "pe".
const PE: any = {};
const peFr = (x: number) => x - Math.floor(x);
const peE = (t: number, t0: number, d = 0.4) => p3Smooth(p3Clamp((t - t0) / d));
const peBack = (u: number) => { const c = 2.2; const x = u - 1; return p3Clamp(u) >= 1 ? 1 : 1 + (c + 1) * x * x * x + c * x * x; }; // overshoot 0 -> 1.1 -> 1
const peBox = (w: number, h: number, d: number, c: string, r = 0.8) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), p3Std(c, r)); m.castShadow = true; m.receiveShadow = true; return m; };
const peCyl = (rt: number, rb: number, h: number, c: string, seg = 10, r = 0.7, metal = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), p3Std(c, r, metal)); m.castShadow = true; m.receiveShadow = true; return m; };
const PE_COLS = 7, PE_ROWS = 5, PE_N = 34, PE_BW = 0.9, PE_BH = 1.7, PE_BD = 0.9;
// the owner: box body, cube head, dot eyes. pose({ t, look, arm })
const peMan = () => { const g = new THREE.Group(), suit = '#1c1d24', skin = '#e9c9a4';
  const legL = peBox(0.2, 0.8, 0.22, suit), legR = legL.clone(); legL.position.set(-0.13, 0.4, 0); legR.position.set(0.13, 0.4, 0);
  const body = peBox(0.6, 0.78, 0.34, suit); body.position.y = 1.19; const shirt = peBox(0.16, 0.5, 0.02, '#f4f1ea'); shirt.position.set(0, 1.3, 0.18); const tie = peBox(0.06, 0.34, 0.02, '#8a1d22'); tie.position.set(0, 1.28, 0.195);
  const armL = new THREE.Group(), armR = new THREE.Group(); [armL, armR].forEach((a, i) => { const s = peBox(0.17, 0.7, 0.2, suit); s.position.y = -0.33; const h = peBox(0.15, 0.14, 0.17, skin); h.position.y = -0.74; a.add(s, h); a.position.set(i ? 0.4 : -0.4, 1.55, 0); });
  const head = new THREE.Group(); head.position.y = 1.62; const hd = peBox(0.5, 0.5, 0.48, skin); hd.position.y = 0.27; const hair = peBox(0.54, 0.16, 0.52, '#6a3e22'); hair.position.set(0, 0.55, -0.02); const back = peBox(0.54, 0.34, 0.12, '#6a3e22'); back.position.set(0, 0.38, -0.22);
  const eye = (x: number) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), p3Std('#111', 0.4)); e.position.set(x, 0.3, 0.245); return e; };
  head.add(hd, hair, back, eye(-0.11), eye(0.11)); g.add(legL, legR, body, shirt, tie, armL, armR, head);
  return Object.assign(g, { pose(o: any = {}) { const t = o.t || 0; head.rotation.set(Math.sin(t * 1.3) * 0.03 + (o.nod || 0), o.look || 0, 0); body.position.y = 1.19 + Math.sin(t * 2) * 0.005;
    armL.rotation.set(0, 0, -0.08); armR.rotation.set(-(o.arm || 0) * 1.6, 0, 0.08 + (o.arm || 0) * 0.2); } }); };
const peLabelEl = (w: World, txt: string, css: string) => { const e = document.createElement('div'); e.className = 'pe-l'; e.style.cssText = css; e.textContent = txt; w.titles.appendChild(e); return e; };
const peStyle = () => { if (document.getElementById('pe-style')) return; const st = document.createElement('style'); st.id = 'pe-style';
  st.textContent = `.label, .title { display: none !important; }
  .pe-c { position:absolute; left:60px; width:960px; top:1060px; text-align:center; font:700 82px/1.1 Fredoka, 'DejaVu Sans', sans-serif; color:#fff; letter-spacing:0px;
    -webkit-text-stroke:12px #1a1c26; paint-order:stroke fill; text-shadow:0 6px 0 #1a1c26, 0 10px 22px rgba(0,0,0,0.35); }
  .pe-c span { display:inline-block; margin:0 12px; } .pe-c span.on { color:#ffd21f; }
  .pe-l { position:absolute; left:0; width:1080px; text-align:center; font:400 120px/1 'Lilita One', Fredoka, sans-serif; color:#ffd21f; -webkit-text-stroke:14px #14234a; paint-order:stroke fill; text-shadow:0 8px 0 #14234a; opacity:0; }`;
  document.head.appendChild(st); };
// centered karaoke: 2–4 words, white with dark outline, the word being said in yellow
const peCaps = (w: World, from: number, to: number) => { peStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 3 || cur.map((c) => c.w).join(' ').length >= 16 || /[,.?!:…]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.02 : Math.min(to, ch[ch.length - 1].t1 + 0.8);
    const e = document.createElement('div'); e.className = 'pe-c'; e.innerHTML = ch.map((x) => `<span>${x.w}</span>`).join(''); w.titles.appendChild(e);
    w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(2)' }, Math.max(from, ch[0].t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const sp = e.querySelectorAll('span'); ch.forEach((x, k) => { w.tl.set(sp[k], { className: 'on' }, x.t0); if (k + 1 < ch.length) w.tl.set(sp[k], { className: '' }, ch[k + 1].t0); }); }); };
// a yellow navy-outlined sign that pops with a bounce
const peSign = (w: World, txt: string, at: number, until: number, top = 300, size = 120) => { peStyle(); const e = peLabelEl(w, txt, `top:${top}px; font-size:${size}px`);
  w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(3)' }, at); if (until) w.tl.to(e, { opacity: 0, scale: 0.8, duration: 0.15 }, until); return e; };
const peInit = (w: World) => {
  if (PE.st) return PE.st;
  const st = PE.st = p3Stage(w, { finish: { sat: 1.02, curve: 0.3, vignette: 0.35, grain: 0.0 }, far: 400 }), scene = st.scene;
  scene.background = new THREE.Color('#eadfc8'); scene.fog = new THREE.Fog('#eadfc8', 22, 60); scene.environmentIntensity = 0.35; w.renderer.toneMappingExposure = 1.0;
  scene.add(new THREE.HemisphereLight('#fff6e6', '#b89a72', 1.5));
  const sun = PE.sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.position.set(-8, 14, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 4; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), p3Std('#e6d6b8', 0.95)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // the court: plinth, steps and a row of columns behind
  const plinth = peBox(26, 0.5, 4, '#efe4cf'); plinth.position.set(0, 0.25, -9); const step = peBox(26, 0.25, 1, '#e9dcc3'); step.position.set(0, 0.12, -6.6); scene.add(plinth, step);
  for (let i = 0; i < 10; i++) { const c = peCyl(0.42, 0.48, 7, '#f6eedf', 12, 0.85); c.position.set(-11.25 + i * 2.5, 4, -9); const cap = peBox(1.2, 0.3, 1.2, '#f3eadb'); cap.position.set(c.position.x, 7.6, -9); scene.add(c, cap); }
  const roof = peBox(26, 0.9, 4, '#efe4cf'); roof.position.set(0, 8.2, -9); scene.add(roof);
  // the company wall: 34 blue blocks (7 x 5 minus one), with a printed name on the front
  PE.blocks = []; for (let i = 0; i < PE_N; i++) { const b = peBox(PE_BW, PE_BH, PE_BD, i % 3 ? '#1f4fa0' : '#1b4592', 0.7); scene.add(b); PE.blocks.push(b); }
  const nameT = p3Paint(1024, 256, (c) => { c.font = "400 150px 'Lilita One', Fredoka, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 22; c.strokeStyle = '#14234a'; c.strokeText('LA EMPRESA', 512, 135); c.fillStyle = '#ffd21f'; c.fillText('LA EMPRESA', 512, 135); });
  nameT.colorSpace = THREE.SRGBColorSpace; PE.name = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshBasicMaterial({ map: nameT, transparent: true, toneMapped: false })); scene.add(PE.name);
  // the gavel
  PE.gavel = new THREE.Group(); const gh = peCyl(0.34, 0.34, 1.1, '#6b3b1c', 14, 0.5); gh.position.x = -2.4; const band = peCyl(0.36, 0.36, 0.14, '#c99a3a', 14, 0.4, 0.6); band.position.x = -2.4;
  const hd = peCyl(0.08, 0.08, 2.4, '#7b4724', 8, 0.5); hd.rotation.z = Math.PI / 2; hd.position.x = -1.2; PE.gavel.add(gh, band, hd); scene.add(PE.gavel);
  // the coin tower (40 coins) and the owner
  PE.coins = []; const coinM = p3Std('#d9a62e', 0.35, 0.75); for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.11, 18), coinM); c.castShadow = true; c.receiveShadow = true; scene.add(c); PE.coins.push(c); }
  PE.man = peMan(); scene.add(PE.man);
  return st;
};
// the wall: k = 0 packed wall, 1 = 34 separate blocks spread on the floor (each leaves with its own delay)
const peWall = (k: number, c: Vec3 = [0, 0, 0]) => { PE.blocks.forEach((b: THREE.Mesh, i: number) => { const col = i % PE_COLS, row = Math.floor(i / PE_COLS);
  const x0 = (col - (PE_COLS - 1) / 2) * PE_BW, z0 = (row - (PE_ROWS - 1) / 2) * PE_BD; const u = p3Smooth(p3Clamp(k * 1.6 - peFr(i * 0.618) * 0.6));
  const x1 = (col - (PE_COLS - 1) / 2) * 1.75, z1 = (row - (PE_ROWS - 1) / 2) * 1.75; b.visible = true;
  b.position.set(c[0] + p3Lerp(x0, x1, u), c[1] + PE_BH / 2 + Math.sin(u * Math.PI) * 0.9, c[2] + p3Lerp(z0, z1, u)); b.rotation.set(Math.sin(u * Math.PI) * (peFr(i * 0.37) - 0.5) * 0.6, (peFr(i * 0.71) - 0.5) * 0.25 * u, 0); });
  PE.name.position.set(c[0], c[1] + PE_BH * 0.55, c[2] + (PE_ROWS / 2) * PE_BD + 0.02); PE.name.material.opacity = 1 - p3Clamp(k * 3); PE.name.visible = k < 0.34; };
// the gavel swing: k 0 = raised, 1 = struck on top of the wall
const peGavel = (k: number, p: Vec3) => { PE.gavel.visible = true; PE.gavel.position.set(p[0], p[1], p[2]); PE.gavel.rotation.set(0, 0, -1.0 * (1 - k)); };
// the coin tower: n coins (0..40) with the newest dropping in
const peCoins = (n: number, p: Vec3) => { PE.coins.forEach((c: THREE.Mesh, i: number) => { const f = p3Clamp(n - i); c.visible = f > 0; c.position.set(p[0] + (peFr(i * 0.57) - 0.5) * 0.06, p[1] + 0.055 + i * 0.112 + (1 - f) * 0.8, p[2] + (peFr(i * 0.31) - 0.5) * 0.06); c.rotation.y = i * 0.7; }); };
const peAt = (who: any, p: Vec3, ry = 0, pose: any = {}) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(pose); };
const peRest = () => { PE.blocks.forEach((b: any) => (b.visible = false)); PE.name.visible = false; PE.gavel.visible = false; PE.coins.forEach((c: any) => (c.visible = false)); PE.man.visible = false; };
const peCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => { const k = p3Smooth(p3Clamp(u)); const m = (x: Vec3, y: Vec3): Vec3 => [p3Lerp(x[0], y[0], k), p3Lerp(x[1], y[1], k), p3Lerp(x[2], y[2], k)]; PE.st.look(m(a, b), m(ta, tb), fov, 0); };
const peShots = <S extends { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }>(shots: S[]) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = peInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); peRest(); shot.fn(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), w.s); }; } };
  defineVisuals(V); };
// ---- world test shots
peShots([
  { id: 'test-wall', fn(t, u) { peWall(p3Clamp(u * 1.4 - 0.2)); peGavel(peE(t, 0.2, 0.3), [2.4, 2.25, 0.5]); peCam(t, [7, 6, 11], [6, 5, 10], [0, 1, 0], [0, 1, 0], u, 42); } },
  { id: 'test-coins', fn(t, u) { peCoins(10 + u * 30, [0.9, 0, 0]); peAt(PE.man, [-0.6, 0, 0.3], 0.3, { t, arm: u > 0.5 ? 0.5 : 0 }); peCam(t, [0.5, 2.2, 6.5], [0.3, 2.4, 5.8], [0.2, 1.6, 0], [0.2, 2, 0], u, 40); } },
]);
