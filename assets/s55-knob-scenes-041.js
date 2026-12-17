/* Compact views of the existing 025–036 diagrams. The stage provides the
   accessible name, display units and controls; no second model or timer. */
(function (g) {
'use strict';

function jump(item, value) {
  const {heights, max} = g.S55_MODEL_025.jumpData(item, value);
  const ticks = [1, .75, .5, .25, 0].map(r =>
    `<span style="bottom:${r*100}%">${r*max}m</span>`).join('');
  const lanes = heights.map((height, i) => `
    <div class="jump-lane ${i ? 'moon' : 'earth'}">
      <div class="jump-lane-grid"></div>
      <div class="jump-apex" style="bottom:${height/max*100}%"><div class="jump-marker"></div></div>
      <b>${i ? '月' : '地球'}</b>
    </div>`).join('');
  return `<div class="jump-stage"><div class="jump-scale">${ticks}</div>${lanes}</div>`;
}

function planet(item, value, reading) {
  const {reference, chosen} = g.S55_MODEL_026.scaleData(item, value);
  return `<div class="scale026-stage planet">${[reference, chosen].map((size, i) =>
    `<div class="scale026-lane">
       <div class="scale026-object planet" style="height:${size}%"></div>
       <b>${i ? reading.tick : '1倍'}</b>
     </div>`).join('')}</div>`;
}

function light(item, value, reading) {
  const {distance, one} = g.S55_MODEL_027.lightData(item, value);
  // The round trip plays once. Distance and both times remain visible at rest.
  return `<div class="light027-stage">
    <div class="light027-body earth"><span>地球</span></div>
    <div class="light027-track" style="width:${63*distance/Math.max(...item.values)}%">
      <b>${reading.tick}</b>
      <div class="light027-dot" style="--trip:${one}s"></div>
    </div>
    <div class="light027-body moon"><span>月</span></div>
  </div>`;
}

function pressure(item, value) {
  const {depthRatio, maxDepth} = g.S55_MODEL_025.pressureData(item, value);
  const ticks = [0, .25, .5, .75, 1].map(r =>
    `<span style="top:${r*100}%">${(r*maxDepth).toLocaleString('ja-JP')}m</span>`).join('');
  return `<div class="pressure-stage"><div class="pressure-scale">${ticks}</div>
    <div class="pressure-water"><div class="pressure-marker" style="top:${depthRatio*100}%"></div></div>
  </div>`;
}

function tunnel(item, value) {
  const {position} = g.S55_MODEL_030.tunnelData(value);
  return `<div class="tunnel030-earth">
    <div class="tunnel030-track">
      <div class="tunnel030-center"></div>
      <div class="tunnel030-marker" style="left:${position*100}%"></div>
    </div>
    <div class="tunnel030-labels"><span>出発</span><span>中心</span><span>反対側</span></div>
  </div>`;
}

function clocks(item, value, reading) {
  const {farMinutes, nearMinutes} = g.S55_MODEL_031.clockData(value);
  return `<div class="clock031-pair">${[farMinutes, nearMinutes].map((minutes, i) =>
    `<div class="clock031-card ${i ? 'near' : 'far'}">
      <div class="clock031-ring" style="--clock-progress:${minutes/farMinutes*100}%">
        <div><strong>${reading.meters[i].text}</strong></div>
      </div>
      <span>${reading.meters[i].label}</span>
    </div>`).join('')}</div>`;
}

function float(item, value, reading) {
  const {percent} = g.S55_MODEL_027.buoyancyData(item, value);
  return `<div class="float027-stage">
    <div class="float027-water"></div><div class="float027-waterline"></div>
    <div class="float027-object" style="top:${50-40*(1-percent/100)}%"><span>${reading.tick}</span></div>
  </div>`;
}

function rainbow(item, value) {
  const {sun, apex, scale, visible} = g.S55_MODEL_028.rainbowData(item, value);
  const ticks = [0, 10, 20, 30, 40, 50].map(angle =>
    `<span style="bottom:${angle/scale*100}%">${angle}°</span>`).join('');
  const point = (angle, kind) =>
    `<div class="rain028-point ${kind}" style="bottom:${angle/scale*100}%"><span></span></div>`;
  return `<div class="rain028-stage"><div class="rain028-scale">${ticks}</div>
    <div class="rain028-sky">${point(sun, 'sun')}<b>太陽</b></div>
    <div class="rain028-sky opposite">${visible ? point(apex, 'apex') : ''}<b>虹</b></div>
  </div>`;
}

function elevator(item, value, reading) {
  const {weight, support, max} = g.S55_MODEL_028.elevatorData(item, value);
  const lane = (kind, force, meter) => `
    <div class="lift028-lane ${kind}">
      <div class="lift028-arrow ${kind}" style="height:${force/max*100}%"></div>
      <b>${meter.text}</b>
    </div>`;
  return `<div class="lift028-stage">
    ${lane('up', support, reading.meters[0])}
    <div class="scale026-object human"></div>
    ${lane('down', weight, reading.meters[1])}
  </div>`;
}

function vessels(item, value) {
  const {segments} = g.S55_MODEL_033.lengthData(value);
  return `<div class="vessel033-laps">${segments.map(portion =>
    `<div class="vessel033-ring" style="--lap:${portion*100}%">
       <div class="light027-body earth"><strong>${portion*100}%</strong></div>
     </div>`).join('')}</div>`;
}

function heartbeat(item, value, reading) {
  const {rate} = g.S55_MODEL_036.heartbeatData(value);
  // One dot per beat in a minute, above the existing three time steps.
  return `<div class="k41-beats">${'<i></i>'.repeat(rate)}</div>
    <div class="pulse036-steps">${[{label:'1分',text:reading.tick}, ...reading.meters].map(step =>
      `<div class="pulse036-step"><span class="pulse036-time">${step.label}</span>
        <strong class="pulse036-value">${step.text}</strong></div>`).join('')}</div>`;
}

const diagrams = {
  's55-02':jump, 's55-03':planet, 's55-04':light, 's55-10':pressure,
  's55-13':tunnel, 's55-14':clocks, 's55-19':float, 's55-24':rainbow,
  's55-26':elevator, 's55-28':vessels, 's55-29':heartbeat
};

function draw(scene, item, index, reading, pictures) {
  const value = item.values[index];
  if (!scene.dataset.diagram) {
    scene.dataset.diagram = item.id;
    if (pictures?.[item.id] && (item.id === 's55-10' || item.id === 's55-19')) {
      scene.style.setProperty('--photo', 'url("' + new URL(pictures[item.id], document.baseURI).href + '")');
    }
  }
  scene.innerHTML = diagrams[item.id](item, value, reading);
}

g.S55_KNOB_SCENES_041 = Object.freeze({draw});
})(globalThis);
