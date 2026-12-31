/* ---------- silly things: hats, trails, bell sounds, the prize machine, toys and the golden chicken ---------- */
// hats sit with their bottom edge at 0, on top of the helmet
const HATS={
 kcrown:()=>at(0,0,.42/.76,0,crownArt),qcrown:()=>at(0,0,.55,0,queenCrown),
 propeller:()=>{pa('M-15 9Q-16 -10 0 -10Q16 -10 15 9Z','#3f8fe0');pa('M-5 9Q-6 -9 0 -10Q6 -9 5 9Z','#ffc531');pa('M5 9Q6 -9 0 -10Q16 -10 15 9Z','#d6342a');bx(-1.5,-17,3,8,1,'#5f6b76')},
 cone:()=>{bx(-17,5,34,6,2,'#d9480f');pa('M-11 6L-3 -30H3L11 6Z',lg(-11,0,11,0,'#ff8a3a','#d9480f'));pa('M-8.5 -5L-6 -16H6L8.5 -5Z','#fff4de')},
 wizard:()=>{pa('M-13 6Q-6 -14 -14 -40Q8 -30 13 6Z',lg(0,-40,0,6,'#7a5af0','#3a2490'));el(0,6,21,5,'#4c32b0');for(const[x,y]of[[-2,-6],[-4,-22],[5,-13]])el(x,y,2.2,2.2,'#ffe27a')},
 frog:()=>{pa('M-16 9Q-18 -9 0 -9Q18 -9 16 9Z',lg(0,-9,0,9,'#8ade5a','#3f9a3a'));for(const x of[-9,9]){el(x,-10,6.5,6.5,'#6ac84a');el(x,-11,4.4,4.4,'#fff');el(x+1,-11,2.2,2.6,'#1d1020')}ln('M-8 3Q0 8 8 3','#1f5a24',2)},
 pan:()=>{bx(-15,-13,30,20,5,lg(-15,0,15,0,'#c9d3d9','#6c7a86'));bx(-18,4,36,5,2,'#8796a3');bx(-40,-4,24,5,2,'#33210f')},
 duck:()=>{pa('M-14 4Q-20 -12 -8 -10H4Q16 -12 13 0Q10 8 0 8Q-10 8 -14 4Z','#ffd42a');el(8,-15,9,9,'#ffd42a');pa('M15 -16L25 -13L15 -10Z','#ff8a2a');el(10,-17,1.9,2.4,'#1d1020');ln('M-7 -2Q-2 4 4 -1','#d99a10',2.4)},
 pirate:()=>{pa('M-25 6Q-20 -10 -10 -10Q0 -30 10 -10Q20 -10 25 6Q0 -4 -25 6Z',lg(0,-26,0,6,'#4a4058','#1d1628'));el(0,-9,5.4,5,'#fff4de');bx(-3,-6,6,4,1,'#fff4de');el(-2,-9,1.3,1.5,'#1d1020');el(2,-9,1.3,1.5,'#1d1020')},
 tophat:()=>{bx(-12,-26,24,32,3,lg(-12,0,12,0,'#4a4460','#1d1628'));bx(-12,-4,24,6,1,'#d6342a');bx(-20,4,40,6,3,'#2a2238')},
 party:()=>{pa('M-11 7L0 -30L11 7Z',lg(-11,0,11,0,'#ff7ac0','#8a5af0'));ln('M-8 -2L6 -9M-5 -13L3 -18M-3 7L10 1','#ffe27a',2.6);for(const[x,y]of[[-3,-33],[3,-33],[0,-37]])el(x,y,4,4,'#8fe6ff')},
 halo:()=>{g.lineWidth=5;g.strokeStyle='#ffe27a';g.beginPath();g.ellipse(0,-16,15,5,0,0,7);g.stroke();g.lineWidth=2;g.strokeStyle='#fffbe0';g.beginPath();g.ellipse(0,-17,15,5,0,0,7);g.stroke()},
 viking:()=>{for(const d of[-1,1])pa(`M${d*12} 2Q${d*30} 0 ${d*27} -22Q${d*20} -8 ${d*11} -8Z`,'#fff1cf');pa('M-15 9Q-16 -13 0 -13Q16 -13 15 9Z',lg(-15,0,15,0,'#c9d3d9','#6c7a86'));bx(-16,4,32,6,2,'#a8702c');bx(-2.5,-13,5,19,1,'#a8702c')},
 chicken:()=>{pa('M-16 8Q-24 -14 -12 -10Q-2 -8 2 -16Q16 -18 15 2Q12 10 0 10Q-12 10 -16 8Z','#fff8ea');for(const x of[2,8,13])el(x,-19,3.6,4.4,'#d6342a');pa('M15 -9L26 -5L15 -2Z','#ff9a2a');el(9,-8,2.2,2.8,'#1d1020');ln('M-10 0Q-4 7 3 0','#d9c9b0',2.6);el(18,2,2.6,4,'#d6342a')}};
