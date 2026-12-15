'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({document:{querySelector:()=>({})}});
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, {filename:src});
}
const inline = html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const items = vm.runInContext(inline.slice(0, inline.indexOf('function route(){'))+';items;', ctx);
const {read} = ctx.S55_KNOB_ENGINE_041;
const expected = {
  '02': [[5, '月なら 7.7m！', '1.3m', '7.7m']],
  '03': [[2, '重さ8倍なのに、2倍だけ！', '8倍', '2倍']],
  '04': [[384400, '38万kmが、たった1.3秒！', '1.28秒', '2.56秒']],
  '10': [[11000, '指先に 車1台分！', '1,128kg', '1,093倍']],
  '13': [[50, '秒速 7.9km！', '21.1分', '7.9km/s'], [100, 'ここで止まる！', '42.2分', '0km/s']],
  '14': [[1.1, 'たった18分！', '60分', '18分']],
  '19': [[100, '手の力 0！', '100kg分', '100kg分', '0kg分']],
  '24': [[45, '虹が見えない！', '45°', '0°']],
  '26': [[2, '重さは同じなのに 72kg！', '72.2kg', '60kg']],
  '28': [[100000, '地球 2周半！', '2.5周']],
  '29': [[75, '1日で 10万回こえ！', '4,500回', '108,000回']]
};

for (const [no, discoveries] of Object.entries(expected)) {
  const item = items.find(a=>a.id==='s55-'+no);
  test(item.id+' — original condition keys, linear meters and exact discovery labels', () => {
    const store = ctx.S55_PROGRESS_038.createStore([item]);
    const {kid, values, id} = item;
    assert.equal(kid.correct, item.correct);
    assert.equal(values.length, 5);
    assert.equal(kid.reasons.length, 3);
    assert.equal(read(item, kid.initial).alert, '');
    for (const invalid of [-1, 1.2, 5, NaN]) assert.equal(read(item, invalid), null);
    for (const [i, v] of values.entries()) {
      const d = read(item, i);
      assert.equal(d.value, v);
      const row = discoveries.find(([value])=>value===v);
      assert.equal(d.alert, row?.[1] || '');
      if (row) assert.deepEqual(Array.from(d.meters, m=>m.text), row.slice(2));
      const raw = item.outputs.map(o=>o[2](v));
      const converted = {
        '10': [raw[0]*1e6*0.0001/9.81, raw[1]*1e6/101325],
        '13': [raw[0],raw[2]], '14': raw.slice(0,2),
        '19': raw.map(n=>n/9.81), '26': [raw[1]/9.81,60],
        '28': [raw[2]], '29': raw.slice(1)
      }[no] || raw;
      assert.equal(d.meters.length, converted.length);
      d.meters.forEach(({value,max},j)=>{
        assert.ok(Math.abs(value-converted[j]) < 1e-8);
        assert.ok(value >= 0 && value <= max);
        if (!['10','13'].includes(no)) assert.equal(max, d.meters[0].max);
      });
    }
    assert.equal(store.get(id).count, 0);
    assert.ok(store.predict(id,(kid.correct+1)%3));
    assert.ok(store.observe(id,String(values[1])));
    assert.equal(store.observe(id,String(values[1])),false);
    assert.equal(store.complete(id),false);
    assert.ok(store.observe(id,String(values[4])));
    assert.equal(store.get(id).earned,false);
    assert.equal(store.complete(id),true);
  });
}
test('depth, scale, planet and assumed length conversions',()=>{
  const bars = (no,j)=>{
    const a=items.find(t=>t.id==='s55-'+no);
    return Array.from(a.values,(_,i)=>read(a,i).meters[j].text);
  };
  assert.deepEqual(bars('10',0),['0kg','1kg','10kg','103kg','1,128kg']);
  assert.deepEqual(bars('26',0),['47.8kg','53.9kg','60kg','66.1kg','72.2kg']);
  assert.deepEqual(bars('03',0),['0.125倍','1倍','3.375倍','8倍','27倍']);
  const a=items.find(t=>t.id==='s55-28');
  assert.equal(a.kid.choices[a.kid.correct],80000 / a.outputs[1][2]()+'周');
});
