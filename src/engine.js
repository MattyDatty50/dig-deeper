const W=1280,H=800,D=2,cv=document.getElementById('c');cv.width=W*D;cv.height=H*D;
const main=cv.getContext('2d');let g=main;g.scale(D,D);
let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+rn()*(b-a),pick=a=>a[rn()*a.length|0];
const el=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const bx=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const pa=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const ln=(d,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d))};
const lg=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const rg=(x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const at=(x,y,s,r,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,Math.abs(s));f();g.restore()};
function blob(cx,cy,a,b,seed,k=1,n=90){const p=new Path2D();for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,q=k*(1+.03*Math.sin(t*5+seed)+.022*Math.sin(t*9+seed*2)+.03*Math.sin(t*3+seed*3));p.lineTo(cx+Math.cos(t)*a*q,cy+Math.sin(t)*b*q)}return p}
function speck(clip,n,cols,r0,r1,a,sq=.45){g.save();if(clip)g.clip(clip);for(let i=0;i<n;i++){g.globalAlpha=a*rr(.3,1);el(rr(0,W),rr(0,H),rr(r0,r1),rr(r0,r1)*sq,pick(cols))}g.restore();g.globalAlpha=1}
function blur(px,f){g.save();g.filter=`blur(${px*D}px)`;f();g.restore()}
/* ---- lit objects: outline, directional shading and a cast shadow for everything ---- */
let O=[],TH;const obj=(x,y,s,fn,o={})=>O.push({x,y,s,fn,...o});
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function render(){O.sort((a,b)=>(a.z??a.y)-(b.z??b.y));const imgs=O.map(o=>{const R=o.R||110,k=D*o.s,w=Math.ceil(R*2*k),h=Math.ceil(R*2.5*k),c=mk(w,h),x=c.getContext('2d');
  x.setTransform(k*(o.f?-1:1),0,0,k,w/2,R*2.2*k);g=x;o.fn();
  const L=TH.sun?{x:-.7,y:-.7}:(()=>{const dx=TH.heart[0]-o.x,dy=TH.heart[1]-o.y,d=Math.hypot(dx,dy)||1;return d<30?{x:-.5,y:-.5}:{x:dx/d,y:dy/d}})();
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';
  const cx=w/2,cy=h*.66,q=Math.min(R*.5,(o.sz||30))*k,gr=x.createLinearGradient(cx+L.x*q,cy+L.y*q*.6-q*.5,cx-L.x*q,cy-L.y*q*.6+q*.4);
  gr.addColorStop(0,TH.lit);gr.addColorStop(.42,'rgba(0,0,0,0)');gr.addColorStop(1,TH.dark);x.fillStyle=gr;if(!o.flat)x.fillRect(0,0,w,h);
  const u=mk(w,h),y=u.getContext('2d'),r=(o.ol??1.5)*D;for(let i=0;i<14;i++)y.drawImage(c,Math.cos(i/14*6.283)*r,Math.sin(i/14*6.283)*r);y.globalCompositeOperation='source-in';y.fillStyle=TH.line;y.fillRect(0,0,w,h);
  const sil=mk(w,h),z=sil.getContext('2d');z.drawImage(c,0,0);z.globalCompositeOperation='source-in';z.fillStyle=TH.shadow;z.fillRect(0,0,w,h);
  return{o,c,u,sil,w,h,R,k,L}});g=main;
 for(const i of imgs){const{o,L}=i;if(o.nosh)continue;const v=TH.sun?{x:.62,y:.3}:{x:-L.x,y:-L.y},ln_=TH.sun?.75:.5;let dy=v.y*ln_;if(Math.abs(dy)<.2)dy=dy<0?-.2:.2;
  g.save();g.globalAlpha=TH.sa;g.filter=`blur(${2.2*D}px)`;g.translate(o.x,o.y);g.transform(1,0,-v.x*ln_,-dy,0,0);g.drawImage(i.sil,-i.w/2/D,-i.R*2.2*o.s,i.w/D,i.h/D);g.restore();
  blur(3,()=>{g.globalAlpha=.5;el(o.x,o.y+1,(o.sw||17)*o.s,(o.sw||17)*o.s*.36,TH.shadow)})}
 for(const i of imgs){const{o}=i;g.save();if(o.a)g.globalAlpha=o.a;g.drawImage(i.u,o.x-i.w/2/D,o.y-i.R*2.2*o.s,i.w/D,i.h/D);g.drawImage(i.c,o.x-i.w/2/D,o.y-i.R*2.2*o.s,i.w/D,i.h/D);g.restore()}O=[]}
