// El trineo de Papá Noel: vuelo horizontal, esquivar y juntar regalos. index.html lo abre y lo cierra con window.Saludo.
{
const $=i=>document.getElementById(i),R=Math.random,T2=Math.PI*2,{sin,cos,min,max,abs,floor,exp,hypot}=Math;
/* ===== Dificultad: lo que se ajusta ===== */
const VIDAS=3,VEL_INICIAL=240,VEL_MAXIMA=600,DURA_NIVEL=20; // velocidad en px por segundo; segundos que dura cada nivel
// cada nivel suma un obstáculo, acelera y cambia el cielo; al pasarlo se gana un premio y se recupera una vida
const NIVELES=[
 {n:'Despegue en Paraná',v:240,c:['#071634','#12406f','#2a7f9b'],o:['edificio','edificio','nube','nube']},
 {n:'Cielo de globos',v:300,c:['#1a1147','#5b2a7a','#d9748a'],o:['edificio','nube','globo','globo','globo']},
 {n:'Noche de cohetes',v:355,c:['#10092b','#3a1c5c','#8a3d6b'],o:['edificio','nube','globo','cohete','cohete']},
 {n:'El paso angosto',v:405,c:['#03181d','#0a4a4e','#3f9a86'],o:['edificio','globo','cohete','puerta','puerta','puerta']},
 {n:'Tormenta de nieve',v:455,c:['#1b2740','#4b6486','#a9c3d6'],o:['nube','nube','globo','cohete','puerta','edificio'],nieve:3},
 {n:'Leyenda de Navidad',v:500,c:['#020a1e','#0b2f4d','#1c6d63'],o:['edificio','nube','globo','cohete','cohete','puerta','puerta'],aurora:1}];
const CLAVE='ieccon-fiestas-trineo';
const q=new URLSearchParams(location.search),rival=min(999999,max(0,parseInt(q.get('d'))||0)),deQuien=(q.get('de')||'').trim().slice(0,20);
const cv=$('jc'),x=cv.getContext('2d'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,D,E,suelo,modo='demo',visible=false,ult=0,t=0,dist=0,vel=0,pts=0,extra=0,racha=0,vidas=3,juntados=0,previa=0,prox=0,inv=0,escudo=0,susto=0,ty=0,tecla=0,obs=[],pre=[],chis=[],pops=[],capas=[],ultTipo='',t0=0,nivel=1,cielo=NIVELES[0].c.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const tren={x:0,y:[0,0,0]}; // y: reno de adelante, reno de atrás, trineo (cada uno sigue al anterior)
const mult=()=>min(5,1+floor(racha/8)),mz=(a,b,k)=>a+(b-a)*k;

/* ===== Dibujos (mirando a la derecha) ===== */
const rr=(c,X,Y,w,h,r)=>{c.beginPath();c.roundRect(X,Y,w,h,r)},circ=(c,X,Y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(X,Y,r,0,T2);c.fill()},elip=(c,X,Y,a,b,g,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(X,Y,a,b,g,0,T2);c.fill()};
const halo=(c,X,Y,r,col,o)=>{const g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${col},${o})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r)};
const PAPEL=[['#19b5bd','#fde08a'],['#f4fbff','#e0402f'],['#e0402f','#fff0c2'],['#f2b134','#0a2a44'],['#8b6cf6','#fde08a']];
const regalo=(c,s,v)=>{const[a,b]=PAPEL[v%5];c.fillStyle=a;rr(c,-s*.8,-s*.4,s*1.6,s*1.25,s*.12);c.fill();c.fillStyle='rgba(0,0,0,.15)';rr(c,s*.25,-s*.4,s*.55,s*1.25,s*.12);c.fill();c.fillStyle=b;c.fillRect(-s*.15,-s*.4,s*.3,s*1.25);c.fillStyle=a;rr(c,-s*.93,-s*.6,s*1.86,s*.4,s*.1);c.fill();c.fillStyle='rgba(255,255,255,.25)';rr(c,-s*.93,-s*.6,s*1.86,s*.12,s*.06);c.fill();c.fillStyle=b;c.fillRect(-s*.15,-s*.6,s*.3,s*.4);c.strokeStyle=b;c.lineWidth=s*.15;c.lineJoin=c.lineCap='round';for(const d of[-1,1]){c.beginPath();c.moveTo(0,-s*.6);c.bezierCurveTo(d*s*.1,-s*1.15,d*s*.75,-s*1.08,d*s*.48,-s*.72);c.quadraticCurveTo(d*s*.25,-s*.58,0,-s*.6);c.stroke()}};
const estrella=(c,s)=>{halo(c,0,0,s*2,'255,216,130',.6);const p=n=>{const r=(n%2?.5:1.15)*s,a=n*T2/10-T2/4;return[r*cos(a),r*sin(a)]};for(let k=0;k<10;k++){c.fillStyle=k%2?'#fff0c2':'#f0b545';c.beginPath();c.moveTo(0,0);c.lineTo(...p(k));c.lineTo(...p(k+1));c.closePath();c.fill()}};
const copo=(c,s)=>{halo(c,0,0,s*1.9,'34,211,238',.7);c.strokeStyle='#eafcff';c.lineWidth=s*.13;c.lineCap='round';for(let k=0;k<6;k++){c.save();c.rotate(k*T2/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-s*1.08);for(const y of[.45,.75])for(const d of[-1,1]){c.moveTo(0,-s*y);c.lineTo(d*s*.27,-s*(y+.23))}c.stroke();c.restore()}};
const nube=(c,s,k)=>{const f=k%2.2<.12||(k%2.2>.2&&k%2.2<.27);halo(c,0,s*.1,s*2,f?'255,240,160':'150,130,255',f?.55:.28);const b=[[-.85,.12,.42],[-.4,-.22,.55],[.2,-.32,.62],[.75,-.02,.48],[.1,.2,.55]];for(const[X,Y,r]of b)circ(c,X*s,Y*s-s*.05,r*s,'#8d92b8');for(const[X,Y,r]of b)circ(c,X*s,Y*s+s*.05,r*s*.94,f?'#6d7099':'#50547c');c.fillStyle=f?'#fff6c4':'#fbd24e';c.beginPath();for(const[i,p]of[[.05,.4],[-.28,1.02],[-.02,.98],[-.2,1.5],[.36,.84],[.1,.86],[.32,.4]].entries())c[i?'lineTo':'moveTo'](p[0]*s,p[1]*s);c.closePath();c.fill()};
const globo=(c,s)=>{halo(c,0,-s*.2,s*1.7,'255,190,120',.25);c.save();c.beginPath();c.moveTo(-s*.28,s*.92);c.bezierCurveTo(-s*.5,s*.55,-s,s*.3,-s,-s*.2);c.arc(0,-s*.2,s,Math.PI,0);c.bezierCurveTo(s,s*.3,s*.5,s*.55,s*.28,s*.92);c.closePath();c.clip();c.fillStyle='#e0402f';c.fillRect(-s,-s*1.3,s*2,s*2.4);c.fillStyle='#fff4e0';for(const w of[.78,.26]){c.beginPath();c.ellipse(0,-s*.2,s*w,s*1.35,0,0,T2);c.fill();c.fillStyle='#e0402f';c.beginPath();c.ellipse(0,-s*.2,s*(w-.26),s*1.35,0,0,T2);if(w>.5)c.fill();c.fillStyle='#fff4e0'}c.fillStyle='rgba(20,0,40,.22)';c.beginPath();c.ellipse(s*.75,0,s*.55,s*1.4,.2,0,T2);c.fill();c.restore();c.strokeStyle='#d9c39a';c.lineWidth=s*.04;c.beginPath();c.moveTo(-s*.24,s*.92);c.lineTo(-s*.18,s*1.25);c.moveTo(s*.24,s*.92);c.lineTo(s*.18,s*1.25);c.stroke();halo(c,0,s*1.05,s*.4,'255,200,90',.9);c.fillStyle='#a0682f';rr(c,-s*.23,s*1.22,s*.46,s*.36,s*.06);c.fill();c.fillStyle='#d79a52';rr(c,-s*.26,s*1.2,s*.52,s*.1,s*.05);c.fill()};
const cohete=(c,s,k)=>{halo(c,s*1.5,0,s*(1.3+.3*sin(k*40)),'255,180,70',.9);c.fillStyle='#ffe29a';c.beginPath();c.moveTo(s*.9,-s*.2);c.lineTo(s*(1.9+.4*sin(k*50)),0);c.lineTo(s*.9,s*.2);c.fill();c.fillStyle='#f4fbff';rr(c,-s*.7,-s*.32,s*1.65,s*.64,s*.1);c.fill();c.fillStyle='#e0402f';for(const X of[-.45,.05,.55]){c.beginPath();c.moveTo(X*s,-s*.32);c.lineTo((X+.22)*s,-s*.32);c.lineTo((X+.02)*s,s*.32);c.lineTo((X-.2)*s,s*.32);c.fill()}c.beginPath();c.moveTo(-s*1.4,0);c.lineTo(-s*.66,-s*.46);c.lineTo(-s*.66,s*.46);c.closePath();c.fill()};
const edificio=(c,o)=>{const{w,h,s:n}=o;const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#37568a');g.addColorStop(1,'#1c2f58');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(140,200,255,.55)';c.fillRect(0,0,2,h);
 const cx=w*(n%2?.22:.62),cw=w*.17,ch=26*E;c.fillStyle='#8d4636';c.fillRect(cx,-ch,cw,ch);c.fillStyle='#f4fbff';rr(c,cx-4,-ch-5,cw+8,9,4);c.fill();
 const a=max(2,floor(w/(30*E))),pw=w/a;for(let j=0;j*24*E+34*E<h-suelo*.35;j++)for(let i=0;i<a;i++){const l=sin((i+1)*12.9+(j+1)*78.2+n*37)*43758.5;c.fillStyle=l-floor(l)>.42?'#ffd77a':'#16264a';c.fillRect(i*pw+pw*.28,18*E+j*24*E,pw*.44,12*E)}
 c.fillStyle='#f4fbff';c.beginPath();c.moveTo(-6,3);c.quadraticCurveTo(-7,-9,6,-9);c.lineTo(w-6,-9);c.quadraticCurveTo(w+7,-9,w+6,3);for(let i=4;i>=0;i--)c.quadraticCurveTo(w*(i+.5)/5,i%2?17:11,w*i/5-(i?0:6),3);c.closePath();c.fill()};
