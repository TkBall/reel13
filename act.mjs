// Catches each hero mid-gun, mid-bomb and mid-trick.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:760,height:470}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>setInterval(()=>{if(!window.leaveClues)window.probe?.read()},16));await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden);
for(const who of process.argv.slice(2))for(const what of ['fire','trick','bomb']){
 await p.evaluate(([who,FAR,NOFOE])=>{document.getElementById('start').hidden=true;probe.cast([who]);probe.open(0,1);const g=probe.game;g.foes=[];g.level.crew.length;Object.assign(g.heroes[0],{x:9,y:0,z:11.6,fx:1,fz:0,gun:2,bombs:3});for(const [x,z] of FAR?[[12.4,11.6],[14.2,12.8],[14,10.6]]:[[11.6,11.4],[12.8,12.8],[7,13.4]]){const f=g.addFoe('robot',{x,y:0,z},99,0);f.fx=-1;f.fz=0;f.hp=30}if(NOFOE)g.foes=[]},[who,!!process.env.FAR,!!process.env.NOFOE]);
 await p.waitForTimeout(2300);
 await p.evaluate(([what,FAR])=>{const g=probe.game,no={mx:0,mz:0,aim:{x:1,z:0},fire:false,jump:false,trick:false,use:false,bomb:false};document.getElementById('talk').style.display='none';document.getElementById('shout').style.display='none';document.getElementById('card').style.display='none';const st=g.step.bind(g);g.step=()=>{};const go=(n,o)=>{for(let i=0;i<n;i++)st(1/60,[{...no,...o}])};go(2,{});go(what==='bomb'?1:what==='trick'?(FAR?13:9):FAR?(probe.game.cast[0]==='arjun'?1:8):7,{[what]:true,mx:what==='trick'?1:0});if(what==='bomb'){go(30,{});if(FAR)probe.game.heroes[0].x-=2};window.freeze=()=>{};},[what,!!process.env.FAR]);
 await p.waitForTimeout(140);await p.screenshot({path:`o-${who}-${what}.png`,clip:{x:180,y:60,width:460,height:290}})}
await b.close();
