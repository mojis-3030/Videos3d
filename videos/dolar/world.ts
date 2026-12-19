// =====================================================================
//  "¿Por qué el dólar sirve en todo el mundo?" (flat 2D, cinematic documentary): the world. Prefix dr.
//  Flat shapes with flat shadows, dramatic light (halos, light shafts, vignette). Everything posed from absolute times.
// =====================================================================
const DR = { night: '#0b1426', navy: '#13213d', navyL: '#1d3157', ink: '#0a0f1c', bill: '#cfe3c4', billD: '#6f9a6a', billK: '#2f5a3a', green: '#2f9e5b', greenD: '#1f6b3e',
  gold: '#f2c14e', goldD: '#c8922a', goldL: '#ffe39a', amber: '#f0a040', red: '#d9362f', redD: '#a3241f', paper: '#f3ead6', paperD: '#d8c9a6', skin: '#e8b98f', skinD: '#b57e55', skinK: '#7a4e30',
  suit: '#2c3445', suitL: '#4a5468', gray: '#8a93a3', grayD: '#5a6272', sea: '#1d5a8a', seaD: '#123e63', land: '#3f9a5e', landD: '#2c7546', white: '#ffffff', orange: '#e86a2c', orangeD: '#b84e1c', sky: '#3a6fb0', dusk: '#f08a50' };
const drH = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const DR_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif", DR_SERIF = "Georgia, 'DejaVu Serif', serif";
// shared gradients (identical everywhere, so repeated ids are harmless)
const drDefs = () => `<defs><radialGradient id="dr-vig" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.65"/></radialGradient>
  <radialGradient id="dr-glow"><stop offset="0%" stop-color="#fff2c0" stop-opacity="0.9"/><stop offset="45%" stop-color="${DR.gold}" stop-opacity="0.35"/><stop offset="100%" stop-color="${DR.gold}" stop-opacity="0"/></radialGradient>
  <radialGradient id="dr-glowB"><stop offset="0%" stop-color="#bfe0ff" stop-opacity="0.8"/><stop offset="100%" stop-color="#5aa0ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="dr-ocean" cx="38%" cy="35%" r="70%"><stop offset="0%" stop-color="#3f8ed0"/><stop offset="100%" stop-color="${DR.seaD}"/></radialGradient>
  <linearGradient id="dr-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3c8" stop-opacity="0.55"/><stop offset="100%" stop-color="#fff3c8" stop-opacity="0"/></linearGradient></defs>`;
const drVig = () => `<rect x="0" y="0" width="1080" height="1920" fill="url(#dr-vig)" pointer-events="none"/>`;
const drGlow = (id: string, cx: number, cy: number, r: number, blue = false, op = 1) => `<circle id="${id}" cx="${cx}" cy="${cy}" r="${r}" fill="url(#${blue ? 'dr-glowB' : 'dr-glow'})" opacity="${op}"/>`;
// backgrounds: flat bands + a horizon glow
function drBg(mode: 'space' | 'night' | 'dawn' | 'day' | 'ruin' | 'room' | 'vault' | 'tv' | 'dusk' | 'bank') {
  const c = { space: ['#050914', '#0b1426'], night: ['#0b1426', '#1d3157'], dawn: ['#2b3a6a', '#f0a070'], day: ['#3a6fb0', '#9fd0f0'], ruin: ['#3a3430', '#a07a5a'], room: ['#2a1c14', '#5a3a24'],
    vault: ['#1a1206', '#3a2a10'], tv: ['#1a2230', '#3a4658'], dusk: ['#1d2a5a', '#f08a50'], bank: ['#0e1a2e', '#24406a'] }[mode];
  const stars = mode === 'space' || mode === 'night' ? [...Array(70)].map((_, i) => `<circle cx="${(drH(i) * 1080).toFixed(0)}" cy="${(drH(i + 40) * 1500).toFixed(0)}" r="${(1 + (i % 3) * 0.8).toFixed(1)}" fill="#fff" opacity="${(0.25 + drH(i + 7) * 0.6).toFixed(2)}"/>`).join('') : '';
  return `${drDefs()}<rect x="0" y="0" width="1080" height="1920" fill="${c[0]}"/><rect x="0" y="700" width="1080" height="1220" fill="${c[1]}" opacity="0.55"/><rect x="0" y="1100" width="1080" height="820" fill="${c[1]}" opacity="0.6"/>${stars}`;
}
// light shafts from the top (rotate slowly)
const drShafts = (id: string, x = 540, op = 0.5) => `<g id="${id}" opacity="${op}">${[-260, -90, 80, 240].map((dx, i) => `<path d="M${x + dx - 30} -40 L${x + dx + 30} -40 L${x + dx * 2.2 + 160} 1920 L${x + dx * 2.2 - 60 - i * 10} 1920 Z" fill="url(#dr-shaft)"/>`).join('')}</g>`;
// rays behind a hero object (rotating)
const drRays = (id: string, cx: number, cy: number, c = DR.gold, op = 0.18) => `<g id="${id}" opacity="${op}"><g transform="translate(${cx} ${cy})">${[...Array(14)].map((_, i) => `<path d="M0 0 L${(Math.cos(i * 0.449) * 1400).toFixed(0)} ${(Math.sin(i * 0.449) * 1400).toFixed(0)} L${(Math.cos(i * 0.449 + 0.16) * 1400).toFixed(0)} ${(Math.sin(i * 0.449 + 0.16) * 1400).toFixed(0)} Z" fill="${c}"/>`).join('')}</g></g>`;
const drOrg = (origin: string): any => (origin.includes('px') ? { svgOrigin: origin.replace(/px/g, '') } : { transformOrigin: origin });
const drSpin = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, deg = 30, origin = '50% 50%') => tl.fromTo(sel, { rotation: 0, ...drOrg(origin) }, { rotation: deg, duration: t1 - t0, ease: 'none' }, t0);
// floating dust (gold specks drifting up)
const drDust = (id: string, n = 26, c = DR.goldL) => `<g id="${id}">${[...Array(n)].map((_, i) => `<circle cx="${(100 + drH(i + 3) * 880).toFixed(0)}" cy="${(250 + drH(i + 9) * 1300).toFixed(0)}" r="${(2 + drH(i) * 4).toFixed(1)}" fill="${c}" opacity="${(0.3 + drH(i + 5) * 0.5).toFixed(2)}"/>`).join('')}</g>`;
// ---- the dollar bill: 600 x 260 around (x, y)
function drBill(id: string, x: number, y: number, s = 1, rot = 0, txt = true) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-292" y="-122" width="600" height="260" rx="10" fill="#000" opacity="0.25"/>
    <rect x="-300" y="-130" width="600" height="260" rx="10" fill="${DR.bill}"/><rect x="-282" y="-112" width="564" height="224" rx="6" fill="none" stroke="${DR.billK}" stroke-width="8"/>
    <rect x="-266" y="-96" width="532" height="192" rx="4" fill="none" stroke="${DR.billD}" stroke-width="3"/>
    <circle cx="0" cy="0" r="74" fill="${DR.billD}" opacity="0.35"/><circle cx="0" cy="0" r="74" fill="none" stroke="${DR.billK}" stroke-width="6"/>${txt ? `<text x="0" y="34" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="104" fill="${DR.billK}">$</text>
    ${[[-232, -52], [232, -52], [-232, 92], [232, 92]].map(([cx, cy]) => `<text x="${cx}" y="${cy}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="58" fill="${DR.billK}">1</text>`).join('')}
    <text x="0" y="-86" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="26" letter-spacing="6" fill="${DR.billK}">ESTADOS UNIDOS</text><text x="0" y="104" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="30" letter-spacing="10" fill="${DR.billK}">UN DÓLAR</text>
    ` : `<path d="M-8 -50 L8 -50 L8 50 L-8 50 Z M-34 -26 Q-34 -40 0 -40 Q34 -40 34 -22 L18 -22 Q16 -26 0 -26 Q-16 -26 -16 -16 Q-16 -6 0 -4 Q34 0 34 24 Q34 40 0 40 Q-34 40 -34 22 L-18 22 Q-16 26 0 26 Q16 26 16 16 Q16 6 0 4 Q-34 0 -34 -26 Z" fill="${DR.billK}"/>`}<circle cx="-150" cy="10" r="30" fill="none" stroke="${DR.billD}" stroke-width="4"/><circle cx="150" cy="10" r="30" fill="none" stroke="${DR.billD}" stroke-width="4"/></g></g>`;
}
// a swarm of small bills (each #id-i) scattered in a box
function drBills(id: string, n: number, x0: number, y0: number, w: number, h: number, s = 0.28, seed = 1) {
  return `<g id="${id}">${[...Array(n)].map((_, i) => drBill(`${id}-${i}`, x0 + drH(i + seed) * w, y0 + drH(i + seed + 50) * h, s, (drH(i + seed + 20) - 0.5) * 60, false)).join('')}</g>`;
}
const drFlutter = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, amp = 14, per = 0.7) => tl.fromTo(sel, { rotation: -amp, transformOrigin: '50% 50%' }, { rotation: amp, duration: per, yoyo: true, repeat: Math.max(1, Math.round((t1 - t0) / per)), ease: 'sine.inOut' }, t0);
// ---- the Earth: ocean disc, continents that turn (loop), country dots (#id-d0..), atmosphere
const DR_LAND = ['M-260 -140 Q-200 -240 -90 -230 Q-20 -200 -40 -120 Q-90 -60 -60 10 Q-120 60 -180 0 Q-250 -40 -260 -140 Z', 'M-120 60 Q-60 50 -40 120 Q-60 230 -120 260 Q-150 180 -150 110 Z',
  'M60 -230 Q160 -250 220 -190 Q190 -140 130 -150 Q90 -120 60 -160 Z', 'M70 -110 Q150 -120 170 -40 Q170 60 120 140 Q80 120 70 40 Q50 -40 70 -110 Z', 'M180 -200 Q330 -230 380 -120 Q340 -40 250 -60 Q200 -100 180 -200 Z', 'M300 120 Q360 110 380 160 Q340 200 290 170 Z'];
