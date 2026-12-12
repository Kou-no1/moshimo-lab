const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({document:{querySelector:()=>({})}});
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [,src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), context, {filename:src});
}
const inline = html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const {items,notebookSnapshot} = vm.runInContext(inline.slice(0,inline.indexOf('function route(){'))+';({items,notebookSnapshot});',context);
const {buildReport} = context.S55_NOTEBOOK_EXPORT_035;

test('all 28 topics export their original observations, assumptions and sources', () => {
  assert.equal(items.length,28);
  for (const item of items) {
    const condition=item.kind==='visual'?item.axes.map(()=>0):item.values[0];
    const record=notebookSnapshot(item,condition);
    const state={records:[record],note:'条件と結果を比べた。\nまだ確かめたいことも残った。'};
    const report=buildReport(item,state);
    for (const fragment of [item.id,item.title,item.limit,state.note,...item.sources.flat(),...record.conditions.flat(),...record.rows.flat()]) {
      assert.ok(report.includes(fragment),item.id+' must retain '+fragment.slice(0,50));
    }
    if (item.formula) assert.ok(report.includes(item.formula));
    else assert.ok(!report.includes('【式】'),'qualitative topics must not acquire an invented formula');
  }
});

test('report keeps all three records distinct and retains their units and order', () => {
  const item=items.find(x=>x.id==='s55-10');
  const records=[0,100,1000].map(value=>notebookSnapshot(item,value));
  const report=buildReport(item,{records,note:''});
  assert.ok(report.includes('（未記入）'));
  const sections=report.split(/【記録 [ABC]】/).slice(1);
  assert.equal(sections.length,3);
  records.forEach((record,index)=>{
    for (const [label,value] of [...record.conditions,...record.rows]) {
      assert.ok(sections[index].includes(label+'：'+value));
    }
  });
});

test('report preserves literal text, line breaks and the complete 1000-character note', () => {
  const item=items.find(x=>x.id==='s55-28');
  const prefix='<img src=x onerror=alert(1)>\n<&>"\'\n';
  const tail='【最後まで残った】';
  const note=prefix+'あ'.repeat(1000-prefix.length-tail.length)+tail;
  const state={records:[],note};
  const before=JSON.stringify({item,state});
  const a=buildReport(item,state), b=buildReport(item,state);
  assert.equal(a,b,'report is deterministic');
  assert.ok(a.includes(note));
  assert.ok(a.includes('（記録なし）'));
  assert.ok(a.endsWith('\n'));
  assert.equal(JSON.stringify({item,state}),before,'export must not mutate source data');
});

test('empty and missing state do not fabricate observations or throw', () => {
  const item=items.find(x=>x.id==='s55-20');
  for(const state of [null,undefined,{}, {records:[],note:'   '}]) {
    const report=buildReport(item,state);
    assert.ok(report.includes('（記録なし）'));
    assert.ok(report.includes('（未記入）'));
    assert.ok(!report.includes('【記録 A】'));
    assert.ok(report.includes(item.limit));
  }
});
