/* ---------- armor, digging tools and weapons ----------
 You own as many as you like and use one of each. Tools run on your drill level, so the drill still matters. */
const step2=(a,b)=>i=>i>1?b:a;
const ARMS={
 // digging tools
 claws:{tab:'dig',slot:'digger',n:'Mole claws',lv:[0,1.3,1.65],price:[2500,9000],names:['','Mole claws','Diamond claws'],say:i=>`Dig ${i>1?65:30}% faster and climb walls without using your boots`},
 hammer:{tab:'dig',slot:'digger',n:'Rock hammer',lv:[0,1,2],price:[5000,15000],names:['','Rock hammer','Quake hammer'],say:step2('Smashes a tunnel three blocks wide and knocks monsters back','Smashes two blocks deep and hits much harder')},
 blaster:{tab:'dig',slot:'digger',n:'Rock blaster',lv:[0,1,2],price:[9000,24000],names:['','Rock blaster','Boulder blaster'],say:step2('Shoots blasts that break rock from 6 blocks away','Bigger blasts that reach 9 blocks')},
 laser:{tab:'dig',slot:'digger',n:'Laser cutter',lv:[0,3,6],price:[20000,50000],names:['','Laser cutter','Star cutter'],say:step2('Melts 3 blocks at once and burns monsters in the beam','Melts 6 blocks at once')},
 // weapons
 nail:{tab:'weapon',slot:'weapon',n:'Nail gun',lv:[0,1.6,2.6,4],cd:.3,far:300,price:[1500,5000,14000],names:['','Nail gun','Rivet gun','Spike gun'],say:i=>['','Quick shots at the nearest monster','Shots hit 60% harder','Hits 2.5 times as hard as the first one'][i]},
 scatter:{tab:'weapon',slot:'weapon',n:'Boom barrel',lv:[0,6,10,15],cd:1.2,far:150,price:[2500,7000,18000],names:['','Boom barrel','Big boom barrel','Thunder barrel'],say:i=>['','Blasts everything close and throws it back','Hits 65% harder','Hits 2.5 times as hard as the first one'][i]},
 rang:{tab:'weapon',slot:'weapon',n:'Boomerang pick',lv:[0,4,7,11],cd:1.7,far:260,price:[4000,10000,24000],names:['','Boomerang pick','Steel boomerang','Moon boomerang'],say:i=>['','Flies through rock and hits monsters twice','Hits 75% harder','Hits almost 3 times as hard as the first one'][i]},
 zap:{tab:'weapon',slot:'weapon',n:'Zap rod',lv:[0,5,8,12],cd:1.5,far:230,price:[9000,20000,45000],names:['','Zap rod','Storm rod','Thunder rod'],say:i=>`Lightning that jumps between ${i+2} monsters`},
 fence:{tab:'weapon',n:'Shock fence',lv:[0,6,12],price:[6000,16000],names:['','Shock fence','Thunder fence'],say:step2('Two posts by the bell zap and push back whatever crosses','Zaps twice as hard')},
 // armor
 spikes:{tab:'armor',slot:'armor',n:'Spike suit',lv:[0,5,11],price:[2500,9000],names:['','Spike suit','Porcupine suit'],say:i=>`Monsters that hurt you take ${ARMS.spikes.lv[i]} damage back`},
 plate:{tab:'armor',slot:'armor',n:'Stone plate',lv:[0,.35,.5],price:[3000,12000],names:['','Stone plate','Diamond plate'],say:i=>`Hits do ${i>1?50:35}% less, but you walk a bit slower`},
 feather:{tab:'armor',slot:'armor',n:'Feather vest',lv:[0,.5,1],dodge:[0,.15,.25],price:[5000,15000],names:['','Feather vest','Phoenix vest'],say:step2('A full bag slows you half as much. Dodges 15% of hits','A full bag never slows you. Dodges 25% of hits')},
 medic:{tab:'armor',slot:'armor',n:'Medic coat',lv:[0,2,4],price:[7000,20000],names:['','Medic coat','Doctor coat'],say:i=>`Heals ${ARMS.medic.lv[i]} health a second, even in a fight`},
 fire:{tab:'armor',slot:'armor',n:'Fire suit',lv:[0,.3,.5],burn:[1,.3,.1],price:[8000,22000],names:['','Fire suit','Dragon suit'],say:i=>`Lava burns ${i>1?90:70}% less. Hits in The Furnace do ${i>1?50:30}% less`}};
