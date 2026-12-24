// Scenes of the style test: each one only assembles the world (world3d.ts). Captions and signs in the db_curious style.
const peK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
peShots([
  // "Lo castigaron partiendo su empresa en 34 pedazos…": the gavel strikes the blue wall, it breaks into 34 blocks, the "34" sign pops
  { id: 'castigo', html(w, s) { peCaps(w, s.t0, s.t1); peSign(w, '34 PEDAZOS', peK(s, 'n34') - 0.05, 0, 300, 130); },
    fn(t, u, s) { const kg = peK(s, 'golpe'), kp = peK(s, 'parte');
      const strike = t < kg - 0.15 ? 0 : t < kg ? p3Smooth((t - kg + 0.15) / 0.15) : 1 - peE(t, kg + 0.35, 0.4);
      if (t < kp + 0.4) peGavel(strike, [2.4, 2.25, 0.5]);
      const k = peE(t, kp, 1.4); peWall(k);
      const shake = Math.max(0, 1 - Math.abs(t - kg - 0.03) / 0.18) * 0.12; const sx = Math.sin(t * 90) * shake, sy = Math.cos(t * 70) * shake;
      const a: Vec3 = [1.5 + sx, 5.2 + sy, 10.5], b: Vec3 = [3, 13, 18.5];
      peCam(t, a, b, [0, 0.8, 0], [0, 0.2, 0], p3Clamp((t - kp) / (s.t1 - kp)), 44); } },
  // "Y eso lo hizo tres veces más rico.": the owner beside his coin tower, x1 -> x3
  { id: 'rico', html(w, s) { peCaps(w, s.t0, s.t1); peSign(w, '×1', s.t0 + 0.15, peK(s, 'tres') - 0.05, 300, 150); peSign(w, '×3', peK(s, 'tres'), 0, 300, 170); peSign(w, 'MÁS RICO', peK(s, 'rico') + 0.1, 0, 470, 110); },
    fn(t, u, s) { const kt = peK(s, 'tres'); const n = 13 + 26 * peE(t, kt - 0.15, 1.1); peCoins(n, [0.95, 0, 0]);
      const happy = peE(t, peK(s, 'rico'), 0.3); peAt(PE.man, [-0.8, 0, 0.4], 0.35, { t, arm: happy * 0.55, look: 0.25 - happy * 0.25, nod: -happy * 0.12 });
      peCam(t, [0.2, 2.1, 10.5], [0.1, 2.6, 9.4], [0.1, 1.7, 0], [0.1, 2.3, 0], u, 40); } },
]);
