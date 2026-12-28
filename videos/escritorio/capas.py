import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import montaje as m, numpy as np, cv2; from comun import *
# fotos reales por capas para la escena «enciende las luces» y la vista previa
P=m.vista('A'); L=luces(3.2,np.array([[1,.22,.02],[1,.38,.03],[.55,.06,.6]])*.8); L['relleno']=L['relleno']*.32; fon=m.LUT[cv2.imread(D+'/assets/fondo.png')[...,::-1]]
def f(n,gs,pan):
    C=np.stack([L[g]*(1 if g in gs else 0) for J in m.JUE for g in J]).astype(np.float32); y=(P['P']@C).reshape(m.PH,m.PW,3); U,V=P['U'],P['V']; k=((U>0)&(U<1)&(V>0)&(V<1))[...,None]
    y=np.where(k,cv2.remap(fon,U*2560,V*1072,1)*pan,y); y=y+cv2.GaussianBlur(np.maximum(y-.4,0),(0,0),40)*.25; x=np.clip(y*1.7,0,None); x=np.clip(x/(1+np.maximum(x-.75,0)*.55),0,1)**(1/2.2); cv2.imwrite(f'{D}/assets/{n}.jpg',(x[110:-110]*255).astype(np.uint8)[...,::-1],[1,92])
f('l_pared',('pared',),0); f('l_teclado',('pared','tira','relleno',*[f'k{i}' for i in range(8)]),0); f('todo',[g for J in m.JUE for g in J],1)
