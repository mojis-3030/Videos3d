import re
p='visuals.ts'; s=open('../caballo/visuals.ts').read().split('\n')
def idx(pre): 
    r=[i for i,l in enumerate(s) if l.startswith(pre)]; assert len(r)==1,(pre,r); return r[0]
# 1) el gancho: guardias lejos del que salta, medio tapados por el potro
g=idx('  const gancho')
a="if (t < 0.95) [[G1, -2.75, -3, 1, 0], [G2, -1.95, -3.2, -1, 2]].forEach(([F, x, z, d, q]) => pie(c, k, F, [x, 0, z], { h: 0, dir: d, ...manos(t, q), look: -1 }));"
assert a in s[g]
s[g]=s[g].replace(a,"if (t < 0.95) { [[G1, 1.3, -3.6, -1, 0], [G2, 2.35, -4, -1, 2]].forEach(([F, x, z, d, q]) => pie(c, k, F, [x, 0, z], { h: 0, dir: d, ...manos(t, q), look: 1 })); delante(c, k); }")
nuevo=r'''  // el potro vuelve a dibujarse encima, solo él: así tapa de verdad a quien está detrás
  const delante = (c, k) => { const ocultos = [], h = k.s.children.find((o) => o.userData.palos); k.s.children.forEach((o) => { if (o !== h && !o.isLight && !(o.isObject3D && o.type === 'Object3D' && !o.children.length) && o.visible) { ocultos.push(o); o.visible = false; } }); const bg = k.s.background; k.s.background = null; draw3.solo(c, k); k.s.background = bg; ocultos.forEach((o) => o.visible = true); };
  // guardia de frente (adulto): cadera en 0,0; la cabeza lleva nariz, pómulo y media cara en sombra
  const frente = (c, k, F0, w, p = {}) => { const h = p.h ?? 1, F = tinte(F0, h), [x, y] = proy(k, V(...w)), [, y1] = proy(k, V(w[0], w[1] + 1, w[2])), s = (y - y1) * 1.8 / 900, e = p.eye ?? 1, m = p.mouth || 0, lk = p.look || 0;
    El(c, x, y, 120 * s, 14 * s, '#1a100899'); El(c, x - 130 * s, y + 5 * s, 230 * s, 15 * s, '#1a100840'); c.save(); c.translate(x, y - 406 * s); c.scale(s, s);
    layer(c, (o) => {
      for (const q of [-1, 1]) { tap(o, q * 34, -8, 44, q * 40, 190, 32, F.leg); tap(o, q * 40, 190, 32, q * 42, 380, 23, F.leg); P(o, q < 0 ? 'M-68 372 L-20 372 L-18 406 L-88 406 Q-90 388 -68 372Z' : 'M68 372 L20 372 L18 406 L88 406 Q90 388 68 372Z', F.shoe); }
      P(o, 'M-34 -292 C-62 -280 -108 -270 -120 -232 C-112 -150 -86 -70 -84 0 L-98 216 L98 216 L84 0 C86 -70 112 -150 120 -232 C108 -270 62 -280 34 -292 Z', F.top);
      P(o, 'M14 -290 C62 -280 108 -270 120 -232 C112 -150 86 -70 84 0 L98 216 L30 216 C44 60 50 -120 14 -290Z', '#0000002e'); Ln(o, [[4, -262], [6, 214]], '#00000055', 4); for (let i = 0; i < 5; i++) { Ci(o, -14, -220 + i * 44 + (i > 3 ? 60 : 0), 6, '#c9b98a'); } P(o, 'M-78 -178 L-34 -178 L-34 -132 L-56 -122 L-78 -132Z', '#0000001f'); P(o, 'M78 -178 L34 -178 L34 -132 L56 -122 L78 -132Z', '#0000001f'); R(o, -88, -14, 176, 26, '#1c1611', 4); R(o, -20, -18, 40, 34, '#a8976a', 5); Ln(o, [[-60, 40], [-66, 200]], '#0000002a', 5); Ln(o, [[56, 40], [64, 200]], '#0000003a', 5);
      R(o, -26, -324, 52, 60, F.skin, 10); P(o, 'M-26 -300 Q0 -276 26 -300 L26 -276 L-26 -276Z', '#0000003d'); P(o, 'M-30 -304 L-4 -262 L-44 -236Z', F.collar); P(o, 'M30 -304 L4 -262 L44 -236Z', F.collar);
      at(o, 0, -366, 1, p.tilt || 0, (o) => {
        for (const q of [-1, 1]) { El(o, q * 53, -2, 9, 17, F.skin); El(o, q * 54, -1, 4, 9, '#00000033'); }
        P(o, `M-52 -30 C-54 -84 54 -84 52 -30 C54 8 46 ${34 + m * 10} 28 ${56 + m * 14} Q0 ${76 + m * 16} -28 ${56 + m * 14} C-46 ${34 + m * 10} -54 8 -52 -30Z`, F.skin); P(o, 'M-54 -36 L-54 -4 Q-46 -14 -45 -34Z', F.hair); P(o, 'M54 -36 L54 -4 Q46 -14 45 -34Z', F.hair);
        P(o, `M8 -60 C54 -76 54 -44 52 -30 C54 8 46 ${34 + m * 10} 28 ${56 + m * 14} Q14 ${66 + m * 14} 4 ${68 + m * 15} Q20 30 12 14 Q4 -10 8 -60Z`, '#3a1a1030'); El(o, -30, 18, 12, 7, '#ffffff14');
        for (const q of [-1, 1]) { const X = q * 21; El(o, X, -9, 12, 7.5 * e + 0.8, e > 0.2 ? '#f6f1e8' : '#6b3f2a'); if (e > 0.2) { Ci(o, X + lk * 5, -9 + (p.lookY || 0) * 3, 5.6, '#3d2c1e'); Ci(o, X + lk * 5, -9 + (p.lookY || 0) * 3, 2.8, '#0d0806'); Ci(o, X + lk * 5 - 2, -11, 1.4, '#fff'); } P(o, `M${X - 14} ${-9 - 7 * e} Q${X} ${-19 - 5 * e} ${X + 14} ${-9 - 7 * e} L${X + 12} ${-6 - 5 * e} Q${X} ${-14 - 3 * e} ${X - 12} ${-6 - 5 * e}Z`, '#5a301f'); Ln(o, [[X - 9, 3], [X + 9, 3]], '#00000026', 2.5); at(o, X, -28 - (p.ceja || 0) * 7, 1, q * (p.brow ?? 0.06), (o) => P(o, 'M-15 2 Q0 -8 15 0 L14 5 Q0 -1 -15 6Z', F.hair)); }
        P(o, 'M-4 -12 Q-6 10 -13 17 Q-6 25 0 23 Q8 25 13 17 Q6 10 4 -12Z', '#00000018'); P(o, 'M2 -12 L4 -12 Q7 10 13 17 Q8 25 0 23 Q6 16 2 -12Z', '#0000002e'); Ln(o, [[-9, 21], [-4, 22]], '#4a2418', 3); Ln(o, [[4, 22], [9, 21]], '#4a2418', 3);
        if (m > 0.05) { El(o, 0, 42 + m * 7, 11 + m * 5, 3 + m * 14, '#4b1b1b'); R(o, -8, 38 - m * 4, 16, 5 * Math.min(1, m * 2), '#f0e6d4', 2); } else { Ln(o, [[-13, 41], [0, 43], [13, 41]], '#7d3f2c', 4); Ln(o, [[-7, 50], [7, 50]], '#00000022', 3); }
        if (F.mus) P(o, 'M0 27 Q-16 26 -25 37 Q-12 38 0 34 Q12 38 25 37 Q16 26 0 27Z', F.mus);
        P(o, 'M-58 -40 C-66 -84 -46 -104 0 -106 C46 -104 66 -84 58 -40 Q0 -58 -58 -40Z', F.capc); P(o, 'M8 -106 C46 -104 66 -84 58 -40 Q36 -50 16 -51 Q24 -80 8 -106Z', '#0000002b'); P(o, 'M-58 -52 Q0 -72 58 -52 L58 -38 Q0 -58 -58 -38Z', '#00000033'); P(o, 'M-54 -42 Q0 -62 54 -42 Q46 -22 0 -30 Q-46 -22 -54 -42Z', '#2b3026'); P(o, 'M-46 -30 Q0 -34 46 -30 L42 -18 Q0 -26 -42 -18Z', '#1a080030');
      });
    }, { rim: RM[h], dx: 5, sh: 0.3 });
    for (const q of [-1, 1]) { const H = q < 0 ? p.hL : p.hR; if (!H) continue; const S0 = [q * 88, -228], [ex, ey] = H[2]; layer(c, (o) => { tap(o, S0[0], S0[1], 31, ex, ey, 25, F.sleeve); tap(o, ex, ey, 25, H[0], H[1], 20, F.sleeve); at(o, H[0], H[1], 1, H[3] ?? Math.atan2(H[1] - ey, H[0] - ex), (o) => { El(o, 14, 0, 22, 17, F.skin); for (let i = 0; i < 4; i++) tap(o, 24, -11 + i * 7, 6, 42 - Math.abs(i - 1.3) * 4, -10 + i * 6.5, 5, F.skin); for (let i = 0; i < 3; i++) Ln(o, [[28, -7 + i * 7], [40, -6.5 + i * 6.5]], '#0000002e', 2); }); }, { rim: RM[h], dx: 5, sh: 0.25 }); }
    c.restore(); };'''
