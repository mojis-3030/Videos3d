// "Mi abuela vendió la Luna": the whole world, built once. Night light with neon (pieces brighter than 1 glow through the bloom).
// Places: grandma's cut-away room at the origin, the wolves' hill at x -40, Norway at x +40, a starry sky over all.
type ALV3 = [number, number, number];
type ALOutfit = import('../../styles/2.5d_cartoon/src/toon.ts').Outfit;
type ALPen = import('../../styles/2.5d_cartoon/src/toon.ts').Pen;
const alClamp = (x: number) => Math.min(1, Math.max(0, x));
const alEase = (x: number) => { const c = alClamp(x); return c * c * (3 - 2 * c); };
const alMix = (a: number, b: number, k: number) => a + (b - a) * k;
const alMixV = (a: ALV3, b: ALV3, k: number): ALV3 => [alMix(a[0], b[0], k), alMix(a[1], b[1], k), alMix(a[2], b[2], k)];
/** pop-in scale: 0 -> 1.15 -> 1 in 0.3 s from time t0 */
const alPop = (t: number, t0: number) => { const x = (t - t0) / 0.3; return x <= 0 ? 0 : x >= 1 ? 1 : x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - ((x - 0.6) / 0.4) * 0.15; };
const alHash = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

const AL: {
  st?: ReturnType<typeof CT.stage>;
  moon?: THREE.Mesh; moonMat?: THREE.MeshBasicMaterial; halo?: THREE.Sprite; haloMat?: THREE.SpriteMaterial;
  doorL?: THREE.Group; doorR?: THREE.Group; inMoon?: THREE.Mesh; inMoonMat?: THREE.MeshBasicMaterial; leakMat?: THREE.MeshBasicMaterial;
  starsA?: THREE.PointsMaterial; starsB?: THREE.PointsMaterial; aurora?: THREE.Mesh[]; lampMats?: THREE.MeshBasicMaterial[];
  bulbs?: THREE.MeshBasicMaterial[]; neonSign?: THREE.MeshBasicMaterial; glowMats?: THREE.SpriteMaterial[]; lampGlow?: THREE.SpriteMaterial;
  screenGlow?: THREE.SpriteMaterial;
} = {};

// ---------------- materials and small builders ----------------
/** a glowing material: colour x k (k > 1 blooms) */
const alNeonMat = (hex: string, k = 2.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), fog: false });
const alNoInk = <T extends THREE.Object3D>(o: T) => { o.layers.set(CT.NOINK); o.traverse((c) => c.layers.set(CT.NOINK)); return o; };
const alCanvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
};
let alGlowTex: THREE.CanvasTexture | null = null;
const alGlowSprite = (hex: string, size: number, at: ALV3, k = 1) => {
  alGlowTex = alGlowTex || alCanvas(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.SpriteMaterial({ map: alGlowTex, color: new THREE.Color(hex).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const s = new THREE.Sprite(m); s.position.set(...at); s.scale.setScalar(size); s.renderOrder = 4;
  return { s: alNoInk(s), m };
};
/** neon tube along points */
const alTube = (pts: ALV3[], r: number, mat: THREE.Material, closed = false) =>
  alNoInk(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), Math.max(16, pts.length * 8), r, 8, closed), mat));

const alMoonTex = () => alCanvas(512, 256, (g) => {
  g.fillStyle = '#ffe98a'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 46; i++) {
    const x = alHash(i) * 512, y = 30 + alHash(i + 50) * 196, r = 6 + alHash(i + 99) * 22;
    g.fillStyle = 'rgba(214,170,70,0.55)'; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,250,200,0.5)'; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.45, 0, 0, Math.PI * 2); g.fill();
  }
});

// ---------------- the cast (outfits and drawings) ----------------
const AL_GRANNY: ALOutfit =
  { jacket: '#d6338f', pants: '#3b3f52', boots: '#6a3b5a', hat: 'hair', hair: '#f1eef8', dress: '#2fc6c9', build: 'stout', skin: '#f5c9a0' };
const AL_NORSE: ALOutfit =
  { jacket: '#e0303c', pants: '#2c3e70', boots: '#4a3426', hat: 'cap', cap: '#f4f4f8', moustache: '#f3c94a', skin: '#ffe2c2' };
const AL_NORSE_PJ: ALOutfit =
  { jacket: '#7fb4f0', pants: '#7fb4f0', boots: '#f4f1ea', hat: 'cap', cap: '#3d5fd0', moustache: '#f3c94a', skin: '#ffe2c2' };