const SLOTS={digger:['Use this','Using'],weapon:['Carry this','Carrying'],armor:['Wear this','Wearing'],toy:['Carry this','Carrying']};
// what is in use right now. The daily dig lends everyone the same gear, so nothing here counts there
const using=(s,k)=>{const o=!kit&&save[s]&&save.up[save[s]]>0?save[s]:'';return k?o===k:o},armLv=k=>using(SHOP[k].slot,k)?gear(k):0;

/* armor */
const walkK=()=>armLv('plate')?.92:1,loadK=()=>1-armLv('feather'),burnK=()=>using('armor','fire')?gear('fire','burn'):1;
const mend=dt=>{if(H.air>0&&armLv('medic'))H.hp=Math.min(H.hpMax,H.hp+dt*armLv('medic'))};
function soften(n){if(using('armor','feather')&&Math.random()<gear('feather','dodge')){H.hurt=.6;float('dodged',H.x,H.y-70,'#d6f6ff');beep(800,.1,'sine',.1,400);return 0}
 if(armLv('spikes'))for(const m of mons)if(m.awake&&Math.hypot(m.x-H.x,mid(m)-(H.y-26))-girth(m)<62){hitMon(m,armLv('spikes'));if(!isBoss(m))m.vx+=Math.sign(m.x-H.x||1)*260}
 return n*(1-armLv('plate'))*(inFire()?1-armLv('fire'):1)}

/* digging tools */
const digK=()=>({claws:armLv('claws'),hammer:.25,blaster:save.up.blaster>1?.6:.8,laser:.7})[using('digger')]||1;
// one bit of digging on one block. False if this block can't be dug
function chip(a,b,n,quiet){if(b<0||a<0||a>=GW||b>=GH)return false;const k=id(a,b),t=T[k];if(!t)return false;
 if(t===BED){if(!quiet&&b>=L2)locked(b>=L5?0:b>=PIT.y1?4:b>=L4?-1:b>=L4-2?5:b>=L3-1?-1:b>=HALL.y1?4:2);return false}
 if(t===PLUG&&!(b>=L4?worm:king).dead){if(!quiet)locked(b>=L4?7:3);return false}
 if((t===GATE||t===SEAL)&&ups().drill<2){if(!quiet)locked(1);return false}
 HPc[k]+=n;if(HPc[k]>hard(a,b))dig(a,b,'me');return true}
