// =====================================================================
//  "Juliane Koepcke" (flat 2D): each scene only assembles the world (world.ts).
// =====================================================================
const juSway = (tl: gsap.core.Timeline, sel: string, s: Scene) => tl.fromTo(sel, { x: -10 }, { x: 10, duration: 1.6, yoyo: true, repeat: Math.ceil((s.t1 - s.t0) / 1.6), ease: 'sine.inOut' }, s.t0);
const juPush = (tl: gsap.core.Timeline, sel: string, s: Scene, a = 1, b = 1.08, origin = '50% 70%') => tl.fromTo(sel, { scale: a, transformOrigin: origin }, { scale: b, duration: s.t1 - s.t0, ease: 'none' }, s.t0);
const juDrift = (tl: gsap.core.Timeline, sel: string, s: Scene, dx = -200, dy = 0) => tl.fromTo(sel, { x: 0, y: 0 }, { x: dx, y: dy, duration: s.t1 - s.t0, ease: 'none' }, s.t0);
const JU_SEAT_EMPTY = (x: number, y: number, s: number) => juSeat('seat', x, y, s, false);
defineVisuals({
  // 1 — hook: a lightning bolt over the jungle canopy; the poster at frame 0
  hook: { bg: JU.storm, html: () => svg(`${juSky('storm')}${juClouds('cl', 7, '#59647f', 3)}<g id="canopy">${[...Array(16)].map((_, i) => `<circle cx="${i * 75 - 20}" cy="${1560 + (i % 3) * 40}" r="${120 + (i % 4) * 20}" fill="${i % 2 ? JU.leafD : JU.leaf}"/>`).join('')}<rect x="0" y="1620" width="1080" height="300" fill="${JU.leafD}"/></g>${juPlane('pl', 540, 700, 0.6)}${juBolt('b', 520, 380, 1.1)}${juHook('hk', '¿CÓMO', 'SOBREVIVIÓ?', 1150)}`),
    anim(tl, s, K, $) { tl.fromTo($('#cl'), { x: 0 }, { x: -160, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#pl'), { x: -260 }, { x: 160, duration: s.t1 - s.t0, ease: 'none' }, s.t0); juFlash(tl, $('#b'), K('rayo') - 0.05);
      tl.fromTo($('#hk'), { scale: 1.25, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.22, ease: 'back.out(1.8)' }, s.t0); tl.to($('#hk'), { opacity: 0, duration: 0.3 }, 3.3); } },
  // 2 — what would you do if you woke up in the jungle strapped to a plane seat, with nobody around?
  pregunta: { bg: '#1d3a28', html: () => svg(`<g id="zw"><g id="jgw">${juJungle('jg', 1560)}</g>${juSeat('st', 540, 1580, 1.0)}</g>`),
    anim(tl, s, K, $) { tl.fromTo($('#zw'), { scale: 1, transformOrigin: '50% 55%' }, { scale: 1.16, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); juSway(tl, $('#jg-front'), s); juPush(tl, $('#jgw'), s, 1, 1.05); tl.fromTo($('#st'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, K('asiento') - 0.5); } },
  // 3 — this is not a film: a real-story card
  pelicula: { bg: JU.night, html: () => svg(`${juSky('night')}${juCard('cd', 'REAL', 'HISTORIA VERDADERA', 1000, '#fff4dc', 220)}`),
    anim(tl, s, K, $) { tl.fromTo($('#cd'), { opacity: 0, scale: 1.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }, K('pelicula') - 0.4); } },
  // 4 — Peru, 24 December 1971: the map and the date
  peru: { bg: '#16324a', html: () => svg(`<g id="zw"><rect x="0" y="0" width="1080" height="1920" fill="#16324a"/>${juMap('mp')}${juCard('cd', '1971', '24 DE DICIEMBRE', 1540, '#fff4dc', 130)}</g>`),
    anim(tl, s, K, $) { tl.fromTo($('#zw'), { scale: 1, transformOrigin: '50% 55%' }, { scale: 1.16, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); f2Pop(tl, $('#mp'), s.t0 + 0.05, 0.5); tl.set($('#mp-route'), { opacity: 0 }, s.t0); tl.fromTo($('#cd'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, K('n24') - 0.2); } },
  // 5 — Juliane was 17: her figure, a name tag
  juliane: { bg: JU.sky, ink: JU.night, html: () => svg(`${juSky('day')}${juClouds('cl', 5, JU.cloud, 9)}${juGirl('g', 540, 1500, 1.9, false)}${juTag('tg', '17 AÑOS', 1600, JU.lamp, '#141210', 70)}`),
    anim(tl, s, K, $) { f2Pop(tl, $('#g'), s.t0 + 0.05, 0.4); juTagIn(tl, $('#tg'), K('n17')); } },
  // 6 — with her mother María, from Lima to Pucallpa, to spend Christmas with her father: the route
  viaje: { bg: '#16324a', html: () => svg(`<rect x="0" y="0" width="1080" height="1920" fill="#16324a"/>${juMap('mp')}${juTag('t1', 'CON SU MADRE, MARÍA', 1560, '#fff4dc', '#141210', 50)}${juTag('t2', 'NAVIDAD CON SU PADRE', 1680, JU.red, '#fff', 50)}`),
    anim(tl, s, K, $) { juTagIn(tl, $('#t1'), K('madre')); tl.fromTo($('#mp-route'), { strokeDashoffset: 700, strokeDasharray: '700 700' }, { strokeDashoffset: 0, duration: K('pucallpa') - K('lima') + 0.4, ease: 'power1.inOut' }, K('lima')); juTagIn(tl, $('#t2'), K('navidad')); } },
  // 7 — 92 people on board: the airliner among the clouds, a counter
  bordo: { bg: JU.sky, ink: JU.night, html: () => svg(`${juSky('day')}${juClouds('cl', 8, JU.cloud, 5)}${juPlane('pl', 540, 1000, 0.82)}${juCounter('ct', 1450, JU.lamp, 100)}`),
    anim(tl, s, K, $) { juDrift(tl, $('#cl'), s, -220); tl.fromTo($('#pl'), { y: 10 }, { y: -10, duration: 0.8, yoyo: true, repeat: 3, ease: 'sine.inOut' }, s.t0); tl.set($('#ct'), { opacity: 1 }, K('n92') - 0.6); juCount(tl, $('#ct-v'), K('n92') - 0.6, K('n92'), 0, 92, (n) => `${n} PERSONAS`); } },
  // 8 — in mid-flight the plane flew into a storm
  tormenta: { bg: JU.storm, html: () => svg(`${juSky('storm')}${juClouds('cl', 9, '#59647f', 11)}${juPlane('pl', 540, 1000, 0.82)}<rect id="dark" x="0" y="0" width="1080" height="1920" fill="#0a0e1a" opacity="0"/>`),
    anim(tl, s, K, $) { juDrift(tl, $('#cl'), s, -300); tl.fromTo($('#pl'), { y: 0, rotation: 0, transformOrigin: '50% 50%' }, { y: 30, rotation: 4, duration: 0.25, yoyo: true, repeat: Math.round((s.t1 - s.t0) / 0.25), ease: 'sine.inOut' }, s.t0); tl.to($('#dark'), { opacity: 0.35, duration: 0.8 }, K('tormenta') - 0.6); } },
  // 9 — a lightning bolt hit it and it broke apart in the air
  rayo: { bg: JU.storm, html: () => svg(`${juSky('storm')}${juClouds('cl', 9, '#59647f', 11)}${juPlane('pl', 540, 1000, 0.82)}${juBolt('b', 560, 520, 1.2)}<rect id="fl" x="0" y="0" width="1080" height="1920" fill="#fff" opacity="0"/>`),
    anim(tl, s, K, $) { juDrift(tl, $('#cl'), s, -160); juFlash(tl, $('#b'), K('rayo') - 0.05); juFlash(tl, $('#fl'), K('rayo')); tl.to($('#pl-back'), { x: -160, y: 200, rotation: -25, transformOrigin: '50% 50%', duration: 1.2, ease: 'power2.in' }, K('partio') - 0.1); tl.to($('#pl-front'), { x: 160, y: 120, rotation: 18, transformOrigin: '50% 50%', duration: 1.2, ease: 'power2.in' }, K('partio') - 0.1); } },
  // 10 — she fell about 3,000 metres, still strapped to her row of seats: the clouds rush up, a counter falls
  cayo: { bg: JU.sky, ink: JU.night, html: () => svg(`${juSky('day')}${juClouds('cl', 12, JU.cloud, 21)}${juSeat('st', 540, 1100, 1.1)}${juCounter('ct', 1560, '#fff', 120)}`),
    anim(tl, s, K, $) { tl.fromTo($('#cl'), { y: 300 }, { y: -900, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#st'), { rotation: -14, transformOrigin: '50% 50%' }, { rotation: 14, duration: 0.7, yoyo: true, repeat: Math.round((s.t1 - s.t0) / 0.7), ease: 'sine.inOut' }, s.t0);
      tl.set($('#ct'), { opacity: 1 }, K('cayo')); juCount(tl, $('#ct-v'), K('cayo'), s.t1 - 0.6, 3000, 0, (n) => `${n.toLocaleString('es-ES')} m`); } },
  // 11 — when she woke up she was on the floor of the Amazon rainforest
  desperto: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1560)}${juSeat('st', 540, 1580, 1.0)}<rect id="eyes" x="0" y="0" width="1080" height="1920" fill="#000"/>`),
    anim(tl, s, K, $) { juSway(tl, $('#jg-front'), s); tl.fromTo($('#eyes'), { opacity: 1 }, { opacity: 0, duration: 0.6, ease: 'power2.out' }, K('desperto') - 0.2); tl.fromTo($('#jg-rays'), { opacity: 0.2 }, { opacity: 0.6, duration: 1.5 }, K('selva') - 0.5); } },
  // 12 — a broken collarbone, a wound on her arm; she had lost her glasses and a shoe
  heridas: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1560)}${juGirl('g', 540, 1580, 1.5)}${juTag('t1', 'CLAVÍCULA ROTA', 820, JU.red, '#fff', 56, 540)}${juTag('t2', 'HERIDA EN EL BRAZO', 960, '#fff4dc', '#141210', 50, 540)}${juTag('t3', 'SIN GAFAS · UN ZAPATO', 1100, JU.lamp, '#141210', 50, 540)}`),
    anim(tl, s, K, $) { juSway(tl, $('#jg-front'), s); juTagIn(tl, $('#t1'), K('clavicula')); juTagIn(tl, $('#t2'), K('herida')); tl.fromTo($('#g-band'), { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.4, duration: 0.25, yoyo: true, repeat: 1 }, K('herida')); juTagIn(tl, $('#t3'), K('gafas')); } },
  // 13 — she called her mother; nobody answered: echo rings fade into the trees
  madre: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1560)}${juGirl('g', 540, 1580, 1.3)}${[0, 1, 2].map((i) => `<circle id="r${i}" cx="540" cy="1090" r="80" fill="none" stroke="#fff" stroke-width="8" opacity="0"/>`).join('')}`),
    anim(tl, s, K, $) { tl.fromTo($('#g-aR'), { rotation: 0, svgOrigin: '54 -296' }, { rotation: -150, duration: 0.4 }, s.t0 + 0.1); for (let i = 0; i < 3; i++) tl.fromTo($('#r' + i), { opacity: 0.8, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 0, scale: 3, duration: 1.2, ease: 'power1.out' }, s.t0 + 0.2 + i * 0.4);
      tl.to($('#g-aR'), { rotation: 0, duration: 0.5 }, K('nadie')); } },
  // 14 — but the hardest part hadn't begun yet: the jungle darkens
  dificil: { bg: '#0f2418', html: () => svg(`<g id="jgw">${juJungle('jg', 1560)}</g><rect id="dark" x="0" y="0" width="1080" height="1920" fill="#000" opacity="0"/>${juGirl('g', 540, 1580, 0.8)}`),
    anim(tl, s, K, $) { juPush(tl, $('#jgw'), s, 1.0, 1.2, '50% 50%'); tl.to($('#dark'), { opacity: 0.55, duration: 1.5 }, s.t0 + 0.2); } },
  // 15 — she had lived with her parents at a research station in the jungle: the hut among the trees
  estacion: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1500)}${juHut('ht', 540, 1500, 1.1)}${juTag('tg', 'ESTACIÓN DE INVESTIGACIÓN', 1640, '#fff4dc', '#141210', 46)}`),
    anim(tl, s, K, $) { tl.set($('#ht-boat, #ht-can'), { opacity: 0 }, s.t0); juSway(tl, $('#jg-front'), s); juTagIn(tl, $('#tg'), K('estacion')); } },
  // 16 — and she remembered what her father had taught her: a lightbulb of memory over the girl
  consejo: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1560)}${juGirl('g', 540, 1580, 1.4)}<g id="idea" opacity="0"><circle cx="540" cy="900" r="90" fill="${JU.lamp}"/><rect x="510" y="980" width="60" height="40" rx="8" fill="#ccc"/>${[...Array(8)].map((_, i) => `<rect x="534" y="760" width="12" height="40" rx="6" fill="${JU.lamp}" transform="rotate(${i * 45} 540 900)"/>`).join('')}</g>`),
    anim(tl, s, K, $) { juSway(tl, $('#jg-front'), s); f2Pop(tl, $('#idea'), K('recordo') - 0.1, 0.5); tl.to($('#idea'), { opacity: 1, duration: 0.01 }, K('recordo') - 0.1); } },
  // 17 — if you get lost, find water and follow the current
  agua: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1380, 300)}${f2Arrow('ar', 200, 1500, 900, 1500, JU.lamp, 22)}`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); tl.fromTo($('#sm'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, K('agua') - 0.4); tl.fromTo($('#ar'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.5 }, K('corriente') - 0.5); } },
  // 18 — streams lead to rivers, and people live by rivers: a little diagram
  rios: { bg: '#16324a', html: () => svg(`<rect x="0" y="0" width="1080" height="1920" fill="#16324a"/><path id="p1" d="M200 700 Q300 900 460 1000" stroke="${JU.water}" stroke-width="18" fill="none" stroke-linecap="round"/><path id="p2" d="M460 1000 Q640 1120 760 1300 Q820 1400 900 1560" stroke="${JU.water}" stroke-width="56" fill="none" stroke-linecap="round"/>
      <text x="170" y="660" font-family="${JU_FONT}" font-weight="900" font-size="46" fill="#fff">ARROYO</text><text x="640" y="1080" font-family="${JU_FONT}" font-weight="900" font-size="46" fill="#fff">RÍO</text>
      <g id="town">${[0, 1, 2].map((i) => `<g><rect x="${700 + i * 90}" y="${1380 - i * 20}" width="70" height="60" fill="#c9a050"/><path d="M${690 + i * 90} ${1380 - i * 20} L${735 + i * 90} ${1340 - i * 20} L${780 + i * 90} ${1380 - i * 20} Z" fill="#8a5a3a"/></g>`).join('')}<text x="560" y="1520" font-family="${JU_FONT}" font-weight="900" font-size="50" fill="${JU.lamp}">GENTE</text></g>`),
    anim(tl, s, K, $) { tl.fromTo($('#p1'), { strokeDasharray: '400 400', strokeDashoffset: 400 }, { strokeDashoffset: 0, duration: 0.6 }, K('arroyos') - 0.3); tl.fromTo($('#p2'), { strokeDasharray: '800 800', strokeDashoffset: 800 }, { strokeDashoffset: 0, duration: 0.8 }, K('rios') - 0.4); f2Pop(tl, $('#town'), K('gente') - 0.3); } },
  // 19 — so she started walking
  caminar: { bg: '#1d3a28', html: () => svg(`<g id="jgw">${juJungle('jg', 1380)}</g>${juStream('sm', 1380, 300)}<g id="gw">${juGirl('g', 260, 1560, 1.1)}</g>`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); juWalk(tl, 'g', $, s.t0, s.t1); tl.fromTo($('#gw'), { x: 0 }, { x: 420, duration: s.t1 - s.t0, ease: 'none' }, s.t0); juDrift(tl, $('#jgw'), s, -80); } },
  // 20 — for days she moved through the water, among insects, rain and heat; a day counter
  dias: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1380, 300)}<g id="gw">${juGirl('g', 380, 1580, 1.0)}</g><g id="rain" opacity="0">${[...Array(60)].map((_, i) => `<line x1="${(juH(i) * 1080).toFixed(0)}" y1="${(juH(i + 60) * 1900).toFixed(0)}" x2="${(juH(i) * 1080 - 20).toFixed(0)}" y2="${(juH(i + 60) * 1900 + 70).toFixed(0)}" stroke="#cfe" stroke-width="3"/>`).join('')}</g>
      <g id="bugs" opacity="0">${[...Array(10)].map((_, i) => `<circle cx="${400 + juH(i) * 300}" cy="${1000 + juH(i + 9) * 200}" r="6" fill="#111"/>`).join('')}</g>${juCounter('ct', 760, '#fff', 110)}`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); juWalk(tl, 'g', $, s.t0, s.t1, 0.4); tl.fromTo($('#gw'), { x: -100 }, { x: 300, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.to($('#bugs'), { opacity: 1, duration: 0.2 }, K('insectos')); tl.fromTo($('#bugs'), { x: -20 }, { x: 20, duration: 0.15, yoyo: true, repeat: 20 }, K('insectos'));
      tl.to($('#rain'), { opacity: 0.6, duration: 0.3 }, K('lluvia') - 0.2); tl.fromTo($('#rain'), { y: -60 }, { y: 0, duration: 0.3, repeat: Math.round((s.t1 - K('lluvia')) / 0.3), ease: 'none' }, K('lluvia') - 0.2); tl.set($('#ct'), { opacity: 1 }, s.t0 + 0.1); juCount(tl, $('#ct-v'), s.t0 + 0.1, s.t1 - 0.7, 1, 9, (n) => `DÍA ${n}`); } },
  // 21 — she heard search planes passing over the trees, but nobody could see her
  aviones: { bg: '#1d3a28', html: () => svg(`<rect x="0" y="0" width="1080" height="1920" fill="${JU.sky}"/>${juSmallPlane('sp', 540, 380, 1.1)}<g id="can">${[...Array(16)].map((_, i) => `<circle cx="${i * 75 - 20}" cy="${700 + (i % 3) * 40}" r="${140 + (i % 4) * 20}" fill="${i % 2 ? JU.leafD : JU.leaf}"/>`).join('')}<rect x="0" y="760" width="1080" height="1200" fill="${JU.leafD}"/></g>
      ${juGirl('g', 540, 1580, 0.9)}<rect x="0" y="760" width="1080" height="1160" fill="#0f2418" opacity="0.4"/>`),
    anim(tl, s, K, $) { tl.fromTo($('#sp'), { x: -800 }, { x: 800, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#g-aR'), { rotation: 0, svgOrigin: '54 -296' }, { rotation: -160, duration: 0.4, yoyo: true, repeat: 3 }, K('aviones')); } },
  // 22 — the wound worsened; no food; less strength every day: an energy bar drains
  fuerzas: { bg: '#1d3a28', html: () => svg(`<g id="zw">${juJungle('jg', 1500)}<g id="gw">${juGirl('g', 540, 1520, 1.2)}</g><g><rect x="240" y="1620" width="600" height="60" rx="30" fill="#0b0b0f"/><rect id="bar" x="250" y="1630" width="580" height="40" rx="20" fill="${JU.lamp}"/><text x="540" y="1600" text-anchor="middle" font-family="${JU_FONT}" font-weight="900" font-size="40" fill="#fff">FUERZAS</text></g></g>`),
    anim(tl, s, K, $) { tl.fromTo($('#zw'), { scale: 1, transformOrigin: '50% 55%' }, { scale: 1.16, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); tl.fromTo($('#bar'), { scaleX: 1, transformOrigin: '0% 50%', fill: JU.lamp }, { scaleX: 0.15, fill: JU.red, duration: s.t1 - s.t0 - 0.4, ease: 'power1.in' }, s.t0); tl.to($('#gw'), { y: 30, rotation: 4, transformOrigin: '50% 100%', duration: s.t1 - s.t0, ease: 'none' }, s.t0); } },
  // 23 — on the tenth day she found a small hut and a boat
  decimo: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1440, 260)}${juHut('ht', 380, 1440, 1.0)}${juTag('tg', 'DÍA 10', 760, JU.lamp, '#141210', 90)}<g id="gw">${juGirl('g', 900, 1560, 0.9)}</g>`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); juTagIn(tl, $('#tg'), K('decimo') - 0.1); tl.fromTo($('#ht'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, K('cabana') - 0.5); tl.fromTo($('#ht-boat'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, K('lancha') - 0.4); } },
  // 24 — she used petrol to clean her wound and waited
  gasolina: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1440, 260)}${juHut('ht', 380, 1440, 1.0)}${juGirl('g', 620, 1450, 0.9)}${juTag('tg', 'ESPERÓ', 760, '#fff4dc', '#141210', 80)}`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); tl.fromTo($('#ht-can'), { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.4, duration: 0.25, yoyo: true, repeat: 1 }, K('gasolina')); juTagIn(tl, $('#tg'), K('espero') - 0.2); } },
  // 25 — the next day some local workers arrived; they found her and took her to get help
  trabajadores: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1440, 260)}${juHut('ht', 380, 1440, 1.0)}${juGirl('g', 620, 1450, 0.9)}<g id="ws">${juWorker('w0', 820, 1460, 0.9)}${juWorker('w1', 940, 1470, 0.85, '#7a4a3a')}</g>${juTag('tg', 'DÍA 11', 760, JU.lamp, '#141210', 90)}`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); juTagIn(tl, $('#tg'), s.t0 + 0.1); tl.fromTo($('#ws'), { x: 400 }, { x: 0, duration: 1.2, ease: 'power2.out' }, K('trabajadores') - 0.6); tl.fromTo($('#g'), { y: 0 }, { y: -20, duration: 0.2, yoyo: true, repeat: 1 }, K('encontraron')); } },
  // 26 — she was the only survivor of that flight; her mother did not come back: night sky, one light
  unica: { bg: JU.night, html: () => svg(`<g id="zw">${juSky('night')}<circle id="star" cx="540" cy="760" r="16" fill="${JU.lamp}"/><circle id="halo" cx="540" cy="760" r="80" fill="${JU.lamp}" opacity="0.2"/>${juCard('cd', '1', 'DE 92', 1260, '#fff4dc', 260)}</g>`),
    anim(tl, s, K, $) { tl.fromTo($('#zw'), { scale: 1, transformOrigin: '50% 55%' }, { scale: 1.16, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); tl.fromTo($('#halo'), { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.4, duration: 1.2, yoyo: true, repeat: 3 }, s.t0); tl.fromTo($('#cd'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, K('unica') - 0.3); } },
  // 27 — years later she became a biologist and returned to the same jungle to protect it
  biologa: { bg: '#1d3a28', html: () => svg(`<g id="zw">${juJungle('jg', 1500)}${juGirl('g', 540, 1520, 1.3, false)}<g id="bf">${[...Array(6)].map((_, i) => `<g><path d="M${300 + i * 90} ${900 + (i % 3) * 120} l -24 -20 l 0 40 Z M${300 + i * 90} ${900 + (i % 3) * 120} l 24 -20 l 0 40 Z" fill="${['#ffc83d', '#4c7dff', '#ff7eb6'][i % 3]}"/></g>`).join('')}</g>${juTag('tg', 'BIÓLOGA', 1640, JU.lamp, '#141210', 80)}</g>`),
    anim(tl, s, K, $) { tl.fromTo($('#zw'), { scale: 1, transformOrigin: '50% 55%' }, { scale: 1.16, duration: s.t1 - s.t0, ease: 'sine.inOut' }, s.t0); juSway(tl, $('#jg-front'), s); tl.fromTo($('#bf'), { y: 20 }, { y: -40, duration: 1.2, yoyo: true, repeat: 4, ease: 'sine.inOut' }, s.t0); tl.fromTo($('#jg-rays'), { opacity: 0.3 }, { opacity: 0.9, duration: 1.5 }, s.t0); juTagIn(tl, $('#tg'), K('biologa')); } },
  // 28 — a 3-kilometre fall
  caida: { bg: JU.sky, ink: JU.night, html: () => svg(`${juSky('day')}${juClouds('cl', 8, JU.cloud, 31)}${juCard('cd', '3 KM', 'DE CAÍDA', 1060, JU.night, 220)}`),
    anim(tl, s, K, $) { tl.fromTo($('#cl'), { y: 200 }, { y: -400, duration: s.t1 - s.t0, ease: 'none' }, s.t0); tl.fromTo($('#cd'), { opacity: 0, scale: 1.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.35 }, K('tres') - 0.3); } },
  // 29 — eleven days alone, and her father's advice that saved her life
  vida: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1380, 300)}${juCard('cd', '11 DÍAS', 'SOLA EN LA SELVA', 980, '#fff4dc', 180)}${juTag('tg', 'EL CONSEJO DE SU PADRE', 1600, JU.lamp, '#141210', 52)}`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); tl.fromTo($('#cd'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4 }, K('once') - 0.3); juTagIn(tl, $('#tg'), K('consejo')); } },
  // 30 — would you know what to do if you got lost in the jungle? the stream, the girl walking on; the end card
  final: { bg: '#1d3a28', html: () => svg(`${juJungle('jg', 1380)}${juStream('sm', 1380, 300)}<g id="gw">${juGirl('g', 200, 1560, 1.0)}</g>
      <g id="end" opacity="0"><rect x="0" y="0" width="1080" height="1920" fill="#06120c" opacity="0.8"/><text x="540" y="780" text-anchor="middle" font-family="${JU_SERIF}" font-weight="900" font-size="110" fill="#fff4dc">JULIANE</text><text x="540" y="900" text-anchor="middle" font-family="${JU_SERIF}" font-weight="900" font-size="110" fill="#fff4dc">KOEPCKE</text>
        <rect x="330" y="950" width="420" height="6" fill="${JU.red}"/><text x="540" y="1060" text-anchor="middle" font-family="${JU_FONT}" font-weight="800" font-size="56" fill="${JU.lamp}">¿TÚ SABRÍAS</text><text x="540" y="1130" text-anchor="middle" font-family="${JU_FONT}" font-weight="800" font-size="56" fill="${JU.lamp}">QUÉ HACER?</text>
        <text x="540" y="1240" text-anchor="middle" font-family="${JU_FONT}" font-weight="700" font-size="34" letter-spacing="4" fill="#c9d4c8">PERÚ · 1971 · 11 DÍAS EN LA SELVA</text></g>`),
    anim(tl, s, K, $) { juFlow(tl, $('#sm-w'), s.t0, s.t1); juWalk(tl, 'g', $, s.t0, s.t1, 0.4); tl.fromTo($('#gw'), { x: 0 }, { x: 600, duration: s.t1 - s.t0, ease: 'none' }, s.t0); const last = WORDS[WORDS.length - 1].t1; tl.to($('#end'), { opacity: 1, duration: 0.8 }, last + 0.4); } },
});
