// Catches Reel 12's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(11,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


const only=process.argv[2];const shot=(n,...a)=>!only||n.includes(only)?snap(n,...a):null;
await shot('squash',0,'g.foes=[];const b=g.city.blocks.find(q=>q.kind==="house"&&q.z>9);Object.assign(h,{x:b.x,y:2.2,z:b.z,vy:-6,grounded:false})',12);
await shot('topple',0,'g.foes=[];const b=g.city.blocks.find(q=>q.kind==="tower"&&q.z>9);Object.assign(h,{x:b.x-3,y:0,z:b.z});g.city.hit(g,b.cells[0].c,b.cells[0].r,99,{x:b.x,y:1,z:b.z})',22,{aim:{x:1,z:0}});
await shot('blackout',0,'g.foes=[];const b=g.city.blocks.find(q=>q.kind==="power");Object.assign(h,{x:19.4,y:0,z:10.6});g.city.hit(g,b.cells[0].c,b.cells[0].r,99,{x:b.x,y:1,z:b.z})',60,{});
await shot('tied',0,'g.foes=[];const f=g.addFoe("army",{x:5.6,y:0,z:20.4},9,0);Object.assign(h,{x:3.6,y:0,z:20.4});h.tied=2.2;f.timer=9',18);
await shot('buzz',0,'g.foes=[];Object.assign(h,{x:19.2,y:0,z:11})',6,{mx:1});
await shot('bomber',0,'g.foes=[];const f=g.addFoe("plane",{x:3,y:2.5,z:20.4},9,0);Object.assign(f,{charging:true,fx:1,fz:0,leap:1.7,sx:1.35});Object.assign(h,{x:8,y:0,z:20.4,safe:9})',50);
await shot('hello',3,'g.time=.1',6);
await shot('aim',3,'g.time=3;const q=g.boss;q.mode="aim";q.t=.9;q.shoe={x:9,z:11,y:5};Object.assign(h,{x:9.4,y:0,z:11.6})',20);
await shot('stamp',3,'g.time=3;const q=g.boss;q.mode="aim";q.t=.05;q.shoe={x:9,z:10,y:3};Object.assign(h,{x:11.5,y:0,z:12})',8);
await shot('shock',3,'g.time=3;const q=g.boss;q.mode="aim";q.t=.05;q.shoe={x:6,z:13.2,y:3};Object.assign(h,{x:9.5,y:0,z:14.5})',12);
await shot('fall0',3,'g.time=3;const q=g.boss;q.mode="hop";q.t=.95;q.shoe={x:6,z:13,y:1.6};Object.assign(h,{x:8,y:0,z:8,safe:9})',33);
await shot('fall1',3,'g.time=3;const q=g.boss;q.mode="hop";q.t=.95;q.shoe={x:6,z:13,y:1.6};Object.assign(h,{x:8,y:0,z:8,safe:9})',39);
await shot('fall2',3,'g.time=3;const q=g.boss;q.mode="hop";q.t=.95;q.shoe={x:6,z:13,y:1.6};Object.assign(h,{x:8,y:0,z:8,safe:9})',45);
await shot('fall3',3,'g.time=3;const q=g.boss;q.mode="hop";q.t=.95;q.shoe={x:6,z:13,y:1.6};Object.assign(h,{x:8,y:0,z:8,safe:9})',51);
await shot('fall4',3,'g.time=3;const q=g.boss;q.mode="hop";q.t=.95;q.shoe={x:6,z:13,y:1.6};Object.assign(h,{x:8,y:0,z:8,safe:9})',56);
await shot('getup0',3,'g.time=3;const q=g.boss;q.mode="kneel";q.t=.6;Object.assign(h,{x:8,y:0,z:8,safe:9})',41);
await shot('getup1',3,'g.time=3;const q=g.boss;q.mode="kneel";q.t=.6;Object.assign(h,{x:8,y:0,z:8,safe:9})',47);
await shot('getup2',3,'g.time=3;const q=g.boss;q.mode="kneel";q.t=.6;Object.assign(h,{x:8,y:0,z:8,safe:9})',53);
await shot('gone',3,'g.time=3;const q=g.boss;q.mode="loom";q.t=5;Object.assign(h,{x:8,y:0,z:8,safe:9})',30);
await shot('kneel',3,'g.time=3;const q=g.boss;q.mode="kneel";q.t=5;Object.assign(h,{x:6.6,y:0,z:6.6})',60,{aim:{x:-1,z:-1}},40);
await shot('reach',3,'g.time=3;const q=g.boss;q.moves=1;q.reach(g,h);Object.assign(h,{x:9.5,y:0,z:10.5});q.hand.at=10.5;q.hand.from=1',10);
await shot('sweep',3,'g.time=3;const q=g.boss;q.moves=1;q.reach(g,h);Object.assign(h,{x:11.5,y:0,z:10.5,safe:9});q.hand.at=10.5;q.hand.from=1;q.t=0',62);
await shot('read',3,'g.time=3;const q=g.boss;q.mode="kneel";q.hp=1;q.hit(g,{x:3,y:1,z:3},9);q.dead=5;Object.assign(h,{x:6.6,y:0,z:6.6})',50,{aim:{x:-1,z:-1}},60);
await shot('swat',3,'g.time=3;const q=g.boss;q.mode="kneel";q.hp=1;q.hit(g,{x:3,y:1,z:3},9);q.dead=3.6;Object.assign(h,{x:6.6,y:0,z:6.6})',20,{aim:{x:-1,z:-1}},50);
await b.close();
