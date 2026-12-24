// @ts-nocheck
// Mundo del robo de Londres: ilustración de cine dibujada en canvas. Todo sale del tiempo t (sin azar ni relojes).
const LDN = (() => {
  const TAU = Math.PI * 2, W = 1080, H = 1920;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const pr = (a, b, t) => cl((t - a) / (b - a));
  const ss = (a, b, t) => { const k = pr(a, b, t); return k * k * (3 - 2 * k); };
  const oq = (a, b, t) => 1 - (1 - pr(a, b, t)) ** 3, iq = (a, b, t) => pr(a, b, t) ** 3;
  const bk = (a, b, t) => { const k = pr(a, b, t) - 1; return k <= -1 ? 0 : 1 + 2.7 * k ** 3 + 1.7 * k ** 2; };
  const rnd = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
  const paths = {}; const pth = (d) => paths[d] ||= new Path2D(d);
  // ---------- trazos básicos
  const R = (c, x, y, w, h, f, r = 0) => { c.fillStyle = f; if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); };
  const P = (c, d, f, st, lw = 4) => { const p = pth(d); if (f) { c.fillStyle = f; c.fill(p); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } };
  const El = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(a), Math.abs(b), rot, 0, TAU); c.fillStyle = f; c.fill(); };
  const Ci = (c, x, y, r, f) => El(c, x, y, r, r, f);
  const Ring = (c, x, y, r, st, lw) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = st; c.lineWidth = lw; c.stroke(); };
  const Ln = (c, pts, st, lw = 4) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = st; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const Po = (c, pts, f) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); };
  const gr = (g, st) => { st.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
  const lin = (c, x0, y0, x1, y1, ...st) => gr(c.createLinearGradient(x0, y0, x1, y1), st.map((v, i) => Array.isArray(v) ? v : [i / (st.length - 1), v]));
  const rad = (c, x, y, r, ...st) => gr(c.createRadialGradient(x, y, 0, x, y, r), st.map((v, i) => Array.isArray(v) ? v : [i / (st.length - 1), v]));
  const Tx = (c, s, x, y, size, f, o = {}) => { c.font = `${o.w || 'bold'} ${size}px ${o.font || '"DejaVu Sans"'}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.st) { c.lineJoin = 'round'; c.lineWidth = o.lw || size * 0.2; c.strokeStyle = o.st; c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); };
  const at = (c, x, y, s, r, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s); fn(c); c.restore(); };
  // ---------- cámara, capas con borde de luz, oscuridad y brillos
  const cam = (c, x, y, z, fn, r = 0) => { c.save(); c.translate(W / 2, H / 2); c.rotate(r); c.scale(z, z); c.translate(-x, -y); fn(c); c.restore(); };
  const pool = {}; const buf = (k, w = W, h = H) => { const b = pool[k] ||= Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.filter = 'none'; b.clearRect(0, 0, w, h); return b; };
  let depth = 0;
  function layer(c, fn, o = {}) {
    const { rim = '#f3c27a', dx = 5, dy = -2, sh = 0.3 } = o, d = depth++;
    const a = buf('a' + d), m = c.getTransform(); a.save(); a.setTransform(m); fn(a); a.restore(); depth--;
    const z = Math.hypot(m.a, m.b);
    const edge = (x, y, col, al) => { const b = buf('b'); b.drawImage(a.canvas, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(a.canvas, x, y); b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, W, H);
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; a.drawImage(b.canvas, 0, 0); a.globalAlpha = 1; };
    const q = cl(z, 0.6, 1.8), sx = dx > 0 ? 1 : -1;
    if (sh) { edge(sx * 13 * q, -5 * q, '#04060f', sh); edge(sx * 30 * q, -9 * q, '#04060f', sh * 0.7); }
    if (rim) edge(-dx * q, -dy * q, rim, 0.95);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= o.alpha ?? 1; c.drawImage(a.canvas, 0, 0); c.restore();
  }
  // oscuridad con huecos de luz (a un cuarto de tamaño: sale suave)
  function dark(c, al, holes, col = '#05060d') {
    const b = buf('dk', 270, 480), m = c.getTransform(); b.fillStyle = col; b.globalAlpha = al; b.fillRect(0, 0, 270, 480); b.globalAlpha = 1;
    b.setTransform(m.a / 4, m.b / 4, m.c / 4, m.d / 4, m.e / 4, m.f / 4); b.globalCompositeOperation = 'destination-out'; b.filter = 'blur(5px)'; holes(b); b.filter = 'none';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(b.canvas, 0, 0, W, H); c.restore();
  }
  const glow = (c, x, y, r, col, al = 1) => { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= al; c.fillStyle = rad(c, x, y, r, col, [0.35, col + '66'], [1, col + '00']); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  const beam = (c, x, y, ang, len, w0, w1, col = '#ffe9a8', al = 0.5) => { const b = buf('bm', 270, 480), m = c.getTransform(); b.setTransform(m.a / 4, m.b / 4, m.c / 4, m.d / 4, m.e / 4, m.f / 4); b.translate(x, y); b.rotate(ang); b.filter = 'blur(3px)';
    Po(b, [[0, -w0], [len, -w1], [len, w1], [0, w0]], lin(b, 0, 0, len, 0, col, [0.6, col + '88'], [1, col + '00'])); b.filter = 'none';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'screen'; c.globalAlpha *= al; c.drawImage(b.canvas, 0, 0, W, H); c.restore(); };
  const cone = (b, x, y, ang, len, w0, w1) => { b.save(); b.translate(x, y); b.rotate(ang); Po(b, [[0, -w0], [len, -w1], [len, w1], [0, w0]], '#000'); El(b, len, 0, w1 * 0.4, w1, '#000'); b.restore(); };
  const tap = (c, x1, y1, r1, x2, y2, r2, f) => { const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2); c.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fillStyle = f; c.fill(); };
  const ik = (a, b, l1, l2, sg) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const mx = l1 + l2 - 1; if (d > mx) { b = [a[0] + dx / d * mx, a[1] + dy / d * mx]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = mx; } const k = cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), an = Math.atan2(dy, dx) + sg * Math.acos(k); return [[a[0] + Math.cos(an) * l1, a[1] + Math.sin(an) * l1], b]; };

  // ---------- personajes de perfil (miran a la derecha; dir -1 los voltea). Origen: los pies.
  const FIT = {
    cop: { top: '#1c2a55', leg: '#12152c', sleeve: '#22325f', skin: '#d99a72', hat: 'helmet', coat: 190, hair: '#3a2118', mus: '#4a2a17', glove: null, shoe: '#07070d' },
    cop2: { top: '#1c2a55', leg: '#12152c', sleeve: '#22325f', skin: '#b97a55', hat: 'helmet', coat: 190, hair: '#1d1512', glove: null, shoe: '#07070d' },
    thief: { top: '#353a4b', leg: '#1b2030', sleeve: '#3d4356', skin: '#d99a72', hat: 'mask', glove: '#14141c', shoe: '#0b0b12' },
    thief2: { top: '#4a3d3a', leg: '#23242f', sleeve: '#55463f', skin: '#c58a63', hat: 'mask', glove: '#14141c', shoe: '#0b0b12' },
    man: { top: '#8c3f33', leg: '#39404f', sleeve: '#9a483a', skin: '#e0a982', hair: '#6b4a30', hat: null, collar: '#e9e2d0', glasses: 1, shoe: '#2a1c14' },
    look: { top: '#45503f', leg: '#23262f', sleeve: '#4e5a47', skin: '#d29a74', hat: 'cap', hair: '#2b1d16', coat: 150, shoe: '#0d0d12', stub: 1 },
    work: { top: '#d9732b', leg: '#2f3d5c', sleeve: '#c8b89a', skin: '#c98f68', hat: 'hard', hair: '#2b1d16', shoe: '#1b130d', stub: 1 },
    boss: { top: '#3d4454', leg: '#333948', sleeve: '#444c5e', skin: '#e3b08b', hair: '#8b8780', hat: null, collar: '#f2efe6', tie: '#9b2f32', mus: '#8b8780', shoe: '#15110f' },
  };
  function headSide(c, F, p) {   // centro de la cabeza en 0,0
    const sk = F.skin, mk = F.hat === 'mask', e = p.eye ?? 1, mad = p.brow || 0;
    if (mk) {
      P(c, 'M-44 100 C-66 50 -68 -10 -58 -40 C-46 -84 -5 -90 24 -82 C46 -76 54 -54 52 -36 L51 -22 L70 6 Q72 16 60 22 L56 46 Q54 70 34 76 L16 82 L20 104 Z', '#20232f');
      P(c, 'M14 -34 L51 -34 L50 -22 L66 2 L44 6 Q24 6 14 -4 Z', sk); P(c, 'M-60 -34 Q0 -48 53 -42 L53 -32 Q0 -36 -61 -22 Z', '#2c3040');
    } else {
      P(c, 'M-34 100 L-32 40 C-62 30 -64 -10 -58 -38 C-48 -78 -5 -86 22 -78 C42 -72 50 -52 48 -34 L45 -22 L68 8 Q70 17 54 19 L57 28 L50 33 L55 41 Q49 47 51 54 Q52 70 34 73 C22 74 14 70 10 66 L14 100 Z', sk);
      P(c, 'M-30 62 Q-4 72 12 66 L14 100 L-34 100 Z', '#00000022');
      if (F.hair) P(c, F.hat ? 'M-60 -30 L-8 -34 L-8 -6 Q-20 8 -22 30 L-36 48 C-62 34 -66 0 -60 -30Z' : 'M-36 46 C-70 30 -72 -20 -62 -46 C-48 -92 4 -98 34 -80 C46 -72 50 -60 46 -52 C30 -66 12 -62 4 -46 C0 -36 -4 -20 -6 -6 Q-20 0 -22 26 Z', F.hair);
      El(c, -8, 8, 10, 16, sk); El(c, -7, 9, 5, 9, '#00000030');
      if (F.stub) P(c, 'M-6 26 Q20 34 50 24 L55 41 Q49 47 51 54 Q52 70 34 73 C20 74 0 60 -6 26Z', '#2a1c1433');
      if (F.mus) P(c, 'M57 18 Q40 12 24 26 Q22 34 30 34 Q46 28 58 30 Z', F.mus);
      if (p.mouth) El(c, 45, 38, 9, 4 + p.mouth * 9, '#4b1b1b'); else if (!F.mus) Ln(c, [[36, 35], [51, 33]], '#7d3f2c', 4);
    }
    El(c, 36, -14, 11, 8 * e + 1, '#fff'); if (e > 0.25) Ci(c, 39 + (p.look || 0) * 4, -14 + (p.lookY || 0) * 4, 5.2, '#17110f'); if (e < 0.95) P(c, 'M23 -23 Q36 -28 49 -22 L48 -14 Q36 -18 24 -14Z', mk ? sk : '#00000033');
    at(c, 36, -30 - (e > 1.1 ? 9 : 0), 1, mad * 0.28, (c) => P(c, 'M-15 -2 Q0 -8 14 -2 L14 4 Q0 -1 -15 4Z', F.hair && !mk ? F.hair : '#2a1b16'));
    if (F.glasses) { Ring(c, 38, -13, 17, '#2a1d17', 4); Ln(c, [[21, -14], [-6, -8]], '#2a1d17', 4); }
    if (F.hat === 'helmet') { P(c, 'M-66 -34 C-66 -110 -34 -152 2 -152 C38 -152 58 -108 58 -36 L78 -18 L-76 -26 Z', '#141d42'); P(c, 'M-66 -52 L58 -52 L60 -34 L-67 -34Z', '#090d22'); Ci(c, 2, -156, 9, '#cfd6e4'); at(c, 34, -84, 1, 0.1, (c) => { let s = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 9 : 21; s.push([Math.cos(a) * r, Math.sin(a) * r]); } Po(c, s, '#dfe5f2'); }); Ln(c, [[-14, -30], [-8, 30], [14, 66]], '#0b0f22', 5); }
    if (F.hat === 'cap') { P(c, 'M-66 -34 C-72 -82 -20 -98 20 -88 C52 -80 62 -58 60 -46 L88 -34 Q90 -28 80 -28 L-64 -28 Z', '#3a3f3a'); P(c, 'M-64 -36 L60 -44 L60 -32 L-64 -28Z', '#2a2e2b'); }
    if (F.hat === 'gorra') { P(c, 'M-66 -28 C-72 -70 -64 -98 -34 -102 L28 -98 C54 -94 62 -74 58 -46 L94 -34 Q96 -26 82 -25 L50 -30 L-64 -22 Z', F.capc || '#59624f'); P(c, 'M-66 -46 L58 -54 L58 -38 L-65 -24Z', '#00000033'); }
    if (F.hat === 'fedora') { P(c, 'M-60 -40 C-66 -92 -44 -116 -8 -106 Q14 -96 34 -108 C60 -106 62 -70 58 -42Z', F.capc || '#5b4630'); R(c, -62, -60, 122, 20, '#00000055'); P(c, 'M-98 -34 Q0 -58 100 -34 Q92 -20 0 -32 Q-92 -20 -98 -34Z', F.capc || '#4a3826'); }
    if (F.hat === 'hard') { P(c, 'M-66 -34 C-66 -104 50 -112 54 -40 L80 -30 L-70 -26Z', '#f0b92e'); P(c, 'M-10 -96 Q8 -98 16 -92 L14 -40 L-6 -38Z', '#d99a1c'); }
    if (p.phones) { Ln(c, [[-8, -6], [-14, -60], [-6, -96]], '#1c1e26', 12); El(c, -8, 6, 21, 29, '#1c1e26'); El(c, -4, 6, 12, 19, '#4a4f60'); }
  }
  const hand = (c, x, y, a, f) => at(c, x, y, 1, a, (c) => { El(c, 12, 0, 20, 16, f); tap(c, 6, -10, 7, 22, -18, 6, f); tap(c, 22, -5, 8, 34, -2, 7, f); tap(c, 20, 6, 8, 31, 8, 7, f); });
  function person(c, fit, p) {
    const F = { ...FIT[fit], ...(p.F || {}) }, s = p.s || 1, L = p.lean || 0, hip = [p.hx || 0, -410 + (p.drop || 0)], ro = (x, y) => [hip[0] + x * Math.cos(L) - y * Math.sin(L), hip[1] + x * Math.sin(L) + y * Math.cos(L)];
    const fF = p.fF || [26, -22], fB = p.fB || [-30, -22], sF = ro(-6, -238), sB = ro(20, -236), hF = p.hF || [30, -372], hB = p.hB || [48, -376], hd = ro(8, -366);
    const G = F.glove || F.skin, opt = { rim: p.rim ?? '#f3c27a', dx: (p.rx ?? 5), sh: p.sh ?? 0.3 };
    const leg = (o, f, col) => { const [k, e] = ik([hip[0] + 2, hip[1] - 8], f, 202, 196, -1); tap(o, hip[0] + 2, hip[1] - 8, 50, k[0], k[1], 35, col); tap(o, k[0], k[1], 35, e[0], e[1] - 6, 22, col); at(o, e[0], e[1], 1, f[2] || 0, (o) => P(o, 'M-24 -16 L20 -16 Q34 0 60 4 Q72 10 68 22 L-26 22 Z', F.shoe)); };
    const arm = (o, S, h, sg, col) => { const [k, e] = h[3] ? [h[3], [h[0], h[1]]] : ik(S, h, 152, 146, sg), a = Math.atan2(e[1] - k[1], e[0] - k[0]); if (h[2] == null || true) hand(o, e[0], e[1], h[2] ?? a, G); tap(o, S[0], S[1], 37, k[0], k[1], 28, col); tap(o, k[0], k[1], 28, e[0], e[1], 19, col); return [e[0], e[1], h[2] ?? a]; };
    c.save(); c.translate(p.x || 0, p.y || 0); c.scale((p.dir || 1) * s, s);
    layer(c, (o) => {
      if (p.hB !== null) { const q = arm(o, sB, hB, p.sB ?? 1, F.sleeve); if (p.propB) at(o, q[0], q[1], 1, q[2], p.propB); }
      if (!p.nolegs) { leg(o, fB, F.leg); leg(o, fF, F.leg); }
      at(o, hip[0], hip[1], 1, L, (o) => {
        if (F.coat) { const w = p.sw || 0; P(o, `M-60 -40 L62 -40 L${86 + w} ${F.coat} L${-80 + w} ${F.coat} Z`, F.top); }
        P(o, 'M-54 14 C-70 -40 -88 -190 -48 -268 Q-30 -292 4 -294 Q36 -290 52 -266 C80 -220 74 -150 64 -92 L62 14 Q0 30 -54 14 Z', F.top);
        if (F.hat === 'helmet') { R(o, -66, -34, 132, 30, '#07091a'); R(o, 40, -38, 28, 38, '#c9cfdd', 3); for (let i = 0; i < 5; i++) Ci(o, 52 - (i > 2 ? -10 : 0), -226 + i * 44 + (i > 2 ? 100 : 0), 6.5, '#dfe5f2'); P(o, 'M-36 -284 L44 -284 L52 -254 L-44 -262Z', '#0d1431'); }
        else if (F.hat === 'mask') { P(o, 'M-44 -292 L36 -294 L46 -256 L-50 -262Z', '#20232f'); Ln(o, [[62, -210], [60, -20]], '#5b6278', 3); R(o, -58, -6, 118, 18, '#15182a', 4); }
        else { R(o, -56, -8, 116, 18, '#1c1611', 4); if (F.collar) { P(o, 'M-30 -298 L30 -298 L62 -240 L40 -236 L0 -280 L-34 -276Z', F.collar); if (F.tie) P(o, 'M40 -272 L56 -262 L66 -150 L54 -130 L44 -150Z', F.tie); else Ln(o, [[50, -236], [66, -110], [62, 0]], '#00000055', 4); } if (fit === 'work') { R(o, -74, -150, 146, 22, '#f5e6a0'); } if (fit === 'look') { P(o, 'M-44 -290 L40 -292 L62 -234 L20 -262 L-50 -250Z', '#333c2f'); R(o, -68, -30, 134, 20, '#2a3127'); } }
      });
      at(o, hd[0], hd[1], 0.87, L * 0.4 + (p.head || 0), (o) => headSide(o, F, p));
      if (p.over) p.over(o);
    }, opt);
    if (p.hF !== null) layer(c, (o) => { if (p.propF && !p.propTop) { const [k, e] = ik(sF, hF, 152, 146, p.sF ?? 1); at(o, e[0], e[1], 1, hF[2] ?? Math.atan2(e[1] - k[1], e[0] - k[0]), p.propF); } const q = arm(o, sF, hF, p.sF ?? 1, F.sleeve); if (p.propF && p.propTop) at(o, q[0], q[1], 1, q[2], p.propF); }, { ...opt, sh: 0.2 });
    c.restore();
  }
  const walk = (ph, st = 80) => { const f = (a) => [Math.cos(a) * st, -22 - Math.max(0, -Math.sin(a)) * 46, Math.sin(a) < 0 ? 0.25 * Math.cos(a) : 0]; return { fF: f(ph), fB: f(ph + Math.PI), hF: [20 - Math.cos(ph) * 70, -390 - Math.abs(Math.cos(ph)) * 18], hB: [40 + Math.cos(ph) * 70, -390 - Math.abs(Math.cos(ph)) * 18], drop: 8 + Math.abs(Math.cos(ph)) * 10, sw: Math.sin(ph) * 8 }; };
  // ---------- ladrón de frente (origen: cadera)
  function front(c, p) {
    const F = { ...FIT[p.fit || 'thief'] }, s = p.s || 1, opt = { rim: p.rim ?? '#f3c27a', dx: p.rx ?? 5, sh: p.sh ?? 0.3 };
    c.save(); c.translate(p.x, p.y); c.scale(s, s);
    layer(c, (o) => {
      if (p.legs) for (const k of [-1, 1]) { tap(o, k * 40, -8, 48, k * 48, 190, 34, F.leg); tap(o, k * 48, 190, 34, k * 50, 372, 23, F.leg); P(o, k < 0 ? 'M-78 372 L-26 372 L-26 406 L-96 406 Q-98 388 -78 372Z' : 'M78 372 L26 372 L26 406 L96 406 Q98 388 78 372Z', F.shoe); }
      P(o, 'M-34 -290 C-60 -276 -114 -268 -126 -226 C-122 -150 -92 -60 -88 20 L88 20 C92 -60 122 -150 126 -226 C114 -268 60 -276 34 -290 Z', lin(o, 0, -290, 0, 20, '#474d62', F.top));
      P(o, 'M-40 -326 L40 -326 L52 -270 Q0 -240 -52 -270Z', '#1b1e29');
      at(o, 0, -366, 1, p.tilt || 0, (o) => {
        P(o, 'M-56 -14 C-58 -98 58 -98 56 -14 C56 26 42 56 22 70 Q0 80 -22 70 C-42 56 -56 26 -56 -14Z', '#20232f');
        P(o, 'M-56 -34 Q0 -50 56 -34 L56 -22 Q0 -38 -56 -22Z', '#2e3344');
        P(o, 'M-43 -20 Q0 -32 43 -20 L41 6 Q22 15 0 5 Q-22 15 -41 6Z', F.skin); const e = p.eye ?? 1;
        for (const k of [-1, 1]) { El(o, k * 21, -6, 11, 7 * e + 0.6, '#fff'); if (e > 0.25) Ci(o, k * 21 + (p.look || 0) * 5, -6 + (p.lookY || 0) * 2, 5.4, '#17110f'); at(o, k * 21, -19 - (e > 1.1 ? 3 : 0), 1, k * -(p.brow ?? 0.14), (o) => R(o, -15, -3, 30, 6, '#2a1b16', 2)); }
      });
    }, opt);
    for (const k of [-1, 1]) { const h = k < 0 ? p.hL : p.hR; if (!h) continue; const S = [k * 100, -226], [q, e] = ik(S, h, 150, 140, k * (p.bend ?? 1)), a = h[2] ?? Math.atan2(e[1] - q[1], e[0] - q[0]);
      layer(c, (o) => { const pp = k < 0 ? p.propL : p.propR; if (pp) at(o, e[0], e[1], 1, a, pp); hand(o, e[0], e[1], a, F.glove || F.skin); tap(o, S[0], S[1], 36, q[0], q[1], 29, F.sleeve); tap(o, q[0], q[1], 29, e[0], e[1], 21, F.sleeve); }, opt); }
    c.restore();
  }
  // mano grande para primeros planos: la punta de los dedos está en 0,0
  const bigHand = (c, x, y, s, r, sk, sl) => at(c, x, y, s, r, (c) => layer(c, (o) => {
    const d = '#00000030'; tap(o, 330, 400, 100, 215, 262, 74, sl); tap(o, 225, 272, 78, 205, 248, 78, '#00000033'); tap(o, 205, 245, 54, 150, 175, 58, sk);
    tap(o, 150, 172, 62, 120, 118, 52, sk); tap(o, 140, 122, 25, 92, 104, 21, sk); tap(o, 92, 104, 21, 60, 96, 17, sk); Ln(o, [[134, 96], [92, 82], [58, 76]], d, 5);
    tap(o, 128, 88, 27, 76, 62, 22, sk); tap(o, 76, 62, 22, 30, 50, 17, sk); Ln(o, [[118, 62], [76, 38], [30, 32]], d, 5);
    tap(o, 120, 70, 29, 62, 10, 23, sk); tap(o, 62, 10, 23, 6, 2, 15, sk); El(o, 8, -4, 11, 7, '#f6d3bb'); tap(o, 118, 150, 31, 56, 92, 25, sk); tap(o, 56, 92, 25, 8, 26, 17, sk); El(o, 14, 28, 8, 11, '#f6d3bb', -0.7);
  }));

  // ---------- piezas de escenario
  function boxes(c, x0, y0, cols, rows, w, h, op = () => 0, seed = 0) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = x0 + i * w, y = y0 + j * h, o = op(i, j), k = rnd(i + seed, j), b = 46 + k * 9;
      if (o < 0.02) { R(c, x + 3, y + 3, w - 6, h - 6, `hsl(38 44% ${b}%)`, 3); R(c, x + 3, y + 3, w - 6, 3, '#f2d79a88'); R(c, x + 3, y + h - 9, w - 6, 6, '#00000030'); R(c, x + w * 0.17, y + h * 0.3, w * 0.28, h * 0.3, '#efdcae', 2); Ci(c, x + w * 0.71, y + h * 0.46, h * 0.09, '#2a1d10'); }
      else { R(c, x + 3, y + 3, w - 6, h - 6, '#0c0a0c', 3); R(c, x + 3, y + 3, w - 6, 9, '#00000088'); if (k > 0.62) P2gold(c, x + w / 2, y + h - 4, w * 0.36); else if (k > 0.4) { at(c, x + w * 0.5, y + h - 14, 1, -0.12, (c) => R(c, -w * 0.28, -8, w * 0.56, 12, '#e6dfc9', 1)); }
        const d = w * 0.24 * Math.min(1, o); Po(c, [[x + 3, y + 3], [x + 3 - d, y + 13], [x + 3 - d, y + h + 5], [x + 3, y + h - 3]], '#dcb56a'); Po(c, [[x + 3, y + 3], [x + 3 - d, y + 13], [x + 3 - d, y + 17], [x + 3, y + 7]], '#f6dba0'); }
    }
  }
  const P2gold = (c, x, y, r) => { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * 0.6, y - r * 0.75, x - r * 0.1, y - r * 0.45); c.quadraticCurveTo(x + r * 0.45, y - r * 0.9, x + r, y); c.fillStyle = lin(c, 0, y - r * 0.7, 0, y, '#ffe08a', '#c98a2c'); c.fill(); };
  function vaultDoor(c, x, y, r, spin = 0) {   // puerta redonda de frente
    Ci(c, x, y + 14, r * 1.17, '#0a0d14'); Ci(c, x, y, r * 1.14, lin(c, x - r, y - r, x + r, y + r, '#8e99aa', '#39424f', '#66707f')); Ci(c, x, y, r * 1.03, '#1a2029');
    Ci(c, x, y, r, lin(c, x - r, y - r, x + r, y + r, '#dfe6ef', '#8c97a8', '#4d5766', '#a7b1bf'));
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; Ci(c, x + Math.cos(a) * r * 1.085, y + Math.sin(a) * r * 1.085, r * 0.024, '#c4ccd8'); }
    Ring(c, x, y, r * 0.86, '#39424f', r * 0.018); Ring(c, x, y, r * 0.84, '#e9eef5', r * 0.008);
    for (let i = 0; i < 12; i++) at(c, x, y, 1, i / 12 * TAU, (c) => { R(c, r * 0.7, -r * 0.035, r * 0.2, r * 0.07, lin(c, 0, -r * 0.035, 0, r * 0.035, '#f7e0a3', '#b07a2a'), r * 0.02); });
    Ci(c, x, y, r * 0.62, lin(c, x, y - r * 0.6, x, y + r * 0.6, '#6d7889', '#b9c3d1')); Ci(c, x, y, r * 0.58, lin(c, x, y - r * 0.6, x, y + r * 0.6, '#c9d2de', '#78838f'));
    at(c, x, y, 1, spin, (c) => { for (let i = 0; i < 5; i++) at(c, 0, 0, 1, i / 5 * TAU, (c) => { R(c, 0, -r * 0.028, r * 0.42, r * 0.056, lin(c, 0, -r * 0.03, 0, r * 0.03, '#ffe7a8', '#a8712a'), r * 0.02); Ci(c, r * 0.48, 0, r * 0.05, '#e9bd63'); }); Ring(c, 0, 0, r * 0.36, '#8a5a20', r * 0.075); Ring(c, 0, -r * 0.008, r * 0.36, '#e2b45a', r * 0.05); Ci(c, 0, 0, r * 0.12, lin(c, 0, -r * 0.12, 0, r * 0.12, '#ffe7a8', '#9c6826')); });
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.globalAlpha = 0.16; at(c, x, y, 1, 0.6, (c) => { R(c, -r * 0.75, -r * 1.2, r * 0.32, r * 2.4, '#fff'); R(c, -r * 0.32, -r * 1.2, r * 0.1, r * 2.4, '#fff'); }); c.restore();
  }
  const floorP = (c, y, h, col1, col2, vx = 540, n = 9) => { R(c, -900, y, 2900, h, lin(c, 0, y, 0, y + h, col1, col2)); c.save(); c.beginPath(); c.rect(-900, y, 2900, h); c.clip(); for (let i = -n * 2; i <= n * 2; i++) Ln(c, [[vx + i * 80, y], [vx + i * 80 * 4.2, y + h]], '#00000055', 4); for (let k = 0; k < 9; k++) { const yy = y + h * (k / 9) ** 1.8; Ln(c, [[-900, yy], [2000, yy]], '#00000050', 4); } c.restore(); };
  const bricks = (c, x, y, w, h, col = [12, 32, 17], bw = 76, bh = 34) => { R(c, x, y, w, h, `hsl(${col[0]} ${col[1]}% ${col[2] * 0.45}%)`); for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) { const bx = x + i * bw + (j % 2) * bw / 2, a = Math.max(x, bx), b = Math.min(x + w, bx + bw - 4); if (b > a) R(c, a, y + j * bh, b - a, Math.min(bh - 4, h - j * bh), `hsl(${col[0]} ${col[1]}% ${col[2] + (rnd(i, j) - 0.5) * 6}%)`); } };
  const soil = (c, x, y, w, h, seed = 1) => { R(c, x, y, w, h, lin(c, 0, y, 0, y + h, '#463224', '#241812')); const n = w * h / 9000; for (let i = 0; i < n; i++) El(c, x + rnd(i, seed) * w, y + rnd(i, seed + 5) * h, 6 + rnd(i, 3) * 18, 4 + rnd(i, 4) * 9, ['#5b4433', '#33241a', '#6b5341', '#1f140e'][i % 4], rnd(i, 9)); };
  const sack = (c, x, y, s) => at(c, x, y, s, 0, (c) => { P(c, 'M-26 -118 L-34 -152 L-8 -132 L6 -158 L18 -132 L34 -150 L26 -118Z', '#bfe0b4'); P(c, 'M-22 -112 C-60 -90 -78 -40 -62 -8 Q0 14 62 -8 C78 -40 60 -90 22 -112Z', '#ab8a5b'); R(c, -28, -120, 56, 16, '#6b5030', 5); Ln(c, [[-34, -70], [-40, -24]], '#7e6340', 5); Ln(c, [[30, -74], [38, -26]], '#7e6340', 5); });
  const rubble = (c, x, y, w, n, seed = 1) => { for (let i = 0; i < n; i++) { const q = 9 + rnd(i, seed) * 20, px = x + (rnd(i, seed + 2) - 0.5) * w; at(c, px, y - rnd(i, seed + 3) * 10, 1, rnd(i, 7) * 6, (c) => { Po(c, [[-q, -q * 0.3], [-q * 0.2, -q * 0.8], [q, -q * 0.4], [q * 0.8, q * 0.6], [-q * 0.6, q * 0.7]], ['#8d857a', '#a39a8d', '#6f685f'][i % 3]); Po(c, [[-q, -q * 0.3], [-q * 0.2, -q * 0.8], [q, -q * 0.4], [0, 0]], '#ffffff22'); }); } };
  const lampH = (c, x, y, len) => { Ln(c, [[x, y - len], [x, y]], '#14161b', 6); P(c, '', null); at(c, x, y, 1, 0, (c) => { P(c, 'M-56 40 Q-48 0 0 0 Q48 0 56 40Z', '#26302b'); El(c, 0, 40, 52, 10, '#fff1bd'); }); };
  const torch = (on = 1) => (c) => { R(c, -6, -9, 58, 18, '#343a46', 5); Po(c, [[50, -9], [72, -17], [72, 17], [50, 9]], '#9aa6ba'); El(c, 73, 0, 6, 17, on ? '#fffbe0' : '#555'); };
  // corte: pasillo de policías | muro | bóveda, y túnel debajo (suelo en y=1500)
  function cutaway(c, t, o = {}) {
    bricks(c, -500, -300, 2100, 960);
    R(c, -500, 560, 990, 940, lin(c, 0, 560, 0, 1500, '#1d4443', '#2f6059')); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) R(c, -490 + i * 112 + (j % 2) * 50, 1090 + j * 60, 107, 55, `hsl(162 24% ${36 + rnd(i, j) * 5}%)`, 3); R(c, -500, 1072, 990, 14, '#d4b069');
    R(c, 70, 730, 130, 180, '#152522'); R(c, 80, 740, 110, 160, '#d9cda6'); for (let i = 0; i < 5; i++) R(c, 94, 762 + i * 25, 82 - (i % 3) * 14, 8, '#8d8162');
    lampH(c, 400, 610, 60);
    R(c, 600, 560, 1000, 940, '#2a211c'); boxes(c, 616, 640, 9, 13, 78, 62, o.open || ((i, j) => rnd(i, j + 40) > 0.68 ? 1 : 0));
    R(c, 490, 530, 104, 970, '#8d857b'); for (let i = 0; i < 22; i++) Ci(c, 498 + rnd(i, 2) * 88, 540 + rnd(i, 3) * 200, 3 + rnd(i, 4) * 4, '#6b645c');
    R(c, 474, 738, 130, 760, '#1c232d', 10); R(c, 480, 744, 118, 748, lin(c, 480, 0, 600, 0, '#aeb9c8', '#66717f', '#454f5c'), 8); for (let i = 0; i < 6; i++) { R(c, 506, 800 + i * 108, 84, 38, '#2a333f', 7); R(c, 510, 804 + i * 108, 76, 30, '#dbe2ec', 5); }
    R(c, 446, 1062, 36, 22, '#c8923c'); c.beginPath(); c.ellipse(440, 1073, 17, 80, 0, 0, TAU); c.strokeStyle = '#e2b45a'; c.lineWidth = 14; c.stroke();
    R(c, -500, 1500, 2100, 78, lin(c, 0, 1500, 0, 1578, '#a19a90', '#6e6860')); R(c, -500, 1500, 2100, 6, '#d8d0c2'); soil(c, -500, 1578, 2100, 700);
    P(c, 'M-500 1740 L720 1732 Q800 1720 818 1500 L1000 1500 Q1010 1880 760 1880 L-500 1892 Z', '#120c09'); P(c, 'M-500 1892 L760 1880 Q1010 1880 1000 1580', null, '#8a6236', 9);
    for (let i = 0; i < 6; i++) { const x = -330 + i * 190; R(c, x, 1744, 20, 142, '#8a6236'); R(c, x - 26, 1736, 72, 16, '#a4763f'); }
    glow(c, 330, 1810, 260, '#c98a2c', 0.5 + Math.sin(t * 9) * 0.03); Ci(c, 330, 1800, 11, '#fff2b8');
    rubble(c, 812, 1506, 90, 9, 3); rubble(c, 1012, 1506, 90, 8, 5);
    glow(c, 400, 660, 420, '#ffe6a0', 0.3);
  }
  // Londres de noche
  function sky(c, t, day = 0) { R(c, -1200, -800, 3600, 3400, day ? lin(c, 0, -200, 0, 1500, '#5d8fb5', '#a9c6d2', '#f2d9a8') : lin(c, 0, -100, 0, 1500, '#060a1c', '#14224a', '#3a3f6b', '#8a5a5a')); if (!day) for (let i = 0; i < 90; i++) Ci(c, -600 + rnd(i, 1) * 2300, -200 + rnd(i, 2) * 1000, 1.2 + rnd(i, 3) * 1.8, `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`); }
  const moon = (c, x, y, r) => { glow(c, x, y, r * 4, '#cfd9ff', 0.55); Ci(c, x, y, r, '#f4eed6'); Ci(c, x - r * 0.3, y - r * 0.2, r * 0.18, '#dcd3b4'); Ci(c, x + r * 0.25, y + r * 0.3, r * 0.24, '#dcd3b4'); Ci(c, x + r * 0.35, y - r * 0.35, r * 0.1, '#dcd3b4'); };
  const cloud = (c, x, y, s, col) => { for (const [a, b, r] of [[-120, 0, 50], [-50, -24, 70], [40, -10, 62], [120, 6, 44]]) El(c, x + a * s, y + b * s, r * s * 1.5, r * s * 0.6, col); };
  function roofs(c, y, col, seed, n = 14, w = 190, lit = '#f3c56b') { for (let i = -5; i < n; i++) { const x = i * w * 0.96, h = 120 + rnd(i + 9, seed) * 170; Po(c, [[x, y + 900], [x, y - h], [x + w * 0.5, y - h - 74], [x + w, y - h], [x + w, y + 900]], col); R(c, x + w * 0.68, y - h - 100, 34, 100, col); for (let k = 0; k < 3; k++) R(c, x + w * 0.68 + k * 12, y - h - 116, 8, 18, col); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) if (rnd(i * 7 + a, b + seed * 3) > 0.62) R(c, x + 30 + a * 50, y - h + 30 + b * 78, 24, 38, lit, 2); } }
  function tower(c, x, y, s, t) { at(c, x, y, s, 0, (c) => { const k = '#1b2140'; R(c, -46, -640, 92, 640, k); R(c, -56, -770, 112, 140, '#232a50'); Po(c, [[-60, -770], [0, -960], [60, -770]], k); Ln(c, [[0, -960], [0, -1010]], k, 7); for (let i = 0; i < 3; i++) R(c, -30 + i * 24, -610, 10, 590, '#12162d'); glow(c, 0, -700, 150, '#ffe1a0', 0.7); Ci(c, 0, -700, 44, '#ffeec4'); Ring(c, 0, -700, 44, '#8a6236', 6); Ln(c, [[0, -700], [0, -732]], '#2a1d10', 5); Ln(c, [[0, -700], [20, -690]], '#2a1d10', 6); }); }
  // casas y tiendas de frente (suelo en y)
  function house(c, x, y, w, h, hue, o = {}) {
    bricks(c, x, y - h, w, h, hue, 58, 26); R(c, x - 10, y - h - 22, w + 20, 30, '#8f8371'); R(c, x - 10, y - h + 6, w + 20, 6, '#00000055');
    const n = Math.round(w / 120), top = y - h + 60, base = o.shop ? 330 : 40;
    for (let j = 0; top + j * 190 + 130 < y - base; j++) for (let i = 0; i < n; i++) { const wx = x + (i + 0.5) * w / n - 36, wy = top + j * 190, on = rnd(i + x, j) > (o.lit ?? 0.55); R(c, wx - 8, wy - 14, 88, 14, '#cfc4ae'); R(c, wx, wy, 72, 122, on ? lin(c, 0, wy, 0, wy + 122, '#ffdf94', '#e09a45') : (o.day ? '#7fa3b8' : '#1a2338')); R(c, wx + 33, wy, 6, 122, '#e5dcc8'); R(c, wx, wy + 58, 72, 6, '#e5dcc8'); R(c, wx - 8, wy + 122, 88, 10, '#cfc4ae'); }
    if (o.shop) { const sy = y - 300; R(c, x + 12, sy, w - 24, 300, o.shop.col); R(c, x + 12, sy, w - 24, 74, o.shop.dark); Tx(c, o.shop.name, x + w / 2, sy + 39, Math.min(50, (w - 50) / o.shop.name.length * 1.35), '#ffe9b8'); const ww = w - 170; R(c, x + 30, sy + 96, ww, 158, lin(c, 0, sy + 96, 0, sy + 254, '#ffe9b0', '#d99a4e'), 4); if (o.shop.win) at(c, x + 30 + ww / 2, sy + 254, 1, 0, o.shop.win); R(c, x + w - 124, sy + 92, 92, 208, o.shop.dark); R(c, x + w - 112, sy + 104, 68, 110, '#ffdf9a'); Ci(c, x + w - 46, sy + 232, 6, '#e9bd63'); }
  }
  function bank(c, x, y, s = 1, o = {}) { at(c, x, y, s, 0, (c) => {
    R(c, -260, -760, 520, 760, lin(c, -260, 0, 260, 0, '#b3a88f', '#8d8370')); Po(c, [[-300, -760], [0, -890], [300, -760]], '#a69b83'); Po(c, [[-220, -772], [0, -862], [220, -772]], '#7d745f'); R(c, -300, -764, 600, 28, '#cabfa5'); R(c, -280, -640, 560, 26, '#cabfa5');
    Tx(c, 'BANCO', 0, -688, 66, '#3a2e1a'); for (const k of [-1, 1]) R(c, k * 150 - 44, -540, 88, 230, o.day ? '#89a7b5' : '#1c2740', 4);
    R(c, -92, -400, 184, 400, '#2b2119'); if (o.open) { R(c, -84, -392, 168, 392, '#ffe0a0'); R(c, -84, -392, 84 * (1 - o.open) + 10, 392, '#5a3a22'); R(c, 84 - 84 * (1 - o.open) - 10, -392, 84 * (1 - o.open) + 10, 392, '#5a3a22'); } else for (const k of [0, 1]) { R(c, -82 + k * 84, -390, 80, 390, '#5a3a22', 3); R(c, -70 + k * 84, -374, 56, 150, '#47301c'); R(c, -70 + k * 84, -200, 56, 170, '#47301c'); Ci(c, -8 + k * 16, -206, 6, '#e9bd63'); }
    for (const k of [-230, -118, 118, 230]) { R(c, k - 27, -600, 54, 600, lin(c, k - 27, 0, k + 27, 0, '#e2d8c0', '#a0957d')); R(c, k - 36, -616, 72, 22, '#e2d8c0'); R(c, k - 36, -22, 72, 22, '#cabfa5'); for (let i = 0; i < 3; i++) R(c, k - 16 + i * 14, -590, 4, 560, '#00000022'); }
    R(c, -310, -14, 620, 16, '#cabfa5'); }); }
  const street = (c, y, day = 0) => { R(c, -1500, y, 4500, 60, day ? '#a39b8c' : '#4c4a55'); R(c, -1500, y, 4500, 7, '#ffffff33'); R(c, -1500, y + 60, 4500, 1200, day ? lin(c, 0, y, 0, y + 600, '#6d6a68', '#3d3b3d') : lin(c, 0, y + 60, 0, y + 600, '#2b2c3a', '#10111a')); for (let i = -8; i < 16; i++) R(c, i * 190, y + 200, 96, 10, '#d9d2b655'); };
  const post = (c, x, y, t) => { R(c, x - 6, y - 420, 12, 420, '#11131c'); R(c, x - 16, y - 26, 32, 26, '#11131c'); Po(c, [[x - 24, y - 490], [x + 24, y - 490], [x + 15, y - 420], [x - 15, y - 420]], '#ffe7a6'); Po(c, [[x - 30, y - 488], [x, y - 520], [x + 30, y - 488]], '#11131c'); glow(c, x, y - 455, 230, '#ffcf73', 0.65 + Math.sin(t * 7 + x) * 0.03); };
  const wheel = (c, x, y, r, a) => { Ci(c, x, y, r, '#0c0c11'); Ci(c, x, y, r * 0.6, '#aab3c2'); at(c, x, y, 1, a, (c) => { for (let i = 0; i < 4; i++) at(c, 0, 0, 1, i * TAU / 4, (c) => R(c, r * 0.15, -r * 0.07, r * 0.38, r * 0.14, '#5b6473')); }); Ci(c, x, y, r * 0.15, '#3b4250'); };
  function police(c, x, y, s, t, dir = 1) { at(c, x, y, [s * dir, s], 0, (c) => { const a = t * 9; El(c, 0, 4, 290, 16, '#00000066');
    layer(c, (c) => { P(c, 'M-262 -40 Q-272 -104 -232 -116 L-150 -126 Q-112 -206 -74 -210 L66 -210 Q98 -206 142 -128 L236 -112 Q272 -100 268 -40 Z', '#e7ebf2'); P(c, 'M-264 -84 L268 -84 L268 -40 L-262 -40Z', '#2c5ea8'); P(c, 'M-132 -126 Q-104 -190 -70 -194 L-12 -194 L-12 -126Z', '#25324a'); P(c, 'M2 -194 L60 -194 Q84 -190 118 -126 L2 -126Z', '#25324a'); Tx(c, 'POLICÍA', -4, -104, 30, '#14213d'); R(c, 250, -104, 18, 26, '#fff3c0', 6); R(c, -268, -104, 14, 24, '#d5402f', 4); R(c, -276, -50, 552, 14, '#7b8494', 6); }, { sh: 0.16 });
    wheel(c, -160, -34, 42, a); wheel(c, 164, -34, 42, a); R(c, -20, -236, 40, 28, '#3f7dff', 8); const f = 0.5 + 0.5 * Math.sin(t * 13); glow(c, 0, -226, 330, '#3f7dff', 0.25 + f * 0.75); beam(c, 262, -92, 0.05, 520, 12, 90, '#fff0b8', 0.55); }); }
  function bus(c, x, y, s, t) { at(c, x, y, s, 0, (c) => { layer(c, (c) => { R(c, -420, -420, 840, 390, '#c8252c', 34); R(c, -420, -240, 840, 26, '#f0e2c4'); for (let i = 0; i < 7; i++) R(c, -392 + i * 113, -384, 98, 104, i % 3 ? '#ffe4a0' : '#9cc3d4', 10); for (let i = 0; i < 6; i++) R(c, -292 + i * 113, -196, 98, 88, i % 2 ? '#ffe4a0' : '#9cc3d4', 10); R(c, -400, -196, 84, 160, '#5d1216', 6); R(c, 402, -80, 18, 30, '#fff3c0', 6); }, { sh: 0.15 }); wheel(c, -250, -34, 50, t * 8); wheel(c, 250, -34, 50, t * 8); }); }
  function reel(c, x, y, r, a, full = 0.8) { Ci(c, x, y, r, '#c9cfda'); Ci(c, x, y, r * mix(0.45, 0.93, full), '#3b2417'); Ring(c, x, y, r * mix(0.45, 0.93, full) * 0.86, '#54341f', 2); at(c, x, y, 1, a, (c) => { for (let i = 0; i < 3; i++) at(c, 0, 0, 1, i * TAU / 3, (c) => { Po(c, [[0, -r * 0.13], [r * 0.95, -r * 0.24], [r * 0.95, r * 0.24], [0, r * 0.13]], '#e6eaf1'); Po(c, [[r * 0.4, 0], [r * 0.86, -r * 0.13], [r * 0.86, r * 0.13]], '#9aa3b3'); }); Ci(c, 0, 0, r * 0.26, '#e6eaf1'); for (let i = 0; i < 3; i++) at(c, 0, 0, 1, i * TAU / 3, (c) => R(c, r * 0.06, -r * 0.03, r * 0.13, r * 0.06, '#2a2f3a')); }); Ring(c, x, y, r, '#8790a1', 5); }
  function recorder(c, x, y, s, t, o = {}) { at(c, x, y, s, 0, (c) => { El(c, 0, 330, 470, 34, '#00000088'); R(c, -440, -330, 880, 650, '#5b3a22', 26); R(c, -412, -304, 824, 598, lin(c, 0, -300, 0, 290, '#4b515f', '#23262f'), 14); const a = t * 2.6 * (o.on ?? 1); reel(c, -200, -110, 170, a, 0.75); reel(c, 200, -110, 170, a * 1.15, 0.5); Ln(c, [[-330, 10], [-90, 96], [90, 96], [330, 10]], '#54341f', 6); R(c, -100, 70, 200, 60, '#151820', 10); R(c, -60, 84, 120, 32, '#8e98a9', 6);
    for (let k = 0; k < 2; k++) at(c, -260 + k * 520, 190, 1, 0, (c) => { R(c, -100, -56, 200, 112, '#fbeec4', 10); for (let i = 0; i < 9; i++) at(c, 0, 50, 1, -0.9 + i * 0.225, (c) => R(c, -2, -92, 4, 14, i > 6 ? '#d03a2f' : '#3a2e1a')); at(c, 0, 50, 1, (o.on ?? 1) * (Math.sin(t * 11 + k) * 0.3 + Math.sin(t * 17.3 + k * 2) * 0.22) - 0.05, (c) => Ln(c, [[0, 0], [0, -88]], '#c02a22', 5)); });
    for (let i = 0; i < 4; i++) R(c, -118 + i * 62, 170, 50, 46, i === 3 ? '#d03a2f' : '#c9cfda', 7); if (o.on ?? 1) { Ci(c, 0, 250, 11, '#ff4a3a'); glow(c, 0, 250, 90, '#ff4a3a', 0.5 + 0.4 * Math.sin(t * 6)); } }); }
  const wave = (c, x, y, w, h, t, col, n = 34, al = 1) => { c.save(); c.globalAlpha *= al; for (let i = 0; i < n; i++) { const k = i / (n - 1), e = Math.sin(k * Math.PI), v = Math.abs(Math.sin(t * 9 + i * 0.9) * 0.6 + Math.sin(t * 14.3 + i * 1.7) * 0.4) * e, q = 8 + v * h; R(c, x + k * w - w / n * 0.3, y - q / 2, w / n * 0.6, q, col, w / n * 0.3); } c.restore(); };
  function clock(c, x, y, r, h, m, o = {}) { Ci(c, x, y + 10, r * 1.12, '#00000066'); Ci(c, x, y, r * 1.1, o.rim || '#6b4a2a'); Ci(c, x, y, r, '#f7efd9'); for (let i = 0; i < 60; i++) at(c, x, y, 1, i / 60 * TAU, (c) => R(c, -r * (i % 5 ? 0.006 : 0.014), -r * 0.96, r * (i % 5 ? 0.012 : 0.028), r * (i % 5 ? 0.05 : 0.09), '#2a1d14')); for (let i = 1; i < 13; i++) Tx(c, String(i), x + Math.sin(i / 12 * TAU) * r * 0.75, y - Math.cos(i / 12 * TAU) * r * 0.75, r * 0.17, '#2a1d14'); at(c, x, y, 1, (h + m / 60) / 12 * TAU, (c) => R(c, -r * 0.035, -r * 0.5, r * 0.07, r * 0.58, '#1d1410', r * 0.03)); at(c, x, y, 1, m / 60 * TAU, (c) => R(c, -r * 0.024, -r * 0.78, r * 0.048, r * 0.88, '#1d1410', r * 0.02)); if (o.sec != null) at(c, x, y, 1, o.sec / 60 * TAU, (c) => R(c, -r * 0.01, -r * 0.82, r * 0.02, r, '#c02a22')); Ci(c, x, y, r * 0.06, '#c02a22'); }
  function radio(c, x, y, s, t, o = {}) { at(c, x, y, s, 0, (c) => { El(c, 0, 4, 190, 12, '#00000077'); R(c, -180, -190, 360, 190, '#59616b', 12); R(c, -170, -180, 340, 170, lin(c, 0, -180, 0, 0, '#434a54', '#23272e'), 8); El(c, -100, -100, 58, 58, '#ffdf8e'); c.save(); c.beginPath(); c.arc(-100, -100, 58, 0, TAU); c.clip(); for (let i = 0; i < 13; i++) at(c, -100, -60, 1, -1.2 + i * 0.2, (c) => R(c, -1.5, -88, 3, i % 3 ? 12 : 22, '#3a2612')); at(c, -100, -60, 1, o.dial || 0, (c) => R(c, -2.5, -86, 5, 90, '#c02a22')); c.restore(); Ring(c, -100, -100, 58, '#aab3c2', 6); at(c, 20, -96, 1, (o.dial || 0) * 2, (c) => { Ci(c, 0, 0, 36, '#15181e'); Ci(c, 0, 0, 27, '#2f353f'); R(c, -3, -30, 6, 18, '#f3e2b4'); }); for (let i = 0; i < 3; i++) Ci(c, 88 + i * 34, -58, 12, '#15181e'); for (let i = 0; i < 5; i++) R(c, 74, -146 + i * 13, 88, 6, '#11141a', 3); Ci(c, 118, -30, 7, '#59e06f'); glow(c, -100, -100, 170, '#ffc860', 0.6); }); }
  const handset = (c) => { tap(c, 0, -778, 15, 50, -722, 14, '#0c0d12'); Ci(c, 0, -778, 23, '#16181f'); Ci(c, 52, -720, 20, '#16181f'); };
  const phoneSet = (c) => { P(c, 'M-34 -58 Q-52 -52 -50 -30 L-30 -26 Q-20 -30 -22 -40 L22 -40 Q20 -30 30 -26 L50 -30 Q52 -52 34 -58 Q0 -72 -34 -58Z', '#1b1c22'); };
  // documento con firma (origen: centro). sig 0..1 = cuánto se ha escrito; cover 0..1 = papel que la tapa
  function contract(c, t, o = {}) { c.save(); c.shadowColor = '#000a'; c.shadowBlur = 40; c.shadowOffsetY = 18; R(c, -380, -520, 760, 1040, '#f3ead2', 6); c.restore(); R(c, -380, -520, 760, 1040, lin(c, -380, -520, 380, 520, '#fff6df00', '#b8935a44')); Tx(c, 'CONTRATO DE ALQUILER', 0, -440, 46, '#33261a', { font: '"DejaVu Serif"' }); R(c, -300, -398, 600, 5, '#33261a'); Tx(c, 'Tienda de bolsos', 0, -352, 34, '#6b5a43', { font: '"DejaVu Serif"' });
    for (let i = 0; i < 12; i++) R(c, -310, -290 + i * 38, i % 4 === 3 ? 380 : 620 - rnd(i, 3) * 40, 11, '#b8a98c', 4);
    Tx(c, 'Firma:', -240, 226, 36, '#33261a', { font: '"DejaVu Serif"' }); R(c, -310, 372, 620, 4, '#33261a');
    if (o.sig) { c.save(); c.beginPath(); c.rect(-345, 230, 700 * o.sig, 180); c.clip(); Tx(c, 'Benjamin Wolfe', 0, 326, 68, '#1c3480', { w: 'italic bold', font: 'Z003, "URW Chancery L", "DejaVu Serif"' }); P(c, 'M-250 392 Q0 366 262 386 Q200 402 120 398', null, '#1c3480', 5); c.restore(); }
    if (o.cover) at(c, 0, 320, 1, 0.02, (c) => { c.save(); c.globalAlpha = Math.min(1, o.cover); R(c, -345, -72, 690, 150, '#1a1c25', 8); Tx(c, '¿ ? ? ?', 0, 0, 66, '#ffd23a'); c.restore(); }); }
  const desk = (c, col = ['#5a3823', '#2f1c12']) => { R(c, -700, -500, 2500, 3000, lin(c, 0, 0, 0, 1920, col[0], col[1])); for (let i = 0; i < 26; i++) Ln(c, [[-700, i * 100 - 300], [300, i * 100 - 288 + rnd(i) * 24], [1700, i * 100 - 300 + rnd(i, 2) * 30]], '#00000026', 5 + rnd(i, 4) * 6); };
  const pen = (c) => { Po(c, [[0, 0], [14, -34], [26, -28]], '#e9bd63'); at(c, 20, -31, 1, 0.52, (c) => { R(c, -11, -60, 22, 62, '#20242f', 4); R(c, -13, -72, 26, 14, '#e9bd63', 3); R(c, -14, -300, 28, 232, lin(c, -14, 0, 14, 0, '#3a4256', '#12141c'), 12); }); };
  const bubble = (c, x, y, w, h, tx, ty, f = '#fff') => { R(c, x, y, w, h, f, 34); Po(c, [[x + w * 0.35, y + h - 6], [tx, ty], [x + w * 0.55, y + h - 6]], f); };
  // etiquetas: amarillo con borde oscuro
  const tag = (c, s, x, y, size, k = 1, o = {}) => { if (k <= 0) return; at(c, x, y, k, o.r || 0, (c) => { c.font = `bold ${size}px "DejaVu Sans"`; const w = c.measureText(s).width + size * 0.9; R(c, -w / 2 + 5, -size * 0.75 + 7, w, size * 1.5, '#00000077', size * 0.25); R(c, -w / 2, -size * 0.75, w, size * 1.5, o.bg || '#ffd23a', size * 0.25); Tx(c, s, 0, 2, size, o.fg || '#17130a'); }); };
  const finish = (c, t, top = 0.88) => { R(c, 0, 0, W, 640, lin(c, 0, 0, 0, 640, `rgba(3,4,9,${top})`, [0.55, `rgba(3,4,9,${top * 0.72})`], [1, 'rgba(3,4,9,0)'])); const g = c.createRadialGradient(540, 1000, 560, 540, 1000, 1260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); R(c, 0, 0, W, H, g); };
  // subtítulos arriba: la palabra que suena, en amarillo
  let groups; function captions(c, t, WORDS) {
    if (!groups) { groups = []; const ws = []; WORDS.forEach((w) => { if (/^\./.test(w.w)) { const l = ws[ws.length - 1]; l.w += w.w; l.t1 = w.t1; } else ws.push({ ...w }); });
      const len = (a) => a.reduce((s, x) => s + x.w.length + 1, 0); let ph = []; ws.forEach((w, i) => { ph.push(w); const nx = ws[i + 1]; if (!nx || nx.t0 - w.t1 > 0.24 || (/[.,?]$/.test(w.w) && len(ph) > 9)) { const n = Math.ceil(len(ph) / 25), goal = len(ph) / n; let g = [], done = 0; ph.forEach((x, k) => { g.push(x); if (len(g) >= goal - 2.5 && done < n - 1 && k < ph.length - 1) { groups.push(g); g = []; done++; } }); if (g.length) groups.push(g); ph = []; } }); }
    const i = groups.findIndex((g, k) => t >= g[0].t0 - 0.06 && t < Math.min((groups[k + 1]?.[0].t0 ?? 1e9) - 0.06, g[g.length - 1].t1 + 0.55)); if (i < 0) return; const g = groups[i], txt = g.map((w) => w.w.toUpperCase().replace(/[.,:]+$/, ''));
    let size = 78; c.font = `bold ${size}px "DejaVu Sans"`; const sp = 24, lines = [[]]; let x = 0; txt.forEach((s, k) => { const w = c.measureText(s).width; if (x + w > 860 && lines[lines.length - 1].length) { lines.push([]); x = 0; } lines[lines.length - 1].push([s, w, k]); x += w + sp; });
    const pop = 0.9 + 0.1 * bk(g[0].t0 - 0.06, g[0].t0 + 0.12, t); at(c, 540, 300, pop, 0, (c) => lines.forEach((L, j) => { let tot = L.reduce((a, l) => a + l[1] + sp, -sp), k = Math.min(1, 880 / tot), px = -tot / 2; at(c, 0, (j - (lines.length - 1) / 2) * 100, k, 0, (c) => { for (const [s, w, q] of L) { const on = t >= g[q].t0 - 0.03 && (q === g.length - 1 || t < g[q + 1].t0 - 0.03); Tx(c, s, px + w / 2, 0, size, on ? '#ffd23a' : '#fff', { st: '#000', lw: 20 }); px += w + sp; } }); }));
  }
  return { TAU, W, H, cl, mix, pr, ss, oq, iq, bk, rnd, R, P, El, Ci, Ring, Ln, Po, lin, rad, Tx, at, cam, layer, dark, glow, beam, cone, tap, person, walk, front, bigHand, boxes, P2gold, vaultDoor, floorP, bricks, soil, sack, rubble, lampH, torch, cutaway, sky, moon, cloud, roofs, tower, house, bank, street, post, police, bus, reel, recorder, wave, clock, radio, phoneSet, handset, contract, desk, pen, bubble, tag, finish, captions };
})();
