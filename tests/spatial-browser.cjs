'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const topics = ['03','13','19','24','28'];
const errors = [];

async function verify(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  const requests = [];
  page.on('pageerror', error=>errors.push(error.message));
  page.on('response', r=>{
    if(!r.ok() && r.status()!==304) errors.push(r.url());
    if(r.url().includes('/spatial/')) requests.push(r.url());
  });
  const $ = selector=>page.locator(selector);
  const switchView = $('.s55-view-switch');
  const canvas = $('.s55-space canvas');
  const controls = $('.s55-angles button');
  const progress = ()=>page.evaluate(()=>S55_PROGRESS_038.get(location.hash.slice(1)));
  await page.goto(url+'#s55-01');
  assert.equal(await switchView.count(),0);
  for (const no of topics) {
    await page.goto(url+'#s55-'+no);
    await switchView.waitFor();
    if (no==='03') assert.equal(requests.length,0);
    const before = await progress();
    await switchView.tap();
    await canvas.waitFor();
    assert.ok(requests.some(x=>x.endsWith('/three.module.min.js')));
    const image = await canvas.screenshot();
    await controls.nth(0).tap();
    assert.ok(!image.equals(await canvas.screenshot()),no+' rotation');
    await controls.nth(3).tap();
    const b = await canvas.boundingBox();
    await page.mouse.move(b.x+100,b.y+120);
    await page.mouse.down();
    await page.mouse.move(b.x+160,b.y+120,{steps:3});
    await page.mouse.up();
    assert.ok(!image.equals(await canvas.screenshot()),no+' drag');
    await controls.nth(2).tap();
    assert.deepEqual(await progress(),before);
    const figures = new Set();
    for(let i=0;i<5;i++){
      await $('.k40-ticks button').nth(i).tap();
      const expected = await page.evaluate(i=>{
        const topic = items.find(t=>t.id===location.hash.slice(1));
        return S55_KNOB_ENGINE_041.read(topic,i).meters.map(m=>m.text);
      },i);
      assert.deepEqual(await $('.k40-meter strong').allTextContents(),expected);
      const name = await $('.s55-space').getAttribute('aria-label');
      for (const m of expected) assert.ok(name.includes(m));
      if(no==='24') assert.equal(name.includes('虹は見えない'),i===4);
      figures.add((await canvas.screenshot()).toString('base64'));
    }
    assert.equal(figures.size,5,no+' rendered conditions');
    assert.equal((await progress()).count,5);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await switchView.tap();
    await $('.k41-scene').first().waitFor();
    assert.equal(await canvas.count(),0);
    assert.equal((await progress()).count,5);
  }
  await switchView.tap();
  await canvas.waitFor();
  await canvas.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await page.getByText('3Dが使えないので、図でためそう。').waitFor();
  assert.equal(await $('.k41-scene').first().isVisible(),true);
  await page.close();
  console.log('PASS',width,'5 scenes, 25 conditions, controls, progress and context loss');
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.S55_CHROMIUM_EXECUTABLE||undefined,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    for(const size of [[390,844],[768,1024],[1280,800]]) await verify(browser,...size);
    const page = await browser.newPage();
    await page.route('**/spatial/**',route=>route.abort());
    await page.goto(url+'#s55-13');
    await page.locator('.s55-view-switch').click();
    await page.getByText('3Dが使えないので、図でためそう。').waitFor();
    await page.locator('.k40-ticks button').nth(2).click();
    assert.equal(await page.locator('.k40-alert').innerText(),'秒速 7.9km！');
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error);process.exitCode=1; });