type ALWolf = 'sit' | 'confused' | 'howl';
/** a sitting wolf in side view, facing right (mirror: facing left). 600 x 1000 design space, paws on y 975. */
const alWolfDraw = (state: ALWolf, mirror: boolean) => (p: ALPen) => {
  const g = p.g, G = '#8a94b8', GD = '#5d6688', GL = '#d6dcf0', INK = CT.INK;
  g.save(); if (mirror) { g.translate(600, 0); g.scale(-1, 1); }
  p.ol = 10;
  p.poly([[170, 930], [70, 905], [30, 840], [70, 850], [110, 880], [180, 890]], GD);                  // tail on the ground
  p.ell(235, 835, 135, 140, G);                                                                       // haunch
  p.poly([[300, 650], [345, 650], [338, 962], [300, 962]], GD);                                       // far front leg
  p.poly([[255, 610], [395, 560], [430, 690], [375, 800], [265, 775]], G);                            // chest
  p.poly([[350, 650], [398, 650], [402, 962], [360, 962]], G);                                        // near front leg
  p.ell(372, 720, 34, 80, GL, 0);                                                                     // light chest fur
  p.ell(385, 965, 40, 16, GL); p.ell(322, 965, 36, 14, GL);                                           // paws
  const a = state === 'howl' ? -0.85 : state === 'confused' ? 0.38 : 0.05;                           // head turn about the neck
  p.rot = [a, 380, 585];
  p.poly([[345, 455], [360, 360], [405, 440]], G); p.poly([[358, 440], [365, 392], [390, 440]], '#f0a0b8', 0);   // ears
  p.poly([[395, 445], [430, 368], [450, 455]], G);
  p.ell(405, 500, 82, 72, G);                                                                         // skull
  p.poly([[455, 470], [548, 492], [552, 525], [455, 545]], G);                                        // snout
  p.ell(548, 500, 15, 12, INK, 0);                                                                    // nose
  if (state === 'howl') {
    p.poly([[470, 540], [545, 528], [500, 585]], '#7a2440');                                         // open mouth
    p.arc(445, 482, 13, 8, 200, 340, 7);                                                              // eye shut
  } else {
    p.ell(447, 480, 14, 16, '#ffffff', 5); p.dot(451, 482, 7, INK);                                   // eye
    p.stroke([[470, 540], [520, 532]], 6);
  }
  p.ell(360, 545, 40, 26, GL, 0);                                                                     // cheek ruff
  p.rot = null;
  g.restore();
  if (state === 'confused') {                                                                         // a question mark over the head
    g.font = 'bold 170px sans-serif'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = INK; g.fillStyle = '#ffe14a';
    const x = mirror ? 160 : 440; g.strokeText('?', x, 330); g.fillText('?', x, 330);
  }
};

