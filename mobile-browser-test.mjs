import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const here=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(path.join(here,'index.html')).href);
 await page.locator('.game-card').first().waitFor();
 assert.equal(await page.locator('.game-card').count(),20);
 const overflows=()=>page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
 assert.equal(await overflows(),false);
 await page.locator('.game-card').nth(2).tap();
 await page.locator('#start-game').tap();
 assert.equal(await page.locator('.mobile-topbar').isVisible(),false);
 for(const size of [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932},{width:844,height:390},{width:667,height:375},{width:568,height:320}]){
  await page.setViewportSize(size);
  await page.waitForTimeout(80);
  const bounds=await page.locator('#screen-wrap').boundingBox();
  const pad=await page.locator('#game-stick').boundingBox();
  const btn=await page.locator('#game-actions button').first().boundingBox();
  for(const b of [bounds,pad,btn]){assert(b);assert(b.x>=-1&&b.x+b.width<=size.width+1);assert(b.y>=-1&&b.y+b.height<=size.height+1)}
  assert.equal(await overflows(),false);
  if(size.width>size.height){assert(pad.x+pad.width<=bounds.x+1);assert(btn.x>=bounds.x+bounds.width-1)}
  else assert(pad.y>=bounds.y+bounds.height-1);
 }
 await page.setViewportSize({width:390,height:844});
 const pad=await page.locator('#game-stick').boundingBox(),a=await page.locator('#game-actions button').first().boundingBox();
 // DevTools touch points produce independent real touch pointer events.
 const cdp=await page.context().newCDPSession(page);
 const x=pad.x+pad.width*.8,y=pad.y+pad.height*.5;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1},{x:a.x+a.width/2,y:a.y+a.height/2,id:2}]});
 await page.waitForTimeout(80);
 assert(await page.evaluate(()=>!!keys().right&&!!keys().a));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pad.x+pad.width*.2,y,id:1},{x:a.x+a.width/2,y:a.y+a.height/2,id:2}]});
 assert(await page.evaluate(()=>!!keys().left&&!keys().right&&!!keys().a));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.waitForTimeout(150);
 assert(await page.evaluate(()=>!keys().left&&!keys().a));
 await page.locator('#pause').tap();
 assert.equal(await page.locator('#resume').isVisible(),true);
 await page.locator('#resume').tap();
 await page.locator('#back-home').tap();
 assert.equal(await page.locator('.mobile-topbar').isVisible(),true);
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('retroverse-premium-v1')));
 assert.equal(progress.plays,1);
 // Verify progress persists after reloading the independent mobile entry.
 await page.reload();
 assert.equal(await page.locator('.game-card').count(),20);
 assert.equal(await page.locator('link[href="mobile.css"]').count(),1);
 assert.equal(await page.locator("#stat-plays").textContent(),"01");
 assert.deepEqual(errors,[]);
 console.log('PASS: Mobile Edition viewport fit, landscape, genuine multi-touch pointer events, navigation and persistent progress.');
}finally{await browser.close()}
