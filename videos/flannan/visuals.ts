// =====================================================================
//  "El faro de las Islas Flannan" (flat 2D): each scene only assembles the world (world.ts).
//  K('key') = when it's said; $('#x') = selector inside the scene; tl = the shared timeline (absolute times).
// =====================================================================
const fnStorm = (tl: gsap.core.Timeline, s: Scene, $: (q: string) => string, bolt = -1) => { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); if ($('#r')) fnRainLoop(tl, $('#r'), s.t0, s.t1); if (bolt > 0) fnFlash(tl, $('#b'), bolt); };
const fnDrift = (tl: gsap.core.Timeline, sel: string, s: Scene, from: number, to: number, scale0 = 1, scale1 = 1.06) => tl.fromTo(sel, { x: from, scale: scale0, transformOrigin: '50% 60%' }, { x: to, scale: scale1, duration: s.t1 - s.t0, ease: 'none' }, s.t0);
defineVisuals({
  // 1 — hook: the lighthouse in the storm, its light goes out; the poster is there at frame 0
  hook: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnRain('r')}<g id="isl">${fnIsland('is', 540, 1180, 0.9)}</g>${fnSea('sea', 1160)}${fnBolt('b', 820, 280)}${fnHook('hk', '¿DÓNDE ESTÁN', 'LOS FAREROS?', 1380)}`),
    anim(tl, s, K, $) { fnStorm(tl, s, $, K('tres')); fnBeam(tl, $('#is-beam'), s.t0, K('apago') - 0.2); tl.to($('#is-beam'), { opacity: 0, duration: 0.15 }, K('apago') - 0.1); tl.to($('#is-lamp'), { fill: '#3a4250', duration: 0.15 }, K('apago') - 0.1);
      fnDrift(tl, $('#isl'), s, 0, 0, 1, 1.08); tl.fromTo($('#hk'), { scale: 1.25, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.22, ease: 'back.out(1.8)' }, s.t0); tl.to($('#hk'), { opacity: 0, duration: 0.3 }, Math.min(3.2, s.t1 - 0.4)); } },
  // 2 — what if you reached a lighthouse in the middle of the ocean and nobody was waiting? a boat approaches the empty landing
  pregunta: { bg: FN.day, ink: FN.night, html: () => svg(`${fnSky('day')}${fnIsland('is', 360, 1400, 1.0, false)}${fnSea('sea', 1380)}${fnShip('sh', 900, 1400, 0.7)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.fromTo($('#sh'), { x: 200 }, { x: -60, duration: s.t1 - s.t0, ease: 'power1.out' }, s.t0); tl.fromTo($('#sh-smoke'), { y: 0, opacity: 1 }, { y: -40, opacity: 0.5, duration: 1.2, repeat: 5, ease: 'none' }, s.t0); } },
  // 3 — Scotland, December 1900: the date card over the night sea
  escocia: { bg: FN.night, html: () => svg(`${fnSky('night')}${fnSea('sea', 1380)}${fnCard('cd', '1900', 'DICIEMBRE · ESCOCIA', 980)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1, 0.5); tl.fromTo($('#cd'), { opacity: 0, scale: 1.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }, K('n1900') - 0.3); } },
  // 4 — a lonely rock in the Atlantic called Eilean Mòr: the island from afar, the camera closes in
  roca: { bg: FN.storm, html: () => svg(`${fnSky('storm')}<g id="isl">${fnIsland('is', 540, 1360, 0.6)}</g>${fnSea('sea', 1340)}${fnTag('tg', 'EILEAN MÒR', 1560, FN.white, '#141210', 62)}`),
    anim(tl, s, K, $) { fnStorm(tl, s, $); fnBeam(tl, $('#is-beam'), s.t0, s.t1); tl.fromTo($('#isl'), { scale: 0.85, transformOrigin: '50% 70%' }, { scale: 1.25, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); fnTagIn(tl, $('#tg'), K('roca') + 0.4); } },
  // 5 — three men lived there: the three keepers with their names
  hombres: { bg: FN.storm, html: () => svg(`${fnSky('storm')}<rect x="0" y="1500" width="1080" height="420" fill="${FN.grassD}"/>${fnKeeper('k0', 260, 1500, 1.25)}${fnKeeper('k1', 540, 1500, 1.25)}${fnKeeper('k2', 820, 1500, 1.25)}
      ${['JAMES DUCAT', 'THOMAS MARSHALL', 'DONALD MACARTHUR'].map((n, i) => `<g id="n${i}" opacity="0"><text x="${260 + i * 280}" y="${1570 + (i % 2) * 0}" text-anchor="middle" font-family="${FN_FONT}" font-weight="900" font-size="34" fill="#fff">${n.split(' ')[0]}</text><text x="${260 + i * 280}" y="1610" text-anchor="middle" font-family="${FN_FONT}" font-weight="800" font-size="30" fill="${FN.lamp}">${n.split(' ').slice(1).join(' ')}</text></g>`).join('')}`),
    anim(tl, s, K, $) { ['james', 'thomas', 'donald'].forEach((k, i) => { f2Pop(tl, $('#k' + i), K(k) - 0.4, 0.4); tl.to($('#n' + i), { opacity: 1, duration: 0.2 }, K(k)); }); } },
  // 6 — their only job: the light never goes out; the beam sweeps
  luz: { bg: FN.night, html: () => svg(`${fnSky('night')}<g id="isl">${fnIsland('is', 540, 1520, 1.4)}</g>${fnSea('sea', 1500)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1, 0.5); fnBeam(tl, $('#is-beam'), s.t0, s.t1); tl.fromTo($('#isl'), { y: 80 }, { y: 0, duration: s.t1 - s.t0, ease: 'sine.out' }, s.t0); } },
  // 7 — the night of 15 December a ship passing nearby saw something odd
  noche: { bg: FN.night, html: () => svg(`${fnSky('night')}${fnIsland('is', 300, 1380, 0.7, false)}${fnSea('sea', 1360)}${fnShip('sh', 860, 1380, 0.75, true)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.fromTo($('#sh'), { x: 160 }, { x: -120, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#is-lamp'), { opacity: 1 }, { opacity: 0.6, duration: 0.5, yoyo: true, repeat: 3 }, K('raro') - 1.5); } },
  // 8 — the lighthouse was dark; storms kept everyone away until 26 December
  oscuro: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnRain('r')}<g id="isl">${fnIsland('is', 540, 1300, 1.0, false)}</g>${fnSea('sea', 1280)}${fnBolt('b', 220, 260)}
      <g id="cal"><g transform="translate(540 1540)"><rect x="-150" y="-110" width="300" height="200" rx="16" fill="${FN.paper}"/><rect x="-150" y="-110" width="300" height="56" rx="16" fill="${FN.red}"/><text x="0" y="-70" text-anchor="middle" font-family="${FN_FONT}" font-weight="900" font-size="34" fill="#fff">DICIEMBRE</text>
        <text id="d15" x="0" y="60" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="110" fill="#141210">15</text><text id="d26" x="0" y="60" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="110" fill="${FN.red}" opacity="0">26</text></g></g>`),
    anim(tl, s, K, $) { fnStorm(tl, s, $, K('tormentas')); f2Pop(tl, $('#cal'), K('tormentas') - 0.2); tl.to($('#d15'), { opacity: 0, duration: 0.15 }, K('n26') - 0.2); tl.to($('#d26'), { opacity: 1, duration: 0.15 }, K('n26') - 0.1); } },
  // 9 — when the relief boat docked, nobody came out; no flag, no signals
  relevo: { bg: FN.day, ink: FN.night, html: () => svg(`${fnSky('day')}<g id="isl">${fnIsland('is', 420, 1400, 1.2, false)}</g>${fnSea('sea', 1380)}${fnShip('sh', 930, 1420, 0.55)}
      <g id="pole"><rect x="560" y="740" width="8" height="140" fill="#2a2f35"/><g id="flag" opacity="0"><rect x="568" y="740" width="70" height="44" fill="${FN.red}"/></g></g>${fnTag('t1', 'SIN BANDERA', 1520, FN.red, '#fff', 60)}${fnTag('t2', 'SIN SEÑALES', 1650, FN.white, '#141210', 52)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.fromTo($('#sh'), { x: 80 }, { x: -60, duration: s.t1 - s.t0, ease: 'power2.out' }, s.t0); fnTagIn(tl, $('#t1'), K('bandera') - 0.1); fnTagIn(tl, $('#t2'), K('senales') - 0.2); } },
  // 10 — the relief keeper Joseph Moore climbed the stone stairs alone
  moore: { bg: FN.day, ink: FN.night, html: () => svg(`${fnSky('day')}<g id="isl">${fnIsland('is', 380, 1900, 2.4, false)}</g><g id="mo">${fnKeeper('k', 760, 1640, 0.7)}</g>`),
    anim(tl, s, K, $) { tl.fromTo($('#mo'), { x: 0, y: 0 }, { x: -160, y: -260, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#k-legs'), { scaleY: 1, transformOrigin: '50% 100%' }, { scaleY: 0.88, duration: 0.25, yoyo: true, repeat: Math.round((s.t1 - s.t0) / 0.25), ease: 'sine.inOut' }, s.t0); } },
  // 11 — the door closed; inside, the clock stopped, the beds empty
  dentro: { bg: FN.wall, ink: '#141210', html: () => svg(`${fnRoom('rm')}<g id="door"><rect x="0" y="0" width="1080" height="1920" fill="${FN.woodD}"/><rect x="40" y="40" width="1000" height="1840" fill="${FN.wood}"/><circle cx="900" cy="1000" r="26" fill="${FN.lamp}"/></g>`),
    anim(tl, s, K, $) { tl.set($('#rm-hh'), { rotation: 110, svgOrigin: '300 460' }, s.t0); tl.set($('#rm-hm'), { rotation: 205, svgOrigin: '300 460' }, s.t0);
      tl.to($('#door'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.6, ease: 'power2.in' }, K('puerta') + 0.6); tl.fromTo($('#rm-clock'), { scale: 1, transformOrigin: '300px 640px' }, { scale: 1.2, duration: 0.25, yoyo: true, repeat: 1 }, K('reloj')); tl.fromTo($('#rm-beds'), { y: 0 }, { y: -10, duration: 0.2, yoyo: true, repeat: 1 }, K('camas')); } },
  // 12 — two of the three oilskins were missing
  impermeables: { bg: FN.wall, ink: '#141210', html: () => svg(`<g id="zm">${fnRoom('rm')}</g>${fnTag('tg', '2 DE 3 FALTAN', 1560, FN.red, '#fff', 66)}`),
    anim(tl, s, K, $) { tl.fromTo($('#zm'), { scale: 1.5, transformOrigin: '370px 400px' }, { scale: 1.42, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.set($('#rm-hh'), { rotation: 110, svgOrigin: '300 460' }, s.t0); tl.set($('#rm-hm'), { rotation: 205, svgOrigin: '300 460' }, s.t0); tl.to($('#rm-c0'), { opacity: 0, y: -30, duration: 0.3 }, K('dos') - 0.3); tl.to($('#rm-c1'), { opacity: 0, y: -30, duration: 0.3 }, K('dos')); fnTagIn(tl, $('#tg'), K('dos') + 0.2); } },
  // 13 — but here is the detail nobody could explain: the room goes dark, one coat remains
  detalle: { bg: FN.nightD, html: () => svg(`${fnRoom('rm')}<rect id="dim" x="0" y="0" width="1080" height="1920" fill="#05070c" opacity="0"/>`),
    anim(tl, s, K, $) { tl.set($('#rm-c0'), { opacity: 0 }, s.t0); tl.set($('#rm-c1'), { opacity: 0 }, s.t0); tl.to($('#dim'), { opacity: 0.6, duration: 1.2 }, s.t0 + 0.2); } },
  // 14 — the third oilskin was still hanging: a light falls on it
  tercer: { bg: FN.nightD, html: () => svg(`${fnRoom('rm')}<rect x="0" y="0" width="1080" height="1920" fill="#05070c" opacity="0.65"/><ellipse id="spot" cx="520" cy="920" rx="200" ry="260" fill="${FN.lamp}" opacity="0"/>
      <g id="coat"><path d="M450 790 Q520 760 590 790 L600 1060 L440 1060 Z" fill="${FN.oil}"/><path d="M520 775 Q570 785 590 790 L600 1060 L530 1060 Z" fill="${FN.oilD}"/><rect x="514" y="760" width="12" height="40" fill="#3a2a1a"/></g>`),
    anim(tl, s, K, $) { tl.set($('#rm-c0, #rm-c1'), { opacity: 0 }, s.t0); tl.to($('#spot'), { opacity: 0.25, duration: 0.4 }, K('tercer') - 0.3); tl.fromTo($('#coat'), { scale: 1, transformOrigin: '520px 900px' }, { scale: 1.15, duration: 0.5, ease: 'back.out(2)' }, K('tercer')); } },
  // 15 — why would someone go out without protection, in midwinter, into a stormy sea?
  porque: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnRain('r')}<rect x="0" y="1450" width="1080" height="470" fill="${FN.rockD}"/><g id="kp">${fnKeeper('k', 340, 1460, 1.3, false)}</g>${fnSea('sea', 1560)}${fnBolt('b', 760, 300)}${fnTag('tg', '¿SIN ABRIGO?', 1720, FN.lamp, '#141210', 66)}`),
    anim(tl, s, K, $) { fnStorm(tl, s, $, K('tormenta') - 0.1); tl.fromTo($('#kp'), { x: 0 }, { x: 260, duration: s.t1 - s.t0, ease: 'none' }, s.t0); fnTagIn(tl, $('#tg'), K('saldria')); } },
  // 16 — the inspectors found huge damage on the west landing
  inspectores: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnLanding('ld')}${fnSea('sea', 1500)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.fromTo($('#ld'), { scale: 1.0, transformOrigin: '50% 50%' }, { scale: 1.08, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.to($('#ld-rail'), { opacity: 0, duration: 0.15 }, K('danos')); tl.to($('#ld-bent'), { opacity: 1, duration: 0.15 }, K('danos')); } },
  // 17 — railings bent, stones torn out
  barandillas: { bg: FN.storm, html: () => svg(`${fnSky('storm')}<g id="zoom">${fnLanding('ld')}</g>${fnSea('sea', 1500)}${[...Array(6)].map((_, i) => `<g id="st${i}"><rect x="${300 + i * 70}" y="${1100 - i * 30}" width="${40 + (i % 3) * 14}" height="30" rx="6" fill="${FN.whiteD}"/></g>`).join('')}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.set($('#ld-rail'), { opacity: 0 }, s.t0); tl.set($('#ld-bent'), { opacity: 1 }, s.t0); tl.fromTo($('#zoom'), { scale: 1.15, transformOrigin: '40% 60%' }, { scale: 1.3, duration: s.t1 - s.t0, ease: 'none' }, s.t0);
      for (let i = 0; i < 6; i++) tl.fromTo($('#st' + i), { y: 0, rotation: 0, opacity: 1 }, { y: 500, rotation: 120 * (i % 2 ? 1 : -1), opacity: 0, duration: 1.0, ease: 'power2.in', transformOrigin: '50% 50%' }, K('piedras') + i * 0.1); } },
  // 18 — a rope box gone from a crevice more than 30 metres above the sea
  caja: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnLanding('ld')}${fnSea('sea', 1500)}<g id="meas" opacity="0"><path d="M620 940 L620 1480" stroke="${FN.lamp}" stroke-width="8" stroke-dasharray="20 14"/><path d="M600 960 L620 930 L640 960 M600 1460 L620 1490 L640 1460" stroke="${FN.lamp}" stroke-width="8" fill="none"/>
      <text x="660" y="1230" font-family="${FN_FONT}" font-weight="900" font-size="90" fill="${FN.lamp}">+30 m</text></g><circle id="ring" cx="545" cy="922" r="70" fill="none" stroke="${FN.red}" stroke-width="10" opacity="0"/>`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.set($('#ld-rail'), { opacity: 0 }, s.t0); tl.set($('#ld-bent'), { opacity: 1 }, s.t0); tl.to($('#ring'), { opacity: 1, duration: 0.2 }, K('caja')); tl.to($('#ld-box'), { opacity: 0, duration: 0.3 }, K('desaparecida')); tl.to($('#meas'), { opacity: 1, duration: 0.3 }, K('n30') - 0.4); } },
  // 19 — official conclusion: a giant wave took them while they secured the equipment
  ola: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnLanding('ld')}${fnSea('sea', 1500)}${fnKeeper('k0', 560, 1060, 0.45)}${fnKeeper('k1', 640, 1010, 0.45)}${fnStamp('stp', 'CONCLUSIÓN OFICIAL', 1700, '#2f9e5b', 54)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1); tl.set($('#ld-box'), { opacity: 0 }, s.t0); fnStampIn(tl, $('#stp'), K('conclusion') + 0.1); tl.fromTo($('#ld-wave'), { opacity: 0, x: -500, y: 200 }, { opacity: 1, x: 0, y: 0, duration: 0.7, ease: 'power2.in' }, K('ola') - 0.6);
      tl.to($('#k0, #k1'), { opacity: 0, duration: 0.2 }, K('ola') + 0.1); } },
  // 20 — but the story didn't end there
  historia: { bg: FN.night, html: () => svg(`${fnSky('night')}<g id="isl">${fnIsland('is', 540, 1500, 1.2, false)}</g>${fnSea('sea', 1480)}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1, 0.5); tl.fromTo($('#isl'), { scale: 1, transformOrigin: '50% 80%' }, { scale: 0.85, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); } },
  // 21 — years later, a poem and many tales: a book opens
  poema: { bg: FN.night, html: () => svg(`${fnSky('night')}<g id="bkw"><g id="bk"><g transform="translate(540 1050)"><rect x="-360" y="-260" width="720" height="500" rx="18" fill="#3a1e1e"/><rect x="-340" y="-240" width="330" height="460" fill="${FN.paper}"/><rect x="10" y="-240" width="330" height="460" fill="${FN.paper}"/>
      <text x="-175" y="-160" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="44" fill="#3a1e1e">POEMA</text>${[...Array(8)].map((_, k) => `<rect x="-300" y="${-110 + k * 36}" width="${250 - (k % 3) * 40}" height="10" fill="#8a7e6a"/><rect x="50" y="${-180 + k * 40}" width="${250 - (k % 2) * 50}" height="10" fill="#8a7e6a"/>`).join('')}</g></g></g>${fnTag('tg', 'AÑOS DESPUÉS', 1460, FN.white, '#141210', 56)}`),
    anim(tl, s, K, $) { tl.fromTo($('#bk'), { scaleX: 0.05, transformOrigin: '540px 1050px' }, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, K('poema') - 0.4); tl.fromTo($('#bkw'), { scale: 1, y: 0, transformOrigin: '540px 1050px' }, { scale: 1.18, y: -40, duration: s.t1 - s.t0, ease: 'none' }, s.t0); fnTagIn(tl, $('#tg'), s.t0 + 0.1);
      tl.fromTo($('#bk rect'), { opacity: 1 }, { opacity: 0.75, duration: 0.5, stagger: 0.05, yoyo: true, repeat: 1 }, K('detalles') - 1.2); } },
  // 22 — terrifying details: an unfinished meal, a fallen chair, a diary of fear
  detalles: { bg: FN.night, html: () => svg(`${fnSky('night')}${fnLegend('lg')}${fnTag('tg', 'LEYENDA', 1520, '#8b6cff', '#fff', 64)}`),
    anim(tl, s, K, $) { f2Pop(tl, $('#lg-i0'), K('comida') - 0.1); f2Pop(tl, $('#lg-i1'), K('silla') - 0.1); f2Pop(tl, $('#lg-i2'), K('diario') - 0.1); fnTagIn(tl, $('#tg'), s.t0 + 0.2); } },
  // 23 — the twist: those details never appeared in the real reports
  giro: { bg: FN.night, html: () => svg(`${fnSky('night')}${fnLegend('lg')}${fnStamp('stp', 'NO ESTÁ EN LOS INFORMES', 1560, FN.red, 52)}`),
    anim(tl, s, K, $) { for (let i = 0; i < 3; i++) tl.to($('#lg-x' + i), { opacity: 1, duration: 0.12 }, K('giro') + 0.3 + i * 0.25); fnStampIn(tl, $('#stp'), K('informes')); } },
  // 24 — someone made them up; what is real is this
  invento: { bg: FN.night, html: () => svg(`${fnSky('night')}<g id="lgw">${fnLegend('lg')}</g>${fnStamp('stp', 'INVENTADO', 1300, FN.red, 110)}`),
    anim(tl, s, K, $) { tl.set($('#lg-x0, #lg-x1, #lg-x2'), { opacity: 1 }, s.t0); fnStampIn(tl, $('#stp'), K('invento') - 0.1); tl.to($('#lgw, #stp'), { opacity: 0, duration: 0.5 }, K('real') - 0.3); } },
  // 25 — three men went out into the storm and never came back; their bodies were never found
  real: { bg: FN.storm, html: () => svg(`${fnSky('storm')}${fnRain('r')}<rect x="0" y="1300" width="1080" height="620" fill="${FN.rockD}"/><g id="men">${fnKeeper('k0', 380, 1320, 0.9)}${fnKeeper('k1', 540, 1300, 0.9)}${fnKeeper('k2', 700, 1320, 0.9, false)}</g>${fnSea('sea', 1480)}`),
    anim(tl, s, K, $) { fnStorm(tl, s, $); tl.fromTo($('#men'), { x: 0, opacity: 1 }, { x: 280, opacity: 0, duration: s.t1 - s.t0 - 0.3, ease: 'power2.in' }, s.t0 + 0.3); } },
  // 26 — why did all three go out at once, leaving the lighthouse alone?
  tres: { bg: FN.night, html: () => svg(`${fnSky('night')}<g id="isl">${fnIsland('is', 540, 1500, 1.3, false)}</g>${fnSea('sea', 1480)}${['', '', ''].map((_, i) => `<g id="q${i}" opacity="0"><text x="${300 + i * 240}" y="${760 + (i % 2) * 80}" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="150" fill="${FN.lamp}">?</text></g>`).join('')}`),
    anim(tl, s, K, $) { fnSeaLoop(tl, $('#sea-w'), s.t0, s.t1, 0.5); for (let i = 0; i < 3; i++) f2Pop(tl, $('#q' + i), K('tres') - 0.3 + i * 0.15); } },
  // 27 — and why did one of them go out without his coat? the last oilskin on its hook; the end card
  final: { bg: FN.nightD, html: () => svg(`${fnRoom('rm')}<rect x="0" y="0" width="1080" height="1920" fill="#05070c" opacity="0.6"/><ellipse cx="520" cy="920" rx="200" ry="260" fill="${FN.lamp}" opacity="0.22"/>
      <g id="end" opacity="0"><rect x="0" y="0" width="1080" height="1920" fill="#05070c" opacity="0.8"/><text x="540" y="760" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="84" fill="#f4e6c4">EL FARO DE</text><text x="540" y="880" text-anchor="middle" font-family="${FN_SERIF}" font-weight="900" font-size="84" fill="#f4e6c4">LAS ISLAS FLANNAN</text>
        <rect x="330" y="930" width="420" height="6" fill="${FN.red}"/><text x="540" y="1040" text-anchor="middle" font-family="${FN_FONT}" font-weight="800" font-size="56" fill="${FN.lamp}">¿QUÉ PASÓ CON</text><text x="540" y="1110" text-anchor="middle" font-family="${FN_FONT}" font-weight="800" font-size="56" fill="${FN.lamp}">LOS TRES FAREROS?</text>
        <text x="540" y="1220" text-anchor="middle" font-family="${FN_FONT}" font-weight="700" font-size="34" letter-spacing="4" fill="#c9bfa8">ESCOCIA · DICIEMBRE DE 1900</text></g>`),
    anim(tl, s, K, $) { tl.set($('#rm-c0, #rm-c1'), { opacity: 0 }, s.t0); tl.fromTo($('#rm-c2'), { scale: 1, transformOrigin: '520px 900px' }, { scale: 1.1, duration: 0.4, ease: 'back.out(2)' }, K('abrigo') - 0.2); const last = WORDS[WORDS.length - 1].t1; tl.to($('#end'), { opacity: 1, duration: 0.8 }, last + 0.4); } },
});
