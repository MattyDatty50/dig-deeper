/* ---------- the daily dig: same map and same gear for everyone, one scored try a day ----------
 The day number seeds the map. The first try is scored, and only gold you get home with counts. */
let daily=null,kit=null,dayTop=null;
const dayNo=()=>Math.floor(Date.now()/864e5),dayLeft=()=>{const m=Math.ceil((864e5-Date.now()%864e5)/6e4);return m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min'};
const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const BASE={drill:2,air:2,bag:1,mole:1,bell:1,turret:1,suit:1,tnt:0,boots:1};
const KITS=[{n:'Deep breath',d:'The biggest air tank',up:{air:4}},{n:'Boom day',d:'8 sticks of TNT and a strong suit',up:{tnt:3,suit:3}},{n:'Sky day',d:'Sky boots and a better bag',up:{boots:3,bag:2}},{n:'Pack mule',d:'Room for 92 pieces and two moles',up:{bag:4,mole:3}},{n:'Night watch',d:'Two turrets and a whisper bell',up:{turret:3,bell:3}},{n:'Core breaker',d:'The best drill, but the smallest tank',up:{drill:4,air:0}}];
const kitFor=d=>KITS[Math.floor(seeded(d*7919)()*KITS.length)];
const myDaily=()=>save.daily&&save.daily.day===dayNo()?save.daily:null;
function startDaily(){const d=dayNo(),fun=!!practice||!!myDaily();kit={...BASE,...kitFor(d).up};daily={day:d,fun};if(!fun){save.daily={day:d,gold:-1,sent:0};save.days=[...save.days.filter(x=>x!==d),d].slice(-400);save.runs++;store()}start(0);fade=1;say(fun?'Same map, just for fun. This one is not scored.':'This is your scored try. Gold counts only if you get home!',false,5)}
// closes a daily dive. Returns lines for the results screen
function endDaily(w){if(daily.fun)return['Just for fun: nothing from this dive is kept.'];const s=save.st;s.kills+=H.kills;s.ore+=H.got;s.tnt+=H.tntUsed;s.time+=time-H.t0;save.played=0;save.swapped=0;save.daily.gold=w;save.bank+=w;s.earned+=w;return[`Today's score: <b>${num(w)} gold</b>${w&&online&&!net.joined?'. Join the leaderboard to post it.':''}`]}
function openDaily(){const m=myDaily(),k=kitFor(dayNo());panel('daily',`<h1>Daily dig</h1>${boardTabs('daily')}<p>Everyone gets the same map and the same gear. Only your first try is scored.</p><div class="day"><div><small>Today's gear</small><b>${k.n}</b><span>${k.d}</span></div><div><small>${m?'Your score':'Next map in'}</small><b>${m?num(Math.max(0,m.gold))+' gold':dayLeft()}</b><span>${m?'Next map in '+dayLeft():'You get one scored try'}</span></div></div><div id="ranks" aria-live="polite"></div><div id="gos"><button id="go" type="button">${m||practice?'Dig again for fun':'Start my scored dig'}</button><button id="nodig" class="plain" type="button">Done ${kb('Esc')}</button></div>`);
 $('go').onclick=()=>{audio();startDaily()};$('nodig').onclick=closePanel;wireTabs();showDaily()}
async function showDaily(){const e=$('ranks');if(!online){e.innerHTML='<p class="note">Play the online version to see how others did today.</p>';return}const d=dayNo();
 try{if(!dayTop||dayTop.day!==d||Date.now()-dayTop.at>30000){e.innerHTML='<p>Loading...</p>';await connect();const list=await cloud.dayTop(d);dayTop={day:d,at:Date.now(),list}}if(mode!=='daily')return;const id=cloud.user()?.id;
  e.innerHTML=(dayTop.list.length?`<ol>${dayTop.list.map((r,n)=>`<li class="${r.id===id?'you':''}"><b>${n+1}</b><span>${esc(r.name)}${r.id===id?' (you)':''}</span><em>${num(r.gold)} gold</em></li>`).join('')}</ol>`:'<p>No scores yet today. Yours could be first!</p>')+(net.joined?'':'<p class="note">Pick a nickname at the leaderboard to post your score.</p>')}
 catch(x){if(mode==='daily')e.innerHTML=`<p>${/permission/.test(x.code)?'The daily leaderboard is not switched on yet. You can still dig.':'Can\'t load today\'s scores right now. You can still dig.'}</p>`}}
// posts today's score once. The rules only let a player post one per day
async function sendDaily(){const d=save.daily;if(practice||!d||d.sent||!(d.gold>0)||!net.joined||!net.name)return;const id=cloud.user().id;flag??=await cloud.flag(id);if(flag.ban||dayNo()-d.day>1){d.sent=1;store();return}
 try{await cloud.dayPut(d.day,id,{name:flag.name||net.name,gold:Math.min(120000,Math.round(d.gold)),day:d.day});d.sent=1}catch(e){if(!/permission/.test(e.code))throw e;if(await cloud.dayMine(d.day,id).catch(()=>null))d.sent=1}
 store();dayTop=null;if(mode==='daily')showDaily()}
