/* ---------- The Hollow: a huge open cave of floating islands ----------
 Gravity is weak here, so you fly from island to island. Updrafts lift you, rays carry you,
 and the cold mist at the bottom eats your air four times as fast. */
let rays=[],vents=[];
const MIST=(GH-15)*C,inHollow=()=>H.y>L5*C,inMist=()=>H.y>MIST+24,hollowK=y=>cl((y/C-L5)/(GH-L5),0,1);
function hollow(){rays=[];vents=[];const isl=[],hi=GH-19,put=(k,x,y,o={})=>things.push({k,x,y,vy:0,...o});
 for(let y=L5;y<GH;y++)for(let x=2;x<GW-2;x++){const i=id(x,y);OR[i]=LV[i]=0;T[i]=y>=GH-4?BED:0}
 for(let x=2;x<GW-2;x++){const c=Math.abs(x+.5-GW/2)<3.2?0:Math.round(1.6+Math.sin(x*.7)*1.1+R()*1.5),f=GH-7+Math.round(Math.sin(x*.45)*1.3+R());for(let y=L5;y<L5+c;y++)T[id(x,y)]=1;for(let y=f;y<GH-4;y++)T[id(x,y)]=1}
 // flat on top, rounded underneath
 const island=(cx,top,rx,d)=>{isl.push({cx,top,rx,d});for(let b=0;b<d;b++)for(let a=-rx;a<=rx;a++){const u=a/rx,v=b/d;if(u*u+v*v*.9<1-R()*.12&&cx+a>2&&cx+a<GW-3)T[id(cx+a,top+b)]=b&&R()<.05?2:1}},
  free=(cx,top,rx,d,m)=>!isl.some(o=>Math.abs(o.cx-cx)<o.rx+rx+m&&top<o.top+o.d+5&&o.top<top+d+5);
 island(GW/2,L5+11,8,5);
 {const cx=R()<.5?ri(11,15):ri(GW-16,GW-12);island(cx,ri(L5+28,hi-18),8,5);isl[1].ruin=1}
 for(let i=0,n=0;i<900&&n<27;i++){const rx=ri(3,7),d=ri(3,5),cx=ri(rx+3,GW-rx-4),top=ri(L5+9,hi);if(free(cx,top,rx,d,2)){island(cx,top,rx,d);n++}}
 // updrafts go where they cut through the least rock, and never through the ruin or the first island
 for(let n=0;n<4;n++){let best=null;for(let t=0;t<40;t++){const x=ri(5,GW-6),a=L5+ri(8,40),b=Math.min(GH-9,a+ri(38,60));if(vents.some(v=>Math.abs(v.x/C-x)<9)||isl.slice(0,2).some(o=>Math.abs(o.cx-x)<o.rx+3&&a<o.top+o.d+2&&b>o.top-8))continue;let s=0;for(let y=a;y<b;y++)for(let q=-2;q<2;q++)s+=T[id(x+q,y)]>0;if(!best||s<best.s)best={x,a,b,s}}
  if(best){for(let y=best.a;y<best.b;y++)for(let q=-2;q<2;q++)T[id(best.x+q,y)]=0;vents.push({x:best.x*C,y0:best.a*C,y1:best.b*C})}}
 // ore sits inside the islands. Deeper ones are richer
 const inside=(x,y)=>x>2&&x<GW-3&&T[id(x,y)]>0&&T[id(x,y)]!==BED,vein=(x,y,k,n)=>{for(;n--;){if(inside(x,y)){OR[id(x,y)]=k;T[id(x,y)]=1}R()<.6?x+=R()<.5?1:-1:y+=R()<.5?1:-1}};
 for(const o of isl){const d=hollowK(o.top*C);for(let n=1+Math.floor(o.rx/3);n--;){const q=R();vein(o.cx+ri(-o.rx+1,o.rx-1),o.top+ri(0,o.d-1),q<.32-d*.2?6:q<.6-d*.2?7:q<.93-d*.22?8:9,ri(2,4))}}
 for(let i=0;i<14;i++)vein(ri(4,GW-5),GH-ri(5,7),R()<.45?9:8,ri(3,5));
 // things stand on top
 let chests=1+(R()<.5?1:0);isl.forEach((o,i)=>{const y=o.top*C,s=mixUp([...Array(o.rx*2-1)].map((_,a)=>o.cx-o.rx+1+a).filter(x=>T[id(x,o.top)]&&T[id(x+1,o.top)])),at=()=>s.pop()*C+16;
  if(o.ruin){const own=RELICS.filter(r=>r.l===3&&!save.relics.includes(r.k)),relic=daily||!own.length?'':own[ri(0,own.length-1)].k,x=o.cx*C+16;for(let a=-6;a<=6;a++)T[id(o.cx+a,o.top)]=2,OR[id(o.cx+a,o.top)]=0;put('ruin',x,y,{l:3,relic,clue:''});if(!relic)put('chest',x,y-42,{still:1,l:3});return}
  if(!s.length)return;for(let k=i?ri(0,2):1;k--&&s.length;)put('gem',at(),y,{c:'star',v:GEMS.star.v,s:.8+R()*.25});if(s.length&&R()<.5)put('air',at(),y);if(i>1&&o.rx>4&&s.length&&chests-->0)put('chest',at(),y,{l:3});
  if(i&&R()<.55)for(let k=ri(1,3);k--&&s.length;)addVoid('moth',at(),y-8,false)});
 const open=(w,h)=>{for(let t=0;t<60;t++){const x=ri(5,GW-6)*C,y=ri(L5+20,GH-20)*C;if(!blocked(x,y+h/2,w,h)&&!vents.some(v=>Math.abs(v.x-x)<90))return[x,y]}};
 for(let i=0;i<7;i++){const p=open(60,120);if(p&&!things.some(t=>t.k==='ruin'&&Math.hypot(t.x-p[0],t.y-p[1])<260))addVoid('lurk',...p,false)}
 for(let i=0;i<7;i++){const p=open(40,60);if(p)addVoid('dart',...p,false)}
 for(let i=0;i<5;i++){const p=open(130,90);if(p)rays.push({vx:0,x:p[0],y:p[1],y0:p[1],f:R()<.5?1:-1,t:R()*9,dip:0})}}
