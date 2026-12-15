/* S55_URL=http://127.0.0.1:4173/ node tests/notebook-export-browser.cjs */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
const normalize = value => String(value).replace(/\s+/g, ' ').trim();
const downloadDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 's55-notebook-export-'));
let downloads = 0;

async function noOverflow(page, label) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label + ': horizontal overflow');
}

async function home(page) {
  if (!(await page.locator('#cards').count())) await page.locator('header a[href="#home"]').click();
  await page.locator('#cards .card').first().waitFor();
}

async function openTopic(page, id) {
  await home(page);
  await page.locator('#cards a[href="#' + id + '"]').click();
  await page.locator('#notebook-034[data-topic="' + id + '"]').waitFor({ state: 'attached' });
  if (await page.locator('#knob-stage-040').count()) {
    await page.locator('.k40-ticks button[aria-pressed="true"]').click();
    await page.locator('#knob-040-notebook > summary').click();
  }
  await page.locator('#notebook-035-print').waitFor();
  assert.equal(await page.locator('#notebook-035-print-sheet').count(), 0, id + ': old print sheet must not leak into a new route');
}

async function disabled(page, expected) {
  for (const id of ['print', 'download']) {
    assert.equal(await page.locator('#notebook-035-' + id).isDisabled(), expected, id + ': correct empty-state availability');
  }
}

// Read expected metadata and observations from the original experiment DOM.
// Export modules and notebook state are deliberately not used as the oracle.
async function metadata(page) {
  return page.evaluate(() => {
    const text = node => node ? node.textContent.trim() : '';
    const panels = [...document.querySelector('main').children].filter(node => node.matches('section.panel'));
    const [prediction, experiment, reason] = panels;
    const numeric = Boolean(experiment.querySelector('#values'));
    return {
      id: document.querySelector('#notebook-034').dataset.topic,
      title: text(prediction.querySelector('h2')),
      limit: text(numeric ? reason.querySelector('.notice') : reason.querySelector('.notice').nextElementSibling),
      formula: numeric ? text(experiment.querySelector('details > p')) : '',
      sources: [...reason.querySelectorAll('ul a')].map(link => [text(link), link.href])
    };
  });
}

async function observation(page) {
  return page.evaluate(() => {
    const text = node => node.textContent.trim();
    const values = document.querySelector('#values');
    if (values) return {
      conditions: [[text(values.closest('section.panel').querySelector('h2')), text(values.querySelector('[aria-pressed="true"]'))]],
      rows: [...document.querySelectorAll('#results .row')].map(row => [text(row.querySelector('span')), text(row.querySelector('strong'))])
    };
    return {
      conditions: [...document.querySelectorAll('#axes .buttons')].map(group => [text(document.getElementById(group.getAttribute('aria-labelledby'))), text(group.querySelector('[aria-pressed="true"]'))]),
      rows: [...document.querySelectorAll('#visual-result .facts > div')].map(row => [text(row.querySelector('dt')), text(row.querySelector('dd'))])
    };
  });
}

// Compare exports from the child stage with the corresponding unconverted
// readings in a separate teacher tab, isolated from the child's session.
async function teacherMetadata({ page, teacher }) {
  const id = await page.locator('#knob-stage-040').getAttribute('data-topic');
  await teacher.goto(url + '#teachers/' + id, { waitUntil: 'domcontentloaded' });
  await teacher.locator('#labflow[data-topic="' + id + '"]').waitFor();
  const meta = await metadata(teacher);
  assert.equal(meta.id, id);
  assert.ok(meta.limit && meta.sources.length, id + ': reference metadata complete');
  if (await teacher.locator('#values').count()) assert.ok(meta.formula, id + ': numeric formula retained');
  return meta;
}

async function recordStage(session) {
  const meta = await teacherMetadata(session);
  const records = await recordConditions(session);
  return { meta, records };
}

