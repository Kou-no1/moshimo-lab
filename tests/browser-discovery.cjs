/* Run against an HTTP server: S55_URL=http://127.0.0.1:4173/ node tests/browser-discovery.cjs */
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.env.S55_URL || 'http://127.0.0.1:4173/';
// Detailed models and their original controls remain accessible from each new stage.
async function openTeacherModel(page,id){
  await page.locator('#knob-stage-040[data-topic="'+id+'"]').waitFor();
  await page.locator('header a[href="#teachers"]').click();
  if(id==='s55-01'){
    await page.locator('.cinema-model a[href="#teachers/s55-01"]').click();
    await page.locator('#labflow[data-topic="s55-01"]').waitFor();
    return;
  }
  const details=page.locator('details[data-teacher="'+id+'"]');
  assert.ok(await details.evaluate(el=>el.open),id+' opens the corresponding teacher section');
  const original=await page.evaluate(id=>{
    const {kind,formula,limit,sources,kid}=items.find(t=>t.id===id);
    return {kind,formula,limit,sources,safety:kid.safety};
  },id);
  if(original.kind!=='visual')assert.equal(await details.locator('.cinema-formula').textContent(),original.formula);
  const notes=await details.locator('p').allTextContents();
  assert.ok(notes.includes(original.limit),id+' keeps the original assumptions and cautions');
  if(original.safety)assert.ok(notes.some(note=>note.includes(original.safety)));
  const sources=await details.locator('.cinema-sources a').evaluateAll(links=>links.map(link=>[link.textContent,link.getAttribute('href')]));
  assert.ok(original.sources.every(([name,url])=>sources.some(([label,href])=>name===label&&url===href)),id+' retains all references');
  await details.locator('a[href="#teachers/'+id+'"]').click();
  await page.locator('#labflow[data-topic="'+id+'"]').waitFor();
}

