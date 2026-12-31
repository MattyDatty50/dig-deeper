/* ---------- rare gear: the pricey third shelf. Each one changes how you play ---------- */
const RARE={
 hook:{sp:2,n:'Grappling hook',lv:[0,9,15],price:[12000,28000],names:['','Grappling hook','Long hook'],say:i=>['','Pulls you to rock 15 m away, or a monster to you','Reaches 25 m and reloads twice as fast'][i]},
 winch:{sp:2,n:'Lift engine',lv:[15,13,11],price:[15000,40000],names:['','Lift engine','Twin engine'],say:i=>`The lift comes in ${RARE.winch.lv[i]} seconds, not 15`},
 nose:{sp:2,n:'Treasure radar',lv:[0,1,2],price:[8000,18000],names:['','Treasure radar','Deep radar'],say:i=>['','Points to the nearest chest','Finds relics and lost miners too'][i]},
 vault:{sp:2,n:'Strongbox',lv:[0,5,10,15],price:[10000,22000,45000],names:['','Strongbox','Steel strongbox','Royal strongbox'],say:i=>`If you die, your ${RARE.vault.lv[i]} best pieces still get home`},
 charm:{sp:2,n:'Phoenix feather',lv:[0,.5,1],price:[25000,55000],names:['','Phoenix feather','Golden feather'],say:i=>`Once a dive, death brings you back with ${i>1?'full':'half your'} health`},
 statue:{sp:2,n:'Statue of you',lv:[0,1,2,3],price:[25000,60000,150000],names:['','Bronze statue','Silver statue','Golden statue'],say:i=>['','For the surface. It does nothing, proudly','Shinier. Still does nothing','Solid gold. Everyone will know'][i]}};

// the hook flies the way you push, or straight up. Rock pulls you in, monsters get pulled to you
function throwHook(){const n=gear('hook');if(!n||over||hub||mode||(lift&&lift.st==='up'))return;if(H.hook){H.hook=null;return}if(H.hookCd>0)return;
 const i=input();let ax=i.x,ay=i.y,l=Math.hypot(ax,ay);if(l<.35){ax=0;ay=-1;l=1}ax/=l;ay/=l;const sx=H.x,sy=H.y-28,far=n*C;let hit=null,foe=null,d=14;
 for(;d<far;d+=6){const x=sx+ax*d,y=sy+ay*d;foe=mons.find(m=>!isBoss(m)&&!m.dead&&!(m.k==='mimic'&&!m.awake)&&Math.hypot(m.x-x,mid(m)-y)<24);if(foe)break;if(solid(Math.floor(x/C),Math.floor(y/C))){hit={x,y};break}}
 H.hookCd=n>9?1.1:2.2;H.rope={x:sx+ax*d,y:sy+ay*d,t:.22,foe};beep(520,.12,'square',.1,420);
 if(foe){hitMon(foe,6);foe.vx=-ax*460;foe.vy=-ay*460-60;foe.stun=foe.k==='dart'?.5:foe.stun}
 else if(hit){H.hook={...hit,t:0,still:0};H.vy=Math.min(H.vy,0)}
 else H.hookCd=.5}
// runs just before the hero moves, so it wins over gravity and boots
function pullHook(dt){H.hookCd=Math.max(0,(H.hookCd||0)-dt);if(H.rope&&(H.rope.t-=dt)<=0)H.rope=null;const k=H.hook;if(!k)return;k.t+=dt;const dx=k.x-H.x,dy=k.y-(H.y-28),l=Math.hypot(dx,dy);
 k.still=k.t>.1&&Math.hypot(H.x-k.px,H.y-k.py)<1.5?k.still+1:0;k.px=H.x;k.py=H.y;
 if(l<40||k.t>1.6||k.still>3||(lift&&lift.st==='up')){H.hook=null;H.vx*=.35;H.vy=dy<0?-150:0;H.boost=Math.max(H.boost,.6);return}
 H.vx=dx/l*640;H.vy=dy/l*640}
function drawHook(){const k=H.hook||H.rope;if(!k||H.dead)return;const x=H.hook?k.x:H.rope.foe&&!H.rope.foe.dead?H.rope.foe.x:k.x,y=H.hook?k.y:H.rope.foe&&!H.rope.foe.dead?mid(H.rope.foe):k.y,sx=H.x+H.face*6,sy=H.y-24;ln(`M${sx} ${sy}L${x} ${y}`,'#1d1020',6);ln(`M${sx} ${sy}L${x} ${y}`,'#e0b070',3);g.save();g.translate(x,y);g.rotate(Math.atan2(y-sy,x-sx));claw();g.restore()}
const claw=()=>{for(const[c,w]of[['#1d1020',8],['#d5dee4',4.2]]){ln('M-18 0H9',c,w);for(const d of[-1,1])ln(`M9 0Q11 ${d*15} -7 ${d*14}`,c,w)}el(-19,0,4.5,4.5,'#1d1020');el(-19,0,2.6,2.6,'#ffc531')};