const reno=(c,k,guia)=>{const p=k*11;c.lineCap=c.lineJoin='round';
 const pata=(X,f,col)=>{const a=sin(p+f)*.95,b=a+(.55+.5*cos(p+f)),X1=X+sin(a)*13,Y1=6+cos(a)*13;c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.moveTo(X,6);c.lineTo(X1,Y1);c.stroke();c.lineWidth=3.6;c.beginPath();c.moveTo(X1,Y1);c.lineTo(X1-sin(b)*12,Y1+cos(b)*12);c.stroke();circ(c,X1-sin(b)*12,Y1+cos(b)*12,2.4,'#2a1a14')};
 pata(-13,.5,'#6d4429');pata(15,2.6,'#6d4429');elip(c,-24,-6,6,3.4,-.6,'#f1dcc2');elip(c,0,0,23,11.5,-.05,'#a86f43');elip(c,1,5,17,6,0,'#c89467');
 c.fillStyle='#a86f43';c.beginPath();c.moveTo(9,-6);c.quadraticCurveTo(20,-12,23,-26);c.lineTo(34,-20);c.quadraticCurveTo(32,-2,20,7);c.fill();
 c.strokeStyle='#e9d3ae';c.lineWidth=2.8;for(const[d,o]of[[-4,.75],[1,1]]){c.globalAlpha=o;c.beginPath();c.moveTo(27+d,-32);c.quadraticCurveTo(19+d,-41,23+d,-53);c.moveTo(22+d,-41);c.lineTo(13+d,-46);c.moveTo(22+d,-47);c.lineTo(30+d,-53);c.stroke()}c.globalAlpha=1;
 elip(c,22,-29,7,3.2,.5,'#8a5733');elip(c,32,-26,11.5,7.5,.28,'#a86f43');elip(c,39,-23,6,5,.2,'#c89467');circ(c,32,-28.5,1.9,'#1c100b');circ(c,32.6,-29.1,.6,'#fff');
 if(guia){halo(c,44.5,-23,20,'255,70,50',.85);circ(c,44.5,-23,4.3,'#ff4b3a');circ(c,43.4,-24.4,1.2,'#ffd0c8')}else circ(c,44,-23,3,'#3a231a');
 c.strokeStyle='#e0402f';c.lineWidth=4.5;c.beginPath();c.moveTo(18,-13);c.quadraticCurveTo(27,-4,22,5);c.stroke();circ(c,24.5,-3,2.8,'#fde08a');c.lineWidth=3.5;c.beginPath();c.moveTo(-3,-11.5);c.quadraticCurveTo(-1,0,-3,11);c.stroke();
 pata(-9,3.6,'#8f5c36');pata(19,5.6,'#8f5c36')};