// claws hold on to a wall when you push into it and up
const climbs=(ix,iy)=>!!ix&&iy<0&&using('digger','claws')&&blocked(H.x+ix*6,H.y-4,H.w,H.h-10);
function toolDig(dt,ix,iy,rate,dr){const k=using('digger'),l=save.up[k];H.beam=null;H.slam=(H.slam||0)-dt;if(!k||k==='claws')return dr;
 const v=iy<0||iy>0&&H.ground,dx=v?0:ix,dy=v?iy:0;if(!dx&&!dy)return dr;const cx=Math.floor(H.x/C),cy=Math.floor((H.y-.01)/C);
 // the blocks in the hero's way, n steps ahead
 const ahead=(n,wide)=>{const o=[];if(dx){const x=Math.floor((H.x+dx*(H.w+1))/C)+dx*n;for(let y=Math.floor((H.y-H.h)/C)-(wide?1:0);y<=cy;y++)o.push([x,y])}else{const y=(dy>0?cy+1:Math.floor((H.y-H.h-1)/C))+dy*n,p=wide?cx-1:Math.floor((H.x-H.w+3)/C),q=wide?cx+1:Math.floor((H.x+H.w-3)/C);for(let x=p;x<=q;x++)o.push([x,y])}return o};
 if(k==='hammer'){if(!dr||H.slam>0)return dr;H.slam=.42;for(let n=0;n<l;n++)for(const[x,y]of ahead(n,true))chip(x,y,rate*.42*(l>1?.66:1.05),true);
  const X=H.x+dx*34,Y=H.y-(dy>0?0:dy<0?56:24);shake=Math.max(shake,.1);beep(95,.12,'square',.13,-45);rings.push({x:X,y:Y,t:.75});for(const m of mons)if(m.awake&&Math.hypot(m.x-X,mid(m)-Y)-girth(m)<78){hitMon(m,l>1?6:3);if(!isBoss(m)){m.vx+=Math.sign(m.x-H.x||1)*300;m.vy=-160}}return dr}
 if(k==='blaster'){if(H.slam>0)return dr;const far=l>1?9:6;let hit=false;for(let n=0;n<far&&!hit;n++)hit=ahead(n).some(([x,y])=>solid(x,y)&&T[id(x,y)]!==BED);if(!hit)return dr;H.slam=.55;bolts.push({k:'rock',x:H.x+dx*18,y:H.y-26,vx:dx*640,vy:dy*640,t:far*C/640+.1,l,rate});beep(210,.12,'square',.12,-120);return dr}
 // laser
 const deep=gear('laser');let n=0,end=0;for(;n<deep+3&&end<deep;n++){let any=false;for(const[x,y]of ahead(n)){if(solid(x,y)&&(x<0||x>=GW||y>=GH||T[id(x,y)]===BED)){end=99;break}if(solid(x,y)){any=true;chip(x,y,dt*rate*.28,true)}}if(any)end++}
 if(!end)return dr;const L=(n-.4)*C+H.w;H.beam={X:H.x+dx*L,Y:H.y-26+dy*L,dx,dy};H.hum=(H.hum||0)-dt;if(H.hum<=0){H.hum=.12;beep(l>1?620:480,.12,'sawtooth',.03,30)}
 for(const m of mons){const px=m.x-H.x,py=mid(m)-(H.y-26),f=px*dx+py*dy,s=Math.abs(px*dy-py*dx);if(m.awake&&f>0&&f<L+16&&s<26+girth(m))hitMon(m,(l>1?12:6)*dt)}
 if(R()<.5)fx.push({x:H.beam.X,y:H.beam.Y,vx:(R()-.5)*180,vy:-R()*150,l:.3,r:2+R()*3,c:['#ff7ac0','#ffd9f2'][ri(0,1)],g:300});return true}

