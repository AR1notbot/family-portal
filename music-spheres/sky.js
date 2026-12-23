const $=id=>document.getElementById(id);
const canvas=$('sky'), g=canvas.getContext('2d'), tau=Math.PI*2;
const colors=['#ffe1a1','#8be6eb','#ff996f','#9ebaff','#fed694','#d9bcff'];
const radii=[.178,.341,.496,.658,.824,1];
const coords=[],ripples=[],flashes=turns.map(()=>-99);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W,H,CX,CY,A,B,U,tilt,skyTime=0,celebrate=-100;
function size(){
 W=canvas.clientWidth;H=canvas.clientHeight;
 let px=Math.min(2,devicePixelRatio||1,Math.sqrt(5500000/(W*H)));
 canvas.width=Math.round(W*px);canvas.height=Math.round(H*px);
 g.setTransform(px,0,0,px,0,0);
 let slim=W<651&&H>W,low=H<=540&&H<W;
 let top=low?72:W<=820?140:Math.max(H*.154,112);
 let bottom=low?H-79:slim?Math.min(H-218,H*.65):H*.702;
 if(top>=bottom-120)top=Math.max(70,bottom-120);
 CX=W*(slim?.5:.489);CY=(bottom+top)/2;
 A=Math.min(W*(slim?.435:.341),H*.614);
 B=Math.min((bottom-top)/2,A*.95);
 U=Math.min(A/390,B/175,1.35);
 tilt=slim?-.19:-.135;
}
window.addEventListener('resize',size);size();
function dot(x,y,r,c){
 g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(.01,r),0,tau);g.fill()
}
function halo(x,y,r,c,k=1){
 let a=g.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,c);a.addColorStop(.32,c+'66');a.addColorStop(.7,c+'18');a.addColorStop(1,c+'00');
 g.save();g.globalAlpha*=k;g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function sparkle(x,y,r,c){
 g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);
 for(let i=0;i<4;i++){let a=i*tau/4;g.quadraticCurveTo(x+.11*r*(Math.sin(a)+Math.cos(a)),y+.11*r*(Math.sin(a)-Math.cos(a)),x+Math.cos(a)*r,y+Math.sin(a)*r)}
 g.fill()
}
function stroke(x,y,r,c,width=1){
 g.lineWidth=width;g.strokeStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.stroke()
}
let seed=1126;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const stars=Array.from({length:520},()=>[rand(),rand()*.76,rand()**5,rand()*tau]);
const dust=Array.from({length:640},()=>[rand()*tau,.745+(rand()+rand()-1)*.052,.14+rand()*.63,rand()]);
const specks=Array.from({length:128},()=>[rand()*tau,rand(),rand()]);
function point(i,t){
 const ang=tau*(t-meet)/turns[i];
 return [Math.sin(ang)*A*radii[i],-Math.cos(ang)*B*radii[i]]
}
function planet(i,x,y,r,hot){
 const c=colors[i],len=Math.hypot(x,y),lx=-x/len,ly=-y/len;
 halo(x,y,r*(3.3+hot*1.8),c,.32+.52*hot);
 if(i===4){
   g.save();g.translate(x,y);g.rotate(-.29);
   for(let j=0;j<4;j++){g.beginPath();g.ellipse(0,0,r*(1.56+.15*j),r*(.41+.034*j),0,0,tau);
   g.strokeStyle=['#fcd8a88a','#ffe7b5eb','#fee2aebb','#ffe0af70'][j];g.lineWidth=r*.08;g.stroke()}g.restore()
 }
 let a=g.createRadialGradient(x+lx*r*.76,y+ly*r*.76,0,x+lx*r*.4,y+ly*r*.4,r*1.44);
 a.addColorStop(0,'#fffdf2');a.addColorStop(.34,c);a.addColorStop(.63,c+'c9');a.addColorStop(1,'#0c142d');
 dot(x,y,r,'#121a2b');dot(x,y,r,a);
 g.save();g.translate(x,y);g.rotate(-.29);g.beginPath();g.arc(0,0,r,0,tau);g.clip();
 if(i===2||i===4||i===3){
  for(let j=-7;j<=7;j++){
   let h=j*r/7;g.beginPath();g.moveTo(-r,h);g.quadraticCurveTo(r*.25,h+r*.22,r,h);
   g.strokeStyle=j%2?'#fff8e024':'#251c431c';g.lineWidth=r*(j%3?.08:.17);g.stroke()
  }
 }
 if(i===4){g.beginPath();g.ellipse(0,0,r*1.75,r*.46,0,0,Math.PI);g.lineWidth=.137*r;g.strokeStyle='#ffe4bcee';g.stroke()}
 g.restore();stroke(x,y,r,c+'9c',.8);
 if(hot>.02){g.save();g.globalAlpha=hot;stroke(x,y,r*(1+2.7*(1-hot)),c);sparkle(x,y,r*1.5*hot,'#fffcea');g.restore()}
}
function paint(t,now){
 skyTime=now;g.clearRect(0,0,W,H);
 const fx=now-celebrate,light=fx>=0&&fx<8?Math.exp(-fx*.45):0;
 for(let [x,y,r,a] of stars){
   g.globalAlpha=.47+.28*Math.sin(now*(.4+r)+a);
   if(r>.92){halo(x*W,y*H,11,'#ffe8b0',.25);sparkle(x*W,y*H,2.25+2.4*r,'#ffeccb')}
   else dot(x*W,y*H,.35+.83*r,'#d9efff')
 }
 g.globalAlpha=1;
 g.save();g.translate(CX,CY);g.rotate(tilt);
 // Fine dust belt between the two slow voices
 for(let [a,d,r,b] of dust){let ph=a+(reduced?0:now*.008);g.globalAlpha=.17+.44*b;dot(A*d*Math.cos(ph),B*d*Math.sin(ph),r*Math.max(.75,U),'#f6dab5')}
 g.globalAlpha=1;
 const u=Math.max(.66,U), top=-B-14*u;
 let ray=g.createLinearGradient(0,0,0,top);ray.addColorStop(0,'#ffdc8980');ray.addColorStop(1,'#ffebbae0');
 g.beginPath();g.moveTo(0,0);g.lineTo(0,top);g.strokeStyle=ray;g.lineWidth=1+light*2;g.stroke();
 halo(0,top,22*u,'#ffd076',.65);sparkle(0,top,10*u,'#fff2c4');
 if(light>.01){halo(0,top,92*u,'#fff2b4',light*.9);sparkle(0,top,(10+light*22)*u,'#fff2c4')}
 for(let i=5;i>=0;i--){
   let d=radii[i],ang=tau*(t-meet)/turns[i]-tau/4,c=colors[i],k=Math.max(0,1-(now-flashes[i])/1.5);
   g.lineWidth=.9;g.strokeStyle='#ffebcc66';g.beginPath();g.ellipse(0,0,A*d,B*d,0,0,tau);g.stroke();
   if(k>0){g.globalAlpha=k*.77;g.lineWidth=1.4;g.strokeStyle=c;g.stroke();g.globalAlpha=1}
   dot(0,-B*d,1.85*u,'#ffe5ae');
   g.lineWidth=1.6*u;g.strokeStyle=c;
   for(let j=0;j<36;j++){g.globalAlpha=.94*((36-j)/36)**2;g.beginPath();g.ellipse(0,0,A*d,B*d,0,ang-(j+1)*.044,ang-j*.044+.003);g.stroke()}
   g.globalAlpha=1;
   const [x,y]=point(i,t);coords[i]=[CX+x*Math.cos(tilt)-y*Math.sin(tilt),CY+y*Math.cos(tilt)+x*Math.sin(tilt)];
   let r=[6.2,10.3,13,11,16,12.8][i]*u*(1+.1*y/B);
   planet(i,x,y,r,k)
 }
 let sun=U*21+4;
 g.globalCompositeOperation='lighter';
 halo(0,0,sun*5.4,'#ff8b32',.32+.05*Math.sin(now*1.8)+light*.4);
 halo(0,0,sun*2.34,'#ffb030',.95);
 for(let [a,b,r] of specks){
   let d=(1.06+b*1.04)*sun;g.globalAlpha=.18+r*.52;dot(d*Math.cos(a+now*.04),d*Math.sin(a+now*.04),r*.96,'#ffcc68')
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 let fire=g.createRadialGradient(0,0,0,0,0,sun);fire.addColorStop(0,'#ffffef');fire.addColorStop(.81,'#fff5bd');fire.addColorStop(1,'#ffca63');
 dot(0,0,sun,fire);stroke(0,0,sun*1.14,'#ffe2a275',.8);stroke(0,0,sun*1.28,'#ffdb813a',.7);
 if(!reduced && light>.02){
  for(let [a,b,r] of specks){
   let d=fx*(34+95*b);g.globalAlpha=light;dot(d*Math.cos(a),d*Math.sin(a),1.7*r,'#ffeabc')
  }
 }
 g.restore();g.globalAlpha=1;
 for(let j=ripples.length-1;j>=0;j--){
   let p=ripples[j],age=now-p.t;
   if(age>1.8){ripples.splice(j,1);continue}
   g.globalAlpha=(1-age/1.8)**2;halo(p.x,p.y,36,p.c,.7);sparkle(p.x,p.y,13,p.c);
   stroke(p.x,p.y,7+age*38,p.c);g.globalAlpha=1
 }
}
function pick(x,y){
 const dx=x-CX,dy=y-CY,rx=dx*Math.cos(tilt)+dy*Math.sin(tilt),ry=dy*Math.cos(tilt)-dx*Math.sin(tilt);
 const q=Math.hypot(rx/A,ry/B);let best=0;
 for(let i=0;i<6;i++){
  if(coords[i]&&Math.hypot(coords[i][0]-x,coords[i][1]-y)<19)return i;
  if(Math.abs(radii[i]-q)<Math.abs(radii[best]-q))best=i;
 }
 return best;
}
