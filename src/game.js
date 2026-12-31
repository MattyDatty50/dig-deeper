/* ---------- world: a grid of small cells you can drill away ---------- */
const GOLD=['#eda92a','#fff0a0'];
const C=32,GW=60,L1=96,L2=190,L3=216,L4=314,L5=336,GH=444,CH=12,BED=9,SING=3,GATE=4,SEAL=5,PLUG=6,HATCH=7,M_PER=160/96;           // cell px, columns, rows, cells per chunk, layer 1 rows, bedrock id, singing crystal id, crust between layers, metres per row
const ORE=[null,{n:'copper',v:5,c:['#d9743a','#ffc79a']},{n:'iron',v:10,c:['#a9b7c4','#f0f7fb']},{n:'gold',v:22,c:['#eda92a','#fff0a0']},{n:'amethyst',v:45,c:['#9a5ae0','#e8d0ff']},{n:'diamond',v:110,c:['#a9e4f5','#ffffff']},{n:'ruby',v:130,c:['#d8324a','#ffb0a8']},{n:'sunstone',v:320,c:['#ff9a1e','#fff6b0']},{n:'opal',v:400,c:['#8fd8e8','#ffd9f6']},{n:'starmetal',v:540,c:['#5a62b8','#e8f0ff']}],SINGV={n:'singing crystal',v:60};
const GEMS={green:{v:25,l:'110,255,160'},blue:{v:40,l:'80,200,255'},pink:{v:65,l:'255,100,200'},star:{v:330,l:'200,235,255'}};G.star=['#ffffff','#bfe4ff','#6f8fe0'];
const HOLE=GW/2*C;                                        // x of the starting shaft
let T,OR,HPc,LV,lavaT=0,things,mons,fx,floats,rings,bombs,shots,haz,king,worm,pods=[],moles,guns,H,lift,time,shake,wave,over=true,chunks={},flow=new Map(),flowT=0;
let RNG=Math.random;const R=()=>RNG(),mixUp=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ri=(a,b)=>a+Math.floor(R()*(b-a+1));
/*HOLLOW*/
const id=(x,y)=>y*GW+x,solid=(x,y)=>y<0?false:x<0||x>=GW||y>=GH?true:T[id(x,y)]>0;
const deep=()=>cl(H.y/C/L1,0,1),deep2=()=>cl(H.y/C/L1-1,0,1),inCaves=()=>H.y>L1*C,inFire=()=>H.y>(L3-1)*C&&H.y<=L5*C,deep3=()=>cl((H.y/C-L3)/96,0,1),layer=y=>y>=L5?3:y>=L3-1?2:y>=L1?1:0;
/* shop: level 0 is what you start with; price[i] buys level i+1 */
const SHOP={
 drill:{n:'Drill',lv:[1,1.25,1.55,1.9,2.4],hit:[1,1.2,1.4,1.7,2],price:[350,900,2000,4000],names:['Steel bit','Gold bit','Sapphire bit','Ruby bit','Core breaker'],say:i=>i===2?'Digs 55% faster. Opens Crystal Caves':`Digs ${Math.round((SHOP.drill.lv[i]-1)*100)}% faster, hits harder`},
 air:{n:'Air tank',lv:[80,95,115,140,170],price:[300,800,1800,3600],names:['Small tank','Better tank','Twin tanks','Big twins','Deep tank'],say:i=>`${SHOP.air.lv[i]} seconds of air`},
 bag:{n:'Bag',lv:[40,50,62,76,92],price:[300,800,1800,3600],names:['Old sack','Patched sack','Canvas pack','Miner pack','Monster pack'],say:i=>`Holds ${SHOP.bag.lv[i]} pieces`},
 // special gear: level 0 means you don't own it yet
 mole:{sp:1,n:'Mole',lv:[0,1,1,2],speed:[0,95,150,150],price:[2500,5000,9000],names:['','Pet mole','Speedy mole','Mole team'],say:i=>['','Digs up nearby ore and brings it to you','Fetches ore about 60% faster','A second mole joins in'][i]},
 bell:{sp:1,n:'Quiet bell',lv:[1,.9,.8,.7],price:[1200,3000,6000],names:['','Padded bell','Velvet bell','Whisper bell'],say:i=>`${Math.round((1-SHOP.bell.lv[i])*100)}% fewer monsters answer it`},
 turret:{sp:1,n:'Bell turret',lv:[0,1,1,2],dmg:[0,1.2,2.2,2.2],price:[2500,5000,9000],names:['','Bell turret','Heavy turret','Twin turrets'],say:i=>['','Drops by the bell and guards you','Shots hit 80% harder','Two turrets, one on each side'][i]},
 suit:{sp:1,n:'Suit',lv:[100,125,150,180],price:[900,2200,4500],names:['','Padded suit','Plated suit','Titan suit'],say:i=>`${SHOP.suit.lv[i]} health`},
 tnt:{sp:1,n:'TNT',lv:[3,4,6,8],price:[500,1400,3000],names:['','Spare stick','TNT crate','Demolition kit'],say:i=>`${SHOP.tnt.lv[i]} sticks every dive`},
 boots:{sp:1,n:'Rocket boots',lv:[1,1.3,1.65,2],price:[700,1800,3600],names:['','Rocket boots','Better rockets','Sky boots'],say:i=>`Fly ${i===3?'twice as long':Math.round((SHOP.boots.lv[i]-1)*100)+'% longer'}`},...RARE,...TOYS,...ARMS};
function readSave(raw){const s={bank:0,best:0,runs:0,up:{}};try{Object.assign(s,JSON.parse(raw||'{}'))}catch(e){}const up=s.up||{};s.up={};for(const k in SHOP)s.up[k]=Math.max(0,Math.min(SHOP[k].lv.length-1,up[k]|0));s.bank=Math.max(0,+s.bank||0);s.boss=Math.max(0,s.boss|0);s.worm=Math.max(0,s.worm|0);s.fire=s.fire?1:0;s.st=Object.assign({escapes:0,haul:0,kills:0,ore:0,tnt:0,time:0,deaths:0,long:0},s.st);for(const k in s.st)s.st[k]=Math.max(0,+s.st[k]||0);s.st.play??=s.st.time;s.st.earned??=s.bank+Object.keys(SHOP).reduce((a,k)=>a+SHOP[k].price.slice(0,s.up[k]).reduce((x,y)=>x+y,0),0);s.hollow=s.hollow?1:0;s.pit=s.pit||s.worm||s.hollow?1:0;{const list=(v,ok,n=99)=>Array.isArray(v)?[...new Set(v.filter(ok))].slice(-n):[];s.relics=list(s.relics,k=>RELICS.some(r=>r.k===k));s.crew=list(s.crew,i=>!!CREW[i]);s.looks=list(s.looks,k=>!!look(k));s.clues=list(s.clues,k=>/^(roots|caves|fire)[012]$|^note[01]$/.test(k));s.hens=Math.max(0,s.hens|0);s.tickets=Math.max(0,s.tickets|0);s.toy=s.up[s.toy]>0&&TOYS[s.toy]?s.toy:Object.keys(TOYS).find(k=>s.up[k])||'';for(const[k,n]of[['kcrown',s.boss],['qcrown',s.worm]])if(n&&!s.looks.includes(k)){s.looks.push(k);if(k==='kcrown'&&s.wear&&typeof s.wear==='object'&&s.wear.hat===undefined)s.wear.hat=k;else if(k==='kcrown'&&!s.wear)s.wear={hat:k}}for(const t of['digger','weapon','armor'])s[t]=Object.hasOwn(ARMS,s[t])&&ARMS[s[t]].slot===t&&s.up[s[t]]>0?s[t]:'';s.big=list(s.big,k=>BIG.some(b=>b.k===k));s.days=list(s.days,Number.isInteger,400);s.codes=list(s.codes,c=>typeof c==='string',200);const w=s.wear||{};s.wear={};for(const[t]of TYPES)s.wear[t]=s.looks.includes(w[t])&&look(w[t]).t===t?w[t]:'';if(!(s.daily&&Number.isInteger(s.daily.day)))s.daily=null}
 s.dial=Math.max(0,Math.min(s.dial|0,s.fire?(s.pit?(s.hollow?4:3):2):s.deep?1:0));return s}
const save=readSave((()=>{try{return localStorage.getItem('dig-deeper')}catch(e){}})());
const ups=()=>kit||save.up,gear=(k,f='lv')=>SHOP[k][f][ups()[k]|0];
const store=()=>{if(practice)return;try{localStorage.setItem('dig-deeper',JSON.stringify(save))}catch(e){}};

// King Geode's hall: solid walls, a pink crust for a roof, three ledges to stand on
const HALL={x0:13,x1:47,y0:L2+2,y1:L2+17,mid:30},inHall=()=>H.y>(L2+1.6)*C&&H.y<=(L2+17)*C+8;
function hall(){const F=HALL;for(let x=F.x0;x<F.x1;x++){T[id(x,L2)]=T[id(x,L2+1)]=SEAL;for(let y=F.y0;y<F.y1;y++)T[id(x,y)]=0}
 for(const[a,b,y]of[[F.x0,F.x0+6,F.y1-6],[F.x1-6,F.x1,F.y1-6],[F.mid-3,F.mid+3,F.y1-10]])for(let x=a;x<b;x++)T[id(x,y)]=SEAL;
 for(const x of[F.x0+2,F.x1-2])things.push({k:'air',heal:40,x:x*C,y:(F.y1-6)*C,vy:0});things.push({k:'air',heal:40,x:F.mid*C,y:(F.y1-10)*C,vy:0});
 for(let y=F.y1;y<L3;y++)for(let x=F.mid-2;x<F.mid+2;x++)T[id(x,y)]=PLUG}
// Queen Scoria's pit: a black glass roof, two lava pools, two ledges and four water pods
const PIT={x0:13,x1:47,y0:L4,y1:L4+13,mid:30,pools:[[19,24],[36,41]],pods:[16.5,27,33,43.5]},inPit=()=>H.y>(L4-.4)*C&&H.y<=PIT.y1*C+8,PF=PIT.y1*C,isBoss=m=>m.k==='boss'||m.k==='worm';
function pit(){const F=PIT;for(let y=L4-2;y<L5;y++)for(let x=0;x<GW;x++){const i=id(x,y),inn=x>=F.x0&&x<F.x1;OR[i]=0;LV[i]=0;T[i]=!inn||y>=F.y1?BED:y<L4?HATCH:0}
 for(const[a,b]of F.pools){for(let x=a;x<b;x++)for(let y=F.y1;y<F.y1+2;y++)T[id(x,y)]=0,LV[id(x,y)]=8;for(let x=a+1;x<b-1;x++)T[id(x,F.y1-6)]=BED;things.push({k:'air',heal:40,x:(a+b)/2*C,y:(F.y1-6)*C,vy:0})}
 for(let y=F.y1;y<L5;y++)for(let x=F.mid-2;x<F.mid+2;x++)T[id(x,y)]=PLUG;
 pods=F.pods.map(x=>({x:x*C,y:PF-232,full:1}))}
/* ---------- The Furnace: lava pools, sealed lava pockets and the richest ore ----------
 LV holds how full of lava each open cell is, 0 to 8. */
function furnace(finds){const lo=L3+2,hi=L4-3,rooms=[{x:GW/2-9,y:L3-2,w:18,h:11},...finds];
 const set=(x,y,k)=>{if(x>1&&x<GW-2&&y>L3&&y<hi)OR[id(x,y)]=k};
 for(let i=0;i<150;i++){let y=ri(lo+2,hi-2),x=ri(3,GW-4);const d=(y-L3)/96,q=R(),k=q<.2-d*.1?4:q<.48-d*.1?5:q<.92-d*.16?6:7;for(let n=k===7?ri(2,4):ri(4,7);n--;){set(x,y,k);R()<.5?x+=R()<.5?1:-1:y+=R()<.5?1:-1}}
 for(let i=0;i<46;i++){const x=ri(3,GW-6),y=ri(lo+3,hi-3);for(let a=0;a<ri(2,4);a++)for(let b=0;b<2;b++)if(!OR[id(x+a,y+b)])T[id(x+a,y+b)]=2}
 const free=(x,y,w,h,m)=>!rooms.some(r=>x<r.x+r.w+m&&r.x<x+w+m&&y<r.y+r.h+m&&r.y<y+h+m),open=(x,y,l=0)=>{const i=id(x,y);T[i]=0;OR[i]=0;LV[i]=l};
 for(let i=0,n=0;i<500&&n<15;i++){const w=ri(13,20),h=ri(6,8),x=ri(3,GW-w-3),y=ri(lo+4,hi-h-4);if(!free(x,y,w,h+3,3))continue;n++;rooms.push({x,y,w,h:h+3});
  for(let b=0;b<h;b++)for(let a=0;a<w;a++){const e=Math.min(a,w-1-a)+b*1.1;if(e>=1.6-R()*.6||b===h-1)open(x+a,y+b)}
  // a pool sunk into the floor, with solid ground on both sides
  const pw=ri(5,Math.min(9,w-7)),px=x+ri(3,w-pw-3),fy=(y+h)*C;for(let a=0;a<pw;a++)for(let b=0;b<2;b++)if(!(b&&(a===0||a===pw-1)))open(px+a,y+h+b,8);
  for(let a=-1;a<=w;a++)for(let b=0;b<3;b++){const i=id(x+a,y+h+b);if(T[i]===2)T[i]=1}
  const dry=[];for(let a=1;a<w-1;a++)if(x+a<px-1||x+a>px+pw)dry.push((x+a+.5)*C);mixUp(dry);const put=()=>dry.pop()??(x+1.5)*C,d=(y-L3)/96;
  for(let k=ri(2,3);k--;){const c=R()<.25?'green':R()<.55?'blue':'pink';things.push({k:'gem',c,v:Math.round(GEMS[c].v*4.4/5)*5,x:put(),y:fy,vy:0,s:.95+R()*.2})}
  if(R()<.75)things.push({k:'air',x:put(),y:fy,vy:0});
  if(R()<.7)addMon('fin',(px+pw/2)*C,fy+C,false);for(let k=ri(1,2);k--;)addMon('cinder',put(),fy-1,false);if(R()<.35+d*.35)addMon('smelt',put(),fy-1,false)}
 for(let i=0,n=0;i<500&&n<30;i++){const w=ri(3,8),h=ri(2,4),tilt=R()*1.4-.7,x=ri(3,GW-w-4),y=ri(lo+4,hi-h-2);if(!free(x,y,w,h,2))continue;n++;rooms.push({x,y,w,h});for(let b=0;b<h;b++)for(let a=0;a<w;a++){const u=(a+.5)/w*2-1,q=(b+.5)/h*2-1+u*tilt;if(u*u+q*q<1.05+R()*.35)open(x+a,y+b,8)}}}
// lava falls, spreads sideways, and thin puddles cool away
let lavaDir=1;
function flowLava(){lavaDir=-lavaDir;const y0=L3-1;for(let y=L5-3;y>=y0;y--)for(let q=0;q<GW;q++){const x=lavaDir>0?q:GW-1-q,i=id(x,y);let v=LV[i];if(!v)continue;if(T[i]){LV[i]=0;continue}
  const b=i+GW;if(!T[b]&&LV[b]<8){const m=Math.min(v,8-LV[b]);LV[b]+=m;v-=m;LV[i]=v;if(!v)continue;if(LV[b]<8)continue}
  for(const d of[lavaDir,-lavaDir]){const n=i+d;if(!T[n]&&LV[n]<v-1){const m=Math.max(1,(v-LV[n])>>1);LV[n]+=m;v-=m;LV[i]=v}}
  if(v===1&&R()<.06)LV[i]=0}}
const lavaAt=(x,y)=>{const a=Math.floor(x/C),b=Math.floor(y/C);if(b<0||b>=GH||a<0||a>=GW)return false;const v=LV[id(a,b)];return v>0&&y>(b+1)*C-v/8*C-2};
const steam=(x,y,n=3)=>{for(let i=0;i<n;i++)fx.push({x:x+(R()-.5)*22,y,vx:(R()-.5)*40,vy:-50-R()*80,l:.5+R()*.5,r:4+R()*6,c:'#d9c8c0',g:-60})};
let hissT=0;function coolLava(x,y0,y1){for(let y=Math.max(L3,y0);y<=Math.min(GH-3,y1);y++)for(let a=-4;a<4;a++){const i=id(x+a,y);if(LV[i]){LV[i]=0;if(R()<.4)steam((x+a+.5)*C,(y+.5)*C);if(time-hissT>.4){hissT=time;beep(1900,.3,'sawtooth',.03,-900)}}}}
function makeHero(){H={x:HOLE-120,y:0,vx:0,vy:0,w:19,h:54,face:1,ax:1,ay:0,hp:gear('suit')+20*pk(3),hpMax:gear('suit')+20*pk(3),air:gear('air')+10*pk(1),airMax:gear('air')+10*pk(1),boost:1,bag:[],tnt:gear('tnt')+pk(0),relics:[],lost:-1,hurt:0,ground:true,walk:0,drill:0,hit:0,choke:0,max:0,t0:time,kills:0,got:0,tntUsed:0,toys:toyN()};}
function makeMoles(){moles=[];for(let i=0;i<gear('mole');i++)moles.push({x:H.x-40-i*26,y:H.y,st:'home',t:i*.6,i,face:1})}
function newWorld(low){if(daily)RNG=seeded(daily.day*104729+17);try{buildWorld(low)}finally{RNG=Math.random}}
function buildWorld(low){
 T=new Uint8Array(GW*GH).fill(1);OR=new Uint8Array(GW*GH);HPc=new Float32Array(GW*GH);LV=new Uint8Array(GW*GH);things=[];mons=[];fx=[];floats=[];rings=[];bombs=[];shots=[];haz=[];king=null;moles=[];guns=[];chunks={};lift=null;time=0;shake=0;wave=0;
 const vein=(k,x,y,n)=>{for(let i=0;i<n;i++){if(x>1&&x<GW-2&&y>2&&y<L2-1)OR[id(x,y)]=k;R()<.5?x+=R()<.5?1:-1:y+=R()<.5?1:-1}};
 for(let i=0;i<95;i++){const y=ri(5,L1-4),d=y/L1,r=R(),k=r<.62-d*.75?1:r<.95-d*.62?2:3;vein(k,ri(3,GW-4),y,ri(4,8))}
 for(let i=0;i<85;i++){const y=ri(L1+4,L2-3),d=y/L1-1,q=R(),k=q<.42-d*.2?3:q<.9-d*.12?4:5;vein(k,ri(3,GW-4),y,k===5?ri(2,4):ri(4,8))}
 for(let i=0;i<88;i++){const x=ri(3,GW-5),y=ri(12,L2-4);for(let a=0;a<ri(2,4);a++)for(let b=0;b<2;b++)if(!OR[id(x+a,y+b)])T[id(x+a,y+b)]=2}
 // singing crystals: worth a lot, but drilling them rings like a bell
 for(let i=0;i<34;i++){let x=ri(4,GW-5),y=ri(L1+5,L2-4);for(let n=ri(2,5);n--;){if(x>2&&x<GW-3&&y>L1+3&&y<L2-1){T[id(x,y)]=SING;OR[id(x,y)]=0}R()<.6?x++:y++}}
 const finds=planFinds(),rooms=[...finds];
 const cave=(low,want)=>{const lo=low?L1+5:13,hi=low?L2-2:L1-1;let got=0;
  for(let i=0;i<300&&got<want;i++){const w=low?ri(10,18):ri(8,15),h=low?ri(5,7):ri(4,6),x=ri(3,GW-w-3),y=ri(lo,hi-h-4);
   if(rooms.some(r=>x<r.x+r.w+3&&r.x<x+w+3&&y<r.y+r.h+3&&r.y<y+h+3))continue;rooms.push({x,y,w,h});got++;
   for(let b=0;b<h;b++)for(let a=0;a<w;a++){const e=Math.min(a,w-1-a)+b*1.1;if(e>=1.6-R()*.6||b===h-1){T[id(x+a,y+b)]=0;OR[id(x+a,y+b)]=0}}
   for(let a=0;a<w;a++)if(T[id(x+a,y+h)]===2)T[id(x+a,y+h)]=1;
   const d=(y+h)/L1-(low?1:0),fy=(y+h)*C,spot=mixUp([...Array(w-2)].map((_,k)=>x+1.5+k)),put=()=>(spot.pop()??x+2)*C;
   for(let k=low?ri(2,3):ri(1,3);k--;){const c=low?(R()<.45-d*.3?'green':R()<.6-d*.2?'blue':'pink'):R()<.55-d*.4?'green':R()<.75-d*.35?'blue':'pink';things.push({k:'gem',c,v:GEMS[c].v*(low?2:1),x:put(),y:fy,vy:0,s:(low?.85:.62)+R()*.2})}
   if(R()<(low?.65:.5))things.push({k:'air',x:put(),y:fy,vy:0});
   if(!low){for(let k=d<.25?1:ri(1,1+Math.round(d*1.4));k--;)addMon('grub',put(),fy-2,false);if(d>.3&&R()<.6)addMon('bat',(x+w/2)*C,(y+1.4)*C,false)}
   else{if(R()<.55)addMon('mimic',put(),fy-1,false);if(R()<.6)addMon('shard',put(),fy-2,false);else addMon('grub',put(),fy-2,false);if(R()<.6)addMon('spit',(x+w/2)*C,(y+2.2)*C,false)}}};
 cave(false,19);cave(true,17);
 for(let y=L1;y<L1+2;y++)for(let x=2;x<GW-2;x++){T[id(x,y)]=GATE;OR[id(x,y)]=0}
 for(let y=0;y<GH;y++)for(const x of[0,1,GW-2,GW-1])T[id(x,y)]=BED;
 for(let y=L2;y<L3;y++)for(let x=0;x<GW;x++){T[id(x,y)]=BED;OR[id(x,y)]=0}
 for(let y=GH-2;y<GH;y++)for(let x=0;x<GW;x++)T[id(x,y)]=BED;
 hall();furnace(finds);carveFinds(finds);pit();hollow();gags=[];bolts=[];arcs=[];posts=[];hideHen();
 for(let y=0;y<5;y++)for(let x=GW/2-2;x<GW/2+2;x++){T[id(x,y)]=0;OR[id(x,y)]=0}
 makeHero();
 if(low===true||low===1){for(let y=0;y<L1+5;y++)for(let x=GW/2-2;x<GW/2+2;x++){T[id(x,y)]=0;OR[id(x,y)]=0}for(let y=L1+2;y<L1+5;y++)for(let x=GW/2-5;x<GW/2+5;x++){T[id(x,y)]=0;OR[id(x,y)]=0}H.x=HOLE;H.y=H.max=(L1+5)*C;H.low=true}
 if(low===2){for(let y=L3+1;y<L3+7;y++)for(let x=GW/2-6;x<GW/2+6;x++){T[id(x,y)]=0;OR[id(x,y)]=0}H.x=HOLE;H.y=H.max=(L3+7)*C;H.low=H.snore=H.fire=true}
 if(low===3){for(let y=L4-17;y<L4-2;y++)for(let x=GW/2-10;x<GW/2+10;x++){const i=id(x,y),inn=y>=L4-14&&y<L4-8&&x>=GW/2-6&&x<GW/2+6;T[i]=inn?0:1;LV[i]=OR[i]=0}mons=mons.filter(m=>Math.abs(m.x-HOLE)>11*C||m.y<(L4-18)*C);things=things.filter(t=>Math.abs(t.x-HOLE)>10*C||t.y<(L4-17)*C||t.y>L4*C);H.x=HOLE;H.y=H.max=(L4-8)*C;H.low=H.snore=H.fire=true}
 if(low===4){H.x=HOLE;H.y=H.max=(L5+11)*C;H.low=H.snore=H.fire=H.rumble=H.hollow=true}
 king=addMon('boss',HALL.mid*C,HALL.y1*C-1,false);
 worm=addMon('worm',PIT.mid*C,PF,false);
 makeMoles();
}
const cap=()=>gear('bag')+6*pk(2),load=()=>H.bag.length/cap(),worth=()=>H.bag.reduce((a,b)=>a+b.v,0);
function take(it,x,y){
 if(H.bag.length>=cap()){const i=H.bag.reduce((m,b,k)=>b.v<H.bag[m].v?k:m,0);if(H.bag[i].v>=it.v){if(time-(take.t||-9)>2){take.t=time;say('Bag is full. Ring the bell!');float('bag full',x,y,'#ffb09a')}return false}H.bag.splice(i,1)}
 H.bag.push(it);H.got++;float('+'+it.v,x,y,'#ffe07a');beep(Math.min(1600,520+it.v*7),.07,'triangle',.12);return true}