s.insert(g,nuevo)
# 2) otros días: guardias detrás del potro
i=idx('    [3.75, 4.65')
s[i]=s[i].replace('[[G1, 2.5, -2.5, -1, 0], [G2, 3.3, -2.3, -1, 2]]','[[G1, 2.35 - (t - 3.75) * 1.1, -3, -1, 0]]').replace("...manos(t, q) })); salta","...walk(t * 7, 70) })); delante(c, k); salta"); assert 'delante' in s[i]
# 3) nadie sospecha: dos guardias de frente, el salto pasa a sus espaldas
i=idx('    [4.65, 6.0')
s[i]=r'''    [4.65, 6.0, (c, t) => { const q = t - 4.65, k = draw3(c, 'campo', t, { hora: 1, cab: () => [0.1, 0, -3.4, 0, 0.12], cam: (t) => [[0.34 - q * 0.2, 2.5 - q * 0.12, 4.9 - q * 0.45], [0.0, 1.58, 0], 42.5, 0.015] });
      const j = salto(0.45 + q * 0.95); pie(c, k, J2, [j.x + 0.1, j.y, -3.4], { ...j.p, ancho: 0.5, h: 1, sombra: Math.abs(j.x) < 0.85 ? 0 : 1 }); polvo(c, k, [1.7, 0, -3.4], 4.65 + (1.62 - 0.45) / 0.95, t, 16);
      const b = S(pr(4.85, 5.75, t) * Math.PI) ** 0.7 || 0, mira = ss(5.1, 5.3, t) - ss(5.62, 5.8, t);
      frente(c, k, G2, [0.6, 0, 0.15], { h: 1, tilt: S(t * 1.4) * 0.03, look: -1.1 * mira, eye: blink(t + 1.2) * 0.86, ceja: mira * 0.6, hL: [-44, -40, [-158, -92], 0.5], hR: [44, -40, [158, -92], 2.6] });
      frente(c, k, G1, [-0.45, 0, 0.35], { h: 1, tilt: -0.1 * b, eye: 1 - b * 0.96, brow: -0.22 * b, ceja: b, mouth: b, hL: [-104, 20, [-142, -104]], hR: [mix(104, 52, b), mix(20, -318, b), [mix(142, 176, b), mix(-104, -150, b)]] }); }],'''
