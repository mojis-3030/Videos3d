// =====================================================================
//  "El faro de las Islas Flannan" (flat 2D): the world. Prefix fn.
//  Sets: the island at sea (lighthouse with a sweeping beam, stairs, landing), the keepers' room inside, the west landing,
//  the inspectors' desk. Pieces: sky (night/storm/day), looping sea, rain, lightning, relief ship, three keepers, coats on hooks,
//  clock, beds, legend book. Everything is posed on the timeline (absolute times): no clocks, no randomness.
// =====================================================================
const FN = { night: '#0d1830', nightD: '#08101f', storm: '#26324a', stormD: '#1a2336', day: '#8fb4d8', sea: '#123a52', seaD: '#0b2638', foam: '#dfeef6',
  rock: '#3b4148', rockD: '#2a2f35', grass: '#3f6b4a', grassD: '#2e5238', white: '#f2f0ea', whiteD: '#cfcac0', lamp: '#ffd25a', red: '#e5484d',
  oil: '#f2c230', oilD: '#c99a12', wool: '#3a4a6a', woolD: '#2a3650', skin: '#e0b08a', wood: '#7a5236', woodD: '#5a3b26', wall: '#d8cbb0', wallD: '#b9ab90', paper: '#efe6d0' };
const fnH = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FN_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif", FN_SERIF = "Georgia, 'DejaVu Serif', serif";
// ---- sky
function fnSky(mode: 'night' | 'storm' | 'day' | 'dawn') {
  const top = { night: FN.nightD, storm: FN.stormD, day: '#6f9cc8', dawn: '#2a3a66' }[mode], bot = { night: FN.night, storm: FN.storm, day: FN.day, dawn: '#d98a7a' }[mode];
  const stars = mode === 'night' ? [...Array(70)].map((_, i) => `<circle cx="${(fnH(i) * 1080).toFixed(0)}" cy="${(fnH(i + 50) * 900).toFixed(0)}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${0.3 + fnH(i + 9) * 0.6}"/>`).join('') : '';
  const bands = mode === 'storm' ? [...Array(6)].map((_, i) => `<ellipse cx="${(i * 230 + 80) % 1200}" cy="${180 + (i % 3) * 120}" rx="320" ry="90" fill="${FN.stormD}" opacity="0.8"/>`).join('') : '';
  return `<rect x="0" y="0" width="1080" height="1920" fill="${bot}"/><rect x="0" y="0" width="1080" height="700" fill="${top}" opacity="0.85"/><rect x="0" y="700" width="1080" height="300" fill="${top}" opacity="0.35"/>${stars}${bands}`;
}
// ---- sea: a band of waves (period 270) that loops when its inner #id-w moves x by -270
function fnSea(id: string, y: number, c = FN.sea, c2 = FN.seaD) {
  const crest = (yy: number) => `M-540 ${yy} ` + [...Array(8)].map(() => `q 67 -36 135 0 t 135 0`).join(' ');
  return `<g id="${id}"><g id="${id}-w"><path d="${crest(y)} L1620 1960 L-540 1960 Z" fill="${c}"/><path d="${crest(y + 60)} L1620 1960 L-540 1960 Z" fill="${c2}" opacity="0.7"/>
    <path d="${crest(y + 4)}" stroke="${FN.foam}" stroke-width="7" fill="none" opacity="0.55" stroke-dasharray="40 50"/></g></g>`;
}
const fnSeaLoop = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, speed = 1) => tl.fromTo(sel, { x: 0 }, { x: -270 * Math.max(1, Math.round((t1 - t0) * speed)), duration: t1 - t0, ease: 'none', modifiers: { x: (v: string) => `${-(((-parseFloat(v)) % 270 + 270) % 270)}px` } }, t0);
// ---- rain and lightning
function fnRain(id: string) { return `<g id="${id}" opacity="0.5">${[...Array(90)].map((_, i) => { const x = fnH(i) * 1300 - 100, y = fnH(i + 100) * 1900 - 200; return `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 30).toFixed(0)}" y2="${(y + 90).toFixed(0)}" stroke="#b8cfe8" stroke-width="3"/>`; }).join('')}</g>`; }
const fnRainLoop = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number) => tl.fromTo(sel, { x: 0, y: 0 }, { x: -60 * (t1 - t0), y: 180 * (t1 - t0), duration: t1 - t0, ease: 'none', modifiers: { y: (v: string) => `${parseFloat(v) % 180}px`, x: (v: string) => `${parseFloat(v) % 60}px` } }, t0);
function fnBolt(id: string, x: number, y: number, s = 1) { return `<g id="${id}" opacity="0"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L-40 140 L10 140 L-30 300 L70 110 L20 110 L50 0 Z" fill="#fff8d0"/></g></g>`; }
const fnFlash = (tl: gsap.core.Timeline, sel: string, t: number) => { tl.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: 0.04 }, t); tl.to(sel, { opacity: 0, duration: 0.25 }, t + 0.1); };
// ---- the island: rock, grass top, the lighthouse (tower, gallery, lantern #id-lamp, beam #id-beam), cottage, stone stairs; s = scale
function fnIsland(id: string, cx: number, base: number, s = 1, lit = true) {
  const L = lit ? FN.lamp : '#3a4250';
  return `<g id="${id}"><g transform="translate(${cx} ${base}) scale(${s})">
    <path d="M-430 0 L-380 -180 L-300 -260 L-150 -300 L60 -310 L220 -280 L340 -200 L420 -60 L440 0 Z" fill="${FN.rock}"/><path d="M-380 -180 L-300 -260 L-150 -300 L60 -310 L220 -280 L340 -200 L300 -190 L200 -250 L40 -270 L-140 -262 L-280 -230 Z" fill="${FN.grass}"/>
    <path d="M200 -40 L240 -120 L300 -150 L340 -120 L380 -40 Z" fill="${FN.rockD}"/><path d="M-300 0 L-260 -110 L-180 -140 L-120 -60 L-140 0 Z" fill="${FN.rockD}" opacity="0.8"/>
    <path d="M300 -10 L280 -60 L250 -90 L230 -140 L190 -170 L170 -220 L130 -250" stroke="${FN.whiteD}" stroke-width="10" fill="none" stroke-dasharray="14 8"/>
    <g id="${id}-cottage"><rect x="-150" y="-370" width="170" height="80" fill="${FN.white}"/><path d="M-160 -370 L-65 -420 L30 -370 Z" fill="${FN.rockD}"/><rect x="-120" y="-350" width="30" height="30" fill="${lit ? '#ffcf7a' : '#2a3040'}"/><rect x="-40" y="-350" width="30" height="30" fill="${lit ? '#ffcf7a' : '#2a3040'}"/></g>
    <rect x="-10" y="-520" width="70" height="230" fill="${FN.white}"/><rect x="40" y="-520" width="20" height="230" fill="${FN.whiteD}"/><rect x="-20" y="-530" width="90" height="16" fill="#2a2f35"/>
    <rect id="${id}-lamp" x="-2" y="-575" width="54" height="45" fill="${L}"/><path d="M-12 -575 L25 -605 L62 -575 Z" fill="#2a2f35"/>
    <g id="${id}-beam" opacity="${lit ? 1 : 0}"><path d="M25 -552 L-900 -700 L-900 -400 Z" fill="${FN.lamp}" opacity="0.22"/><path d="M25 -552 L950 -690 L950 -420 Z" fill="${FN.lamp}" opacity="0.22"/><circle cx="25" cy="-552" r="70" fill="${FN.lamp}" opacity="0.25"/></g>
  </g></g>`;
}
// ---- the relief ship: a small steamer (bow to the left), flag #id-flag, smoke puffs #id-smoke
function fnShip(id: string, x: number, y: number, s = 1, lit = false) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-160 0 L160 0 L130 50 L-140 50 Z" fill="#1c2230"/><rect x="-150" y="-6" width="310" height="10" fill="${FN.red}"/>
    <rect x="-60" y="-60" width="130" height="56" fill="${FN.white}"/>${[0, 1, 2, 3].map((i) => `<rect x="${-48 + i * 30}" y="-46" width="16" height="14" fill="${lit ? '#ffcf7a' : '#5a6a80'}"/>`).join('')}
    <rect x="10" y="-110" width="30" height="50" fill="#2a2f35"/><rect x="10" y="-110" width="30" height="10" fill="${FN.red}"/><rect x="-120" y="-120" width="6" height="120" fill="#2a2f35"/>
    <g id="${id}-flag"><rect x="-114" y="-120" width="50" height="30" fill="${FN.red}"/></g>
    <g id="${id}-smoke">${[0, 1, 2].map((i) => `<circle cx="${25 - i * 30}" cy="${-130 - i * 34}" r="${18 + i * 8}" fill="#9aa4b0" opacity="${0.6 - i * 0.15}"/>`).join('')}</g></g></g>`;
}
// ---- a keeper (flat figure, faceless at this size): oilskin coat (yellow) or no coat (blue wool jumper); sou'wester hat
function fnKeeper(id: string, x: number, y: number, s = 1, coat = true) {
  const C = coat ? FN.oil : FN.wool, CD = coat ? FN.oilD : FN.woolD;
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">
    <g id="${id}-legs"><rect x="-26" y="-120" width="22" height="120" rx="10" fill="#22262e"/><rect x="4" y="-120" width="22" height="120" rx="10" fill="#22262e"/></g>
    <path d="M-48 -250 Q-50 -290 -10 -296 L10 -296 Q50 -290 48 -250 L${coat ? 58 : 44} -110 L${coat ? -58 : -44} -110 Z" fill="${C}"/><path d="M10 -296 Q50 -290 48 -250 L${coat ? 58 : 44} -110 L20 -110 Z" fill="${CD}"/>
    <rect x="-66" y="-280" width="24" height="120" rx="12" fill="${C}"/><rect x="42" y="-280" width="24" height="120" rx="12" fill="${CD}"/>
    <circle cx="0" cy="-326" r="32" fill="${FN.skin}"/><path d="M-50 -330 Q0 -390 50 -330 Q40 -318 0 -322 Q-40 -318 -50 -330 Z" fill="${coat ? FN.oil : '#2a2f35'}"/>
  </g></g>`;
}
// ---- the room inside: wall, floor, window with the storm, clock (#id-hh / #id-hm hands), two empty beds, table and chair, three coat hooks (#id-c0..2)
function fnRoom(id: string) {
  const hook = (i: number, x: number) => `<rect x="${x - 6}" y="760" width="12" height="40" fill="#3a2a1a"/><g id="${id}-c${i}"><path d="M${x - 70} 790 Q${x} 760 ${x + 70} 790 L${x + 80} 1060 L${x - 80} 1060 Z" fill="${FN.oil}"/><path d="M${x} 775 Q${x + 50} 785 ${x + 70} 790 L${x + 80} 1060 L${x + 10} 1060 Z" fill="${FN.oilD}"/><rect x="${x - 6}" y="800" width="12" height="250" fill="${FN.oilD}" opacity="0.6"/></g>`;
  return `<g id="${id}"><rect x="0" y="0" width="1080" height="1920" fill="${FN.wall}"/><rect x="0" y="1380" width="1080" height="540" fill="${FN.wood}"/><rect x="0" y="1380" width="1080" height="20" fill="${FN.woodD}"/>
    ${[...Array(8)].map((_, i) => `<rect x="${i * 140}" y="1400" width="6" height="520" fill="${FN.woodD}" opacity="0.6"/>`).join('')}
    <g id="${id}-win"><g transform="translate(0 160)"><rect x="640" y="420" width="300" height="300" fill="${FN.storm}"/>${[0, 1, 2].map((i) => `<line x1="${680 + i * 90}" y1="430" x2="${650 + i * 90}" y2="710" stroke="#9ab" stroke-width="3" opacity="0.5"/>`).join('')}<rect x="782" y="420" width="16" height="300" fill="${FN.woodD}"/><rect x="640" y="562" width="300" height="16" fill="${FN.woodD}"/><rect x="630" y="410" width="320" height="320" fill="none" stroke="${FN.woodD}" stroke-width="20"/></g></g>
    <g id="${id}-clock"><g transform="translate(0 180)"><circle cx="300" cy="460" r="95" fill="${FN.woodD}"/><circle cx="300" cy="460" r="78" fill="#f6f0e2"/>${[...Array(12)].map((_, i) => `<rect x="297" y="388" width="6" height="14" fill="#2a2420" transform="rotate(${i * 30} 300 460)"/>`).join('')}
      <g id="${id}-hh"><rect x="295" y="415" width="10" height="50" rx="5" fill="#2a2420"/></g><g id="${id}-hm"><rect x="297" y="395" width="6" height="70" rx="3" fill="#2a2420"/></g><circle cx="300" cy="460" r="8" fill="#2a2420"/></g></g>
    <g id="${id}-beds">${[0, 1].map((i) => `<g><rect x="${90 + i * 470}" y="1240" width="400" height="70" fill="${FN.woodD}"/><rect x="${100 + i * 470}" y="1200" width="380" height="50" rx="10" fill="#eee8da"/><rect x="${200 + i * 470}" y="1205" width="280" height="45" rx="8" fill="#6a7a9a"/><rect x="${110 + i * 470}" y="1170" width="90" height="40" rx="14" fill="#fff"/><rect x="${90 + i * 470}" y="1150" width="20" height="230" fill="${FN.woodD}"/><rect x="${470 + i * 470}" y="1220" width="20" height="160" fill="${FN.woodD}"/></g>`).join('')}</g>
    <g id="${id}-hooks"><rect x="150" y="750" width="440" height="22" fill="${FN.woodD}"/>${hook(0, 220)}${hook(1, 370)}${hook(2, 520)}</g></g>`;
}
// ---- the west landing: cliff with a crevice (#id-box: the rope box, high up), iron railings (straight #id-rail / bent #id-bent), steps, crane, and a giant wave #id-wave
function fnLanding(id: string) {
  return `<g id="${id}"><path d="M120 1920 L120 640 L380 560 L1080 520 L1080 1920 Z" fill="${FN.rock}"/><path d="M120 640 L380 560 L1080 520 L1080 600 L400 640 L140 700 Z" fill="${FN.grass}"/>
    <path d="M520 700 L560 760 L540 900 L580 1000 L520 1000 L500 860 L510 760 Z" fill="${FN.rockD}"/><g id="${id}-box"><rect x="515" y="900" width="60" height="44" fill="${FN.wood}"/><rect x="515" y="900" width="60" height="10" fill="${FN.woodD}"/></g>
    ${[...Array(8)].map((_, i) => `<rect x="${200 + i * 60}" y="${1300 - i * 40}" width="80" height="20" fill="${FN.whiteD}"/>`).join('')}
    <g id="${id}-rail">${[...Array(8)].map((_, i) => `<rect x="${215 + i * 60}" y="${1220 - i * 40}" width="8" height="80" fill="#1c2026"/>`).join('')}<path d="M215 1220 L695 900" stroke="#1c2026" stroke-width="10"/></g>
    <g id="${id}-bent" opacity="0">${[...Array(8)].map((_, i) => `<rect x="${215 + i * 60}" y="${1220 - i * 40}" width="8" height="80" fill="#1c2026" transform="rotate(${(i % 3 - 1) * 35 + 20} ${219 + i * 60} ${1300 - i * 40})"/>`).join('')}<path d="M215 1220 Q330 1240 400 1110 Q470 1040 560 1080 Q640 1010 695 900" stroke="#1c2026" stroke-width="10" fill="none"/></g>
    <g id="${id}-crane"><rect x="760" y="700" width="20" height="200" fill="#1c2026"/><path d="M770 710 L940 760" stroke="#1c2026" stroke-width="12"/><line x1="940" y1="760" x2="940" y2="860" stroke="#1c2026" stroke-width="4"/></g>
    <g id="${id}-wave" opacity="0"><path d="M-200 1920 L-200 900 Q100 600 420 700 Q620 760 600 900 Q520 820 430 860 Q560 960 520 1100 L700 1920 Z" fill="${FN.sea}"/><path d="M-200 900 Q100 600 420 700 Q620 760 600 900 Q520 820 430 860" stroke="${FN.foam}" stroke-width="22" fill="none"/></g></g>`;
}
// ---- the legend: the book of poems and the three invented details (plate, fallen chair, diary), each with a red cross #id-x0..2
function fnLegend(id: string) {
  const item = (i: number, x: number, y: number, art: string) => `<g id="${id}-i${i}"><g transform="translate(${x} ${y})">${art}<g id="${id}-x${i}" opacity="0"><path d="M-110 -110 L110 110 M110 -110 L-110 110" stroke="${FN.red}" stroke-width="22" stroke-linecap="round"/></g></g></g>`;
  return `<g id="${id}">
    ${item(0, 270, 900, `<ellipse cx="0" cy="0" rx="110" ry="46" fill="#f6f0e2"/><ellipse cx="0" cy="-4" rx="70" ry="26" fill="#d8cfbe"/><circle cx="-20" cy="-10" r="18" fill="#c97a3a"/><rect x="40" y="-20" width="70" height="14" rx="6" fill="#bbb"/>`)}
    ${item(1, 780, 920, `<g transform="rotate(70)"><rect x="-70" y="-20" width="140" height="22" fill="${FN.wood}"/><rect x="-70" y="-120" width="22" height="120" fill="${FN.wood}"/><rect x="-70" y="0" width="18" height="90" fill="${FN.woodD}"/><rect x="50" y="0" width="18" height="90" fill="${FN.woodD}"/></g>`)}
    ${item(2, 540, 1240, `<rect x="-120" y="-80" width="240" height="170" rx="8" fill="#5a2a2a"/><rect x="-108" y="-70" width="216" height="150" fill="${FN.paper}"/>${[0, 1, 2, 3, 4].map((k) => `<rect x="-90" y="${-50 + k * 26}" width="${180 - (k % 2) * 40}" height="8" fill="#8a7e6a"/>`).join('')}`)}
  </g>`;
}
// ---- a big date or word card (for the timeline), and a stamp
function fnCard(id: string, big: string, small: string, y = 900, col = '#f4e6c4') {
  return `<g id="${id}"><g transform="translate(540 ${y})"><text x="0" y="0" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="200" fill="${col}">${big}</text><text x="0" y="80" text-anchor="middle" font-family="${FN_FONT}" font-weight="800" font-size="46" letter-spacing="8" fill="${FN.lamp}">${small}</text></g></g>`;
}
function fnStamp(id: string, txt: string, y = 1260, col = FN.red, size = 74) {
  const w = txt.length * size * 0.62 + 60;
  return `<g id="${id}" opacity="0"><g transform="translate(540 ${y}) rotate(-6)"><rect x="${-w / 2}" y="-${size * 0.85}" width="${w}" height="${size * 1.5}" rx="14" fill="rgba(10,12,18,0.6)" stroke="${col}" stroke-width="10"/><text x="0" y="${size * 0.25}" text-anchor="middle" font-family="${FN_FONT}" font-weight="900" font-size="${size}" fill="${col}">${txt}</text></g></g>`;
}
const fnStampIn = (tl: gsap.core.Timeline, sel: string, t: number) => tl.fromTo(sel, { opacity: 0, scale: 2.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.17, ease: 'power3.in' }, t);
function fnTag(id: string, txt: string, y: number, bg = FN.lamp, fg = '#141210', size = 60) {
  const w = txt.length * size * 0.6 + 70;
  return `<g id="${id}" opacity="0"><g transform="translate(540 ${y}) rotate(-2)"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.45}" rx="16" fill="${bg}" stroke="#0b0b0f" stroke-width="5"/><text x="0" y="${size * 0.3}" text-anchor="middle" font-family="${FN_FONT}" font-weight="900" font-size="${size}" fill="${fg}">${txt}</text></g></g>`;
}
const fnTagIn = (tl: gsap.core.Timeline, sel: string, t: number) => tl.fromTo(sel, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(2.2)' }, t);
// the beam sweeping: the two halves breathe like a rotating light (period 4 s)
const fnBeam = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number) => { const n = Math.max(1, Math.round((t1 - t0) / 2)); tl.fromTo(sel, { opacity: 0.35 }, { opacity: 1, duration: (t1 - t0) / (n * 2), ease: 'sine.inOut', yoyo: true, repeat: n * 2 - 1 }, t0); };
// the hook poster, already visible at frame 0
function fnHook(id: string, a: string, b: string, y = 1250) {
  return `<g id="${id}"><g transform="translate(540 ${y}) rotate(-2)"><rect x="-430" y="-95" width="860" height="120" rx="18" fill="${FN.lamp}" stroke="#0b0b0f" stroke-width="6"/><text x="0" y="0" text-anchor="middle" font-family="${FN_FONT}" font-weight="900" font-size="84" fill="#141210">${a}</text>
    <rect x="-360" y="45" width="720" height="120" rx="18" fill="${FN.red}" stroke="#0b0b0f" stroke-width="6"/><text x="0" y="135" text-anchor="middle" font-family="${FN_FONT}" font-weight="900" font-size="84" fill="#fff">${b}</text></g></g>`;
}

