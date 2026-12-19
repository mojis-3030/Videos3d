// =====================================================================
//  "Juliane Koepcke" (flat 2D): the world. Prefix ju.
//  Sets: the sky (day / storm) with the four-prop airliner, the fall through the clouds with the seat row, the rainforest floor,
//  the stream, the hut with the boat, the map of Peru. Juliane is a simple flat figure (respectful: no injuries drawn, only a bandage).
//  Everything is posed on the timeline from absolute times.
// =====================================================================
const JU = { sky: '#6fb7e8', skyD: '#3f8fcf', storm: '#2a3352', stormD: '#1b2138', cloud: '#ffffff', cloudD: '#dfe8f2', leaf: '#2f8f4e', leafD: '#1f6b3a', leafL: '#4fb36a',
  trunk: '#5a3e2b', trunkD: '#3e2a1d', floor: '#3a2f22', water: '#3aa6b8', waterD: '#2a7f90', skin: '#f0c9a6', hair: '#e8c46a', dress: '#e5484d', dressD: '#b9333a',
  plane: '#f2f2f0', planeD: '#c8ccd2', stripe: '#2f6fd0', seat: '#2f4a8a', seatD: '#22376a', lamp: '#ffd25a', red: '#e5484d', paper: '#efe6d0', night: '#0d1830' };
const juH = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const JU_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif", JU_SERIF = "Georgia, 'DejaVu Serif', serif";
function juSky(mode: 'day' | 'storm' | 'dusk' | 'night') {
  const c = { day: [JU.skyD, JU.sky], storm: [JU.stormD, JU.storm], dusk: ['#3a3a7a', '#f0a070'], night: ['#060b18', JU.night] }[mode];
  const stars = mode === 'night' ? [...Array(60)].map((_, i) => `<circle cx="${(juH(i) * 1080).toFixed(0)}" cy="${(juH(i + 40) * 1200).toFixed(0)}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${0.3 + juH(i + 7) * 0.6}"/>`).join('') : '';
  return `<rect x="0" y="0" width="1080" height="1920" fill="${c[1]}"/><rect x="0" y="0" width="1080" height="800" fill="${c[0]}" opacity="0.8"/>${stars}`;
}
function juCloud(id: string, x: number, y: number, s = 1, c = JU.cloud) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="150" ry="60" fill="${c}"/><circle cx="-60" cy="-30" r="60" fill="${c}"/><circle cx="40" cy="-50" r="75" fill="${c}"/><ellipse cx="0" cy="20" rx="150" ry="30" fill="${JU.cloudD}" opacity="0.6"/></g></g>`; }
function juClouds(id: string, n: number, c = JU.cloud, seed = 1) { return `<g id="${id}">${[...Array(n)].map((_, i) => juCloud(`${id}-${i}`, juH(i + seed) * 1200 - 60, 200 + juH(i + seed + 30) * 1500, 0.6 + juH(i + seed + 60) * 0.9, c)).join('')}</g>`; }
// the airliner (generic four-prop, nose to the right): #id-front and #id-back can split apart
function juPlane(id: string, x: number, y: number, s = 1) {
  const props = [-130, -60].map((px) => `<g><rect x="${px}" y="10" width="40" height="18" rx="8" fill="${JU.planeD}"/><rect x="${px + 38}" y="-8" width="5" height="54" fill="#333"/></g>`).join('');
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">
    <g id="${id}-back"><path d="M-330 -30 L-40 -30 L-40 30 L-300 26 Q-330 20 -340 0 Z" fill="${JU.plane}"/><path d="M-320 -30 L-360 -120 L-300 -120 L-250 -30 Z" fill="${JU.planeD}"/><rect x="-330" y="-4" width="290" height="10" fill="${JU.stripe}"/>
      ${[...Array(6)].map((_, i) => `<rect x="${-280 + i * 40}" y="-20" width="20" height="14" rx="5" fill="#2a3550"/>`).join('')}</g>
    <g id="${id}-front"><path d="M-40 -30 L220 -30 Q300 -26 320 0 Q300 26 220 30 L-40 30 Z" fill="${JU.plane}"/><rect x="-40" y="-4" width="320" height="10" fill="${JU.stripe}"/><path d="M270 -22 Q300 -18 312 -4 L280 -4 Z" fill="#2a3550"/>
      ${[...Array(6)].map((_, i) => `<rect x="${-20 + i * 40}" y="-20" width="20" height="14" rx="5" fill="#2a3550"/>`).join('')}<path d="M-20 10 L60 10 L-80 110 L-130 110 Z" fill="${JU.planeD}"/>${props}</g>
  </g></g>`;
}
function juBolt(id: string, x: number, y: number, s = 1) { return `<g id="${id}" opacity="0"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L-40 140 L10 140 L-30 300 L70 110 L20 110 L50 0 Z" fill="#fff8d0"/></g></g>`; }
const juFlash = (tl: gsap.core.Timeline, sel: string, t: number) => { tl.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: 0.04 }, t); tl.to(sel, { opacity: 0, duration: 0.3 }, t + 0.1); };
// Juliane: flat figure, light hair, red sleeveless dress, a white bandage on the left arm (#id-band), one sandal; legs #id-lL/#id-lR swing at the hip, arms #id-aL/#id-aR at the shoulder
function juGirl(id: string, x: number, y: number, s = 1, band = true) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">
    <g id="${id}-lL"><rect x="-26" y="-130" width="20" height="130" rx="10" fill="${JU.skin}"/><rect x="-32" y="-12" width="30" height="12" rx="5" fill="#6a4a2a"/></g>
    <g id="${id}-lR"><rect x="6" y="-130" width="20" height="130" rx="10" fill="${JU.skin}"/></g>
    <path d="M-44 -300 Q0 -316 44 -300 L60 -120 L-60 -120 Z" fill="${JU.dress}"/><path d="M8 -310 Q30 -306 44 -300 L60 -120 L20 -120 Z" fill="${JU.dressD}"/>
    <g id="${id}-aL"><rect x="-64" y="-296" width="20" height="130" rx="10" fill="${JU.skin}"/>${band ? `<rect id="${id}-band" x="-66" y="-250" width="24" height="34" rx="6" fill="#fff"/>` : ''}</g>
    <g id="${id}-aR"><rect x="44" y="-296" width="20" height="130" rx="10" fill="${JU.skin}"/></g>
    <rect x="-10" y="-326" width="20" height="30" fill="${JU.skin}"/><circle cx="0" cy="-352" r="38" fill="${JU.skin}"/><path d="M-42 -350 Q-40 -398 0 -398 Q40 -398 42 -350 L42 -320 L30 -320 L28 -360 L-28 -360 L-30 -320 L-42 -320 Z" fill="${JU.hair}"/>
  </g></g>`;
}
const juWalk = (tl: gsap.core.Timeline, id: string, $: (q: string) => string, t0: number, t1: number, step = 0.32) => { const n = Math.max(1, Math.round((t1 - t0) / step));
  tl.fromTo($(`#${id}-lL`), { rotation: -14, svgOrigin: '0 -130' }, { rotation: 14, duration: step, yoyo: true, repeat: n - 1, ease: 'sine.inOut' }, t0);
  tl.fromTo($(`#${id}-lR`), { rotation: 14, svgOrigin: '0 -130' }, { rotation: -14, duration: step, yoyo: true, repeat: n - 1, ease: 'sine.inOut' }, t0); };
