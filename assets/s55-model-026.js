/* S55 v0.2.6: scale comparisons from the released numerical models. */
(function(g){
'use strict';
const fmt=(x,d=3)=>x.toLocaleString('ja-JP',{maximumFractionDigits:d});
function scaleData(item,r){
  if(!Number.isFinite(r)||r<=0||!item.values.includes(r))return null;
  const max=Math.max(1,...item.values), reference=100/max, chosen=100*r/max;
  if(item.id==='s55-01'){
    const [mass,area]=item.outputs.map(o=>o[2](r)),baseMass=item.outputs[0][2](1);
    return {kind:'human',r,max,reference,chosen,height:1.5*r,mass,area,massRatio:mass/baseMass};
  }
  if(item.id==='s55-03'){
    const [massRatio,gravityRatio]=item.outputs.map(o=>o[2](r));
    return {kind:'planet',r,max,reference,chosen,massRatio,gravityRatio};
  }
  return null;
}
function card(label,value,detail){
  return '<div class="scale026-stat"><span>'+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>';
}
function lane(kind,pct){
  return '<div class="scale026-lane"><div class="scale026-object '+kind+'" style="height:'+pct+'%"></div></div>';
}
function render(d){
  const human=d.kind==='human';
  const title=human?'大きくなると、何が変わる？':'地球が大きくなると？';
  const unit=human?' m':' 倍';
  const ref=human?1.5:1, value=human?d.height:d.r;
  const aria=(human?'身長':'半径')+'の比較。基準 '+fmt(ref)+unit+'、選んだ条件 '+fmt(value)+unit+'。同じ縮尺。';
  const grid=human?
    card('身長',fmt(d.r)+' 倍',fmt(d.height)+' m')+
    card('骨の断面積',fmt(d.area)+' 倍','長さの倍率の2乗')+
    card('質量',fmt(d.massRatio)+' 倍',fmt(d.mass,0)+' kg'):
    card('半径',fmt(d.r)+' 倍','長さの倍率')+
    card('質量',fmt(d.massRatio)+' 倍','半径の倍率の3乗')+
    card('地表の重力加速度',fmt(d.gravityRatio)+' 倍','同じ平均密度の場合');
  return '<h3 id="model-026-title">'+title+'</h3>'
    +'<p class="model025-sub">基準と選んだ条件を、同じ縮尺でくらべよう。</p>'
    +'<div class="scale026-compare" role="img" aria-label="'+aria+'"><div class="scale026-stage '+d.kind+'">'+lane(d.kind,d.reference)+lane(d.kind,d.chosen)+'</div>'
    +'<div class="scale026-labels"><div>基準<strong>'+fmt(ref)+unit+'</strong></div><div>選んだ条件<strong>'+fmt(value)+unit+'</strong></div></div></div>'
    +'<h4>基準を1としたとき</h4><div class="scale026-stats" role="status">'+grid+'</div>'
    +'<p class="model025-sub">'+(human?'同じ体形・密度の相似模型です。骨の断面積は2乗、質量は3乗で変わります。人体の骨の強さや生存を判定する模型ではありません。':'球形・同じ平均密度・回転なしの架空の惑星模型です。丸の直径は半径の倍率に比例しています。現実の惑星の予測ではありません。')+'</p>';
}
function draw(root,item,r){
  const d=scaleData(item,r);if(!d)return;
  let node=root.querySelector('#model-026');
  if(!node){
    node=root.ownerDocument.createElement('section');node.id='model-026';node.className='model-025 scale026';node.setAttribute('aria-labelledby','model-026-title');
    root.querySelector('#selected').after(node);
  }
  node.innerHTML=render(d);
}
g.S55_MODEL_026=Object.freeze({scaleData,render,draw});
})(globalThis);
