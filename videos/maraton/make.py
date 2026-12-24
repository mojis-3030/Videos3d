# joins the style kit, the race drawings and the sets into world3d.ts
import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
w=json.load(open('words.json'))['words']
K='primero. carro. raro suelo. 1904. 40 calor polvo agua. 32. Félix, cubano. Cuba viaje. dados. aventones, calle cortó corredor. perros noveno. hambre. podridas siesta, olímpica. Fred. calambres, saludando dañó. estadio. gritaba. medalla, broma. medalla? Thomas, agua. estricnina: ratas. existían. levantaron pies aire. oro. cuarto. duerme. castigaron, perdonaron. Boston, piernas. pasó? carro?'.split()
keys=[i for i,x in enumerate(w) if x['w'] in K]
b=open('../foco/kit.src.txt').read(); k=b.split('// ---- sets (all in one world')[0]; k=k[:k.index('// ---- Foco:')]+k[k.index('// ---- text on top'):]
box=[l for l in b.split('\n') if l.startswith('const vcBox') or l.startswith('const vcGradM')]; S=open('../foco/sets.src.txt').read().split('\n'); g=lambda n:next(l for l in S if l.startswith('const '+n+' '))
c0=next(n for n,l in enumerate(S) if l.startswith('// camera that travels'))
d=open('../maraton-ganchos/drawings.src.txt').read()
def r(a,b2,n=1):
    global d; assert d.count(a)==n,(a,d.count(a)); d=d.replace(a,b2)
