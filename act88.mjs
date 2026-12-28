// Catches Stagehand 88 as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['eight']);probe.open(7,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('gun',1,'g.foes=[];g.addFoe("wax",{x:7,y:0,z:9},99,0);Object.assign(h,{x:4,y:0,z:11,gun:3})',34,{fire:true,aim:{x:1,z:-.6}});
await snap('skip',1,'g.foes=[];Object.assign(h,{x:5,y:0,z:9,gun:2})',40,{fire:true,aim:{x:.6,z:-1}});
await snap('tea',0,'g.foes=g.foes.slice(0,4);Object.assign(h,{x:8,y:0,z:10})',14,{bomb:true});
await snap('crate',1,'g.foes=[];Object.assign(h,{x:3,y:0,z:11});for(let i=0;i<3;i++)g.shots.push({x:5+i*.4,y:.55,z:11,vx:-5,vy:0,vz:0,life:2,enemy:true,power:1,size:0,kind:"spit"})',16,{trick:true,mx:1});
await b.close();
