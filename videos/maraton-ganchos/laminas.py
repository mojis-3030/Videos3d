import os
from PIL import Image, ImageDraw, ImageFont
D=os.path.dirname(os.path.abspath(__file__)); import glob
fb=next(f for f in glob.glob('/usr/share/fonts/truetype/**/*Bold.ttf',recursive=True) if 'DejaVuSans-Bold' in f or 'LiberationSans-Bold' in f); F=lambda s:ImageFont.truetype(fb,s)
T=[('1','EL CARRO','Fred va cómodo en el carro mientras los demás sudan'),('2','LA META','Todos lo celebran… hasta que aparece el carro'),('3','LOS PIES','Parece que corre, pero lo llevan cargado'),('4','LA MEDALLA','La medalla desconfía de su dueño')]
tt='0.35,1.5,3.6,4.7,5.45,6.0,7.9,9.6,10.4,11.35,12.4,14.6,15.3,16.4,17.5,19.4'.split(',')
for n,(k,a,b) in enumerate(T):
    W=4*540+5*24; im=Image.new('RGB',(W,1200),'#14123a'); d=ImageDraw.Draw(im); d.rounded_rectangle((24,24,134,134),28,fill='#ffb51f'); d.text((79,79),k,font=F(76),fill='#14123a',anchor='mm'); d.text((160,56),a,font=F(56),fill='#fff',anchor='lm'); d.text((160,112),b,font=F(38),fill='#b9b6e6',anchor='lm')
    for i in range(4):
        q=Image.open(f'{D}/storyboard/p{n*4+i+1:02d}.png').convert('RGB').resize((540,960),Image.LANCZOS); x=24+i*564; im.paste(q,(x,160)); d.text((x+270,1160),f'segundo {float(tt[n*4+i])-n*5:.1f}'.replace('.',','),font=F(34),fill='#ffd98a',anchor='mm')
    im.save(f'{D}/GANCHO_{k}.png')