// ---- world test shots
defineVisuals({
  'test-island': { bg: FN.night, html: () => svg(`${fnSky('storm')}${fnRain('r')}${fnIsland('is', 540, 1400, 1.1)}${fnSea('sea', 1380)}${fnBolt('b', 820, 300)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); fnRainLoop(tl, $('#r'), s.t0, s.t1); fnBeam(tl, $('#is-beam'), s.t0, s.t1); fnFlash(tl, $('#b'), s.t0 + 1.0); } },
  'test-dark': { bg: FN.night, html: () => svg(`${fnSky('night')}${fnIsland('is', 540, 1400, 1.1, false)}${fnSea('sea', 1380)}${fnShip('sh', 860, 1330, 0.6, true)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.fromTo($('#sh'), { x: 120 }, { x: -200, duration: s.t1 - s.t0, ease: 'none' }, s.t0); } },
  'test-ship': { bg: FN.day, html: () => svg(`${fnSky('day')}${fnIsland('is', 300, 1360, 0.8, false)}${fnSea('sea', 1340)}${fnShip('sh', 760, 1330, 1)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.to($('#sh-flag'), { opacity: 0, duration: 0.2 }, s.t0 + 0.8); } },
  'test-keepers': { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnKeeper('k0', 300, 1500, 1)}${fnKeeper('k1', 540, 1500, 1)}${fnKeeper('k2', 780, 1500, 1, false)}`),
    anim(tl, s, K, $) { tl.fromTo($('#k2'), { x: 0 }, { x: 80, duration: 1, ease: 'none' }, s.t0); } },
  'test-room': { bg: FN.wall, ink: '#141210', html: () => svg(`${fnRoom('rm')}`),
    anim(tl, s, K, $) { tl.set($('#rm-hh'), { rotation: 110, svgOrigin: '300 460' }, s.t0); tl.set($('#rm-hm'), { rotation: 200, svgOrigin: '300 460' }, s.t0); tl.to($('#rm-c0'), { opacity: 0, duration: 0.3 }, s.t0 + 0.6); tl.to($('#rm-c1'), { opacity: 0, duration: 0.3 }, s.t0 + 0.9); } },
  'test-landing': { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnLanding('ld')}${fnSea('sea', 1500)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.to($('#ld-rail'), { opacity: 0, duration: 0.2 }, s.t0 + 0.8); tl.to($('#ld-bent'), { opacity: 1, duration: 0.2 }, s.t0 + 0.8); tl.to($('#ld-box'), { opacity: 0, duration: 0.2 }, s.t0 + 1.0); tl.fromTo($('#ld-wave'), { opacity: 0, x: -300 }, { opacity: 1, x: 0, duration: 0.6 }, s.t0 + 1.3); } },
  'test-legend': { bg: FN.night, html: () => svg(`${fnSky('night')}${fnLegend('lg')}${fnStamp('st', 'INVENTADO', 1500)}`),
    anim(tl, s, K, $) { for (let i = 0; i < 3; i++) f2Pop(tl, $('#lg-i' + i), s.t0 + 0.1 + i * 0.2); for (let i = 0; i < 3; i++) tl.to($('#lg-x' + i), { opacity: 1, duration: 0.15 }, s.t0 + 1.0 + i * 0.15); fnStampIn(tl, $('#st'), s.t0 + 1.4); } },
  'test-fx': { bg: FN.night, html: () => svg(`${fnSky('night')}${fnCard('cd', '1900', 'DICIEMBRE · ESCOCIA', 900)}${fnHook('hk', '¿DÓNDE ESTÁN', 'LOS FAREROS?')}${fnTag('tg', 'NO HABÍA BANDERA', 1500)}`),
    anim(tl, s, K, $) { fnTagIn(tl, $('#tg'), s.t0 + 0.8); } },
});
