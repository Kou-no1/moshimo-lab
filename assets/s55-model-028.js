/* S55 v0.2.8: rainbow elevation and elevator force models. */
(function(g){
'use strict';
const fmt=(n,d=3)=>n.toLocaleString('ja-JP',{maximumFractionDigits:d});
function rainbowData(item,h){
  if(item.id!=='s55-24'||!Number.isFinite(h)||!item.values.includes(h))return null;
  const [sun,apex]=item.outputs.map(o=>o[2](h));
  return {sun,apex,visible:apex>0,scale:50};
}
function elevatorData(item,a){
  if(item.id!=='s55-26'||!Number.isFinite(a)||!item.values.includes(a))return null;
  const [weight,support]=item.outputs.map(o=>o[2](a));
  const max=Math.max(...item.values.flatMap(v=>item.outputs.map(o=>o[2](v))));
  return {a,weight,support,net:support-weight,max};
}
function section(root){
  let node=root.querySelector('#model-028');
  if(!node){
    node=root.ownerDocument.createElement('section');node.id='model-028';node.className='model-025 model-028';
    node.setAttribute('aria-labelledby','model-028-title');root.querySelector('#selected').after(node);
  }
  return node;
}
function drawRainbow(root,item,v){
  const d=rainbowData(item,v);if(!d)return;
  const node=section(root);
  const pct=x=>100*x/d.scale;
  const lanes='<div class="rain028-sky"><div class="rain028-point sun" style="bottom:'+pct(d.sun)+'%"><span></span></div></div>'
    +'<div class="rain028-sky opposite">'+(d.visible?'<div class="rain028-point apex" style="bottom:'+pct(d.apex)+'%"><span></span></div>':'<div class="rain028-hidden">地平線より上には<br>見えない</div>')+'</div>';
  node.innerHTML='<h3 id="model-028-title">虹のいちばん高いところは？</h3>'
    +'<p class="model025-sub">太陽と虹を見る向きは反対。地平線からの角度を同じ目盛りで比べる。</p>'
    +'<div class="rain028-stage" role="img" aria-label="太陽の高度 '+fmt(d.sun)+' 度。'+(d.visible?'主虹の上端 '+fmt(d.apex)+' 度。':'主虹は地平線より上に出ない。')+'太陽と虹は反対の向き。">'
    +'<div class="rain028-scale">'+[0,10,20,30,40,50].map(n=>'<span style="bottom:'+pct(n)+'%">'+n+'°</span>').join('')+'</div>'+lanes+'</div>'
    +'<div class="rain028-labels"><div>太陽の方向<strong>'+fmt(d.sun)+'°</strong></div><div>太陽と反対の方向<strong>'+(d.visible?fmt(d.apex)+'°':'見えない')+'</strong></div></div>'
    +'<div class="float027-balance" role="status">'+(d.visible?'太陽が高いほど、虹の上端は低くなる。':'太陽の高度が約42°以上では、この条件の主虹は地平線より上に出ない。')+'</div>'
    +'<p class="model025-sub">主虹の赤い外縁の上端を点で示す角度の模式図。虹全体の形ではありません。水滴・平らな地面・太陽を背にした観察を仮定。太陽を直接見ないでください。</p>';
}
function forceBar(label,v,max,kind){
  return '<div class="float027-force '+kind+'"><div><span>'+label+'</span><strong>'+fmt(v)+' N</strong></div><div class="float027-bar" aria-hidden="true"><span style="width:'+100*v/max+'%"></span></div></div>';
}
function drawElevator(root,item,v){
  const d=elevatorData(item,v);if(!d)return;
  const node=section(root),direction=d.a>0?'上向き':d.a<0?'下向き':'なし';
  const forceDirection=d.a>0?'上向き':d.a<0?'下向き':'0';
  const arrow=(kind,f)=>'<div class="lift028-arrow '+kind+'" style="height:'+100*f/d.max+'%"></div>';
  node.innerHTML='<h3 id="model-028-title">体重計の示す力はどう変わる？</h3><p class="model025-sub">質量60kgの人・エレベーター内の模型</p>'
    +'<div class="lift028-compare"><div class="lift028-stage" role="img" aria-label="重力は下向き '+fmt(d.weight)+' ニュートン。体重計からの力は上向き '+fmt(d.support)+' ニュートン。矢印は共通尺度。">'
    +'<div class="lift028-arrow-label">↑ 体重計からの力</div><div class="lift028-lane up">'+arrow('up',d.support)+'</div>'
    +'<div class="lift028-person"><span>人</span></div><div class="lift028-lane down">'+arrow('down',d.weight)+'</div><div class="lift028-arrow-label">↓ 重力</div></div>'
    +'<div class="float027-forces">'+forceBar('↑ 体重計が支える力',d.support,d.max,'buoyancy')+forceBar('↓ 重力',d.weight,d.max,'weight')
    +'<div class="scale026-stat"><span>加速度の向き</span><strong>'+direction+'</strong><small>'+fmt(d.a)+' m/s²（上向きを正）</small></div></div></div>'
    +'<div class="float027-balance" role="status">合力：'+(d.a===0?'0 N（つり合い）':forceDirection+' '+fmt(Math.abs(d.net))+' N')+'</div>'
    +'<p class="model025-sub">矢印の長さと棒は同じ最大値 '+fmt(d.max)+' N を基準にした比較。加速度の向きは移動の向きとは異なります。質量と重力は変わらず、実際の機器の安全性を判定する模型ではありません。</p>';
}
function draw(root,item,v){if(item.id==='s55-24')drawRainbow(root,item,v);else if(item.id==='s55-26')drawElevator(root,item,v);}
g.S55_MODEL_028=Object.freeze({rainbowData,elevatorData,draw});
})(globalThis);
