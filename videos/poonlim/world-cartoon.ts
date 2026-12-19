// World of "Poon Lim: 133 días en una balsa" (2.5D: stickman cards in a painted 3D world). Every name starts with "pl".
// One big ocean (animated waves, origin = the raft), the 1940s merchant ship (moved per scene: sailing, sinking),
// the Brazilian coast far away (only at the end), a fishing boat, a search plane, gulls, rain and a giant wave.
const PL: any = {};
type PlPen = InstanceType<typeof CT.Pen>;
const plFr = (x: number) => x - Math.floor(x);
const plMix = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const plE = (t: number, t0: number, d = 0.5) => { const u = Math.min(1, Math.max(0, (t - t0) / d)); return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; };
// ---- the sea surface: height at (x, z, t) — the same function poses the raft, the people and the boats
const plWaveH = (x: number, z: number, t: number, storm = 0) => { const a = 0.28 + 0.9 * storm;
  return a * (Math.sin(x * 0.21 + t * 1.3) * 0.6 + Math.sin(z * 0.17 - t * 1.05 + 1.3) * 0.5 + Math.sin((x + z) * 0.45 + t * 2.1) * 0.22) + storm * 0.6 * Math.sin(z * 0.09 - t * 0.8); };
// ---- stickman figure (600 x 1000 design space, soles at y = 975): round head, simple 1940s clothes that wear out
type PlPose = 'stand' | 'walk' | 'swim' | 'cling' | 'sit' | 'fish' | 'wave' | 'cheer' | 'lie' | 'kneel' | 'reach' | 'pull' | 'run';
type PlExpr = 'neutral' | 'smile' | 'fear' | 'tired' | 'determined' | 'joy' | 'shout' | 'idea' | 'sad' | 'focus';
type PlFig = { skin: string; shirt: string; pants: string; hat?: 'none' | 'cap' | 'straw'; hair?: string; wear?: number; pose: PlPose; ph?: number; expr?: PlExpr; look?: number; tilt?: number };
const plHex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const plTone = (a: string, b: string, k: number) => { const A = plHex(a), B = plHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const plDraw = (p: PlPen, light: number, f: PlFig) => {
  const D = Math.PI / 180, wear = f.wear ?? 0, ph = f.ph ?? 0, sk = plTone(f.skin, '#8a4a2a', wear * 0.45), shirt = plTone(f.shirt, '#9a8a6a', wear * 0.7), pants = plTone(f.pants, '#4a4038', wear * 0.4);
  const sw = Math.sin(ph * Math.PI * 2), cw = Math.cos(ph * Math.PI * 2);
  // joint angles (degrees, 0 = straight down, + = toward screen right): [upper, lower] for arms L/R and legs L/R
  const P: Record<PlPose, number[]> = {
    stand: [-10, -6, 10, 6, -4, -3, 4, 3], walk: [-25 * sw, -25 * sw - 20, 25 * sw, 25 * sw - 20, 24 * sw, 24 * sw - 15 * Math.max(0, sw), -24 * sw, -24 * sw + 15 * Math.max(0, -sw)],
    run: [-50 * sw, -50 * sw - 70, 50 * sw, 50 * sw - 70, 38 * sw, 38 * sw - 40, -38 * sw, -38 * sw - 40],
    swim: [-150 + 40 * sw, -170 + 40 * sw, 150 + 40 * cw, 170 + 40 * cw, -10 + 15 * sw, -10, 10 - 15 * sw, 10], cling: [-120, -75, 120, 75, -12, -20, 12, 20],
    sit: [-30, 30, 30, -30, -70, -5, 70, 5], fish: [-45, 40, 30, 95, -70, -5, 70, 5], wave: [-12, -6, 150 + 18 * sw, 175 + 25 * sw, -4, -3, 4, 3], cheer: [-150 - 10 * sw, -170, 150 + 10 * sw, 170, -8, -5, 8, 5],
    lie: [-20, -10, 20, 10, -6, -4, 6, 4], kneel: [-40, 20, 40, -20, -60, 30, 60, -30], reach: [-12, -6, 135 + 8 * sw, 140 + 8 * sw, -4, -3, 4, 3], pull: [-55 + 10 * sw, 20, 55 - 10 * sw, -20, -70, -5, 70, 5] };
  const J = P[f.pose], sitting = f.pose === 'sit' || f.pose === 'fish' || f.pose === 'kneel' || f.pose === 'pull';
  const drop = sitting ? (f.pose === 'kneel' ? 150 : 230) : 0, hipY = 600 + drop, neckY = 330 + drop, cx = 300 + (f.tilt ?? 0) * 0, thighK = sitting && f.pose !== 'kneel' ? 0.35 : 1;
  p.rot = f.pose === 'lie' ? [-88 * D, 300, 700, 0, 160] : f.pose === 'swim' ? [-70 * D, 300, 560, 0, 140] : (f.tilt ? [f.tilt * D, 300, 975] : null);
  const seg = (x: number, y: number, a: number, L: number): [number, number] => [x + L * Math.sin(a * D), y + L * Math.cos(a * D)];
  // legs (trousers, rolled up and torn with wear), bare feet once worn
  const legs = [[-1, J[4], J[5]], [1, J[6], J[7]]];
  for (const [sd, a1, a2] of legs) { const h: [number, number] = [cx + sd * 34, hipY], k = seg(h[0], h[1], a1, 170 * thighK), ft = seg(k[0], k[1], a2, 175);
    p.line([h, k, ft], pants, 46); if (wear > 0.5) p.line([seg(k[0], k[1], a2, 110), ft], sk, 30, false); p.ell(ft[0] + sd * 14, ft[1] + 6, 30, 14, wear > 0.35 ? sk : '#2a2018', 9); }
  // torso: a shirt (white collar), torn hem with wear
  const tor: [number, number][] = [[cx - 70, neckY + 10], [cx + 70, neckY + 10], [cx + 58, hipY + 18], [cx - 58, hipY + 18]];
  p.poly(tor, shirt); p.shadedFill(tor, shirt, plTone(shirt, '#2a2a40', 0.35), light, 150); p.poly(tor, null);
  if (wear > 0.3) { p.poly([[cx - 58, hipY + 18], [cx - 30, hipY - 10], [cx - 8, hipY + 18]], '#00000000', 0); p.stroke([[cx - 40, neckY + 90], [cx - 10, neckY + 140], [cx - 34, neckY + 160]], 6, '#6a5a40'); p.dot(cx + 30, neckY + 160, 14, '#8a7a5a'); p.dot(cx - 20, hipY - 40, 10, '#7a6a4a'); }
  p.poly([[cx - 26, neckY + 8], [cx, neckY + 48], [cx + 26, neckY + 8]], '#f4f0e6', 7);
  // arms (short sleeves) with hands
  for (const [sd, a1, a2] of [[-1, J[0], J[1]], [1, J[2], J[3]]]) { const s: [number, number] = [cx + sd * 66, neckY + 26], e = seg(s[0], s[1], a1, 140), h = seg(e[0], e[1], a2, 128);
    p.line([s, e, h], sk, 34); p.line([s, seg(s[0], s[1], a1, 60)], shirt, 42); p.ell(h[0], h[1], 22, 22, sk, 9); }
  // head: round, ears, hair (and cap / straw hat), stubble with wear
  const hx = cx + (f.look ?? 0) * 6, hy = neckY - 100;
  p.line([[cx, neckY + 8], [cx, neckY - 20]], sk, 30, false);
  p.ell(hx - 96, hy + 10, 16, 24, sk, 9); p.ell(hx + 96, hy + 10, 16, 24, sk, 9);
  const head = Array.from({ length: 40 }, (_, i) => [hx + 98 * Math.cos(i * 0.157), hy + 102 * Math.sin(i * 0.157)] as [number, number]);
  p.poly(head, sk); p.shadedFill(head, sk, plTone(sk, '#5a2a1a', 0.35), light, 102); p.poly(head, null);
  if (wear > 0.4) for (let i = 0; i < 26; i++) { const a = (200 + i * 5.5) * D * 0.5 + 0.35; p.dot(hx + Math.cos(a) * (60 + (i % 3) * 12), hy + 40 + Math.sin(a) * 40 + (i % 2) * 8, 3.5, '#3a2a1a'); }
  const hairC = f.hair ?? '#1a1410';
  if (f.hat === 'straw') { p.ell(hx, hy - 58, 150, 34, '#e0c070'); p.poly([[hx - 78, hy - 60], [hx - 60, hy - 130], [hx + 60, hy - 130], [hx + 78, hy - 60]], '#e0c070'); p.stroke([[hx - 74, hy - 74], [hx + 74, hy - 74]], 12, '#a33a2a'); }
  else { p.poly([[hx - 98, hy - 6], [hx - 90, hy - 62], [hx - 50, hy - 96], [hx, hy - 106], [hx + 52, hy - 96], [hx + 90, hy - 62], [hx + 98, hy - 6], [hx + 70, hy - 40], [hx + 20, hy - 52], [hx - 40, hy - 46], [hx - 76, hy - 30]], wear > 0.6 ? '#2a2018' : hairC, 9);
    if (f.hat === 'cap') { p.poly([[hx - 92, hy - 50], [hx - 70, hy - 104], [hx + 70, hy - 104], [hx + 92, hy - 50]], '#1d2a44', 10); p.poly([[hx - 96, hy - 52], [hx + 96, hy - 52], [hx + 110, hy - 36], [hx - 110, hy - 36]], '#141c30', 9); } }
  // face
  const e = f.expr ?? 'neutral', ex = 34, ey = hy + 6, lk = (f.look ?? 0) * 8;
  const eyes = (r: number, wide = false) => { for (const sd of [-1, 1]) { if (wide) p.ell(hx + sd * ex, ey, 20, 24, '#ffffff', 6); p.dot(hx + sd * ex + lk, ey + 2, r); } };
  const brow = (inner: number) => { for (const sd of [-1, 1]) p.stroke([[hx + sd * (ex + 24), ey - 34], [hx + sd * (ex - 16), ey - 34 + inner]], 9); };
  if (e === 'joy') { p.arc(hx - ex, ey + 6, 16, 12, 200, 340, 8); p.arc(hx + ex, ey + 6, 16, 12, 200, 340, 8); p.poly([[hx - 42, hy + 46], [hx + 42, hy + 46], [hx + 24, hy + 72], [hx - 24, hy + 72]], '#7a2a24', 8); }
  else if (e === 'fear' || e === 'shout') { eyes(7, true); brow(-14); p.ell(hx, hy + 60, e === 'shout' ? 24 : 16, e === 'shout' ? 26 : 20, '#5a1a18', 8); }
  else if (e === 'tired' || e === 'sad') { for (const sd of [-1, 1]) { p.stroke([[hx + sd * ex - 18, ey], [hx + sd * ex + 18, ey]], 8); p.dot(hx + sd * ex + lk, ey + 7, 6); } brow(e === 'sad' ? -12 : 4); p.arc(hx, hy + 70, 22, 10, 200, 340, 7); }
  else if (e === 'determined' || e === 'focus') { eyes(9); brow(14); p.stroke([[hx - 22, hy + 56], [hx + 22, hy + 56]], 8); }
  else if (e === 'idea') { eyes(9, true); brow(-18); p.arc(hx, hy + 48, 26, 16, 20, 160, 8); }
  else if (e === 'smile') { eyes(9); p.arc(hx, hy + 46, 30, 18, 20, 160, 8); }
  else { eyes(9); p.stroke([[hx - 18, hy + 56], [hx + 18, hy + 56]], 7); }
  p.rot = null;
};
const plFigKey = (f: PlFig) => `pl|${f.skin}|${f.shirt}|${f.pants}|${f.hat ?? ''}|${Math.round((f.wear ?? 0) * 10)}|${f.pose}|${Math.round((f.ph ?? 0) * 12) % 12}|${f.expr ?? ''}|${Math.round((f.look ?? 0) * 2)}|${Math.round(f.tilt ?? 0)}`;
const plWho = (f: PlFig) => ({ key: plFigKey(f), draw: (p: PlPen, light: number) => plDraw(p, light, f) });
const PL_POON = { skin: '#e0b088', shirt: '#eeeae0', pants: '#2c3446', hat: 'none' as const, hair: '#141010' };
const PL_SAILORS = [{ skin: '#f0c8a8', shirt: '#4a5a7a', pants: '#2a2a30', hat: 'cap' as const }, { skin: '#c89070', shirt: '#7a6a50', pants: '#2c3446', hat: 'cap' as const }, { skin: '#f0c0a0', shirt: '#e8e4da', pants: '#3a3030', hat: 'none' as const, hair: '#6a4a2a' }];
const PL_FISHERS = [{ skin: '#a8724a', shirt: '#e86a2c', pants: '#3a4a6a', hat: 'straw' as const }, { skin: '#8a5a3a', shirt: '#f0f0e8', pants: '#5a4a3a', hat: 'straw' as const }, { skin: '#c48a5c', shirt: '#2f9e5b', pants: '#2a2a30', hat: 'none' as const }];
const plPerson = (st: any, id: number, base: any, at: Vec3, pose: PlPose, o: Partial<PlFig> = {}, scale = 1) => st.person({ id, who: plWho({ ...base, pose, ...o }), at, scale, view: 'front' });
// ---- flat prop cards (drawn once per key)
const PL_CARDS: Record<string, { cw: number; ch: number; draw: (p: PlPen) => void }> = {
  fish: { cw: 400, ch: 200, draw: (p) => { p.poly([[40, 100], [120, 40], [280, 60], [330, 100], [280, 140], [120, 160]], '#8ab0c8'); p.poly([[320, 100], [390, 50], [380, 100], [390, 150]], '#6a90a8'); p.dot(110, 92, 10); p.stroke([[160, 80], [180, 120]], 5, '#5a7a90'); } },
  gull: { cw: 400, ch: 220, draw: (p) => { p.poly([[200, 120], [20, 60], [120, 110]], '#f4f4f0'); p.poly([[200, 120], [380, 60], [280, 110]], '#f4f4f0'); p.ell(200, 125, 46, 24, '#ffffff'); p.poly([[238, 118], [262, 124], [238, 130]], '#f2c14e', 5); p.dot(222, 116, 5); } },
  tin: { cw: 200, ch: 260, draw: (p) => { p.poly([[30, 40], [170, 40], [170, 240], [30, 240]], '#b8bcc4'); p.ell(100, 40, 70, 18, '#d8dce4'); p.poly([[30, 110], [170, 110], [170, 170], [30, 170]], '#2f6fd0'); p.stroke([[60, 140], [140, 140]], 10, '#ffffff'); } },
  biscuit: { cw: 300, ch: 200, draw: (p) => { p.poly([[20, 60], [280, 60], [280, 180], [20, 180]], '#c98a3a'); p.poly([[20, 60], [280, 60], [250, 30], [50, 30]], '#e0a85a'); for (let i = 0; i < 4; i++) p.ell(60 + i * 60, 120, 22, 22, '#f0c070', 6); } },
  choco: { cw: 300, ch: 160, draw: (p) => { p.poly([[20, 30], [280, 30], [280, 130], [20, 130]], '#5a3020'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.poly([[34 + i * 62, 42 + j * 44], [86 + i * 62, 42 + j * 44], [86 + i * 62, 80 + j * 44], [34 + i * 62, 80 + j * 44]], '#7a4a30', 5); p.poly([[180, 30], [280, 30], [280, 130], [200, 130]], '#c8102e'); } },
  torch: { cw: 400, ch: 160, draw: (p) => { p.poly([[30, 50], [250, 50], [250, 110], [30, 110]], '#3a4a3a'); p.poly([[250, 30], [330, 20], [330, 140], [250, 130]], '#5a6a5a'); p.ell(332, 80, 14, 58, '#f4e08a'); p.poly([[90, 40], [130, 40], [130, 50], [90, 50]], '#c9a04a', 5); } },
  wire: { cw: 400, ch: 160, draw: (p) => { p.stroke([[30, 80], [120, 60], [200, 100], [290, 70], [370, 90]], 12, '#c9ccd2'); } },
  hook: { cw: 200, ch: 300, draw: (p) => { p.stroke([[100, 30], [100, 200], [92, 240], [60, 250], [40, 225], [48, 200]], 14, '#c9ccd2'); p.stroke([[48, 200], [64, 216]], 10, '#c9ccd2'); p.ell(100, 30, 14, 14, null, 8); } },
  tally: { cw: 500, ch: 300, draw: (p) => { p.poly([[10, 10], [490, 10], [490, 290], [10, 290]], '#8a6a44'); for (let g = 0; g < 4; g++) { for (let i = 0; i < 4; i++) p.stroke([[40 + g * 115 + i * 18, 60], [40 + g * 115 + i * 18, 240]], 9, '#3a2614'); p.stroke([[30 + g * 115, 220], [120 + g * 115, 80]], 9, '#3a2614'); } } },
  drop: { cw: 200, ch: 260, draw: (p) => { p.poly([[100, 20], [160, 140], [150, 200], [100, 240], [50, 200], [40, 140]], '#8fd0ff'); p.ell(80, 160, 14, 26, '#e0f4ff', 0); } },
  sun: { cw: 400, ch: 400, draw: (p) => { for (let i = 0; i < 12; i++) { const a = i * 0.5236; p.poly([[200 + Math.cos(a) * 120, 200 + Math.sin(a) * 120], [200 + Math.cos(a + 0.12) * 190, 200 + Math.sin(a + 0.12) * 190], [200 + Math.cos(a + 0.26) * 120, 200 + Math.sin(a + 0.26) * 120]], '#ffd23a', 6); } p.ell(200, 200, 110, 110, '#ffb02a'); } },
};
const plCard = (st: any, k: string, at: Vec3, w: number, rot = 0) => { const C = PL_CARDS[k]; st.card({ key: 'plc-' + k, cw: C.cw, ch: C.ch, draw: C.draw, at, w, h: w * C.ch / C.cw, rot }); };
// ---- 3D pieces (two-tone materials from CT.mat)
const plBox = (w: number, h: number, d: number, m: any, p: Vec3, r: Vec3 = [0, 0, 0]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; return o; };
const plCyl = (rt: number, rb: number, h: number, m: any, p: Vec3, r: Vec3 = [0, 0, 0], n = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, n), m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; return o; };
// the raft: 2.4 m square of planks on two floats, a canvas cover rolled at the back, a rope, two tins and a biscuit box
const plRaft = () => { const g = new THREE.Group(), wood = CT.mat('pl-raftwood', { map: CT.paint.rep(CT.paint.planksHD(), 1, 1) }), dark = CT.mat('pl-raftdark', '#5a4028'), float = CT.mat('pl-float', '#c8a050'), canvas = CT.mat('pl-canvas', '#d8ccaa'), rope = CT.mat('pl-rope', '#b89a6a');
  g.add(plBox(2.4, 0.16, 2.4, wood, [0, 0.32, 0]), plBox(2.5, 0.1, 0.16, dark, [0, 0.42, -1.16]), plBox(2.5, 0.1, 0.16, dark, [0, 0.42, 1.16]), plBox(0.16, 0.1, 2.5, dark, [-1.16, 0.42, 0]), plBox(0.16, 0.1, 2.5, dark, [1.16, 0.42, 0]));
  g.add(plCyl(0.26, 0.26, 2.3, float, [-0.85, 0.1, 0], [Math.PI / 2, 0, 0]), plCyl(0.26, 0.26, 2.3, float, [0.85, 0.1, 0], [Math.PI / 2, 0, 0]));
  PL.cover = plCyl(0.16, 0.16, 2.0, canvas, [0, 0.55, -0.95], [0, 0, Math.PI / 2]); g.add(PL.cover);
  PL.tarp = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3, 4, 4), CT.mat('pl-tarp', { color: '#d8ccaa', side: THREE.DoubleSide })); PL.tarp.position.set(0, 1.0, -0.35); PL.tarp.rotation.set(-1.0, 0, 0); PL.tarp.castShadow = true; g.add(PL.tarp);
  PL.posts = [plBox(0.08, 1.1, 0.08, dark, [-0.95, 0.95, -1.05]), plBox(0.08, 1.1, 0.08, dark, [0.95, 0.95, -1.05])]; PL.posts.forEach((m: any) => g.add(m));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 20), rope).translateX(0.7).translateY(0.43).translateZ(-0.55).rotateX(Math.PI / 2));
  PL.tins = [plCyl(0.1, 0.1, 0.26, CT.mat('pl-tin', '#b8bcc4'), [0.6, 0.53, 0.55]), plCyl(0.1, 0.1, 0.26, CT.mat('pl-tin', '#b8bcc4'), [0.82, 0.53, 0.45])]; PL.tins.forEach((m: any) => g.add(m));
  PL.box = plBox(0.42, 0.22, 0.3, CT.mat('pl-boxc', '#c98a3a'), [-0.6, 0.51, 0.6]); g.add(PL.box);
  PL.catch = plCyl(0.16, 0.16, 0.34, CT.mat('pl-bucket', '#8a6a44'), [-0.2, 0.57, -0.6]); g.add(PL.catch);
  return g; };