/* weapons ride on your shoulder. They aim and fire alone, and faster while the lift is on its way */
let bolts=[],arcs=[],posts=[];
const waiting=()=>!!lift&&(lift.st==='down'||lift.st==='wait'),canHit=m=>m.awake&&!m.dead&&(m.k!=='worm'||m.h>=.5);
const shove=(m,x,n)=>{if(!isBoss(m)){m.vx+=Math.sign(m.x-x||1)*n;m.vy=Math.min(m.vy,-n*.45)}};
function stepArms(dt){for(const a of arcs)a.t-=dt;arcs=arcs.filter(a=>a.t>0);
 const k=using('weapon');H.arm=(H.arm||0)-dt*(waiting()?1.6:1);H.kick=Math.max(0,(H.kick||0)-dt*5);H.aim=null;
 if(k&&!over&&!(lift&&lift.st==='up')){const o=SHOP[k],n=gear(k),x=H.x,y=H.y-48;let b=null,bd=o.far;for(const m of mons){if(!canHit(m))continue;const q=Math.hypot(m.x-x,mid(m)-y)-girth(m);if(q<bd&&(k==='rang'||sees(x,y,m.x,mid(m))))bd=q,b=m}
  if(b){const a=Math.atan2(mid(b)-y,b.x-x);H.aim=a;if(H.arm<=0){H.arm=o.cd;H.kick=1;
   if(k==='nail'){bolts.push({k,x:x+Math.cos(a)*16,y:y+Math.sin(a)*16,vx:Math.cos(a)*820,vy:Math.sin(a)*820,t:.45,n});beep(560,.05,'square',.05,-220)}
   else if(k==='rang'){bolts.push({k,x,y,vx:Math.cos(a)*560,vy:Math.sin(a)*560,t:3,out:.45,n,hit:new Set});beep(300,.25,'triangle',.12,200)}
   else if(k==='scatter'){for(const m of mons)if(canHit(m)){const q=Math.hypot(m.x-x,mid(m)-y)-girth(m),d=Math.atan2(mid(m)-y,m.x-x)-a;if(q<o.far&&(q<30||Math.cos(d)>.72)&&sees(x,y,m.x,mid(m))){hitMon(m,n);shove(m,x,380)}}
    for(let i=0;i<16;i++){const q=a+(R()-.5)*1.2,s=260+R()*420;fx.push({x:x+Math.cos(a)*18,y:y+Math.sin(a)*18,vx:Math.cos(q)*s,vy:Math.sin(q)*s,l:.15+R()*.2,r:2+R()*5,c:['#fff3b0','#ffb53c','#ff6a2a'][i%3],g:0})}shake=Math.max(shake,.12);beep(85,.28,'sawtooth',.2,-40)}
   else{let px=x,py=y-6,m=b;const done=new Set;for(let i=0;i<save.up.zap+2&&m;i++){arcs.push({x:px,y:py,X:m.x,Y:mid(m),t:.22,s:R()*99});done.add(m);hitMon(m,n);px=m.x;py=mid(m);let c=null,cd=150;for(const q of mons){if(!canHit(q)||done.has(q))continue;const e=Math.hypot(q.x-px,mid(q)-py);if(e<cd&&sees(px,py,q.x,mid(q)))cd=e,c=q}m=c}beep(1300,.16,'sawtooth',.08,-900);beep(180,.2,'square',.07,-90)}}}}
 for(const o of bolts){o.t-=dt;if(o.k==='rang'){o.out-=dt;if(o.out<=0){if(!o.back){o.back=true;o.hit.clear()}const dx=H.x-o.x,dy=H.y-40-o.y,d=Math.hypot(dx,dy)||1;o.vx=dx/d*620;o.vy=dy/d*620;if(d<22)o.t=0}}
  o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.k==='rang'){for(const m of mons)if(canHit(m)&&!o.hit.has(m)&&Math.hypot(m.x-o.x,mid(m)-o.y)-girth(m)<34){o.hit.add(m);hitMon(m,o.n);shove(m,H.x,130)}continue}
  const m=mons.find(m=>canHit(m)&&Math.hypot(m.x-o.x,mid(m)-o.y)-girth(m)<22),w=solid(Math.floor(o.x/C),Math.floor(o.y/C));
  if(o.k==='nail'){if(m){(o.mv?moveHit:hitMon)(m,o.n);shove(m,H.x,40)}if(m||w)o.t=0;continue}
  if(m||w||o.t<=0){o.t=0;const r=o.l>1?1.65:1.4,X=o.x/C,Y=o.y/C;for(let y=Math.floor(Y-r);y<=Y+r;y++)for(let x=Math.floor(X-r);x<=X+r;x++)if(Math.hypot(x+.5-X,y+.5-Y)<r)chip(x,y,o.rate*(o.l>1?.28:.3),true);
   for(const q of mons)if(canHit(q)&&Math.hypot(q.x-o.x,mid(q)-o.y)-girth(q)<52){hitMon(q,o.l>1?6:3.5);shove(q,o.x,160)}rings.push({x:o.x,y:o.y,t:.7});beep(120,.16,'sawtooth',.13,-50);for(let i=0;i<9;i++)fx.push({x:o.x,y:o.y,vx:(R()-.5)*320,vy:(R()-.5)*320,l:.25+R()*.2,r:2+R()*4,c:['#ffe27a','#ff8a2a'][i%2],g:300})}}
 bolts=bolts.filter(o=>o.t>0);stepMove(dt);
 // the fence goes up with the bell
 if(!waiting()||!gear('fence')){posts=[];return}if(!posts.length)posts=[-1,1].map(d=>({d,x:lift.x+d*165,y:lift.fy}));
 for(const p of posts){p.y=lift.fy;p.fl=(p.fl||0)-dt;for(const m of mons)if(canHit(m)&&!isBoss(m)&&Math.abs(m.x-p.x)<26&&m.y>p.y-150&&mid(m)<p.y+20&&!(m.shock>time)){m.shock=time+.7;hitMon(m,gear('fence'));m.vx=p.d*420;m.vy=-200;p.fl=.2;arcs.push({x:p.x,y:p.y-120,X:m.x,Y:mid(m),t:.2,s:R()*99});beep(900,.1,'sawtooth',.06,-600)}}}

