// World of "Entrenar rompe tus músculos a propósito" (3D, light textures). Every name starts with "mu".
// Three scenes on one stage: GYM (st.scene), MICRO (inside the muscle) and BED (bedroom at night). st.view switches.
const MU: any = {};
const muV = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const muMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const muPop = (o: THREE.Object3D, t: number, t0: number, p: Vec3, s = 1) => { const k = p3Spring(t, t0, 200, 14); o.visible = k > 0.001; o.position.set(...p); o.scale.setScalar(Math.max(0.001, k * s)); };
const muK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const muGlowAt = (t: number, t0: number) => (t > t0 ? 0.5 + 0.5 * Math.sin((t - t0) * 7) : 0);
const muTaper = (r0: number, r1: number, L: number, mat: THREE.Material, y = -L / 2) => p3Mesh(new THREE.CylinderGeometry(r0, r1, L, 16), mat, { p: [0, y, 0] });

// ---- athlete (original design): .pose({...})
interface MuPose { t: number; curlR?: number; curlL?: number; flex?: number; bicep?: number; burn?: number; crack?: number; eyes?: number; dumbbell?: boolean; lean?: number; breath?: number; wave?: number }
const muAthlete = () => {
  const skin = p3Std('#e2a27c', 0.6), shirt = p3Std('#19b8a8', 0.75), shorts = p3Std('#253c6e', 0.7), white = p3Std('#f4f6fa', 0.5), dark = p3Std('#2a1d17', 0.8), red = p3Std('#e5484d', 0.55), eyeM = p3Std('#1b1b22', 0.3);
  const U = { uCrack: { value: 0 }, uBurn: { value: 0 } };
  const bicepM = p3Shader(new THREE.MeshStandardMaterial({ color: '#e2a27c', roughness: 0.55 }), 'mu-bicep', { uniforms: U, glow: true, color: `
    vec3 v = p3V(p3Pos.xy * 75.0 + p3Pos.z * 45.0); float edge = 1.0 - smoothstep(0.0, 0.16, v.y - v.x), crack = edge * step(v.z, uCrack);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.35, 0.25), uBurn * 0.55) * (1.0 - crack * 0.85);
    p3Glow = vec3(0.85, 0.03, 0.02) * crack * 1.4 + vec3(0.7, 0.08, 0.02) * uBurn;` });
  const root = p3Group(), hips = p3Group(); hips.position.y = 0.95; root.add(hips);
  const waist = p3Group(); hips.add(waist);
  hips.add(p3Mesh(new THREE.CylinderGeometry(0.17, 0.165, 0.2, 18), shorts, { s: [1, 1, 0.72] }));
  waist.add(p3Mesh(new THREE.CylinderGeometry(0.155, 0.15, 0.24, 18), shirt, { p: [0, 0.2, 0], s: [1, 1, 0.7] }));
  const chest = p3Mesh(new THREE.CylinderGeometry(0.215, 0.16, 0.32, 20), shirt, { p: [0, 0.46, 0], s: [1, 1, 0.72] }); waist.add(chest);
  waist.add(p3Mesh(p3Ball(0.2, 18, 12), shirt, { p: [0, 0.6, 0], s: [1.08, 0.35, 0.72] }));
  // head
  const neck = p3Group(); neck.position.y = 0.63; waist.add(neck);
  neck.add(p3Mesh(p3Cyl(0.052, 0.058, 0.12, 12), skin, { p: [0, 0.05, 0] }));
  const head = p3Group(); head.position.y = 0.12; neck.add(head);
  head.add(p3Mesh(new THREE.SphereGeometry(0.125, 24, 18), skin, { p: [0, 0.1, 0], s: [1, 1.12, 1] }));
  head.add(p3Mesh(new THREE.SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, 0, 1.25), dark, { p: [0, 0.115, -0.008], s: [1, 1.1, 1] }));
  head.add(p3Mesh(new THREE.TorusGeometry(0.128, 0.02, 8, 32), red, { p: [0, 0.16, 0], r: [Math.PI / 2 - 0.12, 0, 0] }));
  const eyes = [-1, 1].map((s) => { const e = p3Mesh(p3Ball(0.018, 10, 8), eyeM, { p: [s * 0.045, 0.11, 0.112] }); head.add(e); return e; });
  const brows = [-1, 1].map((s) => { const b = p3Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.01), dark, { p: [s * 0.046, 0.142, 0.115] }); head.add(b); return b; });
  head.add(p3Mesh(p3Ball(0.018, 10, 8), skin, { p: [0, 0.085, 0.125] }));
  for (const s of [-1, 1]) head.add(p3Mesh(p3Ball(0.03, 10, 8), skin, { p: [s * 0.125, 0.1, 0], s: [0.5, 1, 0.8] }));
  const mouth = p3Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), p3Std('#8a3a3a', 0.6), { p: [0, 0.05, 0.118] }); head.add(mouth);
  // arms: L at +x (his left), R at -x
  const arm = (s: number) => {
    const sh = p3Group(); sh.position.set(s * 0.25, 0.56, 0); waist.add(sh);
    sh.add(p3Mesh(p3Ball(0.078, 16, 12), skin));
    sh.add(muTaper(0.058, 0.047, 0.3, skin));
    const bic = p3Mesh(p3Ball(0.05, 16, 12), bicepM, { p: [0, -0.14, 0.03], s: [1, 1.55, 1] }); sh.add(bic);
    sh.add(p3Mesh(p3Ball(0.045, 12, 10), skin, { p: [0, -0.13, -0.03], s: [1, 1.5, 0.9] }));
    const el = p3Group(); el.position.y = -0.3; sh.add(el);
    el.add(p3Mesh(p3Ball(0.046, 12, 10), skin), muTaper(0.047, 0.034, 0.27, skin));
    const wr = p3Group(); wr.position.y = -0.27; el.add(wr);
    wr.add(p3Mesh(new THREE.BoxGeometry(0.065, 0.085, 0.05), skin, { p: [0, -0.045, 0.005] }));
    return { sh, el, wr, bic };
  };
  const L = arm(1), R = arm(-1);
  const db = p3Group(p3Mesh(p3Cyl(0.014, 0.014, 0.3, 10), p3Std('#c9ced8', 0.3, 0.8), { r: [0, 0, Math.PI / 2] }));
  for (const x of [-0.12, 0.12]) db.add(p3Mesh(p3Cyl(0.075, 0.075, 0.06, 6), p3Std('#2b2f3a', 0.5), { p: [x, 0, 0], r: [0, 0, Math.PI / 2] }));
  db.position.set(0, -0.05, 0.01); R.wr.add(db);
  // legs
  const leg = (s: number) => {
    const hp = p3Group(); hp.position.set(s * 0.09, -0.02, 0); hips.add(hp);
    hp.add(p3Mesh(p3Cyl(0.095, 0.085, 0.2, 14), shorts, { p: [0, -0.08, 0] }), muTaper(0.085, 0.06, 0.45, skin));
    const kn = p3Group(); kn.position.y = -0.45; hp.add(kn);
    kn.add(p3Mesh(p3Ball(0.06, 12, 10), skin), muTaper(0.06, 0.04, 0.42, skin));
    kn.add(p3Mesh(p3Ball(0.045, 12, 10), skin, { p: [0, -0.12, -0.03], s: [1, 1.6, 1] }));
    const an = p3Group(); an.position.y = -0.42; kn.add(an);
    an.add(p3Mesh(new THREE.RoundedBoxGeometry(0.1, 0.075, 0.22, 2, 0.03), white, { p: [0, -0.04, 0.04] }), p3Mesh(new THREE.BoxGeometry(0.102, 0.02, 0.12), red, { p: [0, -0.03, 0.05] }));
    return { hp, kn, an };
  };
  const LL = leg(1), LR = leg(-1);
  const setArm = (a: ReturnType<typeof arm>, s: number, curl: number, flex: number, t: number) => {
    a.sh.rotation.set(p3Lerp(-0.12 * curl, 0, flex), 0, p3Lerp(s * 0.08, s * 1.5, flex));
    a.el.rotation.set(p3Lerp(-curl, 0, flex), 0, p3Lerp(0, s * 1.95, flex));
    a.wr.rotation.set(p3Lerp(-0.2 * curl, 0, flex), 0, 0);
  };
  return Object.assign(root, {
    pose(p: MuPose) {
      const t = p.t, br = Math.sin(t * (p.breath ?? 2.2)) * 0.01, flex = p.flex ?? 0;
      waist.rotation.x = (p.lean ?? 0) + br; chest.scale.set(1 + br * 2, 1, 0.72 + br * 2);
      setArm(R, -1, p.curlR ?? 0.15, flex, t); setArm(L, 1, p.curlL ?? 0.15, flex, t);
      if (p.wave) { L.sh.rotation.set(0, 0, 2.6 + Math.sin(t * 9) * 0.25); L.el.rotation.set(0, 0, 0.4); }
      const b = p.bicep ?? 1; for (const a of [L, R]) a.bic.scale.set(b, 1.55 * b, b);
      U.uBurn.value = p.burn ?? 0; U.uCrack.value = p.crack ?? 0;
      const e = p.eyes ?? 1; eyes.forEach((x) => x.scale.set(1, Math.max(0.12, e), 1)); brows.forEach((x, i) => { x.rotation.z = (1 - e) * (i ? -0.4 : 0.4); });
      mouth.scale.x = e < 0.6 ? 1.4 : 1;
      db.visible = p.dumbbell ?? false;
      for (const l of [LL, LR]) { l.hp.rotation.set(0, 0, 0); l.kn.rotation.set(0, 0, 0); l.an.rotation.set(0, 0, 0); }
      neck.rotation.set(0, 0, 0);
    },
    parts: { hips, waist, neck, head, L, R, LL, LR },
  });
};

