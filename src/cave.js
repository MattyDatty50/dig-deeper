/* side-on cave: rooms are unioned into a mask, then rock, rim, crust and back wall are built from it */
const M=mk(W*D,H*D),mc=M.getContext('2d');mc.scale(D,D);
function room(x,f,w,h,j=9){const p=new Path2D(),n=Math.max(8,w/22|0);p.moveTo(x-w/2,f);for(let i=0;i<=n;i++){const t=Math.PI*(1-i/n),c=Math.cos(t),s=Math.sin(t);p.lineTo(x+Math.sign(c)*Math.pow(Math.abs(c),.55)*w/2+rr(-j,j)*.6,Math.min(f,f-Math.pow(s,.5)*h+rr(-j,j)))}p.lineTo(x+w/2,f);p.closePath();mc.fillStyle='#fff';mc.fill(p)}
function shaft(x,y0,y1,w){const p=new Path2D();const L=[],R=[];for(let y=y0;y<=y1;y+=22){L.push([x-w/2+rr(-6,6),y]);R.push([x+w/2+rr(-6,6),y])}[...L,...R.reverse()].forEach(q=>p.lineTo(...q));mc.fillStyle='#fff';mc.fill(p)}
const tint=(src,c,r=0,dx=0,dy=0)=>{const a=mk(W*D,H*D),x=a.getContext('2d');if(r)for(let i=0;i<24;i++)x.drawImage(src,Math.cos(i/24*6.283)*r*D+dx*D,Math.sin(i/24*6.283)*r*D+dy*D);else x.drawImage(src,dx*D,dy*D);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,W*D,H*D);return a};
const put=c=>g.drawImage(c,0,0,W,H);
const chunk=(x,y,r,c,hi)=>{const p=new Path2D(),q=new Path2D(),n=7,o=rr(0,6);const P=[];for(let i=0;i<n;i++){const a=o+i/n*6.283,k=r*rr(.8,1.1);P.push([x+Math.cos(a)*k,y+Math.sin(a)*k*.78])}P.forEach(v=>p.lineTo(...v));p.closePath();g.fillStyle=c;g.fill(p);P.forEach(v=>q.lineTo(x-r*.1+(v[0]-x)*.68,y-r*.16+(v[1]-y)*.6));q.closePath();g.fillStyle=hi;g.fill(q)};
function rock(bands,o={}){let y=o.y0??-40;for(const[h,a,b,c,d]of bands){g.save();const p=new Path2D();p.moveTo(-9,H+9);p.lineTo(-9,y);for(let x=-9;x<=W+20;x+=26)p.lineTo(x,y+Math.sin(x*.011+y)*10+rr(-4,4));p.lineTo(W+9,H+9);p.closePath();g.fillStyle=lg(0,y,0,y+h,a,b);g.fill(p);if(y>0)g.strokeStyle='#00000040',g.lineWidth=7,g.stroke(p);g.clip(p);
  for(let i=0;i<h*.32;i++)chunk(rr(0,W),rr(y,y+h),rr(9,38),c,d);for(let i=0;i<h*.9;i++){g.globalAlpha=.5;el(rr(0,W),rr(y,y+h),rr(1.5,4),rr(1.2,3),pick([d,'#00000055']))}g.globalAlpha=1;g.restore();y+=h}}
function carve(o){put(tint(M,'rgba(0,0,0,.28)',22,0,5));put(tint(M,o.crust,9,0,7));put(tint(M,o.line,3.5,0,1));
 const b=mk(W*D,H*D),x=b.getContext('2d');const old=g;g=x;x.scale(D,D);x.fillStyle=lg(0,0,0,H,o.b0,o.b1);x.fillRect(0,0,W,H);for(let i=0;i<330;i++)chunk(rr(0,W),rr(0,H),rr(16,54),o.c0,o.c1);if(o.back)o.back();
 // inner shadow from the ceiling and walls
 const inv=mk(W*D,H*D),z=inv.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,W*D,H*D);z.globalCompositeOperation='destination-out';z.drawImage(M,0,0);x.save();x.filter=`blur(${16*D}px)`;x.globalAlpha=.85;x.drawImage(inv,0,10,W,H);x.restore();
 x.globalCompositeOperation='destination-in';x.drawImage(M,0,0,W,H);g=old;put(b)}
