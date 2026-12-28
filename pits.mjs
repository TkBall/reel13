// Photographs every place in Reel 8 where the floor stops, with the hero standing beside it.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1000,height:660}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
for(const [n,s,x,z] of [['a',0,11.6,11.4],['b',0,9.4,3.4],['c',1,8.2,8.5],['d',1,15.6,10.4],['e',2,8.6,7.5],['f',2,12.4,7.5]]){await p.evaluate(s=>{document.getElementById('start').hidden=true;probe.cast(['jet']);probe.open(7,s)},s);await p.waitForTimeout(1900);await p.evaluate(([x,z])=>{for(const i of ['talk','card'])document.getElementById(i).style.display='none';const g=probe.game;g.foes=[];g.step=()=>{};Object.assign(g.heroes[0],{x,y:0,z,fx:0,fz:1,safe:0})},[x,z]);await p.waitForTimeout(1100);await p.screenshot({path:`o-pit-${n}.png`})}
await b.close();
