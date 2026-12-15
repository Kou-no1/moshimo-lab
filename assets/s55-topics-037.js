/* S55 v0.3.7: a qualitative reconstruction of experiment 2 in Appel & Cocroft (2014). */
(function(g){
'use strict';
const stimuli=Object.freeze(['青虫が葉をかじる振動','風による葉の振動','ヨコバイの振動','振動なし']);
const after=Object.freeze(['その後の食害なし','その後に青虫が葉を食べる']);
const item={
 id:'s55-30',title:'植物は音や振動を感じるの？',field:'理科・生き物と環境',visual:'葉に伝わる振動',kind:'visual',
 intro:'植物には人間のような耳はないけれど、力や振動などの刺激に反応することがあるよ。2014年の研究では、シロイヌナズナの葉に、青虫が葉をかじるときの振動などを装置で再現して伝えた。その後、青虫に葉を食べられた植物の一部の防御に関係する物質を測定したところ、かじる振動を先に受けたグループではアントシアニンの反応が他の条件より強かった。振動を伝えただけで同じ増加が見つかったわけではないよ。',
 question:'この研究で、葉をかじる振動を先に伝えたシロイヌナズナは、その後に葉を食べられるとどうなった？',
 choices:['人間と同じ耳で音を聞いた','防御に関係するアントシアニンの反応が、対照のグループより強かった','どんな音楽でも必ず大きく育った'],correct:1,
 why:'この実験では、特定の葉の振動と、その後の食害に対する反応の違いが見つかった。人間の聴覚と同じしくみや、音楽で必ず成長することを示した研究ではないよ。',
 axes:[{label:'先に葉に伝える振動',options:[...stimuli]},{label:'その後の葉の状態',options:[...after]}],
 limit:'Appel・Cocroft（2014）の第2実験で観察されたアントシアニンの反応を、定性的に整理した学習モデル。振動条件は特定の装置で再現された葉の振動であり、一般の空気中の音や音楽と同じ条件ではない。食害がない場合、調べたポリフェノールの防御物質について振動だけによる増加は統計的に確認されなかった。食害がある場合、かじる振動を先に受けた群のアントシアニン反応が他の3群より強かった。他の3群でも食害への反応そのものがゼロとは限らない。図は手順を説明する記号で、振動の波形・濃度・効果の大きさの実測図ではない。植物一般、別の品種や音楽への反応にそのまま広げられない。専門家の個別監修は未実施。生き物を傷つける実験を勧めるものではない。',
 think:'先に伝える振動だけを変えて、後の食害の条件をそろえて比べよう。次に、同じ振動で食害の有無を比べよう。研究で分かったことと、まだ分からないことを区別できるかな？',
 sources:[['Appel & Cocroft (2014), Oecologia：Plants respond to leaf vibrations caused by insect herbivore chewing（原著論文・第2実験）','https://link.springer.com/article/10.1007/s00442-014-2995-6'],['University of Missouri, Bond Life Sciences Center：Hearing danger（研究紹介）','https://bondlsc.missouri.edu/2014/07/hearing-danger-predator-vibrations-trigger-plant-chemical-defenses/']]
};
function vibrationData(i,j){
 if(![0,1,2,3].includes(i)||![0,1].includes(j))return null;
 const primed=i===0&&j===1;
 const status=j===0?'振動だけによる増加は確認されなかった':primed?'食害への反応が対照群より強かった':'食害への反応を比べる対照群';
 const reason=j===0?'第2実験で調べたポリフェノールについて、振動だけによる防御物質の増加は統計的に確認されなかった。':primed?'先にかじる振動を受けた群では、その後に葉を食べられたときのアントシアニン反応が、風・ヨコバイ・振動なしの対照群より強かった。':'かじる振動を先に受けた群ほど強いアントシアニン反応は確認されなかった。食害への反応そのものがゼロという意味ではない。';
 return {stimulus:stimuli[i],after:after[j],status,reason,primed,pattern:['chewing','wind','hopper','silent'][i]};
}
function qualitative(a,i,j){
 if(a.id!==item.id)return null;
 const d=vibrationData(i,j);if(!d)return null;
 const glyph=['🐛','🍃','🪲','—'][i],sub=['かじる振動','風の振動','ヨコバイの振動','振動を伝えない'][i];
 const diagram='<div class="plant037-model"><h3>葉に伝わる振動と、その後の反応</h3><div class="plant037-flow"><div class="plant037-card"><span class="plant037-step">1　先に</span><span class="plant037-icon" aria-hidden="true">'+glyph+'</span><strong>'+sub+'</strong><div class="plant037-signal '+d.pattern+'" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div></div><div class="plant037-arrow" aria-hidden="true">→</div><div class="plant037-card"><span class="plant037-step">2　その後</span><span class="plant037-icon" aria-hidden="true">'+(j?'🐛':'🌱')+'</span><strong>'+d.after+'</strong></div><div class="plant037-arrow" aria-hidden="true">→</div><div class="plant037-card plant037-result" data-primed="'+String(d.primed)+'"><span class="plant037-step">3　研究結果</span><strong class="plant037-status">'+d.status+'</strong><span class="plant037-small">アントシアニンの反応</span></div></div><p class="plant037-caption">シロイヌナズナを使った研究の条件と結果の模式表示。波形・物質の量・効果の大きさを測った図ではありません。</p></div>';
 return {measures:{primed:d.primed},diagram,rows:[['先に伝えた振動',d.stimulus],['その後の食害',d.after],['アントシアニンの反応',d.status]],reason:d.reason};
}
g.S55_PLANT_037=Object.freeze({item,vibrationData,qualitative});
})(globalThis);