// true if the feather saves you
function rebirth(){const n=gear('charm');if(!n||H.reborn)return false;H.reborn=1;H.hp=H.hpMax*n;H.air=Math.max(H.air,Math.min(H.airMax,n===1?40:20));H.hurt=1.6;H.burn=1.6;H.choke=0;H.hook=null;H.vy=-220;shake=.5;
 for(const m of mons)if(!isBoss(m)&&m.awake){const dx=m.x-H.x,dy=mid(m)-(H.y-26),d=Math.hypot(dx,dy)||1;if(d<330){m.vx=dx/d*520;m.vy=dy/d*320-120;hitMon(m,10)}}
 rings.push({x:H.x,y:H.y-26,t:0,boom:1},{x:H.x,y:H.y-26,t:.25,boom:1});for(let i=0;i<46;i++){const a=R()*6.283,v=90+R()*330;fx.push({x:H.x,y:H.y-26,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.6+R()*.6,r:3+R()*5,c:['#ffe27a','#ff8a2a','#ff5a3a'][i%3],g:160})}
 [392,523,659,1046].forEach((f,i)=>setTimeout(()=>beep(f,.25,'triangle',.18),i*80));say('The phoenix feather burned up and brought you back!',false,4);return true}

// the best pieces come home without you. Giving up a dive doesn't count
function saveBox(){const n=gear('vault');if(!n||!H.bag.length)return null;const top=H.bag.slice().sort((a,b)=>b.v-a.v).slice(0,n),v=top.reduce((a,b)=>a+b.v,0);save.bank+=v;save.st.earned+=v;return{n:top.length,v}}

// an arrow around you that points to the nearest thing worth finding
function radarAt(){const n=gear('nose');if(!n)return null;let b=null,bd=60*C;for(const t of things){if(t.dead||!(t.k==='chest'||n>1&&(t.k==='ruin'&&t.relic||t.k==='lost'&&H.lost<0)))continue;const d=Math.hypot(t.x-H.x,t.y-H.y);if(d<bd){bd=d;b=t}}return b&&{t:b,d:bd}}
function drawRadar(){if(hub||over||H.dead||(lift&&lift.st==='up'))return;const r=radarAt();if(!r||r.d<90)return;const a=Math.atan2(r.t.y-20-(H.y-28),r.t.x-H.x),c=r.t.k==='chest'?'#ffc531':r.t.k==='lost'?'#a8ec86':'#9fd8ff',p=calm?0:Math.sin(time*5)*3;g.save();g.translate(H.x+Math.cos(a)*(84+p),H.y-28+Math.sin(a)*(84+p));g.save();g.rotate(a);pa('M15 0L-8 -12L-3 0L-8 12Z','#1d1020');pa('M11 0L-5 -8L-1 0L-5 8Z',c);g.restore();g.font='900 13px Nunito';g.textAlign='center';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#1d1020';const s=Math.round(r.d/C*M_PER)+' m',ty=Math.sin(a)<-.3?-16:26;g.strokeText(s,0,ty);g.fillStyle=c;g.fillText(s,0,ty);g.restore()}

const METAL=[['#ffd0a0','#b8662e','#5e2c12'],['#ffffff','#a9b7c4','#4e5a68'],['#fff6b8','#f0b022','#8a5208']];
// your own miner, recast in metal
function statueSpr(n){const k='statue'+n;if(SP[k])return SP[k];const s=bake(k,1.05,()=>{miner({})();g.save();g.translate(10,-26);g.rotate(-.75);drill(0,BIT[0],true);g.restore()},{R:95}),x=s.c.getContext('2d'),m=['#1d1020',...METAL[n-1].slice().reverse()].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),im=x.getImageData(0,0,s.c.width,s.c.height),q=im.data;
 // shade by how bright each spot was, so outlines and folds stay
 for(let i=0;i<q.length;i+=4){if(!q[i+3])continue;const v=cl((q[i]*.3+q[i+1]*.55+q[i+2]*.15-28)/205,0,.999)*3,a=Math.floor(v),f=v-a;for(let j=0;j<3;j++)q[i+j]=mix(m[a][j],m[a+1][j],f)}x.putImageData(im,0,0);return s}
