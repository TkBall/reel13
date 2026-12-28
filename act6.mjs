// Catches Reel 6's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(5,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('freeze',0,'const f=g.foes.find(f=>f.kind==="blob");g.foes=[f];Object.assign(f,{x:11.5,z:8,y:0});Object.assign(h,{x:9.6,y:0,z:9.7});g.ooze.burst(g,g.ooze.cans[1])',5);
await snap('smash',0,'const f=g.foes.find(f=>f.kind==="blob");g.foes=[f];Object.assign(f,{x:11.5,z:9.6,y:0});Object.assign(h,{x:9.6,y:0,z:9.9});g.ooze.burst(g,g.ooze.cans[1])',40,{fire:true,aim:{x:1,z:-.1}});
await snap('climb',0,'g.foes=[];Object.assign(h,{x:11,y:0,z:3.5,sx:11,sz:3.5});while(g.ooze.swell(g.ooze.at(8,1))<1.25)g.ooze.time+=.02;g.ooze.burst(g,g.ooze.cans[0]);Object.assign(h,{x:8.4,y:1.4,z:1.5})',30);
await snap('juke',0,'const f=g.foes.find(f=>f.kind==="jukebox");g.foes=[f];Object.assign(f,{x:11.5,z:12,y:0,timer:0});Object.assign(h,{x:9.6,y:0,z:12.6})',38);
await snap('disc',0,'const f=g.foes.find(f=>f.kind==="jukebox");g.foes=[f];Object.assign(f,{x:11.5,z:12,y:0,timer:0});Object.assign(h,{x:6,y:0,z:12.6})',44);
await snap('shake',0,'const f=g.foes.find(f=>f.kind==="greaser");g.foes=[f];Object.assign(f,{x:11.5,z:12,y:0,timer:0});Object.assign(h,{x:7,y:0,z:12.6})',72);
await snap('eaten',2,'for(let i=0;i<60*11;i++)g.ooze.step(g,1/60);g.foes=g.foes.filter(f=>f.kind!=="jukebox");Object.assign(h,{x:10.5,y:1,z:12})',30);
await snap('gone',2,'for(let i=0;i<60*70;i++)g.ooze.step(g,1/60);g.ooze.burst(g,g.ooze.cans[1]);Object.assign(h,{x:11.5,y:1,z:8.6})',12);
await snap('jump',3,'g.boss.t=.02;Object.assign(g.boss,{x:11,z:3});Object.assign(h,{x:6,y:0,z:7.6})',92);
await snap('land',3,'g.boss.t=.02;Object.assign(g.boss,{x:11,z:3});Object.assign(h,{x:6,y:0,z:7.6});setTimeout(()=>0)',131);
await snap('frozen',3,'Object.assign(g.boss,{x:3.6,z:9.2});Object.assign(h,{x:6.6,y:0,z:9.6,gun:3});g.ooze.burst(g,g.ooze.cans[2])',50,{fire:true,aim:{x:-1,z:-.1}});
await snap('cherry',3,'g.boss.phase=3;g.boss.mode="spit";g.boss.t=.02;Object.assign(g.boss,{x:10.5,z:4});Object.assign(h,{x:6.6,y:0,z:8.4})',44);
await b.close();