// the 1940s merchant ship: dark grey wartime hull (80 m), red boot-top, centre superstructure, a tall funnel, two masts with derricks, hatches, rails, lifeboats.
// Deck at y = 7 in its own frame; bow toward +x.
const plShip = () => { const g = new THREE.Group(), hull = CT.mat('pl-hull', '#4a5058'), red = CT.mat('pl-boot', '#8a2a24'), deckM = CT.mat('pl-deck', { map: CT.paint.rep(CT.paint.planksHD(), 20, 3) }), white = CT.mat('pl-super', '#c8c4b8'), black = CT.mat('pl-black', '#1a1a1e'), funnel = CT.mat('pl-funnel', '#2a2a2e'), rail = CT.mat('pl-rail', '#d8d4c8');
  const prof = new THREE.Shape(); prof.moveTo(-40, 6); prof.lineTo(-40, -1); prof.quadraticCurveTo(-38, -4, -34, -4); prof.lineTo(34, -4); prof.quadraticCurveTo(40, -3, 44, 8); prof.lineTo(-40, 8); prof.lineTo(-40, 6);
  const plan = (x: number) => (x > 26 ? Math.max(0.25, 1 - ((x - 26) / 18) ** 1.6) : x < -34 ? 0.85 : 1);
  const hg = new THREE.ExtrudeGeometry(prof, { depth: 12, bevelEnabled: false, curveSegments: 8 }); hg.translate(0, 0, -6); const pos = hg.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * plan(pos.getX(i))); hg.computeVertexNormals();
  const hm = new THREE.Mesh(hg, hull); hm.castShadow = hm.receiveShadow = true; g.add(hm);
  const bg = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-40, -1); s.lineTo(40, -1); s.lineTo(41, 1); s.lineTo(-40, 1); return s; })(), { depth: 12.06, bevelEnabled: false }); bg.translate(0, 0, -6.03);
  const bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, bp.getZ(i) * plan(bp.getX(i)) * 1.005); g.add(new THREE.Mesh(bg, red));
  const dg = new THREE.PlaneGeometry(84, 12, 42, 1).rotateX(-Math.PI / 2); const dp = dg.attributes.position; for (let i = 0; i < dp.count; i++) { dp.setX(i, dp.getX(i) + 1); dp.setZ(i, dp.getZ(i) * plan(dp.getX(i)) * 0.98); }
  const deck = new THREE.Mesh(dg, deckM); deck.position.y = 8.02; deck.receiveShadow = true; g.add(deck);
  for (const sz of [-1, 1]) for (let x = -39; x < 42; x += 3) { const z = sz * 5.9 * plan(x); g.add(plBox(0.08, 1.0, 0.08, rail, [x, 8.5, z])); }
  for (const sz of [-1, 1]) for (const y of [8.6, 9.0]) { const rg = new THREE.Mesh(new THREE.BoxGeometry(80, 0.06, 0.06), rail); rg.position.set(1, y, sz * 5.9); g.add(rg); }
  g.add(plBox(16, 4, 10, white, [-14, 10, 0]), plBox(12, 2.6, 9, white, [-14, 13.3, 0]), plBox(8, 0.3, 10, black, [-14, 14.75, 0]));
  for (let i = 0; i < 6; i++) for (const sz of [-1, 1]) g.add(plBox(0.9, 0.7, 0.05, black, [-20 + i * 2.4, 10.6, sz * 5.03]));
  g.add(plCyl(1.4, 1.5, 7, funnel, [-14, 18, 0]), plCyl(1.42, 1.42, 1.0, red, [-14, 20.6, 0]));
  for (const x of [8, 24, -30]) { g.add(plBox(5, 1.0, 5, CT.mat('pl-hatch', '#3a4048'), [x, 8.5, 0])); }
  for (const x of [16, -28]) { g.add(plCyl(0.25, 0.3, 16, CT.mat('pl-mast', '#6a6058'), [x, 16, 0])); g.add(plCyl(0.12, 0.12, 9, CT.mat('pl-mast', '#6a6058'), [x + 3.6, 12, 0], [0, 0, -1.1])); }
  for (const sz of [-1, 1]) g.add(plBox(6, 1.0, 1.6, CT.mat('pl-lifeboat', '#e8e0d0'), [-6, 12.6, sz * 4.2]));
  g.traverse((c: any) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return g; };
