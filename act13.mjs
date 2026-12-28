// Catches Reel 13's set pieces as they happen.
import { chromium } from 'playwright-core';
const phone=process.argv.includes('phone');const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage(phone?{viewport:{width:390,height:760},hasTouch:true,isMobile:true}:{viewport:{width:900,height:580}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** open a scene, set it up, run the rules n steps with an input, and photograph what is on screen */
const snap=async(name,scene,setup,n,input={},draw=8)=>{await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(12,s)},scene);await p.waitForTimeout(1900);
 await p.evaluate(([setup,n,input,draw])=>{const g=probe.game,h=g.heroes[0],st=g.step.bind(g),no={mx:0,mz:0,aim:{x:0,z:-1},fire:false,jump:false,trick:false,use:false,bomb:false};g.step=()=>{};document.getElementById('talk').style.display='none';document.getElementById('card').style.display='none';h.safe=0;new Function('g','h',setup)(g,h);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);if(i%3===2||i>n-draw){for(const e of g.events)probe.view.onEvent(e);g.events.length=0;probe.view.draw(1/20)}}},[setup,n,input,draw]);await p.waitForTimeout(60);await p.screenshot({path:`o-act-${name}.png`})};


const only=process.argv.slice(2).find(a=>a!=='phone');const shot=(n,...a)=>!only||n.startsWith(only)?snap(n,...a):null;
/** Straight into a film, without waiting for it. */ const F=f=>`g.films.film="${f}";g.films.jam=99;probe.view.cinema.wipe=9;`;
await shot('a-lobby',0,F('factory')+'Object.assign(h,{x:7,y:0,z:15})',30);
await shot('b-lobbyice',0,F('ice')+'Object.assign(h,{x:7,y:0,z:12.5})',30,{mz:-.3});
await shot('c-shutter',0,F('factory')+'Object.assign(h,{x:11,y:0,z:15.8})',26,{mx:.6});
await shot('d-gallery',1,F('moon')+'Object.assign(h,{x:6,y:0,z:8.5})',30);
await shot('e-blocks',1,F('moon')+'Object.assign(h,{x:12.5,y:0,z:14})',30);
await shot('f-houses',1,F('city')+'Object.assign(h,{x:12.5,y:0,z:14})',30);
await shot('g-balcony',1,F('moon')+'Object.assign(h,{x:6,y:2.4,z:3.5})',30);
await shot('h-booth',2,F('ice')+'Object.assign(h,{x:7,y:0,z:15})',30);
await shot('i-boothcity',2,F('city')+'Object.assign(h,{x:17,y:0,z:14})',30);
await shot('j-usher',0,F('factory')+'g.foes=[];const f=g.addFoe("usher",{x:11,y:1.7,z:16},.1,0);Object.assign(h,{x:6.5,y:0,z:16.5,safe:9})',40);
await shot('k-count',0,F('factory')+'Object.assign(h,{x:6.5,y:0,z:17.6});g.films.thread(g,h)',24);
await shot('l-wipe',0,F('factory')+'Object.assign(h,{x:6.5,y:0,z:17.6});g.films.thread(g,h)',82);
const Z=o=>`g.boss.t=9;Object.assign(g.boss,${JSON.stringify(o)});h.safe=9;`;
await shot('m-throne',3,F('factory')+Z({phase:1})+'g.boss.t=.05;Object.assign(h,{x:9,y:0,z:12})',26);
await shot('n-ray',3,F('factory')+Z({phase:1})+'g.boss.ray={along:"x",at:11,warn:.02,on:0};Object.assign(h,{x:9,y:0,z:14})',14);
await shot('o-moonleap',3,F('moon')+Z({phase:1,x:11,z:9})+'Object.assign(h,{x:9.5,y:0,z:10})',26,{jump:true,fire:true,aim:{x:.8,z:-.6}},26);
await shot('p-giant',3,F('factory')+Z({phase:2,mode:'stride',y:0,size:3,x:8,z:7})+'g.boss.t=.1;Object.assign(h,{x:12,y:0,z:11.5})',62);
await shot('q-tiny',3,F('city')+Z({phase:2,mode:'flee',y:0,size:1,x:10,z:9})+'Object.assign(h,{x:12,y:0,z:11})',30,{mx:-.4,mz:-.4});
await shot('r-duel',3,F('factory')+Z({phase:3,mode:'coil',y:0,size:1,x:8,z:8})+'g.boss.t=.6;Object.assign(h,{x:11.5,y:0,z:11})',20);
await shot('s-trip',3,F('ice')+Z({phase:3,mode:'lunge',y:0,size:1,x:6,z:7,fx:.7,fz:.7})+'g.boss.t=.1;Object.assign(h,{x:13,y:0,z:9})',70);
await shot('t-loop',3,F('ice')+Z({phase:3,mode:'trip',y:0,size:1,x:9,z:9})+'g.boss.hp=1;Object.assign(h,{x:12,y:0,z:11});g.boss.hit(g,{x:9,y:1,z:9},2)',56);
await b.close();
