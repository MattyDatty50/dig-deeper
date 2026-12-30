audio=()=>{};function botRun(maxT,stop){window.HOLD=true;start(!!(stop&&stop.deep));let side=1,st=0;const log=[];window.BOT=()=>{
 if(lift){const dx=lift.x-H.x;return{x:Math.abs(dx)>18?Math.sign(dx):0,y:0}}
 if(H.x<HOLE-10&&H.y<=0)return{x:1,y:0};
 // nearest valuable below or beside
 let b=null,bs=-1e9;const cx=H.x/C,cy=(H.y-26)/C;for(let y=Math.max(0,cy-3|0);y<Math.min(GH,cy+13);y++)for(let x=Math.max(0,cx-12|0);x<Math.min(GW,cx+12);x++){const o=OR[id(x,y)]||(T[id(x,y)]===3?9:0);if(o&&T[id(x,y)]){const s=(o===9?60:ORE[o].v)-Math.hypot(x-cx,y-cy)*2.2+(y-cy)*1.2;if(s>bs)bs=s,b=[x+.5,y+.5]}}
 for(const t of things){const x=t.x/C,y=t.y/C-.5;const s=(t.k==='air'?(H.air<50?70:20):55)-Math.hypot(x-cx,y-cy)*2.2;if(s>bs&&y>cy-3&&t.k!=='ore')bs=s,b=[x,y]}
 if(!b)return{x:0,y:1};const dx=b[0]-cx,dy=b[1]-cy;if(dy>1.0&&Math.abs(dx)<1.2)return{x:0,y:1};if(Math.abs(dx)>.6)return{x:Math.sign(dx),y:0};return{x:0,y:dy<-.8?-1:1}};
 let t=0,rang=0,minhp=100,kills=0,mm=0;while(!over&&t<maxT){step(1/60);t+=1/60;if(H.dead)break;mm=Math.max(mm,mons.filter(m=>m.awake).length);if(!lift&&(H.bag.length>=(stop?.bag||cap()*.85)||H.air<(stop?.air||24))&&H.y>7*C){rang=t;ring();rang&&log.push(`ring t=${t.toFixed(0)} air=${H.air.toFixed(0)} hp=${H.hp.toFixed(0)} bag=${H.bag.length} worth=${worth()} depth=${(H.y/C*M_PER).toFixed(0)}`)}if(stop?.at&&stop.at())break}
 return log.join(' | ')+` => t=${t.toFixed(0)} hp=${H.hp.toFixed(0)} air=${H.air.toFixed(0)} worth=${worth()} max=${(H.max/C*M_PER).toFixed(0)}m mons=${mm} over=${over} ${$('card').querySelector('h1')?.textContent}`}
