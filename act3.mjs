// Catches Reel 3's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(2,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};
await snap('crack',0,'g.foes=[];Object.assign(h,{x:6,y:0,z:14})',30);
await snap('cavein',0,'g.foes=[];Object.assign(h,{x:6,y:0,z:14})',56);
await snap('tunnel',0,'g.foes=[];Object.assign(h,{x:9,y:0,z:9})',110,{mz:-1});
await snap('gust',1,'g.foes=[];g.wind={next:.02,weeds:-1};Object.assign(h,{x:16,y:0,z:11,safe:9})',150);
await snap('venom',2,'g.foes=g.foes.filter(f=>f.kind==="scorpion");Object.assign(g.foes[0],{x:9,z:12.5,y:0,timer:0});Object.assign(h,{x:6.4,y:0,z:14.5})',78);
await snap('boom',2,'g.foes=[];const l=g.levers[0];Object.assign(h,{x:l.x-.7,y:l.y,z:l.z})',6,{use:true});
await snap('roar',3,'g.boss.phase=1;g.boss.t=.02;Object.assign(h,{x:5,y:0,z:11})',34);
await snap('stuck',3,'const q=g.boss;Object.assign(q,{x:7.5,z:6.5,fx:-.7,fz:.7,mode:"charge",t:2});for(const s of g.sand.patches){s.cracked=true;s.age=0}Object.assign(h,{x:2.2,y:0,z:11.8})',44);
await b.close();
