/* ---------- the room, the code machine, admin tools and the practice save ----------
 Nothing here is a lock. The database rules decide who is an admin; this only draws the buttons. */
let room=0,sink=0,practice=null,admin=null,adTab='players',lit=0,flag=null;
const RW=640,ROOM=[{k:'ladder',x:84,n:()=>'Climb out',use(){leaveRoom()}},{k:'codes',x:420,n:()=>'Machine',use(){openCodes()}}];
function wellHold(dt,i,ix){if(near?.k==='well'&&i.y>.6&&!ix&&H.ground){const a=Math.floor(sink/.45);sink+=dt;if(Math.floor(sink/.45)>a){beep(150-a*18,.16,'sine',.14,-40);for(let j=0;j<5;j++)fx.push({x:1510+(R()-.5)*44,y:-36,vx:(R()-.5)*70,vy:-60-R()*90,l:.5,r:2+R()*3,c:'#8fe6ff',g:320})}if(sink>1.8){sink=0;enterRoom()}}else sink=0}
function enterRoom(){room=1;H.x=ROOM[0].x+50;H.y=0;H.vx=H.vy=0;H.face=1;near=null;fade=1;cam.x=H.x;fx=[];floats=[];for(const k in keys)keys[k]=0;joy.on=false;beep(90,.5,'sine',.2,-40);say('You found something.',false,3)}
function leaveRoom(){room=0;H.x=1510;H.y=0;H.vx=0;near=null;fade=1;cam.x=H.x;fx=[];beep(140,.3,'sine',.14,60)}
function stepRoom(dt){const i=mode?{x:0,y:0}:input(),ix=Math.abs(i.x)>.35?Math.sign(i.x):0;H.vx+=(ix*190-H.vx)*Math.min(1,dt*14);if(ix)H.face=ix;H.x=cl(H.x+H.vx*dt,46,RW-46);H.walk+=Math.abs(H.vx)*dt;H.drill+=dt*3;H.ground=true;H.boost=1;H.y=0;lit=Math.max(0,lit-dt);
 near=null;let b=74;for(const p of ROOM){const d=Math.abs(H.x-p.x);if(d<b)b=d,near=p}stepFriends(dt);if(R()<dt*1.4)fx.push({x:84+(R()-.5)*40,y:-300,vx:0,vy:60,l:1,r:2,c:'#8fe6ff',g:300});tail(dt)}

/* drawing */
const roomArt=()=>{sd=5;bx(-RW/2,-320,RW,320,0,lg(0,-320,0,0,'#2a1f3d','#4a3454'));
 for(let r=0;r<8;r++)for(let c=-1;c<9;c++){const x=-RW/2+c*78+(r%2)*39+rr(-3,3),y=-316+r*40;bx(x,y,73,35,9,['#54405f','#5d4768','#4b3856'][Math.floor(rr(0,3))]);bx(x+5,y+4,rr(28,58),4,2,'#ffffff12')}
 for(const x of[-300,-100,100,296]){bx(x-10,-320,20,320,3,lg(x-10,0,x+10,0,'#8a5a34','#5e3a22'));for(let y=-300;y<0;y+=62)ln(`M${x-6} ${y}l8 26`,'#4a2c1a',2)}
 bx(-RW/2,-322,RW,26,2,lg(0,-322,0,-296,'#a87245','#6f4528'));for(const x of[-300,-100,100,296])pa(`M${x-34} -296L${x+34} -296L${x} -262Z`,'#6f4528');
 // the shaft you came down
 bx(-280,-322,88,30,0,'#8fd6ee');bx(-280,-300,88,8,2,'#a9a4b4');
 // shelf of odd things
 bx(-60,-168,130,9,2,'#a87245');bx(-50,-160,7,18,1,'#6f4528');bx(54,-160,7,18,1,'#6f4528');at(-36,-168,.55,0,gem(G.blue));at(2,-168,.5,0,gem(G.pink));at(40,-168,.5,0,ore('#eda92a','#fff0a0'));
 // a map pinned to the wall
 at(-6,-250,1,-.03,()=>{bx(-46,-28,92,60,2,'#f1dcae');ln('M-34 18Q-20 -10 -4 4T34 -14','#c2563a',3);ln('M28 -20l12 12M40 -20l-12 12','#d6342a',4);el(-34,18,4,4,'#33210f')});
 // crates and a rug
 bx(222,-46,54,46,4,lg(0,-46,0,0,'#b97f4a','#8a5730'));ln('M226 -42L272 -4M272 -42L226 -4','#6b4124',4);bx(234,-80,38,34,4,lg(0,-80,0,-46,'#c98f54','#94602f'));ln('M238 -63H268','#6b4124',4);
 bx(-RW/2,-8,RW,10,0,'#6f4528');for(let x=-RW/2;x<RW/2;x+=54)bx(x+1,-8,51,8,2,x%4?'#a5703f':'#98653a');bx(20,-10,170,6,3,'#b0344a');bx(30,-10,150,3,1,'#ffc531')};