// ---------------- flat props (cards) ----------------
type ALFace = 'happy' | 'ugly' | 'smug' | 'sleep' | 'cry' | 'sad';
const alFaceDraw = (face: ALFace) => (p: ALPen) => {
  const INK = CT.INK; p.ol = 0;
  const eyes = (shut: boolean, y = 170) => { for (const x of [140, 260]) { if (shut) p.arc(x, y, 26, 16, 200, 340, 11); else { p.ell(x, y, 22, 30, INK, 0); p.dot(x + 7, y - 10, 7, '#ffffff'); } } };
  p.ell(95, 235, 28, 16, 'rgba(255,120,140,0.55)', 0); p.ell(305, 235, 28, 16, 'rgba(255,120,140,0.55)', 0);   // blush
  if (face === 'happy') { eyes(false); p.arc(200, 238, 60, 40, 15, 165, 11); }
  if (face === 'smug') { eyes(true); p.arc(212, 240, 46, 26, 10, 150, 11); }
  if (face === 'sleep') { eyes(true, 180); p.ell(200, 262, 18, 22, '#7a2440', 8); }
  if (face === 'sad' || face === 'cry') {
    eyes(false, 178); p.stroke([[105, 128], [168, 146]], 10); p.stroke([[295, 128], [232, 146]], 10);
    p.arc(200, 285, 50, 30, 200, 340, 11);
    if (face === 'cry') for (const x of [130, 270]) p.poly([[x, 210], [x - 22, 300], [x, 330], [x + 22, 300]], '#6ad0ff', 6);
  }
  if (face === 'ugly') {
    p.ell(140, 175, 30, 18, INK, 0); p.ell(268, 170, 16, 24, INK, 0);                                 // uneven eyes
    p.stroke([[100, 132], [175, 152]], 12); p.stroke([[300, 125], [235, 150]], 12);                     // grumpy brows
    p.stroke([[150, 265], [180, 250], [215, 270], [250, 252]], 11);                                     // wobbly mouth
    p.g.save(); p.g.translate(290, 85); p.g.rotate(-0.6);                                              // a plaster
    p.ol = 6; p.poly([[-55, -18], [55, -18], [55, 18], [-55, 18]], '#f6c8a0'); p.poly([[-14, -18], [14, -18], [14, 18], [-14, 18]], '#e8a880');
    p.g.restore();
    p.ell(90, 300, 22, 18, 'rgba(150,110,40,0.6)', 0); p.ell(320, 280, 14, 12, 'rgba(150,110,40,0.6)', 0);   // ugly spots
  }
};
/** the listing on the laptop: a floating neon window with the moon's photo, stars and a price tag with "?" */
const alListingDraw = (ugly: boolean, tag: boolean) => (p: ALPen) => {
  const g = p.g, INK = CT.INK;
  g.fillStyle = '#ff3fa4'; g.beginPath(); g.roundRect(6, 6, 588, 788, 46); g.fill();
  g.fillStyle = '#18123a'; g.beginPath(); g.roundRect(26, 26, 548, 748, 32); g.fill();
  g.fillStyle = '#2b2266'; g.beginPath(); g.roundRect(60, 70, 480, 400, 22); g.fill();                  // photo
  for (let i = 0; i < 14; i++) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(80 + alHash(i) * 440, 90 + alHash(i + 7) * 360, 3 + 3 * alHash(i + 3), 0, 7); g.fill(); }
  p.ol = 10; p.ell(300, 270, 150, 150, ugly ? '#d9c070' : '#ffe98a');
  if (ugly) { p.ell(250, 230, 40, 30, '#a88a40', 0); p.ell(350, 320, 30, 24, '#a88a40', 0); }
  g.save(); g.translate(150, 120); alFaceDraw(ugly ? 'ugly' : 'happy')(new CT.Pen(g)); g.restore();
  for (let i = 0; i < 5; i++) {                                                                          // rating: 1 of 5 stars when ugly
    const x = 130 + i * 85, y = 530, on = ugly ? i < 1 : i < 5, pts: [number, number][] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 15 : 34, a = -Math.PI / 2 + (k * Math.PI) / 5; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    p.ol = 6; p.poly(pts, on ? '#ffd23a' : '#4a3f80');
  }
  g.fillStyle = '#6b5fc0'; for (let i = 0; i < 2; i++) { g.beginPath(); g.roundRect(80, 600 + i * 50, i ? 260 : 420, 26, 13); g.fill(); }   // fake text lines
  if (tag) {                                                                                             // price tag "?"
    g.save(); g.translate(440, 660); g.rotate(-0.25); p.ol = 8;
    p.poly([[-90, -55], [60, -55], [105, 0], [60, 55], [-90, 55]], '#36e07a'); p.ell(65, 0, 12, 12, '#18123a', 5);
    g.font = 'bold 96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('?', -18, 6);
    g.restore();
  }
};
const alCouponDraw = (i: number) => (p: ALPen) => {
  const g = p.g, col = ['#ffd23a', '#4ef08a', '#ff7ab8', '#5ad7ff'][i % 4];
  p.ol = 8; p.poly([[10, 10], [290, 10], [290, 150], [10, 150]], col);
  g.setLineDash([14, 10]); g.lineWidth = 5; g.strokeStyle = CT.INK; g.strokeRect(28, 28, 244, 104); g.setLineDash([]);
  g.font = 'bold 74px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = CT.INK; g.fillText(i % 2 ? '%' : '-50', 150, 82);
};
const alTearDraw = (p: ALPen) => { p.ol = 8; p.poly([[60, 10], [100, 95], [60, 130], [20, 95]], '#6ad0ff'); p.ell(48, 80, 9, 14, '#d8f4ff', 0); };
const alTagDraw = (p: ALPen) => {   // a big "for sale" tag: green with a coin
  const g = p.g; p.ol = 10;
  g.save(); g.translate(200, 150); g.rotate(-0.2);
  p.poly([[-170, -95], [110, -95], [185, 0], [110, 95], [-170, 95]], '#36e07a'); p.ell(115, 0, 20, 20, '#18123a', 6);
  p.ell(-40, 0, 62, 62, '#ffd23a'); g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = CT.INK; g.fillText('$', -40, 6);
  g.restore();
};
const alClockDraw = (p: ALPen) => {   // a neon clock at 2 o'clock
  const g = p.g; g.lineCap = 'round';
  g.lineWidth = 26; g.strokeStyle = '#2ef2ff'; g.shadowColor = '#2ef2ff'; g.shadowBlur = 30; g.beginPath(); g.arc(150, 150, 118, 0, 7); g.stroke();
  g.lineWidth = 16; g.strokeStyle = '#ff4fc0'; g.shadowColor = '#ff4fc0';
  g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + 60 * Math.cos(-Math.PI / 6), 150 + 60 * Math.sin(-Math.PI / 6)); g.stroke();   // hour: 2
  g.beginPath(); g.moveTo(150, 150); g.lineTo(150, 62); g.stroke();                                                               // minutes: 0
};

