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
const data = vm.runInContext(inline.slice(0, inline.indexOf('function route(){')) + ';({items,qualitative,notebookSnapshot});', context);
const api = context.S55_NOTEBOOK_034;
const plain = value => JSON.parse(JSON.stringify(value));
const snapshot = (key, value=key) => ({key, conditions:[['深さ',value+' m']], rows:[['圧力',value+' MPa']]});

test('records and notes stay isolated by topic', () => {
  const store = api.createStore();
  assert.equal(store.record('s55-10',snapshot('100')).status,'added');
  assert.equal(store.setNote('s55-10','深いほど水による圧力が大きくなった。'),true);
  assert.deepEqual(plain(store.get('s55-02')),{records:[],note:''});
  assert.equal(store.get('s55-10').records[0].conditions[0][1],'100 m');
  assert.equal(store.get('s55-10').note,'深いほど水による圧力が大きくなった。');
});

test('a captured result cannot be altered through its source or a returned copy', () => {
  const store = api.createStore(), source = snapshot('100');
  store.record('s55-10',source);
  source.conditions[0][1]='11,000 m';
  source.rows[0][1]='wrong';
  const returned = store.get('s55-10');
  returned.records[0].rows[0][1]='also wrong';
  returned.records.splice(0,1);
  assert.deepEqual(plain(store.get('s55-10').records),[snapshot('100')]);
});

test('three-condition limit never silently drops earlier observations', () => {
  const store = api.createStore();
  for (const key of ['1','2','3']) assert.equal(store.record('s55-10',snapshot(key)).status,'added');
  const before=plain(store.get('s55-10'));
  assert.equal(store.record('s55-10',snapshot('4')).status,'full');
  assert.deepEqual(plain(store.get('s55-10')),before);
  assert.equal(store.record('s55-10',snapshot('2','updated')).status,'updated');
  assert.equal(store.get('s55-10').records.length,3);
  assert.equal(store.get('s55-10').records[1].conditions[0][1],'updated m');
  assert.equal(store.remove('s55-10','2'),true);
  assert.equal(store.record('s55-10',snapshot('4')).status,'added');
  assert.deepEqual(plain(store.get('s55-10').records.map(r=>r.key)),['1','3','4']);
});

test('invalid captures leave the notebook unchanged', () => {
  const store = api.createStore();
  store.record('s55-10',snapshot('1'));
  const before=plain(store.get('s55-10'));
  for (const invalid of [null,undefined,{},snapshot(''),{key:'2',conditions:[],rows:[]},{key:'2',conditions:[['x','y']],rows:[['x',Infinity]]}]) {
    assert.equal(store.record('s55-10',invalid).status,'invalid');
    assert.deepEqual(plain(store.get('s55-10')),before);
  }
  assert.equal(store.remove('s55-10','missing'),false);
});

test('notes are literal text, limited to 1000 characters and reset in a new session', () => {
  const store = api.createStore(), text='<img src=x onerror=alert(1)>\n比べたこと & 気づいたこと';
  store.setNote('s55-10',text);
  assert.equal(store.get('s55-10').note,text);
  store.setNote('s55-10','あ'.repeat(1001));
  assert.equal(store.get('s55-10').note.length,1000);
  assert.deepEqual(plain(api.createStore().get('s55-10')),{records:[],note:''});
});

test('every numeric condition captures its original label, value, units and results', () => {
  const format = n=>n.toLocaleString('ja-JP',{maximumFractionDigits:3});
  const store = api.createStore();
  const topics = data.items.filter(a=>a.kind!=='visual');
  assert.equal(topics.length,12);
  for (const item of topics) {
    for (const value of item.values) {
      const current=plain(data.notebookSnapshot(item,value));
      assert.equal(current.key,String(value));
      assert.deepEqual(current.conditions,[[item.label,format(value)+' '+item.unit]]);
      assert.deepEqual(current.rows,plain(item.outputs.map(([label,unit,fn])=>[label,format(fn(value))+' '+unit])));
      assert.equal(store.record(item.id,current).status,'added');
      store.remove(item.id,current.key);
    }
  }
});

test('every qualitative combination captures all selected axes and displayed observations', () => {
  const topics=data.items.filter(a=>a.kind==='visual');
  assert.equal(topics.length,18);
  let combinations=0;
  for (const item of topics) {
    const states=item.axes.reduce((all,axis)=>all.flatMap(state=>axis.options.map((_,i)=>[...state,i])),[[]]);
    const keys=new Set();
    for (const state of states) {
      const current=plain(data.notebookSnapshot(item,state));
      keys.add(current.key);
      assert.deepEqual(current.conditions,plain(item.axes.map((axis,i)=>[axis.label,axis.options[state[i]]])));
      assert.deepEqual(current.rows,plain(data.qualitative(item,...state).rows.map(([label,value])=>[String(label),String(value)])));
      const store=api.createStore();
      assert.equal(store.record(item.id,current).status,'added',item.id+' '+state.join(':'));
      combinations++;
    }
    assert.equal(keys.size,states.length,'a different condition must have a different key: '+item.id);
  }
  assert.equal(combinations,119);
});
