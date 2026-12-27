// Catches Reel 5's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(4,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('power',0,'const q=g.storm.coils[1];q.dir="^";q.turns=0;g.foes=[];Object.assign(h,{x:12.2,y:0,z:10.2})',44);
await snap('alive',0,'g.foes=g.foes.filter(f=>f.kind==="stitch").slice(0,1);Object.assign(g.foes[0],{x:7,z:9.5,y:0});Object.assign(h,{x:8,y:0,z:12.6})',12);
await snap('shock',0,'g.foes=[];Object.assign(h,{x:6,y:0,z:9.9})',3);
await snap('bridge',2,'g.foes=[];const q=g.storm.coils[1];q.dir="v";q.turns=2;Object.assign(h,{x:6,y:0,z:13.6})',52);
await snap('mark',3,'g.boss.t=.02;Object.assign(g.boss,{x:11,z:3});Object.assign(h,{x:9.6,y:0,z:8.6})',36);
await snap('short',3,'Object.assign(g.boss,{x:7.5,z:9.6});Object.assign(h,{x:4,y:0,z:10})',20);
await snap('open',3,'Object.assign(g.boss,{x:7.5,z:9.2});Object.assign(h,{x:4,y:0,z:9.4,gun:3})',80,{fire:true,aim:{x:1,z:0}});
await snap('storm',3,'g.boss.phase=3;g.boss.mode="storm";g.boss.t=.02;Object.assign(g.boss,{x:11,z:3.4});Object.assign(h,{x:9.6,y:0,z:8})',62);
await snap('volley',3,'g.boss.phase=3;g.boss.mode="volley";g.boss.t=.02;Object.assign(g.boss,{x:10.5,z:4});Object.assign(h,{x:9.6,y:0,z:9.4})',28);
await b.close();
