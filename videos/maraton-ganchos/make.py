import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
w=json.load(open('words.json'))['words']; keys=[i for i,x in enumerate(w) if x['w'][-1]=='.']
b=open('../foco/kit.src.txt').read(); k=b.split('// ---- sets (all in one world')[0]; k=k[:k.index('// ---- Foco:')]+k[k.index('// ---- text on top'):]
box=[l for l in b.split('\n') if l.startswith('const vcBox')][0]; S=open('../foco/sets.src.txt').read().split('\n'); inst=[l for l in S if l.startswith('const vcInst =') or l.startswith('const vcPlane =')]; c0=next(n for n,l in enumerate(S) if l.startswith('// camera that travels'))
open('world3d.ts','w').write((k+box+'\n'+'\n'.join(S[2:23])+'\n'+'\n'.join(inst)+'\n'+open('drawings.src.txt').read()+'\n'.join(S[c0:])).replace('@@KEYS@@',','.join(map(str,keys))).replace('@@FONT@@',open('../foco/font.txt').read()))
