import json,subprocess
V=1.06; FIN=88.9
subprocess.run(f'ffmpeg -loglevel error -y -i original/audio-1x.mp3 -af "atempo={V},aresample=48000,apad" -t {FIN} -ac 1 -b:a 256k audio.mp3',shell=True,check=True)
w=[]
for l in open('original/palabras.txt'):
    p=l.split()
    for a,b in zip(p[::2],p[1::2]): w.append([a,float(b)/V])
o=[]
for a,t in w:
    if a=='.000': o[-1][0]='cuatro mil'; continue
    o.append([a,t])
def fija(v,n):
    v=v.split();n=n.split('_')
    for i in range(len(o)):
        if [q[0] for q in o[i:i+len(v)]]==v:
            for j,x in enumerate(n): o[i+j][0]=x
            return
    print('NO',v)
fija('Arriba todo blanco, ni una casa, ni','Arriba,_todo_blanco._Ni_una_casa._Ni'); fija('calle, con','calle._Con'); fija('Ejército','ejército'); fija('Cabaron','Cavaron'); fija('200 personas.','doscientas_personas.'); fija('nuclear, ¿sí?','nuclear._Sí.'); fija('nucleares, en','nucleares._En'); fija('30 años','treinta_años'); fija('cobras. Piénsalo bien, porque...','cobras?_Piénsalo_bien,_porque…'); fija('600','seiscientos'); fija('Dinamarca, los perdonas','Dinamarca,_¿los_perdonas'); fija('perdonas o','perdonas,_o'); fija('1960.','1960.')
W=[dict(w=a,t0=round(t,3)) for a,t in o]
for i,q in enumerate(W): q['t1']=min(W[i+1]['t0'],q['t0']+.7) if i+1<len(W) else q['t0']+.6
F=[];a=0
for i,q in enumerate(W):
    L=sum(len(x['w'])+1 for x in W[a:i+1]); fin=q['w'][-1] in '.?!…' or (q['w'][-1]==',' and L>12) or L>=27 or i==len(W)-1
    nx=W[i+1]['w'] if i+1<len(W) else ''
    if fin or (L>=20 and nx in ('que','y','en','por','de','para','con','como','se','al','a')): F.append([a,i+1]); a=i+1
json.dump(dict(words=W,frases=F),open('words.json','w'),ensure_ascii=False)
json.dump(dict(style='flat2d',fps=30,format='9:16',duration=FIN,notes='La ciudad bajo el hielo (Camp Century): estilo del escorpión, cámara que atraviesa la nieve, sin música; voz x1.06'),open('scenes.json','w'),ensure_ascii=False)
json.dump([[0,0],[FIN,FIN]],open('ritmo.json','w'))
print(' | '.join(f"{W[a]['t0']:.2f} "+' '.join(x['w'] for x in W[a:b]) for a,b in F))
