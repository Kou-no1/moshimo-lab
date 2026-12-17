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
const api=ctx.S55_RELATED_039,ids=new Set(items.map(t=>t.id)),plain=x=>JSON.parse(JSON.stringify(x));
test('all 30 topics have three distinct valid links and editorial questions',()=>{
 assert.equal(ids.size,30);assert.equal(Object.keys(api.graph).length,30);
 let edges=0;
 for(const topic of items){
  const rows=api.recommendations(topic,items);
  assert.equal(rows.length,3,topic.id);assert.equal(new Set(rows.map(r=>r.id)).size,3);
  for(const row of rows){
   assert.ok(ids.has(row.id));assert.notEqual(row.id,topic.id);
   assert.ok(row.concept.trim()&&row.question.trim());
   assert.equal(row.topic,items.find(x=>x.id===row.id));edges++;
  }
 }
 assert.equal(edges,90);
});
test('all experiments can be reached from every starting topic',()=>{
 for(const topic of items){
  const seen=new Set([topic.id]),queue=[topic];
  while(queue.length)for(const row of api.recommendations(queue.shift(),items)){
   if(!seen.has(row.id)){seen.add(row.id);queue.push(row.topic);}
  }
  assert.equal(seen.size,30,'reachability from '+topic.id);
 }
});
test('unknown or missing targets are not fabricated; duplicates do not inflate links',()=>{
 const first=items.find(x=>x.id==='s55-02'),valid=items.filter(x=>x.id!=='s55-03');
 assert.equal(api.recommendations(first,valid).length,2);
 assert.equal(api.recommendations(first,[...items,...items]).length,3);
 assert.equal(api.recommendations({id:'s55-100'},items).length,0);
 assert.equal(api.recommendations(null,items).length,0);
 assert.equal(api.recommendations(first,null).length,0);
 assert.equal(api.recommendations({id:'__proto__'},items).length,0);
 const expected=plain(api.recommendations(first,items).map(r=>[r.id,r.concept]));
 const result=api.recommendations(first,items);result[0].concept='changed';result.pop();
 assert.deepEqual(plain(api.recommendations(first,items).map(r=>[r.id,r.concept])),expected);
});
test('関連カードの説明文は子どものことばで短い1文にする',()=>{
 const forbidden=/模型|仮想模型|仮定|合成|分解|浮力|循環|放電|重力|地表|物体|情報|刺激|異なる|質量|密度|相似/;
 for(const topic of items){
  for(const {id,question} of api.recommendations(topic,items)){
   const link=topic.id+' → '+id;
   assert.doesNotMatch(question,forbidden,link);
   assert.match(question,/^[^。？！]+[。？]$/u,link);
   assert.ok([...question].length<=25,link+' '+question);
  }
 }
});
test('関連カードの見出しは難しいことばを使わず12字以内にする',()=>{
 const forbidden=/模型|仮定|合成|分解|浮力|循環|放電|重力|地表|物体|情報|刺激|異なる|質量|密度|相似|合力|加速|相対|視覚|構造|体積|圧力/;
 for(const topic of items){
  for(const {id,concept} of api.recommendations(topic,items)){
   const link=topic.id+' → '+id;
   assert.doesNotMatch(concept,forbidden,link);
   assert.ok([...concept].length<=12,link+' '+concept);
  }
 }
});
