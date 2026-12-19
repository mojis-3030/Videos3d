// Scenes of "¿Cómo comprar una casa de 200.000 $ con 40.000 $?": each one only assembles the world (world3d.ts). Every shot moves the camera.
// ---- HTML on top of the 3D
const caEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const caPill = (bg: string, fg: string, txt: string, size = 96) => `<div style="font:900 ${size}px/1 ${CA_FONT};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.45);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const caBox = (w: World, top: number, inner: string) => caEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const caTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 80, rot = -2) => {
  const b = caBox(w, top, caPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const caStamp = (w: World, txt: string, at: number, top = 1040, col = '#e5322d', size = 92, until = 0) => {
  const b = caEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${CA_FONT};letter-spacing:2px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(10,12,16,0.62);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.4, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: -5, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// the money figures: a big number that counts up with a shine, and a small caption under it
const caMoney = (w: World, to: number, at: number, top = 560, small = '', col = '#f2c14e', until = 0, d = 0.6, size = 168, suffix = ' $') => {
  const b = caEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,0.85)`,
    `<div style="font:900 ${size}px/1 ${CA_FONT};letter-spacing:-4px;color:${col};-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill">0${suffix}</div>${small ? `<div style="font:800 44px/1.2 ${CA_FONT};letter-spacing:8px;color:#fff;margin-top:6px">${small}</div>` : ''}`);
  const n = b.firstChild as HTMLElement, o = { v: 0 }, fmt = (v: number) => Math.round(v).toLocaleString('es-ES').replace(/,/g, '.') + suffix;
  w.tl.fromTo(b, { opacity: 0, scale: 1.4, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'back.out(1.6)' }, at);
  w.tl.fromTo(o, { v: 0 }, { v: to, duration: d, ease: 'power2.out', onUpdate: () => { n.textContent = to >= 1000 ? Math.round(o.v / 1000).toLocaleString('es-ES') + '.000' + suffix : fmt(o.v); } }, at);
  w.tl.fromTo(n, { filter: 'brightness(1)' }, { filter: 'brightness(1.8)', duration: 0.12, yoyo: true, repeat: 1 }, at + d);
  if (until) w.tl.to(b, { opacity: 0, y: -20, duration: 0.25 }, until); };