// ---------------- the world, built once ----------------
const alInit = (w: World) => {
  const st = AL.st = CT.stage(w, { light: 'night', clouds: false });
  const gr = CT.ground(st, { kind: 'grass', size: 300, tile: 8 }); (gr.material as THREE.MeshLambertMaterial).color.setRGB(0.32, 0.42, 0.75);
  const b = CT.batch();
  // grandma's room: a cut-away house, open toward +z
  const wall = CT.mat('al-wall', '#6a3fb0'), wallOut = CT.mat('al-wallout', '#e8c9a8'), wood = CT.mat('al-wood', '#a0623a'), dark = CT.mat('al-dark', '#5a2e3e');
  CT.box(b, CT.mat('al-floor', { map: CT.paint.rep(CT.paint.planksHD(), 2, 2) }), [-3.2, 0, -3.2], [3.2, 0.08, 0.2]);
  CT.box(b, wall, [-3.2, 0, -3.25], [3.2, 3.4, -3.0]);
  CT.box(b, wall, [-3.25, 0, -3.2], [-3.0, 3.4, 0.2]); CT.box(b, wall, [3.0, 0, -3.2], [3.25, 3.4, 0.2]);
  CT.box(b, wallOut, [-3.45, 0, -3.45], [-3.25, 3.5, 0.25]); CT.box(b, wallOut, [3.25, 0, -3.45], [3.45, 3.5, 0.25]); CT.box(b, wallOut, [-3.45, 0, -3.45], [3.45, 3.5, -3.25]);
  CT.box(b, wallOut, [-3.45, 3.4, -3.45], [3.45, 3.55, 0.25]);
  // desk + stool, wardrobe body (open front), coats inside
  CT.box(b, wood, [-2.0, 0.78, -2.2], [-0.4, 0.88, -1.5]);
  for (const x of [-1.95, -0.5]) for (const z of [-2.15, -1.6]) CT.box(b, wood, [x, 0, z], [x + 0.08, 0.78, z + 0.08]);
  CT.box(b, CT.mat('al-laptop', '#c9ccd8'), [-1.5, 0.88, -1.95], [-0.95, 0.91, -1.62]);
  const WX = 1.9, WZ = -2.95, WW = 1.4, WH = 2.3, WD = 0.95;
  CT.box(b, dark, [WX - WW / 2, 0, WZ], [WX + WW / 2, WH, WZ + 0.06]);
  CT.box(b, dark, [WX - WW / 2, 0, WZ], [WX - WW / 2 + 0.06, WH, WZ + WD]); CT.box(b, dark, [WX + WW / 2 - 0.06, 0, WZ], [WX + WW / 2, WH, WZ + WD]);
  CT.box(b, dark, [WX - WW / 2, WH - 0.08, WZ], [WX + WW / 2, WH + 0.12, WZ + WD + 0.05]); CT.box(b, dark, [WX - WW / 2, 0, WZ], [WX + WW / 2, 0.14, WZ + WD]);
  ['#3a8a5a', '#c0503a', '#3a5ab0', '#d9a441'].forEach((c, i) => {
    const x = WX - 0.5 + i * 0.32 + (i > 1 ? 0.22 : 0);
    CT.box(b, CT.mat('al-coat' + i, c), [x - 0.13, 0.75, WZ + 0.07], [x + 0.13, 1.95, WZ + 0.32]);
  });
  // the hill (x -40): a grassy mound and trees; Norway (x +40): snow, a cabin and pines
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), CT.mat('al-hill', { map: CT.paint.rep(CT.paint.grassHD(), 4, 4) }));
  (hill.material as THREE.MeshLambertMaterial).color.setRGB(0.32, 0.42, 0.75); hill.scale.set(9, 1.6, 7); hill.position.set(-40, -0.4, -16); hill.receiveShadow = true; st.add(hill);
  for (let i = 0; i < 6; i++) CT.tree(b, -52 + i * 5, -24 - (i % 2) * 4, { kind: i % 3 === 1 ? 'cone' : 'round', h: 5 + (i % 3), seed: i + 2 });
  const snow = new THREE.Mesh(new THREE.CircleGeometry(22, 40).rotateX(-Math.PI / 2), CT.mat('al-snow', '#eef4ff'));
  snow.position.set(40, 0.03, -14); snow.receiveShadow = true; st.add(snow);
  CT.house(b, 40, -19, { yaw: 0, w: 7, d: 6, h: 7, style: 3 });
  for (let i = 0; i < 7; i++) CT.tree(b, 30 + i * 3.4, -27 + (i % 2) * 3, { kind: 'cone', h: 6 + (i % 3), seed: i + 11 });
  CT.build(b, st);

  // roof of the room
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.9, 0), new THREE.Vector2(3.9, 0), new THREE.Vector2(0, 2.2)]), { depth: 4.1, bevelEnabled: false }), CT.mat('al-roof', '#b5364a'));
  roof.position.set(0, 3.55, -3.7); st.add(roof);
  // window with a starry sky, neon frame; neon moon sign; neon clock; string lights
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ fog: false, map: alCanvas(300, 220, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, '#0a0c30'); gr.addColorStop(1, '#4a2a8a'); g.fillStyle = gr; g.fillRect(0, 0, 300, 220);
    for (let i = 0; i < 30; i++) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(alHash(i) * 300, alHash(i + 40) * 200, 1 + 2 * alHash(i + 80), 0, 7); g.fill(); }
  }) }));
  win.position.set(-1.2, 1.95, -2.99); st.add(alNoInk(win));
  const cyan = alNeonMat('#2ef2ff', 2.4);
  st.add(alTube([[-1.98, 1.37, -2.97], [-0.42, 1.37, -2.97], [-0.42, 2.53, -2.97], [-1.98, 2.53, -2.97]], 0.035, cyan, true));
  AL.neonSign = alNeonMat('#ff3fa4', 2.8);
  const cres: ALV3[] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.35 + 1.3 * i / 16); cres.push([0.55 + 0.42 * Math.cos(a), 2.55 + 0.42 * Math.sin(a), -2.96]); }
  for (let i = 16; i >= 0; i--) { const a = Math.PI * (0.5 + 1.0 * i / 16); cres.push([0.72 + 0.3 * Math.cos(a), 2.55 + 0.32 * Math.sin(a), -2.96]); }
  st.add(alTube(cres, 0.03, AL.neonSign));
  const clock = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: alCanvas(300, 300, (g) => alClockDraw(new CT.Pen(g))), transparent: true, fog: false, color: new THREE.Color(1.6, 1.6, 1.6) }));
  clock.position.set(-2.4, 2.5, -2.98); st.add(alNoInk(clock));
  AL.bulbs = [];
  const bulbCols = ['#ff3fa4', '#2ef2ff', '#ffd23a', '#7dff6a'];
  for (let i = 0; i < 18; i++) {
    const u = i / 17, x = -2.9 + u * 5.8, y = 3.25 - 0.28 * Math.sin(Math.PI * ((u * 3) % 1));
    const m = alNeonMat(bulbCols[i % 4], 2.5); AL.bulbs.push(m);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), m); bulb.position.set(x, y, -2.92); st.add(alNoInk(bulb));
  }
  const sg = alGlowSprite('#2ef2ff', 1.6, [-1.22, 1.15, -1.9], 0.9); AL.screenGlow = sg.m; st.add(sg.s);
  // the laptop screen (facing grandma) with a glowing neon moon sticker on its back
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.03), CT.mat('al-lid', '#c9ccd8')); scr.position.set(-1.22, 1.09, -1.63); scr.rotation.x = 0.18; st.add(scr);
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), alNeonMat('#ffe14a', 1.8)); sticker.position.set(-1.22, 1.09, -1.61); sticker.rotation.x = 0.18; st.add(alNoInk(sticker));

  // wardrobe doors (pivot on their hinges), the moon inside, the light leaking through the gap
  const doorMat = CT.mat('al-door', '#8a3a52'), knob = alNeonMat('#ffd23a', 1.5);
  const mkDoor = (side: -1 | 1) => {
    const grp = new THREE.Group(), d = new THREE.Mesh(new THREE.BoxGeometry(WW / 2 - 0.02, WH - 0.24, 0.05), doorMat);
    d.position.set(-side * (WW / 4 - 0.01), WH / 2 + 0.02, 0); grp.add(d);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), knob); k.position.set(-side * (WW / 2 - 0.12), 1.15, 0.04); grp.add(k);
    grp.position.set(WX + side * WW / 2, 0, WZ + WD); st.add(grp); return grp;
  };
  AL.doorL = mkDoor(-1); AL.doorR = mkDoor(1);
  AL.inMoonMat = new THREE.MeshBasicMaterial({ map: alMoonTex(), fog: false });
  AL.inMoon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 20), AL.inMoonMat); AL.inMoon.position.set(WX, 1.25, WZ + 0.52); st.add(alNoInk(AL.inMoon));
  AL.leakMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe98a').multiplyScalar(3), transparent: true, fog: false });
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(0.035, WH - 0.3), AL.leakMat); leak.position.set(WX, WH / 2, WZ + WD + 0.03); st.add(alNoInk(leak));

  // the street lamp on the hill (neon head that flickers) and the sky: stars, aurora, the big moon
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.2, 10), CT.mat('al-pole', '#2a2a40')); pole.position.set(-38.3, 2.1, -12.5); st.add(pole);
  AL.lampMats = [alNeonMat('#2ef2ff', 2.8), alNeonMat('#ff3fa4', 2.8)];
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), AL.lampMats[0]); lamp.position.set(-38.3, 4.35, -12.5); st.add(alNoInk(lamp));
  st.add(alTube([[-38.75, 4.0, -12.5], [-38.3, 3.75, -12.3], [-37.85, 4.0, -12.5]], 0.05, AL.lampMats[1]));
  const lg = alGlowSprite('#7ad8ff', 4.5, [-38.3, 4.3, -12.4], 0.8); AL.lampGlow = lg.m; st.add(lg.s);

  const starGeo = (seed: number) => {
    const pos: number[] = [];
    for (let i = 0; i < 420; i++) {
      const az = alHash(i * 3 + seed) * Math.PI * 2, el = (6 + 70 * alHash(i * 7 + seed + 1)) * Math.PI / 180, R = 480;
      pos.push(Math.cos(az) * Math.cos(el) * R, Math.sin(el) * R, Math.sin(az) * Math.cos(el) * R);
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  };
  AL.starsA = new THREE.PointsMaterial({ color: new THREE.Color(2.2, 2.2, 2.4), size: 3.2, sizeAttenuation: false, fog: false, transparent: true });
  AL.starsB = new THREE.PointsMaterial({ color: new THREE.Color(2.0, 1.8, 2.6), size: 2.2, sizeAttenuation: false, fog: false, transparent: true });
  st.add(alNoInk(new THREE.Points(starGeo(1), AL.starsA))); st.add(alNoInk(new THREE.Points(starGeo(500), AL.starsB)));
  const aurTex = alCanvas(8, 128, (g) => {
    const gr = g.createLinearGradient(0, 128, 0, 0);
    gr.addColorStop(0, 'rgba(80,255,170,0)'); gr.addColorStop(0.12, 'rgba(80,255,170,0.9)'); gr.addColorStop(0.5, 'rgba(60,220,200,0.35)'); gr.addColorStop(1, 'rgba(200,80,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 128);
  });
  AL.aurora = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(110, 26, 80, 1), new THREE.MeshBasicMaterial({ map: aurTex, color: new THREE.Color(1.8, 1.8, 1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.set(40 + (i - 1) * 18, 26 + i * 5, -110 - i * 12); m.renderOrder = -0.4; return st.add(alNoInk(m));
  });
  AL.moonMat = new THREE.MeshBasicMaterial({ map: alMoonTex(), fog: false });
  AL.moon = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), AL.moonMat); st.add(alNoInk(AL.moon));
  const h = alGlowSprite('#ffe98a', 1, [0, 0, 0], 1.2); AL.halo = h.s; AL.haloMat = h.m; st.add(AL.halo);
  return st;
};