// a Brazilian fishing boat (jangada-like: a flat wooden hull with a big triangular sail) and the coast
const plBoat = () => { const g = new THREE.Group(), wood = CT.mat('pl-boatwood', '#8a5a34'), sail = CT.mat('pl-sail', { color: '#f4ecd8', side: THREE.DoubleSide });
  g.add(plBox(5.5, 0.5, 1.8, wood, [0, 0.35, 0]), plBox(5.6, 0.12, 1.9, CT.mat('pl-boatrim', '#c8102e'), [0, 0.62, 0]), plCyl(0.08, 0.1, 6, CT.mat('pl-mast2', '#6a4a2a'), [0.6, 3.5, 0]));
  const sg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.6, 6.3, 0), new THREE.Vector3(0.6, 0.9, 0), new THREE.Vector3(-2.6, 1.0, 0)]); sg.computeVertexNormals(); const s = new THREE.Mesh(sg, sail); s.castShadow = true; g.add(s);
  g.traverse((c: any) => { if (c.isMesh) c.castShadow = true; }); return g; };
const plPlane = () => { const g = new THREE.Group(), m = CT.mat('pl-planebody', '#5a6a5a');
  g.add(plCyl(0.6, 0.4, 11, m, [0, 0, 0], [0, 0, Math.PI / 2]), plBox(3.0, 0.15, 22, m, [0.8, 0.2, 0]), plBox(1.6, 2.2, 0.12, m, [-5.2, 1.0, 0]), plBox(1.4, 0.12, 5.5, m, [-5.0, 0.4, 0]));
  for (const z of [-5, 5]) g.add(plCyl(0.45, 0.5, 1.6, m, [1.8, 0.0, z], [0, 0, Math.PI / 2])); return g; };
