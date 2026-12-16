'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const checkIllustration = require('./check-illustration.cjs');
const directory = process.env.S55_SCREENSHOT_DIR;
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const forbidden = /重力加速度|質量|ゲージ圧|絶対圧|MPa|\bN\b|ニュートン|相似|密度|模型の前提|事象の地平面|固有時間|揚力係数|統計的|対照群/;
// Each [axis, option] is a tap. Repeat the first tap to test deduplication.
const discoveries = [
  ['06',[0,0],[2,1]], ['12',[0,0],[1,1]], ['15',[1,1],[0,2]],
  ['16',[0,1],[0,0]], ['17',[0,0],[0,1]], ['18',[0,0],[0,2]],
  ['20',[0,1],[1,1],[2,1]], ['27',[0,0],[1,1]], ['30',[0,0],[1,1]]
];

async function layout(page, id, initial=false) {
  const issues = await page.evaluate(initial=>{
    const list=[];
    if (document.documentElement.scrollWidth>innerWidth+1) list.push('horizontal overflow');
    for(const el of document.querySelectorAll('header a,main button,main a,main input[type=range],main summary')) {
      const b=el.getBoundingClientRect();
      if (b.width && (b.width<47.99 || b.height<47.99)) list.push([el.textContent,b.width,b.height]);
    }
    if (initial) {
      const q=document.querySelector('#knob-040-question');
      if (q.clientHeight>parseFloat(getComputedStyle(q).lineHeight)+1 || q.scrollWidth>q.clientWidth+1) list.push('question overflows');
      for (const el of document.querySelectorAll('.k42-scene,.k40-meter,.k40-knob,.k42-switch,.k43-third,#knob-040-choices,.k41-safety')) {
        const b=el.getBoundingClientRect();
        if (!b.width || !b.height || b.top<0 || b.bottom>innerHeight) list.push([el.className,b.top,b.bottom]);
      }
    }
    return list;
  },initial);
  assert.deepEqual(issues,[],id+' at '+page.viewportSize().width+'px '+JSON.stringify(issues));
}