const ladderArt=()=>{for(const x of[-22,16])bx(x,-318,7,318,3,lg(x,0,x+7,0,'#e0a868','#9a653a'));for(let y=-312;y<-8;y+=30)bx(-20,y,40,7,3,'#c98f54')};
const machineArt=()=>{pa('M-58 0L-50 -16H50L58 0Z','#5b4a3a');bx(-56,-150,112,138,14,lg(-56,0,56,0,'#e0a545','#a86a22'));bx(-50,-144,100,126,10,lg(0,-144,0,-18,'#c98a35','#8a5418'));bx(-40,-134,80,46,7,'#1a2a22');bx(-36,-130,72,38,5,'#123a2a');
 for(let r=0;r<3;r++)for(let c=0;c<5;c++){el(-32+c*16,-70+r*16,6.5,6.5,'#4a2f14');el(-32+c*16,-71.5+r*16,5.6,5.2,(r+c)%7===3?'#ff7a5a':'#fff1cf')}
 for(const[x,y]of[[-46,-140],[46,-140],[-46,-24],[46,-24]])el(x,y,3,3,'#ffe9a8');bx(56,-104,9,26,3,'#5d6771');ln('M61 -96L76 -128','#77828d',6);el(77,-131,9,9,'#d6342a');el(74,-134,3,2.5,'#ff9a8a');
 bx(-24,-168,48,20,5,'#8a5418');ln('M-14 -168V-184H-34V-284M14 -168V-190H34V-284','#77828d',8);ln('M-14 -168V-184H-34V-284M14 -168V-190H34V-284','#aab6c0',3)};
