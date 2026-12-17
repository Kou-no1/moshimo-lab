/* Run with: node --test tests/discovery.test.cjs */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function verify(api, items, pictures, check) {
  const ids = rows => rows.map(x => x.id);
  const find = (query='', subject='all', format='all') => ids(api.select(items,pictures,{query,subject,format}));
  const same = (x,y) => JSON.stringify(x)===JSON.stringify(y);
  check('all 30, order unchanged', same(find(),ids(items)) && items.length===30 && new Set(ids(items)).size===30);
  check('whitespace means all', find('　 ').length===30);
  check('numeric 12', find('','all','number').length===12);
  check('comparison 18', find('','all','model').length===18);
  check('math + numerical intersection', same(find('','math','number'),['s55-01']));
  check('math + model intersection', same(find('','math','model'),['s55-05']));
  check('science count',find('','science').length===28);
  check('AI fullwidth',same(find('ＡＩ'),['s55-15']));
  check('hiragana dinosaur',same(find('きょうりゅう'),['s55-06']));
  check('katakana dinosaur',same(find('キョウリュウ'),['s55-06']));
  check('multi term AND',same(find('宇宙　光'),['s55-04','s55-09']));
  check('combined filter',same(find('うちゅう ひかり','science','number'),['s55-04']));
  check('no matches',find('zzzzzz').length===0);
  check('plain text, no special matching',find('<script>').length===0);
  check('direct ID',same(find('S55-26'),['s55-26']));
  check('illustration filter',same(find('','all','illustrated'),ids(items.filter(x=>pictures[x.id]))));
  check('unknown future topic searchable without aliases',api.select([{id:'s55-100',title:'未来のロボット',field:'理科・情報'}],{}, {query:'ロボット'}).length===1);
  const cats = api.categories;
  check('six interest selectors', cats.length===6);
  check('each released topic in exactly one interest group',items.every(item=>cats.slice(1).filter(c=>api.inCategory(item,c.key)).length===1));
  check('group counts',same(cats.map(c=>api.select(items,pictures,{category:c.key}).length),[30,7,7,9,4,3]));
  check('all includes future unclassified topics',api.select([{id:'s55-100',title:'未来',field:'理科'}],{},{category:'all'}).length===1);
  check('interest + kana query',same(ids(api.select(items,pictures,{category:'life',query:'きょうりゅう'})),['s55-06']));
  check('interest + subject + format',same(ids(api.select(items,pictures,{category:'body',subject:'math',format:'number'})),['s55-01']));
  check('different interest and query gives empty state',api.select(items,pictures,{category:'body',query:'きょうりゅう'}).length===0);
  function fakeNode(dataset={}) {return {dataset, value:'', textContent:'', innerHTML:'', attrs:{}, events:{}, disabled:false, focused:false,
    setAttribute(k,v){this.attrs[k]=v;}, addEventListener(k,v){this.events[k]=v;}, focus(){this.focused=true;}};}
  function fakeRoot(){
    const query=fakeNode(),reset=fakeNode(),count=fakeNode(),cards=fakeNode(),filters=fakeNode();
    const choices=[['subject','all'],['subject','science'],['subject','math'],['format','all'],['format','number'],['format','model'],['format','illustrated']].map(([filter,value])=>fakeNode({filter,value}));
    filters.querySelector=s=>({'#topic-query':query,'#topic-reset':reset,'#topic-count':count})[s];
    filters.querySelectorAll=()=>choices;
    const root={querySelector:s=>({'#filters':filters,'#cards':cards})[s]};
    return {root,query,reset,count,cards,choices};
  }
  const mount = () => {const f=fakeRoot();api.mount({root:f.root,items,pictures,renderCard:x=>x.id+' '});return f;};
  const a=mount();
  check('mount defaults to all',a.count.textContent==='30 / 30 件の実験' && a.reset.disabled);
  a.query.value='きょうりゅう';a.query.events.input();
  check('input updates visible count and card',a.count.textContent==='1 / 30 件の実験' && a.cards.innerHTML==='s55-06 ' && !a.reset.disabled);
  a.choices[4].events.click();
  check('numeric filter and empty state',a.count.textContent==='0 / 30 件の実験' && a.cards.innerHTML.includes('実験が見つからなかった') && a.choices[4].attrs['aria-pressed']==='true');
  const b=mount();
  check('return to list preserves conditions',b.query.value==='きょうりゅう' && b.choices[4].attrs['aria-pressed']==='true' && b.count.textContent.startsWith('0 /'));
  b.reset.events.click();
  check('reset restores and focuses',b.query.value==='' && b.count.textContent==='30 / 30 件の実験' && b.reset.disabled && b.query.focused);
  function interestRoot(){
    const f=fakeRoot(), advanced=fakeNode();advanced.open=false;
    const origQuery=f.root.querySelector('#filters').querySelector;
    f.root.querySelector('#filters').querySelector=s=>s==='#topic-advanced'?advanced:origQuery(s);
    f.choices.push(...cats.map(c=>fakeNode({filter:'category',value:c.key})));
    api.mount({root:f.root,items,pictures,renderCard:x=>x.id+' '});
    return {...f,advanced,category:key=>f.choices.find(c=>c.dataset.filter==='category'&&c.dataset.value===key)};
  }
  const c=interestRoot();
  check('advanced filters initially collapsed',!c.advanced.open);
  c.category('space').events.click();
  check('category click count and pressed',c.count.textContent==='7 / 30 件の実験'&&c.category('space').attrs['aria-pressed']==='true');
  c.advanced.open=true;c.advanced.events.toggle();
  c.query.value='うちゅう ひかり';c.query.events.input();
  check('category and search combined',c.count.textContent==='2 / 30 件の実験');
  const d=interestRoot();
  check('return preserves category and search',d.advanced.open&&d.query.value==='うちゅう ひかり'&&d.category('space').attrs['aria-pressed']==='true');
  d.reset.events.click();
  check('reset clears all filters',d.count.textContent==='30 / 30 件の実験'&&d.reset.disabled&&d.query.focused);
  d.advanced.open=false;d.advanced.events.toggle();
  d.category('life').events.click();d.reset.events.click();
  check('reset with advanced collapsed focuses all category',d.category('all').focused&&d.reset.disabled);
}
test('actual release dataset and discovery interactions', () => {
  const root=path.resolve(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const context=vm.createContext({document:{querySelector:()=>({})}});
  for(const [,src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)){
    vm.runInContext(fs.readFileSync(path.join(root,src),'utf8'),context,{filename:src});
  }
  const inline=html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
  new vm.Script(inline);
  const data=vm.runInContext(inline.slice(0,inline.indexOf('function route(){'))+';({items,pictures,cardPictures,thumb});',context);
  assert.equal(Object.keys(data.pictures).length,21);
  assert.ok(!Object.hasOwn(data.pictures,'s55-20'));
  assert.equal(data.cardPictures['s55-20'],'assets/img/s55-20.webp');
  assert.equal(Object.keys(data.cardPictures).length,30);
  for(const item of data.items){
    const markup=data.thumb(item);
    assert.equal(data.cardPictures[item.id],'assets/img/'+item.id+'.webp');
    assert.ok(markup.includes('loading="lazy"') && markup.includes('AI生成イメージ') && /alt="[^"]+"/.test(markup),item.id);
    assert.ok(markup.includes('src="'+data.cardPictures[item.id]+'"'));
  }
  for(const n of [18,19,21,24]) assert.ok(data.cardPictures['s55-'+n]===data.pictures['s55-'+n]);
  for(const [id,url] of Object.entries(data.pictures)) assert.equal(url,data.cardPictures[id]);
  const garden=data.thumb({id:'s55-24'},'real-image');
  assert.match(garden,/s55-24-real[.]webp/);
  assert.ok(!data.thumb({id:'s55-24'}).includes('s55-24-real.webp'));
  assert.equal(data.pictures['s55-22'],'assets/img/s55-22.webp');
  assert.ok(!html.includes('UklGRkArAQBXRUJQVlA4IDQrAQBwPQedASr/BNAC'),'old ISS image removed');
  const digest=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex');
  assert.notEqual(digest(fs.readFileSync(path.join(root,data.pictures['s55-22']))),'a12ed563da77cea7b8de5910de406dea92d9dd8e6b3dfe70354d0f7df4c48999');
  assert.equal(digest(fs.readFileSync(path.join(root,data.pictures['s55-21']))),'e98cefcb25fa63e2b72ef2cdb024e825dba09a7d184eba6ede07d802e8cee90e');
  verify(context.S55_DISCOVERY_022,data.items,data.cardPictures,(label,ok)=>assert.ok(ok,label));
  const model=context.S55_MODEL_025;
  const moon=data.items.find(a=>a.id==='s55-02'), sea=data.items.find(a=>a.id==='s55-10');
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' differs from '+b);
  for(const v of moon.values) {
    const d=model.jumpData(moon,v);
    assert.equal(d.max,8);
    for(const [i,gravity] of [9.81,1.62].entries()) {
      const t=2*v/gravity;
      near(d.heights[i],v*v/(2*gravity));
      near(d.durations[i],t);
      near(model.jumpAt(d,0)[i],0);
      near(model.jumpAt(d,t/2)[i],d.heights[i]);
      near(model.jumpAt(d,t)[i],0);
      near(model.jumpAt(d,t+1)[i],0);
      near(model.jumpAt(d,t/4)[i],v*t/4-gravity*(t/4)**2/2);
    }
  }
  for(const depth of sea.values) {
    const d=model.pressureData(sea,depth);
    assert.equal(d.maxDepth,11000);
    near(d.water,1025*9.81*depth/1e6);
    near(d.absolute,(101325+1025*9.81*depth)/1e6);
    near(d.depthRatio,depth/11000);
    near(d.maxPressure,1025*9.81*11000/1e6);
  }
  assert.equal(model.jumpData(moon,0),null);
  assert.equal(model.jumpData(moon,100),null);
  assert.equal(model.pressureData(sea,-1),null);
  assert.equal(model.pressureData(sea,Infinity),null);
  const scale=context.S55_MODEL_026;
  for(const id of ['s55-01','s55-03']){
    const item=data.items.find(a=>a.id===id),human=id==='s55-01';
    for(const r of item.values){
      const d=scale.scaleData(item,r);
      assert.equal(d.kind,human?'human':'planet');
      near(d.reference,100/(human?10:3));
      near(d.chosen/d.reference,r);
      near(d.massRatio,r*r*r);
      if(human){near(d.height,1.5*r);near(d.area,r*r);near(d.mass,40*r*r*r);}
      else near(d.gravityRatio,r);
      assert.ok(scale.render(d).includes('height:'+d.chosen+'%'));
      assert.ok(scale.render(d).includes('同じ縮尺'));
    }
    assert.equal(scale.scaleData(item,0),null);
    assert.equal(scale.scaleData(item,Infinity),null);
    assert.equal(scale.scaleData(item,99),null);
  }
  assert.equal(scale.scaleData(moon,moon.base),null);
  const light=context.S55_MODEL_027;
  const lightItem=data.items.find(a=>a.id==='s55-04'), floatItem=data.items.find(a=>a.id==='s55-19');
  for(const distance of lightItem.values){
    const d=light.lightData(lightItem,distance),t=distance/299792.458;
    near(d.one,t);near(d.round,2*t);
    for(const [elapsed,position,phase] of [[0,0,'ready'],[t/2,.5,'out'],[t,1,'out'],[t*1.5,.5,'back'],[t*2,0,'done'],[t*3,0,'done'],[-1,0,'ready']]){
      const s=light.lightAt(d,elapsed);
      near(s.seconds,Math.max(0,Math.min(elapsed,2*t)));
      near(s.position,position);assert.equal(s.phase,phase);
    }
  }
  for(const percent of floatItem.values){
    const d=light.buoyancyData(floatItem,percent);
    near(d.weight,981);near(d.buoyancy,981*percent/100);
    near(d.support,981*(100-percent)/100);near(d.buoyancy+d.support,d.weight);
    near(d.max,981);assert.equal(d.percent,percent);
  }
  for(const invalid of [-1,Infinity,NaN,999999999]){
    assert.equal(light.lightData(lightItem,invalid),null);
    assert.equal(light.buoyancyData(floatItem,invalid),null);
  }
  assert.equal(light.lightData(floatItem,50),null);
  assert.equal(light.buoyancyData(lightItem,350000),null);
  const model28=context.S55_MODEL_028;
  const rainbow=data.items.find(a=>a.id==='s55-24'), elevator=data.items.find(a=>a.id==='s55-26');
  for(const h of rainbow.values){
    const d=model28.rainbowData(rainbow,h);
    near(d.sun,h);near(d.apex,Math.max(0,42-h));
    assert.equal(d.visible,h<42);assert.equal(d.scale,50);
  }
  for(const a of elevator.values){
    const d=model28.elevatorData(elevator,a);
    near(d.a,a);near(d.weight,60*9.81);
    near(d.support,60*(9.81+a));near(d.net,60*a);
    near(d.max,60*(9.81+2));
  }
  for(const invalid of [Infinity,NaN,-99,99]){
    assert.equal(model28.rainbowData(rainbow,invalid),null);
    assert.equal(model28.elevatorData(elevator,invalid),null);
  }
  assert.equal(model28.rainbowData(elevator,0),null);
  assert.equal(model28.elevatorData(rainbow,5),null);
  const tunnel=context.S55_MODEL_030, tunnelItem=data.items.find(a=>a.id==='s55-13');
  assert.equal(tunnelItem.id,'s55-13');
  assert.equal(JSON.stringify(data.items.filter(a=>a.id==='s55-13').map(a=>a.id)),JSON.stringify(['s55-13']));
  const halfPeriod=Math.PI*Math.sqrt(6371000/9.81), peak=Math.sqrt(6371000*9.81)/1000;
  for(const p of [0,25,50,75,100]){
    const d=tunnel.tunnelData(p),theta=Math.PI*p/100;
    near(d.minutes,halfPeriod*p/100/60);
    near(d.totalMinutes,halfPeriod/60);
    near(d.distanceKm,6371*(1-Math.cos(theta)));
    near(d.position,(1-Math.cos(theta))/2);
    near(d.speedKmS,peak*Math.sin(theta));
    near(d.maxSpeed,peak);
    const energy=d.speedKmS**2+peak**2*(1-2*d.position)**2;
    near(energy,peak**2);
    for(let i=0;i<3;i++)near(tunnelItem.outputs[i][2](p),[d.minutes,d.distanceKm,d.speedKmS][i]);
  }
  assert.equal(tunnel.tunnelData(0).speedKmS,0);
  assert.equal(tunnel.tunnelData(100).speedKmS,0);
  near(tunnel.tunnelData(50).position,.5);
  assert.ok(tunnel.tunnelData(100).minutes>42&&tunnel.tunnelData(100).minutes<43);
  for(const invalid of [-1,101,12.5,NaN,Infinity,'50'])assert.equal(tunnel.tunnelData(invalid),null);
  assert.equal(JSON.stringify(context.S55_DISCOVERY_022.select(data.items,data.pictures,{query:'とんねる',category:'space'}).map(a=>a.id)),JSON.stringify(['s55-13']));
  const bh=context.S55_MODEL_031, bhItem=data.items.find(a=>a.id==='s55-14');
  assert.equal(bhItem.id,'s55-14');
  let prev=-1;
  for(const r of [1.1,1.5,2,5,10]){
    const d=bh.clockData(r);
    near(d.ratio,r);
    near(d.factor**2,1-1/r);
    near(d.farMinutes,60);
    near(d.nearMinutes,60*Math.sqrt((r-1)/r));
    near(d.difference+d.nearMinutes,60);
    assert.ok(d.nearMinutes>prev&&d.nearMinutes<60);prev=d.nearMinutes;
    for(let i=0;i<3;i++)near(bhItem.outputs[i][2](r),[60,d.nearMinutes,d.difference][i]);
  }
  for(const invalid of [0,1,-1,1.01,Infinity,NaN,'2'])assert.equal(bh.clockData(invalid),null);
  assert.equal(JSON.stringify(context.S55_DISCOVERY_022.select(data.items,data.pictures,{query:'ぶらっくほーる',category:'space'}).map(a=>a.id)),JSON.stringify(['s55-14']));
  const muscle=context.S55_MUSCLE_032, muscleItem=data.items.find(a=>a.id==='s55-27');
  assert.equal(muscleItem.kind,'visual');
  const trends=['たんぱく質の量が増える方向','たんぱく質の量の差は0','たんぱく質の量が減る方向'];
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const d=muscle.turnover(i,j),q=context.S55_QUALITATIVE_032(muscleItem,i,j);
    assert.equal(d.trend,j===0?'長期の変化はまだ分からない':trends[i]);
    assert.equal(d.synthesis,i===2?'short':'long');
    assert.equal(d.breakdown,i===0?'short':'long');
    assert.ok(q.diagram.includes(d.trend)&&q.diagram.includes('実測値'));
    assert.equal(q.rows[2][1],d.trend);
    assert.equal(q.reason,d.reason);
  }
  for(const [i,j] of [[-1,0],[3,0],[0,2],[NaN,1],['0',1]])assert.equal(muscle.turnover(i,j),null);
  assert.equal(context.S55_QUALITATIVE_032(moon,0,0),null);
  assert.equal(JSON.stringify(context.S55_DISCOVERY_022.select(data.items,data.pictures,{query:'きんにく',category:'body'}).map(a=>a.id)),JSON.stringify(['s55-27']));
  const vessel=context.S55_MODEL_033, vesselItem=data.items.find(a=>a.id==='s55-28');
  assert.equal(vesselItem.id,'s55-28');
  for(const km of [10000,20000,40000,60000,100000]){
    const d=vessel.lengthData(km);
    near(d.km,km);near(d.circumference,40000);near(d.laps,km/40000);
    near(d.segments.reduce((a,b)=>a+b,0),d.laps);
    for(let i=0;i<3;i++)near(d.segments[i],Math.max(0,Math.min(1,km/40000-i)));
    for(let i=0;i<3;i++)near(vesselItem.outputs[i][2](km),[km,40000,km/40000][i]);
  }
  for(const invalid of [0,-1,Infinity,NaN,40001,'40000'])assert.equal(vessel.lengthData(invalid),null);
  assert.equal(JSON.stringify(context.S55_DISCOVERY_022.select(data.items,data.pictures,{query:'けっかん',category:'body'}).map(a=>a.id)),JSON.stringify(['s55-28']));
  const pulse=context.S55_MODEL_036, pulseItem=data.items.find(a=>a.id==='s55-29');
  assert.ok(pulseItem);
  for(const rate of [50,60,75,90,100]){
    const d=pulse.heartbeatData(rate);
    assert.deepEqual([d.rate,d.hour,d.day],[rate,rate*60,rate*1440]);
    near(d.ratio,rate/100);
    assert.deepEqual(Array.from(pulseItem.outputs, row=>row[2](rate)),[rate,rate*60,rate*1440]);
  }
  for(const invalid of [0,-1,NaN,Infinity,'75',76])assert.equal(pulse.heartbeatData(invalid),null);
  assert.equal(JSON.stringify(context.S55_DISCOVERY_022.select(data.items,data.pictures,{query:'しんぱく',category:'body'}).map(a=>a.id)),JSON.stringify(['s55-29']));
  const plant=context.S55_PLANT_037, plantItem=data.items.find(a=>a.id==='s55-30');
  assert.ok(plantItem);
  assert.equal(plantItem.axes[0].options.length,4);
  assert.equal(plantItem.axes[1].options.length,2);
  const expectedPlant=['振動だけによる増加は確認されなかった','食害への反応が対照群より強かった','食害への反応を比べる対照群'];
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const d=plant.vibrationData(i,j), q=plant.qualitative(plantItem,i,j);
    assert.equal(d.primed,i===0&&j===1);
    assert.equal(d.status,expectedPlant[j===0?0:i===0?1:2]);
    assert.equal(d.stimulus,plantItem.axes[0].options[i]);
    assert.equal(d.after,plantItem.axes[1].options[j]);
    assert.equal(q.rows[2][1],d.status);
    assert.ok(q.diagram.includes('data-primed="'+String(d.primed)+'"'));
  }
  for(const [i,j] of [[-1,0],[4,0],[0,2],[NaN,1],['0',1]])assert.equal(plant.vibrationData(i,j),null);
  assert.equal(plant.qualitative(moon,0,0),null);
  assert.equal(JSON.stringify(context.S55_DISCOVERY_022.select(data.items,data.pictures,{query:'はのしんどう',category:'life'}).map(a=>a.id)),JSON.stringify(['s55-30']));
  const all=vm.runInContext('({items,photoInfo,qualitative})',context);
  const combos=axes=>axes.reduce((acc,ax)=>acc.flatMap(prefix=>ax.options.map((_,i)=>[...prefix,i])),[[]]);
  let qualitativeConditions=0;
  for(const item of all.items){
    assert.ok(item.title&&item.question&&item.why&&item.limit);
    assert.ok(item.sources.length>0&&item.sources.every(s=>s[0]&&/^https:\/\//.test(s[1])));
    assert.ok(item.choices.length>=2&&Number.isInteger(item.correct)&&item.correct>=0&&item.correct<item.choices.length);
    if(data.pictures[item.id])assert.ok(all.photoInfo[item.id]?.alt&&all.photoInfo[item.id]?.observe);
    if(item.kind==='visual'){
      assert.ok(item.intro&&item.think&&item.axes.length);
      for(const state of combos(item.axes)){
        const result=all.qualitative(item,...state);
        assert.ok(result&&typeof result.diagram==='string'&&result.diagram.trim());
        assert.ok(result.rows.length&&result.rows.every(row=>row.length===2&&row.every(x=>x!==undefined&&x!==null&&String(x).trim())));
        assert.ok(typeof result.reason==='string'&&result.reason.trim());
        assert.ok(!/\b(?:NaN|undefined|Infinity)\b/.test(result.diagram));
        qualitativeConditions++;
      }
    }else{
      for(const v of item.values)for(const output of item.outputs)assert.ok(Number.isFinite(output[2](v)));
    }
  }
  assert.equal(qualitativeConditions,119);
  assert.equal(JSON.stringify(context.S55_EXPERIENCE_029.steps),JSON.stringify(['予想する','試す','理由を知る']));
});

test('配布するHTMLとJSに埋め込み画像を残さない',()=>{
 const files=['index.html',...fs.readdirSync(path.join(__dirname,'../assets'),{recursive:true})
   .filter(name=>name.endsWith('.js')).map(name=>path.join('assets',name))];
 for(const file of files){
   const source=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
   assert.doesNotMatch(source,/data:image|S55_ILLUSTRATIONS_|s55-illustrations-/i,file);
   assert.doesNotMatch(file,/s55-illustrations-/);
 }
});
