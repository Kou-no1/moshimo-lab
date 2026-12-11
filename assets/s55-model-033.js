/* S55 v0.3.3 candidate: assumed vessel length and Earth-circumference comparison. */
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
 limit:'これは長さの比較模型であり、選択肢は全て計算のための仮定で、人体の実測値や正常範囲ではない。一般向けの医学資料では全身の血管を約6万マイル（約10万km）と説明することがある。一方、2023年の研究レビューでは骨格筋の微小血管の長さに関する従来の推定を批判し、現代のデータから約9,000～19,000kmという推定を示している。対象・推定方法が異なるので全身の血管の長さとして直接置き換えない。血管の長さは体格、組織、何を数えるかによって異なる。実際の人体の血管を切ったり、つなぎ直したりする実験ではない。地球の1周は約4万kmと丸めた値。',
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
    +'<p class="model025-sub">約10万kmは広く知られる概算ですが、測定・推定方法によって異なります。どの条件も人体の実測値や正常範囲を示すものではありません。詳しい出典と推定の違いは「理由を知る」で確認できます。</p>';
}
g.S55_MODEL_033=Object.freeze({lengthData,draw,item});
})(globalThis);
