/* ---------- online: nickname sign-in, saves that follow you, and the leaderboard ----------
 Off until src/firebase.js has a config. Nothing is contacted until a player opens the leaderboard or has joined.
 server() returns the few calls the game needs, so tests can swap in a stand-in. */
const FBV='13.5.1',BOARDS=[['deep','Deepest',v=>num(v)+' m'],['haul','Best haul',v=>num(v)+' gold'],['earned','Gold',v=>num(v)+' gold'],['wins','Bosses',v=>num(v)]];
let online=false,server=null,cloud=null,connecting=null,rankTab=0,netMsg='',busy=false,syncT=0,lastPush=0,topCache={},asked=false;
const net=(()=>{const d={name:'',joined:0,uid:'',seen:'',fp:''};try{Object.assign(d,JSON.parse(localStorage.getItem('dig-deeper-online')||'{}'))}catch(e){}return d})();
const netStore=()=>{try{localStorage.setItem('dig-deeper-online',JSON.stringify(net))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cleanName=s=>{s=String(s).normalize('NFC').replace(/\s+/g,' ').trim();return/^[\p{L}\p{N} _.!'-]{2,16}$/u.test(s)&&s.length<=16?s:''};
// what counts as new progress. Play time alone doesn't
const mark=s=>{const x=[s.relics,s.crew,s.looks,s.clues,s.big,s.days].map(a=>a?.length||0);return JSON.stringify([s.runs,s.bank,s.best,s.up,s.boss,s.worm,s.st.deaths,s.st.earned,...(x.some(Boolean)?[x,s.wear]:[])])},fresh=s=>!s.runs&&!s.bank;
// until the Hollow's higher limits are in the database rules, scores stop at the old ones instead of failing
let oldCaps=false;const deeper=()=>!oldCaps&&(save.best>545||save.st.haul>60000),row=()=>{const r=fullRow();return oldCaps?{...r,deep:Math.min(545,r.deep),haul:Math.min(60000,r.haul)}:r};
const fullRow=()=>{const n=v=>Math.max(0,Math.round(v)||0);return{name:net.name,deep:Math.min(740,n(save.best)),haul:Math.min(120000,n(save.st.haul)),earned:n(save.st.earned),wins:n(save.boss)+n(save.worm),runs:n(save.runs)}};

async function firebaseServer(){const u='https://www.gstatic.com/firebasejs/'+FBV+'/firebase-',[A,B,D]=await Promise.all(['app','auth','firestore-lite'].map(n=>import(u+n+'.js')));
 const app=A.initializeApp(FIREBASE),auth=B.getAuth(app),db=D.getFirestore(app),doc=(k,id)=>D.doc(db,k,id),P=new B.GoogleAuthProvider();P.setCustomParameters({prompt:'select_account'});await auth.authStateReady();
 const all=async q=>(await D.getDocs(q)).docs.map(d=>({id:d.id,...d.data()}));
 return{user:()=>auth.currentUser&&{id:auth.currentUser.uid,google:auth.currentUser.providerData.some(p=>p.providerId==='google.com')},
  guest:()=>B.signInAnonymously(auth),
  // links Google to the guest you already are. If that Google account has its own save, switches to it
  async google(leave){const me=auth.currentUser;try{if(me)await B.linkWithPopup(me,P);else await B.signInWithPopup(auth,P)}catch(e){const c=e.code==='auth/credential-already-in-use'&&B.GoogleAuthProvider.credentialFromError(e);if(!c)throw e;await leave();await B.signInWithCredential(auth,c)}},
  leave:()=>B.signOut(auth),forget:()=>B.deleteUser(auth.currentUser).catch(()=>B.signOut(auth)),
  async load(id){const s=await D.getDoc(doc('saves',id));return s.exists()?s.data():null},
  async put(id,s,r){const b=D.writeBatch(db),at=D.serverTimestamp();b.set(doc('saves',id),{...s,at});if(r)b.set(doc('board',id),{...r,at});await b.commit()},
  async wipe(id){for(const d of save.days)await D.deleteDoc(D.doc(db,'daily',String(d),'scores',id)).catch(()=>{});const b=D.writeBatch(db);b.delete(doc('saves',id));b.delete(doc('board',id));await b.commit()},
  async top(k){const s=await D.getDocs(D.query(D.collection(db,'board'),D.orderBy(k,'desc'),D.limit(25)));return s.docs.map(d=>({id:d.id,...d.data()}))},
  async above(k,v){return(await D.getCount(D.query(D.collection(db,'board'),D.where(k,'>',v)))).data().count},
  async dayTop(d){const s=await D.getDocs(D.query(D.collection(db,'daily',String(d),'scores'),D.orderBy('gold','desc'),D.limit(25)));return s.docs.map(d=>({id:d.id,...d.data()}))},
  dayPut:(d,id,r)=>D.setDoc(D.doc(db,'daily',String(d),'scores',id),{...r,at:D.serverTimestamp()}),async dayMine(d,id){return(await D.getDoc(D.doc(db,'daily',String(d),'scores',id))).exists()},
  async dayDrop(id){const n=dayNo();for(const d of[n-1,n])await D.deleteDoc(D.doc(db,'daily',String(d),'scores',id)).catch(()=>{})},
  // admin calls. The rules refuse them for everyone else
  async admin(id){const s=await D.getDoc(doc('admins',id));return s.exists()?s.data():null},setCode:(id,code)=>D.updateDoc(doc('admins',id),{code}),
  async flag(id){const s=await D.getDoc(doc('mods',id));return s.exists()?s.data():{}},
  async code(c){const s=await D.getDoc(doc('codes',c));return s.exists()?s.data():null},
  players:()=>all(D.query(D.collection(db,'board'),D.orderBy('at','desc'),D.limit(100))),blocked:()=>all(D.query(D.collection(db,'mods'),D.limit(200))),codes:()=>all(D.query(D.collection(db,'codes'),D.limit(200))),
  drop:id=>D.deleteDoc(doc('board',id)),
  async ban(id,was){const b=D.writeBatch(db);b.set(doc('mods',id),{ban:true,name:'',was});b.delete(doc('board',id));await b.commit()},
  async rename(id,name,was){const b=D.writeBatch(db);b.set(doc('mods',id),{ban:false,name,was});b.update(doc('board',id),{name});await b.commit()},
  unblock:id=>D.deleteDoc(doc('mods',id)),makeCode:(c,gold,look)=>D.setDoc(doc('codes',c),look?{gold,look}:{gold}),dropCode:c=>D.deleteDoc(doc('codes',c))}}

function onlineStart(make){if(!make&&!(FIREBASE&&/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)))return;online=true;server=make||firebaseServer;
 if(!SPOTS.some(p=>p.k==='ranks'))SPOTS.push({k:'ranks',x:1385,n:()=>'Leaderboard',use:()=>openRanks()});if(net.joined)syncSoon(400)}
function connect(){return connecting||=server().then(c=>cloud=c).catch(e=>{connecting=null;throw e})}
// a different account means this save was never synced there, so never swap without asking
const sameUser=()=>{const id=cloud.user()?.id;if(id&&id!==net.uid){Object.assign(net,{uid:id,seen:'',fp:''});netStore();flag=null}};
const syncSoon=(ms=1500)=>{if(!online||!net.joined||practice)return;clearTimeout(syncT);syncT=setTimeout(sync,ms)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function push(){const gap=5500-(Date.now()-lastPush);if(gap>0)await wait(window.HOLD?0:gap);const id=cloud.user().id,rev=Math.random().toString(36).slice(2)+Date.now().toString(36),fp=mark(save),send=()=>{if(flag.name)net.name=flag.name;return cloud.put(id,{data:JSON.stringify(save),rev,name:net.name},flag.ban?null:row())};flag??=await cloud.flag(id);
 // an admin may have renamed or banned this player since we last looked
 try{await send()}catch(e){if(!/permission/.test(e.code))throw e;flag=await cloud.flag(id);if(!flag.ban&&!flag.name&&!deeper())throw e;try{await send()}catch(e){if(!deeper()||!/permission/.test(e.code))throw e;oldCaps=true;await send()}}
 lastPush=Date.now();Object.assign(net,{seen:rev,fp,uid:id});netStore();topCache={}}
// swaps the save on this device, keeping the old one as a backup
function adopt(c){try{localStorage.setItem('dig-deeper-backup',JSON.stringify(save))}catch(e){}const s=readSave(c.data);for(const k in save)delete save[k];Object.assign(save,s);store();if(c.name)net.name=c.name;Object.assign(net,{seen:c.rev,fp:mark(save),uid:cloud.user().id});netStore();topCache={}}
/* Only this device moved on: upload. Only the other did: download. Both did: ask, never guess. */
async function sync(){if(busy||!online||!net.joined||practice)return;if(!hub||drop)return;busy=true;let again=false;try{await connect();const u=cloud.user();if(!u){net.joined=0;netStore();netMsg='You were signed out. Sign in with Google to get your save back.';return}
  sameUser();const c=await cloud.load(u.id);if(!hub||drop){again=true;return}
  if(!c||c.rev===net.seen){if(net.name&&(!c||net.fp!==mark(save)||c.name!==net.name))await push()}
  else if(net.fp===mark(save)||fresh(save)){adopt(c);if(mode!=='title'){const m=mode;toHub();if(m==='ranks')openRanks()}say('Your save is up to date with your other device.')}
  else{askSave(c);return}await sendDaily();netMsg=''}
 catch(e){netMsg='Can\'t reach the leaderboard right now. Your save is safe on this device.'}
 finally{busy=false;if(again)syncSoon(4000);if(mode==='ranks')showMe()}}
function askSave(c){const o=readSave(c.data),card=(t,s,id)=>`<div class="pick"><h2>${t}</h2><dl>${[['Play time',span(s.st.play)],['Gold in bank',num(s.bank)],['Runs',num(s.runs)],['Deepest',s.best+' m'],['Gear levels',Object.values(s.up).reduce((a,b)=>a+b,0)]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><button id="${id}" type="button">Keep this one</button></div>`;
 panel('choose',`<h1>Two saves found</h1><p>You have progress in both places. Which one do you want to keep?</p><div class="picks">${card('This device',save,'keep-here')}${card('Online',o,'keep-cloud')}</div>`);
 $('keep-cloud').onclick=()=>{adopt(c);closePanel();toHub();say('Got it. Playing your online save.')};
 $('keep-here').onclick=()=>{if(c.name&&!net.name)net.name=c.name;net.seen=c.rev;net.fp='';netStore();closePanel();say('Got it. Keeping this save.');syncSoon(50)}}

/* the leaderboard screen */
function openRanks(){panel('ranks',`<h1>Leaderboard</h1><div class="tabs" role="group" aria-label="Rankings">${BOARDS.map(([k,n],i)=>`<button type="button" id="rk${i}">${n}</button>`).join('')}${kb('Q')}</div><div id="ranks" aria-live="polite"></div><div id="me"></div><div id="gos"><button id="go" type="button">Done ${kb('Esc')}</button></div>`);
 $('go').onclick=closePanel;BOARDS.forEach((_,i)=>$('rk'+i).onclick=()=>{rankTab=i;showRanks()});asked=false;showRanks();showMe();if(!cloud)connect().then(()=>{netMsg='';if(mode==='ranks'){showRanks();showMe()}}).catch(()=>{netMsg='Can\'t reach the leaderboard right now. Try again in a minute.';if(mode==='ranks'){showRanks();showMe()}})}
async function showRanks(){const i=rankTab,[k,,f]=BOARDS[i];BOARDS.forEach((_,j)=>$('rk'+j).setAttribute('aria-pressed',j===i));if(!cloud){$('ranks').innerHTML=`<p>${netMsg||'Connecting...'}</p>`;return}
 try{let t=topCache[k];if(!t||Date.now()-t.at>60000){if(!t)$('ranks').innerHTML='<p>Loading...</p>';const list=await cloud.top(k),u=cloud.user(),me=u&&net.joined&&!practice&&!flag?.ban&&!list.some(r=>r.id===u.id)?{...row(),id:u.id,rank:await cloud.above(k,row()[k])+1}:null;t=topCache[k]={at:Date.now(),list,me}}
  if(mode!=='ranks'||rankTab!==i)return;const id=cloud.user()?.id,li=(r,n)=>`<li class="${r.id===id?'you':''}"><b>${n}</b><span>${esc(r.name)}${r.id===id?' (you)':''}</span><em>${f(r[k])}</em></li>`;
  $('ranks').innerHTML=t.list.length?`<ol>${t.list.map((r,n)=>li(r,n+1)).join('')}${t.me?li(t.me,num(t.me.rank)):''}</ol>`:'<p>Nobody here yet. Be the first!</p>'}
 catch(e){if(mode==='ranks')$('ranks').innerHTML='<p>Can\'t load the scores right now. Try again in a minute.</p>'}}
function showMe(edit){const e=$('me');if(!e)return;const u=cloud&&net.joined?cloud.user():null,msg=netMsg&&cloud?`<p class="note" role="alert">${netMsg}</p>`:'';if(!cloud){e.innerHTML='';return}if(practice){e.innerHTML='<p class="note">You are on a practice save. Stop practice to post scores.</p>';return}
 if(!u||!net.name||edit){e.innerHTML=`<form id="nick"><label for="name">${u&&net.name?'New nickname':'Pick a nickname to join'}</label><div><input id="name" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(net.name)}"><button type="submit">${u&&net.name?'Save':'Join'}</button></div></form>${u?'':'<button id="goog" class="alt" type="button">I have a save: sign in with Google</button>'}${msg}<p class="note">Other players only see your nickname and scores.</p>`;
  $('nick').onsubmit=ev=>{ev.preventDefault();join($('name').value)}}
 else{e.innerHTML=`<div class="who"><span>Playing as <b>${esc(net.name)}</b></span>${flag?.name?'':'<button id="ren" type="button">Change name</button>'}</div>${flag?.ban?'<p class="note">Your scores are not shown on the leaderboard.</p>':flag?.name?'<p class="note">Your nickname was changed by the game\'s owner.</p>':''}${u.google?'<p class="note">Saved to your Google account. Sign in on any device to carry on.</p><button id="out" class="alt" type="button">Sign out</button>':'<button id="goog" class="alt hot" type="button">Protect my save with Google</button><p class="note">Until you do, clearing this browser loses your save.</p>'}<button id="wipe" class="alt" type="button">Delete my online data</button>${msg}`;
  if($('ren'))$('ren').onclick=()=>{showMe(true);$('name').focus()};if(u.google)$('out').onclick=()=>act(async()=>{await sync();await cloud.leave();net.joined=0;net.seen=net.fp='';netStore();topCache={}});
  $('wipe').onclick=()=>{if(!asked){asked=true;$('wipe').textContent='Sure? Your save stays on this device';return}act(async()=>{await cloud.wipe(cloud.user().id);await cloud.forget();Object.assign(net,{name:'',joined:0,seen:'',fp:''});netStore();topCache={};asked=false})}}
 if($('goog'))$('goog').onclick=google}
async function act(f){for(let i=0;busy&&i<80;i++)await wait(100);if(busy||!$('me'))return;for(const b of $('me').querySelectorAll('button'))b.disabled=true;netMsg='';try{await f()}catch(e){netMsg=/popup-closed|cancelled-popup/.test(e.code)?'':/popup-blocked/.test(e.code)?'Your browser blocked the Google window. Allow pop-ups for this page and try again.':'That didn\'t work. Check your connection and try again.'}if(mode==='ranks'){showMe();showRanks()}}
function join(v){const n=cleanName(v);if(!n){netMsg='Use 2 to 16 letters, numbers or spaces.';showMe(!!net.name);$('name').value=v;return}
 return act(async()=>{if(!cloud.user())await cloud.guest();net.name=n;net.joined=1;netStore();await sync()})}
function google(){return act(async()=>{await cloud.google(()=>cloud.wipe(cloud.user().id));net.joined=1;sameUser();netStore();if(cloud.user()){const c=await cloud.load(cloud.user().id);if(c&&c.name&&c.rev!==net.seen)net.name=c.name}netStore();await sync()})}
