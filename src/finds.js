/* ---------- things to find: chests, ruins with relics, lost miners, wall scratchings ----------
 Each layer hides one ruin, one or two chests and, while someone is still missing there, one lost miner.
 Relics and miners only count if you get home with them. */
const RELICS=[
 {k:'lamp',l:0,n:'Old lamp',d:'Still warm. Nobody has lit it in a hundred years.',a:()=>{bx(-9,-24,18,20,4,'#ffe27a');bx(-12,-28,24,6,2,'#a8541c');bx(-13,-6,26,7,2,'#a8541c');ln('M-8 -28Q0 -44 8 -28','#d98a4a',3);ln('M-9 -24V-6M9 -24V-6','#a8541c',3);el(0,-14,4,6,'#ff8a2a')}},
 {k:'collar',l:0,n:'Tiny collar',d:'It would fit a mole. The tag says BISCUIT.',a:()=>{ln('M-13 -26Q-20 -8 0 -8Q20 -8 13 -26','#c8323f',7);el(0,-4,8,8,'#ffc531');el(0,-4,5.5,5.5,'#e0951c');el(-2,-6,2,2,'#fff0b0')}},
 {k:'whistle',l:0,n:'Tin whistle',d:'Blow it and something far below blows back.',a:()=>{pa('M-18 -22H8Q18 -20 16 -8Q12 0 2 -2Q-8 -4 -7 -13H-18Z',lg(0,-22,0,0,'#dfe8ee','#7f8d9a'));el(5,-11,4.5,4.5,'#33404a');ln('M14 -18Q24 -26 20 -34','#c8323f',3)}},
 {k:'shell',l:1,n:'Singing shell',d:'It hums the same three notes as the pink crystals.',a:()=>{pa('M-18 -4Q-20 -30 2 -32Q22 -28 18 -10Q12 2 -4 0Z',lg(0,-32,0,0,'#ffd9f2','#c85aa8'));ln('M-10 -5Q-10 -22 3 -23Q13 -21 10 -13Q6 -8 1 -12','#8a2f70',3);for(const x of[-14,-7])ln(`M${x} -4Q${x-2} -20 ${x+9} -30`,'#fff6',2)}},
 {k:'plaque',l:1,n:'Brass plaque',d:'It reads: "Tell the machine the name of our first mole."',a:()=>{bx(-20,-30,40,28,4,lg(0,-30,0,-2,'#ffd98a','#b8761c'));bx(-16,-26,32,20,2,'#8a5418');for(const y of[-22,-17,-12])ln(`M-12 ${y}H${y===-12?4:12}`,'#ffe9a8',2.4);for(const x of[-17,17])el(x,-27,1.6,1.6,'#5a3a12')}},
 {k:'mask',l:1,n:'Crystal mask',d:'Whoever wore this had four eyes.',a:()=>{pa('M-17 -32L0 -26L17 -32L14 -8L0 1L-14 -8Z',lg(0,-32,0,0,'#c9f7ff','#2b78b8'));for(const[x,y]of[[-7,-20],[7,-20],[-5,-12],[5,-12]])el(x,y,3.2,2.4,'#101c38');ln('M-4 -5H4','#101c38',2)}},
 {k:'feather',l:2,n:'Glass feather',d:'Black glass, light as air. From no bird anyone knows.',a:()=>{pa('M-14 0Q-20 -26 14 -40Q18 -16 -8 -4Z',lg(-14,0,14,-40,'#2a2030','#8a7a9a'));ln('M-15 2L11 -35','#ff9a3c',2.4);ln('M-8 -12L-13 -18M-2 -19L-6 -27M4 -10L-2 -14','#ff9a3c',1.6)}},
 {k:'egg',l:2,n:'Ember egg',d:'It ticks when you hold it. Best not to hold it long.',a:()=>{el(0,-17,14,18,lg(0,-36,0,0,'#6a3a34','#2a1418'));ln('M-9 -26L-3 -18L-8 -10L0 -4M4 -33L3 -24L10 -17L6 -8','#ff9a2c',3);el(-5,-26,3,4,'#ffffff44')}},
 {k:'pick',l:2,n:'Golden pick',d:'Scratched on the handle: "Dug it all. Worth it."',a:()=>{ln('M-13 2L9 -28','#8a5a34',6);pa('M-10 -34Q8 -42 24 -16Q12 -28 2 -27Z',lg(-10,-34,24,-16,'#fff0a0','#d98a18'))}},
 {k:'jar',l:3,n:'Jar of night',d:'There are stars in it. One of them blinks.',a:()=>{bx(-7,-38,14,7,2,'#a8703c');bx(-14,-32,28,32,9,lg(0,-32,0,0,'#3a3f8a','#14123a'));for(const[x,y,r]of[[-6,-22,2],[5,-26,1.6],[2,-12,2.4],[-7,-8,1.4],[8,-9,1.6]])el(x,y,r,r,'#fff6c8');bx(-10,-28,4,18,2,'#ffffff44')}},
 {k:'mothcrown',l:3,n:'Moth crown',d:'Made of eleven coins, two buttons and a tooth. All stolen.',a:()=>{pa('M-19 -2L-22 -22L-10 -13L0 -30L10 -13L22 -22L19 -2Z',lg(0,-30,0,0,'#e8dcff','#7a68b8'));for(const[x,y,c]of[[-21,-23,'#ffc531'],[0,-31,'#5fe0d0'],[21,-23,'#d98a4a']])el(x,y,4.4,4.4,c);bx(-19,-6,38,6,2,'#5a4a96')}},
 {k:'compass',l:3,n:'Lost compass',d:'The needle only ever points up.',a:()=>{el(0,-16,17,17,'#c98a35');el(0,-16,13,13,'#fff1cf');pa('M-4 -14L0 -28L4 -14Z','#d6342a');pa('M-4 -14L0 -5L4 -14Z','#5f6b76');el(0,-14,2,2,'#33210f');bx(-4,-38,8,6,2,'#c98a35')}}];
