/* ---------- looks: paint, lamps and pets you can't buy, plus the word clues and big jobs that unlock them ---------- */
const LOOKS=[
 {k:'candy',t:'paint',n:'Candy',c:['#ff9ad8','#c2387f'],how:'Big job: five kinds of ore'},
 {k:'frost',t:'paint',n:'Frost',c:['#d8f8ff','#4a9ad0'],how:'A secret word from the Crystal Caves'},
 {k:'toxic',t:'paint',n:'Toxic',c:['#c8ff5a','#4a9a2a'],how:'Bring all six lost miners home'},
 {k:'molten',t:'paint',n:'Molten',c:['#ffb03c','#c2261a'],how:'Big job: Queen Scoria, no TNT'},
 {k:'royal',t:'paint',n:'Royal',c:['#b98aff','#4a2a9a'],how:'A secret message the bosses carry'},
 {k:'night',t:'paint',n:'Night sky',c:['#8a9aff','#241c66'],how:'Big job: touch the bottom of the Hollow'},
 {k:'moss',t:'lamp',n:'Moss light',c:['#a8ff9a','#3a9a4a'],r:'150,255,140',how:'A secret word from the Old Roots'},
 {k:'rose',t:'lamp',n:'Rose light',c:['#ffb8e4','#c2387f'],r:'255,140,210',how:'Big job: King Geode, no TNT'},
 {k:'ember',t:'lamp',n:'Ember light',c:['#ffb060','#c23a1a'],r:'255,130,60',how:'A secret word from the Furnace'},
 {k:'ice',t:'lamp',n:'Ice light',c:['#c0f0ff','#2a7ac0'],r:'120,210,255',how:'Dig the daily dig on 3 different days'},
 {k:'bat',t:'pet',n:'Baby bat',how:'Big job: fly out from 200 m'},
 {k:'fly',t:'pet',n:'Firefly',how:'Big job: a very close call'},
 {k:'geode',t:'pet',n:'Tiny Geode',how:'Find every relic'},
 {k:'biscuit',t:'pet',n:'Biscuit',how:'Learn the name of the first mole'}];
const look=k=>LOOKS.find(l=>l.k===k),TYPES=[['paint','Drill and helmet'],['lamp','Headlamp'],['pet','Pet']];
// gives a look and wears it if that slot is empty. Returns its name, or '' if you had it
function give(k){const l=look(k);if(!l||save.looks.includes(k))return'';save.looks.push(k);if(!save.wear[l.t])save.wear[l.t]=k;return l.n}
const paint=()=>look(save.wear.paint)?.c,lampC=()=>`rgba(${look(save.wear.lamp)?.r||'255,240,170'},`;