function dig(x,y,by){const i=id(x,y),t=T[i];if(!t||(t===BED&&!(by==='lift'&&(y>=HALL.y1-1&&y<L3||lift.fy>L5*C&&y>=L4-2&&y<L5)))||y<0||((t===GATE||t===SEAL||t===PLUG||t===HATCH)&&by!=='me'&&by!=='lift'))return;T[i]=0;touch(x,y);const px=(x+.5)*C,py=(y+.5)*C;debris(px,py,by==='lift'?2:4,y);
 if(t===SING&&(by==='me'||by==='tnt')){if(by==='me')take(SINGV,px,py-10);else things.push({k:'ore',o:{...SINGV,c:['#e06ac8','#ffd9f2']},x:px,y:py,vy:-60,s:1});sing(px,py)}
 if(OR[i]){const o=ORE[OR[i]];OR[i]=0;if(by==='me')take({n:o.n,v:o.v},px,py-10);else if(by==='tnt')things.push({k:'ore',o:o,x:px,y:py,vy:-60,s:1})}}
const touch=(x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const c=chunks[Math.floor((x+a)/CH)+','+Math.floor((y+b)/CH)];if(c)c.dirty=true}};
let singT=-9;function sing(x,y){if(time-singT<.5)return;singT=time;rings.push({x,y,t:.2,pink:1});wakeUp(480);beep(1046,.7,'sine',.12);beep(1568,.5,'sine',.08);if(!save.sung){save.sung=1;store();say('That crystal rang! Monsters heard it.',true,4)}}
const hard=(x,y)=>{const i=id(x,y);return T[i]===BED?1e9:T[i]===2?.95:T[i]===GATE||T[i]===SEAL||T[i]===PLUG||T[i]===HATCH?.7:.13+Math.min(1,y/L1)*.3+cl(y/L1-1,0,1.7)*.15+(OR[i]?.1:0)};

/* ---------- monsters ---------- */
function addMon(k,x,y,awake){const low=y>L1*C,fire=y>(L3-1)*C&&y<=L5*C,d=fire?1+cl((y/C-L3)/96,0,1)*.5:low?Math.min(1,y/C/L1-1):y/C/L1,big=k==='grub'&&R()<d*.35+(awake?greed()*.35:0);mons.push({k,x,y,vx:0,vy:0,awake,big,low,hp:k==='bat'?3:k==='shard'?12+d*7:k==='cinder'?5:k==='fin'?16+d*4:k==='smelt'?26+d*10:k==='spit'?5+d*4:k==='mimic'?8+d*5:(big?12:4+d*4)+(low?2:0),max:0,face:R()<.5?1:-1,cd:0,cd2:1+R(),wind:0,dash:0,stun:0,chew:0,hurt:0,fire,c:fire?4:low?3:ri(0,2),t:R()*9});const m=mons[mons.length-1];if(k==='boss')Object.assign(m,{big:false,hp:250,st:'sleep',c1:0,n:0,open:0,face:-1});if(k==='worm')Object.assign(m,{big:false,hp:370,st:'sleep',s:0,h:0,n:0,face:-1});m.max=m.hp;return m}
const mid=m=>m.y-(m.k==='boss'?48:m.k==='worm'?62:14),girth=m=>isBoss(m)?52:0;
// a richer bag draws a bigger crowd to the bell
// the king's heart doesn't count: monsters won't come near it
const lure=()=>H.bag.reduce((a,b)=>a+(/heart/.test(b.n)?0:b.v),0);
const rich=()=>inHollow()?cl((lure()-12000)/8000,0,1):inFire()?cl((lure()-6500)/3500,0,1):cl((lure()-3400)/1800,0,1);
const greed=()=>{const k=inHollow()?6:inFire()?3.6:inCaves()?2.4:1;return cl((lure()-600*k)/(1400*k),0,1.35)+rich()*.5};
function wakeUp(r){for(const m of mons)if(!isBoss(m)&&Math.hypot(m.x-H.x,m.y-H.y)<r)m.awake=true}
function blocked(x,y,w,h){for(let b=Math.floor((y-h)/C);b<=Math.floor((y-.01)/C);b++)for(let a=Math.floor((x-w)/C);a<=Math.floor((x+w-.01)/C);a++)if(solid(a,b))return true;return false}
function move(o,dt,w,h){let hx=0,hy=0;const st=Math.max(1,Math.ceil(Math.max(Math.abs(o.vx),Math.abs(o.vy))*dt/8));
 for(let s=0;s<st;s++){const nx=o.x+o.vx*dt/st;if(!blocked(nx,o.y,w,h))o.x=nx;else{hx=Math.sign(o.vx);o.vx=0}
  const ny=o.y+o.vy*dt/st;if(!blocked(o.x,ny,w,h))o.y=ny;else{hy=Math.sign(o.vy);if(o.vy>0){const f=Math.floor(ny/C)*C;if(f>=o.y&&!blocked(o.x,f,w,h))o.y=f}o.vy=0}}
 return{hx,hy}}
function flowField(){flow.clear();const s=[Math.floor(H.x/C),Math.floor((H.y-26)/C)],q=[[...s,0]];flow.set(id(...s),0);for(let i=0;i<q.length&&i<1500;i++){const[x,y,d]=q[i];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(Y<0||solid(X,Y)||flow.has(id(X,Y)))continue;flow.set(id(X,Y),d+1);q.push([X,Y,d+1])}}}
function spawnWave(){if(inHollow())return voidWave();if(worm.dead&&inPit()&&R()<.68)return; // few monsters dare to come once their queen is gone
 const d=deep(),low=inCaves();if(mons.filter(m=>m.awake).length>=(inFire()?13+deep3()*3+greed()*5:low?8+deep2()*4+greed()*5:6+d*8+greed()*9)*gear('bell'))return;
 if(R()<(inFire()?.2:.2+d*.3)){const o=[...flow].filter(([,n])=>n>9&&n<16);if(o.length){const i=o[ri(0,o.length-1)][0];addMon(!inFire()&&low&&R()<.55?'spit':'bat',(i%GW+.5)*C,(Math.floor(i/GW)+.5)*C,true);return}}
 for(let k=0;k<20;k++){const a=R()<.5?-1:1,x=H.x+a*(270+R()*150),y=H.y-R()*90+20,cx=Math.floor(x/C),cy=Math.floor(y/C);if(cx<3||cx>GW-4||cy<3||cy>GH-3)continue;
  for(let q=0;q<2;q++)for(let p=0;p<2;p++)dig(cx+p,cy-q,'mon');if(blocked((cx+1)*C,(cy+1)*C-1,13,24))continue;const f=rich();addMon(inFire()?(R()<.36?'cinder':R()<.42+f*.25?'smelt':'grub'):low&&R()<.32+f*.25?'shard':'grub',(cx+1)*C,(cy+1)*C-1,true);if(f>0){const m=mons[mons.length-1];m.hp*=1+f*.6;if(m.max)m.max=m.hp;m.tough=f}return}}
/* cinders blow up: killing one lights its fuse, so step back */
function light(m,t){if(m.fuse>0)return;m.fuse=t;m.awake=true;beep(700,.35,'square',.07,500)}
function pop(m){if(m.dead)return;m.dead=true;shake=Math.max(shake,.3);rings.push({x:m.x,y:m.y-12,t:.6,boom:1});beep(75,.35,'sawtooth',.2,-35);const cx=m.x/C,cy=(m.y-12)/C;for(let y=Math.floor(cy-2);y<=cy+2;y++)for(let x=Math.floor(cx-2);x<=cx+2;x++)if(y>L3&&x>1&&x<GW-2&&y<GH-2&&Math.hypot(x+.5-cx,y+.5-cy)<1.75)dig(x,y,'tnt');
 for(const o of mons)if(o!==m&&!o.dead&&Math.hypot(o.x-m.x,o.y-m.y)<80)o.k==='cinder'?light(o,.15+R()*.2):hitMon(o,9);
 if(!over&&!(lift&&lift.st==='up')&&Math.hypot(H.x-m.x,H.y-26-(m.y-12))<72&&H.hurt<=0)hurtHero(23,Math.sign(H.x-m.x)||1);
 for(let i=0;i<22;i++){const a=R()*6.3,v=60+R()*260;fx.push({x:m.x,y:m.y-12,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.3+R()*.35,r:3+R()*6,c:['#fff3b0','#ffb53c','#ff5a2a'][i%3],g:200})}}
function hitMon(m,n){if(m.k==='worm')return hitWorm(m,n);if(m.k==='boss')return hitKing(m,n);if(m.k==='cinder'){m.hp-=n;m.hurt=.12;m.awake=true;if(m.hp<=0&&!(m.fuse>0)){light(m,.55);m.vx=(Math.sign(m.x-H.x)||1)*300;m.vy=-170}return}m.hp-=n;m.hurt=.12;m.awake=true;if(m.dead)return;if(m.hp<=0){m.dead=true;if(m.hollow)dropLoot(m);for(let i=0;i<9;i++)fx.push({x:m.x,y:m.y-14,vx:(R()-.5)*260,vy:-R()*240,l:.5+R()*.3,r:3+R()*4,c:(m.k==='mimic'?G.pink:m.hollow?G.star:m.k==='spit'||m.k==='shard'?G.blue:MC[m.c])[i%3],g:600});beep(170,.14,'square',.09,-90);if(m.k==='mimic')for(let i=0;i<2;i++)things.push({k:'ore',o:{n:'pink gem',v:130,c:['#f06ab8','#ffd9f2']},x:m.x+i*16-8,y:m.y-14,vy:-160,s:1});if(R()<.4)things.push({k:'puff',x:m.x,y:m.y-10,vy:-40})}}
// new cave monsters, all facing right
const shardback=()=>{for(const q of[-20,-6,10,22])ln(`M${q} -8l${q>0?4:-4} 9`,'#16324a',7);for(const[q,h,z,c]of[[-24,-20,.62,'blue'],[-10,-30,.8,'pink'],[7,-32,.72,'blue']])at(q,h,z,q*.018,gem(G[c]));
 pa('M-36 -9Q-37 -38 -4 -40Q30 -40 37 -16Q36 -2 2 -1Q-32 -1 -36 -9Z',lg(0,-40,0,0,'#3f7fae','#1f3f6e'));for(const[q,w]of[[-22,-26],[-6,-32],[10,-31]])el(q,w,6,4,'#7fc4e8');pa('M30 -20L56 -27L38 -9Z','#c9f7ff');pa('M30 -20L56 -27L36 -17Z','#ffffff');eye(18,-24,7,1);eye(31,-22,5.5,1);ln('M10 -34L24 -30M27 -29L37 -30','#16324a',4);pa('M12 -11Q22 -6 34 -11Q30 -3 22 -3Q14 -3 12 -11Z','#141c33')};
const prism=()=>{for(const[q,h,t]of[[-25,-14,-.5],[25,-16,.5],[-19,-48,.6],[20,-46,-.6]])at(q,h,1,t,()=>pa('M0 -9L5 0L0 9L-5 0Z','#ffb0f0'));pa('M0 -66L20 -38L12 -6L0 4L-12 -6L-20 -38Z',lg(-20,0,20,0,'#f2b4ff','#9a4fd0','#5a2a9c'));pa('M0 -66L20 -38L4 -34L-20 -38Z','#ffffff55');pa('M-20 -38L4 -34L0 4L-12 -6Z','#ffffff22');el(3,-26,11,11,'#2a1040');eye(4,-26,9.5,1);ln('M-8 -40L15 -36','#3a1458',4)};
const mimic=()=>{ln('M-12 -6l-6 8M10 -6l6 8','#5a1f4a',6);gem(G.pink)();pa('M-22 -4Q-22 -24 0 -24Q24 -24 24 -4Q18 2 0 2Q-18 2 -22 -4Z','#8a2f70');pa('M-14 -14Q2 -8 22 -14Q20 0 4 0Q-12 0 -14 -14Z','#2a0f22');for(const q of[-9,-2,5,12,18])pa(`M${q-3} -12l3 7l3 -7Z`,'#fff8e4');eye(-3,-30,6.5,1);eye(11,-30,6.5,1);ln('M-11 -39L0 -35M8 -35L19 -39','#5a1f4a',4)};
const moleArt=()=>{bx(-15,-5,9,6,3,'#e8a08a');bx(5,-5,9,6,3,'#e8a08a');pa('M-20 -3Q-23 -27 0 -29Q19 -28 20 -10Q19 -2 6 -1H-12Q-19 -1 -20 -3Z',lg(0,-29,0,0,'#7a5a4c','#4b342c'));el(3,-8,11,6,'#a5806c');el(20,-13,5,4.4,'#ff8fa8');el(11,-18,1.9,2.4,'#1d1020');el(11.6,-18.8,.7,.8,'#fff');pa('M-12 -24Q-11 -38 2 -38Q15 -37 15 -24Z','#ffc531');bx(-14,-26,32,4,2,'#d98a18');el(11,-30,4,4,'#fffbd6');ln('M17 -7L25 -6M17 -10L24 -11','#4b342c',1.2)};
const turretArt=(l=1,head=true,base=true)=>{if(base){bx(-17,-7,34,8,3,'#5d6771');bx(-4,-26,8,20,2,'#77828d')}if(head)gunHead(l,0,-34)};
const gunHead=(l,x,y)=>at(x,y,1,0,()=>{const c=l>1?['#ff9a7a','#b8322a']:['#ffc23f','#d97e16'];bx(9,-7,l>1?24:20,5,2,'#77828d');bx(9,1,l>1?24:20,5,2,'#5d6771');bx(-15,-10,28,19,6,lg(0,-10,0,9,...c));el(-4,0,3.5,3.5,'#2b1b33')});
const crownArt=()=>{pa('M-22 0L-27 -22L-13 -11L0 -29L13 -11L27 -22L22 0Z',lg(0,-29,0,0,'#ffe98a','#e0951c'));bx(-22,-5,44,7,2,'#c97a14');for(const[x,y,c]of[[-26,-23,'#8fe6ff'],[0,-30,'#ff7ac0'],[26,-23,'#8fe6ff']])el(x,y,4,4,c);el(0,-1.5,4,3,'#ff5fb0')};
const kingArt=(o,shut)=>()=>{for(const x of[-44,-16,20,46])bx(x-11,-16,22,17,7,'#2c1748');
 for(const[x,y,z,a,c]of[[-56,-58,1.05,-.75,'blue'],[-38,-84,1.35,-.42,'pink'],[-10,-98,1.5,-.12,'blue'],[-62,-34,.8,-1.05,'pink']])at(x,y+18,z,a,gem(G[c]));
 pa('M-66 -12Q-76 -62 -44 -88Q-14 -108 24 -98Q64 -86 70 -46Q74 -14 56 -8Q0 2 -56 -6Z',lg(0,-104,0,0,o?'#7a4a9c':'#8a56c8',o?'#4c2a70':'#5a2f92','#371a5e'));
 for(const[x,y,q,p]of[[-46,-58,11,7],[-28,-80,9,6],[-52,-34,8,6],[-20,-52,7,5]])el(x,y,q,p,'#a97be0');
 if(o){pa('M-50 -70L-34 -56L-44 -42L-24 -30L-34 -14L-14 -22L-8 -44L-24 -58L-18 -76Z','#ff5fb0');pa('M-42 -66L-30 -54L-36 -42L-18 -32L-16 -42L-30 -56Z','#ffe0f4')}
 pa('M-4 -40Q30 -52 68 -40Q72 -14 52 -8Q20 -2 -2 -12Q-10 -24 -4 -40Z','#22102f');for(const x of[6,20,34,48])pa(`M${x-6} -44L${x+1} ${shut?-30:-27}L${x+8} -45Z`,'#fff4d8');for(const x of[12,27,42])pa(`M${x-6} -8L${x} -21L${x+7} -8Z`,'#fff4d8');
 if(shut)ln('M4 -66Q14 -58 24 -66M36 -66Q46 -58 56 -66','#1d1020',5);else if(o){for(const x of[14,46])ln(`M${x-9} -76L${x+9} -58M${x+9} -76L${x-9} -58`,'#ffffff',6)}else{eye(14,-68,13,1);eye(46,-67,12,1);ln('M-4 -88L26 -80M36 -79L62 -87','#22102f',8)}
 at(20,-94,1.05,.1,crownArt)};
const EMBER=['#fff0b0','#ff9a2c','#d6461a'];
// Queen Scoria: head and body pieces, molten or stone
const queenCrown=()=>{pa('M-24 0L-30 -20L-15 -10L-9 -30L0 -13L9 -30L15 -10L30 -20L24 0Z',lg(0,-30,0,0,'#5a4a58','#241a26'));bx(-24,-5,48,7,2,'#3a2c3a');for(const[x,y]of[[-29,-21],[-9,-31],[9,-31],[29,-21]])el(x,y,4,4,'#ff8a2a');el(0,-1.5,5,3.5,'#ffe27a')};
const wormSeg=o=>()=>{pa('M-40 -6Q-46 -30 -30 -40Q0 -50 30 -40Q46 -30 40 -6Q0 8 -40 -6Z',o?lg(-40,0,40,0,'#a39cab','#77707f','#544d5c'):lg(-40,0,40,0,'#ff9a3c','#e2501e','#8f2418'));
 pa('M-41 -20Q-46 -31 -31 -40Q0 -50 31 -40Q46 -31 41 -20Q0 -8 -41 -20Z',o?lg(0,-46,0,-10,'#c0bac6','#857e8d'):lg(0,-46,0,-10,'#5e3440','#33191f'));for(const x of[-24,-6,13,28])el(x,-32+Math.abs(x)*.12,6,4,o?'#dcd7e0':'#8a5058');
 for(const d of[-1,1])pa(`M${d*36} -34L${d*58} -40L${d*41} -20Z`,o?'#8d8694':'#4a2630');if(!o)ln('M-36 -9Q0 5 36 -9','#ffe27a',3.5);else ln('M-20 -26l8 9l-5 9M14 -34l5 10l9 5','#4d4655',2.5)};
const wormHead=o=>()=>{for(const[x,y,q]of[[-34,-60,-1],[-40,-34,-1]])pa(`M${x} ${y-8}L${x-30} ${y-20}L${x+4} ${y+12}Z`,o?'#8d8694':'#4a2630');
 pa('M-42 -10Q-54 -62 -20 -82Q20 -94 46 -70Q58 -56 52 -40L-6 -22Q-10 0 -42 -10Z',o?lg(0,-88,0,0,'#c4bec9','#857e8d','#5b5463'):lg(0,-88,0,0,'#6b3a46','#42202a','#2a1218'));
 pa('M-22 -8Q-10 -32 10 -32L60 -46Q64 -16 36 0Q4 10 -22 -8Z',o?'#3e3846':lg(0,-44,0,2,'#fff0a0','#ff8a2a','#c8301a'));pa('M-26 -10Q-6 0 14 -2Q40 -6 58 -26Q60 4 30 14Q-6 20 -26 -10Z',o?lg(0,-20,0,14,'#9a93a2','#625b6a'):lg(0,-20,0,14,'#5e3440','#33191f'));
 for(const[x,y]of[[6,-32],[21,-36],[36,-40],[50,-43]])pa(`M${x-6} ${y}L${x+2} ${y+17}L${x+8} ${y-3}Z`,o?'#dcd7e0':'#fff4d8');for(const[x,y]of[[12,-1],[28,-5],[43,-14]])pa(`M${x-6} ${y}L${x+1} ${y-14}L${x+7} ${y-3}Z`,o?'#dcd7e0':'#fff4d8');
 for(const[x,y,q,p]of[[-28,-50,8,5],[-20,-68,7,5],[-34,-28,6,4]])el(x,y,q,p,o?'#dcd7e0':'#8a5058');
 if(o){for(const x of[10,34])ln(`M${x-8} -68L${x+8} -53M${x+8} -68L${x-8} -53`,'#3e3846',5)}else{el(10,-60,13,13,'#ffe27a');el(34,-62,11,11,'#ffe27a');el(14,-59,4,8,'#2a1218');el(37,-61,3.5,7,'#2a1218');ln('M-8 -76L22 -70M26 -72L50 -78','#2a1218',7)}
 at(2,-82,1,-.08,queenCrown)};
const podArt=()=>{pa('M-24 -10Q-30 -34 0 -46Q30 -34 24 -10Q16 12 0 12Q-16 12 -24 -10Z',lg(0,-44,0,12,'#c6f6ff','#4fc3ea','#1f74b8'));el(-9,-20,6,10,'#ffffffcc');el(8,-4,4,4,'#ffffff88');pa('M-15 -34Q0 -56 15 -34Q0 -28 -15 -34Z','#4f8f6a')};
function drawWorm(m,lights){const o=m.st==='stone',hit=m.hurt>0?'!':'',k=o?'S':'';bake('wseg'+k,1,wormSeg(o),{white:1,R:74});bake('whead'+k,1.05,wormHead(o),{white:1,R:104});const seg=SP['wseg'+k+hit],head=SP['whead'+k+hit];
 // cracks glow where she is about to come up
 if(m.st==='warn'||m.st==='under'&&m.h<.3)for(const x of m.st==='warn'&&m.leap?[m.x0,m.x1]:[m.x]){const w=m.st==='warn'?62:30;g.globalAlpha=m.st==='warn'?.65+.35*Math.sin(time*26):.5;el(x,PF-1,w,7,'#ff5a1e');el(x,PF-1,w*.6,4,'#ffe27a');g.globalAlpha=1;lights.push([x,PF-10,m.st==='warn'?150:80,.9,'255,120,40',.5])}
 if(m.h<=0)return;g.save();g.beginPath();g.rect(m.x-1500,PF-900,3000,903);g.clip();
 if(m.st==='leap'){for(let i=11;i>=0;i--){const q=m.q-i*.046;if(q<-.1||q>1.1)continue;const a=leapAt(m,q),b=leapAt(m,q+.02),an=Math.atan2(b.y-a.y,b.x-a.x);if(i)spr(seg,a.x,a.y+20,1,an+Math.PI/2,1-i*.035,1-i*.035);else spr(head,a.x,a.y+34,m.face,m.face>0?an*.7:-(Math.PI-Math.abs(an))*Math.sign(an)*.7);if(i%3===0)lights.push([a.x,a.y,110,.9,'255,130,50',.28])}}
 else{const H0=118*m.h,j=m.st==='roar'?(R()-.5)*5:0;for(let i=0;i<5;i++){const y=PF+26-i*30+(1-m.h)*150;spr(seg,m.x+(o?0:Math.sin(m.t*3+i*.9)*5)+j,y,1,0,1.02-i*.035,1)}
  spr(head,m.x+(o?0:Math.sin(m.t*3+4.5)*6)+j+m.face*4,PF-H0+(1-m.h)*32+26,m.face,o?0:Math.sin(m.t*2.4)*.05);lights.push([m.x,PF-90,200,1,o?'190,220,235':'255,130,50',o?.18:.34],[m.x,PF-20,120,.9,'255,120,40',o?.05:.25])}
 g.restore()}
