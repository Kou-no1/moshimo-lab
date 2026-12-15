/* S55 v0.5.2 — condition comparisons, section 7, wave C. */
(function (g) {
'use strict';

const symbol = (label, text) => ({label, text});
const experiments = {
  's55-06': {
    label: '食べ物', ticks: ['たりる', 'たりない'], toggle: true,
    secondary: {label: '水', options: ['たりる', 'たりない']},
    tertiary: {label: 'すむ場所', options: ['たりる', 'たりない']},
    results: ({count}) => [symbol('暮らせそう？', count === 3 ? '○' : '×')],
    discover: (i,j,k) => i || j || k,
    question: '恐竜が暮らせるか考えるとき、何を調べる？',
    choices: ['体の色だけ', '食べ物・水・場所など', 'どこでも暮らせる'], correct: 1,
    alert: 'これでは むずかしい！',
    found: '暮らすには、食べ物・水・場所がいる。',
    reasons: ['トリケラトプスは、植物を食べていた。', '今の植物が、合うとは限らない。', '3つそろっても、気温なども調べよう。'],
    real: '近くの生き物が、何を食べてどこにすむか調べよう。'
  },
  's55-12': {
    label: '物からの光', ticks: ['ある', 'ない'], toggle: true,
    secondary: {label: '目のおく（網膜）', options: ['光を受け取る', '光を通す']},
    tertiary: {label: 'ピント', options: ['合う', '合わない']},
    results: ({signal}) => [symbol('見える？', signal ? '○' : '×')],
    discover: (i,j) => j === 1,
    question: '目のおくが光を全部通してしまったら？',
    choices: ['いつも通り見える', '見えない', '暗い所だけ見える'], correct: 1,
    alert: '何も 見えない！',
    found: '目は、光を受け取るから見える。',
    reasons: ['物からの光が、目に入る。', '目のおくで、光を受け取って信号にする。', '全部すきとおると、光を受け取れない。'],
    real: '目を手でおおうと、どう見えるかためそう。',
    safety: '太陽や強い光を直接見ない。'
  },
  's55-15': {
    label: '新しいカード', ticks: ['赤い三角', '青い四角', '赤い四角', '青い三角'], axis: 1,
    secondary: {label: 'AIが見る所', options: ['形', '色']},
    results: ({guess, ok}) => [symbol('AIの答え', (guess === '三角形' ? '▲ ' : '■ ') + (ok ? 'あたり' : 'はずれ'))],
    discover: (i,j) => i === 2 && j === 1,
    question: 'AIの答えが正しいか、どうする？',
    choices: ['いつも信じる', '本や別の資料で確かめる', '脳と同じと考える'], correct: 1,
    alert: 'まちがえた！',
    found: 'AIは、覚えた手がかりで答える。',
    reasons: ['AIは、見せた例から決まりを作る。', 'ちがう手がかりを覚えてしまうこともある。', 'だから、答えは自分でも確かめよう。'],
    real: 'AIの答えを、本でも確かめてみよう。'
  },
  's55-16': {
    label: 'ねむりの種類', ticks: ['ノンレム睡眠', 'レム睡眠'], toggle: true, initial: 1,
    results: () => [symbol('脳のはたらき', '○'), symbol('夢を見ることがある？', '○')],
    discover: i => i === 0,
    question: '夢を見るのは、レム睡眠だけ？',
    choices: ['レム睡眠だけ', 'ノンレム睡眠でも見る', '脳が止まると見る'], correct: 1,
    alert: 'ここでも 夢を見る！',
    found: '夢は、どちらのねむりでも見る。',
    reasons: ['ねている間も、脳ははたらいている。', 'レム睡眠では、はっきりした夢が多い。', '覚えていなくても、見なかったとは言えない。'],
    real: '朝起きたら、覚えている夢をメモしよう。'
  },
  's55-17': {
    label: 'さわられ方', ticks: ['自分で同時に', '自分で少しおくれて', '人から急に'],
    results: (_,i) => [symbol('くすぐったさ', ['小', '中', '大'][i])],
    discover: i => i === 1,
    question: '自分でさわるとき、脳が使える手がかりは？',
    choices: ['自分の動きから予想できる感じ', '皮ふがなくなる', 'さわった場所が消える'], correct: 0,
    alert: 'くすぐったく なった！',
    found: '脳が予想できると、くすぐったくない。',
    reasons: ['自分で動くと、脳は感じ方を先に予想する。', '予想どおりだと、弱く感じる。', '予想とずれると、強く感じる。'],
    real: '自分の手のひらを、自分でなでてみよう。',
    safety: 'いやがる人には さわらない。'
  },
  's55-18': {
    label: '血の旅', ticks: ['1', '2', '3', '4', '5'],
    steps: ['全身から戻る', 'えらの心臓', 'えら', '体の心臓', '全身へ'],
    results: (_,i) => [symbol('血の中の酸素', i < 2 ? '少ない' : '多い')],
    discover: i => i === 2,
    question: '全身へ血を送り出すのは？',
    choices: ['体の心臓', '吸盤', '2つのえらの心臓'], correct: 0,
    alert: '酸素が ふえた！',
    found: 'タコには、心臓が3つある。',
    reasons: ['2つの心臓が、えらへ血を送る。', 'えらで、酸素を受け取る。', 'もう1つの心臓が、全身へ送る。'],
    real: '図鑑や水族館で、タコのえらをさがそう。',
    safety: '野外のタコは、さわらず見るだけ。'
  },
  's55-20': {
    label: '時間', ticks: ['昼', '夜'], toggle: true,
    secondary: {label: '空', options: ['晴れ', '厚い雲']},
    tertiary: {label: '場所', options: ['陸', '海の上']},
    results: () => [], // The four highlighted cues are also the notebook result.
    discover: (i,j,k) => i === 1 && j === 1 && k === 1,
    question: '雲で星が見えないとき、鳥は必ず迷う？',
    choices: ['必ず迷う', '必ず着く', 'ほかの手がかりを使えることもある'], correct: 2,
    alert: 'まだ 手がかりがある！',
    found: '鳥は、いくつもの手がかりを使い分ける。',
    reasons: ['昼は太陽、夜は星を目印にする。', '地形や、地球の磁石の力も使うことがある。', '1つ見えなくても、ほかの手がかりがある。'],
    real: '方位磁針で、北を見つけよう。',
    safety: '太陽を直接見ない。'
  },
  's55-27': {
    compactHints: true,
    label: '作る と こわす', ticks: ['作るが多い', '同じ', 'こわすが多い'],
    secondary: {label: '見る期間', options: ['少しの間', '長い間']},
    // A balance within the selected period, never a long-term forecast.
    results: (_,i) => [symbol('筋肉のたんぱく質', ['ふえる', '変わらない', 'へる'][i])],
    discover: (i,j,k,previous) => previous && previous[1] !== j,
    question: '運動の後だけ作る働きがふえたら、必ず筋肉は大きくなる？',
    choices: ['必ず大きくなる', '長い間のつり合いも関係する', 'まったく変わらない'], correct: 1,
    alert: '長い間で見ると ちがう！',
    found: '作る量とこわす量の差が、長い間に積み重なる。',
    reasons: ['筋肉では、作る働きとこわす働きが同時に起きている。', '運動は、作る働きをふやすきっかけになる。', '子どもは、体の動かし方が上手になって力が出ることもある。'],
    real: '同じ動きを毎日練習して、上手になったか記録しよう。'
  },
  's55-30': {
    label: '先に葉に伝える振動', ticks: ['青虫がかじる', '風', 'ヨコバイ', 'なし'], toggle: true,
    secondary: {label: 'その後', options: ['食べられない', '青虫に食べられる']},
    results: ({primed}) => [symbol('葉を守る反応', primed ? '強い' : 'ふつう')],
    discover: (i,j) => i === 0 && j === 1,
    question: 'かじる振動を先に受けた葉は、その後食べられるとどうなった？',
    choices: ['耳で音を聞いた', '守る反応が強くなった', '音楽で大きく育った'], correct: 1,
    alert: '守る反応が 強い！',
    found: 'かじる振動を先に受けた葉は、守る反応が強くなった。',
    reasons: ['植物に、耳はない。', '研究で、青虫がかじる振動を葉に伝えた。', '音楽で育つことが分かったわけではない。'],
    real: '同じ植物を2つ育て、1つだけ条件を変えて記録しよう。'
  }
};

function configure(items, qualitative) {
  for (const item of items) {
    const spec = experiments[item.id];
    if (!spec) continue;
    const axis = spec.axis || 0;
    function read(i, j = 0, previous, k = 0) {
      // The card is first on screen, second in the original model and notebook.
      const state = axis ? [j,i] : [i,j,k].slice(0,item.axes.length);
      const model = qualitative(item,...state);
      const tick = spec.ticks[i] + (spec.steps ? ' '+spec.steps[i] : '');
      const conditions = [[spec.label,tick]];
      if (spec.secondary) conditions.push([spec.secondary.label,spec.secondary.options[j]]);
      if (spec.tertiary) conditions.push([spec.tertiary.label,spec.tertiary.options[k]]);
      return {state, model, tick, conditions, meters: spec.results(model.measures,i),
        alert: spec.discover(i,j,k,previous) ? spec.alert : ''};
    }
    const initial = spec.initial || 0;
    item.kid = {...spec, initial, axis, read, caption: 'わかりやすくした図',
      stageClass: 'k43-stage', draw: g.S55_COMPARE_SCENES_043?.draw,
      cardLabel: item.visual, meters: read(initial).meters};
  }
}

g.S55_COMPARE_KIDS_043 = Object.freeze({configure});
})(globalThis);