const trineo=(c,k)=>{c.lineCap=c.lineJoin='round';
 c.strokeStyle='#fde08a';c.lineWidth=4.5;c.beginPath();c.moveTo(-52,36);c.lineTo(42,36);c.bezierCurveTo(64,36,70,12,55,10);c.stroke();c.lineWidth=3.4;c.beginPath();c.moveTo(-30,20);c.lineTo(-34,36);c.moveTo(26,20);c.lineTo(30,36);c.stroke();
 // bolsa y regalos
 c.save();c.translate(-27,-39);c.rotate(-.25);regalo(c,11,0);c.restore();c.save();c.translate(-42,-32);c.rotate(-.5);regalo(c,9,3);c.restore();
 c.fillStyle='#b98a55';c.beginPath();c.moveTo(-50,0);c.bezierCurveTo(-60,-26,-44,-36,-28,-33);c.bezierCurveTo(-8,-36,-8,-14,-12,2);c.fill();c.strokeStyle='#8e6538';c.lineWidth=2;c.beginPath();c.moveTo(-44,-28);c.quadraticCurveTo(-28,-22,-14,-28);c.stroke();
 // Papá Noel
 c.fillStyle='#d8321f';c.beginPath();c.moveTo(-10,4);c.bezierCurveTo(-14,-22,-6,-37,8,-37);c.bezierCurveTo(24,-36,28,-18,26,4);c.fill();c.fillStyle='#fff';c.fillRect(5,-34,6,36);c.fillStyle='#22160f';c.fillRect(-11.5,-11,38,6.5);c.fillStyle='#fde08a';rr(c,3,-12.5,10,9.5,2);c.fill();
 const g=sin(k*7)*1.6;circ(c,11,-45,11.5,'#ffd3b5');c.fillStyle='#fff';c.beginPath();c.moveTo(.5,-46);c.bezierCurveTo(-2,-24,14,-18,24,-30);c.bezierCurveTo(25,-36,24,-39,22,-41);c.quadraticCurveTo(15,-36,10,-41);c.quadraticCurveTo(5,-42,.5,-46);c.fill();elip(c,17,-40.5,6.5,2.8,-.12,'#fff');circ(c,20.5,-44,3.1,'#f79c84');circ(c,15.5,-48,1.6,'#2b1710');circ(c,11,-41,.1,'#fff');
 c.fillStyle='#d8321f';c.beginPath();c.moveTo(0,-51);c.bezierCurveTo(2,-70,16,-68,21,-54);c.lineTo(0,-51);c.fill();c.beginPath();c.moveTo(3,-61);c.bezierCurveTo(4,-72,-10,-72,-20,-60+g);c.lineTo(-17,-56+g);c.quadraticCurveTo(-6,-62,1,-53);c.fill();circ(c,-20,-57+g,5,'#fff');c.strokeStyle='#fff';c.lineWidth=6.5;c.beginPath();c.moveTo(0,-51.5);c.lineTo(21,-54);c.stroke();
 c.strokeStyle='#b82616';c.lineWidth=9.5;c.beginPath();c.moveTo(6,-26);c.quadraticCurveTo(14,-13,29,-19+g*.5);c.stroke();c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.moveTo(29,-19+g*.5);c.lineTo(31,-19.7+g*.5);c.stroke();circ(c,36,-20.5+g*.5,4.8,'#1f6b3f');
 // carrocería
 const b=c.createLinearGradient(0,-28,0,24);b.addColorStop(0,'#2fdcf0');b.addColorStop(1,'#07717c');c.fillStyle=b;c.beginPath();c.moveTo(-60,-24);c.bezierCurveTo(-60,10,-52,22,-34,22);c.lineTo(32,22);c.bezierCurveTo(54,22,64,0,57,-15);c.bezierCurveTo(52,-24,44,-14,50,-9);c.bezierCurveTo(46,0,34,-3,22,-3);c.lineTo(-8,-3);c.bezierCurveTo(-32,-3,-42,-14,-46,-28);c.bezierCurveTo(-50,-36,-60,-34,-60,-24);c.fill();c.strokeStyle='#fde08a';c.lineWidth=3;c.stroke();
 c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(-40,8);c.quadraticCurveTo(0,17,42,8);c.stroke();c.fillStyle='#fde08a';c.save();c.translate(2,10);c.rotate(T2/8);c.fillRect(-4.5,-4.5,9,9);c.restore()};