const PL_COAST: Vec3 = [2000, 0, -170], PL_END: Vec3 = [2000, 0, 0];
const plInit = (w: World) => {
  if (PL.st) return PL.st;
  const st = PL.st = CT.stage(w, { light: 'day' });
  // the sea: a big plane whose vertices follow plWaveH (posed each frame around the camera)
  const sg = new THREE.PlaneGeometry(240, 240, 120, 120).rotateX(-Math.PI / 2); PL.seaGeo = sg; PL.seaBase = Float32Array.from(sg.attributes.position.array);
  PL.seaM = CT.mat('pl-sea', '#2f78a8'); PL.sea = new THREE.Mesh(sg, PL.seaM); PL.sea.receiveShadow = true; st.add(PL.sea);
  PL.far = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), CT.mat('pl-farsea', '#2a6a98')); PL.far.position.y = -0.6; st.add(PL.far);
  PL.raft = plRaft(); st.add(PL.raft);
  PL.ship = plShip(); st.add(PL.ship);
  PL.boat = plBoat(); st.add(PL.boat);
  PL.plane = plPlane(); st.add(PL.plane);
  // the giant wave: a curved wall of water with a white crest
  const wg = new THREE.CylinderGeometry(9, 9, 60, 40, 1, true, -Math.PI * 0.55, Math.PI * 0.75); wg.rotateZ(Math.PI / 2); PL.wave = new THREE.Group();
  PL.wave.add(new THREE.Mesh(wg, CT.mat('pl-wave', { color: '#2a6a98', side: THREE.DoubleSide }))); const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 60, 12), CT.mat('pl-crest', '#e8f4fb')); crest.rotation.z = Math.PI / 2; crest.position.set(0, 7.6, 5.2); PL.wave.add(crest); st.add(PL.wave);
  // the Brazilian coast (far, only at the end): sand, green hills, palms
  const coast = PL.coast = new THREE.Group(); coast.add(plBox(260, 1.2, 30, CT.mat('pl-sand', '#e8d4a0'), [0, 0.0, 0])); for (let i = 0; i < 9; i++) coast.add(new THREE.Mesh(new THREE.SphereGeometry(28 + (i % 3) * 8, 16, 10), CT.mat('pl-hill', '#3f8a4a')).translateX(-120 + i * 30).translateY(-6).translateZ(-22));
  const b = CT.batch(); for (let i = 0; i < 14; i++) CT.tree(b, PL_COAST[0] - 110 + i * 16 + (i % 2) * 4, PL_COAST[2] - 8 + (i % 3) * 3, { kind: 'tall', h: 9 + (i % 3) * 2, seed: i + 3, y: 0.6 }); CT.build(b, st);
  coast.position.set(...PL_COAST); st.add(coast);
  // rain: streaks around the camera (not inked)
  const N = 700, rp = new Float32Array(N * 6); const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  PL.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.55 })); PL.rain.frustumCulled = false; PL.rain.layers.set(CT.NOINK); st.add(PL.rain);
  return st;
};
// ---- per-frame posing
const plSea = (t: number, c: Vec3, storm = 0) => { const a = PL.seaGeo.attributes.position, B = PL.seaBase, ox = Math.round(c[0] / 2) * 2, oz = Math.round(c[2] / 2) * 2;
  for (let i = 0; i < a.count; i++) { const x = B[i * 3] + ox, z = B[i * 3 + 2] + oz; a.setXYZ(i, x, plWaveH(x, z, t, storm), z); } a.needsUpdate = true; PL.seaGeo.computeVertexNormals(); PL.far.position.x = ox; PL.far.position.z = oz;
  (PL.seaM as THREE.MeshLambertMaterial).color.set(storm > 0.5 ? '#1f4a6a' : '#2f78a8'); };
