{const ok=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+' '+x);window.HOLD=true;let mv={x:0,y:0};window.BOT=()=>mv;
const run=(n,f)=>{for(let i=0;i<n;i++){step(1/60);f&&f()}},spot=k=>SPOTS.find(p=>p.k===k),go=k=>{H.x=spot(k).x;mv={x:0,y:0};run(3)};
const press=code=>dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true})),card=()=>$('card').textContent;
const reset=()=>{for(const k in SHOP)save.up[k]=0;Object.assign(save,{bank:9000,runs:3,deep:0,fire:0,boss:0,dial:0,boon:'',pet:0,played:0,swapped:0,jobs:[]})};
reset();ok('title says Play',$('go').textContent==='Play');$('go').click();ok('Play leads to the surface',hub&&!over&&!mode&&H.y===0);
// trapdoor
H.x=HOLE-300;mv={x:0,y:1};run(60);ok('pressing down away from the door does nothing',hub&&H.y===0);
H.x=HOLE-250;mv={x:1,y:0};run(200);ok('you walk over the closed door',hub&&H.x>HOLE+90&&H.y===0);
H.x=HOLE-20;mv={x:0,y:1};run(3);ok('pressing down on the door starts the dive',!hub&&!over);let xs=H.x;mv={x:0,y:0};run(60);ok('you fall into the starting hole',H.y>3*C&&Math.abs(H.x-xs)<40,(H.y/C).toFixed(1));
ok('new dive has full air and an empty bag',H.air>H.airMax-2&&H.bag.length===0&&save.runs===3);
// a dive from the real keyboard
toHub();window.BOT=null;H.x=HOLE;step(1/60);press('ArrowDown');step(1/60);step(1/60);ok('down arrow works',!hub);keys.d=0;window.BOT=()=>mv;
toHub();go('door');press('KeyS');keys.d=0;run(3);ok('a very quick tap works too',!hub);
// pause
mv={x:0,y:0};run(30);const t0=time,a0=H.air;press('KeyP');ok('P pauses',mode==='pause'&&!$('panel').hidden);
const heads=()=>[...document.querySelectorAll('.stats dt')].map(e=>e.textContent).join();const ph=heads();ok('pause shows dive, all time and gear',document.querySelectorAll('.stats section').length===3);
press('KeyP');ok('P resumes',!mode&&$('panel').hidden&&H.air===a0&&time===t0);press('Escape');ok('Esc pauses too',mode==='pause');press('Space');press('KeyE');ok('items do not work while paused',!lift&&!bombs.length);
$('quit').click();ok('giving up asks first',!over);$('quit').click();ok('giving up ends the dive',over&&/gave up/.test(card()));ok('results show the same stats as pause',heads()===ph);ok('button says Continue',$('go').textContent==='Continue');
$('go').click();ok('Continue leads to the surface',hub&&!over&&!mode);
// shop
go('shop');press('KeyE');ok('E opens the shop',mode==='shop');press('Digit1');ok('number key buys',save.up.drill===1);press('KeyQ');ok('Q changes section',tab==='dig');for(let i=0;i<3;i++)press('KeyQ');press('Digit1');press('Escape');ok('Esc closes the shop',!mode);ok('a new mole turns up right away',moles.length===1);tab='basic';
// mole, well
go('mole');press('KeyE');ok('petting the mole counts once',save.pet===1);
go('well');let b=save.bank;press('KeyE');ok('a wish costs gold',save.bank===b-wishCost()&&!!save.boon);b=save.bank;press('KeyE');ok('one wish at a time',save.bank===b);
save.boon='air';const am=H.airMax;go('door');dropIn();run(2);ok('wish and happy mole start with the dive',H.airMax===am+25&&H.pet===1&&!save.boon&&!save.pet);
save.boon='';for(const[k,f]of[['hp',()=>H.hp],['tnt',()=>H.tnt]]){toHub();const was=f();save.boon=k;go('door');dropIn();run(2);ok('wish: '+k,f()>was)}
toHub();save.boon='luck';save.jobs=[{t:'haul',n:9e9,pay:1},{t:'haul',n:9e8,pay:1},{t:'haul',n:9e7,pay:1}];go('door');dropIn();run(2);H.bag=[{n:'gold',v:200}];b=save.bank;cashIn('lift');ok('lucky wish pays 15%',save.bank===b+230);
// jobs
reset();toHub();go('board');press('KeyE');ok('three jobs on the board',mode==='jobs'&&document.querySelectorAll('.jobs>div').length===3);const j0=jobText(save.jobs[0]);press('Digit1');ok('one swap',jobText(save.jobs[0])!==j0&&save.swapped===1);const j1=jobText(save.jobs[1]);press('Digit2');ok('no second swap',jobText(save.jobs[1])===j1);press('Escape');
save.jobs=[{t:'bring',o:'copper',n:2,pay:150},{t:'kill',n:99,pay:200},{t:'depth',n:90,pay:180}];go('door');dropIn();run(2);H.bag=[{n:'copper',v:4},{n:'copper',v:4}];H.max=1;b=save.bank;cashIn('lift');ok('a finished job pays, others stay',save.bank===b+158&&save.jobs.length===3&&save.jobs.some(j=>j.t==='kill'&&j.n===99),''+(save.bank-b));ok('result names the job',/Job done: Bring home 2 copper /.test(card()),card().match(/Job done:[^+]*/)?.[0]);
save.jobs=[{t:'kill',n:0,pay:500},{t:'haul',n:9e9,pay:1},{t:'haul',n:9e8,pay:1}];toHub();go('door');dropIn();run(2);b=save.bank;die('x');ok('no job pay when you die',save.bank===b);
let bad=0;for(const f of[[0,0],[1,0],[1,1]]){[save.deep,save.fire]=f;for(let i=0;i<400;i++){save.jobs=[];const t=jobs().map(jobText);if(t.length!==3||new Set(t).size!==3||t.some(x=>/undefined|NaN/.test(x)))bad++}}ok('every set of jobs reads right',bad===0);
// bell game
reset();toHub();go('strike');b=save.bank;press('KeyE');run(Math.round(Math.PI/5.4*60));press('KeyE');run(60);ok('a perfect swing pays',save.bank===b+60,save.bank-b);run(90);b=save.bank;press('KeyE');run(35);press('KeyE');run(60);ok('it pays once per dive',save.bank===b);
// dial
save.deep=save.fire=1;for(const[d,m]of[[1,160],[2,360]]){toHub();save.dial=d;go('door');dropIn();run(120);ok('dial starts at '+m+' m',!hub&&Math.round(H.y/C*M_PER)>=m,Math.round(H.y/C*M_PER))}
// nobody home yet, and touch
reset();toHub();for(const p of SPOTS)if(p.k!=='door'){go(p.k);p.use();p.use();run(5);if(mode)closePanel()}ok('every spot works for a new player',hub&&!over);
go('home');$('act').click();ok('touch button works',mode==='home');closePanel();
const all=SPOTS.map(p=>p.x);ok('spots do not overlap',all.every((x,i)=>!i||x-all[i-1]>110));
for(const h of [0,1]){save.boss=h;for(const x of all){H.x=x;cam.x=x;step(1/60);draw();hud()}}ok('surface draws',true)
// all-time numbers
{closePanel();reset();const z=save.st;for(const k in z)z[k]=0;save.runs=0;toHub();run(123);ok('play time counts on the surface',Math.abs(z.play-2.05)<.02,z.play.toFixed(2));pause();const row=k=>[...document.querySelectorAll('.stats section:first-child div')].find(d=>d.firstChild.textContent===k)?.lastChild.textContent;ok('pause shows play time, runs and deaths',row('Play time')==='2 s'&&row('Runs')==='0'&&row('Deaths')==='0');closePanel();
go('door');dropIn();run(60);die('x');ok('a death counts',z.deaths===1&&save.runs===1&&z.escapes===0);toHub();save.jobs=[{t:'kill',n:0,pay:50},{t:'haul',n:9e9,pay:1},{t:'haul',n:9e8,pay:1}];go('door');dropIn();run(60);H.bag=[{n:'gold',v:200}];cashIn('lift');ok('an escape is not a death',z.deaths===1&&save.runs===2&&z.escapes===1);ok('gold earned includes jobs',z.earned===250,z.earned);ok('longest run is kept',z.long>=.9&&z.long<3);
const e=z.earned;save.bank=9000;toHub();go('shop');useSpot();buy('drill');closePanel();ok('spending does not lower gold earned',z.earned===e);ok('times read well',span(59)==='59 s'&&span(3599)==='59 min'&&span(7500)==='2 h 5 min')}}