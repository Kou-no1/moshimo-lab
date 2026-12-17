'use strict';
const checkIllustration = require('./check-illustration.cjs');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const directory = process.env.S55_SCREENSHOT_DIR;
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const forbidden = /重力加速度|質量|ゲージ圧|絶対圧|MPa|\bN\b|ニュートン|相似|密度|模型の前提|事象の地平面|固有時間|揚力係数|統計的|対照群/;
const cases = [
  ['05',0,1], ['07',2,2], ['08',1,4], ['09',1,2], ['11',2,1],
  ['21',0,2], ['22',0,1], ['23',1,3], ['25',1,1]
];

async function check(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,
    isMobile:width===390,reducedMotion:width===1280?'no-preference':'reduce'});
  const errors = [];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  const $ = selector=>page.locator(selector);
  const layout = async id=>{
    const issues = await page.evaluate(()=>{
      const list=[];
      if (document.documentElement.scrollWidth>innerWidth+1) list.push('horizontal overflow');
      for(const el of document.querySelectorAll('header a,main button,main a,main input[type=range],main summary')) {
        const b=el.getBoundingClientRect();
        if (b.width && (b.width<47.99 || b.height<47.99)) list.push([el.textContent,b.width,b.height]);
      }
      return list;
    });
    assert.deepEqual(issues,[],id+' at '+width+'px '+JSON.stringify(issues));
  };
  for(const [no,first,final] of cases) {
    const id='s55-'+no;
    await page.goto(url+'#'+id,{waitUntil:'domcontentloaded',timeout:90000});
    await $('.k42-stage[data-topic="'+id+'"]').waitFor();
    const state = ()=>page.evaluate(id=>S55_PROGRESS_038.get(id),id);
    const spec = await page.evaluate(id=>{
      const {label,question,choices,correct,reasons,found,safety,real,ticks,secondary,alert}=items.find(t=>t.id===id).kid;
      return {label,question,choices,correct,reasons,found,safety,real,ticks,secondary,alert};
    },id);
    const ticks=$('.k40-ticks button'), buttons=$('.k42-switch button');
    assert.deepEqual(await ticks.allTextContents(),spec.ticks);
    assert.deepEqual(await buttons.allTextContents(),spec.secondary?.options||[]);
    assert.equal(await $('#knob-040-slider').count(),no==='11'?0:1);
    assert.equal(await $('.k40-prompt-line b').innerText(),'予想しよう');
    assert.equal(await $('#knob-040-question').innerText(),spec.question);
    assert.deepEqual(await $('#knob-040-choices button').allTextContents(),spec.choices);
    assert.ok(await $('#knob-040-question').evaluate(el=>el.clientHeight<=parseFloat(getComputedStyle(el).lineHeight)+1),id+' question wraps at '+width);
    if(spec.safety) assert.equal(await $('.k41-safety').innerText(),spec.safety);
    await layout(id);
    for(const el of await $('.k42-scene,.k40-meter,.k40-knob,.k42-switch,#knob-040-choices,.k41-safety').all()){
      const b=await el.boundingBox();
      assert.ok(b && b.y>=0 && b.y+b.height<=height,id+' '+width+'px '+JSON.stringify(b));
    }
    assert.equal((await state()).count,0);
    assert.ok(await $('.k40-alert').isHidden());
    await $('#knob-040-skip').tap();
    assert.equal((await state()).predicted,false);
    await $('#knob-040-retry').tap();
    await $('#knob-040-choices button').nth(spec.correct).tap();
    const start = (spec.secondary?buttons:ticks).nth(first);
    await start.tap();
    await start.tap();
    assert.equal((await state()).count,1);
    assert.equal(await $('.k40-compare p').innerText(),'もう1つ ためそう');
    assert.ok(await $('#progress-038-earn').isDisabled());
    await ticks.nth(final).tap();
    assert.equal((await state()).count,2);
    assert.equal(await $('.k40-alert').innerText(),spec.alert);
    assert.ok(await $('.k40-alert').isVisible());
    await layout(id);
    if (directory && width===390) {
      fs.mkdirSync(directory,{recursive:true});
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(directory,id+'.png'),animations:'disabled'});
    }
    assert.equal(await $('.k40-found p').innerText(),spec.found);
    assert.equal(await $('.k40-clay').innerText(),spec.real);
    await $('.k40-learn').tap();
    assert.deepEqual(await $('.k40-explain p').allTextContents(),spec.reasons);
    assert.equal((await state()).earned,false);
    await $('#progress-038-earn').tap();
    assert.ok((await state()).earned);
    await $('#knob-040-notebook summary').tap();
    await $('#notebook-034-save').tap();
    const card = $('.notebook034-card');
    const conditions = [await $('.k40-setting output').textContent()];
    if(spec.secondary) conditions.push(spec.secondary.options[first]);
    assert.deepEqual(await card.locator('.notebook034-conditions dd').allTextContents(),conditions);
    if(no==='22'||no==='23') assert.ok(await card.locator('.k42-record').isVisible());
    else assert.deepEqual(await card.locator('.notebook034-results dd').allTextContents(),await $('.k40-meter strong').allTextContents());
    if(no==='22') await checkIllustration(card.locator('.k42-record'), true);
    assert.doesNotMatch(await $('main').innerText(),forbidden);
    await layout(id);
    // Visit all combinations, retaining the previous pair for the ranking reversal.
    for (let j=0;j<(spec.secondary?.options.length||1);j++) {
      if (spec.secondary) await buttons.nth(j).click();
      for(let i=0;i<spec.ticks.length;i++){
        await ticks.nth(i).click();
        const expected=await page.evaluate(({id,i,j})=>{
          const d=S55_KNOB_ENGINE_041.read(items.find(t=>t.id===id),i,j);
          return {key:d.state.join(':'),bars:d.meters.map(m=>m.max?100*m.value/m.max:null),
            texts:d.meters.map(m=>m.text),alert:d.alert};
        },{id,i,j});
        const illustrated = ['05','07','21'].includes(no) || (no==='22' && i===1 && j===0);
        await checkIllustration($('.k40-display .k42-scene'), illustrated);
        if(no==='21') assert.ok(await $('.k40-display .k42-scene').evaluate(scene=>
          scene.style.getPropertyValue('--photo').includes(pictures['s55-21'])));
        if(no==='22' && illustrated) await $('.k40-display .k42-scene').evaluate(async scene=>{
          const image=new Image();
          image.src=scene.style.getPropertyValue('--photo').split('"')[1];
          await image.decode();
          if(image.src!==new URL('assets/img/s55-22.webp',document.baseURI).href) throw Error('wrong ISS photo');
        });
        if(no==='11'){
          const names=['小さい虫（2g）','ハムスターくらい（200g）','大きな犬くらい（20kg）'];
          const pair=[[0,1],[1,2],[0,2]][j].map(k=>names[k]);
          const winner=pair[1-i];
          assert.deepEqual(await buttons.allTextContents(),['虫とハムスター','ハムスターと犬','虫と犬']);
          assert.deepEqual(await $('.k42-ranking b').allTextContents(),names);
          assert.deepEqual(await $('.k42-ranking [data-selected=true] b').allTextContents(),pair);
          assert.deepEqual(await $('.k42-ranking strong ~ b').allTextContents(),[winner]);
          assert.deepEqual(await $('.k40-meter span').allTextContents(),pair.map(n=>n+(n===winner?' 1位':'')));
          assert.equal(await $('.k42-fiction').innerText(),'数字は くらべるための仮の数');
          assert.ok(await $('.k42-ranking').evaluate(root=>{
            const box=root.getBoundingClientRect();
            return [...root.querySelectorAll('strong,b,svg')].every(el=>{
              const r=el.getBoundingClientRect();
              return r.width>0 && r.height>0 && r.top>=box.top && r.bottom<=box.bottom &&
                r.left>=box.left && r.right<=box.right;
            });
          }), 's55-11 names, drawings and rank fit the stage at '+width);
        }
        if(no==='25'){
          const labels=await $('.flight-model text').evaluateAll(nodes=>nodes.map(n=>n.firstChild.textContent));
          assert.deepEqual(labels,['持ち上げる力','重さ','進む力','空気が止める力']);
        }
        assert.ok((await state()).conditions.includes(expected.key));
        const values=await $('.k40-meter strong').allTextContents();
        assert.deepEqual(values,expected.texts);
        if(no==='21') assert.equal(values[1],[['○','○'],['○','△'],['×','×']][i][j]);
        if(no!=='11') assert.equal(await $('.k40-alert').isVisible(),Boolean(expected.alert));
        const bars=await $('.k40-track').evaluateAll(tracks=>tracks.map(t=>t.hidden?null:parseFloat(t.firstElementChild.style.width)));
        bars.forEach((v,k)=>assert.ok(v===null?expected.bars[k]===null:Math.abs(v-expected.bars[k])<0.001));
      }
    }
    assert.equal((await state()).count,(await state()).total);
    if(no==='21'){
      await $('header a[href="#teachers"]').click();
      const d=$('details[data-teacher="s55-21"][open]');
      assert.ok((await d.innerText()).includes('○△×は見え方の目安で、視力の測定値ではない'));
    }
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS: '+width+'px — B, 9 experiments, 63 comparisons, alerts, stamp and notebook');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.S55_CHROMIUM_EXECUTABLE||undefined});
  try {for(const [w,h] of [[390,844],[768,1024],[1280,800]]) await check(browser,w,h)}
  finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