function drawPods(vis,lights){for(const p of pods)if(vis(p.x,p.y,260)){ln(`M${p.x} ${PIT.y0*C-2}V${p.y-38}`,'#3f6f58',5);const k=.35+.65*p.full,b=p.full>=1?1+Math.sin(time*3+p.x)*.03:1;spr(bake('pod',1,podArt,{R:56}),p.x,p.y-(1-k)*34,1,Math.sin(time*1.4+p.x)*.05,k*b,k*b);lights.push([p.x,p.y-14,p.full>=1?130:60,.9,'110,215,255',p.full>=1?.38:.1])}}
const cinderArt=hot=>()=>{ln('M-11 -5l-6 6M-3 -4l-2 5M7 -4l3 5M13 -6l6 6','#3a1a16',4.5);el(0,-17,19,17,hot?'#fff0b0':'#4a2a28');el(-3,-20,15,12,hot?'#ffffff':'#6a3a34');pa('M-15 -20L-8 -14L-11 -7L-3 -11L1 -4L6 -12L14 -8L10 -17L2 -14L-4 -20L-8 -17Z',hot?'#ff5a2a':'#ff9a2c');eye(4,-22,5.5,1);eye(14,-21,5,1);ln('M-6 -32Q-10 -42 -3 -46','#8a5a34',3);el(-2,-47,4.5,4.5,'#ffd35c');el(-2,-47,2,2,'#ffffff')};
const finArt=()=>{pa('M-34 -10Q-46 -24 -50 -14Q-46 -8 -50 2Q-42 4 -34 -8Z','#ffb03c');pa('M-12 -20Q-6 -40 10 -36Q6 -28 12 -20Z','#ffb03c');pa('M-36 -10Q-18 -27 10 -23Q32 -20 38 -8Q28 4 4 4Q-20 4 -36 -10Z',lg(0,-26,0,4,'#ff7a3c','#b52a1c'));pa('M-22 -5Q0 5 26 -1Q14 5 0 4Q-14 3 -22 -5Z','#ffd98a');pa('M16 -5L39 -9L32 1Q22 3 16 -5Z','#3a1016');for(const x of[20,26,32])pa(`M${x-3} -6L${x} 0L${x+3} -7Z`,'#fff4d8');eye(18,-14,6,1);for(const x of[-14,-4,5])ln(`M${x} -17Q${x-5} -9 ${x} -2`,'#8a1f18',2.5)};
const smeltArt=()=>{for(const x of[-13,13])bx(x-9,-14,18,15,4,'#2e2830');for(const[x,h]of[[-15,20],[2,28]]){bx(x-6,-64-h+18,13,h+4,3,'#4a424c');bx(x-8,-66-h+18,17,6,2,'#6a606c');el(x,-66-h+18,5,2.5,'#ff9a3c')}pa('M-29 -16Q-32 -62 -4 -64Q28 -63 30 -18Q28 -8 0 -8Q-27 -8 -29 -16Z',lg(0,-64,0,-8,'#7d7380','#4a424e','#2e2830'));bx(-9,-34,36,21,6,'#1d1218');bx(-7,-32,32,17,5,lg(0,-32,0,-15,'#fff0a0','#ff8a2a','#c8301a'));for(const x of[-1,7,15])bx(x,-33,3.5,20,1,'#2e2830');eye(3,-46,7,1);eye(19,-45,6.5,1);for(const[x,y]of[[-22,-44],[-23,-26],[-15,-54]])el(x,y,2.6,2.6,'#b0a4b4');ln('M-30 -36Q-42 -30 -38 -18M30 -36Q40 -30 37 -20','#4a424c',7)};
const HIT={bat:5,grub:7,big:12,shard:12,mimic:9,spit:5,fin:12,smelt:13};
function hurtHero(n,dir){n=soften(n);if(!n)return;H.hurt=.8;H.calm=0;H.hp-=n;H.vx+=dir*170;H.vy=Math.min(H.vy,-120);shake=.25;beep(120,.16,'sawtooth',.14,-50)}
function follow(m,dt,s,dx,dy,dist,near){const cx=Math.floor(m.x/C),cy=Math.floor(m.y/C),n=flow.get(id(cx,cy));let tx=0,ty=0;
 if(dist<near){tx=dx;ty=dy}else if(n!==undefined){let b=n,B=[cx,cy];for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=flow.get(id(cx+p,cy+q));if(v!==undefined&&v<b)b=v,B=[cx+p,cy+q]}tx=(B[0]+.5)*C-m.x;ty=(B[1]+.5)*C-m.y}
 const l=Math.hypot(tx,ty)||1;m.vx+=(tx/l*s-m.vx)*dt*6;m.vy+=(ty/l*s+Math.sin(m.t*7)*30-m.vy)*dt*6}
const sees=(x,y,X,Y)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/14);for(let i=1;i<n;i++)if(solid(Math.floor((x+(X-x)*i/n)/C),Math.floor((y+(Y-y)*i/n)/C)))return false;return true};
// walks, climbs and chews through rock toward you
function crawl(m,dt,s,w,h,dx,dy,dist){m.face=Math.abs(dx)>6?Math.sign(dx):m.face;m.vx+=(m.face*s*(Math.abs(dx)>10)-m.vx)*dt*8;m.vy=Math.min(560,m.vy+900*dt);
 const g=blocked(m.x,m.y+3,w,6);if(g&&m.k!=='shard'&&dist<130&&dist>40&&m.cd<=0&&R()<dt*2.2){m.vy=-330;m.vx=m.face*170}
 const c=move(m,dt,w,h);
 if(c.hx){if(dy<-30)m.vy=-105;else{m.chew+=dt;if(m.chew>.4){m.chew=0;const X=Math.floor((m.x+m.face*(w+8))/C),Y=Math.floor((m.y-2)/C);dig(X,Y,'mon');dig(X,Y-1,'mon')}}}
 else if(g&&dy>46&&Math.abs(dx)<70){m.chew+=dt;if(m.chew>.45){m.chew=0;const Y=Math.floor((m.y+4)/C);for(const p of[-w,w])dig(Math.floor((m.x+p)/C),Y,'mon')}}
 else if(g&&dy<-60&&Math.abs(dx)<60&&R()<dt)m.vy=-360}
function stepFire(m,dt,dx,dy,dist){const d=deep3();
 if(m.k==='cinder'){if(m.fuse>0){m.fuse-=dt;m.vx*=1-dt*2.5;m.vy=Math.min(560,m.vy+900*dt);move(m,dt,11,20);if(m.fuse<=0)pop(m);return}
  crawl(m,dt,118+d*24,11,20,dx,dy,dist);if(dist<46&&!over)light(m,.6);return}
 if(m.k==='fin'){const wet=lavaAt(m.x,m.y-4)||lavaAt(m.x,m.y-16);
  if(wet&&!(m.leap&&m.vy<0)){m.leap=false;m.dry=0;m.face=Math.sign(dx)||m.face;const top=!lavaAt(m.x,m.y-26),ahead=lavaAt(m.x+m.face*26,m.y-4);m.vx+=((ahead?m.face*120:0)-m.vx)*dt*5;m.vy+=((top?0:-60)+Math.sin(m.t*4)*18-m.vy)*dt*6;
   if(m.cd2<=0&&!over&&Math.abs(dx)<190&&dy<40&&dy>-270&&sees(m.x,m.y-26,H.x,H.y-26)){m.wind=(m.wind||0)+dt;if(m.wind>.4){m.wind=0;m.leap=true;const h=cl(-dy+50,70,280);m.vy=-Math.sqrt(1800*h);m.vx=cl(dx/(-m.vy/900),-260,260);m.cd2=2.4;beep(300,.25,'triangle',.12,260);steam(m.x,m.y-20,4)}}else m.wind=0;move(m,dt,13,18);return}
  m.vy=Math.min(640,m.vy+900*dt);const c=move(m,dt,13,18);if(c.hy>0){m.leap=false;m.dry=(m.dry||0)+dt;m.vx*=1-dt*6;if(m.dry>.5&&R()<dt*4){m.vy=-170;m.vx=(R()-.5)*180}m.hp-=dt*5;if(m.hp<=0)hitMon(m,0)}return}
 // smelter: slow and tough, lobs lava that leaves a puddle
 if(m.wind>0){m.wind-=dt;m.vx=0;m.vy=Math.min(500,m.vy+900*dt);move(m,dt,19,42);if(m.wind<=0&&!over){const t=.95,X=m.x+m.face*8,Y=m.y-50;shots.push({x:X,y:Y,vx:cl((H.x-X)/t,-330,330),vy:(H.y-20-Y)/t-.5*620*t,t:4,g:620,lava:1});beep(150,.25,'sawtooth',.12,120);m.cd2=2.6+R()*.8}return}
 crawl(m,dt,40+d*12,19,42,dx,dy,dist);if(m.cd2<=0&&dist<350&&dist>70&&sees(m.x,m.y-48,H.x,H.y-30)){m.wind=.65;m.face=Math.sign(dx)||m.face}}
function stepMon(m,dt){if(m.k==='worm')return stepWorm(m,dt);if(m.k==='boss')return stepKing(m,dt);if(m.hollow)return stepVoid(m,dt);
 if(m.y>(L3-1)*C&&m.k!=='fin'&&m.k!=='smelt'&&lavaAt(m.x,m.y-4)){if(m.k==='cinder')light(m,.25);else{m.hp-=dt*9;m.vy=Math.min(m.vy,60);if(R()<.3)steam(m.x,m.y-8,1);if(m.hp<=0){hitMon(m,0);return}}}
 const dx=H.x-m.x,dy=(H.y-26)-(m.y-14),dist=Math.hypot(dx,dy),d=deep();if(!m.awake&&dist>900)return;
 m.t+=dt;m.cd-=dt;m.cd2-=dt;m.hurt-=dt;
 if(!m.awake){const r=m.k==='bat'?170:m.k==='mimic'?62:m.k==='spit'?250:210;if(dist<r&&!over){m.awake=true;if(m.k==='mimic'){float('!',m.x,m.y-50,'#ff9ad8');beep(240,.25,'square',.12,260);m.cd=.45;m.vy=-190}}
  if(m.k==='fin'){const w=lavaAt(m.x+m.face*22,m.y-4);if(!w)m.face*=-1;m.vx=m.face*(w?26:0);m.vy=lavaAt(m.x,m.y-26)?-20:lavaAt(m.x,m.y-4)?0:200;move(m,dt,13,18)}
  else if(m.k==='grub'||m.k==='shard'||m.k==='cinder'||m.k==='smelt'){m.vx=m.face*18;m.vy=Math.min(500,m.vy+900*dt);const ox=m.x,oy=m.y;const c=m.k==='smelt'?move(m,dt,19,42):move(m,dt,13,24);if(c.hx||lavaAt(m.x+m.face*24,m.y+14)||(!blocked(m.x+m.face*18,m.y+6,3,6)))m.face*=-1,m.x=ox}
  else if(m.k==='mimic'){m.vx=0;m.vy=Math.min(500,m.vy+900*dt);move(m,dt,12,20)}return}
 if(m.k==='cinder'||m.k==='smelt'||m.k==='fin')stepFire(m,dt,dx,dy,dist);
 else if(m.k==='bat'){follow(m,dt,105+d*45,dx,dy,dist,60);move(m,dt,9,12);m.face=dx>0?1:-1}
 else if(m.k==='spit'){const v=dist<340&&sees(m.x,m.y-10,H.x,H.y-28);m.face=dx>0?1:-1;
  if(v&&dist<150){m.vx+=(-dx/dist*(dist<95?55:0)-m.vx)*dt*4;m.vy+=(Math.sin(m.t*3)*26-(dist<95?dy/dist*30:0)-m.vy)*dt*4}else follow(m,dt,72,dx,dy,dist,0);move(m,dt,10,20);
  if(m.wind>0){m.wind-=dt;if(m.wind<=0&&!over){const l=Math.hypot(dx,dy)||1;shots.push({x:m.x,y:m.y-12,vx:dx/l*235,vy:dy/l*235,t:2.4});beep(980,.12,'triangle',.08,-400);m.cd2=2+R()*.8}}else if(v&&m.cd2<=0)m.wind=.5}
 else if(m.k==='shard'){ // stops, shakes, then charges in a straight line
  if(m.stun>0){m.stun-=dt;m.vx=0;m.vy=Math.min(500,m.vy+900*dt);move(m,dt,17,30)}
  else if(m.dash>0){m.dash-=dt;m.vx=m.face*430;m.vy=Math.min(500,m.vy+900*dt);const c=move(m,dt,17,30);if(R()<.6)fx.push({x:m.x-m.face*18,y:m.y-4,vx:-m.face*60,vy:-R()*90,l:.3,r:3+R()*3,c:'#a8f0ff',g:300});if(c.hx){m.dash=0;m.stun=1;shake=Math.max(shake,.15);beep(90,.15,'square',.1)}}
  else if(m.wind>0){m.wind-=dt;m.vx=0;m.face=dx>0?1:-1;if(m.wind<=0)m.dash=.75}
  else{crawl(m,dt,48+d*14,17,30,dx,dy,dist);if(m.cd2<=0&&dist<290&&Math.abs(dy)<44&&sees(m.x,m.y-16,H.x,H.y-20)){m.wind=.55;m.cd2=3;float('!',m.x,m.y-56,'#a8f0ff')}}}
 else if(m.k==='mimic')crawl(m,dt,125,12,24,dx,dy,dist);
 else crawl(m,dt,(m.big?52:72)+d*28,m.big?17:13,m.big?34:24,dx,dy,dist);
 if(m.dead||m.k==='cinder')return;if(dist<(m.big||m.k==='shard'||m.k==='smelt'?44:34)&&m.cd<=0&&H.hurt<=0&&!over&&!(lift&&lift.st==='up')){m.cd=1.1;hurtHero(HIT[m.big?'big':m.k]*(1+(m.tough||0)*.6)*(m.fire?2.2:1),Math.sign(dx||1));if(m.dash>0){m.dash=0;m.stun=.6}}
}
/* ---------- King Geode ----------
 His crystal armor turns drills away. Hitting a wall mid-charge or a stick of TNT cracks it for a moment. */
function hitKing(m,n){if(m.st==='sleep'||m.dead)return;const o=m.open>0;m.hp-=n*(o?1.5:.22);if(o&&m.hurt<-.3)m.hurt=.06;
 for(let i=0;i<(o?3:2);i++)fx.push({x:m.x+(H.x<m.x?-46:46)+(R()-.5)*26,y:H.y-30+(R()-.5)*30,vx:(R()-.5)*260,vy:-R()*220,l:.3,r:2+R()*3,c:o?'#ff8ad0':'#c9f7ff',g:500});
 if(!o){m.tink=(m.tink||0)+1;if(m.tink===9)say('His armor is too hard! Make him charge into a wall, or use TNT.',true,5)}
 if(m.hp<=0)killKing(m)}
function crackKing(m,t,n){if(m.st==='sleep'||m.st==='roar'||m.dead)return;m.st='stun';m.s=t;m.open=t;m.vx=0;m.hp-=n;m.hurt=.15;shake=.5;float('CRACK!',m.x,m.y-130,'#ffb0e4');beep(1568,.4,'triangle',.14,-900);beep(90,.35,'square',.16,-40);
 for(let i=0;i<22;i++)fx.push({x:m.x+(R()-.5)*100,y:m.y-60-R()*60,vx:(R()-.5)*420,vy:-R()*340,l:.5+R()*.4,r:3+R()*5,c:['#8fe6ff','#ff9ad8','#ffffff'][i%3],g:800});if(m.hp<=0)killKing(m)}
// TNT cracks him too, but his armor needs a few seconds before it will work again
function tntKing(m){if(m.st==='sleep'||m.dead)return;if(time-(m.boomT||-99)<8||m.st==='stun'){m.hp-=12;m.hurt=.1;if(m.hp<=0)killKing(m);return}m.boomT=time;crackKing(m,2.4,14)}
function killKing(m){m.dead=true;haz=[];shots=[];shake=.9;H.king=true;const first=!save.boss&&!daily;if(!daily){save.boss++;H.note=learn('note0');store()}
 for(let i=0;i<4;i++)rings.push({x:m.x,y:m.y-60,t:i*.18,boom:1});for(let i=0;i<90;i++){const a=R()*6.3,v=90+R()*520;fx.push({x:m.x,y:m.y-60,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,l:.6+R()*.8,r:3+R()*8,c:['#8fe6ff','#ff9ad8','#ffffff','#ffd35c'][i%4],g:500})}
 things.push({k:'ore',o:{n:"king's heart",v:first?4000:1500,big:1,c:['#ff5fb0','#ffd9f2']},x:m.x,y:m.y-60,vy:-320,s:1});for(let i=0;i<6;i++)things.push({k:'ore',o:ORE[5],x:cl(m.x+(i-2.5)*44,(HALL.x0+1)*C,(HALL.x1-1)*C),y:m.y-50,vy:-150-R()*160,s:1});
 for(const q of[-1,1])things.push({k:'air',heal:40,x:cl(m.x+q*150,(HALL.x0+1)*C,(HALL.x1-1)*C),y:HALL.y1*C-2,vy:0});for(const o of mons)if(o!==m&&inHall()&&o.y>L2*C&&o.y<L3*C)hitMon(o,99);
 say('King Geode is down! Grab his heart, then ring the bell or drill the glowing floor.',false,7);[262,330,392,523,659,784].forEach((f,i)=>beep(f,.25+i*.12,'triangle',.1));beep(55,1,'sawtooth',.25,-20)}
const slam=(m,n)=>{shake=.45;beep(60,.35,'square',.22,-25);for(const d of[-1,1])haz.push({k:'wave',x:m.x+d*50,y:m.y,d,t:2.6});for(let i=0;i<n;i++)haz.push({k:'drop',x:cl(i?H.x+(R()-.5)*620:H.x,(HALL.x0+.7)*C,(HALL.x1-.7)*C),y:HALL.y0*C+4,vy:0,w:.75+i*.13})};
/* ---------- Queen Scoria ----------
 A lava worm. She tunnels to wherever you stand and bursts out. Drills do nothing while she is molten:
 burst a water pod above her and she turns to stone for a few seconds. m.h is how far out she is, 0 to 1. */
const inX=x=>cl(x,(PIT.x0+1.6)*C,(PIT.x1-1.6)*C);
function popPod(p){if(p.full<1)return;p.full=0;haz.push({k:'water',x:p.x,y:p.y+20,vy:120,t:2.4});beep(520,.3,'sine',.16,-330);for(let i=0;i<20;i++)fx.push({x:p.x,y:p.y,vx:(R()-.5)*240,vy:-R()*170,l:.5,r:3+R()*5,c:i%2?'#7fe0f4':'#ffffff',g:800})}
function hitWorm(m,n){if(m.dead||m.h<.5)return;const o=m.st==='stone';m.hp-=n*(o?1.5:.1);if(o&&m.hurt<-.3)m.hurt=.06;
 for(let i=0;i<(o?3:2);i++)fx.push({x:m.x+(H.x<m.x?-34:34)+(R()-.5)*20,y:H.y-30+(R()-.5)*30,vx:(R()-.5)*240,vy:-R()*200,l:.35,r:2+R()*4,c:o?(i%2?'#b9b2bd':'#ff8a3c'):'#ffe27a',g:500});
 if(!o){m.tink=(m.tink||0)+1;if(m.tink%14===8)say('She is too hot to drill! Burst a water pod over her.',true,4)}if(m.hp<=0)killWorm(m)}
function tntWorm(m){if(m.dead||m.h<.5)return;m.hp-=m.st==='stone'?26:4;m.hurt=.12;if(m.hp<=0)killWorm(m)}
function soak(m,x){m.st='stone';m.s=m.hp<m.max*.5?4.6:5.2;m.x=x===undefined?m.x:inX(x);m.h=1;m.hurt=.15;m.hp-=8;shake=.45;float('STONE!',m.x,PF-180,'#cfe9f2');steam(m.x,PF-90,26);beep(2100,.7,'sawtooth',.06,-1500);beep(110,.4,'square',.15,-50);if(!m.told){m.told=1;say('She turned to stone. Drill her now!',false,3)}if(m.hp<=0)killWorm(m)}
function killWorm(m){if(m.dead)return;m.dead=true;haz=[];shots=[];shake=1;H.worm=true;const first=!save.worm&&!daily;if(!daily){save.worm++;H.note=learn('note1')||H.note;store()}
 for(let i=0;i<5;i++)rings.push({x:m.x,y:PF-70,t:i*.16,boom:1});for(let i=0;i<100;i++){const a=R()*6.3,v=90+R()*540;fx.push({x:m.x,y:PF-20-R()*120,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,l:.6+R()*.9,r:3+R()*9,c:['#ff8a2a','#ffe27a','#8d8592','#5a5260'][i%4],g:500})}
 // the pools go cold and set hard
 for(const[a,b]of PIT.pools)for(let x=a;x<b;x++){for(let y=PIT.y1-3;y<PIT.y1;y++)LV[id(x,y)]=0;for(let y=PIT.y1;y<PIT.y1+2;y++)LV[id(x,y)]=0,T[id(x,y)]=BED,touch(x,y);steam((x+.5)*C,PF-6,3)}for(const o of[H,...things,...moles,...bombs])if(o.y>PF){o.y=PF;o.vy=0}
 things.push({k:'ore',o:{n:'ember heart',v:first?8000:3000,big:1,c:['#ff7a1e','#ffe9a0']},x:m.x,y:PF-70,vy:-320,s:1});for(let i=0;i<6;i++)things.push({k:'ore',o:ORE[i%3?6:7],x:inX(m.x+(i-2.5)*44),y:PF-60,vy:-150-R()*160,s:1});
 for(const q of[-1,1])things.push({k:'air',heal:40,x:inX(m.x+q*150),y:PF-2,vy:0});for(const o of mons)if(o!==m&&o.y>L4*C)hitMon(o,99);
 say(first?'Queen Scoria is down! Lava now burns you half as much, and the way down is open.':'Queen Scoria is down! Grab her heart, then ring the bell or drill the glowing floor.',false,7);[262,330,392,523,659,784,1046].forEach((f,i)=>beep(f,.25+i*.12,'triangle',.1));beep(50,1.2,'sawtooth',.25,-15)}
const leapAt=(m,q)=>({x:mix(m.x0,m.x1,q),y:PF-Math.sin(cl(q,0,1)*Math.PI)*235-(q<0||q>1?-60:0)});
function stepWorm(m,dt){const mad=m.hp<m.max*.5,up=lift&&lift.st==='up',here=inPit()&&!over&&!up;m.t+=dt;m.hurt-=dt;m.cd-=dt;m.s-=dt;
 for(const p of pods){if(p.full<1&&m.st!=='sleep')p.full=Math.min(1,p.full+dt/(mad?8:9));if(here&&p.full>=1&&Math.abs(H.x-p.x)<42&&H.y-58<p.y+22&&H.y>p.y-20)popPod(p)}
 if(m.st==='sleep'){m.h=0;if(here&&!save.pit&&!daily){save.pit=1;store()}if(here&&H.y>(PIT.y0+2)*C){m.st='roar';m.s=2;m.awake=true;m.x=inX(H.x+(H.x<PIT.mid*C?1:-1)*300);m.face=Math.sign(H.x-m.x)||1;shake=.9;beep(60,1.5,'sawtooth',.3,50);say('Queen Scoria! Burst a water pod when she comes up under it.',true,5);steam(m.x,PF,16)}return}
 if(!inPit()&&!over){m.away=(m.away||0)+dt;if(m.away>5){Object.assign(m,{st:'sleep',awake:false,away:0,hp:m.max,h:0,n:0});haz=[];for(const p of pods)p.full=1;say('Queen Scoria sank back down.');return}}else m.away=0;
 const grow=v=>{m.h=cl(m.h+(v-m.h)*Math.min(1,dt*13),0,1);if(!v&&m.h<.04)m.h=0},under=()=>{m.st='under';m.s=mad?.85:1.25};
 const hurt=(n,X)=>{if(!here||H.hurt>0)return;hurtHero(n,Math.sign(H.x-X)||1);H.vx+=(Math.sign(H.x-X)||1)*160;H.vy=-300};
 if(m.st==='roar'){grow(1);if(m.s<=0)under()}
 else if(m.st==='under'){grow(0);const to=inX(H.x);m.x+=cl(to-m.x,-(mad?430:340)*dt,(mad?430:340)*dt);if(m.h===0&&R()<.7)fx.push({x:m.x+(R()-.5)*50,y:PF-3,vx:(R()-.5)*80,vy:-60-R()*120,l:.4,r:3+R()*4,c:R()<.5?'#ff8a2a':'#6a4640',g:500});shake=Math.max(shake,.05);
  if(m.s<=0&&!over){m.n++;m.leap=m.n%3===0;m.st='warn';m.s=mad?.9:1.1;beep(75,m.s,'sawtooth',.16,60);if(m.leap){const d=H.x<PIT.mid*C?1:-1;m.x0=inX(H.x-d*260);m.x1=inX(H.x+d*300);m.x=m.x0;m.face=d}}}
 else if(m.st==='warn'){grow(0);for(const x of m.leap?[m.x0,m.x1]:[m.x])if(R()<.8)fx.push({x:x+(R()-.5)*70,y:PF-3,vx:(R()-.5)*60,vy:-120-R()*200,l:.4,r:3+R()*5,c:R()<.5?'#ffe27a':'#ff6a2a',g:500});
  if(m.s<=0){shake=.4;beep(55,.4,'square',.22,-20);if(m.leap){m.st='leap';m.q=0}else{m.st='out';m.s=mad?2.1:2.5;m.shot=.8;m.cd=.6;m.balls=mad?4:3;m.fresh=.22;m.face=Math.sign(H.x-m.x)||1;if(mad&&m.n%2)for(let i=0;i<5;i++)haz.push({k:'drop',lava:1,x:inX(i?H.x+(R()-.5)*640:H.x),y:PIT.y0*C+4,vy:0,w:.9+i*.16,f:PIT.y1});steam(m.x,PF,8)}}}
 else if(m.st==='out'){grow(1);m.fresh-=dt;if(m.s>.3)m.face=Math.sign(H.x-m.x)||m.face;
  if(m.fresh>0&&Math.abs(H.x-m.x)<56&&H.y>PF-72)hurt(16,m.x);else if(m.cd<=0&&Math.abs(H.x-m.x)<44&&H.y>PF-95&&H.hurt<=0){m.cd=1;hurt(8,m.x)}
  m.shot-=dt;if(m.shot<=0&&m.balls>0&&!over){m.balls--;m.shot=.36;const X=m.x+m.face*34,Y=PF-128,t=.9,a=(R()-.5)*90;shots.push({x:X,y:Y,vx:cl((H.x+a-X)/t,-420,420),vy:(H.y-20-Y)/t-.5*620*t,t:4,g:620,lava:1,dmg:10});beep(170,.2,'sawtooth',.1,110)}
  if(m.s<=0)under()}
 else if(m.st==='leap'){m.h=1;m.q+=dt/(mad?1.05:1.25);const p=leapAt(m,m.q);m.x=cl(p.x,Math.min(m.x0,m.x1),Math.max(m.x0,m.x1));if(R()<.8)fx.push({x:p.x,y:p.y,vx:(R()-.5)*60,vy:40,l:.4,r:3+R()*5,c:'#ffb53c',g:300});for(let i=0;i<11;i++){const q=m.q-i*.046;if(q<0||q>1)continue;const b=leapAt(m,q);if(Math.hypot(b.x-H.x,b.y-(H.y-26))<48)hurt(14,b.x)}if(m.q>1.5){m.h=0;under()}}
 else if(m.st==='stone'){m.h=1;if(m.s<1&&R()<.5)fx.push({x:m.x+(R()-.5)*70,y:PF-R()*130,vx:(R()-.5)*60,vy:-40,l:.4,r:2+R()*3,c:'#ff8a2a',g:300});if(m.s<=0){shake=.3;beep(90,.3,'square',.15,60);under()}}
 if(m.st==='out'||m.st==='leap'||m.st==='roar')for(const h of haz)if(h.k==='water'&&Math.abs(h.x-m.x)<74&&h.y>PF-150){soak(m,m.st==='leap'?h.x:undefined);break}}
