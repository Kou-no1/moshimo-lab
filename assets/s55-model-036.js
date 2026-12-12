/* S55 v0.3.6: a constant-rate heartbeat counting model. */
(function(g){
'use strict';
const rates=Object.freeze([50,60,75,90,100]);
function heartbeatData(rate){
  if(!rates.includes(rate))return null;
  return {rate,hour:rate*60,day:rate*1440,ratio:rate/100};
}
const item={
 id:'s55-29',title:'もしも心臓の拍動を1日分数えたら？',field:'理科・からだと循環',visual:'心臓の拍動',
 label:'1分あたりの拍動の回数（仮定）',values:[...rates],unit:'回/分',base:75,
 outputs:[['1分間の拍動','回',v=>heartbeatData(v).rate],['1時間の拍動','回',v=>heartbeatData(v).hour],['1日の拍動','回',v=>heartbeatData(v).day]],
 formula:'1時間の拍動＝1分あたりの回数×60。1日の拍動＝1分あたりの回数×60×24。',
 limit:'心臓は収縮して、肺や全身に血液を送り出しています。心拍数は1分あたりの拍動の回数です。この実験では、選んだ回数で24時間ずっと同じ間隔で拍動すると仮定して、回数を計算します。実際には睡眠や活動、体調などによって心拍数は変化します。選択肢は計算のための仮定であり、子どもや大人の正常範囲、運動目標、健康の評価ではありません。自分や友達の心拍数の大小で健康や能力を判断しないでください。',
 question:'もしも1分間に75回の拍動が24時間続いたら、1日に何回になる？',choices:['1,800回','4,500回','108,000回'],correct:2,
 why:'1時間は60分、1日は24時間。75×60×24＝108,000回になるよ。実際の心拍数は一日の中で変わるので、これは一定と仮定した計算だよ。',
 sources:[['米国国立心肺血液研究所（NHLBI）：How the Heart Beats','https://www.nhlbi.nih.gov/health/heart/heart-beats'],['米国心臓協会（AHA）：All About Heart Rate','https://www.heart.org/en/health-topics/high-blood-pressure/The-facts-about-high-blood-pressure/all-about-heart-rate-pulse']]
};
const fmt=n=>n.toLocaleString('ja-JP');
function draw(root,a,rate){
 if(a.id!==item.id)return;
 const d=heartbeatData(rate);if(!d)return;
 let node=root.querySelector('#model-036');
 if(!node){node=root.ownerDocument.createElement('section');node.id='model-036';node.className='model-025 pulse036';node.setAttribute('aria-labelledby','model-036-title');root.querySelector('#selected').after(node);}
 const steps=[['1分',d.rate,'選んだ回数'],['1時間',d.hour,'60分'],['1日',d.day,'24時間']];
 node.innerHTML='<h3 id="model-036-title">心臓が一日中同じ速さで動くと？</h3><p class="model025-sub">同じ回数で拍動し続けるという仮定で、時間と回数を比べよう。</p><div class="pulse036-steps">'+steps.map(([time,value,desc],i)=>'<div class="pulse036-step"><span class="pulse036-time">'+time+'</span><strong class="pulse036-value">'+fmt(value)+' 回</strong><span class="pulse036-desc">'+desc+'</span></div>'+(i===0?'<div class="pulse036-arrow">× 60</div>':i===1?'<div class="pulse036-arrow">× 24</div>':'')).join('')+'</div><div class="pulse036-meter"><p>1日分の回数：選択肢の最大値144,000回を100%とした比較</p><div class="float027-bar" aria-hidden="true"><span style="width:'+100*d.ratio+'%"></span></div><strong>'+fmt(d.day)+' 回 / 144,000 回</strong></div><p class="model025-sub">模式図です。実際の心拍数は変化します。測定値・正常範囲・健康判定ではありません。</p>';
}
g.S55_MODEL_036=Object.freeze({heartbeatData,draw,item});
})(globalThis);
