// Scenes of "Wojtek, el oso soldado": each one only assembles the world (world3d.ts). Every shot moves the camera. All text is HTML on top.
const woEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const woPill = (bg: string, fg: string, txt: string, size = 76) => `<div style="font:900 ${size}px/1 ${WO_FONT};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.45);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const woTag = (w: World, txt: string, at: number, top = 1180, bg = '#e8c04a', fg = '#141210', until = 0, size = 70, rot = -2) => {
  const b = woEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, woPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at); if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until); };
const woBig = (w: World, l1: string, l2: string, at: number, top = 560, col = '#ffd45a', until = 0, size = 96) => {
  const b = woEl(w, `position:absolute;left:40px;width:1000px;top:${top}px;text-align:center;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,0.9)`,
    `${l1 ? `<div style="font:900 ${size}px/1.02 ${WO_FONT};letter-spacing:-2px;color:#fff;-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill">${l1}</div>` : ''}<div style="font:900 ${size * 1.15}px/1.02 ${WO_FONT};letter-spacing:-2px;color:${col};-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill;margin-top:6px">${l2}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.35, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.3, ease: 'power3.out' }, at); w.tl.fromTo(b, { scale: 1 }, { scale: 1.04, duration: 2.5, ease: 'sine.inOut' }, at + 0.3);
  if (until) w.tl.to(b, { opacity: 0, y: -16, duration: 0.25 }, until); };
const woStamp = (w: World, txt: string, at: number, top = 1120, col = '#ff5a4a', size = 86, until = 0) => {
  const b = woEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${WO_FONT};letter-spacing:2px;color:${col};border:9px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(14,12,10,0.66);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.4, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: -4, duration: 0.17, ease: 'power3.in' }, at); if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until); };
const woFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => { const f = woEl(w, `position:absolute;inset:0;background:${col};opacity:0`); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04); };
const woFade = (w: World, a: number, b: number, from = 0, to = 1, col = '#000') => { const f = woEl(w, `position:absolute;inset:0;background:${col};opacity:${from}`); w.tl.fromTo(f, { opacity: from }, { opacity: to, duration: b - a, ease: 'power1.inOut' }, a); };
const WO_HOT = /^(1944|1942|oso|wojtek|200|kilos|metros|munición|irán|cerveza|barco|soldado|montecassino|caja|explosiones|símbolo|escocia|historia)$/i;
const woStyle = () => { if (document.getElementById('wo-style')) return; const st = document.createElement('style'); st.id = 'wo-style';
  st.textContent = `.label { font-size: 30px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(14,12,10,0.72) !important; color: #ffd45a !important; border: 3px solid #ffd45a; letter-spacing: 6px !important; font-family: ${WO_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .wo-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 68px/1.12 ${WO_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .wo-cap span { display:inline-block; margin: 0 9px; } .wo-cap .hot { color:#ffd45a }`; document.head.appendChild(st); };
const woCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  woStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return; const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = woEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]$/g, '').replace(/^[¿¡]/, ''); return `<span class="${WO_HOT.test(clean) ? 'hot' : ''}">${x.w}</span>`; }).join(' ')); e.className = 'wo-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); }); };
const woK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
// the supply line in the battle: soldiers walk crates up the slope from the stack (z 1.5) to the gun (z -12)
const woLine = (t: number, n = 3, off = 0) => { for (let i = 0; i < n; i++) { const ph = woFr(t * 0.08 + i / n + off), z = p3Lerp(2.5, -9, ph); woSoldierCarry(WO.soldiers[i], i + 1, t, [1.6 - i * 0.5 + Math.sin(i) * 0.3, 0, z], Math.PI, 1); } };
const WO_PATH = (u: number): Vec3 => [0, 0, p3Lerp(3, -6, u)];

