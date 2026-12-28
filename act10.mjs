// Catches Reel 10's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(9,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('spat',0,'g.foes=g.foes.filter(f=>f.kind==="crater");Object.assign(h,{x:3.5,y:0,z:9.5})',52);
await snap('kick',0,'g.foes=[];Object.assign(h,{x:15,y:2.4,z:11.5,vx:8,vy:1,grounded:false,gun:3})',16,{fire:true,mx:1,aim:{x:-1,z:0}});
await snap('pounce',1,'g.foes=[];const f=g.addFoe("spider",{x:19,y:0,z:11.5},.02,0);Object.assign(h,{x:14,y:0,z:11.5})',72);
await snap('web',1,'g.foes=[];g.moon.spin(g,{x:16,y:0,z:11});g.moon.spin(g,{x:17.4,y:0,z:12});Object.assign(h,{x:15.6,y:0,z:11})',26);
await snap('oops',1,'g.foes=[];const f=g.addFoe("trooper",{x:13.2,y:0,z:11.5},.02,0);Object.assign(h,{x:17.5,y:0,z:11.5})',60);
await snap('jab',3,'g.boss.t=.02;Object.assign(h,{x:12,y:0,z:8})',62);
await snap('ring',3,'g.boss.moves=1;g.boss.phase=2;g.boss.t=.02;Object.assign(h,{x:12,y:0,z:8})',110,{jump:true});
await snap('shoot',3,'g.boss.t=5;Object.assign(h,{x:12,y:2.2,z:7,vy:2,grounded:false,gun:3})',12,{fire:true,aim:{x:-.7,z:-.7}});
await snap('swoon',3,'g.boss.mode="swoon";g.boss.t=5;Object.assign(h,{x:12,y:0,z:8})',40);
await b.close();