# 4) dentro viajan dos hombres: se cuentan 1 y 2 sobre cada uno
i=idx('    [6.0, 8.41'); tg="tag(c, '2 HOMBRES', 540, 1600, 92, bk(7.32, 7.62, t));"; assert tg in s[i]
s[i]=s[i].replace(tg,"[[-0.36, 7.28, '1'], [0.36, 7.62, '2']].forEach(([X, T, n]) => { const z = bk(T, T + 0.3, t); if (z > 0) at(c, 540 + X * 640, 1655, z, 0, (c) => { Ci(c, 5, 8, 84, '#0007'); Ci(c, 0, 0, 84, '#17130a'); Ci(c, 0, 0, 75, Y); Tx(c, n, 0, 4, 104, '#17130a'); }); });")
# 5) mapa más corto y vuelta al primer cuadro
i=idx('    [8.41, 11.2'); s[i]=s[i].replace('[8.41, 11.2,','[8.41, 10.3,').replace('bk(10.2, 10.5, t) * 0.62','bk(8.95, 9.25, t) * 0.62')
fin="    [10.3, 10.8001, (c, t) => { const q = t - 10.8, ca = camI(0), v = ss(10.3, 10.62, t), u = hu(0) + q * 0.7608, k = draw3(c, 'campo', t, { hora: 0, cam: () => [[ca[0][0] + q * 1.1, ca[0][1] + (1 - v) * 1.4, ca[0][2] - q * 0.9 + (1 - v) * 3], [ca[1][0] + q * 1.2, ca[1][1], 0], 39] }); [[G1, 1.3, -3.6, -1, 0], [G2, 2.35, -4, -1, 2]].forEach(([F, x, z, d, e]) => pie(c, k, F, [x, 0, z], { h: 0, dir: d, ...manos(q, e), look: 1 })); delante(c, k); salta(c, k, J1, u, 0.05, { h: 0 }); }, 1],"
a=i+1; b=idx('  ];'); s[a:b]=[fin]
# 6) subtítulos por frases
t='\n'.join(s)
old="else captions(c, t, W2); };"; assert old in t
t=t.replace(old,"else frases(c, t); };")
t=t.replace("  let AC; const acum","""  // subtítulos partidos por sentido, no por número de palabras: [primera, última, líneas]
  const FR = [[11, 13, [3]], [14, 16, [3]], [17, 19, [3]], [20, 22, [3]], [23, 24, [2]]];
  const frases = (c, t) => { const f = FR.find(([a, b], i) => t >= WORDS[a].t0 - 0.05 && t < Math.min(WORDS[b].t1 + 0.35, i + 1 < FR.length ? WORDS[FR[i + 1][0]].t0 - 0.05 : 1e9)); if (!f) return; const ws = WORDS.slice(f[0], f[1] + 1), tx = ws.map((w) => w.w.toUpperCase().replace(/[.,]/g, '')), k = bk(0, 0.2, t - ws[0].t0 + 0.05); c.save(); c.font = '900 70px "DejaVu Sans"'; const sp = 24, W = tx.map((s) => c.measureText(s).width), tot = W.reduce((a, b) => a + b, 0) + sp * (tx.length - 1), z = Math.min(1, 940 / tot) * mix(0.9, 1, k); c.restore();
    at(c, 540, 320, z, 0, (c) => { let x = -tot / 2; tx.forEach((s, i) => { const on = t >= ws[i].t0 && (i === ws.length - 1 || t < ws[i + 1].t0); Tx(c, s, x + W[i] / 2, 0, 70, on ? Y : B, { st: '#000', lw: 18 }); x += W[i] + sp; }); }); };
  let AC; const acum""")
open(p,'w').write(t)
d=open('../caballo/dibuja.mjs').read()
d=d.replace("""{ loader: 'ts' }).code).join('\\n');""","""{ loader: 'ts' }).code).join('\\n').replace(/antialias:\\s*(true|!0)/, 'alpha: true, antialias: true').replace(/return \\{\\s*bank3/, 'draw3.solo = (c, k) => { gl.setClearColor(0, 0); gl.render(k.s, k.cam); c.save(); c.filter = "saturate(1.22) contrast(1.05)"; c.drawImage(gl.domElement, 0, 0); c.restore(); }; return { bank3');""")
assert 'draw3.solo' in d
a="const PART = 90, all = []; for (let a = 0; a < N; a += PART) all.push([a, Math.min(N, a + PART)]);"
assert a in d
d=d.replace(a,"const cortes = [0, 0.95, 3.15, 3.75, 4.65, 6.0, 8.41, 10.3].map((x) => Math.ceil(x / VEL * FPS - 1e-6)), all = cortes.map((x, i) => [x, cortes[i + 1] ?? N]);")
d=d.replace("i < todo.length) { const k = todo[i++]","i < todo.length) { const k = todo[i++]")
open('dibuja.mjs','w').write(d)