const PLACES=['Old Roots','Crystal Caves','The Furnace','The Hollow'];
const CREW=[
 {n:'Pip',l:0,o:{coat:'#4a8a5a',hat:'#e8e0c8',scarf:'#ff8a5a'},perk:'1 more TNT every dive',say:['Take a spare stick. I won\'t be needing it.','I slept by the well once. It hums. There is something down there.','You can see ruins from the grey stone around them.']},
 {n:'Olga',l:0,o:{coat:'#7a5ab0',hat:'#ff9ad8',scarf:'#fff1cf'},perk:'10 more seconds of air',say:['I patched your tank. It leaked a bit.','Scratches in the ruins? Somebody was spelling something.','If you hear tapping, that is one of us. Please dig.']},
 {n:'Bram',l:1,o:{coat:'#b0344a',hat:'#aab6c0',scarf:'#ffd35c',beard:1},perk:'room for 6 more pieces in your bag',say:['Fold the sack like this. See? More room.','King Geode dropped half a note when he fell on me. I kept running.','I counted a dozen odd things in the ruins. Bring them up and the case is yours to fill.']},
 {n:'Dot',l:1,o:{coat:'#2f8f9a',hat:'#ffc531',scarf:'#ff5fb0'},perk:'20 more health',say:['Eat this. No, all of it.','The king carries paper. The queen carries paper. Odd pair of pen pals.','Our first mole was the best digger we ever had. The collar is still down there.']},
 {n:'Nia',l:2,o:{coat:'#e08a2a',hat:'#3a3264',scarf:'#8fe6ff'},perk:'jobs pay 20% more',say:['I know the people who post those jobs. They can pay more.','Lava takes the lowest path. So never be the lowest path.','Old codes still work, if you find the right machine.']},
 {n:'Otto',l:2,o:{coat:'#5d6771',hat:'#d6342a',scarf:'#fff1cf',beard:1},perk:'chests hold 2 more pieces',say:['I buried half those chests. Look near the bottom, under the straw.','I was down there eleven years. Is the bell game still rigged?','Six of us, all home. Never thought I would see it.']}];
const crewIn=i=>save.crew.includes(i),pk=i=>!kit&&crewIn(i)?1:0;
const joyful=()=>[523,659,784,1046].forEach((f,i)=>beep(f,.2+i*.07,'triangle',.12));

