// World of "Crea videos como este" (3D style). Every name starts with "cv".
// One set: a dark neon creator room. A giant phone floats over a round podium at the origin. Units: metres.
const CV: any = {};
const CV_PH = { w: 0.46, h: 0.95, d: 0.05, y: 0.88 };   // phone size and centre height
const CV_SW = 432, CV_SH = 900;                          // screen canvas
const CV_DONE = -99;
const cvFr = (x: number) => x - Math.floor(x);
const cvMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const cvFall = (t: number, land: number, h = 0.5): number | null => {
  const tf = 0.22; if (t < land - tf) return null;
  if (t < land) { const k = (t - (land - tf)) / tf; return h * (1 - k * k); }
  const a = t - land; return 0.02 * Math.abs(Math.sin(a * 18)) * Math.exp(-a * 12);
};
const cvPop = (t: number, t0: number) => (t < t0 ? 0 : p3Spring(t, t0, 260, 13));
const cvK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const CV_FONT = 'Inter, "DejaVu Sans", Arial, sans-serif';

// ---- images of the previous videos (assets/c1..c8.jpg)
const cvImgs = (): HTMLImageElement[] => CV.imgs = CV.imgs || Array.from({ length: 8 }, (_, i) => { const im = new Image(); im.src = `assets/c${i + 1}.jpg`; return im; });
const cvReady = (im: HTMLImageElement) => im.complete && im.naturalWidth > 0;

// ---- materials
const cvFloorMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#141022', roughness: 0.25, metalness: 0.3 }), 'cv-floor', { bump: 0.004, color: `
  vec2 g = fract(p3World.xz * 2.0); float seam = 1.0 - smoothstep(0.0, 0.02, min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y)));
  diffuseColor.rgb *= (0.85 + 0.25 * p3N(p3World.xz * 3.0)) * (1.0 - 0.5 * seam); p3Ht = -seam;` });
const cvWallMat = () => p3Shader(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), 'cv-wall', { bump: 0.02, color: `
  vec2 p = p3World.xy; float n = p3F(p * 4.0), f = p3N(p * 60.0);
  vec3 c = mix(vec3(0.10, 0.05, 0.22), vec3(0.22, 0.08, 0.35), smoothstep(0.0, 3.0, p.y + 0.4 * sin(p.x)));
  diffuseColor.rgb = c * (0.9 + 0.15 * n + 0.05 * f); p3Ht = n * 0.5 + f * 0.5;` });
const cvGlow = (c: string, k = 2.2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4, toneMapped: false } as any);

// ---- the phone: rounded body + screen canvas
const cvRound = (w: number, h: number, r: number) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const cvPhone = () => {
  const { w, h, d } = CV_PH;
  const bodyG = new THREE.ExtrudeGeometry(cvRound(w, h, 0.06), { depth: d, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 4, curveSegments: 12 }); bodyG.translate(0, 0, -d / 2);
  const body = new THREE.Mesh(bodyG, new THREE.MeshStandardMaterial({ color: '#16161c', roughness: 0.22, metalness: 0.7 })); body.castShadow = true;
  const cv = document.createElement('canvas'); cv.width = CV_SW; cv.height = CV_SH; const ctx = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.ShapeGeometry(cvRound(w - 0.03, h - 0.03, 0.045)), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  // ShapeGeometry uvs are positions: remap to 0..1
  const uv = screen.geometry.attributes.uv, pos = screen.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (w - 0.03) + 0.5, pos.getY(i) / (h - 0.03) + 0.5);
  screen.position.z = d / 2 + 0.0085;
  const cam = p3Mesh(new THREE.CircleGeometry(0.012, 16), p3Std('#050507', 0.2), { p: [0, h / 2 - 0.04, d / 2 + 0.0095], shadow: false });
  const back = p3Group(...[[-0.1, 0.36], [-0.1, 0.27]].map(([x, y]) => p3Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.016, 24), p3Std('#2a2a33', 0.2, 0.8), { p: [x, y, -d / 2 - 0.012], r: [Math.PI / 2, 0, 0] })));
  const g = p3Group(body, screen, cam, back);
  return Object.assign(g, { ctx, tex });
};
// ---- screen painting
const cvTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = '#fff', align: CanvasTextAlign = 'center', weight = 900) => {
  c.font = `${weight} ${size}px ${CV_FONT}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const cvHeart = (c: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -16, 0, -8); c.bezierCurveTo(8, -16, 14, -4, 0, 6); c.fill(); c.restore(); };
