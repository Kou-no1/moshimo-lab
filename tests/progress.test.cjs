const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({document:{querySelector:()=>({})}});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,src] of html.matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(path.join(root,src),'utf8'),ctx,{filename:src});
const inline=html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const {items}=vm.runInContext(inline.slice(0,inline.indexOf('function route(){'))+';({items});',ctx);
const api=ctx.S55_PROGRESS_038,plain=x=>JSON.parse(JSON.stringify(x));
const make=()=>api.createStore(items);

test('progress catalog includes every published condition and no initial credit',()=>{
 const s=make();let numeric=0,visual=0;
 assert.deepEqual(plain(s.summary()),{total:30,earned:0,started:0});
 for(const item of items){
  const p=s.get(item.id),keys=Array.from(api.conditionKeys(item));
  const count=item.kind==='visual'?item.axes.reduce((n,a)=>n*a.options.length,1):item.values.length;
  assert.equal(keys.length,count);assert.equal(new Set(keys).size,count);assert.equal(p.total,count);assert.equal(p.count,0);
  assert.equal(p.predicted,false);assert.equal(p.ready,false);assert.equal(p.earned,false);
  if(item.kind==='visual')visual+=count;else numeric+=count;
 }
 assert.equal(numeric,60);assert.equal(visual,119);
});

test('every theme requires a valid prediction, two distinct conditions, and explicit completion',()=>{
 const s=make();
 for(const item of items){
  const keys=api.conditionKeys(item);
  const wrong=item.choices.findIndex((_,i)=>i!==item.correct);
  assert.ok(wrong>=0);
  assert.equal(s.complete(item.id),false);
  assert.equal(s.predict(item.id,wrong),true);
  assert.equal(s.predict(item.id,item.correct),false);
  assert.equal(s.observe(item.id,keys[0]),true);
  assert.equal(s.observe(item.id,keys[0]),false);
  assert.equal(s.complete(item.id),false);
  assert.equal(s.observe(item.id,keys[1]),true);
  assert.equal(s.get(item.id).ready,true);
  assert.equal(s.get(item.id).earned,false);
  assert.equal(s.complete(item.id),true);
  assert.equal(s.complete(item.id),false);
  assert.equal(s.get(item.id).earned,true);
  for(const key of keys)s.observe(item.id,key);
  assert.equal(s.get(item.id).count,keys.length);
  assert.equal(s.get(item.id).earned,true);
 }
 assert.deepEqual(plain(s.summary()),{total:30,earned:30,started:0});
});

test('invalid input and repeated keys cannot inflate stamps, and snapshots do not mutate the store',()=>{
 const s=make(),id='s55-30',keys=api.conditionKeys(items.find(x=>x.id===id));
 for(const x of ['missing','__proto__','constructor',null]){assert.equal(s.get(x),null);assert.equal(s.observe(x,keys[0]),false);assert.equal(s.predict(x,0),false);assert.equal(s.complete(x),false);}
 for(const n of [-1,99,0.5,'0',NaN])assert.equal(s.predict(id,n),false);
 for(const key of ['999','0:9','0:0:0',0,null])assert.equal(s.observe(id,key),false);
 assert.equal(s.observe(id,keys[0]),true);
 s.get(id).conditions.push('fake');
 assert.equal(s.get(id).count,1);
 assert.deepEqual(plain(s.summary([id,id,'missing'])),{total:1,earned:0,started:1});
 assert.deepEqual(plain(s.summary(['s55-02'])),{total:1,earned:0,started:0});
 assert.deepEqual(plain(make().summary()),{total:30,earned:0,started:0});
});