function stepKing(m,dt){const dx=H.x-m.x,near=Math.abs(dx),mad=m.hp<m.max*.5,fast=mad?1.3:1,up=lift&&lift.st==='up';m.t+=dt;m.hurt-=dt;m.cd-=dt;m.s=(m.s||0)-dt;m.open=Math.max(0,m.open-dt);
 if(m.st==='sleep'){if(inHall()&&!over&&!up){m.st='roar';m.s=1.5;m.awake=true;m.face=Math.sign(dx)||1;shake=.8;beep(70,1.3,'sawtooth',.3,40);say('King Geode is awake!',true,3)}return}
 if(!inHall()||over){m.away=(m.away||0)+dt;if(m.away>5&&!over){m.st='sleep';m.awake=false;m.away=0;m.hp=m.max;m.x=HALL.mid*C;m.y=HALL.y1*C-1;m.vx=m.vy=m.open=0;haz=[];say('King Geode went back to sleep.')}}else m.away=0;
 m.vy=Math.min(700,m.vy+1000*dt);const c=move(m,dt,54,92),floor=c.hy>0||blocked(m.x,m.y+3,54,6),next=t=>{m.st='idle';m.s=t/fast};
 if(m.st==='roar'){m.vx=0;if(m.s<=0)next(.5)}
 else if(m.st==='idle'){m.face=Math.sign(dx)||m.face;m.vx+=((near>130?m.face*62*fast:0)-m.vx)*dt*6;
  if(m.s<=0&&!over){m.n++;m.vx=0;const high=H.y<m.y-130,k=mad&&!m.pets?'call':high?(m.n%2?'spit':'crouch'):['wind','crouch','wind','spit'][m.n%4];m.st=k;m.s={wind:.95,crouch:.55,spit:.6,call:1}[k]/(mad?1.15:1);if(k==='wind'){float('!',m.x,m.y-140,'#ffd35c');beep(140,.5,'sawtooth',.14,120)}if(k==='call'){m.pets=1;shake=.6;beep(85,.9,'sawtooth',.25,60);say('He is calling for help!',true,2.5)}}}
 else if(m.st==='wind'){if(m.s>.2)m.face=Math.sign(dx)||m.face;m.vx=-m.face*22;if(m.s<=0){m.st='charge';m.s=3}}
 else if(m.st==='charge'){m.vx=m.face*(mad?530:450);if(R()<.7)fx.push({x:m.x-m.face*50,y:m.y-4,vx:-m.face*90,vy:-R()*150,l:.4,r:4+R()*6,c:R()<.5?'#a764c4':'#e58ae0',g:300});if(c.hx){crackKing(m,mad?2.1:2.5,0);haz.push({k:'drop',x:cl(H.x,(HALL.x0+.7)*C,(HALL.x1-.7)*C),y:HALL.y0*C+4,vy:0,w:.9})}else if(m.s<=0)next(.6)}
 else if(m.st==='stun'){m.vx=0;if(m.s<=0){m.open=0;next(.45)}}
 else if(m.st==='crouch'){m.vx=0;if(m.s<=0){m.st='air';m.vy=-560;m.vx=cl(dx/1.05,-430,430);m.face=Math.sign(dx)||m.face;m.y-=2}}
 else if(m.st==='air'){if(floor&&m.vy>=0){m.vx=0;slam(m,mad?5:3);if(mad&&!m.twice){m.twice=1;m.st='crouch';m.s=.4}else{m.twice=0;next(1)}}}
 else if(m.st==='spit'){m.vx=0;m.face=Math.sign(dx)||m.face;if(m.s<=0){const X=m.x+m.face*52,Y=m.y-58,a=Math.atan2(H.y-28-Y,H.x-X),n=mad?7:5;for(let i=0;i<n;i++){const b=a+(i-(n-1)/2)*.2;shots.push({x:X,y:Y,vx:Math.cos(b)*260,vy:Math.sin(b)*260,t:3})}beep(900,.25,'triangle',.14,-500);next(.9)}}
 else if(m.st==='call'){m.vx=0;if(m.s<=0){for(const x of[HALL.x0+2,HALL.x1-2])addMon('mimic',x*C,(HALL.y1-6)*C-1,true);next(.6)}}
 if(m.open<=0&&!over&&!up&&H.hurt<=0&&m.cd<=0&&near<74&&H.y>m.y-104&&H.y-54<m.y){const ch=m.st==='charge'||m.st==='air';m.cd=1.2;hurtHero(ch?14:4,Math.sign(dx)||1);if(ch){H.vx+=(Math.sign(dx)||1)*260;H.vy=-300}}}
function stepHaz(dt){const safe=over||(lift&&lift.st==='up');for(const h of haz){
  if(h.k==='water'){h.t-=dt;if(h.y<PF){h.vy+=1300*dt;h.y+=h.vy*dt;if(h.y>=PF){h.y=PF;h.t=.6;beep(300,.35,'sine',.12,-180);coolLava(Math.round(h.x/C),PIT.y1-4,PIT.y1-1);steam(h.x,PF-6,8)}}for(let i=0;i<3;i++)fx.push({x:h.x+(R()-.5)*70,y:h.y-R()*50,vx:(R()-.5)*(h.y>=PF?340:60),vy:h.y>=PF?-R()*220:h.vy*.5,l:.35,r:3+R()*5,c:R()<.6?'#7fe0f4':'#ffffff',g:700});continue}
  if(h.k==='wave'){h.t-=dt;h.x+=h.d*330*dt;if(solid(Math.floor((h.x+h.d*14)/C),Math.floor((h.y-10)/C)))h.t=0;if(R()<.6)fx.push({x:h.x,y:h.y-6,vx:(R()-.5)*90,vy:-90-R()*150,l:.35,r:3+R()*4,c:'#e58ae0',g:600});if(!safe&&H.hurt<=0&&Math.abs(h.x-H.x)<26&&H.y>h.y-26){hurtHero(9,h.d);H.vy=-260}}
  else if(h.w>0){h.w-=dt;if(R()<.35)fx.push({x:h.x+(R()-.5)*18,y:h.y,vx:0,vy:60,l:.4,r:2+R()*2,c:'#ffd9f2',g:300})}
  else{h.vy+=900*dt;h.y+=h.vy*dt;const hit=!safe&&Math.abs(h.x-H.x)<27&&h.y+34>H.y-54&&h.y<H.y;if(hit&&H.hurt<=0)hurtHero(h.lava?11:8,h.x<H.x?1:-1);if(hit||solid(Math.floor(h.x/C),Math.floor((h.y+30)/C))){h.t=0;beep(700,.12,'triangle',.07,-300);for(let i=0;i<8;i++)fx.push({x:h.x,y:h.y+24,vx:(R()-.5)*240,vy:-R()*200,l:.4,r:2+R()*4,c:h.lava?(i%2?'#ff8a2a':'#ffe27a'):i%2?'#ff9ad8':'#ffffff',g:600})}}}
 haz=haz.filter(h=>h.t===undefined||h.t>0)}
function stepShots(dt){for(const b of shots){const ox=b.x,oy=b.y;b.t-=dt;if(b.g)b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(solid(Math.floor(b.x/C),Math.floor(b.y/C)))b.t=0;
  if(Math.abs(b.x-H.x)<22&&b.y>H.y-58&&b.y<H.y&&!over&&!(lift&&lift.st==='up')){b.t=0;if(H.hurt<=0)hurtHero(b.dmg||(b.lava?17:6),Math.sign(b.vx||1))}if(b.t<=0&&b.lava){const i=id(Math.floor(ox/C),Math.floor(oy/C));if(oy>L3*C&&!T[i])LV[i]=Math.min(8,LV[i]+(b.dmg?2:4))}
  if(b.t<=0)for(let i=0;i<5;i++)fx.push({x:b.x,y:b.y,vx:(R()-.5)*180,vy:-R()*140,l:.3,r:2+R()*2,c:b.lava?'#ff8a2a':'#ffb0f0',g:400})}shots=shots.filter(b=>b.t>0)}

/* ---------- the bell and the lift ---------- */
const liftT=()=>gear('winch'),LIFT_WAIT=10;
function ring(){if(over||hub||lift)return;if(king&&!king.dead&&inHall()){say('King Geode blocks the lift. Beat him, or fly back out.',true,3);return}if(!worm.dead&&inPit()){say('Queen Scoria blocks the lift. Beat her, or fly back out.',true,3);return}if(inHollow()&&!H.ground){say('Land on an island first. The lift needs a floor.',true,3);return}if(H.y<7*C){say('Too shallow for the lift. Dig a little deeper.');return}
 let fy=Math.floor((H.y-1)/C)+1;while(fy<GH-2&&!solid(Math.floor(H.x/C),fy)&&fy*C-H.y<300)fy++;
 lift={x:cl(Math.round(H.x/C),inHall()||inPit()?HALL.x0+4:4,inHall()||inPit()?HALL.x1-4:GW-4)*C,fy:fy*C,y:-150,t:0,st:'down',cut:-1};wakeUp(760*gear('bell'));wave=.8;placeGuns();say('The bell woke everything up! Lift in '+liftT()+' seconds.',true,4);dong()}
function stepLift(dt){const L=lift;L.t+=dt;
 // the bell post sprays water, so the spot where you wait stays clear of lava
 if((L.st==='down'||L.st==='wait')&&L.fy>L3*C)coolLava(L.x/C,Math.floor(L.fy/C)-5,Math.floor(L.fy/C));
 // if the floor under you gives way, the stop moves down with you
 if((L.st==='down'||L.st==='wait')&&H.ground&&Math.abs(H.x-L.x)<2.6*C&&H.y>L.fy+6&&H.y-L.fy<12*C&&!(king&&!king.dead&&inHall())&&!(inPit()&&!worm.dead))L.to=Math.ceil((H.y-2)/C)*C;
 if(L.to>L.fy&&(L.st==='down'||L.st==='wait')){L.fy=Math.min(L.to,L.fy+300*dt);if(L.st==='wait'){L.y=L.fy;L.t=Math.min(L.t,LIFT_WAIT-3)}const last=Math.ceil(L.fy/C)-1;if(L.st==='wait')while(L.cut<last){L.cut++;for(let x=-2;x<2;x++)dig(L.x/C+x,L.cut,'lift')}}
 if(L.st==='down'){L.y=mix(-60,L.fy,Math.min(1,L.t/liftT()));const row=Math.floor((L.y+C*.9)/C);while(L.cut<row&&L.cut<L.fy/C-1){L.cut++;for(let x=-2;x<2;x++)dig(L.x/C+x,L.cut,'lift')}if(L.cut>=L3-3)coolLava(L.x/C,L.cut-3,L.cut+4);
  for(const m of mons)if(Math.abs(m.x-L.x)<56&&m.y>L.y-20&&m.y-24<L.y+10&&L.t<liftT())hitMon(m,40*dt);
  if(Math.floor(L.t/1.15)!==Math.floor((L.t-dt)/1.15)){rings.push({x:L.x,y:L.fy-40,t:0});dong()}
  if(L.t>=liftT()){L.st='wait';L.t=0;shake=.35;L.y=L.fy;beep(80,.3,'square',.18,-30);say('The lift is here. Get in!',true,3)}}
 else if(L.st==='wait'){const inn=Math.abs(H.x-L.x)<40&&Math.abs(H.y-L.fy)<50;L.in=inn?(L.in||0)+dt:0;if(L.in>.45){L.st='up';L.t=0;H.x=L.x;H.vx=H.vy=0;clang();say('Going up!')}else if(L.t>LIFT_WAIT){L.st='gone';L.t=0;say('The lift left without you. Ring again!',true,4)}}
 else if(L.st==='up'){L.y-=Math.min(2600,120+L.t*750)*dt;H.y=L.y-4;H.x=L.x;if(L.y<=-4){H.y=L.y=-4;cashIn('lift')}}
 else{L.y-=(200+L.t*500)*dt;if(L.y<-260)lift=null}
 if(lift&&(L.st==='down'||L.st==='wait')){wave-=dt;if(wave<=0){wave=(inHollow()?mix(1.5,1.2,hollowK(H.y)):inFire()?mix(.85,.7,deep3()):inCaves()?mix(1.75,1.35,deep2()):mix(2.2,.95,deep()))*(.8+R()*.4)*(1-load()*.2)*(1-Math.min(1.45,greed())*.55)/gear('bell');spawnWave()}}}
function throwTnt(){if(over||hub||H.tnt<=0||(lift&&lift.st==='up'))return;H.tnt--;H.tntUsed++;bombs.push({x:H.x+H.face*14,y:H.y-24,vx:H.face*150+H.vx*.4,vy:-130,t:1.15})}
function boom(b){shake=.5;rings.push({x:b.x,y:b.y,t:.4,boom:1});beep(60,.5,'sawtooth',.3,-30);const r=2.9,cx=b.x/C,cy=b.y/C;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(Math.hypot(x+.5-cx,y+.5-cy)<r&&y>=0&&x>=0&&x<GW&&y<GH)dig(x,y,'tnt');
 for(const m of mons)if(Math.hypot(m.x-b.x,mid(m)-b.y)-girth(m)<125)m.k==='boss'?tntKing(m):m.k==='worm'?tntWorm(m):hitMon(m,14);for(const p of pods)if(Math.hypot(p.x-b.x,p.y-b.y)<130)popPod(p);if(Math.hypot(H.x-b.x,H.y-26-b.y)<80){H.hp-=14;H.hurt=.5;H.vy=-260}wakeUp(420);
 for(let i=0;i<40;i++){const a=R()*6.3,s=80+R()*360;fx.push({x:b.x,y:b.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.3+R()*.5,r:3+R()*7,c:['#fff3b0','#ffb53c','#ff6a2a'][i%3],g:200})}}

/* ---------- special gear: turrets by the bell, moles that fetch ore ---------- */
function placeGuns(){guns=[];for(let i=0;i<gear('turret');i++){const x=lift.x+(i?-118:84),X=Math.floor(x/C),Y=Math.floor((lift.fy-1)/C);if(X<3||X>GW-4)continue;for(const a of[-1,0,1])for(const b of[0,1])if(Math.abs((X+a+.5)*C-x)<30&&T[id(X+a,Y-b)]!==SING)dig(X+a,Y-b,'mon');guns.push({x,y:lift.fy,vy:0,cd:.6+i*.15,ang:0,f:i?-1:1,fl:0})}}
function stepGuns(dt){if(!lift||lift.st==='gone'||lift.st==='up'){if(guns.length&&(!lift||lift.y<lift.fy-400))guns=[];return}
 for(const u of guns){u.cd-=dt;u.fl-=dt;u.vy=Math.min(500,u.vy+900*dt);move(u,dt,12,30);let b=null,bd=250;for(const m of mons){if(!m.awake)continue;const q=Math.hypot(m.x-u.x,m.y-14-(u.y-34));if(q<bd&&sees(u.x,u.y-34,m.x,m.y-14))bd=q,b=m}
  if(b){u.f=b.x>=u.x?1:-1;u.ang=Math.atan2(b.y-14-(u.y-34),Math.abs(b.x-u.x)+4);if(u.cd<=0){u.cd=.34;u.fl=.07;hitMon(b,gear('turret','dmg'));u.sx=b.x;u.sy=b.y-14;beep(420,.05,'square',.04,-160)}}}}
function moleTarget(m){const cx=Math.floor(H.x/C),cy=Math.floor((H.y-26)/C),low=layer(cy);let b=null,bs=-1e9;for(let y=Math.max(0,cy-7);y<=Math.min(GH-3,cy+8);y++)for(let x=Math.max(2,cx-10);x<=Math.min(GW-3,cx+10);x++){const i=id(x,y);if(!OR[i]||!T[i]||layer(y)!==low||moles.some(o=>o!==m&&o.go===i))continue;if(LV[i-1]||LV[i+1]||LV[i-GW]||LV[i+GW])continue;const s=ORE[OR[i]].v*.5-Math.hypot((x+.5)*C-m.x,(y+.5)*C-m.y)/C*3;if(s>bs)bs=s,b=i}return b}
function stepMoles(dt){for(const m of moles){m.t-=dt;const goTo=(x,y,s)=>{const dx=x-m.x,dy=y-m.y,l=Math.hypot(dx,dy);if(Math.abs(dx)>3)m.face=Math.sign(dx);if(l>2){const k=Math.min(l,s*dt);m.x+=dx/l*k;m.y+=dy/l*k}m.run=l>4;return l<14};const sp=gear('mole','speed')*(H.pet?1.15:1);
  const X=Math.floor(m.x/C),Y=Math.floor((m.y-8)/C);m.under=Y>=0&&solid(X,Y);if(m.under&&m.run&&R()<.35){const c=band(Math.max(0,Y));fx.push({x:m.x-m.face*10,y:m.y-6,vx:(R()-.5)*70,vy:-R()*80,l:.35,r:2+R()*4,c:c[3],g:500})}
  if(Math.hypot(m.x-H.x,m.y-H.y)>620){m.x=H.x-H.face*30;m.y=H.y;m.go=null;if(m.st!=='back')m.st='home'}
  if(m.st==='home'){goTo(H.x-H.face*(34+m.i*24),H.y,Math.max(sp,190));if(m.t<=0){m.t=.5;if(H.bag.length<cap()&&H.y>2*C&&!lift){const i=moleTarget(m);if(i!==null){m.go=i;m.st='out'}}}}
  else if(m.st==='out'){const i=m.go,x=(i%GW+.5)*C,y=(Math.floor(i/GW)+.8)*C;if(!T[i]||!OR[i]||Math.hypot(x-H.x,y-H.y)>480){m.st='home';m.go=null}else if(goTo(x,y,sp)){m.dig=(m.dig||0)+dt;m.run=true;if(m.dig>.45){m.dig=0;const o=ORE[OR[i]];OR[i]=0;dig(i%GW,Math.floor(i/GW),'mole');m.has=o;m.go=null;m.st='back'}}}
  else if(goTo(H.x,H.y-6,sp*1.15)||Math.hypot(m.x-H.x,m.y-H.y)<30){if(H.bag.length<cap()||H.bag.some(b=>b.v<m.has.v))take({n:m.has.n,v:m.has.v},m.x,m.y-34);else things.push({k:'ore',o:m.has,x:m.x,y:m.y-8,vy:-80,s:1});m.has=null;m.st='home';m.t=.35}}}

/* ---------- hero ---------- */
const keys={},joy={on:false,x:0,y:0,ox:0,oy:0,px:0,py:0};
function input(){let x=(keys.r?1:0)-(keys.l?1:0),y=(keys.d?1:0)-(keys.u?1:0);if(joy.on){x=joy.x;y=joy.y}return window.BOT?window.BOT():{x,y}}
function stepHero(dt){
 const i=input(),L=load(),ix=Math.abs(i.x)>.35?Math.sign(i.x):0,iy=Math.abs(i.y)>.45?Math.sign(i.y):0;H.hurt-=dt;
 const sp=205*walkK()*(1-L*.38*loadK());H.vx+=(ix*sp-H.vx)*Math.min(1,dt*(H.ground?14:8));if(ix)H.face=ix;
 if(ix||iy){const v=Math.abs(i.y)>Math.abs(i.x);H.ax=v?0:ix;H.ay=v?iy:0;if(!H.ax&&!H.ay)H.ax=H.face}
 const low=inHollow();if(low)floatHero(dt,iy);else H.vy=Math.min(620,H.vy+1050*dt);
 H.burn=(H.burn||0)-dt;H.wet=lavaAt(H.x,H.y-3)||lavaAt(H.x,H.y-34);if(H.wet){H.vx*=1-dt*5;H.vy=Math.min(H.vy,110);H.boost=Math.max(H.boost,.25);if(R()<.5)fx.push({x:H.x+(R()-.5)*26,y:H.y-10,vx:(R()-.5)*70,vy:-80-R()*90,l:.4,r:3+R()*4,c:R()<.5?'#ffd35c':'#ff6a2a',g:200});
  if(H.burn<=0){H.burn=.5;H.hp-=(save.worm&&!daily?3:6)*burnK();H.calm=0;H.hurt=Math.max(H.hurt,.25);shake=Math.max(shake,.12);beep(160,.18,'sawtooth',.12,-70);if(!H.burnt){H.burnt=1;say('Lava! Fly out!',true,2.5)}}}
 H.jet=false;if(iy<0&&!climbs(ix,iy)&&H.boost>0&&!(H.toss>0)&&!(H.bub>0)){H.jet=true;H.boost-=dt/(1.5*gear('boots'))*(low?.5:1);H.vy+=(-265*(1-L*.3*loadK())-H.vy)*Math.min(1,dt*9);if(R()<.7)jetPuff()}
 // drilling: everything the body is about to push into takes damage
 let dr=false;const climb=climbs(ix,iy),rate=gear('drill')*(H.boon==='drill'?1.25:1),bite=(x,y,w,h)=>{for(let b=Math.floor((y-h)/C);b<=Math.floor((y-.01)/C);b++)for(let a=Math.floor((x-w)/C);a<=Math.floor((x+w-.01)/C);a++)if(chip(a,b,dt*rate*digK()))dr=true};
 if(climb){H.vy=-190;H.jet=false;if(R()<.3)debris(H.x+ix*20,H.y-30,1,Math.max(0,Math.floor(H.y/C)))}else if(ix)bite(H.x+ix*9,H.y,H.w,H.h);if(iy>0&&H.ground){bite(H.x,H.y+9,H.w-3,H.h);if(!dr)bite(H.x,H.y+9,H.w,H.h)}if(iy<0){bite(H.x,H.y-9,H.w-3,H.h);if(!dr)bite(H.x,H.y-9,H.w,H.h)}
 dr=toolDig(dt,ix,iy,rate,dr);
 floatBubble(ix,iy);pullHook(dt);const c=move(H,dt,H.w,H.h);H.x=cl(H.x,2*C+20,GW*C-2*C-20);H.ground=c.hy>0||blocked(H.x,H.y+2,H.w,4)||low&&rideRay(dt,iy);if(H.ground)H.boost=Math.min(1,H.boost+dt*2.2);
 H.walk+=Math.abs(H.vx)*dt;H.drilling=dr;H.drill+=dt*(dr?22:4);
 if(dr){if(R()<.6)fx.push({x:H.x+H.ax*36,y:H.y-24+H.ay*36,vx:-H.ax*120+(R()-.5)*160,vy:-H.ay*90-R()*140,l:.2+R()*.25,r:1.5+R()*2.5,c:['#fff3b0','#ffc23f','#ff8a2a'][ri(0,2)],g:500})}
 // auto-fight whatever is close
 H.hit-=dt;H.foe=null;let bd=84;for(const m of mons){if(m.k==='mimic'&&!m.awake||m.k==='worm'&&m.h<.5)continue;const q=Math.hypot(m.x-H.x,mid(m)-(H.y-26))-girth(m);if(q<bd)bd=q,H.foe=m}
 if(H.foe&&H.hit<=0){H.hit=.14;hitMon(H.foe,gear('drill','hit'));if(!isBoss(H.foe))H.foe.vx+=Math.sign(H.foe.x-H.x)*75;fx.push({x:H.foe.x,y:H.foe.y-16,vx:(R()-.5)*200,vy:-R()*160,l:.25,r:3,c:'#fff3b0',g:300});beep(300+R()*80,.04,'square',.05)}
 mend(dt);H.calm=(H.calm||0)+dt;if(H.calm>3&&H.air>0)H.hp=Math.min(H.hpMax,H.hp+dt*4);
 // air
 if(H.y<=2){H.air=Math.min(H.airMax,H.air+dt*60);if(H.ground&&H.y<=0&&H.max>8*C)return cashIn('climb')}else H.air-=dt*(H.lost>=0?1.25:1)*(inMist()?4:1);if(inMist()&&!H.misty){H.misty=1;say('Cold mist! It eats your air four times as fast.',true,4)}
 if(H.air<=0){H.air=0;H.hp-=dt*11;H.choke-=dt;if(H.choke<=0){H.choke=1;beep(90,.2,'sine',.2)}}
 H.max=Math.max(H.max,H.y);if(!H.low&&H.y>(L1+2)*C){H.low=true;if(!save.deep&&!daily){save.deep=1;store();say('Crystal Caves! Everything here is worth more.',false,5)}else say('Crystal Caves')}if(!H.fire&&inFire()){H.fire=true;if(!save.fire&&!daily){save.fire=1;store();say('The Furnace! Lava flows, so watch what you dig into.',true,6)}else say('The Furnace')}if(!H.hollow&&inHollow()){H.hollow=true;if(!save.hollow&&!daily){save.hollow=1;store();say('The Hollow! You weigh less here, so fly far. Watch your bag.',true,6)}else say('The Hollow')}if(!H.snore&&H.y>(L2-9)*C){H.snore=true;say(save.boss?'King Geode is snoring below.':'Something huge is snoring below...',true,4)}if(!H.rumble&&H.y>(L4-11)*C){H.rumble=true;say(save.worm?'Queen Scoria is moving below.':'Something is moving under the rock...',true,4)}if(H.hp<=0&&!rebirth())die(H.air<=0?'You ran out of air.':inPit()&&worm.awake&&!worm.dead?'Queen Scoria got you.':king&&king.awake&&!king.dead?'King Geode got you.':'The monsters got you.')}