/* ===== Paisaje: tres franjas que se repiten a distinta velocidad ===== */
const franja=(w,h,f)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*D);c.height=Math.ceil(h*D);const g=c.getContext('2d');g.scale(D,D);f(g,w,h);return{c,w,h}};
const loma=(g,w,h,base,amp,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,h);for(let X=0;X<=w;X+=6){const a=X/w*T2;g.lineTo(X,base+amp*(sin(a*2)*.6+sin(a*5+1)*.3+sin(a*3+2)*.35))}g.lineTo(w,base+amp*(sin(1)*.3+sin(2)*.35));g.lineTo(w,h);g.fill()};
const paisaje=()=>{const an=Math.ceil(max(900,W*1.15));capas=[
 {k:.10,...franja(an,H*.42,(g,w,h)=>{const n=7;for(let i=-1;i<=n;i++){const j=(i+n)%n,X=(i+.5)*w/n+sin(j*9)*30,a=h*(.45+.42*abs(sin(j*2.3+1))),b=w/n*(.85+.2*sin(j*5));g.fillStyle='#17396a';g.beginPath();g.moveTo(X-b,h);g.lineTo(X,h-a);g.lineTo(X+b,h);g.fill();g.fillStyle='#4d7fb4';g.beginPath();g.moveTo(X,h-a);g.lineTo(X-b*.26,h-a*.74);g.lineTo(X-b*.1,h-a*.79);g.lineTo(X+b*.03,h-a*.7);g.lineTo(X+b*.14,h-a*.8);g.lineTo(X+b*.26,h-a*.74);g.fill()}})},
 {k:.28,...franja(an,H*.26,(g,w,h)=>{loma(g,w,h,h*.55,h*.10,'#123a5c');const n=floor(w/34);for(let i=-1;i<=n;i++){const j=(i+n)%n,X=(i+.5)*w/n,a=h*(.22+.2*abs(sin(j*7.1))),y=h*.62+h*.06*sin(j*3);g.fillStyle='#0d2f4a';for(let m=0;m<3;m++){const z=1-m*.26;g.beginPath();g.moveTo(X-a*.34*z,y-a*m*.27);g.lineTo(X,y-a*(.52+m*.27));g.lineTo(X+a*.34*z,y-a*m*.27);g.fill()}}g.fillStyle='#0d2f4a';g.fillRect(0,h*.68,w,h)})},
 {k:1,...franja(an,suelo+46*E,(g,w,h)=>{loma(g,w,h,46*E+6,5,'#dff3fb');const f=g.createLinearGradient(0,40*E,0,h);f.addColorStop(0,'rgba(120,180,215,0)');f.addColorStop(1,'rgba(40,95,140,.75)');g.fillStyle=f;g.fillRect(0,46*E+12,w,h);const n=floor(w/(150*E));for(let i=0;i<n;i++){const X=(i+.35)*w/n,b=44*E,a=26*E,y=46*E+10;if(i%3===2){g.fillStyle='#1b7a5e';for(let m=0;m<3;m++){const z=1-m*.25;g.beginPath();g.moveTo(X-20*E*z,y-m*12*E);g.lineTo(X,y-(24+m*12)*E);g.lineTo(X+20*E*z,y-m*12*E);g.fill()}for(let m=0;m<7;m++)circ(g,X+sin(m*4)*11*E*(1-m/9),y-m*6*E-3,2.2*E,m%2?'#fde08a':'#ff7a66');continue}
  g.fillStyle=['#9a4a3c','#41679a'][i%2];g.fillRect(X-b/2,y-a,b,a+6);g.fillStyle='#ffd77a';g.fillRect(X-b*.32,y-a*.7,b*.2,a*.35);g.fillRect(X+b*.12,y-a*.7,b*.2,a*.35);g.fillStyle='#f4fbff';g.beginPath();g.moveTo(X-b*.68,y-a+3);g.lineTo(X,y-a-20*E);g.lineTo(X+b*.68,y-a+3);g.closePath();g.fill()}})}]};
const ESTR=Array.from({length:90},()=>[R(),R()*.6,R()*1.4+.5,R()*9]),NIEVE=Array.from({length:70},()=>({x:R(),y:R(),p:.3+R()*.7,f:R()*9}));
const fondo=()=>{const g=x.createLinearGradient(0,0,0,H);NIVELES[nivel-1].c.forEach((h,k)=>{for(let i=0;i<3;i++)cielo[k][i]+=(parseInt(h.slice(1+i*2,3+i*2),16)-cielo[k][i])*.025;g.addColorStop([0,.55,1][k],`rgb(${cielo[k].map(Math.round)})`)});x.fillStyle=g;x.fillRect(0,0,W,H);
 if(NIVELES[nivel-1].aurora)for(let k=0;k<3;k++){x.globalAlpha=.16;x.fillStyle=['#5eead4','#8b6cf6','#22d3ee'][k];x.beginPath();x.moveTo(0,H*.5);for(let X=0;X<=W+20;X+=20)x.lineTo(X,H*(.16+k*.07)+sin(X*.006+t*.6+k*2)*H*.05);for(let X=W+20;X>=0;X-=20)x.lineTo(X,H*(.34+k*.07)+sin(X*.005+t*.45+k)*H*.07);x.fill()}x.globalAlpha=1;
 for(const[a,b,r,f]of ESTR){x.globalAlpha=.45+.45*sin(t*1.5+f);circ(x,a*W,b*H,r,'#fff')}x.globalAlpha=1;
 const lx=W*.78,ly=H*.24,lr=min(W,H)*.10;halo(x,lx,ly,lr*3.4,'255,244,205',.42);circ(x,lx,ly,lr,'#fff6d8');x.globalAlpha=.5;circ(x,lx-lr*.3,ly-lr*.2,lr*.2,'#e8d9ad');circ(x,lx+lr*.35,ly+lr*.25,lr*.27,'#e8d9ad');circ(x,lx+lr*.1,ly-lr*.55,lr*.12,'#e8d9ad');x.globalAlpha=1;
 for(const c of capas){const y=H-c.h-(c.k<.2?suelo*.8:c.k<1?suelo*.55:0),o=(dist*c.k)%c.w;for(let X=-o;X<W;X+=c.w)x.drawImage(c.c,X,y,c.w+1,c.h)}};