const plRest = () => { for (const o of [PL.ship, PL.boat, PL.plane, PL.wave, PL.rain]) o.visible = false; PL.raft.visible = true; PL.raft.position.set(0, 0, 0); PL.raft.rotation.set(0, 0, 0);
  PL.tins.forEach((m: any) => (m.visible = true)); PL.box.visible = true; PL.tarp.visible = false; PL.posts.forEach((m: any) => (m.visible = false)); };
// the raft riding the waves (returns the deck height at its centre)
const plRaftAt = (t: number, p: Vec3 = [0, 0, 0], storm = 0, yaw = 0) => { const h = plWaveH(p[0], p[2], t, storm), hx = plWaveH(p[0] + 1, p[2], t, storm) - plWaveH(p[0] - 1, p[2], t, storm), hz = plWaveH(p[0], p[2] + 1, t, storm) - plWaveH(p[0], p[2] - 1, t, storm);
  PL.raft.visible = true; PL.raft.position.set(p[0], h - 0.12, p[2]); PL.raft.rotation.set(Math.atan(hz / 2) * 0.8, yaw, -Math.atan(hx / 2) * 0.8); return h - 0.12 + 0.4; };
const plShipAt = (p: Vec3, yaw = 0, roll = 0, pitch = 0) => { PL.ship.visible = true; PL.ship.position.set(...p); PL.ship.rotation.set(roll, yaw, pitch, 'YXZ'); };
const plRainAt = (t: number, c: Vec3, k = 1) => { PL.rain.visible = k > 0.01; const a = PL.rain.geometry.attributes.position; for (let i = 0; i < 700; i++) { const x = c[0] + (plFr(i * 0.754877) - 0.5) * 30, z = c[2] + (plFr(i * 0.569840) - 0.5) * 30, y = c[1] + 14 - plFr(t * 1.4 + i * 0.618) * 18;
    a.setXYZ(i * 2, x, y, z); a.setXYZ(i * 2 + 1, x - 0.15, y - 0.7, z); } a.needsUpdate = true; (PL.rain.material as THREE.LineBasicMaterial).opacity = 0.55 * k; };