const hatSpr=k=>bake('hat_'+k,1,HATS[k],{R:48});
function drawHat(k,x,y,f=1){if(!HATS[k])return;spr(hatSpr(k),x,y,f);if(k==='propeller'){const w=calm?13:Math.cos(time*(H.jet?40:12))*15;el(x,y-17,Math.abs(w)+1.5,3.4,'#1d1020');el(x,y-17,Math.abs(w),2,'#ff8a2a')}}

/* what comes out of the rocket boots */
const heart='\u2665',TRAIL={
 bubbles:()=>({c:['#bff0ff','#8fe0ff'][ri(0,1)],r:4+R()*6,ring:1,g:-160,vy:20+R()*40,l:.6+R()*.5}),
 hearts:()=>({s:heart,c:['#ff7ab0','#ff4a7a','#ffb0d0'][ri(0,2)],r:7+R()*7,l:.5+R()*.3}),
 rainbow:()=>({c:`hsl(${Math.floor(time*420)%360},95%,65%)`,r:5+R()*3,l:.6+R()*.2,vx:0}),
 toots:()=>({c:['#b8d84a','#8fb03a','#d6e88a'][ri(0,2)],r:7+R()*8,l:.5+R()*.4,g:-60,vy:50+R()*40}),
 confetti:()=>({c:['#ff7ac0','#ffc531','#8fe6ff','#a8ec86','#b98aff'][ri(0,4)],r:2.5+R()*3,l:.7+R()*.5,vx:(R()-.5)*190,g:260}),
 coins:()=>({s:'$',c:['#ffe27a','#ffc531'][ri(0,1)],r:7+R()*4,l:.5+R()*.3,g:200})};
function jetPuff(j=8){const t=TRAIL[save.wear.trail],o={x:H.x-H.face*13+(R()-.5)*j,y:H.y-6,vx:(R()-.5)*50,vy:140+R()*90,l:.25+R()*.2,r:3+R()*4,c:R()<.5?'#ffd35c':'#ff8a2a',g:0};fx.push(t?Object.assign(o,t()):o);if(save.wear.trail==='toots'&&time-(jetPuff.t||-9)>.7){jetPuff.t=time;beep(120+R()*50,.26,'sawtooth',.07,-55)}}
// particles are dots unless they say otherwise
function drawPuff(p){if(p.s){g.font=`900 ${Math.round(p.r*1.9)}px Nunito`;g.textAlign='center';g.fillText(p.s,p.x,p.y+p.r*.6);return}g.beginPath();g.arc(p.x,p.y,p.r,0,7);if(p.ring){g.strokeStyle=p.c;g.lineWidth=2;g.stroke()}else g.fill()}

