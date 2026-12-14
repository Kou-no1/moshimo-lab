/* S55 v0.4.0 — the human scale experiment, with page-lifetime state only. */
(function (g) {
'use strict';

function read(item, index) {
  if (!Number.isInteger(index)) return null;
  const data = g.S55_MODEL_026.scaleData(item, item.values[index]);
  if (data?.kind !== 'human') return null;
  return {...data, load: data.massRatio / data.area};
}

// The ground is at y=286. One metre is 16 units on the fixed 480 × 320 stage.
function landscape() {
  return `<svg class="k40-land" viewBox="0 0 480 320" aria-hidden="true">
    <defs>
      <linearGradient id="k40-sky" x2="0" y2="1">
        <stop stop-color="#94dafa"/><stop offset=".82" stop-color="#ebfaf9"/>
      </linearGradient>
      <g id="k40-cloud" fill="#fff">
        <path d="M0 0q-4-14 13-14a19 19 0 0 1 37-4q16-6 19 8Q82-10 80 0Z"/>
      </g>
      <g id="k40-sprig" fill="none" stroke="#60b059" stroke-width="3" stroke-linecap="round">
        <path d="M0 0l-3-4m7 3 2-7m3 8 4-3"/>
      </g>
      <g id="k40-tree">
        <path fill="#148f74" d="M-12-24C-55-17-58-58-41-70c-6-22 7-39 19-42 12-31 53-23 55 8 21 10 19 34 12 40 17 31-16 51-39 40Z"/>
        <path fill="#4ab86c" d="M-41-69q-9-33 19-43c18-35 60-16 53 15 15 28-8 60-37 54-20 21-55 6-35-26Z"/>
        <path fill="#93d956" d="M-31-92q3-16 11-19c9-21 31-22 41-5-23-4-32 9-30 24-13-4-20 2-22 9Z"/>
        <path d="M-8 0q6-36 2-86h6Q0-23 7 0Z" fill="#85553d"/>
        <path d="M-4-50l-17-18m19 8 19-22" fill="none" stroke="#85553d" stroke-linecap="round" stroke-width="5"/>
      </g>
      <g id="k40-window">
        <rect x="-3" y="-3" width="34" height="36" rx="2" fill="#fff"/>
        <path fill="#4899b4" d="M0 0h28v30H0z"/>
        <path fill="#98d7e3" d="M0 3h23L0 24Zm28 8v19H8Z"/>
        <path stroke="#fff" stroke-width="3" d="M14 0v30M0 10h28"/>
        <path stroke="#ce9b65" stroke-width="3" stroke-linecap="round" d="M-4 33h36"/>
      </g>
      <g id="k40-flower" fill="#fff"><circle r="4"/><circle r="2" fill="#ffb733"/></g>
    </defs>
    <path fill="url(#k40-sky)" d="M0 0h480v320H0z"/>
    <circle cx="398" cy="62" r="39" fill="#fff7ae" opacity=".42"/>
    <circle cx="398" cy="62" r="30" fill="#ffdf68"/>
    <use href="#k40-cloud" transform="translate(69 77) scale(1.25)"/>
    <use href="#k40-cloud" transform="translate(377 91) scale(1.45)"/>
    <use href="#k40-cloud" transform="translate(290 135) scale(.67)"/>
    <use href="#k40-cloud" transform="translate(-36 153) scale(1.7)"/>
    <path d="M0 203Q71 130 145 186T312 188Q396 123 480 156V285H0Z" fill="#91d9ca"/>
    <path d="M0 227q81-51 160-8t180-2q87-49 140-43v110H0Z" fill="#65c4ae"/>
    <path d="M0 245q86-29 194 6t286-27v82H0Z" fill="#80ce77"/>
    <path d="M0 257q120 28 282 8t198 6v49H0" fill="#afe075"/>
    <path d="M0 289q78-9 161 1t319-6v36H0" fill="#c9e980"/>
    <g stroke="#28809a" opacity=".42" stroke-width="1.3" stroke-dasharray="5 6">
      <path d="M55 46h425M55 126h425M55 206h425"/>
    </g>
    <g fill="#165571" font-size="16" font-weight="800" text-anchor="end">
      <text x="43" y="51">15m</text><text x="43" y="131">10m</text><text x="43" y="211">5m</text>
    </g>
    <path d="M52 46V286M48 46h10M48 126h10M48 206h10M48 286h10" stroke="#206784" stroke-width="2" fill="none"/>
    <path d="M53 62v224" stroke="#206784" stroke-width="4" stroke-dasharray="2 14" fill="none"/>
    <ellipse cx="375" cy="285" rx="86" ry="6" fill="#8ec864"/>
    <use href="#k40-tree" transform="translate(463 279) scale(.72)"/>
    <path d="M324 198h123v88H324Z" fill="#efbb72"/>
    <path d="M324 198h74v88H324Z" fill="#ffe5a4"/>
    <path d="M327 206h120v7H327Z" fill="#c58559" opacity=".35"/>
    <path d="M413 171h16v31h-16Z" fill="#bb6541"/>
    <path d="M411 171h20" stroke="#874635" stroke-width="6"/>
    <path d="M315 202l46-48h51l45 48Z" fill="#e55743"/>
    <path d="M327 203l34-40 36 40Z" fill="#fff1c8"/>
    <path d="M316 203l45-48 46 48h49" fill="none" stroke="#a9493c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M314 199l47-48 47 48" fill="none" stroke="#ff7651" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="361" cy="187" r="9" fill="#45859c" stroke="white" stroke-width="4"/>
    <use href="#k40-window" transform="translate(347 212) scale(.78)"/>
    <use href="#k40-window" transform="translate(411 214) scale(.75)"/>
    <use href="#k40-window" transform="translate(411 251) scale(.75)"/>
    <path d="M347 286v-37h28v37" fill="#985733" stroke="#fff" stroke-width="4"/>
    <circle cx="368" cy="269" r="2.5" fill="#ffd259"/>
    <path d="M298 286q-7-16 9-17 8-23 24-6 14-1 9 23Z" fill="#48ad65"/>
    <ellipse cx="122" cy="286" rx="54" ry="5" fill="#8ac360"/>
    <use href="#k40-tree" transform="translate(124 286) scale(1.13)"/>
    <use href="#k40-sprig" x="97" y="304"/><use href="#k40-sprig" x="174" y="279"/>
    <use href="#k40-sprig" x="395" y="306"/><use href="#k40-sprig" x="20" y="279"/>
    <use href="#k40-flower" x="73" y="282"/><use href="#k40-flower" x="150" y="297"/>
    <use href="#k40-flower" x="310" y="302"/><use href="#k40-flower" x="456" y="287"/>
    <path stroke="#4493a3" stroke-width="2.5" stroke-linecap="round" fill="none" d="M297 64q7-1 10 6 3-7 10-6m-151 45q5 0 8 5 2-5 7-5"/>
  </svg>`;
}

function person() {
  return `<svg id="knob-040-human" viewBox="0 0 100 240" aria-hidden="true">
    <g stroke="#203752" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#ffce9f" d="M22 122h56l3 91H59l-9-60-9 60H19Z"/>
      <path fill="#fff" d="M20 190h23l-3 35H19Zm37 0h23l1 35H60Z"/>
      <path fill="#f45d4c" d="M19 215h22v23H3q-2-13 14-15Zm62 0H59v23h38q2-13-14-15Z"/>
      <path d="M5 233h34m22 0h34M17 224l4 3m62-3-4 3" stroke="white" fill="none"/>
      <path fill="#295582" d="M21 114h58l4 53H55l-5-21-5 21H17Z"/>
      <path fill="#ffcb98" d="M14 85l15 9-12 38Q4 144 2 128Zm72 0-15 9 12 38q13 12 15-4Z"/>
      <path fill="#ff6a45" d="M36 61Q15 63 8 95l15 6 1 16q24 4 52 0l1-16 15-6Q85 63 64 61Z"/>
      <path fill="#ffcb98" d="M40 51v12q9 15 20 0V51Z"/>
      <path fill="#ffce9f" d="M18 33q-9 1-4 11 2 4 8 3 10 18 28 16 18 2 28-16 11 1 10-10-2-6-7-4Q78 5 50 6T18 33Z"/>
      <path fill="#273351" d="M18 37Q9 14 28 10L26 3l14 2Q58-4 72 9q18 3 10 31l-6-4-4-14q-8 6-15 6l2-8q-11 8-23 9l3-8q-5 6-12 8l-2 9Z"/>
      <path fill="none" d="M35 37v4m30-4v4M44 49q6 6 12 0" stroke-width="4"/>
    </g>
    <path fill="#ffbd40" d="M50 77l5 9 11 2-8 8 2 11-10-6-10 6 2-11-8-8 11-2Z"/>
    <path d="M26 45h6m36 0h6" stroke="#fa8d73" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

function icon(shape) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
}

const meters = [
  ['mass', '質量', 'massRatio', '<circle cx="12" cy="5.5" r="3"/><path d="M7 9h10l4 12H3Z"/>'],
  ['area', '骨の断面', 'area', '<path d="M15 4a3 3 0 0 1 5.7 1.3 3 3 0 0 1-3.7 4.5L10 17a3 3 0 0 1-4.5 3.7A3 3 0 1 1 7 15l7.2-7.2A3 3 0 0 1 15 4Z"/>'],
  ['load', '骨の負担', 'load', '<path d="M13 2 4 14h7l-1 8 10-13h-8Z"/>']
];

function cubes() {
  return `<svg viewBox="0 0 156 80" role="img" aria-label="小さな立方体が、たて・横・高さに2つずつ、全部で8個。">
    <g stroke="#146c72" stroke-width="1.6" stroke-linejoin="round">
      <defs><g id="k40-cube">
        <path fill="#86e7c9" d="M0 8 15 0l15 8-15 8Z"/>
        <path fill="#45c1b0" d="M0 8l15 8v18L0 26Z"/>
        <path fill="#1d938f" d="M30 8l-15 8v18l15-8Z"/>
      </g></defs>
      <use href="#k40-cube" x="2" y="22"/>
      <path d="M47 39h20l-8-7m8 7-8 7" stroke-width="4" fill="none"/>
      ${[1,0].map(z=>[[0,0],[-15,8],[15,8],[0,16]].map(([x,y])=>
        '<use href="#k40-cube" x="'+(100+x)+'" y="'+(5+y+z*18)+'"/>').join('')).join('')}
    </g>
  </svg>`;
}

const ruler = icon('<path d="m3 16 13-13 5 5L8 21ZM8 11l3 3m0-6 2 2m1-5 3 3"/>');
const bulb = icon('<path d="M9 17h6c0-4 4-4 4-9a7 7 0 1 0-14 0c0 5 4 5 4 9ZM10 21h4"/>');
const book = icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3v18m4-13h3m-3 4h3"/>');
const session = {index: 0, skipped: false};

function mount({root, item, items, pictures, notebookSnapshot}) {
  const progress = g.S55_PROGRESS_038;
  const find = selector => root.querySelector(selector);
  const state = () => progress.get(item.id);
  const result = read(item, item.values.indexOf(2));
  const max = read(item, item.values.length - 1);
  // Mass and bone area share a linear scale. Load has its own full scale.
  const limits = {mass: max.massRatio, area: max.massRatio, load: max.load};
  root.innerHTML = `
    <section id="knob-stage-040" aria-labelledby="knob-040-title">
      <div class="k40-heading">
        <p>空想を、科学で解き明かせ。</p>
        <h1 id="knob-040-title">人間が身長<em>${max.height}m</em>になったら？</h1>
      </div>
      <div class="k40-lab">
        <div class="k40-display">
          <div class="k40-scene" role="img">
            ${landscape()}
            <div class="scale026-object human k40-target"></div>
            <div class="k40-shadow"></div>
            ${person()}
            <strong class="k40-height"></strong>
          </div>
          <div class="k40-meters" aria-live="polite" aria-atomic="true">
            ${meters.map(([key,label,,picture])=>`
              <div class="k40-meter k40-${key}">
                <span>${icon(picture)}${label}</span><strong id="knob-040-${key}"></strong>
                <div class="k40-track" aria-hidden="true"><div></div></div>
                <small>最大${limits[key]}倍</small>
              </div>`).join('')}
          </div>
          <strong class="k40-alert" role="status" hidden>ささえきれない！</strong>
        </div>
        <div class="k40-controls">
          <div class="k40-predict">
            <div class="k40-prompt">
              <div class="k40-prompt-line"><b>${bulb}予想しよう</b>
                <button id="knob-040-skip" type="button">とばす <span aria-hidden="true">›</span></button>
              </div>
              <p id="knob-040-question"></p>
              <div role="group" id="knob-040-choices" aria-labelledby="knob-040-question"></div>
            </div>
            <div class="k40-compare" hidden>
              <strong>身長が2倍のときの質量</strong>
              <div class="k40-pair">
                <button type="button" id="knob-040-retry">予想する</button>
                <span class="k40-guess">予想 <b></b></span>
                <span aria-hidden="true">→</span>
                <span class="k40-outcome">結果 <b></b></span>
              </div>
              <p role="status"></p>
              <button type="button" class="k40-learn" aria-controls="knob-040-reason">理由を知る ↓</button>
            </div>
          </div>
          <div class="k40-knob">
            <div class="k40-setting">
              <label for="knob-040-slider">${ruler}身長の倍率</label>
              <output for="knob-040-slider"></output>
            </div>
            <div class="k40-rail">
              <div class="k40-line" aria-hidden="true">${item.values.map(()=>'<i></i>').join('')}</div>
              <input type="range" id="knob-040-slider" min="0" max="${item.values.length-1}" step="1" value="0">
              <div class="k40-ticks">${item.values.map(r=>`<button type="button" aria-label="身長${r}倍">${r}倍</button>`).join('')}</div>
            </div>
          </div>
          <div class="k40-foot"><span>単純なモデル</span><span class="k40-kg"></span></div>
        </div>
      </div>
    </section>
    <div class="k40-more" hidden>
      <section class="k40-found" hidden>${cubes()}<div><h2>わかった！</h2><p>長さが2倍なら、重さは8倍。</p></div></section>
      <details id="knob-040-reason">
        <summary>${bulb}理由を知る</summary>
        <div class="k40-explain">
          <p class="k40-why"></p><p class="k40-formula"></p>
          <p>骨の断面積の倍率 ＝ 身長の倍率²<br>骨の負担の倍率 ＝ 質量の倍率 ÷ 骨の断面積の倍率</p>
          <p class="k40-limit"></p>
          <h3>参考資料</h3><div class="k40-sources"></div>
        </div>
      </details>
      <details id="knob-040-notebook"><summary>${book}くらべるノート</summary></details>
      <p class="k40-clay">粘土で小さい球と、直径2倍の球を作って、重さをくらべよう</p>
    </div>`;

  const stage = find('#knob-stage-040');
  const slider = find('#knob-040-slider');
  const prompt = find('.k40-prompt');
  const compare = find('.k40-compare');
  const ticks = [...root.querySelectorAll('.k40-ticks button')];
  const more = find('.k40-more');
  const reason = find('#knob-040-reason');
  const learn = find('.k40-learn');
  const retry = find('#knob-040-retry');
  const choices = find('#knob-040-choices');
  const scene = find('.k40-scene');
  find('#knob-040-question').textContent = item.question.replace('何倍？', '？');
  find('.k40-why').textContent = item.why;
  find('.k40-formula').textContent = item.formula;
  find('.k40-limit').textContent = item.limit;
  for (const [name,url] of item.sources) {
    const link = document.createElement('a');
    link.textContent = name;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    find('.k40-sources').append(link);
  }
  progress.mountTopic(root,item,{flow:find('.k40-explain'),reason});
  g.S55_NOTEBOOK_034?.mount({root,item,panel:find('#knob-040-notebook'),
    getSnapshot:()=>notebookSnapshot(item,item.values[session.index])});
  g.S55_RELATED_039?.mount(root,item,items,{pictures,container:more,heading:'ほかのもしも',progressMarkup:progress.cardMarkup});

  function updateSteps() {
    const {prediction,predicted,count,conditions} = state();
    const answered = predicted || session.skipped;
    prompt.hidden = answered;
    compare.hidden = !answered;
    retry.hidden = predicted;
    find('.k40-guess').hidden = !predicted;
    find('.k40-guess b').textContent = item.choices[prediction] || '';
    const discovered = conditions.includes(String(result.r)) || count >= 2;
    find('.k40-outcome b').textContent = discovered ? result.massRatio+'倍' : '？';
    find('.k40-compare p').textContent = !count ? 'つまみを動かそう' :
      !discovered ? '2倍でも試そう' : count < 2 ? 'ほかの倍率も試そう' : '';
    learn.hidden = count < 2;
    more.hidden = !count;
    find('.k40-found').hidden = count < 2;
    stage.classList.toggle('k40-waiting', !count);
  }

  function draw(index) {
    const d = read(item,index);
    slider.value = index;
    slider.setAttribute('aria-valuetext', d.r+'倍、身長'+d.height+'メートル');
    scene.setAttribute('aria-label', '木と家の間に立つ人の身長は'+d.height+'メートル。');
    scene.style.setProperty('--size', (75*d.height/max.height)+'%');
    find('.k40-height').textContent = d.height+' m';
    find('.k40-kg').textContent = '質量 '+d.mass.toLocaleString('ja-JP')+' kg';
    find('.k40-setting output').textContent = d.r+'倍';
    stage.style.setProperty('--position', (100*index/(item.values.length-1))+'%');
    ticks.forEach((button,i)=>button.setAttribute('aria-pressed', String(index===i)));
    for (const [key,,field] of meters) {
      find('#knob-040-'+key).textContent = d[field]+'倍';
      find('.k40-'+key+' .k40-track div').style.width = 100*d[field]/limits[key]+'%';
    }
    stage.classList.toggle('k40-max', d.r===max.r);
    find('.k40-alert').hidden = d.r!==max.r;
  }

  function commit(index) {
    session.index = index;
    session.skipped = true;
    progress.observe(item.id, String(item.values[index]));
    updateSteps();
  }

  // Preview every movement. Only a committed value counts as a condition.
  slider.addEventListener('input',()=>draw(slider.valueAsNumber));
  slider.addEventListener('change',()=>commit(slider.valueAsNumber));
  ticks.forEach((button,i)=>button.addEventListener('click',()=>{draw(i);commit(i)}));

  item.choices.forEach((label,i)=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click',()=>{
      progress.predict(item.id,i);
      updateSteps();
      slider.focus({preventScroll:true});
    });
    choices.append(button);
  });
  find('#knob-040-skip').addEventListener('click',()=>{
    session.skipped = true;
    updateSteps();
    slider.focus({preventScroll:true});
  });
  retry.addEventListener('click',()=>{
    session.skipped = false;
    updateSteps();
    choices.firstElementChild.focus({preventScroll:true});
  });
  learn.addEventListener('click',()=>{
    reason.open = true;
    reason.querySelector('summary').focus({preventScroll:true});
    more.scrollIntoView({block:'start'});
  });
  draw(session.index);
  updateSteps();
}

g.S55_KNOB_STAGE_040 = Object.freeze({read,mount});
})(globalThis);