// picks places first so caves and lava pockets keep clear, then carves them out at the end
function planFinds(){const L=[],fits=(l,w,h,k,o={})=>{const lo=[20,L1+8,L3+13][l],hi=[L1-9,L2-9,L4-21][l],a0=l===2?18:24,a1=l===2?42:36;for(let i=0;i<200;i++){const x=ri(3,GW-w-4),y=ri(lo,hi-h);if(x<a1&&x+w>a0||L.some(r=>x<r.x+r.w+4&&r.x<x+w+4&&y<r.y+r.h+4&&r.y<y+h+4))continue;L.push({x,y,w,h,k,l,...o});return}};
 for(let l=0;l<3;l++){const own=RELICS.filter(r=>r.l===l&&!save.relics.includes(r.k)),c=CLUES[l],left=daily?[]:c.p.map((_,i)=>c.k+i).filter(k=>!save.clues.includes(k));
  fits(l,11,6,'ruin',{relic:daily||!own.length?'':own[ri(0,own.length-1)].k,clue:left.length?left[ri(0,left.length-1)]:''});
  const lost=daily?-1:CREW.findIndex((m,i)=>m.l===l&&!crewIn(i));if(lost>=0)fits(l,6,4,'lost',{i:lost});for(let n=1+(R()<.5?1:0);n--;)fits(l,3,2,'chest')}
 return L}
function carveFinds(L){for(const f of L){for(let b=-1;b<=f.h;b++)for(let a=-1;a<=f.w;a++){const i=id(f.x+a,f.y+b);OR[i]=LV[i]=0;T[i]=b<0||b===f.h||a<0||a===f.w?(f.k==='ruin'?2:1):0}
  const y=(f.y+f.h)*C,x=(f.x+f.w/2)*C;if(f.k==='ruin'){things.push({k:'ruin',x,y,vy:0,l:f.l,relic:f.relic,clue:f.clue});if(!f.relic)things.push({k:'chest',x,y:y-42,still:1,vy:0,l:f.l})}else things.push({k:f.k,x,y,vy:0,l:f.l,i:f.i})}}
const LOOT=[[3,3,2,3],[4,5,4,5],[6,6,7,5],[8,7,9,8]];
function openChest(t){t.dead=1;for(let i=0;i<4+2*pk(5);i++)things.push({k:'ore',o:ORE[LOOT[t.l][i%4]],x:t.x+(i-1.5)*9,y:t.y-22,vy:-190-R()*140,vx:(i-1.5)*34,s:1});if(R()<.4){H.tnt++;float('+1 TNT',t.x,t.y-62,'#ffb09a')}
 if(!daily&&!practice){save.chests=(save.chests|0)+1;store()}float('Treasure!',t.x,t.y-44,'#ffe27a');joyful();for(let i=0;i<18;i++)fx.push({x:t.x,y:t.y-16,vx:(R()-.5)*260,vy:-R()*260,l:.6,r:2+R()*3,c:i%2?'#ffe27a':'#ffffff',g:500})}
let tapT=0;
// returns true when it dealt with this thing
function stepFind(t,q,dt){if(t.k==='chest'){if(q<50&&!over)openChest(t);return true}
 if(t.k==='ruin'){if(Math.abs(t.x-H.x)<150&&H.y<=t.y+6&&H.y>t.y-5.5*C&&!over){if(t.clue&&Math.abs(t.x+92-H.x)<52){const k=t.clue;t.clue='';t.read=k;learn(k);say(`Scratched on the wall: ${clueText(k)}. It is in your notebook at Home.`,false,5);beep(660,.2,'sine',.12,220)}
   if(t.relic&&Math.abs(t.x-H.x)<44){const r=RELICS.find(r=>r.k===t.relic);t.relic='';H.relics.push(r.k);say(`${r.n}! Get home with it to keep it.`,false,5);joyful();for(let i=0;i<16;i++)fx.push({x:t.x,y:t.y-66,vx:(R()-.5)*200,vy:-R()*200,l:.7,r:2+R()*3,c:'#fff3b0',g:300})}}return true}
 if(t.k==='lost'){const d=Math.hypot(t.x-H.x,t.y-H.y);if(d<760&&d>60&&!over&&H.lost<0){tapT-=dt;if(tapT<=0){tapT=2.6;const v=.03+.1*(1-d/760);beep(1250,.05,'square',v);setTimeout(()=>beep(1250,.05,'square',v),190);rings.push({x:t.x,y:t.y-26,t:.35});if(!H.tapped){H.tapped=1;say('Tap, tap. Someone is stuck near here.',false,4)}}}
  if(q<48&&!over&&H.lost<0){t.dead=1;H.lost=t.i;tag={x:t.x,y:t.y,f:1,run:0};const m=CREW[t.i];say(`You found ${m.n}! Bring them home. Two of you use air faster.`,false,6);joyful();for(let i=0;i<4;i++)floats.push({s:'\u2665',x:t.x+(R()-.5)*30,y:t.y-60-R()*14,c:'#ff8ab0',t:-i*.12})}return true}
 return false}
