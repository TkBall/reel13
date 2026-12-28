// Makes the share picture and the icons. Run: node press.mjs share && node badge.mjs
import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});
for(const [page,w,h,o] of [['share',1200,630,{path:'public/share.jpg',type:'jpeg',quality:84}],['icon',180,180,{path:'public/icon-180.png'}],['icon',48,48,{path:'public/icon-48.png'}]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto(`file://${process.cwd()}/badge/${page}.html`);await p.evaluate(()=>document.fonts.ready);await p.screenshot(o)}
await b.close();