// ---------------- posing the world at time t ----------------
interface ALMoon { at: ALV3; r: number; glow?: number; face?: ALFace; spin?: number }
/** the animated parts that every frame sets: moon (null = gone), wardrobe doors 0..1, leak 0..1, wolf lamp flicker */
const alPose = (t: number, o: { moon?: ALMoon | null; doors?: number; leak?: number; inMoon?: number; inFace?: ALFace }) => {
  const st = AL.st!;
  // twinkling stars, chasing bulbs, pulsing neon, flickering lamp, waving aurora (all from t)
  AL.starsA!.opacity = 0.65 + 0.35 * Math.sin(t * 2.3); AL.starsB!.opacity = 0.65 + 0.35 * Math.sin(t * 1.7 + 2);
  AL.bulbs!.forEach((m, i) => { const on = ((Math.floor(t * 6) + i) % 4) !== 0 ? 2.6 : 0.6; m.color.copy(new THREE.Color(['#ff3fa4', '#2ef2ff', '#ffd23a', '#7dff6a'][i % 4])).multiplyScalar(on); });
  AL.neonSign!.color.set('#ff3fa4').multiplyScalar(2.4 + 0.5 * Math.sin(t * 3));
  const flick = (Math.floor(t * 10) % 13 === 0 || Math.floor(t * 10) % 29 === 5) ? 0.3 : 1;
  AL.lampMats![0].color.set('#2ef2ff').multiplyScalar(2.8 * flick); AL.lampMats![1].color.set('#ff3fa4').multiplyScalar(2.8 * flick); AL.lampGlow!.color.set('#7ad8ff').multiplyScalar(0.8 * flick);
  AL.screenGlow!.color.set('#2ef2ff').multiplyScalar(0.8 + 0.15 * Math.sin(t * 5));
  AL.aurora!.forEach((m, i) => {
    const p = m.geometry.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setZ(k, 9 * Math.sin(x * 0.06 + t * 0.7 + i * 1.7) + 4 * Math.sin(x * 0.15 - t * 1.1 + i)); }
    p.needsUpdate = true;
  });
  // the big moon
  const M = o.moon;
  AL.moon!.visible = AL.halo!.visible = !!M;
  if (M) {
    const g = M.glow ?? 1;
    AL.moon!.position.set(...M.at); AL.moon!.scale.setScalar(M.r); AL.moon!.rotation.y = (M.spin ?? 0) + t * 0.15;
    AL.moonMat!.color.setScalar(0.95 + 0.6 * g);
    AL.halo!.position.set(...M.at); AL.halo!.scale.setScalar(M.r * (4.2 + 1.5 * g)); AL.haloMat!.color.set('#ffe98a').multiplyScalar(0.55 + 0.6 * g);
    if (M.face) {
      const c = st.cam.position, d = new THREE.Vector3(c.x - M.at[0], c.y - M.at[1], c.z - M.at[2]).normalize();
      st.card({ key: 'al-face-' + M.face, cw: 400, ch: 400, draw: alFaceDraw(M.face), at: [M.at[0] + d.x * M.r * 1.02, M.at[1] + d.y * M.r * 1.02, M.at[2] + d.z * M.r * 1.02], w: M.r * 1.5, h: M.r * 1.5 });
    }
  }
  // the wardrobe
  const open = alEase(o.doors ?? 0);
  AL.doorL!.rotation.y = -open * 1.9; AL.doorR!.rotation.y = open * 1.9;
  AL.leakMat!.opacity = (o.leak ?? 0.6) * (1 - open);
  const im = o.inMoon ?? 1; AL.inMoon!.visible = im > 0; AL.inMoonMat!.color.setScalar(1 + 0.8 * im);
  if (o.inFace && open > 0.5) {
    const c = st.cam.position, P = AL.inMoon!.position, d = new THREE.Vector3(c.x - P.x, c.y - P.y, c.z - P.z).normalize();
    st.card({ key: 'al-face-' + o.inFace, cw: 400, ch: 400, draw: alFaceDraw(o.inFace), at: [P.x + d.x * 0.4, P.y + d.y * 0.4, P.z + d.z * 0.4], w: 0.57, h: 0.57 });
  }
};
// characters
const alGranny = (st: ReturnType<typeof CT.stage>, at: ALV3, state: 'type' | 'laugh' | 'proud' | 'open' | 'sad' | 'grin', t: number) => {
  const sit = false;
  const expr = ({ type: 'smile_closed', laugh: 'laugh', proud: 'grin', open: 'shock', sad: 'nervous', grin: 'grin' } as const)[state];
  st.person({ id: 7, who: AL_GRANNY, at, front: { mode: sit ? 'sit' : 'stand', expr, headTilt: state === 'type' ? 4 * Math.sin(t * 9) : state === 'laugh' ? 6 * Math.sin(t * 14) : 0,
    tilt: state === 'laugh' ? -4 : 0, wave: state === 'open' ? 0.9 : undefined, look: state === 'type' || state === 'grin' ? 0.3 : 0 } });
};
const alNorse = (st: ReturnType<typeof CT.stage>, at: ALV3, state: 'happy' | 'pajamas' | 'kick', t: number) =>
  st.person({ id: 11, who: state === 'pajamas' ? AL_NORSE_PJ : AL_NORSE, at, scale: 1.08,
    front: { mode: 'stand', expr: state === 'happy' ? 'grin' : state === 'kick' ? 'stern' : 'dazed', wave: state === 'happy' ? 0.5 + 0.5 * Math.sin(t * 8) : state === 'kick' ? 1 : undefined, headTilt: state === 'pajamas' ? 8 : 0 } });