function addVoid(k,x,y,awake){const m=addMon(k,x,y,awake),d=hollowK(y);Object.assign(m,{hollow:true,fire:false,low:false,big:false,c:3,hp:{moth:5+d*3,lurk:24+d*10,dart:12+d*6}[k]});m.max=m.hp;m.hx=x;m.hy=y;return m}
const HURT={moth:4,lurk:11,dart:12};

// weak gravity, updrafts and rays. Called from stepHero
const inVent=(x,y)=>vents.find(v=>Math.abs(v.x-x)<58&&y>v.y0&&y<v.y1);
function floatHero(dt,iy){H.vy=Math.min(270,H.vy+400*dt);if(inVent(H.x,H.y-20)&&iy<=0){H.vy+=(-330-H.vy)*Math.min(1,dt*5);H.boost=Math.min(1,H.boost+dt*1.6);if(!H.blown){H.blown=1;say('An updraft! Hold down to drop out of it.',false,3)}}}
function rideRay(dt,iy){if(iy>0||H.vy<-20)return false;for(const r of rays)if(Math.abs(r.x-H.x)<66&&H.y>r.y-32&&H.y<r.y+4){const nx=H.x+r.vx*dt,ny=r.y-16;if(!blocked(nx,ny,H.w,H.h)){H.x=nx;H.y=ny}H.vy=0;r.dip=1;if(!H.rode){H.rode=1;say('Rays don\'t mind a passenger.',false,3)}return true}return false}
function stepRays(dt){if(H.y<(L5-8)*C)return;for(const r of rays){r.t+=dt;r.dip=Math.max(0,r.dip-dt*2);const ahead=r.x+r.f*92;if(ahead<3*C||ahead>(GW-3)*C||blocked(ahead,r.y+18,10,44))r.f*=-1;r.vx=r.f*88;r.x+=r.vx*dt;r.y=r.y0+Math.sin(r.t*.9)*13+r.dip*7}}