/* ===== Vuelo ===== */
const medir=()=>{W=innerWidth;H=innerHeight;D=min(devicePixelRatio||1,2);E=min(1.15,max(.62,min(W/620,H/640)));suelo=max(46,H*.09);cv.width=W*D;cv.height=H*D;tren.x=W<700?W*.17:W*.18;paisaje()};
const lim=y=>max(72*E+58,min(H-suelo-48*E,y));
const pos=()=>[[tren.x+152*E,tren.y[0]],[tren.x+97*E,tren.y[1]],[tren.x,tren.y[2]]];
const cuerpos=()=>{const p=pos();return[[p[0][0]+4*E,p[0][1]-2*E,14*E],[p[0][0]+31*E,p[0][1]-24*E,8*E],[p[1][0],p[1][1]-1*E,14*E],[p[2][0]-22*E,p[2][1]-4*E,24*E],[p[2][0]+16*E,p[2][1]-2*E,22*E],[p[2][0]+9*E,p[2][1]-42*E,13*E]]};
// zonas de choque de cada obstáculo, un poco más chicas que el dibujo
const zonas=o=>o.tipo==='edificio'?[[o.x+4,H-suelo-o.h+2,o.x+o.w-4,H]]:o.tipo==='nube'?[[o.x-o.s*1.05,o.y-o.s*.6,o.x+o.s*1.0,o.y+o.s*.55]]:o.tipo==='globo'?[[o.x-o.s*.78,o.y-o.s*1.0,o.x+o.s*.78,o.y+o.s*.5],[o.x-o.s*.22,o.y+o.s*.5,o.x+o.s*.22,o.y+o.s*1.5]]:[[o.x-o.s*1.2,o.y-o.s*.3,o.x+o.s*.9,o.y+o.s*.3]];
const toca=(o,cs)=>zonas(o).some(([a,b,c,d])=>cs.some(([X,Y,r])=>hypot(X-max(a,min(c,X)),Y-max(b,min(d,Y)))<r));
const nuevo=()=>{const alto=H-suelo,X=W+130*E,dif=min(1,t/95),tipos=NIVELES[nivel-1].o;
 let k;do k=tipos[R()*tipos.length|0];while(k===ultTipo&&R()<.7);ultTipo=k;const ed=h=>obs.push({tipo:'edificio',x:X,w:(78+R()*44)*E,h,s:R()*99|0}),nb=y=>obs.push({tipo:'nube',x:X+30*E,y,s:(48+R()*12)*E,f:R()*3});
 if(k==='edificio')ed(alto*(.26+.26*R()+.08*dif));else if(k==='nube')nb(alto*(.16+.36*R()));else if(k==='globo')obs.push({tipo:'globo',x:X,y0:alto*(.3+.3*R()),y:0,s:42*E,f:R()*9,a:alto*(.05+.09*dif)});
 else if(k==='cohete')obs.push({tipo:'cohete',x:W+vel*1.0,y:lim(tren.y[0]+(R()-.5)*H*.16),s:21*E,av:1});
 else{const h=alto*(.22+.16*R()),hueco=max(210*E,alto*(.46-.08*dif));ed(h);nb(max(20*E,alto-h-hueco))}
 // premios a mitad de camino hasta el próximo obstáculo
 const sep=385*E+vel*mz(1,.62,dif),PX=X+130*E+sep*.42,PY=lim(alto*(.2+.6*R())),u=R();
 if(u<.13&&t>6&&!escudo)pre.push({tipo:'copo',x:PX,y:PY,s:19*E});else if(u<.34)pre.push({tipo:'estrella',x:PX,y:PY,s:18*E});
 else if(u<.93){const n=3+(R()*2|0),d=R()<.5?-1:1;for(let i=0;i<n;i++)pre.push({tipo:'regalo',x:PX+(i-(n-1)/2)*46*E,y:lim(PY+d*sin(i/(n-1)*Math.PI)*34*E),s:16*E,v:R()*20|0})}
 prox=sep+(k==='puerta'?40*E:0)};
