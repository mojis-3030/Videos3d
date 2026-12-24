# kit + people + sets + scenes -> visuals3d.ts; captions -> world3d.ts
import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
w=json.load(open('words.json'))['words']
K='suyo. rápido. virus. llena. freno lejos. pista pieza mira. 2017, harto. espera. teléfono. medirlo. 1.466 2.300. cosa. pantalla. procesador. 2.526. 70% batería. raro. menos, lento publica. igual. patrón: escalones. límite. admite: frenaba gastada. más? no. golpe. evitar sentido. avisar. nuevo perdón 29. Francia 25 euros. 500 culpa. ajustes viejo. él.'.split()
keys=[i for i,x in enumerate(w) if x['w'] in K]
b=open('../foco/kit.src.txt').read(); i=b.index('// ---- text on top'); j=b.index('// ---- sets (all in one world')
cap=b[i:j].replace('@@KEYS@@',','.join(map(str,keys))).replace('@@FONT@@',open('../foco/font.txt').read())
cap=cap.replace('rgba(6,6,28,.72),rgba(6,6,28,.5) 55%','rgba(6,8,28,.5),rgba(6,8,28,.36) 55%'); open('world3d.ts','w').write('// @ts-nocheck\n'+cap)
v=open('visuals.src.txt').read(); a='/*KIT*/'; assert a in v
open('visuals3d.ts','w').write(v.replace(a,open('kit.src.txt').read()+open('people.src.txt').read()+open('sets.src.txt').read()))
