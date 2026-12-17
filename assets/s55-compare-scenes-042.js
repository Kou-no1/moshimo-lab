/* B: present the existing qualitative models without the teacher captions. */
(function (g) {
'use strict';

// Keep the original SVG geometry and the model's eye / water-drop states.
// Build offscreen so technical labels never enter the accessible child view.
function diagram({model}) {
  const template = document.createElement('template');
  template.innerHTML = model.diagram;
  const view = template.content.firstElementChild;
  view.removeAttribute('aria-label');
  view.removeAttribute('role');
  view.querySelector('.modeltag')?.remove();
  const surface = view.querySelector('.surface-model');
  if (surface) surface.textContent = '';
  return view;
}

function people(item, reading) {
  // Compare adjacent tick marks on one scale. A fixed 1.5m reference would
  // leave the shortest three silhouettes smaller than a single CSS pixel.
  const previous = item.kid.read(Math.max(0, reading.state[0] - 1));
  return `<div class="scale026-stage">${[previous, reading].map(({tick, model}) =>
    `<div class="scale026-lane">
       <div class="scale026-object human" style="height:${100*previous.model.measures.n/model.measures.n}%"></div>
       <b>${tick}</b>
     </div>`).join('')}</div>`;
}

function wings({meters}) {
  return `<div class="k42-wings">${meters.map(({value, max, text}, i) =>
    `<div class="lift028-lane ${i ? 'down' : 'up'}">
       <div class="lift028-arrow ${i ? 'down' : 'up'}" style="height:${100*value/max}%"></div>
       <b>${text}</b>
     </div>`).join('')}</div>`;
}

const animals = {
  A: `<path d="M36 64 28 57m8 8 3-11M30 80l-7 6m20-6-1 7m12-8 6 7M30 70l-8-3m23 4 2-7m10 9 7-3"/>
      <ellipse cx="54" cy="74" rx="14" ry="9" fill="#78ded1"/>
      <path d="M49 66q6 7 0 16m9-16q6 8 0 15"/>
      <circle cx="35" cy="72" r="10" fill="#b0f2e5"/><circle cx="32" cy="70" r="2" fill="#213950"/>`,
  B: `<path fill="#efae68" d="M21 55C13 39 26 34 34 45Q43 40 51 44C60 31 73 42 65 54C90 65 74 89 52 84H35C13 89 6 67 21 55Z"/>
      <path fill="#fff6dc" stroke="none" d="M19 66Q27 55 41 63Q55 54 65 68Q66 83 42 83Q17 82 19 66"/>
      <path d="M38 65h6l-3 3zM41 68q-4 5-7 1m7-1q4 5 7 1M25 84q4-7 10 0m16 0q4-7 10 0"/>
      <g fill="#213950"><circle cx="30" cy="58" r="2"/><circle cx="53" cy="58" r="2"/></g>`,
  C: `<path fill="#e39b53" d="M65 47Q81 47 81 30Q94 48 73 56L69 84H58L54 65H37L33 84H21L23 38Z"/>
      <path fill="#ffce84" d="M23 34Q20 10 42 10Q62 9 60 38Q81 40 74 62L78 84H65L58 65H33L29 84H17L20 53Z"/>
      <path fill="#a95a36" d="M31 13Q13 7 12 35Q23 41 31 13ZM51 13Q69 9 68 36Q56 40 51 13Z"/>
      <path fill="#fff5da" d="M23 31Q37 24 45 35Q49 50 29 47Q12 43 23 31Z"/>
      <path d="M26 33h9l-5 5zM30 38q5 6 10 0M23 50q17 8 33-2" fill="#213950"/>
      <g fill="#213950"><circle cx="29" cy="25" r="1.7"/><circle cx="46" cy="25" r="1.7"/></g>`
};

function ranking({model, tick}, labels) {
  const {pair, winner} = model.measures;
  return `<b class="k42-metric">${tick}</b><div class="k42-ranking">${Object.entries(animals).map(([id, drawing]) => {
    const selected = pair.some(m => m.name === id);
    return `<div data-selected="${selected}">
      ${winner === id ? '<strong>★ 1位</strong>' : ''}
      <svg viewBox="0 0 92 90" preserveAspectRatio="xMidYMax meet" fill="none" stroke="#213950" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${drawing}</svg>
      <b>${labels[id].replace('（','<br>（')}</b>
    </div>`;
  }).join('')}</div>`;
}

function draw(scene, item, index, reading, pictures) {
  if (!scene.dataset.diagram) {
    scene.classList.add('k42-scene');
    scene.dataset.diagram = item.id;
    if (item.id === 's55-11') {
      scene.insertAdjacentHTML('afterend', '<small class="k42-fiction">数字は くらべるための仮の数</small>');
    }
    if (['s55-05','s55-07','s55-21'].includes(item.id) && pictures?.[item.id]) {
      scene.style.setProperty('--photo', 'url("' + new URL(pictures[item.id], document.baseURI).href + '")');
    }
  }
  if (item.id === 's55-05') {
    scene.innerHTML = people(item, reading);
  } else if (item.id === 's55-07') {
    scene.innerHTML = wings(reading);
  } else if (item.id === 's55-11') {
    scene.innerHTML = ranking(reading, item.kid.labels);
  } else {
    const view = diagram(reading);
    if (item.id === 's55-22') {
      if (view.matches('.orbit.attached') && pictures?.[item.id]) {
        // Resolve relative to the page before the external stylesheet uses --photo.
        scene.style.setProperty('--photo', 'url("' + new URL(pictures[item.id], document.baseURI).href + '")');
      } else {
        scene.style.removeProperty('--photo');
      }
    }
    for (const text of view.querySelectorAll('text')) {
      const word = text.textContent;
      if (item.id === 's55-23' && ['−', '+'].includes(word)) continue;
      if (item.id === 's55-09' && /^(地球|太陽)/.test(word)) {
        text.textContent = word.slice(0, 2);
      } else if (item.id === 's55-25' && /^\D+ \d+$/.test(word)) {
        const [force, value] = word.split(' ');
        const [name, x, y] = {
          揚力: ['持ち上げる力', 77, 36],
          重力: ['重さ', 204, 197],
          推力: ['進む力', 259, 90],
          抗力: ['空気が止める力', 62, 90]
        }[force];
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.textContent = name;
        const number = document.createElementNS(view.namespaceURI, 'tspan');
        number.setAttribute('x', x);
        number.setAttribute('dy', 22);
        number.textContent = value;
        text.append(number);
      } else {
        text.remove();
      }
    }
    if (item.id === 's55-21') {
      view.classList.toggle('k42-reflect', reading.state[1] === 0 && !view.classList.contains('dark'));
    }
    if (item.id === 's55-22' && view.classList.contains('earth')) {
      const arrow = document.createElement('div');
      arrow.className = 'lift028-arrow down';
      view.append(arrow);
    }
    if (item.id === 's55-23') {
      const path = document.createElement('b');
      path.textContent = item.axes[1].options[reading.state[1]];
      scene.replaceChildren(view, path);
    } else {
      scene.replaceChildren(view);
    }
  }
}

g.S55_COMPARE_SCENES_042 = Object.freeze({draw});
})(globalThis);