/* creatures: moths steal from your bag, lurks pull you in, darts line up and shoot past */
const touching=(m,d)=>d<34&&H.hurt<=0&&!over&&!(lift&&lift.st==='up');
function stepVoid(m,dt){const dx=H.x-m.x,dy=H.y-26-m.y,dist=Math.hypot(dx,dy)||1;if(!m.awake&&dist>900)return;m.t+=dt;m.cd-=dt;m.cd2-=dt;m.hurt-=dt;const ux=dx/dist,uy=dy/dist,steer=(x,y,k=4)=>{m.vx+=(x-m.vx)*Math.min(1,dt*k);m.vy+=(y-m.vy)*Math.min(1,dt*k)};
 if(!m.awake){if(m.k!=='moth')m.y=m.hy+Math.sin(m.t*1.3)*7;if(!over&&dist<(m.k==='moth'?210:m.k==='lurk'?205:270)&&(m.k==='moth'||sees(m.x,m.y,H.x,H.y-26)))m.awake=true;return}
 if(m.k==='moth'){
  if(m.has){m.flee-=dt;steer(-ux*150,-uy*95-45,3);if(m.flee<=0){m.dead=true;m.has=null;float('gone',m.x,m.y-20,'#ffb09a')}}
  else if(dist<230&&sees(m.x,m.y,H.x,H.y-26)){steer(ux*178+Math.sin(m.t*8)*70,uy*178+Math.cos(m.t*7)*70,5)}else follow(m,dt,168,dx,dy,dist,0);
  move(m,dt,8,14);m.face=(m.has?-dx:dx)>0?1:-1;
  if(!m.has&&m.cd<=0&&touching(m,dist)){m.cd=1.5;hurtHero(HURT.moth*(1+(m.tough||0)*.5),Math.sign(dx)||1);const pool=H.bag.map((b,i)=>i).filter(i=>!/heart/.test(H.bag[i].n));if(pool.length){const it=H.bag.splice(pool[ri(0,pool.length-1)],1)[0];m.has=it;m.flee=6;float('stole '+it.n+'!',m.x,m.y-28,'#ffb09a');beep(900,.2,'triangle',.12,500);if(!H.robbed){H.robbed=1;say('That moth took some of your ore! Catch it before it gets away.',true,4)}}}}
 else if(m.k==='lurk'){const see=dist<250&&sees(m.x,m.y,H.x,H.y-26);m.pull=see&&!over;steer(see?ux*20:0,see?uy*20:Math.sin(m.t*1.3)*8,2);move(m,dt,20,40);
  if(m.pull&&!(lift&&lift.st==='up')){const f=(1-dist/290)*900*dt;H.vx-=ux*f;H.vy-=uy*f*.75;if(R()<.5)fx.push({x:H.x-ux*20,y:H.y-26-uy*20,vx:-ux*170,vy:-uy*170,l:.5,r:2+R()*2,c:'#b9a0ff',g:0})}
  if(m.cd<=0&&touching(m,dist-14)){m.cd=1.1;hurtHero(HURT.lurk,Math.sign(dx)||1)}if(dist>520)m.awake=false,m.hx=m.x,m.hy=m.y}
 else{ // dart
  if(m.stun>0){m.stun-=dt;m.vx=0;m.vy=0;if(m.stun<=0){m.cd2=.8;m.vx=-m.ax*90;m.vy=-m.ay*90}}
  else if(m.dash>0){m.dash-=dt;m.vx=m.ax*640;m.vy=m.ay*640;const c=move(m,dt,9,16);if(R()<.7)fx.push({x:m.x,y:m.y,vx:0,vy:0,l:.3,r:3,c:'#8ff0e0',g:0});if(c.hx||c.hy){m.dash=0;m.stun=1.5;shake=Math.max(shake,.12);beep(120,.12,'square',.1)}else if(m.dash<=0)m.cd2=2;if(touching(m,dist)){hurtHero(HURT.dart*(1+(m.tough||0)*.5),Math.sign(m.ax)||1);m.dash=0;m.cd2=1.6}return}
  else if(m.wind>0){m.wind-=dt;m.vx*=1-dt*6;m.vy*=1-dt*6;if(m.wind>.22){m.ax=ux;m.ay=uy;m.face=dx>0?1:-1}if(m.wind<=0&&!over){m.dash=.72;beep(1300,.16,'sawtooth',.06,-700)}}
  else{const v=dist<330&&sees(m.x,m.y,H.x,H.y-26);m.face=dx>0?1:-1;if(v){steer(dist<170?-ux*90:dist>270?ux*90:Math.sin(m.t*2)*50,dist<170?-uy*90:Math.cos(m.t*2)*40,3);if(m.cd2<=0){m.wind=.75;beep(1900,.1,'sine',.06)}}else follow(m,dt,125,dx,dy,dist,0);move(m,dt,9,16)}}}