# runner: long sleeves, trousers, beret, green face
r("wreath = 0 } = p;","wreath = 0, sleeve = 0, pants = '', pantsC = '#4a4a66', cutL = 0, cutR = 0, beret = '', sick = 0, bag = 0, cap = '' } = p; if (sick) { skin = '#b4cc84'; skin2 = '#86a45c'; }")
r("const mrRunner = (c: VcC, p: any) => { const {","const mrRunner = (c: VcC, p: any) => { let {")
r("const br = amp ?","const pk = (s: number) => (pants === 'cut' || (s < 0 ? cutL : cutR) ? 1 : pants ? 2 : 0), br = amp ?")
r("'rgba(255,255,255,.16)');\n    c.save(); c.translate(fx, fy);","'rgba(255,255,255,.16)'); if (pk(s) === 2) vcLimb(c, [[hx, 840 + br], [kx + s * 10, ky], [fx, fy - 34]], 96, pantsC, 'rgba(255,255,255,.12)'); else if (pk(s) === 1) { c.lineCap = 'butt'; c.beginPath(); c.moveTo(hx, 850 + br); c.lineTo(kx, ky + 26); c.lineWidth = 98; c.strokeStyle = pantsC; c.stroke(); c.lineCap = 'round'; }\n    c.save(); c.translate(fx, fy);")
r("[x, y]], 64, s < 0 ? skin : skin2, 'rgba(255,255,255,.18)')","[x, y]], sleeve ? 74 : 64, sleeve ? (s < 0 ? vest : vest2) : s < 0 ? skin : skin2, 'rgba(255,255,255,.18)')")
r("c.fillStyle = vcG(c, 240, 0, 560, 0, shorts,","if (pants) shorts = pantsC; c.fillStyle = vcG(c, 240, 0, 560, 0, shorts,")
r("shorts === '#fff' ? '#c4cce6' : 'rgba(120,20,30,1)'","shorts === '#fff' ? '#c4cce6' : pants ? '#33334c' : shorts === '#e0382e' ? 'rgba(120,20,30,1)' : shorts")
r("  arm(-1, hl); arm(1, hr);\n","  if (bag) { c.lineWidth = 22; c.strokeStyle = '#8a5426'; c.beginPath(); c.moveTo(300, 520); c.lineTo(540, 800); c.stroke(); c.beginPath(); c.roundRect(470, 740, 190, 150, 20); c.fillStyle = vcG(c, 0, 740, 0, 890, '#b8743a', '#8a5026'); c.fill(); c.fillStyle = '#fff6df'; c.save(); c.translate(530, 744); c.rotate(-0.2); c.fillRect(-30, -50, 90, 60); c.restore(); c.beginPath(); c.roundRect(470, 740, 190, 70, 20); c.fillStyle = '#c98a4a'; c.fill(); }\n  arm(-1, hl); arm(1, hr);\n")
r("  if (dizzy) { c.lineCap","  if (beret) { c.fillStyle = beret; c.beginPath(); c.ellipse(420, 150, 208, 84, -0.12, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(400, 212, 168, 22, -0.05, 0, 7); c.fill(); c.fillStyle = beret; c.fillRect(424, 44, 16, 36); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(340, 126, 66, 18, -0.4, 0, 7); c.fill(); }\n  if (dizzy) { c.lineCap")
# world: groups
r("const MR_CARDS = ['fred', 'medal', 'car', 'r1', 'r2', 'r3', 'm1', 'm2', 'dust', 'dust2'];\n","const MR_CARDS = ['fred'];\n")
i=d.index("const mrOn = "); d=d[:i]
r("add(sky);","add(sky); const la = VC.land = new THREE.Group(), tr0 = VC.track = new THREE.Group(), ar = VC.arch = new THREE.Group(); scene.add(la, tr0, ar);")
r("const flat = (ww: number, d: number, m: any, x: number, y: number, z: number) =>","const flat = (ww: number, d: number, m: any, x: number, y: number, z: number, gp: any = tr0) =>"); r("return add(o, x, y, z); };","return add(o, x, y, z, gp); };")
r("vcM({ color: '#8fc25a' }), 0, -0.02, 0)","vcM({ color: '#8fc25a' }), 0, -0.02, 0, la)"); r("add(m, x, -r * 0.12, z); });","add(m, x, -r * 0.12, z, la); });")
r("add(tr);","tr0.add(tr);"); r("add(fe);","tr0.add(fe);"); r("VC.crowd = people.map(","VC.people = people; VC.cheer = 1; VC.crowd = people.map(")
r("0.55 + r * 1.15, 18);","0.55 + r * 1.15, 18, tr0);"); r("9.5, -4 + i * 5.4);","9.5, -4 + i * 5.4, tr0);"); r("11.8, -4 + i * 5.4);","11.8, -4 + i * 5.4, tr0);")
r("s * 3.3, 2, 0);","s * 3.3, 2, 0, ar);"); r("0.5 + i * 0.95, 0);","0.5 + i * 0.95, 0, ar);"); r("0, 3.98, 0);","0, 3.98, 0, ar); VC.archT = [];")
r("for (const s of [1, -1]) { const m = add(vcPlane(1200, 200, 4.5, 0.75,","for (const tx of ['META', 'BOSTON']) for (const s of [1, -1]) { const m = add(vcPlane(1200, 200, 4.5, 0.75,"); r("c.fillText('META · 1904', 600, 158); }), 0, 3.98, s * 0.47);","c.fillText(tx, 600, 158); }), 0, 3.98, s * 0.47, ar); VC.archT.push(m);")
r("VC.shd = MR_CARDS.map((n)","vcInit2(scene, add, flat, rep, tree); VC.shd = MR_ALL.map((n)"); r("n === 'car' ? 2.3 :","n === 'car' || n === 'wagon' ? 2.3 : n[0] === 'd' && n.length === 2 ? 0.6 :")
open('world3d.ts','w').write((k+'\n'.join(box)+'\n'+'\n'.join(S[2:23])+'\n'+'\n'.join(map(g,['vcInst','vcPlane','vcVeil','vcSignD','vcCalD','vcBubD','vcGaugeD','vcClockD','vcBulbDraw']))+'\n'+d+open('sets2.src.txt').read()+'\n'.join(S[c0:])).replace('@@KEYS@@',','.join(map(str,keys))).replace('@@FONT@@',open('../foco/font.txt').read()))