function night(col,a,lights){const c=mk(W,H),x=c.getContext('2d');x.fillStyle=col;x.globalAlpha=a;x.fillRect(0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='destination-out';
 for(const[X,Y,r,k]of lights){const q=x.createRadialGradient(X,Y,r*.1,X,Y,r);q.addColorStop(0,`rgba(0,0,0,${k})`);q.addColorStop(.5,`rgba(0,0,0,${k*.72})`);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(X-r,Y-r,r*2,r*2)}
 g.save();g.globalCompositeOperation='multiply';g.drawImage(c,0,0,W,H);g.restore();
 g.save();g.globalCompositeOperation='screen';for(const[X,Y,r,k,cl]of lights){g.fillStyle=rg(X,Y,r*.8,(cl||'rgba(255,150,60,')+(.2*k)+')',(cl||'rgba(255,150,60,')+(.1*k)+')',(cl||'rgba(255,150,60,')+'0)');g.fillRect(X-r,Y-r,r*2,r*2)}g.restore()}
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;g.fillStyle=rg(x,y,r,c,'rgba(0,0,0,0)');g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const vig=(c)=>{const q=g.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,W*.68);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,c);g.fillStyle=q;g.fillRect(0,0,W,H)};
const tx=(s,x,y,z,c,al='center',w=800)=>{g.font=`${w} ${z}px Nunito`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
/* ---- things ---- */
const flame=(x,y,s,c=['#f0501c','#ff9428','#ffe27a'])=>{[[13,34,c[0]],[9,24,c[1]],[4.5,14,c[2]]].forEach(([w,h,k])=>at(x,y,s,0,()=>pa(`M${-w} 0Q${-w*1.25} ${-h*.45} ${-w*.25} ${-h*.62}Q${-w*.1} ${-h*.85} ${w*.12} ${-h}Q${w*.2} ${-h*.72} ${w*.75} ${-h*.5}Q${w*1.3} ${-h*.25} ${w} 0Q0 ${h*.16} ${-w} 0Z`,k)))};
const log=(x,y,l=26,t=9)=>{bx(x-l/2,y-t/2,l,t,t/2,lg(0,y-t/2,0,y+t/2,'#b07a48','#7c4c28'));el(x+l/2-t*.28,y,t*.34,t*.5,'#e8c493');el(x+l/2-t*.28,y,t*.17,t*.26,'#b98a57')};
const I={log:(x,y)=>log(x,y),
 meat:(x,y)=>{el(x,y,12,7,'#8c3a24');el(x-2,y-2,9,4,'#c4653c');bx(x+9,y-2,9,4,2,'#f6ead6')},
 jar:(x,y)=>{bx(x-8,y-10,16,17,5,'#bfe8dcbb');for(const[a,b]of[[-3,-3],[3,1],[-1,3],[4,-5]])el(x+a,y+b,2.1,2.1,'#fff27a');bx(x-7,y-14,14,5,2,'#8a5a34')},
 mush:(x,y)=>{bx(x-4,y-3,8,9,3,'#f1e2c2');pa(`M${x-12} ${y-2}Q${x-10} ${y-14} ${x} ${y-14}Q${x+10} ${y-14} ${x+12} ${y-2}Z`,'#c8503a');el(x-4,y-8,2.4,2,'#ffe9d0');el(x+4,y-6,2,1.6,'#ffe9d0')},
 melon:(x,y)=>{el(x,y-1,12,10,'#3f8f4c');ln(`M${x-6} ${y-9}Q${x-9} ${y} ${x-5} ${y+7}M${x+1} ${y-10}V${y+8}M${x+7} ${y-8}Q${x+9} ${y} ${x+6} ${y+6}`,'#2a6a38',2)},
 pail:(x,y)=>{pa(`M${x-10} ${y-9}H${x+10}L${x+7} ${y+7}H${x-7}Z`,'#b5733c');bx(x-10,y-5,20,3,0,'#6f4a30');el(x,y-9,10,3.4,'#7fdcf0')}};
const bowl=(x,y,c='#d9583a')=>{pa(`M${x-12} ${y-2}H${x+12}Q${x+10} ${y+9} ${x} ${y+9}Q${x-10} ${y+9} ${x-12} ${y-2}Z`,c);el(x,y-2,12,3.6,'#f3c26e')};
/* chunky person; k: coat,hat,scarf,style,stack,tool */
function man(k={}){return()=>{const c=k.coat||'#d9532c',h=k.hat||'#7a3f25',st=k.st||'fur';
 bx(-10,-10,8,11,3,'#3b2a22');bx(2,-10,8,11,3,'#3b2a22');
 if(k.stack){const[n,i]=k.stack;bx(-26,-34,7,26,3,'#6b4527');for(let j=0;j<n;j++)I[i](-26,-14-j*(i==='log'?8.4:i==='meat'?11:i==='jar'?18:16))}
 pa('M-15 -8Q-18 -34 -8 -39H8Q18 -34 15 -8Q0 -3 -15 -8Z',c);pa('M-15 -8Q-18 -34 -8 -39H-2Q-8 -24 -5 -5Q-11 -6 -15 -8Z','#ffffff22');
 if(st==='fur')bx(-16,-12,32,6,3,'#fbf3e6');bx(-15,-22,30,5,1,'#4a2d1c');bx(-3,-23,7,7,1.5,'#f1c04a');
 if(k.apron){pa('M-9 -33H9L11 -8Q0 -4 -11 -8Z','#fff6e6')}
 bx(-19,-33,8,19,4,c);el(-15,-14,4.4,4.4,'#efbd95');
 at(15,-31,1,k.tool?-.7:0,()=>{bx(-4,0,8,19,4,c);el(0,19,4.4,4.4,'#efbd95')});
 el(0,-49,14.5,13.5,'#f4c7a0');el(8,-45,3.4,2.3,'#e8906f88');el(-5,-45,3.4,2.3,'#e8906f88');el(-2.5,-50,1.9,2.6,'#2b1b14');el(6.5,-50,1.9,2.6,'#2b1b14');
 if(k.beard){pa('M-13 -47Q-12 -31 2 -30Q15 -32 14 -47Q8 -42 2 -43Q-5 -42 -13 -47Z','#f7f2ea')}else ln('M-.5 -43Q2 -41 4.5 -43','#8a4a34',1.6);
 if(k.scarf)bx(-13,-40,27,7,3.5,k.scarf);
 if(st==='fur'){pa('M-15 -54Q-15 -72 0 -72Q15 -72 15 -54Z',h);bx(-17,-59,34,8,4,'#fbf3e6');el(0,-73,5.4,5.4,'#fbf3e6')}
 if(st==='rain'){pa('M-13 -56Q-12 -74 0 -74Q12 -74 13 -56Z',h);pa('M-22 -54Q0 -64 22 -54Q0 -48 -22 -54Z',h);bx(-13,-60,26,4,2,'#00000030')}
 if(st==='turban'){el(0,-61,16,9.5,h);ln('M-13 -58Q0 -72 14 -62M-14 -63Q-2 -58 13 -57','#00000026',3);el(3,-63,3.6,3.6,'#f1c04a');pa('M-15 -58Q-23 -46 -19 -36L-11 -42Z',h)}
 if(st==='straw'){el(0,-58,23,7.5,'#e3b75e');pa('M-12 -59Q-11 -74 0 -74Q11 -74 12 -59Z','#efc873');bx(-12,-63,24,4,1,'#b5502f')}
 if(st==='chef'){bx(-11,-66,22,11,3,'#fff');el(-7,-68,8,7,'#fff');el(7,-68,8,7,'#fff');el(0,-71,8,7,'#fff')}
 if(k.tool==='axe')at(28,-22,1,.35,()=>{bx(-2,-24,4,38,2,'#8a5a34');pa('M0 -25Q16 -30 17 -14Q8 -12 0 -13Z','#d5dee5');pa('M11 -27Q18 -26 17 -14L14 -14Q15 -22 11 -27Z','#fff')});
 if(k.tool==='net')at(28,-24,1,.3,()=>{bx(-2,-16,4,34,2,'#8a5a34');g.globalAlpha=.7;pa('M-13 -26Q0 -2 13 -26Z','#e9f6e8');g.globalAlpha=1;ln('M-13 -26Q0 -36 13 -26Q0 -20 -13 -26','#c9a46a',3)});
 if(k.tool==='spear')at(26,-26,1,.12,()=>{bx(-1.8,-30,3.6,56,2,'#8a5a34');pa('M-6 -30L0 -46L6 -30Z','#dfe7ec')});
 if(k.tool==='pick')at(28,-22,1,.4,()=>{bx(-2,-22,4,38,2,'#8a5a34');ln('M-14 -17Q0 -29 15 -16','#c6d0d8',5)});
}}
const snowcap=(d)=>pa(d,'#f6fbff');
function hut(o={}){return()=>{const c=o.c||'#9a6238',r=o.r||'#5d3524';
 bx(-46,-8,92,10,3,'#7f8a93');bx(-42,-50,84,46,4,lg(0,-50,0,-4,c,o.c2||'#74452a'));for(let y=-42;y<-6;y+=10)bx(-42,y,84,2,0,'#0000001e');
 bx(-11,-34,22,30,4,'#4a2b1b');bx(-8,-31,16,27,3,'#6f4227');el(5,-17,1.8,1.8,'#f1c04a');
 for(const x of[-34,18]){bx(x,-35,16,15,3,'#4a2b1b');bx(x+2,-33,12,11,2,'#ffd878');bx(x+7,-33,2,11,0,'#4a2b1b')}
 bx(20,-104,13,26,2,'#77818a');pa('M-58 -46L-36 -92Q0 -104 36 -92L58 -46Q0 -56 -58 -46Z',lg(0,-100,0,-46,r,'#3a2018'));
 for(let i=-4;i<=4;i++)ln(`M${i*8} -96L${i*12.5} -51`,'#00000022',2);
 if(o.snow){snowcap('M-60 -47L-37 -95Q0 -110 37 -95L60 -47Q52 -40 44 -52Q34 -64 24 -58Q14 -52 4 -62Q-8 -72 -20 -60Q-30 -50 -40 -56Q-50 -58 -54 -44Z');bx(18,-108,17,7,3.5,'#f6fbff')}
 if(o.moss)pa('M-54 -54L-36 -92Q0 -104 30 -94Q20 -80 6 -86Q-8 -92 -18 -78Q-28 -66 -38 -70Q-48 -72 -54 -54Z','#6d9a4a');
 if(o.sign)o.sign()}}
function tower(o={}){return()=>{for(const x of[-24,16])bx(x,-78,8,80,2,lg(x,0,x+8,0,'#9a6a40','#6b4527'));ln('M-20 -14L20 -58M20 -14L-20 -58','#7c5030',5);bx(-34,-92,68,16,4,lg(0,-92,0,-76,'#b58150','#8a5a34'));for(let i=-3;i<4;i++)bx(i*10-3.5,-110,7,20,2,'#a06c40');
 if(o.snow)bx(-36,-95,72,6,3,'#f6fbff');
 if(o.bow){ln('M-20 -112Q0 -134 20 -112','#4a2b1b',5);ln('M-20 -112H20','#efe3c8',1.5);bx(-2,-136,4,34,2,'#d9c08c')}
 else{bx(-13,-116,26,14,5,'#4c5660');flame(0,-112,1,o.fc)}}}
const stake=(sn)=>()=>{bx(-7,-46,14,48,2,lg(-7,0,7,0,'#a87245','#6f4528'));pa('M-7 -45L0 -57L7 -45Z','#c08a58');if(sn)pa('M-7 -46L0 -59L7 -46Q3 -42 0 -46Q-3 -42 -7 -46Z','#f6fbff');bx(-8,-26,16,5,1,'#4a2b1b')};
function wall(cx,cy,a,b,t0,t1,sn){const n=Math.round(Math.abs(t1-t0)*Math.max(a,b)/15);for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;obj(cx+Math.cos(t)*a,cy+Math.sin(t)*b,1,stake(sn),{sw:9,sz:12,ol:1.1})}}
const pine=(sn=1,c=['#2f6b57','#235443','#1a4236'])=>()=>{bx(-6,-14,12,16,2,'#5b3a26');[[40,-10,44],[33,-38,40],[25,-63,36],[16,-86,32]].forEach(([w,y,h],i)=>{pa(`M${-w} ${y}Q${-w*.45} ${y-h*.4} 0 ${y-h}Q${w*.45} ${y-h*.4} ${w} ${y}Q${w*.6} ${y+7} ${w*.35} ${y+1}Q0 ${y+11} ${-w*.35} ${y+1}Q${-w*.6} ${y+7} ${-w} ${y}Z`,lg(-w,0,w,0,c[0],c[1],c[2]));if(sn)pa(`M${-w*.98} ${y-1}Q${-w*.45} ${y-h*.42} 0 ${y-h-1}Q${w*.2} ${y-h*.6} ${w*.42} ${y-h*.42}Q${w*.1} ${y-h*.5} ${-w*.1} ${y-h*.3}Q${-w*.4} ${y-h*.42} ${-w*.52} ${y-h*.14}Q${-w*.75} ${y-h*.2} ${-w*.98} ${y-1}Z`,'#eff7fc')})};
const palm=(s=1)=>()=>{ln('M0 0Q-8 -50 10 -104','#8a5a34',13);ln('M-3 -4Q-11 -50 7 -102','#b5804e',5);for(let i=0;i<8;i++)ln(`M${-9+i*.9+(i>4?(i-4)*2:0)} ${-10-i*12}l11 3`,'#6b4325',2);
 [[-1,-.5,60],[-1,.1,62],[-.7,-1,48],[1,-.5,60],[1,.1,62],[.6,-1,50],[.2,.5,40]].forEach(([dx,dy,l],i)=>{const x=10+dx*l,y=-106+dy*l*.55;pa(`M10 -108Q${10+dx*l*.5} ${-108+dy*l*.3-26} ${x} ${y+16}Q${10+dx*l*.45} ${-98+dy*l*.3-8} 10 -100Z`,i%2?'#3f8f4c':'#58ab58')});el(4,-98,6,6,'#8a4f2a');el(15,-97,6,6,'#73401f')};