// a robbed piece drops when its moth dies
function dropLoot(m){if(!m.has)return;const o=ORE.find(o=>o&&o.n===m.has.n);things.push({k:'ore',o:{...m.has,c:o?.c||G.star},x:m.x,y:m.y,vy:-60,s:1});m.has=null}
function voidWave(){const g=greed();if(mons.filter(m=>m.awake&&m.hollow).length>=(5+hollowK(H.y)*2+g*3)*gear('bell'))return;for(let i=0;i<20;i++){const a=R()*6.283,d=360+R()*110,x=H.x+Math.cos(a)*d,y=H.y-26+Math.sin(a)*d*.8;if(x<3*C||x>(GW-3)*C||y<(L5+4)*C||y>(GH-6)*C||blocked(x,y,14,26))continue;const m=addVoid(R()<.72?'moth':'dart',x,y,true),f=rich();if(f>0){m.hp*=1+f*.6;m.max=m.hp;m.tough=f}return}}

/* drawing */
const mothArt=()=>{for(const d of[-1,1]){pa(`M${d*3} -20Q${d*30} -58 ${d*42} -40Q${d*42} -20 ${d*5} -14Z`,lg(0,-54,0,-14,'#f4ecff','#a894d8'));pa(`M${d*3} -14Q${d*30} -12 ${d*26} 4Q${d*12} 8 ${d*3} -6Z`,'#8d78c4');el(d*29,-38,5.5,5.5,'#5fe0d0');el(d*29,-38,2.6,2.6,'#1a2440')}el(0,-14,7.5,15,'#cfc0ee');el(0,-27,8.5,8,'#efe6ff');el(3.5,-28,3,3.4,'#1a2440');el(4.5,-29.4,1,1,'#fff');ln('M-2 -34Q-6 -44 -12 -46M4 -34Q9 -45 15 -45','#cfc0ee',2.4)};
const lurkArt=()=>{for(let i=0;i<5;i++)ln(`M${-20+i*10} -12Q${-28+i*12} 14 ${-19+i*9} 34`,i%2?'#8a70d8':'#5f48a8',5);pa('M-36 -10Q-38 -58 0 -60Q38 -58 36 -10Q26 -2 18 -10Q9 0 0 -9Q-9 0 -18 -10Q-26 -2 -36 -10Z',lg(0,-60,0,-4,'#a88cf4','#3e2c80'));el(-13,-44,11,7,'#ffffff33');ln('M0 -60Q8 -88 30 -84','#8a70d8',3.5);el(33,-83,8,8,'#7fe0f4');el(31,-86,3,2.4,'#fff');eye(-9,-28,8,1);eye(13,-28,7,1);pa('M-9 -16Q4 -8 17 -16Q12 -8 4 -8Q-5 -8 -9 -16Z','#180e36')};
const dartArt=()=>{pa('M46 -14L10 -25L-22 -20L-40 -30L-32 -14L-40 2L-22 -8L10 -3Z',lg(0,-28,0,0,'#c4fff2','#2c9a94'));pa('M46 -14L10 -25L-22 -20L4 -14Z','#ffffff55');pa('M-4 -22L-16 -40L10 -25Z','#5fd0c4');eye(14,-15,6,1);ln('M-10 -18l-5 8M-18 -17l-4 6','#1f6e6c',2.4)};
const rayArt=()=>{ln('M-56 -8Q-90 -12 -112 4','#4a6f9a',6);pa('M-62 -8Q-40 -26 -4 -27Q42 -28 70 -12Q50 4 4 4Q-40 5 -62 -8Z',lg(0,-28,0,5,'#8fc4e8','#345a8a'));pa('M-30 -4Q-34 18 -58 26Q-10 20 14 0Z','#2f5080');for(const x of[-34,-16,2,20])el(x,-19,5,2.6,'#d4f0ff');eye(54,-13,4.5,1);ln('M50 -4Q58 -3 64 -8','#1f3a60',2.2)};
let voidC;function backdrop(ox,oy){if(!voidC){voidC=mk(1300,1000);const old=g;g=voidC.getContext('2d');sd=23;g.fillStyle=lg(0,0,0,1000,'#1a1440','#2c2a6e','#2a5a86','#5fa8a8');g.fillRect(0,0,1300,1000);g.globalCompositeOperation='screen';for(const[x,y,r,c]of[[330,300,360,'#5a3a9a'],[980,480,420,'#2a6a9a'],[600,820,460,'#3a9a92']]){g.fillStyle=rg(x,y,r,c,c+'00');g.fillRect(x-r,y-r,r*2,r*2)}g.globalCompositeOperation='source-over';
  for(let i=0;i<230;i++){const r=rr(.6,2.3);g.globalAlpha=rr(.3,.95);el(rr(0,1300),rr(0,760),r,r,i%5?'#dff4ff':'#ffe9b0')}g.globalAlpha=1;
  // far islands: craggy underneath, lit on top, paler the farther away they are
  for(const[n,top,c,e,k]of[[10,'#5a6cb0','#3a4688','#33508a00',.55],[7,'#5a78b8','#262e68','#26487800',1]])for(let i=0;i<n;i++){const x=(i+rr(.1,.9))*1300/n,y=rr(120,860),w=rr(60,120)*k,m=7;let p=`M${x-w} ${y}Q${x-w*.5} ${y-w*.13} ${x-w*.1} ${y-w*.06}T${x+w} ${y}`;for(let j=1;j<m;j++){const u=1-j*2/m;p+=`L${x+w*(u+rr(-.05,.05))} ${y+w*(.16+(1-u*u)*rr(.42,.78))}L${x+w*(u-.13)} ${y+w*(.1+(1-u*u)*rr(.3,.5))}`}g.fillStyle=lg(0,y-w*.1,0,y+w*.95,c,c,e);g.fill(new Path2D(p+'Z'));g.strokeStyle=top;g.lineWidth=3*k;g.lineCap='round';g.stroke(new Path2D(`M${x-w} ${y}Q${x-w*.5} ${y-w*.13} ${x-w*.1} ${y-w*.06}T${x+w} ${y}`))}g=old}
 const s=Math.max(VW/1300,VH/1000)*1.3,w=1300*s,h=1000*s;g.drawImage(voidC,ox-(w-VW)*cl(cam.x/(GW*C),0,1),oy-(h-VH)*cl((cam.y-L5*C)/((GH-L5)*C),0,1),w,h)}
