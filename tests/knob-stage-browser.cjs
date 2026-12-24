/* Run with S55_URL pointing to the app without a fragment. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const directory = process.env.S55_SCREENSHOT_DIR;

async function checkFront(browser) {
  for (const width of [320,390]) {
    const page = await browser.newPage({viewport:{width,height:844}, reducedMotion:'no-preference'});
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
    for (const route of ['', '#s55-01']) {
      await page.goto(url+route);
      const box = selector => page.locator(selector).boundingBox();
      const human = () => box('#knob-040-human');
      const select = i => page.evaluate(i=>document.querySelectorAll('.k40-ticks button')[i].click(),i);
      const stage = await box('.k40-scene');
      const base = await human();
      const near = (a,b) => assert.ok(Math.abs(a-b)<.1, a+' vs '+b);
      const feet = rect => near(rect.y+rect.height,stage.y+stage.height*286/320);
      near(base.height,stage.height*24/320);
      assert.equal(await page.locator('.k40-school').count(),1);
      assert.equal(await page.locator('#k40-peer').count(),1);
      for (const [tick,ratio] of [[4,10],[0,1]]) {
        let last = (await human()).height;
        await select(tick);
        assert.ok(await page.locator('.k40-alert').isHidden());
        for (let n=1;n<=10;n++) {
          await page.clock.fastForward(50);
          const rect = await human();
          feet(rect);
          assert.equal(await page.locator('.k40-alert').isVisible(),tick===4 && n===10);
          assert.ok(tick ? rect.height>=last : rect.height<=last);
          assert.ok(rect.height>=base.height && rect.height<=stage.height*.75+.01);
          if (n===5) near(rect.height,stage.height*.4125);
          last = rect.height;
        }
        near(last,stage.height*.075*ratio);
        {
          const peer = await box('#k40-peer');
          feet(peer);
          near(peer.height,base.height);
          assert.ok(peer.x+peer.width < (await human()).x);
        }
      }
      for (const i of [4,0,4]) {
        await select(i);
        await page.clock.fastForward(90);
        assert.ok(await page.locator('.k40-alert').isHidden());
      }
      await page.clock.fastForward(400);
      assert.ok(await page.locator('.k40-alert').isHidden());
      await page.clock.fastForward(10);
      near((await human()).height,stage.height*.75);
      assert.ok(await page.locator('.k40-alert').isVisible());
      for (const i of [4,0,3,2]) {
        await select(i);
        await page.clock.fastForward(90);
      }
      await page.clock.fastForward(600);
      assert.ok(await page.locator('.k40-alert').isHidden());
      near((await human()).height,stage.height*.225);
      assert.equal(await page.locator('.k40-height').innerText(),'4.5 m');
      await page.emulateMedia({reducedMotion:'reduce'});
      await select(4);
      near((await human()).height,stage.height*.75);
      assert.ok(await page.locator('.k40-alert').isVisible());
      const warning = await box('.k40-alert');
      assert.ok(warning.x >= stage.x && warning.y >= stage.y &&
        warning.x+warning.width <= stage.x+stage.width &&
        warning.y+warning.height <= stage.y+stage.height*46/320);
      const heightLabel = await box('.k40-height');
      assert.ok(warning.x+warning.width <= heightLabel.x);
      assert.equal(await page.locator('.k40-peer-height').innerText(),'もと 1.5 m');
      await select(0);
      assert.ok(await page.locator('.k40-alert').isHidden());
      near((await human()).height,base.height);
      await page.emulateMedia({reducedMotion:'no-preference'});
    }
    for (const old of ['A','B']) {
      await page.goto(url+'?front='+old+'#s55-01');
      assert.equal(await page.locator('.k40-school').count(),1);
      assert.equal(await page.locator('#k40-peer').count(),1);
    }
    await page.close();
    console.log('PASS front C',width);
  }
}

async function check(browser, width, height) {
  const context = await browser.newContext({
    viewport: { width, height }, hasTouch: true, reducedMotion: width === 768 ? 'reduce' : 'no-preference',
    storageState: { cookies: [], origins: [{ origin: new URL(url).origin, localStorage: [{ name: 'legacy', value: 'keep' }] }] }
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(url).origin) errors.push(r.url());
  });
  const stage = page.locator('#knob-stage-040');
  const slider = page.locator('#knob-040-slider');
  const human = page.locator('#knob-040-human');
  const choices = page.locator('#knob-040-choices button');
  const reason = page.locator('#knob-040-reason > summary');
  const earn = page.locator('#progress-038-earn');
  const noOverflow = async () => assert.ok(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth + 1), width + 'px overflow at ' + page.url());
  const preview = async prefix => {
    if (!directory) return;
    fs.mkdirSync(directory, { recursive: true });
    // A reload can restore the previous scroll offset on taller tablet layouts.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(directory, prefix + width + '.png'), animations: 'disabled' });
  };
  const readings = () => Promise.all(['mass', 'area', 'load'].map(async key =>
    (await page.locator('#knob-040-' + key).innerText()).replace(/[\s,]/g, '')));
  const checkMeters = async (mass, area, load) => {
    const bars = await stage.locator('.k40-meters').evaluate(async meters => {
      await Promise.all(meters.getAnimations({ subtree: true }).map(animation => animation.finished));
      return ['mass', 'area', 'load'].map(key => {
        const track = meters.querySelector('.k40-' + key + ' .k40-track');
        return { key, full: track.getBoundingClientRect().width, fill: track.firstElementChild.getBoundingClientRect().width };
      });
    });
    // Compare rendered widths, including subpixel fills at 1×, to catch CSS minimums.
    const expected = { mass, area, load };
    for (const { key, full, fill } of bars) {
      assert.ok(full > 0 && Math.abs(fill - full * expected[key] / 100) < 0.02,
        width + 'px ' + key + ': expected ' + expected[key] + '%, got ' + (100 * fill / full) + '%');
    }
  };
  const checkFigure = async () => {
    const label = await stage.locator('.k40-height').boundingBox();
    const box = await human.boundingBox();
    const scene = await stage.locator('.k40-scene').boundingBox();
    // At 320px the badge edge rounds to the same pixel as the scene edge.
    const textTop = await stage.locator('.k40-height').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().top;
    });
    assert.ok(box.height > 0 && label.y >= scene.y - .5 && textTop >= scene.y && label.y + label.height <= box.y,
      'height label must neither clip nor cover the person at ' + width);
  };

  await page.goto(url+'#s55-01');
  await human.waitFor();
  assert.equal(await page.locator('#labflow').count(),0);
  await slider.press('ArrowRight');
  const bottom = page.locator('.k40-list-link');
  await bottom.tap();
  await page.locator('#cards').waitFor();
  await page.goBack();
  await human.waitFor();
  assert.equal(await slider.inputValue(),'1');
  await noOverflow();
  await page.goto(url);
  await page.reload();
  await stage.waitFor();
  assert.equal(await page.locator('.cinema-hero, #cards, #progress-038-home').count(), 0);
  assert.equal(await slider.inputValue(), '0');
  assert.equal(await choices.count(), 3);
  assert.deepEqual(await readings(), ['1倍', '1倍', '1倍']);
  assert.equal(await stage.locator('#knob-040-question').innerText(), '身長が2倍になると、重さは？');
  assert.deepEqual(await stage.locator('.k40-meter span').allTextContents(), ['重さ','骨の強さ','骨のつらさ']);
  assert.deepEqual(await stage.locator('.k40-meter').evaluateAll(nodes => nodes.map(n=>n.getAttribute('aria-label'))), ['重さ','骨の強さ','骨のつらさ']);
  assert.equal(await stage.locator('.k40-meter small').count(),0);
  await checkMeters(0.1, 0.1, 10);
  await checkFigure();
  assert.equal(await page.locator('header a').count(), 3);
  for (const control of [slider, ...await choices.all(), ...await page.locator('.k40-ticks button').all(),
    page.locator('#knob-040-skip'), ...await page.locator('header a').all()]) {
    const box = await control.boundingBox();
    assert.ok(box && box.width >= 48 && box.height >= 48 && box.y >= 0 && box.y + box.height <= height,
      width + 'px: visible touch target ' + control);
  }
  await noOverflow();
  await preview('stage-');

  // Both explicit skipping and going straight to the knob must leave prediction credit empty.
  if (width === 390) await page.locator('#knob-040-skip').tap();
  // At 2×, 3× and 5× the first two bars share a maximum of 1000, the last one 10.
  for (const proportions of [[0.8, 0.4, 20], [2.7, 0.9, 30], [12.5, 2.5, 50]]) {
    await slider.press('ArrowRight');
    if (proportions[0]===0.8) assert.equal(await stage.locator('.k40-compare p').innerText(),'次は10倍！');
    await checkMeters(...proportions);
  }
  await slider.press('End');
  await slider.press('Home');
  await reason.click();
  assert.ok(await earn.isDisabled());
  await page.locator('#knob-040-retry').click();
  await choices.first().click();
  assert.ok(await earn.isEnabled(), 'skipped predictions can be made later');
  await page.reload();
  await stage.waitFor();
  if (width === 390) {
    const box = await slider.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 24, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 24, y, {steps: 16});
    await page.mouse.up();
    assert.deepEqual(await readings(), ['1000倍', '100倍', '10倍']);
    assert.equal(await page.evaluate(() => S55_PROGRESS_038.get('s55-01').count), 1,
      'do not count positions traversed in a single drag');
    await page.reload();
    await stage.waitFor();
  }
  const base = await human.boundingBox();
  await choices.nth(1).tap(); // An incorrect prediction is a valid prediction.
  const track = await slider.boundingBox();
  await slider.tap({ position: { x: track.width - 4, y: track.height / 2 } });
  assert.deepEqual(await readings(), ['1000倍', '100倍', '10倍']);
  await stage.getByText('ささえきれない！', { exact: true }).waitFor({state:'visible'});
  assert.equal(await stage.locator('.k40-kg').innerText(), '重さ 40,000 kg');
  await checkMeters(100, 10, 100);
  await noOverflow();
  await checkFigure();
  await preview('stage-10x-');
  await page.waitForFunction(({ w, h }) => {
    const rect = document.querySelector('#knob-040-human').getBoundingClientRect();
    return Math.abs(rect.width - w * 10) < 1 && Math.abs(rect.height - h * 10) < 1;
  }, { w: base.width, h: base.height });

  await reason.click();
  assert.deepEqual(await page.locator('.k40-explain p').allTextContents(), [
    'たて・横・高さが、ぜんぶ2倍。重さは2×2×2＝8倍。',
    '骨の強さは、切り口の広さで決まる。2×2＝4倍だけ。',
    'だから大きくなるほど、骨がつらくなる。'
  ]);
  assert.equal(await stage.locator('.k40-compare p').innerText(),'次は2倍！');
  assert.equal(await page.locator('#progress-038-hint').innerText(),'次は2倍！');
  assert.ok(await earn.isDisabled(), 'the initial automatic 1x display does not count');
  await slider.tap({ position: { x: track.width / 4, y: track.height / 2 } });
  assert.deepEqual(await readings(), ['8倍', '4倍', '2倍']);
  assert.equal(await stage.locator('.k40-guess b').innerText(), '4倍');
  assert.equal(await stage.locator('.k40-outcome b').innerText(), '8倍');
  assert.ok(await page.getByText('長さが2倍なら、重さは8倍。', { exact: true }).isVisible());
  await reason.click();
  await stage.locator('.k40-learn').click();
  assert.ok(await earn.isEnabled(), 'opening the reason does not itself earn the stamp');
  await earn.click();
  assert.ok(await earn.isDisabled());
  await page.locator('#knob-040-notebook > summary').click();
  assert.equal(await page.locator('.notebook034-help').innerText(), '3つまで記録して、くらべよう。');
  assert.equal(await page.locator('.notebook034-privacy').innerText(), 'とじると消えるよ。');
  await page.locator('#notebook-034-save').click();
  const record = page.locator('.notebook034-card dd');
  assert.deepEqual(await record.allTextContents(), ['2 倍', '320 kg', '4 倍']);
  assert.deepEqual(await page.locator('#related-039 .related039-card').evaluateAll(links => links.map(a => a.hash)),
    ['#s55-05', '#s55-11', '#s55-27']);
  const muscle = page.locator('#related-039 a[href="#s55-27"]');
  assert.equal(await muscle.locator('img[loading="lazy"]').getAttribute('src'), 'assets/img/s55-27.webp');
  assert.equal(await muscle.locator('.lab-credit').textContent(), 'AI生成イメージ');
  await noOverflow();

  await page.locator('header a[href="#home"]').click();
  assert.equal(await page.locator('main .panel h2').first().innerText(), 'いま遊べる30の実験');
  assert.equal(await page.locator('#progress-038-total').innerText(), '★ 1 / 30 テーマ');
  assert.equal(await page.locator('#cards .card').count(), 30);
  await page.locator('#cards a[href="#s55-01"]').click();
  assert.equal(await page.locator('#progress-038-topic').getAttribute('data-earned'), 'true');
  assert.deepEqual(await record.allTextContents(), ['2 倍', '320 kg', '4 倍']);
  assert.equal(await stage.locator('.k40-guess b').innerText(), '4倍');
  assert.equal(await slider.inputValue(),'1');
  await bottom.tap();
  await page.locator('#cards').waitFor();
  await page.locator('header .lab-brand').click();
  await stage.waitFor();
  assert.equal(new URL(page.url()).hash, '');
  assert.equal(await choices.first().isVisible(), false, 'do not repeat the initial question');
  if (width === 390) {
    for (let i = 1; i <= 30; i++) {
      const id = 's55-' + String(i).padStart(2, '0');
      await page.goto(url + '#' + id);
      await page.locator('#knob-stage-040[data-topic="' + id + '"]').waitFor();
      await noOverflow();
    }
  }
  assert.deepEqual(await page.evaluate(() => [{ ...localStorage }, { ...sessionStorage }]), [{ legacy: 'keep' }, {}]);
  assert.deepEqual(errors, []);
  await context.close();
  console.log('PASS: ' + width + 'px stage, scale, predictions, stamps and navigation');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.S55_CHROMIUM_EXECUTABLE || undefined });
  try {
    await checkFront(browser);
    for (const [width, height] of [[320, 844], [390, 844], [768, 1024], [1280, 800]]) await check(browser, width, height);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
