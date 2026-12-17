import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('.');
const server=createServer((req,res)=>{
 const pathname=decodeURIComponent((req.url||'/').split('?')[0]);
 if(pathname.startsWith('/api/camera_proxy/')){res.writeHead(200,{'content-type':'image/svg+xml'});return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#b88b68"/><stop offset="1" stop-color="#312b39"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><rect x="75" y="170" width="490" height="105" rx="25" fill="#d5b39a"/><rect x="100" y="140" width="440" height="85" rx="35" fill="#4c3936"/><path d="M100 210L540 210L565 270H75Z" fill="#ccb2aa"/><rect x="160" y="150" width="150" height="48" rx="25" fill="#ebdbcd"/><rect x="330" y="150" width="150" height="48" rx="25" fill="#cfc3c4"/><rect x="25" y="104" width="60" height="160" fill="#75513a"/><rect x="555" y="104" width="60" height="160" fill="#75513a"/><rect x="30" y="80" width="50" height="40" rx="16" fill="#ffc889"/><rect x="560" y="80" width="50" height="40" rx="16" fill="#ffc889"/></svg>');}
 let p=pathname==='/'?'/demo/index.html':pathname;if(p.includes('..')){res.writeHead(403);return res.end()};const path=resolve(root,'.'+p);if(!path.startsWith(root)){res.writeHead(403);return res.end()};try{const data=readFileSync(path);res.writeHead(200,{'content-type':extname(path)==='.svg'?'image/svg+xml':extname(path)==='.js'?'text/javascript':extname(path)==='.html'?'text/html':'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end('Not Found')}
});
await new Promise(r=>server.listen(18766,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox']});
 for(const [name,width,height] of [['desktop',1200,900],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});const errors=[];const bad=[];page.on('pageerror',err=>errors.push(err.message));page.on('response',resp=>{if(resp.status()>=400)bad.push(resp.status()+' '+resp.url())});
 await page.goto('http://127.0.0.1:18766/',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.__ready,{timeout:10000});await page.waitForTimeout(800);
 const result=await page.evaluate(()=>{const room=document.querySelector('pirogovx-room-card');const sr=room.shadowRoot;return {graphs:sr.querySelectorAll('svg.graph').length,assets:[...document.querySelectorAll('pirogovx-device-card')].map(e=>({src:e.shadowRoot.querySelector('img')?.src,ready:e.shadowRoot.querySelector('img')?.naturalWidth})),curtains:sr.querySelector('img.deviceart')?.naturalWidth,camera:sr.querySelector('img[alt="Камера спальни"]')?.naturalWidth,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,innerWidth:window.innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}});
 assert.equal(result.graphs,3,name+' history graphs');assert.ok(result.assets.every(i=>i.ready>0),name+' icons load');assert.ok(result.curtains>0,name+' curtains art');assert.ok(result.camera>0,name+' camera image');assert.ok(result.overflow<=1,name+' horizontal overflow '+result.overflow);assert.deepEqual(errors,[],name+' js errors');assert.deepEqual(bad,[],name+' http errors');
 if(name==='desktop'){await page.locator('pirogovx-room-card').evaluate(el=>el.shadowRoot.querySelector('button[aria-label="Открыть шторы"]').click());assert.equal(await page.evaluate(()=>window.__actions.at(-1)?.service),'open_cover')}
 mkdirSync('docs/images',{recursive:true});await page.screenshot({path:'docs/images/'+name+'.png',fullPage:true});console.log('PASS',name,JSON.stringify(result));await page.close();
 }
}finally{await browser?.close();server.close()}