const gnarl=()=>{pa('M-20 2Q-8 -10 -11 -40Q-14 -66 -34 -84L-28 -90Q-10 -78 -6 -66Q-4 -92 -18 -114L-10 -118Q4 -100 6 -76Q16 -92 36 -96L38 -88Q18 -80 13 -52Q9 -14 22 2Q8 -4 0 0Q-8 -4 -20 2Z',lg(-20,0,20,0,'#6a5a4a','#3d322b'));for(const[x,y,a,b,c]of[[-34,-94,28,17,'#4c7f56'],[-10,-122,32,20,'#5b9460'],[34,-102,27,17,'#447450'],[8,-108,24,14,'#6ba66a']])el(x,y,a,b,c);for(const x of[-48,-28,-8,22,44])ln(`M${x} -92q-3 14 1 ${18+Math.abs(x)%13}`,'#7fae6c',2.5)};
function stall(c,items,sn){return()=>{bx(-46,-80,7,82,2,'#5d3a22');bx(39,-80,7,82,2,'#5d3a22');bx(-42,-62,84,40,0,'#2e1d1499');bx(-52,-28,104,30,5,lg(0,-28,0,2,'#a06a40','#75472a'));for(let i=0;i<6;i++)bx(-50+i*17,-22,15,22,2,'#00000012');bx(-56,-35,112,10,4,'#c99360');items();
 for(let i=0;i<7;i++){g.fillStyle=i%2?'#fff3de':c;g.beginPath();g.moveTo(-50+i*14.3,-98);g.lineTo(-50+(i+1)*14.3,-98);g.lineTo(-58+(i+1)*16.6,-72);g.arc(-58+(i+.5)*16.6,-72,8.3,0,Math.PI);g.closePath();g.fill()}bx(-52,-104,104,9,4,sn?'#f6fbff':'#8a5a34')}}
