/* S55 v0.3.9 — curated links to published experiments. */
(function(g){
'use strict';
const graph={
  "10": [
    [
      "19",
      "水から受ける力",
      "水圧の次は水が物体を支える浮力を調べよう。"
    ],
    [
      "26",
      "支える力の比較",
      "水の中とは別の場面で重力と支える力を比べよう。"
    ],
    [
      "08",
      "海と氷",
      "氷の場所によって海面の変化はどう違う？"
    ]
  ],
  "11": [
    [
      "01",
      "体の大きさと重さ",
      "相似な体の重さと断面積は同じ割合で変わる？"
    ],
    [
      "05",
      "小さな体の模型",
      "体を小さくした仮想模型で力と重さを比べよう。"
    ],
    [
      "27",
      "筋肉と力",
      "筋肉の大きさと力の出し方を考えよう。"
    ]
  ],
  "12": [
    [
      "21",
      "目に届く光",
      "ネコの目はわずかな光をどう利用する？"
    ],
    [
      "24",
      "光と観察する位置",
      "虹が見える方向と光の関係を考えよう。"
    ],
    [
      "04",
      "光の伝わり方",
      "光が届くまでの時間を月までの距離で比べよう。"
    ]
  ],
  "13": [
    [
      "03",
      "地球の大きさと重力",
      "地球の半径を変えた模型で重力を比べよう。"
    ],
    [
      "02",
      "重力と高さ",
      "重力の違いはジャンプの高さにどう関係する？"
    ],
    [
      "14",
      "重力の別の不思議",
      "重力の強い場所で時間を比べる模型に進もう。"
    ]
  ],
  "14": [
    [
      "03",
      "重力の比較",
      "地球の大きさと重力の模型を振り返ろう。"
    ],
    [
      "13",
      "重力と移動",
      "重力によって動く物体の速さを別の模型で比べよう。"
    ],
    [
      "04",
      "時間を測る科学",
      "光の移動時間と時計の進み方を区別しよう。"
    ]
  ],
  "15": [
    [
      "16",
      "脳と睡眠",
      "眠っているときの脳について何が分かっている？"
    ],
    [
      "17",
      "脳と感覚",
      "自分で起こした刺激と他の刺激では感じ方はどう違う？"
    ],
    [
      "30",
      "刺激への反応",
      "人間の脳のしくみとは異なる植物の反応も調べよう。"
    ]
  ],
  "16": [
    [
      "15",
      "脳と情報",
      "人間の脳とAIを情報の扱い方から比べよう。"
    ],
    [
      "17",
      "感覚のしくみ",
      "体から届く情報と脳の予測について考えよう。"
    ],
    [
      "29",
      "体の活動と時間",
      "変化する心拍数を一定と仮定した計算模型で考えよう。"
    ]
  ],
  "17": [
    [
      "15",
      "脳と情報処理",
      "感覚のしくみから脳とAIの違いを考えよう。"
    ],
    [
      "16",
      "脳のはたらき",
      "眠っているときの脳の活動や夢について調べよう。"
    ],
    [
      "30",
      "刺激への反応",
      "植物の刺激への反応と人間の感覚を同じものと考えてよい？"
    ]
  ],
  "18": [
    [
      "28",
      "血液の通り道",
      "血液が体を巡る通り道の長さを仮定した数で比べよう。"
    ],
    [
      "29",
      "心臓の拍動",
      "人間の心臓を題材に拍動の回数を計算しよう。"
    ],
    [
      "19",
      "水中で暮らす体",
      "クジラの模型で水が大きな体を支えるしくみを調べよう。"
    ]
  ],
  "19": [
    [
      "10",
      "水の力",
      "深さと水圧を比べて水中で働く別の量に注目しよう。"
    ],
    [
      "18",
      "海の生き物の体",
      "タコの血液循環のしくみを考えよう。"
    ],
    [
      "08",
      "浮くものと海面",
      "海の氷と陸の氷を区別して海面の変化を考えよう。"
    ]
  ],
  "20": [
    [
      "21",
      "生き物と光",
      "ネコは暗い場所で光をどう利用する？"
    ],
    [
      "09",
      "太陽と光",
      "道案内の手がかりになる太陽から光が届く時間を考えよう。"
    ],
    [
      "30",
      "生き物と環境の情報",
      "葉に伝わる振動に植物がどう反応するか調べよう。"
    ]
  ],
  "21": [
    [
      "12",
      "見るための条件",
      "透明人間の仮想模型で目に届く光を考えよう。"
    ],
    [
      "20",
      "周囲の手がかり",
      "渡り鳥が使うさまざまな手がかりを比べよう。"
    ],
    [
      "24",
      "光と見る位置",
      "光が届く方向によって虹の見え方はどうなる？"
    ]
  ],
  "22": [
    [
      "02",
      "重力と運動",
      "月面でのジャンプを模型で比べよう。"
    ],
    [
      "26",
      "重力と支える力",
      "体重計の値をエレベーターの加速度から考えよう。"
    ],
    [
      "19",
      "水と力",
      "水滴の動きとは別に水が物体を支えるしくみを調べよう。"
    ]
  ],
  "23": [
    [
      "24",
      "空の科学",
      "雷とは別の空の現象、虹が見える条件を考えよう。"
    ],
    [
      "20",
      "空と生き物",
      "晴れた空と雲のある空で渡り鳥の手がかりを比べよう。"
    ],
    [
      "25",
      "空を飛ぶ物体",
      "飛行機に働く力を調べよう。"
    ]
  ],
  "24": [
    [
      "04",
      "光の速さ",
      "光の伝わる時間を月までの距離で比べよう。"
    ],
    [
      "12",
      "光と視覚",
      "光が目に届くことと物を見ることの関係を考えよう。"
    ],
    [
      "23",
      "空の現象",
      "虹とは異なるしくみの雷について放電の段階を調べよう。"
    ]
  ],
  "25": [
    [
      "07",
      "翼と体を支える力",
      "人間に翼が生えたと仮定するとどんな条件が必要？"
    ],
    [
      "26",
      "力のつり合い",
      "エレベーターでも合力と加速の向きを考えよう。"
    ],
    [
      "23",
      "空の科学",
      "飛行機とは別の空の現象、雷のしくみを調べよう。"
    ]
  ],
  "26": [
    [
      "02",
      "重力の違い",
      "月の重力では同じ速さで跳んだときの高さはどうなる？"
    ],
    [
      "03",
      "重力の大きさ",
      "地球の半径を変えた模型で地表の重力を比べよう。"
    ],
    [
      "25",
      "合力と加速",
      "飛行機に働く4つの力を変えて合力を考えよう。"
    ]
  ],
  "27": [
    [
      "11",
      "筋力と体の重さ",
      "体の重さと力を比べて強さの意味を考えよう。"
    ],
    [
      "29",
      "活動する体",
      "筋肉とは別の体のしくみとして心臓の拍動を調べよう。"
    ],
    [
      "01",
      "体の大きさと構造",
      "大きさを変えた人体の相似模型を考えよう。"
    ]
  ],
  "28": [
    [
      "29",
      "血液を送り出す心臓",
      "一定の拍動数を仮定して1日に何回動くか計算しよう。"
    ],
    [
      "18",
      "血液循環の比較",
      "人間とは異なるタコの循環のしくみを調べよう。"
    ],
    [
      "27",
      "体をつくるしくみ",
      "血管とは別に筋肉のたんぱく質の出入りを考えよう。"
    ]
  ],
  "29": [
    [
      "28",
      "血管の長さ",
      "心臓から血液が巡る通り道を長さの模型で比べよう。"
    ],
    [
      "18",
      "心臓の種類",
      "タコの心臓と血液の流れのしくみを調べよう。"
    ],
    [
      "27",
      "体を動かすしくみ",
      "筋肉のたんぱく質の合成と分解を比べよう。"
    ]
  ],
  "30": [
    [
      "20",
      "環境の手がかり",
      "渡り鳥は周りの情報をどう使う？"
    ],
    [
      "17",
      "刺激と感覚",
      "人間の感覚と植物の反応の違いを考えよう。"
    ],
    [
      "06",
      "生き物と環境",
      "環境の条件が変わると生き物の暮らしはどうなる？"
    ]
  ],
  "01": [
    [
      "05",
      "大きさと体のしくみ",
      "反対に小さくなると、重さや力の関係はどうなる？"
    ],
    [
      "11",
      "体の大きさと力",
      "強さを比べるとき、体の重さも考えてみよう。"
    ],
    [
      "27",
      "筋肉のしくみ",
      "体を動かす筋肉は、どう変化する？"
    ]
  ],
  "02": [
    [
      "03",
      "重力の大きさ",
      "地球の大きさを変えた模型では重力はどう変わる？"
    ],
    [
      "26",
      "体を支える力",
      "地球上で体重計の値が変わるのはどんなとき？"
    ],
    [
      "22",
      "重力と水滴",
      "宇宙船の中の微小重力では涙はどう動く？ 月面との違いも考えよう。"
    ]
  ],
  "03": [
    [
      "02",
      "重力とジャンプ",
      "重力の違いをジャンプの高さから比べよう。"
    ],
    [
      "13",
      "地球の内部と重力",
      "地球の中を通る仮想模型で重力と運動を考えよう。"
    ],
    [
      "14",
      "重力と時間",
      "強い重力の近くで時計を比べるとどうなる？"
    ]
  ],
  "04": [
    [
      "09",
      "光が届くまで",
      "太陽からの光が届くまでにはどれだけ時間がかかる？"
    ],
    [
      "12",
      "光と見るしくみ",
      "物を見るためには光がどこに届く必要がある？"
    ],
    [
      "24",
      "光の進み方",
      "光の通り道と虹の見える位置の関係を考えよう。"
    ]
  ],
  "05": [
    [
      "01",
      "大きさと体積",
      "小さくなる場合と大きくなる場合の模型を比べよう。"
    ],
    [
      "11",
      "相対的な強さ",
      "生き物の力を、その体の重さと比べてみよう。"
    ],
    [
      "07",
      "大きさと飛ぶ力",
      "人間が翼をもつ模型では体を支える力はどうなる？"
    ]
  ],
  "06": [
    [
      "08",
      "環境の変化",
      "生き物が暮らす地球の海や氷の変化を考えよう。"
    ],
    [
      "07",
      "体と運動",
      "翼や体の大きさと飛ぶことの関係を調べよう。"
    ],
    [
      "30",
      "生き物の反応",
      "植物は環境からの刺激にどう反応する？"
    ]
  ],
  "07": [
    [
      "25",
      "飛ぶための力",
      "飛行機の模型で上・下・前・後ろの力を比べよう。"
    ],
    [
      "05",
      "体の大きさ",
      "体の大きさが変わると重さや断面積はどう変わる？"
    ],
    [
      "11",
      "生き物の力",
      "体の重さに対してどれだけの力を出せるか考えよう。"
    ]
  ],
  "08": [
    [
      "06",
      "生き物と環境",
      "環境が変わった世界で生き物が暮らせる条件を考えよう。"
    ],
    [
      "19",
      "水に支えられる力",
      "水が物体を支える力に注目しよう。"
    ],
    [
      "10",
      "海の中の圧力",
      "海の深さを変えると水圧はどう変わる？"
    ]
  ],
  "09": [
    [
      "04",
      "光の速さ",
      "月までの距離を変えて光の伝わる時間を確かめよう。"
    ],
    [
      "20",
      "空の手がかり",
      "太陽や星は生き物の道案内にどう役立つ？"
    ],
    [
      "30",
      "植物と刺激",
      "光とは別の刺激である葉の振動への反応を調べよう。"
    ]
  ]
};
for(const rows of Object.values(graph)){for(const row of rows)Object.freeze(row);Object.freeze(rows);}
Object.freeze(graph);
const topicId=/^s55-[0-9]{2,}$/;
function recommendations(item,items){
 if(!item||!topicId.test(item.id)||!Array.isArray(items))return [];
 const catalog=new Map(items.filter(x=>x&&topicId.test(x.id)).map(x=>[x.id,x]));
 const seen=new Set([item.id]),out=[];
 for(const [short,concept,question] of graph[item.id.slice(4)]||[]){
   const id='s55-'+short,topic=catalog.get(id);
   if(!topic||seen.has(id))continue;
   seen.add(id);out.push({id,topic,concept,question});
 }
 return out;
}
function element(doc,tag,cls,value){
 const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;
}
function mount(root,item,items,{pictures={},progressMarkup,container,heading='つながる科学ラボ'}={}){
 if(!root||root.querySelector('#related-039'))return false;
 const reason=container||root.querySelector('.labflow-3'),related=recommendations(item,items);
 if(!reason||!related.length)return false;
 const doc=root.ownerDocument,section=element(doc,'section','related039');
 section.id='related-039';section.dataset.topic=item.id;section.setAttribute('aria-labelledby','related-039-title');
 const title=element(doc,'h3','',heading);title.id='related-039-title';
 const grid=element(doc,'div','related039-grid');grid.setAttribute('role','list');
 for(const entry of related){
   const tile=element(doc,'div','related039-tile');tile.setAttribute('role','listitem');
   const a=element(doc,'a','related039-card');a.href='#'+entry.id;a.dataset.topic=entry.id;
   const pic=pictures[entry.id];
   if(typeof pic==='string'&&/^data:image\/(?:webp|png|jpeg);base64,/.test(pic)){
     const img=element(doc,'img','related039-image');img.src=pic;img.alt='';img.width=1279;img.height=720;img.loading='lazy';img.decoding='async';a.append(img);
   }else{
     const label = container && item.kid ? (entry.topic.kid?.cardLabel || entry.topic.kid?.label) : null;
     const visual=element(doc,'div','related039-visual',label||entry.topic.visual||'科学実験');visual.setAttribute('aria-hidden','true');a.append(visual);
   }
   const body=element(doc,'div','related039-body');
   const question=container && ['s55-11','s55-27'].includes(item.id) && entry.id==='s55-01' ? entry.topic.kid.question : entry.question;
   body.append(element(doc,'span','related039-concept',entry.concept),element(doc,'strong','related039-name',entry.topic.title),element(doc,'p','related039-question',question));
   if(typeof progressMarkup==='function'){
     const mark=progressMarkup(entry.topic);
     if(typeof mark==='string'&&mark){const wrap=element(doc,'span','related039-progress');wrap.innerHTML=mark;body.append(wrap);}
   }
   body.append(element(doc,'span','related039-action','この実験へ →'));a.append(body);tile.append(a);grid.append(tile);
 }
 section.append(element(doc,'p','related039-eyebrow','NEXT DISCOVERY'),title,element(doc,'p','related039-intro','今日の発見から、次の「もしも？」へ。気になる疑問を選んで調べよう。'),grid,element(doc,'p','related039-note','順番は自由。発見済みの実験も何度でも試せます。'));
 const home=reason.querySelector('a[href="#home"]');if(home)home.before(section);else reason.append(section);
 return true;
}
g.S55_RELATED_039=Object.freeze({recommendations,mount,graph});
})(globalThis);