/* special moves: the charge fills with time and with every monster you beat, then waits for you */
const MOVES={nail:['Nail storm','2 seconds of nails at everything in sight'],scatter:['Big bang','a huge blast that throws everything away from you'],rang:['Whirlwind','five boomerangs circle you for 4 seconds'],zap:['Thunder storm','lightning hits every monster nearby, even behind rock']},CHARGE=25,REACH=460;
const inReach=()=>mons.filter(m=>canHit(m)&&Math.hypot(m.x-H.x,mid(m)-(H.y-26))-girth(m)<REACH);
// bosses shrug off most of a special move, so they still need beating properly
const moveHit=(m,n)=>hitMon(m,isBoss(m)?n*.4:n);
const charge=()=>H.charge??.5;
function useMove(){const k=using('weapon');if(!k||over||hub||mode||H.dead||H.move||(lift&&lift.st==='up')||charge()<1)return;
 // a miss would feel awful, so the move waits until something is there to hit
 const near=inReach().filter(m=>k==='zap'||Math.hypot(m.x-H.x,mid(m)-(H.y-26))-girth(m)<(k==='nail'?360:280));if(!near.length){if(time-(useMove.t||-9)>1.5||time<useMove.t){useMove.t=time;say('No monsters close enough. Your charge is safe.',false,2)}return}
 H.charge=0;H.move={k,n:gear(k),t:{nail:2,scatter:.3,rang:4,zap:1}[k],cd:0,i:0};float(MOVES[k][0]+'!',H.x,H.y-84,'#ffe27a');shake=Math.max(shake,.2);beep(220,.3,'sawtooth',.14,500);
 if(k==='scatter'){for(const m of mons)if(canHit(m)&&Math.hypot(m.x-H.x,mid(m)-(H.y-26))-girth(m)<240){moveHit(m,H.move.n*4);shove(m,H.x,720)}shots=shots.filter(b=>Math.hypot(b.x-H.x,b.y-H.y)>240);shake=.5;rings.push({x:H.x,y:H.y-26,t:.05,boom:1},{x:H.x,y:H.y-26,t:.35,boom:1});beep(55,.7,'sawtooth',.3,-25);
  for(let i=0;i<60;i++){const a=i/60*6.283,s=240+R()*420;fx.push({x:H.x,y:H.y-26,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.3+R()*.35,r:4+R()*8,c:['#fff3b0','#ffb53c','#ff6a2a'][i%3],g:0})}}
 if(k==='zap')H.move.list=near.sort((a,b)=>Math.abs(a.x-H.x)-Math.abs(b.x-H.x))}
function stepMove(dt){const k=using('weapon');if(!k||over)return;const beat=H.kills-(H.k0||0);H.k0=H.kills;const v=H.move;
 if(!v){const c=charge();H.charge=Math.min(1,c+dt/CHARGE*(waiting()?1.6:1)+beat*.08);if(c<1&&H.charge>=1){beep(660,.1,'triangle',.14,220);setTimeout(()=>beep(990,.18,'triangle',.14),100);if(!H.told){H.told=1;say(`${MOVES[k][0]} is ready! Press G or tap the button.`,false,4)}}return}
 v.t-=dt;v.cd-=dt;v.i+=dt;
 if(v.k==='nail'){const x=H.x,y=H.y-40;while(v.cd<=0){v.cd+=.055;v.s=(v.s||0)+1;const L=mons.filter(m=>canHit(m)&&Math.hypot(m.x-x,mid(m)-y)-girth(m)<360&&sees(x,y,m.x,mid(m))),m=L[v.s%(L.length||1)],a=(m?Math.atan2(mid(m)-y,m.x-x):v.s*.7)+(R()-.5)*.16;H.aim=a;H.kick=1;bolts.push({k:'nail',x:x+Math.cos(a)*16,y:y+Math.sin(a)*16,vx:Math.cos(a)*820,vy:Math.sin(a)*820,t:.5,n:v.n,mv:1});if(v.s%2)beep(500+R()*160,.05,'square',.05,-220)}}
 else if(v.k==='rang'){for(let i=0;i<5;i++){const[x,y]=orbit(v,i);for(const m of mons)if(canHit(m)&&!(m.whirl>time)&&Math.hypot(m.x-x,mid(m)-y)-girth(m)<36){m.whirl=time+.35;moveHit(m,v.n);shove(m,H.x,260);beep(700,.05,'triangle',.08,-200)}}if(v.cd<=0){v.cd=.3;beep(260,.2,'triangle',.07,160)}}
 else if(v.k==='zap')while(v.cd<=0&&v.list.length){v.cd+=.07;const m=v.list.shift();if(!canHit(m))continue;arcs.push({x:m.x+(R()-.5)*90,y:mid(m)-300,X:m.x,Y:mid(m),t:.3,s:R()*99,big:1});moveHit(m,v.n*5);if(!isBoss(m))m.vy=-200;shake=Math.max(shake,.22);beep(1500,.2,'sawtooth',.1,-1200);beep(70,.3,'square',.12,-20)}
 if(v.t<=0&&!v.list?.length)H.move=null}