const brillo=(X,Y,n,col,f)=>{for(let i=0;i<n;i++)chis.push({x:X,y:Y,vx:(R()-.5)*f,vy:(R()-.5)*f,l:1,c:col[i%col.length],s:(2+R()*3)*max(.8,E)})};
const hud=()=>{$('jp').textContent=pts;$('jx').textContent=mult()>1?'x'+mult():'';$('jt').textContent='♥'.repeat(max(0,vidas));$('jt').setAttribute('aria-label',vidas+' vidas');$('jl').textContent='Nivel '+nivel;$('jb').style.transform=`scaleX(${nivel===NIVELES.length?1:(t%DURA_NIVEL)/DURA_NIVEL})`};
const cartel=()=>{const c=$('jc2');c.innerHTML='';const a=document.createElement('b'),b=document.createElement('span');a.textContent='Nivel '+nivel;b.textContent=NIVELES[nivel-1].n;c.append(a,b);c.classList.remove('va');void c.offsetWidth;c.classList.add('va')};
const subir=()=>{nivel++;const v=vidas<VIDAS;extra+=nivel*25;if(v)vidas++;const[X,Y]=pos()[1];brillo(X,Y,46,['#fde08a','#22d3ee','#fff'],640);pops.push({x:X,y:Y-70*E,l:1.4,s:'+'+nivel*25+(v?' y una vida':''),c:'#fde08a'});cartel()};
const choque=()=>{const[X,Y]=pos()[1];racha=0;susto=1;if(escudo){escudo=0;inv=1.3;brillo(X,Y,40,['#a5f3fc','#fff'],620);pops.push({x:X,y:Y-60*E,l:1,s:'¡Te salvó el escudo!',c:'#a5f3fc'})}else{vidas--;inv=1.9;brillo(X,Y,36,['#ff8f7d','#fde08a','#fff'],560);try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}if(vidas<=0){hud();fin();return}}hud()};
const agarra=o=>{const v=o.tipo==='regalo'?10:o.tipo==='estrella'?30:5;extra+=v*mult();racha++;if(o.tipo==='regalo')juntados++;if(o.tipo==='copo')escudo=1;brillo(o.x,o.y,o.tipo==='regalo'?10:26,['#fde08a','#22d3ee','#fff'],380);pops.push({x:o.x,y:o.y-14,l:1,s:o.tipo==='copo'?'¡Escudo!':'+'+v*mult(),c:o.tipo==='copo'?'#a5f3fc':'#fff0c2'})};