async function recordConditions({ page, teacher }) {
  const result = [];
  const groups = teacher.locator('#axes .buttons');
  const lengths = await groups.evaluateAll(nodes => nodes.map(node => node.querySelectorAll('button').length));
  const controls = ['.k40-ticks', '.k42-switch', '.k43-third'].map(selector => page.locator(selector + ' button'));
  if (lengths.length) {
    // Speed, melt fraction and the new card are second in the model, first on the stage.
    const id = await page.locator('.k42-stage').getAttribute('data-topic');
    if (['s55-07', 's55-08', 's55-15'].includes(id)) [controls[0], controls[1]] = [controls[1], controls[0]];
    for (const [axis, length] of lengths.entries()) assert.equal(await controls[axis].count(), length);
  }
  // Sleep has just two states. Every other topic has at least three.
  const count = lengths.length ? Math.min(3, lengths.reduce((a, b) => a * b, 1)) : 3;
  for (let index = 0; index < count; index++) {
    if (!lengths.length) {
      await page.locator('.k40-ticks button').nth(index).click();
      await teacher.locator('#values button').nth(index).click();
    } else {
      let remainder = index;
      const choice = lengths.map(() => 0);
      for (let axis = lengths.length - 1; axis >= 0; axis--) {
        choice[axis] = remainder % lengths[axis];
        remainder = Math.floor(remainder / lengths[axis]);
      }
      // Vary every axis in the three available slots, including the 2×2×2 stages.
      if (index === 2) lengths.forEach((length, axis) => { choice[axis] = length - 1; });
      for (let axis = 0; axis < lengths.length; axis++) {
        await controls[axis].nth(choice[axis]).click();
        await groups.nth(axis).locator('button').nth(choice[axis]).click();
      }
    }
    result.push(await observation(teacher));
    await page.locator('#notebook-034-save').click();
  }
  assert.equal(await page.locator('.notebook034-card').count(), count, 'all selected conditions retained');
  return result;
}

function expectedFragments(meta, records, note) {
  return [meta.title, meta.id, note, meta.limit, meta.formula,
    ...meta.sources.flat(), ...records.flatMap(record => [...record.conditions.flat(), ...record.rows.flat()])].filter(Boolean);
}

async function downloadReport(page, meta, records, note) {
  const pending = page.waitForEvent('download');
  await page.locator('#notebook-035-download').click();
  const download = await pending;
  assert.equal(download.suggestedFilename(), 'moshimo-lab-' + meta.id + '-notebook.txt');
  const filename = path.join(downloadDirectory, String(++downloads) + '.txt');
  await download.saveAs(filename);
  assert.equal(await download.failure(), null, 'download completed');
  const bytes = fs.readFileSync(filename);
  assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'UTF-8 BOM for Japanese text editors');
  const report = bytes.subarray(3).toString('utf8');
  assert.ok(!report.includes('\ufffd'), 'Japanese text is valid UTF-8');
  assert.ok(report.endsWith('\n'), 'text report has a final newline');
  for (const fragment of expectedFragments(meta, records, note)) {
    assert.ok(report.includes(fragment), meta.id + ': text report retains ' + fragment.slice(0, 70));
  }
  return report;
}

async function printBehavior(page, behavior = 'events') {
  await page.evaluate(mode => {
    window.__s55ExportPrintLog = window.__s55ExportPrintLog || [];
    window.print = () => {
      if (mode === 'events') window.dispatchEvent(new Event('beforeprint'));
      const sheet = document.querySelector('#notebook-035-print-sheet');
      window.__s55ExportPrintLog.push({
        mode,
        printing: document.body.classList.contains('notebook035-printing'),
        sheets: document.querySelectorAll('#notebook-035-print-sheet').length,
        directChild: sheet?.parentElement === document.body,
        topic: sheet?.dataset.topic,
        text: sheet?.textContent
      });
      if (mode === 'throw') throw new Error('Test print dialog unavailable');
      if (mode === 'events') window.dispatchEvent(new Event('afterprint'));
    };
  }, behavior);
}

