/* Run against an HTTP server: S55_URL=http://127.0.0.1:4173/ node tests/notebook-browser.cjs */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const normalize = value => String(value).replace(/\s+/g, ' ').trim();
const reflectionExample = '深くするほど、水による圧力が大きくなった。水面でも絶対圧は0ではなかった。';

async function savePreview(page, width, topic) {
  if (!process.env.S55_SCREENSHOT_DIR) return;
  const directory = path.resolve(process.env.S55_SCREENSHOT_DIR);
  fs.mkdirSync(directory, { recursive: true });
  await page.locator('#notebook-034').screenshot({
    path: path.join(directory, 'notebook-' + topic + '-' + width + '.png'),
    animations: 'disabled'
  });
}

async function noOverflow(page, label) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label + ': page overflows horizontally');
}

// Expected observations come from the experiment the learner can see, not from
// the notebook's state, its renderer, or a second copy of the scientific model.
async function observation(page) {
  return page.evaluate(() => {
    const text = node => node.textContent.trim();
    // The height notebook retains kilograms and the original unit spacing.
    if (document.querySelector('#knob-040-human')) {
      const ratio = node => text(node).replace(/倍$/, ' 倍');
      return {
        conditions: [[text(document.querySelector('.k40-setting label')), ratio(document.querySelector('.k40-setting output'))]],
        rows: [text(document.querySelector('.k40-kg')).split(/ (.+)/).slice(0,2),
          [text(document.querySelector('.k40-area span')), ratio(document.querySelector('#knob-040-area'))]]
      };
    }
    if (document.querySelector('#knob-stage-040')) {
      return {
        conditions: [[text(document.querySelector('.k40-setting label')), text(document.querySelector('.k40-setting output'))]],
        rows: [...document.querySelectorAll('.k40-meter')].map(meter => [text(meter.querySelector('span')), text(meter.querySelector('strong'))])
      };
    }
    const values = document.querySelector('#values');
    if (values) {
      return {
        conditions: [[text(values.closest('section.panel').querySelector('h2')), text(values.querySelector('[aria-pressed="true"]'))]],
        rows: [...document.querySelectorAll('#results .row')].map(row => [text(row.querySelector('span')), text(row.querySelector('strong'))])
      };
    }
    return {
      conditions: [...document.querySelectorAll('#axes .buttons')].map(group => [text(document.getElementById(group.getAttribute('aria-labelledby'))), text(group.querySelector('[aria-pressed="true"]'))]),
      rows: [...document.querySelectorAll('#visual-result .facts > div')].map(row => [text(row.querySelector('dt')), text(row.querySelector('dd'))])
    };
  });
}

async function matchesObservation(card, expected, label) {
  for (const [selector, pairs] of [['.notebook034-conditions', expected.conditions], ['.notebook034-results', expected.rows]]) {
    assert.ok(pairs.length > 0, label + ': expected observations are not empty');
    const actual = await card.locator(selector + ' > div').evaluateAll(nodes => nodes.map(row => [row.querySelector('dt').textContent, row.querySelector('dd').textContent]));
    assert.deepEqual(actual.map(pair => pair.map(normalize)), pairs.map(pair => pair.map(normalize)), label + ': exact displayed labels and values');
  }
}

async function home(page) {
  if (!(await page.locator('#cards').count())) await page.locator('header a[href="#home"]').click();
  await page.locator('#cards .card').first().waitFor();
}

async function openTopic(page, id) {
  await home(page);
  await page.locator('#cards a[href="#' + id + '"]').click();
  await page.locator('#notebook-034[data-topic="' + id + '"]').waitFor({ state: 'attached' });
  // The teacher model retains every technical row, including those that are
  // shown as a diagram on the child's comparison stage.
  if (await page.locator('.k42-stage').count()) {
    await page.locator('header a[href="#teachers"]').click();
    await page.locator('a[href="#teachers/' + id + '"]').click();
    await page.locator('#labflow[data-topic="' + id + '"]').waitFor();
  } else if (await page.locator('#knob-stage-040').count()) {
    await page.locator('.k40-ticks button[aria-pressed="true"]').click();
    await page.locator('#knob-040-notebook > summary').click();
  }
  await page.locator('#notebook-034').waitFor();
}

async function selectDifferentCondition(page) {
  const numeric = page.locator('#values button, .k40-ticks button');
  if (await numeric.count()) {
    await page.locator(':is(#values, .k40-ticks) button:not([aria-pressed="true"])').first().click();
  } else {
    await page.locator('#axes button:not([aria-pressed="true"])').first().click();
  }
}

