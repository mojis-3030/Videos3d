import os,glob
from PIL import Image, ImageDraw, ImageFont
D=os.path.dirname(os.path.abspath(__file__)); fb=next(f for f in glob.glob('/usr/share/fonts/truetype/**/*Bold.ttf',recursive=True) if 'DejaVuSans-Bold' in f or 'LiberationSans-Bold' in f); F=lambda s:ImageFont.truetype(fb,s)
T=[('1','LOS HERMANOS','Mismo sofá, misma aplicación… y gana el teléfono viejo'),('2','LA CARRERA','Dos teléfonos compiten y al nuevo lo frenan'),('3','EL FRENO','Alguien pisa un pedal muy lejos de tu casa'),('4','LA EVIDENCIA','Una pieza barata que destapó un escándalo')]
tt=['0,4','1,8','3,2','4,6']; prev=Image.new('RGB',(1800,960))
for n,(k,a,b) in enumerate(T):
    im=Image.new('RGB',(4*540+5*24,1200),'#0d1222'); d=ImageDraw.Draw(im); d.rounded_rectangle((24,24,134,134),28,fill='#ffb51f'); d.text((79,79),k,font=F(76),fill='#0d1222',anchor='mm'); d.text((160,56),a,font=F(56),fill='#fff',anchor='lm'); d.text((160,112),b,font=F(38),fill='#aab4d0',anchor='lm')
    for i in range(4):
        x=24+i*564; im.paste(Image.open(f'{D}/g{k}{i+1}.png').convert('RGB').resize((540,960),Image.LANCZOS),(x,160)); d.text((x+270,1160),'segundo '+tt[i],font=F(34),fill='#ffd98a',anchor='mm')
    im.save(f'{D}/GANCHO_{k}.png'); s=im.resize((900,480)); prev.paste(s,((n%2)*900,(n//2)*480))
prev.save('/tmp/claude-0/s/974699329043/scratchpad/ps/tg.jpg')
