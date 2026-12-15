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

function ranking({model, tick, conditions}) {
  const {winner} = model.measures;
  return `<div class="k42-ranking"><b>${conditions[1][1]}</b><b>${tick}</b><strong>${winner}</strong><b>1位</b></div>`;
}

function draw(scene, item, index, reading, pictures) {
  if (!scene.dataset.diagram) {
    scene.classList.add('k42-scene');
    scene.dataset.diagram = item.id;
    if (['s55-05','s55-07','s55-11','s55-21'].includes(item.id) && pictures?.[item.id]) {
      scene.style.setProperty('--photo', 'url("' + pictures[item.id] + '")');
    }
  }
  if (item.id === 's55-05') {
    scene.innerHTML = people(item, reading);
  } else if (item.id === 's55-07') {
    scene.innerHTML = wings(reading);
  } else if (item.id === 's55-11') {
    scene.innerHTML = ranking(reading);
  } else {
    const view = diagram(reading);
    if (item.id === 's55-22') {
      if (view.matches('.orbit.attached') && pictures?.[item.id]) {
        scene.style.setProperty('--photo', 'url("' + pictures[item.id] + '")');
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