function drEarth(id: string, cx: number, cy: number, r: number, dots: [number, number][] = []) {
  const k = r / 300, land = (dx: number) => `<g transform="translate(${dx} 0)">${DR_LAND.map((d, i) => `<path d="${d}" fill="${i % 2 ? DR.landD : DR.land}"/>`).join('')}</g>`;
  return `<g id="${id}"><g transform="translate(${cx} ${cy}) scale(${k})"><circle cx="0" cy="0" r="340" fill="#5aa0ff" opacity="0.18"/><circle cx="0" cy="0" r="318" fill="#5aa0ff" opacity="0.22"/>
    <clipPath id="${id}-clip"><circle cx="0" cy="0" r="300"/></clipPath><circle cx="0" cy="0" r="300" fill="url(#dr-ocean)"/>
    <g clip-path="url(#${id}-clip)"><g id="${id}-land">${land(-800)}${land(0)}${land(800)}</g><path d="M-300 0 A300 300 0 0 0 300 0 A300 210 0 0 1 -300 0 Z" fill="#000" opacity="0.0"/><circle cx="110" cy="80" r="330" fill="none" stroke="#000" stroke-width="160" opacity="0.28"/></g>
    ${dots.map(([x, y], i) => `<g id="${id}-d${i}" opacity="0"><circle cx="${x}" cy="${y}" r="34" fill="${DR.gold}" opacity="0.35"/><circle cx="${x}" cy="${y}" r="13" fill="${DR.goldL}"/></g>`).join('')}</g></g>`;
}
const drTurn = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, speed = 60) => tl.fromTo(sel, { x: 0 }, { x: speed * (t1 - t0), duration: t1 - t0, ease: 'none', modifiers: { x: (v: string) => `${parseFloat(v) % 800}px` } }, t0);
const DR_DOTS: [number, number][] = [[-170, -120], [-110, 160], [120, -190], [110, 20], [280, -130], [330, 150], [-60, -200], [200, -80]];
// ---- people: front-facing, tapered limbs, hands, shoes; arms #id-aL/#id-aR swing at the shoulder, head #id-hd nods; o.pack = backpack, o.cap, o.apron, o.tie
type DrLook = { coat?: string; coatD?: string; pants?: string; skin?: string; skinD?: string; hair?: string; tie?: string; cap?: string; pack?: boolean; apron?: boolean; bald?: boolean; skirt?: boolean };
function drPerson(id: string, x: number, y: number, s = 1, o: DrLook = {}) {
  const c = o.coat ?? DR.suit, cd = o.coatD ?? '#1c2230', p = o.pants ?? '#232a38', sk = o.skin ?? DR.skin, skd = o.skinD ?? DR.skinD, hr = o.hair ?? '#3a2618';
  const arm = (side: number) => `<g id="${id}-a${side < 0 ? 'L' : 'R'}"><path d="M${side * 58} -300 L${side * 82} -300 L${side * 76} -170 L${side * 60} -170 Z" fill="${side < 0 ? c : cd}"/><circle cx="${side * 68}" cy="-160" r="15" fill="${sk}"/></g>`;
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="80" ry="14" fill="#000" opacity="0.3"/>
    ${o.pack ? `<rect x="-62" y="-300" width="124" height="150" rx="26" fill="#6a4a2a"/>` : ''}
    ${o.skirt ? `<path d="M-48 -150 L48 -150 L62 -60 L-62 -60 Z" fill="${p}"/><path d="M-30 -60 L-18 -60 L-20 -10 L-30 -10 Z" fill="${sk}"/><path d="M18 -60 L30 -60 L30 -10 L20 -10 Z" fill="${sk}"/>`
      : `<path d="M-44 -160 L-4 -160 L-10 -12 L-36 -12 Z" fill="${p}"/><path d="M4 -160 L44 -160 L36 -12 L10 -12 Z" fill="${p}" opacity="0.85"/>`}
    <path d="M-46 -14 L-6 -14 L-4 2 L-52 2 Z" fill="#141414"/><path d="M6 -14 L46 -14 L52 2 L4 2 Z" fill="#141414"/>
    ${arm(-1)}${arm(1)}<path d="M-60 -306 Q0 -322 60 -306 L50 -150 L-50 -150 Z" fill="${c}"/><path d="M8 -318 Q36 -314 60 -306 L50 -150 L14 -150 Z" fill="${cd}"/>
    ${o.tie ? `<path d="M-14 -312 L0 -296 L14 -312 Z" fill="#fff"/><path d="M-6 -300 L6 -300 L10 -220 L0 -206 L-10 -220 Z" fill="${o.tie}"/>` : ''}
    ${o.apron ? `<path d="M-40 -270 L40 -270 L46 -130 L-46 -130 Z" fill="#f3ead6"/>` : ''}
    ${o.pack ? `<rect x="-62" y="-300" width="16" height="120" fill="#4a3218"/><rect x="46" y="-300" width="16" height="120" fill="#4a3218"/>` : ''}
    <g id="${id}-hd"><rect x="-12" y="-340" width="24" height="30" fill="${skd}"/><ellipse cx="0" cy="-376" rx="38" ry="44" fill="${sk}"/><path d="M8 -418 Q38 -404 38 -370 Q36 -340 14 -334 Q30 -372 8 -418 Z" fill="${skd}" opacity="0.6"/>
      <circle cx="-14" cy="-378" r="4.5" fill="#1a1410"/><circle cx="14" cy="-378" r="4.5" fill="#1a1410"/><path d="M-12 -352 Q0 -346 12 -352" stroke="${o.skinD ?? DR.skinK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${o.bald ? `<path d="M-38 -384 Q-40 -404 -30 -410 L-30 -380 Z M38 -384 Q40 -404 30 -410 L30 -380 Z" fill="${hr}"/>` : `<path d="M-40 -380 Q-42 -424 0 -424 Q42 -424 40 -380 L34 -396 Q0 -404 -34 -396 Z" fill="${hr}"/>`}
      ${o.cap ? `<path d="M-40 -398 Q0 -440 40 -398 Z" fill="${o.cap}"/><path d="M-6 -404 L64 -400 L60 -390 L-6 -394 Z" fill="${o.cap}"/>` : ''}</g></g></g>`;
}
const DR_TRAVELER: DrLook = { coat: DR.orange, coatD: DR.orangeD, pants: '#2a3a5a', skin: '#d9a47c', hair: '#2a1a10', cap: '#1f6b8a', pack: true };
const drNod = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number) => tl.fromTo(sel, { rotation: -4, transformOrigin: '50% 100%' }, { rotation: 4, duration: 0.6, yoyo: true, repeat: Math.max(1, Math.round((t1 - t0) / 0.6)), ease: 'sine.inOut' }, t0);
const drArm = (tl: gsap.core.Timeline, sel: string, t: number, deg: number, side = 1, d = 0.35) => tl.to(sel, { rotation: deg, transformOrigin: '50% 0%', duration: d, ease: 'power2.out' }, t);
// ---- market stall: striped awning, fruit crates, a counter
function drStall(id: string, x: number, y: number, s = 1) {
  const stripes = [...Array(8)].map((_, i) => `<path d="M${-360 + i * 90} -420 L${-270 + i * 90} -420 L${-270 + i * 90} -340 Q${-315 + i * 90} -310 ${-360 + i * 90} -340 Z" fill="${i % 2 ? '#fff4dc' : DR.red}"/>`).join('');
  const fruit = [...Array(18)].map((_, i) => `<circle cx="${-300 + (i % 9) * 72}" cy="${-150 - Math.floor(i / 9) * 40}" r="26" fill="${['#f0a040', '#d9362f', '#f2c14e', '#7ab648'][i % 4]}"/>`).join('');
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-350" y="-420" width="14" height="420" fill="#5a3e2b"/><rect x="336" y="-420" width="14" height="420" fill="#5a3e2b"/>${stripes}
    <rect x="-340" y="-140" width="680" height="140" fill="#8a5a34"/><rect x="-340" y="-140" width="680" height="22" fill="#6a4426"/>${fruit}</g></g>`;
}
// ---- war: ruined skyline with smoke (#id-smoke drifts), a construction crane (#id-arm swings)
function drRuins(id: string, ground = 1450) {
  const b = [...Array(9)].map((_, i) => { const x = -20 + i * 125, w = 100 + drH(i) * 40, h = 220 + drH(i + 3) * 380, top = ground - h;
    return `<path d="M${x} ${ground} L${x} ${top + 40} L${x + w * 0.3} ${top} L${x + w * 0.55} ${top + 60} L${x + w * 0.8} ${top + 10} L${x + w} ${top + 80} L${x + w} ${ground} Z" fill="${i % 2 ? '#3a3330' : '#2a2522'}"/>
      ${[...Array(4)].map((_, k) => `<rect x="${x + 18 + (k % 2) * 46}" y="${top + 110 + Math.floor(k / 2) * 90}" width="26" height="40" fill="#120f0d"/>`).join('')}`; }).join('');
  const smoke = [...Array(10)].map((_, i) => `<circle cx="${180 + (i % 5) * 170}" cy="${ground - 600 - Math.floor(i / 5) * 200 - drH(i) * 100}" r="${90 + drH(i + 2) * 70}" fill="#6a6058" opacity="0.4"/>`).join('');
  return `<g id="${id}"><g id="${id}-smoke">${smoke}</g>${b}<rect x="0" y="${ground}" width="1080" height="${1920 - ground}" fill="#241f1c"/>${[...Array(12)].map((_, i) => `<rect x="${drH(i) * 1000}" y="${ground + 10 + drH(i + 4) * 120}" width="${30 + drH(i + 1) * 60}" height="16" fill="#3a3330" transform="rotate(${(drH(i + 2) - 0.5) * 40} ${drH(i) * 1000} ${ground + 40})"/>`).join('')}</g>`;
}
function drCrane(id: string, x: number, y: number, s = 1, c = DR.gold) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">${[...Array(12)].map((_, i) => `<rect x="-20" y="${-60 - i * 60}" width="40" height="56" fill="none" stroke="${c}" stroke-width="7"/>`).join('')}
    <g id="${id}-arm"><rect x="-120" y="-760" width="560" height="26" fill="${c}"/><rect x="-140" y="-770" width="60" height="60" fill="#555"/><rect x="330" y="-734" width="4" height="200" fill="#222"/><rect x="306" y="-540" width="52" height="40" fill="${DR.red}"/></g></g></g>`;
}
// ---- Bretton Woods: a big white mountain hotel with red roofs, mountains behind, flags on poles (#id-f0..)
function drFlag(id: string, x: number, y: number, s = 1, kind = 0) {
  const cloth = [
    `<rect x="0" y="0" width="150" height="100" fill="#fff"/>${[0, 2, 4, 6].map((k) => `<rect x="0" y="${k * 14.3}" width="150" height="14.3" fill="${DR.red}"/>`).join('')}<rect x="0" y="0" width="64" height="56" fill="#2a3f8a"/>${[...Array(6)].map((_, k) => `<circle cx="${12 + (k % 3) * 20}" cy="${14 + Math.floor(k / 3) * 22}" r="4" fill="#fff"/>`).join('')}`,
    `<rect x="0" y="0" width="50" height="100" fill="#2a3f8a"/><rect x="50" y="0" width="50" height="100" fill="#fff"/><rect x="100" y="0" width="50" height="100" fill="${DR.red}"/>`,
    `<rect x="0" y="0" width="150" height="34" fill="#111"/><rect x="0" y="33" width="150" height="34" fill="${DR.red}"/><rect x="0" y="66" width="150" height="34" fill="${DR.gold}"/>`,
    `<rect x="0" y="0" width="150" height="100" fill="#fff"/><circle cx="75" cy="50" r="28" fill="${DR.red}"/>`,
    `<rect x="0" y="0" width="150" height="100" fill="${DR.green}"/><path d="M75 12 L138 50 L75 88 L12 50 Z" fill="${DR.gold}"/><circle cx="75" cy="50" r="20" fill="#2a3f8a"/>`,
    `<rect x="0" y="0" width="50" height="100" fill="${DR.green}"/><rect x="50" y="0" width="50" height="100" fill="#fff"/><rect x="100" y="0" width="50" height="100" fill="${DR.red}"/>`,
    `<rect x="0" y="0" width="150" height="100" fill="${DR.red}"/><rect x="0" y="0" width="150" height="50" fill="#fff"/>`,
    `<rect x="0" y="0" width="150" height="100" fill="#d9362f"/><path d="M75 26 L82 46 L104 46 L86 58 L93 78 L75 66 L57 78 L64 58 L46 46 L68 46 Z" fill="${DR.gold}"/>`][kind % 8];
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-10" width="8" height="330" fill="#ccc"/><circle cx="0" cy="-12" r="8" fill="${DR.gold}"/><g id="${id}-c">${cloth}<rect x="0" y="0" width="150" height="100" fill="#000" opacity="0.08"/></g></g></g>`;
}
const drWave = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number) => tl.fromTo(sel, { skewY: -5, scaleX: 0.95, transformOrigin: '0% 50%' }, { skewY: 5, scaleX: 1.0, duration: 0.55, yoyo: true, repeat: Math.max(1, Math.round((t1 - t0) / 0.55)), ease: 'sine.inOut' }, t0);
function drHotel(id: string, x: number, y: number, s = 1) {
  const wins = (x0: number, y0: number, cols: number, rows: number) => [...Array(cols * rows)].map((_, i) => `<rect x="${x0 + (i % cols) * 46}" y="${y0 + Math.floor(i / cols) * 62}" width="24" height="36" fill="${(i * 7) % 5 === 0 ? DR.goldL : '#2a3550'}"/>`).join('');
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-440" y="-300" width="880" height="300" fill="#f4f1ea"/><rect x="200" y="-300" width="240" height="300" fill="#d9d3c4"/>
    <path d="M-470 -300 L-380 -380 L380 -380 L470 -300 Z" fill="${DR.red}"/><path d="M-160 -380 L-90 -470 L90 -470 L160 -380 Z" fill="${DR.redD}"/><path d="M-140 -470 L-140 -520 Q0 -600 140 -520 L140 -470 Z" fill="#f4f1ea"/><path d="M-150 -520 Q0 -610 150 -520" fill="${DR.red}"/>
    ${wins(-410, -270, 18, 4)}<rect x="-60" y="-110" width="120" height="110" fill="#3a2a1a"/><rect x="-480" y="-14" width="960" height="18" fill="#cfc7b4"/></g></g>`;
}
const drMountains = (id: string, y: number, c = '#3a4a6a', c2 = '#2a3654') => `<g id="${id}"><path d="M-40 ${y} L180 ${y - 420} L330 ${y - 250} L520 ${y - 560} L720 ${y - 300} L880 ${y - 470} L1120 ${y} Z" fill="${c}"/><path d="M520 ${y - 560} L470 ${y - 470} L520 ${y - 490} L570 ${y - 460} Z M180 ${y - 420} L140 ${y - 350} L185 ${y - 370} L220 ${y - 345} Z" fill="#e8eef6"/><path d="M-40 ${y} L260 ${y - 220} L420 ${y - 120} L640 ${y - 300} L900 ${y - 160} L1120 ${y - 260} L1120 ${y} Z" fill="${c2}"/></g>`;
// conference room: a long table seen from the front, delegates behind it (#id-p0..), papers, a chandelier glow
function drTable(id: string, n = 5, y = 1250) {
  const looks: DrLook[] = [{ coat: '#3a4458', skin: '#e8b98f', hair: '#c9c2b0', tie: DR.red, bald: true }, { coat: '#2c3445', skin: '#a8724a', hair: '#1a1410', tie: '#2a3f8a' }, { coat: '#4a4038', skin: '#f0c9a6', hair: '#6a4a2a', tie: DR.green },
    { coat: '#2a2e3a', skin: '#d9a47c', hair: '#1a1410', tie: DR.gold }, { coat: '#3e3a4a', skin: '#c48a5c', hair: '#3a2618', tie: DR.red }];
  return `<g id="${id}">${[...Array(n)].map((_, i) => drPerson(`${id}-p${i}`, 540 + (i - (n - 1) / 2) * 190, y + 120, 0.8, looks[i % 5])).join('')}
    <rect x="40" y="${y}" width="1000" height="40" fill="#6a4426"/><rect x="40" y="${y + 40}" width="1000" height="160" fill="#4a2e18"/><rect x="40" y="${y + 40}" width="1000" height="16" fill="#2e1c0e"/>
    ${[...Array(n)].map((_, i) => `<rect x="${500 + (i - (n - 1) / 2) * 190}" y="${y - 6}" width="80" height="12" fill="${DR.paper}" transform="rotate(${(i % 2 ? 3 : -3)} ${540 + (i - (n - 1) / 2) * 190} ${y})"/>`).join('')}</g>`;
}
// ---- gold: bars, a stack, the balance scale (#id-beam tilts; pans hang), the chain (#id-a / #id-b halves split)
function drGoldBar(id: string, x: number, y: number, s = 1) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 30 L-80 -30 L80 -30 L110 30 Z" fill="${DR.gold}"/><path d="M-80 -30 L80 -30 L66 -18 L-66 -18 Z" fill="${DR.goldL}"/><path d="M80 -30 L110 30 L90 30 L68 -18 Z" fill="${DR.goldD}"/><text x="0" y="16" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="24" fill="${DR.goldD}">ORO</text></g></g>`; }
function drGoldStack(id: string, x: number, y: number, s = 1, rows = 4) {
  let out = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < rows - r; c++) out += drGoldBar(`${id}-${r}-${c}`, (c - (rows - r - 1) / 2) * 210, -r * 60, 1);
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">${out}</g></g>`;
}
function drScale(id: string, x: number, y: number, s = 1) {
  const pan = (px: number, inner: string, side: string) => `<g id="${id}-${side}"><line x1="${px}" y1="0" x2="${px - 90}" y2="190" stroke="#aaa" stroke-width="4"/><line x1="${px}" y1="0" x2="${px + 90}" y2="190" stroke="#aaa" stroke-width="4"/><path d="M${px - 120} 190 L${px + 120} 190 Q${px + 100} 240 ${px} 240 Q${px - 100} 240 ${px - 120} 190 Z" fill="${DR.goldD}"/>${inner}</g>`;
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-120 520 L120 520 L60 470 L-60 470 Z" fill="#5a3e2b"/><rect x="-14" y="0" width="28" height="480" fill="#7a5a3a"/>
    <g id="${id}-beam"><rect x="-330" y="-12" width="660" height="24" rx="10" fill="#8a6a44"/>${pan(-310, drBill(`${id}-bill`, -310, 150, 0.36), 'L')}${pan(310, drGoldBar(`${id}-bar`, 310, 165, 0.8), 'R')}</g><circle cx="0" cy="0" r="28" fill="${DR.gold}"/></g></g>`;
}
function drChain(id: string, x1: number, x2: number, y: number) {
  const n = Math.round((x2 - x1) / 56), mid = Math.floor(n / 2), link = (i: number) => `<rect x="${x1 + i * 56}" y="${y - (i % 2 ? 12 : 22)}" width="64" height="${i % 2 ? 24 : 44}" rx="${i % 2 ? 12 : 22}" fill="none" stroke="#c9ccd2" stroke-width="10"/>`;
  return `<g id="${id}"><g id="${id}-a">${[...Array(mid)].map((_, i) => link(i)).join('')}</g><g id="${id}-b">${[...Array(n - mid)].map((_, i) => link(i + mid)).join('')}</g></g>`;
}
// the vault door: round door (#id-door turns, then swings open via scaleX), bolts, gold glow behind
function drVault(id: string, cx: number, cy: number, r = 330) {
  return `<g id="${id}"><circle cx="${cx}" cy="${cy}" r="${r + 40}" fill="#2a2620"/>${drGlow(`${id}-glow`, cx, cy, r * 1.4, false, 0)}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#120e08"/>
    <g id="${id}-door"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#8a8f98"/><circle cx="${cx}" cy="${cy}" r="${r - 30}" fill="#a2a8b2"/><circle cx="${cx}" cy="${cy}" r="${r - 30}" fill="none" stroke="#6a6f78" stroke-width="10"/>
      ${[...Array(12)].map((_, i) => `<circle cx="${(cx + Math.cos(i * 0.5236) * (r - 15)).toFixed(0)}" cy="${(cy + Math.sin(i * 0.5236) * (r - 15)).toFixed(0)}" r="10" fill="#5a5f68"/>`).join('')}
      <g id="${id}-wheel">${[0, 1, 2].map((i) => `<rect x="${cx - 150}" y="${cy - 12}" width="300" height="24" rx="12" fill="#5a5f68" transform="rotate(${i * 60} ${cx} ${cy})"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="46" fill="#6a6f78"/><circle cx="${cx}" cy="${cy}" r="20" fill="#3a3f48"/></g></g></g>`;
}
// ---- an old TV (screen content goes in #id-scr), with scanlines and static (#id-st)
function drTV(id: string, x: number, y: number, s = 1, inner = '') {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-400" y="-330" width="800" height="640" rx="50" fill="#5a3e2b"/><rect x="-400" y="-330" width="800" height="40" rx="20" fill="#7a5a3a"/>
    <clipPath id="${id}-clip"><rect x="-340" y="-280" width="560" height="440" rx="40"/></clipPath><rect x="-340" y="-280" width="560" height="440" rx="40" fill="#1a2230"/>
    <g clip-path="url(#${id}-clip)"><g id="${id}-scr">${inner}</g>${[...Array(22)].map((_, i) => `<rect x="-340" y="${-280 + i * 20}" width="560" height="6" fill="#000" opacity="0.18"/>`).join('')}
      <g id="${id}-st" opacity="0">${[...Array(60)].map((_, i) => `<rect x="${-340 + drH(i) * 560}" y="${-280 + drH(i + 9) * 440}" width="${20 + drH(i + 3) * 80}" height="5" fill="#fff" opacity="${(0.3 + drH(i + 1) * 0.6).toFixed(2)}"/>`).join('')}</g></g>
    ${[0, 1].map((i) => `<circle cx="300" cy="${-170 + i * 120}" r="34" fill="#2a1c10"/><rect x="290" y="${-200 + i * 120}" width="20" height="40" fill="#8a6a44"/>`).join('')}<rect x="250" y="80" width="100" height="10" fill="#2a1c10"/><rect x="250" y="110" width="100" height="10" fill="#2a1c10"/>
    <rect x="-300" y="310" width="40" height="70" fill="#3a2a1a"/><rect x="260" y="310" width="40" height="70" fill="#3a2a1a"/></g></g>`;
}
// the president addressing the nation (generic man, dark suit, at a desk with two microphones, flag behind) — drawn inside the TV screen coordinates
function drPresident(id: string, x = -60, y = 150, s = 0.9) {
  return `<g id="${id}"><rect x="-340" y="-280" width="560" height="440" fill="#2e3a52"/><rect x="-340" y="-280" width="190" height="440" fill="#263046"/>${drFlag(`${id}-fl`, 120, -230, 0.9, 0)}
    ${drPerson(`${id}-p`, x, y + 80, s, { coat: '#1e2433', coatD: '#141822', skin: '#e2b08a', hair: '#2a2420', tie: '#3a3f6a' })}
    <rect x="-300" y="${y - 50}" width="520" height="140" fill="#5a3a24"/><rect x="-300" y="${y - 50}" width="520" height="14" fill="#3e2616"/>
    ${[-110, -10].map((mx) => `<rect x="${mx}" y="${y - 110}" width="10" height="62" fill="#333"/><rect x="${mx - 8}" y="${y - 128}" width="26" height="30" rx="10" fill="#222"/>`).join('')}</g>`;
}
// ---- the economy: a skyline whose buildings rise (#id-b0.. scaleY from the ground), lit windows
function drCity(id: string, ground = 1500, lit = 0.5) {
  return `<g id="${id}">${[...Array(10)].map((_, i) => { const x = -10 + i * 110 + drH(i) * 20, w = 90 + drH(i + 1) * 30, h = 380 + drH(i + 2) * 700, top = ground - h;
    return `<g id="${id}-b${i}"><rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${i % 2 ? '#1d2a44' : '#24365a'}"/><rect x="${x + w * 0.7}" y="${top}" width="${w * 0.3}" height="${h}" fill="#000" opacity="0.25"/>
      ${i % 3 === 0 ? `<rect x="${x + w / 2 - 3}" y="${top - 80}" width="6" height="80" fill="#8a93a3"/>` : ''}
      ${[...Array(Math.floor(h / 70) * 3)].map((_, k) => `<rect x="${x + 12 + (k % 3) * (w / 3.4)}" y="${top + 24 + Math.floor(k / 3) * 70}" width="${w / 6}" height="30" fill="${drH(k + i * 31) < lit ? DR.goldL : '#16203a'}" opacity="0.9"/>`).join('')}</g>`; }).join('')}
    <rect x="0" y="${ground}" width="1080" height="${1920 - ground}" fill="#0e1626"/></g>`;
}
// the stock exchange: a classical facade (6 columns, pediment, steps) with a ticker band (#id-tick scrolls)
function drExchange(id: string, x = 540, y = 1250, s = 1) {
  const tick = 'DJI ▲ 1.2%   S&P ▲ 0.8%   BONOS ▲ 0.3%   USD ▲ 0.5%   ORO ▼ 0.4%   ';
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-460 -560 L0 -720 L460 -560 Z" fill="#e8e2d4"/><path d="M-400 -580 L0 -690 L400 -580 Z" fill="#d6cfbd"/><rect x="-460" y="-560" width="920" height="60" fill="#d6cfbd"/>
    ${[...Array(6)].map((_, i) => `<rect x="${-400 + i * 150}" y="-500" width="70" height="440" fill="#f0ebdf"/><rect x="${-400 + i * 150 + 50}" y="-500" width="20" height="440" fill="#c9c1ae"/>`).join('')}
    <rect x="-480" y="-60" width="960" height="30" fill="#cfc7b4"/><rect x="-510" y="-30" width="1020" height="30" fill="#bdb5a2"/>
    <clipPath id="${id}-clip"><rect x="-460" y="-470" width="920" height="70"/></clipPath><rect x="-460" y="-470" width="920" height="70" fill="#0b1426" opacity="0.92"/>
    <g clip-path="url(#${id}-clip)"><g id="${id}-tick"><text x="-460" y="-422" font-family="'DejaVu Sans Mono', monospace" font-weight="700" font-size="40" fill="#7dff9a">${tick}${tick}${tick}</text></g></g></g></g>`;
}
// a rising chart line (#id-line draws with dashoffset) on a dark panel, with grid
function drChart(id: string, x: number, y: number, w: number, h: number, pts: number[], c = '#7dff9a', panel = true) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${(x + (i / (pts.length - 1)) * w).toFixed(0)} ${(y + h - p * h).toFixed(0)}`).join(' ');
  return `<g id="${id}">${panel ? `<rect x="${x - 30}" y="${y - 30}" width="${w + 60}" height="${h + 60}" rx="20" fill="#0b1426" opacity="0.85"/>` : ''}${[...Array(5)].map((_, i) => `<rect x="${x}" y="${y + i * h / 4}" width="${w}" height="2" fill="#fff" opacity="0.12"/>`).join('')}
    <path id="${id}-line" d="${d}" stroke="${c}" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="3000" stroke-dashoffset="3000"/></g>`;
}
const drDraw = (tl: gsap.core.Timeline, sel: string, t: number, d = 1.2) => tl.fromTo(sel, { strokeDashoffset: 3000 }, { strokeDashoffset: 0, duration: d, ease: 'power1.inOut' }, t);
function drBond(id: string, x: number, y: number, s = 1, rot = 0) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-206" y="-136" width="420" height="280" fill="#000" opacity="0.25"/><rect x="-210" y="-140" width="420" height="280" fill="${DR.paper}"/><rect x="-194" y="-124" width="388" height="248" fill="none" stroke="${DR.billK}" stroke-width="5"/>
    <text x="0" y="-74" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="34" fill="${DR.billK}">BONO DEL TESORO</text><text x="0" y="-36" text-anchor="middle" font-family="${DR_FONT}" font-weight="700" font-size="20" letter-spacing="4" fill="#5a4a35">ESTADOS UNIDOS</text>
    ${[0, 1, 2].map((i) => `<rect x="-160" y="${-8 + i * 26}" width="${220 - i * 40}" height="8" fill="#b9ab8a"/>`).join('')}<circle cx="130" cy="60" r="44" fill="${DR.red}" opacity="0.85"/><text x="130" y="72" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="36" fill="#fff">$</text></g></g>`;
}
// ---- trade: a container ship (#id-hull bobs), a cargo plane, the sea band (#id-w loops), a flat world map with routes (#id-r0.., draw with dashoffset)
function drShip(id: string, x: number, y: number, s = 1) {
  const cols = ['#d9362f', '#2f6fd0', '#f2c14e', '#2f9e5b', '#e86a2c', '#8a5ad0'];
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-420 0 L420 0 L360 110 L-380 110 Z" fill="#2a3448"/><path d="M-420 0 L420 0 L410 22 L-414 22 Z" fill="${DR.red}"/>
    ${[...Array(24)].map((_, i) => `<rect x="${-340 + (i % 8) * 74}" y="${-56 - Math.floor(i / 8) * 52}" width="70" height="48" fill="${cols[(i * 5) % 6]}"/><rect x="${-340 + (i % 8) * 74}" y="${-56 - Math.floor(i / 8) * 52}" width="70" height="8" fill="#000" opacity="0.2"/>`).join('')}
    <rect x="270" y="-190" width="110" height="190" fill="#e8e8e8"/><rect x="280" y="-170" width="90" height="24" fill="#2a3550"/><rect x="330" y="-250" width="24" height="60" fill="#333"/></g></g>`;
}
function drCargo(id: string, x: number, y: number, s = 1) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-260 -40 L200 -40 Q290 -30 300 0 Q290 30 200 40 L-260 40 Q-280 0 -260 -40 Z" fill="#e8e8e8"/><path d="M-230 -40 L-280 -150 L-220 -150 L-160 -40 Z" fill="#c8ccd2"/>
    <path d="M-40 10 L80 10 L-60 160 L-130 160 Z" fill="#c8ccd2"/><path d="M-40 -10 L60 -10 L-40 -110 L-100 -110 Z" fill="#b8bcc4"/><rect x="-200" y="-6" width="480" height="10" fill="${DR.green}"/><path d="M250 -26 Q280 -20 292 -6 L262 -6 Z" fill="#2a3550"/></g></g>`;
}
function drSea(id: string, y: number, c = DR.sea, c2 = DR.seaD) {
  return `<g id="${id}"><rect x="-20" y="${y}" width="1120" height="${1940 - y}" fill="${c}"/><rect x="-20" y="${y}" width="1120" height="14" fill="${c2}"/><g id="${id}-w">${[...Array(30)].map((_, i) => `<rect x="${(i % 10) * 220 - 400}" y="${y + 40 + Math.floor(i / 10) * 90 + (i % 2) * 30}" width="${90 + (i % 3) * 40}" height="8" rx="4" fill="#fff" opacity="0.35"/>`).join('')}</g></g>`;
}
const drFlow = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, sp = 240) => tl.fromTo(sel, { x: 0 }, { x: -sp * (t1 - t0), duration: t1 - t0, ease: 'none', modifiers: { x: (v: string) => `${parseFloat(v) % 220}px` } }, t0);
const DR_MAP_LAND = ['M60 300 L250 240 L380 300 L360 420 L300 520 L230 560 L170 470 L80 420 Z', 'M260 600 L340 620 L360 760 L300 900 L250 880 L240 720 Z', 'M500 260 L640 230 L700 300 L620 360 L520 340 Z',
  'M520 400 L650 390 L690 520 L640 700 L580 720 L540 560 Z', 'M700 220 L960 230 L1010 380 L880 450 L760 400 L700 320 Z', 'M880 640 L990 630 L1010 720 L900 740 Z'];
