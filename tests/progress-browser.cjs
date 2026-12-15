/* Browser lifecycle and accessibility checks for the session-only discovery stamps. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const url=process.env.S55_URL||'http://127.0.0.1:4173/';
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.S55_CHROMIUM_EXECUTABLE||undefined});
 try{
  for(const width of [320,390,768,1440]){
   const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[],external=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
   await page.goto(url+'#home',{waitUntil:'load'});
   const storage=()=>page.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}));
   const originalStorage=await storage();
   const home=async()=>{await page.locator('header a[href="#home"]').click();await page.locator('#progress-038-total').waitFor();};
   const topic=async id=>{await page.locator('#cards a[href="#'+id+'"]').click();await page.locator('#progress-038-topic').waitFor({state:'attached'});};
   const mark=id=>page.locator('#cards a[href="#'+id+'"] .progress038-card-mark');
   const state=()=>page.locator('#progress-038-topic').getAttribute('data-earned');
   const done=()=>page.locator('.progress038-step[data-done="true"]').count();
   const earn=page.locator('#progress-038-earn');
   const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow at '+width);
   assert.equal(await page.locator('#progress-038-total').innerText(),'★ 0 / 30 テーマ');
   assert.equal(await page.locator('.progress038-card-mark[data-state="new"]').count(),30);
   await noOverflow();
   await topic('s55-29');
   assert.equal(await done(),0);
   assert.ok(await earn.isDisabled());
   await page.locator('.k40-ticks button').nth(0).click();
   await page.locator('.k40-ticks button').nth(0).click();
   assert.equal(await page.evaluate(()=>S55_PROGRESS_038.get('s55-29').count),1);
   await page.locator('#knob-040-reason > summary').click();
   assert.deepEqual(await page.locator('.progress038-step strong').allTextContents(),['予想する','ためす','理由を読む']);
   const hint=page.locator('#progress-038-hint');
   assert.equal(await hint.innerText(),'まず予想しよう。まちがえてもOK。');
   assert.equal(await done(),0);
   await page.locator('#knob-040-retry').click();
   await page.locator('#knob-040-choices button').first().click(); // intentionally incorrect
   assert.equal(await hint.innerText(),'もう1つ ためそう');
   assert.equal(await done(),1);assert.ok(await earn.isDisabled());
   await page.locator('.k40-ticks button').nth(1).click();
   assert.equal(await done(),2);assert.ok(await earn.isEnabled());
   assert.equal(await state(),'false');
   await page.locator('#knob-040-reason > summary').click();
   await page.locator('.k40-learn').click();
   assert.ok(await earn.isVisible());
   assert.equal(await state(),'false','scrolling to reason alone does not award a stamp');
   assert.ok(await earn.evaluate(n=>n.getBoundingClientRect().height>=48));
   assert.equal(await hint.innerText(),'読んだら押そう。');
   assert.equal(await earn.innerText(),'読んだ！ スタンプをもらう');
   await earn.focus();await page.keyboard.press('Enter');
   assert.equal(await hint.innerText(),'スタンプゲット！ まだためせるよ。');
   assert.equal(await done(),3);assert.equal(await state(),'true');assert.ok(await earn.isDisabled());
   await page.locator('.k40-ticks button').nth(2).click();
   assert.equal(await state(),'true');
   if(process.env.S55_SCREENSHOT_DIR&&width===390){
    fs.mkdirSync(process.env.S55_SCREENSHOT_DIR,{recursive:true});
    await page.locator('#progress-038-topic').screenshot({path:path.join(process.env.S55_SCREENSHOT_DIR,'progress-topic-390.png'),animations:'disabled'});
   }
   await noOverflow();await home();
   assert.equal(await page.locator('#progress-038-total').innerText(),'★ 1 / 30 テーマ');
   assert.equal(await mark('s55-29').getAttribute('data-state'),'earned');
   assert.equal(await page.locator('.progress038-group[data-category="body"] strong').innerText(),'1 / 9');
   await page.locator('button[data-filter="category"][data-value="body"]').click();
   assert.equal(await mark('s55-29').getAttribute('data-state'),'earned');
   await page.locator('#topic-reset').click();
   await topic('s55-30');
   assert.equal(await done(),0);
   await page.locator('#knob-040-choices button').first().click();
   await page.locator('.k40-ticks button').first().click();
   await page.locator('.k42-switch button').last().click();
   assert.equal(await done(),2);
   await home();
   assert.equal(await mark('s55-30').getAttribute('data-state'),'started');
   assert.equal(await page.locator('#progress-038-total').innerText(),'★ 1 / 30 テーマ');
   assert.ok((await page.locator('#progress-038-ongoing').innerText()).includes('体験中 1'));
   await topic('s55-30');assert.equal(await done(),2);assert.equal(await state(),'false');
   await page.locator('.k40-learn').click();
   await earn.click();assert.equal(await state(),'true');
   await home();assert.equal(await page.locator('#progress-038-total').innerText(),'★ 2 / 30 テーマ');
   assert.equal(await page.locator('.progress038-group[data-category="life"] strong').innerText(),'1 / 7');
   if(process.env.S55_SCREENSHOT_DIR&&(width===390||width===1440)){
    fs.mkdirSync(process.env.S55_SCREENSHOT_DIR,{recursive:true});
    await page.locator('#progress-038-home').screenshot({path:path.join(process.env.S55_SCREENSHOT_DIR,'progress-home-'+width+'.png'),animations:'disabled'});
   }
   await noOverflow();await page.reload({waitUntil:'load'});
   assert.equal(await page.locator('#progress-038-total').innerText(),'★ 0 / 30 テーマ');
   assert.equal(await page.locator('.progress038-card-mark[data-state="new"]').count(),30);
   assert.deepEqual(await storage(),originalStorage);
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   console.log('PASS: '+width+'px stamps, distinct conditions, wrong prediction accepted, explicit award, category count, route retention, reset, no storage or external transfer');
   await context.close();
  }
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
