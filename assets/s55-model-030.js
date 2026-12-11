/* S55 v0.3.0 candidate: gravity tunnel. Original idealized numerical model. */
(function(g){
'use strict';
const R=6371000,G=9.81,T=Math.PI*Math.sqrt(R/G);
const fmt=(n,d=3)=>n.toLocaleString('ja-JP',{maximumFractionDigits:d});
function tunnelData(percent){
  if(![0,25,50,75,100].includes(percent))return null;
  const theta=Math.PI*percent/100;
  const distance=R*(1-Math.cos(theta));
  const speed=percent===0||percent===100?0:Math.sqrt(G*R)*Math.sin(theta);
  return {percent,minutes:T*percent/6000,distanceKm:distance/1000,speedKmS:speed/1000,position:distance/(2*R),maxSpeed:Math.sqrt(G*R)/1000,totalMinutes:T/60};
}
const item={
 id:'s55-13',title:'地球の反対側まで穴があったら？',field:'理科・重力と運動',visual:'🌐',label:'反対側へ着くまでの時間（割合）',values:[0,25,50,75,100],unit:'%',base:50,
 outputs:[['経過時間','分',p=>tunnelData(p).minutes],['出発点から進んだ距離','km',p=>tunnelData(p).distanceKm],['速さ','km/s',p=>tunnelData(p).speedKmS]],
 formula:'R = 6,371,000 m、g = 9.81 m/s²。片道時間 T = π√(R/g)、経過時間 t = T × 割合/100、進んだ距離 = R[1 − cos(πt/T)]、速さ = √(gR) sin(πt/T)（0 ≤ t ≤ T）。',
 limit:'地球を平均密度が一様な球とし、自転・空気抵抗・摩擦を無視。地球の中心を通る架空の真空のトンネルに小さな物体を静かに放す計算モデル。実際の地球は密度が一様ではなく、内部は高温・高圧であり、このような移動は現実にはできない。実際の地球内部の予測や掘削計画には使わない。',
 question:'この模型で、落ちていく物体の速さがいちばん大きいのは？',
 choices:['出発したとき','地球の中心を通るとき','反対側に着いたとき'],correct:1,
 why:'中心に近づく間は重力で加速する。中心を過ぎると重力は進む向きと反対に働き、物体は減速して反対側で一瞬止まる。中心では重力の合力が0でも、速さは最大になる。',
 sources:[['Klotz (2015), American Journal of Physics：The gravity tunnel in a non-uniform Earth','https://pubs.aip.org/aapt/ajp/article-abstract/83/3/231/1057885/The-gravity-tunnel-in-a-non-uniform-Earth?redirectedFrom=fulltext'],['同論文のプレプリント（概要）','https://arxiv.org/abs/1308.1342']]
};
function draw(root,a,p){
  if(a.id!==item.id)return;
  const d=tunnelData(p);if(!d)return;
  let node=root.querySelector('#model-030');
  if(!node){node=root.ownerDocument.createElement('section');node.id='model-030';node.className='model-025 tunnel030';node.setAttribute('aria-labelledby','model-030-title');root.querySelector('#selected').after(node);}
  const where=p===0?'出発点':p===50?'地球の中心':p===100?'反対側':p<50?'中心に向かう途中':'反対側に向かう途中';
  node.innerHTML='<h3 id="model-030-title">地球をつきぬける模型</h3><p class="model025-sub">密度が一様な地球・地球の中心を通る直線のトンネル</p>'
    +'<div class="tunnel030-figure" role="img" aria-label="位置：'+where+'。出発点から '+fmt(d.distanceKm,1)+' キロメートル進んだ。">'
    +'<div class="tunnel030-earth"><div class="tunnel030-track"><div class="tunnel030-center"></div><div class="tunnel030-marker" style="left:'+100*d.position+'%"></div></div></div>'
    +'<div class="tunnel030-labels"><span>出発</span><span>中心</span><span>反対側</span></div></div>'
    +'<div class="scale026-stats"><div class="scale026-stat"><span>時間</span><strong>'+fmt(d.minutes,1)+' 分</strong><small>全体 '+fmt(d.totalMinutes,1)+' 分</small></div>'
    +'<div class="scale026-stat"><span>進んだ距離</span><strong>'+fmt(d.distanceKm,1)+' km</strong><small>出発点から</small></div>'
    +'<div class="scale026-stat"><span>速さ</span><strong>'+fmt(d.speedKmS,2)+' km/s</strong><small>最大 '+fmt(d.maxSpeed,2)+' km/s</small></div></div>'
    +'<div class="float027-force tunnel030-speed"><div><span>速さ</span><strong>'+fmt(d.speedKmS,2)+' km/s</strong></div><div class="float027-bar" aria-hidden="true"><span style="width:'+100*d.speedKmS/d.maxSpeed+'%"></span></div></div>'
    +'<p class="float027-balance" role="status">'+where+'：'+(p===0||p===100?'一瞬、速さは0':p===50?'速さが最大':p<50?'だんだん速くなる':'だんだん遅くなる')+'</p>'
    +'<p class="model025-sub">球は一様な密度を仮定した模式図です。実際の地球の地層や温度、掘削方法を表すものではありません。現実に実現できる移動ではありません。</p>';
}
g.S55_MODEL_030=Object.freeze({tunnelData,draw,item});
})(globalThis);
