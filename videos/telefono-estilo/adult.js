// Adult characters: natural proportions, planes of light and shadow. Canvas 2D, no library.
const G=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g},RG=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g};
const path=(c,p,close=true)=>{c.beginPath();c.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))q.length===2?c.lineTo(...q):q.length===4?c.quadraticCurveTo(...q):c.bezierCurveTo(...q);close&&c.closePath()};
const fill=(c,p,f)=>{path(c,p);c.fillStyle=f;c.fill()};
const line=(c,p,w,col)=>{path(c,p,false);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()};
// head: 0,0 is between the eyes; chin at y 150; key = side of the light (-1 left, 1 right)
function head(c,o={}){const{skin='#c98f6c',shade='#7d4a3d',lit='#f0c39c',hair='#1d1a22',hairL='#3b3646',key=-1,lx=0,ly=0,open=1,brow=0,mouth=0,glasses=0,beard=0,style='short',rim='#6fb6ff',rimA=.8,turn=0,age=0}=o;const T=turn*16;
 // ears
 for(const s of[-1,1]){fill(c,[[s*96,-16],[s*116,-28,s*114,4],[s*110,32,s*95,38]],s===key?skin:shade)}
 const F=[[-100,-60],[-104,0,-96,46],[-90,92,-58,126],[-30,152,0,152],[30,152,58,126],[90,92,96,46],[104,0,100,-60],[96,-150,0,-154],[-96,-150,-100,-60]];
 fill(c,F,skin);c.save();path(c,F);c.clip();
 // shadow half
 const k=-key;fill(c,[[k*14+T,-170],[k*26+T,-60],[k*8+T,-22],[k*30+T,34],[k*12+T,52],[k*26+T,92],[k*8+T,160],[k*150,160],[k*150,-170]],shade);
 // warm plane on the lit cheek, brow bone, chin
 c.globalAlpha=.55;fill(c,[[key*92,-50],[key*70,-20,key*50,34],[key*66,66,key*92,40]],lit);fill(c,[[key*84,-112],[key*44,-122,key*10,-104],[key*40,-74,key*86,-70]],lit);c.globalAlpha=1;
 // under brow and lip and jaw shadows
 c.fillStyle='rgba(40,14,22,.28)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*44+T,-10,36,19,0,0,7);c.fill()}c.beginPath();c.ellipse(T,112,30,9,0,0,7);c.fill();
 if(beard){c.fillStyle=`rgba(28,20,26,${beard})`;path(c,[[-110,24],[-84,56,-46,62],[-30,56,0,60],[30,56,46,62],[84,56,110,24],[110,170],[-110,170]]);c.fill()}
 if(age){line(c,[[-34+T,48],[-52+T,68,-50+T,92]],4,'rgba(60,20,24,.45)');line(c,[[34+T,48],[52+T,68,50+T,92]],4,'rgba(60,20,24,.45)');for(const y of[-108,-94])line(c,[[-44,y],[0,y-8,44,y]],3,'rgba(60,20,24,.3)')}
 c.restore();
 // nose
 fill(c,[[T-4,-28],[k*18+T,24],[k*26+T,40,k*10+T,48],[T,52,-k*14+T,46],[-k*18+T,38,-k*10+T,32],[-k*4+T,6,T-4,-28]],G(c,key*20,0,k*24,0,skin,shade));c.fillStyle='rgba(40,12,18,.55)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*10+T,46,6,3.4,s*.3,0,7);c.fill()}
 line(c,[[key*-2+T,-20],[key*3+T,8,key*5+T,32]],5,lit+'99');
 // eyes
 for(const s of[-1,1]){const x=s*44+T,w=25,h=11.5*open;c.save();c.beginPath();c.moveTo(x-w,2);c.quadraticCurveTo(x-4,-h*1.55,x+w,-1);c.quadraticCurveTo(x+2,h*1.25,x-w,2);c.closePath();c.fillStyle=s===key?'#f3ece6':'#b9a9ac';c.fill();c.clip();c.beginPath();c.arc(x+lx*9,ly*5-1,10.5,0,7);c.fillStyle='#4a3224';c.fill();c.beginPath();c.arc(x+lx*9,ly*5-1,5.2,0,7);c.fillStyle='#120a0c';c.fill();c.beginPath();c.arc(x+lx*9+4,ly*5-5,2.8,0,7);c.fillStyle='#fff';c.fill();c.fillStyle='rgba(30,8,16,.35)';c.fillRect(x-w,-h*1.6,w*2,h*.85);c.restore();
  line(c,[[x-w-1,2],[x-4,-h*1.7,x+w+2,-2]],5.2,'#1a1014');line(c,[[x-w+5,-h*1.2-6],[x-2,-h*1.55-12,x+w-1,-h*.6-9]],2.4,'rgba(50,16,22,.55)');line(c,[[x-w+6,h+4],[x,h+10,x+w-4,h+3]],2.2,'rgba(50,16,22,.35)');
  const by=-36-brow*8;fill(c,[[x-s*-30,by+8+(s<0?0:0)],[x+s*4,by-11,x-s*31,by+2+brow*-5],[x-s*28,by+10-brow*5],[x+s*2,by+1,x+s*30,by+12]],hair)}
 // mouth
 const m=mouth;line(c,[[-27+T,88-m*4],[T,86+m*5+2,27+T,88-m*6]],4.6,'#4a1c22');fill(c,[[-24+T,87-m*3],[-8+T,79,T,83],[8+T,79,24+T,87-m*4],[T,90+m*4,-24+T,87-m*3]],'rgba(120,46,48,.75)');fill(c,[[-20+T,91-m*3],[T,95+m*4,20+T,91-m*4],[8+T,104+m*3,T,104+m*3],[-10+T,104+m*3,-20+T,91-m*3]],'rgba(176,86,80,.6)');
 // hair
 const H=style==='short'?[[-106,-34],[-122,-104,-88,-152],[-40,-206,40,-192],[112,-178,114,-92],[114,-60,104,-32],[98,-66,86,-90],[60,-112,34,-104],[-20,-92,-62,-118],[-88,-100,-94,-62]]:style==='swept'?[[-106,-30],[-126,-110,-92,-160],[-30,-222,60,-190],[124,-168,112,-76],[108,-50,103,-34],[98,-70,82,-104],[30,-122,-40,-104],[-74,-96,-92,-60]]:style==='long'?[[-104,-30],[-128,-120,-80,-166],[0,-214,84,-164],[128,-116,112,-10],[126,90,104,190],[80,200,74,176],[104,60,92,-50],[60,-120,-20,-128],[-76,-104,-94,-46],[-104,70,-82,184],[-104,206,-122,184],[-136,60,-104,-30]]:[[-104,-46],[-116,-110,-84,-140],[-92,-90,-96,-46]];
 fill(c,H,hair);c.save();path(c,H);c.clip();c.globalAlpha=.9;for(let i=0;i<7;i++)line(c,[[key*(100-i*17),-60-i*9],[key*(104-i*20),-130-i*6,key*(48-i*20),-182+i*3]],5,hairL);c.restore();if(style==='bald')fill(c,[[104,-46],[116,-110,84,-140],[92,-90,96,-46]],hair);
 // rim light on the shadow side
 c.save();c.globalAlpha=rimA;line(c,[[k*98,-40],[k*101,4,k*93,46],[k*85,92,k*57,122]],4.5,rim);line(c,[[k*72,-160],[k*104,-138,k*108,-80]],4.5,rim);c.restore();
 if(glasses){for(const s of[-1,1]){c.beginPath();c.roundRect(s*44+T-35,-26,70,52,18);c.fillStyle=G(c,0,-26,0,26,glasses===2?'rgba(120,200,255,.55)':'rgba(180,220,255,.12)','rgba(120,190,255,.10)');c.fill();c.lineWidth=5.5;c.strokeStyle='#15131b';c.stroke()}line(c,[[T-9,-6],[T,-11,T+9,-6]],5,'#15131b');for(const s of[-1,1])line(c,[[s*79+T,-8],[s*104,-14]],5,'#15131b')}}