/* what the lift bell sounds like */
const BELLS={quack:()=>{for(const d of[0,170])setTimeout(()=>{beep(520,.13,'sawtooth',.13,-230);beep(260,.13,'square',.05,-90)},d)},meow:()=>{beep(520,.2,'triangle',.2,420);setTimeout(()=>beep(930,.4,'triangle',.18,-520),180)},airhorn:()=>{for(const d of[0,150,300])setTimeout(()=>{for(const f of[466,470,587])beep(f,d>200?.5:.11,'sawtooth',.07)},d)},kazoo:()=>[392,392,587,494].forEach((f,i)=>setTimeout(()=>{beep(f,.13,'sawtooth',.09,14);beep(f*2,.13,'square',.025)},i*130))};
const dong=()=>(BELLS[save.wear.bell]||clang)();

/* looks you earn just by playing. Checked after every dive and purchase */
const FEATS={kcrown:()=>save.boss>0,qcrown:()=>save.worm>0,halo:()=>save.st.deaths>=10,ghost:()=>save.st.deaths>=25,party:()=>save.st.escapes>=10,airhorn:()=>save.st.escapes>=25,viking:()=>save.st.kills>=300,coins:()=>save.st.haul>=20000,confetti:()=>(save.chests|0)>=10,chicken:()=>save.hens>=1,chick:()=>save.hens>=5,gold:()=>save.up.statue>=3,bee:()=>save.up.mole>=3};
const feats=()=>Object.keys(FEATS).filter(k=>FEATS[k]()).map(give).filter(Boolean).map(n=>`New look: <b>${n}</b>. Try it on at Home.`);

/* the prize machine: one new look every turn, never the same one twice */
const PRIZE=1500,prizes=()=>LOOKS.filter(l=>l.prize&&!save.looks.includes(l.k));
function turnHandle(){const l=prizes(),free=save.tickets>0;if(!l.length||!free&&save.bank<PRIZE)return null;if(free)save.tickets--;else save.bank-=PRIZE;const p=l[Math.floor(Math.random()*l.length)];give(p.k);store();return p}
function openPrizes(got){const n=prizes().length,free=save.tickets>0,can=n&&(free||save.bank>=PRIZE);panel('prizes',`<h1>Prize machine</h1>${got?`<div class="won"><canvas id="won" width="224" height="192" aria-hidden="true"></canvas><b>${got.n}</b><span>${TYPES.find(t=>t[0]===got.t)[1]}</span></div>`:'<p>One turn, one new look. You never get the same one twice.</p>'}<p class="note">${n?`${n} ${n===1?'prize':'prizes'} left inside. You have ${num(save.bank)} gold${free?` and ${save.tickets} golden ${save.tickets===1?'ticket':'tickets'}`:''}.`:'It is empty. You got every single one!'}</p><div id="gos">${n?`<button id="turn" type="button" ${can?'':'disabled'}>${free?'Use a golden ticket':can?`Turn the handle: ${num(PRIZE)} gold`:`${num(PRIZE)} gold a turn`}</button>`:''}${got?`<button id="wearit" class="plain" type="button">${save.wear[got.t]===got.k?'Wearing it':'Wear it'}</button>`:''}<button id="go" class="plain" type="button">Done ${kb('Esc')}</button></div>`);$('go').onclick=closePanel;
 if(n)$('turn').onclick=()=>{audio();const p=turnHandle();if(!p)return;[200,240,200,260,523,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.12,i>3?'triangle':'square',.1),i*90));openPrizes(p);setTimeout(()=>mode==='prizes'&&($('turn')||$('go')).focus({preventScroll:true}),40)};
 if(got){const c=$('won').getContext('2d');c.setTransform(4,0,0,4,0,0);const old=g;g=c;drawLook(got);g=old;$('wearit').onclick=()=>{save.wear[got.t]=got.k;store();if(BELLS[got.k])BELLS[got.k]();$('wearit').textContent='Wearing it'}}}
