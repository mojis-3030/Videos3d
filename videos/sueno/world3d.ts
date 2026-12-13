// World of "¿Qué le pasa a tu cerebro si dejas de dormir?" (3D, sharp textures). Every name starts with "sn".
// Two views on one stage: ROOM (bedroom at night, st.scene) and INSIDE (neurons, SN.inside). st.view switches.
const SN: any = {};
const snMix = (a: Vec3, b: Vec3, u: number): Vec3 => [p3Lerp(a[0], b[0], u), p3Lerp(a[1], b[1], u), p3Lerp(a[2], b[2], u)];
const snAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const snPop = (o: THREE.Object3D, t: number, t0: number, p: Vec3, s = 1) => { const k = p3Spring(t, t0, 200, 14); o.visible = k > 0.001; o.position.set(...p); o.scale.setScalar(Math.max(0.001, k * s)); };
const snK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const snPulse = (t: number, t0: number, len = 0.6) => (t < t0 ? 0 : Math.max(0, 1 - (t - t0) / len));
const snShake = (t: number, t0: number, amp = 0.05): Vec3 => { if (t < t0) return [0, 0, 0]; const k = amp * Math.exp(-(t - t0) * 6); return [Math.sin(t * 53) * k, Math.sin(t * 41 + 1) * k, Math.sin(t * 37) * k * 0.5]; };
const snRed = (v: number) => { if (SN.st.grade) SN.st.grade.uniforms.uRed.value = Math.max(SN.st.grade.uniforms.uRed.value, v); };
const snGray = (v: number) => { if (SN.st.grade) SN.st.grade.uniforms.uGray.value = Math.max(SN.st.grade.uniforms.uGray.value, v); };
const snTaper = (r0: number, r1: number, L: number, mat: THREE.Material) => p3Mesh(new THREE.CylinderGeometry(r0, r1, L, 18), mat, { p: [0, -L / 2, 0] });
// crisp canvas textures, cached by key (made once, the first time they're needed)
const SN_TEX = new Map<string, THREE.Texture>();
const snTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  let tx = SN_TEX.get(key); if (tx) return tx;
  tx = p3Paint(w, h, draw); tx.anisotropy = 8; tx.colorSpace = THREE.SRGBColorSpace; SN_TEX.set(key, tx); return tx;
};
let SN_GLOW_TEX: THREE.Texture | null = null;
const snGlow = (color: string, s = 1) => {
  SN_GLOW_TEX = SN_GLOW_TEX || p3Paint(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: SN_GLOW_TEX, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); return sp;
};