async function printReport(page, meta, records, note, behavior = 'events') {
  await printBehavior(page, behavior);
  const before = await page.evaluate(() => window.__s55ExportPrintLog.length);
  await page.locator('#notebook-035-print').click();
  const captures = await page.evaluate(() => window.__s55ExportPrintLog);
  assert.equal(captures.length, before + 1, 'one print request per click, without duplicate route listeners');
  const capture = captures.at(-1);
  assert.ok(capture.printing, 'print class applied before the dialog');
  assert.equal(capture.sheets, 1, 'one print sheet exists');
  assert.ok(capture.directChild, 'print sheet is a direct child of body');
  assert.equal(capture.topic, meta.id, 'print sheet is for the active topic');
  if (behavior === 'silent') {
    assert.equal(await page.evaluate(() => document.body.classList.contains('notebook035-printing')), true, 'asynchronous print dialogs keep print state until completion');
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  } else if (behavior === 'media') {
    assert.equal(await page.evaluate(() => matchMedia('print').matches), false, 'media transition starts in screen mode');
    await page.evaluate(() => {
      const query = matchMedia('print');
      const events = [];
      const observer = event => events.push(event.matches);
      query.addEventListener('change', observer);
      window.__s55ExportMediaProbe = { query, events, observer };
    });
    try {
      await page.emulateMedia({ media: 'print' });
      // A synchronous query.matches check does not mean the change event was
      // delivered. Wait for a separate observer before switching back, so the
      // two transitions cannot be coalesced into an unobserved print interval.
      await page.waitForFunction(() => window.__s55ExportMediaProbe.events.includes(true));
      await page.emulateMedia({ media: 'screen' });
      await page.waitForFunction(() => {
        const events = window.__s55ExportMediaProbe.events;
        const entered = events.indexOf(true);
        return entered >= 0 && events.slice(entered + 1).includes(false);
      });
      assert.deepEqual(await page.evaluate(() => window.__s55ExportMediaProbe.events), [true, false], 'print and screen change events were both delivered in order');
      await page.waitForFunction(() => !document.body.classList.contains('notebook035-printing'));
    } finally {
      await page.evaluate(() => {
        const probe = window.__s55ExportMediaProbe;
        probe.query.removeEventListener('change', probe.observer);
        delete window.__s55ExportMediaProbe;
      });
    }
  }
  assert.equal(await page.evaluate(() => document.body.classList.contains('notebook035-printing')), false, 'print state cleaned up after dialog returns');
  assert.ok(await page.locator('main').isVisible(), 'app remains visible after printing or cancellation');
  if (behavior === 'throw') return;

  const sheet = page.locator('#notebook-035-print-sheet');
  assert.equal(await sheet.isVisible(), false, 'print sheet is hidden during ordinary use');
  assert.equal(normalize(await sheet.locator('h1').textContent()), normalize(meta.title));
  assert.equal(await sheet.locator('.notebook035-print-record').count(), records.length);
  for (let index = 0; index < records.length; index++) {
    const card = sheet.locator('.notebook035-print-record').nth(index);
    for (const [selector, pairs] of [['.notebook035-print-conditions', records[index].conditions], ['.notebook035-print-results', records[index].rows]]) {
      const actual = await card.locator(selector + ' > div').evaluateAll(nodes => nodes.map(row => [row.querySelector('dt').textContent, row.querySelector('dd').textContent]));
      assert.deepEqual(actual.map(pair => pair.map(normalize)), pairs.map(pair => pair.map(normalize)), meta.id + ': printed labels and values exactly match the observed experiment');
    }
  }
  for (const fragment of expectedFragments(meta, records, note)) {
    assert.ok(capture.text.includes(fragment), meta.id + ': print sheet retains ' + fragment.slice(0, 70));
  }
  assert.equal(await sheet.locator('script, img, iframe, object, embed, [onerror]').count(), 0, 'user text did not become active HTML');
  assert.equal(await page.evaluate(() => typeof window.__s55ExportXss), 'undefined');
}

