// a Furnace test player: goes for ore away from lava, backs off lit cinders, flies out of lava
function dive(g){for(const k in SHOP)save.up[k]=0;Object.assign(save.up,g);save.deep=save.fire=save.boss=1;start(2);window.HOLD=true;let burns=0,wb=0,out=0,held={x:0,y:0},due=0,stuck=0,lx=0,ly=0,tgt=null,skip={};
 const hot=(x,y,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const X=x+a,Y=y+b;if(X>0&&X<GW&&Y>0&&Y<GH&&LV[id(X,Y)])return true}return false};
 const think=()=>{if(H.wet||out>0){out=H.wet?.5:out;const l=lavaAt(H.x-50,H.y-6),q=lavaAt(H.x+50,H.y-6);return{x:l&&!q?1:q&&!l?-1:0,y:-1}}
  const c=mons.find(m=>m.k==='cinder'&&m.fuse>0&&Math.hypot(m.x-H.x,m.y-H.y)<95);if(c)return{x:Math.sign(H.x-c.x)||1,y:0};
  if(lift)return{x:Math.abs(lift.x-H.x)>18?Math.sign(lift.x-H.x):0,y:0};
  const cx=H.x/C,cy=(H.y-26)/C,CX=Math.floor(cx),CY=Math.floor(cy);let b=null,bs=-1e9;for(let y=Math.max(L3,CY-3);y<Math.min(GH-3,CY+12);y++)for(let x=Math.max(2,CX-11);x<Math.min(GW-2,CX+11);x++){const i=id(x,y),o=OR[i];if(o&&T[i]&&!skip[i]&&!hot(x,y,1)){const s=ORE[o].v*.4-Math.hypot(x+.5-cx,y+.5-cy)*3;if(s>bs)bs=s,b=[x+.5,y+.5,i]}}
  if(!b){const d=!hot(CX,CY+3,1);return d?{x:0,y:1}:{x:H.x<GW*C/2?1:-1,y:0}}tgt=b[2];const dx=b[0]-cx,dy=b[1]-cy;
  if(dy>1&&Math.abs(dx)<1.2)return hot(CX,CY+3,0)?{x:Math.random()<.5?1:-1,y:0}:{x:0,y:1};if(Math.abs(dx)>.6){const s=Math.sign(dx);if(H.ground&&lavaAt(H.x+s*44,H.y+20))return{x:s,y:-1};return{x:s,y:0}}return{x:0,y:dy<-.8?-1:1}};
 window.BOT=()=>{if(time>=due){held=think();due=time+.12+Math.random()*.1}return held};let t=0;while(!over&&t<260){step(1/60);t+=1/60;out-=1/60;if(H.wet){burns+=1/60;if(lift)wb+=1/60}if(Math.floor(t*60)%180===0){if(Math.hypot(H.x-lx,H.y-ly)<20&&tgt)skip[tgt]=1;lx=H.x;ly=H.y}if(!lift&&(H.bag.length>=cap()*.8||H.air<26||H.hp<H.hpMax*.4))ring()}
 return{home:over&&!H.dead,rang:!!lift||over&&!H.dead,gold:worth(),t,burns,wb,why:H.air<=0?'air':H.wet?'lava':'monsters'}}
function dives(name,g,N=30){let h=0,r=0,v=0,t=0,b=0,z=0,w={};for(let i=0;i<N;i++){const q=dive(g);t+=q.t;b+=q.burns;z+=q.wb;if(q.rang)r++;if(q.home){h++;v+=q.gold}else w[q.why]=(w[q.why]||0)+1}console.log(name+': home '+h+' of '+N+', rang '+r+', gold '+(v/(h||1)).toFixed(0)+', '+(t/N).toFixed(0)+'s, in lava '+(b/N).toFixed(1)+'s ('+(z/N).toFixed(1)+' while waiting), lost to '+JSON.stringify(w))}