const cvCover = (c: CanvasRenderingContext2D, im: HTMLImageElement, zoom = 1, dx = 0, dy = 0) => {
  if (!cvReady(im)) { c.fillStyle = '#2b1d4a'; c.fillRect(0, 0, CV_SW, CV_SH); return; }
  const W = CV_SW * zoom, H = W * im.naturalHeight / im.naturalWidth, Hh = Math.max(H, CV_SH * zoom), Ww = Hh * im.naturalWidth / im.naturalHeight;
  c.drawImage(im, (CV_SW - Ww) / 2 + dx, (CV_SH - Hh) / 2 + dy, Ww, Hh);
};
const cvUI = (c: CanvasRenderingContext2D, t: number, likes: string) => {
  const x = CV_SW - 46;
  cvHeart(c, x, 470, 2.2, '#ff3b5c'); cvTxt(c, likes, x, 510, 22);
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 580, 26, 22, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(x - 10, 595); c.lineTo(x - 18, 612); c.lineTo(x + 2, 600); c.fill(); cvTxt(c, '2,1 mil', x, 630, 22);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(20, CV_SH - 26, CV_SW - 40, 6); c.fillStyle = '#fff'; c.fillRect(20, CV_SH - 26, (CV_SW - 40) * cvFr(t * 0.25), 6);
};
const cvPaint = (mode: string, t: number, o: any = {}) => {
  const c: CanvasRenderingContext2D = CV.phone.ctx, ims = cvImgs();
  c.save(); c.clearRect(0, 0, CV_SW, CV_SH);
  if (mode === 'clip' || mode === 'lock') {
    const k = (o.clip ?? 0) % ims.length, z = 1.04 + 0.05 * cvFr(o.zt ?? t * 0.3);
    if (mode === 'lock') c.filter = 'blur(10px) brightness(0.55)';
    cvCover(c, ims[k], z); c.filter = 'none';
    if (mode === 'clip') cvUI(c, t, o.likes ?? '48,7 mil');
    else { // lock icon
      const a = o.lock ?? 1; c.globalAlpha = a; c.fillStyle = '#ffd23a'; c.strokeStyle = '#ffd23a'; c.lineWidth = 22;
      c.beginPath(); c.arc(CV_SW / 2, 380, 62, Math.PI, 0); c.stroke(); c.beginPath(); c.roundRect(CV_SW / 2 - 100, 380, 200, 160, 24); c.fill();
      c.fillStyle = '#15161c'; c.beginPath(); c.arc(CV_SW / 2, 445, 18, 0, Math.PI * 2); c.fill(); c.fillRect(CV_SW / 2 - 7, 445, 14, 50);
      cvTxt(c, 'SECRETO', CV_SW / 2, 620, 56, '#ffd23a'); c.globalAlpha = 1;
    }
  } else if (mode === 'search') {
    const g = c.createLinearGradient(0, 0, 0, CV_SH); g.addColorStop(0, '#101018'); g.addColorStop(1, '#1d1530'); c.fillStyle = g; c.fillRect(0, 0, CV_SW, CV_SH);
    c.fillStyle = '#2a2a38'; c.beginPath(); c.roundRect(24, 90, CV_SW - 48, 70, 35); c.fill();
    const q = 'cómo hacer videos así', n = Math.floor(p3Clamp(o.type ?? 1) * q.length), cur = cvFr(t * 2) < 0.5 && n < q.length ? '|' : '';
    c.strokeStyle = '#9a9ab0'; c.lineWidth = 5; c.beginPath(); c.arc(62, 125, 13, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(72, 135); c.lineTo(82, 145); c.stroke();
    cvTxt(c, q.slice(0, n) + cur, 96, 125, 26, '#ffffff', 'left', 600);
    const r = p3Clamp(o.none ?? 0);
    if (r > 0) { c.globalAlpha = r;
      for (let i = 0; i < 4; i++) { c.fillStyle = '#25253a'; c.beginPath(); c.roundRect(24, 200 + i * 110, CV_SW - 48, 90, 16); c.fill(); }
      c.fillStyle = 'rgba(16,16,24,0.75)'; c.fillRect(0, 190, CV_SW, 460);
      cvTxt(c, 'Sin resultados', CV_SW / 2, 380, 46, '#ff5a6e'); cvTxt(c, 'Nadie te enseña…', CV_SW / 2, 440, 28, '#b9b9cc', 'center', 600); c.globalAlpha = 1; }
  } else if (mode === 'profile') {
    c.fillStyle = '#0f0f16'; c.fillRect(0, 0, CV_SW, CV_SH);
    const g = c.createLinearGradient(0, 0, CV_SW, 200); g.addColorStop(0, '#7b2ff7'); g.addColorStop(1, '#ff3b8d'); c.fillStyle = g; c.beginPath(); c.arc(CV_SW / 2, 130, 66, 0, Math.PI * 2); c.fill();
    cvTxt(c, '▶', CV_SW / 2 + 6, 132, 60, '#fff'); cvTxt(c, '@creador3d', CV_SW / 2, 236, 32, '#fff', 'center', 800);
    cvTxt(c, 'Videos 3D desde el teléfono', CV_SW / 2, 278, 22, '#a8a8bf', 'center', 500);
    const p = p3Clamp(o.press ?? 0), bw = 300 * (1 - 0.06 * Math.sin(Math.PI * p3Clamp(p * 2)));
    c.fillStyle = p > 0.5 ? '#3a3a4a' : '#ff2d55'; c.beginPath(); c.roundRect(CV_SW / 2 - bw / 2, 318, bw, 74, 37); c.fill();
    cvTxt(c, p > 0.5 ? 'SIGUIENDO ✓' : 'SEGUIR', CV_SW / 2, 356, 34, '#fff');
    for (let i = 0; i < 6; i++) { const x = 18 + (i % 3) * 136, y = 420 + Math.floor(i / 3) * 236; c.save(); c.beginPath(); c.rect(x, y, 128, 228); c.clip(); c.translate(x, y); c.scale(128 / CV_SW, 228 / CV_SH); cvCover(c, ims[(i + 2) % ims.length]); c.restore(); }
  } else if (mode === 'soon') {
    const g = c.createRadialGradient(CV_SW / 2, CV_SH / 2, 20, CV_SW / 2, CV_SH / 2, 560); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, '#ff7ad9'); g.addColorStop(0.6, '#6a2cff'); g.addColorStop(1, '#120a2a');
    c.fillStyle = g; c.fillRect(0, 0, CV_SW, CV_SH);
    const a = p3Clamp(o.txt ?? 1); c.globalAlpha = a; cvTxt(c, 'LO QUE', CV_SW / 2, 380, 70, '#15161c'); cvTxt(c, 'VIENE…', CV_SW / 2, 460, 70, '#15161c'); c.globalAlpha = 1;
  }
  c.restore(); CV.phone.tex.needsUpdate = true;
};