let lockT=-99;function locked(g){if(g===-1)return;if(time-lockT>6){lockT=time;say(g===7?'Queen Scoria guards the way down. Beat her first.':g===5?'Solid rock. Look for black glass nearer the middle.':g===4?'Solid rock. Only the glowing patch gives way.':g===3?'King Geode guards the way down. Beat him first.':g===2?'Solid rock. Look for the pink crust nearer the middle.':g?'Crystal crust. You need the Sapphire bit from the shop.':'Solid rock. This is as deep as it goes for now.',false,4)}}
function stepThings(dt){for(const t of things){if(t.k==='ruin'||t.still){stepFind(t,Math.hypot(t.x-H.x,(t.y-14)-(H.y-26)),dt);continue}t.vy=Math.min(500,t.vy+(t.k==='puff'?-30:t.y>L5*C?320:800)*dt);let n=t.y+t.vy*dt;if(t.vy>0&&solid(Math.floor(t.x/C),Math.floor(n/C))){n=Math.max(t.y,Math.floor(n/C)*C);t.vy=0}t.y=n;t.age=(t.age||0)+dt;
  const q=Math.hypot(t.x-H.x,(t.y-14)-(H.y-26));if(stepFind(t,q,dt))continue;if(q<(t.k==='gem'?50:44)&&!over){
   if(t.k==='gem'){if(take({n:t.c+' gem',v:t.v},t.x,t.y-40)){t.dead=1;for(let i=0;i<8;i++)fx.push({x:t.x,y:t.y-18,vx:(R()-.5)*220,vy:-R()*220,l:.5,r:2+R()*3,c:`rgb(${GEMS[t.c].l})`,g:500})}}
   else if(t.k==='ore'){if(t.age>.25&&take({n:t.o.n,v:t.o.v},t.x,t.y-20))t.dead=1}
   else{const a=t.k==='air'?15:3;H.air=Math.min(H.airMax,H.air+a);t.dead=1;float('+'+a+' air',t.x,t.y-34,'#a8f0ff');if(t.heal){H.hp=Math.min(H.hpMax,H.hp+t.heal);float('+'+t.heal+' health',t.x,t.y-56,'#a8ec86')}beep(700,.18,'sine',.12,300)}}
  if(t.k==='puff'&&t.age>7)t.dead=1}things=things.filter(t=>!t.dead)}

let savedAt=0;function step(dt){time+=dt;if(!mode&&!over){save.st.play+=dt;if(save.st.play-savedAt>15||save.st.play<savedAt){savedAt=save.st.play;store()}}if(hub&&!over)return stepHub(dt);if(H.y>(L2-20)*C&&H.y<(L5+20)*C||(lift&&lift.y>(L3-8)*C)){lavaT-=dt;if(lavaT<=0){lavaT=.075;flowLava()}}
 if(!over){if(!(lift&&lift.st==='up'))stepHero(dt);if(over)return;if(lift)stepLift(dt);if(over)return}stepRays(dt);
 flowT-=dt;if(flowT<=0){flowT=.3;flowField()}
 stepGags(dt);for(const m of mons)if(!silly(m,dt))stepMon(m,dt);stepShots(dt);stepHaz(dt);stepGuns(dt);stepArms(dt);if(!(lift&&lift.st==='up'))stepMoles(dt);stepFriends(dt);for(let i=0;i<mons.length;i++){const a=mons[i];if(!a.awake||isBoss(a))continue;for(let j=i+1;j<mons.length;j++){const b=mons[j],dx=b.x-a.x;if(b.awake&&!isBoss(b)&&Math.abs(dx)<30&&Math.abs(a.y-b.y)<30){const p=(dx<0?-1:1)*dt*420;a.vx-=p;b.vx+=p}}}{const n=mons.length;mons=mons.filter(m=>!m.dead);if(!over)H.kills+=n-mons.length}if(over)return tail(dt);stepThings(dt);
 for(const b of bombs){b.t-=dt;b.vy+=800*dt;const c=move(b,dt,6,12);if(c.hy>0)b.vx*=.8;if(b.t<=0)boom(b)}bombs=bombs.filter(b=>b.t>0);tail(dt)}
function tail(dt){for(const p of fx){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}fx=fx.filter(p=>p.l>0);if(fx.length>260)fx.splice(0,fx.length-260);
 for(const f of floats){f.t+=dt;f.y-=dt*34}floats=floats.filter(f=>f.t<1);for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<1.1);shake=Math.max(0,shake-dt)}
const float=(s,x,y,c)=>floats.push({s,x,y,c,t:0});
function debris(x,y,n,row){const c=band(row);for(let i=0;i<n;i++)fx.push({x:x+(R()-.5)*20,y:y+(R()-.5)*20,vx:(R()-.5)*170,vy:-R()*170,l:.35+R()*.3,r:3+R()*5,c:R()<.5?c[2]:c[3],g:700})}

/* ---------- start, win, lose ---------- */
const $=i=>document.getElementById(i);
function endDive(){save.runs++;const s=save.st;s.kills+=H.kills;s.ore+=H.got;s.tnt+=H.tntUsed;s.time+=time-H.t0;s.long=Math.max(s.long,time-H.t0);save.best=Math.max(save.best,Math.round(H.max/C*M_PER));save.played=0;save.swapped=0}
function die(why,quit){const box=quit?null:saveBox(),w=worth()-(box?box.v:0);over=true;H.dead=true;let ex=[];if(daily)ex=endDaily(0);else endDive();if(!daily)save.st.deaths++;else if(!daily.fun)save.st.deaths++;if(!daily?.fun)ex.push(...feats());store();if(H.lost>=0)ex.push(`${CREW[H.lost].n} ran back to hide. You can still find them on another dive.`);if(H.relics.length)ex.push('The relic is lost again, but it will turn up in another ruin.');beep(200,.7,'sawtooth',.2,-150);show('Bag lost',`<p>${why}</p><div class="big">${num(w)} gold gone</div>${box?`<p>Your strongbox kept ${box.n===1?'1 piece':box.n+' pieces'}: <b>+${num(box.v)} gold</b></p>`:''}<p>${lift?'So close. The lift was on its way.':'Ring the bell sooner next time. The lift takes '+liftT()+' seconds.'}</p>${ex.map(t=>`<p class="job">${t}</p>`).join('')}`,'Continue')}
function cashIn(how){if(daily)return homeDaily(how);const w=worth(),luck=H.boon==='luck'?Math.round(w*.15):0,d=Math.round(H.max/C*M_PER),rec=d>save.best;over=true;endDive();save.bank+=w+luck;save.st.earned+=w+luck;save.st.escapes++;save.st.haul=Math.max(save.st.haul,w+luck);
 const n={};H.bag.forEach(b=>n[b.n]=(n[b.n]||0)+1);const done=jobs().filter(j=>jobDone(j,n,w,d));for(const j of done)save.bank+=jobPay(j),save.st.earned+=jobPay(j);const ex=[...bringHome(),...bigDone({n,w,d,how}),...sets()];if(H.note)ex.push('You picked up a <b>torn note</b>. It is in your notebook at Home.');save.jobs=save.jobs.filter(j=>!done.includes(j));jobs();store();[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.16,'triangle',.16),i*90));
 show(how==='climb'?'You climbed out':'You made it',`<div class="big">+${num(w)} gold</div><p>${Object.entries(n).map(([k,v])=>v+' '+(k==='ruby'&&v>1?'rubies':k)+(v>1&&/gem|diamond|crystal|amethyst|sunstone|opal/.test(k)?'s':'')).join(', ')||'Empty bag, but alive.'}</p>${luck?`<p>Lucky wish: <b>+${num(luck)} gold</b></p>`:''}${done.map(j=>`<p class="job">Job done: ${jobText(j)} <b>+${num(jobPay(j))} gold</b></p>`).join('')}${ex.map(t=>`<p class="job">${t}</p>`).join('')}${H.king?'<p>You beat <b>King Geode</b>!</p>':''}${H.worm?'<p>You beat <b>Queen Scoria</b>!</p>':''}${rec?`<p>New deepest: <b>${d} m</b></p>`:''}`,'Continue')}
function homeDaily(how){const w=worth(),d=Math.round(H.max/C*M_PER);over=true;const ex=endDaily(w).concat(daily.fun?[]:sets());store();[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.16,'triangle',.16),i*90));show('Daily dig done',`<div class="big">${num(w)} gold</div>${ex.map(t=>`<p class="job">${t}</p>`).join('')}<p>You reached <b>${d} m</b>.</p>`,'Continue')}
/* ---------- screens: one card, used for the title, pause, results, shop, jobs and home ---------- */
let mode='';
function panel(m,html,wide){mode=m;$('card').className='chip'+(wide?' wide':'');$('card').innerHTML=html;$('panel').hidden=false;$('panel').scrollTop=0;for(const i of['acts','hud','boss','sys'])$(i).hidden=true;document.body.classList.remove('fight');$('msg').classList.remove('on');for(const k in keys)keys[k]=0;joy.on=false;noise(0);const now=m;setTimeout(()=>mode===now&&$('go')&&$('go').focus({preventScroll:true}),m==='end'?350:30)}
function closePanel(){mode='';$('panel').hidden=true;for(const i of['acts','hud','sys'])$(i).hidden=false;document.activeElement&&document.activeElement.blur();hud();if(hub)syncSoon()}
const span=t=>{t=Math.floor(t);return t<60?t+' s':t<3600?Math.floor(t/60)+' min':Math.floor(t/3600)+' h '+Math.floor(t%3600/60)+' min'};
const wins=n=>n+(n===1?' win':' wins');
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
// the same three blocks on the pause, results and home screens
function stats(dive=true){const s=save.st,b=(h,rows)=>`<section><h2>${h}</h2><dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>`,on=hub?0:1;
 return `<div class="stats${dive?'':' two'}">${dive?b('This dive',[['Time',clock(time-H.t0)],['Deepest',Math.max(0,Math.round(H.max/C*M_PER))+' m'],['Gold carried',num(worth())],['Bag',H.bag.length+' of '+cap()],['Monsters beaten',num(H.kills)],['TNT used',H.tntUsed],...(gear('charm')?[['Phoenix feather',H.reborn?'Used':'Ready']]:[]),...(H.relics.length?[['Carrying',RELICS.find(r=>r.k===H.relics[0]).n]]:[]),...(H.lost>=0?[['With you',CREW[H.lost].n]]:[])]):''}${b('All time',[['Play time',span(s.play)],['Runs',num(save.runs)],['Escapes',num(s.escapes)],['Deaths',num(s.deaths)],['Longest run',clock(s.long)],['Deepest',save.best+' m'],['Best haul',num(s.haul)],['Gold earned',num(s.earned)],['Gold in bank',num(save.bank)],['Ore collected',num(s.ore)],...(save.chests?[['Chests opened',num(save.chests)]]:[]),['Monsters beaten',num(s.kills)],['TNT used',num(s.tnt)],...(save.boss?[['King Geode',wins(save.boss)]]:[]),...(save.worm?[['Queen Scoria',wins(save.worm)]]:[])])}${b('Your gear',[['Drill',SHOP.drill.names[ups().drill]],['Air',H.airMax+' s'],['Health',H.hpMax],['Bag size',cap()],['TNT per dive',gear('tnt')+pk(0)],...['digger','weapon','armor'].filter(t=>using(t)).map(t=>[{digger:'Digging tool',weapon:'Weapon',armor:'Armor'}[t],SHOP[using(t)].names[save.up[using(t)]]]),...['mole','bell','turret','fence','boots'].filter(k=>ups()[k]).map(k=>[SHOP[k].n,SHOP[k].names[ups()[k]]])])}</div>`}
const kb=k=>`<kbd>${k}</kbd>`;
const keyList=()=>`<div class="keys">${[['Move and drill','Arrows','WASD'],['Fly','&uarr;','W'],['TNT','Space'],...(ups().hook?[['Hook','F']]:[]),...(toyN()?[['Toy','R']]:[]),...(using('weapon')?[['Special move','G']]:[]),['Ring bell','E'],['Pause','P'],['Sound','M']].map(([n,...k])=>`<span>${k.map(kb).join('')} ${n}</span>`).join('')}</div>`;
function show(t,h,b){panel('end',`<h1>${t}</h1>${h}${stats()}<div id="gos"><button id="go" type="button">${b}</button></div>`,true);$('go').onclick=toHub}
function pause(){if(over||mode)return;store();panel('pause',`<h1>Paused</h1>${stats(!hub)}${keyList()}<div id="gos"><button id="go" type="button">Resume ${kb('P')}</button>${hub?'':'<button id="quit" type="button">Give up dive</button>'}${practice?'<button id="unprac" type="button">Stop practice</button>':''}</div>`,true);$('go').onclick=closePanel;if(practice)$('unprac').onclick=endPractice;if(!hub)$('quit').onclick=()=>{if($('quit').dataset.sure)die('You gave up the dive.',true);else{$('quit').dataset.sure=1;$('quit').textContent='Sure? You lose the bag'}}}
const num=n=>n.toLocaleString('en-US');
let tab='basic';
// which key works each item, shown in the shop
const USE={drill:['Arrows','into rock'],air:['','Always on'],bag:['','Always on'],mole:['','Works on its own'],bell:['E','to ring'],turret:['E','comes with the bell'],suit:['','Always on'],tnt:['Space','to throw'],boots:['&uarr;','hold to fly'],hook:['F','and a direction'],winch:['','Always on'],nose:['','Always on'],vault:['','Works on its own'],charm:['','Works on its own'],statue:['','Stands by your home'],rubber:['R','to throw'],whoopee:['R','to put it down'],disco:['R','to drop the beat'],bubble:['R','to blow it'],claws:['Arrows','into rock'],hammer:['Arrows','into rock'],blaster:['Arrows','toward rock'],laser:['Arrows','toward rock'],...Object.fromEntries(Object.entries(MOVES).map(([k,[n,t]])=>[k,['G',`${n}: ${t}`]])),fence:['E','comes with the bell'],spikes:['','While you wear it'],plate:['','While you wear it'],feather:['','While you wear it'],medic:['','While you wear it'],fire:['','While you wear it']};
const TABS=[['basic','Basics'],['dig','Digging',"Use one digging tool at a time. Your drill level powers it and still opens the deeper layers."],['weapon','Weapons','Carry one. It aims and fires on its own, and faster while the lift is coming.'],['armor','Armor','Wear one suit at a time. Extra health always counts.'],['extra','Extras'],['toys','Toys']],MOVED={turret:'weapon',suit:'armor',tnt:'dig'},tabOf=k=>SHOP[k].tab||MOVED[k]||['basic','extra','extra','toys'][SHOP[k].sp|0],onTab=()=>Object.entries(SHOP).filter(([k])=>tabOf(k)===tab);
const slotOf=k=>SHOP[k].slot||(TOYS[k]?'toy':'');
function openShop(){panel('shop','<h1>Shop</h1><div id="shop"></div><div id="gos"><button id="go" type="button">Done '+kb('Esc')+'</button></div>',true);$('go').onclick=closePanel;shop()}
function shop(){const list=onTab();
 $('shop').innerHTML=`<div class="bank"><div class="tabs" role="group" aria-label="Shop sections">${TABS.map(([t,n])=>`<button type="button" id="tab-${t}" aria-pressed="${tab===t}">${n}</button>`).join('')}${kb('Q')}</div><span id="gold">${num(save.bank)} gold</span></div>${TABS.find(t=>t[0]===tab)[2]?`<p class="note">${TABS.find(t=>t[0]===tab)[2]}</p>`:''}<div class="items">`+list.map(([k,o],n)=>{const l=save.up[k],top=o.lv.length-1,max=l>=top,p=o.price[l],ok=!max&&save.bank>=p,i=max?l:l+1,[key,how]=USE[k];
  return `<div class="item"><canvas id="pic-${k}" width="128" height="128" aria-hidden="true"></canvas><div class="what"><b>${o.names[i]}</b><span>${o.say(i)}</span><span class="use">${key?kb(key)+' ':''}${how}</span>${slotOf(k)&&l?`<button type="button" class="carry" id="carry-${k}" aria-pressed="${save[slotOf(k)]===k}">${SLOTS[slotOf(k)][+(save[slotOf(k)]===k)]}</button>`:''}<span class="pips" role="img" aria-label="${o.n} level ${o.sp||o.tab?l:l+1} of ${o.sp||o.tab?top:top+1}">${o.lv.slice(o.sp||o.tab?1:0).map((_,j)=>`<i class="${j<l+(o.sp||o.tab?0:1)?'on':''}"></i>`).join('')}</span></div><button type="button" id="buy-${k}" ${ok?'':'disabled'} aria-label="${max?o.n+' is maxed out':`Buy ${o.names[i]} for ${p} gold`}">${max?'Maxed':(ok?kb(n+1):'')+num(p)+(ok?'<small>Buy</small>':`<small>${num(p-save.bank)} short</small>`)}</button></div>`}).join('')+'</div>';
 for(const[k]of list){picture(k);$('buy-'+k).onclick=()=>buy(k);if($('carry-'+k))$('carry-'+k).onclick=()=>{const t=slotOf(k);save[t]=t!=='toy'&&save[t]===k?'':k;H.toys=toyN();store();beep(600,.1,'triangle',.1,120);shop();$('carry-'+k).focus({preventScroll:true})}}
 for(const[t]of TABS)$('tab-'+t).onclick=()=>{tab=t;shop();$('tab-'+t).focus({preventScroll:true})}}
function buy(k){const l=save.up[k],p=SHOP[k].price[l];if(mode!=='shop'||l>=SHOP[k].lv.length-1||save.bank<p)return;audio();save.bank-=p;save.up[k]++;if(slotOf(k))save[slotOf(k)]=k;feats();store();if(hub){const x=H.x,f=H.face;makeHero();H.x=x;H.face=f;makeMoles()}[440,660,880].forEach((f,i)=>setTimeout(()=>beep(f,.12,'triangle',.15),i*70));shop();const e=$('buy-'+k)||$('go');(e.disabled?$('go'):e).focus({preventScroll:true})}
function picture(k){const l=Math.min(SHOP[k].lv.length-1,save.up[k]+1),old=g;g=$('pic-'+k).getContext('2d');g.setTransform(2,0,0,2,0,0);
 if(RAREPIC[k])RAREPIC[k](l);else if(k==='drill')at(25,34,.76,-.35,()=>drill(0,BIT[l],true));else if(k==='air'){const n=l<2?1:2,w=l<3?16:20;for(let i=0;i<n;i++){const X=32+(i-(n-1)/2)*(w+3);bx(X-w/2,18,w,38,8,lg(X-w/2,0,X+w/2,0,'#b8f4ff','#3fb4e8','#1b7fc0'));bx(X-4,11,8,8,2,'#5f6b76');bx(X-w/2,30,w,6,0,'#fff4de')}ln(n>1?'M22 11Q32 2 42 11':'M32 11Q40 2 48 12','#5f6b76',3.5)}
 else if(k==='mole'){if(l===3)at(24,46,.8,0,moleArt);at(l===3?38:31,54,l===3?.95:1.15,0,moleArt)}
 else if(k==='bell')at(32-26*.95,32+50*.95,.95,0,()=>{bell();if(l>0){bx(12,-46,28,6,3,['#fff4de','#7a5ab0','#2b1b33'][l-1])}});
 else if(k==='turret'){if(l===3){at(20,56,.72,0,()=>turretArt(l));at(44,56,.72,0,()=>turretArt(l))}else at(29,58,1.05,0,()=>turretArt(l))}
 else if(k==='suit'){const c=[['#e0862f','#a8541c'],['#aab6c0','#5f6b76'],['#ffd35c','#b9791a']][l-1];pa('M14 16L26 10Q32 16 38 10L50 16L56 30L47 33V56H17V33L8 30Z',lg(8,0,56,0,c[0],c[1]));bx(22,25,20,14,4,'#ffffff55');bx(17,45,30,5,1,'#2b1b33');bx(28,43,8,9,2,'#ffe27a')}
 else if(k==='tnt'){for(let i=0;i<Math.min(3,l);i++)at(32+(l===1?0:[-13,13,0][i]),l===3&&i===2?50:56,l===1?1.5:1.1,0,stick)}
 else if(k==='boots'){for(const X of[12,34]){pa(`M${X} 14H${X+13}V32Q${X+22} 33 ${X+22} 43H${X}Z`,lg(X,0,X+22,0,'#b5603a','#6b3520'));bx(X-1,12,15,6,3,'#ffd35c');bx(X,42,23,5,2,'#3a2a30');pa(`M${X+3} 48L${X+8} ${52+l*3}L${X+13} 48Z`,'#ff8a2a');pa(`M${X+5} 48L${X+8} ${50+l*2}L${X+11} 48Z`,'#ffe27a')}}
 else at(32,38,.72+l*.07,0,()=>{pa('M-24 8Q-30 -20 -12 -27H12Q28 -20 24 8Q20 21 0 21Q-20 21 -24 8Z',lg(-24,0,24,0,'#b9753a','#81492a'));at(-8,-27,.36,0,gem(G.blue));at(9,-26,.36,0,gem(G.pink));bx(-15,-28,30,6,3,'#5b3a26');bx(-9,-6,17,14,3,'#6b4527');bx(-9,-6,17,5,2,'#8d5e36')});g=old}