function drawRoom(){cam.x+=(cl(H.x,Math.min(RW/2,VW/2-30),Math.max(RW/2,RW-VW/2+30))-cam.x)*.14;cam.y=-VH*.16-30;const k=Z*DPR,ox=cam.x-VW/2,oy=cam.y-VH/2;g=main;g.setTransform(k,0,0,k,-ox*k,-oy*k);g.fillStyle='#120a18';g.fillRect(ox,oy,VW,VH);
 g.drawImage(roomC(),0,-330,RW,340);bx(-200,2,RW+400,VH,0,'#1b1024');for(let i=0;i<14;i++)el(-30+i*56,26+(i%3)*22,22+(i%4)*5,14,'#2a1a34');
 spr(bake('r_ladder',1,ladderArt,{R:165}),84,2);spr(bake('r_mach',1.05,machineArt,{R:165}),420,-6);
 {const on=near?.k==='codes'||mode==='codes'||lit>0;g.font='900 17px Nunito';g.textAlign='center';g.fillStyle=lit>0?'#ffe27a':on?'#7dffb0':'#3f8f66';g.fillText(lit>0?'YES!':on?(Math.floor(time*2)%2?'CODE_':'CODE'):'zzz',420,-116)}
 const leg=Math.abs(H.vx)>25?1+Math.floor(H.walk/17)%2:0,bob=leg?Math.abs(Math.sin(H.walk/11))*2.5:0,f=H.face;drawFriends();spr(heroSpr(0,leg),H.x,-5-bob,f);spr(drillSpr(Math.floor(H.drill)%3),H.x+f*19,-27-bob,f);if(save.boss)spr(bake('crown',.42,crownArt,{R:44}),H.x+f,-63-bob,f);
 for(const p of fx){g.globalAlpha=cl(p.l*3,0,1);el(p.x,p.y,p.r,p.r,p.c)}g.globalAlpha=1;
 const glow=(x,y,r,c,a)=>{g.globalAlpha=a;g.fillStyle=rg(x,y,r,`rgb(${c})`,`rgba(${c},0)`);g.fillRect(x-r,y-r,r*2,r*2)};
 {const v=rg(330,-130,470,'#ffffff','#c9b3d8','#5a4470');g.globalCompositeOperation='multiply';g.fillStyle=v;g.fillRect(ox-9,oy-9,VW+18,VH+18);g.save();g.beginPath();g.rect(0,-322,RW,324);g.clip();g.globalCompositeOperation='screen';glow(220,-222,190,'255,190,100',.42+Math.sin(time*7)*.03);glow(84,-290,190,'130,215,255',.5);glow(420,-112,120,lit>0?'255,220,120':'90,255,160',lit>0?.6:.24);g.restore();g.globalCompositeOperation='source-over'}
 for(const x of[220]){ln(`M${x} -300V-246`,'#5d6771',3);bx(x-11,-248,22,30,6,'#4a424c');bx(x-7,-243,14,20,4,'#ffe27a');bx(x-13,-251,26,6,3,'#77828d')}
 for(const f of floats){g.globalAlpha=cl(2-f.t*2,0,1);g.font='900 17px Nunito';g.textAlign='center';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#1d1020';g.strokeText(f.s,f.x,f.y);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y)}g.globalAlpha=1;
 if(near&&!mode)prompt(near);if(fade>0){g.fillStyle=`rgba(10,6,16,${fade})`;g.fillRect(ox-9,oy-9,VW+18,VH+18);fade=Math.max(0,fade-.03)}
 if(joy.on){g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=.4;el(joy.ox,joy.oy,54,54,'#2b1b33');el(joy.ox+joy.x*36,joy.oy+joy.y*36,24,24,'#ffe2a0');g.globalAlpha=1}}
let roomP;const roomC=()=>{if(roomP)return roomP;const c=mk(RW*2,680),o=g;g=c.getContext('2d');g.scale(2,2);g.translate(RW/2,330);roomArt();g=o;return roomP=c};

/* the code machine */
const cleanCode=s=>{s=String(s).toLowerCase().trim().replace(/\s+/g,'-');return/^[a-z0-9-]{3,24}$/.test(s)?s:''};
let codeBusy=false;
function openCodes(){panel('codes',`<h1>Code machine</h1><form id="code" class="field"><label for="codein">Type a code</label><div><input id="codein" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">Enter</button></div></form><p id="codeout" class="note" role="status">The keys are worn, but it hums.</p><div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`);
 $('go').onclick=closePanel;$('code').onsubmit=e=>{e.preventDefault();tryCode($('codein').value)};setTimeout(()=>mode==='codes'&&!calmTouch.matches&&$('codein').focus(),60)}
const codeSay=t=>{if($('codeout'))$('codeout').textContent=t};
async function whoAdmin(){const u=cloud.user();return u&&u.google?await cloud.admin(u.id).catch(()=>null):null}
async function tryCode(v){if(codeBusy)return;const c=cleanCode(v);audio();if(!c)return codeSay('Clunk. Nothing happens.');if(SECRET[c])return trySecret(c);if(!online)return codeSay('It is not plugged in here. Try the online version of the game.');codeBusy=true;codeSay('Whirr...');
 try{await connect();const a=await whoAdmin();if(a&&!a.code)return askCode(c);if(a&&a.code===c){admin=a;lit=2;clang();return openAdmin()}
  const r=await cloud.code(c);if(mode!=='codes')return;if(!r){beep(120,.2,'square',.1,-40);return codeSay('Clunk. Nothing happens.')}
  if(practice)return codeSay('That one works, but not in practice.');const used=Array.isArray(save.codes)?save.codes:[];if(used.includes(c))return codeSay('You already used that one.');
  const n=cl(Math.round(+r.gold||0),0,100000),lk=r.look?give(r.look):'';save.codes=[...used,c].slice(-200);save.bank+=n;store();lit=3;[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.16,'triangle',.16),i*90));codeSay(`Ding! ${[n?`+${num(n)} gold`:'',lk?`New look: ${lk}`:''].filter(Boolean).join('. ')||'You already had that look'}.`);$('codein').value=''}
 catch(e){codeSay('The machine sputters. Check your connection and try again.')}finally{codeBusy=false}}
