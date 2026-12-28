// Photographs the second chase at chosen moments. node actride.mjs [phone]
import { chromium } from 'playwright-core';
const phone=process.argv[2]==='phone',b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:process.argv[3]==='land'?{width:780,height:360}:phone?{width:390,height:760}:{width:900,height:560},hasTouch:phone,isMobile:phone});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
/** row: how far along. setup: code with c, the rules. n: steps to run */
const snap=async(name,row,setup,n=2,input={})=>{await p.evaluate(()=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.ride(1)});await p.waitForFunction(()=>probe.bike);await p.waitForTimeout(300);
 await p.evaluate(([row,setup,n,input])=>{const c=probe.bike.rules,st=c.step.bind(c),no={mx:0,mz:0,aim:null,fire:false,jump:false,trick:false,use:false,bomb:false};c.step=()=>{};for(const i of ['talk','card'])document.getElementById(i).style.display='none';c.v=30;c.s=row*17;c.sent=c.s;c.ahead=c.course.items.findIndex(q=>q.s>=c.s);c.act=c.course.acts.findIndex(q=>c.s<q.to);new Function('c',setup)(c);for(let i=0;i<n;i++){st(1/60,[{...no,...input}]);for(const e of c.notes)probe.bike.stage.event(e);c.notes.length=0;probe.bike.stage.draw(1/60)}},[row,setup,n,input]);await p.waitForTimeout(500);await p.screenshot({path:`o-ride-${name}.png`})};
const W="c.things=[];c.ahead=1e9;c.wheel={x:0,hp:240,cars:8,t:3,move:0,flash:0,mode:'roll',to:0,near:0};";
const n=process.argv[3];
await snap('b-leap',25.4,'c.x=-2.2;c.things=[];c.ahead=c.course.items.findIndex(q=>q.kind==="~")-3;const g=c.course.items.find(q=>q.kind==="~");c.s=g.s-34;c.act=0',54);
await snap('c-wires',15,'c.foes=[];const g=c.course.items.find(q=>q.kind==="w");c.s=g.s-22;c.sent=c.s;c.ahead=c.course.items.indexOf(g)-2',12);
await snap('d-balloons',15,'const g=c.course.items.find(q=>q.kind==="o");c.s=g.s-24;c.sent=c.s;c.ahead=c.course.items.indexOf(g)',12);
await snap('e-horses',47,'c.foes=[{kind:"horse",x:-2,y:0,s:c.s+7,hp:5,t:9,age:2,warn:0,flash:0,side:-1},{kind:"horse",x:2,y:0,s:c.s+7,hp:5,t:9,age:3,warn:0,flash:0,side:1}]',8);
await snap('f-wheel',142,W+'c.x=-1',8);await snap('h-back',142,W+'c.wheel.mode="back";c.wheel.t=1.7;c.wheel.to=1.4;c.wheel.x=1.4;c.x=-2.4;c.wheel.hp=130;c.wheel.cars=5',14,{fire:true});
await snap('i-gate',184,'c.things=[];c.ahead=1e9;c.wheel={x:0,hp:0,cars:0,t:3,move:0,flash:0,mode:"roll",to:0,near:0};c.s=c.course.length-85;c.act=3',10);await snap('j-gulp',184,'c.things=[];c.ahead=1e9;c.wheel={x:0,hp:0,cars:0,t:3,move:0,flash:0,mode:"roll",to:0,near:0};c.s=c.course.length-20;c.act=3',10);
await b.close();
