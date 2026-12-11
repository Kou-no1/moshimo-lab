/* S55 v0.2.5: model-driven experiment displays. No persistence or external requests. */
(function(g){
'use strict';
const format=(v,d=3)=>v.toLocaleString('ja-JP',{maximumFractionDigits:d});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function jumpData(item,v){
  if(!Number.isFinite(v)||v<=0||!item.values.includes(v))return null;
  const heights=item.outputs.map(x=>x[2](v));
  const max=Math.ceil(Math.max(...item.values.flatMap(x=>item.outputs.map(o=>o[2](x)))));
  return {v,max,heights,durations:heights.map(h=>4*h/v)};
}
function jumpAt(data,seconds){
  return data.heights.map((h,i)=>{
    const T=data.durations[i],t=clamp(seconds,0,T);
    return 4*h*(t/T)*(1-t/T);
  });
}
function pressureData(item,depth){
  if(!Number.isFinite(depth)||!item.values.includes(depth))return null;
  const maxDepth=Math.max(...item.values);
  const [water,absolute]=item.outputs.map(x=>x[2](depth));
  return {depth,maxDepth,water,absolute,maxPressure:item.outputs[0][2](maxDepth),depthRatio:depth/maxDepth};
}
let stop=()=>{};
function section(root){
  let node=root.querySelector('#model-025');
  if(!node){node=root.ownerDocument.createElement('section');node.id='model-025';node.className='model-025';node.setAttribute('aria-labelledby','model-025-title');root.querySelector('#selected').after(node);}
  return node;
}
function drawJump(root,item,v){
  const data=jumpData(item,v);if(!data)return;
  const node=section(root);
  node.innerHTML='<h3 id="model-025-title">地球と月でジャンプ！</h3><p class="model025-sub">同じ速さで真上に跳ぶ模型・共通の高さの目盛り</p>'
    +'<div class="jump-stage" role="img" aria-label="地球の最高点 '+format(data.heights[0])+' メートル、月の最高点 '+format(data.heights[1])+' メートル。共通目盛り。">'
    +'<div class="jump-scale" aria-hidden="true">'+[1,.75,.5,.25,0].map(n=>'<span style="bottom:'+n*100+'%">'+format(n*data.max,1)+' m</span>').join('')+'</div>'
    +['地球','月'].map((label,i)=>'<div class="jump-lane '+(i?'moon':'earth')+'" aria-hidden="true"><div class="jump-lane-grid"></div><div class="jump-apex" style="bottom:'+100*data.heights[i]/data.max+'%"></div><div class="jump-marker" style="bottom:'+100*data.heights[i]/data.max+'%">●</div></div>').join('')+'</div>'
    +'<div class="jump-readings">'+['地球','月'].map((label,i)=>'<div><span>'+label+'</span><strong>'+format(data.heights[i])+' m</strong><small>最高点</small></div>').join('')+'</div>'
    +'<div class="jump-actions"><button type="button" class="primary" id="model-jump-play">▶ ジャンプを再生</button><button type="button" id="model-jump-reset">最高点を表示</button></div>'
    +'<p class="model025-sub" id="model-motion-note">丸は位置の目印。点線は最高点。実際の秒数で動く模型です（人体の縮尺ではありません）。</p>';
  const markers=[...node.querySelectorAll('.jump-marker')],play=node.querySelector('#model-jump-play'),reset=node.querySelector('#model-jump-reset');
  const motion=g.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,active=false;
  function setHeights(h){markers.forEach((m,i)=>m.style.bottom=(100*clamp(h[i]/data.max,0,1))+'%');}
  function cancel(){if(frame)g.cancelAnimationFrame(frame);frame=0;active=false;play.textContent='▶ ジャンプを再生';}
  function showPeak(){cancel();setHeights(data.heights);}
  function sync(){play.hidden=motion.matches;reset.hidden=motion.matches;if(motion.matches)showPeak();}
  function start(){
    if(motion.matches){showPeak();return;}
    if(active){cancel();return;}
    cancel();active=true;play.textContent='■ 停止';setHeights([0,0]);
    let begin=null;
    const tick=now=>{
      if(!node.isConnected){cancel();return;}
      if(begin===null)begin=now;
      const t=(now-begin)/1000;
      if(t>=Math.max(...data.durations)){setHeights([0,0]);cancel();return;}
      setHeights(jumpAt(data,t));frame=g.requestAnimationFrame(tick);
    };
    frame=g.requestAnimationFrame(tick);
  }
  play.addEventListener('click',start);reset.addEventListener('click',showPeak);
  motion.addEventListener?.('change',sync);sync();
  const observer=new MutationObserver(()=>{if(!node.isConnected)dispose();});
  observer.observe(root,{childList:true,subtree:true});
  function dispose(){cancel();motion.removeEventListener?.('change',sync);observer.disconnect();}
  stop=dispose;
}
function drawPressure(root,item,depth){
  const d=pressureData(item,depth);if(!d)return;
  const node=section(root);
  node.innerHTML='<h3 id="model-025-title">どこまで潜る？</h3><p class="model025-sub">海面からの深さと水による圧力（模型）</p>'
    +'<div class="pressure-compare"><div class="pressure-stage" role="img" aria-label="深さ '+format(depth,0)+' メートル。海面から11,000メートルの共通目盛り。">'
    +'<div class="pressure-scale" aria-hidden="true">'+[0,.25,.5,.75,1].map(r=>'<span style="top:'+r*100+'%">'+format(d.maxDepth*r,0)+' m</span>').join('')+'</div>'
    +'<div class="pressure-water" aria-hidden="true"><div class="pressure-marker" style="top:'+100*d.depthRatio+'%"></div></div></div>'
    +'<div class="pressure-readings"><span>深さ</span><strong>'+format(depth,0)+' m</strong><span>水による圧力</span><strong>'+format(d.water)+' MPa</strong>'
    +'<div class="pressure-meter" aria-hidden="true"><div style="width:'+100*d.water/d.maxPressure+'%"></div></div><small>最大深さでの水圧を100%とした共通尺度</small>'
    +'<span>絶対圧（大気圧を含む）</span><strong>'+format(d.absolute)+' MPa</strong></div></div>'
    +'<p class="model025-sub">深さの目盛りは線形です。浅い地点の位置の差は小さく見えます。探査機や人の安全性を示す図ではありません。</p>';
}
function draw(root,item,v){
  stop();stop=()=>{};
  if(item.id==='s55-02')drawJump(root,item,v);
  else if(item.id==='s55-10')drawPressure(root,item,v);
}
g.S55_MODEL_025=Object.freeze({jumpData,jumpAt,pressureData,draw});
})(globalThis);