async function chooseFirstConditions(page, count) {
  const numeric = page.locator('#values button, .k40-ticks button');
  if (await numeric.count()) {
    for (let i = 0; i < count; i++) {
      await numeric.nth(i).click();
      await page.locator('#notebook-034-save').click();
    }
    return;
  }
  const groups = page.locator('#axes .buttons');
  const lengths = await groups.evaluateAll(nodes => nodes.map(node => node.querySelectorAll('button').length));
  assert.ok(lengths.reduce((a, b) => a * b, 1) >= count, 'enough distinct qualitative conditions');
  for (let i = 0; i < count; i++) {
    let remainder = i;
    const combination = lengths.map(() => 0);
    for (let axis = lengths.length - 1; axis >= 0; axis--) {
      combination[axis] = remainder % lengths[axis];
      remainder = Math.floor(remainder / lengths[axis]);
    }
    for (let axis = 0; axis < lengths.length; axis++) {
      await groups.nth(axis).locator('button').nth(combination[axis]).click();
    }
    await page.locator('#notebook-034-save').click();
  }
}

async function browserContext(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [], failedAssets = [], thirdPartyRequests = [];
  const origin = new URL(url).origin;
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && response.url().includes('/assets/')) failedAssets.push(response.url());
  });
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) thirdPartyRequests.push(request.url());
  });
  await page.goto(url+'#home', { waitUntil: 'load' });
  const storage = () => page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  const initialStorage = await storage();
  return {
    context, page,
    async finish() {
      assert.deepEqual(errors, [], width + 'px: browser errors');
      assert.deepEqual(failedAssets, [], width + 'px: missing assets');
      assert.deepEqual(thirdPartyRequests, [], width + 'px: unexpected external requests');
      assert.deepEqual(await storage(), initialStorage, width + 'px: notebook must not write persistent storage');
      await context.close();
    }
  };
}