/* minerals */
const gem=(c)=>()=>{for(const[x,h,w,r]of[[-15,26,8,-.5],[14,30,9,.45],[-4,44,11,-.1],[6,24,7,.2]])at(x*.6,0,1,r,()=>{pa(`M${-w} 2L${-w} ${-h*.68}L0 ${-h}L${w} ${-h*.68}L${w} 2Z`,c[1]);pa(`M${-w} 2L${-w} ${-h*.68}L0 ${-h}L${-w*.15} ${-h*.6}L${-w*.15} 2Z`,c[0]);pa(`M${w*.5} 2V${-h*.62}L0 ${-h}L${w} ${-h*.68}V2Z`,c[2])})};
const G={blue:['#c9f7ff','#48c4f0','#1b7fc0'],pink:['#ffd9f2','#f06ab8','#a83286'],green:['#dcffd0','#5ed48a','#248a5c'],red:['#ffe0b8','#ff7a3c','#c23318']};
const ore=(c,h,s=1)=>()=>{for(const[x,y,r]of[[0,0,13],[-19,5,8],[17,8,9],[-7,-17,7],[14,-13,6]]){const p=new Path2D();for(let i=0;i<6;i++)p.lineTo(x*s+Math.cos(i*1.047+x)*r*s,y*s+Math.sin(i*1.047+x)*r*s*.85);p.closePath();g.fillStyle=c;g.fill(p);el(x*s-r*.25*s,y*s-r*.3*s,r*.45*s,r*.3*s,h)}};
const GOLD=['#eda92a','#fff0a0'],IRON=['#a9b7c4','#f0f7fb'],COPPER=['#d9743a','#ffc79a'];
/* people */
const drill=(l=1)=>{bx(-20,-9,30,20,6,lg(0,-9,0,11,'#ffc23f','#d97e16'));bx(-16,-13,18,5,2,'#5b3a26');bx(-12,9,7,13,3,'#5b3a26');el(-6,1,4.5,4.5,'#4a2618');bx(9,-11,8,24,3,'#5f6b76');pa('M17 -12L56 1L17 14Z',lg(0,-12,0,14,'#f4fafd','#8796a3'));ln('M24 -9L28 10M33 -6L36 7M42 -3L44 4','#56626d',2.6)};
const miner=(o={})=>()=>{const n=o.bag||0;
 if(n){const s=.7+n*.5;at(-19,-24,s,-.12,()=>{pa('M-24 8Q-30 -20 -12 -27H12Q28 -20 24 8Q20 21 0 21Q-20 21 -24 8Z',lg(-24,0,24,0,'#b9753a','#81492a'));pa('M-24 8Q-30 -20 -12 -27H-4Q-18 -12 -12 18Q-21 16 -24 8Z','#ffffff24');at(-8,-29,.42,0,gem(G.blue));at(9,-28,.4,0,ore(...GOLD));at(1,-31,.4,.2,gem(G.pink));bx(-15,-28,30,6,3,'#5b3a26');bx(-9,-6,17,14,3,'#6b4527');bx(-9,-6,17,5,2,'#8d5e36')})}
 man({coat:o.coat||'#e0562f',st:'none',scarf:o.scarf||'#ffd35c',beard:o.beard})();
 pa('M-16 -55Q-17 -76 0 -77Q17 -76 17 -55Z',o.hat||'#ffc531');pa('M-16 -55Q-17 -76 0 -77Q-10 -68 -9 -55Z','#ffffff55');bx(-19,-58,41,6,3,'#d98a18');bx(-3,-78,6,18,3,'#d98a18');el(11,-65,7.5,7.5,'#5f6b76');el(12.5,-65,5.4,5.4,'#fffbd6');
 if(o.drill)at(25,-25,(o.ds||1)*.9,o.dr||0,()=>{drill();el(-8,13,5,5,'#efbd95');el(-14,-9,5,5,'#efbd95')});
 if(o.lantern){ln('M17 -14V-6','#4a2618',2.5);bx(11,-7,13,16,4,'#5b3a26');bx(13,-4,9,10,2,'#ffe27a')}};
/* monsters */
const eye=(x,y,r,px=0)=>{el(x,y,r,r,'#fff8e4');el(x+px*r*.3,y+r*.1,r*.52,r*.62,'#23120f');el(x+px*r*.3-r*.16,y-r*.16,r*.18,r*.18,'#fff')};
const grub=(c=['#8b4fc0','#5a2a8c','#c79af0'],a=0)=>()=>{for(const x of[-22,-8,8,20])ln(`M${x} -8l${x>0?5:-5} 9`,'#3a1d52',6);pa('M-34 -10Q-34 -46 0 -48Q34 -46 34 -10Q30 -1 0 -1Q-30 -1 -34 -10Z',lg(0,-48,0,0,c[0],c[1]));for(const[x,y,r]of[[-20,-32,5],[-4,-40,6],[14,-38,4]])el(x,y,r,r*.7,c[2]);pa('M-14 -47L-9 -60L-3 -48ZM2 -48L8 -63L14 -46Z',c[2]);
 pa('M6 -20Q22 -12 36 -20Q34 -3 20 -3Q8 -4 6 -20Z','#2a0f22');for(const x of[11,18,25,31])pa(`M${x-3} -17l3 6l3 -6Z`,'#fff8e4');eye(12,-31,8,1);eye(28,-30,6.5,1);ln('M4 -42L17 -38M23 -37L34 -40','#3a1d52',4)};