function drawVents(ox,oy){for(const v of vents){if(v.x<ox-90||v.x>ox+VW+90||v.y1<oy||v.y0>oy+VH)continue;const a=Math.max(v.y0,oy-60),b=Math.min(v.y1,oy+VH+60);g.save();g.globalCompositeOperation='screen';g.fillStyle=lg(v.x-60,0,v.x+60,0,'#8fe6ff00','#8fe6ff30','#8fe6ff00');g.fillRect(v.x-60,a,120,b-a);for(let i=0;i<26;i++){const L=v.y1-v.y0,y=v.y1-((i*197.3+(calm?0:time*(210+i%5*40)))%L);if(y<a||y>b)continue;g.globalAlpha=.55*Math.min(1,(y-v.y0)/160);const x=v.x+Math.sin(i*2.4)*46;ln(`M${x} ${y}V${y-34-i%4*10}`,'#d4f6ff',2.4)}g.restore()}}
function drawRays(vis,lights){for(const r of rays)if(vis(r.x,r.y,150)){spr(bake('ray',1.1,rayArt,{R:122}),r.x,r.y+4,r.f,0,1,1+Math.sin(r.t*3)*.07);lights.push([r.x,r.y,130,.8,'150,210,255',.16])}}
function drawVoid(m,w,lights){bake('moth',.62,mothArt,{white:1,R:62});bake('lurk',.95,lurkArt,{white:1,R:96});bake('dart',.85,dartArt,{white:1,R:60});
 if(m.k==='moth'){const f=m.awake?.55+Math.abs(Math.sin(m.t*15))*.5:.4;spr(SP['moth'+w],m.x,m.y+10,m.face,Math.sin(m.t*5)*.1,f,1);if(m.has)el(m.x,m.y+17,6,6,ORE.find(o=>o&&o.n===m.has.n)?.c[0]||'#fff');lights.push([m.x,m.y,m.has?95:62,.7,m.has?'255,190,120':'150,240,225',m.has?.4:.2])}
 else if(m.k==='lurk'){const b=Math.sin(m.t*3)*.05;spr(SP['lurk'+w],m.x,m.y+18,m.face,0,1+b,1-b);lights.push([m.x,m.y-18,m.pull?170:90,.85,'170,140,255',m.pull?.4:.18],[m.x+31*m.face,m.y-60,62,.9,'130,230,255',.35]);if(m.pull){g.globalAlpha=.35;g.strokeStyle='#c4b0ff';g.lineWidth=3;for(let i=0;i<3;i++){const q=1-(m.t*.9+i/3)%1;g.beginPath();g.arc(m.x,m.y-10,40+q*170,0,7);g.stroke()}g.globalAlpha=1}}
 else{const a=m.wind>0||m.dash>0||m.stun>0?Math.atan2(m.ay||0,Math.abs(m.ax||1)):Math.sin(m.t*2)*.08,j=m.wind>0?(R()-.5)*3:0;if(m.wind>0){g.globalAlpha=m.wind<.22?.9:.4;ln(`M${m.x} ${m.y-8}L${m.x+m.ax*430} ${m.y-8+m.ay*430}`,m.wind<.22?'#ffffff':'#ff7a8a',m.wind<.22?4:2.5);g.globalAlpha=1}spr(SP['dart'+w],m.x+j,m.y+5,m.face,m.face*a);lights.push([m.x,m.y,m.wind>0?100:66,.8,'140,255,235',m.wind>0?.4:.2])}}
