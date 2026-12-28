// Catches Reel 11's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(10,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('signs',0,'g.foes=g.foes.filter(f=>f.kind==="pod");Object.assign(h,{x:7,y:0,z:11});g.time=9.35',4);
await snap('caught',0,'g.foes=g.foes.filter(f=>f.kind==="pod");Object.assign(h,{x:5.6,y:0,z:9.6});const f=g.foes.find(q=>q.z>7&&q.x<9);g.damage(f,1)',10,{aim:{x:.9,z:-.3}});
await snap('oops',0,'g.foes=[];const c=g.crew.find(q=>q.x<8);Object.assign(h,{x:3,y:0,z:8.5});c.faint=6',20,{aim:{x:1,z:0}});
await snap('skid',1,'g.foes=[];for(const [x,z] of [[13,6.5],[12.4,8]]){const f=g.addFoe("hound",{x,y:0,z},9,0);f.fx=-1;f.fz=0;f.charging=true;f.leap=.1}Object.assign(h,{x:6.6,y:0,z:7})',16,{aim:{x:1,z:0}});
await snap('drift',0,'g.foes=[];const f=g.addFoe("drift",{x:9,y:0,z:12.5},.01,0);Object.assign(h,{x:6.7,y:0,z:12.5})',36);
await snap('flop',0,'g.foes=[];const f=g.addFoe("drift",{x:9,y:0,z:12.5},.01,0);Object.assign(h,{x:6.7,y:0,z:12.5,safe:9})',62);
await snap('who',3,'g.time=3.4;g.boss.deal(g);Object.assign(h,{x:7.5,y:0,z:6.5})',22);
await snap('wilt',3,'const q=g.boss;q.deal(g);q.choose(g,q.copies.find(c=>c.real));Object.assign(h,{x:7.5,y:0,z:6.5,gun:3})',30,{fire:true,aim:{x:1,z:0}});
await snap('leap',3,'const q=g.boss;q.mode="crouch";q.t=.02;Object.assign(h,{x:9,y:0,z:9})',36);
await b.close();
