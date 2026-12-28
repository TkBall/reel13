// Catches Reel 4's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(3,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};

const up='g.tide.y=g.tide.goal=g.tide.def.high;';
await snap('swans',1,up+'Object.assign(h,{x:9.6,y:2,z:11});g.foes.forEach(f=>f.timer=9)',50);
await snap('drain',0,'g.tide.flip();Object.assign(h,{x:9,y:0,z:11.3})',75);
await snap('leap',0,'g.foes=g.foes.filter(f=>f.kind==="gill").slice(0,1);Object.assign(g.foes[0],{x:9,z:9.4,y:-1.4,timer:0,warn:.03});Object.assign(h,{x:9,y:0,z:11.8})',22);
await snap('snap',0,'g.foes=g.foes.filter(f=>f.kind==="lily").slice(0,1);Object.assign(g.foes[0],{x:9,z:12,y:0,timer:0});Object.assign(h,{x:10.2,y:0,z:12.4})',46);
await snap('boat',2,up+'g.step(.016,[{mx:0,mz:0,aim:null,fire:false,jump:false,trick:false,use:false,bomb:false}]);Object.assign(h,{x:6,y:1,z:9.6})',30);
await snap('mark',3,'g.boss.t=.02;Object.assign(h,{x:7,y:0,z:6.5})',50);
await snap('lunge',3,'g.boss.t=.02;Object.assign(h,{x:5,y:0,z:6})',78);
await snap('beached',3,'g.boss.jam=0;g.tide.flip();Object.assign(h,{x:7,y:0,z:7})',150);
await snap('wave',3,'g.boss.phase=3;g.boss.mode="call";g.boss.t=.02;g.boss.moves=1;Object.assign(h,{x:6,y:0,z:7})',52);
await b.close();
