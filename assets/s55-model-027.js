/* S55 v0.2.7: light travel time and buoyancy. Uses released numerical models. */
(function(g){
'use strict';
const fmt=(n,d=3)=>n.toLocaleString('ja-JP',{maximumFractionDigits:d});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function lightData(item,distance){
  if(item.id!=='s55-04'||!Number.isFinite(distance)||!item.values.includes(distance))return null;
  const [one,round]=item.outputs.map(o=>o[2](distance));
  return {distance,one,round};
}
function lightAt(d,t){
  const s=clamp(t,0,d.round);
  return {seconds:s,position:s<=d.one?s/d.one:Math.max(0,(d.round-s)/d.one),phase:s===0?'ready':s>=d.round?'done':s<=d.one?'out':'back'};
}
function buoyancyData(item,percent){
  if(item.id!=='s55-19'||!Number.isFinite(percent)||!item.values.includes(percent))return null;
  const [weight,buoyancy,support]=item.outputs.map(o=>o[2](percent));
  return {percent,weight,buoyancy,support,max:weight};
}
function section(root){
  let node=root.querySelector('#model-027');
  if(!node){
    node=root.ownerDocument.createElement('section');node.id='model-027';node.className='model-025 model-027';
    node.setAttribute('aria-labelledby','model-027-title');root.querySelector('#selected').after(node);
  }
  return node;
}
let dispose=()=>{};
function drawLight(root,item,v){
  const d=lightData(item,v);if(!d)return;
  const node=section(root);
  node.innerHTML='<h3 id="model-027-title">光を月へ送ろう！</h3><p class="model025-sub">地球と月の間を伝わる光の往復模型</p>'
    +'<div class="light027-stage" role="img" aria-label="地球から月まで '+fmt(d.distance,0)+' キロメートル。片道 '+fmt(d.one)+' 秒、往復 '+fmt(d.round)+' 秒。位置の模式図。">'
    +'<div class="light027-body earth"><span>地球</span></div><div class="light027-track"><div class="light027-dot" style="left:0%"></div></div><div class="light027-body moon"><span>月</span></div></div>'
    +'<div class="light027-readings"><div><span>片道</span><strong>'+fmt(d.one)+' 秒</strong></div><div><span>往復</span><strong>'+fmt(d.round)+' 秒</strong></div></div>'
    +'<div class="light027-status"><span id="light027-phase">地球から出発</span><strong id="light027-clock">0.000 秒</strong></div>'
    +'<div class="jump-actions"><button type="button" class="primary" id="light027-play">▶ 光を送る</button><button type="button" id="light027-reset">はじめに戻す</button></div>'
    +'<p id="light027-note" class="model025-sub">光が月で反射して戻ると仮定し、真空中の伝わる時間を再生します。天体の大きさ・間隔は縮尺図ではなく、光の点は位置の目印です。</p>';
  const dot=node.querySelector('.light027-dot'),phase=node.querySelector('#light027-phase'),clock=node.querySelector('#light027-clock'),play=node.querySelector('#light027-play'),reset=node.querySelector('#light027-reset');
  const motion=g.matchMedia('(prefers-reduced-motion: reduce)');let frame=0,running=false;
  const names={ready:'地球から出発',out:'月へ移動中',back:'地球へ戻る途中',done:'地球に到着'};
  function render(t){const s=lightAt(d,t);dot.style.left=100*s.position+'%';phase.textContent=names[s.phase];clock.textContent=s.seconds.toFixed(3)+' 秒';}
  function stop(){if(frame)g.cancelAnimationFrame(frame);frame=0;running=false;play.textContent='▶ 光を送る';}
  function resetModel(){stop();render(0);}
  function sync(){resetModel();play.hidden=reset.hidden=motion.matches;node.querySelector('.light027-status').hidden=motion.matches;}
  function start(){
    if(motion.matches)return;
    if(running){stop();return;}
    resetModel();running=true;play.textContent='■ 停止';let begin=null;
    const tick=now=>{if(!node.isConnected){stop();return;}if(begin===null)begin=now;const t=(now-begin)/1000;render(t);if(t>=d.round){stop();return;}frame=g.requestAnimationFrame(tick);};
    frame=g.requestAnimationFrame(tick);
  }
  play.addEventListener('click',start);reset.addEventListener('click',resetModel);motion.addEventListener?.('change',sync);sync();
  const observer=new MutationObserver(()=>{if(!node.isConnected)dispose();});observer.observe(root,{childList:true,subtree:true});
  dispose=()=>{stop();motion.removeEventListener?.('change',sync);observer.disconnect();};
}
function force(label,value,max,kind){
  return '<div class="float027-force '+kind+'"><div><span>'+label+'</span><strong>'+fmt(value)+' N</strong></div><div class="float027-bar" aria-hidden="true"><span style="width:'+100*value/max+'%"></span></div></div>';
}
function drawBuoyancy(root,item,v){
  const d=buoyancyData(item,v);if(!d)return;
  const node=section(root);
  node.innerHTML='<h3 id="model-027-title">水はどれだけ支えてくれる？</h3><p class="model025-sub">100kg・体積0.1m³の直方体を、水中で静止させる模型</p>'
    +'<div class="float027-compare"><div class="float027-stage" role="img" aria-label="体積の '+fmt(d.percent,0)+' パーセントを水に沈めた直方体。水面を基準とした位置の模式図。">'
    +'<div class="float027-water"><span>水</span></div><div class="float027-waterline"></div><div class="float027-object" style="top:'+ (50-40*(1-d.percent/100)) +'%"><span>'+fmt(d.percent,0)+'%</span></div></div>'
    +'<div class="float027-forces">'+force('↓ 重力',d.weight,d.max,'weight')+force('↑ 浮力',d.buoyancy,d.max,'buoyancy')+force('↑ 外から支える力',d.support,d.max,'support')+'</div></div>'
    +'<div class="float027-balance" role="status">上向きの力 '+fmt(d.buoyancy+d.support)+' N ＝ 下向きの力 '+fmt(d.weight)+' N</div>'
    +'<p class="model025-sub">水に沈める体積の割合だけを変えます。棒は同じ力の尺度（'+fmt(d.max,0)+' Nを100%）です。物体は外から支えて静止させる条件であり、クジラの形・実測値・安全性を示す模型ではありません。</p>';
}
function draw(root,item,v){dispose();dispose=()=>{};if(item.id==='s55-04')drawLight(root,item,v);else if(item.id==='s55-19')drawBuoyancy(root,item,v);}
g.S55_MODEL_027=Object.freeze({lightData,lightAt,buoyancyData,draw});
})(globalThis);