async function allTopicsAndLifecycle(browser) {
  const session = await browserContext(browser, 390);
  const { page } = session;
  const ids = await page.locator('#cards .card').evaluateAll(nodes => nodes.map(node => node.hash.slice(1)));
  assert.ok(ids.length > 0, 'published topics are available');
  assert.equal(new Set(ids).size, ids.length, 'published topic IDs are unique');
  let numeric = 0, qualitative = 0;
  for (const id of ids) {
    await openTopic(page, id);
    assert.equal(await page.locator('#notebook-034').count(), 1, id + ': exactly one notebook');
    assert.equal(await page.locator('#notebook-034-status').getAttribute('role'), 'status');
    assert.equal(await page.locator('#notebook-034-note').getAttribute('maxlength'), '1000');
    assert.ok(await page.locator('#notebook-034-note').evaluate(node => [...node.labels].some(label => label.textContent.trim())), id + ': note has a visible label');
    (await page.locator('#values, .k40-ticks').count()) ? numeric++ : qualitative++;
    const first = await observation(page);
    const cards = page.locator('.notebook034-card');
    assert.equal(await cards.count(), 0, id + ': fresh theme is empty');
    await page.locator('#notebook-034-save').click();
    assert.equal(await cards.count(), 1, id + ': first observation saved');
    await matchesObservation(cards.first(), first, id + ' first');
    await selectDifferentCondition(page);
    const second = await observation(page);
    assert.notDeepEqual(second.conditions, first.conditions, id + ': condition changed');
    await page.locator('#notebook-034-save').click();
    assert.equal(await cards.count(), 2, id + ': second condition saved separately');
    await matchesObservation(cards.nth(0), first, id + ' first remains unchanged');
    await matchesObservation(cards.nth(1), second, id + ' second');
    await noOverflow(page, id + ' at 390px');
  }
  assert.equal(numeric, 12);
  assert.equal(qualitative, 18);
  console.log('PASS: 390px notebook observations match ' + ids.length + ' published topics (' + numeric + ' numeric / ' + qualitative + ' qualitative), two conditions each');

  await page.reload({ waitUntil: 'load' });
  await openTopic(page, 's55-10');
  const cards = page.locator('.notebook034-card');
  const save = page.locator('#notebook-034-save');
  const note = page.locator('#notebook-034-note');
  assert.equal(await cards.count(), 0, 'reload clears observations');
  await page.locator('.k40-ticks button').nth(0).click();
  await save.focus();
  await page.keyboard.press('Enter');
  assert.equal(await cards.count(), 1, 'keyboard can save');
  assert.ok(await save.evaluate(node => node === document.activeElement), 'save keeps keyboard focus');
  const original = await cards.allTextContents();
  await save.click();
  assert.equal(await cards.count(), 1, 'same condition does not create a duplicate');
  assert.deepEqual(await cards.allTextContents(), original, 'same condition does not alter observations');
  await page.locator('.k40-ticks button').nth(1).click();
  await save.click();
  await page.locator('.k40-ticks button').nth(2).click();
  await save.click();
  assert.equal(await cards.count(), 3, 'three different conditions saved');
  const full = await cards.allTextContents();
  await page.locator('.k40-ticks button').nth(3).click();
  await save.click();
  assert.equal(await cards.count(), 3, 'fourth condition does not silently drop an observation');
  assert.deepEqual(await cards.allTextContents(), full, 'capacity preserves all observations');
  assert.ok(normalize(await page.locator('#notebook-034-status').innerText()), 'capacity has an accessible status message');
  await page.locator('.notebook034-remove').nth(1).focus();
  await page.keyboard.press('Enter');
  assert.equal(await cards.count(), 2, 'keyboard can remove a selected record');
  assert.ok(await page.evaluate(() => document.activeElement.matches('#notebook-034 button')), 'removal leaves keyboard focus in notebook');
  const replacement = await observation(page);
  await save.click();
  assert.equal(await cards.count(), 3, 'removal makes space for a new condition');
  await matchesObservation(cards.last(), replacement, 'new record after removal');
  await note.fill(reflectionExample);
  await savePreview(page, 390, 's55-10');
  const maliciousNote = '<img src=x onerror="window.__notebookXss=1"> & "気づいたこと"';
  await note.fill(maliciousNote);
  const savedCards = await cards.allTextContents();
  await home(page);
  await openTopic(page, 's55-20');
  assert.equal(await cards.count(), 0, 'another topic has its own observations');
  assert.equal(await note.inputValue(), '', 'another topic has its own note');
  await save.click();
  await note.fill('鳥の手がかりを比べた。');
  await openTopic(page, 's55-10');
  assert.deepEqual(await cards.allTextContents(), savedCards, 'returning to topic restores observations');
  assert.equal(await note.inputValue(), maliciousNote, 'returning to topic restores the exact note as text');
  assert.equal(await page.evaluate(() => typeof window.__notebookXss), 'undefined', 'note is not executable markup');
  assert.equal(await page.locator('#notebook-034 img').count(), 0, 'note did not insert HTML');
  await openTopic(page, 's55-20');
  assert.equal(await cards.count(), 1, 'second topic retains its own record');
  assert.equal(await note.inputValue(), '鳥の手がかりを比べた。', 'second topic retains its own note');
  await page.reload({ waitUntil: 'load' });
  await page.locator('#notebook-034').waitFor();
  assert.equal(await cards.count(), 0, 'refresh clears active topic records');
  assert.equal(await note.inputValue(), '', 'refresh clears active topic notes');
  await openTopic(page, 's55-10');
  assert.equal(await cards.count(), 0, 'refresh also clears other topic records');
  assert.equal(await note.inputValue(), '', 'refresh also clears other topic notes');
  console.log('PASS: keyboard, duplicate handling, capacity, explicit removal, navigation retention, topic isolation, text safety, refresh reset and no persistent storage');
  await session.finish();
}

async function responsive(browser, width) {
  const session = await browserContext(browser, width);
  const { page } = session;
  for (const id of ['s55-10', 's55-28', 's55-20']) {
    await openTopic(page, id);
    await chooseFirstConditions(page, 3);
    assert.equal(await page.locator('.notebook034-card').count(), 3, id + ': three cards at ' + width);
    await page.locator('#notebook-034-note').fill('長い観察メモ '.repeat(80) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.repeat(8));
    await noOverflow(page, id + ' at ' + width + 'px');
    const minSize = id === 's55-20' ? 44 : 48;
    assert.ok(await page.locator('#notebook-034-save, .notebook034-remove').evaluateAll((nodes, size) =>
      nodes.length === 4 && nodes.every(node => {
        const { width, height } = node.getBoundingClientRect();
        return width >= size && height >= size;
      }), minSize), id + ': save and remove targets are large enough');
    if (width === 1440 && id === 's55-10') {
      await page.locator('#notebook-034-note').fill(reflectionExample);
      await savePreview(page, width, id);
    }
  }
  console.log('PASS: ' + width + 'px three-record layout, long labels, numeric and qualitative observations, large controls');
  await session.finish();
}

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.S55_CHROMIUM_EXECUTABLE || undefined });
  try {
    await allTopicsAndLifecycle(browser);
    for (const width of [320, 768, 1440]) await responsive(browser, width);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