// words from clues inside the game. They work offline too
function trySecret(c){if(practice)return codeSay('That one works, but not in practice.');if(save.codes.includes(c))return codeSay('You already used that one.');save.codes=[...save.codes,c].slice(-200);const n=give(SECRET[c]);save.bank+=500;store();lit=3;joyful();codeSay(`Ding! +500 gold${n?` and a new look: ${n}${save.wear[look(SECRET[c]).t]===SECRET[c]?'. It is on already':'. Try it on at Home'}`:''}.`);$('codein').value=''}
function askCode(c){$('code').hidden=true;$('codeout').textContent=`You are the admin and have no code yet. Make "${c}" your admin code?`;const d=$('gos');d.innerHTML='<button id="go" type="button">Yes, use this code</button><button id="nocode" type="button">Pick another</button>';$('nocode').onclick=openCodes;
 $('go').onclick=async()=>{$('go').disabled=true;try{await cloud.setCode(cloud.user().id,c);admin={code:c};openAdmin()}catch(e){codeSay('That did not save. Try again.');$('go').disabled=false}}}

/* admin tools */
const ADT=[['players','Players'],['blocked','Blocked'],['codes','Codes'],['test','Test']];
function openAdmin(){panel('admin',`<h1>Admin</h1><div class="tabs" role="group" aria-label="Admin tools">${ADT.map(([k,n])=>`<button type="button" id="ad-${k}">${n}</button>`).join('')}</div><div id="ad"></div><p id="adout" class="note" role="status"></p><div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`,true);$('go').onclick=closePanel;for(const[k]of ADT)$('ad-'+k).onclick=()=>{adTab=k;$('adout').textContent='';showAdmin()};showAdmin()}
const adSay=t=>{if($('adout'))$('adout').textContent=t};
async function adDo(f,t){for(const b of $('ad').querySelectorAll('button'))b.disabled=true;try{await f();topCache={};adSay(t)}catch(e){adSay(/permission/.test(e.code)?'Refused. This account is not an admin.':'That did not work. Check your connection and try again.')}if(mode==='admin')showAdmin()}
// first press asks, second press does it
const sure=(b,f)=>{b.onclick=()=>{if(b.dataset.sure)return f();b.dataset.sure=1;const t=b.textContent;b.textContent='Sure?';setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.sure;b.textContent=t}},3000)}};
async function showAdmin(){const tab=adTab,e=$('ad');for(const[k]of ADT)$('ad-'+k).setAttribute('aria-pressed',k===tab);if(tab==='test')return showPractice(e);e.innerHTML='<p>Loading...</p>';const line=(a,b,c)=>`<li><span><b>${a}</b><small>${b}</small></span><i>${c}</i></li>`,btn=(k,i,t)=>`<button type="button" data-k="${k}" data-i="${i}">${t}</button>`;
 try{const l=await(tab==='players'?cloud.players():tab==='blocked'?cloud.blocked():cloud.codes());if(mode!=='admin'||adTab!==tab)return;const me=cloud.user()?.id,on=(k,f,ask)=>{for(const b of e.querySelectorAll(`[data-k=${k}]`))ask?sure(b,()=>f(l[b.dataset.i])):b.onclick=()=>f(l[b.dataset.i])};
  if(tab==='players'){e.innerHTML=`<div class="field"><label for="adfind">Find a player (latest 100)</label><div class="one"><input id="adfind" autocomplete="off" spellcheck="false"></div></div><ul class="ad">${l.map((r,i)=>line(esc(r.name)+(r.id===me?' (you)':''),`${num(r.deep)} m, ${num(r.earned)} gold, ${num(r.runs)} runs`,r.id===me?btn('del',i,'Delete'):btn('ren',i,'Rename')+btn('del',i,'Delete')+btn('ban',i,'Ban'))).join('')||'<li>Nobody here yet.</li>'}</ul>`;
   $('adfind').oninput=()=>{const q=$('adfind').value.toLowerCase();[...e.querySelectorAll('li')].forEach((x,i)=>x.hidden=!!l[i]&&!l[i].name.toLowerCase().includes(q))};
   on('del',r=>adDo(async()=>{await cloud.drop(r.id);await cloud.dayDrop(r.id)},`Deleted ${r.name}. The row comes back if they play again.`),1);on('ban',r=>adDo(async()=>{await cloud.ban(r.id,r.name);await cloud.dayDrop(r.id)},`Banned ${r.name}. They can still play, but can't post scores.`),1);
   on('ren',r=>{e.innerHTML=`<form id="adren" class="field"><label for="adname">New nickname for ${esc(r.name)}</label><div><input id="adname" maxlength="16" autocomplete="off" value="${esc(r.name)}"><button type="submit">Save</button></div></form>`;$('adname').select();$('adren').onsubmit=ev=>{ev.preventDefault();const n=cleanName($('adname').value);if(!n)return adSay('Use 2 to 16 letters, numbers or spaces.');adDo(()=>cloud.rename(r.id,n,r.name),`${r.name} is now ${n}.`)}})}
  else if(tab==='blocked'){e.innerHTML=`<ul class="ad">${l.map((r,i)=>line(esc(r.was||'Player'),r.ban?'Banned from the leaderboard':'Renamed to '+esc(r.name),btn('un',i,r.ban?'Unban':'Undo'))).join('')||'<li>Nobody is banned or renamed.</li>'}</ul>`;on('un',r=>adDo(()=>cloud.unblock(r.id),r.ban?`${r.was} can post scores again.`:`${r.was} can pick a nickname again.`))}
  else{e.innerHTML=`<form id="adcode" class="field"><label for="adc">New code, and how much gold it gives</label><div class="three"><input id="adc" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="shiny-mole" aria-label="Code"><input id="adg" type="number" min="1" max="100000" value="500" aria-label="Gold"><button type="submit">Add</button></div><label for="adl">Also unlock a look</label><div class="one"><select id="adl"><option value="">No look, just gold</option>${LOOKS.map(l=>`<option value="${l.k}">${l.n}</option>`).join('')}</select></div></form><ul class="ad">${l.map((r,i)=>line(esc(r.id),num(r.gold)+' gold'+(look(r.look)?' and '+look(r.look).n:'')+', once per player',btn('cut',i,'Delete'))).join('')||'<li>No codes yet.</li>'}</ul>`;
   on('cut',r=>adDo(()=>cloud.dropCode(r.id),`Deleted ${r.id}.`),1);$('adcode').onsubmit=ev=>{ev.preventDefault();const c=cleanCode($('adc').value),n=Math.round(+$('adg').value);if(!c)return adSay('Use 3 to 24 letters, numbers or dashes.');if(!(n>=1&&n<=100000))return adSay('Gold must be from 1 to 100,000.');if(SECRET[c])return adSay('The game already uses that word. Pick another.');if(admin&&c===admin.code)return adSay('That is your admin code. Pick another.');adDo(()=>cloud.makeCode(c,n,$('adl').value),`Added ${c}.`)}}}
 catch(err){if(mode==='admin'&&adTab===tab)e.innerHTML=`<p>${/permission/.test(err.code)?'Refused. This account is not an admin.':'Can\'t load this right now. Try again in a minute.'}</p>`}}

