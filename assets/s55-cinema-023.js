/* S55 v0.4.1 — introduction for teachers and families. */
(function(g){
'use strict';
let dispose=()=>{};
const base='assets/banner/moshimo_lab_banner_';
function mount({root,items}){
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
    +'<a class="button" href="#s55-01">実験を見る →</a>';
  for(const [name,url] of item.sources){
    const entry=document.createElement('li'),link=document.createElement('a');
    link.textContent=name;link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    entry.append(link);model.querySelector('.cinema-sources').append(entry);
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
  footer.textContent='まなびたね ｜ もしも科学ラボ　モデル教材先行版 0.4.1';
  root.replaceChildren(hero,steps,model,notes,footer);
  const video=hero.querySelector('video'),poster=hero.querySelector('img'),toggle=hero.querySelector('.cinema-controls'),mobile=matchMedia('(max-width:640px)'),motion=matchMedia('(prefers-reduced-motion: reduce)');let stopped=false, mode=null, objectURL=null, controller=null, attempt=0, busy=false;video.muted=true;video.defaultMuted=true;
function label(){toggle.textContent=busy?'読み込みを中止':!video.hidden&&!video.paused?'動画を一時停止':'動画を再生'}
function cancel(){attempt++;controller?.abort();controller=null;busy=false;video.pause();label()}
function clear(){video.pause();video.hidden=true;video.removeAttribute('src');video.replaceChildren();video.load();if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}mode=null}
function landscape(){for(const [name,type] of [['web_1680x720.webm','video/webm'],['web_1680x720.mp4','video/mp4']]){const s=document.createElement('source');s.src=base+name;s.type=type;video.append(s)}video.load()}
async function play(){const ticket=++attempt;const wanted=mobile.matches?'mobile':'desktop';busy=true;label();try{if(mode!==wanted){clear();if(wanted==='mobile'){controller=new AbortController();const signal=controller.signal;try{const parts=await Promise.all([1,2].map(async n=>{const r=await fetch(base+'mobile_9x16.part'+n,{signal});if(!r.ok)throw Error('video part unavailable');return r.arrayBuffer()}));if(ticket!==attempt||!hero.isConnected)return;if(parts[0].byteLength!==2147328||parts[1].byteLength!==2125587)throw Error('video part size mismatch');objectURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));video.src=objectURL;video.load()}catch(e){if(ticket!==attempt||!hero.isConnected)return;landscape()}finally{if(ticket===attempt)controller=null}}else landscape();mode=wanted}await video.play();if(ticket!==attempt||!hero.isConnected)return;video.hidden=false}catch(e){if(ticket===attempt){clear();video.hidden=true}}finally{if(ticket===attempt){busy=false;label()}}}
function sync(){cancel();clear();toggle.hidden=false;if(!motion.matches&&!stopped&&!navigator.connection?.saveData)play()}
toggle.addEventListener('click',()=>{if(busy||(!video.hidden&&!video.paused)){stopped=true;cancel()}else{stopped=false;play()}});video.addEventListener('play',label);video.addEventListener('pause',label);video.addEventListener('error',()=>{if(!busy){cancel();clear();label()}});poster.addEventListener('error',()=>{poster.hidden=true});mobile.addEventListener('change',sync);motion.addEventListener('change',sync);const observer=new MutationObserver(()=>{if(!hero.isConnected)dispose()});observer.observe(root,{childList:true});dispose=()=>{cancel();clear();observer.disconnect();mobile.removeEventListener('change',sync);motion.removeEventListener('change',sync);dispose=()=>{}};sync()}g.S55_CINEMA_023=Object.freeze({mount})})(globalThis);