const WO_SHOTS: { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }[] = [
  // GANCHO: dive through smoke over the battlefield; a huge figure carries a crate up the slope, seen from behind in the haze (no face yet)
  { id: 'hook', html(w, s) { woCaptions(w, s); woBig(w, '', '1944', 0, 520, '#ffd45a', s.t1 - 0.3, 120); woFlash(w, woK(s, 'n1944'), 0.45, '#ffd0a0'); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 1, [woK(s, 'n1944'), woK(s, 'cajas')]); woLine(t, 3); const p = WO_PATH(u * 0.5); woCarry(t, p, Math.PI, 1, 0);
      const k = p3Smooth(p3Clamp(u * 1.6)); woLook(woMix([6, 14, 22], [p[0] + 1.4, 1.2, p[2] + 3.4], k), woMix([0, 2, -8], [p[0], 1.5, p[2] - 0.5], k), 46 - k * 10, t, 0, (1 - k) * 0.08); woFocus([p[0], 1.6, p[2]], 0.3, 0.6 * k); WO.st.grade.uniforms.uGray.value = 0.15; } },
  // "en una de las batallas más duras de la guerra": crane up over the slope to the ruined monastery, explosions along the hill
  { id: 'guerra', html(w, s) { woCaptions(w, s); woFlash(w, woK(s, 'bat'), 0.35, '#ffd0a0'); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 1, [woK(s, 'bat')]); woLine(t, 4); woCarry(t, WO_PATH(0.3 + u * 0.1), Math.PI, 1, 0); woCam(t, [-5, 1.6, 7], [-3, 6, 8], [0, 1.6, 0], [0, 4, -30], u, 44, 40); } },
  // "Medía casi dos metros, pesaba más de 200 kilos": a low angle on the giant shape walking towards us in backlit smoke; measures appear
  { id: 'medida', html(w, s) { woCaptions(w, s); woTag(w, 'CASI 2 METROS', woK(s, 'm2'), 1060, '#e8c04a', '#141210', 0, 66, 2); woTag(w, 'MÁS DE 200 KG', woK(s, 'kg'), 1180, '#d9302a', '#fff', 0, 70, -2); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 1.2); WO.hemi.intensity = 0.15; WO.st.scene.environmentIntensity = 0.05; const p: Vec3 = [0, 0, p3Lerp(-4.5, -2.2, u)]; woCarry(t, p, 0, 1, 0);
      woSpot([p[0], 1.6, p[2]], 60, [0, 3, -4], 0.6, '#ffb070'); woCam(t, [0.6, 0.35, p[2] + 3.6], [0.3, 0.3, p[2] + 3.0], [0, 1.9, p[2]], [0, 2.0, p[2]], u, 40, 36); WO.st.grade.uniforms.uGray.value = 0.25; } },
  // "y era un oso": the smoke parts, the camera whips to his face: a bear! (he roars)
  { id: 'oso', html(w, s) { woCaptions(w, s); woFlash(w, woK(s, 'oso'), 0.55); woStamp(w, '¡UN OSO!', woK(s, 'oso') + 0.1, 1120, '#ffd45a', 110); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 0.6); const ko = woK(s, 'oso'); woCarry(t, [0, 0, -2.2], 0, 0, 0, { roar: woE(t, ko, 0.2) * (1 - woE(t, ko + 0.9, 0.3)), head: [0.1, 0.2, 0] }); const h = woHeadW(WO.bear);
      woCam(t, [h[0] + 1.6, h[1] - 0.6, h[2] + 2.8], [h[0] + 0.5, h[1] + 0.05, h[2] + 2.2], h, h, woE(t, s.t0, 0.5), 36, 30, 0.02 * (1 - woE(t, ko, 0.5))); woFocus(h, 0.22, 1); woSpot(h, 40, [1.2, 1.2, 2.0], 0.5, '#ffd9a8'); } },
  // "Todo empezó en 1942": a flash to the past: aerial over the sunny road in Iran, the army truck driving
  { id: 'n1942', html(w, s) { woCaptions(w, s); woFade(w, s.t0, s.t0 + 0.35, 1, 0, '#fff'); woBig(w, 'TODO COMENZÓ EN', '1942', woK(s, 'n1942'), 560, '#ffd45a', 0, 80); },
    fn(t, u, s) { woSky('desert'); WO.truck.position.set(WO_IR[0] - 1.4, 0, p3Lerp(30, 8, u)); woDust(t, [WO.truck.position.x, 0, WO.truck.position.z - 3], 3, 2); woCam(t, woIr(-14, 18, 40), woIr(-6, 7, 22), woIr(0, 0, 10), woIr(-1, 1, 8), u, 44, 40); } },
  // "Unos soldados polacos, de paso por Irán, le compraron a un niño un osezno huérfano": the soldiers by the truck, a boy holding a little cub, the exchange
  { id: 'iran', html(w, s) { woCaptions(w, s); woTag(w, 'IRÁN', woK(s, 'ir'), 1180, '#2a5aa8', '#fff', woK(s, 'osezno') - 0.1); woTag(w, 'UN OSEZNO HUÉRFANO', woK(s, 'osezno'), 1180, '#e8c04a'); },
    fn(t, u, s) { woSky('desert'); WO.truck.position.set(WO_IR[0] - 5.5, 0, 3); const kn = woE(t, woK(s, 'nino'), 0.6), ko = woE(t, woK(s, 'osezno'), 0.6);
      woAt(WO.piotr, woIr(1.3, 0, 6.8 - kn * 0.4), -1.3, { t, walk: kn > 0 && kn < 1 ? 1 : 0, smile: 0.6, aR: [0.9 * ko, 0.15, 0.5] }); woAt(WO.mates[0], woIr(-0.6, 0, 8.4), 0.5, { t, smile: 0.4 }); woAt(WO.mates[1], woIr(-1.6, 0, 7.6), 0.9, { t, smile: 0.5, aL: [0.4, 0.2, 0.6] });
      woAt(WO.boy, woIr(0.1, 0, 6.3), 0.6, { t, smile: 0.4, aR: [1.0, 0.1, 0.8], aL: [1.0, 0.1, 0.8] }); WO.boy.updateMatrixWorld(true); WO_V.set(0, 1.05, 0.32).applyMatrix4(WO.boy.matrixWorld);
      woAt(WO.cub, [WO_V.x + ko * 0.25, WO_V.y - 0.25 + ko * 0.1, WO_V.z], 0.6 + ko * -1.4, { t, sit: 1, head: [0.2, 0.3 * Math.sin(t), 0], happy: ko });
      woCam(t, woIr(-1.0, 1.6, 13.5), woIr(0, 1.3, 11.2), woIr(0.2, 1.1, 6.6), woIr(0.4, 0.9, 6.4), u, 40, 34); woFocus([WO_V.x, WO_V.y, WO_V.z], 0.28, 0.7); } },
  // "Le pusieron Wojtek, lo criaron con leche en una botella": Piotr sits with the cub in his arms and feeds him from a bottle; close-up of the cub's face
  { id: 'wojtek', html(w, s) { woCaptions(w, s); woBig(w, 'LE PUSIERON', 'WOJTEK', woK(s, 'name'), 560, '#ffd45a', woK(s, 'leche') - 0.1, 84); woTag(w, 'LECHE EN BOTELLA', woK(s, 'leche'), 1180, '#f4f2ea', '#141210'); },
    fn(t, u, s) { woSky('camp'); const P = woCp(-2.0, 0, 4.0); woAt(WO.piotr, P, 0.4, { t, sit: 1, smile: 0.8, aL: [1.0, 0.25, 1.2], aR: [1.3, 0.1, 1.5], head: [0.4, 0, 0] });
      WO.piotr.updateMatrixWorld(true); WO_V.set(0, 0.75, 0.32).applyMatrix4(WO.piotr.matrixWorld); const c: Vec3 = [WO_V.x, WO_V.y, WO_V.z]; woAt(WO.cub, c, 0.4 + Math.PI / 2, { t, lie: 1, head: [-0.5, -0.5, 0], happy: 0.6, lids: 0.4 });
      WO.milk.visible = true; WO_V.set(0.05, 0.9, 0.5).applyMatrix4(WO.piotr.matrixWorld); WO.milk.position.copy(WO_V); WO.milk.rotation.set(-1.9, 0.4, 0); WO.cub.updateMatrixWorld(true); const h = woHeadW(WO.cub);
      woLook(woOrbit(h, 0.8 + u * 0.5, 2.7 - u * 0.3, 1.1), h, 36, t); woFocus(h, 0.22, 1); woSpot(h, 18, [1, 1.4, 1], 0.5, '#ffd9a8'); woDust(t, h, 1.5, 1.5); } },
  // "y se volvió uno más del grupo": the camp at dusk around the fire: the grown bear sits among the soldiers, they laugh; an orbit
  { id: 'grupo', html(w, s) { woCaptions(w, s); woTag(w, 'UNO MÁS DEL GRUPO', woK(s, 'grupo'), 1180); },
    fn(t, u, s) { woSky('dusk'); const F = woCp(-2.5, 0, 2.5); woAt(WO.bear, woCp(-1.4, 0, 3.6), 0.5, { t, sit: 1, happy: 0.6, head: [0, 0.3 * Math.sin(t * 0.8), 0] });
      woAt(WO.piotr, woCp(-3.6, 0, 3.4), 1.9, { t, sit: 1, smile: 1, aR: [0.6 + Math.max(0, Math.sin(t * 3)) * 0.4, 0.2, 0.6] }); WO.mates.forEach((m: any, i: number) => woAt(m, woCp(-3.2 + i * 1.7, 0, 1.2 + i * 0.2), 0.3 - i * 0.6, { t, sit: 1, smile: 0.8, head: [0, 0, 0.1 * Math.sin(t * 4 + i)] }));
      woLook(woOrbit(F, 0.2 + u * 0.8, 5.2, 2.2 - u * 0.6), [F[0], 0.8, F[2]], 40, t); } },
  // "Luchaba con ellos por diversión": on his hind legs he wrestles a laughing soldier, playful swipes; fast moves
  { id: 'lucha', html(w, s) { woCaptions(w, s); woTag(w, 'POR DIVERSIÓN', woK(s, 'lucha') + 0.3, 1180, '#e8c04a'); },
    fn(t, u, s) { woSky('camp'); const C = woCp(2.0, 0, 4.2); woAt(WO.bear, [C[0] - 0.5, 0, C[2]], Math.PI / 2, { t, stand: 1, play: 1, happy: 0.8, head: [0, 0, 0.2 * Math.sin(t * 6)] });
      woAt(WO.mates[0], [C[0] + 0.55, 0, C[2]], -Math.PI / 2, { t, lean: 0.25, smile: 1, open: 0.4, aR: [1.4 + Math.sin(t * 6) * 0.3, 0.2, 0.4], aL: [1.4 + Math.cos(t * 6) * 0.3, 0.2, 0.4], legsL: [-0.3, 0, 0.2], legsR: [0.25, 0, 0.1] });
      woAt(WO.piotr, [C[0] - 1.4, 0, C[2] + 1.6], 2.5, { t, smile: 1, open: 0.3, aR: [2.6, 0.3, 0.2] }); woLook(woOrbit([C[0], 1.2, C[2]], -0.6 + u * 1.2, 4.8, 0.5), [C[0], 1.2, C[2]], 38, t, 0, 0.015); } },
  // "se robaba la comida": he grabs a loaf from the table and trots off with it; the cook turns around
  { id: 'comida', html(w, s) { woCaptions(w, s); },
    fn(t, u, s) { woSky('camp'); const T = WO.table.position, kr = woE(t, woK(s, 'roba'), 0.3); const p: Vec3 = [T.x - 1.2 - kr * u * 2.2, 0, T.z + 1.3 + kr * u * 1.2]; woAt(WO.bear, p, kr > 0.5 ? -1.9 : -0.2, { t, walk: kr > 0.5 ? 1 : 0, head: [0.3 * (1 - kr), 0, 0], happy: kr });
      WO.loaf.visible = true; if (kr > 0.3) { WO.bear.updateMatrixWorld(true); WO.bear.jaw.getWorldPosition(WO_V); WO.loaf.position.set(WO_V.x, WO_V.y - 0.05, WO_V.z); } else WO.loaf.position.set(T.x - 0.9, 0.9, T.z - 0.1);
      woAt(WO.mates[1], [T.x + 1.0, 0, T.z - 0.9], -0.6 - kr * 1.2, { t, worry: kr, open: kr * 0.6, aR: [1.2 * kr, 0.3, 0.4] }); woCam(t, [T.x - 5.8, 1.7, T.z + 1.2], [T.x - 6.4, 1.5, T.z + 3.8], [T.x - 1.1, 0.8, T.z + 0.8], [p[0], 0.8, p[2]], u, 40, 38); } },
  // "y hasta le encantaba la cerveza": sitting on his haunches, he drinks from a bottle; the soldiers laugh
  { id: 'cerveza', html(w, s) { woCaptions(w, s); woTag(w, '¡CERVEZA!', woK(s, 'beer'), 1180, '#e8a02a', '#141210'); },
    fn(t, u, s) { woSky('dusk'); const B = woCp(-1.2, 0, 3.4); woAt(WO.bear, B, 0.5, { t, sit: 1, drink: 1, happy: 0.7, lids: 0.4 }); WO.beer.visible = true; WO.bear.updateMatrixWorld(true); WO.bear.jaw.getWorldPosition(WO_V); WO.beer.position.set(WO_V.x + 0.05, WO_V.y + 0.05, WO_V.z + 0.1); WO.beer.rotation.set(-2.2, 0.5, 0);
      WO.mates.forEach((m: any, i: number) => woAt(m, woCp(0.2 + i * 1.1, 0, 4.4 - i * 0.6), -1.6 + i * 0.2, { t, smile: 1, open: 0.3 + 0.2 * Math.sin(t * 8 + i), aR: [0.5, 0.2, 1.2] })); const h = woHeadW(WO.bear);
      woCam(t, [h[0] - 1.6, h[1] + 0.3, h[2] + 2.6], [h[0] - 1.0, h[1] + 0.1, h[2] + 2.3], h, h, u, 36, 32); woFocus(h, 0.24, 0.8); woSpot(h, 14, [1.2, 1, 1], 0.6, '#ffb070'); } },
  // "Pero había un problema": the port; the huge ship looms over the quay; a slow push, cold light
  { id: 'problema', html(w, s) { woCaptions(w, s); },
    fn(t, u, s) { woSky('port'); WO.st.grade.uniforms.uGray.value = 0.2; woAt(WO.bear, woPt(-3, 0, 9.4), Math.PI, { t, head: [-0.4, 0, 0] }); woAt(WO.piotr, woPt(-2, 0, 9.6), Math.PI, { t, head: [-0.3, 0, 0] });
      woCam(t, woPt(-1.0, 1.2, 15.5), woPt(-1.6, 1.3, 13.8), woPt(-3, 3, 0), woPt(-3, 3.4, 0), u, 50, 46); } },
  // "El ejército no dejaba subir animales al barco que los llevaba a Italia": at the gangway, the officer raises his hand: no animals
  { id: 'barco', html(w, s) { woCaptions(w, s); woStamp(w, 'PROHIBIDO ANIMALES', woK(s, 'no') + 0.2, 1140, '#ff5a4a', 72); woTag(w, 'RUMBO A ITALIA', woK(s, 'italia'), 1260, '#2a5aa8', '#fff', 0, 56); },
    fn(t, u, s) { woSky('port'); const kn = woE(t, woK(s, 'no'), 0.3); woAt(WO.officer, woPt(-3, 0, 5.8), 0, { t, aR: [1.6 * kn, 0.2, 0], worry: kn, head: [0, 0.15 * Math.sin(t * 6) * kn, 0] });
      woAt(WO.bear, woPt(-3, 0, 8.0 - (1 - woE(t, s.t0, 1.4)) * -1.5), Math.PI, { t, walk: 1 - kn, head: [0, 0, 0.2 * kn] }); woAt(WO.piotr, woPt(-1.9, 0, 8.2), Math.PI + 0.3, { t, worry: kn, aR: [0.6 * kn, 0.3, 0.6] });
      woCam(t, woPt(1.6, 1.6, 10), woPt(0.4, 1.5, 8.6), woPt(-2.8, 1.6, 6.4), woPt(-3, 1.7, 6.0), u, 38, 32); woFocus(woHeadW(WO.officer), 0.26, 0.6); } },
  // "La solución? Lo alistaron como soldado, con nombre, número y rango oficial": the office tent: the form fills in, the stamp comes down; he wears the cap
  { id: 'alistaron', html(w, s) { woCaptions(w, s); woTag(w, '¿LA SOLUCIÓN?', woK(s, 'sol'), 1180, '#e8c04a', '#141210', woK(s, 'alista') - 0.05);
      woTag(w, 'NOMBRE', woK(s, 'nombre'), 1000, '#f4f2ea', '#141210', 0, 56, 2); woTag(w, 'NÚMERO', woK(s, 'numero'), 1100, '#f4f2ea', '#141210', 0, 56, -2); woTag(w, 'RANGO', woK(s, 'rango'), 1200, '#e8c04a', '#141210', 0, 56, 2); woFlash(w, woK(s, 'rango'), 0.3); },
    fn(t, u, s) { woSky('tent'); const ka = woK(s, 'alista'), kr = woK(s, 'rango'); WO.paperT.paint(p3Clamp((t - ka) / (kr - ka)) * 0.75 + (t > kr ? 0.25 : 0));
      woAt(WO.officer, woOf(0, 0, -1.45), 0, { t, sit: 1, aR: [0.9, 0.1, 0.7 + Math.sin(t * 9) * 0.08 * (t < kr ? 1 : 0)], smile: t > kr ? 0.6 : 0, head: [0.4, 0, 0] });
      const sk = woE(t, kr - 0.25, 0.2) * (1 - woE(t, kr, 0.3)); WO.stamp.visible = true; WO.stamp.position.set(...woOf(0.25, 0.86 + (1 - sk) * 0.25, -0.25));
      woAt(WO.bear, woOf(0.2, 0, 1.0), Math.PI, { t, sit: 1, happy: t > kr ? 1 : 0.3, head: [0.15, 0.1 * Math.sin(t), 0] }); WO.capB.visible = t > kr; WO.bear.updateMatrixWorld(true); WO.bear.head.getWorldPosition(WO_V); WO.capB.position.set(WO_V.x, WO_V.y + 0.19, WO_V.z); WO.capB.rotation.set(0, Math.PI, 0.15);
      if (t < kr - 0.3) woCam(t, woOf(0.55, 1.5, 0.4), woOf(0.35, 1.3, 0.1), woOf(0.1, 0.8, -0.4), woOf(0.1, 0.8, -0.4), p3Clamp((t - s.t0) / (kr - s.t0)), 36, 30);
      else { const h = woHeadW(WO.bear); woCam(t, [h[0] + 0.6, h[1] + 0.1, h[2] - 1.8], [h[0] + 0.3, h[1] + 0.05, h[2] - 1.5], h, h, woE(t, kr - 0.3, 0.6), 34, 30); woFocus(h, 0.22, 0.9); woSpot(h, 18, [0.4, 1.2, -1.2], 0.5, '#ffd9a8'); } } },
  // "En la batalla de Montecassino, Wojtek vio a sus compañeros cargar munición": back in the smoke; he sits and watches the line of men carrying crates
  { id: 'cassino', html(w, s) { woCaptions(w, s); woBig(w, 'MONTECASSINO', '1944', woK(s, 'mc'), 560, '#ffd45a', woK(s, 'vio') + 0.6, 80); woFlash(w, woK(s, 'mc'), 0.4, '#ffd0a0'); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 1, [woK(s, 'mc')]); woLine(t, 4); woAt(WO.bear, [-1.6, 0, 1.2], 2.6, { t, sit: 1, head: [0.1, -0.5 + 0.7 * woE(t, woK(s, 'vio'), 1.5), 0] }); const h = woHeadW(WO.bear);
      if (t < woK(s, 'vio')) woCam(t, [6, 6, 12], [3, 3, 8], [0, 1, -6], [-1, 1, -2], p3Clamp((t - s.t0) / (woK(s, 'vio') - s.t0)), 44, 40);
      else woCam(t, [h[0] - 1.2, h[1] + 0.1, h[2] + 1.8], [h[0] - 0.8, h[1] + 0.05, h[2] + 1.5], [h[0] + 1.6, 1.1, h[2] - 1.5], [h[0] + 2.4, 1.2, h[2] - 3.5], p3Clamp((t - woK(s, 'vio')) / (s.t1 - woK(s, 'vio'))), 34, 36); woFocus(h, 0.24, 0.5); } },
  // "y empezó a ayudar": he rises onto his hind legs and lifts a crate from the stack (a heroic low angle)
  { id: 'ayudar', html(w, s) { woCaptions(w, s); woFlash(w, woK(s, 'ayuda'), 0.3, '#ffd0a0'); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 0.8); woLine(t, 3, 0.3); const k = woE(t, s.t0, 0.8); const p: Vec3 = [2.6, 0, 2.0]; woAt(WO.bear, p, -Math.PI / 2 + 0.3, { t, stand: k, carry: k });
      const c = WO.crates[0]; c.visible = true; WO.bear.updateMatrixWorld(true); WO_V.set(0, 1.55 * k + 0.5 * (1 - k), 0.42).applyMatrix4(WO.bear.matrixWorld); c.position.copy(WO_V); c.rotation.set(0, -Math.PI / 2, 0);
      woCam(t, [p[0] - 2.2, 0.3, p[2] + 3.6], [p[0] - 1.6, 0.25, p[2] + 2.6], [p[0], 1.4, p[2]], [p[0], 1.9, p[2]], u, 40, 36); woSpot([p[0], 1.6, p[2]], 30, [-1.5, 2, 2], 0.6, '#ffd0a0'); } },
  // "Caja tras caja, sin miedo a las explosiones": he walks crates up the line among the soldiers, explosions behind; tracking shots
  { id: 'caja', html(w, s) { woCaptions(w, s); woTag(w, 'CAJA TRAS CAJA', woK(s, 'c1'), 1180, '#e8c04a', '#141210', woK(s, 'miedo') - 0.05); woStamp(w, 'SIN MIEDO', woK(s, 'miedo'), 1140, '#ffd45a', 96); woFlash(w, woK(s, 'miedo'), 0.4, '#ffd0a0'); },
    fn(t, u, s) { woSky('battle'); woBattle(t, 1, [woK(s, 'c2'), woK(s, 'miedo')]); woLine(t, 3, 0.6); const p = WO_PATH(woFr(u * 0.9 + 0.1)); woCarry(t, p, Math.PI, 1, 0);
      if (t < woK(s, 'c2')) woLook([p[0] - 1.6, 0.6, p[2] + 2.2], [p[0], 1.5, p[2] - 0.6], 38, t); else if (t < woK(s, 'miedo')) woLook([p[0] + 2.4, 1.4, p[2] - 1.0], [p[0], 1.4, p[2]], 36, t, 0, 0.01);
      else woLook([p[0] + 0.8, 1.7, p[2] - 3.0], [p[0], 1.7, p[2]], 34, t, 0, 0.03 * (1 - woE(t, woK(s, 'miedo'), 0.6))); woFocus([p[0], 1.6, p[2]], 0.28, 0.6); woSpot([p[0], 1.6, p[2]], 20, [0, 2, -2], 0.6, '#ffb070'); } },
  // "Desde entonces, el símbolo de su unidad fue un oso cargando un proyectil": the golden badge turns in a beam of light
  { id: 'simbolo', html(w, s) { woCaptions(w, s); woTag(w, 'EL SÍMBOLO DE SU UNIDAD', woK(s, 'sim'), 1220, '#e8c04a', '#141210', 0, 58); },
    fn(t, u, s) { woSky('tent'); WO.st.scene.environmentIntensity = 0.5; WO.badge.visible = true; WO.badge.position.set(...woOf(0, 1.7, 1.2)); WO.badge.rotation.set(0.05 * Math.sin(t), -0.9 + u * 1.1, 0); WO.badge.scale.setScalar(0.9 + 0.1 * woE(t, s.t0, 0.6));
      woSpot(woOf(0, 1.7, 1.2), 40, [1, 1.5, 2], 0.4, '#fff0d0'); woDust(t, woOf(0, 1, 1.2), 1.5, 2); woCam(t, woOf(0.8, 1.9, 3.8), woOf(0, 1.75, 3.0), woOf(0, 1.7, 1.2), woOf(0, 1.7, 1.2), u, 36, 32); } },
  // "y terminó sus días tranquilo en un zoológico de Escocia": the green enclosure; the old bear lies by the pond, visitors at the fence
  { id: 'escocia', html(w, s) { woCaptions(w, s); woTag(w, 'ZOOLÓGICO DE ESCOCIA', woK(s, 'zoo'), 1180, '#3a8a4a', '#fff'); woFade(w, s.t0, s.t0 + 0.3, 1, 0, '#fff'); },
    fn(t, u, s) { woSky('zoo'); woAt(WO.bear, woZo(0.5, 0, -1.6), 0.6, { t, lie: 1, happy: 0.5, lids: 0.5, head: [0.2, 0.3 * Math.sin(t * 0.5), 0] }); woAt(WO.visitors[0], woZo(-1.5, 0, 6.8), Math.PI, { t, smile: 0.6, aR: [1.4, 0.2, 0.3] }); woAt(WO.visitors[1], woZo(-0.8, 0, 6.7), Math.PI, { t, smile: 0.8 });
      woCam(t, woZo(-5, 4, 9), woZo(-2, 2, 5), woZo(0, 0.6, -1), woZo(0.4, 0.6, -1.6), u, 42, 38); woDust(t, woZo(0.5, 0.2, -1.6), 3, 2); } },
  // "¿Conocías esta historia? Sígueme para más historias increíbles.": the bear lifts his head to us; the camera rises over the zoo in golden light
  { id: 'final', html(w, s) { woCaptions(w, s); woBig(w, '¿CONOCÍAS', 'ESTA HISTORIA?', woK(s, 'q'), 560, '#ffd45a', woK(s, 'sigue') - 0.1, 84); woTag(w, 'SÍGUEME PARA MÁS', woK(s, 'sigue'), 1180, '#d9302a', '#fff'); },
    fn(t, u, s) { woSky('zoo', 'camp', u); woAt(WO.bear, woZo(0.5, 0, -1.6), 0.6, { t, sit: woE(t, s.t0, 1), happy: 0.8, head: [0, -0.3, 0] }); const h = woHeadW(WO.bear);
      woCam(t, [h[0] + 0.5, h[1], h[2] + 2.0], woZo(3, 9, 12), h, woZo(0, 0.5, -1.5), u, 34, 44); woFocus(h, 0.24, 0.8 * (1 - u)); woSpot(h, 16 * (1 - u), [1, 1.4, 1.6], 0.5, '#ffd9a8'); } },
];
woShots(WO_SHOTS, (t, u, shot, s) => { woRest(t); shot.fn(t, u, s); });