/* practice: a throwaway copy of the save. While it is on, nothing is stored, uploaded or ranked */
const swap=s=>{for(const k in save)delete save[k];Object.assign(save,s)};
async function startPractice(){clearTimeout(syncT);for(let i=0;busy&&i<150;i++)await wait(100);if(busy||practice)return;store();practice=JSON.stringify(save);swap(readSave(practice));save.deep=save.fire=save.pit=save.hollow=1;savedAt=save.st.play}
function endPractice(){if(!practice)return;const s=readSave(practice);swap(s);practice=null;savedAt=save.st.play;toHub();say('Practice over. Your real save is back.',false,4)}
function jump(m){let r=cl(Math.round(m/M_PER),8,GH-17);if(r>L2-3&&r<L3+4)r=L2-3;if(r>L4-5&&r<L5+8)r=L4-5;toHub();start(0);const q=HOLE/C;for(let a=q-3;a<q+3;a++){for(let b=r-3;b<=r;b++){const i=id(a,b);T[i]=OR[i]=LV[i]=0}const i=id(a,r+1);T[i]=1;OR[i]=LV[i]=0}chunks={};H.x=HOLE;H.y=(r+1)*C;H.vy=0;H.max=H.y;makeMoles();flowT=0;cam.x=H.x;cam.y=H.y-VH*.1;say(`Practice dive at ${Math.round(r*M_PER)} m.`)}
function showPractice(e){const b=(k,t)=>`<button type="button" id="pr-${k}">${t}</button>`;if(!practice){e.innerHTML=`<p>Play on a throwaway copy of your save with everything unlocked. Nothing you do counts for your real save or the leaderboard.</p><div class="grid">${b('on','Start practice')}</div>`;$('pr-on').onclick=async()=>{$('pr-on').disabled=true;await startPractice();if(mode==='admin')showAdmin()};return}
 e.innerHTML=`<p>Practice is on. Bank: <b>${num(save.bank)} gold</b></p><div class="grid">${b('gold','+50,000 gold')}${b('max','Max all gear')}${b('none','Starter gear')}${b('king','King Geode')}${b('queen','Queen Scoria')}${b('looks','Unlock all looks')}${b('off','Stop practice')}</div><form id="prgo" class="field"><label for="prm">Start a dive at any depth, in metres</label><div><input id="prm" type="number" min="15" max="710" value="200"><button type="submit">Dive</button></div></form>`;
 const gearTo=f=>{for(const k in SHOP)save.up[k]=f(k);const x=H.x;makeHero();H.x=x;makeMoles();showAdmin()};$('pr-gold').onclick=()=>{save.bank+=50000;showAdmin()};$('pr-max').onclick=()=>gearTo(k=>SHOP[k].lv.length-1);$('pr-none').onclick=()=>gearTo(()=>0);
 $('pr-king').onclick=()=>jump((L2-3)*M_PER);$('pr-queen').onclick=()=>{toHub();start(3)};$('pr-looks').onclick=()=>{for(const l of LOOKS)give(l.k);openLooks()};$('pr-off').onclick=endPractice;$('prgo').onsubmit=ev=>{ev.preventDefault();const m=+$('prm').value;if(m>0)jump(m)}}