// ---- NEURO, the brain (original character, textured hero)
type SnArms = 'rest' | 'head' | 'fists' | 'thumb' | 'stretch' | 'wave';
interface SnPose {
  t: number; eyes?: number; bags?: number; brow?: number; mouth?: number; yawn?: number; spiral?: number; look?: number;
  arms?: SnArms; armK?: number; wobble?: number; tired?: number; angry?: number; dirty?: number; off?: number; wash?: number; washOn?: number; glow?: number; float?: number;
}
const SN_ARMS: Record<SnArms, number[]> = {   // [shoulder z, shoulder x, elbow z, elbow x] for the LEFT arm (+x); the right one mirrors z
  rest: [0.45, -0.1, 0.25, -0.5], head: [2.35, -0.35, 1.35, -0.2], fists: [0.9, -0.95, -0.2, -1.9],
  thumb: [0.6, -1.05, 0.1, -1.25], stretch: [2.75, 0, 0.25, 0], wave: [2.3, -0.2, 0.5, -0.3],
};
const snBrain = () => {
  const U = { uTired: { value: 0 }, uAngry: { value: 0 }, uDirty: { value: 0 }, uOff: { value: 0 }, uWash: { value: -2 }, uWashOn: { value: 0 }, uGlow: { value: 0 }, uT: P3_T };
  const skin = p3Shader(new THREE.MeshStandardMaterial({ color: '#f39db3', roughness: 0.6, envMapIntensity: 0.5 }), 'sn-brain', { uniforms: U, glow: true, bump: 0.045, color: `
    vec3 q = p3Pos * 5.2;
    float n = p3F(q.xy + vec2(q.z * 1.7, 0.0)) * 0.5 + p3F(q.yz * 1.1 + vec2(3.1, q.x)) * 0.5;
    float lines = abs(sin(n * 19.0 + p3N(q.xz * 2.0) * 3.0));
    float sulc = 1.0 - smoothstep(0.0, 0.34, lines);
    float mid = exp(-p3Pos.x * p3Pos.x * 260.0) * smoothstep(-0.05, 0.25, p3Pos.y + p3Pos.z * 0.2);
    float fine = p3N(p3Pos.xy * 70.0 + p3Pos.z * 30.0);
    vec3 base = mix(vec3(0.95, 0.42, 0.58), vec3(1.0, 0.62, 0.72), smoothstep(0.3, 1.0, lines));
    base = mix(base, vec3(0.5, 0.13, 0.27), max(sulc * 0.85, mid));
    base *= 0.94 + 0.08 * fine;
    base = mix(base, vec3(dot(base, vec3(0.33))) * vec3(0.78, 0.8, 0.9), uTired * 0.75);
    base = mix(base, vec3(1.0, 0.18, 0.15) * (0.6 + 0.5 * (1.0 - sulc)), uAngry * 0.7);
    float sp = smoothstep(0.45, 0.58, p3F(p3Pos.xz * 7.0 + p3Pos.y * 5.0)) ;
    base = mix(base, vec3(0.22, 0.3, 0.05) * (0.7 + 0.5 * fine), sp * uDirty);
    vec3 v = p3V(p3Pos.xy * 5.0 + vec2(p3Pos.z * 3.0, 0.0)); float off = step(v.z, uOff);
    float flick = 0.5 + 0.5 * sin(uT * 40.0 + v.z * 30.0);
    base = mix(base, vec3(0.05, 0.05, 0.09), off * (0.82 + 0.15 * flick));
    float w = exp(-pow((p3Pos.x - uWash) * 5.5, 2.0)) * uWashOn;
    base = mix(base, vec3(0.35, 0.75, 1.0), w * 0.6);
    diffuseColor.rgb = base;
    p3Ht = sqrt(clamp(lines, 0.0, 1.0)) * (1.0 - mid) + fine * 0.015 + sp * uDirty * 0.3;
    p3Glow = vec3(1.0, 0.25, 0.5) * uGlow * (1.0 - sulc) * 0.5 + vec3(1.0, 0.1, 0.05) * uAngry * (1.0 - sulc) * 0.35 + vec3(0.2, 0.7, 1.0) * w * 0.9;` });
  const geo = p3Blob((x, y, z) => {
    const groove = 1 - 0.09 * Math.exp(-x * x * 70) * p3Clamp((y + z * 0.3 + 0.1) * 2.5);
    const bump = 1 + 0.016 * Math.sin(x * 31 + Math.sin(y * 17) * 2) * Math.sin(z * 27 + y * 11) + 0.01 * Math.sin(y * 40 + x * 9);
    const lobe = 1 + 0.07 * Math.exp(-((y + 0.35) ** 2) * 14) * Math.abs(x);
    return [x * 0.64 * groove * bump * lobe, (y < 0 ? y * 0.84 : y) * 0.5 * bump, z * 0.55 * groove * bump];
  }, undefined, 110, 80);
  const root = p3Group(), body = p3Group(); root.add(body);
  body.add(p3Mesh(geo, skin));
  const stemM = p3Std('#e2879e', 0.5);
  body.add(p3Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.2, 18), stemM, { p: [0, -0.44, -0.2], r: [0.3, 0, 0] }));
  body.add(p3Mesh(new THREE.SphereGeometry(0.17, 24, 16), skin, { p: [0, -0.33, -0.33], s: [1.4, 0.7, 1] }));   // cerebellum
  // face
  const white = p3Std('#fbfbff', 0.25), iris = p3Std('#3d8fe0', 0.3), pupilM = p3Std('#0b0d16', 0.2), shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lidM = p3Std('#ef92a9', 0.45), bagM = new THREE.MeshStandardMaterial({ color: '#6b3d8f', roughness: 0.6, transparent: true, opacity: 0.85 });
  const spiralTex = snTex('spiral', 256, 256, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 128, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#1a1030'; c.lineWidth = 14; c.beginPath(); for (let a = 0; a < 6 * Math.PI; a += 0.05) { const r = 4 + a * 6.2; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.stroke(); });
  const eyes = [-1, 1].map((s) => {
    const g = p3Group(); g.position.set(s * 0.2, -0.04, 0.45); body.add(g);
    g.add(p3Mesh(new THREE.SphereGeometry(0.125, 32, 24), white));
    const look = p3Group(); g.add(look);
    look.add(p3Mesh(new THREE.SphereGeometry(0.068, 24, 16), iris, { p: [0, 0, 0.088], s: [1, 1, 0.45] }));
    look.add(p3Mesh(new THREE.SphereGeometry(0.036, 18, 12), pupilM, { p: [0, 0, 0.112], s: [1, 1, 0.4] }));
    look.add(p3Mesh(new THREE.SphereGeometry(0.014, 10, 8), shine, { p: [0.022, 0.026, 0.122] }));
    const spiral = p3Mesh(new THREE.CircleGeometry(0.085, 32), new THREE.MeshBasicMaterial({ map: spiralTex }), { p: [0, 0, 0.128], shadow: false }); g.add(spiral);
    const lid = p3Mesh(new THREE.SphereGeometry(0.133, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM); g.add(lid);
    const lidLow = p3Mesh(new THREE.SphereGeometry(0.131, 32, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), lidM); g.add(lidLow);
    const bag = p3Mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 28, Math.PI * 0.8), bagM, { p: [0, -0.07, 0.07], r: [0.3, 0, Math.PI + Math.PI * 0.1], s: [1, 0.55, 1] }); g.add(bag);
    const brow = p3Mesh(new THREE.CapsuleGeometry(0.018, 0.12, 6, 12), p3Std('#7a2c45', 0.5), { p: [0, 0.17, 0.08], r: [0, 0, Math.PI / 2] }); g.add(brow);
    return { g, look, spiral, lid, bag, brow, s };
  });
  eyes.forEach((E) => E.g.traverse((o) => { o.castShadow = false; }));
  const mouthM = p3Std('#7a2038', 0.4);
  const smile = p3Mesh(new THREE.TorusGeometry(0.075, 0.017, 10, 28, Math.PI), mouthM, { p: [0, -0.24, 0.43] }); body.add(smile);
  const yawn = p3Group(p3Mesh(new THREE.SphereGeometry(0.07, 24, 16), p3Std('#3a0f1e', 0.5), { s: [1, 1, 0.35] }), p3Mesh(new THREE.SphereGeometry(0.04, 16, 10), p3Std('#e8607a', 0.5), { p: [0, -0.035, 0.012], s: [1, 0.5, 0.3] }));
  yawn.position.set(0, -0.25, 0.44); body.add(yawn);
  const cheeks = [-1, 1].map((s) => { const c = p3Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshStandardMaterial({ color: '#ff6f8f', transparent: true, opacity: 0.55, roughness: 0.6 }), { p: [s * 0.33, -0.17, 0.4], s: [1, 0.6, 0.3] }); body.add(c); return c; });
  // arms: shoulder, elbow, wrist; mitten hands with a thumb
  const armM = p3Std('#ec8fa7', 0.45);
  const arm = (s: number) => {
    const sh = p3Group(); sh.position.set(s * 0.6, -0.12, 0.04); body.add(sh);
    sh.add(p3Mesh(new THREE.SphereGeometry(0.06, 18, 12), armM), snTaper(0.05, 0.04, 0.26, armM));
    const el = p3Group(); el.position.y = -0.26; sh.add(el);
    el.add(p3Mesh(new THREE.SphereGeometry(0.043, 16, 10), armM), snTaper(0.04, 0.034, 0.22, armM));
    const wr = p3Group(); wr.position.y = -0.22; el.add(wr);
    wr.add(p3Mesh(new THREE.SphereGeometry(0.065, 20, 14), armM, { p: [0, -0.06, 0], s: [1, 1.1, 0.7] }));
    const th = p3Mesh(new THREE.CapsuleGeometry(0.022, 0.05, 6, 10), armM, { p: [-s * 0.055, -0.035, 0.02], r: [0, 0, -s * 0.7] }); wr.add(th);
    return { sh, el, wr, th, s };
  };
  const arms = [arm(1), arm(-1)];
  const setArm = (a: ReturnType<typeof arm>, name: SnArms, k: number, t: number) => {
    const R = SN_ARMS.rest, P = SN_ARMS[name], s = a.s, L = (i: number) => p3Lerp(R[i], P[i], k);
    let wav = 0; if (name === 'wave' && s > 0) wav = Math.sin(t * 10) * 0.35 * k;
    const useP = name === 'thumb' && s > 0 ? 0 : 1;   // thumbs up with the right hand only
    const M = (i: number) => (useP ? L(i) : R[i]);
    a.sh.rotation.set(M(1) + Math.sin(t * 2.1 + s) * 0.04, 0, s * M(0));
    a.el.rotation.set(M(3), 0, s * (M(2) + wav));
    a.wr.rotation.set(0, 0, name === 'thumb' && s < 0 ? -s * 1.5 * k : 0);
    a.th.rotation.z = -s * (name === 'thumb' && s < 0 ? -0.4 * k + 0.7 * (1 - k) : 0.7);
  };
  return Object.assign(root, {
    pose(p: SnPose) {
      const t = p.t, fl = p.float ?? 1, wob = p.wobble ?? 0;
      body.position.y = Math.sin(t * 1.8) * 0.04 * fl;
      body.rotation.set(Math.sin(t * 1.3) * 0.04 * fl + wob * Math.sin(t * 2.6) * 0.08, Math.sin(t * 0.9) * 0.08 * fl, wob * Math.sin(t * 3.1) * 0.22);
      U.uTired.value = p.tired ?? 0; U.uAngry.value = p.angry ?? 0; U.uDirty.value = p.dirty ?? 0; U.uOff.value = p.off ?? 0; U.uWash.value = p.wash ?? -2; U.uWashOn.value = p.washOn ?? 0; U.uGlow.value = p.glow ?? 0;
      const e = p3Clamp(p.eyes ?? 1), sp = p.spiral ?? 0, lk = p.look ?? 0;
      for (const E of eyes) {
        E.lid.rotation.x = p3Lerp(1.6, -0.78, e); E.lid.visible = true;
        E.spiral.visible = sp > 0.5; E.spiral.rotation.z = -t * 7 * E.s; E.look.visible = sp <= 0.5;
        E.look.rotation.set(0, lk * 0.4, 0);
        E.bag.scale.set(1, 0.55, 1).multiplyScalar(Math.max(0.001, p.bags ?? 0)); E.bag.visible = (p.bags ?? 0) > 0.02;
        const b = p.brow ?? 0;   // 1 angry, -1 tired/sad
        E.brow.rotation.z = Math.PI / 2 + E.s * (b > 0 ? -0.5 * b : 0.35 * b); E.brow.position.y = 0.17 - Math.abs(b) * 0.02 + (1 - e) * -0.03;
      }
      const m = p.mouth ?? 0.6, y = p.yawn ?? 0;
      smile.rotation.z = m >= 0 ? Math.PI : 0; smile.scale.set(1, Math.max(0.15, Math.abs(m)), 1); smile.position.y = m >= 0 ? -0.22 : -0.29; smile.visible = y < 0.2;
      yawn.visible = y >= 0.2; yawn.scale.set(1 - y * 0.15, 0.4 + y * 0.9, 1);
      cheeks.forEach((c) => { c.visible = (p.angry ?? 0) < 0.3 && (p.tired ?? 0) < 0.5; });
      const name = p.arms ?? 'rest', k = p.armK ?? 1; arms.forEach((a) => setArm(a, name, k, t));
    },
    body, U,
  });
};

