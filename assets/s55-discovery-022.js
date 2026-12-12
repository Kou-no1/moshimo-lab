/* S55 v0.2.4 candidate: discovery UI; no persistence, no external requests. */
(function (global) {
  'use strict';
  const aliases = Object.freeze({
    's55-01':'巨人 きょじん 身長 しんちょう 体積 たいせき 質量 しつりょう 比例 ひれい',
    's55-02':'月 つき うちゅう 宇宙 じゅうりょく 重力 ジャンプ 跳躍',
    's55-03':'地球 ちきゅう 惑星 わくせい 重力 じゅうりょく 半径 はんけい',
    's55-04':'光 ひかり こうそく 光速 月 つき 宇宙 うちゅう 距離 きょり',
    's55-05':'アリ あり 人間 にんげん 昆虫 こんちゅう 比例 ひれい 小さい',
    's55-06':'恐竜 きょうりゅう 生き物 いきもの 環境 かんきょう',
    's55-07':'翼 つばさ 空 そら 飛ぶ とぶ 人間 にんげん 揚力 ようりょく',
    's55-08':'氷 こおり 海 うみ 海面 かいめん 地球 ちきゅう 温暖化 おんだんか',
    's55-09':'太陽 たいよう 宇宙 うちゅう 地球 ちきゅう 光 ひかり',
    's55-10':'深海 しんかい 海 うみ 水圧 すいあつ 水 みず',
    's55-11':'生き物 いきもの 強さ つよさ 力 ちから 昆虫 こんちゅう',
    's55-12':'透明人間 とうめいにんげん 光 ひかり 目 め 視覚 しかく',
    's55-13':'地球 ちきゅう 重力 じゅうりょく トンネル とんねる 穴 あな 中心 ちゅうしん 反対側 はんたいがわ',
    's55-14':'ブラックホール ぶらっくほーる 宇宙 うちゅう 時間 じかん 時計 とけい 重力 じゅうりょく 相対性理論 そうたいせいりろん',
    's55-15':'脳 のう 人間 にんげん AI えーあい 人工知能 じんこうちのう',
    's55-16':'夢 ゆめ 睡眠 すいみん 脳 のう',
    's55-17':'くすぐり 感覚 かんかく 脳 のう',
    's55-18':'タコ たこ 海 うみ 生き物 いきもの 心臓 しんぞう',
    's55-19':'クジラ くじら 海 うみ 水 みず 浮力 ふりょく 生き物 いきもの',
    's55-20':'鳥 とり 渡り鳥 わたりどり 生き物 いきもの 方角 ほうがく',
    's55-21':'ネコ ねこ 猫 目 め 光 ひかり 視覚 しかく 生き物 いきもの',
    's55-22':'宇宙 うちゅう 涙 なみだ 水 みず 微小重力 びしょうじゅうりょく ISS',
    's55-23':'雷 かみなり 電気 でんき 天気 てんき 稲妻 いなずま',
    's55-24':'虹 にじ 光 ひかり 雨 あめ 天気 てんき',
    's55-25':'飛行機 ひこうき 空 そら 翼 つばさ 力 ちから 揚力 ようりょく',
    's55-26':'エレベーター えれべーたー 体重 たいじゅう 加速度 かそくど 重力 じゅうりょく',
    's55-27':'筋肉 きんにく 筋力 きんりょく 運動 うんどう たんぱく質 タンパク質 合成 ごうせい 分解 ぶんかい 成長 せいちょう',
    's55-28':'血管 けっかん 血液 けつえき 毛細血管 もうさいけっかん 動脈 どうみゃく 静脈 じょうみゃく 循環 じゅんかん 長さ ながさ',
    's55-29':'心臓 しんぞう 心拍 しんぱく 拍動 はくどう 心拍数 しんぱくすう 脈 みゃく 1日 回数 かいすう 時間 じかん',
    's55-30':'植物 しょくぶつ 葉 は 振動 しんどう 音 おと 葉の振動 はのしんどう シロイヌナズナ しろいぬなずな 青虫 あおむし ヨコバイ よこばい 食害 しょくがい 防御 ぼうぎょ'
  });
  global.S55_DISCOVERY_022 = (function implementation(aliases) {
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).trim();
  const categories = Object.freeze([
    ['all','すべて','🔬',[]],
    ['space','宇宙・地球','🪐',['02','03','04','09','13','14','22']],
    ['life','生き物','🦖',['06','11','18','19','20','21','30']],
    ['body','人のからだ','🧠',['01','05','12','15','16','17','27','28','29']],
    ['nature','海・自然','🌊',['08','10','23','24']],
    ['physics','力・運動','⚡',['07','25','26']]
  ].map(([key,label,icon,ids])=>Object.freeze({key,label,icon,ids:Object.freeze(ids.map(id=>'s55-'+id))})));
  const initial = () => ({query:'', subject:'all', format:'all', category:'all'});
  const subjectChoices = [['all','すべて'],['science','理科'],['math','算数']];
  const formatChoices = [['all','すべて'],['number','数値で実験'],['model','条件を比較'],['illustrated','イラストあり']];
  function inCategory(item, key) {
    if (!key || key==='all') return true;
    return categories.find(c=>c.key===key)?.ids.includes(item.id) ?? false;
  }
  function select(items, pictures, state = initial()) {
    const terms = normalize(state.query).split(/\s+/u).filter(Boolean);
    return items.filter(item => {
      if (!inCategory(item,state.category)) return false;
      const subject = String(item.field ?? '').split('・')[0];
      if (state.subject === 'science' && subject !== '理科') return false;
      if (state.subject === 'math' && subject !== '算数') return false;
      if (state.format === 'number' && item.kind === 'visual') return false;
      if (state.format === 'model' && item.kind !== 'visual') return false;
      if (state.format === 'illustrated' && !pictures[item.id]) return false;
      const haystack = normalize([item.id, item.title, item.field, aliases[item.id] || ''].join(' '));
      return terms.every(term => haystack.includes(term));
    });
  }
  let state = initial();
  let searchOpen = false;
  function mount({root, items, pictures, renderCard}) {
    const filters = root.querySelector('#filters');
    const cards = root.querySelector('#cards');
    if (!filters || !cards) return;
    const buttons = (key, options) => options.map(([value,label]) =>
      '<button type="button" data-filter="'+key+'" data-value="'+value+'" aria-pressed="false">'+label+'</button>').join('');
    const catButtons = categories.map(c=>{
      const total=items.filter(i=>inCategory(i,c.key)).length;
      return '<button class="discovery-category" type="button" data-filter="category" data-value="'+c.key+'" aria-pressed="false"><span class="category-icon" aria-hidden="true">'+c.icon+'</span><span class="category-name">'+c.label+'</span><span class="category-count">'+total+' 実験</span></button>';
    }).join('');
    filters.className = 'discovery discovery-v024';
    filters.innerHTML = '<h3 id="category-title" class="category-title">どんな「もしも」を調べる？</h3>'
      + '<div class="category-grid" role="group" aria-labelledby="category-title">'+catButtons+'</div>'
      + '<details id="topic-advanced" class="discovery-advanced"><summary>もっと細かく探す</summary>'
      + '<label class="axislabel" for="topic-query">キーワード</label>'
      + '<div class="discovery-search"><input type="search" id="topic-query" maxlength="80" placeholder="例：宇宙、きょうりゅう、光" autocomplete="off"></div>'
      + '<p class="axislabel" id="topic-subject">教科</p><div class="buttons" role="group" aria-labelledby="topic-subject">'+buttons('subject',subjectChoices)+'</div>'
      + '<p class="axislabel" id="topic-format">実験の種類</p><div class="buttons" role="group" aria-labelledby="topic-format">'+buttons('format',formatChoices)+'</div></details>'
      + '<div class="discovery-toolbar"><p class="discovery-count" id="topic-count" role="status" aria-live="polite" aria-atomic="true"></p><button type="button" id="topic-reset">条件をクリア</button></div>';
    const query = filters.querySelector('#topic-query');
    const reset = filters.querySelector('#topic-reset');
    const count = filters.querySelector('#topic-count');
    const advanced = filters.querySelector('#topic-advanced');
    const choices = [...filters.querySelectorAll('button[data-filter]')];
    query.value = state.query;
    if(advanced) {
      advanced.open = searchOpen || Boolean(state.query || state.subject!=='all' || state.format!=='all');
      advanced.addEventListener('toggle',()=>{searchOpen=advanced.open;});
    }
    function draw() {
      const matches = select(items, pictures, state);
      choices.forEach(b => b.setAttribute('aria-pressed', String(state[b.dataset.filter] === b.dataset.value)));
      count.textContent = matches.length + ' / ' + items.length + ' 件の実験';
      cards.innerHTML = matches.length
        ? matches.map(renderCard).join('')
        : '<div class="notice discovery-empty"><strong>実験が見つからなかったよ。</strong><p>別の言葉で探すか、「条件をクリア」を押してみよう。</p></div>';
      reset.disabled = !state.query && state.subject === 'all' && state.format === 'all' && state.category === 'all';
    }
    query.addEventListener('input', () => { state = {...state, query:query.value}; draw(); });
    choices.forEach(b => b.addEventListener('click', () => {
      state = {...state, [b.dataset.filter]:b.dataset.value}; draw();
    }));
    reset.addEventListener('click', () => {
      state = initial(); query.value = ''; draw();
      if (advanced && !advanced.open) choices.find(b=>b.dataset.filter==='category'&&b.dataset.value==='all')?.focus();
      else query.focus();
    });
    draw();
  }
  return Object.freeze({normalize,select,mount,categories,inCategory});
})(aliases);
})(globalThis);