const paso=ahora=>{if(!visible)return;requestAnimationFrame(paso);const dt=min(.04,(ahora-ult)/1000||.016),jugando=modo==='juego';ult=ahora;
 if(jugando&&previa>0){previa-=dt;$('jn').textContent=previa>0?Math.ceil(previa):'';vel=mz(vel,VEL_INICIAL*max(.8,E),dt*3)}
 else if(jugando){t+=dt;if(nivel<NIVELES.length&&t>=nivel*DURA_NIVEL)subir();const meta=min(VEL_MAXIMA,NIVELES[nivel-1].v+(nivel===NIVELES.length?(t-(nivel-1)*DURA_NIVEL)*2:0))*max(.8,E);vel+=(meta-vel)*min(1,dt*1.2);prox-=vel*dt;if(prox<=0)nuevo();pts=floor(dist/(20*max(.8,E)))+extra}
 else{t+=dt;vel=(quieto?30:150)*E;ty=H*(modo==='fin'?.86:.80)+sin(t*1.1)*H*.03}
 dist+=vel*dt;const mv=vel*dt;
 if(tecla)ty+=tecla*H*.95*dt;ty=jugando?lim(ty):ty;const Y=tren.y;Y[0]+=(ty-Y[0])*(1-exp(-dt*11));Y[1]+=(Y[0]-Y[1])*(1-exp(-dt*13));Y[2]+=(Y[1]-Y[2])*(1-exp(-dt*11));
 inv=max(0,inv-dt);susto=max(0,susto-dt*2.6);
 x.setTransform(D,0,0,D,0,0);fondo();if(susto&&!quieto)x.translate(sin(ahora/17)*susto*9,cos(ahora/21)*susto*6);
 const cs=cuerpos();
 for(const o of obs){o.x-=mv*(o.tipo==='cohete'?1.75:1);if(o.tipo==='globo')o.y=o.y0+sin(t*1.5+o.f)*o.a;
  if(o.tipo==='cohete'&&o.x>W+30*E){const p=.5+.5*sin(ahora/70);circ(x,W-30*E,o.y,17*E+3*p,`rgba(224,64,47,${.65+.35*p})`);x.fillStyle='#fff';x.font=`800 ${24*E}px Outfit,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('!',W-30*E,o.y+1);x.textBaseline='alphabetic'}
  if(o.tipo==='cohete'&&o.x<W+50&&R()<.8)chis.push({x:o.x+o.s*1.6,y:o.y,vx:60+R()*80,vy:(R()-.5)*50,l:.8,c:R()<.5?'#fde08a':'#ff9d5c',s:2.5});
  x.save();if(o.tipo==='edificio'){x.translate(o.x,H-suelo-o.h);edificio(x,{...o,h:o.h+suelo*.35});elip(x,o.w/2,o.h+suelo*.37,o.w*.72,suelo*.13,0,'#e3f4fb')}else{x.translate(o.x,o.y);if(o.tipo==='nube')nube(x,o.s,t+o.f);else if(o.tipo==='globo'){x.rotate(sin(t+o.f)*.06);globo(x,o.s)}else cohete(x,o.s,t)}x.restore()}
 pre=pre.filter(o=>{o.x-=mv;const yy=o.y+sin(t*3+o.x*.01)*4;x.save();x.translate(o.x,yy);if(o.tipo==='regalo'){halo(x,0,0,o.s*1.9,'255,255,255',.28);x.rotate(sin(t*3+o.v)*.12);regalo(x,o.s,o.v)}else if(o.tipo==='estrella'){x.rotate(sin(t*2)*.25);estrella(x,o.s)}else{x.rotate(t);copo(x,o.s)}x.restore();
  if(jugando&&cs.some(([X,Z,r])=>hypot(X-o.x,Z-yy)<r+o.s+7*E)){agarra(o);return false}return o.x>-60});
 obs=obs.filter(o=>o.x>-200*E);
 // tren: riendas, renos y trineo
 const p=pos(),k=ahora/1000,titila=inv>0&&floor(inv*11)%2;
 if(R()<.9)chis.push({x:p[2][0]-58*E,y:p[2][1]+30*E+(R()-.5)*14*E,vx:-vel*.55-R()*60,vy:(R()-.3)*50,l:.9,c:['#fde08a','#fff','#7eeaf8'][R()*3|0],s:(1.5+R()*2.6)*max(.8,E)});
 x.globalAlpha=titila?.35:1;halo(x,p[1][0]-30*E,p[1][1],150*E,'255,226,150',.20);
 x.strokeStyle='#fde08a';x.lineWidth=2.2*E;x.beginPath();x.moveTo(p[2][0]+38*E,p[2][1]-20*E);x.quadraticCurveTo(p[1][0]-26*E,p[1][1]-4*E,p[1][0]+22*E,p[1][1]-8*E);x.moveTo(p[1][0]+20*E,p[1][1]-6*E);x.lineTo(p[0][0]+20*E,p[0][1]-6*E);x.moveTo(p[2][0]+54*E,p[2][1]+10*E);x.lineTo(p[1][0]-3*E,p[1][1]+6*E);x.lineTo(p[0][0]-3*E,p[0][1]+6*E);x.stroke();
 const gira=(a,b)=>max(-.42,min(.42,(a[1]-b[1])/(60*E)*.75));
 for(const[i,g]of[[2,gira(p[1],p[2])],[1,gira(p[0],p[1])],[0,gira([0,ty],p[0])*.5]]){x.save();x.translate(p[i][0],p[i][1]+(i<2?sin(k*11+i*1.7)*2.2*E:0));x.rotate(g);x.scale(E,E);i===2?trineo(x,k):reno(x,k+i*.13,i===0);x.restore()}
 if(escudo){const X=p[1][0]-22*E,Z=(p[0][1]+p[2][1])/2-8*E;x.globalAlpha=.65+.2*sin(t*5);x.strokeStyle='#a5f3fc';x.lineWidth=3;x.fillStyle='rgba(34,211,238,.13)';x.beginPath();x.ellipse(X,Z,132*E,70*E+abs(p[0][1]-p[2][1])*.4,Math.atan2(p[0][1]-p[2][1],150*E),0,T2);x.fill();x.stroke()}x.globalAlpha=1;
 if(jugando&&previa<=0&&inv<=0&&obs.some(o=>toca(o,cs)))choque();
 chis=chis.filter(c=>(c.l-=dt*1.5)>0);if(chis.length>500)chis.splice(0,chis.length-500);for(const c of chis){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=60*dt;x.globalAlpha=min(1,c.l);circ(x,c.x,c.y,c.s*c.l,c.c)}
 for(const n of NIEVE){const nv=jugando&&NIVELES[nivel-1].nieve||1;n.x-=mv/W*n.p*.8*nv;n.y+=dt*.09*n.p*nv;if(n.x<-.02)n.x=1.02;if(n.y>1.02){n.y=-.02;n.x=R()}x.globalAlpha=.25+.5*n.p;circ(x,n.x*W+sin(t+n.f)*8,n.y*H,(1+2.1*n.p)*(nv>1?1.7:1),'#fff')}
 x.textAlign='center';x.font=`800 ${floor(20+8*E)}px Outfit,system-ui,sans-serif`;x.lineWidth=5;x.strokeStyle='rgba(4,20,45,.6)';pops=pops.filter(c=>(c.l-=dt*1.2)>0);for(const c of pops){x.globalAlpha=min(1,c.l*2);x.fillStyle=c.c;const X=max(110,min(W-110,c.x)),Z=max(80,c.y)-(1-c.l)*50;x.strokeText(c.s,X,Z);x.fillText(c.s,X,Z)}x.globalAlpha=1;
 if(modo==='juego')hud()};

/* ===== Paneles, final y récords (se guardan en este dispositivo) ===== */
const panel=i=>{$('j0').hidden=i!==0;$('j1').hidden=i!==1;$('jhud').hidden=i!==2;$('jn').textContent=''};
const limpia=()=>{obs=[];pre=[];pops=[];escudo=inv=susto=tecla=0};
const empezar=()=>{limpia();t=dist=pts=extra=racha=juntados=0;vidas=VIDAS;nivel=1;previa=3;prox=60;ty=H*.45;t0=Date.now();modo='juego';panel(2);hud();cartel();window.Datos.partida();if(document.activeElement)document.activeElement.blur()};
const leer=()=>{try{const l=JSON.parse(localStorage.getItem(CLAVE));return Array.isArray(l)?l.filter(e=>e&&typeof e.n==='string'&&Number.isFinite(e.p)).slice(0,5):[]}catch(e){return[]}};
const lista=yo=>{const l=leer();$('jr').replaceChildren(...l.map((e,i)=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b');a.textContent=(i+1)+'. '+e.n;b.textContent=e.p;li.append(a,b);if(e.id===yo)li.className='yo';return li}));$('jrt').hidden=!l.length;$('jrt').textContent='Mejores puntajes en este dispositivo'};
const tabla=r=>{if(modo!=='fin'||!r||!r.lista.length)return;$('jr').replaceChildren(...r.lista.map(e=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b');a.textContent=e.puesto+'. '+e.nombre;b.textContent=e.puntos;li.append(a,b);if(e.yo)li.className='yo';return li}));$('jrt').hidden=false;const yo=r.lista.find(e=>e.yo);$('jrt').textContent=yo?'Tu mejor puesto: '+yo.puesto+'.º de '+r.total:'Ranking general'};
const desafio=()=>{const u=new URL(location.pathname,location.href),n=$('jm').value.trim();u.searchParams.set('d',pts);if(n)u.searchParams.set('de',n);u.hash='juego';$('jd').href='https://wa.me/?text='+encodeURIComponent('🎅 Hice '+pts+' puntos volando el trineo de Papá Noel con IECCON. ¿Me superás? '+u.href)};
const fin=()=>{modo='fin';limpia();const l=leer(),entra=pts>0,r='Llegaste al nivel '+nivel+' y juntaste '+juntados+(juntados===1?' regalo':' regalos')+' en '+floor(t)+' segundos.';
 $('jf').textContent=pts;$('jq').textContent=rival?(pts>rival?'¡Ganaste el desafío! Superaste los '+rival+(deQuien?' de '+deQuien:'')+'.':pts===rival?'¡Empate! Hicieron lo mismo.':'Te faltaron '+(rival-pts+1)+' para ganarle a '+(deQuien||'tu rival')+'.'):(l.length&&pts>l[0].p?'¡Nuevo récord! ':'')+r;
 $('jform').hidden=!entra;$('jerr').textContent='';if(!$('jm').value)$('jm').value=window.Saludo.nombre.slice(0,20);lista();window.Datos.ranking().then(tabla).catch(()=>{});desafio();panel(1);$('jre').focus({preventScroll:true})};
const CIERRE=Date.parse('2027-01-01T00:00:00-03:00');if(Date.now()>=CIERRE)document.querySelectorAll('.premio').forEach(e=>e.hidden=true);
$('jform').addEventListener('submit',e=>{e.preventDefault();const tel=$('jw').value.replace(/\D/g,'');$('jerr').textContent='';if($('jw').value.trim()&&!$('jw').hidden&&(tel.length<10||tel.length>15)){$('jerr').textContent='Revisá el WhatsApp: escribilo con la característica, por ejemplo 343 4123456.';$('jw').focus();return}const id=Date.now(),l=leer().filter(e=>e.t!==t0);l.push({n:$('jm').value.trim().slice(0,20)||'Sin nombre',p:pts,id,t:t0});l.sort((a,b)=>b.p-a.p);try{localStorage.setItem(CLAVE,JSON.stringify(l.slice(0,5)))}catch(_){}$('jform').hidden=true;lista(id);window.Datos.puntaje(l.find(e=>e.id===id)?.n||$('jm').value,pts,nivel,t,tel).then(tabla).catch(()=>{if(window.Datos.activo&&modo==='fin'){$('jform').hidden=false;$('jerr').textContent='No se pudo guardar en el ranking general. Fijate la conexión y tocá Guardar de nuevo.'}})});
$('jm').addEventListener('input',desafio);
const abrir=()=>{$('juego').hidden=false;medir();window.Saludo.juego(true);limpia();modo='demo';ty=H*.8;tren.y=[ty,ty,ty];panel(0);$('jrv').hidden=!rival;$('jrv').textContent=(deQuien||'Alguien')+' te desafía: superá '+rival+' puntos';if(!visible){visible=true;ult=performance.now();requestAnimationFrame(paso)}$('je').focus({preventScroll:true})};
const cerrar=()=>{visible=false;modo='demo';$('juego').hidden=true;window.Saludo.juego(false);$('jugar').focus({preventScroll:true})};
$('jugar').onclick=abrir;$('je').onclick=$('jre').onclick=empezar;document.querySelectorAll('[data-cerrar]').forEach(b=>b.onclick=cerrar);

/* ===== Controles: mouse (sigue la altura), dedo (deslizar) y flechas ===== */
let dedo=null;cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){dedo=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener('pointermove',e=>{if(modo!=='juego')return;if(e.pointerType==='mouse')ty=lim(e.clientY);else if(dedo!==null){ty=lim(ty+(e.clientY-dedo)*1.35);dedo=e.clientY}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>dedo=null);
const SUBE=['ArrowUp','w','W'],BAJA=['ArrowDown','s','S'];
addEventListener('keydown',e=>{if(!visible)return;if(e.key==='Escape')return cerrar();if(modo!=='juego')return;if(SUBE.includes(e.key)){tecla=-1;e.preventDefault()}if(BAJA.includes(e.key)){tecla=1;e.preventDefault()}});
addEventListener('keyup',e=>{if(SUBE.includes(e.key)&&tecla<0||BAJA.includes(e.key)&&tecla>0)tecla=0});
addEventListener('resize',()=>{if(visible){const k=H;medir();ty*=H/k;tren.y=tren.y.map(v=>v*H/k)}});
E=.6;for(const c of document.querySelectorAll('[data-dibujo]')){c.width=c.height=144;const k=c.getContext('2d');k.translate(72,76);({regalo:()=>regalo(k,38,0),estrella:()=>estrella(k,36),copo:()=>copo(k,38),nube:()=>{k.translate(0,-14);nube(k,42,1)},globo:()=>{k.translate(0,-12);globo(k,42)}})[c.dataset.dibujo]()}
$('jcomo').textContent=matchMedia('(pointer:coarse)').matches?'Deslizá el dedo para subir y bajar.':'Mové el mouse para subir y bajar, o usá las flechas.';
window.Juego={...(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?{nivel:n=>{t=(n-1)*DURA_NIVEL-.01;nivel=n-1}}:{}),ver:()=>({corre:modo==='juego',t,nivel,pts,vidas,escudo,vel,y:tren.y[0],x0:tren.x-62*E,x1:tren.x+200*E,E,min:lim(0),max:lim(1e5),obs:obs.map(o=>({tipo:o.tipo,v:vel*(o.tipo==='cohete'?1.75:1),z:zonas(o)}))})};
if(location.hash==='#juego')abrir();
}