// the seat row (3 blue seats) with Juliane strapped in, seen from the front
function juSeat(id: string, x: number, y: number, s = 1, girl = true) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">${[-150, 0, 150].map((sx) => `<rect x="${sx - 65}" y="-220" width="130" height="200" rx="26" fill="${JU.seat}"/><rect x="${sx - 70}" y="-40" width="140" height="60" rx="14" fill="${JU.seatD}"/>`).join('')}
    <rect x="-230" y="20" width="460" height="16" fill="#555"/><rect x="-200" y="36" width="16" height="50" fill="#555"/><rect x="184" y="36" width="16" height="50" fill="#555"/>
    ${girl ? `<g><circle cx="0" cy="-160" r="34" fill="${JU.skin}"/><path d="M-38 -160 Q-36 -202 0 -202 Q36 -202 38 -160 L38 -132 L-38 -132 Z" fill="${JU.hair}"/><path d="M-46 -120 L46 -120 L52 20 L-52 20 Z" fill="${JU.dress}"/><rect x="-56" y="-40" width="112" height="14" fill="#c9a04a"/>
      <rect x="-26" y="20" width="20" height="80" rx="10" fill="${JU.skin}"/><rect x="6" y="20" width="20" height="80" rx="10" fill="${JU.skin}"/></g>` : ''}</g></g>`;
}
// the forest floor: trunks behind, light shafts, big leaves in front (#id-front sways), a ground strip
function juJungle(id: string, ground = 1500) {
  const trunks = [...Array(9)].map((_, i) => { const x = 40 + i * 125 + juH(i) * 40, w = 30 + juH(i + 5) * 50; return `<rect x="${x.toFixed(0)}" y="0" width="${w.toFixed(0)}" height="${ground}" fill="${i % 2 ? JU.trunk : JU.trunkD}"/>`; }).join('');
  const vines = [...Array(7)].map((_, i) => `<path d="M${120 + i * 150} 0 Q${150 + i * 150} ${300 + (i % 3) * 120} ${110 + i * 150} ${600 + (i % 2) * 200}" stroke="${JU.leafD}" stroke-width="8" fill="none"/>`).join('');
  const canopy = [...Array(14)].map((_, i) => `<circle cx="${(juH(i + 3) * 1200 - 60).toFixed(0)}" cy="${(juH(i + 20) * 260 - 40).toFixed(0)}" r="${(140 + juH(i + 8) * 120).toFixed(0)}" fill="${i % 3 ? JU.leafD : JU.leaf}"/>`).join('');
  const leaf = (x: number, y: number, r: number, c: string) => `<path d="M${x} ${y} q ${-160 * Math.cos(r)} ${-60 - 160 * Math.sin(r)} ${-260 * Math.cos(r)} ${-260 * Math.sin(r) - 40} q ${80 * Math.cos(r)} ${120} ${260 * Math.cos(r)} ${260 * Math.sin(r) + 40} Z" fill="${c}"/>`;
  const front = [[60, 1600, 0.6, JU.leaf], [1040, 1620, 2.5, JU.leafL], [200, 1700, 0.3, JU.leafD], [900, 1720, 2.8, JU.leaf], [520, 1780, 1.6, JU.leafL]].map(([x, y, r, c]: any) => leaf(x, y, r, c)).join('');
  return `<g id="${id}"><rect x="0" y="0" width="1080" height="1920" fill="#1d3a28"/>${trunks}${vines}${canopy}
    <g id="${id}-rays" opacity="0.5">${[0, 1, 2].map((i) => `<path d="M${300 + i * 260} 0 L${380 + i * 260} 0 L${260 + i * 260} ${ground} L${140 + i * 260} ${ground} Z" fill="#f6f2b0" opacity="0.18"/>`).join('')}</g>
    <rect x="0" y="${ground}" width="1080" height="${1920 - ground}" fill="${JU.floor}"/><g id="${id}-front">${front}</g></g>`;
}
// the stream along the floor: a band with ripples that flow (#id-w moves x by -200 per loop)
function juStream(id: string, y: number, h = 220) {
  return `<g id="${id}"><rect x="-20" y="${y}" width="1120" height="${h}" fill="${JU.water}"/><rect x="-20" y="${y}" width="1120" height="18" fill="${JU.waterD}"/><g id="${id}-w">${[...Array(14)].map((_, i) => `<rect x="${i * 200 - 300}" y="${y + 40 + (i % 3) * 50}" width="${90 + (i % 2) * 40}" height="8" rx="4" fill="#fff" opacity="0.5"/>`).join('')}</g></g>`;
}
const juFlow = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number) => tl.fromTo(sel, { x: 0 }, { x: 200 * Math.max(1, Math.round((t1 - t0) * 1.2)), duration: t1 - t0, ease: 'none', modifiers: { x: (v: string) => `${parseFloat(v) % 200}px` } }, t0);
// the hut with a thatched roof and the boat on the shore
function juHut(id: string, x: number, y: number, s = 1) {
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-200" width="300" height="200" fill="#8a6a44"/><path d="M-200 -190 L0 -330 L200 -190 Z" fill="#c9a050"/><path d="M-200 -190 L0 -330 L0 -290 L-160 -190 Z" fill="#a8823a"/>
    <rect x="-40" y="-120" width="80" height="120" fill="#3a2a1a"/>${[...Array(5)].map((_, i) => `<rect x="${-150 + i * 70}" y="-200" width="8" height="200" fill="#6a4e30"/>`).join('')}
    <g id="${id}-boat"><path d="M180 70 L520 70 L480 130 L220 130 Z" fill="#6a8aa8"/><rect x="430" y="40" width="40" height="34" fill="#333"/></g><g id="${id}-can"><rect x="120" y="-50" width="44" height="60" rx="6" fill="${JU.red}"/><rect x="132" y="-62" width="18" height="14" fill="#333"/></g></g></g>`;
}
// a worker (simple figure in a hat), a small search plane, the map of Peru, a date/word card, tags and stamps
function juWorker(id: string, x: number, y: number, s = 1, c = '#3a6a8a') { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-24" y="-120" width="20" height="120" rx="9" fill="#2a2a2a"/><rect x="4" y="-120" width="20" height="120" rx="9" fill="#2a2a2a"/>
  <path d="M-44 -290 L44 -290 L50 -120 L-50 -120 Z" fill="${c}"/><circle cx="0" cy="-322" r="32" fill="#b07a50"/><ellipse cx="0" cy="-346" rx="56" ry="12" fill="#c9a050"/><rect x="-26" y="-376" width="52" height="30" rx="10" fill="#c9a050"/></g></g>`; }
function juSmallPlane(id: string, x: number, y: number, s = 1) { return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 -10 L90 -10 Q110 0 90 10 L-90 10 Z" fill="#e8e8e8"/><path d="M-20 0 L20 0 L0 -90 Z" fill="#cfd3d8"/><path d="M-20 0 L20 0 L0 90 Z" fill="#cfd3d8"/><path d="M-90 0 L-110 -30 L-110 30 Z" fill="#cfd3d8"/></g></g>`; }
function juMap(id: string) {
  return `<g id="${id}"><g transform="translate(540 1050)"><path d="M-260 -380 L-60 -420 L120 -360 L260 -200 L300 40 L220 160 L120 380 L-40 420 L-160 300 L-300 40 L-340 -180 Z" fill="#3f8a5a"/><path d="M-340 -180 L-300 40 L-160 300 L-40 420 L-100 420 L-230 300 L-360 40 Z" fill="#c9a26a" opacity="0.8"/>
    <circle cx="-250" cy="160" r="18" fill="#fff"/><text x="-230" y="210" font-family="${JU_FONT}" font-weight="900" font-size="44" fill="#fff">LIMA</text>
    <circle cx="80" cy="-60" r="18" fill="#fff"/><text x="0" y="-100" font-family="${JU_FONT}" font-weight="900" font-size="44" fill="#fff">PUCALLPA</text>
    <path id="${id}-route" d="M-250 160 Q-120 0 80 -60" stroke="${JU.lamp}" stroke-width="12" fill="none" stroke-dasharray="26 18" stroke-linecap="round"/>
    <text x="0" y="-300" text-anchor="middle" font-family="${JU_FONT}" font-weight="900" font-size="64" fill="#fff" opacity="0.85">PERÚ</text></g></g>`;
}
function juCard(id: string, big: string, small: string, y = 900, col = '#fff4dc', size = 190) {
  return `<g id="${id}"><g transform="translate(540 ${y})"><text x="0" y="0" text-anchor="middle" font-family="${JU_SERIF}" font-weight="900" font-size="${size}" fill="${col}">${big}</text><text x="0" y="80" text-anchor="middle" font-family="${JU_FONT}" font-weight="800" font-size="46" letter-spacing="6" fill="${JU.lamp}">${small}</text></g></g>`;
}
function juTag(id: string, txt: string, y: number, bg = JU.lamp, fg = '#141210', size = 58, x = 540) {
  const w = txt.length * size * 0.6 + 70;
  return `<g id="${id}" opacity="0"><g transform="translate(${x} ${y}) rotate(-2)"><rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.45}" rx="16" fill="${bg}" stroke="#0b0b0f" stroke-width="5"/><text x="0" y="${size * 0.3}" text-anchor="middle" font-family="${JU_FONT}" font-weight="900" font-size="${size}" fill="${fg}">${txt}</text></g></g>`;
}
const juTagIn = (tl: gsap.core.Timeline, sel: string, t: number) => tl.fromTo(sel, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.26, ease: 'back.out(2.2)' }, t);
function juHook(id: string, a: string, b: string, y = 1300) {
  return `<g id="${id}"><g transform="translate(540 ${y}) rotate(-2)"><rect x="-440" y="-95" width="880" height="120" rx="18" fill="${JU.lamp}" stroke="#0b0b0f" stroke-width="6"/><text x="0" y="0" text-anchor="middle" font-family="${JU_FONT}" font-weight="900" font-size="84" fill="#141210">${a}</text>
    <rect x="-400" y="45" width="800" height="120" rx="18" fill="${JU.red}" stroke="#0b0b0f" stroke-width="6"/><text x="0" y="135" text-anchor="middle" font-family="${JU_FONT}" font-weight="900" font-size="84" fill="#fff">${b}</text></g></g>`;
}
// a counter text (#id-v) that we set at times along the timeline
function juCounter(id: string, y: number, col = JU.lamp, size = 120) { return `<g id="${id}" opacity="0"><text id="${id}-v" x="540" y="${y}" text-anchor="middle" font-family="${JU_FONT}" font-weight="900" font-size="${size}" fill="${col}" stroke="#0b0b0f" stroke-width="6" paint-order="stroke">0</text></g>`; }
const juCount = (tl: gsap.core.Timeline, sel: string, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string) => { const o = { n: a }; tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.inOut', onUpdate: () => { const e = document.querySelector(sel); if (e) e.textContent = fmt(Math.round(o.n)); } }, t0); };

// ---- world test shots
defineVisuals({
  'test-plane': { bg: JU.sky, ink: JU.night, html: () => svg(`${juSky('day')}${juClouds('cl', 8)}${juPlane('pl', 540, 1000, 1.2)}`), anim(tl, s, K, $) { tl.fromTo($('#cl'), { x: 0 }, { x: -200, duration: s.t1 - s.t0, ease: 'none' }, s.t0); } },
  'test-split': { bg: JU.storm, html: () => svg(`${juSky('storm')}${juClouds('cl', 8, '#59647f')}${juPlane('pl', 540, 1000, 1.2)}${juBolt('b', 560, 560)}`),
    anim(tl, s, K, $) { juFlash(tl, $('#b'), s.t0 + 0.3); tl.to($('#pl-back'), { x: -120, y: 120, rotation: -20, transformOrigin: '50% 50%', duration: 1.0 }, s.t0 + 0.5); tl.to($('#pl-front'), { x: 120, y: 60, rotation: 15, transformOrigin: '50% 50%', duration: 1.0 }, s.t0 + 0.5); } },
  'test-fall': { bg: JU.sky, html: () => svg(`${juSky('day')}${juClouds('cl', 9)}${juSeat('st', 540, 1100, 1.1)}${juCounter('ct', 1500)}`),
    anim(tl, s, K, $) { tl.fromTo($('#cl'), { y: 0 }, { y: -600, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#st'), { rotation: -15, transformOrigin: '50% 50%' }, { rotation: 15, duration: 0.6, yoyo: true, repeat: 2 }, s.t0); tl.set($('#ct'), { opacity: 1 }, s.t0); juCount(tl, '#ct-v', s.t0, s.t1, 3000, 0, (n) => `${n.toLocaleString('es')} m`); } },
  'test-jungle': { bg: '#1d3a28', html: () => svg(`${juJungle('jg')}${juSeat('st', 540, 1560, 0.8, false)}${juGirl('g', 760, 1580, 1.0)}`), anim(tl, s, K, $) { juWalk(tl, 'g', $, s.t0, s.t1); } },
  'test-stream': { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1380, 300)}${juGirl('g', 540, 1600, 1.0)}${juSmallPlane('sp', 540, 260, 0.8)}`), anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); juWalk(tl, 'g', $, s.t0, s.t1); tl.fromTo($('#sp'), { x: -700 }, { x: 700, duration: s.t1 - s.t0, ease: 'none' }, s.t0); } },
  'test-hut': { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1440, 260)}${juHut('ht', 380, 1440, 1.0)}${juWorker('w0', 820, 1460, 0.9)}${juGirl('g', 600, 1460, 0.9)}`), anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); } },
  'test-map': { bg: '#16324a', html: () => svg(`<rect x="0" y="0" width="1080" height="1920" fill="#16324a"/>${juMap('mp')}${juCard('cd', '1971', '24 DE DICIEMBRE', 1640, '#fff4dc', 150)}`), anim(tl, s, K, $) { tl.fromTo($('#mp-route'), { strokeDashoffset: 600 }, { strokeDashoffset: 0, duration: 1 }, s.t0); } },
  'test-fx': { bg: JU.night, html: () => svg(`${juSky('night')}${juHook('hk', '¿CÓMO', 'SOBREVIVIÓ?', 1000)}${juTag('tg', 'CLAVÍCULA ROTA', 1500, JU.red, '#fff')}`), anim(tl, s, K, $) { juTagIn(tl, $('#tg'), s.t0 + 0.4); } },
});