const prizeArt=()=>{bx(-34,-52,68,52,7,lg(-34,0,34,0,'#e8513a','#9a2a20'));bx(-20,-30,24,22,4,'#3a1620');bx(-16,-26,16,18,3,'#1d1020');el(18,-28,9,9,'#c9d3d9');bx(10,-31,16,6,2,'#5f6b76');bx(-40,-60,80,12,4,'#ffc531');el(0,-92,38,38,'#5f7a9a');el(0,-92,34,34,'#d6f0ff');for(const[x,y,c]of[[-20,-76,'#ff7ac0'],[-7,-70,'#ffc531'],[8,-72,'#6ac84a'],[21,-78,'#3f8fe0'],[-13,-88,'#8a5af0'],[2,-85,'#ff8a2a'],[15,-90,'#ff5a5a'],[-24,-92,'#5fe0d0'],[-4,-100,'#ffe27a']]){el(x,y,8,8,c);el(x-2.5,y-2.5,2.2,2.2,'#ffffffbb')}el(-14,-112,9,6,'#ffffff99');bx(-16,-138,32,12,4,'#ffc531')};

/* toys: you carry one kind, and it is always a little stupid */
const TOYS={
 rubber:{sp:3,n:'Rubber chicken',lv:[0,2,4],price:[2000,5000],names:['','Rubber chicken','Bag of chickens'],say:i=>`Throw it and monsters chase it instead of you. ${TOYS.rubber.lv[i]} a dive`},
 whoopee:{sp:3,n:'Whoopee cushion',lv:[0,2,4],price:[2500,6000],names:['','Whoopee cushion','Extra ripe cushion'],say:i=>`Step on it to fly. So do monsters. ${TOYS.whoopee.lv[i]} a dive`},
 disco:{sp:3,n:'Disco ball',lv:[0,1,2],price:[5000,12000],names:['','Disco ball','Disco fever'],say:i=>`Monsters nearby have to dance for 6 seconds. ${TOYS.disco.lv[i]} a dive`},
 bubble:{sp:3,n:'Giant bubble',lv:[0,1,2],price:[6000,15000],names:['','Giant bubble','Double bubble'],say:i=>`Float anywhere for 6 seconds. Nothing hurts. ${TOYS.bubble.lv[i]} a dive`}};
const TOYNAME={rubber:'Chicken',whoopee:'Cushion',disco:'Disco',bubble:'Bubble'},toyN=()=>save.toy?gear(save.toy):0;
let gags=[],hen=null;
function useToy(){if(over||hub||mode||!(H.toys>0)||(lift&&lift.st==='up')||save.toy==='bubble'&&H.bub>0)return;H.toys--;const k=save.toy,o={k,x:H.x+H.face*16,y:H.y-24,vx:0,vy:0,t:7,f:H.face};
 if(k==='bubble'){H.bub=6;H.hook=null;beep(300,.4,'sine',.15,500);return}
 if(k==='rubber'){o.vx=H.face*300+H.vx*.4;o.vy=-230;squeak()}else if(k==='disco'){o.t=6;o.y=H.y-90;o.x=H.x;o.b=0}else{o.t=25;o.n=6;o.x=H.x+H.face*34;if(blocked(o.x,o.y,10,10))o.x=H.x}gags.push(o)}