const bat=(c='#4c5a9c')=>()=>{pa('M-8 -34Q-30 -62 -58 -46Q-46 -40 -48 -26Q-38 -32 -32 -20Q-24 -28 -10 -20ZM8 -34Q30 -62 58 -46Q46 -40 48 -26Q38 -32 32 -20Q24 -28 10 -20Z','#353f78');el(0,-28,17,16,c);pa('M-14 -38L-13 -56L-3 -43ZM14 -38L13 -56L3 -43Z',c);eye(-6,-30,6);eye(7,-30,6);pa('M-7 -20H8L5 -13L2 -20L-2 -20L-4 -13Z','#fff8e4')};
/* lift */
const cage=(o={})=>()=>{bx(-62,-6,124,14,4,lg(0,-6,0,8,'#b58150','#75472a'));bx(-62,-132,8,130,2,'#77828d');bx(54,-132,8,130,2,'#5d6771');pa('M-68 -130L-50 -152H50L68 -130Z',lg(0,-152,0,-130,'#e3553e','#a82f24'));bx(-68,-133,136,8,3,'#ffd07a');for(let i=0;i<5;i++)bx(-54+i*24,-32,4,30,1,'#77828d');bx(-56,-36,112,6,3,'#9aa6b1');bx(-7,-160,14,12,3,'#5d6771');ln('M0 -132V-122','#4a2618',3);bx(-7,-123,14,16,4,'#5b3a26');bx(-5,-120,10,10,2,'#ffe27a')};
const bell=()=>{bx(-3,-66,7,68,2,'#6b4527');bx(-3,-68,38,7,3,'#8a5a34');pa('M14 -40Q18 -44 18 -54Q18 -62 26 -62Q34 -62 34 -54Q34 -44 38 -40Z',lg(14,0,38,0,'#fff0a0','#c98318'));el(26,-38,4,4,'#6b4527');for(const s of[1,1.5])ln(`M${26-17*s} ${-58}q${-6*s} 9 0 18M${26+17*s} ${-58}q${6*s} 9 0 18`,'#fff3c4',2.5)};
const prop=(h=120)=>()=>{bx(-7,-h,14,h,2,lg(-7,0,7,0,'#a87245','#6f4528'));bx(-34,-h-6,68,13,3,'#8a5a34');ln(`M-24 ${-h+8}L-4 ${-h+30}M24 ${-h+8}L4 ${-h+30}`,'#6f4528',6)};
const sparks=(x,y,n,c)=>{for(let i=0;i<n;i++){const a=rr(-2.6,2.6)+Math.PI,d=rr(12,66);LB.push(()=>0);const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.8;ln(`M${X} ${Y}L${X+Math.cos(a)*rr(5,13)} ${Y+Math.sin(a)*9}`,pick(c),rr(2,4))}};
const cone=(x,y,a,l,w,c)=>{g.save();g.globalCompositeOperation='screen';g.translate(x,y);g.rotate(a);g.fillStyle=rg(0,0,l,c+'.62)',c+'.25)',c+'0)');g.beginPath();g.moveTo(0,-4);g.lineTo(l,-w);g.quadraticCurveTo(l*1.1,0,l,w);g.lineTo(0,4);g.fill();g.restore()};
const actor=(x,y,s,f,o={})=>obj(x,y,s,f,{nosh:1,ol:1.7,...o});
const feet=(x,y,w)=>{g.save();g.globalAlpha=.45;el(x,y+2,w,w*.2,'#000');g.restore()};
const bub=(s,x,y,c='#fffaf0',i='#33210f')=>LB.push(()=>{g.font='900 19px Nunito';const w=g.measureText(s).width+26;bx(x-w/2,y-17,w,34,15,c);pa(`M${x-8} ${y+14}L${x-2} ${y+27}L${x+9} ${y+14}Z`,c);tx(s,x,y+1,19,i,'center',900)});
