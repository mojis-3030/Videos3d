// =====================================================================
//  "Presentador" (flat 2D): the world. Prefix pr.
//  One set (a true-crime host at his desk, night studio with an evidence board) shared by every scene.
//  The host is a jointed figure: neck, shoulders, elbows, wrists; face with brows, blinking eyes and a lip-synced mouth.
//  Everything is posed on the timeline from absolute times (no clocks, no randomness).
// =====================================================================
const PR = { skin: '#c98d63', skinD: '#a8704a', hair: '#1c1411', jacket: '#26324f', jacketD: '#1a2340', tee: '#f2efe8', wall: '#16203a', wallD: '#111a30',
  wood: '#4a3226', woodD: '#33221a', cork: '#b98a55', corkD: '#9c7142', string: '#ff4a55', lamp: '#ffcf6b', mouth: '#4a1518', teeth: '#fbf6ee', tongue: '#d4555b' };
type PrWord = { w: string; t0: number; t1: number };
// a quick hash so "random-looking" values are fixed per index
const prH = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- the set: wall, lamp glow, evidence board, desk, mic
function prSet() {
  const photos = [[700, 700, -6, '#d9d9d9'], [880, 690, 5, '#e9dfc9'], [760, 880, 4, '#e6e6e6'], [920, 900, -4, '#dcd2bd']]
    .map(([x, y, r, c], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-62" y="-70" width="124" height="140" fill="${c}"/><rect x="-52" y="-60" width="104" height="94" fill="${['#3a4660', '#5a4a3a', '#2f3e4f', '#4a3a3a'][i as number]}"/>
      <circle cx="0" cy="-20" r="20" fill="#11151f" opacity="0.8"/><rect x="-26" y="2" width="52" height="34" rx="16" fill="#11151f" opacity="0.8"/><circle cx="0" cy="-66" r="9" fill="${PR.string}"/></g>`).join('');
  return `
  <rect x="0" y="0" width="1080" height="1920" fill="${PR.wall}"/>
  ${[...Array(9)].map((_, i) => `<rect x="${i * 130 - 20}" y="0" width="8" height="1920" fill="${PR.wallD}"/>`).join('')}
  <g id="prGlow"><circle cx="540" cy="900" r="430" fill="${PR.lamp}" opacity="0.07"/><circle cx="540" cy="900" r="300" fill="${PR.lamp}" opacity="0.08"/></g>
  <g id="prBoard"><rect x="626" y="604" width="400" height="420" rx="14" fill="${PR.woodD}"/><rect x="640" y="618" width="372" height="392" rx="8" fill="${PR.cork}"/>
    <path d="M700 640 L880 630 L760 820 L920 840" stroke="${PR.string}" stroke-width="5" fill="none"/>
    ${photos}
    <g id="prNote" transform="translate(690 975) rotate(-4)"><rect x="-50" y="-30" width="100" height="60" fill="#ffe27a"/><text x="0" y="12" text-anchor="middle" font-family="Arial" font-weight="900" font-size="30" fill="#b2232c">209</text></g></g>
  <g id="prLamp"><path d="M70 600 L250 600 L300 700 L20 700 Z" fill="#2c3550"/><rect x="150" y="520" width="10" height="80" fill="#2c3550"/>
    <path d="M30 700 L290 700 L420 1400 L-120 1400 Z" fill="${PR.lamp}" opacity="0.06"/><ellipse cx="160" cy="700" rx="130" ry="14" fill="${PR.lamp}" opacity="0.9"/></g>`;
}
function prDesk() {
  return `<g id="prDesk"><rect x="-20" y="1440" width="1120" height="500" fill="${PR.wood}"/><rect x="-20" y="1440" width="1120" height="26" fill="#6a4a38"/>
    <rect x="-20" y="1466" width="1120" height="16" fill="${PR.woodD}" opacity="0.7"/>
    <g id="prMug" transform="translate(860 1385)"><rect x="-38" y="-10" width="76" height="66" rx="10" fill="#e5484d"/><path d="M38 6 q30 0 30 22 q0 22 -30 22" stroke="#e5484d" stroke-width="12" fill="none"/><rect x="-38" y="-10" width="76" height="12" fill="#b93338"/></g>
    <g id="prPaper" transform="translate(690 1428) rotate(-3)"><rect x="-80" y="-12" width="160" height="22" fill="#efe6d2"/></g></g>`;
}
function prMic() {
  return `<g id="prMic"><rect x="226" y="1260" width="14" height="190" fill="#2a2f3a"/><rect x="190" y="1430" width="86" height="18" rx="9" fill="#2a2f3a"/>
    <g transform="translate(250 1180) rotate(-14)"><rect x="-38" y="-80" width="76" height="140" rx="38" fill="#3a404c"/>
    ${[...Array(6)].map((_, i) => `<rect x="-30" y="${-62 + i * 18}" width="60" height="6" rx="3" fill="#232833"/>`).join('')}<rect x="-42" y="40" width="84" height="16" rx="8" fill="#232833"/></g></g>`;
}

// ---- the host. Arms: #prUpL/#prUpR rotate at the shoulder, #prLowL/#prLowR at the elbow, #prHandR at the wrist.
//      Head: #prHead (whole head, rotates at the neck), #prBrows, #prEyes (blink), #prMouth (open = scaleY), #prSmile.
const PR_SH = { L: [320, 1130], R: [760, 1130] }, PR_UP = 200, PR_LOW = 175;
function prArm(side: 'L' | 'R') {
  const [sx, sy] = PR_SH[side], d = side === 'L' ? 1 : -1;
  return `<g id="prUp${side}"><g transform="translate(${sx} ${sy})">
    <rect x="-46" y="-20" width="92" height="${PR_UP + 30}" rx="46" fill="${PR.jacket}"/><rect x="${side === 'L' ? 14 : -46}" y="-10" width="32" height="${PR_UP + 10}" rx="16" fill="${PR.jacketD}" opacity="0.6"/>
    <g id="prLow${side}"><g transform="translate(0 ${PR_UP})">
      <rect x="-40" y="-20" width="80" height="${PR_LOW + 10}" rx="40" fill="${PR.jacket}"/><rect x="-36" y="${PR_LOW - 30}" width="72" height="22" rx="10" fill="${PR.jacketD}"/>
      <g id="prHand${side}"><g transform="translate(0 ${PR_LOW})">
        <rect x="-34" y="-12" width="68" height="78" rx="30" fill="${PR.skin}"/><rect x="${d * 24 - 11}" y="-2" width="22" height="50" rx="11" fill="${PR.skinD}"/>
        <rect id="prFinger${side}" x="-9" y="50" width="18" height="${side === 'R' ? 0 : 0}" rx="9" fill="${PR.skin}"/></g></g>
    </g></g></g></g>`;
}
function prHost() {
  return `<g id="prHost">
    <g id="prBody">
      <path d="M270 1180 Q280 1080 400 1060 L680 1060 Q800 1080 810 1180 L840 1460 L240 1460 Z" fill="${PR.jacket}"/>
      <path d="M470 1060 L540 1200 L610 1060 Z" fill="${PR.tee}"/>
      <path d="M440 1060 L520 1250 L470 1320 L420 1120 Z" fill="${PR.jacketD}"/><path d="M640 1060 L560 1250 L610 1320 L660 1120 Z" fill="${PR.jacketD}"/>
      <rect x="380" y="1200" width="8" height="200" fill="${PR.jacketD}" opacity="0.6"/>
      <rect x="500" y="985" width="80" height="90" rx="20" fill="${PR.skinD}"/></g>
    <g id="prHead">
      <ellipse cx="412" cy="880" rx="26" ry="40" fill="${PR.skinD}"/><ellipse cx="668" cy="880" rx="26" ry="40" fill="${PR.skinD}"/>
      <ellipse cx="540" cy="860" rx="128" ry="150" fill="${PR.skin}"/>
      <path d="M420 925 Q540 1050 660 925 Q650 1010 540 1015 Q430 1010 420 925Z" fill="${PR.hair}" opacity="0.28"/>
      <path d="M408 840 Q395 700 540 690 Q690 690 676 840 Q660 770 600 760 Q540 790 470 760 Q420 780 408 840Z" fill="${PR.hair}"/>
      <g id="prBrows"><rect x="462" y="802" width="62" height="14" rx="7" fill="${PR.hair}" transform="rotate(-4 493 809)"/><rect x="556" y="802" width="62" height="14" rx="7" fill="${PR.hair}" transform="rotate(4 587 809)"/></g>
      <g id="prEyes"><ellipse cx="494" cy="848" rx="24" ry="20" fill="#fff"/><ellipse cx="586" cy="848" rx="24" ry="20" fill="#fff"/>
        <circle cx="498" cy="850" r="12" fill="#2a1a12"/><circle cx="590" cy="850" r="12" fill="#2a1a12"/><circle cx="502" cy="845" r="4" fill="#fff"/><circle cx="594" cy="845" r="4" fill="#fff"/></g>
      <path d="M540 860 Q528 905 520 912 Q540 922 560 912" fill="none" stroke="${PR.skinD}" stroke-width="8" stroke-linecap="round"/>
      <g id="prMouth"><ellipse cx="540" cy="962" rx="40" ry="28" fill="${PR.mouth}"/><rect x="512" y="936" width="56" height="12" rx="6" fill="${PR.teeth}"/><ellipse cx="540" cy="980" rx="22" ry="9" fill="${PR.tongue}"/></g>
      <path id="prLips" d="M504 958 Q540 966 576 958" stroke="${PR.mouth}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path id="prSmile" d="M500 950 Q540 990 580 950" stroke="${PR.mouth}" stroke-width="9" fill="none" stroke-linecap="round" opacity="0"/>
    </g>
    ${prArm('L')}${prArm('R')}
  </g>`;
}
function prScene(extra = '') { return svg(`${prSet()}${prHost()}${prMic()}${prDesk()}${extra}`); }

// ---- the rest pose (forearms on the desk) and gestures, in degrees
function prRest(tl: gsap.core.Timeline, $: (q: string) => string, t: number) {
  tl.set($('#prUpL'), { rotation: 12, svgOrigin: `${PR_SH.L[0]} ${PR_SH.L[1]}` }, t);
  tl.set($('#prLowL'), { rotation: -84, svgOrigin: `0 ${PR_UP}` }, t);
  tl.set($('#prUpR'), { rotation: -12, svgOrigin: `${PR_SH.R[0]} ${PR_SH.R[1]}` }, t);
  tl.set($('#prLowR'), { rotation: 84, svgOrigin: `0 ${PR_UP}` }, t);
  tl.set($('#prMouth'), { scaleY: 0.08, svgOrigin: '540 946' }, t);
  tl.set($('#prLips'), { opacity: 1 }, t);
}
// raise the viewer-right hand (open palm, "listen to this"): up = 0..1
function prRaise(tl: gsap.core.Timeline, $: (q: string) => string, t: number, hold: number) {
  tl.to($('#prUpR'), { rotation: -72, duration: 0.3, ease: 'back.out(1.6)' }, t).to($('#prUpR'), { rotation: -12, duration: 0.35, ease: 'power2.inOut' }, t + hold);
  tl.to($('#prLowR'), { rotation: 168, duration: 0.3, ease: 'back.out(1.6)' }, t).to($('#prLowR'), { rotation: 84, duration: 0.35, ease: 'power2.inOut' }, t + hold);
}
// point at the camera: the forearm comes forward-in and the hand grows (it's closer to the lens)
function prPoint(tl: gsap.core.Timeline, $: (q: string) => string, t: number, hold: number) {
  tl.to($('#prUpL'), { rotation: 8, duration: 0.3, ease: 'back.out(1.4)' }, t).to($('#prUpL'), { rotation: 12, duration: 0.35 }, t + hold);
  tl.to($('#prLowL'), { rotation: -150, duration: 0.3, ease: 'back.out(1.4)' }, t).to($('#prLowL'), { rotation: -84, duration: 0.35 }, t + hold);
  tl.to($('#prHandL'), { scale: 1.5, svgOrigin: `0 ${PR_LOW}`, duration: 0.3 }, t).to($('#prHandL'), { scale: 1, svgOrigin: `0 ${PR_LOW}`, duration: 0.35 }, t + hold);
  tl.to($('#prFingerL'), { attr: { height: 70 }, duration: 0.2 }, t + 0.1).to($('#prFingerL'), { attr: { height: 0 }, duration: 0.2 }, t + hold);
}
function prBrows(tl: gsap.core.Timeline, $: (q: string) => string, t: number, hold = 0.6) {
  tl.to($('#prBrows'), { y: -16, duration: 0.15 }, t).to($('#prBrows'), { y: 0, duration: 0.25 }, t + hold);
}
function prBlinks(tl: gsap.core.Timeline, $: (q: string) => string, t0: number, t1: number) {
  for (let t = t0 + 0.9; t < t1 - 0.2; t += 2.3 + prH(Math.round(t * 10)) * 0.9)
    tl.to($('#prEyes'), { scaleY: 0.08, svgOrigin: '540 848', duration: 0.06 }, t).to($('#prEyes'), { scaleY: 1, svgOrigin: '540 848', duration: 0.08 }, t + 0.1);
}
function prSmileAt(tl: gsap.core.Timeline, $: (q: string) => string, t: number) {
  tl.to($('#prSmile'), { opacity: 1, duration: 0.15 }, t); tl.to($('#prLips'), { opacity: 0, duration: 0.15 }, t);
}
// lip sync: one open-close per syllable (vowel group) of each word, a little head bob per word, breathing all along
function prTalk(tl: gsap.core.Timeline, $: (q: string) => string, words: PrWord[], t0: number, t1: number) {
  tl.fromTo($('#prBody'), { scaleY: 1, svgOrigin: '540 1460' }, { scaleY: 1.012, svgOrigin: '540 1460', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: Math.ceil((t1 - t0) / 1.6) }, t0);
  words.filter((w) => w.t0 >= t0 - 0.05 && w.t0 < t1).forEach((w, i) => {
    const syl = Math.max(1, Math.min(4, (w.w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length)), end = Math.min(w.t1, t1 - 0.05), d = Math.max(0.06, (end - w.t0) / syl);
    for (let k = 0; k < syl; k++) {
      const a = 0.55 + 0.45 * prH(i * 7 + k), ts = w.t0 + k * d;
      tl.to($('#prMouth'), { scaleY: a, scaleX: 0.85 + 0.25 * prH(i + k * 3), svgOrigin: '540 946', duration: d * 0.45, ease: 'power1.out' }, ts)
        .to($('#prMouth'), { scaleY: 0.12, scaleX: 1, svgOrigin: '540 946', duration: d * 0.5, ease: 'power1.in' }, ts + d * 0.5);
    }
    tl.to($('#prLips'), { opacity: 0, duration: 0.04 }, w.t0).to($('#prLips'), { opacity: 1, duration: 0.04 }, end);
    tl.to($('#prHead'), { rotation: (prH(i) - 0.5) * 5, y: -6 * prH(i + 9), svgOrigin: '540 1040', duration: Math.max(0.12, end - w.t0), ease: 'sine.inOut' }, w.t0);
  });
  tl.to($('#prHead'), { rotation: 0, y: 0, svgOrigin: '540 1040', duration: 0.3 }, Math.max(t0, t1 - 0.45));
}

// ---- effects (visual language)
// big hook sign: visible at frame 0, starts big and slams down to size with a hit
const prSign = (a: string, b: string) => `<g id="prSign"><g transform="translate(540 1470)">
  <g transform="rotate(-4)"><rect x="-300" y="-150" width="600" height="120" rx="20" fill="${F2.yellow}"/><text x="0" y="-65" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="80" fill="#1b1b1b">${a}</text></g>
  <g transform="rotate(3)"><rect x="-210" y="-14" width="420" height="96" rx="18" fill="#e5484d"/><text x="0" y="56" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="58" fill="#fff">${b}</text></g></g></g>`;
const prSignAnim = (tl: gsap.core.Timeline, $: (q: string) => string, t: number) =>
  tl.fromTo($('#prSign'), { scale: 1.35, svgOrigin: '540 1430' }, { scale: 1, svgOrigin: '540 1430', duration: 0.3, ease: 'back.out(3)' }, t);
// a pinned photo of a prison gate that pops onto the board with a "SALIÓ" tag
const prGate = () => `<g id="prGate"><g transform="translate(830 820) rotate(5)"><rect x="-120" y="-130" width="240" height="250" fill="#f3efe6"/>
  <rect x="-104" y="-114" width="208" height="180" fill="#5b6472"/>${[...Array(7)].map((_, i) => `<rect x="${-96 + i * 30}" y="-114" width="10" height="180" fill="#2a2f38"/>`).join('')}
  <rect x="-104" y="-114" width="208" height="14" fill="#2a2f38"/><text x="0" y="104" text-anchor="middle" font-family="Arial Black, Arial" font-size="34" fill="#e5484d">SALIÓ</text><circle cx="0" cy="-124" r="12" fill="${PR.string}"/></g></g>`;
// "SÍGUEME" follow pill with a + button
const prFollow = () => `<g id="prFollow"><g transform="translate(540 1550)"><rect x="-250" y="-60" width="500" height="120" rx="60" fill="#e5484d"/>
  <circle cx="-180" cy="0" r="40" fill="#fff"/><rect x="-200" y="-7" width="40" height="14" rx="7" fill="#e5484d"/><rect x="-187" y="-20" width="14" height="40" rx="7" fill="#e5484d"/>
  <text x="40" y="22" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="60" fill="#fff">SÍGUEME</text></g></g>`;
// a light sweep behind the host (the lamp flickers once) to mark a reveal
const prFlash = (tl: gsap.core.Timeline, $: (q: string) => string, t: number) =>
  tl.to($('#prGlow'), { opacity: 2.4, duration: 0.08 }, t).to($('#prGlow'), { opacity: 1, duration: 0.4 }, t + 0.1);

// ---- the whole host, assembled for a scene: rest pose, breathing, blinks, lip sync from WORDS (or given words)
function prLive(tl: gsap.core.Timeline, s: Scene, $: (q: string) => string, words?: PrWord[]) {
  prRest(tl, $, s.t0); prBlinks(tl, $, s.t0, s.t1); prTalk(tl, $, words || (WORDS as PrWord[]), s.t0, s.t1);
}

// ---- world tests (synthetic words, since the test has no voice)
const prFake = (t0: number, n: number, w = 'palabra') => [...Array(n)].map((_, i) => ({ w, t0: t0 + 0.2 + i * 0.4, t1: t0 + 0.5 + i * 0.4 }));
defineVisuals({
  'test-set': { html: () => prScene(), anim(tl, s, K, $) { prRest(tl, $, s.t0); } },
  'test-talk': { html: () => prScene(), anim(tl, s, K, $) { prLive(tl, s, $, prFake(s.t0, 7)); } },
  'test-face': { html: () => prScene(), anim(tl, s, K, $) { prRest(tl, $, s.t0); prBrows(tl, $, K('brows'), 0.8); prBlinks(tl, $, s.t0, s.t1); prSmileAt(tl, $, K('smile')); } },
  'test-raise': { html: () => prScene(), anim(tl, s, K, $) { prRest(tl, $, s.t0); prRaise(tl, $, K('raise'), 1.2); } },
  'test-point': { html: () => prScene(), anim(tl, s, K, $) { prRest(tl, $, s.t0); prPoint(tl, $, K('point'), 1.2); } },
  'test-fx': { html: () => prScene(prSign('¿209 AÑOS?', 'CASO REAL') + prGate()), anim(tl, s, K, $) { prRest(tl, $, s.t0); prSignAnim(tl, $, s.t0); f2Pop(tl, $('#prGate'), K('gate')); prFlash(tl, $, K('gate')); } },
  'test-follow': { html: () => prScene(prFollow()), anim(tl, s, K, $) { prRest(tl, $, s.t0); f2Pop(tl, $('#prFollow'), K('follow')); } },
});
