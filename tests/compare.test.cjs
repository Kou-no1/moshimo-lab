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
const cases = [
  ['05',5, i=>i===1, '重さは 1000分の1！'],
  ['07',9, (i,j)=>i===2 && j===2, '体より大きい！ でも…'],
  ['08',10,(i,j)=>i===4 && j===1, 'ほとんど 変わらない！'],
  ['09',6, i=>i===2, 'まだ 明るい！'],
  ['11',6, ()=>false, '1位が 入れかわった！'],
  ['21',6, i=>i===2, 'ネコも 見えない！'],
  ['22',4, i=>i===1, '落ちない！'],
  ['23',8, i=>i===3, '下から上へ 光った！'],
  ['25',9, (i,j)=>i===1 && j===1, '全部 つり合った！']
];

for (const [no,total,trigger,message] of cases) {
  test('s55-'+no+' — all comparisons, keys, discovery and explicit stamp',()=>{
    const item = items.find(a=>a.id==='s55-'+no);
    const {id,kid} = item;
    const keys = new Set();
    assert.equal(kid.correct,item.correct);
    assert.equal(kid.reasons.length,3);
    assert.equal(read(item,-1),null);
    assert.equal(read(item,kid.ticks.length),null);
    assert.equal(read(item,0,kid.secondary?.options.length||1),null);
    for (let i=0; i<kid.ticks.length; i++) {
      for (let j=0; j<(kid.secondary?.options.length||1); j++) {
        const {alert,state,meters,model} = read(item,i,j);
        const expected = item.axes.length===1 ? [i] : ['07','08'].includes(no) ? [j,i] : [i,j];
        assert.deepEqual(Array.from(state),expected);
        keys.add(state.join(':'));
        assert.equal(alert,trigger(i,j)?message:'');
        const text = Array.from(meters,m=>m.text);
        for (const m of meters) if (m.max) assert.ok(m.value>=0 && m.value<=m.max);
        switch (no) {
          case '05': {
            const n = [1,10,100,300,1000][i];
            assert.deepEqual(Array.from(meters,m=>m.value),[1/n**3,1/n**2]);
            assert.deepEqual(text,[
              ['1','1'], ['1000分の1','100分の1'], ['100万分の1','1万分の1'],
              ['2700万分の1','9万分の1'], ['10億分の1','100万分の1']
            ][i]);
            break;
          }
          case '07':
            assert.equal(meters[0].value,Number.parseFloat(model.rows[2][1])/9.81);
            assert.equal(meters[1].value,60);
            assert.equal(meters[0].max,meters[1].max);
            if(alert) assert.deepEqual(text,['88.1kg分','60kg分']);
            break;
          case '08':
            assert.equal(meters[0].value,5+(j?0:i/8));
            break;
          case '09':
            assert.deepEqual(text,[i<4?'○':'×']);
            break;
          case '11':
            assert.deepEqual(text, i
              ? [['約51倍','約5.1倍'],['約5.1倍','約0.5倍'],['約51倍','約0.5倍']][j]
              : [['約100g分','約1kg分'],['約1kg分','約10kg分'],['約100g分','約10kg分']][j]);
            assert.deepEqual(Array.from(meters,m=>m.value),Array.from(model.measures.values));
            assert.ok(meters.every(m=>m.max===model.measures.max));
            assert.equal(read(item,i,j,[1-i,j]).alert,j===2?message:'');
            assert.equal(read(item,i,j,[i,j]).alert,'');
            assert.equal(read(item,i,j,[1-i,1]).alert,'');
            break;
          case '21':
            assert.equal(text[1],[['○','○'],['○','△'],['×','×']][i][j]);
            assert.equal(model.rows[2][1],i===2?'できない':'光を利用できる');
            assert.equal(model.rows[1][1],i!==2 && !j?'あり':'なし');
            break;
          case '22': case '23':
            assert.equal(meters.length,0);
            assert.ok(model.diagram);
            break;
          case '25':
            assert.deepEqual(text,[['下がる','つり合う','上がる'][i],['おそくなる','そのまま','速くなる'][j]]);
            break;
        }
      }
    }
    assert.equal(keys.size,total);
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