const orbit=(v,i)=>{const a=v.i*7.5+i*1.2566,r=88*Math.min(1,v.i*4,Math.max(.2,v.t*4));return[H.x+Math.cos(a)*r,H.y-28+Math.sin(a)*r]};

/* pictures */
const GUNART={nail:l=>{bx(-12,-7,24,13,4,lg(0,-7,0,6,...[['#ffc531','#c77d12'],['#6fb7e8','#2f6fa8'],['#ff7a6a','#a82f3a']][l-1]));bx(10,-4,15,7,2,'#77828d');bx(23,-5,4,9,1,'#c9d3d9');bx(-6,5,7,9,2,'#5b3a26')},
 scatter:l=>{pa('M-14 -6H8L24 -12V12L8 6H-14Z',lg(0,-12,0,12,...[['#d98a4a','#8a4a22'],['#aab6c0','#5f6b76'],['#a88aff','#5a35b0']][l-1]));bx(-16,-8,7,16,3,'#5b3a26');bx(3,-8,5,16,1,'#ffd35c');el(24,0,3,11,'#1d1020')},
 rang:l=>{pa('M-3 18Q-8 -2 -18 -14Q4 -16 20 6Q10 0 5 1Q6 10 4 18Z',lg(-18,-14,18,16,...[['#c9d3d9','#77828d'],['#8fe6ff','#2f86b8'],['#fff3c4','#b98aff']][l-1]));ln('M-1 13Q-4 -2 -12 -10','#ffffff99',2);bx(-3,5,8,5,1,'#a8501f')},
 zap:l=>{bx(-14,-3,24,6,2,'#5b3a26');for(const x of[-2,4,10])bx(x,-7,3.5,14,1.5,'#d98a4a');el(20,0,8,8,['#8fe6ff','#b98aff','#ffe27a'][l-1]);el(18,-2,2.6,2.6,'#fff')}};