// neck and torso; clothes: 'hoodie' | 'suit' | 'shirt'. 0,0 = eyes like the head
function torso(c,o={}){const{skin='#c98f6c',shade='#7d4a3d',col='#39465c',dark='#1d2536',lit='#5a6d8c',kind='hoodie',key=-1,rim='#6fb6ff',tie='#7a2430',w=1}=o,k=-key;
 fill(c,[[-52,90],[-54,190],[54,190],[52,90]],G(c,-54*-key,0,54*-key,0,skin,shade));fill(c,[[-54,118],[0,176,54,118],[54,150],[0,196,-54,150]],'rgba(30,8,18,.4)');
 const B=[[-62,168],[-150*w,196,-214*w,238],[-262*w,268,-272*w,390],[-282*w,560,-262*w,1100],[262*w,1100],[282*w,560,272*w,390],[262*w,268,214*w,238],[150*w,196,62,168],[0,212,-62,168]];fill(c,B,G(c,key*270,200,k*270,300,lit,col,dark));c.save();path(c,B);c.clip();
 fill(c,[[k*20,180],[k*60,420],[k*30,760],[k*320,760],[k*320,180]],dark+'aa');for(const[a,b,d,e]of[[-190,420,-150,560],[-120,360,-160,480],[170,430,140,580],[100,520,150,640],[-60,600,-20,700]])line(c,[[a*w,b],[(a+d)/2*w+18,(b+e)/2,d*w,e]],9,'rgba(8,8,20,.28)');
 if(kind==='hoodie'){fill(c,[[-92,168],[-128,214,-96,262],[-40,300,0,304],[40,300,96,262],[128,214,92,168],[60,226,0,232],[-60,226,-92,168]],G(c,key*120,160,k*120,300,lit,col,dark));line(c,[[-90,176],[-56,238,0,242],[56,238,90,176]],5,'rgba(8,8,20,.5)');for(const s of[-1,1])line(c,[[s*30,296],[s*36,350,s*28,404]],6,'#c8d0dc')}
 else{fill(c,[[-60,166],[0,420],[60,166],[0,212]],kind==='suit'?'#d9dde6':col);if(kind==='suit'){fill(c,[[k*0,210],[k*62,170],[k*2,420]],'#8f97aa');fill(c,[[-15,214],[15,214],[22,390],[0,424],[-22,390]],G(c,-20,0,20,0,tie,'#3f1018'));for(const s of[-1,1]){fill(c,[[s*62,164],[s*112,214],[s*76,252],[s*92,276],[s*2,452],[s*-2,430],[s*40,268]],s===key?lit:dark);line(c,[[s*62,166],[s*36,280,s*0,436]],4,'rgba(8,8,20,.6)')}}else for(const s of[-1,1])fill(c,[[s*56,164],[s*98,196],[s*44,262],[s*4,214]],s===key?lit:dark)}
 c.restore();c.save();c.globalAlpha=.75;line(c,[[k*70*1,180],[k*150*w,204,k*212*w,240],[k*258*w,272,k*270*w,390]],5,rim);c.restore()}
