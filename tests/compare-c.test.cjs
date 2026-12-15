'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({document:{querySelector:()=>({})}});
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [,src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, {filename:src});
}
const inline = html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const {items, qualitative} = vm.runInContext(inline.slice(0, inline.indexOf('function route(){'))+';({items,qualitative});', ctx);
const {read} = ctx.S55_KNOB_ENGINE_041;

// The input axes below are in child-facing order. The card model stores the
// rule first. Each row tests the original key and the complete result table.
const cases = [
  ['06', [2,2,2], (i,j,k)=>i||j||k, 'これでは むずかしい！'],
  ['12', [2,2,2], (i,j)=>j===1, '何も 見えない！'],
  ['15', [4,2], (i,j)=>i===2 && j===1, 'まちがえた！'],
  ['16', [2], i=>i===0, 'ここでも 夢を見る！'],
  ['17', [3], i=>i===1, 'くすぐったく なった！'],
  ['18', [5], i=>i===2, '酸素が ふえた！'],
  ['20', [2,2,2], (i,j,k)=>i && j && k, 'まだ 手がかりがある！'],
  ['27', [3,2], ()=>false, '長い間で見ると ちがう！'],
  ['30', [4,2], (i,j)=>i===0 && j===1, '守る反応が 強い！']
];

function symbols(no, i, j, k) {
  switch (no) {
    case '06': return [i||j||k ? '×' : '○'];
    case '12': return [i||j ? '×' : '○']; // An out-of-focus image still carries light.
    case '15': return [[
      '▲ あたり','■ あたり','■ あたり','▲ あたり'
    ], [
      '▲ あたり','■ あたり','▲ はずれ','■ はずれ'
    ]][j].slice(i,i+1);
    case '16': return ['○','○'];
    case '17': return [['小','中','大'][i]];
    case '18': return [i<2 ? '少ない' : '多い'];
    case '20': return []; // The stage itself highlights the four cues.
    case '27': return [j === 0 ? 'まだ分からない' : ['ふえる','変わらない','へる'][i]];
    case '30': return [i===0 && j===1 ? '強い' : 'ふつう'];
  }
}

for (const [no, lengths, trigger, message] of cases) {
  test('s55-'+no+' — original keys and results, symbols, discovery and stamp',()=>{
    const item = items.find(a=>a.id==='s55-'+no);
    const {id,kid} = item;
    const [a,b=1,c=1] = lengths;
    assert.equal(kid.correct,item.correct);
    assert.equal(kid.reasons.length,3);
    assert.equal(read(item,kid.initial).alert,'');
    assert.equal(read(item,a),null);
    assert.equal(read(item,0,b),null);
    for(const k of [-1,c,0.5,NaN]) assert.equal(read(item,0,0,undefined,k),null);

    const keys = new Set();
    for(let i=0;i<a;i++) for(let j=0;j<b;j++) for(let k=0;k<c;k++) {
      const d = read(item,i,j,undefined,k);
      const original = no==='15' ? [j,i] : [i,j,k].slice(0,lengths.length);
      assert.deepEqual(Array.from(d.state),original);
      assert.deepEqual(d.model.rows,qualitative(item,...original).rows);
      keys.add(d.state.join(':'));
      assert.equal(d.alert,trigger(i,j,k) ? message : '');
      assert.deepEqual(Array.from(d.meters,m=>m.text),symbols(no,i,j,k));
      for (const meter of d.meters) {
        assert.equal(meter.value,undefined);
        assert.equal(meter.max,undefined);
      }
    }
    assert.equal(keys.size,a*b*c);
    assert.deepEqual(keys,new Set(ctx.S55_PROGRESS_038.conditionKeys(item)));
    const store = ctx.S55_PROGRESS_038.createStore([item]);
    const [first,second] = keys;
    assert.equal(store.get(id).count,0);
    assert.ok(store.observe(id,first));
    assert.equal(store.observe(id,first),false);
    assert.ok(store.observe(id,second));
    assert.equal(store.complete(id),false);
    assert.ok(store.predict(id,(kid.correct+1)%3));
    assert.equal(store.get(id).earned,false);
    assert.ok(store.complete(id));
  });
}

test('s55-27 — short observations are inconclusive, only a switch to long shows the alert',()=>{
  const item = items.find(a=>a.id==='s55-27');
  for (const [i,trend] of ['ふえる','変わらない','へる'].entries()) {
    const short = read(item,i,0);
    assert.equal(short.model.rows[2][1],'長期の変化はまだ分からない');
    assert.equal(short.meters[0].text,'まだ分からない');
    const long = read(item,i,1,short.state);
    assert.equal(long.meters[0].text,trend);
    assert.equal(long.alert,'長い間で見ると ちがう！');
    const back = read(item,i,0,long.state);
    assert.equal(back.meters[0].text,'まだ分からない');
    assert.equal(back.alert,'');
    for (const reading of [short,long]) {
      const period = reading.state[1];
      assert.equal(read(item,i,period,reading.state).alert,'');
      assert.equal(read(item,(i+1)%3,period,reading.state).alert,'');
    }
  }
});
