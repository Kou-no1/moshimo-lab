/* S55 v0.3.3: assumed vessel length and Earth-circumference comparison. */
(function(g){
'use strict';
const values=Object.freeze([10000,20000,40000,60000,100000]);
const C=40000,fmt=(n,d=3)=>n.toLocaleString('ja-JP',{maximumFractionDigits:d});
function lengthData(km){
  if(!values.includes(km))return null;
  const laps=km/C;
  return {km,laps,circumference:C,segments:[0,1,2].map(i=>Math.max(0,Math.min(1,laps-i)))};
}
const item={
 id:'s55-28',title:'人間の血管を全部つなげたら？',field:'理科・からだと循環',visual:'血管の長さ',label:'つなげた血管の合計の長さ（仮定）',values:[...values],unit:'km',base:40000,
 outputs:[['仮定した合計の長さ','km',v=>lengthData(v).km],['地球の1周（概数）','km',()=>C],['地球何周分？','周',v=>lengthData(v).laps]],
 formula:'地球何周分 = 仮定した合計の長さ ÷ 40,000 km。',
 limit:'これは長さの比較模型です。選択肢はすべて計算のために仮定した値で、人体の実測値や正常範囲ではありません。一般向けの医学資料には、全身の血管を約6万マイル（約10万km）とする説明があります。一方、骨格筋の微小循環を扱う2023年の研究レビューは、古い推定に使われた動物のデータの当てはめ方を批判し、著者らの推定として約9,000～19,000kmを示しています。これは全身のあらゆる血管を直接測った結果ではなく、全身の血管の長さにそのまま置き換えることはできません。この教材では人体の血管の長さを一つの正解に決めず、仮定した長さから比を求めます。地球の1周は約4万kmと丸めています。',
 question:'仮に血管の合計の長さが8万kmなら、地球約何周分？',choices:['半周','2周','8周'],correct:1,
 why:'地球の1周を約4万kmとして、8万÷4万＝2周と計算できる。ただし、血管の合計の長さを8万kmと測定したという意味ではないよ。',
 sources:[['Cleveland Clinic：Blood Vessels（一般向け医学資料）','https://my.clevelandclinic.org/health/articles/21640-blood-vessels'],['Function (2023)：Capillary-Mitochondrial Oxygen Transport in Muscle: Paradigm Shifts','https://pmc.ncbi.nlm.nih.gov/articles/PMC10165549/'],['NASA：Earth Fact Sheet（地球の半径）','https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html']]
};
function draw(root,a,km){
  if(a.id!==item.id)return;
  const d=lengthData(km);if(!d)return;
  let node=root.querySelector('#model-033');
  if(!node){node=root.ownerDocument.createElement('section');node.id='model-033';node.className='model-025 vessel033';node.setAttribute('aria-labelledby','model-033-title');root.querySelector('#selected').after(node);}
  const loops=d.segments.map((v,i)=>'<div class="vessel033-lap"><div class="vessel033-ring" aria-hidden="true" style="--lap:'+100*v+'%"><div><strong>'+fmt(v*100,0)+'%</strong></div></div><span>'+ (i+1) +'周目</span><div class="float027-bar" aria-hidden="true"><span style="width:'+100*v+'%"></span></div></div>').join('');
  node.innerHTML='<h3 id="model-033-title">地球何周分になる？</h3><p class="model025-sub">仮定した長さと、地球の1周（約4万km）を比較しよう。</p>'
    +'<div class="vessel033-laps" role="img" aria-label="仮定した長さ '+fmt(km,0)+' キロメートルは地球約 '+fmt(d.laps,2)+' 周分。">'+loops+'</div>'
    +'<div class="scale026-stats"><div class="scale026-stat"><span>仮定した長さ</span><strong>'+fmt(km,0)+' km</strong></div><div class="scale026-stat"><span>地球1周</span><strong>40,000 km</strong></div><div class="scale026-stat"><span>地球何周分？</span><strong>'+fmt(d.laps,2)+' 周</strong></div></div>'
    +'<p class="float027-balance" role="status">'+fmt(km,0)+' ÷ 40,000 ＝ '+fmt(d.laps,2)+' 周</p>'
    +'<p class="model025-sub">血管の長さは、何を数え、どう推定するかを確かめる必要があります。ここでは人体の長さを決めつけず、仮定した長さで計算しています。どの選択肢も実測値や正常範囲ではありません。詳しい出典は「理由を知る」で確認できます。</p>';
}
g.S55_MODEL_033=Object.freeze({lengthData,draw,item});
})(globalThis);