const squeak=()=>{beep(900+R()*300,.12,'triangle',.16,500);setTimeout(()=>beep(1300,.14,'triangle',.12,-600),110)},pfft=()=>{beep(150,.45,'sawtooth',.2,-85);beep(95,.5,'square',.08,-40)};
function stepGags(dt){for(const o of gags){o.t-=dt;if(o.k==='rubber'){o.vy+=800*dt;const c=move(o,dt,8,16);if(c.hy>0){o.vy=-120-R()*120;o.vx*=.6;if(!o.sq||time-o.sq>.5){o.sq=time;squeak()}}if(c.hx)o.vx*=-.6}
   else if(o.k==='disco'){const b=Math.floor((6-o.t)/.25);if(b!==o.b){o.b=b;beep(b%2?210:75,.08,b%2?'square':'sine',b%2?.05:.25);if(b%4===2)beep([392,494,587,440][Math.floor(b/4)%4],.16,'triangle',.09)}}
   else{o.vy+=900*dt;move(o,dt,14,10);o.sq=Math.max(0,(o.sq||0)-dt);const puff=()=>{o.n--;o.sq=.7;pfft();rings.push({x:o.x,y:o.y,t:.3});for(let i=0;i<14;i++)fx.push({x:o.x,y:o.y-4,vx:(R()-.5)*260,vy:-R()*160,l:.4+R()*.4,r:6+R()*8,c:['#b8d84a','#d6e88a'][i%2],g:-60})};
     if(o.sq<=0&&o.n>0){if(!H.dead&&Math.abs(H.x-o.x)<26&&H.y>o.y-16&&H.y<o.y+14&&H.vy>=0&&o.t<24.4){puff();H.toss=.55;H.vy=-760;H.boost=1}
      else for(const m of mons)if(!isBoss(m)&&m.awake&&Math.abs(m.x-o.x)<30&&Math.abs(m.y-o.y)<26){puff();for(const q of mons)if(!isBoss(q)&&Math.hypot(q.x-o.x,q.y-o.y)<90){q.vy=-520;q.vx=(R()-.5)*500;q.air=.5;hitMon(q,9)}break}}if(o.n<=0&&o.sq<=.2)o.t=0}}
 gags=gags.filter(o=>o.t>0);
 if(H.toss>0){H.toss-=dt}if(H.bub>0){H.bub-=dt;H.burn=Math.max(H.burn||0,.4);for(const m of mons){const dx=m.x-H.x,dy=mid(m)-(H.y-26),d=Math.hypot(dx,dy)||1;if(!isBoss(m)&&d<62){m.vx=dx/d*330;m.vy=dy/d*330;if(!(m.boing>time)){m.boing=time+.4;beep(420,.12,'sine',.14,260)}}}if(H.bub<=0){H.bub=0;H.hurt=.4;beep(900,.08,'square',.12,-500);for(let i=0;i<22;i++){const a=i/22*6.283;fx.push({x:H.x+Math.cos(a)*42,y:H.y-26+Math.sin(a)*42,vx:Math.cos(a)*120,vy:Math.sin(a)*120,l:.4,r:3,c:'#bff0ff',g:200})}}}
 stepHen(dt)}
// the bubble steers for itself, right before the hero moves
function floatBubble(ix,iy){if(!(H.bub>0))return;H.vx=ix*200;H.vy=iy?iy*200:-30+Math.sin(time*3)*20;H.hurt=Math.max(H.hurt,.05)}
// true when a toy has this monster busy
function silly(m,dt){if(!gags.length||isBoss(m)||m.k==='worm'||m.fuse>0||m.k==='mimic'&&!m.awake)return false;const flies=m.hollow||m.k==='bat'||m.k==='spit';
 for(const o of gags){if(o.k==='whoopee')continue;const dx=o.x-m.x,dy=o.y-m.y,d=Math.hypot(dx,dy);if(d>(o.k==='disco'?320:480))continue;m.t+=dt;m.hurt-=dt;m.awake=true;m.wind=m.dash=0;m.pull=false;
  if(o.k==='disco'){const b=Math.floor((6-o.t)/.25);m.face=b%2?1:-1;m.vx=Math.cos(b*2.4+m.x)*46;if(flies)m.vy=Math.sin(o.t*12.6)*70;else{m.vy+=900*dt;if(blocked(m.x,m.y+2,12,4)&&b!==m.beat){m.beat=b;m.vy=-150}}}
  else{const s=d<26?0:150;m.face=dx>0?1:-1;if(flies){m.vx+=(dx/d*s-m.vx)*Math.min(1,dt*5);m.vy+=(dy/d*s-m.vy)*Math.min(1,dt*5)}else{m.vx=m.face*s;m.vy+=900*dt;if(blocked(m.x,m.y+2,12,4)&&(dy<-30||m.wall))m.vy=-330}}
  const c=move(m,dt,flies?10:13,flies?18:24);m.wall=c.hx;if(c.hy)m.vy=0;return true}return false}