let tag=null,buddy=null;
function stepFriends(dt){if(H.lost>=0&&tag){const gx=H.x-H.face*36,dx=gx-tag.x,dy=H.y-tag.y,l=Math.hypot(dx,dy),s=Math.min(l,(l>220?900:l>70?300:200)*dt);tag.run=l>5?tag.run+s:0;if(l>800||lift&&lift.st==='up'){tag.x=H.x-(lift?20:0);tag.y=H.y}else if(l>3){tag.x+=dx/l*s;tag.y+=dy/l*s;if(Math.abs(dx)>4)tag.f=Math.sign(dx)}else tag.f=H.face}
 if(save.wear.pet){if(!buddy||Math.hypot(buddy.x-H.x,buddy.y-H.y)>700)buddy={x:H.x-40,y:H.y-70,f:1};const gx=H.x-H.face*46,gy=H.y-62+Math.sin(time*2.6)*7,k=Math.min(1,dt*4.5);buddy.x+=(gx-buddy.x)*k;buddy.y+=(gy-buddy.y)*k;buddy.f=Math.abs(H.x-buddy.x)>8?Math.sign(H.x-buddy.x):buddy.f}else buddy=null}

/* drawing */
const chestArt=()=>{bx(-23,-20,46,20,4,lg(0,-20,0,0,'#a8642e','#6b3a1c'));pa('M-24 -19Q-24 -38 0 -38Q24 -38 24 -19Z',lg(0,-38,0,-19,'#c98042','#8a4e24'));for(const x of[-18,13])bx(x,-37,6,37,2,'#ffc531');bx(-25,-21,50,5,2,'#ffc531');bx(-6,-24,12,13,3,'#ffe27a');el(0,-18,2.4,2.4,'#5a3412')};
const ruinArt=()=>{for(const x of[-150,-62,62,150]){bx(x-14,-150,28,150,2,lg(x-14,0,x+14,0,'#8b8794','#54505e'));for(const y of[-120,-84,-48])ln(`M${x-14} ${y}H${x+14}`,'#3d3a46',2.5);bx(x-20,-162,40,14,3,'#a09cab');bx(x-19,-10,38,10,3,'#77738a')}
 pa('M-166 -160L-40 -178L40 -172L166 -160V-150H-166Z','#77738a');ln('M-30 -176L-18 -152M60 -172L70 -150','#3d3a46',3);bx(-26,-34,52,34,3,lg(-26,0,26,0,'#b4aec0','#6c6678'));bx(-32,-42,64,10,3,'#c4bfce');el(0,-20,6,6,'#5a5668')};
const RS=k=>{const r=RELICS.find(r=>r.k===k);return bake('rel_'+k,1,r.a,{R:46})},CS=(i,l=0)=>bake('crew'+i+l,.74,miner({...CREW[i].o,leg:l}),{R:95});
function drawFind(t,lights){if(t.k==='chest'){spr(bake('chest',1,chestArt,{R:44}),t.x,t.y+1);lights.push([t.x,t.y-18,80,.85,'255,210,100',.28+Math.sin(time*3)*.08])}
 else if(t.k==='ruin'){spr(bake('ruin',1,ruinArt,{R:182}),t.x,t.y+1);lights.push([t.x,t.y-80,190,.8,'190,200,255',.14]);
  if(t.relic){spr(RS(t.relic),t.x,t.y-48+Math.sin(time*2.2)*4);lights.push([t.x,t.y-66,95,1,'255,235,150',.45])}
  const c=t.clue||t.read;if(c){g.save();g.translate(t.x+106,t.y-96);g.rotate(-.05);g.font='900 21px Nunito';g.textAlign='center';g.fillStyle='#120a18';g.fillText(clueText(c),1,2);g.fillStyle=t.read?'#8fe6ff':'#fff1cf';g.fillText(clueText(c),0,0);g.restore();lights.push([t.x+106,t.y-100,66,.9,'150,230,255',.22])}}
 else if(t.k==='lost'){spr(CS(t.i),t.x,t.y+1,H.x<t.x?-1:1);bx(t.x+34,t.y-20,14,18,4,'#5b3a26');bx(t.x+37,t.y-16,8,11,2,'#ffe27a');lights.push([t.x+40,t.y-14,120,.95,'255,215,130',.35])}}