// ---- micro world pieces
const muFiber = () => {
  const U = { uCrack: { value: 0 }, uFlash: { value: 0 }, uHeal: { value: 0 } };
  const m = p3Shader(new THREE.MeshStandardMaterial({ roughness: 0.45 }), 'mu-fiber', { uniforms: U, glow: true, bump: 0.02, color: `
    float a = atan(p3Pos.z, p3Pos.x); float band = smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(p3Pos.y * 9.0));
    float n = p3F(vec2(p3Pos.y * 1.5, a * 2.0));
    diffuseColor.rgb = mix(vec3(0.42, 0.04, 0.1), vec3(0.85, 0.22, 0.3), band * 0.75 + n * 0.25);
    vec3 v = p3V(vec2(p3Pos.y * 1.4, a * 1.3)); float edge = 1.0 - smoothstep(0.0, 0.06, v.y - v.x), crack = edge * step(v.z, uCrack);
    diffuseColor.rgb *= 1.0 - crack * 0.5; p3Ht = band * 0.5 - crack;
    p3Glow = vec3(1.0, 0.22, 0.08) * crack * 2.0 + vec3(0.1, 0.6, 0.8) * uFlash * band + vec3(0.2, 1.0, 0.45) * uHeal * edge * step(v.z, 0.6);` });
  const mesh = p3Mesh(new THREE.CylinderGeometry(0.5, 0.5, 16, 32, 1), m, { r: [0, 0, Math.PI / 2] });
  return Object.assign(mesh, { pose(contract = 0, crack = 0, flash = 0, thick = 1, heal = 0) { mesh.scale.set((1 + 0.14 * contract) * thick, 1 - 0.07 * contract, (1 + 0.14 * contract) * thick); U.uCrack.value = crack; U.uFlash.value = flash; U.uHeal.value = heal; } });
};
const MU_FIB: [number, number][] = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * 1.08, Math.sin(i * Math.PI / 3) * 1.08] as [number, number])];
const muBrain = () => {
  const geo = p3Blob((x, y, z) => { const f = 1 + 0.07 * Math.sin(x * 14 + y * 6) * Math.sin(z * 12 - y * 5) + 0.04 * Math.sin(y * 22 + x * 3); const groove = 1 - 0.12 * Math.exp(-x * x * 120) * (y > -0.2 ? 1 : 0); return [x * 1.15 * f * groove, y * 0.85 * f, z * f]; }, undefined, 56, 40);
  const m = new THREE.MeshStandardMaterial({ color: '#f39bb4', roughness: 0.5, emissive: '#ff5aa0', emissiveIntensity: 0.1 });
  const g = p3Group(p3Mesh(geo, m, { s: 1.1 }), p3Mesh(p3Cyl(0.18, 0.12, 0.7, 12), m, { p: [0.1, -1.0, 0] }));
  return Object.assign(g, { pose(glow: number) { m.emissiveIntensity = 0.1 + glow * 0.9; } });
};
let MU_GLOW_TEX: THREE.Texture | null = null;
const muGlow = (color: string, s = 1) => {
  MU_GLOW_TEX = MU_GLOW_TEX || p3Paint(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: MU_GLOW_TEX, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); return sp;
};
const muBattery = () => {
  const liquidM = new THREE.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffb000', emissiveIntensity: 0.5, roughness: 0.3 });
  const lg = p3Cyl(0.4, 0.4, 1.3, 24); lg.translate(0, 0.65, 0);
  const liquid = p3Mesh(lg, liquidM, { p: [0, -0.65, 0] });
  const glass = new THREE.Mesh(p3Cyl(0.46, 0.46, 1.4, 28), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false }));
  const cap = p3Std('#3a3f4c', 0.4, 0.5);
  const bolt = p3Mesh(p3Extruded([[0.05, 0.35], [-0.15, -0.02], [0.0, -0.02], [-0.06, -0.35], [0.16, 0.06], [0.01, 0.06]], 0.05), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.4 }), { p: [0, 0, 0.5] });
  const g = p3Group(liquid, glass, p3Mesh(p3Cyl(0.48, 0.48, 0.1, 28), cap, { p: [0, 0.75, 0] }), p3Mesh(p3Cyl(0.48, 0.48, 0.1, 28), cap, { p: [0, -0.75, 0] }), p3Mesh(p3Cyl(0.18, 0.18, 0.12, 20), cap, { p: [0, 0.85, 0] }), bolt);
  return Object.assign(g, { pose(level: number, glow = 0) { liquid.scale.y = Math.max(0.01, level); liquidM.color.set(level < 0.25 ? '#ff6a3a' : '#ffd23a'); liquidM.emissiveIntensity = 0.4 + glow; } });
};
const muThermo = () => {
  const redM = new THREE.MeshStandardMaterial({ color: '#ff3b3b', emissive: '#ff2020', emissiveIntensity: 0.4, roughness: 0.3 });
  const cg = p3Cyl(0.07, 0.07, 1.5, 14); cg.translate(0, 0.75, 0);
  const col = p3Mesh(cg, redM, { p: [0, -0.55, 0] });
  const g = p3Group(new THREE.Mesh(p3Cyl(0.12, 0.12, 1.6, 18), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false })), p3Mesh(p3Ball(0.2, 18, 14), redM, { p: [0, -0.75, 0] }), col);
  for (let i = 0; i < 6; i++) g.add(p3Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.01), '#ffffff', { p: [0.15, -0.4 + i * 0.22, 0.05] }));
  return Object.assign(g, { pose(heat: number) { col.scale.y = 0.1 + 0.85 * p3Clamp(heat); redM.emissiveIntensity = 0.4 + heat * 0.8; } });
};
// many small orbs: energy (yellow), acid (green-yellow), confetti...
const muOrbs = (n: number, color: string, r = 0.06, emissive = 0.9) => {
  const m = p3Swarm(n, p3Ball(r, 10, 8), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: emissive, roughness: 0.3 }));
  return m;
};
const muCell = (seed: number) => {
  const geo = p3Blob((x, y, z) => { const f = 1 + 0.12 * Math.sin(x * 5 + seed) * Math.sin(y * 4 + seed * 2) + 0.06 * Math.sin(z * 9); return [x * f, y * f * 0.8, z * f]; }, undefined, 28, 20);
  const m = new THREE.MeshStandardMaterial({ color: '#44e07a', emissive: '#2bff6a', emissiveIntensity: 0.35, roughness: 0.35 });
  const g = p3Group(p3Mesh(geo, m, { s: 0.35 }), p3Mesh(p3Ball(0.13, 14, 10), new THREE.MeshStandardMaterial({ color: '#1f8a4a', emissive: '#1f8a4a', emissiveIntensity: 0.3 }), { p: [0.05, 0.03, 0.2] }), muGlow('#5dff8f', 1.0));
  return g;
};
const muMito = () => {
  const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#ff8a3d', roughness: 0.4, emissive: '#ff6a00', emissiveIntensity: 0.15 }), 'mu-mito', { color: `
    float r = smoothstep(0.35, 0.5, abs(sin(p3Pos.y * 18.0 + sin(p3Pos.x * 20.0) * 0.6))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.85, 0.55), r * 0.55);` });
  const g = p3Group(p3Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 6, 14), m, { r: [0, 0, Math.PI / 2] }));
  return Object.assign(g, { mat: m });
};
const muQuestion = (color = '#ffcf3a') => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.25, emissive: color, emissiveIntensity: 0.3 });
  return p3Group(p3Mesh(new THREE.TorusGeometry(0.22, 0.065, 12, 28, Math.PI * 1.35), m, { p: [0, 0.42, 0], r: [0, 0, -Math.PI * 0.42] }), p3Mesh(p3Cyl(0.065, 0.065, 0.2, 12), m, { p: [0, 0.12, 0] }), p3Mesh(p3Ball(0.075, 14, 10), m, { p: [0, -0.15, 0] }));
};
const muExclaim = (color = '#ffcf3a') => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.25, emissive: color, emissiveIntensity: 0.35 }); return p3Group(p3Mesh(p3Cyl(0.09, 0.05, 0.55, 14), m, { p: [0, 0.3, 0] }), p3Mesh(p3Ball(0.08, 14, 10), m, { p: [0, -0.15, 0] })); };
const muCross = () => { const m = new THREE.MeshStandardMaterial({ color: '#e5484d', emissive: '#e5484d', emissiveIntensity: 0.4, roughness: 0.3 }); return p3Group(p3Mesh(new THREE.BoxGeometry(1.1, 0.2, 0.14), m, { r: [0, 0, Math.PI / 4] }), p3Mesh(new THREE.BoxGeometry(1.1, 0.2, 0.14), m, { r: [0, 0, -Math.PI / 4] })); };
// close icons
const muIconDumbbell = () => { const g = p3Group(p3Mesh(p3Cyl(0.06, 0.06, 1.0, 12), p3Std('#c9ced8', 0.3, 0.8), { r: [0, 0, Math.PI / 2] })); for (const x of [-0.42, 0.42]) g.add(p3Mesh(p3Cyl(0.28, 0.28, 0.16, 6), p3Std('#e5484d', 0.45), { p: [x, 0, 0], r: [0, 0, Math.PI / 2] })); return g; };
const muIconBowl = () => {
  const g = p3Group(p3Mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, side: THREE.DoubleSide })));
  const r = p3Rnd(3), cols = ['#3fbf4f', '#e5484d', '#ffcf3a', '#f4f1ea'];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, d = r() * 0.32; g.add(p3Mesh(p3Ball(0.09, 10, 8), cols[i % 4], { p: [Math.cos(a) * d, -0.02 + r() * 0.08, Math.sin(a) * d] })); }
  return g;
};
const muIconMoon = () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.5, Math.PI * 0.5, Math.PI * 1.5, false); s.absarc(0.2, 0, Math.sqrt(0.29), Math.atan2(-0.5, -0.2), Math.atan2(0.5, -0.2), true); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); geo.translate(0.1, 0, -0.07); return p3Group(p3Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ffe27a', emissive: '#ffcf3a', emissiveIntensity: 0.4, roughness: 0.4 }))); };
const muZ = () => { const tex = p3Paint(128, 128, (c) => { c.fillStyle = '#ffffff'; c.font = 'bold 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', 64, 70); }); return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); };

// ---- sets
const muLights = (scene: THREE.Scene, sky: string, ground: string, sunC: string, sunI: number, sunP: Vec3, shadow = true) => {
  scene.add(new THREE.HemisphereLight(sky, ground, 0.9));
  const sun = new THREE.DirectionalLight(sunC, sunI); sun.position.set(...sunP);
  if (shadow) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); }
  scene.add(sun);
};
const muInit = (w: World) => {
  const st = MU.st = p3Stage(w, { finish: { vignette: 0.42, sat: 1.32, curve: 0.38 } });
  // GYM
  const gym = st.scene; gym.background = new THREE.Color('#2a1f52');
  muLights(gym, '#efe8ff', '#3a2f55', '#fff2e0', 2.0, [3, 6, 4]);
  const floor = p3Shader(new THREE.MeshStandardMaterial({ color: '#2c303c', roughness: 0.9 }), 'mu-floor', { color: `
    vec2 g = fract(p3World.xz * 0.5); float line = step(0.97, max(g.x, g.y)); float n = p3N(p3World.xz * 30.0);
    diffuseColor.rgb *= (0.9 + 0.15 * n) * (1.0 - line * 0.35);` });
  const fl = p3Mesh(new THREE.PlaneGeometry(60, 60), floor, { r: [-Math.PI / 2, 0, 0], shadow: false }); fl.receiveShadow = true; gym.add(fl);
  const wallM = p3Shader(new THREE.MeshStandardMaterial({ color: '#5b3fd6', roughness: 0.85 }), 'mu-wall', { color: `
    float band = step(1.6, p3World.y) * step(p3World.y, 1.9); float band2 = step(2.05, p3World.y) * step(p3World.y, 2.12);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.82, 0.2), max(band, band2)); diffuseColor.rgb *= 0.9 + 0.1 * p3N(p3World.xy * 6.0);` });
  gym.add(p3Mesh(new THREE.BoxGeometry(30, 8, 0.3), wallM, { p: [0, 4, -4] }), p3Mesh(new THREE.BoxGeometry(0.3, 8, 20), wallM, { p: [-6, 4, 4] }));
  // dumbbell rack, bench, kettlebells
  const metal = p3Std('#c9ced8', 0.3, 0.7), black = p3Std('#22252e', 0.5), rk = p3Group();
  for (const y of [0.45, 0.85]) rk.add(p3Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.5), metal, { p: [0, y, 0] }));
  for (const x of [-1.55, 1.55]) rk.add(p3Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.5), metal, { p: [x, 0.5, 0] }));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const d = p3Group(p3Mesh(p3Cyl(0.02, 0.02, 0.3, 8), metal, { r: [Math.PI / 2, 0, 0] })); const sz = 0.06 + i * 0.012; for (const z of [-0.12, 0.12]) d.add(p3Mesh(p3Cyl(sz, sz, 0.07, 6), i % 2 ? black : p3Std('#e5484d', 0.5), { p: [0, 0, z], r: [Math.PI / 2, 0, 0] })); d.position.set(-1.3 + i * 0.52, 0.52 + r * 0.4 + sz, 0); rk.add(d); }
  rk.position.set(-2.6, 0, -3.3); gym.add(rk);
  const bench = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(1.4, 0.12, 0.35, 2, 0.05), p3Std('#e5484d', 0.6), { p: [0, 0.45, 0] }), p3Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.3), black, { p: [-0.55, 0.22, 0] }), p3Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.3), black, { p: [0.55, 0.22, 0] }));
  bench.position.set(2.3, 0, -1.6); bench.rotation.y = -0.5; gym.add(bench);
  for (let i = 0; i < 3; i++) { const kb = p3Group(p3Mesh(p3Ball(0.16 + i * 0.03, 16, 12), i === 1 ? p3Std('#ffcf3a', 0.5) : black, { p: [0, 0.16 + i * 0.03, 0] }), p3Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 20, Math.PI), metal, { p: [0, 0.32 + i * 0.06, 0] })); kb.position.set(2.8 + i * 0.5, 0, -3.2); gym.add(kb); }
  // barbell rack behind
  const pr = p3Group(); for (const x of [-1, 1]) pr.add(p3Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.08), black, { p: [x, 1.1, 0] }));
  pr.add(p3Mesh(p3Cyl(0.025, 0.025, 2.4, 10), metal, { p: [0, 1.5, 0.05], r: [0, 0, Math.PI / 2] })); for (const x of [-0.95, 0.95]) pr.add(p3Mesh(p3Cyl(0.26, 0.26, 0.08, 20), black, { p: [x, 1.5, 0.05], r: [0, 0, Math.PI / 2] }));
  pr.position.set(1.2, 0, -3.5); gym.add(pr);
  MU.ath = st.add(muAthlete());
  MU.ath.position.set(0, 0, 0);
  MU.q = st.add(muQuestion());
  MU.ex = st.add(muExclaim()); MU.cross = st.add(muCross());
  const icons = [muIconDumbbell(), muIconBowl(), muIconMoon()]; icons.forEach((o) => gym.add(o)); MU.icons = icons;
  MU.confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.08, 0.01), new THREE.MeshStandardMaterial({ roughness: 0.5 }), 90); MU.confetti.frustumCulled = false;
  const cc = ['#ffcf3a', '#e5484d', '#19b8a8', '#ffffff', '#7c5cff'].map((c) => new THREE.Color(c)); for (let i = 0; i < 90; i++) MU.confetti.setColorAt(i, cc[i % 5]); gym.add(MU.confetti);
  MU.gymHeat = st.add(muGlow('#ff5a2a', 1.6));
  // MICRO
  const mi = MU.micro = new THREE.Scene(); mi.background = new THREE.Color('#2a0718'); mi.environment = gym.environment = st.scene.environment;
  mi.fog = new THREE.Fog('#2a0718', 14, 34);
  muLights(mi, '#ffd6e6', '#300818', '#ffe6f0', 1.1, [4, 8, 6], false); (mi as any).environmentIntensity = 0.35;
  const rim = new THREE.DirectionalLight('#7fd7ff', 1.6); rim.position.set(-6, 2, -5); mi.add(rim);
  MU.fibers = MU_FIB.map(([y, z]) => { const f = muFiber(); f.position.set(0, y, z); mi.add(f); return f; });
  const specks = p3Swarm(160, p3Ball(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: '#ff9ec0', emissive: '#ff5a9a', emissiveIntensity: 0.4 })); mi.add(specks); MU.specks = specks;
  MU.brain = muBrain(); MU.brain.position.set(-1.2, 5.0, -1.5); mi.add(MU.brain);
  const path = [[-1.1, 3.9, -1.4], [-0.6, 3.0, -0.6], [-0.2, 2.2, 0.2], [0.2, 1.6, 0.4]];
  MU.nervePath = new THREE.CatmullRomCurve3(path.map((p) => muV(p[0], p[1], p[2])));
  MU.nerve = p3Tube(path, 0.07, p3Std('#ffd7a8', 0.5)); mi.add(MU.nerve);
  MU.signal = p3Group(p3Mesh(p3Ball(0.14, 14, 10), new THREE.MeshBasicMaterial({ color: '#d8ffff' })), muGlow('#4ff3ff', 1.6)); mi.add(MU.signal);
  MU.battery = muBattery(); mi.add(MU.battery); MU.thermo = muThermo(); mi.add(MU.thermo);
  MU.energy = muOrbs(50, '#ffd23a', 0.07, 1.1); mi.add(MU.energy);
  MU.acid = muOrbs(110, '#c8ff3a', 0.06, 0.7); mi.add(MU.acid);
  MU.cells = [0, 1, 2, 3, 4, 5].map((i) => { const c = muCell(i + 1); mi.add(c); return c; });
  MU.mitos = Array.from({ length: 9 }, () => { const m = muMito(); mi.add(m); return m; });
  MU.mq = muQuestion(); mi.add(MU.mq);
  // BED
  const bed = MU.bed = new THREE.Scene(); bed.background = new THREE.Color('#0e1530'); bed.environment = st.scene.environment;
  muLights(bed, '#6a86ff', '#1a1430', '#9fb4ff', 1.3, [-3, 5, 3]);
  const lamp = new THREE.PointLight('#ffb36b', 6, 6, 1.6); lamp.position.set(1.7, 1.3, 0.6); bed.add(lamp);
  const wood = p3Shader(new THREE.MeshStandardMaterial({ color: '#8a5a3b', roughness: 0.7 }), 'mu-wood', { color: `float g = 0.5 + 0.5 * sin(p3World.x * 3.0 + p3N(p3World.xz * vec2(1.0, 8.0)) * 6.0); float plank = step(0.96, fract(p3World.z * 1.6)); diffuseColor.rgb *= (0.8 + 0.25 * g) * (1.0 - plank * 0.3);` });
  const bf = p3Mesh(new THREE.PlaneGeometry(30, 30), wood, { r: [-Math.PI / 2, 0, 0], shadow: false }); bf.receiveShadow = true; bed.add(bf);
  bed.add(p3Mesh(new THREE.BoxGeometry(14, 6, 0.2), p3Std('#2c3e70', 0.9), { p: [0, 3, -2] }));
  // window with the moon
  bed.add(p3Mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ color: '#16224a' }), { p: [-1.2, 2.5, -1.88], shadow: false }));
  for (const [x, y, w2, h2] of [[-1.2, 3.2, 1.7, 0.08], [-1.2, 1.8, 1.7, 0.08], [-2.0, 2.5, 0.08, 1.5], [-0.4, 2.5, 0.08, 1.5], [-1.2, 2.5, 0.05, 1.4], [-1.2, 2.5, 1.6, 0.05]]) bed.add(p3Mesh(new THREE.BoxGeometry(w2, h2, 0.08), '#e9e4da', { p: [x, y, -1.84] }));
  bed.add(p3Mesh(p3Ball(0.3, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff4c8' }), { p: [-0.9, 2.75, -1.86], shadow: false }));
  const mg = muGlow('#fff2b0', 1.6); mg.position.set(-0.9, 2.75, -1.85); bed.add(mg);
  const frame = p3Std('#6b4329', 0.7);
  bed.add(p3Mesh(new THREE.BoxGeometry(2.3, 0.35, 1.3), frame, { p: [0, 0.18, 0] }), p3Mesh(new THREE.BoxGeometry(0.1, 1.0, 1.3), frame, { p: [-1.15, 0.5, 0] }), p3Mesh(new THREE.RoundedBoxGeometry(2.2, 0.22, 1.2, 2, 0.08), p3Std('#f4f6fa', 0.8), { p: [0, 0.46, 0] }));
  bed.add(p3Mesh(new THREE.RoundedBoxGeometry(0.4, 0.14, 0.75, 2, 0.06), p3Std('#ffffff', 0.85), { p: [-0.85, 0.63, 0] }));
  MU.blanket = p3Mesh(new THREE.RoundedBoxGeometry(0.9, 0.12, 1.25, 2, 0.05), p3Std('#3f6fd8', 0.85), { p: [0.66, 0.8, 0] }); bed.add(MU.blanket);
  bed.add(p3Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), frame, { p: [1.7, 0.3, 0.6] }), p3Mesh(p3Cyl(0.04, 0.06, 0.4, 10), '#d9d3c7', { p: [1.7, 0.8, 0.6] }), p3Mesh(p3Cyl(0.14, 0.22, 0.25, 16), new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb060', emissiveIntensity: 0.9 }), { p: [1.7, 1.1, 0.6] }));
  MU.sleeper = muAthlete(); bed.add(MU.sleeper);
  MU.zs = [0, 1, 2].map(() => { const z = muZ(); bed.add(z); return z; });
  return st;
};
// every frame: rest state
const muRest = (t: number) => {
  const st = MU.st; st.view = st.scene;
  MU.ath.visible = true; MU.ath.position.set(0, 0, 0); MU.ath.rotation.set(0, 0, 0); MU.ath.pose({ t, curlR: 0.15 });
  for (const k of ['q', 'ex', 'cross']) MU[k].visible = false; MU.icons.forEach((o: THREE.Object3D) => { o.visible = false; });
  MU.confetti.visible = false; MU.gymHeat.visible = false;
  MU.fibers.forEach((f: any) => f.pose());
  for (let i = 0; i < 160; i++) { const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, h3 = (i * 0.438579) % 1; MU.specks.put(i, -14 + ((h * 28 + t * 0.3 * (0.5 + h3)) % 28), -6 + h2 * 12 + Math.sin(t * 0.7 + i) * 0.2, -9 + h3 * 14, 0.6 + h * 0.9); } MU.specks.done();
  MU.brain.pose(0); MU.brain.visible = MU.nerve.visible = false; MU.signal.visible = false; MU.battery.visible = false; MU.thermo.visible = false;
  for (const s of [MU.energy, MU.acid]) { for (let i = 0; i < s.count; i++) s.hide(i); s.done(); }
  MU.cells.forEach((c: THREE.Object3D) => { c.visible = false; }); MU.mitos.forEach((m: THREE.Object3D) => { m.visible = false; }); MU.mq.visible = false;
  MU.sleeper.pose({ t, eyes: 0.05, breath: 1.1 }); MU.zs.forEach((z: THREE.Sprite) => { z.visible = false; });
};
// the curl: up and down, from t0
const muCurl = (t: number, t0: number, speed = 2.4) => 0.25 + 1.0 * (1 - Math.cos(Math.max(0, t - t0) * speed));
const muMicro = (st: P3Stage, pos: Vec3, target: Vec3, fov = 40, roll = 0) => { st.view = MU.micro; st.look(pos, target, fov, roll); };
const muBedLook = (st: P3Stage, pos: Vec3, target: Vec3, fov = 40, roll = 0) => { st.view = MU.bed; st.look(pos, target, fov, roll); };
// sleeper lying on the bed (on its back, head on the pillow)
const muLay = (a: any, t: number, bicep = 1, glow = 0) => {
  a.position.set(1.0, 0.7, 0); a.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ');
  a.pose({ t, eyes: 0.05, breath: 1.1, bicep, burn: glow * 0.3 });
  a.parts.L.sh.rotation.set(0, 0, 0.25); a.parts.L.el.rotation.set(-0.3, 0, 0); a.parts.R.sh.rotation.set(0, 0, -0.25); a.parts.R.el.rotation.set(-0.3, 0, 0);
};
// acid / energy helpers on the bundle
const muAcidPose = (t: number, amount: number) => {
  const s = MU.acid;
  for (let i = 0; i < s.count; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, a = h2 * Math.PI * 2;
    if (i >= s.count * amount) { s.hide(i); continue; }
    const r = 1.75 + h * 0.9 + Math.sin(t * 2 + i) * 0.08;
    s.put(i, -6 + ((h * 12 + h2 * 3) % 12) + Math.sin(t * 1.3 + i) * 0.15, Math.cos(a) * r, Math.sin(a) * r, 1.8 + h2 * 1.4);
  }
  s.done();
};
const muEnergyStream = (t: number, start: number, to: Vec3, amount = 1, from: Vec3 = [0, 0, 0]) => {
  const s = MU.energy;
  for (let i = 0; i < s.count; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, age = (t - start) * 0.9 + h;
    if (t < start || i >= s.count * amount) { s.hide(i); continue; }
    const u = age % 1, src: Vec3 = [from[0] - 4 + h2 * 8, from[1] + Math.cos(h2 * 6.28) * 1.4, from[2] + Math.sin(h2 * 6.28) * 1.4];
    const p = muMix(src, to, p3Smooth(u)); s.put(i, p[0], p[1] + Math.sin(u * Math.PI) * 0.8, p[2], 1 - u * 0.5);
  }
  s.done();
};

// ---- world test shots (portrait: keep things within about ±1.3 of the target sideways)
const MU_TESTS = [
  { id: 'test-athlete', fn(t: number, u: number, s: Scene) {
    const a = -0.5 + u * 1.0; MU.st.look([Math.sin(a) * 3.6, 1.4, Math.cos(a) * 3.6], [0, 1.05, 0], 40);
    const k = t - s.t0;
    if (k < 2) MU.ath.pose({ t, curlR: muCurl(t, s.t0), dumbbell: true, eyes: 0.5, burn: k > 1 ? 0.8 : 0 });
    else if (k < 3.5) MU.ath.pose({ t, flex: p3Ramp(t, s.t0 + 2, s.t0 + 2.4), bicep: 1.3 });
    else MU.ath.pose({ t, crack: 0.5, curlR: 1.8, dumbbell: true, eyes: 0.4 });
  } },
  { id: 'test-closeup', fn(t: number, u: number, s: Scene) {
    MU.st.look([-0.7, 1.35, 1.1], [-0.25, 1.3, 0.05], 34);
    MU.ath.pose({ t, curlR: 2.0, dumbbell: true, crack: p3Ramp(t, s.t0, s.t0 + 1.5) * 0.6, burn: 0.5, eyes: 0.4 });
  } },
  { id: 'test-micro', fn(t: number, u: number, s: Scene) {
    muMicro(MU.st, [4 + u, 3.0, 7], [0, 2.0, 0], 44);
    const k = t - s.t0; MU.brain.pose(k > 0.5 ? 1 : 0);
    const su = p3Clamp((k - 0.5) / 1.2); MU.signal.visible = k > 0.5 && su < 1; MU.signal.position.copy(MU.nervePath.getPoint(su));
    MU.fibers.forEach((f: any) => f.pose(k > 1.7 ? 0.5 + 0.5 * Math.sin((k - 1.7) * 8) : 0, 0, k > 1.7 ? 1 : 0));
  } },
  { id: 'test-energy', fn(t: number, u: number, s: Scene) {
    muMicro(MU.st, [3.5, 2.5, 7], [0, 1.8, 0], 44);
    MU.battery.visible = true; MU.battery.position.set(0.7, 3.3, 0.5); MU.battery.pose(1 - p3Ramp(t, s.t0 + 0.3, s.t0 + 1.5) * 0.85 + p3Ramp(t, s.t0 + 2, s.t0 + 3.5) * 0.85);
    muEnergyStream(t, s.t0 + 2, [0.7, 3.3, 0.5]);
    MU.thermo.visible = true; MU.thermo.position.set(-0.8, 3.3, 0.5); MU.thermo.pose(p3Ramp(t, s.t0 + 2, s.t0 + 3.6));
  } },
  { id: 'test-acid', fn(t: number, u: number, s: Scene) { muMicro(MU.st, [4, 2.5, 6.5], [0, 0.3, 0], 44); muAcidPose(t, p3Ramp(t, s.t0, s.t0 + 1.5) * (1 - p3Ramp(t, s.t0 + 2.2, s.t0 + 2.8))); } },
  { id: 'test-repair', fn(t: number, u: number, s: Scene) {
    muMicro(MU.st, [2.2, 2.6, 4.2], [0, 1.0, 0.3], 42);
    const heal = p3Ramp(t, s.t0 + 2, s.t0 + 3.5);
    MU.fibers.forEach((f: any) => f.pose(0, 0.55 * (1 - heal), 0, 1 + 0.12 * heal, heal > 0 && heal < 1 ? 1 : 0));
    MU.cells.forEach((c: any, i: number) => { const a = i * 1.05; c.visible = heal < 0.95; const p = muMix([Math.cos(a) * 2, 4 + Math.sin(a), 1], [-0.9 + i * 0.4, 1.65, 0.5 + (i % 2) * 0.4], p3Ramp(t, s.t0 + 0.3, s.t0 + 2)); c.position.set(...p); c.scale.setScalar(0.8 * (1 - heal)); });
  } },
  { id: 'test-mito', fn(t: number, u: number, s: Scene) {
    muMicro(MU.st, [3, 3, 6], [0, 1.6, 0], 44);
    MU.mitos.forEach((m: any, i: number) => { muPop(m, t, s.t0 + 0.2 + i * 0.12, [-1.6 + (i % 5) * 0.8, 1.85 + Math.floor(i / 5) * 0.55, 0.3 + (i % 2) * 0.5], 1); m.rotation.set(0, t * 0.6 + i, Math.sin(t + i) * 0.3); m.mat.emissiveIntensity = 0.15 + muGlowAt(t, s.t0 + 1.5) * 0.6; });
    muEnergyStream(t, s.t0 + 1.5, [0, 4, 0.5], 0.6, [0, 1.8, 0]);
  } },
  { id: 'test-bed', fn(t: number, u: number, s: Scene) {
    muBedLook(MU.st, [0.6 + u * 0.4, 2.6, 2.6], [-0.1, 0.75, 0], 42);
    muLay(MU.sleeper, t, 1 + 0.3 * p3Ramp(t, s.t0 + 1, s.t0 + 2.5), muGlowAt(t, s.t0 + 1));
    MU.zs.forEach((z: THREE.Sprite, i: number) => { const a = ((t - s.t0) * 0.5 + i / 3) % 1; z.visible = true; z.position.set(-0.8 + a * 0.4, 1.0 + a * 1.0, 0.1); z.scale.setScalar(0.15 + a * 0.25); (z.material as THREE.SpriteMaterial).opacity = 1 - a; });
  } },
  { id: 'test-icons', fn(t: number, u: number, s: Scene) {
    MU.st.look([0.3, 1.5, 4.6 - u * 0.5], [0, 1.45, 0], 42);
    MU.ath.pose({ t, flex: 1, bicep: 1.3 });
    MU.icons.forEach((o: THREE.Object3D, i: number) => { muPop(o, t, s.t0 + 0.3 + i * 0.4, [-0.75 + i * 0.75, 2.25, 0.5], 0.42); o.rotation.y = Math.sin(t * 2 + i) * 0.5; });
  } },
];
p3Shots(MU_TESTS, muInit, (t, u, shot, s) => { muRest(t); shot.fn(t, u, s); });
