/* S55 v0.5.0 — shared numeric and comparison stage. Only explicit changes count. */
(function (g) {
'use strict';

function icon(shape) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
}

const ruler = icon('<path d="m3 16 13-13 5 5L8 21ZM8 11l3 3m0-6 2 2m1-5 3 3"/>');
const bulb = icon('<path d="M9 17h6c0-4 4-4 4-9a7 7 0 1 0-14 0c0 5 4 5 4 9ZM10 21h4"/>');
const book = icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3v18m4-13h3m-3 4h3"/>');
const sessions = new Map();

function read(item, index, option = 0, previous, third = 0) {
  const {kid} = item;
  if (!kid || !Number.isInteger(index) || index < 0 || index >= kid.ticks.length) return null;
  if (!Number.isInteger(option) || option < 0 || option >= (kid.secondary?.options.length || 1)) return null;
  if (!Number.isInteger(third) || third < 0 || third >= (kid.tertiary?.options.length || 1)) return null;
  return kid.read(index, option, previous, third);
}

function switches(secondary, className = 'k42-switch') {
  if (!secondary) return '';
  return `<div class="${className}" role="group" aria-label="${secondary.label}">
    <span>${secondary.label}</span>
    ${secondary.options.map(text=>`<button type="button">${text}</button>`).join('')}
  </div>`;
}

// Keep the diagram live under the optional view. Only the knob can record a trial.
function spatial(stage, scene, item) {
  const heightView = item.id === 's55-01';
  if (!heightView && !['s55-03','s55-13','s55-19','s55-24','s55-28'].includes(item.id)) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 's55-view-switch';
  toggle.textContent = '3D';
  toggle.setAttribute('aria-label', '3Dで見る');
  const panel = document.createElement('div');
  panel.hidden = true;
  scene.after(toggle, panel);
  let view, current;
  function close() {
    view?.dispose();
    view = null;
    panel.replaceChildren();
    panel.hidden = true;
    scene.hidden = false;
    toggle.textContent = '3D';
    toggle.setAttribute('aria-label','3Dで見る');
  }
  function fallback() {
    close();
    toggle.hidden = true;
    if (heightView) return;
    panel.hidden = false;
    panel.setAttribute('role','status');
    panel.textContent = '3Dが使えないので、図でためそう。';
  }
  toggle.onclick = async () => {
    if (view) return close();
    toggle.disabled = true;
    if (!heightView) toggle.textContent = '…';
    try {
      const module = heightView ? await import('./spatial/height.js') : await import('./spatial/view.js');
      const art = heightView ? await module.loadArt(scene) : null;
      if (!stage.isConnected) return;
      scene.hidden = true;
      panel.hidden = false;
      view = module.createView(panel, item, fallback, art);
      view.update(current);
      toggle.textContent = '図へ';
      toggle.setAttribute('aria-label','図へもどる');
    } catch {
      fallback();
    } finally {
      toggle.disabled = false;
    }
  };
  // Routes also replace the stage without changing the hash (home).
  const observer = new MutationObserver(() => {
    if (!stage.isConnected) {
      observer.disconnect();
      close();
    }
  });
  observer.observe(stage.parentElement, {childList:true});
  return reading => {
    current = reading;
    try { view?.update(reading); } catch { fallback(); }
  };
}

function mount({root, item, items, pictures, thumb, notebookSnapshot, drawScene}) {
  const {kid} = item;
  const comparison = item.kind === 'visual';
  const length = kid.ticks.length;
  if (!sessions.has(item.id)) sessions.set(item.id, {index: kid.initial, option: 0, third: 0, skipped: false});
  const session = sessions.get(item.id);
  const progress = g.S55_PROGRESS_038;
  const find = selector => root.querySelector(selector);
  const state = () => progress.get(item.id);
  root.innerHTML = `
    <section id="knob-stage-040" data-topic="${item.id}" class="${kid.scene ? '' : comparison ? 'k41-stage k42-stage' : 'k41-stage'}" aria-labelledby="knob-040-title">
      <div class="k40-heading">
        ${kid.catchphrase ? '<p>'+kid.catchphrase+'</p>' : ''}
        <h1 id="knob-040-title">${kid.title || item.title}</h1>
      </div>
      <div class="k40-lab">
        <div class="k40-display">
          <div class="k40-scene${kid.scene ? '' : comparison ? ' k41-scene k42-scene' : ' k41-scene'}" role="img">${kid.scene || ''}</div>
          <div class="k40-meters" ${kid.meters.length ? '' : 'hidden'} style="--meters:${kid.meters.length}" aria-live="polite" aria-atomic="true">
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
              <label ${kid.toggle ? '' : 'for="knob-040-slider"'}>${ruler}${kid.label}</label>
              <output ${kid.toggle ? 'hidden' : 'for="knob-040-slider"'}></output>
            </div>
            <div class="k40-rail${kid.toggle ? ' k42-toggle' : ''}" style="--count:${length}">
              ${kid.toggle ? '' : `
              <div class="k40-line" aria-hidden="true">${kid.ticks.map(()=>'<i></i>').join('')}</div>
              <input type="range" id="knob-040-slider" min="0" max="${length-1}" step="1" value="0">`}
              <div class="k40-ticks" role="group" aria-label="${kid.label}">${kid.ticks.map((t,i)=>`<button type="button" aria-label="${kid.label}${t}${kid.unit || ''}${kid.steps?.[i] || ''}">${t}</button>`).join('')}</div>
            </div>
          </div>
          ${switches(kid.secondary)}
          ${switches(kid.tertiary, 'k43-third')}
          <div class="k40-foot"><span>${kid.caption || 'かんたんな計算'}</span>${kid.safety ? '<strong class="k41-safety">'+kid.safety+'</strong>' : '<span class="k40-kg"></span>'}</div>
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

  const realImage = thumb?.(item, 'real-image');
  if (realImage) {
    const row = document.createElement('div');
    row.className = 'lab-real';
    const text = find('.k40-clay');
    text.before(row);
    row.append(text);
    row.insertAdjacentHTML('beforeend', realImage);
  }
  const stage = find('#knob-stage-040');
  if (kid.stageClass) stage.classList.add(kid.stageClass);
  const slider = find('#knob-040-slider');
  const prompt = find('.k40-prompt');
  const compare = find('.k40-compare');
  const ticks = [...root.querySelectorAll('.k40-ticks button')];
  const options = [...root.querySelectorAll('.k42-switch button')];
  const thirdOptions = [...root.querySelectorAll('.k43-third button')];
  const control = slider || ticks[0];
  const more = find('.k40-more');
  const reason = find('#knob-040-reason');
  const learn = find('.k40-learn');
  const retry = find('#knob-040-retry');
  const choices = find('#knob-040-choices');
  const scene = find('.k40-scene');
  const updateSpatial = spatial(stage, scene, item);
  const bars = root.querySelectorAll('.k40-meter');
  find('#knob-040-question').textContent = kid.question;
  progress.mountTopic(root,item,{flow:find('.k40-explain'),reason});
  // The diagram renderer sets --photo only when the current view uses an illustration.
  function renderScene(target, index, reading) {
    drawScene(target, item, index, reading, pictures);
    if (!target.style.getPropertyValue('--photo')) return;
    const credit = document.createElement('span');
    credit.className = 'k41-credit';
    credit.textContent = 'AI生成イメージ';
    target.append(credit);
    target.setAttribute('aria-label', target.getAttribute('aria-label')+'、'+credit.textContent);
  }

  function displayRecord(entry) {
    const state = entry.key.split(':').map(Number);
    const index = comparison ? state[kid.axis] : item.values.indexOf(state[0]);
    const reading = read(item, index, comparison ? state[1-kid.axis] : 0, undefined, state[2]);
    const conditions = reading.conditions || [[kid.label, reading.tick]];
    const rows = reading.meters.map(m => [m.label, m.text]);
    if (rows.length) return {conditions, rows};
    // Some experiments express their results using diagrams alone.
    const diagram = document.createElement('div');
    diagram.className = 'k40-scene k41-scene k42-scene k42-record';
    diagram.setAttribute('role','img');
    diagram.setAttribute('aria-label',conditions.map(pair=>pair.join(' ')).join('、'));
    renderScene(diagram, index, reading);
    return {conditions, diagram};
  }

  g.S55_NOTEBOOK_034?.mount({
    root, item, panel:find('#knob-040-notebook'),
    getSnapshot:()=>notebookSnapshot(item, comparison ?
      read(item,session.index,session.option,undefined,session.third).state : item.values[session.index]),
    displayRecord: kid.scene ? undefined : displayRecord
  });
  g.S55_RELATED_039?.mount(root,item,items,{thumb,container:more,heading:'ほかのもしも',progressMarkup:progress.cardMarkup});
  const listLink = document.querySelector('.lab-links a[href="#home"]')?.cloneNode(true);
  if (listLink) {
    listLink.classList.add('k40-list-link');
    more.append(listLink);
  }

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
      hint: count === 1 ? 'もう1つ ためそう' : count < 2 ? 'ためす' : ''
    };
    find('.k40-outcome b').textContent = answer;
    const status = find('.k40-compare p');
    status.textContent = hint;
    if (!kid.compare && count < 2) {
      const steps = document.createElement('progress');
      steps.max = 2;
      steps.value = count;
      steps.setAttribute('aria-label',status.textContent);
      status.append(steps);
    }
    learn.hidden = count < 2;
    more.hidden = !count;
    find('.k40-found').hidden = count < 2;
    stage.classList.toggle('k40-waiting', !count);
  }

  function draw(index, option = session.option, third = session.third, previous) {
    const reading = read(item, index, option, previous, third);
    if (slider) {
      slider.value = index;
      slider.setAttribute('aria-valuetext', reading.aria || reading.tick);
    }
    const names = (reading.conditions || [[kid.label, reading.tick]]).map(pair=>pair.join(' '));
    scene.setAttribute('aria-label', [...names, ...reading.meters.map(m=>m.label+m.text)].join('、'));
    renderScene(scene, index, reading);
    updateSpatial?.(reading);
    if (reading.foot) find('.k40-kg').textContent = reading.foot;
    find('.k40-setting output').textContent = reading.tick;
    stage.style.setProperty('--position', (100*index/(length-1))+'%');
    ticks.forEach((button,i)=>button.setAttribute('aria-pressed', String(index===i)));
    options.forEach((button,i)=>button.setAttribute('aria-pressed',String(option===i)));
    thirdOptions.forEach((button,i)=>button.setAttribute('aria-pressed',String(third===i)));
    reading.meters.forEach(({label,text,value,max}, i)=>{
      const meter = bars[i];
      meter.querySelector('strong').textContent = text;
      if (comparison) {
        meter.setAttribute('aria-label',label);
        meter.querySelector('span').textContent = label;
      }
      const track = meter.querySelector('.k40-track');
      track.hidden = !max;
      if (max) track.firstElementChild.style.width = (100 * value / max)+'%';
    });
    stage.classList.toggle('k40-max', !!reading.alert);
    const alert = find('.k40-alert');
    alert.textContent = reading.alert;
    alert.hidden = !reading.alert;
    return reading;
  }

  function previousSelection() {
    return [session.index, session.option, session.third];
  }

  function commit(index, option = session.option, third = session.third) {
    const reading = draw(index, option, third, previousSelection());
    session.index = index;
    session.option = option;
    session.third = third;
    session.skipped = true;
    const key = comparison ? reading.state.join(':') : String(item.values[index]);
    progress.observe(item.id, key);
    updateSteps();
  }

  // Only explicit changes count. Keep the other axis fixed during a drag.
  slider?.addEventListener('input',()=>draw(slider.valueAsNumber,session.option,session.third,previousSelection()));
  slider?.addEventListener('change',()=>commit(slider.valueAsNumber));
  ticks.forEach((button,i)=>button.addEventListener('click',()=>commit(i)));
  options.forEach((button,i)=>button.addEventListener('click',()=>commit(session.index,i)));
  thirdOptions.forEach((button,i)=>button.addEventListener('click',()=>commit(session.index,session.option,i)));

  kid.choices.forEach((label,i)=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click',()=>{
      progress.predict(item.id,i);
      updateSteps();
      control.focus({preventScroll:true});
    });
    choices.append(button);
  });
  find('#knob-040-skip').addEventListener('click',()=>{
    session.skipped = true;
    updateSteps();
    control.focus({preventScroll:true});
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
