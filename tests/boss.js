// boss test bot. careful: dodges charges and waves, uses TNT. careless: just walks at him.
function fight(gearUp,careful,opt={}){for(const k in SHOP)save.up[k]=0;Object.assign(save.up,gearUp);save.deep=1;start(true);window.HOLD=true;if(!opt.trip){H.x=(15+Math.random()*30)*C;H.y=HALL.y1*C-1;H.air=Math.min(H.airMax,gear('air')*.6);H.low=H.snore=true}else{window.BOT=()=>({x:0,y:1});let q=0;while(!inHall()&&!over&&q<120){step(1/60);q+=1/60}opt.down=q;opt.airIn=H.air}let hurt=0,p=H.hp,t=0,thrown=0;
 let held={x:0,y:0},due=0,slip=false,lastSt='';const think=()=>{const m=king,dx=m.x-H.x,ad=Math.abs(dx),sg=Math.sign(dx)||1;if(!careful)return{x:ad>80?sg:0,y:0};
  if(m.st!==lastSt){lastSt=m.st;slip=Math.random()<.15}if(slip)return held;if(m.st==='stun'&&m.s>.45)return{x:ad>70?sg:0,y:0};
  if(haz.some(h=>h.k==='wave'&&Math.abs(h.x-H.x)<95&&h.d*(H.x-h.x)>-10))return{x:0,y:-1};
  if(m.st==='charge'&&m.face*(H.x-m.x)>-90&&ad<330)return{x:-m.face,y:-1};
  if(m.st==='wind')return{x:ad<200?-sg:0,y:0};
  if(m.st==='air'||m.st==='crouch')return{x:-sg,y:0};
  const d=haz.find(h=>h.k==='drop'&&Math.abs(h.x-H.x)<40);if(d)return{x:d.x>H.x?-1:1,y:0};
  if(H.hp<H.hpMax*.55){const p=things.filter(t=>t.heal&&t.y>H.y-8*C).sort((a,b)=>Math.abs(a.x-H.x)-Math.abs(b.x-H.x))[0];if(p){const px=p.x-H.x;return{x:Math.abs(px)>12?Math.sign(px):0,y:p.y<H.y-20?-1:0}}}return{x:ad<190?-sg:ad>330?sg:0,y:0}};
 window.BOT=()=>{if(t>=due){held=think();due=t+.1+Math.random()*.15}return held};
 while(!over&&!king.dead&&t<150){if(careful&&H.tnt&&king.st==='idle'&&Math.abs(king.x-H.x)<230&&t-thrown>4&&king.awake){H.face=Math.sign(king.x-H.x);throwTnt();thrown=t}step(1/60);t+=1/60;if(H.hp<p)hurt+=p-H.hp;p=H.hp}
 return{win:king.dead,t,hurt,hp:H.hp,air:H.air}}
function table(name,g,careful,N=30){let w=0,t=0,h=0,a=0;for(let i=0;i<N;i++){const r=fight(g,careful);if(r.win){w++;t+=r.t}h+=r.hurt;if(H.dead&&H.air<=0)a++}console.log(name+(careful?' careful':' careless')+': beat him '+w+' of '+N+', took '+(t/(w||1)).toFixed(0)+'s, damage '+(h/N).toFixed(0)+', out of air '+a)}

function trip(name,g,N=30){let a=0,b=0,c=0,air=0,gold=0,dn=0,left=0,dry=0;for(let i=0;i<N;i++){const o={trip:1},r=fight(g,true,o);if(o.airIn>0&&!(H.dead&&!king.awake)){a++;air+=o.airIn;dn+=o.down}if(!r.win){if(H.air<=0)dry++;continue}b++;left+=H.air;let q=0;
 window.BOT=()=>{if(lift)return{x:Math.abs(lift.x-H.x)>15?Math.sign(lift.x-H.x):0,y:0};const t=things.filter(t=>t.k!=='gem'&&inHall()&&Math.abs(t.y-H.y)<70).sort((a,b)=>(b.o?.big||0)-(a.o?.big||0)||Math.abs(a.x-H.x)-Math.abs(b.x-H.x))[0];return t?{x:Math.sign(t.x-H.x),y:0}:{x:0,y:0}};
 while(!over&&q<70){if(!lift&&(q>7))ring();step(1/60);q+=1/60}if(!H.dead&&over){c++;gold+=worth()}else if(H.air<=0)dry++}
 console.log(name+' trip: reached him '+a+', beat him '+b+', got home '+c+' of '+N+' | dig down '+(dn/a).toFixed(0)+'s, air on arrival '+(air/a).toFixed(0)+', air after fight '+(left/(b||1)).toFixed(0)+', ran dry '+dry+', gold '+(gold/(c||1)).toFixed(0))}