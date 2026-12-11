/* S55 v0.3.2 candidate: qualitative muscle protein turnover model. */
(function(g){
'use strict';
const item={
 id:'s55-27',title:'筋肉はどうして大きくなる？',field:'理科・からだのしくみ',visual:'筋肉のしくみ',kind:'visual',
 intro:'筋肉の中では、たんぱく質を新しく作る「合成」と、たんぱく質を分解する働きが同時に起きている。筋肉に力がかかる運動は、合成を促す刺激の一つ。合成と分解の差が長期間にわたって積み重なると、筋肉のたんぱく質の量が変わることがある。成長期の体の変化には発達も関係する。子どもは筋肉が大きくならなくても、神経と筋肉の連携が上達して力を出しやすくなることがある。',
 question:'運動をした直後だけ、筋肉のたんぱく質を作る働きが増えたら、必ず筋肉が大きくなる？',
 choices:['必ず大きくなる','長期間の合成と分解のつり合いも関係する','筋肉の大きさは一切変わらない'],correct:1,
 why:'一時的な変化だけでは長期の変化は決まらない。筋肉のたんぱく質の合成と分解の差が時間とともに積み重なることが関係するよ。',
 axes:[{label:'合成と分解の関係（仮定）',options:['合成が多い','つり合う','分解が多い']},{label:'どの期間を見る？',options:['一時的','長い期間の合計']}],
 limit:'合成と分解の関係だけを取り出した定性的な模型。棒の長さや形は大小関係を説明する記号で、測定値や倍率ではない。実際の筋肉の大きさ・筋力・成長速度はこの模型では予測できない。年齢・発達・体調・活動・栄養・休養など多くの要因が関係する。筋肉の大きさで人の価値や健康を比べない。無理な運動、食事制限、サプリメントの使用を勧める教材ではない。',
 think:'一時的な合成の増加と、長期間の合成・分解の合計の差を比べよう。筋肉の大きさと、動きを上手にコントロールする力は同じものかな？',
 sources:[['Lim et al. (2022)：抵抗運動による骨格筋肥大のメカニズム（研究レビュー）','https://pubmed.ncbi.nlm.nih.gov/35389932/'],['Van Every et al.：Load-induced human skeletal muscle hypertrophy（研究レビュー）','https://pmc.ncbi.nlm.nih.gov/articles/PMC12927080/'],['米国小児科学会：Resistance Training for Children and Adolescents（2020、2024再確認）','https://publications.aap.org/pediatrics/article/145/6/e20201011/76942/Resistance-Training-for-Children-and-Adolescents']]
};
function turnover(i,j){
  if(![0,1,2].includes(i)||![0,1].includes(j))return null;
  const relation=['合成が多い','つり合う','分解が多い'][i];
  const period=j===0?'一時的':'長い期間の合計';
  const trend=j===0?'長期の変化はまだ分からない':['たんぱく質の量が増える方向','たんぱく質の量の差は0','たんぱく質の量が減る方向'][i];
  const reason=j===0?'一時的な合成と分解の関係だけでは、長期の合計は分からない。':[
    '長期間の合成量が分解量を上回ると、その差だけたんぱく質が蓄積する方向になる。',
    'この期間全体で合成量と分解量が等しいという仮定なので、差し引きの量は変わらない。',
    '長期間の分解量が合成量を上回ると、その差だけたんぱく質が減る方向になる。'
  ][i];
  return {i,j,relation,period,trend,reason,synthesis:i===2?'short':'long',breakdown:i===0?'short':'long'};
}
function qualitative(a,i,j){
  if(a.id!==item.id)return null;
  const d=turnover(i,j);if(!d)return null;
  const compare='<div class="muscle032-pair"><div class="muscle032-card"><strong>つくる（合成）</strong><div class="muscle032-bar" aria-hidden="true"><span class="'+d.synthesis+'"></span></div></div><div class="muscle032-card"><strong>分解する</strong><div class="muscle032-bar" aria-hidden="true"><span class="'+d.breakdown+'"></span></div></div></div>';
  return {
    diagram:'<div class="muscle032-model"><h3>筋肉のたんぱく質の出入り</h3><p class="muscle032-period">'+d.period+'</p>'+compare+'<p class="muscle032-relation">'+d.relation+'</p><div class="muscle032-result"><strong>'+d.trend+'</strong></div><p class="muscle032-note">大小関係を示す記号。実測値・倍率・成長予測ではありません。</p></div>',
    rows:[['見る期間',d.period],['合成と分解',d.relation],['分かること',d.trend]],
    reason:d.reason
  };
}
g.S55_TOPICS_032=Object.freeze([item]);
g.S55_QUALITATIVE_032=qualitative;
g.S55_MUSCLE_032=Object.freeze({turnover,item});
})(globalThis);