const postArt=()=>{bx(-13,-8,26,9,3,'#5d6771');bx(-4,-120,8,114,3,lg(-4,0,4,0,'#aab6c0','#5f6b76'));for(const y of[-30,-60,-90])bx(-8,y,16,6,2,'#d98a4a');el(0,-126,10,10,'#8fe6ff');el(-3,-129,3,3,'#fff')};
const TOOLART={claws:f=>{const c=save.up.claws>1?['#d6fbff','#5fc4e8']:['#f4fafd','#8796a3'];for(const[y,t]of[[-9,-.18],[0,0],[9,.18]])at(10,y,1,t+Math.sin(f*2.1)*.13,()=>pa('M-2 -5Q22 -8 36 3Q20 3 -2 5Z',lg(0,0,36,0,c[1],c[0])));pa('M-18 -11Q-4 -16 14 -12V13Q-4 16 -18 11Z',lg(0,-14,0,14,'#8a5a3a','#4e2f1c'));bx(-16,-4,20,7,3,'#ffc531')},
 hammer:f=>at(f===1?5:0,0,1,0,()=>{bx(-22,-4,38,8,3,'#8a5a30');bx(12,-19,24,38,5,lg(12,0,36,0,...(save.up.hammer>1?['#b98aff','#5a35b0']:['#c9d3d9','#5f6b76'])));bx(32,-21,7,42,3,'#eef4f8');bx(16,-19,5,38,1,'#ffd35c')}),
 blaster:()=>{bx(-20,-9,30,19,6,lg(0,-9,0,10,...(save.up.blaster>1?['#ff7a6a','#a82f3a']:['#6ac84a','#2f7d43'])));bx(8,-12,28,24,6,lg(0,-12,0,12,'#aab6c0','#5f6b76'));bx(32,-14,7,28,3,'#ffd35c');el(38,0,3,9,'#1d1020');el(-6,0,6,6,'#ffe27a');bx(-13,9,7,12,3,'#5b3a26')},
 laser:()=>{const c=save.up.laser>1?'#ffe27a':'#ff7ac0';bx(-20,-8,32,17,7,lg(0,-8,0,9,'#eef4f8','#8796a3'));bx(-14,-3,18,7,3,c);for(const x of[12,19,26])bx(x,-10+(x-12)*.25,4,20-(x-12)*.5,2,'#5f6b76');pa('M30 -5L46 0L30 5Z',c);bx(-12,8,7,12,3,'#3a2a50')}};
function digSpr(f){const k=using('digger');return k?bake('tool'+k+save.up[k]+f,.62,()=>TOOLART[k](f),{R:60}):drillSpr(f)}
// armor is painted over the miner's coat
const COAT={spikes:['#7a4a9a','#3a1d52'],plate:['#aab6c0','#5f6b76'],feather:['#fff8ea','#c9b9d8'],medic:['#ffffff','#c9d8e0'],fire:['#ff9a3a','#a8381c']};
const armorArt=k=>{const l=save.up[k],c=COAT[k];if(k==='plate'&&l>1){c[0]='#c9fbff';c[1]='#4fa8d0'}else if(k==='plate'){c[0]='#aab6c0';c[1]='#5f6b76'}pa('M-15 -34Q0 -40 15 -34L17 -14Q0 -8 -17 -14Z',lg(0,-38,0,-10,...c));
 if(k==='spikes')for(const[x,y,t]of[[-17,-30,-1.5],[-18,-20,-1.7],[17,-30,1.5],[18,-20,1.7],[-6,-28,-.3],[7,-28,.3],[0,-19,0]])at(x,y,1,t,()=>pa('M-4 3L0 -11L4 3Z',l>1?'#ffe27a':'#e8eef2'));
 else if(k==='plate'){for(const x of[-17,17])el(x,-33,8,6.5,c[0]);pa('M-9 -31L0 -27L9 -31L7 -18L0 -13L-7 -18Z','#ffffff66')}
 else if(k==='feather'){for(const[y,n]of[[-30,4],[-22,5],[-15,4]])for(let i=0;i<n;i++)el((i-(n-1)/2)*7.6,y,5,5.5,l>1?['#ffb04a','#ff7a4a','#ffe27a'][i%3]:['#ffffff','#e6dcf2'][i%2]);}
 else if(k==='medic'){bx(-3,-31,6,17,1,'#e0453a');bx(-8.5,-25.5,17,6,1,'#e0453a');if(l>1)el(-12,-31,3,3,'#ffd35c')}
 else{ln('M-12 -29Q0 -23 12 -29M-13 -20Q0 -14 13 -20',l>1?'#ffe27a':'#fff4de',3.4);if(l>1)for(const x of[-15,15])pa(`M${x-5} -33L${x} -45L${x+5} -33Z`,'#ffe27a')}};
