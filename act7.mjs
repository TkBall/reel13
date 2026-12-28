// Catches Reel 7's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(6,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('warn',0,'g.foes=g.foes.filter(f=>f.kind==="tank");g.foes.forEach(f=>f.timer=0);Object.assign(h,{x:9.3,y:0,z:6.4})',26);
await snap('smash',0,'g.foes=g.foes.filter(f=>f.kind==="tank");g.foes.forEach(f=>f.timer=0);Object.assign(h,{x:12.6,y:0,z:8.6});g.heroes[0].safe=9',72,{mz:-1});
await snap('pack',0,'g.foes=[0,1,2].map(i=>g.addFoe("raptor",{x:7+i*2,y:0,z:8+i},.6+i,i));g.foes=g.foes.slice(-3);Object.assign(h,{x:7,y:0,z:11.6})',50);
await snap('rock',0,'g.foes=[];g.addFoe("ptero",{x:9,y:2,z:9},.1,0);Object.assign(h,{x:6,y:0,z:11.6})',62);
await snap('mark',3,'Object.assign(g.boss,{x:9.5,z:3.4,t:.02});Object.assign(h,{x:5,y:0,z:8})',34);
await snap('tail',3,'Object.assign(g.boss,{x:7.5,z:5,t:.02});Object.assign(h,{x:6.4,y:0,z:7})',30);
await snap('down',3,'Object.assign(g.boss,{x:7.5,z:3.5,t:9});const f=g.foes[0];f.charging=true;f.fx=1;f.fz=0;f.x=4;Object.assign(h,{x:9.5,y:0,z:6.4,gun:3})',48,{fire:true,aim:{x:-.6,z:-1}});
await snap('roar',3,'g.boss.phase=3;g.boss.mode="roar";g.boss.t=.02;Object.assign(g.boss,{x:9,z:4});Object.assign(h,{x:6,y:0,z:8})',34);
await b.close();
