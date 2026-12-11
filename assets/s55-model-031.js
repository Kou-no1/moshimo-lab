/* S55 v0.3.1 candidate: gravitational time dilation outside a Schwarzschild black hole. */
(function(g){
'use strict';
const radii=Object.freeze([1.1,1.5,2,5,10]);
const fmt=(n,d=3)=>n.toLocaleString('ja-JP',{maximumFractionDigits:d});
function clockData(ratio){
  if(!radii.includes(ratio))return null;
  const factor=Math.sqrt(1-1/ratio);
  return {ratio,factor,farMinutes:60,nearMinutes:60*factor,difference:60*(1-factor)};
}
const item={
 id:'s55-14',title:'ブラックホールの近くでは時間が遅くなる？',field:'理科・宇宙と相対論',visual:'◉ 時間',label:'中心からの半径（事象の地平面の半径を1とする）',values:[...radii],unit:'倍',base:2,
 outputs:[['十分遠くの時計（無限遠での基準）','分',r=>clockData(r).farMinutes],['近くの静止した時計','分',r=>clockData(r).nearMinutes],['時計の経過時間の差','分',r=>clockData(r).difference]],
 formula:'静止した時計の固有時間 Δτ = Δt √(1 − rₛ/r)。rₛ = 2GM/c² は事象の地平面の半径、r はシュワルツシルト座標の半径。十分遠く（無限遠）での基準時間 Δt = 60分。',
 limit:'自転と電荷のないブラックホールの外部（r > rₛ）を仮定。近くの時計は同じ半径に静止させる。実際には静止を保つのに力が必要で、地平面の近くでは非常に大きくなる。自由落下する時計・公転する時計・光の伝達時間や実際の宇宙旅行はこの模型では計算しない。どの時計もその場では普通に時を刻む。地平面そのものや内部に静止する条件は扱わない。',
 question:'十分遠くの時計が60分進む間、ブラックホールの近くに静止した時計は？',
 choices:['60分より多く進む','必ず60分進む','60分より少なく進む'],correct:2,
 why:'一般相対性理論では、ブラックホールの外側に静止した時計の時間は、十分遠くの静止した時計より短くなる。地平面に近いほど差は大きい。近くの時計が故障するという意味ではないよ。',
 sources:[['University of Colorado Boulder / JILA：Schwarzschild Geometry（Gravitational slowing of time）','https://jila.colorado.edu/~ajsh/courses/bh/schwp.html'],['NASA Science：Frequently Asked Questions on Black Holes','https://science.nasa.gov/apod/frequently-asked-questions-faqs-on-black-holes/']]
};
function clock(label,minutes,kind){
  const portion=minutes/60*100;
  return '<div class="clock031-card '+kind+'"><span>'+label+'</span><div class="clock031-ring" role="img" aria-label="'+fmt(minutes,2)+' 分" style="--clock-progress:'+portion+'%"><div><strong>'+fmt(minutes,2)+'</strong><small>分</small></div></div><div class="float027-bar" aria-hidden="true"><span style="width:'+portion+'%"></span></div></div>';
}
function draw(root,a,r){
  if(a.id!==item.id)return;
  const d=clockData(r);if(!d)return;
  let node=root.querySelector('#model-031');
  if(!node){node=root.ownerDocument.createElement('section');node.id='model-031';node.className='model-025 clock031';node.setAttribute('aria-labelledby','model-031-title');root.querySelector('#selected').after(node);}
  node.innerHTML='<h3 id="model-031-title">2つの時計を比べよう</h3>'
    +'<p class="model025-sub">遠くで60分が経過したとき、近くの時計には何分が刻まれる？</p>'
    +'<div class="clock031-radius"><span>中心からの半径（地平面の半径を1とする）</span><div class="clock031-track" aria-hidden="true"><div class="clock031-marker" style="left:'+100*(d.ratio-1)/9+'%"></div></div><div class="clock031-labels"><span>半径1倍（地平面）</span><span>10倍</span></div><strong>中心から半径 '+fmt(r,1)+' 倍</strong></div>'
    +'<div class="clock031-pair">'+clock('十分遠くの時計',d.farMinutes,'far')+clock('近くの静止した時計',d.nearMinutes,'near')+'</div>'
    +'<p class="float027-balance" role="status">差は '+fmt(d.difference,2)+' 分</p>'
    +'<p class="model025-sub">円と棒は経過時間60分を100%にした同じ尺度。半径の位置はシュワルツシルト座標であり、実際の距離を描いた図ではありません。近くの時計もその場では普通に動きます。地平面の外に静止する理想化した比較です。</p>';
}
g.S55_MODEL_031=Object.freeze({clockData,draw,item});
})(globalThis);