const alWolf = (st: ReturnType<typeof CT.stage>, id: number, at: ALV3, state: ALWolf, mirror = false) =>
  st.person({ id, who: { key: `al-wolf-${state}-${mirror ? 1 : 0}`, draw: alWolfDraw(state, mirror) }, at, blink: false });

// ---------------- world test shots ----------------
CT.shots([
  { id: 'test-room' }, { id: 'test-wardrobe' }, { id: 'test-hill' }, { id: 'test-norway' }, { id: 'test-moon' }, { id: 'test-props' },
], alInit, (t, u, shot) => {
  const st = AL.st!;
  st.light('night', { view: [0, -1] });
  if (shot.id === 'test-room') {
    st.look([0.3 - u * 0.4, 1.9, 7 - u * 0.5], [-0.5, 1.4, -2], 38, 2);
    alPose(t, { moon: null, doors: 0, leak: 0 });
    alGranny(st, [-1.2, 0, -2.5], u < 0.5 ? 'type' : 'laugh', t);
  } else if (shot.id === 'test-wardrobe') {
    st.look([1.3, 1.5, 2.6], [1.8, 1.25, -2.4], 40, 0);
    alPose(t, { moon: null, doors: u < 0.33 ? 0 : u < 0.66 ? 1 : 0, leak: 1, inFace: u < 0.66 ? 'happy' : 'cry' });
    alGranny(st, [0.4, 0, -1.6], u < 0.33 ? 'proud' : u < 0.66 ? 'open' : 'sad', t);
  } else if (shot.id === 'test-hill') {
    st.look([-39.6, 1.5, -4.2], [-39.6, 1.6, -10.5], 40, 3);
    alPose(t, { moon: null });
    alWolf(st, 21, [-40.4, 0, -10], u < 0.5 ? 'sit' : 'howl');
    alWolf(st, 22, [-38.9, 0, -9.6], 'confused', true);
    alWolf(st, 23, [-41.6, 0, -11.4], u < 0.5 ? 'confused' : 'sit');
  } else if (shot.id === 'test-norway') {
    st.look([40, 1.6, -1.5], [40.3, 2.4, -12], 44, 0);
    alPose(t, { moon: u < 0.5 ? { at: [41.5, 2.0, -11.5], r: 0.9, face: 'happy', glow: 1 } : { at: [41.6, 2.0, -11.5], r: 0.9, face: 'smug', glow: 2.2 } });
    alNorse(st, [39.4, 0, -11], u < 0.5 ? 'happy' : 'pajamas', t);
  } else if (shot.id === 'test-moon') {
    st.look([0, 4, 8], [0, 14, -40], 40, 0);
    alPose(t, { moon: { at: [0, 16, -40], r: 6, face: (['happy', 'ugly', 'smug', 'sleep', 'cry'] as ALFace[])[Math.min(4, Math.floor(u * 5))], glow: 1 } });
  } else {
    st.look([-1.2, 1.6, 1.6], [-1.2, 1.55, -1.6], 40, 0);
    alPose(t, { moon: null });
    st.card({ key: 'al-list-' + (u > 0.5 ? 1 : 0), cw: 600, ch: 800, draw: alListingDraw(u > 0.5, u > 0.5), at: [-1.2, 1.75, -1.4], w: 1.05, h: 1.4 });
    for (let i = 0; i < 4; i++) st.card({ key: 'al-coupon' + i, cw: 300, ch: 160, draw: alCouponDraw(i), at: [-2 + i * 0.55, 0.6 + (i % 2) * 0.3, -1], w: 0.45, h: 0.24, rot: (i - 1.5) * 0.3 });
    st.card({ key: 'al-tag', cw: 400, ch: 300, draw: alTagDraw, at: [0.3, 0.9, -1], w: 0.7, h: 0.52 });
    st.card({ key: 'al-tear', cw: 120, ch: 140, draw: alTearDraw, at: [0.3, 1.5, -1], w: 0.12, h: 0.14 });
  }
});
