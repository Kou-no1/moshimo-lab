/* Wave C: compact views of the qualitative models. The shared stage adds
   the image credit whenever a scene sets --photo. */
(function (g) {
'use strict';

function habitat({conditions, state}) {
  return `<div class="k43-checks">${conditions.map(([label], i) =>
    `<span data-on="${state[i] === 0}">${label}<b>${state[i] === 0 ? '○' : '×'}</b></span>`
  ).join('')}</div>`;
}

function vision({model, state}) {
  const {signal, sharp} = model.measures;
  return `<div class="k43-light" data-lit="${state[0] === 0}"></div>
    <div class="k43-focus" data-signal="${signal}" data-sharp="${sharp}">${signal ? '' : '×'}</div>`;
}

function classify({model, conditions}) {
  // Reuse the card the model drew, not a second classification rule.
  const template = document.createElement('template');
  template.innerHTML = model.diagram;
  const card = template.content.querySelector('.brain-model > .ai-card .ai-shape');
  const [input, rule] = conditions;
  const shape = model.measures.guess === '三角形' ? 'triangle' : 'square';
  return `<div class="k43-pair">
    <div class="ai-card">${card.outerHTML}<b>${input[1]}</b></div>
    <strong>${rule[1]}<span>→</span></strong>
    <div class="ai-card"><span class="ai-shape ${shape}"></span><b>AIの答え</b></div>
  </div>`;
}

function blood(kid, index) {
  // A heart for each of the paired gill pumps and one for the body.
  return `<div class="k43-flow">${kid.steps.map((label, n) =>
    `<span class="flow-node${n === index ? ' active' : ''}">${n === 1 ? '♥♥ ' : n === 3 ? '♥ ' : ''}${label}</span>`
  ).join('')}</div>`;
}

function navigation(scene, {model}) {
  const {sun, stars, land, day, clear} = model.measures;
  const labels = ['太陽', '星', '地形', '地球の磁石'];
  const on = [sun, stars, land, true];
  const available = labels.filter((_, i) => on[i]);
  scene.setAttribute('aria-label', scene.getAttribute('aria-label') + '、使える手がかり ' + available.join('・'));
  return `<div class="nav-model${day ? '' : ' night'}">
    <div class="nav-symbol">${clear ? day ? '☀' : '✦' : '☁'}</div>
    <div class="nav-ground${land ? '' : ' sea'}"></div>
    <b>使える手がかり</b>
    <div class="k43-cues">${labels.map((label,i) =>
      `<span data-on="${on[i]}"><strong>${on[i] ? '○' : '×'}</strong>${label}</span>`
    ).join('')}</div>
  </div>`;
}

function muscle({state, conditions, meters}) {
  const [balance] = state;
  const period = conditions[1][1];
  // The arm is a fixed reference. Only the comparison sign represents the balance.
  return `<div class="k43-period">${period}</div>
    <svg class="k43-arm" viewBox="0 0 152 120" aria-hidden="true"
         fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#d3f6ff" stroke-width="3.2">
        <path fill="#234d69" d="M145 53 Q130 42 115 53 C99 37 71 41 54 73
          Q54 51 44 36 L49 27 L61 29 Q68 29 70 21 L67 13
          Q65 8 58 8 L40 6 Q35 6 32 11 L21 30 Q18 34 22 40
          C14 54 5 79 7 96 Q8 111 23 112 L75 109
          Q103 110 124 100 Q136 102 145 96"/>
        <path d="M22 40 Q32 35 44 36 M49 27 L42 25 Q37 23 41 19
          L50 16 L61 20 M54 73 L50 86 M115 53 Q107 58 104 66"/>
      </g>
      <g stroke="#ffbd99" stroke-width="2.2">
        <path fill="#b45245" d="M48 87 Q58 80 65 68 C79 46 98 47 114 58
          Q106 59 97 72 C86 87 71 88 48 87Z"/>
        <path d="M57 84 C76 75 75 51 106 57 M63 84 C87 77 83 60 107 58"/>
      </g>
    </svg>
    <div class="muscle032-pair">
      <div class="muscle032-card">作る</div><b>${['＞','＝','＜'][balance]}</b>
      <div class="muscle032-card">こわす</div>
    </div>
    <div class="k43-trend">${period} <strong>${meters[0].text}</strong></div>`;
}

function plant({model, conditions}) {
  const template = document.createElement('template');
  template.innerHTML = model.diagram;
  const icons = template.content.querySelectorAll('.plant037-icon');
  return `<div class="k43-pair" data-primed="${model.measures.primed}">
    <div class="plant037-card">${icons[0].outerHTML}<b>${conditions[0][1]}</b></div>
    <strong>その後<span>→</span></strong>
    <div class="plant037-card">${icons[1].outerHTML}<b>${conditions[1][1]}</b></div>
  </div>`;
}

function draw(scene, item, index, reading, pictures) {
  if (!scene.dataset.diagram) {
    scene.classList.add('k43-scene');
    scene.dataset.diagram = item.id;
    if (['s55-06','s55-12','s55-16','s55-17','s55-18'].includes(item.id) && pictures?.[item.id]) {
      scene.style.setProperty('--photo', 'url("' + new URL(pictures[item.id], document.baseURI).href + '")');
    }
  }
  switch (item.id) {
    case 's55-06': scene.innerHTML = habitat(reading); break;
    case 's55-12': scene.innerHTML = vision(reading); break;
    case 's55-15': scene.innerHTML = classify(reading); break;
    case 's55-16':
      scene.innerHTML = `<b class="k43-caption"><span class="dream-icon">☁</span>${reading.tick}</b>`;
      break;
    case 's55-17':
      scene.innerHTML = `<b class="k43-caption">${reading.tick}</b>`;
      break;
    case 's55-18': scene.innerHTML = blood(item.kid, index); break;
    case 's55-20': scene.innerHTML = navigation(scene, reading); break;
    case 's55-27': scene.innerHTML = muscle(reading); break;
    case 's55-30': scene.innerHTML = plant(reading); break;
  }
}

g.S55_COMPARE_SCENES_043 = Object.freeze({draw});
})(globalThis);