const plShots = <S extends { id: string; html?: (w: World, s: Scene) => void }>(shots: S[], frame: (t: number, u: number, shot: S, s: Scene) => void) => {
  const V: Record<string, Visual> = {};
  for (const shot of shots) V[shot.id] = { build(w) { const st = plInit(w); w.present = () => st.render(); if (shot.html) shot.html(w, w.s);
    return (t) => { st.tick(t); frame(t, Math.min(1, Math.max(0, (t - w.s.t0) / (w.s.t1 - w.s.t0))), shot, w.s); }; } };
  defineVisuals(V);
};

// ---- world test shots
const PL_TESTS = [
  { id: 'test-poses', fn(t: number, u: number) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 0]); const y = plRaftAt(t);
    const poses: PlPose[] = ['stand', 'walk', 'sit', 'fish', 'wave', 'cheer']; const k = Math.min(5, Math.floor(u * 6));
    plPerson(st, 1, PL_POON, [0, y, 0.2], poses[k], { ph: t * 1.2, expr: (['neutral', 'smile', 'tired', 'focus', 'shout', 'joy'] as PlExpr[])[k], wear: u });
    st.look([0, 1.8, 6.5], [0, 1.4, 0], 38, 0); } },
  { id: 'test-water', fn(t: number, u: number) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 4]); const h = plWaveH(0, 4, t);
    plPerson(st, 1, PL_POON, [0, h - (u < 0.5 ? 0.75 : 1.1), 4], u < 0.5 ? 'swim' : 'cling', { ph: t, expr: 'fear', wear: 0.1 }); plRaftAt(t, [0, 0, 1.8]); st.look([0.4, 1.4, 9], [0, 0.6, 3.5], 36, 2); } },
  { id: 'test-ship', fn(t: number, u: number) { const st = PL.st; st.light('day', { view: [-1, -0.3] }); plSea(t, [0, 0, 40]); plShipAt([0, -1.2, 0], 0.2); st.look([70, 14, 110], [0, 8, 0], 40, 0); } },
  { id: 'test-deck', fn(t: number, u: number) { const st = PL.st; st.light('day', { view: [1, 0] }); plSea(t, [0, 0, 0]); plShipAt([0, -1.2, 0], 0);
    plPerson(st, 1, PL_POON, [-4 + u * 3, 6.8, 3.2], 'walk', { ph: t * 1.2, expr: 'neutral' }); plPerson(st, 2, PL_SAILORS[0], [2, 6.8, 2.4], 'stand', { expr: 'smile' }); st.look([-9 + u * 3, 8.8, 9.5], [-2 + u * 3, 7.8, 2.8], 40, 0); } },
  { id: 'test-sink', fn(t: number, u: number) { const st = PL.st; st.light('golden', { view: [0, -1] }); plSea(t, [0, 0, 30]); plShipAt([0, -1.2 - 6 * u, -20], 0.3, 0.35 * u, 0.25 * u); st.look([30, 6, 60], [0, 5, -20], 40, 0); } },
  { id: 'test-storm', fn(t: number, u: number) { const st = PL.st; st.light('night', { view: [0, -1] }); plSea(t, [0, 0, 6], 0.6); const y = plRaftAt(t, [0, 0, 0], 0.6); plRainAt(t, [0, 1, 6]);
    plPerson(st, 1, PL_POON, [0, y - 0.1, 0.1], 'cling', { expr: 'fear', wear: 0.5 }); PL.wave.visible = true; PL.wave.position.set(0, -1, 8 - u * 10); st.look([0.5, 3.2, 11], [0, 1.4, 0], 40, 4); } },
  { id: 'test-boat', fn(t: number, u: number) { const st = PL.st, E = PL_END; st.light('golden', { view: [0, -1] }); plSea(t, E); const y = plRaftAt(t, E); PL.boat.visible = true; PL.boat.position.set(E[0] - 3, plWaveH(E[0] - 3, -6, t) - 0.2, -6); PL.boat.rotation.y = 0.3;
    plPerson(st, 2, PL_FISHERS[0], [E[0] - 3.5, plWaveH(E[0] - 3, -6, t) + 0.45, -5.6], 'wave', { ph: t, expr: 'joy' }); plPerson(st, 1, PL_POON, [E[0] + 0.2, y, 0.2], 'cheer', { ph: t, expr: 'joy', wear: 1 });
    st.look([E[0] + 3.5, 2.2, 9], [E[0] - 1, 1.8, -2], 40, 0); } },
  { id: 'test-props', fn(t: number, u: number) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 0]); const y = plRaftAt(t);
    ['tin', 'biscuit', 'choco', 'torch', 'wire', 'hook', 'fish', 'gull', 'tally', 'drop', 'sun'].forEach((k, i) => plCard(st, k, [-1.6 + (i % 4) * 1.05, y + 2.6 - Math.floor(i / 4) * 0.9, 0], 0.8));
    PL.plane.visible = true; PL.plane.position.set(-20 + u * 40, 30, -60); st.look([0, 2.2, 7], [0, 2.0, 0], 40, 0); } },
];
plShots(PL_TESTS as any[], (t, u, shot: any) => { plRest(); shot.fn(t, u); });
