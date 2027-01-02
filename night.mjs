// The sets with their own weather: does the thunder flash only for those who want flashing, and does the light go back to noon afterwards? Needs a build, and a preview running.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad++};
const p=await b.newPage({viewport:{width:480,height:300}});p.on('pageerror',e=>ok(false,'error: '+e.message));p.on('console',m=>/Shader Error/.test(m.text())&&ok(false,m.text().slice(0,300)));
await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:60000});await p.evaluate(()=>{document.getElementById('start').hidden=true;setInterval(()=>probe.read(),16)});
/** The brightest and darkest the unlit parts of the set get over half a minute, drawn by hand. */
const sweep=()=>p.evaluate(()=>{const u=probe.view.set.uniforms.uDark.value,x=[];for(let i=0;i<300;i++){probe.view.lights.draw({x:0,y:0,z:0,distanceTo:()=>0},.1,9,9);x.push(u.x)}return [Math.min(...x),Math.max(...x)]});
const open=async(n,s)=>{await p.evaluate(([n,s])=>probe.open(n,s),[n,s]);await p.waitForFunction(()=>document.getElementById('waking').hidden,null,{timeout:30000});await p.waitForTimeout(700)};
const calm=on=>p.evaluate(on=>{const i=document.getElementById('c-flashes');if(i.checked!==on)i.click()},on);
await open(4,2);let r=await sweep();ok(r[1]-r[0]>.15,'lightning lights the battlements');await calm(false);r=await sweep();ok(r[1]-r[0]<.001,'and never with flashing lights turned off');await calm(true);
for(const [n,night,s=0] of [[0,0],[1,1],[2,0],[3,1],[4,1],[5,0],[5,1,2],[6,1],[7,1],[8,1],[9,1],[10,1],[11,0],[12,1]]){await open(n,s);ok(await p.evaluate(()=>probe.view.set.uniforms.uNight.value)===night,`Reel ${n+1}, scene ${s+1}, ${night?'has its own light':'is a bright studio day'}`)}
await open(1,0);await p.evaluate(()=>probe.ride(0));await p.waitForFunction(()=>!!probe.bike,null,{timeout:30000});await p.waitForTimeout(900);ok(await p.evaluate(()=>{const u=probe.view.set.uniforms;return u.uNight.value+u.uWet.value+u.uIce.value})===0,'a chase straight after the rain is bright and dry');
await b.close();console.log('failures',bad);process.exit(bad?1:0);
