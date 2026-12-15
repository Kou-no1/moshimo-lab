/* S55 v0.5.0 — shared numeric stage. Only explicit changes count. */
(function (g) {
'use strict';

function icon(shape) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
}

const ruler = icon('<path d="m3 16 13-13 5 5L8 21ZM8 11l3 3m0-6 2 2m1-5 3 3"/>');
const bulb = icon('<path d="M9 17h6c0-4 4-4 4-9a7 7 0 1 0-14 0c0 5 4 5 4 9ZM10 21h4"/>');
const book = icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3v18m4-13h3m-3 4h3"/>');
const sessions = new Map();

function read(item, index) {
  if (!item.kid || !Number.isInteger(index) || index < 0 || index >= item.values.length) return null;
  return item.kid.read(index);
}

function mount({root, item, items, pictures, notebookSnapshot, drawScene}) {
  const {kid} = item;
  if (!sessions.has(item.id)) sessions.set(item.id, {index: kid.initial, skipped: false});
  const session = sessions.get(item.id);
  const progress = g.S55_PROGRESS_038;
  const find = selector => root.querySelector(selector);
  const state = () => progress.get(item.id);
  root.innerHTML = `
    <section id="knob-stage-040" data-topic="${item.id}" class="${kid.scene ? '' : 'k41-stage'}" aria-labelledby="knob-040-title">
      <div class="k40-heading">
        ${kid.catchphrase ? '<p>'+kid.catchphrase+'</p>' : ''}
        <h1 id="knob-040-title">${kid.title || item.title}</h1>
      </div>
      <div class="k40-lab">
        <div class="k40-display">
          <div class="k40-scene${kid.scene ? '' : ' k41-scene'}" role="img">${kid.scene || ''}</div>
          <div class="k40-meters" style="--meters:${kid.meters.length}" aria-live="polite" aria-atomic="true">
            ${kid.meters.map(({key,label,picture},i)=>`
              <div class="k40-meter k40-${key || i}" role="group" aria-label="${label}">
                <span>${picture ? icon(picture) : ''}${label}</span><strong id="knob-040-${key || i}"></strong>
                <div class="k40-track" aria-hidden="true"><div></div></div>
              </div>`).join('')}
          </div>
          <strong class="k40-alert" role="status" hidden></strong>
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
              <strong>${kid.comparison || kid.question}</strong>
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
              <label for="knob-040-slider">${ruler}${kid.label}</label>
              <output for="knob-040-slider"></output>
            </div>
            <div class="k40-rail">
              <div class="k40-line" aria-hidden="true">${item.values.map(()=>'<i></i>').join('')}</div>
              <input type="range" id="knob-040-slider" min="0" max="${item.values.length-1}" step="1" value="0">
              <div class="k40-ticks">${kid.ticks.map(t=>`<button type="button" aria-label="${kid.label}${t}${kid.unit || ''}">${t}</button>`).join('')}</div>
            </div>
          </div>
          <div class="k40-foot"><span>かんたんな計算</span>${kid.safety ? '<strong class="k41-safety">'+kid.safety+'</strong>' : '<span class="k40-kg"></span>'}</div>
        </div>
      </div>
    </section>
    <div class="k40-more" hidden>
      <section class="k40-found" hidden>${kid.figure || ''}<div><h2>わかった！</h2><p>${kid.found}</p></div></section>
      <details id="knob-040-reason">
        <summary>${bulb}理由を知る</summary>
        <div class="k40-explain">
          ${kid.reasons.map(text=>`<p>${text}</p>`).join('')}
        </div>
      </details>
      <details id="knob-040-notebook"><summary>${book}くらべるノート</summary></details>
      <p class="k40-clay">${kid.real}</p>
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
  const bars = root.querySelectorAll('.k40-meter');
  find('#knob-040-question').textContent = kid.question;
  progress.mountTopic(root,item,{flow:find('.k40-explain'),reason});
  g.S55_NOTEBOOK_034?.mount({root,item,panel:find('#knob-040-notebook'),
    getSnapshot:()=>notebookSnapshot(item,item.values[session.index]),
    displayRecord: kid.scene ? undefined : entry => {
      const reading = read(item, item.values.indexOf(Number(entry.key)));
      return {conditions: [[kid.label, reading.tick]], rows: reading.meters.map(m => [m.label, m.text])};
    }});
  g.S55_RELATED_039?.mount(root,item,items,{pictures,container:more,heading:'ほかのもしも',progressMarkup:progress.cardMarkup});

  function updateSteps() {
    const {prediction,predicted,count,conditions} = state();
    const answered = predicted || session.skipped;
    prompt.hidden = answered;
    compare.hidden = !answered;
    retry.hidden = predicted;
    find('.k40-guess').hidden = !predicted;
    find('.k40-guess b').textContent = kid.choices[prediction] || '';
    const {answer, hint} = kid.compare ? kid.compare({count,conditions}) : {
      answer: count >= 2 ? kid.choices[kid.correct] : '？',
      hint: count < 2 ? 'ためす' : ''
    };
    find('.k40-outcome b').textContent = answer;
    const status = find('.k40-compare p');
    status.textContent = hint;
    if (!kid.compare && count < 2) {
      const steps = document.createElement('progress');
      steps.max = 2;
      steps.value = count;
      steps.setAttribute('aria-label',hint);
      status.append(steps);
    }
    learn.hidden = count < 2;
    more.hidden = !count;
    find('.k40-found').hidden = count < 2;
    stage.classList.toggle('k40-waiting', !count);
  }

  function draw(index) {
    const reading = read(item, index);
    slider.value = index;
    slider.setAttribute('aria-valuetext', reading.aria || reading.tick);
    scene.setAttribute('aria-label', [kid.label+reading.tick, ...reading.meters.map(m=>m.label+m.text)].join('、'));
    drawScene(scene, item, index, reading, pictures);
    if (reading.foot) find('.k40-kg').textContent = reading.foot;
    find('.k40-setting output').textContent = reading.tick;
    stage.style.setProperty('--position', (100*index/(item.values.length-1))+'%');
    ticks.forEach((button,i)=>button.setAttribute('aria-pressed', String(index===i)));
    reading.meters.forEach(({text,value,max}, i)=>{
      const meter = bars[i];
      meter.querySelector('strong').textContent = text;
      meter.querySelector('.k40-track div').style.width = (100 * value / max)+'%';
    });
    stage.classList.toggle('k40-max', !!reading.alert);
    const alert = find('.k40-alert');
    alert.textContent = reading.alert;
    alert.hidden = !reading.alert;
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

  kid.choices.forEach((label,i)=>{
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

g.S55_KNOB_ENGINE_041 = Object.freeze({read, mount});
})(globalThis);