// ---- props
const snGlass = () => new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
const snWood = (key: string, color = '#7a4a2c') => p3Shader(new THREE.MeshStandardMaterial({ color, roughness: 0.62 }), key, { bump: 0.012, color: `
  float g = 0.5 + 0.5 * sin(p3World.x * 26.0 + p3F(p3World.xz * vec2(2.0, 14.0) + p3World.y * 3.0) * 7.0);
  float fine = p3N(p3World.xz * vec2(30.0, 220.0) + p3World.y * 50.0);
  diffuseColor.rgb *= (0.78 + 0.22 * g) * (0.9 + 0.14 * fine); p3Ht = g * 0.6 + fine * 0.4;` });
// digital clock with crisp numbers
const snClockFace = (txt: string, col = '#ff3b3b') => snTex('clock-' + txt + col, 512, 224, (c) => {
  c.fillStyle = '#07080c'; c.fillRect(0, 0, 512, 224);
  c.font = 'bold 140px "DejaVu Sans Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillText('88:88', 256, 118);
  c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(txt, 256, 118);
});
const snDigital = () => {
  const faceM = new THREE.MeshBasicMaterial({ map: snClockFace('24:00'), toneMapped: false });
  const g = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(0.62, 0.32, 0.2, 3, 0.05), p3Std('#20232c', 0.35, 0.3)), p3Mesh(new THREE.PlaneGeometry(0.54, 0.236), faceM, { p: [0, 0, 0.101], shadow: false }));
  const gl = snGlow('#ff3030', 1.1); gl.position.z = 0.15; g.add(gl);
  return Object.assign(g, { show(txt: string, col = '#ff3b3b', blink = 1) { faceM.map = snClockFace(txt, col); faceM.color.setScalar(blink); gl.material.color.set(col); gl.material.opacity = 0.5 * blink; } });
};
// wall clock
const snWallClock = () => {
  const face = snTex('wallclock', 512, 512, (c) => {
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(256, 256, 256, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#20232c'; c.font = 'bold 64px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 236 : 226; c.lineWidth = i % 5 ? 3 : 7; c.strokeStyle = '#20232c'; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 250, 256 - Math.cos(a) * 250); c.stroke(); }
  });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 48), p3Std('#e5484d', 0.4), { r: [Math.PI / 2, 0, 0] }), p3Mesh(new THREE.CircleGeometry(0.37, 48), new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 }), { p: [0, 0, 0.041], shadow: false }));
  const handM = p3Std('#1b1d24', 0.4), mk = (L: number, w: number, z: number) => { const h = p3Group(p3Mesh(new THREE.BoxGeometry(w, L, 0.012), handM, { p: [0, L / 2 - 0.03, 0] })); h.position.z = z; g.add(h); return h; };
  const hr = mk(0.2, 0.03, 0.05), mn = mk(0.3, 0.02, 0.06);
  g.add(p3Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 16), p3Std('#e5484d', 0.4), { p: [0, 0, 0.07], r: [Math.PI / 2, 0, 0] }));
  return Object.assign(g, { set(hours: number) { mn.rotation.z = -hours * Math.PI * 2; hr.rotation.z = -hours * Math.PI * 2 / 12; } });
};
// hourglass: level 0 (all sand on top) .. 1 (all down)
const snHourglass = () => {
  const glass = snGlass(), sandM = p3Shader(new THREE.MeshStandardMaterial({ color: '#a77bff', roughness: 0.8, emissive: '#6a3cff', emissiveIntensity: 0.25 }), 'sn-sand', { bump: 0.02, color: `float g = p3N(p3Pos.xz * 160.0 + p3Pos.y * 90.0); diffuseColor.rgb *= 0.8 + 0.35 * g; p3Ht = g;` });
  const prof = [[0.02, 0], [0.2, 0.06], [0.24, 0.2], [0.18, 0.36], [0.04, 0.48], [0.035, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
  const bulb = new THREE.LatheGeometry(prof, 40);
  const g = p3Group(p3Mesh(bulb, glass, { shadow: false }), p3Mesh(bulb, glass, { r: [Math.PI, 0, 0], p: [0, 1.0, 0], shadow: false }));
  const wood = snWood('sn-wood-hg', '#8a5631');
  for (const y of [-0.04, 1.04]) g.add(p3Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 40), wood, { p: [0, y, 0] }));
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; g.add(p3Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.08, 12), wood, { p: [Math.cos(a) * 0.26, 0.5, Math.sin(a) * 0.26] })); }
  const top = p3Mesh(new THREE.ConeGeometry(0.2, 0.32, 40), sandM, { r: [Math.PI, 0, 0] }); g.add(top);
  const bot = p3Mesh(new THREE.ConeGeometry(0.21, 0.26, 40), sandM); g.add(bot);
  const stream = p3Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 8), sandM, { p: [0, 0.3, 0] }); g.add(stream);
  g.children.forEach((c) => { (c as THREE.Mesh).renderOrder = 1; });
  return Object.assign(g, { pose(level: number, t: number) {
    const a = Math.max(0.02, 1 - level), b = Math.max(0.02, level);
    top.scale.set(Math.cbrt(a), a ** 0.7, Math.cbrt(a)); top.position.y = 0.52 + 0.16 * (a ** 0.7) + (1 - a) * 0.0;
    bot.scale.set(Math.cbrt(b) * 1.0, b ** 0.7, Math.cbrt(b)); bot.position.y = 0.0 + 0.13 * (b ** 0.7);
    stream.visible = level > 0.01 && level < 0.99; stream.scale.x = stream.scale.z = 1 + 0.2 * Math.sin(t * 30);
  } });
};
// reaction gauge: needle 0 (fast, green) .. 1 (slow, red)
const snGauge = () => {
  const face = snTex('gauge', 512, 300, (c) => {
    c.fillStyle = '#141824'; c.beginPath(); c.arc(256, 270, 250, Math.PI, 0); c.fill();
    const cols = ['#2fd07a', '#9ad83a', '#ffd23a', '#ff8a2a', '#ff3b3b'];
    cols.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 44; c.beginPath(); c.arc(256, 270, 200, Math.PI + i * Math.PI / 5 + 0.02, Math.PI + (i + 1) * Math.PI / 5 - 0.02); c.stroke(); });
    c.fillStyle = '#ffffff'; c.font = 'bold 34px "DejaVu Sans", sans-serif'; c.textAlign = 'center';
    c.fillText('RÁPIDO', 120, 290); c.fillText('LENTO', 392, 290);
    c.font = 'bold 30px "DejaVu Sans", sans-serif'; c.fillStyle = '#ffd23a'; c.fillText('REFLEJOS', 256, 150);
  });
  const g = p3Group(p3Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 48, 1, false, -Math.PI / 2, Math.PI), p3Std('#2a3040', 0.35, 0.4), { r: [Math.PI / 2, 0, 0], p: [0, 0, -0.045] }));
  const fm = new THREE.MeshBasicMaterial({ map: face, transparent: true, toneMapped: false });
  g.add(p3Mesh(new THREE.PlaneGeometry(1.06, 0.62), fm, { p: [0, 0.24, 0.0], shadow: false }));
  const needle = p3Group(p3Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.02), p3Std('#ffffff', 0.3, 0, 0.4), { p: [0, 0.2, 0.02] })); needle.position.set(0, -0.05, 0.02); g.add(needle);
  g.add(p3Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), p3Std('#e5484d', 0.4), { p: [0, -0.05, 0.03], r: [Math.PI / 2, 0, 0] }));
  return Object.assign(g, { pose(v: number, t: number) { needle.rotation.z = p3Lerp(1.3, -1.3, p3Clamp(v)) + Math.sin(t * 23) * 0.03 * v; } });
};
const snWine = () => {
  const glass = snGlass();
  const prof = [[0, 0], [0.11, 0.005], [0.11, 0.015], [0.012, 0.03], [0.012, 0.2], [0.05, 0.23], [0.1, 0.3], [0.11, 0.4], [0.1, 0.46]].map(([x, y]) => new THREE.Vector2(x, y));
  const liq = p3Mesh(new THREE.LatheGeometry([[0, 0.215], [0.05, 0.23], [0.095, 0.29], [0.103, 0.34], [0, 0.34]].map(([x, y]) => new THREE.Vector2(x, y)), 32), new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: 0.15, emissive: '#5a0a10', emissiveIntensity: 0.4 }));
  const g = p3Group(liq, p3Mesh(new THREE.LatheGeometry(prof, 40), glass, { shadow: false }));
  return g;
};
const snStar = (color = '#ffd23a') => { const pts: number[][] = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.045 : 0.11; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); geo.center(); return p3Mesh(geo, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.3 })); };
const snHeart = () => { const s = new THREE.Shape(); s.moveTo(0, -0.3); s.bezierCurveTo(-0.05, -0.2, -0.38, -0.05, -0.32, 0.15); s.bezierCurveTo(-0.27, 0.32, -0.05, 0.32, 0, 0.17); s.bezierCurveTo(0.05, 0.32, 0.27, 0.32, 0.32, 0.15); s.bezierCurveTo(0.38, -0.05, 0.05, -0.2, 0, -0.3); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }); geo.center(); return p3Group(p3Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ff3d6e', emissive: '#ff2050', emissiveIntensity: 0.35, roughness: 0.3 }))); };
const snCheck = () => { const geo = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.3, 0.02], [-0.18, 0.14], [-0.08, 0.02], [0.2, 0.32], [0.32, 0.2], [-0.08, -0.22]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); geo.center(); return p3Group(p3Mesh(geo, new THREE.MeshStandardMaterial({ color: '#2fd07a', emissive: '#1fb060', emissiveIntensity: 0.4, roughness: 0.3 }))); };
const snWarn = () => {
  const tex = snTex('warn', 512, 512, (c) => { c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(256, 30); c.lineTo(490, 460); c.lineTo(22, 460); c.closePath(); c.fill(); c.lineWidth = 26; c.strokeStyle = '#141414'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(256, 70); c.lineTo(455, 440); c.lineTo(57, 440); c.closePath(); c.stroke(); c.fillStyle = '#141414'; c.font = 'bold 260px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 256, 300); });
  const tri = new THREE.Shape([new THREE.Vector2(0, 0.5), new THREE.Vector2(0.46, -0.34), new THREE.Vector2(-0.46, -0.34)]);
  const g = p3Group(p3Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: false }), p3Std('#e0b020', 0.4), { p: [0, 0, -0.06] }), p3Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), { p: [0, 0.07, 0.0], shadow: false }));
  return g;
};
// calendar: shows a day number; flip(k) turns the top page
const snCalPage = (n: number) => snTex('cal-' + n, 512, 512, (c) => {
  c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#e5484d'; c.fillRect(0, 0, 512, 130);
  c.fillStyle = '#ffffff'; c.font = 'bold 66px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DÍA', 256, 68);
  c.fillStyle = '#1b1d24'; c.font = 'bold 280px "DejaVu Sans", sans-serif'; c.fillText(String(n), 256, 330);
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2; for (let y = 160; y < 512; y += 44) { c.beginPath(); c.moveTo(20, y); c.lineTo(492, y); c.stroke(); }
});
const snCalendar = () => {
  const back = new THREE.MeshStandardMaterial({ map: snCalPage(1), roughness: 0.7 }), flipM = new THREE.MeshStandardMaterial({ map: snCalPage(1), roughness: 0.7, side: THREE.DoubleSide });
  const g = p3Group(p3Mesh(new THREE.BoxGeometry(0.82, 0.86, 0.06), p3Std('#2a2f3c', 0.5), { p: [0, -0.02, -0.04] }), p3Mesh(new THREE.PlaneGeometry(0.76, 0.76), back, { p: [0, -0.04, 0.0] }));
  for (const x of [-0.25, 0.25]) g.add(p3Mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 16), p3Std('#c9ced8', 0.3, 0.8), { p: [x, 0.36, 0.01], r: [0, Math.PI / 2, 0] }));
  const hinge = p3Group(); hinge.position.set(0, 0.34, 0.012); g.add(hinge);
  const page = p3Mesh(new THREE.PlaneGeometry(0.76, 0.76), flipM, { p: [0, -0.38, 0] }); hinge.add(page);
  return Object.assign(g, { show(day: number) { const n = Math.min(11, Math.max(1, Math.floor(day))), f = day - Math.floor(day); back.map = snCalPage(Math.min(11, n + 1)); flipM.map = snCalPage(n); if (n >= 11) { back.map = snCalPage(11); hinge.visible = false; return; } hinge.visible = true; hinge.rotation.x = -p3Smooth(p3Clamp(f * 1.6)) * 2.9; } });
};
// the hallucination: an original shadow blob with glowing eyes
const snShadow = () => {
  const m = new THREE.MeshStandardMaterial({ color: '#07060d', roughness: 0.9, transparent: true, opacity: 0.92 });
  const geo = p3Blob((x, y, z) => [x * 0.5, y * 0.85 + (y < 0 ? y * 0.3 : 0), z * 0.35], undefined, 40, 30);
  const body = p3Mesh(geo, m);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#fff3a0' });
  const eyes = [-1, 1].map((s) => { const e = p3Group(p3Mesh(new THREE.SphereGeometry(0.06, 16, 12), eyeM, { s: [1.3, 0.7, 0.5] }), snGlow('#ffd23a', 0.45)); e.position.set(s * 0.15, 0.3, 0.33); return e; });
  const g = p3Group(body, ...eyes);
  return Object.assign(g, { pose(t: number, k: number) { body.scale.set(1 + 0.06 * Math.sin(t * 3), 1 + 0.08 * Math.sin(t * 2.3 + 1), 1); m.opacity = 0.92 * k; eyes.forEach((e, i) => { e.scale.set(1, 0.15 + 0.85 * (Math.sin(t * 1.7 + i * 0.2) > -0.85 ? 1 : 0.1), 1); e.visible = k > 0.1; }); } });
};
const snZ = () => { const tex = snTex('z', 128, 128, (c) => { c.fillStyle = '#ffffff'; c.font = 'bold 110px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', 64, 70); }); return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); };

