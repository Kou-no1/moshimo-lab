/* S55 v0.5.1 — wave B. Copy and controls follow section 7 of the design. */
(function (g) {
'use strict';

const experiments = {
  's55-05': {
    label: '身長', ticks: ['1.5m', '15cm', '15mm', '5mm', '1.5mm'],
    labels: ['重さ', '皮ふの広さ'],
    question: '身長が10分の1になると、重さは？',
    choices: ['10分の1', '100分の1', '1000分の1'], correct: 2,
    alert: '重さは 1000分の1！',
    discover: (i) => i === 1,
    found: '長さが10分の1なら、重さは1000分の1。',
    reasons: ['たて・横・高さが、ぜんぶ10分の1。', '重さは、10×10×10で1000分の1。', '皮ふの広さは100分の1なので、体のわりに広くなる。'],
    real: '大きいサイコロと小さいサイコロの重さをくらべよう。'
  },
  's55-07': {
    label: '速さ', ticks: ['5', '10', '15'], unit: 'm/s', axis: 1,
    secondary: {label: '翼の広さ', options: ['2m²', '4m²', '8m²']},
    labels: ['持ち上げる力', '体の重さ'],
    question: '速さが2倍になると、持ち上げる力は？',
    choices: ['2倍', '4倍', '変わらない'], correct: 1,
    alert: '体より大きい！ でも…',
    discover: (i, j) => i === 2 && j === 2,
    found: '速さが2倍なら、持ち上げる力は4倍。',
    reasons: ['翼は、空気の中を進むと持ち上げられる。', '速さが2倍だと、力は2×2＝4倍。', 'でも、前へ進む力や体の強さがないと飛べない。'],
    real: '紙ひこうきの翼の大きさを変えて、とび方をくらべよう。',
    safety: '高いところから飛ぶ実験は、ぜったいにしない。'
  },
  's55-08': {
    label: 'とけた ぶん', ticks: ['0', '25', '50', '75', '100'], unit: '%', axis: 1,
    secondary: {label: '氷の場所', options: ['陸の上', '水に浮く']},
    labels: ['水面の高さ'],
    question: '同じ重さの氷がとけたとき、水面をより上げるのは？',
    choices: ['陸の上の氷', '浮いている氷', 'どちらも同じ'], correct: 0,
    alert: 'ほとんど 変わらない！',
    discover: (i, j) => i === 4 && j === 1,
    found: '陸の氷がとけると、海がふえる。',
    reasons: ['陸の氷は、とけた水が海に流れこむ。', '浮いている氷は、もう水をおしのけている。', 'だから、とけても水面はほとんど変わらない。'],
    real: 'コップに氷を浮かべ、水面に印をつけて、とけるまで見よう。'
  },
  's55-09': {
    label: '光が止まってから', ticks: ['0秒', '4分', '8分', '8分19秒', '8分20秒', '10分'],
    labels: ['地球は 明るい？'],
    question: '太陽の光が止まったら、地球が暗くなるのは？',
    choices: ['すぐ', '約8分19秒後', '約1年後'], correct: 1,
    alert: 'まだ 明るい！',
    discover: (i) => i === 2,
    found: '太陽の光は、約8分19秒かけて とどく。',
    reasons: ['光は、1秒で約30万km進む。', '太陽までは、約1億5000万km。', 'だから、光が止まっても約8分は明るいまま。'],
    real: '夜空の星の光も、ずっと前に出た光だよ。',
    safety: '太陽を直接見ない。'
  },
  's55-11': {
    label: 'くらべ方', ticks: ['引く力', '体の重さの何倍'], toggle: true,
    secondary: {label: 'どの2つ？', options: ['虫とハムスター', 'ハムスターと犬', '虫と犬']},
    labels: {A:'小さい虫（2g）', B:'ハムスターくらい（200g）', C:'大きな犬くらい（20kg）'},
    question: '強さの1位は、いつも同じ？',
    choices: ['いつも同じ', 'くらべ方で変わる', '小さい方が必ず強い'], correct: 1,
    alert: '1位が 入れかわった！',
    discover: (i, j, previous) => j === 2 && previous?.[1] === 2 && previous[0] !== i,
    found: '強さの1位は、くらべ方で変わる。',
    reasons: ['大きい生き物は、引く力そのものが大きい。', '小さい生き物は、体の重さの何倍もの力を出せる。', '何をくらべたか、はっきりさせよう。'],
    real: '『強い』のくらべ方を、3つ考えよう。',
    safety: '生き物に重いものを引かせない。'
  },
  's55-21': {
    label: '部屋の明るさ', ticks: ['明るい', 'うす暗い', '光ゼロ'],
    secondary: {label: '目のおくの鏡', options: ['あり', 'なし']},
    labels: ['目に入る光', '見える？'],
    question: '光がまったくない部屋で、ネコは見える？',
    choices: ['見える', '見えない', '目から光を出す'], correct: 1,
    alert: 'ネコも 見えない！',
    discover: (i) => i === 2,
    found: '光がゼロなら、ネコも見えない。',
    reasons: ['ネコの目は、少しの光でも見える。', '目のおくで光をはね返し、もう一度使う。', 'でも、光がゼロだと使える光がない。'],
    real: '明るい所と暗い所で、ひとみの大きさをくらべよう。',
    safety: '動物の目に、強い光を当てない。'
  },
  's55-22': {
    label: '場所', ticks: ['地上', 'ISSの中'],
    secondary: {label: '水のつぶ', options: ['顔についている', '顔からはなれた']},
    labels: [],
    question: 'ISSの中で涙が出ると？',
    choices: ['すぐ下へ流れる', '水の重さがなくなる', '目のまわりにまとまる'], correct: 2,
    alert: '落ちない！',
    discover: (i) => i === 1,
    found: '宇宙では、涙が目のまわりにまとまる。',
    reasons: ['ISSでは、人も水も一緒に落ち続けている。', 'だから、水が下へ流れない。', '水はくっつき合って、まとまる。'],
    real: '葉っぱの上の水のつぶの形を見よう。',
    safety: '目に水を入れて ためさない。'
  },
  's55-23': {
    label: '雷の進み方', ticks: ['1', '2', '3', '4'], steps: ['電気がたまる', '少しずつのびる', 'つながる', '光が走る'],
    secondary: {label: '通り道', options: ['A', 'B']},
    labels: [],
    question: 'いちばん明るい光は、どっち向きに走る？',
    choices: ['雲から地面だけ', 'つながった所から雲へ', 'いつも横向き'], correct: 1,
    alert: '下から上へ 光った！',
    discover: (i) => i === 3,
    found: '明るい光は、地面の方から雲へ走る。',
    reasons: ['雲から、見えにくい電気の道が少しずつのびる。', '地面からのびた道と、つながる。', 'つながった所から、明るい光が雲へ走る。'],
    real: '冬のドアノブの『パチッ』も、電気が飛ぶ仲間だよ。',
    safety: '雷が鳴ったら、すぐ建物の中へ。'
  },
  's55-25': {
    label: '持ち上げる力', ticks: ['8', '10', '12'],
    secondary: {label: '進む力', options: ['2', '4', '6']},
    labels: ['上下', '前後'],
    question: 'まっすぐ同じ速さで飛ぶとき、持ち上げる力と重さは？',
    choices: ['持ち上げる力が大きい', '重さが消える', '同じ'], correct: 2,
    alert: '全部 つり合った！',
    discover: (i, j) => i === 1 && j === 1,
    found: '上下も前後もつり合うと、同じ速さでまっすぐ飛ぶ。',
    reasons: ['飛行機には、4つの力がはたらく。', '翼が持ち上げる力と、重さがつり合う。', 'エンジンの進む力と、空気が止める力がつり合う。'],
    real: '紙ひこうきにクリップをつけ、位置を変えてとばそう。'
  },
};

function pullingForce(newtons) {
  const kg = newtons / 9.81;
  return kg < 1 ? '約'+Math.round(kg*100)*10+'g分' : '約'+Math.round(kg)+'kg分';
}

function fraction(n) {
  if (n === 1) return '1';
  if (n % 100000000 === 0) return n/100000000+'億分の1';
  if (n % 10000 === 0) return n/10000+'万分の1';
  return n+'分の1';
}

// Keep numbers unrounded until the label is formatted. Symbolic comparisons
// have no bar and never turn a yes/no observation into a measurement.
function meters(id, labels, model, i, j) {
  const data = model.measures;
  const bar = (label, text, value, max) => ({label, text, value, max});
  const symbols = (...texts) => texts.map((text,k)=>({label:labels[k], text}));
  switch (id) {
    case 's55-05':
      return [data.n**3, data.n**2].map((denominator,k)=>
        bar(labels[k], fraction(denominator), 1/denominator, 1));
    case 's55-07':
      return [data.lift, data.weight].map((force,k)=>{
        const kg = force / 9.81;
        return bar(labels[k], kg.toLocaleString('ja-JP',{maximumFractionDigits:1})+'kg分', kg, 864/9.81);
      });
    case 's55-08':
      return [bar(labels[0], data.depth+'cm', data.depth, 5.5)];
    case 's55-09':
      return symbols(data.arrived ? '×' : '○');
    case 's55-11':
      return data.pair.map(({name},k)=>{
        const value = data.values[k];
        const label = labels[name] + (name === data.winner ? ' 1位' : '');
        const text = i ? '約'+value.toFixed(value >= 10 ? 0 : 1)+'倍' : pullingForce(value);
        return bar(label, text, value, data.max);
      });
    case 's55-21':
      // The marks describe the display only. The original model and export
      // still report whether light can be used, not a measured acuity.
      return symbols(['○','△','×'][i], [['○','○'],['○','△'],['×','×']][i][j]);
    case 's55-22':
    case 's55-23':
      return []; // The drop and the discharge are the result diagrams.
    case 's55-25':
      return symbols(['下がる','つり合う','上がる'][1+Math.sign(data.dy)],
        ['おそくなる','そのまま','速くなる'][1+Math.sign(data.dx)]);
  }
}

function configure(items, qualitative) {
  for (const item of items) {
    const spec = experiments[item.id];
    if (!spec) continue;
    const axis = spec.axis || 0;
    // The first control is speed / melt fraction for 07 / 08, although
    // those are the second axes in the original model and storage keys.
    function read(i, j = 0, previous) {
      const state = !spec.secondary ? [i] : axis ? [j,i] : [i,j];
      const model = qualitative(item,...state);
      const tick = spec.ticks[i]+(spec.unit || '')+(spec.steps ? ' '+spec.steps[i] : '');
      const conditions = [[spec.label,tick]];
      if (spec.secondary) conditions.push([spec.secondary.label,spec.secondary.options[j]]);
      return {state, model, tick, conditions, meters: meters(item.id,spec.labels,model,i,j),
        alert: spec.discover(i,j,previous) ? spec.alert : ''};
    }
    const caption = ['s55-09','s55-21','s55-22','s55-23'].includes(item.id) ?
      'わかりやすくした図' : 'かんたんな計算';
    item.kid = {...spec, initial:0, axis, read, caption, meters:read(0).meters};
  }
}

g.S55_COMPARE_KIDS_042 = Object.freeze({configure});
})(globalThis);