// ---- clip cards (8): .put(i, pos, rotY, scale)
const cvCards = () => {
  const ims = cvImgs(), back = p3Std('#ffffff', 0.4);
  return ims.map((im) => {
    const tex = new THREE.Texture(im); tex.colorSpace = THREE.SRGBColorSpace; if (cvReady(im)) tex.needsUpdate = true; else im.addEventListener('load', () => (tex.needsUpdate = true));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.48), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = 0.006;
    const frame = p3Mesh(p3Box(0.29, 0.5, 0.01), back);
    const face2 = new THREE.Mesh(face.geometry, face.material); face2.position.z = -0.006; face2.rotation.y = Math.PI;
    const g = p3Group(frame, face, face2); g.userData.tex = tex; g.userData.im = im; return g;
  });
};
const cvCardsTick = () => CV.cards.forEach((g: any) => { if (cvReady(g.userData.im) && !g.userData.ok) { g.userData.tex.needsUpdate = true; g.userData.ok = true; } });

// ---- crossed props
const cvCamera = () => { const k = p3Std('#22232b', 0.35, 0.4), m = p3Std('#9aa0ad', 0.3, 0.9), r = p3Std('#e5484d', 0.4);
  return p3Group(p3Mesh(p3Box(0.34, 0.22, 0.16), k), p3Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 28), k, { p: [0, 0, 0.14], r: [Math.PI / 2, 0, 0] }),
    p3Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.005, 28), p3Std('#3a6ad8', 0.05, 0.6), { p: [0, 0, 0.212], r: [Math.PI / 2, 0, 0] }), p3Mesh(p3Box(0.09, 0.05, 0.08), k, { p: [-0.08, 0.13, 0] }),
    p3Mesh(p3Box(0.05, 0.02, 0.02), m, { p: [0.11, 0.12, 0.03] }), p3Mesh(p3Ball(0.012, 10, 8), r, { p: [0.12, 0.07, 0.081] })); };