// ---- inside the brain
const snNeuron = (seed: number) => {
  const r = p3Rnd(seed);
  const U = { uFire: { value: 0 }, uFade: { value: 0 } };
  const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#c07cff', roughness: 0.35 }), 'sn-neuron', { uniforms: U, glow: true, bump: 0.03, color: `
    vec3 v = p3V(p3Pos.xy * 9.0 + p3Pos.z * 6.0); float edge = 1.0 - smoothstep(0.0, 0.08, v.y - v.x);
    float n = p3F(p3Pos.xz * 12.0 + p3Pos.y * 4.0);
    vec3 base = mix(vec3(0.45, 0.25, 0.85), vec3(0.95, 0.55, 1.0), n);
    base = mix(base, vec3(0.2, 0.08, 0.35), edge * 0.6);
    diffuseColor.rgb = mix(base, vec3(0.12, 0.12, 0.16), uFade);
    p3Ht = n - edge * 0.6;
    p3Glow = vec3(0.6, 0.3, 1.0) * (0.15 + uFire * 1.2) * (1.0 - edge) * (1.0 - uFade);` });
  const soma = p3Blob((x, y, z) => { const f = 1 + 0.18 * Math.sin(x * 4 + seed) * Math.sin(y * 3 + seed * 2) + 0.1 * Math.sin(z * 6 + seed); return [x * 0.32 * f, y * 0.28 * f, z * 0.3 * f]; }, undefined, 40, 30);
  const g = p3Group(p3Mesh(soma, m));
  for (let i = 0; i < 7; i++) {
    const a = r() * Math.PI * 2, b = (r() - 0.5) * 2.4, L = 0.9 + r() * 1.1, d: Vec3 = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
    const pts = [0, 0.4, 0.75, 1].map((u, j) => [d[0] * L * u + (j ? (r() - 0.5) * 0.25 : 0), d[1] * L * u + (j ? (r() - 0.5) * 0.25 : 0), d[2] * L * u + (j ? (r() - 0.5) * 0.25 : 0)]);
    const crv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const tube = new THREE.TubeGeometry(crv, 24, 0.045, 8), pos = tube.attributes.position, pp = new THREE.Vector3();
    for (let k = 0; k < pos.count; k++) { const seg = Math.floor(k / 9) / 24, ctr = crv.getPoint(seg); pp.set(pos.getX(k), pos.getY(k), pos.getZ(k)).sub(ctr).multiplyScalar(1 - seg * 0.75).add(ctr); pos.setXYZ(k, pp.x, pp.y, pp.z); }
    tube.computeVertexNormals();
    g.add(p3Mesh(tube, m));
  }
  return Object.assign(g, { U });
};
const snAmygdala = () => {
  const U = { uHot: { value: 0 } };
  const m = p3Shader(new THREE.MeshStandardMaterial({ color: '#e5484d', roughness: 0.35, envMapIntensity: 0.3 }), 'sn-amyg', { uniforms: U, glow: true, bump: 0.05, color: `
    vec3 q = p3Pos * 6.0; float n = p3F(q.xy + q.z) * 0.6 + p3F(q.yz * 1.3) * 0.4; float lines = abs(sin(n * 22.0)); float sulc = 1.0 - smoothstep(0.0, 0.2, lines);
    vec3 base = mix(vec3(0.45, 0.02, 0.06), vec3(0.85, 0.12, 0.14), n); base = mix(base, vec3(0.35, 0.03, 0.08), sulc * 0.7);
    diffuseColor.rgb = base; p3Ht = -sulc; p3Glow = vec3(1.0, 0.15, 0.05) * (0.15 + uHot * 2.2) * (1.0 - sulc * 0.7);` });
  const geo = p3Blob((x, y, z) => [x * 0.36 * (1 - y * 0.3) + 0.22 * y * y, y * 0.66, z * 0.32], undefined, 60, 44);
  const g = p3Group(p3Mesh(geo, m, { r: [0, 0, 0.35] }));
  const glow = snGlow('#ff3020', 2.4); g.add(glow);
  return Object.assign(g, { pose(hot: number, t: number) { U.uHot.value = hot; const b = 1 + 0.06 * hot * Math.max(0, Math.sin(t * 9)); g.scale.setScalar(b); glow.material.opacity = 0.15 + hot * 0.6; } });
};

// ---- sets
const snInit = (w: World) => {
  SN.r = w.renderer; const st = SN.st = p3Stage(w, { finish: { vignette: 0.42, sat: 1.3, curve: 0.36, grain: 0.006 } });
  // ROOM (night bedroom)
  const room = st.scene; room.background = new THREE.Color('#0d1430'); (room as any).environmentIntensity = 0.45;
  SN.hemi = new THREE.HemisphereLight('#7f96ff', '#1a1022', 0.55); room.add(SN.hemi);
  const moon = new THREE.DirectionalLight('#9fb4ff', 1.1); moon.position.set(-3, 5, 4); SN.moonL = moon; moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); room.add(moon);
  const key = new THREE.DirectionalLight('#ffe6f0', 0.75); key.position.set(2, 3, 6); room.add(key); SN.keyL = key;
  SN.lamp = new THREE.PointLight('#ffb36b', 7, 7, 1.5); SN.lamp.position.set(1.85, 1.35, -1.0); room.add(SN.lamp);
  SN.rim = new THREE.PointLight('#8a6bff', 4, 6, 1.5); SN.rim.position.set(-1.4, 2.4, -0.6); room.add(SN.rim);
  const floorM = p3Shader(new THREE.MeshStandardMaterial({ color: '#7a5034', roughness: 0.55 }), 'sn-floor', { bump: 0.015, color: `
    vec2 p = p3World.xz * vec2(1.0, 4.0); float row = floor(p.y); float off = p3H1(vec2(row, 3.0)) * 3.0; float plank = floor(p.x * 0.6 + off);
    float g = 0.5 + 0.5 * sin(p3World.x * 18.0 + p3F(vec2(p3World.x * 1.5, p3World.z * 30.0) + row) * 6.0);
    float seam = max(step(0.965, fract(p.y)), step(0.985, fract(p.x * 0.6 + off)));
    float tone = 0.82 + 0.3 * p3H1(vec2(plank, row));
    diffuseColor.rgb *= tone * (0.82 + 0.2 * g) * (1.0 - seam * 0.55); p3Ht = g * 0.5 - seam;` });
  const fl = p3Mesh(new THREE.PlaneGeometry(14, 14), floorM, { r: [-Math.PI / 2, 0, 0], shadow: false }); fl.receiveShadow = true; room.add(fl);
  const wallM = p3Shader(new THREE.MeshStandardMaterial({ color: '#2f3f86', roughness: 0.85, envMapIntensity: 0.4 }), 'sn-wall', { bump: 0.01, color: `
    float stripe = smoothstep(0.42, 0.46, abs(fract(p3World.x * 2.2) - 0.5)); float dots = 1.0 - smoothstep(0.05, 0.07, length(fract(p3World.xy * vec2(4.4, 4.4) + vec2(0.0, 0.5)) - 0.5));
    float n = p3N(p3World.xy * 60.0);
    vec3 c = mix(vec3(0.19, 0.25, 0.55), vec3(0.24, 0.31, 0.64), stripe); c = mix(c, vec3(0.5, 0.58, 0.9), dots * 0.25);
    c = mix(c, vec3(0.55, 0.42, 0.5), step(p3World.y, 0.75));
    c *= 0.94 + 0.08 * n; diffuseColor.rgb = c; p3Ht = n * 0.4 + step(abs(p3World.y - 0.75), 0.02);` });
  room.add(p3Mesh(new THREE.BoxGeometry(14, 6, 0.2), wallM, { p: [0, 3, -2.3] }), p3Mesh(new THREE.BoxGeometry(0.2, 6, 10), wallM, { p: [-3.2, 3, 2] }));
  // window: night sky -> dawn, moon and sun
  SN.skyU = { uDawn: { value: 0 } };
  const skyM = p3Shader(new THREE.MeshBasicMaterial({ color: '#ffffff' }), 'sn-sky', { uniforms: SN.skyU, color: `
    float y = p3Uv.y; vec3 night = mix(vec3(0.03, 0.05, 0.16), vec3(0.1, 0.16, 0.4), y);
    float st = step(0.985, p3H1(floor(p3Uv * vec2(60.0, 50.0)))) * (1.0 - uDawn);
    vec3 dawn = mix(vec3(1.0, 0.55, 0.25), vec3(0.45, 0.65, 1.0), y);
    diffuseColor.rgb = mix(night, dawn, uDawn) + st;` });
  const W0: Vec3 = [-1.45, 2.35, -2.19];
  room.add(p3Mesh(new THREE.PlaneGeometry(1.3, 1.25), skyM, { p: W0, shadow: false }));
  SN.moon = p3Group(p3Mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshBasicMaterial({ color: '#fff4c8' }), { shadow: false }), snGlow('#fff2b0', 0.9)); room.add(SN.moon);
  SN.sun = p3Group(p3Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshBasicMaterial({ color: '#ffd27a' }), { shadow: false }), snGlow('#ffb040', 1.4)); room.add(SN.sun);
  SN.W0 = W0;
  const frameM = p3Std('#ece6da', 0.5);
  for (const [x, y, w2, h2] of [[0, 0.66, 1.42, 0.08], [0, -0.66, 1.42, 0.08], [-0.68, 0, 0.08, 1.4], [0.68, 0, 0.08, 1.4], [0, 0, 0.04, 1.25], [0, 0, 1.3, 0.04]]) room.add(p3Mesh(new THREE.BoxGeometry(w2, h2, 0.08), frameM, { p: [W0[0] + x, W0[1] + y, -2.15] }));
  room.add(p3Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.2), frameM, { p: [W0[0], W0[1] - 0.72, -2.1] }));
  // bed with a cloth blanket and pillow
  const wood = snWood('sn-wood-bed');
  const bed = p3Group(); bed.position.set(0.15, 0, -1.25); room.add(bed);
  bed.add(p3Mesh(new THREE.BoxGeometry(1.7, 0.32, 2.0), wood, { p: [0, 0.18, 0] }), p3Mesh(new THREE.BoxGeometry(1.8, 1.15, 0.1), wood, { p: [0, 0.58, -1.0] }));
  bed.add(p3Mesh(new THREE.RoundedBoxGeometry(1.62, 0.22, 1.92, 3, 0.08), p3Std('#f4f2ee', 0.85), { p: [0, 0.44, 0] }));
  const clothM = p3Shader(new THREE.MeshStandardMaterial({ color: '#e05a7a', roughness: 0.9 }), 'sn-cloth', { bump: 0.02, color: `
    vec2 p = p3World.xz * 40.0; float weave = 0.5 + 0.25 * sin(p.x * 3.14) + 0.25 * sin(p.y * 3.14);
    float check = step(0.5, fract(p3World.x * 2.5)) + step(0.5, fract(p3World.z * 2.5)); check = mod(check, 2.0);
    vec3 c = mix(vec3(0.86, 0.33, 0.45), vec3(0.98, 0.62, 0.42), check * 0.6); diffuseColor.rgb = c * (0.88 + 0.16 * weave); p3Ht = weave;` });
  SN.blanket = p3Mesh(new THREE.RoundedBoxGeometry(1.7, 0.14, 1.3, 3, 0.06), clothM, { p: [0, 0.58, 0.36] }); bed.add(SN.blanket);
  SN.pillow = p3Mesh(new THREE.RoundedBoxGeometry(1.1, 0.2, 0.5, 4, 0.09), p3Std('#ffffff', 0.85), { p: [0, 0.64, -0.62] }); bed.add(SN.pillow);
  SN.bed = bed;
  // nightstand, lamp, digital clock, phone
  const ns = p3Group(p3Mesh(new THREE.BoxGeometry(0.6, 0.62, 0.5), wood, { p: [0, 0.31, 0] }), p3Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.02), snWood('sn-wood-dr', '#5e3820'), { p: [0, 0.38, 0.26] }));
  ns.add(p3Mesh(new THREE.SphereGeometry(0.025, 10, 8), p3Std('#d9c27a', 0.3, 0.8), { p: [0, 0.38, 0.28] }));
  ns.add(p3Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.45, 12), p3Std('#d9d3c7', 0.4), { p: [0.15, 0.85, -0.1] }), p3Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.24, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb060', emissiveIntensity: 0.9, side: THREE.DoubleSide }), { p: [0.15, 1.12, -0.1] }));
  ns.position.set(1.55, 0, -1.0); room.add(ns);
  SN.clock = snDigital(); SN.clock.position.set(1.45, 0.78, -0.82); SN.clock.rotation.y = -0.35; room.add(SN.clock);
  SN.phone = p3Group(p3Mesh(new THREE.RoundedBoxGeometry(0.16, 0.02, 0.3, 2, 0.008), p3Std('#111318', 0.3, 0.4)), p3Mesh(new THREE.PlaneGeometry(0.14, 0.27), new THREE.MeshBasicMaterial({ color: '#6fb6ff', toneMapped: false }), { p: [0, 0.011, 0], r: [-Math.PI / 2, 0, 0], shadow: false }));
  SN.phone.position.set(1.72, 0.63, -0.85); room.add(SN.phone);
  SN.wallClock = snWallClock(); SN.wallClock.position.set(0.95, 2.55, -2.18); room.add(SN.wallClock);
  // rug
  const rugM = p3Shader(new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: 0.95 }), 'sn-rug', { bump: 0.02, color: `float r = length(p3Pos.xy); float ring = step(0.5, fract(r * 5.0)); float fib = p3N(p3Pos.xy * 260.0); diffuseColor.rgb = mix(vec3(0.95, 0.75, 0.3), vec3(0.88, 0.4, 0.35), ring) * (0.85 + 0.25 * fib); p3Ht = fib;` });
  const rug = p3Mesh(new THREE.CircleGeometry(1.3, 64), rugM, { r: [-Math.PI / 2, 0, 0], p: [0, 0.006, 0.9], shadow: false }); rug.receiveShadow = true; room.add(rug);
  // the hero and the room props
  SN.brain = st.add(snBrain());
  SN.sleepBrain = st.add(snBrain());
  SN.hg = st.add(snHourglass()); SN.gauge = st.add(snGauge());
  SN.wines = [snWine(), snWine()]; SN.wines.forEach((g: THREE.Object3D) => room.add(g));
  SN.stars = Array.from({ length: 5 }, () => st.add(snStar()));
  SN.heart = st.add(snHeart()); SN.check = st.add(snCheck()); SN.warn = st.add(snWarn()); SN.cal = st.add(snCalendar());
  SN.shadows = [snShadow(), snShadow()]; SN.shadows.forEach((s: THREE.Object3D) => room.add(s));
  SN.zs = [0, 1, 2].map(() => st.add(snZ()));
  SN.steam = p3Swarm(36, new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.75 })); room.add(SN.steam);
  SN.bolts = Array.from({ length: 4 }, () => { const b = p3Mesh(p3Extruded([[0.03, 0.18], [-0.08, -0.01], [0.0, -0.01], [-0.04, -0.18], [0.09, 0.03], [0.01, 0.03]], 0.03), new THREE.MeshStandardMaterial({ color: '#ffe14a', emissive: '#ffd000', emissiveIntensity: 0.8 })); room.add(b); return b; });
  // INSIDE
  const ins = SN.inside = new THREE.Scene(); ins.background = new THREE.Color('#120a2a'); ins.environment = room.environment; ins.fog = new THREE.Fog('#120a2a', 7, 20); (ins as any).environmentIntensity = 0.35;
  ins.add(new THREE.HemisphereLight('#d9c8ff', '#1a0c30', 0.9));
  const l1 = new THREE.DirectionalLight('#ffe6ff', 1.6); l1.position.set(3, 5, 6); ins.add(l1);
  const l2 = new THREE.DirectionalLight('#58c8ff', 1.4); l2.position.set(-5, -1, -3); ins.add(l2);
  const NP: Vec3[] = [[0, 0, 0], [-2.2, 1.1, -1.2], [2.3, 0.9, -0.8], [-1.6, -1.3, 0.4], [1.8, -1.2, 0.6], [0.2, 1.9, -2.4], [-3.4, -0.2, -2.6], [3.6, -0.3, -2.4]];
  SN.NP = NP;
  SN.neurons = NP.map((p, i) => { const n = snNeuron(i * 7 + 3); n.position.set(...p); n.rotation.set(i, i * 2.1, i * 0.7); ins.add(n); return n; });
  // axons with travelling sparks
  SN.axons = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 7], [3, 6], [2, 5], [1, 6], [4, 7]].map(([a, b], i) => {
    const A = NP[a], B = NP[b], mid: Vec3 = [(A[0] + B[0]) / 2 + Math.sin(i * 3) * 0.4, (A[1] + B[1]) / 2 + 0.4 * Math.cos(i * 2), (A[2] + B[2]) / 2 + 0.3];
    const curve = new THREE.CatmullRomCurve3([A, mid, B].map((p) => new THREE.Vector3(...p)));
    ins.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.035, 8), new THREE.MeshStandardMaterial({ color: '#f0c6ff', roughness: 0.4, emissive: '#7a3cff', emissiveIntensity: 0.25 })));
    const spark = p3Group(p3Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#e8f4ff' })), snGlow('#7fd8ff', 0.7)); ins.add(spark);
    return { curve, spark, i };
  });
  SN.amyg = snAmygdala(); ins.add(SN.amyg);
  SN.aden = p3Swarm(150, new THREE.IcosahedronGeometry(0.075, 2), new THREE.MeshStandardMaterial({ color: '#a46bff', emissive: '#7a3cff', emissiveIntensity: 0.7, roughness: 0.3 })); ins.add(SN.aden);
  SN.trash = p3Swarm(80, new THREE.DodecahedronGeometry(0.11, 1), p3Shader(new THREE.MeshStandardMaterial({ color: '#7a7a2a', roughness: 0.8 }), 'sn-trash', { bump: 0.05, color: `float n = p3N(p3Pos.xy * 40.0 + p3Pos.z * 20.0); diffuseColor.rgb = mix(vec3(0.42, 0.45, 0.12), vec3(0.45, 0.3, 0.15), n) * (0.8 + 0.3 * n); p3Ht = n;` })); ins.add(SN.trash);
  SN.fluid = p3Swarm(170, new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshStandardMaterial({ color: '#5fd0ff', emissive: '#2a9bff', emissiveIntensity: 0.9, roughness: 0.1, transparent: true, opacity: 0.85 })); ins.add(SN.fluid);
  SN.specks = p3Swarm(140, new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: '#d6b8ff', emissive: '#b080ff', emissiveIntensity: 0.6 })); ins.add(SN.specks);
  return st;
};

// every frame: the rest state
const snRest = (t: number) => {
  const st = SN.st; st.view = st.scene;
  SN.brain.visible = true; SN.brain.position.set(0, 1.45, 0.55); SN.brain.rotation.set(0, 0, 0); SN.brain.scale.setScalar(1);
  SN.brain.pose({ t, eyes: 1 });
  SN.sleepBrain.visible = false;
  for (const o of [SN.hg, SN.gauge, SN.heart, SN.check, SN.warn, SN.cal, ...SN.wines, ...SN.stars, ...SN.shadows, ...SN.zs, ...SN.bolts]) o.visible = false;
  SN.clock.show('24:00'); SN.wallClock.set(t * 0.02); SN.skyU.uDawn.value = 0; snSky(0);
  SN.r.toneMappingExposure = 1; (SN.st.scene as any).environmentIntensity = 0.45; SN.lamp.intensity = 7; SN.rim.intensity = 4; SN.hemi.intensity = 0.55; SN.moonL.intensity = 1.1; SN.keyL.intensity = 0.75; SN.blanket.position.y = 0.58;
  for (let i = 0; i < SN.steam.count; i++) SN.steam.hide(i); SN.steam.done();
  // inside
  SN.neurons.forEach((n: any, i: number) => { n.U.uFire.value = 0.3 + 0.3 * Math.sin(t * 2 + i); n.U.uFade.value = 0; });
  SN.axons.forEach((a: any) => { const u = (t * 0.5 + a.i * 0.37) % 1; a.spark.position.copy(a.curve.getPoint(u)); a.spark.visible = true; });
  SN.amyg.visible = false;
  for (const s of [SN.aden, SN.trash, SN.fluid]) { for (let i = 0; i < s.count; i++) s.hide(i); s.done(); }
  for (let i = 0; i < 140; i++) { const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, h3 = (i * 0.438579) % 1; SN.specks.put(i, -7 + ((h * 14 + t * 0.15 * (0.5 + h3)) % 14), -4 + h2 * 8 + Math.sin(t * 0.7 + i) * 0.1, -6 + h3 * 9, 0.7 + h); } SN.specks.done();
};
// the window: dawn 0 (night, moon up) .. 1 (morning, sun up)
const snSky = (d: number) => {
  SN.skyU.uDawn.value = d; const W = SN.W0;
  SN.moon.position.set(W[0] - 0.25 + d * 0.2, W[1] + 0.28 - d * 0.9, W[2] + 0.01); SN.moon.visible = d < 0.75;
  SN.sun.position.set(W[0] + 0.25, W[1] - 0.75 + d * 1.0, W[2] + 0.012); SN.sun.visible = d > 0.25;
};
const snInside = (pos: Vec3, target: Vec3, fov = 44, roll = 0) => { SN.st.view = SN.inside; SN.st.look(pos, target, fov, roll); };
// spinning dizzy stars around a point
const snStars = (t: number, c: Vec3, k = 1, r = 0.5) => SN.stars.forEach((s: THREE.Mesh, i: number) => {
  const a = t * 3 + i * Math.PI * 2 / 5; s.visible = k > 0.02; s.position.set(c[0] + Math.cos(a) * r, c[1] + Math.sin(a * 2) * 0.05, c[2] + Math.sin(a) * r * 0.6); s.rotation.set(0, 0, t * 4 + i); s.scale.setScalar(Math.max(0.001, k));
});
// steam puffs from the top of a point
const snSteam = (t: number, c: Vec3, k = 1) => {
  for (let i = 0; i < SN.steam.count; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, age = (t * 0.9 + h) % 1, side = i % 2 ? 1 : -1;
    if (k < 0.05) { SN.steam.hide(i); continue; }
    SN.steam.put(i, c[0] + side * (0.35 + age * 0.35 + h2 * 0.1), c[1] + age * 0.7, c[2] + (h2 - 0.5) * 0.2, (0.6 + age * 1.6) * (1 - age) * 1.8 * k);
  }
  SN.steam.done();
};
// adenosine: amount 0..1 fills the space around the neurons
const snAden = (t: number, amount: number) => {
  for (let i = 0; i < SN.aden.count; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, h3 = (i * 0.438579) % 1;
    if (h3 > amount) { SN.aden.hide(i); continue; }
    const k = p3Clamp((amount - h3) * 8);
    SN.aden.put(i, -3.5 + h * 7 + Math.sin(t * 0.8 + i) * 0.12, -2 + h2 * 4 + Math.cos(t * 0.7 + i) * 0.12, -2.5 + ((h + h2) % 1) * 4, 0.6 + 0.8 * k);
  }
  SN.aden.done();
};
// toxic trash: amount 0..1; swept 0..1 pushes it right and dissolves it
const snTrash = (t: number, amount: number, swept = 0) => {
  for (let i = 0; i < SN.trash.count; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, h3 = (i * 0.438579) % 1;
    const x0 = -3.2 + h * 6.4, gone = p3Clamp((swept * 9 - (x0 + 3.2)) / 1.5);
    if (h3 > amount || gone >= 1) { SN.trash.hide(i); continue; }
    SN.trash.put(i, x0 + gone * 1.8 + Math.sin(t + i) * 0.03, -1.6 + h2 * 3.2 + Math.sin(t * 0.9 + i * 2) * 0.04, -1.6 + ((h + h3) % 1) * 3, (0.8 + h2 * 0.9) * (1 - gone));
  }
  SN.trash.done();
};
// cleaning fluid: a band of blue orbs flowing left -> right; front 0..1
const snFluid = (t: number, front: number, k = 1) => {
  for (let i = 0; i < SN.fluid.count; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, h3 = (i * 0.438579) % 1;
    const x = -4.5 + ((h * 9 + t * 1.6) % 9), lim = -4.5 + front * 9;
    if (k < 0.02 || x > lim) { SN.fluid.hide(i); continue; }
    SN.fluid.put(i, x, -1.8 + h2 * 3.6 + Math.sin(x * 1.5 + t * 3 + i) * 0.15, -1.8 + h3 * 3.2, (0.7 + h3 * 0.8) * k);
  }
  SN.fluid.done();
};
// the brain sleeping in bed (head on the pillow, blanket up)
const snSleep = (b: any, t: number, eyes = 0.0, mouth = 0.6, glow = 0) => {
  b.visible = true; b.position.set(0.15, 1.08, -1.72); b.rotation.set(-0.35, 0, 0); b.scale.setScalar(0.9);
  b.pose({ t, eyes, mouth, float: 0.2, glow, arms: 'rest', armK: 1 });
  b.body.position.y = Math.sin(t * 1.2) * 0.015;
};
const snZs = (t: number, t0: number, c: Vec3) => SN.zs.forEach((z: THREE.Sprite, i: number) => { const a = ((t - t0) * 0.45 + i / 3) % 1; z.visible = true; z.position.set(c[0] + a * 0.4, c[1] + a * 0.9, c[2]); z.scale.setScalar(0.14 + a * 0.24); (z.material as THREE.SpriteMaterial).opacity = 1 - a; });

// ---- world test shots
const SN_TESTS = [
  { id: 'test-brain', fn(t: number, u: number, s: Scene) {
    const a = -0.5 + u * 1.0; SN.st.look([Math.sin(a) * 3.0, 1.55, 0.55 + Math.cos(a) * 3.0], [0, 1.45, 0.55], 40);
    const k = t - s.t0;
    if (k < 1.2) SN.brain.pose({ t, eyes: 1, mouth: 0.8, arms: 'wave', armK: 1 });
    else if (k < 2.4) SN.brain.pose({ t, eyes: 0.35, bags: 1, brow: -1, mouth: -0.5, tired: 0.6, arms: 'stretch', yawn: 1 });
    else if (k < 3.6) { SN.brain.pose({ t, eyes: 0.6, bags: 1, spiral: 1, wobble: 1, arms: 'head', mouth: -0.6, tired: 0.4 }); snStars(t, [0, 2.05, 0.55]); }
    else SN.brain.pose({ t, eyes: 0.8, brow: 1, mouth: -1, angry: 1, arms: 'fists' });
  } },
  { id: 'test-brain2', fn(t: number, u: number, s: Scene) {
    SN.st.look([0.4, 1.55, 3.0], [0, 1.45, 0.55], 40);
    const k = t - s.t0;
    if (k < 1.2) SN.brain.pose({ t, dirty: 1, tired: 0.5, eyes: 0.5, mouth: -0.5, bags: 1 });
    else if (k < 2.4) SN.brain.pose({ t, off: 0.6, eyes: 1, mouth: -0.3, bags: 1 });
    else if (k < 3.6) SN.brain.pose({ t, wash: p3Lerp(-0.8, 0.8, (k - 2.4) / 1.2), washOn: 1, eyes: 0.1, mouth: 0.6 });
    else SN.brain.pose({ t, eyes: 1, mouth: 1, arms: 'thumb', glow: 0.6 });
  } },
  { id: 'test-room', fn(t: number, u: number, s: Scene) {
    SN.st.look([p3Lerp(-0.6, 0.6, u), 1.9, 5.2], [0.1, 1.45, -0.6], 46); snSky(u); SN.clock.show('17:00'); SN.wallClock.set(u * 12);
  } },
  { id: 'test-props', fn(t: number, u: number, s: Scene) {
    SN.st.look([0, 1.5, 3.4], [0, 1.4, 0.4], 42); SN.brain.visible = false;
    SN.hg.visible = true; SN.hg.position.set(-0.55, 0.95, 0.5); SN.hg.scale.setScalar(0.7); SN.hg.pose(u, t);
    SN.gauge.visible = true; SN.gauge.position.set(0.45, 1.9, 0.5); SN.gauge.scale.setScalar(0.6); SN.gauge.pose(u, t);
    SN.wines.forEach((w: THREE.Object3D, i: number) => { w.visible = true; w.position.set(0.25 + i * 0.35, 1.0, 0.6); w.scale.setScalar(1.1); });
    SN.cal.visible = true; SN.cal.position.set(-0.45, 2.05, 0.4); SN.cal.scale.setScalar(0.6); SN.cal.show(1 + u * 10.99);
  } },
  { id: 'test-props2', fn(t: number, u: number, s: Scene) {
    SN.st.look([0, 1.5, 3.4], [0, 1.4, 0.4], 42); SN.brain.visible = false;
    SN.warn.visible = true; SN.warn.position.set(-0.5, 1.95, 0.4); SN.warn.scale.setScalar(0.7);
    SN.heart.visible = true; SN.heart.position.set(0.5, 1.95, 0.4); SN.heart.scale.setScalar(0.6); SN.heart.rotation.y = t;
    SN.check.visible = true; SN.check.position.set(0.5, 1.05, 0.5); SN.check.scale.setScalar(0.7);
    SN.shadows[0].visible = true; SN.shadows[0].position.set(-0.45, 1.0, 0.3); SN.shadows[0].pose(t, 1);
    SN.clock.show('48:00');
  } },
  { id: 'test-clock', fn(t: number, u: number, s: Scene) { SN.st.look([1.0, 1.0, 0.4], [1.45, 0.8, -0.82], 34); SN.brain.visible = false; SN.clock.show(u < 0.5 ? '24:00' : '36:00'); } },
  { id: 'test-inside', fn(t: number, u: number, s: Scene) {
    snInside([Math.sin(u) * 6, 0.8, Math.cos(u) * 6], [0, 0, 0], 44); snAden(t, u);
  } },
  { id: 'test-amyg', fn(t: number, u: number, s: Scene) {
    snInside([1.0, 0.6, 3.2], [0, 0, 0], 40); SN.amyg.visible = true; SN.amyg.position.set(0, 0, 0.9); SN.amyg.pose(u, t);
    SN.neurons.forEach((n: any, i: number) => { n.U.uFire.value = u; });
  } },
  { id: 'test-clean', fn(t: number, u: number, s: Scene) {
    snInside([0.5, 0.5, 6.5], [0, 0, 0], 44); snTrash(t, 1, u); snFluid(t, u * 1.3);
    SN.neurons.forEach((n: any, i: number) => { n.U.uFade.value = 0; });
  } },
];
p3Shots(SN_TESTS, snInit, (t, u, shot, s) => { snRest(t); shot.fn(t, u, s); });
