// D. B. Cooper — the scenes: each one only poses the world (world-cartoon.ts) at time t, plus HTML signs on top.
const dbEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const dbPill = (bg: string, fg: string, txt: string, size = 110) => `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:-2px;background:${bg};color:${fg};padding:16px 38px 20px;border-radius:20px;box-shadow:0 12px 0 rgba(0,0,0,0.5);border:6px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const dbBoxH = (w: World, top: number, inner: string) => dbEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0`, inner);
const dbTag = (w: World, txt: string, at: number, bg = '#ffd23a', fg = '#15161c', top = 1330, until = 0, size = 96, rot = -3) => {
  const b = dbBoxH(w, top, dbPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const dbStamp = (w: World, txt: string, at: number, top = 1200, col = '#ff2b3b', size = 128, until = 0) => {
  const b = dbEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:2px;color:${col};border:12px solid ${col};border-radius:18px;padding:10px 34px 16px;background:rgba(10,10,14,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.18, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
const dbFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => {
  const f = dbEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.35 }, at + 0.04);
};
const dbBig = () => { if (document.getElementById('db-style')) return; const st = document.createElement('style'); st.id = 'db-style';
  st.textContent = '.label { font-size: 40px !important; padding: 12px 30px !important; top: 172px !important; border: 4px solid #0b0b0f; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

type DbShot = { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void };
const dbShots = (list: DbShot[]) => {
  let st: any = null; const out: Record<string, any> = {};
  for (const shot of list) out[shot.id] = { build(w: World) {
    const stg = st = st || dbInit(w); w.present = () => stg.render(); dbBig(); if (shot.html) shot.html(w, w.s);
    return (t: number) => { stg.tick(t); dbRest(t); shot.fn(t, CT.clamp01((t - w.s.t0) / (w.s.t1 - w.s.t0)), w.s); };
  } };
  defineVisuals(out);
};

// ---- shared poses
const DB_FL = DB_FOR[0] - 40;                 // the flight line (x) over the forest, away from the river
const dbParked = (t: number, stair = 0.75) => { const P = DB.plane; P.visible = true; P.position.set(0, 3.6, -8); P.rotation.set(0, DB_PI / 2, 0); P.pose({ stair, t, gear: 1 }); };
const DB_STAIR_FOOT: DbV3 = [-21.3, 0, -8];
const dbCoop = (st: any, at: DbV3, front: any, extra: any = {}) => { st.person({ id: 1, who: DB_COOPER, at, front, ...extra }); if (!extra.walk) dbShadesOn(st, at, extra.scale ?? 1, front.mode === 'sit'); };
const dbAtt = (st: any, at: DbV3, front: any, extra: any = {}) => st.person({ id: 3, who: DB_ATT, at, front, ...extra });
const dbPaxCabin = (st: any) => { const c = DB_CAB[0]; [[-1.45, 2.3], [-0.95, 3.6], [-1.45, 4.9], [0.95, 4.9], [-0.95, 6.2], [1.45, 7.5]].forEach(([x, z], i) =>
  st.person({ id: 30 + i, who: dbPax(i), at: [c + x, 0, z], front: { mode: 'sit', expr: i % 2 ? 'neutral' : 'smile_closed', look: x < 0 ? 1 : -1 } })); };
const dbCabLook = (st: any, pos: DbV3, tgt: DbV3, fov = 42, roll = 0) => st.look([DB_CAB[0] + pos[0], pos[1], pos[2]], [DB_CAB[0] + tgt[0], tgt[1], tgt[2]], fov, roll);
const DB_SEAT: DbV3 = [DB_CAB[0] + 0.45, 0, 1.15];
const dbFly = (t: number, z: number, stair = 0, bank = -0.06) => { const P = DB.plane2; P.visible = true; P.position.set(DB_FL, 70, z); P.rotation.set(0.04, 0, bank + 0.02 * Math.sin(t * 1.3)); P.pose({ stair, t, gear: 0, land: 0.7 }); };
const dbClouds = (st: any, c: DbV3, n = 8, spread = 90, w = 70) => { for (let i = 0; i < n; i++) dbCloudCard(st, i, [c[0] + (dbH(i * 1.7) - 0.5) * spread, c[1] + (dbH(i * 2.3) - 0.5) * 22, c[2] - 40 - dbH(i * 3.1) * 90], w * (0.7 + dbH(i) * 0.6)); };
const dbHeart = (g: CanvasRenderingContext2D) => { g.fillStyle = '#ff4f8a'; g.strokeStyle = '#1b1b1b'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 220); g.bezierCurveTo(10, 140, 20, 30, 90, 40); g.bezierCurveTo(115, 44, 128, 70, 128, 80); g.bezierCurveTo(128, 70, 141, 44, 166, 40); g.bezierCurveTo(236, 30, 246, 140, 128, 220); g.fill(); g.stroke(); };
const dbSerial = (g: CanvasRenderingContext2D) => { dbBill(g, false); g.fillStyle = '#1b1b1b'; g.fillRect(70, 96, 180, 40); g.fillStyle = '#7fff9a'; g.font = `900 30px ${DB_FONT}`; g.textAlign = 'center'; g.fillText('L 0471 9283 A', 160, 126); };
const dbMoneyRain = (st: any, t: number, c: DbV3, k: number, n = 16, R = 1.6) => { for (let i = 0; i < n; i++) { const ph = dbFr(dbH(i) + t * (0.35 + dbH(i + 5) * 0.3)), a = i * 2.39996 + t * 0.8;
  if (k <= 0) return; dbCard(st, 'db-bill', 320, 160, [c[0] + Math.cos(a) * R * (0.4 + dbH(i + 2)), c[1] + 2.6 - ph * 2.6 * k, c[2] + Math.sin(a) * R * (0.4 + dbH(i + 3))], 0.32, (g) => dbBill(g), false, t * 3 + i); } };
const dbChuteCard = (st: any, at: DbV3, open: number, size = 5) => { const k = Math.round(dbC(open) * 8) / 8; dbCard(st, 'db-chute' + k, 512, 512, [at[0], at[1] + 1.2 + 2.2 * k, at[2]], 1.2 + (size - 1.2) * k, dbChute(k)); };

const dbScene = (id: string) => (SCENES.scenes as any[]).find((x) => x.id === id) as Scene;
const DB_FLY_T0 = dbScene('aire').t0, DB_SALTA_KEY = dbK(dbScene('salta'), 'salta');
const dbZFly = (t: number) => (t - DB_FLY_T0) * 18;
const DB_JZ = dbZFly(DB_SALTA_KEY) - 19.6;
const dbFall = (t: number, sa: number, jz: number) => { const dt = Math.max(0, t - sa), ff = Math.min(dt, 2);
  let y = 66.3 + 1.5 * ff - 4.9 * ff * ff; if (dt > 2) y -= 8 * (dt - 2);
  return { p: [DB_FL, Math.max(0, y), jz + 8 * (1 - Math.exp(-dt * 1.2))] as DbV3, open: dbE(dbR(t, sa + 1.9, sa + 2.4)) }; };
dbShots([
  // HOOK: the airliner thunders over the camera in the storm from frame 0
  { id: 'hook', html(w, s) { const b = dbBoxH(w, 1290, dbPill('#ffd23a', '#15161c', '1971', 150) + dbPill('#e5484d', '#ffffff', 'CASO SIN RESOLVER', 84));
      w.tl.fromTo(b, { scale: 1.3, opacity: 1, rotation: -6 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, 0);
      w.tl.to(b, { opacity: 0, duration: 0.3 }, s.t1 - 0.4); dbFlash(w, 0.5, 0.45, '#c8d6ff'); dbFlash(w, dbK(s, 'y1971'), 0.5, '#c8d6ff'); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [0, -1], az: 40, el: 30 });
      const z = dbL(-34, 4, dbE(u * 0.95)); dbFly(t, z, 0, -0.1 + 0.08 * u);
      st.look([DB_FL + dbL(7, 4, u), dbL(61, 62.5, u), 14], [DB_FL + 0.5, dbL(68, 71, u), z + dbL(4, 10, u)], dbL(48, 62, u), dbL(-6, 6, u));
      dbClouds(st, [DB_FL, 74, 0], 8); dbRain(t, [DB_FL + 5, 56, 8], 1, 14, 18);
      dbLightning(st, t, 0.5, [DB_FL - 30, 85, -120], 90); dbLightning(st, t, dbK(s, 'y1971'), [DB_FL + 40, 85, -140], 90); } },
  // PORTLAND (golden): crane down from the tower to the man in the dark suit
  { id: 'portland', fn(t, u, s) { const st = DB.st; st.light('golden', { view: [-0.4, -1], az: 20, el: 9 }); dbParked(t, 0.75);
      const x = dbL(-2, -8.5, u), k = dbE(dbR(t, s.t0, dbK(s, 'hombre') + 0.4));
      dbCoop(st, [x, 0, 7], { mode: 'stand', expr: 'neutral' }, { walk: [-1, 0], side: { mode: 'march', phase: CT.walkPhase(t, 1.1), expr: 'neutral' } });
      st.person({ id: 40, who: dbPax(2), at: [6, 0, 2], front: { mode: 'stand', expr: 'neutral' }, walk: [1, 0], side: { mode: 'march', phase: CT.walkPhase(t + 0.4, 1.1) } });
      st.look([dbL(14, x + 2.5, k), dbL(26, 1.7, k), dbL(40, 14, k)], [dbL(-6, x - 0.5, k), dbL(4, 1.2, k), dbL(-12, 6.5, k)], dbL(46, 38, k), 3 * k);
      if (t > dbK(s, 'corbata') - 0.3) st.dof(10, [x, 1.6, 7]); } },
  // TICKET HALL: pays cash; the ticket pops: $18.52
  { id: 'boleto', html(w, s) { dbTag(w, '$18.52 EN EFECTIVO', dbK(s, 'precio'), '#3fc47a', '#15161c', 1360, 0, 92); },
    fn(t, u, s) { const st = DB.st, h = DB_HALL; st.light('golden', { view: [0, -1], az: 30, el: 12 });
      st.person({ id: 2, who: DB_CLERK, at: [h[0] + 0.6, 0, h[2] - 4], front: { mode: 'stand', expr: t > dbK(s, 'precio') ? 'grin' : 'smile', look: -1 } });
      dbCoop(st, [h[0] - 0.7, 0, h[2] - 0.7], { mode: 'stand', expr: 'neutral', look: 1 });
      const bk = dbE(dbR(t, dbK(s, 'boleto'), dbK(s, 'boleto') + 0.4));
      if (bk > 0) dbCard(st, 'db-ticket', 640, 320, [h[0] + 0.2, dbL(1.3, 1.75, bk), h[2] - 1.5 + 0.6 * bk], dbL(0.2, 1.05, bk), dbTicket);
      st.look([h[0] + dbL(2.6, 1.6, u), 1.75, h[2] + dbL(5.6, 4.2, u)], [h[0] - 0.1, 1.45, h[2] - 1.8], 40, 2); } },
  // NAME: push-in on his face, DAN COOPER
  { id: 'nombre', html(w, s) { dbTag(w, 'DAN COOPER', dbK(s, 'dan'), '#ffffff', '#15161c', 1380, 0, 118); dbFlash(w, dbK(s, 'dan'), 0.25); },
    fn(t, u, s) { const st = DB.st, h = DB_HALL; st.light('golden', { view: [0, -1], az: 35, el: 12 });
      dbCoop(st, [h[0] - 0.7, 0, h[2] - 0.7], { mode: 'stand', expr: t > dbK(s, 'dan') ? 'smile_closed' : 'neutral', headTilt: -3 });
      st.look([h[0] - 0.4, 1.62, h[2] + dbL(2.9, 1.9, dbE(u))], [h[0] - 0.7, 1.45, h[2] - 0.7], 36, -3); st.dof(14, [h[0] - 0.7, 1.5, h[2] - 0.7]); } },
  // CABIN: walks the aisle, sits in the last row; bourbon
  { id: 'sube', fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 80, el: 40 }); dbPaxCabin(st);
      const sitAt = s.t0 + 1.9, k = dbR(t, s.t0, sitAt), z = dbL(8.5, 1.4, k), x = t < sitAt ? DB_CAB[0] : DB_SEAT[0];
      if (t < sitAt) st.person({ id: 1, who: DB_COOPER, at: [x, 0, z], front: { mode: 'stroll', phase: CT.walkPhase(t, 1.1), expr: 'neutral', prop: ['box', '#5a3a22', 0] } });
      else dbCoop(st, DB_SEAT, { mode: 'sit', expr: 'neutral' });
      if (t < sitAt) dbShadesOn(st, [x, 0, z]);
      if (t > dbK(s, 'bourbon') - 0.1) { DB.glass.visible = true; DB.glass.position.set(DB_SEAT[0] + 0.3, 0.86, DB_SEAT[2] + 0.25); st.effect('burst', [DB_SEAT[0] + 0.3, 1.05, DB_SEAT[2] + 0.3], 0.4, dbR(t, dbK(s, 'bourbon'), dbK(s, 'bourbon') + 0.5)); }
      dbCabLook(st, [dbL(-0.5, -0.2, u), 1.95, dbL(10.5, 5.0, dbE(u))], [0.15, 1.0, dbL(5, 1.3, dbE(k))], 44, 0); } },
  // the note to the flight attendant
  { id: 'nota', fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 80, el: 40 }); dbPaxCabin(st);
      const no = dbK(s, 'nota'), ak = dbE(dbR(t, s.t0, s.t0 + 1.2));
      dbCoop(st, DB_SEAT, { mode: 'sit', expr: 'neutral', look: -1 });
      dbAtt(st, [DB_CAB[0] - 0.1, 0, dbL(4.2, 2.3, ak)], { mode: 'stand', expr: 'smile', look: 1 }, ak < 1 ? { walk: [0, -1], front: { mode: 'stroll', phase: CT.walkPhase(t, 1.1), expr: 'smile' } } : {});
      const nk = dbE(dbR(t, no - 0.4, no + 0.3)); dbCard(st, 'db-note', 400, 280, [DB_SEAT[0] + dbL(0.05, -0.4, nk), dbL(1.0, 1.3, nk), DB_SEAT[2] + dbL(0.35, 1.0, nk)], 0.28, dbNote);
      DB.glass.visible = true; DB.glass.position.set(DB_SEAT[0] + 0.3, 0.86, DB_SEAT[2] + 0.25);
      dbCabLook(st, [dbL(1.5, 1.3, u), 2.1, dbL(5.4, 4.8, u)], [0.15, 1.05, 1.7], 42, 2); } },
  // she pockets it, thinks it's a phone number: a heart pops
  { id: 'telefono', fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 80, el: 40 }); dbPaxCabin(st);
      const te = dbK(s, 'telefono');
      dbCoop(st, DB_SEAT, { mode: 'sit', expr: 'neutral', look: -1 });
      dbAtt(st, [DB_CAB[0] - 0.1, 0, 2.3], { mode: 'stand', expr: t > te ? 'smile_closed' : 'smile', headTilt: t > te ? 6 : 0, look: 1 });
      if (t > te - 0.1) { const hk = dbE(dbR(t, te - 0.1, te + 0.35)); dbCard(st, 'db-heart', 256, 256, [DB_CAB[0] - 0.4, 2.2 + 0.2 * hk, 2.4], 0.4 * hk + 0.01, dbHeart); }
      DB.glass.visible = true; DB.glass.position.set(DB_SEAT[0] + 0.3, 0.86, DB_SEAT[2] + 0.25);
      dbCabLook(st, [dbL(1.4, 1.1, u), 1.95, dbL(6.0, 5.2, u)], [0.1, 1.3, 2.0], 42, -2); st.dof(10, [DB_CAB[0] - 0.1, 1.7, 2.3]); } },
  // he leans and whispers
  { id: 'susurra', fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 80, el: 40 });
      dbCoop(st, DB_SEAT, { mode: 'sit', expr: 'stern', look: -1, headTilt: dbL(0, -8, dbE(u)), tilt: dbL(0, -6, dbE(u)) });
      dbAtt(st, [DB_CAB[0] - 0.1, 0, 2.3], { mode: 'stand', expr: 'neutral', look: 1 });
      dbCabLook(st, [dbL(1.0, 0.85, u), dbL(1.45, 1.3, u), dbL(3.2, 2.3, dbE(u))], [0.45, 0.95, 1.15], 38, -3); st.dof(13, [DB_SEAT[0], 1.3, DB_SEAT[2]]); } },
  // "tengo una bomba": snap zoom on her shock
  { id: 'bomba', html(w, s) { dbFlash(w, dbK(s, 'bomba'), 0.5, '#ff2040'); dbStamp(w, '¿UNA BOMBA?', dbK(s, 'bomba'), 1250, '#ff2b3b', 120); },
    fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 80, el: 40 });
      const bo = dbK(s, 'bomba'), hit = t > bo, sh = hit && t < bo + 0.24 ? 0.04 * (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
      dbAtt(st, [DB_CAB[0] - 0.1, 0, 2.3], { mode: 'stand', expr: hit ? 'shock' : 'nervous', look: 1 });
      dbCoop(st, DB_SEAT, { mode: 'sit', expr: 'stern', look: -1 });
      const zk = dbE(dbR(t, bo, bo + 0.15));
      dbCabLook(st, [-0.6 + sh, 1.72 + sh, dbL(4.8, 4.4, u)], [-0.1, 1.45, 2.3], dbL(dbL(40, 36, u), 30, zk), 4 * zk);
      st.dof(12, [DB_CAB[0] - 0.1, 1.75, 2.3]); if (hit) st.effect('burst', [DB_CAB[0] - 0.4, 2.0, 2.4], 0.9, dbR(t, bo, bo + 0.5)); } },
  // the briefcase: red cylinders, wires
  { id: 'maletin', fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 70, el: 50 });
      const ab = dbK(s, 'abre'), ci = dbK(s, 'cilindros'), ok = dbR(t, ab, ab + 0.6);
      dbCoop(st, DB_SEAT, { mode: 'sit', expr: 'stern', look: 1 });
      DB.case.visible = true; DB.case.position.set(DB_SEAT[0] + 0.5, 0.52, DB_SEAT[2] + 0.05); DB.case.rotation.set(0, -0.3, 0); DB.case.pose(ok);
      const dive = dbE(dbR(t, ci - 0.8, ci + 0.3)), c = [DB_SEAT[0] + 0.5, 0.65, DB_SEAT[2] + 0.05] as DbV3;
      st.look([dbL(c[0] - 1.2, c[0] - 0.3, dive), dbL(1.9, 1.55, dive), dbL(c[2] + 2.4, c[2] + 1.15, dive)], [dbL(c[0] - 0.2, c[0], dive), dbL(1.0, 0.62, dive), c[2]], dbL(42, 40, dive), 3 * dive);
      if (t > ci) st.effect('creak', [c[0] + 0.2, 0.9, c[2] + 0.2], 0.35, dbR(t, ci, ci + 0.5)); } },
  // 200 mil dólares y 4 paracaídas
  { id: 'exigencias', html(w, s) { dbTag(w, '$200.000', dbK(s, 'dinero'), '#3fc47a', '#15161c', 1250, 0, 140); dbTag(w, '+ 4 PARACAÍDAS', dbK(s, 'paracaidas'), '#ffd23a', '#15161c', 1440, 0, 84, 3); },
    fn(t, u, s) { const st = DB.st; st.light('day', { view: [0, -1], az: 70, el: 50 });
      const di = dbK(s, 'dinero'), pa = dbK(s, 'paracaidas');
      dbCoop(st, DB_SEAT, { mode: 'sit', expr: t > di ? 'smile_closed' : 'stern' });
      dbMoneyRain(st, t, [DB_SEAT[0], 1.0, DB_SEAT[2] + 0.4], dbR(t, di - 0.2, di + 0.3), 18, 1.3);
      for (let i = 0; i < 4; i++) { const st0 = pa - 0.2 + i * 0.12, k = dbE(dbR(t, st0, st0 + 0.35)); if (k <= 0) continue;
        dbChuteCard(st, [DB_SEAT[0] - 1.1 + i * 0.75, dbL(3.0, 1.1, k), DB_SEAT[2] + 1.0], 0.6, 0.9); }
      dbCabLook(st, [dbL(0.6, 0.9, u), dbL(1.8, 2.2, u), dbL(4.0, 4.8, u)], [0.45, 0.95, 1.4], 44, dbL(-2, 2, u)); } },
  // SEATTLE night: the money handed over, passengers walk off in the rain
  { id: 'seattle', html(w, s) { dbTag(w, '36 PASAJEROS LIBRES', dbK(s, 'n36'), '#ffffff', '#15161c', 1360, 0, 84); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [0.4, -1], az: 50, el: 30 }); dbParked(t, 0.75);
      const en = dbK(s, 'entrega'), ba = dbK(s, 'bajar'), f = DB_STAIR_FOOT;
      const ak = dbE(dbR(t, s.t0, en)); st.person({ id: 10, who: dbAgent(0), at: [dbL(f[0] + 6, f[0] - 1.2, ak), 0, f[2] + 3], front: { mode: 'stand', expr: 'stern', prop: ['box', '#3f7d3f', t > en ? 1 : 0.3] }, walk: ak < 1 ? [-1, 0] : undefined, side: { mode: 'march', phase: CT.walkPhase(t, 1.1) } });
      st.person({ id: 11, who: dbAgent(1), at: [f[0] + 4, 0, f[2] + 5], front: { mode: 'stand', expr: 'stern' } });
      dbAtt(st, [f[0] - 1.8, 0, f[2] + 1.4], { mode: 'stand', expr: 'nervous', prop: t > en + 0.3 ? ['box', '#3f7d3f', 0] : null });
      for (let i = 0; i < 7; i++) { const k = dbR(t, ba + i * 0.25, ba + i * 0.25 + 3); if (k <= 0) continue;
        st.person({ id: 50 + i, who: dbPax(i), at: [f[0] - 0.5 + k * 9, 0, f[2] + 2 + i * 0.7 + k * 6], walk: [1, 0.6], front: { mode: 'stroll', expr: 'nervous' }, side: { mode: 'march', phase: CT.walkPhase(t + i * 0.3, 1.2), expr: 'nervous' } }); }
      st.look([dbL(-36, -31, u), dbL(4.5, 3.2, u), dbL(14, 11, u)], [-20, 2.0, -4], 42, 2);
      dbRain(t, [-28, 0, 4], 1); dbLightning(st, t, s.t0 + 0.6, [-60, 40, -90], 60); } },
  // takeoff in the rain, toward Mexico, low and slow
  { id: 'orden', html(w, s) { dbTag(w, 'RUMBO A MÉXICO', dbK(s, 'mexico'), '#e5484d', '#ffffff', 1260, 0, 92); dbTag(w, 'BAJO Y LENTO', dbK(s, 'lento'), '#ffd23a', '#15161c', 1420, 0, 84, 3); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [1, -0.4], az: 50, el: 30 });
      const P = DB.plane, d = t - s.t0, x = -70 + 2.2 * d * d, lift = dbE(dbR(t, s.t1 - 2.2, s.t1)) * 9;
      P.visible = true; P.position.set(x, 3.6 + lift, 26); P.rotation.set(0, DB_PI / 2, 0); P.rotateX(-0.15 * dbE(dbR(t, s.t1 - 2.4, s.t1 - 1.4))); P.pose({ stair: 0, t, gear: 1, land: 1 });
      st.look([dbL(-48, -18, u), dbL(1.4, 2.4, u), 44], [x + 8, 3.5 + lift * 0.6, 26], 44, -3);
      dbRain(t, [x + 4, 0, 36], 1, 16); if (t > s.t0 + 1.5) dbLightning(st, t, s.t0 + 1.6, [x + 60, 45, -60], 70); } },
  // storm flight; the rear stair lowers
  { id: 'aire', html(w, s) { dbFlash(w, s.t0 + 0.9, 0.4, '#c8d6ff'); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [0, -1], az: 40, el: 30 });
      const z = dbZFly(t), ab = dbK(s, 'abre'), stair = dbE(dbR(t, ab, ab + 1.0)); dbFly(t, z, stair);
      const k = dbE(dbR(t, ab - 1.2, ab + 0.4));
      st.look([DB_FL + dbL(30, 9, k), dbL(74, 63, k), z + dbL(10, -34, k)], [DB_FL, dbL(70, 67, k), z + dbL(-2, -18, k)], 44, -5);
      dbClouds(st, [DB_FL, 70, z], 9); dbRain(t, [DB_FL + 6, 58, z - 14], 1, 16, 22); dbLightning(st, t, s.t0 + 0.9, [DB_FL - 50, 90, z - 150], 100); } },
  // HE JUMPS: camera falls with him, chute opens, lightning
  { id: 'salta', html(w, s) { dbStamp(w, 'Y SALTÓ', dbK(s, 'salta') + 0.1, 1240, '#ffd23a', 150); dbFlash(w, dbK(s, 'tormenta'), 0.5, '#c8d6ff'); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [0, -1], az: 40, el: 30 });
      const sa = dbK(s, 'salta'), zp = dbZFly(t); dbFly(t, zp, 1);
      const me = dbFall(t, sa, DB_JZ);
      if (t < sa) { st.person({ id: 1, who: DB_COOPER, at: [DB_FL, 66.3, zp - 19.6], front: { mode: 'stand', expr: 'stern', prop: ['box', '#3f7d3f', 0] } }); dbShadesOn(st, [DB_FL, 66.3, zp - 19.6]);
        st.look([DB_FL + 7, 64.5, zp - 27], [DB_FL, 66.8, zp - 19.8], 42, -4); }
      else { st.person({ id: 1, who: DB_COOPER, at: me.p, front: { mode: 'fall', expr: me.open > 0.5 ? 'stern' : 'shock' } });
        if (me.open > 0) dbChuteCard(st, me.p, me.open, 6);
        const ck = dbE(dbR(t, sa, sa + 0.8)); st.look([DB_FL + dbL(7, 6, ck), me.p[1] + dbL(-1.5, 3.5, ck), me.p[2] - dbL(7.4, 9, ck)], [me.p[0], me.p[1] + dbL(0.4, 1.6, ck), me.p[2]], dbL(42, 50, ck), dbL(-4, 5, ck)); }
      dbRain(t, [DB_FL + 3, Math.max(20, me.p[1] - 8), me.p[2] - 4], 1, 14, 20); dbClouds(st, [DB_FL, 60, me.p[2]], 8);
      dbLightning(st, t, dbK(s, 'tormenta'), [DB_FL - 40, 80, me.p[2] + 80], 100); } },
  // into the black forest; pull back; NUNCA
  { id: 'bosques', html(w, s) { dbStamp(w, 'NUNCA LO ENCONTRARON', dbK(s, 'nunca'), 1250, '#ff2b3b', 76); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [0, -1], az: 40, el: 30 });
      const me = dbFall(t, DB_SALTA_KEY, DB_JZ), nu = dbK(s, 'nunca');
      if (me.p[1] > 1) { st.person({ id: 1, who: DB_COOPER, at: me.p, front: { mode: 'fall', expr: 'stern' } }); dbChuteCard(st, me.p, 1, 6); }
      const k = dbE(u); st.look([DB_FL + dbL(6, 40, k), dbL(me.p[1] + 3.5, 70, k), me.p[2] - dbL(9, 60, k)], [DB_FL, dbL(me.p[1] + 1.6, 8, k), me.p[2]], dbL(50, 46, k), dbL(5, 0, k));
      dbRain(t, [DB_FL + dbL(6, 30, k), dbL(30, 50, k), me.p[2] - dbL(6, 40, k)], 1, 18, 24);
      dbLightning(st, t, nu - 0.05, [DB_FL - 60, 60, me.p[2] + 120], 120); } },
  // daytime search: agents in a line through the trees
  { id: 'busqueda', html(w, s) { dbTag(w, '✕ CUERPO', dbK(s, 'cuerpo'), '#e5484d', '#ffffff', 1200, 0, 76, -4); dbTag(w, '✕ PARACAÍDAS', dbK(s, 'paracaidas'), '#e5484d', '#ffffff', 1330, 0, 76, 2); dbTag(w, '✕ RASTRO', dbK(s, 'rastro'), '#e5484d', '#ffffff', 1460, 0, 76, -2); },
    fn(t, u, s) { const st = DB.st; st.light('day', { view: [1, -0.3], az: 60, el: 40 });
      const base = DB_FL - 5, zc = 30 + (t - s.t0) * 1.2;
      for (let i = 0; i < 5; i++) st.person({ id: 10 + i, who: dbAgent(i), at: [base - 5 + i * 2.5, 0, zc + (i % 2) * 1.5], walk: [0, 1], front: { mode: 'stroll', phase: CT.walkPhase(t + i * 0.37, 1.0), expr: i % 2 ? 'stern' : 'nervous', look: i % 2 ? 1 : -1 }, side: { mode: 'march', phase: CT.walkPhase(t + i * 0.37, 1.0), expr: 'stern' } });
      st.look([base + dbL(4, 1, u), dbL(3.6, 2.2, u), zc + 17], [base, 1.2, zc], 44, 2); } },
  // the only clue: his tie on the seat
  { id: 'corbata', fn(t, u, s) { const st = DB.st; st.light('night', { view: [0, -1], az: 70, el: 50 }); DB.cabWin.color.set('#0d1430');
      const co = dbK(s, 'corbata');
      dbCard(st, 'db-tie', 240, 440, [DB_SEAT[0], 0.53, DB_SEAT[2] + 0.02], 0.22, dbTie, true, 0.4);
      if (t > co) st.effect('stars', [DB_SEAT[0], 0.9, DB_SEAT[2] + 0.2], 0.5, dbFr((t - co) * 1.2));
      dbCabLook(st, [dbL(-0.2, 0.25, u), dbL(1.9, 1.25, dbE(u)), dbL(5.5, 2.4, dbE(u))], [0.45, 0.55, 1.15], 40, 2); st.dof(dbL(0, 12, u), [DB_SEAT[0], 0.55, DB_SEAT[2]]); } },
  // 9 years later, 1980: the river at golden hour, a kid on the sand
  { id: 'nueve', html(w, s) { dbTag(w, '9 AÑOS DESPUÉS', s.t0 + 0.15, '#ffffff', '#15161c', 1250, 0, 96); dbTag(w, '1980', dbK(s, 'y1980'), '#ffd23a', '#15161c', 1420, 0, 140, 3); dbFlash(w, s.t0 + 0.05, 0.5); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('golden', { view: [0.3, -1], az: 15, el: 8 });
      const x = f[0] - 4.2, z = dbL(-4, 0, dbE(dbR(t, s.t0, s.t1 - 1)));
      st.person({ id: 20, who: CT.KID, at: [x, 0, z], walk: dbR(t, s.t0, s.t1 - 1) < 1 ? [0, 1] : undefined, front: { mode: 'stand', expr: 'smile' }, side: { mode: 'march', phase: CT.walkPhase(t, 1.3), expr: 'smile' } });
      const k = dbE(u); st.look([dbL(f[0] + 4, x + 2.2, k), dbL(26, 1.6, k), dbL(30, z + 6, k)], [dbL(f[0], x, k), dbL(2, 0.9, k), dbL(-10, z, k)], dbL(48, 40, k), 3 * k); } },
  // he digs up rotten bills: $5.800
  { id: 'encontro', html(w, s) { dbTag(w, '$5.800', dbK(s, 'dolares'), '#3fc47a', '#15161c', 1300, 0, 150); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('golden', { view: [0.3, -1], az: 15, el: 8 });
      const x = f[0] - 4.2, bi = dbK(s, 'billetes');
      st.person({ id: 20, who: CT.KID, at: [x, 0, 0], front: { mode: t > bi ? 'stand' : 'sit', expr: t > bi + 0.3 ? 'laugh' : t > bi ? 'shock' : 'smile', wave: t > dbK(s, 'dolares') ? 0.8 : undefined } });
      for (let i = 0; i < 9; i++) { const k = dbE(dbR(t, bi + i * 0.08, bi + i * 0.08 + 0.6)), a = i * 2.39996;
        dbCard(st, 'db-billrot', 320, 160, [x + 0.9 + Math.cos(a) * 0.5 * (1 + k), 0.04 + k * (0.6 + dbH(i) * 0.9) + 0.06 * Math.sin(t * 4 + i), 0.6 + Math.sin(a) * 0.4 * (1 + k)], 0.34, (g) => dbBill(g, true), k < 0.05, i * 0.6 + t * k); }
      if (t > bi) st.effect('puff', [x + 0.9, 0.3, 0.6], 1.2, dbR(t, bi, bi + 0.7));
      st.look([x + dbL(2.6, 1.9, u), dbL(1.5, 1.25, u), dbL(4.6, 3.6, u)], [x + 0.5, 0.75, 0.3], 40, -2); st.dof(10, [x + 0.5, 0.8, 0.3]); } },
  // serial numbers match
  { id: 'serie', html(w, s) { dbTag(w, 'N° DE SERIE ✓', s.t0 + 0.3, '#ffffff', '#15161c', 1250, 0, 92); dbStamp(w, 'ERA SU DINERO', dbK(s, 'era'), 1400, '#3fc47a', 100); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('golden', { view: [0.3, -1], az: 15, el: 8 });
      const x = f[0] - 4.2; st.person({ id: 20, who: CT.KID, at: [x, 0, 0], front: { mode: 'stand', expr: 'grin' } });
      dbCard(st, 'db-serial', 320, 160, [x + 0.6, 1.3, 1.6], 0.5, dbSerial, false, 0.05 * Math.sin(t * 2));
      if (t > dbK(s, 'era')) st.effect('burst', [x + 0.6, 1.4, 1.7], 1.4, dbR(t, dbK(s, 'era'), dbK(s, 'era') + 0.5));
      st.look([x + 0.7, 1.35, dbL(3.9, 3.4, u)], [x + 0.5, 1.2, 1.2], 40, 2); st.dof(12, [x + 0.6, 1.3, 1.6]); } },
  // the rest never appeared: the bills blow away
  { id: 'unico', html(w, s) { dbStamp(w, 'NI UNO MÁS', dbK(s, 'ni'), 1260, '#ff2b3b', 120); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('golden', { view: [0.3, -1], az: 10, el: 6 });
      const x = f[0] - 4.2; st.person({ id: 20, who: CT.KID, at: [x, 0, 0], front: { mode: 'stand', expr: 'dazed', look: 1 } });
      const k = dbR(t, s.t0, s.t1);
      for (let i = 0; i < 10; i++) { const p = dbFr(dbH(i) * 0.5 + k * 0.9); dbCard(st, 'db-billrot', 320, 160, [x + 1 + p * 14, 0.8 + p * 6 + Math.sin(t * 3 + i) * 0.3, -1 + (dbH(i + 2) - 0.5) * 6 - p * 4], 0.5, (g) => dbBill(g, true), false, t * 2 + i); }
      st.look([x - 1.5, dbL(1.6, 3.0, u), dbL(5.5, 8, u)], [x + 2, dbL(1.2, 2.2, u), -1], 44, -2); } },
  // did he die? the torn chute in a pine at night
  { id: 'murio', html(w, s) { dbStamp(w, '¿MURIÓ?', dbK(s, 'murio'), 1230, '#ffd23a', 150); dbFlash(w, dbK(s, 'murio'), 0.4, '#c8d6ff'); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('night', { view: [0, -1], az: 40, el: 30 });
      const p: DbV3 = [DB_FL - 2, 0, 14];
      dbCard(st, 'db-chute-torn', 512, 512, [p[0], 9 + 0.15 * Math.sin(t * 1.5), p[2]], 6, dbChute(0.75), false, 0.5);
      st.look([p[0] + dbL(8, 5, u), dbL(5, 7, u), p[2] + dbL(20, 16, u)], [p[0], 8.0, p[2]], 44, -3);
      dbRain(t, [p[0] + 3, 0, p[2] + 8], 1, 14); dbLightning(st, t, dbK(s, 'murio'), [p[0] - 40, 50, p[2] - 80], 80); void f; } },
  // or lived with another name: golden suburb, a quiet man waters the lawn
  { id: 'otro', html(w, s) { dbTag(w, '¿OTRO NOMBRE?', dbK(s, 'nombre'), '#ffd23a', '#15161c', 1300, dbK(s, 'rio') - 0.1, 100); dbTag(w, '¿Y EL DINERO DEL RÍO?', dbK(s, 'rio'), '#ffffff', '#15161c', 1330, 0, 72); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('golden', { view: [0, -1], az: 25, el: 10 });
      const p: DbV3 = [f[0] - 46, 0, 150];
      dbCoop(st, p, { mode: 'stand', expr: t > dbK(s, 'nombre') ? 'smile_closed' : 'neutral', look: 1 });
      st.person({ id: 41, who: dbPax(4), at: [p[0] + 5, 0, p[2] + 3], front: { mode: 'stand', expr: 'smile', wave: 0.5 + 0.5 * Math.sin(t * 6) } });
      st.look([p[0] + dbL(4, 2.5, u), 1.7, p[2] + dbL(9, 6.5, u)], [p[0] + 1, 1.3, p[2]], 40, 3); } },
  // 2016: the file gets stamped CERRADO
  { id: 'cerrado', html(w, s) { dbStamp(w, 'CASO CERRADO', dbK(s, 'cerro'), 1220, '#ff2b3b', 112); dbTag(w, 'SIN RESPUESTA', dbK(s, 'sin'), '#ffffff', '#15161c', 1430, 0, 84, 3); dbFlash(w, dbK(s, 'cerro'), 0.35, '#ff2040'); },
    fn(t, u, s) { const st = DB.st, o = DB_OFF; st.light('night', { view: [0, -1], az: 50, el: 40 });
      st.person({ id: 11, who: dbAgent(1), at: [o[0] + 0.3, 0, -2.3], front: { mode: 'stand', expr: t > dbK(s, 'cerro') ? 'dazed' : 'stern' } });
      dbCard(st, 'db-file', 600, 450, [o[0] - 0.2, 1.1, -0.4], 0.95, dbFile, true, 0.12);
      for (let i = 0; i < 4; i++) dbCard(st, 'db-sk' + i, 300, 380, [o[0] - 2.6 + i * 1.7, 3.0 + (i % 2) * 0.6, -5.8], 0.85, dbSketch(i));
      const a = dbL(0.5, -0.35, u); st.look([o[0] + Math.sin(a) * 5.5, dbL(2.6, 2.1, u), -0.8 + Math.cos(a) * 5.5], [o[0], 1.6, -1.5], 42, 0); } },
  // the only unsolved hijacking: the plane flies off into the storm
  { id: 'unico2', html(w, s) { dbTag(w, 'ÚNICO SIN RESOLVER', dbK(s, 'unico'), '#ffd23a', '#15161c', 1320, 0, 92); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [0, -1], az: 40, el: 30 });
      const z = 200 + (t - s.t0) * 22; dbFly(t, z, 0, -0.15);
      st.look([DB_FL - 16, dbL(66, 72, u), z - dbL(26, 46, u)], [DB_FL, 70, z], 44, 6);
      dbClouds(st, [DB_FL, 72, z + 40], 9, 120, 90); dbRain(t, [DB_FL - 12, 52, z - 50], 1, 16, 22); dbLightning(st, t, dbK(s, 'unico'), [DB_FL + 50, 95, z + 120], 120); } },
  // a reporter's mistake: D. B. struck out
  { id: 'periodista', fn(t, u, s) { const st = DB.st, o = DB_OFF; st.light('night', { view: [0, -1], az: 50, el: 40 });
      const db = dbK(s, 'db'), er = dbK(s, 'error'), k = dbR(t, db, db + 0.5), sk = t > er ? 1 : k * 0.99;
      st.person({ id: 60, who: DB_REP, at: [o[0] + 3.7, 0, 2.9], front: { mode: 'stand', expr: t > er ? 'nervous' : 'neutral', look: -1 } });
      dbCard(st, 'db-paper' + (Math.round(sk * 6) / 6), 600, 760, [o[0] + 2.3, 1.75, 3.6], 0.85, dbPaper(Math.round(sk * 6) / 6), false, -0.04);
      if (t > er) st.effect('burst', [o[0] + 2.1, 2.2, 3.7], 0.8, dbR(t, er, er + 0.5));
      st.look([o[0] + dbL(2.4, 2.7, u), 1.8, dbL(7.4, 6.6, u)], [o[0] + 2.75, 1.55, 3.3], 42, -2); st.dof(10, [o[0] + 2.4, 1.75, 3.6]); } },
  // what do you think? the man on the hill under the moon
  { id: 'tuque', html(w, s) { dbTag(w, '¿MURIÓ…', dbK(s, 'murio'), '#ffffff', '#15161c', 1230, 0, 96, -3); dbTag(w, '…O SE SALIÓ CON LA SUYA?', dbK(s, 'salio'), '#ffd23a', '#15161c', 1390, 0, 64, 2); },
    fn(t, u, s) { const st = DB.st, f = DB_FOR; st.light('night', { view: [-0.3, -1], az: 0, el: 20 });
      const p: DbV3 = [f[0] - 70, 3.15, -60];
      dbCoop(st, p, { mode: 'stand', expr: t > dbK(s, 'salio') ? 'smile_closed' : 'neutral', look: 1 });
      st.look([p[0] + dbL(4, 3, u), dbL(3.6, 4.4, u), p[2] + dbL(10, 7.5, u)], [p[0], 4.6, p[2]], 40, 3); } },
  // CTA: the plane crosses the moon
  { id: 'cta', html(w, s) { const a = dbK(s, 'sigueme'); const e1 = dbBoxH(w, 1290, dbPill('#e5484d', '#ffffff', 'SÍGUEME', 120)), e2 = dbBoxH(w, 1470, dbPill('#ffd23a', '#15161c', '¿QUÉ CASO SIGUE?', 78));
      w.tl.fromTo(e2, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, s.t0 + 0.2);
      w.tl.fromTo(e1, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, a);
      w.tl.to(e1, { scale: 1.06, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, a + 0.4); },
    fn(t, u, s) { const st = DB.st; st.light('night', { view: [-0.3, -1], az: 0, el: 20 });
      const m = DB.moon.position, z = m.z + 300 + (t - s.t0) * 30;
      const P = DB.plane2; P.visible = true; P.position.set(DB_FOR[0] - 100 + (t - s.t0) * 22, 38, -55); P.rotation.set(0, DB_PI / 2, 0.08); P.pose({ t, gear: 0, land: 0 });
      st.look([DB_FOR[0] - 30, dbL(4, 8, u), 60], [DB_FOR[0] - 58, 44, -60], 40, 0); void z; void m; } },
]);
