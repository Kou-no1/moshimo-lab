/* Related navigation and state retention in the actual published app. */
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
   const page=await context.newPage(),errors=[],failed=[],external=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))failed.push(r.url());});
   page.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
   await page.goto(url+'#list',{waitUntil:'load'});
   const loaded=await page.locator('#cards .card').evaluateAll(async cards=>{
     const ids=new Set();
     for(const card of cards){
       const img=card.querySelector('img'), label=card.querySelector('.lab-credit');
       img.scrollIntoView({block:'center'});
       await img.decode();
       const a=img.getBoundingClientRect(), b=label.getBoundingClientRect();
       if(img.getAttribute('src')==='assets/img/'+card.hash.slice(1)+'.webp' && img.loading==='lazy' && img.alt && img.naturalWidth && label.innerText==='AI生成イメージ' &&
          b.width && b.top>=a.top && b.left>=a.left && b.bottom<=a.bottom && b.right<=a.right) ids.add(card.hash);
     }
     return ids.size;
   });
   assert.equal(loaded,30,'all list images decode with a credit inside the picture');
   await page.goto(url+'#home',{waitUntil:'load'});
   const storage=()=>page.evaluate(()=>({local:{...localStorage},session:{...sessionStorage}}));
   const initial=await storage();
   const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
   const bottomLink=page.locator('.k40-more > .k40-list-link:last-child');
   const links=()=>page.locator('#related-039 .related039-card');
   const waitTopic=async id=>{
    const view='#knob-stage-040';
    await page.locator(view+'[data-topic="'+id+'"]').waitFor();
    await page.locator('#related-039[data-topic="'+id+'"]').waitFor({state:'attached'});
   };
   await page.locator('#cards a[href="#s55-29"]').click();await waitTopic('s55-29');
   assert.equal(await links().count(),3);
   await page.locator('#knob-040-choices button').first().click();
   await page.locator('.k40-ticks button').first().click();
   await page.locator('#knob-040-notebook > summary').click();
   await page.locator('#notebook-034-save').click();
   await page.locator('.k40-ticks button').nth(1).click();await page.locator('#notebook-034-save').click();
   await page.locator('#notebook-034-note').fill('心臓の回数を比べた。');
   await page.locator('.k40-learn').click();
   await page.locator('#progress-038-earn').click();
   const before=await page.locator('.notebook034-card').allTextContents();
   const target=links().first();
   assert.equal(await target.getAttribute('href'),'#s55-28');
   assert.ok(await target.evaluate(n=>n.getBoundingClientRect().height>=48));
   assert.ok(await target.locator('.related039-question').innerText());
   await noOverflow();
   if(process.env.S55_SCREENSHOT_DIR&&(width===390||width===1440)){
    fs.mkdirSync(process.env.S55_SCREENSHOT_DIR,{recursive:true});
    await page.locator('#related-039').screenshot({path:path.join(process.env.S55_SCREENSHOT_DIR,'related-'+width+'.png'),animations:'disabled'});
   }
   await target.focus();await page.keyboard.press('Enter');await waitTopic('s55-28');
   assert.equal(await page.locator('#knob-040-title').innerText(),'人間の血管を全部つなげたら？');
   await page.locator('.k40-ticks button').first().click();
   assert.equal(await page.locator('.notebook034-card').count(),0);
   assert.equal(await page.locator('#notebook-034-note').inputValue(),'');
   assert.equal(await page.locator('#progress-038-topic').getAttribute('data-earned'),'false');
   assert.equal(await page.locator('#related-039 a[href="#s55-29"] .progress038-card-mark').getAttribute('data-state'),'earned');
   await noOverflow();
   await page.locator('#related-039 a[href="#s55-29"]').click();await waitTopic('s55-29');
   assert.deepEqual(await page.locator('.notebook034-card').allTextContents(),before);
   assert.equal(await page.locator('#notebook-034-note').inputValue(),'心臓の回数を比べた。');
   assert.equal(await page.locator('#progress-038-topic').getAttribute('data-earned'),'true');
   await page.goBack();await waitTopic('s55-28');
   await page.goBack();await waitTopic('s55-29');
   assert.deepEqual(await page.locator('.notebook034-card').allTextContents(),before);
   assert.equal(await bottomLink.innerText(),'ほかのもしも');
   assert.equal(await bottomLink.getAttribute('href'),'#home');
   assert.ok(await bottomLink.evaluate(link=>link.getBoundingClientRect().height>=48 &&
     link.getBoundingClientRect().top>=document.querySelector('#related-039').getBoundingClientRect().bottom));
   await bottomLink.focus();await page.keyboard.press('Enter');
   await page.locator('#progress-038-total').waitFor();
   assert.equal(await page.locator('#cards .card').count(),30);
   assert.equal(await page.locator('#progress-038-total').innerText(),'★ 1 / 30 テーマ');
   assert.equal(await page.locator('#related-039').count(),0);
   await page.locator('#cards a[href="#s55-11"]').click();await waitTopic('s55-11');
   await page.locator('.k42-switch button').last().click();
   await page.locator('.k40-ticks button').last().click();
   const human=page.locator('#related-039 a[href="#s55-01"]');
   assert.equal(await human.locator('.related039-question').textContent(),'身長が2倍になると、重さは？');
   await human.click();await waitTopic('s55-01');
   await page.locator('#knob-040-slider').press('ArrowRight');
   assert.ok(await bottomLink.isVisible());
   await noOverflow();
   await page.goBack();await waitTopic('s55-11');
   for(const selector of ['.k40-ticks','.k42-switch']){
    assert.equal(await page.locator(selector+' button').last().getAttribute('aria-pressed'),'true');
   }
   await page.locator('header a[href="#home"]').click();await page.locator('#topic-count').waitFor();
   await page.locator('button[data-filter="category"][data-value="life"]').click();
   await page.locator('#cards a[href="#s55-30"]').click();await waitTopic('s55-30');
   await page.locator('.k40-ticks button').first().click();
   await page.locator('#related-039 a[href="#s55-17"]').click();await waitTopic('s55-17');
   await page.locator('.k40-ticks button').first().click();
   await bottomLink.click();await page.locator('#topic-count').waitFor();
   assert.equal(await page.locator('#topic-count').innerText(),'7 / 30 件の実験');
   assert.equal(await page.locator('button[data-filter="category"][data-value="life"]').getAttribute('aria-pressed'),'true');
   await noOverflow();assert.deepEqual(await storage(),initial);
   assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[]);
   await context.close();
   console.log('PASS: '+width+'px related links, keyboard, state retention, back navigation, filters, no overflow, no external requests');
  }
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