// tapered arm with a real hand (fist or holding)
function arm(c,a,e,h,o={}){const{col='#39465c',dark='#1d2536',lit='#5a6d8c',skin='#c98f6c',shade='#7d4a3d',w=1,flip=1,hold='grip',cuff='#1d2536'}=o;const seg=(p,q,w0,w1,f)=>{const A=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2,x=Math.cos(A),y=Math.sin(A);c.beginPath();c.moveTo(p[0]+x*w0,p[1]+y*w0);c.lineTo(q[0]+x*w1,q[1]+y*w1);c.arc(q[0],q[1],w1,A,A+Math.PI,true);c.lineTo(p[0]-x*w0,p[1]-y*w0);c.arc(p[0],p[1],w0,A+Math.PI,A,true);c.fillStyle=f;c.fill()};
 seg(a,e,74*w,50*w,G(c,a[0]-70,a[1],a[0]+70,a[1]+30,lit,col,col));{const m=[(a[0]+e[0])/2,(a[1]+e[1])/2];line(c,[[m[0]-20*w,m[1]+40*w],[m[0]+6*w,m[1]+56*w,m[0]+34*w,m[1]+44*w]],7*w,'rgba(8,8,20,.28)');line(c,[[e[0]-30*w,e[1]-34*w],[e[0],e[1]-20*w,e[0]+30*w,e[1]-30*w]],7*w,'rgba(8,8,20,.3)')};seg(e,h,50*w,34*w,G(c,e[0],e[1]-60,e[0]+20,e[1]+60,lit,col,dark));const A=Math.atan2(h[1]-e[1],h[0]-e[0]);c.save();c.translate(h[0],h[1]);c.rotate(A);c.scale(w,w*flip);fill(c,[[-14,-36],[14,-36],[14,36],[-14,36]],cuff);
 fill(c,[[12,-28],[40,-36,66,-32],[92,-26,96,-4],[96,24,70,34],[40,38,12,28]],G(c,0,-36,0,38,skin,shade));if(hold==='grip'){for(let i=0;i<4;i++){c.beginPath();c.roundRect(52+i*2,-34+i*17,48-i*3,16,8);c.fillStyle=G(c,0,-34+i*17,0,-18+i*17,skin,shade);c.fill();line(c,[[56+i*2,-18+i*17],[96-i*2,-18+i*17]],2.4,'rgba(50,14,20,.5)')}line(c,[[30,-26],[58,-48,84,-46]],19,skin)}
 else{for(let i=0;i<3;i++)line(c,[[78,2+i*12],[108,8+i*13,122,24+i*12]],15,i?shade:skin);line(c,[[56,-24],[96,-34,130,-6]],16,skin);line(c,[[126,-10],[134,-6]],7,'#f0d0b8')}c.restore()}