const cvSoftbox = () => { const k = p3Std('#22232b', 0.4, 0.6);
  const box = p3Mesh(new THREE.CylinderGeometry(0.12, 0.26, 0.2, 4, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.6, side: THREE.DoubleSide }), { p: [0, 0.62, 0.05], r: [Math.PI / 2, Math.PI / 4, 0] });
  const face = p3Mesh(p3Box(0.36, 0.36, 0.01), cvGlow('#fff6e8', 1.6), { p: [0, 0.62, 0.15] });
  return p3Group(p3Rod([0, 0, 0], [0, 0.55, 0], 0.012, k), ...[0, 2.1, 4.2].map((a) => p3Rod([0, 0.12, 0], [Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18], 0.01, k)), box, face); };
const cvMic = () => { const k = p3Std('#22232b', 0.35, 0.6), g = p3Std('#c8ccd6', 0.25, 0.9);
  return p3Group(p3Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.02, 28), k), p3Rod([0, 0.01, 0], [0, 0.3, 0], 0.012, k),
    p3Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 6, 18), g, { p: [0, 0.4, 0] }), p3Mesh(new THREE.TorusGeometry(0.065, 0.008, 8, 24), k, { p: [0, 0.37, 0] })); };
const cvPencil = () => { const y = p3Std('#ffc21a', 0.45), w = p3Std('#f3d8a8', 0.6), k = p3Std('#2a2a2a', 0.4), p = p3Std('#ff7aa0', 0.6);
  return p3Group(p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), y), p3Mesh(p3Cone(0.03, 0.07, 6), w, { p: [0, -0.235, 0], r: [Math.PI, 0, 0] }), p3Mesh(p3Cone(0.009, 0.02, 6), k, { p: [0, -0.265, 0], r: [Math.PI, 0, 0] }),
    p3Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.04, 12), p3Std('#b8bcc6', 0.3, 0.9), { p: [0, 0.22, 0] }), p3Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), p, { p: [0, 0.265, 0] })); };
// laptop with an editing timeline, and a clock
const cvLaptop = () => { const al = p3Std('#b9bec8', 0.3, 0.8);
  const tex = p3Paint(512, 320, (c) => { c.fillStyle = '#1b1c24'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#2b2d3a'; c.fillRect(0, 0, 512, 150);
    c.fillStyle = '#4b5bdc'; c.fillRect(150, 20, 210, 118);
    const cols = ['#e5484d', '#ffd23a', '#3fc47a', '#4fb3ff', '#c86bff']; for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { c.fillStyle = cols[(r + i) % 5]; c.fillRect(10 + i * 56 + (r * 13) % 20, 165 + r * 30, 40 + ((i * 7 + r * 3) % 14), 22); }
    c.fillStyle = '#ff2b3b'; c.fillRect(250, 155, 4, 160); });
  tex.colorSpace = THREE.SRGBColorSpace;
  const lid = p3Group(p3Mesh(p3Box(0.5, 0.32, 0.015), al, { p: [0, 0.16, 0] }), p3Mesh(new THREE.PlaneGeometry(0.47, 0.29), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), { p: [0, 0.16, 0.008], shadow: false }));
  lid.rotation.x = -0.25;
  return p3Group(p3Mesh(p3Box(0.5, 0.018, 0.34), al, { p: [0, 0.009, 0.17] }), lid); };
