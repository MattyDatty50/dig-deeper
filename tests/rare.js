{const ok=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+' '+x);window.HOLD=true;let mv={x:0,y:0};window.BOT=()=>mv;const run=(n,f)=>{for(let i=0;i<n&&!over;i++){step(1/60);f&&f()}},card=()=>$('card').textContent;
const fresh=(up={})=>{const s=readSave('{}');for(const k in save)delete save[k];Object.assign(save,s);save.runs=5;save.deep=save.fire=save.pit=save.hollow=1;save.boss=save.worm=1;Object.assign(save.up,up);save.jobs=[1,2,3].map(i=>({t:'haul',n:9e9+i,pay:1}))};
// a sealed room with nothing in it
const pen=(up,h=12)=>{fresh(up);start(0);mons=[];things=[];for(let y=30;y<=30+h;y++)for(let x=20;x<40;x++){const e=y===30||y===30+h||x===20||x===39;T[id(x,y)]=e?1:0;OR[id(x,y)]=0;HPc[id(x,y)]=0}H.x=HOLE;H.y=(30+h)*C-1;H.vx=H.vy=0;H.ground=true;mv={x:0,y:0}},clean=()=>{mons=[];H.air=H.airMax};
const old=readSave('{"bank":5,"up":{"drill":3,"tnt":2}}');ok('old saves get empty rare gear',Object.keys(RARE).every(k=>old.up[k]===0)&&old.up.drill===3);ok('silly rare levels are clamped',readSave('{"up":{"statue":99,"hook":-4}}').up.statue===3);
// shop
fresh();const cost=Object.values(RARE).reduce((a,o)=>a+o.price.reduce((x,y)=>x+y,0),0);save.bank=cost;toHub();openShop();$('tab-extra').click();ok('extras show all rare gear',Object.keys(RARE).every(k=>$('buy-'+k))&&!/undefined|NaN/.test(card()));for(const k in RARE)for(let i=0;i<4;i++)buy(k);ok('all rare gear costs exactly its total',save.bank===0&&Object.keys(RARE).every(k=>save.up[k]===SHOP[k].lv.length-1),cost);ok('maxed shop reads well',!/undefined|NaN/.test(card()));
tab='basic';shop();const key=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c}));for(let i=0;i<4;i++)key('KeyQ');ok('Q reaches the fifth shelf',tab==='extra');key('KeyQ');key('KeyQ');ok('and goes around',tab==='basic');closePanel();
// hook
pen({});throwHook();ok('no hook without buying it',!H.hook&&!H.rope);
pen({hook:1},9);throwHook();ok('short hook grabs a near ceiling',!!H.hook&&H.hook.y<H.y-200);pen({hook:2});const y0=H.y;throwHook();const got=!!H.hook;run(40,clean);ok('hook pulls you up',got&&H.y<y0-8*C,((y0-H.y)/C).toFixed(1));run(60,clean);ok('and lets go',!H.hook);
pen({hook:1},14);throwHook();ok('short hook misses a far ceiling',!H.hook&&H.hookCd===.5);pen({hook:1});H.x+=60;mv={x:1,y:0};throwHook();mv={x:0,y:0};const x0=H.x;run(20,clean);ok('hook goes where you push',H.x>x0+100,(H.x-x0).toFixed(0));ok('and never through rock',!blocked(H.x,H.y-1,H.w,H.h));
pen({hook:2});const m=addMon('grub',H.x+200,H.y-14,true);const hp=m.hp;mv={x:1,y:0};throwHook();mv={x:0,y:0};const mx=m.x;ok('hook hurts a monster',m.hp<hp);step(1/60);step(1/60);step(1/60);ok('and yanks it to you',m.dead||m.x<mx-6,(m.x-mx).toFixed(0));
let bad=0;fresh({hook:2});for(let q=0;q<4;q++){start([0,2,4,4][q]);if(q===0)H.x=HOLE,H.y=20*C,T[id(29,19)]=T[id(30,19)]=T[id(29,18)]=T[id(30,18)]=T[id(29,20)]=T[id(30,20)]=0;for(let i=0;i<900&&!over;i++){if(i%30===0){mv={x:Math.random()*2-1,y:Math.random()*2-1};throwHook()}H.hp=99;H.air=60;step(1/60);if(blocked(H.x,H.y-1,H.w-1,H.h-2))bad++}}ok('wild hooking never leaves you stuck in rock',bad===0,bad);mv={x:0,y:0};
// strongbox
pen({vault:1});H.bag=[...Array(8).fill({n:'gold',v:22}),{n:'opal',v:400},{n:'opal',v:400}];let b0=save.bank;die('x');ok('strongbox keeps the best five',save.bank-b0===866&&/kept 5 pieces: \+866/.test(card())&&/110 gold gone/.test(card()),save.bank-b0);ok('but it is still a death',save.st.deaths===1&&save.st.haul===0);
pen({vault:3});H.bag=[{n:'opal',v:400}];b0=save.bank;die('x',true);ok('giving up keeps nothing',save.bank===b0&&!/strongbox/.test(card()));pen({});H.bag=[{n:'opal',v:400}];b0=save.bank;die('x');ok('no box, no gold',save.bank===b0);
// feather
pen({charm:1,suit:0});const g1=addMon('grub',H.x+90,H.y-14,true);H.hp=-3;step(1/60);ok('feather brings you back at half health',!over&&H.hp>=49&&H.hp<=51,H.hp);ok('and blasts monsters away',g1.dead||g1.vx>200);H.hurt=0;H.hp=-3;step(1/60);ok('but only once a dive',over);pen({charm:1});H.air=0;H.hp=.05;step(1/60);ok('it brings air too',!over&&H.air>=19,H.air);pen({});H.hp=0;step(1/60);ok('without it you just die',over);
// radar
pen({nose:1});ok('radar is quiet with nothing near',!radarAt());things=[{k:'chest',x:H.x+400,y:H.y,vy:0,l:0},{k:'ruin',x:H.x+200,y:H.y,vy:0,l:0,relic:'lamp'}];ok('radar finds chests first',radarAt().t.k==='chest');save.up.nose=2;ok('deep radar finds relics',radarAt().t.k==='ruin');things[1].relic='';ok('an empty ruin does not count',radarAt().t.k==='chest');
// lift
for(const[l,s]of[[0,15],[1,13],[2,11]]){pen({winch:l});ring();let t=0;while(lift&&lift.st==='down'&&t<20){H.hp=99;H.air=60;mons=[];step(1/60);t+=1/60}ok(`lift level ${l} takes ${s} s`,Math.abs(t-s)<.1,t.toFixed(1))}
// the daily stays fair
fresh({hook:2,vault:3,charm:2,nose:2,winch:2});toHub();startDaily();H.y=20*C;throwHook();ok('rare gear stays out of the daily dig',!H.hook&&!H.rope&&!radarAt()&&liftT()===15&&!rebirth());H.bag=[{n:'opal',v:400}];b0=save.bank;die('x');ok('strongbox too',save.bank===b0);
// surface
fresh({statue:3});toHub();mv={x:0,y:0};H.x=STATUE_X;run(5);ok('you can visit the statue',near&&near.k==='statue');save.up.statue=0;run(5);ok('no statue, no label',!near||near.k!=='statue');
for(let i=0;i<4;i++){fresh({statue:i,nose:2,hook:2,charm:2});toHub();H.x=STATUE_X;cam.x=H.x;draw();hud()}start(4);throwHook();for(let i=0;i<30;i++){step(1/60);draw();hud()}pause();ok('it all draws, and pause shows the feather',/Phoenix featherReady/.test(card())&&/Hook/.test(card()))}