async function printLayout(page, meta, records, note, suffix = '') {
  const originalViewport = page.viewportSize();
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.evaluate(() => document.body.classList.add('notebook035-printing'));
  await page.emulateMedia({ media: 'print' });
  try {
    const sheet = page.locator('#notebook-035-print-sheet');
    assert.ok(await sheet.isVisible(), 'print media displays the notebook sheet');
    assert.equal(await page.locator('main').isVisible(), false, 'print media hides the app');
    assert.equal(await page.locator('body > header').isVisible(), false, 'print media hides the app header');
    await noOverflow(page, meta.id + ': A4 print media');
    const bounds = await sheet.boundingBox();
    assert.ok(bounds && bounds.x >= -1 && bounds.x + bounds.width <= 795, 'print sheet fits paper viewport');
    for (const fragment of expectedFragments(meta, records, note)) {
      assert.ok((await sheet.textContent()).includes(fragment), 'print layout retains complete content');
    }
    if (process.env.S55_SCREENSHOT_DIR) {
      const directory = path.resolve(process.env.S55_SCREENSHOT_DIR);
      fs.mkdirSync(directory, { recursive: true });
      const filename = 'notebook-print-' + meta.id + suffix;
      await page.pdf({ path: path.join(directory, filename + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
      // These fragments let the reviewer verify the long memo and final source
      // against pdftotext as well as visually checking pagination and fonts.
      fs.writeFileSync(path.join(directory, filename + '.expected.json'), JSON.stringify({
        topic: meta.id, title: meta.title, note, sources: meta.sources,
        finalSource: meta.sources.at(-1), records
      }, null, 2) + '\n');
    }
  } finally {
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => document.body.classList.remove('notebook035-printing'));
    await page.setViewportSize(originalViewport);
  }
}

async function browserContext(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, reducedMotion: 'reduce', acceptDownloads: true });
  const teacher = await context.newPage();
  const page = await context.newPage();
  const errors = [], failedAssets = [], externalRequests = [];
  const origin = new URL(url).origin;
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && response.url().includes('/assets/')) failedAssets.push(response.url());
  });
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) externalRequests.push(request.url());
  });
  await page.goto(url+'#home', { waitUntil: 'load' });
  const readStorage = () => page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  const initialStorage = await readStorage();
  return {
    page, teacher,
    async finish() {
      assert.deepEqual(errors, [], width + 'px: no unhandled browser errors');
      assert.deepEqual(failedAssets, [], width + 'px: no missing assets');
      assert.deepEqual(externalRequests, [], width + 'px: exporting does not send data outside the app');
      assert.deepEqual(await readStorage(), initialStorage, width + 'px: exporting does not write persistent browser storage');
      await context.close();
    }
  };
}

