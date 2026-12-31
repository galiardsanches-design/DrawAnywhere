import c from '@sparticuz/chromium';import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';import path from 'path';
export const OUT=process.env.OUT||'/tmp/master-out';fs.mkdirSync(OUT,{recursive:true});
const R=path.join(import.meta.dirname,'..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
export async function start(o={}){const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(b)})}).listen(0);
const b=await chromium.launch({executablePath:await c.executablePath(),args:c.args});
const x=await b.newContext({viewport:{width:o.w||393,height:o.h||852},deviceScaleFactor:2,hasTouch:true,isMobile:true,colorScheme:o.dark?'dark':'light',timezoneId:'Asia/Almaty',locale:'ru-RU'});
const p=await x.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/favicon|404/.test(m.text())&&p.errs.push(m.text()));
p.setDefaultTimeout(4000);await p.goto(`http://127.0.0.1:${s.address().port}/index.html?now=${o.now||'2027-01-08T11:20'}`);await p.waitForTimeout(900);
const cdp=await x.newCDPSession(p);const te=(t,a)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:a});
const swipe=async(x0,y0,x1,y1,hold=0,n=8)=>{await te('touchStart',[{x:x0,y:y0}]);if(hold)await p.waitForTimeout(hold);for(let i=1;i<=n;i++){await te('touchMove',[{x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n}]);await p.waitForTimeout(16)}await te('touchEnd',[]);await p.waitForTimeout(420)};
return{p,b,swipe,shot:async n=>{await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${n}.png`})},a:async(s,n=0)=>{await p.locator(`[data-a="${s}"]`).nth(n).tap();await p.waitForTimeout(420)},end:async()=>{console.log('ошибок страницы:',p.errs.length,p.errs.slice(0,5));await b.close();s.close()}}}