const coins=(r,n)=>()=>{for(let c=0;c<r;c++)for(let j=0;j<n-(c*2)%3;j++){el(-14+c*14,-3-j*4.4,8.4,4.2,'#b77a12');el(-14+c*14,-4.6-j*4.4,8.4,4.2,'#ffd35c')}};
const pile=(k)=>()=>{for(const[x,y]of[[-15,-4],[15,-4],[0,-4],[-8,-13],[8,-13],[0,-22]])I[k](x,y)};
/* upgrade plot: ground plate + signpost */
function pad(x,y,name,cost,icon,o={}){g.save();blur(3,()=>{g.globalAlpha=.4;el(x+3,y+7,42,17,TH.shadow)});g.restore();el(x,y+2,42,17.5,TH.pad[2]);el(x,y-1,42,17.5,TH.pad[1]);el(x,y-1,36,14,TH.pad[0]);
 g.save();g.strokeStyle='#ffd35c';g.lineWidth=4;g.lineCap='round';g.beginPath();g.ellipse(x,y-1,39,15.8,0,-1.6,-1.6+6.28*(o.p||0));if(o.p)g.stroke();g.restore();
 obj(x,y-2,1,()=>{bx(-3,-24,6,24,2,'#5b3a26');bx(-29,-78,58,58,7,lg(0,-78,0,-20,'#c39058','#9a6638'));bx(-29,-60,58,1.6,0,'#0002');bx(-29,-42,58,1.6,0,'#0002');at(0,-54,o.is||.52,0,icon);if(TH.snow)pa('M-31 -76Q-30 -84 -20 -83Q0 -87 20 -83Q31 -84 31 -76Q24 -72 16 -77Q2 -73 -10 -77Q-22 -72 -31 -76Z','#f6fbff')},{sw:12,sz:30,ol:1.4});
 LB.push(()=>{bx(x-26,y-41,52,17,8.5,'#2b1a10dd');el(x-15,y-32.5,5,5,'#ffd35c');el(x-15,y-32.5,2.6,2.6,'#e0a52c');tx(cost,x+6,y-32,13,'#fff3d6');const w=(g.font='800 13px Nunito',g.measureText(name).width)+16;bx(x-w/2,y+7,w,18,9,'#2b1a10cc');tx(name,x,y+16.5,13,'#fff6e2')})}
