// "Presentador" (flat 2D): each scene only assembles the world (world.ts).
defineVisuals({
  hook: {
    html: () => prScene(prSign('¿209 AÑOS?', 'CASO REAL')),
    anim(tl, s, K, $) {
      prLive(tl, s, $);
      prSignAnim(tl, $, s.t0);                         // visible at frame 0, slams to size
      prBrows(tl, $, K('sabias') + 0.05, 0.7);
      prRaise(tl, $, K('n209') - 0.15, 0.85); prBrows(tl, $, K('n209'), 0.6);
      tl.fromTo($('#prNote'), { scale: 1 }, { scale: 1.6, svgOrigin: '690 975', duration: 0.2, yoyo: true, repeat: 1 }, K('n209'));
    },
  },
  puerta: {
    html: () => prScene(prGate()),
    anim(tl, s, K, $) {
      prLive(tl, s, $);
      tl.fromTo($('#prHost'), { scale: 1 }, { scale: 1.06, svgOrigin: '540 1440', duration: s.t1 - s.t0, ease: 'none' }, s.t0);   // slow push-in
      tl.set($('#prGate'), { scale: 0 }, s.t0); f2Pop(tl, $('#prGate'), K('puerta') - 0.1, 0.4); prFlash(tl, $, K('puerta'));
      prBrows(tl, $, K('puerta'), 0.5);
    },
  },
  sigueme: {
    html: () => prScene(prFollow()),
    anim(tl, s, K, $) {
      prLive(tl, s, $);
      prPoint(tl, $, K('sig'), 1.1);
      tl.set($('#prFollow'), { scale: 0 }, s.t0); f2Pop(tl, $('#prFollow'), K('sig') + 0.15, 0.45);
      tl.to($('#prFollow'), { scale: 1.08, svgOrigin: '540 1550', duration: 0.35, yoyo: true, repeat: 5, ease: 'sine.inOut' }, K('casos'));
      prSmileAt(tl, $, Math.max(...WORDS.filter((w) => w.t0 < s.t1).map((w) => w.t1)) + 0.02);
    },
  },
});
