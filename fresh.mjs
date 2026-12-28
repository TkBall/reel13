// A first-time visitor: every reel and chase in a brand-new page, with nothing left over from another reel.
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const only=process.argv.slice(2).map(Number);
const visit=async(name,go)=>{const c=await b.newContext({viewport:{width:640,height:400}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message+(process.env.WHERE?' @ '+e.stack.split('\n').slice(1,6).join(' < '):'')));
 p.on('response',r=>r.status()>399&&errors.push('missing '+r.url()));
 await p.goto('http://localhost:8123/index.html#probe');await p.waitForFunction(()=>document.getElementById('loading').hidden,null,{timeout:60000});await p.evaluate(()=>{document.getElementById('start').hidden=true;setInterval(()=>window.probe.read(),16)});
 try{await go(p)}catch(e){errors.push(e.message.split('\n')[0])}
 const said=[...new Set(errors)];if(said.length)bad++;console.log(said.length?'FAIL':'ok  ',name,said.join(' | '));await c.close()};
const scenes=async(p,n,each)=>{const count=await p.evaluate(n=>probe.scenes(n),n);for(let i=0;i<count;i++){await p.evaluate(([n,i])=>probe.open(n,i),[n,i]);await p.waitForFunction(()=>document.getElementById('waking').hidden,null,{timeout:30000});await p.waitForTimeout(700);await p.evaluate(()=>probe.game.heroes.forEach(h=>h.safe=1e9));await p.waitForTimeout(900);if(each)await each(p,i)}};
for(let n=0;n<13;n++)if(!only.length||only.includes(n+1))await visit(`Reel ${n+1}`,p=>scenes(p,n,async p=>{if(!await p.evaluate(()=>!!probe.game.films))return;for(let k=0;k<4;k++){await p.evaluate(()=>{const g=probe.game;g.films.thread(g,g.heroes[0])});await p.waitForTimeout(2300)}}));
for(let n=0;n<3;n++)if(!only.length)await visit(`Chase ${n+1}`,async p=>{await p.evaluate(n=>probe.ride(n),n);await p.waitForFunction(()=>document.getElementById('waking').hidden&&!!probe.bike,null,{timeout:30000});for(let k=1;k<=14;k++){await p.waitForTimeout(500);await p.evaluate(k=>{const c=probe.bike.rules;c.heroes?.forEach(h=>h.safe=9);c.safe=9;c.s=c.course.length*k/14.2},k)}await p.waitForTimeout(1500)});
await b.close();console.log('failures',bad);process.exit(bad?1:0);
