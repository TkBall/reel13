// Catches Reel 8's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(7,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('bounce',0,'g.foes=[];Object.assign(h,{x:12,y:0,z:12.5,fx:1,fz:0})',26,{fire:true,aim:{x:1,z:0}});
await snap('burst',0,'g.foes=[];g.addFoe("balloon",{x:8,y:0,z:9.6},.1,0);Object.assign(h,{x:7.4,y:0,z:10.6})',36);
await snap('tommy',1,'g.foes=[];g.addFoe("wax",{x:7,y:0,z:9},.1,0);Object.assign(h,{x:3.5,y:0,z:11})',70);
await snap('melt',1,'g.foes=[];const f=g.addFoe("wax",{x:5,y:0,z:10},3,0);Object.assign(h,{x:3,y:0,z:11});g.strike?.(f,99)',40,{fire:true,aim:{x:1,z:-.5}});
await snap('hands',3,'g.boss.t=.02;Object.assign(h,{x:6,y:0,z:8})',50);
await snap('laugh',3,'g.boss.moves=2;g.boss.phase=3;g.boss.t=.02;Object.assign(h,{x:6,y:0,z:8})',70);
await snap('juggle',3,'g.boss.moves=1;g.boss.phase=2;g.boss.t=.02;Object.assign(h,{x:6,y:0,z:8})',62);
await snap('down',3,'g.boss.nerve=.1;g.boss.t=9;Object.assign(h,{x:5,y:0,z:9.5,gun:3});g.boss.blocked?.(1);g.shots.push({x:g.boss.x-1.6,y:.55,z:g.boss.z,vx:9,vy:0,vz:0,from:0,power:1,life:1,bounced:1})',45);
await b.close();