function start(low,keep){low=low===4?(save.hollow?4:0):low===3?(save.fire&&save.pit?3:0):low===2?(save.fire?2:0):low===true&&!!save.deep;audio();if(keep){const x=H.x,y=H.y,v=H.vy;makeHero();makeMoles();Object.assign(H,{x,y,vy:v})}else newWorld(low);over=hub=false;drop=strike=null;H.t0=time;closePanel();
 // a wish and a happy mole last for one dive
 H.boon=daily?'':save.boon;H.pet=daily?0:save.pet;if(H.boon==='air')H.air=H.airMax+=25;if(H.boon==='hp')H.hp=H.hpMax+=40;if(H.boon==='tnt')H.tnt+=2;if(!daily&&(save.boon||save.pet)){save.boon='';save.pet=0;store()}
 tips=save.runs<2&&!low?0:9;say(low===4?'The Hollow. Fly from island to island.':low===3?'She is right below. Get ready, then dig down.':low===2?'The Furnace. Look before you dig: lava flows.':low?'Crystal Caves. Pink crystals ring when you drill them.':tips?'Go down and fill that bag.':'Push into rock to drill it.',false,5);if(low)cam.x=H.x,cam.y=H.y-VH*.2}

/* ---------- the surface: walk around, use things, then press down on the trapdoor ---------- */
let hub=true,drop=null,door=0,near=null,strike=null,fade=0;
const tier=()=>save.hollow?3:save.fire?2:save.deep?1:0,stops=()=>save.hollow?4:tier()+(save.fire&&save.pit?1:0),STARTS=[['Surface',0],['Crystal Caves',160],['The Furnace',360],["the Queen's door",510],['The Hollow',575]];
// main street is Home, Jobs, the trapdoor, Shop and Scores. The camp is on the left, the fair on the right
const MOLE_X=-60,PRIZE_X=1640,STRIKE_X=1765,HUB=[-130,1850];
const SPOTS=[
 {k:'mole',x:MOLE_X,n:()=>gear('mole')?'Pet the mole':'Empty burrow',use(){if(!gear('mole'))return say('A mole could live here. The shop sells one under Extras.',false,4);for(const m of moles)for(let i=0;i<4;i++)floats.push({s:'\u2665',x:m.x+(R()-.5)*30,y:m.y-26-R()*14,c:'#ff8ab0',t:-i*.12});beep(620,.12,'sine',.12,240);if(!save.pet){save.pet=1;store();say('Happy mole! It fetches ore 15% faster on your next dive.',false,4)}else say('The mole is already happy.')}},
 campSpot,statueSpot,
 {k:'case',x:CASE_X,n:()=>'Trophies',use:()=>openRelics()},
 {k:'home',x:HOLE-330,n:()=>'Home',use(){panel('home',`<h1>Home</h1><div class="rooms"><button id="looks" type="button"><b>Your look</b><span>${save.looks.length} of ${LOOKS.length} unlocked</span></button><button id="case" type="button"><b>Trophies</b><span>${save.relics.length} of ${RELICS.length} relics</span></button><button id="notes" type="button"><b>Notebook</b><span>Clues you found</span></button></div>${stats(false)}<div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`,true);$('go').onclick=closePanel;$('looks').onclick=openLooks;$('notes').onclick=openNotes;$('case').onclick=openRelics}},
 {k:'board',x:782,n:()=>save.jobs&&!myDaily()?'Jobs and daily dig':'Jobs',use:()=>openJobs()},
 {k:'door',x:HOLE,n:()=>'Go down',use:()=>dropIn()},
 {k:'dial',x:1122,n:()=>'Start: '+(save.dial?STARTS[save.dial][1]+' m':'surface'),use(){if(!tier())return say('Reach Crystal Caves once and you can start dives from there.',false,4);save.dial=(save.dial+1)%(stops()+1);store();beep(300+save.dial*160,.12,'square',.08);say(save.dial?`The next dive starts at ${STARTS[save.dial][0]}, ${STARTS[save.dial][1]} m.`:'The next dive starts at the surface.')}},
 {k:'shop',x:HOLE+300,n:()=>'Shop',use:()=>openShop()},
 {k:'well',x:1510,n:()=>save.boon?'Wish made':`Make a wish: ${wishCost()} gold`,use(){if(save.boon)return say('Your wish is set: '+WISH[save.boon]+'.',false,4);const c=wishCost();if(save.bank<c)return say(`A wish costs ${c} gold.`);save.bank-=c;const k=Object.keys(WISH);save.boon=k[ri(0,k.length-1)];store();for(let i=0;i<26;i++)fx.push({x:1510+(R()-.5)*50,y:-40,vx:(R()-.5)*120,vy:-120-R()*220,l:.6+R()*.6,r:2+R()*4,c:i%2?'#8fe6ff':'#ffe27a',g:300});[523,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.3,'sine',.1),i*110));say('For your next dive: '+WISH[save.boon]+'.',false,5)}},
 {k:'prizes',x:PRIZE_X,n:()=>save.tickets?'Prize machine: free turn':'Prize machine',use:()=>openPrizes()},
 {k:'strike',x:STRIKE_X,n:()=>strike?'Swing!':'Bell game',use(){if(strike){if(strike.st==='aim'){strike.st='up';strike.p=.5-.5*Math.cos(strike.t*5.4);strike.t=0;beep(130,.12,'square',.2,-40)}return}strike={st:'aim',t:0};say('Swing when the bar is at the top!',false,3)}}];
const WISH={air:'25 more seconds of air',hp:'40 more health',tnt:'2 extra TNT',drill:'25% faster digging',luck:'15% more gold when you get home'},wishCost=()=>[100,250,500,800][tier()];
function toHub(){room=0;gags=[];bolts=[];arcs=[];posts=[];daily=kit=null;buddy=null;newWorld();hub=true;over=false;drop=strike=null;door=0;H.x=HOLE-90;cam.x=H.x;cam.y=-VH*.16;closePanel();if(save.runs<2)say('Walk to the trapdoor and press down to dive.',false,6)}
function dropIn(){if(drop||!H.ground)return;audio();drop={t:0};strike=null;beep(110,.25,'square',.15,-50);say('');$('msg').classList.remove('on')}
const TOWN=['home','board','shop','ranks'];function goTown(k){if(!hub||over||mode||drop||room)return;const p=SPOTS.find(p=>p.k===k);if(p){audio();p.use()}}
function useSpot(){if(hub&&!over&&!mode&&!drop&&near)near.use()}
function stepHub(dt){if(room)return stepRoom(dt);door=cl(door+(drop?dt*7:-dt*7),0,1);if(drop){drop.t+=dt;H.vx=0;H.x+=(cl(H.x,HOLE-38,HOLE+38)-H.x)*dt*12;if(!save.dial){start(0,true);door=1;return tail(dt)}
  H.vy+=1050*dt;H.y=Math.min(H.y+H.vy*dt,5*C);H.ground=false;fade=cl((drop.t-.2)/.35,0,1);if(drop.t>.6){start(save.dial>1?save.dial:true);door=1;fade=1}return tail(dt)}
 const i=mode?{x:0,y:0}:input(),ix=Math.abs(i.x)>.35?Math.sign(i.x):0;H.vx+=(ix*215-H.vx)*Math.min(1,dt*14);if(ix)H.face=ix;H.ax=H.face;H.ay=0;H.x=cl(H.x+H.vx*dt,...HUB);H.walk+=Math.abs(H.vx)*dt;H.drill+=dt*3;H.drilling=false;H.foe=null;
 H.jet=false;if(i.y<-.45&&H.boost>0){H.jet=true;H.boost-=dt/(1.5*gear('boots'));H.vy+=(-265-H.vy)*Math.min(1,dt*9);if(R()<.7)jetPuff()}
 H.vy=Math.min(620,H.vy+1050*dt);H.y=Math.max(-300,H.y+H.vy*dt);H.ground=H.y>=0;if(H.ground){H.y=0;H.vy=0;H.boost=Math.min(1,H.boost+dt*2.2)}
 near=null;let b=62;for(const p of SPOTS){if(p.k==='statue'&&!save.up.statue)continue;const d=Math.abs(H.x-p.x);if(d<b)b=d,near=p}
 if(i.y>.6&&near&&near.k==='door')dropIn();wellHold(dt,i,ix);if(room)return;
 for(const m of moles){m.t-=dt;if(m.t<=0){m.t=1.5+R()*3;m.goX=MOLE_X+(R()-.5)*110}const d=(m.goX??MOLE_X)-m.x;m.run=Math.abs(d)>4;m.under=false;if(m.run){m.face=Math.sign(d);m.x+=m.face*42*dt}m.y=0;if(Math.abs(m.x-MOLE_X)>200)m.x=MOLE_X}stepFriends(dt);
 if(strike){strike.t+=dt;if(near?.k!=='strike'&&strike.st==='aim')strike=null;else if(strike.st==='up'&&strike.t>.55){strike.st='done';strike.t=0;const p=strike.p,win=p>.94,pay=save.played?0:win?60*(tier()+1):Math.round(p*p*30*(tier()+1)/5)*5;save.played=1;save.bank+=pay;save.st.earned+=pay;store();if(win){clang();shake=.2;for(let i=0;i<24;i++)fx.push({x:STRIKE_X,y:-206,vx:(R()-.5)*320,vy:-R()*260,l:.7,r:2+R()*4,c:['#ffd35c','#ff9ad8','#8fe6ff'][i%3],g:400})}say((win?'Ding! You rang it!':p>.75?'So close!':'Try to swing at the top.')+(pay?` +${pay} gold`:' Prizes reset after each dive.'),false,3.5)}else if(strike.st==='done'&&strike.t>1.3)strike=null}
 tail(dt)}
/* ---------- jobs: three at a time, each finished in one dive you escape from ---------- */
function newJob(){const t=ri(Math.max(0,tier()-1),tier()),p=[[['copper',12,150],['iron',10,220],['gold',6,260],['blue gem',2,220]],[['amethyst',9,500],['diamond',3,600],['singing crystal',4,450],['pink gem',3,500]],[['ruby',9,1300],['sunstone',2,1500],['diamond',9,1100]],[['opal',10,2600],['starmetal',6,3000],['star gem',6,2400]]][t],q=R();
 if(q<.42){const[o,n,pay]=p[ri(0,p.length-1)];return{t:'bring',o,n,pay}}
 if(q<.58)return{t:'haul',n:[500,2000,4000,9000][t],pay:[200,600,1300,2600][t]};
 if(q<.72)return{t:'depth',n:[[90,130][ri(0,1)],[220,280][ri(0,1)],[420,470][ri(0,1)],[620,690][ri(0,1)]][t],pay:[180,500,1200,2400][t]};
 if(q<.86)return{t:'kill',n:[8,14,18,18][t],pay:[200,550,1200,2400][t]};
 if(t===2&&q>=.95)return{t:'worm',pay:4000};if(q<.95||t!==1)return{t:'fast',n:[400,1500,2500,6000][t],s:[80,100,100,110][t],pay:[260,750,1500,3000][t]};return{t:'king',pay:1500}}
function jobText(j){return j.t==='bring'?`Bring home ${j.n} ${j.o==='ruby'?'rubies':j.o+(/gem|diamond|crystal|amethyst|sunstone|opal/.test(j.o)?'s':'')}`:j.t==='haul'?`Bring home ${num(j.n)} gold in one dive`:j.t==='depth'?`Reach ${j.n} m and get home`:j.t==='kill'?`Beat ${j.n} monsters and get home`:j.t==='fast'?`Bring home ${num(j.n)} gold in under ${j.s} seconds`:j.t==='worm'?'Beat Queen Scoria and get home':'Beat King Geode and get home'}
const jobPay=j=>Math.round(j.pay*(pk(4)?1.2:1)/5)*5||j.pay;
const jobDone=(j,n,w,d)=>j.t==='bring'?(n[j.o]||0)>=j.n:j.t==='haul'?w>=j.n:j.t==='depth'?d>=j.n:j.t==='kill'?H.kills>=j.n:j.t==='fast'?w>=j.n&&time-H.t0<j.s:j.t==='worm'?!!H.worm:!!H.king;
function jobs(){if(!Array.isArray(save.jobs))save.jobs=[];save.jobs=save.jobs.filter(j=>j&&j.t&&j.pay>0).slice(0,3);for(let g=0;save.jobs.length<3&&g<60;g++){const j=newJob();if(!save.jobs.some(o=>jobText(o)===jobText(j)||g<40&&o.t===j.t&&j.t!=='bring'))save.jobs.push(j)}return save.jobs}
const boardTabs=t=>`<div class="tabs" role="group" aria-label="Board"><button type="button" id="bt-jobs" aria-pressed="${t==='jobs'}">Jobs</button><button type="button" id="bt-daily" aria-pressed="${t==='daily'}">Daily dig${myDaily()?'':' (new)'}</button>${kb('Q')}</div>`,wireTabs=()=>{$('bt-jobs').onclick=()=>{openJobs();$('bt-jobs').focus()};$('bt-daily').onclick=()=>{openDaily();$('bt-daily').focus()}};
function openJobs(){const l=jobs();store();panel('jobs',`<h1>Jobs</h1>${boardTabs('jobs')}<p>Finish a job in one dive and get home. You are paid when you land.</p><div class="jobs">${l.map((j,i)=>`<div><span>${jobText(j)}</span><b>${num(jobPay(j))} gold</b><button type="button" id="swap${i}" ${save.swapped?'disabled':''}>Swap ${save.swapped?'':kb(i+1)}</button></div>`).join('')}</div><p class="note">${save.swapped?'You can swap again after your next dive.':'You can swap one job per dive.'}</p>${bigList()}<div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`);$('go').onclick=closePanel;wireTabs();l.forEach((j,i)=>$('swap'+i).onclick=()=>swapJob(i))}
function swapJob(i){if(save.swapped)return;const old=jobText(save.jobs[i]);let j,g=0;do j=newJob();while(g++<60&&(jobText(j)===old||save.jobs.some(o=>jobText(o)===jobText(j))));save.jobs[i]=j;save.swapped=1;beep(500,.1,'triangle',.1);openJobs()}
let tips=0;function coach(){if(over||time<msgT)return;if(tips===0&&H.y>7*C){tips=1;say('Drill into shiny ore. Hold up to fly for a moment.',false,5)}else if(tips===1&&H.bag.length>=9){tips=2;say('Heavy bags slow you down. Deeper ore is worth more.',false,5)}else if(tips===2&&(load()>.6||H.air<H.airMax*.5)){tips=9;say('Time to think about leaving. The lift takes 15 seconds.',true,5)}}
let msgT=0,airWarn=false;function say(t,hot,s=3){$('msg').textContent=t;$('msg').className='on'+(hot?' hot':'');msgT=time+s}

/* ---------- sound ---------- */
let AC,NG,mute=false;function audio(){if(AC){AC.resume&&AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.5+.5*Math.sin(i/AC.sampleRate*6.283*34));const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=420;NG=AC.createGain();NG.gain.value=0;s.connect(f).connect(NG).connect(AC.destination);s.start()}catch(e){AC=null}}
function noise(v){if(NG)NG.gain.setTargetAtTime(mute?0:v,AC.currentTime,.05)}
function beep(f,l,type,v,slide=0){if(!AC||mute)return;const o=AC.createOscillator(),q=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),t+l);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(q).connect(AC.destination);o.start(t);o.stop(t+l)}
const clang=()=>{beep(880,.9,'sine',.16);beep(1318,.6,'sine',.09);beep(2217,.3,'sine',.05)};

/* ---------- drawing: baked sprites with outline and light ---------- */
const cv=$('c'),main=cv.getContext('2d');g=main;let VW=1280,VH=800,Z=1,DPR=1,cam={x:HOLE,y:-60};
const MC=[['#8b4fc0','#5a2a8c','#c79af0'],['#c8476a','#7d2146','#ff9fb0'],['#3f9c9a','#1f5f70','#a8f0dc'],['#4f8fe0','#26468f','#c9f0ff'],['#e2673c','#8a2a1c','#ffd08a']];
const SP={};
function bake(key,s,fn,o={}){if(SP[key])return SP[key];const RR=o.R||90,k=2.4*s,w=Math.ceil(RR*2*k),h=Math.ceil(RR*2.5*k),c=mk(w,h),x=c.getContext('2d'),old=g;x.setTransform(k,0,0,k,w/2,RR*2.1*k);g=x;fn();
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';const q=x.createLinearGradient(w*.6,h*.4,w*.4,h*.85);q.addColorStop(0,'rgba(255,240,190,.3)');q.addColorStop(.45,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(20,10,60,.36)');x.fillStyle=q;x.fillRect(0,0,w,h);
 const u=mk(w,h),y=u.getContext('2d'),r=1.5*2.2;for(let i=0;i<14;i++)y.drawImage(c,Math.cos(i/14*6.283)*r,Math.sin(i/14*6.283)*r);y.globalCompositeOperation='source-in';y.fillStyle='#1d1020';y.fillRect(0,0,w,h);y.globalCompositeOperation='source-over';y.drawImage(c,0,0);
 if(o.white){const z=mk(w,h),t=z.getContext('2d');t.drawImage(u,0,0);t.globalCompositeOperation='source-atop';t.fillStyle='#fffd';t.fillRect(0,0,w,h);SP[key+'!']={c:z,w:w/2.4,h:h/2.4,ay:RR*2.1*s}}
 g=old;return SP[key]={c:u,w:w/2.4,h:h/2.4,ay:RR*2.1*s}}
function spr(p,x,y,f=1,rot=0,sx=1,sy=1){g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(f*sx,sy);g.drawImage(p.c,-p.w/2,-p.ay,p.w,p.h);g.restore()}
const heroSpr=(b,l)=>bake(heroKey(b,l),.76,()=>{miner({bag:b?.35+b*.2:0,leg:l,hat:paint()?.[0]})();if(using('armor'))armorArt(using('armor'))},{white:1,R:95});
const drillSpr=n=>{const l=ups().drill;return bake('d'+n+l+save.wear.paint,.7,()=>drill(n,BIT[l],false,paint()),{R:62})};
const grubSpr=(c,big)=>bake('g'+c+big,big?1.12:.72,grub(MC[c]),{white:1,R:70});
const nug=(c,h,v)=>()=>{const L=[[[-8,5,12],[9,7,10],[2,-9,11]],[[-10,-4,11],[6,-6,13],[0,10,10]],[[-9,8,10],[8,2,14],[-7,-9,9]]][v];for(const[X,Y,q]of L){const p=new Path2D();for(let i=0;i<6;i++)p.lineTo(X+Math.cos(i*1.047+X)*q,Y+Math.sin(i*1.047+X)*q*.9);p.closePath();g.fillStyle=c;g.fill(p);g.strokeStyle='#1d102066';g.lineWidth=1.5;g.stroke(p);el(X-q*.25,Y-q*.35,q*.42,q*.26,h)}};
const oreSpr=(k,v=0)=>bake('o'+k+v,.8,nug(...ORE[k].c,v),{R:32});

/* ground is drawn once per chunk and redrawn only where it changes */
const BANDS=[[0,34,['#8a5636','#6d3f30','#7d4b32','#9a6540']],[34,70,['#5d3a4a','#4b3050','#6a4356','#80546a']],[70,96,['#3a3264','#2a2654','#46407a','#5a5494']],[96,146,['#1f5570','#17415c','#2b6c88','#4b9ab4']],[146,211,['#4a2a70','#371f58','#643a92','#9160c0']],[211,336,['#4a2a2c','#351d22','#613634','#8f5040']],[336,999,['#4a4a86','#36356a','#5d60a4','#8e94d8']]];
const band=y=>BANDS.find(b=>y<b[1])[2];let PAT,BACK,BACK2,BACK3;
function pattern(base,c,d,n,a){const S=576,p=mk(S,S),x=p.getContext('2d'),old=g;g=x;x.fillStyle=base;x.fillRect(0,0,S,S);x.globalAlpha=a;
 for(let i=0;i<n;i++){const X=rr(0,S),Y=rr(0,S),r=rr(9,34),s0=sd;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(X+ox<-50||X+ox>S+50||Y+oy<-50||Y+oy>S+50)continue;sd=s0;chunk(X+ox,Y+oy,r,c,d)}}
 for(let i=0;i<n*4;i++)el(rr(4,S-4),rr(4,S-4),rr(1,3.4),rr(1,2.6),i%2?d:'#0005');x.globalAlpha=1;g=old;return p}
const hs=(x,y,k)=>{const n=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return n-Math.floor(n)-.5};
function chunkAt(cx,cy){const key=cx+','+cy;let c=chunks[key];if(c&&!c.dirty)return c;const S=CH*C,K=1.5;if(!c){c=chunks[key]={cv:mk(S*K,S*K)}}c.dirty=false;const x=c.cv.getContext('2d'),old=g;g=x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,S*K,S*K);x.setTransform(K,0,0,K,-cx*S*K,-cy*S*K);const X0=cx*S,Y0=cy*S;
 for(const[i,b]of BANDS.entries()){const y0=b[0]*C;if(y0>Y0+S+40)continue;const p=new Path2D();p.moveTo(X0-20,Y0+S+20);for(let a=X0-32;a<=X0+S+32;a+=16)p.lineTo(a,i?y0+Math.sin(a*.013+i*2)*16+hs(a,i,1)*8:-5);p.lineTo(X0+S+32,Y0+S+20);p.closePath();if(i){x.strokeStyle='#00000045';x.lineWidth=7;x.stroke(p)}x.fillStyle=PAT[i];x.fill(p)}
 const x0=cx*CH-2,y0=cy*CH-2,x1=x0+CH+4,y1=y0+CH+4;
 for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(b>=0&&b<GH&&a>=0&&a<GW){const t=T[id(a,b)];if(t===2){sd=a*97+b*31+5;chunk(a*C+16,b*C+16,24,...(b>=L5?['#3a3f6a','#8088b8']:b>=L3?['#2a2428','#5c5258']:['#4c4754','#8b8794']))}else if(t===SING){sd=a*41+b*13+9;chunk(a*C+16,b*C+16,24,'#7a2f86','#a748b0');const p=bake('sing',.62,gem(G.pink),{R:46});x.save();x.translate(a*C+16,b*C+17);x.rotate(hs(a,b,3)*2.2);x.drawImage(p.c,-p.w/2,-p.ay+13,p.w,p.h);x.restore()}else if(t===GATE||t===SEAL){const q=t===SEAL;sd=a*61+b*23+3;chunk(a*C+16,b*C+16,25,q?'#a83a8c':'#2a8fb0',(a+b)%2?(q?'#f08ad0':'#7fe0f0'):q?'#ffc4ec':'#b8f4ff')}else if(t===HATCH){sd=a*61+b*23+3;chunk(a*C+16,b*C+16,25,'#17121c',(a+b)%3?'#3d3448':'#ff7a2a')}else if(t===PLUG){sd=a*61+b*23+3;chunk(a*C+16,b*C+16,25,'#a8391c',(a+b)%2?'#ff9a3c':'#ffd070')}else if(t===BED){sd=a*53+b*17+3;chunk(a*C+16,b*C+16,25,...(b>=L5?['#1c1c44','#343a74']:b>=L3-5?['#24141a','#432630']:['#1c1838','#2f2b5a']))}}
 const nx=(a,b)=>[a*C+hs(a,b,1)*9,b*C+hs(a,b,2)*(solid(a,b)&&solid(a-1,b)?3:9)],hm=(a,b)=>[a*C+16+hs(a,b,3)*8,b*C+hs(a,b,4)*(solid(a,b)?3:9)],vm=(a,b)=>[a*C+hs(a,b,5)*9,b*C+16+hs(a,b,6)*8];
 const P=new Path2D();let any=false;for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(b>=0&&!solid(a,b)){any=true;const q=[nx(a,b),hm(a,b),nx(a+1,b),vm(a+1,b),nx(a+1,b+1),hm(a,b+1),nx(a,b+1),vm(a,b)];if(b===0)for(const v of[q[0],q[1],q[2]])v[1]=-60;P.moveTo(...q[0]);for(const v of q)P.lineTo(...v);P.closePath()}
 const ores=f=>{for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(b>=0&&b<GH&&a>=0&&a<GW&&OR[id(a,b)]&&T[id(a,b)])f(a,b)};
 x.lineJoin='round';if(any){x.strokeStyle='rgba(0,0,0,.26)';x.lineWidth=40;x.stroke(P)}
 ores((a,b)=>{const p=oreSpr(OR[id(a,b)],Math.floor((hs(a,b,7)+.5)*2.99)),r=hs(a,b,8)*1.2;x.save();x.translate(a*C+16+hs(a,b,9)*9,b*C+16+hs(a,b,10)*9);x.rotate(r);x.drawImage(p.c,-p.w/2,-p.ay,p.w,p.h);x.restore()});
 if(any){x.save();x.translate(0,2.5);x.strokeStyle=cy*CH<34?'#c98a52':cy*CH<66?'#a86f72':cy*CH<L1?'#7f8fdc':cy*CH<144?'#6fd6e8':cy*CH<L3?'#e58ae0':cy*CH<L5?'#f0915a':'#8ff0dc';x.lineWidth=13;x.stroke(P);x.restore();x.strokeStyle='#1d1020';x.lineWidth=5;x.stroke(P);
  const bk=cy*CH<L1?BACK:cy*CH<L3?BACK2:BACK3;x.fillStyle=bk;if(cy*CH>=L5)x.globalCompositeOperation='destination-out';x.fill(P);x.strokeStyle=bk;x.lineWidth=1.6;x.stroke(P);x.globalCompositeOperation='source-over';x.save();x.clip(P);
  for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(!solid(a,b)&&b>=0&&b<L5){const X=a*C,Y=b*C,sh=(X,Y,w,h,a0,a1,a2,a3,al)=>{x.fillStyle=lg(a0,a1,a2,a3,`rgba(8,4,20,${al})`,'rgba(8,4,20,0)');x.fillRect(X,Y,w,h)};if(solid(a,b-1))sh(X,Y-8,C,46,0,Y-2,0,Y+36,.8);if(solid(a-1,b))sh(X-8,Y,30,C,X-2,0,X+20,0,.6);if(solid(a+1,b))sh(X+C-22,Y,30,C,X+C+2,0,X+C-20,0,.6)}
  if(cy*CH>=L5)for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(b>=L5&&!solid(a,b))drawFronds(a,b);
  if(cy*CH>=L3&&cy*CH<L5)for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(b>L3&&!solid(a,b)&&!LV[id(a,b)]&&solid(a,b-1)&&hs(a,b,12)>0){const h=14+(hs(a,b,14)+.5)*24,X=a*C+16+hs(a,b,13)*12;pa(`M${X-9} ${b*C-3}L${X+hs(a,b,15)*6} ${b*C+h}L${X+9} ${b*C-3}Z`,lg(0,b*C,0,b*C+h,'#6a3a34','#ff8a3c'))}
  if(cy*CH>=L1&&cy*CH<L3)for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(b>L1+2&&!solid(a,b)&&solid(a,b-1)&&hs(a,b,12)>.12){const c=['blue','pink','green'][Math.floor((hs(a,b,13)+.5)*2.99)],p=bake('hang'+c,.62,gem(G[c]),{R:46}),k=.7+hs(a,b,14)*.6;x.save();x.globalAlpha=.8;x.translate(a*C+16,b*C-3);x.scale(k,-k);x.drawImage(p.c,-p.w/2,-p.ay,p.w,p.h);x.restore()}
  x.restore()}
 g=old;return c}

