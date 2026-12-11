'use strict';
globalThis.S55_TOPICS_017=Object.freeze([
{id:'s55-16',title:'なぜ夢を見るの？',field:'理科・脳と感覚',visual:'睡眠',kind:'visual',intro:'眠っていても脳は活動している。睡眠にはノンレム睡眠とレム睡眠があり、夢はどちらでも生じる。特にレム睡眠では鮮明な夢を経験することが多い。夢には感情の整理などとの関係が研究されているが、夢を見る目的が一つに決まったわけではない。',question:'夢を見るのはレム睡眠だけかな？',choices:['レム睡眠だけ','ノンレム睡眠でも見ることがある','脳が完全に止まると見る'],correct:1,why:'レム睡眠でもノンレム睡眠でも夢を経験することがある。脳は睡眠中も活動している。',axes:[{label:'比べる睡眠の段階',options:['ノンレム睡眠','レム睡眠']}],limit:'一般的な睡眠の特徴を比べる説明模型。個人の睡眠段階・夢の内容・病気を判定しない。夢を覚えていないこともある。脳波や睡眠時間を測定した結果ではない。',think:'夢を覚えていない朝もあるね。それだけで夢を見なかったと断定できるかな？',sources:[['米国国立神経疾患・脳卒中研究所（NINDS）：Understanding Sleep','https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-understanding-sleep']]},
{id:'s55-17',title:'なぜ自分で自分をくすぐっても平気？',field:'理科・脳と感覚',visual:'予測',kind:'visual',intro:'自分で手を動かすと、脳はその動きから起こる感覚を予測できる。予測と実際の刺激がよく合うと、自分が起こした刺激を弱く感じやすい。小脳がこの予測に関わることを示す研究がある。自分で起こした刺激の時刻などをずらす実験では、予測とのずれが感覚に影響することが示された。',question:'自分で手を動かして触れるとき、脳が使える手がかりは？',choices:['自分の動きから予測できる感覚','皮膚がなくなること','触れた場所が消えること'],correct:0,why:'自分の運動の情報を使って、起こりそうな感覚を予測できる。',axes:[{label:'刺激が起こる場面（模型）',options:['自分の動きと同時','自分の動きから時間がずれる','外からの予期しない刺激']}],limit:'感覚の予測についての定性的な模型。くすぐったさの数値・脳活動・個人の感じ方を測定または予測するものではない。感じ方には個人差がある。人をくすぐる実験はしなくてよい。嫌がる相手には触れない。',think:'同じ刺激でも、自分で起こしたときと予想していないときで、感じ方が違う理由を考えよう。',sources:[['Blakemoreほか（1998）：Central cancellation of self-produced tickle sensation','https://pubmed.ncbi.nlm.nih.gov/10196573/'],['Blakemoreほか（1999）：Spatio-temporal prediction modulates the perception of self-produced stimuli','https://pubmed.ncbi.nlm.nih.gov/10511643/']]}
]);
globalThis.S55_PHOTOINFO_017=Object.freeze({
's55-16':{alt:'眠っている子どもと空に浮かぶクジラや城など、夢を象徴する幻想的な風景。',observe:'眠っている姿と想像の世界を見比べよう。夢の映像を記録したものではないよ。夢の理由にはまだ分かっていないことがある。'},
's55-17':{alt:'片方の手で白い羽根を持ち、もう片方の手のひらに触れている想像図。',observe:'羽根の動きを自分で決める場面に注目しよう。絵からくすぐったさの強さや脳の活動は分からない。'}
});
globalThis.S55_QUALITATIVE_017=function(a,i){
if(a.id==='s55-16'){
 const rem=i===1,labels=['ノンレム睡眠','レム睡眠'],eyes=rem?'閉じたまぶたの下で速く動く':'段階により異なるが、深い段階ではほとんど動かない',dream=rem?'鮮明な夢が多い':'夢を経験することもある';
 return {diagram:'<div class="brain-model" role="img" aria-label="'+labels[i]+'の特徴を比較する模式図"><div class="brain-title">'+labels[i]+'</div><div class="brain-pair"><div class="brain-cell"><strong>目の動き</strong><div class="sleep-eye" aria-hidden="true">'+(rem?'↔':'—')+'</div><span>'+eyes+'</span></div><div class="brain-cell"><strong>夢</strong><div class="dream-icon" aria-hidden="true">☁</div><span>'+dream+'</span></div></div><p class="brain-note">睡眠段階の特徴を比較する模型（脳波の記録ではない）</p></div>',rows:[['睡眠の種類',labels[i]],['目の動き',eyes],['夢',dream],['脳の活動','続いている']],reason:rem?'レム睡眠は鮮明な夢と関連することが多い。ただし夢はレム睡眠だけではない。':'ノンレム睡眠でも夢を経験することがある。夢を見ないと決めつけないようにしよう。'};
}
if(a.id==='s55-17'){
 const external=i===2,delay=i===1,action=external?'自分の運動情報なし':'自分の動きを決める',prediction=external?'運動に基づく予測なし':'起こりそうな刺激を予測',stimulus=delay?'予測した時刻からずれる':external?'外から予期しない刺激':'予測した時刻に刺激',match=external?'自分の動きからは比較できない':delay?'ずれがある':'よく一致する例',feeling=i===0?'刺激が弱く感じられやすい':'同時の自己刺激より強く感じる場合がある';
 const node=(name,desc)=>'<div class="brain-cell"><strong>'+name+'</strong><span>'+desc+'</span></div>';
 return {diagram:'<div class="brain-model" role="img" aria-label="運動による感覚の予測と実際の刺激を比べる説明模型"><div class="brain-pair">'+node('自分の動き',action)+node('脳の予測',prediction)+'</div><div class="flow-arrow" aria-hidden="true">↓</div>'+node('実際の刺激',stimulus)+'<div class="flow-arrow" aria-hidden="true">↓</div>'+node('予測との関係',match)+'<p class="brain-note">感じ方：'+feeling+'（定性的な説明）</p></div>',rows:[['自分の運動情報',external?'なし':'あり'],['予測との関係',match],['感覚の傾向',feeling]],reason:i===0?'自分の動きによる感覚を予測できると、その刺激を弱く感じやすい。':delay?'刺激が予測した時刻とずれると、弱める働きが小さくなる場合がある。':'外からの予期しない刺激には、自分の運動に基づく予測をそのまま使えない。'};
}
return null;
};
