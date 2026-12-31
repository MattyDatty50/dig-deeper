{const ok=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+' '+x);window.HOLD=true;let mv={x:0,y:0};window.BOT=()=>mv;const run=(n,f)=>{for(let i=0;i<n&&!over;i++){step(1/60);f&&f()}},card=()=>$('card').textContent;
save.runs=5;save.deep=save.fire=save.pit=1;save.up.drill=4;save.up.air=4;
// the way in
toHub();save.dial=4;ok('dial has no Hollow yet',readSave(JSON.stringify(save)).dial===3);save.dial=0;start(4);ok('and you cannot start there',H.y<C);
start(3);H.x=HOLE;H.y=PIT.y1*C-1;H.vy=0;worm.awake=true;worm.st='under';mv={x:0,y:1};run(90,()=>{H.hp=99;H.x=HOLE});ok('the Queen guards the way down',H.y<=PIT.y1*C+4&&T[id(HOLE/C,PIT.y1)]===PLUG);
killWorm(worm);run(1500,()=>{H.hp=99;H.air=99;H.x=HOLE;mons=mons.filter(m=>m.k==='boss'||m.k==='worm')});ok('beat her and you can drill down',inHollow(),(H.y/C).toFixed(0));ok('the Hollow is remembered',save.hollow===1&&stops()===4);
// worlds
let bad=0,thin=0,flo=0;for(let i=0;i<30;i++){newWorld(i%2?4:0);let ore=0;for(let y=L5;y<GH;y++)for(let x=0;x<GW;x++){const k=id(x,y);if(LV[k])bad++;if(OR[k]&&T[k])ore++;if((x<2||x>=GW-2)&&T[k]!==BED)bad++}for(let x=28;x<32;x++)for(let y=PIT.y1;y<L5;y++)if(T[id(x,y)]!==PLUG)bad++;if(ore<90||rays.length<3||vents.length<2||!mons.some(m=>m.k==='lurk')||!mons.some(m=>m.k==='dart')||!mons.some(m=>m.k==='moth'))thin++;for(const t of things)if(t.y>L5*C&&!t.still&&!solid(Math.floor(t.x/C),Math.floor(t.y/C)))flo++;if(things.filter(t=>t.k==='ruin'&&t.l===3).length!==1)bad++}
ok('30 worlds are sound',!bad,bad);ok('all have ore, rays, updrafts and creatures',!thin,thin);ok('nothing hangs over thin air',!flo,flo);
const clear=()=>{mons=mons.filter(m=>m.k==='boss'||m.k==='worm');rays=[];vents=[];shots=[];things=things.filter(t=>t.y<L5*C)},hollowAir=()=>{for(let y=L5+30;y<L5+60;y++)for(let x=15;x<45;x++)T[id(x,y)]=OR[id(x,y)]=0;H.x=HOLE;H.y=(L5+45)*C;H.vx=H.vy=0;H.hp=H.hpMax;H.hurt=0;H.air=H.airMax;H.bag=[];clear()};
start(4);ok('dial start works',H.y===(L5+11)*C&&!blocked(H.x,H.y-1,H.w,H.h)&&blocked(H.x,H.y+2,H.w,4)&&H.air===H.airMax);mv={x:0,y:0};
hollowAir();run(60);ok('you fall slowly',H.vy>100&&H.vy<=270,H.vy.toFixed(0));
hollowAir();vents=[{x:HOLE,y0:(L5+10)*C,y1:(L5+60)*C}];const y0=H.y;H.boost=.2;run(60);ok('updrafts lift you and refill your boots',H.y<y0-150&&H.boost===1);
hollowAir();rays=[{vx:0,x:HOLE,y:H.y+30,y0:H.y+30,f:1,t:0,dip:0}];const x0=H.x;run(150);ok('rays carry you',H.ground&&H.x>x0+90&&Math.abs(H.x-rays[0].x)<70,(H.x-x0).toFixed(0));mv={x:0,y:1};run(30);ok('press down to hop off',H.y>rays[0].y);mv={x:0,y:0};
// creatures
const foe=(k,dx,dy)=>{hollowAir();return addVoid(k,H.x+dx,H.y-26+dy,true)};
let m=foe('moth',150,0);H.bag=[{n:'opal',v:400},{n:"king's heart",v:1500}];let got=false;run(240,()=>{H.y=(L5+45)*C;H.vy=0;m.hp=99;if(m.has)got=m.has.n});ok('a moth steals ore, never a heart',got==='opal'&&H.bag.length===1);m.hp=1;m.has??={n:'opal',v:400};hitMon(m,5);ok('killing it drops the ore',things.some(t=>t.k==='ore'&&t.o.n==='opal'&&t.o.v===400));
m=foe('moth',30,0);m.has={n:'opal',v:400};m.flee=.5;run(60);ok('a moth that gets away is gone for good',!mons.includes(m)&&!things.some(t=>t.k==='ore'));
m=foe('lurk',160,0);const lx=H.x;run(50,()=>{H.vy=Math.min(H.vy,0);m.hp=99});ok('a lurk pulls you in',H.x>lx+20,(H.x-lx).toFixed(0));
m=foe('dart',220,0);let warned=false,hurt=false;run(400,()=>{H.y=(L5+45)*C;H.vy=0;m.hp=99;if(m.wind>0)warned=true;if(H.hp<H.hpMax-8)hurt=warned});ok('a dart warns you, then strikes',hurt);
for(const k of['moth','lurk','dart']){m=foe(k,60,0);run(1500,()=>{H.y=(L5+45)*C;H.vy=0;H.hp=99;H.air=99});ok(k+' can be beaten',m.dead)}
// mist and lift
hollowAir();H.y=MIST+80;const a0=H.air;for(let i=0;i<30;i++){H.y=MIST+80;H.vy=0;step(1/60)}ok('mist eats air four times as fast',Math.abs(a0-H.air-2)<.15,(a0-H.air).toFixed(2));
hollowAir();run(2);ring();ok('no lift in mid-air',!lift);start(4);clear();ring();ok('the lift comes to an island',!!lift);run(3000,()=>{H.hp=99;H.air=60;mons=mons.filter(m=>!m.hollow);if(lift&&lift.st==='wait'){H.x=lift.x;H.y=lift.fy;H.vy=0}});ok('and brings you home past both bosses',over&&!H.dead&&/made it/.test(card()),card().slice(0,30));
start(4);clear();H.max=436*C;H.bag=[{n:'opal',v:400},{n:'opal',v:400},{n:'star gem',v:330}];cashIn('lift');ok('bottom job pays',save.big.includes('floor')&&save.looks.includes('night'));ok('results read well',/2 opals, 1 star gem/.test(card()));ok('score fits the limits',row().deep===727,row().deep);
let odd=0;for(let i=0;i<300;i++){save.jobs=[];for(const j of jobs())if(/undefined|NaN/.test(jobText(j))||!(jobPay(j)>0))odd++}ok('jobs for the Hollow read right',!odd);
ring.t=0;start(4);clear();ring();let most=0;H.bag=Array(40).fill({n:'opal',v:400});run(1300,()=>{H.hp=99;H.air=60;H.y=(L5+11)*C;H.vy=0;most=Math.max(most,mons.filter(m=>m.hollow).length)});ok('the bell brings a crowd',most>=5,most);
startPractice().then(()=>{save.up.drill=4;jump(650);ok('practice can start in the Hollow',inHollow()&&!blocked(H.x,H.y-1,H.w,H.h));for(let i=0;i<40;i++){step(1/60);draw();hud()}ok('it all draws',true);endPractice()})}