let LB=[];const labels=()=>{LB.forEach(f=>f());LB=[]};
function order(x,y,n,k,p){LB.push(()=>{g.save();g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=3;bx(x,y,56,28,14,'#fffaf0');g.restore();pa(`M${x+5} ${y+18}L${x-6} ${y+27}L${x+15} ${y+26}Z`,'#fffaf0');at(x+18,y+15,.8,0,()=>k==='bowl'?bowl(0,0):I[k](0,0));tx(n,x+43,y+15,17,'#33210f');bx(x+5,y+32,46,6,3,'#2b1a1099');bx(x+5,y+32,46*p,6,3,p>.5?'#6fc46a':p>.25?'#f3b03c':'#e8513a')})}
const hp=(x,y,w,p,c='#e8513a')=>LB.push(()=>{bx(x-w/2-1.5,y-1.5,w+3,8,4,'#1b1210cc');bx(x-w/2,y,w*p,5,2.5,c)});
const pop=(s,x,y,c='#fff')=>LB.push(()=>{g.font='900 20px Nunito';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#2b1a10';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)});
const arc=(x0,y0,x1,y1,h,f,n=4)=>LB.unshift(()=>{for(let i=1;i<=n;i++){const t=i/(n+1);f(x0+(x1-x0)*t,y0+(y1-y0)*t-Math.sin(t*Math.PI)*h)}});
const ic={axe:()=>at(-2,6,1.6,.4,()=>{bx(-2.5,-20,5,42,2,'#6b4527');pa('M0 -24Q20 -30 20 -10Q9 -8 0 -10Z','#e4ecf1')}),pack:()=>{bx(-17,-20,34,42,11,'#d9782f');bx(-17,-20,34,18,9,'#b85e20');bx(-5,-6,10,10,2,'#ffd35c');bx(-11,8,22,10,4,'#b85e20')},boot:()=>{for(const x of[-22,3])pa(`M${x} -20H${x+13}V8Q${x+24} 8 ${x+24} 19H${x}Z`,'#7a4426')},coat:()=>{pa('M-24 -14L-9 -22H9L24 -14L18 2L14 0V22H-14V0L-18 2Z','#d9532c');bx(-14,16,28,7,3,'#fff6e6')},tower:()=>at(0,42,.62,0,tower({})),bow:()=>at(0,46,.62,0,tower({bow:1})),man:k=>()=>at(0,44,1.02,0,man(k)),hut:()=>at(0,38,.62,0,hut({}))};