async function run() {
  const browser = await chromium.launch({headless:true,executablePath:process.env.S55_CHROMIUM_EXECUTABLE || undefined});
  try {
    for (const width of [320,390,768,1440]) {
      const context = await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
      const page = await context.newPage();
      const errors=[], failedAssets=[], videoRequests=[];
      page.on('pageerror', e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))failedAssets.push(r.url());});
      page.on('request',r=>{if(/\/assets\/banner\/.*(?:webm|mp4|part[12])$/.test(r.url()))videoRequests.push(r.url());});
      await page.goto(url+'#teachers',{waitUntil:'load'});
      const cards=page.locator('#cards .card'), count=page.locator('#topic-count');
      const category=k=>page.locator('button[data-filter="category"][data-value="'+k+'"]');
      const advanced=page.locator('#topic-advanced'), query=page.locator('#topic-query');
      assert.equal(await page.locator('.cinema-hero').count(),1);
      await page.waitForFunction(()=>document.querySelector('.cinema-poster')?.naturalWidth>0);
      assert.equal(await page.locator('.cinema-steps > div').count(),3);
      const model=await page.locator('.cinema-model').innerText();
      assert.ok(model.includes('質量 = 40 × 倍率³ kg')&&model.includes('身長1.5m・質量40kg')&&model.includes('骨の負担の倍率'));
      const teacherSources=await page.locator('.cinema-model .cinema-sources a').evaluateAll(nodes=>nodes.map(a=>a.href));
      assert.ok(model.includes('直径がその2倍')&&model.includes('強度を判定しない'));
      assert.equal(videoRequests.length,0,'reduced-motion should not download video automatically');
      const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'horizontal overflow at '+width);
      await noOverflow();
      await page.locator('.cinema-start').click();
      await count.waitFor();
      assert.equal(new URL(page.url()).hash,'#home');
      assert.equal(await page.locator('#cards a[href="#s55-20"] img').getAttribute('src'),'assets/img/s55-20.webp');
      assert.ok(await cards.evaluateAll(nodes=>nodes.length===30 && nodes.every(node=>{
        const img=node.querySelector('img'), credit=node.querySelector('.lab-credit');
        return img?.loading==='lazy' && img.alt && img.offsetWidth && credit?.offsetWidth &&
          credit.innerText==='AI生成イメージ';
      })));
      assert.equal(await page.locator('.cinema-hero,.cinema-steps').count(),0);
      assert.equal(await cards.count(),30);
      assert.equal(await advanced.evaluate(e=>e.open),false);
      assert.equal(await category('all').getAttribute('aria-pressed'),'true');
      await noOverflow();
      assert.equal(await page.evaluate(()=>document.activeElement.tagName),'H2');
      for(const [key,n] of [['space',7],['life',7],['body',9],['nature',4],['physics',3],['all',30]]) {
        await category(key).click();
        assert.equal(await cards.count(),n,key+' count at '+width);
        assert.equal(await category(key).getAttribute('aria-pressed'),'true');
        await noOverflow();
      }
      await category('space').click();
      await advanced.locator('summary').click();
      await query.fill('うちゅう ひかり');
      assert.equal(await cards.count(),2);
      await query.fill('該当なしXYZ');
      assert.equal(await cards.count(),0);
      assert.ok(await page.locator('.discovery-empty').isVisible());
      await query.fill('うちゅう ひかり');
      await page.locator('#cards a[href="#s55-04"]').click();
      await page.locator('.k40-ticks button').last().click();
      assert.match(await page.locator('.k40-setting output').innerText(),/41万/);
      await noOverflow();
      await openTeacherModel(page,'s55-04');
      await page.locator('#values button').last().click();
      assert.ok((await page.locator('#selected').innerText()).includes('410,000'));
      await noOverflow();
      await page.locator('nav a[href="#home"]').click();
      await count.waitFor();
      assert.equal(await cards.count(),2);
      assert.equal(await query.inputValue(),'うちゅう ひかり');
      assert.equal(await advanced.evaluate(e=>e.open),true);
      await page.locator('#topic-reset').click();
      assert.equal(await cards.count(),30);
      assert.equal(await query.evaluate(e=>e===document.activeElement),true);
      await advanced.locator('summary').click();
      await category('life').click();
      await page.locator('#topic-reset').click();
      assert.equal(await category('all').evaluate(e=>e===document.activeElement),true);
      assert.equal(await cards.count(),30);
      await noOverflow();
      await page.locator('#cards a[href="#s55-02"]').click();
      await openTeacherModel(page,'s55-02');
      await page.locator('#model-025').waitFor();
      assert.equal(await page.locator('.jump-lane').count(),2);
      assert.equal(await page.locator('#model-jump-play').isVisible(),false,'reduced motion');
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const v=[0.5,1,2,3,5][i];
        const actual=await page.locator('.jump-marker').evaluateAll(ns=>ns.map(n=>parseFloat(n.style.bottom)));
        [9.81,1.62].forEach((gravity,j)=>assert.ok(Math.abs(actual[j]-100*v*v/(2*gravity*8))<0.001));
        await noOverflow();
      }
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-10"]').click();
      await openTeacherModel(page,'s55-10');
      await page.locator('#model-025').waitFor();
      for(let i=0;i<5;i++){
        const depth=[0,10,100,1000,11000][i];
        await page.locator('#values button').nth(i).click();
        assert.ok(Math.abs(parseFloat(await page.locator('.pressure-marker').evaluate(e=>e.style.top))-100*depth/11000)<0.001);
        assert.ok(Math.abs(parseFloat(await page.locator('.pressure-meter>div').evaluate(e=>e.style.width))-100*depth/11000)<0.001);
        await noOverflow();
      }
      console.log('PASS: '+width+'px model visualization, all jump and depth conditions, reduced motion');
      for(const [id,kind,conditions,max] of [['s55-01','human',[1,2,3,5,10],10],['s55-03','planet',[0.5,1,1.5,2,3],3]]){
        await page.locator('nav a[href="#home"]').click();
        await page.locator('#cards a[href="#'+id+'"]').click();
        await openTeacherModel(page,id);
        await page.locator('#model-026').waitFor();
        for(let i=0;i<conditions.length;i++){
          const r=conditions[i];
          await page.locator('#values button').nth(i).click();
          const sizes=await page.locator('.scale026-object').evaluateAll(ns=>ns.map(n=>{
            const b=n.getBoundingClientRect(),lane=n.parentElement.getBoundingClientRect();
            return {h:b.height,w:b.width,laneW:lane.width,style:parseFloat(n.style.height),left:b.left,right:b.right,laneLeft:lane.left,laneRight:lane.right};
          }));
          assert.equal(sizes.length,2);
          assert.ok(sizes.every(s=>s.h>0&&s.w>0&&s.left>=s.laneLeft-1&&s.right<=s.laneRight+1),'object fits its lane');
          assert.ok(Math.abs(sizes[0].style-100/max)<0.001);
          assert.ok(Math.abs(sizes[1].style-100*r/max)<0.001);
          assert.ok(Math.abs(sizes[1].h-sizes[0].h*r)<1);
          assert.ok(Math.abs(sizes[1].w-sizes[0].w*r)<1);
          const values=await page.locator('.scale026-stat strong').allTextContents();
          const expected=kind==='human'?[r,r*r,r*r*r]:[r,r*r*r,r];
          assert.deepEqual(values,expected.map(x=>x.toLocaleString('ja-JP',{maximumFractionDigits:3})+' 倍'));
          await noOverflow();
        }
      }
      console.log('PASS: '+width+'px human and planet size ratios, all conditions, output labels');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-04"]').click();
      await openTeacherModel(page,'s55-04');
      await page.locator('#model-027').waitFor();
      assert.equal(await page.locator('#light027-play').isVisible(),false);
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const t=[350000,370000,384400,400000,410000][i]/299792.458;
        const readings=await page.locator('.light027-readings strong').allTextContents();
        assert.deepEqual(readings,[t,2*t].map(v=>v.toLocaleString('ja-JP',{maximumFractionDigits:3})+' 秒'));
        await noOverflow();
      }
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-19"]').click();
      await openTeacherModel(page,'s55-19');
      await page.locator('#model-027').waitFor();
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const p=i*25;
        const values=await page.locator('.float027-force strong').allTextContents();
        assert.deepEqual(values,[981,981*p/100,981*(100-p)/100].map(v=>v.toLocaleString('ja-JP',{maximumFractionDigits:3})+' N'));
        const bars=await page.locator('.float027-bar span').evaluateAll(ns=>ns.map(n=>parseFloat(n.style.width)));
        [100,p,100-p].forEach((v,j)=>assert.ok(Math.abs(bars[j]-v)<.001));
        const submerged=await page.locator('.float027-object').evaluate(n=>{const r=n.getBoundingClientRect(),line=n.parentElement.querySelector('.float027-waterline').getBoundingClientRect().top;return 100*Math.max(0,Math.min(r.height,r.bottom-line))/r.height;});
        assert.ok(Math.abs(submerged-p)<1.5,'submerged volume ratio '+p+' at '+width);
        await noOverflow();
      }
      console.log('PASS: '+width+'px light times and buoyancy force and immersion conditions');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-24"]').click();
      await openTeacherModel(page,'s55-24');
      await page.locator('#model-028').waitFor();
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const h=[5,15,25,40,45][i],apex=Math.max(0,42-h);
        assert.ok(Math.abs(parseFloat(await page.locator('.rain028-point.sun').evaluate(n=>n.style.bottom))-100*h/50)<.001);
        assert.equal(await page.locator('.rain028-point.apex').count(),apex>0?1:0);
        if(apex>0)assert.ok(Math.abs(parseFloat(await page.locator('.rain028-point.apex').evaluate(n=>n.style.bottom))-100*apex/50)<.001);
        else assert.ok(await page.locator('.rain028-hidden').isVisible());
        assert.deepEqual(await page.locator('.rain028-labels strong').allTextContents(),[h+'°',apex>0?apex+'°':'見えない']);
        await noOverflow();
      }
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-26"]').click();
      await openTeacherModel(page,'s55-26');
      await page.locator('#model-028').waitFor();
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const a=i-2,weight=60*9.81,support=60*(9.81+a),max=60*11.81;
        const values=await page.locator('.float027-force strong').allTextContents();
        assert.deepEqual(values,[support,weight].map(v=>v.toLocaleString('ja-JP',{maximumFractionDigits:3})+' N'));
        const arrows=await page.locator('.lift028-arrow').evaluateAll(ns=>ns.map(n=>({height:n.getBoundingClientRect().height,lane:n.parentElement.getBoundingClientRect().height,pct:parseFloat(n.style.height)})));
        assert.equal(arrows.length,2);
        assert.ok(arrows.every(n=>n.height>0&&n.lane>0));
        [support,weight].forEach((v,j)=>{assert.ok(Math.abs(arrows[j].pct-100*v/max)<.001);assert.ok(Math.abs(arrows[j].height-arrows[j].lane*v/max)<1);});
        assert.ok(Math.abs(arrows[0].lane-arrows[1].lane)<1);
        assert.equal(await page.locator('.scale026-stat strong').innerText(),a>0?'上向き':a<0?'下向き':'なし');
        assert.ok((await page.locator('.float027-balance').innerText()).includes(a===0?'0 N（つり合い）':(a>0?'上向き':'下向き')+' '+Math.abs(60*a)+' N'));
        await noOverflow();
      }
      console.log('PASS: '+width+'px rainbow angles and elevator force arrows, all conditions');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-13"]').click();
      await openTeacherModel(page,'s55-13');
      await page.locator('#model-030').waitFor();
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const p=i*25,theta=Math.PI*p/100;
        const position=50*(1-Math.cos(theta));
        const speedRatio=p===0||p===100?0:100*Math.sin(theta);
        assert.ok(Math.abs(parseFloat(await page.locator('.tunnel030-marker').evaluate(n=>n.style.left))-position)<.001);
        assert.ok(Math.abs(parseFloat(await page.locator('.tunnel030-speed .float027-bar span').evaluate(n=>n.style.width))-speedRatio)<.001);
        const stats=await page.locator('.tunnel030 .scale026-stat strong').allTextContents();
        const fmt=(x,d)=>x.toLocaleString('ja-JP',{maximumFractionDigits:d});
        assert.deepEqual(stats,[fmt(Math.PI*Math.sqrt(6371000/9.81)*p/6000,1)+' 分',fmt(6371*(1-Math.cos(theta)),1)+' km',fmt(p===0||p===100?0:Math.sqrt(6371000*9.81)*Math.sin(theta)/1000,2)+' km/s']);
        await noOverflow();
      }
      console.log('PASS: '+width+'px gravity tunnel, all five time conditions and speed profile');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-14"]').click();
      await openTeacherModel(page,'s55-14');
      await page.locator('#model-031').waitFor();
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const r=[1.1,1.5,2,5,10][i],minutes=60*Math.sqrt(1-1/r);
        const fmt=v=>v.toLocaleString('ja-JP',{maximumFractionDigits:2});
        assert.deepEqual(await page.locator('.clock031-ring strong').allTextContents(),[fmt(60),fmt(minutes)]);
        const bars=await page.locator('.clock031-card .float027-bar span').evaluateAll(ns=>ns.map(n=>parseFloat(n.style.width)));
        assert.ok(Math.abs(bars[0]-100)<.001&&Math.abs(bars[1]-100*minutes/60)<.001);
        assert.ok(Math.abs(parseFloat(await page.locator('.clock031-marker').evaluate(n=>n.style.left))-100*(r-1)/9)<.001);
        assert.equal(await page.locator('.clock031-card.near .clock031-ring').getAttribute('aria-label'),fmt(minutes)+' 分');
        assert.ok((await page.locator('#model-031 .float027-balance').innerText()).includes(fmt(60-minutes)));
        await noOverflow();
      }
      console.log('PASS: '+width+'px black hole clocks, all five ratios and elapsed time bars');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-27"]').click();
      await openTeacherModel(page,'s55-27');
      await page.locator('.muscle032-model').waitFor();
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        await page.locator('button[data-axis="0"][data-option="'+i+'"]').click();
        await page.locator('button[data-axis="1"][data-option="'+j+'"]').click();
        const trend=j===0?'長期の変化はまだ分からない':['たんぱく質の量が増える方向','たんぱく質の量の差は0','たんぱく質の量が減る方向'][i];
        assert.equal(await page.locator('.muscle032-result strong').innerText(),trend);
        assert.equal(await page.locator('.muscle032-symbol').innerText(),['＞','＝','＜'][i]);
        assert.equal(await page.locator('.muscle032-bar').count(),0);
        await noOverflow();
      }
      console.log('PASS: '+width+'px muscle protein turnover, all six conditions and comparison symbols');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-28"]').click();
      await openTeacherModel(page,'s55-28');
      await page.locator('#model-033').waitFor();
      for(let i=0;i<5;i++){
        await page.locator('#values button').nth(i).click();
        const km=[10000,20000,40000,60000,100000][i],laps=km/40000;
        const segments=[0,1,2].map(n=>Math.max(0,Math.min(1,laps-n)));
        assert.deepEqual(await page.locator('.vessel033-ring strong').allTextContents(),segments.map(x=>Math.round(100*x)+'%'));
        const bars=await page.locator('.vessel033-lap .float027-bar span').evaluateAll(ns=>ns.map(n=>parseFloat(n.style.width)));
        bars.forEach((v,n)=>assert.ok(Math.abs(v-100*segments[n])<.001));
        const rings=await page.locator('.vessel033-ring').evaluateAll(ns=>ns.map(n=>parseFloat(n.style.getPropertyValue('--lap'))));
        rings.forEach((v,n)=>assert.ok(Math.abs(v-100*segments[n])<.001));
        const stats=await page.locator('.vessel033 .scale026-stat strong').allTextContents();
        assert.deepEqual(stats,[km.toLocaleString('ja-JP')+' km','40,000 km',laps.toLocaleString('ja-JP',{maximumFractionDigits:2})+' 周']);
        assert.ok((await page.locator('#model-033').innerText()).includes('実測値'));
        await noOverflow();
      }
      console.log('PASS: '+width+'px vessel-length comparison, all five assumptions and lap rings');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-29"]').click();
      await openTeacherModel(page,'s55-29');
      await page.locator('#model-036').waitFor();
      for(let i=0;i<5;i++){
        const rate=[50,60,75,90,100][i];
        await page.locator('#values button').nth(i).click();
        const expected=[rate,rate*60,rate*1440].map(n=>n.toLocaleString('ja-JP')+' 回');
        assert.deepEqual(await page.locator('.pulse036-value').allTextContents(),expected);
        assert.deepEqual(await page.locator('#results .row strong').allTextContents(),expected);
        const bar=await page.locator('.pulse036-meter .float027-bar span').evaluate(n=>parseFloat(n.style.width));
        assert.ok(Math.abs(bar-rate)<.001);
        assert.ok((await page.locator('#model-036').innerText()).includes('健康判定'));
        await noOverflow();
      }
      console.log('PASS: '+width+'px heartbeat time progression, all five assumptions and output values');
      await page.locator('nav a[href="#home"]').click();
      await page.locator('#cards a[href="#s55-30"]').click();
      await openTeacherModel(page,'s55-30');
      await page.locator('.plant037-model').waitFor();
      const plantExpected=['振動だけによる増加は確認されなかった','食害への反応が対照群より強かった','食害への反応を比べる対照群'];
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){
        await page.locator('button[data-axis="0"][data-option="'+i+'"]').click();
        await page.locator('button[data-axis="1"][data-option="'+j+'"]').click();
        const expected=plantExpected[j===0?0:i===0?1:2];
        assert.equal(await page.locator('.plant037-status').innerText(),expected);
        assert.equal(await page.locator('.plant037-result').getAttribute('data-primed'),String(i===0&&j===1));
        assert.equal(await page.locator('#visual-result .facts dd').last().innerText(),expected);
        assert.ok((await page.locator('.plant037-caption').innerText()).includes('実測図ではありません')||(await page.locator('.plant037-caption').innerText()).includes('測った図ではありません'));
        await noOverflow();
      }
      console.log('PASS: '+width+'px plant vibration study, all eight conditions and evidence labels');
      const topics=await page.evaluate(()=>items.map(a=>({id:a.id,title:a.title,kind:a.kind||'number',correct:a.correct,choices:a.choices,why:a.why,axes:a.axes||[],sources:a.sources,hasPhoto:Boolean(pictures[a.id])})));
      assert.equal(topics.length,30);
      let comparisons=0,answers=0;
      for(const t of topics){
        await page.evaluate(id=>location.hash='#'+id,t.id);
        const view='#knob-stage-040';
        await page.locator(view+'[data-topic="'+t.id+'"]').waitFor();
        {
          assert.equal(await page.evaluate(()=>document.activeElement.id),'knob-040-title');
          const real=page.locator('.lab-real img[loading="lazy"]');
          const hasReal=['s55-24','s55-26','s55-29'].includes(t.id);
          assert.equal(await real.count(),hasReal?1:0);
          if(hasReal && width===390) assert.ok(await real.evaluate(img=>
            !img.offsetWidth || img.getBoundingClientRect().top+scrollY>=innerHeight),t.id);
          await page.locator('.k40-ticks button').first().click();
          if(t.id==='s55-20'){
            assert.equal(await page.locator('.k40-display .nav-model .k43-cues span').count(),4);
            assert.equal(await page.locator('.k40-display img, .k40-display .k41-credit').count(),0);
          }
          if(hasReal){
            assert.ok(await real.evaluate(img=>img.nextElementSibling.getBoundingClientRect().top>=img.getBoundingClientRect().bottom));
            assert.ok(await real.isVisible());
            const file=t.id==='s55-24'?'s55-24-real':t.id;
            assert.equal(await real.getAttribute('src'),'assets/img/'+file+'.webp');
            await real.scrollIntoViewIfNeeded();
            await real.evaluate(img=>img.decode());
            assert.equal(await page.locator('.lab-real .lab-credit').innerText(),'AI生成イメージ');
          }
          await noOverflow();
        }
        assert.equal(await page.locator('#progress-038-topic').count(),1);
        assert.equal(await page.locator('#progress-038-earn').count(),1);
        const related=page.locator('#related-039 .related039-card');
        assert.equal(await related.count(),3);
        const targetIds=await related.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href').slice(1)));
        assert.equal(new Set(targetIds).size,3);
        assert.ok(targetIds.every(id=>id!==t.id&&topics.some(candidate=>candidate.id===id)));
        assert.ok((await related.locator('.related039-question').allTextContents()).every(q=>q.trim()));
        const images=related.locator('img[loading="lazy"][alt]');
        assert.deepEqual(await images.evaluateAll(nodes=>nodes.map(img=>img.getAttribute('src'))),
          targetIds.map(id=>'assets/img/'+id+'.webp'));
        assert.deepEqual(await related.locator('.lab-credit').allTextContents(),Array(3).fill('AI生成イメージ'));
        if(t.id==='s55-21'){
          const bird=page.locator('#related-039 a[href="#s55-20"] img');
          assert.equal(await bird.getAttribute('src'),'assets/img/s55-20.webp');
          await bird.scrollIntoViewIfNeeded();
          assert.ok(await bird.evaluate(async img=>{
            await img.decode();
            return img.nextElementSibling.getBoundingClientRect().top>=img.getBoundingClientRect().bottom;
          }));
        }
        await openTeacherModel(page,t.id);
        const flow=page.locator('#labflow'),predict=page.locator('.labflow-1'),trial=page.locator('.labflow-2'),reason=page.locator('.labflow-3');
        assert.deepEqual(await flow.locator('button span:last-child').allTextContents(),['予想する','試す','理由を知る']);
        assert.equal(await predict.locator('h2').textContent(),t.title);
        if(t.hasPhoto){
          assert.equal(await predict.locator('.labflow-preview').count(),1);
          assert.equal(await predict.locator('.labphoto').count(),0);
          const photoPanel=t.id==='s55-01'?trial:reason;
          assert.equal(await photoPanel.locator('.labphoto img').count(),1);
          assert.ok(await photoPanel.locator('.labphoto img').getAttribute('alt'));
          assert.ok((await photoPanel.locator('.labphoto figcaption').innerText()).includes('AI生成イメージ'));
        }
        const links=await reason.locator('a[href^="https://"]').evaluateAll(ns=>ns.map(n=>n.getAttribute('href')));
        if(t.id==='s55-01'){
          assert.equal(links.length,0);
          assert.ok(t.sources.every(s=>teacherSources.includes(s[1])));
          assert.equal(await reason.locator(':scope > p').count(),3);
        }else assert.ok(t.sources.every(s=>links.includes(s[1])));
        await flow.locator('[data-stage="1"]').click();
        assert.equal(await page.evaluate(()=>document.activeElement.textContent),t.title);
        for(let i=0;i<t.choices.length;i++){
          const b=predict.locator('#choices button').nth(i);await b.click();
          assert.equal(await b.getAttribute('aria-pressed'),'true');
          assert.equal(await predict.locator('#choices button[aria-pressed="true"]').count(),1);
          assert.ok((await predict.locator('#answer').innerText()).includes(i===t.correct?'正解！':'もう一度考えてみよう。'));
          assert.ok((await predict.locator('#answer').innerText()).includes(t.why));answers++;
        }
        await predict.locator('.labflow-next').click();
        assert.equal(await page.evaluate(()=>document.activeElement.closest('.labflow-panel').classList.contains('labflow-2')),true);
        if(t.kind==='visual'){
          const combinations=t.axes.reduce((acc,ax)=>acc.flatMap(prefix=>ax.options.map((_,i)=>[...prefix,i])),[[]]);
          for(const state of combinations){
            for(let axis=0;axis<state.length;axis++){
              const b=trial.locator('button[data-axis="'+axis+'"][data-option="'+state[axis]+'"]');
              if(await b.getAttribute('aria-pressed')!=='true')await b.click();
              assert.equal(await b.getAttribute('aria-pressed'),'true');
            }
            const result=await trial.locator('#visual-result').innerText();
            assert.ok(result.trim()&&!/\b(?:NaN|undefined|Infinity)\b/.test(result),'invalid result '+t.id);
            assert.ok(await trial.locator('#visual-result .facts div').count()>0);
            comparisons++;await noOverflow();
          }
        }else{
          assert.ok(await trial.locator('#values button').count()>0);
          assert.ok(await trial.locator('#results .row').count()>0);
        }
        await trial.locator('.labflow-next').click();
        assert.equal(await page.evaluate(()=>document.activeElement.closest('.labflow-panel').classList.contains('labflow-3')),true);
        await noOverflow();
      }
      assert.equal(comparisons,119);
      console.log('PASS: '+width+'px all '+topics.length+' topics, '+answers+' answer operations, '+comparisons+' qualitative conditions, stage navigation and retained sources');
      assert.deepEqual(errors,[]);
      assert.deepEqual(failedAssets,[]);
      console.log('PASS: '+width+'px categories, keyboard focus, search, reset, return and numeric experiment');
      await context.close();
    }
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    await page.goto(url+'#teachers',{waitUntil:'load'});
    await page.locator('.cinema-controls').click();
    await page.waitForFunction(()=>{const v=document.querySelector('.cinema-hero video');return v&&!v.hidden&&!v.paused&&v.readyState>=2},{},{timeout:30000});
    const meta=await page.locator('.cinema-hero video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration}));
    assert.equal(meta.width,1680);assert.equal(meta.height,720);assert.ok(Math.abs(meta.duration-15)<0.6);
    await page.locator('.cinema-controls').click();
    assert.ok(await page.locator('.cinema-hero video').evaluate(v=>v.paused));
    console.log('PASS: desktop banner metadata, manual play and pause');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('.cinema-try').click();
    await openTeacherModel(page,'s55-02');
    await page.locator('#model-jump-play').waitFor({state:'visible'});
    await page.locator('#values button').first().click();
    await page.locator('#model-jump-play').click();
    await page.waitForFunction(()=>document.querySelector('#model-jump-play')?.textContent.includes('停止'));
    await page.waitForFunction(()=>document.querySelector('#model-jump-play')?.textContent.includes('再生')&&[...document.querySelectorAll('.jump-marker')].every(n=>parseFloat(n.style.bottom)===0));
    await page.locator('#model-jump-reset').click();
    assert.ok(await page.locator('.jump-marker').last().evaluate(n=>parseFloat(n.style.bottom)>0));
    console.log('PASS: jump playback, landing and peak reset');
    await page.evaluate(()=>location.hash='#teachers/s55-04');
    await page.locator('#light027-play').waitFor({state:'visible'});
    await page.locator('#values button').first().click();
    await page.locator('#light027-play').click();
    await page.waitForFunction(()=>document.querySelector('#light027-play')?.textContent.includes('停止'));
    await page.waitForFunction(()=>document.querySelector('#light027-phase')?.textContent==='地球に到着'&&document.querySelector('#light027-play')?.textContent.includes('光を送る'));
    assert.equal(await page.locator('.light027-dot').evaluate(n=>parseFloat(n.style.left)),0);
    assert.equal(await page.locator('#light027-clock').innerText(),(2*350000/299792.458).toFixed(3)+' 秒');
    await page.locator('#light027-reset').click();
    assert.equal(await page.locator('#light027-clock').innerText(),'0.000 秒');
    console.log('PASS: light round-trip playback, arrival and reset');
    await page.close();
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