/* a golden chicken hides on some dives. Catch it for a free turn on the prize machine */
function hideHen(){hen=null;if(daily||Math.random()>.45)return;const l=Math.floor(Math.random()*(tier()+1)),lo=[18,L1+6,L3+6,L5+8][l],hi=[L1-6,L2-10,L4-20,GH-22][l];for(let i=0;i<900;i++){const x=4+Math.floor(Math.random()*(GW-8)),y=lo+Math.floor(Math.random()*(hi-lo));if(solid(x,y+1)&&!solid(x,y)&&!solid(x,y-1)&&!LV[id(x,y)]){hen={x:(x+.5)*C,y:(y+1)*C-.1,vx:0,vy:0,f:1,t:Math.random()*9,l};return}}}
function stepHen(dt){const h=hen;if(!h||over)return;const dx=h.x-H.x,d=Math.hypot(dx,h.y-H.y);if(d>1000)return;h.t+=dt;const run=d<230;if(run&&!h.run||h.t>(h.next||0)){h.next=h.t+(run?.5:2.6);const v=.14*(1-d/1000);beep(620,.07,'square',v,120);setTimeout(()=>beep(780,.12,'square',v,-260),90)}h.run=run;
 if(d<620&&!H.cluck){H.cluck=1;say('Bok bok? Something golden is running around down here.',false,4)}
 const w=run?(dx>=0?1:-1)*(H.bub>0?120:178):Math.sin(h.t*.8)>.55?Math.sign(Math.sin(h.t*.31))*36:0;h.vx+=(w-h.vx)*Math.min(1,dt*8);if(w)h.f=Math.sign(w);h.vy=Math.min(500,h.vy+800*dt);const g0=blocked(h.x,h.y+2,8,4),c=move(h,dt,8,18);if(c.hy)h.vy=0;if(g0&&run&&(c.hx||R()<dt*1.2))h.vy=-290;
 if(d<42&&!H.dead){hen=null;H.hen=1;if(!practice){save.hens++;save.tickets++;store()}say('You caught the golden chicken! It gave you a golden ticket for the prize machine.',false,6);joyful();squeak();for(let i=0;i<30;i++)fx.push({x:h.x,y:h.y-14,vx:(R()-.5)*300,vy:-R()*280,l:.7+R()*.5,r:3+R()*4,c:['#ffe27a','#ffc531','#fffbe0'][i%3],g:240})}}