const PETS={bat:()=>bat('#5a4c9c')(),fly:()=>{for(const d of[-1,1])pa(`M${d*3} -24Q${d*24} -48 ${d*26} -28Q${d*20} -16 ${d*3} -20Z`,'#d9f4ffbb');el(0,-20,10,12,'#5a3a2a');el(0,-11,9,10,'#ffe95c');el(-2,-13,4,5,'#fffbd0');eye(-4,-27,4.4,1);eye(5,-27,4.4,1)},geode:()=>{at(-8,-28,.45,-.4,gem(G.blue));at(4,-32,.5,.05,gem(G.pink));pa('M-24 -8Q-24 -36 2 -36Q26 -34 24 -8Q20 0 0 0Q-20 0 -24 -8Z',lg(0,-36,0,0,'#9a66c8','#4a2470'));eye(2,-20,7,1);eye(16,-20,6,1);ln('M2 -8Q10 -4 17 -9','#22102f',2.5);at(4,-36,.42,.1,crownArt)},biscuit:()=>{bx(-15,-5,9,6,3,'#fff0c0');bx(5,-5,9,6,3,'#fff0c0');pa('M-20 -3Q-23 -27 0 -29Q19 -28 20 -10Q19 -2 6 -1H-12Q-19 -1 -20 -3Z',lg(0,-29,0,0,'#ffe9a0','#e0a33c'));el(3,-8,11,6,'#fff3cc');el(20,-13,5,4.4,'#ff8fa8');el(11,-18,1.9,2.4,'#1d1020');bx(-6,-10,20,5,2,'#c8323f');el(6,-5,3.6,3.6,'#ffc531');ln('M17 -7L25 -6M17 -10L24 -11','#8a5a1c',1.2);el(-2,-40,13,4,'#fff3b0');el(-2,-40,8.5,2,'#e0a33c')}};
const petSpr=k=>bake('pet_'+k,k==='bat'?.46:.72,PETS[k],{R:66});
function drawFriends(lights){if(H.lost>=0&&tag&&!H.dead){const l=tag.run?1+Math.floor(tag.run/17)%2:0;spr(CS(H.lost,l),tag.x,tag.y+1,tag.f);lights&&lights.push([tag.x,tag.y-40,95,.8,'255,230,160',.16])}
 const k=save.wear.pet;if(k&&buddy&&!H.dead){const f=k==='bat'||k==='fly'?.85+Math.sin(time*24)*.18:1;spr(petSpr(k),buddy.x,buddy.y+16,buddy.f,0,1,f);lights&&lights.push([buddy.x,buddy.y,k==='fly'?105:60,.7,k==='fly'?'255,240,130':k==='geode'?'220,160,255':'255,230,170',k==='fly'?.4:.18])}}