const heroKey=(b,l)=>'h'+b+l+save.wear.paint+(using('armor')?using('armor')+save.up[using('armor')]:'');
const zig=(x,y,X,Y,s)=>{const n=Math.max(3,Math.ceil(Math.hypot(X-x,Y-y)/18));let p=`M${x} ${y}`;for(let i=1;i<n;i++)p+=`L${mix(x,X,i/n)+Math.sin(s+i*2.7+Math.floor(time*30))*8} ${mix(y,Y,i/n)+Math.cos(s*1.7+i*3.9+Math.floor(time*30))*8}`;return p+`L${X} ${Y}`};
function drawArms(lights){if(H.move?.k==='rang'&&!H.dead){const l=save.up.rang||1;for(let i=0;i<5;i++){const[x,y]=orbit(H.move,i);spr(bake('rang'+l,.95,()=>GUNART.rang(l),{R:40}),x,y,1,time*24)}lights.push([H.x,H.y-28,190,.9,'190,225,255',.3])}if(charge()>=1&&using('weapon')&&!hub&&!H.dead)lights.push([H.x-H.face*12,H.y-40,60,.6,'255,226,122',calm?.35:.3+.15*Math.sin(time*6)]);for(const p of posts){spr(bake('post',.95,postArt,{R:140}),p.x,p.y+1);g.globalAlpha=p.fl>0?1:.45;ln(zig(p.x,p.y-116,p.x,p.y-4,p.d*9),'#bff0ff',p.fl>0?5:2.5);g.globalAlpha=1;lights.push([p.x,p.y-70,p.fl>0?170:115,.9,'130,220,255',p.fl>0?.5:.25])}
 for(const o of bolts){if(o.k==='nail'){const a=Math.atan2(o.vy,o.vx);ln(`M${o.x-Math.cos(a)*16} ${o.y-Math.sin(a)*16}L${o.x} ${o.y}`,'#fff3b0',4);lights.push([o.x,o.y,40,.6,'255,230,150',.3])}else if(o.k==='rang'){const l=save.up.rang||1;spr(bake('rang'+l,.95,()=>GUNART.rang(l),{R:40}),o.x,o.y,1,time*22);lights.push([o.x,o.y,75,.7,'190,225,255',.25])}else{el(o.x,o.y,9,9,'#ff8a2a');el(o.x,o.y,5.5,5.5,'#ffe27a');lights.push([o.x,o.y,95,.9,'255,180,80',.45])}}
 for(const a of arcs){g.globalAlpha=cl(a.t*6,0,1);const z=zig(a.x,a.y,a.X,a.Y,a.s);ln(z,'#6fb7ff',a.big?11:6);ln(z,'#ffffff',a.big?4.5:2.4);g.globalAlpha=1;lights.push([a.X,a.Y,110,.9,'150,210,255',.5])}
 if(H.beam&&!H.dead){const b=H.beam,x=H.x+b.dx*34,y=H.y-24+b.dy*34,c=save.up.laser>1?'255,215,90':'255,110,190',w=(save.up.laser>1?13:9)+(calm?0:Math.sin(time*50)*2);g.lineCap='round';for(const[q,s]of[[`rgba(${c},.45)`,w*2],[`rgb(${c})`,w],['#fff',w*.4]]){g.strokeStyle=q;g.lineWidth=s;g.beginPath();g.moveTo(x,y);g.lineTo(b.X,b.Y);g.stroke()}g.lineCap='butt';lights.push([b.X,b.Y,130,.95,c,.5],[(x+b.X)/2,(y+b.Y)/2,100,.8,c,.35])}}
function drawWeapon(x,y,f){const k=using('weapon');if(!k||k==='rang'&&(H.move||bolts.some(o=>o.k==='rang')))return;const l=save.up[k],a=H.aim??(f>0?-.25:Math.PI+.25),d=Math.cos(a)>=0?1:-1,s=bake('gun_'+k+l,.68,()=>GUNART[k](l),{R:48});spr(s,x-f*14-Math.cos(a)*(H.kick||0)*6,y-Math.sin(a)*(H.kick||0)*6,d,d>0?a:a-Math.PI)}
for(const k in ARMS)RAREPIC[k]=l=>{const o=save.up[k];save.up[k]=l;if(TOOLART[k])at(24,34,.86,-.25,()=>TOOLART[k](0));else if(GUNART[k])at(29,34,1.35,k==='rang'?0:-.25,()=>GUNART[k](l));else if(k==='fence'){at(17,62,.42,0,postArt);at(47,62,.42,0,postArt);ln('M17 14L25 20L31 12L39 20L47 14M17 34L26 40L33 32L40 39L47 34',l>1?'#ffe27a':'#8fe6ff',3)}else at(32,66,1.42,0,()=>armorArt(k));save.up[k]=o};
