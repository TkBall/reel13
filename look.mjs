// node look.mjs out.png '<json shots>' cols
import { chromium } from 'playwright-core'; import { build } from 'vite'; import { viteSingleFile } from 'vite-plugin-singlefile'; import fs from 'fs';
await build({ configFile: false, logLevel: 'error', plugins: [viteSingleFile()], build: { outDir: 'view', rollupOptions: { input: 'viewer.html' }, assetsInlineLimit: 1e8 } });
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,600)));
await p.goto('file://'+process.cwd()+'/view/viewer.html');await p.waitForFunction(()=>window.shoot);const shots=JSON.parse(process.argv[3]),i=[];for(const s of shots)i.push(await p.evaluate(s=>window.shoot(s),s));
fs.mkdirSync('looks',{recursive:true});i.forEach((d,k)=>fs.writeFileSync(`looks/${k}.png`,Buffer.from(d.split(',')[1],'base64')));fs.writeFileSync('looks/n.txt',JSON.stringify({n:i.length,cols:+process.argv[4]||4,out:process.argv[2]}));await b.close();