// lava is drawn fresh every frame: a filled shape with a rippling top
function drawLava(a0,a1,b0,b1,lights){const P=new Path2D(),top=new Path2D();let any=false,n=0;for(let b=b0;b<b1;b++)for(let a=a0;a<a1;a++){const i=id(a,b),v=LV[i];if(!v)continue;any=true;const X=a*C,Y=b*C,up=LV[i-GW]>0,fall=!T[i+GW]&&LV[i+GW]<8,l=T[i-1]?5:0,q=T[i+1]?5:0;
  if(fall&&v<8){P.rect(X+6,Y-1,C-12,C+2)}else if(up)P.rect(X-l,Y-1,C+l+q+.5,C+(T[i+GW]?5:1));
  else{const near=j=>T[j]||LV[j-GW]?v:LV[j]?(v+LV[j])/2:v*.35,h=v/8*(C-3),hl=near(i-1)/8*(C-3),hr=near(i+1)/8*(C-3),w=x=>Y+C-(x<=X?hl:x>=X+C?hr:h)+(calm?0:Math.sin(x*.07+time*2.4)*2+Math.sin(x*.031-time*1.7)*1.6),x1=X+C+q+.5;P.moveTo(X-l,Y+C+(T[i+GW]?5:1));P.lineTo(X-l,w(X-l));P.lineTo(X+C/2,w(X+C/2));P.lineTo(x1,w(x1));P.lineTo(x1,Y+C+(T[i+GW]?5:1));P.closePath();if(!T[i-GW]||v<7){top.moveTo(X-l,w(X-l));top.lineTo(X+C/2,w(X+C/2));top.lineTo(x1,w(x1))}
   if(!calm&&R()<.004)fx.push({x:X+R()*C,y:Y+C-h,vx:(R()-.5)*30,vy:-60-R()*90,l:.6,r:2+R()*3,c:'#ffb53c',g:200})}
  if((a+b*2)%3===0&&n++<46)lights.push([X+C/2,Y+C/2,92,.9,'255,120,40',.3])}
 if(!any)return;g.save();g.globalAlpha=.93;g.fillStyle='#e8481a';g.fill(P);g.clip(P);g.globalAlpha=.55;for(let b=b0;b<b1;b++)for(let a=a0;a<a1;a++)if(LV[id(a,b)]&&(a*7+b*5)%4===0){const t=time*.7+a*1.7+b;el(a*C+16+Math.sin(t)*9,b*C+18+Math.cos(t*1.3)*6,15,7,'#ff8a2a');el(a*C+13+Math.sin(t)*9,b*C+16+Math.cos(t*1.3)*6,7,3,'#ffd35c')}g.restore();
 g.lineCap='round';g.strokeStyle='#ffe27a';g.lineWidth=4;g.stroke(top)}
let LM=mk(8,8),skyC;
function sky(){skyC=mk(1600,700);const old=g;g=skyC.getContext('2d');sd=11;g.fillStyle=lg(0,0,0,640,'#4b3f7d','#b8628a','#ff9d6c','#ffd98e');g.fillRect(0,0,1600,700);g.globalCompositeOperation='screen';g.fillStyle=rg(1080,500,380,'#ffcf7a','#ffcf7a00');g.fillRect(700,120,760,580);g.globalCompositeOperation='source-over';el(1080,505,58,58,'#fff0b8');
 for(let i=0;i<9;i++){const x=rr(0,1600),y=rr(80,320);for(let j=0;j<4;j++)el(x+j*38,y+rr(-5,5),rr(38,66),rr(7,13),'#ffd9b040')}
 pa('M0 560L160 390L270 470L450 320L620 500L800 410L960 540L1130 440L1330 530L1470 400L1600 490V700H0Z','#8d4f7e');pa('M0 620L220 510L410 580L650 520L880 600L1130 530L1380 600L1600 540V700H0Z','#6b3a68');g=old}
const frame=()=>{ln('M-112 0L-34 -262M112 0L34 -262','#8a5a34',15);ln('M-96 -56H96M-78 -118H78M-58 -182H58','#a87245',10);ln('M-96 -56L78 -118M96 -56L-78 -118M-78 -118L58 -182M78 -118L-58 -182','#6f4528',7);bx(-56,-276,112,18,4,'#b58150');pa('M-66 -300L0 -346L66 -300Z','#c43f30');bx(-50,-302,10,30,2,'#8a5a34');bx(40,-302,10,30,2,'#8a5a34');el(0,-262,33,33,'#4a3340');el(0,-262,26,26,'#ffc23f');el(0,-262,18,18,'#4a3340');for(let i=0;i<6;i++)at(0,-262,1,i*1.047,()=>bx(-2.5,-24,5,48,1,'#ffc23f'));el(0,-262,6,6,'#ffc23f')};
const plant=()=>{ln('M0 0Q-4 -12 -9 -20M0 0Q4 -14 8 -26M0 0V-16','#3f8f86',4);for(const[x,y,r]of[[-11,-26,9],[9,-33,11],[0,-18,6]]){el(x,y,r,r,'#7fe0f4');el(x-r*.3,y-r*.35,r*.35,r*.25,'#fff')}};
const stick=()=>{for(const x of[-7,0,7])bx(x-3.5,-22,7,22,2,'#d6342a');bx(-12,-14,24,5,2,'#4a2618');ln('M0 -22Q2 -30 8 -31','#efe3c8',2)};

/* surface things */
const boardArt=()=>{bx(-31,-60,7,60,2,'#7a4c2c');bx(24,-60,7,60,2,'#7a4c2c');bx(-40,-88,80,54,5,lg(0,-88,0,-34,'#b97f4a','#8a5730'));bx(-35,-83,70,44,3,'#6b4124');for(const[x,y,c,a]of[[-29,-80,'#fff1cf',-.06],[-7,-78,'#ffe08a',.05],[14,-81,'#ffd0dc',-.03]])at(x,y,1,a,()=>{bx(0,0,17,24,1,c);ln('M3 8H14M3 13H14M3 18H10','#5a3a2a',1.6);el(8.5,1.5,2.4,2.4,'#d6342a')});pa('M-46 -86L0 -104L46 -86L46 -80L-46 -80Z','#c43f30')};
const burrowArt=()=>{pa('M-52 0Q-48 -40 -6 -44Q42 -44 54 0Z',lg(0,-44,0,0,'#9a6540','#5e3a2a'));pa('M-19 0Q-19 -27 1 -28Q21 -27 21 0Z','#1d0f14');pa('M-40 -30Q-20 -48 4 -46Q34 -46 46 -26Q22 -38 0 -37Q-22 -37 -40 -30Z','#8fb552');bx(30,-40,4,40,1,'#7a4c2c');bx(20,-52,30,17,3,'#d9a05c');el(35,-43,5,4.5,'#5a3a2a');el(40,-42,2.4,2.2,'#ff8fa8')};
const strikeArt=()=>{bx(-30,-10,60,10,3,'#8a3a2a');bx(-9,-190,18,182,4,lg(-9,0,9,0,'#ffe9c4','#c99a5c'));bx(-3,-184,6,170,2,'#5a3a2a');for(let i=0;i<7;i++)bx(4,-30-i*24,8,3,1,['#4faa4e','#4faa4e','#ffc531','#ffc531','#ff8a2a','#ff8a2a','#d6342a'][i]);el(0,-204,19,17,'#ffc531');el(-5,-209,7,5,'#fff0b0');bx(-21,-194,42,6,3,'#c97a14');bx(20,-16,26,8,3,'#5d6771')};
const dialArt=()=>{bx(-5,-46,10,46,2,'#5d6771');bx(-24,-3,48,5,2,'#4a424c');el(0,-60,25,25,'#4a424c');el(0,-60,20,20,'#fff1cf')};
const wellArt=()=>{bx(-34,-86,6,62,2,'#7a4c2c');bx(28,-86,6,62,2,'#7a4c2c');pa('M-48 -80L0 -112L48 -80Z','#3f8f86');bx(-30,-72,60,5,2,'#8a5a34');ln('M0 -70V-44','#e8d8b0',2);bx(-7,-46,14,12,3,'#8a5a34');bx(-38,-30,76,30,6,lg(-38,0,38,0,'#a9a4b4','#6c6678'));for(const[x,y]of[[-32,-24],[-10,-24],[12,-24],[-22,-11],[0,-11],[20,-11]])bx(x,y,17,9,3,'#8a8496');bx(-42,-36,84,9,4,'#c4bfce')};
const ranksArt=()=>{bx(-4,-60,8,60,2,'#7a4c2c');bx(-36,-96,72,62,6,lg(0,-96,0,-34,'#4a6fb8','#2c4683'));for(const[i,c,w]of[[0,'#ffc531',44],[1,'#dfe6ee',34],[2,'#d98a4a',25]]){el(-25,-82+i*17,6,6,c);bx(-14,-86+i*17,w,8,3,'#cfe0ff')}pa('M0 -122L6 -109L20 -108L9 -99L13 -86L0 -94L-13 -86L-9 -99L-20 -108L-6 -109Z','#ffc531')};
// the four main places keep their names up, so you can see where to go
function drawSigns(){g.textAlign='center';g.textBaseline='middle';for(const[k,x,y,t]of[['home',HOLE-330,-140,'HOME'],['board',782,-122,'JOBS'],['shop',HOLE+300,-126,'SHOP'],...(online?[['ranks',1385,-134,'SCORES']]:[])]){if(near?.k===k&&!mode)continue;g.font='900 15px Nunito';const w=g.measureText(t).width+22;bx(x-w/2-2,y-14,w+4,28,8,'#1d1020');bx(x-w/2,y-12,w,24,6,lg(0,y-12,0,y+12,'#d9a05a','#a86a35'));g.fillStyle='#fff8e4';g.fillText(t,x,y+1)}g.textBaseline='alphabetic'}
const calmTouch=matchMedia('(hover:none)');
function drawSpots(){drawCamp();drawStatue();const L=[['board',782,boardArt,100],['burrow',MOLE_X,burrowArt,64],['striker',STRIKE_X,strikeArt,112],['prize',PRIZE_X,prizeArt,112],['dial',1122,dialArt,70],...(online?[['ranks',1385,ranksArt,100]]:[]),['well',1510,wellArt,100]];for(const[k,x,f,q]of L)spr(bake('s_'+k,1,f,{R:q}),x,1);
 drawSigns();
 {const nd=save.hollow?5:save.pit?4:3,da=i=>nd>4?-1.5+i*.75:nd>3?-1.2+i*.8:(-.75+i*.75)*1.2,a=da(save.dial);g.save();g.translate(1122,-59);for(let i=0;i<nd;i++){const b=da(i);el(Math.sin(b)*14,-Math.cos(b)*14,3.6,3.6,i>stops()?'#c9bca6':['#4faa4e','#b05fe0','#ff7a2a','#d6342a','#4a6fd8'][i])}g.rotate(a);pa('M-3 4L0 -10L3 4Z','#d6342a');g.restore();el(1122,-57,3.5,3.5,'#33210f')}
 {let h=0;if(strike)h=strike.st==='up'?Math.sin(Math.min(1,strike.t/.45)*1.57)*strike.p:strike.st==='done'?strike.p*Math.max(0,1-strike.t*1.4):0;g.save();g.translate(STRIKE_X-215,0);bx(207,-24-h*166,16,10,3,'#d6342a');if(strike&&strike.st==='aim'){const p=.5-.5*Math.cos(strike.t*5.4);bx(250,-150,20,124,6,'#1d1020');bx(253,-147,14,118,4,lg(0,-147,0,-29,'#ff5a4a','#ffc531','#4faa4e'));bx(253,-147,14,8,3,'#ffffff');bx(245,-31-p*116,30,6,3,'#fff4de')}g.restore()}
 if(save.boon)for(let i=0;i<3;i++){const q=(time*.5+i/3)%1;g.globalAlpha=1-q;el(1510+Math.sin(time*2+i*2)*16,-40-q*46,3,3,i%2?'#ffe27a':'#8fe6ff');g.globalAlpha=1}}