/* the camp, left of the bell game */
const campX=i=>-290-i*115;
const tentArt=c=>()=>{pa('M-60 0L0 -92L60 0Z',lg(-60,0,60,0,c[0],c[1]));pa('M-15 0L0 -70L17 0Z','#2a1622');pa('M0 -92L17 0L30 0Z','#ffffff1c');ln('M0 -92V-104M-60 0L-72 4M60 0L72 4','#7a4c2c',4)};
const caseArt=()=>{bx(-62,-188,124,188,5,lg(0,-188,0,0,'#a8703c','#6b4124'));bx(-55,-180,110,168,3,'#2e1c26');for(const y of[-140,-98,-56,-14])bx(-57,y,114,6,2,'#c98f54');bx(-68,-196,136,11,4,'#c98f54');for(const x of[-50,44])bx(x,-6,8,8,1,'#5e3a22')};
const dailyArt=()=>{bx(-5,-60,10,60,2,'#7a4c2c');bx(-34,-108,68,60,5,'#fff1cf');bx(-34,-108,68,17,5,'#d6342a');for(const x of[-18,18])bx(x-3,-116,6,14,2,'#5d6771')};
function drawCamp(){for(const[i,c]of[['#c43f30','#8a2a22'],['#3f8f86','#28605c'],['#7a5ab0','#4c3678']].entries())spr(bake('tent'+i,1,tentArt(c),{R:86}),[-345,-655,-870][i],1);
 spr(bake('case',1,caseArt,{R:122}),-110,1);RELICS.forEach((r,i)=>{if(save.relics.includes(r.k))spr(RS(r.k),-146+i%3*36,-140+Math.floor(i/3)*42,1,0,.72,.72)});
 spr(bake('dsign',1,dailyArt,{R:86}),60,1);g.font='900 27px Nunito';g.textAlign='center';g.fillStyle='#33210f';g.fillText(new Date(dayNo()*864e5).getUTCDate(),60,-60);g.font='900 11px Nunito';g.fillStyle='#fff4de';g.fillText('DAILY',60,-96);
 {const x=-577;for(const a of[-.35,.35])at(x,0,1,a,()=>bx(-20,-8,40,8,3,'#6b4124'));for(const[w,h,c,o]of[[17,46,'#ff6a2a',0],[12,33,'#ffb53c',1.3],[6,20,'#fff3b0',2.6]]){const s=calm?0:Math.sin(time*9+o)*5,H0=h+(calm?0:Math.sin(time*13+o)*5);pa(`M${x-w} -6Q${x-w} ${-H0*.6} ${x+s} ${-H0-6}Q${x+w} ${-H0*.6} ${x+w} -6Z`,c)}
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=.35+(calm?0:Math.sin(time*8)*.05);g.fillStyle=rg(x,-24,170,'rgb(255,150,60)','rgba(255,150,60,0)');g.fillRect(x-170,-194,340,194);g.restore()}
 CREW.forEach((m,i)=>{const x=campX(i);if(crewIn(i)){const b=Math.sin(time*2.4+i)*.015;spr(CS(i),x,1,Math.abs(H.x-x)<260?Math.sign(H.x-x)||1:x<-577?1:-1,0,1-b,1+b)}else{bx(x-26,-7,52,9,4,'#6a5a78');bx(x-26,-10,15,9,4,'#d9c5dc')}})}
const crewSpots=()=>CREW.map((m,i)=>({k:'crew'+i,x:campX(i),n:()=>crewIn(i)?'Talk to '+m.n:'Empty bedroll',use(){if(!crewIn(i))return say(`Someone is still lost in ${m.l?PLACES[m.l].replace('The','the'):'the Old Roots'}. Listen for tapping.`,false,4);m.c=((m.c??-1)+1)%(m.say.length+1);say(m.c?`${m.n}: "${m.say[m.c-1]}"`:`${m.n} gives you ${m.perk}.`,false,6);beep(300+i*60,.08,'triangle',.1,80)}})).reverse();
function openRelics(){panel('relics',`<h1>Relics</h1><p>${save.relics.length} of ${RELICS.length} found. Each layer hides a ruin with one inside.</p><div class="finds">${RELICS.map(r=>{const h=save.relics.includes(r.k);return`<div class="${h?'':'no'}"><canvas id="rel-${r.k}" width="112" height="112" aria-hidden="true"></canvas><span><b>${h?r.n:'Not found'}</b><small>${h?r.d:'Somewhere in '+(r.l?PLACES[r.l].replace('The','the'):'the Old Roots')}</small></span></div>`}).join('')}</div><div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`,true);$('go').onclick=closePanel;
 for(const r of RELICS){const x=$('rel-'+r.k).getContext('2d'),p=RS(r.k);x.setTransform(2,0,0,2,0,0);if(!save.relics.includes(r.k)){x.filter='brightness(0)';x.globalAlpha=.55}x.drawImage(p.c,28-p.w/2,46-p.ay,p.w,p.h)}}
// what you carried home. Returns lines for the results screen
function bringHome(){const o=[];for(const k of H.relics)if(!save.relics.includes(k)){save.relics.push(k);o.push(`Relic kept: <b>${RELICS.find(r=>r.k===k).n}</b>. See it in the case at the camp.`)}
 if(H.lost>=0&&!crewIn(H.lost)){save.crew.push(H.lost);const m=CREW[H.lost];o.push(`<b>${m.n}</b> is home, and gives you <b>${m.perk}</b>. Say hi at the camp, left of the bell game.`)}return o}