const plinth=()=>{bx(-38,-9,76,10,3,'#6c6678');bx(-31,-40,62,32,3,lg(-31,0,31,0,'#b4aec0','#7a7488'));bx(-37,-47,74,9,3,'#c4bfce');bx(-17,-31,34,14,2,'#ffc531');for(const y of[-27,-22])ln(`M-11 ${y}H11`,'#8a5a14',2)};
const STATUE_X=378;function drawStatue(){const n=save.up.statue;if(!n)return;spr(bake('plinth',1,plinth,{R:60}),STATUE_X,1);spr(statueSpr(n),STATUE_X,-46);drawHat(save.wear.hat,STATUE_X,-46-80);if(n>1&&!calm){const q=(time*.7)%1,s=Math.sin(q*3.14)*7,i=Math.floor(time*.7)%3,X=STATUE_X+[-16,14,2][i],Y=[-112,-84,-132][i];pa(`M${X} ${Y-s}L${X+s*.25} ${Y-s*.25}L${X+s} ${Y}L${X+s*.25} ${Y+s*.25}L${X} ${Y+s}L${X-s*.25} ${Y+s*.25}L${X-s} ${Y}L${X-s*.25} ${Y-s*.25}Z`,'#fffbe0')}}
const statueSpot={k:'statue',x:STATUE_X,n:()=>'Statue',use(){say(['','You, in bronze. The nose is a bit big.','You, in silver. Someone polishes it at night.','You, in solid gold. Nobody asks what it cost.'][save.up.statue],false,4)}};

// shop pictures, drawn in a 64 by 64 box
const RAREPIC={
 hook(l){ln('M10 58Q2 40 16 36T30 24','#1d1020',8);ln('M10 58Q2 40 16 36T30 24',l>1?'#8fe6ff':'#e0b070',4.5);at(40,20,1.35,-.75,claw)},
 winch(l){for(const x of l>1?[19,45]:[32]){const r=l>1?13:18;el(x,30,r,r,'#1d1020');el(x,30,r-2,r-2,'#d98a18');for(let i=0;i<4;i++){const a=i*.785;ln(`M${x-Math.cos(a)*(r-4)} ${30-Math.sin(a)*(r-4)}L${x+Math.cos(a)*(r-4)} ${30+Math.sin(a)*(r-4)}`,'#fff0a0',2.6)}el(x,30,4,4,'#5f6b76')}bx(8,48,48,9,3,lg(0,48,0,57,'#aab6c0','#5f6b76'))},
 nose(l){el(32,32,24,24,'#1d1020');el(32,32,21,21,l>1?'#1b4a6a':'#1f5a3c');const c=l>1?'#8fe6ff':'#a8ec86';g.globalAlpha=.6;for(const r of[7,14]){g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(32,32,r,0,7);g.stroke()}g.globalAlpha=1;pa('M32 32L49 20A21 21 0 0 1 53 34Z',c+'88');el(41,21,3.6,3.6,'#ffc531');if(l>1)el(22,40,3.6,3.6,'#ffb0f0')},
 vault(l){const c=[['#a8703c','#6b4124'],['#c9d3d9','#6c7a86'],['#ffe27a','#c98318']][l-1];bx(8,14,48,40,6,'#1d1020');bx(10,16,44,36,5,lg(0,16,0,52,...c));bx(15,21,34,26,3,'#00000033');el(32,34,9,9,'#1d1020');el(32,34,7,7,'#fff4de');for(let i=0;i<3;i++){const a=i*1.047;ln(`M${32-Math.cos(a)*6} ${34-Math.sin(a)*6}L${32+Math.cos(a)*6} ${34+Math.sin(a)*6}`,'#5f6b76',2.2)}bx(13,53,8,5,1,'#1d1020');bx(43,53,8,5,1,'#1d1020')},
 charm(l){const c=l>1?['#fffbd0','#ffc531','#d98a18']:['#ffe27a','#ff8a2a','#c22a2a'];pa('M14 56Q12 26 48 6Q58 32 24 46Q20 50 17 57Z','#1d1020');pa('M17 52Q16 28 47 10Q53 31 22 43Z',lg(47,8,17,52,...c));ln('M15 57Q24 34 43 16','#fff4de',2.2);for(const[x,y]of[[50,46],[42,54]])pa(`M${x} ${y+6}Q${x-6} ${y} ${x} ${y-8}Q${x+6} ${y} ${x} ${y+6}Z`,c[1])},
 statue(l){g.save();g.beginPath();g.rect(0,0,64,64);g.clip();const s=statueSpr(l);g.drawImage(plinthMini(),16,46,32,18);g.translate(31,50);g.scale(.42,.42);g.drawImage(s.c,-s.w/2,-s.ay,s.w,s.h);g.restore()}};
const plinthMini=()=>{const c=mk(64,36),o=g;g=c.getContext('2d');bx(6,4,52,28,3,'#9a94a8');bx(2,0,60,9,3,'#c4bfce');bx(20,14,24,10,2,'#ffc531');g=o;return c};