// two leaves that swing down when you dive
function drawDoor(){const leaf=d=>{g.save();g.translate(HOLE+d*66,1);g.scale(-d,1);g.rotate(door*1.45);bx(0,-6,66,12,2,'#1d1020');bx(1,-5,64,10,2,lg(0,-5,0,5,'#c98f54','#8a5730'));for(const x of[16,32,48])ln(`M${x} -5V5`,'#5e3a22',2);bx(3,-7,8,14,2,'#77828d');if(door<.1)el(56,-1,3.5,3.5,'#ffc531');g.restore()};leaf(-1);leaf(1);bx(HOLE-74,-7,10,15,2,'#5e3a22');bx(HOLE+64,-7,10,15,2,'#5e3a22')}
// a label over the thing you can use, with its key
function prompt(p){const t=p.n(),key=p.k==='door'?'\u2193':'E',touch=calmTouch.matches,Y=(({strike:-250,home:-150,board:-124,door:-96,dial:-108,shop:-132,well:-134,case:-240,statue:-186,camp:-124,prizes:-158,ranks:-142,ladder:-120,codes:-196,mole:-78})[p.k]??-92)+Math.sin(time*4)*2;g.font='900 17px Nunito';g.textAlign='left';g.textBaseline='middle';const w=g.measureText(t).width+(touch?26:58),X=cl(p.x,cam.x-VW/2+w/2+8,cam.x+VW/2-w/2-8)-w/2;bx(X-2,Y-19,w+4,38,14,'#1d1020');bx(X,Y-17,w,34,12,'#fffaf0');if(!touch){bx(X+8,Y-11,24,23,6,'#33210f');g.fillStyle='#ffd76a';g.textAlign='center';g.fillText(key,X+20,Y+1)}g.textAlign='left';g.fillStyle='#33210f';g.fillText(t,X+(touch?13:40),Y+1);g.textBaseline='alphabetic'}
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);const w=innerWidth,h=innerHeight;cv.width=w*DPR;cv.height=h*DPR;Z=Math.max(h/640,w/1150);if(w<h)Z=w/440;VW=w/Z;VH=h/Z}
function draw(){if(room)return drawRoom();
 if(R()<.02){const cy=cam.y/C/CH,cx=cam.x/C/CH;for(const k in chunks){const[a,b]=k.split(',');if(Math.abs(b-cy)>5||Math.abs(a-cx)>6)delete chunks[k]}}
 const tx_=cl(H.x,hub?VW/2-250:VW/2+C,Math.max(VW/2+C,GW*C-VW/2+Math.min(190,VW*.2))),ty=Math.min(H.y-30+(hub||over&&!H.dead&&H.y<=0?-VH*.16+30:0),GH*C-VH/2+130);if(!hub)door=cl(door+.12,0,1);cam.x+=(tx_-cam.x)*.14;cam.y+=(ty-cam.y)*(lift&&lift.st==='up'?.35:.14);
 const sk=calm?0:shake*14,ox=cam.x-VW/2+(R()-.5)*sk,oy=cam.y-VH/2+(R()-.5)*sk,k=Z*DPR;g=main;g.setTransform(k,0,0,k,-ox*k,-oy*k);
 if(oy<0){const s=Math.max(VW/1600,.85),w=1600*s,h=700*s;g.fillStyle='#4b3f7d';g.fillRect(ox,oy,VW,VH);g.drawImage(skyC,ox-(w-VW)*cl(cam.x/(GW*C),0,1),8-h-(cam.y+60)*.0,w,h)}else{g.fillStyle='#120a18';g.fillRect(ox,oy,VW,VH)}
 if(oy<10){spr(bake('hut',1,hut({c:'#c98a4e',c2:'#8a5230',r:'#3f8f86'}),{R:115}),HOLE-330,0);spr(bake('stall',.95,stall('#7a5ab0',()=>{at(-30,-34,.62,0,gem(G.blue));at(0,-38,.6,0,ore('#eda92a','#fff0a0'));at(30,-34,.62,0,gem(G.pink))}),{R:120}),HOLE+300,0);drawSpots()}
 if(oy+VH>L5*C)backdrop(ox,oy);
 const S=CH*C,EDGE=Math.ceil(GW/CH+2)*S;for(let y=Math.max(0,Math.floor(oy/S));y<=Math.floor((oy+VH)/S)&&y*CH<GH;y++)for(let x=Math.max(-3,Math.floor(ox/S));x<=Math.floor((ox+VW)/S)&&x*CH<GW+2*CH;x++)g.drawImage(chunkAt(x,y).cv,x*S,y*S,S+.4,S+.4);
 if(oy+VH>GH*C){g.fillStyle='#15122c';g.fillRect(ox,GH*C,VW,VH)}
 for(const x of[ox<-3*S?ox:null,ox+VW>EDGE?EDGE:null])if(x!==null){g.fillStyle='#15122c';g.fillRect(x,-2,x<0?-3*S-x:VW,GH*C)}
 if(oy<30){g.lineCap='butt';const run=[];for(let c=Math.floor(ox/C);c*C<Math.min(ox+VW,EDGE);c++)if(solid(c,0)){const p=run[run.length-1];if(p&&p[1]===c*C)p[1]+=C;else run.push([c*C,(c+1)*C])}
  for(const[a,b]of run){g.fillStyle='#2f1622';g.fillRect(a,-2,b-a,9);g.fillStyle='#8fb552';g.fillRect(a,-5,b-a,8);g.fillStyle='#c4dc74';g.fillRect(a,-6,b-a,3);for(let x=Math.ceil(a/19)*19;x<b;x+=19){g.strokeStyle=x%2?'#7fae4a':'#a8cc5e';g.lineWidth=2.4;g.beginPath();g.moveTo(x,-3);g.lineTo(x+hs(x,1,1)*8,-13);g.stroke()}}
  spr(bake('frame',1,frame,{R:170}),HOLE,-2);drawDoor()}
 const vis=(x,y,m=90)=>x>ox-m&&x<ox+VW+m&&y>oy-m&&y<oy+VH+m,lights=[];
 const lx=H.x+H.face*8,lyy=H.y-46;
 if(lift){const L=lift;ln(`M${L.x} -20V${L.y-125}`,'#c9d3d9',3.5);if(L.st==='down'||L.st==='wait'){spr(bake('bellp',.8,bell,{R:60}),L.x-76,L.fy);g.strokeStyle='rgba(255,226,160,.75)';g.lineWidth=3;g.setLineDash([9,9]);g.strokeRect(L.x-50,L.fy-104,100,104);g.setLineDash([])}}
 for(const t of things)if(vis(t.x,t.y,t.k==='ruin'?240:90)){if(t.k==='ruin'||t.k==='chest'||t.k==='lost')drawFind(t,lights);else if(t.k==='gem'){spr(bake('gem'+t.c,1,gem(G[t.c]),{R:46}),t.x,t.y+2,1,0,t.s,t.s);lights.push([t.x,t.y-16,74,.75,GEMS[t.c].l,.3])}else if(t.k==='air'){spr(t.heal?bake('plantH',1.1,()=>{plant();for(const[x,y]of[[-11,-26],[9,-33]])pa(`M${x} ${y+5}Q${x-9} ${y-3} ${x-3} ${y-5}Q${x} ${y-5} ${x} ${y-2}Q${x} ${y-5} ${x+3} ${y-5}Q${x+9} ${y-3} ${x} ${y+5}Z`,'#e8437a')},{R:44}):bake('plant',1,plant,{R:44}),t.x,t.y+1,1,Math.sin(time*2+t.x)*.06);lights.push([t.x,t.y-22,70,.8,'130,230,255',.25])}else if(t.k==='ore'){if(t.o.big){const k=1.25+Math.sin(time*5)*.08;const e=t.o.n==='ember heart';spr(e?bake('eheart',1,gem(EMBER),{R:46}):bake('heart',1,gem(G.pink),{R:46}),t.x,t.y+2,1,0,k,k);lights.push([t.x,t.y-24,150,1,e?'255,150,50':'255,110,200',.45])}else spr(bake('on'+t.o.n,.4,ore(...t.o.c),{R:34}),t.x,t.y-9)}else{g.globalAlpha=.8;el(t.x,t.y-12+Math.sin(time*4)*3,9,9,'#7fe0f4');el(t.x-3,t.y-16,3,2.4,'#fff');g.globalAlpha=1;lights.push([t.x,t.y-12,40,.7,'130,230,255',.2])}}
 if(oy+VH>L5*C){drawVents(ox,oy);drawRays(vis,lights)}
 if(oy+VH>L4*C){drawPods(vis,lights);if(!worm.dead&&worm.awake)drawWorm(worm,lights)}
 for(const m of mons)if(m.k!=='worm'&&vis(m.x,m.y)){const w=m.hurt>0?'!':'';if(m.k==='boss'){const z=m.st==='sleep',o=m.open>0&&m.st==='stun',key=z?'kingz':o?'kingo':'king';bake(key,1.05,kingArt(o,z),{white:1,R:118});const j=m.st==='wind'||m.st==='roar'||m.st==='call'?(R()-.5)*7:0,b=m.st==='crouch'?.16:m.st==='air'?-.1:Math.sin(m.t*(m.st==='charge'?26:z?1.6:4))*.03;spr(SP[key+w],m.x+j,m.y+2,m.face,m.st==='charge'?m.face*.09:o?Math.sin(m.t*16)*.035:0,1+b,1-b);lights.push([m.x,m.y-60,190,.95,o?'255,110,200':'170,140,255',o?.4:.16]);if(z&&!over){g.globalAlpha=.9;for(let i=0;i<3;i++){const q=(time*.5+i/3)%1;g.font=`900 ${14+q*16}px Nunito`;g.fillStyle=`rgba(230,215,255,${1-q})`;g.fillText('z',m.x+50+q*46,m.y-110-q*62)}g.globalAlpha=1}continue}
  if(m.hollow)drawVoid(m,w,lights);else if(m.k==='bat'){bake('bat',.68,bat('#5a4c9c'),{white:1,R:66});spr(SP['bat'+w],m.x,m.y+17,m.face,0,1,m.awake?.8+Math.sin(m.t*17)*.28:.7)}else if(m.k==='spit'){bake('spit',.72,prism,{white:1,R:70});const j=m.wind>0?(R()-.5)*4:0;spr(SP['spit'+w],m.x+j,m.y+14,m.face,Math.sin(m.t*2)*.08,m.wind>0?1.12:1,m.wind>0?1.12:1);lights.push([m.x,m.y-12,m.wind>0?95:70,.7,'235,150,255',m.wind>0?.4:.2])}
  else if(m.k==='shard'){bake('shard',.86,shardback,{white:1,R:70});const j=m.wind>0?(R()-.5)*6:0,b=Math.sin(m.t*(m.dash>0?30:9))*.05;spr(SP['shard'+w],m.x+j,m.y+1,m.face,m.dash>0?m.face*.1:m.stun>0?Math.sin(m.t*20)*.08:0,1+b,1-b)}
  else if(m.k==='mimic'&&!m.awake){spr(bake('gempink',1,gem(G.pink),{R:46}),m.x,m.y+2,1,Math.sin(m.t*2.2)>.93?Math.sin(m.t*50)*.07:0,.95,.95);lights.push([m.x,m.y-16,74,.75,GEMS.pink.l,.3]);continue}
  else if(m.k==='mimic'){bake('mimic',.86,mimic,{white:1,R:60});const b=Math.sin(m.t*16)*.08;spr(SP['mimic'+w],m.x,m.y+1,m.face,0,1+b,1-b)}
  else if(m.k==='cinder'){const f=m.fuse>0,hot=f&&Math.floor(m.t*16)%2;bake('cinder',.8,cinderArt(false),{white:1,R:60});bake('cinderH',.8,cinderArt(true),{white:1,R:60});const k=f?1.12+Math.sin(m.t*40)*.06:1,b=Math.sin(m.t*20)*.06;spr(SP[(hot?'cinderH':'cinder')+w],m.x,m.y+1,m.face,0,k+b,k-b);lights.push([m.x,m.y-16,f?120:64,.8,'255,150,60',f?.5:.25])}
  else if(m.k==='fin'){bake('fin',.95,finArt,{white:1,R:60});const a=m.leap||m.vy>120?Math.atan2(m.vy,Math.abs(m.vx)+60):Math.sin(m.t*4)*.08;spr(SP['fin'+w],m.x,m.y-2,m.leap&&m.vx?Math.sign(m.vx):m.face,(m.leap&&m.vx?Math.sign(m.vx):m.face)*a);lights.push([m.x,m.y-12,80,.8,'255,140,60',.25])}
  else if(m.k==='smelt'){bake('smelt',.92,smeltArt,{white:1,R:80});const j=m.wind>0?(R()-.5)*4:0,b=Math.sin(m.t*6)*.025;spr(SP['smelt'+w],m.x+j,m.y+1,m.face,0,1+b,1-b);lights.push([m.x+m.face*8,m.y-24,m.wind>0?130:90,.85,'255,140,50',m.wind>0?.5:.25]);if(R()<.08)fx.push({x:m.x-m.face*10,y:m.y-76,vx:(R()-.5)*20,vy:-50,l:.7,r:4+R()*4,c:'#5a4c50',g:-30})}
  else{const p=grubSpr(m.c,m.big);const b=Math.sin(m.t*(m.awake?13:4))*.05;spr(w?SP['g'+m.c+m.big+'!']:p,m.x,m.y+1,m.face,0,1+b,1-b)}
  if(m.hp<m.max){const y=m.y-(m.k==='lurk'?62:m.hollow?36:m.big?66:m.k==='shard'?68:m.k==='smelt'?92:m.k==='spit'?46:46);bx(m.x-18,y,36,6,3,'#1b1210');bx(m.x-17,y+1,34*cl(m.hp/m.max,0,1),4,2,'#e8513a')}if(m.awake)lights.push([m.x,m.y-16,62,.45,'255,120,150',.06])}
 for(const b of shots){if(b.lava){el(b.x,b.y,11,11,'#1d1020');el(b.x,b.y,9,9,'#ff6a1e');el(b.x-2,b.y-2,5,5,'#ffe27a');lights.push([b.x,b.y,80,.9,'255,140,50',.5]);continue}g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));pa('M13 0L0 6L-11 0L0 -6Z','#1d1020');pa('M10 0L0 4L-8 0L0 -4Z','#ffb0f0');g.restore();lights.push([b.x,b.y,46,.8,'255,150,235',.4])}
 for(const h of haz)if(h.k==='water'){if(h.y<PF){pa(`M${h.x-30} ${h.y}Q${h.x-26} ${h.y-60} ${h.x} ${h.y-110}Q${h.x+26} ${h.y-60} ${h.x+30} ${h.y}Q${h.x} ${h.y+26} ${h.x-30} ${h.y}Z`,'#6fd6f2');pa(`M${h.x-14} ${h.y-4}Q${h.x-12} ${h.y-50} ${h.x} ${h.y-84}Q${h.x+4} ${h.y-40} ${h.x+2} ${h.y}Z`,'#e4fbff')}lights.push([h.x,h.y-20,120,.9,'120,220,255',.4])}else if(h.lava&&!(h.w>0)){el(h.x,h.y+14,14,18,'#1d1020');el(h.x,h.y+14,12,16,'#ff6a1e');el(h.x-2,h.y+18,6,8,'#ffe27a');lights.push([h.x,h.y+14,90,.9,'255,140,50',.45])}else if(h.k==='drop'){if(!h.lava)spr(bake('drop',.8,gem(G.pink),{R:46}),h.x+(h.w>0?(R()-.5)*3:0),h.y-4,1,Math.PI);lights.push([h.x,h.y+16,60,.8,'255,140,220',.35]);if(h.w>0){g.globalAlpha=.35+.25*Math.sin(time*24);g.fillStyle='#ff5a6a';g.fillRect(h.x-16,(h.f||HALL.y1)*C-5,32,5);g.globalAlpha=1}}else{pa(`M${h.x-20} ${h.y}Q${h.x-h.d*6} ${h.y-16} ${h.x+h.d*8} ${h.y-34}Q${h.x+h.d*20} ${h.y-14} ${h.x+22} ${h.y}Z`,'#f7b4ec');lights.push([h.x,h.y-12,70,.8,'255,140,230',.35])}
 for(const b of bombs){spr(bake('tnt',1,stick,{R:34}),b.x,b.y,1,b.t*3);lights.push([b.x,b.y-14,80,.8,'255,170,80',.4])}
 if(oy+VH>L1*C)for(let b=Math.max(L1,Math.floor(oy/C));b<Math.min(GH,(oy+VH)/C);b++)for(let a=Math.max(0,Math.floor(ox/C));a<Math.min(GW,(ox+VW)/C);a++)if((T[id(a,b)]===SING&&(a+b)%2===0)||(T[id(a,b)]===SEAL&&(a+b)%3===0))lights.push([a*C+16,b*C+16,58,.6,'255,110,210',.2]);else if(T[id(a,b)]===PLUG&&(a+b)%2===0)lights.push([a*C+16,b*C+16,70,.7,'255,130,50',(b>=L4?worm:king).dead?.45:.12]);else if(T[id(a,b)]===HATCH&&(a+b)%3===0)lights.push([a*C+16,b*C+16,58,.6,'255,120,50',.25]);
 for(const u of guns)if(vis(u.x,u.y)){spr(bake('gbase',.95,()=>turretArt(1,false),{R:50}),u.x,u.y+1);if(u.fl>0){g.globalAlpha=.8;ln(`M${u.x+Math.cos(u.ang)*u.f*30} ${u.y-32+Math.sin(u.ang)*30}L${u.sx} ${u.sy}`,'#fff3b0',2.5);g.globalAlpha=1;lights.push([u.x+u.f*30,u.y-32,80,.8,'255,220,130',.35])}const L=ups().turret>1?2:1;spr(bake('ghead'+L,.95,()=>gunHead(L,0,0),{R:44}),u.x,u.y-32,u.f,u.f*u.ang);lights.push([u.x,u.y-30,85,.7,'255,207,112',.12])}
 if(!(lift&&lift.st==='up'))for(const m of moles)if(vis(m.x,m.y)&&!over){const b=m.run?Math.sin(time*22+m.i)*.06:0;spr(bake('mole',.8,moleArt,{R:44}),m.x,m.y+1,m.face,0,1+b,1-b);if(m.has)spr(bake('mh'+m.has.n,.5,nug(...m.has.c,0),{R:32}),m.x,m.y-36);lights.push([m.x,m.y-14,62,.75,'255,240,170',.14])}
 drawFriends(lights);
 drawGags(lights);drawHook();drawArms(lights);
 // hero
 const dl=()=>{if(oy+VH<(L3-1)*C)return;const a0=Math.max(1,Math.floor(ox/C)-1),a1=Math.min(GW-1,Math.ceil((ox+VW)/C)+1),b0=Math.max(L3-1,Math.floor(oy/C)-1),b1=Math.min(L5-2,Math.ceil((oy+VH)/C)+1);drawLava(a0,a1,b0,b1,lights)};
 if(!H.dead){const bl=Math.ceil(load()*5),leg=!H.ground?1:Math.abs(H.vx)>25?1+Math.floor(H.walk/17)%2:0,p=heroSpr(bl,leg),q=H.hurt>0&&!(H.bub>0)&&Math.floor(time*18)%2?SP[heroKey(bl,leg)+'!']:p;
  let ang=Math.atan2(H.ay,Math.abs(H.ax)||(H.ay?0:1)),f=H.face;if(H.foe){f=H.foe.x>=H.x?1:-1;ang=Math.atan2(mid(H.foe)-(H.y-26),Math.abs(H.foe.x-H.x)+6)}H.show=ang;H.sf=f;
  const bob=H.ground&&Math.abs(H.vx)>25?Math.abs(Math.sin(H.walk/11))*2.5:0,jt=H.drilling?(R()-.5)*2:0;spr(q,H.x+jt,H.y+1-bob,f);spr(digSpr(Math.floor(H.drill)%3),H.x+f*13+Math.cos(ang)*f*6+jt,H.y-21-bob+Math.sin(ang)*6,f,f*ang);drawHat(save.wear.hat,H.x+jt,H.y-57-bob,f);drawWeapon(H.x+jt,H.y-37-bob,f);drawBubble()}
 dl();
 if(lift&&vis(lift.x,lift.y,200)){spr(bake('cage',.8,cage(),{R:84}),lift.x,lift.y-5);lights.push([lift.x,lift.y-90,240,1,'255,207,112',.32])}
 for(const p of fx){g.globalAlpha=cl(p.l*3,0,1);g.fillStyle=p.c;drawPuff(p)}g.globalAlpha=1;
 drawMist(ox,oy);
 // darkness with holes cut by every light
 const q=4,lw=Math.ceil(VW/q)+2,lh=Math.ceil(VH/q)+2;if(LM.width!==lw||LM.height!==lh){LM.width=lw;LM.height=lh}const x=LM.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,lw,lh);x.setTransform(1/q,0,0,1/q,-ox/q,-oy/q);
 const dk=x.createLinearGradient(0,0,0,9*C);dk.addColorStop(0,'rgba(11,8,34,0)');dk.addColorStop(.1,'rgba(11,8,34,.25)');dk.addColorStop(1,`rgba(11,8,34,${mix(.88,.42,cl((cam.y/C-L5+4)/10,0,1))})`);x.fillStyle=dk;x.fillRect(ox-9,Math.max(0,oy-9),VW+18,VH+18);x.globalCompositeOperation='destination-out';
 const hole=(X,Y,r,a)=>{const z=x.createRadialGradient(X,Y,0,X,Y,r);z.addColorStop(0,`rgba(0,0,0,${a})`);z.addColorStop(.5,`rgba(0,0,0,${a*.7})`);z.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=z;x.fillRect(X-r,Y-r,r*2,r*2)};
 const warn=H.air<15&&!over?.75+.25*Math.sin(time*9):1;if(!H.dead){hole(H.x,H.y-28,215*warn,1);const f=H.sf||1,a=H.show||0,cx=Math.cos(a)*f,sy=Math.sin(a);for(const[d,r]of[[120,110],[210,130],[300,130]])hole(H.x+cx*d,H.y-40+sy*d,r,.75)}else hole(H.x,H.y-20,120,.8);
 for(const l of lights)hole(l[0],l[1],l[2]*1.5,l[3]);for(const r of rings)if(r.boom)hole(r.x,r.y,300,cl(1.1-r.t,0,1));
 g.globalCompositeOperation='multiply';g.drawImage(LM,ox,oy,lw*q,lh*q);g.globalCompositeOperation='screen';for(const l of lights){g.globalAlpha=l[5];g.fillStyle=rg(l[0],l[1],l[2],`rgb(${l[4]})`,`rgba(${l[4]},0)`);g.fillRect(l[0]-l[2],l[1]-l[2],l[2]*2,l[2]*2)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 if(!H.dead&&H.y>3*C){const f=H.sf||1,a=H.show||0;g.save();g.globalAlpha=.42;cone(H.x+f*10,H.y-48,f>0?a:Math.PI-a,250,78,lampC());g.restore()}
 for(const r of rings){g.globalAlpha=cl(1-r.t/1.1,0,1)*.7;g.strokeStyle=r.boom?'#ffb53c':r.pink?'#ff9ad8':'#fff3c4';g.lineWidth=r.boom?9:4;g.beginPath();g.arc(r.x,r.y,18+r.t*(r.boom?150:210),0,7);g.stroke()}g.globalAlpha=1;
 for(const f of floats){g.globalAlpha=cl(2-f.t*2,0,1);g.font='900 17px Nunito';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#1d1020';g.strokeText(f.s,f.x,f.y);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y)}g.globalAlpha=1;
 if(hub&&!over&&near&&!drop&&!mode)prompt(near);
 if(!over&&H.boost<.98){bx(H.x-20,H.y-76,40,6,3,'#1b1210cc');bx(H.x-19,H.y-75,38*cl(H.boost,0,1),4,2,'#ffb53c')}
 drawRadar();
 // lift timer, pinned to the edge when the spot is off screen
 if(lift&&(lift.st==='down'||lift.st==='wait')&&!over){const n=Math.ceil(lift.st==='down'?liftT()-lift.t:LIFT_WAIT-lift.t),X=cl(lift.x,ox+70,ox+VW-70),Y=cl(lift.fy-128,oy+Math.min(150,VH*.24),oy+VH-120),s=lift.st==='down'?`Lift in ${n}`:`Leaves in ${n}`;g.font='900 18px Nunito';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(s).width+26;bx(X-w/2,Y-16,w,32,14,lift.st==='down'?'#fffaf0':'#ffc531');g.fillStyle='#33210f';g.fillText(s,X,Y+1);g.textBaseline='alphabetic'}
 // red edge when choking or hurt
 const red=over?0:Math.max(H.hurt>.3?.3:0,H.air<12?.25+.2*Math.sin(time*7):0,H.hp<30?.17:0);if(red>0){const z=g.createRadialGradient(cam.x,cam.y,VH*.35,cam.x,cam.y,Math.hypot(VW,VH)*.55);z.addColorStop(0,'rgba(190,20,30,0)');z.addColorStop(1,`rgba(190,20,30,${red})`);g.fillStyle=z;g.fillRect(ox,oy,VW,VH)}
 if(fade>0){g.fillStyle=`rgba(10,6,16,${fade})`;g.fillRect(ox-9,oy-9,VW+18,VH+18);if(!drop)fade=Math.max(0,fade-.04)}
 if(joy.on){g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=.4;el(joy.ox,joy.oy,54,54,'#2b1b33');el(joy.ox+joy.x*36,joy.oy+joy.y*36,24,24,'#ffe2a0');g.globalAlpha=1}}
const set=(i,p,t,low)=>{const e=$(i);e.querySelector('i').style.width=cl(p,0,1)*100+'%';e.querySelectorAll('span')[1].textContent=t;e.className=low?'low':''};
function hud(){document.body.classList.toggle('hub',hub);if(hub){$('town').hidden=!!room||!!drop;$('t-ranks').hidden=!online;$('t-board').classList.toggle('new',!myDaily());$('t-home').classList.toggle('new',save.tickets>0);$('depth').textContent=room?'Under the well':'Surface';$('place').textContent=practice?'Practice save':room?'Nobody comes here':save.dial?'Starting at '+STARTS[save.dial][1]+' m':'Top of the mine';$('worth').textContent=num(save.bank);$('right').querySelector('small').textContent='gold in the bank';$('act').hidden=!near||!!drop;if(near)$('act').innerHTML=kb(near.k==='door'?'&darr;':'E')+(near.k==='dial'?'Change start':near.n().split(':')[0]);if(time>msgT)$('msg').classList.remove('on');$('boss').hidden=true;return}$('right').querySelector('small').textContent='gold, not safe yet';const d=Math.max(0,Math.round(H.y/C*M_PER));$('depth').textContent=d+' m';$('place').textContent=practice?'Practice save':daily?(daily.fun?'Daily dig, for fun':'Daily dig, scored'):d<2?'Surface':inHollow()?(inMist()?'The Cold Mist':'The Hollow'):inPit()?"Queen's Pit":inFire()?'The Furnace':inHall()?"King's Hall":H.y>L1*C?'Crystal Caves':'Old Roots';$('worth').textContent=num(worth());set('air',H.air/H.airMax,Math.ceil(H.air)+' s',H.air<25);set('hp',H.hp/H.hpMax,Math.max(0,Math.ceil(H.hp)),H.hp<35);set('bag',load(),H.bag.length+' of '+cap(),false);
 {const w=worm.awake&&!worm.dead,b=w?worm:king,k=b.awake&&!b.dead&&!over;if($('boss').dataset.b!==b.k){$('boss').dataset.b=b.k;$('boss').querySelector('span').textContent=w?'Queen Scoria':'King Geode'}$('boss').hidden=!k;document.body.classList.toggle('fight',!!k);if(k)$('boss').querySelector('i').style.width=cl(b.hp/b.max,0,1)*100+'%'}
 $('toy').hidden=!toyN();if(toyN()){$('ty').textContent=TOYNAME[save.toy];$('tyn').textContent=H.toys?H.toys+' left':'none left';$('toy').disabled=!H.toys}{const w=using('weapon'),c=charge();$('move').hidden=!w;if(w){$('mv').textContent=MOVES[w][0];$('mvn').textContent=H.move?'':c>=1?'Ready':Math.floor(c*100)+'%';$('move').disabled=c<1;$('move').style.setProperty('--c',Math.round(c*100)+'%')}}$('hook').hidden=!gear('hook');$('hook').disabled=H.hookCd>0&&!H.hook;$('tn').textContent=H.tnt?H.tnt+' left':'none left';$('tnt').disabled=!H.tnt;$('bell').disabled=!!lift||H.y<7*C;$('bell').innerHTML=lift&&lift.st!=='gone'?(lift.st==='down'?'Hold<br>out!':'Get<br>in!'):kb('E')+'Ring bell';
 if(H.air<25&&!airWarn){airWarn=true;if(!lift)say('Air is running low!',true)}else if(H.air>30)airWarn=false;if(time>msgT)$('msg').classList.remove('on');coach()}

/* ---------- controls and loop ---------- */
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'};
addEventListener('keydown',e=>{const c=e.code;if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.target.tagName==='INPUT'&&c!=='Escape')return;if(c==='KeyM'&&!e.repeat)return $('mute').click();
 if(mode){if(e.repeat)return;const n=/^(Digit|Numpad)([1-9])$/.exec(c);if(['pause','shop','jobs','home','ranks','codes','admin','relics','notes','looks','daily','prizes'].includes(mode)&&(c==='Escape'||c==='KeyP')){e.preventDefault();closePanel()}else if(mode==='shop'&&c==='KeyQ'){tab=TABS[(TABS.findIndex(t=>t[0]===tab)+1)%TABS.length][0];shop()}else if(c==='KeyQ'&&(mode==='jobs'||mode==='daily'))mode==='jobs'?openDaily():openJobs();else if(mode==='ranks'&&c==='KeyQ'){rankTab=(rankTab+1)%BOARDS.length;showRanks()}else if(mode==='shop'&&n){const k=onTab()[n[2]-1];if(k)buy(k[0])}else if(mode==='jobs'&&n&&n[2]<4)swapJob(n[2]-1);return}
 if(over)return;const k=KEY[c];if(k){keys[k]=1;e.preventDefault()}if(e.repeat)return;if(c==='KeyP'||c==='Escape'){e.preventDefault();return pause()}
 if(hub){const q=/^(Digit|Numpad)([1-4])$/.exec(c);if(q&&!room&&!drop&&!over&&!e.repeat)return goTown(TOWN[q[2]-1]);if(k==='d'&&near?.k==='door')return dropIn();if(c==='KeyE'||c==='Enter'||c==='Space'){e.preventDefault();useSpot()}return}
 if(c==='Space'){e.preventDefault();throwTnt()}if(c==='KeyR'&&!e.repeat){e.preventDefault();useToy()}if(c==='KeyG'&&!e.repeat){e.preventDefault();useMove()}if(c==='KeyF'&&!e.repeat){e.preventDefault();throwHook()}if(c==='KeyE'||c==='KeyB'||c==='Enter'){e.preventDefault();ring()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!hub&&!window.HOLD)pause()});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)keys[k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;joy.on=false});
cv.addEventListener('pointerdown',e=>{if(over||mode||joy.on)return;joy.on=true;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!joy.on||e.pointerId!==joy.id)return;let x=(e.clientX-joy.ox)/46,y=(e.clientY-joy.oy)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}joy.x=x;joy.y=y});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===joy.id)joy.on=false});
$('tnt').onclick=()=>{throwTnt();$('tnt').blur()};for(const t of TOWN)$('t-'+t).onclick=()=>goTown(t);$('toy').onclick=()=>{useToy();$('toy').blur()};$('move').onclick=()=>{useMove();$('move').blur()};$('hook').onclick=()=>{throwHook();$('hook').blur()};$('bell').onclick=()=>{ring();$('bell').blur()};$('mute').onclick=()=>{mute=!mute;$('mute').innerHTML=(mute?'Sound off':'Sound on')+kb('M');$('mute').blur();if(mute)noise(0)};$('pause').onclick=()=>{$('pause').blur();pause()};$('act').onclick=()=>{$('act').blur();useSpot()};
const mq=matchMedia('(prefers-reduced-motion: reduce)');let calm=mq.matches;mq.addEventListener('change',()=>calm=mq.matches);
addEventListener('resize',resize);addEventListener('pagehide',()=>store());
sd=7;PAT=BANDS.map(b=>main.createPattern(pattern(b[2][1],b[2][2],b[2][3],150,.75),'repeat'));{const p=pattern('#2c1f33','#3b2b42','#46344d',90,.55);BACK=main.createPattern(p,'repeat');BACK3=main.createPattern(pattern('#2a1418','#3c1c1e','#522622',90,.6),'repeat');BACK2=main.createPattern(pattern('#1c2348','#29336a','#36448a',90,.6),'repeat')}
sky();newWorld();resize();
H.x=HOLE-170;panel('title',`<h1>Dig Deeper</h1>${save.runs?`<p>Deepest so far: <b>${save.best} m</b>${save.boss?`. King Geode beaten: <b>${save.boss}</b>`:''}${save.worm?`. Queen Scoria beaten: <b>${save.worm}</b>`:''}</p>`:`<p>Fill your bag, then get out alive.</p><div class="how"><b>Move</b><span>Arrow keys or WASD, or drag anywhere. Push into rock to drill it.</span><b>Dive</b><span>Stand on the trapdoor and press down.</span><b>Fly</b><span>Hold up. It recharges when you land.</span><b>Bell</b><span>Tap the button or press E. The lift takes 15 seconds, and monsters hear it too.</span><b>TNT</b><span>Tap the button or press Space. You fight on your own when monsters are close.</span></div>`}<div id="gos"><button id="go" type="button">Play</button></div>`);$('go').onclick=()=>{audio();toHub()};
onlineStart();
let last=0,acc=0;function loop(t){requestAnimationFrame(loop);if(window.HOLD)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;acc+=dt;if(mode&&mode!=='end')acc=0;while(acc>=1/60){step(1/60);acc-=1/60}draw();if(!$('hud').hidden)hud();noise(!over&&H.drilling?.16:0)}requestAnimationFrame(loop);