const caFlash = (w: World, at: number, op = 0.55, col = '#ffffff') => { const f = caEl(w, `position:absolute;inset:0;background:${col};opacity:0`); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04); };
const caBlack = (w: World, a: number, b: number, op = 1) => { const f = caEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const CA_HOT = /^(200\.000|40\.000|160\.000|20%|80%|hipoteca|banco|bancos|alquiler|riesgo|riesgos|deuda|patrimonio|gratis|efectivo|cuota|cuotas|impuestos|seguros|mantenimiento|reparaciones)$/i;
const caStyle = () => { if (document.getElementById('ca-style')) return; const st = document.createElement('style'); st.id = 'ca-style';
  st.textContent = `.label { font-size: 32px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(10,14,22,0.78) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${CA_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.85); } .ca-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${CA_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .ca-cap span { display:inline-block; margin: 0 9px; } .ca-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said pops; numbers and key words in gold
const caCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  caStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = caEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]$/g, '').replace(/^[¿¡]/, ''); const hot = /\d/.test(clean) || CA_HOT.test(clean); return `<span class="${hot ? 'num' : ''}">${x.w}</span>`; }).join(' ')); e.className = 'ca-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const caK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const caGray = (k: number) => (CA.st.grade.uniforms.uGray.value = k);
const CA_V = new THREE.Vector3();
const caHand = (who: any, right = true): Vec3 => { who.updateMatrixWorld(true); (right ? who.armR.hand : who.armL.hand).getWorldPosition(CA_V); return [CA_V.x, CA_V.y, CA_V.z]; };
const CA_PATH = (k: number): Vec3 => [-2.2, 0.4 * p3Clamp((10 - p3Lerp(10, 5.3, k)) / 0.6) * 0, p3Lerp(10, 5.3, k)];
// the four bundles held at chest height by Daniel standing at p
const caHold = (p: Vec3) => { for (let i = 0; i < 4; i++) { const s = CA.stacks[i]; s.visible = true; s.position.set(p[0] - 0.13 + (i % 2) * 0.26, 1.23 + Math.floor(i / 2) * 0.1, p[2] + 0.36); s.rotation.set(0, 0, 0); } };
// the bars of the purchase: kp = price bar grows; kd = the down payment turns gold and slides right; kl = the rest turns blue (loan) and slides left
const caBuy = (kp: number, kd: number, kl: number, c: Vec3 = caCh(0, 0, 0)) => { const b = CA.bars, H = 4;
  if (kd <= 0) { b.price.position.set(c[0], 0, c[2]); b.price.set(H * kp); return; }
  b.down.position.set(c[0] + 1.6 * kd, 0, c[2]); b.down.set(H * 0.2);
  if (kl <= 0) { b.price.position.set(c[0], 0, c[2]); b.price.set(H * 0.8, H * 0.2 * (1 - kd)); return; }
  b.loan.position.set(c[0] - 1.6 * kl, 0, c[2]); b.loan.set(H * 0.8, H * 0.2 * (1 - kl)); };
const CA_COST = [1.0, 0.4, 0.25, 0.3, 0.35, 0.25];   // illustrative proportions of the rent (bar 3 m = the monthly rent)
const caWaterfall = (t: number, s: Scene, at: number[], c: Vec3 = caCh(0, 0, 0)) => { CA.rentBar.position.set(c[0] - 1.3, 0, c[2]); let left = 3;
  at.forEach((ta, i) => { const k = caE(t, ta, 0.45), h = CA_COST[i]; if (k <= 0) return; const top = left; left -= h * k; const b = CA.costs[i], y = 4.1 - i * 0.62;
    const p = caMix([c[0] - 1.3, top - h, c[2]], [c[0] + 0.35, y - 0.22, c[2]], k); b.position.set(p[0], 0, p[2]); b.set(0.44 * (0.4 + 0.6 * k) + h * (1 - k) * 0.6, p[1]); b.scale.set(1 - 0.6 * k, 1, 1 - 0.6 * k);
    caLab('c' + i, caCh(1.55, y, c[2] - CA_CH[2] + 0.2), k); });
  CA.rentBar.set(Math.max(0.05, left)); caLab('alq', caCh(-1.3, Math.max(0.05, left) + 0.45, 0.9), 1); };
const caYears = (t: number, t0: number, step: number, n = 6) => { CA.years.forEach((y: any, i: number) => { const k = caE(t, t0 + i * step, 0.4); if (k <= 0) return; const d = 3.0 * (1 - i * 0.15), e = 3.6 - d;
  y.debt.position.set(CA_CH[0] - 2.5 + i * 1.0, 0, 0); y.eq.position.set(CA_CH[0] - 2.5 + i * 1.0, 0, 0); y.eq.set(e * k); y.debt.set(d * k, e * k); }); };
const CA_SHOTS = [
  // 1 — hook: an aerial drop onto the modern house at golden hour; the price lands
  { id: 'hook', html(w: World, s: Scene) { caCaptions(w, s); const b = caBox(w, 980, caPill('#f2c14e', '#141210', '¿UNA CASA DE 200.000 $', 76) + caPill('#e5322d', '#ffffff', 'CON SOLO 40.000?', 84));
      w.tl.fromTo(b, { opacity: 1, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -30, duration: 0.25 }, caK(s, 'n200') - 0.35); caMoney(w, 200000, caK(s, 'n200') - 0.1, 600, 'EL PRECIO', '#ffffff', 0, 0.5); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); CA.car.visible = true; caCam(t, caOrbit([0, 2.5, 0], 1.05, 46, 18), caOrbit([0, 2.5, 0], 0.4, 26, 1.0), [0, 2.0, 0], [0.5, 3.0, 0.5], p3Clamp(u * 1.1), 40, 38); } },
  // 2 — while he only has 40,000: Daniel holds the four bundles; the camera pulls back from his hands to the huge house behind
  { id: 'solo40', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 40000, caK(s, 'n40') - 0.2, 660, 'EN SU MANO', '#f2c14e', caK(s, 'imposible') - 0.25, 0.45); caStamp(w, '¿IMPOSIBLE?', caK(s, 'imposible') - 0.05, 700, '#e5322d', 100); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); caAt(CA.dan, [0, 0, 9], 0, { aR: [1.25, 0.2, 0.9], aL: [1.25, 0.2, 0.9], smile: 0.2, head: [0.15, 0] }); caHold([0, 0, 9]);
      caCam(t, [0.35, 1.35, 10.5], [2.4, 2.6, 19], [0, 1.25, 9.2], [0, 2.4, 4], u, 34, 40); } },
  // 3 — but there's a financial strategy: we glide up the garden path, the front door swings open on warm light
  { id: 'estrategia', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'ESTRATEGIA FINANCIERA', caK(s, 'estrategia'), 680, '#ffffff', '#141210', 0, 64); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); const k = caE(t, caK(s, 'permite') - 0.2, 0.9); CA.door.rotation.y = -1.45 * k; CA.doorLight.intensity = 8 * k;
      caCam(t, [-1.4, 1.5, 15], [-2.2, 1.55, 6.6], [-2.2, 1.6, 4], [-2.2, 1.45, 3.5], u, 38, 34); } },
  // 4 — and the banks have a lot to do with it: the bank, the advisor waiting at her desk
  { id: 'bancos', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'EL BANCO', caK(s, 'bancos'), 680, '#3a7ad8', '#ffffff', 0, 76); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caAt(CA.laura, caBk(0, 0, -1.45), 0, { sit: 1, aR: [0.5, 0, 1.0], aL: [0.5, 0, 1.0], smile: 0.4 }); CA.screenT.paint('0|0|0|0|0');
      caCam(t, caBk(-3.6, 2.4, 5.0), caBk(-1.6, 1.8, 2.6), caBk(0, 1.3, -1.2), caBk(0, 1.15, -1.0), u, 40, 38); } },
  // 5 — imagine you have 40,000 saved: Daniel sets the bundles on the table one by one
  { id: 'imagina', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 40000, caK(s, 'n40') - 0.25, 660, 'AHORRADOS', '#f2c14e', 0, 1.0); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caAt(CA.dan, caIn(-1.6, 0, -0.25), 0, { aR: [0.9, 0.1, 0.5], aL: [0.9, 0.1, 0.5], lean: 0.15, smile: 0.3 }); caStacksAt(t, 4, caK(s, 'n40') - 0.4);
      caCam(t, caIn(-0.2, 1.1, 2.6), caIn(-1.0, 1.5, 2.3), [CA_TABLE[0], 0.85, CA_TABLE[2]], [CA_TABLE[0], 0.95, CA_TABLE[2]], u, 36, 34); } },
  // 6 — and you find a house that costs exactly 200,000: the sale sign in the garden, then the house behind it
  { id: 'encuentras', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 200000, caK(s, 'n200') - 0.3, 660, 'EXACTAMENTE', '#ffffff', 0, 0.5); },
    fn(t: number, u: number, s: Scene) { caSky('day'); caCam(t, [-4.0, 1.55, 9.6], [0.5, 2.6, 18], [-5.2, 1.5, 7.2], [-0.5, 2.8, 2], u, 34, 40); } },
  // 7 — instead of paying it all, you use those 40,000 as a down payment: the price bar rises, its bottom 20 % turns gold and steps out
  { id: 'entrada', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 40000, caK(s, 'n40') - 0.2, 660, 'ENTRADA · 20 %', '#f2c14e', 0, 0.5); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caBuy(caE(t, s.t0 + 0.1, caK(s, 'pagar') - s.t0), caE(t, caK(s, 'entrada') - 0.3, 0.6), 0);
      caLab('p200', caCh(0, 4.35, 0.8), 1 - caE(t, caK(s, 'n40'), 0.3)); caLab('d40', caCh(1.6, 1.2, 0.9), caE(t, caK(s, 'entrada'), 0.3));
      caLook(caOrbit(caCh(0, 0, 0), -0.35 + 0.3 * u, 13.5, 3.1), caCh(0.2, 2.2, 0), 38, t); } },
  // 8 — and you ask the bank for a mortgage for the remaining 160,000: the rest turns blue and slides to the bank's side
  { id: 'hipoteca', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 160000, caK(s, 'n160') - 0.25, 660, 'HIPOTECA DEL BANCO', '#7ab4ff', 0, 0.55); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caBuy(1, 1, caE(t, caK(s, 'hipoteca'), 0.6)); caLab('d40', caCh(1.6, 1.2, 0.9), 1); caLab('l160', caCh(-1.6, 3.55, 0.9), caE(t, caK(s, 'n160') - 0.2, 0.3));
      caLab('banco', caCh(-1.6, 2.0, 0.9), caE(t, caK(s, 'hipoteca') + 0.4, 0.3)); caLook(caOrbit(caCh(0, 0, 0), -0.05 - 0.3 * u, 13.5, 3.0), caCh(0, 2.2, 0), 38, t); } },
  // 9 — you put in 20 % of the price: the camera moves in on the gold bar
  { id: 'significa', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 20, caK(s, 'n20') - 0.25, 660, 'LO APORTAS TÚ', '#f2c14e', 0, 0.35, 190, ' %'); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caBuy(1, 1, 1); caLab('d40', caCh(1.6, 1.2, 0.9), 1); caLab('l160', caCh(-1.6, 3.55, 0.9), 0.35); caLab('tu', caCh(1.6, 1.85, 0.9), caE(t, caK(s, 'aportas'), 0.3));
      caCam(t, caCh(0.8, 2.6, 12), caCh(2.4, 1.8, 6.5), caCh(0.6, 2.0, 0), caCh(1.6, 1.2, 0), u, 38, 36); } },
  // 10 — the bank finances the other 80 %, as long as it approves your application: the camera rises along the blue bar
  { id: 'financia', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 80, caK(s, 'n80') - 0.25, 660, 'LO PONE EL BANCO', '#7ab4ff', caK(s, 'apruebe') - 0.25, 0.35, 190, ' %'); caStamp(w, 'SI TE APRUEBA', caK(s, 'apruebe'), 700, '#f2c14e', 84); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caBuy(1, 1, 1); caLab('banco', caCh(-1.6, 2.0, 0.9), 1); caLab('d40', caCh(1.6, 1.2, 0.9), 0.35);
      caCam(t, caCh(-2.6, 0.9, 7.5), caCh(-1.2, 3.6, 8.5), caCh(-1.6, 1.0, 0), caCh(-1.2, 3.0, 0), u, 38, 38); } },
  // 11 — but careful: the bank doesn't lend to just anyone. Over Daniel's shoulder, the advisor raises a finger
  { id: 'cuidado', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, '¡CUIDADO!', caK(s, 'cuidado'), 700, '#e5322d', 100, caK(s, 'cualquiera') - 0.3); caTag(w, 'NO A CUALQUIERA', caK(s, 'cualquiera'), 620, '#ffffff', '#141210', 0, 70); },
    fn(t: number, u: number, s: Scene) { caSky('in'); const w2 = Math.sin(t * 9) * 0.15 * caE(t, caK(s, 'cuidado'), 0.3); caAt(CA.laura, caBk(0, 0, -1.45), 0, { sit: 1, aR: [1.9 + w2, -0.2, 1.9], aL: [0.5, 0, 1.0], worry: 0.4, head: [0, 0.1] });
      caAt(CA.dan, caBk(-0.4, 0, 0.45), Math.PI, { sit: 1, aR: [0.3, 0, 0.6], aL: [0.3, 0, 0.6] }); CA.screenT.paint('0|0|0|0|0');
      caCam(t, caBk(-1.3, 1.6, 1.6), caBk(-0.9, 1.45, 1.1), caBk(0, 1.25, -1.4), caBk(0, 1.3, -1.45), u, 34, 30); } },
  // 12 — it analyses your income, credit history, debts and ability to pay: each line gets its check; then APPROVED
  { id: 'analiza', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, 'HIPOTECA APROBADA', caK(s, 'cuotas'), 700, '#2fd07a', 78); caFlash(w, caK(s, 'cuotas'), 0.35, '#c8ffd8'); },
    fn(t: number, u: number, s: Scene) { caSky('in'); const f = ['ingresos', 'historial', 'deudas', 'capacidad', 'cuotas'].map((k) => (t >= caK(s, k) ? 1 : 0)); CA.screenT.paint(f.join('|'));
      const ok = caE(t, caK(s, 'cuotas'), 0.4); caAt(CA.laura, caBk(0, 0, -1.45), 0, { sit: 1, aR: [0.5 + 0.9 * ok, 0, 1.0 - 0.5 * ok], aL: [0.5, 0, 1.0], smile: 0.6 * ok });
      caAt(CA.dan, caBk(-0.4, 0, 0.45), Math.PI, { sit: 1, aR: [0.3 + 0.8 * ok, 0, 0.6], aL: [0.3, 0, 0.6] }); const m = CA.monitor.position;
      const k = caE(t, caK(s, 'capacidad'), caK(s, 'cuotas') - caK(s, 'capacidad') + 0.3); caCam(t, [m.x - 0.75, 1.34, 0.45], caBk(-1.9, 1.75, 2.6), [m.x, 1.29, -0.85], caBk(-0.1, 1.1, -0.8), k, 34, 40); } },
  // 13 — now comes the interesting part: the contract is signed
  { id: 'interesante', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'FIRMADO', caK(s, 'interesante'), 680, '#2fd07a', '#08130c', 0, 76); },
    fn(t: number, u: number, s: Scene) { caSky('in'); const p: Vec3 = [CA_TABLE[0], 0.785, CA_TABLE[2] + 0.05], k = caE(t, s.t0 + 0.1, caK(s, 'interesante') - s.t0 - 0.1);
      CA.contract.visible = true; CA.contract.position.set(...p); CA.contract.rotation.set(-Math.PI / 2, 0, 0.04); CA.contractT.paint(String(Math.round(k * 10)));
      CA.pen.visible = true; const sx = -0.15 + k * 0.1, sz = 0.2 - Math.sin(k * 18) * 0.004; CA.pen.position.set(p[0] + sx, p[1] + 0.07, p[2] + sz); CA.pen.rotation.set(0.5, 0, -0.4);
      caCam(t, [p[0] + 0.05, 1.75, p[2] + 0.75], [p[0] - 0.05, 1.5, p[2] + 0.6], [p[0], 0.78, p[2] + 0.05], [p[0] - 0.08, 0.78, p[2] + 0.15], u, 36, 32); } },
  // 14 — suppose you manage to buy the property: SOLD on the sign, Daniel walks up the path with the keys and opens his door
  { id: 'compra', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, '¡TUYA!', caK(s, 'propiedad'), 680, '#2fd07a', '#08130c', 0, 90); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); CA.signT.paint(t >= caK(s, 'decides') ? 'alquiler' : t >= caK(s, 'consigues') ? 'vendida' : 'venta'); const kw = caE(t, s.t0, caK(s, 'propiedad') - s.t0 - 0.2);
      const z = p3Lerp(10.5, 5.4, kw), walk = kw < 1 ? 1 : 0; caAt(CA.dan, [-2.2, 0, z], Math.PI, { walk, t, aR: [0.6 * (1 - walk) + 0.4, 0.1, 0.5] });
      const h = caHand(CA.dan); CA.keys.visible = true; CA.keys.position.set(h[0], h[1] - 0.05, h[2]); CA.keys.rotation.set(0, Math.PI, Math.sin(t * 6) * 0.3);
      const kd = caE(t, caK(s, 'propiedad'), 0.8); CA.door.rotation.y = -1.45 * kd; CA.doorLight.intensity = 8 * kd;
      caCam(t, [-1.2, 1.25, z + 3.6], [-1.6, 1.6, 9.3], [-2.2, 1.3, z - 2], [-2.2, 1.7, 4], u, 40, 36); } },
  // 15 — every month a tenant pays to live there: Sofía visits the furnished living room; Daniel hands her the keys
  { id: 'inquilino', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'INQUILINA', caK(s, 'inquilino'), 680, '#e86a2c', '#ffffff', 0, 70); },
    fn(t: number, u: number, s: Scene) { caSky('in'); const k = caE(t, caK(s, 'inquilino') - 0.2, 0.6); caAt(CA.sofia, caIn(1.0, 0, 3.6 - 1.2 * caE(t, s.t0, 1.4)), Math.PI + 0.4, { walk: t < s.t0 + 1.4 ? 1 : 0, t, head: [0, Math.sin(t * 1.3) * 0.5 * (1 - k)], aR: [0.9 * k, 0.1, 0.5], smile: 0.6 });
      caAt(CA.dan, caIn(-0.3, 0, 1.6), Math.PI - 2.4, { aR: [0.9 * k + 0.2, 0.1, 0.5], smile: 0.5 }); const h = caHand(CA.dan), h2 = caHand(CA.sofia), p = caMix(h, h2, caE(t, caK(s, 'inquilino') + 0.4, 0.5));
      CA.keys2.visible = true; CA.keys2.position.set(p[0], p[1] - 0.04, p[2]); CA.keys2.rotation.set(0, 0, Math.sin(t * 5) * 0.3);
      caCam(t, caIn(3.6, 1.6, 6.0), caIn(2.2, 1.5, 5.0), caIn(0.4, 1.1, 2.4), caIn(0.4, 1.2, 2.2), u, 40, 36); } },
  // 16 — and that money can help you cover the mortgage payment: notes fly into the phone, the balance rises
  { id: 'cuota', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'PAGA LA CUOTA', caK(s, 'cuota'), 680, '#3a7ad8', '#ffffff', 0, 70); },
    fn(t: number, u: number, s: Scene) { caSky('in'); const p: Vec3 = [CA_TABLE[0] + 0.1, 0.79, CA_TABLE[2] + 0.1]; CA.phone.visible = true; CA.phone.position.set(...p); CA.phone.rotation.set(-Math.PI / 2, 0, -0.15);
      const lv = 5 + Math.round(4 * caE(t, caK(s, 'dinero'), 0.6)) - Math.round(3 * caE(t, caK(s, 'cuota'), 0.5)); CA.phoneT.paint(`${lv}|${t >= caK(s, 'dinero') ? 1 : 0}`);
      caNotesFly(t, [p[0] - 1.2, 1.6, p[2] - 0.8], p, caE(t, s.t0 + 0.2, caK(s, 'dinero') - s.t0), 14, 0.3);
      caCam(t, [p[0] + 0.4, 1.35, p[2] + 0.8], [p[0] + 0.08, 1.12, p[2] + 0.34], p, p, u, 36, 32); } },
  // 17 — but there's a secret many forget: the chart studio goes dim; the rent bar
  { id: 'secreto', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, 'EL SECRETO', caK(s, 'secreto'), 700, '#f2c14e', 92); },
    fn(t: number, u: number, s: Scene) { caSky('in'); const k = caE(t, caK(s, 'secreto'), 0.4); CA.chLight.intensity = 30 - 18 * k; CA.chLight.color.set(k > 0.5 ? '#ffb0a0' : '#cfe0ff');
      CA.rentBar.position.set(CA_CH[0] - 1.3, 0, 0); CA.rentBar.set(3 * caE(t, s.t0 + 0.1, 0.8)); caLab('alq', caCh(-1.3, 3.45, 0.9), caE(t, s.t0 + 0.6, 0.3));
      caLook(caOrbit(caCh(-0.4, 0, 0), 0.35 - 0.3 * u, 15, 2.2), caCh(-0.4, 1.7, 0), 38, t); } },
  // 18 — the rent is not automatic profit
  { id: 'ganancia', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, '≠ GANANCIA', caK(s, 'ganancia'), 700, '#e5322d', 100); },
    fn(t: number, u: number, s: Scene) { caSky('in'); CA.chLight.intensity = 12; CA.chLight.color.set('#ffb0a0'); CA.rentBar.position.set(CA_CH[0] - 1.3, 0, 0); CA.rentBar.set(3); caLab('alq', caCh(-1.3, 3.45, 0.9), 1);
      caCam(t, caCh(-0.8, 2.0, 13), caCh(-1.2, 2.2, 10.5), caCh(-1.3, 1.6, 0), caCh(-1.3, 1.8, 0), u, 38, 36); } },
  // 19 — you also pay taxes, insurance, maintenance, repairs and other costs: chunks fly off the rent bar one by one into a list
  { id: 'gastos', html(w: World, s: Scene) { caCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { caSky('in'); CA.chLight.intensity = 16; caWaterfall(t, s, [s.t0 + 0.15, caK(s, 'impuestos'), caK(s, 'seguros'), caK(s, 'mantenimiento'), caK(s, 'reparaciones')]);
      caLook(caOrbit(caCh(0.4, 0, 0), -0.12 + 0.2 * u, 11, 2.4), caCh(0.45, 2.3, 0), 40, t); } },
  // 20 — and there may be months when the house is empty and nobody pays: the bare living room, dust in a cold sunbeam
  { id: 'vacia', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'MESES VACÍOS', caK(s, 'meses'), 680, '#6a7a8a', '#ffffff', 0, 76); caStamp(w, '0 $ DE ALQUILER', caK(s, 'nadie'), 860, '#e5322d', 80); },
    fn(t: number, u: number, s: Scene) { caSky('in'); CA.furn.visible = false; CA.inSun.color.set('#d8e4f4'); CA.inSun.intensity = 35; CA.inFill.intensity = 5; caGray(0.35 * caE(t, caK(s, 'vacia'), 0.6)); caDust(t, caIn(1.0, 0.2, 0.5), 2.0, 2.4);
      caCam(t, caIn(-4.5, 1.5, 5.2), caIn(-3.0, 1.7, 4.0), caIn(1.5, 0.9, -1.0), caIn(1.0, 1.1, -1.5), u, 44, 40); } },
  // 21 — so where is the real business? Golden hour orbit around the house
  { id: 'negocio', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, '¿DÓNDE ESTÁ EL NEGOCIO?', caK(s, 'negocio') - 0.3, 680, '#f2c14e', '#141210', 0, 64); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); caLook(caOrbit([0, 2.5, 0], -0.55 + 0.45 * u, 30, 2.2), [0.3, 3.2, 0], 40, t); } },
  // 22 — while you pay the mortgage, your debt shrinks and your share of the property grows: year columns rise one by one
  { id: 'deuda', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'CADA CUOTA = MÁS TUYA', caK(s, 'participacion'), 680, '#2fd07a', '#08130c', 0, 62); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caYears(t, s.t0 + 0.2, (s.t1 - s.t0 - 1.2) / 6); caLab('deuda', caCh(-2.5, 3.5, 0.6), caE(t, caK(s, 'deuda'), 0.3)); caLab('tuyo', caCh(2.5, 3.0, 0.6), caE(t, caK(s, 'participacion'), 0.3));
      caLook(caOrbit(caCh(0, 0, 0), -0.2 + 0.4 * u, 19, 2.6), caCh(0, 1.8, 0), 38, t); } },
  // 23 — if the house also rises in value, your wealth could grow even more — not guaranteed: a green arrow beside the house
  { id: 'valor', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, 'NO GARANTIZADO', caK(s, 'podria') + 0.1, 700, '#e5322d', 84); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); const k = caE(t, caK(s, 'aumenta') - 0.2, 0.8); CA.arrowUp.visible = true; CA.arrowUp.position.set(7.5, 0, 4); CA.arrowUp.scale.set(1.2, 1.2 * Math.max(0.01, k), 1.2);
      caLook(caOrbit([2.5, 2.5, 0], 0.55 - 0.2 * u, 30, 1.8), [3, 3.4, 1], 40, t); } },
  // 24 — but there is also a risk: the light goes cold and grey; a red line falls beside the house
  { id: 'riesgo', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, 'RIESGO', caK(s, 'riesgo'), 700, '#e5322d', 110); },
    fn(t: number, u: number, s: Scene) { caSky('grim'); caGray(0.5 * caE(t, caK(s, 'riesgo') - 0.2, 0.6)); const k = caE(t, caK(s, 'pierde') - 0.2, 0.7); CA.dash.visible = k > 0; CA.dash.position.set(7.5, 4.0 - 0.5 * k, 4); CA.dash.rotation.set(0, 0, Math.PI - 0.6); CA.dash.scale.setScalar(Math.max(0.01, k));
      caLook(caOrbit([1.5, 2.5, 0], 0.35 + 0.15 * u, 31, 2.4), [2, 3.2, 1], 40, t); } },
  // 25 — if interest raises your costs or you can't pay the instalments: unpaid bills pile on the table; Daniel, head in his hands
  { id: 'cuotas', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'IMPAGO', caK(s, 'pagar'), 620, '#e5322d', '#ffffff', 0, 90); },
    fn(t: number, u: number, s: Scene) { caSky('grim'); caGray(0.5); CA.furn.visible = false; caAt(CA.dan, caIn(-1.6, 0, -0.1), 0, { sit: 1, slump: 1, worry: 1, aR: [1.2, 0.2, 1.6], aL: [1.2, 0.2, 1.6] });
      CA.bills.visible = true; CA.bills.position.set(CA_TABLE[0], 0.785, CA_TABLE[2]); CA.bills.children.forEach((b: any, i: number) => (b.visible = t >= s.t0 + 0.2 + i * ((caK(s, 'pagar') - s.t0) / 6)));
      caCam(t, caIn(-0.6, 1.9, 4.6), caIn(-1.1, 1.55, 2.6), caIn(-1.6, 0.95, 0.3), caIn(-1.6, 1.0, 0.2), u, 38, 36); } },
  // 26 — you could end up losing money and even the house: the sign says AT RISK, the windows go dark, Daniel alone on the path
  { id: 'perder', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, 'PUEDES PERDER LA CASA', caK(s, 'casa') - 0.1, 700, '#e5322d', 66); caFlash(w, caK(s, 'casa'), 0.3, '#ffdddd'); },
    fn(t: number, u: number, s: Scene) { caSky('grim'); caGray(0.65); CA.signT.paint('embargo'); const k = caE(t, caK(s, 'casa') - 0.1, 0.4); CA.inGlow.emissiveIntensity = 0.05 * (1 - k); CA.upGlow.forEach((m: any) => (m.material.emissiveIntensity = 0.04 * (1 - k)));
      caAt(CA.dan, [-2.2, 0, 8.4], Math.PI, { slump: 0.5, head: [0.2, 0] }); caCam(t, [-2.0, 1.4, 11], [-1.0, 3.2, 19], [-2.2, 1.4, 7], [-1.2, 2.6, 3], u, 36, 40); } },
  // 27 — that's why some people use borrowed money to buy what they couldn't otherwise: the small gold bar controls the tall one
  { id: 'prestado', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'DINERO PRESTADO', caK(s, 'prestado'), 680, '#3a7ad8', '#ffffff', 0, 70); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caBuy(1, 1, 1); caLab('d40', caCh(1.6, 1.2, 0.9), 1); caLab('l160', caCh(-1.6, 3.55, 0.9), caE(t, caK(s, 'prestado'), 0.3));
      caNotesFly(t, caCh(-1.6, 3.4, 0), caCh(1.6, 1.0, 0), caE(t, caK(s, 'adquirir') - 0.3, 1.2), 14, 0.5); caLook(caOrbit(caCh(0, 0, 0), 0.35 - 0.5 * u, 13.5, 2.8), caCh(0, 2.1, 0), 38, t); } },
  // 28 — houses they couldn't buy paying everything in cash: his four bundles next to the twenty a cash purchase would need
  { id: 'efectivo', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 200000, caK(s, 'comprar') - 0.2, 660, 'EN EFECTIVO', '#ffffff', 0, 0.6); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caStacksAt(t, 4, s.t0 - 2); for (let i = 4; i < 20; i++) { const k = caE(t, caK(s, 'comprar') - 0.3 + (i - 4) * 0.05, 0.3); const st = CA.stacks[i]; if (k <= 0) continue; st.visible = true;
        const r = i - 4; st.position.set(CA_TABLE[0] - 0.35 + (r % 4) * 0.25, 0.83 + Math.floor(r / 4) * 0.1 + (1 - k) * 0.5, CA_TABLE[2] - 0.3); st.rotation.set(0, 0, 0); }
      caCam(t, caIn(-0.4, 1.35, 2.7), caIn(-0.9, 1.8, 3.3), [CA_TABLE[0], 0.95, CA_TABLE[2]], [CA_TABLE[0], 1.0, CA_TABLE[2] - 0.1], u, 36, 38); } },
  // 29 — it's not about buying a house with free money: the notes blow away off the table
  { id: 'gratis', html(w: World, s: Scene) { caCaptions(w, s); caStamp(w, 'NO ES DINERO GRATIS', caK(s, 'dinero'), 700, '#e5322d', 70); },
    fn(t: number, u: number, s: Scene) { caSky('in'); caStacksAt(t, 4, s.t0 - 2); caNotesFly(t, [CA_TABLE[0], 0.9, CA_TABLE[2]], caIn(-0.6, 2.0, 2.9), caE(t, caK(s, 'comprar') - 0.3, 1.8), 24, 0.5);
      caCam(t, caIn(-1.0, 1.45, 3.0), caIn(-0.8, 1.6, 3.5), [CA_TABLE[0], 1.0, CA_TABLE[2]], [CA_TABLE[0], 1.2, CA_TABLE[2]], u, 38, 42); } },
  // 30 — it's about using financing to control a more valuable asset: crane up over the garden; Daniel holds up the keys
  { id: 'activo', html(w: World, s: Scene) { caCaptions(w, s); caTag(w, 'UN ACTIVO DE 200.000 $', caK(s, 'activo'), 680, '#f2c14e', '#141210', 0, 64); },
    fn(t: number, u: number, s: Scene) { caSky('day'); CA.signT.paint('alquiler'); const k = caE(t, caK(s, 'controlar') - 0.2, 0.4); caAt(CA.dan, [-2.6, 0, 9.5], 0.2, { aR: [2.4 * k, 0.1, 0.3], smile: 0.6 });
      const h = caHand(CA.dan); CA.keys.visible = k > 0.1; CA.keys.position.set(h[0], h[1] + 0.04, h[2]); CA.keys.rotation.set(0, 0, Math.sin(t * 5) * 0.3);
      caCam(t, [-1.6, 1.4, 12.6], [1.0, 5.5, 22], [-2.4, 1.7, 9], [0, 3, 1], u, 34, 40); } },
  // 31 — taking on a debt and all its risks: the blue loan bar under a red light
  { id: 'riesgos', html(w: World, s: Scene) { caCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { caSky('in'); CA.chLight.intensity = 14; CA.chLight.color.set('#ff8a7a'); caBuy(1, 1, 1); caLab('l160', caCh(-1.6, 3.55, 0.9), 1); caLab('d40', caCh(1.6, 1.2, 0.9), 0.4);
      caLab('riesgo', caCh(-1.6, 4.4, 0.9), caE(t, caK(s, 'riesgos') - 0.2, 0.3)); caCam(t, caCh(1.2, 1.6, 13), caCh(-0.6, 2.4, 12), caCh(-1.0, 1.8, 0), caCh(-1.4, 2.4, 0), u, 38, 38); } },
  // 32 — and now I ask you: if you had 40,000... Daniel at golden hour on the lawn, looking at the house
  { id: 'tuvieras', html(w: World, s: Scene) { caCaptions(w, s); caMoney(w, 40000, caK(s, 'n40') - 0.25, 660, '', '#f2c14e', 0, 0.45); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); CA.signT.paint('alquiler'); caAt(CA.dan, [0.8, 0, 11], Math.PI, { head: [-0.12, 0], aR: [0.05, 0.1, 0.2], aL: [0.05, 0.1, 0.2] });
      caCam(t, [0.95, 1.75, 13.4], [1.0, 1.85, 14.6], [0.8, 2.1, 5], [0.7, 2.5, 3], u, 38, 40); } },
  // 33 — would you buy a property to rent it out, or keep your money? A slow crane pull-back reveals the whole property; the question; fade
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; caCaptions(w, s, s.t0, last + 0.4);
      const b = caBox(w, 560, caPill('#f2c14e', '#141210', '¿COMPRAR Y ALQUILAR', 74) + caPill('#3a7ad8', '#ffffff', 'O GUARDAR?', 84)); w.tl.fromTo(b, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, caK(s, 'guardar') + 0.1);
      caBlack(w, last + 0.8, s.t1, 0.85); },
    fn(t: number, u: number, s: Scene) { caSky('gold'); CA.signT.paint('alquiler'); CA.car.visible = true; caAt(CA.dan, [0.8, 0, 11], Math.PI, { head: [-0.12, 0], aR: [0.05, 0.1, 0.2], aL: [0.05, 0.1, 0.2] });
      caCam(t, [1.6, 1.8, 15], [9, 12, 44], [0.5, 2.6, 3], [0, 3.5, 0], u, 40, 42); } },
];
caShots(CA_SHOTS as any[], (t, u, shot: any, s) => { caRest(t); shot.fn(t, u, s); });