async function exportLifecycle(browser) {
  const session = await browserContext(browser, 390);
  const { page } = session;
  await openTopic(page, 's55-10');
  await disabled(page, true);
  const { meta: numericMeta, records: numericRecords } = await recordStage(session);
  const numericNote = '深さを変えると、水による圧力が変わった。\n<img src=x onerror="window.__s55ExportXss=1"> & <script>window.__s55ExportXss=1</script>';
  await page.locator('#notebook-034-note').fill(numericNote);
  await disabled(page, false);
  await downloadReport(page, numericMeta, numericRecords, numericNote);
  await printReport(page, numericMeta, numericRecords, numericNote);
  await printReport(page, numericMeta, numericRecords, numericNote);
  await printLayout(page, numericMeta, numericRecords, numericNote);
  await noOverflow(page, '390px export controls');

  await openTopic(page, 's55-20');
  await disabled(page, true);
  const qualitativeMeta = await teacherMetadata(session);
  const noteOnly = '星が見えないときの手がかりを、これから調べたい。';
  await page.locator('#notebook-034-note').fill(noteOnly);
  await disabled(page, false);
  await downloadReport(page, qualitativeMeta, [], noteOnly);
  await printReport(page, qualitativeMeta, [], noteOnly);
  await page.locator('#notebook-034-note').fill('');
  await disabled(page, true);
  const qualitativeRecords = await recordConditions(session);
  const qualitativeNote = '空の状態や場所を変えて、見える手がかりを比べた。';
  await page.locator('#notebook-034-note').fill(qualitativeNote);
  await downloadReport(page, qualitativeMeta, qualitativeRecords, qualitativeNote);
  await printReport(page, qualitativeMeta, qualitativeRecords, qualitativeNote);
  await printLayout(page, qualitativeMeta, qualitativeRecords, qualitativeNote);

  await openTopic(page, 's55-10');
  assert.equal(await page.locator('.notebook034-card').count(), 3, 'returning retains records for export');
  assert.equal(await page.locator('#notebook-034-note').inputValue(), numericNote, 'returning retains the note for export');
  await printReport(page, numericMeta, numericRecords, numericNote, 'silent');
  await printReport(page, numericMeta, numericRecords, numericNote, 'media');
  await printReport(page, numericMeta, numericRecords, numericNote, 'throw');
  await printReport(page, numericMeta, numericRecords, numericNote, 'events');
  await printBehavior(page, 'silent');
  await page.locator('#notebook-035-print').click();
  assert.ok(await page.evaluate(() => document.body.classList.contains('notebook035-printing')), 'pending print before navigation');
  await home(page);
  assert.equal(await page.locator('#notebook-035-print-sheet').count(), 0, 'returning home removes the old print sheet');
  assert.equal(await page.locator('#notebook-035-print').count(), 0, 'returning home removes old export controls');
  assert.equal(await page.evaluate(() => document.body.classList.contains('notebook035-printing')), false, 'returning home cleans pending print state');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  assert.equal(await page.evaluate(() => document.body.classList.contains('notebook035-printing')), false, 'disposed print listeners cannot affect home');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await openTopic(page, 's55-10');
  assert.equal(await page.locator('.notebook034-card').count(), 3, 'pending-print navigation preserves learner records');
  for (let index = 0; index < 3; index++) await page.locator('.notebook034-remove').first().click();
  await disabled(page, false); // A memo by itself is still exportable.
  await page.locator('#notebook-034-note').fill('');
  await disabled(page, true);
  const otherNumeric = ['s55-02', 's55-03', 's55-04', 's55-13', 's55-14', 's55-19', 's55-24', 's55-26', 's55-28', 's55-29'];
  const comparisons = [
    's55-05', 's55-07', 's55-08', 's55-09', 's55-11', 's55-21', 's55-22', 's55-23', 's55-25',
    's55-06', 's55-12', 's55-15', 's55-16', 's55-17', 's55-18', 's55-27', 's55-30'
  ]; // 20 was checked with the memo-only and three-record cases above.
  for (const id of [...otherNumeric, ...comparisons]) {
    await openTopic(page, id);
    await disabled(page, true);
    const { meta, records } = await recordStage(session);
    await downloadReport(page, meta, records, '');
    await printReport(page, meta, records, '');
  }
  console.log('PASS: 390px print and text exports match full model metadata and values for 11 numeric and 18 comparison stages');
  console.log('PASS: 390px UTF-8 downloads and print content, numeric/qualitative records, memo-only export, disabled states, safe text, repeated printing, cancellation/error cleanup and route retention');
  await session.finish();
}

async function responsiveAndLongReport(browser, width) {
  const session = await browserContext(browser, width);
  const { page } = session;
  await openTopic(page, 's55-28');
  await disabled(page, true);
  const { meta, records } = await recordStage(session);
  assert.ok(meta.sources.length >= 3, 'long-report fixture includes multiple sources');
  const tail = '【メモの末尾・ここまで記録】';
  const note = ('条件を一つずつ変えて、変わった結果と変わらない結果を比べた。\n'.repeat(40)).slice(0, 1000 - tail.length) + tail;
  assert.equal(note.length, 1000, 'long-report fixture reaches the note limit');
  await page.locator('#notebook-034-note').fill(note);
  assert.equal(await page.locator('#notebook-034-note').inputValue(), note, 'full-length memo retained');
  await disabled(page, false);
  for (const id of ['print', 'download']) {
    const button = page.locator('#notebook-035-' + id);
    assert.ok(await button.evaluate(node => node.getBoundingClientRect().height >= 48 && node.getBoundingClientRect().width >= 48), id + ': accessible target size at ' + width);
  }
  await noOverflow(page, width + 'px export controls and long content');
  if (width === 1440) {
    await downloadReport(page, meta, records, note);
    await printReport(page, meta, records, note);
    await printLayout(page, meta, records, note, '-long');
  }
  console.log('PASS: ' + width + 'px export controls, 1000-character memo and three-source fixture' + (width === 1440 ? ', complete long text report and A4 print layout' : ''));
  await session.finish();
}

async function run() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.S55_CHROMIUM_EXECUTABLE || undefined });
  try {
    await exportLifecycle(browser);
    for (const width of [320, 1440]) await responsiveAndLongReport(browser, width);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => fs.rmSync(downloadDirectory, { recursive: true, force: true }));