const henArt=(c=['#fff3a0','#e0a020'])=>()=>{ln('M-3 -5V0M5 -5V0','#d9701a',3);pa('M-20 -20Q-26 -34 -14 -28Q-4 -24 2 -32Q4 -44 14 -42Q22 -40 19 -26Q18 -4 0 -4Q-16 -4 -20 -20Z',lg(0,-42,0,-4,...c));for(const x of[9,14,18])el(x,-44,3,3.8,'#d6342a');pa('M20 -37L30 -33L20 -30Z','#ff8a2a');el(15,-36,2,2.6,'#1d1020');ln('M-12 -18Q-5 -9 4 -17','#b8801a88',3);el(21,-27,2.4,3.8,'#d6342a')};
const rubberArt=()=>{pa('M-8 0Q-14 -18 -5 -24Q-6 -42 3 -44Q12 -44 10 -34Q8 -26 11 -18Q14 -4 6 0Z',lg(-10,0,12,0,'#ffe27a','#e8a82a'));el(1,-47,3,4,'#d6342a');el(6,-47,3,4,'#d6342a');pa('M10 -39L19 -36L10 -33Z','#ff8a2a');eye(5,-38,3.6,1);ln('M-5 0L-9 9M4 0L7 9','#ff8a2a',3)};
const cushionArt=()=>{pa('M16 -4L30 -9V3Z','#8a2a5a');pa('M-20 -4Q-20 -13 0 -13Q20 -13 20 -4Q18 1 0 1Q-18 1 -20 -4Z',lg(0,-13,0,1,'#ff9ac8','#c2387f'));el(-6,-9,7,2,'#ffffff55')};
const discoArt=()=>{el(0,-16,16,16,'#aab6c0');for(let y=0;y<5;y++)for(let x=0;x<6;x++){const a=(x-2.5)/3,b=(y-2)/2.6;if(a*a+b*b<.98)bx(-15+x*5.1,-29+y*5.4,4.2,4.4,.6,['#ffffff','#8fe6ff','#ff9ad8','#c9d3d9','#ffe27a'][(x*3+y*2)%5])}};
function drawGags(lights){for(const o of gags){if(o.k==='rubber'){spr(bake('rubber',.9,rubberArt,{R:50}),o.x,o.y,o.f,Math.sin(time*24)*.25);lights.push([o.x,o.y-16,90,.8,'255,226,122',.25])}
  else if(o.k==='whoopee'){const q=o.sq>0?.5:1+Math.sin(time*3)*.05;spr(bake('cushion',1,cushionArt,{R:40}),o.x,o.y+1,1,0,1+(1-q)*.4,q);lights.push([o.x,o.y-8,60,.7,'255,150,200',.2])}
  else{ln(`M${o.x} ${o.y-150}V${o.y-30}`,'#c9d3d9',2);spr(bake('disco',1,discoArt,{R:36}),o.x,o.y,Math.cos(time*3)>0?1:-1);for(let i=0;i<6;i++){const a=time*1.7+i*1.047,c=['255,90,160','90,220,255','255,220,90','150,255,120','190,130,255','255,140,70'][i];lights.push([o.x+Math.cos(a)*(120+i%2*90),o.y+20+Math.sin(a*1.3)*110,95,.8,c,calm?.25:.5])}lights.push([o.x,o.y-16,150,1,'255,255,255',.25])}}
 if(hen){spr(bake('hen',.85,henArt(),{R:52}),hen.x,hen.y+1,hen.f,hen.run?Math.sin(time*26)*.14:0,1,1+Math.sin(hen.t*(hen.run?30:5))*.05);lights.push([hen.x,hen.y-18,105,.9,'255,220,110',.35])}
 if(H.toss>0&&R()<.6)fx.push({x:H.x,y:H.y,vx:(R()-.5)*60,vy:90,l:.5,r:6+R()*6,c:'#b8d84a',g:-40})}
function drawBubble(){if(!(H.bub>0)||H.dead)return;const w=H.bub<1.5&&Math.floor(time*10)%2?.4:1,r=44+Math.sin(time*5)*1.5;g.globalAlpha=.22*w;el(H.x,H.y-26,r,r,'#8fe6ff');g.globalAlpha=.9*w;g.strokeStyle='#d6f6ff';g.lineWidth=3;g.beginPath();g.ellipse(H.x,H.y-26,r,r+Math.sin(time*7)*1.5,0,0,7);g.stroke();el(H.x-17,H.y-46,8,5,'#ffffff');g.globalAlpha=1}
// shop pictures
Object.assign(RAREPIC,{rubber(l){if(l>1){at(17,50,.85,-.25,rubberArt);at(47,50,.85,.25,rubberArt)}at(31,52,1,0,rubberArt)},whoopee(){at(30,44,1.25,0,cushionArt);for(const[x,y,r]of[[50,28,5],[56,18,7],[44,18,4]]){g.globalAlpha=.8;el(x,y,r,r,'#b8d84a')}g.globalAlpha=1},disco(){ln('M32 0V14','#c9d3d9',2.4);at(32,52,1.2,0,discoArt)},bubble(l){el(32,32,25,25,'#8fe6ff33');g.strokeStyle='#d6f6ff';g.lineWidth=3;g.beginPath();g.arc(32,32,24,0,7);g.stroke();el(23,21,6,4,'#fff');at(33,49,.42,0,miner({}));if(l>1){g.beginPath();g.arc(53,12,7,0,7);g.stroke()}}});
