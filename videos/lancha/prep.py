import json,subprocess,re
V=1.07; FIN=149.2   # pedido: «ponle la velocidad a este», «un 7»
subprocess.run(f'ffmpeg -loglevel error -y -i original/audio-1x.mp3 -af "rubberband=tempo={V}:pitch=1:pitchq=quality,aresample=48000,apad" -t {FIN} -ac 1 -b:a 192k audio.mp3',shell=True,check=True)
w=[]
for l in open('original/palabras-104.txt'):
    p=l.split()
    for a,b in zip(p[::2],p[1::2]): w.append([a,float(b)*1.04/V])
# arreglos del oído
o=[]; i=0
while i<len(w):
    a,t=w[i]; n=w[i+1][0] if i+1<len(w) else ''
    if a.lower()=='ese' and n.startswith('quiel'): a='Ezequiel'+n[5:]; i+=1
    o.append([a,t]); i+=1
T={'botan':'¿Lo'}
txt=' '.join(a for a,_ in o)
def fija(viejo,nuevo,k=0):
    v=viejo.split(); c=0
    for i in range(len(o)):
        if [q[0] for q in o[i:i+len(v)]]==v:
            if c==k:
                for j,q in enumerate(nuevo.split('_')): o[i+j][0]=q
                return
            c+=1
    print('NO',viejo)
fija('Lo botan o se hunden.','¿Lo_botan,_o_se_hunden?'); fija('les muere','les_muere'); fija('un barco, es tierra.','un_barco._¡Es_tierra!'); fija('15.','quince.'); fija('dañada,','dañada.'); fija('438 días.','¡438_días!'); fija('Y la promesa se','¿Y_la_promesa?_Se'); fija('¿Tú le crees o','¿Tú_le_crees,_o'); fija('antes de que muriera. Así','antes_de_que_muriera._Así'); fija('porque...','porque…'); fija('Nada.','Nada.'); fija('Sin motor, sin comida, sin','Sin_motor._Sin_comida._Sin'); fija('agua y puro','agua._Y_puro'); fija('Una luna, cinco lunas, diez','Una_luna._Cinco_lunas._Diez'); fija('loco','loco,'); fija('quiso','quiso')
W=[dict(w=a,t0=round(t,3)) for a,t in o]
for i,q in enumerate(W): q['t1']=min(W[i+1]['t0'],q['t0']+.7) if i+1<len(W) else q['t0']+.6
F=[];a=0
for i,q in enumerate(W):
    L=sum(len(x['w'])+1 for x in W[a:i+1]); fin=q['w'][-1] in '.?!…' or (q['w'][-1]==',' and L>12) or L>=27 or i==len(W)-1
    nx=W[i+1]['w'] if i+1<len(W) else ''
    if fin or (L>=20 and nx in ('que','y','en','por','de','para','con','como','se','al','a')): F.append([a,i+1]); a=i+1
json.dump(dict(words=W,frases=F),open('words.json','w'),ensure_ascii=False)
json.dump(dict(style='flat2d',fps=30,format='9:16',duration=FIN,notes='438 días en el mar: estilo del escorpión, mar abierto, sin música; voz x1.07'),open('scenes.json','w'),ensure_ascii=False)
json.dump([[0,0],[FIN,FIN]],open('ritmo.json','w'))
print(' | '.join(f"{W[a]['t0']:.2f} "+' '.join(x['w'] for x in W[a:b]) for a,b in F))