const cvClock = () => { const face = p3Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 40), p3Std('#fbfaf6', 0.4), { r: [Math.PI / 2, 0, 0] });
  const rim = p3Mesh(new THREE.TorusGeometry(0.2, 0.022, 10, 40), p3Std('#e5484d', 0.35));
  const ticks = p3Group(...Array.from({ length: 12 }, (_, i) => p3Mesh(p3Box(0.012, i % 3 ? 0.025 : 0.045, 0.005), p3Std('#15161c', 0.5), { p: [Math.sin(i * Math.PI / 6) * 0.16, Math.cos(i * Math.PI / 6) * 0.16, 0.022], r: [0, 0, -i * Math.PI / 6] })));
  const hand = (L: number, w: number) => { const p = new THREE.Group(); p.add(p3Mesh(p3Box(w, L, 0.006), p3Std('#15161c', 0.4), { p: [0, L / 2, 0] })); p.position.z = 0.03; return p; };
  const hh = hand(0.09, 0.016), mh = hand(0.14, 0.01);
  return Object.assign(p3Group(face, rim, ticks, hh, mh), { pose(t: number, speed: number) { mh.rotation.z = -t * speed; hh.rotation.z = -t * speed / 12; } }); };
// padlock: .pose(close 0..1)
const cvLock = () => { const gold = p3Std('#ffc21a', 0.25, 0.85), steel = p3Std('#cfd4dd', 0.2, 0.95);
  const body = p3Mesh(new THREE.ExtrudeGeometry(cvRound(0.3, 0.24, 0.04), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3 }), gold, { p: [0, 0, -0.04] });
  const hole = p3Group(p3Mesh(new THREE.CircleGeometry(0.025, 20), p3Std('#15161c', 0.5), { p: [0, 0.01, 0.052] }), p3Mesh(p3Box(0.016, 0.05, 0.002), p3Std('#15161c', 0.5), { p: [0, -0.025, 0.052] }));
  const sh = p3Mesh(new THREE.TorusGeometry(0.1, 0.022, 12, 32, Math.PI), steel); const shp = p3Group(sh, p3Rod([0.1, 0, 0], [0.1, -0.08, 0], 0.022, steel), p3Rod([-0.1, 0, 0], [-0.1, -0.08, 0], 0.022, steel));
  const g = p3Group(body, hole, shp);
  return Object.assign(g, { pose(k: number) { shp.position.y = 0.2 - 0.08 * k; shp.rotation.y = (1 - k) * 0.9; shp.position.x = (1 - k) * 0.1; } }); };