async function check(browser,width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,
    isMobile:width===390,reducedMotion:width===1280?'no-preference':'reduce'});
  const errors = [];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  const $ = selector=>page.locator(selector);
  const scene=$('.k40-display .k42-scene');
  const flags=locator=>locator.evaluateAll(nodes=>nodes.map(el=>el.dataset.on));
  const groups=['.k40-ticks','.k42-switch','.k43-third'];
  const buttons=groups.map(s=>$(s+' button'));
  const alert=$('.k40-alert');
  let visited=0;
  for (const [no,first,...steps] of discoveries) {
    const id='s55-'+no;
    await page.goto(url+'#'+id,{waitUntil:'domcontentloaded',timeout:90000});
    await $('.k43-stage[data-topic="'+id+'"]').waitFor();
    const state=()=>page.evaluate(id=>S55_PROGRESS_038.get(id),id);
    const spec=await page.evaluate(id=>{
      const {title,kid}=items.find(t=>t.id===id);
      const {label,ticks,secondary,tertiary,question,choices,correct,safety,alert,found,reasons,real}=kid;
      return {title,question,choices,correct,safety,alert,found,reasons,real,axes:[{label,options:ticks},secondary,tertiary].filter(Boolean)};
    },id);
    assert.equal(await $('#knob-040-title').innerText(),spec.title);
    assert.equal(await $('#knob-040-question').innerText(),spec.question);
    assert.deepEqual(await $('#knob-040-choices button').allTextContents(),spec.choices);
    if(spec.safety) assert.equal(await $('.k41-safety').innerText(),spec.safety);
    assert.equal(await $('#knob-040-slider').count(),['06','12','16','20','30'].includes(no)?0:1);
    for(const [axis,{label,options}] of spec.axes.entries()){
      assert.equal(await $(groups[axis]).getAttribute('aria-label'),label);
      assert.deepEqual(await buttons[axis].allTextContents(),options);
    }
    await layout(page,id,true);
    assert.ok(await alert.isHidden());
    await $('#knob-040-skip').tap();
    assert.equal((await state()).predicted,false);
    await $('#knob-040-retry').tap();
    await $('#knob-040-choices button').nth(spec.correct).tap();
    assert.equal((await state()).count,0);
    const tap=([axis,option])=>buttons[axis].nth(option).tap();
    await tap(first);
    await tap(first);
    assert.equal((await state()).count,1);
    assert.equal(await $('.k40-compare p').innerText(),'もう1つ ためそう');
    assert.ok(await $('#progress-038-earn').isDisabled());
    for(const step of steps) await tap(step);
    assert.equal((await state()).count,steps.length+1);
    assert.equal(await alert.innerText(),spec.alert);
    assert.ok(await alert.isVisible());
    await layout(page,id);
    if(directory && width===390) {
      fs.mkdirSync(directory,{recursive:true});
      await page.evaluate(()=>window.scrollTo(0,0));
      await page.screenshot({path:path.join(directory,id+'.png'),animations:'disabled'});
    }
    assert.equal(await $('.k40-outcome b').innerText(),spec.choices[spec.correct]);
    assert.equal(await $('.k40-found p').innerText(),spec.found);
    assert.equal(await $('.k40-clay').innerText(),spec.real);
    await $('.k40-learn').tap();
    assert.deepEqual(await $('.k40-explain p').allTextContents(),spec.reasons);
    if(no==='27') assert.ok(await $('#progress-038-hint').isHidden());
    assert.equal((await state()).earned,false);
    await $('#progress-038-earn').tap();
    assert.ok((await state()).earned);
    await $('#knob-040-notebook summary').tap();
    if(no==='27') {
      assert.equal(await $('#progress-038-hint').innerText(),'スタンプゲット！');
      assert.ok(await $('.notebook034-empty').isHidden());
    }
    await $('#notebook-034-save').tap();
    const card=$('.notebook034-card');
    const selected=[await $('.k40-setting output').textContent(),
      ...await $('.k42-switch button[aria-pressed="true"],.k43-third button[aria-pressed="true"]').allTextContents()];
    assert.deepEqual(await card.locator('.notebook034-conditions dd').allTextContents(),selected);
    if(no==='20') assert.deepEqual(await flags(card.locator('.k42-record .k43-cues > span')),['false','false','false','true']);
    else assert.deepEqual(await card.locator('.notebook034-results dd').allTextContents(),await $('.k40-meter strong').allTextContents());
    assert.doesNotMatch(await $('main').innerText(),forbidden);
    await layout(page,id);

    let armReference;
    const [a,b=1,c=1]=spec.axes.map(axis=>axis.options.length);
    for(let k=0;k<c;k++){
      if(c>1) await buttons[2].nth(k).click();
      for(let j=0;j<b;j++){
        if(b>1) await buttons[1].nth(j).click();
        // 27 starts this loop on long. Returning to short must dismiss the alert.
        if(no==='27') assert.equal(await alert.isVisible(),j===1);
        for(let i=0;i<a;i++){
          await buttons[0].nth(i).click();
          const expected=await page.evaluate(({id,i,j,k})=>{
            const d=S55_KNOB_ENGINE_041.read(items.find(t=>t.id===id),i,j,undefined,k);
            return {key:d.state.join(':'),texts:d.meters.map(m=>m.text),alert:d.alert};
          },{id,i,j,k});
          assert.ok((await state()).conditions.includes(expected.key));
          assert.deepEqual(await $('.k40-meter strong').allTextContents(),expected.texts);
          assert.equal(await $('.k40-track:visible,.muscle032-bar,.plant037-signal').count(),0);
          assert.equal(await alert.isVisible(),Boolean(expected.alert));
          if(no==='27') {
            const result = j===0 ? 'まだ分からない' : ['ふえる','変わらない','へる'][i];
            assert.equal(await $('.k40-meter strong').innerText(),result);
            const period = j===0 ? '少しの間' : '長い間';
            assert.equal(await scene.locator('.k43-period').innerText(),period);
            assert.equal(await scene.locator('.k43-trend').innerText(),period+' '+result);
            assert.equal(await scene.locator('.muscle032-pair b').innerText(),['＞','＝','＜'][i]);
            const arm = scene.locator('.k43-arm');
            assert.ok(await arm.isVisible());
            const drawing = await arm.evaluate(svg=>[svg.outerHTML,svg.clientWidth,svg.clientHeight]);
            armReference ??= drawing;
            assert.deepEqual(drawing,armReference,'The arm must stay identical across all six conditions');
            assert.ok((await scene.getAttribute('aria-label')).includes('筋肉のたんぱく質'+result));
          }
          await checkIllustration(scene,['06','12','16','17','18'].includes(no));
          if(no==='06') assert.deepEqual(await flags(scene.locator('.k43-checks > span')),[!i,!j,!k].map(String));
          if(no==='12') {
            const focus=scene.locator('.k43-focus');
            assert.equal(await focus.getAttribute('data-signal'),String(!i&&!j));
            assert.equal(await focus.getAttribute('data-sharp'),String(!i&&!j&&!k));
          }
          if(no==='20') assert.deepEqual(await flags(scene.locator('.k43-cues > span')),[!i&&!j,!!i&&!j,!k,true].map(String));
          visited++;
        }
      }
    }
    assert.equal((await state()).count,(await state()).total);
    assert.deepEqual(await card.locator('.notebook034-conditions dd').allTextContents(),selected);
    if(no==='27') {
      await tap([1,0]);
      assert.ok(await alert.isHidden());
      assert.equal(await $('.k40-meter strong').innerText(),'まだ分からない');
      await $('#notebook-034-save').tap();
      await tap([1,1]);
      assert.equal(await $('.k40-meter strong').innerText(),'へる');
      assert.equal(await alert.innerText(),'長い間で見ると ちがう！');
      assert.ok(await alert.isVisible());
      await tap([1,0]);
      assert.ok(await alert.isHidden());
      assert.deepEqual(await card.locator('.notebook034-results dd').allTextContents(),['ふえる','まだ分からない']);
    }
    if(c>1) {
      await $('header a[href="#home"]').click();
      await $('#cards a[href="#'+id+'"]').click();
      for(const buttonsInGroup of buttons) assert.equal(await buttonsInGroup.last().getAttribute('aria-pressed'),'true');
    }
  }
  assert.equal(visited,56);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS: '+width+'px — C, 9 experiments, 56 comparisons, symbols, alerts, credits, stamp and notebook');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.S55_CHROMIUM_EXECUTABLE||undefined});
  try {for(const [w,h] of [[390,844],[768,1024],[1280,800]]) await check(browser,w,h)}
  finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
