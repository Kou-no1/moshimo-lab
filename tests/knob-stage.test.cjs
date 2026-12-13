'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({ document: { querySelector: () => ({}) } });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
}
const inline = html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const item = vm.runInContext(inline.slice(0, inline.indexOf('function route(){')) +
  ";items.find(a => a.id === 's55-01');", ctx);
const { read } = ctx.S55_KNOB_STAGE_040;

test('the five knob positions map to height, mass, mass ratio, area ratio and bone load', () => {
  const expected = [
    [1, 1.5, 40, 1, 1, 1],
    [2, 3, 320, 8, 4, 2],
    [3, 4.5, 1080, 27, 9, 3],
    [5, 7.5, 5000, 125, 25, 5],
    [10, 15, 40000, 1000, 100, 10]
  ];
  assert.equal(item.values.length, expected.length);
  for (const [index, row] of expected.entries()) {
    const { r, height, mass, massRatio, area, load } = read(item, index);
    assert.deepEqual([r, height, mass, massRatio, area, load], row);
    assert.equal(mass, item.outputs[0][2](r));
    assert.equal(area, item.outputs[1][2](r));
  }
  for (const bad of [-1, 5, 0.5, NaN]) assert.equal(read(item, bad), null);
});

test('stage observations use the original multipliers, never position indices, as stamp keys', () => {
  const store = ctx.S55_PROGRESS_038.createStore([item]);
  const observe = index => store.observe(item.id, String(read(item, index).r));
  assert.equal(observe(4), true);
  assert.equal(observe(4), false);
  assert.equal(store.get(item.id).count, 1);
  assert.equal(observe(1), true);
  assert.deepEqual(Array.from(store.get(item.id).conditions), ['10', '2']);
  assert.equal(store.complete(item.id), false, 'skipping the prediction is not an answer');
  assert.equal(store.predict(item.id, 0), true, 'an incorrect prediction counts');
  assert.equal(store.get(item.id).earned, false, 'confirmation must be explicit');
  assert.equal(store.complete(item.id), true);
  assert.equal(store.complete(item.id), false);
});
