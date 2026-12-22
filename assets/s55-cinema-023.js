/* S55 v0.5.2 — introduction and model notes for teachers and families. */
(function(g){
'use strict';
let dispose=()=>{};
const base='assets/banner/moshimo_lab_banner_';
// The original formula, limits and references always come from the experiment.
// These notes explain the labels and units on the child-facing meters.
const displayNotes={
  's55-02':'「とぶ速さ」は真上への初速度です。地球と月で同じ高さの目盛りを使います。',
  's55-03':'「地球の大きさ」は半径の倍率です。「地球の重さ」は質量、「引っぱる強さ」は地表の重力加速度を、それぞれ元の地球の何倍かで示します。',
  's55-04':'38.44万kmは384,400kmです。片道は約1.28秒、往復は約2.56秒です。',
  's55-05':'「重さ」は質量、「皮ふの広さ」は体表面積を表します。どちらも身長1.5mのときを基準にしています。',
  's55-06':'○は食べ物・水・すむ場所の3条件がそろう場合、×はどれかが不足する場合です。生存の可否までは判断できません。',
  's55-07':'「持ち上げる力」は揚力（N）を9.81で割り、何kg分の重さに相当するかで示します。翼面積8m²、速さ15m/sでは864 N（約88kg分）で、体に働く重力588.6 N（60kg分）を上回ります。',
  's55-08':'水面の高さは水槽の底から測ります。陸の氷が全部とけると100cm³の水が加わり、水深は5cmから5.5cmになります。水に浮く氷では5cmのままです。',
  's55-09':'光の伝達時間は149,600,000km ÷ 299,792.458km/sで約499.01秒です。8分19秒（499秒）にはまだ光が届くため○、8分20秒（500秒）には最後の光が通り過ぎているため×と表示します。',
  's55-10':'「指先に のる重さ」は、水による圧力（ゲージ圧、Pa）× 0.0001 m² ÷ 9.81 で求めます。指先の面積を1 cm²とし、そこにかかる力を同じ重さの物体の質量（kg）に換算しています。「地上の何倍」は絶対圧（Pa）÷ 101,325 です。探査機や人の安全性を示す図ではありません。',
  's55-11':'AとCでは、引く力はC（100 N）がA（1 N）を上回ります。自分に働く重力に対する比ではA（約50.97倍）がC（約0.51倍）を上回ります。',
  's55-12':'○は網膜が光を受け取って信号を作れる状態です。ピントが合わないと像はぼやけます。×は光が来ないか、網膜を光が通り抜けて信号を作れない状態です。',
  's55-13':'つまみは片道の所要時間に対する割合です。4分の1の時点で、距離の4分の1まで進んでいるわけではありません。現実に実現できる移動ではありません。',
  's55-14':'つまみは近くの時計の半径を選びます。「とても遠い」でも比較の基準となる無限遠とは別の位置です。',
  's55-15':'赤い三角と青い四角を例に、形か色の一方を手がかりにして分類します。色だけを見ると赤い四角は三角、青い三角は四角と答えて、どちらも外れます。',
  's55-16':'○はどちらの睡眠でも脳の活動が続き、夢を見ることがあるという意味です。夢の頻度や脳の活動の強さは比べていません。',
  's55-17':'小・中・大は予想と刺激のずれを考えるための一例です。元のモデルでは遅れた刺激と人からの刺激はどちらも同時の刺激より強く感じる場合があり、この2つの強さの順序は決まりません。',
  's55-18':'えらで酸素を受け取った直後から、全身の組織に酸素を渡す前までを「多い」と表示します。全身から戻るときには「少ない」に戻ります。',
  's55-19':'「kg分」は力（N）を9.81で割った値です。物体は外から支えて静止させる条件であり、クジラの形・実測値・安全性を示す模型ではありません。',
  's55-20':'光る項目は手がかりの候補です。地磁気は昼夜や雲の有無にかかわらず存在しますが、どの鳥も必ず利用できるとは限りません。',
  's55-21':'「目のおくの鏡」は網膜の奥の反射層です。明るいときは反射層の有無にかかわらず○、うす暗いときは反射層があれば○、なければ△、光がゼロならどちらも×です。○△×は見え方の目安で、視力の測定値ではない。',
  's55-22':'「落ちない！」は、ISSの中で顔や周囲の物に対して水滴が下へ落ちにくい様子を指します。顔についているときと離れたときで、水滴の位置や形を比べられます。',
  's55-23':'1から4の順に電荷のかたより、先行放電、経路の接続、帰還雷撃を示します。通り道A・Bは経路の異なる模式例です。',
  's55-24':'約42°の基準は太陽と正反対の方向（反太陽点）です。そこから主虹の赤い外縁までの角度を表します。太陽を直接見ないでください。',
  's55-25':'「持ち上げる力」は揚力（8・10・12 kN）、「進む力」は推力（2・4・6 kN）です。上下の合力は揚力から重力10 kNを、前後の合力は推力から抗力4 kNを引いて求めます。「上がる」「下がる」は上下の合力が生む加速度の向きです。現在の移動方向は速度によって決まります。',
  's55-26':'矢印は加速度の向きです。「体重計の数字」は体重計が支える力（N）を9.81で割った値です。質量と重力は変わらず、実際の機器の安全性を判定する模型ではありません。',
  's55-27':'「少しの間」では、一時的に作る量が多くても長期の変化は判断できないため、どの条件でも「まだ分からない」と表示します。「長い間」では、期間全体で作る量とこわす量を比べ、筋肉のたんぱく質が増えるか、変わらないか、減るかを示します。',
  's55-28':'予想の8万kmは、つまみの5条件とは別に考える仮の長さです。どの選択肢も実測値や正常範囲ではありません。',
  's55-29':'模式図です。実際の心拍数は変化します。測定値・正常範囲・健康判定ではありません。',
  's55-30':'「強い」は先にかじる振動を受けた後で食害があった場合です。「ふつう」には、振動だけによる増加が確認されなかった場合と、食害があった比較対象の両方を含みます。反応がゼロという意味ではありません。'
};

function addSources(list,sources){
  for(const [name,url] of sources){
    const entry=document.createElement('li'),link=document.createElement('a');
    link.textContent=name;link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    entry.append(link);list.append(entry);
  }
}

function teacherDetails(item,photo){
  const details=document.createElement('details');
  details.dataset.teacher=item.id;
  function add(tag,text){
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    details.append(node);
    return node;
  }
  add('summary',item.title);
  const actions=add('div');
  actions.className='cinema-actions';
  for(const [label,href] of [['子どもの実験に戻る','#'+item.id],['元の単位と図で見る','#teachers/'+item.id]]){
    const link=document.createElement('a');
    link.className='button';link.textContent=label;link.href=href;
    actions.append(link);
  }
  if(item.formula){
    add('h3','式');
    add('p',item.formula).className='cinema-formula';
  }else{
    add('h3','科学のしくみ');
    add('p',item.intro);
  }
  add('h3','子どもの画面の読み方');
  add('p',displayNotes[item.id]);
  if(['s55-13','s55-14','s55-26'].includes(item.id)){
    const ticks=item.kid.ticks.map((tick,i)=>tick+'（'+item.values[i]+item.unit+'）');
    add('p',item.label+'　'+ticks.join('、'));
  }
  add('h3','モデルの前提と注意');
  add('p',item.limit);
  if(item.id==='s55-23'&&photo?.observe)add('p',photo.observe);
  if(item.kid.safety&&!item.limit.includes(item.kid.safety))add('p',item.kid.safety);
  add('h3',item.question);
  add('p',item.why);
  add('h3','参考資料');
  const list=add('ul');
  list.className='cinema-sources';
  addSources(list,item.sources);
  if(photo?.source&&!item.sources.some(([,url])=>url===photo.source[1]))addSources(list,[photo.source]);
  return details;
}

function mount({root,items,selectedId,photoInfo}){
  dispose();
  const hero=document.createElement('section');
  hero.className='cinema-hero';
  hero.setAttribute('aria-labelledby','cinema-title');
  hero.innerHTML='<img class="cinema-media cinema-poster" src="'+base+'poster.webp" alt="" fetchpriority="high">'
    +'<video class="cinema-media" muted playsinline loop preload="none" aria-hidden="true" hidden></video>'
    +'<div class="cinema-copy"><p class="cinema-eyebrow">先生・保護者の方へ</p>'
    +'<h1 id="cinema-title">もしもを、<span>科学でためそう。</span></h1>'
    +'<p>もしも世界が変わったら？ 宇宙も、深海も、小さな生き物の世界も。予想して、条件を変えて、科学のしくみを発見しよう。</p>'
    +'<div class="cinema-actions"><a class="button cinema-start" href="#home">実験を探す →</a><a class="button cinema-try" href="#s55-02">月でジャンプしてみる</a></div>'
    +'<div class="cinema-stats"><span><strong>'+items.length+'</strong> の実験</span><span>無料・登録不要</span><span>予想・実験・考察</span></div></div>'
    +'<button type="button" class="cinema-controls" hidden>動画を再生</button>';
  const steps=document.createElement('section');
  steps.className='cinema-steps';
  steps.setAttribute('aria-label','実験の進め方');
  steps.innerHTML='<div><b>01 / PREDICT</b><strong>予想する</strong><small>もしも？を考えよう</small></div>'
    +'<div><b>02 / EXPERIMENT</b><strong>実験する</strong><small>条件を動かしてみよう</small></div>'
    +'<div><b>03 / DISCOVER</b><strong>発見する</strong><small>科学の理由を考えよう</small></div>';
  const item=items.find(a=>a.id==='s55-01');
  const model=document.createElement('section');
  model.className='panel cinema-model';
  model.innerHTML='<h2></h2><p></p><ul><li></li>'
    +'<li>骨の断面積の倍率 = 身長の倍率²</li>'
    +'<li>骨の負担の倍率 = 質量の倍率 ÷ 骨の断面積の倍率</li></ul>'
    +'<p>「ささえきれない！」は、身長が10倍になったときの骨への負担に注目するための演出です。</p>'
    +'<p>この計算では「重さ」は質量、「骨の強さ」は骨の断面積の倍率、「骨のつらさ」は単位面積あたりの負担の倍率を表します。実際の骨の強さは断面積だけでは決まりません。</p>'
    +'<p>質量と断面積の棒は最大1000倍、負担の棒は最大10倍の線形目盛りです。</p>'
    +'<p>同じ粘土で、小さな球と直径がその2倍の球を作って重さを比べてください。</p>'
    +'<h3>参考資料</h3><ul class="cinema-sources"></ul>'
    +'<a class="button" href="#s55-01">実験を見る →</a> '
    +'<a class="button" href="#teachers/s55-01">元の単位と図で見る</a>';
  addSources(model.querySelector('.cinema-sources'),item.sources);
  const guide=document.createElement('section');
  guide.className='panel cinema-guide';
  guide.innerHTML='<h2>実験ごとの式と参考資料</h2>';
  let selected;
  const topics=items.filter(a=>a.kid&&a.id!=='s55-01').sort((a,b)=>a.id.localeCompare(b.id));
  for(const topic of topics){
    const details=teacherDetails(topic,photoInfo?.[topic.id]);
    guide.append(details);
    if(topic.id===selectedId){
      details.open=true;
      selected=details.querySelector('summary');
    }
  }
  const notes=document.createElement('section');
  notes.className='panel';
  notes.innerHTML='<h2>発見スタンプとくらべるノート</h2>'
    +'<p>予想の正誤は問いません。予想を選び、異なる条件を2つ以上試し、理由を読んで本人が記録したときにスタンプがつきます。成績や理解度の評価には使いません。</p>'
    +'<p>スタンプ・記録・メモは一覧やほかの実験に移っても残りますが、再読み込みやページを閉じると消えます。名前やアカウントは不要で、外部送信や自動保存はありません。</p>'
    +'<p>記録は各実験で3件までです。残したい場合は、閉じる前に印刷・PDF保存またはテキスト保存を使ってください。記録とメモに加え、式・モデルの前提・参考資料も出力します。</p>';
  model.querySelector('h2').textContent=item.title;
  model.querySelector('p').textContent=item.limit;
  model.querySelector('li').textContent=item.formula;
  const footer=document.createElement('footer');
  footer.textContent='まなびたね ｜ もしも科学ラボ　モデル教材先行版 0.5.1';
  root.replaceChildren(hero,steps,model,guide,notes,footer);
  if(selected){
    selected.focus({preventScroll:true});
    selected.scrollIntoView({block:'start'});
  }
  const video=hero.querySelector('video'),poster=hero.querySelector('img'),toggle=hero.querySelector('.cinema-controls'),mobile=matchMedia('(max-width:640px)'),motion=matchMedia('(prefers-reduced-motion: reduce)');let stopped=false, mode=null, objectURL=null, controller=null, attempt=0, busy=false;video.muted=true;video.defaultMuted=true;
function label(){toggle.textContent=busy?'読み込みを中止':!video.hidden&&!video.paused?'動画を一時停止':'動画を再生'}
function cancel(){attempt++;controller?.abort();controller=null;busy=false;video.pause();label()}
function clear(){video.pause();video.hidden=true;video.removeAttribute('src');video.replaceChildren();video.load();if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}mode=null}
function landscape(){for(const [name,type] of [['web_1680x720.webm','video/webm'],['web_1680x720.mp4','video/mp4']]){const s=document.createElement('source');s.src=base+name;s.type=type;video.append(s)}video.load()}
async function play(){const ticket=++attempt;const wanted=mobile.matches?'mobile':'desktop';busy=true;label();try{if(mode!==wanted){clear();if(wanted==='mobile'){controller=new AbortController();const signal=controller.signal;try{const parts=await Promise.all([1,2].map(async n=>{const r=await fetch(base+'mobile_9x16.part'+n,{signal});if(!r.ok)throw Error('video part unavailable');return r.arrayBuffer()}));if(ticket!==attempt||!hero.isConnected)return;if(parts[0].byteLength!==2147328||parts[1].byteLength!==2125587)throw Error('video part size mismatch');objectURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));video.src=objectURL;video.load()}catch(e){if(ticket!==attempt||!hero.isConnected)return;landscape()}finally{if(ticket===attempt)controller=null}}else landscape();mode=wanted}await video.play();if(ticket!==attempt||!hero.isConnected)return;video.hidden=false}catch(e){if(ticket===attempt){clear();video.hidden=true}}finally{if(ticket===attempt){busy=false;label()}}}
function sync(){cancel();clear();toggle.hidden=false;if(!motion.matches&&!stopped&&!navigator.connection?.saveData)play()}
toggle.addEventListener('click',()=>{if(busy||(!video.hidden&&!video.paused)){stopped=true;cancel()}else{stopped=false;play()}});video.addEventListener('play',label);video.addEventListener('pause',label);video.addEventListener('error',()=>{if(!busy){cancel();clear();label()}});poster.addEventListener('error',()=>{poster.hidden=true});mobile.addEventListener('change',sync);motion.addEventListener('change',sync);const observer=new MutationObserver(()=>{if(!hero.isConnected)dispose()});observer.observe(root,{childList:true});dispose=()=>{cancel();clear();observer.disconnect();mobile.removeEventListener('change',sync);motion.removeEventListener('change',sync);dispose=()=>{}};sync()}g.S55_CINEMA_023=Object.freeze({mount})})(globalThis);