// ---- sprites
const cvSprite = (tex: THREE.Texture, w: number, h: number, additive = false) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.renderOrder = 20; s.userData.size = [w, h]; s.scale.set(w, h, 1); return s;
};
const cvLabel = (text: string, bg = '#ffd23a', fg = '#15161c', LH = 0.13) => {
  const H = 200, font = `900 118px ${CV_FONT}`;
  const m = document.createElement('canvas').getContext('2d')!; m.font = font;
  const tw = Math.ceil(m.measureText(text).width) + 80, W = tw + 30;
  const tex = p3Paint(W, H, (c) => { c.font = font; const x0 = 12;
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.roundRect(x0 + 6, 22, tw, H - 36, 40); c.fill();
    c.fillStyle = bg; c.strokeStyle = '#15161c'; c.lineWidth = 10; c.beginPath(); c.roundRect(x0, 12, tw, H - 36, 40); c.fill(); c.stroke();
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x0 + tw / 2, H / 2 - 4); });
  tex.colorSpace = THREE.SRGBColorSpace; return cvSprite(tex, LH * W / H, LH);
};
const cvShow = (sp: THREE.Sprite, t: number, t0: number, p: Vec3, k = 1) => { const s = cvPop(t, t0) * k; sp.visible = s > 0.01; const [w, h] = sp.userData.size; sp.scale.set(w * s, h * s, 1); sp.position.set(...p); };
const cvSoft = (rgb: string, core = 0.9) => p3Paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, `rgba(${rgb},${core})`); g.addColorStop(0.45, `rgba(${rgb},${core * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const cvCrossTex = () => p3Paint(256, 256, (c) => { c.lineCap = 'round'; for (const [w, col] of [[56, '#15161c'], [36, '#ff2b3b']] as [number, string][]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(40, 40); c.lineTo(216, 216); c.moveTo(216, 40); c.lineTo(40, 216); c.stroke(); } });
const cvSet = (s: THREE.Sprite, p: Vec3, size: number, op: number) => { s.visible = op > 0.01; s.position.set(...p); s.scale.set(size, size, 1); (s.material as THREE.SpriteMaterial).opacity = op; };

// ---- the set
const cvInit = (w: World) => {
  if (CV.st) return CV.st;
  const st = CV.st = p3Stage(w, { finish: { sat: 1.22, curve: 0.38, vignette: 0.55, grain: 0.012 } }), scene = st.scene;
  scene.background = new THREE.Color('#0b0716'); scene.environmentIntensity = 0.45; w.renderer.toneMappingExposure = 0.95;
  scene.add(new THREE.HemisphereLight('#c9b8ff', '#1a0f2e', 0.5));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(-1.5, 3, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -1, near: 0.5, far: 10 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
  const pink = new THREE.PointLight('#ff3b8d', 6, 6, 1.6); pink.position.set(1.6, 1.6, -0.6); const cyan = new THREE.PointLight('#22d3ff', 6, 6, 1.6); cyan.position.set(-1.6, 1.4, -0.4); scene.add(pink, cyan);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), cvFloorMat()); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), cvWallMat()); wall.position.set(0, 3, -1.8); scene.add(wall);
  // neon strips on the wall
  scene.add(p3Mesh(p3Box(0.03, 2.4, 0.03), cvGlow('#ff3b8d', 3), { p: [-1.3, 1.6, -1.75] }), p3Mesh(p3Box(0.03, 2.4, 0.03), cvGlow('#22d3ff', 3), { p: [1.3, 1.6, -1.75] }),
    p3Mesh(p3Box(2.6, 0.03, 0.03), cvGlow('#b46bff', 2.6), { p: [0, 2.85, -1.75] }));
  scene.add(p3Mesh(new THREE.TorusGeometry(0.5, 0.025, 12, 60), cvGlow('#ff3b8d', 2.4), { p: [-0.9, 2.0, -1.74] }));
  // podium with a glowing ring
  const pod = p3Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.3, 64), new THREE.MeshStandardMaterial({ color: '#1d1830', roughness: 0.3, metalness: 0.5 }), { p: [0, 0.15, 0] }); pod.receiveShadow = true; scene.add(pod);
  CV.ring = p3Mesh(new THREE.TorusGeometry(0.43, 0.014, 10, 80), cvGlow('#22d3ff', 3), { p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }); scene.add(CV.ring);
  // hero, cards, props
  cvImgs(); CV.phone = cvPhone(); scene.add(CV.phone);
  CV.cards = cvCards(); scene.add(...CV.cards);
  CV.camera = cvCamera(); CV.softbox = cvSoftbox(); CV.mic = cvMic(); CV.pencil = cvPencil(); CV.laptop = cvLaptop(); CV.clock = cvClock(); CV.lock = cvLock();
  scene.add(CV.camera, CV.softbox, CV.mic, CV.pencil, CV.laptop, CV.clock, CV.lock);
  CV.crosses = Array.from({ length: 4 }, () => { const s = cvSprite(cvCrossTex(), 0.3, 0.3); scene.add(s); return s; });
  CV.lab = { cam: cvLabel('CÁMARA'), studio: cvLabel('ESTUDIO'), money: cvLabel('$$$', '#3fc47a'), anim: cvLabel('ANIMAR'), hours: cvLabel('HORAS', '#ff3b4e', '#ffffff'), phone: cvLabel('SOLO EL TELÉFONO', '#22d3ff'),
    a1: cvLabel('ANIMACIONES', '#ff3b8d', '#ffffff'), a2: cvLabel('VOCES', '#22d3ff'), a3: cvLabel('CÁMARA', '#ffd23a'), a4: cvLabel('TODO', '#ffffff'), how: cvLabel('¿CÓMO?', '#ffd23a', '#15161c', 0.22), secret: cvLabel('SECRETO', '#15161c', '#ffd23a') };
  Object.values(CV.lab).forEach((s: any) => scene.add(s));
  CV.hearts = Array.from({ length: 14 }, (_, i) => { const s = cvSprite(p3Paint(128, 128, (c) => cvHeart(c, 64, 70, 4, i % 3 ? '#ff3b5c' : '#ff7ad9')), 1, 1); scene.add(s); return s; });
  CV.bubbles = Array.from({ length: 8 }, () => { const s = cvSprite(p3Paint(320, 120, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(6, 6, 308, 90, 40); c.fill(); c.beginPath(); c.moveTo(50, 90); c.lineTo(40, 116); c.lineTo(80, 92); c.fill();
    c.font = `900 56px ${CV_FONT}`; c.fillStyle = '#15161c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('QUIERO', 160, 52); }), 0.32, 0.12); scene.add(s); return s; });
  CV.bokeh = Array.from({ length: 22 }, (_, i) => { const s = cvSprite(cvSoft(i % 2 ? '255,80,170' : '60,210,255', 0.6), 1, 1, true); s.renderOrder = 1; (s.material as THREE.SpriteMaterial).depthTest = true; scene.add(s); return s; });
  CV.glow = cvSprite(cvSoft('255,255,255', 1), 1, 1, true); scene.add(CV.glow);
  return st;
};
const cvRest = (t: number) => {
  cvCardsTick();
  CV.phone.visible = true; CV.phone.position.set(0, CV_PH.y + 0.025 * Math.sin(t * 1.6), 0); CV.phone.rotation.set(0, 0.25 * Math.sin(t * 0.5), 0.02 * Math.sin(t * 0.9)); CV.phone.scale.setScalar(1);
  CV.cards.forEach((c: any) => (c.visible = false));
  for (const o of [CV.camera, CV.softbox, CV.mic, CV.pencil, CV.laptop, CV.clock, CV.lock]) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
  for (const l of [CV.crosses, CV.hearts, CV.bubbles]) l.forEach((s: any) => (s.visible = false));
  Object.values(CV.lab).forEach((s: any) => (s.visible = false)); CV.glow.visible = false;
  (CV.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 3 + 0.6 * Math.sin(t * 3);
  CV.bokeh.forEach((s: any, i: number) => { const ph = cvFr(t * 0.05 + i * 0.618034); cvSet(s, [(cvFr(i * 0.754877) - 0.5) * 3.2, 0.2 + ph * 2.6, -1.4 + cvFr(i * 0.381966) * 0.9], 0.08 + 0.12 * cvFr(i * 0.29), 0.5 * Math.sin(Math.PI * ph)); });
};
const cvLook = (pos: Vec3, target: Vec3, fov = 40, t = 0, roll = 0) => CV.st.look([pos[0] + Math.sin(t * 0.8) * 0.01, pos[1] + Math.sin(t * 1.1) * 0.008, pos[2]], target, fov, roll);
const cvOrbit = (t: number, a: number, r: number, h: number, target: Vec3, fov = 40, roll = 0) => cvLook([target[0] + Math.sin(a) * r, h, target[2] + Math.cos(a) * r], target, fov, t, roll);
// cards orbiting the phone (k = how far out, 0 hidden)
const cvOrbitCards = (t: number, k: number, speed = 0.5, r = 0.75, n = 8) => CV.cards.forEach((c: any, i: number) => {
  if (i >= n || k <= 0.01) { c.visible = false; return; }
  const a = t * speed + i * (Math.PI * 2 / n), y = CV_PH.y + 0.28 * Math.sin(a * 2 + i) * 0.5 + (i % 2 ? 0.18 : -0.12);
  c.visible = true; c.position.set(Math.sin(a) * r * k, y, Math.cos(a) * r * k * 0.8); c.rotation.set(0, a + Math.PI * 0, 0.1 * Math.sin(a + i)); c.scale.setScalar(Math.max(0.01, k));
});
// a prop that drops onto a spot, with a red cross stamped on it at tx
const cvProp = (o: THREE.Object3D, t: number, land: number, p: Vec3, tx: number, cross: THREE.Sprite, cp: Vec3, ry = 0) => {
  const off = cvFall(t, land, 0.6); o.visible = off !== null; o.position.set(p[0], p[1] + (off ?? 0), p[2]); o.rotation.set(0, ry + 0.3 * Math.sin(t * 0.8), 0);
  if (t > tx) { cvShow(cross, t, tx, cp, 1); const k = Math.exp(-(t - tx) * 5); o.position.x += 0.02 * k * Math.sin((t - tx) * 40); }
};
const cvHearts = (t: number, k: number, x0 = 0.3) => CV.hearts.forEach((s: any, i: number) => {
  if (k <= 0.01) { s.visible = false; return; }
  const ph = cvFr(t * 0.6 + i * 0.618034); cvSet(s, [x0 + 0.1 * Math.sin(ph * 6 + i) + (cvFr(i * 0.37) - 0.5) * 0.2, CV_PH.y - 0.3 + ph * 0.9, 0.12], 0.07 + 0.04 * cvFr(i * 0.71), Math.sin(Math.PI * ph) * k);
});
const cvBubbles = (t: number, t0: number) => CV.bubbles.forEach((s: any, i: number) => {
  const st = t0 + i * 0.22; if (t < st) { s.visible = false; return; }
  const a = t - st, side = i % 2 ? 1 : -1, sc = cvPop(t, st); s.visible = true;
  s.position.set(side * (0.3 + 0.04 * (i % 3)), CV_PH.y - 0.35 + a * 0.32 + (i % 4) * 0.05, 0.15); s.scale.set(0.32 * sc, 0.12 * sc, 1);
  (s.material as THREE.SpriteMaterial).opacity = 1 - p3Clamp((a - 1.8) / 0.6);
});
const cvShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = cvInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, p3Clamp((t - w.s.t0) / (w.s.t1 - w.s.t0)), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const CV_TESTS = [
  { id: 'test-hero', fn(t: number, u: number, s: Scene) { cvOrbit(t, 0.3 - u * 0.3, 2.9, 1.1, [0, 0.85, 0], 40); cvPaint('clip', t, { clip: Math.floor(t * 1.5) }); cvOrbitCards(t, 1); } },
  { id: 'test-search', fn(t: number, u: number, s: Scene) { cvLook([0.2, 0.95, 1.7], [0, 0.88, 0], 40, t); cvPaint('search', t, { type: u * 1.6, none: (u - 0.65) * 4 }); } },
  { id: 'test-props', fn(t: number, u: number, s: Scene) { cvLook([0, 1.2, 3.0], [0, 0.6, 0], 40, t);
    cvProp(CV.camera, t, s.t0 + 0.2, [-0.75, 0.42, 0.55], s.t0 + 1.0, CV.crosses[0], [-0.75, 0.42, 0.7]); cvProp(CV.softbox, t, s.t0 + 0.4, [0.75, 0, 0.5], s.t0 + 1.2, CV.crosses[1], [0.75, 0.62, 0.7]);
    cvProp(CV.mic, t, s.t0 + 0.6, [-0.75, 0, -0.2], 99, CV.crosses[2], [0, 0, 0]); cvProp(CV.pencil, t, s.t0 + 0.8, [0.7, 0.45, -0.2], 99, CV.crosses[3], [0, 0, 0]); cvPaint('clip', t, { clip: 1 }); } },
  { id: 'test-hours', fn(t: number, u: number, s: Scene) { cvLook([0.3, 1.1, 2.4], [0, 0.65, 0], 40, t); CV.phone.visible = false;
    CV.laptop.visible = true; CV.laptop.position.set(0, 0.3, -0.05); CV.clock.visible = true; CV.clock.position.set(0, 1.05, -0.05); CV.clock.pose(t, 8); cvShow(CV.lab.hours, t, s.t0 + 0.5, [0.35, 1.25, 0]); } },
  { id: 'test-lock', fn(t: number, u: number, s: Scene) { cvLook([0, 0.95, 2.2], [0, 0.88, 0], 40, t); cvPaint('lock', t, { clip: 2 });
    CV.lock.visible = true; CV.lock.position.set(0, 0.75, 0.15); CV.lock.pose(p3Ramp(t, s.t0 + 0.8, s.t0 + 1.0)); cvShow(CV.lab.how, t, s.t0 + 0.2, [0, 1.55, 0.2]); } },
  { id: 'test-cta', fn(t: number, u: number, s: Scene) { cvLook([0, 0.95, 2.4], [0, 0.88, 0], 40, t); cvPaint('profile', t, { press: (u - 0.3) * 3 }); cvBubbles(t, s.t0 + 0.8); cvHearts(t, 1); } },
];
cvShots(CV_TESTS, (t, u, shot, s) => { cvRest(t); shot.fn(t, u, s); });
