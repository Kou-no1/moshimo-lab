/* S55 v0.5.0 — section 7, wave A. Output indices refer to the original models. */
(function (g) {
'use strict';

const kg = newtons => newtons / 9.81;
const finger = mpa => kg(mpa * 1e6 * 0.0001);
const atmospheres = mpa => mpa * 1e6 / 101325;
const jumps = height => height < 0.1 ? 3 : height < 1 ? 2 : 1;
const meter = (output, unit, digits, convert = value => value) => ({output, unit, digits, convert});

const experiments = {
  's55-02': {
    label: 'とぶ速さ', unit: 'm/s',
    labels: ['地球で とべる高さ', '月で とべる高さ'],
    meters: [meter(0, 'm', jumps), meter(1, 'm', jumps)],
    question: '同じ速さでとぶと、月では？',
    choices: ['低い', '高い', '同じ'], correct: 1,
    alerts: {4: '月なら 7.7m！'},
    found: '月では、約6倍の高さまでとべる。',
    reasons: ['月が引っぱる力は、地球の約6分の1。', '引っぱる力が弱いと、なかなか止まらない。', 'だから、ずっと高くまで上がる。'],
    real: 'ボールを真上に投げて、止まるところを見よう。'
  },
  's55-03': {
    label: '地球の大きさ', unit: '倍',
    labels: ['地球の重さ', '引っぱる強さ'],
    meters: [meter(0, '倍', 3), meter(1, '倍', 1)],
    question: '地球が2倍になると、引っぱる強さは？',
    choices: ['2倍', '4倍', '8倍'], correct: 0,
    alerts: {3: '重さ8倍なのに、2倍だけ！'},
    found: '地球が2倍なら、引っぱる強さも2倍。',
    reasons: ['地球の重さは、2×2×2＝8倍。', 'でも中心から2倍遠いと、引っぱる力は4分の1になる。', '8÷4＝2倍。'],
    real: 'ランドセルを2つ持って、2倍の重さを感じよう。'
  },
  's55-04': {
    label: '月までの きょり', unit: 'km',
    labels: ['かた道', '往復'],
    meters: [meter(0, '秒', 2), meter(1, '秒', 2)],
    question: '光は、月まで何秒？',
    choices: ['約1.3秒', '約1分', '約1時間'], correct: 0,
    alerts: {2: '38万kmが、たった1.3秒！'},
    found: '光なら、月まで約1.3秒。',
    reasons: ['光は、1秒で約30万km進む。', '月までは、約38万km。', 'だから、1秒ちょっとで着く。'],
    real: '月を見よう。その光は、約1.3秒前に月を出た光だよ。'
  },
  's55-10': {
    label: '深さ', unit: 'm',
    labels: ['指先に のる重さ', '地上の何倍'],
    meters: [meter(0, 'kg', 0, finger), meter(1, '倍', 0, atmospheres)],
    question: '深さが2倍になると、水のおす力は？',
    choices: ['半分', '2倍', '4倍'], correct: 1,
    alerts: {4: '指先に 車1台分！'},
    found: '深さが2倍なら、水のおす力も2倍。',
    reasons: ['上にある水の重さが、おしてくる。', '深いほど、上の水が多い。', 'だから、深さに合わせて強くなる。'],
    real: 'ペットボトルの上と下に穴をあけて、水の飛び方をくらべよう。'
  },
  's55-13': {
    label: 'どこまで来た？', ticks: ['出発', '4分の1', '中心', '4分の3', '反対側'],
    labels: ['たった時間', '速さ'],
    meters: [meter(0, '分', 1), meter(2, 'km/s', 1)],
    question: 'いちばん速いのは、どこ？',
    choices: ['出発したとき', '中心', '反対側'], correct: 1,
    alerts: {2: '秒速 7.9km！', 4: 'ここで止まる！'},
    found: '中心でいちばん速く、反対側で止まる。',
    reasons: ['中心までは、引っぱられて速くなる。', '中心をすぎると、後ろに引っぱられておそくなる。', '反対側に着くまで、約42分。'],
    real: 'ふりこをゆらして、いちばん速いところをさがそう。'
  },
  's55-14': {
    label: 'ブラックホールからの きょり', ticks: ['とても近い', '近い', '少し近い', '遠い', 'とても遠い'],
    labels: ['遠くの時計', '近くの時計'],
    meters: [meter(0, '分', 0), meter(1, '分', 0)],
    question: '遠くの時計が60分進むと、近くの時計は？',
    choices: ['60分より多い', 'ちょうど60分', '60分より少ない'], correct: 2,
    alerts: {0: 'たった18分！'},
    found: 'ブラックホールに近いほど、時計はゆっくり進む。',
    reasons: ['重力がとても強いと、時間の進み方が変わる。', '遠くで60分たつ間に、近くの時計は少ししか進まない。', '近くの時計がこわれたわけではない。'],
    real: 'GPSが、重力による時間のずれを直していることを調べよう。'
  },
  's55-19': {
    label: '水に しずめた ぶん', unit: '%',
    labels: ['物の重さ', '水が ささえる', '手で ささえる'],
    meters: [meter(0, 'kg分', 0, kg), meter(1, 'kg分', 0, kg), meter(2, 'kg分', 0, kg)],
    question: '全部しずめると、どうなる？',
    choices: ['重さが消える', '水が全部ささえる', '水の力が消える'], correct: 1,
    alerts: {4: '手の力 0！'},
    found: '全部しずめると、水だけでささえられる。',
    reasons: ['水の中の物は、水におし上げられる。', 'おしのけた水の重さだけ、上におされる。', 'この物は、全部しずめると100kgの水をおしのける。'],
    real: 'ペットボトルを水にしずめて、手ごたえをくらべよう。'
  },
  's55-24': {
    label: '太陽の高さ', unit: '°',
    labels: ['太陽の高さ', '虹のてっぺん'],
    meters: [meter(0, '°', 0), meter(1, '°', 0)],
    question: '太陽が高くなると、虹は？',
    choices: ['高くなる', '低くなる', '変わらない'], correct: 1,
    alerts: {4: '虹が見えない！'},
    found: '太陽が高いほど、虹は低くなる。',
    reasons: ['虹は、太陽の反対側に見える。', '太陽から約42°の向きに光る。', '近づいても別の水のつぶが光るので、さわれない。'],
    real: '太陽を背にして、ホースで水をまいてみよう。',
    safety: '太陽を直接見ない。'
  },
  's55-26': {
    label: '速さの変わり方', ticks: ['↓強く', '↓', 'なし', '↑', '↑強く'],
    labels: ['体重計の数字', '人の重さ'],
    meters: [meter(1, 'kg', 1, kg), meter(0, 'kg', 1, kg)],
    question: '上へ動き出すと、体重計の数字は？',
    choices: ['小さくなる', '変わらない', '大きくなる'], correct: 2,
    alerts: {4: '重さは同じなのに 72kg！'},
    found: '上へ動き出すと、体重計の数字がふえる。',
    reasons: ['人の重さは、いつも変わらない。', '上へ動き出すと、床が人を強くおし上げる。', '下へ行って止まるときも、数字がふえる。'],
    real: 'エレベーターで、動き出すときと止まるときの感じをくらべよう。'
  },
  's55-28': {
    label: 'つなげた長さ（仮に）', unit: 'km',
    labels: ['地球 何周？'],
    meters: [meter(2, '周', 2)],
    question: 'もし8万kmなら、地球何周？',
    choices: ['半周', '2周', '8周'], correct: 1,
    alerts: {4: '地球 2周半！'},
    found: '長さ÷4万kmで、地球何周か分かる。',
    reasons: ['地球1周は、約4万km。', '長さを4万でわると、何周か分かる。', '本当の血管の長さは、まだはっきり分かっていない。'],
    real: 'ひもで教室を1周して、何mか はかろう。'
  },
  's55-29': {
    label: '1分の回数（仮に）', unit: '回',
    labels: ['1時間', '1日'],
    meters: [meter(1, '回', 0), meter(2, '回', 0)],
    question: '1分に75回が1日続くと？',
    choices: ['1,800回', '4,500回', '108,000回'], correct: 2,
    alerts: {2: '1日で 10万回こえ！'},
    found: '1分に75回なら、1日で約11万回。',
    reasons: ['1時間は60分。', '1日は24時間。', '75×60×24＝108,000回。'],
    real: '1分間、手首で数えてみよう。',
    safety: '回数は人や時によってちがう。友だちとくらべない。'
  },
};

// The model remains the only source of numeric values. Each unit has a
// common, zero-based scale across every meter and all five positions.
function configure(items) {
  for (const item of items) {
    const spec = experiments[item.id];
    if (!spec) continue;
    const ticks = spec.ticks || item.values.map(v => spec.unit === 'km' ? v / 10000 + '万' : String(v));
    const maxima = new Map();
    const meters = spec.meters.map(({output, unit, digits, convert}, i) => {
      const calculate = item.outputs[output][2];
      const values = item.values.map(value => convert(calculate(value)));
      maxima.set(unit, Math.max(maxima.get(unit) || 0, ...values));
      return {label: spec.labels[i], unit, values, digits};
    });
    // Start away from the discovery so the learner can reveal it.
    const base = item.values.indexOf(item.base);
    item.kid = {
      ...spec, ticks, meters,
      initial: spec.alerts[base] ? 0 : base,
      read(index) {
        const tick = ticks[index] + (spec.unit || '');
        const bars = meters.map(({label, unit, values, digits}) => {
          const value = values[index];
          const precision = typeof digits === 'function' ? digits(value) : digits;
          const text = value.toLocaleString('ja-JP', {maximumFractionDigits: precision}) + unit;
          return {label, text, value, max: maxima.get(unit)};
        });
        return {value: item.values[index], tick, meters: bars, alert: spec.alerts[index] || ''};
      }
    };
  }
}

g.S55_KNOB_KIDS_041 = Object.freeze({configure});
})(globalThis);
