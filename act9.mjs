// Catches Reel 9's set pieces as they happen.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:800,height:520}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(8,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


await snap('watch',0,'g.foes=g.foes.filter(f=>f.kind==="dummy"&&f.z>6);Object.assign(g.foes[0],{x:9,z:12.4});Object.assign(h,{x:5,y:0,z:9.5})',20,{aim:{x:.8,z:.6}});
await snap('dont',0,'g.foes=g.foes.filter(f=>f.kind==="dummy"&&f.z>6);Object.assign(g.foes[0],{x:9,z:12.8,timer:0});Object.assign(h,{x:4,y:0,z:11})',34,{aim:{x:-.4,z:-1}});
await snap('lash',1,'g.foes=[];const f=g.addFoe("mummy",{x:9,y:0,z:12.4},.05,0);Object.assign(h,{x:5,y:0,z:12.4})',62,{aim:{x:1,z:0}});
await snap('hatted',1,'g.foes=[];const d=g.addFoe("dummy",{x:7,y:0,z:12},0,0),q=g.addFoe("hat",{x:7,y:1.95,z:12},0,0);q.on=d;Object.assign(h,{x:3,y:0,z:12})',40,{aim:{x:1,z:0}});
await snap('display',2,'g.foes=g.foes.filter(f=>f.kind==="dummy");Object.assign(g.foes[0],{x:3.5,z:4.4,timer:0});Object.assign(h,{x:5.6,y:0,z:3.4})',12,{aim:{x:1,z:0}});
await snap('bill',3,'g.boss.t=.02;Object.assign(h,{x:9.5,y:0,z:8})',82);
await snap('sale',3,'g.boss.moves=1;g.boss.phase=3;g.boss.t=.02;Object.assign(h,{x:6,y:0,z:8})',66);
await snap('spun',3,'g.boss.wraps=1;Object.assign(g.boss,{x:7.5,z:6,t:9});Object.assign(h,{x:4.6,y:0,z:8,gun:3});g.step;setTimeout(()=>0);g._=1',3);
await snap('undone',3,'g.boss.wraps=0;Object.assign(g.boss,{x:7.5,z:5,mode:"spun",t:4});Object.assign(h,{x:4.6,y:0,z:8,gun:3})',50,{fire:true,aim:{x:.7,z:-.7}});
await b.close();