function drawMist(ox,oy){if(oy+VH<MIST-90)return;g.fillStyle=lg(0,MIST-80,0,MIST+230,'#cfe9f400','#a9d4e6cc');g.fillRect(ox,MIST-80,VW,GH*C-MIST+80);g.globalAlpha=.16;for(let i=0;i<16;i++){const x=ox+((i*173+(calm?0:time*(9+i%4*7)))%(VW+300))-150;el(x,MIST+10+i%5*34,130+i%3*50,24,'#eefaff')}g.globalAlpha=1}
// glowing grass on top of each island and roots underneath, painted into the ground chunks
function drawFronds(a,b){const X=a*C,q=hs(a,b,21)+.5;if(solid(a,b+1)&&!solid(a,b))for(let i=0;i<3;i++){const x=X+5+i*11+hs(a,i,22)*6,h=9+(hs(a,i,23)+.5)*15;ln(`M${x} ${b*C+C+3}Q${x+3} ${b*C+C-h*.6} ${x+hs(a,i,24)*13} ${b*C+C-h}`,i%2?'#8ff0dc':'#4fc4b8',3);if(q>.6&&i===1)el(x+hs(a,i,24)*13,b*C+C-h,3.6,3.6,'#e8fff4')}
 if(solid(a,b-1)&&!solid(a,b)&&q>.45)ln(`M${X+16} ${b*C-3}q${hs(a,b,25)*22} 16 ${hs(a,b,26)*16} ${22+q*26}`,'#6a5aa8',3.4)}
