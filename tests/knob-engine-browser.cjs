'use strict';
const checkIllustration = require('./check-illustration.cjs');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const directory = process.env.S55_SCREENSHOT_DIR;
const ids = ['02','03','04','10','13','14','19','24','26','28','29'];
const forbidden = /重力加速度|質量|ゲージ圧|絶対圧|MPa|\bN\b|ニュートン|相似|密度|模型の前提|事象の地平面|固有時間|揚力係数|統計的|対照群/;

async function verify(browser, width, height) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:true,
    isMobile:width===390, reducedMotion:width===1280?'no-preference':'reduce'});
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('console', m=>{if(m.type()==='error') errors.push(m.text())});
  page.on('request', r=>{if(/^https?:/.test(r.url()) && new URL(r.url()).origin!==new URL(url).origin) errors.push(r.url())});
  const $ = selector=>page.locator(selector);
  for (const no of ids) {
    const id = 's55-'+no;
    await page.goto(url+'#'+id, {waitUntil:'domcontentloaded'});
    await $('.k41-stage[data-topic="'+id+'"]').waitFor();
    const data = await page.evaluate(id=>{
      const a = items.find(t=>t.id===id);
      const {question, choices, correct, found, real, reasons, safety, alerts} = a.kid;
      const readings = a.values.map((_,i)=>S55_KNOB_ENGINE_041.read(a,i));
      return {question, choices, correct, found, real, reasons, safety, alerts, readings};
    }, id);
    const progress = ()=>page.evaluate(id=>S55_PROGRESS_038.get(id),id);
    assert.equal((await progress()).count,0);
    const checkLayout = async()=>{
      const problems = await page.evaluate(()=>{
        const problems = [];
        if (document.documentElement.scrollWidth>innerWidth+1) problems.push('horizontal overflow');
        for (const el of document.querySelectorAll('header a,main button,main summary,main input[type=range],main a')) {
          const box = el.getBoundingClientRect();
          if (box.width && (box.width<47.99 || box.height<47.99)) problems.push([el.outerHTML.slice(0,75),box.width,box.height]);
        }
        return problems;
      });
      assert.deepEqual(problems,[], id+' '+width+'px '+JSON.stringify(problems));
    };
    await checkLayout();
    for (const selector of ['.k41-scene','.k40-meters','.k40-ticks','#knob-040-slider','#knob-040-choices']) {
      const b = await $(selector).boundingBox();
      assert.ok(b && b.y>=0 && b.y+b.height<=height, id+' '+width+'px '+selector+' '+JSON.stringify(b));
    }
    assert.equal(await $('#knob-040-question').innerText(),data.question);
    assert.ok(await $('#knob-040-question').evaluate(el=>el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight)+1),id+' question wrap at '+width);
    assert.deepEqual(await $('#knob-040-choices button').allTextContents(),data.choices);
    if (data.safety) assert.equal(await $('.k41-safety').innerText(),data.safety);
    const ticks = $('.k40-ticks button');
    const earn = $('#progress-038-earn');
    await $('#knob-040-skip').tap();
    assert.equal((await progress()).predicted,false);
    await $('#knob-040-retry').tap();
    await $('#knob-040-choices button').nth(data.correct).tap();
    assert.equal((await progress()).count,0);
    const first = no==='14'?4:0;
    await ticks.nth(first).tap();
    await ticks.nth(first).tap();
    assert.equal((await progress()).count,1);
    assert.equal(await $('.k40-compare p').innerText(),'もう1つ ためそう');
    assert.ok(await earn.isDisabled());
    const diagrams = new Set();
    for (const i of (first===4?[4,3,2,1,0]:[0,1,2,3,4])) {
      await ticks.nth(i).tap();
      const d = data.readings[i];
      assert.equal(await $('.k40-setting output').innerText(),d.tick);
      assert.deepEqual(await $('.k40-meter strong').allTextContents(),d.meters.map(m=>m.text));
      assert.equal(await $('.k40-alert').isVisible(),!!data.alerts[i]);
      const bars = await $('.k40-track').evaluateAll(tracks=>tracks.map(t=>t.firstElementChild.getBoundingClientRect().width/t.getBoundingClientRect().width));
      if(width!==1280) bars.forEach((b,j)=>assert.ok(Math.abs(b-d.meters[j].value/d.meters[j].max)<0.001,id+' linear scale'));
      await checkIllustration($('.k41-scene'), no==='10'||no==='19');
      diagrams.add(await $('.k41-scene').innerHTML());
      if (data.alerts[i]) {
        assert.equal(await $('.k40-alert').innerText(),data.alerts[i]);
        if (directory && width===390) {
          fs.mkdirSync(directory,{recursive:true});
          await page.evaluate(()=>window.scrollTo(0,0));
          await page.screenshot({path:path.join(directory,id+'-'+i+'.png'), animations:'disabled'});
        }
      }
    }
    assert.equal(diagrams.size,5,id+' diagram changes on every step');
    assert.equal(await $('.k40-outcome b').innerText(),data.choices[data.correct]);
    assert.equal(await $('.k40-found p').innerText(),data.found);
    assert.equal(await $('.k40-clay').innerText(),data.real);
    await $('.k40-learn').tap();
    assert.deepEqual(await $('.k40-explain p').allTextContents(),data.reasons);
    assert.equal((await progress()).earned,false);
    await earn.tap();
    assert.equal((await progress()).earned,true);
    await $('#knob-040-notebook summary').tap();
    await $('#notebook-034-save').tap();
    assert.doesNotMatch(await $('main').innerText(),forbidden);
    await checkLayout();
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS: '+width+'px — 11 knob experiments, 55 readings, 12 alerts, predictions, safety, stamps and notebooks');
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.S55_CHROMIUM_EXECUTABLE || undefined});
  try {
    for (const [w,h] of [[390,844],[768,1024],[1280,800]]) await verify(browser,w,h);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