const DR_HUB: [number, number] = [280, 400];
const DR_NODES: [number, number][] = [[590, 290], [600, 520], [860, 330], [930, 690], [300, 760], [780, 420], [180, 320]];
function drMap(id: string, routes = true) {
  return `<g id="${id}"><rect x="0" y="0" width="1080" height="1000" fill="${DR.seaD}"/>${[...Array(9)].map((_, i) => `<rect x="0" y="${i * 120}" width="1080" height="2" fill="#fff" opacity="0.06"/>`).join('')}${[...Array(10)].map((_, i) => `<rect x="${i * 120}" y="0" width="2" height="1000" fill="#fff" opacity="0.06"/>`).join('')}
    ${DR_MAP_LAND.map((d, i) => `<path d="${d}" fill="${i % 2 ? DR.landD : DR.land}"/>`).join('')}
    ${routes ? DR_NODES.map(([x, y], i) => `<path id="${id}-r${i}" d="M${DR_HUB[0]} ${DR_HUB[1]} Q${(DR_HUB[0] + x) / 2} ${Math.min(DR_HUB[1], y) - 160} ${x} ${y}" stroke="${DR.gold}" stroke-width="7" fill="none" stroke-dasharray="3000" stroke-dashoffset="3000" stroke-linecap="round"/>
      <g id="${id}-n${i}" opacity="0"><circle cx="${x}" cy="${y}" r="26" fill="${DR.gold}" opacity="0.35"/><circle cx="${x}" cy="${y}" r="11" fill="${DR.goldL}"/></g>`).join('') : ''}
    <circle cx="${DR_HUB[0]}" cy="${DR_HUB[1]}" r="40" fill="${DR.green}"/><text x="${DR_HUB[0]}" y="${DR_HUB[1] + 16}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="46" fill="#fff">$</text></g>`;
}
// ---- central bank: columns + vault shelves of reserves; the reserves pie (#id-arc grows); oil barrels; the iceberg
function drBank(id: string, x = 540, y = 1300, s = 1, label = 'BANCO CENTRAL') {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-420 -520 L0 -650 L420 -520 Z" fill="#c9d2de"/><rect x="-420" y="-520" width="840" height="56" fill="#b4bfcd"/>
    <text x="0" y="-478" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="38" letter-spacing="8" fill="#2a3448">${label}</text>
    ${[...Array(5)].map((_, i) => `<rect x="${-360 + i * 170}" y="-464" width="70" height="420" fill="#dfe6ef"/><rect x="${-360 + i * 170 + 50}" y="-464" width="20" height="420" fill="#aab6c6"/>`).join('')}
    <rect x="-440" y="-44" width="880" height="44" fill="#9aa6b6"/></g></g>`;
}
function drPie(id: string, cx: number, cy: number, r: number, pct: number) {
  const C = 2 * Math.PI * (r / 2);
  return `<g id="${id}"><circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="#000" opacity="0.3"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#3a4a6a"/>
    ${[['#5a7ab0', 0.2], ['#8a6ab0', 0.06], ['#4a9aa0', 0.05], ['#7a8a9a', 0.12]].map(([c, f], i, a) => { const off = pct + a.slice(0, i).reduce((s, x) => s + (x[1] as number), 0);
      return `<circle cx="${cx}" cy="${cy}" r="${r / 2}" fill="none" stroke="${c}" stroke-width="${r}" stroke-dasharray="${((f as number) * C).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off * C).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`; }).join('')}
    <circle id="${id}-arc" cx="${cx}" cy="${cy}" r="${r / 2}" fill="none" stroke="${DR.green}" stroke-width="${r}" stroke-dasharray="0 ${C.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.42}" fill="${DR.night}"/><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="${r * 0.42}" fill="${DR.gold}">$</text></g>`;
}
const drPieGrow = (tl: gsap.core.Timeline, sel: string, r: number, pct: number, t: number, d = 1.2) => { const C = 2 * Math.PI * (r / 2); tl.fromTo(sel, { attr: { 'stroke-dasharray': `0 ${C.toFixed(1)}` } }, { attr: { 'stroke-dasharray': `${(pct * C).toFixed(1)} ${C.toFixed(1)}` }, duration: d, ease: 'power2.out' }, t); };
function drBarrel(id: string, x: number, y: number, s = 1) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-200" width="140" height="200" rx="14" fill="#1f3a5a"/><rect x="30" y="-200" width="40" height="200" fill="#16293f"/><rect x="-72" y="-150" width="144" height="12" fill="#0e1a2a"/><rect x="-72" y="-60" width="144" height="12" fill="#0e1a2a"/><ellipse cx="0" cy="-200" rx="70" ry="16" fill="#2a4a6a"/><text x="0" y="-86" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="50" fill="${DR.gold}">$</text></g></g>`; }
function drIceberg(id: string, water = 760) {
  const labs = ['MERCADOS', 'BONOS', 'RESERVAS', 'CONFIANZA'];
  return `<g id="${id}"><rect x="0" y="${water}" width="1080" height="${1920 - water}" fill="#0f3556"/><rect x="0" y="${water}" width="1080" height="10" fill="#5aa0d0" opacity="0.6"/>
    <path d="M440 ${water} L500 ${water - 200} L560 ${water - 240} L640 ${water - 150} L680 ${water} Z" fill="#eaf4fb"/><path d="M560 ${water - 240} L640 ${water - 150} L680 ${water} L600 ${water} Z" fill="#c4dbea"/>
    <text id="${id}-tip" x="560" y="${water - 40}" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="40" fill="#1f3a5a">PETRÓLEO</text>
    <g id="${id}-deep"><path d="M440 ${water} L120 ${water + 300} L160 ${water + 760} L520 ${water + 880} L900 ${water + 720} L960 ${water + 300} L680 ${water} Z" fill="#9cc6e0" opacity="0.55"/>
      ${labs.map((l, i) => `<g id="${id}-l${i}"><text x="540" y="${water + 220 + i * 150}" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="68" fill="#fff">${l}</text></g>`).join('')}</g></g>`;
}
// ---- coins of other currencies, the podium, icons (piggy bank, handshake), the loop arrows, a network of nodes
function drCoin(id: string, x: number, y: number, r: number, sym: string, c: string) { return `<g id="${id}"><g transform="translate(${x} ${y})"><circle cx="6" cy="8" r="${r}" fill="#000" opacity="0.3"/><circle cx="0" cy="0" r="${r}" fill="${c}"/><circle cx="0" cy="0" r="${r * 0.8}" fill="none" stroke="#fff" stroke-width="5" opacity="0.5"/><text x="0" y="${r * 0.36}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="${r}" fill="#fff">${sym}</text></g></g>`; }
const DR_RIVALS: [string, string][] = [['€', '#2f6fd0'], ['¥', '#d9362f'], ['£', '#8a5ad0'], ['₹', '#e86a2c'], ['R$', '#2f9e5b'], ['₩', '#4a9aa0']];
function drPodium(id: string, x: number, y: number, s = 1) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-260 0 L260 0 L230 -60 L-230 -60 Z" fill="#3a3020"/><rect x="-200" y="-260" width="400" height="200" fill="#5a4a30"/><rect x="-200" y="-260" width="400" height="20" fill="${DR.gold}"/><rect x="100" y="-240" width="100" height="180" fill="#000" opacity="0.2"/></g></g>`; }
function drPiggy(id: string, x: number, y: number, s = 1) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="130" ry="100" fill="#f29ab0"/><circle cx="120" cy="-10" r="40" fill="#e888a0"/><circle cx="132" cy="-14" r="8" fill="#a04a60"/><path d="M-40 -96 L-10 -140 L10 -96 Z" fill="#e888a0"/><rect x="-60" y="80" width="30" height="50" fill="#e888a0"/><rect x="40" y="80" width="30" height="50" fill="#e888a0"/><rect x="-30" y="-104" width="70" height="12" rx="6" fill="#a04a60"/><circle cx="60" cy="-30" r="8" fill="#1a1410"/></g></g>`; }
function drShake(id: string, x: number, y: number, s = 1) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-300" y="-40" width="200" height="80" fill="${DR.suit}"/><rect x="100" y="-40" width="200" height="80" fill="${DR.orange}"/><ellipse cx="-60" cy="0" rx="90" ry="56" fill="${DR.skin}"/><ellipse cx="60" cy="6" rx="90" ry="50" fill="#c48a5c"/><path d="M-20 -30 Q20 -50 60 -30" stroke="#7a4e30" stroke-width="6" fill="none"/></g></g>`; }
function drLoop(id: string, cx: number, cy: number, r: number) {
  const arc = (a0: number, a1: number) => `M${(cx + Math.cos(a0) * r).toFixed(0)} ${(cy + Math.sin(a0) * r).toFixed(0)} A${r} ${r} 0 0 1 ${(cx + Math.cos(a1) * r).toFixed(0)} ${(cy + Math.sin(a1) * r).toFixed(0)}`;
  const head = (a: number) => { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, tx = -Math.sin(a), ty = Math.cos(a), nx = Math.cos(a), ny = Math.sin(a); return `M${(x + tx * 50).toFixed(0)} ${(y + ty * 50).toFixed(0)} L${(x + nx * 40).toFixed(0)} ${(y + ny * 40).toFixed(0)} L${(x - nx * 40).toFixed(0)} ${(y - ny * 40).toFixed(0)} Z`; };
  return `<g id="${id}"><g id="${id}-ring">${[0, 1, 2].map((i) => { const a0 = i * 2.094 + 0.2, a1 = a0 + 1.6; return `<path d="${arc(a0, a1)}" stroke="${DR.gold}" stroke-width="40" fill="none" stroke-linecap="round"/><path d="${head(a1)}" fill="${DR.gold}"/>`; }).join('')}</g>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${DR.green}"/><text x="${cx}" y="${cy + r * 0.22}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="${r * 0.62}" fill="#fff">$</text></g>`;
}
function drNet(id: string, cx: number, cy: number, R: number, n = 12) {
  const pts = [...Array(n)].map((_, i) => [cx + Math.cos(i * 2 * Math.PI / n) * R * (0.75 + drH(i) * 0.3), cy + Math.sin(i * 2 * Math.PI / n) * R * (0.75 + drH(i + 4) * 0.3)]);
  return `<g id="${id}">${pts.map(([x, y], i) => `<line id="${id}-l${i}" x1="${cx}" y1="${cy}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="${DR.gold}" stroke-width="5" opacity="0"/><line id="${id}-k${i}" x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${pts[(i + 1) % n][0].toFixed(0)}" y2="${pts[(i + 1) % n][1].toFixed(0)}" stroke="${DR.gold}" stroke-width="3" opacity="0"/>`).join('')}
    ${pts.map(([x, y], i) => `<g id="${id}-p${i}" opacity="0.25"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="30" fill="${['#2f6fd0', '#d9362f', '#2f9e5b', '#e86a2c', '#8a5ad0', '#4a9aa0'][i % 6]}"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="12" fill="#fff"/></g>`).join('')}
    <circle cx="${cx}" cy="${cy}" r="70" fill="${DR.green}"/><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="84" fill="#fff">$</text></g>`;
}
// ---- typography: tags, the two-line stamp, a big date card, a counter, the hook poster, a document
function drTag(id: string, txt: string, y: number, bg = DR.gold, fg = '#141210', size = 58, x = 540, rot = -2) {
  const w = txt.length * size * 0.6 + 70;
  return `<g id="${id}" opacity="0"><g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.45}" rx="16" fill="${bg}" stroke="#0b0b0f" stroke-width="5"/><text x="0" y="${size * 0.3}" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="${size}" fill="${fg}">${txt}</text></g></g>`;
}
const drTagIn = (tl: gsap.core.Timeline, sel: string, t: number) => tl.fromTo(sel, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(2.2)' }, t);
function drStamp(id: string, big: string, small: string, y = 900, col = DR.gold, size = 170, sub = 44) {
  return `<g id="${id}" opacity="0"><g transform="translate(540 ${y}) rotate(-3)"><rect x="-470" y="${-size * 0.95}" width="940" height="${size * 1.4 + sub * 2.7}" rx="22" fill="#0b0f1a" opacity="0.88" stroke="${col}" stroke-width="8"/>
    <text x="0" y="0" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="${size}" fill="${col}">${big}</text><text x="0" y="${size * 0.22 + sub * 1.5}" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="${sub}" letter-spacing="3" fill="#fff">${small}</text></g></g>`;
}
const drStampIn = (tl: gsap.core.Timeline, sel: string, t: number) => { tl.fromTo(sel, { opacity: 0, scale: 1.7, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.in' }, t); tl.fromTo(sel, { x: -8 }, { x: 0, duration: 0.18, ease: 'elastic.out(3, 0.3)' }, t + 0.25); };
function drCard(id: string, big: string, small: string, y = 900, col = '#fff4dc', size = 190) {
  return `<g id="${id}"><g transform="translate(540 ${y})"><text x="0" y="0" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="${size}" fill="${col}" stroke="#0b0f1a" stroke-width="6" paint-order="stroke">${big}</text><text x="0" y="80" text-anchor="middle" font-family="${DR_FONT}" font-weight="800" font-size="46" letter-spacing="6" fill="${DR.gold}">${small}</text></g></g>`;
}
function drCounter(id: string, y: number, col = DR.gold, size = 150) { return `<g id="${id}" opacity="0"><text id="${id}-v" x="540" y="${y}" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="${size}" fill="${col}" stroke="#0b0b0f" stroke-width="7" paint-order="stroke">0</text></g>`; }
const drCount = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string) => { const o = { n: a }; tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.out', onUpdate: () => { const e = document.querySelector(sel); if (e) e.textContent = fmt(o.n); } }, t0); };
function drHook(id: string, a: string, b: string, y = 1300) {
  return `<g id="${id}"><g transform="translate(540 ${y}) rotate(-2)"><rect x="-450" y="-95" width="900" height="120" rx="18" fill="${DR.gold}" stroke="#0b0b0f" stroke-width="6"/><text x="0" y="0" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="${Math.min(80, 1380 / a.length)}" fill="#141210">${a}</text>
    <rect x="-420" y="45" width="840" height="120" rx="18" fill="${DR.red}" stroke="#0b0b0f" stroke-width="6"/><text x="0" y="135" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="${Math.min(80, 1300 / b.length)}" fill="#fff">${b}</text></g></g>`;
}
function drDoc(id: string, x: number, y: number, s: number, title: string, lines = 6, seal = '') {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-226" y="-296" width="460" height="600" fill="#000" opacity="0.3"/><rect x="-230" y="-300" width="460" height="600" fill="${DR.paper}"/>
    <text x="0" y="-220" text-anchor="middle" font-family="${DR_SERIF}" font-weight="900" font-size="40" fill="#1a1410">${title}</text><rect x="-180" y="-196" width="360" height="4" fill="#1a1410"/>
    ${[...Array(lines)].map((_, i) => `<rect x="-180" y="${-160 + i * 44}" width="${360 - (i % 3) * 50}" height="12" fill="#b9ab8a"/>`).join('')}${seal ? `<g id="${id}-seal"><circle cx="120" cy="200" r="70" fill="none" stroke="${DR.red}" stroke-width="8"/><text x="120" y="214" text-anchor="middle" font-family="${DR_FONT}" font-weight="900" font-size="34" fill="${DR.red}">${seal}</text></g>` : ''}
    <path id="${id}-sig" d="M-180 230 q 30 -50 60 0 t 60 0 t 60 -10" stroke="#1a2a6a" stroke-width="6" fill="none" stroke-dasharray="3000" stroke-dashoffset="3000"/></g></g>`;
}
const drFlash = (tl: gsap.core.Timeline, sel: string, t: number, peak = 0.85) => { tl.fromTo(sel, { opacity: 0 }, { opacity: peak, duration: 0.05 }, t); tl.to(sel, { opacity: 0, duration: 0.35 }, t + 0.06); };
const drFlashRect = (id: string, c = '#fff') => `<rect id="${id}" x="0" y="0" width="1080" height="1920" fill="${c}" opacity="0"/>`;
const drZoom = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, a = 1, b = 1.12, origin = '50% 50%', ease = 'sine.inOut') => tl.fromTo(sel, { scale: a, ...drOrg(origin) }, { scale: b, duration: t1 - t0, ease }, t0);
const drPan = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, dx: number, dy = 0, ease = 'none') => tl.fromTo(sel, { x: 0, y: 0 }, { x: dx, y: dy, duration: t1 - t0, ease }, t0);

// ---- world test shots
defineVisuals({
  'test-earth': { bg: DR.night, html: () => svg(`${drBg('space')}${drRays('ry', 540, 820)}${drEarth('e', 540, 1000, 380, DR_DOTS)}${drBill('b', 540, 560, 1.15, -6)}${drVig()}`),
    anim(tl, s, K, $) { drTurn(tl, $('#e-land'), s.t0, s.t1, 120); DR_DOTS.forEach((_, i) => tl.to($(`#e-d${i}`), { opacity: 1, duration: 0.2 }, s.t0 + 0.1 + i * 0.1)); drSpin(tl, $('#ry'), s.t0, s.t1, 20, '540px 820px'); } },
  'test-market': { bg: DR.sky, html: () => svg(`${drBg('day')}${drStall('st', 540, 1350, 1.2)}${drPerson('v', 330, 1240, 1.1, { coat: '#3a6a8a', skin: '#a8724a', hair: '#1a1410', apron: true })}${drPerson('t', 760, 1500, 1.4, DR_TRAVELER)}${drBill('b', 620, 900, 0.3)}${drVig()}`),
    anim(tl, s, K, $) { drArm(tl, $('#t-aL'), s.t0 + 0.2, 70, -1); drNod(tl, $('#v-hd'), s.t0, s.t1); } },
  'test-ruins': { bg: '#3a3430', html: () => svg(`${drBg('ruin')}${drRuins('r')}${drCrane('cr', 820, 1450, 1.0)}${drVig()}`), anim(tl, s, K, $) { drPan(tl, $('#r-smoke'), s.t0, s.t1, 0, -80); tl.fromTo($('#cr-arm'), { rotation: -8, svgOrigin: '0 -750' }, { rotation: 8, duration: s.t1 - s.t0 }, s.t0); } },
  'test-hotel': { bg: '#2b3a6a', html: () => svg(`${drBg('dawn')}${drMountains('m', 1150)}${drHotel('h', 540, 1300, 1.0)}${[0, 1, 2, 3, 4].map((i) => drFlag(`f${i}`, 160 + i * 180, 1330, 0.9, i)).join('')}${drStamp('sp', '1944', 'BRETTON WOODS', 700)}${drVig()}`),
    anim(tl, s, K, $) { [0, 1, 2, 3, 4].forEach((i) => drWave(tl, $(`#f${i}-c`), s.t0, s.t1)); drStampIn(tl, $('#sp'), s.t0 + 0.4); } },
  'test-table': { bg: '#2a1c14', html: () => svg(`${drBg('room')}${drGlow('gl', 540, 500, 600)}${drTable('tb', 5, 1150)}${drDoc('dc', 540, 1500, 0.6, 'ACUERDO', 5, '1944')}${drVig()}`),
    anim(tl, s, K, $) { [0, 2, 4].forEach((i) => drNod(tl, $(`#tb-p${i}-hd`), s.t0, s.t1)); drDraw(tl, $('#dc-sig'), s.t0 + 0.2, 0.8); } },
  'test-gold': { bg: '#1a1206', html: () => svg(`${drBg('vault')}${drVault('v', 540, 760, 300)}${drGoldStack('gs', 540, 1420, 0.9)}${drDust('du')}${drVig()}`),
    anim(tl, s, K, $) { drSpin(tl, $('#v-wheel'), s.t0, s.t0 + 0.6, 180, '540px 760px'); tl.to($('#v-glow'), { opacity: 1, duration: 0.3 }, s.t0 + 0.6); tl.to($('#v-door'), { scaleX: 0.08, svgOrigin: '210 760', duration: 0.6 }, s.t0 + 0.6); } },
  'test-scale': { bg: '#1a1206', html: () => svg(`${drBg('vault')}${drScale('sc', 540, 700, 1.0)}${drChain('ch', 200, 880, 1450)}${drCounter('ct', 560)}${drVig()}`),
    anim(tl, s, K, $) { tl.fromTo($('#sc-beam'), { rotation: -10, svgOrigin: '0 0' }, { rotation: 0, duration: 0.8 }, s.t0); tl.to($('#ch-a'), { x: -90, rotation: -10, duration: 0.4 }, s.t0 + 0.9); tl.to($('#ch-b'), { x: 90, rotation: 10, duration: 0.4 }, s.t0 + 0.9); tl.set($('#ct'), { opacity: 1 }, s.t0); drCount(tl, $('#ct-v'), s.t0, s.t0 + 0.8, 0, 35, (n) => `$${Math.round(n)}`); } },
  'test-tv': { bg: '#1a2230', html: () => svg(`${drBg('tv')}${drTV('tv', 560, 900, 1.15, drPresident('pr'))}${drStamp('sp', '1971', 'EL FIN DE LA CONVERTIBILIDAD EN ORO', 1460, DR.red, 150, 34)}${drVig()}`),
    anim(tl, s, K, $) { drFlash(tl, $('#tv-st'), s.t0 + 0.1, 1); drNod(tl, $('#pr-p-hd'), s.t0, s.t1); drStampIn(tl, $('#sp'), s.t0 + 0.6); } },
  'test-city': { bg: DR.night, html: () => svg(`${drBg('night')}${drCity('c', 1500, 0.55)}${drChart('ch', 200, 380, 680, 360, [0.05, 0.2, 0.15, 0.4, 0.35, 0.6, 0.55, 0.85, 0.95])}${drVig()}`),
    anim(tl, s, K, $) { [...Array(10)].forEach((_, i) => tl.fromTo($(`#c-b${i}`), { scaleY: 0.2, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.6, ease: 'power2.out' }, s.t0 + i * 0.05)); drDraw(tl, $('#ch-line'), s.t0 + 0.2, 1); } },
  'test-exchange': { bg: DR.night, html: () => svg(`${drBg('night')}${drExchange('ex', 540, 1350, 1.0)}${drBond('bd', 540, 520, 1.1, -5)}${drVig()}`), anim(tl, s, K, $) { drPan(tl, $('#ex-tick'), s.t0, s.t1, -500); } },
  'test-trade': { bg: DR.dusk, html: () => svg(`${drBg('dusk')}${drSea('se', 1200)}${drShip('sh', 540, 1250, 0.95)}${drCargo('cg', 540, 560, 0.9)}${drVig()}`),
    anim(tl, s, K, $) { drFlow(tl, $('#se-w'), s.t0, s.t1); tl.fromTo($('#sh'), { y: -6 }, { y: 6, duration: 0.8, yoyo: true, repeat: 2 }, s.t0); drPan(tl, $('#cg'), s.t0, s.t1, 200, -60); } },
  'test-map': { bg: DR.seaD, html: () => svg(`<g transform="translate(0 460)">${drMap('mp')}</g>${drVig()}`), anim(tl, s, K, $) { DR_NODES.forEach((_, i) => { drDraw(tl, $(`#mp-r${i}`), s.t0 + i * 0.1, 0.6); tl.to($(`#mp-n${i}`), { opacity: 1, duration: 0.2 }, s.t0 + 0.5 + i * 0.1); }); } },
  'test-reserves': { bg: '#0e1a2e', html: () => svg(`${drBg('bank')}${drBank('bk', 540, 1500, 0.8)}${drPie('pi', 540, 760, 300, 0.567)}${drCounter('ct', 1220, DR.gold, 130)}${drVig()}`),
    anim(tl, s, K, $) { drPieGrow(tl, $('#pi-arc'), 300, 0.567, s.t0 + 0.1); tl.set($('#ct'), { opacity: 1 }, s.t0); drCount(tl, $('#ct-v'), s.t0 + 0.1, s.t0 + 1.2, 0, 56.7, (n) => `${n.toFixed(1).replace('.', ',')} %`); } },
  'test-iceberg': { bg: '#0b1426', html: () => svg(`${drBg('night')}${drIceberg('ib', 760)}${drBarrel('br', 260, 700, 0.7)}${drVig()}`), anim(tl, s, K, $) { drPan(tl, $('#ib'), s.t0, s.t1, 0, -300); } },
  'test-end': { bg: DR.night, html: () => svg(`${drBg('night')}${drShafts('sf')}${drPodium('pd', 540, 1300, 1.1)}${drBill('b', 540, 920, 0.8)}${DR_RIVALS.map(([sy, c], i) => drCoin(`c${i}`, 540 + Math.cos(i * 1.047) * 380, 900 + Math.sin(i * 1.047) * 330, 70, sy, c)).join('')}${drLoop('lp', 540, 420, 130)}${drVig()}`),
    anim(tl, s, K, $) { drSpin(tl, $('#lp-ring'), s.t0, s.t1, 180, '540px 420px'); } },
  'test-icons': { bg: DR.night, html: () => svg(`${drBg('night')}${drNet('nt', 540, 700, 380)}${drPiggy('pg', 280, 1350, 0.9)}${drShake('hs', 700, 1350, 0.7)}${drHook('hk', '¿POR QUÉ EL DÓLAR', 'SIRVE EN TODO EL MUNDO?', 1500)}${drVig()}`),
    anim(tl, s, K, $) { [...Array(12)].forEach((_, i) => { tl.to($(`#nt-l${i}`), { opacity: 0.7, duration: 0.2 }, s.t0 + i * 0.08); tl.to($(`#nt-p${i}`), { opacity: 1, duration: 0.2 }, s.t0 + i * 0.08); }); } },
});