/* words scratched in the ruins and notes the bosses carry. The code machine takes the whole word */
const CLUES=[{k:'roots',n:'Scratched in the Old Roots',p:['ROO','TBE','ER'],look:'moss'},{k:'caves',n:'Scratched in the Crystal Caves',p:['MOO','NMI','LK'],look:'frost'},{k:'fire',n:'Scratched in the Furnace',p:['HOT','POT','ATO'],look:'ember'},{k:'note',n:'Torn notes the bosses carry',p:['LONGLIVE','THEMOLE'],look:'royal'}];
const SECRET={biscuit:'biscuit'};for(const c of CLUES)SECRET[c.p.join('').toLowerCase()]=c.look;
const clueText=k=>{const c=CLUES.find(c=>k.startsWith(c.k)),i=+k.slice(-1);return`${i+1}. ${(i?'-':'')+c.p[i]+(i<c.p.length-1?'-':'')}`};
function learn(k){if(daily||save.clues.includes(k))return false;save.clues.push(k);store();return true}
function openNotes(){const got=c=>c.p.map((_,i)=>save.clues.includes(c.k+i));panel('notes',`<h1>Notebook</h1><p>Pieces of words, copied down as you find them.</p><div class="notes">${CLUES.map(c=>{const h=got(c),all=h.every(Boolean),used=save.codes.includes(c.p.join('').toLowerCase());return`<div><b>${c.n}</b><span>${c.p.map((p,i)=>`<i class="${h[i]?'':'no'}">${h[i]?p:'?'}</i>`).join('')}</span><small>${used?'Used. It worked.':all?'The whole word. Some machine out there must take it.':h.some(Boolean)?'There is more of this somewhere.':'Nothing yet.'}</small></div>`}).join('')}</div><div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`);$('go').onclick=closePanel}
function openLooks(){panel('looks',`<h1>Your look</h1><p>${save.looks.length} of ${LOOKS.length} unlocked. None of these are for sale.</p>${TYPES.map(([t,n])=>`<h2>${n}</h2><div class="looks">${[{k:'',n:t==='pet'?'No pet':'Plain',t},...LOOKS.filter(l=>l.t===t)].map(l=>{const h=!l.k||save.looks.includes(l.k);return`<button type="button" id="lk-${t}-${l.k}" aria-pressed="${(save.wear[t]||'')===l.k}" ${h?'':'disabled'}><canvas width="112" height="96" aria-hidden="true"></canvas><span><b>${h?l.n:'Locked'}</b>${h?'':`<small>${l.how}</small>`}</span></button>`}).join('')}</div>`).join('')}<div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`,true);$('go').onclick=closePanel;
 for(const[t]of TYPES)for(const l of[{k:'',t},...LOOKS.filter(l=>l.t===t)]){const b=$(`lk-${t}-${l.k}`),old=g;g=b.querySelector('canvas').getContext('2d');g.setTransform(2,0,0,2,0,0);if(b.disabled)g.globalAlpha=.35;
  if(t==='paint'){const c=l.c||['#ffc531','#d98a18'];at(26,36,.72,0,()=>drill(0,BIT[save.up.drill],true,l.c));pa('M8 21Q7 5 19 5Q31 5 31 21Z',c[0]);bx(6,19,28,4,2,c[1])}
  else if(t==='lamp'){el(12,24,8,8,'#5f6b76');el(14,24,5.5,5.5,'#fffbd6');cone(16,24,0,34,17,`rgba(${l.r||'255,240,170'},`)}
  else if(l.k){const p=petSpr(l.k);g.drawImage(p.c,28-p.w/2,(l.k==='bat'?44:42)-p.ay,p.w,p.h)}g=old;
  b.onclick=()=>{save.wear[t]=l.k;store();beep(600,.1,'triangle',.1,120);openLooks();$(`lk-${t}-${l.k}`).focus({preventScroll:true})}}}

/* big jobs: hard, always on the board, each pays once */
const BIG=[
 {k:'five',n:'Bring home copper, iron, gold, amethyst and diamond in one dive',pay:1200,look:'candy',ok:o=>['copper','iron','gold','amethyst','diamond'].every(k=>o.n[k])},
 {k:'climb',n:'Reach 200 m and fly all the way out, without the lift',pay:1500,look:'bat',ok:o=>o.how==='climb'&&o.d>=200},
 {k:'close',n:'Ride the lift home with less than 5 seconds of air left',pay:1000,look:'fly',ok:o=>o.how==='lift'&&H.air<5},
 {k:'king',n:'Beat King Geode without throwing any TNT that dive',pay:2500,look:'rose',ok:()=>H.king&&!H.tntUsed},
 {k:'queen',n:'Beat Queen Scoria without throwing any TNT that dive',pay:5000,look:'molten',ok:()=>H.worm&&!H.tntUsed},
 {k:'floor',n:'Touch the bottom of the Hollow, below 725 m, and get home',pay:6000,look:'night',ok:o=>o.d>=725}];
function bigDone(o){const out=[];for(const b of BIG)if(!save.big.includes(b.k)&&b.ok(o)){save.big.push(b.k);save.bank+=b.pay;save.st.earned+=b.pay;const n=give(b.look);out.push(`Big job done! <b>+${num(b.pay)} gold</b>${n?` and a new look: <b>${n}</b>`:''}`)}return out}
const bigList=()=>`<h2>Big jobs</h2><p class="note">Hard ones. Each pays once and unlocks a look you can't buy.</p><ul class="bigs">${BIG.map(b=>{const d=save.big.includes(b.k);return`<li class="${d?'done':''}"><span>${b.n}</span><b>${d?'Done':`${num(b.pay)} gold + ${look(b.look).n}`}</b></li>`}).join('')}</ul>`;
// looks for finishing a whole set
function sets(){const o=[];for(const[c,k]of[[save.crew.length>=CREW.length,'toxic'],[save.relics.length>=RELICS.length,'geode'],[save.days.length>=3,'ice']])if(c){const n=give(k);if(n)o.push(`New look: <b>${n}</b>. Try it on at Home.`)}return o}
